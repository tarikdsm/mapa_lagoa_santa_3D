import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const steel=0x34302e,wood=0x714329,cloth=0xf8f1de,navy=0x173044,gold=0xffdea1

/** Seated furniture stays in the collision map as a single circular obstacle. */
function chairs(b:Site,f:Frame,umbrella:number) {
  f.box(0,.755,0,.84,.063,.84,0x935939,Mat.Wood)
  for(const i of [-1,1])for(const j of [-1,1])f.box(i*.328,.367,j*.328,.054,.736,.054,wood)
  for(let j=0;j<4;j++){
    const c=relative(f,0,0,0,j)
    c.box(0,.425,.786,.445,.069,.44,0x965d39,Mat.Wood)
    c.box(0,.792,.977,.453,.174,.045,wood,Mat.Wood)
    for(const v of [-.189,.189]){
      b.rod(c.at(v,0,.544),c.at(v,.879,1.006),.036,wood,4)
      b.rod(c.at(v,0,1.025),c.at(v,.457,.564),.033,wood,4)
    }
  }
  b.post(f.at(0,0,0),.98)
  if(umbrella===0)return
  const c=umbrella===2?cloth:navy
  f.upright(0,.772,0,2.15,.027,wood)
  if(umbrella===1){
    f.upright(0,1.045,0,.78,.156,c,9,.079)
    f.upright(0,1.825,0,1.048,.083,c,9,.031)
    f.upright(0,1.793,0,.055,.085,wood,9)
  }else{
    f.upright(0,2.335,0,.564,1.237,c,9,.087)
    f.upright(0,2.191,0,.145,1.23,c,9,1.237)
    for(let j=0;j<9;j++){
      const a=2*j*Math.PI/9
      b.rod(f.at(0,2.831,0),f.at(1.21*Math.sin(a),2.285,1.21*Math.cos(a)),.018,wood,4)
    }
  }
}

function canopy(b:Site,f:Frame,r:number) {
  for(let side=0;side<4;side++){
    const g=relative(f,0,0,0,side)
    g.upright(r,0,r,2.806,.056,cloth)
    b.post(g.at(r,0,r),.057)
    g.box(0,2.809,r,2*r,.082,.088,cloth)
    b.rod(g.at(r,2.101,r),g.at(r-.676,2.788,r),.034,cloth)
    b.rod(g.at(-r,2.101,r),g.at(-r+.676,2.788,r),.034,cloth)
    const pt=(i:number,x:number)=>g.at(x*r*(1-i),2.796+2.649*(1-Math.pow(1-i,.444)),r*(1-i))
    for(const a of [-1,1]){
      for(let i=0;i<7;i++){
        const u=i/7,d=(i+1)/7
        const p=pt(u,a),q=pt(u,0),v=pt(d,a),w=pt(d,0)
        if(i===6)b.triangle(p,q,v,cloth)
        else b.quad(p,q,w,v,cloth)
      }
    }
  }
  f.upright(0,5.307,0,.23,.056,cloth,6,.027)
}

function terrace(b:Site,f:Frame) {
  const h=3.401,front=-18.892,left=-2.576,right=32.624,span=right-left
  const deck=relative(f,left,h,front)
  b.slab(f,15.024,h,-21.918,span,6.052,.264,0x806248,Mat.Wood)
  // Recessed counter, timber slats, panels and scallops on the upper level.
  f.box(15,1.471,-22.641,35,3.245,4.542,0xd3c1a2,Mat.Plaster)
  f.box(15.04,1.541,-19.643,34.96,3.192,1.5,0x4d4037,Mat.Wood)
  for(let i=0;i<6;i++){
    const s=.385+5.862*i
    f.panel(s,1.815,-18.87,5.213,2.107,0x343e39,Mat.ShopGlass)
    f.box(s,.984,-18.629,5.343,.146,.592,wood,Mat.Wood)
    f.box(s,.397,-18.825,5.24,.979,.175,0xa2734e,Mat.Wood)
    f.box(s,2.973,-18.776,5.7,.129,.317,steel)
    f.box(s,2.894,-18.657,5.078,.044,.04,gold,Mat.Lamp)
    for(const a of [-1,0,1])f.box(s+a*2.625,1.928,-18.792,.077,1.772,.115,steel)
    const c=relative(deck,2.9333+i*5.86666,0,-2.969)
    canopy(b,c,2.912)
    for(const t of [-1.785,.459])chairs(b,relative(c,1.194,0,t),0)
  }
  // Open approach along the terrace, with a pair of real stair flights.
  for(const [a,d] of [[0,6.5],[8.5,25.5],[27.5,span]]){
    deck.box((a+d)/2,1,0,d-a,.055,.074,steel)
    deck.box((a+d)/2,.27,0,d-a,.043,.059,steel)
    deck.panel((a+d)/2,.57,0,d-a,.84,steel,Mat.Net)
    b.wall(deck,(a+d)/2,0,d-a,.058)
    for(let j=0;j<d-a;j++)deck.box(a+j,.5,0,.042,.999,.042,steel)
  }
  b.wall(deck,span/2,-5.994,span,.11)
  deck.box(span/2,.75,-6,span,1.55,.144,steel,Mat.Wood)
  for(const end of [0,span]){
    const g=relative(deck,end,0,-3,1)
    b.wall(g,0,0,6,.111)
    g.box(0,.569,0,6,1.133,.121,steel,Mat.Wood)
  }
  for(const s of [7.5,26.5]){
    const count=19,run=.291
    for(let i=0;i<count;i++){
      b.slab(deck,s,-(i+1)*h/(count+1),(i+.5)*run,2,run+.003,.106,0x605451,Mat.Metal)
    }
    for(const sign of [-1,1]){
      const x=s+sign
      for(const y of [-.208,.496,.99])b.rod(deck.at(x,y,0),deck.at(x,y-h,run*count),y<0?.11:.033,steel,5)
      for(let i=0;i<=count;i++)deck.upright(x,-h*i/count-.197,run*i,1.19,.025,steel)
      b.access.fence(deck.at(x,0,0),deck.at(x,0,count*run),.057)
    }
  }
  f.box(44,2.28,-19.922,22.74,5.773,10.06,0xf0ede4,Mat.Plaster)
  f.box(43.99,5.297,-19.87,22.92,.323,10.34,0x594e47,Mat.Slab)
  f.box(44,2.248,-14.89,21.33,3.96,.271,0x785e4a,Mat.Wood)
  for(let i=0;i<7;i++){
    f.box(35.6+i*2.78,2.133,-14.677,2.58,2.575,.187,0x364248,Mat.ShopGlass)
    f.box(35.6+i*2.78,3.57,-14.534,2.735,.19,.78,wood)
  }
  b.wall(f,44,-19.922,22.74,10)
}

function pergola(b:Site,f:Frame){
  f.box(0,1.168,0,15.11,2.416,3.217,0xb7a393,Mat.Wood)
  b.wall(f,0,0,15.11,3.2)
  f.box(0,2.277,2.396,15.27,.166,1.696,0x714228,Mat.Wood)
  for(const t of [-1.67,3.05]){
    f.box(0,3.146,t,15.783,.213,.208,wood)
    for(const s of [-7.4,-3.73,0,3.73,7.4]){
      f.box(s,1.521,t,.161,3.236,.161,wood)
      b.post(f.at(s,0,t),.093)
    }
  }
  for(let i=0;i<19;i++)f.box(-7.6+.843*i,3.35,.854,.182,.198,5.95,wood,Mat.Wood)
  for(const s of [-6.016,0,6.016]){
    f.box(s,2.781,3.068,.63,.057,.37,0xffdfad,Mat.Lamp)
    f.box(s,2.977,3.068,.054,.34,.07,steel)
  }
}

export function beachClub(b:Site,f:Frame){
  terrace(b,f)
  // A virtual event-day arrangement. Clear central aisle from shore to court.
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    if((i===1&&j===0)||(i===3&&j===5))continue
    const s=22.02+4.302*i,t=-10.21+j*4.084
    chairs(b,relative(f,s,.057,t),j===0||j===5?2:(i+j)%2)
  }
  pergola(b,relative(f,4.33,0,14.256,2))
  // Pale shade cloth hung from timber poles, across the sand.
  for(let i=0;i<4;i++){
    const s=15.139+i*6.849
    f.upright(s,.03,14.94,3.42,.094,wood)
    b.post(f.at(s,0,14.94),.082)
    if(i%2===0){
      f.upright(s+3.419,.025,9.229,3.026,.084,wood)
      b.post(f.at(s+3.419,0,9.229),.087)
      for(const sign of [-1,1]){
        const a=s+(1-sign)*3.4245
        b.triangle(f.at(s+3.419,3.025,9.229),f.at(a,3.443,14.94),f.at(s+3.419,2.691,14.94),0xf7e9c6)
      }
    }
  }
  const gate=relative(f,-9.41,0,0,-1)
  for(const i of [-1,1]){
    gate.box(i*2.512,1.902,0,.426,3.862,.482,steel)
    b.post(gate.at(i*2.51,0,0),.243)
  }
  gate.box(0,3.497,.011,5.617,.924,.517,0x574039,Mat.Wood)
  letters(gate,'UAIFFEL',0,3.512,.291,3.255,.579,.073,0xffe6bb)
  // Low glass balustrade between the darker court and light sand. Split for walking.
  for(const t of [-4.117,4.117]){
    const rail=relative(f,7.138,0,t,1)
    rail.box(0,.938,0,5.38,.048,.051,steel)
    rail.box(0,.171,0,5.399,.229,.106,steel)
    rail.panel(0,.592,0,5.329,.643,steel,Mat.Net)
    for(let j=0;j<=5;j++)rail.upright(-2.677+j*1.068,.125,0,.838,.024,steel)
    b.wall(rail,0,0,5.33,.05)
  }
  const net=relative(f,42.31,0,0,1)
  for(const s of [-9,9]){
    net.upright(s,.056,0,2.683,.068,steel)
    b.post(net.at(s,0,0),.069)
  }
  net.box(0,2.315,0,18,.087,.035,cloth)
  net.panel(0,1.939,0,18,.753,steel,Mat.Net)
}
