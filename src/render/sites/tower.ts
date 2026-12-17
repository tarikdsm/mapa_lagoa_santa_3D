import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { type Site } from './site.ts'
import { shrub } from './garden.ts'

export function curtain(f:Frame,s:number,y:number,w:number,h:number,cols:number,rows:number,
                        color=0x3d85ab,joint=0x344148){
  const g=relative(f,s,y,0)
  g.panel(0,h*.5,.024,w,h,color,Mat.MirrorGlass,cols,rows,Math.round(s),Math.round(y))
  for(let i=0;i<=cols;i++)g.box((i/cols-.5)*w,h*.5,.032,.034,h,.063,joint)
  for(let j=0;j<=rows;j++)g.box(0,h*j/rows,.035,w,.035,.074,joint)
}

export function hotelBay(f:Frame,s:number,y:number,width:number,seed:number,height=1.612,c=0x525a60){
  const body=relative(f,s,y,0)
  const frame=seed%2===0?c:tint(c,1.162)
  body.box(0,0,.006,width+.23,height+.21,.07,0x595651)
  body.panel(0,0,.053,width,height,seed%5===0?0x4a6a71:0x7b958e,Mat.Glass)
  for(const j of [-1,1]){
    body.box(j*(width*.5+.037),0,.101,.078,height+.139,.11,frame)
    body.box(0,j*(height*.5+.023),.093,width+.129,.081,.139,frame)
    if((seed+2)%7){
      const m=width*(.076+.052*(Math.abs(seed+j)%7))
      body.box(j*(width-m)*.5,0,.06,m,height,.01,tint(0xadada6,.72+.17*((seed+4)%3)))
    }
  }
  body.box(0,0,.105,.051,height,.082,frame)
  body.box(0,-height*.294,.119,width,.045,.069,frame)
  body.box(0,-height*.5-.085,.162,width+.25,.073,.371,0xcecbc3,Mat.Slab)
}

export function pot(b:Site,f:Frame,r:number,h:number,seed:number,col=0x645343){
  f.upright(0,0,0,h,r*.681,col,11,r,Mat.Stone)
  f.upright(0,h-.043,0,.047,r*1.03,col,11)
  f.upright(0,h,0,.008,r*.938,0x534534,12)
  shrub(b,f.at(0,h),r*1.47,h,seed,0x55742e)
  b.post(f.at(0,0),r*.949)
}

export function clockFace(b:Site,f:Frame,r:number,hour:number){
  const pt=(a:number,l:number,d:number)=>f.at(Math.sin(a)*l,Math.cos(a)*l,d)
  b.rod(f.at(0,0),f.at(0,0,.096),r,0xbebbaa,24,r,Mat.Plain,true)
  b.rod(f.at(0,0,.092),f.at(0,0,.105),r*.918,0xf0e8cd,24,r*.918,Mat.Plain,true)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    b.rod(pt(a,r*.738,.113),pt(a,r*.871,.113),.006,0x373032,4)
  }
  b.rod(f.at(0,0,.119),pt(-hour*Math.PI/6,r*.47,.119),.009,0x222223,4)
  b.rod(f.at(0,0,.122),pt(-hour*Math.PI*2,r*.716,.122),.006,0x343435,4)
}

export function fins(f:Frame,s:number,t:number,y:number,w:number,h:number,n:number,c:number,depth=.232){
  for(let i=0;i<n;i++)f.box(s+w*((i+.5)/n-.5),y+h*.5,t,w/n*.61,h,depth,c,Mat.Wood)
}

export function railStair(b:Site,f:Frame,width:number,steps:number,rise:number,run:number,
                          color:number,rails=true,m:number=Mat.Stone){
  const step=run/steps,dh=rise/steps
  for(let j=0;j<steps;j++){
    const y=(j+1)*dh
    b.slab(f,0,y,(j+.5)*step,width,step+.001,y+.009,color,m)
    f.box(0,y+.003,j*step+.021,width+.008,.009,.034,0xafa596)
  }
  if(rails)for(const side of [-1,1]){
    const x=side*(width/2-.069),offset=.974
    const at=(v:number,h:number)=>f.at(x,rise*v+h,v*run)
    for(const i of [0,.5,1])b.rod(at(i,.0),at(i,offset),.026,0x989b9c,7)
    for(const y of [offset,offset*.507])b.rod(at(0,y),at(1,y),.027,0x9ca19e,7)
    b.access.fence(at(0,0),at(1,0),.048)
  }
}
