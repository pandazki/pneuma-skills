import { defineTile } from "gridboard";

const lime = "var(--accent)", snow = "var(--text-primary)", mist = "var(--text-secondary)"
const muted = "var(--text-muted)", amber = "var(--warning)", ink = "var(--deep)"
const ice = "var(--ice)", water = "var(--water)", edge = "var(--edge)"
const seq = n => Array.from({ length:n }, (_,j) => j)
const pad = n => String(n).padStart(2,"0")
const tag = i => "T-" + pad(i+1)
const rad = Math.PI / 180
const {sin,cos} = Math

// The viewer evaluates each tile in isolation. First mount owns the replay clock.
const bank = window.__skerryReplay ||= {
  now: { t:84, i:8, play:false }, watchers:new Set(), timer:null
}
function update(patch) {
  bank.now = {...bank.now,...patch}
  if (bank.now.play && bank.timer === null) {
    bank.timer = setInterval(() => update({t:bank.now.t >= 96 ? 1 : bank.now.t+1}), 1500)
  } else if (!bank.now.play && bank.timer !== null) {
    clearInterval(bank.timer)
    bank.timer = null
  }
  bank.watchers.forEach(set => set(bank.now))
}
function useReplay() {
  const [state,set] = React.useState(bank.now)
  React.useEffect(() => {
    bank.watchers.add(set)
    set(bank.now)
    return () => {
      bank.watchers.delete(set)
      if (!bank.watchers.size) update({play:false})
    }
  },[])
  return state
}
function panel(children, classes="") {
  return <div className={"sb "+classes} onPointerDown={e => {
    if (e.target.closest("button,[role=button],[role=slider]")) e.stopPropagation()
  }}>{children}</div>
}

// Quarter-hour samples on a repeating simulated day, with sub-hour gusts.
const breeze = [8.2,9.4,9.2,10.8,10.1,9.9,11.7,12.25,10.5,8.8,8.1,9.3,9,10.4,10,11.4,12.15,11.3,10.9,9.3,9.9,11.2,11.8,10.5,8.2]
const heading = [244,206,196,238,223,248,263,282,301,328,348,325,316,292,276,254,272,302,319,308,281,294,285,264,244]
function sample(keys,t) {
  const n = ((t%96)+96)%96 / 4, j = Math.floor(n)
  return keys[j]+(keys[j+1]-keys[j])*(n-j)
}
function speed(t) {
  const f = Math.sin(t*Math.PI/4)
  return sample(breeze,t) + f*(.39*sin(23*t*Math.PI/48)+.26*cos(11*t*Math.PI/48)+.11)
}
function bearing(t) {
  return Math.round(sample(heading,t) + 10*sin(t*Math.PI/4)*cos(7*t*Math.PI/48))
}

// Project the other rotors onto the incoming flow. Wakes widen and decay
// with distance. The stopped turbine contributes no deficit.
function unit(t,i) {
  const a = (bearing(t)-270)*rad, u = cos(a), v = sin(a)
  let deficit = 0
  for (let j=0; j<24; j++) {
    if (j===19 || j===i) continue
    const c=i%6-j%6, r=Math.floor(i/6)-Math.floor(j/6)
    const x=c*60-r*18, y=r*72-c*11, along=x*u+y*v
    if (along<=0) continue
    const offset = (y*u-x*v)/(7+along*.09)
    if (Math.abs(offset)<1)
      deficit = Math.max(deficit, .94*(1-offset*offset)**2/(1+along/190))
  }
  const wind = speed(t) + .23*sin(3.7*i+t*Math.PI/16) - deficit
  const power = i===19 ? 0 : Math.min(12, 12*(wind**3-27)/(12**3-27))
  return {wind, power, deficit, rpm:power ? Math.min(10.6,wind*.87) : 0}
}

function stepArrow(n) {
  return <svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
    <path d={n<0?"M8 3L4 7l4 4":"M4 3l4 4-4 4"}/>
  </svg>
}

function drawing(i,u,play) {
  const service=i===19, paint=service?amber:lime
  const steel="var(--steel)", dark="var(--gunmetal)"
  const angle=service?0:i===14?-21:i===15?18:(i*43+16)%120
  return <svg viewBox="0 0 150 166" width="100%" height="100%" aria-hidden="true">
    <defs>
      <linearGradient id="sb-tower">
        <stop stopColor={mist}/><stop offset=".23" stopColor={snow}/><stop offset=".48" stopColor={mist}/>
        <stop offset=".6" stopColor={muted}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
      <linearGradient id="sb-airfoil">
        <stop stopColor={mist}/><stop offset=".55" stopColor={snow}/><stop offset="1" stopColor={ice}/>
      </linearGradient>
      <linearGradient id="sb-stage">
        <stop stopColor={paint}/><stop offset=".29" stopColor={service?amber:"var(--pale)"}/>
        <stop offset=".52" stopColor={paint}/><stop offset="1" stopColor={service?"var(--ochre)":"var(--deep-lime)"}/>
      </linearGradient>
      <radialGradient id="sb-turn">
        <stop stopColor={water} stopOpacity=".26"/><stop offset=".75" stopColor={water} stopOpacity=".07"/><stop offset="1" stopColor={water} stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g transform="translate(72 69)">
      <circle r="69" fill="url(#sb-turn)"/>
      {[32,58,64].map(r=><circle key={r} r={r} fill="none" stroke={r===58?steel:edge} strokeWidth=".7"
        strokeDasharray={r===32?"2 4":r===58?"2 2":"none"}/>)}
      {seq(60).map(n=><path key={n} d={n%5?"M0-64v2":"M0-65v6"} stroke={n%5?dark:muted} strokeWidth={n%5?.8:1.15} transform={`rotate(${n*6})`}/>)}
      <path d="M-71 0H73M0-68V76M-45-45L45 45M45-45L-45 45" stroke={steel} strokeDasharray="6 4 1 4" opacity=".55" strokeWidth=".7"/>
      <path d="M-59-25A64 64 0 0 1-24-59M59 25A64 64 0 0 1 24 59" fill="none" stroke={paint} strokeWidth="1.4" opacity=".85"/>
    </g>
    {seq(25).map(n=>
      <path key={n} d={`M${16+n*n*5.34%108} ${142+n*n*.73%21}h${4+n%6*2.3}`} stroke={n%4?steel:ice} opacity={.21+n%4*.1} strokeWidth=".8"/>)}
    <path d="M6 146H142M22 150H98M60 155H118" stroke={dark} strokeWidth=".6"/>
    <path d="M76 70L73.3 138H84.8L82 70Z" fill="url(#sb-tower)" stroke={ink} strokeWidth=".6"/>
    <path d="M76 71L82 71 82.5 82 76 78Z" fill={dark} opacity=".58"/>
    <path d="M75 102Q79 104 83.4 102M74.3 122Q79 124 84 122" stroke={steel} strokeWidth=".5" fill="none"/>
    <path d="M73 131H85V150Q79 152 73 150Z" fill="url(#sb-stage)"/>
    <path d="M70 142V129H88V142M69 135H89M69 137H89M73 139H85M71 142H86" stroke={mist} fill="none" strokeWidth=".8"/>
    <path d="M72 136H87V138H72ZM82 138h1v13h-1Z" fill={dark}/>
    {seq(5).map(j=><path key={j} d={`M84 ${137+j*2.4}h3`} stroke={paint} strokeWidth=".85"/>)}
    <path d="M87 136V151M84 136V151" stroke={paint} strokeWidth=".85"/>
    <path d="M58 151h18m7 0h10m-26 2h22m-9 3h-9" stroke={ice} opacity=".78"/>
    <path d="M79 64v-5h7v5M84 60v-3" stroke={mist} fill="none" strokeWidth=".85"/>
    <circle cx="84" cy="57" r="1.1" fill={paint}/>
    <path d="M72 65L85 63 91 65 90 72 75 74 71 71Z" fill={snow} stroke={ink} strokeWidth=".65"/>
    <path d="M78 68L91 65 90 72 77 74Z" fill={muted}/>
    <path d="M84 68l5-1M84 70l5-1" stroke={dark}/>
    <g transform={`translate(72 69) scale(.94 1) rotate(${angle})`}>
      <g className={service?"":"rotor"} style={{animationDuration:(u.rpm?60/u.rpm:0)+"s",animationPlayState:play?"running":"paused"}}>
        {[0,120,240].map(a=><g key={a} transform={`rotate(${a})`}>
          <path d="M-1.65-2L-1.9-7Q-4.7-11-3.5-17C-2-28 .8-46 1.2-58.5Q2.9-58.6 2.7-46C2.6-32 2-15 1.4-3Z"
            fill="url(#sb-airfoil)" stroke={ink} strokeWidth="1.2" style={{paintOrder:"stroke fill"}}/>
          <path d="M-1.9-7Q-4.7-11-3.5-17C-2-28 .8-46 1.2-58.5L-.9-13Z" fill={muted} opacity=".85"/>
          <path d="M.65-49L2.74-49V-46H.25ZM1.05-56L2.47-56 2.65-52H.85Z" fill={paint}/>
          <path d="M-2-6H1.6" stroke={steel} strokeWidth="1.1"/>
        </g>)}
      </g>
      <circle r="5" fill={dark} stroke={snow} strokeWidth=".85"/>
      <circle cx="-.85" cy="-.5" r="3.8" fill={snow}/>
      <circle r="1.65" fill={muted}/>
    </g>
  </svg>
}
function Panel({width:w,height:h}) {
  const {i,t,play}=useReplay(), u=unit(t,i)
  const service=i===19, small=h<126, narrow=w<220, tall=!small&&h>225
  const controls=<div className="group">
    {[-1,1].map(n=>{
      const name=(n<0?"Previous":"Next")+" turbine"
      return <button key={n} style={{width:25,height:25,padding:0}} title={name} aria-label={name} onClick={()=>update({i:(i+n+24)%24})}>{stepArrow(n)}</button>
    })}
  </div>
  return panel(<>
    {!small&&!narrow&&<div className="turbine-plate" style={{width:w>264?"50%":"42%"}}>{drawing(i,u,play)}</div>}
    <div className="row" style={{gap:w>=260?13:7}}>
      <span className="mono" style={{fontSize:small?15:w>=260?21:17,fontWeight:600,color:service?amber:lime}}>{tag(i)}</span>
      {controls}
    </div>
    {narrow&&tall&&<div className="stretch" style={{marginBlock:6}}>{drawing(i,u,play)}</div>}
    {!small&&<div className="row" style={{color:mist,fontSize:12}}>
      <span className="dot" style={{color:service?amber:lime}}/>{service?"Service stop":"Generating"}
    </div>}
    <div className="num" style={{fontSize:small?21:w<260?28:Math.min(w*.116,h*.22,48)}}>
      {u.power.toFixed(2)}<span className="unit">MW</span>
    </div>
    {!small&&<div className="mono" style={{display:"grid",gridTemplateColumns:narrow?"1fr 1fr":"1fr",gap:5}}>
      <div className="row" title="Rotor speed">
        <svg width="15" height="15" viewBox="0 0 16 16" stroke={muted} fill="none" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M2 8a6 6 0 0 1 11.5-2M14 8A6 6 0 0 1 2.5 10M10 6h3.5V2M6 10H2.5v4"/><circle cx="8" cy="8" r="1"/>
        </svg>{u.rpm.toFixed(1)} rpm
      </div>
      <div className="row" title="Wind at hub height">
        <svg width="15" height="14" viewBox="0 0 16 14" fill="none" stroke={muted} strokeWidth="1.35" strokeLinecap="round">
          <path d="M2 4H7a1.7 1.7 0 1 0-1.7-1.7M.7 7h12a2 2 0 1 0-2-2M3 10h6a1.6 1.6 0 1 1-1.6 1.6"/>
        </svg>{u.wind.toFixed(1)} m/s
      </div>
    </div>}
    {tall&&<div className="small quiet">12 MW rated{w>345&&" · "+(u.power/12*100).toFixed(1)+"% load"}</div>}
    {tall&&h>310&&<div className="small quiet">Wake loss {u.deficit.toFixed(2)} m/s</div>}
  </>,small||w<260?"tight":"")
}

export default defineTile({
  label: "Turbine",
  description: "Select a turbine to inspect its wind speed, rotor speed and generation",
  minSize: { cols: 2, rows: 1 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
