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
const total=t=>seq(24).reduce((v,i)=>v+unit(t,i).power,0)
const forecast=t=>(total(t-2)+total(t-1)+total(t)+total(t+1)+total(t+2))/5+9*cos(t*.18)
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
 const [energy,set]=React.useState(false)
 const mw=total(t), ratio=mw/288
 const mwh=seq(t).reduce((sum,j)=>sum+total(j)/4,0)
 const small=h<130||w<180
 return frame(<>
 <div className="row apart">
 <div className="cap">{energy?"Energy today":"Farm output"}</div>
 {!small&&<button title="Switch power and energy" onClick={()=>set(!energy)} style={{height:23}}>{energy?"MW":"MWh"} ⇄</button>}
 </div>
 <div className="number" style={{fontSize:small?30:Math.min(w*.19,h*.32,65)}}>{energy?(mwh/1000).toFixed(2):mw.toFixed(1)}<span className="unit">{energy?"GWh":"MW"}</span></div>
 {!small&&<div>
 <div style={{display:"flex",gap:3,height:14,marginBottom:9}}>{seq(40).map(j=><span key={j} style={{flex:1,borderRadius:1,background:j<Math.round(ratio*40)?lime:"var(--edge)"}}/>)}</div>
 <div className="row apart mono"><span style={{color:lime}}>{(ratio*100).toFixed(1)}% load</span><span>288 MW rated</span></div>
 </div>}
 {h>220&&w>245&&<div className="row apart mono hair"><span>vs forecast</span><span>{(mw-forecast(t)).toFixed(1)} MW</span></div>}
 </>)
}

export default defineTile({
  label: "Farm output",
  description: "Instantaneous generation and daily energy",
  minSize: { cols: 2, rows: 1 },
  maxSize: { cols: 8, rows: 8 },
  render: props => React.createElement(Panel, props)
})
