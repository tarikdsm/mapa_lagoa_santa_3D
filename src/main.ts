import './ui/style.css'
import { Scene, WebGLRenderer } from 'three'
import { prepareViewer } from './render/warm.ts'
import { fileReader } from './render/assets.ts'
import { createLagoaSanta } from './render/city.ts'
import { PhotoRoom } from './render/panorama.ts'
import { el,Explorer } from './ui/controller.ts'
import { addIcons,logo } from './ui/icons.ts'
import { featured } from './navigation/places.ts'
import { Directory, type Catalogue } from './navigation/commerce.ts'
import type { Quality } from './world/data.ts'

addIcons()
document.querySelectorAll('.mark').forEach((n,i)=>n.innerHTML=logo.replaceAll('round','round'+i))
const loading=el('loading')
const params=new URLSearchParams(location.search)

function progress(t:number,step:string){
  el('progress').style.width=el('percent').textContent=Math.round(t*100)+'%'
  el('progress-text').textContent=step
}
function error(e:unknown){
  console.error(e)
  progress(0,'Verifique a abertura do mapa')
  loading.hidden=false
  loading.classList.remove('done')
  const tip=el('problem')
  tip.hidden=false
  tip.textContent=(e instanceof Error?e.message:String(e))+' · Use a versão portátil ou abra pelo iniciador local em um navegador com WebGL 2.'
  const video=document.createElement('a')
  video.href='https://github.com/tarikdsm/mapa_lagoa_santa_3D/releases/download/v0.4.1/Lagoa-Santa-90s.mp4'
  video.textContent='Baixar o passeio em vídeo · 97 MB'
  video.target='_blank';video.rel='noopener'
  tip.append(document.createElement('br'),video)
}

async function start(){
  const canvas=el<HTMLCanvasElement>('world')
  const renderer=new WebGLRenderer({canvas,powerPreference:'high-performance',antialias:true,logarithmicDepthBuffer:true})
  const gl=renderer.getContext()
  const {maxTextureSize}=renderer.capabilities
  const dbg=gl.getExtension('WEBGL_debug_renderer_info')
  const hardware=dbg?String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)):''
  const software=/swiftshader|llvmpipe|software|basic render/i.test(hardware)
  const laptop=/intel|mobile|adreno|mali/i.test(hardware)
  const read=fileReader(new URL('./',document.baseURI).href)
  const catalogue=read('data/comercio.json').then(raw=>
    new Directory(JSON.parse(new TextDecoder().decode(raw)) as Catalogue)
  ).catch(()=>undefined)
  const photos=new PhotoRoom(read,maxTextureSize)
  const warm=prepareViewer(renderer)
  const city=await createLagoaSanta({read,progress,maxTextureSize})
  await warm.ready
  const scene=new Scene()
  scene.add(city.root)
  let width=0,height=0,dynamic=1
  const resize=()=>{
    width=window.innerWidth;height=window.innerHeight
    const quality=app.quality
    const ratio=({low:.92,medium:1.1,high:1.38,ultra:2})[quality]
    const maxPixels=({low:900000,medium:1550000,high:2680000,ultra:6350000})[quality]
    const scale=Math.min(devicePixelRatio,ratio,Math.sqrt(maxPixels/width/height))*(software?.64:dynamic)
    renderer.setPixelRatio(scale)
    renderer.setSize(width,height,false)
    app.nav.resize(width,height)
    app.frameBusiness()
    app.inspector.chart()
    city.passes.invalidate()
  }
  const specified=params.get('qualidade') as Quality
  const quality=['low','medium','high','ultra'].includes(specified)?specified:
    software?'low':laptop||matchMedia('(pointer:coarse)').matches?'medium':'high'
  const app=new Explorer(city,renderer,photos,resize,quality,await catalogue)
  if(params.get('qa')==='1')Object.assign(window,{lsTest:app})
  resize()
  const {nav}=app
  let dirty=true
  window.addEventListener('resize',()=>{resize();dirty=true})
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    app.note('Contexto gráfico interrompido. Recuperando a cena…')
  })
  canvas.addEventListener('webglcontextrestored',()=>{city.passes.invalidate();dirty=true})
  const draw=(t:number)=>{
    // Finish streaming the street behind a 360° photo too. Comparison is then immediate.
    city.update(t,nav.eye,app.quality)
    if(!app.activePhoto||photos.loading){
      city.prepare(renderer,nav.camera)
      renderer.render(scene,nav.camera)
    }else renderer.render(photos.scene,nav.camera)
  }
  await new Promise<void>(r=>requestAnimationFrame(()=>r()))
  nav.camera.updateMatrixWorld()
  draw(0)
  warm.release()
  progress(1,'Cidade pronta')
  app.tick(0,0)
  if(!app.hidden)el('hud').hidden=false
  if(!app.hidden&&!app.movie.active)app.openCatalogue(params)
  loading.classList.add('done')
  window.setTimeout(()=>loading.hidden=true,520)
  document.body.dataset.ready='true'
  let last=0,frames=0,interval=0,prevZoom=0,time=0
  const loop=(ts:number)=>{
    const wall=ts*.001
    if(document.hidden){last=wall;requestAnimationFrame(loop);return}
    const elapsed=last?wall-last:.016
    if(elapsed<(app.paused?.057:.0125)){requestAnimationFrame(loop);return}
    last=wall
    const dt=Math.min(elapsed,.088)
    if(!app.paused)time+=dt
    app.tick(wall,dt)
    if(!app.paused||dirty){
      draw(time)
      dirty=false
    }
    // Vary only the drawing buffer, never the source geometry or HUD dimensions.
    if(!software&&app.quality!=='ultra'&&nav.moving&&!app.paused&&!nav.transition&&wall-prevZoom>2){
      frames++;interval+=Math.min(.12,elapsed)
      if(frames>64){
        const fps=frames/interval
        const next=fps<27?Math.max(.71,dynamic-.095):fps>49?Math.min(1,dynamic+.07):dynamic
        if(next!==dynamic){dynamic=next;resize();prevZoom=wall}
        interval=frames=0
      }
    }
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
  if(software)app.note('Renderização por software detectada. Aceleração gráfica recomendada.')
  // Small, local thumbnails of the rendered landmarks. Optional for embedding.
  const thumbs=await read('arte/vistas.json').then(s=>JSON.parse(new TextDecoder().decode(s))).catch(()=>({}))
  for(const p of featured)if(p.id&&thumbs[p.id])app.art(p.id,thumbs[p.id])
}
void start().catch(error)
