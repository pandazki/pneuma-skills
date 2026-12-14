// The Sound. Long cut channels on the page, hinged rows of swell and
// smaller, separately articulated paper breakers.
import {D, line, PI, ease} from './paper.js';
import {rng} from 'papercraft/lib/paperkit-2d.js';

export function channels(g,X,Z,ppu,sea,coast){
  const r=rng(841);
  g.save();
  g.beginPath(); for(const [x,z] of sea)g.lineTo(X(x),Z(z));g.closePath();g.clip();
  g.translate(X(0),Z(0));g.scale(ppu,ppu);
  const inks=['#367892','#2a6687','#214d77','#203e68','#152f56','#13294e'];
  const path=(x,j)=>coast(Math.min(17,x))*.78 + [1.25,3.4,5.8,8.8,12.3,16.1][j]
    + .58*Math.sin(.57*x+1.7*j)+.19*Math.cos(1.27*x-.54*j);
  for(let j=0;j<inks.length;j++){
    const a=Array.from({length:401},(_,i)=>[-52+i*.26,path(-52+i*.26,j)]);
    g.fillStyle=inks[j]; D.poly(g,[...a,[52,42],[-52,42]]);
    line(g,a,'#173558',.118);
    line(g,a.map(([x,y])=>[x,y+.068]),'rgba(152,210,205,.62)',.069);
    for(let k=0;k<65;k++) {
      const x=-44+r()*87, z=path(x,j)+r()*2.75, width=.42+r()*3.26, d=.045+r()*.158;
      g.fillStyle=k%4?'rgba(151,210,205,.26)':'rgba(9,25,61,.42)';
      g.beginPath();g.moveTo(x,z);
      g.bezierCurveTo(x+width*.37,z-d*1.6,x+width*.68,z+.13,x+width,z-.16);
      g.quadraticCurveTo(x+width*.55,z+d,x,z);g.fill();
    }
  }
  // Foamy horseshoes under the boats. Marks are printed on the water and
  // broken into dashes so the illumination travels across their paper.
  for(let [x,z,w,a] of [[-15,13,3,.2],[-.64,9.21,3,.36],[4.38,6.68,3.65,.12],[12.5,7.4,2.9,0],
    [9.66,-1.2,2.92,.49],[14.77,-2.3,2,.28],[-6.53,4.9,2,.2],[19.83,.32,4.51,.07]]){
    g.save();g.translate(x,z);g.rotate(-a);g.lineCap='round';
    for(let i=0;i<4;i++){
      const start=r()*.76+.158;
      g.beginPath();
      g.ellipse(0,0,w+i*.22,.74+i*.26+(x>18?2.02:0),0,start,PI-start*.89);
      g.setLineDash([.36+r()*.44,.13,.165,.41+i*.16]);
      g.strokeStyle=i%2?'#84bebc':'#eee4c8';g.lineWidth=.105-i*.013;g.stroke();
    }
    g.restore();
  }
  g.restore();
}

// Sample the die line in its own dimensions. An overhanging curl can't be
// represented by a height field.
function curves(start,arcs) {
  const out=[start];
  for(const [x1,y1,x2,y2,x3,y3] of arcs){
    const [x0,y0]=out[out.length-1];
    for(let j=1;j<=9;j++) {
      const s=j/9,c=1-s;
      out.push([x0*c*c*c+3*x1*c*c*s+3*x2*c*s*s+x3*s*s*s,
        y0*c*c*c+3*y1*c*c*s+3*y2*c*s*s+y3*s*s*s]);
    }
  }
  return out;
}
const crest=curves([0,0],[
  [1.88,.15,2.05,.26,3.43,1.17],[4.02,1.56,4.54,1.62,4.73,1.5],
  [4.96,1.68,5.25,1.53,5.26,1.41],[5.77,1.37,5.76,.89,5.43,.88],
  [5.48,1.09,5.12,1.24,4.96,1.03],[4.51,.49,5.61,.18,7.37,0]]);
const lip=curves([5.43,.88],[
  [5.46,1.12,5.14,1.24,4.96,1.03],[4.79,.84,4.69,.65,4.78,.49],
  [4.51,.56,4.44,.98,4.74,1.17],[4.41,1.15,4.27,1,4.03,.83],
  [4.19,1.02,4.12,1.16,3.84,1.04],[3.32,.79,2.81,.59,2.21,.46]]);
const froth=crest.slice(9,36).concat(lip);
const comb=curves([0,0],[[1.44,.42,2.34,-.01,3.21,.64],[4.03,1.24,4.59,1.32,5.65,.69],[6.47,.21,6.52,.44,7.37,0]]);
export function tides(W,popup){
  const {card,put,group,animate}=W;
  // Negative width turns a breaker back into the previous one. Leave the
  // approaches to the two jetties open.
  const rows=[
    [-18,9.1,6.6,.74,.32],[-13,9.91,-4.4,.8,.07],[-8.2,7.12,5.3,.79,.19],
    [-5.6,8.66,-5.3,1.2,.13],[-11,12.4,7.3,1.57,.06],[-6.1,11.6,6.34,1.39,.18],
    [-.6,11.48,7.8,.94,-.02],[4.16,9.54,-8.46,1.38,.2],[1.93,8.73,3.37,.6,.08],
    [6.61,7.54,4.23,.79,.16],[10.2,6.21,6.92,1.24,.28],[14.6,8.93,-8,1.63,.16],
    [5.08,3.09,4.14,.576,.28],[7.7,1.65,4.75,.69,.3],[11.12,2.29,-4.87,.74,.18],
    [13.04,.41,3.31,.63,.34],[14.33,2.71,4.33,.97,.19],[17.42,4.59,5.27,1.74,-.06],
    [20.67,3.738,-6.93,1.39,-.08],[23.3,1.57,-4.88,1.74,.51],
    [26.23,.3,5.6,1.25,.2],[23.74,5.51,7.1,1.29,.21],[8,12.23,10,1.78,.26],
    [10.8,14.58,-8,1.82,.12],[-3.5,14.56,-9.65,1.89,.18],[-18.2,16.41,11.8,1.56,.19]];
  rows.forEach(([x,z,w,h,yaw],j)=>{
    const main=j%4!==0||j===18, plate=group(null), fin=group(plate), ph=x*.54-z*.37;
    plate.name=main?'Folding whitecap':'Swell';
    const map=pts=>pts.map(([u,v])=>[(u/7.37-.5)*w,v*h/1.57]);
    const stripe=map(curves([.23,.04],[[2.94,.39,3.31,.99,4.36,1.24],[3.3,.41,4.8,.15,6.66,.028]]));
    const lines=map(curves([.57,.015],[[2.53,.14,3.1,.68,3.62,.75],[3.61,.24,4.07,.23,5.19,.025]]));
    const base=j%2?'#174569':'#152f59';
    put(fin,card(map(main?crest:comb),p=>{
      p.gradient(base,j%2?'#519fa9':'#427e9d');p.felt(.52);
      p.layer(g=>D.poly(g,stripe),j%2?'#226184':'#235070',{depth:.49});
      p.layer(g=>D.poly(g,lines),base,{depth:.49});
      p.draw(g=>{
        line(g,stripe.slice(0,9),'#8ac5c0',.041);
        for(let i=0;i<5;i++) {
          const [x,y]=map([[1.9+i*.307,.259+.138*i]])[0];
          g.fillStyle='#99ceca';D.ell(g,x,y,.077,.036,.53*Math.sign(w));
        }
      });
    },{folds:['bottom'],thickness:.061,edgeWidth:.035,pxPerUnit:46}));
    if(main) {
      put(fin,card(map(froth),p=>{
        p.gradient('#86bbc0','#fff5da');p.felt(.5);
        p.draw(g=>{
          for(let i of [11,14,22,24,29,32]){
            const [a,b]=map([crest[i]])[0];g.fillStyle='#fdf4da';D.ell(g,a,b-.066,.185,.132);
          }
        });
      },{edgeWidth:.022,thickness:.042}),0,0,.061);
    }
    // Second, lower blue fold. Both score lines go all the way to the page.
    const lap=put(plate,card(map(comb.map(([u,v])=>[u*.94+.3,v*.45])),p=>{
      p.gradient('#162f56','#2f6183');
      p.draw(g=>line(g,p.pts,'#77acb0',.118));
    },{folds:['bottom'],edgeWidth:.029,pxPerUnit:36}),0,0,.097);
    const hinge=popup(null,null,{node:plate,x,z,height:h,level:true,yaw});
    animate(t=>{
      const k=ease(.02,.97,hinge.p),u=2.29*t+ph;
      fin.rotation.x=k*(-.61+.244*Math.sin(u)+.137*Math.sin(3.1*t+ph));
      lap.rotation.x=k*(.21+.27*Math.sin(u-1.27));
    });
  });
}
