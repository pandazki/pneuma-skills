import {rng} from 'papercraft/lib/paperkit-2d.js';
import {glint} from './festival.js';

// Overlapping gouache strokes, following the contour of the harbour in the shallows.
export function current(g,X,Z,ppu,sea,shore) {
  const r=rng(987);
  g.save();g.translate(X(0),Z(0));g.scale(ppu,ppu);
  g.beginPath();for(const [x,z] of sea)g.lineTo(x,z);g.closePath();g.clip();
  const wave=(x,d)=>shore(x)*Math.max(.2,1-d*.058)+d+.34*Math.sin(.85*x+d)+.16*Math.sin(x*1.7-d);
  for(let i=0;i<14;i++){
    const d=i*1.36-.55;
    g.beginPath();
    for(let x=-46;x<48;x+=.13)g.lineTo(x,wave(x,d)+r()*.07);
    g.lineTo(48,42);g.lineTo(-46,42);g.closePath();
    g.fillStyle=['#124e96','#00abc7','#11d4d4','#0189bd','#0669aa','#1e4398','#123080','#0262aa','#008bb8','#1745a3','#142b83','#0b57a7','#102b78','#131f63'][i];
    g.fill();g.strokeStyle=i<5?'#91fff4a8':'#1c99cfb0';g.lineWidth=.08;g.stroke();
  }
  for(let j=0;j<1300;j++){
    const x=r()*68-34,z=r()*27-8,l=.4+r()**2*4,a=.045+r()**3*.36;
    g.beginPath();g.moveTo(x,z);
    const v=r()*.46-.32;
    for(let i=1;i<=16;i++){
      const u=i/16;
      g.lineTo(x+l*u,z+v*u+Math.sin(u*6.28)*a*.47+r()*.038);
    }
    g.quadraticCurveTo(x+l*.37,z+a*1.82+v*.42,x,z);
    g.fillStyle=['#02196052','#5dffff69','#02deee75','#266fc79c','#00257977'][j%5];g.fill();
  }
  g.restore();
}

// All moving water marks share one indexed sheet. Each stroke tapers at both ends.
export function tide(H,boats,strings,lh,tower) {
  const T=H.THREE,r=rng(731),sin=Math.sin,cos=Math.cos;
  const marks=[],indices=[],colors=[];
  function add(x,z,len,width,angle,ink,kind,source) {
    const j=marks.length*6,c=new T.Color(ink);
    marks.push({x,z,len,width,dx:cos(angle),dz:sin(angle),phase:r()*6.28,kind,source});
    for(let i=0;i<6;i++)colors.push(c.r,c.g,c.b,1);
    indices.push(j,j+1,j+5,j+1,j+4,j+5,j+1,j+2,j+4,j+2,j+3,j+4);
  }
  // Gilded fragments with a translucent amber underprint
  for(const s of strings)for(const [u,idx] of s.lights.map(([u],i)=>[u,i])){
    const [x,z]=s.seg.toWorld(s.lx+u,0);
    for(let j=0;j<17;j++){
      const d=.23+j*.31+r()*.2;
      if(j>1 && r()<.11+d*.096)continue;
      const v=x+(r()-.5)*(.48+d*.2)+d*.13;
      const l=(.34+r()*.86)*(1-d*.07),b=.085+r()*.14;
      if(j%2===0)add(v,z+d,l*1.72,b*2.45,-.13,'#ff8b24',0,s);
      add(v,z+d,l,b,-.13+r()*.11,['#ffbb27','#fff3a0','#ff9726','#ffda4c'][(idx+j)%4],1,s);
    }
  }
  for(const {h,x,z,size} of boats){
    const yaw=h.group.rotation.y;
    for(let ring=0;ring<3;ring++)for(let j=0;j<32;j++){
      if(ring && r()<.34)continue;
      const u=(j+r()*.38)*Math.PI/16;
      const a=size+.19+ring*.39,b=size*.28+.16+ring*.26;
      const dx=a*cos(u),dz=b*sin(u);
      const angle=Math.atan2(b*cos(u),-a*sin(u))-yaw;
      add(x+dx*cos(yaw)+dz*sin(yaw),z+dz*cos(yaw)-dx*sin(yaw),
        (.55+r()*.85)*Math.hypot(a*sin(u),b*cos(u))*.29,.084+r()*.15,angle,
        ring===0?'#ecfff9':j%3?'#62ffff':'#ffffff',2,h);
    }
  }
  for(let j=0;j<130;j++){
    const x=r()*46-24,z=4-x*.33+r()*13;
    add(x,z,.3+r()*1.65,.05+r()*.1,-.12,'#7cffff',3);
  }
  // Short flecks where the revolving light meets the waves
  for(let j=0;j<68;j++){
    add((r()-.5)*5,(r()-.5)*2.3,.35+r()*1.25,.064+r()*.14,-.11,'#ffe591',4);
  }
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(marks.length*18),3);
  const col=new T.Float32BufferAttribute(colors,4);
  geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('color',col);
  const water=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}));
  water.material.forceSinglePass=true;water.frustumCulled=false;H.scene.add(water);

  // Thin translucent beams, cut as tapered strips and fading into the mist.
  const lamp=new T.Group();H.scene.add(lamp);lamp.position.set(lh[0],8.87,lh[1]);
  const halo=glint(T,6.2);halo.position.set(0,.31,.93);lamp.add(halo);
  const rays=[];
  for(const w of [1,.52,.13]){
    const sheet=new T.BufferGeometry();
    sheet.setAttribute('position',new T.Float32BufferAttribute([0,.29,0,0,-.29,0,-17,-9.6-2.2*w,0,-17,-9.6+2.2*w,0],3));
    sheet.setAttribute('color',new T.Float32BufferAttribute([1,.8,.32,1,1,.68,.2,1,1,.65,.19,.024,1,.65,.19,.024],4));
    sheet.setIndex([0,1,2,0,2,3]);
    const ray=new T.Mesh(sheet,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
    ray.material.forceSinglePass=true;lamp.add(ray);rays.push(ray);
  }
  const outline=[[-.5,0],[-.2,-.49],[.26,-.36],[.5,.03],[.09,.54],[-.27,.32]];
  return (t,k)=>{
    lamp.rotation.y=.39+.22*sin(1.48*t-.9);
    const spotX=lh[0]-15*cos(lamp.rotation.y),spotZ=lh[1]+15*sin(lamp.rotation.y);
    const light=k*Math.max(0,Math.min(1,tower.p));
    halo.material.opacity=light*.86;
    for(const ray of rays)ray.material.opacity=.18*light;
    let j=0;
    for(const m of marks){
      const a=m.phase+t*2.44,v=sin(a),gold=m.kind<2;
      const x=m.x+(m.kind===4?spotX:0)+(gold ? .23 : .082)*sin(t*1.85+m.z*2+m.phase*.33);
      const z=m.z+(m.kind===4?spotZ:0)+.068*v,l=m.len*(.87+.25*v),b=m.width*(.89+.23*cos(a));
      const opacity=m.kind===4 ? light*.5*Math.max(0,1-.15*m.x*m.x-.52*m.z*m.z) : gold ? m.source.on*(m.kind ? .82 : .19) :
        m.kind===2 ? Math.max(0,Math.min(1,m.source.p))*.93 : .53;
      for(const [u,f] of outline){
        pos.setXYZ(j,x+m.dx*u*l-m.dz*f*b,.023+m.kind*.003,z+m.dz*u*l+m.dx*f*b);
        col.setW(j++,opacity*(.78+.22*v));
      }
    }
    pos.needsUpdate=col.needsUpdate=true;
  };
}
