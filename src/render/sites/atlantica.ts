import { Frame, Mat, type V } from '../batch.ts'
import { car, palm } from '../furniture.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { prism, type Pair } from './masonry.ts'
import { platform } from './plaza.ts'
import { type Site } from './site.ts'
import { curtain } from './tower.ts'
import { atlanticaRoof } from './atlantica-roof.ts'
import { atlanticaShell } from './atlantica-shell.ts'
import { atlanticaLobby } from './atlantica-lobby.ts'
import { suite } from './atlantica-room.ts'

// Front axis inferred from the parallel outlines of both balcony wings.
// Heights are relative to the main access, not the downhill rear car park.
export const trans=[-1584.674,25.078,-102.993,.25325144961,-.96740048753] as const
export function transPoint(s:number,t:number,y=0):V{
  const [x,h,z,u,v]=trans
  return [x+s*u+t*v,y+h,z+s*v-t*u]
}
const roof=14.668,room=9.391,stone=0xe2d9c8,bronze=0x584739,chrome=0xbeb9ae
const radius=8.121,edge=.973,porch=.212
const pt=(a:number):Pair=>[radius*Math.sin(a),radius*Math.cos(a)-4.42]

function rotunda(b:Site,f:Frame){
  const points:Pair[]=[[-6.703,.016]]
  // Segments share their exact end points. Facets along the arc also drive
  // the radial mullions and keep the character out of the glass.
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const a=j/6*(edge-porch),d=(j+1)/6*(edge-porch)
      const [x,t]=pt(side*(porch+a)),[u,v]=pt(side*(porch+d))
      const at=(high:number,sz=0)=>f.at(x+(u-x)*sz,high,t+(v-t)*sz)
      const c=0x5995ad
      for(let k=0;k<12;k++){
        const y=k*1.373
        const low=at(y),low2=at(y,1),up=at(y+1.373),up2=at(y+1.373,1)
        if(k<5)b.glass.quad(low,low2,up2,up,0x79a3b5,Mat.Crystal)
        else b.quad(low,low2,up2,up,c,Mat.MirrorGlass,1,1,j,k)
        b.rod(low,low2,.029,0x39353a,5)
      }
      b.rod(at(.002),at(16.483),.037,0x38363b,6)
      if(j===5)b.rod(at(.006,1),at(17.96,1),.113,stone,6)
      b.access.fence(at(0),at(0,1),.043)
    }
    const x=side*1.746
    f.box(x,9.698,3.595,.613,19.415,.76,bronze,Mat.Metal)
    b.wall(f,x,3.413,.617,1.197)
    f.box(x,1.553,3.993,.324,3.121,.119,0x645346)
    f.upright(side*1.266,.113,3.517,2.515,.033,chrome,8)
    for(const y of [.27,2.441])b.rod(f.at(1.266*side,y,3.514),f.at(1.505*side,y,3.517),.023,chrome)
  }
  for(let i=6;i>=0;i--)points.push(pt(-porch-(edge-porch)*i/6))
  for(let i=0;i<=6;i++)points.push(pt(porch+(edge-porch)*i/6))
  points.push([6.703,.016])
  platform(b,f,points,0,1.959,0xd7d1c4,Mat.Marble)
  const fan:Pair[]=[...points.slice(1,-1),[6.703,-.373],[-6.703,-.373]]
  prism(f,fan.map(([x,t])=>[x*.991,t-.078]),6.36,16.414,0x84827a,Mat.Slab)
  prism(f,fan,16.472,17.923,0xf3ebdb,Mat.Plaster)
  f.box(0,19.177,3.672,4.088,.497,.599,bronze,Mat.Metal)
  curtain(relative(f,0,0,3.811),0,3.822,2.961,15.145,2,11,0x528899)
  // An open entry below the tempered glass canopy.
  f.box(0,3.524,5.216,3.828,.085,3.52,0x9bbec5,Mat.Glass)
  for(const x of [-1.815,1.815])f.box(x,3.578,5.149,.121,.238,3.662,bronze)
  for(let j=0;j<5;j++)f.box(0,3.433,3.591+j*.824,3.842,.129,.122,bronze)
  f.box(0,3.667,3.511,3.486,.422,.197,0x223833)
  letters(f,'TRANSAMERICA',0,3.598,3.624,2.838,.257,.018,0xe6ddc6)
  letters(f,'2049',-1.773,2.298,4.065,.43,.128,.021,0xefe8de)
  f.box(0,.013,3.671,2.664,.023,1.931,0x474644)
}

function flag(b:Site,g:Frame,kind:number){
  g.upright(0,0,0,6.582,.037,chrome,7,.025)
  g.upright(0,.005,0,.147,.181,0x676660,10)
  b.post(g.at(0,0),.069)
  const p=(a:number,v:number,d=0)=>g.at(a*1.203,6.507-.645*a-v*.849,.133*Math.sin(a*9+kind*.68)+v*.101*a+d)
  for(let i=0;i<28;i++){
    const x=i/28,y=(i+1)/28
    b.quad(p(x,0),p(y,0),p(y,1),p(x,1),kind?0xf3eddb:0x287141,Mat.Canvas)
    if(kind===0&&i>2&&i<25){
      const a=(u:number)=>Math.max(0,.371-Math.abs(u-.5)*.944)
      b.quad(p(x,.5-a(x),.016),p(y,.5-a(y),.016),p(y,.5+a(y),.016),p(x,.5+a(x),.016),0xebc83b)
      if(i>9&&i<18){
        const d=(u:number)=>Math.sqrt(.153**2-(u-.5)**2)*1.335
        b.quad(p(x,.5-d(x),.023),p(y,.5-d(y),.023),p(y,.5+d(y),.023),p(x,.5+d(x),.023),0x284876)
      }
    }else if(kind===1&&i>=6&&i<22){
      const y0=(u:number)=>.187+2.253*Math.abs(u-.5)
      b.quad(p(x,y0(x),.017),p(y,y0(y),.017),p(y,.893,.017),p(x,.893,.017),0xb33933)
    }
  }
}

/** Recessed forecourt, converging with the pavement as the avenue bends. */
function court(b:Site,f:Frame){
  const apron=(s:number,t:number,h=.097)=>{
    const p=f.at(s,0,t)
    p[1]=b.w.terrain.y(p[0],p[2])+h
    return p
  }
  for(let j=-39;j<39;j++){
    const edge=(i:number)=>11.818-.10*Math.abs(i)-.00274*i*i
    for(let k=0;k<6;k++){
      const p=(i:number,h:number)=>apron(i,-.971+(edge(i)+.971)*h/6)
      b.deck(p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1),0x989282,Mat.Paver,1,1.651)
    }
  }
  // The approach meets the crowned sidewalk at the entrance, with a variable
  // gradient over its width, then becomes horizontal beneath the canopy.
  for(let j=-6;j<6;j++){
    const pt=(i:number,k:number)=>{
      const x=.353*i,t=3.202+k*.986
      const a=f.at(x,-.006,t)
      if(k>0)a[1]=Math.max(apron(x,t,.14)[1],f.y-.007-k*.079)
      if(k===9)return apron(x,t,.141)
      return a
    }
    for(let i=0;i<9;i++){
      const a=pt(j,i),d=pt(j+1,i),p=pt(j+1,i+1),q=pt(j,i+1)
      b.deck(a,d,p,q,0xc4b7a1,Mat.Stone,.353,.985)
      const skirt=(a:V,v:V)=>b.quad(a,v,[v[0],v[1]-.922,v[2]],[a[0],a[1]-.922,a[2]],stone)
      if(j===-6)skirt(a,q)
      if(j===5)skirt(d,p)
    }
  }
  for(const side of [-1,1]){
    // The small fan palms sit in pairs in front of the tall windows.
    for(const [x,t,h] of [[2.94,5.069,1.336],[4.751,4.029,1.524],[6.032,3.079,1.288],[7.041,8.848,8.971],[12.346,9.39,7.46]]){
      const pos=apron(x*side,t,.124)
      const g=new Frame(b,...pos,f.dx,f.dz)
      g.upright(0,-.281,0,.428,h<2?.721:.85,0x717e44,14,.758,Mat.Grass)
      palm(b,...g.at(0,.097),h,45+Math.round(x*4)+side)
      b.post(pos,h<2?.344:.219)
    }
    for(let i=0;i<7;i++){
      const x=side*(9.973+i*3.629)
      const p=apron(x,2.247,.134)
      if(i!==1&&i!==4){
        car(b,b.w,p[0],p[2],f.dz,-f.dx,
          [0xedece9,0x628489,0xc3c2c0,0x60636a,0x9b4241][(i+side+3)%5],i+17,.137)
        b.solid(f,x,2.247,1.68,(i+17)%3?4.39:3.77)
      }
    }
  }
  for(let j=0;j<2;j++){
    const a=apron(-4.381-j*1.623,6.423,.125)
    flag(b,new Frame(b,...a,f.dx,f.dz),j)
  }
}

export function atlantica(b:Site){
  const f=new Frame(b,...trans)
  atlanticaShell(b,f)
  rotunda(b,f)
  court(b,f)
  atlanticaLobby(b,f)
  b.upstairs('atlantica',()=>atlanticaRoof(b,relative(f,0,roof,0)))
  b.upstairs('suite',()=>suite(b,relative(f,0,room,0)))
  b.access.connect(
    {level:'',name:'Saguão central',at:f.at(-2.921,0,-9.441),yaw:291.53,radius:2.261},
    {level:'atlantica',name:'Cobertura',at:f.at(1.107,roof,-7.79),yaw:101.95,radius:1.19})
  b.access.connect(
    {level:'',name:'Recepção do hotel',at:f.at(2.921,0,-9.441),yaw:258.48,radius:2.185},
    {level:'suite',name:'Suíte panorâmica',at:f.at(-6.464,room,-12.57),yaw:133.94,radius:1.321})
}
