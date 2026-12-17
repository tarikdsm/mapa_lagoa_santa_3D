import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { type Pair } from './masonry.ts'
import { type Site } from './site.ts'
import { balustrade } from './terrace.ts'
import { curtain, hotelBay } from './tower.ts'

const sandstone=0xe6ded4,grey=0x655e5e,white=0xe8e5d8,side=0xc2b39e,lead=0x453f3f
const blue=0x203944,red=0x9a4239,end=-21.02

function shop(b:Site,f:Frame,x0:number,x1:number,name:string,c:number,open:boolean){
  const x=(x0+x1)/2,w=x1-x0
  const g=relative(f,x,0,-.977)
  const y=g.at(0,0,.266)
  const ground=Math.min(-.1,b.w.terrain.y(y[0],y[2])-f.y)
  const n=Math.ceil(w/1.417)
  if(!open){
    curtain(g,0,3.983,w,2.247,n,2,0x717b7e)
    curtain(g,0,ground-.891,w,3.118-ground,n,2,0x688389)
  }else curtain(g,0,4.017,w,2.218,n,2)
  g.box(0,3.328,.077,w-.047,1.357,.144,c)
  letters(g,name,0,3.414,.154,w*.826,.413,.047,c===white?red:white)
  for(const d of [-1,1])g.box(d*(w/2-.065),2.459,.0,.135,7.281-ground,.317,white)
  for(let j=0;j<3;j++)g.box((j-1)*w*.318,2.574,.067,.266,.06,.133,0xffdb9c,Mat.Lamp)
}

function wing(b:Site,f:Frame,sign:number){
  const w=sign>0?33.527:32.561
  const mid=6.623+w*.5,outer=mid+w*.5
  const x=mid*sign
  const close=(x0:number,x1:number,t0:number,t1:number)=>{
    const outline:Pair[]=[[x0,t0],[x1,t0],[x1,t1],[x0,t1]]
    b.access.exclude(outline.map(([s,t])=>f.at(s*sign,0,t)))
    for(let i=0;i<4;i++){
      const a=outline[i],d=outline[(i+1)%4]
      b.access.fence(f.at(sign*a[0],0,a[1]),f.at(sign*d[0],0,d[1]),.078)
    }
  }
  if(sign>0){
    close(6.624,outer,end,-10.989)
    close(17.831,outer,-11.03,-.999)
    f.box(x,-.819,-16.007,w,14.583,10.027,sandstone)
    f.box((outer+17.855)/2,-.82,-5.976,outer-17.819,14.568,10.021,sandstone,Mat.Plaster)
    f.box(12.276,4.806,-5.985,11.296,3.296,10.021,side)
    shop(b,f,6.644,17.832,'RESTAURANTE E EVENTOS',blue,true)
    shop(b,f,17.842,23.436,'PIZZA',red,false)
    shop(b,f,23.444,29.031,'IMÓVEIS',white,false)
    shop(b,f,29.038,34.621,'CORREIOS',0x274f7c,false)
    shop(b,f,34.634,outer,'EMPRESAS',0x64855a,false)
  }else{
    close(6.624,outer,end,-.973)
    f.box(x,-.834,-11.004,w,14.613,20.036,sandstone,Mat.Plaster)
    shop(b,f,-13.125,-6.625,'TRANSAMERICA',0x225551,false)
    shop(b,f,-19.64,-13.136,'COWORKING',white,false)
    shop(b,f,-26.157,-19.67,'LAVANDERIA',0x587885,false)
    shop(b,f,-32.671,-26.171,'ACADEMIA',lead,false)
    shop(b,f,-outer,-32.687,'FARMÁCIA',white,false)
  }
  const upper=(a:number,d:number,t0:number,t1:number,base:number,top:number)=>{
    f.box((a+d)*.5*sign,(base+top)/2,(t0+t1)/2,d-a,top-base,t1-t0,white,Mat.Plaster)
  }
  upper(6.617,outer,end,-1.976,6.441,9.196)
  upper(sign<0?13.634:6.616,outer,end,-1.976,9.19,13.242)
  if(sign<0)upper(6.616,13.642,-11.087,-1.976,9.196,13.242)
  upper(14.022,outer,end,-.616,13.231,14.554)
  upper(6.621,14.051,end,-1.771,12.666,13.263)
  // Two open rows of balconies over a double-height commercial base.
  const bays=11,pitch=w/bays
  for(let j=0;j<2;j++){
    const y=6.454+j*3.153
    const g=relative(f,x,y,0)
    g.box(0,-.141,-1.082,w,.294,2.327,white,Mat.Slab)
    g.box(0,-.455,-.022,w+.017,j===0?1.201:.583,.227,grey,Mat.Metal)
    for(let i=0;i<=bays;i++){
      const s=w*(i/bays-.5)
      g.box(s,1.491,-1.087,.159,3.036,2.036,white,Mat.Plaster)
      if(!i)continue
      const v=relative(g,s-.5*pitch,0,-1.957)
      v.box(0,1.241,0,pitch-.344,2.458,.129,tint(0x795c4d,.895+i%4*.051),Mat.Wood)
      curtain(relative(v,0,0,.082),0,.035,pitch-.449,2.324,2,1,0x596865)
      v.box(0,1.221,.143,.05,2.433,.064,side)
      if((j+i+sign)%3===0){
        g.box(pitch*.246+s-pitch, .466,-1.084,.556,.131,.547,0x706358)
        for(const m of [-.192,.192])g.box(pitch*.246+s-pitch+m,.244,-1.092,.049,.475,.047,lead)
      }
    }
    balustrade(b,relative(g,0,.049,-.019),w,1.007,false)
    g.box(0,3.127,-1.042,w,.173,2.212,cream)
  }
  f.box(x,13.548,-3.117,w,1.935,6.089,sandstone,Mat.Plaster)
  f.box(x,13.613,-.126,w,2.118,.467,grey,Mat.Metal)
  f.box(x,14.706,-.145,w+.11,.088,.484,0xd0c9bd)
  for(let i=-12;i<=12;i++)f.box(x+i*w/25,13.633,.109,.021,2.063,.017,0x403838)
  const g=relative(f,outer*sign,0,0,sign)
  g.box(sign*10.726,13.532,0,20.929,2.125,.36,grey,Mat.Metal)
  if(sign<0){
    letters(g,'TRANSAMERICA',-7.42,13.596,.199,9.096,.776,.057,white)
    letters(g,'HOTEL',-15.66,13.608,.206,3.92,.767,.052,white)
    for(let i=0;i<6;i++)g.box(-3.977-i*2.72,14.755,.189,.38,.104,.341,0xffdfad,Mat.Lamp)
    curtain(relative(g,0,0,.027),-11.002,2.88,2.349,9.561,2,5,0x2983a1)
    g.box(-17.581,5.21,.184,5.638,3.721,.243,cream)
    letters(g,'LAGOA SANTA',-17.573,5.566,.321,4.53,.407,.019,0x24483d)
    letters(g,'MINAS GERAIS',-17.573,4.84,.323,4.229,.234,.017,red)
  }
}
const cream=0xece1ce

function rearTower(b:Site,f:Frame){
  const a=-35.062,d=40.076,t=-37.982,back=-24.527
  const h=8.643
  const x=(a+d)*.5,w=d-a
  f.box(x,(h-10)/2,(t+back)/2,w,h+10,back-t,0xd9d5ca,Mat.Plaster)
  f.box(x,h+.079,(t+back)/2,w,.199,back-t,0x98928b,Mat.Metal)
  const inset:Pair[]=[[a,t],[a,back],[d,back],[d,t]]
  b.access.exclude(inset.map(([s,t])=>f.at(s,0,t)))
  for(let k=0;k<4;k++){
    const v=inset[k],q=inset[(k+1)%4]
    b.access.fence(f.at(v[0],0,v[1]),f.at(q[0],0,q[1]),.144)
  }
  for(const side of [-1,1]){
    const front=side<0?t:back
    const g=relative(f,x,0,front,side<0?2:0)
    g.box(0,h+.254,0,w,.519,.133,white,Mat.Slab)
    for(let j=0;j<4;j++){
      for(let k=0;k<21;k++)hotelBay(g,(k-10)*3.508,6.625-j*3.068,1.641,71+3*j+k,1.474)
      g.box(0,5.022-j*3.068,.043,w,.191,.194,side<0?0x9f8e81:0xb9aaa1)
    }
  }
  for(const s of [-23.19,14.61]){
    f.box(s,9.269,-31.335,5.82,1.274,5.566,side)
    for(const v of [-1.288,1.288])f.upright(s+v,9.801,-31.366,1.155,1.122,0x627d8e,13,1.191,Mat.WaterTank)
  }
  for(let j=0;j<14;j++)f.box(-31.1+j*5.066,9.162,-26.836,4.721,.087,2.414,0x515257,Mat.Solar)
  for(let j=0;j<3;j++)f.box(0,1.726-j*3.11,-22.664,10.562,.273,4.472,white)
}

export function atlanticaShell(b:Site,f:Frame){
  for(const sign of [1,-1])wing(b,f,sign)
  // Central core in front of the pool. The third level opens into the suite.
  f.box(0,-1.772,-16.029,13.342,21.961,10,sandstone,Mat.Plaster)
  f.box(1.281,7.826,-5.402,10.833,2.85,11.833,side,Mat.Plaster)
  f.box(-5.288,7.819,-5.4,2.841,2.87,11.836,side)
  f.box(0,11.163,-5.441,13.323,4.992,11.204,white,Mat.Plaster)
  f.box(1.272,11.122,-15.967,10.681,4.032,10.062,white,Mat.Plaster)
  f.box(-4.567,12.873,-15.972,4.373,.706,10.041,white)
  f.box(0,15.168,-2.92,13.43,5.104,6.778,cream,Mat.Plaster)
  b.access.exclude([[-6.691,end],[6.691,end],[6.691,-11],[-6.691,-11]].map(([s,t])=>f.at(s,0,t)))
  const lake=relative(f,0,0,end,2)
  for(let k=0;k<21;k++){
    const x=(10-k)*3.644
    for(let j=0;j<5;j++){
      const y=10.982-j*3.152
      if(j===0&&x> -14&&x< -3.974)continue
      hotelBay(lake,-x,y,1.783,37*j+3*k)
    }
  }
  rearTower(b,f)
}
