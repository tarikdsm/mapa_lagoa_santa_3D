import { Frame, Mat, tint, type V } from '../batch.ts'
import { palm } from '../furniture.ts'
import { relative } from './details.ts'
import { shrub, oval } from './garden.ts'
import { letters } from './letters.ts'
import { arc, type Pair } from './masonry.ts'
import { type Site } from './site.ts'
import { balustrade, cafeTable, chair, ladder, lounger, planter, plunge, sunshade } from './terrace.ts'

const white=0xf3f0e7,oak=0x89644a,stone=0xd9d2c6,steel=0x65757a,black=0x303235
const front=6.362,patio=-20.26

function pane(b:Site,f:Frame,w:number,h:number,n:number,walk=true){
  for(let i=0;i<=n;i++){
    const a=-w*.5+i*w/n
    f.box(a,h*.5,0,.054,h,.076,0x344342)
    if(i>0)b.glass.quad(f.at(a-w/n,.041),f.at(a,.041),f.at(a,h),f.at(a-w/n,h),0xacd0c7,Mat.Crystal)
  }
  for(const y of [.059,h*.791,h-.032])f.box(0,y,.01,w,.067,.073,0x354647)
  if(walk)b.wall(f,0,0,w,.033)
}

function handrail(b:Site,f:Frame,width:number,x:number,a:number,d:number,y0:number,y1:number,n:number){
  const p=(t:number,h:number):V=>f.at(x,y0+(y1-y0)*t+h,a+(d-a)*t)
  for(let j=0;j<=n;j++){
    const k=j/n
    b.rod(p(k,-.125),p(k,.881),width,steel,7)
  }
  for(const h of [.378,.891])b.rod(p(0,h),p(1,h),width*1.137,steel,8)
  b.access.fence(p(0,0),p(1,0),.051)
}

function reception(b:Site,g:Frame){
  // Long, pale desk with a weight-bearing column and a patterned background.
  const f=relative(g,4.559,0,-34.195,-1)
  f.box(0,.44,0,5.71,.883,.808,white,Mat.Marble)
  f.box(0,.941,0,5.864,.128,.904,0xf8f7ea,Mat.Marble)
  f.box(0,.171,.421,5.733,.221,.047,0xa6967d,Mat.Wood)
  b.wall(f,0,0,5.726,.812)
  f.upright(-.289,0,-.729,3.143,.281,0xccc6b8,16,.291,Mat.Stone)
  f.box(0,1.473,-2.037,5.786,2.946,.342,0x635043,Mat.Wood)
  f.box(0,1.448,-1.788,5.377,2.521,.181,white)
  b.wall(f,0,-2.037,5.814,.404)
  for(let k=-5;k<=5;k++){
    const x=k*.312
    for(const d of [-1,1])b.triangle(f.at(x-.116,1.442+d*.031,-1.689),f.at(x+.113,1.442+d*.031,-1.689),
      f.at(x+(k%2===0?1:-1)*.119,1.452+d*.166,-1.689),0x524d45)
  }
  letters(f,'ESUITES',2.044,2.345,-1.671,1.058,.173,.024,0x2d5749)
  for(const s of [-2.118,-1.058,.611,1.902]){
    f.box(s,1.141,-.166,.051,.272,.046,steel)
    f.box(s,1.232,-.166,.504,.312,.031,0x222626)
    f.box(s,1.087,.051,.106,.161,.07,0xe3dac3)
    f.box(s-.371,1.04,.093,.211,.051,.225,0x46534f)
  }
  for(let i=0;i<=2;i++){
    const a=-1.882+1.751*i
    f.upright(a,.006,1.52,.067,.123,steel,10,.114)
    f.upright(a,.05,1.52,.827,.022,steel,7,.026)
    if(i)b.rod(f.at(a-1.751,.781,1.52),f.at(a,.781,1.52),.024,black,5)
  }
  b.wall(f,-.131,1.52,3.544,.055)
  for(let i=0;i<3;i++){
    const x=i*1.644-1.667
    f.upright(x,2.971,.488,.101,.317,0x464039,16)
    f.upright(x,2.951,.488,.028,.287,0xffe6b8,16,.287,Mat.Lamp)
  }
}

/** Walk from the higher street through the public rooms and descend two levels.
 * The stairs and internal connection are for the virtual visit. */
export function lobby(b:Site,f:Frame){
  const g=relative(f,0,front,0),width=16.298
  const entry=-39.661,start=-34.242,start2=-27.899,run=5.276
  const end=start2+run
  b.slab(g,0,0,(entry+start)*.5,width,start-entry,.419,0xac8968,Mat.Wood)
  for(const side of [-1,1]){
    const x=side*4.827
    b.slab(g,x,0,(patio+start)*.5,6.641,patio-start,.425,0xc9aa84,Mat.Wood)
    g.box(side*8.123,1.592,-29.918,.164,3.211,19.771,0xc9bba9,Mat.Plaster)
    b.wall(relative(g,side*8.113,0,-29.918,1),0,0,19.771,.154)
    pane(b,relative(g,side*4.838,0,entry,2),6.674,3.119,5)
    handrail(b,f,.034,side*1.521,start,start+run,front,front*.5,6)
    handrail(b,f,.034,side*1.521,start+run,start2,front*.5,front*.5,1)
    handrail(b,f,.034,side*1.521,start2,end,front*.5,0,6)
    // The balcony along the open stair is a separate walkable gallery.
    balustrade(b,relative(g,side*1.608,0,(start+patio)*.5,1),patio-start,1.014)
    g.box(side*2.779,1.352,patio-.132,2.445,2.705,.206,0x6f8e8a,Mat.Glass)
    f.box(side*4.927,3.134,patio-.604,6.779,6.318,1.123,white,Mat.Plaster)
    for(let j=0;j<2;j++){
      const s=side*(2.896+j*2.411)
      f.box(s,4.772,patio+.02,1.856,1.823,.138,0x699299,Mat.Glass)
      for(const i of [-1,0,1])f.box(s+i*.914,4.772,patio+.112,.046,1.85,.065,0xbabebd)
      f.box(s,4.192,patio+.113,1.836,.046,.076,0xb1b4af)
    }
    g.box(side*4.903,.11,patio-.106,6.803,.264,.227,0x393a32)
    b.wall(g,side*4.903,patio-.106,6.803,.221)
    for(let j=0;j<3;j++){
      const y=2.739+j*3.657
      const q=relative(g,side*4.981,0,-36.763+y)
      q.upright(0,3.043,0,.071,.127,white,11,.127,Mat.Lamp)
    }
  }
  // The corridor is also visible through the long strip facing the lake.
  for(const x of [-4.857,4.857]){
    const p=relative(g,x,0,-25.494)
    p.box(0,.884,0,2.149,1.771,.441,0x6c5342,Mat.Wood)
    for(let k=0;k<4;k++)p.box(0,k*.311+.302,.233,1.871,.239,.04,0xb29873,Mat.Wood)
    p.upright(0,1.775,0,.237,.196,0x804733,8,.128)
    shrub(b,p.at(0,1.965),.297,.447,217,0x81914a)
    b.wall(p,0,0,2.176,.431)
  }
  // Clear glass facing the lake from the tall open stair.
  pane(b,relative(g,0,.068,patio),16.25,3.04,14,false)
  pane(b,relative(f,0,3.155,patio),3.068,3.189,3,false)
  pane(b,relative(g,0,2.371,entry,2),3.081,.748,2,false)
  for(const t of [start,start2]){
    const top=t===start?front:front*.5,n=19,step=run/n
    for(let j=0;j<n;j++){
      const y=top-(j+1)*front*.5/n
      b.slab(f,0,y,t+(j+.5)*step,3.023,step,.338,0xd7cab6,Mat.Stone)
      f.box(0,y+.004,t+j*step+.027,3.024,.015,.047,steel)
    }
  }
  b.slab(f,0,front*.5,(start+run+start2)*.5,3.023,start2-start-run,.387,stone,Mat.Marble)
  b.slab(f,0,0,(patio+end)*.5,3.023,patio-end+.022,.27,stone,Mat.Stone)
  for(const side of [-1,1]){
    const z=(start+patio)*.5
    g.box(1.573*side,-3.384,z,.173,6.219,patio-start,0xd6d1c3,Mat.Plaster)
    b.wall(relative(g,1.569*side,0,(end+patio)*.5,1),0,0,patio-end,.131)
    for(let k=1;k<=7;k++)g.box(1.469*side,-.714*k,start+1.581*k,.054,.105,.476,0xffedb9,Mat.Lamp)
  }
  reception(b,g)
  // Seating group opposite the counter, out of the walking axis.
  for(let i=0;i<3;i++){
    const q=relative(g,-6.378,0,-32.37+i*2.676,1)
    q.box(0,.304,0,2.267,.531,.841,0x80604a,Mat.Canvas)
    q.box(0,.739,-.369,2.246,.534,.252,0x846753,Mat.Canvas)
    q.box(-.716,.688,-.19,.424,.433,.263,0x9ca776,Mat.Canvas)
    q.upright(0,.088,1.36,.33,.123,0x674d3d,7)
    q.upright(0,.412,1.36,.065,.418,0x775548,12,.421,Mat.Wood)
    b.wall(q,0,0,2.096,.781)
    b.post(q.at(0,0,1.36),.424)
  }
  for(const x of [-6.51,6.51]){
    const pot=relative(g,x,0,-23.144)
    pot.upright(0,0,0,.717,.258,0x715341,10,.357)
    palm(b,...pot.at(0,.593),1.37,x<0?13:27)
    b.post(pot.at(0,0),.357)
  }
}

function buffet(b:Site,f:Frame){
  for(const side of [-1,1]){
    f.box(side*1.338,.454,0,.194,.873,.77,0x783433,Mat.Wood)
    f.box(side*1.338,.106,0,.238,.178,.84,0x533332)
  }
  f.box(0,.884,0,3.188,.117,.881,0x9b4234,Mat.Wood)
  b.wall(f,0,0,3.101,.864)
  // Plates, trays and sliced fruit in the breakfast display.
  for(let i=0;i<6;i++){
    const x=1.199-i*.48
    if(i%3===0){
      for(let j=0;j<2;j++)for(let n=0;n<9;n++)
        f.upright(x,.941+.018*n,.347*j-.157,.019,.112,white,14,.141)
    }else{
      f.box(x,.975,0,.385,.067,.65,0xdacead)
      for(let j=0;j<6;j++)for(let k=0;k<3;k++){
        const v=f.at(x+.099*(k-1),1.048,j*.099-.247)
        oval(b,v,.06,.071,.034,tint([0xdc9d25,0xc95321,0xcaca72,0xe8b276][i%4],.836+.037*j),0,6,3,.187,i*7+j)
      }
    }
  }
}

export function restaurant(b:Site,f:Frame){
  // Sliding panels around an open passage by the pool bar.
  const a=relative(f,-10.343,0,0,1)
  const h=3.046
  for(const [from,to] of [[-19.126,-15.441],[-13.341,5.451]])
    pane(b,relative(a,-(from+to)*.5,0,0),to-from,h,Math.ceil((to-from)/1.473))
  pane(b,relative(a,14.391,2.342,0),2.1,h-2.342,2,false)
  b.slab(f,-13.589,0,-6.836,6.489,24.623,.282,0xe4deda,Mat.Marble)
  f.box(-13.571,3.154,-6.836,6.534,.204,24.598,0x6f5444,Mat.Wood)
  for(const side of [5.425,-19.093])b.wall(f,-13.58,side,6.464,.082)
  b.wall(relative(f,-16.822,0,-6.84,1),0,0,24.58,.12)
  const wall=relative(f,-16.743,0,0,1)
  for(let i=0;i<5;i++){
    const x=15.776-i*4.405
    wall.box(x,1.749,.031,1.782,1.234,.064,0x604434,Mat.Wood)
    wall.box(x,1.749,.077,1.628,1.087,.041,0xf4e9d7)
    wall.box(x,1.749,.105,1.511,.984,.027,0xf4c37c)
    for(let j=0;j<17;j++){
      const h=.213+.217*Math.sin(j*1.84+i*.661)
      wall.box(x+(j-8)*.087,1.416+h*.5,.132,.091,h+.237,.032,0x689181)
      wall.box(x+(j-8)*.087,1.421+h*.16,.151,.086,h*.22+.214,.019,0x395454)
    }
  }
  for(let j=0;j<6;j++){
    const t=2.97-j*3.91
    for(const s of [-11.502,-14.379])f.upright(s,3.021,t,.039,.123,0xfff2d3,10,.114,Mat.Lamp)
    if(j<4)cafeTable(b,relative(f,-12.012,0,3.894-j*3.033),4,0x704f3d,true)
    if(j<3)cafeTable(b,relative(f,-15.37,0,3.362-j*3.061),2,0x715546,true)
  }
  for(const t of [-11.747,-6.692]){
    buffet(b,relative(f,-15.344,0,t,1))
    f.upright(-13.943,0,t-1.211,3.062,.282,0x6b615c,14)
    b.post(f.at(-13.943,0,t-1.211),.262)
  }
  // Bar and glazed awning facing the patio.
  const bar=relative(f,-8.804,0,-17.867,1)
  bar.box(0,.543,0,2.841,1.081,1.172,0xd2c9bd,Mat.Marble)
  bar.box(0,1.125,0,3.1,.125,1.433,white,Mat.Marble)
  b.wall(bar,0,0,2.84,1.162)
  for(let k=0;k<6;k++){
    const x=1.171-k*.456
    bar.upright(x,1.188,-.174,.226,.044,[0x47653d,0xa36029,0x544033][k%3],8,.048)
    bar.upright(x,1.226,-.174,.085,.05,0xe4d5aa,7)
    bar.upright(x,1.414,-.174,.115,.042,0x47613b,7,.02)
  }
  const g=relative(f,-10.351,0,-12.781,1)
  for(const u of [-5.437,5.437]){
    g.upright(u,0,4.156,2.992,.063,white,7)
    b.post(g.at(u,0,4.156),.065)
  }
  g.box(0,2.932,2.189,10.96,.081,4.371,white,Mat.Metal)
  for(let j=0;j<=12;j++){
    const x=-5.513+j*.92
    g.box(x,2.947,2.911,.062,.123,5.88,white)
    if(j>0)b.glass.quad(g.at(x-.92,2.917,4.35),g.at(x,2.917,4.35),g.at(x,2.917,5.825),g.at(x-.92,2.917,5.825),
      0xe3f5ff,Mat.Crystal)
  }
  for(const v of [4.36,5.84])g.box(0,2.926,v,11.128,.134,.073,white)
  planter(b,relative(f,-5.053,0,-10.71),1.961,4.936,.407,0xcbc6ae)
  for(let k=-3;k<=3;k++)shrub(b,f.at(-5.059,.436,-10.64+k*.603),.68,.668,87+k)
  cafeTable(b,relative(f,-8.034,0,-8.935),3)
}

function cascade(b:Site,f:Frame){
  for(let j=0;j<3;j++){
    const y=.515+j*.461,t=-18.086-.743*j,w=6.472
    const g=relative(f,5.351,0,t)
    g.box(0,y*.5,0,w,y,.775,white,Mat.Marble)
    g.box(0,y+.032,0,w-.279,.061,.596,0x164690,Mat.Fountain)
    for(const s of [-2.684,-1.582,.846,2.201]){
      g.box(s,y-.095,.413,.286,.043,.147,steel)
      g.panel(s,y-.305,.484,.262,.397,0x5b9bc1,Mat.Fountain)
    }
    b.wall(g,0,0,w,.754)
  }
  for(let j=0;j<9;j++)shrub(b,f.at(2.554+j*.697,1.243,-19.884),.44,.904,199+j)
}

function surround(b:Site,f:Frame){
  // Stone pedestal and the glazed belvedere facing the lakeside road.
  const front=14.035
  f.box(0,-1.597,front-.238,21.433,3.183,.484,0xd6cec0,Mat.Slab)
  for(const side of [-1,1]){
    const len=side===1?3.695:.075
    f.box(side*10.346,-1.539,front-len*.5,.221,3.084,len,0x9a9289,Mat.Stone)
    if(side===1)balustrade(b,relative(f,10.318,0,12.184,1),3.696)
  }
  balustrade(b,relative(f,0,0,front),20.663,1.171)
  for(let k=-2;k<=2;k++){
    f.box(k*4.165,-1.138,front+.026,3.835,1.478,.073,0xa48e6c,Mat.Stone)
    f.box(k*4.165,-1.428,front+.079,.247,.384,.182,0xffcb82,Mat.Lamp)
  }
  b.paving(f,0,16.483,55.475,4.839,.068,0xb9b3a4,Mat.Paver)
  for(const side of [-1,1]){
    const t=side===1?10.449:14.047
    const g=relative(f,side*15.531,-1.611,t)
    g.box(0,.542,0,6.437,1.075,.727,white,Mat.Stone)
    g.box(0,1.124,0,6.69,.174,.867,0x818882)
    letters(g,'ESUITES',0,.615,.418,4.73,.641,.064,0x2b504c)
    b.wall(g,0,0,6.58,.763)
  }
}

export function courtyard(b:Site,f:Frame){
  const rim:Pair[]=[[-2.772,7.974],[5.393,7.974],[5.39,4.417],[5.135,3.588],
    [4.714,2.841],[4.16,2.227],[3.419,1.491],[2.771,.691],[2.268,-.125],
    [1.863,-1.194],[1.72,-2.43],[1.816,-3.455],[2.007,-4.314],[2.597,-5.663],
    ...arc(.342,-7.267,2.778,2.711,.497,-Math.PI,28),[-2.772,-7.267]]
  plunge(b,f,[[-10.374,patio],[10.374,patio],[10.374,14.033],[-10.374,14.033]],rim)
  // Two submerged shelves follow the changing width of the water on the south side.
  f.box(3.926,-.756,5.537,2.731,1.027,4.848,0x2e62bb,Mat.LagoonTile)
  for(let i=0;i<3;i++)f.box(-1.981+i*.451,-.801-i*.106,7.195,.45,1.065-.21*i,1.521,0x3c8ebd,Mat.LagoonTile)
  for(let j=0;j<3;j++)lounger(b,relative(f,4.054,-.23,4.174+j*1.178,-1),0xc1c8bc,false)
  f.box(-.13,-1.307,.07,.177,.021,15.703,0x124b81,Mat.LagoonTile)
  f.box(.18,-.604,-7.062,4.705,1.26,.448,0xe1d4c4,Mat.Stone)
  planter(b,relative(f,.34,.018,-7.039),3.538,.405,.112,0xc8b795)
  for(let i=0;i<14;i++)shrub(b,f.at(1.839-i*.237,.129,-7.029),.15,.186,221+i,0x687735)
  ladder(b,relative(f,-2.765,0,3.14,1))
  surround(b,f)
  cascade(b,f)
  f.box(-5.542,.014,.053,4.595,.026,11.963,0xb8a084,Mat.Wood)
  for(let i=0;i<5;i++)lounger(b,relative(f,-5.617,.034,-4.966+i*2.095,1),0x362f32)
  for(const [i,s,t] of [[0,4.275,-5.247],[1,5.504,-1.951],[2,7.683,2.112],[3,7.612,6.254]]){
    const p=relative(f,s,0,t,-1+i*.021)
    lounger(b,relative(p,-.661,0,0),0x342f32)
    lounger(b,relative(p,.662,0,0),0x393338)
    sunshade(b,relative(p,0,0,-.526),2.981,i===2?0x958779:0x44332e)
  }
  for(const [s,t] of [[-3.964,10.641],[.361,10.806],[5.642,10.839],[5.926,-13.926],[-3.058,-15.475]]){
    cafeTable(b,relative(f,s,0,t),3)
    sunshade(b,relative(f,s+1.233,0,t-.406),2.89,t<0?0x493b35:0x968a76)
  }
  for(const [s,t,h] of [[-6.696,6.663,7.83],[-5.51,7.516,6.669],[8.539,-9.953,5.33],[8.944,-6.573,6.088],
    [-6.953,-12.688,3.883]]){
    const g=relative(f,s,0,t)
    planter(b,g,1.284,1.233,.262,0xd7c9b6)
    palm(b,...g.at(0,.221),h,Math.round(h*44));b.post(g.at(0,0),.215)
    for(let k=0;k<5;k++)shrub(b,g.at(.456*Math.cos(k*1.477),.305,.391*Math.sin(k*1.477)),.263,.425,33+k)
  }
  for(const s of [-8.73,8.34])cafeTable(b,relative(f,s,0,12.05),2)
}
