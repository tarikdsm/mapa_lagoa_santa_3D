import type { Building } from './data.ts'
import { clamp } from './geo.ts'

export type Face = { nx:number, nz:number, d:number }
export type Profile = { planes:Face[]; min:number; dx:number; dz:number }
const profiles=new WeakMap<Building,Profile>()

/** A roof is a collection of sloping planes clipped by the true building footprint.
 * Plane coordinates are relative to its centre, avoiding large geodetic offsets. */
export function profile(b:Building):Profile {
  const prev=profiles.get(b)
  if(prev)return prev
  const p=b.xy
  let length=0,dx=1,dz=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const x=p[i]-p[j],z=p[i+1]-p[j+1],l=Math.hypot(x,z)
    if(l>length){dx=x/l;dz=z/l;length=l}
  }
  let a=Infinity,b0=-Infinity,c=Infinity,d=-Infinity
  for(let i=0;i<p.length;i+=2){
    const x=p[i]-b.x,z=p[i+1]-b.z
    const u=x*dx+z*dz,v=z*dx-x*dz
    a=Math.min(u,a);b0=Math.max(u,b0);c=Math.min(v,c);d=Math.max(v,d)
  }
  let planes:Face[]=[{nx:0,nz:0,d:b.top}]
  const clay=b.roof===0
  const sloped=b.source!==3 && b.kind!==1 && b.kind!==6 &&
    (clay||b.kind===3||(b.kind===0 && b.seed%7<=2))
  const half=Math.min(d-c,b0-a)*.5
  const rise=sloped?Math.min(half*(clay?.315:.17),Math.max(.12,b.height-2.5),clay?2.25:2.7):0
  const min=b.top-rise
  if (rise>.065 && half>.6) {
    const pitch=rise/Math.max(.2,(d-c)*.5)
    planes=[{nx:-dz*pitch,nz:dx*pitch,d:min-c*pitch},
            {nx:dz*pitch,nz:-dx*pitch,d:min+d*pitch}]
    if(clay && b.seed%3!==0 && b.size/((b0-a)*(d-c))>.76){
      const h=rise/clamp(half*.84,.1,(b0-a)*.5)
      planes.push({nx:dx*h,nz:dz*h,d:min-a*h},{nx:-dx*h,nz:-dz*h,d:min+b0*h})
    }
  }
  const result={ planes,min,dx,dz }
  profiles.set(b,result)
  return result
}
export function roofAt(b:Building,x:number,z:number){
  let h=Infinity
  for(const p of profile(b).planes) h=Math.min(h,(x-b.x)*p.nx+(z-b.z)*p.nz+p.d)
  return h
}
