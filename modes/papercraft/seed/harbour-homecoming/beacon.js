import { Group, AdditiveBlending } from 'three';
import { ink, ivory, yellow, brass, pi, oval, box, line, stock, plank, layer, cut, at, ease, lerp } from './paper.js';
const {sin,cos,tan,hypot}=Math;
const ox=15.05,oz=-1.95;
const crown='#bd3227',rail='#273343';
function towerPrint(i) {
  return P=>{
    const {x0,w,h}=P.box;
    stock(P,ivory);
    layer(P,g=>{
      for(let j of [1,3]){
        const base=.58+j*1.32;
        box(g,x0,base,w,1.32,crown);
        box(g,x0,base,w,.105,'#932a2d');
        box(g,x0,base+1.24,w,.08,'#ec5e42')
      }
      box(g,x0,0,w,.7,'#4b525b');box(g,x0,.63,w,.18,'#a69a7f');
      box(g,x0,h-.38,w,.28,rail);box(g,x0,h-.65,w,.21,crown)
    });
    layer(P,g=>{
      for(let j=0;j<19;j++){
        const y=.95+P.r()*5.89;
        box(g,x0+P.r()*w,y,.12+.23*P.r(),.08,'#81473935',.025)
      }
      for(let j=0;j<3;j++)box(g,x0+(j+.04)*w/3,.12,w*.302,.41,j===1?'#757b77':'#67666b',.024)
    },.23);
    if(i===0) {
      layer(P,g=>{
        box(g,-.66,0,1.32,1.71,rail,[.63,.63,0,0]);
        box(g,-.538,0,1.076,1.56,'#e05730',[.51,.51,0,0]);
        for(let k=-1;k<2;k++)box(g,k*.24-.025,.05,.046,1.14,'#842f28');
        oval(g,0,1.12,.299,.299,ivory);oval(g,0,1.12,.209,.209,ink);
        oval(g,.332,.6,.072,.072,yellow)
      })
      P.glow(g=>oval(g,0,1.12,.16,.16))
    }
    const y=[4.98,3.3,5.12,3.3,5.12,3.3,5.12,3.3][i];
    layer(P,g=>{
      oval(g,0,y,.438,.457,rail);oval(g,0,y,.347,.36,brass);
      oval(g,0,y,.257,.265,'#29434d');box(g,-.45,y-.54,.9,.1,rail,.036);
      for(let j=0;j<4;j++)oval(g,cos(j*pi/2)*.305,y+sin(j*pi/2)*.31,.03,.03,ivory)
    },.62);P.glow(g=>oval(g,0,y,.233,.231))
  }
}
function glass(P) {
  const {x0,w,h}=P.box;
  stock(P,rail);
  layer(P,g=>{
    box(g,x0,.05,w,.47,crown);
    for(const y of [.18,.5,h-.12])box(g,x0,y,w,.095,brass);
    box(g,x0+.06,.61,w-.12,h-.81,'#996230',.04);
    for(let j=0;j<5;j++)box(g,x0+.1,.7+.202*j,w-.2,.112,'#dda557',.035)
  });
  P.glow(g=>{box(g,x0+.065,.61,w-.13,h-.82,'#ffe9ae',.05);
    for(let j=0;j<4;j++)box(g,x0+.091,.76+.2*j,w-.182,.113,'#fffaf0',.024)})
}
function railings(P){
  const {x0,w}=P.box;
  stock(P,rail);layer(P,g=>{
    box(g,x0,0,w,.21,'#9f3627');
    box(g,x0,.876,w,.12,'#e0aa5a');
    for(let j=0;j<3;j++)box(g,x0+w*j/3,.22,.045,.54,'#6c7877')
  },.3)
}
function cap(P) {
  const {x0,x1,h}=P.box;
  stock(P,crown);layer(P,g=>{
    line(g,[[x0+.05,0],[0,h],[x1-.05,0]],'#ef7349',.088);
    box(g,x0,0,x1-x0,.135,rail);box(g,x0,.12,x1-x0,.082,'#e8a455')
  },.44)
}
function pierprint(P) {
  stock(P,rail);
  const {x0,w,h}=P.box;layer(P,g=>{
    box(g,x0,.11,w,.12,brass);box(g,x0,h-.09,w,.08,'#9e7960');
    for(let x=x0+.12;x<x0+w;x+=.43)oval(g,x,.063,.035,.032,ivory)
  },.24)
}
// Rings are kept level by the horizontal tabs on the centre spine.
// Pleated gores share their corner lines when the spine stands up.
export function beacon(H) {
  const root=new Group(),folds=[],lamp=new Group();
  root.add(lamp);
  const q=tan(pi/8),rise=1.32;
  function sides(base,height,bottom,top,print,style='',where=root) {
    const slope=hypot(height,bottom-top);
    for(let j=0;j<8;j++){
      const a=j*pi/4,lo=bottom*q,hi=top*q;
      const outline=top?[[-lo,0],[lo,0],[hi,slope],[-hi,slope]]:[[-lo,0],[lo,0],[0,slope]];
      let holes=null;
      if(style==='rail')holes=[0,1,2].map(k=>{
        const x=-lo+.063+k*2*lo/3;
        return [[x,.239],[x+2*lo/3-.118,.239],[x+2*lo/3-.118,.76],[x,.76]]
      });
      const m=at(where,cut(H,outline,style==='shaft'?towerPrint(j):print,{holes,folds:['left','right','bottom'],edgeWidth:.041,thickness:style==='rail'?.045:.064,pxPerUnit:style==='rail'?82:62}));
      folds.push(p=>{
        const k=ease(.16,.89,p),r=bottom*k;
        m.rotation.y=a*k;
        m.rotation.x=-Math.atan2(bottom-top,height)*ease(.48,.99,p);
        m.position.set(r*sin(a)+(1-k)*(j<5?j:j-8)*lo*.78,base,r*cos(a)+(1-k)*(.045*j+.029*base));
      })
    }
  }
  function disc(y,r,c) {
    const pts=Array.from({length:8},(_,j)=>[r*sin((j+.5)*pi/4)/cos(pi/8),r+r*cos((j+.5)*pi/4)/cos(pi/8)]);
    const top=at(root,cut(H,pts,P=>{plank(P,c,true,10);layer(P,g=>{
      for(let j=0;j<8;j++)oval(g,(r-.14)*sin(j*pi/4),r+(r-.14)*cos(j*pi/4),.075,.075,brass)
    })},{folds:[]}));
    folds.push(p=>{const k=ease(.43,.97,p);top.rotation.x=-pi*.5*k;top.position.set(0,y,r*k)})
  }
  sides(0,7.43,2.02,1.369,null,'shaft');
  sides(7.35,.32,1.52,1.96,pierprint);disc(7.704,1.99,rail);
  sides(7.76,.98,1.944,1.944,railings,'rail');
  sides(7.75,2.0,1.247,1.247,glass,'',lamp);
  disc(9.76,1.46,'#9e3229');
  sides(9.78,1.23,1.49,0,cap,'roof');
  const finial=at(root,cut(H,[[-.11,0],[.11,0],[.11,.45],[.25,.55],[.22,.76],[0,.94],[-.22,.76],[-.25,.55],[-.11,.45]],P=>{
    stock(P,rail);layer(P,g=>{oval(g,0,.63,.236,.24,yellow);oval(g,-.066,.732,.079,.073,ivory)})
  }),0,10.64,0);
  root.userData.follow=p=>{for(const fold of folds)fold(p);finial.rotation.x=(ease(.28,.95,p)-1)*.25};
  const h=H.place({node:root,x:ox,z:oz,yaw:-.24,height:11.59,level:true},rise);
  H.ignite(root,8.5,1.7);
  H.ignite(lamp,9.38,4.1);
  H.bloom(h,0,9.05,0,9.65,9.38,.83);
  H.amber(ox-.53,oz+4.14,9.37,1.28);
  H.pool(ox-.2,9.02,oz+1.38,9.38,6.3,6.6);
  H.pool(ox-.78,1.55,oz+2.3,8.51,3.3,4.7);
  // Translucent, tapered strips of yellow tissue sharing a turning axis.
  const swivel=at(H.scene,new Group(),ox,9.04,oz);
  const ribbons=[];
  for(const [w0,w1,length,alpha,drop,turn] of [[.37,3.3,28,.129,.32,0],[.23,1.53,26,.149,.328,-.04],[.064,.29,24,.234,.318,.1],[.046,.21,27,.12,.345,-.106]]){
    const ray=at(swivel,cut(H,[[-w0,1.19],[w0,1.19],[w1,length],[-w1,length]],P=>{
      stock(P,'#ffe0a2')
    },{thickness:.018,edgeWidth:0,contact:null,pxPerUnit:12}),0,.27,0,turn,pi/2+drop);
    ray.castShadow=ray.receiveShadow=false;
    for(const m of ray.material){
      m.transparent=true;m.depthWrite=false;m.blending=AdditiveBlending;
      m.emissive.set('#ffbf53');m.emissiveIntensity=1.1;
      ribbons.push([m,alpha])
    }
  }
  const sweep=t=>lerp(1.14,-1.25,ease(9.22,12.27,t));
  H.pool(ox,3,oz,9.45,7.6,7.5,(l,t)=>l.position.set(ox+8*sin(sweep(t)),5.7,oz+8*cos(sweep(t))));
  H.motion(t=>{
    const intensity=ease(9.49,9.89,t)*(.96-.41*Math.exp(-((t-10.95)**2)/.12))*ease(.74,.97,h.spring.p);
    swivel.visible=intensity>0&&H.flags.DIAG!=='key';
    swivel.rotation.y=sweep(t);
    for(const [m,a]of ribbons)m.opacity=a*intensity
  })
}
