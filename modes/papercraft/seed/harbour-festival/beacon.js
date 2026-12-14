import {D,rect,rose,arc,line,release,ease,PI,brass,pearl,navy,red} from './paper.js';

// An octagonal catwalk on the lid. The railing panels are hinged to its rim.
export function beacon(W,tower,room,th,rh,x,z,lampId) {
  const {card,put,group,spill,H,T,lit,animate}=W;
  const top=tower.userData.top, rail=[], n=10, a=PI/n, R=1.887, width=2*R*Math.sin(a);
  const rim=arc(0,0,R,R,n).map(([sx,sy])=>[sx*Math.cos(a)-sy*Math.sin(a),sy*Math.cos(a)+sx*Math.sin(a)]);
  const floor=put(top,card(rim,p=>{
    p.fill(navy);
    p.layer(g=>D.ell(g,0,0,1.634,1.634),'#9d5b3c',{depth:.69});
    p.draw(g=>line(g,[...rim,rim[0]],brass,.18));
  },{thickness:.073}),0,.03,0);
  floor.rotation.x=-PI/2;
  for(let i=0;i<n;i++) {
    const spoke=group(top);spoke.rotation.y=2*i*a;
    const u=width/2;
    const guard=put(spoke,card(rect(-u,0,width,.663),p=>{
      p.fill(navy);p.draw(g=>{
        g.fillStyle=brass;g.fillRect(-u,.57,width,.093);
        g.fillStyle=pearl;g.fillRect(-u,.017,width,.047);
      });
    },{edgeWidth:.018,thickness:.043,holes:[rect(-u+.053,.133,u-.098,.378),rect(.045,.133,u-.098,.378)]}),
    0,.065,R*Math.cos(a));
    rail.push(guard);
  }
  const spindle=group(room,0,1.25,.045);
  put(spindle,card(rect(-.041,0,.082,1.733),navy,{edgeWidth:.017}));
  put(spindle,card(rose(0,1.64,.398),brass,{edgeWidth:.021}),0,0,.068);

  const flash=spill(room,0,.67,1.022,6.6,6.4,'#ffb542');
  const core=spill(room,0,.67,1.057,3.45,3.45,'#ffe9af');
  // The spotlight actually strikes the paper. The fine sheets inside its
  // cone just pick up the light suspended in the air, clipped by scene depth.
  const pivot=group(H.scene,x,8.98,z);
  const lamp=put(pivot,new T.SpotLight('#ffe0a1',0,38,.174,.62,0));
  pivot.add(lamp.target);
  const rays=[];
  for(const twist of [0,.89,-.89]){
    const positions=[], rgb=[], indices=[], steps=36, bands=12;
    for(let j=0;j<=bands;j++){
      const d=.72+j*2.1;
      for(let i=0;i<=steps;i++){
        const u=2*i/steps-1, r=u*(.37+d*.171);
        positions.push(-d,r*Math.sin(twist),r*Math.cos(twist));
        const b=(1-ease(.63,1,Math.abs(u)))*(.44+.56*Math.exp(-u*u*9))
          *(1-ease(13,26,d))*(.41+.91*Math.exp(-.175*d));
        rgb.push(1*b,.733*b,.33*b);
        if(j<bands&&i<steps){
          const k=(steps+1)*j+i;
          indices.push(k,k+1,k+steps+1,k+1,k+steps+2,k+steps+1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(indices);
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,opacity:0,forceSinglePass:true});
    rays.push(put(pivot,new T.Mesh(geo,mat)));
  }
  const wash=spill(H.scene,0,.044,0,11.6,5.9,'#ffd485');wash.rotation.x=-PI/2;
  const panes=[];
  room.traverse(m=>{if(m.material?.[0]?.emissiveMap)panes.push(m);});
  animate(t=>{
    const up=ease(.07,.99,rh.p)*ease(.1,.97,th.p);
    rail.forEach((r,i)=>r.rotation.x=(1-ease(.08,.9,rh.p))*PI/2 +
      .082*(1-release(t,3.49+i*.047,.6))*up);
    const fire=lit(t,9.16,.46)*up, beam=lit(t,9.45,.54)*up;
    const angle=1.52-.556*(Math.min(12,t)-9.17), hit=Math.exp(-(((t-11.05)/.42)**2));
    const drop=.503-.19*hit;
    pivot.rotation.order='YXZ';
    pivot.rotation.y=angle;pivot.rotation.z=drop;
    lamp.target.position.set(-19,0,0);
    lamp.intensity=beam*6.75;
    const power=beam*(1+.19*hit);
    rays.forEach((r,i)=>r.material.opacity=power*(i===0?.46:.158));
    const dist=8.98/Math.tan(drop);
    wash.position.set(x-Math.cos(angle)*dist,.04,z+Math.sin(angle)*dist);
    wash.rotation.order='YXZ';wash.rotation.y=angle;
    wash.material.opacity=.44*power;
    const light=H.lampLights?.[lampId];
    if(light)light.intensity=fire*10.2;
    for(const pane of panes)pane.userData.setGlow(.08+2.42*fire);
    flash.material.opacity=fire*(.38+.15*hit);
    core.material.opacity=fire*(.57+.31*hit);
  });
}
