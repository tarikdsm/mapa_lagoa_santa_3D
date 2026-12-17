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
  cidade:[620,648,1284,-28,-24.2,54,14.6],
  mg:[-1940.31,2.53,1026.12,54.2,-2.8,59,13.6],
  avenida:[-1966,2.15,1074,30,-3.2,55,14.8],
  lagoa:[43,3.1,-1511,210,-.8,59,14.5],
  centro:[-509,97,-1278,-4,-20,57,10.4],
  orla:[-1048,7,120,28,-2.7,55,14],
  por:[-1038,150,50,40,-19,55,17.04],
  noite:[-1170,195,-47,61,-17,54,19],
  alto:[-500,2850,-400,0,-89.96,60,13.8]
}
const names=process.argv.slice(2)
if(process.env.VIEW)views.custom=process.env.VIEW.split(',').map(Number)
const settings={width:Number(process.env.W||1400),height:Number(process.env.H||815),q:process.env.Q||'high'}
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
  await page.evaluate(async ({width,height,q})=>{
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
    const map=await createLagoaSanta()
    sc.add(map.root)
    console.log('Cenário',Math.round(performance.now()-start)+' ms')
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
      rend.render(sc,camera)
      const png=rend.domElement.toDataURL('image/jpeg',.95)
      const {calls,triangles}=rend.info.render
      console.log(key,calls+' lotes',triangles+' triângulos',Math.round(performance.now()-start)+' ms', 'GL '+gl.getError())
      return png
    }
  },settings)
  for(const name of (names.length?names:Object.keys(views))){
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
