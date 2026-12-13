// Run from project root. No dependencies. 2x scan conversion, indexed coverage palette.
import {writeFileSync as save} from 'node:fs'
import {deflateSync,crc32} from 'node:zlib'
const colors=['000000','ffffff','10101c','343449','fff8dd','ff8492','67f4c1','ffcf46','ff879e','b43e60','52526b'].map(h=>h.match(/../g).map(x=>parseInt(x,16)))
const W=1,K=2,S=3,C=4,P=5,N=1024,pi=Math.PI,cos=Math.cos,sin=Math.sin
const paper=new Uint8Array(N*N),mix={}
for(let a=1;a<=10;a++)for(let b=a+1;b<=10;b++)for(let i=1;i<4;i++){
 mix[a*1000+b*10+i]=colors.length
 colors.push(colors[a].map((v,k)=>Math.round((v*(4-i)+colors[b][k]*i)/4)))
}
function finish(){
 // Round white keyline around the union of the ink and lettering.
 let src=paper.slice(),mask=new Uint8Array(N*N)
 for(let j=0;j<N*N;j++){
  if(!src[j])continue
  if(!src[j-1]||!src[j+1]||!src[j-N]||!src[j+N]){
   let x=j%N,y=j>>10
   if(Math.min(x,y,N-x,N-y)<17)throw Error('margin '+x+' '+y)
   for(let d=-16;d<=16;d++){let w=Math.floor(Math.sqrt(256-d*d));mask.fill(1,j+d*N-w,j+d*N+w+1)}
  }
 }
 for(let i=0;i<src.length;i++)src[i] ||= mask[i]
 let out=Buffer.alloc(512**2)
 for(let j=0;j<out.length;j++){
  let k=(j>>9)*2048+(j%512)*2,a=src[k],b=src[k+1],c=src[k+N],d=src[k+N+1]
  if(a===b&&b===c&&c===d){out[j]=a;continue}
  let p=[a,b,c,d].sort((x,y)=>x-y)
  out[j]=p[0]?(mix[p[0]*1000+p[3]*10+p.filter(x=>x===p[3]).length]||p[2]):p[2]
 }
 return out
}
let T=(x,y)=>[x,y]
function poly(col,pts){
 let v=pts.map(([x,y])=>T(x,y).map(t=>2*t)),ys=v.map(p=>p[1])
 for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++){
  let xs=[]
  for(let i=0;i<v.length;i++){
   let [x1,y1]=v[i],[x2,y2]=v[(i+1)%v.length]
   if((y1>y)!=(y2>y))xs.push(x1+(y-y1)*(x2-x1)/(y2-y1))
  }
  xs.sort((a,b)=>a-b)
  for(let i=0;i<xs.length;i+=2)paper.fill(col,y*N+Math.ceil(xs[i]),y*N+Math.ceil(xs[i+1]))
 }
}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i/n))
function oval(col,x,y,w,h=w,r=0){
 poly(col,seq(64,t=>{let a=w*cos(2*pi*t),b=h*sin(2*pi*t);return [x+a*cos(r)-b*sin(r),y+b*cos(r)+a*sin(r)]}))
}
function line(col,w,...ps){
 ps.forEach(([x,y],i)=>{
  oval(col,x,y,w/2)
  if(!i)return
  let [u,v]=ps[i-1],r=Math.atan2(y-v,x-u),a=w*sin(r)/2,b=w*cos(r)/2
  poly(col,[[x-a,y+b],[x+a,y-b],[u+a,v-b],[u-a,v+b]])
 })
}
function curve(x,y,...args){
 let pts=[]
 while(args.length){
  let [a,b,c,d,e,f]=args.splice(0,6)
  pts.push(...seq(20,t=>{let s=1-t;return [s**3*x+3*t*s*s*a+3*t*t*s*c+t**3*e,s**3*y+3*t*s*s*b+3*t*t*s*d+t**3*f]}))
  x=e;y=f
 }
 return [...pts,[x,y]]
}
function star(x,y,size,col,r=0){
 for(let [f,c] of [[1,K],[.67,col]])poly(c,seq(48,t=>{
  let a=t*pi*2,u=Math.sign(cos(a))*Math.abs(cos(a))**2.25*size*f*.78,v=Math.sign(sin(a))*Math.abs(sin(a))**2.25*size*f
  return [x+u*cos(r)-v*sin(r),y+u*sin(r)+v*cos(r)]
 }))
}
const glyph={
 Y:[[[0,0],[23,32],[46,0]],[[23,32],[23,60]]],
 E:[[[38,0],[0,0],[0,60],[39,60]],[[0,29],[30,29]]],
 P:[[[0,60],[0,0]],curve(0,0,57,-7,57,40,0,35)],
 '!':[[[5,0],[4,33]],[[4,60]]],
 W:[[[0,0],[10,60],[31,24],[49,60],[62,0]]],
 H:[[[0,0],[0,60]],[[42,0],[42,60]],[[0,30],[42,30]]],
 A:[[[0,60],[22,0],[29,0],[50,60]],[[10,42],[40,42]]],
 T:[[[0,0],[46,0]],[[23,0],[23,60]]],
 '?':[curve(0,10,8,-11,60,-4,31,22,24,28,17,27,17,35),[[17,60]]],
 O:[curve(24,0,57,-1,57,61,24,60,-9,59,-8,1,24,0)],
 F:[[[0,60],[0,0],[40,0]],[[0,30],[30,30]]]
}
function title(m,t,p){
 let word=['YEP!','WHAT?','OOF'][m],starts=[[-143,-59,21,107],[-207,-115,-40,41,120],[-120,-24,70]][m],scale=[1.13,.94,1.22][m]
 for(let [w,col,dy] of [[39,K,5],[36,K,0],[20,6+m,0]])[...word].forEach((g,i)=>{
  let x=starts[i],r=x*.00135+.055*sin(t+i*2),y=83+(m===1?-11:m===2?65*Math.max(0,p):0)+x*x*.00056+4*sin(t*2+i)-6*p+dy
  T=(a,b)=>[256+scale*(x+20+(a-20)*cos(r)-(b-30)*sin(r)),y+scale*((b-30)*cos(r)+(a-20)*sin(r))]
  for(let seg of glyph[g])line(col,w,...seg)
 })
}
function key(i,pairs){
 for(let j=1;j<pairs.length;j++){
  let [a,v]=pairs[j-1],[b,u]=pairs[j]
  if(i<=b)return v+(u-v)*(.5-.5*cos(pi*(i-a)/(b-a)))
 }
}
function draw(m,i){
 paper.fill(0)
 let t=i*pi/16,anchor=m===-1
 let p=anchor?0:key(i,[
 [[0,.18],[4,-.22],[8,1],[12,-.14],[16,.88],[21,-.13],[26,0],[32,.18]],
 [[0,1],[6,.94],[10,-.13],[13,.15],[17,0],[21,0],[24,-.24],[28,1.07],[32,1]],
 [[0,1],[5,.97],[11,.86],[16,-.14],[20,0],[23,.05],[26,-.2],[29,1.06],[32,1]]
 ][m])
 let nod=m===0?p:0,g=m===1?Math.max(0,p):0,f=m===2?Math.max(0,p):0
 let h=anchor?1.19:1-.18*nod-.045*g-.54*f+.025*sin(t*2)+Math.min(0,p)*.24
 let w=anchor?1.16:1+.067*nod-.066*g+.225*f-.018*sin(t*2)
 let floor=anchor?433:450-38*g+10*f,cy=floor-131*h,cx=anchor?239:241+12*f
 let body=(x,y)=>[cx+x*w,cy+y*h]
 T=(x,y)=>[x,y]
 if(!anchor){
  title(m,t,p);T=(x,y)=>[x,y]
  if(m===0){
   star(61,215+22*nod,35+6*sin(2*t),6,.18)
   star(430,184-16*nod,41+5*cos(2*t),6,-.16)
   star(461,235,19+5*sin(t),7)
  }else if(m===1){
   for(let s of [-1,1])for(let j=0;j<2;j++){
    let x=cx+s*(156+j*11),y=200+j*42-9*g
    for(let [a,b] of [[27,K],[12,7]])line(b,a,[x,y],[x+s*(23+10*g),y-30+j*22])
   }
  }else{
   star(67,216+68*f,30+6*f,8,t*.25)
   star(421,200+78*f,38,7,-.28)
   star(259,176+95*f,22,8,.18)
  }
 }
 // Hooked tail and ink beads
 let tx=435-9*f+(anchor?0:11*sin(t)),ty=300+18*cos(t)-42*g+80*f
 if(anchor){tx=454;ty=266}
 let tail=curve(cx+92,floor-35,tx-13,floor+12,tx+33,ty+69,tx,ty)
 line(K,39,...tail);oval(K,tx,ty,24,29,-.38);oval(10,tx+3,ty-13,9,5,.5)
 if(f>.36)for(let s of [-1,1]){
  oval(K,251+s*210,floor-76-33*sin(f*pi),11*f,17*f,-s*.5)
  oval(K,251+s*220,floor-42,7*f)
 }
 T=body
 for(let s of [-1,1]){
  let ear=(c,...args)=>poly(c,curve(...args).map(([x,y])=>[s*x,y]))
  ear(K,39,-101,62,-133,105,-171+s*5,117,-151+s*5,130,-126,129,-74,127,-38)
  ear(P,69,-110,89,-129,103,-142,106,-129,110,-117,111,-97,110,-81)
 }
 poly(K,curve(0,-125,94,-125,153,-63,153,22,153,111,92,131,0,131,-93,131,-153,111,-153,22,-153,-63,-94,-125,0,-125))
 for(let s of [-1,1]){
  line(K,8,[s*138,26],[s*174,16])
  line(K,8,[s*139,42],[s*171,52])
 }
 oval(S,-54,-92,46,13,-.32)
 oval(W,-67,-90,19,7,-.4);oval(W,-37,-99,6,5);oval(W,-91,-75,4)
 // Face moves independently of the volume.
 let fy=cy+39*nod-18*g+5*f,sy=1-.31*f
 T=(x,y)=>[cx+x*(1+.14*f),fy+y*sy]
 for(let s of [-1,1]){
  let x=59*s
  oval(P,93*s,28,22,12,-s*.13)
  for(let a of [-5,5])line(C,3,[93*s+a-2,31],[93*s+a+2,24])
  if(f>.46){
   line(C,12,[x-17,-34],[x+17,1]);line(C,12,[x+17,-34],[x-17,1])
  }else if(m===0&&i<24||m===1&&p<-.05){
   line(C,12,...curve(x-23,-6,x-13,-34,x+13,-34,x+23,-6))
  }else{
   oval(C,x,-14,32+9*g,38+8*g)
   let r=22-9*g
   oval(K,x-s*4,-13,r,r*1.16)
   oval(W,x-s*4-r*.37,-14-r*.54,r*.33)
   oval(W,x-s*4+r*.4,-12+r*.45,r*.14)
  }
 }
 if(g>.24){
  oval(C,0,36,22,22+10*g);oval(9,0,36,15,15+10*g);oval(P,0,49,11,8)
 }else{
  if(m===0||f>.46){
   oval(9,0,36,18,20);oval(P,0,44+9*f,15,12+9*f)
  }
  line(C,7,...curve(-27,17,-21,32,-5,28,0,15,5,28,21,32,27,17))
  oval(P,0,10,8,5)
 }
 T=(x,y)=>[x,y]
 for(let s of [-1,1]){
  let x=cx+s*(66+20*g+53*f),y=floor-8-101*g+4*f
  oval(K,x,y,33,25+11*g,s*.35*g)
  line(S,6,...curve(x-26,y-3-7*g,x-22,y-31-8*g,x+21,y-31-8*g,x+26,y-3-7*g))
  for(let d of [-6,6])line(10,4,[x+d,y+5],[x+d,y+12])
 }
 return finish()
}
const B=Buffer.from,join=Buffer.concat
function png(img){
 function num(v){let b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
 function chunk(name,b){let d=join([B(name),b]);return join([num(b.length),d,num(crc32(d))])}
 save('source/nib.png',join([B('89504e470d0a1a0a','hex'),chunk('IHDR',B([0,0,2,0,0,0,2,0,8,3,0,0,0])),chunk('PLTE',B(colors.flat())),chunk('tRNS',B([0])),chunk('IDAT',deflateSync(join(seq(512,t=>join([B([0]),img.subarray(t*512**2,t*512**2+512)]))))),chunk('IEND',B([]))]))
}
function encode(img){
 let data=[],bits=0,n=0,size=9,next=258,map=new Map()
 function emit(x){bits|=x<<n;n+=size;while(n>=8){data.push(bits&255);bits>>>=8;n-=8}}
 emit(256)
 let a=img[0]
 for(let i=1;i<img.length;i++){
  let b=img[i],k=a*256+b
  if(map.has(k)){a=map.get(k);continue}
  emit(a)
  if(next===1<<size&&size<12)size++
  if(next<4096)map.set(k,next++)
  else{emit(256);size=9;next=258;map.clear()}
  a=b
 }
 emit(a);if(next===1<<size&&size<12)size++
 emit(257);if(n)data.push(bits)
 let out=[33,249,4,9,6,0,0,0,44,0,0,0,0,0,2,0,2,0,8]
 for(let i=0;i<data.length;i+=255)out.push(Math.min(255,data.length-i),...data.slice(i,i+255))
 return B([...out,0])
}
png(draw(-1,0))
for(let m=0;m<3;m++){
 let palette=Buffer.alloc(768);B(colors.flat()).copy(palette)
 save('source/s0'+(m+1)+'.gif',join([B('GIF89a'),B([0,2,0,2,247,0,0]),palette,B([33,255,11]),B('NETSCAPE2.0'),B([3,1,0,0,0]),...seq(32,t=>encode(draw(m,t*32))),B([59])]))
}
