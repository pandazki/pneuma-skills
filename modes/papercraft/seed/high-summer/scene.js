// High Summer • a paper theatre in one shot
import {createHarness2D} from './harness-2d.js';
import {rng, mix, paperSheet, tileNoise} from 'papercraft/lib/paperkit-2d.js';
import {FlapSpring, windSway, glideSchedule, smootherstep} from 'papercraft/lib/paper-motion.js';

const H = createHarness2D({
  play:false, aspect:'16:9', ground:'#47bbcd', shadow:'#0a455e', grade:'saturate(1.035)',
  view:{pitch:40,across:48,dist:126,focus:.49,band:.44,ramp:.30,maxBlur:8,closer:1}
});
const {sin,cos,PI,atan,ceil,min,max,floor,round} = Math;
const TAU=PI*2, pitch=40*PI/180, slope=.427, rail=x=>814-slope*x;
const R=rng(286), between=(a,b)=>a+(b-a)*R(), pick=a=>a[floor(R()*a.length)];
const ivory='#fff8de', cream='#fff1cc', stone='#edbd84', ochre='#dd9359', rose='#cf6341',
      vermilion='#eb3029', wine='#851f2b', navy='#193747', teal='#116765',
      pine='#11453f', jade='#246653', olive='#8eac40', gold='#ffdb25', sun='#ffb62a';
const grape='#49273480', marine='#102f49a0';
let c;
function saved(f){c.save();f();c.restore()}
function at(x,y,s,a,f){
  c.save(); c.translate(x,y); if(a)c.rotate(a); if(s!==1)c.scale(s,s); f(); c.restore();
}
function draw(p,f,stroke,w=1){
  if(typeof p==='string')p=new Path2D(p);
  if(f){c.fillStyle=f;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  return p;
}
const poly=(f,...v)=>draw('M'+v.join(' ')+'Z',f);
const line=(f,w,...v)=>draw('M'+v.join(' '),null,f,w);
function box(f,x,y,w,h,r=0){const p=new Path2D();p.roundRect(x,y,w,h,r);return draw(p,f)}
function oval(f,x,y,w,h=w,a=0){const p=new Path2D();p.ellipse(x,y,w,h,a,0,TAU);return draw(p,f)}
function clip(p,f){saved(()=>{c.clip(p);f()})}
function shade(x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));
  return g;
}
function arch(f,x,y,w,h){
  const r=w/2,b=y+r;
  return draw(`M${x-r} ${y+h}V${b}C${x-r} ${y-r*.33} ${x+r} ${y-r*.33} ${x+r} ${b}V${y+h}Z`,f);
}
function sprinkle(x,y,w,h,n,size=1){
  for(let i=0;i<n;i++){
    const a=x+w*R(),b=y+h*R(),s=between(.45,1.7)*size;
    oval(pick(['#60311d31','#fffbdf61','#60311d23']),a,b,between(.7,2.6)*s,.68*s,between(-.4,.4))
  }
}

// The water lives on the harness page. Lay the print out in the coordinates
// of a 1600 by 900 key drawing, then carry it back onto the pitched sheet.
function world(x,y){
  const z=(y-450)*.03/(sin(pitch)+(y-450)*.03*cos(pitch)/126);
  return [(x-800)*.03*(1-z*cos(pitch)/126),z];
}
const berths=[[686,158,.58],[217,425,1.09]];
H.printGround(({x,W,H:h,X,Z,GQ})=>{
  c=x;
  const dot=(a,b)=>{const[u,v]=world(a,b);return [X(u),Z(v)]};
  box(shade(0,dot(0,-86)[1],0,dot(0,820)[1],'#b2e5d6','#51ced2','#139dba','#117da8','#13587d'),0,0,W,h);
  // Scissor-cut, overlapping tongues of lapis and aquamarine.
  for(let j=0;j<15;j++){
    const y=-135+j*70;
    let points=[];
    for(let i=-430;i<2220;i+=7){
      let Y=y+42*sin(i*.006+j*.9)+16*sin(i*.014+j*1.1)+3*sin(i*.08+j)+R()*5;
      points.push(...dot(i,Y));
    }
    const f=pick(['#0a71a31a','#054f9721','#a0fff328','#80efe524']);
    let p='M'+points.join(' ');
    draw(p,null,'#f4fff215',2.3);
    draw(p+'L'+W+' '+h+' 0 '+h+'Z',f);
  }
  for(let i=0;i<730;i++){
    const u=between(-60,1650),v=between(-40,940),l=between(8,125);
    const [a,b]=dot(u,v);
    draw(`M${a} ${b}q${.42*l} ${-l*.1} ${l} ${-l*.05}q${-.5*l} ${l*.008} ${-l} ${2+l*.05}Z`,
      pick(['#0f669c46','#fffdea38','#e0ffe642','#06799851']))
  }
  // The path of broken sunlight leaves still blue paper between its shoals.
  for(let i=0;i<1740;i++){
    const v=R()*760-65,u=480-v*.67+sin(v*.033)*80+(R()+R()-1)*430;
    const [a,b]=dot(u,v),r=between(.75,2.1),l=3+R()**4*24;
    const f=pick(['#f7ffda9a','#fffddbdf','#f3ffede3','#c9fbd487','#259eb789']);
    poly(f,a-l,b+1,a-l*.26,b-r,a+l,b-r,a+l*.24,b+r);
  }
  for(const [x,y,s] of berths){
    const [u,v]=world(x,y);
    at(X(u),Z(v),GQ*.03*s,0,()=>{
      oval('#09507187',0,6,87,15);
      for(const side of [-1,1]){
        saved(()=>{
          c.scale(1,side);
          draw('M68 -1Q-13 5 -230 65Q-125 27 -87 18L-159 31Q-92 12 68 -1','#f6ffeddd');
          for(let i=0;i<63;i++){
            const z=R()*210;
            oval('#edffe5ab',-z-12,(z*.24+12)*R(),2+R()*7,between(.6,2),-.17);
          }
        })
      }
    })
  }
});

// The near sail stays steerable with the harness's ?walk switch.
function cutter([x,y,s],far){
  const [u,z]=world(x,y),m=.03*s, v=m/cos(pitch);
  const outline=[[-60,0],[51,0],[74,20],[65,24],[57,24],[8,127],[4,154],
    [-28,148],[2,141],[2,134],[-62,38],[-2,28],[-2,23],[-79,23]];
  return H.piece(outline.map(([x,y])=>[x*m,y*v]),P=>{
    P.gradient(ivory,'#ffeec4',.27);
    P.draw(g=>{
      c=g; saved(()=>{
        c.scale(m,v);
        const stripe=far?'#d69132':'#ed5740';
        poly('#e6ad68',5,136,5,30,-61,38,-7,41);
        poly('#ffcf7c',9,132,60,24,46,24);
        poly(stripe,-75,78,0,75,0,93,-75,97);
        poly(stripe,11,53,62,47,62,59,11,64);
        box(navy,-.4,20,6,136);box(stripe,-35,140,38,19);
        box('#296d77',-90,-5,181,29);box(navy,-76,1,154,10);
        box(cream,-78,12,160,4);box(stripe,-82,19,170,6);
        for(let i=-55;i<=50;i+=21)oval(cream,i,6,2);
        line('#b86a36',2,6,25,64,24);
      })
    })
  },{x:u,z,bob:.055,sway:.91,sharp:!far})
}
const tender=cutter(berths[0],true), sail=cutter(berths[1],false);
H.setHero(sail);

// Print shop. Ink and fibres are baked into local card space exactly once.
// The cut edge uses the alpha difference in the key direction, never a halo.
const q=min(1.72,max(.88,H.frame.w/1600*1.09));
const stock=paperSheet({seed:912,size:512,color:'#b6b6b6',mottle:.135,grain:.13,tooth:.1,fibres:1.8});
const pulp=stock.getContext('2d').getImageData(0,0,512,512).data;
const tooth=tileNoise(512,96,rng(624));
function emboss(raw,weight,grain){
  const ctx=raw.getContext('2d'),{width:w,height:h}=raw,img=ctx.getImageData(0,0,w,h),d=img.data;
  const dx=floor(R()*512),dy=floor(R()*512),edge=max(1,round(weight*q));
  for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){
    if(!d[i+3])continue;
    const n=(((j+dy)&511)<<9)+((k+dx)&511);
    const light=weight?1-(d[i+3-(w+1)*edge*4]??255)/255:0;
    const dark=weight?1-(d[i+3+(w+1)*edge*4]??255)/255:0;
    const ink=grain*((pulp[4*n]-182)*.48+(tooth[n]-.5)*13);
    for(let t=0;t<3;t++){
      let val=d[i+t];
      val+=ink*(.65+.35*val/255);
      val+=((t===0?255:t===1?237:183)-val)*light*.53;
      d[i+t]=val+(29-val)*dark*.37;
    }
  }
  ctx.putImageData(img,0,0);
}

function cast(gap,fn,f=grape){
  saved(()=>{c.shadowColor=f;c.shadowBlur=gap*q*.92;c.shadowOffsetX=gap*q*.78;c.shadowOffsetY=gap*q;fn()})
}
// A two-colour block print on the reverse, like the endpapers in a book.
const lining=H.mk(72,72);
c=lining.getContext('2d');
for(const [x,y] of [[18,18],[54,54]])at(x,y,1,0,()=>{
  for(let j=0;j<4;j++)at(0,0,1,j*PI/2,()=>{
    poly('#9f5428',0,-15,4,-7,0,-4,-4,-7);
    oval('#ca772c',8,8,2.5)
  });
  oval('#a74e25',0,0,2)
});
for(const [x,y] of [[54,18],[18,54]])at(x,y,1,PI*.21,()=>{
  draw('M-1 -8C-13 0 -3 7 1 10Q11 0 2 -8Z','#aa5b26');
  oval('#873a21',3,-9,5,2,-.5);
});
function print(bounds,paint,{gap=9,blur=0,edge=1.25,grain=1,tint=marine,back=true}={}){
  const [x,y,w,h]=bounds,margin=ceil(6+gap*2.6+blur*3),W=ceil(q*(w+2*margin)),B=ceil(q*(h+2*margin));
  const prev=c,raw=H.mk(W,B),face=H.mk(W,B);
  c=raw.getContext('2d',{willReadFrequently:true});
  c.scale(q,q);c.translate(margin-x,margin-y);c.lineCap='round';c.lineJoin='round';
  paint();
  emboss(raw,edge,grain);
  let reverse=null;
  if(back){
    reverse=H.mk(W*.5,B*.5);c=reverse.getContext('2d');
    c.drawImage(raw,0,0,reverse.width,reverse.height);
    c.globalCompositeOperation='source-atop';
    c.fillStyle=shade(0,0,W*.25,B*.5,'#ffeebbf5','#e8b77cfa','#c88962f8');
    c.fillRect(0,0,W,B);c.globalAlpha=.25;
    c.fillStyle=c.createPattern(stock,'repeat');c.fillRect(0,0,W,B);
    c.globalAlpha=.29;
    c.scale(q*.38,q*.38);c.fillStyle=c.createPattern(lining,'repeat');c.fillRect(0,0,W*2,B*2);
  }
  c=face.getContext('2d');
  if(gap){
    cast(gap,()=>c.drawImage(raw,0,0),tint);
    cast(2.2,()=>c.drawImage(raw,0,0),'#2c1829c2');
  }
  c.drawImage(raw,0,0);
  if(blur){
    const g=raw.getContext('2d');
    g.resetTransform();g.clearRect(0,0,W,B);g.filter='blur('+q*blur+'px)';g.drawImage(face,0,0);
    c.clearRect(0,0,W,B);c.drawImage(raw,0,0);
  }
  raw.width=1;
  c=prev;
  return (up=true)=>c.drawImage(up?face:reverse,x-margin,y-margin,W/q,B/q);
}

// Each leaf has a crease in its parent's drawing. Mounted folds use the
// parent's projected bearing, so the tower rides up with the cliff, and
// the wheels never leave the moving deck.
const parts=[],hinges=[];
function hinge(delay,size=.47){
  const spring=new FlapSpring({size,jitter:between(-.55,.55)});
  hinges.push({spring,delay});
  return spring;
}
const cosFold=(spring,sway=0)=>cos((1-spring.p)*PI/2+pitch+sway*spring.p)/cos(pitch);
function fold(x,y,k,angle,fn){
  if(Math.abs(k)<.004)return;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(1,k);c.rotate(-angle);c.translate(-x,-y);
  fn(k>0);c.restore();
}
function card(bounds,x,y,delay,paint,options={}){
  const face=print(bounds,paint,options),spring=hinge(delay,options.size??min(.8,bounds[3]/450));
  const {wind=0,axis=0,move,detail}=options;
  parts.push(t=>{
    const k=cosFold(spring,wind?windSway(t,x/37,y/37,{amp:wind,heroHeight:2.5}):0);
    saved(()=>{
      if(move)move(t);
      fold(x,y,k,axis,up=>{face(up);if(up&&detail)detail(t)});
    })
  });
  return spring;
}
// Flecks of cream paper rocking on the sunlit water. Each has a fixed
// mooring separate from the small translation of the hillside.
const glints=Array.from({length:81},()=>{
  const y=between(43,585);
  return [430-.74*y+between(-264,267),y,between(2.1,12),R()*TAU]
});
function lightOnWater(t){
  for(const [x,y,r,a] of glints){
    const phase=t*1.27+a;
    const k=cos(phase)*.60+.48;
    at(x+6*sin(phase),y,1,-.066,()=>{
      poly(k>0?'#fffbd8bf':'#0085aa5e',-r,0,-1,-k*1.5,r,0,1,k*1.5);
      if(r>9)poly('#fffde6bc',-1,0,0,-k*5,1,0,0,k*5);
    })
  }
}
const climb=glideSchedule({duration:12,fps:30,holdStart:1.55,easeIn:1.82,easeOut:1.94,holdEnd:1.25});
function journey(t){
  const u=t%22;
  return u<=12?climb(u):1-smootherstep(12.45,21.65,u);
}
const carX=t=>334+665*journey(t);


// The stock is cut for a three-step inclined car. Its downhill end is turned
// toward us. The two gold lines stay horizontal in each passenger compartment.
function passenger(hat,shirt,skin,hair,style){
  oval(shirt,0,21,19,17);
  box(skin,-4,-1,9,10);
  draw('M-11 -5Q-11 -17 0 -16Q10 -16 11 -6L14 -3L11 -1Q10 7 3 7Q-11 5 -11 -5Z',skin);
  oval(hair,-4,-10,11.8,9);
  oval(hair,-10,-4,5,9,-.24);
  oval(skin,-6,-2,3,3.7);
  oval(navy,6,-5,1.45,2);
  draw('M5 2Q7 4 9 1.5',null,'#aa4332',1.1);
  if(style===1){
    oval(hair,-13,-14,6);
    poly('#f68a50',-8,6,0,10,-2,18,7,9,6,6);
    oval(sun,-7,2,1.8);
  }else if(style===2){
    oval(navy,6,-5,5,4);line(navy,2,-6,-6,7,-5);
    box(hat,-15,-19,25,7,3);oval(navy,-1,-13,15,3);
    oval(sun,4,-16,1.8);
  }else{
    box(hat,-12,-22,20,10,4);
    box(rose,-12,-16,20,3);
    oval(hat,0,-12,19,3.3);
    line(cream,1.5,-9,-20,4,-20);
    poly(cream,-8,6,-3,14,1,9,8,14,6,5,1,8);
  }
}
function badge(x,y){
  at(x,y,1,0,()=>{
    for(let i=0;i<3;i++)for(const sign of [-1,1]){
      box('#ffc967',sign>0?11:-37+i*5,-5+i*5,26-i*5,2.5,1)
    }
    oval(wine,1,2,17);oval(sun,0,0,16);oval(cream,0,0,13.5);
    draw('M-6 -4C-5 -12 7 -10 5 -3Q4 0 -6 7H6',null,wine,3.5)
  })
}
function cabin(){
  // Torsion box and the stepped skirt below the level compartments.
  poly(navy,-159,53,167,-86,167,-116,-159,21);
  poly('#49616a',-155,49,165,-88,165,-94,-155,42);
  poly('#75212a',-175,12,-121,25,165,-98,165,-191,-121,-64,-175,-40);
  for(let i=0;i<3;i++)at(-121+96*i,-96*slope*i,1,0,()=>{
    poly('#b82228',0,-36,96,-36,96,-14,0,24);
    box(shade(0,-152,40,9,'#ff5737','#ed2b21','#cb1424'),0,-142,96,145,2);
    box('#ff7852',1,-136,3,132);
    box(wine,94,-137,2,137);
    box('#ffdf8c',1,-60,93,5);
    box(cream,1,-128,94,65);
    for(let j=0;j<2;j++){
      const x=6+43*j;
      box('#a0442a',x-1,-126,40,61,6);
      const glass=box('#153643',x+1,-124,36,56,5);
      clip(glass,()=>{
        poly('#38737c',x,-114,x+39,-117,x+38,-84,x,-76);
        if(i===0&&j===0){
          box('#b65c36',x,-78,41,14);
          for(let a=0;a<5;a++){
            oval(jade,x+a*9,-81,6,3,-.7);
            oval(gold,x+a*9,-77-a%2*4,5,6,.64)
          }
          box('#e39e59',x,-74,42,3);
        }else{
          const k=i*2+j;
          at(x+18,-85,k===3?.83:1,0,()=>{
            if(k===2)c.scale(-1,1);
            passenger(k===5?'#224a56':k===2?ivory:'#ffc453',
              [null,'#f4b438','#fa7352','#72d9ce',cream,'#428aa6'][k],
              k===4||k===2?'#cf8157':'#ffc184',k===3?'#743925':'#382731',
              [0,1,0,0,1,2][k])
          });
        }
        poly('#fffadc36',x,-124,x+20,-124,x,-80);
        poly('#fffadc22',x+23,-124,x+27,-124,x+1,-67,x-2,-67)
      });
      box('#fffcdf',x-1,-68,40,2)
    }
    if(i===1)badge(48,-27);
    else{
      box('#ad1f27',11,-43,73,34,4);
      box('#ec3127',12,-41,71,33,4);
      for(let j=0;j<4;j++){
        box('#ff7043',23,-35+6*j,47,3.6,2);
        box('#93202b',22,-36+6*j,47,3,1)
      }
    }
    for(let u of [6,89])for(let v of [-7,-48,-130])oval('#ffc781',u,v,1.4);
    box('#8f1b2c',0,1,95,5);box('#ff9564',2,-2,91,1.6);
    cast(6,()=>box('#822333',-4,-144,105,11,4));
    poly('#fc5a3b',-6,-144,9,-159,99,-159,101,-144);
    line('#ffac68',2,-3,-144,99,-144);
    for(let j=0;j<5;j++)line('#d1352d',2,13+j*16,-148,22+j*16,-156);
    box('#b12b29',24,-162,43,5,2);box('#ffe1a5',23,-164,42,3,1);
    if(i) {
      poly(wine,-.5,-142,-.5,-100,-25,-103,-25,-138);
      poly('#ffab6f',-23,-128,0,-133,0,-128,-23,-122)
    }
  });
  // Fold the downhill face out from the side jamb.
  saved(()=>{
    c.translate(-183,-133);c.transform(1,-.145,0,1,0,0);
    box('#b01b2a',0,-3,63,158,8);
    box('#ffe6a7',2,9,59,73,7);
    for(let x of [6,33]){
      const p=box('#183641',x,14,23,60,5);
      clip(p,()=>{
        box('#295666',x,23,24,44);
        poly('#549395',x+25,33,x+25,57,x,66,x,55);
        poly('#ffeaba5c',x,12,x+14,12,x,54)
      });
      box('#a85338',x,73,24,3)
    }
    box('#ff9c3a',1,84,61,5);
    for(let i=0;i<3;i++)box('#6b2230',8,126+5*i,46,3);
    for(let x of [14,47]){
      oval('#711e2a',x,108,11,12);
      oval(ochre,x,106,9.5);
      oval(cream,x-1,105,6.2);
      oval('#fffdd8',x-3,103,3);
    }
    box(navy,-6,146,73,11,3);box('#486069',-6,145,71,3,1);
    box('#752030',-5,-10,72,15,6);
    box('#e63525',-5,-13,72,10,4);line('#ffac59',1.5,-2,-10,58,-10);
    box(navy,11,-10,39,16,4);
    line(cream,2.3,26,-4,27,-7,32,-7,34,-4,27,2,35,2);
  });
  line(sun,3,-120,-124,-120,6);
  line('#ffdaa1',1.4,-117,-124,-117,6);
  for(let i=0;i<2;i++)box(wine,-126,9+i*10,28,5,2);
  poly('#ff6040',-187,-145,-155,-158,-112,-159,-126,-154);
  poly('#a22128',-158,25,-122,14,-122,26,-158,39);
}
const car=print([-200,-256,392,326],cabin,{gap:16,tint:'#231632be',edge:1.55,grain:.83});
const bogie=print([-17,-17,34,34],()=>{
  oval('#212636',0,0,15);oval('#b77841',0,0,10.8);oval(navy,0,0,8.3);
  for(let i=0;i<6;i++)at(0,0,1,i*TAU/6,()=>box('#e6ab61',-1,-9,2,9));
  oval('#f9e5ae',0,0,3.6)
},{gap:2,back:false,edge:.85});
function coach(t){
  const x=carX(t);
  at(x,rail(x),1,0,()=>{
    for(const u of [-133,-97,95,131]){
      at(u,-u*slope-16.3,1,-x/13.78,()=>bogie());
    }
    car();
    // A little greeting, pinned to the open window.
    at(-12,-112,1,-.58+.52*sin(t*7)*sin(t*.72)**4,()=>{
      line('#f8ad7f',6,0,0,-2,-13);
      oval('#fcb27a',-2,-15,4.4,5);
      oval('#fcb27a',2,-14,2.7,1.8,-.8);
      box(cream,-5,-7,9,6,1);
    })
  })
}


// Faraglioni. The sky-blue arch is a real aperture. Low folded aprons of
// different colours step out towards the viewer at the waterline.
function outcrop(x,y,s,delay,kind){
  card([x-205*s,y-210*s,412*s,250*s],x,y,delay,()=>at(x,y,s,0,()=>{
    for(let i=0;i<19;i++){
      const u=between(-150,150);
      oval(i%2?'#8fe9d5':'#e9f4d7',u,between(-7,17),between(12,47),between(4,12))
    }
    oval('#4caba4',-8,3,166,16);
    const rock=kind?
      'M-178 2L-153 -35 -128 -49 -106 -141 -83 -168 -51 -164 -37 -135 -26 -130 -19 -82 23 -85 31 -143 51 -188 78 -194 103 -174 115 -119 126 -104 140 -28 177 2 108 9 36 4 27 -32C20 -65 -17 -62 -23 -26L-29 7 -120 10Z':
      'M-145 2L-102 -35 -92 -68 -56 -83 -37 -137 -14 -148 10 -138 14 -106 33 -102 46 -45 75 -51 105 -20 152 2 47 11Z';
    clip(draw(rock,'#7c9693'),()=>{
      for(let i=-180;i<155;i+=32){
        const v=between(-16,20);
        poly(pick(['#749994','#94aba0','#c1bea5','#eee0b5']),i,22,i+v,-230,i+v+39,-209,i+34,-33,i+25,3);
        poly('#ffe2a95d',i+2,19,i+v,-170,i+v+16,-103);
        poly('#456d778c',i+17,5,i+39,-92,i+35,0);
      }
      draw(rock,null,'#fff0c674',8);
      for(let j=0;j<18;j++)oval(pick(['#426c65','#659372','#a1af75']),between(-116,109),between(-158,-206),between(12,48),25);
      sprinkle(-160,-185,330,185,140,1.5)
    });
    for(let j=0;j<51;j++)oval(pick(['#fffade','#b5e4cb','#6ab7ab']),between(-177,175),between(6,25),between(2,19),between(1,3),-.05)
  }),{blur:kind?2.65:1.45,gap:9*s,grain:.78})
}
outcrop(137,187,.68,.055,1);
outcrop(327,207,.36,.095,0);
outcrop(414,223,.15,.13,0);
outcrop(872,107,.32,.11,0);

function gull(x,y,s,index){
  const wing=print([-51,-31,56,38],()=>{
    draw('M2 3 Q-29 -17 -49 -17Q-21 -29 1 -4Z',ivory);
    draw('M-49 -17Q-37 -24 -25 -22L-35 -16Z','#436474');
    draw('M-35 -16Q-16 -16 1 -4L2 3Q-17 -12 -35 -16','#cfceac');
  },{gap:3,edge:.78,back:false});
  card([x-14*s,y-12*s,27*s,24*s],x,y,.42+index*.047,()=>at(x,y,s,0,()=>{
    poly(sun,2,-4,13,-3,1,-1);oval(ivory,0,0,7,5,-.26);oval(navy,4,-2,1);
    poly(cream,-4,0,-12,6,-6,5,-4,9,1,4)
  }),{gap:10,move(t){
    const a=.46*t+index*.6;
    c.translate(102*sin(a-.96),25*cos(a*1.37)-7*index);c.translate(x,y);
    c.rotate(.32*sin(a-.8)-.16);c.translate(-x,-y)
  },detail(t){
    const w=.34*sin(4.2*t+index)*(.55+.45*sin(t*1.5));
    at(x,y,s,0,()=>{
      for(let side of [-1,1])saved(()=>{c.scale(side,1);c.rotate(w);wing()});
    })
  }})
}
gull(419,310,.82,0);gull(528,264,.57,1);gull(601,330,.92,2);

// The cliff is a pile of split, pleated limestone sheets. The lower folds
// go into blue shade. The lightest facets stay on the sea-facing edge.
function cliff(path,bounds,x,y,d,light){
  card(bounds,x,y,d,()=>{
    clip(draw(path,'#73596a'),()=>{
      const [u,v,w,h]=bounds;
      for(let i=u-80;i<u+w;){
        const b=between(65,128),j=between(-22,23),tilt=between(-65,8);
        const f=pick(['#c58761','#ecbe94','#dca778','#f3d698','#ce9271']);
        poly(f,i+tilt,v+h,i+9,v+h*.63,i+j,v-50,i+j+b,v-38,i+b*.85,v+h*.45,i+tilt+b+31,v+h+38);
        poly('#985e58',i+j+b,v-45,i+b+13,v+h*.62,i+b+tilt,v+h+15,i+tilt+b*.39,v+h-16,i+b*.7,v+h*.51);
        poly('#fff0b187',i+tilt-8,v+h,i+16,v+h*.38,i+j,v-60,i+j+b*.53,v-16);
        for(let k=0;k<8;k++){
          const a=i+R()*b,e=v+R()*h;
          poly(pick(['#fff4d472','#74323f43']),a,e,a+R()*19,e-12,a-8,e+R()*95);
        }
        i+=b-6;
      }
      box(shade(0,v,0,v+h,'#4b345000','#65365058','#233357cc'),u,v,w,h);
      draw(path,null,light,10);sprinkle(u,v,w,h,430,1.4);
    })
  },{gap:21,size:.77})
}
cliff('M588 932L596 771 612 708 646 676 661 578 604 459 664 436 690 379 770 359 803 274 873 247 922 222 988 209 1058 183 1063 186 1156 222 1300 295 1386 170 1455 108 1580 -26 1740 -20 1730 859Z',
  [389,-31,1350,976],1126,712,.13,'#fff1c08a');
cliff('M637 889L647 740 702 659 705 549 689 412 850 334 912 349 977 286 1130 252 1251 278 1632 131 1720 903Z',
  [449,126,1284,787],944,765,.195,'#ffe19c8a');

function leaf(x,y,r,a,f,veins=false){
  at(x,y,r,a,()=>{
    draw('M0 0C-.45 -.32 -.32 -.78 .06 -1.12C.19 -.94 .51 -.36 0 0Z',f);
    draw('M0 0C-.45 -.32 -.32 -.78 .06 -1.12Q-.06 -.69 0 0','#ffffaf36');
    draw('M0 -.04Q-.058 -.57 .05 -1',null,'#183e36a0',.022);
    if(veins)for(let j=0;j<3;j++){
      const v=-.23-j*.16;
      line('#fdef9360',.013,-.016,v,-.21,v-.21);
      line('#173a3079',.014,.00,v,.20,v-.24)
    }
  })
}
function spire(x,y,h,delay,far=false){
  const w=h*between(.1,.155),lean=between(-.18,.18);
  card([x-w-10,y-h-12,w*2+20,h+27],x,y,delay,()=>at(x,y,1,0,()=>{
    box('#664037',-w*.16,-h*.3,w*.32,h*.3);
    oval('#41283666',0,-2,w*.99,5);
    c.scale(w,h);
    draw('M-.04 -.04C-1.42 -.04 -1 -.51 -.36 -.86Q.02 -1.17 .45 -.84C1 -.61 1.44 -.08 -.04 -.04',pine);
    draw('M-.04 -.04C-1.42 -.04 -1 -.51 -.36 -.86Q.03 -1.12 .32 -.92L.04 -.58Z','#458452');
    draw('M0 -.04Q-.42 -.62 .13 -.984L.28 -.47Z','#1a5340');
    c.scale(1/w,1/h);
    for(let i=0;i<70;i++){
      const j=R()*.76+.11,a=between(-1,1)*w*(1.06-j*j*1.24);
      leaf(a,-j*h,between(.26,.62)*w,a/w*.66+lean,pick(a<0?['#447647','#789549','#66924a',jade]:[pine,'#336644','#16463b']))
    }
  }),{gap:10,blur:far?1.4:.3,wind:1.2})
}
function masonry(x,y,w,h,course=17){
  for(let j=y;j<y+h;j+=course){
    for(let a=x-R()*36;a<x+w;){
      const l=between(1.08,3.4)*course;
      const f=pick(['#fff2bd49','#a5574148','#fffbdc4a','#77404425','#d7874748']);
      box(f,a,j,l-1.5,course-1.25,between(1,4));
      if(R()<.45)line('#fff1be75',1.3,a+2,j+1,a+l*.8,j+1);
      if(R()<.22)line('#613c3969',1.25,a+2,j+course-2,a+l-3,j+course-2);
      a+=l;
    }
  }
}
function wall(top,x,y,w,h,d,f,depth=1){
  // A strip of olive turf folds back over the cream coping.
  card([x-15,y-21,w+33,h+50],x+w/2,y+h,d,()=>{
    const shape=top+`L${x+w} ${y+h}H${x}Z`;
    clip(draw(shape,shade(x,y,x+65,y+h,f,'#b16b51','#784452')),()=>{
      masonry(x,y-10,w+20,h+10,18*depth);
      draw(top,null,'#77393188',78*depth);draw(top,null,'#ffdf9f',60*depth);
      draw(top,null,'#9f713b',48*depth);draw(top,null,'#a6ad4a',44*depth);
      draw(top,null,'#537034',27*depth);draw(top,null,'#355738',11*depth);
      sprinkle(x,y,w,h,w*.3,1.32);
    });
    draw(top,null,'#e1ce70',3)
  },{gap:14,tint:'#341d3aa0'})
}
function bougainvillea(x,y,s,n=5){
  at(x,y,s,0,()=>{
    for(let j=0;j<n;j++){
      const u=between(-18,20),v=between(-12,15);
      oval(pine,u+4,v+4,12,10);
      for(let k=0;k<4;k++)leaf(u,v,between(8,17),R()*TAU,pick([jade,olive,'#216950']));
      for(let k=0;k<10;k++){
        const a=u+between(-10,9),b=v+between(-11,6),r=between(2.2,5.3);
        oval('#942547',a+1,b+1,r+1);
        oval(pick(['#db3156','#ff7966','#f54761','#b82652']),a,b,r);
        if(R()<.55)oval('#ffe699',a-1,b-1,1)
      }
    }
  })
}
function shutters(x,y,s,flowers){
  at(x,y,s,0,()=>{
    box('#b85b3888',-14,-4,33,50,2);
    box(cream,-14,-6,29,47);
    box('#393043',-11,-3,22,42);box('#275369',-8,2,15,33);
    poly('#71aca6',-8,2,7,2,7,8,-8,23);
    box('#ffc474',-1,-1,1.8,41);box('#7b6047',-10,15,19,2);
    for(let i of [-23,12]){
      box('#71382954',i+4,3,12,41);
      box(pine,i,-2,11.4,41);
      box(teal,i,-1,9.6,37);
      for(let j=2;j<35;j+=4)line('#83b093',1.6,i+1,j,i+8,j-.6)
    }
    box('#a76743',-17,40,36,6,2);box(ivory,-18,38,36,5,1);
    if(flowers){box(rose,-15,33,31,7);bougainvillea(0,29,.54,4)}
  })
}
function awning(x,y,w,tone){
  at(x,y,w/110,0,()=>{
    poly('#4b25357c',0,0,111,0,132,29,110,47,2,44);
    for(let i=0;i<11;i++){
      const f=i%2?cream:tone;
      poly(f,i*10,0,i*10+10.3,0,i*10+1,23,i*10-9.3,23);
      box(f,i*10-9.2,19,10.4,12,4.8)
    }
    line('#743e3855',2,-9,22,101,22);
    line(ivory,1.5,0,0,110,0)
  })
}
function pantiles(x,y,w,h){
  const cols=ceil(w/12);
  at(x,y,1,0,()=>{
    poly('#933c36',-4,3,32,-h,w+35,-h+3,w,7);
    for(let j=0;j<cols;j++){
      const a=j*w/cols,b=w/cols;
      poly(pick([rose,'#d97145','#d05335','#e2834e']),a,0,a+33,-h,a+b+32,-h,a+b,0);
      line('#ffbe74',2.1,a+.7,-1,a+33,-h);
      oval('#8e3b30',a+b*.55,1,b*.46,3)
    }
    for(let j=1;j<4;j++){
      const b=j/4;
      line('#85313488',1.6,33*b,-h*b,w+33*b,-h*b)
    }
    line('#ffad67',4,30,-h,w+33,-h);
    line('#97382e',5,-3,3,w+2,3);line('#f8ad73',2,-3,1,w,1)
  })
}
function villa(x,y,s,f,d,kind=0){
  const w=kind%2?118:166,h=kind===2?91:151,depth=52,roof=kind===3?16:38;
  card([x-(w/2+34)*s,y-(h+92)*s,(w+122)*s,(h+106)*s],x,y,d,()=>at(x,y,s,0,()=>{
    c.translate(-w/2,0);
    poly('#b7694d',w,0,w,-h,w+depth,-h-18,w+depth,-21);
    box(shade(0,-h,w,0,f,mix(f,ochre,.42)),0,-h,w,h);
    box('#fff5cd88',0,-h,5,h);
    poly('#8537336b',0,-h,w+20,-h-2,w,-h+28,0,-h+12);
    sprinkle(1,-h,w,h,76,1.25);
    for(let j=0;j<2;j++){
      box('#55303a',w+15,-h+16+j*60,16,34);box('#773c36',w+18,-h+20+j*60,14,30);
      line('#f3bb7a',3,w+11,-h+54+j*60,w+34,-h+60+j*60);
      if(h<120)break;
    }
    for(let j=0;j<(h>120?2:1);j++){
      let count=w===166?3:2;
      for(let i=0;i<count;i++)shutters((i+.5)*w/count,-h+28+j*62,.91,R()<.51);
    }
    if(kind===1||kind===2){
      awning(8,-63,w-10,kind===1?'#e45338':'#209091');
    }else{
      box('#8e483b',-7,-65,w+14,11);
      box(cream,-8,-68,w+16,8);
      for(let j=0;j<16;j++)box(navy,2+(w-4)*j/15,-89,2.7,21);
      box(navy,-3,-90,w+6,3);
      bougainvillea(w*.29,-81,.77,5)
    }
    box('#e6b17a',18,-h-62,19,56);
    box(cream,16,-h-63,13,52);box('#87412e',12,-h-66,29,8);box('#ffb26a',12,-h-67,29,3);
    poly('#a54736',w-5,-h,w+24,-h-roof,w+depth+11,-h-16,w+depth,-h-9);
    line('#f99e61',4,w+22,-h-roof,w+depth+11,-h-16);
    pantiles(-10,-h,w+17,roof);
  }),{gap:14,tint:'#4a263792'})
}


// The village wraps round the open space at the top station.
for(const [x,y,h] of [[867,360,154],[947,308,158],[975,301,195],[1098,274,178],[1138,259,214],
 [1367,220,155],[1409,233,218],[1511,186,171],[1580,211,250]])spire(x,y,h,.24+x*.00004,true);
villa(1580,196,.91,'#e98961',.26);
villa(1452,235,.81,cream,.30,1);
villa(1029,316,.74,'#fdb557',.31,1);
villa(871,364,.64,'#ffe29f',.32,2);
wall('M815 359Q880 326 995 303Q1150 253 1240 256Q1400 259 1505 215L1702 190',815,187,887,330,.34,'#d69666');
villa(1529,346,.99,'#ffbf68',.36,0);
villa(1399,340,.91,'#f69976',.39,2);
spire(1333,345,182,.41);
spire(1073,371,158,.42);
villa(1155,372,.84,'#fff4ce',.435,1);

// Inlaid blue and yellow tiles, a stippled gilt boss and a loose brass
// tongue. The hour is just short of noon when the page opens.
const bell=print([-32,-6,64,67],()=>{
  box('#824221',-3,-4,6,17);
  oval('#dd761b',1,48,5);oval(sun,0,47,4);
  draw('M-24 41Q-17 37 -16 22C-13 1 13 1 16 21Q16 36 24 41V45H-24Z','#bc621c');
  draw('M-24 41Q-17 37 -16 22C-14 5 6 4 8 21Q9 32 14 41Z','#ffb21b');
  draw('M-16 37Q-11 31 -11 20Q-9 12 -5 12L-8 36Z','#ffeb77');
  box(gold,-24,39,49,4,2);line('#fee993',2,-14,28,14,28);
  oval(cream,-3,33,2.1);
},{gap:2,edge:1.1,back:false});
function campanile(){
  const blue='#1d5263',side='#13384a';
  box(shade(-70,-140,52,-49,ivory,'#f8d599'),-64,-178,122,184);
  poly('#ba805e',58,-180,100,-196,100,-9,58,6);
  for(let i=0;i<6;i++){
    const y=-167+30*i;
    box(blue,-64,y,122,14);
    poly(side,58,y,100,y-15,100,y-1,58,y+14);
    line('#769285',1.4,-62,y,56,y);
  }
  sprinkle(-62,-169,117,168,89);
  box('#fff6de6e',-64,-171,7,175);box('#55343952',49,-170,9,174);
  for(let u of [-25,18])arch(navy,u,-54,15,41);
  // Upper gallery is a projecting cornice. A recessed return faces the bay.
  box('#f1c688',-68,-245,130,97);poly('#bf8662',62,-245,103,-257,103,-165,62,-151);
  arch('#9c5038',-3,-235,81,82);arch(cream,-5,-235,81,82);
  arch('#9f6441',-5,-230,71,77);arch(navy,-3,-227,66,74);
  arch('#d58d5a',83,-241,25,76);arch('#482e35',84,-235,21,68);
  box('#214453',80,-222,10,53);box('#974630',-36,-221,62,6);
  line('#582e26',3,84,-176,84,-203);
  for(let a of [-67,43]){
    box(ivory,a,-245,18,88);
    box('#e69c54',a+13,-242,4,86);
    box(cream,a-3,-211,24,8);box('#28908a',a-3,-212,24,3)
  }
  for(let y of [-249,-158]){
    cast(6,()=>box(cream,-77,y,145,13,1));
    poly('#c57951',68,y,111,y-13,111,y+1,68,y+13);
    box(rose,-77,y,145,4);box(ivory,-76,y+4,144,3);
    for(let u=-73;u<66;u+=11)box('#c48955',u,y+10,6,5,1)
  }
  const dome=draw('M-68 -250C-65 -277 -51 -297 -6 -316Q43 -298 64 -250Z','#177980');
  clip(dome,()=>{
    for(let j=0;j<7;j++)for(let i=-6;i<=6;i++){
      const x=i*15+j%2*7-4,y=-317+11*j;
      poly(j%2?gold:cream,x,y-8,x+7,y,x,y+8,x-7,y);
      poly(j%2?'#fb9630':'#54b8b0',x,y-5,x+4,y,x,y+5,x-4,y)
    }
    poly('#142f5799',-6,-318,84,-310,83,-233,34,-235,22,-277);
    for(let a of [-64,-36,32,64])draw(`M-6 -315Q${a} -292 ${a} -250`,null,'#f9d37c',2.7)
  });
  box('#155362',-70,-257,138,8,2);
  line('#ffba4b',3,-67,-256,64,-256);
  line('#794432',4,-6,-313,-6,-350);line('#834431',4,-17,-342,5,-342);
  line('#ffd95c',2,-8,-313,-8,-350);
  oval('#db7120',-6,-317,10);oval(gold,-8,-320,7);
  cast(7,()=>oval('#914c31',-5,-99,40));
  oval(cream,-6,-100,39);oval('#cb793a',-6,-100,36);oval('#16747e',-6,-100,33);
  at(-6,-100,1,0,()=>{
    for(let j=0;j<24;j++)at(0,0,1,j*TAU/24,()=>oval(j%2?gold:cream,0,-30,1.6));
    oval(ivory,0,0,27);
    for(let j=0;j<12;j++)at(0,0,1,j*PI/6,()=>box(navy,-1.6,-26,3.2,j%3?4:7));
    line(navy,3,0,0,0,-14);
    oval(sun,0,0,4)
  });
}
card([-84,-358,205,378],0,0,.46,campanile,{gap:16,edge:1.65,
  move(){c.translate(1254,430)},
  detail(t){
    const a=t%22,beat=a-10.4;
    at(-4,-217,1,beat>0?.38*sin(beat*9)*sin(min(1,beat/2.9)*PI):0,()=>bell());
    at(-6,-100,1,-.6*(1-smootherstep(2,10.4,a))-.6*smootherstep(17,22,a),()=>{
      line(navy,2.6,0,4,0,-22);oval(rose,0,0,3.2)
    })
  }
});
wall('M769 605L792 477Q781 452 862 411Q967 398 1066 372Q1130 400 1230 411Q1378 432 1486 360L1712 307',753,300,959,379,.50,'#ffdb94');


// Two little points at the ends, a folded half of ochre peel, pores in
// loose groups. Use the same die for the tiny fruit and the framing bough.
function lemon(x,y,r,a){
  at(x,y,r,a,()=>{
    const rind=draw('M-.1 -1.09Q.02 -1.26 .15 -1.05C.32 -.87 .79 -.81 .82 -.11C.86 .76 .31 .76 .15 1.06Q.04 1.31 -.12 1.13C-.33 .84 -.86 .76 -.86 .04Q-.87 -.67 -.34 -.85Z','#ed8d12');
    clip(rind,()=>{
      draw('M-.1 -1.09Q.02 -1.26 .15 -1.05C.32 -.87 .66 -.73 .68 -.14Q.67 .56 .02 .95L-.24 1.31L-1 .84L-1 -1Z',shade(-.5,-.8,.25,.87,'#fff06a',gold,'#ffc021'));
      draw('M-.72 .47Q-.88 -.38 -.36 -.78Q-.03 -1.01 .22 -.75Q-.55 -.43 -.72 .47','#fff27e');
      draw('M.27 .8Q.70 .1 .52 -.56Q.86 -.08 .57 .46Z','#ffbf21');
      for(let j=0;j<23;j++){
        const v=R()*1.35-.69;
        oval(j%3?'#b671144c':'#fffcad91',between(-.69,.74),v,between(.012,.042),.024,.7)
      }
      oval('#fff9b0',-.42,-.36,.072,.17,.62);
      oval('#fffaa6',-.54,-.1,.057)
    });
    poly('#6d7328',0,-.93,-.26,-.88,-.07,-1.04,-.08,-1.22,.06,-1.23,.1,-1.03,.27,-.91);
  })
}
function blossom(x,y,s){
  at(x,y,s,R(),()=>{
    oval('#203b338f',.2,.23,1);
    for(let j=0;j<5;j++)at(0,0,1,j*TAU/5,()=>{
      oval('#efd5a0',0,-.55,.37,.6,.1);
      oval(ivory,-.025,-.61,.32,.54,.13)
    });
    oval(sun,0,0,.35);oval('#ffe982',-.09,-.1,.21);
    for(let j=0;j<6;j++)oval('#b97038',.24*sin(j*1.05),.24*cos(j*1.05),.043)
  })
}
function bunch(x,y,s,f,fruit){
  at(x,y,s,0,()=>{
    // A dark serrated paper fan, a medium facing plane and the sunlit lip.
    const shape=new Path2D;
    for(let j=0;j<12;j++){
      const a=j*TAU/12,r=between(.76,1),b=between(15,24);
      shape.moveTo(47*r*sin(a)+b,35*r*cos(a));
      shape.ellipse(47*r*sin(a),35*r*cos(a),b,b*.96,0,0,TAU);
    }
    cast(6,()=>draw(shape,pine),'#102837ab');
    oval(pine,0,1,50,38);oval(f,-5,-7,46,35);
    for(let j=0;j<23;j++){
      const a=TAU*j/23+R()*.24,u=sin(a)*between(21,46),v=-cos(a)*between(14,31);
      const tone=pick(v+u*.25<0?[olive,'#58903e','#629846',jade,'#426e32']:[pine,'#186044','#397735',f]);
      leaf(u,v,between(19,34),a+between(-.86,.86),tone);
    }
    for(let j=0;j<9;j++){
      const a=between(-2.1,2.1);
      leaf(between(-25,27),between(-9,32),between(17,35),a,pick(['#277146',f,'#4c8237',jade]))
    }
    if(R()<.87){
      const u=between(-40,33),v=between(-19,12);
      for(let i=0;i<3;i++)blossom(u+R()*17,v+R()*17,between(3,6.4))
    }
    for(let j=0;j<fruit;j++){
      const a=between(-.83,.83),u=(j-(fruit-1)/2)*34+between(-7,6),v=between(-9,20);
      const r=between(14,18);
      leaf(u+1,v-9,between(15,28),-1.56+a,olive);
      cast(4,()=>lemon(u,v,r,a),'#102b24bc');
      leaf(u+sin(a)*r,v-cos(a)*r,between(12,21),1.2+a*.4,pick([jade,'#528338']))
    }
  })
}
function citrus(x,y,s,d,blur=0){
  const f=pick(['#487e3a','#397847','#115c45','#49753a']),h=between(.86,1.11);
  card([x-147*s,y-244*s,294*s,257*s],x,y,d,()=>at(x,y,s,0,()=>{
    oval('#31212972',4,0,48,7);
    draw('M-16 0L-9 -34 -19 -69 -67 -110 -13 -86 18 -128 5 -75 62 -112 16 -55 6 -25 14 0Z','#603827');
    poly('#b66a37',-14,0,-8,-28,-14,-74,-60,-105,-3,-69,-4,-18,-6,0);
    poly('#975033',2,-40,10,-70,54,-107,13,-64);
    line('#ffb864',2,-11,-10,-7,-33,-11,-59);
    for(let i=0;i<15;i++){
      leaf(between(-49,40),between(-3,3),between(9,29),between(-1.7,1.7),pick([olive,pine,jade,'#658e35']))
    }
    const n=R()<.45?1:-1;
    bunch(48*n,-111*h,.95,f,1);
    bunch(-56*n,-97*h,1.02,f,2);
    bunch(-14*n,-149*h,1.05,f,2);
    bunch(15*n,-82*h,.98,f,2);
  }),{wind:1.23,blur,gap:s*15,tint:'#282238aa'})
}

for(const [x,y,s] of [[678,520,.65],[744,506,.75],[840,448,.53],[930,424,.55],[979,414,.48]])citrus(x,y,s,.53+R()*.03);
spire(785,452,149,.53);
citrus(818,494,.62,.61);
for(const [x,y,h] of [[-2,763,353],[38,764,285],[121,794,186]])spire(x,y,h,.56);
citrus(48,762,1.02,.59);citrus(136,774,.76,.64);

// A small brass signal at the passing post. Its arm clears just before
// the front bogie reaches the post, and returns as the rear bogie passes.
const signal=print([-13,-13,66,25],()=>{
  box(navy,-9,-9,58,18,4);box(cream,-5,-7,52,13,3);
  box(vermilion,23,-7,14,13);oval(ochre,0,0,7);oval(cream,-2,-2,3)
},{gap:3,back:false});
function semaphore(t){
  at(460,rail(460)-20,1,0,()=>{
    box(navy,-5,-92,10,98,2);box('#ffc975',-4,-91,3,93);
    box('#995835',-10,-16,19,18,2);
    oval(ochre,0,-92,7);oval(gold,-1,-94,4);
    const x=carX(t);
    const lift=smootherstep(1.34,1.96,t%22)*(1-smootherstep(678,736,x))*(1-smootherstep(20.9,21.8,t%22));
    at(0,-77,.88,-.99*lift,()=>signal());
  })
}
card([1092,226,142,245],1195,428,.595,()=>{
  clip(box('#a4654c',1134,318,68,128),()=>masonry(1134,318,64,101,14));
  box(cream,1130,315,75,13);box('#824937',1127,314,80,5);
  for(let j=0;j<5;j++){
    box(navy,1140+j*14,282,3,33);oval(gold,1142+j*14,282,3)
  }
  line(navy,3,1138,284,1198,284);
  box('#9b573c',1168,347,32,108);
  arch('#442937',1181,365,16,49);
  box(cream,1168,416,35,8);
},{gap:7});

// Viaduct. Each opening has a shaded soffit, individual tapering voussoirs,
// a keystone, a sprung arch and a narrow footing. A continuous ramp hinges
// with the arcade, and the car is pinned to the upper crease of that ramp.
function span(x,w,index){
  at(x,rail(x),1,0,()=>{
    const r=w*.375,b=w/2,h=155,foot=362;
    const rim=(a,extra=0)=>{
      const u=b-(r+extra)*cos(a);
      return [u,h-(r+extra)*sin(a)-slope*u]
    };
    const archPts=Array.from({length:37},(_,j)=>rim(j*PI/36));
    const die='M-1 '+foot+'V10L'+(w+1)+' '+(10-(w+1)*slope)+'V'+(foot-slope*w)+'H'+(b+r)+'L'+
      archPts.slice().reverse().flat().join(' ')+'V'+foot+'Z';
    at(19,-2,1,0,()=>{
      draw(die,'#6e3b45');
      clip(new Path2D(die),()=>{
        for(let j=0;j<23;j++)line('#b0684b',2,0,j*17+21,w,j*17+17);
        draw(die,null,'#46243962',19)
      });
    });
    clip(draw(die,shade(0,-70,30,291,'#ffdc99','#eab16e','#b46e52','#88504a')),()=>{
      masonry(-12,-105,w+56,545,19);
      sprinkle(-5,-80,w+8,423,114);
      poly('#ffd994a4',0,24,10,24,10,412,0,412);
      poly('#843c3d55',b-r-9,h-17,b-r+1,h-16,b-r,411,b-r-9,411);
      line('#78373790',17,-1,40,w,40-slope*w);
    });
    const n=17;
    for(let j=0;j<n;j++){
      const a=PI*j/n+.005,k=PI*(j+1)/n-.005;
      const boss=j===(n-1)/2,m=boss?24:16;
      poly('#854137',...rim(a,-1.7),...rim(k,-1.7),...rim(k,m+2),...rim(a,m+2));
      poly(boss?'#fff6c8':pick([cream,'#ffdd9c','#f9c57e','#ffebba']),...rim(a),...rim(k),...rim(k,m),...rim(a,m));
      line('#ffe7bd',1.8,...rim(a),...rim(a,m));
    }
    for(const u of [b-r,b+r]){
      const v=h-u*slope;
      box('#95523b',u-r*.14,v-4,r*.28,14);
      box('#ffdf9b',u-r*.14-1,v-5,r*.28+2,8);
      box(ivory,u-r*.14-1,v-5,r*.28+2,2)
    }
    if(index>0){
      box('#a86144',-26,144,57,16);
      box('#f1be76',-28,142,58,10);box(cream,-28,142,58,3);
      arch('#955137',1,68,15,48);arch('#63313b',2,71,11,43);
      poly('#a25e43',1,113,16,128,1,143,-14,128);
      poly(cream,0,112,14,126,0,140,-14,126);
      poly('#0e6878',0,115,11,126,0,137,-11,126);
      for(let j=0;j<4;j++)at(0,126,1,j*PI/2,()=>oval('#f9c750',0,-5,1.9,3.8));
      oval(cream,0,126,2.1);
    }
  })
}
const viaduct=hinge(.56,.69),road=hinge(.67,.55),cab=hinge(.83,.5);
const arcades=print([-88,290,1310,710],()=>{
  for(let j=0;j<6;j++)span(-76+j*207,207,j);
},{gap:18,edge:1.55,grain:1.02});
// Cast the inner shade independently. Baking even translucent ink across
// an opening would turn the shadow silhouette into a solid wall.
const reveals=print([510,340,682,507],()=>{
  for(let j=3;j<6;j++){
    const x=-76+207*j;
    at(x,rail(x),1,0,()=>{
      draw('M25 235V144C25 38 182 -26 182 78V226Z',
        shade(70,11,128,224,'#172146b0','#1e2a5666','#24355900'))
    })
  }
},{edge:0,gap:0,grain:0,back:false});
const roadbed=print([-88,276,1280,639],()=>{
  function course(a,b,f){
    poly(f,-80,rail(-80)+a,1170,rail(1170)+a,1170,rail(1170)+b,-80,rail(-80)+b)
  }
  course(1,40,'#743a31');course(7,33,'#de9957');course(3,18,cream);course(25,28,'#ffcd8b');
  for(let x=-75;x<1169;x+=34){
    line('#c58153',1.35,x,rail(x)+6,x+3,rail(x)+17);
    box('#884733',x-5,rail(x)+33,10,6)
  }
  course(-27,4,navy);course(-22,0,'#523539');
  for(let x=-72;x<1157;x+=19){
    const y=rail(x);
    poly('#b27543',x-10,y-21,x,y-25,x+13,y-3,x+4,y+1);
    line('#e2b270',1.5,x-9,y-21,x+4,y-1)
  }
  course(-27,-23,'#f6d193');course(-14,-11,'#768286');course(-6,1,navy);
  course(-3,.6,'#ffe4a6');
  for(let x=-42;x<1167;x+=66){
    oval(navy,x,rail(x)-12,6);
    oval('#daa569',x-1,rail(x)-13,3.8);oval('#fff3c1',x-2,rail(x)-13,1.4)
  }
},{edge:1,gap:7,tint:'#3d2538bc'});
parts.push(t=>{
  const k=cosFold(viaduct),z=cosFold(road),a=-atan(slope);
  // The sheared drawing is parallel to the rails at every crease.
  const y0=rail(647),base=y0+272;
  fold(647,base,k,a,up=>{if(up)reveals();arcades(up)});
  saved(()=>{
    const dh=272*(1-k)/(1+slope*slope);
    c.translate(dh*slope,dh);
    fold(647,y0,z,a,up=>{if(up)semaphore(t);roadbed(up)});
    const x=carX(t);
    fold(x,rail(x),cosFold(cab),a,up=>{
      if(up)coach(t);else at(x,rail(x),1,0,()=>car(false))
    })
  });
});


// A lattice over the lemon garden. White uprights alternate with hanging
// vines. The slats end in little projecting square tabs.
function pergola(x,y,s,d){
  card([x-34*s,y-147*s,318*s,177*s],x+97*s,y,d,()=>at(x,y,s,0,()=>{
    for(let i=0;i<=4;i++){
      const u=i*54;
      box('#b67352',u+6,-96,8,96);
      box(cream,u,-96,8,96);
      box('#9d5c48',u-4,-14,19,14);box(ivory,u-5,-21,18,11);
      box(olive,u-4,-77,18,6)
    }
    poly('#664637',-10,-93,28,-124,254,-124,217,-93);
    box('#e1ab6e',-9,-100,248,11);box(ivory,-12,-101,247,5);
    for(let j=0;j<14;j++){
      const u=j*18;
      poly('#ffedbd',u-15,-97,u+22,-127,u+30,-127,u-7,-97);
      box('#a7603d',u-16,-97,10,6)
    }
    for(let i=0;i<13;i++){
      const a=R()*201,v=between(7,47);
      for(let j=0;j<8;j++){
        const u=between(-15,21);
        leaf(a+u,-104+R()*v,between(11,24),between(-1.5,1.7),pick([jade,olive,pine]))
      }
      if(i%2===0)lemon(a,-89+v*.46,10,between(-1,1));
    }
    bougainvillea(197,-102,1.22,7);bougainvillea(37,-97,1,5);
  }),{tint:'#4322299e',gap:9})
}
function festoon(x,y,len,drop){
  const f=i=>drop*(4*i*(1-i))-.06*i*len;
  card([x-22,y-33,len+47,drop+95],x,y,.73,()=>at(x,y,1,0,()=>{
    let path='M0 0';
    for(let i=1;i<=20;i++)path+='L'+len*i/20+' '+f(i/20);
    draw(path,null,'#38333b',1.8);
    for(let i=0;i<6;i++){
      const v=.09+i*.15;
      at(v*len,f(v),1,atan((4-8*v)*drop/len-.06),()=>{
        const tone=pick([ivory,'#ffa739','#e9574b','#7ebcb9']);
        if(i%3){
          draw('M-7 1L-12 1L-18 9L-12 13L-9 10V23L9 25V10L13 13L18 7L11 1H6Q0 6 -7 1',tone);
          if(i===1||i===4)for(let j=0;j<3;j++)box('#276883',-9,10+j*5,18,2.6)
        }else{
          poly(tone,-12,0,11,0,14,35,-11,37);
          line(rose,2,-10,31,13,29)
        }
        for(let a of [-7,7])box('#9c613e',a,-3,2.4,7)
      })
    }
  }),{wind:1.4,gap:4})
}
festoon(1381,288,177,23);
pergola(1281,514,.87,.815);
citrus(1574,461,.92,.82);
citrus(1499,529,.86,.84);
citrus(1255,510,.55,.86);
wall('M1099 571Q1150 509 1284 490Q1420 486 1492 449Q1568 418 1707 418',1099,410,608,326,.87,'#e9ac75');

function cascade(x,y,s,d){
  card([x-60*s,y-48*s,148*s,176*s],x,y,d,()=>at(x,y,s,0,()=>{
    for(let i=0;i<9;i++){
      const a=R()*80-34,b=(1-Math.abs(a)/55)*between(51,119);
      draw(`M${a} -6q37 26 6 ${b}`,null,pine,4);
      for(let j=0;j<11;j++){
        const v=R();leaf(a+13*sin(v*PI),v*b,between(8,21),between(1.2,4.3),pick([pine,jade,olive]))
      }
    }
    for(let i=0;i<6;i++)bougainvillea(between(-27,39),between(0,29),between(.6,1.3),5);
    bougainvillea(20,61,.7,6)
  }),{gap:9,wind:1.42})
}
cascade(1415,465,.71,.904);
cascade(1560,433,1.23,.92);
citrus(1164,604,.77,.951);
citrus(997,630,.57,.961);
citrus(1468,566,.69,.97);
citrus(1590,593,1.16,.99);
citrus(1408,662,.74,1);
wall('M750 746Q826 658 958 637Q1150 606 1260 564Q1335 528 1485 550L1705 507',
  750,495,955,444,1.015,'#ffd692');
cascade(937,646,.75,1.04);

// A switchback flight of steps from the lower grove to the pergola.
function scala(x,y,n,dx,dy,w,d){
  const width=w+Math.abs(dx)*n+56,h=dy*n+38;
  card([x-26+min(0,dx*n),y-dy*n-36,width,h+39],x,y,d,()=>at(x,y,1,0,()=>{
    for(let j=n-1;j>=0;j--){
      const u=j*dx,v=-j*dy;
      const len=w-1.6*j;
      poly('#cc794d',u,v,u+len,v,u+len,v+dy,u,v+dy);
      poly('#fff1c2',u,v,u+dx,v-dy*.57,u+dx+len,v-dy*.57,u+len,v);
      line('#ffda99',2,u,v,u+len,v);
      if(j%2===0)for(let a=10;a<len;a+=16){
        poly('#256879',u+a-4,v+6,u+a,v+2,u+a+4,v+6,u+a,v+10)
      }
      for(let a of [u-9,u+len-2]){
        box('#b67559',a,v-12,15,dy+13);
        box('#ffdea2',a,v-18,14,17);
        box(ivory,a,v-19,14,5)
      }
    }
  }),{gap:9,tint:grape})
}
scala(1217,676,12,7,13,99,1.05);
scala(1305,806,11,-8,12,108,1.085);
citrus(1495,774,.90,1.08);
citrus(1611,738,1.13,1.10);
citrus(1119,707,.67,1.105);
citrus(1024,777,1.03,1.12);
citrus(836,780,.66,1.114);
citrus(694,817,.93,1.128);

// The bases of the piers disappear among rocky shelves, successive trees,
// then a screen of out-of-focus greenery immediately in front of the lens.
cliff('M238 986L281 917 326 898 389 887 428 858 497 861 559 799 639 802 707 799 782 792 947 817 1238 872 1716 838 1720 988Z',
  [226,627,1510,373],867,942,1.13,'#ffe49a99');
wall('M449 894Q527 809 684 782Q761 768 826 746Q901 720 1005 757Q1087 794 1178 787Q1468 748 1717 694',
  449,690,1268,295,1.146,'#e5a567');
cascade(886,744,1.07,1.17);
citrus(616,871,.74,1.19,1.25);
citrus(565,903,.82,1.214,1.12);
citrus(766,953,1.12,1.226,1.53);
citrus(985,1028,1.11,1.24,1.84);
citrus(1189,987,1.02,1.22,1.55);
citrus(388,943,.72,1.233,1.61);
citrus(84,995,1.01,1.237,1.85);

// Two asymmetrical close boughs, each assembled around its own cut branch.
// The foliage has wider folds and a shorter focal distance than the orchard.
function nearBranch(x,y,scale,side,d){
  card([x+(side<0?-696:-205)*scale,y-384*scale,912*scale,482*scale],x,y,d,()=>at(x,y,scale,0,()=>{
    c.scale(side,1);
    draw('M-122 18Q2 -182 217 -158Q405 -154 534 -20Q399 -136 228 -136Q6 -132 -62 64Z','#502d25');
    draw('M-111 -3Q46 -198 271 -149',null,'#9a5930',10);
    for(let i=0;i<30;i++){
      const u=between(-80,470),v=-157+(u-165)**2*.00136;
      const a=between(-1.55,1.96)+(i%2?0:PI);
      leaf(u,v,between(85,184),a,pick([jade,pine,'#366c35','#558245','#053d38']),true)
    }
    for(const [u,v,r,a] of [[49,-182,73,-.73],[182,-166,74,.42],[333,-99,55,-.95],[430,-12,62,.53]]){
      cast(13,()=>lemon(u,v,r,a),'#082a26c6');
      cast(7,()=>leaf(u+sin(a)*r,v-cos(a)*r,96,between(.4,1.27),pick([olive,jade,'#418336']),true),'#0d352c8c')
    }
    cast(11,()=>leaf(239,-2,184,-1.51,'#144c3a',true));
    leaf(240,-8,168,1.86,jade,true);
    blossom(273,-150,26);blossom(228,-169,15);blossom(93,-47,27);
    blossom(383,-59,17);blossom(54,-71,16);
  }),{gap:13,blur:side===1?3.75:2.55,wind:1.31,tint:'#13282a96'})
}
nearBranch(-16,951,.78,1,1.29);
nearBranch(1636,908,.89,-1,1.35);

// On the last ledge a cat follows the carriage. A basket on the coping
// echoes the load behind the downhill window. Both sit on a shallow return.
const tail=print([-6,-29,48,44],()=>{
  draw('M0 0Q18 10 29 0Q35 -6 26 -15Q22 -21 27 -23',null,'#172f3b',7);
  draw('M26 -15Q22 -21 27 -23',null,cream,6)
},{gap:3,back:false});
function lookout(){
  oval('#7a353080',2,1,70,8);
  poly('#ae6344',-84,6,70,6,82,-3,-58,-3);
  poly(cream,-84,3,67,3,85,-5,-61,-5);line(ivory,2,-84,3,64,3);
  // Willow picking hod
  at(-36,-2,1,0,()=>{
    draw('M-24 -18C-28 -62 27 -70 23 -17',null,'#884325',5);
    draw('M-24 -18C-28 -62 27 -70 23 -17',null,'#efa449',2);
    oval('#843a25',0,-25,33,9);
    for(let j=0;j<9;j++){
      const x=between(-23,23);
      leaf(x,-25,19,between(-1.68,1.53),pick([olive,jade,pine]));
    }
    for(const [x,y] of [[-11,-36],[1,-38],[15,-30],[-23,-31],[-12,-26],[4,-28]])lemon(x,y,9,between(-1,1));
    poly('#9d4d2c',-32,-25,31,-25,22,0,-22,0);
    for(let j=0;j<7;j++)line('#d28942',4,(j-3)*8,-24,(j-3)*6,-1);
    for(let j=0;j<4;j++)line('#fac46b',2.4,-31+2*j,-22+6*j,30-1.9*j,-22+6*j);
    box('#ffdc86',-34,-27,67,6,2);box('#a45e2f',-23,-4,46,5,1)
  });
  // The profile, white bib and paws are separate cuts in the dark stock.
  at(28,-3,1,0,()=>{
    draw('M-10 0Q-14 -22 -7 -36L7 -40Q25 -24 22 -9Q24 0 12 0Z','#18303c');
    draw('M-11 -32Q-16 -18 -7 -14L-7 -1H-2L1 -25Z',cream);
    draw('M-15 -60L-5 -54L5 -61L8 -48Q14 -34 -6 -30L-19 -37L-15 -45Z','#163039');
    poly('#e37f60',1,-53,4,-58,4,-51);
    oval(sun,-11,-45,2.8,3.6);oval(navy,-12,-45,1,2.3);
    poly('#eda18a',-19,-39,-14,-38,-18,-36);
    box('#e53828',-10,-33,19,4,1);oval(sun,-8,-28,2.7);
    oval(cream,-11,-1,5,2.4);oval(cream,4,-1,6,2.4)
  })
}
card([-96,-73,201,95],0,0,1.212,lookout,{gap:6,move(){c.translate(1118,786)},
  detail(t){at(44,-10,1,-.36+.28*sin(t*2.4),()=>tail())}
});

// Latch the whole theatre to the fixed-step spring tick of the first sail.
// The two pending wait times give the direction of a newly queued gesture,
// including a reversal halfway through a fold. No wall clock drives the art.
let time=0,elapsed=0,open=true;
const drive=tender.spring, tick=drive.step.bind(drive),reset=drive.reset.bind(drive);
drive.reset=p=>{
  time=elapsed=0;open=true;
  for(const {spring} of hinges)spring.reset(0);
  return reset(p);
};
drive.step=dt=>{
  if(tender.pending&&sail.pending){
    const raising=tender.wait<sail.wait;
    if(raising!==open){open=raising;elapsed=0}
  }
  tick(dt);time+=dt;elapsed+=dt;
  for(const {spring,delay} of hinges){
    if(elapsed+1e-8>=(open?delay:.085+(1.35-delay)*.54))spring.set(open?1:0);
    spring.step(dt);
  }
};
H.decks.push({z:12,draw(){
  c=H.g;
  // A deck may follow a transformed sprite. Establish page space explicitly.
  c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  const [a,b]=H.proj(0,0,0), s=(H.proj(48,0,0)[0]-a)/1600;
  const u=journey(time),zoom=1.02+.068*sin(PI*u)+.024*u;
  c.translate(a,b);c.scale(s,s);
  saved(()=>{c.translate(-800,-450);lightOnWater(time)});
  // The landscape master keeps its long shot. A narrower viewer frame
  // travels further with the car instead of cutting off both termini.
  const A=H.frame.aspect;
  const turn=smootherstep(1.76,.89,A),tight=min(1,max(0,(1-A)*2.3));
  const scale=zoom*(1+(.422-.72*(A-.5625))*tight);
  const cx=800+(u-.5)*29+turn*((carX(time)-800)+80*u);
  c.translate(0,(.5-H.frame.focusY)*c.canvas.height/s+(H.view.focus-.5)*900);
  c.scale(scale,scale);
  c.translate(-cx,-450+(u-.5)*16+turn*16*(u-.5)-tight*5);
  for(const part of parts)part(time);
}});
H.start();
