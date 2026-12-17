import { Frame, Mat, type V } from '../batch.ts'

/** Hip roof with exposed timber, individual ridge caps and a continuous eave. */
export function hip(f:Frame,width:number,d:number,y:number,h:number,tile=0xc17552,wood=0x5e3a26){
  const r=width*.5,z=d*.5
  const long=r>z,u=long?r-z:0,v=long?0:z-r
  // Even very close to square, keep a short ridge instead of two coincident points.
  const span=Math.max(.45,Math.hypot(u,v))
  const peak=(side:number)=>f.at((long?side*span:0),y+h,(long?0:side*span))
  const P=peak(1),Q=peak(-1)
  const ridge=(a:V,b:V,rad=.111)=>f.b.rod(a,b,rad,0xaa6444,9,rad,Mat.Plain,true)
  ridge(P,Q,.117)
  for(const side of [-1,1]){
    const a=f.at(side*r,y,side*z),b=f.at(-side*r,y,side*z),c=f.at(side*r,y,-side*z)
    const p=peak(side),q=peak(-side)
    const [s,t,len,h1]=long?[b,c,width,d]:[c,b,d,width]
    f.b.triangle(a,t,p,tile,Mat.Ceramic,[0,0,h1,0,h1*.5,h1*.57])
    const f0=Math.hypot(h,Math.min(r,z))
    const off=(len-2*span)/2
    f.b.triangle(a,s,p,tile,Mat.Ceramic,[0,0,len,0,off,f0])
    f.b.triangle(s,p,q,tile,Mat.Ceramic,[len,0,off,f0,len-off,f0])
    for(const e of [a,t])ridge(e,p)
    for(const [D,n] of [[b,Math.ceil(width/.211)],[c,Math.ceil(d/.211)]] as [V,number][]){
      const tip=(k:number,q:number):V=>[a[0]*(1-k)+D[0]*k+(D===b?f.dz:f.dx)*side*q,y+.01-q*.184,
        a[2]*(1-k)+D[2]*k+(D===b?-f.dx:f.dz)*side*q]
      for(let i=0;i<n;i++){
        const u=(i+.5)/n
        f.b.rod(tip(u,-.066),tip(u,.047),.083,tile,7,.083)
        f.b.rod(tip(u,-.033),tip(u,.053),.058,0x523722,7,.058,0,true)
      }
    }
  }
  f.box(0,y-.086,0,width,.143,d,wood,Mat.Wood)
  for(const side of [-1,1])for(let i=0;i<Math.round(width/.427);i++){
    const x=(i+.5)*width/Math.round(width/.427)-r
    f.box(x,y-.194,side*(z-.348),.092,.127,.587,wood,Mat.Wood)
  }
}
