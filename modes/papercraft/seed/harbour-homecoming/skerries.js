import { Group } from 'three';
import { ink, ivory, yellow, shade, oval, box, poly, stock, layer, cut, at, rng, stamp } from './paper.js';
import { crest, breaker } from './soundings.js';
const {sin,cos}=Math;
function needle(H,v){
  const r=rng(498+v*109),w=1.53+r()*.36,green=['#17585b','#34665e','#266168','#395e55','#406f64'][v];
  const tiers=[.67,1.7,2.6,3.53].map((y,j)=>[y+.15*r(),(1-.159*j)*w,1.65+.21*r()]);
  const side=s=>tiers.flatMap(([y,b,h],i)=>[[.39*b*s,y+.05],[b*s,y-.04],[b*s,y+.19],[.41*b*s,y+(i===3?.99:.92)]]);
  const pts=[[-.16,0],[.16,0],...side(1)];
  pts.push([.09,5.21],[-.12,5.21],...side(-1).reverse(),[-.16,.66]);
  return stamp(H,pts,P=>{
    stock(P,'#664431');
    for(const [y,b,h]of tiers)layer(P,g=>{
      poly(g,[[-b-.22,y-.12],[-.63*b,y+.045],[-.29*b,y-.15],[0,y+.06],[b*.45,y-.1],[b+.2,y-.05],[b*.7,y+h*.6],[0,y+h+.32],[-b*.7,y+h*.6]],shade(green,.17*r()));
      for(let i=-2;i<=2;i++) {
        const x=i*.316*b,yy=y+.32+.25*r();
        oval(g,x,yy,.075+r()*.055,.23,i%2?'#81a377':'#477f6a',i*.33)
      }
    },.82)
  },{res:.87,cross:true})
}
function stone(H,v){
  const r=rng(621+v),h=1.2+r()*.82;
  const pts=[[-1.55,0],[1.5,0],[1.46,h*.36],[.68+r()*.42,h*.84],[-.12+r()*.65,h],[-.87,h*.94],[-1.42,h*.53]];
  const c=['#738694','#626979','#596273','#767576','#536976','#747f83'][v];
  return stamp(H,pts,P=>{
    stock(P,c);
    layer(P,g=>{
      poly(g,[[-1.66,0],[-.95,h*.96],[-.16,h*.68],[-.5,h*.41],[-.23,.2]],shade(c,.21));
      poly(g,[[.37,h],[1.6,h],[1.6,0],[.44,.14],[.82,h*.48]],shade(c,-.32));
      poly(g,[[-1.6,h*.69],[-.86,h*.59],[.02,h*.74],[.35,h*.64],[1.54,h*.89],[1.54,h*1.1],[-1.6,h*1.1]],v%2?'#abc2b6':'#aab09b')
    });
    layer(P,g=>{for(let j=0;j<9;j++)oval(g,.65-r()*1.74,h*(.12+.44*r()),.05+r()*.073,.04,j%4?'#d5c6a7':'#495662',-.32)},.29)
  },{res:1.06})
}
function tuft(H,i){
  const pts=[[-.68,0],[-.83,.63],[-.44,.51],[-.25,1.11],[.05,.55],[.45,.87],[.48,.49],[.92,.53],[.6,0]];
  return stamp(H,pts,P=>{
    stock(P,i===1?'#abb666':'#6c9154');
    layer(P,g=>{
      for(let j=0;j<5;j++)oval(g,-.6+.3*j,.22,.111,.32,j%2?'#bdbe52':'#4c7358',.38*(2-j));
      for(let j=0;j<4;j++)oval(g,-.32+.19*j,.41+P.r()*.21,.082,.086,i%2?'#f7ecbc':'#ec9052')
    },.37)
  })
}
function buoy(H,v) {
  const pts=[[-.43,0],[.43,0],[.61,.23],[.59,.65],[.47,.87],[.16,1.06],[.16,1.23],[.08,1.32],[-.1,1.32],[-.16,1.23],[-.16,1.06],[-.47,.87],[-.61,.65],[-.61,.23]];
  return stamp(H,pts,P=>{
    const c=v%2?'#cf4831':yellow;
    stock(P,c);layer(P,g=>{
      box(g,-.63,.33,1.26,.29,ivory);box(g,-.6,0,1.2,.12,ink);
      box(g,-.32,.944,.64,.49,ink);box(g,-.16,1.15,.32,.16,c)
    },.35)
  },{cross:true,res:1.6})
}
function farRidges(H){
  const r=rng(321);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const x=i*10-35+3.5*(j%2)+r(),z=-30+j*4.3+r()*1.8,w=16+r()*7,h=14-3.54*j+r()*4;
    const points=[[-.5,0],[.5,0],[.44,.2],[.23,.64],[.16,.65],[.08,.94],[-.026,1],[-.18,.73],[-.28,.63],[-.38,.33]].map(([a,b])=>[w*a,h*b]);
    const c=['#6d8598','#59737c','#376368'][j];
    const card=H.popup(points,P=>{
      stock(P,c);
      layer(P,g=>{
        poly(g,[[-w*.12,.8*h],[w*.05,.62*h],[w*.01,.46*h],[w*.06,.38*h],[.17*w,.11*h],[w*.5,0],[w*.5,h],[0,h]],shade(c,-.2));
        poly(g,[[-.36*w,h*.58],[-w*.13,h*.73],[-.16*w,h*.56],[-.05*w,h*.64],[.018*w,h*.47],[.08*w,h*.74],[.2*w,h*.49],[w*.32,h*.74],[w*.34,h*1.1],[-w*.4,h*1.1]],j===2?'#6c907b':'#d1dfd7')
      })
    },{x,z,yaw:(r()-.5)*.44,res:.38,effects:0});
    H.time(card,2.34-.2*j+.15*r())
  }
}
export function skerries(H) {
  const r=rng(851),pines=Array.from({length:5},(_,i)=>needle(H,i)),rocks=Array.from({length:6},(_,i)=>stone(H,i)),grass=[0,1,2].map(i=>tuft(H,i));
  const crests=Array.from({length:5},(_,i)=>stamp(H,crest(2.2+i*.36,.41+r()*.43,.33+r()*.13),breaker,{res:1.24}));
  const buoys=[0,1].map(i=>buoy(H,i));
  function place(fn,x,z,scale=1,opts={}){
    return H.time(fn({x,z,yaw:(r()-.5)*.6,scale,...opts}),H.delay(x,z)+r()*.084)
  }
  farRidges(H);
  function evergreen(x,z,s){place(pines[Math.floor(5*r())],x,z,s,{cross:true,yaw:(r()>.5?-1:1)*(.54+.19*r()),sway:.2})}
  for(let j=0;j<3;j++)for(let i=0;i<25;i++)evergreen(-36+i*3+r()*.97,-16.9-2.5*j+r(),.67+.3*j+r()*.6);
  for(const [x,z,s] of [[-30,-7,.96],[-24,-8,.94],[-17,-9,.78],[-10.4,-9.38,.92],[-5,-9.41,.7],[1.32,-10,.88],[8.8,-9.4,1.1],[10.4,-10.8,.8],[11.22,-8.34,.76],[14,-7.43,1.03],[16.6,-7.2,1.27],[17.6,-4.86,.71],[22.33,-7.61,1.13],[24.23,-9,1.18],[30,-7.54,.9]])evergreen(x,z,s);
  for(const [x,z,s] of [[-27,.7,1.22],[-22.4,-.72,.64],[-16.7,-1.86,.52],[-10.43,-.62,.38],[-5.28,-1.5,.41],[.13,-.9,.33],[8.46,-1,.32],
    [11.83,.02,.57],[13.31,.39,.5],[15.89,1.38,.48],[16.93,.38,.64],[17.43,-1.2,.47],[21.97,-.55,.9],[23.21,-.87,.47],
    [-22,13.24,1.07],[-17,16.44,1.26],[-.58,16.49,1.4],[7.55,11.27,.96],[9.45,12.4,.94],[16,11.07,1.11],[20.9,10.35,.87],[24,9.91,1.01]]){
    place(rocks[Math.floor(r()*6)],x,z,s);
    place(rocks[Math.floor(r()*6)],x-1.06*s,z+.47*s,.55*s);
    place(rocks[Math.floor(r()*6)],x+.82*s,z+.62*s,.44*s);
    place(grass[Math.floor(r()*3)],x+.18*s,z-.38*s,s*1.58,{sway:.57});
    if(z>.2)place(crests[Math.floor(r()*5)],x-.14,z+.94*s,s*.95)
  }
  for(const [i,[x,z]]of [[-26,8.72],[-19.7,10],[-14.52,3.46],[-8.91,10.26],[-1.3,2.34],[.75,9.19],[5.78,2.3],[15.45,8.91],[17.4,4.48],[23.7,7.44]].entries()){
    place(buoys[i%2],x,z,.76+.28*r(),{cross:'half',yaw:-.47,sway:1.25});
    place(crests[i%5],x-.56,z+.42,.52)
  }
  for(let i=0;i<110;i++){
    const x=r()*63-32,z=8.92+11*r();
    if(z<11&&x>6||z<10&&x<-11)continue;
    place(crests[i%5],x,z,.5+r()*.51,{sway:.92,yaw:.08+r()*.33})
  }
  for(const [x,z,s] of [[-21.29,6.1,.74],[-11,3.12,.6],[-3.13,3.15,.44],[3.44,2.65,.6],[8,8.67,.9],[15.46,3.43,.98],[20.35,4,.64],[17.5,8.8,.9],[21.17,8,.68]])place(crests[Math.floor(r()*5)],x,z,s,{sway:.7});
}
// Simple valley folds about a narrow body. The flock comes in from off the page.
export function gulls(H) {
  for(let i=0;i<6;i++){
    const gull=new Group(),wings=[];
    const pts=[[0,0],[.31,-.028],[.78,.15],[1.4,.06],[1.32,.164],[.87,.45],[.66,.46],[.32,.34],[0,.09]];
    for(const s of [-1,1]){
      const mesh=cut(H,pts.map(([x,y])=>[x*s,y]),P=>{
        stock(P,ivory);
        layer(P,g=>{
          poly(g,[[1.05*s,.12],[1.14*s,.4],[1.5*s,.27],[1.48*s,.03]],ink);
          poly(g,[[0,.04],[.71*s,.41],[1.15*s,.27],[.7*s,.3]],'#abbdc3')
        },.31)
      },{edgeWidth:.027,thickness:.04,folds:[]});
      at(gull,mesh,0,0,s*.029);wings.push(mesh)
    }
    at(gull,cut(H,[[-.26,0],[0,-.106],[.174,-.02],[.29,.04],[.1,.13],[-.07,.123]],P=>{
      stock(P,ivory);oval(P.g,.02,.06,.035,.035,ink);box(P.g,.11,-.05,.21,.16,yellow)
    },{edgeWidth:.016,thickness:.045}),0,0,.087);
    H.scene.add(gull);
    gull.scale.setScalar([.61,.42,.51,.55,.71,.54][i]);
    H.motion(t=>{
      const early=i<3,j=i%3;
      const u=t-j*.57;
      const x=early?-39+u*7.56:52-u*4.35,z=early?5.4+1.51*sin(u*1.26)+j*1.83:4.82+1.4*sin(u*.97)+j*.94;
      gull.position.set(x,early?5+j*.62+.28*sin(u*4):7.65-j*.45+.4*sin(u*3),z);
      gull.rotation.set(-.39+.23*sin(u*3),early?.28:-.38,.18*sin(t*2+j));
      wings.forEach((m,q)=>m.rotation.z=(q?1:-1)*(.19+.29*sin(u*7.47+j*2)))
    })
  }
}
