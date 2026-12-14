// Gouache prints. All coordinates are in the local frame of the original card.
import { draw2 as D, rng } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
const navy='#102953', pearl='#fff5cf', brass='#ffbd37', coral='#ff362a', jade='#00cdba';
const dot=(g,c,x,y,r,h=r)=>{g.fillStyle=c;D.ell(g,x,y,r,h)};
const bar=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const tri=(g,c,...p)=>{g.fillStyle=c;D.poly(g,p)};
function buoy(g,x,y,r) {
  dot(g,navy,x,y,r*1.12);
  dot(g,pearl,x,y,r);
  g.lineWidth=r*.37; g.strokeStyle=coral;
  for(let i=0;i<4;i++){
    g.beginPath();g.arc(x,y,r*.8,i*1.571+.37,i*1.571+1.2);g.stroke();
  }
  dot(g,navy,x,y,r*.53);
}
export function harbourWall(P,w,h) {
  P.draw(g=>{
    for(let x=-w/2+.85;x<w/2-.4;x+=3.45){
      bar(g,navy,x-.07,.08,.14,h-.1);
      bar(g,'#98745e',x+.07,.08,.06,h-.12);
      buoy(g,x,.61,.4);
    }
    bar(g,'#498ba1',-w/2,.09,w,.07);
  });
}
export function facade(P,w,h,x,accent,sign) {
  P.draw(g=>{
    const r=rng(Math.round(w*904));
    for(let i=0;i<90;i++){
      bar(g,i%2?'#fff1b82b':'#13205a24',r()*w-w/2,r()*h,.025+r()*.065,.15+r()*.65);
    }
    // Carved wave frieze below the eaves
    bar(g,navy,-w/2,h-.73,w,.55);
    for(let u=-w/2+.18;u<w/2;u+=.39){
      dot(g,accent,u,h-.4,.19,.22);dot(g,navy,u,h-.32,.17);
      dot(g,brass,u,h-.39,.061);
    }
    bar(g,brass,-w/2,h-.76,w,.065);
    // A glazed port, hand-painted address plate and paired brass rails
    dot(g,brass,x,1.79,.292);dot(g,navy,x,1.79,.228);dot(g,'#6ee5ef',x,1.79,.155);
    bar(g,pearl,x-.145,1.78,.29,.037);
    for(const s of [-1,1]){
      bar(g,brass,x+s*.32-.03,.61,.06,.79);
      bar(g,pearl,x+s*.44-.03,.53,.06,1.37);
    }
    const y=2.91;
    if(!sign && x>0) buoy(g,x,y,.357);
    else if(!sign) {
      dot(g,brass,x,y,.384);dot(g,navy,x,y,.334);
      tri(g,pearl,[x-.23,y-.08],[x,y+.26],[x,y-.08]);
      tri(g,accent,[x+.03,y+.2],[x+.24,y-.08],[x+.03,y-.08]);
      bar(g,brass,x-.2,y-.18,.4,.069);
    }
    // Flower troughs and trailing leaves
    for(let u=-w/2+.49;u<w/2-.26;u+=.56){
      if(Math.abs(x-u)<.75)continue;
      bar(g,navy,u-.28,.49,.56,.34);bar(g,accent,u-.28,.71,.56,.1);
      for(let i=0;i<7;i++){
        const v=u+r()*.46-.23,b=.8+r()*.23;
        dot(g,i%2?'#116351':jade,v,b-.06,.075,.13);
        dot(g,[brass,coral,pearl,'#ff7096'][i%4],v,b+.07,.065+r()*.048);
      }
    }
  });
}
// A small secondary crease linked to the box's own opening fraction.
export function canopy(node,w,x,accent,opts) {
  const width=w-1.92,n=7,a=width/n;
  const pts=[[-width/2,0]];
  for(let i=0;i<n;i++) for(let j=0;j<6;j++)
    pts.push([-width/2+(i+j/6)*a,-.83-.13*Math.sin(j*Math.PI/6)]);
  pts.push([width/2,-.83],[width/2,0]);
  const shade=makeCard(pts,{...opts,folds:['top'],thickness:.05,edgeWidth:.035,paint:P=>{
    P.fill(pearl);
    P.draw(g=>{
      for(let i=0;i<n;i++){
        const u=-width/2+i*a;
        if(i%2===0)bar(g,accent,u,-1,a,1);
        bar(g,'#411d483f',u,-1,a*.16,1);
        dot(g,i%2?navy:pearl,u+a/2,-.82,.042);
      }
      bar(g,navy,-width/2,-.7,width,.06);
      bar(g,brass,-width/2,-.62,width,.052);
    });P.felt(.33);
  }});
  shade.scale.y=.79;
  shade.position.set(-Math.sign(x)*.79,2.98,.09);
  node.userData.parts.front.add(shade);
  const fold=node.userData.follow;
  node.userData.follow=p=>{fold(p);shade.rotation.x=-1.03*Math.min(1,Math.max(0,p))};
  node.userData.follow(1);
}
export function lanternPrint(P,L) {
  P.draw(g=>{
    for(const [x,y,c] of L){
      dot(g,'#991338',x,y,.409,.466);
      dot(g,c,x-.025,y+.01,.36,.439);
      dot(g,'#ff6921',x-.04,y,.276,.4);
      dot(g,'#ffb42a',x-.05,y,.164,.384);
      for(const s of [-1,1]){
        bar(g,navy,x-.225,y+s*.446-.054,.45,.108);
        bar(g,brass,x-.207,y+s*.418-.029,.414,.058);
        bar(g,'#ffdc68',x-.32,y+s*.258-.02,.64,.04);
      }
      tri(g,pearl,[x-.158,y],[x,y+.22],[x+.158,y],[x,y-.22]);
      dot(g,brass,x,y-.56,.078);
      bar(g,brass,x-.039,y-.81,.078,.21);
    }
  });
}
export function rig(mesh,span,H,seed,lights,end) {
  const opts={paper:H.paper,thickness:.038,edgeWidth:.032,pxPerUnit:40,seed};
  const n=Math.round(span/.77),a=span/n;
  const y=u=>4.65-.57*(1-4*u*u/(span*span));
  const line=[];
  for(const s of [1,-1])for(let j=0;j<=24;j++){
    const u=s*(j/24-.5)*span;line.push([u,y(u)+s*.036]);
  }
  mesh.add(makeCard(line,{...opts,folds:[],paint:P=>P.fill('#ebb472')}));
  for(const u of end?[-span/2,span/2]:[-span/2]){
    const finial=makeCard([[-.055,0],[.055,0],[.055,.6],[.11,.71],[0,.87],[-.11,.71],[-.055,.6]],{...opts,paint:P=>P.fill(brass)});
    finial.position.set(u,4,0); mesh.add(finial);
  }
  const flags=[];
  for(let i=0;i<n;i++){
    const x=(i+.5)*a-span/2,b=a*.399,h=.64+.16*Math.cos(seed+i*3);
    const colour=[coral,jade,brass,'#3176ea','#ff486d'][(i+seed)%5];
    const flag=makeCard(i%3 ? [[-b,0],[0,-h],[b,0]] : [[-b,0],[-b,-h],[0,-h*.64],[b,-h],[b,0]],
      {...opts,folds:['top'],paint:P=>{
        P.fill(colour);P.draw(g=>{
          bar(g,pearl,-b,-.14,b*2,.063);
          tri(g,'#38114640',[0,0],[b,0],[0,-h]);
          dot(g,pearl,0,-.265,.069);
        });P.felt(.38);
      }});
    flag.position.set(x,y(x),.039);
    flag.rotation.z=Math.atan(4.56*x/(span*span));
    mesh.add(flag);flags.push(flag);
  }
  const halos=lights.map(([x,y])=>{
    const s=glint(H.THREE,2.35);s.position.set(x,y,.13);mesh.add(s);return s;
  });
  return (t,on)=>{
    flags.forEach((f,i)=>{f.rotation.x=(-.25-.21*Math.sin(t*3.6+i*.94+seed))*Math.min(1,Math.max(0,1+mesh.parent.rotation.x/1.56))});
    for(const s of halos)s.material.opacity=on*.43;
  };
}
let bloom;
export function glint(T,size) {
  if(!bloom){
    const c=document.createElement('canvas');c.width=c.height=96;
    const g=c.getContext('2d'),a=g.createRadialGradient(48,48,0,48,48,48);
    for(const [t,v] of [[0,1],[.24,.58],[.54,.16],[1,0]])a.addColorStop(t,'rgba(255,255,255,'+v+')');
    g.fillStyle=a;g.fillRect(0,0,96,96);bloom=new T.CanvasTexture(c);
  }
  const s=new T.Sprite(new T.SpriteMaterial({map:bloom,color:'#ff9626',transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));
  s.scale.set(size,size,1);return s;
}

// Overprint the existing die cuts without changing their silhouette or spring size.
export function boatPrint(P,kind) {
  P.draw(g=>{
    const trawler=kind==='trawler',sail=kind==='sail';
    const w=trawler?2.42:sail?1.94:1.37;
    bar(g,navy,-w,.02,2*w,.166);
    bar(g,brass,-w,.19,2*w,.065);
    for(let i=-2;i<=2;i++){
      const x=i*w*.298,y=(trawler?.62:.45)+x*.045;
      dot(g,pearl,x,y,.107);dot(g,navy,x,y,.074);
    }
    if(trawler){
      buoy(g,-1.31,.61,.33);
      for(let i=0;i<5;i++){
        dot(g,i%2?brass:coral,-1.32+i*.23,1.57+i*.123,.103);
      }
      for(let i=0;i<3;i++)bar(g,i===1?coral:pearl,.89,2.95+.16*i,.122,.16);
      bar(g,brass,.06,2.02,1.49,.068);
      bar(g,navy,.11,1.36,1.34,.087);
      for(const x of [.25,.88])bar(g,pearl,x+.183,1.48,.044,.4);
    } else if(sail){
      for(let i=0;i<3;i++)bar(g,i===1?brass:coral,.08,1.25+i*.32,1.9,.205);
      for(let i=0;i<2;i++)bar(g,jade,-1.54,1.43+i*.37,1.47,.25);
      dot(g,navy,.531,2.72,.298);
      tri(g,pearl,[.53,2.97],[.58,2.77],[.77,2.72],[.58,2.67],[.53,2.47],[.48,2.67],[.29,2.72],[.48,2.77]);
    } else {
      buoy(g,-.63,.442,.215);
      bar(g,coral,-.31,1.249,.52,.103);
      dot(g,navy,.027,1.497,.031);
    }
  });
}

export function moorings(P,w) {
  P.draw(g=>{
    bar(g,navy,-w/2,.17,w,.26);
    for(let x=-w/2;x<w/2;x+=.58){
      tri(g,'#efb652',[x,.17],[x+.26,.17],[x+.44,.43],[x+.18,.43]);
    }
    for(let x=-w/2+1.5+(w>25?8:0);x<w/2-.8;x+=4.6){
      for(const [ink,width] of [['#472f39',.146],['#ffcd76',.085]]){
        g.lineWidth=width;g.strokeStyle=ink;
        g.beginPath();g.moveTo(x,.59);g.quadraticCurveTo(x+.64,1.42,x+.69,.89);
        for(let j=0;j<90;j++){
          const a=j*.216,b=.48-j*.0044;
          g.lineTo(x+1.17-b*Math.cos(a),.89+b*Math.sin(a)*.83);
        }
        g.stroke();
      }
    }
  });
}
