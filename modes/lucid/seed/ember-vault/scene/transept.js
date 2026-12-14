import * as T from 'three';
import {ashlar,buffer,cube,trim,rod,ball,tip,loft,mesh,tau,sides,random,range} from './carving.js';

// Two-centred Gothic arch. Cut every joint on its own radial plane and
// mitre the last pair against the centreline, including the rolled fillets.
export function vault(k,mat,c,r,h,z,width,depth,n,wear=.35){
 for(const s of sides){
  for(let i=0;i<n;i++){
   const stone=ashlar(.061,wear,(x,y,d)=>{
    const radius=r+(y+.5)*width;
    const a=Math.acos(c/radius)*(i+.5-x*s*.978)/n;
    return [s*(Math.cos(a)*radius-c),h+radius*Math.sin(a),z+d*depth];
   });
   k.cut(stone,mat,range(.73,1.14));
  }
 }
}

export function cathedral(scene,k,m,flags){
 const {stone,grout,chalk,dark,iron,gold,light,inlay}=m;
 const {block,band,place,local,link,cut}=k;
 function wall(x,z,w,b,h,d,mat=stone,step=.292){
  const n=Math.max(1,Math.round(h/step)),dy=h/n;
  if(h>.55)place(cube,grout,x,b+h*.5,z,w*.94,h-.075,d*.91);
  for(let i=0;i<n;i++){
   let j=0;
   while(j<w-.001){
    let span=range(.394,.68);
    if(i%2&&j===0)span*=.61;
    if(w-j-span<.227)span=w-j;
    block(mat,x+(j+span*.5-w*.5),b+(i+.5)*dy,z+range(-.018,.018),
      span-.009,dy-.008,d*range(.987,1.018),0,range(.68,1.15));
    j+=span;
   }
  }
 }
 function ruin(x,z,w,y,d,n){
  const a=w/n;
  for(let j=0;j<n;j++){
   const h=Math.floor(range(1.2,4.9));
   for(let i=0;i<h;i++)block(stone,x+(j-(n-1)*.5)*a,y+.128+.265*i,z+range(-.085,.085),
    a-.02,.265,range(.51,.95)*d,range(-.06,.06),range(.63,1.22),0,range(-.06,.06));
  }
 }
 function ledge(x,y,z,w,d){
  for(const [offset,p,h,mat] of [[-.155,.06,.12,dark],[-.08,.14,.075,chalk],[.05,.23,.185,stone],[.163,.16,.063,chalk]]){
   band(mat,x,y+offset,z,w+p*2,h,d+p*2);
  }
 }
 function shaft(x,z,y,h,r,mat=chalk){
  const rows=[[0,1.46],[.17,1.46],[.185,1.14],[.24,1.31],[.29,1],[h-.34,1],[h-.31,1.16],[h-.28,.96],[h-.12,1.4],[h,1.45]];
  cut(loft(rows.map(([v,w])=>[v+y,r*w,r*w,z,x]),12),mat);
  for(let i=1;i<5;i++)place(rod,stone,x,y+.17+i*(h-.48)/5,z,r*1.035,.044,r*1.035,0,.61);
 }
 function finial(x,y,z,h,r){
  place(rod,dark,x,y+.13*h,z,r*1.45,.26*h,r*1.45);
  place(tip,stone,x,y+.61*h,z,r*1.34,h*.83,r*1.34);
  for(let j=0;j<3;j++)for(const s of sides)
   link(chalk,[x+s*r*.21,y+h*(.29+j*.21),z],[x+s*r*(1.68-j*.42),y+h*(.44+j*.21),z],r*.41,tip);
  place(ball,chalk,x,y+h,z,r*.39,r*.63,r*.39);
 }
 function foil(x,y,z,r,mat){
  for(let i=0;i<4;i++){
   const a=i*Math.PI*.5;
   place(ball,mat,x+Math.sin(a)*r*.53,y+Math.cos(a)*r*.53,z,r*.29,r*.53,r*.37,0,1,0,-a);
  }
  place(ball,gold,x,y,z+r*.26,r*.26,r*.26,r*.21);
 }
 // Broad stair made of discrete treads with spalled returns and rolled noses.
 const sill=1.64, spring=5.98;
 for(let j=0;j<10;j++){
  const z=-5.25-.341*j,y=.04+(j+1)*.16,w=7.22-j*.162;
  let x=-w*.5;
  while(x<w*.5-.002){
   let l=range(.68,1.32);if(w*.5-x-l<.41)l=w*.5-x;
   const off=range(-.018,.018),v=range(.71,1.14),p=x+l*.5;
   block(stone,p,y-.116,z+off,l-.007,.208,.416,0,v);
   block(chalk,p,y-.034,z+.136+off,l-.009,.066,.139,0,v*.92);
   x+=l;
  }
 }
 band(dark,0,.73,-8.9,5.65,1.49,1.1);
 band(chalk,0,1.57,-8.72,5.66,.14,.82);
 // Tall double doors. The central split, reliquary, hammered bosses and
 // thorn-shaped terminals sit in front of the oak rather than on a billboard.
 const portalZ=-8.565;
 const outline=[[-1.67,sill],[1.67,sill]];
 for(let i=0;i<=40;i++){
  const a=i*Math.PI/120;
  outline.push([3.32*Math.cos(a)-1.65,spring+3.32*Math.sin(a)]);
 }
 for(let i=39;i>=0;i--){
  const a=i*Math.PI/120;
  outline.push([1.65-3.32*Math.cos(a),spring+3.32*Math.sin(a)]);
 }
 const doorGeo=new T.ShapeGeometry(new T.Shape(outline.map(p=>new T.Vector2(...p))));
 const {position,uv}=doorGeo.attributes;
 for(let j=0;j<position.count;j++)uv.setXY(j,.5+position.getX(j)/3.32,(position.getY(j)-sill)/7.22);
 const door=mesh(scene,doorGeo,m.door,0,0,portalZ);door.layers.enable(1);door.layers.enable(3);
 const z=portalZ+.05;
 for(const s of sides){
  band(iron,1.562*s,3.84,z,.139,4.4,.128);
  for(let i=0;i<15;i++)place(ball,gold,1.555*s,1.89+.273*i,z+.083,.049,.051,.044);
  band(gold,.053*s,4.88,z,.06,6.35,.08);
  band(light,1.64*s,3.81,z+.024,.041,4.34,.052);
  for(const y of [2.13,4.21,5.91]){
   band(iron,1.29*s,y,z,.59,.106,.086);
   foil(1.01*s,y,z+.06,.114,gold);
  }
  const ring=new T.TorusGeometry(.114,.023,6,20);
  cut(ring.translate(s*.32,3.64,z+.128),gold);
  foil(.32*s,3.81,z+.043,.11,gold);
 }
 vault(k,inlay,1.65,3.268,spring,z+.018,.051,.072,17,0);
 band(light,0,5.21,z+.067,.033,7.11,.035);
 band(light,0,sill+.042,z,3.24,.069,.135);
 const altar=6.81;
 function lance(x,y,a,length){
  local(x,y,z+.107,0,()=>{
   const project=(l,d=0)=>[l*Math.cos(a)-d*Math.sin(a),l*Math.sin(a)+d*Math.cos(a),0];
   link(gold,project(0),project(length),.095,trim,1,.135);
   const face=l=>[...project(l).slice(0,2),.081];
   link(inlay,face(0),face(length),.061,rod);
   for(const s of sides){
    link(inlay,project(length*.63),project(length*.88,.149*s),.034);
    link(gold,project(length*.88,.149*s),project(length*.77,.196*s),.047,tip);
   }
   link(light,face(length-.11),face(length+.138),.091,tip);
  });
 }
 for(const s of sides)lance(0,altar,s===1?0:Math.PI,.786);
 lance(0,altar,Math.PI/2,1.18);lance(0,altar,-Math.PI/2,1.82);
 cut(new T.TorusGeometry(.37,.029,6,32).translate(0,altar,z+.19),gold);
 for(let i=0;i<24;i++){
  const a=i*tau/24,dx=Math.cos(a),dy=Math.sin(a);
  link(i%3===0?inlay:gold,[.397*dx,altar+.397*dy,z+.077],[.537*dx,altar+.537*dy,z+.077],.022,tip);
 }
 place(ball,light,0,altar,z+.245,.125,.125,.054);

 // Nested orders, alternately square, rolled and deeply undercut. Each
 // arch rises from its own freestanding colonnettes in the splayed reveal.
 let r=3.31;
 const orders=[
  [.148,-8.34,.48,chalk],[.185,-8.228,.48,dark],[.244,-8.057,.74,stone],
  [.161,-7.844,.93,chalk],[.293,-7.716,1.02,dark],[.233,-7.59,1.28,stone],
  [.185,-7.427,1.46,chalk],[.328,-7.36,1.48,stone],[.177,-7.284,1.76,chalk]
 ];
 for(let j=0;j<orders.length;j++){
  const [w,zc,depth,mat]=orders[j],x=r-1.65+w/2,front=zc+depth*.5;
  const n=13+Math.floor(j*.8);
  vault(k,mat,1.65,r,spring,zc,w,depth,n);
  for(const s of sides){
   wall(x*s,zc,w,sill,spring-sill,depth,mat,.425);
   if(j%2===0){
    shaft(x*s,front,sill,spring-sill,w*.58,mat);
    band(chalk,x*s,spring-.06,front,w*1.87,.14,w*1.92);
    for(let a=-1;a<=1;a++)link(chalk,[x*s,spring-.44,front+.082],[x*s+a*w*.78,spring-.16,front+.235],.063,tip);
   }
   if(j===2||j===7){
    for(let t=0;t<n;t++){
     const a=(t+.5)*Math.acos(1.65/(r+w*.5))/n,rho=r+w*.5;
     const xx=s*(rho*Math.cos(a)-1.65),yy=spring+rho*Math.sin(a);
     if(j===7)foil(xx,yy,front+.012,.118,chalk);
     else place(trim,gold,xx,yy,front,.092,.092,.085,0,.77,0,.785);
    }
   }
  }
  r+=w-.006;
 }
 // Gable crest follows the rise of the extrados, with broken courses.
 vault(k,stone,1.65,r,spring,-7.7,.299,1.43,24,.84);
 for(const s of sides){
  for(let i=0;i<10;i++){
   const a=.053+i*.121,rad=r+.342;
   const x=s*(rad*Math.cos(a)-1.65),y=spring+rad*Math.sin(a);
   block(stone,x,y,-7.61,.374,range(.36,.58),1.24,0,.85,0,-s*(Math.PI*.5-a));
   if(i>5&&i%2)finial(x,y+.09,-7.17,.69,.131);
  }
 }
 band(chalk,0,11.13,-7.39,.61,.65,1.4);
 finial(0,11.41,-7.32,1.08,.21);
 // Staged buttresses: deep shoulders, recessed panels, crocketed pinnacles.
 for(const s of sides){
  const x=3.985*s;
  wall(x,-8.87,1.85,0,10.77,2.98);
  wall(x,-7.39,1.37,0,10.44,1.56);
  wall(x+s*.886,-8.26,.733,0,8.94,2.21);
  wall(x+s*1.32,-8.71,.636,0,6.43,1.76);
  ledge(x,1.04,-7.49,1.49,1.97);
  ledge(x,2.72,-7.36,1.42,1.68);
  ledge(x,9.87,-7.51,1.47,1.71);
  ledge(x,10.66,-8.47,1.68,2.87);
  for(const sign of sides){
   shaft(x+sign*.596,-6.655,2.86,6.83,.112);
   shaft(x+sign*.763,-7.22,.19,9.66,.122,stone);
   wall(x+sign*.5,-7.86,.365,10.79,range(.83,1.44),.79,chalk);
   finial(x+sign*.5,11.94,-7.89,1.19,.165);
  }
  // Blind lancet shadow beneath the pennant.
  band(dark,x,5.66,-6.593,.906,5.47,.124);
  local(x,0,0,0,()=>vault(k,chalk,.44,.907,8.35,-6.58,.12,.31,7));
  wall(x,-8.72,.89,10.76,s<0?1.93:1.3,1.21);
  ruin(x,-8.85,1.14,s<0?12.64:12.06,1.28,3);
  ruin(x+s*.95,-8.36,.91,8.91,1.68,2);
  flags(x,9.56,-6.28,1.21,5.49,0);
  for(let j=0;j<5;j++){
   const width=1.331,xx=s*(5.786+j*width),h=[5.67,3.3,2.12,1.13,1.71][j]*range(.76,1.12);
   wall(xx,-10.39,width,0,h,1.29);
   ruin(xx,-10.39,width,h,1.26,3);
  }
  // Sloped masonry cheeks under the banks of candles.
  for(let i=0;i<5;i++){
   const y=.51+i*.318;
   wall(s*(3.925-i*.112),-5.46-.67*i,.81,0,y,.67,stone);
   block(chalk,s*(3.925-i*.112),y+.067,-5.46-.67*i,.89,.177,.71);
  }
 }
 // Cloister arcade: the nave on the east side has collapsed.
 for(const s of sides){
  local(s*10.6,0,0,-s*Math.PI/2,()=>{
   for(const worldZ of (s<0?[-7,-1.8,3.4]:[-7,-1.8])){
    const x=worldZ*s;
    wall(x,0,1.04,.19,6.93,1.021);
    band(dark,x,.18,0,1.59,.314,1.51);
    ledge(x,.57,0,1.121,1.19);
    for(const q of sides)shaft(x+q*.417,.471,.68,3.46,.145,stone);
    ledge(x,4.108,0,1.117,1.164);
    ledge(x,6.966,0,1.016,1.15);
    ruin(x,0,1.09,7.123,1.1,3);
   }
   for(const worldZ of (s<0?[-4.4,.8]:[-4.4])){
    local(worldZ*s,0,0,0,()=>{
     vault(k,stone,.56,2.61,4.12,0,.395,.911,12);
     vault(k,chalk,.56,2.579,4.12,.44,.129,.253,13);
     vault(k,dark,.56,2.73,4.12,.45,.12,.104,15);
     for(const q of sides)for(let j=0;j<5;j++){
      const a=.35+.37*j,base=4.12+Math.sqrt(2.965**2-(a+.56)**2);
      wall(q*a,0,.371,base,Math.max(.1,7.21-base),.78,stone);
     }
     wall(0,0,4.15,7.04,.49,.866);
     band(chalk,0,6.97,.347,4.25,.14,.55);
     for(let j=0;j<15;j++)block(stone,(j-7)*.26,6.852,.53,.16,.232,.19);
     if(s<0&&worldZ<0)ruin(-1.06,0,1.85,7.53,.89,5);
     else ruin(.63,0,1.5,7.53,.99,4);
    });
   }
  });
  flags(9.86*s,6.79,s<0?3.44:-1.81,1.308,4.76,-s*.91);
  for(let j=0;j<22;j++){
   const h=range(.37,1.);
   wall(s*12.138,j-9.8,.914,0,h,1.,dark);
   if(random()<.74)block(stone,s*12.138,h+.072,j-9.8,1.066,.179,1.);
  }
  for(const [x,z,h,w] of [[11.7,7.8,2.13,.966],[11.7,12,1.74,.9],[10.5,13.5,s<0?5.01:3.3,1.52],[6.54,13.12,1.56,1.32]]){
   wall(x*s,z,w,0,h,w);
   ledge(x*s,h-.11,z,w,w);
   ruin(x*s,z,w,h+.067,w,3);
  }
  for(let j=0;j<8;j++){
   const x=s*(3.65+j*1.084),h=range(.41,1.15);
   wall(x,13,1.081,0,h,.81);
   if(random()<.81)block(chalk,x,h+.074,13,1.075,.175,.945);
  }
 }
 flags(-9.13,4.817,13.98,1.59,4.11,.1);
}
