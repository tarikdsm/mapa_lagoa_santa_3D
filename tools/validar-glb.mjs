import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { basename } from 'node:path'
import { validateBytes } from 'gltf-validator'
import assert from 'node:assert/strict'

const file=process.argv[2]??'output/GLB/Lagoa-Santa.glb'
const glb=await readFile(file)
assert.equal(glb.readUInt32LE(0),0x46546c67)
assert.equal(glb.readUInt32LE(4),2)
assert.equal(glb.readUInt32LE(8),glb.length)
const doc=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
assert.equal(doc.asset.extras.epsg,32723)
assert.ok(doc.meshes.length>150)
assert.ok(doc.materials.length>=15)
assert.ok(doc.images.every(i=>i.bufferView!==undefined&&!i.uri))
const notes=JSON.parse(await readFile(file.replace(/Lagoa-Santa(-compacto)?\.glb$/,'cena$1.json'),'utf8'))
const posts=label=>doc.nodes.find(n=>n.name===label)?.children.reduce((n,id)=>n+doc.nodes[id].extras.posts,0)??0
assert.equal(posts('Postes ajustados'),notes.lights.adjusted)
assert.equal(posts('Postes estimados')+notes.lights.adjusted,notes.lights.posts)
assert.ok(!notes.lights.posts||notes.lights.records>=notes.lights.adjusted&&notes.lights.adjusted>7800)
const parked=doc.nodes.find(n=>n.name===notes.parking.group)?.children??[]
assert.equal(parked.length,notes.parking.cars)
const carIds=new Set(),bodies=new Set(),tires=new Set()
for(const index of parked){
  const car=doc.nodes[index],a=car.matrix
  assert.ok(a?.length===16&&a.every(Number.isFinite))
  assert.equal(car.extras.source,'procedural')
  assert.ok(car.extras.id&&!carIds.has(car.extras.id))
  carIds.add(car.extras.id)
  bodies.add(car.mesh)
  const dot=(i,j)=>a[i]*a[j]+a[i+1]*a[j+1]+a[i+2]*a[j+2]
  for(const i of [0,4,8])for(const j of [0,4,8])assert.ok(Math.abs(dot(i,j)-(i===j?1:0))<1e-6)
  assert.equal(car.children.length,4)
  for(const wheel of car.children){
    const n=doc.nodes[wheel]
    tires.add(n.mesh)
    assert.ok(n.translation.length===3&&n.translation.every(Number.isFinite))
    assert.ok(Math.abs(n.translation[0])>1&&Math.abs(n.translation[2])>.65)
    assert.ok(n.translation[1]>.241&&n.translation[1]<.383)
  }
}
if(parked.length)assert.ok(bodies.size<=48&&tires.size===3)
console.log(parked.length,'carros,',bodies.size,'carrocerias com pintura e',tires.size,'rodas compartilhadas')
const cameras=doc.nodes.filter(n=>n.camera!==undefined&&n.extras.mode!=='tour')
assert.equal(cameras.length,notes.cameras.length)
assert.ok(cameras.length>20)
for(const [index,c] of cameras.entries()){
  const v=notes.cameras[index]
  assert.equal(v.id,c.extras.id)
  assert.ok(v.link.startsWith('https://tarikdsm.github.io/mapa_lagoa_santa_3D/?'))
  assert.deepEqual(c.translation,v.eye)
  assert.deepEqual(c.rotation,v.rotation)
  assert.ok(Math.abs(doc.cameras[c.camera].perspective.yfov-v.fov*Math.PI/180)<.000001)
  assert.ok(Math.abs(Math.hypot(...c.rotation)-1)<.000001)
}
console.log(cameras.length,'câmeras e transformações conferidas')
const animated=doc.nodes.filter(n=>n.camera!==undefined&&n.extras.mode==='tour')
assert.equal(animated.length,1)
assert.ok(notes.walks.length>=20)
assert.equal(doc.animations.length,notes.walks.length)
const bin=28+glb.readUInt32LE(12)
function floats(id,type,frames){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView]
  assert.equal(a.count,frames)
  assert.equal(a.type,type)
  assert.equal(a.componentType,5126)
  assert.ok(v.target===undefined&&v.byteStride===undefined)
  const data=new Float32Array(glb.buffer,glb.byteOffset+bin+v.byteOffset,v.byteLength/4)
  assert.equal(data.length,frames*({SCALAR:1,VEC3:3,VEC4:4})[type])
  assert.ok(data.every(Number.isFinite))
  return data
}
for(const [i,a] of doc.animations.entries()){
  const walk=notes.walks[i],{frames,fps}=walk
  assert.deepEqual(a.extras,walk)
  assert.equal(a.name,walk.clip)
  assert.equal(walk.camera,animated[0].name)
  assert.deepEqual(a.channels.map(c=>c.target.path),['translation','rotation'])
  assert.ok(a.channels.every(c=>doc.nodes[c.target.node]===animated[0]))
  const [p,q]=a.channels.map(c=>a.samplers[c.sampler])
  assert.equal(p.input,q.input)
  const times=floats(p.input,'SCALAR',frames),xyz=floats(p.output,'VEC3',frames),xyzw=floats(q.output,'VEC4',frames)
  assert.ok(frames>1&&fps===30)
  for(let j=0;j<frames;j++){
    assert.equal(times[j],Math.fround(j/fps))
    const v=xyzw.subarray(j*4,j*4+4)
    assert.ok(Math.abs(Math.hypot(...v)-1)<1e-6,a.name)
    if(j){
      assert.ok(v.reduce((n,f,k)=>n+f*xyzw[(j-1)*4+k],0)>.999,a.name)
      assert.ok(Math.hypot(...[0,1,2].map(k=>xyz[j*3+k]-xyz[(j-1)*3+k]))<.18,a.name)
    }
  }
  assert.deepEqual(Array.from(xyz.subarray(0,3)),walk.start.map(Math.fround))
  assert.deepEqual(Array.from(xyz.subarray(-3)),walk.end.map(Math.fround))
}
console.log(doc.animations.length,'caminhadas com chaves de tempo, posição e rotação conferidas')
const result=await validateBytes(new Uint8Array(glb.buffer,glb.byteOffset,glb.length),{uri:basename(file),maxIssues:300})
await mkdir('.cache',{recursive:true})
await writeFile('.cache/glb-report.json',JSON.stringify(result,null,2))
const {numErrors,numWarnings,numInfos,numHints,messages}=result.issues
console.log(basename(file),{numErrors,numWarnings,numInfos,numHints},messages.slice(0,5))
console.log('Triângulos',result.info.totalTriangleCount,'vértices',result.info.totalVertexCount)
assert.equal(numErrors,0)
assert.equal(numWarnings,0)
