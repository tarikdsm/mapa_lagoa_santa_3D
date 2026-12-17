/** Bake CC0 meshes and HDRs once. No model or rendering dependencies in the distribution. */
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createReadStream, existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'

const out = resolve('public/arte')
await mkdir(out, { recursive: true })
const dir = { '/three/': resolve('node_modules/three'), '/poly/': resolve('.cache/poly') }
const app = createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost').pathname
  if (url === '/') {
    response.setHeader('Content-Type', 'text/html')
    return response.end('<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script>')
  }
  for (const [prefix, root] of Object.entries(dir)) {
    if (!url.startsWith(prefix)) continue
    const path = resolve(root, url.substring(prefix.length))
    if (!path.startsWith(root + sep) || !existsSync(path)) break
    response.setHeader('Content-Type', path.endsWith('.js') ? 'text/javascript' : 'application/octet-stream')
    createReadStream(path).on('error', () => response.destroy()).pipe(response)
    return
  }
  response.writeHead(404).end()
})
app.listen(0, '127.0.0.1')
await once(app,'listening')
const browser = await chromium.launch({ channel:'chrome', headless:true,
  args:['--force_high_performance_gpu','--use-angle=d3d11','--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage()
  page.on('console', m => console.log(m.text().slice(0,600)))
  await page.exposeFunction('asset', async (name, url) => {
    if (!/^[a-z0-9_]+\.webp$/.test(name)) throw Error(name)
    console.log(name, Math.round(url.length*.75/1024), 'KiB')
    await writeFile(resolve(name.startsWith('check')?'.cache':out, name),Buffer.from(url.split(',')[1],'base64'))
  })
  await page.goto('http://127.0.0.1:'+app.address().port+'/')
  await page.evaluate(async (which) => {
    const T = await import('three')
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
    const { HDRLoader } = await import('three/addons/loaders/HDRLoader.js')
    const renderer = new T.WebGLRenderer({ powerPreference:'high-performance', preserveDrawingBuffer:true, antialias:true, alpha:true })
    const canvas = (w,h) => Object.assign(document.createElement('canvas'),{width:w,height:h})
    const save = (name,c,q=.91) => window.asset(name+'.webp', c.toDataURL('image/webp',q))
    renderer.setClearColor(0,0)
    renderer.toneMapping=T.ACESFilmicToneMapping
    renderer.outputColorSpace=T.SRGBColorSpace
    if(!which || which==='solo'){
      const names=['asphalt_02','asphalt_05','grass_ground','sparse_grass','concrete_pavers','concrete_pavement_02','clay_roof_tiles_02','ceramic_roof_01','grey_plaster_03','clay_block_wall','cracked_red_ground','palm_tree_bark']
      for (const name of names) {
        const image=new Image()
        image.src='/poly/'+name+'.jpg'
        await image.decode()
        const c=canvas(512,512),ctx=c.getContext('2d')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(image,0,0,512,512)
        await save(name,c,.90)
      }
    }
    if (!which || which==='ceu') {
      for (const [i,n] of ['kloofendal_38d_partly_cloudy_puresky','kloppenheim_06_puresky'].entries()){
        const tex=await new HDRLoader().loadAsync('/poly/'+n+'.hdr')
        renderer.setSize(tex.image.width,tex.image.height)
        const scene=new T.Scene()
        const cam=new T.OrthographicCamera(-1,1,1,-1,.1,10)
        cam.position.z=2
        const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:tex}))
        scene.add(quad)
        renderer.toneMappingExposure=i===0?.95:1.15
        renderer.render(scene,cam)
        await save(i===0?'dia':'tarde',renderer.domElement,.96)
        const sm=canvas(900,450)
        sm.getContext('2d').drawImage(renderer.domElement,0,0,900,450)
        await save('check'+i,sm)
        tex.dispose()
      }
    }
    if(which && which!=='arvores') return
    const size=512
    const atlas=canvas(size*4,size*3)
    renderer.setSize(1024,1024)
    renderer.toneMappingExposure=1.28
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    const ctx=atlas.getContext('2d')
    ctx.imageSmoothingQuality='high'
    for(const [i,n] of ['island_tree_02','tree_small_02','jacaranda_tree'].entries()){
      const base='/poly/'+n+'/'
      const model=(await new GLTFLoader().loadAsync(base+n+'.gltf')).scene
      const alpha=await new T.TextureLoader().loadAsync(base+'alpha.png')
      alpha.flipY=false
      alpha.wrapS=alpha.wrapT=T.RepeatWrapping
      model.traverse(o=>{
        if(!o.isMesh)return
        o.castShadow=o.receiveShadow=true
        const m=o.material
        if(m.name.includes('leaves')){
          m.alphaMap=alpha
          m.transparent=false
          m.alphaTest=.42
          m.depthWrite=true
          m.side=T.DoubleSide
          m.shadowSide=T.DoubleSide
          m.normalMap=null
          m.emissive.setRGB(.018,.028,.007)
        }
      })
      const box=new T.Box3().setFromObject(model,true), dim=box.getSize(new T.Vector3())
      const c=box.getCenter(new T.Vector3())
      model.position.sub(c)
      const span=Math.max(dim.x,dim.z,dim.y)*1.04
      console.log(n,dim.toArray().join(','),span)
      const scene=new T.Scene(),cam=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.01,span*6)
      const sun=new T.DirectionalLight(0xffeed0,3.5)
      sun.position.set(-span,1.5*span,span*.65)
      sun.castShadow=true
      sun.shadow.mapSize.set(2048,2048)
      Object.assign(sun.shadow.camera,{left:-span*.62,right:span*.62,top:span*.62,bottom:-span*.62,near:span*.1,far:span*4})
      sun.shadow.normalBias=.003*span
      sun.shadow.bias=-.00035
      scene.add(model, sun, new T.HemisphereLight(0xe0f4ff,0xf0cd9b,1.34))
      for (let k=0;k<4;k++){
        const theta=[0,1.43,3.4,0][k], elev=[.02,.01,.51,Math.PI*.485][k]
        cam.position.setFromSphericalCoords(3*span, Math.PI*.5-elev,theta)
        cam.lookAt(0,0,0)
        renderer.render(scene,cam)
        ctx.drawImage(renderer.domElement,size*k,size*i,size,size)
      }
      model.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
      sun.shadow.dispose()
    }
    await save('copas',atlas,.94)
    const sm=canvas(800,600)
    sm.getContext('2d').drawImage(atlas,0,0,800,600)
    await save('check2',sm)
    renderer.dispose()
  }, process.argv[2])
} finally {
  await browser.close()
  app.close()
}
