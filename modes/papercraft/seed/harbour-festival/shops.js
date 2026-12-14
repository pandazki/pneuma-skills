// Lantern Row. A pierced timber face above a recessed, backlit shop.
// All coordinates here are in the front wall's frame, including both awning scores.
import {D, S, line, rect, arc, rose, release, PI, pearl, navy, red, brass} from './paper.js';

function arch(x,y,w,h,r=w/2) {
  const loop=[[x-w/2,y],[x+w/2,y]];
  for(let i=0;i<=16;i++)loop.push([x+w/2*Math.cos(i*PI/16),y+h-r+r*Math.sin(i*PI/16)]);
  return loop;
}
function fish(g,x,y,s) {
  D.ell(g,x-.09*s,y,.44*s,.223*s);
  D.poly(g,[[x+.18*s,y],[x+.58*s,y+.27*s],[x+.58*s,y-.27*s]]);
  D.poly(g,[[x-.16*s,y+.14*s],[x+.14*s,y+.34*s],[x+.13*s,y+.12*s]]);
}
function emblem(g,i,s) {
  if(i===0) {
    fish(g,0,0,s);
    g.fillStyle=navy;D.ell(g,-.3*s,.05*s,.052*s,.052*s);
  } else if(i===1) {
    D.ell(g,0,0,.55*s,.29*s);
    g.fillStyle='#a25930';for(let x of [-.21,0,.21]) D.ell(g,x*s,.09*s,.04*s,.125*s,-.5);
  } else if(i===2) {
    D.poly(g,rose(0,0,.5*s));
  } else {
    D.poly(g,[[-.57*s,-.17*s],[.57*s,-.17*s],[.39*s,-.36*s],[-.4*s,-.36*s]]);
    D.poly(g,[[-.4*s,-.09*s],[0,.51*s],[0,-.09*s]]);
    D.poly(g,[[.09*s,-.09*s],[.09*s,.37*s],[.43*s,-.09*s]]);
  }
}

function canopy(W,node,x,h,w,color,n,at,handle) {
  const {put,group,card,animate}=W;
  const arm=group(node,x,h,.17), length=.85;
  const elbow=group(arm,0,-length,.067), hem=group(elbow,0,-length,.052);
  function stripe(p,muted) {
    p.fill(pearl);
    p.draw(g=>{
      for(let i=0;i<n;i++){
        let a=-w/2+i*w/n;
        g.fillStyle=i%2?'#fff2d9':color; g.fillRect(a,-1,w/n,1.08);
        g.fillStyle='rgba(74,38,27,.22)'; g.fillRect(a,-1,.036,1.08);
        g.fillStyle='rgba(255,244,203,.54)'; g.fillRect(a+.04,-1,.033,1.08);
      }
      g.fillStyle=muted?'rgba(57,29,19,.1)':'rgba(255,239,196,.08)'; g.fillRect(-w/2,-1,w,1.1);
      g.fillStyle='rgba(58,29,27,.34)';g.fillRect(-w/2,-.046,w,.033);
    });p.felt(.25);
  }
  for(let part of [arm,elbow])
    put(part,card(rect(-w/2,-length,w,length),p=>stripe(p,part===arm),{folds:['top','bottom'],edgeWidth:.028}));
  const pts=[[-w/2,0],[-w/2,-.21]];
  for(let k=0;k<n;k++) for(let j=1;j<=10;j++)
    pts.push([-w/2+(k+.5-.5*Math.cos(j*PI/10))*w/n,-.21-.187*Math.sin(j*PI/10)]);
  pts.push([w/2,0]);
  put(hem,card(pts,p=>{
    stripe(p,true);
    p.draw(g=>{g.fillStyle=brass;g.fillRect(-w/2,-.085,w,.052);});
  },{folds:['top']}));
  animate(t=>{
    const up=handle.p, a=release(t,at,.71)*up, b=release(t,at+.18,.65)*up;
    arm.rotation.x=-1.29*a;
    elbow.rotation.x=-PI+(PI+.155)*b;
    hem.rotation.x=1.13*release(t,at+.35,.65)*up;
  });
}

export function shop(W, {w,wallH:H,base,doorX,wx,shutter,cladding}) {
  const {put,group,card,animate,lit,spill}=W;
  const i=wx < -12 ? 3 : wx < -7 ? 1 : wx < -3 ? 0 : wx < 2 ? 3 : wx<7 ? 0 : 2;
  const accent=([red,'#2d7774',red,'#345476'])[i];
  const frame=wx>7?'#305760':wx>2?'#326074':wx>-3?'#89382e':S(base,-.31);
  const side=Math.sign(doorX), high=H>5, door=side*(w/2-.85), cx=-.625*side, ww=w-1.96;
  const top=high?3.03:3.12, upperY=H-.93, spread=w*.227;
  const win=arch(cx,.67,ww,1.94,.39), entry=arch(door,.21,.965,2.43);
  const upper=high ? [-spread,spread].map(x=>arch(x,upperY-.66,.96,1.29,.24)) : [];
  const holes=[win,entry,...upper];
  const near=wx>-15 && wx<15;
  const at=W.H.flags.TEST ? .76 : 2.98 + .044*(wx+15);
  function facade(p){
    cladding(p,base,{seam:.32,plinth:.28});
    p.layer(g=>{
      g.fillRect(-w/2,.27,w,top-.34);
      g.fillRect(-w/2,H-.21,w,.24);
    },frame,{depth:.6});
    p.layer(g=>{
      for(let x of [-w/2,w/2-.16])g.fillRect(x,.26,.16,H-.26);
      D.poly(g,arch(door,.14,1.18,2.62));
      D.poly(g,arch(cx,.54,ww+.2,2.18,.46));
      for(let x of [-spread,spread]) if(high)D.poly(g,arch(x,upperY-.74,1.14,1.48,.31));
      g.fillRect(-w/2,top-.07,w,.14);
    },'#f1debb',{depth:.54,lip:.65});
    p.layer(g=>{
      for(let k=0;k<Math.floor(ww/.48);k++) {
        const d=ww/Math.floor(ww/.48);
        D.rect(g,cx-ww/2+.04+k*d,.27,d-.08,.208,.035);
      }
      for(let x=-w/2+.17;x<w/2-.1;x+=.33) g.fillRect(x,H-.29,.14,.19);
    },S(frame,.24),{depth:.45});
    if(!high) p.draw(g=>{
      for(let j=-4;j<=4;j++){
        g.fillStyle=j%2?pearl:brass;D.poly(g,rose(j*.397,top+.37,j%2?.123:.2));
      }
    });
  }
  // One sheet of translucent stock set behind the apertures. Dark ink masks the light,
  // including the curl of the curtains, the counter and the inhabitants.
  function lining(p) {
    function ink(g,mask) {
      const col=c=>mask?'#120a06':c;
      g.fillStyle=col('#562f2b');g.fillRect(-w/2,0,w,H);
      for (const [x,y,b,h] of [[cx,.6,ww+.21,2.15],[door,.23,1.1,2.5],
        ...(high?[-spread,spread].map(x=>[x,upperY-.76,1.1,1.55]):[])]) {
        const a=x-b/2, top=y+h;
        const gr=g.createLinearGradient(x,y,x,top);
        gr.addColorStop(0,mask?'#ab6236':'#994f34');
        gr.addColorStop(.62,mask?'#fff5cb':'#f9b759');
        gr.addColorStop(1,mask?'#dc7943':'#e67835');
        g.fillStyle=gr;g.fillRect(a,y,b,h);
        g.fillStyle=col('#993938');
        for(let s of [-1,1]) D.poly(g,[[x+s*b/2,top],[x+s*b*.13,top],[x+s*b*.38,y+.54*h],[x+s*b*.28,y],[x+s*b/2,y]]);
        if(y>3) {
          if(x*side>0) { // someone drawing the curtain
            g.fillStyle=col('#502c2c');
            D.ell(g,x-.085,y+.67,.195,.224);D.ell(g,x-.27,y+.735,.104,.11);
            D.ell(g,x-.09,y+.22,.272,.36);
            line(g,[[x,y+.35],[x+.2,y+.49],[x+.3,y+.77]],col('#502c2c'),.093);
          } else {
            g.fillStyle=col('#4a3937');
            for(let j=-1;j<2;j++)D.ell(g,x+.13*j,y+.41,.074,.256,-j*.47);
            D.rect(g,x-.16,y+.1,.32,.21);
          }
          g.fillStyle=col('#63392b'); g.fillRect(x-.032,y,.064,h);g.fillRect(a,y+.96,b,.064);
        }
      }
      g.fillStyle=col(S(accent,-.13));D.rect(g,door-.56,.13,1.12,1.77,.05);
      g.fillStyle=mask?'#ffc777':'#ffbf67'; D.rect(g,door-.32,1.06,.64,.73,.055);
      g.fillStyle=col(frame);D.rect(g,door-.035,.97,.07,.85);
      D.rect(g,door-.35,.33,.7,.5,.025);
      g.fillStyle=mask?'#fff':'#f7c167';D.ell(g,door-.346*side,.896,.08,.08);
      g.fillStyle=col('#453338');g.fillRect(cx-ww/2,.61,ww,.38);
      g.fillStyle=col(pearl);g.fillRect(cx-ww/2,.95,ww,.08);
      const seller=cx+side*ww*.175;
      g.fillStyle=col('#673931');D.ell(g,seller,1.24,.31,.34);D.ell(g,seller,1.72,.239,.25);
      g.fillStyle=col(i===1?pearl:navy);D.ell(g,seller,1.915,.295,.144);
      g.fillStyle=col(navy);g.fillRect(cx-ww/2,2.145,ww,.07);
      for(let j=1;j<=2;j++) g.fillRect(cx+ww*(j/3-.5)-.035,.6,.07,1.6);
      for(let j=-1;j<=1;j++){
        g.save();g.translate(cx+ww*j/3,1.2);
        g.fillStyle=mask?'#33140a':[pearl,brass,red,'#9c3829'][i];emblem(g,i,ww*.228);g.restore();
      }
    }
    p.draw(g=>ink(g,false));p.felt(.35);p.glow(g=>ink(g,true));
  }
  function fit(node,handle) {
    const room=put(node,card(rect(-w/2+.07,.075,w-.14,H-.15),lining,{pxPerUnit:62,glowColor:'#ffb451'}),0,0,-.18);
    // A return fold under the wall makes space for the lining when the
    // shop lies on the quay. The two offsets cancel as the wall stands.
    const returnDepth=.225;
    handle.pivot.position.z=-returnDepth;
    node.position.z=returnDepth;
    // Fold the gables behind the printed interior. Their hinge spacers
    // turn with the side walls and lie flush again at ninety degrees.
    const {left,right}=node.userData.parts;
    const fold=node.userData.follow;
    node.userData.follow=p=>{
      fold(p);
      for(const side of [left,right]) side.position.z=-.08+.18*Math.cos(side.rotation.y);
    };
    node.userData.follow(handle.p);
    const lightAt=4.74+(wx+15)*.121+(i%2)*.42;
    const pool=spill(node,cx,1.74,.095,ww*2.1,4.5);
    animate(t=>{
      const k=lit(t,lightAt,.44);
      room.userData.setGlow(.06+1.42*k);
      pool.material.opacity=.175*k;
    });
    canopy(W,node,cx*.78,top,ww+.58,accent,ww>2.45?7:5,at,handle);
    // The lower sill projects towards the street as the shade clears it.
    const ledge=put(node,card(rect(-ww/2-.14,-.45,ww+.28,.45),p=>{
      p.fill('#aa7544');p.draw(g=>g.fillRect(-ww/2-.2,-.45,ww+.4,.065));
    }),cx,.618,.072);
    animate(t=>{ledge.rotation.x=-1.51*release(t,at+.4,.58)*handle.p;});
    if (high) for(const x of [-spread,spread]) {
      for(const s of [-1,1]) {
        const paint=shutter&&shutter!==W.C.trim?shutter:frame;
        const leaf=put(node,card(rect(s===1?-.464:0,0,.464,1.32),p=>{
          p.fill(S(paint,-.25));
          p.layer(g=>{
            for(let j=0;j<6;j++)g.fillRect(p.box.x0+.038,.09+.194*j,.388,.15);
          },paint,{depth:.29});
          p.draw(g=>{g.fillStyle=brass;D.ell(g,-s*.32,.67,.048,.048);});
        },{edgeWidth:.022}),x+s*.508,upperY-.65,.072);
        animate(t=>{leaf.rotation.y=s*2.83*release(t,at+.35+(x>0?.23:0),.75)*handle.p;});
      }
    }
    // Enamel trade medallions on swinging brass brackets.
    if(near) {
      const y=high?top-.085:top+.08;
      const hook=group(node,side*(w/2-.623),y,.114);
      put(hook,card(rect(-.059,-.22,.118,.292),brass));
      const sign=put(hook,card(arc(0,-.49,.511,.45,32),p=>{
        p.fill(brass);p.layer(g=>D.ell(g,0,-.49,.449,.386),navy,{depth:.4});
        p.draw(g=>{g.save();g.translate(0,-.49);g.fillStyle=i===2?brass:pearl;emblem(g,i,.721);g.restore();});
      }),0,0,.106);
      animate(t=>{
        hook.rotation.y=-side*(.155+.08*Math.sin(t*2.5+wx))*handle.p;
        sign.rotation.z=(.064*Math.sin(t*2.64+wx))*handle.p;
      });
    }
  }
  return {facade,holes,fit};
}
