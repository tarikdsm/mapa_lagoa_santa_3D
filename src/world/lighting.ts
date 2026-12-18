import { along, closest, extent, lengths, Spatial, type Ring, type XZ } from './geo.ts'
import { trunkRadius, type Road, type World } from './data.ts'
import { hitsShop } from './frontage.ts'
import { sites } from '../render/sites/index.ts'
import { lampShape } from '../render/furniture.ts'
import { circuits } from '../navigation/rides.ts'
import { featured } from '../navigation/places.ts'

type Anchor=XZ & {dx:number;dz:number}
export type StreetLight=Anchor & {
  height:number;armHeight:number;dual:boolean;power:boolean;radius:number;reach:number
  road?:Road;station:number;bank:number;records:number
}
export type StreetLighting={
  fixtures:StreetLight[];supports:Spatial<StreetLight>;spans:[StreetLight,StreetLight][]
}
export const inventoryURL='https://www.lagoasanta.mg.gov.br/attachments/article/10487/ANEXO%207%20-%20Resumo%20cadastro%20IP%20L%20Sta%2004-2024.pdf'
export function postInfo(w:World,p:StreetLight){
  const {x,z,records,dual,height,station,bank,reach,armHeight}=p
  const bearing=w.coords.trueBearing(x,z,Math.atan2(p.dz,p.dx)*180/Math.PI)
  return {x,y:w.terrain.y(x,z),z,height,dual,reach,bearing,records,
    road:p.road?.name??'',station,bank,armHeight,source:records?'IP 04/2024 · ajustado':'Estimativa visual'}
}
export function offset(a:Anchor,t:number):Anchor{
  return {x:a.x-a.dz*t,z:a.z+a.dx*t,dx:a.dx,dz:a.dz}
}

export function median(w:World,r:Road,s:number){
  const p=along(r.xy,r.distance,s)
  let best=16, mid:Anchor|undefined, gap=0
  for(const o of w.streets.near(p.x,p.z,19)){
    if(o===r||o.kind!==0||!(o.flags&1))continue
    const k=closest(p.x,p.z,o.xy)
    if(k.distance<best && k.dx*p.dx+k.dz*p.dz<-.84 && (k.x-p.x)*p.dz-(k.z-p.z)*p.dx>7.7){
      best=k.distance
      mid={...p,x:(p.x+k.x)*.5,z:(p.z+k.z)*.5}
      gap=k.distance-.5*(r.width+o.width)
    }
  }
  if(!mid||gap<1.22||gap>5.92)return
  return {mid,gap}
}

const footing=[[0,0],...Array.from({length:8},(_,i)=>[.173*Math.cos(i*Math.PI/4),.173*Math.sin(i*Math.PI/4)])]
const cache=new WeakMap<World,StreetLighting>()

/** Build once, before streaming the neighbourhood into view. The walker, GLB,
 * portable collision meshes and rendered posts all use the same anchors. */
export function streetLighting(w:World):StreetLighting{
  const cached=cache.get(w)
  if(cached)return cached
  const fixtures:StreetLight[]=[],supports=new Spatial<StreetLight>(12),spans:StreetLighting['spans']=[]
  const {access,fairAccess}=sites(w)
  const paths=new Spatial<Ring>(24),keepClear=new Spatial<XZ & {distance:number}>(12)
  for(const ride of circuits(w)){
    if(!ride.onFoot||ride.walk?.level)continue
    for(let i=0;i+2<ride.path.length;i+=16){
      const span=ride.path.slice(i,i+18)
      paths.add(span,extent(span),.8)
    }
  }
  const reserve=(p:XZ,distance:number)=>keepClear.add({...p,distance},{minX:p.x,maxX:p.x,minZ:p.z,maxZ:p.z},distance)
  for(const p of w.points)if(['crossing','traffic_signals','stop','bus_stop'].includes(p.kind)){
    reserve(p,2.2)
    const q=w.road(p.x,p.z,19,true)
    if(!q)continue
    const dist=p.kind==='crossing'||p.kind==='traffic_signals'?2.13:1.06
    for(const side of [-1,1])reserve(offset(q.at,(q.road.width*.5+.55)*side),dist)
  }
  for(const p of featured)if(p.view.mode==='walk'&&!p.view.level)reserve(p.view,1.2)
  // Monument wings project beyond the narrow pedestal. Keep vertical shafts clear.
  reserve({x:-2065.23,z:1898.93},7.9)
  reserve({x:-250.41,z:-1698.54},5)
  reserve({x:-1289.92,z:-1768.92},4.2)
  reserve({x:-191.42,z:-1626.58},3.4)
  // The circular pedestrian ring has its own eight lamps on the planting plan.
  reserve({x:-963,z:-1603},28.66)

  const crowded=(p:XZ,min:number)=>supports.near(p.x,p.z,min).some(a=>
    (p.x-a.x)**2+(p.z-a.z)**2<min*min)
  function clear(p:XZ){
    const {x,z}=p
    if(Math.abs(x)>w.meta.width/2-.35||Math.abs(z)>w.meta.depth/2-.35||w.lake(x,z))return false
    if(keepClear.near(x,z).some(q=>(x-q.x)**2+(z-q.z)**2<q.distance**2))return false
    if(paths.near(x,z).some(r=>closest(x,z,r).distance<.79))return false
    if(access.blocked(x,z,.3)||fairAccess.blocked(x,z,.3)||access.height(x,z)>w.terrain.y(x,z)+.28)return false
    if(w.building(x,z))return false
    for(const [a,b] of footing){
      const surface=w.pavement.at(x+a,z+b)
      if(surface!==-1&&surface!==1&&surface!==3)return false
    }
    for(const b of w.structures.near(x,z,2.1)){
      if(hitsShop(w,b,x,z,.265,true))return false
      if(x<b.minX-.32||x>b.maxX+.32||z<b.minZ-.32||z>b.maxZ+.32)continue
      if(closest(x,z,b.xy,true).distance<.32||b.holes.some(r=>closest(x,z,r,true).distance<.32))return false
    }
    for(const i of w.forest.near(x,z,1.43)){
      const t=w.tree(i)
      if((t.x-x)**2+(t.z-z)**2<(trunkRadius(t)+.83)**2)return false
    }
    for(const road of w.streets.near(x,z)){
      if(road.kind===5)continue
      if(closest(x,z,road.xy).distance<road.width*.5+.23)return false
    }
    return true
  }
  const add=(p:Anchor,height:number,dual=false,power=false,road?:Road,station=0,bank=0,records=0)=>{
    const a:StreetLight={...p,...lampShape(height,dual,power),road,station,bank,records}
    fixtures.push(a)
    supports.addPoint(a,p.x,p.z)
  }
  function fit(r:Road,s:number,side:number,records:number){
    if(!r||r.length<2)return
    const orla=r.name.includes('Getúlio Vargas'),main=r.kind<=1
    const width=r.width*.5+(main?.58:.475)
    // Shift along this kerb only. Never flip an obstructed post to the other bank.
    for(const delta of [0,1.38,-1.38,2.85,-2.85]){
      const at=s+delta
      if(at<0||at>r.length)continue
      const island=side<0&&r.kind===0&&(r.flags&1)?median(w,r,at):undefined
      const p=island?island.mid:offset(along(r.xy,r.distance,at),width*side)
      if(crowded(p,records?5.3:18))return
      if(!clear(p))continue
      const power=!island&&!orla&&!(r.flags&8)&&r.kind<=2
      p.dx*=side;p.dz*=side
      add(p,island?9.35:power?10.29:7.4,!!island,power,r,at,side,records)
      return
    }
  }
  for(const [i,s,side,records] of w.lightHints)fit(w.roads[i],s*.1,side,records)
  // Only fill larger gaps. These lamps, including footpaths, always have records=0.
  for(const r of w.roads){
    if(r.kind>2||r.length<18||r.flags&2)continue
    const count=Math.ceil((r.length-12)/(r.kind<=1?35:38))
    for(let j=0;j<count;j++){
      const s=r.length*(j+.5)/count,a=along(r.xy,r.distance,s)
      const side=r.name.includes('Getúlio Vargas')&&((a.x+470)*-a.dz+(a.z+516)*a.dx)<0?-1:1
      if(crowded(a,24.5))continue
      fit(r,s,side,0)
    }
  }
  if(w.olhos.length){
    const d=lengths(w.olhos),len=d.at(-1)!,n=Math.round(len/24.3)
    for(let i=0;i<n;i++){
      const p=offset(along(w.olhos,d,(i+.071)*len/n),-1.554)
      if(!crowded(p,6)&&clear(p))add({...p,dx:-p.dx,dz:-p.dz},5.27)
    }
  }
  const d=lengths(w.circuit)
  for(let s=6;s<d.at(-1)!;s+=32){
    const p=offset(along(w.circuit,d,s),3.63)
    if(p.x>-1216&&p.x< -1152&&p.z>=-429&&p.z< -341)continue
    if(!crowded(p,6)&&clear(p))add(p,5.47)
  }
  // Wires are illustrative. Continue along the same road and bank only.
  const rows=new Map<Road,StreetLight[]>()
  for(const lamp of fixtures)if(lamp.power&&lamp.road){
    const row=rows.get(lamp.road)??[]
    row.push(lamp)
    rows.set(lamp.road,row)
  }
  for(const row of rows.values()){
    row.sort((a,b)=>a.bank-b.bank||a.station-b.station)
    for(let i=1;i<row.length;i++){
      const a=row[i-1],b=row[i]
      if(a.bank!==b.bank||b.station-a.station>49||a.dx*b.dx+a.dz*b.dz<.74)continue
      const mid={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5}
      if(w.building(mid.x,mid.z))continue
      spans.push([a,b])
    }
  }
  const result={fixtures,supports,spans}
  cache.set(w,result)
  return result
}
