import proj4 from 'proj4'

const utm = proj4('EPSG:4326', '+proj=utm +zone=23 +south +datum=WGS84 +units=m +no_defs')
export const clamp = (x:number, lo:number, hi:number) => Math.max(lo, Math.min(hi, x))
export const mix = (a:number, b:number, t:number) => a+(b-a)*t
export const rad = Math.PI/180
export const lerpAngle = (a:number, b:number, f:number) => a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f
export type XZ = { x:number, z:number }
export type Bounds = { minX:number, maxX:number, minZ:number, maxZ:number }
export type Ring = number[] // x0,z0,x1,z1… in metres, implicit closure for polygons

export function random(seed:number) {
  let n=seed|0
  return () => {
    n=(Math.imul(1664525,n)+1013904223)|0
    return (n>>>0)/4294967296
  }
}

export function extent(p:Ring):Bounds {
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity
  for(let i=0;i<p.length;i+=2) {
    minX=Math.min(minX,p[i]); maxX=Math.max(maxX,p[i])
    minZ=Math.min(minZ,p[i+1]); maxZ=Math.max(maxZ,p[i+1])
  }
  return {minX,minZ,maxX,maxZ}
}

export function contains(x:number,z:number,p:Ring) {
  let inside=false
  for(let i=0,j=p.length-2; i<p.length; j=i,i+=2){
    const zi=p[i+1], zj=p[j+1]
    if((zi>z)!==(zj>z) && x < p[i]+(z-zi)*(p[j]-p[i])/(zj-zi)) inside=!inside
  }
  return inside
}

export function inside(x:number, z:number, area:{xy:Ring,holes:Ring[]}) {
  return contains(x,z,area.xy) && !area.holes.some(p=>contains(x,z,p))
}

export function area(p:Ring) {
  let sum=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) sum+=p[j]*p[i+1]-p[i]*p[j+1]
  return sum*.5
}

/** Return the closest point, direction and curvilinear abscissa on a road or ring. */
export function closest(x:number,z:number,p:Ring,closed=false) {
  let d2=Infinity,px=0,pz=0,dx=0,dz=0,at=0,len=0
  for(let i=0;i<p.length-(closed?0:2);i+=2){
    const j=(i+2)%p.length
    const vx=p[j]-p[i],vz=p[j+1]-p[i+1]
    const l2=vx*vx+vz*vz
    if(l2<1e-8) continue
    const l=Math.sqrt(l2)
    const t=clamp(((x-p[i])*vx+(z-p[i+1])*vz)/l2,0,1)
    const a=p[i]+t*vx,b=p[i+1]+t*vz,gap=(a-x)**2+(b-z)**2
    if(gap<d2){
      px=a; pz=b; dx=vx/l; dz=vz/l; d2=gap; at=len+t*l
    }
    len+=l
  }
  return {x:px,z:pz,dx,dz,distance:Math.sqrt(d2),at,length:len}
}

export function lengths(p:Ring) {
  const a=[0]
  for(let i=2;i<p.length;i+=2) a.push(a[a.length-1]+Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]))
  return a
}

export function along(p:Ring,cumulative:number[],distance:number) {
  let lo=0, hi=cumulative.length-1
  while(hi>lo+1){
    const m=(hi+lo)>>1
    if(cumulative[m]<distance) lo=m
    else hi=m
  }
  const length=Math.max(.0001,cumulative[hi]-cumulative[lo])
  const dx=(p[2*hi]-p[2*lo])/length,dz=(p[2*hi+1]-p[2*lo+1])/length
  const d=clamp(distance-cumulative[lo],0,length)
  return {x:p[2*lo]+dx*d,z:p[2*lo+1]+dz*d,dx,dz}
}

export class Spatial<T> {
  private bins=new Map<number,T[]>()
  constructor(readonly step:number) {}
  add(t:T,b:Bounds,r=0){
    const s=this.step
    for(let j=Math.floor((b.minZ-r)/s);j<=Math.floor((b.maxZ+r)/s);j++){
      for(let i=Math.floor((b.minX-r)/s);i<=Math.floor((b.maxX+r)/s);i++){
        const key=i+8192*j
        const v=this.bins.get(key)
        if(v) v.push(t)
        else this.bins.set(key,[t])
      }
    }
  }
  addPoint(t:T,x:number,z:number){
    const k=Math.floor(x/this.step)+8192*Math.floor(z/this.step)
    const bin=this.bins.get(k)
    if(bin) bin.push(t)
    else this.bins.set(k,[t])
  }
  /** An object crossing many cells still appears only once. */
  *unique(){
    const seen=new Set<T>()
    for(const bin of this.bins.values())for(const item of bin)if(!seen.has(item)){
      seen.add(item)
      yield item
    }
  }
  near(x:number,z:number,r=0):T[] {
    const s=this.step, i0=Math.floor((x-r)/s), i1=Math.floor((x+r)/s)
    const j0=Math.floor((z-r)/s), j1=Math.floor((z+r)/s)
    if(i0===i1 && j0===j1) return this.bins.get(i0+j0*8192)??[]
    const found = new Set<T>()
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const b=this.bins.get(i+j*8192)
      if(b) for(const t of b) found.add(t)
    }
    return [...found]
  }
}

export class Coordinates {
  constructor(readonly origin:[number,number,number]) {}
  fromGPS(lat:number,lon:number):XZ {
    const [e,n]=utm.forward([lon,lat])
    return {x:e-this.origin[0],z:this.origin[1]-n}
  }
  gps(x:number,z:number){
    const [lon,lat]=utm.inverse([this.origin[0]+x,this.origin[1]-z])
    return {lat,lon}
  }
  /** Heading relative to geographic north, correcting local UTM grid convergence. */
  trueBearing(x:number,z:number,gridDegrees:number){
    const {lat,lon}=this.gps(x,z)
    const n=this.fromGPS(lat+.0001,lon),s=this.fromGPS(lat-.0001,lon)
    const meridian=Math.atan2(n.x-s.x,s.z-n.z)/rad
    return ((gridDegrees-meridian)%360+360)%360
  }
}

export class Ground {
  readonly cols:number
  readonly rows:number
  constructor(public data:Int16Array, readonly width:number, readonly depth:number,
    readonly step:number, readonly unit=.01){
    this.cols=width/step+1
    this.rows=depth/step+1
    if(data.length!==this.cols*this.rows) throw Error('Grade de relevo incompatível com os metadados.')
  }
  /** Exactly the same NW–SE diagonal as the triangle index buffer. */
  y(x:number,z:number) {
    const a=clamp((x+this.width*.5)/this.step,0,this.cols-1-1e-8)
    const b=clamp((z+this.depth*.5)/this.step,0,this.rows-1-1e-8)
    const i=a|0,j=b|0,u=a-i,v=b-j,k=j*this.cols+i,d=this.data
    return this.unit*(d[k]*(1-Math.max(u,v)) + d[k+this.cols+1]*Math.min(u,v)
      + (u>v? d[k+1]*(u-v) : d[k+this.cols]*(v-u)))
  }

  /** Extrema over a footprint on the actual triangular terrain. Each clipped
   * triangle is affine, so only polygon corners, grid nodes and intersections
   * with the vertical, horizontal and NW–SE mesh edges need sampling. */
  range(p:Bounds&{xy:Ring,holes:Ring[]}){
    let low=Infinity,high=-Infinity
    const sample=(x:number,z:number)=>{
      const h=this.y(x,z)
      low=Math.min(low,h);high=Math.max(high,h)
    }
    const step=this.step,left=-this.width*.5,top=-this.depth*.5
    const crossings=(x:number,z:number,dx:number,dz:number,start:number,delta:number)=>{
      if(Math.abs(delta)<1e-10)return
      const lo=Math.min(start,start+delta),hi=Math.max(start,start+delta)
      for(let v=step*(Math.floor(lo/step)+1);v<hi;v+=step){
        const t=(v-start)/delta
        sample(x+dx*t,z+dz*t)
      }
    }
    for(const a of [p.xy,...p.holes])for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
      const x=a[j],z=a[j+1],dx=a[i]-x,dz=a[i+1]-z
      sample(x,z)
      crossings(x,z,dx,dz,x-left,dx)
      crossings(x,z,dx,dz,z-top,dz)
      crossings(x,z,dx,dz,x-left-z+top,dx-dz)
    }
    const startX=left+step*Math.ceil((p.minX-left)/step)
    for(let z=top+step*Math.ceil((p.minZ-top)/step);z<=p.maxZ;z+=step)
      for(let x=startX;x<=p.maxX;x+=step)if(inside(x,z,p))sample(x,z)
    return {low,high}
  }
}
