import type { Observer } from '../navigation/observer.ts'
import type { Ride } from '../navigation/rides.ts'
import { along } from '../world/geo.ts'
import { section } from '../world/survey.ts'

/** The range input is the same one used in every tour. Only the track and
 * thumb change when a walk has named stages and an elevation profile. */
export class Elevation {
  private current?:Ride
  private stage:HTMLSelectElement
  private seek:HTMLInputElement
  private stats:HTMLElement
  private progress:HTMLElement
  private chart:HTMLElement
  private needle?:HTMLElement
  private altitude:HTMLElement
  private gain:HTMLElement
  private level=(h:number)=>h
  constructor(private nav:Observer,root:HTMLElement){
    this.stage=root.querySelector('#trail-stage')!
    this.seek=root.querySelector('#seek')!
    this.stats=root.querySelector('#trail-stats')!
    this.progress=root.querySelector('#ride-progress')!
    this.chart=root.querySelector('#trail-chart')!
    this.altitude=root.querySelector('#height-now')!
    this.gain=root.querySelector('#rise')!
    this.stage.onchange=()=>{
      nav.seekStage(this.stage.selectedIndex)
      this.stage.blur()
      this.update()
    }
  }
  private prepare(r:Ride){
    this.current=r
    this.stats.hidden=!r.stages
    this.progress.classList.toggle('terrain',!!r.stages)
    this.seek.removeAttribute('aria-valuetext')
    this.chart.replaceChildren()
    this.stage.replaceChildren()
    if(!r.stages)return
    const w=this.nav.world
    const {samples,ascent}=section(w,r.distance.map((_,i)=>({x:r.path[2*i],z:r.path[2*i+1]})))
    const low=Math.min(...samples.map(p=>p.h)),high=Math.max(...samples.map(p=>p.h))
    this.level=h=>88-77*(h-low)/Math.max(.1,high-low)
    this.gain.textContent='↑ '+Math.round(ascent)+' m'
    this.progress.title='Perfil do terreno · '+Math.round(low)+' a '+Math.round(high)+' m · Arraste para avançar'
    const points:string[]=[],marks:string[]=[]
    let last=-Infinity
    for(const p of samples){
      if(p.s-last<r.length/650&&p!==samples.at(-1))continue
      points.push((p.s/r.length*1000).toFixed(2)+','+this.level(p.h).toFixed(2))
      last=p.s
    }
    for(const {label,at} of r.stages){
      this.stage.add(new Option(label))
      const x=1000*at/r.length
      marks.push('M'+x.toFixed(2)+' 9V100')
    }
    this.chart.innerHTML='<svg viewBox="0 0 1000 100" preserveAspectRatio="none">'+
      '<path fill="#94ecd92e" d="M0 100L'+points.join(' ')+'L1000 100Z"/>'+
      '<path fill="none" stroke="#b7fcf9" stroke-opacity=".45" stroke-dasharray="2,3" vector-effect="non-scaling-stroke" d="'+marks.join('')+'"/>'+
      '<polyline fill="none" stroke="#92e5c8" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="'+points.join(' ')+'"/></svg><b class="needle"></b>'
    this.needle=this.chart.querySelector('b')!
  }
  update(){
    const {ride:r,tourPosition:s,world:w}=this.nav
    if(this.current!==r){
      this.progress.removeAttribute('title')
      this.prepare(r)
    }
    if(!r.stages||!this.needle)return
    let i=0
    while(i<r.stages.length-1&&r.stages[i+1].at<=s+.001)i++
    if(this.stage!==document.activeElement)this.stage.selectedIndex=i
    const {x,z}=along(r.path,r.distance,s)
    const h=w.floor(x,z)+w.meta.origin[2]
    this.altitude.textContent=Math.round(h)+' m'
    this.needle.style.left=(100*s/r.length)+'%'
    this.needle.style.setProperty('--level',this.level(h)+'%')
    this.seek.setAttribute('aria-valuetext',r.stages[i].label+', '+Math.round(s)+' m, altitude '+Math.round(h)+' m')
  }
}
