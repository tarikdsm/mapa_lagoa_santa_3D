import type { World } from '../world/data.ts'
import { along, clamp, closest, lengths, lerpAngle, rad } from '../world/geo.ts'
import uphill from '../world/topo-plan.json' with {type:'json'}
import type { Ride } from './rides.ts'
import { trail, type Station } from './walk.ts'
import { metric } from './visits.ts'

/** Approach and return follow the smoothed road axes. The gap up the
 * slope uses the same plan and corner cuts as the earth in pavimento.py. */
export function hills(w:World){
  const road=(id:number)=>{
    const r=w.roads.find(p=>p.id===id)
    if(!r)throw Error('Falta a via '+id+' no acesso ao Topo do Mundo')
    return r.distance.map((_,i)=>[r.xy[2*i],r.xy[2*i+1]])
  }
  const at=(p:number[][],x:number,z:number)=>{
    const i=p.findIndex(q=>q[0]===x&&q[1]===z)
    if(i<0)throw Error('Conexão ausente na trilha do Topo do Mundo')
    return i
  }
  const access=road(182603828),dirt=road(756295736),main=road(182609067)
  const ridge=road(1049389656).reverse(),east=road(182612611)
  const fork=at(main,4019.2,-660.9),junction=at(main,4245.5,-523.1)
  const loop=main.slice(fork+1,junction).reverse()
  const descent=east.slice(0,at(east,4373.1,-227.3)).reverse()
  const points=[
    [2130.4,-402.59],...access.slice(1),...dirt.slice(1),...main.slice(1,fork),
    ...uphill,...ridge.slice(1),...descent,...loop,uphill[0]
  ]
  const raw=points.flat(),cumulative=lengths(raw),end=cumulative.at(-1)!
  const view=closest(4181,-388,raw).at
  const stops=points.map(([x,z],i):Station=>{
    const s=cumulative[i]
    const a=along(raw,cumulative,Math.max(0,s-4.1))
    const b=along(raw,cumulative,Math.min(end,s+12.85))
    let yaw=Math.atan2(b.x-a.x,a.z-b.z)
    let pitch=Math.atan2(w.floor(b.x,b.z)-w.floor(a.x,a.z),Math.hypot(b.x-a.x,b.z-a.z))/rad-5.4
    // Hold a westward view of the lake in the opening between the trees.
    const t=clamp((35-Math.abs(s-view))/28,0,1)
    yaw=lerpAngle(yaw,-91*rad,t)
    pitch+=(-4.5-pitch)*t
    return [x,-z,yaw/rad,pitch]
  })
  const full=trail('topo','Topo do Mundo · trilha',metric,stops,{pace:1.65,radius:5.5})
  const short=trail('crista','Topo do Mundo · vista',metric,[
    [4373.1,227.3,159,0],[4378.7,211.6,177,2],[4380.3,205.3,201,3],
    [4375.1,190.5,226,2],[4362.7,181.7,242,0],[4341.6,173.3,238,-4],
    [4335.9,170.4,232,-4.7],[4322.3,156.5,245,-4],[4317,153,255,-5],
    [4308.3,149.7,271,-4],[4302.6,148,302,-2],[4294,156.6,312,1.6],
    [4283.9,168.6,285,-5],[4279.4,173.3,241,-14],[4277.2,175.3,225,-13],[4270.3,177.3,270,-3],
    [4263.1,179,264,-4],[4259.7,180.6,269,-5]
  ],{site:'topo',pace:1.46,radius:4.3})
  const marks=(r:Ride,list:[string,number,number][])=>list.map(([label,x,z])=>({
    label,at:closest(x,z,r.path).at
  }))
  full.stages=marks(full,[
    ['Rua Carlos Dias Ribeiro',2130.4,-402.59],['Estrada de terra',2437.5,-282.7],
    ['LGT-025',2643.9,-362.6],['Subida estimada',4030,-665],
    ['Vista da lagoa',4181,-388],['Crista',4223.6,-203.3],
    ['Descida pela LGT-305',4373.1,-227.3],['Retorno à LGT-025',4245.5,-523.1]
  ])
  short.stages=marks(short,[
    ['Acesso à crista',4373.1,-227.3],['Curva da mata',4302.6,-148],
    ['Bicicleta na crista',4279.4,-173.3],['Vista da lagoa',4263.1,-179]
  ])
  return [short,full]
}
