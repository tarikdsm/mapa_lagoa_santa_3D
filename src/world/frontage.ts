import { clamp, closest, rad, type Spatial, type XZ } from './geo.ts'
import { replaced } from './landmark-ids.ts'
import { profile } from './roofs.ts'
import type { Building, World } from './data.ts'
import type { Survey } from './survey.ts'
import type { View } from '../navigation/places.ts'

export const activities={
  bakery:'Padaria',market:'Mercado',meal:'Restaurante',snack:'Lanchonete',bar:'Bar',
  pharmacy:'Farmácia',repair:'Oficina',beauty:'Salão',pet:'Pet shop',fitness:'Academia',
  building:'Materiais',fashion:'Vestuário',books:'Papelaria',office:'Escritório',
  shop:'Comércio',school:'Ensino',health:'Saúde',worship:'Templo',mixed:'Lojas e serviços'
}
export type Activity=keyof typeof activities
export type Front={edge:number;road:number;depth:number;activity?:Activity}
export type PackedFront=[number,number,number,Activity?]

/** Exterior edges run counter-clockwise in the XZ map plane. "edge" is
 * the zero-based ordinal of the starting vertex, not its array offset.
 * A negative road denotes a yard, not an entrance off a public street. */
function wall(b:Building){
  const front=b.front
  if(!front||front.edge<0||replaced.has(b.uid)||b.source===3)return
  const p=b.xy,i=front.edge*2,j=(i+2)%p.length
  const width=Math.hypot(p[j]-p[i],p[j+1]-p[i+1])
  if(!(width>0))return
  const x=(p[j]+p[i])*.5,z=(p[j+1]+p[i+1])*.5
  const dx=(p[j]-p[i])/width,dz=(p[j+1]-p[i+1])/width
  return {...front,x,z,width,dx,dz}
}

export function frontage(w:World,b:Building){
  const f=wall(b)
  if(!f)return
  const bearing=w.coords.trueBearing(f.x,f.z,Math.atan2(f.dz,f.dx)/rad)
  return {...f,bearing,street:w.roads[f.road]}
}

/** One clearance calculation for rendering, street furniture and walking.
 * A projecting awning is overhead. Only the frame blocks an observer. */
export function shopPlan(b:Building,length:number,h:number){
  if(!(b.front?.activity||b.kind===2&&b.front?.road!==-1)||length<2.5||h<2.25)return
  const width=Math.min(14.27,length*.937)
  const depth=Math.min((b.front?.depth??1.84)-.013,1.811)
  const reveal=Math.min(depth*.48,.493)
  const walls=b.height+profile(b).min-b.top
  const levels=Math.max(1,Math.round(walls/3.12))
  const floor=clamp(walls/levels,2.65,3.8)
  const upper=levels>1?h-floor*(levels-(b.kind===1?1.155:1.229)):Infinity
  const top=Math.min(h-.035,Math.max(2.41,upper),b.kind===1?3.08:3.535)
  const band=clamp((top-2.24)*.75,.388,.916)
  const canopy=depth-reveal>.392&&top-band>2.28&&b.front?.activity!=='worship'
  return {depth,reveal,width,top,band,canopy}
}

export function hitsShop(w:World,b:Building,x:number,z:number,r:number,overhead=false){
  if(!b.front||b.kind!==2&&!b.front.activity)return false
  const f=wall(b)
  if(!f)return false
  const along=(x-f.x)*f.dx+(z-f.z)*f.dz,out=(x-f.x)*f.dz-(z-f.z)*f.dx
  if(Math.abs(along)>7.14+r||out>1.82+r||out< -r)return false
  const plan=shopPlan(b,f.width,profile(b).min-w.terrain.y(f.x,f.z))
  if(!plan)return false
  const d=overhead&&plan.canopy?plan.depth:plan.reveal+.073
  return Math.max(0,Math.abs(along)-plan.width*.5)**2+Math.max(0,out-d,-out)**2<r*r
}

export function facadeView(survey:Survey,b:Building,aspect=1.6,poles?:Spatial<XZ>):View|undefined{
  const w=survey.world,f=frontage(w,b)
  if(!f?.street)return
  const {x,z,dx,dz,street}=f,road=closest(x,z,street.xy)
  const ux=(road.x-x)/road.distance,uz=(road.z-z)/road.distance
  if(!(ux*dz-uz*dx>.50))return
  // A foot position across the street often gives more context than the
  // near kerb. Test both, with a centreline fallback and short side steps.
  const base=survey.floor(x,z),height=clamp(b.top-base,2.8,9)
  const target=base+clamp(height*.45,1.64,3.9)
  const size=Math.max(.61*height,Math.min(19,f.width)*.61/Math.max(.55,aspect))
  const plan=shopPlan(b,f.width,profile(b).min-w.terrain.y(x,z))
  let best=Infinity,view:View|undefined
  const half=street.width*.5
  const consider=(k:number,step:number,aim=target)=>{
    const px=road.x+ux*k+road.dx*step,pz=road.z+uz*k+road.dz*step
    const x0=px-x,z0=pz-z,d=Math.hypot(x0,z0),facing=(dz*x0-dx*z0)/d
    if(d<2.8||facing<.53||!survey.canStand(px,pz,.39))return
    const surface=survey.pavingAt(px,pz)
    let score=(1-facing)*14+.33*Math.abs(step)+(surface===1?0:k===0?3.1:1.4)+
      Math.max(0,size*1.39-d)*.9+Math.max(0,d-size*2.3)*.57
    if(score>=best)return
    const eye=survey.floor(px,pz)+1.72
    if(plan?.canopy){
      const h=w.terrain.y(x,z)-eye+plan.top-plan.band
      const sight=(h+.18*plan.band)/Math.max(.1,d*facing-plan.reveal)
      if(h-.08>sight*(d*facing-plan.depth))score+=7
    }
    if(poles)for(const p of poles.near(x+x0*.5,z+z0*.5,d*.5+.62)){
      const along=((p.x-x)*x0+(p.z-z)*z0)/d
      if(along<0||along>d+.48)continue
      if(Math.hypot(p.x-px,p.z-pz)<.46)return
      const gap=Math.abs((p.x-x)*z0-(p.z-z)*x0)/d
      if(gap<.57)score+=(.57-gap)*13.7
    }
    if(score>=best)return
    let clear=true
    for(let t=.46;t<d-.15;t+=.48){
      const q=t/d,s=x+x0*q,r=z+z0*q
      if(w.building(s,r)||w.terrain.y(s,r)+.39>aim+(eye-aim)*q||
         (t>1&&!survey.canStand(s,r,.076))){
        clear=false;break
      }
    }
    if(!clear)return
    const pitch=Math.atan2(aim-eye,d)/rad,yaw=Math.atan2(-x0,z0)/rad
    view={mode:'walk',x:px,z:pz,yaw,pitch,distance:1.72,fov:clamp(2*Math.atan2(size,d)/rad,23,74)}
    best=score
  }
  for(const k of [half+.77,-half-.77,0])for(const step of [0,1.44,-1.44,2.9,-2.9])consider(k,step)
  // A tree over the sidewalk or a cut in a hillside may require a longer
  // sidestep. Keep the same visibility and pedestrian clearance tests.
  if(!view)for(const k of [half+.62,-half-.62,0,half*.5,-half*.5])
    for(let j=0;j<=17;j++)for(const sign of [-1,1])consider(k,(.39+j*.61)*sign)
  // Over a convex grade, the lower wall can be hidden by the crest.
  const lintel=Math.min(profile(b).min-.2,base+height*.76)
  if(!view&&lintel>target)for(const k of [-half-.77,half+.77,0])
    for(const step of [0,1.44,-1.44,2.9,-2.9])consider(k,step,lintel)
  return view
}
