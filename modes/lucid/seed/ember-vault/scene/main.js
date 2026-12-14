import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { kit } from './carving.js';
import { palette, sources } from './patina.js';
import { optics } from './lens.js';
import { standards, pilgrim } from './pilgrim.js';
import { cathedral } from './transept.js';
import { grounds, paving } from './courtyard.js';
import { chasm } from './chasm.js';
import { weather } from './tempest.js';

const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();
let viewSize=23.5;
const camera=new THREE.OrthographicCamera(-viewSize*innerWidth/innerHeight/2,viewSize*innerWidth/innerHeight/2,viewSize/2,-viewSize/2,.1,180);
camera.position.set(13,21,44);
let lens;
window.lucid?.register({renderer,scene,camera,render:()=>lens?.render()});
window.lucid?.setLoading(true);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.set(0,4.6,0);controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=false;
controls.minPolarAngle=.61;controls.maxPolarAngle=1.24;controls.minZoom=.65;controls.maxZoom=1.8;
controls.rotateSpeed=.5;controls.zoomSpeed=.75;controls.mouseButtons.LEFT=THREE.MOUSE.ROTATE;

const {m,u}=await palette();
const stones=kit(scene);
const banners=standards(scene,stones,m);
paving(scene,stones,m);
cathedral(scene,stones,m,banners.flag);
grounds(scene,stones,m);
stones.finish();
const {knight,pose}=pilgrim(scene,m);
const animateWeather=weather(scene,u);
// Layers 1 and 2 cast static and moving shadows. Layer 3 is the
// above-ground courtyard seen in the pavement's reflected view.
chasm(scene,u);
lens=optics(renderer,scene,camera,controls,knight,u);
const fireLights=sources.map(([x,,z])=>({position:new THREE.Vector3(x,2.7,z)}));

// Click target is transient; never a gameplay reticle.
const marker=new THREE.Mesh(new THREE.RingGeometry(.28,.31,36),new THREE.MeshBasicMaterial({color:'#dfbd7e',transparent:true,opacity:0,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.position.y=.055;scene.add(marker);

// Navigation: bounded walkable polygon, obstacle-aware A* and smoothed waypoints.
const obstacles=[...fireLights.map(l=>({x:l.position.x,z:l.position.z,r:1.08}))];
const bounds={minX:-8.25,maxX:8.25,minZ:-4.4,maxZ:10.8};
function walkable(x,z){return x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ&&!obstacles.some(o=>(x-o.x)**2+(z-o.z)**2<(o.r+.26)**2);}
function segmentClear(a,b){const d=a.distanceTo(b),n=Math.ceil(d/.2);for(let i=0;i<=n;i++){const t=i/Math.max(n,1);if(!walkable(THREE.MathUtils.lerp(a.x,b.x,t),THREE.MathUtils.lerp(a.z,b.z,t)))return false;}return true;}
function route(start,end){
 if(segmentClear(start,end))return [end];
 const step=.45,offsetX=-8.1,offsetZ=-4.3,nx=37,nz=34;
 const cell=p=>[THREE.MathUtils.clamp(Math.round((p.x-offsetX)/step),0,nx-1),THREE.MathUtils.clamp(Math.round((p.z-offsetZ)/step),0,nz-1)];
 const [sx,sz]=cell(start),[ex,ez]=cell(end),id=(x,z)=>z*nx+x,goal=id(ex,ez);
 const open=[id(sx,sz)],came=new Map(),g=new Map([[open[0],0]]),closed=new Set();
 let found=false;
 while(open.length){open.sort((a,b)=>(g.get(a)+Math.hypot(a%nx-ex,Math.floor(a/nx)-ez))-(g.get(b)+Math.hypot(b%nx-ex,Math.floor(b/nx)-ez)));const cur=open.shift();if(cur===goal){found=true;break;}closed.add(cur);const x=cur%nx,z=Math.floor(cur/nx);
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const xx=x+dx,zz=z+dz,k=id(xx,zz);if(xx<0||zz<0||xx>=nx||zz>=nz||closed.has(k)||!walkable(offsetX+xx*step,offsetZ+zz*step))continue;
 if(dx&&dz&&(!walkable(offsetX+x*step,offsetZ+zz*step)||!walkable(offsetX+xx*step,offsetZ+z*step)))continue;
 const cost=g.get(cur)+Math.hypot(dx,dz);if(cost<(g.get(k)??Infinity)){came.set(k,cur);g.set(k,cost);if(!open.includes(k))open.push(k);}}
 }
 if(!found)return [];
 const raw=[end];let k=goal;while(came.has(k)){raw.push(new THREE.Vector3(offsetX+(k%nx)*step,.06,offsetZ+Math.floor(k/nx)*step));k=came.get(k);}raw.reverse();
 const smooth=[];let current=start;for(let i=0;i<raw.length;){let j=raw.length-1;while(j>i&&!segmentClear(current,raw[j]))j--;smooth.push(raw[j]);current=raw[j];i=j+1;}return smooth;
}
let path=[],markerLife=0,moving=0,walkPhase=0;const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.06),hit=new THREE.Vector3();
let down=null;renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0)down={x:e.clientX,y:e.clientY,t:performance.now(),dragged:false};});
renderer.domElement.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down.dragged=true;});
renderer.domElement.addEventListener('pointercancel',()=>{down=null;});
renderer.domElement.addEventListener('pointerup',e=>{
 if(!down)return;const distance=Math.hypot(e.clientX-down.x,e.clientY-down.y),dragged=down.dragged;down=null;if(distance>6||dragged)return;
 const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);
 if(!ray.ray.intersectPlane(plane,hit))return;
 hit.x=THREE.MathUtils.clamp(hit.x,bounds.minX+.1,bounds.maxX-.1);hit.z=THREE.MathUtils.clamp(hit.z,bounds.minZ+.1,bounds.maxZ-.1);
 for(const o of obstacles){let dx=hit.x-o.x,dz=hit.z-o.z,d=Math.hypot(dx,dz);if(d<o.r+.4){if(d<.001){dx=1;dz=0;d=1;}hit.x=o.x+dx/d*(o.r+.42);hit.z=o.z+dz/d*(o.r+.42);}}
 if(!walkable(hit.x,hit.z))return;path=route(knight.position.clone(),hit.clone());marker.position.set(hit.x,.056,hit.z);markerLife=1;
});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{if(e.code==='KeyR'){path=[];knight.position.set(0,.06,5);knight.rotation.y=Math.PI;controls.target.set(0,4.6,0);camera.position.set(13,21,44);camera.zoom=1;camera.updateProjectionMatrix();}if(e.code==='KeyH')document.querySelector('.hud').classList.toggle('hidden');});
function resize(){const a=innerWidth/innerHeight;camera.left=-viewSize*a/2;camera.right=viewSize*a/2;camera.top=viewSize/2;camera.bottom=-viewSize/2;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);lens.resize();}
window.addEventListener('resize',resize);resize();
const followTarget=new THREE.Vector3(),followDelta=new THREE.Vector3();
let last=performance.now(),elapsed=0,frame=0,fpsTime=0,fpsFrames=0,measuredFps=0;
const fpsNode=document.querySelector('#fps');
window.demo={scene,camera,renderer,knight,controls,walkable,route,get state(){return {position:knight.position.toArray(),waypoints:path.map(p=>p.toArray()),zoom:camera.zoom,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,renderFps:measuredFps};}};
window.lucid?.setLoading(false);
renderer.setAnimationLoop(()=>{
 const now=performance.now(),dt=Math.min((now-last)/1000,.05);const rawDt=(now-last)/1000;last=now;elapsed+=dt;frame++;fpsTime+=rawDt;fpsFrames++;
 if(fpsTime>.6){measuredFps=fpsFrames/fpsTime;fpsNode.textContent=Math.round(measuredFps)+' FPS';fpsTime=0;fpsFrames=0;}
 const target=path[0];let actualMove=false;
 if(target){const dx=target.x-knight.position.x,dz=target.z-knight.position.z,d=Math.hypot(dx,dz);if(d<.08)path.shift();else{const dist=Math.min(d,dt*2.65);knight.position.x+=dx/d*dist;knight.position.z+=dz/d*dist;const a=Math.atan2(dx,dz);knight.rotation.y+=Math.atan2(Math.sin(a-knight.rotation.y),Math.cos(a-knight.rotation.y))*(1-Math.exp(-dt*12));actualMove=true;}}
 moving=THREE.MathUtils.damp(moving,actualMove?1:0,9,dt);walkPhase+=dt*(actualMove?9:2);
 const wind=animateWeather(elapsed,renderer.domElement.height);
 pose(elapsed,walkPhase,moving,wind);
 followTarget.set(knight.position.x*.58,4.6,knight.position.z*.48-2.4);followDelta.copy(followTarget).sub(controls.target).multiplyScalar(1-Math.exp(-dt*1.8));camera.position.add(followDelta);controls.target.add(followDelta);controls.update();
 banners.move(elapsed,wind);
 markerLife=Math.max(0,markerLife-dt*.65);marker.material.opacity=markerLife*.8;marker.scale.setScalar(1+(1-markerLife)*.4);
 lens.render();
});
