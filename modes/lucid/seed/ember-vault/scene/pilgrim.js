import * as T from 'three';
import {tau,V,kit,loft,buffer,group,mesh,sides,random,range,rod,ball,trim,tip} from './carving.js';

// Cut rents through the actual cloth mesh. Neighboring strips of fabric
// share the wave until they separate, then twist around their own hems.
function mantle(parent,mat,width,height,isCape){
 const nx=isCape?62:46,ny=isCape?32:28;
 const p=[],uv=[],ix=[],threads=[];
 const rips=isCape?[[.048,.18],[.14,.08],[.219,.17],[.574,.092],[.724,.238],[.919,.129]]:
  [[.08,.21],[.176,.09],[.27,.136],[.431,.062],[.651,.118],[.714,.227],[.888,.154],[.95,.225]];
 for(let a=0;a<=nx;a++){
  const u=a/nx;
  let cut=range(.002,.044)+.03*(1+Math.sin(u*34))+.08*Math.abs(u-.5);
  for(const [where,len] of rips)cut=Math.max(cut,len*Math.max(0,1-Math.abs(where-u)*23)+random()*.035);
  threads.push([u,cut,range(.89,1.1)]);
  for(let b=0;b<=ny;b++){
   const i=p.length/3;
   p.push((u-.5)*width,-b/ny*height,0);uv.push(u,1-b/ny);
   if(!a||!b)continue;
   if(rips.some(([where,len])=>Math.abs(where-(u-.5/nx))<.52/nx&&b/ny>1-len*1.36))continue;
   if(b>ny*.72&&random()<.013)continue;
   ix.push(i-ny-2,i-ny-1,i,i-ny-2,i,i-1);
  }
 }
 const g=buffer(p,ix,uv),o=mesh(parent,g,mat);
 o.layers.enable(isCape?2:1);o.layers.enable(3);o.frustumCulled=false;
 const att=g.attributes.position,phase=random()*tau;
 function move(time,wind,walk=0,step=0){
  const drift=Math.sin(time*2.13+phase);
  for(let a=0;a<=nx;a++){
   const [u,cut,weight]=threads[a],x=u-.5;
   for(let b=0;b<=ny;b++){
    const t=b/ny,t2=t*t;
    const wave=Math.sin(5.2*t-time*3.43+phase+x*3.73);
    const fold=Math.sin(23.5*x+1.9*t+wave*.42)+.39*Math.sin(47.*x+t*3.8);
    let xx,yy,zz;
    const tear=cut*Math.pow(t,6);
    if(isCape){
     const flare=walk*.254+wind*.081;
     xx=x*(.571+t*.399+flare*.58)+t2*(.188+.079*drift+wind*.204+.045*Math.sin(step)*walk);
     yy=-height*(t-tear)+.17*Math.abs(x)*(1.-t)+t2*(.034*wave+.45*flare+.065*Math.cos(x*5+time*3));
     zz=-.073-.149*t-(.099+flare)*t2+(.043+.034*t)*fold+.074*t2*wave*weight+.163*x*x;
     zz-=.093*walk*t*(1+Math.cos(step-2.1*t+x*3.));
    }else{
     xx=x*width+t2*(.106*drift+.18*wind+.075*wave);
     yy=-height*(t-tear)+t2*(weight*.092+wave*.057+wind*.19)+.083*Math.abs(x);
     zz=.04+.056*fold*(.49+t)+.086*t+t2*wave*weight*(.123+wind*.215);
    }
    att.setXYZ(a*(ny+1)+b,xx,yy,zz);
   }
  }
  att.needsUpdate=true;g.computeVertexNormals();
 }
 move(0,0);
 return move;
}

export function standards(scene,k,m){
 const pennants=[];
 function flag(x,y,z,w,h,angle){
  const parent=group(scene,x,y,z,angle);
  pennants.push(mantle(parent,m.cloth,w,h,false));
  k.local(x,y,z,angle,()=>{
   k.link(m.iron,[-w*.72,.077,0],[w*.72,.077,0],.055);
   k.link(m.iron,[0,.077,0],[0,.077,-.57],.058);
   for(const s of sides){
    k.place(ball,m.gold,s*w*.724,.077,0,.102,.092,.094);
    k.link(m.iron,[s*w*.348,.077,0],[0,.61,-.39],.025);
   }
   for(let i=0;i<5;i++)k.cut(new T.TorusGeometry(.098,.022,6,12).rotateY(Math.PI/2).translate((i-2)*w*.213,.05,0),m.gold);
  });
 }
 return {flag,move:(t,gust)=>pennants.forEach(fn=>fn(t,gust))};
}

export function pilgrim(scene,m){
 const {steel,iron,rim,hide,gold,coal}=m;
 const knight=group(scene,0,.06,5,Math.PI);
 knight.scale.setScalar(1.13);
 knight.name='The last of the choir';
 const hips=group(knight,0,.86,0);
 const torso=group(hips,0,.159,0);
 const head=group(torso,0,.633,.011);
 // Fuse by material within each bone, preserving the moving articulation.
 function bone(g,carve){
  const k=kit(g,2);
  function plate(mat,rows,form,n=24){k.cut(loft(rows,n,form),mat)}
  function studs(y,w,d,num,r=.013,z=0){
   for(let i=0;i<num;i++){
    const a=i*tau/num;
    k.place(ball,gold,Math.sin(a)*w,y,Math.cos(a)*d+z,r,r,r);
   }
  }
  carve({...k,plate,studs});k.finish(true);
 }
 bone(hips,({plate,band,studs,place})=>{
  plate(hide,[[-.152,.21,.158],[-.077,.233,.196],[.091,.201,.153],[.15,.182,.169]]);
  for(let i=0;i<3;i++){
   const y=.062-i*.073,w=.236+i*.014;
   plate(i===2?iron:steel,[[y-.066,w,.202],[y-.052,w+.004,.211],[y+.026,w-.021,.179]],
    (x,b,z,a)=>[x,b+.019*Math.cos(a*4),z]);
  }
  plate(hide,[[.067,.244,.204],[.146,.239,.204]]);
  studs(.105,.243,.204,18);
  band(gold,0,.104,.206,.13,.084,.043);band(iron,0,.104,.231,.089,.049,.019);
  for(const s of sides)place(trim,hide,s*.229,.039,-.087,.108,.184,.146,s*.19);
 });
 bone(torso,({plate,studs,place,link,cut})=>{
  plate(iron,[[-.063,.189,.145],[.217,.264,.189],[.34,.279,.173],[.447,.153,.144]]);
  const breast=(x,y,z,a)=>[x,y-.057*Math.pow(Math.max(0,Math.cos(a)),6),z+.058*Math.max(0,1-Math.abs(x)*4.3)];
  plate(steel,[[.013,.2,.159],[.094,.206,.175],[.231,.278,.187],[.337,.286,.183],[.393,.229,.163],[.446,.131,.137]],breast);
  for(let j=0;j<2;j++)plate(iron,[[j*.066-.051,.224,.18],[j*.066-.027,.231,.197],[j*.066+.034,.22,.179]],breast);
  for(const s of sides){
   link(gold,[0,.095,.233],[s*.167,.301,.208],.012);
   link(rim,[0,.09,.24],[s*.109,.299,.228],.009);
  }
  plate(iron,[[.342,.237,.203],[.413,.232,.192],[.457,.178,.166],[.513,.158,.149]]);
  plate(rim,[[.447,.181,.177],[.473,.163,.164]]);
  studs(.407,.22,.196,16);
  // Knotted rolls at the shoulders hold the torn mantle.
  for(let j=0;j<3;j++){
   const pts=[];
   for(let i=0;i<17;i++){
    const a=i*Math.PI/16;
    pts.push(V(.298*Math.cos(a),.402-j*.026-.118*Math.sin(a)+.013*Math.cos(a*7),
      -.047-(.193+j*.025)*Math.sin(a)));
   }
   cut(new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.054-j*.006,7),hide,[2.84,.38,.52]);
  }
  for(const s of sides){
   place(ball,gold,.239*s,.387,.118,.054,.061,.038);
   place(ball,iron,.239*s,.392,.143,.034,.042,.019);
  }
 });
 bone(head,({plate,place,cut,link,studs})=>{
  // Ridged bascinet, flared neck lames, blackened visor with a projecting
  // central keel. The narrow black eye opening is a gap between two plates.
  const keel=(x,y,z,a)=>[x,y,z+.047*Math.max(0,1-Math.abs(x)*7.6)*Math.max(0,Math.cos(a))];
  plate(coal,[[-.191,.121,.12],[-.09,.148,.146],[.084,.14,.154],[.124,.13,.092]]);
  plate(steel,[[-.012,.155,.159],[.067,.157,.156,-.004],[.127,.14,.147,-.014],[.188,.084,.091,-.023],[.23,.01,.014,-.036]],
   (x,y,z,a)=>[x*(1+.033*Math.cos(8*a)),y,z*(1+.025*Math.cos(8*a))]);
  for(let j=0;j<3;j++){
   const y=-.181+j*.045;
   plate(j===1?iron:steel,[[y,.155,.132,-.043],[y+.017,.16,.141,-.044],[y+.068,.144,.143,-.027]]);
  }
  plate(steel,[[-.163,.136,.139,.016],[-.111,.16,.157,.015],[-.046,.162,.172,.009],[-.024,.155,.171,.009]],keel);
  plate(rim,[[-.032,.163,.174,.009],[-.023,.162,.173,.009]],keel);
  plate(iron,[[.017,.163,.179],[.053,.159,.17],[.082,.147,.155]],keel);
  plate(rim,[[.017,.166,.181],[.032,.162,.179]],keel);
  studs(.055,.159,.176,14,.008);
  link(gold,[0,-.134,.198],[0,.061,.223],.011);
  for(const s of sides){
   place(ball,gold,s*.159,0,.003,.017,.04,.042);
   place(ball,iron,s*.173,0,.003,.012,.024,.024);
   for(let j=0;j<4;j++){
    const a=.247+.179*j;
    place(ball,coal,s*.163*Math.sin(a),-.075,.019+.171*Math.cos(a)+.039*Math.max(0,1-a*1.43),.007,.027,.009);
   }
  }
  const points=[[0,.064,.194],[0,.153,.131],[0,.235,-.037],[0,.18,-.132],[0,.076,-.173],[0,-.105,-.176]].map(a=>V(...a));
  cut(new T.TubeGeometry(new T.CatmullRomCurve3(points),16,.014,6),rim);
 });
 const limbs=sides.map(s=>{
  const leg=group(hips,s*.133,0,0),shin=group(leg,0,-.424,0),foot=group(shin,0,-.413,0);
  bone(leg,({plate,place})=>{
   plate(hide,[[-.447,.078,.091],[-.253,.097,.115],[-.074,.116,.128],[.013,.116,.117]]);
   plate(steel,[[-.344,.092,.101],[-.312,.105,.119],[-.147,.12,.127],[-.097,.1,.12]]);
   for(let j=0;j<3;j++){
    const y=-.203+j*.048;
    place(trim,j===2?iron:steel,s*.052,y,.089,.178,.082,.09,s*.26,1,-.19);
    place(ball,gold,s*.112,y,.126,.011,.011,.011);
   }
  });
  bone(shin,({place,plate,studs})=>{
   place(ball,iron,0,-.013,0,.101,.11,.099);
   place(ball,steel,0,.001,.078,.113,.114,.079);
   place(ball,rim,.101*s,0,.019,.037,.064,.073);
   plate(hide,[[-.423,.068,.081],[-.331,.078,.085],[-.113,.094,.096]]);
   plate(steel,[[-.37,.077,.09],[-.286,.067,.084],[-.137,.096,.117,-.011],[-.072,.09,.104]],
    (x,y,z,a)=>[x,y,z+.021*Math.pow(Math.max(0,Math.cos(a)),8)]);
   plate(iron,[[-.157,.1,.119,-.007],[-.117,.101,.124,-.007]]);
   plate(gold,[[-.33,.077,.095],[-.312,.078,.093]]);
   studs(-.122,.099,.119,8,.009);
  });
  bone(foot,({plate,place})=>{
   plate(coal,[[-.103,.093,.179,.081],[-.075,.104,.192,.083],[-.052,.1,.194,.082]]);
   plate(hide,[[-.066,.102,.19,.081],[-.016,.099,.184,.072],[.031,.089,.111,.02],[.081,.086,.09]]);
   for(let i=0;i<4;i++){
    place(ball,i%2?iron:steel,0,.015-i*.016,.08+i*.048,.097,.042,.061);
   }
   place(trim,iron,0,-.019,-.065,.17,.106,.096);
  });
  const arm=group(torso,s*.308,.302,0),fore=group(arm,0,-.328,0);
  bone(arm,({plate,place,studs})=>{
   plate(hide,[[-.35,.08,.084],[-.19,.097,.106],[.024,.111,.13]]);
   for(let j=0;j<4;j++){
    const y=-.194+j*.069,w=.106+j*.015;
    plate(steel,[[y,w,.137+j*.009],[y+.015,w+.005,.144+j*.011],[y+.079,w-.01,.134+j*.007]]);
    plate(j===3?gold:iron,[[y,w+.003,.139+j*.009],[y+.016,w+.008,.148+j*.011]]);
   }
   plate(steel,[[.04,.159,.185],[.097,.139,.162],[.146,.079,.089],[.16,.029,.032]]);
   studs(.071,.15,.176,12,.012);
   place(ball,gold,s*.139,.008,.063,.026,.031,.029);
   place(ball,iron,0,-.311,0,.093,.087,.09);
  });
  bone(fore,({plate,place})=>{
   plate(steel,[[-.268,.061,.071],[-.191,.072,.077],[-.074,.094,.096],[-.044,.083,.097]]);
   plate(iron,[[-.254,.075,.085],[-.222,.071,.079]]);
   place(ball,rim,s*.056,0,-.033,.059,.089,.079);
   place(ball,hide,0,-.306,.017,.074,.099,.079);
   for(let i=0;i<4;i++)place(ball,steel,s*.041,-.265-i*.027,.019,.044,.021,.069);
  });
  if(s<0){
   const sword=group(fore,0,-.304,.018);
   sword.rotation.set(1.106,.16,-.69);
   bone(sword,({link,place,plate})=>{
    link(hide,[0,-.113,0],[0,.171,0],.029);
    place(ball,gold,0,.183,0,.052,.06,.051);
    for(const q of sides){
     link(gold,[0,-.094,0],[q*.167,-.111,.026*q],.024);
     place(ball,gold,q*.178,-.116,q*.028,.03,.041,.028);
    }
    plate(rim,[[-1.24,.001,.001],[-1.081,.038,.015],[-.243,.058,.023],[-.121,.049,.022]],null,4);
    link(iron,[0,-.159,.023],[0,-.94,.018],.007);
   });
  }
  return {s,leg,shin,foot,arm,fore};
 });
 const fly=mantle(group(torso,0,.334,-.192),m.cloth,1,1.194,true);
 function pose(t,phase,weight,wind){
  const stride=Math.sin(phase),pulse=Math.sin(2.34*t);
  hips.position.set(stride*.032*weight,.869-.033*Math.cos(phase*2)*weight,.0);
  torso.rotation.set(.049+.109*weight,-.127*stride*weight+.031*Math.sin(t*1.31),.043*stride*weight);
  torso.position.y=.159+pulse*.007;
  head.rotation.set(.021*Math.cos(phase*2)*weight-.064+.04*pulse,.124*stride*weight+.109*Math.sin(.88*t),-.025);
  for(const {s,leg,shin,foot,arm,fore} of limbs){
   const u=((phase/tau)+(s<0?.5:0))%1;
   const swing=Math.max(0,(u-.45)/.55);
   const lift=Math.sin(Math.PI*swing);
   const reach=(u<.45?.5-u/.45:-.5+swing*swing*(3-2*swing))*.833;
   const y=hips.position.y-.086-.179*weight*lift;
   const z=T.MathUtils.lerp(-s*.092,reach,weight);
   const angle=Math.acos(T.MathUtils.clamp((y*y+z*z-.424**2-.413**2)/(2*.424*.413),-1,1));
   leg.rotation.x=-Math.atan2(z,y)-Math.atan2(.413*Math.sin(angle),.424+.413*Math.cos(angle));
   shin.rotation.x=angle;
   foot.rotation.x=-leg.rotation.x-angle+lift*weight*(.24+.38*Math.cos(Math.PI*swing));
   foot.rotation.y=s*.094;
   arm.rotation.x=.051+reach*weight*(s<0?.481:.846)+.024*pulse;
   arm.rotation.z=s*(.123+.053*weight);
   fore.rotation.x=-.27-.104*weight+reach*.25*weight;
  }
  fly(t,wind,weight,phase);
 }
 pose(0,0,0,0);
 return {knight,pose};
}
