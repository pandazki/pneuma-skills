import * as T from 'three';
import {fires,pi,sat,west,uniform as U} from './stone.js';
import {obstacles} from './garden.js';

// World coordinates are in metres. The stair flight connects two walkable levels.
export function height(x,z){
  return z<-11.89?1.05:(Math.abs(x)<3.7?sat((-z-9.57)/2.15)*1.05:0);
}
function walkable(x,z){
  if(z<-26.42||z>30.69)return false;
  if(z<-15.1){
    if(Math.abs(x)>8.92)return false;
    if(z>-15.68&&Math.abs(x+.45)>.81)return false;
  }else if(z<-11.42){
    if(z<-12.41)return Math.abs(x+.45)<.81;
    if(Math.abs(x+.45)>1.19)return false;
  }else if(z<-9.43){
    if(Math.abs(x)>3.26)return false;
  }else if(z<14.2){
    if(x<west(z)+.79||x>11.78||z>7.55&&x< -1.21)return false;
  }else if(z<24.8){

    if(Math.abs(x-3)>1.77)return false;
  }else if(Math.abs(x-3)>4.13)return false;
  for(let [cx,cz] of fires)if(Math.abs(x-cx)<1.014&&Math.abs(z-cz)<1.014)return false;
  for(let [cx,cz,rx,rz] of obstacles)if(Math.abs(x-cx)<rx&&Math.abs(z-cz)<rz)return false;
  return true;
}

const v2=(x,z)=>new T.Vector2(x,z);
function clear(a,b){
 const steps=Math.ceil(a.distanceTo(b)*14);
 for(let i=1;i<=steps;i++)if(!walkable(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps))return false;
 return true;
}
export function planner(){
 const nx=111,nz=294, toPoint=i=>v2((i%nx)/5-10,Math.floor(i/nx)/5-27);
 const grid=Array.from({length:nx*nz},(_,i)=>{
   const p=toPoint(i);return walkable(p.x,p.y)?p:null;
 });
 const nearest=point=>{
   let idx=-1,best=Infinity;
   for(let i=0;i<grid.length;i++)if(grid[i]){
     const d=grid[i].distanceToSquared(point);
     if(d<best){best=d;idx=i;}
   }
   return idx;
 };
 return function path(start,end){
   const first=nearest(start),goal=nearest(end),dest=grid[goal];
   if(clear(start,dest))return [dest.clone()];
   const queue=[first],pred=new Int32Array(grid.length).fill(-1);
   pred[first]=first;
   for(let i=0;i<queue.length&&pred[goal]===-1;i++){
     const a=queue[i];
     for(const step of [1,-1,nx,-nx,nx+1,nx-1,1-nx,-1-nx]){
       let idx=a+step;
       if(!grid[idx]||pred[idx]!==-1)continue;
       if(Math.abs(step)>nx-2&&Math.abs(step)!==nx){
         const jump=Math.sign(step)*nx;
         if(!grid[a+jump]||!grid[idx-jump])continue;
       }
       pred[idx]=a;queue.push(idx);
     }
   }
   if(pred[goal]===-1)return [];
   const raw=[];
   for(let a=goal;a!==first;a=pred[a])raw.push(grid[a]);
   raw.reverse();
   const smooth=[];let from=start;
   for(let i=0;i<raw.length;){
     let j=raw.length-1;
     while(j>i&&!clear(from,raw[j]))j--;
     smooth.push(raw[j].clone());from=raw[j];i=j+1;
   }
   return smooth;
 };
}

export function journey(scene,canvas,camera,rig,player){
 const path=planner();
 const marker=new T.Group();scene.add(marker);
 const gold=new T.MeshBasicMaterial({color:new T.Color(1.55,.69,.12),transparent:true,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<2;i++){
   let ring=new T.Mesh(new T.RingGeometry(.29+i*.11,.31+i*.11,48),gold);
   ring.rotation.x=-pi*.5;marker.add(ring);
 }
 for(let i=0;i<4;i++){
   let diamond=new T.Mesh(new T.OctahedronGeometry(.06),gold);
   diamond.position.set(Math.cos(i*pi/2)*.437,.03,Math.sin(i*pi/2)*.437);
   marker.add(diamond);
 }
 const root=player.root, pos=root.position;
 let route=[],moving=0,distance=0, facing=-.132, age=0,phase=0;
 let yaw=rig.yaw,pitch=rig.pitch,zoom=rig.zoom;
 const pointers=new Map(),raycaster=new T.Raycaster();
 function to(x,z){
   const next=path(v2(pos.x,pos.z),v2(x,z));
   if(next.length===0)return;
   route=next;age=0;
   const goal=next.at(-1);
   marker.position.set(goal.x,height(goal.x,goal.y)+.082,goal.y);
 }
 function pick(x,y){
   const bounds=canvas.getBoundingClientRect();
   raycaster.setFromCamera(v2((x-bounds.left)/bounds.width*2-1,1-2*(y-bounds.top)/bounds.height),camera);
   const {ray}=raycaster;
   const onLevel=h=>ray.at((h-ray.origin.y)/ray.direction.y,new T.Vector3());
   const portal=ray.at((-13.48-ray.origin.z)/ray.direction.z,new T.Vector3());
   if(Math.abs(portal.x+.45)<1.45 && portal.y>.96&&portal.y<6.2 &&
      ((pos.z>-12.8&&ray.direction.z<0)||(pos.z<-15&&ray.direction.z>0))){
     to(-.45,pos.z>-12.8?-16.8:-8.37);return;
   }
   let goal=onLevel(0);
   const upper=onLevel(1.05);
   if(upper.z< -11.72)goal=upper;
   else if(Math.abs(goal.x)<3.7&&goal.z< -9.51){
     for(let i=0;i<6;i++)goal=onLevel(height(goal.x,goal.z));
   }
   to(goal.x,goal.z);
 }
 const changeZoom=k=>zoom=T.MathUtils.clamp(zoom*k,.64,2.7);
 function separation(){
   const [a,b]=[...pointers.values()];
   return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.pointerType==='mouse'&&e.button!==0&&e.button!==2)return;
   e.preventDefault();
   if(e.isTrusted)canvas.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,drag:e.button===2});
   if(pointers.size>1)for(let p of pointers.values())p.drag=true;
 });
 canvas.addEventListener('pointermove',e=>{
   const p=pointers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)>4)p.drag=true;
   const before=pointers.size===2?separation():0;
   p.x=e.clientX;p.y=e.clientY;
   if(before){changeZoom(separation()/before);return}
   if(p.drag){
     yaw-=dx*.0073;pitch=T.MathUtils.clamp(pitch+dy*.004,.295,1.14);
     canvas.style.cursor='grabbing';
   }
 });
 canvas.addEventListener('pointerup',e=>{
   const p=pointers.get(e.pointerId);
   if(!p)return;
   pointers.delete(e.pointerId);canvas.style.cursor='';
   if(!p.drag&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<6)pick(e.clientX,e.clientY);
 });
 function cancel(e){pointers.delete(e.pointerId);canvas.style.cursor=''}
 canvas.addEventListener('pointercancel',cancel);
 canvas.addEventListener('lostpointercapture',cancel);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();changeZoom(Math.exp(-e.deltaY*(e.deltaMode===1?.05:.00142)));
 },{passive:false});
 window.addEventListener('keydown',e=>{
   if(e.code==='Home'||e.code==='KeyR'&&!e.metaKey&&!e.ctrlKey){
     yaw=.563; pitch=Math.asin(.398);zoom=1;
     route=[];pos.set(0,0,0);facing=-.132;rig.target.copy(pos);
   }
 });
 function tick(dt,t){
   const ease=k=>1-Math.exp(-dt*k);
   let travel=dt*3.18;
   const walking=route.length>0;
   while(travel>0&&route.length){
     let p=route[0],x=p.x-pos.x,z=p.y-pos.z,len=Math.hypot(x,z);
     const step=Math.min(len,travel);
     if(len>.0001){
       facing=Math.atan2(-x,-z);
       pos.x+=step*x/len;pos.z+=step*z/len;
       travel-=step;distance+=step;
     }
     if(len<=step)route.shift();else break;
   }
   moving+=((walking?1:0)-moving)*ease(13);
   pos.y=height(pos.x,pos.z);
   const dr=facing-root.rotation.y;
   root.rotation.y+=Math.atan2(Math.sin(dr),Math.cos(dr))*ease(15);
   U.uHero.value.copy(pos);
   rig.target.lerp(pos,ease(4.32));
   rig.yaw+=(yaw-rig.yaw)*ease(14);
   rig.pitch+=(pitch-rig.pitch)*ease(14);
   rig.zoom+=(zoom-rig.zoom)*ease(13);
   phase=distance*3.82;
   player.step(t,phase,moving);
   age+=dt;
   marker.visible=route.length>0;
   marker.scale.setScalar(.94+Math.cos(age*5)*.07);
   gold.opacity=.71+.15*Math.sin(age*5);
 }
 return {tick,to,position:pos,get remaining(){return route.length},get pace(){return moving}};
}
