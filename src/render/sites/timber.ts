import { Frame, Mat, tint, type V } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { atGround, type Site } from './site.ts'

const log=0xa98057,end=0xc79c72,dark=0x604837,red=0xae4b2f,iron=0x45423a
function timber(f:Frame,a:V,d:V,r=.072,c=log) {
  f.b.rod(a,d,r,c,9,r*.986,Mat.Wood,true)
}
function rail(b:Site,f:Frame,x:number,t:number,u:number,v:number,y:number,h:number,n:number){
  const point=(s:number,w:number)=>f.at(x+s*(u-x),y+(h-y)*s+w,t+s*(v-t))
  timber(f,point(0,.91),point(1,.91),.047)
  timber(f,point(0,.111),point(1,.111),.039)
  for(let j=1;j<n;j++)timber(f,point(j/n,.054),point(j/n,.874),.033,tint(log,.839+(j%3)*.052))
  b.access.fence(point(0,0),point(1,0),.058)
}

function treehouse(b:Site,f:Frame,s:number,y:number,roof:boolean){
  // Keep an adult eye clear of the eaves at the start of the slide.
  const eave=3.307
  b.slab(f,s,y,0,1.52,1.587,.118,dark,Mat.Wood)
  for(let j=-4;j<=4;j++)f.box(s+.164*j,y-.009,0,.157,.038,1.578,tint(log,.92+.063*(j%2)),Mat.Wood)
  for(const k of [-1,1])for(const d of [-1,1]){
    const x=s+k*.712,z=d*.74,h=roof?eave+.042:2.364
    timber(f,f.at(x,-.281,z),f.at(x,h,z),.089)
    b.post(f.at(x,0,z),.086)
    f.upright(x,h-.028,z,.039,.09,end,9)
    for(const w of [y-.062,y+.898])b.rod(f.at(x,w,z+d*.079),f.at(x,w,z+d*.097),.019,iron,7,.019,Mat.Plain,true)
  }
  rail(b,f,s-.685,-.736,s+.685,-.736,y,y,9)
  const side=s===0?-.709:.709
  rail(b,f,s+side,-.722,s+side,.727,y,y,9)
  if(!roof)return
  for(const k of [-1,1]){
    const z=k*.949,h=eave
    timber(f,f.at(-.882,h,z),f.at(.882,h,z),.069,red)
    for(const l of [-1,1])timber(f,f.at(l*.745,h,z),f.at(l*.745,h+.432,0),.056,log)
    for(let j=-6;j<=6;j++){
      const x=.137*j
      for(const shift of [0,.049]){
        const p=(a:number,t:number)=>f.at(x+.067*a,h+.026+shift+.429*(1-t),z*t)
        b.quad(p(-1,0),p(1,0),p(1,1),p(-1,1),tint(dark,.896+shift*4+(j%3)*.04),Mat.Wood)
      }
    }
    timber(f,f.at(-.908,h+.033,z),f.at(.908,h+.033,z),.039,dark)
  }
  timber(f,f.at(-.908,eave+.477,0),f.at(.908,eave+.477,0),.043,dark)
}

export function balcony(b:Site,f:Frame){
  treehouse(b,f,0,1.391,true)
  treehouse(b,f,3.616,1.146,false)
  for(const k of [-1,1]){
    timber(f,f.at(.714,1.27,k*.729),f.at(2.911,1.021,k*.729),.071,red)
    b.access.fence(f.at(.712,0,k*.721),f.at(2.909,0,k*.721),.047)
    for(const h of [.136,.877])timber(f,f.at(.714,1.385+h,k*.725),f.at(2.907,1.146+h,k*.725),.044,dark)
    for(let j=0;j<14;j++){
      const at=(i:number,h:number)=>f.at(.729+i*.1532,1.378-i*.0168+h,k*.725)
      for(const l of [0,1])b.rod(at(j+l,.127),at(j+1-l,.859),.009,iron,4)
    }
    timber(f,f.at(2.887,1.249,k*.729),f.at(1.483,-.165,k*.729),.069,red)
    b.post(f.at(1.483,0,k*.729),.061)
  }
  b.deck(f.at(.721,1.392,-.736),f.at(2.909,1.147,-.736),f.at(2.909,1.147,.736),
    f.at(.721,1.392,.736),dark,Mat.Plain)
  for(let j=0;j<13;j++)f.box(.84+.162*j,1.37-j*.018,.002,.154,.077,1.495,tint(log,.984+.034*(j%3)))
  // The steps and slide are collision faces, not a trigger to switch cameras.
  for(let j=0;j<6;j++){
    const z=2.277-j*.277
    b.slab(f,3.616,.122+.204*j,z,1.093,.286,.067,tint(log,.96+(j%2)*.048),Mat.Wood)
  }
  for(const k of [-1,1]){
    const x=3.616+.547*k
    timber(f,f.at(x,-.071,2.481),f.at(x,1.127,.664),.069)
    timber(f,f.at(x,.889,2.473),f.at(x,2.012,.699),.042)
    timber(f,f.at(x,-.121,2.421),f.at(x,1.073,2.421),.057)
    b.access.fence(f.at(x,0,.719),f.at(x,0,2.443),.042)
  }
  const sections=[[.661,1.382],[.939,1.369],[1.224,1.267],[2.678,.337],[2.887,.212],[3.115,.144],[3.542,.093]]
  for(let j=1;j<sections.length;j++){
    const [t,y]=sections[j-1],[u,h]=sections[j]
    const p=(k:number,d:number,i:number)=>f.at(k*.436,(i?h:y)+d,i?u:t)
    b.deck(p(-1,0,0),p(1,0,0),p(1,0,1),p(-1,0,1),0x989693,Mat.Metal)
    for(const k of [-1,1]){
      b.quad(p(k,-.064,0),p(k,.155,0),p(k,.155,1),p(k,-.064,1),0x815733,Mat.Wood)
      timber(f,p(k,.162,0),p(k,.162,1),.036)
      b.access.fence(p(k,0,0),p(k,0,1),.028)
    }
  }
  for(const k of [-1,1])f.upright(k*.341,-.188,3.229,.388,.042,dark,8)
}

export function swings(b:Site,f:Frame){
  const x=-4.153
  timber(f,f.at(-.698,2.68,-.715),f.at(x-.221,2.68,-.715),.102)
  for(const k of [-1,1]){
    const foot=f.at(x,-.396,-.715+1.279*k)
    timber(f,foot,f.at(x,2.901,-.715-.125*k),.081,k===1?red:log)
    b.post(foot,.072)
  }
  timber(f,f.at(x,.927,-1.577),f.at(x,.927,.147),.063)
  b.access.fence(f.at(x,0,-1.56),f.at(x,0,.141),.072)
  for(const [s,d] of [[-1.617,.146],[-3.167,-.183]]){
    for(const k of [-1,1]){
      const u=s+.329*k
      f.upright(u,2.518,-.715,.239,.047,iron,8)
      for(let j=0;j<36;j++){
        const h=j/36
        const p=(t:number,a:number)=>f.at(u+a,2.557-2.047*t,-.715+d*t)
        if(j%2===0)b.rod(p(h,0),p(h+1/36,0),.011,iron,5)
        else for(const sign of [-1,1])b.rod(p(h,.011*sign),p(h+1/36,.011*sign),.006,iron,5)
      }
    }
    f.box(s,.472,d-.715,.698,.097,.331,dark,Mat.Wood)
    b.wall(f,s,d-.715,.53,.218)
  }
}

function marker(b:Site,f:Frame){
  f.box(0,.756,0,1.047,1.887,.193,0xc4bbab,Mat.Stone)
  f.box(0,1.261,.114,.947,.686,.042,0x877c6a)
  f.panel(0,1.262,.139,.928,.667,0xe2daca,Mat.Marble)
  const gray=0x51443a
  for(const k of [-1,1])for(const d of [-1,1])
    b.rod(f.at(.426*k,1.266+.291*d,.139),f.at(.426*k,1.266+.291*d,.156),.009,gray,8,.008,Mat.Plain,true)
  f.box(0,1.486,.152,.09,.068,.017,gray)
  for(let i=-2;i<=2;i++)f.box(i*.02,1.534,.152,.012,.031,.016,gray)
  f.upright(0,1.419,.153,.042,.027,gray,5,.046)
  letters(f,'LAGOA SANTA',0,1.381,.153,.312,.028,.004,gray)
  letters(f,'PRAÇA DO PIQUENIQUE LITERÁRIO',0,1.27,.153,.824,.036,.005,gray)
  for(const y of [1.329,1.212])f.box(0,y,.149,.863,.006,.009,gray)
  letters(f,'JOANA D ARC',0,1.147,.153,.361,.024,.004,gray)
  for(const [j,t] of ['LEITURA','ORLA','CULTURA'].entries())letters(f,t,.275-.274*j,1.041,.153,.198,.019,.005,gray)
  b.wall(f,0,0,.981,.188)
}

export function woodPlayground(b:Site,f:Frame){
  balcony(b,f)
  swings(b,f)
  marker(b,atGround(f,b.w,4.747,4.155,.11))
}

export function pergola(b:Site,f:Frame){
  // Eucalyptus posts, split span. The front benches leave the central bay open.
  for(const sign of [-1,1]){
    const t=sign*1.359
    timber(f,f.at(-4.244,2.497,t),f.at(4.244,2.497,t),.109)
    for(let j=-1;j<=1;j++){
      const s=j*3.895,p=f.at(s,-.345,t)
      timber(f,p,f.at(s,2.587,t),.092,0xaf936f)
      b.post(p,.095)
      for(const k of [-1,1])b.rod(f.at(s,2.477,t+.096*k),f.at(s,2.477,t+.114*k),.023,iron,7,.022,Mat.Plain,true)
    }
    const end=relative(f,sign*3.705,0,0,1)
    for(const [frame,s,v,w] of [[end,0,-sign*.15,2.294],[f,1.974*sign,1.225,3.369]] as const){
      for(const k of [-1,1]){
        timber(frame,frame.at(s+k*w*.397,-.22,v),frame.at(s+k*w*.397,.432,v),.094)
        frame.box(s,.423,v+k*.117,w,.109,.214,0x9c7d5b,Mat.Wood)
      }
      b.access.fence(frame.at(s-w*.437,0,v),frame.at(s+w*.437,0,v),.174)
    }
  }
  for(let i=-9;i<=9;i++){
    const position=(k:number)=>f.at(i*.452,2.656+(i%2)*.012,k*1.908)
    timber(f,position(-1),position(1),.073,tint(0xa88f74,1.067+(i%3)*.028))
  }
}
