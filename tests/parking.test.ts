import test from 'node:test'
import assert from 'node:assert/strict'
import { localWorld } from '../tools/local.ts'
import { Observer } from '../src/navigation/observer.ts'
import { loadLocation,shareLocation } from '../src/navigation/links.ts'
import { Survey } from '../src/world/survey.ts'
import { parking,parkingId } from '../src/world/parking.ts'
import { carPoint,carClearance,vehicleTypes,mountCar } from '../src/world/vehicle.ts'
import { collisionTile } from '../src/world/collision.ts'
import { sectors } from '../src/render/city.ts'
import type { V } from '../src/render/batch.ts'

const w=await localWorld(),survey=new Survey(w)
const {cars,index}=parking(w)
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]

test('carroceria rígida, suspensão independente e quatro apoios no pavimento',()=>{
  assert.equal(parking(w),survey.parking)
  assert.ok(cars.length>1500)
  assert.equal(new Set(cars.map(c=>c.type)).size,3)
  assert.equal(new Set(cars.map(parkingId)).size,cars.length)
  assert.equal(Array.from(index.unique()).length,cars.length)
  let uneven=0
  for(const c of cars){
    const {length,width,radius}=vehicleTypes[c.type]
    assert.equal(c.wheels.length,4)
    const axes=[c.forward,c.up,c.right]
    for(const a of axes)for(const b of axes)assert.ok(Math.abs(dot(a,b)-Number(a===b))<1e-9)
    assert.ok(c.up[1]>=.968&&Math.abs(c.right[1])<=.117)
    for(const q of c.wheels){
      const [x,y,z]=q.contact
      assert.ok(Math.abs(survey.floor(x,z)-y)<1e-8)
      assert.equal(survey.pavingAt(x,z),0)
      assert.ok(Math.abs(q.travel)<=.042)
      if(Math.abs(q.travel)>.005)uneven++
      for(let j=0;j<3;j++)assert.ok(Math.abs(q.hub[j]-q.contact[j]-radius*c.up[j])<1e-8)
    }
    assert.ok(Math.abs(c.wheels.reduce((sum,q)=>sum+q.travel,0))<1e-9)
    for(const s of [-1,1])for(const t of [-1,1])for(const h of [.19,.694,.81]){
      const [x,,z]=carPoint(c,s*length/2,h,t*width/2)
      assert.equal(survey.pavingAt(x,z),0)
    }
    assert.ok(carClearance(c,c.x,c.z)<-.6&&!survey.canStand(c.x,c.z))
    assert.ok(!index.near(c.x,c.z,5.31).some(p=>p!==c&&Math.hypot(c.x-p.x,c.z-p.z)<5.31))
  }
  assert.ok(uneven>100)
  const car=mountCar(w,1,1,-3,4,0,0,78)
  assert.ok(car.wheels.every(q=>q.contact[1]===78&&q.travel===0))
  assert.throws(()=>mountCar(w,0,0,0,0,0),/direção/)
})

test('cada sólido de rua tem um setor, identificação e faces para fora',()=>{
  const options={roads:false,terrain:false,buildings:false,landmarks:false,relative:true}
  const expected=new Map(cars.map(c=>[parkingId(c),c]))
  for(const tile of sectors(w,1024)){
    assert.equal(collisionTile(w,tile,options).indices.length,0)
    const {ranges,positions:p,indices,offset}=collisionTile(w,tile,{...options,cars:true})
    for(const r of ranges){
      assert.equal(r.layer,'car')
      assert.equal(r.count,60)
      const c=expected.get(r.id!)
      assert.ok(c)
      expected.delete(r.id!)
      const [x,y,z]=carPoint(c,0,.6,0)
      for(let i=r.start;i<r.start+r.count;i+=3){
        const a=3*indices[i],b=3*indices[i+1],d=3*indices[i+2]
        const u=p[b]-p[a],v=p[b+1]-p[a+1],s=p[b+2]-p[a+2]
        const f=p[d]-p[a],g=p[d+1]-p[a+1],h=p[d+2]-p[a+2]
        assert.ok(dot([v*h-s*g,s*f-u*h,u*g-v*f],[p[a]+offset.x-x,p[a+1]-y,p[a+2]+offset.z-z])>0)
      }
    }
  }
  assert.equal(expected.size,0)
})

test('ocultar os carros de rua abre o caminho e acompanha o link',()=>{
  const nav=new Observer(w),c=cars.find(c=>c.seed===45134)!
  const restore=()=>loadLocation(new URL(shareLocation(nav,10)).searchParams,w).cars
  assert.equal(restore(),true)
  assert.ok(!nav.survey.canStand(c.x,c.z))
  nav.survey.cars=false
  assert.equal(restore(),false)
  assert.ok(nav.survey.canStand(c.x,c.z))
  assert.ok(!survey.canStand(c.x,c.z))
})
