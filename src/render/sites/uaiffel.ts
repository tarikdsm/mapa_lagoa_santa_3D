import { Frame, Mat, type V } from '../batch.ts'
import { palm } from '../furniture.ts'
import { relative } from './details.ts'
import { platform } from './plaza.ts'
import { type Site } from './site.ts'
import { beachClub } from './varzea.ts'

const axis=[264,-113,.92192368618094,-.38737154885012876] as const
const dark=0x372f2c,steel=0x544b45,rust=0x745847,gold=0xffcd7c
export function towerPoint(s:number,t:number):V {
  const [x,z,u,v]=axis
  return [x+s*u+t*v,0,z+s*v-t*u]
}

// Half spans of the exterior and interior chords. Each side of each pier
// carries its own criss-crossing bracing. Leave the air between the piers open.
const sections=[
  [0,5.05,3.12],[1.28,4.38,2.58],[2.49,3.86,2.21],[3.71,3.36,1.88],
  [4.89,2.97,1.59],[5.99,2.69,1.39],[7.29,2.43,1.19],[8.5,2.19,1.015],
  [9.74,1.98,.853],[10.9,1.804,.71],[11.85,1.664,.585],[12.89,1.548,.507],
  [13.94,1.436,.438],[14.98,1.34,.38],[16.045,1.252,.333],[17.07,1.173,.297],
  [18.08,1.099,.263],[19.11,1.031,.23],[20.15,.966,.209],[21.1,.904,.191],
  [22.13,.849,.181],[23.12,.803,.176],[24.06,.758,.162],[25.11,.712,.147]
]

function column(b:Site,f:Frame) {
  const ring=([y,out,inside]:number[])=>[
    f.at(out,y,out),f.at(inside,y,out),f.at(inside,y,inside),f.at(out,y,inside)]
  for(let i=1;i<sections.length;i++){
    const lo=ring(sections[i-1]),hi=ring(sections[i])
    const r=i<6?.083:i<11?.059:.044
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      if(j!==0)b.rod(lo[j],hi[j],r,steel,5)
      b.rod(hi[j],hi[k],r*.65,dark,4)
      b.rod(lo[j],hi[k],r*.47,steel,4)
      b.rod(lo[k],hi[j],r*.47,rust,4)
      if(j===0){
        b.rod(lo[0],hi[0],r+.006,0x98704a,5,r+.006,Mat.Enamel)
        f.upright(sections[i][1],sections[i][0]-.054,sections[i][1],.108,r*1.23,gold,6,r*1.23,Mat.Lamp)
      }
    }
  }
  f.box(4.071,.117,4.071,2.148,.234,2.148,dark,Mat.Stone)
  f.box(4.071,.248,4.071,2.05,.043,2.05,steel)
  b.wall(f,4.071,4.071,2.14,2.14)
  b.wall(f,3.321,3.24,1.45,1.48)
  for(const s of [3.151,4.884])for(const t of [3.151,4.884]){
    f.box(s,.29,t,.304,.042,.304,0x675142)
    for(const u of [-.11,.11])for(const v of [-.11,.11])f.upright(s+u,.31,t+v,.043,.027,0xa5937c)
  }
  // Arched spandrels with a second, slightly recessed flange.
  const edge=(q:number,offset:number,rise=0)=>{
    const x=q*3.045,h=4.126-2.838*(1-Math.sqrt(Math.max(0,1-q*q)))
    return f.at(x,h+rise,2.513+.709*(4.126-h)/2.838+offset)
  }
  for(let i=0;i<26;i++){
    const q=i/13-1,a=edge(q,0),d=edge(q+1/13,0)
    for(const off of [-.205,0]){
      b.rod(edge(q,off),edge(q+1/13,off),.058,dark,5)
      b.rod(edge(q,off,.211),edge(q+1/13,off,.211),.044,rust,4)
      b.rod(edge(q,off),edge(q+1/13,off,.211),.026,steel,4)
    }
    b.rod(a,edge(q,-.205),.038,rust,4)
    if(i%2===0){
      b.rod(a,d,.027,gold,4,.027,Mat.Enamel)
      b.rod(edge(q,.018,.123),edge(q,.118,.123),.051,gold,6,.049,Mat.Lamp,true)
    }
    if(Math.abs(q)<.716&&i%2===0){
      b.rod(edge(q,0,.22),f.at(q*2,5.695,2.41),.037,steel,5)
      b.rod(edge(q,0,.22),f.at(q*2+(q<0?.46:-.46),5.695,2.41),.027,rust,4)
    }
  }
  b.rod(f.at(-2.78,5.35,2.74),f.at(2.78,5.35,2.74),.072,dark)
  for(let j=0;j<8;j++){
    b.rod(f.at((j-4)*.695,5.35,2.74),f.at((j-3.5)*.695,5.896,3.11),.047,steel,5)
    b.rod(f.at((j-3.5)*.695,5.896,3.11),f.at((j-3)*.695,5.35,2.74),.047,steel,5)
  }
  for(const [i,w] of [[6,2.32],[10,1.68],[15,1.183],[20,.873]]){
    const h=sections[i][0]
    f.box(0,h,w,2*w,.136,.109,dark)
    for(const sign of [-1,1]){
      b.rod(f.at(0,h,w),f.at(w*sign*.57,h-.925,w+.13),.042,dark,4)
      b.rod(f.at(0,h-.967,w+.127),f.at(w*sign*.575,h,w),.04,rust,4)
    }
  }
}

function balcony(f:Frame,y:number,r:number,deep:number,h:number,open:boolean) {
  f.box(0,y-deep*.5,0,2*r,deep,2*r,dark)
  f.box(0,y-.048,0,2*r+.095,.096,2*r+.095,steel)
  for(let k=0;k<4;k++){
    const g=relative(f,0,y,0,k),n=Math.ceil(r*2.8)
    if(!open)g.box(0,h*.35,r,r*2,.7*h,.056,0x5b4737,Mat.Metal)
    for(let i=0;i<=n;i++){
      const a=r*(2*i/n-1),x=a+2*r/n
      g.upright(a,0,r,h,.029,dark,5)
      g.upright(a,-deep*.9,r+.029,.061,.034,gold,6,.034,Mat.Lamp)
      if(i<n){
        g.b.rod(g.at(a,-deep,r*.79),g.at(x,-.06,r),.034,steel,4)
        if(open)g.b.rod(g.at(a,.02,r),g.at(x,h,r),.023,steel,4)
      }
    }
    g.box(0,h,r,r*2+.021,.052,.053,steel)
  }
}

function crown(f:Frame) {
  f.box(0,26.125,0,1.386,1.83,1.386,steel,Mat.Metal)
  for(let j=0;j<4;j++){
    const g=relative(f,0,0,0,j)
    g.panel(0,26.5,.694,1.217,.571,0x4e5550,Mat.ShopGlass)
    for(let i=0;i<4;i++)g.box(-.608+i*.402,26.5,.707,.032,.59,.037,rust)
    g.b.rod(g.at(.667,26.85,.667),g.at(.451,27.68,.451),.042,steel)
    g.b.rod(g.at(.451,27.68,.451),g.at(.067,28.084,.067),.042,dark)
    g.b.rod(g.at(-.451,27.68,.451),g.at(.451,27.68,.451),.027,dark)
  }
  f.upright(0,27,0,3.018,.051,0x584636,8,.031)
  // Curved tricolour. No image is projected on the geometry.
  const flag=(i:number,h:number)=>f.at(-i*.117,29.822-.014*i+.139*Math.sin(i*.458)+h,.025+.174*Math.sin(i*.63))
  for(let i=0;i<15;i++)f.b.quad(flag(i,-.872),flag(i+1,-.872),flag(i+1,0),flag(i,0),
    [0xd5382b,0xf0e9d9,0x1a3f83][Math.floor(i/5)])
}

export function uaiffel(b:Site) {
  const [x,z,dx,dz]=axis,f=new Frame(b,x,1.265,z,dx,dz)
  platform(b,f,[[-12.68,-9.08],[-8.38,-24.69],[55.75,-24.69],[55.75,-13],
    [52,0],[50,16.38],[-20.91,16.38]],0,1.18,0xb9b2a6,Mat.Paver)
  // Continuous ramp from the forecourt down to the pavement.
  const ramp=(t:number,d:number)=>f.at(-12.68-(t+9.08)*8.23/25.46-d,-d*.126,t)
  b.deck(ramp(-7.21,2.03),ramp(-7.21,0),ramp(7.21,0),ramp(7.21,2.03),0xb9b2a6)
  platform(b,f,[[8.5,-13.8],[52.64,-13.8],[49.653,15.97],[8.5,15.97]],.057,1.14,0xe9d8b7,Mat.Earth)
  b.slab(f,0,.138,0,11.926,11.926,.24,0x696963,Mat.Paver)
  const g=relative(f,0,.138,0)
  for(let side=0;side<4;side++)column(b,relative(g,0,0,0,side))
  balcony(g,6.13,3.225,.33,.741,false)
  balcony(g,11.675,2.108,.203,.55,true)
  balcony(g,25.395,1.115,.347,.846,false)
  crown(g)
  for(const [a,t,h] of [[-7.15,-13.6,8.27],[-11.14,8.81,9.46],[-16.95,13.34,10.715],
    [12.67,11.73,4.51],[28.89,-4.88,3.46],[28.61,4.37,3.92],[29,11.9,3.31]]){
    palm(b,...f.at(a,-.16,t),h,Math.abs(Math.round(h*122)))
    b.post(f.at(a,0,t),.158)
  }
  beachClub(b,f)
}
