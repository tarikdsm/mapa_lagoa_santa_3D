import { guide } from './guide.ts'
import { featured } from './places.ts'
import type { XZ } from '../world/geo.ts'

/** Each stop has one authoritative camera in the same catalogue used for direct links. */
export const itinerary=Object.entries(guide).flatMap(([key,chapter],order)=>
  chapter.stops.map((id,slide)=>{
    const place=featured.find(p=>p.id===id)
    if(!place)throw new Error('Vista ausente no roteiro de '+chapter.name+' — '+id)
    return {id,key,chapter,order,slide,place}
  }))
export function nearestStop(p:XZ,max=14){
  let index=-1
  for(const [i,{place:{view}}] of itinerary.entries()){
    const distance=Math.hypot(p.x-view.x,p.z-view.z)
    if(distance<max){index=i;max=distance}
  }
  return itinerary[index]
}
export const stopIndex=(id?:string)=>id?itinerary.findIndex(stop=>stop.id===id):-1
export const nextStop=(i:number,step:number)=>(i+step+itinerary.length)%itinerary.length
