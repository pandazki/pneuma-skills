import { defineTile } from "gridboard";

const lime = "var(--accent)", snow = "var(--text-primary)", mist = "var(--text-secondary)"
const muted = "var(--text-muted)", ink = "var(--deep)"
const ice = "var(--ice)", water = "var(--water)", edge = "var(--edge)"
const seq = n => Array.from({ length:n }, (_,j) => j)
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

const palette=["var(--water)",ice,lime]
const sectors=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"]
const px=(a,r)=>sin(a*rad)*r
const py=(a,r)=>-cos(a*rad)*r
const pt=(a,r)=>px(a,r)+" "+py(a,r)
const arc=(a,b,r)=>`M${pt(a,r)} A${r} ${r} 0 0 1 ${pt(b,r)}`

function rose(t,hours,band,compact,probe,focus) {
  const n=hours*4, direction=bearing(t)
  const bins=seq(36).map(()=>[0,0,0])
  for (let j=0;j<n;j++) {
    const v=speed(t-j)
    bins[Math.round(bearing(t-j)/10)%36][v<9?0:v<11?1:2]++
  }
  const sums=bins.map(counts=>counts.reduce((a,b)=>a+b,0))
  const max=Math.ceil(20*Math.max(...sums)/n)*5
  // Sector area (outside the hub) is proportional to sample frequency.
  const radius=p=>Math.sqrt(100+(74*74-100)*p/max)
  const rings=seq(max/5).map(j=>(j+1)*5)
  return <svg viewBox={compact?"-103 -102 206 204":"-132 -102 264 204"} className="stretch" width="100%" height={compact?"100%":undefined} role="img" aria-label={`Wind from ${direction} degrees. Peak sector ${sums.indexOf(Math.max(...sums))*10} degrees.`}>
    <defs>
      <radialGradient id="sb-compass">
        <stop stopColor="var(--shelf)" stopOpacity=".69"/><stop offset="1" stopColor={ink} stopOpacity=".2"/>
      </radialGradient>
    </defs>
    <circle r="85" fill="url(#sb-compass)" stroke={edge} strokeWidth=".85"/>
    {rings.map(p=><circle key={p} r={radius(p)} stroke={edge} strokeWidth=".9" fill="none"
      strokeDasharray={p===max?"none":"2 2"}/>)}
    {seq(16).map(j=><path key={j} d={`M0-10V-74`} transform={`rotate(${22.5*j})`} stroke={edge} strokeWidth={j%2?.6:1}/>)}
    {seq(120).map(n=><path key={n} d={n%5?"M0-84v3":n%15?"M0-84v5":"M0-85v9"}
      stroke={n%15?muted:snow} strokeWidth={n%5?.7:n%15?1.1:1.5} opacity={n%5?.72:1} transform={`rotate(${n*3})`}/>)}
    {seq(8).map(n=><text key={n} textAnchor="middle" x={px(n*45,95)} y={py(n*45,95)+4}
      style={{fill:n%2?muted:snow,fontWeight:n%2?500:650,fontSize:n%2?10.5:12.5}}>{sectors[n*2]}</text>)}
    {rings.filter(p=>p!==max&&(max<=15||p%10===0)).map(p=><text key={p}
      x={px(51,radius(p))} y={py(51,radius(p))+3.4} textAnchor="middle" style={{fontSize:10,stroke:ink,strokeWidth:3,paintOrder:"stroke fill"}}>{p}%</text>)}
    {bins.map((counts,j)=>{
      if (!sums[j]) return null
      let sum=0
      const angle=j*10
      return <g key={j} transform={`rotate(${angle})`} onPointerEnter={()=>focus(j)} onPointerLeave={()=>focus(null)}>
        <title>{angle}° · {(sums[j]/n*100).toFixed(1)}%</title>
        {counts.map((count,k)=>{
          if (!count) return null
          const a=radius(sum*100/n)
          sum+=count
          const b=radius(sum*100/n)
          const path=arc(-4.34,4.34,b)+`L${pt(4.34,a)}A${a} ${a} 0 0 0 ${pt(-4.34,a)}Z`
          return <path key={k} d={path} fill={palette[k]} stroke={ink} strokeWidth=".6" opacity={band===null||band===k?1:.16}/>
        })}
        {probe===j&&<path d={arc(-4.34,4.34,radius(sum*100/n)+1)} fill="none" stroke={snow} strokeWidth="2"/>}
      </g>
    })}
    <g transform={`rotate(${direction})`} pointerEvents="none">
      <path d={arc(-9,9,87)} stroke={lime} strokeWidth="2.3" fill="none"/>
      <path d="M0-76V67" stroke={ink} strokeWidth="3.2" opacity=".62"/>
      <path d="M0-76V59" stroke={snow} strokeWidth="1.4"/>
      <path d="M0-72L-5-82H5Z" fill={lime} stroke={ink} strokeWidth="1"/>
      <path d="M0 71L-4.8 56 0 59 4.8 56Z" fill={snow}/>
    </g>
    <circle r="8.5" fill={ink} stroke={mist} strokeWidth="1.1"/>
    <circle r="3" fill={lime}/>
    {probe!==null&&!compact&&<g transform="translate(91 -86)">
      <rect x="-31" y="-14" width="70" height="31" rx="5" fill={ink} stroke={edge}/>
      <text textAnchor="middle" y="-2" style={{fill:snow}}>{probe*10}°</text>
      <text textAnchor="middle" y="11" style={{fill:lime}}>{(sums[probe]*100/n).toFixed(1)}%</text>
    </g>}
  </svg>
}
function Panel({width:w,height:h}) {
  const {t}=useReplay()
  const [hours,period]=React.useState(24), [band,emphasize]=React.useState(null), [probe,focus]=React.useState(null)
  const compact=h<210||w<260, wide=w>425, deg=bearing(t)
  const speedValue=<div className="num" style={{fontSize:compact?24:31}}>{speed(t).toFixed(1)}<span className="unit">m/s</span></div>
  const course=<span className="group angle" title="Wind from">
    <svg width="18" height="18" viewBox="-9 -9 18 18" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8">
      <path transform={`rotate(${deg})`} d="M0-7V7M-5 2L0 7 5 2"/>
    </svg>{deg}° {sectors[Math.round(deg/22.5)%16]}
  </span>
  const windowButton=<button onClick={()=>{period(hours===24?6:24);focus(null)}} title={`Last ${hours} hours. Switch time window`} aria-label={`Last ${hours} hours. Switch time window`}>
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
      <circle cx="7" cy="7" r="5.8"/><path d="M7 3v4l3 1.5"/>
    </svg>{hours}h
  </button>
  const key=<div className="row apart">
    {["< 9","9–11","11+ m/s"].map((v,j)=><button key={j} className="plain small" title={"Highlight "+["below 9","9 to 11","11 or more"][j]+" m/s"}
      style={{opacity:band===null||band===j?1:.52}} aria-pressed={band===j} onClick={()=>emphasize(band===j?null:j)}>
      <span className="rose-band" style={{background:palette[j]}}/>{v}
    </button>)}
  </div>
  const compass=rose(t,hours,band,compact,probe,focus)
  if (compact) return panel(<>
    <div className="lead" style={{height:"88%"}}>{speedValue}{course}{windowButton}</div>
    {compass}
  </>,"row tight")
  return panel(<>
    <div className="row apart">{speedValue}{course}{windowButton}</div>
    {compass}
    {key}
    {wide&&h>330&&<div className="mono quiet rule">Frequency by direction · trailing {hours}h</div>}
  </>,"wind")
}

export default defineTile({
  label: "Wind rose",
  description: "Wind by direction and speed over a trailing 6 or 24 hours",
  minSize: { cols: 3, rows: 2 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
