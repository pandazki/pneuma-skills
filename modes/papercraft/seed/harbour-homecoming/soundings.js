import { poly, oval, ivory, layer, stock } from './paper.js';
const {sin,cos,exp}=Math;
export const coast=x=>-3.8+1.1*sin(x*.54)+.64*cos(x*.93)+.34*cos(x*2.2)+5.25*exp(-(((x-15.5)/5.3)**2))+3*exp(-(((x+23)/5.2)**2));
export function fjord(H) {
  H.printGround(({g,W,H:h,ppu,X,Z,rnd:r,washes,torn,line})=>{
    washes(['#32799b','#347e97','#80c1c4','#9ecdc3'],{scales:[[100,95,270,.37],[220,25,85,.17]]});
    const shore=(shift,k=0)=>Array.from({length:421},(_,i)=>{const x=-63+i*.3;return [x,coast(x)+shift+k*(sin(.79*x+shift)+.7*sin(x*.5))]});
    const above=(pts,c,edge)=>torn([[-63,-100],...pts,[63,-100]],c,edge);
    above(shore(7,.93),'#80c9c344','#adddd559');
    above(shore(3.6,.54),'#83d8c350','#b4ebe456');
    above(shore(1.8,.36),'#99d5ca78','#daf1d697');
    g.save();g.translate(X(0),Z(0));g.scale(ppu,ppu);
    for(let i=0;i<1750;i++){
      const x=r()*90-45,y=r()*38-9,w=.18+r()**2*2.3,a=.024+.095*r(),v=r()*.25-.13;
      const glint=sin(x*.31-y*.43)>.64 && r()>.6;
      const c=glint?'#ffdfa4b3':r()<.49?'#dcf3e3a6':'#20527359';
      poly(g,[[x-w*.55,y+v],[x-w*.08,y-a],[x+w*.54,y-v],[x+w*.16,y+a]],c);
      if(w>1&&i%3===0)oval(g,x+w*.24,y+.19,w*.19,.04,c,-v);
    }
    g.restore();
    above(shore(.52,.09),'#f6e4ba','#fff4cd');
    above(shore(.18,.05),'#5f7671','#59646a');
    above(shore(-.32,.1),'#bcad8a','#d7c99e');
    above(shore(-1.15,.21),'#929b74','#c6c48a');
    above(shore(-5.2,.42),'#719180','#a4b389');
    const path=Array.from({length:255},(_,i)=>{let x=i*.32-40;return [x,-8.6-1.5*cos(x*.35)+5.7*exp(-(((x-15)/5)**2))]});
    line(path,2.22,'#837358');line(path,2.02,'#dbc397');
    g.save();g.translate(X(0),Z(0));g.scale(ppu,ppu);
    for(let i=0;i<3100;i++){
      const x=r()*80-40,z=coast(x)-r()**2*30;
      oval(g,x,z,.025+r()*.22,.04+r()*.06,r()<.5?'#fff1d181':'#25385855',r()*2)
    }
    g.restore()
  },{ppu:32,seed:429})
}
export function breaker(P) {
  stock(P,'#38899b');
  const {x0,x1,w,h}=P.box;
  layer(P,g=>{
    poly(g,[[x0,.15*h],[x0,h],[x1,h],[x1,.08*h],[x0+.8*w,.27*h],[x0+.61*w,.15*h],[x0+w*.39,h*.56],[x0+w*.28,h*.26]],'#86cfc7')
  });
  layer(P,g=>{poly(g,[[x0,h*.49],[x0,h*1.1],[x1,h*1.1],[x1,h*.38],[x0+.74*w,h*.5],[x0+.55*w,h*.35],[x0+.4*w,h*.78],[x0+w*.3,h*.47]],'#ffefcf');
    oval(g,x0+w*.42,.19*h,w*.13,.055,'#9ae6db');oval(g,x0+w*.6,.18*h,.055,.045,ivory)
  },.38);
}
export function crest(w,h,f=.39) {return [[-w*.5,0],[w*.5,0],[w*.36,h*.24],[w*.23,h*.62],[w*.16,h*.63],[w*.09,h*.49],[w*.035,h*.55],[(f-.5)*w,h],[(f-.57)*w,h*.97],[-w*.32,h*.44],[-w*.43,h*.25]]}
