import { Frame, Mat, tint, type V } from '../batch.ts'
import { drawCar } from '../vehicles.ts'
import { mountCar, vehicleTypes } from '../../world/vehicle.ts'
import { relative } from './details.ts'
import { pane } from './daher.ts'
import { letters } from './letters.ts'
import { florencaShop } from './florenca-shop.ts'
import type { Site } from './site.ts'

const east=-1606.474,south=411.043,dx=.408343686131,dz=-.912828260954
const base=18.198,low=-18.378,high=18.734,depth=6.481,back=17.626
const grey=0x78746c,white=0xecebe1,dark=0x1e2125,aluminium=0x929296
const carmine=0xa42032,awning=0x91202a,red=0xb82632,glass=0x7495a1,paint=0xd3c9b9
const tile=0xd4cdbf,stone=0x25252a,iron=0x333036

export function florencaPoint(s:number,t:number):V{
  return [east+dx*s+dz*t,0,south+dz*s-dx*t]
}

/** Full-width fascia and exposed lamp brackets match the street-level
 * photograph from May 2026. The two logos are drawn in the local plane. */
function mark(b:Site,g:Frame,r:number){
  const rim=(i:number,size:number,h:number)=>{
    const a=2*Math.PI*i/48
    return g.at(r*size*Math.cos(a),.356*r*size*Math.sin(a),h)
  }
  for(let i=0;i<48;i++){
    b.triangle(g.at(0,0,.021),rim(i,.965,.021),rim(i+1,.965,.021),carmine)
    b.quad(rim(i,.955,.021),rim(i+1,.955,.021),rim(i+1,1,.021),rim(i,1,.021),paint)
  }
  letters(g,'FLORENÇA',0,.078*r,.027,r*1.671,r*.291,.027,white,0,.006,0,0,.078)
}

function fascia(b:Site,g:Frame){
  const w=high-low+.326
  g.box(0,3.919,.493,w,1.746,.294,carmine,Mat.Aluminium)
  for(const y of [3.049,4.782])g.box(0,y,.631,w,.036,.057,awning)
  for(let i=-7;i<8;i++)g.box(i*2.485,3.921,.646,.019,1.714,.011,awning)
  for(const [s,title,len] of [[-9.967,'PADARIA & LANCHONETE',13.354],[10.476,'SUPERMERCADO',9.571]] as const){
    letters(g,title,s-.032,3.869,.653,len,.639,.037,0x671f28,0,.032)
    letters(g,title,s,3.9,.688,len,.639,.049,white,0,.032,0,Mat.Neon)
  }
  mark(b,relative(g,1.111,3.911,.655),2.324)
  for(let i=-8;i<=8;i++){
    const s=2.11*i
    g.box(s,4.733,.354,.037,.564,.041,dark)
    g.box(s,5.002,1.131,.033,.036,1.584,dark)
    if(i%3!==1){
      const lamp=relative(g,s,4.999,1.883)
      lamp.box(0,-.113,0,.047,.256,.032,dark)
      lamp.box(0,-.251,.017,.361,.237,.098,iron)
      lamp.box(0,-.285,-.042,.298,.173,.024,white,Mat.Lamp)
    }
  }
  g.box(0,3.146,.155,w,.104,.902,grey,Mat.Metal)
  // Slightly sagging red awnings of unequal drop above each open bay.
  for(let i=0;i<13;i++){
    const s=low+.12+(i+.5)*(high-low-.24)/13
    const span=(high-low-.24)/13-.035
    const h=i===5?.634:i===11?.497:.221
    const p=(k:number,j:number)=>g.at(s+(k/12-.5)*span,3.079-h*j-.047*Math.sin(k*Math.PI/12)*j,.641+.118*j+.036*Math.sin(k*.446))
    for(let j=0;j<12;j++){
      b.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),tint(awning,.989+.089*Math.sin(j*1.7)),Mat.Canvas)
      b.rod(p(j,1),p(j+1,1),.011,paint,4)
    }
    if(i%2||i===4)letters(g,'ITAIPAVA',s,3.046-h*.61,.795,.656,.104,.007,paint,0,.035,0,0,.132)
  }
}

function hall(b:Site,g:Frame){
  const split=-7.36,right=5.058,left=1.37
  function room(a:number,z:number,p:number,q:number){
    const s=(a+z)/2,t=(p+q)/2,h=z-a,d=q-p
    b.slab(g,s,0,t,h,d,1.855,tile,Mat.FloorTile)
    g.box(s,3.135,t,h,.172,d,white,Mat.Cladding)
    g.box(s,3.501,t,h,.563,d,grey,Mat.Metal)
    for(let x=a+1.498;x<z-.674;x+=2.89)for(let v=q-1.014;v>p+.39;v-=2.228){
      g.box(x,3.011,v,1.211,.076,.277,aluminium)
      for(const k of [-1,1])g.box(x,2.961,v+k*.069,1.174,.043,.058,white,Mat.Lamp)
    }
  }
  room(low,split,-right,0)
  room(split,high,-depth,0)
  room(left,high,-back,-depth)
  for(const [s,a,z] of [[low+.105,-right,0],[split+.105,-depth,-right],[left+.105,-back,-depth],[high-.105,-back,0]]){
    g.box(s,2.032,(a+z)/2,.21,4.15,z-a,paint,Mat.Plaster)
    b.access.fence(g.at(s,0,a),g.at(s,0,z),.105)
  }
  for(const [a,z,t] of [[low,split,-right],[split,left,-depth],[left,high,-back]]){
    g.box((a+z)/2,2.029,t+.095,z-a,4.17,.19,white,Mat.Plaster)
    b.wall(g,(a+z)/2,t+.095,z-a,.19)
  }
  // Raised roof and clerestory over the café end.
  g.box(-13.149,4.841,-2.461,10.418,2.14,4.666,grey,Mat.Plaster)
  for(let k=0;k<3;k++){
    const s=-16.342+3.168*k
    g.box(s,5.066,-.12,2.51,.75,.097,dark)
    for(let j=-1;j<=1;j++)g.box(s+.818*j,5.058,-.061,.771,.651,.051,glass,Mat.Glass)
  }
  g.box(-13.191,5.921,-2.303,10.551,.171,5.148,aluminium,Mat.Metal)
  for(let j=0;j<2;j++){
    const a=1.956+j*8.22
    for(let k=0;k<7;k++)for(let i=0;i<5;i++){
      const s=a+k*1.127,t=-16.243+i*2.053
      g.box(s,3.923,t,1.093,.154,2.012,dark,Mat.Aluminium)
      g.box(s,4.01,t,1.055,.029,1.945,0x353f4b,Mat.Solar)
    }
  }
}

function entrance(b:Site,g:Frame){
  const width=(high-low-.24)/13
  for(let k=0;k<=13;k++){
    const x=low+.12+k*width
    const w=k===0||k===13?.222:k%3===0?.442:.282
    g.box(x,1.532,-.04,w,3.064,.399,stone,Mat.Marble)
    for(let j=1;j<5;j++)g.box(x,j*.623,-.04,w+.005,.011,.401,0x646365)
    b.wall(g,x,-.04,w,.399)
    if(k===13)continue
    const s=x+.5*width
    if(k>=4){
      g.box(s,2.773,-.052,width-.21,.546,.212,aluminium,Mat.Grate)
      for(const h of [2.489,3.038])g.box(s,h,.047,width-.255,.045,.112,grey)
      g.box(s,2.766,.037,.04,.532,.079,dark)
    }
    if([4,6,7,9,10].includes(k)){
      pane(b,g,s,.049,-.046,width-.295,2.424,iron)
      g.box(s,.471,-.077,width-.285,.943,.144,k===4||k===6?red:dark)
      g.box(s,.947,-.061,width-.269,.071,.177,aluminium)
      b.wall(g,s,-.046,width-.217,.167)
    }else{
      g.box(s,.014,.016,width-.321,.032,.156,aluminium,Mat.Aluminium)
      g.box(s,.011,-.213,width-.474,.021,.364,iron)
    }
  }
  g.box(1.596,1.746,.171,.362,.237,.052,white)
  letters(g,'2551',1.599,1.747,.2,.29,.084,.012,dark)
}

export function florencaNilo(b:Site){
  const g=new Frame(b,east,base,south,dx,dz)
  hall(b,g)
  entrance(b,g)
  fascia(b,g)
  carPark(b,g)
  florencaShop(b,g)
}

function carPark(b:Site,g:Frame){
  // Intersect each strip with the actual inside edge of the curved
  // pavement, then tuck the pavers under its 16 cm top by 1 cm.
  const cols=56,rows=12
  function strip(s:number){
    let l=4.74,r=7.384
    for(let k=0;k<12;k++){
      const m=(l+r)/2,p=g.at(s,0,m)
      if(b.w.pavement.at(p[0],p[2])===1)r=m
      else l=m
    }
    const reach=r+.089,d=g.at(s,0,reach)
    const flat=base-.072,far=b.w.terrain.y(d[0],d[2])+.151
    const at=(j:number)=>{
      const t=j*reach/rows,v=g.at(s,0,t)
      v[1]=Math.max(b.w.terrain.y(v[0],v[2])+.029,flat+(far-flat)*Math.max(0,(t-.976)/(reach-.976)))
      return v
    }
    return {reach,at}
  }
  let left=strip(low)
  for(let i=0;i<cols;i++){
    const u=low+(high-low)*i/cols,v=low+(high-low)*(i+1)/cols,right=strip(v)
    for(let j=0;j<rows;j++){
      b.deck(left.at(j),right.at(j),right.at(j+1),left.at(j+1),
        0x908677,Mat.Paver,v-u,6.29/rows,u,j*6.29/rows)
      if(i===0||i===cols-1){
        const s=i===0?u:v,line=i===0?left:right
        const t=j*line.reach/rows,z=t+line.reach/rows
        b.quad(line.at(j),line.at(j+1),g.at(s,-1,z),g.at(s,-1,t),grey,Mat.Slab)
      }
    }
    left=right
  }
  const grade=(x:number,z:number)=>b.access.height(x,z)
  for(const [i,s,t,d,c] of [
    [2,-9.321,3.293,.971,0x282b34],[0,-6.534,3.309,1.021,0xaeaeab],
    [4,.181,3.321,1.04,0xe4e3e0],[3,4.701,3.316,1.018,0x4a5457],
    [5,7.48,3.262,2.992,0x681b20],[6,13.191,3.367,1.03,0xe4e2db]
  ]){
    const car=relative(g,s,0,t,d)
    const body=mountCar(b.w,car.x,car.z,car.dx,car.dz,i,0,grade)
    drawCar(b,body,c)
    const {length,width}=vehicleTypes[body.type]
    b.solid(car,0,0,length,width)
    const shade=(u:number,v:number)=>{
      const a=car.at(u,0,v)
      a[1]=grade(a[0],a[2])+.012
      return a
    }
    for(let j=-4;j<4;j++){
      const a=length*.111*j,z=a+length*.111,v=width*.456
      b.quad(shade(a,-v),shade(z,-v),shade(z,v),shade(a,v),0x605949,Mat.Slab)
    }
  }
}
