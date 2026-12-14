import * as T from 'three';

// Periodic value noise baked once for flame advection and cloud banks.
function turbulence(){
 let seed=6749;
 const size=256,bytes=new Uint8Array(size*size),field=new Float32Array(bytes.length);
 for(let n=4;n<=128;n*=2){
  const grid=Float32Array.from({length:n*n},()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296));
  const get=(i,j)=>grid[(j%n)*n+i%n],fade=t=>t*t*(3-2*t);
  for(let i=0;i<field.length;i++){
   const x=(i%size)*n/size,y=Math.floor(i/size)*n/size,a=x|0,b=y|0,u=fade(x-a),v=fade(y-b);
   field[i]+=((get(a,b)*(1-u)+get(a+1,b)*u)*(1-v)+(get(a,b+1)*(1-u)+get(a+1,b+1)*u)*v)*.46*Math.pow(4/n,.44);
  }
 }
 field.forEach((v,i)=>bytes[i]=Math.min(255,v*255));
 const tex=new T.DataTexture(bytes,size,size,T.RedFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
const vertexShader=`
varying vec2 st;
void main(){
 st=uv;
 vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
 p.xy+=position.xy;
 gl_Position=projectionMatrix*p;
}`;
const mist=`
 vec2 uv=st*vec2(1.15,.47)-vec2(t*.027,0.);
 float n=noiseAt(uv)*.72+noiseAt(uv*2.7+vec2(0.,t*.036))*.28;
 float cloud=smoothstep(.24,.74,n)*pow(max(0.,1.-dot(q,q)),1.7);
 gl_FragColor=vec4(tint,cloud*strength);
`;
const fire=`
 float h=st.y;
 vec2 uv=vec2(st.x*.95,h*.8-t*.61);
 float n=noiseAt(uv),f=noiseAt(uv*2.37-vec2(.13*t,.42*t));
 float x=q.x-h*(.22+sin(h*9.-t*6.)*.14+(n-.5)*1.15);
 float body=1.-abs(x)*1.62-h*1.18+(n-.48)*.91+(f-.46)*.67;
 float a=smoothstep(-.08,.08,body)*smoothstep(.0,.16,h)*(1.-smoothstep(.83,1.,h));
 vec3 col=mix(vec3(1.,.12,.008),vec3(1.,.65,.055),smoothstep(.0,.36,body));
 col=mix(col,vec3(1.,.99,.74),smoothstep(.29,.64,body));
 gl_FragColor=vec4(col,a);
`;
const bloom=`
 float r=length(q);
 float halo=max(0.,exp(-r*5.)-.007)+.34*pow(max(0.,1.-r),3.);
 gl_FragColor=vec4(tint,halo*strength*(.97+.03*sin(t*8.)));
`;
export function atmosphere(scene,lights,time,sparks){
 const noise=turbulence();
 function sheet(effect,x,y,z,w,h,color,strength,phase){
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:effect===fire?T.NormalBlending:T.AdditiveBlending,
   uniforms:{clockTime:time,cloudMap:{value:noise},tint:{value:new T.Color(...color)},strength:{value:strength},phase:{value:phase}},
   vertexShader,fragmentShader:`
    varying vec2 st;
    uniform sampler2D cloudMap;
    uniform float clockTime,strength,phase;
    uniform vec3 tint;
    float noiseAt(vec2 p){return texture2D(cloudMap,p+phase).r;}
    void main(){
     vec2 q=st*2.-1.;
     float t=clockTime+phase*15.;
     ${effect}
    }`
  });
  const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);
  m.position.set(x,y,z);m.renderOrder=effect===bloom?3:effect===fire?2:1;
  scene.add(m);
 }
 lights.forEach(({position:{x,z}},i)=>{
  sheet(fire,x,2.91,z,1.88,2.11,[1,1,1],1,i*.317);
  sheet(bloom,x,2.6,z+.28,6.8,6.1,[1,.225,.024],.77,i);
  sheet(bloom,x,2.45,z+.32,3.2,2.6,[1,.53,.09],.9,i);
 });
 for(const s of [-1,1]){
  sheet(bloom,s*4.79,.49,-5.81,3.3,2.3,[1,.38,.08],.46,1);
  sheet(mist,s*8,1.23,-3,13,3.5,[.37,.56,.83],.29,s);
  sheet(mist,s*9,.58,7,13,2.4,[.36,.55,.78],.26,s*.72);
  sheet(mist,s*10,4.8,-16,25,11,[.24,.48,.84],.68,s*.19);
 }
 sheet(bloom,0,6.36,-7.66,8,8,[1,.38,.045],.45,.1);
 sheet(bloom,0,1.31,-7.31,7,3.2,[1,.43,.08],.72,.4);
 sheet(mist,0,.44,-4,14,2.1,[.95,.57,.29],.26,.66);
 sparks.material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clockTime:time},
  vertexShader:`
   uniform float clockTime;
   varying float heat;
   void main(){
    float age=clamp((position.y-2.25)/3.,0.,1.);
    float id=float(gl_VertexID);
    heat=(1.-smoothstep(.32,1.,age))*(.73+.26*sin(id+clockTime*13.));
    vec3 p=position+vec3(age*age*1.4+sin(id+age*8.)*.14,age*age*fract(id*.71)*1.2,0.);
    gl_PointSize=(3.+fract(id*.427)*6.)*heat+1.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying float heat;
   void main(){
    vec2 p=gl_PointCoord-.5;
    p.x+=p.y*.27;
    float d=length(p*vec2(2.45,1.6));
    gl_FragColor=vec4(1.,.32+.5*heat,.095,heat*(exp(-d*d*13.)*1.6+max(0.,.8-d)*.36));
   }`
 });
 sparks.renderOrder=4;
 return noise;
}

// World-space glints extend each real reflected light along the viewing ray.
// Rough bands break into smaller ripples near the edges of the standing water.
export const puddles=`
uniform sampler2D tReflection,stoneMap,cloudMap;
uniform float time;
varying vec4 vProj;
varying vec3 vWorld;
float shine(vec2 p,vec2 source,vec2 dir,float size){
 vec2 delta=p-source;
 float depth=dot(delta,dir);
 float lateral=dot(delta,vec2(dir.y,-dir.x));
 float width=size*(.41+.055*max(0.,depth));
 return smoothstep(.1,2.6,depth)*exp(-abs(depth-5.)*.225-lateral*lateral/(width*width));
}
void main(){
 vec2 p=vWorld.xz;
 vec2 dir=normalize(vec2(viewMatrix[0][2],viewMatrix[2][2]));
 vec2 uv=vProj.xy/vProj.w;
 float fine=texture2D(stoneMap,p*.47).r;
 float dx=texture2D(stoneMap,p*.47+vec2(.008,0)).r-fine;
 float dy=texture2D(stoneMap,p*.47+vec2(0,.008)).r-fine;
 float n=texture2D(cloudMap,p*.092).r;
 vec2 wind=p*vec2(.53,1.75);
 float rip=texture2D(cloudMap,wind+time*vec2(.053,-.09)).r-.5;
 float grain=texture2D(cloudMap,wind*2.-time*.08).r-.5;
 float wet=smoothstep(.31,.61,n+fine*.24+grain*.16);
 vec2 shift=vec2(dx,dy)*.037+vec2(grain*.009,rip*.023);
 uv+=shift*(1.4-.68*wet);
 vec3 refl=texture2D(tReflection,uv).rgb;
 refl=.58*refl+.21*(texture2D(tReflection,uv+shift*.72).rgb+texture2D(tReflection,uv-shift*.72).rgb);
 vec2 patchPos=p+vec2(rip*1.84,grain*.8)+vec2(dx,dy)*2.;
 float hot=shine(patchPos,vec2(0.,-7.7),dir,2.15)*.77;
 for(int i=0;i<4;i++){
  vec2 src=vec2(i<2?-8.1:8.1,i%2==0?-5.6:4.1);
  hot+=shine(patchPos,src,dir,1.18)*(.94+.09*sin(time*9.+float(i)*2.));
 }
 float glitter=smoothstep(-.07,.29,grain+rip*.52+dx);
 vec3 lit=refl*vec3(.85,1.,1.17)+vec3(1.85,.48,.046)*hot*(.085+glitter*1.34);
 lit+=vec3(.12,.32,.64)*glitter*wet*max(0.,n-.29);
 gl_FragColor=vec4(lit,.14+.52*wet);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
