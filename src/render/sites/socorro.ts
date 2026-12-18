import { Frame, Mat, tint, type V } from '../batch.ts'
import { arch, cross, relative, roofPlane } from './details.ts'
import { Site } from './site.ts'
import { chandelier } from './retablo.ts'
import { cream, green, ivory, ochre, roundBay, socorroTower } from './socorro-tower.ts'
import { forecourt } from './socorro-yard.ts'

// Origin on the street face of the tower. The two long eaves on the municipal
// orthophoto run 8.90 m east and 6.45 m north over the nave.
export const socorro={x:-1060.85,y:40.625,z:-1016.54,dx:.586,dz:Math.sqrt(1-.586**2)}
const {x,y,z,dx,dz}=socorro
const tile=0xb66845,oak=0x834324,walnut=0x572d18,gold=0xd4a454,plinth=0xc7ac88
export function socorroPoint(s:number,t:number):V{
  return [x+dx*s+dz*t,y,z+dz*s-dx*t]
}

/** The two transept ends and the apse have separate low, hipped roofs.
 * The floor, wall collision and windows use the same five chords. */
function apse(b:Site,g:Frame,r:number,rear=false){
  const step=Math.PI/5,half=r*Math.sin(step/2),h=rear?4.86:4.423
  const at=(i:number,u:number,y:number)=>g.at(u*Math.sin(i*step),y,u*Math.cos(i*step))
  const peak=g.at(0,h+1.096,0)
  for(let j=-2;j<=2;j++){
    const a=j*step,d=r*Math.cos(step/2)
    const f=relative(g,d*Math.sin(a),0,d*Math.cos(a),2*j/5)
    const p=at(j-.5,r,0),q=at(j+.5,r,0)
    const floor=rear?.316:0
    const o=g.at(0,floor,0)
    p[1]+=floor;q[1]+=floor
    b.triangle(o,p,q,0xf0ddbd,Mat.Marble,[0,0,-half,d,half,d])
    b.access.triangle(o,p,q)
    b.wall(f,0,-.131,2*half,.274)
    f.box(0,-.394,-.133,2*half,.79,.284,plinth,Mat.Stone)
    if(j||!rear){
      f.box(0,.548,-.131,2*half,1.097,.262,ochre,Mat.Plaster)
      roundBay(f,2*half,1.097,.395,2.918,h,.262,'window')
    }else f.box(0,h/2,-.131,2*half,h,.262,ochre,Mat.Plaster)
    f.box(0,.124,-.151,2*half,.237,.397,plinth)
    f.box(0,h-.174,-.144,2*half,.169,.415,cream)
    const edge=r+.385,v=at(j-.5,edge,h),w=at(j+.5,edge,h)
    const lower=(v:V):V=>[v[0],v[1]-.143,v[2]]
    b.triangle(v,w,peak,tint(tile,j%2?.91:1),Mat.Ceramic,[-half,0,half,0,0,edge])
    b.triangle(lower(w),lower(v),lower(peak),0xc18d53,Mat.Wood,[-half,0,half,0,0,edge])
    b.quad(v,w,lower(w),lower(v),walnut)
    b.rod(v,peak,.067,0x9d5038,7)
    b.rod(lower(v),lower(peak),.069,walnut,6)
  }
}

function sideWalls(b:Site,f:Frame){
  for(const k of [-1,1]){
    // Facing the outside, local x runs towards the rear on the south side.
    const g=relative(f,k*4.29,0,-10.125,k)
    apse(b,g,3.02)
    roundBay(g,6.04,0,2.23,2.841,6.329,.316,'passage',cream)
    for(const sign of [-1,1]){
      g.box(sign*2.276,1.42,-.168,.19,2.839,.518,ivory,Mat.Plaster)
      g.box(sign*2.282,2.82,-.147,.301,.125,.613,cream)
      b.wall(g,sign*2.623,-.158,.912,.356)
    }
    const flank=relative(f,k*4.29,0,-5.225,k)
    flank.box(0,.614,-.158,3.76,1.228,.316,ochre,Mat.Plaster)
    for(const u of [-.94,.94])roundBay(relative(flank,u,0,0),1.88,1.228,.517,3.631,6.329,.316,'window')
    for(const u of [-1.72,0,1.72])flank.box(u,3.116,.029,.216,6.232,.128,ochre,Mat.Plaster)
    flank.box(0,.123,-.159,3.76,.247,.451,plinth,Mat.Stone)
    b.wall(flank,0,-.158,3.76,.316)
    g.box(k*3.482,3.164,-.158,.927,6.329,.316,ochre,Mat.Plaster)
    b.wall(g,k*3.482,-.158,.932,.316)
    for(const end of [0,1]){
      const t=end?-14.06:-3.438,q=relative(f,0,0,t,end?2:0)
      const gap=end?3.45:1.78
      const width=4.29-gap,s=k*(gap+width/2)
      q.box(s,3.165,-.155,width,6.33,.311,ochre,Mat.Plaster)
      b.wall(q,s,-.155,width,.311)
      if(!end){
        q.box(k*4.062,3.154,.022,.405,6.308,.145,ochre,Mat.Plaster)
        q.box(k*3.993,6.684,.013,.317,.776,.319,cream)
        q.box(k*3.993,7.004,.005,.432,.087,.416,ivory)
        q.upright(k*3.993,7.04,0,.312,.22,ochre,4,.013)
      }
      for(const out of [0,-.31])b.triangle(q.at(4.29*k,6.324,out),q.at(0,6.324,out),
        q.at(0,7.467,out),ochre,Mat.Plaster)
    }
    roofPlane(f,0,7.588,k*4.956,6.24,-3.303,-14.323,tile,walnut)
    f.box(k*4.21,5.965,-8.747,.344,.143,10.633,cream,Mat.Plaster)
    for(let j=0;j<=5;j++){
      const t=-3.908-1.941*j
      b.rod(f.at(0,7.419,t),f.at(k*4.28,6.216,t),.096,walnut,4)
      b.rod(f.at(k*3.98,5.754,t),f.at(k*3.17,6.542,t),.081,oak,5)
    }
  }
  f.box(0,7.291,-8.66,.166,.184,10.816,walnut,Mat.Wood)
  b.rod(f.at(0,7.597,-3.27),f.at(0,7.597,-14.386),.089,0x94482f,8)
  const rear=relative(f,0,0,-14.06,2)
  apse(b,rear,3.45,true)
  roundBay(rear,6.9,0,2.782,3.07,6.33,.311,'passage',ivory)
  for(const k of [-1,1])b.wall(rear,k*3.116,-.155,.67,.311)
}

function nave(b:Site,f:Frame){
  const entry=relative(f,0,0,-3.438)
  arch(entry,0,2.052,0,.942,.942,6.33,.315,ochre,cream)
  for(const side of [-1,1]){
    entry.box(side*1.361,3.165,-.158,.838,6.33,.316,ochre,Mat.Plaster)
    b.wall(entry,side*1.361,-.158,.838,.316)
    const leaf=relative(entry,side*.914,0,-.787,side)
    leaf.box(0,1.035,0,.928,2.074,.095,walnut,Mat.Wood)
    for(const k of [-1,1])for(let j=0;j<3;j++){
      leaf.box(0,.36+j*.662,k*.061,.804,.563,.046,oak,Mat.Wood)
      leaf.box(0,.36+j*.662,k*.088,.688,.445,.033,0x72341d,Mat.Wood)
    }
    leaf.upright(side*.331,.796,-.137,.288,.027,gold,8)
    b.solid(leaf,0,0,.937,.137)
    for(let j=0;j<5;j++){
      const p=relative(f,side*1.87,0,-5.182-j*.982)
      for(const k of [-1,0,1]){
        p.box(k*1.073,.237,0,.086,.466,.462,walnut,Mat.Wood)
        p.box(k*1.073,.699,.163,.093,.469,.118,walnut,Mat.Wood)
        p.box(k*1.073,.076,0,.107,.115,.67,walnut,Mat.Wood)
      }
      p.box(0,.451,-.041,2.318,.082,.42,oak,Mat.Wood)
      p.box(0,.681,.182,2.268,.399,.061,walnut,Mat.Wood)
      p.box(0,.891,.18,2.351,.076,.117,oak,Mat.Wood)
      p.box(0,.225,.327,2.033,.067,.167,0xbb8852,Mat.Wood)
      b.wall(p,0,.046,2.256,.578)
    }
    f.box(side*.654,.006,-7.871,.042,.011,8.244,green)
    f.box(side*.598,.006,-7.871,.018,.011,8.244,gold)
  }
  for(let j=0;j<13;j++){
    const g=relative(f,0,.009,-4.096-.61*j,.5)
    for(const k of [-1,1])for(const i of [-1,1])
      g.box(k*.084,0,i*.084,.116,.009,.116,k===i?green:0xba7147)
  }
  chandelier(b,f,-6.443,4.132,3.24)
  chandelier(b,f,-11.407,4.138,3.24)
}

function chancel(b:Site,f:Frame){
  for(let j=0;j<2;j++){
    const d=2.109-.314*j
    b.slab(f,0,(1+j)*.158,-14.069+d/2,6.94-.38*j,d,.174,ivory,Mat.Marble)
    f.box(0,(1+j)*.158-.028,-14.069+d,.053+6.94-.38*j,.048,.048,plinth)
  }
  const a=relative(f,0,.316,-13.269)
  a.box(0,.123,0,1.919,.237,.842,plinth,Mat.Stone)
  a.box(0,.58,0,1.774,.727,.713,ivory,Mat.Marble)
  a.box(0,1.003,0,2.162,.148,.938,ivory,Mat.Marble)
  a.box(0,.877,0,2.048,.076,.859,gold,Mat.Bronze)
  a.box(0,.549,.376,.483,.568,.061,green)
  cross(a,0,.327,.425,.419,.046,gold)
  b.solid(a,0,0,2.164,.937)
  const r=relative(f,0,.316,-16.934)
  r.box(0,2.019,0,1.874,4.055,.085,green,Mat.Plaster)
  for(const k of [-1,1]){
    r.box(k*.907,2.051,.071,.063,4.094,.109,gold,Mat.Bronze)
    r.box(k*.776,2.045,.046,.029,3.792,.081,cream)
    for(let i=0;i<3;i++){
      const s=k*(.628+i*.131),t=.352+.074*i,h=.206+i*.077
      a.upright(s,1.071,-t+.205,.102,.074,gold,8,.042)
      a.upright(s,1.171,-t+.205,h,.037,ivory,8)
      a.upright(s,1.167+h,-t+.205,.081,.023,0xffd784,7,.004,Mat.Lamp)
    }
  }
  for(let i=0;i<36;i++){
    const ray=(d:number)=>r.at(d*Math.sin(i*Math.PI/18),2.668+d*Math.cos(i*Math.PI/18),.149)
    b.rod(ray(.19),ray(i%2?.446:.681),.021,gold,5,.006,Mat.Bronze)
  }
  cross(r,0,1.153,.246,2.122,.149,walnut)
  cross(r,0,1.241,.323,1.971,.043,ivory)
}

export function perpetuo(b:Site){
  const f=new Frame(b,x,y,z,dx,dz)
  forecourt(b,f)
  b.slab(f,0,0,-8.749,8.58,10.622,.795,0xf3e3ca,Mat.Marble)
  b.slab(f,0,0,-1.72,3.56,3.442,.814,0xe7ceb4,Mat.Marble)
  socorroTower(b,f)
  sideWalls(b,f)
  nave(b,f)
  chancel(b,f)
}
