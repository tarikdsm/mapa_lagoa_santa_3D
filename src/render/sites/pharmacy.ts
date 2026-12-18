import { Frame, Mat } from '../batch.ts'
import type { Site } from './site.ts'

const products=[0xb3c9d2,0x80a567,0x49868b,0x5677a8,0xe6996e,0xcdcccc,0xc64f50,0xd2cf8d]
const white=0xfaf9f3,light=0xe6e6dd

/** Two faces of a freestanding pharmacy shelf with product groups and tags. */
export function pharmacyShelf(b:Site,f:Frame,n:number,w:number,rows:number,foot:number,line:number,band:number,tag:number){
  const top=.176+.311*rows
  f.box(0,.094,0,w,.188,.671,foot)
  f.box(0,top*.5,0,w-.034,top,.141,light)
  for(const side of [-1,1])f.box(side*(w*.5-.036),top*.5,0,.051,top,.624,white)
  for(let j=0;j<rows;j++){
    const y=.201+j*.311
    f.box(0,y,0,w,.049,.699,white,Mat.Aluminium)
    f.box(0,y-.019,0,w,.033,.713,j%2?line:band)
    const count=Math.ceil(w/.674),span=(w-.104)/count
    for(let i=0;i<count;i++){
      const x=(i-count*.5+.5)*span,k=n*3+i+3*j,c=products[k%products.length]
      const h=[.234,.251,.259,.187][k%4]
      f.box(x,y+.023+.5*h,0,span-.012,h,.557,c,Mat.Packet)
      for(const t of [-.358,.358])f.box(x+.054,y,t,.104,.047,.014,(i+j+n)%4?white:tag)
    }
  }
  f.box(0,top+.051,0,w+.013,.089,.695,light)
  b.solid(f,0,0,w,.712)
}
