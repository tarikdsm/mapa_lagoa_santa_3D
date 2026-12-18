import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { type Pair, prism } from './masonry.ts'
import { townPlan } from './terminal-plan.ts'
import type { Site } from './site.ts'

const teal=0x81b9bb,base=0x656b69,steel=0x353c3c,white=0xf1ece1,red=0x963737
const wall=.147

function side(b:Site,f:Frame,[s,t]:Pair,[u,v]:Pair){
  const a=f.at(s,0,t),d=f.at(u,0,v),span=Math.hypot(s-u,t-v)
  const edge=new Frame(b,(a[0]+d[0])/2,f.y,(a[2]+d[2])/2,(d[0]-a[0])/span,(d[2]-a[2])/span)
  edge.box(0,1.59,0,span+.074,3.18,wall,teal,Mat.Plaster)
  edge.box(0,.494,0,span+.088,.988,.169,base,Mat.Stone)
  b.access.fence(a,d,.095)
  return {edge,span}
}

function sign(f:Frame,title:string,w:number,c:number){
  f.box(0,2.664,.093,w,.412,.078,c)
  letters(f,title,0,2.664,.136,Math.min(w-.22,title.length*.213),.202,.012,white,0,.063)
}

// Real depth behind the half-height counter, with a shelf of groceries or
// stationery. The last counter opens onto the waiting hall.
function service(b:Site,f:Frame,w:number,kind:'food'|'ticket'|'book'){
  f.box(0,.512,0,w,1.024,.175,base,Mat.Stone)
  f.box(0,1.04,.021,w+.129,.069,.481,white,Mat.Marble)
  b.wall(f,0,0,w,.331)
  f.box(0,2.287,0,w,.21,.159,0xabb5ae,Mat.Blind)
  for(const s of [-w/2,w/2])f.box(s,1.618,.005,.076,1.178,.091,steel)
  if(kind==='ticket'){
    for(const s of [-.623,.623]){
      f.box(s,.684,-.664,1.04,.167,.744,0x695844)
      f.box(s,1.094,-.721,.425,.337,.086,steel)
      f.box(s,1.137,-.656,.268,.074,.053,base)
      f.box(s,1.588,.015,.043,1.152,.05,0xb5b8b1)
      f.box(s,1.134,.012,.231,.074,.317,steel)
      f.box(s,1.151,.038,.166,.047,.348,white)
      f.box(s,1.206,.12,.136,.018,.126,0xe2c86d)
    }
    b.glass.quad(f.at(-w*.5,1.225),f.at(w*.5,1.225),f.at(w*.5,2.19),f.at(-w*.5,2.19),0x91c5cd,Mat.Crystal)
    f.box(0,1.912,.048,w,.116,.033,0x40899d)
    return
  }
  const colors=[0xe5a740,0x9d4436,0x664735,0x55936b,0xa44a37,0xe8d698]
  const l=Math.min(w,1.62),pitch=l/8
  for(let j=0;j<4;j++){
    const y=.746+j*.32
    f.box(0,y,-1.409,l,.044,.328,0x6b5243)
    for(let i=0;i<8;i++){
      const x=pitch*(i-3.5),c=colors[(i+3*j)%6]
      if(kind==='food'){
        f.upright(x,y+.032,-1.394,.228,.061,c,7,.07)
        f.upright(x,y+.094,-1.394,.068,.071,white,7)
      }else{
        f.box(x,y+.141,-1.351,.163,.233,.058,c)
        f.box(x,y+.211,-1.317,.125,.026,.014,white)
      }
    }
  }
  if(kind==='food'){
    f.box(.014,1.379,-.237,1.17,.057,.412,steel)
    for(const i of [-1,1])f.box(.014+i*.558,1.192,-.088,.031,.365,.032,steel)
    for(let j=-3;j<=3;j++)f.upright(j*.143,1.079,-.15,.091,.061,0xd69244,8,.037)
    b.glass.quad(f.at(-.561,1.076,-.058),f.at(.583,1.076,-.058),f.at(.583,1.367,-.058),f.at(-.561,1.367,-.058),0xb4d1d3,Mat.Crystal)
  }
}

function room(b:Site,f:Frame,ring:Pair[],label:string,kind:'food'|'ticket'|'book'|'door'|'open',front=0){
  // Front edge runs along local X. Its normal always faces the public space.
  const a=ring[front],d=ring[(front+1)%ring.length],w=Math.hypot(d[0]-a[0],d[1]-a[1])
  const face=relative(f,(a[0]+d[0])/2,0,(a[1]+d[1])/2,-Math.atan2(d[1]-a[1],d[0]-a[0])*2/Math.PI)
  for(let i=0;i<ring.length;i++){
    if(i!==front)side(b,f,ring[i],ring[(i+1)%ring.length])
  }
  prism(f,ring,3.05,3.296,teal,Mat.Plaster,0xb6b5ad,Mat.Slab)
  face.box(0,2.765,0,w+.086,.857,wall,teal,Mat.Plaster)
  sign(face,label,w-.075,kind==='food'?red:kind==='ticket'?0x18468b:0x25545e)
  const span=kind==='door'?Math.min(.913,w-.161):Math.min(w-.339,2.83)
  for(const i of [-1,1]){
    const width=(w-span)/2
    face.box(i*(w+span)/4,1.171,0,width,2.342,wall,teal,Mat.Plaster)
    face.box(i*(w+span)/4,.494,0,width,.988,.176,base,Mat.Stone)
    b.wall(face,i*(w+span)/4,0,width,.15)
  }
  if(kind==='door'){
    face.box(0,1.166,.014,span,2.332,.111,0xc3c3b9,Mat.Blind)
    face.box(span*.35,1.066,.126,.159,.048,.099,steel)
    b.wall(face,0,.019,span,.124)
    b.access.exclude(ring.map(([s,t])=>f.at(s,0,t)))
    return
  }
  for(const s of [-.596,.596])face.box(s,3.014,-1.236,.215,.103,1.418,0xfff3d9,Mat.Lamp)
  if(kind==='open'){
    // Recessed counter. Leave the metallic shutter raised for entry.
    face.box(0,2.244,-.018,span,.239,.213,0xbbc0be,Mat.Blind)
    for(const d of [-1,1])face.box(d*(span/2-.058),1.103,0,.087,2.2,.091,steel)
    const desk=relative(face,0,0,-1.868)
    desk.box(0,.502,0,2.61,1.004,.56,0x764c31,Mat.Wood)
    desk.box(0,1.035,0,2.674,.078,.684,white,Mat.Marble)
    desk.box(-.8,1.242,0,.361,.354,.33,steel)
    desk.panel(-.8,1.269,.171,.284,.141,0x73918c)
    for(let j=0;j<5;j++){
      const x=j*.248-.273
      desk.upright(x,1.071,0,.407,.103,0xc1945f,10)
      desk.upright(x,1.429,0,.061,.11,red,10)
      desk.box(x,1.271,.102,.165,.102,.021,white)
    }
    b.solid(desk,0,0,2.61,.56)
    // Small blackboard and the coffee canister behind the service counter.
    face.box(.12,1.938,-3.052,1.723,.841,.088,0x835637,Mat.Wood)
    face.panel(.12,1.938,-2.998,1.651,.771,0x283739)
    for(const [j,label] of ['CAFÉ','PÃO DE QUEIJO','SUCO'].entries()){
      letters(face,label,.117,2.169-j*.219,-2.99,label.length*.073,.102,.008,white)
    }
    desk.box(.987,1.126,.058,.382,.101,.368,steel)
    desk.upright(.987,1.167,0,.485,.157,0xbfc3c2,13)
    desk.upright(.987,1.642,0,.078,.168,steel,13,.082)
    desk.box(.981,1.354,.184,.065,.041,.126,steel)
    desk.upright(.978,1.158,.212,.093,.041,white,8,.048)
  }else service(b,face,span,kind)
}

export function kiosks(b:Site,f:Frame){
  // Municipal 2010 annexes 1–4. The paired ends are chamfered, and the
  // opposite rows are staggered, leaving a diagonal passage in between.
  room(b,f,[[4.43,-20.53],[4.43,-16.90],[5.99,-15.94],[7.61,-15.94],[7.61,-20.53],[6.02,-21.43]],'01 LANCHES','food')
  room(b,f,[[4.43,-14.94],[4.43,-11.34],[6.02,-10.43],[7.61,-11.34],[7.61,-15.93],[5.99,-15.93]],'02 CAFÉ','open')
  room(b,f,[[.748,-11.8],[.748,-15.32],[-.86,-16.21],[-2.46,-15.32],[-2.46,-10.82],[-.88,-10.82]],'03 TURISMO','book')
  room(b,f,[[.748,-6.39],[.748,-9.89],[-.88,-10.81],[-2.46,-10.81],[-2.46,-6.39],[-.86,-5.47]],'04 JORNAIS','book')
  room(b,f,[[7.86,-1.127],[7.86,-4.28],[6.32,-5.18],[4.77,-4.28],[4.77,-1.127]],'05','door')
  room(b,f,[[7.86,2.08],[7.86,-1.12],[4.77,-1.12],[4.77,2.08],[6.32,2.956]],'06 ADM','door')
  room(b,f,[[-2.59,.91],[-2.59,2.17],[.511,2.17],[.511,.91],[-1.02,.018]],'07','door')
  room(b,f,[[.511,6.817],[.511,2.19],[-2.59,2.19],[-2.59,6.817],[-1.02,7.71]],'08 ÓTIMO','ticket')
  townPlan(b,relative(f,7.154,1.697,-4.84,1.663))
  // Louvered vents on the two chamfered ends.
  for(const q of [relative(f,-1.87,1.945,7.375,-.329),relative(f,7.154,1.948,2.63,.329)]){
    q.box(0,0,0,1.153,1.017,.086,0xbecac6)
    for(let j=-5;j<=5;j++)q.box(0,j*.078,.046,1.092,.052,.055,0x57686a)
  }
  f.upright(6.035,3.273,-19.043,.727,.842,0x3b596f,14,.931)
  f.upright(6.035,3.984,-19.043,.114,.979,0x49647a,14,.833)
  // Annex 5 is set back from the last waiting benches and beyond the roof.
  const snack:Pair[]=[[20.65,25.03],[19.03,26.03],[19.14,27.99],[17.53,28.64],[17.57,31.57],
    [20.66,33.31],[23.75,32.08],[23.7,28.64],[22.43,27.85],[22.35,26.05]]
  room(b,f,snack,'09 LANCHES','food',3)
  const patio:Pair[]=[[14.28,23.41],[17.74,21.53],[20.93,23.28],[23.72,28.64],[17.53,28.64]]
  prism(f,patio,3.12,3.319,teal,Mat.Plaster,0xa6aaa3,Mat.Slab)
  for(const [s,t] of patio.slice(0,3)){
    f.upright(s,0,t,3.22,.103,steel,8)
    b.post(f.at(s,0,t),.099)
  }
  const wc=relative(f,7.41,0,24.22,-1/3)
  prism(wc,[[-7.24,0],[-6.36,1.57],[6.36,1.57],[7.24,0],[6.36,-1.57],[-6.36,-1.57]],0,3.21,teal,Mat.Plaster,concrete,Mat.Slab,true)
  b.solid(wc,0,0,12.74,3.09)
  for(const d of [0,2]){
    const face=relative(wc,0,0,0,d)
    face.box(0,.481,1.57,12.72,.962,.057,base,Mat.Stone)
    for(const x of [-.609,.609]){
      face.box(x,1.12,1.591,.988,2.24,.063,steel)
      face.box(x,1.083,1.635,.891,2.1,.041,0xbac4bf,Mat.Blind)
    }
    for(let i=-2;i<=2;i+=4)face.box(i*1.82,2.437,1.56,2.55,.369,.142,0xced3d2,Mat.Blind)
    sign(relative(face,0,0,1.56),'WC',1.29,0x265262)
  }
}

const concrete=0xaba9a2
function seats(b:Site,f:Frame){
  for(const d of [-1,1]){
    f.box(0,.328,.258*d,4.54,.083,.11,steel)
    for(const x of [-1.63,0,1.63])f.box(x,.158,.258*d,.062,.317,.144,steel)
    for(let i=-4;i<=4;i++){
      const c=tint(i===4?0xd6ad42:0x257a87,1+.059*Math.sin(i*3.6))
      const seat=relative(f,.518*i,0,0,d===1?0:2)
      seat.box(0,.423,.263,.464,.076,.424,c)
      seat.box(0,.701,.05,.463,.462,.061,c)
      seat.box(0,.929,.05,.406,.034,.069,tint(c,1.13))
    }
  }
  b.solid(f,0,0,4.582,.917)
}

export function benches(b:Site,f:Frame){
  for(const t of [-3.97,-1.75])seats(b,relative(f,.03,0,t))
  for(let i=0;i<4;i++)seats(b,relative(f,5.704+3.143*i,0,15.36+1.81*i,-4/3))
}
