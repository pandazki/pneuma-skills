import { Sprite, SpriteMaterial, CanvasTexture, AdditiveBlending, Vector3, Group } from 'three';
import { cut, at, ease, stock, ivory, pi } from './paper.js';
// The bright centre is in the actual window ink. Only the spill is a lens effect.
export function lighting(H) {
  const soft=document.createElement('canvas');soft.width=soft.height=128;
  const g=soft.getContext('2d'),bloom=g.createRadialGradient(64,64,0,64,64,64);
  for(const [at,a] of [[0,.99],[.18,.61],[.37,.283],[.56,.117],[.77,.036],[1,0]])bloom.addColorStop(at,'rgba(255,255,255,'+a+')');
  g.fillStyle=bloom;g.fillRect(0,0,128,128);
  const map=new CanvasTexture(soft);
  H.bloom=(obj,x,y,z,size,start,amplitude=.68)=>{
    const m=new SpriteMaterial({map,opacity:0,depthTest:true,depthWrite:false,color:'#ff972e',blending:AdditiveBlending,transparent:true});
    const s=new Sprite(m),pos=new Vector3(),ahead=new Vector3();
    s.scale.set(size,size,1);H.scene.add(s);
    H.motion(t=>{
      const v=ease(start,start+.35,t);
      s.visible=v>0&&H.flags.DIAG!=='key'&&obj.spring.p>.65;
      if(!s.visible)return;
      pos.set(x,y,z);obj.group.localToWorld(pos);
      s.position.copy(pos).addScaledVector(ahead.subVectors(H.camera.position,pos).normalize(),size*.177);
      m.opacity=amplitude*v*(1+.024*Math.sin(6*t+3*x))
    })
  }
  // Slivers of amber paper on the water under the quay lamps.
  const glints=Array.from({length:4},(_,i)=>{
    const w=[.32,.54,.24,.17][i];
    return cut(H,[[-w,0],[-w*.36,-.056],[w,.009],[w*.5,.056]],P=>stock(P,ivory),{folds:[],edgeWidth:0,thickness:.018,contact:null,pxPerUnit:60})
  });
  H.amber=(x,z,start,scale=1,move)=>{
    const root=new Group();H.scene.add(root);
    const flecks=Array.from({length:7},(_,i)=>{
      const j=i%4,m=glints[j].clone();
      m.material=m.material.map(v=>{
        const c=v.clone();c.transparent=true;c.depthWrite=false;c.color.set('#ea9033');c.emissive.set('#ff9138');c.emissiveIntensity=1;c.opacity=0;
        return c
      });
      m.receiveShadow=m.castShadow=false;
      return at(root,m,.15*Math.sin(i*4.2+x),.032,.25*i,0,-pi/2)
    });
    root.scale.setScalar(scale);root.position.set(x,0,z);
    H.motion((t,b)=>{
      const k=ease(start,start+.5,t);
      root.visible=k>0&&H.flags.DIAG!=='key';
      if(!root.visible)return;
      if(move)move(root,b);
      flecks.forEach((m,i)=>{
        const a=k*(.75-.064*i)*(.7+.26*Math.sin(t*4+i*8+x));
        m.material.forEach(mat=>mat.opacity=a)
      })
    })
  }
}
