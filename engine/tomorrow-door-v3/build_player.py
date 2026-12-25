from pathlib import Path
import json,base64
P=Path(__file__).parent
names=['vendor/three.mjs','vendor/RoundedBoxGeometry.mjs','vendor/TextGeometry.mjs','vendor/FontLoader.mjs','staging.mjs','world.mjs']
src={n:(P/n).read_text() for n in names}
data=json.dumps(src).replace('</','<\\/')
font=(P/'vendor/font.json').read_text().replace('</','<\\/')
audio=base64.b64encode((P/'sound.wav').read_bytes()).decode()
html=r'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Tomorrow's Door — interactive 3D scene</title><style>
*{box-sizing:border-box}body{margin:0;background:#0d151c;color:#eff4f2;font:15px system-ui,sans-serif;display:grid;place-items:center;min-height:100dvh}main{width:min(100%,530px);padding:12px}h1{font-size:17px;margin:0 0 10px}#stage{width:100%;aspect-ratio:9/16;max-height:76dvh;background:#15232a;display:flex;align-items:center;justify-content:center;border-radius:12px;overflow:hidden;touch-action:none}canvas{width:100%;height:100%;object-fit:contain;touch-action:none}nav{display:flex;gap:8px;padding:10px 0;flex-wrap:wrap}button{border:1px solid #536b70;border-radius:9px;background:#1b3037;color:#f0f9f7;padding:12px;font:600 14px system-ui;cursor:pointer}button.active{background:#a5dece;color:#18302e}input{width:100%;accent-color:#9ddac9}p{margin:6px 0;color:#c1c9cc;font-size:13px}</style>
<main><h1>Tomorrow's Door · 3D scene</h1><div id="stage">Loading Three.js…</div><nav><button id="play">Play scene</button><button id="inspect">Inspect 3D</button><button id="reset">Reset view</button></nav><input id="timeline" type="range" min="0" max="9.99" step=".033333" value="0" aria-label="Animation timeline"><p id="status">Original 3D meshes, joint animation and shadow maps. Inspect mode: drag to orbit or pinch/scroll to zoom.</p></main>
<script type="module">
const files=__FILES__,font=__FONT__,urls={};
for(const path of Object.keys(files)){let source=files[path];source=source.replace(/(['"])(\.\/[^'"]+)\1/g,(whole,q,rel)=>{let key=path.includes('/')?path.substring(0,path.lastIndexOf('/')+1)+rel.slice(2):rel.slice(2);return urls[key]?q+urls[key]+q:whole});urls[path]=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))}
const stage=document.querySelector('#stage'),status=document.querySelector('#status');
try{
const T=await import(urls['vendor/three.mjs']);const {makeWorld,DURATION}=await import(urls['world.mjs']);
const {scene,camera,pose,hero}=makeWorld(font);const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;stage.replaceChildren(renderer.domElement);
let time=0,playing=false,inspect=false,yaw=.3,pitch=.25,dist=7,anchor=new T.Vector3(),last=performance.now();
let track=new Audio('data:audio/wav;base64,__AUDIO__');const play=document.querySelector('#play'),slider=document.querySelector('#timeline'),inspectBtn=document.querySelector('#inspect');
function resize(){const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}window.addEventListener('resize',resize);resize();
play.onclick=async()=>{if(playing){playing=false;track.pause()}else{if(time>=9.95)time=0;inspect=false;track.currentTime=time;try{await track.play()}catch{}playing=true;last=performance.now()}play.textContent=playing?'Pause':'Play scene'};
inspectBtn.onclick=()=>{playing=false;track.pause();play.textContent='Play scene';inspect=!inspect;inspectBtn.classList.toggle('active',inspect);if(inspect){anchor.copy(hero.position);anchor.y+=1.4;dist=time<2.6?9:4.5;yaw=.2;pitch=.25}};
document.querySelector('#reset').onclick=()=>{inspect=false;inspectBtn.classList.remove('active');time=0;slider.value=0;playing=false;track.pause();play.textContent='Play scene'};
slider.oninput=()=>{time=+slider.value;track.pause();playing=false;play.textContent='Play scene';inspect=false;inspectBtn.classList.remove('active')};
let prev=new Map();renderer.domElement.onpointerdown=e=>{renderer.domElement.setPointerCapture(e.pointerId);prev.set(e.pointerId,[e.clientX,e.clientY])};renderer.domElement.onpointerup=renderer.domElement.onpointercancel=e=>prev.delete(e.pointerId);
renderer.domElement.onpointermove=e=>{if(!inspect||!prev.has(e.pointerId))return;const old=prev.get(e.pointerId);if(prev.size===1){yaw-=(e.clientX-old[0])*.008;pitch=Math.max(-.1,Math.min(1.18,pitch+(e.clientY-old[1])*.008))}else{const other=[...prev.entries()].find(([id])=>id!==e.pointerId)?.[1];if(other){const a=Math.hypot(old[0]-other[0],old[1]-other[1]),b=Math.hypot(e.clientX-other[0],e.clientY-other[1]);dist=Math.max(2,Math.min(18,dist*a/Math.max(b,1)))}}prev.set(e.pointerId,[e.clientX,e.clientY])};
renderer.domElement.onwheel=e=>{if(inspect){e.preventDefault();dist=Math.max(2,Math.min(18,dist+e.deltaY*.008))}};
function loop(now){if(playing){time+=Math.min(.1,(now-last)/1000);if(time>=DURATION){time=DURATION-.001;playing=false;track.pause();play.textContent='Play scene'}slider.value=time}last=now;pose(time);if(inspect){camera.position.set(anchor.x+dist*Math.cos(pitch)*Math.sin(yaw),anchor.y+dist*Math.sin(pitch),anchor.z+dist*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(anchor);camera.updateMatrixWorld(true)}renderer.render(scene,camera);requestAnimationFrame(loop)}requestAnimationFrame(loop);status.textContent='Real WebGL renderer · drag in Inspect 3D mode to explore; pinch to zoom.';
}catch(e){stage.textContent='WebGL unavailable on this browser.';status.textContent=String(e)}
</script></html>'''
html=html.replace('__FILES__',data).replace('__FONT__',font).replace('__AUDIO__',audio)
(P.parent/'Tomorrow_Door_V3_Interactive.html').write_text(html)
