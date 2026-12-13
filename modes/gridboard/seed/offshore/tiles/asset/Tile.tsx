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
function arrow(next){
 return <svg width="10" height="12" viewBox="0 0 10 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={next?"M3 2l4 4-4 4":"M7 2L3 6l4 4"}/></svg>
}
function rotor(x,y,s,a,color,detail=false){
 return <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
  <path d="M-1.4 0L-.55 -22H.6L1.45 0Z"/>
  <path d="M.15 0L.2 -22H.6L1.45 0Z" fill="var(--steel)"/>
  {detail&&<g>
   <path d="M-1.5 1v-5h3v5Z" fill={lime}/>
   <path d="M-3 -4h6M-3 -5.3v1.3m6-1.3v1.3M-3 -5.3h6" stroke={soft} strokeWidth=".22"/>
   <path d="M-9 1h18M-6 2h4m2 0h6M-4 3h6" stroke={gray} strokeWidth=".3"/>
  </g>}
  <rect x="-1.8" y="-23.2" width="4.3" height="1.9" rx=".6"/>
  <g transform={`translate(-1 -22) rotate(${a})`}>
   {[0,120,240].map(d=><path key={d} transform={`rotate(${d})`} d="M-.4 0L-1 -4Q-.8 -8 .45 -17Q1 -15 .6 -6L.4 0Z"/>)}
   <circle r="1.65"/><circle r=".65" fill="var(--deep)"/>
  </g>
 </g>
}
function Panel({width:w,height:h}){
 const {t,i}=useFarm(), u=unit(t,i)
 const small=w<210||h<140, service=i===19
 return frame(<>
 {!small&&<svg style={{position:"absolute",right:2,bottom:0,width:"47%",height:"80%"}} viewBox="0 0 120 145">
 <circle cx="60" cy="64" r="52" stroke="var(--edge)" strokeDasharray="2 3" fill="none"/>
 <path d="M2 64H118M60 4V135" stroke={line}/>
 {rotor(63,130,3,service?0:18+i*13+t*20,service?amber:white,true)}
 </svg>}
 <div className="row apart" style={{position:"relative"}}>
 <div className="row"><span className="cap">Turbine</span><strong className="mono" style={{color:lime,fontSize:15}}>{id(i)}</strong></div>
 {!small&&<div className="row">{[-1,1].map(n=><button key={n} title={n>0?"Next turbine":"Previous turbine"} onClick={()=>change({i:(i+n+24)%24})}>{arrow(n>0)}</button>)}</div>}
 </div>
 <div className="mono row" style={{color:service?amber:soft}}><span className="dot" style={{color:service?amber:lime}}/>{service?"Service":"Generating"}</div>
 <div className="number" style={{fontSize:small?24:32}}>{u.power.toFixed(2)}<span className="unit">MW</span></div>
 {!small&&<div className="mono" style={{lineHeight:1.65}}>{u.rpm.toFixed(1)} rpm<br/>{u.wind.toFixed(1)} m/s</div>}
 {h>225&&w>240&&<div className="mono muted">12 MW rated</div>}
 </>)
}

export default defineTile({
  label: "Turbine",
  description: "Selected turbine operating state and rotor speed",
  minSize: { cols: 2, rows: 1 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
