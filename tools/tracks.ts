import type { World } from '../src/world/data.ts'
import { Observer } from '../src/navigation/observer.ts'
import { site } from '../src/navigation/links.ts'

/** One portable action per finite walk. Run the same clock, cornering and
 * stair smoothing as the viewer. Keep the collision floor separate from the
 * camera height so a game does not inherit a floating foot on each stair. */
export const walkCamera='LS_Walk'
export function walkTracks(w:World){
  const nav=new Observer(w),fps=30
  return nav.rides.filter(r=>r.walk).map(ride=>{
    const {id,name,length,walk,path}=ride
    const {site:key,level}=walk!
    const eyes:number[]=[],rotations:number[]=[],metres:number[]=[],floors:number[]=[]
    nav.startRide(id)
    for(let i=0;;i++){
      if(i>fps*(600+length/walk!.pace))throw Error('Caminhada não terminou em '+id)
      if(i)nav.tour(1/fps)
      if(nav.finished)nav.seek(length)
      const {x,y,z}=nav.eye,q=nav.camera.quaternion.toArray(),j=rotations.length
      // Equivalent quaternion signs can otherwise make an editor take the long arc.
      if(j&&q.reduce((s,v,k)=>s+rotations[j-4+k]*v,0)<0)for(let k=0;k<4;k++)q[k]=-q[k]
      eyes.push(x,y,z)
      rotations.push(...q)
      metres.push(nav.tourPosition)
      floors.push(nav.survey.floor(x,z,nav.level))
      if(nav.finished)break
    }
    const frames=metres.length
    const info={id,name,key,level,storeys:walk!.floors,camera:walkCamera,clip:'LS_'+id,fps,frames,
      seconds:(frames-1)/fps,length,fov:nav.camera.fov,link:site+'?trilha='+id,
      start:eyes.slice(0,3),end:eyes.slice(-3),stages:ride.stages}
    return {info,path,eyes,rotations,metres,floors}
  })
}

export type Track=ReturnType<typeof walkTracks>[number]
