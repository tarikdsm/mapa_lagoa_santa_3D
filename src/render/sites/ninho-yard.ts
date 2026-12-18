import { random } from '../../world/geo.ts'
import { Frame, Mat, tint } from '../batch.ts'
import { palm } from '../furniture.ts'
import { relative } from './details.ts'
import { foliageCluster } from './garden.ts'
import { guard } from './ninho-stands.ts'
import { cover } from './plaza.ts'
import { atGround, type Site, tau } from './site.ts'
import { railStair } from './tower.ts'
import { marker } from './wayfinding.ts'

const silver=0xa6aaab,pale=0xd6d3ca,red=0xad3036
const east=-39.2*Math.PI/180

export function sideEntry(u:number,v:number):[number,number]{
  return [(39.542-v)*Math.cos(east)-u*Math.sin(east),(39.542-v)*Math.sin(east)+u*Math.cos(east)]
}

function sideStair(b:Site,f:Frame){
  const [x,t]=sideEntry(0,0)
  const foot=relative(f,x,-2.531,t,-1-east*2/Math.PI)
  railStair(b,foot,2.478,15,2.531,4.682,pale)
  const point=(u:number,d:number)=>atGround(f,b.w,...sideEntry(u,d),.143).at(0,0)
  b.deck(point(-1.223,-1.628),point(1.223,-1.628),foot.at(1.223,0),foot.at(-1.223,0),pale)
  b.slab(foot,0,2.535,5.603,2.478,1.857,3.22,pale,Mat.Slab)
  for(const s of [-1.17,1.17])guard(b,foot.at(s,2.532,4.682),foot.at(s,2.532,6.144))
}

function perimeter(b:Site,f:Frame){
  const at=(a:number,r:number)=>atGround(f,b.w,r*Math.cos(a),r*Math.sin(a))
  const xy=(a:number,r:number)=>{
    const [x,,z]=f.at(r*Math.cos(a),0,r*Math.sin(a))
    return [x,z]
  }
  const count=120,ring:number[]=[]
  for(let i=0;i<count;i++){
    const a=i*tau/count,d=(i+1)*tau/count
    ring.push(...xy(a,37.835))
    cover(b,[...xy(a,37.833),...xy(d,37.833),...xy(d,40.892),...xy(a,40.892)],.068,0xc1b7a4,Mat.Slab,false)
    const g=at(a,37.596),n=at(d,37.596)
    const heading=(a+d)*90/Math.PI
    if(Math.abs(heading-225.9)<4.187||Math.abs(heading-320.8)<3.128||Math.abs(heading-184)<2.9)continue
    g.upright(0,-.121,0,2.1,.048,pale,6)
    b.rod(g.at(0,1.967),at(a,37.881).at(0,2.261),.041,pale,6)
    for(const h of [.161,1.924])b.rod(g.at(0,h),n.at(0,h),.022,silver,5)
    b.quad(g.at(0,.105),n.at(0,.105),n.at(0,1.939),g.at(0,1.939),0x63756c,Mat.Net,1.96,1.834)
    b.access.fence(g.at(0,0),n.at(0,0),.044)
  }
  cover(b,ring,.023,0x828545,Mat.Grass,false)
  // Narrow path from the other side of the block.
  b.paving(f,-33.472,-2.983,10.288,1.893,.11,0xbfb9ab,Mat.Slab)
}

function saplings(b:Site,f:Frame){
  const cells=[
    [-3.992,.103],[-.951,-2.434],[2.104,-5.643],[4.929,-8.449],
    [-7.496,-3.598],[-4.563,-6.269],[-1.535,-9.236],[1.385,-11.787],
    [-10.92,-6.921],[-8.08,-9.848],[-5.066,-12.695],[-2.119,-15.487]
  ]
  const rng=random(2521)
  for(const [i,[s,t]] of cells.entries()){
    const g=relative(f,s,0,t,.49),h=2.584+.932*rng()
    g.box(0,.028,0,1.027,.073,1.027,0x805e3d,Mat.Earth)
    for(let j=0;j<4;j++)relative(g,0,0,0,j).box(0,.054,.524,1.064,.097,.079,silver)
    g.upright(0,.058,0,h*.852,.077,0x816045,7,.027,Mat.Bark)
    g.upright(.172,.043,0,1.617,.036,0x957e56,5)
    b.rod(g.at(.169,1.468),g.at(0,1.506),.021,0x595244,5)
    b.post(g.at(0,0),.163)
    for(let j=0;j<3;j++){
      const a=2.09*j+.8*rng(),p=g.at(.37*Math.cos(a),h*(.84+.056*j),.37*Math.sin(a))
      b.rod(g.at(0,1.593),p,.043,0x76553e,5,.014,Mat.Bark)
      foliageCluster(b,p,.679+.191*rng(),.756,i*17+j+51,
        tint(i%3===0?0xe6ad78:0xb4d779,1.01+.271*rng()),i%3)
    }
  }
  for(const [i,[s,t,h]] of [[32.864,9.632,5.35],[25.527,-25.447,4.17],[-31.397,-12.581,3.967]].entries()){
    const g=atGround(f,b.w,s,t)
    palm(b,g.x,g.y,g.z,h,i+86,false)
    b.post(g.at(0,0),.159)
  }
}

function floodlights(b:Site,f:Frame){
  for(const [s,t,side] of [[-22.986,26.72,2],[-10.986,26.72,2],[0,26.72,2],[11.18,26.72,2],[22.92,26.72,2],
    [-33.217,18.158,1],[-20.46,3.463,.18],[29.97,8.147,-1],[27.883,-13.392,-1],
    [23.601,-22.306,-.451],[3.52,-26.69,.14],[8.09,-11.86,1],[-4.712,1.672,.12]]){
    const g=relative(atGround(f,b.w,s,t),0,0,0,side)
    const h=f.y+10.723-g.y
    g.upright(0,-.095,0,h,.119,silver,9,.057)
    g.box(0,h-.147,0,1.514,.066,.075,0x585a5e)
    for(const j of [-1,1]){
      const u=.504*j
      g.box(u,h-.114,.112,.536,.197,.315,0x494c4c)
      g.box(u,h-.222,.205,.49,.031,.352,0xfffaef,Mat.Lamp)
      g.box(u,h-.167,.281,.489,.107,.057,0xfffaef,Mat.Lamp)
    }
    b.post(g.at(0,0),.116)
  }
}

export function yard(b:Site,f:Frame){
  perimeter(b,f)
  saplings(b,f)
  sideStair(b,f)
  floodlights(b,f)
  marker(b,relative(f,-.451,0,1.05,2),'PISTA','STREET','NINHO')
  marker(b,relative(f,11.56,0,-6.074,-1),'PISTA','BOWL','NINHO')
  marker(b,relative(f,22.577,1.548,19.519,-.43),'QUARTER','PIPE','NINHO')
  // Low bench running diagonally past the deep end.
  const seat=relative(f,8.621,0,-11.296,-.5)
  b.slab(seat,0,.489,0,6.221,1.009,.492,0xbbbab1,Mat.Plaster)
  seat.box(0,.49,.472,6.235,.029,.064,red)
  b.wall(seat,0,0,6.229,1.009)
}
