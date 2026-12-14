import { barrel, net, coiled } from './jetty-detail.js';
import { boxFold, platform } from 'papercraft/lib/paperkit-3d.js';
import { ink, ivory, red, yellow, sea, rad, shape, shade, oval, box, line, poly, ring, stock, plank, layer, lampPrint, lampCut } from './paper.js';
const colors=['#b74033','#e0a039','#ebd9b4','#377784','#953634','#ed8051'];
const roofs=['#324457','#396370','#9d3e33','#404f61','#456877','#2d4351'];
const {cos,sin}=Math;
function fenestration(P,windows) {
  const panes=g=>{for(const [x,y,w,h] of windows) {
    for(const i of [-1,1])for(const j of [-1,1])box(g,x+w*i*.218-w*.185,y+h*j*.218-h*.187,w*.37,h*.374,null,.014)
  }};
  layer(P,g=>{for(const [x,y,w,h] of windows){
    box(g,x-w*.6,y-h*.57,w*1.2,h*1.15,ivory,.04);
    box(g,x-w*.51,y-h*.51,w*1.02,h*1.02,ink,.02);
    box(g,x-w*.66,y-h*.63,w*1.32,.12,'#ffe4ab',.015);
  }},.65);
  P.draw(g=>{g.fillStyle='#466477';panes(g)});
  P.glow(panes)
}
function door(P,x,h,w,c,carve) {
  layer(P,g=>{
    box(g,x-w*.6,-.04,1.2*w,h+.14,ivory,.04);box(g,x-w*.5,0,w,h,ink);
    for(let i=0;i<5;i++)box(g,x-w*.48+w*.194*i,0,.168*w,h-.07,shade(c,.035*i));
    box(g,x-w*.49,.17,w*.98,.12,c);box(g,x-w*.49,h-.35,w*.98,.14,c);
    if(carve)for(let s of [-1,1])line(g,[[x-w*.41*s,.31],[x+w*.41*s,h-.4]],'#f3d5a1',.09);
    else {oval(g,x,h*.7,.255,.255,ivory);oval(g,x,h*.7,.183,.183,ink)}
    oval(g,x+w*.33,h*.39,.078,.078,yellow);
    box(g,x-w*.66,h+.11,w*1.32,.11,'#614337');
  },.66)
}
function fish(g,x,y,s,c) {
  oval(g,x,y,s*.55,s*.25,c);poly(g,[[x-s*.28,y],[x-s*.82,y+s*.28],[x-s*.8,y-s*.27]],c);
  oval(g,x+.32*s,y+.055*s,.06*s,.06*s,ink);line(g,[[x-.12*s,y+.14*s],[x-.04*s,y],[x-.11*s,y-.1*s]],'#a36237',.045)
}
function home(H,x,z,wide,deep,wallH,roofH,yaw,palette,id,lightAt,far=false) {
  const paper=H.paper,tone=colors[palette],roof=roofs[palette];
  const wall=(gable)=>(P)=>{
    const {x0,x1,w,h}=P.box,x=x0+w/2;
    plank(P,tone,(id%3===2),id%3===2?9:Math.floor(w*2.6));
    layer(P,g=>{
      box(g,x0,0,w,.24,'#504043');box(g,x0,.23,w,.09,'#f7cc91');
      for(let k of [x0,x1-.15])box(g,k,0,.15,wallH,'#f9e6bb');
      if(gable){
        line(g,[[x0,wallH-.02],[x,h-.06],[x1,wallH-.02]],ivory,.25);
        box(g,x0,wallH-.15,w,.13,'#ffe0ae');
      }else box(g,x0,wallH-.21,w,.19,ink);
    });
    if(gable){
      const s=id%4;
      if(s===0||s===1){door(P,x,wallH*.78,w*.49,s===0?'#884436':sea,true)}
      else{fenestration(P,[-1,1].map(k=>[x+w*k*.22,wallH*.54,w*.244,wallH*.39]))}
      if(id%2===0)layer(P,g=>{
        oval(g,x,wallH+.51,.49,.47,ink);oval(g,x,wallH+.51,.39,.37,ivory);oval(g,x,wallH+.51,.28,.27,sea)
      });else layer(P,g=>fish(g,x,wallH+.49,w*.24,ivory));
    } else {
      const side=id%2===1?1:-1;
      if(w>3.65){
        door(P,x+w*.304*side,wallH*.75,Math.min(1.23,w*.24),palette===2?red:sea,false);
        fenestration(P,[-.023,-.302].map(k=>[x+w*k*side,wallH*.53,Math.min(.94,w*.196),wallH*.39]))
      }else fenestration(P,[-1,1].map(k=>[x+w*k*.23,wallH*.53,w*.24,wallH*.42]));
    }
  };
  function slate(P) {
    const {x0,x1,y0,y1,w,h}=P.box;
    stock(P,shade(roof,-.33));
    const step=w/Math.round(w/.61),dy=h/6,front=y0<-.02;
    for(let j=0;j<3;j++)layer(P,g=>{
      if(!front)g.transform(1,0,0,-1,0,y1);
      for(let row=0;row<2;row++){
        let rr=j*2+row,b=(front?y0:0)+rr*dy;
        for(let i=-1;i<=w/step;i++){
          let x=x0+step*(i+row*.5);
          box(g,x+.013,b,step-.024,dy+.11,shade(roof,P.r()*.21-.1),[0,0,.095,.095]);
          if(P.r()<.22)box(g,x+.08,b+.095,step*.44,.036,'#c8d2b27a');
        }
      }
    },.39);
    layer(P,g=>{box(g,x0,front?y1-.18:y0,w,.18,shade(roof,.24));for(const a of [x0,x1-.13])box(g,a,y0,.13,h,'#f5dab0')},.54)
  }
  const building=boxFold({w:wide,d:deep,wallH,roofH,overhang:.23,paper,seed:2301+17*id,paints:{front:wall(false),gable:wall(true),roof:slate},print:{pxPerUnit:far?22:43,effects:far?0:1}});
  const a=yaw*rad,xf=x+sin(a)*deep*.5,zf=z+cos(a)*deep*.5;
  H.place({node:building,x:xf,z:zf,yaw:a,level:true,height:wallH+roofH},H.delay(x,zf));
  H.ignite(building,lightAt,1.84);
  if(id%4!==3){
    let chimney=H.popup([[-.34,0],[.34,0],[.34,.99],[.42,.99],[.42,1.22],[-.42,1.22],[-.42,.99],[-.34,.99]],P=>{
      stock(P,'#ad5b43');layer(P,g=>{for(let k=0;k<4;k++)box(g,-.34,k*.25,.69,.04,'#e2b282');
        box(g,-.42,.98,.84,.26,ink);box(g,-.42,1.12,.84,.06,'#768080')})
    },{parent:building.userData.ridge,x:wide*(id%2?.28:-.28),z:0,cross:true,yaw:.6,scale:.82+.11*(id%3),edge:.04});
    H.time(chimney,H.delay(x,zf)+.32)
  }
}
function jetty(H,x,z,w,d,id,when) {
  const h=.78+.09*(id%3),t=.31;
  const span=w/Math.ceil(w/2.1);
  let pts=[[-w/2,0]];
  for(let i=0;i<Math.ceil(w/2.1);i++){
    const b=-w/2+span*i;
    pts.push([b+t,0],[b+t,h-.27],[b+span-t,h-.27],[b+span-t,0])
  }
  pts.push([w/2,0],[w/2,h],[-w/2,h]);
  const posts=P=>{plank(P,'#754e3c',false,Math.ceil(w/.32));const {y1}=P.box;
    layer(P,g=>{box(g,-w/2,y1-.23,w,.23,'#ba8151');for(let a=-w/2+.2;a<=w/2;a+=span)oval(g,a,y1-.115,.055,.055,ink)})};
  const deck=P=>{
    plank(P,id%2?'#ae7550':'#c29060',true,Math.round(d/.43));
    layer(P,g=>{for(let side of [-1,1]){
      for(let k=.22;k<d;k+=.43)oval(g,side*(w*.5-.27),k,.041,.041,ink);
      box(g,side*(w*.5-.08)-.07,0,.14,d,'#75452e');
    }},.32);
    if(id%3!==0)layer(P,g=>coiled(g,0,.94,.83),.3)
  };
  const pier=platform({w,d,h,paper:H.paper,seed:id*15+660,facePts:pts,supportPts:pts.map(([x,y])=>[x,y-h]),paints:{face:posts,deck,support:posts},print:{pxPerUnit:42}});
  const up=H.delay(x,z);
  H.place({node:pier,x,z,height:h,level:true},up);
  const parent=pier.userData.deck;
  const on=(pts,paint,u,v,opts={})=>H.time(H.popup(pts,paint,{parent,x:u,z:v,edge:.045,...opts}),up+.29-v*.025);
  const side=[-1,-1,-1,1,1,1,1,1,-1,1][id],dx=side*(w/2-.51);
  on(shape.rect(.47,1.01),P=>{plank(P,'#a76237',false,3);layer(P,g=>{box(g,-.3,.6,.6,.32,ivory);box(g,-.3,.84,.6,.15,red)})},-dx,-.34,{cross:true,yaw:-.58});
  const lamp=on(lampCut,lampPrint,dx,-.44,{cross:true,yaw:(id%2?-.57:.53),scale:.94-.06*(id%3),res:1.4});
  H.ignite(lamp.group,when,2.35);
  H.pool(x+dx,h+2.1,z-.45,when,6.8,6.2);
  H.bloom(lamp,0,2.47*(.94-.06*(id%3)),0,3.75,when,.64);
  H.amber(x+dx,z+.18,when,.86);
  if(w<2.5)return;
  const cases=[1,0,1,1,0,1,0,0,1,0][id];
  if([1,4,6,9].includes(id))net(on,0,-2.64,.92);
  if([2,3,4,5,6,8,9].includes(id))barrel(on,(id%2?.13:-.18),-1.55,.84+.11*(id%3));
  for(let k=0;k<cases;k++){
    on(shape.rect(1.45,1.12),P=>{
      plank(P,k%2?'#895130':'#c28545',true,4);
      layer(P,g=>{for(const u of [-.69,.54])box(g,u,0,.15,1.12,'#e7b375');
        box(g,-.75,.94,1.5,.16,'#ffd39a');fish(g,.055,.55,.6,ivory)})
    },-side*(w*.5-.95),-1.45-1.1*k,{yaw:.14-.29*k,scale:1-.1*k})
  }
  if(id%2===0&&id!==4&&id!==6)on(shape.rect(1.22,1.38),P=>{plank(P,sea,false,4);layer(P,g=>ring(g,0,.75,.545))},dx,-2.1,{yaw:-.21})
}
export function village(H) {
  const homes=[
    [-28,-3.4,5.2,4.3,3.9,2.2,-63,1],[-22.5,-4.2,4.3,4.6,4,2.5,18,0],
    [-17,-5.75,5,4.4,3,2.45,-68,3],[-11.26,-5.45,5.45,4.4,3.5,2.32,-65,0],
    [-5.37,-6.27,4.9,4.3,3.15,2.5,63,1],[.65,-6.6,5.3,4.45,4.15,2.22,-72,0],
    [6.4,-5.23,4.43,4.3,3.35,2,-16,3],[10.65,-5.76,3.08,3.3,2.65,1.74,-57,5],
    [20.34,-3.3,4.42,3.6,3.08,2.23,-55,2],[26.36,-6.45,5.2,4.77,3.9,2.55,-77,0],
    [-25.5,-11,4.3,4,4.1,2.5,16,4],[-20,-11.3,4.5,4.8,3.75,2.32,61,2],
    [-13.7,-12.1,5.1,4.45,4.42,2.19,-12,1],[-7.5,-12.2,4.4,4.8,4.3,2.5,-78,4],
    [-1.1,-13.3,4.3,4.7,4.6,2.45,23,2],[4.9,-12.2,4.5,4.6,3.3,2.5,57,5],
    [13.64,-11.6,4.1,4.12,3,2.47,-18,0],[19.76,-11,4.8,4.2,3.36,2,-65,1],
    [25,-13.6,3.89,4.03,3.8,2.2,-11,3]
  ];
  homes.forEach((p,id)=>home(H,...p,id,4.95+.145*(p[0]+13)+(id%4)*.19,id>9));
  [[-25,1.1,4,5.8],[-19,1.1,3.33,4.5],[-13.4,1,4.84,4.28],[-8.78,1.83,3.55,5.5],[-3.38,.03,4.8,4.75],[1.94,1.18,3.63,5.33],[6.72,.86,3.38,4.31],[10.73,1.57,2.37,4.27],[19.48,2.25,4.55,4.1],[25,-.45,3.6,4.44]].forEach((v,i)=>jetty(H,...v,i,4.28+Math.max(0,v[0]+12)*.167));
}
