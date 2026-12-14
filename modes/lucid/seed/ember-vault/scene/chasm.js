import * as T from 'three';
import {V,kit,cube,tip,rod,tau,sides,buffer,range,random} from './carving.js';
import {noise,surfaceVertex} from './patina.js';

// The lower city uses a different scale of detail. Lit lancets, narrow
// buttresses and steep roofs remain silhouettes through the valley mist.
const fragment=`
 varying vec3 P,N,C;
 varying vec2 st;
 uniform float time,flash;
 uniform sampler2D rock;
 ${noise}
 void main(){
  vec2 p=vec2(P.x+.73*P.z,P.y);
  float l=length(P.xz*vec2(.82,.93));
  float plumes=field(vec2(p.x*.27+time*.019,p.y*.124))-.5;
  float mist=sat(.071+.015*(l-12.)+.034*max(0.,1.-P.y)+.17*plumes);
  float pattern=texture2D(rock,p*.199).r;
  float grain=field(p*vec2(3.,.54));
  float light=.46+.82*max(0.,dot(normalize(N),normalize(vec3(.61,.82,-.26))));
  vec3 base=vec3(.018,.029,.041)*light*(grain*.58+.39+pattern)*C;
  #ifdef CHAPEL
    float row=st.y*5.;
    vec2 cell=vec2(st.x*4.,row);
    vec2 w=fract(cell);
    float key=hash21(floor(cell)+floor(P.xz*.37));
    float arch=1.-smoothstep(.135,.206,abs(w.x-.5)+max(w.y-.62,0.)*.89);
    arch*=smoothstep(.163,.248,w.y)*step(.4,row);
    float glow=smoothstep(.68,.98,key)*arch;
    base=mix(base,vec3(.002,.004,.008),arch*.88);
    base+=vec3(.86,.362,.105)*glow*C.r*.48;
    base*=.69+.31*smoothstep(.013,.053,w.y);
  #endif
  #ifdef FENESTRA
    vec2 q=vec2(abs(st.x-.5)*2.,st.y);
    float arch=1.-smoothstep(.83,.98,q.x+max(0.,q.y-.731)*3.6);
    float bar=smoothstep(.089,.167,abs(fract(st.x*5.)-.5));
    float lightLeak=(1.-bar)*arch*(1.-smoothstep(.81,.99,q.y));
    float glass=.52+.48*hash21(floor(st*vec2(17.,21.)));
    base=vec3(.009,.015,.021)+C.r*vec3(.83,.38,.103)*glass*(lightLeak*1.53+arch*.093);
  #endif
  #ifdef PIN
   base=C*vec3(1.24,.562,.171);
  #endif
  vec3 air=mix(vec3(.05,.117,.181),vec3(.137,.264,.364),sat(.46-P.y*.077+plumes*.42));
  float fog=mist*mist*.86+mist*.122;
  vec3 result=mix(base,air,fog);
  result+=flash*(air*(.18+.69*mist)+.29*base);
  gl_FragColor=vec4(result,1.);
 }
`;
export function chasm(scene,u){
 function mat(mode){return new T.ShaderMaterial({vertexShader:surfaceVertex,fragmentShader:fragment,uniforms:u,vertexColors:true,defines:{[mode]:1}})}
 const old=mat('RUIN'),lit=mat('CHAPEL'),pin=mat('PIN'),window=mat('FENESTRA');
 const k=kit(scene,0),{place,local}=k;
 const spire=new T.CylinderGeometry(.012,.715,1,4).rotateY(Math.PI/4);
 const lancet=new T.PlaneGeometry();
 const cliff=new T.DodecahedronGeometry(1,0);
 const stoneTaper=new T.CylinderGeometry(.49,.79,1,7);
 function tower(x,z,y,w,spireH,luxury){
  const h=w*range(2.54,4.39);
  const value=range(.38,1.1);
  local(x,0,z,range(-.176,.176),()=>{
   place(cube,lit,0,y-h*.5,0,w,h,w,0,value);
   place(stoneTaper,old,0,y-h-10,0,w*1.45,20.1,w*1.45,0,.75);
   place(cube,old,0,y-.102,0,w*1.13,.143,w*1.13,0,.74);
   if(spireH>0){
    place(spire,old,0,y+spireH*.5,0,w,spireH,w,0,.61);
    place(cube,old,0,y+spireH,0,.034,w*.94,.034);
   }
   if(!luxury)return;
   for(const s of sides)for(const j of sides){
    const xx=s*w*.468,zz=j*w*.468,top=w*range(.29,.73);
    place(cube,old,xx,y-h*.51+top*.46,zz,w*.154,h*1.03+top,w*.154);
    place(spire,old,xx,y+top,zz,w*.173,w*.57,w*.173);
    place(cube,old,xx,y+top+w*.26,zz,.036,w*.439,.036);
   }
   for(let j=1;j<=3;j++)place(cube,old,0,y-h*.223*j,0,w*1.039,.093,w*1.039);
   place(lancet,window,0,y-w*.817,w*.51,w*.723,w*1.36,1,0,random()<.53?.93:.09);
  });
 }
 // Bridge spandrel, cut all the way through. Mesh shared across all spans.
 const pts=[[-.5,0],[.5,0],[.5,-1.119],[.359,-1.119],[.359,-.678]];
 for(let j=0;j<=18;j++)pts.push([.36*Math.cos(j*Math.PI/18),-.68+.55*Math.sin(j*Math.PI/18)]);
 pts.push([-.36,-1.119],[-.5,-1.119]);
 const bridge=new T.ExtrudeGeometry(new T.Shape(pts.map(q=>new T.Vector2(...q))),{depth:.39,bevelEnabled:false});
 function viaduct(x,y,z,n,w,angle){
  local(x,y,z,angle,()=>{
   for(let j=0;j<n;j++){
    const a=(j-(n-1)*.5)*w;
    place(bridge,old,a,y,0,w,w,w);
    place(cube,old,a,y,0,w,.166,w*.461);
    place(cube,old,a-.5*w,y-4.-w,0,w*.31,8.,w*.45);
    place(cube,old,a-.5*w,y-w*.35,.39*w,w*.11,w*1.71,w*.142);
    if(j%3===0)tower(a-.5*w,w*.24,y+range(.43,1.32),.84,range(.81,2.336),false);
    for(let i=0;i<4;i++)place(cube,old,a+(i-2)*w/4,y+.122,w*.381,.16,.28,.143);
    if(random()>.24)place(cube,pin,a-.5*w,y+.303,w*.433,.041,.091,.047,0,range(.24,.98));
   }
  });
 }
 for(let i=0;i<54;i++){
  const x=-52+i*1.67;
  tower(x,range(-55,-46),range(-10.7,-6.81),range(1.31,2.23),range(.9,3.39),i%5===0);
 }
 for(let i=0;i<27;i++){
  const x=-43+i*2.71;
  tower(x,range(-38,-32),range(-5.71,.25),range(.89,1.95),range(.79,3.21),i%4===0);
 }
 // Masses at the shoulders of the opening view, and a rift directly
 // behind the sanctuary. Each is a knot of towers growing out of crags.
 for(const [x,z,h] of [[-18.9,-26.7,5.15],[2.95,-26.,5.65],[-11.5,-34,-1.42],[17,-24,6.58],[-28,-13,9.2]]){
  for(let i=0;i<22;i++){
   const dx=range(-4.89,4.89),y=h-6.97-range(0,4)-Math.abs(dx)*.84;
   place(cliff,old,x+dx,y-9.45,z+range(-3,3.3),range(1.12,2.43),12.5,range(1.39,2.73),range(-.35,.35),.84,range(-.13,.13),range(-.14,.14));
   if(i%2)tower(x+dx,z+range(-3.,2.84),y+range(2.,5.52),range(.53,1.22),range(.56,2.98),i%3===0);
  }
  tower(x,z,h,2.89,3.96,true);
  tower(x-2.,z+.46,h-1.47,1.48,2.51,true);
  tower(x+1.88,z+.009,h-2.19,1.46,3.99,true);
  tower(x+.75,z+1.91,h-3.29,1.92,1.47,true);
 }
 tower(-14.38,-29.55,2.347,1.37,2.25,true);
 tower(-14.86,-30.16,1.316,1.42,1.351,false);
 viaduct(-10,.11,-28,11,2.42,.023);
 viaduct(8.33,-.75,-23.1,9,2.98,-.145);
 viaduct(-8.64,-2.6,-19.71,9,3.11,.224);
 viaduct(7.21,-6.29,-17.,11,3.78,-.034);
 for(const s of sides){
  viaduct(s*19,-4.3,-3.1,10,3.139,1.36);
  for(let i=0;i<18;i++)tower(s*range(21.,32.),-22+i*2.526,range(-6.,2.272),range(.82,2.31),range(1.51,4.91),i%2===1);
  for(let i=0;i<9;i++)tower(s*range(.6,20.),range(-18.73,-14.5),range(-6.2,-1.93),range(.74,1.32),range(.72,2.43),i%2===0);
 }
 k.finish();
}
