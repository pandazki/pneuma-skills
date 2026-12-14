import { ink, ivory, red, sea, brass, layer, plank, stock, box, oval, line, poly } from './paper.js';
// Split staves and dark hoops of a herring barrel.
export function barrel(on,x,z,s=1){
  on([[-.47,0],[.47,0],[.57,.57],[.52,1.19],[.43,1.29],[-.44,1.29],[-.54,1.17],[-.58,.57]],P=>{
    plank(P,'#bd753d',false,7);layer(P,g=>{
      for(const y of [.17,.92]){box(g,-.61,y,1.22,.16,ink);oval(g,.21,y+.08,.045,.045,ivory)}
      box(g,-.51,1.16,1.02,.14,brass);oval(g,0,.616,.18,.18,ivory);oval(g,0,.62,.116,.116,red)
    },.34)
  },x,z,{scale:s,cross:'half',yaw:-.43})
}
export function net(on,x,z,scale=1) {
  const pts=[[-1.53,0],[-1.32,0],[-1.32,.54],[.12,.31],[1.32,.56],[1.32,0],[1.53,0],[1.53,2.38],[1.32,2.38],[1.32,2.04],[.48,1.69],[-.19,1.62],[-.94,1.84],[-1.32,2.03],[-1.32,2.37],[-1.53,2.37]];
  on(pts,P=>{
    stock(P,sea);layer(P,g=>{
      for(let j=-8;j<=8;j++)for(let s of [-1,1])line(g,[[j*.43,0],[j*.43+s*2.5,2.5]],'#9db5a2',.05);
      for(let a of [-1.54,1.29]){
        box(g,a,0,.25,2.5,'#6a392c');box(g,a,2.09,.26,.19,ivory)
      }
    },.23);layer(P,g=>{
      for(let i=0;i<8;i++){let a=-1.17+i*.335;oval(g,a,1.52+.227*a*a,.148,.14,i%2?ivory:'#ea7129')}
      for(const [u,v] of [[.18,.87],[-.58,1.04],[.93,1.1]]){
        oval(g,u,v,.123,.38,'#c2d6c1',.3);oval(g,u+.05,v-.17,.029,.029,ink);poly(g,[[u-.08,v+.23],[u-.28,v+.46],[u+.05,v+.45]],ivory)
      }
    },.31)
  },x,z,{scale,yaw:-.13})
}
export function coiled(g,x,z,s) {
  g.save();g.translate(x,z);g.scale(s,s);
  for(let i=0;i<4;i++){
    g.beginPath();g.arc(i*.025,0,.52-i*.108,0,Math.PI*2);g.strokeStyle='#734934';g.lineWidth=.129;g.stroke();g.strokeStyle='#f7c77a';g.lineWidth=.079;g.stroke()
  }
  line(g,[[.18,.02],[.5,-.31],[.74,-.31],[.87,-.59]],ivory,.087);g.restore()
}
