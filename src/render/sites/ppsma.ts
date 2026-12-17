import { Frame, Mat, type V } from '../batch.ts'
import { relative } from './details.ts'
import { palm } from '../furniture.ts'
import { cover } from './plaza.ts'
import { atGround } from './site.ts'
import { letters } from './letters.ts'
import { shrub } from './garden.ts'
import { airframe, sill } from './airframe.ts'
import type { Site } from './site.ts'

const axis=[-2503.1,1425.372,.87093590478734,-.491396631808] as const
const alu=0x969b98,shade=0x414844,fabric=0x31546a,pearl=0xded7bb,ivory=0xece8d9
export function jetPoint(s:number,t:number):V{
  const [x,z,u,v]=axis
  return [x+s*u+t*v,0,z+s*v-t*u]
}

// Virtual interpretation of the cabin. The real exhibit is a static aircraft.
function salon(b:Site,f:Frame){
  const g=relative(f,0,sill,0)
  b.slab(g,13.564,0,0,19.166,3.512,.111,0x56595b)
  b.slab(g,3.096,0,0,1.808,2.922,.116,0x555b5f)
  g.box(2.347,.541,0,.477,1.06,2.51,0x474849)
  g.box(2.651,1.128,0,.553,.087,2.599,0x303536)
  g.box(2.77,.852,0,.131,.467,2.38,0x24292b)
  b.wall(relative(g,2.708,0,0,1),0,0,2.976,.306)
  b.wall(relative(g,23.035,0,0,1),0,0,3.577,.174)
  g.box(23.107,.925,0,.156,2.12,2.631,0xb9b9aa)
  g.box(23.04,.93,0,.049,1.893,.693,0x545b58)
  g.box(23,1.579,0,.116,.141,.745,0xffefc8,Mat.Lamp)
  for(const k of [-1,1]){
    // Window-side lining, service panels and overhead luggage lockers.
    g.box(13.72,.291,k*1.765,18.391,.571,.073,0xb0b2ae)
    b.wall(g,14.095,k*1.64,18.267,.158)
    b.wall(g,3.136,k*1.374,1.569,.075)
    if(k===1)b.wall(g,4.471,1.626,1.144,.124)
    g.box(13.6,.013,k*.449,18.648,.017,.049,0xb09d72)
    for(let i=0;i<12;i++){
      const a=5.197+i*1.433
      const shape=[[.716,2.013],[1.082,1.933],[1.471,1.448],[.982,1.457],[.859,1.523],[.765,1.701]]
      const edge=(i:number,h:number)=>g.at(a+h,shape[i][1],k*shape[i][0])
      for(let j=0;j<6;j++){
        const n=(j+1)%6
        b.quad(edge(j,0),edge(n,0),edge(n,1.42),edge(j,1.42),j===2?0xbfb8aa:pearl)
        if(j>0&&j<5){
          for(const l of [0,1.42])b.triangle(edge(0,l),edge(j,l),edge(n,l),0xb3ad9b)
        }
      }
      g.box(a+.701,1.688,k*.768,.254,.043,.027,0x716d60)
      g.box(a+.68,1.449,k*1.116,1.007,.02,.082,ivory)
      g.box(a+.71,2.019,k*.479,1.391,.029,.116,ivory,Mat.Lamp)
    }
    g.box(13.83,2.113,k*.236,17.561,.104,.47,ivory)
    const p=g.at(2.868,.863,k*.574)
    for(let i=0;i<7;i++){
      const a=g.at(2.842,.779+(i%2)*.187,k*(.215+Math.floor(i/2)*.248))
      b.rod(a,[a[0]+.011,a[1],a[2]-.006],.086,0x0e1316,11,.085,Mat.Plain,true)
    }
    g.box(3.719,.481,k*.713,.699,.209,.633,0x595b54)
    g.box(3.997,.884,k*.713,.156,.947,.618,0x40484a)
    b.post(g.at(3.711,0,k*.72),.322)
    b.rod(g.at(3.143,.228,k*.662),p,.045,shade,7)
    // The six-abreast arrangement leaves a walkable central aisle. A cross
    // aisle at the wing and a second at the rear break up the long rows.
    for(let i=0;i<21;i++){
      if(i===10)continue
      const a=5.748+i*.773
      g.box(a,.326,k*1.095,.442,.184,1.136,0x383d3b)
      g.box(a+.142,.264,k*1.095,.079,.218,1.049,shade)
      for(let j=0;j<3;j++){
        const u=k*(.651+j*.438),c=(j+i)%5===0?0x446780:fabric
        g.box(a,.448,u,.441,.126,.397,c)
        g.box(a+.196,.82,u,.149,.687,.381,c)
        g.box(a+.215,1.176,u,.147,.212,.359,0x416478)
        b.rod(g.at(a+.211,1.274,u-.179),g.at(a+.211,1.274,u+.179),.068,0x416478,7,.068,Mat.Plain,true)
        g.box(a+.213,1.247,u,.172,.162,.264,0xd1d1ba)
        g.box(a+.263,.867,u,.021,.303,.33,0x51626a)
        g.box(a+.282,1.029,u,.031,.04,.087,alu)
        g.box(a-.017,.678,u-k*.208,.432,.054,.047,0x283741)
        g.box(a+.119,.528,u-k*.208,.045,.266,.046,0x404445)
      }
      b.wall(g,a,k*1.066,.459,1.212)
    }
  }
  g.box(4.455,2.034,0,.977,.044,1.341,ivory)
  g.box(4.291,2.001,0,.248,.026,.514,0xffebc7,Mat.Lamp)
  const plate=relative(g,4.788,0,0,-1)
  plate.box(0,1.998,0,.866,.213,.078,ivory)
  letters(plate,'PP-SMA',.009,1.991,.044,.676,.119,.012,0x294b61)
}

function stairs(b:Site,f:Frame) {
  const x=4.48,h=sill,n=14,a=-2.449,r=.279
  const h0=.004
  b.slab(f,x,h,-2.064,1.047,.819,.132,alu)
  for(let i=0;i<n;i++){
    const y=h-(i+1)*(h-h0)/(n+1)
    b.slab(f,x,y,a-(i+.5)*r,1.043,r+.006,.065,0x767b7a)
    f.box(x,y-.027,a-(i+1)*r,1.046,.052,.021,0xcab673)
  }
  for(const k of [-1,1]){
    const t=x+.522*k
    for(const off of [-.125,.476,.98]){
      b.rod(f.at(t,h+off,a),f.at(t,h0+off,a-n*r),off<0?.085:.022,alu,6)
      b.rod(f.at(t,h+off,-1.829),f.at(t,h+off,a),off<0?.063:.022,alu,6)
    }
    for(const i of [0,3,6,9,12,14]){
      f.upright(t,h+(h0-h)*i/n-.133,a-i*r,1.124,.019,alu,5)
    }
    b.access.fence(f.at(t,0,a-n*r),f.at(t,0,-1.847),.021)
  }
  // Curved panel of the opened forward door, just outboard of the cabin.
  const door=(s:number,i:number,offset=0)=>f.at(s,sill+1.06+2.03*Math.sin(i*.102-.521),-.151-2.028*Math.cos(i*.102-.521)-offset)
  for(let i=0;i<10;i++){
    for(const off of [0,.089])b.quad(door(2.819,i,off),door(3.929,i,off),door(3.929,i+1,off),door(2.819,i+1,off),ivory,Mat.Airskin,1.11,.206,0,.206*i)
    for(const s of [2.819,3.929])b.quad(door(s,i),door(s,i+1),door(s,i+1,.089),door(s,i,.089),shade)
  }
  for(const y of [2.998,4.417])b.rod(f.at(3.924,y,-1.531),f.at(3.757,y,-2.069),.041,ironBrown)
  f.box(3.374,3.751,-2.298,.348,.059,.081,shade)
}
const ironBrown=0x827970
function planeGarden(b:Site,f:Frame){
  const lawn:number[]=[]
  for(let j=0;j<40;j++){
    const a=j*Math.PI/20
    const pt=f.at(1.196+4.238*Math.cos(a),0,4.239*Math.sin(a))
    lawn.push(pt[0],pt[2])
  }
  cover(b,lawn,.109,0x8f9555,Mat.Grass)
  b.paving(f,11.858,.187,16.381,5.929,.106,0x798743,Mat.Grass,.617)
  for(const [s,t,h] of [[.074,5.1,4.27],[5.661,5.382,6.217],[23.573,-3.77,4.392]]){
    const p=atGround(f,b.w,s,t)
    palm(b,p.x,p.y,p.z,h,Math.round(h*97))
    b.post(p.at(0,0,0),.16)
  }
  // Exclude the undercarriage and the low leading edges from the walk.
  for(const k of [-1,1]){
    b.access.fence(f.at(11.743,0,1.86*k),f.at(14.66,0,7.31*k),.49)
    b.access.fence(f.at(16.104,0,1.861*k),f.at(16.456,0,6.44*k),.54)
    for(let i=0;i<10;i++){
      const a=6.007+i*1.673,t=k*(1.996+.148*Math.sin(i))
      shrub(b,f.at(a,-.052,t),.711,.733+.214*Math.cos(i),152+i,0x485425)
    }
  }
  b.wall(f,26.462,0,3.74,2.854)
  b.wall(f,1.364,0,2.877,2.138)
  for(let i=0;i<10;i++){
    const a=1.026+(i/9)*Math.PI*1.788
    const s=1.52+4.339*Math.cos(a),t=4.339*Math.sin(a)
    if(s>3.561)continue
    atGround(f,b.w,s,t).upright(0,-.077,0,.886,.107,0x665346,7,.096,Mat.Wood)
    b.post(f.at(s,0,t),.117)
  }
}

export function ppsma(b:Site){
  const [x,z,dx,dz]=axis
  const f=new Frame(b,x,46.433,z,dx,dz)
  airframe(b,f)
  salon(b,f)
  stairs(b,f)
  planeGarden(b,f)
}
