import test from 'node:test'
import assert from 'node:assert/strict'
import { localWorld } from '../tools/local.ts'
import { frontage, facadeView, hitsShop, shopPlan, activities } from '../src/world/frontage.ts'
import { Survey } from '../src/world/survey.ts'
import { Ground, closest, extent, inside, rad } from '../src/world/geo.ts'
import { profile } from '../src/world/roofs.ts'
import { collisionTile } from '../src/world/collision.ts'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import type { Packed } from '../src/world/data.ts'
import { replaced, screenedFronts } from '../src/world/landmark-ids.ts'
import { StreetKit } from '../src/render/streets.ts'
import { sectors } from '../src/render/city.ts'
import { Batch, Frame, Mat } from '../src/render/batch.ts'
import { storefront } from '../src/render/storefront.ts'
import { dress } from '../src/render/houses.ts'
import { symbols, signStart } from '../src/render/lettering.ts'

const w=await localWorld(),survey=new Survey(w),kit=new StreetKit(w)

// A real shop may supersede a CNEFE hint or hide its street-facing wall.
// Compare against the source before World applies the site overrides.
function expectedFronts(){
  const {fronts,buildings}:Packed=JSON.parse(gunzipSync(readFileSync('public/data/cidade.json.gz')).toString('utf8'))
  assert.ok(fronts&&fronts.length===buildings.length)
  assert.equal(fronts.filter(f=>f[3]).length,238)
  assert.equal(fronts.filter(f=>f[1]>=0).length,22778)
  assert.equal(fronts.filter(f=>f[1]<0&&f[0]>=0).length,7445)
  const visible=fronts.filter(([edge],i)=>{
    const uid=buildings[i][8]
    return edge>=0&&buildings[i][5]!==3&&!replaced.has(uid)&&!screenedFronts.has(uid)
  })
  return {
    signs:visible.filter(f=>f[3]).length,
    street:visible.filter(f=>f[1]>=0).length,
    yard:visible.filter(f=>f[1]<0).length
  }
}
const expected=expectedFronts()

test('a fundação considera o pico interno, os furos e a diagonal noroeste–sudeste',()=>{
  const g=new Ground(new Int16Array([0,0,0,0,800,0,0,0,0]),16,16,8)
  const range=(xy:number[],holes:number[][]=[])=>g.range({...extent(xy),xy,holes})
  const square=[-6,-6,6,-6,6,6,-6,6]
  assert.deepEqual(range(square),{low:0,high:8})
  assert.equal(range(square,[[-2,-2,-2,2,2,2,2,-2]]).high,6)
  // None of these corners reaches the ridge. The oblique edge crosses it.
  const shell=[-7.5,-4,-4,-7.5,-6,-7.5]
  assert.ok(Math.abs(range(shell).high-2.25)<1e-9)
  for(const b of w.buildings){
    if(replaced.has(b.uid))continue
    const h=profile(b)
    assert.ok(b.highGround!>=b.base+.7-1e-8)
    assert.ok(h.min-b.highGround!>=(h.planes.length>1?2.26:2.18)-1e-8,b.uid)
  }
})

test('cada frente tem uma normal exterior, uma parede válida e uma vista coerente com a rua',()=>{
  let publicCount=0,yards=0,hints=0,sidewalks=0
  const categories=new Set<string>()
  for(const b of w.buildings){
    const f=frontage(w,b)
    if(!f)continue
    const {x,z,dx,dz,width,depth,bearing}=f
    assert.ok(width>=2.5-1e-8&&depth>=.16&&depth<=12)
    assert.ok(f.edge>=0&&f.edge<b.xy.length/2)
    assert.ok(inside(x-dz*.03,z+dx*.03,b)&&!inside(x+dz*.03,z-dx*.03,b))
    assert.ok(bearing>=0&&bearing<360)
    if(!f.street){
      assert.equal(f.road,-1)
      assert.equal(facadeView(survey,b),undefined)
      assert.equal(f.activity,undefined)
      yards++;continue
    }
    publicCount++
    assert.ok(f.street.kind<5)
    const at=closest(x,z,f.street.xy)
    assert.ok(((at.x-x)*dz-(at.z-z)*dx)/at.distance>.5399)
    const v=facadeView(survey,b,1.6,kit.poles)
    assert.ok(v,b.uid)
    assert.ok(survey.canStand(v.x,v.z,.39))
    const distance=Math.hypot(v.x-x,v.z-z)
    const dot=((x-v.x)*Math.sin(v.yaw*rad)-(z-v.z)*Math.cos(v.yaw*rad))/distance
    assert.ok(dot>.999999&&distance>=2.8&&v.mode==='walk')
    assert.ok(v.fov!>=23&&v.fov!<=74)
    if(survey.pavingAt(v.x,v.z)===1)sidewalks++
    if(f.activity){
      assert.ok(Object.hasOwn(activities,f.activity))
      categories.add(f.activity)
      const phone=facadeView(survey,b,.47,kit.poles)
      assert.ok(phone&&survey.canStand(phone.x,phone.z,.39))
      hints++
    }
  }
  assert.equal(publicCount,expected.street)
  assert.equal(yards,expected.yard)
  assert.ok(sidewalks>21000)
  assert.equal(hints,expected.signs)
  assert.deepEqual([...categories].sort(),[...symbols].sort())
})

test('as vitrines, placas e toldos cabem no espaço livre e os postes ficam de fora',()=>{
  let signs=0,shops=0
  for(const b of w.buildings){
    const wall=frontage(w,b)
    if(!wall)continue
    const {x,z,width,dx,dz,depth,activity}=wall
    const y=w.terrain.y(x,z),h=profile(b).min-y
    const plan=shopPlan(b,width,h)
    if(activity)assert.ok(plan,b.uid)
    if(!plan)continue
    const batch=new Batch(),frame=new Frame(batch,x,y,z,dx,dz)
    for(const close of [false,true])storefront(frame,w,b,width,h,0xa1a1a1,close)
    let label=0
    for(let i=0;i<batch.count;i++){
      const u=batch.positions[3*i]-x,v=batch.positions[3*i+2]-z
      const across=u*dx+v*dz,out=u*dz-v*dx
      assert.ok(Math.abs(across)<=Math.min(7.25,width*.478)+1e-6,b.uid)
      assert.ok(out>=-.001&&out<=depth+1e-6,b.uid)
      const m=batch.surface[i*4+3]
      if(m===Mat.Sign||m===Mat.LitSign){
        if(!label&&activity)assert.equal(batch.uv[i*2],signStart+symbols.indexOf(activity))
        label++
      }
    }
    assert.equal(label,4,b.uid)
    assert.ok(hitsShop(w,b,x+dx*.01+dz*plan.reveal,z+dz*.01-dx*plan.reveal,.09))
    assert.ok(!survey.canStand(x+dz*plan.reveal,z-dx*plan.reveal,.085))
    if(activity)signs++
    shops++
  }
  assert.equal(signs,expected.signs)
  assert.ok(shops>1400)
  for(const p of kit.poles.unique())for(const b of w.structures.near(p.x,p.z,2.1))
    assert.ok(!hitsShop(w,b,p.x,p.z,.18,true),b.uid)
})

test('a colisão do jogo alcança a vitrine e a versão sem orientação de fachada ainda abre',()=>{
  const b=w.buildings.find(b=>b.uid==='00e03df9-09a8-41de-a005-dccf89c8b20e')!
  const t=sectors(w,256).find(q=>q.buildings.includes(b))!
  const tile=collisionTile(w,t,{terrain:false,roads:false,landmarks:false})
  const f=frontage(w,b)!,r=tile.ranges.find(q=>q.id===b.uid)!
  const {reveal}=shopPlan(b,f.width,profile(b).min-w.terrain.y(f.x,f.z))!
  const p=tile.positions
  let outer=0
  for(let i=r.start;i<r.start+r.count;i++){
    const j=tile.indices[i]*3
    outer=Math.max(outer,(p[j]-f.x)*f.dz-(p[j+2]-f.z)*f.dx)
  }
  assert.ok(Math.abs(outer-reveal-.073)<.0002)
  const previous={...b,front:undefined},batch=new Batch()
  assert.equal(frontage(w,previous),undefined)
  dress(batch,w,previous,false)
  dress(batch,w,previous,true)
  assert.ok(batch.count>0&&batch.positions.every(Number.isFinite))
})
