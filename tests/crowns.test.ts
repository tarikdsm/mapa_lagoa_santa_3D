import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { localWorld } from '../tools/local.ts'
import { Crowns, crownParts, parseCrowns } from '../src/render/crowns.ts'
import { sectors } from '../src/render/city.ts'
import { Survey } from '../src/world/survey.ts'
import { trunkRadius } from '../src/world/data.ts'
import { collisionTile } from '../src/world/collision.ts'

const buf=await readFile('public/arte/arvores.bin.gz')
const bytes=Uint8Array.from(buf).buffer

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
  const w=await localWorld(),s=new Survey(w),all=sectors(w,256)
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
