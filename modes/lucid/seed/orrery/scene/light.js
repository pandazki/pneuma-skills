// Analytic studio lighting. The cabinet, rails, stones and sun are shaded in
// world space, including when viewed from below the polished tabletop.
import { eye, finish, sun, saturn, pole } from "./engine.js";

const vector = v => "vec3(" + v.map(n=>n.toFixed(8)).join(",") + ")";
const materials = Object.entries(finish).map(([key,id])=>"const float "+key+"="+id+".0;").join("\n");

export const depthVertex = `
precision highp float;
in vec3 position;
uniform mat4 modelViewMatrix, projectionMatrix;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;
export const depthFragment = `
precision highp float;
out vec4 color;
void main(){ color=vec4(0.); }`;

export const vertex = `
precision highp float;
uniform mat4 modelViewMatrix,projectionMatrix;
uniform float mirror;
in vec3 position,normal;
in float finish;
out vec3 P,N;
flat out float metal;
void main(){
  P=position;
  N=normal;
  metal=finish;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(P.x,P.y*mirror,P.z,1.);
}`;

export const screenVertex = `
precision highp float;
in vec3 position;
out vec2 uv;
void main(){
  uv=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`;

const common = `
precision highp float;
precision highp int;
precision highp sampler2D;
const float PI=3.141592654;
const vec3 viewRay=${vector(eye)};
const vec3 lamp=${vector(sun)};
const vec3 warm=vec3(1.,.63,.28);
const vec3 cream=vec3(1.,.887,.645);
const vec3 aqua=vec3(.33,.80,1.);
float square(float x){return x*x;}
float saturate(float x){return clamp(x,0.,1.);}
float g(float d,float radius){return exp(-square(d/radius));}
float line(float x,float w,float blur){
  return 1.-smoothstep(w-blur,w+blur,abs(x));
}
float seed(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(seed(i),seed(i+vec2(1,0)),f.x),
             mix(seed(i+vec2(0,1)),seed(i+1.),f.x),f.y);
}
const mat2 turn=mat2(.8,-.6,.6,.8);
float fbm(vec2 p){
  float a=.5*noise(p);
  p=turn*p*2.03+12.46; a+=.25*noise(p);
  p=turn*p*2.04+13.28; a+=.13*noise(p);
  p=turn*p*2.13+14.8;  a+=.074*noise(p);
  p=turn*p*2.09+9.34;  a+=.046*noise(p);
  return a;
}
vec2 weave(vec2 p){return vec2(fbm(p),fbm(p+vec2(24.2,72.7)))-.5;}
vec3 expose(vec3 c){
  return sqrt(max(vec3(0.),1.-exp(-max(vec3(0.),c))));
}
`;

export const fragment = common + materials + `
in vec3 P,N;
flat in float metal;
out vec4 pixel;
uniform float mirror;
uniform sampler2D keyMap,fillMap,rimMap,relief;
uniform mat4 keySpace,fillSpace,rimSpace;
uniform vec3 keyDir,fillDir,rimDir;
const vec3 giant=${vector(saturn)};
const vec3 north=${vector(pole)};

// Fixed Poisson disks in the three orthographic light volumes. The extent of
// each volume is the same in x, y and z, so slopes are in shadow texels.
const mat2 spiral=mat2(-.737368879,.675490294,-.675490294,-.737368879);
float shade(sampler2D map,mat4 space,vec3 n,float incidence,float width){
  if(incidence<.001) return 0.;
  vec3 pos=(space*vec4(P+n*.48,1.)).xyz*.5+.5;
  vec3 slope=mat3(space)*n;
  vec2 grad=slope.xy/max(-slope.z,.00046);
  float bias=.25+.25*(1.-incidence);
  float block=0.;
  vec2 p=vec2(.5,.25);
  for(int i=0;i<5;i++){
    float h=(pos.z-texture(map,pos.xy+p*(3./1280.)).r)*1280.+dot(grad,p)*3.;
    block+=max(h-1.,0.);
    p=spiral*p*1.12;
  }
  float radius=clamp(1.05+.2*block*width,1.05,13.5);
  float sum=0.;
  p=vec2(.22,.09);
  for(int i=0;i<16;i++){
    vec2 d=p*radius;
    float dz=(pos.z-texture(map,pos.xy+d/1280.).r)*1280.+dot(d,grad);
    sum+=smoothstep(bias-.42,bias+.55,dz);
    p=spiral*p*sqrt(1.+1./(float(i)+1.));
  }
  return 1.-sum/16.;
}

// Contact occlusion, measured in plate units, from an independent view-depth map.
// Reject distant layers so a hand or orbit doesn't leave a dark halo on the wall.
float contact(vec3 n){
  if(mirror<0.)return 1.;
  vec3 v=vec3(P.x,dot(P,vec3(0.,viewRay.z,-viewRay.y))-285.,dot(P,viewRay));
  vec3 normalV=vec3(n.x,dot(n,vec3(0.,viewRay.z,-viewRay.y)),dot(n,viewRay));
  vec2 uv=v.xy/vec2(1200.,900.)+.5;
  vec2 p=vec2(.949,.314);
  float sum=0.;
  for(int i=0;i<24;i++){
    float t=float(i)/24.;
    vec2 offset=p*(1.7+t*t*32.);
    float h=2000.-4000.*texture(relief,uv+offset/vec2(1200.,900.)).r;
    vec3 o=vec3(offset,h-v.z);
    float d=length(o);
    sum+=max(0.,dot(o,normalV)/d-.105)*(1.-smoothstep(1.,39.,d));
    p=spiral*p;
  }
  return exp(-3.95*sum/24.);
}

// Tall mullioned windows, north skylight, two pieces of black velvet and the
// amber strips of the sconces. Finite distance gives the reflections parallax.
vec3 studio(vec3 r,float rough){
  vec3 v=normalize(r+(P-vec3(0.,316.,0.))*.00108);
  float a=atan(v.x,v.z),h=v.y;
  float b=.028+.155*rough;
  float waist=smoothstep(-.68,-.22,h)*(1.-smoothstep(.34,.84,h));
  vec3 c=vec3(.043,.051,.058)+vec3(.058,.101,.122)*smoothstep(-.56,.75,h);
  c+=vec3(.13,.068,.035)*g(h+.34,.23);
  float left=line(a+1.23,.39,b*1.9);
  left*=1.-.75*line(a+1.04,.036,b);
  left*=1.-.38*line(h-.21,.024,b);
  c+=vec3(1.,.92,.72)*left*waist*2.15;
  c+=vec3(1.,.73,.38)*g(a+.54,.092+b)*waist*.96;
  c+=vec3(.78,.98,1.)*line(a-.93,.175,b*2.2)*waist*1.38;
  c+=vec3(.22,.53,.67)*g(a-.29,.22)*waist*.59;
  c+=vec3(1.,.60,.28)*g(abs(a)-2.33,.115+b)*waist*1.39;
  c+=vec3(.45,.82,1.)*g(a-1.94,.19)*g(h-.26,.39)*1.6;
  c+=vec3(.6,.4,.27)*g(abs(a)-2.97,.29)*g(h-.16,.12);
  c+=cream*.69*g(h-.013,.033+b)*(.58+.42*cos(3.*a));
  c+=cream*.55*g(h+.57,.065+b)*(.5+.5*sin(5.*a));
  // The overhead softbox is flagged on one side. It sweeps across the
  // brushed wheel faces while leaving a dark stripe on their polished edges.
  float ceiling=smoothstep(.68,.97,h);
  float strip=v.x+.38*v.z;
  c+=ceiling*(vec3(.33,.23,.12)+vec3(1.,.85,.6)*
    (1.9*g(strip+.24,.21)+.65*g(strip-.29,.13)));
  return c;
}

// The centre is a translucent, lamp-lit mineral. Several independently
// refracted strata keep fine incandescent streaks across the terminator.
vec3 solar(vec3 n){
  vec2 p=(P.xy-lamp.xy+(P.z-lamp.z)*vec2(.24,-.32))*.018;
  vec2 q=weave(p+vec2(13.1,4.5));
  vec2 w=weave(1.78*p+2.3*q+8.214);
  float flow=fbm(p*2.28+q*2.9+w*1.87);
  float cloud=fbm(5.8*p+w*3.1+q*3.7);
  float filaments=g(flow-.49,.034)*smoothstep(.38,.69,cloud);
  float grain=noise(p*39.+w*5.);
  float edge=1.-max(0.,dot(viewRay,n));
  float key=dot(n,normalize(vec3(-.55,.68,.54)));
  float t=clamp(.36+.47*key+.49*(flow-.48)+.34*(cloud-.5)
    +.12*(grain-.5)-.21*edge,.0,1.);
  vec3 body=mix(vec3(2.76,.18,.014),vec3(4.35,1.12,.11),smoothstep(.0,.51,t));
  body+=vec3(2.,2.6,1.23)*smoothstep(.31,.99,t);
  body+=vec3(.95,.68,.24)*(filaments+.75*smoothstep(.78,.96,grain));
  body+=vec3(1.1,.68,.13)*smoothstep(.74,1.,edge);
  return body;
}

vec3 stone(vec3 n){
  vec2 uv=vec2(P.x+.42*P.z,P.y-.3*P.z);
  vec2 p=uv*.036;
  vec2 q=weave(p);
  vec2 u=turn*p+q*2.16;
  float bands=fbm(u);
  float fine=fbm(2.87*u+weave(1.76*p)*1.7);
  if(metal==ONYX) {
    float y=dot(n,north);
    float lat=y*26.+.49*(bands-.5)+.27*noise(p*6.);
    float light=.49+.24*sin(lat)+.105*sin(lat*2.36+.48)
      +.067*sin(lat*6.4)+.083*sin(lat*.29)+.26*(fine-.5);
    float wave=smoothstep(.14,.93,light);
    vec3 rock=mix(vec3(.46,.157,.063),vec3(.99,.718,.381),wave);
    rock+=vec3(.17,.164,.138)*g(sin(lat*1.34),.24);
    return rock;
  }
  if(metal==JASPER){
    return mix(vec3(.36,.017,.012),vec3(1.15,.173,.045),
      smoothstep(.12,.87,.35*bands+.65*fine)) + vec3(.1,.041,.015)*g(fine-.51,.024);
  }
  if(metal==CALCITE) {
    return mix(vec3(.56,.23,.084),vec3(1.,.77,.421),bands+.19*(fine-.5));
  }
  if(metal==TURQUOISE)return vec3(.011,.38,.37);
  if(metal==RUBY)return vec3(.68,.009,.028);
  float strata=smoothstep(.25,.78,.56*bands+.44*fine);
  vec3 bed=metal==AQUA?vec3(.006,.096,.145):vec3(.003,.034,.103);
  vec3 blue=metal==AQUA?vec3(.18,.9,.74):vec3(.012,.43,.49);
  vec3 rock=mix(bed,blue,strata);
  float flecks=smoothstep(.73,.86,noise(uv*1.36));
  float vein=g(fine-.502,.012)*smoothstep(.46,.68,bands);
  return rock+vec3(.54,.31,.077)*(vein+.53*flecks);
}

vec3 enamel(){
  vec3 c=metal==DIAL?vec3(.004,.018,.034):vec3(.003,.03,.037);
  if(metal==DIAL) {
    vec2 p=P.xy-vec2(0.,99.);
    float r=length(p);
    float rays=cos(64.*atan(p.y,p.x)+.19*r);
    c+=vec3(.003,.015,.024)*(.61+.39*rays)*smoothstep(10.,31.,r);
  }
  if(P.y>67.&&P.y<131.&&length(P.xz)<274.){
    float angle=atan(P.x,P.z);
    float hatch=sin(angle*350.+P.y*1.31)*sin(angle*350.-P.y*1.31);
    c+=vec3(.001,.015,.015)*(.5+.5*hatch);
  }
  return c;
}

// Lathe scoring follows the turned profile. On the upright meridian the
// engraved subdivisions sit between the applied quarter-hour batons.
float engraving(){
  float radius=length(P.xz);
  if(radius>299. && P.y>152. && P.y<159.){
    float a=atan(P.x,P.z);
    return .76+.24*sin(408.*a+.55*P.y)+.11*cos(408.*a-.55*P.y);
  }
  if(radius>299. && P.y>34. && P.y<45.)
    return 1.-.51*g(P.y-37.,.54)-.27*g(P.y-41.,.4);
  if(metal==SATIN && P.z< -245.){
    vec2 polar=P.xy-vec2(0.,321.);
    float r=length(polar);
    float divisions=atan(polar.y,polar.x)*(120./PI);
    float cut=abs(fract(divisions+.5)-.5)*7.65;
    float depth=mix(3.1,6.6,step(.5,cos(PI*divisions)));
    return 1.-.72*line(cut,.58,.54)*line(r-287.1,depth,.65)-.32*g(r-296.,.51);
  }
  if(radius<64. && P.y>250. && P.y<356.)
    return .95+.075*sin(3.14*P.y);
  return 1.;
}

void main(){
  vec3 V=viewRay*vec3(1.,mirror,1.);
  vec3 n=normalize(N);
  if(dot(n,V)<0.)n=-n;
  if(metal==SOL){
    pixel=vec4(expose(solar(n)),1.);
    return;
  }
  vec3 L=lamp-P;
  float dist=max(length(L),1.);
  L/=dist;
  float keyN=dot(n,keyDir),fillN=dot(n,fillDir),rimN=dot(n,rimDir);
  float k=shade(keyMap,keySpace,n,keyN,.113);
  float f=shade(fillMap,fillSpace,n,fillN,.145);
  float e=shade(rimMap,rimSpace,n,rimN,.105);
  float ao=contact(n);
  float diffuse=max(0.,keyN)*k;
  float fill=max(0.,fillN)*f;
  float edge=max(0.,rimN)*e;
  float source=saturate(52000./square(dist))*max(0.,dot(n,L));
  if(P.y<210.)source*=.19+.81*e;
  float nv=saturate(dot(n,V));
  float grazing=pow(1.-nv,4.);
  vec3 R=reflect(-V,n);
  float grain=seed(floor((P.xy+P.z*vec2(.4,.6))*2.49))-.5;
  float brush=noise(vec2((P.x+P.z)*.034,P.y*2.17))-.5;
  float patina=fbm((P.xy+P.z*vec2(.21,.4))*.072)-.5;
  bool mineral=metal>=LAPIS&&metal<=AQUA||metal==TURQUOISE||metal==RUBY;
  bool dial=metal==ENAMEL||metal==DIAL;
  float rough=metal==SATIN?.69:metal==BRONZE?.42:metal==GOLD?.125:.24;
  vec3 env=studio(R,rough);
  float sharp=max(0.,dot(R,keyDir));
  float sunAngle=length(R-L);
  float spread=clamp(103./dist,.095,.94);
  float catchSun=1.-smoothstep(spread*.67,spread*1.29+.035,sunAngle);
  float glint=pow(sharp,146.)*k;
  float sheen=pow(sharp,16.)*k;
  float kick=pow(max(0.,dot(R,rimDir)),44.)*e;
  float side=pow(max(0.,dot(R,fillDir)),59.)*f;
  vec3 c;
  if(mineral||dial) {
    vec3 tint=dial?enamel():stone(n);
    vec3 light=vec3(.076,.104,.148)+vec3(1.04,.91,.766)*diffuse+
      vec3(.144,.225,.292)*fill+vec3(.39,.59,.71)*edge+
      vec3(1.12,.647,.228)*source;
    if(dial) light*=.86;
    c=tint*light;
    c+=env*((dial?.021:.032)+grazing*.29);
    // A broad source and its much smaller white core read as polished stone.
    c+=cream*(.195*sheen+glint*(dial?.63:1.28)+1.33*pow(sharp,638.)*k);
    c+=aqua*(.34*side+.58*kick)+vec3(.089,.25,.29)*grazing;
    c+=warm*(catchSun*(dial?.21:.36)+.37*source*pow(1.-nv,2.));
    if(mineral)c+=tint*grain*.036;
  } else {
    vec3 gold=vec3(.99,.535,.173);
    if(metal==BRONZE)gold=vec3(.467,.184,.072);
    if(metal==GOLD)gold=vec3(1.21,.835,.432);
    if(metal==SATIN)gold=vec3(1.,.588,.224);
    if(metal==STEEL)gold=vec3(.13,.206,.279);
    if(metal==INK)gold=vec3(.017,.026,.028);
    if(metal==RINGS){
      float radius=length(P-giant);
      float stripe=.86+.17*sin(radius*3.)+.21*sin(radius*.74)+.085*grain;
      gold=vec3(1.17,.642,.258)*stripe;
    }
    // The cast and the cut metal have different roughness and grazing response.
    float coverage=.23+.77*(k*max(keyN,0.)+f*max(fillN,0.)+e*max(rimN,0.))/
      (.055+max(keyN,0.)+max(fillN,0.)+max(rimN,0.));
    float wear=(1.+.082*grain+.16*patina+.13*brush)*engraving();
    vec3 albedo=gold*wear;
    vec3 soft=vec3(.068,.059,.05)+vec3(.33,.284,.235)*diffuse+
      vec3(.094,.145,.185)*fill+vec3(.2,.24,.29)*edge;
    soft+=vec3(.67,.358,.125)*source;
    vec3 fresnel=mix(albedo,vec3(.98,.934,.814),grazing*.63);
    c=albedo*soft+fresnel*env*(metal==SATIN?.58:.88)*coverage;
    c+=albedo*(cream*(glint*4.5+sheen*.68)+aqua*(kick*1.77+side*.8));
    c+=albedo*vec3(1.,.702,.351)*catchSun*2.13;
    c+=cream*(glint*.85+side*.24+catchSun*.27);
    c+=vec3(.034,.064,.077)*grazing;
  }
  c*=ao;
  if(P.y<68.)c*=.35+.65*smoothstep(0.,24.,P.y);
  if(P.y>65.&&P.y<133.&&length(P.xz)<275.)
    c*=1.-.5*g(131.-P.y,9.)-.35*g(P.y-65.,7.);
  if(P.y>164.&&P.y<170.)c*=.57+.43*smoothstep(92.,220.,length(P.xz));
  c+=vec3(.0024,.0043,.0067);
  float glow=smoothstep(1.32,4.1,dot(c,vec3(.32,.56,.12)));
  pixel=vec4(expose(c),mirror<0.?1.:glow);
}`;

// The salon is out of focus. Sample the lighting and architecture at the
// scale of the blur circle, keeping the bright glass and distant dust soft.
export const salon = common + `
in vec2 uv;
out vec4 pixel;
uniform vec2 span;
uniform sampler2D reflection;
float sconceX(){return min(622.,span.x*.5-72.);}
vec3 fluting(vec2 p,vec3 wall){
  float x=abs(p.x)-sconceX();
  float panel=mod(x+65.,130.)-65.;
  float side=p.x<0.?-1.:1.;
  float weight=smoothstep(-197.,-170.,x);
  vec3 c=wall*(.41+.14*cos(panel*.048));
  c+=vec3(.032,.146,.148)*g(panel+side*32.,22.);
  c+=vec3(.015,.067,.064)*g(panel+side*48.,5.);
  c*=1.-.63*g(abs(panel)-57.,5.);
  c+=vec3(.29,.194,.086)*(.43*g(abs(panel)-55.,2.1)+.61*g(abs(panel)-48.,2.2));
  for(int i=0;i<5;i++){
    float d=p.y-488.+float(i)*18.+abs(panel)*3.84;
    c+=warm*(.124-.011*float(i))*g(d,7.)*line(p.y-345.,154.,25.)*line(panel,47.,6.);
  }
  // Stepped amber opal-glass sconces with dark brass cups.
  float y=p.y-225.;
  float d=length(vec2(x,y*.51));
  c=mix(wall,c,weight);
  c+=vec3(.31,.14,.035)*g(d,105.)+vec3(.19,.064,.016)*g(d,48.);
  c*=1.-.44*g(x,42.)*g(y-144.,68.);
  for(int i=-2;i<=2;i++){
    float f=float(i), h=122.-abs(f)*29., dx=x-f*14.;
    float glass=line(dx,5.3,4.6)*line(y,h,5.);
    float heat=g(y,h*1.19);
    c=mix(c,vec3(.35,.135,.042)+vec3(.64,.49,.332)*heat,glass*.96);
    c+=vec3(.105,.088,.046)*g(dx,8.2)*g(y,h*.73);
    float stem=line(dx,5.,3.8)*line(y-h-17.,17.,4.);
    c=mix(c,vec3(.176,.081,.039)+vec3(.49,.31,.085)*g(dx+1.8,2.9),stem*.88);
    c+=warm*.22*g(dx,4.9)*g(abs(y)-h,6.);
  }
  c+=vec3(.13,.071,.03)*g(d,66.);
  return c;
}
vec3 room(vec2 p){
  vec2 q=p-vec2(-114.,296.);
  float fog=fbm(p*.0048);
  float pool=g(length(q*vec2(.75,1.08)),397.);
  vec3 wall=vec3(.014,.069,.094)+vec3(.103,.29,.266)*pool*(.63+.7*fog);
  wall+=vec3(.015,.057,.063)*g(p.y-240.,338.);
  wall*=.83+.32*fbm(.016*p+weave(.004*p));
  wall=fluting(p,wall);
  // Daylight raking through the upper left of the room.
  float beam=p.x+p.y*.635;
  float rays=g(beam+292.,128.)+.28*g(beam+150.,70.)+.15*g(beam+401.,25.);
  rays+=.13*g(beam+80.,31.)+.067*g(beam+17.,19.);
  wall+=vec3(.104,.216,.185)*rays*g(p.y-95.,391.)*(.67+.43*fog);
  wall+=vec3(.012,.059,.068)*g(p.x-308.,193.)*g(p.y-381.,305.);
  wall*=1.-.49*smoothstep(435.,649.,p.y);
  wall*=1.-.42*g(p.y-631.,17.);
  wall+=vec3(.122,.102,.054)*g(p.y-637.,2.1);
  // Depth-separated dust. Keep the motes away from the visual weight of the sun.
  for(int i=0;i<4;i++){
    float layer=float(i);
    vec2 grid=p/(43.+33.*layer)+31.7*layer;
    vec2 k=floor(grid);
    vec2 local=fract(grid)-.13-.74*vec2(seed(k+1.),seed(k+24.4));
    float radius=.010+.012*seed(k+5.);
    float d=length(local);
    float light=.24+.73*seed(k+17.);
    float focus=layer>2.?.039:radius;
    float dust=g(d,focus)*(layer>2.?.18:.77)+.13*g(d,focus*2.6);
    wall+=mix(vec3(.42,.66,.63),cream,seed(k+4.))*dust*light*
      step(.63,seed(k+7.))*(.65+.72*rays);
  }
  return wall;
}

vec3 table(vec2 p) {
  vec2 q=vec2(p.x,(p.y-735.)/viewRay.y);
  float dist=length(q);
  float cut=fbm(p*vec2(.005,.151)+12.);
  float warp=noise(p*vec2(.009,.028));
  float grain=noise(vec2(.019*p.x,1.24*p.y+warp*4.));
  float glint=smoothstep(.725,.944,grain);
  float streak=.65*cut+.35*grain;
  vec3 color=vec3(.021,.061,.077)+vec3(.039,.136,.127)*g(p.y-641.,127.);
  color+=vec3(.022,.064,.068)*g(p.x+421.,171.)*g(p.y-694.,174.);
  color+=vec3(.031,.039,.039)*(cut-.51)+vec3(.018,.019,.019)*(grain-.5);
  float beam=g(abs(p.x)-sconceX(),52.+.23*max(0.,p.y-643.))*g(p.y-641.,182.);
  color+=vec3(.214,.118,.042)*beam*(.28+streak*1.19+glint*.52);
  color+=vec3(.121,.065,.016)*g(p.x,338.)*g(p.y-753.,135.)*(.54+cut);
  // The base shades the table twice, at the short lip and at the wider,
  // higher cornice. The two penumbrae grow with the height of the caster.
  float rim=1.-smoothstep(216.,421.,length(q-vec2(27.,-24.)));
  float penumbra=1.-smoothstep(178.,579.,length(q-vec2(143.,-99.)));
  float cavity=1.-smoothstep(248.,331.,dist);
  vec2 foot=abs(q)-vec2(210.,171.);
  float pad=length(foot);
  float footAO=(1.-smoothstep(36.,47.,pad))+.38*g(pad,68.);
  float shadow=(1.-.59*rim)*(1.-.43*penumbra)*(1.-.51*cavity);
  color*=shadow;
  color+=vec3(.005,.009,.013);

  // The virtual camera sees the actual undersides of the bun feet. Roughness
  // widens the reflection with distance, keeping the contact sharply registered.
  float gap=max(0.,p.y-776.);
  vec2 d=vec2((streak-.53)*(.9+.016*gap),(grain-.5)*(.36+.064*gap)+1.6*(cut-.5));
  float lod=log2(1.9+gap*.15+3.2*(1.-smoothstep(260.,338.,dist)));
  vec4 reflected=textureLod(reflection,vec2((p.x+d.x+400.)/800.,(1000.-p.y-d.y)/384.),lod);
  float amount=(.31+.13*streak)*exp(-gap*.0105)*(1.-smoothstep(337.,400.,abs(p.x)));
  amount*=.38+.62*smoothstep(669.,783.,p.y);
  color=color*(1.-amount*reflected.a)+amount*reflected.rgb*vec3(.91,.86,.78);
  color*=1.-.83*saturate(footAO);
  return color;
}
void main(){
  vec2 p=(uv-.5)*vec2(1.,-1.)*span+vec2(0.,450.);
  vec3 col=p.y<643.?room(p):table(p);
  pixel=vec4(col,smoothstep(.82,1.1,col.r)*.43);
}`;

export const background = `
precision highp float;
in vec2 uv;
uniform sampler2D decor;
out vec4 pixel;
void main(){ pixel=texture(decor,uv); }`;

export const finishFrame = common + `
in vec2 uv;
out vec4 pixel;
uniform vec2 span;
uniform sampler2D frame;
vec3 bloom(float lod){
  vec2 px=exp2(lod)/vec2(textureSize(frame,0))*.54;
  vec4 a=textureLod(frame,uv+px,lod);
  vec4 b=textureLod(frame,uv-px,lod);
  vec4 c=textureLod(frame,uv+px*vec2(1.,-1.),lod);
  vec4 d=textureLod(frame,uv+px*vec2(-1.,1.),lod);
  return .25*(a.rgb*a.a+b.rgb*b.a+c.rgb*c.a+d.rgb*d.a);
}
float glint(vec2 p,float size){
  vec2 q=abs(p)/size;
  return .31*exp(-dot(q,q)*9.)+g(q.x,.57)*g(q.y,.038)*.75+g(q.y,.77)*g(q.x,.029);
}
void main(){
  vec2 p=(uv-.5)*vec2(1.,-1.)*span+vec2(0.,450.);
  vec4 base=textureLod(frame,uv,0.);
  vec3 col=base.rgb;
  float lod=log2(float(textureSize(frame,0).x)/span.x);
  vec3 flare=.16*bloom(lod+1.34)+.18*bloom(lod+3.2)+.12*bloom(lod+4.64);
  col+=flare*(1.-.84*col)*vec3(1.,.86,.68);
  float radius=length(p-vec2(0.,317.57));
  float spill=g(radius-108.,34.)*.187+g(radius,235.)*.124;
  col+=vec3(1.,.525,.142)*spill*(1.-col*.92);
  float sparkle=glint(p-vec2(-295.,299.),14.)+.79*glint(p-vec2(1.,71.),18.)
    +glint(p-vec2(-422.,382.),10.)+.72*glint(p-vec2(287.,338.),13.)
    +.89*glint(p-vec2(-100.,518.),10.)+.74*glint(p-vec2(-37.,676.),11.);
  col+=cream*sparkle;
  float vignette=length((p-vec2(-16.,402.))/vec2(860.,654.));
  col*=1.-.43*smoothstep(.51,1.22,vignette);
  col*=1.-.33*smoothstep(822.,1037.,p.y);
  col+=(seed(gl_FragCoord.xy)-.5)*.018;
  pixel=vec4(col,1.);
}`;
