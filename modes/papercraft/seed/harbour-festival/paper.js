// Workshops share a stock, a compass rose and a single clock. Distances are in page units.
import * as P from 'papercraft/lib/paperkit-2d.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';
import { smootherstep } from 'papercraft/lib/paper-motion.js';

export const D = P.draw2, S = P.shade, ease = smootherstep, PI = Math.PI;
export const navy = '#203553', brass = '#e6a546', pearl = '#fff1cd', red = '#c94233';
export const rect = (x,y,w,h) => [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
export const rose = (x,y,r) => Array.from({length:16}, (_,i) => {
  const a = i*PI/8, l = r * (i%2 ? .32 : i%4 ? .73 : 1);
  return [x + l*Math.cos(a), y + l*Math.sin(a)];
});
export const arc = (x,y,w,h,n=24) => Array.from({length:n}, (_,i) =>
  [x+w*Math.cos(i*2*PI/n), y+h*Math.sin(i*2*PI/n)]);
export function line(g, pts, c, width) {
  g.strokeStyle = c; g.lineWidth = width; g.beginPath();
  for (const [x,y] of pts) g.lineTo(x,y);
  g.stroke();
}
// Follow-through of a released catch. All leaves keep their lengths throughout.
export function release(t, at, duration) {
  const u = (t-at)/duration;
  return ease(0,.78,u) + .058*ease(.42,.8,u)*(1-ease(.8,1.14,u))
    - .012*ease(.92,1.18,u)*(1-ease(1.18,1.45,u));
}

export function workshop(H, C, preset) {
  const T = H.THREE, actions = [], keyOnly = H.flags.DIAG === 'key';
  let seed = 2170;
  const group = (parent,x=0,y=0,z=0) => put(parent,new T.Group(),x,y,z);
  function put(parent, m, x=0,y=0,z=0) {
    m.position.set(x,y,z);
    if (parent) parent.add(m);
    return m;
  }
  function card(pts, paint, opts={}) {
    return makeCard(pts, {
      paper:H.paper, thickness:.048, edgeWidth:.038, seed:++seed,
      pxPerUnit:58, back:false, folds:[], contact:null, glow:0,
      glowColor:'#ffae48', paint:typeof paint === 'string' ? p=>{
        p.gradient(S(paint,-.09),S(paint,.08),.4); p.felt(.34);
      } : paint, ...opts
    });
  }
  const cut = (name,w,h,fn,opts) => card(...P.drawnPiece(fn,{w,h,name,layer:{depth:.45}}),opts);
  // Light in the same space as the wick. No screen planes or lens sprites.
  let haloMap;
  function spill(parent,x,y,z,w,h,color='#ff9f38') {
    if (!haloMap) {
      const c = document.createElement('canvas'); c.width=c.height=128;
      const g=c.getContext('2d'), grad=g.createRadialGradient(64,64,0,64,64,64);
      for (const [p,a] of [[0,1],[.16,.69],[.38,.29],[.68,.064],[1,0]])
        grad.addColorStop(p,'rgba(255,255,255,'+a+')');
      g.fillStyle=grad;g.fillRect(0,0,128,128);
      haloMap = new T.CanvasTexture(c);
    }
    const mat=new T.MeshBasicMaterial({map:haloMap,color,transparent:true,opacity:0,
      side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
    const patch=put(parent,new T.Mesh(new T.PlaneGeometry(w,h),mat),x,y,z);
    return patch;
  }
  function tick(t) {
    const dark = keyOnly ? 0 : preset ? +!['day','golden'].includes(preset) : ease(4,9.6,t);
    for (const fn of actions) fn(t, dark);
  }
  const lit=(t,start,delay=.26) => keyOnly ? 0 : preset ? +!['day','golden'].includes(preset) : ease(start,start+delay,t);
  return {H,C,T,card,cut,put,group,spill,lit,tick,animate:fn=>actions.push(fn)};
}
