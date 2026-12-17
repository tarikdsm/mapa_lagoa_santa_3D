/** Convert three CC0 Poly Haven scans to a common instancing format. Node only.
 * Keep the structural branches and the distribution of each crown. Leaf shoots
 * are reconstructed at occupied cells, using the three original plant textures.
 * Run after materiais.py. Each plant is instanced many times in the viewer. */
import { readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { MeshoptSimplifier as simplify } from 'three/addons/libs/meshopt_simplifier.module.js'
import { Vector3 } from 'three'
import { chromium } from 'playwright'

const names=['island_tree_02','tree_small_02','jacaranda_tree']
const poly=name=>'.cache/poly/'+name+'/'
const data='public/arte/'
let seed=1023037
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const clamp=(n,a,b)=>Math.min(b,Math.max(n,a))
const tau=Math.PI*2

function source(json,bin,p){
  const read=id=>{
    const a=json.accessors[id],v=json.bufferViews[a.bufferView]
    const type=({5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType]
    const size=({SCALAR:1,VEC2:2,VEC3:3})[a.type]
    assert(!v.byteStride&&type&&size&&!a.sparse)
    return new type(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*size)
  }
  const attr=p.attributes
  return {name:json.materials[p.material].name,
    pos:read(attr.POSITION),norm:read(attr.NORMAL),uv:read(attr.TEXCOORD_0),
    idx:new Uint32Array(read(p.indices)),max:json.accessors[attr.POSITION].max}
}

async function bake(index) {
  const name=names[index],path=poly(name)+name
  const json=JSON.parse(await readFile(path+'.gltf','utf8'))
  assert(json.meshes.length===1&&!json.nodes[0].matrix&&!json.nodes[0].translation)
  const bin=await readFile(path+'.bin')
  const all=json.meshes[0].primitives.map(p=>source(json,bin,p))
  const leaves=all.find(p=>p.name.includes('leaves'))
  const twigs=all.find(p=>p.name.includes('branches'))
  const trunk=all.find(p=>p!==leaves&&p!==twigs)
  const h=leaves.max[1]
  const points=[],indices=[]
  const local=(p,j)=>{
    const y=p[3*j+1]/h
    const lean=Math.min(1,Math.max(0,y*1.56))
    // Center the canopy over the measured position while seating the trunk
    // at its root, independently of the view direction.
    return new Vector3(p[3*j]/h-[.016,.029,-.035][index]*lean,
      y-.017*Math.max(0,1-8*y),p[3*j+2]/h-[.263,.161,-.02][index]*lean)
  }
  function add(p,n,u,v,mat,occlusion){
    const q=[p.x,p.y,p.z,n.x,n.y,n.z,u,v,mat,occlusion]
    assert(q.every(Number.isFinite))
    points.push(q)
    return points.length-1
  }
  let started=performance.now()
  for(const g of [trunk,twigs]){
    const wood=g===trunk
    const budget=wood?[1872,1572,2400][index]:[2150,1640,3410][index]
    const count=g.pos.length/3
    const attr=new Float32Array(count*5)
    for(let i=0;i<count;i++){
      attr[5*i]=g.norm[3*i];attr[5*i+1]=g.norm[3*i+1];attr[5*i+2]=g.norm[3*i+2]
      if(wood){attr[5*i+3]=g.uv[2*i];attr[5*i+4]=g.uv[2*i+1]}
    }
    const [idx,loss]=simplify.simplifyWithAttributes(g.idx,g.pos,3,attr,5,
      [.0016,.0016,.0016,.009,.009],null,budget*3,.092,['Prune','Permissive','RegularizeLight'])
    const used=new Int32Array(count).fill(-1)
    for(const j of idx){
      if(used[j]<0){
        const p=local(g.pos,j),n=new Vector3().fromArray(g.norm,3*j)
        used[j]=add(p,n,wood?g.uv[2*j]:0,wood?g.uv[2*j+1]:0,wood?0:1,
          clamp(.54+p.y*1.52,.52,.96))
      }
      indices.push(used[j])
    }
    console.log(g.name,'faces',g.idx.length/3,'->',idx.length/3,'loss',loss.toFixed(5))
  }
  // Each occupied voxel contributes one to three shoots. Take the mean of
  // original leaf samples inside the cell to preserve holes and the silhouette.
  const cells=new Map(),res=[13,17,13][index]
  for(let j=0;j<leaves.pos.length/3;j+=7){
    const p=local(leaves.pos,j)
    const k=Math.floor(p.x*res)+Math.floor(p.y*res)*64+Math.floor(p.z*res)*4096
    let v=cells.get(k)
    if(!v){v={sum:new Vector3(),count:0};cells.set(k,v)}
    v.sum.add(p);v.count++
  }
  const median=[77,155,110][index]
  let shoots=0
  for(const {sum,count} of cells.values()){
    if(count<3)continue
    const center=sum.divideScalar(count)
    const brightness=clamp(.26+.48*center.y+.42*center.distanceTo(new Vector3(0,.67,0)),.455,1)
    const density=clamp(Math.sqrt(count/median),.34,1.57)
    const n=1+(density>.71?1:0)+(density>1.36?1:0)
    const theta=rng()*tau
    for(let i=0;i<n;i++){
      const angle=theta+i*2.276
      const lateral=new Vector3(Math.sin(angle),0,Math.cos(angle))
      const tilt=rng()*2.1-1.13
      const direction=new Vector3(Math.cos(angle)*Math.cos(tilt),Math.sin(tilt),-Math.sin(angle)*Math.cos(tilt))
      const normal=new Vector3().crossVectors(direction,lateral)
      const rotation=rng()*2.279-1.14
      lateral.applyAxisAngle(normal,rotation)
      direction.applyAxisAngle(normal,rotation)
      const size=(1.361+.441*rng())/res*(.72+.248*density)
      const breadth=size*(.831+rng()*.262)
      const variation=Math.floor(4*rng())
      const tint=brightness*(.832+.266*rng())
      const j=points.length
      for(const [u,v] of [[0,1],[1,1],[1,0],[0,0]]) {
        const p=center.clone().addScaledVector(lateral,(u-.5)*breadth)
          .addScaledVector(direction,(.5-v)*size)
        const vn=p.clone().sub(new Vector3(0,.586,0)).normalize().addScaledVector(normal,.33).normalize()
        add(p,vn,(variation%2+u)*.5,(Math.floor(variation*.5)+v)*.5,2,clamp(tint+.05*(1-v),.36,1))
      }
      indices.push(j,j+1,j+2,j,j+2,j+3)
      shoots++
    }
  }
  console.log(name,shoots,'ramos',points.length,'vertices',indices.length/3,'faces',Math.round(performance.now()-started),'ms')
  assert(points.length<65536&&indices.every(j=>j>=0&&j<points.length))
  // Interleaved signed 16-bit attributes, 20 bytes per vertex. The two unused
  // units of headroom allow downward roots and stray twigs beyond the origin.
  const buffer=Buffer.alloc(8+points.length*20+indices.length*2)
  buffer.writeUInt32LE(points.length,0)
  buffer.writeUInt32LE(indices.length,4)
  const packed=new Int16Array(buffer.buffer,buffer.byteOffset+8,points.length*10)
  for(const [i,p] of points.entries()){
    for(let j=0;j<10;j++){
      const value=Math.round(p[j]*(j<3?28512:j===8?1:32767))
      assert(value>=-32767&&value<=32767,String(p))
      packed[10*i+j]=value
    }
  }
  new Uint16Array(buffer.buffer,buffer.byteOffset+8+points.length*20,indices.length).set(indices)
  return buffer
}

async function geometry(){
  await simplify.ready
  const items=[Buffer.from('LSC1')]
  for(let i=0;i<3;i++)items.push(await bake(i))
  const compressed=gzipSync(Buffer.concat(items),{level:9})
  console.log('arvores.bin.gz',compressed.length,'bytes')
  await writeFile(data+'arvores.bin.gz',compressed)
}

async function atlas() {
  const pack=async path=>(await readFile(path)).toString('base64')
  const tex=await Promise.all(names.map(async name=>{
    const root=poly(name),base=root+'textures/'+name
    const [bark,alpha,shoot]=await Promise.all([pack(base+(name.includes('jacaranda')?'_trunk':'')+'_diff_1k.jpg'),
      pack(root+'alpha.png'),pack(base+'_leaves_diff_1k.jpg')])
    return {bark,alpha,shoot}
  }))
  const browser=await chromium.launch({headless:true,channel:'chrome'})
  try{
    const page=await browser.newPage()
    const bytes=await page.evaluate(async images=>{
      const create=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
      function smooth(c) {
        const g=c.getContext('2d')
        g.imageSmoothingQuality='high'
        return g
      }
      const img=async(v,type='jpeg')=>{
        const i=new Image()
        i.src='data:image/'+type+';base64,'+v
        await i.decode()
        return i
      }
      const sheet=create(1536,1024),all=smooth(sheet)
      let randomSeed=931813
      const rand=()=>((randomSeed=Math.imul(randomSeed,1664525)+1013904223>>>0)/4294967296)
      for(const [i,tex] of images.entries()){
        const [wood,f,m]=await Promise.all([img(tex.bark),img(tex.shoot),img(tex.alpha,'png')])
        all.drawImage(wood,512*i,0,512,512)
        const mapped=create(f.width,f.height),c=smooth(mapped)
        c.drawImage(f,0,0)
        // Alpha is stored separately as a greyscale texture.
        const mm=create(f.width,f.height),mg=smooth(mm)
        mg.drawImage(m,0,0,mm.width,mm.height)
        const dst=c.getImageData(0,0,mapped.width,mapped.height),mask=mg.getImageData(0,0,mm.width,mm.height)
        for(let j=0;j<dst.data.length;j+=4){
          dst.data[j+3]=mask.data[j]
          dst.data[j]=dst.data[j]*(i===0?.81:1.06)
          dst.data[j+1]=dst.data[j+1]*(i===2?1.155:1.145)
          dst.data[j+2]=dst.data[j+2]*.913
        }
        c.putImageData(dst,0,0)
        // Crop individual Poly Haven leaves, small shoots, or paired compound
        // fronds according to that species' UV layout.
        const crops=[
          [[0,0,39,128],[39,0,41,120],[84,0,41,116],[126,0,42,97],[171,0,42,109],
            [2,145,38,110],[42,145,38,110],[83,145,39,110]],
          [[0,0,50,33],[0,0,61,36],[0,0,55,31],[0,0,64,37]],
          [[0,0,256,110],[0,122,256,125]]
        ][i]
        for(let k=0;k<4;k++){
          const tile=create(512),g=smooth(tile)
          const leaf=(x,y,angle,w,h)=>{
            const a=crops[Math.floor(rand()*crops.length)]
            const scale=mapped.width/256
            g.save()
            g.translate(x,y);g.rotate(angle)
            if(k%2===0&&rand()>.51)g.scale(-1,1)
            if(i===1){
              const [x,y,r,t,tilt]=[[48,40,25,12,.345],[40,95,30,15,-.437],[52,149,30,14,-.356],[137,236,29,15,-.304],
                [255,135,22,12,.38],[312,161,26,13,-.268],[316,94,25,12,-.664],[254,194,21,13,.064]][Math.floor(8*rand())]
              g.translate(0,-h*.5)
              g.scale(w*.5,h*.5)
              g.beginPath()
              g.moveTo(0,1);g.bezierCurveTo(-1.276,.64,-1.204,-.74,0,-1)
              g.bezierCurveTo(1.363,-.61,1.285,.49,0,1);g.clip()
              g.rotate(Math.PI*.5-tilt)
              const px=mapped.width/410
              g.drawImage(mapped,(x-r*1.5)*px,(y-r*1.5)*px,3*r*px,3*r*px,-1.49,-1.49*r/t,2.98,2.98*r/t)
              g.restore();return
            }
            if(i===2)g.rotate(-Math.PI*.5)
            if(i===2)g.drawImage(mapped,...a.map(v=>v*scale),-h*.089,-w*.5,h,w)
            else g.drawImage(mapped,...a.map(v=>v*scale),-w*.5,-h*.98,w,h)
            g.restore()
          }
          function shoot(x,y,angle,len,n,weight){
            g.save();g.translate(x,y);g.rotate(angle)
            g.strokeStyle='#51402c'
            g.lineWidth=weight
            g.beginPath();g.moveTo(0,0);g.lineTo(0,-len);g.stroke()
            const height=[94,118,148][i]
            for(let j=0;j<n;j++){
              const t=(j+.1)/n,mult=.72+.45*rand()
              const sign=j%2?-1:1
              const a=(.88+rand()*.55)*(1-.52*t)
              leaf(0,-t*len,a*sign,height*[.454,.49,.515][i]*mult,height*mult)
            }
            leaf(0,-len*.94,.188*rand()-.094,height*.45,height)
            g.restore()
          }
          if(i!==2){
            for(let j=0;j<5+k;j++)shoot(256+rand()*45-22,452-j*35,(j%2?-1:1)*(.53+rand()*.541),140+70*rand(),6,3)
            shoot(256,480,.075*rand()-.038,355,13,4)
          }else{
            for(let j=0;j<3+k*.51;j++)shoot(256+rand()*36-18,438-j*34,(j%2?-1:1)*(.315+rand()*.426),116+rand()*57,3,4)
            shoot(256,472,.12*rand()-.06,275,5,4)
          }
          all.drawImage(tile,i*512+(k%2)*256,512+Math.floor(k/2)*256,256,256)
        }
      }
      return sheet.toDataURL('image/webp',.928).split(',')[1]
    },tex)
    const output=Buffer.from(bytes,'base64')
    console.log('ramos.webp',output.length,'bytes')
    await writeFile(data+'ramos.webp',output)
  } finally {await browser.close()}
}

if(process.argv[2]!=='atlas')await geometry()
if(process.argv[2]!=='mesh')await atlas()
