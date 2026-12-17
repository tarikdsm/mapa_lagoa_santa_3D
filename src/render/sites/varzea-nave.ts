import { Frame, Mat } from '../batch.ts'
import { Site } from './site.ts'
import { chalk, sand, buff, lancet } from './lancet.ts'
import { cross, relative, globe } from './details.ts'
import { oval } from './garden.ts'
import { chandelier } from './retablo.ts'

const oak=0x874726,wood=0x68361f,gold=0xdbaa56,wall=0xfff5e3
function pew(b:Site,f:Frame){
  for(let j=-1;j<=1;j++){
    const x=j*1.168
    f.box(x,.234,-.02,.088,.433,.457,wood,Mat.Wood)
    f.box(x,.087,-.012,.134,.141,.624,0x562811,Mat.Wood)
    f.box(x,.664,.168,.09,.459,.122,wood,Mat.Wood)
    f.box(x,.646,.063,.144,.091,.404,oak,Mat.Wood)
    f.upright(x,.868,.169,.137,.083,wood,7,.041)
    if(j)cross(relative(f,x,.308,0,j),0,-.109,.049,.169,.018,gold)
  }
  f.box(0,.431,-.052,2.442,.092,.469,oak,Mat.Wood)
  f.box(0,.676,.181,2.417,.415,.077,wood,Mat.Wood)
  f.box(0,.881,.189,2.494,.074,.123,oak,Mat.Wood)
  f.box(0,.197,.298,2.224,.061,.131,0xb68968,Mat.Wood)
  for(const s of [-1,1]){
    f.box(.582*s,.667,.224,1.022,.27,.022,oak,Mat.Wood)
    f.box(.582*s,.667,.237,.914,.189,.011,0x794124,Mat.Wood)
  }
  b.wall(f,0,.039,2.342,.585)
}

function rafters(b:Site,f:Frame){
  for(const k of [-1,1]){
    const p=(u:number,t:number)=>f.at(k*4.078*u,8.834-2.319*u,t)
    b.quad(p(0,-.105),p(1,-.105),p(1,-19.206),p(0,-19.206),0xd2a979,Mat.Wood,4.766,19.1)
    f.box(k*4.062,6.372,-9.677,.297,.29,18.922,wood,Mat.Wood)
    for(let j=0;j<=5;j++){
      const t=-.628-3.644*j
      b.rod(p(0,t),p(1,t),.122,wood,6)
      b.rod(f.at(k*3.976,5.684,t),f.at(k*2.731,7.255,t),.113,wood,6)
      b.rod(f.at(k*3.914,5.971,t),f.at(k*3.056,7.014,t),.047,gold,5)
      f.box(k*3.976,5.739,t,.258,.471,.347,buff)
    }
    for(let j=1;j<7;j++)b.rod(p(j/7,-.433),p(j/7,-19.211),.036,0x985e32,5)
  }
  f.box(0,8.762,-9.7,.203,.251,19.1,wood,Mat.Wood)
  chandelier(b,f,-5.67,4.412,4.367)
  chandelier(b,f,-13.13,4.481,4.306)
}

export function aisles(b:Site,f:Frame){
  rafters(b,f)
  for(const side of [-1,1]){
    const wallFrame=relative(f,side*7.314,0,-11.344,side)
    b.wall(wallFrame,0,-.137,15.92,.274)
    wallFrame.box(0,.673,-.137,15.924,1.351,.274,chalk,Mat.Plaster)
    wallFrame.box(0,.151,-.137,15.941,.292,.352,stone)
    wallFrame.box(0,-.394,-.133,15.967,.862,.337,stone,Mat.Stone)
    // Five lancets on the exterior flank and matching transverse bays.
    const m=3.184
    for(let j=-2;j<=2;j++){
      const u=j*m
      for(const k of [-1,1])wallFrame.box(u+k*1.016,3.121,-.137,1.155,3.548,.274,chalk,Mat.Plaster)
      lancet(wallFrame,u,0,.444,3.454,.775,4.899,.274,1.341,'glass',sand,.087)
      const t=-11.344+j*m
      const arcade=relative(f,side*4.151,0,t,-side)
      lancet(arcade,0,.177,1.355,3.072,1.809,6.586,.368,0,'open',sand,.137,wall)
      for(const k of [-1,1])arcade.box(k*1.473,3.294,-.007,.239,6.586,.368,wall,Mat.Plaster)
      // Side aisle soffit with a transverse timber at each pier.
      b.rod(f.at(side*4.159,5.33,t+1.588),f.at(side*7.26,4.573,t+1.588),.072,wood,4)
    }
    for(let j=0;j<=5;j++){
      const t=-3.384-j*m
      const g=relative(f,side*4.151,0,t,-side)
      g.box(0,1.497,0,.486,3.019,.539,chalk,Mat.Plaster)
      for(const [height,w,h,c] of [[.167,.62,.345,stone],[.399,.558,.127,sand],[2.936,.597,.17,buff],[3.076,.746,.132,sand]]){
        g.box(0,height,0,w,h,w,c,Mat.Plaster)
      }
      g.box(0,1.64,.277,.285,2.317,.113,0xe7d0b6,Mat.Plaster)
      b.solid(g,0,0,.622,.622)
      g.box(0,6.301,.179,.453,.211,.365,buff)
      if(j&&j<5){
        g.box(0,2.317,-.397,.095,.124,.281,wood)
        globe(g,0,2.51,-.488,.115)
      }
    }
    f.box(side*4.128,3.297,-1.89,.258,6.601,3.133,wall,Mat.Plaster)
    f.box(side*5.455,.019,-11.441,.074,.02,15.81,0x675147)
    f.box(side*.907,.013,-8.082,.057,.017,15.876,0x8b6151)
    for(let j=0;j<10;j++)pew(b,relative(f,side*2.156,0,-3.879-j*1.062))
  }
}
const stone=0xb69c7f

/** An interpretive interior. No measured survey of the sanctuary is assumed. */
export function presbytery(b:Site,f:Frame){
  f.box(0,2.394,-19.295,14.633,4.808,.286,wall,Mat.Plaster)
  f.box(0,5.745,-19.295,8.405,2.005,.286,wall,Mat.Plaster)
  for(const k of [-1,1])for(const t of [-19.15,-19.44])
    b.triangle(f.at(k*4.093,5.631,t),f.at(k*4.093,4.771,t),f.at(k*7.356,4.786,t),wall,Mat.Plaster)
  b.wall(f,0,-19.295,14.652,.297)
  for(const k of [-1,1]){
    b.triangle(f.at(4.15*k,6.731,-19.15),f.at(0,6.731,-19.15),f.at(0,9.144,-19.15),wall,Mat.Plaster)
    b.triangle(f.at(4.053*k,5.896,-3.443),f.at(4.053*k,4.602,-3.443),f.at(7.333*k,4.602,-3.443),chalk,Mat.Plaster)
  }
  for(let j=0;j<3;j++){
    const size=4.729-j*.399
    b.slab(f,0,(j+1)*.151,-19.114+size*.5,7.76-j*.244,size,.185,0xe5d1b4,Mat.Marble)
    f.box(0,(j+1)*.151-.027,-19.114+size,7.774-j*.244,.046,.048,0xad8a63)
  }
  const altar=relative(f,0,.453,-16.602)
  altar.box(0,1.003,0,2.739,.175,.998,0xf1ddba,Mat.Marble)
  altar.box(0,1.114,0,2.812,.076,1.064,chalk,Mat.Marble)
  altar.box(0,.169,0,2.263,.313,.848,stone,Mat.Marble)
  altar.box(0,.609,0,1.976,.626,.742,0xd5b885,Mat.Stone)
  altar.box(0,.594,.392,.757,.743,.073,wood,Mat.Wood)
  cross(altar,0,.286,.45,.565,.058,gold)
  b.solid(altar,0,0,2.739,.981)
  const r=relative(f,0,.459,-19.144)
  r.box(0,2.865,.035,4.823,5.735,.085,0xe7ceab,Mat.Plaster)
  r.box(0,2.858,.099,4.325,5.515,.08,0x713b26,Mat.Wood)
  for(let i=-12;i<=12;i++)r.box(i*.17,2.85,.15,.073,5.423,.05,0x945733,Mat.Wood)
  b.rod(r.at(0,3.632,.173),r.at(0,3.632,.235),1.374,0xe8c88b,42,1.374,Mat.Marble,true)
  b.rod(r.at(0,3.632,.235),r.at(0,3.632,.264),1.244,0xd1a968,42,1.244,Mat.Bronze,true)
  cross(r,0,1.041,.302,3.994,.282,0x533020)
  cross(r,0,1.163,.439,3.779,.117,0xffe3a8)
  r.box(0,.542,.318,1.398,1.107,.791,0xf7e3c3,Mat.Marble)
  r.box(0,1.324,.301,.68,.48,.521,gold,Mat.Bronze)
  b.solid(r,0,.318,1.398,.791)
  for(const k of [-1,1]){
    for(const s of [2.22,2.59]){
      r.upright(s*k,0,.328,5.668,.139,chalk,10)
      r.upright(s*k,5.603,.328,.201,.172,gold,10,.263)
      r.upright(s*k,0,.328,.376,.221,buff,10,.17)
    }
    for(const u of [0,.182]){
      const x=k*(1.037+u)
      altar.upright(x,1.148,-.164,.072,.096,0xba934c,8,.053)
      altar.upright(x,1.22,-.164,.253,.038,chalk,7)
      oval(b,altar.at(x,1.511,-.164),.022,.056,.022,0xffedb1,Mat.Lamp,6,4)
    }
    // Small side shrines set into the plaster.
    const p=relative(f,k*5.527,0,-19.136)
    p.box(0,1.057,.263,2.453,2.132,.532,stone,Mat.Marble)
    lancet(p,0,.503,1.036,2.905,1.452,4.631,.358,1.271,'light',sand,.116)
    p.box(0,1.333,.536,2.385,.149,.577,chalk,Mat.Marble)
    cross(p,0,1.566,.628,1.804,.109,wood)
    b.solid(p,0,.426,2.432,.852)
  }
}
