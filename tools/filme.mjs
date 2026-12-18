/** Render the same in-engine shots as ?filme=1, using a deterministic clock.
 * node tools/filme.mjs --prova makes reference frames only, without an encoder. */
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { resolve } from 'node:path'
import { mkdir, writeFile, rename } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const proof=process.argv.includes('--prova')
const dir=resolve('output','filme')
await mkdir(dir,{recursive:true})
const server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error',
  plugins:[{name:'camera-three',resolveId:id=>id==='/camera-three.js'?id:null,
    load:id=>id==='/camera-three.js'?"export * from 'three'":null}]})
await server.listen()
let encoder,browser
const width=1920,height=1080,fps=30,tail=7
const temp=resolve(dir,'cidade.tmp.mp4')
const target=resolve('output','Lagoa-Santa-em-3D.mp4')
const start=performance.now()
try {
  browser=await chromium.launch({channel:'chrome',headless:true,
    args:['--force_high_performance_gpu','--use-angle=d3d11','--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error')errors.push(m.text())
    else console.log(m.type(),m.text().slice(0,240))
  })
  await page.route('**/filme.html',r=>r.fulfill({contentType:'text/html',
    body:'<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'filme.html')
  const info=await page.evaluate(async({width,height})=>{
    const [T,{createLagoaSanta},{Observer},{take,duration,film,shotTime},{prepareViewer},{titles,credits},style]=await Promise.all([
      import('/camera-three.js'),import('/src/render/city.ts'),import('/src/navigation/observer.ts'),
      import('/src/navigation/film.ts'),import('/src/render/warm.ts'),import('/src/ui/titles.ts'),import('/src/ui/style.css?inline')])
    const sheet=document.createElement('style');sheet.textContent=style.default;document.head.appendChild(sheet)
    const r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true,logarithmicDepthBuffer:true})
    r.setSize(width,height)
    const gl=r.getContext(),scene=new T.Scene()
    const warm=prepareViewer(r)
    const [city]=await Promise.all([createLagoaSanta({prepared:warm.materials,maxTextureSize:r.capabilities.maxTextureSize}),warm.ready,
      document.fonts.load('650 52px Grotesk'),document.fonts.load('760 22px Manrope')])
    scene.add(city.root)
    const nav=new Observer(city.world)
    nav.resize(width,height)
    const out=document.createElement('canvas')
    out.width=width;out.height=height
    const c=out.getContext('2d',{alpha:false})
    let previous=-1
    window.recordFrame=seconds=>{
      if(seconds>=duration)credits(c,width,height,seconds-duration)
      else{
        const shot=take(nav,seconds)
        if(previous!==shot.index)city.setHour(shot.shot.hour)
        nav.camera.updateMatrixWorld()
        do{city.update(seconds,nav.eye,'ultra')}while(!city.settled)
        city.prepare(r,nav.camera)
        r.render(scene,nav.camera)
        if(previous===-1)warm.release()
        previous=shot.index
        c.drawImage(r.domElement,0,0)
        titles(c,width,height,shot,true)
        if(gl.getError()||gl.isContextLost())throw Error('Erro WebGL em '+seconds)
      }
      return out.toDataURL('image/jpeg',.976).split(',')[1]
    }
    return {duration,shotTime,names:film.map(s=>s.title)}
  },{width,height})
  if(proof){
    for(const [i,name] of [...info.names,'Créditos'].entries()){
      const image=await page.evaluate(s=>window.recordFrame(s),(i+.5)*info.shotTime)
      await writeFile(resolve(dir,'cena-'+String(i+1).padStart(2,'0')+'.jpg'),Buffer.from(image,'base64'))
      console.log(i+1,name)
    }
  }else{
    encoder=spawn('ffmpeg',['-hide_banner','-nostdin','-y','-loglevel','error',
      '-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',
      '-vf','scale=out_color_matrix=bt709:in_range=full:out_range=limited,format=yuv420p',
      '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
      '-c:v','libx264','-preset','medium','-threads','5','-crf','18','-movflags','+faststart',
      '-metadata','title=Lagoa Santa em 3D','-metadata','comment=https://tarikdsm.github.io/mapa_lagoa_santa_3D/',temp],
      {windowsHide:true,stdio:['pipe','ignore','inherit']})
    const closed=once(encoder,'close')
    encoder.stdin.on('error',e=>errors.push(e.message))
    const n=(info.duration+tail)*fps
    for(let j=0;j<n;j++){
      const image=await page.evaluate(s=>window.recordFrame(s),j/fps)
      if(errors.length||encoder.exitCode!==null)throw Error('Falha na gravação '+errors.join(' '))
      if(!encoder.stdin.write(Buffer.from(image,'base64')))await once(encoder.stdin,'drain')
      if(j%(info.shotTime*fps)===0)console.log(j+'/'+n,Math.round((performance.now()-start)*.001)+' s',
        info.names[j/(info.shotTime*fps)]??'Créditos')
    }
    encoder.stdin.end()
    const [code]=await closed
    if(code||errors.length)throw Error('ffmpeg '+code+' '+errors.join(' '))
    await rename(temp,target)
    console.log('Pronto',target,n,'quadros')
  }
  if(errors.length)throw Error(errors.join(' '))
}finally{
  if(encoder&&encoder.exitCode===null)encoder.kill()
  await browser?.close()
  await server.close()
}
