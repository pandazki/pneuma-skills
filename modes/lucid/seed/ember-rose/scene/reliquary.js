import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const tau=Math.PI*2;
function paint(w,h,draw){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'));
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 return map;
}
function disc(c,x,y,r,fill,stroke,width){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
}
function star(c,r,n,inner,color){
 c.beginPath();
 for(let i=0;i<n*2;i++){
  const a=i*Math.PI/n,d=i%2?inner:r;
  c.lineTo(Math.sin(a)*d,Math.cos(a)*d);
 }
 c.closePath();c.fillStyle=color;c.fill();
}

// Leaded canopy, lancets and a wheel of twelve flames. Draw in portal units.
export function glass(image){
 return paint(1024,1968,c=>{
  c.drawImage(image,0,0,1024,1968);
  c.fillStyle='#29091277';c.fillRect(0,0,1024,1968);
  c.translate(512,1968);c.scale(1024/4.84,-1968/9.3);c.translate(0,-1.1);
  const lead='#230f19',rim='#ffad48';
  function lancet(x,y,w,h){
   c.save();c.translate(x,y);
   c.beginPath();c.moveTo(-w,0);c.lineTo(-w,h-1.9*w);
   c.quadraticCurveTo(-w,h-w*.77,0,h);c.quadraticCurveTo(w,h-w*.77,w,h-w*1.9);
   c.lineTo(w,0);c.closePath();
   c.strokeStyle=rim;c.lineWidth=.105;c.stroke();c.clip();
   c.fillStyle=lead;c.fillRect(-w,0,w*2,h);
   for(let j=0;j*w*.69<h+w;j++)for(let k=-2;k<=2;k++){
    const u=(k+(j%2)*.5)*w*.88,v=j*w*.69;
    c.beginPath();c.moveTo(u,v+w*.65);c.lineTo(u+w*.39,v);c.lineTo(u,v-w*.65);c.lineTo(u-w*.39,v);c.closePath();
    c.fillStyle=['#ff791b','#ffb229','#dc3912','#ffde7b','#ff8a19','#92202a'][Math.abs(j*7+k*3)%6];c.fill();
   }
   c.restore();
  }
  for(const s of [-1,1]){
   lancet(s*1.82,1.32,.29,5.95);
   lancet(s*1.14,1.32,.24,4.88);
   lancet(s*.58,1.32,.16,4.37);
   for(let j=0;j<3;j++){
    c.fillStyle=lead;c.fillRect(s*1.13-.99,1.52+j*1.43,1.98,.105);
    for(let k=0;k<7;k++)disc(c,s*(.26+k*.29),1.57+j*1.43,.035,rim);
   }
  }
  lancet(0,8.45,.36,1.67);
  c.translate(0,7.58);
  disc(c,0,0,1.65,lead,rim,.055);
  disc(c,0,0,1.51,'#871827','#ffcb65',.032);
  for(let i=0;i<12;i++){
   c.rotate(tau/12);
   c.beginPath();c.moveTo(0,.24);c.bezierCurveTo(-.28,.69,-.45,1.14,0,1.5);
   c.bezierCurveTo(.45,1.14,.28,.69,0,.24);
   const g=c.createLinearGradient(0,.3,0,1.5);
   g.addColorStop(0,'#ff5a09');g.addColorStop(.62,i%2?'#ffcd43':'#fff3a2');g.addColorStop(1,'#ff500e');
   c.fillStyle=g;c.fill();c.lineWidth=.065;c.strokeStyle=lead;c.stroke();
   disc(c,0,1.1,.118,i%2?'#be2b0c':'#ff9921',lead,.031);
   c.save();c.rotate(tau/24);disc(c,0,1.35,.105,'#ffcb50',lead,.035);c.restore();
  }
  disc(c,0,0,.52,'#e54c0e',lead,.085);
  star(c,.68,8,.25,'#fff4b2');disc(c,0,0,.17,'#ffffff');
 });
}

export function vestment(short){
 const map=paint(512,1024,c=>{
  c.fillStyle=short?'#dc0923':'#ac0922';c.fillRect(0,0,512,1024);
  for(let i=0;i<512;i++){
   c.fillStyle='rgba(39,0,20,'+(.23+.15*Math.sin(i*.051)+.07*Math.cos(i*.079)+.04*Math.sin(i*2))+')';
   c.fillRect(i,0,1,1024);
  }
  c.strokeStyle='#ffbd51';c.lineWidth=14;c.strokeRect(18,18,476,988);
  c.lineWidth=5;c.strokeRect(40,40,432,944);
  for(let i=0;i<13;i++)for(const x of [35,477])disc(c,x,64+i*74,9,'#ffde76');
  c.translate(256,short?402:348);c.scale(1,short?1.27:.85);
  disc(c,0,0,133,'#800a1e','#fed06a',9);
  star(c,192,16,78,'#f09932');
  c.fillStyle='#ffea93';c.fillRect(-19,-176,38,501);c.fillRect(-153,-18,306,36);
  for(let i=0;i<4;i++){
   c.save();c.rotate(i*tau/4);c.translate(0,i===0?315:149);star(c,51,4,25,'#ffedaa');c.restore();
  }
  disc(c,0,0,57,'#8d0913','#fff4ac',10);star(c,48,8,20,'#ffeb91');
  if(!short)for(let i=0;i<3;i++){
   c.translate(0,i?96:570);star(c,48-i*10,4,12,'#ffd472');
  }
 });
 return new T.MeshStandardMaterial({map,color:'#ffede3',emissiveMap:map,emissive:0xffffff,
  emissiveIntensity:short?.68:.33,side:T.DoubleSide,roughness:.8});
}

// Mortared rolls, gilded cable mouldings, bosses and clustered shafts.
// All ornament is merged once by finish, independent of the legacy random stream.
export function carve(scene,fireLights,stone,light,dark,gold,iron,ember){
 const parts=new Map();
 function add(mat,g,x=0,y=0,z=0){
  if(!parts.has(mat))parts.set(mat,[]);
  parts.get(mat).push(g.translate(x,y,z));
 }
 function shaft(mat,x,z,y,h,r,top=r){
  add(mat,new T.CylinderGeometry(top,r,h,10),x,y+h/2,z);
 }
 function bead(mat,x,y,z,r,h=r){
  add(mat,new T.OctahedronGeometry(1).scale(r,h,r),x,y,z);
 }
 function rod(mat,a,b,r){
  const v=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  const g=new T.CylinderGeometry(r,r,v.length()+.009,8);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  add(mat,g,mid.x,mid.y,mid.z);
 }
 const V=(x,y,z)=>new T.Vector3(x*.8,y*.84,z);
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const w=4.92+j*.69,z=-7.31-j*.27;
   for(const [off,rad,mat] of [[.04,.093,j===0?gold:light],[.19,.065,dark],[.39,.083,light],[.5,.036,gold]]){
    const arc=a=>V(s*((w+off)*Math.cos(a)-w/2),6.25+(w+off)*Math.sin(a),z);
    const end=Math.acos(.5*w/(w+off));
    for(let i=0;i<24;i++)rod(mat,arc(end*i/24),arc(end*(i+1)/24),rad);
    shaft(mat,arc(0).x,z,1,4.25,rad);
    if(off===.19)for(let i=0;i<16;i++){
     const p=arc(end*(i+.5)/16);bead(j===1?gold:stone,p.x,p.y,z+.074,.098);
    }
   }
   const x=s*.8*(w/2+.2);
   for(const y of [1.18,1.54,4.88,5.08,5.22])shaft(y===5.08?gold:light,x,z,y,.107,.24,.28);
  }
  for(let j=0;j<3;j++){
   const x=s*(3.14+j*.32),z=-8.02;
   shaft(j===1?dark:light,x,z,.54,7.75,.14);
   for(let i=0;i<4;i++){
    const y=.63+i*1.87;
    shaft(light,x,z,y,.26,.205,.145);shaft(gold,x,z,y+.26,.055,.16);
    shaft(stone,x,z,y+1.58,.18,.15,.216);
   }
   shaft(light,x,z,8.22,.7,.216,0);
   bead(gold,x,8.93,z,.083,.2);
  }
  for(let j=0;j<3;j++){
   const x=s*(.58+j*.62);
   shaft(gold,x*.8,-8.12,1.01,3.68,.033);
   bead(gold,x*.8,4.69,-8.12,.087,.21);
  }
  for(const z of [-7,-1.8,...(s<0?[3.4]:[])]){
   const x=s*10.6,h=z===3.4?5.6:6.7;
   for(const dx of [-.43,.43])for(const dz of [-.43,.43]){
    shaft(light,x+dx,z+dz,.45,h,.137);
    for(let y=1.35;y<h;y+=2.2)shaft(gold,x+dx,z+dz,y,.09,.186);
    shaft(light,x+dx,z+dz,h,.38,.146,.29);
   }
  }
 }
 for(const [y,r] of [[7.58,1.67],[7.58,.51]]){
  add(gold,new T.TorusGeometry(r,.052,6,64).scale(.8,.84,1),0,y*.84,-8.13);
 }
 rod(gold,V(0,1.2,-8.09),V(0,6.07,-8.09),.137);
 rod(gold,V(-.83,4.84,-8.09),V(.83,4.84,-8.09),.119);
 rod(ember,V(0,1.2,-7.95),V(0,5.99,-7.95),.042);
 rod(ember,V(-.83,4.84,-7.96),V(.83,4.84,-7.96),.038);
 for(const [x,y] of [[0,4.84],[0,5.91],[-.79,4.84],[.79,4.84]])bead(ember,x*.8,y*.84,-7.94,.126,.184);
 bead(gold,0,9.93,-7.5,.23,.57);
 for(const {position:{x,z}} of fireLights){
  for(const y of [.24,1.51,1.91,2.16]){
   for(const s of [-1,1]){
    add(gold,new T.BoxGeometry(1.14,.053,.063),x,y,z+s*.54);
    add(gold,new T.BoxGeometry(.063,.053,1.14),x+s*.54,y,z);
   }
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   shaft(dark,x+a*.48,z+b*.48,.26,1.25,.106);
   shaft(iron,x+a*.49,z+b*.49,1.85,.64,.089,.01);
   bead(gold,x+a*.49,2.24,z+b*.49,.093,.15);
  }
 }
 for(const [mat,list] of parts){
  const m=new T.Mesh(mergeGeometries(list.map(g=>g.index?g.toNonIndexed():g)),mat);
  m.castShadow=mat!==ember;m.receiveShadow=true;scene.add(m);
 }
}
