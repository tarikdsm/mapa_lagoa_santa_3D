import { Frame, Mat } from '../batch.ts'
import { florencaPoint } from './florenca-nilo.ts'
import { letters } from './letters.ts'
import { botica, cacau, clothes, pets, beds } from './nilo-shop.ts'
import type { Site } from './site.ts'

const front=1.932,canopy=5.039,back=-10.284
const white=0xeae5d5,stone=0x241f29,metal=0xa39f98,iron=0x282529
const grade=(x:number)=>17.492+.0222*x

/** The block extracted from 2023 satellite probability fused several stores
 * to the bakery. The observed shop fronts share the covered wavy pavement.
 * Keep one mesh and floor per unit so queries can identify the right shop. */
function room(b:Site,a:number,d:number,name:string,paint:number,floor:number,mat:number,trim:number){
  const s=(a+d)/2,w=d-a
  const p=florencaPoint(s,front),u=florencaPoint(s+1,front)
  const y=grade(s)+.079
  const g=new Frame(b,p[0],y,p[2],u[0]-p[0],u[2]-p[2])
  const depth=front-back
  b.slab(g,0,0,-depth/2,w,depth,1.54,floor,mat)
  for(const k of [-1,1]){
    const x=(w/2-.056)*k
    g.box(x,1.79,-depth/2,.112,3.612,depth,paint,Mat.Plaster)
    b.access.fence(g.at(x,0,0),g.at(x,0,-depth),.061)
    g.box(x,1.203,.03,.217,2.439,.266,white)
    g.box(x,.764,.031,.224,1.532,.272,stone,Mat.Marble)
    b.wall(g,x,.044,.22,.25)
  }
  g.box(0,1.59,-depth+.095,w,3.267,.186,paint,Mat.Plaster)
  b.wall(g,0,-depth+.095,w,.194)
  g.box(0,3.201,-depth/2,w,.176,depth,white,Mat.Cladding)
  g.box(0,3.429,-depth/2,w,.296,depth,metal,Mat.Metal)
  g.box(0,3.361,1.563,w,.287,3.309,white,Mat.Cladding)
  g.box(0,3.522,canopy-front,w,.653,.319,0xdcd5c5,Mat.Plaster)
  g.box(0,3.853,canopy-front,w,.06,.369,metal)
  g.box(0,2.817,-.007,w,.814,.279,trim)
  for(const side of [-1,1]){
    g.upright(side*w*.288,3.197,1.404,.038,.106,iron,11)
    g.upright(side*w*.288,3.185,1.404,.025,.079,white,11,.076,Mat.Lamp)
    for(let i=0;i<6;i++){
      const t=-.965-i*1.929
      g.box(side*w*.286,3.087,t,.22,.075,1.095,metal)
      g.box(side*w*.286,3.046,t,.179,.041,1.031,white,Mat.Lamp)
    }
  }
  if(name)letters(g,name,-w*.5+.289,2.037,.168,.491,.136,.016,stone,0,.11,.369)
  // Solar panels over the retail strip, separated along the roof pitch.
  const nx=Math.floor((w-.16)/1.043)
  for(let i=0;i<nx;i++)for(let j=0;j<5;j++){
    const x=(i+.5-nx/2)*1.043,t=-1.353-2.293*j
    g.box(x,3.714,t,1.023,.282,2.198,iron,Mat.Aluminium)
    g.box(x,3.873,t,.987,.041,2.117,0x283643,Mat.Solar)
  }
  // Shared pavement follows the street longitudinally. Blend at the kerb.
  const end=6.249,span=1.261
  const q=(u:number,t:number)=>{
    const p=florencaPoint(u,t),h=grade(u)
    p[1]=t<=end-span?h:h+(b.w.terrain.y(p[0],p[2])+.148-h)*(1+(t-end)/span)
    return p
  }
  const steps=Math.ceil(w/.658)
  for(let i=0;i<steps;i++){
    const u=a+i*w/steps,v=u+w/steps
    for(const [t,z] of [[front,end-span],[end-span,end]]){
      b.deck(q(u,t),q(v,t),q(v,z),q(u,z),0xc5bda9,Mat.Mosaic,v-u,z-t,u,t)
      if(i===0||i===steps-1){
        const x=i===0?a:d
        const lower=(k:number)=>{const p=q(x,k);p[1]-=.552;return p}
        if(x<19||x>47)b.quad(q(x,t),q(x,z),lower(z),lower(t),metal,Mat.Slab)
      }
    }
  }
  return g
}

export function brasilCacau(b:Site){
  cacau(b,room(b,18.734,23.597,'2525',0xb39777,0xac794c,Mat.Veneer,0x493333))
}

export function lagoaColchoes(b:Site){
  beds(b,room(b,23.597,30.036,'',white,0xd4cdbf,Mat.FloorTile,white))
}

export function boticarioNilo(b:Site){
  botica(b,room(b,30.036,34.267,'2503',0xddd2bf,0xe8dec3,Mat.FloorTile,white))
}

export function raphas(b:Site){
  clothes(b,room(b,34.267,42.811,'2501',0xdec8bb,0x9d7657,Mat.Veneer,white))
}

export function amigoECia(b:Site){
  pets(b,room(b,42.811,47.941,'',white,0xdcd4bf,Mat.FloorTile,0xb91e2c))
}
