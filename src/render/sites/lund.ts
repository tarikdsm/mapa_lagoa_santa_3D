import { mix, rad } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { bench, bin, iron, lightPole } from '../furniture.ts'
import { amphitheatre, fanAngle, fanRadius, stageFrame } from './anfiteatro.ts'
import { type Pair } from './masonry.ts'
import { Site } from './site.ts'
import { cover, limestone, platform } from './plaza.ts'
import { monument } from './monument.ts'
import { shrub } from './garden.ts'

const top=22.2
export const platCenter={x:-269.28,z:-1598.9}
const dx=Math.sqrt(1-.07099**2),dz=-.07099
const rim=0xb8ac98
const lerp=(a:Pair,b:Pair,t:number):Pair=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]

/** Local coordinate convention for site plan CP 004/2020. Clockwise, positive
 * offset to the south of the north curb. Local Y is relative to the 760.20 m deck. */
export function pracaFrame(b:Site){
  return new Frame(b,platCenter.x,top,platCenter.z,dx,dz)
}
function auditorium(f:Frame,a:number):Pair {
  const g=stageFrame(f.b as Site)
  const [x,,z]=g.at(fanRadius*Math.sin(a),2.75,fanRadius*Math.cos(a))
  return [(x-f.x)*dx+(z-f.z)*dz,(x-f.x)*dz-(z-f.z)*dx]
}

type Endpoints=(progress:number)=>[Pair,Pair]
function stairs(b:Site,f:Frame,line:Endpoints,n:number,stop?:number){
  const [a,d]=line(1)
  const span=Math.hypot(a[0]-d[0],a[1]-d[1])
  const sections=Math.max(1,Math.ceil(span/1.87))
  function y(k:number){
    if(stop!==undefined)return stop-top
    const [u,v]=lerp(a,d,k)
    const [x,,z]=f.at(u,0,v)
    return b.w.terrain.y(x,z)-top+.188
  }
  const pos=(t:number,u:number,h:number)=>{
    const ends=line(t),p=lerp(...ends,u)
    return f.at(p[0],y(u)*h,p[1])
  }
  for(let i=0;i<n;i++)for(let j=0;j<sections;j++){
    const t=i/n,k=(i+1)/n,u=j/sections,v=(j+1)/sections
    const p=pos(t,u,t),q=pos(t,v,t),r=pos(k,v,t),s=pos(k,u,t)
    b.deck(p,q,r,s,tint(limestone,.985+.022*(i%2)),Mat.Stone)
    b.quad(r,s,pos(k,u,k),pos(k,v,k),rim,Mat.Stone,span/sections,Math.abs(y(u)/n))
    if(j===0||j===sections-1){
      const side=j===0?0:1,a0=pos(t,side,t),a1=pos(k,side,t)
      b.quad(a0,a1,[a1[0],17.5,a1[2]],[a0[0],17.5,a0[2]],rim,Mat.Plaster,.314,3.5)
    }
  }
}

function terraces(b:Site,f:Frame) {
  const area=b.w.zones.find(z=>z.name==='Praça Doutor Lund')
  // Stop below the 16 cm OSM sidewalk where it overlaps the plaza perimeter.
  if(area)cover(b,area.xy,.137,0xc3bba7,Mat.Stone)
  const start:Pair=[-15.31,14.79],east:Pair=[30.18,14.79],corner:Pair=[30.18,6.57],end:Pair=[19.34,-1.62]
  const split=32.5*rad
  const arc:Pair[]=[]
  for(let i=0;i<=58;i++)arc.push(auditorium(f,mix(split,-fanAngle,i/58)))
  const left=arc.at(-1)!
  platform(b,f,[[-29.37,11.2],start,east,corner,[30.75,5.84],end,...arc,[-25.4,-10.4],[-28.51,-2.61]],
    0,4.07,limestone,Mat.Stone)
  // East and south stairs. Shared edges meet the circular bleachers.
  stairs(b,f,t=>[auditorium(f,mix(split,fanAngle,t)),[end[0]+3.27*t,end[1]-4.63*t]],17,19.13)
  stairs(b,f,t=>[[east[0]+5.55*t,east[1]+2.645*t],[corner[0]+5.55*t,corner[1]-1.98*t]],17)
  stairs(b,f,t=>[[corner[0]+5.55*t,corner[1]-1.98*t],[30.75+4.19*t,5.84-4.26*t]],17)
  // The north sidewalk changes from above to below the level of the square.
  stairs(b,f,t=>[[start[0]-.642*t,start[1]+2.19*t],[1.44,14.79+2.19*t]],7)
  stairs(b,f,t=>[[1.44,14.79+2.19*t],[east[0]+5.55*t,east[1]+2.645*t]],12)
  stairs(b,f,t=>[[left[0]-.56*t,left[1]-1.43*t],[-25.4-1.62*t,-10.4-.177*t]],5)
  // Lower cascade beside the terrace. Leave the adjacent steps open.
  const g=new Frame(b,-242.14,19.18,-1600.03,-.765,.644)
  b.slab(g,0,.065,.013,8.62,2.44,.623,0xbfb49d,Mat.Stone)
  g.box(0,.081,.012,8.28,.052,2.188,0x335a82,Mat.Fountain)
  g.box(0,1.501,-1.017,8.625,3.159,.46,0xb9ac99,Mat.Stone)
  g.box(0,3.079,-1.224,8.711,.13,1.206,0xc5beaf,Mat.Stone)
  g.panel(.0,1.541,-.775,7.629,2.781,0x5286ae,Mat.Fountain)
  for(let i=0;i<70;i++){
    const x=(i-35)*.106
    b.rod(g.at(x,2.969,-.71),g.at(x,.134,-.49),.011+(i%3)*.004,0x99becb,4,.019,Mat.Fountain)
  }
  b.wall(g,0,-.23,8.625,1.57)
  b.wall(g,0,1.124,8.63,.212)
}

function plantBeds(b:Site,f:Frame){
  function garden(s:number,t:number,l:number,d:number,n:number) {
    b.slab(f,s,.044,t,l,d,.121,0x6a863b,Mat.Grass)
    for(const i of [-1,1]){
      f.box(s,.211,t+i*d*.5,l+.3,.431,.26,0xb99577,Mat.Stone)
      f.box(s,.46,t+i*d*.5,l+.392,.074,.432,0xa26a48,Mat.Wood)
      f.box(s+i*l*.5,.213,t,.285,.426,d-.212,0xaf9177,Mat.Stone)
      f.box(s+i*l*.5,.462,t,.392,.071,d-.421,0xa26a48,Mat.Wood)
      b.wall(f,s,t+i*d*.5,l+.25,.28)
      b.access.fence(f.at(s+i*l*.5,0,t-d*.5),f.at(s+i*l*.5,0,t+d*.5),.15)
    }
    for(let i=0;i<3;i++)shrub(b,f.at(s+(i-1)*.315*l,.049,t),.62,.517+(i%2)*.137,n*113+i,0x637830)
  }
  for(const [i,[s,v]] of [[-15.8,-4.89],[15.783,.81],[11.32,13]].entries())garden(s,v,4.98,2.19,i+1)
  garden(-7.24,8.32,2.55,4.904,5);garden(16.873,8.531,2.57,4.93,6)
  for(const [x,z,a] of [[-6.5,5.36,0],[-8.7,7.64,-90],[14.613,8.31,90],[20.43,9.2,-90],[22.5,4.1,-50]]){
    const [u,y,v]=f.at(x,0,z)
    bench(new Frame(b,u,y,v,Math.cos(a*rad),Math.sin(a*rad)))
  }
  for(const [s,t] of [[-10.5,3.08],[-17.9,11.88],[6.34,5.39],[6.4,-4.8],[27.764,11.78],[17.32,2.73],[-23.88,-5.63]]){
    const g=new Frame(b,...f.at(s,0,t),dx,dz)
    lightPole(g,5.06,true)
    b.post(g.at(0,0),.134)
    if(t>1)bin(new Frame(b,...f.at(s+.88,0,t),dx,dz))
  }
}

function dryFountain(b:Site,f:Frame){
  f.box(0,.015,0,7.5,.026,7.5,0xe7e1d7,Mat.Stone)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=(i-1.5)*1.707,t=(j-1.5)*1.707
    f.upright(x,.025,t,.029,.093,iron,12)
    f.upright(x,.055,t,.011,.071,0xefe7bd,12,.068,Mat.Lamp)
    f.upright(x,.066,t,.013,.024,0x453b32,9)
  }
  for(const i of [-1,1]){
    f.box(0,.037,3.54*i,7.08,.022,.071,iron,Mat.Grate)
    f.box(3.54*i,.037,0,.071,.022,7.08,iron,Mat.Grate)
  }
}

export function lund(b:Site){
  const f=pracaFrame(b)
  terraces(b,f)
  amphitheatre(b)
  monument(b)
  plantBeds(b,f)
  dryFountain(b,f)
}
