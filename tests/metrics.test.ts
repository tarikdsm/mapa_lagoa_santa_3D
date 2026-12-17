import test from 'node:test'
import assert from 'node:assert/strict'
import { measureBuilding, dimensions } from '../src/world/metrics.ts'
import { curvature } from '../src/world/survey.ts'
import { Ground, lengths, rad } from '../src/world/geo.ts'
import type { Building } from '../src/world/data.ts'
import { localWorld } from '../tools/local.ts'
import { collisionTile } from '../src/world/collision.ts'
import { sectors } from '../src/render/city.ts'

const w=await localWorld()

test('setores de colisão reproduzem o relevo e os edifícios da MG-010 com índices completos',()=>{
  assert.throws(()=>sectors(w,0),RangeError)
  const tiles=sectors(w,256)
  assert.equal(tiles.length,735)
  const t=tiles.find(tile=>tile.buildings.some(b=>b.uid==='ls-igreja'))!
  const mesh=collisionTile(w,t)
  assert.ok(mesh.ranges.some(r=>r.id==='ls-igreja'))
  const v=mesh.positions
  let idx=0
  for(const range of mesh.ranges){
    assert.equal(range.start,idx)
    assert.ok(range.count>0&&range.count%3===0)
    for(let i=idx;i<idx+range.count;i+=3){
      const a=3*mesh.indices[i],b=3*mesh.indices[i+1],c=3*mesh.indices[i+2]
      assert.ok(Math.max(a,b,c)<v.length)
      if(range.layer==='terrain'){
        const y=w.terrain.y(v[a],v[a+2])
        assert.ok(Math.abs(y-v[a+1])<.00001)
        assert.ok((v[b+2]-v[a+2])*(v[c]-v[a])-(v[b]-v[a])*(v[c+2]-v[a+2])>0)
      }
    }
    idx+=range.count
  }
  assert.equal(idx,mesh.indices.length)
  const ground=collisionTile(w,t,{roads:false,buildings:false})
  assert.equal(ground.indices.length,32*32*6)
})

test('prisma com pátio sobre ladeira plana integra o volume até a superfície inclinada',()=>{
  const ground=new Ground(new Int16Array([-100,0,100, -100,0,100, -100,0,100]),16,16,8)
  const building:Building={...w.buildings[0],x:0,z:0,base:-2,top:6,roof:2,kind:2,
    uid:'test',source:3,xy:[-7,-5,7,-5,7,5,-7,5],holes:[[-1,-2,-1,2,1,2,1,-2]]}
  const p=measureBuilding(ground,building)
  assert.equal(p.length,14)
  assert.equal(p.width,10)
  assert.equal(p.perimeter,48)
  assert.equal(p.footprint,132)
  assert.ok(Math.abs(p.cover-132)<1e-7)
  assert.ok(Math.abs(p.cubic-792)<1e-7)
  // Force one half below ground. Positive clipping gives a triangular prism
  // over half the outer rectangle, minus the similar strip in the courtyard.
  const q=measureBuilding(ground,{...building,top:0})
  assert.ok(Math.abs(q.cubic-(7*10*.875*.5-1*4*.125*.5))<1e-7)
})

test('a orientação de planta independe dos eixos cartesianos',()=>{
  const angle=32.4*rad,dx=Math.sin(angle),dz=-Math.cos(angle)
  const rect=[[-7,-2],[7,-2],[7,2],[-7,2]].flatMap(([a,b])=>[a*dx-b*dz,a*dz+b*dx])
  const m=dimensions(rect)
  assert.ok(Math.abs(m.bearing-32.4)<.00001)
  assert.ok(Math.abs(m.length-14)<.00001&&Math.abs(m.width-4)<.00001)
  const point=w.coords.gps(0,0)
  const n=w.coords.fromGPS(point.lat+.0001,point.lon)
  const az=w.coords.trueBearing(0,0,Math.atan2(n.x,-n.z)/rad)
  assert.ok(Math.min(az,360-az)<.001)
})

test('raio circunscrito recupera curva de 50 m e o sentido da trajetória',()=>{
  for(const direction of [-1,1]){
    const xy=[]
    for(let j=0;j<=20;j++){
      const a=(j-10)*.025
      xy.push(direction*50*(1-Math.cos(a)),-50*Math.sin(a))
    }
    const distance=lengths(xy)
    const r={...w.roads[0],xy,distance,length:distance.at(-1)!}
    const c=curvature(r,distance[10],distance[8])!
    assert.ok(Math.abs(c.radius!-50)<1e-6)
    assert.equal(Math.sign(c.turn),direction)
    assert.equal(curvature(r,0),undefined)
  }
})

test('todas as edificações têm área e volume positivos, incluindo coberturas recortadas',()=>{
  for(const b of w.buildings){
    const v=measureBuilding(w.terrain,b)
    assert.ok(v.footprint>0&&v.cover+.005>=v.footprint,b.uid)
    assert.ok(v.width>0&&v.length*v.width+.005>=v.footprint,b.uid)
    assert.ok(Number.isFinite(v.cubic)&&v.cubic>0,b.uid)
  }
})
