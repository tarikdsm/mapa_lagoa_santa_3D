import { clamp } from '../world/geo.ts'
import { Observer, neutral } from './observer.ts'

type Pointer={x:number;y:number;sx:number;sy:number;time:number;button:number;stick:boolean}
const shortcuts=['KeyW','KeyS','KeyD','KeyA','KeyE','KeyQ','ControlLeft','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Space']
export function editing(target:EventTarget|null){
  return target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement||target instanceof HTMLSelectElement||(target instanceof HTMLElement&&target.isContentEditable)
}
function dead(v:number){return Math.abs(v)>.165?Math.sign(v)*(Math.abs(v)-.165)/.835:0}

export class Input {
  readonly keys=new Set<string>()
  readonly pointers=new Map<number,Pointer>()
  private multi=false
  // A connected controller may be in use by another game. Enable input
  // explicitly per page, then require neutral on entry and after losing focus.
  controller=false
  private padReady=false
  private joystick={x:0,z:0}
  private enabled=true
  private lastPad:boolean[]=[]
  readonly controls={...neutral}
  constructor(readonly canvas:HTMLCanvasElement,readonly nav:Observer,
    readonly tap:(x:number,y:number)=>void,readonly command:(code:string)=>void,readonly activity:()=>void){
    window.addEventListener('keydown',e=>{
      if(editing(e.target)||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return
      if(e.code==='Space' && (e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement))return
      if(!this.enabled)return
      if(shortcuts.includes(e.code)){
        e.preventDefault();this.keys.add(e.code)
        // A brief tap can end between frames. Take over now, while movement
        // distance still comes from the regular frame-based controls.
        if(!e.repeat&&/^Key[WASDEQ]$/.test(e.code))nav.leaveRide(e.code==='KeyE'||e.code==='KeyQ')
        if(!e.repeat&&e.code==='Space')this.nav.jump()
        this.activity()
      }
    })
    window.addEventListener('keyup',e=>this.keys.delete(e.code))
    window.addEventListener('blur',()=>this.reset())
    document.addEventListener('visibilitychange',()=>this.reset())
    canvas.addEventListener('contextmenu',e=>e.preventDefault())
    canvas.addEventListener('wheel',e=>{
      e.preventDefault()
      if(!this.enabled)return
      nav.zoom(clamp(e.deltaY*(e.deltaMode===0?.01:.33),-3.5,3.5));activity()
    },{passive:false})
    canvas.addEventListener('pointerdown',e=>{
      if(!this.enabled)return
      canvas.focus({preventScroll:true})
      canvas.setPointerCapture(e.pointerId)
      const x=e.clientX,y=e.clientY
      const stick=e.pointerType==='touch'&&nav.mode!=='orbit'&&nav.mode!=='photo'&&nav.mode!=='tour'&&x<innerWidth*.38&&y>innerHeight*.47
      this.pointers.set(e.pointerId,{x,y,sx:x,sy:y,time:performance.now(),button:e.button,stick})
      if(this.pointers.size>1)this.multi=true
      if(stick)this.drawStick(x,y,0,0)
      canvas.classList.add('held')
      activity()
    })
    canvas.addEventListener('pointermove',e=>{
      const p=this.pointers.get(e.pointerId)
      if(!p||!this.enabled)return
      const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
      if(p.stick){
        const a=x-p.sx,b=y-p.sy,r=Math.max(42,Math.hypot(a,b))
        this.joystick={x:a/r,z:-b/r}
        this.drawStick(p.sx,p.sy,a/r,b/r)
      }else{
        const other=[...this.pointers.values()].find(q=>q!==p&&!q.stick)
        if(other){
          const d=Math.hypot(other.x-x,other.y-y),old=Math.hypot(other.x-p.x,other.y-p.y)
          if(d>7&&old>7)nav.zoom(Math.log(old/d)*6.93)
          this.translate(dx*.5,dy*.5)
        }else if((p.button===2||p.button===1||e.shiftKey)&&['orbit','fly'].includes(nav.mode)){
          this.translate(dx,dy)
        }else{
          const factor=nav.camera.fov*.017453/Math.min(innerHeight,innerWidth)*1.413
          // Grabbing an orbit or panorama moves the landscape with the hand.
          const k=nav.mode==='orbit'||nav.mode==='photo'?-1:1
          nav.spin(dx*k*factor,-dy*k*factor)
        }
      }
      p.x=x;p.y=y
      activity()
    })
    const release=(e:PointerEvent)=>{
      const p=this.pointers.get(e.pointerId)
      this.pointers.delete(e.pointerId)
      if(!p)return
      if(p.stick){
        this.joystick={x:0,z:0}
        document.getElementById('stick')!.hidden=true
      }
      if(!this.multi&&e.type==='pointerup'&&p.button===0&&Math.hypot(p.sx-p.x,p.sy-p.y)<5&&performance.now()-p.time<615){
        this.tap(e.clientX,e.clientY)
      }
      if(!this.pointers.size){canvas.classList.remove('held');this.multi=false}
    }
    canvas.addEventListener('pointerup',release)
    canvas.addEventListener('pointercancel',release)
    canvas.addEventListener('lostpointercapture',release)
    window.addEventListener('gamepaddisconnected',()=>{this.padReady=false})
  }
  private translate(dx:number,dy:number){
    const n=this.nav,d=n.mode==='orbit'?n.radius:Math.max(9,n.altitude)
    const scale=d*2*Math.tan(n.camera.fov*.00872665)/innerHeight
    n.pan(-dx*scale,dy*scale)
  }
  private drawStick(x:number,y:number,a:number,b:number){
    const k=document.getElementById('stick')!
    k.hidden=false;k.style.transform=`translate(${x-50}px,${y-50}px)`
    k.style.setProperty('--sx',a*35+'px')
    k.style.setProperty('--sy',b*35+'px')
  }
  reset(){
    this.keys.clear();this.pointers.clear();this.joystick={x:0,z:0}
    this.padReady=false;this.lastPad=[]
    this.canvas.classList.remove('held')
    const k=document.getElementById('stick')
    if(k)k.hidden=true
    Object.assign(this.controls,neutral)
  }
  setActive(active:boolean){
    if(active!==this.enabled){this.enabled=active;this.reset()}
  }
  sample(){
    const k=(s:string)=>Number(this.keys.has(s))
    const c=this.controls
    c.side=k('KeyD')-k('KeyA')+this.joystick.x
    c.forward=k('KeyW')-k('KeyS')+this.joystick.z
    c.up=k('KeyE')-k('KeyQ')
    c.yaw=k('ArrowRight')-k('ArrowLeft')
    c.pitch=k('ArrowUp')-k('ArrowDown')
    c.boost=!!(k('ShiftLeft')||k('ShiftRight'))
    if(this.controller&&this.enabled&&!document.hidden&&document.hasFocus()){
      const pad=navigator.getGamepads?.().find(p=>p?.mapping==='standard')
      if(!pad){this.padReady=false;return c}
      if(!this.padReady){
        this.padReady=pad.axes.slice(0,4).every(v=>dead(v)===0)&&!pad.buttons.some(v=>v.pressed||v.value>.15)
        this.lastPad=[]
        return c
      }
      if(pad.connected){
        const hit=(i:number)=>!!pad.buttons[i]?.pressed
        c.side+=dead(pad.axes[0]||0);c.forward-=dead(pad.axes[1]||0)
        c.yaw+=dead(pad.axes[2]||0);c.pitch-=dead(pad.axes[3]||0)
        c.up+=dead(pad.buttons[7]?.value||0)-dead(pad.buttons[6]?.value||0)
        c.boost||=hit(4)||hit(5)
        if(hit(0)&&!this.lastPad[0])this.nav.jump()
        if(hit(2)&&!this.lastPad[2])this.command('KeyX')
        if(hit(3)&&!this.lastPad[3])this.command('KeyV')
        this.lastPad=pad.buttons.map(b=>b.pressed)
      }
    }
    return c
  }
}
