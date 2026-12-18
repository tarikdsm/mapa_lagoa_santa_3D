/** Real Chromium + WebGL. Exercises the distributed file with HTTP and HTTPS blocked. */
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const dir=resolve('output','playwright')
await mkdir(dir,{recursive:true})
const url=new URL(process.env.URL_MAPA||pathToFileURL(resolve('output','Lagoa-Santa.html')).href)
url.searchParams.set('qa','1')
const browser=await chromium.launch({channel:'chrome',headless:true,args:[
  '--force_high_performance_gpu','--use-angle=d3d11','--enable-unsafe-swiftshader']})
const problems=[]
const mode=process.argv[2]||'all'
const frontId='00e03df9-09a8-41de-a005-dccf89c8b20e'
if(mode==='facade')url.searchParams.set('fachada',frontId)
if(mode==='commerce'){
  url.searchParams.set('comercio','1')
  url.searchParams.set('ramo','postos')
}
const action=(s)=>`[data-act="${s}"]:visible`
try{
  const page=await browser.newPage({viewport:{width:1512,height:888},hasTouch:mode==='mobile',acceptDownloads:true})
  page.on('console',m=>{
    if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,900))
    if(m.type()==='error')problems.push(m.text().slice(0,130))
  })
  page.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,360));problems.push(e.message)})
  if(mode==='lifts'||mode==='all'){
    // A controller already in use elsewhere must never change the linked camera.
    await page.addInitScript(()=>{
      const pad={mapping:'standard',connected:true,buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]}
      pad.buttons[3].pressed=true
      Object.defineProperty(navigator,'getGamepads',{value:()=>[pad,null]})
    })
  }
  const maxTexture=Number(process.env.LIMITE_TEXTURA||0)
  if(maxTexture)await page.addInitScript(size=>{
    const p=WebGL2RenderingContext.prototype,original=p.getParameter
    p.getParameter=function(k){return k===this.MAX_TEXTURE_SIZE?size:original.call(this,k)}
  },maxTexture)
  const requests=[]
  if(url.protocol==='file:')await page.route(/^https?:/,async r=>{requests.push(r.request().url());await r.abort()})
  const delay=ms=>page.waitForTimeout(ms)
  const click=s=>page.locator(action(s)).first().click({timeout:5000})
  const ready=()=>page.waitForFunction(()=>window.lsTest&&!window.lsTest.nav.transition&&window.lsTest.city.settled,null,{timeout:18000})
  const snap=async name=>{
    await delay(185)
    await page.screenshot({path:resolve(dir,name+'.jpg'),quality:91,timeout:18000})
  }
  const coords=()=>page.evaluate(()=>{
    const {city,nav,renderer,panel}=window.lsTest
    const gl=renderer.getContext()
    return [nav.mode,panel,nav.eye.x,nav.eye.y,nav.eye.z,nav.bearing,nav.pitch,nav.altitude,city.hour,renderer.info.render.calls,
            document.querySelector('#where').textContent,gl.getError()].map(v=>typeof v==='number'?+v.toFixed(3):v)
  })
  const start=performance.now()
  await page.goto(url.href,{waitUntil:'domcontentloaded',timeout:45000})
  await page.waitForFunction(()=>document.body.dataset.ready||!document.getElementById('problem')?.hidden,null,{timeout:55000})
  assert.equal(await page.locator('#problem').isVisible(),false,await page.locator('#problem').innerText())
  console.log('Pronto em',Math.round(performance.now()-start)+' ms')
  await ready()
  await delay(720)
  console.log('Inicial',await coords())
  if(maxTexture){
    const sizes=await page.evaluate(()=>{
      const {city,renderer}=window.lsTest
      return [renderer.capabilities.maxTextureSize,city.u.uCover.value.image.width,...['sat','land','day','sign','exhibit'].map(key=>{
        const image=city.graphics[key].image
        return Math.max(image.width,image.height)
      })]
    })
    console.log('Limite de textura, cobertura, satélite, solo, céu, letreiros e atlas',sizes)
    assert.equal(sizes[0],maxTexture)
    assert.ok(sizes.every(n=>n>0&&n<=maxTexture))
  }
  await snap('inicio')
  if(mode==='lifts'||mode==='all'){
    await page.evaluate(()=>window.dispatchEvent(new Event('gamepadconnected')))
    await delay(240)
    assert.equal((await coords())[0],'orbit')
    await page.keyboard.press('u')
    await delay(250)
    assert.equal((await coords())[0],'orbit')
    await page.evaluate(()=>navigator.getGamepads()[0].buttons[3].pressed=false)
    await delay(270)
    await page.evaluate(()=>navigator.getGamepads()[0].buttons[3].pressed=true)
    await page.waitForFunction(()=>window.lsTest.nav.mode==='fly',null,{timeout:5000})
    await page.keyboard.press('u')
    assert.equal(await page.evaluate(()=>window.lsTest.input.controller),false)
    const count=await page.evaluate(()=>window.lsTest.nav.survey.access.lifts.length)
    assert.ok(count>=4)
    for(let i=0;i<count;i++){
      await page.setViewportSize(i%2?{width:360,height:724}:{width:1376,height:820})
      const to=await page.evaluate(i=>{
        const n=window.lsTest.nav
        const {from,to}=n.survey.access.lifts[i]
        n.go({mode:'walk',level:from.level,x:from.at[0],z:from.at[2],distance:1.72,yaw:from.yaw,pitch:0},false)
        return to
      },i)
      await page.waitForFunction(label=>document.getElementById('lift').innerText.includes(label),to.name,{timeout:9000})
      await ready()
      if(i%2)await click('lift')
      else await page.keyboard.press('x')
      await ready()
      const data=await coords()
      assert.ok(Math.hypot(data[2]-to.at[0],data[3]-1.72-to.at[1],data[4]-to.at[2])<.035)
      assert.equal(await page.evaluate(()=>window.lsTest.nav.level),to.level)
      assert.equal(data[11],0)
      await snap('elevador-'+i)
      console.log('Elevador',to.name,data.slice(2,5))
    }
    await page.setViewportSize({width:1512,height:888})
    await click('home');await ready()
  }
  if(mode==='surface'||mode==='all'){
    // Select two different floors at the same coordinates in the real viewer.
    for(const [level,expected] of [['suite',34.469],['atlantica',39.746]]){
      await page.evaluate(level=>{
        const {nav}=window.lsTest
        nav.go({mode:'walk',level,x:-1574.062,z:-91.015,yaw:0,pitch:-89.92,distance:1.72},false)
      },level)
      await ready()
      await page.mouse.click(756,444)
      await page.waitForFunction(()=>window.lsTest.panel==='inspect',null,{timeout:6000})
      const hit=await page.evaluate(()=>window.lsTest.inspector.target)
      assert.equal(hit.site,'atlantica')
      assert.ok(Math.abs(hit.y-expected)<.01&&hit.angle<.01)
      await snap('medida-'+level)
      const request=page.waitForEvent('download',{timeout:5100})
      await click('point-file')
      const file=await request
      const feature=JSON.parse(await readFile(await file.path(),'utf8'))
      assert.equal(feature.geometry.type,'Point')
      assert.equal(feature.properties.nome,'Transamerica Lagoa Santa')
      assert.ok(Math.abs(feature.properties.cota_modelo_m-738-expected)<.01)
      assert.deepEqual(feature.properties.xyz_local,[hit.x,hit.y,hit.z])
      await click('stand')
      await ready()
      assert.equal(await page.evaluate(()=>window.lsTest.nav.level),level)
      assert.ok(Math.abs((await coords())[3]-expected-1.72)<.01)
      console.log('Face, GeoJSON e retorno a pé',level,feature.properties.cota_modelo_m)
    }
    await click('home');await ready()
  }
  if(mode==='commerce'){
    const data=JSON.parse(await readFile('public/data/comercio.json','utf8'))
    const count=await page.locator('.hit').count()
    assert.equal(count,data.locais.filter(b=>b.ramo==='posto').length)
    await page.setViewportSize({width:390,height:844})
    await click('shop-map')
    await click('sat-map')
    await snap('postos-mapa')
    await click('shop-map-toggle')
    await page.selectOption('#shop-group','mercados')
    await page.fill('#query','apoio mineiro')
    await page.press('#query','Enter')
    await ready()
    assert.equal(await page.locator('.shop-info h2').innerText(),'Mart Minas')
    await click('shop-list')
    await page.fill('#query','')
    await page.selectOption('#shop-group','todos')
    const date=new Date(data.edicao.slice(0,7)+'-01T00:00:00Z')
    date.setUTCMonth(date.getUTCMonth()-23)
    const first=date.toISOString().slice(0,7)
    for(const filter of ['visual','recente','fachada']){
      await page.selectOption('#shop-kind',filter)
      const expected=data.locais.filter(b=>filter==='visual'?b.guia||b.imagens?.length:
        b.imagens?.some(p=>p.tipo==='foto'&&p.data>=first&&p.data<=data.edicao.slice(0,7)&&
          (filter==='recente'?['exterior','interior','conjunto']:['exterior','conjunto']).includes(p.assunto)))
      assert.equal(await page.evaluate(()=>window.lsTest.results.length),expected.length)
    }
    await page.fill('#query','Conde Dolabela 1711')
    await click('hit:0')
    await ready()
    await page.click('.shop-refs summary')
    assert.match(await page.locator('.shop-refs').innerText(),/fev 2026/)
    const href=await page.locator('.shop-refs a').first().getAttribute('href')
    assert.ok(data.locais.find(b=>b.id==='supernossovarzea').imagens.some(p=>p.fonte===href))
    await snap('fachada-com-data')
    await click('shop-list')
    await page.fill('#query','')
    await page.selectOption('#shop-kind','foto')
    assert.equal(await page.evaluate(()=>window.lsTest.results.length),data.locais.filter(b=>b.guia).length)
    await page.fill('#query','Meu Bhar')
    await click('hit:0')
    await ready()
    await snap('comercio-celular')
    assert.ok(await page.evaluate(()=>window.lsTest.nav.camera.view?.enabled))
    await click('stop-at:meubhar')
    await ready()
    assert.ok(!await page.evaluate(()=>window.lsTest.nav.camera.view?.enabled))
    await page.setViewportSize({width:1280,height:738})
    await click('map')
    await click('shop-map-toggle')
    await snap('comercio-grupos')
    const pin=await page.evaluate(()=>{
      const atlas=window.lsTest.atlas
      const marker=atlas.pins.find(p=>p.shops.some(s=>s.business.id==='mercadao'))
      const r=atlas.large.getBoundingClientRect()
      return {x:r.left+marker.a,y:r.top+marker.b,n:marker.shops.length}
    })
    await page.mouse.click(pin.x,pin.y)
    assert.equal(await page.evaluate(()=>window.lsTest.results.length),pin.n)
    await click('shop-list')
    assert.equal(await page.evaluate(()=>window.lsTest.results.length),data.locais.length)
    assert.equal(await page.locator('.hit').count(),48)
    await page.locator('#results').evaluate(list=>list.scrollTop=list.scrollHeight)
    await page.waitForFunction(()=>document.querySelectorAll('.hit').length>=96)
    await page.fill('#query','Carrefour')
    await page.press('#query','Enter')
    await ready()
    assert.match(await page.locator('.shop-info h2').innerText(),/Supernosso/)
    assert.equal((await coords()).at(-1),0)
    console.log('Catálogo e mapa',data.locais.length,'postos',count,'agrupados',pin.n)
  }else if(mode==='cars'){
    const pose=async()=>page.evaluate(()=>{
      const {nav}=window.lsTest
      const c=nav.survey.parking.cars.find(c=>c.seed===45134)
      nav.go({mode:'walk',x:c.x+3.77*c.dx+3.48*c.dz,z:c.z+3.77*c.dz-3.48*c.dx,
        yaw:Math.atan2(c.dz,c.dx)*180/Math.PI-132,pitch:-11,distance:1.72,fov:46},false)
      window.lsTest.setHour(11.4)
    })
    const state=async on=>{
      // A layer change invalidates detail blocks on the next animation frame.
      await page.waitForFunction(show=>window.lsTest.city.root.children.some(
        m=>m.name==='Carros de rua'&&m.visible)===show,on,{timeout:6500})
      return page.evaluate(()=>{
      const {nav,city}=window.lsTest,c=nav.survey.parking.cars.find(c=>c.seed===45134)
      const visible=city.root.children.some(m=>m.name==='Carros de rua'&&m.visible)
      return [visible,nav.survey.cars,!nav.survey.canStand(c.x,c.z)]
      })
    }
    for(const [width,height] of [[1512,888],[390,844]]){
      await page.setViewportSize({width,height})
      await pose()
      await page.waitForFunction(()=>window.lsTest.city.u.uViewOrigin.value.distanceTo(window.lsTest.nav.eye)<.001)
      await ready()
      assert.deepEqual(await state(true),[true,true,true])
      await snap('sao-joao-'+width)
      await click('layers')
      const input=page.locator('[data-layer="cars"]')
      await input.uncheck()
      await ready()
      assert.deepEqual(await state(false),[false,false,false])
      await input.check()
      await ready()
      assert.deepEqual(await state(true),[true,true,true])
      await click('close')
      console.log('Carros, camadas e colisão · Rua São João',width)
    }
  }else if(mode==='lights'){
    const angle=310.03
    await page.evaluate(yaw=>{
      const {nav}=window.lsTest
      nav.go({mode:'walk',x:133.41,z:-192.404,distance:1.72,yaw,pitch:4,fov:62},false)
      window.lsTest.setHour(19.56)
    },angle)
    await page.waitForFunction(()=>window.lsTest.city.u.uViewOrigin.value.distanceTo(window.lsTest.nav.eye)<.001)
    await ready()
    const glow=()=>page.evaluate(()=>window.lsTest.city.root.getObjectByName('Brilho das luminárias').visible)
    assert.equal(await glow(),true)
    await snap('orla-noite')
    for(const [width,height] of [[1512,888],[390,844]]){
      await page.setViewportSize({width,height})
      await ready()
      const hit=await page.evaluate(()=>{
        const {nav}=window.lsTest
        const w=nav.world
        const p=nav.survey.lighting.fixtures.find(p=>p.records&&p.road?.id===181362914&&
          Math.hypot(p.x-133.41,p.z+192.404)<24)
        if(!p)throw Error('Poste da orla não encontrado')
        const x=p.x+p.dz*p.reach,z=p.z-p.dx*p.reach
        const y=w.terrain.y(p.x,p.z)+p.armHeight-.071
        const dx=x-nav.eye.x,dz=z-nav.eye.z
        nav.go({...nav.view(),yaw:Math.atan2(dx,-dz)*180/Math.PI,pitch:Math.atan2(y-nav.eye.y,Math.hypot(dx,dz))*180/Math.PI},false)
        return {x:p.x,z:p.z,records:p.records}
      })
      await ready()
      await delay(180)
      await page.mouse.click(width/2,height/2)
      await page.waitForFunction(()=>window.lsTest.panel==='inspect')
      const text=await page.locator('.inspection').innerText()
      assert.match(text,/IP 04\/2024/)
      assert.match(text,/Getúlio Vargas/)
      await snap('poste-'+width)
      const request=page.waitForEvent('download',{timeout:5500})
      await click('point-file')
      const file=await request
      const {geometry,properties:p}=JSON.parse(await readFile(await file.path(),'utf8'))
      assert.equal(geometry.type,'Point')
      assert.equal(p.registros_ip,hit.records)
      assert.deepEqual([p.xyz_local[0],p.xyz_local[2]],[hit.x,hit.z])
      console.log('Poste',width,p.via,p.altura_m,p.registros_ip)
      await click('close')
    }
    await page.evaluate(()=>window.lsTest.city.setSatellite(true))
    await delay(310)
    assert.equal(await glow(),false)
    await page.evaluate(()=>{const c=window.lsTest.city;c.setSatellite(false);c.setHour(11)})
    await ready()
    assert.equal(await glow(),false)
    assert.equal((await coords())[11],0)
  }else if(mode==='facade'){
    for(const [width,height] of [[1512,888],[380,790]]){
      await page.setViewportSize({width,height})
      if(width<500){
        await page.reload({waitUntil:'domcontentloaded'})
        await page.waitForFunction(()=>document.body.dataset.ready,null,{timeout:55000})
        await ready()
        await delay(700)
      }
      const before=await coords()
      assert.equal(before[0],'walk')
      assert.equal(before[11],0)
      await snap('rua-'+width)
      await page.mouse.click(width/2,height/2)
      await page.waitForFunction(()=>window.lsTest.panel==='inspect',null,{timeout:6000})
      const text=await page.locator('.inspection').innerText()
      assert.match(text,/Frente estimada/)
      assert.match(text,/Indício em 2022 · IBGE/)
      assert.match(text,/Nilo Figueiredo/)
      const ref=new URL(await page.locator('.inspection a.link').getAttribute('href'))
      const view=await page.evaluate(()=>{
        const {city,inspector}=window.lsTest
        const {x,z,yaw}=inspector.frontView
        return {...city.world.coords.gps(x,z),bearing:city.world.coords.trueBearing(x,z,yaw),x,z}
      })
      assert.equal(ref.searchParams.get('viewpoint'),view.lat.toFixed(7)+','+view.lon.toFixed(7))
      assert.equal(ref.searchParams.get('heading'),view.bearing.toFixed(2))
      await snap('fachada-'+width)
      const download=page.waitForEvent('download',{timeout:9000})
      await click('point-file')
      const feature=JSON.parse(await readFile(await (await download).path(),'utf8'))
      assert.equal(feature.geometry.type,'Polygon')
      assert.equal(feature.properties.id,frontId)
      assert.ok(Math.abs(feature.properties.frente_m-7.26154)<.001)
      assert.equal(feature.properties.atividade_provavel_2022,'Comércio')
      await click('facade')
      await ready()
      const after=await coords()
      assert.equal(after[0],'walk')
      assert.ok(Math.hypot(after[2]-view.x,after[4]-view.z)<.002)
      await page.keyboard.down('w')
      await delay(420)
      await page.keyboard.up('w')
      const end=await coords()
      assert.ok(Math.hypot(end[2]-view.x,end[4]-view.z)>.25)
      assert.equal(end[11],0)
      console.log('Fachada, consulta, GeoJSON, rua e caminhada',width,feature.properties.via_frente)
    }
  }else if(mode==='ground'){
    const go=async (x,z,yaw,pitch)=>{
      await page.evaluate(view=>window.lsTest.nav.go(view,false),{x,z,yaw,pitch,mode:'walk',distance:1.72})
      await ready()
      assert.equal((await coords())[11],0)
    }
    const plants=async shown=>page.waitForFunction(shown=>{
      const grass=window.lsTest.city.grass
      return grass.mesh.visible===shown&&(grass.geometry.instanceCount>0)===shown
    },shown,{timeout:9000})
    await go(637,-2056,-31,-5)
    await click('layers');await click('quality:high');await plants(true)
    await click('close');await snap('capim')
    await click('layers')
    await click('quality:low');await plants(false)
    await click('quality:medium');await plants(true)
    await click('satellite');await plants(false)
    await click('model');await plants(true)
    await page.locator('[data-layer="trees"]').uncheck();await plants(false)
    await page.locator('[data-layer="trees"]').check();await plants(true)
    await click('close')
    for(const [x,z,label,field] of [[453,-2003,'Terra exposta','terra'],[656,-2097,'Vegetação','vegetacao']]){
      await go(x,z,0,-89.9)
      await page.mouse.click(756,444)
      await page.waitForFunction(()=>window.lsTest.panel==='inspect')
      assert.ok((await page.locator('.inspection').innerText()).includes(label))
      const request=page.waitForEvent('download',{timeout:5400})
      await click('point-file')
      const file=await request
      const {properties}=JSON.parse(await readFile(await file.path(),'utf8'))
      assert.ok(properties.pesos_visuais[field]>.9)
      console.log(label,properties.pesos_visuais)
      await snap('cobertura-'+field);await click('close')
    }
    await page.setViewportSize({width:390,height:844})
    await go(657,-2097,-99,-8);await plants(true)
    await snap('capim-celular')
    assert.equal((await coords())[11],0)
  }else if(mode==='film'){
    const track=page.locator('#cinema input')
    const seek=async seconds=>{
      await track.evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},seconds)
      await delay(183);await ready()
    }
    if(!await track.isVisible()){
      await page.setViewportSize({width:320,height:670})
      await click('library')
      await snap('cinema-menu')
      await click('film')
    }
    await track.waitFor({state:'visible'})
    await page.waitForFunction(()=>Number(document.querySelector('#cinema input').value)>.46)
    await page.keyboard.press('Space')
    await ready()
    const t=await track.inputValue()
    await delay(327)
    assert.equal(t,await track.inputValue())
    const sizes=[[1366,768],[390,844],[320,668],[844,390]]
    for(const [i,[width,height]] of sizes.entries()){
      await page.setViewportSize({width,height})
      await seek([2,11,47,83][i])
      console.log('Cena',await page.locator('#cinema .film-name').innerText(),width,height)
      await snap('filme-'+width)
      const fit=await page.locator('#cinema button,#cinema input').evaluateAll(nodes=>nodes.every(n=>{
        const r=n.getBoundingClientRect()
        return r.x>=-.5&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight
      }))
      assert.ok(fit)
      assert.equal((await coords()).at(-1),0)
    }
    await page.keyboard.press('ArrowLeft')
    await ready()
    assert.equal(await page.locator('#cinema .film-name').innerText(),'Piquenique Literário')
    await click('film-next');await ready()
    assert.equal(await page.evaluate(()=>window.lsTest.nav.level),'lagoon')
    const deck=await coords()
    await click('film-exit');await delay(285)
    assert.equal(await track.isVisible(),false)
    const back=await coords()
    assert.equal(back[0],'walk')
    assert.deepEqual(deck.slice(2,7),back.slice(2,7))
    assert.equal(await page.evaluate(()=>window.lsTest.nav.level),'lagoon')
    await page.keyboard.press('i');await page.keyboard.press('Space')
    await seek(90)
    await click('film-pause');await delay(475)
    assert.ok(Number(await track.inputValue())<3)
    await page.keyboard.press('Space')
    await seek(28.4)
    const dome=await coords()
    await page.keyboard.press('w')
    assert.equal(await track.isVisible(),false)
    const control=await coords()
    assert.equal(control[0],'walk')
    assert.ok(Math.abs(dome[4]-control[4])<.38)
    assert.equal(await page.locator('#hud').isVisible(),true)
    console.log('Controle manual',control.slice(2,7))
  }else if(mode==='mobile'){
    const phone=async (state,width,height)=>{
      await page.setViewportSize({width,height})
      await ready()
      await snap('celular-'+state+'-'+width)
      const blocked=await page.evaluate(()=>{
        const items=[]
        for(const el of document.querySelectorAll('#hud button,#hud select,#seek')){
          const r=el.getBoundingClientRect()
          if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue
          const other=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          if(!el.contains(other)||r.x<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.y<-.5)
            items.push([el.dataset.act||el.id,other?.id||other?.className])
        }
        for(const x of [.1,.5,.9]){
          const element=document.elementFromPoint(innerWidth*x,innerHeight*.5)
          if(element?.id!=='world')items.push(['horizonte '+x,element?.className])
        }
        return items
      })
      assert.deepEqual(blocked,[],state+' '+width+' '+JSON.stringify(blocked))
    }
    await page.setViewportSize({width:390,height:844})
    await click('library')
    await click('stop-at:aviaozinho')
    for(const [w,h] of [[390,844],[320,568],[610,694],[680,960]])await phone('entrada',w,h)
    await click('next-stop')
    await click('next-stop')
    await phone('motor',360,800)
    const angle=()=>page.evaluate(()=>window.lsTest.nav.camera.fov)
    const fov=await angle()
    await page.locator(action('in')).tap()
    assert.ok(await angle()<fov)
    await page.locator(action('hide')).tap()
    assert.equal(await page.locator('#hud').isVisible(),false)
    await page.locator(action('show')).tap()
    await click('end-route')
    await click('tour')
    await page.locator('#ride').selectOption('topo')
    await click('pause')
    await phone('perfil',320,568)
    await click('stop')
    await click('photo')
    await page.waitForFunction(()=>!window.lsTest.photos.loading)
    await phone('panorama',320,568)
    await click('close-photo')
    await page.evaluate(()=>{
      const n=window.lsTest.nav
      const {from}=n.survey.access.lifts[0]
      n.go({mode:'walk',level:from.level,x:from.at[0],z:from.at[2],distance:1.72,yaw:from.yaw,pitch:0},false)
    })
    await page.waitForSelector('#lift:visible')
    await phone('elevador',360,724)
    await page.locator(action('lift')).tap()
    assert.equal((await coords())[11],0)
  }else if(mode==='walks'){
    const ride=page.locator('#ride')
    if(!await ride.isVisible())await click('tour')
    await ready()
    assert.equal(await ride.locator('option').count(),await page.evaluate(()=>window.lsTest.nav.rides.length))
    assert.ok(await ride.locator('optgroup').count()===2)
    assert.ok(await ride.locator('option').count()>=21)
    await page.keyboard.press('l')
    await page.locator('[data-layer="fair"]').uncheck()
    await page.keyboard.press('Escape')
    await ready()
    const fair=()=>page.evaluate(()=>{
      const {city,nav}=window.lsTest
      return [city.layers.fair,nav.survey.fair,!!city.root.children.find(m=>m.userData.site==='feira')?.visible]
    })
    assert.deepEqual(await fair(),[false,false,false])
    const status=()=>page.evaluate(()=>{
      const {nav:n,renderer:r}=window.lsTest
      const x=document.querySelector('.transport').getBoundingClientRect()
      return {id:n.ride.id,onFoot:n.ride.onFoot,mode:n.mode,altitude:n.altitude,paused:n.paused,
        progress:n.tourPosition,offscreen:x.x<0||x.right>innerWidth||x.bottom>innerHeight+1,gl:r.getContext().getError()}
    })
    for(const [id,width,height] of [['olhos',1440,880],['recanto',1324,767],['calcada',375,812],['olhos',320,668],
      ['feira',390,794],['rosario',360,733],['matriz',1256,755],['socorro',390,844],
      ['floriano',360,800],['estadio',393,852],['areiao',375,812],['peteca',390,800],
      ['ninho',390,868],['rodoviaria',360,800],['biblia',390,844],['topo',320,668],['crista',1186,725],
      ['fluminense',390,844],['aviaozinho',390,844],['ppsma',375,801],
      ['rancho',360,812],['farmelhor',1248,744],['hotellund',390,844],['lagoon',320,668],['atlantica',1440,824]]){
      await page.setViewportSize({width,height})
      await ride.selectOption(id)
      await ready()
      const a=await status()
      await page.waitForFunction(pos=>window.lsTest.nav.tourPosition>pos+.15,a.progress,{timeout:12000})
      await click('pause')
      const b=await status()
      assert.equal(b.mode,'tour')
      assert.equal(b.id,id)
      if(id==='feira')assert.deepEqual(await fair(),[true,true,true])
      assert.equal(b.gl,0)
      assert.equal(b.paused,true)
      if(b.onFoot)assert.ok(Math.abs(b.altitude-1.72)<.13)
      const stage=page.locator('#trail-stage')
      if(id==='topo'||id==='crista'){
        await stage.selectOption({label:id==='topo'?'Vista da lagoa':'Bicicleta na crista'})
        await page.waitForFunction(()=>window.lsTest.nav.tourPosition>120)
        const step=await status()
        assert.ok(Math.abs(step.progress-(id==='topo'?2390.57:157.63))<.1&&step.paused)
        assert.ok(await stage.evaluate(s=>s.getBoundingClientRect().width<300))
        assert.ok(await page.locator('#trail-chart').isVisible())
        assert.equal(await page.locator('#rise').textContent(),id==='topo'?'↑ 168 m':'↑ 14 m')
      }else assert.ok(!await stage.isVisible())
      if(id==='estadio'){
        await page.locator('#seek').evaluate(r=>{r.value='1000';r.dispatchEvent(new Event('input'))})
        await page.waitForFunction(()=>document.querySelector('#where')?.textContent==='Estádio Dr. Lindouro Avelar')
        assert.ok(await page.evaluate(()=>window.lsTest.nav.finished))
      }
      if(id==='hotellund'||id==='farmelhor'){
        await page.locator('#seek').evaluate((slider,id)=>{
          slider.value=id==='hotellund'?'1000':'495'
          slider.dispatchEvent(new Event('input'))
        },id)
        await ready()
        const room=id==='hotellund'?'Hotel Lund':'Drogaria FarMelhor'
        await page.waitForFunction(room=>document.querySelector('#where')?.textContent===room,room,{timeout:5500})
        assert.equal(await page.evaluate(()=>window.lsTest.nav.level),id==='hotellund'?'piso-lund':'')
      }
      if(id==='biblia'){
        // Pausing the walk stops the camera, the flag still catches the wind.
        const mesh=await page.evaluateHandle(()=>{
          const {city,nav}=window.lsTest
          nav.seek(113.06)
          const {geometry}=city.root.children.find(m=>m.userData.site==='biblia')
          const p=geometry.getAttribute('position'),face=geometry.getAttribute('surface').array
          const first=face.findIndex((v,i)=>i%4===3&&v===56)>>2
          if(first<0)throw Error('Bandeira ausente')
          const edge=first+42
          return {p,edge,x:p.getX(edge),z:p.getZ(edge)}
        })
        await page.waitForFunction(({p,edge,x,z})=>Math.hypot(p.getX(edge)-x,p.getZ(edge)-z)>.08,mesh,{timeout:8000})
        await mesh.dispose()
        assert.ok(Math.abs((await status()).progress-113.06)<.02)
      }
      assert.equal(b.offscreen,false)
      console.log(id,width,'altura',b.altitude.toFixed(2),'trecho',b.progress.toFixed(1))
      await snap('passeio-'+id+'-'+width)
      await click('speed')
    }
    await page.locator('#seek').evaluate(r=>{r.value='1000';r.dispatchEvent(new Event('input'))})
    const done=await status()
    assert.equal(done.paused,true)
    assert.equal(await page.evaluate(()=>window.lsTest.nav.finished),true)
    await click('pause')
    const replay=await status()
    assert.ok(replay.progress<done.progress/2&&!replay.paused)
    await click('stop')
    await ready()
    assert.equal((await coords())[0],'walk')
    assert.equal(await page.evaluate(()=>window.lsTest.nav.level),'atlantica')
    await page.keyboard.press('j')
    await click('stop-at:rosario')
    await click('story')
    await snap('roteiro-capela')
    await click('ride:rosario')
    await ready()
    assert.equal((await status()).id,'rosario')
    assert.equal((await status()).mode,'tour')
    // Press and release before the next animation frame. The guide must hand
    // control to the walker even if no movement key is down at the next poll.
    const tap=await page.evaluate(()=>{
      const {nav}=window.lsTest
      nav.spin(.16,.46)
      const before=nav.pitch
      for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{code:'KeyW',key:'w'}))
      return [nav.mode,before,nav.pitch]
    })
    assert.equal(tap[0],'walk')
    assert.ok(Math.abs(tap[1]-tap[2])<1e-7)
    await click('tour')
    await ride.selectOption('socorro')
    await ready()
    await page.keyboard.press('Escape')
    assert.equal((await coords())[0],'walk')
    await page.setViewportSize({width:360,height:746})
    await page.keyboard.press('j')
    await click('stop-at:areiao')
    await click('story')
    await snap('roteiro-areiao')
    assert.ok(await page.locator('[data-act="ride:areiao"]').isVisible())
    await click('ride:peteca')
    await ready()
    assert.equal((await status()).id,'peteca')
  }else if(mode!=='initial'&&mode!=='lifts'&&mode!=='surface'){
    const check=async (name,expect,test=null)=>{
      await ready()
      const a=await coords()
      console.log(name,a.join(' '))
      if(expect)assert.equal(a[0],expect)
      if(test)test(a)
      assert.equal(a.at(-1),0)
      await snap(name)
    }
    await click('library')
    await snap('roteiro')
    assert.ok(await page.locator('.destination').count()>=8)
    assert.equal(await page.locator('img[data-picture]').evaluateAll(images=>images.every(e=>e.complete&&e.naturalWidth>32)),true)
    await click('stop-at:matriz')
    await click('next-stop')
    await check('interior','walk',a=>{assert.equal(a[7],1.72);assert.match(a[10],/Saúde/)})
    await click('story')
    await snap('roteiro-matriz')
    await click('stop-at:cupula')
    assert.ok((await coords())[6]>1.3)
    await page.keyboard.press('PageUp')
    assert.ok((await coords())[6]<.4)
    await click('end-route')
    await page.keyboard.press('j')
    await click('autoroute')
    await ready()
    await page.waitForFunction(()=>window.lsTest.visits.at===1,null,{timeout:30500})
    assert.ok(await page.evaluate(()=>window.lsTest.visits.playing))
    await page.keyboard.press('k')
    assert.ok(!await page.evaluate(()=>window.lsTest.visits.playing))
    await page.keyboard.press('Escape')
    assert.ok(!await page.locator('#visit').isVisible())
    await click('search')
    await snap('lugares')
    await page.fill('#query','Botelho')
    await page.keyboard.press('Enter')
    await check('botelho','fly')
    await page.keyboard.press('Digit3')
    await check('caminhando','walk',a=>assert.ok(a[7]>1.64&&a[7]<2.1))
    const old=await coords()
    await page.keyboard.down('w')
    await delay(650);await page.keyboard.up('w')
    const now=await coords()
    assert.ok(Math.hypot(old[2]-now[2],old[4]-now[4])>.35)
    await page.mouse.move(462,443);await page.mouse.down();await page.mouse.move(583,477,{steps:8});await page.mouse.up()
    assert.ok(Math.abs((await coords())[5]-old[5])>2)
    await page.keyboard.press('r')
    await ready()
    await page.mouse.click(543,554)
    assert.ok((await coords())[1]==='inspect')
    await snap('inspecao')
    await click('start-line')
    await page.mouse.click(720,493)
    await page.mouse.click(843,392)
    assert.ok((await page.evaluate(()=>window.lsTest.inspector.measure?.total))>250)
    await snap('medicao')
    const download=page.waitForEvent('download',{timeout:5100})
    await click('section-file')
    console.log('Exportação', (await download).suggestedFilename())
    await click('undo')
    await page.keyboard.press('Escape')
    await click('layers')
    await click('satellite')
    await page.locator('[data-layer="contours"]').check()
    await check('satelite','orbit')
    await page.locator('[data-layer="contours"]').uncheck()
    await click('model');await click('quality:medium')
    await click('close')
    await click('time');await click('hour:17.1')
    await check('entardecer','orbit',a=>assert.equal(a[8],17.1))
    await click('hour:10');await click('close')
    await page.keyboard.press('m')
    await snap('atlas')
    await click('sat-map')
    await click('zoomin')
    await snap('atlas-foto')
    await click('close')
    await click('tour')
    await delay(1500)
    await click('pause');await click('speed')
    await check('passeio','tour')
    await click('stop')
    await click('photo')
    await page.waitForFunction(()=>!window.lsTest.photos.loading)
    await check('panorama','photo')
    await click('next-photo');await delay(450)
    await click('compare');await delay(425)
    await check('comparacao','photo')
    await click('close-photo')
    await click('home');await ready()
    await page.keyboard.press('h')
    assert.equal(await page.locator('#hud').isVisible(),false)
    await page.keyboard.press('h')
    await click('help')
    await snap('ajuda');await page.keyboard.press('Escape')
    await click('search')
    await page.fill('#query','-19.651771, -43.9077683')
    await page.keyboard.press('Enter');await ready()
    await snap('gps')
    await page.keyboard.press('r')
    await ready()
    await page.setViewportSize({width:390,height:844})
    await delay(230)
    await snap('celular')
    await click('library')
    await snap('celular-roteiro')
    await click('stop-at:rosario')
    await click('next-stop')
    await ready()
    await snap('celular-nave')
    await click('story')
    await snap('celular-historia')
    await click('close')
    await click('end-route')
    await click('search')
    await snap('celular-busca')
    await page.keyboard.press('Escape')
    await click('map')
    await snap('celular-mapa')
    await click('close')
    await page.setViewportSize({width:1280,height:720})
    await delay(260)
    await click('fly')
    await page.keyboard.down('w');await page.keyboard.down('Shift')
    await delay(1700)
    await page.keyboard.up('Shift');await page.keyboard.up('w')
    await check('voo','fly')
  }
  console.log('Requisições externas',requests.length,'Erros',problems.length)
  assert.deepEqual(requests,[])
  assert.deepEqual(problems,[])
}finally{await browser.close()}
