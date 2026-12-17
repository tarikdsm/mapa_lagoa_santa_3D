import type { World } from '../../world/data.ts'
import { Access, Site } from './site.ts'
import { iate } from './iate.ts'
import { lund } from './lund.ts'

const cache=new WeakMap<World,{models:Site[],access:Access}>()
export function sites(w:World){
  const hit=cache.get(w)
  if(hit)return hit
  const access=new Access(),models:Site[]=[]
  const make=(key:string,label:string,x:number,z:number,build:(b:Site)=>void)=>{
    const model=new Site(w,access,key,label,x,z)
    build(model);models.push(model)
  }
  make('iate','Iate Clube e píer do Joá',320.65,139.735,iate)
  make('lund','Praça Doutor Lund',-269.28,-1598.9,lund)
  const collection={models,access}
  cache.set(w,collection)
  return collection
}
