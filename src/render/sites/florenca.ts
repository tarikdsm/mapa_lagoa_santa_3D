import { Frame, Mat, tint } from '../batch.ts'
import { letters } from './letters.ts'
import { prism, type Pair } from './masonry.ts'
import type { Site } from './site.ts'

// Corner of R. José Salomão Filho, visible behind the planters at the museum.
// Keep the four unequal edge bearings and height of the source envelope.
const ring:Pair[]=[[-592.5,-1641.7],[-580.8,-1648.4],[-568.5,-1632.5],[-584.6,-1626.4]]
const mortar=0xe7e3ce,frame=0xa9b59a,band=0x88925a,ink=0x26383e
function windowGrid(f:Frame,s:number,y:number,cols:number,rows:number,step=.518){
  const w=cols*step,h=.494*rows
  f.box(s,y,.028,w+.083,h+.077,.061,0x666755)
  f.panel(s,y,.065,w,h,0x799199,Mat.Glass)
  for(let j=0;j<=cols;j++)f.box(s-w*.5+j*step,y,.089,.034,h,.051,frame)
  for(let i=0;i<=rows;i++)f.box(s,y-h*.5+i*.494,.095,w+.046,.031,.054,frame)
  f.box(s,y-h*.5-.045,.089,w+.149,.059,.192,0xb2aa91)
}
function marquise(f:Frame,s:number,y:number,w:number,d:number){
  f.box(s,y,d*.46,w,.262,d*1.081,0x586247)
  for(let j=0;j<3;j++)f.box(s,y+j*.121-.071,d*.52,w+.07,.061,d*1.042,0xc2c49a)
  for(const k of [-1,1]){
    f.b.rod(f.at(s+k*w*.436,y+.083,d*.847),f.at(s+k*w*.436,y+.908,0),.026,ink)
  }
}
function entrance(f:Frame,s:number){
  f.box(s,1.12,.029,4.58,3.032,.189,0x4f4132)
  f.panel(s,1.38,.158,4.137,2.424,ink,Mat.ShopGlass)
  for(const j of [-2,-1,0,1,2])f.box(s+.991*j,1.373,.192,.083,2.446,.083,0x617564)
  f.box(s,-.289,.212,4.297,.917,.421,0xb05d35)
  f.box(s,-.376,.519,4.369,.717,.211,0x948575)
  f.box(s,-.502,.742,4.432,.624,.262,0xb49669)
  marquise(f,s,2.91,5.143,2.086)
  const tip=(r:number,z:number,i:number)=>f.at(s+1.84*r*Math.cos(i*Math.PI/24),3.607+.566*r*Math.sin(i*Math.PI/24),z)
  for(let j=0;j<48;j++){
    f.b.quad(tip(1,2.163,j),tip(1,2.163,j+1),tip(1,1.974,j+1),tip(1,1.974,j),0x8c4735)
    f.b.quad(tip(1,2.163,j),tip(1,2.163,j+1),tip(.918,2.193,j+1),tip(.918,2.193,j),0xf99373,Mat.Enamel)
    f.b.triangle(tip(.918,2.193,j),tip(.918,2.193,j+1),tip(0,2.193,0),0xb5323a,Mat.Enamel)
    f.b.triangle(tip(1,1.974,j),tip(1,1.974,j+1),tip(0,1.974,0),0x903036)
  }
  letters(f,'FLORENÇA',s,3.611,2.211,2.518,.341,.022,0xffeedc)
  for(const k of [-1,1])f.box(s+k*1.284,3.198,2.01,.077,.571,.077,ink)
}

export function florenca(b:Site){
  const g=new Frame(b,0,33.57,0,1,0)
  prism(g,ring.map(([x,z])=>[x,-z]),-1.46,13.86,mortar,Mat.Plaster,0xada894,Mat.Metal)
  g.box(-582.561,14.677,1642.16,2.775,1.64,2.294,0xb7b29f,Mat.Plaster)
  for(let i=0;i<4;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],w=Math.hypot(u-x,v-z)
    const f=new Frame(b,x,33.57,z,(u-x)/w,(v-z)/w)
    f.box(w*.5,14.05,0,w+.128,.399,.183,mortar,Mat.Plaster)
    f.box(w*.5,.289,.012,w,1.973,.049,0xb4a390,Mat.Plaster)
    for(let j=0;j<4;j++)f.box(w*.5,13.35+.202*j,.171,w+.343,.119,.563,j%2?0xb9c185:band)
    if(i===1){
      for(const y of [4.85,7.986,11.122]){
        for(const s of [2.589,6.553,10.554])windowGrid(f,s,y,6,3)
        for(let j=0;j<5;j++){
          const cols=5+j,step=.598
          windowGrid(f,w-.742-cols*step*.5,y+j*.574-1.174,cols,1,step)
        }
      }
      for(const s of [2.992,7.761,12.303])windowGrid(f,s,1.766,7,2)
      marquise(f,7.46,3.218,15.58,1.754)
      entrance(f,w-2.976)
    }else if(i===2){
      for(let j=0;j<4;j++)for(const y of [1.86,4.81,7.935,11.06])
        windowGrid(f,w*(j+.5)/4,y,6,y<2?2:3)
      marquise(f,w/2,3.218,w+.486,1.58)
    }else{
      for(let j=0;j<3;j++)windowGrid(f,w*(j+.5)/3,11.288,3,2)
      f.box(.399,6.32,.069,.128,14.037,.126,tint(frame,.88))
    }
  }
}
