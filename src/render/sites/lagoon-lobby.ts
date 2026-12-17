import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { type Site } from './site.ts'
import { chair, elevator } from './terrace.ts'
import { clockFace, pot } from './tower.ts'

const oak=0x825339,copper=0xa28863,black=0x242526,light=0xebe0cc
const width=4.113,h=3.517

function counter(b:Site,g:Frame){
  const f=relative(g,-1.672,0,-13.552)
  f.box(0,.527,0,4.037,1.056,.844,0x9f9180,Mat.Marble)
  f.box(0,.032,0,4.144,.083,.927,black)
  for(let j=-2;j<=2;j++)f.box(j*.781,.517,.432,.024,.884,.023,0x735b45)
  f.box(0,1.079,0,4.217,.079,1.047,black,Mat.Marble)
  b.wall(f,0,0,4.214,.989)
  for(const s of [-1.137,1.182]){
    f.box(s,1.271,-.117,.093,.339,.102,black)
    f.box(s,1.442,-.071,.559,.383,.061,black)
    f.box(s,1.447,-.108,.515,.342,.006,0x5f8696,Mat.Lamp)
    f.box(s-.331,1.14,.29,.28,.063,.184,0xc7c4ba)
  }
  f.upright(.073,1.103,.132,.213,.129,0x58362c,10,.104)
  for(let j=0;j<9;j++){
    const theta=j*1.98,u=.16*Math.sin(theta),v=.12*Math.cos(theta)
    const top=f.at(.073+u,1.47+.082*Math.sin(14*j),.133+v)
    b.rod(f.at(.073,1.244,.133),top,.007,0x657434,5)
    b.rod(top,[top[0],top[1]+.076,top[2]],.046,j%3?0xb53721:0xeb7e22,6,.067,0,true)
  }
  const wall=relative(g,0,0,-17.272)
  wall.box(0,1.704,-.094,8.205,3.621,.183,0x744837,Mat.Wood)
  b.wall(wall,0,0,8.27,.25)
  for(let i=0;i<4;i++){
    const x=1.93-i*1.277
    clockFace(b,relative(wall,x,2.547,.04),.377,8.43+[4,3,0,-2][i])
    letters(wall,['LISBOA','LONDRES','BRASÍLIA','NOVA YORK'][i],x,1.986,.059,1.033,.099,.018,light)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*1.326
    wall.box(x,1.263,.172,1.286,.719,.241,0x898780,Mat.Glass)
    wall.box(x,.83,.266,1.343,.087,.473,copper)
  }
}

function lounge(b:Site,g:Frame){
  for(let i=0;i<3;i++){
    const a=relative(g,width-.923,0,-2.216-1.992*i)
    a.upright(0,.003,0,.037,.319,0xb6b4ad,16)
    a.upright(0,.036,0,.947,.042,0xb6b4ad,8)
    a.upright(0,.98,0,.079,.407,0xc48d55,19,.395,Mat.Wood)
    b.post(a.at(0,0),.411)
    for(const j of [-1,1]){
      const x=-.166,t=.718*j
      a.upright(x,.019,t,.034,.213,0xa6a89f,14)
      a.upright(x,.032,t,.652,.035,0xa6a89f,8)
      a.upright(x,.682,t,.096,.221,0xb49979,14,.242,Mat.Canvas)
      b.post(a.at(x,0,t),.199)
    }
    chair(b,relative(g,-width+1.026,0,-4.061-i*.951,1),0xad8565)
  }
  g.upright(-width+1.13,0,-9.61,.702,.316,black,12,.124)
  g.upright(-width+1.13,.672,-9.61,.072,.511,oak,16)
  b.post(g.at(-width+1.13,0,-9.61),.495)
  pot(b,relative(g,-width+.652,0,-2.762),.326,1.003,971,0x342a2d)
  const tv=relative(g,-width+.149,0,-5.121,1)
  tv.box(0,h*.5,0,3.012,h,.187,oak,Mat.Wood)
  tv.box(0,1.896,.147,1.628,.918,.118,black)
  tv.panel(0,1.896,.214,1.584,.877,0x475b61,Mat.MirrorGlass)
  tv.box(0,.896,.302,2.879,.192,.5,oak,Mat.Wood)
  const a=relative(g,width-.11,0,-4.714,-1)
  a.box(0,1.897,0,3.764,1.961,.119,light,Mat.Canvas)
  for(let j=-4;j<=4;j++){
    a.box(0,1.911+j*.193,.074,3.717,.187,.019,
      [0xd3c5ab,0xb09c85,0x806657,0x705340,0xbe662e,0xce8053,0xc7b198,0x9c8668,0x855744][j+4],Mat.Canvas)
  }
  b.wall(tv,0,.157,3.006,.588)
  const bench=relative(g,2.747,0,-9.591,-1)
  bench.box(0,.243,0,2.347,.473,.736,0x393735,Mat.Canvas)
  b.wall(bench,0,0,2.312,.747)
}

export function lagoonLobby(b:Site,f:Frame){
  const g=relative(f,-5.684,0,0)
  b.slab(g,0,0,-8.734,width*2,17.504,1.266,0xd6bf9e,Mat.Marble)
  for(const side of [-1,1]){
    const a=relative(g,side*width,0,-8.726,side)
    a.box(0,h*.5,0,17.64,h,.194,light,Mat.Plaster)
    a.box(0,.073,-.107,17.451,.141,.042,0x694538)
    b.wall(a,0,0,17.43,.185)
    // Each leaf has slid behind the fixed panel. A 2.8 m clear entrance remains.
    for(let i=0;i<2;i++){
      const x=side*(2.046+i*1.303)
      const t=.019-i*.078
      b.glass.quad(g.at(x-.631,.071,t),g.at(x+.631,.071,t),g.at(x+.631,h-.013,t),
        g.at(x-.631,h-.013,t),0xa2c1c4,Mat.Crystal)
      g.box(x,1.096,t,1.282,.054,.057,0x9e9d9b)
      for(const j of [-1,1])g.box(x+j*.636,h*.5,t,.063,h,.067,0x403f3a)
    }
    b.wall(g,side*2.737,0,2.692,.153)
    const x=1.392*side
    b.rod(g.at(x,1.02,.131),g.at(x,1.759,.131),.024,0xb8b5ab,7)
    for(const y of [1.05,1.731])b.rod(g.at(x,y,-.015),g.at(x,y,.134),.021,0xb8b5ab,6)
    for(let j=0;j<8;j++){
      const z=-1.033-j*2.147
      g.upright(side*3.579,h-.052,z,.069,.091,0xffe2a9,11,.113,Mat.Lamp)
    }
  }
  g.box(0,3.496,-8.713,width*2,.118,17.407,0xeee6da)
  b.glass.quad(g.at(-1.41,2.522),g.at(1.41,2.522),g.at(1.41,3.417),g.at(-1.41,3.417),0x8bacae,Mat.Crystal)
  g.box(0,2.527,0,width*2,.077,.099,black)
  for(let j=0;j<4;j++){
    g.box(.903,h-.093,-3.111-j*3.577,.694,.049,.738,0xfff9e1,Mat.Lamp)
    g.box(.903,h-.056,-3.111-j*3.577,.804,.076,.843,0xa49b8e)
  }
  counter(b,g)
  lounge(b,g)
  elevator(b,relative(g,width-.106,0,-13.187,-1),'T','ROOFTOP')
}
