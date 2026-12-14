import { Group } from 'three';
import { ink, ivory, red, sea, brass, pi, shape, shade, oval, box, line, poly, ring, stock, plank, layer, lampPrint, lampCut, cut, at, ease } from './paper.js';
import { breaker, crest } from './soundings.js';
const {sin,cos}=Math;
function star(g,x,y,r,c) {
  poly(g,Array.from({length:8},(_,i)=>[x+cos(pi*i/4)*r*(i%2?.34:.84),y+sin(pi*i/4)*r*(i%2?.4:1)]),c)
}
function hull(c,hero){
  return P=>{
    plank(P,c,true,6);
    layer(P,g=>{
      poly(g,[[-3,-.1],[3,-.1],[3,.52],[2.2,.34],[.5,.23],[-1.5,.23],[-2.9,.42]],ink);
      line(g,[[-3,.43],[-1.52,.29],[.5,.29],[2.1,.39],[3,.57]],'#ffb748',.083);
      const gun=[[-2.8,1.15],[-1.65,1.06],[.4,.99],[1.75,1.14],[3,1.48]];
      line(g,gun,ivory,.24);line(g,gun.map(([x,y])=>[x,y+.137]),ink,.088);
      for(let k=0;k<12;k++)oval(g,-2.19+.371*k,.46+Math.pow(k/10-.5,2)*.36,.034,.034,ivory);
    });
    layer(P,g=>{
      for(const x of [-1.52,-.46,.59]) {
        line(g,[[x-.15,1.03],[x,.8],[x+.17,1.03]],'#e5ba80',.055);
        oval(g,x,.69,.254,.259,ink);oval(g,x,.69,.131,.133,shade(c,-.36));
        line(g,[[x-.163,.74],[x-.112,.834],[x-.022,.87]],'#68818c',.048)
      }
      if(hero)star(g,1.72,.82,.292,ivory);
      else ring(g,1.6,.8,.31)
    },.56)
  }
}
function wheelhouse(P){
  const {x0,w}=P.box,n=w>2?3:2;
  plank(P,'#ffc24c',false,7);
  layer(P,g=>{
    box(g,x0,.04,w,.25,ivory);box(g,x0,1.14,w,.19,ivory);
    for(let k=0;k<n;k++){
      const x=x0+.115+k*(w-.17)/n,b=(w-.18)/n-.07;
      box(g,x-.03,.39,b+.057,.77,ivory,.066);
      box(g,x,.45,b,.63,ink,.045);
      box(g,x+.055,.51,b-.11,.5,'#2e5a68',.022);
      poly(g,[[x+.075,.57],[x+.075,.97],[x+b*.71,.97]],'#608897')
    }
  });
  P.glow(g=>{for(let k=0;k<n;k++){
    const x=x0+.115+k*(w-.17)/n,b=(w-.18)/n-.07;
    box(g,x+.055,.51,b-.11,.5,null,.022)
  }})
}
function sailPrint(P,col,side){
  stock(P,col);
  const {w,h}=P.box;
  layer(P,g=>{
    for(let i=0;i<5;i++){
      const a=i*h/5;
      box(g,-w,a,w*2,h*.19,shade(col,.05+.11*(i%2)))
    }
    box(g,-w,.45,w*2,.2,red);
    star(g,w*.335*side,h*.34,.32,red)
  },.39);
}
// The near gunwale and the transom rise on a pair of parallel creases.
// The deck stays level. All the upper tabs pivot in its moving frame.
function cutter(H,x,z,yaw,scale,c,type,index) {
  const hero=type==='home',root=new Group(),boat=new Group();root.add(boat);
  let seq=4570+index*40;
  const sheet=(pts,paint,extra={})=>cut(H,pts,paint,{seed:seq++,pxPerUnit:hero?76:41,thickness:.062,edgeWidth:.045,...extra});
  const side=[[-2.12,0],[1.84,0],[2.17,.28],[2.51,.79],[2.96,1.58],[1.74,1.24],[.4,1.12],[-1.65,1.19],[-2.67,1.31],[-2.51,.56]];
  const width=1.84;
  const front=at(boat,sheet(side,hull(c,hero)),0,0,width/2);
  const back=at(boat,sheet(side,hull(shade(c,-.16),false)),0,0,-width/2);
  const deck=at(boat,new Group());
  at(deck,sheet([[-2.53,0],[2.62,0],[2.62,1.84],[-2.53,1.84]],P=>plank(P,'#b27844',true,6)),0,0,width/2,0,-pi/2);
  const tabs=[];
  function tab(mesh,xx,yy,zz,angle=0,lag=.35) {
    const joint=at(deck,new Group(),xx,yy,zz,angle);
    joint.add(mesh);tabs.push([joint,lag]);return joint
  }
  const end=P=>{plank(P,c,true,5);layer(P,g=>{box(g,-1,.18,2,.1,ink);box(g,-1,.78,2,.12,ivory)})};
  const stern=at(boat,sheet(shape.rect(1.77,1.07),end),-2.37,0,0,-pi/2);
  const prow=at(boat,sheet(shape.rect(1.77,1.19),end),2.22,0,0,pi/2);
  const flag=at(deck,new Group());
  if(type!=='open'){
    const height=type==='sail'?3.88:3.26,mastX=type==='sail'?-.05:1.03;
    const post=tab(sheet(shape.rect(.125,height),P=>{
      stock(P,ink);layer(P,g=>{box(g,-.07,height-.55,.14,.47,brass);box(g,-.07,.17,.14,.52,ivory)})
    }),mastX,.035,-.08);
    at(post,flag,-.05,height-.55,0);
    at(flag,sheet([[-1.13,.18],[0,0],[0,.59],[-1.13,.33],[-.86,.25]],P=>{
      stock(P,red);layer(P,g=>{box(g,-.59,.06,.13,.56,ivory);box(g,-.84,.24,.89,.08,ivory)},.27)
    },{folds:[]}),0,0,.02);
    if(type==='sail'){
      for(const s of [-1,1]) {
        const pts=[[.12,.23],[2.12,.07],[1.79,1.21],[1.23,2.17],[.69,2.81],[.12,3.33]].map(([x,y])=>[x*s,y]);
        tab(sheet(pts,P=>sailPrint(P,s===1?ivory:'#e6a33f',s)),mastX,.03,s*.05,s*.16)
      }
    }else{
      const cabin=new Group(),cw=2.16,ch=1.32,cd=1.42;
      const fore=at(cabin,sheet(shape.rect(cw,ch),wheelhouse),0,0,0);
      const sides=[-1,1].map(s=>at(cabin,sheet(shape.rect(cd,ch).map(([x,y])=>[s*(x+cd/2),y]),wheelhouse),s*cw/2,0,-.055,s*pi/2));
      const top=at(cabin,new Group(),0,ch,.08);
      at(top,sheet(shape.rect(2.53,1.73),P=>{
        plank(P,hero?'#255364':'#a7492b',true,5);layer(P,g=>{
          for(const x of [-1.242,1.15])box(g,x,0,.095,1.73,ivory);
          box(g,-1.26,0,2.52,.11,ivory);box(g,-1.26,1.64,2.52,.09,brass)
        })
      }),0,0,0,0,-pi/2);
      const flue=at(top,sheet([[-.19,0],[.19,0],[.19,.63],[.23,.63],[.23,.8],[-.23,.8],[-.23,.63],[-.19,.63]],P=>{
        stock(P,ink);layer(P,g=>{box(g,-.21,.19,.42,.26,red);box(g,-.21,.44,.42,.125,ivory)})
      }),-.62,.03,-.85);
      tab(cabin,-.61,.06,.72,0,.26);
      cabin.userData.close=k=>{
        sides.forEach((m,i)=>m.rotation.y=(i?1:-1)*pi*(1-.5*k));
        top.rotation.x=pi/2*(1-k);flue.rotation.x=-pi/2*(1-k)
      };
      at(fore,sheet(Array.from({length:24},(_,i)=>[.33*cos(i*pi/12),.33*sin(i*pi/12)]),P=>{stock(P,red);ring(P.g,0,0,.335)}, {folds:[]}),-.826,.52,.076);
      tab(sheet(shape.rect(1.15,.094),P=>plank(P,ink,true,1)),1.045,2.46,-.17,0,.58);
      const linePts=[[-.035,0],[.035,0],[-1.21,2.68],[-1.271,2.68]];
      tab(sheet(linePts,P=>stock(P,'#734c35'),{thickness:.036,edgeWidth:.015}),2.31,.01,-.24);
      const lamp=tab(sheet(lampCut,lampPrint),1.84,.01,.19,0,.51);lamp.children[0].scale.setScalar(.45);
      H.ignite(cabin,hero?3.75:6.3+index*.34,1.32);
      H.ignite(lamp,hero?3.65:6.4+index*.34,3.3);
      if(hero)H.pool(x,2.15,z,3.7,4.8,5.5,(l,t,b)=>l.position.set(b.x+1.78,2.28,b.z+.61))
    }
  }else{
    for(const u of [-1.6,0,1.6])at(deck,sheet(shape.rect(.49,1.71),P=>plank(P,ivory,false,2)),u,.12,.85,0,-pi/2)
  }
  // A folded facing closes the bow between the two raised sides.
  const facing=at(deck,sheet(shape.rect(1.83,.655),P=>{
    plank(P,c,true,3);layer(P,g=>{box(g,-1,.34,2,.17,ivory);box(g,-1,.52,2,.12,ink)},.35)
  }),2.48,0,0,pi/2);
  facing.rotation.x=.775;
  const wake=[];
  if(hero)for(let j=0;j<7;j++){
    const s=j%2?1:-1,k=Math.floor(j/2);
    const m=at(boat,sheet(crest(1.83+(.38*k),.5+.14*(j%2)),breaker),j===6?2.24:-2.25-k*1.33,0,j===6?1.02:s*(1.1+.444*k),s*.34);
    wake.push(m)
  }
  const rise=hero ? .32 : H.delay(x,z);
  const h=H.place({node:root,x,z,yaw,scale,self:true,height:4.3},rise);
  if(hero){
    H.bloom(h,2.09,2.43,.23,2.97,3.65,.9);
    H.amber(x,z,3.73,.81,(o,b)=>o.position.set(b.x-.7,0,b.z+1.16));
  }
  let opened=0;
  root.userData.follow=p=>{
    opened=ease(0,.85,p);
    const a=(p-1)*pi/2;
    front.rotation.x=back.rotation.x=stern.rotation.x=prow.rotation.x=a;
    deck.position.set(0,1.026*cos(a)+.035,1.026*sin(a));
    facing.rotation.x=pi/2-.795*opened;
    for(const [joint,lag]of tabs){
      const v=ease(lag,.98,p);
      joint.rotation.x=(v-1)*pi/2;
      joint.children[0].userData.close?.(v)
    }
  };
  H.motion((t,b)=>{
    if(hero){h.group.position.x=b.x;h.group.position.z=b.z;h.group.rotation.y=b.yaw}
    boat.rotation.z=.018*sin(t*3.38+index)*opened;
    boat.rotation.x=.032*sin(2.66*t+index*5)*opened;
    boat.position.y=(.033+.028*cos(t*3.38+index))*opened;
    flag.rotation.y=-.17+.25*sin(t*6.51+index);
    wake.forEach((m,i)=>m.rotation.x=(-pi/2)+opened*(1.25+.24*sin(5*t+i*1.6))*(1-.58*ease(9.4,12,t)))
  })
}
export function fleet(H) {
  cutter(H,-16,8.1,0,1.14,'#d73622','home',0);
  [[-23.6,5.43,.44,.84,'#32848a','sail'],[-18.81,3.34,-.19,.62,'#e18b21','open'],[-12.74,13.9,-.45,.97,sea,'sail'],
   [-4.41,11.94,.24,.69,'#ca4d32','open'],[2.62,13.49,.31,.83,sea,'work'],[19.9,6.38,-.72,.66,sea,'open'],[24.7,3.71,-.2,1,red,'sail'],
   [-29,12.9,.56,.9,red,'work'],[14.1,15.4,.34,.82,red,'sail']].forEach((v,i)=>cutter(H,...v,i+1));
}
