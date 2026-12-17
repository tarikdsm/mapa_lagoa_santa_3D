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
const cameras=doc.nodes.filter(n=>n.camera!==undefined)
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
const result=await validateBytes(new Uint8Array(glb.buffer,glb.byteOffset,glb.length),{uri:basename(file),maxIssues:300})
await mkdir('.cache',{recursive:true})
await writeFile('.cache/glb-report.json',JSON.stringify(result,null,2))
const {numErrors,numWarnings,numInfos,numHints,messages}=result.issues
console.log(basename(file),{numErrors,numWarnings,numInfos,numHints},messages.slice(0,5))
console.log('Triângulos',result.info.totalTriangleCount,'vértices',result.info.totalVertexCount)
assert.equal(numErrors,0)
assert.equal(numWarnings,0)
