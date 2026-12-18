import type { World } from '../world/data.ts'
import { clamp, type Ring, type XZ } from '../world/geo.ts'
import type { Observer } from '../navigation/observer.ts'
import { featured, type Place } from '../navigation/places.ts'
import { shopPins, type Shop } from '../navigation/commerce.ts'
import { itinerary } from '../navigation/itinerary.ts'

const primary=itinerary.filter(a=>!a.slide).map(a=>a.place)
const ungrouped=featured.filter(a=>a.id!=='alto'&&!itinerary.some(s=>s.place===a))

function trace(c:CanvasRenderingContext2D,p:Ring,close=false){
  c.moveTo(p[0],p[1])
  for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  if(close)c.closePath()
}

function basemap(w:World){
  const paper=document.createElement('canvas')
  const {width,depth}=w.meta
  paper.width=width*.375;paper.height=depth*.375
  const c=paper.getContext('2d')!
  const relief=document.createElement('canvas')
  const {cols,rows,data:h}=w.terrain
  relief.width=cols-1;relief.height=rows-1
  const m=relief.getContext('2d')!,img=m.createImageData(cols-1,rows-1)
  for(let j=0,k=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
    const p=j*cols+i,d=(h[p+1]+h[p+cols]-2*h[p])*.026
    const q=clamp(d+h[p]*.00049,-13,20)
    img.data.set([32+q,53+q,57+q,255],k);k+=4
  }
  m.putImageData(img,0,0)
  c.drawImage(relief,0,0,paper.width,paper.height)
  c.scale(paper.width/width,paper.height/depth);c.translate(width*.5,depth*.5)
  for(const z of w.zones){
    if(z.kind!=='park' && z.kind!=='wood' && z.kind!=='pitch' && z.kind!=='forest')continue
    c.beginPath();trace(c,z.xy,true);c.fillStyle='#34564f';c.fill()
  }
  c.fillStyle='rgba(194,204,192,.104)'
  for(const b of w.buildings){
    c.beginPath();trace(c,b.xy,true);c.fill()
  }
  c.fillStyle='#218389'
  c.strokeStyle='#60b3b0';c.lineWidth=3.25
  for(const a of w.lakes){
    c.beginPath();trace(c,a.xy,true)
    for(const h of a.holes)trace(c,h,true)
    c.fill('evenodd');c.stroke()
  }
  c.lineJoin='round';c.lineCap='round'
  for(const [k,col,line] of [
    [7,'#91a1a1',29],[8,'#698284',12],[5,'#577578',2],[4,'#516666',3],[6,'#5fb9ad',3],
    [3,'#526868',3.4],[2,'#819493',4.6],[1,'#c2c9ba',6.85],[0,'#efc086',9.45]
  ] as [number,string,number][]){
    c.beginPath()
    for(const r of w.roads)if(r.kind===k)trace(c,r.xy)
    c.strokeStyle=col;c.lineWidth=line;c.stroke()
  }
  // The inset covers several kilometres. Filtering in stages keeps minor roads
  // continuous even on browsers that only apply bilinear drawImage sampling.
  const maps=[paper]
  while(maps.at(-1)!.width>300){
    const source=maps.at(-1)!,small=document.createElement('canvas')
    small.width=Math.round(source.width/2);small.height=Math.round(source.height/2)
    small.getContext('2d')!.drawImage(source,0,0,small.width,small.height)
    maps.push(small)
  }
  return maps
}

export function canvasSize(canvas:HTMLCanvasElement,scale=Math.min(devicePixelRatio,2)){
  const rect=canvas.getBoundingClientRect()
  const width=rect.width,height=rect.height
  if(canvas.width!==Math.round(width*scale)||canvas.height!==Math.round(height*scale)){
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
  }
  const c=canvas.getContext('2d')!
  c.setTransform(scale,0,0,scale,0,0)
  return {c,width,height}
}

function arrow(c:CanvasRenderingContext2D,x:number,z:number,yaw:number,big:boolean){
  c.save();c.translate(x,z);c.rotate(yaw)
  const radius=big?91:48
  const fade=c.createRadialGradient(0,0,4,0,0,radius)
  fade.addColorStop(0,'rgba(251,229,157,.52)');fade.addColorStop(1,'rgba(248,235,175,0)')
  c.fillStyle=fade
  c.beginPath();c.moveTo(0,0);c.arc(0,0,radius,-2.28,-.86);c.closePath();c.fill()
  c.shadowColor='#06222c';c.shadowBlur=6
  c.beginPath();c.moveTo(0,-12);c.lineTo(8,8);c.lineTo(0,5);c.lineTo(-8,8);c.closePath()
  c.fillStyle='#ffd17b';c.fill();c.shadowBlur=0
  c.strokeStyle='#202e35';c.lineWidth=1.86;c.stroke()
  c.restore()
}

export class Atlas {
  businesses?:Shop[]
  private paper
  private center={x:0,z:0}
  private zoom=1
  private pins:{a:number;b:number;place?:Place;photo?:boolean;shops?:Shop[]}[]=[]
  private grab?:{x:number;z:number;start:XZ;scale:number}
  mode:'map'|'satellite'='map'
  open=false
  constructor(readonly w:World,readonly nav:Observer,readonly photo:HTMLImageElement|HTMLCanvasElement,
    readonly mini:HTMLCanvasElement,readonly large:HTMLCanvasElement,readonly jump:(point:XZ|Place|'photo'|Shop[])=>void){
    this.paper=basemap(w)
    large.addEventListener('pointerdown',e=>{
      this.grab={x:e.clientX,z:e.clientY,start:{...this.center},scale:this.scale()}
      large.setPointerCapture(e.pointerId)
    })
    large.addEventListener('pointermove',e=>{
      const g=this.grab
      const rect=large.getBoundingClientRect(),s=this.scale()
      const a=e.clientX-rect.left,b=e.clientY-rect.top
      if(g){
        this.center={x:g.start.x+(g.x-e.clientX)/g.scale,z:g.start.z+(g.z-e.clientY)/g.scale}
        this.bound()
      }
      const {lat,lon}=w.coords.gps(this.center.x+(a-rect.width*.5)/s,this.center.z+(b-rect.height*.5)/s)
      document.getElementById('map-gps')!.textContent=lat.toFixed(5)+'   '+lon.toFixed(5)
      large.style.cursor=g?'grabbing':this.pins.some(p=>Math.hypot(a-p.a,b-p.b)<16)?'pointer':'crosshair'
    })
    large.addEventListener('pointerup',e=>{
      const g=this.grab
      this.grab=undefined
      if(!g||Math.hypot(g.x-e.clientX,g.z-e.clientY)>5)return
      const r=large.getBoundingClientRect(),a=e.clientX-r.left,b=e.clientY-r.top
      const distance=(p:{a:number;b:number})=>Math.hypot(a-p.a,b-p.b)
      const pin=this.pins.filter(p=>distance(p)<17).sort((u,v)=>distance(u)-distance(v))[0]
      if(pin?.photo){jump('photo');return}
      if(pin?.shops&&pin.shops.length>1){jump(pin.shops);return}
      if(pin?.place){jump(pin.place);return}
      const x=this.center.x+(a-r.width*.5)/this.scale(), z=this.center.z+(b-r.height*.5)/this.scale()
      if(Math.abs(x)<w.meta.width*.5 && Math.abs(z)<w.meta.depth*.5)jump({x,z})
    })
    large.addEventListener('pointercancel',()=>this.grab=undefined)
    large.addEventListener('wheel',e=>{
      e.preventDefault()
      const box=large.getBoundingClientRect()
      this.change(Math.exp(-clamp(e.deltaY,-140,140)*.00367),e.clientX-box.left-box.width*.5,e.clientY-box.top-box.height*.5)
    },{passive:false})
  }
  show(){
    this.open=true
    const button=document.getElementById('shop-pins')!
    button.classList.remove('active')
    button.textContent='Comércio'
    document.getElementById('map-help')!.textContent='Clique para ir ao local · Arraste para mover'
    this.zoom=innerWidth<680?2.65:1.01
    this.center=this.zoom>2?{x:this.nav.looking.x,z:this.nav.looking.z}:{x:0,z:0}
    this.bound();this.render(true)
  }
  showBusinesses(points:Shop[],title:string){
    this.businesses=points
    const button=document.getElementById('shop-pins')!
    button.classList.add('active')
    button.textContent='‹ Lista · '+title+' ('+points.length+')'
    document.getElementById('map-help')!.textContent=points.length?'Toque nos pontos · Posições aproximadas':'Nenhuma ficha com estes filtros'
    if(points.length){
      const xs=points.map(a=>a.view.x),zs=points.map(a=>a.view.z)
      const lowX=Math.min(...xs),highX=Math.max(...xs),lowZ=Math.min(...zs),highZ=Math.max(...zs)
      this.center={x:(lowX+highX)/2,z:(lowZ+highZ)/2}
      this.zoom=1
      const fit=Math.min((this.large.clientWidth-118)/(highX-lowX+90),(this.large.clientHeight-114)/(highZ-lowZ+90))
      this.zoom=clamp(fit/this.scale(),1,23)
      this.center.x+=13/this.scale()
      this.bound()
    }
    this.render(true)
  }
  locate(){
    this.zoom=Math.max(this.zoom,3.2)
    this.center={x:this.nav.looking.x,z:this.nav.looking.z}
    this.bound()
  }
  change(by:number,px=0,pz=0){
    const prev=this.scale()
    this.zoom=clamp(this.zoom*by,1,23)
    const diff=1/prev-1/this.scale()
    this.center.x+=px*diff;this.center.z+=pz*diff
    this.bound()
  }
  private scale(){
    return Math.max(.0001,Math.min(this.large.clientWidth/this.w.meta.width,this.large.clientHeight/this.w.meta.depth)*this.zoom*.957)
  }
  private bound(){
    const {width,depth}=this.w.meta
    const x=Math.max(0,width/2-this.large.clientWidth*.462/this.scale()),z=Math.max(0,depth/2-this.large.clientHeight*.462/this.scale())
    this.center.x=clamp(this.center.x,-x,x);this.center.z=clamp(this.center.z,-z,z)
  }
  render(big=false){
    const {c,width,height}=canvasSize(big?this.large:this.mini)
    if(!width||!height)return
    const w=this.w,p=this.nav.looking
    const s=big?this.scale():width/clamp((this.nav.mode==='orbit'?this.nav.radius*1.75:this.nav.altitude*2.5)+714,714,4760)
    const f=big?this.center:p
    const left=width*.5-f.x*s,top=height*.5-f.z*s
    c.fillStyle='#13242c';c.fillRect(0,0,width,height)
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
    const target=s*w.meta.width*c.getTransform().a
    const level=this.paper.find(m=>m.width<1.58*target)??this.paper.at(-1)!
    c.drawImage(big&&this.mode==='satellite'?this.photo:level,left-s*w.meta.width*.5,top-s*w.meta.depth*.5,s*w.meta.width,s*w.meta.depth)
    if(this.nav.mode==='tour'){
      const path=this.nav.ride.path
      c.save()
      c.translate(left,top);c.scale(s,s)
      c.beginPath();trace(c,path)
      c.lineJoin='round';c.lineCap='round'
      c.lineWidth=(big?5.2:3.9)/s;c.strokeStyle='rgba(16,38,41,.84)';c.stroke()
      c.lineWidth=(big?2.9:2)/s;c.strokeStyle='#b6f1df';c.stroke()
      if(this.nav.tourPosition>0){
        c.setLineDash([this.nav.tourPosition,this.nav.length+1]);c.strokeStyle='#ffbe60';c.stroke()
      }
      c.restore()
    }
    if(big){
      this.pins.length=0
      const labels:{x:number;z:number;width:number}[]=[]
      const label=(name:string,x:number,z:number,color:string,weight:number,size:number)=>{
        if(x<15||x>width-15||z<10||z>height-10)return
        c.font=weight+' '+size+'px Manrope, sans-serif'
        const len=c.measureText(name).width
        if(this.businesses){
          if(len>width-15||z<51)return
          x=clamp(x,len*.5+7,width-len*.5-7)
          if(x+len*.5>width-70&&Math.abs(z-height*.5)<78)return
          if(this.pins.some(p=>Math.abs(x-p.a)<len*.5+12&&Math.abs(z-p.b)<17))return
        }
        if(x<len*.5+4||x>width-len*.5-4)return
        if(labels.some(b=>Math.abs(x-b.x)<.5*(len+b.width)+12&&Math.abs(z-b.z)<19))return
        labels.push({x,z,width:len})
        c.textAlign='center';c.textBaseline='middle'
        c.lineWidth=3.15;c.lineJoin='round';c.strokeStyle='rgba(12,29,32,.88)';c.strokeText(name,x,z)
        c.fillStyle=color;c.fillText(name,x,z)
      }
      if(this.businesses){
        this.pins=shopPins(this.businesses,left,top,s,width,height)
        for(const pin of this.pins){
          const {a:x,b:z}=pin,shop=pin.place!.business!,n=pin.shops!.length
          const color=shop.roteiro?'#77ffe1':shop.guia?'#ffcd86':'#d4e4ee'
          const size=n>1?(n>99?13:11):shop.roteiro?6.2:5.1
          c.beginPath();c.arc(x,z,size,0,Math.PI*2);c.fillStyle=color;c.fill()
          c.lineWidth=2.2;c.strokeStyle='#12343c';c.stroke()
          if(n>1){
            c.font='800 11.4px Manrope,sans-serif'
            c.textBaseline='middle';c.textAlign='center';c.fillStyle='#122e37'
            c.fillText(String(n),x,z+.3)
          }
          if((n===1&&(shop.roteiro||s>.45||this.businesses.length<28))||
             (shop.roteiro&&pin.shops!.every(p=>p.business.x===shop.x&&p.business.z===shop.z))){
            label(shop.nome,x,z-size-14,color,780,12)
          }
        }
      }else for(const a of [...primary,...ungrouped]){
        const x=left+a.view.x*s,z=top+a.view.z*s
        if(x<2||x>=width||z<0||z>height)continue
        if(this.pins.some(p=>Math.hypot(x-p.a,z-p.b)<19))continue
        this.pins.push({a:x,b:z,place:a})
        c.beginPath();c.arc(x,z,5.6,0,Math.PI*2);c.fillStyle='#e9fff9';c.fill()
        c.lineWidth=2.5;c.strokeStyle=primary.includes(a)?'#be762f':'#2a7467';c.stroke()
        label(a.id==='mg'?'MG-010':a.name,x,z-16,'#fbfff9',780,12)
      }
      const pt=w.panoramas[6],a=Math.max(16,left+pt.x*s),b=Math.min(height-15,top+pt.z*s)
      if(!this.businesses&&left+pt.x*s> -17 && top+pt.z*s<height+20){
        c.beginPath();c.arc(a,b,7.5,0,Math.PI*2);c.fillStyle='#51b8ff';c.fill()
        this.pins.push({a,b,photo:true})
        label('Fotos 360°',a+34,b-19,'#94d6ff',810,12)
      }
      for(const dist of w.districts) {
        if(dist.name==='Lagoa Santa'||(this.zoom<1.8&&dist.name.length>16))continue
        label(dist.name.toLocaleUpperCase('pt-BR'),left+dist.x*s,top+dist.z*s,'#b0c8c9',700,10)
      }
      if(s>.42)for(const r of w.roads)if(r.name&&r.length>150&&r.kind<3){
        const i=Math.floor(r.xy.length/4)*2
        label(r.name,left+r.xy[i]*s,top+r.xy[i+1]*s,'#eedbc0',670,11.1)
      }
    }
    if(!big||!this.businesses)arrow(c,left+p.x*s,top+p.z*s,this.nav.yaw,big)
    if(big){
      const n=[5,10,20,50,100,200,250,500,1000,2000].filter(k=>k*s<127).at(-1)??1
      const bar=document.getElementById('scale')!
      bar.style.width=n*s+'px';bar.textContent=n>=1000?n/1000+' km':n+' m'
    }
  }
}
