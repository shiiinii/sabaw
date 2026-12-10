'use strict';
const $=id=>document.getElementById(id);
const sections=['welcome','review','sign','thanks'];
let lastSection='welcome',pdfURL=null;
function show(id){for(const s of sections) $(s).hidden=s!==id;window.scrollTo(0,0);if(id==='review'&&!$('pdf').hasAttribute('src'))$('pdf').src=$('pdf').dataset.src;if(id==='thanks') bloom();else stopBloom();}
$('open').onclick=()=>{document.querySelector('.envelope-scene').classList.add('open');setTimeout(()=>show('review'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:650);};
$('to-sign').onclick=()=>show('sign');$('back').onclick=()=>show('review');
function flowers(from){lastSection=from;show('thanks');}
$('later').onclick=()=>flowers('review');$('skip').onclick=()=>flowers('sign');document.querySelector('.flower-link').onclick=()=>flowers('welcome');$('return').onclick=()=>show(lastSection);$('replay').onclick=()=>bloom();
const ink=$('ink'),ctx=ink.getContext('2d');ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#38213a';let drawing=false,marked=false,activeId=null,distance=0,last=null;
function point(e){const r=ink.getBoundingClientRect();return [(e.clientX-r.left)*ink.width/r.width,(e.clientY-r.top)*ink.height/r.height];}
function sync(){ $('submit').disabled=!(marked&&$('consent').checked); }
ink.onpointerdown=e=>{if(drawing)return;drawing=true;activeId=e.pointerId;ink.setPointerCapture(activeId);last=point(e);ctx.beginPath();ctx.moveTo(...last);};
ink.onpointermove=e=>{if(!drawing||e.pointerId!==activeId)return;const p=point(e);distance+=Math.hypot(p[0]-last[0],p[1]-last[1]);ctx.lineTo(...p);ctx.stroke();last=p;if(distance>25)marked=true;sync();};
function finish(e){if(e.pointerId===activeId){drawing=false;activeId=null;}}ink.onpointerup=finish;ink.onpointercancel=finish;ink.onlostpointercapture=finish;
$('clear').onclick=()=>{ctx.clearRect(0,0,ink.width,ink.height);marked=false;distance=0;sync();};$('consent').onchange=sync;
$('submit').onclick=async()=>{if(!marked||!$('consent').checked)return;$('submit').disabled=true;$('status').textContent='Preparing your PDF…';try{const response=await fetch('/sign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ink:ink.toDataURL('image/png'),consent:true,csrf:document.querySelector('meta[name=csrf]').content})});if(!response.ok){let message='Could not generate the PDF.';try{message=(await response.json()).error||message}catch{}throw Error(message);}if(pdfURL)URL.revokeObjectURL(pdfURL);pdfURL=URL.createObjectURL(await response.blob());$('download').href=pdfURL;$('preview').href=pdfURL;$('flower-download').href=pdfURL;$('flower-preview').href=pdfURL;$('flower-downloads').hidden=false;$('result').hidden=false;$('status').textContent='Your mark has been added on page 7.';$('clear').click();$('consent').checked=false;sync();flowers('sign');}catch(e){$('status').textContent=e.message;sync();}};
// Original procedural particle bouquet. No external artwork or libraries.
const c=$('bouquet'),g=c.getContext('2d'),W=660,H=555;c.width=W*2;c.height=H*2;g.scale(2,2);let anim=null,started=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=31;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const dots=[];function dot(x,y,z,col,sz=1){dots.push({x,y,z,col,sz,phase:rand()*Math.PI*2});}
function segment(x1,y1,x2,y2,width,color,n){for(let i=0;i<n;i++){let t=rand();dot(x1+(x2-x1)*t+(rand()-.5)*width,y1+(y2-y1)*t+(rand()-.5)*width,rand()*12-6,color,.8+rand());}}
function flower(x,y,r,petals,palette,z){for(let i=0;i<440;i++){let a=rand()*Math.PI*2;let max=r*(.52+.48*Math.pow(Math.abs(Math.cos(a*petals/2)),.75));let d=Math.sqrt(rand())*max;let col=d<r*.20?'#ffdc91':palette[Math.floor(rand()*palette.length)];dot(x+Math.cos(a)*d,y+Math.sin(a)*d,z+(rand()-.5)*24,col,.6+rand()*1.7);}}
const blooms=[[165,190,52,6,['#f8b7df','#d763ab','#ffdfed'],-20],[242,120,62,7,['#eaa8ff','#a46cdb','#f3d3ff'],18],[330,150,63,7,['#ff95bd','#d44b88','#ffd8eb'],35],[421,110,49,6,['#ffe1a3','#e8aa42','#fff3c9'],-5],[479,192,55,8,['#c4b3ff','#8e73e1','#f1dcff'],-25],[375,226,62,8,['#fff4ee','#d6b7ee','#fac9e2'],45],[258,232,54,7,['#ffa8cd','#ef729f','#ffe8ef'],28]];
for(const [x,y,r,n,p,z] of blooms){segment(x,y+15,330,458,8,'#7cba91',110);for(let j=0;j<2;j++){const t=.3+j*.22,lx=x+(330-x)*t,ly=y+(458-y)*t;for(let k=0;k<95;k++){let a=rand(),b=(rand()-.5)*2;dot(lx+(j?1:-1)*55*a,ly-25*a+b*12*Math.sin(a*Math.PI),z-15,k%2?'#78b69e':'#4e927c',1);}}}
for(let i=0;i<1900;i++){let t=rand(),y=270+t*175;let left=125+(316-125)*t,right=535+(344-535)*t,x=left+(right-left)*rand();dot(x,y,55+rand()*25,['#f3a6c9','#aa5286','#e881ba','#f9c5da'][Math.floor(rand()*4)],.7+rand()*1.4);}
for(const b of blooms)flower(...b);
for(let i=0;i<330;i++){let a=rand()*Math.PI*2,r=rand();let side=i%2?1:-1;dot(330+side*(13+Math.abs(Math.cos(a))*r*50),439+Math.sin(a)*r*17,95,i%3?'#f5a6ce':'#ffdeec',1.1+rand());}segment(330,444,310,485,5,'#e6a1cc',100);segment(330,444,351,478,5,'#e6a1cc',100);
const stars=Array.from({length:125},()=>({x:rand()*W,y:rand()*H,s:rand()*1.5,p:rand()*6.28}));
function stopBloom(){if(anim!==null)cancelAnimationFrame(anim);anim=null;}
function bloom(){stopBloom();started=performance.now();anim=requestAnimationFrame(draw);}
function draw(now){let elapsed=reduced?5000:now-started,t=elapsed/1000;g.clearRect(0,0,W,H);for(const s of stars){g.globalAlpha=.18+.25*(1+Math.sin(s.p+t));g.fillStyle='#f5c8eb';g.fillRect(s.x,s.y,s.s,s.s);}let angle=reduced?0:Math.sin(t*.55)*.22;let cs=Math.cos(angle),sn=Math.sin(angle);let items=dots.map(d=>({d,x:330+(d.x-330)*cs+d.z*sn,z:-(d.x-330)*sn+d.z})).sort((a,b)=>a.z-b.z);for(const {d,x,z} of items){let reveal=Math.min(1,Math.max(0,(elapsed-(H-d.y)*5)/600));if(reveal<=0)continue;let y=d.y+(reduced?0:Math.sin(t*1.5+d.phase)*1.25);let scale=1+z/1300;let width=d.sz*3.1*scale;g.globalAlpha=reveal*(.60+.35*Math.sin(d.phase+t*1.7)**2);g.fillStyle=d.col;g.fillRect(x-width/2,y,width,d.sz*.72+0.55);}g.globalAlpha=1;if(!reduced)anim=requestAnimationFrame(draw);else anim=null;}
