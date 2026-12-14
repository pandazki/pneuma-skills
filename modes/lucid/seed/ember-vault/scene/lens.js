import * as T from 'three';
import {uniform,noise,sources} from './patina.js';
import {V} from './carving.js';

const full=`
 varying vec2 st;
 void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}
`;
function screen(shader,uniforms){
 const m=new T.ShaderMaterial({uniforms,vertexShader:full,fragmentShader:shader,depthTest:false,depthWrite:false});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),m);quad.frustumCulled=false;
 return quad;
}
function depth(w,h,samples=0){
 const t=new T.WebGLRenderTarget(w,h,{type:samples?T.HalfFloatType:T.UnsignedByteType,samples});
 t.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 return t;
}
function shadow(size,extent,layer,uniforms,matrix,texture){
 const target=depth(size,size);
 const eye=new T.OrthographicCamera(-extent,extent,extent,-extent,.05,extent*4);
 eye.layers.set(layer);
 uniforms[texture].value=target.depthTexture;
 return (renderer,scene,centre,direction)=>{
  eye.position.copy(centre).addScaledVector(direction.normalize(),extent*2);
  eye.lookAt(centre);eye.updateMatrixWorld();
  uniforms[matrix].value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  renderer.setRenderTarget(target);
  renderer.render(scene,eye);
 };
}

// The broad stone masses don't move. Bake the six most important grazing
// directions into one atlas, once, while keeping the flame powers live.
function bakeFirelight(renderer,scene,u){
 const tile=512;
 const atlas=depth(tile*3,tile*2);
 atlas.scissorTest=true;
 const positions=[...sources,[0,1.96,-7.97],[0,5.52,-7.9]];
 positions.forEach(([x,y,z],i)=>{
  const eye=new T.PerspectiveCamera(i<4?126:139,1,i<4?.764:.296,9);
  eye.layers.set(1);
  eye.position.set(x,y,z);
  if(i<4)eye.lookAt(Math.sign(x)*10.66,1.8,z+(z<0?1.08:-.42));
  else if(i===4)eye.lookAt(0,.68,-5.);
  else eye.lookAt(0,9.,-7.38);
  eye.updateMatrixWorld();
  u.lampVP.value[i].multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);
  atlas.viewport.set(i%3*tile,Math.floor(i/3)*tile,tile,tile);
  atlas.scissor.copy(atlas.viewport);
  renderer.setRenderTarget(atlas);
  renderer.render(scene,eye);
 });
 u.lampMap.value=atlas.depthTexture;
}

const finalPass=`
 varying vec2 st;
 uniform sampler2D picture,zMap,light;
 uniform vec2 px;
 uniform float depthRange,worldPixel;
 ${noise}
 float difference(vec2 offset,float z,float reach){
  float delta=(z-texture2D(zMap,st+offset).r)*depthRange;
  return delta*inversesqrt(reach*reach+delta*delta)*(1.-smoothstep(.28,1.05,abs(delta)));
 }
 void main(){
  vec3 c=texture2D(picture,st).rgb;
  float z=texture2D(zMap,st).r;
  float f=hash21(floor(gl_FragCoord.xy));
  float occ=0.;
  float a=f*3.14;
  vec2 dir=vec2(cos(a),sin(a));
  // On an orthographic plane the slopes cancel exactly in opposing pairs.
  for(int i=0;i<8;i++){
   float t=(float(i)+f)/8.;
   float r=1.6+t*t*.48/worldPixel;
   vec2 delta=dir*floor(r+.5)*px;
   float reach=r*worldPixel;
   occ+=max(0.,difference(delta,z,reach)+difference(-delta,z,reach)-.075);
   dir=mat2(.362,.932,-.932,.362)*dir;
  }
  c*=max(.33,1.-occ*.118);
  vec3 glow=texture2D(light,st).rgb;
  c+=glow*.165;
  vec2 d=(st-.5)*2.;
  c*=1.038-.129*dot(d,d);
  c=max(c-vec3(.0029,.0024,.0018),vec3(0.));
  // Film shoulder with a long amber rolloff; leave blacks cool.
  c=1.-exp(-c*.99);
  c+=vec3(.0012,.00162,.00228);
  c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));
  gl_FragColor=vec4(c+(f-.5)*.013,1.);
 }
`;
const scatter=`
 varying vec2 st;
 uniform vec2 axis;
 uniform sampler2D imageIn;
 uniform float pre;
 void main(){
  vec3 total=vec3(0.);
  float weight=0.;
  for(int i=-7;i<=7;i++){
   float t=float(i);
   vec3 c=texture2D(imageIn,st+axis*t).rgb;
   if(pre>.5)c=max(vec3(0.),min(c,vec3(5.))-.54);
   float k=exp(-.057*t*t);weight+=k;
   total+=c*k;
  }
  gl_FragColor=vec4(total/weight,1.);
 }
`;

export function optics(renderer,scene,camera,controls,knight,u){
 const moon=shadow(2048,20,1,u,'moonVP','moonMap');
 const hero=shadow(512,2.65,2,u,'actorVP','actorMap');
 const ink=new T.MeshDepthMaterial({side:T.DoubleSide});
 const fullSize=depth(1,1,4);
 const reflTarget=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType});
 u.reflection.value=reflTarget.texture;
 const mirror=camera.clone();
 mirror.layers.set(3);
 const background=screen(`
  varying vec2 st;
  uniform sampler2D sky;
  uniform float flash,time,mirror;
  void main(){
   vec2 q=vec2(st.x*.82+.09+.026*sin(.047*time),st.y*.7+.21);
   if(mirror>.5)q=vec2(1.-q.x,.74-.46*st.y);
   vec3 s=texture2D(sky,q).rgb;
   float high=smoothstep(.31,1.,st.y);
   vec3 c=mix(vec3(.088,.18,.264),vec3(.024,.061,.103),high);
   c+=s*s*vec3(.18,.222,.255)*(.22+.78*high);
   c*=1.+flash*(.83+1.8*s.r);
   if(mirror>.5)c=vec3(.12,.215,.311)+s*s*vec3(.32,.47,.55);
   gl_FragColor=vec4(c,1.);
  }`,u);
 background.layers.enable(3);background.renderOrder=-100;scene.add(background);
 const small=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false});
 const a=small(),b=small();
 const du=new T.Vector2(),dv=new T.Vector2();
 const pass1=screen(scatter,{axis:uniform(du),imageIn:uniform(fullSize.texture),pre:uniform(1)});
 const pass2=screen(scatter,{axis:uniform(dv),imageIn:uniform(a.texture),pre:uniform(0)});
 const px=new T.Vector2(),worldPixel=uniform(0);
 const lens=screen(finalPass,{picture:uniform(fullSize.texture),light:uniform(b.texture),px:uniform(px),
  worldPixel,zMap:uniform(fullSize.depthTexture),depthRange:uniform(camera.far-camera.near)});
 const quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 function resize(){
  const w=renderer.domElement.width,h=renderer.domElement.height;
  fullSize.samples=w*h>2000000?2:4;
  fullSize.setSize(w,h);
  px.set(1/w,1/h);
  const scale=Math.min(.86,1152/Math.max(w,h));
  reflTarget.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
  a.setSize(Math.ceil(w/3),Math.ceil(h/3));b.setSize(a.width,a.height);
  du.set(1.3/a.width,0);dv.set(0,1.3/a.height);
 }
 let baked=false;
 const focus=V(),toGate=V(),aim=V();
 function render(){
  renderer.info.reset();
  scene.overrideMaterial=ink;
  if(!baked){
   moon(renderer,scene,V(0,3,2),V(11,23,-13.6));
   bakeFirelight(renderer,scene,u);
   baked=true;
  }
  focus.copy(knight.position);focus.y=1.;
  toGate.set(-focus.x*.45,5.7,-6.5-focus.z);
  if(toGate.z< -7)toGate.y=9;
  hero(renderer,scene,focus,toGate);
  scene.overrideMaterial=null;
  u.pilgrim.value.copy(knight.position);
  mirror.projectionMatrix.copy(camera.projectionMatrix);
  mirror.position.copy(camera.position);mirror.position.y=.076-camera.position.y;
  mirror.up.set(0,-1,0);
  aim.copy(controls.target);aim.y=.076-aim.y;
  mirror.lookAt(aim);mirror.updateMatrixWorld();
  u.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
  u.mirror.value=1;
  renderer.setRenderTarget(reflTarget);renderer.render(scene,mirror);
  u.mirror.value=0;
  renderer.setRenderTarget(fullSize);renderer.render(scene,camera);
  worldPixel.value=(camera.top-camera.bottom)/camera.zoom/fullSize.height;
  renderer.setRenderTarget(a);renderer.render(pass1,quadCamera);
  renderer.setRenderTarget(b);renderer.render(pass2,quadCamera);
  renderer.setRenderTarget(null);renderer.render(lens,quadCamera);
 }
 renderer.info.autoReset=false;
 return {render,resize};
}
