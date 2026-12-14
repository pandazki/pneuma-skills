import { lighting } from './lanterns.js';
import { skerries, gulls } from './skerries.js';
import { beacon } from './beacon.js';
import { fleet } from './fleet.js';
import { village } from './village.js';
import { film } from './reel.js';
import { createHarness } from './harness.js';
import { lampCut, lampPrint, rad } from './paper.js';
import { fjord, breaker, crest } from './soundings.js';
const H=createHarness({
  autoOpen:false,roam:true,crossTurn:38,stock:'#fcf8ef',ground:'#478aa4',
  bounds:{x0:-55,x1:56,z0:-57,z1:42},
  view:{dist:55,target:[-6,1,1],pitch:52,fov:27,yaw:10,closer:1.24},
  testView:{dist:16,target:[0,1,1.8]},
  light:{key:'#ffdaa5',keyDir:[-.85,.62,.55],keyIntensity:3.5,fill:'#d5e6fe',fillIntensity:.98,
    sky:'#ffe3c1',ground:'#85b0c3',skyIntensity:.58,leak:'#544963',shadowExtent:37,maxPenumbra:.78},
  lens:{focusBand:.36,ramp:.31,depthWeight:.68,maxBlur:15,haze:'#eecfa8',hazeStart:34,hazeEnd:84,hazeAmount:.16,exposure:.86,
    greenDesat:.07,saturation:1,contrast:1.13,tint:[1.01,1,1],vignette:.06}
});
fjord(H);
function proof(){
  const a=H.popup(lampCut,lampPrint,{x:0,z:2,cross:true,yaw:-27*rad,res:1.6,edge:.046});
  H.glowing(a.group);
  for(const [x,z,s] of [[-2.8,3,.85],[2.6,1,1.03],[-1,6,1.35],[4.3,-1,.72]]) H.popup(crest(3.4,.78),breaker,{x,z,scale:s,edge:.05});
  H.cue(.12,()=>H.setOpen(true))
}
if(H.flags.TEST){
  proof();
}else{
  film(H);
  lighting(H);
  village(H);
  fleet(H);
  beacon(H);
  skerries(H);
  gulls(H);
}
H.start();
