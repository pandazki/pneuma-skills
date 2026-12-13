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
const direction=t=>["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round(bearing(t)/22.5)%16]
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
 const [hours,set]=React.useState(24)
 const bins=seq(32).map(()=>[0,0,0])
 seq(hours*4).forEach(j=>{
 const v=speed(t-j)
 bins[Math.round(bearing(t-j)/11.25)%32][v<9?0:v<11?1:2]++
 })
 const max=Math.max(...bins.map(b=>b[0]+b[1]+b[2]))
 const colors=["var(--isoline)",ice,lime]
 const small=h<170||w<190
 return frame(<>
 <div className="row apart">
 <span className="cap">Wind rose</span>
 <button title="Change trailing window" onClick={()=>set(hours===24?6:24)}>Last {hours}h ⇄</button>
 </div>
 <div className="row apart" style={{marginTop:7}}>
 <div className="number" style={{fontSize:small?22:30}}>{speed(t).toFixed(1)}<span className="unit">m/s</span></div>
 <span className="mono" style={{color:lime,fontSize:13}}>{bearing(t)}° {direction(t)}</span>
 </div>
 {!small&&<svg width="100%" viewBox="-121 -93 242 186" style={{flex:1,minHeight:0}}>
 {[20,36,52,68,75].map(r=><circle key={r} r={r} stroke="var(--edge)" fill="none" strokeDasharray={r===75?"none":"2 2"}/>)}
 {seq(72).map(j=><path key={j} transform={`rotate(${5*j})`} stroke={j%9?gray:white} strokeWidth={j%9?.65:1.4} d={j%9?"M0 -72V-75":"M0 -68V-76"}/>)}
 {["N","NE","E","SE","S","SW","W","NW"].map((d,j)=><g key={d}>
 <path transform={`rotate(${45*j})`} stroke="var(--edge)" d="M0 -8V-68"/>
 <text x={86*sin(j*PI/4)} y={3-86*cos(j*PI/4)} textAnchor="middle" style={{fill:j%2?gray:white,fontSize:j%2?9:11}}>{d}</text>
 </g>)}
 {bins.map((b,j)=>{
 let r=9
 return <g key={j} transform={`rotate(${11.25*j})`}>
 <title>{11.25*j}° · {((b[0]+b[1]+b[2])*25/hours).toFixed(1)}%</title>
 {b.map((count,k)=>{
 const a=r;r+=59*count/max
 return count?<path key={k} fill={colors[k]} d={`M${-a*.084} ${-a}L${-r*.084} ${-r}A${r} ${r} 0 0 1 ${r*.084} ${-r}L${a*.084} ${-a}Z`}/>:null
 })}
 </g>
 })}
 <g transform={`rotate(${bearing(t)})`}>
 <path d="M0 -76V54" stroke={white} strokeWidth="1.2"/>
 <path d="M0 -70L-5 -81H5Z" fill={lime}/>
 <path d="M0 60L-4 49 0 51 4 49Z" fill={white}/>
 </g><circle r="6" stroke={white} fill={dark}/><circle r="2" fill={lime}/>
 </svg>}
 {h>222&&w>212&&<div className="row apart mono" style={{marginTop:4}}>
 {["<9","9–11","11+ m/s"].map((label,j)=><span className="row" key={j}><span style={{background:colors[j],width:9,height:9}}/>{label}</span>)}
 </div>}
 </>)
}

export default defineTile({
  label: "Wind rose",
  description: "Wind frequency by bearing and speed band",
  minSize: { cols: 3, rows: 2 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
