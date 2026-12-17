import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { letters } from './letters.ts'
import { sash } from './details.ts'
import { shrub } from './garden.ts'
import { tau, type Site } from './site.ts'

const black=0x24272b,rim=0x55514d,red=0xa22e24,copper=0xc28134,cream=0xf3d9a5

/** Small display engine, in the colours of the exhibition at Jardim Ipê.
 * Local +t points toward the headlight and the trapezoidal red pilot. */
function runningGear(b:Site,f:Frame){
  for(let j=0;j<22;j++)f.box(0,.061,-5.312+j*.494,1.93,.139,.242,0x74523b,Mat.Wood)
  for(const k of [-1,1]){
    f.box(k*.619,.166,-.142,.073,.116,10.937,0x756958)
    f.box(k*.619,.232,-.142,.097,.048,10.94,0x9d998e)
    for(const [i,t] of [-2.553,-1.239,.014,1.225,2.476].entries()){
      const r=i===4||i===0?.396:.567,h=.252+r
      const p=(a:number,rad:number,d:number)=>f.at(k*d,h+Math.sin(a)*rad,t+Math.cos(a)*rad)
      const g=(d:number)=>f.at(k*d,h,t)
      b.rod(g(0),g(.923),.102,rim,9)
      for(let j=0;j<18;j++){
        const a=tau*j/18,d=tau*(j+1)/18
        b.quad(p(a,r,.551),p(d,r,.551),p(d,r,.684),p(a,r,.684),rim)
        b.quad(p(a,r,.684),p(d,r,.684),p(d,r-.074,.684),p(a,r-.074,.684),0x863129)
        b.rod(p(a,r-.069,.624),p(d,r-.069,.624),.034,red,6)
        if(j%2===0)b.rod(g(.651),p(a,r-.033,.651),.043,red,4)
      }
      b.rod(g(.592),g(.759),r*.298,red,12,r*.23,Mat.Plain,true)
      const pin=p(k*.754,.194,.799)
      b.rod(g(.702),pin,.066,copper,7)
      b.rod(pin,p(k*.754,.194,.871),.071,0xc7af88,8,.071,Mat.Plain,true)
    }
    b.rod(f.at(k*.806,.69+(.194*k),-1.107),f.at(k*.806,.69+(.194*k),1.38),.071,rim,4)
    b.rod(f.at(k*.808,.827+.137*k,.144),f.at(k*.808,.964,2.818),.078,0xb4aa91,5)
    b.rod(f.at(k*.81,.955,2.042),f.at(k*.81,.955,2.958),.203,black,13,.202,Mat.Plain,true)
    b.rod(f.at(k*.81,.955,2.862),f.at(k*.81,.955,2.971),.218,copper,13,.22,Mat.Plain,true)
    f.box(k*.782,1.318,.972,.501,.081,4.412,black)
    f.box(k*1.024,1.354,.972,.056,.068,4.44,copper)
  }
}

function boiler(b:Site,f:Frame){
  const tube=(t:number,d:number,r:number,c:number,y=2.025)=>b.rod(f.at(0,y,t),f.at(0,y,t+d),r,c,30,r,Mat.Plain,true)
  f.box(0,1.119,.726,1.261,.312,5.34,black)
  tube(-1.589,4.554,.724,black)
  for(const t of [-1.378,-.531,.377,1.178,1.913,2.786])tube(t,.062,.746,t===1.913?rim:copper)
  tube(2.957,.113,.774,red)
  tube(3.054,.141,.72,black)
  tube(3.167,.041,.587,rim)
  tube(3.201,.083,.488,copper)
  tube(3.275,.034,.351,0xe6ab47)
  tube(3.314,.048,.147,red)
  tube(3.367,.057,.079,cream)
  for(let j=0;j<16;j++){
    const s=.648*Math.cos(j*tau/16),y=2.025+.648*Math.sin(j*tau/16)
    b.rod(f.at(s,y,3.175),f.at(s,y,3.219),.032,copper,6,.032,Mat.Plain,true)
  }
  // Tall straight smokestack, whistle, safety valve and brass boiler fittings.
  for(const [t,h,r,col] of [[2.449,.936,.202,black],[.831,.361,.267,red],[-.354,.331,.25,copper]]){
    f.upright(0,2.65,t,h,r,col,15,r)
    f.upright(0,2.729,t,.078,r*1.36,copper,16,r*1.07)
    f.upright(0,2.628+h,t,.126,r*1.14,t>2?red:copper,16,r*1.21)
    f.upright(0,2.752+h,t,.01,r*.928,black,16,r*.929)
  }
  f.upright(-.42,2.543,1.409,.579,.036,copper,8,.091)
  f.box(0,2.807,2.99,.472,.146,.463,black)
  tube(2.801,.36,.213,black,3.026)
  tube(3.157,.05,.227,copper,3.026)
  b.rod(f.at(0,3.026,3.19),f.at(0,3.026,3.22),.179,0xffedb6,18,.174,Mat.Lamp,true)
  for(const sign of [-1,1]){
    f.upright(sign*1.023,1.353,2.954,.643,.034,copper)
    b.rod(f.at(sign*1.023,1.981,2.954),f.at(sign*.927,1.981,-1.213),.029,copper,6)
    b.rod(f.at(sign*1.023,1.981,2.954),f.at(sign*.928,1.128,3.366),.024,cream,6)
    b.rod(f.at(sign*.942,1.839,-1.356),f.at(sign*.942,1.839,1.299),.074,rim,8)
    for(const t of [-.291,.657,1.611])f.upright(sign*.965,1.353,t,.601,.022,black)
  }
  f.box(0,1.136,3.403,2.319,.255,.263,red)
  f.box(0,.954,3.397,1.868,.179,.298,black)
  f.box(0,.98,3.536,.974,.084,.234,cream)
  for(const k of [-1,1]){
    b.rod(f.at(k*.841,1.135,3.441),f.at(k*.841,1.135,3.72),.085,black)
    b.rod(f.at(k*.841,1.135,3.657),f.at(k*.841,1.135,3.766),.163,rim,10,.169,Mat.Plain,true)
    b.rod(f.at(0,.252,4.472),f.at(k*1.107,.252,3.897),.066,red,4)
    for(let j=0;j<=8;j++){
      const u=j/8
      b.rod(f.at(k*u*.627,.929,3.562),f.at(k*1.107*u,.247,4.472-u*.575),.042,red,5)
    }
  }
  b.wall(f,0,.909,2.104,3.017)
  b.wall(f,0,3.372,2.248,1.23)
}

function cab(b:Site,f:Frame) {
  // An open back and short wooden steps give a virtual view along the boiler.
  b.slab(f,0,1.36,-2.424,2.384,2.285,.228,0x724c34,Mat.Wood)
  f.box(0,1.526,-2.417,2.18,.261,2.169,0x845034,Mat.Wood)
  b.slab(f,0,1.662,-2.417,2.302,2.185,.086,0x835032,Mat.Wood)
  for(let j=0;j<8;j++)b.slab(f,0,1.662-(j+1)*.167,-3.649-.277*j,1.044,.29,.095,0x7b4d2b,Mat.Wood)
  f.box(0,1.985,-1.422,2.151,.966,.131,black)
  f.box(0,3.592,-1.422,2.263,.275,.143,black)
  f.box(0,2.954,-1.411,.829,1.171,.157,black)
  b.wall(f,0,-1.449,2.262,.141)
  for(const k of [-1,1]){
    f.box(k*1.079,2.51,-2.389,.089,1.938,2.206,ironShade)
    // Recesses, warm wood, enamel number plate and rivets.
    const g=relative(f,k*1.118,1.601,-2.385,k)
    g.panel(0,1.302,.009,1.689,.708,0x355261,Mat.Glass)
    g.panel(0,1.302,-.094,1.689,.708,0x355261,Mat.Glass)
    for(const s of [-.87,0,.87])g.box(s,1.302,.036,.054,.766,.072,red)
    for(const y of [1.685,.926])g.box(0,y,.018,1.848,.057,.108,copper)
    g.box(0,.492,.026,1.479,.521,.052,red)
    letters(g,'LS',0,.492,.067,.926,.337,.018,cream)
    for(let j=0;j<7;j++)g.box(-.897+j*.303,.138,.019,.039,.041,.047,copper)
    b.wall(g,0,0,2.124,.112)
    f.box(k*.851,2.535,-3.482,.517,.117,.095,copper)
    f.box(k*.825,2.173,-3.453,.428,1.034,.077,black)
    f.box(k*1.05,2.84,-3.455,.074,1.385,.085,red)
    b.wall(f,k*.827,-3.433,.499,.097)
    b.rod(f.at(k*.527,1.755,-5.625),f.at(k*.527,2.586,-3.414),.031,copper,6)
    b.rod(f.at(k*.527,.312,-5.625),f.at(k*.527,1.755,-5.625),.031,black,6)
    b.access.fence(f.at(k*.53,0,-5.608),f.at(k*.53,0,-3.42),.025)
    f.box(k*1.046,3.02,-1.415,.108,1.433,.125,red)
  }
  const roof=(i:number,t:number)=>f.at(1.349*(i/7-1),3.906-.317*(i/7-1)**2,t)
  for(let j=0;j<14;j++){
    b.quad(roof(j,-3.79),roof(j+1,-3.79),roof(j+1,-1.126),roof(j,-1.126),black,Mat.Metal)
    for(const t of [-3.793,-1.128])b.rod(roof(j,t),roof(j+1,t),.048,copper,5)
  }
  for(const k of [-1,1]){
    const g=relative(f,k*.237,2.989,-1.55,2)
    b.rod(g.at(0,0,0),g.at(0,0,.122),.142,copper,16,.14,Mat.Plain,true)
    b.rod(g.at(0,0,.117),g.at(0,0,.128),.126,cream,16,.127,Mat.Plain,true)
    b.rod(g.at(0,0,.137),g.at(.097*k,.055,.137),.011,black,4)
  }
}

const ironShade=0x2b2c2b
export function fumaca(b:Site,f:Frame) {
  const g=relative(f,39.072,-.102,-8.546)
  const panel=relative(f,36.154,0,-14.92,1)
  panel.box(0,2.532,-.03,9.65,5.104,.178,0x994234,Mat.Plaster)
  panel.box(0,5.029,1.158,9.91,.151,2.588,0x8d4932,Mat.Wood)
  panel.box(0,5.169,1.152,10.076,.156,2.678,0xb3623e,Mat.Ceramic)
  panel.box(0,4.27,.099,7.431,.804,.134,cream,Mat.Plaster)
  letters(panel,'LAGOA SANTA',0,4.26,.182,6.166,.491,.026,black)
  for(const s of [-4.562,-2.362,0,2.362,4.562]){
    panel.box(s,2.266,.938,.158,5.348,.173,red,Mat.Plaster)
    b.post(panel.at(s,0,.938),.114)
    panel.b.rod(panel.at(s,4.052,.938),panel.at(s,5.086,2.264),.06,0x673f30,4)
  }
  for(const s of [-3.458,-1.231,1.231,3.458])sash(panel,s,2.06,.181,1.33,2.113,cream,cream,3,5)
  panel.box(0,4.828,2.228,9.907,.159,.126,0x77432d)
  const ret=relative(f,35.023,0,-5,1)
  ret.box(0,2.96,.054,9.965,6.256,.138,0x994234,Mat.Plaster)
  for(const s of [-4,-2,0,2,4])sash(ret,s,2.132,.136,1.051,2.43,cream,cream,3,5)
  ret.box(0,4.386,.761,10,.159,1.81,0x6a4334,Mat.Wood)
  ret.box(0,4.51,.82,10.082,.112,1.942,0xbd6743,Mat.Ceramic)
  b.slab(g,0,0,-.183,2.043,11.627,.728,0x95613d,Mat.Earth)
  for(let j=0;j<9;j++){
    const x=3.312+.17*Math.cos(j),t=j-3.821
    const p=g.at(x,0,t)
    p[1]=b.w.terrain.y(p[0],p[2])
    shrub(b,p,.38,.616+.18*Math.cos(j*1.734),j+781,0x5c6b33)
  }
  runningGear(b,g)
  boiler(b,g)
  cab(b,g)
}
