import { clamp, mix, rad } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { arc } from './masonry.ts'
import { ringStep, platform } from './plaza.ts'
import { Site, tau } from './site.ts'

const linen=0xfff9ec,steel=0xe5e4df,red=0x99513c,cable=0x667072
const palco=19.45
export const stageCenter={x:-279.355,z:-1575.483}
export const fanRadius=12.5,fanAngle=66.3*rad,fanAxis=13.8*rad
export function stageFrame(b:Site){
  return new Frame(b,stageCenter.x,palco,stageCenter.z,Math.cos(fanAxis),Math.sin(fanAxis))
}

/** Radial seating: nine one-metre rows with intermediate treads on the axis.
 * The stage and the top of the terraces use the published 757.45 and 760.20 m levels. */
export function amphitheatre(b:Site){
  const f=stageFrame(b)
  const rise=2.75/9
  platform(b,f,arc(0,0,3.517,3.517,0,tau*47/48,47),0,1.25,0x827e70,Mat.Stone)
  for(let j=0;j<9;j++){
    const r=3.5+j,h=(j+1)*rise
    const a=Math.asin(.544/r),outer=j===8?r+1.018:r+1
    const z=Math.asin(.544/outer)
    for(const side of [-1,1]){
      const start=side<0?-fanAngle:a,end=side<0?-a:fanAngle
      ringStep(b,f,start,end,r,outer,h,rise+.016,tint(red,1+(j%2)*.081),Mat.Stone,'in',true,
        38,side<0?-fanAngle:z,side<0?-z:fanAngle)
      // Side walls of the bleachers.
      const angle=side*fanAngle
      const at=(r:number,v:number)=>f.at(r*Math.sin(angle),v,r*Math.cos(angle))
      b.quad(at(r,-1.37),at(r+1,-1.37),at(r+1,h),at(r,h),0x874430,Mat.Plaster,1,h+1.37)
      b.rod(at(r,h),at(r+1,h),.047,0xbd8568,5)
    }
    for(let i=0;i<2;i++){
      const q=h-(1-i)*rise*.5
      const lo=r+.5*i,hi=i?outer:r+.5,from=Math.asin(.544/lo),to=Math.asin(.544/hi)
      ringStep(b,f,-from,from,lo,hi,q,rise+.007,0xc2aa94,Mat.Stone,'in',true,6,-to,to)
    }
  }
  membrane(b,f)
}

/** Curved three-chord steel bow, main mast and floating membrane ring.
 * TP 007/2021 describes an 18.6 m overall width and 13.384 m stay mast.
 * The continuously warped lower returns are cubic approximations. */
function membrane(b:Site,f:Frame){
  const pi=Math.PI, span=131*rad,start=-2.50
  const tip=f.at(0,13.384,start-6.515)
  const peak=f.at(0,10.025,start+5.22)
  const foot=f.at(0,.01,start)
  const coneBottom=f.at(0,4.599,start+5.765)
  b.rod(foot,tip,.167,steel,14,.10,Mat.Plaster,true)
  f.upright(0,-.025,start,.272,.46,0xc3bbaa,16,.43)
  b.post(foot,.323)
  for(let j=0;j<10;j++){
    const a=tau*j/10
    f.upright(.352*Math.cos(a),.244,start+.352*Math.sin(a),.079,.031,0x676560,6)
  }
  for(const side of [-1,1]){
    const p=f.at(side*(side===1?4.424:4.054),-.195,start-6.788)
    const floor=b.w.terrain.y(p[0],p[2])
    p[1]=floor+.26
    b.rod(p,tip,.017,cable,5)
    b.rod(f.at(0,.236,start),p,.015,cable,4)
    b.rod([p[0],floor-.137,p[2]],p,.132,0xb1a99e,8,.11,Mat.Plaster,true)
    b.post(p,.114)
  }
  const cTop=f.at(0,10.026,start+5.204)
  b.rod(peak,coneBottom,.057,steel,8)
  b.rod(cTop,tip,.029,cable,5)
  f.upright(0,9.966,start+5.204,.12,.394,0xdad3c3,24,.345)
  const mix3=(a:V,d:V,t:number):V=>[mix(a[0],d[0],t),mix(a[1],d[1],t),mix(a[2],d[2],t)]
  function bow(angle:number,k:number):V{
    const a=Math.abs(angle),side=angle<0?-1:1
    const dist=k===0?8.794:k===1?9.37:9.14
    const at=Math.min(span,a)
    const x=Math.sin(at)*dist*side
    const z=start+5.91+Math.cos(at)*dist
    const lift=k===2?-.362:.179
    const y=6.16+.817*Math.cos(at)+lift
    const p=f.at(x,y,z)
    if(a<=span)return p
    const q=clamp((a-span)/(pi-span),0,1)
    const end=f.at(side*(k===0?1.831:k===1?2.288:2.06),.173,start-1.688+(k===2?.32:0))
    const left=f.at(side*4.324,5.10+lift,start-2.118)
    const right=f.at(side*1.862,.84+lift,start-4.01)
    return mix3(mix3(mix3(p,left,q),mix3(left,right,q),q),mix3(mix3(left,right,q),mix3(right,end,q),q),q)
  }
  const n=96
  const angle=(i:number)=>-pi+tau*i/n
  for(let i=0;i<n;i++){
    const a=angle(i),d=angle(i+1)
    for(let k=0;k<3;k++){
      const p=bow(a,k),q=bow(d,k),r=bow(a,(k+1)%3)
      b.rod(p,q,.05,steel,7,.05)
      if(i%2===0)b.rod(p,r,.031,steel,5,.031)
      b.rod(i%2?p:r,i%2?bow(d,(k+1)%3):q,.026,steel,5,.026)
    }
  }
  for(const j of [0,5,9,16,24,32,39,44,48,52,57,64,72,80,87,91,96]){
    const p=bow(angle(j),0)
    if(j===0||j===96){b.post(p,.242);continue}
    if(j<20||j>76)b.rod(p,tip,.017,cable,4)
    if(j%8===0)b.rod(p,coneBottom,.014,cable,5)
  }
  // The rear notch is spanned by two tensioned hems. The last panels therefore
  // finish several metres above the stage rather than stretching to the shoes.
  const border=(i:number):V=>{
    if(i>=11&&i<=n-11)return bow(angle(i),0)
    const centre=f.at(0,5.48,start+.17)
    return mix3(centre,bow(angle(i<=11?11:n-11),0),Math.min(i,n-i)/11)
  }
  for(let i=0;i<=n;i++){
    const p=border(i),a=angle(i)
    const cap=f.at(.338*Math.sin(a),10.005,start+5.205+.338*Math.cos(a))
    for(let k=0;k<=14;k++){
      const t=k/14
      const pos=mix3(cap,p,t)
      const scallop=.134*Math.sin(pi*(i%4)/4)*t*t
      pos[0]-=Math.sin(a)*scallop;pos[2]-=Math.cos(a)*scallop
      pos[1]-=(1.59+.26*Math.cos(a))*Math.pow(Math.sin(pi*Math.pow(t,.67)),.9)
      const v=b.point(...pos,linen,Mat.Canvas,i*.25,t*10)
      if(i&&k)b.indices.push(v-16,v-15,v,v-16,v,v-1)
    }
  }
}
