import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { tau, type Site } from './site.ts'

const wood=0x654733,steel=0x2a2b2a,pearl=0xeee8da,gold=0xd5a045

/** A separate original picture atlas. The panels in the real exhibition change. */
export function framed(f:Frame,s:number,y:number,t:number,id:number,w:number) {
  const h=w*.889
  f.box(s,y,t,w+.164,h+.154,.066,0x674837,Mat.Wood)
  f.box(s,y,t+.025,w+.085,h+.077,.051,pearl)
  const u=(id%4+.011)*.25,v=(2-Math.floor(id/4)+.012)/3
  f.panel(s,y,t+.052,w,h,0xffffff,Mat.Gallery,.978/4,.976/3,u,v)
  f.box(s,y-h*.5-.177,t,.26,.076,.035,0xbb935b)
  f.box(s,y-h*.5-.176,t+.019,.151,.009,.006,0x584139)
}

export function wicker(f:Frame,s:number,t:number,h:number,r:number,top=7.195){
  const wire=0x554332
  f.upright(s,h+.198,t,Math.max(.2,top-h-.198),.015,wire,4)
  f.upright(s,h-.237,t,.451,.075,0xffe4a2,9,.08,Mat.Lamp)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    const p=(j:number)=>{
      const d=(.321+.679*Math.cos(j*Math.PI/6))*r
      return f.at(s+d*Math.sin(a),h+j*r*.721,t+d*Math.cos(a))
    }
    for(let j=-3;j<3;j++)f.b.rod(p(j),p(j+1),.0148,0xc48a4c,4)
    const k=a+tau/12
    for(const v of [-1,0,1]){
      const d=(v?.321:1)*r
      f.b.rod(p(3*v),f.at(s+d*Math.sin(k),h+v*r*2.163,t+d*Math.cos(k)),.021,wood,4)
    }
  }
}

function kite(f:Frame,s:number,t:number,y:number,i:number) {
  const colors=[0xcb343b,0xf2c326,0x1983cd,0x59a23f,0xb3408b]
  const flag=(a:number)=>colors[(a+i)%5]
  const v=[f.at(s-.31,y,t),f.at(s,y+.389,t),f.at(s+.31,y,t),f.at(s,y-.421,t)]
  for(let a=0;a<4;a++)f.b.triangle(v[a],v[(a+1)%4],f.at(s,y,t+.091),flag(a))
  const p=(j:number)=>f.at(s+.086*Math.sin(j*.911+i),y-.421-j*.086,t+.07*Math.cos(j*.831+i))
  for(let j=0;j<6;j++){
    f.b.rod(p(j),p(j+1),.007,0x766151,4)
    const [x,h,z]=p(j)
    f.b.triangle(p(j),[x+.087,h-.044,z],[x+.083,h+.024,z+.031],flag(j))
  }
}

export function gallery(b:Site,f:Frame){
  // Truss grid, freestanding walls and temporary display in the southern hall.
  for(const k of [-1,1]){
    const g=relative(f,3.355*k,0,-47.27,-k)
    g.box(0,1.619,-.093,20.08,3.332,.186,0xe9e5dc,Mat.Plaster)
    b.wall(g,0,0,20.08,.234)
    for(const edge of [-9.985,9.985])g.box(edge,1.663,.001,.067,3.392,.18,steel)
    g.box(0,.098,.04,20.129,.185,.08,wood)
    g.box(0,3.285,.033,20.218,.078,.101,steel)
    for(let i=0;i<6;i++){
      const s=(i-2.5)*3.213
      framed(g,s,1.652,.059,i+(k===1?0:6),i%2===0?1.812:1.516)
      g.box(s,3.201,.745,.066,.062,1.485,steel)
      g.b.rod(g.at(s,3.262,1.378),g.at(s,3.036,1.204),.074,steel,7,.094)
      g.b.rod(g.at(s,3.04,1.21),g.at(s,3.016,1.191),.087,0xfff1dc,7,.088,Mat.Lamp,true)
    }
  }
  for(let i=0;i<7;i++){
    const t=-37.267-i*3.34
    f.box(0,3.352,t,6.84,.09,.086,steel)
    if(i%3===0){
      f.box(0,3.937,t,6.84,.092,.092,steel)
      for(let j=-4;j<4;j++){
        b.rod(f.at(j*.843,3.392,t),f.at((j+.5)*.843,3.913,t),.035,steel,4)
        b.rod(f.at((j+.5)*.843,3.913,t),f.at((j+1)*.843,3.392,t),.035,steel,4)
      }
    }
    if(i>0)kite(f,(i%2?1:-1)*1.878,t-.14,3.07,i)
  }
  for(const s of [-1.683,0,1.683])f.box(s,3.41,-47.264,.071,.078,20.28,steel)
  f.box(0,3.623,-37.126,4.413,.623,.194,0x674833,Mat.Wood)
  letters(f,'GALERIA',0,3.642,-36.997,2.698,.341,.025,pearl)
  for(const t of [-41.53,-51.56]){
    const k=t< -50?1:-1
    f.box(k*1.866,.235,t,1.91,.423,.476,0xb49b72,Mat.Wood)
    b.wall(f,k*1.866,t,1.909,.451)
    f.box(k*1.866,.477,t,2.067,.078,.591,0x937046,Mat.Wood)
  }
}

export function pottery(f:Frame,x:number,y:number,t:number,r:number,c:number) {
  const p=[[0,.54],[.16,.79],[.82,1],[1.27,.94],[1.74,.504],[2.03,.457],[2.18,.536]]
  for(let i=1;i<p.length;i++){
    const [a,d]=p[i-1],[h,q]=p[i]
    f.b.rod(f.at(x,y+a*r,t),f.at(x,y+h*r,t),d*r,c,10,q*r)
  }
  f.upright(x,y+r*.862,t,.148*r,r*1.01,gold,10,r*.987)
  f.upright(x,y+2.161*r,t,.021*r,.43*r,tint(c,.32),10,.43*r)
}

function produce(f:Frame,i:number) {
  const fruit=[0xeaa844,0x8a942d,0xca3b2e,0xf3c136,0x773742,0xbd8338]
  for(let j=0;j<3;j++){
    const x=(j-1)*.836,r=(i+j)%fruit.length
    f.box(x,.913,0,.814,.107,.617,0x9c6c41,Mat.Wood)
    for(const s of [-1,1]){
      f.box(x,.998,s*.304,.803,.149,.029,0xba8c52,Mat.Wood)
      f.box(x+s*.394,.997,0,.027,.153,.612,0xa07546,Mat.Wood)
    }
    for(let k=0;k<14;k++) {
      const h=k>9?1.173:1.059
      const a=x+(k%5-2)*.149+(k>9?.082:0),t=k>9?0:k>4?.12:-.117
      f.upright(a,h-.084,t,.095,.055,fruit[r],6,.094)
      f.upright(a,h+.011,t,.06,.094,tint(fruit[r],1.016),6,.053)
    }
  }
}

export function counter(b:Site,g:Frame,i:number) {
  const names=['CAFÉ','DOCES','QUEIJOS','BARRO','FLORES','FRUTAS','PÃES','MINAS']
  const shade=[0x325448,0x88452f,0x395663,0xaa6d36][i%4]
  g.box(0,1.616,-1.406,4.489,3.26,.203,0xc7b8a6,Mat.Brick)
  g.box(0,.391,0,3.68,.824,.864,0x805137,Mat.Wood)
  b.wall(g,0,0,3.62,.839)
  g.box(0,.858,0,3.82,.109,.943,0x534138,Mat.Wood)
  g.box(0,.371,.444,3.447,.523,.05,shade)
  for(const sign of [-1,1]){
    g.box(sign*1.99,1.603,.038,.134,3.216,.153,wood)
    g.box(sign*2.156,1.471,-.759,.065,2.963,1.49,wood,Mat.Wood)
    b.post(g.at(sign*1.991,0,0),.092)
    g.box(0,1.869+sign*.297,-1.029,3.892,.084,.591,0x814825,Mat.Wood)
  }
  g.box(0,2.96,.17,4.109,.548,.213,shade)
  letters(g,names[i%8],0,2.959,.297,1.81,.319,.028,0xfae6b6)
  // Striped awning on individually framed market stalls.
  for(let j=0;j<11;j++){
    const p=(s:number,t:number)=>g.at(-2.173+(j+s)*4.346/11,2.769-t*.318,t*1.161+.101)
    const c=j%2?shade:pearl
    g.b.quad(p(0,0),p(1,0),p(1,1),p(0,1),c)
    g.box((j-5)*4.346/11,2.372,1.264,4.346/11,.177,.022,c)
  }
  const kind=i%8
  if(kind===5||kind===4)produce(g,kind===5?2:3)
  else if(kind===3||kind===7){
    for(let j=-4;j<=4;j++)pottery(g,j*.382,.921,.067,.126+.044*Math.cos(j*1.77),j%2?0xa34e2e:0x588082)
  }else{
    for(let j=-4;j<=4;j++){
      const h=1+(j+6)%3
      if(kind===0||kind===1){
        g.upright(j*.384,.915,0,.126*h,.104,kind===0?0x69392a:0x985839,9,.104)
        g.upright(j*.384,.916+.126*h,0,.049,.116,0xa6713c,9,.116)
        g.upright(j*.384,.949,0,.072,.109,0xd2b479,9,.109)
      }else{
        g.upright(j*.384,.905,0,.109*h,.172,0xe2c474,12,.163)
        g.upright(j*.384,.92,0,.056,.174,shade,12,.174)
      }
    }
  }
  for(let k=0;k<14;k++){
    const x=(k%7-3)*.452,h=k>6?2.221:1.62
    g.upright(x,h,-1.051,.235,.094,k%3===0?0x778440:0x8e502a,7,.097)
    g.upright(x,h+.061,-1.051,.101,.099,0xf2d5a1,7,.099)
    g.upright(x,h+.248,-1.051,.057,.098,gold,7,.094)
  }
}
