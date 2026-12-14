import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { ease, lerp } from './paper.js';
import { shot, voyage } from './route.js';
const coda={
  seed:731,gain:.64,wet:.31,reverbDuration:2.3,fadeIn:.29,fadeOut:1.25,
  notes:[
    [.16,38,.37],[.46,45,.21],[.81,57,.29],[1.15,61,.23],[1.55,64,.22],[1.91,62,.32],
    [2.4,35,.32],[2.8,42,.23],[3.08,50,.18],[3.29,57,.19],[3.64,62,.2],[4.05,66,.29],
    [4.72,31,.33],[5.06,43,.22],[5.41,50,.23],[5.84,59,.28],[6.27,62,.23],[6.68,69,.21],
    [7.03,33,.37],[7.45,45,.19],[7.84,52,.19],[8.15,64,.28],[8.49,62,.28],[8.92,61,.23],
    [9.32,38,.33],[9.41,45,.26],[9.64,54,.24],[9.67,62,.33],[10.18,57,.18],[10.61,66,.19]
  ].map(([t,midi,vel])=>({t,midi,vel,pan:midi<50?-.18:.11})),
  bells:[{t:4.03,midi:69,vel:.09,pan:-.22,dur:1.6},{t:9.56,midi:74,vel:.13,pan:.24,dur:2.4}]
};
const evening={key:'#b8cdff',ki:1.25,fill:'#9fbffa',fi:.62,sky:'#adc5ff',skyG:'#a07e9a',si:.47,
  dir:[-.92,.6,.46],leak:'#343f78',lamp:1,post:{haze:'#7987af',hazeAmount:.21,tint:[.99,1,1.05],exposure:.68,contrast:1.12,vignette:.135}};
export function film(H){
  const autoLight=!new URLSearchParams(location.search).has("mood");
  const switches=[],lights=[],moves=[],diag=H.flags.DIAG==='key',tall=H.frame.aspect<1;
  H.delay=(x,z)=>Math.max(.08,.654-z*.049+(x+12)*.014);
  H.time=(h,t)=>{h.order=(Math.max(.1,t)-.1)/.09;return h};
  H.place=(opts,t)=>H.time(H.popup(null,null,opts),t);
  H.ignite=(node,start,power=2)=>{
    const mats=new Set();
    node.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[])if(m.emissiveMap)mats.add(m)});
    for(const mat of mats){mat.emissive.set('#ff9d30');mat.emissiveIntensity=0;switches.push({mat,start,power})}
  };
  H.pool=(x,y,z,t,power,reach,move)=>{H.lamp(x,y,z,1,reach);lights.push({t,power,move})};
  H.motion=fn=>moves.push(fn);
  H.cue(.04,()=>H.setOpen(true));
  H.setCameraController((t,dt,ctx)=>{
    const {target,pos}=shot(t,tall);
    ctx.camera.position.set(...pos);ctx.target.set(...target);ctx.camera.lookAt(ctx.target);
    const late=ease(2.3,10.35,t),boat=voyage(t),wide=ease(6.7,9.1,t);
    ctx.post.o.focusBand=(tall ? .44 : .4)+wide*.1;
    ctx.post.o.depthWeight=.637-.123*wide;
    const lookBoat=ease(1.4,3.8,t)*(1-ease(5.9,8.65,t));
    ctx.setFocus(lerp(target[0],boat.x,lookBoat),lerp(target[1],1.6,lookBoat)+wide*.55,lerp(target[2],boat.z,lookBoat)-wide*.38);
    if(autoLight)H.mixMood('day',evening,late);
    ctx.fitShadow(ctx.lights,ctx.target);
    for(const f of moves)f(t,boat);
    if(diag)return;
    for(const {mat,start,power} of switches){
      const k=ease(start,start+.27,t);
      mat.emissiveIntensity=power*k*(1+.23*Math.exp(-((t-start-.3)**2)/.04)+.017*Math.sin(8*t-start*9))
    }
    H.lampLights.forEach((l,i)=>{
      const {t:when,power,move}=lights[i];
      l.color.set('#ff9f40');l.intensity=power*ease(when,when+.4,t);if(move)move(l,t,boat);
    })
  });
  H.setMusicRenderer((duration,sampleRate,from)=>renderScoreOffline(coda,duration,{sampleRate,from}))
}
