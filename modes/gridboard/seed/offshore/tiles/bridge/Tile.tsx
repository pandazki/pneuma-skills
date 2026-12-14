import { defineTile } from "gridboard";

const lime = "var(--accent)", snow = "var(--text-primary)", mist = "var(--text-secondary)"
const ink = "var(--deep)"
const ice = "var(--ice)", water = "var(--water)"
const seq = n => Array.from({ length:n }, (_,j) => j)
const pad = n => String(n).padStart(2,"0")
const clock = t => pad(Math.floor(t/4)) + ":" + pad(t%4*15)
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

function stepArrow(n) {
  return <svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
    <path d={n<0?"M8 3L4 7l4 4":"M4 3l4 4-4 4"}/>
  </svg>
}

function emblem() {
  return <svg width="43" height="45" viewBox="0 0 44 46" fill={lime} aria-hidden="true">
    <g transform="translate(22 20)">
      {[0,120,240].map(a=><path key={a} transform={`rotate(${a+20})`}
        d="M-2-4C-7-8-4-16 1-21C0-14 2-12 1-5L0-3Z"/>)}
      <circle r="2.35"/><path d="M-1 4H1L2 14L-2 13Z"/>
    </g>
    {[0,5].map(y=><path key={y} transform={`translate(0 ${y})`} d="M1 36Q11 30 22 35T43 34Q36 43 22 38T1 38Z"/>)}
  </svg>
}

// A tiny engraved horizon between the station mark and the transport.
function horizon() {
  return <svg viewBox="0 0 300 68" preserveAspectRatio="none" style={{width:"100%",height:"100%"}} aria-hidden="true">
    <defs>
      <linearGradient id="sb-sky" x1="0" x2="0" y1="0" y2="1">
        <stop stopColor={water} stopOpacity="0"/><stop offset=".78" stopColor={water} stopOpacity=".25"/><stop offset="1" stopColor={ink} stopOpacity=".1"/>
      </linearGradient>
      <linearGradient id="sb-ends">
        {[0,.27,.73,1].map((p,j)=><stop key={j} offset={p} stopColor="var(--panel)" stopOpacity={j===0||j===3?1:0}/>)}
      </linearGradient>
      <clipPath id="sb-disc"><circle cx="161" cy="37" r="19"/></clipPath>
    </defs>
    <rect width="300" height="60" fill="url(#sb-sky)"/>
    <g clipPath="url(#sb-disc)" fill={lime}>
      <rect x="140" y="17" height="14" width="42"/>
      {seq(7).map(j=><rect key={j} x="140" y={32+j*3} height={2.25-j*.28} width="42"/>)}
    </g>
    <path d="M10 48H290M67 29h49m-23 3h35m50-6h13m4 0h32m-52 5h26" stroke={ice} opacity=".38" strokeWidth=".65"/>
    {[[47,16],[74,21],[104,26],[205,18],[226,14],[242,11]].map(([x,s],j)=>
      <g key={j} transform={`translate(${x} 48) scale(${s/28})`} fill={ice} opacity={.42+s*.014}>
        <path d="M-1 0H1L.38-27H-.38Z"/>
        <g transform={`translate(0 -27) rotate(${13+j*43})`}>
          {[0,120,240].map(a=><path key={a} d="M-.6 0L-.92-5 .4-20 .7-5 .55 0Z" transform={`rotate(${a})`}/>)}
          <circle r="1.5"/>
        </g>
      </g>)}
    <g fill="none" stroke={mist} strokeWidth="1"><path d="M130 13q2-1 4 1q1-3 4-3m-17 9q2-1 3.5 1q1-2 3-2"/></g>
    {seq(12).map(j=><path key={j} d={seq(76).map(k=>
      (k?"L":"M")+(k*4)+" "+(48+j*1.9+(.35+j*.19)*sin(k*.24+j*.41)+.52*cos(k*.51+j*.57)).toFixed(2)
    ).join(" ")} stroke={j%3?water:ice} strokeWidth=".65" fill="none" strokeOpacity={.62-j*.031}/>)}
    {seq(12).map(j=><path key={j} stroke={lime} strokeOpacity={.65-.04*j} strokeWidth=".85" d={`M${150+sin(j*2.4)*8+j*.75} ${49+j*1.37}h${(18-j)*(.9+.2*cos(j))}`}/>)}
    <rect width="300" height="68" fill="url(#sb-ends)"/>
  </svg>
}
function Panel({width:w,height:h}) {
  const {t,play}=useReplay()
  const panorama=w>=635, expanded=h>125
  return panel(<>
    <div className="desk" style={{flex:1}}>
      <div className="row" style={{gap:12}}>
        {w>=480&&emblem()}
        <div>
          <div className="num" style={{fontSize:w<520?22:27,fontWeight:650}}>Skerry Bank</div>
          <div className="caps quiet" style={{marginTop:5,letterSpacing:1.15}}>North Sea{w>530?" / Offshore wind":""}</div>
        </div>
      </div>
      {panorama&&<div className="stretch" style={{height:"100%"}}>{horizon()}</div>}
      <div className="row" style={{gap:15}}>
        <div style={{textAlign:"right"}}>
          <div className="mono" style={{fontSize:20,letterSpacing:"-.6px",color:snow}}>{clock(t)}<span className="small quiet"> UTC</span></div>
          <div className="caps lit" style={{marginTop:3,letterSpacing:1.15}}>{play?"Replaying":"Simulation"}</div>
        </div>
        <div className="group transport">
          {[-1,0,1].map(n=>{
            const name=n?(n===1?"Forward 15 minutes":"Back 15 minutes"):play?"Pause replay":"Play simulation"
            return <button key={n} title={name} aria-label={name} className={n?"":"play"}
              onClick={()=>update(n?{t:t+n>96?1:t+n<0?95:t+n,play:false}:{play:!play})}>
              {n?stepArrow(n):<svg width="16" height="16" fill="currentColor">
                <path d={play?"M3 2h3.5v12H3zM10 2h3.5v12H10z":"M4 1.5L15 8 4 14.5Z"}/>
              </svg>}
            </button>
          })}
        </div>
      </div>
    </div>
    {expanded&&<div className="row apart mono rule quiet">
      <span>SB–01</span><span>56°18′ N · 02°42′ E</span><span>24 × 12 MW</span>
      {w>580&&<span>288 MW installed</span>}
    </div>}
  </>,"bridge"+(expanded?" expanded":""))
}

export default defineTile({
  label: "Skerry Bank",
  description: "North Sea offshore wind simulation and quarter-hour replay",
  minSize: { cols: 5, rows: 1 },
  maxSize: { cols: 8, rows: 2 },
  render: props => React.createElement(Panel, props)
})
