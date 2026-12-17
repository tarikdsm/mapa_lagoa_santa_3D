import test from 'node:test'
import assert from 'node:assert/strict'
import { localWorld } from '../tools/local.ts'
import { along, area, closest, inside, lengths } from '../src/world/geo.ts'
import { Batch } from '../src/render/batch.ts'
import { roof } from '../src/render/houses.ts'
import { roofAt } from '../src/world/roofs.ts'
import { mountains, water } from '../src/render/surface.ts'
import { Mesh, PerspectiveCamera } from 'three'
import { Packed } from '../src/render/batch.ts'
import { SiteVisibility } from '../src/render/visibility.ts'

const w=await localWorld()

test('o anel do horizonte fecha cada emenda na grade da cidade e na grade de 50 m',()=>{
  const b=new Batch(),{width,depth,horizon:r,step}=w.meta
  mountains(b,w)
  const p=b.positions,t=b.indices,key=new Map<number,number>(),refs:number[]=[]
  const outside=(x:number,z:number)=>Math.abs(x)>width/2||Math.abs(z)>depth/2
  for(let i=0;i<p.length;i+=3){
    const x=p[i],z=p[i+2],v=x+r+(z+r)*(2*r+1)
    const j=key.get(v)
    if(j!==undefined)assert.equal(p[j+1],p[i+1])
    else key.set(v,i)
    refs.push(j??i)
    if(!outside(x,z))assert.equal(p[i+1],w.terrain.y(x,z))
    if(Math.max(Math.abs(x)-width/2,Math.abs(z)-depth/2)>=150)assert.equal(p[i+1],w.horizon.y(x,z))
  }
  const edges=new Map<number,number>()
  const edge=(a:number,b:number)=>{
    const k=Math.min(a,b)*p.length+Math.max(a,b)
    edges.set(k,1+(edges.get(k)??0))
  }
  let area=0
  for(let i=0;i<t.length;i+=3){
    const [a,b,c]=[refs[t[i]],refs[t[i+1]],refs[t[i+2]]]
    const tri=.5*Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]))
    assert.ok(tri>0)
    area+=tri
    edge(a,b);edge(a,c);edge(b,c)
  }
  assert.equal(area,4*r*r-width*depth)
  let inner=0
  for(const [k,n] of edges){
    if(n===2)continue
    assert.equal(n,1)
    const a=Math.floor(k/p.length),b=k%p.length
    const x=Math.abs((p[a]+p[b])*.5),z=Math.abs((p[a+2]+p[b+2])*.5)
    if(x===r||z===r)continue
    assert.ok((x===width/2&&z<=depth/2)||(z===depth/2&&x<=width/2))
    assert.equal(Math.hypot(p[a]-p[b],p[a+2]-p[b+2]),step)
    inner++
  }
  assert.equal(inner,2*(width+depth)/step)
  assert.ok(t.length/3<410000)
})

test('a câmera reduz ornamentos a distância sem reordenar os índices de colisão',()=>{
  const src=new Batch()
  for(let i=0;i<201;i++){
    src.box(i*.01,2,0,.04,.02,.02,0xffffff)
    src.box(i*.01,1,0,.04,4.54,.04,0x815633)
  }
  const model=new Packed(src),mesh=new Mesh(model.finish()!),visibility=new SiteVisibility()
  const camera=new PerspectiveCamera(66,1,.06,8100)
  visibility.add(mesh)
  camera.position.set(0,0,2500)
  visibility.prepare(camera,900)
  assert.equal(mesh.geometry.drawRange.count,201*24)
  camera.position.set(0,0,3)
  visibility.prepare(camera,900)
  assert.equal(mesh.geometry.drawRange.count,model.indices.length)
  assert.deepEqual(Array.from(model.indices),src.indices)
  assert.deepEqual(Array.from(mesh.geometry.index!.array).sort((a,b)=>a-b),src.indices.sort((a,b)=>a-b))
  assert.equal(mesh.geometry.attributes.surface.array,model.surface)
  assert.equal(mesh.geometry.attributes.uv.array,model.uv)
  visibility.clear()
  mesh.geometry.dispose()
})

test('coordenadas métricas da MG-010, Marco Zero e limites', ()=>{
  for (const [lat,lon] of [[-19.651771,-43.9077683],[-19.628016625821353,-43.88808240602823]]){
    const {x,z}=w.coords.fromGPS(lat,lon)
    const p=w.coords.gps(x,z)
    assert.ok(Math.abs(p.lat-lat)<1e-7 && Math.abs(p.lon-lon)<1e-7)
    if(lat< -19.64){
      assert.ok(Math.abs(x+1940.31)<.01 && Math.abs(z-1026.12)<.01)
      assert.match(w.road(x,z,20)?.road.name??'',/Nilo Figueiredo/)
    }else assert.ok(Math.abs(x-140.877)<.01 && Math.abs(z+1589.466)<.01)
  }
  assert.equal(w.meta.width*w.meta.depth,48168960)
  assert.equal(w.meta.stats.buildings,w.buildings.length)
})

test('todos os telhados cobrem os polígonos sem tapar os pátios',()=>{
  let faces=0, sample=0
  for (const b of w.buildings) {
    const batch=new Batch()
    roof(batch,b)
    const p=batch.positions,idx=batch.indices
    let sum=0
    assert.ok(idx.length>0 && idx.length%3===0,b.uid)
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i]*3,c=idx[i+1]*3,d=idx[i+2]*3
      const signed=(p[c]-p[a])*(p[d+2]-p[a+2])-(p[d]-p[a])*(p[c+2]-p[a+2])
      sum+=Math.abs(signed)*.5
      const x=(p[a]+p[c]+p[d])/3,z=(p[a+2]+p[c+2]+p[d+2])/3
      const h=(p[a+1]+p[c+1]+p[d+1])/3
      assert.ok(Math.abs(h-roofAt(b,x,z))<.003,b.uid)
      if(Math.abs(signed)>.1) assert.ok(inside(x,z,b),'triângulo externo '+b.uid)
      faces++
    }
    const target=Math.abs(area(b.xy))-b.holes.reduce((n,r)=>n+Math.abs(area(r)),0)
    assert.ok(Math.abs(sum-target)<.005, b.uid+' '+sum+' / '+target)
    if(Math.abs(w.terrain.y(b.x,b.z))>2)sample++
  }
  assert.ok(sample>w.buildings.length*.65)
  console.log(faces,'triângulos de cobertura')
})

test('triangulação das lagoas conserva área e nível',()=>{
  for(const lake of w.lakes){
    const b=new Batch()
    water(b,lake)
    const p=b.positions
    let sum=0
    for(let i=0;i<b.indices.length;i+=3){
      const a=b.indices[i]*3,c=b.indices[i+1]*3,d=b.indices[i+2]*3
      sum+=Math.abs((p[c]-p[a])*(p[d+2]-p[a+2])-(p[d]-p[a])*(p[c+2]-p[a+2]))*.5
      assert.equal(p[a+1],lake.level)
    }
    assert.ok(Math.abs(sum-lake.area)<Math.max(5,lake.area*.004),lake.id)
  }
  assert.equal(w.lake(-595,-268)?.level,0)
})

test('margens ajustadas preservam braços d’água e faixa seca do calçadão',()=>{
  const central=w.lakes.find(l=>l.id==='w8602407')!,olhos=w.lakes.find(l=>l.id==='w30072224')!
  assert.ok(central.xy.length/2>400&&olhos.xy.length/2>160)
  for(const [x,z] of [[-2411,388],[-2320,384],[-2221,457],[-2154,589],[-2225,863]]){
    assert.ok(inside(x,z,olhos),`Sem água em ${x},${z}`)
  }
  let narrow=Infinity
  for(const r of w.roads.filter(q=>q.id===-2||q.id===-1)){
    for(let k=0;k<=r.length;k+=1.12){
      const a=along(r.xy,r.distance,k)
      narrow=Math.min(narrow,closest(a.x,a.z,central.xy,true).distance-r.width*.5)
      assert.ok(!inside(a.x,a.z,central))
    }
  }
  assert.ok(narrow>.21,`Faixa seca de ${narrow} m`)
})

test('cada face de asfalto pertence à mesma superfície inclinada do terreno',()=>{
  let n=0,worst=0
  for(const patch of w.paving){
    if(patch.kind===6)continue
    const {coords:p,indices:t}=patch
    for(let i=0;i<t.length;i+=3){
      let x=0,z=0,y=0
      for(let j=0;j<3;j++) {
        const k=t[i+j]*2
        const a=patch.x+p[k]*.01,c=patch.z+p[k+1]*.01
        x+=a;z+=c;y+=w.terrain.y(a,c)
      }
      worst=Math.max(worst,Math.abs(w.terrain.y(x/3,z/3)-y/3))
      n++
    }
  }
  console.log(n,'faces de vias. Maior desvio no centroide (m)',worst)
  assert.ok(n>100000 && worst<.01)
  assert.ok(w.circuit.length>100 && lengths(w.circuit).at(-1)!>6000)
})

test('as guias de uma quadra nunca atravessam a via até outra quadra',()=>{
  let count=0
  for(const p of w.paving)if(p.kind===6){
    const {indices:t,coords:a}=p
    for(let i=0;i<t.length;i+=2){
      const u=t[i]*2,v=t[i+1]*2
      const d=Math.hypot(a[u]-a[v],a[u+1]-a[v+1])
      assert.ok(d>0 && d<203, 'guia inválida de '+d+' cm')
      count++
    }
  }
  assert.ok(count>500000)
})

test('estruturas, alturas e identificadores consistentes',()=>{
  const ids=new Set(w.buildings.map(b=>b.uid))
  assert.equal(ids.size,w.buildings.length)
  for(const b of w.buildings){
    assert.ok(Number.isFinite(b.top)&&b.top>b.base && b.size>0)
    assert.ok(b.xy.length>=6&&b.xy.length%2===0)
  }
  for(const road of w.roads)assert.ok(road.length>0 && road.width>0)
  for(const p of w.panoramas)assert.ok(p.license==='CC-BY-SA-4.0' && p.author.length>0)
})
