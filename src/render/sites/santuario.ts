import { Frame, Mat, tint } from '../batch.ts'
import { relative, cross, globe } from './details.ts'
import { oval } from './garden.ts'
import { platform } from './plaza.ts'
import { arc, type Pair } from './masonry.ts'
import { chandelier } from './retablo.ts'
import { northHeight } from './dome.ts'
import type { Site } from './site.ts'

const pew=0x713b23,oak=0x502819,cream=0xefe7d4,gold=0xbe9146

function seat(b:Site,f:Frame,s:number,t:number,w:number,c:number){
  const p=relative(f,s,0,t)
  for(const i of [-1,1]){
    const u=i*(w*.5-.071)
    p.box(u,.315,.026,.092,.531,.47,c,Mat.Wood)
    p.box(u,.671,.149,.093,.574,.14,c,Mat.Wood)
    p.box(u,.07,-.028,.123,.141,.759,oak,Mat.Wood)
    p.box(u,.606,.067,.12,.074,.362,tint(c,1.114),Mat.Wood)
  }
  p.box(0,.422,-.04,w-.065,.064,.374,c,Mat.Wood)
  p.box(0,.704,.171,w-.095,.374,.063,c,Mat.Wood)
  p.box(0,.914,.158,w,.069,.134,tint(c,1.14),Mat.Wood)
  p.box(0,.114,.373,w-.109,.055,.136,oak,Mat.Wood)
  p.box(0,.618,.237,w-.114,.039,.124,0x6c3924,Mat.Wood)
  if(w>3.02)p.box(0,.199,0,.079,.412,.445,c,Mat.Wood)
  b.wall(p,0,0,w-.15,.511)
}

function seating(b:Site,f:Frame){
  for(const side of [-1,1]){
    for(let j=0;j<14;j++){
      const t=-4.91+j*1.018
      const wood=tint(pew,.914+.146*Math.cos(j*368.1+side*11))
      seat(b,f,side*2.822,t,3.692,wood)
      if(j<12){
        const width=Math.min(3.241,Math.sqrt(9.459**2-t*t)-6.342)
        if(width>1.174)seat(b,f,side*(6.18+width*.5),t,width,wood)
      }
    }
  }
}

/** Suspended galleries with curved glass rails, small Stations of the Cross,
 * fans and an organ. The pedestrian path remains on the nave floor. */
function galleries(b:Site,f:Frame){
  const point=(a:number,y:number,r:number)=>f.at(Math.sin(a)*r,y,Math.cos(a)*r)
  for(const side of [-1,1]){
    const a0=.633,a1=2.536,n=46
    for(let i=0;i<n;i++){
      const a=side*(a0+(a1-a0)*i/n),c=side*(a0+(a1-a0)*(i+1)/n)
      const r0=8.134,r1=10.613
      for(const h of [2.895,3.289]){
        b.quad(point(a,h,r0),point(c,h,r0),point(c,h,r1),point(a,h,r1),cream,Mat.Plaster,.359,2.4)
      }
      b.quad(point(a,2.734,r0),point(c,2.734,r0),point(c,3.467,r0),point(a,3.467,r0),cream,Mat.Plaster,.361,.733)
      b.rod(point(a,3.474,r0),point(c,3.474,r0),.036,0xbbad9b,5)
      b.rod(point(a,4.247,r0),point(c,4.247,r0),.033,0x686965,5)
      if(i%4===0||i===n-1)b.rod(point(a,3.376,r0),point(a,4.248,r0),.021,0x88878a,5)
      if(i%7===1){
        const p=relative(f,Math.sin(a)*8.076,3.031,Math.cos(a)*8.076)
        p.upright(0,-.102,0,.236,.123,0x80543d,6,.091,Mat.Bronze)
        cross(p,0,.063,0,.138,.023,0x72422d)
      }
      if(i%14===3){
        const p=relative(f,Math.sin(a)*7.912,2.891,Math.cos(a)*7.912)
        p.box(0,.093,0,.323,.31,.291,0xe9e3d5)
        const center=point(a,2.863,7.617)
        b.rod(point(a,2.863,7.789),center,.089,0x31332f,9,.103,0,true)
        for(let j=0;j<24;j++){
          const at=(k:number,r=.274)=>point(a+.036*Math.cos(k*Math.PI/12)*r/.274,2.863+r*Math.sin(k*Math.PI/12),7.671)
          b.rod(at(j),at(j+1),.014,0x706f69,4)
          if(j%2===0)b.rod(center,at(j),.006,0x88877f,4)
          if(j%6===0)b.triangle(center,at(j,.236),at(j+3,.202),0x5c5c58)
        }
      }
    }
    for(const u of [.742,1.047,1.571,2.094,2.384]){
      const a=side*u
      const p=point(a,0,10.381)
      b.rod(p,point(a,2.997,10.381),.146,cream,7,.166)
      b.rod(point(a,1.721,10.381),point(a,3.024,8.173),.175,cream,7,.246)
      b.post(p,.172)
    }
  }
  for(let j=0;j<16;j++){
    const z=-4.07+j*.168
    f.upright(-8.682,3.246,z,1.031+Math.abs(8-j)*.172,.079,0x928467,9,.07,Mat.Bronze)
  }
}

function figure(b:Site,f:Frame){
  f.upright(0,.019,0,.19,.479,0x7a4f32,12,.401)
  f.upright(0,.217,0,.93,.278,0x455e85,14,.106,Mat.Stone)
  f.upright(0,.186,.044,.957,.208,0xe7dfbb,13,.117,Mat.Plaster)
  oval(b,f.at(0,1.223,.026),.123,.145,.118,0xa87c53,Mat.Plain,10,6)
  f.upright(0,1.348,.016,.152,.087,gold,10,.158,Mat.Bronze)
  cross(f,0,1.487,.04,.111,.018,gold)
  for(const side of [-1,1]){
    b.rod(f.at(side*.083,1.094,0),f.at(side*.208,.812,.066),.078,0x5775b1,7,.083)
    b.rod(f.at(side*.208,.812,.066),f.at(side*.078,.986,.181),.068,cream,7,.034)
    oval(b,f.at(side*.064,.982,.18),.038,.058,.049,0xd2a270,0,8,5)
  }
  for(let i=0;i<17;i++){
    const a=i*2.398,r=.234+.097*Math.sin(i*.824)
    const x=r*Math.sin(a),z=r*Math.cos(a)
    b.rod(f.at(x*.8,.193,z*.8),f.at(x,.323,z),.023,0x664978,4,.01)
    oval(b,f.at(x,.336+.082*Math.sin(i),z),.103,.067,.108,i%3?0x9d368c:0xeee0f0,Mat.Plain,6,4,.29,i+16)
  }
}

function chancel(b:Site,f:Frame){
  // Four shallow crescent treads. The dais sits under the high pointed arch.
  for(let j=0;j<4;j++){
    const r=6.283-j*.265
    const pts:Pair[]=[[-r,-13.211],[r,-13.211],...arc(0,-8.567,r,2.461-j*.364,0,Math.PI,48)]
    platform(b,f,pts,.17*(j+1),.201,j%2?cream:0xead8bf,Mat.Marble,0xbba686)
  }
  const p=relative(f,0,.68,-12.888)
  // Marble lining behind the altar with recessed timber frame.
  const at=(x:number,y:number,t=0)=>p.at(x,y,t)
  for(let j=0;j<42;j++){
    const x=-5.7+j*11.4/42,d=x+11.4/42
    const edge=(x:number)=>Math.max(.001,northHeight(x)-.86)
    const l=edge(x),r=edge(d)
    b.triangle(at(x,0),at(d,0),at(d,r),0xead9bd,Mat.Marble,[x,0,d,0,d,r])
    b.triangle(at(x,0),at(d,r),at(x,l),0xead9bd,Mat.Marble,[x,0,d,r,x,l])
    b.rod(at(x,edge(x),.108),at(d,edge(d),.108),.046,0xffd196,6,.046,Mat.Lamp)
  }
  const crest=(x:number)=>4.426*Math.sqrt(Math.max(0,1-Math.abs(x/2.451)**1.489))
  for(let j=0;j<28;j++){
    const x=(j/14-1)*2.451,d=((j+1)/14-1)*2.451
    b.quad(at(x,0,.103),at(d,0,.103),at(d,crest(d),.103),at(x,crest(x),.103),
      0x472c23,Mat.Wood,d-x,crest(d),x)
    b.rod(at(x,crest(x),.123),at(d,crest(d),.123),.068,oak,6)
  }
  p.box(0,.871,.273,3.877,1.221,.384,0xe9ceb0,Mat.Marble)
  p.box(0,1.531,.408,4.015,.141,.579,cream)
  p.box(0,2.064,.321,.769,1.04,.608,0x967754,Mat.Bronze)
  p.box(0,2.064,.637,.629,.946,.046,0xb2945b,Mat.Bronze)
  cross(p,0,1.834,.678,.531,.054,0x60442c)
  cross(p,0,4.567,.219,2.583,.129,0x3f2c26)
  for(const side of [-1,1]){
    b.rod(at(.0,6.063,.334),at(side*.561,6.462,.332),.054,0x997c52,8,.037,Mat.Bronze)
    b.rod(at(side*.051,5.773,.311),at(.03,4.882,.369),.064,0x997c52,8,.041,Mat.Bronze)
    figure(b,relative(p,side*1.464,1.578,.513))
    const candle=relative(p,side*1.891,0,3.486)
    candle.upright(0,.018,0,.231,.19,gold,10,.09,Mat.Bronze)
    candle.upright(0,.234,0,1.147,.056,0xa78b58,8,.043,Mat.Bronze)
    candle.upright(0,1.372,0,.059,.078,gold,12,.169,Mat.Bronze)
    candle.upright(0,1.431,0,.377,.038,cream,8)
    globe(candle,0,1.828,0,.037)
    b.post(candle.at(0,0,0),.104)
  }
  oval(b,at(0,6.265,.373),.103,.147,.113,0xbc9364,Mat.Bronze,10,7)
  p.upright(0,5.616,.34,.578,.118,0xbca36e,8,.169,Mat.Bronze)
  b.wall(p,0,.374,11.819,.856)
  const g=relative(p,0,0,3.758)
  g.box(0,.517,0,2.486,1.052,.766,0xf1e8d6,Mat.Marble)
  g.box(0,1.081,0,2.786,.125,.967,0xffffff,Mat.Marble)
  g.box(0,.952,.442,2.807,.204,.053,0xfef3e3)
  for(const u of [-1,0,1])cross(g,u*.781,.386,.417,.356,.043,gold)
  b.wall(g,0,.02,2.571,.777)
  p.box(3.451,.621,3.48,.746,1.243,.612,0xeae5d5,Mat.Marble)
  p.box(3.451,1.309,3.48,.849,.152,.756,cream)
  cross(p,3.451,.52,3.801,.516,.049,gold)
  b.wall(p,3.451,3.48,.686,.633)
  p.upright(-3.612,0,2.446,1.18,.528,0x803b71,12,.386)
  figure(b,relative(p,-3.612,1.181,2.446))
  b.post(p.at(-3.612,0,2.446),.57)
}

export function nave(b:Site,f:Frame){
  seating(b,f)
  galleries(b,f)
  chancel(b,f)
  chandelier(b,f,-4.181,6.18,3.819)
}
