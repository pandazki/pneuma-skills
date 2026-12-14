import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const tau=Math.PI*2, sides=[-1,1], V=(...a)=>new T.Vector3(...a);
let seed=58123;
export function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export const range=(a,b)=>a+(b-a)*random();

export function buffer(pos,indices,uv){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(indices)g.setIndex(indices);
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();
 return g;
}

// A hewn block. Cut intersecting planes at all twelve arrises, then clip
// the eight corners. The same tool cuts fan-shaped stones for the vaults.
export function ashlar(b=.055,wear=0,deform=null){
 const p=[],idx=[],uv=[];
 const cut=Array.from({length:8},()=>b*range(1-wear*.62,1+wear*1.45));
 const chip=Array.from({length:8},()=>range(0,wear*.044));
 const corner=(i,axis)=>[0,1,2].map(j=>((i>>j)&1?1:-1)*(.5-(axis===j?chip[i]:cut[i])));
 function face(pts,dir){
  const n=V(...pts[1]).sub(V(...pts[0])).cross(V(...pts[2]).sub(V(...pts[0])));
  if(n.dot(V(...dir))<0)pts.reverse();
  const off=p.length/3;
  for(const a of pts){
   uv.push(a[0]+.5,a[2]+.5);
   p.push(...(deform?deform(...a):a));
  }
  for(let k=2;k<pts.length;k++)idx.push(off,off+k-1,off+k);
 }
 for(let a=0;a<3;a++){
  const c=(a+1)%3,d=(a+2)%3;
  for(const s of [0,1]){
   const j=s<<a,dir=[0,0,0];dir[a]=s*2-1;
   face([j,j|1<<c,j|1<<c|1<<d,j|1<<d].map(i=>corner(i,a)),dir);
   for(const t of [0,1]){
    const k=j|t<<c,l=k|1<<d,diag=dir.slice();diag[c]=t*2-1;
    face([corner(k,a),corner(k,c),corner(l,c),corner(l,a)],diag);
   }
  }
 }
 for(let i=0;i<8;i++)face([0,1,2].map(a=>corner(i,a)),corner(i,0));
 return buffer(p,idx,uv);
}

// Closed loft along Y. A course is [height, width radius, depth radius,
// centre Z, centre X]. Useful for shaped armour, drapery and turned stone.
export function loft(rows,n=16,form=null){
 let p=[],uv=[],ix=[];
 for(let k=0;k<rows.length;k++){
  const [y,w,d=w,z=0,x=0]=rows[k];
  for(let j=0;j<n;j++){
   const a=j*tau/n;
   let q=[x+w*Math.sin(a),y,z+d*Math.cos(a)];
   if(form)q=form(...q,a,k);
   p.push(...q);uv.push(j/n,k/(rows.length-1));
   const i=k*n+j,h=k*n+(j+1)%n;
   if(k)ix.push(i-n,h-n,i,i,h-n,h);
  }
 }
 const end=(rows.length-1)*n;
 for(let i=2;i<n;i++)ix.push(0,i,i-1,end,end+i-1,end+i);
 return buffer(p,ix,uv);
}

export function axis(a,b){
 const v=V(...b).sub(V(...a));
 return new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());
}
export function group(parent,x=0,y=0,z=0,ry=0){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);o.rotation.y=ry;return o;
}
export function mesh(parent,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o;
}
export const cube=new T.BoxGeometry(), trim=ashlar(.06), ball=new T.SphereGeometry(1,10,7), rod=new T.CylinderGeometry(1,1,1,10), tip=new T.ConeGeometry(1,1,8);
const stones=Array.from({length:5},()=>ashlar(.071,.9));
const tool=new T.Object3D();

// Instances for repeating pieces. Unique stones, carved outlines and
// individual rigid parts of the pilgrim share buffers per material.
export function kit(root,shadowLayer=1){
 const batches=new Map(),cuts=new Map();
 let frame=new T.Matrix4();
 function tint(shade,rgb){
  return typeof shade==='number'?rgb.map(c=>c*shade):rgb.map((c,i)=>c*shade[i]);
 }
 function local(x,y,z,ry,draw){
  const prev=frame;
  frame=frame.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));
  draw();frame=prev;
 }
 function place(geo,mat,x,y,z,w=1,h=1,d=1,yaw=0,shade=1,pitch=0,roll=0){
  if(mat.family){shade=tint(shade,mat.tint);mat=mat.family}
  tool.position.set(x,y,z);tool.scale.set(w,h,d);
  if(yaw?.isQuaternion)tool.quaternion.copy(yaw);
  else tool.rotation.set(pitch,yaw,roll,'YXZ');
  tool.updateMatrix();
  if(!batches.has(mat))batches.set(mat,new Map());
  const byGeo=batches.get(mat);
  if(!byGeo.has(geo))byGeo.set(geo,[]);
  byGeo.get(geo).push([frame.clone().multiply(tool.matrix),shade]);
 }
 function block(mat,...args){place(stones[Math.floor(random()*5)],mat,...args)}
 function band(mat,...args){place(trim,mat,...args)}
 function link(mat,a,b,r,geo=rod,shade=1,r2=r){
  const c=V(...a).lerp(V(...b),.5);
  place(geo,mat,...c.toArray(),r,V(...a).distanceTo(V(...b)),r2,axis(a,b),shade);
 }
 function cut(geo,mat,shade=1){
  if(mat.family){shade=tint(shade,mat.tint);mat=mat.family}
  const g=geo.index?geo.toNonIndexed():geo;
  g.applyMatrix4(frame);
  if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  const c=new Float32Array(g.attributes.position.count*3);
  if(typeof shade==='number')c.fill(shade);
  else for(let i=0;i<c.length;i+=3)c.set(shade,i);
  g.setAttribute('color',new T.BufferAttribute(c,3));
  if(!cuts.has(mat))cuts.set(mat,[]);
  cuts.get(mat).push(g);
 }
 function finish(merge=false){
  function put(m){
   if(shadowLayer){
    if(m.material.userData.shadow!==false)m.layers.enable(shadowLayer);
    m.layers.enable(3);
   }
   root.add(m);
  }
  for(const [mat,byGeo] of batches)for(const [geo,items] of byGeo){
   if(merge||items.length<3){
    for(const [matrix,col] of items)cut(geo.clone().applyMatrix4(matrix),mat,col);
    continue;
   }
   const m=new T.InstancedMesh(geo,mat,items.length);
   const color=new T.Color();
   items.forEach(([matrix,col],i)=>{
    m.setMatrixAt(i,matrix);
    if(typeof col==='number')color.setRGB(col,col,col);else color.fromArray(col);
    m.setColorAt(i,color);
   });
   put(m);
  }
  for(const [mat,list] of cuts){
   const geo=mergeGeometries(list);
   put(new T.Mesh(geo,mat));
  }
  batches.clear();cuts.clear();
 }
 return {place,local,block,band,cut,link,finish};
}
