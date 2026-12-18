import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { localWorld } from '../tools/local.ts'
import { Crowns, crownParts, parseCrowns } from '../src/render/crowns.ts'
import { Grass } from '../src/render/grass.ts'
import type { Lighting } from '../src/render/light.ts'
import { GroundCover } from '../src/world/cover.ts'
import { sectors } from '../src/render/city.ts'
import { Survey } from '../src/world/survey.ts'
import { trunkRadius } from '../src/world/data.ts'
import { collisionTile } from '../src/world/collision.ts'

const buf=await readFile('public/arte/arvores.bin.gz')
const bytes=Uint8Array.from(buf).buffer
const world=localWorld()

test('três copas preservam vértices, índices, casca, galhos e folhas',async()=>{
  const all=await crownParts(bytes)
  assert.equal(all.length,3)
  for(const g of all){
    const p=g.getAttribute('position'),a=g.getAttribute('profile')
    const layers=new Set()
    for(let j=0;j<p.count;j++){
      assert.ok(Math.abs(p.getX(j))<1&&Math.abs(p.getY(j))<1&&Math.abs(p.getZ(j))<1)
      layers.add(Math.round(a.getZ(j)*32767))
    }
    assert.equal(p.count,a.count)
    assert.deepEqual(layers,new Set([0,1,2]))
    assert.ok(g.index!.array.every(i=>i<p.count))
    assert.ok(g.index!.count>3000&&g.index!.count<30000)
    g.dispose()
  }
  assert.throws(()=>parseCrowns(bytes.slice(0,4)))
  assert.throws(()=>parseCrowns(new ArrayBuffer(512)))
})

test('troncos, passeio e colisores de terreno usam a mesma implantação, inclusive nos jardins',async()=>{
  const w=await world,s=new Survey(w),all=sectors(w,256)
  const tile=all.find(c=>c.canopy.includes(-5))!
  const t=w.tree(-5)
  assert.equal(s.canStand(t.x,t.z),false)
  assert.equal(s.canStand(t.x,t.z+trunkRadius(t)+.37),true)
  const set=new Set(all.flatMap(t=>t.canopy))
  const visible=new Set(w.forest.near(0,0,Math.max(w.meta.width,w.meta.depth)/2))
  assert.equal(visible.size,set.size)
  for(const j of set)assert.ok(visible.has(j))
  const patch=collisionTile(w,tile,{terrain:false,roads:false,buildings:false,trunks:true})
  assert.deepEqual(patch.ranges.map(r=>r.layer),['trunk'])
  assert.equal(patch.indices.length,tile.canopy.length*28*3)
  assert.ok(patch.positions.every(Number.isFinite))
  const trees=new Crowns(await crownParts(bytes))
  for(const radius of [0,29,48,64]){
    const eye=new Vector3(-2301.92,6.74,363.81)
    trees.refresh(w,eye,radius)
    const n=trees.parts.reduce((n,t)=>n+t.instanceCount,0)
    if(radius)assert.ok(n>10)
    else assert.equal(n,0)
    for(const [j,t] of trees.parts.entries())for(let k=0;k<t.instanceCount;k++){
      assert.equal(t.getAttribute('seed').getX(k)%3,j)
      assert.ok(t.getAttribute('home').getW(k)>0)
    }
    eye.y=298
    trees.refresh(w,eye,radius)
    assert.ok(trees.parts.every(p=>p.instanceCount===0))
  }
  trees.dispose()
})

test('os dois canais do solo preservam o norte, os centros, a água e a mistura em bordas',()=>{
  const c=new GroundCover(Uint8Array.of(0xf0,0x0f,0,0xff),8,8)
  assert.equal(c.at(-2,-2)?.vegetation,1)
  assert.equal(c.at(2,-2)?.earth,1)
  assert.equal(c.at(-2,2)?.paving,1)
  assert.deepEqual(c.at(0,-2),{vegetation:.5,earth:.5,paving:0})
  assert.equal(c.at(-4,-4)?.vegetation,1)
  assert.equal(c.at(2,2),undefined)
  assert.equal(c.at(4,-2),undefined)
  assert.deepEqual([...c.channels().data],[255,0,0,255,0,0,187,68])
  assert.deepEqual([...c.channels(1).data],[111,81])
  assert.throws(()=>new GroundCover(Uint8Array.of(0xab),4,4))
  assert.throws(()=>new GroundCover(new Uint8Array(5),8,8))
})

test('solo aberto, mata e vias têm prioridade correta mesmo com texturas reduzidas',async()=>{
  const w=await world,s=new Survey(w),cover=w.cover!
  assert.equal(cover.bytes.length,2240*1344)
  assert.ok(s.inspect(453,-2003).cover!.earth>.9)
  assert.ok(s.inspect(656,-2097).cover!.vegetation>.9)
  // A mapped building, landmark, street or lake takes precedence over the blend.
  for(const [x,z] of [[-409,-1657],[534,-2097],[-1940.21,1026.19],[-280,-640]]){
    assert.equal(s.inspect(x,z).cover,undefined)
  }
  const {data,width,height}=cover.channels(2048)
  assert.deepEqual([width,height,data.length],[1120,672,2*1120*672])
  for(let j=0;j<height;j+=17)for(let i=0;i<width;i+=13){
    const c=cover.at(8*i+4-w.meta.width/2,8*j+4-w.meta.depth/2)
    if(!c)continue
    const a=2*(j*width+i)
    assert.ok(Math.abs(data[a]/255-c.vegetation)<.002)
    assert.ok(Math.abs(data[a+1]/255-c.earth)<.002)
    assert.ok(Math.abs(1-c.vegetation-c.earth-c.paving)<1e-9)
  }
})

test('o capim mantém as raízes no relevo, respeita passeios e reaparece nos mesmos pontos',async()=>{
  const w=await world,s=new Survey(w),grass=new Grass(w,{} as Lighting),g=grass.geometry
  const home=g.getAttribute('home')
  const at=(x:number,z:number)=>new Vector3(x,w.terrain.y(x,z)+1.72,z)
  const pos=at(657,-2097)
  grass.update(pos,2,true)
  assert.ok(g.instanceCount>2500&&grass.mesh.visible)
  const initial=home.array.slice(0,g.instanceCount*4)
  grass.update(pos,0,true)
  assert.ok(!g.instanceCount&&!grass.mesh.visible)
  grass.update(pos,2,false)
  assert.equal(g.instanceCount,0)
  grass.update(pos.clone().setY(693),3,true)
  assert.equal(g.instanceCount,0)
  for(const [x,z] of [[-1941,1026],[121,-590],[-2092,362],[-1174,-389],[2250,-1760],[657,-2097]]){
    grass.update(at(x,z),2,true)
    assert.ok(g.instanceCount<=home.count)
    for(let i=0;i<g.instanceCount;i++){
      const a=home.getX(i),d=home.getZ(i)
      assert.ok(Math.abs(w.terrain.y(a,d)-home.getY(i))<.001)
      assert.ok(!w.building(a,d)&&!w.lake(a,d))
      for(const [u,v] of [[0,0],[.26,.26],[-.26,.26],[-.26,-.26],[.26,-.26]]){
        assert.equal(s.pavingAt(a+u,d+v),-1)
        assert.equal(s.access.height(a+u,d+v),-Infinity)
      }
    }
  }
  assert.deepEqual(home.array.slice(0,g.instanceCount*4),initial)
  grass.dispose()
})
