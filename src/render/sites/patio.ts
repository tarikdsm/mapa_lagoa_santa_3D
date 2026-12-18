import { type Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { bottle } from './dining.ts'
import type { Site } from './site.ts'

const ivory=0xeee9d7, red=0xc82f19, wood=0x764224, steel=0x343d38, gold=0xecb137

export function parasol(f:Frame,c:number,y=2.219,r=1.548,fringe?:number){
  const b=f.b,peak=f.at(0,y+.461,0),pole=0x473825
  f.upright(0,.74,0,y-.271,.031,pole,8,.029)
  f.upright(0,y+.439,0,.066,.061,pole)
  const corner=(i:number,h=0)=>f.at(r*Math.cos(i*Math.PI/4),y+h,r*Math.sin(i*Math.PI/4))
  for(let j=0;j<8;j++){
    const fabric=tint(c,j%2===0?.936:1)
    b.triangle(corner(j),corner(j+1),peak,fabric)
    b.quad(corner(j),corner(j,-.144),corner(j+1,-.144),corner(j+1),fringe??fabric)
    b.rod(corner(j,-.028),f.at(0,y+.414),.013,pole,4)
    const u=Math.PI*j/4
    b.rod(f.at(r*.54*Math.cos(u),y+.144,r*.54*Math.sin(u)),f.at(0,y-.368),.012,pole,4)
  }
}

function seat(b:Site,f:Frame,c:number,folding=false){
  if(folding){
    f.box(0,.419,0,.405,.046,.407,c,Mat.Wood)
    f.box(0,.772,-.25,.433,.163,.045,c,Mat.Wood)
    for(const s of [-.182,.182]){
      b.rod(f.at(s,0,.205),f.at(s,.813,-.242),.03,c,4)
      b.rod(f.at(s,0,-.219),f.at(s,.459,.164),.025,c,4)
    }
  }else{
    f.box(0,.422,0,.402,.051,.404,c)
    for(const d of [-1,1]){
      for(const h of [-1,1])b.rod(f.at(.213*d,0,h*.217),f.at(.178*d,.41,h*.167),.029,c,4,.036)
      f.box(d*.208,.559,0,.042,.061,.354,c)
      b.rod(f.at(.177*d,.42,.148),f.at(.212*d,.561,.152),.019,c,4)
    }
    for(let j=-3;j<=3;j++)b.rod(f.at(.057*j,.412,-.166),f.at(.067*j,.789,-.244+.006*j*j),.018,c,4,.026)
    f.box(0,.792,-.208,.464,.088,.052,c)
  }
  b.post(f.at(0,0,-.032),.236)
}

export function patioTable(b:Site,f:Frame,kind:number,j:number,againstWall=false){
  const c=kind===0?ivory:kind===1?red:wood
  const cover=kind===2?0xdbcdb2:c
  for(const d of [-1,1])for(const h of [-1,1])f.box(.301*d,.35,.292*h,.063,.704,.064,c)
  f.box(0,.733,0,.747,.067,.764,cover,kind===3?Mat.Wood:0)
  b.solid(f,0,0,.736,.746)
  const n=kind===2?2:4
  for(let i=againstWall?1:0;i<n;i++){
    const g=relative(f,0,0,0,4*i/n)
    seat(b,relative(g,0,0,-.702,Math.sin(i*4.3+j)*.069),c,kind>=2)
  }
  if(j%3===0){
    f.box(.191,.835,-.192,.163,.128,.114,steel)
    f.box(.191,.898,-.192,.149,.036,.083,ivory)
    bottle(f,-.124,.767,-.176,red,.184)
    bottle(f,-.221,.767,-.176,gold,.159)
  }
}
