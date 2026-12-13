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
const bearing=t=>Math.round(277+31*sin(t*.087+1)+12*cos(t*.26)+6*sin(t*.75))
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
 const {t,i}=useFarm()
 const [wake,set]=React.useState(true)
 const small=w<330||h<290
 const angle=bearing(t)-270
 const points=seq(24).map(j=>({x:119+j%6*59-Math.floor(j/6)*21,y:142-j%6*9+Math.floor(j/6)*58,j}))
 const p=points[i]
 return frame(<>
 <svg width="100%" height="100%" viewBox="0 0 480 380" preserveAspectRatio="none" style={{position:"absolute",inset:0}}>
 <defs>
  <linearGradient id="sb-sea" x2=".87" y2="1"><stop stopColor="var(--deep)"/><stop offset=".6" stopColor="var(--shelf)"/><stop offset="1" stopColor="var(--deep)"/></linearGradient>
  <pattern id="sb-grid" width="48" height="48" patternUnits="userSpaceOnUse">
   <path d="M48 0H0V48" stroke={ice} opacity=".14" fill="none"/>
   <path d="M0 3V0H3M45 0h3v3M0 45v3h3M45 48h3v-3" stroke={ice} opacity=".38" fill="none"/>
  </pattern>
 </defs>
 <rect width="480" height="380" fill="url(#sb-sea)"/>
 {seq(55).map(k=>{
  const b=k*11-111
  return <path key={k} d={seq(71).map(n=>{
   const x=n*8-40
   return (n?"L":"M")+x+" "+(b-.26*x+24*sin(x*.017+b*.021)+9*sin(x*.036+b*.011)+2*cos(x*.09+b*.05))
  }).join(" ")} stroke="var(--isoline)" opacity={k%5?.23:.41} strokeWidth={k%5?.6:1} fill="none"/>
 })}
 <rect width="480" height="380" fill="url(#sb-grid)"/>
 <g transform={`rotate(${angle} 240 190)`} stroke={ice}>
 {seq(330).map(k=><path key={k} opacity={.08+.18*sin(k*28)**2} strokeWidth=".8" d={`M${(k*137.7)%660-90} ${(k*k*5.215)%610-115}h${3+k%13}`}/>)}
 </g>
 </svg>
 <svg width="100%" height="100%" viewBox={small?"0 30 480 335":"0 0 480 380"} style={{position:"absolute",inset:0}}>
 <defs>
 <linearGradient id="sb-wake"><stop stopColor={ice} stopOpacity=".82"/><stop offset="1" stopColor={ice} stopOpacity="0"/></linearGradient>
 <linearGradient id="sb-focus"><stop stopColor={lime}/><stop offset="1" stopColor={lime} stopOpacity="0"/></linearGradient>
 </defs>
 <path d="M105 123L444 71 369 288 27 341Z" stroke={ice} strokeDasharray="5 5" strokeOpacity=".56" fill="var(--deep)" fillOpacity=".19"/>
 {seq(4).map(k=><path key={k} stroke={ice} opacity=".25" d={`M${119-21*k} ${142+58*k}l295 -45`}/>)}
 {wake&&points.map(({x,y,j})=>j!==19&&<g key={j} transform={`translate(${x} ${y-5}) rotate(${angle}) scale(${unit(t,j).wind/10} 1)`} fill={j===i?"url(#sb-focus)":"url(#sb-wake)"}>
 <path d="M0 -5L95 -19V19L0 5Z" opacity=".24"/>
 <path d="M0 -3L89 -9V9L0 3Z" opacity=".39"/>
 {seq(9).map(n=><path key={n} d={`M0 ${n-4}l${48+(n*19+j*7)%47} ${(n-4)*2.6}L0 ${n-3.25}Z`} opacity=".8"/>)}
 </g>)}
 {points.map(({x,y,j})=>{
 const c=j===i?lime:j===19?amber:white
 return <g key={j} className="target" role="button" tabIndex={0} aria-label={id(j)} aria-pressed={i===j}
  onClick={()=>change({i:j})} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();change({i:j})}}}>
  <title>{id(j)} · {j===19?"Service":unit(t,j).power.toFixed(2)+" MW"}</title>
  <circle cx={x} cy={y-16} r="24" fill="transparent"/>
  <ellipse cx={x} cy={y} rx="9" ry="3" stroke={c} strokeOpacity=".42" fill="var(--deep)"/>
  <ellipse className="halo" cx={x} cy={y} rx="16" ry="6" fill="none" stroke={c} opacity={i===j||j===19?1:0} strokeWidth="1.5"/>
  {rotor(x,y,i===j?1.23:1,j===19?0:j*71+t*17,c)}
  <circle cx={x} cy={y} r="2.6" fill={c}/>
 </g>
 })}
 <g pointerEvents="none" transform={`translate(${p.x} ${p.y+9})`}>
 <rect x="-21" width="42" height="16" rx="3" fill={lime}/>
 <text textAnchor="middle" y="11.8" style={{fill:dark,fontWeight:700,fontSize:11}}>{id(i)}</text>
 </g>
 {!small&&<g transform="translate(41 89)">
 <circle r="20" fill="none" stroke={gray} strokeDasharray="1 4.23"/>
 <path d="M0 -17L-6 9 0 5Z" fill={white}/><path d="M0 -17L6 9 0 5Z" fill={gray}/>
 <text y="-25" textAnchor="middle" style={{fill:white}}>N</text>
 </g>}
 </svg>
 <div className="row apart" style={{position:"relative"}}>
 <span className="cap" style={{color:white}}>Array map</span>
 <button aria-pressed={wake} className={wake?"on":""} onClick={()=>set(!wake)}>
 <svg width="15" height="12" stroke="currentColor"><path d="M0 6h15M1 4l12-3M1 8l12 3"/></svg>Wakes</button>
 </div>
 <div className="row apart mono" style={{position:"relative"}}>
 <span className="row"><span className="dot" style={{color:white}}/>23 online</span>
 <span className="row"><span className="dot" style={{color:amber}}/>1 service</span>
 {!small&&<span style={{marginLeft:"auto"}}>1 km</span>}
 {!small&&<svg width="60" height="8" stroke={soft}><path d="M1 1v5h58V1M30 2v4"/></svg>}
 </div>
 </>,{padding:small?9:"var(--tile-padding)"})
}

export default defineTile({
  label: "Array map",
  description: "Select turbines and inspect downwind wakes",
  minSize: { cols: 3, rows: 3 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
