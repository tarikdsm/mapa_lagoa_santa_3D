import { Frame, Mat, tint, type V } from '../batch.ts'
import { bench, palm } from '../furniture.ts'
import { arch, relative, roofPlane, sash } from './details.ts'
import { counter, gallery, pottery, wicker } from './galeria.ts'
import { fumaca } from './fumaca.ts'
import { letters } from './letters.ts'
import { platform } from './plaza.ts'
import type { Site } from './site.ts'

const axis=[-2575.25,1389.9,.986682122355528,.162660349882789] as const
const red=0x994234,iron=0x34302e,mahogany=0x693e2d,pearl=0xebe3d2,blue=0x437094
export function marketPoint(s:number,t:number):V{
  const [x,z,u,v]=axis
  return [x+s*u+t*v,0,z+s*v-t*u]
}

function shutter(g:Frame,x:number,y:number,w:number,h:number,c:number,t:number){
  g.box(x,y,t,w+.22,h+.178,.152,c,Mat.Wood)
  g.box(x,y,t+.082,w,h,.059,0x372e21)
  const n=Math.round(w/.137)
  for(let i=0;i<n;i++)g.box(x+w*((i+.5)/n-.5),y,t+.138,w/n-.009,h-.037,.065,tint(c,.88+.12*(i%2)),Mat.Wood)
  for(const k of [-1,1])g.box(x,y+k*.431*h,t+.187,w-.046,.104,.054,c,Mat.Wood)
}

// Shallow scenic houses applied against a separate industrial wall. Local
// references show closed blue shutters, exposed brick and projecting tiles.
function row(b:Site,f:Frame){
  const base=0xe6d4b0
  const fronts=[
    [-24.917,-19.993,4.09,0xd5c0a3,blue,1],
    [-19.993,-15.792,3.824,0xe2ccad,0x728052,1],
    [-15.792,-10.369,3.62,0xdaccb8,0x594342,0],
    [-10.369,-5.354,3.696,base,0x913b31,0],
    [-5.354,-2.584,3.43,pearl,blue,0],
    [2.584,7.863,3.492,pearl,blue,0],
    [7.863,12.67,4.13,0xd7aca0,0x773832,1],
    [12.67,17.545,3.839,base,0x6c7352,0],
    [17.545,22.574,3.74,0xe8d4a1,0x62483c,1]
  ]
  for(const [i,[a,d,h,c,trim,peak]] of fronts.entries()){
    const w=d-a,g=relative(f,(a+d)*.5,0,.352+.174*Math.sin(i*1.98))
    const eave=h-(peak?.778:.211)
    g.box(0,eave*.5,-.101,w,eave,.207,c,Mat.Plaster)
    g.box(0,.096,.028,w,.254,.096,tint(c,.68),Mat.Stone)
    b.wall(g,0,0,w,.226)
    for(const k of [-1,1])g.box(k*(w*.5-.067),eave*.5,.068,.155,eave,.166,trim,Mat.Wood)
    if(peak){
      g.b.triangle(g.at(-w*.5,eave,0),g.at(w*.5,eave,0),g.at(0,h+.29,0),c,Mat.Plaster,[0,0,w,0,w*.5,1.081])
      for(const k of [-1,1])roofPlane(g,0,h+.338,k*(w*.5+.224),eave+.026,-.81,.681,0xb4623d)
      g.b.rod(g.at(0,h+.365,-.733),g.at(0,h+.365,.771),.131,0xbc6643,9,.132,Mat.Plain,true)
    }else{
      const r=relative(g,0,0,0,-1)
      roofPlane(r,-.756,eave+.433,.66,eave-.054,-w*.5-.067,w*.5+.067)
    }
    for(let j=0;j<6;j++){
      const s=w*((j+.5)/6-.5)
      const y=eave+(peak?.951*(1-2*Math.abs(s)/w):0)
      b.rod(g.at(s,y-.514,0),g.at(s,y-.083,.516),.04,mahogany,4)
      b.rod(g.at(s,y-.089,0),g.at(s,y-.086,.517),.04,mahogany,4)
    }
    if(i===3){
      for(const k of [-1,0,1])shutter(g,k*1.393,1.16,.867,2.144,trim,.117)
      letters(g,'ARMAZÉM',0,2.722,.144,3.423,.46,.029,iron)
    }else if(i===4||i===5){
      for(const s of i===4?[0]:[-1.211,1.211]){
        g.box(s,1.264,.142,1.141,2.347,.124,trim)
        g.box(s,1.286,.224,.942,2.283,.113,0x524332,Mat.Wood)
        arch(g,s,2.229,.242,.566,.59,2.99,.11,c,trim,.097,12)
      }
    }else{
      const side=i%2===0?1:-1
      shutter(g,-.889*side,1.191,.994,2.204,trim,.114)
      shutter(g,side*.876,1.828,.881,1.112,trim,.124)
      g.box(-.89*side,.061,.332,1.447,.189,.711,0xae6b55,Mat.Stone)
      for(const [k,x,y] of [[0,1.848,.325],[1,1.691,.469],[0,.089,1.248],[0,-1.776,2.211]]){
        g.panel(side*x,y,.036,.322+.218*k,.156,0xb57f61,Mat.Brick)
      }
      if(i%2)pottery(g,1.711,0,.491,.225,0x935643)
    }
  }
  // Gabled station at the eastern end, portal at the other end of the row.
  const station=relative(f,28.8,0,.158)
  station.box(0,3.195,0,12.36,6.39,.332,red,Mat.Plaster)
  station.b.triangle(station.at(-6.174,6.366,.161),station.at(6.174,6.366,.161),
    station.at(0,8.766,.161),red,Mat.Plaster,[0,0,12.348,0,6.17,2.4])
  for(const k of [-1,1]){
    roofPlane(station,0,8.828,k*6.446,6.401,-5.366,.793)
    for(const n of [1,2])sash(station,k*n*2.21,1.844,.267,1.145,2.216,pearl,pearl,3,4)
  }
  station.box(0,4.829,.257,10.52,1.113,.161,pearl,Mat.Plaster)
  letters(station,'LAGOA SANTA',0,4.855,.369,8.748,.61,.043,red)
  shutter(station,0,1.331,1.47,2.562,mahogany,.289)
  b.wall(station,0,0,12.36,.382)
  for(const s of [-23.33,-15.62,-8.94,9.116,16.21,24.56,32.473]){
    palm(b,...f.at(s,-.263,2.647),4.746+.641*Math.sin(s),Math.round((s+28)*141))
    b.post(f.at(s,0,2.647),.155)
    f.upright(s,-.092,2.647,.154,.463,0x7d8850,11,.454,Mat.Grass)
  }
}

function hall(b:Site,f:Frame){
  platform(b,f,[[-35.02,0],[35.02,0],[35.02,-10],[36.153,-10],[36.153,-59.625],
    [28,-59.625],[28,-65.795],[-35.02,-65.795]],0,.813,0xcac0ac,Mat.Marble)
  // Thick walls with four entrances. Solid lintels don't stop pedestrians.
  const wall=(g:Frame,left:number,right:number,open:number[][],h=6.901,c=0x9e846e)=>{
    let from=left
    for(const [a,d] of [...open,[right,right]]){
      if(a>from){
        const x=(from+a)/2,w=a-from
        g.box(x,h/2-.111,-.138,w,h+.222,.276,c,Mat.Plaster)
        g.box(x,.321,.012,w,.717,.066,0x96765c,Mat.Brick)
        g.panel(x,1.988,-.278,w,3.986,0xe1d9c7,Mat.Plaster)
        b.wall(g,x,-.138,w,.279)
      }
      if(d>a){
        g.box((a+d)/2,(h+3.878)/2,-.138,d-a,h-3.878,.276,c,Mat.Plaster)
        arch(g,(a+d)/2,3.04,.043,(d-a)/2,.732,3.881,.373,c,0x693e2d,.109,19)
        for(const sign of [a,d])g.box(sign,1.532,.001,.219,3.066,.428,mahogany,Mat.Wood)
        g.box((a+d)/2,3.915,.016,d-a+.487,.135,.445,mahogany)
      }
      from=d
    }
  }
  wall(f,-35.02,35.02,[[-32.023,-27.354],[-2.581,2.581]],6.895,0xcfc2a1)
  f.box(0,5.603,-.042,70.103,2.675,.156,0x784e3c,Mat.Metal)
  f.box(-.64,4.661,.061,43.929,1.817,.123,0x6898af,Mat.Plaster)
  f.box(0,4.829,.212,16.33,1.511,.29,0x803329,Mat.Wood)
  letters(f,'MERCADÃO',0,5.077,.381,10.6,.751,.099,pearl)
  letters(f,'INTERNACIONAL',0,4.438,.38,6.491,.276,.027,0xeed09a)
  letters(f,'MERCADÃO',-29.448,5.049,.066,8.772,.855,.121,0xf5deb4)
  wall(relative(f,-35.02,0,0,-1),-65.795,0,[[-33.86,-28.774]])
  wall(relative(f,0,0,-65.795,2),-28,35.02,[[-2.9,2.9]])
  wall(relative(f,35.02,0,0,1),0,10.171,[])
  wall(relative(f,0,0,-10,0),34.979,36.153,[])
  wall(relative(f,36.153,0,0,1),10,59.625,[[28.638,33.826]])
  wall(relative(f,0,0,-59.625,2),-36.153,-28,[])
  const east=relative(f,36.155,0,-31.255,1)
  east.box(0,4.072,.953,8.341,.232,2.427,0x754434,Mat.Wood)
  east.box(0,4.583,.355,8.157,.969,.403,0x833329,Mat.Plaster)
  letters(east,'MERCADÃO',0,4.609,.609,6.268,.586,.043,pearl)
  for(const x of [-3.81,3.81]){
    east.box(x,1.86,1.753,.247,4.458,.241,mahogany,Mat.Wood)
    b.post(east.at(x,0,1.753),.161)
    east.box(x*.857,3.929,1.168,.743,.057,.109,0xffdfbb,Mat.Lamp)
    for(let j=0;j<(x>0?6:2);j++){
      const u=x*(1.913+j*1.011)
      sash(east,u,2.618,.082,2.414,1.317,0xd0bfa4,mahogany,4,3)
      east.box(u,3.472,.396,2.965,.124,.923,0x84543c,Mat.Wood)
    }
  }
  wall(relative(f,28,0,0,1),59.625,65.795,[])
  // Shallow industrial gables and profiled rafters, modelled on both sides.
  const y=6.889
  for(const [a,d,depth] of [[-35.02,-11.668,65.799],[-11.668,11.668,65.799],[11.668,35.024,59.625]]){
    const mid=(a+d)*.5,h=8.558
    for(const x of [a,d]){
      const roof=(s:number,r:number,u:number,v:number)=>b.quad(f.at(s,r,.039),f.at(u,v,.039),f.at(u,v,-depth-.049),f.at(s,r,-depth-.049),0xc6c3b6,Mat.Metal,12,depth)
      roof(x,y,mid,h)
      for(let j=0;j<9;j++){
        const t=-.4-j*(depth-.8)/8
        b.rod(f.at(x,y-.145,t),f.at(mid,h-.144,t),.101,iron,5)
        f.box((x+mid)*.5,6.526,t,Math.abs(x-mid),.087,.083,iron)
        for(let n=0;n<4;n++){
          const x0=x+(mid-x)*n/4,x1=x+(mid-x)*(n+1)/4
          b.rod(f.at(x0,6.536,t),f.at(x1,y+(h-y)*(n+1)/4-.116,t),.038,iron,4)
        }
      }
    }
    for(const t of [.006,-depth])b.triangle(f.at(a,y-.024,t),f.at(d,y-.024,t),f.at(mid,h,t),0x794d3b,Mat.Metal,[0,0,23.31,0,11.682,1.682])
    for(const s of [mid-4.04,mid+4.04]){
      f.box(s,6.368,-depth*.5,.08,.081,depth,iron)
      for(let j=0;j<10;j++)f.box(s,6.271,-depth*(j+.5)/10,.181,.048,1.703,0xfff2dd,Mat.Lamp)
    }
  }
  f.box(23.94,6.893,-62.71,9.582,.153,6.247,0xb5aea1,Mat.Metal)
  f.box(35.469,6.918,-34.82,1.486,.191,49.768,0xbebbad,Mat.Metal)
}

function trade(b:Site,f:Frame){
  // Cross aisle between the covered stalls and the outdoor exhibits.
  for(const side of [-1,1]){
    for(const s of [11.722,22.898])for(const t of [-6.183,-15.236,-24.449,-37.36,-54.5]){
      f.box(side*s,3.422,t,.212,6.844,.222,iron)
      b.post(f.at(side*s,0,t),.147)
    }
    for(let i=0;i<5;i++)counter(b,relative(f,5.137*side,0,-4.872-i*4.754,-side),i+(side===1?4:0))
    for(const s of [10.124,20.76,30.657]){
      for(const [a,d] of [[-26.433,-3.01],[-56.9,-36.54]]){
        const t=(a+d)/2,w=d-a
        const unit=relative(f,side*s,0,t,-side)
        unit.box(0,1.586,0,w,3.223,6.548,0xdecbaa,Mat.Plaster)
        unit.box(0,3.239,0,w+.33,.19,6.844,0x50453c,Mat.Slab)
        // A perimeter of thin fences keeps the full width of the aisles.
        for(const k of [-1,1]){
          b.wall(unit,0,k*3.268,w,.106)
          const end=relative(unit,k*w*.5,0,0,k)
          b.wall(end,0,0,6.506,.127)
          const g=relative(unit,0,0,k*3.338,k===1?0:2)
          for(let j=0;j<5;j++){
            const x=(j-2)*w/5
            g.panel(x,1.353,.056,w/5-.338,2.582,j%2===0?0x546465:0x967864,j%2===0?Mat.ShopGlass:Mat.Garage)
            g.box(x,2.839,.084,w/5-.162,.453,.176,[mahogany,0x214a4b,0x465876][j%3])
            g.box(x,2.572,.251,w/5-.56,.041,.133,0xffefca,Mat.Lamp)
          }
          end.box(0,1.797,.166,5.833,2.698,.181,0x675442,Mat.Wood)
          for(let j=-1;j<=1;j++)end.panel(j*1.786,1.543,.266,1.694,1.92,0x485d5f,Mat.ShopGlass)
        }
      }
    }
    for(const t of [-6,-12.5,-19,-25.5,-39,-49,-61])wicker(f,side*2.199,t,4.311,.334,6.54)
    b.wall(f,side*4.326,-15.193,.13,.13)
    for(const s of [9.9,20.573,30.12]){
      wicker(f,side*s,-31.291,4.873,.424,6.482)
      if(s>29)continue
      const seat=relative(f,side*s,0,-27.948,2)
      bench(seat);b.wall(seat,0,0,1.824,.6)
      pottery(seat,-1.576,0,0,.391,0x9d5f3f)
      b.post(seat.at(-1.576,0,0),.333)
    }
  }
  for(const [t,text] of [[-2.291,'EMPÓRIOS'],[-28.316,'MERCADÃO'] ] as const){
    f.box(0,4.164,t,5.726,1.134,.181,0x604435,Mat.Wood)
    for(const x of [-2.347,2.347])f.upright(x,4.621,t,1.966,.028,iron)
    letters(f,text,0,4.141,t+.115,4.776,.566,.059,0xfad7a0)
  }
}

export function mercadao(b:Site){
  const [x,z,u,v]=axis,f=new Frame(b,x,50.587,z,u,v)
  hall(b,f)
  row(b,f)
  trade(b,f)
  gallery(b,f)
  fumaca(b,f)
  b.paving(f,0,1.438,69.94,2.852,.137,0xb4865b,Mat.Paver,.767)
  b.paving(f,51.02,-31.216,29.621,5.26,.116,0xcdbfa6,Mat.Paver,.618)
}
