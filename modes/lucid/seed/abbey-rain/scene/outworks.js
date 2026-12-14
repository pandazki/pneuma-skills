import * as T from 'three';
import {rand,range,pi,uniform as U} from './stone.js';
import {architecture} from './abbey.js';
import {instance,loadModel} from './assets.js';

export function terraces(m){
 const {wall,band,b,course,pinnacle}=architecture(m);
 // Broken descending scarps, relieved by stone buttresses. Only the nearest
 // ledges have individual stones. Lower courses are lost in the cloud.
 function cliff(x,z,w,d,top){
   let edge=[];
   for(let side of [-1,1]){
     for(let i=0;i<w;i+=1.02)edge.push([x-w*.5+i,z+side*d*.5]);
     for(let i=.42;i<d;i+=1.02)edge.push([x+side*w*.5,z-d*.5+i]);
   }
   for(let [px,pz] of edge){
     let r=range(.5,1.42),y=top-range(.38,1.43),a=range(-.16,.16);
     b(px,y-8,pz,r,16,r,0x4a5668,0,1,a);
     for(let j=0;j<6;j++){
       let h=range(.29,.63);
       b(px,y-h*.5,pz,r+.02,h-.028,r+.02,0x657083,0,1,a);
       y-=h;
     }
     for(let j=0;j<3;j++){
       const w1=range(.19,.57);
       b(px+range(-.6,.6),top-range(1.82,4.6),pz+range(-.58,.58),w1,range(1.1,2.91),w1,0x53637e);
     }
   }
 }
 cliff(-12.71,-2.8,4.78,5.27,-.39);
 cliff(13.49,-15.72,4.57,4.3,-.71);
 cliff(-4.39,30.35,5.23,4.96,-.39);
 cliff(3,28,10.45,7.84,-.03);
 cliff(0,-21.69,20.61,12.92,.87);
 cliff(1.05,.95,25.86,28.68,-.14);
 for(let s of [-1,1]){
   for(let k=0;k<3;k++){
     const z=16.64+k*3,x=3+s*2.58;
     wall(x,-5.7,z+.57,.99,5.37,1.14,0x535e72,.81);
     band(x,-.64,z+.69,1.03,1.37);
     b(x,-10,z,1.29,13,1.28,0x465274);
     if(k<2){
       for(let i=0;i<12;i++){
         let a=pi*(i+.5)/12;
         b(x,-2.25+Math.sin(a)*1.23,z+1.5+Math.cos(a)*1.23,.34,.36,.59,0x8893aa,0,1,-pi/2,a);
       }
     }
   }
 }
 for(let j of [1.5,4.5]){
   b(j,3.68,31.45,2.56,.159,.18,0x50331f);
   for(let s of [-1,1]){
     b(j+s*.87,3.48,31.45,.13,.66,.13,0x684a37,0,1,0,s*.82);
     for(let k=0;k<3;k++){
       const x=j+s*.753+range(-.06,.06),h=range(.21,.48);
       b(x,1.11+h*.5,31.44,.132,h,.13,0xffcc71);
       b(x,1.16+h,31.44,.064,.139,.064,0xff9d24,2,2.53);
     }
   }
 }
 for(let x of [-1.43,7.43]){
   wall(x,0,27.91,.54,.63,3.77);
   for(let k=0;k<53;k++){
     b(x+range(-.47,.49),.73,range(24.35,28),.08,range(.17,.55),.09,0x577637,0,1,rand(),range(-.6,.6));
   }
 }
 // Paired bell towers break the silhouette over the central arch.
 m.church=true;
 for(let x of [-4.49,3.6]){
   wall(x,9.91,-12.94,2.08,3.12,2.18,0x616a7d,.62);
   band(x,12.72,-12.81,2.17,2.43);
   for(let s of [-1,1]){
     for(let t of [0,1])pinnacle(x+s*.96,13.04,-13.12-t*1.96,.38,1.27);
     for(let j=0;j<4;j++)b(x+s*.39,11.32+j*.311,-12.91,.27,.26,.142,0xffaa33,2,range(.45,1.44));
   }
   pinnacle(x,13.02,-14.06,1.95,4.71);
 }
 m.church=false;
}

export async function belfry(scene){
 const bell=await loadModel('./models/vesper.glb');
 const bells=[];
 for(let x of [1.5,4.5]){
   const axle=new T.Group();axle.position.set(x,3.68,31.45);
   const body=instance(bell,{position:[0,-1.53,0]});
   axle.add(body.root);scene.add(axle);bells.push(axle);
 }
 const lantern=new T.PointLight(0xff9440,0,7.5);
 lantern.position.set(3,2.48,29.42);scene.add(lantern);
 return t=>{
   const wake=T.MathUtils.smoothstep(U.uHero.value.z,20,27);
   lantern.intensity=wake*(11+Math.cos(t*3.35));
   bells.forEach((obj,i)=>obj.rotation.x=(.026+wake*.55)*Math.sin(t*(3.35+i*.4)+i));
 };
}
