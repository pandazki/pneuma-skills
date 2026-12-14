import * as T from 'three';
import {textureFrom} from './assets.js';

export const pi=Math.PI, sat=x=>Math.max(0,Math.min(x,1));
let state = 14425;
export const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
export const range=(a,b)=>a+rand()*(b-a);
export const west=z=>Math.min(-8.66,Math.max(-12.88,-12.27-.339*z));
export const fires=[[-3.57,3.78],[8.01,4.92],[-3.93,-9.4],[4.48,-9.46]];
export const uniform={
  uTime:{value:0}, uMirror:{value:false}, uTex:{value:null}, uNormal:{value:null}, uORM:{value:null},
  uReflect:{value:null}, uVP:{value:new T.Matrix4()}, uHero:{value:new T.Vector3()},
  uView:{value:new T.Vector3()}, uAO:{value:null}, uGate:{value:0},
  uFires:{value:fires.map(([x,z])=>new T.Vector3(x,2.13,z))},
};
export async function loadMaps(){
  [uniform.uTex.value,uniform.uNormal.value,uniform.uORM.value]=await Promise.all(
    ['ashlar','normal','orm'].map((s,i)=>textureFrom('./textures/'+s+'.png',{srgb:i===0,anisotropy:4})));
}
// Static contact shadows and pooled candlelight on the flagstones.
const atlas=document.createElement('canvas');
atlas.width=atlas.height=1024;
const pen=atlas.getContext('2d');
pen.fillStyle='#ff0000';pen.fillRect(0,0,1024,1024);
pen.setTransform(16,0,0,16,512,640);
uniform.uAO.value=new T.CanvasTexture(atlas);
uniform.uAO.value.flipY=false;
export function contact(x,z,w,d,opacity=.85,warm=false){
  pen.save();pen.translate(x,z);pen.scale(w,d);
  const g=pen.createRadialGradient(0,0,.06,0,0,1);
  g.addColorStop(0,'rgba(0,'+(warm?255:0)+',0,'+opacity+')');
  g.addColorStop(.48,'rgba(0,'+(warm?125:0)+',0,'+opacity*.68+')');
  g.addColorStop(1,'rgba(0,0,0,0)');
  pen.fillStyle=g;pen.fillRect(-1,-1,2,2);pen.restore();
  uniform.uAO.value.needsUpdate=true;
}

export const noiseGLSL=`
float hash(vec2 p){
 vec3 v = fract(p.xyx*vec3(.1031,.1030,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
 mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
`;
export const clipGLSL=`
uniform vec3 uView,uHero;
uniform bool uMirror;
float hideChurch(){
 float f=smoothstep(-.24,.24,uView.z);
 float fromFront=smoothstep(-15.4,-13.15,uHero.z);
 float fromBack=1.-smoothstep(-14.1,-11.95,uHero.z);
 return mix(fromFront,fromBack,f);
}
float cutout(vec3 p){
 vec3 delta=p-uHero-vec3(0,1.1,0);
 float ahead=dot(delta,uView);
 float r=length(delta-uView*ahead);
 return smoothstep(1.29,1.68,r)+1.-smoothstep(.45,1.6,ahead);
}
`;
const vert=`
attribute vec4 settings;
varying vec3 vP,vN,vLoc,vHalf,vCol;
varying vec4 vData;
void main(){
 mat4 tr=modelMatrix*instanceMatrix;
 vec4 p=tr*vec4(position,1.);
 vP=p.xyz;vN=normalize(mat3(tr)*normal);
 vHalf=.5*vec3(length(tr[0].xyz),length(tr[1].xyz),length(tr[2].xyz));
 vLoc=position*2.;
 vData=settings;
 vCol=instanceColor;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;
const frag=`
varying vec3 vP,vN,vLoc,vHalf,vCol;
varying vec4 vData;
uniform sampler2D uTex,uNormal,uORM,uReflect,uAO;
uniform mat4 uVP;
uniform vec3 uFires[4];
uniform float uTime,uGate;
${noiseGLSL}
${clipGLSL}
void main(){
 vec3 p=vP;
 float kind=vData.x;
 if(uMirror && p.y<.005)discard;
 if(vData.w>.01 && !uMirror && vData.w>mix(16.,1.2,hideChurch()))discard;
 if(!uMirror && kind!=1. && p.y>uHero.y+.37 && cutout(p)<hash(floor(gl_FragCoord.xy))) discard;
 vec3 N=normalize(vN);
 if(kind==4. || kind==5.){
   float depth=dot(uHero-p,uView);
   float sky=smoothstep(15.,58.,depth);
   float cloud=noise(.39*p.xz+.12*p.y+vec2(.045*uTime,.01*uTime))*.53+.36*noise(vec2(p.x+p.z,p.y)*1.2+uTime*.035);
   float ambient=.09+.142*sky+smoothstep(3.7,14.,-p.y+cloud*3.1)*.69;
   float lightshaft=noise(p.xz*.22+vec2(uTime*.024,0.));
   vec3 fog=vec3(.088,.216,.57)*(.69+.83*cloud+.46*lightshaft);
   vec3 wall=vCol*.25*vec3(.29,.36,.65)*(.3+max(0.,dot(N,normalize(vec3(-.75,1.,.13))))*3.);
   wall+=vec3(.021,.038,.088)*(.55+vData.y);
   wall*=.67+.66*noise(p.xy*9.+p.z);
   if(kind==5.)wall+=vCol*vData.z*.45;
   else wall+=vec3(.038,.065,.137)*max(0.,N.y)*noise(p.xz*19.);
   gl_FragColor=vec4(mix(wall,fog,min(.99,ambient)),1.);
   return;
 }
 float seed=vData.y;
 vec3 a=abs(N);
 vec2 uv=(a.y>.7?p.xz:a.x>.7?p.zy:p.xy)*.208+seed;
 vec3 tex=texture2D(uTex,uv).rgb;
 vec2 bump=texture2D(uNormal,uv).xy-.5;
 float rough=texture2D(uORM,uv).g;
 vec3 planeDist=(1.-abs(vLoc))*vHalf;
 float edge=max(min(planeDist.x,planeDist.y),min(planeDist.z,max(planeDist.x,planeDist.y)));
 float nick=noise(vec2(p.x+p.z,p.y+p.z)*14.);
 float bevel=1.-smoothstep(.001,.017+seed*.013,edge+(tex.r-.13)*.111+(nick-.45)*.036);
 if(kind<1.5 && edge<.018 && nick>.765 && tex.r<.132)discard;
 vec3 normalStep=a.y>.7?vec3(bump.x,0.,bump.y):a.x>.7?vec3(0.,bump.y,bump.x):vec3(bump,0.);
 vec3 n=normalize(N+normalStep*3.45);
 vec3 rock=vCol*mix(vec3(.27),tex*6.,.84);
 vec3 V=uView;
 float top=max(0.,N.y);
 vec3 L=normalize(vec3(-.5,.85,-.42));
 float lunar=pow(max(dot(n,L),0.),1.);
 vec3 lit=vec3(.127,.159,.236)*(.65+N.y*.38-N.x*.19);
 lit+=vec3(.196,.283,.48)*lunar;
 lit+=vec3(.092,.12,.175)*top;
 float wear=mix(.75,1.7,seed)*bevel;
 lit+=vec3(.12,.23,.44)*wear*(.13+.7*top+.5*lunar)*(.5+tex.g*3.);
 vec3 c=rock*lit;
 vec2 mapUV=p.xz/64.+vec2(.5,.625);
 vec2 ao=texture2D(uAO,mapUV).rg;
 float glow=0.;
 float shade=1.;
 vec2 q=p.xz;
 if(kind==1.){
   shade=(.1+.9*ao.r)*(.16+.84*smoothstep(.16,.84,length(q-uHero.xz)));
   c*=.236;
   c+=top*vec3(.013,.013,.017);
   c*=.68+.32*smoothstep(.003,.044,edge);
   c+=vec3(.049,.096,.175)*bevel*(.16+tex.g*3.)*seed;
   c+=ao.g*vec3(.5,.121,.014);
 }else{
   c*=.69+.31*smoothstep(-.25,1.35,p.y);
 }
 float gateDist=length(vec3(p.x*1.14,max(abs(p.y-3.)-1.65,0.),p.z+13.75));
 float f=1./(.79+.21*gateDist*gateDist);
 float portal=exp(-abs(p.x)*.54)*exp(-abs(p.z+12.)*.21);
 float lightFacing=max(dot(n,normalize(vec3(.0,3.,-13.65)-p)),0.);
 glow+=f*(.6+lightFacing*4.)*smoothstep(.055,.225,f)+portal*.45;
 for(int i=0;i<4;++i){
   vec3 d=uFires[i]-p;
   float r=dot(d,d);
   float flick=1.+.07*sin(uTime*12.+float(i)*33.)+.055*cos(uTime*17.+float(i));
   float face=max(0.,dot(n,d*inversesqrt(max(.01,r))));
   glow+=flick*(.16+face*1.3)*max(0.,1./(r+.04)-.024);
 }
 vec3 ember=vec3(1.,.32,.025);
 if(kind==0.){
   vec3 cut=abs(vLoc);
   float d=1.-smoothstep(.002,.047,edge+nick*.018);
   float sheen=pow(max(0.,noise(vec2(p.x+p.z,p.y)*16.)-.33),2.);
   float upper=step(.89,vLoc.y);
   c+=vec3(.006,.012,.022)*(.4+noise(p.xy*4.2+p.z));
   c=mix(c*.44,c,smoothstep(.004,.049,edge+nick*.019));
   c+=d*(vec3(.013,.019,.031)+sheen*vec3(.1,.23,.5))*(.17+seed)*(.17+1.21*noise(p.xz*3.4+p.y))*upper;
   c+=upper*bevel*vec3(.11,.19,.32)*max(0.,noise(q*16.+p.y)-.45)*2.54;
   if(p.z<-12.21&&p.z>-15.3&&abs(p.x+.45)<2.12){
     float shaft=smoothstep(.34,.75,noise(p.zy*4.3+seed));
     c+=vec3(.42,.147,.003)*(.35+.43*shaft)*max(0.,.78-n.z)*.61*smoothstep(.0,.85,6.5-p.y);
   }
   if(p.y<1.12 && p.z>-15.1 && p.z<-9.72 && abs(p.x)<3.72 && top>.8){
     float r=abs(p.x+(p.z+13.5)*(-.47)+.16);
     c*=vec3(.52,.42,.31);
     c+=vec3(1.56,.51,.02)*exp(-r*1.77)*pow(noise(p.xz*9.)*1.26+bevel*.76,3.)*1.89;
   }
 }
 c+=ember*glow*(rock*.69 + .008 + .21*bevel*(.15+top));
 if(kind==1. && top>.9 && !uMirror){
   float pool=noise(q*.7)+noise(q*2.7)*.27+noise(q*9.)*.14+tex.r*.41-.094;
   float lowSpot=1.-smoothstep(-.014,.012,p.y-(p.z< -15.?1.05:0.));
   float basin=noise(q*.79+noise(q*3.6)*.39)*.65+.27*noise(q*3.1)+.15*noise(q*14.);
   float wet=smoothstep(.49,.72,basin+(.65-rough)*.85+lowSpot*.152);
   float water=smoothstep(.586,.675,basin+.141*lowSpot);
   float sheen=.46*wet+.23*lowSpot+.31*water;
   vec4 mc=uVP*vec4(p.x,0.,p.z,1.);
   vec2 coord=mc.xy/mc.w*.5+.5;
   vec2 ripple=vec2(noise(q*vec2(5.,12.)+uTime*.62),noise(q*18.-uTime*.57))-.5;
   vec2 wob=(bump*1.45 + ripple*.28 + vec2(seed-.5,hash(vec2(seed))-.5)*.1)*(1.15-wet*.81);
   vec2 cell=floor(q*1.53);
   float ph=fract(hash(cell)*35.+uTime*(.65+hash(cell)*.44));
   vec2 radii=fract(q*1.53)-.29-vec2(hash(cell+.3),hash(cell+.6))*.42;
   float r1=length(radii)-ph*.35;
   float rippleAmount=(1.-ph)*smoothstep(.14,.8,wet)*smoothstep(.4,.71,hash(cell+6.));
   float rings=(1.-smoothstep(.003,.022,abs(r1))+.61*(1.-smoothstep(.004,.021,abs(r1+.074))))*rippleAmount;
   c+=rings*vec3(.169,.247,.372);
   wob+=rings*radii;
   vec2 displacement=wob*vec2(.172,.31);
   vec3 reflected=texture2D(uReflect,clamp(coord+displacement,.002,.998)).rgb;
   float shine=(.023+.198*sheen)*(.64+seed*.49);
   // A continuous shallow film connects half-submerged beveled faces.
   float sheet=smoothstep(.46,.71,noise(q*.54+noise(q*3.5)*.32)+.32*(.64-rough));
   shine*=.68+.48*sheet;
   c=mix(c,vec3(.028,.042,.076)*(.79+.42*noise(q*2.)),sheet*wet*.48);
   shine*=1.-bevel*(.84-.7*sheet);
   c+=min(reflected,vec3(1.78,.85,.43))*shine*(.29+.75*wet);
   float glitter=pow(noise(q*8.2)+.21*noise(q*21.),2.6);
   c+=vec3(.038,.067,.133)*wet*max(0.,noise(q*8.)-.53)*.97;
   float sky=smoothstep(.09,.88,noise(q*.29)+.21)*smoothstep(-2.,6.,-p.x);
   float strip=abs((p.x+.48)*.84-(p.z-.71)*.482+1.17+.42*noise(q*2.));
   sky=max(sky*.46,exp(-strip*.59)*(.66+noise(q*.71)*.92)*1.67);
   sky*=.26+.89*water+.34*max(0.,n.x);
   c+=vec3(.079,.188,.564)*sky*shine*2.29*(.41+.63*smoothstep(.42,.87,pool));
   vec2 R=normalize(vec2(V.z,-V.x));
   for(int i=-1;i<4;++i){
     vec2 light=i<0?vec2(0.,-13.15):uFires[i].xz;
     vec2 dp=q-light;
     float forward=dot(dp,V.xz);
     if(i==1){
       float stream=abs(dot(dp,R)+.38*forward+.94*noise(q*3.4));
       float reach=exp(-stream*1.89)*smoothstep(.52,1.81,forward)*exp(-abs(forward-2.9)*.39);
       c+=vec3(1.,.298,.003)*reach*(.16+.94*sheen)*(.22+glitter*3.15);
     }
     if(i==1 || i==0){
       float under=abs(dot(dp,R)+.32*noise(q*7.)+(i==1?.29*forward:0.));
       c+=vec3(1.,.338,.027)*exp(-under*2.93)*smoothstep(.12,1.23,forward)*(.12+.88*water)*(.032+1.41*glitter);
     }
     float spread=abs(dot(dp,R)+wob.x*1.8);
     float path=exp(-spread*(i<0?1.64:2.8))*smoothstep(.1,1.7,forward)*exp(-abs(forward-4.5)*.26);
     c+=ember*path*(.025+shine)*(.42+glitter*3.21)*(.26+max(0.,.75-rough)*2.+bevel*.51);
     float tail=exp(-abs(dot(dp,R)+wob.y*2.)*2.2)*smoothstep(.18,1.26,forward)*exp(-abs(forward-4.4)*.43);
     c+=vec3(1.,.32,.012)*tail*(.21+sheen)*(.027+glitter*glitter*3.91)*(.41+.91*seed);
   }
 }
 if(kind==0.){
   float coarse=noise(q*2.57+p.y);
   c*=.66+coarse*.48+(.58-rough)*.81;
   if(p.z>-13.7 && p.z<-11.5 || p.z>9. || p.x>10.){
     float mossy=smoothstep(.63,.94,coarse+tex.g*.46);
     c=mix(c,c*vec3(.6,1.,.43),mossy*.52);
   }
   if(ao.g>.01)c+=vec3(.46,.121,.012)*ao.g*min(1.,.49+seed)*(.2+top);
 }
 if(kind==2.) c=vCol*(.7+.3*noise(p.xy*19.))*vData.z;
 if(kind==3.) c=rock*lit*.09;
 if(kind==0. && vCol.g>vCol.r*1.13 && vCol.g>vCol.b*1.7){
   c+=rock*vec3(.171,.186,.09)*(.62+max(0.,n.y));
 }
 if(kind==0. && p.z>10.)c+=vec3(.015,.017,.03)*max(0.,noise(p.xy*2.));
 c*=shade;
 float depth=dot(p-uHero,V);
 if(kind==0.&&p.z< -9.6 && p.z> -15.5){
   float crevice=noise(p.xy*1.8+p.z*4.)*noise(p.xz*5.3+p.y);
   c+=vec3(.019,.033,.054)*crevice+.009*vec3(.66,.76,1.);
   c*=.66+.75*noise(p.xy*2.3+vec2(p.z*2.,.28));
 }
 if(kind==1.){
   float sh=length((q-uHero.xz-vec2(.29,.29))*vec2(.85,1.));
   c*=.69+.31*smoothstep(.15,.94,sh);
 }
 float mist=smoothstep(8.,39.,-depth)*.42+.65*smoothstep(1.,18.,-p.y);
 mist=clamp(mist,0.,1.);
 c=mix(c,vec3(.115,.225,.51),mist);
 gl_FragColor=vec4(c,1.);
}`;

export class Masonry {
  constructor(){this.groups=new Map()}
  put(x,y,z,w,h,d,color=0x7a838e,kind=0,energy=1,yaw=0,tilt=0,lean=0){
    if(w<=0||h<=0||d<=0)return;
    const id=(kind===1?'pave':kind===2?'light':'rock')+':'+Math.floor(x/12)+':'+Math.floor(z/12);
    if(!this.groups.has(id))this.groups.set(id,[]);
    this.groups.get(id).push([x,y,z,w,h,d,color,kind,energy,yaw,tilt,lean,rand(),this.church?y:0]);
  }
  build(parent){
    const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:uniform});
    const dummy=new T.Object3D(), c=new T.Color();
    for(const [id,list] of this.groups){
      const geo=new T.BoxGeometry();
      const mesh=new T.InstancedMesh(geo,mat,list.length);
      const data=[];
      list.forEach(([x,y,z,w,h,d,col,k,e,yaw,tilt,lean,r,tag],i)=>{
        dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
        dummy.rotation.set(lean,yaw,tilt,'YXZ');dummy.updateMatrix();
        mesh.setMatrixAt(i,dummy.matrix);
        mesh.setColorAt(i,c.set(col).multiplyScalar(k===2?1:e*(.68+r*.57)));
        data.push(k,r,e,tag);
      });
      geo.setAttribute('settings',new T.InstancedBufferAttribute(new Float32Array(data),4));
      mesh.name=id;
      if(id.startsWith('pave'))mesh.layers.set(1);
      parent.add(mesh);
    }
    this.groups.clear();
  }
}

export function pavement(m,x0,x1,z0,z1,y=0){
 const b=m.put.bind(m);
 b((x0+x1)/2,y-.18,(z0+z1)/2,x1-x0,.29,z1-z0,0x3b3e44,1);
 for(let z=z0;z<z1-.02;){
   const d=Math.min(range(.329,.531),z1-z);
   for(let x=x0===-12?west(z)-.14:x0;x<x1-.02;){
     const w=Math.min(range(.315,.811),x1-x);
     const h=.08+range(-.023,.021);
     b(x+w/2,y-.077+h/2,z+d/2,w-.021,h,d-.019,rand()<.78?0x777c87:0x887d74,1,range(.55,1.12),range(-.037,.037));
     x+=w;
   }
   z+=d;
 }
}
