import { Frame, Mat } from '../batch.ts'
import { cabin, door, halfGap } from './bus-cabin.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { type Pair } from './masonry.ts'
import { type Site, tau } from './site.ts'

const orange=0xfa631a,amber=0xffc327,dark=0x1f2529,trim=0x33383b,gray=0xb9bfbc
const paint=0xf5f2dc,led=0xffab3a,axles=[-2.963,2.883]
const front=5.737,end=-5.763

/** Amber LED matrices. One quad per lit diode for the front and side signs. */
function destination(f:Frame,name:string,width:number){
  const digits:Record<string,number[]>={
    '6':[14,16,16,30,17,17,14],'0':[14,17,19,21,25,17,14],'2':[14,17,1,2,4,8,31],
    L:[16,16,16,16,16,16,31],A:[14,17,17,31,17,17,17],P:[30,17,17,30,16,16,16],
    I:[31,4,4,4,4,4,31],N:[17,25,25,21,19,19,17],H:[17,17,17,31,17,17,17],
    ' ':[0,0,0,0,0,0,0]
  }
  const d=width/(name.length*6-1)
  f.box(0,0,0,width+.159,d*7+.092,.051,0x161c21)
  for(let i=0;i<name.length;i++)for(let y=0;y<7;y++)for(let x=0;x<5;x++)
    if(digits[name[i]][y]&(16>>x))f.panel(width/2-(i*6+x+.5)*d,(3-y)*d,.028,d*.782,d*.782,led,Mat.Enamel)
}

function wheels(b:Site,f:Frame){
  for(const side of [-1,1])for(const t of axles){
    const hub=(s:number)=>f.at(s*side,.463,t)
    const wheel=(s:number,u:number,r:number,c:number,k=r)=>b.rod(hub(s),hub(u),r,c,23,k,0,true)
    wheel(.679,1.187,.462,0x252527)
    wheel(1.185,1.214,.453,0x343435,.405)
    wheel(1.215,1.226,.337,0x1c1d20,.295)
    wheel(1.225,1.233,.274,gray,.267)
    wheel(1.234,1.245,.231,0x737879,.22)
    wheel(1.247,1.258,.172,0xa5acab,.156)
    wheel(1.259,1.282,.094,t>0?gray:trim,.09)
    for(let j=0;j<10;j++){
      const spot=(s:number,r:number)=>f.at(side*s,.463+Math.sin(j*tau/10)*r,t+Math.cos(j*tau/10)*r)
      b.rod(spot(1.246,.201),spot(1.253,.201),.029,0x373a3b,6,.025,0,true)
      b.rod(spot(1.26,.126),spot(1.279,.126),.014,gray,6,.014,0,true)
    }
    const at=(j:number,r:number)=>f.at(side*1.249,.464+Math.sin(Math.PI*j/16)*r,t+Math.cos(Math.PI*j/16)*r)
    for(let j=0;j<16;j++){
      b.quad(at(j,.501),at(j,.552),at(j+1,.552),at(j+1,.501),dark)
      const p=at(j,.552),q=at(j+1,.552)
      b.quad(p,q,[q[0],f.y+1.083,q[2]],[p[0],f.y+1.083,p[2]],orange)
    }
  }
}

/** The right-hand side omits both doors. Window divisions, moving sashes
 * and black seals are geometry, with transparent openings to the real street. */
function flank(b:Site,f:Frame,side:number,a:number,d:number,n:number){
  const box=(y:number,t:number,h:number,w:number,c:number,x=1.209,r=.087)=>f.box(side*x,y,t,r,h,w,c)
  const mid=(a+d)*.5
  const shell=(low:number,high:number)=>{
    if(high<=low)return
    box(.668,(low+high)/2,.837,high-low,orange)
    box(.286,(low+high)/2,.07,high-low,0xe05418)
    box(.944,(low+high)/2,.012,high-low,0xd64e1f,1.256,.007)
  }
  let edge=a
  for(const t of axles)if(t>a&&t<d){
    shell(edge,t-.55);edge=t+.55
    box(.877,t,.396,1.116,trim,1.146,.088)
    box(.355,t-.527,.216,.055,dark)
    box(.355,t+.527,.216,.055,dark)
  }
  shell(edge,d)
  box(1.257,mid,.355,d-a,orange)
  box(1.492,mid,.123,d-a,dark)
  box(1.264,mid,.443,d-a,0xa2a19a,1.161,.034)
  box(2.894,mid,.158,d-a,dark)
  for(let i=0;i<=n;i++){
    const t=a+(d-a)*i/n
    box(2.171,t,1.361,.093,dark)
    if(!i)continue
    const low=t-(d-a)/n+.034,high=t-.034,span=high-low
    const p=(y:number,t:number)=>f.at(side*1.226,y,t)
    b.glass.quad(p(1.546,low),p(1.546,high),p(2.823,high),p(2.823,low),0x385c6d,Mat.Crystal)
    box(2.154,(low+high)*.5,.034,span,dark,1.232,.037)
    if(i%2)box(2.493,(low+high)*.5,.673,.028,trim,1.234,.03)
    for(const k of [-1,1]){
      const h=k>0?2.819:1.547
      for(const j of [-1,1]){
        const t=j===1?low:high
        b.triangle(p(h,t),p(h-k*.087,t),p(h,t+j*.087),dark)
      }
    }
  }
  for(let t=a+.203;t<d-.125;t+=.677){
    box(1.026,t,.054,.189,t-a<.4?paint:0xe9dddd,1.257,.012)
    box(1.026,t+.046,.057,.082,0xbf302b,1.266,.01)
  }
}

function symbol(b:Site,f:Frame){
  f.box(0,0,0,.317,.319,.008,0x2966b3)
  const p=(x:number,y:number)=>f.at(x,y,.011)
  const trace=(a:number,d:number)=>p(.024+Math.cos(a)*d,-.042+Math.sin(a)*d)
  for(let j=0;j<14;j++){
    const a=.41+j*.355
    b.quad(trace(a,.072),trace(a,.091),trace(a+.355,.091),trace(a+.355,.072),paint)
  }
  for(const [x,h,s,y] of [[.062,.064,.031,-.018],[.048,.022,-.032,.024],[.032,-.019,-.045,-.019],
    [-.045,-.019,-.084,-.081],[-.084,-.081,-.117,-.066]])b.rod(p(x,h),p(s,y),.011,paint,6)
  b.rod(f.at(.071,.096,.009),p(.071,.096),.027,paint,12,.027,0,true)
}

function nose(b:Site,f:Frame){
  // Rounded front corners and a raked three-section windscreen.
  const profile:Pair[]=[[-1.249,front],[-1.194,5.905],[-1.012,5.996],[0,6.053],[1.012,5.996],[1.194,5.905],[1.249,front]]
  const panel=(i:number,h:number,inset=0)=>f.at(profile[i][0],h,profile[i][1]-inset)
  for(let i=1;i<profile.length;i++){
    const band=(l:number,h:number,c:number,u=0,v=0)=>{
      const target=c<0?b.glass:b
      target.quad(panel(i-1,l,u),panel(i,l,u),panel(i,h,v),panel(i-1,h,v),
        c<0?0x456577:c,c<0?Mat.Crystal:Mat.Plain)
    }
    band(.247,.339,trim);band(.339,1.361,orange)
    band(1.361,1.435,dark);band(1.435,2.816,-1,0,.123)
    band(2.816,2.861,dark,.123,.127);band(2.861,3.226,amber,.127,.184)
    if(i!==3)b.rod(panel(i,1.397),panel(i,2.858,.128),.035,dark,6)
  }
  f.box(0,3.022,5.863,2.119,.435,.188,amber)
  f.box(0,2.97,5.621,2.241,.434,.162,trim)
  destination(relative(f,0,3.03,5.976),'6002 LAPINHA',1.847)
  symbol(b,relative(f,.336,1.656,6.056))
  for(const i of [-1,1]){
    const frontPoint=(s:number,y:number,z=.028)=>f.at(i*s,y,6.056-.056*s+z)
    const post=(h:number,t:number)=>f.at(i*1.249,h,t)
    b.quad(post(1.344,5.732),post(1.344,5.748),post(2.993,5.699),post(2.993,5.583),dark)
    const band=(x:number,l:number,h:number,u:number,r:number,t:number,c:number,z=.028,m:number=Mat.Plain)=>
      b.quad(frontPoint(x,l,z),frontPoint(u,r,z),frontPoint(u,t,z),frontPoint(x,h,z),c,m)
    band(0,1.038,1.207,.731,1.05,1.222,dark)
    band(.731,1.05,1.222,.875,1.136,1.213,dark)
    band(0,.45,.638,.736,.472,.653,dark)
    band(.736,.472,.653,1.128,.821,1.115,dark)
    for(let j=0;j<6;j++){
      const y=.476+j*.027
      band(0,y,y+.009,.724,y+.021,y+.029,trim,.034)
    }
    band(.855,.818,.946,1.12,.903,1.107,0xaab9bf,.045)
    band(.846,.791,.882,1.11,.903,1.042,0xf3f7fa,.052,Mat.Lamp)
    band(.868,.961,.985,1.126,1.111,1.14,amber,.054,Mat.Enamel)
    band(.021,.965,.985,.73,.976,1.01,0xb74815,.031)
    const pole=(s:number,y:number,z:number)=>f.at(s*i,y,z)
    b.rod(pole(.294,1.409,6.08),pole(.523,2.338,5.975),.019,dark,6)
    b.rod(pole(.374,2.067,6.016),pole(.661,2.651,5.954),.025,dark,5)
    b.rod(pole(1.123,2.752,5.823),pole(1.514,2.738,5.99),.025,gray,6)
    b.rod(pole(1.514,2.738,5.99),pole(1.531,2.311,6.007),.023,gray,6)
    f.box(i*1.517,2.133,6.012,.173,.424,.111,dark)
    f.box(i*1.517,2.133,5.946,.148,.381,.021,0xa1b5bc,Mat.Glass)
  }
  letters(f,'1715',-.481,.829,6.064,.307,.089,.009,paint)
  f.box(0,.378,6.071,.451,.131,.032,paint)
  f.box(0,.437,6.091,.452,.024,.011,0x31557d)
}

function trimBody(b:Site,f:Frame){
  f.box(0,3.117,.016,2.503,.298,11.609,amber)
  f.box(0,3.279,-.007,2.347,.095,11.484,amber)
  for(const s of [-1,1]){
    const side=relative(f,s*1.268,0,0,s)
    symbol(b,relative(side,-1.783*s,1.218,0))
    letters(side,'1715',3.654*s,1.279,0,.317,.11,.008,paint)
    if(s<0)letters(side,'LAGOA SANTA',-.041,1.253,0,1.626,.136,.01,paint)
    b.rod(f.at(s*1.159,3.222,-5.748),f.at(s*1.159,3.222,5.727),.104,amber,8,.104,0,true)
    for(const t of [-1.63,0,1.63]){
      f.box(1.257*s,.783,t,.012,.021,1.582,0xc84c19)
      f.box(1.26*s,.556,t+.769,.014,.434,.027,0xc84c19)
      f.box(1.272*s,.731,t+.419,.018,.045,.211,trim)
    }
    const at=(t:number,y:number)=>f.at(1.263*s,y,t)
    for(const [x,z,c,y] of [[1.338,1.09,amber,.307],[-2.701,-1.712,paint,.398]]){
      const mark=(t:number,w=0)=>at(x+(z-x)*(1-Math.cos(t*1.564))+w,1.42-(1.42-y)*Math.sin(t*1.564))
      for(let i=1;i<=12;i++)b.quad(mark((i-1)/12),mark(i/12),mark(i/12,-.073),mark((i-1)/12,-.073),c)
    }
    f.box(s*1.215,1.722,-5.689,.084,2.331,.136,dark)
  }
  for(const t of [-3.042,2.187]){
    f.box(0,3.36,t,.956,.104,.833,0xddd3be)
    for(let i=-4;i<=4;i++)f.box(0,3.422,t+i*.079,.647,.028,.039,trim)
  }
  f.box(0,1.73,end,2.491,2.937,.16,orange)
  f.box(0,2.225,end-.087,2.326,1.256,.124,dark)
  f.box(0,2.21,end-.163,2.176,1.082,.055,0x435766,Mat.Glass)
  f.box(0,1.917,end+.099,2.344,2.322,.08,0xa3a8a0)
  for(const d of [-1,1])for(let i=0;i<4;i++)f.box(1.06*d,.718+.177*i,end-.134,.185,.13,.107,
    i===3?amber:0xc73325,Mat.Enamel)
  for(let i=0;i<9;i++)f.box(0,.611+.066*i,end-.097,1.64,.033,.029,dark)
}

export function lapinha(b:Site,f:Frame){
  cabin(b,f)
  wheels(b,f)
  flank(b,f,-1,end,front,8)
  flank(b,f,1,end,-door-halfGap,1)
  flank(b,f,1,-door+halfGap,door-halfGap,5)
  flank(b,f,1,door+halfGap,front,1)
  for(const t of [-door,door])f.box(1.209,2.794,t,.088,.381,2*halfGap,dark)
  trimBody(b,f)
  nose(b,f)
  destination(relative(f,-1.272,1.233,2.084,-1),'6002',.48)
  destination(relative(f,1.272,1.233,2.084,1),'6002',.48)
}
