import { Frame, Mat, tint, type V } from '../batch.ts'
import { ground } from './daher.ts'
import { relative } from './details.ts'
import { foliageCluster, oval } from './garden.ts'
import { letters } from './letters.ts'
import { mattress, showroom } from './moveis.ts'
import type { Site } from './site.ts'

const E=-1099.106,S=-1474.552,dx=0.783444049489,dz=-0.62146232494,height=45.979
const sand=0xecd09a,chalk=0xede6d5,eggshell=0xede3ce,ink=0x211a31,blue=0x1c3353,accent=0x322559
const red=0xc43232,sun=0xeea219,white=0xfcf9f2,metal=0xb6babc,black=0x26252b,smoke=0x535a64
const w=12.157,door=-1.084

export function renataPoint(s:number,t:number):V{
  return [E+dx*s+dz*t,0,S+dz*s-dx*t]
}

/** Three intersecting coloured arcs and two lines of raised lettering. */
function crest(b:Site,g:Frame,r:number){
  const p=(a:number,d:number,h:number,x=0,y=0)=>g.at(r*(Math.cos(a)*d+x),r*(Math.sin(a)*d*.319+y),r*h)
  for(let k=0;k<40;k++){
    const a=k*Math.PI/20
    b.triangle(g.at(0,0,.012*r),p(a,.957,.012),p(a+Math.PI/20,.957,.012),white,Mat.Neon)
  }
  for(const [start,end,c,x,y,z] of [[.74,2.69,sun,.037,.009,.027],[1.03,3.83,blue,-.037,.022,.034],[2.718,6.893,red,.011,-.011,.042]]){
    for(let j=0;j<27;j++){
      const at=(m:number,k:number)=>{
        const t=m/27,d=.927+(.009+.067*Math.sin(t*Math.PI))*k
        return p(start+(end-start)*t,d,z,x,y)
      }
      b.quad(at(j,-1),at(j+1,-1),at(j+1,1),at(j,1),c,Mat.Neon)
    }
  }
  letters(g,'Renata',.085*r,.078*r,.054*r,.925*r,.201*r,.017*r,blue,0,.021)
  letters(g,'Móveis',-.107*r,-.116*r,.054*r,.874*r,.198*r,.017*r,blue,0,.019)
}

function marquee(b:Site,f:Frame){
  f.box(0,3.925,.154,2*w,1.263,.326,ink)
  for(const x of [-7.682,7.607]){
    f.box(x,3.908,.323,4.678,1.227,.041,0x2b213b)
    crest(b,relative(f,x,3.916,.354),1.784)
  }
  for(const x of [-4.089,4.388]){
    f.box(x,3.912,.336,1.894,1.148,.03,x>0?blue:chalk)
    for(const i of [-1,0,1]){
      f.box(x+i*.576,4.066,.356,.52,.496,.021,[smoke,red,sun][i+1])
    }
    letters(f,x>0?'MÓVEIS':'COLCHÕES',x,3.587,.374,x>0?1.379:1.661,.213,.021,x>0?white:ink,0,.056)
  }
  for(const i of [-1,1])for(let j=0;j<4;j++){
    f.box(i*(10.88+j*.277),3.903,.338,.177,1.24,.052,[accent,red,sun,white][j])
  }
  f.box(.359,4.038,.435,4.659,1.433,.568,metal,Mat.Aluminium)
  f.panel(.359,4.038,.723,4.584,1.374,ink)
  crest(b,relative(f,.359,4.039,.742),1.927)
  f.box(0,3.238,.343,w*2+.112,.133,.864,chalk)
  for(let i=-4;i<=4;i++)f.box(2.638*i,3.154,.519,.777,.056,.099,white,Mat.Lamp)
  letters(f,'755',-.937,2.974,.167,.553,.207,.036,white,0,.086)
}

// Scale the square tile UVs so a strip of colour is three small tiles wide.
function tile(g:Frame,s:number,y:number,t:number,w:number,h:number,c:number){
  g.panel(s,y,t,w,h,c,Mat.FloorTile,w*5.859375,h*5.859375)
}

function ribbon(g:Frame,s:number,mid:number,h:number){
  for(const i of [-1,0,1])tile(g,s+i*.3072,mid,.164,.3072,h,[sun,red,accent][i+1])
}

function windows(g:Frame){
  const openings=[[9.539,3.134],[4.277,3.164],[-1.08,3.147],[-6.472,3.152],[-10.916,2.213]]
  for(const [i,[s,width]] of openings.entries())for(const y of [5.137,8.134]){
    const n=i===4?3:4
    g.box(s,y,.174,width+.142,1.526,.091,0x756453)
    g.panel(s,y,.223,width,1.38,i%2?0x647177:0x50616b,Mat.Glass)
    for(let k=0;k<=n;k++)g.box(s-width*(k/n-.5),y,.241,.054,1.429,.069,metal,Mat.Aluminium)
    for(const k of [-.696,.054,.696])g.box(s,y+k,.234,width+.06,.059,.068,metal,Mat.Aluminium)
    g.box(s,y-.729,.298,width+.202,.074,.332,eggshell)
    if(i<3){
      const e=(i+y>6?1:n-1)*width/n-width/2
      const side=(k:number,o:number)=>g.at(e+o*(width/n-.083),y+(k?.643:.098),k?.271:.482)
      g.b.quad(side(0,0),side(0,1),side(1,1),side(1,0),0x455762,Mat.Glass)
      for(const j of [0,1]){
        g.b.rod(side(0,j),side(1,j),.026,metal,5)
        g.b.rod(side(j,0),side(j,1),.026,metal,5)
      }
    }
  }
}

function facade(b:Site,g:Frame){
  g.box(0,6.418,-6.126,w*2,6.806,12.544,eggshell,Mat.Plaster)
  tile(g,0,6.42,.151,w*2,6.792,sand)
  for(const s of [6.913,1.58,-3.751,-9.082])ribbon(g,s,6.427,6.771)
  windows(g)
  // Doorway with the two sliding leaves stacked behind the fixed side panels.
  for(const [a,z] of [[-w,door-1.257],[door+1.257,w]]){
    const span=z-a,x=(a+z)/2
    g.box(x,.748,-.006,span,4.631,.287,sand,Mat.Plaster)
    tile(g,x,1.489,.153,span,3.252,sand)
    tile(g,x,-.894,.156,span,1.772,0x493b36)
    b.wall(g,x,0,span,.334)
  }
  for(const s of [6.913,1.58,-3.751,-9.082])ribbon(g,s,1.502,3.002)
  g.box(door,2.899,.019,2.584,.437,.264,sand,Mat.Plaster)
  g.box(door,2.667,.011,2.598,.117,.194,metal)
  for(const i of [-1,1]){
    g.box(door+i*1.223,1.352,0,.093,2.675,.262,metal)
    const s=door+i*1.824
    g.box(s,1.325,-.242,1.252,2.655,.063,0x55616a,Mat.Glass)
    g.box(door+i*1.189,1.325,-.242,.037,2.655,.083,metal)
    g.box(door+i*1.153,1.144,-.242,.032,.476,.152,black)
    b.wall(g,s,-.242,1.269,.076)
  }
  for(const [s,width] of [[9.549,3.645],[4.249,3.677]]){
    g.box(s,1.41,.178,width,2.475,.219,smoke)
    for(let i=0;i<4;i++){
      const x=s+width*(i-1.5)/4
      g.panel(x,1.327,.298,width*.244,2.112,0x8c949c,Mat.Display)
      for(let j=0;j<6;j++)g.box(x+(j-2.5)*width/28,1.369,.305,width/27,1.99,.034+.02*Math.cos(j*3),tint(0xadb0bb,1-.041*(j%3)),Mat.Canvas)
    }
    for(const j of [-2,-1,0,1,2])g.box(s+width*j/4,1.378,.358,.066,2.464,.109,metal)
    for(const k of [.211,1.38,2.472])g.box(s,k,.358,width,.066,.11,metal)
    const x=s+width/2,d=s-width/2
    b.glass.quad(g.at(x,.211,.346),g.at(d,.211,.346),g.at(d,2.498,.346),g.at(x,2.498,.346),0x8c939b,Mat.Crystal)
    b.wall(g,s,.35,width,.119)
  }
  const hatch=relative(g,-10.937,0,.166)
  hatch.box(0,1.374,.021,1.98,2.728,.131,smoke)
  hatch.panel(0,1.377,.091,1.881,2.618,0x302e34,Mat.Garage)
  for(let i=0;i<10;i++)for(const j of [-1,1]){
    b.rod(hatch.at(0,.098+i*.201,.127),hatch.at(.924*j,.674+i*.201,.127),.012,metal,5)
  }
  marquee(b,g)
}

function structure(b:Site,g:Frame){
  b.slab(g,0,0,-6.091,2*w,12.792,1.915,0xded6cb,Mat.FloorTile)
  for(const i of [-1,1]){
    g.box(i*(w-.103),1.047,-6.143,.209,4.225,12.379,0x85898a,Mat.Plaster)
    b.access.fence(g.at(i*(w-.103),0,0),g.at(i*(w-.103),0,-12.341),.111)
  }
  g.box(0,1.156,-12.316,2*w,4.139,.212,0x898886,Mat.Plaster)
  b.wall(g,0,-12.316,2*w,.212)
  g.box(0,2.987,-6.197,w*2,.125,12.411,eggshell)
  for(let j=-3;j<=3;j++)for(let i=0;i<4;i++){
    g.box(j*3.319,2.878,-1.259-i*3.083,.386,.088,1.262,metal)
    g.box(j*3.319,2.825,-1.259-i*3.083,.334,.027,1.212,white,Mat.Lamp)
  }
  // Hipped roof and short ridge, visible from above the avenue.
  const a=g.at(-12.32,9.821,-12.573),d=g.at(-12.32,9.821,.284)
  const u=g.at(12.32,9.821,-12.573),v=g.at(12.32,9.821,.284)
  const k=g.at(-5.891,11.568,-6.136),l=g.at(5.891,11.568,-6.136)
  b.quad(d,k,l,v,0xaaa191,Mat.Metal,6.692,24.641)
  b.quad(a,u,l,k,0x726f68,Mat.Metal,24.641,6.692)
  b.triangle(a,k,d,0x988375,Mat.Metal,[0,0,6.68,6.43,0,12.85])
  b.triangle(l,u,v,0x897969,Mat.Metal,[6.68,6.43,0,0,0,12.85])
  for(const [c,e] of [[d,k],[a,k],[v,l],[u,l],[k,l]])b.rod(c,e,.079,0xc6b298,6,.079,Mat.Metal)
}

function tree(b:Site,g:Frame){
  // The whitewashed trunk forks towards the sign just above the entrance.
  for(const i of [-1,1]){
    g.box(i*.804,.136,0,.107,.284,1.327,0x994f35,Mat.Brick)
    g.box(0,.135,i*.605,1.519,.285,.122,0x94493a,Mat.Brick)
  }
  g.box(0,.119,0,1.509,.165,1.21,0x644731,Mat.Earth)
  const bark=0x473a2e
  b.solid(g,0,0,1.727,1.333)
  g.upright(0,.179,0,.974,.401,0xe5dec6,10,.357,Mat.Bark)
  const start=g.at(0,1.135,0),split=g.at(-.271,3.427,.141)
  b.rod(start,split,.354,bark,10,.258,Mat.Bark)
  for(let j=0;j<6;j++){
    const a=j*2.3999,s=Math.sin(a),t=Math.cos(a)
    b.rod(g.at(.261*s,.765,.245*t),g.at(.58*s,.208,.522*t),.109,white,6,.096,Mat.Bark)
    const knee=g.at(1.172*s,3.655+j*.49,.919*t)
    b.rod(j===0?start:split,knee,j===0?.17:.139,bark,7,.112,Mat.Bark)
    for(const i of [-1,1]){
      const x=3.877*s+i*t*1.541,y=6.682+.272*j+.623*i,z=1.241+2.099*t-i*s*1.817
      const tip=g.at(x,y,z),c=tint(0x487039,.72+.079*j+.071*i)
      b.rod(knee,tip,.099,bark,6,.026,Mat.Bark)
      oval(b,tip,2.27,1.491,1.818,c,Mat.Leaves,11,7,.268,j+17*i)
      foliageCluster(b,tip,2.016,1.858,j*11+i,c)
    }
  }
}

function patio(b:Site,f:Frame,c:number){
  const newSeat=(g:Frame)=>{
    for(const i of [-1,1])for(const j of [-1,1]){
      b.rod(g.at(i*.25,0,j*.237),g.at(i*.175,.47,j*.168),.018,c,6)
      if(j===-1)b.rod(g.at(i*.171,.452,-.161),g.at(i*.244,.859,-.259),.021,c,6)
    }
    g.box(0,.44,0,.448,.036,.403,c)
    for(let i=-3;i<=3;i++)b.rod(g.at(i*.057,.446,-.169),g.at(i*.074,.833,-.26),.013,c,5)
    g.box(0,.847,-.257,.517,.069,.037,c)
  }
  f.upright(0,0,0,.726,.047,c,7)
  f.upright(0,.727,0,.031,.437,c,14)
  for(const s of [-1,1])for(const t of [-1,1]){
    b.rod(f.at(0,.228,0),f.at(s*.244,.016,t*.251),.021,c,5)
  }
  for(const s of [-1,1])newSeat(relative(f,.684*s,0,0,-s))
  newSeat(relative(f,0,0,-.624))
  b.solid(f,0,-.152,1.88,1.385)
}

function footway(b:Site,g:Frame){
  const lip=(s:number)=>s<=2.964?2.649:s>=5.153?.447:2.649-(s-2.964)*2.202/2.189
  const end=3.981
  // The road drops to the east. Leave a low, dark plinth below the two
  // display windows, with an uninterrupted slope at the central doorway.
  for(let j=0;j<40;j++){
    const s=w*(j/20-1),u=s+w/20,a=lip(s),d=lip(u)
    const shade=s<door+1.253&&u>door-1.253?0xd29d43:0x526774
    b.deck(g.at(s,0,.305),g.at(u,0,.305),g.at(u,0,d),g.at(s,0,a),shade,Mat.Paver)
    const hook=(x:number,t:number,p:number)=>g.at(x,ground(b,g,x,end,.107)*p,t+(end-t)*p)
    b.deck(hook(s,a,0),hook(u,d,0),hook(u,d,1),hook(s,a,1),0xb5a58d,Mat.Paver)
    for(const x of [s===-w?s:0,j===39?u:0])if(x){
      const l=lip(x)
      b.quad(g.at(x,-1.826,.282),g.at(x,-1.826,l),g.at(x,0,l),g.at(x,0,.282),smoke,Mat.Slab)
      b.quad(g.at(x,-1.826,l),g.at(x,-1.826,end),hook(x,l,1),g.at(x,0,l),smoke,Mat.Slab)
    }
  }
  for(const [i,s] of [-8.342,-6.866,-5.504,-4.472,1.096,2.084].entries()){
    const m=relative(g,s,0,.494,-.013)
    mattress(b,m,[1.313,1.173,1.088,.853,.883,.897][i],i%2?1.921:2.111,[smoke,grayFabric,blue,eggshell,chalk,grayFabric][i])
  }
  patio(b,relative(g,1.645,0,1.72),white)
  patio(b,relative(g,-5.779,0,1.714),black)
  tree(b,relative(g,-2.917,0,1.763))
}
const grayFabric=0x8f8a85

export function renata(b:Site){
  const g=new Frame(b,E,height,S,dx,dz)
  structure(b,g)
  facade(b,g)
  footway(b,g)
  showroom(b,g)
}
