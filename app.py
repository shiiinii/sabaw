import os, hmac, secrets, base64, io
from pathlib import Path
from datetime import datetime, timezone, timedelta
from flask import Flask, request, session, render_template, send_file, jsonify, redirect, url_for
import fitz
from PIL import Image

ROOT = Path(__file__).resolve().parent
PDF = ROOT / 'private' / 'agreement.pdf'
app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY') or secrets.token_hex(32)
app.config.update(MAX_CONTENT_LENGTH=350_000, SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE='Strict', SESSION_COOKIE_SECURE=bool(os.getenv('RENDER')))
PASS = os.environ.get('ACCESS_CODE', '')

@app.after_request
def private_headers(response):
    response.headers['Cache-Control'] = 'no-store'
    response.headers['X-Robots-Tag'] = 'noindex, nofollow, noarchive'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Referrer-Policy'] = 'no-referrer'
    response.headers['X-Frame-Options'] = 'SAMEORIGIN'
    response.headers['Content-Security-Policy'] = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; frame-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'"
    return response

@app.route('/', methods=['GET','POST'])
def index():
    if not PASS:
        return render_template('lock.html', error='Set ACCESS_CODE in your environment before using this site.', configured=False), 503
    if request.method == 'POST':
        if hmac.compare_digest(request.form.get('code','').encode(), PASS.encode()):
            session.clear(); session['allowed'] = True; session['csrf'] = secrets.token_urlsafe(32)
            return redirect(url_for('index'))
        return render_template('lock.html', error='That code did not match.', configured=True), 403
    if not session.get('allowed'):
        return render_template('lock.html', error='', configured=True)
    return render_template('index.html', csrf=session['csrf'])

@app.get('/agreement')
def agreement():
    if not session.get('allowed'): return '', 403
    return send_file(PDF, mimetype='application/pdf', download_name='Agreement-of-Engagement.pdf')

@app.post('/sign')
def sign():
    if not session.get('allowed'): return jsonify(error='Open the invitation again.'), 403
    data = request.get_json(silent=True) or {}
    if not hmac.compare_digest(str(data.get('csrf','')),session['csrf']) or data.get('consent') is not True:
        return jsonify(error='Please confirm your voluntary acknowledgment.'), 400
    try:
        raw = base64.b64decode(data['ink'].split(',',1)[1],validate=True)
        with Image.open(io.BytesIO(raw)) as source:
            if source.format != 'PNG' or source.width > 1600 or source.height > 700: raise ValueError()
            img = source.convert('RGBA')
        alpha = img.getchannel('A'); bounds = alpha.getbbox()
        if not bounds: raise ValueError()
        img = img.crop(bounds)
        if img.width < 8 or img.height < 3: raise ValueError()
        clean = io.BytesIO(); img.save(clean,format='PNG')
        with fitz.open(PDF) as doc:
            page = doc[6]
            # Coordinates verified against the supplied PDF, subject signature line only.
            page.insert_image(fitz.Rect(157,183.1,357,197.4),stream=clean.getvalue(),keep_proportion=True)
            today = datetime.now(timezone(timedelta(hours=8)))
            page.insert_text((137,214),today.strftime('%B %d, %Y'),fontsize=9,fontname='tiro',color=(.18,.10,.14))
            result = doc.tobytes(garbage=4,deflate=True)
        return send_file(io.BytesIO(result),mimetype='application/pdf',as_attachment=True,download_name='Agreement-001-Acknowledged.pdf')
    except (ValueError, KeyError, IndexError, OSError, TypeError):
        return jsonify(error='Please draw a clear mark and try again.'),400

if __name__ == '__main__':
    app.run(host='127.0.0.1',port=5000)
