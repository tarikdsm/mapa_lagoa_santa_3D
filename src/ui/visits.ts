import { guide } from '../navigation/guide.ts'
import { itinerary, nextStop, stopIndex } from '../navigation/itinerary.ts'
import type { Observer } from '../navigation/observer.ts'
import { rad } from '../world/geo.ts'
import { button, close, esc, heading } from './inspect.ts'
import { icon } from './icons.ts'
import './visits.css'

const number=(i:number)=>String(i+1).padStart(2,'0')
const duration=8
const pictures:Record<string,string>={matriz:'cupula',rosario:'nave',iate:'pier',tumulo:'memorial'}
const image=(id:string)=>`<img alt="" data-picture="${id}">`
const action=(cmd:string,i:string,title:string)=>`<button data-act="${cmd}" title="${title}" aria-label="${title}">${icon(i,18)}</button>`

export class Visits {
  at=-1
  elapsed=0
  playing=false
  constructor(private body:HTMLElement,private nav:Observer,private reduced:boolean,private prepare:(key:string)=>void){}
  get current(){return itinerary[this.at]}
  get next(){return itinerary[nextStop(this.at,1)]}
  get previous(){return itinerary[nextStop(this.at,-1)]}
  library(){
    const catalog=Object.entries(guide)
    return `<div class="visit-library">
      <div class="header"><div><div class="edition">Lagoa Santa · MG</div>
        <h2 id="modal-heading">Roteiro pela cidade</h2></div>${close}</div>
      <div class="row visit-intro"><p>${catalog.length} lugares · ${itinerary.length} vistas<br>Escolha um ponto ou percorra o roteiro inteiro.</p>
        <div class="visit-pref">
          ${button('film','movie','Filme de 90 s','cinema-link')}
          ${button('autoroute','tour','Visita automática','control')}</div></div>
      <div class="visit-grid">${catalog.map(([key,c],i)=>`
        <button class="destination" data-act="stop-at:${c.stops[0]}" aria-label="Visitar ${esc(c.name)}">
          <span class="plate">${image(pictures[key]||c.stops[0])}
            <b>${number(i)}</b><span>${c.stops.length} ${c.stops.length>1?'vistas':'vista'}</span></span>
          <span class="destination-text"><strong>${esc(c.name)}</strong><small>${esc(c.area)}</small></span>
        </button>`).join('')}</div></div>`
  }
  details(){
    const {chapter:c,id}=this.current
    const key=this.current.key
    const rides=this.nav.rides.filter(r=>r.walk?.site===key)
    if(!rides.length){
      const path=this.nav.rides.find(r=>r.id===(key==='olhos'?'olhos':key==='piquenique'?'calcada':key==='deck'?'felipe':''))
      if(path)rides.push(path)
    }
    return heading(esc(c.name))+`<p>${esc(c.summary)}</p><p>${esc(c.description)}</p>
      <h3>${esc(c.access)}</h3>
      ${rides.map(ride=>{
        const label=rides.length>1?ride.name:'Caminhar pelo local'
        return '<div class="row action">'+button('ride:'+ride.id,'tour',ride.walk?esc(label)+' · '+Math.round(ride.length)+' m':'Caminhada automática','control')+'</div>'
      }).join('')}
      <div class="visit-list">${c.stops.map(key=>{
        const {place:p}=itinerary[stopIndex(key)]
        return `<button data-act="stop-at:${key}" class="hit ${key===id?'selected':''}">${image(key)}
          <div><strong>${esc(p.name)}</strong><small>${esc(p.topic)}</small></div>${icon(key===id?'check':'next',16)}</button>`
      }).join('')}</div>
      <a class="link" href="${esc(c.source)}" target="_blank" rel="noopener">Ver referência do lugar ${icon('external',15)}</a>
      <div class="row action">${button('library','book','Roteiro')+button('close','walk','Explorar','control')}</div>`
  }
  show(id:string,auto=false){
    const i=stopIndex(id)
    if(i<0)return
    this.at=i
    this.elapsed=0
    this.playing=auto
    const {chapter,place,key}=this.current
    this.prepare(key)
    // A straight flight into an interior would cross the roof and the masonry.
    this.nav.go(place.view,false)
    if(!this.reduced)document.getElementById('world')?.animate([{opacity:.16},{opacity:1}],{duration:460,easing:'ease-out'})
    this.body.hidden=false
    this.body.innerHTML=`<div class="row visit-head">
      <button class="visit-caption" data-act="story" aria-label="Conhecer ${esc(chapter.name)}">
        <small>${number(i)} / ${itinerary.length} · ${esc(chapter.area)}</small>
        <strong>${esc(place.name)}</strong></button>${action('end-route','cross','Sair do roteiro (Esc)')}</div>
      <div class="row route-controls">
        ${action('previous-stop','back','Anterior · '+esc(this.previous.place.name))}
        <button data-act="autoplay"></button>
        ${action('next-stop','next','Próxima · '+esc(this.next.place.name))}
        ${button('story','info','Conhecer','chip')}
      </div><div class="route-bar"></div>`
    this.refresh()
  }
  private refresh(){
    const button=this.body.querySelector('button[data-act="autoplay"]')!
    button.innerHTML=icon(this.playing?'pause':'tour',17)
    const title=this.playing?'Pausar visita (K)':'Continuar automaticamente (K)'
    button.setAttribute('title',title)
    button.setAttribute('aria-label',title)
    this.progress()
  }
  private progress(){
    this.body.style.setProperty('--done',String((this.at+this.elapsed/duration)/itinerary.length))
  }
  pause(){
    if(!this.playing)return
    this.playing=false
    this.refresh()
  }
  toggle(){
    if(this.playing)this.pause()
    else this.show(this.current.id,true)
  }
  end(){
    this.at=-1
    this.body.hidden=true
    this.body.innerHTML=''
    this.playing=false
  }
  tick(dt:number){
    if(!this.playing)return
    const v=this.current.place.view
    if(this.nav.mode!==v.mode){this.pause();return}
    this.elapsed+=dt
    if(this.elapsed>=duration){
      if(this.at+1<itinerary.length)this.show(this.next.id,true)
      else this.pause()
      return
    }
    this.progress()
    if(this.reduced)return
    const t=this.elapsed/duration
    const angle=(1-Math.cos(Math.PI*t))*.5*(v.mode==='orbit'?27:6)
    this.nav.spin((v.yaw+angle)*rad-this.nav.yaw,0)
  }
}
