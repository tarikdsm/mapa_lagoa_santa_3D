import type { WebGLRenderer } from 'three'
import { clamp, rad, type XZ } from '../world/geo.ts'
import type { Quality, World } from '../world/data.ts'
import type { LagoaSanta, Layer } from '../render/city.ts'
import { PhotoRoom } from '../render/panorama.ts'
import { Input, editing } from '../navigation/input.ts'
import { Observer } from '../navigation/observer.ts'
import { loadLocation, shareLocation, site } from '../navigation/links.ts'
import { facadeView } from '../world/frontage.ts'
import { home, Index, roadPlace, type Place } from '../navigation/places.ts'
import { itinerary, nearestStop, stopIndex } from '../navigation/itinerary.ts'
import { Screening } from './screening.ts'
import { Visits } from './visits.ts'
import { Atlas } from './atlas.ts'
import { Elevation } from './elevation.ts'
import { icon } from './icons.ts'
import { Inspector, esc, heading, num, button } from './inspect.ts'
import { controls, credits, photoLink } from './help.ts'

export const el=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
const actions=(k:string)=>document.querySelectorAll<HTMLElement>(`[data-act="${k}"]`)
const active=(k:string,on:boolean)=>actions(k).forEach(b=>{b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))})
const clean=(s:string)=>s.split(' · MG-010')[0]
const hours=(v:number)=>String(Math.floor(v)).padStart(2,'0')+':'+String(Math.round(v*60)%60).padStart(2,'0')
const modes=['orbit','fly','walk'] as const
const layers:[Layer|'contours',string,string][]=[
  ['buildings','building','Construções'],['roads','road','Ruas e calçadas'],['trees','tree','Vegetação'],
  ['lakes','water','Lagoas'],['details','detail','Fachadas e mobiliário'],['fair','market','Feira de domingo'],
  ['cars','car','Carros nas ruas'],['contours','terrain','Curvas de nível · 5 e 20 m']
]
const quality={low:'Baixa',medium:'Média',high:'Alta',ultra:'Ultra'}
const byAct:Record<string,string>={Digit1:'orbit',Digit2:'fly',Digit3:'walk',KeyV:'mode',KeyM:'map',KeyR:'home',
  KeyI:'film',KeyN:'north',KeyL:'layers',KeyH:'hide',KeyF:'full',KeyG:'measure',KeyP:'tour',Equal:'in',NumpadAdd:'in',
  Minus:'out',NumpadSubtract:'out',KeyT:'time',KeyB:'photo',KeyC:'share',KeyX:'lift',KeyU:'controller'}
type Panel=''|'map'|'time'|'layers'|'help'|'credits'|'inspect'|'measure'|'search'|'library'|'story'
const tips={
  orbit:'Arraste para girar  ·  Role para aproximar  ·  Clique para inspecionar',
  fly:'W A S D para voar  ·  Q e E para altura  ·  Shift para acelerar',
  walk:'W A S D para andar  ·  Arraste para olhar  ·  Espaço para pular',
  tour:'',photo:''
}

export class Explorer {
  readonly nav:Observer
  readonly index:Index
  readonly atlas:Atlas
  readonly inspector:Inspector
  readonly elevation:Elevation
  readonly visits:Visits
  readonly movie:Screening
  readonly input:Input
  readonly world:World
  readonly reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  panel:Panel=''
  hidden=false
  quality:Quality
  private results:Place[]=[]
  private selected=0
  private lastMode=''
  private lastHud=-1
  private timer=0
  private tipTimer=0
  private thumbnails=new Map<string,string>()
  private lastAction=0
  constructor(readonly city:LagoaSanta,readonly renderer:WebGLRenderer,readonly photos:PhotoRoom,
    readonly resize:()=>void,initial:Quality){
    this.quality=initial
    this.world=city.world
    const w=this.world,nav=this.nav=new Observer(w)
    this.elevation=new Elevation(nav,el('tour'))
    this.index=new Index(w)
    this.visits=new Visits(el('visit'),nav,this.reduced,key=>this.prepareVisit(key))
    this.movie=new Screening(el('cinema'),nav,t=>this.setHour(t))
    this.inspector=new Inspector(city,nav,el('guide'))
    this.atlas=new Atlas(w,nav,city.graphics.sat.image as HTMLImageElement|HTMLCanvasElement,el('minimap'),el('atlas'),p=>{
      this.close()
      if(p==='photo')this.photo(0)
      else if('view' in p)this.visit(p)
      else {
        this.visits.end()
        if(nav.mode==='walk')nav.setMode('walk',p)
        else nav.go({mode:'orbit',x:p.x,z:p.z,distance:clamp(nav.mode==='orbit'?nav.radius*.24:nav.altitude*1.46,86,428),
          pitch:-33,yaw:nav.bearing},!this.reduced)
        this.note(this.placeName(p))
      }
    })
    this.input=new Input(el('world'),nav,(x,y)=>this.tap(x,y),code=>this.act(byAct[code]),()=>{
      this.visits.pause()
      this.lastAction=performance.now()
    })
    document.addEventListener('click',e=>{
      const t=e.target as HTMLElement
      const control=t.closest<HTMLElement>('[data-act]')
      if(control){
        const a=control.dataset.act!
        this.act(a)
        if(control instanceof HTMLButtonElement)control.blur()
      }else if(t===el('overlay'))this.close()
    })
    document.addEventListener('keydown',e=>this.key(e))
    document.addEventListener('fullscreenchange',()=>el('fullscreen-icon').innerHTML=icon(document.fullscreenElement?'shrink':'expand',18))
    el('panel').addEventListener('change',e=>{
      const t=e.target as HTMLInputElement
      if(t.dataset.layer==='contours')city.setContours(t.checked)
      else if(t.dataset.layer==='fair')this.fair(t.checked)
      else if(t.dataset.layer==='cars')this.cars(t.checked)
      else if(t.dataset.layer)city.setLayer(t.dataset.layer as Layer,t.checked)
    })
    const ride=el<HTMLSelectElement>('ride')
    for(const [walk,title] of [[false,'Voltas nas lagoas'],[true,'Caminhadas guiadas']] as const){
      const group=document.createElement('optgroup')
      group.label=title
      for(const r of nav.rides)if(!!r.walk===walk)group.append(new Option(r.name,r.id))
      ride.append(group)
    }
    ride.onchange=()=>{this.ride(ride.value);ride.blur()}
    el<HTMLInputElement>('seek').oninput=e=>{
      nav.seek(Number((e.target as HTMLInputElement).value)/1000*nav.length)
    }
    const params=new URLSearchParams(location.search)
    const state=loadLocation(params,w)
    if(!state.fair)this.fair(false)
    if(!state.cars)this.cars(false)
    const uid=params.get('fachada')
    if(uid&&!state.view&&!state.tour&&state.photo===undefined){
      const b=w.buildings.find(b=>b.uid===uid)
      state.view=b&&facadeView(nav.survey,b,innerWidth/innerHeight,city.streets.poles)
      if(!state.view)this.note('Não há vista de rua para essa edificação.')
    }
    if(state.view)nav.go(state.view,false)
    if(state.hour!==undefined)this.setHour(state.hour)
    if(state.satellite)city.setSatellite(true)
    if(state.contours)city.setContours(true)
    if(state.photo!==undefined||state.tour){
      if(state.photo!==undefined){
        void this.photo(state.photo)
        nav.comparing=state.compare
      }else{
        this.ride(state.ride)
        nav.paused=state.paused
        nav.seek(state.along??nav.tourPosition)
        if(state.speed!==undefined&&[.5,1,2,4,8,16].includes(state.speed))nav.speed=Math.min(state.speed,nav.maxSpeed)
        nav.tour(0,true)
      }
      const yaw=((state.yaw??nav.bearing)-nav.bearing+540)%360-180
      nav.spin(yaw*rad,state.pitch===undefined?0:state.pitch*rad-nav.pitch)
      if(state.fov!==undefined)nav.zoom((state.fov-nav.camera.fov)/3.65)
    }
    const route=params.get('roteiro')
    if(route&&!state.tour&&state.photo===undefined){
      if(route==='1')this.startVisit(itinerary[0].id,true)
      else if(stopIndex(route)>=0)this.startVisit(route)
    }
    if(params.get('filme')==='1')this.startFilm(Number(params.get('segundo')),state.paused)
    else if(params.get('limpo')==='1')this.toggleHud(true)
    if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch')
  }

  get paused(){return ['map','help','credits','search','story','library'].includes(this.panel)}
  get activePhoto(){return this.nav.mode==='photo'&&!this.nav.comparing}
  get recent(){return performance.now()-this.lastAction<420}
  art(id:string,url:string){
    this.thumbnails.set(id,url)
    document.querySelectorAll<HTMLImageElement>('img[data-picture]').forEach(p=>{if(p.dataset.picture===id)p.src=url})
  }
  note(text:string){
    const pop=el('toast')
    pop.textContent=text;pop.classList.add('visible')
    clearTimeout(this.timer)
    this.timer=window.setTimeout(()=>pop.classList.remove('visible'),2540)
  }
  key(e:KeyboardEvent){
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey)return
    if(this.movie.active){
      if(e.code==='Enter'&&e.target instanceof HTMLButtonElement)return
      if(editing(e.target)&&e.code.startsWith('Arrow'))return
      const code:Record<string,string>={
        Space:'film-pause',KeyK:'film-pause',ArrowLeft:'film-back',ArrowRight:'film-next',
        PageUp:'film-back',PageDown:'film-next',KeyF:'full',KeyC:'share',Escape:'film-exit',KeyI:'film-exit'
      }
      if(code[e.code]){
        e.preventDefault()
        if(!e.repeat)this.act(code[e.code])
        return
      }
      if(!['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyJ','KeyR'].includes(e.code))return
      this.leaveFilm()
    }
    if(e.key==='Escape'){
      if(this.panel)this.close()
      else if(this.hidden)this.toggleHud(false)
      else if(this.visits.current)this.visits.end()
      else if(this.nav.mode==='tour')this.act('stop')
      else if(this.nav.mode==='photo')this.act('close-photo')
      else this.act('home')
      e.preventDefault();return
    }
    if(this.panel==='search'&&['ArrowUp','ArrowDown','Enter'].includes(e.key)){
      if(!this.results.length)return
      if(e.key==='Enter'){this.visit(this.results[this.selected]);return}
      this.selected=clamp(this.selected+(e.key==='ArrowDown'?1:-1),0,this.results.length-1)
      document.querySelectorAll('.hit').forEach((p,i)=>{
        p.classList.toggle('selected',i===this.selected)
        if(i===this.selected)p.scrollIntoView({block:'nearest'})
      })
      e.preventDefault();return
    }
    if(editing(e.target)){
      if(e.target instanceof HTMLInputElement&&e.target.type==='range'&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.target.blur()
      else return
    }
    if(e.repeat && !['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(e.code))return
    if(e.code==='Enter'&&e.target instanceof HTMLButtonElement)return
    if(this.visits.current&&!this.panel&&['PageUp','PageDown','KeyK'].includes(e.code)){
      e.preventDefault()
      this.act(e.code==='KeyK'?'autoplay':e.code==='PageUp'?'previous-stop':'next-stop')
      return
    }
    const action=e.key==='?'?'help':e.key==='/'?'search':e.code==='KeyJ'?'library':byAct[e.code]
    if(action){e.preventDefault();this.act(action)}
  }

  private placeName(p:XZ) {
    const {world:w}=this
    // Large grounds extend well beyond the radius around a featured camera.
    const hit=this.nav.survey.landmark(p.x,p.z)
    if(hit)return hit.name
    const stop=nearestStop(p)
    if(stop&&(stop.key!=='feira'||this.nav.survey.fair))return stop.chapter.name
    const lake=w.lake(p.x,p.z)
    if(lake)return lake.name||'Lagoa'
    const r=w.road(p.x,p.z,37)
    if(r?.road.name)return clean(r.road.name)
    const n=w.districts.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b)
    return n?.name||'Lagoa Santa'
  }
  private cars(on:boolean){
    const {city,nav}=this
    nav.survey.cars=on
    city.setLayer('cars',on)
    if(on&&nav.mode==='walk'&&!nav.survey.canStand(nav.eye.x,nav.eye.z,.285,nav.level))nav.go(nav.view(),false)
  }
  private fair(on:boolean){
    const {city,nav}=this
    nav.survey.fair=on
    city.setLayer('fair',on)
    if(on&&nav.mode==='walk'&&!nav.survey.canStand(nav.eye.x,nav.eye.z,.285,nav.level))nav.go(nav.view(),false)
    if(on&&nav.mode==='fly'&&nav.survey.landmark(nav.eye.x,nav.eye.z)?.key==='feira')nav.go(nav.view(),false)
  }
  private ride(id:string){
    if(id==='feira')this.prepareVisit(id)
    this.nav.startRide(id)
  }
  private prepareVisit(key:string){
    if(key==='feira'&&!this.city.layers.fair)this.fair(true)
    if(this.city.u.uPhotoMix.value)this.city.setSatellite(false)
    for(const layer of ['buildings','details'] as const)if(!this.city.layers[layer])this.city.setLayer(layer,true)
  }
  private startFilm(seconds=0,paused=false){
    this.visits.end()
    this.toggleHud(true)
    this.prepareVisit('feira')
    for(const k of ['terrain','roads','lakes','trees'] as const)if(!this.city.layers[k])this.city.setLayer(k,true)
    this.city.setContours(false)
    el('show').hidden=el('guide').hidden=true
    this.input.setActive(false)
    this.movie.start(seconds,paused)
  }
  private leaveFilm(){
    this.movie.stop()
    el('guide').hidden=false
    this.toggleHud(false)
    this.lastMode=''
    this.lastHud=-1
    this.input.setActive(true)
    this.nav.moving=false
  }
  private startVisit(id:string,auto=false){
    this.close()
    this.visits.show(id,auto)
  }
  visit(place:Place){
    if(place.id&&stopIndex(place.id)>=0){this.startVisit(place.id);return}
    this.close()
    this.visits.end()
    this.nav.go(place.view,!this.reduced&&this.nav.mode!=='walk'&&place.view.mode!=='walk')
    this.note(place.name)
  }

  private toggleHud(hide:boolean){
    this.close()
    this.hidden=hide;el('hud').hidden=hide;el('show').hidden=!hide
  }
  close(){
    this.panel=''
    this.input.setActive(true)
    el('panel').hidden=el('overlay').hidden=el('map-window').hidden=true
    el('panel').innerHTML='';el('modal').innerHTML=''
    el('hud').classList.remove('only-map')
    document.body.classList.remove('measuring')
    this.atlas.open=false
    for(const n of ['search','layers','measure','time','help','map','library'])active(n,false)
    this.lastAction=performance.now()
  }
  private open(panel:Panel,content='',again=false){
    if(!again&&panel===this.panel){this.close();return false}
    if(this.hidden)this.toggleHud(false)
    this.close()
    this.panel=panel
    this.input.setActive(!this.paused)
    active(panel,true)
    if(panel==='map'){
      el('map-window').hidden=false
      el('hud').classList.add('only-map')
      this.atlas.show()
    }else if(panel==='help'||panel==='credits'||panel==='library'||panel==='story'){
      el('overlay').hidden=false;el('modal').innerHTML=content
      el('modal').querySelectorAll<HTMLImageElement>('[data-picture]').forEach(p=>{
        const url=this.thumbnails.get(p.dataset.picture!)
        if(url)p.src=url
      })
      el('modal').scrollTop=0
      el('modal').querySelector('button')?.focus()
    }else{
      const p=el('panel')
      p.classList.toggle('searching',panel==='search')
      p.innerHTML=content;p.hidden=false
      if(panel==='measure')document.body.classList.add('measuring')
    }
    return true
  }
  private showSearch(){
    const nav=this.nav,g=nav.location
    const body=heading('Explorar a cidade')+`<div class="field row">${icon('search',18)}<input id="query" placeholder="Rua, bairro ou coordenadas GPS" aria-label="Buscar um lugar" type="search" autocomplete="off" spellcheck="false"></div>
      <div class="list-title" id="list-title"></div><div class="scroller" id="results"></div>`+
      `<div class="row action">${button('photo','panorama','Fotos 360°')}${button('map','map','Abrir mapa')}</div>`+
      photoLink(g.lat,g.lon,nav.bearing)
    if(!this.open('search',body))return
    const input=el<HTMLInputElement>('query')
    const render=()=>{
      this.results=this.index.search(input.value)
      this.selected=0
      const empty=!input.value.trim()
      el('list-title').textContent=empty?'Lugares em destaque':this.results.length?'Resultados':'Fora do recorte ou sem resultado'
      const content=this.results.map(({id,name,topic},i)=>{
        const img=id&&this.thumbnails.get(id)
        return `<button class="hit${!i&&!empty?' selected':''}" data-act="hit:${i}">
          ${img?`<img alt="" src="${img}">`:`<span class="pin-glyph">${icon('pin',17)}</span>`}
          <div><strong>${esc(name)}</strong><small>${esc(topic)}</small></div>${icon('next',15)}</button>`
      }).join('')
      el('results').innerHTML=content||'<p>Experimente “Getúlio Vargas” ou -19.651771, -43.907768.</p>'
      el('results').scrollTop=0
    }
    input.oninput=render;render();input.focus()
  }

  private layerPanel(again=false){
    const {city}=this
    const photo=city.u.uPhotoMix.value===1
    const toggles=layers.map(([k,i,n])=>{
      const on=k==='contours'?city.u.uContours.value:city.layers[k]
      return `<label>${icon(i,17)}${n}<input type="checkbox" data-layer="${k}" ${on?'checked':''} ${photo&&k!=='contours'?'disabled':''}></label>`
    }).join('')
    const settings=Object.entries(quality).map(([k,v])=>`<button class="${this.quality===k?'active':''}" data-act="quality:${k}">${v}</button>`).join('')
    const content=heading('Camadas')+`
      <div class="segmented"><button class="${photo?'':'active'}" data-act="model">Mundo 3D</button>
        <button class="${photo?'active':''}" data-act="satellite">Satélite</button></div>
      <h3>${photo?'CBERS-4A · 23 jul 2026':'Exibir no mapa'}</h3>
      ${photo?'<p>Imagem do INPE com pixels de 2 m sobre o mesmo relevo da cidade.</p>':''}
      ${toggles}
      <div class="rule"></div><h3>Qualidade gráfica</h3>
      <div class="segmented">${settings}</div>
      <div class="row action">${button('credits','info','Dados e créditos')}${button('close','check','Pronto','control')}</div>`
    this.open('layers',content,again)
  }

  setHour(val:number){
    if(!Number.isFinite(val))return
    const h=Math.round(clamp(val,5,21)*60)/60
    this.city.setHour(h)
    el('sun').innerHTML=icon(h<6||h>17.9?'moon':h>16.3||h<7.1?'sunset':'sun',20)
    el('hour').textContent=hours(h)
    if(this.panel==='time'){
      el('clock').textContent=hours(h)
      el<HTMLInputElement>('daytime').value=String(Math.round(h*60))
    }
  }
  private timePanel(){
    const val=this.city.hour
    const html=heading('Luz do dia')+`<div id="clock">${hours(val)}</div>
      <input aria-label="Horário" type="range" id="daytime" min="300" max="1260" step="1" value="${Math.round(val*60)}">
      <div class="detail"><span>05:00</span><span>13:00</span><span>21:00</span></div>
      <div class="row action">${button('hour:10','sun','Manhã')}${button('hour:17.1','sunset','Tarde')}${button('hour:19','moon','Noite')}</div>
      <div class="rule"></div><p>Hora simulada em Lagoa Santa, com a posição aproximada do Sol em julho.</p>`
    if(this.open('time',html)){
      el<HTMLInputElement>('daytime').oninput=e=>this.setHour(Number((e.target as HTMLInputElement).value)/60)
    }
  }

  private tap(x:number,y:number){
    if(this.hidden||this.nav.mode==='photo'||this.nav.transition)return
    if(this.panel&&this.panel!=='measure'&&this.panel!=='inspect'){this.close();return}
    const p=this.inspector.pick(x,y)
    if(!p){if(this.panel==='inspect')this.close();return}
    if(this.panel==='measure'){
      if(this.inspector.path.length>=80){this.note('O traçado tem 80 pontos. Salve o perfil para iniciar outro.');return}
      const last=this.inspector.path.at(-1)
      if(!last||Math.hypot(last.x-p.x,last.z-p.z)>.06)this.inspector.path.push(p)
      this.measurePanel(true)
    }else{
      if(this.nav.mode==='tour')this.nav.paused=true
      this.open('inspect',this.inspector.inspect(p),true)
    }
  }

  private measurePanel(again=false){
    if(this.open('measure',this.inspector.report(),again)){
      this.inspector.chart()
      actions('undo').forEach(b=>(b as HTMLButtonElement).disabled=!this.inspector.path.length)
    }
  }

  async photo(i:number){
    this.close()
    this.visits.end()
    this.nav.photo(i)
    const p=this.world.panoramas[this.nav.photoIndex]
    const n=this.nav.photoIndex+1
    const src=el<HTMLAnchorElement>('photo-author')
    src.textContent='© '+p.author+' · '+p.date.split('-').reverse().join('/')
    src.href=p.source
    el('photo-index').textContent=n+' / '+this.world.panoramas.length
    el('photo-title').textContent='Rod. Embaixador José Aparecido de Oliveira'
    try{await this.photos.set(p)}catch{this.nav.leavePhoto();this.note('Não foi possível abrir esta foto.')}
  }

  private async copy(text:string,message:string){
    try {
      await navigator.clipboard.writeText(text)
      this.note(message)
    }catch {
      this.open('help',heading('Copiar')+`<p>Selecione e copie o texto abaixo.</p><input class="copy-field" aria-label="Texto para copiar" readonly value="${esc(text)}">`,true)
      const input=el('modal').querySelector('input')!
      input.focus();input.select()
    }
  }

  act(command:string){
    this.lastAction=performance.now()
    const {nav,city,inspector:i}=this
    const cmd=command.split(':')[0],arg=command.split(':')[1]
    if(this.panel==='map'&&['in','out'].includes(cmd)){this.atlas.change(cmd==='in'?1.55:1/1.55);return}
    const trip=this.visits
    if(['orbit','walk','fly','north','in','out','stand','satellite','layers','measure'].includes(cmd))trip.pause()
    if(['home','tour','ride','stand','facade','satellite'].includes(cmd))trip.end()
    switch(cmd){
      case 'lift':{
        if(!this.panel&&nav.lift){
          const exit=nav.changeFloor()
          if(exit){trip.end();this.note(exit)}
        }
        break
      }
      case 'film':this.startFilm();break
      case 'film-exit':this.leaveFilm();break
      case 'film-pause':this.movie.toggle();break
      case 'film-back':this.movie.skip(-1);break
      case 'film-next':this.movie.skip(1);break
      case 'library':this.open('library',trip.library());break
      case 'story':if(trip.current)this.open('story',trip.details());break
      case 'autoroute':this.startVisit(itinerary[0].id,true);break
      case 'stop-at':this.startVisit(arg);break
      case 'next-stop':this.startVisit(trip.next.id,trip.playing);break
      case 'previous-stop':this.startVisit(trip.previous.id,trip.playing);break
      case 'autoplay':trip.toggle();break
      case 'end-route':trip.end();break
      case 'hide':this.toggleHud(!this.hidden);break
      case 'show':this.toggleHud(false);break
      case 'home':this.close();if(city.u.uPhotoMix.value)city.setSatellite(false);nav.go(home,!this.reduced);break
      case 'close':this.close();break
      case 'mode':this.act(modes[(modes.indexOf(nav.mode as 'orbit')+1)%3]);break
      case 'ride':this.close();this.ride(arg);break
      case 'fly':case 'orbit':case 'walk':case 'tour':
        this.close()
        if(nav.mode!==cmd)nav.setMode(cmd)
        break
      case 'north':nav.north();break
      case 'in':nav.zoom(-1.58);break
      case 'out':nav.zoom(1.58);break
      case 'search':this.showSearch();break
      case 'hit':this.visit(this.results[+arg]);break
      case 'map':this.open('map');break
      case 'zoomin':this.atlas.change(1.58);break
      case 'zoomout':this.atlas.change(1/1.58);break
      case 'locate':this.atlas.locate();break
      case 'vector':case 'sat-map':
        this.atlas.mode=cmd==='vector'?'map':'satellite'
        active('vector',cmd==='vector');active('sat-map',cmd==='sat-map')
        el('map-source').textContent=cmd==='vector'?'© OpenStreetMap · Overture':'© INPE · CBERS-4A · jul 2026'
        break
      case 'time':this.timePanel();break
      case 'hour':this.setHour(Number(arg));break
      case 'layers':this.layerPanel();break
      case 'satellite':case 'model':city.setSatellite(cmd==='satellite');this.layerPanel(true);break
      case 'quality':this.quality=arg as Quality;this.resize();this.layerPanel(true);break
      case 'controller':{
        this.input.controller=!this.input.controller
        this.input.reset()
        if(this.panel==='help')this.close()
        this.note(this.input.controller?'Controle ativado · solte os comandos para começar':'Controle desativado')
        break
      }
      case 'help':this.open('help',controls(this.input.controller));break
      case 'credits':this.open('credits',credits());break
      case 'measure':i.path=[];this.measurePanel();break
      case 'undo':i.path.pop();this.measurePanel(true);break
      case 'reset-path':i.path=[];this.measurePanel(true);break
      case 'start-line':i.path=i.target?[i.target]:[];this.measurePanel(true);break
      case 'section-file':i.export(true);break
      case 'point-file':i.export(false);break
      case 'stand':this.close();nav.setMode('walk',i.target);break
      case 'facade':
        if(i.frontView){
          this.close()
          this.prepareVisit('')
          nav.go(i.frontView,false)
        }
        break
      case 'around':
        if(i.target)this.visit(roadPlace(this.placeName(i.target),i.target,nav.bearing))
        break
      case 'copy':{
        if(!i.target)break
        const gps=this.world.coords.gps(i.target.x,i.target.z)
        void this.copy(gps.lat.toFixed(7)+', '+gps.lon.toFixed(7),'Coordenadas copiadas')
        break
      }
      case 'share':{
        if(this.movie.active)this.leaveFilm()
        const url=shareLocation(nav,city.hour,!!city.u.uPhotoMix.value,!!city.u.uContours.value,
          location.protocol==='https:'?location.href:site)
        if(this.panel==='help')this.close()
        void this.copy(url,'Link desta vista copiado')
        break
      }
      case 'full':
        if(document.fullscreenElement)void document.exitFullscreen()
        else if(document.documentElement.requestFullscreen)void document.documentElement.requestFullscreen().catch(()=>this.note('Tela cheia indisponível neste navegador.'))
        break
      case 'pause':nav.togglePause();break
      case 'stop':nav.leaveRide();break
      case 'speed':nav.speed=nav.speed>=nav.maxSpeed?.5:nav.speed*2;break
      case 'photo':void this.photo(0);break
      case 'next-photo':void this.photo(nav.photoIndex+1);break
      case 'prev-photo':void this.photo(nav.photoIndex-1);break
      case 'close-photo':nav.leavePhoto();break
      case 'compare':nav.comparing=!nav.comparing;break
    }
  }

  tick(t:number,dt:number){
    const {nav,city}=this
    if(this.movie.active){this.movie.tick(dt);return}
    if(!this.paused){
      const input=this.input.sample()
      if(input.side||input.forward||input.up||input.pitch||input.yaw)this.visits.pause()
      nav.update(dt,input)
      if(!this.panel&&!nav.transition&&city.settled)this.visits.tick(dt)
      const stop=this.visits.current?.place.view
      if(stop&&Math.hypot(nav.looking.x-stop.x,nav.looking.z-stop.z)>145)this.visits.end()
    }
    if(this.lastMode!==nav.mode){
      this.lastMode=nav.mode
      const photo=nav.mode==='photo',tour=nav.mode==='tour'
      document.body.classList.toggle('touring',tour)
      document.body.classList.toggle('photograph',photo)
      el('modes').hidden=photo||tour;el('tour').hidden=!tour;el('photo-panel').hidden=!photo
      for(const m of modes)active(m,m===nav.mode)
      const tip=el('hint')
      tip.textContent=tips[nav.mode];tip.classList.remove('fade')
      clearTimeout(this.tipTimer)
      this.tipTimer=window.setTimeout(()=>tip.classList.add('fade'),9400)
    }
    if(!this.hidden){
      const angle=nav.yaw*180/Math.PI
      el('rose').style.transform=`rotate(${-angle}deg)`
      this.inspector.draw(nav.camera,this.panel)
    }
    if(t-this.lastHud<.09||this.hidden)return
    this.lastHud=t
    if(this.atlas.open){this.atlas.render(true);return}
    this.atlas.render()
    const {lat,lon}=nav.location
    const lift=this.panel?undefined:nav.lift
    el('lift').hidden=!lift
    if(lift)el('lift').textContent='Elevador  ·  '+lift.name+(document.body.classList.contains('touch')?'':'   (X)')
    el('where').textContent=this.placeName(nav.looking)
    el('gps').textContent=lat.toFixed(5)+', '+lon.toFixed(5)+' · '+num(nav.altitude,0)+' m'
    el('gps').title='Latitude e longitude do ponto central · altura da câmera sobre o solo'
    if(nav.mode==='tour'){
      this.elevation.update()
      el('pause').innerHTML=icon(nav.paused?'tour':'pause',19)
      el('speed').textContent=String(nav.speed).replace('.',',')+'×'
      const select=el<HTMLSelectElement>('ride')
      if(select.value!==nav.ride.id&&document.activeElement!==select)select.value=nav.ride.id
      const label=nav.finished?'Recomeçar a caminhada':nav.paused?'Continuar o passeio':'Pausar o passeio'
      el('pause').title=label
      el('pause').setAttribute('aria-label',label)
      el('road-distance').textContent=nav.ride.walk&&nav.length<1000?num(nav.tourPosition,1)+' / '+num(nav.length,1)+' m':
        num(nav.tourPosition/1000,2)+' / '+num(nav.length/1000,2)+' km'
      el<HTMLInputElement>('seek').value=String(Math.round(1000*nav.tourPosition/nav.length))
    }
    if(nav.mode==='photo')el('compare').textContent=nav.comparing?'Voltar à foto':'Comparar em 3D'
  }
}
