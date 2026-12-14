// On each run of cable, a pair of pleated shades and a star on a brass paper fastener.
import {D, S, rect, arc, line, rose, release, ease, PI, navy, brass, pearl, red} from './paper.js';
import {rng} from 'papercraft/lib/paperkit-2d.js';

function star(W,parent,at,up) {
  const {card,put,animate,lit,spill}=W;
  const blades=[];
  for(let i=0;i<4;i++){
    const r=i%2?.766:.969;
    const leaf=card([[0,r],[-.209,.27],[-.17,0],[-.21,-.27],[0,-r],[.21,-.27],[.17,0],[.209,.27]],p=>{
      p.gradient('#d84b20','#ffa62b');
      p.draw(g=>{
        g.fillStyle=pearl;
        for(const s of [1,-1]){
          D.poly(g,[[0,0],[0,s*r],[-s*.196,s*.24]]);
          g.fillStyle=red;D.ell(g,0,.57*r*s,.046,.078);
          g.fillStyle=pearl;
        }
      });
      p.glow(g=>{
        for(const s of [1,-1]){
          g.fillStyle='#ffcd91';D.poly(g,[[0,0],[0,s*r],[-s*.205,s*.22]]);
          g.fillStyle='#cd5c28';D.poly(g,[[0,0],[0,s*r],[s*.206,s*.22]]);
          g.fillStyle='#fffaed';D.ell(g,0,.57*r*s,.042,.075);
        }
      });
    },{thickness:.032,edgeWidth:.02,glowColor:'#ffca63',pxPerUnit:78});
    blades.push(put(parent,leaf,0,0,.052+i*.042));
  }
  const pin=put(parent,card(arc(0,0,.235,.235),p=>{
    p.fill(red); p.draw(g=>{g.fillStyle=pearl;D.poly(g,rose(0,0,.211));});
    p.glow(g=>D.poly(g,rose(0,0,.21)));
  },{glowColor:'#ffe199',edgeWidth:.023}),0,0,.237);
  const halo=spill(parent,0,0,.285,4,4);
  animate(t=>{
    const k=lit(t,at,.27)*up(), spark=k*(1+.72*(1-ease(at+.28,at+.77,t)));
    blades.forEach((m,i)=>{
      m.rotation.z=-i*PI*.25*release(t,at-.19+.037*i,.64)*up();
      m.userData.setGlow(1.94*spark);
    });
    pin.userData.setGlow(2.7*k);halo.material.opacity=.385*spark;
  });
}

function lantern(W,parent,gold,at,up) {
  const {card,put,animate,lit,spill}=W;
  const color=gold?'#e79b31':'#cf402b';
  const outline=[[-.25,.449],[-.434,.235],[-.47,0],[-.424,-.236],[-.24,-.438],
    [.24,-.438],[.424,-.236],[.47,0],[.434,.235],[.25,.449]];
  function paint(p) {
    p.gradient(S(color,-.13),S(color,.18));p.felt(.45);
    p.draw(g=>{
      g.fillStyle=gold?'#ffe298':'#ff9460';D.ell(g,-.07,.02,.205,.411);
      for(let y=-.32;y<.36;y+=.16){
        g.fillStyle='rgba(94,29,20,.39)';g.fillRect(-.5,y,1,.025);
      }
    });
    p.glow(g=>{
      const grad=g.createRadialGradient(0,0,.023,0,0,.5);
      grad.addColorStop(0,'#fff9e5');grad.addColorStop(.55,gold?'#ffce84':'#ed7637');
      grad.addColorStop(1,'#76211a');
      g.fillStyle=grad;g.fillRect(-.5,-.5,1,1);
      g.fillStyle='#692509';for(let y=-.32;y<.36;y+=.16)g.fillRect(-.5,y,1,.022);
    });
  }
  const fins=[-1,1].map(s=>put(parent,card(outline,paint,{edgeWidth:.024,thickness:.036,
    glowColor:gold?'#ffbf57':'#ff9337'}),0,0,s*.032));
  const halo=spill(parent,0,0,.404,2.93,2.93);
  animate(t=>{
    const k=lit(t,at,.31)*up();
    for(let i=0;i<2;i++){
      fins[i].rotation.y=(i===0?1:-1)*(.43+.29*release(t,at-.3,.8))*up();
      fins[i].userData.setGlow(k*(1.95+.065*Math.sin(t*8+at)));
    }
    halo.material.opacity=.238*k;
  });
}

function glints(W,x,z,at,up) {
  // Broken paths of light on the page. Opaque wave folds pass in front of them.
  const {T,put,H,animate,lit,spill}=W, rand=rng(821+Math.floor(x*94));
  const pool=spill(H.scene,x,.026,z+1.1,3.7,5.6,'#ff8c32');
  pool.rotation.x=-PI/2;
  for(let j=0;j<2;j++){
    const geo=new T.BufferGeometry(), verts=[];
    for(let i=0;i<8;i++){
      const a=x+.82*(rand()-.5),b=z+.27+.38*i+.19*j, d=.13+.53*rand(),h=.042+.052*rand();
      verts.push(a-d,.035,b, a,.035,b+h, a+d,.035,b-.07,
        a+d,.035,b-.07, a,.035,b-h, a-d,.035,b);
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    const mat=new T.MeshBasicMaterial({color:j?'#ffc764':'#ff7736',side:T.DoubleSide,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true});
    put(H.scene,new T.Mesh(geo,mat));
    animate(t=>{
      const k=lit(t,at,.36)*up();
      mat.opacity=k*(.38+.2*Math.sin(t*3.9+x+PI*j));pool.material.opacity=k*.11;
    });
  }
}

export function stringLights(W,seg,start,end,z,first,onDeck,addLamp) {
  const {group,cut,put,card,lit,animate,H}=W;
  const n=Math.max(1,Math.round((end-start)/5.2)), span=(end-start)/n, w=span/2, h=4.43;
  const cable=x=>h-.22-.416*(1-(x/w)**2);
  for(let j=0;j<n;j++) {
    const mid=start+w+j*span, [x,worldZ]=seg.toWorld(mid,z);
    const at=first+(x+12)*.139;
    const unit=group(null);unit.name='Star lanterns';
    const poles=j===n-1?[-w,w]:[-w];
    const fixture=put(unit,cut('harbour lamps',span+1.04,h+1,(g,ink)=>{
      for(const a of poles){
        g.fillStyle=ink(navy);D.rect(g,a-.092,0,.184,h);D.rect(g,a-.25,0,.5,.38,.048);
        D.rect(g,a-.16,.1,.32,.59);
        D.rect(g,a-.298,h-.07,.596,.125);
        g.fillStyle=ink(brass);for(const y of [.38,.69,h-.48,h-.16])D.rect(g,a-.16,y,.32,.091);
        D.poly(g,[[a-.194,h],[a+.194,h],[a+.24,h+.49],[a-.24,h+.49]]);
        g.fillStyle=ink(navy);D.poly(g,[[a-.362,h+.46],[a+.362,h+.46],[a,h+.81]]);
        g.fillStyle=ink(brass);D.ell(g,a,h+.79,.074,.093);
      }
      const path=Array.from({length:33},(_,k)=>-w+span*k/32);
      g.fillStyle=ink('#473539');
      D.poly(g,[...path.map(a=>[a,cable(a)+.049]),...path.reverse().map(a=>[a,cable(a)-.05])]);
      line(g,path.map(a=>[a,cable(a)+.035]),ink(brass,'print'),.034);
    },{edgeWidth:.027,pxPerUnit:52}));
    const hinge=onDeck(seg,mid,z,null,null,{node:unit,height:h});
    const up=()=>ease(.08,.91,hinge.p);
    for (const px of poles) {
      const lamp=put(unit,card(rect(-.153,0,.306,.36),p=>{
        p.fill(pearl);p.glow(g=>g.fillRect(-.2,0,.4,.4));
      },{edgeWidth:.015,glowColor:'#ffce77'}),px,h+.085,.052);
      animate(t=>lamp.userData.setGlow(2.48*up()*lit(t,at+(px<0?-.27:.26))));
    }
    for(let k=-1;k<=1;k++){
      const a=k*span*.335, sling=group(unit,a,cable(a),.053);
      const drop=k===0?1.01:.694+.115*((j+k+2)%3);
      put(sling,card(rect(-.032,-drop,.064,drop+.023),navy,{edgeWidth:0,thickness:.033}));
      const ornament=group(sling,0,-drop,.056);
      if(k===0)star(W,ornament,at,up);
      else {
        lantern(W,ornament,(j+k*2+seg.i)%3===0,at+.233*k,up);
        for(const s of [-1,1]) put(ornament,card(rect(-.22,-.05,.44,.1),navy,{edgeWidth:.016}),0,s*.444,.014);
        put(ornament,card([[-.044,0],[-.125,-.255],[.125,-.255],[.044,0]],brass),0,-.474);
      }
      animate(t=>{
        sling.rotation.z=(.091*Math.sin(t*2.51+x*.35+k)+.155*Math.sin((t-at)*8)*ease(at-.3,at,t)*(1-ease(at,at+.76,t)))*up();
        sling.rotation.y=.18*Math.sin(x+t*2.23+k)*up();
      });
    }
    if(j%2===0 || seg.i===2){
      const id=addLamp(x,seg.h+2.97,worldZ+.36,1.26,7.8);
      animate(t=>{
        const l=H.lampLights?.[id];if(l) l.intensity=8.2*lit(t,at-.18,.54)*up();
      });
    }
    glints(W,...seg.toWorld(mid,.17),at,up);
  }
}

// Jointed oilskins. The wick stays upright on its own pin as the lighting arm swings.
export function keeper(W,seg,starX,z,type,onDeck) {
  const {group,put,cut,card,animate,spill,lit}=W;
  const coat=['#edae29','#347979','#c53a2e','#ecae31'][type],scarf=[red,brass,pearl,navy][type];
  const folk=group(null), figure=group(folk);
  const skin=type===1?'#b86d46':'#f1b37e',cap=type===1?red:navy;
  put(figure,cut('lamplighter',1.93,3.31,(g,ink)=>{
    g.fillStyle=ink(navy);
    for(let s of [-1,1]){D.rect(g,s*.235-.133,0,.266,1.1,.06);D.rect(g,s*.235-.141,0,.446,.229,.087);}
    g.fillStyle=ink(coat);D.poly(g,[[-.635,.568],[-.5,1.76],[-.285,2.094],[.31,2.094],[.485,1.83],[.606,.568]]);
    g.fillStyle=ink(S(coat,-.29));D.ell(g,-.51,1.455,.214,.563,-.21);
    g.fillStyle=ink(navy);D.ell(g,-.629,1.025,.155,.19);
    g.fillStyle=ink(skin);D.ell(g,.065,2.374,.456,.482);D.ell(g,.482,2.352,.113,.09);
    g.fillStyle=ink('#5c3030');D.ell(g,-.31,2.41,.18,.425);
    g.fillStyle=ink(cap);D.ell(g,-.021,2.715,.547,.361);
    if(type%2){D.ell(g,-.167,3.027,.163,.145);D.rect(g,-.551,2.569,1.094,.193,.053);}
    else D.poly(g,[[-.66,2.52],[.744,2.595],[.48,2.754],[-.52,2.768]]);
    g.fillStyle=ink(scarf);D.rect(g,-.46,1.863,.914,.254,.092);D.poly(g,[[-.28,1.91],[-.62,1.22],[-.301,1.28],[-.042,2]]);
    g.fillStyle=ink(navy,'print');D.ell(g,.304,2.402,.054,.072);
    g.fillStyle=ink('#d76b4b','print');D.ell(g,.126,2.252,.112,.077);
    g.fillStyle=ink(pearl,'print');
    if(type===0) D.ell(g,.215,2.093,.327,.193);
    for(let y of [.82,1.15,1.48])D.ell(g,.124,y,.056,.056);
    D.poly(g,rose(-.13,2.802,.136));
  }));
  const shoulder=group(figure,.321,1.671,.107);
  put(shoulder,card([[-.138,-.196],[.83,-.155],[.88,.16],[-.138,.237]],p=>{
    p.fill(coat);p.draw(g=>{g.fillStyle=pearl;g.fillRect(.56,-.25,.085,.51);});
  }));
  put(shoulder,card(arc(.839,0,.195,.177),navy),0,0,.06);
  const wick=group(shoulder,.921,0,.13);
  put(wick,card(rect(-.045,-.22,.09,.703),brass,{edgeWidth:.014}));
  const flame=put(wick,card([[0,.877],[-.166,.61],[-.115,.43],[0,.36],[.128,.438],[.143,.592]],p=>{
    p.fill('#f58a29');p.glow(g=>D.ell(g,0,.543,.147,.254));
  },{glowColor:'#ffbb58',edgeWidth:.014}));
  const bloom=spill(wick,0,.57,.09,2.7,2.7);
  const h=onDeck(seg,starX-1.07,z,null,null,{node:folk,height:3.28});
  const [x]=seg.toWorld(starX,-1.6), at=6.06+(x+12)*.139;
  animate(t=>{
    const up=ease(.1,.99,h.p);
    const lift=release(t,at-.79,.86)*(1-ease(at+.27,at+1.14,t));
    const reach=.054*lift*up;
    figure.rotation.z=-reach;
    shoulder.rotation.z=(-.82+1.478*lift+.053*Math.sin(3*t+x))*up;
    wick.rotation.z=-shoulder.rotation.z+reach;
    wick.rotation.order='ZXY';
    wick.rotation.x=-.46*lift*up;
    const k=lit(t,at-1.21,.35)*up;
    flame.userData.setGlow(k*2.6);bloom.material.opacity=k*(.45+.119*Math.sin(21*t));
  });
}
