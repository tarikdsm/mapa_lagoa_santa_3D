import { duration, film, shotTime, take } from '../navigation/film.ts'
import type { Observer } from '../navigation/observer.ts'
import { clamp } from '../world/geo.ts'
import { icon } from './icons.ts'
import { titles } from './titles.ts'
import './screening.css'

function timeText(t:number){
  return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
}
const action=(name:string,label:string,glyph:string)=>`<button data-act="${name}" title="${label}" aria-label="${label}">${icon(glyph,20)}</button>`

export class Screening{
  active=false
  private seconds=0
  private paused=false
  private scene=-1
  private redraw=true
  private canvas:HTMLCanvasElement
  private play:HTMLButtonElement
  private strip:HTMLInputElement
  private timer:HTMLElement
  private name:HTMLElement
  private count:HTMLElement
  private progress:HTMLElement
  constructor(private node:HTMLElement,private nav:Observer,private hour:(t:number)=>void){
    node.innerHTML=`<canvas aria-hidden="true"></canvas>
    <div class="screen-tools">
      <button class="glass" data-act="full" title="Tela cheia (F)" aria-label="Tela cheia">${icon('expand',18)}</button>
      <button class="control" data-act="film-exit" title="Explorar aqui (Esc)">Explorar aqui ${icon('next',17)}</button>
    </div>
    <div class="film-player glass">
      <div class="film-name" aria-live="polite"></div>
      <div class="strip"><i></i><input aria-label="Posição na apresentação em segundos" type="range" min="0" max="${duration}" step="0.05"></div>
      <div class="film-controls">
      ${action('film-back','Cena anterior','back')}${action('film-pause','Pausar apresentação','pause')}${action('film-next','Próxima cena','next')}
      <output></output><small></small></div>
    </div>
    <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>`
    this.canvas=node.querySelector('canvas')!
    this.play=node.querySelector('[data-act="film-pause"]')!
    this.strip=node.querySelector('input')!
    this.timer=node.querySelector('output')!
    this.name=node.querySelector('.film-name')!
    this.count=node.querySelector('small')!
    this.progress=node.querySelector('.strip i')!
    this.strip.oninput=()=>{this.seek(Number(this.strip.value));this.tick(0)}
    this.canvas.onclick=()=>this.toggle()
    window.addEventListener('resize',()=>{this.redraw=true})
  }
  start(t=0,paused=false){
    this.active=true
    this.node.hidden=false
    this.scene=-1
    this.seek(t)
    this.pause(paused||this.seconds===duration)
    this.tick(0)
  }
  stop(){
    this.nav.moving=false
    this.active=false
    this.node.hidden=true
  }
  seek(t:number){
    const ended=this.seconds===duration
    this.seconds=clamp(Number.isFinite(t)?t:0,0,duration)
    if(ended&&this.seconds<duration)this.pause(this.paused)
    this.redraw=true
    if(this.seconds>=duration)this.pause(true)
  }
  skip(delta:number){
    const i=clamp(this.scene+delta,0,film.length-1)
    this.seek(i*shotTime+.28)
    this.tick(0)
  }
  toggle(){
    if(this.seconds>=duration)this.seek(0)
    this.pause(!this.paused)
  }
  private pause(on:boolean){
    this.paused=on
    const repeat=this.seconds>=duration
    this.play.innerHTML=icon(on?'tour':'pause',21)
    this.play.title=repeat?'Recomeçar apresentação':on?'Continuar apresentação':'Pausar apresentação'
    this.play.setAttribute('aria-label',this.play.title)
    this.redraw=true
  }
  tick(dt:number){
    if(this.paused&&!this.redraw)return
    if(!this.paused&&dt>0)this.seek(this.seconds+dt)
    const f=take(this.nav,this.seconds)
    if(this.scene!==f.index){
      this.scene=f.index
      this.hour(f.shot.hour)
      this.count.textContent=String(f.index+1).padStart(2,'0')+' / '+film.length
      this.name.textContent=f.shot.title
    }
    this.nav.moving=!this.paused
    const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio,1.65,Math.sqrt(3650000/w/h))
    const c=this.canvas.getContext('2d')!
    if(this.canvas.width!==Math.round(w*dpr)||this.canvas.height!==Math.round(h*dpr)){
      this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr)
    }
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
    titles(c,w,h,f,false,this.paused)
    this.timer.textContent=timeText(this.seconds)+' / '+timeText(duration)
    this.strip.value=String(this.seconds)
    this.strip.setAttribute('aria-valuetext',f.shot.title+' · '+timeText(this.seconds))
    this.progress.style.width=100*this.seconds/duration+'%'
    this.redraw=false
  }
}
