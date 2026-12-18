import { triangles } from '../../world/shell.ts'
import { Frame, tint, type V } from '../batch.ts'
import { inscriptions } from './inscriptions.ts'

/** Individually extruded letters. The optional bend is the half-angle in
 * radians of a circular baseline, so the centre remains on (s,y,t). */
export function letters(f:Frame,title:string,s:number,y:number,t:number,width:number,h:number,depth:number,c:number,bend=0,tracking=.112,rotation=0,face=0,slant=0){
  const add=tracking*1000
  const glyphs=Array.from(title,ch=>{
    const glyph=inscriptions[ch]
    if(!glyph)throw Error('Letra sem contorno '+ch)
    return glyph
  })
  const span=glyphs.reduce((sum,[n])=>sum+n+add,-add),r=bend?width/(2*bend):0
  let cursor=-span*.5
  for(const [advance,parts] of glyphs){
    const u=(cursor+advance*.5)*width/span,angle=bend*2*u/width
    const v=Math.sin(angle),w=Math.cos(angle)
    const x=s-(bend?r*v:u),d=y-r*(1-w)
    const at=(p:number[],i:number,z=depth):V=>{
      const a=(p[i]-.5*advance)*width/span,dy=(p[i+1]*.001-.5)*h
      const ds=x-a*w-dy*v-s-slant*dy,dh=d+dy*w-a*v-y
      return f.at(s+ds*Math.cos(rotation)+dh*Math.sin(rotation),y+dh*Math.cos(rotation)-ds*Math.sin(rotation),t+z)
    }
    for(const [perimeter,...holes] of parts){
      const flat=[perimeter,...holes].flat()
      for(const [a,u,v] of triangles(perimeter,holes)){
        f.b.triangle(at(flat,2*a),at(flat,2*u),at(flat,2*v),c,face)
        if(depth>.049)f.b.triangle(at(flat,2*v,0),at(flat,2*u,0),at(flat,2*a,0),tint(c,.697))
      }
      for(const p of [perimeter,...holes])for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        f.b.quad(at(p,j,0),at(p,i,0),at(p,i),at(p,j),tint(c,.732))
      }
    }
    cursor+=advance+add
  }
}
