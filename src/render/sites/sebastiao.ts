import { Frame, Mat, tint, type V } from '../batch.ts'
import { cross, lantern, relative, roofPlane, sash } from './details.ts'
import { chalk, sand, buff, lancet } from './lancet.ts'
import { letters } from './letters.ts'
import { Site } from './site.ts'
import { aisles, presbytery } from './varzea-nave.ts'

// Corner of Melo Viana and São Sebastião. The plan follows the long axis of
// the envelope. Tower and window proportions are estimates from the local archive.
const x=318.673,y=8.409,z=-389.458,dx=-.2234503034126474,dz=-.97471532352005
const brick=0xb86d4b, dark=0x493526, stone=0xb7a291, apse=-19.42
export function parishPoint(s:number,t:number):V{
  return [x+dx*s+dz*t,y,z+dz*s-dx*t]
}
function spire(b:Site,f:Frame,side:number){
  const p=relative(f,side*5.863,0,-1.764)
  const a=1.684
  p.box(0,2.513,0,2*a,6.71,2*a,chalk,Mat.Plaster)
  p.box(0,-.27,0,2*a+.035,1.055,2*a+.035,stone,Mat.Stone)
  b.solid(p,0,0,2*a,2*a)
  for(const i of [0,1,2,3]){
    const g=relative(p,0,0,0,i)
    for(const k of [-1,1]){
      g.box(k*1.072,9.122,a-.148,1.228,6.511,.296,chalk,Mat.Plaster)
      g.box(k*1.57,9.116,a+.024,.177,6.539,.092,0xe6d6c8,Mat.Plaster)
      g.box(k*1.571,12.067,a+.097,.237,.42,.165,sand)
    }
    g.box(0,6.203,a-.148,.918,.68,.296,chalk,Mat.Plaster)
    lancet(g,0,a,.46,10.74,1.022,12.39,.296,6.54,'louvre',sand,.1)
    if(!i||i===(side>0?1:3)){
      g.box(0,5.783,a,.317,.462,.141,sand)
      g.box(0,5.681,a+.047,.231,.513,.174,0xe5d3bf)
      for(const k of [-1,0,1]){
        const pos=k*.971
        g.box(pos,2.227,a+.034,.448,.09,.084,buff)
        lancet(g,pos,a+.078,.121,2.956,.302,3.289,.133,2.27,'bronze',sand,.04)
      }
      g.box(0,2.121,a+.02,3.406,.103,.171,sand)
    }
    const r=1.902,tip=14.198
    const left=g.at(-r,12.699,r),right=g.at(r,12.699,r),top=g.at(0,tip,0)
    b.triangle(left,right,top,tint(brick,i%2?.926:1),Mat.Ceramic,[0,0,3.8,0,1.9,2.433])
    b.rod(left,top,.072,0x995434,8)
  }
  for(const [h,r,l,c] of [[5.919,1.727,.113,sand],[6.006,1.759,.061,0xf6e6cf],
    [12.27,1.761,.143,sand],[12.404,1.825,.138,0xf7e9da],[12.558,1.885,.18,buff],[12.665,1.937,.086,0x84513c]]){
    p.box(0,h,0,2*r,l,2*r,c,Mat.Plaster)
  }
  p.upright(0,14.109,0,.227,.179,buff,8,.084)
  cross(p,0,14.236,0,1.396,.084,0x695039)
  for(const s of [-1,1])p.upright(s*.323,15.164,0,.154,.056,0xd0ae74,6)
}

function portal(b:Site,f:Frame){
  const w=4.2,r=1.418,top=6.963,high=9.353
  lancet(f,0,0,r,2.154,1.87,4.425,.56,-.038,'open',buff,.143)
  for(const k of [-1,1]){
    f.box(k*(w+r)*.5,2.214,-.273,w-r,4.427,.546,chalk,Mat.Plaster)
    b.wall(f,k*(w+r)*.5,-.273,w-r,.546)
    f.box(k*(w+r)*.5,-.197,-.263,w-r,.891,.633,stone,Mat.Stone)
    f.box(k*1.61,1.212,.052,.225,2.424,.211,0xc59671,Mat.Stone)
    f.box(k*1.613,2.273,.119,.318,.147,.27,0xe3c2a5)
    f.box(k*1.611,.305,.079,.37,.621,.31,sand)
    lantern(f,k*2.274,2.758,.034,.154,0x403d38)
    // Short crenellated pilasters framing the entrance in the Várzea photograph.
    for(const u of [2.03,2.842,3.642]){
      const x=k*u
      f.box(x,2.166,.035,.407,.12,.091,buff)
      lancet(f,x,.082,.119,2.927,.319,3.262,.145,2.225,'bronze',sand,.046)
    }
    f.box(k*3.041,2.122,.028,2.355,.104,.14,sand)
    const leaf=relative(f,k*1.375,0,-.362,-k)
    leaf.box(-k*.643,1.081,0,1.328,2.181,.094,0x724126,Mat.Wood)
    for(let l=0;l<2;l++)for(let i=0;i<3;i++)for(const v of [-1,1]){
      const q=-k*(.309+l*.652),y=.383+i*.711
      leaf.box(q,y,v*.054,.556,.606,.053,0x502c1e,Mat.Wood)
      leaf.box(q,y,v*.081,.48,.514,.027,0x8a4a27,Mat.Wood)
    }
    leaf.upright(-k*1.211,.888,.121,.278,.025,0xd1a75b,8)
    b.access.fence(leaf.at(0,0,0),leaf.at(-k*1.309,0,0),.087)
    for(let i=0;i<12;i++){
      const pt=(j:number,offset:number,z:number)=>{
        const a=Math.atan2(1.87,(1.87**2-r*r)/(2*r))*j/12
        const R=(1.87**2+r*r)/(2*r)
        return f.at(k*(r+R*(Math.cos(a)-1))*(1+offset/r),2.154+(1+offset/1.87)*R*Math.sin(a),z)
      }
      b.quad(pt(i,.135,.068),pt(i+1,.135,.068),pt(i+1,.267,.068),pt(i,.267,.068),
        i%2?0xe3bea0:0xdab18e,Mat.Stone)
      b.rod(pt(i,.258,.068),pt(i+1,.258,.068),.052,sand,6)
      b.rod(pt(i,-.015,-.295),pt(i+1,-.015,-.295),.091,dark,6)
    }
    // The side lancets terminate under the raking cornice.
    f.box(k*1.338,4.627,-.236,.748,.413,.472,chalk,Mat.Plaster)
    lancet(f,k*1.338,0,.375,6.159,.638,top,.472,4.827,'glass',sand,.081)
    for(const [x,ww] of [[.698,.533],[2.962,2.504]])
      f.box(k*x,5.685,-.236,ww,2.559,.472,chalk,Mat.Plaster)
    f.box(k*.701,7.51,-.236,.541,1.11,.472,chalk,Mat.Plaster)
    for(const t of [0,-.473]){
      b.triangle(f.at(k*.961,top-.003,t),f.at(k*w,top-.003,t),
        f.at(k*.961,high-.549,t),chalk,Mat.Plaster)
      b.quad(f.at(0,high,t),f.at(k*.961,high-.549,t),f.at(k*.961,8.06,t),f.at(0,8.06,t),chalk,Mat.Plaster)
    }
    for(const t of [.034,-.49]){
      b.rod(f.at(k*4.354,top-.06,t),f.at(0,high+.046,t),.112,sand,4)
      b.rod(f.at(k*4.368,top+.028,t),f.at(0,high+.13,t),.063,brick,6)
    }
  }
  lancet(f,0,.006,.441,7.212,.767,8.071,.487,4.703,'light',sand,.099)
  f.box(0,4.562,-.234,.891,.292,.485,chalk,Mat.Plaster)
  f.box(-3.191,1.557,.045,1.037,.536,.117,0x414337)
  letters(f,'PARÓQUIA',-3.191,1.674,.119,.715,.091,.012,0xf3ddb2)
  letters(f,'SÃO SEBASTIÃO',-3.191,1.498,.119,.905,.08,.012,0xffebcd)
  cross(f,0,high,.041,.966,.051,dark)
}

function roof(b:Site,f:Frame){
  for(const k of [-1,1]){
    roofPlane(f,0,9.307,k*4.572,6.774,-.017,apse-.066,brick,0x784331,0xb48056)
    roofPlane(f,k*4.094,5.744,k*7.746,4.759,-3.159,apse-.283,0xc88058,0x7e4f35)
    for(let j=0;j<16;j++){
      const t=-3.57-j*1.03
      b.rod(f.at(k*7.018,4.73,t),f.at(k*7.737,4.575,t),.065,0x704127,4)
    }
    f.box(k*4.102,6.059,-11.26,.243,1.977,16.294,chalk,Mat.Plaster)
    f.box(k*4.236,6.473,-11.262,.177,.196,16.183,sand)
    f.box(k*7.319,4.433,-11.309,.272,.131,16.053,sand)
  }
  b.rod(f.at(0,9.341,0),f.at(0,9.341,apse-.087),.092,0x995435,8)
  b.triangle(f.at(-4.218,6.716,apse),f.at(4.218,6.716,apse),f.at(0,9.307,apse),chalk,Mat.Plaster)
}

function annex(b:Site,f:Frame){
  // The low rear service wing ends on the diagonal street line.
  const edge=relative(f,-4.561,0,-21.994,-1)
  edge.box(0,1.968,-.293,5.36,4.921,12.226,0xeadfce,Mat.Plaster)
  b.solid(edge,0,-.293,5.36,12.226)
  for(const s of [-1.414,.922])sash(edge,s,2.465,5.832,1.078,1.526,sand,dark,3,4)
  roofPlane(edge,0,5.379,-2.858,4.51,6.147,-6.57,brick,dark)
  roofPlane(edge,0,5.379,2.856,4.51,6.147,-6.57,brick,dark)
  for(const i of [-1,1]){
    b.triangle(edge.at(0,5.285,i*6.113-.293),edge.at(-2.692,4.357,i*6.113-.293),
      edge.at(2.692,4.357,i*6.113-.293),chalk,Mat.Plaster)
  }
}

export function sebastiao(b:Site){
  const f=new Frame(b,x,y,z,dx,dz)
  b.slab(f,0,0,-9.705,14.678,19.42,1.226,0xd5c8b3,Mat.Marble)
  b.paving(f,0,.84,14.872,1.946,.114,0xc9bca6,Mat.Paver,.418)
  // Five equal risers meet the footway between the public street and nave.
  for(let j=0;j<5;j++){
    const d=.308*(1+j)
    b.slab(f,0,j*-.164,.5*d,3.636,d,.246,0xc9bbab,Mat.Stone)
    f.box(0,j*-.164-.044,d+.005,3.65,.063,.056,0xfcecd5)
  }
  for(const k of [1,-1])spire(b,f,k)
  portal(b,f)
  roof(b,f)
  aisles(b,f)
  presbytery(b,f)
  annex(b,f)
  // The adjacent roof detection partially intersects the nave in the source.
  const wing=relative(f,9.243,0,-13.301)
  wing.box(0,1.266,0,2.963,3.787,10.521,0xe7d2b8,Mat.Plaster)
  b.solid(wing,0,0,2.963,10.521)
  sash(wing,0,1.537,5.281,1.473,1.346,sand,dark,4,4)
  roofPlane(wing,7.53-9.243,3.941,1.72,3.016,5.486,-5.598,0xb97151,dark)
  for(const k of [-1,1])b.triangle(wing.at(-1.489,3.853,k*5.26),wing.at(-1.489,3.081,k*5.26),wing.at(1.489,3.081,k*5.26),0xe7d2b8,Mat.Plaster)
}
