import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdir,writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const dir=resolve('output','playwright')
await mkdir(dir,{recursive:true})
const server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error',
  plugins:[{name:'three-alias',resolveId:id=>id==='/three-alias.js'?id:null,
    load:id=>id==='/three-alias.js'?"export * from 'three'":null}]})
await server.listen()
const base='http://127.0.0.1:'+server.httpServer.address().port
const browser=await chromium.launch({channel:'chrome',headless:true,
  args:['--force_high_performance_gpu','--use-angle=d3d11','--enable-unsafe-swiftshader']})
const views={
  geral:[-900,1000,1450,12.4,-30,59,13.72],
  iate:[335.41,1.83,142.21,-79,0,60,10.07],
  jardim:[312.64,1.78,139.04,-85,-2,60,15.6],
  pier:[235,2.25,122.902,105.8,.5,56,9.7],
  clube:[264.63,30.7,103.8,128,-21,58,15.78],
  cidade:[620,648,1284,-28,-24.2,54,14.6],
  mg:[-1940.31,2.53,1026.12,54.2,-2.8,59,13.6],
  avenida:[-1966,2.15,1074,30,-3.2,55,14.8],
  lagoa:[43,3.1,-1511,210,-.8,59,14.5],
  centro:[-509,97,-1278,-4,-20,57,10.4],
  matriz:[-237,2.8,-1617,-16,10.8,58,14.6],
  capela:[-495.3665,1.72,-1432.2121,26,5.5,49,14.6],
  nave:[-485.1537,2.918,-1453.3537,49.9,6.3,65,13.45],
  altar:[-479.6241,3.06,-1458.0102,49.9,5.5,57,13.45],
  praca:[75,32,-1512,45,-21,52,11.6],
  orla:[-1048,7,120,28,-2.7,55,14],
  por:[-1038,150,50,40,-19,55,17.04],
  noite:[-1170,195,-47,61,-17,54,19],
  alto:[-500,2850,-400,0,-89.96,60,13.8]
}
if(process.env.VIEWS)Object.assign(views,JSON.parse(process.env.VIEWS))
const thumbnails=process.argv.includes('--vistas')
const names=process.argv.slice(2).filter(a=>a!=='--vistas')
if(process.env.VIEW)views.custom=process.env.VIEW.split(',').map(Number)
const settings={frames:Number(process.env.FRAMES||0),width:Number(process.env.W||1400),height:Number(process.env.H||815),q:process.env.Q||'high'}
if(thumbnails)Object.assign(settings,{width:640,height:448})
let fail=false
try {
  const page=await browser.newPage()
  page.on('pageerror',e=>{console.error(e);fail=true})
  page.on('console',m=>{
    if(m.type()==='error')fail=true
    console.log(m.type(),m.text().slice(0,1560))
  })
  await page.route('**/render.html',r=>r.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><body></body>'}))
  await page.goto(base+'/render.html')
  await page.evaluate(async ({width,height,q,frames})=>{
    const T=await import('/three-alias.js')
    const {createLagoaSanta}=await import('/src/render/city.ts')
    const rend=new T.WebGLRenderer({antialias:true, powerPreference:'high-performance',preserveDrawingBuffer:true,logarithmicDepthBuffer:true})
    rend.setSize(width,height)
    const gl=rend.getContext()
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    if(ext)console.log(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
    const sc=new T.Scene(),camera=new T.PerspectiveCamera(58,width/height,.067,17800)
    document.body.appendChild(rend.domElement)
    const start=performance.now()
    const {prepareViewer}=await import('/src/render/warm.ts')
    const warm=prepareViewer(rend)
    const map=await createLagoaSanta({prepared:warm.materials})
    await warm.ready
    let initial=true
    const release=()=>{if(initial){warm.release();initial=false}}
    sc.add(map.root)
    console.log('Cenário',Math.round(performance.now()-start)+' ms')
    window.thumbnails=async ()=>{
      const {Observer}=await import('/src/navigation/observer.ts')
      const {featured}=await import('/src/navigation/places.ts')
      const nav=new Observer(map.world)
      const {families}=await import('/src/render/families.ts')
      const allowed=new Map(Object.entries(map.materials).map(([key,m])=>[m,families[key].materials]))
      const checked=new WeakSet()
      function checkMeshes(){
        for(const {geometry:g,material:m,name} of map.blocks){
          const ids=allowed.get(m)
          if(!ids||checked.has(g))continue
          checked.add(g)
          const values=g.attributes.surface.array
          for(let i=3;i<values.length;i+=4){
            if(!ids.has(values[i]))throw Error(name+': '+m.name+' sem material '+values[i])
          }
        }
      }
      const previews={}
      nav.resize(width,height)
      map.setHour(10.1)
      const small=document.createElement('canvas')
      small.width=160;small.height=112
      const pen=small.getContext('2d')
      pen.imageSmoothingEnabled=true;pen.imageSmoothingQuality='high'
      for(const p of featured){
        nav.go(p.view,false)
        nav.camera.updateMatrixWorld()
        do{map.update(3,nav.eye,q)}while(!map.settled)
        checkMeshes()
        map.prepare(rend,nav.camera)
        rend.render(sc,nav.camera);release()
        pen.drawImage(rend.domElement,0,0,160,112)
        previews[p.id]=small.toDataURL('image/webp',.86)
        if(gl.getError())throw Error(p.id+' erro gráfico')
      }
      return previews
    }
    window.view=async ([x,height,z,yaw,pitch,fov,hour],key)=>{
      const ground=map.world.floor(x,z)
      console.log(key,'solo',ground.toFixed(1),map.world.road(x,z,48)?.road?.name||'',map.world.building(x,z)?.uid||'')
      camera.position.set(x,height+ground,z)
      camera.rotation.set(pitch*Math.PI/180,-yaw*Math.PI/180,0,'YXZ')
      camera.fov=fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      map.setHour(hour)
      const start=performance.now()
      do{map.update(3,camera.position,q)}while(!map.settled)
      map.prepare(rend,camera)
      rend.render(sc,camera);release()
      const png=rend.domElement.toDataURL('image/jpeg',.95)
      const {calls,triangles}=rend.info.render
      console.log(key,calls+' lotes',triangles+' triângulos',Math.round(performance.now()-start)+' ms', 'GL '+gl.getError())
      if(frames>0) {
        const pixel=new Uint8Array(4)
        const t=performance.now()
        for(let i=0;i<frames;i++){
          const dt=i/40
          camera.rotation.y=(-yaw+Math.sin(dt*2)*4)*Math.PI/180
          camera.position.x=x+.622*Math.sin(dt)
          camera.position.z=z+dt*1.27
          camera.updateMatrixWorld()
          map.update(3+dt,camera.position,q)
          map.prepare(rend,camera)
          rend.render(sc,camera)
        }
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        const ms=(performance.now()-t)/frames
        console.log(q,key,'árvores 3D',map.nearby.reduce((v,k)=>v+k.geometry.instanceCount,0),
          frames,'quadros',ms.toFixed(2),'ms/quadro','GL',gl.getError())
      }
      return png
    }
  },settings)
  if(thumbnails){
    const previews=await page.evaluate(()=>window.thumbnails())
    if(!fail)await writeFile(resolve('public/arte/vistas.json'),JSON.stringify(previews)+'\n')
    console.log(Object.keys(previews).length+' vistas')
  }
  for(const name of (names.length||thumbnails?names:Object.keys(views))){
    if(!views[name]) throw Error('Vista inexistente '+name)
    const png=await page.evaluate(([def,key])=>window.view(def,key),[views[name],name])
    await writeFile(resolve(dir,name+'.jpg'),Buffer.from(png.split(',')[1],'base64'))
    if(fail)break
  }
}finally{
  await browser.close()
  await server.close()
}
if(fail)process.exitCode=1
