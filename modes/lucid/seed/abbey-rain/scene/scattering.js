import * as T from "three";
import {uniform as U,noiseGLSL,clipGLSL,fires} from "./stone.js";

// Rain scatters light inside shafts of amber air. Integrate across spherical
// volumes in world coordinates so their parallax tracks the camera.
export function scatter(scene){
 const fogs=[[-.42,1.96,-12.98,2.06,1],
   ...fires.map(([x,z])=>[x,2.34,z,1.36,0]),
   [-22,-4.37,-24,4.1,2],[-27,-5.15,-25,3.7,2],[-18,-5,-16,3.4,2]];
 for(const [x,y,z,r,k] of fogs){
  const mesh=new T.Mesh(new T.PlaneGeometry(2*r,2*r),new T.ShaderMaterial({
   uniforms:{...U,center:{value:new T.Vector3(x,y,z)},radius:{value:r},source:{value:k}},
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     varying vec2 xy;
     uniform vec3 center; uniform float radius;
     void main(){
       xy=uv*2.-1.;
       vec4 mv=viewMatrix*vec4(center,1.);
       mv.xy+=xy*radius;
       mv.z+=.24;
       gl_Position=projectionMatrix*mv;
     }`,
   fragmentShader:`
    varying vec2 xy;
    uniform vec3 center;
    uniform float uTime,radius,source;
    ${noiseGLSL}
    ${clipGLSL}
    void main(){
      float r2=dot(xy,xy);if(r2>=1.)discard;
      vec3 right=normalize(cross(vec3(0.,1.,0.),uView));
      vec3 up=cross(uView,right);
      float limit=sqrt(1.-r2);
      vec3 dp=right*xy.x+up*xy.y;
      float fog=0.;
      for(int i=0;i<8;i++){
        vec3 p=dp+uView*limit*((float(i)+.5)*.25-1.);
        vec3 q=p*radius+center;
        float f=noise(vec2(q.x+.34*q.z+.22*uTime,q.y-.32*uTime)*2.41);
        f=.68*f+.32*noise((q.xy+vec2(q.z*.3,-.23*uTime))*8.);
        float density=smoothstep(.29,.81,f);
        if(source==1.)density*=smoothstep(.9,1.34,q.y)*(1.-smoothstep(1.16,3.9,q.y));
        fog+=density*pow(1.-min(dot(p,p),1.),2.);
      }
      vec3 c=source==1.?vec3(.79,.231,.003)*(1.-hideChurch()):source==2.?vec3(.043,.11,.235):vec3(.44,.062,.001);
      gl_FragColor=vec4(c,fog*.22*limit);
    }`
  }));
  mesh.position.set(x,y,z);mesh.renderOrder=5;mesh.layers.set(1);scene.add(mesh);
 }
}
