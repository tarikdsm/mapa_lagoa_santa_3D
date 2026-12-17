import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { type Pair } from './masonry.ts'
import { type Site } from './site.ts'
import { balustrade, cafeTable, elevator, ladder, lounger, plunge, sunshade } from './terrace.ts'
import { fins, pot, railStair } from './tower.ts'

const edge=0x302b2d,deck=0x9f603b,lower=0xe9dcca
const height=1.293
const stairT=-21.872

function raisedDeck(b:Site,f:Frame){
  const g=relative(f,0,height,0)
  const left=21.949,right=11.246,east=-23.878,west=-7.514
  const pool:Pair[]=[[15.402,-20.391],[20.388,-20.391],[20.388,-10.094],[15.402,-10.094]]
  plunge(b,g,[[left,east],[right,east],[right,west],[left,west]],pool,1.163,0x1c98c5)
  const wood=(s0:number,s1:number,t0:number,t1:number)=>{
    const n=Math.ceil((s1-s0)/.139),pitch=(s1-s0)/n
    for(let j=0;j<n;j++){
      const x=s0+(j+.5)*pitch
      const d=pitch*.487
      b.quad(g.at(x-d,.021,t0),g.at(x+d,.021,t0),g.at(x+d,.021,t1),g.at(x-d,.021,t1),
        tint(deck,.993+.08*Math.sin(j*112.31)+.091*Math.cos(.82*j)),Mat.Wood,1/6,t1-t0,j/6,t0)
    }
  }
  wood(right,15.181,east,west)
  wood(20.612,left,east,west)
  wood(15.181,20.612,east,-20.614)
  wood(15.181,20.612,-9.88,west)
  for(const i of [-1,1]){
    const v=i>0?east:west
    f.box((left+right)*.5,height/2,v,left-right,height,.062,0x9c6546,Mat.Wood)
    balustrade(b,relative(g,(left+right)*.5,0,v),left-right,1.55)
    for(let j=0;j<7;j++)g.upright(i<0?15.207:20.588,.013,-20.04+j*1.56,.015,.054,0xffdfb1,11,.057,Mat.Lamp)
  }
  for(const [s,t0,t1] of [[left,east,west],[right,east,stairT-1.117],[right,stairT+1.117,west]]){
    const side=relative(f,s,0,(t0+t1)*.5,1)
    side.box(0,.638,0,t1-t0,1.281,.138,0x8c5538,Mat.Wood)
    for(let k=0;k<8;k++)side.box(0,k*.158+.062,0,t1-t0,.149,.155,tint(deck,.841+k*.036))
    balustrade(b,relative(side,0,height,0),t1-t0,s===left?1.595:1.134)
  }
  for(let j=0;j<6;j++)lounger(b,relative(g,12.496,.023,-9.169-2.018*j,1),0x302b2d)
  for(let j=0;j<3;j++)lounger(b,relative(g,16.474+j*1.49,.023,-22.253),0x36333a)
  ladder(b,relative(g,15.401,.003,-19.294,1))
  railStair(b,relative(f,right-2.379,0,stairT,1),2.234,8,height,2.382,0x8c5538,true,Mat.Wood)
}

function bar(b:Site,f:Frame){
  const g=relative(f,4.462,0,-6.884,2)
  g.box(0,1.608,-.352,7.897,3.217,.742,0xe6ddd1,Mat.Plaster)
  g.box(0,1.821,.021,6.146,1.458,.105,0x312424)
  g.box(0,.509,1.442,6.362,1.027,.922,0x826143,Mat.Wood)
  fins(g,0,1.906,.073,6.36,.891,47,0x6d4c36,.095)
  g.box(0,1.05,1.427,6.584,.091,1.343,0x302a27,Mat.Marble)
  b.wall(g,0,1.431,6.508,1.309)
  for(let j=0;j<3;j++){
    const y=1.207+j*.415
    g.box(0,y,.172,5.895,.045,.25,0x784630)
    g.box(0,y+.026,.238,5.749,.013,.051,0xffc288,Mat.Lamp)
    for(let i=0;i<20;i++){
      const x=(i-9.5)*.275,r=i%3===1?.048:.041
      const c=[0x9e6049,0x4d5427,0x789c9b,0x755434,0x983821][(i+2*j)%5]
      g.upright(x,y+.031,.173,.217,r,c,7,r*.81)
      g.upright(x,y+.236,.173,.086,r*.443,c,7)
      g.upright(x,y+.079,.172,.083,r*1.074,0xddc692,7)
    }
  }
  g.box(0,2.929,1.177,7.989,.174,3.273,0x544033,Mat.Wood)
  for(const i of [-1,1]){
    g.box(i*3.663,1.462,2.712,.157,2.902,.176,edge)
    b.post(g.at(i*3.663,0,2.712),.093)
    g.box(i*2.069,2.761,1.099,1.078,.036,.271,0xfde8ba,Mat.Lamp)
  }
  g.box(0,2.913,2.795,7.98,.494,.09,0x254446)
  letters(g,'ROOFTOP LAGOON',0,2.919,2.857,5.79,.271,.017,lower)
  for(let j=-2;j<3;j++){
    const x=1.117*j
    g.upright(x,0,2.609,.064,.203,edge,12)
    g.upright(x,.022,2.609,.704,.039,0x8d8b7f,8)
    g.upright(x,.693,2.609,.116,.19,0xb47444,14,.213,Mat.Canvas)
    b.post(g.at(x,0,2.609),.197)
  }
}

/** The long axis of the pool points towards the eastern hills. The sun
 * loungers face the morning light. The bar sits on the lower tiled floor. */
export function lagoonRoof(b:Site,f:Frame){
  const low=-31.576,high=-6.251,end=22.471
  b.slab(f,end*.5,0,(low+high)*.5,end,high-low,.142,lower,Mat.Stone)
  for(const t of [low,high]){
    const g=relative(f,end*.5,0,t)
    g.box(0,.534,0,end,1.068,.229,lower,Mat.Plaster)
    g.box(0,1.082,0,end,.076,.293,0xcbc4ad,Mat.Marble)
    b.wall(g,0,0,end,.22)
    for(let i=0;i<6;i++)g.box((i-2.5)*3.69,.767,t===high?-.139:.139,.347,.113,.08,0xffda90,Mat.Lamp)
  }
  for(const x of [.109,end-.112]){
    const g=relative(f,x,0,(low+high)*.5,1)
    g.box(0,.529,0,high-low,1.066,.218,lower,Mat.Plaster)
    b.wall(g,0,0,high-low,.217)
  }
  f.box(.101,1.962,-18.983,.198,3.956,25.231,0xdddaca,Mat.Plaster)
  elevator(b,relative(f,.204,0,-14.191,1),'C','RECEPÇÃO')
  raisedDeck(b,f)
  bar(b,f)
  for(let i=0;i<5;i++){
    const s=2.31+i*4.405
    cafeTable(b,relative(f,s,0,-28.951,.31+i*.1),4,edge)
    if(i%2) sunshade(b,relative(f,s+.713,0,-28.466),3.546,0xe5d8b9,2.186,8)
    if(i<4)pot(b,relative(f,s+2.035,0,-30.602),.43,1.052,54+i,0xbdafa2)
  }
  for(let i=0;i<3;i++){
    const s=[3.237,6.144,9.455][i]
    cafeTable(b,relative(f,s,0,-17.204,.196),3,edge)
    if(i!==1)sunshade(b,relative(f,s+.313,0,-16.364),3.07,0xe7d9bd,2.088,8)
  }
  for(let j=0;j<3;j++)pot(b,relative(f,11.309+3.338*j,0,-24.603),.429,1.063,7+j,0x8c887b)
  pot(b,relative(f,1.048,0,-11.879),.438,.831,3)
}
