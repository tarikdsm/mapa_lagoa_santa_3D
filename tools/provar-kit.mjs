import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir='output/playwright'
await mkdir(dir,{recursive:true})
const server=spawn(process.execPath,['output/ThreeJS/servir.mjs'],{windowsHide:true,stdio:['ignore','pipe','inherit']})
let browser
try{
  const [line]=await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Servidor interrompido')})])
  const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--force_high_performance_gpu','--use-angle=d3d11','--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width:1180,height:684}})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  page.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text());console.log(msg.text())}})
  page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))errors.push(r.url())})
  const start=performance.now()
  await page.goto(url+'?test')
  await page.waitForFunction(()=>window.demo?.map.settled,null,{timeout:90000})
  console.log('Abertura da demonstração',Math.round(performance.now()-start),'ms')
  const metrics=await page.evaluate(()=>{
    const {map,renderer,scene,collider}=window.demo
    const gl=renderer.getContext(),m=map.world.meta
    return [m.stats.buildings,collider.indices.length/3,scene.children.includes(map.root),renderer.info.render.calls,gl.getError()]
  })
  console.log('Cena independente',metrics)
  assert.ok(metrics[0]>30000&&metrics[1]>1000&&metrics[2]&&metrics[3]>10&&!metrics[4])
  await page.screenshot({path:dir+'/kit.jpg',quality:90})
  await page.click('button')
  await page.waitForFunction(()=>window.demo.nav.mode==='tour'&&window.demo.map.settled)
  await page.evaluate(()=>window.demo.map.setWeather(.28,.88))
  await page.waitForTimeout(450)
  await page.screenshot({path:dir+'/kit-noite.jpg',quality:90})
  const disposed=await page.evaluate(()=>{
    const {map,renderer,scene}=window.demo
    renderer.setAnimationLoop(null)
    map.dispose()
    return [scene.children.length,renderer.getContext().getError(),renderer.info.memory.geometries,renderer.info.memory.textures]
  })
  console.log('Após dispose · raízes, erro WebGL, geometrias, texturas',disposed)
  assert.equal(disposed[0],0);assert.equal(disposed[1],0)
  assert.deepEqual(errors,[])
}finally{
  await browser?.close()
  server.kill()
}
