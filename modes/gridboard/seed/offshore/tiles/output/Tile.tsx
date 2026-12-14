import { defineTile } from "gridboard";

const lime = "var(--accent)", snow = "var(--text-primary)", mist = "var(--text-secondary)"
const muted = "var(--text-muted)"
const ice = "var(--ice)", edge = "var(--edge)"
const seq = n => Array.from({ length:n }, (_,j) => j)
const pad = n => String(n).padStart(2,"0")
const clock = t => pad(Math.floor(t/4)) + ":" + pad(t%4*15)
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

// Cache the 97 frames, including the closing midnight for energy integration.
const output = seq(97).map(t => seq(24).reduce((sum,i) => sum + unit(t,i).power,0))
const forecast = seq(97).map(t => {
  const avg = seq(9).reduce((p,n) => p+output[(t+n+92)%96],0)/9
  return Math.min(276, avg + 16*cos(t*Math.PI/12) + 6*sin(t*Math.PI/16))
})
function energy(series,t) {
  let value = 0
  for (let n=1;n<=t;n++) value+=(series[n]+series[n-1])/8
  return value
}

function dial(fraction,avg) {
  const position = -132+264*fraction
  return <svg width="100%" height="100%" viewBox="-66 -63 132 129" role="img" aria-label={`${(fraction*100).toFixed(1)} percent ${avg?"average ":""}load`}>
    <path d="M-43 39 A58 58 0 1 1 43 39" fill="none" stroke={edge} strokeWidth=".8"/>
    {seq(61).map(j=>
      <path key={j} transform={`rotate(${-132+4.4*j})`} strokeWidth={j%10?.75:1.3} stroke={j%10?muted:mist} opacity={j%10?.62:1}
        d={j%10?"M0-59v2":"M0-61v5"}/>)}
    {seq(50).map(j=>{
      const filled=(j+.5)/50<=fraction
      return <path key={j} transform={`rotate(${-132+(j+.5)*5.28})`} d="M-1.75-52H1.75L1.37-40H-1.37Z"
        fill={filled?lime:edge} opacity={filled?(.56+.44*Math.min(1,j/28)):1}/>
    })}
    <path transform={`rotate(${position})`} d="M0-55L-3.7-63H3.7Z" fill={snow}/>
    <text y="2" textAnchor="middle" style={{fill:snow,fontFamily:"var(--font-family)",letterSpacing:"-.8px",fontSize:24,fontWeight:600}}>
      {(100*fraction).toFixed(1)}<tspan fontSize="13" dx="1">%</tspan>
    </text>
    <text y="19" textAnchor="middle" style={{fontSize:10,fill:mist,letterSpacing:1.1}}>{avg?"AVG LOAD":"LOAD"}</text>
    <text y="58" textAnchor="middle" style={{fontSize:11.5,fill:mist}}>288 MW rated</text>
  </svg>
}
function Panel({width:w,height:h}) {
  const {t}=useReplay(), [daily,setDaily]=React.useState(false)
  const small=h<125||w<188, gauge=w>266&&!small, tall=h>225&&w>235
  const value=daily?energy(output,t)/1000:output[t], plan=daily?energy(forecast,t)/1000:forecast[t]
  const ratio=daily?(t?value*1000/(72*t):0):value/288
  const delta=plan?(value-plan)*100/plan:0
  const unit=daily?"GWh":"MW", dp=daily?2:1
  const metrics=<div className="num readout" style={{fontSize:small?28:gauge?Math.min(w*.153,h*.287,64):36}}>
    {value.toFixed(dp)}<span className="unit" style={{fontSize:small?12:16}}>{unit}</span>
  </div>
  if (small) return panel(<div className="row apart" style={{height:"100%"}}>{metrics}
    <button onClick={()=>setDaily(!daily)} title="Switch power and energy">{daily?"MW":"GWh"}</button>
  </div>,"tight")
  return panel(<>
    <div className="stretch" style={{position:"relative"}}>
      <div className="lead">
        <div className="switch" role="group" aria-label="Farm metric">
          {["Power","Energy"].map((name,n)=><button key={name} className={daily===!!n?"active":""}
            aria-pressed={daily===!!n} title={n?"Energy since midnight":"Instantaneous power"} onClick={()=>setDaily(!!n)}>{name}</button>)}
        </div>
        {tall&&<div className="small quiet">{daily?"Since midnight":clock(t)+" UTC"}</div>}
        {metrics}
        {!gauge&&<div style={{height:5,width:"100%",background:edge,borderRadius:2}}><div style={{height:"100%",width:ratio*100+"%",background:lime}}/></div>}
        <div className="row" title={`Forecast ${plan.toFixed(dp)} ${unit}`} style={{gap:6}}>
          <span className="group mono" style={{color:delta<0?ice:lime,fontWeight:600}}>
            <svg width="13" height="13" viewBox="0 0 14 14" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.65">
              <path d={delta<0?"M2 2l10 10M4 12h8V4":delta>0?"M2 12L12 2M4 2H12v8":"M1 7h12"}/>
            </svg>{Math.abs(delta).toFixed(1)}%
          </span>
          <span className="quiet" style={{fontSize:12}}>vs forecast</span>
        </div>
      </div>
      {gauge&&<div className="dial-box" style={{width:"47%",right:-5}}>{dial(ratio,daily)}</div>}
    </div>
    {tall&&<div className="row apart mono rule" style={{marginTop:15}}>
      <span className="quiet">Forecast</span>{plan.toFixed(dp)} {unit}
      {w>345&&<><span className="quiet">Online</span>23 / 24</>}
    </div>}
  </>,gauge?"":"tight")
}

export default defineTile({
  label: "Farm output",
  description: "Instantaneous power, energy since midnight and load against forecast",
  minSize: { cols: 2, rows: 1 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
