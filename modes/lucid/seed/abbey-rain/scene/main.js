import * as T from 'three';
import {studioEnv} from './assets.js';
import {makeLook} from './look.js';
import {uniform as U,loadMaps,fires} from './stone.js';
import {scatter} from './scattering.js';
import {actors} from './pilgrim.js';
import {belfry} from './outworks.js';
import {journey} from './journey.js';
import {buildWorld} from './world.js';

const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
document.body.appendChild(renderer.domElement);
const scene=new T.Scene(), sky=new T.Color(0x48689c);
scene.background=sky;
const camera=new T.OrthographicCamera(-14,14,9,-9,.15,150);
camera.layers.enable(1);
const reflection=camera.clone();
reflection.layers.set(0);
const water=new T.WebGLRenderTarget(640,450,{type:T.HalfFloatType});
const look=makeLook(renderer,scene,camera,{
  exposure:1,bloom:{strength:.128,radius:.26,threshold:.86},
  fog:{color:0x688ace,near:68,far:105},vignette:.36
});
// Multisample the scene pass so subpixel stonework and brass do not shimmer.
look.composer.renderTarget1.samples=4;
look.composer.renderTarget2.samples=4;
function draw(){
 const dir=U.uView.value;
 reflection.position.copy(camera.position);reflection.position.y*=-1;
 reflection.lookAt(reflection.position.x-dir.x,reflection.position.y+dir.y,reflection.position.z-dir.z);
 reflection.updateMatrixWorld();
 U.uVP.value.multiplyMatrices(reflection.projectionMatrix,reflection.matrixWorldInverse);
 U.uMirror.value=true;U.uReflect.value=null;
 renderer.setRenderTarget(water);
 renderer.render(scene,reflection);
 renderer.setRenderTarget(null);
 U.uMirror.value=false;U.uReflect.value=water.texture;
 look.render();
}
window.lucid?.register({renderer,scene,camera,render:draw});
window.lucid?.setLoading(true);
U.uReflect.value=water.texture;
scene.environment=studioEnv(renderer);
scene.environmentIntensity=.29;
renderer.shadowMap.enabled=true;
const moon=new T.DirectionalLight(0x9cbfff,2.35);
moon.position.set(-9,12,-9);
moon.castShadow=true;
moon.shadow.mapSize.set(2048,2048);
Object.assign(moon.shadow.camera,{left:-18,right:18,top:18,bottom:-18});
moon.shadow.normalBias=.02;
scene.add(moon,new T.HemisphereLight(0xaccaff,0x181325,.51));
const rim=new T.DirectionalLight(0x719aff,1.06);
rim.position.set(7,3,1);scene.add(rim);
const points=[...fires.map(([x,z])=>[x,2.18,z]),[0,3.1,-12.9]].map(([x,y,z],i)=>{
 const lamp=new T.PointLight(i===4?0xffbb57:0xff812e,i===4?54:13,i===4?11:7,2);
 lamp.position.set(x,y,z);scene.add(lamp);return lamp;
});
const rig={yaw:.563,pitch:Math.asin(.398),zoom:1,target:new T.Vector3()};
function resize(){
 const size=Math.max(18.28,27.42*innerHeight/innerWidth);
 for(let c of [camera,reflection]){
  c.top=size/2;c.bottom=-c.top;c.right=c.top*innerWidth/innerHeight;c.left=-c.right;
  c.updateProjectionMatrix();
 }
 renderer.setSize(innerWidth,innerHeight);
 water.setSize(Math.ceil(innerWidth*.64),Math.ceil(innerHeight*.64));
 look.resize();
}
function frame(){
 const {yaw:a,pitch:p,zoom:z,target}=rig;
 const v=U.uView.value.set(Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p));
 const center=target.clone().add(new T.Vector3(Math.cos(a)*1.04,0,-Math.sin(a)*1.04)
   .addScaledVector(new T.Vector3(-Math.sin(a)*Math.sin(p),Math.cos(p),-Math.cos(a)*Math.sin(p)),3.96).divideScalar(z));
 camera.position.copy(center).addScaledVector(v,55);camera.lookAt(center);
 for(let c of [camera,reflection])if(c.zoom!==z){c.zoom=z;c.updateProjectionMatrix()}
 camera.updateMatrixWorld();
}
await loadMaps();
await buildWorld(scene);scatter(scene);
const player=await actors(scene);
const bells=await belfry(scene);
const walk=journey(scene,renderer.domElement,camera,rig,player);
walk.tick(0,0);
addEventListener('resize',resize);
resize();frame();
window.lucid?.setLoading(false);
let last=performance.now(),time=0;
renderer.setAnimationLoop(()=>{
 const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 time+=dt;U.uTime.value=time;
 points.forEach((p,i)=>p.intensity=(i===4?54:13)*(1+.1*Math.sin(time*9+i)+.11*Math.cos(time*15+i*1.7)));
 walk.tick(dt,time);bells(time);frame();draw();
});
