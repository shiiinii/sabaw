# Sabaw Holdings — Private Correspondence

A small Flask website with an animated envelope, original eight-page agreement, optional drawn acknowledgment on page 7, and procedural particle flowers. Flowers are available without signing. The PDF is a nonbinding keepsake; no real signature is required. The age wording in the uploaded document should be checked before use; never claim someone is of legal age if that is untrue.

## Run locally (Windows / VS Code)

Open the extracted folder in VS Code and run in PowerShell:

```powershell
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:ACCESS_CODE = "your-long-random-private-code"
.venv\Scripts\python.exe app.py
```

Open http://127.0.0.1:5000. The access code is required; choose your own long random code (not a name or birthday).

## Deploy on Render

1. Create a **private** GitHub repository. Upload all files from this folder, including `private/agreement.pdf`. Do not put the document or signature in a public repository.
2. In https://dashboard.render.com choose New > Web Service and connect that private repository.
3. Runtime: Python 3. Build command: `pip install -r requirements.txt`. Start command: `gunicorn app:app`.
4. Add environment variables `ACCESS_CODE` (a long random invitation code) and `SECRET_KEY` (a separate long random secret). For example, generate each using `python -c "import secrets; print(secrets.token_urlsafe(32))"`.
5. Deploy. Open the generated onrender.com URL and test it before sharing the URL and invitation code separately with the intended recipient.

The app does not store acknowledgments or notify the sender. It sends the mark to the server for in-memory stamping and returns a PDF to the recipient; they can view/download it and choose whether to share it. The unsigned PDF stays unchanged. No real legal signature is needed. This is a simple shared-code gate, not a certified e-signature platform or strong identity verification. Do not use it for sensitive or legally binding documents. The signing coordinates are specific to the bundled PDF and must be checked again if you replace it.
