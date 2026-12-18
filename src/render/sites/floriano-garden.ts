import { random } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { palm } from '../furniture.ts'
import { globe, relative } from './details.ts'
import { oval, shrub } from './garden.ts'
import { cover } from './plaza.ts'
import { atGround, tau, type Site } from './site.ts'
import type { Pair } from './masonry.ts'

const rim=0xe0ded0,iron=0x364541,deck=.16

/** Continuous precast seat, with the back rolled outwards. Setting bend
 * to zero reuses the same profile for the short benches by the palms. */
function seat(b:Site,f:Frame,lo:number,hi:number,bend=0){
  const section=[[.264,.428],[.264,.479],[.22,.507],[-.15,.46],[-.211,.482],
    [-.239,.529],[-.322,.901],[-.349,.927],[-.41,.918],[-.306,.473],[-.258,.391],[-.189,.369]]
  const at=(s:number,i:number):V=>f.at(s,section[i][1],section[i][0]+s*s*bend)
  const parts=bend?9:1
  for(let j=0;j<parts;j++){
    const a=lo+(hi-lo)*j/parts,d=lo+(hi-lo)*(j+1)/parts
    for(let i=0;i<section.length;i++){
      const k=(i+1)%section.length
      b.quad(at(a,i),at(d,i),at(d,k),at(a,k),i>=8?0xb5ac9b:rim,Mat.Stone,d-a,
        Math.hypot(section[k][0]-section[i][0],section[k][1]-section[i][1]),a)
    }
    b.access.fence(f.at(a,0,bend*a*a-.058),f.at(d,0,bend*d*d-.058),.339)
  }
  for(const x of [lo,hi]){
    for(const [a,d,c,e] of [[0,1,2,11],[11,2,3,10],[10,3,4,9],[9,4,5,8],[8,5,6,7]]){
      b.quad(at(x,a),at(x,d),at(x,c),at(x,e),0xc9bfac,Mat.Stone,.093,.377)
    }
    const s=x+.174*Math.sign((lo+hi)*.5-x),t=bend*s*s
    f.box(s,.19,t-.004,.172,.493,.377,0xbfb39e,Mat.Stone)
    f.box(s,.038,t-.024,.277,.159,.521,0x9b9589,Mat.Plaster)
  }
}

function bed(b:Site,f:Frame,path:Pair[]){
  const points=path.map(([s,t])=>atGround(f,b.w,s,t,deck))
  cover(b,points.flatMap(q=>[q.x,q.z]),deck+.036,0x84934a,Mat.Grass,false)
  for(let i=0;i<points.length;i++){
    const a=points[i],d=points[(i+1)%points.length]
    const dx=d.x-a.x,dz=d.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.846)
    const face=(k:number,t:number,h:number)=>{
      const l=Math.hypot(dx,dz)
      const x=a.x+dx*k/n+dz*t/l,z=a.z+dz*k/n-dx*t/l
      return [x,b.w.terrain.y(x,z)+deck+h,z] as V
    }
    for(let j=0;j<n;j++){
      for(const side of [-.058,.058]){
        b.quad(face(j,side,-.014),face(j+1,side,-.014),face(j+1,side,.112),face(j,side,.112),rim,Mat.Plaster)
      }
      b.quad(face(j,-.058,.112),face(j+1,-.058,.112),face(j+1,.058,.112),face(j,.058,.112),rim,Mat.Plaster)
    }
  }
}

function flowers(b:Site,f:Frame){
  f.box(0,.147,0,2.56,.437,4.066,0xb38964,Mat.Brick)
  f.box(0,.378,0,2.577,.061,4.082,0xe9c1a1,Mat.Stone)
  f.box(0,.412,0,2.274,.022,3.77,0x574233,Mat.Earth)
  b.solid(f,0,0,2.577,4.082)
  for(const k of [-1,1]){
    for(let j=-2;j<=2;j++)shrub(b,f.at(k*1.784,.05,.802*j),.318,.432,j+52*k,0x758f39)
    for(let j=-2;j<=2;j++)shrub(b,f.at(.698*j,.045,k*2.51),.294,.391,317+j-21*k,0x86a237)
  }
  const rng=random(5322)
  for(let i=0;i<77;i++){
    const s=(i%7-3)*.342,t=(Math.floor(i/7)-5)*.342
    const h=.507+.103*rng()
    oval(b,f.at(s,h,t),.221,.162,.193,tint(0x568340,.86+.31*rng()),Mat.Leaves,7,4,.392,5*i)
    const c=[0xdd7751,0xf7dabb,0xff9f49,0xcc544c][Math.floor(4*rng())]
    for(let j=0;j<3;j++)oval(b,f.at(s+rng()*.203-.113,h+.12+.062*rng(),t+.09*j-.082),.05,.037,.048,c,Mat.Plain,6,3,.419,i*17+j)
  }
}

export function gardens(b:Site,f:Frame){
  const base=(s:number,t:number,side=0)=>relative(atGround(f,b.w,s,t,deck),0,0,0,side)
  bed(b,f,[[8.2,3.73],[8.6,.7],[8.48,-1.42],[7.93,-3.58],[9.62,-4.12],[16.83,-4.64],
    [19.78,-4.32],[21.2,-3.64],[22.25,-2.44],[22.86,-.86],[22.59,.69],
    [21.84,1.71],[20.31,2.91],[18.28,3.83],[15.5,4.38]])
  bed(b,f,[[-7.467,2.713],[-15.27,2.51],[-18.77,2.302],[-20.49,1.71],[-21.66,.832],
    [-22.34,-.516],[-22.34,-1.944],[-21.623,-3.142],[-20.19,-3.876],[-17.82,-4.38],
    [-14.63,-4.686],[-8.1,-4.47],[-7.104,-3.538],[-7.31,-1.336],[-7.12,.663]])
  for(const [s,t,seed] of [[-20.37,-1.38,64],[19.88,-.01,155]]){
    const p=base(s,t)
    for(let i=0;i<3;i++){
      const a=tau*i/3+.37
      palm(b,...p.at(.426*Math.cos(a),.031,.426*Math.sin(a)),[6.663,5.392,4.127][i],seed+i*11)
    }
    b.post(p.at(0,0),.589)
  }
  flowers(b,base(14.12,.41))
  for(let i=0;i<16;i++){
    const a=i*.278+.31,s=-14.69+Math.cos(a)*2.31,t=-.963+Math.sin(a)*1.83
    shrub(b,base(s,t).at(0,.038),.418,.69,i*34+12,0x839b38)
  }
  for(const [s,t,side] of [[10.37,3.46,0],[11.45,-3.62,2],[-12.29,-4.01,2],[-17.59,1.89,0],[-21.55,.14,-1]]){
    seat(b,base(s,t,side),-.974,.974)
  }
  for(const side of [1,-1]){
    const g=base(7.288*side,-.394,-side)
    for(let i=-1;i<=1;i++)seat(b,g,2.067*i-.996,2.067*i+.996,.082)
  }
  for(const [s,t] of [[8.94,3.865],[-8.52,-4.04],[17.93,-2.74],[-17.64,-3.8]]){
    const p=base(s,t)
    p.upright(0,0,0,3.22,.056,iron,9,.038)
    p.upright(0,-.11,0,.51,.132,0xc7bfad,8,.094,Mat.Plaster)
    p.upright(0,3.113,0,.126,.083,iron,10,.19)
    globe(p,0,3.398,0,.173)
    b.post(p.at(0,0),.132)
  }
  for(const [s,t,side] of [[7.903,3.433,0],[-6.879,-3.618,2]]){
    const p=base(s,t,side)
    p.upright(0,-.068,0,1.26,.045,iron)
    p.box(0,.747,.207,.367,.483,.295,0xe9ae26,Mat.Plaster)
    p.box(0,.978,.207,.401,.059,.341,iron)
    p.box(0,1.154,.207,.438,.058,.417,iron)
    p.box(0,.752,.362,.137,.167,.021,0xfff6dd)
    b.post(p.at(0,0,.164),.248)
  }
}
