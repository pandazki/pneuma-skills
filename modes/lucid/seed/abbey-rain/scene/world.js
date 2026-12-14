import {grounds} from './garden.js';
import {weather} from './weather.js';
import {terraces} from './outworks.js';
import {Masonry,fires,contact,pavement,rand,range,west} from './stone.js';

import {architecture,buildChurch,standards} from './abbey.js';
import {beyond,threshold,blueMists,rooks} from './beyond.js';
export async function buildWorld(scene){
 const m=new Masonry(),b=m.put.bind(m);
 pavement(m,-12,14.1,-13.5,15.4);
 const {wall,band}=architecture(m);
 m.church=true;buildChurch(m);m.church=false;
 beyond(m);
 threshold(scene);blueMists(scene);
 await standards(scene);
 for(let j=0;j<56;j++){
   const z=j*.5-13.13;
   for(const x of [west(z),13.77]){
     const left=x<0, yaw=left&&z<1.85&&z>-10?-.313:0;
     const high=.99+.06*Math.sin(j*.71);
     for(let i=0;i<5;i++)b(x+range(-.028,.028),high*(i+.5)*.2,z,range(.37,.45),high*.2-.012,.492,0x778092,0,1,yaw);
     for(let i=0;i<2;i++)b(x,high+.087,z+i*.249-.125,.58,.134,.239,0x94a2b7,0,1,yaw);
     if(j%3===0){
       const h=range(.23,.52);
       wall(x,high+.13,z+.18,.44,h,.39,0x727f91,.3);
     }
     if(j%11===0){
       wall(x,-.15,z+.34,.71,1.83,.71,0x737e8e,.35);
       band(x,1.49,z+.357,.75,.75);
       for(let k=0;k<5;k++)b(x+range(-.31,.31),1.83,z+range(-.3,.3),.144,.086,.171);
     }
     contact(x,z,1.27,.89,.81);
   }
 }
 for(let [x,z] of fires){

   b(x,1.86,z,.69,.07,.69,0xff7612,2,2.1);
   contact(x,z,1.45,1.45);
 }
 grounds(m);weather(scene);
 b(-12.87,-6.18,-2.65,5.29,11.21,5.72,0x45444a);
 b(13.32,-5.68,-15.47,4.65,9.38,4.71,0x444343);
 b(-4.39,-5.68,30.42,5.28,10.14,5.07,0x444343);

 terraces(m);rooks(scene);
 m.build(scene);
}
