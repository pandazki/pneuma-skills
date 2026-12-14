import { defineTile } from "gridboard";

const lime = "var(--accent)", snow = "var(--text-primary)"
const muted = "var(--text-muted)", ink = "var(--deep)"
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

function Panel({width:w,height:h}) {
  const {t}=useReplay()
  const [range,newRange]=React.useState(96), [compare,toggle]=React.useState(true)
  const [hover,highlight]=React.useState(null), [origin,anchor]=React.useState(null)
  const compact=h<206||w<345, detail=h>=248&&w>400
  const dragging=React.useRef(null)
  // Pin the window during a seek so a six-hour drag cannot move its own axes.
  const auto=Math.max(0,Math.min(96-range,Math.floor(t/4)*4-range*.75))
  const start=origin!==null&&t>=origin&&t<=origin+range?origin:auto
  const width=Math.max(300,w-(compact?20:32)), height=Math.max(98,h-(compact?18:28)-28-(detail?28:0))
  const right=width-20, bottom=height-34, top=compact?11:19, span=right-34
  const X=n=>34+span*(n-start)/range
  const Y=v=>bottom-(bottom-top)*v/288
  const samples=seq(range+1).map(n=>n+start)
  const peak=Math.max(...output.slice(0,t+1)), peakTime=output.indexOf(peak)
  const marker=X(t), base=Y(output[t])
  function curve(data) {
    // Limit the slopes at local extrema to keep the line within rated power.
    const slope=j=>{
      const a=data[j]-data[j-1], b=data[j+1]-data[j]
      return a*b>0 ? 2*a*b/(a+b) : 0
    }
    const d=span/(3*range)
    return samples.map((j,k)=>k?
      `C${X(j-1)+d} ${Y(data[j-1]+slope(j-1)/3)} ${X(j)-d} ${Y(data[j]-slope(j)/3)} ${X(j)} ${Y(data[j])}`
      :`M${X(j)} ${Y(data[j])}`).join(" ")
  }
  const actual=curve(output)
  const area=actual+`L${right} ${bottom}H34Z`
  const read=e=>{
    const box=e.currentTarget.getBoundingClientRect()
    const n=((e.clientX-box.left)/box.width*width-34)*range/span
    return start+Math.min(range,Math.max(0,Math.round(n)))
  }
  const seek=e=>{
    const value=read(e)
    highlight(value)
    update({t:value,play:false})
  }
  const ticks=seq(7).map(n=>start+n*range/6)
  const badgeX=Math.min(width-25,Math.max(34,marker))
  const probe=hover!==null&&hover>=start&&hover<=start+range?hover:null
  return panel(<>
    <div className="row apart">
      <div className="row" style={{gap:compact?8:17}}>
        <span className="key"><svg width="19" height="10"><path d="M0 5h19" stroke={lime} strokeWidth="2.6"/></svg>Output (MW)</span>
        <button className={"key plain"+(compare?"":" off")} aria-pressed={compare}
          title="Toggle forecast" onClick={()=>toggle(!compare)}>
          <svg width="19" height="10"><path d="M0 5h19" stroke={ice} strokeDasharray="4 3" strokeWidth="2"/></svg>Forecast
        </button>
      </div>
      <div className="switch" role="group" aria-label="Production history">
        {[24,48,96].map(n=><button key={n} style={{width:compact?32:38}}
          className={n===range?"active":""} aria-pressed={range===n} onClick={()=>{newRange(n);anchor(null);highlight(null)}}>{n/4}h</button>)}
      </div>
    </div>
    <svg className="trace" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="slider" tabIndex={0}
      aria-label="Replay time" aria-valuemin={0} aria-valuemax={96} aria-valuenow={t}
      aria-valuetext={clock(t)+" UTC, "+output[t].toFixed(1)+" MW"}
      onPointerDown={e=>{dragging.current=e.pointerId;anchor(start);e.currentTarget.setPointerCapture(e.pointerId);seek(e)}}
      onPointerMove={e=>{if(dragging.current===e.pointerId) seek(e);else if(e.pointerType!=="touch") highlight(read(e))}}
      onPointerLeave={()=>highlight(null)}
      onLostPointerCapture={()=>{dragging.current=null;highlight(null)}}
      onPointerCancel={()=>{dragging.current=null;highlight(null)}}
      onKeyDown={e=>{
        const jump={ArrowLeft:t-1,ArrowDown:t-1,ArrowRight:t+1,ArrowUp:t+1,Home:0,End:96}
        if (jump[e.key]!==undefined) {
          e.preventDefault();highlight(null);update({t:Math.min(96,Math.max(0,jump[e.key])),play:false})
        }
      }}>
      <defs>
        <linearGradient id="sb-power" x2="0" y2="1">
          <stop stopColor={lime} stopOpacity=".34"/><stop offset=".65" stopColor={lime} stopOpacity=".13"/>
          <stop offset="1" stopColor={lime} stopOpacity=".018"/>
        </linearGradient>
        <pattern id="sb-hatch" patternUnits="userSpaceOnUse" width="6" height="6">
          <path d="M-1 1L1-1M0 6L6 0M5 7L7 5" stroke={ice} strokeWidth=".75" opacity=".22"/>
        </pattern>
        <clipPath id="sb-history"><rect width={marker} height={bottom+1}/></clipPath>
        <clipPath id="sb-model"><rect x={marker} y={top} width={Math.max(0,right-marker)} height={bottom-top}/></clipPath>
        <clipPath id="sb-under"><path d={area}/></clipPath>
      </defs>
      {[0,72,144,216,288].map(v=><g key={v}>
        <path d={`M34 ${Y(v)}H${right}`} stroke={edge} strokeWidth=".8" opacity={v?.78:1}/>
        <text x="24" y={Y(v)+4} style={{fontSize:11.5}} textAnchor="end">{v}</text>
      </g>)}
      {ticks.map((n,j)=><g key={j}>
        <path d={`M${X(n)} ${top}V${bottom}`} stroke={edge} strokeDasharray="2 4"/>
        <path d={`M${X(n)} ${bottom+1}v4`} stroke={muted}/>
        {Math.abs(X(n)-badgeX)>43&&<text x={X(n)} y={bottom+23} textAnchor="middle" style={{fontSize:11.5}}>{clock(n)}</text>}
      </g>)}
      <g clipPath="url(#sb-history)">
        <path d={area} fill="url(#sb-power)"/>
        <g clipPath="url(#sb-under)">
          {samples.map(n=><path key={n} d={`M${X(n)} ${top}V${bottom}`} stroke={lime} strokeOpacity=".1" strokeWidth="1"/>)}
        </g>
      </g>
      {compare&&<>
        <path d={curve(forecast)} stroke={ice} strokeWidth="1.8" strokeDasharray="5 4" strokeOpacity=".9" fill="none"/>
        <g clipPath="url(#sb-model)">
          <path d={curve(forecast)} fill="none" stroke="url(#sb-hatch)" strokeWidth="33"/>
          <path d={curve(forecast)} fill="none" stroke={ice} opacity=".07" strokeWidth="33"/>
        </g>
      </>}
      <path d={actual} stroke={lime} strokeWidth="2.6" fill="none" clipPath="url(#sb-history)"/>
      {peakTime>=start&&peakTime<t&&<path d="M0-4L4 0 0 4-4 0Z" transform={`translate(${X(peakTime)} ${Y(peak)})`}
        fill={ink} stroke={snow} strokeWidth="1.4"/>}
      <path d={`M${marker} ${top-7}V${bottom+7}`} stroke={lime} strokeWidth="1.25"/>
      <circle r="10" cx={marker} cy={base} fill={lime} opacity=".22"/>
      <circle r="5.2" cx={marker} cy={base} fill={lime} stroke={ink} strokeWidth="2"/>
      <g transform={`translate(${badgeX} ${bottom+7})`}>
        <rect x="-23" width="46" height="21" rx="4" fill={lime}/>
        <text textAnchor="middle" y="14.7" style={{fill:ink,fontSize:12,fontWeight:700}}>{clock(t)}</text>
      </g>
      {probe!==null&&<g pointerEvents="none">
        <path d={`M${X(probe)} ${top}V${bottom}`} stroke={snow} opacity=".8" strokeDasharray="3 3"/>
        {(probe<=t||compare)&&<circle cx={X(probe)} cy={Y(probe<=t?output[probe]:forecast[probe])} r="4" fill={snow} stroke={ink}/>}
        <g transform={`translate(${X(probe)+(X(probe)>width-160?-153:10)} 10)`}>
          <rect width="143" height={compare&&probe<=t?66:48} fill="var(--overlay-bg)" rx="5" stroke={edge}/>
          <text x="10" y="17" style={{fill:snow}}>{clock(probe)} UTC</text>
          {probe<=t&&<text x="10" y="36" style={{fill:lime}}>Output   {output[probe].toFixed(1)} MW</text>}
          {compare&&<text x="10" y={probe<=t?54:36} style={{fill:ice}}>Forecast {forecast[probe].toFixed(1)} MW</text>}
          {!compare&&probe>t&&<text x="10" y="36">Click to seek</text>}
        </g>
      </g>}
    </svg>
    {detail&&<div className="row apart rule">
      <div className="row" style={{gap:w>455?17:8}}>
        <span className="key" title={"Peak at "+clock(peakTime)}>
          <svg width="12" height="12"><path d="M6 1L11 6 6 11 1 6Z" stroke={snow} strokeWidth="1.35" fill="none"/></svg>
          Peak <strong style={{color:snow}}>{peak.toFixed(1)} MW</strong>
        </span>
        <span className="key">Today <strong style={{color:snow}}>{(energy(output,t)/1000).toFixed(2)} GWh</strong></span>
      </div>
      <span className="row quiet" style={{fontSize:12,gap:5}}>
        <svg width="16" height="13" fill="none" stroke="currentColor" strokeWidth="1.25">
          <path d="M1 6.5h14M4 3L1 6.5 4 10M12 3l3 3.5-3 3.5M8 0v13"/>
        </svg>Drag to inspect
      </span>
    </div>}
  </>,compact?"tight":"")
}

export default defineTile({
  label: "Production",
  description: "Scrub the replay, change time range and compare simulated output with forecast",
  minSize: { cols: 4, rows: 2 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
