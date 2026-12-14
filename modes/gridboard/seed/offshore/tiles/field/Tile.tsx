import { defineTile } from "gridboard";

const lime = "var(--accent)", snow = "var(--text-primary)", mist = "var(--text-secondary)"
const amber = "var(--warning)", ink = "var(--deep)"
const ice = "var(--ice)", water = "var(--water)"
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


// Coordinates are in the chart plane. Row spacing expands toward the foreground.
const field = seq(24).map(j => {
  const c=j%6, r=Math.floor(j/6)
  return {j, x:[123,105,85,59][r]+c*[55,58.5,62,66.7][r],
    y:[126,180,240,309][r]-c*[7.6,8.3,9,9.7][r], s:[.83,.97,1.1,1.26][r]}
})
const chart="var(--chart)", sea="var(--ocean)", steel="var(--steel)"
const xy = p => p.x+" "+p.y

// Nested soundings around the two banks. Each contour is displaced along
// the shelf, leaving deep water quiet through the centre of the lease.
function contours() {
  return <g fill="none" stroke={chart}>
    {seq(33).map(k=>{
      const n=k-11, a=3.2*n, b=4.7*n
      const path = `M${-130+a} ${334+b}
        C${-4+a} ${312+b} ${-22+a} ${250+b} ${34+a+7*sin(k*.28)} ${217+b}
        S${58+a} ${145+b} ${94+a*1.4} ${117+b}
        S${161+a} ${118+b} ${195+a} ${80+b}
        C${228+a} ${43+b} ${260+a} ${66+b} ${311+a} ${22+b}
        S${352+a} ${-48+b} ${465+a} ${-71+b}`
      return <path key={k} d={path} strokeWidth={k%5?.62:1.12} opacity={(k%5?.49:.81)*Math.max(.18,1-k/34)}/>
    })}
    {seq(32).map(k=>{
      const n=k-11, a=n*4, b=n*4.7, l=9*sin(k*.29)
      const path = `M${119-a} ${469-b}
        C${212-a} ${379-b} ${281-a} ${423-b} ${325-a+l} ${360-b}
        S${406-a} ${351-b} ${427-a} ${286-b}
        C${446-a} ${225-b} ${500-a} ${240-b+l} ${497-a} ${197-b}
        S${459-a} ${163-b} ${490-a} ${116-b} S${577-a} ${84-b} ${594-a} ${-80-b}`
      return <path key={k} d={path} strokeWidth={k%5?.65:1.08} opacity={(k%5?.48:.78)*Math.max(.23,1-k/33)}/>
    })}
  </g>
}
function seascape() {
  return <g pointerEvents="none">
    <defs>
      <linearGradient id="sb-tide" x1="90" x2="400" y1="0" y2="366" gradientUnits="userSpaceOnUse">
        <stop stopColor="var(--shoal)"/><stop offset=".27" stopColor="var(--shelf)"/>
        <stop offset=".57" stopColor={sea}/><stop offset=".8" stopColor={sea}/><stop offset="1" stopColor="var(--shoal)"/>
      </linearGradient>
      <radialGradient id="sb-bank" cx="235" cy="212" r="297" gradientUnits="userSpaceOnUse">
        <stop stopColor={water} stopOpacity=".24"/><stop offset=".72" stopColor={ice} stopOpacity="0"/>
        <stop offset="1" stopColor={ink} stopOpacity=".56"/>
      </radialGradient>
      <pattern id="sb-cross" width="64" height="54" patternUnits="userSpaceOnUse" x="19" y="17">
        <path d="M32 0V54M0 27H64" fill="none" stroke={ice} strokeWidth=".65" opacity=".16"/>
        <path d="M32 24v6m-3-3h6" stroke={ice} opacity=".46" strokeWidth=".8"/>
      </pattern>
      <pattern id="sb-ripples" width="173" height="109" patternUnits="userSpaceOnUse">
        {seq(285).map(n=>{
          const x=(n*53.336)%173,y=(n*75.31+n*n*.466)%109
          return <path key={n} d={`M${x.toFixed(1)} ${y.toFixed(1)}q${n%4+1} ${(sin(n*77)*1.1).toFixed(2)} ${n%9+1} ${-.12*(n%6)}`}
            fill="none" stroke={n%3?ice:ink} strokeWidth={n%3?.55:1.5} opacity={n%3?.05+.16*sin(n*6)**6:.21}/>
        })}
      </pattern>
      <linearGradient id="sb-ocean-edge" gradientUnits="userSpaceOnUse" x2="0" y2="366">
        <stop stopColor={ink} stopOpacity=".72"/><stop offset=".25" stopColor={ink} stopOpacity="0"/>
        <stop offset=".82" stopColor={ink} stopOpacity="0"/><stop offset="1" stopColor={ink} stopOpacity=".93"/>
      </linearGradient>
    </defs>
    <rect x="-750" y="-740" width="2000" height="1850" fill="url(#sb-tide)"/>
    <rect x="-750" y="-740" width="2000" height="1850" fill="url(#sb-bank)"/>
    {contours()}
    <rect x="-750" y="-740" width="2000" height="1850" fill="url(#sb-ripples)"/>
    <rect x="-750" y="-740" width="2000" height="1850" fill="url(#sb-cross)"/>
    {[[18,147,26],[38,206,31],[170,61,28],[259,39,24],[459,88,37],[437,288,32],[301,312,29],[156,328,34]].map(([x,y,d])=>
      <text key={x} x={x} y={y} style={{fontSize:9,fontStyle:"italic",fill:ice,opacity:.56}}>−{d}</text>)}
    <path d="M104 108L420 65 422 276 20 335Z" stroke={ice} strokeOpacity=".58" strokeWidth=".9"
      fill={ink} fillOpacity=".12" strokeDasharray="6 5"/>
    <path d="M98 109l12-2m-6-5v12M414 66l12-2m-6-5v12M416 277l12-2m-6-5v12M14 336l12-2m-6-5v12"
      stroke={ice} strokeWidth="1.1" opacity=".88"/>
    <rect x="-750" y="-740" width="2000" height="1850" fill="url(#sb-ocean-edge)"/>
  </g>
}

function compass() {
  return <svg width="43" height="47" viewBox="-23 -28 46 51">
    <circle r="19" cy="3" fill={ink} fillOpacity=".38" stroke={ice} strokeWidth=".6" strokeOpacity=".6"/>
    {seq(32).map(n=><path key={n} d={n%8?"M0-19v1.6":"M0-20v4"} transform={`translate(0 3) rotate(${n*11.25})`} stroke={mist} strokeWidth={n%8?.65:1.25}/>)}
    <path d="M0-11L-6 13 0 8Z" fill={snow}/><path d="M0-11L6 13 0 8Z" fill={steel}/>
    <text textAnchor="middle" y="-18" style={{fill:snow,fontSize:10,fontWeight:700}}>N</text>
  </svg>
}

function plumes(t,i) {
  // Foreshorten the north-south component in this oblique projection.
  const a=(bearing(t)-270)*rad
  const angle=Math.atan2(.81*sin(a),cos(a))/rad
  return <g pointerEvents="none">
    <defs>
      {[ice,lime].map((color,n)=><linearGradient key={n} id={"sb-trail"+n}>
        <stop stopColor={color} stopOpacity=".92"/>
        <stop offset=".42" stopColor={n?lime:"var(--astern)"} stopOpacity=".46"/>
        <stop offset="1" stopColor={color} stopOpacity="0"/>
      </linearGradient>)}
    </defs>
    <g transform={`translate(250 180) rotate(${angle})`} stroke={ice} fill="none">
      {seq(105).map(n=><path key={n} className="flow" opacity={.16+.24*sin(n*37)**2} strokeWidth=".85"
        d={`M${(n*67.7)%664-355} ${(n*n*11.24)%616-306}q24 ${2*sin(n)} 48 0`} strokeDasharray={`${3+n%12} ${45-n%12}`}/>)}
    </g>
    {field.map(({j,x,y,s})=>{
      if (j===19) return null
      const u=unit(t,j), active=j===i
      const id=active?"url(#sb-trail1)":"url(#sb-trail0)"
      return <g key={j} transform={`translate(${x} ${y-s*11}) rotate(${angle}) scale(${s*u.wind/10.6} ${s})`}>
        <g fill={id}>
          <path d="M-2-7Q38-12 112-25V25Q41 12-2 7Z" opacity=".24"/>
          <path d="M-2-5Q48-7 103-16V16Q48 7-2 5Z" opacity=".44"/>
          <path d="M0-2L85-9V9L0 2Z" opacity=".4"/>
        </g>
        {seq(12).map(n=>{
          const dy=n-5.5, l=56+(n*11+j*7)%55
          return <path key={n} d={`M0 ${dy}Q36 ${dy*1.85+1.45*sin(j+n)} ${l} ${dy*(2.1+l*.011)}`} fill="none" stroke={id}
            strokeWidth={n%3?.6:1} strokeOpacity={n%3?.73:.94}/>
        })}
        <path className="flow" d="M0-3L95-11M0 4L102 13" stroke={id} strokeDasharray="6 18" strokeWidth="1.3"/>
      </g>
    })}
  </g>
}

// Collector platform and four strings. The string terminating at T-20
// remains connected even though its rotor is stopped.
function collection(cables,t) {
  return <g pointerEvents="none">
    {seq(4).map(r=>{
      const row=field.slice(r*6,6+r*6), end=row[5]
      const line="M"+row.map(xy).join("L")+`C${end.x+36} ${end.y} 424 194 454 194`
      return <g key={r}>
        <path d={line} stroke={cables?ink:ice} opacity={cables?.9:.19} strokeWidth={cables?3.8:.8} fill="none"/>
        {cables&&<>
          <path d={line} stroke={water} fill="none" strokeWidth="2"/>
          <path d={line} className="flow" stroke={lime} strokeWidth="2.1" strokeDasharray="6 18" fill="none"/>
          <g transform={`translate(${row[0].x-31} ${row[0].y})`}>
            <rect x="-24" y="-9" width="48" height="17" rx="4" fill={ink}/>
            <text textAnchor="middle" y="3" style={{fill:ice,fontSize:10}}>{row.reduce((p,v)=>p+unit(t,v.j).power,0).toFixed(1)} MW</text>
          </g>
        </>}
      </g>
    })}
    <path d="M454 194q4 24 23 28t45 44" stroke={cables?lime:ice} strokeOpacity={cables?1:.55} strokeWidth={cables?2:1.1} strokeDasharray="6 6" fill="none" className={cables?"flow":""}/>
    <g transform="translate(454 194)">
      <title>Offshore substation</title>
      <ellipse rx="20" ry="6" fill={ink} opacity=".6"/>
      <path d="M-18 3l11 2m-7 0l12 2m2-2l13-2m-6-1l12-2" stroke={ice} strokeWidth=".8"/>
      {[-10,1,11].map(x=><path key={x} d={`M${x} -10V1`} stroke={mist} strokeWidth="2.7"/>)}
      <path d="M-14-16L6-19 15-14V-8L-5-5-14-9Z" fill={ink} stroke={snow} strokeWidth=".8"/>
      <path d="M-14-16L6-19 15-14-5-11Z" fill={mist}/>
      <path d="M-5-11L15-14V-8L-5-5Z" fill={steel}/>
      <path d="M-15-10l10 4 21-3m-31-4 10 4 21-3" fill="none" stroke={amber} strokeWidth="1.25"/>
      <path d="M-9-16v-6l10-1 5 2v6l-10 1Z" fill={ice} stroke={ink} strokeWidth=".7"/>
      <path d="M-4-20l10-1v6l-10 1z" fill="var(--gunmetal)"/>
      <path d="M-9-20V-30m-2 3h4M10-15v-9" stroke={snow} strokeWidth="1.1"/>
      <circle cx="-9" cy="-30" r="1.25" fill={amber}/>
      {cables&&<text x="-2" y="18" textAnchor="middle" style={{fill:snow,fontSize:10}}>OSS</text>}
    </g>
  </g>
}
function vessel() {
  return <g transform="translate(101 312) rotate(-19)" pointerEvents="none">
    <ellipse rx="19" ry="5" fill={ink} opacity=".68"/>
    <path d="M-9-2L-26-6M-9 2L-29 4M-11 0L-35-1M-6 3L-16 5" stroke={ice} strokeWidth=".9" opacity=".67"/>
    <path d="M-12-4H7L14-1 6 4H-11Z" fill={snow} stroke={ink} strokeWidth="1.2"/>
    <path d="M-11 2H6L13-1 6 4H-11Z" fill={amber}/>
    <path d="M-9-2H-3V1H-9Z" fill={steel}/>
    <path d="M-1-6h6L8-2 6 1H-1Z" fill={snow} stroke={ink} strokeWidth=".8"/>
    <path d="M0-3H6M1-6V-9" stroke={ink} strokeWidth="1.3"/>
  </g>
}

function turbine(p,selected,t,play,compact,inspect) {
  const {x,y,j,s}=p, active=j===selected, stop=j===19, u=unit(t,j)
  const tint=stop?amber:active?lime:snow
  const shade=active?"var(--deep-lime)":stop?"var(--ochre)":steel
  const title=tag(j)+" · "+(stop?"Service stop":u.power.toFixed(2)+" MW")
  const a=stop?0:j===14?-21:j===15?18:(j*43+16)%120
  return <g key={j} transform={`translate(${x} ${y})`} className="target"
    tabIndex={0} role="button" aria-label={title} aria-pressed={active}
    onMouseEnter={()=>inspect(j)} onMouseLeave={()=>inspect(null)}
    onFocus={()=>inspect(j)} onBlur={()=>inspect(null)}
    onClick={()=>update({i:j})} onKeyDown={e=>{
      if (e.key==="Enter"||e.key===" ") { e.preventDefault(); update({i:j}) }
    }}>
    <title>{title}</title>
    <ellipse cx="0" cy={-s*16} rx={22*s} ry={23*s} fill="transparent"/>
    <g transform={`scale(${s})`}>
      <path d="M-2 2L21 13 24 13 1 1Z" fill={ink} opacity=".53"/>
      {seq(5).map(n=><path key={n} d={`M${-3+sin(n+j)*2} ${n*2+3}h${7-n}`} stroke={tint} opacity={.44-n*.074} strokeWidth="1"/>)}
      <ellipse rx="10" ry="3.3" fill={ink} opacity=".86"/>
      <path d="M-11 0Q-6 4 4 3M3-3Q10-3 11 0M7 3l6-1M-13 1l4 1" stroke={tint} opacity=".8" fill="none" strokeWidth=".78"/>
      {(active||stop)&&<>
        <ellipse rx="18" ry="7" fill={tint} fillOpacity=".12" stroke={tint} strokeWidth="1.5" strokeDasharray={stop?"4 2":undefined}/>
        <ellipse rx="13" ry="5" stroke={tint} fill="none" opacity=".6"/>
        <path d="M-22 0h7M22 0h-7M0-10v5" stroke={tint} strokeWidth="1.4"/>
      </>}
      <ellipse className="focus-ring" rx="21" ry="8.5" stroke={tint} strokeWidth="1.5" fill="none"/>
      <g transform={`scale(${active?1.16:1})`}>
        <path d="M-2 0L-1-25H1L2 0Z" stroke={ink} strokeOpacity=".76" strokeWidth="1.35" fill={tint}/>
        <path d="M.1 0V-25H1L2 0Z" fill={shade}/>
        <rect className="base" x="-2.4" y="-4" width="4.8" height="5.5" rx=".8" fill={active||stop?tint:ice}/>
        <path d="M-3.3 -4h6.6" stroke={ink} strokeWidth="1.1"/>
        <rect x="-2.4" y="-27" width="6.3" height="3.2" rx="1.3" fill={tint} stroke={ink} strokeWidth=".9"/>
        <g transform={`translate(-1.6 -25.3) scale(.94 1) rotate(${a})`}>
          <g className={stop?"":"rotor"} style={{animationDuration:(u.rpm?60/u.rpm:0)+"s",animationPlayState:play?"running":"paused"}}>
            {[0,120,240].map(d=><g key={d} transform={`rotate(${d})`}>
              <path d="M-.75 0L-1.33-4.9Q-.9-11.2 .7-18.9Q1.31-17.9 .76-6L.55 0Z"
                stroke={ink} strokeWidth={compact?1.7:1.35} strokeOpacity=".7" style={{paintOrder:"stroke fill"}} fill={tint}/>
              <path d="M0-3L.7-17 .65-4Z" fill={shade} opacity=".67"/>
            </g>)}
          </g>
          <circle r="2.35" fill={tint} stroke={ink} strokeWidth=".72"/><circle r=".8" fill={shade}/>
        </g>
      </g>
    </g>
  </g>
}
function marker(p,small) {
  const color=p.j===19?amber:lime
  return <g pointerEvents="none" transform={`translate(${p.x} ${p.y+6*p.s}) scale(${small?1.24:1})`}>
    <path d="M-4 2H-3L0-1 3 2H30Q33 2 33 5V16Q33 19 30 19H-4Q-7 19-7 16V5Q-7 2-4 2Z" stroke={ink} strokeWidth="1" fill={color}/>
    <text x="13" y="14.5" textAnchor="middle" style={{fontSize:12,fontWeight:700,fill:ink}}>{tag(p.j)}</text>
  </g>
}

function Panel({width:w,height:h}) {
  const {i,t,play}=useReplay()
  const [wake,wakes]=React.useState(true), [cables,link]=React.useState(false)
  const [hover,inspect]=React.useState(null)
  const probe=hover===null?null:unit(t,hover)
  const previous=React.useRef(8)
  React.useEffect(()=>{if (i!==19) previous.current=i},[i])
  const small=w<370||h<295, large=w>=560&&h>=400
  const seaLayer=React.useMemo(seascape,[])
  const scale=Math.min(w/500,h/(small?382:366))
  return panel(<>
    <svg width="100%" height="100%" viewBox={small?"0 -8 500 382":"0 0 500 366"} style={{position:"absolute",inset:0}}>
      {seaLayer}
      {wake&&plumes(t,i)}
      {collection(cables,t)}
      {vessel()}
      {field.map(p=>turbine(p,i,t,play,small,inspect))}
      {marker(field[i],small)}
      {large&&field.filter(p=>p.j!==i).map(p=>
        <text key={p.j} x={p.x} y={p.y+14} textAnchor="middle" style={{fill:mist,fontSize:9,paintOrder:"stroke fill",stroke:ink,strokeWidth:2.5,pointerEvents:"none"}}>{tag(p.j)}</text>)}
    </svg>
    <div className="row apart" style={{position:"relative",alignItems:"flex-start",pointerEvents:"none"}}>
      <div className="row">
        {compass()}
        {!small&&<div className="small" style={{lineHeight:1.55,textShadow:"0 1px 3px var(--deep)"}}>56°18′ N<br/>02°42′ E</div>}
      </div>
      <div className="row chart-control" style={{pointerEvents:"auto"}}>
        <button className={wake?"active":""} aria-pressed={wake} onClick={()=>wakes(!wake)} title="Toggle turbine wakes">
          <svg width="16" height="14" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M1 7H15M1 5Q8 5 15 1M1 9Q8 9 15 13"/></svg>Wakes
        </button>
        <button className={cables?"active":""} aria-pressed={cables} onClick={()=>link(!cables)} title="Show collection cables and string output">
          <svg width="15" height="14" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M3 5V8Q3 11 6 11H9M12 9V6Q12 3 9 3H5"/><circle cx="3" cy="3" r="2"/><circle cx="12" cy="11" r="2"/>
          </svg>Cables
        </button>
      </div>
    </div>
    <div className="site-key" style={{position:"absolute",inset:"auto 0 0",height:42}}/>
    <div className="row" style={{position:"relative",gap:small?12:18}}>
      <span className="row mono"><span className="dot" style={{color:ice}}/>23 online</span>
      <button title={i===19?"Return to "+tag(previous.current):"Inspect T-20"} aria-pressed={i===19}
        className="plain mono" onClick={()=>update({i:i===19?previous.current:19})}>
        <svg width="10" height="10" viewBox="-5 -5 10 10"><path d="M0-5L5 0 0 5-5 0Z" fill={amber}/></svg>1 service
      </button>
      {probe&&w>435?<div className="row small" style={{marginLeft:"auto"}}>
        <strong style={{color:hover===19?amber:lime}}>{tag(hover)}</strong>
        <span>{probe.power.toFixed(2)} MW</span>
        <span className="quiet">/</span>
        <span>{probe.wind.toFixed(1)} m/s</span>
      </div>:!small&&<div className="row small" style={{marginLeft:"auto"}}>1 km
        <svg width={60*scale} height="8" viewBox="0 0 60 8" preserveAspectRatio="none">
          <path d="M0 2h60v4H0z" fill={ink} stroke={mist}/><path d="M0 2h15v4H0zM30 2h15v4H30z" fill={mist}/>
        </svg>
      </div>}
    </div>
  </>,"site"+(small?" tight":""))
}

export default defineTile({
  label: "Array map",
  description: "Inspect turbines, wind wakes and the four collection strings",
  minSize: { cols: 3, rows: 3 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
