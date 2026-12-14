// The Meridian Engine. Dimensions are in units of the original 1600 × 900 plate.
// Y is the spindle axis. The brass cabinet faces +Z. All parts share one mesh.
const { sin, cos, PI, sqrt, hypot, atan2, acos, tan } = Math;
const TAU = PI * 2;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
export const inclination = 0.24;
export const eye = [0, inclination, sqrt(1 - inclination ** 2)];
const hub = [0, 430, 0];
// The lamp is carried ahead of the rotating sleeves on a cantilevered socket.
export const sun = hub.map((p,i)=>p+116*eye[i]);
export const saturn = [392, 428, -121];
export const pole = normal([-0.326, 1, -0.035]);
export const finish = {
  BRASS: 0, ENAMEL: 1, BRONZE: 2, GOLD: 3, LAPIS: 4, SOL: 5,
  CALCITE: 6, JASPER: 7, ONYX: 8, AQUA: 9, STEEL: 10, RUBY: 11,
  INK: 12, SATIN: 13, TURQUOISE: 14, DIAL: 15, RINGS: 16,
};
const { BRASS, ENAMEL, BRONZE, GOLD, LAPIS, SOL, CALCITE, JASPER, ONYX, AQUA,
        STEEL, RUBY, INK, SATIN, TURQUOISE, DIAL, RINGS } = finish;

function normal([x,y,z]) {
  const k = 1 / hypot(x,y,z);
  return [x*k, y*k, z*k];
}
const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
const minus = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const shift = (p,d,k) => [p[0]+d[0]*k,p[1]+d[1]*k,p[2]+d[2]*k];
const axis = (p,n) => {
  const u = n === Y || n === Z ? X : normal(cross(Math.abs(n[1]) < .8 ? Y : Z, n));
  return { p, u, v:cross(n,u), n };
};
const front = (p) => axis(p,Z);
const up = (x,y,z) => axis([x,y,z],Y);
const base = up(0,0,0);
const offset = (b,h) => ({...b, p:shift(b.p,b.n,h)});
function point({p,u,v,n},x,y,h=0) {
  return shift(shift(shift(p,u,x),v,y),n,h);
}
const at = (b,x,y,h=0) => ({...b,p:point(b,x,y,h)});
const radial = (b,a,r,h=0) => point(b,cos(a)*r,sin(a)*r,h);
const dir = (b,a) => shift([cos(a)*b.u[0],cos(a)*b.u[1],cos(a)*b.u[2]],b.v,sin(a));
function around(n,fn) {
  for (let i=0;i<n;i++) fn(TAU*i/n,i);
}

export function build() {
  // Interleave positions, true shading normals and the foundry finish.
  let vertices = new Float32Array(7*300000), indices = new Uint32Array(1200000);
  let nv=0, ni=0;
  function vertex(p,n,m) {
    if (nv*7 === vertices.length) {
      const block = new Float32Array(vertices.length*2);
      block.set(vertices);
      vertices=block;
    }
    let k=nv*7;
    vertices[k++]=p[0]; vertices[k++]=p[1]; vertices[k++]=p[2];
    vertices[k++]=n[0]; vertices[k++]=n[1]; vertices[k++]=n[2];
    vertices[k]=m;
    return nv++;
  }
  function tri(a,b,c) {
    if(ni+3>indices.length) {
      const block = new Uint32Array(indices.length*2);
      block.set(indices);
      indices=block;
    }
    indices[ni++]=a; indices[ni++]=b; indices[ni++]=c;
  }
  function quad(a,b,c,d) {
    tri(a,b,c); tri(a,c,d);
  }
  // Flat faces keep the folds of the rays and the cuts in the bevels crisp.
  function face(m,a,b,c,d) {
    const n=normal(cross(minus(b,a),minus(c,a)));
    const i=vertex(a,n,m);
    vertex(b,n,m); vertex(c,n,m);
    tri(i,i+1,i+2);
    if(d) tri(i,i+2,vertex(d,n,m));
  }
  function revolve(b,profile,m,segments=96) {
    // A section is [radius, height, optional finish on the following face].
    const dirs=Array.from({length:segments},(_,i)=>dir(b,i*TAU/segments));
    for(let j=1;j<profile.length;j++){
      const [r,y,f=m]=profile[j-1], [s,z]=profile[j];
      const dr=r-s, dy=z-y, inv=1/hypot(dr,dy);
      const a=shift(b.p,b.n,y), c=shift(b.p,b.n,z);
      const start=nv;
      for(let i=0;i<segments;i++) {
        const v=dirs[i], N=shift([v[0]*dy*inv,v[1]*dy*inv,v[2]*dy*inv],b.n,dr*inv);
        const k=vertex(shift(a,v,r),N,f);
        vertex(shift(c,v,s),N,f);
        const l=i===segments-1?start:k+2;
        if(r>0) tri(k,l,l+1);
        if(s>0) tri(k,l+1,k+1);
      }
    }
  }
  function disk(b,y,r,h,m=BRASS,bevel=Math.min(1.5,h*.23,r*.2),segments=64) {
    const z=y+h, a=r-bevel;
    revolve(b,[[0,y],[a,y],[r,y+bevel],[r,z-bevel],[a,z],[0,z]],m,segments);
  }
  function band(b,r0,r1,y,h,m=BRASS,w=Math.min(.75,(r1-r0)*.23,h*.25),n=128) {
    const z=y+h;
    revolve(b,[[r0,y],[r1-w,y],[r1,y+w],[r1,z-w],[r1-w,z],[r0+w,z],[r0,z-w],[r0,y]],m,n);
  }
  function wire(b,r,d,m=GOLD,h=0,n=144,k=8) {
    const start=nv;
    around(n,(t,i)=>{
      const v=dir(b,t), p=shift(shift(b.p,b.n,h),v,r);
      around(k,(s,j)=>{
        const N=shift([v[0]*cos(s),v[1]*cos(s),v[2]*cos(s)],b.n,sin(s));
        const a=vertex(shift(p,N,d),N,m);
        const b0=start+((i+1)%n)*k,c=(j+1)%k;
        quad(a,b0+j,b0+c,start+i*k+c);
      });
    });
  }
  function sphere(p,r,m,n=24) {
    const start=nv;
    for(let j=0;j<=n/2;j++){
      const elev=PI*(2*j/n-.5), w=cos(elev);
      around(n,(a,i)=>{
        const N=[cos(a)*w,sin(elev),sin(a)*w], k=vertex(shift(p,N,r),N,m);
        if(j===n/2) return;
        const l=start+j*n+(i+1)%n;
        if(j>0) tri(k,k+n,l);
        if(j+1<n/2) tri(l,k+n,l+n);
      });
    }
  }
  function rod(a,b,r,m=BRASS,s=r,n=12) {
    const d=minus(b,a);
    revolve(axis(a,normal(d)),[[r,0],[s,hypot(...d)]],m,n);
  }
  // Sloping edges on both flanks of a milled bar, cut square at the ends.
  function bar(a,b,N,w,h,m=BRASS,end=w) {
    const across=normal(cross(N,minus(b,a)));
    const row=(p,r)=>[
      shift(p,across,-r),shift(shift(p,across,-.74*r),N,h),
      shift(shift(p,across,.74*r),N,h),shift(p,across,r),
      shift(shift(p,across,.74*r),N,-h),shift(shift(p,across,-.74*r),N,-h),
    ];
    const l=row(a,w), u=row(b,end);
    for(let i=0;i<6;i++) face(m,l[i],u[i],u[(i+1)%6],l[(i+1)%6]);
    for(const v of [l,u]){
      face(m,v[0],v[1],v[2],v[3]); face(m,v[3],v[4],v[5],v[0]);
    }
  }
  function marks(b,n,a,z,r0,r1,w,h,m) {
    around(n,(t,i)=>{
      const r=typeof r1==="function"?r1(i):r1;
      const d=typeof w==="function"?w(i):w;
      bar(radial(b,t+a,r0,z),radial(b,t+a,r,z),b.n,d,h,m);
    });
  }
  function screw(b,h,r,a,m=STEEL) {
    disk(b,h,r,.61*r,m,.18*r,16);
    const v=dir(b,a),p=offset(b,h+.61*r).p;
    bar(shift(p,v,-r*.76),shift(p,v,r*.76),b.n,.12*r,.05*r,INK);
  }
  function stone(b,h,r,m) {
    disk(b,h,r*1.18,r*.53,GOLD,r*.17,20);
    sphere(offset(b,h+r*.16).p,r,m,16);
  }
  function star(b,count,r0,width,length,h,depth) {
    around(count,(a,i)=>{
      const end=length(i), w=width(i);
      const foot=radial(b,a,r0,h), tip=radial(b,a,end,h);
      const edge=dir(b,a+PI*.5), ridge=shift(foot,b.n,depth);
      const l=shift(foot,edge,w), r=shift(foot,edge,-w);
      face(i%2?BRASS:GOLD,l,ridge,tip);
      face(i%2?BRONZE:BRASS,r,tip,ridge);
      face(BRONZE,l,tip,r);
      face(BRASS,r,ridge,l);
    });
  }

  // Bell feet with recessed pads, rolled plinth and a blue-black lacquer case.
  for(const x of [-210,210]) for(const z of [-171,171]) {
    const foot=up(x,0,z);
    disk(foot,0,39,5,INK,1);
    revolve(foot,[[35,4],[41,6],[41,9],[38,11],[34,12,ENAMEL],[30,16,ENAMEL],
      [29,23],[33,25],[36,26],[37,32],[34,35]],BRASS,64);
    wire(foot,37.5,1.35,GOLD,11,60);
    wire(foot,30,.85,GOLD,21,60);
  }
  revolve(base,[
    [0,28,INK],[287,28,BRONZE],[297,31],[302,35],[302,43,GOLD],
    [299,45,BRONZE],[294,46,INK],[294,50,ENAMEL],[292,54],
    [287,55],[286,60],[282,63,BRONZE],[275,64],[271,67,ENAMEL],
    [271,129],[277,131],[282,134],[282,139,INK],[291,141,ENAMEL],
    [293,148],[300,150],[302,153],[302,158,GOLD],[300,160],
    [287,161,BRONZE],[285,163,ENAMEL],[282,166,ENAMEL],[0,166],
  ],BRASS,224);
  for(const [h,r,w,m] of [[34,300,1.5],[47,295,.9],[54,291,1.45],
    [68,271,1.7],[73,271,.8],[124,271,.85],[129,272,1.8],
    [140,286,1.25],[144,293,.7],[150,299,1.15],[162,285,1.5]]) wire(base,r,w,m,h,208);

  // Repeating fan marquetry. Leave the enamel uninterrupted behind the medallion.
  around(40,(a,i)=>{
    if(Math.abs(i-30)<2) return;
    const n=dir(base,a), pos=(x,h)=>radial(base,a+x/272,272,h);
    bar(pos(-21,69),pos(-21,129),n,2.45,2.2,BRASS);
    bar(pos(-17.5,71),pos(-17.5,127),n,.65,.65,GOLD);
    for(const s of [-1,1]) {
      bar(pos(0,83),pos(s*16,122),n,1.1,1.1,BRASS,1.8);
      bar(pos(0,91),pos(s*9,122),n,.7,.8,GOLD,1.1);
    }
    bar(pos(0,74),pos(0,120),n,1.5,1,BRASS,.7);
    const b=axis(pos(0,87),n);
    stone(b,0,3.1,i%2?BRONZE:TURQUOISE);
  });
  // Compass rose. Faceted pointers sit above a graduated enamel dial.
  const badge = front([0,99,265]);
  disk(badge,-4,54,19,BRONZE,3,108);
  disk(badge,14,52.5,5,BRASS,1.4,108);
  disk(badge,18,46,2.8,DIAL,.65,108);
  wire(badge,52,1.55,GOLD,18,108);
  wire(badge,45.5,1.35,GOLD,20,108);
  wire(badge,36.4,.75,BRASS,21,108);
  wire(badge,26,.58,BRASS,21,96);
  marks(badge,72,0,21.1,43,i=>i%3?40.8:37.4,i=>i%3?.38:.86,.42,GOLD);
  around(8,(a,i)=>{
    const b=at(badge,48.9*cos(a),48.9*sin(a));
    screw(b,18.6,1.95,a+.6);
  });
  star(badge,16,3,i=>i%2?2.2:i%4?4.5:6.2,i=>i%2?22:i%4?30:41,22,4.2);
  stone(badge,25,6,TURQUOISE);

  // The calendar chapter ring and the stationary turntable.
  for(const [r,w,m] of [[280,1.9],[274,.8],[266,1.2],[242,1.35],[237,.65],[220,1],[211,1.5,BRONZE],[106,1.4]])
    wire(base,r,w,m,166.8,208);
  marks(base,240,0,166.7,264,i=>i%10?i%5?256:250:244,i=>i%5?.66:1.55,.86,GOLD);
  around(24,(a,i)=>{
    const p=radial(base,a,229,166);
    if(i%2) screw(up(...p),0,4.4,a*2.5);
    else stone(up(...p),0,4.7,TURQUOISE);
  });
  disk(base,166,128,7,BRONZE,1.8,128);
  disk(base,173,119,7,BRASS,1.6,128);
  disk(base,180,100,10,ENAMEL,1.8,128);
  disk(base,190,88,7,GOLD,1.65,96);
  disk(base,197,75,12,BRONZE);
  disk(base,209,68,10,BRASS);
  disk(base,219,51,141,ENAMEL);
  for(const h of [221,234]) wire(base,52,2.2,BRASS,h);
  around(30,a=>rod(radial(base,a,51,220),radial(base,a,51,242),1.28,GOLD,1.28,7));

  // A sloping movement plate presents the going train through the front opening.
  // All seven wheels share a module and pressure angle. The contact line fixes
  // the new wheel's phase in fractions of a tooth, including the half-space.
  const movement={p:[0,206,125],u:X,v:[0,Math.sqrt(7)/4,-.75],n:[0,.75,Math.sqrt(7)/4]};
  const mod=2.10;
  const train=[{x:0,y:0,r:16*mod,count:32,phase:0}];
  for(const side of [-1,1]) {
    let parent=train[0];
    for(const [count,y] of [[18,-16],[48,6],[22,-7]]) {
      const r=count*mod/2;
      const x=parent.x+side*sqrt((parent.r+r)**2-(y-parent.y)**2);
      const a=atan2(y-parent.y,x-parent.x);
      const tooth=(a-parent.phase)*parent.count/TAU;
      const phase=a+PI-(.5-tooth%1)*TAU/count;
      parent={x,y,r,count,phase};
      train.push(parent);
    }
  }

  function rim(b,r,count,phase,h,depth,alloy) {
    const pitch=TAU/count, pressure=PI/9;
    const root=r-mod*1.20, tip=r+mod, rb=r*cos(pressure);
    const involute=a=>tan(a)-a;
    const width=radius=>pitch/4+involute(pressure)-involute(acos(Math.min(1,rb/radius)));
    const foot=Math.max(root+.38,rb), flank=(tip-foot)/3;
    const flankCuts=[foot,foot+flank,foot+flank*2,tip];
    const outline=[];
    around(count,t=>{
      const a=phase+t;
      const add=(u,d)=>outline.push([cos(a+u)*d,sin(a+u)*d,a+u]);
      add(-pitch/2,root);
      add(-width(foot)-.044*pitch,root);
      for(const d of flankCuts) add(-width(d),d);
      for(let j=3;j>=0;j--) add(width(flankCuts[j]),flankCuts[j]);
      add(width(foot)+.044*pitch,root);
    });
    const inner=r-(count>=32?9.2:6.6);
    const z=h+depth;
    // Offset the cut polygon along its edge bisectors to bevel even the roots.
    const sections=outline.map(([x,y,a],i)=>{
      const prev=outline[(i+outline.length-1)%outline.length],next=outline[(i+1)%outline.length];
      const p=normal([prev[1]-y,x-prev[0],0]),q=normal([y-next[1],next[0]-x,0]);
      const t=.32/Math.max(.6,1+p[0]*q[0]+p[1]*q[1]);
      return [
        radial(b,a,inner,h),point(b,x,y,h),point(b,x,y,z-.43),
        point(b,x+t*(p[0]+q[0]),y+t*(p[1]+q[1]),z),
        radial(b,a,inner+.6,z),radial(b,a,inner,z-.68),
      ];
    });
    const materials=[BRONZE,BRASS,GOLD,alloy,GOLD,BRONZE];
    sections.forEach((l,i)=>{
      const u=sections[(i+1)%sections.length];
      for(let j=0;j<6;j++) face(materials[j],l[j],u[j],u[(j+1)%6],l[(j+1)%6]);
    });
    wire(b,inner+1.65,.37,BRONZE,z,80,5);
    if(r>30) wire(b,inner+2.55,.34,GOLD,z,80,5);
  }
  for(const {x,y,r,count,phase} of train) {
    const b=at(movement,x,y), large=count===48;
    const bearing=r*.17+2.6;
    const y0=b.p[1]-r*.61;
    disk(up(b.p[0],164,b.p[2]),0,r*.45,Math.max(12,y0-150),BRONZE,1,32);
    disk(up(b.p[0],164,b.p[2]),1,r*.56,6,BRASS,1,40);
    // Scalloped recesses and dark beds below the pierced wheels.
    disk(b,-19,r+8,15+count*.025,BRONZE,2,80);
    disk(b,-6,r+5,4+count*.025,INK,.9,80);
    band(b,r-7,r+4,-1.5,1.6,ENAMEL,.35,72);
    for(const t of [r*.46,r*.64,r*.77]) wire(b,t,.65,SATIN,-.42,72,6);
    // Interrupted outer lips clear the adjacent teeth.
    around(72,a=>{
      const R=r+6;
      if(train.some(w=>w.x!==x && hypot(x+R*cos(a)-w.x,y+R*sin(a)-w.y)<w.r+5)) return;
      rod(radial(b,a,R,-3),radial(b,a+TAU/72,R,-3),1.4,BRASS,1.4,8);
    });
    rim(b,r,count,phase,2.4,large?6:5,large?SATIN:GOLD);
    const spokes=large?6:count===32?5:4;
    around(spokes,t=>{
      const a=t+phase+(x<0?.24:-.22);
      const root=radial(b,a,bearing*.48,5);
      const end=radial(b,a+(x<0?.19:-.19),r-(r>30?8:6),5);
      bar(root,end,b.n,large?4.4:3.1,2.42,BRASS,large?2.6:1.85);
      if(large) {
        bar(shift(root,minus(end,root),.23),shift(root,minus(end,root),.93),b.n,1.55,2.6,SATIN,.85);
        const pin=radial(b,a+(x<0?.19:-.19),r-4.85,8.45);
        sphere(pin,1.38,STEEL,10);
      }
    });
    disk(b,-3,bearing,12,BRASS,1.2,40);
    disk(b,9,bearing*.8,2.1,BRONZE,.55,36);
    wire(b,bearing*.89,1.16,GOLD,9.45,40);
    if(large || x===0){
      // A pair of tapering arms retains each jewelled arbor.
      const a=x===0?PI/2:x<0?2.18:.96, u=dir(b,a);
      const end=radial(b,a,r+4,12);
      disk({...b,p:shift(end,b.n,-16)},0,6,17,BRASS,1,24);
      bar(offset(b,12).p,end,b.n,5.5,1.65,SATIN,3.5);
      bar(offset(b,13.65).p,end,b.n,1.6,.35,BRONZE,.8);
      screw({...b,p:end},1.1,3,a);
      disk(b,10.5,bearing*.84,4.2,GOLD,1,32);
      disk(b,14,bearing*.61,2.4,STEEL,.6,32);
      stone(b,16,bearing*.42,x===0?TURQUOISE:RUBY);
    } else screw(b,11,bearing*.72,phase);
  }

  // The azimuth tower. Bronze lands separate independently sleeved shafts.
  for(const h of [258,283,305,327,348]) {
    const r=61-(h-258)*.103;
    disk(base,h-9,r-4,17,BRONZE,1.8,96);
    disk(base,h-6,r,12,BRASS,1.45,96);
    wire(base,r-.3,1.08,GOLD,h+4.5,112);
    wire(base,r-.3,.81,BRONZE,h-2.2,112);
  }
  disk(base,238,61,9,BRASS);
  disk(base,246,58,4,GOLD);
  disk(base,354,35,66,BRASS);

  // A double meridian circle in forked bearings at the back of the dial.
  const arch=front([0,321,-254]);
  band(arch,284,301,-7,13,BRASS,2.1,288);
  band(arch,287,298,5.5,1.1,SATIN,.3,288);
  wire(arch,301.5,1.65,GOLD,5,280);
  wire(arch,286,1.1,BRONZE,6,280);
  wire(arch,282,1.7,GOLD,6,280);
  band(arch,232,237,-3,5,BRASS,.95,224);
  wire(arch,237.6,.94,GOLD,2,224);
  wire(arch,229.5,1.06,BRASS,0,224);
  marks(arch,120,0,5,285,i=>i%5?277:262,i=>i%5?.88:2.35,1.08,GOLD);
  around(24,(a,i)=>{
    const b=at(arch,cos(a)*292.5,sin(a)*292.5);
    if(i%3!==0) {
      screw(b,6.3,2.6,a);
      return;
    }
    bar(radial(arch,a,235,-1),radial(arch,a,287,-1),Z,2.3,2,BRASS,3.7);
    disk(b,5,8.4,5,BRASS,1.2,32);
    stone(b,10,5.15,TURQUOISE);
    sphere(radial(arch,a,234,2),4.45,GOLD,14);
  });
  for(const s of [-1,1]) {
    const leg=up(s*234,166,-101);
    disk(leg,0,15,9,BRONZE);
    disk(leg,8,12,15,BRASS);
    const p=[s*234,186,-101],q=[s*234,150,-254];
    rod(p,q,8.5,BRASS);
    rod([s*232,175,-95],[s*232,117,-254],4.3,BRONZE);
    sphere(p,11,GOLD);
    const socket=front(q);
    disk(socket,-12,18.5,31,BRONZE);
    disk(socket,17,15.5,6,BRASS);
    screw(socket,23,8,.71);
  }
  const crest=at(arch,0,296,8);
  star(crest,8,4,i=>i%2?4.4:6.7,i=>i%2?24:39,3,6);
  stone(crest,8,8.5,TURQUOISE);

  // Circular rails run through the planet carriages. The long index and
  // the red inner pointer travel without rails to leave the dial legible.
  const blue=[-383,437,246], amber=[-193,500,-83];
  const track=([x,,z],a=0)=>hypot(x,z/cos(a));
  const rail=(h,a)=>({p:[0,h,0],u:X,v:[0,-sin(a),-cos(a)],n:[0,cos(a),-sin(a)]});
  const outer=rail(323,.077), middle=rail(342,.068);
  const R=track(blue,.077);
  wire(base,track(amber),1.65,BRASS,348,256);
  wire(middle,track(saturn,.068),1.73,BRASS,0,288);
  wire(outer,R,1.04,GOLD,0,288);
  wire(outer,R+20,1.86,BRASS,0,288);
  around(16,(t,i)=>{
    const a=t+PI/16;
    bar(radial(outer,a,R-1),radial(outer,a,R+21),outer.n,2.6,1.6,BRASS,2.1);
    sphere(radial(outer,a,R+20),i%4?3:4.2,GOLD,14);
    if(i%4===0) stone(up(...radial(outer,a,R+20,2)),0,2.9,TURQUOISE);
  });
  const guide=up(blue[0],323+blue[2]*tan(.077),blue[2]);
  disk(guide,-6,8.3,12,BRASS,1.8,36);
  wire(guide,8,.88,GOLD,3,36);
  wire(guide,8,.88,BRONZE,-3,36);

  // Heliostat. The two-tone folded rays are laid out in the sight plane.
  const halo={ p:shift(hub,eye,-95),u:X,v:cross(eye,X),n:eye };
  disk(halo,-6,30,19,BRONZE);
  disk(halo,12,16,79,BRASS);
  disk(halo,89,32,13,BRONZE);
  disk(halo,101,24,5,GOLD);
  around(4,a=>{
    const t=a+PI/4;
    bar(radial(halo,t,21),radial(halo,t,117),eye,5.5,3.2,BRONZE,3.4);
  });
  star(halo,48,114,i=>i%2?4.5:6.15,i=>i%2?150:i%4?174:196,0,6.5);
  band(halo,112,122,-4,10,BRONZE,1.5,192);
  wire(halo,114,2.45,BRASS,6,200);
  wire(halo,120,1.36,GOLD,6,200);
  wire(halo,132,1.38,BRASS,6,200);
  around(24,a=>sphere(radial(halo,a,118,7),2.15,GOLD,12));
  sphere(sun,109,SOL,144);

  function carrier(p,r,h,m) {
    const [x,y,z]=p, v=normal([x,0,z]), a=[0,h,0], b=[x,h,z];
    const pivot=up(x,h,z), bearing=up(x,y,z), l=track(p);
    // Chamfered arms, inset web and two stepped collars on the axle.
    const pos=(d,H=0)=>shift(shift(a,v,d),Y,H);
    bar(pos(45),b,Y,8.5,4.35,BRASS,4.6);
    bar(pos(60,4.42),pos(l-6,4.42),Y,3.4,.52,BRONZE,1.35);
    rod(pos(60,5),pos(l-8,5),.83,GOLD,.83,8);
    for(const d of [80,l-31]) {
      const sleeve=axis(pos(d),v);
      disk(sleeve,-5.5,8.15,11,BRONZE,1.3,32);
      for(const t of [-4.7,4.7]) wire(sleeve,7.8,1.02,GOLD,t,32);
    }
    disk(pivot,-8,12,16,BRASS,2.25,40);
    disk(pivot,-11,8,4,BRONZE,.8,32);
    disk(pivot,7,9.6,4.5,GOLD,.8,36);
    sphere([x,h-10,z],5.4,BRASS,16);
    rod(b,[x,y,z],3.75,BRASS,3.15,24);
    disk(pivot,11,5.5,6,BRONZE,1,28);
    if(y-r-h>46) {
      disk(pivot,18,5,9,BRASS,1,28);
      disk(bearing,-r-18,5.5,9,BRASS,1,28);
    }
    const cap=r*.173+4.6;
    for(const s of [-1,1]) {
      const B=axis([x,y+s*(r-2),z],[0,s,0]);
      disk(B,0,cap,5.3,BRASS,1.25,40);
      wire(B,cap-.8,1,GOLD,3.9,44);
      disk(B,5,cap*.66,3.1,BRONZE,.8,32);
      disk(B,8,4.5,4,BRASS,.7,28);
      if(s>0) sphere(offset(B,13).p,3.6,GOLD,16);
    }
    sphere(p,r,m,r>50?104:76);
    if(m===ONYX) {
      const plane=axis(p,pole);
      // A spun, grooved plate with clear air between the A, B and C rings.
      band(plane,87,97,-.65,1.3,BRONZE,.31,208);
      band(plane,99,115,-1.15,2.3,RINGS,.53,208);
      band(plane,118.5,130,-1.4,2.8,RINGS,.57,208);
      for(const [d,w,f] of [[87,.73,BRASS],[99,.86,GOLD],[115,1.05,BRASS],
            [119,.68,GOLD],[130,1.65,GOLD]]) wire(plane,d,w,f,0,200);
      around(6,a=>rod(radial(plane,a,68),radial(plane,a,129),.92,BRASS,.92,8));
    } else {
      wire(bearing,r+.16,1.25,GOLD,0,144);
      if(r>30) wire(bearing,r+.08,.48,BRASS,-2.3,128);
    }
  }
  carrier(blue,57,305,LAPIS);
  carrier(amber,31,348,CALCITE);
  carrier(saturn,70,327,ONYX);
  carrier([183,367,178],37,283,JASPER);
  carrier([531,309,130],22,258,AQUA);

  return { vertices:vertices.subarray(0,nv*7), indices:indices.subarray(0,ni) };
}
