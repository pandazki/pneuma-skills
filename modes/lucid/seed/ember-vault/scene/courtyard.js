import * as T from 'three';
import {ashlar,buffer,cube,trim,rod,ball,tip,loft,mesh,tau,sides,random,range,kit} from './carving.js';
import {sources} from './patina.js';

export function paving(scene,k,m){
 const floor=kit(scene,0);
 // Lower bedding seen through eroded joints. The pavement itself is
 // omitted from the mirrored view and the two shadow maps.
 floor.place(cube,m.grout,0,-.135,2.51,26,.248,27.97);
 const types=Array.from({length:9},()=>ashlar(range(.012,.024),.24,(x,y,z)=>{
  const lip=Math.max(0.,y)*.028;
  return [x+range(-.012,.012)*lip,y>.1?(.5-(.5-y)*2.2):y,z];
 }));
 let z=-11.41;
 while(z<16.38){
  const dz=range(.598,.861);
  let x=-13.;
  while(x<13.){
   let dx=range(.603,1.014);
   if(random()<.17)dx*=1.51;
   if(13.-x-dx<.37)dx=13.-x;
   const damp=range(.573,1.16);
   floor.place(types[Math.floor(random()*types.length)],m.floor,
    x+.5*dx,range(-.028,-.016),z+dz*.5,dx-.006,.124,dz-.006,range(-.006,.006),
    [damp+range(-.145,.145),damp,damp+range(-.145,.145)],range(-.009,.009),range(-.009,.009));
   x+=dx;
  }
  z+=dz;
 }
 floor.finish();
 // Split joints and little detached scales of stone.
 const p=[];
 for(let i=0;i<106;i++){
  let x=range(-11,11),z=range(-5,13),a=random()*tau,w=range(.008,.025);
  for(let j=0;j<5;j++){
   const nx=x+Math.cos(a)*range(.065,.208),nz=z+Math.sin(a)*range(.061,.194);
   const dx=w*Math.sin(a),dz=-w*Math.cos(a),y=.047;
   p.push(x,y,z,x+dx,y,z+dz,nx,y,nz,nx,y,nz,x+dx,y,z+dz,nx+dx*.71,y,nz+dz*.71);
   x=nx;z=nz;a+=range(-1.16,1.16);w*=.75;
  }
 }
 const cracks=mesh(scene,buffer(p),new T.MeshBasicMaterial({color:0x0c1015,side:T.DoubleSide,opacity:.71,transparent:true,depthWrite:false}));
 cracks.renderOrder=1;
 k.place(cube,m.dark,0,-6.21,2.28,26.3,12.09,27.4);
 for(const s of sides)for(let i=0;i<29;i++){
  const x=range(12.7,13.58)*s;
  k.block(m.dark,x,-7.12,-11+i*.94,range(1.2,1.94),range(12.8,14.08),1.46,range(-.29,.29));
 }
}

function saint(k,m,vigil){
 const {place,link,cut,band}=k,{stone,chalk,dark}=m;
 band(dark,0,.165,0,1.38,.31,1.27);
 band(chalk,0,.358,0,1.17,.14,1.128);
 band(stone,0,.51,0,.946,.195,.96);
 // Gathered pleats run uninterrupted from belt to plinth.
 const drape=(x,y,z,a,i)=>{
  const f=(Math.sin(a*13+y*.68)+.59*Math.sin(a*9-y*1.38))*.117*(1.-i*.064);
  return [x*(1.+f),y+.022*Math.cos(5*a),z*(1.+f)];
 };
 cut(loft([[.575,.459,.343],[.66,.515,.4],[.789,.444,.39],[1.513,.351,.297],[1.88,.295,.247],
  [2.056,.337,.3],[2.377,.456,.298],[2.478,.427,.28],[2.66,.19,.185]],64,drape),stone);
 cut(loft([[1.808,.364,.318],[1.906,.346,.304],[2.03,.368,.317]],24),dark);
 cut(loft([[2.34,.513,.35],[2.46,.571,.389],[2.589,.395,.357],[2.824,.333,.282],[3.106,.301,.275],
  [3.245,.239,.202],[3.316,.149,.134],[3.354,.064,.073]],32,drape),chalk);
 place(ball,m.grout,0,2.91,.245,.231,.294,.136);
 place(ball,stone,0,2.869,.297,.144,.195,.116);
 place(tip,chalk,0,2.867,.406,.036,.122,.041);
 for(const s of sides){
  link(dark,[.017*s,2.923,.408],[.109*s,2.952,.387],.017);
  const seam=new T.CatmullRomCurve3([[0,3.214,.21],[s*.182,3.102,.32],[s*.224,2.887,.367],[s*.27,2.631,.347],[s*.444,2.428,.216],[s*.35,2.27,.308],[s*.149,2.124,.34]].map(a=>new T.Vector3(...a)));
  cut(new T.TubeGeometry(seam,16,.055,6,false),chalk);
  link(stone,[s*.408,2.388,0],[s*.46,1.933,.19],.173);
  link(chalk,[s*.462,1.93,.184],[s*.138,2.124,.395],.156);
  place(ball,stone,s*.113,2.127,.45,.11,.097,.136);
  for(let i=0;i<4;i++)place(ball,chalk,s*(.046+i*.039),2.138,.536,.021,.068,.048);
 }
 if(vigil){
  // The first keeper bears the light.
  place(rod,dark,0,2.217,.458,.221,.082,.214);
  place(rod,m.inlay,0,2.334,.456,.101,.209,.101);
  for(let i=0;i<6;i++)place(rod,m.iron,.132*Math.sin(i*tau/6),2.35,.456+.132*Math.cos(i*tau/6),.02,.27,.02);
  place(tip,m.iron,0,2.555,.456,.201,.187,.201);
 }else{
  place(rod,dark,0,1.417,.471,.042,1.691,.042);
  band(chalk,0,1.915,.459,.546,.084,.118);
  place(ball,m.gold,0,2.256,.463,.081,.094,.084);
 }
}

export function grounds(scene,k,m){
 const {block,band,place,link,local,cut}=k;
 local(-9.743,0,-4.4,1.03,()=>saint(k,m,false));
 local(-9.743,0,.81,1.22,()=>saint(k,m,true));

 // Low iron baskets, fluted feet, and fire visible between the bars.
 for(const [x,,z] of sources)local(x,0,z,0,()=>{
  band(m.dark,0,.155,0,1.36,.29,1.34);
  band(m.chalk,0,.315,0,1.182,.111,1.182);
  for(let i=0;i<5;i++)for(const s of sides)
   block(m.stone,i%2?0:s*.246,.49+i*.222,i%2?s*.246:0,i%2?.98:.49,.217,i%2?.49:.98,0,range(.7,1.1));
  band(m.dark,0,1.518,0,1.099,.102,1.099);
  band(m.chalk,0,1.628,0,1.201,.147,1.201);
  cut(loft([[1.681,.382],[1.754,.36],[1.782,.21],[1.883,.227],[1.949,.449],[2.011,.491]],16),m.iron);
  place(rod,m.ember,0,2.063,0,.438,.174,.438);
  place(rod,m.iron,0,2.162,0,.545,.081,.545);
  for(let i=0;i<14;i++){
   const a=i*tau/14,s=Math.sin(a),c=Math.cos(a);
   place(trim,m.iron,s*.493,2.091,c*.493,.111,.34,.09,a,1,.216);
   place(ball,m.gold,s*.545,2.173,c*.545,.033,.037,.033);
   place(ball,i%2?m.light:m.ember,s*.32,2.184+random()*.061,c*.32,.119,.083,.118);
   if(i%2)link(m.iron,[s*.51,2.19,c*.51],[s*.61,2.42,c*.61],.071,tip);
  }
 });

 const stoneChips=Array.from({length:5},()=>{
  const g=new T.DodecahedronGeometry(1,0);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   p.setXYZ(i,x+.32*y,Math.max(-.47,y+.19*Math.sin(x*3+z*2)),z+.12*x);
  }
  g.computeVertexNormals();return g;
 });
 // Place the larger fallen voussoirs first, then the apron of gravel.
 function fall(x,z,w,d,h,count){
  for(let i=0;i<count;i++){
   const a=random()*tau,t=Math.sqrt(random());
   const dx=Math.cos(a)*t*w,dz=Math.sin(a)*t*d;
   if(Math.abs(x+dx)<8.52&&z+dz> -4.74&&z+dz<11.44)continue;
   const f=(1.-t*t)**2;
   const size=range(.104,.28)*(1.-i/count*.87)*(1.+h*.17);
   const y=.043+f*h*(i/count*.91)+size*.43;
   const mat=random()<.23?m.dark:random()<.18?m.chalk:m.stone;
   const l=size*range(1.2,2.1),v=size*range(.61,1.29);
   if(i<count*.34)
    block(mat,x+dx,y,z+dz,l,v,size*1.23,random()*tau,range(.54,1.12),range(-.86,.93),range(-.68,.68));
   else place(stoneChips[i%5],mat,x+dx,y,z+dz,l*.56,v*.83,size*.686,random()*tau,range(.54,1.16),random(),random());
  }
 }
 for(const s of sides){
  fall(s*6.11,-6.95,2.27,2.3,1.397,279);
  fall(s*5.1,-5.34,1.46,.91,.39,98);
  fall(s*10.05,5.63,1.68,2.61,.7,202);
  fall(s*11.,10.28,2.34,2.,.52,123);
  fall(s*9.94,-2.9,1.4,2.77,.3,126);
  fall(s*5.84,12.63,2.87,1.3,.46,137);
  for(let j=0;j<84;j++){
   const x=s*range(8.6,11.8),z=range(-9,12),w=range(.03,.16);
   block(m.stone,x,w*.42+.034,z,w*1.53,w,w*1.28,random()*tau,.91,.24);
  }
 }
 // A fallen section of rib, still retaining its moulded course.
 for(let i=0;i<7;i++){
  const x=-5.21-.306*i,y=.248+i*.219,z=-5.751-i*.208;
  block(m.stone,x,y,z,.58,.54,.819,.34,.86,-.24,-.61);
  block(m.chalk,x+.04,y+.214,z+.367,.55,.156,.238,.34,.86,-.24,-.61);
 }
 for(const s of sides){
  for(let i=0;i<37;i++){
   const j=Math.floor(random()*4),x=s*(3.925-j*.112)+range(-.32,.32),z=-5.46-.67*j+range(-.27,.27),y=.657+.318*j;
   const h=range(.099,.45),r=range(.028,.056);
   place(rod,m.wax,x,y+h/2,z,r,h,r);
   if(random()<.68)place(ball,m.light,x,y+h+.038,z,.021,.054,.021);
  }
 }

 // Bent rushes with pale seed heads in the lee of the rubble.
 const p=[],uv=[],tint=[];
 for(let i=0;i<228;i++){
  const s=i%2?1:-1;
  let x=range(8.66,11.93)*s,z=range(-9.7,12.2);
  if(i<60){x=s*range(4.44,8.68);z=range(-6.62,-4.88)}
  if(i>199){x=s*range(3.18,9.39);z=range(11.85,12.91)}
  const big=range(.13,.53);
  for(let j=0;j<16;j++){
   const a=random()*tau,h=range(.44,1.56)*big,w=range(.011,.037),q=range(.12,.41);
   const dx=Math.cos(a),dz=Math.sin(a),xx=x+range(-.18,.18),zz=z+range(-.16,.16);
   const pt=(v,f,b)=>[xx+q*dx*f+dz*b*w,.03+h*v,zz+q*dz*f-dx*b*w];
   p.push(...pt(0,0,-1),...pt(0,0,1),...pt(.64,.36,-.67), ...pt(.64,.36,-.67),...pt(0,0,1),...pt(.64,.36,.67), ...pt(.64,.36,-.67),...pt(.64,.36,.67),...pt(1,1,0));
   const v=range(.46,1.36);
   for(const f of [0,0,.64,.64,0,.64,.64,.64,1]){uv.push(0,f);const l=v*(.21+f);tint.push(l,l,l)}
   if(j%7===0)link(m.rush,pt(.85,.72,0),pt(1.12,1.2,0),.026,tip);
  }
 }
 const grass=buffer(p,null,uv);
 grass.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 const rush=m.rush.clone();rush.uniforms=m.rush.uniforms;
 rush.vertexShader='uniform float time,squall;\n'+rush.vertexShader.replace('N=normalize','P.x+=uv.y*uv.y*(.03+.057*squall)*sin(P.z+time*3.8+P.x*1.92);N=normalize');
 mesh(scene,grass,rush).layers.enable(3);
}
