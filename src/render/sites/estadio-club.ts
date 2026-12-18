import { Frame, Mat } from '../batch.ts'
import { relative, sash } from './details.ts'
import { letters } from './letters.ts'
import { turf } from './football.ts'
import type { Site } from './site.ts'

const cream=0xe6e1d3,white=0xf0eee6,coal=0x2c3031,ochre=0xdcb24e,iron=0x676b69

/** Four continuous concrete terraces. Two aisles divide each rise into a
 * pair of 17 cm steps and leave an uninterrupted walk along the back. */
export function stands(b:Site,f:Frame){
  const row=(a:number,d:number,stairs:boolean)=>{
    const t=(a+d)/2
    for(let i=0;i<8;i+=stairs?1:2){
      const n=i+(stairs?1:2),x0=32.4+i*.402,x1=n===8?35.85:32.4+n*.402
      const h=36.396+.17*n
      b.slab(f,(x0+x1)/2,h,t,x1-x0,d-a,h-35.11,stairs?0xb9b6ab:cream,Mat.Plaster)
      f.box(x0-.008,h-.031,t,.028,.059,d-a,stairs?ochre:white)
      if(!stairs){
        const count=Math.ceil((d-a)/4.35)
        for(let j=1;j<count;j++){
          f.box((x0+x1)/2,h+.004,a+(d-a)*j/count,x1-x0,.011,.016,0x8e8d83)
        }
      }
    }
  }
  row(-19.4,-8.3,false);row(-8.3,-5.7,true);row(-5.7,26.7,false)
  row(26.7,29.3,true);row(29.3,50.72,false)
  for(const t of [-19.4,-8.3,-5.7,26.7,29.3,50.72]){
    const a=f.at(32.405,37.472,t),d=f.at(34.824,38.504,t)
    b.rod(a,d,.035,iron)
    for(const k of [0,.5,1])f.upright(32.405+2.419*k,36.42+1.032*k,t,1.053,.031,iron)
    b.access.fence(a,d,.033)
    if(t===-19.4||t===50.72)b.access.fence(d,f.at(35.85,0,t),.047)
  }
  const a=f.at(35.79,38.729,-19.4),d=f.at(35.79,38.729,50.72)
  b.rod(a,d,.041,iron)
  b.access.fence(a,d,.04)
  for(let j=0;j<=30;j++)f.upright(35.79,37.716,-19.4+j*70.12/30,1.02,.039,iron)
}

function service(f:Frame,w:number,h:number){
  f.box(0,h*.5-.53,-w/2,32.69,h+1.06,w,cream,Mat.Plaster)
  f.box(0,h,.906-w/2,33.045,.237,w+2.31,0xa6a59c,Mat.Slab)
  for(const k of [-1,1])f.box(0,h+.19,.906-w/2+k*(w/2+1.09),32.72,.28,.13,cream)
  f.box(0,.287,.013,32.69,.693,.049,0x72736f)
  for(let i=-4;i<=4;i++){
    const s=i*3.54
    if(i%3===0){
      f.box(s,1.077,.021,1.386,2.222,.162,coal)
      f.panel(s,1.08,.117,1.214,2.084,iron,Mat.Garage)
      f.box(s+.39,.96,.168,.22,.04,.088,ochre)
    }else sash(f,s,1.975,.027,2.012,.608,white,coal,4,2)
    f.box(s,2.926,.126,.52,.093,.193,iron)
    f.box(s,2.876,.177,.419,.075,.116,0xfbe7c3,Mat.Lamp)
  }
  for(const s of [-13.85,6.69]){
    f.box(s,h+.373,-2,1.84,.55,1.92,0x757472)
    f.upright(s,h+.562,-2,1.086,.667,0x3e5362,12,.817,Mat.WaterTank)
    f.upright(s,h+1.648,-2,.129,.849,0x405364,12,.797)
  }
}

/** Shallow corrugated roofs over the two volumes beside the sand pitch. */
function pavilion(b:Site,f:Frame,width:number,depth:number,h:number,paint:number){
  f.box(0,h*.5-.64,0,width,h+1.28,depth,cream,Mat.Plaster)
  b.solid(f,0,0,width,depth)
  const w=width/2,d=depth/2
  for(const k of [-1,1]){
    const g=relative(f,0,0,k*d,k===1?0:2)
    g.box(0,.336,.02,width,.813,.068,0x76756f)
    g.box(0,h-.309,.067,width+.026,.518,.137,coal)
    g.box(0,h-.645,.037,width,.072,.094,ochre)
    const n=Math.round(width/3.78)
    for(let i=0;i<n;i++){
      const u=width*((i+.5)/n-.5)
      if(i===0){
        g.box(u,1.356,.041,width/n-.59,2.716,.13,coal)
        g.panel(u,1.295,.124,width/n-.762,2.61,iron,Mat.Garage)
      }else sash(g,u,2.161,.04,width/n-.962,1.353,cream,iron,4,3)
      g.box(u-width/(2*n)+.112,h/2,.071,.21,h,.162,white,Mat.Plaster)
    }
    g.box(0,h+.017,.285,width+.28,.188,.803,0x95958c,Mat.Metal)
    b.quad(f.at(-w-.129,h+.104,k*(d+.69)),f.at(w+.129,h+.104,k*(d+.69)),
      f.at(w+.129,h+.903),f.at(-w-.129,h+.903),paint,Mat.Metal,width,d+.69)
    b.triangle(f.at(k*w,h,-d),f.at(k*w,h,d),f.at(k*w,h+.9),cream,Mat.Plaster)
    const side=relative(f,k*w,0,0,k)
    side.box(0,h-.409,.028,depth,.321,.064,ochre)
    for(const u of [-2.551,0,2.551])sash(side,u,2.8,.036,1.503,.793,white,coal,3,2)
  }
  f.box(0,h+.938,0,width+.26,.102,.213,0xafaeaa)
}

function shelter(b:Site,f:Frame){
  f.box(0,.253,0,6.587,.502,1.411,0xb6b5aa,Mat.Plaster)
  f.box(0,1.23,-.635,6.701,2.526,.144,cream,Mat.Plaster)
  f.box(0,2.472,.22,6.973,.127,1.92,0x7c8180,Mat.Metal)
  f.box(0,2.338,1.144,6.997,.196,.119,coal)
  f.box(0,2.214,1.149,6.997,.052,.118,ochre)
  for(const s of [-3.28,3.28])f.upright(s,0,.969,2.44,.067,iron)
  for(let i=0;i<10;i++){
    const s=(i-4.5)*.62,c=i%2===0?ochre:coal
    f.box(s,.526,.061,.556,.126,.519,c)
    f.box(s,.84,-.245,.556,.657,.084,c)
  }
  b.solid(f,0,.186,6.73,1.808)
}

export function club(b:Site,f:Frame){
  // The lower wing stops short of the new court fence, leaving the entrance
  // of the internal drive outside the walls of the changing rooms.
  service(relative(f,39.51,35.924,-3,1),3.43,4.305)
  b.solid(f,37.795,-3,3.43,32.69)
  b.paving(f,40.205,-12.16,1.153,13.28,.081,0xbdb8a8,Mat.Slab,1)
  b.paving(f,41.33,-8.11,1.094,3.24,.081,0xbdb8a8,Mat.Slab,.95)
  const face=relative(f,36.08,35.924,-3,-1)
  face.box(0,3.658,.08,32.756,.92,.177,coal)
  face.box(0,3.134,.061,32.734,.124,.151,ochre)
  letters(face,'LAGOA SANTA ESPORTE CLUBE',0,3.678,.186,19.882,.687,.028,cream)
  for(const s of [-13.453,13.453])letters(face,'1918',s,3.66,.186,2.638,.56,.023,ochre)
  for(let i=-4;i<=4;i++){
    const s=i*3.722
    face.box(s,4.209,1.86,.084,.324,.084,iron)
    face.box(s,4.404,1.86,.128,.172,3.665,iron)
    face.b.rod(face.at(s,3.945,.13),face.at(s,4.343,3.665),.045,iron)
  }
  face.box(0,4.546,1.943,33.036,.139,3.969,white,Mat.Metal)
  face.box(0,4.515,3.94,33.163,.213,.145,cream)
  pavilion(b,relative(f,39.275,36.01,56.57),12.05,9.18,4.64,0xbac1c0)
  pavilion(b,relative(f,53.445,35.598,56.15),16.24,9.88,4.87,0xd0ccbf)
  for(const s of [-22.53,19.37])shelter(b,relative(f,s,turf(s,54)-.328,57.84,2))
}
