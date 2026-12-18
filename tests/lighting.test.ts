import test from 'node:test'
import assert from 'node:assert/strict'
import { localWorld } from '../tools/local.ts'
import { streetLighting } from '../src/world/lighting.ts'
import { Survey } from '../src/world/survey.ts'
import { closest } from '../src/world/geo.ts'
import { collisionTile } from '../src/world/collision.ts'
import { sectors } from '../src/render/city.ts'
import { StreetKit,place } from '../src/render/streets.ts'
import { streetPole } from '../src/render/furniture.ts'
import { Batch, Mat } from '../src/render/batch.ts'
import { lightTexture } from '../src/render/night.ts'

const w=await localWorld(),survey=new Survey(w)
const {fixtures,supports,spans}=streetLighting(w)

test('os pontos municipais foram agrupados por estação e margem antes do ajuste de calçada',()=>{
  assert.equal(streetLighting(w),survey.lighting)
  assert.equal(w.lightHints.length,8859)
  assert.equal(w.lightHints.reduce((n,p)=>n+p[3],0),9318)
  const seen=new Set<string>()
  for(const [i,s,bank,n] of w.lightHints){
    const r=w.roads[i]
    assert.ok(r&&r.kind<5&&s>=0&&s*.1<=r.length+.051)
    assert.ok(Math.abs(bank)===1&&n>=1&&n<=4)
    for(const delta of [0,1.38,-1.38,2.85,-2.85])seen.add([r.id,s+Math.round(100*delta)/10,bank,n].join('/'))
  }
  const mapped=fixtures.filter(p=>p.records)
  assert.ok(mapped.length>=8200&&fixtures.length<10300)
  assert.ok(mapped.reduce((n,p)=>n+p.records,0)>=8600)
  for(const p of mapped)assert.ok(seen.has([p.road!.id,Math.round(p.station*100)/10,p.bank,p.records].join('/')))
  for(const [a,b] of spans){
    assert.ok(a.power&&b.power&&a.bank===b.bank&&a.road===b.road)
    assert.ok(b.station>a.station&&b.station-a.station<=49)
  }
})

test('as hastes deixam livre o asfalto, as ciclovias e os passeios de visita',()=>{
  const kit=new StreetKit(w)
  assert.equal(Array.from(supports.unique()).length,fixtures.length)
  assert.equal(Array.from(kit.items.unique()).filter(i=>i.post).length,fixtures.length)
  for(const p of fixtures){
    const {x,z}=p
    assert.ok(!w.building(x,z)&&!w.lake(x,z)&&!survey.canStand(x,z,.05))
    assert.ok(kit.poles.near(x,z).includes(p))
    assert.ok(!supports.near(x,z,5.3).some(q=>p!==q&&Math.hypot(x-q.x,z-q.z)<5.299))
    for(const r of w.streets.near(x,z)){
      if(r.kind!==5)assert.ok(closest(x,z,r.xy).distance>=r.width*.5+.229)
    }
    for(let j=-1;j<8;j++){
      const dx=j<0?0:p.radius*Math.cos(Math.PI*j/4),dz=j<0?0:p.radius*Math.sin(Math.PI*j/4)
      assert.ok([-1,1,3].includes(survey.pavingAt(x+dx,z+dz)),p.road?.name)
    }
  }
})

test('o braço aponta para a via e a malha mais leve também tem luz',()=>{
  for(const p of fixtures.filter((_,i)=>i%59===0)){
    assert.ok(Math.abs(Math.hypot(p.dx,p.dz)-1)<1e-6)
    if(p.road&&!p.dual){
      const at=closest(p.x,p.z,p.road.xy)
      assert.ok((at.x-p.x)*p.dz-(at.z-p.z)*p.dx>0)
    }
    for(const simple of [true,false]){
      const b=new Batch()
      streetPole(place(b,w,p),p,simple)
      const lamps:number[]=[]
      for(let i=0;i<b.count;i++)if(b.surface[i*4+3]===Mat.Lamp)lamps.push(i)
      assert.equal(lamps.length,p.dual?48:24)
      const x=lamps.slice(0,24).reduce((s,i)=>s+b.positions[i*3],0)/24
      const z=lamps.slice(0,24).reduce((s,i)=>s+b.positions[i*3+2],0)/24
      assert.ok(Math.hypot(x-p.x-p.dz*p.reach,z-p.z+p.dx*p.reach)<.0001)
    }
  }
})

test('colisão de poste é opcional e tem um único proprietário entre os setores do jogo',()=>{
  const options={roads:false,terrain:false,buildings:false,landmarks:false,relative:true}
  const tiles=sectors(w,512)
  assert.equal(collisionTile(w,tiles[0],options).indices.length,0)
  const ids=new Set()
  for(const t of tiles){
    const m=collisionTile(w,t,{...options,posts:true})
    assert.ok(m.ranges.every(r=>r.layer==='post'))
    assert.equal(m.positions.length%54,0)
    for(let i=0;i<m.positions.length;i+=54){
      const a=m.positions,x=m.offset.x+(a[i]+a[i+24])*.5,z=m.offset.z+(a[i+2]+a[i+26])*.5
      const p=supports.near(x,z,.01).find(k=>Math.hypot(k.x-x,k.z-z)<.0001)
      assert.ok(p&&!ids.has(p))
      assert.ok(Math.abs(a[i+4]-w.terrain.y(x,z)-p.height)<.0001)
      ids.add(p)
    }
  }
  assert.equal(ids.size,fixtures.length)
})

test('campo noturno respeita a tangente da via, o sentido de Z e a altitude local',()=>{
  const tex=lightTexture(w,[{x:301,z:-360,r:24,direction:0}],2048)
  const {width,height,data}=tex.image
  assert.ok(data)
  const at=(x:number,z:number)=>{
    const i=Math.floor((x/w.meta.width+.5)*width),j=Math.floor((.5-z/w.meta.depth)*height)
    const k=(j*width+i)*4
    return Array.from(data.slice(k,k+4))
  }
  assert.ok(width<=2048&&height<=2048)
  assert.ok(at(301,-360)[0]>206&&at(301,360)[0]===0)
  assert.ok(at(311,-360)[0]>at(301,-350)[0])
  assert.ok(at(294,-360)[1]>128&&at(307,-360)[1]<128)
  assert.ok(at(301,-367)[2]>128&&at(301,-353)[2]<128)
  assert.ok(Math.abs(at(301,-360)[3]-32-w.terrain.y(301,-360))<1.5)
  tex.dispose()
})
