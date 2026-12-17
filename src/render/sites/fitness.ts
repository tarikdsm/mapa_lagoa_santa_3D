import { Frame, Mat, tint } from '../batch.ts'
import { type Site, tau } from './site.ts'
import { relative } from './details.ts'

const blue=0x234677,gold=0xffbb1d,black=0x272e35,metal=0xc7c9bf
function column(f:Frame,h:number,r=.062){
  f.upright(0,-.23,0,.257,.138,0x928271,10)
  f.upright(0,.013,0,.031,.129,blue,12)
  for(let i=0;i<4;i++)f.upright(.093*Math.cos(i*tau/4),.038,.093*Math.sin(i*tau/4),.025,.014,metal)
  f.upright(0,.041,0,h,r,blue,12)
  f.upright(0,h+.039,0,.033,r+.002,black,10,r*.84)
}
function hub(f:Frame,s:number,y:number,t:number,r:number,d:number,c=blue){
  f.b.rod(f.at(s,y,t-d*.5),f.at(s,y,t+d*.5),r,c,12,r,Mat.Plain,true)
  f.b.rod(f.at(s,y,t+d*.5),f.at(s,y,t+d*.5+.021),r*.492,metal,6,r*.424,Mat.Plain,true)
}

/** Two shoulder wheels, with hubs, spokes, grip sleeves and individual anchors. */
export function wheels(b:Site,f:Frame){
  column(f,1.45)
  for(const k of [-1,1]){
    const x=k*.434
    b.rod(f.at(0,1.105),f.at(x,1.359),.036,blue,8)
    hub(f,x,1.363,.107,.069,.268)
    const disk=relative(f,x,1.363,.201)
    const point=(a:number)=>disk.at(.371*Math.cos(a),.371*Math.sin(a))
    for(let j=0;j<28;j++){
      const a=tau*j/28,p=point(a)
      b.rod(p,point(a+tau/28),.021,gold,7)
      if(j%7===0)b.rod(disk.at(0,0),p,.019,gold,7)
    }
    hub(disk,k*.285,.141,.084,.025,.213,black)
    b.rod(point(.458+(k===1?0:2.226)),disk.at(k*.285,.141),.023,gold,6)
  }
  b.wall(f,0,.108,1.47,.196)
}

export function walker(b:Site,f:Frame){
  for(const side of [-1,1]){
    const x=.508*side
    column(relative(f,x,0,0),1.043,.054)
    const bearing=relative(f,x,1.034,0,1)
    hub(bearing,0,0,0,.087,.202)
    const t=side*.24
    b.rod(f.at(x*.797,.986),f.at(x*.797,.201,t),.043,gold,9)
    b.rod(f.at(x*.797,.202,t),f.at(x*.288,.202,t),.031,gold,8)
    f.box(x*.351,.214,t,.229,.065,.433,gold)
    f.box(x*.351,.25,t,.188,.012,.373,black)
    for(let j=-4;j<=4;j++)f.box(x*.351,.261,t+j*.039,.168,.012,.019,0x696e6d)
    b.rod(f.at(x,.598),f.at(x,1.228,-.422),.028,gold,8)
  }
  b.rod(f.at(-.511,1.228,-.422),f.at(.511,1.228,-.422),.033,gold,9)
  b.rod(f.at(-.394,1.228,-.422),f.at(.394,1.228,-.422),.039,black,9)
  b.wall(f,0,-.059,.791,.669)
}

function seat(f:Frame){
  f.upright(0,-.137,0,.532,.052,blue,10)
  f.box(0,.443,0,.441,.095,.428,gold)
  f.box(0,.488,0,.399,.022,.39,0x7b5325)
  f.box(0,.741,-.208,.372,.501,.081,gold)
  f.box(0,.759,-.161,.317,.444,.029,0x72512c)
}
export function press(b:Site,f:Frame){
  column(f,2.03,.077)
  for(const side of [-1,1]){
    const g=relative(f,0,0,0,side===1?0:2)
    seat(relative(g,0,0,.375))
    g.box(0,.261,.413,.154,.131,.738,blue)
    for(const k of [-1,1]){
      const x=.317*k
      b.rod(g.at(x,1.91,.098),g.at(x,1.281,.662),.037,gold,8)
      b.rod(g.at(x,1.281,.662),g.at(x*.414,1.281,.662),.028,black,8)
      b.rod(g.at(x,1.908,.098),g.at(0,1.908,.018),.04,gold,8)
      hub(relative(g,x,1.908,.098,k),0,0,0,.067,.094)
      g.box(x,.111,1.095,.231,.226,.061,blue)
      b.rod(g.at(x,.111,1.095),g.at(0,.041),.043,blue,8)
    }
  }
  b.wall(relative(f,0,0,0,1),0,0,1.9,.612)
}

export function twisting(b:Site,f:Frame){
  column(f,1.162)
  for(let j=0;j<3;j++){
    const g=relative(f,0,0,0,4*j/3)
    g.box(0,.062,.388,.115,.093,.733,blue)
    g.upright(0,-.135,.733,.282,.085,blue,11)
    g.upright(0,.147,.733,.056,.286,gold,22)
    for(const k of [-1,1])g.box(.113*k,.211,.726,.104,.019,.243,black)
    b.rod(g.at(0,.963),g.at(0,1.103,.368),.024,gold,7)
    b.rod(g.at(-.257,1.103,.368),g.at(.257,1.103,.368),.027,gold,7)
    b.post(g.at(0,0,.733),.244)
  }
  b.post(f.at(0,0),.145)
}

export function waste(f:Frame){
  f.upright(0,-.18,0,.92,.079,0x625138,8)
  f.upright(0,.391,0,.575,.156,0x342f27,11,.232)
  f.box(0,.38,0,.313,.072,.361,0x635443)
  for(let i=0;i<12;i++){
    const g=relative(f,0,0,0,i/3)
    f.b.rod(g.at(0,.358,.159),g.at(0,.996,.243),.041,tint(0x9f8453,.76+(i%3)*.14),5,.054,Mat.Wood,true)
  }
  for(const [y,r] of [[.415,.191],[.925,.255]])for(let i=0;i<12;i++){
    const p=(a:number)=>f.at(Math.sin(a*tau/12)*r,y,Math.cos(a*tau/12)*r)
    f.b.rod(p(i),p(i+1),.014,black,5)
  }
}
