import { Frame, Mat, tint } from '../batch.ts'
import { random } from '../../world/geo.ts'
import { fairPlan } from '../../world/fair.ts'
import { oval } from './garden.ts'
import { relative } from './details.ts'
import { tau, type Site } from './site.ts'

const aluminium=0xa4a6a3,canvas=0x14823f,cloth=0xfff1d2,gold=0xdcab50,table=.917
const dyes=[0xe9bb44,0xd05f42,0xedca9d,0xdfdad1,0x7a2830,0x984634,0xf1efe4,0x194465,0x453133,0x316f5a,0x64508f]
const clay=[0xd3966a,0xf1e2c5,0x337879,0x744837,0xab4f30,0x364e6d,0xe4b34b]
type Rng=()=>number
const choose=(palette:number[],rng:Rng)=>palette[Math.floor(palette.length*rng())]
const uv=(n:number)=>n/2048
function print(f:Frame,x:number,y:number,t:number,width:number,height:number,index:number){
  const tile=1024+(index%4)*256
  const v=index>7?0:(index>3?256:384),h=index>7?256:128
  f.panel(x,y,t,width,height,0xffffff,Mat.Exhibit,uv(248),uv(h-8),uv(tile+4),uv(v+4))
}

// A curved hanging skirt held at its corners. Offset is modelled, including
// the free lower edge, so it can be seen from inside the tent as well.
function skirting(f:Frame,w:number,front:boolean,green:number,seed:number){
  const b=f.b,n=front?24:9,start=b.count
  for(let i=0;i<=n;i++){
    const a=i/n,sag=Math.sin(Math.PI*a)
    for(let j=0;j<=3;j++){
      const v=j/3,wave=Math.cos(a*43+seed+v*2.6)+Math.sin(27*a-2*v)
      const sagY=sag*(.047*v+.012*Math.sin(a*7+seed))
      const t=sag*(.043*Math.sin(v*3.14)+.012*wave)
      b.point(...f.at(w*(.5-a),.156+.721*v-sagY,t),
        front?0xffffff:tint(green,.85+.07*wave),front?Mat.Exhibit:Mat.Canvas,
        front?uv(4+a*1016):a*w,front?uv(132+v*376):v)
      const id=start+4*i+j
      if(i&&j)b.indices.push(id-5,id-1,id,id-5,id,id-4)
    }
  }
}

function canopy(b:Site,f:Frame,green:number){
  for(const x of [-1.101,1.101]){
    for(const z of [-.819,.831]){
      const p=f.at(x,0,z)
      p[1]=b.w.terrain.y(p[0],p[2])+.041
      b.rod(p,f.at(x,2.195,z),.022,aluminium,6)
      b.post(p,.022)
      f.box(x,.92,z,.048,.107,.048,0x525b58)
      b.rod(f.at(x,1.94,z),f.at(x,2.42,.184*z),.013,aluminium,4)
      b.rod(f.at(x,2.171,1.21*z),f.at(x,2.54,0),.018,aluminium,5)
    }
    f.box(x,.871,0,.026,.038,1.71,aluminium)
  }
  f.box(0,2.55,0,2.372,.029,.028,aluminium)
  for(const s of [-1,1]){
    const z=s===1?1.053:-.942,c=s===1?green:tint(green,.856)
    f.box(0,2.14,z*.91,2.326,.032,.036,aluminium)
    f.box(0,2.07,z*.89,2.246,.019,.021,aluminium)
    for(let j=0;j<3;j++){
      const at=(x:number,k:number)=>f.at(x,2.57-.35*k-.053*Math.sin(Math.PI*k),z*k)
      b.quad(at(1.216,j/3),at(-1.216,j/3),at(-1.216,(j+1)/3),at(1.216,(j+1)/3),c,Mat.Canvas,2.432,.357,0,.357*j)
    }
    if(s===1){
      const v=(x:number,k:number)=>f.at(x,2.22-.173*k-.013*Math.sin(4*k),1.053+.073*k)
      for(let i=0;i<2;i++)b.quad(v(1.216,(i+1)/2),v(-1.216,(i+1)/2),v(-1.216,i/2),v(1.216,i/2),
        0xffffff,Mat.Exhibit,uv(1016),uv(60),uv(4),uv(4+(1-i)*60))
      f.box(0,2.047,1.126,2.432,.012,.011,cloth)
    }else f.panel(0,2.13,z,2.432,.176,c,Mat.Canvas)
  }
}

function stall(b:Site,f:Frame,rng:Rng,seed:number){
  const green=tint(canvas,.8+rng()*.35)
  canopy(b,f,green)
  f.box(0,table-.024,.499,2.298,.048,.812,tint(0xc58b4f,rng()*.216+.958),Mat.Wood)
  for(const x of [-1.085,1.085]){
    const a=f.at(x,0,.112)
    a[1]=b.w.terrain.y(a[0],a[2])+.038
    b.rod(a,f.at(x,.888,.112),.016,aluminium,5)
  }
  f.box(0,.145,.86,2.236,.015,.026,aluminium)
  f.box(0,.471,.132,2.166,.692,.027,tint(green,.61),Mat.Canvas)
  b.solid(f,0,.506,2.29,.799)
  skirting(relative(f,0,0,.875),2.208,true,green,seed)
  for(const s of [-1,1]){
    skirting(relative(f,s*1.117,0,.49,s),.761,false,green,seed)
    f.box(s*1.1,.147,.5,.022,.012,.787,aluminium)
  }
  f.panel(-.939,.794,.898,.201,.099,0xecebd4)
  for(let j=0;j<3;j++)f.panel(-.94,.813-j*.019,.9,.072+rng()*.095,.008,0x875f47)
}

// Revolved profile for bowls, thrown pots, thermos bottles and preserve jars.
function vessel(f:Frame,x:number,z:number,r:number,h:number,c:number,kind:number){
  const b=f.b
  const profile=kind===0?[[.47,0],[.87,.25],[1,1],[.83,.97],[.61,.34]]:
    kind===1?[[.65,0],[1,.44],[.96,.64],[.42,.87],[.48,1],[.32,1]]:
    kind===2?[[.92,0],[1,.22],[.95,.73],[.75,.82],[.82,1]]:
    [[.87,0],[.91,.6],[1,.78],[.77,.81],[.68,.98]]
  const n=8,offset=b.count
  for(let j=0;j<profile.length;j++){
    const [rad,y]=profile[j]
    const color=j===0?tint(c,.62):j===2?(kind===2?cloth:c):j===4&&kind>=2?0x392f28:j===profile.length-1?tint(c,.46):c
    for(let i=0;i<n;i++){
      const a=tau*i/n,u=x+Math.cos(a)*r*rad,v=z+Math.sin(a)*r*rad
      b.point(...f.at(u,table+y*h,v),color,Mat.Enamel,i/n,y)
      if(!j)continue
      const k=offset+(j-1)*n+i,l=offset+(j-1)*n+(i+1)%n
      b.indices.push(k,l,k+n,k+n,l,l+n)
    }
  }
  const base=offset+n*(profile.length-1)
  for(let i=2;i<n;i++)b.indices.push(base,base+i-1,base+i)
}

function bag(f:Frame,x:number,rail:number,t:number,rng:Rng,small=false){
  const c=choose(dyes,rng),w=.194+.179*rng(),h=w*(rng()*.473+.78)
  const y=rail-(small?.185:.346+rng()*.134)-h/2
  for(const s of [-1,1]){
    f.b.rod(f.at(x+s*.104*w,rail,t),f.at(x+s*.322*w,y+h*.46,t+.044),.011,0x784430,5)
    f.b.rod(f.at(x+s*.104*w,rail,t),f.at(x+s*.322*w,y+h*.46,t-.044),.009,0x653726,4)
  }
  f.box(x,y,t,w,h,.117,c,Mat.Canvas)
  f.box(x,y+h*.288,t+.067,w*.97,h*.39,.021,tint(c,1.147))
  if(rng()>.35)print(f,x,y-.11*h,t+.059,w*.841,h*.537,8+Math.floor(4*rng()))
  else f.box(x,y+.09*h,t+.082,.039,.033,.014,gold)
  f.box(x,y-h*.479,t,w+.005,.02,.124,tint(c,.7))
}

function cloths(f:Frame,rng:Rng){
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.352,h=.576+rng()*.441,t=-.676+.072*rng()
    f.box(x,2.04,t,.35,.036,.061,0x6d4d37,Mat.Wood)
    f.b.rod(f.at(x,2.14,-.855),f.at(x,2.03,t),.008,0xb5b9b2,4)
    const c=choose(dyes,rng),id=Math.floor(rng()*4)
    for(let k=0;k<7;k++){
      const p=(u:number,v:number)=>f.at(x+.359*(.5-u/7),2.035-h*v,t+.036*Math.cos(u*1.818+.433*v))
      f.b.quad(p(k,1),p(k+1,1),p(k+1,0),p(k,0),j%2?0xffffff:c,j%2?Mat.Exhibit:Mat.Canvas,
        uv(248/7),uv(245),uv(1028+id*256+k*248/7),uv(5))
    }
  }
  for(let i=0;i<24;i++){
    const c=choose(dyes,rng)
    const x=(i%6-2.5)*.306+.057*rng()
    const v=relative(f,x,table+.053*Math.floor(i/6),.603,rng()*.108-.051)
    v.box(0,.027,0,.271,.054,.367,c,Mat.Canvas)
    v.box(.056,.027,0,.038,.057,.371,cloth)
  }
  for(const j of [-1,1])bag(f,j*.847,2.07,.936,rng,true)
}

function ceramics(f:Frame,rng:Rng,wood:boolean){
  for(let i=0;i<17;i++){
    const row=i<7,kind=row?1:0,c=wood?0x9e5d2c:choose(clay,rng)
    const z=row?.322:.727,x=row?(i-3)*.288:(i-11.5)*.209
    const h=row?.241+rng()*.31:.075+rng()*.114
    vessel(f,x,z,row?.11:.083,h,tint(c,.842+rng()*.248),kind)
    if(row&&i%2){
      f.upright(x,table+h*.472,z,.061,.112,wood?0x5b3621:0xdabe8f,8,.11)
      if(!wood){
        for(let j=-1;j<=1;j++){
          const p=f.at(x+.085*j,table+h+.191+rng()*.146,z+.067*rng())
          f.b.rod(f.at(x,table+h*.97,z),p,.006,0x3e5b2f,4)
          oval(f.b,p,.047,.043,.051,choose(dyes,rng),Mat.Plain,5,3,.18,i)
        }
      }
    }
  }
  if(wood){
    for(let j=0;j<7;j++){
      const x=(j-3)*.29,y=1.474+rng()*.19,c=choose(clay,rng)
      f.b.rod(f.at(x,2.072,.919),f.at(x,y,.92),.006,0x844925,4)
      for(let k=0;k<4;k++)oval(f.b,f.at(x,y+.104*k,.92),.059,.049,.047,k%2?c:0xa57043,0,5,3,.24,k)
    }
  }
}

function leather(f:Frame,rng:Rng){
  for(let j=0;j<6;j++)bag(f,(j-2.5)*.339,2.069,.936,rng)
  for(let j=0;j<8;j++)bag(f,(j-3.5)*.265,2.072,-.839,rng,true)
  for(let j=0;j<18;j++){
    const x=(j%9-4)*.232,v=Math.floor(j/9)
    const g=relative(f,x,table,.295+v*.36,(rng()-.5)*.15)
    g.box(0,.048,0,.199,.096,.166,choose(dyes,rng),Mat.Canvas)
    g.box(0,.098,0,.201,.015,.171,choose(dyes,rng))
    g.box(.025,.052,.09,.026,.074,.02,gold)
  }
}

// Little framed lake pictures with different profiles of the opposite hillside.
function paintings(f:Frame,rng:Rng){
  for(let i=0;i<8;i++){
    const x=(i%4-1.5)*.486,y=i<4?1.572:1.14,t=i<4?-.761:.573
    f.box(x,y,t,.471,.451,.044,choose([0x5b3926,0xa57737,0x955c39],rng),Mat.Wood)
    const sky=choose([0x9cc6cf,0xffb66a,0xc8e4e6,0xda9879],rng)
    const a=relative(f,x,y,t+.023)
    a.panel(0,0,0,.428,.406,cloth);a.panel(0,0,.002,.376,.349,sky)
    const hill=choose([0x508452,0x395247,0x406453],rng)
    const sun=-.101+rng()*.225
    oval(a.b,a.at(sun,.119,.006),.029,.029,.003,0xffe094,0,8,4)
    for(let j=0;j<4;j++){
      const p=(n:number)=>a.at(-.188+.094*n,-.01+.066*Math.sin(n*3.73+i),.013)
      a.b.quad(a.at(-.188+.094*j,-.071,.013),a.at(-.094+.094*j,-.071,.013),p(j+1),p(j),hill)
    }
    a.panel(0,-.118,.015,.376,.113,0x49879a)
    for(let j=0;j<4;j++)a.panel(sun,-.08-.022*j,.016,.022+.05*rng(),.008,sky)
    if(i<4)f.b.rod(f.at(x,2.179,-.789),f.at(x,y,t),.007,0x635042,4)
  }
  for(let i=0;i<7;i++)f.box((i-3)*.26,.969,.782,.233,.103,.135,choose(dyes,rng))
}

function food(f:Frame,rng:Rng,k:number){
  if(!k){
    for(let i=0;i<5;i++){
      const x=(i-2)*.362,h=.38+.115*rng()
      vessel(f,x,.292,.107,h,choose(dyes,rng),3)
      f.box(x+.122,table+h*.62,.292,.063,.213,.042,0x3c3937)
    }
    for(let i=0;i<11;i++){
      const x=(i-5)*.176
      f.upright(x,table,.76,.081+.286*rng(),.042,cloth,7,.062,Mat.Enamel)
    }
  }else if(k===2){
    for(let j=0;j<3;j++)for(let i=0;i<10;i++)
      vessel(f,(i-4.5)*.19,.256+.249*j,.068,.143+.036*(2-j),choose([0xffb848,0xa13626,0x753a26],rng),2)
  }else{
    for(let j=0;j<3;j++){
      const v=relative(f,(j-1)*.687,table,.501)
      v.box(0,.026,0,.636,.052,.55,0xa66e3a,Mat.Wood)
      if(k===1){
        for(let i=0;i<18;i++){
          const p=v.at((i%5-2)*.108,.109+Math.floor(i/15)*.083,Math.floor(i%15/5)*.151-.151)
          oval(f.b,p,.058,.054,.064,tint(0xf5b15e,.8+rng()*.226),Mat.Canvas,6,3,.27,3+i)
        }
      }else{
        for(const x of [-.143,.143])for(const z of [-.127,.127]){
          const h=.068+rng()*.05
          for(let t=0;t<(z<0?3:1);t++)v.upright(x,.052+t*h,z,h,.112,tint(0xfade98,1-.16*rng()),10,.109)
        }
      }
    }
  }
}

export function feira(b:Site){
  const {point,slots}=fairPlan(b.w)
  for(const {m,index,food:serves,side} of slots){
    const seed=78409+index*305+87*side,rng=random(seed)
    const {x,z,dx,dz}=point(m,side*2.28)
    const f=new Frame(b,x,b.w.terrain.y(x,z)+.042,z,-side*dx,-side*dz)
    stall(b,f,rng,seed)
    const kind=(index*3+(side===1?2:0))%5
    const mark=serves?(index+(side===1?2:0))%4:[7,6,5,4,4][kind]
    if(serves)food(f,rng,mark)
    else if(kind===0)leather(f,rng)
    else if(kind===1)ceramics(f,rng,false)
    else if(kind===2)cloths(f,rng)
    else if(kind===3)ceramics(f,rng,true)
    else paintings(f,rng)
    if(serves||index%3===1){
      const s=serves?.02:.371,t=1.014
      for(const x of [-.227,.227])b.rod(f.at(s+x,2.097,.926),f.at(s+x,1.876,t),.006,0x544536,4)
      f.box(s,1.746,t,.649,.314,.033,0x784836,Mat.Wood)
      print(f,s,1.746,t+.018,.649,.314,mark)
    }
  }
}
