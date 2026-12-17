import { Frame, Mat, tint, type V } from '../batch.ts'
import { oval } from './garden.ts'

export const ink=0x292827, ochre=0xaf774e

/** Frame with the same axes, or a quarter turn around the vertical. */
export function relative(f:Frame,s:number,y:number,t:number,side=0){
  const a=side*Math.PI/2,c=Math.cos(a),d=Math.sin(a)
  return new Frame(f.b,...f.at(s,y,t),c*f.dx-d*f.dz,d*f.dx+c*f.dz)
}

export function cross(f:Frame,s:number,y:number,t:number,h:number,thick:number,c:number){
  f.box(s,y+h*.5,t,thick,h,thick,c)
  f.box(s,y+h*.721,t,h*.475,thick,thick*1.035,c)
}

export function lantern(f:Frame,x:number,y:number,z:number,r=.122,brass=ink){
  const t=z+r*2.33
  f.box(x,y+r*.84,z,r*1.11,r*2.6,r*.57,brass)
  f.box(x,y+r*1.72,(t+z)/2,r*.27,r*.23,t-z+r*.32,brass)
  f.upright(x,y-r*1.22,t,2.11*r,r*.882,0xfde5bb,4,r*1.208,Mat.Lamp)
  f.upright(x,y+r*.81,t,r*.83,r*1.663,brass,4,r*.17)
  f.upright(x,y-r*1.65,t,r*.49,r*.26,brass,4,r*1.14)
  f.upright(x,y-r*1.92,t,r*.36,r*.213,brass)
  for(const [s,u] of [[1,0],[0,1],[-1,0],[0,-1]]){
    f.b.rod(f.at(x+s*r*.91,y-r*1.28,t+u*r*.91),f.at(x+s*r*1.26,y+r,t+u*r*1.26),r*.102,brass,4)
  }
}

/** Wood-framed sash with relief, sill and two meeting rails. Origin at glass centre. */
export function sash(f:Frame,x:number,y:number,t:number,w:number,h:number,trim:number,bar:number,
                     cols=4,rows=6,back=false,clear=0x537086){
  f.box(x,y,t-.026,w+.164,h+.16,.13,trim,Mat.Plaster)
  f.box(x,y,t+.052,w+.065,h+.069,.064,tint(trim,.63))
  f.panel(x,y,t+.086,w,h,clear,back?Mat.Plain:Mat.Glass)
  for(let i=0;i<=cols;i++){
    const q=i===0||i===cols||i===cols/2
    f.box(x+w*(i/cols-.5),y,t+.103,q?.048:.019,h+.024,q?.047:.023,bar)
  }
  for(let j=0;j<=rows;j++)
    f.box(x,y+(j/rows-.5)*h,t+.099,w+.02,j===0||j===rows?.045:.021,.023,bar)
  f.box(x,y-h*.5-.089,t+.032,w+.232,.094,.293,trim,Mat.Plaster)
}

/** Round or elliptical arched opening with an actual void, reveal and archivolt.
 * The two springing points are at (±r, spring). */
export function arch(f:Frame,x:number,spring:number,t:number,r:number,rise:number,
                     head:number,depth:number,color:number,trim:number,line=.087,count=26){
  const at=(j:number,d:number,more=0)=>f.at(x+(r+more)*Math.cos(j*Math.PI/count),
    spring+(rise+more)*Math.sin(j*Math.PI/count),t+d)
  for(let j=0;j<count;j++){
    const a=at(j,0),b=at(j+1,0),c=at(j+1,-depth),d=at(j,-depth)
    for(const [p,q] of [[a,b],[c,d]]) {
      const up=(v:V):V=>[v[0],f.y+head,v[2]]
      f.b.quad(p,q,up(q),up(p),color,Mat.Plaster,.2,head-spring)
    }
    f.b.quad(a,d,c,b,trim,Mat.Plaster,depth,.21)
    for(const side of [.021,-depth-.021]){
      f.b.quad(at(j,side),at(j+1,side),at(j+1,side,line),at(j,side,line),trim)
      f.b.rod(at(j,side,line),at(j+1,side,line),line*.155,tint(trim,1.2),5)
    }
  }
}

export function roofPlane(f:Frame,x0:number,y0:number,x1:number,y1:number,t0:number,t1:number,
                          tile=0xb46542,eave=0x664533,under=0xc79e72,thick=.129){
  const a=f.at(x0,y0,t0),b=f.at(x1,y1,t0),c=f.at(x1,y1,t1),d=f.at(x0,y0,t1)
  const w=Math.hypot(x1-x0,y1-y0),h=Math.abs(t1-t0)
  const lower=(p:V):V=>[p[0],p[1]-thick,p[2]]
  f.b.quad(a,b,c,d,tile,Mat.Ceramic,w,h)
  f.b.quad(lower(d),lower(c),lower(b),lower(a),under,Mat.Wood,w,h)
  for(const [p,q] of [[a,b],[d,c],[b,c]])f.b.quad(lower(p),lower(q),q,p,eave,Mat.Plain)
  // Rolled ends of the canal tiles, visible from the street.
  const n=Math.ceil(h/.216)
  for(let i=0;i<n;i++){
    const t=t0+(i+.5)/n*(t1-t0)
    const p=f.at(x1,y1+.008,t),q=f.at(x1+(x1-x0)/w*.058,y1+(y1-y0)/w*.058+.008,t)
    f.b.rod(p,q,.077,tint(tile,.85),7,.079)
    f.b.rod(p,q,.056,tint(eave,.46),7,.056,0,true)
  }
}

export function globe(f:Frame,x:number,h:number,t:number,r:number,bulb=0xffecc0){
  oval(f.b,f.at(x,h,t),r,r*1.28,r,bulb,Mat.Lamp,9,6)
}
