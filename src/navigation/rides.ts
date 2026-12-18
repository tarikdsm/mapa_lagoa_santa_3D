import { waterside } from './lakeside.ts'
import { hills } from './topo.ts'
import { visits } from './visits.ts'
import type { Walk } from './walk.ts'
import type { World } from '../world/data.ts'
import { area, lengths, type Ring } from '../world/geo.ts'

export type Ride = {
  id:string
  name:string
  path:Ring
  distance:number[]
  length:number
  onFoot:boolean
  start:number
  side:number
  walk?:Walk
  stages?:{label:string;at:number}[]
}
export function circuits(w:World):Ride[]{
  const list:Ride[]=[]
  const insert=(id:string,name:string,path:Ring,start:number,onFoot:boolean)=>{
    if(path.length<6)return
    const distance=lengths(path),length=distance.at(-1)!
    list.push({id,name,path,distance,length,start,onFoot,side:Math.sign(area(path))})
  }
  const promenade=w.roads.filter(r=>r.id===-2).flatMap((r,i)=>r.xy.slice(i?2:0))
  insert('central','Lagoa Central · voo',w.circuit,3730,false)
  insert('calcada','Lagoa Central · a pé',promenade,4620,true)
  insert('olhos','Olhos d’Água · a pé',w.olhos,106,true)
  insert('recanto','Olhos d’Água · voo',w.olhos,1029,false)
  return list.concat(visits(w),waterside(),hills(w))
}
