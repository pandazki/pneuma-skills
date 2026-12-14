import * as T from 'three';
import {uniform as U,rand,range,pi,noiseGLSL,clipGLSL,fires} from './stone.js';
import {candles} from './garden.js';

export function weather(scene){
 // A particle stores its source position, duration/phase and type. Every view
 // samples the same trajectory, including the reflected camera.
 const particles=[],flicker=[];
 for(let i=0;i<fires.length;i++){
   const [x,z]=fires[i];
   for(let j=0;j<140;j++)particles.push([x+range(-.31,.31),1.88,z+range(-.31,.31),rand(),rand(),j<66?0:1]);
   for(let j=0;j<11;j++){
     let xx=range(-.28,.28),zz=range(-.28,.28),s=rand();
     const height=range(.27,.89)*(1.-Math.hypot(xx,zz)*.53);
     for(let l=0;l<9;l++)particles.push([x+xx,height,z+zz,s,l/9,6]);
   }
   for(let j=0;j<16;j++)particles.push([x,2.0,z,rand(),rand(),3]);
   flicker.push([x,2.02,z,1.69,0]);
 }
 for(let [x,y,z] of candles){
   particles.push([x,y,z,rand(),rand(),2]);
   flicker.push([x,y,z,.69,1]);
 }
 for(let j=0;j<210;j++)particles.push([range(-1.66,.76),1.06,range(-13.71,-12.18),rand(),rand(),j<161?4:1]);
 for(let j=0;j<325;j++)particles.push([range(-10,11.9),0,range(-13,10.4),rand(),rand(),5]);
 const fire=new T.InstancedMesh(new T.BoxGeometry(),new T.ShaderMaterial({
   uniforms:U,vertexShader:`
    attribute vec3 origin;
    attribute vec3 param;
    uniform float uTime;
    varying vec3 light,world;
    ${noiseGLSL}
    void main(){
      float s=param.x,k=param.y,kind=param.z;
      float f=fract(s+uTime*(1.22+k*1.28));
      vec3 p=origin;
      vec3 scale;
      if(kind==6.){
        float t=uTime*9.+s*46.;
        float flick=.85+.23*sin(t)+.113*sin(t*1.61);
        float h=p.y*flick*1.17;
        p.y=1.89+k*h;
        p.x+=k*(.079*sin(k*6.-t*.81)+.12*k);
        p.z+=k*.049*cos(k*6.-t);
        scale=vec3(.086*(1.-k),h*.152,.083*(1.-k));
        light=mix(vec3(4.18,1.39,.021),vec3(2.32,.017,.001),pow(k,.51));
      }else if(kind==0.){
        // licking flames, snapped to a small voxel grid
        float h=.95*pow(k,2.)+.13;
        p.y+=f*h*.75;
        p.x+=f*.11*sin(f*6.+uTime*4.+s)+.12*f*f;
        p.z+=sin(f*6.+s*7.)*f*.077;
        p=floor(p*32.)/32.;
        scale=vec3(.066,.133,.059)*(1.-.82*f);
        light=mix(vec3(4.21,1.32,.022),vec3(1.54,.045,.003),pow(f,.49));
      }else if(kind==2.){
        scale=vec3(.051,.099+.034*sin(uTime*11.+k*42.),.051);
        light=vec3(3.23,1.17,.08);
        p.x+=.018*sin(uTime*6.+s*8.);
      }else{
        f=fract(s+uTime*(.21+k*.38));
        p.x+=f*(k*1.7-.57)+.128*sin(f*12.+s);
        p.z+=f*cos(k*51.)*.55;
        p.y+=f*(3.-k);
        scale=vec3(.019,.047,.019)*sin(3.14159*f)*(.55+k);
        light=vec3(3.48,.37,.002)*(1.24-.63*f);
        if(kind==3.||kind==4.)scale=vec3(0.);
        if(kind==5.){
           p.y*=.65;light=vec3(2.43,.629,.037);scale*=1.03;
        }
      }
      world=p+position*scale;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:`
    varying vec3 light,world;
    ${clipGLSL}
    ${noiseGLSL}
    void main(){
     if(!uMirror&&cutout(world)<hash(gl_FragCoord.xy))discard;
     gl_FragColor=vec4(light,1.);
    }`
 }),particles.length);
 const addAttribute=(geom,name,data,n)=>geom.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(data),n));
 addAttribute(fire.geometry,'origin',particles.flatMap(p=>p.slice(0,3)),3);
 addAttribute(fire.geometry,'param',particles.flatMap(p=>p.slice(3,6)),3);
 fire.frustumCulled=false;scene.add(fire);

 // Soft-edged clouds of vapor above the threshold and the fires.
 const mist=particles.filter(p=>p[5]===3||p[5]===4);
 const smoke=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
  uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec3 spawn,params;
   varying vec2 st;
   varying float alpha,gate;
   uniform float uTime;
   ${clipGLSL}
   void main(){
     gate=step(3.5,params.z);st=uv;
     float s=params.x;float k=params.y;
     float f=fract(s+uTime*(.12+.22*k));
     vec3 p=spawn;
     p.x+=f*f+.24*sin(f*8.+s);
     p.y+=f*(3.32-gate*1.84);
     p.z+=gate*f*.59;
     p.z+=f*.35+sin(12.*k)*f;
     alpha=sin(f*3.14159)*(.023+.058*gate);
     alpha*=mix(1.,(1.-hideChurch())*smoothstep(1.1,4.4,distance(uHero.xz,vec2(-.45,-14.8))),gate);
     vec4 mv=viewMatrix*vec4(p,1.);
     mv.xy+=position.xy*(f*1.29+.35+k*.41);
     gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying vec2 st;
   varying float alpha,gate;
   ${noiseGLSL}
   void main(){
     float f=1.-smoothstep(.11,.49,length(st-.5));
     float a=alpha*f*pow(noise(st*4.),1.45);
     gl_FragColor=vec4(mix(vec3(.28,.2,.18),vec3(.89,.272,.008),gate),a);
   }`
 }),mist.length);
 addAttribute(smoke.geometry,'spawn',mist.flatMap(p=>p.slice(0,3)),3);
 addAttribute(smoke.geometry,'params',mist.flatMap(p=>p.slice(3,6)),3);
 smoke.frustumCulled=false;smoke.renderOrder=3;scene.add(smoke);
 const glow=new T.InstancedMesh(new T.PlaneGeometry(),new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec4 flame;
    uniform float uTime;
    varying vec2 st;
    ${clipGLSL}
    void main(){
     st=uv;
     vec4 p=viewMatrix*vec4(flame.xyz,1.);
     p.xy+=position.xy*flame.w*(1.+.047*cos(uTime*17.+flame.x));
     p.z+=.16;
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
    varying vec2 st;
    void main(){
      float d=length(st-.5);
      gl_FragColor=vec4(1.,.13,.007,pow(max(0.,1.-d*2.),3.)*.44);
    }`
 }),flicker.length);
 addAttribute(glow.geometry,'flame',flicker.flatMap(p=>p.slice(0,4)),4);
 glow.frustumCulled=false;glow.renderOrder=4;scene.add(glow);

 // Rain wraps in a fixed world grid around the player. It is much brighter
 // where it catches light from one of the braziers.
 let v=[],seed=[];
 for(let i=0;i<9400;i++){
   const x=range(-22,22),y=range(0,24),z=range(-22,22),k=rand();
   v.push(x,y,z,x,y,z);
   seed.push(0,k,1,k);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('seed',new T.Float32BufferAttribute(seed,2));
 const rain=new T.LineSegments(g,new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    uniform float uTime;
    uniform vec3 uFires[4];
    attribute vec2 seed;
    varying vec4 tint;
    ${clipGLSL}
    void main(){
     float t=uTime*(10.8+seed.y*4.);
     vec3 p=position;
     p.y=mod(p.y-t,24.)-3.;
     p.x-=.183*t;p.z+=.104*t;
     p.xz=mod(p.xz-uHero.xz+22.,44.)+uHero.xz-22.;
     p+=vec3(-.35,-1.,.05)*seed.x*(.126+.261*seed.y);
     float fire=0.;
     for(int i=0;i<4;i++)fire+=1.-smoothstep(.2,4.,distance(p,uFires[i]));
     tint=vec4(mix(vec3(.38,.62,1.),vec3(1.,.55,.28),fire),(.035+seed.y*.093+fire*.196)*(.67+.39*sin(position.x*20.))*(.18+seed.x*.82));
     if(p.z< -13.5 && p.y<9.)tint.a*=.32;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`varying vec4 tint;void main(){gl_FragColor=tint;}`
 }));
 rain.frustumCulled=false;rain.layers.set(1);rain.renderOrder=9;scene.add(rain);
}
