import { defineTile } from "gridboard";

// Each tile runs independently. A single in-memory clock serves all mounts.
const lime="var(--accent)", white="var(--text-primary)", gray="var(--text-muted)", soft="var(--text-secondary)", line="var(--tile-border)", amber="var(--warning)", ice="var(--mist)", dark="var(--tile-bg)"
const seq=n=>Array.from({length:n},(_,i)=>i)
const pad=n=>String(n).padStart(2,"0")
const clock=t=>pad(Math.floor(t/4))+":"+pad(t%4*15)
const id=i=>"T-"+pad(i+1)
const {sin,cos,PI}=Math
const rad=PI/180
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
function Panel({width:w,height:h}){
 const {t,play}=useFarm()
 return frame(<>
   <div className="row" style={{gap:13}}>
    {w>440&&<svg width="42" height="42" viewBox="0 0 42 42" fill={lime}>
     <path d="M1 31L27 3 16 31ZM20 31L31 5 30 31ZM33 31L34 14 41 31Z"/>
     <path d="M2 36Q7 33 12 36T22 36T32 36T42 36" stroke={lime} strokeWidth="2.5" fill="none"/>
    </svg>}
    <div><div className="number" style={{fontSize:w<450?21:27,fontWeight:600}}>Skerry Bank</div>
    {h>62&&<div className="cap muted" style={{fontSize:10,marginTop:5}}>North Sea {w>510&&" / Offshore wind"}</div>}</div>
   </div>
   {w>670&&<div className="mono muted" style={{lineHeight:1.7}}>56°18′ N　02°42′ E<br/>SB–01　 /　288 MW</div>}
   <div className="row" style={{gap:14}}>
    <div style={{textAlign:"right"}}>
     <div className="mono" style={{fontSize:17,color:white}}>{clock(t)} <span className="muted" style={{fontSize:11}}>UTC</span></div>
     {h>62&&<div className="cap" style={{fontSize:9,color:lime,marginTop:4}}>Simulation</div>}
    </div>
    <div className="row" style={{gap:4}}>
    {[-1,0,1].map(n=><button key={n} title={n?(n<0?"Back":"Forward")+" 15 min":play?"Pause":"Play day"} style={{height:34,width:n?28:36,...(!n?{background:lime,color:dark,border:"none"}:{})}}
      onClick={()=>change(n?{t:t===96&&n>0?1:t===0&&n<0?95:t+n,play:false}:{play:!play})}>
      {n?arrow(n>0):<svg width="16" height="16" fill="currentColor"><path d={play?"M3 2h4v12H3zM10 2h4v12h-4z":"M4 1L15 8 4 15Z"}/></svg>}
    </button>)}
    </div>
   </div>
 </>,{flexDirection:"row",alignItems:"center",padding:"0 var(--tile-padding)"})
}

export default defineTile({
  label: "Skerry Bank",
  description: "Offshore wind farm simulation and replay controls",
  minSize: { cols: 5, rows: 1 },
  maxSize: { cols: 8, rows: 2 },
  render: props => React.createElement(Panel, props)
})
