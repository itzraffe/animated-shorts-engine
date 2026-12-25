import fs from 'node:fs';import * as T from './vendor/three.mjs';import {makeWorld,DURATION,FPS} from './world.mjs';
const w=makeWorld(JSON.parse(fs.readFileSync(new URL('./vendor/font.json',import.meta.url))));const {scene,camera}=w;
const p=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
function visible(m){for(let o=m;o;o=o.parent)if(!o.visible)return false;return true}
function verts(m,bake){let g=m.geometry,a=g.attributes.position,b=g.attributes.normal,ix=g.index?.array,count=ix?ix.length:a.count,arr=new Float32Array(count*11),c=m.material.color; if(bake)nm.getNormalMatrix(m.matrixWorld);for(let i=0;i<count;i++){let k=ix?ix[i]:i;p.fromBufferAttribute(a,k);n.fromBufferAttribute(b,k);if(bake){p.applyMatrix4(m.matrixWorld);n.applyMatrix3(nm).normalize()}let off=i*11;arr.set([p.x,p.y,p.z,n.x,n.y,n.z,c.r,c.g,c.b,m.material.userData.kind,m.material.userData.em],off)}return arr}
const chunks=[], ranges=[], dyn=[];let offset=0;
function add(a){let r=[offset,a.length/11];chunks.push(Buffer.from(a.buffer));offset+=r[1];return r}
for(let t of [0,3]){w.pose(t);let a=[];scene.traverse(m=>{if(m.isMesh&&!m.userData.dynamic&&visible(m))a.push(verts(m,true))});let all=new Float32Array(a.reduce((s,q)=>s+q.length,0));let i=0;for(let q of a){all.set(q,i);i+=q.length}ranges.push(add(all))}
scene.traverse(m=>{if(m.isMesh&&m.userData.dynamic)dyn.push({m,range:add(verts(m,false))})});
fs.writeFileSync('geometry.bin',Buffer.concat(chunks));
const arr=[];for(let f=0;f<DURATION*FPS;f++){let t=f/FPS,{ext,sun}=w.pose(t);let vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
let lc=new T.OrthographicCamera(ext?-9:-5.5,ext?9:5.5,ext?9:5.5,ext?-9:-5.5,.1,40);lc.position.copy(sun.position);lc.lookAt(sun.target.position);lc.updateMatrixWorld(true);lc.updateProjectionMatrix();let lp=new T.Matrix4().multiplyMatrices(lc.projectionMatrix,lc.matrixWorldInverse);
arr.push({ext,cam:camera.position.toArray(),vp:vp.toArray(),lp:lp.toArray(),sun:sun.position.clone().sub(sun.target.position).normalize().toArray(),dynamic:dyn.map(q=>visible(q.m)?q.m.matrixWorld.toArray():null)})}
fs.writeFileSync('frames.json',JSON.stringify({fps:FPS,duration:DURATION,static:ranges,dynamic:dyn.map(q=>q.range),frames:arr}));console.log('static',ranges,'dynamic meshes',dyn.length,'vertices',offset,'frames',arr.length)
