import { Batch, Frame, Mat, type V } from './batch.ts'
import { bench, bin, bus, cables, car, iron, lightPole, ochre, paint, palm, sign, stopSign, strip } from './furniture.ts'
import type { Road,World } from '../world/data.ts'
import { hitsShop } from '../world/frontage.ts'
import { fairPlan, getulio } from '../world/fair.ts'
import { gardenLights } from './sites/biblia.ts'
import { planeLights } from './sites/aviaozinho.ts'
import { Spatial, along, closest, lengths, random, type XZ } from '../world/geo.ts'

type Anchor = XZ & {dx:number,dz:number}
type Drawable = XZ & {draw:(b:Batch)=>void}
export type Lamp = XZ & {r:number}

function offset(a:Anchor,t:number):Anchor {
  return {...a,x:a.x-a.dz*t,z:a.z+a.dx*t}
}

export function place(b:Batch,w:World,a:Anchor){
  return new Frame(b,a.x,w.terrain.y(a.x,a.z),a.z,a.dx,a.dz)
}

function median(w:World,r:Road,s:number){
  const p=along(r.xy,r.distance,s)
  let best=16, mid:Anchor|undefined, gap=0
  for(const o of w.streets.near(p.x,p.z,19)){
    if(o===r||o.kind!==0||!(o.flags&1))continue
    const k=closest(p.x,p.z,o.xy)
    if(k.distance<best && k.dx*p.dx+k.dz*p.dz<-.84 && (k.x-p.x)*p.dz-(k.z-p.z)*p.dx>7.7){
      best=k.distance
      mid={...p,x:(p.x+k.x)*.5,z:(p.z+k.z)*.5}
      gap=k.distance-.5*(r.width+o.width)
    }
  }
  if(!mid||gap<1.22||gap>5.92)return
  return {mid,gap}
}

function roadway(b:Batch,w:World,r:Road,start:number,end:number){
  const lane=r.width/r.lanes,one=(r.flags&1)!==0,cycle=r.kind===6,run=r.kind===7
  const orla=r.name.includes('Getúlio Vargas')
  // The circular markings around the mast follow the island's true kerb.
  if(r.name==='Praça da Bíblia')return
  const dash=(t:number,wid:number,c:number,l:number,gap=0,h=.066,a=0)=>{
    const first=gap?Math.floor(start/(gap+l))*(gap+l):start
    for(let s=first;s<end;s+=gap+l){
      const lo=Math.max(s,start,a),hi=Math.min(end,s+l,r.length-a)
      if(hi-lo<.02)continue
      for(let k=lo;k<hi;k+=1.8){
        const p=offset(along(r.xy,r.distance,k),t)
        const q=offset(along(r.xy,r.distance,Math.min(hi,k+1.804)),t)
        const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz)
        if(len>.013) strip(b,w,(q.x+p.x)/2,(q.z+p.z)/2,dx/len,dz/len,len+.013,wid,c,h,Mat.Stripe,1.03)
      }
    }
  }
  if(cycle) {
    dash(0,.084,ochre,1.8,1.94,.111)
    for(const t of [-.912,.912])dash(t,.079,paint,90,0,.111)
  }else if(run){
    dash(0,.48,paint,30,23,.079,60)
    for(const s of [-1,1])dash(s*(r.width*.5-.57),.62,paint,90,0,.079,3)
    if(!start || end===r.length) {
      const startEnd=start===0
      const p=along(r.xy,r.distance,startEnd?58:r.length-58)
      const m=startEnd?1:-1
      for(let i=-4;i<=4;i++) if(i!==0) {
        const k=offset(along(r.xy,r.distance,startEnd?18:r.length-18),i*2.74)
        strip(b,w,k.x,k.z,k.dx,k.dz,27,1.61,paint,.076)
      }
      // Directional stencils visible to an aircraft at either threshold.
      const at=(u:number,v:number):V=>{
        const x=p.x+m*(p.dx*v-p.dz*u),z=p.z+m*(p.dz*v+p.dx*u)
        return [x,w.terrain.y(x,z)+.13,z]
      }
      b.quad(at(-7,-7),at(7,-7),at(7,7),at(-7,7),0x616260,Mat.Sign,1,1,startEnd?40:41)
    }
  }else{
    if(r.lanes>1) {
      for(let i=1;i<r.lanes;i++){
        const t=i*lane-.5*r.width
        if(!one&&i===Math.floor(r.lanes/2)){
          if(orla)dash(t,.125,ochre,3.9,4.9,.064,3.2)
          else for(const k of [-.124,.124]) dash(t+k,.107,ochre,90,0,.064,3.2)
        }else dash(t,.117,paint,3.55,6.25,.064,3)
      }
    }
    // The Floriano Peixoto island has measured curbs and two zebra crossings.
    // Offsetting the OSM axes by half the inferred width cuts across both.
    const floriano=[181326509,181326517,181326519].includes(r.id)
    if((r.kind===0 || r.kind===1)&&!floriano) {
      dash(-r.width*.5+.26,.12,one?ochre:paint,90,0,.064,3.1)
      dash(r.width*.5-.26,.119,paint,90,0,.064,3.1)
    }
  }
}

const autoPaint=[0xe9e7dc,0x4c5b63,0xb7b6ad,0xdedfe1,0xb6362b,0x383f48,0xedece4,0x304c69,0x827b6b,0x373837]

/** Deterministic fittings. Only OSM-tagged crossings/signals are placed as such. */
export class StreetKit {
  readonly items=new Spatial<Drawable>(96)
  readonly poles=new Spatial<XZ>(8)
  readonly lamps:Lamp[]=[]
  readonly w:World
  constructor(w:World){
    this.w=w
    const fair=fairPlan(w)
    this.lamps.push({x:110.4,z:-1510.5,r:11},{x:97.5,z:-1511.1,r:14})
    this.lamps.push(...gardenLights,{x:-963,z:-1603,r:11.3},...planeLights)
    for(const r of w.roads) {
      const orla=r.name.includes('Getúlio Vargas')
      const main=r.kind<=1
      if(r.kind===6 || r.kind===7 || main || orla) {
        for(let s=0;s<r.length;s+=54){
          const end=Math.min(r.length,s+54)
          const p=along(r.xy,r.distance,(s+end)*.5)
          this.add(p,b=>roadway(b,w,r,s,end))
        }
      }
      if(r.kind===0&&(r.flags&1)&&!(r.flags&2)&&r.xy[1]>r.xy[r.xy.length-1])this.avenue(r)
      if(r.id===30072216){
        // Cars visible between the trees on Av. das Palmeiras. The individual bays are approximate.
        for(const [s,c] of [[94,0xe4ded4],[101,0xbb3329],[116,0xcfd3da],[123,0xd7d4c2],[145,0x506070],[162,0x9eafb1],[183,0x31303a]]){
          const a=offset(along(r.xy,r.distance,s),1.061-r.width*.5)
          this.add(a,b=>car(b,w,a.x,a.z,-a.dx,-a.dz,c,s))
        }
      }
      if(r.kind>2||r.length<18||r.flags&2) continue
      const step=main?35:38
      const count=Math.ceil((r.length-12)/step)
      const rng=random(r.id)
      let last:Anchor|undefined
      const power=!orla && !(r.flags&8)
      const h=power?10.29:7.4
      for(let j=0;j<count;j++) {
        let s=r.length*(j+.5)/count
        let at=along(r.xy,r.distance,s)
        // Keep the open span of the display Texan clear of utility poles.
        if(Math.hypot(at.x+2065.23,at.z-1898.93)<12&&r.id===91363161){
          s-=9.67
          at=along(r.xy,r.distance,s)
        }
        // Keep the real school approach clear of automatic utility poles.
        if(r.id===680217750&&Math.hypot(at.x+191.42,at.z+1626.58)<3.4){
          s-=3.792
          at=along(r.xy,r.distance,s)
        }
        const side=orla&&((at.x+470)*-at.dz+(at.z+516)*at.dx)<0?-1:1
        const cross=side*(r.width*.5+(main?.58:.475))
        let pole=offset(at,cross)
        if(this.atShop(pole)){
          for(const adjust of [2.7,-2.7,5.4,-5.4,8.1,-8.1]){
            if(s+adjust<1||s+adjust>r.length-1)continue
            const candidate=along(r.xy,r.distance,s+adjust),p=offset(candidate,cross)
            if(this.atShop(p)||!this.free(p,6,r))continue
            pole=p;at=candidate;s+=adjust;break
          }
        }
        pole.dx*=side; pole.dz*=side
        if(Math.hypot(pole.x+1289.92,pole.z+1768.92)<4.2||!this.free(pole,6,r)){
          last=undefined;continue
        }
        this.poles.addPoint(pole,pole.x,pole.z)
        this.lamps.push({x:at.x,z:at.z,r:main?23:18.7})
        this.add(pole,b=>lightPole(place(b,w,pole),h,false,power))
        if(last && power && Math.hypot(last.x-pole.x,last.z-pole.z)<48){
          const prior=last
          this.add(pole,b=>cables(place(b,w,prior),place(b,w,pole),h))
        }
        last=pole
        if(r.kind===2&&r.width>=6.25&&s>10&&rng()<.24){
          const pos=offset(along(r.xy,r.distance,s-5.58),r.width*.5-1.011)
          const seed=Math.floor(rng()*65535)
          if(r.id===getulio&&s-5.58>=fair.start&&s-5.58<=fair.end)continue
          if(w.road(pos.x,pos.z,4,true)?.road===r)this.add(pos,b=>car(b,w,pos.x,pos.z,pos.dx,pos.dz,autoPaint[seed%10],seed))
        }
      }
    }
    this.olhos()
    this.promenade()
    this.nodes()
  }
  private atShop(p:XZ) {
    const {w}=this
    return w.structures.near(p.x,p.z,2.08).some(b=>hitsShop(w,b,p.x,p.z,.248,true))
  }
  private free(p:XZ,dist:number,skip?:Road) {
    const {w}=this
    if(w.building(p.x,p.z)||w.lake(p.x,p.z)||this.atShop(p))return false
    if(p.x< -2015&&p.x> -2467&&p.z>318&&p.z<950&&closest(p.x,p.z,w.olhos).distance<1.297)return false
    if(Math.hypot(p.x+250.41,p.z+1698.54)<5)return false
    if(p.x>325&&p.x<335&&Math.abs(p.z-140.5)<5.25)return false
    if(this.poles.near(p.x,p.z,dist).some(k=>Math.hypot(k.x-p.x,k.z-p.z)<dist))return false
    for(const r of w.streets.near(p.x,p.z)){
      if(r===skip||r.kind>=5)continue
      if(closest(p.x,p.z,r.xy).distance<r.width*.5+.20)return false
    }
    return true
  }
  private add(p:XZ,draw:(b:Batch)=>void) {
    this.items.addPoint({x:p.x,z:p.z,draw},p.x,p.z)
  }
  private avenue(r:Road) {
    const w=this.w
    let prev=0
    for(let s=0;s<r.length;s+=2){
      const k=median(w,r,s)
      if(!k)continue
      const {mid:p,gap}=k
      this.add(p,b=>{
        strip(b,w,p.x,p.z,p.dx,p.dz,2.035,gap-.31,0x788249,.188,Mat.Grass)
        for(const side of [-1,1]) {
          const q=offset(p,side*(gap*.5-.104))
          strip(b,w,q.x,q.z,q.dx,q.dz,2.035,.192,0xc2bcae,.201,Mat.Plaster)
        }
      })
      if(s-prev<14||s>r.length-6||!this.free(p,5.8,r))continue
      prev=s
      this.poles.addPoint(p,p.x,p.z)
      if(Math.floor(s/14)%3===0){
        this.add(p,b=>lightPole(place(b,w,p),9.35,true))
        this.lamps.push({...p,r:21})
      }else {
        this.add(p,b=>palm(b,p.x,w.terrain.y(p.x,p.z),p.z,6.4+(s%11)*.237,r.id+s))
      }
    }
  }
  private olhos(){
    const w=this.w,d=lengths(w.olhos)
    if(!w.olhos.length)return
    const n=Math.round(d.at(-1)!/24.3),step=d.at(-1)!/n,rng=random(719)
    for(let i=0;i<n;i++){
      const s=(i+.071)*step,a=along(w.olhos,d,s)
      const p=offset(a,-1.554)
      if(this.free(p,3.1)){
        this.lamps.push({...a,r:10.37})
        this.poles.addPoint(p,p.x,p.z)
        this.add(p,b=>lightPole(place(b,w,{...p,dx:-p.dx,dz:-p.dz}),5.27))
      }
      // Precast concrete joints and scattered leaves close to each side.
      const marks=Array.from({length:11},(_,j)=>along(w.olhos,d,(s+step*j/11)%d.at(-1)!))
      const leaves=marks.flatMap(q=>{
        const v=rng()<.52?-1:1
        return Array.from({length:i>24&&i<42?6:2},()=>{
          const p=offset(q,(v+rng()*.27-.139)*(1.137+.563*rng()))
          const angle=rng()*6.28
          return {...p,x:p.x+p.dx*rng(),z:p.z+p.dz*rng(),dir:angle,c:[0xb18334,0x6d582d,0xb57641,0x94713c][Math.floor(4*rng())]}
        })
      })
      this.add(a,b=>{
        for(const q of marks){
          const near=w.road(q.x,q.z,6,true)
          if(near&&near.road.kind<4&&near.at.distance<near.road.width/2+1.13)continue
          strip(b,w,q.x,q.z,q.dx,q.dz,.019,2.311,0x756450,.107,Mat.Plain,.658)
        }
        for(const t of leaves){
          const {x,z,c,dir}=t,dx=.089*Math.cos(dir),dz=.089*Math.sin(dir)
          const y=w.terrain.y(x,z)+(closest(x,z,w.olhos).distance<1.185?.111:.012)
          b.quad([x+dx,y,z+dz],[x+dz*.37,y+.006,z-dx*.37],[x-dx,y+.016,z-dz],[x-dz*.37,y+.01,z+dx*.37],c)
        }
      })
    }
  }
  private promenade() {
    const {w}=this,l=lengths(w.circuit),len=l[l.length-1]
    for(let s=6,i=0;s<len;s+=16,i++) {
      const a=along(w.circuit,l,s)
      const p=offset(a,3.63)
      if(p.x>-1216&&p.x< -1152&&p.z>=-429&&p.z< -341)continue
      if(!this.free(p,2.1))continue
      const facing={...p,dx:-p.dx,dz:-p.dz}
      if(i%2===0){
        this.add(p,b=>lightPole(place(b,w,p),5.47))
        this.lamps.push({...offset(a,2),r:14})
        this.poles.addPoint(p,p.x,p.z)
      }else if(i%5===0){
        this.add(p,b=>bench(place(b,w,facing)))
        const trash=offset(along(w.circuit,l,s+1.77),3.56)
        this.add(trash,b=>bin(place(b,w,trash)))
      }else if(i%3>0 && !w.forest.near(p.x,p.z,4).some(k=>{
        const q=w.tree(k);return Math.hypot(q.x-p.x,q.z-p.z)<3.7
      })){
        this.add(p,b=>palm(b,p.x,w.terrain.y(p.x,p.z),p.z,5.88+(i%9)*.37,i*13))
      }else if(i%7===1){
        this.add(p,b=>sign(place(b,w,{...p,dx:p.dz,dz:-p.dx}),34,0x19685b))
      }
    }
  }
  private nodes(){
    const {w}=this
    for(const n of w.points){
      if(!['stop','bus_stop','traffic_signals','crossing'].includes(n.kind))continue
      const near=w.road(n.x,n.z,19,true)
      if(!near)continue
      const {road:r,at}=near,p=offset(at,r.width*.5+.59)
      if(n.kind==='bus_stop')this.add(p,b=>bus(place(b,w,p)))
      if(n.kind==='stop')this.add(p,b=>stopSign(place(b,w,{...p,dx:at.dz,dz:-at.dx})))
      if(n.kind==='crossing'||n.kind==='traffic_signals'){
        this.add(at,b=>{
          for(let s=-r.width*.5+.49;s<=r.width*.5-.32;s+=.735){
            const t=offset(at,s)
            strip(b,w,t.x,t.z,t.dx,t.dz,2.82,.385,paint,.08)
          }
        })
      }
      if(n.kind==='traffic_signals'){
        this.add(p,b=>{
          const f=place(b,w,p)
          f.upright(0,0,0,5.94,.132,iron)
          f.box(0,5.67,1.7,.176,.16,3.53,iron)
          f.box(0,5.24,3.24,.25,1,.419,0x263732)
          for(let j=0;j<3;j++){
            f.b.rod(f.at(-.116,5.51-.283*j,3.24),f.at(-.173,5.51-.283*j,3.24),
              .124,[0xd13627,0x725a27,0x265643][j],9,.124,0,true)
          }
        })
      }
    }
  }
}
