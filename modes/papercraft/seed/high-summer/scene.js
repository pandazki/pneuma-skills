import {createHarness2D} from './harness-2d.js';
import {rng} from 'papercraft/lib/paperkit-2d.js';
import {FlapSpring} from 'papercraft/lib/paper-motion.js';

const H=createHarness2D({play:false, aspect:'16:9',ground:'#56bfca',shadow:'#133947',
  grade:'saturate(1.04)',view:{pitch:40,across:48,dist:120,focus:.51,band:.45,maxBlur:5}});
const R=rng(711), pick=a=>a[Math.floor(R()*a.length)], pi=Math.PI;
const cream='#fff0ca', ivory='#fff9df', gold='#ffda34', ink='#193b46', pine='#143f40',
  leaf='#276452', lime='#91ab48', tile='#cc6440', red='#ed3828', wine='#972d28';
let c;
function path(d,f,stroke,w=1){
  const p=typeof d==='string'?new Path2D(d):d;
  if(f){c.fillStyle=f;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  return p
}
function poly(f,...a){return path('M'+a.join(' ')+'Z',f)}
function rect(f,x,y,w,h,r=0){const p=new Path2D();p.roundRect(x,y,w,h,r);return path(p,f)}
function oval(f,x,y,w,h=w,a=0){const p=new Path2D();p.ellipse(x,y,w,h,a,0,2*pi);return path(p,f)}
function line(f,w,...a){path('M'+a.join(' '),null,f,w)}
function at(x,y,s,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function clip(p,fn){c.save();c.clip(p);fn();c.restore()}
function shadow(blur,dx,dy,col,fn){
  c.save();c.shadowColor=col;c.shadowBlur=blur*q;c.shadowOffsetX=dx*q;c.shadowOffsetY=dy*q;fn();c.restore()
}
const q=Math.max(1,Math.min(2,H.frame.w/1600*1.2));
H.printGround(({x,W,H:h,GQ,X,Z,drifts})=>{
  c=x;
  const wash=x.createLinearGradient(0,Z(-23),0,Z(20));
  ['#bce6d6','#72d3cf','#26aabd','#167fa2','#12678b'].forEach((f,i)=>wash.addColorStop(i/4,f));
  rect(wash,0,0,W,h);
  for(let i=0;i<340;i++){
    const a=R()*W,b=R()*h,l=35+R()*260;
    path(`M${a} ${b}q${l*.4} -12 ${l} -4q${-l*.48} -1 ${-l} 12Z`,pick(['#fffadd19','#07779616','#047b9b11']))
  }
  drifts((a,b)=>oval(pick(['#ffffff84','#ecffdfb0','#0086a34d']),a,b,2+R()*14,1+R()*1.3,-.065),{n:5300,outside:.055});
  // Broken wakes are printed in the sea, in the sail hinges' world coordinates.
  for(const [u,v,s] of [[-15.6,-4.8,1],[-20.1,5.7,.56]]){
    at(X(u),Z(v),GQ*s,0,()=>{
      oval('#085d8685',.18,.14,1.96,.32);
      path('M1.65 0Q-1 .18 -8 2Q-3 .28 1.65 0M1.65 0Q-1 -.21 -7 -1.64Q-2 -.85 1.65 0','#ecffebb5');
      for(let j=0;j<63;j++){
        const t=R()*7;
        oval('#eafff0bc',-t-.6,(R()-.47)*(.6+t*.5),.06+R()*.22,.048)
      }
    })
  }
});
// Two folded lateen sails. The larger is the harness subject.
function sail(x,z,s){
  const pts=[[-1.5,0],[1.25,0],[1.65,.55],[.16,.55],[.12,4.65],[-1.49,.78],[-.06,.61],[-.06,.47],[-1.8,.47]];
  return H.piece(pts.map(([x,y])=>[x*s,y*s]),P=>{
    P.gradient(ivory,cream,.2);
    P.draw(g=>{c=g;at(0,0,s,0,()=>{
      rect(ink,-2,0,4,.55);rect(red,-2,.34,4,.12);
      poly('#eac892',.1,.55,.1,4.6,-.34,.61);
      rect(tile,-1,3,2,.32);rect(tile,-1,3.45,2,.12);
      rect(ink,.035,.5,.06,4.3);
    })})
  },{x,z,bob:.058,sway:.6,sharp:true})
}
const boat=sail(-15.6,-4.8,1);
H.setHero(boat);
const skiff=sail(-20.1,5.7,.56);

// Cut and print registered layers once. Each plate has its own local hinge,
// fibrous face, warm reverse, directional cut edge and soft cast silhouette.
const paper=H.mk(384,384), pc=paper.getContext('2d'), pixels=pc.createImageData(384,384);
for(let i=0;i<pixels.data.length;i+=4){
  const v=126+(R()+R()-1)*68;
  pixels.data.set([v+3,v+1,v-2,255],i)
}
pc.putImageData(pixels,0,0);c=pc;
for(let i=0;i<4700;i++){
  const x=R()*384,y=R()*384;
  line(R()<.5?'#fff4ce53':'#35252636',R()+.3,x,y,x+R()*9-4,y+R()*5-2)
}
const plates=[];
function card(box,pivot,delay,draw,{gap=9,blur=0,move,tilt=0}={}){
  const [x,y,w,h]=box,pad=Math.ceil(8+gap*2+blur*3);
  const canvas=()=>H.mk((w+2*pad)*q,(h+2*pad)*q);
  const raw=canvas();c=raw.getContext('2d');c.scale(q,q);c.translate(pad-x,pad-y);
  c.lineJoin='round';c.lineCap='round';draw();
  c.globalCompositeOperation='source-atop';
  c.globalAlpha=.28;c.translate(R()*310,R()*310);
  c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(x-pad-320,y-pad-320,w+640+2*pad,h+640+2*pad);
  const face=canvas(),back=canvas();
  function mask(dst,color){
    const g=dst.getContext('2d');g.drawImage(raw,0,0);g.globalCompositeOperation='source-in';
    g.fillStyle=color;g.fillRect(0,0,dst.width,dst.height);g.globalCompositeOperation='source-over';return g
  }
  const b=mask(back,'#ccaa77');
  b.globalCompositeOperation='source-atop';b.globalAlpha=.32;b.fillStyle=b.createPattern(paper,'repeat');b.fillRect(0,0,back.width,back.height);
  c=face.getContext('2d');
  shadow(gap,.86*gap,.72*gap,'#092f39a1',()=>c.drawImage(raw,0,0));
  c.shadowColor='#472017b8';c.shadowOffsetX=1.5*q;c.shadowOffsetY=2.5*q;c.shadowBlur=1.7*q;c.drawImage(raw,0,0);
  c.shadowColor='#fff5c5dc';c.shadowOffsetX=-1*q;c.shadowOffsetY=-1.35*q;c.shadowBlur=.45*q;c.drawImage(raw,0,0);
  if(blur){const tmp=canvas();const g=tmp.getContext('2d');g.filter='blur('+blur*q+'px)';g.drawImage(face,0,0);c.clearRect(0,0,face.width,face.height);c.shadowColor='transparent';c.drawImage(tmp,0,0)}
  const spring=new FlapSpring({size:Math.min(.85,h/410)});
  plates.push({delay,spring,paint(t){
    const [dx,dy,a]=move?move(t):[0,0,0], [u,v]=pivot;
    const k=Math.cos((1-spring.p)*pi/2+40*pi/180)/Math.cos(40*pi/180);
    if(Math.abs(k)<.002)return;
    c.save();c.translate(u+dx,v+dy);c.rotate(tilt+a);c.scale(1,k);c.rotate(-tilt);
    c.drawImage(k>0?face:back,x-pad-u,y-pad-v,face.width/q,face.height/q);c.restore();
  }})
}
const rail=x=>838-.49*x, slope=-Math.atan(.49);
function trip(t){
  const u=Math.min(1,Math.max(0,((t%22)-1.45)/9.85));
  const v=Math.min(1,Math.max(0,((t%22)-12.45)/8.85));
  return 373+618*((1-Math.cos(pi*u))/2-(1-Math.cos(pi*v))/2)
}
// Outlying stacks and a pale foam collar.
function stack(x,y,s,fog){
  card([x-190*s,y-170*s,370*s,201*s],[x,y],.12,()=>at(x,y,s,0,()=>{
    oval('#e6f6db',0,-1,172,19);oval('#77c6bc',-9,-4,152,16);
    for(const [a,h,w] of [[-124,46,38],[-56,123,68],[17,89,61],[80,58,39],[136,21,19]]){
      at(a,R()*10-9,1,0,()=>{
        poly('#779e99',-w,0,-w*.62,-h*.69,-w*.28,-h,7,-h,w*.64,-h*.78,w,0,1,5);
        poly('#c6ceab',-w,0,-w*.62,-h*.69,-w*.28,-h,6,-h,-w*.19,-8);
        poly('#f4deb1',-w*.66,-h*.56,-w*.27,-h,6,-h,-3,-h*.74);
        poly('#507f82',3,4,w*.52,-h*.67,w,0);
        oval('#538572',0,-h*.91,w*.54,h*.15);
      })
    }
    for(let i=0;i<17;i++)oval(ivory,R()*310-155,9+R()*19,3+R()*13,1.6)
  }),{blur:fog,gap:6})
}
stack(89,120,1.34,3);stack(350,94,.46,2);stack(590,244,.36,1);
function gull(x,y,s,j){
  card([x-s*41,y-24*s,82*s,32*s],[x,y],.45+j*.07,()=>at(x,y,s,-.24+j*.18,()=>{
    path('M-37 -16 Q-12 -19 0 -4 Q14 -23 37 -13 Q14 -12 1 5 Q-16 -11 -37 -16',ivory)
  }),{move:t=>[57*Math.sin(t*.32+j),14*Math.cos(t*.61+j),.16*Math.sin(t+j)],gap:15})
}
gull(570,134,1.1,0);gull(633,103,.73,1);gull(685,164,.91,2);

// Cliff returns, limestone ledges and painted courses of stone.
function masonry(x,y,w,h){
  for(let j=0;j<h;j+=16){
    for(let i=-R()*43;i<w;){
      const l=16+R()*40;
      rect(pick(['#75413626','#fffce239','#90544222','#ffd98630']),x+i,y+j,l-2,14,3);
      if(R()<.25)line('#fff2d48a',1,x+i,y+j,x+i+l-3,y+j);
      i+=l
    }
  }
}
function terrace(x,y,w,h,col,d){
  card([x-40,y-55,w+80,h+100],[x+w/2,y+h],d,()=>{
    const edge=`M${x-24} ${y+h} L${x} ${y+28} Q${x+3} ${y-8} ${x+w*.26} ${y} T${x+w*.69} ${y-15} L${x+w} ${y-40}v${h+45}Z`;
    clip(path(edge,col),()=>{
      masonry(x-33,y-45,w+80,h+50);
      path(edge,null,'#673e2977',59);path(edge,null,cream,40);path(edge,null,'#a3aa52',27);
      for(let i=0;i<42;i++){
        const a=x+w*R();rect('#71402a30',a,y+R()*26-15,2+R()*7,R()*h*.64)
      }
    })
  },{gap:13})
}
card([30,-100,1660,1140],[985,913],.19,()=>{
  const coast=path('M30 980L89 765 235 693 278 617 359 593 382 520 567 488 622 399 723 385 778 333 952 316 1056 220 1240 167 1359 33 1512 -65 1680 -100 1680 995Z','#998371');
  clip(coast,()=>{
    for(let x=50;x<1660;x+=44+R()*55){
      const y=rail(x)-142-R()*100,w=62+R()*86;
      poly(pick(['#b09374','#d6ad80','#e6c596','#aa8775']),x,y,x+w,y-100,x+w+28,y+230,x-36,y+440);
      poly('#70556171',x+w,y-100,x+w+28,y+230,x,y+411,x+w*.68,y+92);
      poly('#fff2c685',x,y,x+w*.32,y-25,x-30,y+326)
    }
  })
},{gap:20});
function blade(x,y,r,a,f){
  at(x,y,r,a,()=>{
    path('M0 0Q-.57 -.59 .05 -1.24Q.59 -.51 0 0',f);
    path('M0 0Q-.57 -.59 .05 -1.24L0 0','#fff9b530');
    line('#123f333d',.022,0,0,.04,-.95)
  })
}
function cypress(x,y,h,d){
  const w=h*(.105+R()*.05);
  card([x-w-8,y-h-5,w*2+16,h+10],[x,y],d,()=>at(x,y,1,0,()=>{
    rect('#633e30',-5,-41,10,41);
    c.scale(w,h);
    path('M0 -.05C-1.52 -.05 -1.03 -.48 -.2 -.96Q.04 -1.06 .28 -.93C.7 -.69 1.68 -.06 0 -.05',pine);
    path('M0 -.08C-1.42 -.12 -.9 -.52 -.2 -.96Q.02 -1.06 .19 -.94L-.15 -.47Z','#447752');
    c.scale(1/w,1/h);
    for(let j=0;j<42;j++){
      const u=.12+.77*R();
      blade((R()-.54)*w*1.38*(1-u),-u*h,5+R()*w*.42,R()-.55,pick([leaf,'#548650','#78a152',pine]))
    }
  }),{move:t=>[0,0,.012*Math.sin(t+x)],gap:8})
}
function villa(x,y,s,col,d,awning=false){
  card([x-98*s,y-171*s,200*s,180*s],[x,y],d,()=>at(x,y,s,0,()=>{
    rect(col,-70,-112,109,112);
    poly('#ae6c50',39,0,39,-119,82,-104,82,-9);
    rect('#71443555',-70,-111,111,12);
    rect(cream,-52,-156,15,31);rect(tile,-55,-158,21,6);
    poly(tile,-82,-112,-49,-139,56,-139,43,-112);
    for(let i=0;i<12;i++)line('#ffad72',3,-78+10*i,-114,-48+9*i,-137);
    poly(wine,43,-112,56,-139,92,-102,80,-99);
    rect('#853835',-80,-114,124,6);rect(ivory,-80,-115,124,2);
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const a=-57+i*35,b=-90+j*46;
      rect(cream,a-2,b-3,19,31);rect(ink,a,b,14,26);
      for(let k of [-8,15]){
        rect(leaf,a+k,b,7,26);
        for(let n=0;n<5;n++)rect('#799978',a+k,b+n*5,6,1)
      }
      rect(ivory,a-4,b+25,22,4);
      if(R()<.45)for(let k=0;k<8;k++)oval(pick([red,'#e96c59',leaf]),a+R()*16,b+22-R()*4,3)
    }
    for(let i=0;i<2;i++)rect('#53393a',52,-87+i*41,12,26);
    if(awning)for(let i=0;i<11;i++){
      const f=i%2?cream:tile;poly(f,-76+i*11,-55,-65+i*11,-55,-72+i*11,-39,-83+i*11,-39);
      oval(f,-77.5+i*11,-39,5.6,6)
    }
  }),{gap:12})
}
for(const [x,y,h] of [[1404,141,205],[1450,159,224],[1359,187,151],[1570,110,171]])cypress(x,y,h,.24);
villa(1542,186,1.29,'#efad69',.29);villa(1408,224,.97,cream,.33,true);
terrace(951,269,730,262,'#e8b87c',.34);
cypress(1158,275,176,.39);cypress(1113,282,138,.41);
villa(1030,300,.81,'#f1af60',.42);
villa(1348,295,.92,'#ed9875',.44);
// The campanile. A striped marble return, deep arch, gilt bell and majolica cap.
card([1170,21,176,278],[1255,292],.5,()=>{
  rect(cream,1201,119,91,176);
  poly('#bc997c',1292,119,1321,130,1321,286,1292,295);
  for(let i=0;i<6;i++){
    const y=132+27*i;
    rect('#34747a',1201,y,91,12);
    poly('#224652',1292,y,1321,y+10,1321,y+22,1292,y+12)
  }
  rect('#fff2cd91',1201,126,6,167);
  for(let x of [1225,1256])rect(ink,x,257,11,30,5);
  shadow(6,4,5,'#572b26a8',()=>{
    oval(cream,1246,221,31);oval(tile,1246,221,27);oval(ivory,1246,221,24)
  });
  at(1246,221,1,0,()=>{
    for(let i=0;i<12;i++)at(0,0,1,i*pi/6,()=>rect(ink,-1,-22,2,4));
    path('M-10 -6L0 0 8 -14',null,ink,3);oval(tile,0,0,3)
  });
  rect(cream,1196,105,100,78);poly('#c39672',1296,104,1327,117,1327,185,1296,183);
  rect(ink,1306,128,12,41,6);
  rect('#dfb582',1212,113,68,69,29);
  path('M1217 177V148A29 29 0 0 1 1275 148V177Z',ink);
  rect('#885129',1243,119,6,21);
  oval('#f59d24',1246,169,5);
  path('M1227 166Q1234 161 1234 149C1234 129 1258 129 1258 149Q1258 161 1265 166Z','#efaa34');
  path('M1235 162Q1238 141 1244 140L1241 162Z',gold);rect(gold,1227,164,38,4,2);
  for(let y of [102,177]){
    shadow(4,3,5,'#6d392b96',()=>rect(cream,1189,y,113,9));
    rect(tile,1189,y,113,3);poly('#b87751',1302,y,1332,y+9,1332,y+16,1302,y+9)
  }
  rect('#955232',1245,32,4,35);rect('#955232',1238,39,18,4);oval('#f3ae2c',1247,54,6);
  const dome=path('M1194 102Q1197 73 1247 56Q1290 68 1301 102Z','#1e7477');
  clip(dome,()=>{
    for(let i=0;i<5;i++)for(let j=0;j<11;j++){
      const x=1190+j*12+i%2*6,y=57+i*10;
      poly(pick([gold,cream,'#56b8ad']),x,y,x+5,y+5,x,y+10,x-5,y+5)
    }
    poly('#153b505e',1247,56,1310,60,1312,104,1277,104)
  })
},{gap:16});
function lemon(x,y,r,a){
  at(x,y,r,a,()=>{
    path('M0 -1.13C.17 -.84 .78 -.85 .78 0Q.74 .76 .21 .92L0 1.13L-.18 .92C-.92 .77 -1.06 -.7 -.17 -.97Z','#ee9c15');
    oval(gold,-.08,-.09,.7,.87);
    oval('#fff59a',-.38,-.39,.13,.28,.56);
    for(let i=0;i<5;i++)oval('#da8212',.16+R()*.32,.08+R()*.45,.037)
  })
}
function blossom(x,y,s){
  at(x,y,s,R(),()=>{
    for(let i=0;i<5;i++)at(0,0,1,i*2*pi/5,()=>oval(ivory,0,-.56,.38,.57));
    oval('#ffb72e',0,0,.38)
  })
}
function orchard(x,y,s,d,blur=0){
  const hue=pick([leaf,'#357750','#527e3a','#21634e']);
  card([x-126*s,y-192*s,252*s,199*s],[x,y],d,()=>at(x,y,s,0,()=>{
    poly('#613f36',-14,0,-7,-57,-61,-102,-5,-74,34,-133,11,-62,9,0);
    poly('#b37740',-12,0,-7,-57,-48,-92,0,-59,-4,0);
    oval('#2d452b70',0,-2,41,5);
    for(let j=0;j<10;j++)blade(R()*66-33,0,8+R()*18,R()*2-1,pick([lime,leaf,pine]));
    const clusters=[[-51,-90],[39,-90],[0,-122],[-7,-72]];
    for(const [u,v] of clusters){
      const a=u+R()*18-9,b=v+R()*14-7;
      shadow(6,4,6,'#0b302db3',()=>{
        for(let i=0;i<7;i++){
          const t=i*2*pi/7;
          oval(pine,a+Math.cos(t)*27,b+Math.sin(t)*22,21+R()*10,23+R()*9)
        }
      });
      oval(hue,a-4,b-8,48,39);
      for(let i=0;i<34;i++){
        const t=R()*pi*2,r=Math.sqrt(R()),xx=41*Math.cos(t)*r,yy=33*Math.sin(t)*r;
        blade(a+xx,b+yy,12+R()*12,t+pi/2+R()-.5,pick(yy<0?[lime,'#71a342',leaf,'#488544']:[pine,hue,'#48884a']))
      }
      for(let i=0;i<3;i++)blossom(a+R()*48-24,b+R()*33-21,3+R()*2);
      for(let i=0;i<2;i++){
        const xx=a+i*36-21+R()*13,yy=b+R()*30-19;
        blade(xx,yy,19,1.23,leaf);
        shadow(3,3,4,'#172f20c9',()=>lemon(xx,yy+11,10+R()*4,R()*1.6-.8))
      }
    }
  }),{blur,gap:11*s,move:t=>[0,0,.012*Math.sin(x+t*1.3)]})
}
for(const [x,y,s] of [[744,400,.64],[830,369,.74],[936,344,.61],[1075,344,.57],[1481,351,1.07],[1610,317,1.17]])orchard(x,y,s,.51+R()*.07);
terrace(596,400,550,261,'#d5a47b',.58);
cypress(646,454,177,.61);cypress(684,449,141,.63);
for(const [x,y,s] of [[560,504,.73],[738,462,.85],[829,446,.67],[459,555,.69],[351,607,.51],[262,687,.68]])orchard(x,y,s,.65+R()*.09);
terrace(300,588,414,246,'#cf9762',.72);
orchard(351,659,.86,.75);orchard(190,753,.78,.78);
// Station and raised railway. Each span is cut through to the orchard.
villa(1162,329,.78,'#f8cd89',.74,true);
for(let i=0;i<7;i++){
  const x=-46+i*176,y=rail(x);
  card([x-6,y-94,195,349],[x+88,y+162],.77+.026*(6-i),()=>at(x,y,1,0,()=>{
    const arch='M0 249V0L177 -87V194H151V47C151 -45 26 8 26 101V249Z';
    path(arch,'#81544a');
    at(-9,-6,1,0,()=>{
      clip(path(arch,'#e7b67b'),()=>masonry(-12,-93,211,351));
      const curve='M18 234V101C18 -3 159 -54 159 47V192';
      path(curve,null,'#aa6743',22);path(curve,null,cream,17);
      c.save();c.setLineDash([1.8,17]);path(curve,null,'#b47d58',18);c.restore();
      rect('#c7835c',-4,97,33,10);rect(cream,-4,95,33,5)
    })
  }),{gap:12})
}
card([-175,228,1360,703],[535,rail(535)],.96,()=>{
  const strip=(a,b,col)=>poly(col,-160,rail(-160)+a,1150,rail(1150)+a,1150,rail(1150)+b,-160,rail(-160)+b);
  strip(-5,30,'#6e4037');strip(3,21,cream);strip(8,13,'#ce9261');
  strip(-22,4,ink);
  for(let x=-140;x<1151;x+=21){
    const y=rail(x);poly('#b47443',x-9,y-21,x+1,y-26,x+16,y-4,x+6,y+1)
  }
  strip(-24,-20,cream);strip(-13,-10,'#859590');strip(-4,2,ink);strip(-4,-1,'#ffdc96');
},{gap:8,tilt:slope});

// A stepped cabin in three bays. Local origin sits on the near rail.
card([-166,-222,330,305],[0,0],1,()=>{
  for(const x of [-92,-67,63,88]){
    oval(ink,x,-.49*x-12,12);oval('#99623e',x,-.49*x-12,6);oval(cream,x,-.49*x-12,2)
  }
  poly(ink,-128,50,122,-73,122,-98,-128,21);
  poly(wine,-136,37,106,-82,106,-180,-136,-60);
  poly('#b72322',106,-82,137,-96,137,-174,106,-189);
  poly(cream,106,-113,137,-124,137,-175,106,-187);
  poly(ink,111,-127,132,-134,132,-170,111,-176);
  oval(gold,124,-110,6);oval(ivory,122,-112,3);
  for(let i=0;i<3;i++){
    at(-136+i*81,-i*39.69,1,0,()=>{
      rect(red,0,-106,81,102,3);
      rect('#ff6842',0,-106,4,100);
      rect(cream,0,-103,81,62);
      for(let j=0;j<2;j++){
        const x=7+j*36;
        rect('#b44b30',x-2,-96,34,51,7);
        const p=rect(ink,x,-94,30,47,5);
        clip(p,()=>{
          poly('#44767a',x,-94,x+29,-94,x+30,-65,x,-55);
          if(i!==1||j===0){
            oval([gold,'#55bbae',ivory][i],x+16,-46,13,12);
            oval('#edac75',x+16,-65,8,10);
            oval(ink,x+13,-70,9,7);oval(ink,x+10,-65,5,8);
            oval(ink,x+21,-65,1.5);
            if(j===0){oval('#edac41',x+17,-73,14,3);rect('#ffcb59',x+8,-81,17,8,4)}
          }
          poly('#e1f0d440',x,-94,x+14,-94,x,-58)
        })
      }
      rect(gold,0,-38,81,3);rect('#ae261e',6,-9,70,3);
      for(let j=0;j<3;j++)rect(wine,14,-30+j*6,18,3);
      oval(cream,57,-21,12);
      path('M53 -24Q57 -31 61 -25Q62 -22 53 -16H62',null,wine,2.7);
      shadow(4,3,5,'#501d23a0',()=>rect(wine,-5,-111,91,10,3));
      poly('#f34a32',-5,-110,13,-121,92,-121,86,-110);
      rect('#ff9e63',-4,-111,89,3)
    })
  }
  poly('#ab2a22',111,-190,119,-201,143,-177,134,-173);
  line(cream,3,-125,11,-125,34,-89,17);
},{gap:19,tilt:slope,move:t=>[trip(t),rail(trip(t)),0]});

terrace(1110,407,600,438,'#e2ac73',1.02);
villa(1419,487,1.16,cream,1.06,true);
for(const [x,y,s] of [[1276,478,.95],[1574,475,1.16],[1105,538,.78],[959,572,.67]])orchard(x,y,s,1.08+R()*.04);
terrace(784,581,921,402,'#dfae7b',1.12);
for(const [x,y,s] of [[795,685,.81],[1001,730,1.23],[1190,704,1.46],[1451,705,1.54],[1613,665,1.24]])orchard(x,y,s,1.15+R()*.06);
terrace(398,785,1303,216,'#bf8257',1.2);
for(const [x,y,s] of [[524,847,.83],[664,849,1.18],[887,908,1.4],[1070,930,1.46],[314,942,1.21],[98,971,1.27],[1300,954,1.8],[1535,923,1.9]])orchard(x,y,s,1.21+R()*.1,1.4);
// A close bough entering from each corner, beyond the focus band.
for(const side of [0,1]){
  const x=side?1600:0;
  card([x-675,472,1350,680],[x,957],1.36,()=>at(x,946,1,0,()=>{
    if(side)c.scale(-1,1);
    if(side)c.scale(1.35,1.35);
    path('M-60 11Q63 -112 281 -90',null,'#63382a',24);
    for(let i=0;i<26;i++){
      const u=R()*356;
      shadow(6,6,9,'#0d3127ab',()=>blade(u,-44-u*.19,70+R()*108,R()*4-1,pick([pine,leaf,'#356d3c','#66933b'])))
    }
    for(let u of [62,192,323]){
      shadow(7,7,10,'#0d3127b3',()=>lemon(u,-122+R()*84,44+R()*16,R()*2-1));
      blade(u,-144,66,-1.4,leaf);blossom(u+39,-147,15)
    }
  }),{blur:4.8,gap:15})
}

// The harness advances this spring exactly once per simulation tick, including
// seeks. Use that same dt for all linked hinges and the cable drum.
let time=0,elapsed=0,opening=true;
const drive=boat.spring,advance=drive.step.bind(drive),reset=drive.reset.bind(drive);
drive.reset=p=>{
  time=elapsed=0;opening=true;
  for(const layer of plates)layer.spring.reset(0);
  return reset(p)
};
drive.step=dt=>{
  // Both sails are queued together. Their relative delays encode the
  // direction of the fold even if the user reverses it midway.
  if(boat.pending && skiff.pending && boat.wait<skiff.wait && !opening){
    opening=true;elapsed=0
  }else if(boat.pending && skiff.pending && boat.wait>skiff.wait && opening){
    opening=false;elapsed=0
  }
  advance(dt);time+=dt;elapsed+=dt;
  for(const {delay,spring} of plates){
    if(elapsed>=(opening?delay:.08+(1.4-delay)*.52))spring.set(opening?1:0);
    spring.step(dt)
  }
};
H.decks.push({z:10,draw(){
  c=H.g;
  const [x,y]=H.proj(0,0,0), scale=(H.proj(48,0,0)[0]-x)/1600;
  c.translate(x,y);c.scale(scale,scale);c.translate(-800,-450);
  for(const plate of plates)plate.paint(time)
}});
H.start();
