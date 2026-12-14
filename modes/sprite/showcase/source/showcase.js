/* Tidepost. All animation is evaluated from the requested film frame. */
(() => {
'use strict'
const W = 1376, H = 768, N = 120, TAU = 2 * Math.PI
const canvas = document.getElementById('scene')
const g = canvas.getContext('2d', {alpha:false})
const {floor, round, sin, cos, abs, min, max} = Math
const mod = (v,n) => (v%n+n)%n
const frac = v => v-floor(v)
const wave = v => sin(TAU*v)
const pulse = v => .5-.5*cos(TAU*v)
const pick = i => frac(Math.sin(137.673*i+2.03)*26731.9107)
const table = Object.create(null)
let f=0, t=0
function paper(w,h) {
  const a=document.createElement('canvas')
  a.width=w; a.height=h
  return a
}
async function image(src) {
  const a=new Image()
  a.src=src
  await a.decode()
  return a
}
async function sheet(id) {
  const [im,data]=await Promise.all([
    image('cast/'+id+'.png'),
    fetch('cast/'+id+'.json').then(r=>r.json())
  ])
  const [w,h]=data.cellSize
  if(im.width!==w*data.cols || im.height!==h*data.rows.length) throw Error('Sheet size mismatch for '+id)
  table[id]={...data,w,h,im}
}
function box(x,y,w,h,color) {
  g.fillStyle=color
  g.fillRect(round(x),round(y),round(w),round(h))
}
function oval(x,y,rx,ry,c,step=3) {
  for(let i=-ry;i<ry;i+=step) {
    const half=round(Math.sqrt(max(0,1-((i+step/2)/ry)**2))*rx/step)*step
    box(x-half,y+i,2*half,step,c)
  }
}
function glint(x,y,s=3,color='#fffcda') {
  x=round(x); y=round(y); s=round(s)
  if(s<=0) return
  box(x-s,y-s*3,s*2,s*6,color)
  box(x-3*s,y-s,6*s,2*s,color)
  if(s>2)box(x-1,y-1,3,3,'#ffffff')
}
function shade(x,y,rx,ry=10) {
  oval(x,y+5,rx,ry,'rgba(46,23,52,.23)',3)
  oval(x,y+4,rx*.65,ry*.63,'rgba(43,22,47,.27)',3)
}
// The registration point throughout is the sheet's own horizontal centre and foot row.
function sprite(id,dir,frame,x,y,k,shadow=0) {
  const a=table[id], row=a.rows.indexOf(dir)
  if (row<0||!Number.isInteger(k)) throw Error('Invalid facing or scale for '+id)
  if(shadow)shade(x,y,shadow,max(6,round(shadow*.22)))
  g.drawImage(a.im,mod(frame,a.cols)*a.w,row*a.h,a.w,a.h,
    round(x)-k*a.w/2,round(y)-k*a.footY,k*a.w,k*a.h)
}
const step=(cycles,off=0)=>mod(floor(f*cycles*8/N)+off,8)
function plate(im,x=0,y=0,w=2720,h=1530,contrast=1.04,sat=1.13) {
  const a=paper(W,H), c=a.getContext('2d')
  c.imageSmoothingQuality='high'
  c.filter='saturate('+sat+') contrast('+contrast+')'
  if (w===2720 && h===1530) c.drawImage(im,0,-3,W,774)
  else c.drawImage(im,x,y,w,h,0,0,W,H)
  return a
}
// Small isolated reflections follow the colours and shape of each stretch of water.
function ripples(x,y,w,h,count,light,width=1,seed=0) {
  g.save()
  for(let i=0;i<count;i++) {
    const j=i+seed, a=frac(pick(j+1000)+t*(2+j%4))
    const intensity=sin(a*Math.PI)**4
    if(intensity<.06) continue
    let px=x+pick(2*j+13)*w+(a-.5)*36, py=y+pick(3*j+65)*h
    let span=(4+pick(j+57)*34)*width*intensity
    g.globalAlpha=intensity*(.5+pick(j+43)*.48)
    box(px-span*.5,py,span,2+i%2,light)
    if(i%4===0) box(px-4-span*.35,py+3,span*.5,2,light)
    if(i%7===0 && intensity>.5)glint(px,py,(intensity-.5)*6,light)
  }
  g.restore()
}
function glows(x,y,rx,ry,color,strength) {
  g.save()
  g.globalCompositeOperation='lighter'
  for(const [r,k] of [[1,.08],[.8,.14],[.56,.24],[.31,.43]]) {
    g.globalAlpha=strength*k
    oval(x,y,rx*r,ry*r,color,3)
  }
  g.restore()
}
// Isolate the small painted gulls from their local sky, once at load.
// Only the birds move. The edge of the sun halo stays fixed behind them.
function flock(p,regions) {
  const ctx=p.getContext('2d')
  const pieces=regions.map(([x,y,w,h])=>{
    const area=ctx.getImageData(x,y,w,h),a=area.data
    const cut=paper(w,h),cg=cut.getContext('2d')
    const mask=cg.createImageData(w,h), b=mask.data
    for(let i=1;i<h-1;i++)for(let j=0;j<w;j++) {
      const offset=4*(i*w+j), y0=j*4,y1=(j+(h-1)*w)*4
      const sky=c=>round(a[y0+c]+(a[y1+c]-a[y0+c])*i/(h-1))
      const delta=max(abs(a[offset]-sky(0)),abs(a[offset+1]-sky(1)),abs(a[offset+2]-sky(2)))
      if(delta<35) continue
      for(let c=0;c<3;c++){
        b[offset+c]=a[offset+c]
        a[offset+c]=sky(c)
      }
      b[offset+3]=255
    }
    // Clear the one-pixel fringe left by JPEG sampling next to each wing.
    for(let i=1;i<h-1;i++)for(let j=1;j<w-1;j++) {
      const k=4*(i*w+j)
      if(b[k+3]) continue
      if(![1,-1,w,-w,w+1,w-1,1-w,-w-1].some(n=>b[k+4*n+3])) continue
      for(let c=0;c<3;c++){
        const upper=a[4*j+c], lower=a[4*((h-1)*w+j)+c]
        a[k+c]=round(upper+(lower-upper)*i/(h-1))
      }
    }
    cg.putImageData(mask,0,0)
    ctx.putImageData(area,x,y)
    return {x,y,cut}
  })
  return (span,rise)=>pieces.forEach(({x,y,cut},i)=>{
    const shift=i*.12
    const dx=span*wave(t+shift), dy=rise*(.68*wave(2*t+shift)+.32*wave(3*t+i*.31))
    g.drawImage(cut,x+round(dx),y+round(dy))
  })
}
const maps={}
let seaBirds,eveningBirds
let word, originalTea
const ready=Promise.all([
  ...['brio','pipit','vesper','suzu-tea','suzu-wave','kiri','lumen'].map(sheet),
  image('cast/poses.png'),image('01-packet-quay.webp'),
  image('02-eight-winds.webp'),image('03-last-ferry.webp')
]).then(values=>{
  const [pose,quay,town,tea]=values.slice(-4)
  table.pose={...table.kiri,im:pose}
  if(pose.width!==table.kiri.im.width || pose.height!==table.kiri.im.height) throw Error('Mismatched pose map')
  maps.hero=plate(quay,0,0,2720,1530,1.07,1.23)
  maps.directions=plate(town,586,450,1548,864,1.04,1.1)
  maps.sizes=plate(town,113,114,2494,1392,1.04,1.18)
  maps.tea=plate(tea,0,0,2720,1530,1.06,1.16)
  seaBirds=flock(maps.hero,[[796,234,52,29],[834,204,40,27],[872,183,60,34],[923,143,36,25]])
  eveningBirds=flock(maps.tea,[[628,284,41,26],[809,247,53,26]])
  originalTea=tea
  word=title()
})

// Hand-lettered 3-pixel raster. The shadow, dark enamel and the two gilded
// bevels are produced from the same letter silhouettes.
function title() {
  const a=paper(192,82), c=a.getContext('2d')
  const letters={
    T:['11111111111','11111111111','11111111111','11001110011','00001110000','00001110000','00001110000','00001110000','00001110000','00001110000','00011111000','00011111000'],
    I:['11111','11111','01110','01110','01110','01110','01110','01110','01110','01110','11111','11111'],
    D:['111111100','111111110','111111111','111000111','111000111','111000111','111000111','111000111','111000111','111111111','111111110','111111100'],
    E:['11111111','11111111','11111111','11100000','11100000','11111110','11111110','11100000','11100000','11111111','11111111','11111111'],
    P:['111111110','111111111','111111111','111000111','111000111','111000111','111111111','111111110','111111100','111000000','111000000','111000000'],
    O:['001111100','011111110','111111111','111000111','111000111','111000111','111000111','111000111','111000111','111111111','011111110','001111100'],
    S:['011111110','111111111','111111111','111000001','111000000','111111110','011111111','000000111','100000111','111111111','111111111','011111110']
  }
  const px=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const ink='#0a243c', blue='#11506b', gold='#ffaf32', orange='#e76124'
  let cursor=8
  const face=[]
  for(let [j,ch] of [...'TIDEPOST'].entries()) {
    const L=letters[ch], sy=(j===0||j===4)?3:2
    const dy=sy===3?19:25
    for(let i=0;i<12;i++)for(let r=0;r<sy;r++)for(let m=0;m<L[i].length;m++){
      if(L[i][m]==='1')face.push([cursor+m*2+floor((55-dy-i*sy-r)/8),dy+i*sy+r,i])
    }
    cursor+=L[0].length*2+4
  }
  for(const [dx,dy,b,color] of [[0,6,3,ink],[0,3,3,ink],[0,5,2,blue],[0,0,2,ink],[0,2,1,ink],[0,2,0,orange],[0,1,0,gold]]){
    for(const [x,y] of face) px(x+dx-b,y+dy-b,2+2*b,1+2*b,color)
  }
  for(const [x,y,i] of face) px(x,y,2,1,i<2?'#fffffa':i<7?'#fff7da':i<9?'#ffeaa4':i<11?'#ffcf63':'#ffb636')
  // Tapered underline, cut like the swallowtail flying from the tower.

  for(let x=13;x<178;x++) {
    const d=(x-9)/169, y=65-floor(6*d*d), width=round(6-4*d)
    px(x,y-3,1,width+6,ink)
    if(x>15 && x<176) {
      px(x,y,1,width,'#f05819')
      px(x,y,1,Math.ceil(width*.45),gold)
    }
  }
  for(let i=0;i<6;i++){
    const x=9+Math.min(i,5-i)*2
    px(x-2,65+i,10,1,ink)
    px(x,65+i,10,1,i<3?gold:'#f05819')
  }
  // Winged mail seal, flanked by three separate feathers on each side.
  for (const s of [-1,1]) {
    for(let i=2;i>=0;i--){
      const x=101, y=3+i*4, l=23-i*5
      const base=s===1?x+8:x-8-l
      px(base-2,y-2,l+4,8,ink)
      px(base,y,l,4,orange)
      px(base,y,l,2,i===0?'#ffe191':gold)
    }
  }
  px(89,1,24,18,ink);px(91,3,20,14,'#fff9de')
  px(91,15,20,2,'#ffbe49')
  for(let i=0;i<10;i++)for(const s of [-1,1])
    px(100+(s===1?i+1:-i),10-floor(i*.69),1,2,'#dc5328')
  return a
}
function drawTitle(){
  g.drawImage(word,42,49,576,246)
  // One glint runs along the taper of the wordmark.
  const u=frac(t+.12)
  glint(91+476*u,245-18*u*u,5*sin(Math.PI*u)**2)
  for(const [j,x,y] of [[0,211,94],[1,481,85],[2,588,96],[3,48,219],[4,619,194]]) {
    glint(x,y,2+3*pulse(2*t+j*.23),'#fff0a2')
  }
}
function hero(){
  const p=maps.hero
  g.drawImage(p,0,0)
  // Moving capping stones and the closer wall scroll by one exact width.
  const scroll=floor(t*W)
  g.drawImage(p,0,617,W,151,-scroll,617,W,151)
  if(scroll)g.drawImage(p,0,617,W,151,W-scroll,617,W,151)
  ripples(32,539,806,73,80,'#7ce4ed',.88)
  ripples(570,523,235,85,63,'#fffbc1',1.35,81)
  ripples(898,588,438,24,28,'#8ed7e1',.95,224)
  glows(1080,135,47,47,'#ffbf50',.35+.63*pulse(2*t))
  glint(1079,139,2+5*pulse(t)**8)
  // Ripple through the free end of the red pennant, keeping the pole fixed.
  for(let x=954;x<1076;x+=2){
    let y=round((1076-x)*.038*wave(t*4+(x-954)/96))
    g.drawImage(p,x,39,2,70,x,39+y,2,70)
  }
  seaBirds(16,10)
  drawTitle()
  // A tracking shot. Each gait completes a whole number of strides.
  const party=[
    ['vesper',147,658,2,6,1,50],
    ['brio',379,681,5,7,5,58],
    ['kiri',652,662,4,7,1,67],
    ['pipit',916,694,7,10,4,57],
    ['lumen',1159,677,4,9,5,68]
  ]
  for (const [i,[id,x,y,k,cycles,off,s]] of party.entries()){
    const xx=round(x+wave(t+i*.217)*(i>2?39:22))
    const yy=round(y+5*wave(t+i*.17))
    sprite(id,'E',step(cycles,off),xx,yy,k,s)
  }
}

// A living compass: the ring is the direction selector, and the large courier
// is the currently selected row. Each tick spans one full step cycle.
function directions(){
  g.drawImage(maps.directions,0,0)
  const dirs=['N','NE','E','SE','S','SW','W','NW']
  const active=mod(3+floor(f/15),8)
  const a=f%15/15
  const points=dirs.map((d,j)=>{
    let theta=j*TAU/8
    return {d,x:round(688+425*sin(theta)),y:round(382-276*cos(theta))}
  })
  const {x:ax,y:ay}=points[active]
  for(const [i,{x,y,d}] of points.entries()){
    const hot=i===active
    if(hot) {
      const r=79+round(4*wave(a))
      oval(x,y+1,r+9,r+9,'#412935',3)
      oval(x,y+1,r+5,r+5,'#ffb329',3)
      oval(x,y+1,r-1,r-1,'#844327',3)
      oval(x,y+1,r-5,r-5,'#204154',3)
      glint(x+58,y-54,3+2*pulse(t*8))
    }
    sprite('kiri',d,step(8,1),x,y+52,2,30)
  }
  for(const [n,u] of [[0,.37],[1,.45],[2,.53]]) {
    const k=(u+.09*a)
    glint(688+(ax-688)*k,384+(ay-384)*k,round((n+1)*sin(Math.PI*a)), '#fff9ac')
  }
  sprite('kiri',dirs[active],step(8,1),688,545,6,94)
}
// Walk the perimeter of a rectangle at constant ground speed. The start
// offset is distance, so turning corners never resets the gait.
function track(x,y,w,h,offset,flip,laps=1) {
  let u=mod(t*laps*2*(w+h)+offset,2*(w+h))
  let dx,dy,dir
  if(u<h) { dx=0;dy=u;dir='S' }
  else if(u<h+w){ dx=u-h;dy=h;dir='E' }
  else if(u<2*h+w) { dx=w;dy=2*h+w-u;dir='N' }
  else {dx=2*h+2*w-u;dy=0;dir='W'}
  if(flip){dx=w-dx;if(dir==='E')dir='W';else if(dir==='W')dir='E'}
  return {x:round(x+dx),y:round(y+dy),dir}
}
function sizes(){
  g.drawImage(maps.sizes,0,0)
  ripples(335,9,674,35,46,'#83e6ec',.92,122)
  ripples(570,47,161,111,44,'#80cfd2',1.15,258)
  ripples(979,114,25,49,10,'#73dada',.5,201)
  glint(1061,73,1+2*pulse(2*t))
  const group=[
    {id:'pipit', ...track(326,378,170,161,224,false,2), k:5, cyc:8, off:4, r:50},
    {id:'brio', ...track(652,327,120,240,182,false), k:5, cyc:6, off:6, r:54},
    {id:'vesper', ...track(907,378,135,151,236,true), k:3, cyc:5, off:1, r:61}
  ]
  group.sort((a,b)=>a.y-b.y)
  for(let {id,x,y,dir,k,cyc,off,r} of group) {
    sprite(id,dir,step(cyc,off),x,y,k,r)
  }
}

// A short extension of the lacquer bench. The uprights use the two legs
// from the original painting, with a pixel rim catching the sunset.
function seat(x,y){
  const deck=originalTea
  oval(x-5,y+105,139,21,'#46182859',3)
  g.save()
  g.translate(x,y)
  for(let side of [-1,1]){
    g.save()
    g.scale(side,1)
    // Far and near uprights, sampled inside the wood edge of the source.
    box(92,14,17,72,'#501321')
    g.drawImage(deck,497,1161,41,47,94,16,12,64)
    box(73,20,24,91,'#410f1a')
    g.drawImage(deck,240,1260,61,86,75,37,20,70)
    box(76,37,4,62,'#c04429')
    box(76,102,18,4,'#7c291e')
    g.restore()
  }
  // The pale rim above the carved apron catches the sun.
  box(-117,-23,234,35,'#591d24')
  box(-116,-28,232,29,'#ad352a')
  box(-116,-30,232,7,'#eb5b2c')
  box(-108,-30,110,4,'#ffaf51')
  box(-116,-9,232,6,'#d04425')
  box(-112,5,224,5,'#761e22')
  box(-110,12,220,25,'#571b24')
  box(-110,13,220,10,'#8d2425')
  box(-100,28,200,9,'#401626')
  for(const sx of [-1,1]) {
    box(sx*95-5,14,9,8,'#421828')
    box(sx*95-4,14,6,5,'#ff9446')
  }
  g.restore()
}
function tea(){
  g.drawImage(maps.tea,0,0)
  eveningBirds(37,13)
  ripples(360,391,265,144,52,'#ffe893',1.35)
  ripples(597,419,347,141,25,'#f7c28f',1.0,102)
  ripples(232,434,112,55,19,'#87bfd1',.98,167)
  glows(1179,223,86,95,'#e95c12',.42+.45*pulse(3*t)+.09*wave(t*7))
  glows(164,292,20,26,'#ffb352',.9*pulse(t)**2)
  glint(164,292,1+2*pulse(t)**6,'#fff4ab')
  // Steam dissolves into the dark promontory in three short curls.
  g.save()
  for(let j=0;j<3;j++){
    const r=frac(t*2+j/3)
    for(let i=0;i<5;i++){
      const a=r+i*.026
      if(a>=1) continue
      g.globalAlpha=(1-a)*.55
      box(228+9*wave(1.26*a+j/3)+21*a,503-a*74,5+4*(i%2),4,'#fff1cc')
    }
  }
  g.restore()
  // Wind carries a few warm petals through the cool side of the scene.
  for(let i=0;i<12;i++) {
    const r=frac(t+pick(i+100)), q=pick(i+11)
    let x=1200-q*300-r*630+45*wave(r*2+q), y=-26+835*r+26*wave(r*3+q)
    box(x,y,6+5*pulse(t*4+q),5,'#ff9161')
    box(x+4,y-3,5,4,'#fff1a0')
  }
  const suzuX=780
  seat(suzuX+22,542)
  shade(suzuX-13,671,81,15)
  if(f>=45 && f<104){
    const pose=f<51?0:f<62?1:f<81?2:f<91?3:0
    sprite('suzu-tea','SW',pose,suzuX,644,8)
    if(pose===1||pose===2) {
      const x=pose===1?656:720, y=pose===1?390:400
      g.save()
      for(let j=0;j<15;j++) {
        const a=frac(t*4+j*.026)
        g.globalAlpha=.7*(1-a)*min(1,(f-51)/6,(81-f)/6)
        box(x-21*a+5*wave(a),y-54*a,6,4,'#fff5da')
      }
      g.restore()
    }
  }else{
    const pose=f<45?[1,3,2,1,3,2,1,0,0][floor(f/5)]:f<110?0:f<116?1:2
    sprite('suzu-wave','SW',pose,suzuX,656,8)
  }
}
const alphabet={
  P:['11110','11001','11001','11110','11000','11000','11000'],
  O:['01110','11001','11001','11001','11001','11001','01110'],
  S:['01111','11000','11000','01110','00011','00011','11110'],
  E:['11111','11000','11000','11110','11000','11000','11111'],
  I:['1111','0110','0110','0110','0110','0110','1111'],
  X:['11001','11001','01110','00100','01110','10011','10011'],
  L:['11000','11000','11000','11000','11000','11000','11111']
}
function legend(str,x,y,k,color) {
  const width=[...str].reduce((w,a)=>w+alphabet[a][0].length+1,-1)*k
  x-=width/2
  for(let ch of str) {
    let a=alphabet[ch]
    a.forEach((row,i)=>[...row].forEach((bit,j)=>{if(bit==='1')box(x+j*k,y+i*k,k,k,color)}))
    x+=k*(a[0].length+1)
  }
}
function corner(x,y,a,b,color){
  box(x,y,a*28,b*4,color)
  box(x,y,a*4,b*28,color)
}
function benchArrow(){
  const ox=688,oy=285
  for(let i=0;i<46;i++){
    const r=frac(i*.613+t*(2+i%3))
    const x=470+436*r, y=oy+round((pick(i+83)-.5)*(82+180*abs(2*r-1))/8)*8
    const s=[4,6,8,10][i%4]
    g.globalAlpha=sin(r*Math.PI)**.72
    box(floor(x/4)*4,y,s,s,r<.43?['#93949b','#d5d5db','#52545b'][i%3]:
        ['#ff863c','#ffce75','#e65b30','#f36233','#50c5d1'][i%5])
  }
  g.globalAlpha=1
  // A broad pixel arrow with a running highlight.
  for(let i=-7;i<=7;i++) {
    let right=10-abs(i),left=abs(i)<3?-9:-(abs(i)-2)+3
    for(let j=left;j<right;j++){
      const light=mod(floor(t*3*29)-j,29)
      const c=light<2?'#fff1bb':i>2?'#ed5d23':i<0?'#ffa13c':'#ff7827'
      box(ox+j*10,oy+i*10,10,10,c)
    }
  }
}
function poses(){
  box(0,0,W,H,'#19191d')
  for(let x=16;x<W;x+=28)box(x,0,1,566,'#232428')
  for(let y=6;y<566;y+=28)box(0,y,W,1,'#232428')
  for(let x=16;x<W;x+=112)for(let y=6;y<566;y+=112) {
    box(x-4,y,9,1,'#45464a')
    box(x,y-4,1,9,'#45464a')
  }
  // Each of the eight matched SE columns holds for five film frames.
  const index=step(3,0)
  for(let side=0;side<2;side++) {
    const x=side===0?352:1024, y=506
    const bright=side?'#ff8b38':'#c6c7cd'
    legend(side?'PIXELS':'POSE',x,36,5,bright)
    for(let u of [-1,1])for(let v of [-1,1])
      corner(x+u*222,317+v*224,-u,-v,side?'#b66a38':'#656770')
    for(let j=-15;j<=15;j++){
      box(x+14*j,505,2,j%4?7:14,side?'#844b2d':'#515256')
    }
    for(let j=0;j<16;j++)box(x-220+28*j,505,20,2,'#89878a')
    for(let j=0;j<17;j++)box(x,92+24*j,2,10,'#414246')
    sprite(side?'kiri':'pose','SE',index,x,y,7)
    box(x-9,518,18,4,bright)
  }
  benchArrow()
  // Each pair is a direct visual index into one SE column, read left to right.
  box(0,567,W,201,'#101013')
  box(0,567,W,2,'#414145')
  for(let i=0;i<8;i++){
    const x=135+158*i, y=666, active=i===index
    if(active){
      box(x-77,y-78,154,156,'#ff872c')
      box(x-73,y-74,146,148,'#37271f')
      for(let j=0;j<4;j++)box(x-4*j-3,y-91+j*4,8*j+6,4,'#ff872c')
    }else if(i)box(x-80,y-49,2,98,'#303134')
    g.globalAlpha=active?1:.72
    sprite('pose','SE',i,x-32,717,2)
    sprite('kiri','SE',i,x+30,717,2)
    g.globalAlpha=1
  }
}
const films={hero,directions,sizes,tea,poses}
const descriptions={
  hero:"Tidepost — the morning mail run past the winged lighthouse",
  directions:"Kiri walking in eight directions around the harbour compass",
  sizes:"Pipit, Brio and Vesper crossing the market square",
  tea:"Suzu waving and sipping tea in the sunset garden",
  poses:"Eight matching steps of the southeast walk, from mannequin to Kiri"
}
window.render=async function(view,seconds) {
  if(!Object.hasOwn(films,view)||!Number.isFinite(seconds)) throw Error('Expected a Tidepost view and a time in seconds')
  await ready
  f=mod(floor(seconds*24+1e-7),N)
  t=f/N
  canvas.setAttribute("aria-label", descriptions[view])
  g.save()
  g.imageSmoothingEnabled=false
  try {films[view]()} finally {g.restore()}
}
const query=new URLSearchParams(location.search)
window.render(query.get('view')||'hero',Number(query.get('t')||0))
})()
