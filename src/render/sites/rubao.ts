import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { daher, ground, painted } from './daher.ts'
import { bayNumber, bollard, dispenser, extinguisher } from './fuel.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const red=0xbf3529,ink=0x2d353c,gray=0x788487,metal=0xb6bdbc,cream=0xe5e1d7
const white=0xf6f4ef,amber=0xeab43b,black=0x191d21
const trim={caseColor:cream,band:red,plate:ink,ink:white}
const h=44.756,lift=.089

/** Separate the two drive-through lanes from the steeper public street.
 * The grade under each pump is sampled from the same surface as the apron. */
function island(b:Site,f:Frame,no:number){
  const y=(s:number,t:number)=>ground(b,f,s,t,lift)
  const p=(s:number,t:number,z:number)=>f.at(s,y(s,t)+z,t)
  const kerb=(s:number,t:number,u:number,v:number,c:number)=>{
    b.quad(p(s,t,-.035),p(u,v,-.035),p(u,v,.149),p(s,t,.149),c,Mat.Plaster,Math.hypot(s-u,t-v),.184)
    b.access.fence(p(s,t,0),p(u,v,0),.053)
  }
  for(let k=0;k<16;k++){
    const a=(k-8)*1.021,d=a+1.021
    b.quad(p(-.81,a,.149),p(.81,a,.149),p(.81,d,.149),p(-.81,d,.149),metal,Mat.Slab,1.62,1.021)
    for(const s of [-.81,.81])kerb(s,a,s,d,k%2?amber:ink)
  }
  for(const i of [-1,1]){
    const cap=(k:number)=>[.81*Math.cos(k*Math.PI/10),i*(8.168+.81*Math.sin(k*Math.PI/10))]
    for(let j=0;j<10;j++){
      const [s,t]=cap(j),[u,v]=cap(j+1)
      b.triangle(p(0,i*8.168,.149),p(s,t,.149),p(u,v,.149),metal)
      kerb(s,t,u,v,j%3?amber:ink)
    }
    bollard(b,f,0,8.254*i,y(0,8.254*i)+.149,red,.683)
    const t=i*5.812,base=y(0,t)+.144
    f.box(0,base+.056,t,.807,.133,2.08,ink)
    dispenser(relative(f,0,base+.121,t,1),trim)
    f.box(0,base+.051,t-1.472*i,1.049,.162,.438,metal)
    for(const s of [-.337,.337])f.upright(s,base+.126,t-1.47*i,1.011,.033,ink)
    f.box(0,base+1.102,t-1.47*i,.742,.072,.073,ink)
    f.box(0,base+.754,t-1.47*i,.644,.621,.063,white)
    for(const side of [0,2]){
      const plate=relative(f,0,base+.761,t-1.47*i,side)
      plate.panel(0,.142,.036,.598,.196,red)
      plate.panel(0,-.124,.036,.59,.287,ink)
    }
    f.box(0,base+2.488,t,.068,.384,.071,metal)
    for(const j of [-1,1])bayNumber(relative(f,j*.048,base-.085,t,j),no+(i===1?1:0),red)
    const t1=2.877*i,g=y(0,t1)
    f.box(0,(g+5.931)*.5,t1,.494,5.931-g,.516,white,Mat.Aluminium)
    f.box(0,g+.853,t1,.532,1.414,.556,ink)
    f.box(0,g+1.573,t1,.539,.102,.559,red)
    for(const s of [-1,1]){
      f.box(s*.271,g+1.091,t1,.053,.297,.216,amber)
      f.box(s*.278,g+1.091,t1,.056,.251,.16,black)
    }
    extinguisher(relative(f,0,g+.154,t1),.048,-.486*i)
  }
  const foot=y(0,0)
  f.box(0,foot+.656,0,1.236,1.114,1.687,gray,Mat.Aluminium)
  f.box(0,foot+1.233,0,1.377,.109,1.814,ink)
  f.box(0,foot+1.572,0,.382,.603,.445,black)
  for(const k of [-1,1]){
    const u=relative(f,.21*k,foot+1.714,0,k)
    u.box(0,0,0,.537,.322,.074,ink)
    u.panel(0,0,.04,.469,.26,0x496f80,Mat.Neon)
    for(let i=-2;i<=2;i++)u.panel(-.05,.038*i,.046,.306,.01,white)
  }
  b.solid(f,0,0,1.594,16.35)
}

/** Both old city footprints belong to one roof, 15.3 by 24.5 m. The ANP
 * register shows no exclusive distributor. The finish is interpretive. */
function roof(b:Site,f:Frame){
  f.box(0,6.107,0,15.314,.83,24.582,cream,Mat.Metal)
  f.box(0,5.667,0,15.198,.063,24.431,white,Mat.Cladding)
  for(const i of [-1,1]){
    f.box(i*3.833,6.519,.021,7.528,.096,24.318,0xaca79b,Mat.Metal)
    f.box(i*7.391,6.589,0,.218,.171,24.433,metal,Mat.Aluminium)
  }
  f.box(0,6.604,0,.267,.258,24.435,metal)
  for(const [side,width,d] of [[0,15.59,12.277],[1,24.771,7.664],[2,15.59,12.277],[-1,24.771,7.664]]){
    const g=relative(f,0,0,0,side)
    g.box(0,6.091,d,width,1.141,.192,white,Mat.Aluminium)
    g.box(0,5.598,d+.109,width,.218,.119,ink)
    g.box(0,5.748,d+.11,width,.098,.137,red)
    g.box(0,6.654,d+.046,width,.064,.189,metal)
    g.box(0,5.49,d+.048,width,.034,.165,0xffedd2,Mat.Neon)
    for(let i=-3;i<=3;i++)g.box((i+.5)*width/8,6.191,d+.102,.019,.793,.014,metal)
    if(side===2||side===1){
      letters(g,'RUBÃO',width*.256,6.151,d+.117,4.483,.602,.046,ink,0,.087,0,0,.122)
      for(let k=0;k<3;k++)g.panel(width*.256+2.53+k*.159,6.163,d+.114,.104,.516,red)
    }
  }
  for(let i=0;i<5;i++)for(const s of [-5.982,-1.597,1.648,6.012]){
    const t=(i-2)*4.808
    f.box(s,5.553,t,.711,.176,.622,gray)
    f.box(s,5.451,t,.614,.043,.539,white,Mat.Lamp)
    for(let j=0;j<4;j++)f.box(s+.123*(j-1.5),5.422,t,.012,.018,.541,metal)
  }
  for(const t of [-10.63,-7.201,-3.819,0,3.819,7.201,10.63])f.box(0,5.617,t,15.113,.076,.163,lightSteel)
}
const lightSteel=0xc6cbc6

function lane(b:Site,f:Frame){
  // Along the service road on the west, egress on Aquiles de Lisboa, east.
  for(const [s,w] of [[30.66,7.08],[39.74,11.08],[48.81,7.06]]){
    b.paving(f,s,48.512,w,36.821,lift,0x9c998e,Mat.Slab,.765)
  }
  for(const t of [34.212,38.788,43.326,47.904,52.482,57.061,61.635]){
    painted(b,f,39.703,t,25.093,.027,0x787975,lift+.009)
  }
  for(const x of [29.753,34.934,38.438,41.381,44.573,49.414]){
    painted(b,f,x,47.16,.023,33.799,0x737471,lift+.009)
  }
  for(const [s,t] of [[31.006,32.725],[32.835,61.541],[47.787,61.546],[49.401,33.366]]){
    painted(b,f,s,t,1.866,.433,0x6e716d,lift+.016)
    for(let i=-9;i<=9;i++)painted(b,f,s+i*.094,t,.039,.351,black,lift+.023)
  }
  for(let i=-1;i<=1;i++){
    for(const j of [-1,1]){
      const s=30.46+i*1.696,t=40.74+j*1.276
      const g=relative(f,s,ground(b,f,s,t,lift),t)
      g.upright(0,-.056,0,.102,.319,gray,12,.318,Mat.Aluminium)
      g.upright(0,.046,0,.018,.271,ink,12,.269)
      g.upright(0,.064,0,.017,.227,0x92948a,12,.228)
      g.box(0,.084,0,.189,.015,.038,ink)
    }
  }
}

function sign(b:Site,f:Frame){
  f.box(0,2.783,0,1.826,5.642,.449,ink)
  f.box(0,.17,0,2.13,.347,.765,gray,Mat.Slab)
  for(const side of [0,2]){
    const g=relative(f,0,0,0,side)
    g.panel(0,4.83,.229,1.827,1.51,white)
    letters(g,'RUBÃO',0,4.918,.233,1.43,.322,.033,ink,0,.081,0,0,.105)
    g.box(0,4.362,.239,1.766,.061,.072,red)
    for(const [i,text] of ['GASOLINA','ETANOL','DIESEL'].entries()){
      // Fuel types are indicative, without prices.
      g.panel(0,3.482-.777*i,.239,1.651,.512,[red,0x3f7355,0x48576b][i])
      letters(g,text,0,3.472-.777*i,.256,1.206,.181,.021,white)
    }
    letters(g,'770',0,.813,.23,.66,.243,.03,white)
  }
  b.solid(f,0,0,2.131,.768)
}

export function rubao(b:Site){
  const f=daher(b,h)
  lane(b,f)
  const g=relative(f,39.906,0,46.674,-.011)
  roof(b,g)
  for(const [k,s] of [-3.517,3.517].entries()){
    const p=relative(g,s,0,0)
    for(const i of [-1,1]){
      painted(b,p,i*1.079,0,.118,16.986,amber,lift+.019)
      painted(b,p,0,i*8.984,2.146,.103,amber,lift+.019)
      for(let j=-4;j<=4;j++)painted(b,p,j*.251,i*9.611,.116,1.084,amber,lift+.014)
    }
    island(b,p,1+k*2)
  }
  const s=50.211,t=31.581
  sign(b,relative(f,s,ground(b,f,s,t,lift),t,1.796))
  for(const [s,t] of [[28.003,30.769],[29.531,30.769],[48.554,31.218],[51.873,31.728],[51.916,63.283]]){
    bollard(b,f,s,t,ground(b,f,s,t,lift),ink,.951)
  }
}
