import type { World } from '../../world/data.ts'
import { Access, Site } from './site.ts'
import { iate } from './iate.ts'
import { lund } from './lund.ts'
import { rosario } from './rosario.ts'
import { mamaca, neighbors } from './mamaca.ts'
import { biblioteca, escola } from './escola.ts'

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
  make('rosario','Capela de Nossa Senhora do Rosário',-479.1,-1459.25,rosario)
  make('mamaca','Sobrado de Mamaca',-222.1,-1585.03,b=>{mamaca(b);neighbors(b)})
  make('escola','Escola Municipal Dr. Lund',-176.3,-1604.4,escola)
  make('biblioteca','Biblioteca Escolar Dr. Lund',-161.2,-1618.74,biblioteca)
  const collection={models,access}
  cache.set(w,collection)
  return collection
}
