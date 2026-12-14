// Ink recipes shared by all the cut sheets. Coordinates are in the card plane, y up.
import { shade, rng, mix, shape } from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
export {shade,rng,mix,shape};
export const ink='#233749', ivory='#fff0ce', red='#c53e31', yellow='#f1ac37', sea='#226575', brass='#d68b39';
export const pi=Math.PI, rad=pi/180, clamp=x=>Math.max(0,Math.min(1,x)), lerp=(a,b,k)=>a+(b-a)*k;
export function ease(a,b,t) {const q=clamp((t-a)/(b-a)); return q*q*(3-2*q)}
export function poly(g,pts,c) {g.beginPath(); for(let j=0;j<pts.length;j++)j?g.lineTo(...pts[j]):g.moveTo(...pts[j]);g.closePath();if(c)g.fillStyle=c;g.fill()}
export function oval(g,x,y,rx,ry,c,angle=0) {g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*pi);if(c)g.fillStyle=c;g.fill()}
export function box(g,x,y,w,h,c,r=0) {if(c)g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else {g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}}
export function line(g,pts,c,w) {g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
export function layer(P,fn,d=.58) {P.layer(fn,ink,{depth:d,shade:.77,lip:1.05,shadow:.95})}
export function stock(P,c) {
  P.gradient(shade(c,-.095),shade(c,.09),-.45);
  const {x0,y0,w,h}=P.box,r=P.r;
  P.draw(g=>{for(let i=0;i<w*h*3;i++)oval(g,x0+w*r(),y0+h*r(),.016+.042*r(),.01+.013*r(),r()<.5?'#fff4d94d':'#271f3128',r()*3)});
}
export function plank(P,c,across=true,n=6) {
  const {x0,y0,w,h}=P.box;
  stock(P,shade(c,-.36));
  layer(P,g=>{
    if(!across)g.transform(0,1,1,0,0,0);
    const [x,y,l,d]=across?[x0,y0,w,h/n]:[y0,x0,h,w/n];
    for(let i=0;i<n;i++) {
      const v=y+i*d, k=shade(c,(P.r()-.5)*.18);
      box(g,x-.05,v+.015,l+.1,d-.022,k);
      for(let j=0;j<3;j++) {
        const a=x+P.r()*.78*l, b=v+d*(.2+.6*P.r());
        line(g,[[a,b],[a+.13*l,b+.024],[a+.24*l,b]],j===0?'#fff3cf4a':'#4e262733',.016+P.r()*.024)
      }
      if(P.r()>.56)oval(g,x+l*P.r(),v+d*.6,.1,.036,'#5b322547');
    }
  },.38)
}
export function ring(g,x,y,r,c=red){
  oval(g,x,y,r,r,ivory);for(let i=0;i<4;i++){g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.arc(x,y,r,i*pi/2-.49,i*pi/2+.49);g.fill()}
  oval(g,x,y,.53*r,.53*r,ink)
}
export function lampPrint(P) {
  plank(P,'#784432',false,3);
  layer(P,g=>{
    box(g,-.28,0,.56,.34,ink,.04);box(g,-.24,.35,.48,.09,brass);
    box(g,-.235,1.47,.47,.35,ink,.06);box(g,-.34,1.74,.68,.16,brass,.04);
    box(g,-.56,1.9,1.12,1.18,ink,.09);
    poly(g,[[-.69,3.05],[-.27,3.46],[.27,3.46],[.69,3.05]],red);
    box(g,-.64,2.96,1.28,.14,ink);box(g,-.18,3.45,.36,.24,yellow,.08);
  });
  const glass=g=>{for(const x of [-.405,.045])box(g,x,2.055,.36,.75,null,.055)};
  layer(P,g=>{g.fillStyle='#b07435';glass(g);box(g,-.45,1.94,.9,.065,yellow);
    line(g,[[-.48,3.15],[0,3.16]],'#ff9261',.065);oval(g,0,.19,.06,.06,ivory)});
  P.glow(glass)
}
export const lampCut=[[-.28,0],[.28,0],[.28,.45],[.16,.45],[.16,1.45],[.24,1.45],[.24,1.74],[.52,1.93],[.56,2.95],[.7,2.95],[.7,3.08],[.23,3.49],[.15,3.49],[.15,3.69],[-.15,3.69],[-.15,3.49],[-.23,3.49],[-.7,3.08],[-.7,2.95],[-.56,2.95],[-.52,1.93],[-.24,1.74],[-.24,1.45],[-.16,1.45],[-.16,.45],[-.28,.45]];
let serial=333;
export function cut(H,pts,paint,opts={}) {
  return makeCard(pts,{paint,paper:H.paper,thickness:.065,edgeWidth:.047,seed:serial++*11,pxPerUnit:57,back:'mirror',glow:0,glowColor:'#ffaf40',...opts})
}
export function at(parent,obj,x=0,y=0,z=0,ry=0,rx=0) {
  obj.position.set(x,y,z);obj.rotation.order='YXZ';obj.rotation.set(rx,ry,0);parent.add(obj);return obj
}
export function stamp(H,pts,paint,opts={}) {
  const materials=H.printed(pts,paint,opts);
  return settings=>H.popup(pts,paint,{materials,...settings})
}
