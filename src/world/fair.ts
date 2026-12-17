import type { World } from './data.ts'
import { along, closest, random } from './geo.ts'

// The two actual street junctions delimit the stretch quoted by the city.
// The stall groups and their offsets are a Sunday interpretation of that stretch.
export const getulio=237668689
export function fairPlan(w:World){
  const r=w.roads.find(r=>r.id===getulio)!
  const start=closest(-305.3,-1311.6,r.xy).at,end=closest(-373.9,-1099.1,r.xy).at
  const alongRoad=(s:number)=>along(r.xy,r.distance,s)
  function point(m:number,cross=0){
    const s=start+m,p=alongRoad(s),q=alongRoad(s-2.15),u=alongRoad(s+2.15)
    const l=Math.hypot(u.x-q.x,u.z-q.z),dx=(u.x-q.x)/l,dz=(u.z-q.z)/l
    return {x:p.x+dz*cross,z:p.z-dx*cross,dx,dz}
  }
  // Paired banks of stalls, with regular open passages to the sidewalk.
  const slots=[] as {m:number;side:number;index:number;food:boolean}[]
  const rng=random(618733)
  const length=end-start
  for(const side of [-1,1]){
    let index=0
    for(const [group,number] of [6,6,7,6,7,7,8,side===1?5:6].entries()){
      for(let i=0;i<number;i++){
        const middle=(group+.5)*(length-15)/8+7.5
        const m=middle+(i-number*.5+.5)*3.265+side*.466+(rng()-.5)*.15
        slots.push({m,side,index:index++,food:group===5||(group===6&&side===1&&i===0)})
      }
    }
  }
  return {start,end,length,point,slots}
}
