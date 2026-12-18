import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { daher, ground, handrail, painted, pane } from './daher.ts'
import { letters } from './letters.ts'
import { extinguisher } from './fuel.ts'
import type { Site } from './site.ts'

const blue=0x084e9b,navy=0x102966,mid=0x053b85,white=0xf3f4ee,chalk=0xe3e1d9
const bright=0xc8cfcc,metal=0x7f898b,dark=0x373d3d,tyre=0x1c2126,amber=0xefb026
const jugs=[0x173d8d,0x969994,0xcd2922,0xe9c433,0x537452,0xe3dfce]
const bay=4.723
const half=bay*3

/** Curved strokes on the A in Atual, followed by the wordmark. */
function wordmark(b:Site,f:Frame){
  const g=relative(f,0,5.57,1.202)
  const arch=(x:number,y:number)=>g.at(x,y,.064)
  // Three separate metal strokes leave the opening below the peak.
  b.quad(arch(3.132,.723),arch(2.583,1.81),arch(2.337,1.351),arch(2.732,.587),white,Mat.Neon)
  b.triangle(arch(4.111,.432),arch(3.136,.723),arch(2.732,.587),white,Mat.Neon)
  b.quad(arch(2.583,1.81),arch(1.478,-.147),arch(2.088,.229),arch(2.813,1.351),white,Mat.Neon)
  for(let j=0;j<12;j++){
    const p=(k:number,side:number)=>{
      const u=k/12
      return g.at(4.276-3.658*u,.112+.862*u-2.052*u*u-.483*Math.sin(u*Math.PI)*side,.091)
    }
    b.quad(p(j,0),p(j+1,0),p(j+1,1),p(j,1),white,Mat.Neon)
  }
  b.quad(arch(3.176,-.23),arch(2.753,-.274),arch(3.231,-1.024),arch(3.739,-1.024),white,Mat.Neon)
  letters(g,'TUAL',-1.455,.196,.046,4.988,1.747,.084,white,0,.007,0,Mat.Neon)
  letters(g,'AUTO PEÇAS',-2.402,-.927,.043,3.381,.431,.067,white,0,.079,0,Mat.Neon)
  letters(g,'www.atualautopecas.com.br',9.754,-1.356,.043,8.3,.532,.052,white,0,.024)
}

function hall(b:Site,f:Frame){
  b.slab(f,0,0,-4.609,half*2+.392,12.348,2.118,0xd5cec0,Mat.FloorTile)
  f.box(0,2.83,-10.678,half*2+.39,9.111,.243,chalk,Mat.Plaster)
  b.wall(f,0,-10.678,half*2,.244)
  for(const i of [-1,1]){
    f.box(i*half,2.83,-5.326,.327,9.114,10.736,chalk,Mat.Plaster)
    b.access.fence(f.at(i*half,0,-10.688),f.at(i*half,0,.037),.158)
    f.box(i*(half+.177),4.836,-4.821,.112,5.192,12.137,blue,Mat.Cladding)
    f.box(i*half,5.33,.21,.451,4.742,1.983,mid,Mat.Aluminium)
  }
  f.box(0,3.454,-4.569,half*2+.262,.218,11.962,white,Mat.Plaster)
  f.box(0,5.493,-5.371,half*2+.02,3.996,10.564,creamWall,Mat.Plaster)
  f.box(0,7.544,-4.951,half*2+.694,.349,11.936,0xe2e1d7,Mat.Metal)
  f.box(0,5.795,1.04,half*2+.806,4.682,.317,blue,Mat.Aluminium)
  f.box(0,3.432,1.087,half*2+.819,.163,.218,navy)
  for(let j=-7;j<=7;j++)f.box(j*1.817,5.793,1.202,.019,4.675,.013,mid)
  wordmark(b,f)
  for(let i=0;i<=6;i++){
    const x=half-bay*i
    f.box(x,1.692,0,.281,3.547,.353,navy,Mat.Aluminium)
    b.post(f.at(x,0,0),.193)
    if(i>=4)continue
    const a=x-.165,d=x-bay+.165,v=(a+d)/2
    if(i===2){
      // Open left leaf of the central pair, panel fixed next to it.
      pane(b,f,v+1.52,.019,.018,1.316,3.218,bright)
      pane(b,f,v-1.583,.018,-.142,1.198,3.219,bright)
      f.box(v,3.026,-.031,4.411,.471,.159,bright,Mat.Aluminium)
      f.box(v,.012,-.054,4.349,.024,.125,metal,Mat.Aluminium)
    }else pane(b,f,v,.009,0,a-d,3.272,metal,i<2?0x0a2f83:0)
    f.box(v,2.341,.043,a-d,.062,.077,bright,Mat.Aluminium)
    for(const k of [-1,0,1])f.box(v+k*1.131,2.798,.018,.034,.881,.043,bright)
  }
  for(let i=-5;i<=5;i++)for(let j=0;j<5;j++){
    const s=i*2.507,t=.621-j*2.446
    f.box(s,3.326,t,1.719,.081,.329,metal)
    f.box(s,3.275,t,1.626,.047,.262,white,Mat.Lamp)
  }
  for(let i=0;i<11;i++)f.box(0,3.342,.183-i*1.059,2*half,.032,.021,0xbec3bd)
  f.box(4.526,1.688,-2.229,.207,3.398,4.351,chalk,Mat.Plaster)
  b.access.fence(f.at(4.526,0,-.06),f.at(4.526,0,-4.39),.111)
  extinguisher(f,4.146,-.332)
}

const creamWall=0xdbdcd5

/** The six openings face the pumps. The two bays on the right look over
 * a lower parking apron. The central ramp runs beside a blue railing. */
function access(b:Site,f:Frame){
  const q=-4.149,landing=1.561,end=6.061
  const height=(x:number,t:number)=>{
    const atEdge=ground(b,f,x,end,.064)
    return Math.min(1,Math.max(0,(t-landing)/(end-landing)))*atEdge
  }
  const p=(x:number,t:number,d=0)=>f.at(x,height(x,t)+d,t)
  const stop=(x:number,t:number,dx:number,dt:number,c:number,up=.011)=>{
    const a=x-dx*.5,z=x+dx*.5,u=t-dt*.5,v=t+dt*.5
    b.quad(p(a,u,up),p(z,u,up),p(z,v,up),p(a,v,up),c,Mat.Stripe,dx,dt)
  }
  const rail=relative(f,q,0,0,-1)
  handrail(b,rail,.024,landing,0,0,0,navy)
  handrail(b,rail,landing,end,0,0,height(q,end),navy)
  handrail(b,f,-11.765,q,landing,0,0,navy)
  handrail(b,f,-half,-13.736,landing,0,0,navy)
  for(const [a,d] of [[q,-2.066],[-2.066,half]]){
    const cols=Math.ceil((d-a)/1.267),w=(d-a)/cols
    const c=a===q?0xa39f96:0xb2aba1
    for(let j=0;j<cols;j++){
      const s=a+w*j,u=s+w
      for(let k=0;k<4;k++){
        const t=landing+(end-landing)*k/4,v=t+(end-landing)/4
        b.deck(p(s,t),p(u,t),p(u,v),p(s,v),c,a===q?Mat.Slab:Mat.Paver,w,v-t,s,t)
      }
    }
  }
  for(const s of [q,half])b.quad(p(s,landing),p(s,end),f.at(s,-1.672,end),f.at(s,-1.672,landing),grayWall,Mat.Slab)
  for(let j=0;j<=6;j++)stop(-2.058+j*2.676,3.813,.079,4.436,amber)
  b.paving(f,-9.166,3.818,10.013,4.478,.074,0xa39f94,Mat.Paver,.564)
  for(const x of [-4.224,-6.766,-9.323,-11.716])painted(b,f,x,3.793,.077,4.378,amber,.086)
  for(let i=0;i<8;i++){
    const y=-(i+1)*.143,t=1.781+.448*i
    b.slab(f,-12.73,y,t,1.984,.451,.794,0xb2b2ac,Mat.Slab)
    f.box(-12.73,y+.006,t+.174,1.953,.012,.056,amber)
  }
  for(const s of [-13.737,-11.722]){
    handrail(b,relative(f,s,0,0,-1),1.56,5.169,0,0,-1.159,navy)
  }
  for(const s of [-half,half])b.access.fence(f.at(s,0,-.159),f.at(s,0,s>0?end:landing),.063)
  f.box(half+.082,1.763,2.933,.321,4.459,6.158,mid,Mat.Plaster)
  f.box(half+.066,4.001,2.927,.361,.116,6.183,bright,Mat.Aluminium)
  for(let j=0;j<4;j++){
    const t=1.958+j*1.108
    f.box(q-.103,height(q,t)*.5-.681,t,.152,1.131+height(q,t)*.5,1.114,grayWall,Mat.Slab)
  }
}
const grayWall=0x999892

/** Moulded handles and screw caps so the oil display also works in glTF. */
function oil(f:Frame,s:number,y:number,t:number,c:number,double=false){
  const w=double?.224:.126
  f.box(s,y+.114,t,w,.228,.107,c)
  f.box(s,y+.122,t,w+.003,.108,.109,0xe6e0cf)
  f.box(s,y+.128,t,w+.007,.038,.111,blue)
  f.box(s+w*.206,y+.243,t,w*.49,.046,.081,c)
  f.upright(s+w*.245,y+.259,t,.041,.031,tyre,6)
  if(double){
    f.box(s-.098,y+.248,t,.025,.063,.066,c)
    f.box(s-.054,y+.271,t,.109,.021,.052,c)
  }
}

function battery(f:Frame,x:number,y:number,t:number,i:number){
  f.box(x,y+.091,t,.309,.182,.178,tyre)
  f.box(x,y+.193,t,.324,.029,.194,i%2===0?0x1b3459:dark)
  f.box(x,y+.099,t,.266,.108,.182,white)
  f.box(x,y+.113,t,.234,.052,.184,jugs[i%5])
  for(const k of [-1,1])f.upright(x+k*.112,y+.198,t,.036,.018,k===-1?dark:0xd02b23)
}

function wheels(b:Site,f:Frame){
  const p=(x:number,y:number,t:number)=>f.at(x,y,t)
  for(let i=0;i<3;i++){
    const x=1.044*(i-1)
    for(let j=0;j<=1;j++){
      const y=.444+.882*j
      b.rod(p(x,y,-.117),p(x,y,.116),.372,tyre,21,.372,Mat.Tire,true)
      b.rod(p(x,y,.116),p(x,y,.143),.254,metal,21,.253,Mat.Aluminium,true)
      b.rod(p(x,y,.144),p(x,y,.151),.228,dark,21,.228,0,true)
      for(let k=0;k<i+j+5;k++){
        const r=(k+.4)*2*Math.PI/(i+j+5)
        b.rod(p(x,y,.162),p(x+.226*Math.cos(r),y+.226*Math.sin(r),.162),.041,bright,5,.027,Mat.Aluminium)
      }
      b.rod(p(x,y,.149),p(x,y,.201),.074,metal,9,.074,Mat.Aluminium,true)
      b.rod(p(x,y,.202),p(x,y,.209),.041,mid,9,.042,0,true)
    }
  }
  for(const x of [-1.547,1.547])f.box(x,.989,0,.038,1.971,.329,mid)
  for(const y of [.063,.937,1.838])f.box(0,y,0,3.117,.062,.407,blue)
  b.solid(f,0,0,3.113,.436)
}

function inventory(b:Site,f:Frame){
  for(const [x,t,i] of [[.244,-3.21,0],[4.243,-3.21,1],[-3.46,-3.857,2],[.24,-6.398,3]]){
    const g=relative(f,x,0,t)
    g.box(0,.795,0,.974,1.584,1.963,0xc4cbc9)
    for(let j=0;j<4;j++){
      const y=.143+.408*j
      g.box(0,y,0,1.016,.043,2.413,bright)
      g.box(0,y,0,1.051,.067,2.441,blue)
      for(let k=0;k<3;k++){
        const s=(k-1)*.311
        if(i%2)battery(g,s,y+.036,1.089,k+i+j)
        else oil(g,s,y+.036,1.139,jugs[(k+2*i+j)%6],j%2===1)
      }
      for(const k of [-1,1])g.box(k*.509,y+.194,-.099,.031,.309,1.898,jugs[(4+i+j+k)%6],Mat.Packet)
    }
    b.solid(g,0,0,1.057,2.448)
  }
  wheels(b,relative(f,-7.103,0,-3.361))
  wheels(b,relative(f,7.513,0,-5.407,-1))
  for(const x of [-8.746,.535,9.267]){
    f.box(x,1.282,-10.243,7.641,2.565,.41,mid)
    for(let k=-3;k<=3;k++){
      const s=x+k*1.063
      for(let j=0;j<4;j++){
        const y=.409+j*.486
        f.box(s,y,-9.995,.961,.359,.412,jugs[(k+j+3)%6],Mat.Packet)
        f.box(s,y-.206,-9.942,1.062,.044,.491,white)
      }
    }
    b.wall(f,x,-9.855,7.68,.276)
  }
  const desk=(f:Frame,w:number)=>{
    f.box(0,.538,0,w,1.08,.933,mid)
    f.box(0,1.092,0,w+.126,.081,1.043,navy)
    const n=Math.floor(w/1.92)
    for(let i=0;i<n;i++){
      const s=w*((i+.5)/n-.5)
      f.box(s,.628,.48,w/n-.024,.714,.032,bright)
      f.box(s,1.249,0,.119,.281,.094,dark)
      f.box(s,1.494,0,.632,.397,.08,tyre)
      f.box(s-.591,1.217,.167,.332,.164,.312,metal)
    }
    b.solid(f,0,0,w+.111,1.029)
  }
  desk(relative(f,1.855,0,-8.094),6.667)
  desk(relative(f,-11.43,0,-4.386,1),6.589)
  // Counter on the right of the photo, viewed from the pavement.
  const sales=relative(f,-13.844,0,-4.442,1)
  sales.box(0,2.841,0,7.749,.778,.349,navy)
  letters(sales,'VENDAS',0,2.854,.178,3.916,.584,.051,white,0,.046,0,Mat.Neon)
  for(let i=0;i<2;i++){
    const y=1.198+i*.676
    sales.box(0,y,.182,7.63,.056,.327,metal)
    for(let k=0;k<18;k++)oil(sales,3.304-.389*k,y+.036,.209,jugs[(k*7+i*3)%6],true)
  }
}

export function atual(b:Site){
  const f=relative(daher(b,45.441),29.778,0,78.566,2)
  hall(b,f)
  access(b,f)
  inventory(b,f)
}
