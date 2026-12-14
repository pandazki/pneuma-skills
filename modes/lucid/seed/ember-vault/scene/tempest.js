import * as T from 'three';
import {mesh,buffer,tau,range,random,V} from './carving.js';
import {noise,sources} from './patina.js';

// Stacked ragged flame fronts and sparks share the same gust as the
// banners. All cycles are pure functions of the recording clock.
function hearths(scene,u){
 const p=[],ix=[],uv=[],attr=[];
 function sheet(x,y,z,w,h,id,type){
  const n=p.length/3;
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
   p.push(x,y,z);uv.push(a,b);attr.push(w,h,id,type);
  }
  ix.push(n,n+1,n+2,n,n+2,n+3);
 }
 for(let j=0;j<sources.length;j++){
  const [x,y,z]=sources[j];
  sheet(x,2.176,z,1.166,1.429,j,0);
  sheet(x,2.18,z+.091,.743,1.04,j,1);
  sheet(x,y+.16,z,3.86,3.72,j,2);
 }
 sheet(0,1.827,-8.144,4.96,2.47,0,3);
 sheet(0,6.824,-8.163,3.36,4.136,1,4);
 const g=buffer(p,ix,uv);
 g.setAttribute('sizeId',new T.Float32BufferAttribute(attr,4));
 const fire=mesh(scene,g,new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`
  attribute vec4 sizeId;
  varying vec2 st;
  varying vec2 idx;
  void main(){
   st=uv;idx=sizeId.zw;
   vec3 v=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
   vec3 right=normalize(vec3(v.z,0.,-v.x));
   vec3 p=position+right*(uv.x-.5)*sizeId.x;
   p.y+=(uv.y-step(1.5,idx.y)*.5)*sizeId.y;
   p+=v*(idx.y>1.5?.359:.071);
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
  uniform float time,squall,pulse;
  uniform vec4 firePower;
  varying vec2 st,idx;
  ${noise}
  void main(){
   float flicker=firePower[int(idx.x)];
   vec2 p=vec2((st.x-.5)*2.,st.y);
   if(idx.y>1.5){
    float r=length(2.*st-1.);
    float halo=pow(max(0.,1.-r),3.);
    float strength=idx.y>3.5?.26*pulse:idx.y>2.5?.63*pulse:.73*flicker;
    gl_FragColor=vec4(vec3(1.,.282,.039)*halo*strength,1.);
    return;
   }
   float t=time*1.49+idx.x*7.73+idx.y*2.;
   p.x-=p.y*(.23+.57*squall+.25*sin(t*3.));
   vec2 q=vec2(p.x*3.4,p.y*2.77-t*2.5);
   float curl=field(q)*.66+field(q*2.27)*.34;
   float flame=.77-abs(p.x+.43*(curl-.5))*1.03-p.y*.81+.31*(flicker-1.);
   float flameEdge=flame+.83*(curl-.53)+.206*(field(q*4.93)-.56);
   float body=smoothstep(.026,.19,flameEdge)*(1.-smoothstep(.73,.985,p.y));
   body*=1.-smoothstep(.77,1.,abs(st.x-.5)*2.);
   float core=smoothstep(.21,.64,flameEdge);
   vec3 c=mix(vec3(2.8,.39,.014),vec3(6.,3.5,1.01),core)*body;
   gl_FragColor=vec4(c,1.);
  }`
 }));
 fire.renderOrder=4;fire.layers.enable(3);
 const sparks=[],meta=[];
 for(let j=0;j<473;j++){
  const a=random()*tau,mag=range(.024,.441);
  let [x,y,z]=sources[j%4];
  if(j>307){x=range(-1.49,1.49);y=1.62;z=-8.213}
  sparks.push(x+Math.cos(a)*mag,y+range(-.12,.09),z+Math.sin(a)*mag);
  meta.push(random(),range(.266,.67),range(.38,2.48));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(sparks,3));
 geo.setAttribute('life',new T.Float32BufferAttribute(meta,3));
 const ashes=new T.Points(geo,new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
  attribute vec3 life;
  uniform float time,squall,screenH;
  varying float fade;
  void main(){
   float t=fract(time*life.y+life.x);
   vec3 p=position;
   p.y+=t*life.z;
   p.x+=t*(.19+.74*squall+.351*sin(8.*t+life.x*74.));
   p.z+=t*.24*cos(11.*t+life.x*69.);
   fade=(1.-t*t)*(.56+.36*sin(24.*t+life.x*91.));
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   float projectedHeight=screenH*projectionMatrix[1][1]/max(.0001,gl_Position.w);
   gl_PointSize=max(1.,projectedHeight*(.006+.012*life.y)*(.49+fade));
  }`,
  fragmentShader:`
  varying float fade;
  void main(){
   float q=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(vec3(3.,1.23,.14)*q*fade,1.);
  }`
 }));
 ashes.layers.enable(3);ashes.frustumCulled=false;ashes.renderOrder=5;scene.add(ashes);
}

function rainfall(scene,u){
 const count=4213;
 const p=[],meta=[];
 for(let i=0;i<count;i++){
  const x=range(-19,19),y=random(),z=range(-27,17),d=range(.083,.45),v=range(.41,.93);
  for(const top of [0,1]){
   p.push(x,y,z);meta.push(top,d,v);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('drop',new T.Float32BufferAttribute(meta,3));
 const rain=new T.LineSegments(g,new T.ShaderMaterial({
   uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec3 drop;
    varying float opacity;
    uniform float time,squall,flash;
    void main(){
     float f=fract(position.y-time*drop.z);
     vec3 p=vec3(position.x,21.*f,position.z);
     float wind=.08+.19*squall;
     p.x+=wind*(16.-p.y)+.14*sin(position.z+time*.67);
     p+=vec3(-wind,1.,-.072)*drop.x*drop.y*(1.+squall*.42);
     opacity=(.07+.13*squall+flash*.18)*drop.y*(1.-drop.x*.89)*(.63+.37*f);
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`
    varying float opacity;
    void main(){gl_FragColor=vec4(.42,.672,.947,opacity);}
   `
 }));
 rain.frustumCulled=false;rain.renderOrder=6;scene.add(rain);
}

function flock(scene){
 const count=8,points=new Float32Array(count*2*9*3);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(points,3));
 const birds=mesh(scene,geo,new T.MeshBasicMaterial({color:0x23313b,side:T.DoubleSide}));
 birds.frustumCulled=false;
 return t=>{
  let n=0;
  for(let i=0;i<count;i++){
   const a=t*.156+i*.273,r=4.1+i*.36,x=Math.cos(a)*r-7,z=Math.sin(a)*r-16,y=6.35+Math.cos(i*13+a)*1.27;
   const wing=.209*Math.sin(t*7.8+i*3)*Math.max(.1,Math.sin(i+t*1.21));
   for(const s of [-1,1]){
    function pt(w,h,d){
     const size=.69+.19*Math.sin(i*11.21);
     points[n++]=x+size*(s*w*Math.cos(a)-d*Math.sin(a));
     points[n++]=y+h*size;
     points[n++]=z+size*(s*w*Math.sin(a)+d*Math.cos(a));
    }
    pt(0,0,.136);pt(.23,.071+wing*.36,.046);pt(0,-.031,-.198);
    pt(0,-.031,-.198);pt(.23,.071+wing*.36,.046);pt(.233,.068+wing*.36,-.117);
    pt(.233,.068+wing*.36,-.117);pt(.23,.071+wing*.36,.046);pt(.456,wing,-.167);
   }
  }
  geo.attributes.position.needsUpdate=true;
 };
}

export function weather(scene,u){
 u.screenH={value:1};
 hearths(scene,u);rainfall(scene,u);
 const ravens=flock(scene);
 return function animate(t,h){
  const storm=(t+1.4)%16.7;
  const beat=(delay,width)=>Math.exp(-(((storm-delay)/width)**2));
  const wind=.13+.72*beat(6.81,1.69)+.115*Math.sin(t*1.21);
  // A single gust, a distant pulse of sheet lightning, then an afterglow.
  u.flash.value=.33*beat(6.16,.15)+.79*beat(6.51,.29)+.293*beat(6.94,.91);
  u.time.value=t;u.squall.value=wind;u.screenH.value=h;
  u.pulse.value=.983+.049*Math.sin(t*2.74)+.126*beat(8.41,1.14);
  for(let i=0;i<4;i++){
   const f=.97+.077*Math.sin(t*9.37+i*4)+.071*Math.cos(t*16.2+i)+.043*Math.sin(t*7.133-i*1.46);
   u.firePower.value.setComponent(i,f);
  }
  ravens(t);
  return wind;
 };
}
