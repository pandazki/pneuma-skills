import * as T from 'three';

export const sources=[[-8.1,2.32,-5.6],[-8.1,2.32,4.1],[8.1,2.32,-5.6],[8.1,2.32,4.1]];
export const uniform=value=>({value});
export const surfaceVertex=`
 varying vec3 P,N,C;
 varying vec2 st;
 void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  #ifdef USE_INSTANCING_COLOR
   C=instanceColor;
  #else
   C=color;
  #endif
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
   mat3 b=mat3(instanceMatrix);
   n=b*(n/vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])));
  #endif
  P=(modelMatrix*p).xyz;
  N=normalize((vec4(normalMatrix*n,0.)*viewMatrix).xyz);
  st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;

export const noise=`
 float hash21(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 float field(vec2 p){
  vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash21(a),hash21(a+vec2(1,0)),f.x),
             mix(hash21(a+vec2(0,1)),hash21(a+1.),f.x),f.y);
 }
 float sat(float x){return clamp(x,0.,1.);}
`;

// Linear radiance throughout both views. Values above one are kept until
// the lens pass, including in the fragmented reflection of the gate.
const fragment=`
 varying vec3 P,N,C;
 varying vec2 st;
 uniform vec3 dye,flame[4],pilgrim;
 uniform float time,squall,flash,pulse,mirror;
 uniform vec4 firePower;
 uniform sampler2D rock,brocade,oak,moonMap,actorMap,reflection;
 uniform mat4 moonVP,actorVP,mirrorVP,lampVP[6];
 uniform sampler2D lampMap;
 ${noise}
 const vec3 amber=vec3(1.,.357,.077);
 const vec3 ice=vec3(.51,.75,1.);
 const vec3 moon=vec3(.384,.794,-.471);
 float shadeAt(sampler2D map,mat4 vp,vec3 pos,float radius){
  vec3 q=(vp*vec4(pos,1.)).xyz*.5+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.499||q.z<0.||q.z>1.)return 1.;
  vec2 d=vec2(.38,.92)*radius;
  vec4 z=vec4(texture2D(map,q.xy+d).x,texture2D(map,q.xy-d).x,
              texture2D(map,q.xy+vec2(d.y,-d.x)).x,texture2D(map,q.xy+vec2(-d.y,d.x)).x);
  return dot(smoothstep(vec4(q.z-.00052),vec4(q.z-.00012),z),vec4(.25));
 }
 float occlusion(int j,vec3 pos){
  vec4 q=lampVP[j]*vec4(pos,1.);
  if(q.w<.25)return 1.;
  vec3 p=.5+.5*q.xyz/q.w;
  float edge=max(abs(p.x-.5),abs(p.y-.5));
  if(edge>.49||p.z<0.||p.z>1.)return 1.;
  vec2 tc=(p.xy+vec2(float(j%3),float(j/3)))/vec2(3.,2.);
  vec2 du=vec2(.69/1536.,.69/1024.);
  vec2 dv=vec2(-du.x,du.y);
  vec4 depths=vec4(texture2D(lampMap,tc+du).x,texture2D(lampMap,tc-du).x,
                   texture2D(lampMap,tc+dv).x,texture2D(lampMap,tc-dv).x);
  float shade=dot(smoothstep(vec4(p.z-.0049),vec4(p.z-.001),depths),vec4(.25));
  return mix(.29+.71*shade,1.,smoothstep(.374,.49,edge));
 }
 float intensity(vec3 delta,vec3 n,float strength){
  float d=dot(delta,delta);
  float f=sat(dot(n,delta)*inversesqrt(.01+d)*.87+.13);
  return strength*f*(1.-smoothstep(9.,64.,d))/(.55+d);
 }
 vec3 metalLight(vec3 R,vec3 V,vec3 n,float rough){
  float sky=smoothstep(-.1,.62,R.y);
  float rim=pow(1.-sat(dot(n,V)),3.);
  float slit=exp(-abs(R.y-.38)*15.);
  float streak=pow(sat(dot(R,normalize(vec3(.67,.37,-.7)))),16.);
  vec3 env=ice*(.025+sky*.38+slit*.52+2.8*streak+.84*rim)*(1.+flash);
  env+=amber*pow(sat(dot(R,normalize(vec3(-.82,.32,-.4)))),10.)*.92;
  return env*(1.-rough*.44);
 }
 #ifdef PAVING
 // Sparse, phase-offset rings disturb the mirror normal, never a decal.
 vec2 rings(vec2 p){
  vec2 cell=floor(p),q=fract(p)-.5;
  float key=hash21(cell);
  q+=vec2(key-.5,hash21(cell-8.)-.5)*.37;
  float life=fract(time*1.27+key*17.);
  float r=length(q)-life*.32;
  return q*(sin(r*112.)*exp(-abs(r)*39.)*(1.-life)*step(key,.23+.34*squall));
 }
 float glint(vec3 light,vec2 eye,vec2 rip,float width,float extent){
  vec2 to=P.xz-light.xz+rip;
  vec2 side=vec2(eye.y,-eye.x);
  vec2 d=vec2(dot(to,side)/width,(dot(to,eye)-light.y)/extent);
  return exp(-dot(d,d));
 }
 vec3 pavement(vec3 diffuse,vec3 v,float grain,float ao,float light){
  vec2 p=P.xz;
  float low=field(p*.69)+.39*field(p*2.57);
  float pool=smoothstep(.67,.84,low+(grain-.5)*.37+.27*(.89-C.g));
  float wet=sat(.14+.56*pool+.48*grain+.31*(low-.7));
  vec2 chip=vec2(field(p*10.1),field(p*11.3+7.3))-.5;
  vec2 fine=vec2(field(p*35.2),field(p*42.7+2.4))-.5;
  vec2 slope=vec2(C.r-C.g,C.b-C.g);
  vec2 ripple=rings(p*1.14);
  vec2 disturb=(chip*.65+fine*.67+slope*1.5)*mix(1.,.36,pool)+ripple*2.6;
  vec4 projected=mirrorVP*vec4(P.x,.038,P.z,1.);
  vec2 uv=.5+.5*projected.xy/max(projected.w,.0001);
  vec2 px=1./vec2(textureSize(reflection,0));
  vec2 offs=disturb*px*vec2(21.,59.);
  vec2 du=px*(1.+(1.-pool)*4.);
  vec2 tc=uv+offs;
  vec3 reflected=texture2D(reflection,tc).rgb*.52;
  reflected+=.16*(texture2D(reflection,tc+du).rgb+texture2D(reflection,tc-du).rgb+
                texture2D(reflection,tc+vec2(-du.x,du.y*.34)).rgb);
  float shatter=sat(.42+fine.x*.83+chip.y*.77+(grain-.5)*1.32);
  vec3 sight=isOrthographic?v:normalize(cameraPosition-P);
  vec2 eye=sight.xz/max(.0001,length(sight.xz));
  float ratio=length(sight.xz)/max(.12,sight.y);
  vec2 crackle=disturb*.93+fine*.12;
  float glitter=0.;
  for(int j=0;j<4;j++){
   vec3 fire=flame[j];
   fire.y*=ratio;
   glitter+=firePower[j]*(.8*glint(fire,eye,crackle,.28,2.75)+.105*glint(fire,eye,crackle,.81,3.3));
  }
  glitter+=pulse*(.67*glint(vec3(0.,ratio*2.5,-8.3),eye,crackle,.4,4.9)
                 +.15*glint(vec3(0.,ratio*2.,-8.),eye,crackle,1.34,4.1));
  float openSky=smoothstep(.04,.14,reflected.b-reflected.r);
  float skyBreak=field(p*.21+17.);
  // Leave small bright fragments of reflected sky in the low spots.
  float patchiness=smoothstep(.28,.76,shatter*.58+pool*.22+skyBreak*.2);
  vec3 cold=ice*(.022+.15*openSky*patchiness+.08*smoothstep(.48,.85,skyBreak))*
     (.62+.38*light+flash*1.5);
  float fres=.18+.68*pow(sat(1.-sight.y),3.);
  float strength=wet*(.16+.48*pool+shatter*.53)*(.72+fres);
  strength*=mix(1.,.36+.43*patchiness,openSky);
  vec3 result=diffuse*(1.-wet*.43)+
      (min(reflected,vec3(3.7))*strength*.73+cold*wet*(.2+shatter*shatter)
       +vec3(1.,.398,.092)*glitter*(.08+1.63*shatter*shatter)*wet)*ao;
  return result;
 }
 #endif

 void main(){
  if(mirror>.5&&P.y<.04)discard;
  #ifdef EMIT
   gl_FragColor=vec4(dye*C*pulse,1.);return;
  #endif
  vec3 v=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
  vec3 n=normalize(N);
  if(!gl_FrontFacing)n=-n;
  vec2 coords=vec2(P.x+.67*P.z,P.y+.71*P.z-.24*P.x);
  #ifdef PAVING
   coords=P.xz;
  #endif
  vec2 g=coords*.354;
  float grit=texture2D(rock,g).r;
  float scale=texture2D(rock,coords*.119).r;
  float vein=texture2D(rock,coords*1.14).r;
  float grain=sat((grit-.19)*3.+(vein-.23)*2.4+.35);
  vec2 grad=vec2(texture2D(rock,g+vec2(.005,0)).r,texture2D(rock,g+vec2(0,.005)).r)-grit;
  vec3 shift=vec3(grad,grad.x*.67+grad.y*.71);
  float soiling=clamp(.98+(scale-.247)*3.6+(grit-.25)*3.3+(vein-.26)*2.4,.37,1.76);
  vec3 albedo=dye*C*soiling;
  float metal=.0;
  float rough=.83;
  vec3 self=vec3(0.);
  #ifdef ROCK
   n=normalize(n+1.63*shift);
   albedo*=mix(vec3(.61,.65,.68),vec3(1.),smoothstep(.08,1.32,P.y+scale-.27));
   albedo*=.82+field(coords*.61)*.34;
   rough=.59+.29*grain;
  #endif
  #ifdef STEEL
   metal=.94; rough=.24+.39*grain;
   albedo=dye*C*(.64+.44*soiling);
   n=normalize(n+shift*.43);
  #endif
  #ifdef DOOR
   vec3 pat=texture2D(oak,st).rgb;
   vec2 relief=vec2(texture2D(oak,st+vec2(.003,0.)).r,texture2D(oak,st+vec2(0.,.002)).r)-pat.r;
   n=normalize(n-vec3(relief*2.9,0.)+.69*shift);
   albedo=pow(pat,vec3(1.63))*vec3(.71,.59,.48)*soiling;
   self=amber*(.025+.14*pat.r*pat.r+.23*exp(-abs(P.x)*4.)+.5*exp(-abs(P.y-1.62)*4.))*pulse;
   metal=.29;
  #endif
  #ifdef SILK
   vec3 fabric=texture2D(brocade,st).rgb;
   float hem=min(st.x,1.-st.x);
   float border=1.-smoothstep(.002,.006,min(abs(hem-.049),abs(hem-.066)));
   float embroidery=smoothstep(.23,.42,fabric.g);
   vec2 q=vec2(abs(st.x-.5),st.y-.65);
   float bar=min(max(q.x-.034,abs(q.y+.042)-.208),max(q.x-.30,abs(q.y)-.017));
   bar=min(bar,max(abs(q.x-.268)-.016,abs(q.y)-.05));
   bar=min(bar,max(abs(q.x-.115)-.012,abs(q.y+.139)-.038));
   float crest=max(embroidery,1.-smoothstep(-.002,.005,bar));
   float thread=1.+.12*sin(st.x*739.+st.y*291.);
   float gold=sat(crest*.94+border*.58)*(1.-smoothstep(.62,.96,grain)*.64);
   albedo=mix(vec3(.18,.009,.014)*(.58+fabric.r*1.17),vec3(.85,.56,.28)*thread,gold);
   albedo*=.53+.49*soiling;
   albedo*=.57+.43*smoothstep(.0,.32,st.y);
   n=normalize(n+shift*.48);
   self=vec3(.012,.0007,.0014)+vec3(.068,.036,.013)*gold;
   metal=.12*gold;
  #endif
  #ifdef PAVING
   albedo=dye*(.8*C.g+.2)*soiling;
   n=normalize(n+vec3(grad.x,0.,grad.y)*1.15);
  #endif
  float direct=shadeAt(moonMap,moonVP,P+N*.027,.00039);
  float actorShade=shadeAt(actorMap,actorVP,P+N*.005,.0016);
  float h=sat(.43+.55*n.y);
  vec3 ambient=mix(vec3(.033,.030,.029),vec3(.135,.183,.247),h);
  ambient+=vec3(.023,.031,.045)*sat(dot(n,vec3(-.78,.3,.53)));
  ambient*=.72+.28*direct;
  vec3 key=ice*(.39+.71*flash)*sat(dot(n,moon))*direct;
  vec3 R=reflect(-v,n);
  vec3 spec=ice*pow(sat(dot(R,moon)),mix(52.,15.,rough))*(.18+.75*metal)*direct;
  vec3 fire=vec3(0.);
  for(int j=0;j<4;j++){
   vec3 d=flame[j]-P;
   float bright=firePower[j];
   float f=intensity(d,n,9.1*bright);
   if(f>.008)f*=occlusion(j,P+n*.029);
   fire+=amber*f;
   spec+=amber*pow(sat(dot(normalize(d),R)),mix(53.,18.,rough))*(.31+metal)*f;
  }
  // Amber light grazing the jambs, escaping below the doors and glancing
  // back up from the threshold. Small pools for the paired votive stands.
  vec3 sill=vec3(0.,1.96,-7.97)-P;
  vec3 seal=vec3(0.,5.52,-7.9)-P;
  float gate=intensity(sill,n,10.4)*occlusion(4,P+n*.028)
            +intensity(seal,n,5.7)*occlusion(5,P+n*.027)
            +intensity(vec3(0.,2.72,-5.81)-P,n,3.4);
  gate+=intensity(vec3(sign(P.x)*3.51,1.83,-5.85)-P,n,2.6);
  // Light returning from the inner stone picks out the rolls at the crown.
  gate+=intensity(vec3(0.,7.41,-6.224)-P,n,1.52);
  fire+=amber*gate*pulse;
  spec+=amber*(.5+metal)*gate*pow(sat(dot(normalize(sill),R)),24.);
  vec3 colorOut=albedo*(ambient*(1.+flash*.4)+key+fire)*(.99-.48*metal);
  colorOut+=spec*(.1+.49*metal+.22*(1.-grain));
  if(metal>0.)colorOut+=metal*albedo*metalLight(R,v,n,rough)*(.64+.36*direct);
  colorOut+=self;
  #ifdef PAVING
   float contact=1.-.78*exp(-dot(P.xz-pilgrim.xz,P.xz-pilgrim.xz)*4.6);
   float edge=1.-.55*smoothstep(8.2,10.6,abs(P.x))-.28*smoothstep(11.,13.,P.z);
   // The bevel drains before the crown of a flagstone. A chipped lip
   // can catch the moon, but the joints must break the reflected image.
   float crown=.43+.57*smoothstep(.68,.99,N.y);
   vec3 lip=colorOut*(.41+.36*grain)+spec*.17;
   colorOut=mix(lip,pavement(colorOut,v,grain,contact,direct),crown);
   colorOut*=contact*max(.35,edge)*(.46+.54*actorShade);
  #else
   colorOut*=.72+.28*actorShade;
  #endif
  gl_FragColor=vec4(max(colorOut,vec3(0.)),1.);
 }
`;

export async function palette(){
 const loader=new T.TextureLoader();
 const [rock,brocade,oak,sky]=await Promise.all(['slate','heraldic-cloth','sanctuary-door','storm-sky'].map(n=>loader.loadAsync('./textures/'+n+'.png')));
 for(const t of [rock,brocade,oak,sky])t.anisotropy=4;
 rock.wrapS=rock.wrapT=T.RepeatWrapping;
 const u={rock:uniform(rock),brocade:uniform(brocade),oak:uniform(oak),sky:uniform(sky),
  time:uniform(0),squall:uniform(0),flash:uniform(0),mirror:uniform(0),pulse:uniform(1),
  flame:uniform(sources.map(p=>new T.Vector3(...p))),firePower:uniform(new T.Vector4()),
  pilgrim:uniform(new T.Vector3()),moonMap:uniform(null),actorMap:uniform(null),reflection:uniform(null),
  lampMap:uniform(null),lampVP:uniform(Array.from({length:6},()=>new T.Matrix4())),
  moonVP:uniform(new T.Matrix4()),actorVP:uniform(new T.Matrix4()),mirrorVP:uniform(new T.Matrix4())};
 function material(name,dye,double=false){
  const m=new T.ShaderMaterial({vertexShader:surfaceVertex,fragmentShader:fragment,
   vertexColors:true,uniforms:{...u,dye:uniform(new T.Color().fromArray(dye))},
   defines:{[name]:1},side:double?T.DoubleSide:T.FrontSide});
  m.name=name;
  m.userData.shadow=name!=='EMIT'&&name!=='PAVING';
  return m;
 }
 const m={stone:material('ROCK',[.248,.206,.175]),chalk:material('ROCK',[.345,.294,.24]),
  dark:material('ROCK',[.102,.09,.084]),grout:material('PLAIN',[.033,.029,.026]),
  floor:material('PAVING',[.063,.076,.088]),door:material('DOOR',[1,1,1],true),
  iron:material('STEEL',[.105,.086,.073]),gold:material('STEEL',[.56,.286,.084]),
  steel:material('STEEL',[.244,.269,.299]),rim:material('STEEL',[.53,.556,.55]),
  hide:material('PLAIN',[.071,.039,.028]),coal:material('PLAIN',[.014,.011,.01]),
  cloth:material('SILK',[1,1,1],true),rush:material('PLAIN',[.38,.248,.131],true),
  wax:material('PLAIN',[.68,.5,.312]),light:material('EMIT',[4.7,1.43,.215]),
  inlay:material('EMIT',[1.79,.648,.112]),ember:material('EMIT',[2.6,.39,.026])};
 // One shader and one instance list for all tints of the same finish.
 for(const family of [[m.stone,m.chalk,m.dark],[m.steel,m.rim,m.gold,m.iron],
                      [m.hide,m.coal,m.wax,m.grout],[m.light,m.inlay,m.ember]]){
  const [base,...variants]=family;
  const root=base.uniforms.dye.value.toArray();
  for(const variant of variants){
   variant.family=base;
   variant.tint=variant.uniforms.dye.value.toArray().map((c,i)=>c/root[i]);
  }
 }
 return {m,u};
}
