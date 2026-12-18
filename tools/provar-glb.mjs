/** Import the distributed model with stock GLTFLoader and no city materials or data. */
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdir,writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { localWorld } from './local.ts'
import { Observer } from '../src/navigation/observer.ts'
const src=process.argv[2]||'Lagoa-Santa.glb'
if(!/^[a-zA-Z0-9-]+\.glb$/.test(src))throw Error('Nome de modelo inválido')
const dir='output/playwright'
await mkdir(dir,{recursive:true})
const server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error',
  optimizeDeps:{include:['three','three/examples/jsm/loaders/GLTFLoader.js']},
  plugins:[{name:'reader',resolveId:id=>id==='/reader.js'?id:null,
    load:id=>id==='/reader.js'?"export * from 'three';export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'":null}]})
await server.listen()
const browser=await chromium.launch({channel:'chrome',headless:true,
  args:['--force_high_performance_gpu','--use-angle=d3d11','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage()
  const errors=[]
  page.on('console',msg=>{
    if(msg.type()==='error')errors.push(msg.text())
    if(msg.type()!=='debug')console.log(msg.text().slice(0,280))
  })
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/view.html',r=>r.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><body></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'view.html')
  const metrics=await page.evaluate(async src=>{
    const T=await import('/reader.js')
    const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',logarithmicDepthBuffer:true,preserveDrawingBuffer:true})
    renderer.setSize(1280,740)
    const scene=new T.Scene()
    scene.background=new T.Color(0xc4dcf3);scene.fog=new T.FogExp2(0xc4dcf3,.000185)
    const camera=new T.PerspectiveCamera(58,1280/740,.07,24000)
    const {scene:model,cameras,animations}=await new T.GLTFLoader().loadAsync('/output/GLB/'+src)
    const bbox=new T.Box3().setFromObject(model)
    let count=0
    model.traverse(o=>{if(o.isMesh)count+=o.geometry.index.count/3})
    const sun=new T.DirectionalLight(0xfff3dc,2.15)
    sun.position.set(2,4,-2)
    scene.add(model,sun,new T.HemisphereLight(0xe6f0ff,0xccb799,1.85))
    window.shot=([x,y,z,yaw,pitch,fov])=>{
      camera.position.set(x,y,z);camera.rotation.set(pitch*Math.PI/180,-yaw*Math.PI/180,0,'YXZ')
      camera.fov=fov;camera.updateProjectionMatrix()
      renderer.render(scene,camera)
      if(renderer.getContext().getError())throw Error('WebGL error')
      return renderer.domElement.toDataURL('image/jpeg',.93)
    }
    window.bookmark=(id)=>{
      let view=null
      model.traverse(o=>{if(o.isPerspectiveCamera&&o.userData.id===id)view=o})
      if(!view)throw Error('Câmera não encontrada '+id)
      view.aspect=1280/740
      view.updateProjectionMatrix()
      renderer.render(scene,view)
      if(renderer.getContext().getError())throw Error('WebGL error')
      return renderer.domElement.toDataURL('image/jpeg',.93)
    }
    const mixer=new T.AnimationMixer(model)
    const walker=model.getObjectByName('LS_Walk')
    if(!walker?.isPerspectiveCamera)throw Error('Câmera de caminhada ausente')
    window.walkShots=(id)=>{
      const clip=animations.find(c=>c.name==='LS_'+id)
      if(!clip)throw Error('Animação ausente '+id)
      mixer.stopAllAction()
      const action=mixer.clipAction(clip).reset().setLoop(T.LoopOnce,1)
      action.clampWhenFinished=true
      action.play()
      const n=clip.tracks[0].times.length-1
      return [0,Math.round(n*.25),Math.round(n*.614),n].map(frame=>{
        mixer.setTime(clip.tracks[0].times[frame])
        const pose={frame,eye:walker.position.toArray(),rotation:walker.quaternion.toArray(),fov:walker.fov}
        if(frame===Math.round(n*.25)&&['floriano','sebastiao','socorro'].includes(id)){
          pose.image=window.bookmark('LS_Walk')
        }
        return pose
      })
    }
    return {min:bbox.min.toArray(),max:bbox.max.toArray(),count,cameras:cameras.length,
      clips:animations.length,groups:model.children.map(o=>o.name)}
  },src)
  console.log(metrics)
  assert.ok(metrics.count>3000000)
  assert.ok(metrics.min[0]<=-4480&&metrics.max[0]>=4480)
  assert.ok(metrics.min[2]<=-2688&&metrics.max[2]>=2688)
  assert.ok(metrics.min[1]<-28&&metrics.max[1]>215)
  for(const [name,c] of Object.entries({aerea:[-907,1095,1405,12.4,-30,58],mg:[-1937.74,33.13,1021.33,64.44,-1.33,78],centro:[-501,132,-1365,21,-24,58]})){
    const data=await page.evaluate(c=>window.shot(c),c)
    await writeFile(dir+'/glb-'+name+'.jpg',Buffer.from(data.split(',')[1],'base64'))
  }
  assert.ok(metrics.cameras>=30)
  for(const id of ['santuario','nave','letreiro','girassol']){
    const data=await page.evaluate(key=>window.bookmark(key),id)
    await writeFile(dir+'/glb-'+id+'.jpg',Buffer.from(data.split(',')[1],'base64'))
  }
  // The browser reads only the GLB. Compare its imported camera against a
  // separately running navigator on the host, including the final landing.
  const nav=new Observer(await localWorld())
  const walks=nav.rides.filter(r=>r.walk)
  assert.equal(metrics.clips,walks.length)
  let gap=0,angle=0
  for(const {id} of walks){
    const shots=await page.evaluate(id=>window.walkShots(id),id)
    nav.startRide(id)
    let frame=0
    for(const shot of shots){
      while(frame<shot.frame){nav.tour(1/30);frame++}
      if(nav.finished)nav.seek(nav.length)
      const q=nav.camera.quaternion.toArray()
      const dot=shot.rotation.reduce((s,k,i)=>s+q[i]*k,0)/Math.hypot(...shot.rotation)
      gap=Math.max(gap,Math.hypot(...nav.eye.toArray().map((v,i)=>v-shot.eye[i])))
      angle=Math.max(angle,2*Math.acos(Math.min(1,Math.abs(dot)))*180/Math.PI)
      assert.ok(gap<.0004&&angle<.0001&&Math.abs(shot.fov-nav.camera.fov)<.001,id+' quadro '+frame)
      if(shot.image)await writeFile(dir+'/glb-passeio-'+id+'.jpg',Buffer.from(shot.image.split(',')[1],'base64'))
    }
    assert.ok(nav.finished,id)
  }
  console.log('Diferença máxima em',walks.length*4,'poses ·',gap*1000,'mm ·',angle,'graus')
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  await server.close()
}
