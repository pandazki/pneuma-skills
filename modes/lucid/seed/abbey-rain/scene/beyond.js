import * as T from 'three';

import {noiseGLSL,clipGLSL,uniform as U,range,rand,pi} from './stone.js';

// The chasm descends into moonlit cloud. Simplified towers are fully dimensional.
export function beyond(m){
 const b=(x,y,z,w,h,d,c,k,e,a,t)=>m.put(x,y,z,w,h,d,c,k===2?5:4,e,a,t);
 const shade=0x424f65, rim=0x7989a5, slate=0x2d3a52;
 const gold=()=>rand()>.67?0xffd381:0xff8826;
 function tower(x,z,y,w,h){
   const base=y-h;
   b(x,base,z,w*.98,2*h,w*.98,shade);
   for(let l=0;l<3;l++){
     let py=y+l*w*.64, width=w*(1-l*.15),half=width/2;
     b(x,py+w*.31,z,width,w*.67,width,shade);
     b(x,py+.09,z,width*1.08,.18,width*1.08,rim);
     for(let q=0;q<4;q++)b(x,py+w*(.16+.12*q),z,width+.05,.037,width+.05,rim);
     for(let q=-1;q<=1;q++)b(x+q*w*.29,py+w*.33,z+half,.064,w*.72,.15,rim);
     for(const s of [-1,1]){
       for(let j of [-1,1]){
         b(x+s*half,py+w*.32,z+j*half,.15*w,.65*w,.15*w,shade);
         b(x+s*half,py+w*.69,z+j*half,w*.122,.19*w,w*.122,rim);
         b(x+s*half,py+w*.8,z+j*half,w*.067,.23*w,w*.067,slate);
       }
       for(let i=-1;i<=1;i++){
         const at=i*w*.15, int=rand()>.3?2:3;
         b(x+at,py+w*.36,z+s*(half+.015),.06*w,.29*w,.075,gold(),int,range(.24,1.2));
         b(x+s*(half+.012),py+w*.36,z+at,.075,.29*w,.06*w,gold(),int,range(.18,.9));
       }
     }
   }
   let roof=w*.81;
   for(let i=0;i<13;i++){
     let ww=roof*(1-i/13);
     b(x,y+w*(1.95+.101*i),z,ww,w*.107,ww,i%3===0?shade:slate);
   }
   b(x,y+w*3.27,z,.07,w*.42,.07,rim);
   b(x,y+w*3.36,z,.23*w,.08,.08,rim);
 }
 function aqueduct(x,z,y,n,span,angle,ornate=false){
   const cs=Math.cos(angle),sn=Math.sin(angle);
   const stone=(u,v,o,w,h,d,c,k=0,e=1,rot=0)=>
     b(x+u*cs+o*sn,y+v,z-u*sn+o*cs,w,h,d,c,k,e,angle,rot);
   const h=ornate?.52:1;
   for(let j=0;j<=n;j++){
     const u=j*span;
     stone(u,-9,0,span*.206,17.88,.81*h,shade);
     for(let q=0;q<15;q++)stone(u,-.8-q*.29,0,span*.231,.047,.89*h,rim);
     stone(u,-11.5,0,span*.284,16.42,1.14*h,shade);
     for(let l of [-.37,-1.5,-1.75,-3.2,-5])stone(u,l,0,span*.275,.13,1.16*h,rim);
     stone(u,.137,0,.225,.37,.78*h,shade);
     stone(u,.368,0,.31,.085,.91*h,rim);
     if(ornate){
       stone(u,-1.94,.19,.174,4.48,.35,slate);
       for(let k=0;k<8;k++)stone(u,-1.5-.44*k,.16,.18+k*.023,.46,.33+k*.058,shade);
       if(j%3===2)stone(u,.517,0,.046,.207,.052,gold(),2,.86);
     }
     if(j===n)break;
     const R=span*.402;
     for(let i=0;i<18;i++){
       const t=pi*(i+.5)/18;
       const a=u+span*.5+R*Math.cos(t), dh=R*(1-Math.sin(t));
       stone(a,-dh-.44,0,.205,.19*R,.754*h,rim,0,1,t);
       stone(a,-dh*.5-.067,0,.21,dh+.596,.63*h,shade);
     }
     stone(u+span*.5,-.244,0,span,.478,.715*h,shade);
     stone(u+span*.5,.041,0,span,.064,.98*h,rim);
     for(let i=0;i<4;i++)stone(u+span*i/4,.136,0,.164,.184,.72*h,shade);
     if(ornate)for(let l=0;l<11;l++){
       stone(u+l*span/11,-.182,.21,span/11-.014,.153,.065,rand()<.68?shade:rim);
       stone(u+l*span/11,-.016,.215,span/11-.009,.052,.076,rim);
     }
   }
 }
 // The two viaducts criss-cross at different elevations.
 aqueduct(-32.35,-24.39,-4.08,6,2.52,.222,true);
 aqueduct(-37.12,-37.05,-8,8,1.69,.237,true);
 aqueduct(-20.12,-16.52,-3.89,4,1.763,1.19,true);
 aqueduct(-21.01,-19.05,-3.66,4,1.733,0,true);
 function priory(x,z,y,w){
   tower(x,z,y,w,13);
   for(let i=0;i<3;i++){
     const dx=range(.59,1.23)*w*(i===0?-1:1),dz=range(-1.45,1.3)*w;
     tower(x+dx,z+dz,y-1.58+rand(),w*range(.32,.66),12);
   }
   for(let i=0;i<10;i++){
     let dx=range(-1.95,1.86)*w,dz=range(-1.28,1.48)*w;
     let a=y+range(-2.8,.2);
     b(x+dx,a-5,z+dz,.48,10,.58,shade);
     for(let j=0;j<3;j++)b(x+dx+range(-.126,.14),a-.25-j*.216,z+dz+.299,.041,.092,.036,gold(),2,range(.22,1.15));
   }
 }
 priory(-19.82,-27.13,-5.53,1.93);
 priory(-28.97,-25.18,-4.61,1.37);
 priory(-33,-38.3,-8.6,1.13);
 aqueduct(-33.5,-36.9,-8.17,7,1.27,.26,true);
 aqueduct(-29.53,-32.38,-5.57,6,1.52,.22,true);
 tower(-26.31,-25.47,-5.67,.86,11);
 tower(-27.07,-26.19,-5.78,.82,11);
 tower(-20.81,-27.88,-5.12,.87,10);
 tower(-21.86,-26.81,-5.29,.73,12);
 tower(-18.59,-23.13,-4.49,1.84,11);
 aqueduct(-21.87,-16.25,-3.51,4,1.48,.637,true);
 priory(-26,-39.7,-9.31,1.09);
 priory(-15.49,-20.4,-3.65,.73);
 priory(-20.82,-17.98,-4.79,.59);
 tower(-16.75,-19.15,-4.62,.75,9);
 tower(-22.49,-29,-7.04,.66,11);
 tower(-19.34,-23.9,-4.89,.71,12);
 tower(-18.3,-27.53,-4.76,1.98,10);
 for(let i=0;i<55;i++){
   const a=i*2.4,r=range(36,54),x=Math.sin(a)*r,z=Math.cos(a)*r-5;
   if(x<-10&&z<-13&&r<46)continue;
   tower(x,z,range(-15,-5),range(1.5,3.14),16);
 }
 for(let i=0;i<86;i++){
   let a=i*.47,r=range(16,27),x=r*Math.sin(a),z=r*Math.cos(a)-5;
   if(x<-10&&z<-7 || Math.abs(x)<12 && z < -14 || Math.abs(x)<8 && z>5)continue;
   for(let k=0;k<4;k++){
     const width=range(.52,1.37);
     b(x+range(-1.1,1.1),-15,z+range(-1.1,1.1),width,range(7,19),width,slate);
   }
   if(i%3===0)tower(x,z,-8,range(1.12,2.58),13);
 }
 aqueduct(17,-36,-5.6,10,4.51,-pi/2);
 aqueduct(-26,29,-3.74,6,3.52,.24);
 aqueduct(15,6,-3.96,9,3.61,-1.389);
 aqueduct(-14,11,-5.2,8,3.24,-1.29);
 aqueduct(-19,37,-5.4,9,5.3,0);
 tower(-12,22,-5.31,1.73,10);
 tower(-8,29,-5.18,1.74,10);
 tower(19,27,-6.11,1.77,14);
 aqueduct(-12,-35,-5.4,9,5.3,0);
 for(let side of [-1,1]){
   for(let j=0;j<3;j++){
     const z=side*(40+j*6),x=-31+(j%2)*6;
     aqueduct(x,z,-3.5-j*1.17,13,4.07,.07*side);
     for(let k=0;k<6;k++)tower(x+k*8.14,z-k*.57*side,-5.48-j*1.02,range(1.36,3.04),12);
   }
   aqueduct(side*26,4,-5.1,11,3.69,-1.43);
   for(let j=0;j<8;j++)tower(side*(22+range(0,6)),5+j*4.39,range(-8.83,-4.21),range(1.38,2.17),13);
 }
 aqueduct(-31,-15,-3.3,11,3.14,-pi/2);
 for(let i=0;i<8;i++)tower(-31,-15+i*4.32,-5.1,range(1.42,2.16),13);

}

export function threshold(scene){
 const gate=new T.Mesh(new T.PlaneGeometry(2.61,5.48),new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:U,transparent:true,depthWrite:false,
  vertexShader:`
    varying vec2 vUv;
    void main(){
      vUv=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 vUv;
    uniform float uTime;
    ${noiseGLSL}
    ${clipGLSL}
    void main(){
     vec2 q=vUv*vec2(3.,6.);
     float t=uTime*.36;
     float f=noise(q*1.6-vec2(-t,t*2.))*.6+noise(q*3.7-vec2(t*.8,t*3.))*.24+.12*noise(q*7.+t);
     float lower=1.-smoothstep(.06,.41,vUv.y);
     float a=f+lower*.25;
     float bar=abs(fract(q.x*2.)-.5);
     float lattice=1.-step(.023,min(abs(fract((q.x+q.y)*2.)-.5),abs(fract((q.y-q.x)*2.)-.5)));
     float glass=(.65+.58*noise(q*22.))*(1.-smoothstep(.4,.5,bar)*.76)*(1.-.31*lattice);
     float reveal=smoothstep(.347,.441,vUv.y+f*.134);
     float l=mix(a*a*1.97,glass*(.98+2.*f),reveal);
     float shaft=smoothstep(.15,.75,vUv.x);
     float stony=clamp(.04+.19*noise(q*5.)+.38*shaft,.02,.73);
     vec3 c=mix(vec3(.496,.114,.006)*(.38+f),vec3(1.1,.279,.002)*l*.96,reveal);
     c*=.43+stony*1.63;
     c+=vec3(1.62,.65,.021)*pow(max(0.,noise(q*24.)-.31),2.)*reveal;
     c+=vec3(.73,.181,.002)*pow(a,2.);
     float cell=length(fract(q*vec2(2.,2.5))-.5);
     float lead=1.-smoothstep(.012,.049,abs(cell-.41));
     float flare=smoothstep(.13,.63,vUv.x);
     c*=1.-lead*.48*reveal;
     c*=.16+1.12*flare;
     if(vUv.y>.38 && bar>.431)c*=.27;
     c+=vec3(.9,.32,.011)*pow(noise(q*2.41-vec2(t*1.37,t*2.6)),3.)*(1.-reveal);
     c*=.87+.29*noise(q*8.+vec2(.0,-t));

     float opacity=smoothstep(1.,5.8,distance(uHero.xz,vec2(-.45,-14.8)));
     float leftWing=1.-smoothstep(.28,.33,vUv.x);
     float door=.28+.44*noise(q*vec2(13.,4.));
     c=mix(c,door*vec3(.195,.061,.007),leftWing*.91);
     c+=vec3(.74,.262,.007)*pow(max(0.,sin(vUv.x*3.14)),4.)*reveal;
     gl_FragColor=vec4(c,opacity*(1.-hideChurch()));
    }`
 }));
 gate.position.set(-.5,3.76,-14.24);scene.add(gate);
}

// Horizontal layers of shifting cloud down in the ravine.
export function blueMists(scene){
 for(const [h,power] of [[-19,1],[-11,.45],[-6.33,.27],[-3.45,.095]]){
   const plane=new T.Mesh(new T.PlaneGeometry(192,192),new T.ShaderMaterial({
    uniforms:{...U,amount:{value:power}},transparent:power!==1,depthWrite:power===1,
    vertexShader:`
      varying vec3 point;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,fragmentShader:`
      varying vec3 point;
      uniform float amount,uTime;
      ${noiseGLSL}
      void main(){
        vec2 q=point.xz*.32+point.y*.272+vec2(-uTime*.041,uTime*.012);
        float cloud=.47*noise(q)+.29*noise(q*2.8)+.14*noise(q*7.)+.1*noise(q*17.);
        vec3 col=mix(vec3(.022,.042,.121),vec3(.217,.387,.823),smoothstep(.22,.94,cloud));
        gl_FragColor=vec4(col,amount==1.?1.:amount*smoothstep(.21,.83,cloud));
      }`
   }));
   plane.rotation.x=-pi/2;plane.position.y=h;plane.renderOrder=-6;plane.layers.set(1);
   scene.add(plane);
 }
}

// Small flocks bank above the valley, clear of the walkable stonework.
export function rooks(scene){
 const pos=[],traits=[];
 for(let j=0;j<3;j++){
   for(let i=0;i<6;i++){
     const f=[j,i,rand()*6.28];
     function face(a,b,c){pos.push(...a,...b,...c);traits.push(...f,...f,...f)}
     for(const s of [1,-1]){
       face([0,0,-.081],[s*.145,.022,-.049],[s*.066,0,.069]);
       face([0,0,-.081],[s*.066,0,.069],[0,.019,.093]);
       face([s*.145,.022,-.049],[s*.066,0,.069],[s*.307,0,.063]);
       face([0,.006,.04],[s*.039,0,.134],[0,0,.122]);
     }
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('bird',new T.Float32BufferAttribute(traits,3));
 const mat=new T.ShaderMaterial({
   uniforms:U,side:T.DoubleSide,vertexShader:`
     attribute vec3 bird;
     uniform float uTime;
     varying float depth;
     void main(){
       float i=bird.y,k=bird.z;
       vec3 center=bird.x<.5?vec3(-19.,-.13,-15.):bird.x<1.5?vec3(19.,1.,-5.):vec3(-11.,.5,27.);
       float a=uTime*.27+bird.x*1.5+i*.16+k*.18;
       vec3 q=center+vec3(cos(a)*(3.8+k*.32),sin(2.*a+k*.65)*.5+i*.135,sin(a)*6.3);
       float flap=sin(uTime*14.+k)*smoothstep(-.7,.6,sin(uTime*1.77+k));
       vec3 p=position;
       p.y+=abs(p.x)*(.16+flap*.69);
       p.xz=mat2(-cos(a),-sin(a),sin(a),-cos(a))*p.xz;
       vec4 mv=viewMatrix*vec4(q+p,1.);
       depth=smoothstep(56.,96.,-mv.z);
       gl_Position=projectionMatrix*mv;
     }`,
    fragmentShader:`
      varying float depth;
      void main(){gl_FragColor=vec4(mix(vec3(.004,.008,.019),vec3(.072,.129,.249),depth),1.);}
    `
 });
 const flock=new T.Mesh(g,mat);
 flock.frustumCulled=false;flock.layers.set(1);scene.add(flock);
}
