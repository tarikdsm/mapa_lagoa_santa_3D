import { triangles } from '../../world/shell.ts'
import type { Frame } from '../batch.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

/** An original wayfinding panel for the game. Both lakes, the station pin and
 * main roads are projected from the city data. Local +s is the viewer's left. */
export function townPlan(b:Site,f:Frame){
  const ink=0x284c50,paper=0xf1e8d4,scale=.000248
  f.box(0,0,0,1.365,1.201,.077,ink)
  f.panel(0,-.071,.044,1.295,.986,paper)
  letters(f,'LAGOA SANTA',0,.499,.048,.945,.094,.007,paper)
  const u=(x:number)=>-(x+679)*scale
  const v=(z:number)=>-.09-(z+547)*scale
  const point=(x:number,z:number)=>f.at(u(x),v(z),.047)
  for(const r of b.w.roads){
    if(r.kind>1)continue
    const w=r.kind===0?.008:.005
    for(let j=2;j<r.xy.length;j+=2){
      const a=u(r.xy[j-2]),c=v(r.xy[j-1]),s=u(r.xy[j]),t=v(r.xy[j+1])
      if(Math.max(Math.abs(a),Math.abs(s))>.639||Math.max(Math.abs(c+.071),Math.abs(t+.071))>.482)continue
      const k=w/Math.max(1e-6,Math.hypot(t-c,s-a))
      const x=(t-c)*k,y=(a-s)*k
      b.quad(f.at(a-x,c-y,.046),f.at(s-x,t-y,.046),f.at(s+x,t+y,.046),f.at(a+x,c+y,.046),0xd2aa6c)
    }
  }
  for(const lake of b.w.lakes){
    if(lake.area<80000)continue
    const xy=lake.xy.filter((_,i)=>i%8<2)
    const pt=(i:number)=>point(xy[i*2],xy[i*2+1])
    for(const [i,j,k] of triangles(xy))b.triangle(pt(i),pt(j),pt(k),0x3a9ca9)
  }
  const x=u(b.x),y=v(b.z)
  f.box(x,y,.056,.037,.037,.011,0xc33522)
  f.box(x+.072,y,.056,.133,.011,.009,0xc33522)
  letters(f,'RODOVIÁRIA',x+.304,y,.053,.318,.043,.005,ink)
  f.box(.596,.325,.052,.009,.089,.009,ink)
  b.triangle(f.at(.57,.367,.064),f.at(.622,.367,.064),f.at(.596,.41,.064),ink)
  letters(f,'N',.596,.249,.051,.036,.041,.005,ink)
  letters(f,'CENTRO',-.242,.292,.052,.224,.042,.006,ink)
  letters(f,'LAGOA CENTRAL',-.414,-.251,.056,.384,.036,.006,ink)
}
