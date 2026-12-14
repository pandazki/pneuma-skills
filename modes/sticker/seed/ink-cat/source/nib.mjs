// Nib the Ink Cat  •  original drawing and animation
// From the pack root run node source/nib.mjs to draw the four no-key import
// sources. This never writes into the viewer's asset directories.
import { writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

const side = 512, ss = 4, stride = side * ss, frameCount = 32, delay = 6
const { PI, cos, sin, hypot, round, min, max, abs, ceil, floor } = Math
const rad = PI / 180
const unit = v => min(1, max(0,v))
const mix = (a,b,t) => a + (b-a)*t
const ease = v => .5-.5*cos(PI*unit(v))
const range = (n, fn) => Array.from({length:n}, (_,i)=>fn(i))

// Spot inks. Index zero is the transparent stock.
const palette = [[0,0,0]]
function ink(hex) {
  palette.push(hex.match(/../g).map(c=>parseInt(c,16)))
  return palette.length - 1
}
const white=ink('ffffff'), edge=ink('0c0919'), black=ink('151526'), deep=ink('201f3b'),
      navy=ink('313255'), iris=ink('515782'), peri=ink('8f9bda'), ice=ink('d8ecff'),
      cream=ink('fff9dc'), butter=ink('ffdfa0'), mulberry=ink('721e44'), lip=ink('a73355'),
      melon=ink('ff526f'), coral=ink('ff8086'), pink=ink('ffa7a0'), light=ink('ffe5bf'),
      mint=ink('53f6cf'), jade=ink('15b8b4'), dew=ink('baffeb'),
      sun=ink('ffda43'), honey=ink('ff952a'), lemon=ink('ffffa8'),
      pop=ink('ff839f'), berry=ink('ec4065'), candy=ink('ffd1ce')

// Vector drawing on a supersampled indexed canvas. Coordinates are local to
// each joint. Negative scale mirrors a left/right pair about its joint.
const page = new Uint8Array(stride*stride)
let matrix = [1,0,0,1,0,0]
function place(x,y,angle,sx,sy,paint) {
  const [a,b,c,d,e,f] = matrix, old = matrix
  const u=cos(angle*rad), v=sin(angle*rad)
  matrix = [(a*u+c*v)*sx,(b*u+d*v)*sx,(c*u-a*v)*sy,(d*u-b*v)*sy,a*x+c*y+e,b*x+d*y+f]
  paint()
  matrix=old
}
const at = (x,y,angle,paint) => place(x,y,angle,1,1,paint)
const sides = paint => { for(const s of [-1,1]) paint(s) }
function polygon(color,points) {
  const [a,b,c,d,tx,ty] = matrix
  const verts=points.map(([x,y])=>[(x*a+y*c+tx)*ss-.5,(x*b+y*d+ty)*ss-.5])
  let lo=stride, hi=0
  for(const [x,y] of verts) {
    if(x<0||y<0||x>=stride||y>=stride) throw Error('outside canvas at '+[x/ss,y/ss])
    lo=min(lo,ceil(y)); hi=max(hi,ceil(y))
  }
  const rows=Array(hi-lo)
  let prev=verts.at(-1)
  for(const pt of verts) {
    const [[x1,y1],[x2,y2]]=prev[1]<pt[1]?[prev,pt]:[pt,prev]
    const slope=(x2-x1)/(y2-y1)
    for(let y=ceil(y1);y<y2;y++) (rows[y-lo]??=[]).push(ceil(x1+(y-y1)*slope))
    prev=pt
  }
  for(let i=0;i<rows.length;i++) {
    const xs=rows[i]
    if(!xs) continue
    if(xs.length===2) page.fill(color,(lo+i)*stride+min(...xs),(lo+i)*stride+max(...xs))
    else {
      xs.sort((a,b)=>a-b)
      for(let j=1;j<xs.length;j+=2) page.fill(color,(lo+i)*stride+xs[j-1],(lo+i)*stride+xs[j])
    }
  }
}
function oval(c,x,y,w,h=w,tilt=0) {
  const ca=cos(tilt*rad),sa=sin(tilt*rad),n=max(18,ceil(8*Math.sqrt(max(w,h))))
  polygon(c,range(n,i=>{
    const a=2*PI*i/n,X=w*cos(a),Y=h*sin(a)
    return [x+X*ca-Y*sa,y+Y*ca+X*sa]
  }))
}
// Single-contour absolute paths. Flatten before transforming to keep the
// same tessellation through the squash, stretch and counter-rotation.
const paths = new Map()
function trace(d) {
  if(typeof d!=='string') return d
  if(paths.has(d)) return paths.get(d)
  const tokens=d.match(/[MLQCZ]|-?(?:\d+\.?\d*|\.\d+)/g), pts=[]
  let i=0
  const read=()=>+tokens[i++]
  while(i<tokens.length) {
    const kind=tokens[i++]
    if(kind==='Z') break
    const a=read(), b=read()
    if(kind==='L'||kind==='M') { pts.push([a,b]); continue }
    const [x,y]=pts.at(-1), c=read(), e=read(), quad=kind==='Q'
    const X=quad?c:read(), Y=quad?e:read()
    const n=max(5,ceil(1.4*Math.sqrt(hypot(x-a,y-b)+hypot(a-c,b-e)+hypot(c-X,e-Y))))
    for(let j=1;j<=n;j++) {
      const t=j/n, r=1-t
      pts.push(quad? [r*r*x+2*t*r*a+t*t*X,r*r*y+2*t*r*b+t*t*Y] :
        [r**3*x+3*t*r*r*a+3*t*t*r*c+t**3*X,r**3*y+3*t*r*r*b+3*t*t*r*e+t**3*Y])
    }
  }
  if(paths.size<250) paths.set(d,pts)
  return pts
}
const fill=(color,d)=>polygon(color,trace(d))
function brush(c,w,d,closed=false) {
  const p=trace(d)
  let a=p[0], r=w/2
  for(let i=0;i<p.length+(closed?1:0);i++) {
    const b=p[i%p.length]
    const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy)
    if(len>0) {
      const u=dy*r/len,v=dx*r/len
      polygon(c,[[a[0]+u,a[1]-v],[b[0]+u,b[1]-v],[b[0]-u,b[1]+v],[a[0]-u,a[1]+v]])
    }
    if(i<p.length) oval(c,b[0],b[1],r)
    a=b
  }
}
function decal(c,d,w=8,outline=edge) {
  brush(outline,w*2,d,true)
  fill(c,d)
}

// Expand the union of all painted shapes with a circular white cut edge.
// The PNG keeps continuous alpha. For the GIF, only the outside of the
// white rim needs the binary alpha decision.
const cut=10*ss, rim=new Uint8Array(page.length)
const radius=range(cut*2+1,i=>floor(Math.sqrt(cut*cut-(i-cut)**2)))
function finish() {
  rim.fill(0)
  for(let j=0;j<page.length;j++) {
    if(!page[j]||(page[j-1]&&page[j+1]&&page[j-stride]&&page[j+stride])) continue
    const x=j%stride,y=floor(j/stride)
    if(min(x,y,stride-x,stride-y)<=cut) throw Error('cut edge at '+[x/ss,y/ss])
    for(let k=0;k<=cut*2;k++) {
      const p=j+stride*(k-cut),w=radius[k]
      rim.fill(white,p-w,p+w+1)
    }
  }
  const pixels=new Uint32Array(side*side)
  for(let y=0,d=0;y<stride;y+=ss) for(let x=0;x<stride;x+=ss) {
    let red=0,green=0,blue=0,count=0
    for(let i=0;i<ss;i++) {
      const end=(y+i)*stride+x+ss
      for(let k=end-ss;k<end;k++) {
        const index=page[k]||rim[k]
        if(!index) continue
        const rgb=palette[index]
        red+=rgb[0]; green+=rgb[1]; blue+=rgb[2]; count++
      }
    }
    if(count) pixels[d]=round(red/count)<<24|round(green/count)<<16|round(blue/count)<<8|round(255*count/(ss*ss))
    d++
  }
  // Fill tiny isolated gaps between adjacent cut edges. Otherwise these
  // become blinking pinholes on dark chat backgrounds.
  const seen=new Uint8Array(pixels.length), todo=new Int32Array(pixels.length)
  for(let start=0;start<pixels.length;start++) {
    if((pixels[start]&255)===255||seen[start]) continue
    let count=1
    todo[0]=start
    seen[start]=1
    for(let j=0;j<count;j++) {
      const k=todo[j]
      for(const n of [k-1,k+1,k-side,k+side]) if(n>=0 && n<pixels.length && !seen[n] && (pixels[n]&255)!==255) {
        todo[count++]=n
        seen[n]=1
      }
    }
    if(count<95) for(let j=0;j<count;j++) pixels[todo[j]]=0xffffffff
  }
  return pixels
}

// Balloon lettering, drawn as closed outlines. Each letter has a footprint,
// a face, a counter (where needed) and its own pair of specular strokes.
const type={
  Y:[93,'M31 56 C23 46 4 26 2 19 C-4 4 17 -8 28 4 Q38 14 47 30 L64 6 C75 -10 100 5 91 21 Q79 41 62 57 L62 87 C61 105 30 105 30 86 Z',
    null,'M9 15 Q10 8 18 8 M73 10 L77 9'],
  E:[75,'M0 19 Q0 3 14 2 Q35 0 60 1 C78 1 79 26 62 27 L31 28 L31 38 L55 38 C72 38 72 60 56 61 L31 62 L31 73 L61 73 C81 73 79 99 62 99 Q41 101 14 99 Q1 98 1 83 Z',
    null,'M9 18 Q9 11 16 10 L31 9 M41 9 L43 9'],
  P:[79,'M1 17 Q1 4 14 2 C51 -4 79 2 79 34 C79 56 65 70 32 68 L32 86 C32 105 2 106 1 87 Z',
    'M31 25 C53 20 55 48 31 44 Z','M10 20 Q9 11 19 10 L28 9 M38 9 L40 9'],
  '!':[36,'M4 53 L0 15 C-2 -5 38 -6 36 15 L31 54 C30 67 5 67 4 53 Z',null,'M9 19 Q7 9 17 8'],
  W:[110,'M13 86 L0 16 C-3 -3 24 -6 27 11 L35 55 L44 29 C48 18 62 18 66 29 L75 55 L83 12 C86 -5 112 -3 110 15 L97 85 C94 104 72 105 65 90 L55 67 L45 90 C38 105 16 103 13 86 Z',
    null,'M8 17 Q7 10 14 9 M91 16 Q92 10 97 10'],
  H:[83,'M0 15 C0 -4 29 -5 29 13 L29 35 L54 35 L54 14 C54 -5 83 -4 83 15 L83 86 C82 104 54 105 54 86 L54 62 L29 62 L29 86 C28 105 0 105 0 86 Z',
    null,'M8 20 Q7 9 14 9 M62 15 Q63 9 69 9'],
  A:[89,'M1 82 L24 14 C31 -6 59 -5 66 14 L88 82 C95 102 65 108 61 91 L59 84 L30 84 L27 92 C22 108 -6 101 1 82 Z',
    'M36 60 Q42 30 45 30 Q47 30 53 60 Z','M29 24 L32 16 Q35 9 44 9'],
  T:[83,'M27 30 L14 30 C-4 30 -5 1 14 1 L69 1 C88 1 87 30 69 30 L56 30 L56 87 C56 105 28 105 27 87 Z',
    null,'M9 16 Q9 9 16 9 L30 9 M40 9 L42 9'],
  '?':[73,'M23 53 C23 38 46 37 44 28 Q42 18 27 30 C13 44 -8 28 4 14 C21 -8 65 -6 72 20 C79 46 53 49 49 59 C45 70 23 68 23 53 Z',
    null,'M11 21 Q15 14 23 12 M32 9 L34 9'],
  O:[97,'M0 50 C0 16 20 -1 49 -1 C79 -1 97 20 97 50 C97 84 78 102 48 102 C18 102 0 82 0 50 Z',
    'M32 50 C32 18 65 18 65 50 C65 83 32 83 32 50 Z','M13 30 Q17 17 33 11 M44 9 L46 9'],
  F:[76,'M1 18 Q1 3 16 2 L63 1 C81 1 81 29 63 29 L33 29 L33 42 L55 42 C73 42 73 66 55 66 L33 66 L33 86 C33 105 2 105 2 86 Z',
    null,'M10 19 Q10 11 19 11 L30 10 M40 10 L42 10']
}
const words=[
  {text:'YEP!', color:mint, shade:jade, shine:dew,
   // x, baseline offset, tilt, scale
   letters:[[-128,8,-11,1.045],[-23,1,-3,1.035],[72,4,5,1.03],[153,14,13,.98]]},
  {text:'WHAT?',color:sun,shade:honey,shine:lemon,
   letters:[[-174,15,-11,.825],[-78,6,-6,.842],[7,0,1,.85],[88,5,5,.853],[168,17,13,.89]]},
  {text:'OOF',color:pop,shade:berry,shine:candy,
   letters:[[-122,9,-10,1.057],[-1,1,-2,1.08],[113,3,10,1.09]]}
]
function title(id,p) {
  const {text,color,shade,shine,letters}=words[id]
  const y=[86,78,89+8*p.flat][id]
  // Overlap the dark contours first, so adjoining letters share one outline.
  for(let pass=0;pass<3;pass++) letters.forEach(([x,dy,degrees,k],j)=>{
    const letter=text[j], [w,body,hole,spec]=type[letter]
    const bounce=p.bump(j), dot=letter==='!'||letter==='?'
    const lift=[7,5,9][id]*bounce
    const sway=[2.3,1.8,3][id]*sin(p.t+j*.85)
    place(256+x,y+dy-lift,degrees+sway,k,k*(1+.038*bounce),()=>{
      at(-w/2,-50+(pass===0?8:0),0,()=>{
        if(pass===0) decal(edge,body,9.3)
        if(pass===1) decal(shade,body,9.3)
        if(pass===2) {
          at(0,8,0,()=>fill(shade,body))
          fill(color,body)
          if(hole) fill(edge,hole)
          for(const path of spec.split(' M')) {
            const d=path.startsWith('M')?path:'M'+path
            brush(shine,7,d)
            brush(white,3.6,d)
          }
        }
        if(dot) {
          const cx=letter==='!'?17:35
          if(pass<2) oval(edge,cx,86,24)
          else {
            oval(shade,cx,89,15.7,18)
            oval(color,cx,85,15.7,14)
            oval(white,cx-5,80,5,3.2,-27)
          }
        }
      })
    })
  })
}

// Nib. The ears pivot separately from the body. Their inner folds and the
// sweep of reflected violet light simplify into solid shapes at chat size.
function ear(s,p) {
  place(91*s,-72+5*(1-p.flat),s*(p.ears+p.flat*15)+p.swivel,s,1-.09*p.flat-.06*p.shock,()=>{
    fill(edge,'M-58 -23 C-46 -53 3 -102 22 -99 C43 -96 47 -30 45 8 L37 37 L-50 19 Z')
    fill(deep,'M-39 -42 Q-1 -87 20 -90 Q34 -90 35 -20 L28 -4 Z')
    fill(iris,'M-23 -61 C-10 -79 20 -97 25 -86 Q26 -82 18 -82 Q5 -82 -23 -61')
    fill(melon,'M-31 -31 Q-7 -67 15 -71 Q26 -70 27 -10 Z')
    fill(coral,'M-25 -34 Q-4 -60 14 -64 Q19 -57 20 -36 L14 -19 Z')
    fill(pink,'M-11 -42 Q0 -55 9 -57 L8 -44 L15 -46 L12 -28 Z')
  })
}
const silhouette = 'M0 -128 C88 -128 145 -79 155 4 C168 91 119 133 11 133 C-92 133 -165 116 -157 21 C-150 -76 -91 -128 0 -128'
function body(p) {
  // The cat can flick its tail behind the whiskers without losing a whisker.
  sides(s=>place(0,0,0,s===1?.939:s,1,()=>{
    brush(white,19,'M140 14 Q162 10 182 -4')
    brush(white,18,'M142 31 Q164 31 181 37')
  }))
  sides(s=>ear(s,p))
  fill(edge,silhouette)
  fill(deep,'M-147 29 C-143 -67 -76 -119 2 -119 C97 -119 146 -53 147 26 C152 102 85 120 1 121 C-105 123 -150 94 -147 29')
  fill(black,'M-136 24 C-130 -59 -82 -106 1 -106 C81 -106 137 -59 139 22 C141 92 62 109 8 109 C-81 109 -142 87 -136 24')
  // A pool at the hairline with a three-part wet specular.
  fill(navy,'M-127 -34 C-108 -103 -24 -131 42 -110 C10 -107 -13 -100 -38 -84 Q-82 -57 -110 -57 Z')
  at(-63,-87+p.glint,-23,()=>{
    oval(iris,0,0,47,14)
    oval(ice,-4,-1,31,10)
    oval(white,-8,-4,24,7)
    oval(white,38,0,7,6)
    oval(white,-46,5,5,4)
  })
  fill(navy,'M78 -93 C108 -78 135 -45 137 -14 Q119 -62 78 -93')
  fill(iris,'M95 -77 Q113 -65 122 -46 Q106 -65 95 -77')
  sides(s=>place(0,0,0,s,1,()=>{
    fill(navy,'M144 31 Q142 77 94 92 Q138 64 144 31')
    place(0,0,0,s===1?.939:1,1,()=>{
      fill(edge,'M130 12 Q154 6 180 -8 C189 -12 191 -3 185 1 Q158 14 130 18')
      fill(edge,'M136 28 Q161 25 182 32 C190 34 187 44 180 42 Q154 34 136 34')
    })
  }))
}

// A single flexible stroke from the rump to a bead of liquid ink. Use the
// normal of the curve for the highlight, so the tail can curl in any pose.
function tail(p) {
  const {x,tipX,tipY,floorY,flat}=p
  const root=[x+65,floorY-59+24*flat]
  const end=[tipX,tipY]
  const p1=[x+192+5*flat,floorY+21-8*flat]
  const p2=[tipX+58-36*flat,tipY+85-63*flat]
  const path=range(49,i=>{
    const t=i/48, q=1-t
    return root.map((v,j)=>v*q**3+3*p1[j]*q*q*t+3*p2[j]*q*t*t+end[j]*t**3)
  })
  function ribbon(c,begin,stop,offset,size) {
    const a=[],b=[]
    for(let i=begin;i<=stop;i++) {
      const [x,y]=path[i],u=path[max(0,i-1)],v=path[min(48,i+1)]
      const dx=v[0]-u[0],dy=v[1]-u[1],len=hypot(dx,dy)
      const width=size(i/48,(i-begin)/(stop-begin))
      a.push([x-(offset+width)*dy/len,y+(offset+width)*dx/len])
      b.push([x-(offset-width)*dy/len,y+(offset-width)*dx/len])
    }
    polygon(c,[...a,...b.reverse()])
  }
  const pressure=t=>21+10*ease((t-.71)/.26)-5*sin(PI*t)
  ribbon(edge,0,48,0,pressure)
  ribbon(deep,0,48,0,t=>pressure(t)-7)
  ribbon(black,0,48,-4,t=>pressure(t)-9)
  ribbon(iris,17,40,9,(_,u)=>3*sin(u*PI))
  at(tipX,tipY,-35+15*flat+p.swivel,()=>{
    oval(edge,0,0,30.8,34)
    oval(deep,1,0,22,26)
    oval(black,-3,3,20,24)
    oval(iris,0,-14,16,8,8)
    oval(white,-2,-16,9,4.3,5)
    oval(white,11,-11,3)
  })
}

// Forefeet and paw pads. The front of the raised paw has a scalloped edge
// and three separate toes, while the planted feet show the backs.
function beans(x,y,angle,scale=1) {
  place(x,y,angle,scale,scale,()=>{
    const paw='M-31 29 C-44 14 -47 -15 -33 -25 Q-28 -29 -20 -28 C-15 -48 13 -48 18 -28 C40 -34 49 1 33 27 Q4 66 -31 29'
    decal(black,paw,8)
    fill(navy,'M-37 8 Q-36 28 -12 37 Q-31 38 -37 8')
    for(const [x,y,a] of [[-24,-9,-18],[-2,-20,1],[21,-11,18]]) {
      oval(melon,x,y,8,10,a)
      oval(pink,x-1,y-3,5,4,a)
    }
    fill(melon,'M-17 10 Q-10 -5 1 -3 C11 -3 24 10 20 20 C16 30 9 25 2 25 C-8 25 -14 32 -20 22 Q-23 17 -17 10')
    fill(coral,'M-16 12 Q-4 -7 7 2 Q18 11 17 16 C10 21 1 16 -11 21 Q-23 21 -16 12')
    oval(candy,-6,8,5,3,-40)
  })
}
function paw(x,y,angle,scale=1,stretch=1) {
  place(x,y,angle,scale,scale*stretch,()=>{
    const outline='M-32 1 C-31 -35 27 -40 32 -3 C38 31 -27 35 -32 1'
    decal(deep,outline,7.5)
    fill(black,'M-30 1 Q-6 -33 30 -5 C37 24 -25 38 -30 1')
    fill(iris,'M-28 -8 Q-19 -33 7 -25 C18 -21 13 -17 3 -18 Q-16 -20 -28 -8')
    oval(peri,-14,-19,7,2.5,-27)
    for(const x of [-9,8]) brush(navy,5,[[x,8],[x-1,19]])
  })
}

function eye(s,wide,blink,gaze) {
  const k=.87+.248*wide
  const open=1-blink
  const x=s*(65+3*wide)
  if(open>.24) {
    place(x,-15+6*wide,3*s,k,k,()=>{
      oval(edge,0,0,45,52)
      oval(butter,0,0,41,47)
      oval(cream,0,-3,40,42)
      const r=30-15*wide
      at(-s*(4+7*wide)+gaze,2+4*wide,0,()=>{
        oval(edge,0,0,r,r*1.17)
        oval(navy,0,r*.6,r*.68,r*.34)
        oval(edge,0,r*.25,r*.8,r*.5)
        oval(peri,r*.25,.81*r,r*.24,r*.1,-14)
        oval(white,-r*.36,-r*.48,.36*r)
        oval(white,.42*r,-r*.12,.15*r)
      })
      if(blink>.02) {
        const lid= -51+blink*86
        fill(black,[[-46,-56],[46,-56],[46,lid-4],[0,lid+2],[-46,lid-4]])
        brush(edge,5,[[-39,lid-2],[0,lid+2],[39,lid-2]])
      }
    })
  } else {
    place(x,-19,1*s,s,1,()=>{
      brush(cream,14,'M-26 5 Q-5 -42 25 3')
      fill(cream,'M19 -2 Q32 -3 39 -11 Q36 3 24 7')
    })
  }
}
function cheek(x,y,a,scale=1) {
  place(x,y,a,scale,scale,()=>{
    oval(melon,0,0,28,13.5)
    oval(coral,0,-2,26,11)
    for(const dx of [-10,0,10]) brush(light,3.5,[[dx-2,2],[dx+2,-6]])
  })
}
const nose='M-9 -1 C-11 -9 11 -9 9 -1 Q0 12 -9 -1'
function smile(k) {
  if(k>.29) {
    place(0,5,0,.77+.23*k,k,()=>{
      fill(cream,'M-33 2 Q-28 57 0 57 Q28 57 33 2 Q17 12 0 -4 Q-17 12 -33 2')
      fill(mulberry,'M-26 4 Q-20 51 0 51 Q20 51 26 4 Q16 14 0 -2 Q-16 14 -26 4')
      fill(coral,'M-18 31 Q-3 15 18 31 Q1 67 -18 31')
      oval(pink,-5,30,7,3,-18)
      fill(cream,'M-24 5 L-12 6 L-17 18 Q-21 17 -24 5')
      fill(cream,'M24 5 L12 6 L17 18 Q21 17 24 5')
    })
  }
  brush(cream,8.4,'M-36 2 C-32 17 -9 17 0 0 C8 17 31 17 36 2')
  fill(coral,nose)
  oval(candy,-2,-4,4,1.6)
}
function gasp(g) {
  place(0,25+22*g,0,.47+.53*g,.42+.58*g,()=>{
    oval(cream,0,1,29,39)
    oval(mulberry,0,1,22,32)
    oval(lip,0,11,19,18)
    oval(coral,0,19,16,11)
    oval(pink,-3,16,8,4)
    fill(cream,'M-17 -22 L-6 -27 L-10 -14 Q-13 -11 -17 -22')
    fill(cream,'M17 -22 L6 -27 L10 -14 Q13 -11 17 -22')
  })
  fill(coral,nose)
}
function splat(p) {
  const k=p.flat
  // Tongue hangs below the mouth on a delayed beat.
  place(0,5,5+p.tongue*6,1,1+.34*k+.24*p.tongue,()=>{
    const d='M-24 3 Q0 -4 23 3 L23 24 C22 53 -23 54 -23 24 Z'
    decal(melon,d,6)
    fill(coral,'M-18 4 Q0 -1 18 4 L18 26 C13 44 -13 43 -18 27')
    brush(berry,4,'M1 4 L0 21')
    oval(candy,-10,29,5,2.7,40)
  })
  brush(cream,8,'M-37 0 Q-24 17 0 0 Q22 17 37 -2')
  fill(coral,nose)
}
function face(id,p) {
  const {flat:f,shock:g,nod:n}=p
  sides(s=>{
    if(id===2 && f>.35) {
      place(s*66,-30,s*6,.92,1-.19*f,()=>{
        brush(cream,14,'M-20 -21 Q-6 -4 20 20')
        brush(cream,14,'M20 -21 Q6 -4 -20 20')
      })
    } else eye(s,g,id===0&&p.blink>.45 ? 1 : p.blink,p.gaze)
    const press=id===0&&s<0 ? max(0,n) : 0
    cheek(s*(98+16*g+f-15*press),38-13*g-25*f-14*n-4*press,-s*11,.92+.09*n-.17*g-.15*press)
  })
  if(id===2 && f>.35) splat(p)
  else if(id===1) at(0,1-6*g,0,()=>gasp(g))
  else place(0,12-9*p.grin,0,.76+.19*p.grin*(p.blink>.45?1:0),1,()=>smile(p.grin))
}

// Accents use the same edge and two-tone enamel as the letters.
function diamond(x,y,r,c,tilt) {
  if(r<3) return
  place(x,y,tilt,r/32,r/32,()=>{
    const d='M0 -32 Q5 -7 25 0 Q5 6 0 32 Q-5 7 -25 0 Q-6 -6 0 -32'
    decal(c,d,7)
    fill(c===mint?dew:lemon,'M0 -19 L0 3 L-13 0 Q-5 -5 0 -19')
  })
}
function drop(x,y,size,angle) {
  if(size<2) return
  place(x,y,angle,size/12,size/12,()=>{
    fill(edge,'M-12 -2 C-12 -22 13 -23 13 -3 Q13 8 0 22 Q-12 8 -12 -2')
    oval(navy,0,-4,8,9)
    oval(white,-2,-7,4,2.7,-30)
  })
}
function bolt(x,y,s,k) {
  place(x,y,s*9,s*k,k,()=>{
    const d='M-19 44 L-13 -8 L-2 -4 L4 -40 L30 -32 L12 9 L3 6 Z'
    decal(honey,d,7)
    fill(sun,'M-19 44 L-13 -8 L-2 -4 L4 -40 L21 -35 L6 2 L-2 0')
    brush(lemon,4,'M9 -32 L6 -19')
  })
}
function star(x,y,size,a) {
  if(size<5) return
  place(x,y,a,size/30,size/30,()=>{
    const star='M-4 -28 Q0 -34 4 -28 L12 -13 L28 -10 Q35 -9 29 -3 L18 8 L20 25 Q21 32 14 28 L0 20 L-15 28 Q-21 31 -20 24 L-18 8 L-30 -4 Q-35 -10 -27 -11 L-12 -13 Z'
    decal(honey,star,6)
    fill(sun,'M-4 -28 Q0 -34 4 -28 L12 -13 L28 -10 Q31 -9 28 -7 L13 4 L14 21 L0 14 L-20 25 L-18 8 L-30 -4 Q-35 -10 -27 -11 L-12 -13 Z')
    brush(lemon,5,'M-16 -6 L-7 -8 L-1 -20')
  })
}
function dizzy(p) {
  const a=p.t-.52, f=p.flat, r=p.ring
  if(r<.12) return
  place(254,184+48*f+4*sin(a*2),-6-4*cos(2*a),.73+.27*r,1,()=>{
    const orbit=range(61,i=>[139*cos(i*PI/30),23*sin(i*PI/30)])
    brush(edge,14*r,orbit)
    brush(sun,5*r,orbit)
    for(let j=0;j<3;j++) {
      const b=a+j*PI*2/3
      star(141*cos(b),23*sin(b),(24+5*sin(b))*r,b*180/PI*2+7)
    }
  })
}
function puddle(p) {
  const f=ease((p.flat-.48)/.48)
  if(f<.01) return
  place(254,445,0,f,.4+.6*f,()=>{
    fill(edge,'M-206 -6 C-207 -35 -163 -16 -133 -51 L149 -54 C157 -28 207 -42 210 -14 Q211 -7 203 -4 C227 -4 223 18 198 18 C124 17 103 32 33 27 C-30 24 -58 37 -123 25 C-165 18 -226 31 -226 10 Q-226 -1 -206 -6')
    fill(deep,'M-213 10 Q-196 7 -170 -14 L166 -21 Q201 -1 201 9 Q112 17 26 16 Q-162 14 -213 10')
    oval(iris,-195,7,11,3,-11)
    oval(iris,188,-13,10,4,-17)
    oval(iris,66,15,24,3,-3)
  })
}
function accents(id,p) {
  const {t,nod:n,shock:g}=p
  if(id===0) {
    diamond(59,197+16*n,34+6*cos(2*t),mint,-12)
    diamond(441,192+9*n,35+7*sin(2*t),mint,13)
    diamond(468,236,15+4*cos(2*t),sun,6)
    diamond(37,259+7*n,14+6*sin(2*t),sun,-9)
  } else if(id===1) {
    sides(s=>{
      bolt(256+193*s,213-2*g+5*s*sin(t*3),s,.58+.44*g+.04*sin(3*t))
      const pulse=.46+.54*g
      place(256+201*s,262+9*g,10*s,s*pulse,pulse,()=>{
        const len=13+6*g
        brush(edge,24,[[-len,8],[len,-8]])
        brush(sun,10,[[-len,8],[len,-8]])
      })
    })
  } else if(id===2) {
    sides(s=>{
      const a=p.spray, distance=167+47*a
      drop(254+s*distance,369-98*a-15*sin(PI*a)+s*4,15*ease(a*1.7),s*(31+8*a))
      drop(254+s*(185+31*a),388-65*a+9*s,10*ease(a*1.45),s*53)
      if(p.stars>.08) star(247+186*s,226+20*s+6*sin(2*t),p.stars*(21+5*s),s*(22+18*cos(t*3)))
    })
  }
}

// Timing charts in exposure frames. Negative values are anticipation or
// overshoot. Offset samples give the extremities and the letters follow-through.
function keys(frame,chart) {
  const i=(frame%frameCount+frameCount)%frameCount
  for(let j=2;j<chart.length;j+=2) if(i<=chart[j])
    return mix(chart[j-1],chart[j+1],ease((i-chart[j-2])/(chart[j]-chart[j-2])))
}
function pose(id,i) {
  const t=i*PI/16, k=(...c)=>keys(i,c)
  const p={t,x:230,y:267,sx:1.1,sy:1.1,roll:-4,fx:-4,fy:7,tilt:-4,
    floorY:414,tipX:435,tipY:224,flat:0,shock:0,nod:0,grin:0,blink:0,gaze:0,
    ears:1,swivel:0,glint:0,tongue:0}
  if(id===0) {
    const chart=[0,0,3,-.12,7,1,11,-.1,15,.87,20,-.08,24,.06,27,.03,32,0]
    const n=keys(i,chart),lag=keys(i-2,chart)
    const up=k(0,.97,3,.86,7,.55,11,1,15,.63,18,.95,22,.42,26,.21,30,1,32,.97)
    Object.assign(p,{
      nod:n,x:257+3*sin(t),y:335+19*n,sx:1.023+.088*n,sy:1-.16*n,
      roll:4*cos(t)-1+3*n,fx:-2-2*up,fy:3+26*n,tilt:9*cos(t)-4,
      floorY:456,tipX:433+7*sin(t*2),tipY:294+29*lag+6*cos(t),
      ears:8+lag*11,swivel:-5*sin(2*t),glint:9*n,
      blink:k(0,1,22,1,24,0,27,0,29,1,32,1),
      grin:k(0,1,4,.92,7,.71,11,1,15,.73,20,1,25,0,29,.93,32,1),
      up,bump:j=>keys(i-j*.55,[0,.2,3,.51,8,-1,11,1,16,-.8,20,.7,26,-.36,32,.2])
    })
  }
  // The second jump peaks as the nod relaxes and the puddle re-forms.
  // Even when all three GIFs start together, the reactions take turns.
  if(id===1) {
    const chart=[0,1,3,.97,5,1,9,0,12,.19,15,.08,18,.05,20,0,21,.12,24,1,27,.95,32,1]
    const g=keys(i,chart),jump=k(0,.94,3,1,5,.9,9,-.49,12,.14,15,0,17,0,20,-.55,24,1.13,27,.86,29,1,32,.94)
    const floorY=451-34*max(0,jump)
    Object.assign(p,{
      shock:g,jump,x:240+5*g+3*sin(t),y:floorY-125+8*g-19*min(0,jump),
      sx:1.01-.054*g-.13*min(0,jump),sy:.964-.02*g+.24*min(0,jump),
      roll:3*sin(t+.7),fx:-1+5*sin(t),fy:6-g*10,tilt:4*sin(t+.8)+2*g,
      floorY,tipX:435+6*sin(t),tipY:352+10*cos(2*t),
      ears:8+7*g-19*min(0,jump),swivel:3*sin(t*3),glint:-6*g,
      blink:k(0,0,8,0,10,1,11,1,13,0,17,0,19,1,20,1,22,0,32,0),
      gaze:k(0,0,10,0,12,-7,14,-7,16,7,19,7,22,0,32,0),
      clutch:keys(i-.7,chart),bump:j=>keys(i-j*.37,[0,.5,3,.8,6,0,10,-1,13,.45,17,0,20,-1,23,1,27,-.3,32,.5])
    })
  }
  if(id===2) {
    const chart=[0,1,3,.93,6,.99,11,.91,15,.8,19,.17,22,.24,25,0,26,.08,29,1.09,32,1]
    const f=keys(i,chart),lag=keys(i-1.7,chart)
    Object.assign(p,{
      flat:f,x:237+17*f,y:326+51*f,sx:.98+.18*f,sy:.979-.363*f,roll:-6+6*f+3*sin(2*t),
      fx:-4*(1-f),fy:5+16*f,tilt:-10+7*f+5*sin(2*t),
      floorY:450+7*f,tipX:431,tipY:291+136*lag,swivel:-5*cos(t),ears:12+7*lag,glint:7*f,
      blink:k(0,0,15,0,18,.33,21,.39,25,.66,27,1,32,0),gaze:0,grin:0,
      tongue:k(0,.82,3,.15,8,.44,13,.24,18,0,26,0,30,1,32,.82),
      ring:k(0,1,11,1,15,.95,18,0,27,0,29,1,32,1),spray:k(0,.98,2,1,7,.54,11,0,27,0,29,.7,32,.98),
      stars:k(0,0,15,0,19,1,23,.83,26,1,28,0,32,0),
      bump:j=>keys(i-.52*j,[0,-.33,4,.8,10,-.2,14,.23,19,.9,25,.35,29,-.98,32,-.33])
    })
  }
  return p
}
function feet(id,p) {
  const {x,flat:f,shock:g,nod:n}=p
  if(id<0) {
    paw(x-75,416,-6,1.11)
    paw(x+78,416,8,1.11)
  } else if(id===0) {
    const u=p.up,px=x-135-36*u-15*n,py=442-111*u-9*n
    const arm=range(18,j=>{
      const t=j/17
      return [mix(x-112,px,t)-11*u*sin(t*PI),mix(430,py,t)+26*u*sin(t*PI)]
    })
    brush(edge,66,arm)
    brush(deep,51,arm)
    brush(black,41,arm)
    beans(px,py,-22+16*sin(3*p.t)-7*n,.95)
    paw(x+76,454,7,1.04,1-.14*n)
  } else if(id===1) {
    sides(s=>{
      const lift=p.clutch
      paw(x+s*(81+8*lift),451-83*lift+3*s*g,19*s*lift,1+.04*lift,1+.16*lift)
    })
  } else {
    sides(s=>paw(x+s*(85+52*f),450+4*f,13*s+9*f,1+.06*f,1-.07*f))
  }
}
function scene(id,i) {
  const p=pose(id,i), {x,y,flat:f}=p
  if(id===2) puddle(p)
  if(id===-1) {
    drop(432,145,15,18)
    drop(465,170,8,46)
  }
  tail(p)
  if(id===1 && p.jump>.13) sides(s=>{
    const k=ease((p.jump-.13)/.65)
    beans(x+s*(85+22*k),p.floorY-23+31*k+s*(6+7*sin(p.t*3)),(35+8*sin(p.t*3))*s,.82*k)
  })
  place(x,y,p.roll,p.sx,p.sy,()=>body(p))
  place(x+p.fx,y+p.fy,p.tilt,1+.06*f,1-.10*f,()=>face(id,p))
  feet(id,p)
  if(id!==-1) {
    accents(id,p)
    title(id,p)
    if(id===2) dizzy(p)
  }
}
function draw(id,i) {
  page.fill(0)
  place(4,4,0,504/512,504/512,()=>scene(id,i))
  return finish()
}

// PNG and GIF writers. No fonts, native drawing libraries, or media inputs.
const buf=Buffer.from, concat=Buffer.concat
function png(pixels) {
  function u32(n) {
    const b=Buffer.alloc(4)
    b.writeUInt32BE(n)
    return b
  }
  function chunk(kind,bytes) {
    const data=concat([buf(kind),bytes])
    return concat([u32(bytes.length),data,u32(crc32(data))])
  }
  const rows=Buffer.alloc(side*(1+4*side))
  for(let i=0;i<pixels.length;i++) rows.writeUInt32BE(pixels[i],i*4+1+floor(i/side))
  return concat([buf('89504e470d0a1a0a','hex'),
    chunk('IHDR',concat([u32(side),u32(side),buf([8,6,0,0,0])])),
    chunk('IDAT',deflateSync(rows,{level:9})),chunk('IEND',buf([]))])
}
// Keep all spot inks, then use the remaining slots for edge coverage.
// Choose the samples with the greatest weighted residual across the whole
// loop. Sharing one table keeps similar glints from flickering on holds.
function indexFrames(frames) {
  const table=palette.slice(), histogram=new Map()
  for(const f of frames) for(const v of f)
    if(v&128) histogram.set(v,(histogram.get(v)??0)+1)
  const colors=Array.from(histogram,([v,n])=>({
    v, rgb:[v>>>24,v>>>16&255,v>>>8&255], weight:Math.sqrt(n),dist:Infinity,slot:0
  }))
  function add(i) {
    const [r,g,b]=table[i]
    let worst=null,peak=0
    for(const c of colors) {
      const d=(c.rgb[0]-r)**2+1.3*(c.rgb[1]-g)**2+(c.rgb[2]-b)**2
      if(d<c.dist) { c.dist=d; c.slot=i }
      if(c.dist*c.weight>peak) { peak=c.dist*c.weight; worst=c }
    }
    return worst
  }
  let next
  for(let i=1;i<table.length;i++) next=add(i)
  while(next&&table.length<256) next=add(table.push(next.rgb)-1)
  const bytes=Buffer.alloc(768)
  buf(table.flat()).copy(bytes)
  for(const c of colors) histogram.set(c.v,c.slot)
  const indexed=frames.map(f=>{
    const pixels=Buffer.alloc(f.length)
    for(let i=0;i<f.length;i++) if(f[i]&128) pixels[i]=histogram.get(f[i])
    return pixels
  })
  return {bytes,indexed}
}
function gifFrame(pixels) {
  const data=[], dict=new Map()
  let codeSize=9, next=258, bits=0, count=0
  function write(code) {
    bits|=code<<count
    count+=codeSize
    while(count>=8) { data.push(bits&255); bits>>>=8; count-=8 }
  }
  write(256)
  let prefix=pixels[0]
  for(let i=1;i<pixels.length;i++) {
    const suffix=pixels[i], pair=prefix*256+suffix, lookup=dict.get(pair)
    if(lookup!==undefined) { prefix=lookup; continue }
    write(prefix)
    if(next===1<<codeSize && codeSize<12) codeSize++
    if(next===4096) { write(256); codeSize=9; next=258; dict.clear() }
    else dict.set(pair,next++)
    prefix=suffix
  }
  write(prefix)
  if(next===1<<codeSize && codeSize<12) codeSize++
  write(257)
  if(count) data.push(bits&255)
  // Transparent background, restore before next frame.
  const out=[33,249,4,9,delay,0,0,0,44,0,0,0,0,0,2,0,2,0,8]
  for(let i=0;i<data.length;i+=255) out.push(min(255,data.length-i),...data.slice(i,i+255))
  out.push(0)
  return buf(out)
}
function gif(id) {
  const {bytes,indexed}=indexFrames(range(frameCount,i=>draw(id,i)))
  return concat([buf('GIF89a'),buf([0,2,0,2,247,0,0]),bytes,buf([33,255,11]),
    buf('NETSCAPE2.0'),buf([3,1,0,0,0]),...indexed.map(gifFrame),buf([59])])
}
writeFileSync('source/nib.png',png(draw(-1,0)))
for(let id=0;id<3;id++) writeFileSync('source/s0'+(id+1)+'.gif',gif(id))
