/** Geometric quantities of the generated building envelopes, in metres.
 * The exact same footprint holes, roof slopes and ground triangles go to the GPU.
 * These measurements describe the model, not registered property data. */
import { area, inside, rad, type Ground, type Ring, type XZ } from './geo.ts'
import type { Building } from './data.ts'
import { roofMesh } from './shell.ts'
import { MATRIZ, iconicTop, profile } from './roofs.ts'

type P=[number,number,number] // x, z, y
const cross=(o:XZ,a:XZ,b:XZ)=>(a.x-o.x)*(b.z-o.z)-(a.z-o.z)*(b.x-o.x)
const triangle=(a:P,b:P,c:P)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*.5

/** Oriented minimum-area rectangle. Convex hull is used only for dimensions. */
export function dimensions(r:Ring) {
  const pts:XZ[]=[]
  let perimeter=0
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    pts.push({x:r[i],z:r[i+1]})
    perimeter+=Math.hypot(r[i]-r[j],r[i+1]-r[j+1])
  }
  pts.sort((a,b)=>a.x-b.x||a.z-b.z)
  const chain=(points:XZ[])=>{
    const side:XZ[]=[]
    for(const p of points){
      while(side.length>1&&cross(side.at(-2)!,side.at(-1)!,p)<=0)side.pop()
      side.push(p)
    }
    side.pop()
    return side
  }
  const hull=chain(pts).concat(chain(pts.reverse()))
  let length=Infinity,width=Infinity,bearing=0
  for(let i=0;i<hull.length;i++){
    const a=hull[i],b=hull[(i+1)%hull.length],dx=b.x-a.x,dz=b.z-a.z
    const l=Math.hypot(dx,dz)
    if(!l)continue
    let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity
    for(const p of hull){
      const x=((p.x-a.x)*dx+(p.z-a.z)*dz)/l,z=((p.z-a.z)*dx-(p.x-a.x)*dz)/l
      minX=Math.min(minX,x);minZ=Math.min(minZ,z);maxX=Math.max(maxX,x);maxZ=Math.max(maxZ,z)
    }
    const u=maxX-minX,v=maxZ-minZ
    if(u*v<length*width-1e-7){
      length=Math.max(u,v);width=Math.min(u,v)
      bearing=(Math.atan2(dx,-dz)/rad+(v>u?90:0)+360)%180
    }
  }
  return {length,width,bearing,perimeter}
}

const blend=(a:P,b:P,t:number):P=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]

/** Integral of the positive part of an affine height difference over a triangle. */
function above(size:number,a:number,b:number,c:number) {
  if(a>=0&&b>=0&&c>=0)return size*(a+b+c)/3
  if(a<=0&&b<=0&&c<=0)return 0
  const lo=Math.min(a,b,c),hi=Math.max(a,b,c),mid=a+b+c-lo-hi
  if(mid<=0)return size*hi**3/(3*(hi-lo)*(hi-mid))
  return size*((a+b+c)-lo**3/((mid-lo)*(hi-lo)))/3
}

/** Clip successively on grid-aligned planes x, z, and x−z. On a remaining piece
 * both roof and terrain are affine, so a triangle integral is exact. */
function volume(g:Ground,base:number,p:P[],axis=0):number {
  if(axis===3){
    let v=0
    const soil=p.map(q=>g.y(q[0],q[1]))
    for(let j=2;j<p.length;j++){
      const s=triangle(p[0],p[j-1],p[j])
      v+=above(s,p[0][2]-soil[0],p[j-1][2]-soil[j-1],p[j][2]-soil[j])
        -above(s,base-soil[0],base-soil[j-1],base-soil[j])
    }
    return v
  }
  const offset=axis===0?g.width*.5:axis===1?g.depth*.5:(g.width-g.depth)*.5
  const coord=(q:P)=>offset+(axis===2?q[0]-q[1]:q[axis])
  let lo=Infinity,hi=-Infinity
  for(const q of p){const x=coord(q);lo=Math.min(lo,x);hi=Math.max(hi,x)}
  const first=Math.floor((lo+1e-8)/g.step)+1,last=Math.ceil((hi-1e-8)/g.step)-1
  if(first>last)return volume(g,base,p,axis+1)
  const bound=Math.floor((first+last)/2)*g.step
  const l:P[]=[],r:P[]=[]
  let a=p.at(-1)!,d=coord(a)-bound
  for(const b of p){
    const t=coord(b)-bound
    if(t*d<0){
      const point=blend(a,b,d/(d-t))
      l.push(point);r.push(point)
    }
    if(t<=0)l.push(b)
    if(t>=0)r.push(b)
    a=b;d=t
  }
  return volume(g,base,l,axis)+volume(g,base,r,axis)
}

export function measureBuilding(g:Ground,b:Building) {
  const corners:P[]=[],faces:number[]=[]
  roofMesh(b,(x,z,h)=>corners.push([x+b.x,z+b.z,h])-1,faces)
  let cover=0,cubic=0
  for(let i=0;i<faces.length;i+=3){
    const p=corners[faces[i]],q=corners[faces[i+1]],r=corners[faces[i+2]]
    const a=q[0]-p[0],d=q[1]-p[1],e=q[2]-p[2]
    const u=r[0]-p[0],v=r[1]-p[1],s=r[2]-p[2]
    cover+=Math.hypot(d*s-e*v,e*u-a*s,a*v-d*u)*.5
    cubic+=volume(g,b.base,[p,q,r])
  }
  if(b.uid===MATRIZ){
    // The curved shell over the nave is outside the planar decomposition.
    const step=.2,flat=profile(b).min
    for(let x=b.minX+step*.5;x<b.maxX;x+=step)for(let z=b.minZ+step*.5;z<b.maxZ;z+=step){
      if(!inside(x,z,b))continue
      const h=iconicTop(b,x,z)
      if(h<=flat)continue
      const dx=(iconicTop(b,x+.1,z)-iconicTop(b,x-.1,z))/step
      const dz=(iconicTop(b,x,z+.1)-iconicTop(b,x,z-.1))/step
      cover+=step**2*(Math.hypot(1,dx,dz)-1)
      cubic+=step**2*(h-flat)
    }
  }
  const footprint=Math.abs(area(b.xy))-b.holes.reduce((a,h)=>a+Math.abs(area(h)),0)
  return {footprint,cover,cubic,meanHeight:cubic/footprint,...dimensions(b.xy)}
}
