import { triangles } from '../../world/shell.ts'
import plan from '../../world/terminal-plan.json' with {type:'json'}
import { Frame, Mat, type V } from '../batch.ts'
import { car, palm, paint, strip } from '../furniture.ts'
import { relative } from './details.ts'
import type { Pair } from './masonry.ts'
import { atGround, tau, type Site } from './site.ts'

const concrete=0xada99b
// Rounded platform, opposite curb and turning circle. Shop plan of CP 003/2010,
// fitted to sheet 7829/615. Bearings in the local frame of the two bus lanes.
const platform=plan.platform as Pair[]

function paving(b:Site,f:Frame){
  // The parked bus and raised deck replace the underlying asphalt patch.
  // Leave the parking surface at lane grade below the wheels.
  const [x,z,r,d]=plan.parking
  b.deck(f.at(x,-.20,z-.033),f.at(r+.033,-.20,z-.033),f.at(r+.033,-.20,d+.033),
    f.at(x,-.20,d+.033),0x585758,Mat.Asphalt)
  const pt=(i:number,h=0)=>f.at(platform[i][0],h,platform[i][1])
  for(const [i,j,k] of triangles(platform.flat())){
    // One metre joints over a light polished aggregate.
    const uv=[...platform[i],...platform[j],...platform[k]].map(a=>a*.5)
    b.tread(pt(i),pt(j),pt(k),0xc6c4bc,Mat.Stone,uv)
  }
  for(let i=0,j=platform.length-1;i<platform.length;j=i++){
    const p=pt(j),q=pt(i),l=Math.hypot(q[0]-p[0],q[2]-p[2])
    b.quad(pt(j,-.475),pt(i,-.475),q,p,0xece9db,Mat.Plaster,l,.475)
    // Toe of the white curb reaches the asphalt after cm rounding.
    b.box((p[0]+q[0])/2,f.y-.241,(p[2]+q[2])/2,l+.046,.098,.113,0x9b9990,
      Mat.Plaster,(q[0]-p[0])/l,(q[2]-p[2])/l)
    b.box((p[0]+q[0])/2,f.y-.049,(p[2]+q[2])/2,l+.032,.11,.146,0xe8e5d9,
      Mat.Plaster,(q[0]-p[0])/l,(q[2]-p[2])/l)
  }
  // Painted platform edge, with a break at each crosswalk.
  for(const [s,t,d] of [[9.985,-10.54,22.74],[9.985,5.54,2.82],[-5.15,-2.4,28.84]])
    f.box(s,.004,t,.114,.009,d,0xe5ba53)
}

/** The little flat concrete shelters have perforated bench supports. */
function shelter(b:Site,f:Frame){
  const cement=0xbab29f
  f.box(0,2.94,0,4.67,.176,2.2,cement,Mat.Slab)
  f.box(0,2.823,0,4.51,.067,2.06,0xd2ccba)
  f.box(0,1.306,-.394,.486,3.01,.443,concrete,Mat.Plaster)
  f.box(0,1.71,-.155,.352,.734,.044,0x336673)
  for(let j=0;j<6;j++)f.box(0,1.953-j*.072,-.127,.308,.02,.016,paint)
  f.box(0,.456,.181,3.77,.091,.522,cement,Mat.Plaster)
  b.wall(f,0,.16,3.72,.524);b.wall(f,0,-.394,.48,.448)
  for(const x of [-1.59,-.451,.451,1.59]){
    const ring=(u:number,i:number,r:number)=>{
      const a=tau*(i+.5)/16,dy=Math.sin(a),dz=Math.cos(a)
      const span=r||Math.min(.315/Math.abs(dz),.301/Math.abs(dy))
      return f.at(x+u,.14+span*dy,.189+span*dz)
    }
    for(let i=0;i<16;i++){
      const edge=(u:number,r:number)=>ring(u,i,r),next=(u:number,r:number)=>ring(u,i+1,r)
      for(const d of [-.043,.043])b.quad(edge(d,.141),edge(d,0),next(d,0),next(d,.141),cement)
      for(const r of [0,.141])b.quad(edge(-.043,r),next(-.043,r),next(.043,r),edge(.043,r),0x9f9989)
    }
  }
}

export function forecourt(b:Site,f:Frame){
  paving(b,f)
  const mark=(s:number,t:number,width:number,length:number,turn=0,c=paint)=>{
    const q=relative(f,s,0,t,turn)
    strip(b,b.w,q.x,q.z,q.dx,q.dz,width,length,c,.066)
  }
  for(let j=0;j<9;j++)mark(-5.97-j*.635,14.11,.347,3.17,.043)
  for(let j=0;j<9;j++)mark(10.68+j*.704,2.72,.369,2.97)
  for(let j=0;j<19;j++)mark(21.73+j*.823,2.71-j*.046,.431,3.14,.037)
  for(let j=0;j<11;j++)mark(25-j*.712,36.98+j*.53,.425,3.27,-.526)
  for(const [s,t,w,turn] of [[-8.55,16.56,5.96,.018],[13.64,4.95,6.26,0],[28.64,5.02,14.93,.048],[25,-9.63,.113,.011]])
    mark(s,t,w,w<1?26.58:.354,turn)
  for(const [s,t] of [[31.82,-7.92],[13.92,-18.88]]){
    mark(s,t,.117,3.45)
    for(const i of [-1,1])mark(s+i*.202,t-1.54,.157,1.267,i*.241)
  }
  for(let j=0;j<7;j++)mark(19.21,-25.54-j*1.1,2.79,.29,-.401)
  for(let j=0;j<6;j++)mark(24.01+j*.899,13.12+j*.74,3.21,.39,-.046)
  for(let i=0;i<5;i++)mark(-18.814,6.3-2.63*i,4.953,.097)
  for(const [i,c,seed] of [[0,0x3a4144,19],[1,0xf0efe9,16],[3,0xbcbfc4,24]]){
    const p=relative(f,-18.641,0,4.983-i*2.63,0)
    car(b,b.w,p.x,p.z,p.dx,p.dz,c,seed)
    b.solid(p,0,0,seed%3?4.39:3.77,1.674)
  }
  for(const [s,t] of [[19.11,-8.71],[19.36,-.82]]){
    const p=atGround(f,b.w,s,t,.16)
    shelter(b,relative(p,0,0,0,1))
  }
  const palms=[[-13.53,10.33,8.24],[-13.73,3.68,10.56],[-13.34,-4.03,7.35],
    [-13.61,-10.34,9.62],[-12.85,-16.87,8.66],[19.15,-21.65,10.1],
    [19.35,-5.17,8.61],[20.13,7.48,9.53],[38.35,-15.56,7.28]]
  for(const [j,[s,t,h]] of palms.entries()){
    const q=atGround(f,b.w,s,t,.162)
    const base:V=q.at(0,0)
    q.box(0,-.019,0,1.426,.074,1.523,0x957451,Mat.Earth)
    palm(b,...base,h,71+j*2)
    b.post(base,.255)
  }
}
