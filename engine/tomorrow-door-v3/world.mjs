import * as T from './vendor/three.mjs';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.mjs';
import {TextGeometry} from './vendor/TextGeometry.mjs';
import {FontLoader} from './vendor/FontLoader.mjs';
import {pathAt} from './staging.mjs';
export const DURATION=10, FPS=30;
export function makeWorld(fontData){
const font=new FontLoader().parse(fontData),scene=new T.Scene(),camera=new T.PerspectiveCamera(45,9/16,.05,120);
scene.background=new T.Color('#719cba'); const V=(x,y,z)=>new T.Vector3(x,y,z);
const materials=new Map(),geoCache=new Map(); let dyn=false;
const mat=(c,kind=0,em=0)=>{const key=[c,kind,em];if(!materials.has(key.join())){const m=new T.MeshStandardMaterial({color:c,roughness:kind===3?.55:.85,metalness:kind===3?.3:0,emissive:c,emissiveIntensity:em});m.userData={kind,em};materials.set(key.join(),m)}return materials.get(key.join())};
const geom=(w,h,d,r=0)=>{let k=[w,h,d,r].join();if(!geoCache.has(k))geoCache.set(k,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)):new T.BoxGeometry(w,h,d));return geoCache.get(k)};
function mesh(p,g,c,x,y,z,kind=0,em=0){let m=new T.Mesh(g,mat(c,kind,em));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;m.userData.dynamic=dyn;p.add(m);return m}
function box(p,x,y,z,w,h,d,c,r=0,kind=0,em=0){return mesh(p,geom(w,h,d,r),c,x,y,z,kind,em)}
function sphere(p,x,y,z,sx,sy,sz,c,kind=0,em=0){let m=mesh(p,new T.SphereGeometry(1,14,10),c,x,y,z,kind,em);m.scale.set(sx,sy,sz);return m}
function cyl(p,x,y,z,rt,rb,h,c,kind=0,seg=16){return mesh(p,new T.CylinderGeometry(rt,rb,h,seg),c,x,y,z,kind)}
function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function text3(p,str,x,y,z,size,col){let g=new TextGeometry(str,{font,size,depth:.012,curveSegments:3,bevelEnabled:false});g.computeBoundingBox();let b=g.boundingBox;g.translate(-(b.max.x+b.min.x)/2,-(b.max.y+b.min.y)/2,0);return mesh(p,g,col,x,y,z,0,.14)}
function beam(p,a,b,w,c){let aa=V(...a),bb=V(...b),m=box(p,...aa.clone().add(bb).multiplyScalar(.5).toArray(),w,aa.distanceTo(bb),w,c,.008);m.quaternion.setFromUnitVectors(V(0,1,0),bb.sub(aa).normalize());return m}
const outside=group(scene),inside=group(scene);
const lawn='#68875a',blue='#52767b',cream='#e1d2aa',wood='#9f6946',dark='#293b46';
box(outside,0,-.22,0,74,.35,74,lawn,0,4);
box(outside,0,-.035,12,74,.14,5.1,'#4a505b',0,5);
box(outside,0,.03,8.55,74,.18,1.5,'#c3b8a0',0,6);
for(let i=-18;i<=18;i++)box(outside,i*2,0.13,8.55,.018,.003,1.48,'#988f7e');
for(let i=-12;i<13;i++)box(outside,i*3,.048,12,1.5,.009,.10,'#d6c399');
box(outside,0,.018,4.9,1.65,.11,6.2,'#b8ab94',0,6);
function roof(p,x,y,z,w,d,c){const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,1.65);shape.lineTo(w/2,0);shape.closePath();let g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return mesh(p,g,c,x,y,z,7)}
function tree(p,x,z,h=4){cyl(p,x,h*.37,z,.14,.24,h*.74,'#72513c',2,9);sphere(p,x,h*.73,z,.95,1.25,.95,'#577c49',4);sphere(p,x-.48,h*.64,z,.68,.75,.70,'#668d50',4);sphere(p,x+.45,h*.92,z,.62,.8,.65,'#759c53',4);}
function windowFront(p,x,y,z,w=1.65,h=1.4){box(p,x,y,z,w,h,.11,'#304d61',.015,3);box(p,x,y,z+.07,w+.14,.13,.16,cream,.015);box(p,x,y+h/2,z+.07,w+.14,.13,.16,cream,.015);box(p,x,y-h/2,z+.07,w+.14,.13,.16,cream,.015);for(let s of [-1,1])box(p,x+s*w/2,y,z+.07,.13,h,.15,cream,.012);box(p,x,y,z+.1,.065,h,.12,cream);box(p,x,y,z+.1,w,.065,.12,cream);box(p,x,y-h/2-.11,z+.15,w+.35,.12,.35,cream,.02);}
// Real closed house shell with framed entry, gable roof, porch and usable room inside.
box(outside,0,.17,0,10,.38,8.8,'#c4b59a',.03,6);
box(outside,-4.85,2,-.1,.22,3.72,8.5,blue,0,1);box(outside,4.85,2,-.1,.22,3.72,8.5,blue,0,1);
box(outside,0,2,-4.3,9.5,3.72,.2,blue,0,1);
for(let s of [-1,1])box(outside,s*3.08,2,4.3,3.75,3.72,.22,blue,0,1);
box(outside,0,3.62,4.3,2.45,.50,.22,blue,0,1);
box(outside,0,1.75,4.37,1.65,2.84,.18,'#b57b46',.025,2);
for(let s of [-1,1])box(outside,s*.88,1.75,4.49,.14,2.95,.2,cream,.02);
box(outside,0,3.23,4.49,1.94,.17,.24,cream,.02);
sphere(outside,.56,1.56,4.52,.08,.08,.07,'#bd8947',3);
windowFront(outside,-3.10,2.1,4.46);windowFront(outside,3.10,2.1,4.46);
roof(outside,0,3.86,-.02,10.7,9.25,'#38434f');box(outside,0,3.80,-.02,10.68,.13,9.22,'#e6d0ad');
box(outside,0,.24,5.1,3.6,.28,1.75,'#a99c89',.04,6);
box(outside,0,.11,6.05,3.7,.20,.65,'#bdb19a',.03,6);
for(let s of [-1,1]){box(outside,s*1.45,1.93,5.62,.19,3.15,.19,cream,.02);box(outside,s*1.64,.15,5.4,.52,.34,.52,'#a25e48',.04);sphere(outside,s*1.64,.56,5.4,.37,.42,.37,'#577747',4);}
box(outside,0,3.31,5.18,3.6,.16,1.7,'#3c5360',.02);box(outside,0,3.2,5.98,3.65,.12,.15,cream);
text3(outside,'17',0,3.52,4.45,.19,'#f0e5c9');
for(const x of [-3.3,3.3]){box(outside,x,.26,4.75,2.35,.30,.56,'#837250',.03);for(let j=0;j<5;j++){sphere(outside,x-.8+j*.4,.55,4.75,.29,.33,.29,'#658a50',4);sphere(outside,x-.8+j*.4,.80,4.75,.11,.11,.11,j%2?'#e8bf72':'#b96c55')}}
box(outside,-1.75,.57,7.1,.13,1.1,.13,'#d3c9ae',.015);box(outside,-1.75,1.12,7.1,.5,.33,.6,'#b46e4b',.06);box(outside,-1.75,1.14,7.42,.30,.04,.025,'#542f25');

for(let x of [-10,-7.5,7.5,10])tree(outside,x,2.7,4.6);
for(let i=-13;i<=13;i++)if(Math.abs(i)>2){box(outside,i*.65,.50,6.6,.12,.95,.15,'#e7d9b6',.015);box(outside,i*.65,.32,6.6,.65,.11,.10,'#e7d9b6');box(outside,i*.65,.71,6.6,.65,.11,.10,'#e7d9b6')}
for(let s of [-1,1]){let p=group(outside,s*13,0,-3);box(p,0,1.7,0,7,3.4,6,'#aeb3a0',0,1);roof(p,0,3.45,0,7.6,6.6,'#6c6667');windowFront(p,-1.8,1.8,3.06,1.2,1.1);windowFront(p,1.8,1.8,3.06,1.2,1.1);}
// bedroom: back wall with true doorway aperture at x=.9; room is within shell.
box(inside,0,.37,-.1,9.4,.08,8.25,'#b4855c',0,2);
for(let i=-8;i<=8;i++)box(inside,i*.56,.415,-.1,.014,.004,8.15,'#946846');
for(let j=-5;j<=5;j++)for(let i=-8;i<=8;i++)if((i+j)%3===0)box(inside,i*.56+.28,.416,j*.66,.54,.002,.009,'#946846');
const wall='#789c92',trim='#e4d1ae';box(inside,0,4.39,-3.10,9.37,.16,.13,trim,.02);box(inside,0,4.53,-.0,9.3,.13,8.5,"#ddd4bd",0,1);
box(inside,0,4.06,-3.25,9.37,.85,.18,wall,0,1);box(inside,-4.58,4.07,-.4,.17,.85,5.9,wall,0,1);box(inside,4.58,4.07,-.4,.17,.85,5.9,"#a9b3a0",0,1);
box(inside,-2.38,2.03,-3.25,4.68,3.32,.18,wall,0,1);box(inside,3.20,2.03,-3.25,3.04,3.32,.18,wall,0,1);box(inside,.88,3.49,-3.25,1.84,.42,.18,wall,0,1);
box(inside,-4.58,2.05,-.4,.17,3.34,5.9,wall,0,1);box(inside,4.58,2.05,-.4,.17,3.34,5.9,'#a9b3a0',0,1);
for(let s of [-1,1])box(inside,s*2.83,.51,-3.08,s<0?3.95:3.25,.17,.10,trim,.012);
box(inside,-4.46,.51,-.4,.11,.17,5.8,trim);box(inside,4.46,.51,-.4,.11,.17,5.8,trim);
// window (recessed layered frame and outdoor vista colored panes)
box(inside,-2.57,2.57,-3.13,2.17,1.53,.08,'#2b536c',.015,3);box(inside,-2.57,2.57,-3.05,1.98,1.34,.035,'#83aeb8',0,0,.12);
for(let s of [-1,1]){box(inside,-2.57+s*1.05,2.57,-3.01,.13,1.54,.13,trim,.014);box(inside,-2.57,2.57+s*.76,-3.01,2.23,.13,.13,trim,.014);for(let i=0;i<5;i++)box(inside,-2.57+s*(.84+i*.09),2.55,-2.83,.12,1.79,.17,'#c3835b',.035,8);}
box(inside,-2.57,2.57,-2.99,.07,1.43,.1,trim);box(inside,-2.57,2.57,-2.99,2.04,.065,.1,trim);
box(inside,-2.57,1.75,-2.95,2.38,.14,.40,trim,.02);
box(inside,-2.6,.67,-1.51,2.03,.52,2.82,'#69716c',.07,8);box(inside,-2.6,1.04,-1.51,2.05,.20,2.8,'#f4e7d1',.09,8);
box(inside,-2.6,1.15,-.94,2.09,.18,1.65,'#b56e48',.065,8);box(inside,-2.6,1.20,-1.63,2.12,.16,.37,'#ce926c',.05,8);
for(let s of [-1,1])box(inside,-2.6+s*.49,1.22,-2.64,.80,.23,.49,'#f4e7d7',.12,8);
box(inside,-2.6,1.22,-2.98,2.18,1.20,.15,'#52666b',.06);
box(inside,-.98,.78,-2.54,.77,.72,.70,'#815e45',.04,2);box(inside,-.98,1.17,-2.54,.86,.12,.78,'#a4774f',.035,2);
cyl(inside,-.98,1.29,-2.54,.19,.24,.12,'#a87b50',3);cyl(inside,-.98,1.51,-2.54,.04,.055,.43,'#ba9a63',3);cyl(inside,-.98,1.84,-2.54,.19,.37,.42,'#f3d7a4',0);sphere(inside,-.98,1.66,-2.54,.13,.12,.13,'#fff0bd',0,.8);
box(inside,3.22,.95,-2.55,1.88,1.06,.93,'#977758',.035,2);
for(let i=0;i<3;i++){box(inside,3.22,.60+i*.33,-2.055,1.77,.28,.08,'#bf966e',.02,2);box(inside,3.22,.60+i*.33,-1.99,.26,.065,.075,'#745941',.025,3)}
box(inside,3.23,1.56,-2.53,2,.13,1.04,'#9a7554',.025,2);
for(let i=0;i<5;i++)box(inside,2.60+i*.19,1.77,-2.58,.15,.33+(i%3)*.06,.40,['#a76044','#517a83','#d3b263','#75936f','#7b637f'][i],.015,8);
cyl(inside,3.85,1.78,-2.57,.20,.16,.32,'#b87a5c');for(let i=0;i<6;i++){let l=sphere(inside,3.85+Math.cos(i*1.047)*.15,2.05+(i%2)*.08,-2.57+Math.sin(i*1.047)*.15,.09,.24,.075,'#66895c',4);l.rotation.z=(i-3)*.27}
box(inside,3.15,2.80,-3.06,1.22,.93,.10,'#d6b58d',.02,2);box(inside,3.15,2.80,-2.99,1.02,.72,.025,'#e4cf98');sphere(inside,3.15,2.81,-2.96,.22,.23,.016,'#c17444');
box(inside,.18,.437,-.4,2.4,.041,2.9,'#9b5e48',.02,8);box(inside,.18,.465,-.4,2.18,.014,2.68,'#d5b27f',.01,8);box(inside,.18,.48,-.4,2.05,.012,2.55,'#ac7654',.01,8);
for(let i=0;i<6;i++)box(inside,.18,.492,-1.5+i*.43,1.93,.004,.04,'#d8b581',0,8);
// actual hinged door, recessed panels and luminous sign in 3D
const door=group(inside,.87,.42,-3.07);box(door,-.94,1.45,.03,.15,2.91,.34,trim,.018);box(door,.94,1.45,.03,.15,2.91,.34,trim,.018);box(door,0,2.92,.03,2.03,.18,.34,trim,.018);
// A real deep-lit corridor behind the door; no flat projected portal.
box(door,0,.03,-1.6,1.69,.10,3.1,'#39787e',0,0,.15);
for(let side of [-1,1]){box(door,side*.85,1.45,-1.61,.09,2.88,3.1,'#22636f',0,0,.22);for(let j=0;j<4;j++)box(door,side*.795,1.47,-.45-j*.70,.045,2.77,.06,'#87e4d7',.01,0,.65);}
box(door,0,2.88,-1.6,1.69,.09,3.1,'#378790',0,0,.15);box(door,0,1.44,-3.12,1.69,2.8,.08,'#164952',0,0,.30);
for(let i=0;i<5;i++)box(door,0,.09,-.55-i*.5,1.54,.025,.04,'#85d7ce',0,0,.6);

dyn=true;
const hinge=group(door,-.85,0,.08);box(hinge,.85,1.43,0,1.69,2.78,.15,'#8e603e',.035,2);
for(let y of [.70,2.00]){box(hinge,.85,y,.091,1.40,1.10,.045,'#ad8054',.026,2);box(hinge,.85,y,.12,1.13,.84,.026,'#996943',.022,2);}
cyl(hinge,1.45,1.36,.13,.08,.08,.07,'#c6ad6a',3).rotation.x=Math.PI/2;sphere(hinge,1.45,1.36,.22,.085,.085,.085,'#d8b66f',3);
dyn=false;
box(door,0,3.18,.15,2.47,.50,.13,'#223d42',.05);box(door,0,3.18,.228,2.31,.40,.03,'#345b5c',.035);
dyn=true;
const bedText=text3(door,'BEDROOM',0,3.18,.255,.21,'#e7d9a8');const tomText=text3(door,'TOMORROW',0,3.18,.255,.185,'#91eddd');
dyn=false;
// Original stylized toy-like character with rounded geometry and articulated limb hierarchy.
dyn=true;
const hero=group(scene);const hips=group(hero,0,.96,0),torso=group(hips,0,.12,0);
const hoodie='#d88137',hoodDark='#ad512d',denim='#334d66',skin='#e7ac78',hair='#392a25',shoe='#283744';
box(torso,0,.43,0,.78,.90,.46,hoodie,.075,8);box(torso,0,.12,.008,.79,.13,.48,hoodDark,.04,8);
box(torso,0,.25,.248,.45,.22,.046,'#cd6c30',.045,8);box(torso,0,.76,-.17,.65,.29,.30,hoodDark,.12,8);
for(let s of [-1,1]){box(torso,s*.095,.65,.259,.022,.26,.027,'#f0d7b4',.01);box(torso,s*.095,.515,.265,.037,.052,.033,'#b89670',.01);}
// head joint (independent head, eyes, brow, mouth)
const head=group(torso,0,.96,0);box(head,0,.25,0,.74,.71,.66,skin,.17);for(let s of [-1,1])sphere(head,s*.366,.23,.015,.075,.12,.10,skin);
sphere(head,0,.22,.34,.074,.055,.049,'#d49a66');
const eyes=[],brows=[];
for(let s of [-1,1]){const e=sphere(head,s*.16,.32,.325,.058,.076,.035,'#24262d');eyes.push(e);sphere(head,s*.16+.015,.342,.352,.014,.017,.009,'#f6eee1');const b=box(head,s*.16,.43,.315,.15,.028,.033,hair,.012);brows.push(b);}
const mouth=sphere(head,0,.105,.325,.088,.027,.026,'#744639');sphere(head,0,.095,.344,.043,.009,.009,'#e1a38d');
sphere(head,0,.57,-.06,.41,.24,.36,hair);sphere(head,-.28,.42,-.11,.16,.25,.26,hair);sphere(head,.29,.44,-.10,.14,.23,.27,hair);
for(let i=0;i<5;i++){let h=sphere(head,-.29+i*.14,.50+(i%2)*.045,.24,.16,.12,.18,['#422d25','#4b342a','#362821','#4b342a','#392a25'][i]);h.rotation.z=-.52;}
const arms=[],legs=[];
for(let s of [-1,1]){
 let a=group(torso,s*.51,.74,0),el=group(a,0,-.39,0);box(a,0,-.17,0,.28,.43,.33,hoodie,.055,8);sphere(a,0,-.35,0,.14,.13,.16,hoodie,8);box(el,0,-.16,0,.25,.33,.30,hoodie,.054,8);box(el,0,-.31,0,.25,.10,.29,hoodDark,.025,8);box(el,0,-.42,0,.22,.21,.24,skin,.067);arms.push({a,el});
 let l=group(hips,s*.21,0,0),k=group(l,0,-.43,0);box(l,0,-.19,0,.37,.46,.40,denim,.045,8);box(k,0,-.18,0,.35,.42,.38,denim,.045,8);box(k,0,-.42,.075,.40,.24,.57,shoe,.06);box(k,0,-.50,.075,.405,.08,.575,'#c9c8bb',.025);legs.push({l,k});
}
dyn=false;
const sun=new T.DirectionalLight('#fff0cd',2.25);sun.position.set(-8,12,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.5,far:40});sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;scene.add(sun,sun.target);
scene.add(new T.HemisphereLight('#d5e5ff','#9a7959',1.5));const fill=new T.DirectionalLight('#abcfe9',1.15);fill.position.set(5,5,7);scene.add(fill);
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function pose(t){const ext=t<2.6;outside.visible=ext;inside.visible=!ext;hero.visible=true;
 let s=0,step=0,turn=0,reach=0,shock=0,lookY=0;
 if(ext){let [x,z]=pathAt([[0,-.6,7.0],[2.6,-.28,5.5]],t);hero.position.set(x,.09+.12*ease((6.6-z)/.38)+.16*ease((5.96-z)/.33),z);hero.rotation.y=Math.PI-.18;step=(7-z)/.63*2*Math.PI; s=1;camera.fov=47;camera.position.set(5.7-.18*t,4.6,19.7-.35*t);camera.lookAt(.1,2.65,3.7);}
 else if(t<5.5){let u=(t-2.6)/2.9,e=ease(u);let [x,z]=pathAt([[0,.05,-.15],[.65,.32,-1.48],[1,.32,-1.48]],u);hero.position.set(x,.49,z);hero.rotation.y=Math.PI-.20;step=Math.hypot(x-.05,z+.15)/.68*2*Math.PI;s=1-ease((u-.6)/.25);lookY=.22*e;camera.fov=49;camera.position.set(.16-.08*e,2.62,4.05-.12*e);camera.lookAt(.34,2.16,-1.85);}
 else if(t<7.6){let u=(t-5.5)/2.1;hero.position.set(.32,.49,-1.48);hero.rotation.y=Math.PI-.20;hero.visible=false;camera.fov=43;camera.position.set(1.40-.1*u,3.28,2.55-.18*u);camera.lookAt(.87,3.46,-2.90);}
 else{let u=(t-7.6)/2.4;hero.position.set(-.20-.36*ease(u),.49,-1.28+.15*ease(u));hero.rotation.y=Math.PI-.2+2.80*ease(u/.55);shock=ease(u*3);reach=.75*ease(u*2);camera.fov=54;camera.position.set(-.35-.10*u,2.45,4.16-.12*u);camera.lookAt(-.19,2.08,-1.90);}
 camera.updateProjectionMatrix();hips.position.y=.96+Math.abs(Math.sin(step))*.027*s+.008*Math.sin(t*3);
 torso.rotation.z=.027*Math.sin(step)*s+.016*Math.sin(t*2);head.rotation.set(-lookY-.09*shock, .14*Math.sin(t*1.8)+.24*shock,.04*Math.sin(t*2.1));
 for(let i=0;i<2;i++){let p=step+i*Math.PI,a=arms[i],l=legs[i];a.a.rotation.set(-.43*Math.sin(p)*s-.38*reach,0,(i?1:-1)*(.09+.34*shock));a.el.rotation.x=-.11-.30*reach-.16*Math.max(0,Math.sin(p))*s;l.l.rotation.x=.45*Math.sin(p)*s;l.k.rotation.x=-.44*Math.max(0,-Math.sin(p))*s;eyes[i].scale.y=.076*(1-.9*Math.exp(-Math.pow((t%3.7-1.17)/.075,2)));brows[i].rotation.z=(i?-1:1)*(.10+.39*shock);}
 mouth.scale.y=.027+.065*shock;mouth.scale.x=.088-.033*shock;
 const reveal=t>=6.45;bedText.visible=!reveal;tomText.visible=reveal;hinge.rotation.y=-1.45*ease((t-8.15)/1.5);
 sun.position.set(ext?-8:-3.8,ext?12:4.28,ext?8:3.0);sun.target.position.set(ext?0:.4,ext?1:1.5,ext?0:-1.3);sun.intensity=ext?2.25:2.0;
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);sun.target.updateMatrixWorld(true);sun.updateMatrixWorld(true);
 return {ext,cam:camera, sun, tint:ext?[1.0,.94,.82]:[1.0,.91,.76]};
}
return {scene,camera,pose,sun,hero};
}
