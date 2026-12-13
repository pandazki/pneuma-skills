// Shaders share linear plate coordinates across the two rendering paths.
export const vertex = `
precision highp float;
in vec3 position;
in vec3 normal;
in float finish;
uniform mat4 modelViewMatrix, projectionMatrix;
uniform float pass;
out vec3 P,N;
flat out float material;
void main(){
 P=position;
 N=normal;
 material=finish;
 if(pass==0.) gl_Position=vec4(position.xy,.9999,1.);
 else gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,position.y*pass,position.z,1.);
}`;

export const fragment = `
precision highp float;
in vec3 P,N;
flat in float material;
uniform vec2 frame,span;
uniform float pass;
out vec4 pixel;
const vec3 honey=vec3(1.,.62,.23), pearl=vec3(1.,.92,.68);
const vec3 V=vec3(0.,.208,.97813);
float hash(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float clouds(vec2 p){
 return .53*noise(p)+.26*noise(p*2.11)+.14*noise(p*4.37)+.07*noise(p*9.1);
}
float sq(float v){return v*v;}
float bell(float a,float width){return exp(-sq(a/width));}
float bar(float a,float width,float blur){return 1.-smoothstep(width-blur,width+blur,abs(a));}
vec3 room(vec2 p){
 float x=abs(p.x),y=p.y;
 float panel=mod(x-37.,130.)-65.;
 float stain=clouds(p*.007);
 vec3 col=vec3(.027,.093,.129)+vec3(.10,.30,.29)*bell(length((p-vec2(-130,310))*vec2(.68,1)),400.)*(.61+.67*stain);
 float wing=smoothstep(410.,490.,x);
 col*=1.-wing*(.16+.30*cos(panel*.048));
 col+=wing*(vec3(.04,.18,.17)*bell(panel+42.,17.)+honey*.26*(bar(abs(panel)-56.,1.,2.)+bar(abs(panel)-51.,1.,2.)));
 for(int i=0;i<5;i++){
  float d=y-475.+float(i)*19.+abs(panel)*3.55;
  col+=wing*honey*.18*bar(d,2.,5.)*bar(y-335.,112.,8.)*bar(panel,48.,3.);
 }
 float lamp=x-622.;
 col+=vec3(.35,.19,.055)*exp(-length(vec2(lamp,(y-217.)*.54))*.013);
 for(int i=-2;i<=2;i++){
  float f=float(i),h=125.-abs(f)*29.,s=lamp-f*14.;
  col+=bar(s,5.,3.)*(bar(y-220.,h,4.)*(honey*.85+pearl*.48*bell(y-211.,75.))+bar(y-240.-h,19.,4.)*honey*.4);
 }
 col+=vec3(.12,.23,.19)*bell(p.x+y*.7+236.,130.)*bell(y,410.);
 col*=1.-.43*smoothstep(506.,648.,y);
 col+=honey*.21*bar(y-632.,1.,3.);
 // Defocused motes, in three depth planes.
 for(int i=0;i<3;i++){
  vec2 q=p/(42.+float(i)*37.)+float(i)*9.7,k=floor(q);
  float d=length(fract(q)-.1-.8*vec2(hash(k),hash(k+23.)));
  col+=pearl*(.28+.55*hash(k+8.))*bell(d,.017+.012*float(i))*step(.48,hash(k+17.));
 }
 return col;
}
vec3 table(vec2 p){
 float x=abs(p.x),y=p.y;
 float grain=clouds(p*vec2(.009,.31))-.5;
 float pool=bell(x,465.)*bell(y-716.,115.);
 vec3 c=vec3(.022,.064,.093)+vec3(.05,.14,.135)*bell(y-650.,113.);
 c+=vec3(.10,.12,.11)*grain+honey*(.22+grain*.6)*bell(x-622.,44.+.31*(y-640.))*bell(y-636.,151.);
 c+=honey*.13*pool;
 c*=1.-.89*bell(x,337.)*bell(y-745.,62.);
 c*=1.-.8*bell(x-208.,59.)*bell(y-783.,12.);
 return c;
}
vec3 lacquer(float m,vec3 n){
 vec2 uv=P.xy+P.z*vec2(.23,.31);
 float a=clouds(uv*.046);
 float b=clouds(uv*.12+a*2.5);
 if(m==4.){
   float vein=abs(b-.52);
   return mix(vec3(.012,.105,.21),vec3(.095,.79,.77),smoothstep(.23,.8,a))+
    vec3(.54,.42,.19)*bar(vein,.014,.012)*smoothstep(.37,.6,a);
 }
 if(m==6.)return mix(vec3(.69,.36,.14),pearl,a);
 if(m==7.)return mix(vec3(.45,.04,.023),vec3(1.,.35,.13),b);
 float stripe=dot(n,normalize(vec3(-.32,1.,.04)))*70.+(a-.5)*6.;
 float band=.45+.21*sin(stripe*.32)+.12*sin(stripe*1.24)+.14*sin(stripe*.11)+.11*b;
 return mix(vec3(.56,.214,.085),vec3(1.,.94,.75),band);
}
vec3 surface(vec2 p){
 vec3 n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 float m=material;
 vec3 R=reflect(-V,n);
 float fres=pow(1.-clamp(dot(n,V),0.,1.),3.);
 vec3 key=normalize(vec3(-.56,.71,.53));
 vec3 lit=vec3(0.,431.,0.)-P;
 float dist=length(lit);
 float sun=max(0.,dot(n,normalize(lit)))*min(1.,23500./(dist*dist));
 float diffuse=max(0.,dot(n,key));
 float shine=max(dot(R,key),0.);
 float bounce=pow(max(dot(R,normalize(lit)),0.),18.);
 float grain=hash(floor(P.xy*2.+P.z))-.5;
 if(m==5.){
  vec2 u=P.xy*.048+P.z*.012;
  float v=clouds(u+clouds(u*1.63)*3.);
  float whirl=clouds(u*3.+v*4.);
  float heat=.37+.42*dot(n,key)+.4*v+.25*whirl-.3*fres+.08*grain;
  return mix(vec3(1.,.41,.046),vec3(1.,.92,.46),smoothstep(.04,.68,heat))+vec3(.04,.12,.52)*smoothstep(.52,1.2,heat);
 }
 // Tall reflected windows, dark separators and grazing highlights.
 float windowLight=(.61*bell(R.x+.68,.155)+.48*bell(R.x-.79,.12))*smoothstep(-.61,.19,R.y);
 float strip=bell(R.x+.54,.043)+.65*bell(R.x-.32,.033);
 float hot=pow(shine,54.);
 float soft=pow(shine,7.);
 vec3 spec=pearl*(hot+.28*soft)+vec3(.39,.85,.9)*windowLight+pearl*(.12*strip+.65*bounce);
 vec3 c;
 if(m==1.||m>=4.){
   vec3 base=m==1.?vec3(.012,.097,.113):lacquer(m,n);
   c=base*(vec3(.13,.19,.26)+1.08*diffuse+sun*pearl*.96);
   c+=spec*(m==1.?.27:.45)+pearl*pow(shine,260.)*.85+vec3(.2,.58,.63)*fres*.58;
 }else{
   vec3 gold=m==3.?vec3(1.,.79,.43):m==2.?vec3(.57,.255,.111):vec3(1.,.647,.267);
   float bands=.48*bell(R.y-.72,.22)+.32*bell(R.y+.48,.14)+.86*bell(R.y-.038,.036);
   float vertical=.5+.5*cos(9.*R.x+4.*R.z);
   float reflectance=.145+.23*diffuse+.17*vertical+bands+.86*windowLight+strip*.46+.84*sun+.18*fres;
   c=gold*reflectance+spec*.53+pearl*(hot*.86+.45*bounce)+vec3(.012,.04,.05);
   c+=grain*.062;
 }
 if(P.y<205.){
  float r=length(P.xz);
  c*=.69+.31*smoothstep(0.,15.,P.y);
  if(P.y>170.&&P.y<178.)c*=.47+.53*smoothstep(122.,162.,r);
  if(P.y<139.&&P.y>67.)c*=1.-.42*bell(P.y-138.,12.);
 }
 return c;
}
float glint(vec2 p,float size){
 p=abs(p)/size;
 float r=dot(p,p);
 return .27*exp(-r*4.)+exp(-r)*(.76*exp(-p.x*36.)+.63*exp(-p.y*28.));
}
void main(){
 vec2 p=(gl_FragCoord.xy/frame-.5)*vec2(1.,-1.)*span+vec2(0.,450.);
 vec3 c;
 if(pass==0.) c=p.y<640.?room(p):table(p);
 else{
  c=surface(p);
  if(pass<0.){
   float strength=.29*exp(-P.y*.008)*(.51+.86*noise(p*vec2(.025,.91)));
   c=mix(table(p),c,strength);
  }
 }
 float d=length(p-vec2(0.,318.));
 c+=honey*(.105*bell(d,188.)+.26*exp(-abs(d-107.)*.047));
 // Narrow diffraction at polished edges.
 float spark=glint(p-vec2(-295.,365.),17.)+glint(p-vec2(0.,77.),19.)
   +glint(p-vec2(-381.,358.),12.)+glint(p-vec2(393.,213.),13.)
   +glint(p-vec2(-182.,627.),16.)+glint(p-vec2(139.,762.),10.)
   +glint(p-vec2(132.,318.),15.);
 c+=pearl*spark;
 c*=1.-.44*smoothstep(.54,1.23,length((p-vec2(0.,390.))/vec2(871.,688.)));
 c+=(hash(gl_FragCoord.xy)-.5)*.024;
 pixel=vec4(c,1.);
}`;
