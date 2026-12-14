// Horizontal courses and cut stones. z is the facade's front surface.
import * as T from 'three';
import {pi,rand,range,contact,uniform as U,noiseGLSL,clipGLSL} from './stone.js';
import {textureFrom} from './assets.js';
const ash=0x697485, chalk=0x9299a7, dark=0x424855, black=0x272633, gold=0xb07c39;
export function architecture(m) {
 const b=m.put.bind(m);
 function course(x,y,z,w,h,d,stone=ash,size=.55){
   let left=x-w*.5,end=left+w;
   while(left<end-.018){
     let l=range(.47,.91)*size;
     if(left+l+size*.43>end)l=end-left;
     const top=range(-.008,.009);
     const depth=range(.002,.058);
     const n=d>1.72?4:d>.91?3:d>.54?2:1;
     for(let row=0;row<n;row++){
       const hue=rand()<.22?0x71737c:stone;
       const at=z-d*(row+.5)/n;
       b(left+l*.5,y+h*.5+top,at+depth,l-.012,h-.012,d/n-.009,hue,0,range(.71,1.37),range(-.019,.019));
     }
     left+=l;
   }
 }
 function wall(x,y,z,w,h,d,stone=ash,size=.62){
   const n=Math.max(1,Math.round(h/(size*.68)));
   b(x,y+h/2,z-d*.51,w-.04,h-.02,d*.89,dark,3);
   let base=y;
   for(let i=0;i<n;i++){
     const top=i===n-1?y+h:y+h*(i+1+range(-.135,.135))/n;
     course(x,base,z,w,top-base,d,stone,size);
     base=top;
   }
 }
 function band(x,y,z,w,d,stone=chalk){
   course(x,y,z,w,.09,d,stone,.46);
   course(x,y+.085,z+.063,w+.13,.162,d+.13,stone,.36);
   course(x,y+.24,z+.099,w+.21,.08,d+.2,stone,.74);
 }
 function pointed(x,y,z,r,h,thick,d,color=ash,n=12){
   // Two arcs join over the opening. Each block is tangent to one arc.
   const center=(h*h-r*r)/(2*r),R=r+center,angle=Math.asin(Math.min(h/R,1));
   for(const sign of [-1,1])for(let i=0;i<n;i++){
     const t=angle*(i+.5)/n;
     b(x+sign*((R+thick*.5)*Math.cos(t)-center),y+(R+thick*.5)*Math.sin(t),z-d*.5,
       thick,(R+thick*.43)*angle/n*.973,d+range(-.026,.079),color,0,1,0,sign*t);
   }
   b(x,y+h+thick*.46,z-d*.5+.025,thick*1.15,thick*1.44,d+.08,chalk);
 }
 function lancet(x,y,z,w,h,lit=true,pair=true){
   const r=w/2, sh=h-r*1.48, t=Math.min(.13,w*.13);
   b(x,y+sh*.5,z+.012,w,sh,.058,black,3);
   for(let i=0;i<9;i++)b(x,y+sh+(i+.5)*r*1.48/9,z+.01,w*(1-Math.pow((i+.25)/9,2)),r*1.48/9,.08,black,3);
   for(const s of [-1,1]){
     b(x+s*(r+t*.44),y+sh*.5,z+.115,t,sh,.25,ash);
     b(x+s*(r+t*1.13),y+sh*.5,z+.068,t*.6,sh,.18,chalk);
   }
   pointed(x,y+sh,z+.24,r,1.48*r,t,.27,chalk,8);
   pointed(x,y+sh,z+.15,r+t,1.48*r+t*1.25,t*.65,.2,ash,8);
   if(pair)b(x,y+sh*.5,z+.154,t*1.05,sh,.207,ash);
   b(x,y-.076,z+.096,w+t*3.9,.15,.36,chalk);
   for(let j=0;j<(pair?2:1);j++){
     const cx=x+(pair?(j-.5)*r*.91:0),pane=(pair?r*.65:r*1.39);
     const count=4,rows=Math.ceil(sh/.112);
     for(let s of [-1,1])b(cx+s*pane*.52,y+sh*.5,z+.121,.042,sh,.132,dark);
     pointed(cx,y+sh*.97,z+.178,pane*.5,pane*.79,.043,.136,ash,5);
     b(cx,y+sh*.48,z+.088,.013,sh,.04,black);
     for(let k=0;k<count;k++)for(let l=0;l<rows+(k===1||k===2?1:-1);l++){
       let tone=rand();
       b(cx+pane*((k+.5)/count-.5),y+(l+.5)*sh/rows,z+.067,pane/count-.011,sh/rows-.012,.026,
        tone>.63?0xffcb55:0xff7f0c,lit?2:3,lit?range(.17,2.25):1);
     }
     for(let l=1;l<rows;l+=2){
       b(cx,y+l*sh/rows,z+.093,pane*1.06,.015,.027,black);
       for(const s of [-1,1])b(cx+s*pane*.25,y+(l+.5)*sh/rows,z+.094,.012,pane*.55,.04,black,0,1,0,s*.73);
     }
   }
   for(let i=0;i<8;i++){
     const a=i*pi/4;
     b(x+Math.cos(a)*r*.31,y+sh+r*.56+Math.sin(a)*r*.31,z+.088,t*.86,r*.22,.047,0xffaa28,lit?2:3,1.4,0,a-pi/2);
   }
   b(x,y+sh+r*.56,z+.084,r*.2,r*.2,.06,0xffc576,lit?2:3,2.8,0,.785);
 }
 function pinnacle(x,y,z,w,h){
   let n=12;
   for(let j=0;j<n;j++){
     const f=1-j/n, size=w*(.083+f*.67),a=y+h*j/n;
     b(x,a+h/n*.5,z,size,h/n-.018,size,ash);
     if(j%2===0){
       b(x,a+.065,z,size+.095,.103,size+.095,chalk);
       for(let s of [-1,1])b(x+s*(size*.5+.04),a+.14,z,.098,.17,.12,chalk);
     }
   }
   b(x,y+h,z,.084,.43,.084,chalk);
   b(x,y+h+.043,z,.29,.095,.095,chalk);
 }
 function pier(x,z,w,h,spire=2.6,lit=false){
   const depth=w*.88;
   wall(x,0,z,w,h,depth,ash,.48);
   for(const s of [-1,1]){
     const xx=x+s*(w*.5-.07);
     for(let l=0;l<h-.1;l+=.311){
       b(xx,l+.14,z+.093,.14,.29,.23,chalk);
       b(xx-s*.13,l+.14,z+.079,.072,.305,.167,ash);
       if(rand()<.23)b(xx,l+.128,z+.18,.152,.046,.161,chalk);
     }
   }
   band(x,.14,z+.11,w+.07,depth+.24);
   band(x,h*.48,z+.13,w+.022,depth+.28);
   band(x,h-.23,z+.16,w+.15,depth+.36);
   if(w>.68)lancet(x,h*.52+.19,z+.024,w*.54,h*.34,lit,false);
   if(w>.84)lancet(x,.85,z+.04,w*.48,h*.24,false,false);
   pinnacle(x,h+.12,z-depth*.44,w,spire);
   contact(x,z,w*1.6,1.4);
 }
 return {b,course,wall,band,pointed,lancet,pinnacle,pier};
}

export function buildChurch(m){
 const {b,course,wall,band,pointed,lancet,pinnacle,pier}=architecture(m);
 const cx=-.45, front=-13.54;
 const gateHalf=1.33, spring=4.19, rise=2.11;
 for(let s of [-1,1]){
   const width=s===-1?8.78:10;
   const x=cx+s*(width*.5+gateHalf*.5);
   wall(x,0,front,width-gateHalf,10.5,1.56,ash,.73);
   for(let i=0;i<14;i++){
     const f=(i+.5)/14;
     const w=gateHalf*(1.24-Math.sqrt(1.24**2-f*f*1.165**2));
     b(cx+s*(gateHalf-w*.5),spring+f*rise,front-.75,w+.07,rise/14+.016,1.54,ash);
   }
   for(let i=0;i<4;i++){
     const r=gateHalf+i*.176, thick=[.17,.13,.21,.14][i],z=front+.24+i*.208;
     const xx=cx+s*(r+thick*.5);
     wall(xx,1.04,z,thick,spring-1.04,z-front+.3,(i%2?chalk:ash),.61);
     band(xx,spring-.27,z+.04,thick+.02,.54);
     if(s<0)pointed(cx,spring,z,r,rise+i*.244,thick,z-front+.35,i%2?chalk:ash,15);
   }
   // Deep reveals and alternating raised stones on the gable.
   for(let j=0;j<5;j++){
     const z=front-.12-j*.33;
     b(cx+s*1.34,2.62,z,.14,3.14,.17,chalk);
     b(cx+s*1.28,4.06,z,.17,.15,.19,chalk);
     if(s<0)pointed(cx,4.19,z+.1,1.26,2,.114,.24,chalk,14);
   }
   for(let j=0;j<21;j++){
     const xx=cx+s*(j+.5)*.107,y=8.94-j*.188;
     b(xx,y-.095,front+.27,.13,.26,.69,chalk);
     b(xx,y-.41,front+.18,.146,.47,.61,ash);
     b(xx,y-.21,front+.64,.139,.17,.23,chalk);
     if(j%4===0)b(xx,y+.083,front+.38,.147,.22,.26,chalk);
   }
   pier(cx+s*2.33,-11.93,.83,5.64,2.18);
   wall(cx+s*2.31,0,-12.45,1.04,5.3,1.14);
   pier(cx+s*6.79,-12.4,.92,5.41,2.85,true);
   wall(cx+s*6.81,.33,-12.58,.97,4.91,1.12,ash,.53);
   if(s>0)pier(cx+s*9.62,-12.61,.93,5.1,2.14,false);
   wall(cx+s*4.05,0,front+.44,1.68,11,1.15,dark,.55);
   for(const t of [-1,1])wall(cx+s*4.05+.76*t,0,front+.74,.23,10,.66,ash,.6);
   for(let y of [.46,7.35,9.6])band(cx+s*4.05,y,front+.87,1.68,1.13);
   // Long gilded hanging rods
   const rx=cx+s*4.05;
   b(rx,s>0?7.91:7.12,-12.32,1.96,.075,.083,gold);
   for(const t of [-1,1])b(rx+t*.93,s>0?7.91:7.12,-12.32,.127,.136,.146,gold);
   if(s<0){
     wall(-5.98,0,-12.76,1.84,4.86,1.16,dark,.52);
     lancet(-5.98,1.52,-12.62,1.21,2.71,true);
     band(-5.98,1.08,-12.46,1.75,.94);
   }
   if(s>0){
     wall(8.26,0,-12.79,1.73,5.12,.98,dark,.56);
     lancet(8.26,1.48,-12.6,1.34,2.86,true);
     band(8.26,1.12,-12.51,1.76,1.06);
   }
   lancet(cx+s*5.49,6.33,front+.05,.62,1.59,s<0,false);
   for(let i=0;i<(s<0?1:2);i++)lancet(cx+s*(8+i*1.12),6.32,front+.05,.74,2.21,false,false);
   for(let y of [.44,.82,5.28,9.29])band(cx+s*(s<0?6.09:6.64),y,front+.24,s<0?5.43:6.76,.71,ash);
   for(let i=0;i<(s<0?4:5);i++){
     let xx=cx+s*(2.44+i*1.87);
     pier(xx,front-.36,.89,10+rand()*.91,3.34);
   }
   for(let j=0;j<5;j++)contact(cx+s*(2+j*2.4),front+1,2.35,2.4);
 }
 wall(cx,6.3,front,2*gateHalf,4.2,1.56);
 for(let i=0;i<20;i++){
   const t=i*pi/10;
   b(cx+.339*Math.sin(t),7.74+.331*Math.cos(t),front+.946,.095,.14,.26,chalk,0,1,0,-t);
 }
 b(cx,7.74,front+.84,.508,.508,.22,dark,3,1,0,.785);
 for(let s of [-1,1]){
   for(let i=0;i<13;i++){
     const x=cx+s*(.197+i*.148),y=8.34-i*.237;
     b(x,y,front+.778,.085,.241,.096,ash,0,1,0,s*-.55);
     if(i%2===0)b(x,y+.1,front+.853,.068,.084,.095,chalk);
   }
   pinnacle(cx+s*2.73,4.63,-12.36,.36,s===-1?2.53:2.06);
 }
 for(let i=0;i<8;i++){
   let t=i*pi/4;
   b(cx+.158*Math.sin(t),7.74+.158*Math.cos(t),front+1.04,.052,.219,.071,ash,0,1,0,-t);
 }
 b(cx,9.21,front+.35,.155,.93,.15,chalk);
 b(cx,9.37,front+.35,.52,.14,.14,chalk);
 // Hinged leaves open into the passage, with raised bronze ribs and bosses.
 for(let s of [-1,1]){
   for(let k=0;k<9;k++){
     const z=-13.06-k*.209,x=cx+s*1.193;
     b(x,2.63,z,.129,3.14,.208,0x43271a);
     if(k%3===0)b(x-s*.065,2.63,z,.061,3.18,.062,gold);
     for(let j=0;j<4;j++){
       b(x-s*.08,1.22+.86*j,z,.063,.094,.221,0x392619);
       b(x-s*.127,1.22+.86*j,z,.041,.041,.042,gold);
     }
   }
 }
 // Five broad steps, overhanging nosings with individual risers.
 for(let i=0;i<5;i++){
   let a=.21*i,z=-9.74-.43*i;
   course(0,a,z,7.32,.145,.52,ash,.81);
   course(0,a+.13,z+.045,7.45,.083,.495,chalk,.7);
 }
 wall(0,0,-11.92,7.28,1.03,1.59);
 for(let j=0;j<6;j++)course(0,.925,-11.88-j*.54,7.3,.133,.55,ash,.63);
}

export async function standards(scene){
 const pattern=await textureFrom('./textures/sun.png');
 for(let s of [-1,1]){
   const geo=new T.PlaneGeometry(1.46,s>0?5.02:5.57,48,42),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
     const v=geo.attributes.uv.getY(i),u=geo.attributes.uv.getX(i);
     const tooth=1.33*Math.abs(u*2-1)+.323*rand()+.18*Math.sin(u*14.2);
     p.setY(i,p.getY(i)+(1-v)**7*(s===-1?tooth:1.22-tooth));
   }
   const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...U,pattern:{value:pattern},phase:{value:s}},
   vertexShader:`
    varying vec2 vUv; varying float shade;varying vec3 wp;
    uniform float phase,uTime;
    void main(){
      vUv=uv;
      vec3 p=position;
      float f=1.-uv.y;
      float crease=sin(p.x*16.+sin(p.y*2.+uTime*2.)*f+phase);
      p.z+=.021*crease+.048*sin(p.x*7.+p.y*.9+phase)+f*f*(.22+.154*sin(p.y*2.-uTime*2.+phase));
      p.x-=f*f*(.061+.06*cos(p.y*2.+uTime*1.7));
      p.y-=.31*(1.-pow(abs(uv.x*2.-1.),2.))*pow(uv.y,4.);
      wp=(modelMatrix*vec4(p,1.)).xyz;
      shade=.55+.117*crease+.11*cos(p.x*4.+phase+p.y*.66);
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,fragmentShader:`
    varying vec2 vUv; varying float shade;varying vec3 wp;
    uniform sampler2D pattern;
    ${noiseGLSL}
    ${clipGLSL}
    void main(){
      if(hideChurch()>.38 || cutout(wp)<hash(gl_FragCoord.xy))discard;
      vec2 at=vec2(vUv.x,(vUv.y-.544)*1.79+.56);
      vec3 cloth=texture2D(pattern,vec2(.068,vUv.y)).rgb*vec3(.5,.41,.76);
      vec3 sigil=texture2D(pattern,clamp(at,.01,.99)).rgb;
      float area=1.-smoothstep(.31,.37,length(at-vec2(.5,.56)));
      vec3 c=cloth*.74;
      vec2 ray=(vUv-vec2(.5,.544))*vec2(1.,3.6);
      float angle=atan(ray.y,ray.x)*12.;
      float raywidth=abs(sin(angle*.5))*length(ray);
      float tip=.323+.095*cos(angle*.5);
      if(raywidth<.069 && length(ray)<tip && length(ray)>.111)c=vec3(.57,.304,.053);
      float d=length((vUv-vec2(.5,.544))*vec2(1.,3.72));
      c=mix(c,vec3(.434,.207,.044),1.-smoothstep(.16,.172,d));
      c=mix(c,vec3(.626,.393,.114),1.-smoothstep(.004,.013,abs(d-.124)));
      c+=vec3(.039,.012,.009)*(1.-smoothstep(.006,.015,abs(abs(vUv.x-.5)-.466)));
      if(vUv.y<.2 && noise(vUv*vec2(38.,11.))>vUv.y*2.1+.56)discard;
      gl_FragColor=vec4(c*(.26+shade*.67)+vec3(.009,.011,.029)*shade,1.);
    }`});
   const flag=new T.Mesh(geo,mat);flag.position.set(-.45+s*4.05,s>0?5.39:4.38,-12.28);scene.add(flag);
 }
}
