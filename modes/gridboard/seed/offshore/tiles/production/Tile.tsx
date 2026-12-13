import { defineTile } from "gridboard";

// Each tile runs independently. A single in-memory clock serves all mounts.
const lime="var(--accent)", white="var(--text-primary)", gray="var(--text-muted)", soft="var(--text-secondary)", line="var(--tile-border)", amber="var(--warning)", ice="var(--mist)", dark="var(--tile-bg)"
const seq=n=>Array.from({length:n},(_,i)=>i)
const pad=n=>String(n).padStart(2,"0")
const clock=t=>pad(Math.floor(t/4))+":"+pad(t%4*15)
const id=i=>"T-"+pad(i+1)
const {sin,cos,PI}=Math
const rad=PI/180
const speed=t=>10.3+1.34*sin(t*.161-1)+.82*cos(t*.307)+.41*sin(t*.7)+.23*sin(t*1.91)
function unit(t,i){
  const wind=speed(t)+.33*sin(i*3.6+t*.22)-.12*(i%6)
  const power=i===19?0:Math.min(12,12*(wind**3-27)/(12**3-27))
  return {wind,power,rpm:power?Math.min(10.6,wind*.87):0}
}
const total=t=>seq(24).reduce((v,i)=>v+unit(t,i).power,0)
const forecast=t=>(total(t-2)+total(t-1)+total(t)+total(t+1)+total(t+2))/5+9*cos(t*.18)
const bus=window.__skerryBankV1 ||= {state:{t:84,i:8,play:false},listeners:new Set(),timer:null}
function change(patch){
  bus.state={...bus.state,...patch}
  bus.listeners.forEach(fn=>fn(bus.state))
  if(bus.state.play && !bus.timer) bus.timer=setInterval(()=>{
    const t=bus.state.t
    change({t:t>=96?1:t+1})
  },1500)
  if(!bus.state.play && bus.timer){clearInterval(bus.timer); bus.timer=null}
}
function useFarm(){
  const [state,set]=React.useState(bus.state)
  React.useEffect(()=>{
    bus.listeners.add(set)
    set(bus.state)
    return ()=>{bus.listeners.delete(set);if(!bus.listeners.size) change({play:false})}
  },[])
  return state
}
function frame(content,style={}){
 return <div className="sb" style={style} onPointerDown={e=>{if(e.target.closest("button,[role=button],[role=slider]")) e.stopPropagation()}}>
   {content}
 </div>
}
function Panel({width:w,height:h}){
 const {t}=useFarm()
 const [range,set]=React.useState(96)
 const [compare,toggle]=React.useState(true)
 const start=Math.max(0,Math.min(96-range,t-Math.floor(range*.75)))
 const small=h<175||w<300
 const x=n=>36+390*(n-start)/range,y=v=>153-v*.46
 const samples=seq(range+1).map(n=>start+n)
 const curve=fn=>samples.map(n=>x(n)+","+y(fn(n))).join(" ")
 const select=e=>{
  const rect=e.currentTarget.getBoundingClientRect()
  const n=Math.round(((e.clientX-rect.left)*440/rect.width-36)/390*range)
  change({t:start+Math.max(0,Math.min(range,n)),play:false})
 }
 return frame(<>
 <div className="row apart"><span className="cap">Production</span>
 <div className="row">{[24,48,96].map(r=><button key={r} className={range===r?"on":""} aria-pressed={range===r} onClick={()=>set(r)}>{r/4}h</button>)}</div>
 </div>
 {!small&&<div className="row mono" style={{marginTop:10}}>
 <svg width="18" height="6" stroke={lime} strokeWidth="2"><path d="M0 3h18"/></svg>Output
 <button style={{border:0,opacity:compare?1:.55}} aria-pressed={compare} onClick={()=>toggle(!compare)}>
 <svg width="18" height="6" stroke={ice} strokeDasharray="4 2" strokeWidth="2"><path d="M0 3h18"/></svg>Forecast</button>
 <span style={{marginLeft:"auto",color:lime}}>{clock(t)}　{total(t).toFixed(1)} MW</span>
 </div>}
 <svg style={{flex:1,minHeight:0,width:"100%",cursor:"crosshair",touchAction:"none"}} viewBox="0 0 440 180" preserveAspectRatio="none"
 tabIndex={0} role="slider" aria-label="Simulation time" aria-valuenow={t} aria-valuetext={clock(t)} aria-valuemin={0} aria-valuemax={96}
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);select(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))select(e)}}
 onKeyDown={e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();change({t:Math.max(0,Math.min(96,t+(e.key==="ArrowLeft"?-1:1))),play:false})}}}>
 <defs>
 <linearGradient id="sb-area" x2="0" y2="1"><stop stopColor={lime} stopOpacity=".28"/><stop offset="1" stopColor={lime} stopOpacity=".015"/></linearGradient>
 <clipPath id="sb-until"><rect width={x(t)} height="160"/></clipPath>
 </defs>
 {[0,72,144,216,288].map(v=><g key={v}><text x="25" y={y(v)+3} textAnchor="end">{v}</text>
 <path d={`M36 ${y(v)}H426`} stroke={line}/></g>)}
 {seq(7).map(k=>{
 const n=start+k*range/6
 return <g key={k}><path d={`M${x(n)} 20V153`} stroke={line} strokeDasharray="2 4"/><text x={x(n)} y="173" textAnchor="middle">{n===96?"24:00":clock(n)}</text></g>
 })}
 <polygon points={"36,153 "+curve(total)+" 426,153"} fill="url(#sb-area)" clipPath="url(#sb-until)"/>
 {compare&&<polyline points={curve(forecast)} stroke={ice} strokeDasharray="5 4" strokeWidth="1.5" fill="none"/>}
 <polyline points={curve(total)} clipPath="url(#sb-until)" stroke={lime} strokeWidth="2.3" strokeLinejoin="round" fill="none"/>
 <path d={`M${x(t)} 13V153`} stroke={lime} strokeOpacity=".62"/>
 <circle cx={x(t)} cy={y(total(t))} r="8" fill={lime} opacity=".2"/>
 <circle cx={x(t)} cy={y(total(t))} r="4.5" fill={lime} stroke={dark} strokeWidth="2"/>
 </svg>
 {!small&&h>250&&<div className="row apart mono muted hair" style={{marginTop:9}}>
 <span>Peak to date　<span style={{color:white}}>{Math.max(...seq(t+1).map(total)).toFixed(1)} MW</span></span>
 <span>Drag to inspect</span></div>}
 </>)
}

export default defineTile({
  label: "Production",
  description: "Scrub simulated generation against forecast",
  minSize: { cols: 4, rows: 2 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
