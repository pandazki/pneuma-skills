// A gull sits on the post's card until it takes off. The inner wing
// rotates at the shoulder and the black-tipped pinion trails that stroke.
import {D, line, PI, ease, navy, brass, pearl} from './paper.js';

export function gull(W,post,height,at,index,dir) {
  const {group,put,card,cut,animate}=W;
  const track=group(post.pivot),seat=group(track,0,height,.08),body=group(seat,0,.03,0);
  const side=cut('herring gull',2.22,1.02,(g,ink)=>{
    g.fillStyle=ink('#b87638');
    for(const x of [-.17,.11])D.rect(g,x-.032,0,.065,.35);
    g.fillStyle=ink(pearl);
    D.poly(g,[[-1,.57],[-.34,.46],[-.35,.28],[-.94,.34]]);
    D.ell(g,-.045,.423,.675,.272);
    D.ell(g,.51,.62,.269,.251);
    g.fillStyle=ink(brass);D.poly(g,[[.697,.697],[1.027,.565],[.71,.526]]);
    g.fillStyle=ink(navy,'print');D.ell(g,.553,.697,.047,.049);
  },{edgeWidth:.022,thickness:.082,pxPerUnit:56});
  side.rotation.y=-PI/2;
  put(body,side);
  const wings=[];
  for(let s of [-1,1]){
    const root=group(body,s*.068,.56,.12);
    const elbow=group(root,.957,0,.041);
    const primary=put(root,card([[0,-.347],[.632,-.39],[1.02,-.182],[1.035,.28],[.421,.239],[0,.151]],p=>{
      p.gradient('#9db1c4','#fff7dc');
      p.draw(g=>line(g,[[.02,.066],[.6,.141],[1.03,.18]],pearl,.105));
    },{thickness:.04,edgeWidth:.022}));
    const tip=put(elbow,card([[-.03,-.18],[.31,-.466],[.43,-.365],[.517,-.579],[.62,-.447],
      [.764,-.668],[1.046,-.736],[.881,-.36],[.48,.043],[0,.253]],p=>{
      p.fill('#faf2d9');p.layer(g=>D.poly(g,[[.36,-.53],[1.1,-.9],[1,.03],[.55,.05],[.677,-.299]]),navy,{depth:.3});
      p.draw(g=>{g.fillStyle=pearl;D.ell(g,.837,-.484,.071,.041,-.69);});
    },{thickness:.039,edgeWidth:.024}));
    wings.push({root,elbow,s,primary,tip});
  }
  const base=height;
  animate(t=>{
    const up=ease(.2,.96,post.p),u=Math.max(0,t-at)*up, open=ease(0,.44,u);
    track.rotation.y=-post.group.rotation.y*up;
    const beat=u*10.8+.31*index;
    // Integral of the launch acceleration, then continuous forward flight.
    const run=u<.6?u*u/.12:10*u-3;
    const rise=3.42*ease(0,.85,u)+.87*u+.51*Math.sin(2.35*u)*open;
    const veer=index===1 ? -.105*run-.71*open : run*.146+1.32*open;
    seat.position.set(dir*run*.88,base+rise,.082+veer);
    body.rotation.y=(1-up)*PI/2+up*dir*(.97+.14*Math.sin(index+3*t)+.09*open);
    body.rotation.x=-.36*Math.sin(PI*ease(0,1,u));
    body.rotation.z=.16*Math.sin(2*u)*open;
    wings.forEach(({root,elbow,s,primary,tip})=>{
      root.rotation.order='YZX';
      root.rotation.y=(s>0?0:PI)+s*(1.43*up+.5*PI*(1-up))*(1-open);
      root.rotation.z=-.126+( .29+.644*Math.sin(beat))*open;
      elbow.rotation.z=-.077+(-.37+.39*Math.sin(beat-.92))*open;
      elbow.rotation.y=s*2.97*(1-open);
      primary.rotation.x=tip.rotation.x=-PI/2*up;
    });
  });
}
