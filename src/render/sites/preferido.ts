import { Frame, Mat, tint, type V } from '../batch.ts'
import { bayNumber, bollard, dispenser, extinguisher } from './fuel.ts'
import { relative } from './details.ts'
import { bottle, pendant, planter } from './dining.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

// Pump islands are centred on the long axis of the 10 × 29.4 m canopy
// between the carriageways of the MG-010. See docs/comercio.md.
const E=-1623.6,S=-482.17,dx=.98891243192,dz=-.14849983838,base=27.708
const green=0x005e54,deep=0x003f3a,aqua=0x00a18e,light=0x61ff28
const dark=0x202627,steel=0x737e80,pale=0xd5dbd8,milk=0xf4f2e7,yellow=0xffc441
const red=0xba3019,black=0x191d20,grey=0x9f9f9b

export function preferidoPoint(s:number,t:number):V{
  return [E+dx*s+dz*t,0,S+dz*s-dx*t]
}
const grade=(s:number,t:number)=>.026*t-.022*s
const height=(s:number,t:number)=>grade(s,t)-Math.max(0,s-5.6)*.014
const ground=(f:Frame,s:number,t:number,h=0)=>f.at(s,height(s,t)+h,t)

/** Painted lines and concrete have exactly the same two-axis fall. */
function stripe(f:Frame,s:number,t:number,w:number,d:number,c=yellow,h=.008){
  const a=s-w/2,e=s+w/2,u=t-d/2,v=t+d/2
  f.b.quad(ground(f,a,u,h),ground(f,e,u,h),ground(f,e,v,h),ground(f,a,v,h),c,Mat.Stripe,w,d)
}

function apron(b:Site,f:Frame){
  const point=(s:number,t:number)=>ground(f,s,t)
  const concrete=0x9f998a
  const edge=(a:V,c:V)=>b.quad(a,c,[c[0],c[1]-.61,c[2]],[a[0],a[1]-.61,a[2]],0x989183,Mat.Slab)
  const segments=[[-27.8,10.32],[-22.5,9.46],[-18,8.91],[-13.5,8.2],[-9,7.66],[-4.5,7.17],
    [0,6.83],[4.5,6.64],[9,6.49],[13.5,6.34],[18,6.31],[22.25,6.27]]
  for(let i=1;i<segments.length;i++){
    const [t0,l0]=segments[i-1],[t1,l1]=segments[i]
    const xs=[-6.56,-3.25,-.1,2.82,5.6]
    for(let k=0;k<xs.length;k++){
      const a=xs[k],u=xs[k+1]??l0,v=xs[k+1]??l1
      const c=tint(concrete,.973+((k*11+i*7)%9)*.0046)
      const p=point(a,t0),q=point(u,t0),r=point(v,t1),z=point(a,t1)
      b.deck(p,q,r,z,c,Mat.Slab,u-a,t1-t0,a,t0)
      if(i===1)edge(p,q)
      if(i===segments.length-1)edge(z,r)
      if(k===xs.length-1)edge(q,r)
      if(k===0)edge(p,z)
    }
    if(i!==segments.length-1)stripe(f,-.49,t1,12.01,.019,0x807d74,.004)
  }
  for(const s of [-3.25,-.1,2.82,5.6])stripe(f,s,-2.775,.018,50.05,0x837c6f,.004)
  for(const t of [-10,0,10]){
    for(const i of [-1,1]){
      stripe(f,1.32*i,t,.084,7.04)
      stripe(f,3.02*i,t+3.5*i,3.48,.093)
    }
  }
  // Drains, access covers and the short kerb at the north end.
  for(const [s,t] of [[-.76,-16.87],[4.25,-18.49],[-2.01,15.25]]){
    const disc=(r:number,h:number,c:number)=>{
      for(let a=0;a<24;a++){
        const rim=(i:number)=>ground(f,s+r*Math.sin(i*Math.PI/12),t+r*Math.cos(i*Math.PI/12),h)
        b.triangle(ground(f,s,t,h),rim(a+1),rim(a),c,Mat.Aluminium)
      }
    }
    disc(.386,.011,steel);disc(.341,.015,0x9b9a8b)
    for(let j=-3;j<=3;j++)stripe(f,s,t+.072*j,.55-.045*Math.abs(j),.018,steel,.018)
  }
  for(const t of [-15.38,4.9,17.1]){
    stripe(f,5.18,t,.329,1.67,0x61635c,.012)
    for(let a=-9;a<=9;a++)stripe(f,5.18,t+a*.084,.273,.047,0x373833,.017)
  }
  // The white wall on the west separates the yard from Avenida Dr. Lund.
  for(let j=0;j<11;j++){
    const t=-25.55+j*4.24,h=grade(-6.51,t)
    f.box(-6.53,h+.579,t,.2,1.914,4.241,0xe2e0d4,Mat.Plaster)
    f.box(-6.53,h+1.544,t,.27,.07,4.241,0xb4ac9f,Mat.Stone)
    f.box(-6.417,h+.018,t,.034,.231,4.241,0x868682)
    f.box(-6.534,h+.694,t+2.11,.258,1.736,.176,0xc7c7b6)
  }
  b.wall(relative(f,-6.534,0,-4.34,1),0,0,46.64,.23)
  for(let i=0;i<4;i++){
    const t=-14.12+1.41*i,h=grade(-6.4,t)
    const g=relative(f,-6.426,h,t,1)
    g.box(0,.983,0,1.26,.628,.022,milk)
    for(let j=0;j<6;j++)g.panel(0,1.173-j*.082,.015,j===0?1.16:1.021,j===0?.071:.032,j===0?green:steel)
  }
}

// Cabinet of automotive fluids beside the pump. Bottle silhouettes and
// labels remain distinct when the visitor looks through the end of the rack.
function cabinet(f:Frame){
  for(const s of [-.512,.512])for(const t of [-.248,.248]){
    f.box(s,.642,t,.042,1.248,.044,green)
  }
  for(let row=0;row<4;row++){
    const y=.1+.362*row
    f.box(0,y,0,1.051,.049,.526,steel,Mat.Aluminium)
    f.box(0,y-.003,-.276,1.063,.054,.033,aqua)
    if(row===3)break
    for(let i=0;i<5;i++){
      const x=-.408+i*.204,c=[0x226961,0x287168,0xebb438,red,0xc1cfb4][(i+row*2)%5]
      f.box(x,y+.135,-.056,.15,.214,.193,c)
      f.box(x-.018,y+.248,-.056,.101,.044,.15,c)
      f.box(x,y+.142,-.154,.116,.099,.012,milk)
      f.box(x,y+.137,-.162,.098,.043,.006,c)
      f.upright(x-.039,y+.27,-.056,.035,.041,black,7)
    }
  }
  f.box(0,1.28,0,1.104,.233,.553,green)
  f.box(0,1.167,0,1.104,.032,.557,aqua)
  letters(relative(f,0,1.288,-.28,2),'PETRONAS',0,0,0,.823,.116,.009,milk)
}

function island(b:Site,f:Frame,t:number,index:number){
  const y=grade(0,t)+.129,g=relative(f,0,y,t)
  const outline=[[-.45,-2.361],[.45,-2.361],[.764,-2.036],[.764,2.045],[.416,2.382],
    [-.416,2.382],[-.764,2.045],[-.764,-2.036]]
  for(let j=0;j<outline.length;j++){
    const [x,z]=outline[j],[u,v]=outline[(j+1)%outline.length]
    const p=g.at(x,0,z),q=g.at(u,0,v)
    b.triangle(g.at(0,0),p,q,0x989789,Mat.Slab)
    b.quad(p,q,g.at(u,-.055,v),g.at(x,-.055,z),green)
    b.quad(g.at(x,-.055,z),g.at(u,-.055,v),g.at(u,-.312,v),g.at(x,-.312,z),red)
  }
  b.solid(f,0,t,1.523,4.73)
  const h=4.935-y
  g.box(0,h*.5,0,.593,h,.589,0xaaaead,Mat.Aluminium)
  g.box(0,.138,0,.685,.284,.683,steel,Mat.Aluminium)
  g.box(0,h-.123,0,.69,.242,.683,grey,Mat.Aluminium)
  g.box(0,1.435,0,.597,.91,.595,0xe0dfd1,Mat.Plaster)
  for(const j of [-1,1]){
    const face=relative(g,j*.303,0,0,j)
    bayNumber(face,2*index+(j<0?2:1),green)
    face.box(0,1.538,0,.298,.537,.022,green)
    face.panel(0,1.687,.012,.215,.032,milk)
    face.panel(0,1.461,.012,.216,.054,aqua)
    face.upright(.193,.467,0,3.948,.017,grey)
    face.box(-.02,1.059,.012,.138,.174,.03,red)
  }
  extinguisher(g,.507,-.28)
  // Projecting two-face placard, attached at the column.
  g.box(0,3.604,.905,.09,.08,1.267,steel)
  g.box(0,3.542,1.486,.068,.143,.069,steel)
  const brand=relative(g,0,3.088,1.486,.393)
  brand.box(0,0,0,1.158,.851,.108,green)
  brand.box(0,-.259,0,1.161,.257,.111,deep)
  for(const j of [0,2]){
    const face=relative(brand,0,0,0,j)
    letters(face,'PETRONAS',0,.282,.06,.97,.139,.009,milk)
    letters(face,'PRIMAX',0,.101,.06,.76,.12,.009,milk)
    face.panel(0,-.077,.06,1.16,.046,aqua)
    face.panel(-.339,-.256,.06,.317,.042,milk)
  }
  dispenser(relative(g,0,0,1.295,1),{caseColor:green,band:aqua,plate:deep,ink:milk})
  if(index!==1)cabinet(relative(g,0,0,-1.511))
  else{
    g.upright(0,0,-1.525,.771,.282,steel,14)
    g.upright(0,.767,-1.525,.123,.302,black,14)
    g.upright(0,.877,-1.525,.042,.28,green,14)
    g.upright(0,.917,-1.525,.004,.174,black,14)
  }
  for(const j of [-1,1])bollard(b,g,j*.612,0,0,aqua,.79)
}


function roof(b:Site,f:Frame){
  const lip=4.91,halfWidth=5.02,halfLength=14.727
  f.box(0,5.077,0,9.992,.302,29.414,pale,Mat.Aluminium)
  f.box(0,lip+.031,0,9.832,.088,29.342,0xf8f4e6,Mat.Aluminium)
  f.box(0,5.348,0,9.971,.251,29.39,0xc2c2b8,Mat.Metal)
  // Narrow seams in the soffit and raised seams in the metal roof.
  for(let i=-11;i<=11;i++){
    const x=i*.422
    f.box(x,4.897,0,.011,.009,29.282,0xa5a89b)
    f.box(x,5.492,0,.024,.054,29.323,0xb4b6b1,Mat.Aluminium)
  }
  for(let i=-5;i<=5;i++)f.box(0,4.896,i*2.618,9.825,.013,.016,0xaaa99d)
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const x=side*2.374,t=4.72*(j-2.5)
      f.box(x,4.886,t,.544,.051,.36,grey)
      f.box(x,4.854,t,.462,.036,.299,0xfff7dc,Mat.Neon)
      for(let i=-1;i<=1;i++)f.box(x+i*.132,4.829,t,.094,.026,.259,milk,Mat.Lamp)
    }
    f.box(side*4.836,5.533,0,.22,.102,29.22,steel,Mat.Aluminium)
    f.box(side*4.836,5.59,0,.124,.018,29.17,dark)
    const flank=relative(f,side*halfWidth,lip,0,side)
    flank.box(0,.393,0,29.45,.92,.194,deep,Mat.Enamel)
    flank.box(0,.012,.099,29.461,.133,.035,light,Mat.Neon)
    flank.box(0,-.076,.047,29.433,.049,.14,aqua)
    flank.box(0,.852,0,29.469,.047,.212,0x345951)
    letters(flank,'PETRONAS',.02,.443,.101,4.05,.444,.044,milk,0,.085,0,Mat.Neon)
    const end=relative(f,0,lip,halfLength*side,side>0?0:2)
    end.box(0,.378,0,10.222,.89,.212,deep,Mat.Enamel)
    end.box(0,.015,.114,10.221,.145,.044,light,Mat.Neon)
    end.box(0,-.084,.028,10.218,.05,.175,aqua)
    // Asymmetric step in the branded face, visible on the July 2026 photo.
    const a=end.at(-6.06,1.457,.144),z=end.at(-5.103,.066,.144)
    const p=end.at(.943,.066,.144),q=end.at(.943,.818,.144),r=end.at(.337,1.457,.144)
    const inside=0x17403a
    const edge=(u:V,v:V)=>b.quad(u,v,[v[0]-end.dz*.16,v[1],v[2]+end.dx*.16],
      [u[0]-end.dz*.16,u[1],u[2]+end.dx*.16],inside)
    b.quad(z,a,r,p,deep,Mat.Enamel);b.triangle(p,r,q,deep,Mat.Enamel)
    edge(z,a);edge(a,r);edge(r,q);edge(q,p)
    letters(end,'PETRONAS',-2.531,.762,.152,4.547,.494,.055,milk,0,.082,0,Mat.Neon)
  }
}

/** Solar array and back service volume follow the orthophoto. Interior and
 * shelves are an interpretation to allow a short on-foot visit. */
function shop(b:Site,f:Frame){
  const y=-.624,g=relative(f,0,y,-29.56)
  // Link the sloping pump apron to a level threshold.
  for(const [a,u] of [[-6.17,0],[0,5.6],[5.6,6.135]]){
    const p=ground(f,a,-27.8),q=ground(f,u,-27.8),r=g.at(u,0,0),v=g.at(a,0,0)
    b.deck(p,q,r,v,0xc9c5b5,Mat.Slab)
    for(const m of [p,q])if((m===p&&a===-6.17)||(m===q&&u===6.135))b.quad(m,m===p?v:r,g.at(m===p?a:u,-.692,0),
      [m[0],m[1]-.6,m[2]],grey,Mat.Slab)
  }
  b.slab(g,0,0,-3.58,12.37,7.16,1.24,0xdad7c9,Mat.Slab)
  for(let i=-9;i<=9;i++)g.box(i*.612,.002,-3.57,.008,.003,7.119,0xaca99f)
  for(let j=1;j<=11;j++)g.box(0,.002,-j*.612,12.3,.003,.008,0xaca99f)
  g.box(2.43,1.29,-8.871,6.181,4.788,3.674,milk,Mat.Plaster)
  g.box(2.43,3.734,-8.871,6.379,.191,3.833,grey,Mat.Metal)
  b.solid(g,2.43,-8.871,6.181,3.674)
  g.box(0,1.816,-7.035,12.378,3.662,.251,milk,Mat.Plaster)
  b.wall(g,0,-7.035,12.378,.251)
  for(const side of [-1,1]){
    const wall=relative(g,side*6.077,0,-3.463,side)
    wall.box(0,1.678,0,6.961,3.566,.216,0xe2e8e4,Mat.Plaster)
    b.wall(wall,0,0,6.961,.216)
  }
  g.box(-4.534,1.731,0,3.283,3.529,.212,milk,Mat.Plaster)
  b.wall(g,-4.534,0,3.283,.212)
  g.box(-4.517,1.151,.123,1.996,2.302,.052,0x65736d,Mat.Garage)
  g.box(-4.517,2.392,.147,2.197,.216,.312,dark,Mat.Aluminium)
  for(const [s,w] of [[-1.4,2.99],[4.004,4.15]]){
    const lo=s-w*.5,hi=s+w*.5
    b.glass.quad(g.at(lo,.1,0),g.at(hi,.1,0),g.at(hi,2.584,0),g.at(lo,2.584,0),0x93b6ac,Mat.Crystal)
    b.wall(g,s,0,w,.065)
    for(const x of [lo,s,hi])g.box(x,1.313,.012,.069,2.626,.13,dark,Mat.Aluminium)
    g.box(s,.111,0,w,.223,.108,dark,Mat.Aluminium)
    g.box(s,1.067,0,w,.056,.033,aqua)
  }
  g.box(1.582,3.021,0,9.029,.952,.308,green)
  g.box(1.582,2.56,0,9.035,.067,.332,aqua,Mat.Neon)
  letters(g,'CONVENIÊNCIA',1.511,3.043,.168,4.71,.394,.023,milk,0,.091,0,Mat.Neon)
  g.box(0,3.653,-3.044,12.59,.296,8.618,milk,Mat.Aluminium)
  g.box(0,3.74,1.303,12.61,.349,.092,dark)
  for(const x of [-5.01,-2.03,.951,3.933])g.box(x,3.49,.634,.326,.034,.267,milk,Mat.Neon)
  for(let i=-2;i<3;i++)for(let j=-1;j<=1;j++){
    const x=i*2.242,t=-3.114+j*2.469
    g.box(x,3.965,t,2.18,.164,2.39,steel,Mat.Aluminium)
    g.box(x,4.053,t,2.094,.029,2.338,0x2e4555,Mat.Solar)
  }
  for(const x of [-3.918,.042,4.158]){
    g.box(x,3.48,-3.13,.278,.067,4.373,milk,Mat.Neon)
  }
  // Cold cases at the rear.
  for(let j=-3;j<=3;j++){
    const x=j*1.437
    g.box(x,1.304,-6.447,1.434,2.608,.896,0x345355)
    g.box(x,2.424,-5.96,1.391,.276,.122,j%3===0?red:aqua,Mat.Neon)
    g.box(x,.166,-5.927,1.388,.308,.158,dark)
    for(let k=0;k<5;k++){
      const h=.368+.374*k
      g.box(x,h,-5.868,1.387,.04,.357,pale)
      for(let i=-3;i<=3;i++){
        const c=[0x479977,0x9f5027,0xc78634,0x4d928d,0xbbbeb3][(k+7+j)%5]
        const u=x+i*.178
        g.box(u,h+.146,-5.884,.13,.243,.13,c)
        g.box(u,h+.164,-5.883,.134,.073,.134,k%2?milk:yellow)
        g.box(u,h+.29,-5.884,.057,.052,.067,c)
      }
    }
    b.glass.quad(g.at(x-.67,.313,-5.725),g.at(x+.67,.313,-5.725),
      g.at(x+.67,2.283,-5.725),g.at(x-.67,2.283,-5.725),0x99bfc6,Mat.Crystal)
    g.box(x+.676,1.318,-5.692,.048,1.988,.05,pale)
    g.box(x+.572,1.204,-5.664,.043,.68,.05,dark)
  }
  b.solid(g,0,-6.304,10.061,1.269)
  g.box(-3.547,.531,-2.953,3.853,1.065,1.084,green)
  g.box(-3.547,1.084,-2.953,4.032,.119,1.232,0x424440,Mat.Stone)
  b.solid(g,-3.547,-2.953,4.032,1.232)
  g.box(-2.373,1.26,-3.071,.101,.326,.15,dark)
  g.box(-2.373,1.546,-3.071,.711,.497,.104,dark)
  g.panel(-2.373,1.555,-3.13,.621,.386,0x356475,Mat.Neon)
  for(let i=0;i<5;i++){
    g.panel(-2.44,1.666-i*.061,-3.134,.387-i*.029,.019,0x9bd8d3)
    g.panel(-2.151,1.666-i*.061,-3.134,.087,.02,0xc0eee9)
  }
  const espresso=relative(g,-3.769,1.143,-2.686,2)
  espresso.box(0,.278,0,1.226,.553,.451,pale,Mat.Aluminium)
  espresso.box(0,.06,.216,1.198,.12,.541,steel,Mat.Aluminium)
  espresso.box(0,.517,.167,1.246,.168,.572,dark)
  letters(g,'CAFÉ',-3.769,1.456,-2.456,.635,.18,.021,green)
  for(const i of [-1,1]){
    espresso.upright(i*.297,.371,.371,.072,.091,steel,9)
    espresso.upright(i*.297,.268,.371,.107,.024,dark,7)
    espresso.upright(i*.297,.124,.371,.088,.063,milk,9,.081)
    espresso.upright(i*.297,.212,.371,.003,.069,0x523123,9)
    for(let j=0;j<4;j++)espresso.upright(i*(.106+j*.12),.597,.158,.11,.044,milk,8,.059)
  }
  for(const i of [-1,0,1])pendant(g,-3.517+i*1.39,2.49,-2.986,3.52,green)
  // Trim around the counter and rear wall.
  for(let j=0;j<29;j++)g.box(-5.418+j*.134,.516,-2.382,.088,.923,.078,0x926b42,Mat.Wood)
  g.box(-3.547,.962,-2.385,3.865,.044,.127,0xffe7af,Mat.Neon)
  for(const p of [[3.849,-2.69],[5.227,-4.858],[-5.182,-.651]]){
    g.upright(p[0],.42,p[1],.494,.049,steel)
    g.upright(p[0],0,p[1],.073,.321,steel,12)
    g.upright(p[0],.073,p[1],.41,.045,steel)
    g.upright(p[0],.888,p[1],.087,.581,0xbd935e,18)
    b.post(g.at(p[0],0,p[1]),.56)
    bottle(g,p[0]+.135,.977,p[1],green,.237)
    g.upright(p[0]-.13,.978,p[1]+.018,.102,.04,milk,9,.047)
  }
  for(const [x,t] of [[4.817,-2.425],[3.158,-3.272],[4.926,-4.038]]){
    g.upright(x,.007,t,.041,.216,dark,10)
    g.upright(x,.041,t,.551,.043,steel,10)
    g.upright(x,.581,t,.098,.251,green,13)
    b.post(g.at(x,0,t),.239)
  }
  planter(b,g,4.15,.481,2.123,-.086,dark)
  planter(b,g,-2.087,.481,1.134,-.059,dark)
}

export function preferido(b:Site){
  const f=new Frame(b,E,base,S,dx,dz)
  apron(b,f)
  roof(b,f)
  for(let i=0;i<3;i++)island(b,f,(i-1)*10,i)
  shop(b,f)
  for(const s of [-5.56,5.62]){
    for(const t of [-13.65,13.65])bollard(b,f,s,t,grade(s,t),aqua,.872)
  }
}
