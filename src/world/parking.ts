import { featured } from '../navigation/places.ts'
import { circuits } from '../navigation/rides.ts'
import { sites } from '../render/sites/index.ts'
import { pavingLifts, trunkRadius, type World, type Road } from './data.ts'
import { fairPlan, getulio } from './fair.ts'
import { Spatial, along, closest, extent, random, type Ring, type XZ } from './geo.ts'
import { offset, streetLighting } from './lighting.ts'
import { carClearance, carPoint, mountCar, vehicleTypes, type CarMount } from './vehicle.ts'

export type ParkedCar=CarMount & {road:Road;station:number;seed:number;color:number}
export type Parking={cars:ParkedCar[];index:Spatial<ParkedCar>}
export const parkingId=(c:ParkedCar)=>c.road.id+'@'+c.station.toFixed(3)
const colors=[0xe9e7dc,0x4c5b63,0xb7b6ad,0xdedfe1,0xb6362b,0x383f48,0xedece4,0x304c69,0x827b6b,0x373837]
const cache=new WeakMap<World,Parking>()

/** Street set dressing only. No location is an assertion about an actual
 * vehicle, its owner or permission to park. The hotel and square forecourts
 * contain their own cars, already part of the landmark geometry. */
export function parking(w:World):Parking{
  const hit=cache.get(w)
  if(hit)return hit
  const index=new Spatial<ParkedCar>(16),cars:ParkedCar[]=[]
  const {access,fairAccess}=sites(w),fair=fairPlan(w)
  const {supports}=streetLighting(w)
  const paths=new Spatial<Ring>(24),reserve=new Spatial<XZ>(16)
  for(const ride of circuits(w)){
    if(!ride.onFoot||ride.walk?.level)continue
    for(let i=0;i+2<ride.path.length;i+=16){
      const p=ride.path.slice(i,i+18)
      paths.add(p,extent(p),3.31)
    }
  }
  for(const p of featured)if(p.view.mode==='walk'&&!p.view.level)reserve.addPoint(p.view,p.view.x,p.view.z)
  for(const p of w.points)if(['crossing','traffic_signals','stop','bus_stop'].includes(p.kind))reserve.addPoint(p,p.x,p.z)

  function attempt(r:Road,s:number,seed:number,color:number,side=1){
    if(s<5||s>r.length-5||r.id===getulio&&s>=fair.start-4&&s<=fair.end+4)return false
    const p=offset(along(r.xy,r.distance,s),side*(r.width*.5-1.095)),{x,z}=p
    if(index.near(x,z,5.31).some(q=>Math.hypot(q.x-x,q.z-z)<5.31))return false
    if(reserve.near(x,z,5.11).some(q=>Math.hypot(q.x-x,q.z-z)<5.11))return false
    if(paths.near(x,z).some(q=>closest(x,z,q).distance<3.24))return false
    if(w.road(x,z,4,true)?.road!==r)return false
    for(const other of w.streets.near(x,z,10)){
      if(other===r||other.kind>6)continue
      if(closest(x,z,other.xy).distance<other.width*.5+(other.kind>=5?1.24:4.02))return false
    }
    const c=mountCar(w,x,z,p.dx*side,p.dz*side,seed,pavingLifts[0])
    if(c.up[1]<.968||Math.abs(c.right[1])>.117)return false
    if(c.wheels.some(q=>Math.abs(q.travel)>.042||w.pavement.at(q.contact[0],q.contact[2])!==0))return false
    if(supports.near(x,z,3.5).some(a=>carClearance(c,a.x,a.z)<a.radius+.32))return false
    for(const i of w.forest.near(x,z,3.5)){
      const a=w.tree(i)
      if(carClearance(c,a.x,a.z)<trunkRadius(a)+.32)return false
    }
    const {length:l,width:d}=vehicleTypes[c.type]
    // Leave a continuous passage between the passenger doors and walls
    // that run right up to the street in the municipal footprint layer.
    for(const building of w.structures.near(x,z,4.8)){
      for(const s of [-l*.42,0,l*.42]){
        const [u,,v]=carPoint(c,s,.69,0)
        if(closest(u,v,building.xy,true).distance<2.21)return false
      }
    }
    // Check the bumper and door corners as well as the contact patches.
    // A tight bend can bring the body over the kerb with four wheels on asphalt.
    for(const s of [-l*.5,-.25*l,0,.25*l,l*.5]){
      const [u,,v]=carPoint(c,s,.6,0)
      if(access.blocked(u,v,1.061)||fairAccess.blocked(u,v,1.061))return false
      if(Number.isFinite(access.height(u,v)))return false
      for(const t of [-d*.5-.047,d*.5+.047]){
        const [a,low,b]=carPoint(c,s,.155,t)
        if(w.pavement.at(a,b)!==0||w.lake(a,b)||w.building(a,b)||low-w.terrain.y(a,b)<.11)return false
        const [i,,j]=carPoint(c,s,.871,t)
        if(w.pavement.at(i,j)!==0)return false
      }
    }
    const car={...c,road:r,station:s,seed,color}
    index.addPoint(car,x,z)
    cars.push(car)
    return true
  }
  for(const r of w.roads){
    // A row of cars appears between the trees on Avenida das Palmeiras.
    if(r.id===30072216){
      for(const [s,color] of [[94,0xe4ded4],[101,0xbb3329],[116,0xcfd3da],[123,0xd7d4c2],[145,0x506070],[162,0x9eafb1],[183,0x31303a]]){
        attempt(r,s,s,color,-1)
      }
    }
    if(r.kind!==2||r.length<18||r.flags&2||r.width<6.25)continue
    const count=Math.ceil((r.length-12)/38),rng=random(r.id)
    for(let j=0;j<count;j++){
      const s=r.length*(j+.5)/count-5.58
      if(s<=4.42||rng()>=.24)continue
      const seed=Math.floor(rng()*65535)
      for(const shift of [0,3.3,-3.3,6.6,-6.6]){
        if(attempt(r,s+shift,seed,colors[seed%colors.length]))break
      }
    }
  }
  const value={cars,index}
  cache.set(w,value)
  return value
}
