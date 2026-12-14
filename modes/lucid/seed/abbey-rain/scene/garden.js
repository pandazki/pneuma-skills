import {rand,range,pi,contact} from './stone.js';
import {architecture} from './abbey.js';
import {pavement,west} from './stone.js';

export const candles=[];
export const obstacles=[];
const greens=[0x454f28,0x505a32,0x6a6631,0x414f2d,0x353e25];
const leaf=()=>greens[Math.floor(rand()*greens.length)];
const stone=0x717c91;
export function grounds(m){
 const {b,wall,course,band,pier,pinnacle,lancet,pointed}=architecture(m);
 function candlesAt(x,y,z,n=4){
   contact(x,z,1.21,1.21,.56,true);
   for(let j=0;j<n;j++){
     const xx=x+range(-.34,.34),zz=z+range(-.25,.25);
     const h=range(.205,.72),w=range(.112,.181);
     b(xx,y+h*.5,zz,w,h,w,0xffdf9a,0,4.6);
     b(xx,y+h-.04,zz,w+.014,.074,w+.014,0xffa32a,2,.76);
     candles.push([xx,y+h+.055,zz]);
   }
 }
 function tuft(x,z,y=0,scale=1){
   const w=range(.17,.51)*scale;
   contact(x,z,w*1.92,w*2.35,.86);
   for(let i=0;i<7;i++){
     const xx=x+range(-w,w),zz=z+range(-w,w),h=range(.08,.4)*scale;
     b(xx,y+h*.39,zz,range(.025,.066),h,.042,leaf(),0,1.3,rand()*pi,range(-.75,.75));
     if(rand()>.84)b(xx,y+h*.88,zz,.045,.046,.045,rand()>.51?0xffbe2a:0xafa251,2,range(.14,.47));
   }
   b(x,y+.042,z,w,.093,w*.65,leaf(),0,.6);
 }
 function ivy(x,y,z,length,dir=1){
   for(let j=0;j<5;j++){
     let xx=x+range(-.38,.33),zz=z+range(-.07,.06);
     for(let i=0;i<length*range(5,12);i++){
       let a=y-i*.107;
       xx+=range(-.05,.05);
       b(xx,a,zz,.029,.15,.044,0x493c2c);
       b(xx+(i%2?.067:-.047),a,zz+.026*dir,range(.076,.143),.14,.079,leaf(),0,1.41,rand(),range(-.69,.7));
     }
   }
 }
 function rubble(x,z,y,num){
   for(let i=0;i<num;i++){
     let a=range(.054,.28);
     let xx=x+range(-1.06,1.06),zz=z+range(-.6,.6);
     b(xx,y+.21*a,zz,range(.84,1.7)*a,.64*a,a,rand()<.7?stone:0x514b44,0,1,rand()*pi,range(-.32,.32),range(-.23,.23));
     contact(xx,zz,a*1.38,a*1.35);
   }
 }
 // Isolated flanking ruins leave the procession path open.
 for(let j=0;j<26;j++){
   const x=-11.65+j;
   if(x>0&&x<6)continue;
   const h=range(.53,1.05);
   wall(x,-.36,15.49,1,h+.36,.72,stone,.46);
   if(j%4===0)wall(x,h,15.42,.4,.38,.45,stone,.38);
   if(j%3===0)tuft(x,14.67);
 }
 for(let x=-10;x< -1;x++){
   let z=10.5+(x+6)*.32, h=3.61-.36*Math.abs(x+6)+range(-.29,.43);
   wall(x,-.26,z,1,h+.26,1.78,stone,.39);
   band(x,h,z,1,1.83);
   wall(x,-.14,z+1.19,.98,h-.21,1.28,stone,.43);
   wall(x,-.11,z+2.26,1,h-.74,1.18,stone,.38);
   if(x%3===0)ivy(x,h+.36,z+.135,h+.21);
   if(x%2===0)ivy(x,h-.42,z+1.27,h);
   if(x%2===0)wall(x,h+.31,z-.31,.63,.21,.61,stone,.3);
   rubble(x,z-2,0,15);
   contact(x,z-1.3,1.81,1.91);
 }
 wall(-2.21,0,13.06,1.72,2.16,1.37,stone,.42);
 candlesAt(-2.24,2.17,12.48,5);
 candlesAt(-3.71,1.68,13.3,3);
 wall(-3.71,0,13.63,1,1.67,1.2,stone,.41);
 ivy(-2.31,2.25,13.18,2.07);
 for(let i=0;i<15;i++){
   let z=-6.4+i,h=3.77-i*.147+range(-.45,.63);
   const x=13.33;
   wall(x,-.2,z+.5,1.28,h+.18,1,stone,.41);
   band(x,h,z+.52,1.25,1.09);
   if(i%3===0){
     wall(x-.12,h+.29,z+.38,.62,.49,.6,stone,.37);
     ivy(x-.16,h+.39,z+.69,h);
   }
   if(i%3===2)wall(x-.69,-.1,z+.55,.68,h*.59,.92);
   tuft(x-.98,z);
   contact(x-.67,z,1.54,2.24);
 }
 wall(12.65,-.15,-5.44,1.07,4.24,1.4);
 ivy(12.76,4.16,-5.34,2.72);
 for(const [x,z] of [[-7.13,3.47],[-7.8,3.36],[-8.39,2.72],[9.1,-10.14],[-6.42,7.89],[10.54,2.42]]){
   const h=range(.24,.933);
   wall(x,0,z,.81,h,.62,stone,.45);
   rubble(x,z,0,12);
   tuft(x,z);obstacles.push([x,z-.32,.72,.72]);
 }
 for(let i=0;i<37;i++){
   let x=range(-9.62,10.6),z=range(-12.73,8.65);
   tuft(west(z)+range(.31,1.28),z,0,range(.43,1.39));
   if(Math.abs(x)>3.6)tuft(x,range(-12.36,-10.62),0,range(.8,1.82));
   if(i%5===0){
     contact(west(z),z,2.34,2.4,.73);
     ivy(west(z),1.14,z,1.28);
     rubble(west(z)+.8,z,0,7);
     rubble(x,range(9.5,13.5),0,7);
   }
 }
 for(let [x,z] of [[-4,4.53],[9.6,6.5],[-4.8,-9.8],[5.34,-9.68],[9,-6.6],[-7.44,.68]]){
   for(let i=0;i<6;i++)tuft(x+range(-.57,.57),z+range(-1.06,1.06));
   rubble(x,z,0,11);
 }
 for(let i=0;i<58;i++){
   const x=range(-9,10),z=range(-8.5,13), w=range(.022,.1);
   b(x,.02,z,w,.02,w*.7,rand()>.5?0x5d4321:0x876131,0,1,rand()*pi);
 }
 // Jagged end piers and chipped courses at the ruined corners.
 wall(-6.37,2.09,10.5,1.67,2.42,1.88,stone,.54);
 band(-6.37,4.43,10.58,1.71,1.94);
 wall(-6.74,4.73,10.17,.9,.39,.82,stone,.41);
 ivy(-5.76,4.81,10.71,3.16);
 wall(13.52,1.13,-2.67,1.47,3.26,1.58,stone,.55);
 band(13.52,4.27,-2.56,1.58,1.66);
 wall(13.74,4.54,-2.59,.89,.63,1.2,stone,.47);
 wall(13.16,1.46,3.94,1.21,2.28,1.38,stone,.46);
 band(13.16,3.75,4.03,1.32,1.47);
 ivy(13.42,4.08,4.19,2.98);
 for(let z of [-4.2,-2.5,2.88,4.36,7.12])ivy(14.6,3.04,z,2.31);
 for(let i=0;i<19;i++){
   const x=range(-7.73,-5.9),z=range(2.11,3.95),r=range(.134,.452);
   b(x,r*.5,z,r,r*.86,r*.85,stone,0,1,rand()*.32,rand()*.16);
   tuft(x,z,0,.72);
 }
 for(let [x,z] of [[10.06,3.69],[10.26,7.63],[-4.8,5.87],[6.44,-8.2],[-6.01,-9.05],[-8.72,-.19]]){
   rubble(x,z,0,11);
   for(let i=0;i<8;i++)tuft(x+range(-.61,.61),z+range(-.58,.58),0,range(.63,1.09));
 }
 // The back court encloses a processional garden and side chapels.
 pavement(m,-10.5,10.5,-28.5,-15,1.05);
 for(const s of [-1,1]){
   for(let j=0;j<4;j++){
     let z=-16.1-3.56*j;
     wall(9.76*s,1.05,z+.55,.81,4.6,1.11);
     band(9.76*s,5.44,z+.55,.87,1.1);
     pinnacle(9.76*s,5.74,z,.84,2.43);
     ivy(9.76*s,5.8,z+.7,3);
     if(j<3){
       for(let l=0;l<7;l++){
         b(9.76*s,1.57,z-l*.5,.44,.99,.495,stone);
         b(9.76*s,2.12,z-l*.5,.62,.13,.49,0x9aa2ac);
       }
     }
     for(let i=-1;i<=1;i++)tuft(s*8.73,z+i,1.05,1.53);
   }
   for(let j=0;j<4;j++){
     const z=-17.3-j*2.92;
     for(let i=0;i<2;i++){
       let x=s*(3.66+i*2.75);
       const h=range(.45,.95);
       wall(x,1.04,z,1.37,h,1.89);
       course(x,h+1.035,z+.1,1.55,.16,2.02,0x999da2,.68);
       b(x,h+1.67,z-1.56,.19,1.18,.21,0x8e97aa);
       b(x,h+1.92,z-1.56,.79,.18,.21,0x8e97aa);
       ivy(x,h+1.23,z+.14,h);
       if(i===0)candlesAt(x,h+1.21,z-.42,3);
       obstacles.push([x,z-.91,1.08,1.32]);
       tuft(x-.88,z-.14,1.05);
     }
   }
   wall(s*5.7,.81,-28,8.68,5.44,.84);
   for(let j=0;j<4;j++){
     lancet(s*(2.66+j*2.11),2.31,-27.95,1.21,3.29);
     pier(s*(1.66+j*2.11),-27.16,.8,6.12,2.24);
   }
 }
 wall(0,1.01,-28.1,3.44,7,.84);
 lancet(0,1.89,-28,2.59,5.3);
 for(let i=-1;i<=1;i++)candlesAt(i,1.08,-27.32,5);
 // Long walkable southern causeway to the watch post.
 pavement(m,.4,5.62,15.4,24);
 pavement(m,-2.52,8.54,24,32);
 for(let s of [-1,1]){
   for(let j=0;j<9;j++){
     let z=15.5+j,x=3+s*2.46;
     b(x,.42,z,.43,.88,.986,stone);
     b(x,.91,z,.52,.13,.99,0x9fa8b5);
     if(j%4===0){
       wall(x,0,z+.36,.72,1.43,.72);
       band(x,1.4,z+.38,.71,.75);
       if(j>=4)candlesAt(x,1.73,z,3);
     }
   }
   for(let j=0;j<4;j++){
     const z=25+j*2;
     wall(3+s*5,0,z+1,.76,1.11,1.99);
     if(j%3===0)pier(3+s*5,z+.48,.84,4.5,2.28);
     tuft(3+s*4.3,z);
   }
   wall(3+s*3.74,0,24.53,2.54,1.19,.47);
 }
 wall(3,-.1,31.95,10.27,1.22,.72);
 for(let i=-1;i<=1;i++){
   let x=3+3*i;
   pier(x,31.6,.88,4.66,2.22);
   if(i<1)pointed(x+1.5,3.43,31.72,1.22,1.67,.31,.67,stone,11);
   candlesAt(x+.74,1.13,31.52,4);
 }
 // East wall draped in ivy, descending towards the footbridge.
 for(let i=0;i<14;i++){
   const z=-5+i,y=i<10?3.1-i*.051+range(-.31,.26):1.75-(i-10)*.27;
   const xx=14.48+Math.round(rand()*2)*.21;
   wall(xx,-4.31,z,1.22,y+4.31,1.22,stone,.45);
   band(xx,y,z+.04,1.14,1.22);
   if(i%4===0)wall(xx,-2,z+.43,1.32,y+2.62,.64,stone,.42);
   if(i===6)candlesAt(xx,y+.34,z-.62,4);
   if(i%3===2)for(let j=0;j<7;j++){
     const x=xx+.73+range(0,.05),zz=z-range(-.02,.72);
     const l=range(8,29);
     for(let k=0;k<l;k++){
       b(x+Math.sin(.64*k)*.067,y+.27-.11*k,zz+.064*Math.sin(k*.36),.149,.184,.16,leaf(),0,1.51,rand()*pi,.48*rand());
     }
   }
   if(i%3===1){
     wall(xx+.97,-3.3,z-.09,.92,y+2.33,.91,stone,.42);
     band(xx+.97,y-.97,z-.05,.93,.96);
   }
 }
 // Retaining walls extend down to the cloud line on all four sides.
 for(const [x,z,w,d,h] of [[1.05,.95,26.09,28.9,0],[0,-21.8,20.95,13.62,1.05],[3,17.47,5.18,13,0],[3,28,11.02,7.97,0]]){
   b(x,h-10.23,z,w,20,d,0x363e50);
   for(let s of [-1,1])for(let j=1;j<d;j+=3){
     b(x+s*w*.5,h-8.48,z-d/2+j,.86,16,1.09,0x4c5263);
   }
 }
}
