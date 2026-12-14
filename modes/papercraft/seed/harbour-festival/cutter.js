// The mail cutter. Each sail is a continuous illustration cut at the actual
// mountain and valley folds. The luff stays pinned to the spar.
import {D, S, rect, rose, arc, line, release, ease, navy, brass, pearl, red, PI} from './paper.js';

export function cutter(W,phase) {
  const {group, put, cut, card, animate, lit, spill} = W;
  const cradle=group(null), boat=group(cradle);
  cradle.name='North Star • folding cutter';
  const green='#166264', dark='#153b4f', gold='#e3a04c';
  const hull=[[-2.89,1.39],[-1.15,1.19],[.75,1.16],[2.18,1.31],[3.12,1.65],
    [2.58,.5],[2.12,.1],[1.62,0],[-1.95,0],[-2.53,.55]];
  function hullPrint(p) {
    p.gradient(dark,green); p.felt(.42);
    const gunwale=hull.slice(0,5);
    p.layer(g=>line(g,gunwale,pearl,.46),pearl,{depth:.65});
    p.draw(g=>{
      line(g,gunwale.map(([a,b])=>[a,b-.31]),gold,.07);
      line(g,[[-2.7,.19],[1.75,.19],[2.25,.34],[2.85,.9]],red,.19);
      for(let i=-2;i<=2;i++) {
        const q=i*.87;
        g.fillStyle=gold; D.ell(g,q,.62,.158,.158);
        g.fillStyle=navy; D.ell(g,q,.62,.115,.115);
      }
    });
    p.glow(g=>{for(let i=-2;i<=2;i++) D.ell(g,i*.87,.62,.095,.095)});
  }
  // A parallel fold. The far bulwark counter-rotates with the deck.
  const gun=put(boat,card(hull,hullPrint,{thickness:.075,back:'mirror'}));
  const deck=group(boat,0,1.12,-.04);
  put(deck,card(rect(-2.52,0,5.18,1.04),p=>{
    p.fill('#aa754e');
    p.draw(g=>{ for(let i=-7;i<=7;i++) line(g,[[i*.34,0],[i*.34,1.04]],'#785031',.048); });
  },{folds:['bottom','top']}));
  const far=group(deck,0,1.04,-.04);
  const inner=put(far,card(hull,hullPrint),0,-1.12);
  const rig=group(deck,-.42,.5,.04);
  put(rig,card([[-.13,0],[.13,0],[.069,7.64],[-.069,7.64]],p=>{
    p.gradient('#653a29','#af6940');
    p.draw(g=>{
      for (let y of [.23,.38,5.63,6.96,7.18,7.52]) {g.fillStyle=pearl;g.fillRect(-.2,y,.4,.075);}
      g.fillStyle=brass;g.fillRect(-.12,0,.05,7.7);
    });
  },{edgeWidth:.024,thickness:.085}));
  const streamer=group(rig,0,7.53,.06);
  put(streamer,card([[0,.01],[-.7,.08],[-1.31,-.09],[-2,.04],[-1.61,-.33],[-1.99,-.64],[-1.36,-.69],[-.7,-.54],[0,-.59]],p=>{
    p.gradient('#ae2723','#f35536');
    p.layer(g=>D.poly(g,rose(-.58,-.24,.254)),pearl,{depth:.28});
    p.draw(g=>line(g,[[-1.9,-.57],[-1.34,-.61],[-.7,-.46],[0,-.51]],brass,.06));
  },{thickness:.032}));
  put(rig,card(rose(0,7.66,.244),brass),0,0,.1);

  // The same star that the villagers open on the quay, inlaid across six creases.
  const emblem=[1.77,2.85], leaves=[];
  function sailPrint(main,i,L,R,base,top) {
    const [cx,cy]=emblem;
    return p=>{
      const cloth=main ? (i%2?'#f9ebcc':'#f0d4ae') : (i%2?'#c13f30':'#dc5334');
      p.gradient(S(cloth,-.055),S(cloth,.08),.25);
      p.felt(.42);
      p.draw(g=>{
        if (main) {
          g.fillStyle=brass; D.ell(g,cx,cy,1.19,1.19);
          g.fillStyle=navy; D.ell(g,cx,cy,1.11,1.11);
          g.fillStyle='#355876'; D.ell(g,cx,cy,.94,.94);
          for(let k=0;k<16;k++){
            const a=k*PI/8;
            g.fillStyle=pearl; D.ell(g,cx+Math.cos(a)*1.01,cy+Math.sin(a)*1.01,.032,.032);
          }
          const pts=rose(cx,cy,1.51);
          g.fillStyle='#f6bd50';D.poly(g,pts);
          g.fillStyle=pearl;
          for(let k=0;k<16;k+=2) D.poly(g,[[cx,cy],pts[k],pts[k+1]]);
          g.fillStyle=red; D.ell(g,cx,cy,.192,.192);
          g.fillStyle=brass; D.ell(g,cx,cy,.1,.1);
          g.fillStyle=red;g.fillRect(-.2,.43,5.6,.37);
          g.fillStyle=navy;g.fillRect(-.2,.9,5.6,.085);
          for(let k=0;k<11;k++) {
            g.fillStyle=pearl;D.poly(g,rose(.18+k*.416,.616,.13));
          }
        } else {
          g.fillStyle=pearl;
          for(let k=0;k<3;k++)g.fillRect(-3.5,.72+k*1.38,4,.42);
          g.fillStyle=brass;g.fillRect(-3.5,.48,4,.105);
        }
        // Bound edges and a fine light/dark valley at each score
        line(g,[[L,top[0]],[R,top[1]]],main?red:pearl,.17);
        line(g,[[L,base[0]],[R,base[1]]],main?navy:brass,.18);
        g.fillStyle='rgba(64,36,24,.18)';g.fillRect(L-.005,0,.033,8);
        g.fillStyle='rgba(255,248,205,.65)';g.fillRect(L+.03,0,.026,8);
      });
      if(main) p.glow(g=>{
        D.poly(g,rose(cx,cy,1.49));
        g.fillStyle='#532113';D.ell(g,cx,cy,.155,.155);
      });
    };
  }
  function fan(sign, profile, width, at) {
    const main=sign>0, N=profile.length-1, span=width/N;
    let pivot=group(rig,.11*sign,.18,.076);
    for(let i=0;i<N;i++) {
      const a=span*i*sign,b=a+span*sign, l=Math.min(a,b),r=Math.max(a,b);
      const base=[i,i+1].map(j=>.14+.18*(j/N)**3);
      const top=profile.slice(i,i+2);
      if(!main){base.reverse();top.reverse();}
      const panel=card([[l,base[0]],[r,base[1]],[r,top[1]],[l,top[0]]],
        sailPrint(main,i,l,r,base,top),{folds:['left','right'],edgeWidth:.026,thickness:.031,pxPerUnit:76});
      put(pivot,panel,-a,0);
      if(main) leaves.push(panel);
      const joint=pivot;
      animate((t)=>{
        const raised=ease(.08,.95,hinge?.p||0);
        const open=release(t,at,.98)*raised, breeze=ease(at+.44,at+1.45,t)*raised;
        const zig=i%2?-1:1;
        // Both the thickness allowance when closed and the bow of the sail when
        // open are turns around parallel, vertical score lines.
        const flat=-1.506+1.50*zig;
        const full=.31*zig+.38*((i+.5)/N-.5)*2+.066*Math.sin(t*2.2-.28*i)*breeze;
        const prev=i===0?0 : .31*(-zig)+.38*((i-.5)/N-.5)*2+.066*Math.sin(t*2.2-.28*(i-1))*breeze;
        const prevFlat=i===0?0:-1.506-1.50*zig;
        joint.rotation.y=sign*((flat-prevFlat)*(1-open)+(full-prev)*open);
      });
      pivot=group(joint,span*sign);
    }
  }
  fan(1,[6.81,6.54,6.18,5.74,5.19,4.49,3.64,2.49,.59],4.26,4.19);
  fan(-1,[5.53,4.55,3.62,2.78,2.02,1.36,.62],2.72,4.81);

  // The mast shoe, the little skipper and the life belt are separate laminations.
  put(rig,card(arc(0,.29,.21,.21),brass),0,0,.17);
  const ring=card(arc(-1.52,.77,.43,.43),p=>{
    p.fill(red);p.draw(g=>{
      g.fillStyle=pearl;g.fillRect(-1.625,.2,.21,1.1);g.fillRect(-2,.676,1,.2);
    });
  },{holes:[arc(-1.52,.77,.22,.22)],thickness:.074});
  put(boat,ring,0,0,.085);
  const mate=cut('helmsman',1.4,1.57,(g,ink)=>{
    g.fillStyle=ink(brass);D.poly(g,[[-.51,0],[.41,0],[.32,.81],[-.34,.86]]);
    g.fillStyle=ink('#edab75');D.ell(g,.05,.99,.32,.345);
    g.fillStyle=ink(navy);D.ell(g,0,1.24,.38,.23);D.rect(g,-.37,1.12,.92,.1);
    g.fillStyle=ink(navy,'print');D.ell(g,.24,1,.05,.05);
    g.fillStyle=ink(pearl);D.ell(g,.115,.785,.29,.114);
    g.fillStyle=ink(red);D.rect(g,-.39,.55,.79,.165);
  });
  put(boat,mate,-1.81,1.14,-.093);
  const shoe=group(rig,0,0,.31);
  const gleam=spill(shoe,1.74,3.03,.63,4.7,4.9,'#ffc060');
  let hinge;
  animate((t,dark)=>{
    const up=ease(0,.97,hinge?.p||0);
    deck.rotation.x=-PI/2*up;
    far.rotation.x=rig.rotation.x=-deck.rotation.x;
    streamer.rotation.y=up*(.25+.21*Math.sin(3.5*t));
    streamer.rotation.z=up*(.09+.095*Math.sin(3.5*t+.5));
    boat.rotation.z=up*(.054*Math.sin(2.21*t)-.07*Math.sin(4.62*t)*ease(4,4.6,t)*(1-ease(5,6.2,t)));
    boat.position.y=up*(.075+.086*Math.sin(2.21*t+phase));
    gun.userData.setGlow(dark*1.4);inner.userData.setGlow(dark*.85);
    const answer=lit(t,10.86,.48)*up;
    for(const leaf of leaves) leaf.userData.setGlow(answer*1.74+dark*.08);
    gleam.material.opacity=answer*.26;
  });
  return {node:cradle,attach:h=>{hinge=h;}};
}
