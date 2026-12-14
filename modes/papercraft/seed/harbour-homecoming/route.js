import { checkContinuity, polarCameraPos } from './kit/lib/paper-motion.js';
// Time-keyed cubic tracks. Both lenses follow the same boat.
function track(keys,t){
  let i=0;
  while(i+2<keys.length&&t>keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1],left=keys[i-1]||a,right=keys[i+2]||b,d=b[0]-a[0],k=Math.max(0,Math.min(1,(t-a[0])/d));
  return a.map((n,j)=>{
    const m=i===0?0:d*(b[j]-left[j])/(b[0]-left[0]), u=right===b?0:d*(right[j]-n)/(right[0]-a[0]);
    return n+(b[j]-n)*k*k*(3-2*k)+k*(1-k)*(m*(1-k)-u*k)
  }).slice(1)
}
const path=[[0,-16,8.1],[1.32,-15.4,7.99],[3,-12.55,7.35],[5,-6.18,5.8],[7,.87,5.31],[9,7.22,5.86],[11,10.84,5.96],[12,11.4,5.82]];
const bearings=[[0,0],[1.4,11],[3.7,15],[5.4,6],[6.9,0],[8.1,-6.3],[9.7,-2.15],[10.55,-1],[12,14]];
export function voyage(t){
  const [x,z]=track(path,t),[heading]=track(bearings,t);
  return {x,z,yaw:heading*Math.PI/180}
}
// Time, look x y z, radius, azimuth, pitch
const landscape=[
  [0,-7,.1,.6,57,16,53],[1.35,-9,1.35,.25,55,12.5,50],[2.43,-11.5,1.91,.92,46,7,44],
  [4.1,-8.13,1.65,4.91,25,1,40],[5.3,-4.08,1.76,3.83,24,-5,40],[6.9,2.16,2.2,2.2,31,-10,41],
  [8.34,8.05,4.16,1.09,41.4,-7,41],[10.05,11.8,4.15,1.25,40,1,40],[12,12.65,4.32,1.37,38.5,11.3,40]];
const portrait=[
  [0,-15.65,-.31,3.55,51,17,53],[1.35,-15.7,.18,4.45,46,14.5,48],[2.6,-13.3,.51,5.14,37,8,44],
  [4.1,-8.96,1.18,6.56,29.3,1,40],[5.3,-4.47,1.15,5.71,28.8,-6,40],[6.9,1.56,1.08,4.42,33.5,-12.5,42],
  [8.56,10.21,2.4,4.32,51,-14,43],[10.05,12.58,2.63,3.7,48.5,-4,41],[12,13.21,2.68,3.62,46.3,5,40]];
export function shot(t,tall){
  const [x,y,z,dist,yaw,pitchDeg]=track(tall?portrait:landscape,t),target=[x,y,z],azim=yaw*Math.PI/180;
  return {target,dist,yaw:azim,pitchDeg,pos:polarCameraPos({target,azim,pitchDeg,dist,time:t,drift:0})}
}
export function check(){
  return [voyage,t=>shot(t,false),t=>shot(t,true)].map(fn=>checkContinuity(fn,{duration:12,fps:30}))
}
