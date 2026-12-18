import { Frame, Mat, type V } from '../batch.ts'
import { mountCar, vehicleTypes } from '../../world/vehicle.ts'
import { drawCar } from '../vehicles.ts'
import { relative } from './details.ts'
import { cart, checkout, cooler, fruit, shelving } from './grocery.ts'
import { letters } from './letters.ts'
import { bollard, extinguisher } from './fuel.ts'
import type { Site } from './site.ts'

// Long eave faces João Daher. Back of the hall narrows against the diagonal
// street. The datum is the continuous upper sales floor, not the roof.
const E=-1126.45,S=-1447.16,dx=.79473253287,dz=-.60695980196,level=47.55
const lime=0x6eab1c,green=0x00873e,deep=0x005a32,red=0xce201e,black=0x1d2826
const steel=0x697576,light=0xc0c3bf,grey=0x929a9b,cream=0xe6e5da,white=0xf5f5ee
const amber=0xfdb72e,brick=0xaf5b36

export function martPoint(s:number,t:number):V{
  return [E+dx*s+dz*t,0,S+dz*s-dx*t]
}

const left=(t:number)=>-41.54-.534*t
const pitch=(t:number)=>10.864-Math.abs(t+32.24)*(t> -32.24?.064:.061)
const east=24.34,back=-69.16

function structure(b:Site,f:Frame){
  // Vertical retaining walls under the level floor meet the sloping streets.
  // A real triangle on the west keeps the tile grid straight at the chamfer.
  const west=left(-8)
  for(const [t0,t1] of [[back,-32.24],[-32.24,-8],[-8,-.51]]){
    const a=t0===-8?-30:left(t0),d=t1> -8?-30:left(t1)
    const p=(s:number,t:number)=>f.at(s,0,t)
    b.deck(p(a,t0),p(east,t0),p(east,t1),p(a,t1),0xd2cabc,Mat.FloorTile,east-a,t1-t0,a,t0)
    if(a>d)b.tread(p(a,t0),p(a,t1),p(d,t1),0xd2cabc,Mat.FloorTile,[a,t0,a,t1,d,t1])
    const y=pitch(t0),z=pitch(t1)
    for(const [s,v] of [[a,d],[east,east]]){
      const len=Math.hypot(v-s,t1-t0)
      const bottom=t0<-8?-7:-2.64
      const at=(i:number,h:number)=>i?f.at(v,h,t1):f.at(s,h,t0)
      b.quad(at(0,bottom),at(1,bottom),at(1,z),at(0,y),0xd1cfc4,Mat.Plaster,len,y-bottom)
      b.access.fence(at(0,0),at(1,0),.139)
      const off=s===east? .037:-.037
      b.quad(f.at(s+off,-6.61,t0),f.at(v+off,-6.61,t1),f.at(v+off,-.36,t1),f.at(s+off,-.36,t0),0x9d9c91,Mat.Slab,len,6.25)
      b.quad(f.at(s+off,5.39,t0),f.at(v+off,5.39,t1),f.at(v+off,z,t1),f.at(s+off,y,t0),cream,Mat.Cladding,len,4.277)
    }
    const u=t0===-8?west:a
    const v=t1> -8?west:d
    const point=(s:number,t:number,drop=0)=>f.at(s,pitch(t)-drop,t)
    for(const [drop,c,m] of [[0,white,Mat.Metal],[.173,light,Mat.Cladding]]){
      b.quad(point(u-.25,t0,drop),point(east+.24,t0,drop),point(east+.24,t1,drop),point(v-.25,t1,drop),c,m,east-u+.49,t1-t0)
    }
  }
  for(const [s,t,w,d,h] of [
    [-40.37,-2.976,20.742,10.047,8.797],[-48.43,-6.371,3.82,2.489,8.384]
  ]){
    f.box(s,(h-2)*.5,t,w,h+2,d,cream,Mat.Plaster)
    f.box(s,h+.095,t,w+.317,.208,d+.296,white,Mat.Metal)
    b.solid(f,s,t,w,d)
  }
  // Close only the short return at the head of the diagonal.
  b.wall(f,(west-30)/2,-8,-30-west,.231)
  f.box((east+left(back))/2,1.178,back,east-left(back),14.936,.37,0xc0c1bd,Mat.Plaster)
  b.wall(f,(east+left(back))/2,back,east-left(back),.376)
  f.box((east+left(back))/2,8.59,back,east-left(back)+.64,.31,.678,steel)
  for(let i=0;i<12;i++){
    const t=-10.86-5.039*i,s=left(t)
    const h=pitch(t)-.197
    for(const x of [s,east]){
      f.box(x,h/2-3.263,t,.428,h+6.553,.417,0xb6b5ac,Mat.Slab)
      b.post(f.at(x,0,t),.249)
    }
    f.box(s-.395,1.261,t,.142,15.105,.142,grey,Mat.Aluminium)
  }
  // Repeated transverse trusses with alternating diagonal struts.
  for(let i=0;i<=8;i++){
    const t=-11.548-6.897*i,a=left(t),w=east-a,h=pitch(t)-.31
    f.box((a+east)/2,h,t,w,.23,.137,steel)
    f.box((a+east)/2,h-1.001,t,w,.112,.087,grey)
    const n=Math.round(w/1.577)
    for(let j=0;j<n;j++){
      const z=(i:number)=>f.at(a+i*w/n,h-(i%2?.971:.079),t)
      b.rod(z(j),z(j+1),.054,grey,4)
    }
    f.box((a+east)/2,h-1.189,t+.103,w,.107,.096,brick)
    for(let s=21.24;s>a+1.83;s-=5.216){
      f.box(s,h-1.429,t,.197,.718,.097,steel)
      f.box(s,h-1.859,t,2.395,.181,.395,white)
      f.box(s,h-1.951,t,2.225,.033,.324,0xfff7e1,Mat.Lamp)
    }
  }
  for(const t of [-15.8,-32.22,-47.26]){
    const a=left(t),w=east-a
    f.box(east-w/2,pitch(t)+.093,t,w+.462,.195,.178,grey)
  }
  // Raised longitudinal roof monitor on the municipal aerial.
  f.box(.12,11.028,-32.34,36.52,.783,2.596,0x94afba,Mat.Glass)
  f.box(.12,11.507,-32.34,36.894,.177,2.831,white,Mat.Cladding)
  for(let j=0;j<23;j++)f.box(.12+(j-11)*1.652,11.129,-32.34,.098,.648,2.687,grey)
  f.box(.12,11.634,-32.34,36.89,.106,.261,steel)
}

/** Interpretation of the lower service level. Closed roll-up loading doors. */
function service(b:Site,f:Frame){
  const r=relative(f,10,-5.24,back,2)
  r.box(0,4.93,.31,26.809,.34,1.71,steel,Mat.Metal)
  r.box(0,5.32,.97,26.812,.539,.062,green,Mat.Cladding)
  for(const x of [-9.4,-3.16,3.16,9.4]){
    r.box(x,1.886,.193,4.912,3.972,.158,black)
    r.box(x,1.987,.291,4.566,3.714,.104,grey,Mat.Garage)
    r.box(x,.152,.32,4.59,.202,.16,steel)
    for(const j of [-1,1]){
      r.box(x+2.341*j,1.147,.339,.194,2.593,.186,amber)
      for(let k=0;k<6;k++)r.box(x+2.341*j,.37*k+.329,.349,.209,.176,.204,black)
    }
    r.box(x,4.016,.499,1.156,.173,.312,white,Mat.Lamp)
  }
  for(const st of [-8,-2,4,10,16,22]){
    const t=-41-(st+8)*1.03,s=left(t)
    f.box(s-.32,-1.011,t,.169,9.239,.203,grey,Mat.Aluminium)
  }
  b.solid(r,0,.284,26.625,.256)
}

/** Green and red letters and the two rising ribbons are separate reliefs. */
function mark(b:Site,f:Frame){
  letters(f,'Mart',5.104,.133,.05,6.023,2.46,.183,green,0,.024,0,Mat.Neon,.126)
  letters(f,'Minas',-1.47,.133,.05,6.883,2.46,.183,red,0,.031,0,Mat.Neon,.126)
  for(const [j,y] of [0,.736].entries()){
    const m=[[0,-.89],[.787,-.158],[1.404,-.656],[2.239,.179],[2.856,-.29],[4.129,1.262]]
    const p=(k:number,d:number,t:number)=>f.at(-5.137-m[k][0]-.215*d,m[k][1]+.537*d+y-.423,.04+t)
    for(let k=0;k<m.length-1;k++){
      b.quad(p(k,0,.173),p(k+1,0,.173),p(k+1,1,.173),p(k,1,.173),j?red:green,Mat.Neon)
      for(const d of [0,1])b.quad(p(k,d,0),p(k+1,d,0),p(k+1,d,.173),p(k,d,.173),j?0x892319:deep)
    }
    for(const k of [0,m.length-1])b.quad(p(k,0,0),p(k,1,0),p(k,1,.173),p(k,0,.173),j?red:green)
  }
  letters(f,'ATACADO E VAREJO',1.57,-1.632,.036,10.44,.491,.064,deep,0,.24)
}

/** Red bands at shoulder height on both the fixed panes and the sliding doors. */
function storefront(b:Site,f:Frame){
  const glass=(s:number,w:number,t:number)=>{
    const corner=(sign:number,y:number)=>f.at(s+sign*w/2,y,t)
    b.glass.quad(corner(1,.064),corner(-1,.064),corner(-1,3.331),corner(1,3.331),0x9bb8b4,Mat.Crystal)
    for(const x of [s-w/2,s+w/2])f.box(x,1.702,t,.069,3.406,.078,grey,Mat.Aluminium)
    for(const y of [.06,2.766,3.344])f.box(s,y,t,w,.083,.092,light,Mat.Aluminium)
    f.box(s,1.332,t,w,.139,.027,red)
    f.box(s,1.445,t,w,.036,.023,red)
    b.wall(f,s,t,w,.105)
  }
  for(const [a,d,n] of [[-29.983,-25.052,2],[-20.792,-8.658,5],[-4.702,16.341,9]]){
    for(let i=0;i<n;i++){
      const w=(d-a)/n
      glass(a+(i+.5)*w,w,-.508)
      if(i%2===0)f.box(a+i*w,1.87,-.613,.283,3.74,.371,cream,Mat.Slab)
    }
  }
  for(const [x,title] of [[-22.922,'ENTRADA'],[-6.68,'SAÍDA']] as const){
    for(const s of [-1,1]){
      glass(x+s*2.613,1.721,-.371)
      const g=relative(f,x+s*1.521,0,-1.44)
      g.box(0,.517,0,.173,1.032,.416,0x768581)
      g.box(0,1.132,0,.118,.199,.357,green)
      g.box(0,1.241,0,.079,.049,.312,lime,Mat.Neon)
      b.post(g.at(0,0,0),.181)
    }
    f.box(x,3.149,-.326,4.451,.792,.358,green)
    letters(f,title,x,3.171,-.132,title==='SAÍDA'?1.639:2.383,.422,.041,white,0,.105,0,Mat.Neon)
    letters(relative(f,x,3.151,-.524,2),title,0,0,0,2.216,.416,.033,white)
  }
  f.box(20.338,1.011,-.524,8.061,5.923,.425,cream,Mat.Plaster)
  b.wall(f,20.358,-.524,8.072,.432)
  f.box(20.338,1.426,-.277,5.508,2.836,.149,light,Mat.Garage)
  f.box(-2.81,6.782,-.562,54.55,6.876,.401,cream,Mat.Cladding)
  f.box(-2.81,4.243,-.283,54.55,1.194,.247,0x727573,Mat.Grate)
  for(let i=0;i<=22;i++)f.box(-29.945+i*2.462,4.222,-.14,.047,1.173,.102,grey)
  // Projecting west wing and the returns to the right and left of its sign.
  f.box(-37.842,3.376,2.106,25.887,3.089,.216,deep,Mat.Plaster)
  f.box(-37.842,7.231,2.119,25.887,5.955,.243,white,Mat.Cladding)
  f.box(-24.991,7.241,.89,.229,5.937,2.615,cream,Mat.Cladding)
  f.box(-50.734,7.241,-2.913,.215,5.94,10.284,white,Mat.Cladding)
  f.box(-25.124,10.262,2.159,.34,.164,.469,red)
  for(const [x,t,w] of [[-37.846,2.256,26.141],[-.256,-.315,49.736]]){
    f.box(x,10.254,t,w,.154,.381,red)
    f.box(x,4.927,t-.094,w,.279,.301,green)
    const n=Math.round(w/4.12)
    for(let j=0;j<n;j++){
      const s=x+((j+.5)/n-.5)*w
      b.rod(f.at(s,9.895,t),f.at(s,10.228,t+1.31),.034,black)
      f.box(s,10.197,t+1.31,.576,.097,.349,black)
      f.box(s,10.139,t+1.33,.507,.032,.295,0xfff3ce,Mat.Lamp)
    }
  }
  mark(b,relative(f,-38.33,7.539,2.254))
  mark(b,relative(f,-.146,7.617,-.311))
  f.box(-1.18,3.537,.717,51.78,.351,2.996,white,Mat.Cladding)
  f.box(-1.18,3.278,2.219,51.78,.163,.114,green)
  for(let s=-24;s<25;s+=4.586)f.box(s,3.337,1.112,1.403,.073,.194,white,Mat.Lamp)
  for(let j=0;j<6;j++)f.box(-48.973+4.1*j,1.262,2.234,.261,6.271,.264,light)
  letters(f,'787',-29.092,2.697,2.222,1.045,.47,.043,white)
}

/** Tensioned canopy over the western approach. */
function canopy(b:Site,f:Frame){
  const at=(i:number,j:number)=>{
    const p=Math.sin(i*Math.PI/12),d=j/12
    return f.at(-22.948+5.74*(i/12-.5),2.974+.518*p+.564*Math.sin(d*Math.PI)*p+.288*d,2.267+4.31*d)
  }
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
    b.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),green,Mat.Canvas,.47,.359)
    if(i===0||i===11){
      const k=i===0?0:12
      b.rod(at(k,j),at(k,j+1),.053,light)
    }
    if(j===0||j===11){
      const k=j===0?0:12
      b.rod(at(i,k),at(i+1,k),.039,light)
    }
  }
  for(const i of [0,12])for(const j of [0,12]){
    const p=at(i,j)
    b.rod([p[0],level-.245,p[2]],p,.064,steel,8)
    b.post(p,.083)
  }
  f.box(-22.948,3.045,6.578,5.766,.434,.079,green)
  letters(f,'ENTRADA',-22.948,3.039,6.632,1.947,.297,.029,white)
}

function approaches(b:Site,f:Frame){
  b.slab(f,-2.871,0,1.171,54.432,3.405,2.118,0xbcb8aa,Mat.Paver)
  for(const s of [-30.084,24.292]){
    b.access.fence(f.at(s,0,-.54),f.at(s,0,2.894),.085)
    f.box(s,.457,1.131,.15,.947,3.362,light)
  }
  // A short folded surface matches the crossfall of the pavement, including
  // both curbs. Leave a full width passage below the green fabric canopy.
  const points=[[2.87,0,0],[5.32,.096,.025],[7.634,.213,.016],[9.264,.237,-.089]]
  for(let i=1;i<points.length;i++){
    const [t,a,d]=points[i-1],[u,k,m]=points[i]
    b.deck(f.at(-26.075,a,t),f.at(-19.864,d,t),f.at(-19.864,m,u),f.at(-26.075,k,u),0xc1bcaa,Mat.Paver)
    for(const [s,y,z] of [[-26.075,a,k],[-19.864,d,m]]){
      b.quad(f.at(s,y,t),f.at(s,z,u),f.at(s,-1.22,u),f.at(s,-1.22,t),grey,Mat.Slab)
    }
  }
  for(const s of [-25.34,-24.232,-21.618,-20.553]){
    const y=(s+26.075)/6.211
    bollard(b,f,s,7.591,.215-y*.202,green,.802)
  }
  // The east end of the apron sits higher above the street.
  for(let i=0;i<6;i++){
    const t=3.145+.551*i,y=-(i+1)*.141
    b.slab(f,-6.687,y,t,6.68,.555,1.112,0xb7af9d,Mat.Slab)
    f.box(-6.687,y+.006,t+.21,6.637,.012,.075,amber)
  }
  b.paving(f,-6.691,7.979,6.658,3.531,.10,0xaeada3,Mat.Paver)
  for(const s of [-9.997,-3.382]){
    b.access.fence(f.at(s,0,2.854),f.at(s,0,6.281),.061)
    for(let j=0;j<=6;j+=2)f.upright(s,-.141*j-.145,2.856+.551*j,1.094,.03,steel)
    for(const y of [.377,.956])b.rod(f.at(s,y,2.859),f.at(s,y-.846,6.19),.036,steel,8)
  }
  for(const [x,z] of [[-29.982,-26.069],[-19.849,-9.974],[-3.387,24.313]]){
    const n=Math.ceil((z-x)/1.663)
    for(let i=0;i<=n;i++)f.upright(x+(z-x)*i/n,.01,2.813,.971,.039,steel)
    for(const y of [.212,.524,.957])f.box((x+z)/2,y,2.813,z-x,.046,.041,steel)
    b.wall(f,(x+z)/2,2.813,z-x,.106)
  }
  forecourt(b,f)
}

/** The oblique spaces in the aerial occupy the setback. Keep the cars behind
 * the pavement line and clear of the stair and of both pedestrian entrances. */
function forecourt(b:Site,f:Frame){
  for(const [start,count] of [[-17.431,2],[-.393,6]]){
    const pitch=3.235,cx=start+(count-1)*pitch*.5,w=count*pitch+3.014
    b.paving(f,cx,5.962,w,5.954,.098,0x9a9081,Mat.Slab,.622)
    for(let i=0;i<=count;i++){
      const g=relative(f,start+(i-.5)*pitch,0,5.94,.591)
      const at=(s:number,t:number,h=.111)=>{
        const a=g.at(s,0,t)
        a[1]=b.w.terrain.y(a[0],a[2])+h
        return a
      }
      for(let j=-4;j<4;j++){
        const v=j*.578,u=v+.578
        b.quad(at(v,-.048),at(u,-.048),at(u,.048),at(v,.048),0xe5dfce,Mat.Stripe)
      }
      if(i===count)continue
      const c=at(3.121,1.297,.182)
      b.box(...c,.169,.157,1.52,0xebac2e,0,g.dx,g.dz)
      b.solid(g,3.121,1.297,.169,1.52)
    }
  }
  for(const [i,s,t,d,c] of [
    [0,-17.431,5.812,.582,0xf0ede6],[1,-14.234,5.853,2.579,0x354753],
    [2,-.461,6.041,.593,0x414343],[3,2.793,6.112,.578,0xe1e2d8],
    [4,6.132,6.061,.596,0xa62c20],[5,12.574,5.891,2.596,0xd1d1cf]
  ]){
    const g=relative(f,s,0,t,d),car=mountCar(b.w,g.x,g.z,g.dx,g.dz,i,.098)
    drawCar(b,car,c)
    const {length,width}=vehicleTypes[car.type]
    b.solid(g,0,0,length,width)
    const shade=(a:number,d:number)=>{
      const p=g.at(a,0,d)
      p[1]=b.w.terrain.y(p[0],p[2])+.106
      return p
    }
    for(let j=-3;j<3;j++){
      const a=length*.148*j,z=a+length*.148,t=width*.446
      b.quad(shade(a,-t),shade(z,-t),shade(z,t),shade(a,t),0x524d48,Mat.Slab)
    }
  }
}

/** Low soffit, cable trays, pipes and linear lamps in the local checkout photo. */
function registers(b:Site,f:Frame){
  f.box(-2.806,3.931,-5.673,54.461,.291,10.217,cream,Mat.Plaster)
  for(let i=0;i<35;i++)f.box(-29.61+1.547*i,3.781,-5.68,.018,.028,10.209,grey)
  for(const t of [-1.23,-3.83,-5.915,-8.74]){
    for(const v of [-.069,.069])f.box(-2.801,3.648,t+v,54.361,.072,.027,grey,Mat.Aluminium)
    for(let j=0;j<14;j++){
      const s=-27.883+3.899*j
      f.box(s,3.549,t,2.162,.108,.181,light)
      f.box(s,3.483,t,2.076,.047,.148,0xf9f5e9,Mat.Lamp)
      for(const k of [-1,1])f.box(s+k*.826,3.666,t,.044,.249,.044,steel)
    }
  }
  for(const t of [-2.783,-7.156]){
    b.rod(f.at(-29.877,3.563,t),f.at(24.317,3.563,t),.065,grey,8)
    for(let j=0;j<14;j++){
      const x=-28.168+3.791*j
      b.rod(f.at(x,3.563,t),f.at(x,3.563,t-.629),.051,light,7)
      b.rod(f.at(x,3.54,t-.629),f.at(x,3.802,t-.629),.049,light,7)
    }
  }
  // Solid return above the checkouts and numbered lanes facing both ways.
  f.box(-2.861,6.648,-10.727,54.436,5.625,.127,cream,Mat.Cladding)
  f.box(-2.861,4.651,-10.836,54.43,1.329,.126,green)
  letters(relative(f,1.16,4.638,-10.922,2),'CAIXAS',0,0,0,5.329,.842,.055,white)
  for(let j=0;j<8;j++)checkout(b,relative(f,12.492-j*3.374,0,-7.493),j+1,lime,deep)
  for(const s of [-29.573,-16.136,15.38,23.933]){
    f.box(s,1.926,-10.643,.389,3.987,.401,0xd1cdbd,Mat.Slab)
    f.box(s,.423,-10.644,.421,.846,.436,green)
    b.post(f.at(s,0,-10.643),.256)
    extinguisher(f,s+.081,-10.995)
  }
  for(let j=0;j<4;j++){
    cart(b,relative(f,-28.47+j*.804,0,-3.571,2),j%2===0?green:lime)
  }
  cart(b,relative(f,-17.672,0,-6.145,1),lime)
  for(const s of [-29.545,-25.297]){
    for(const t of [-2.422,-5.136])f.upright(s,0,t,.861,.036,grey)
    f.box(s,.833,-3.793,.081,.069,2.786,steel)
    b.access.fence(f.at(s,0,-2.422),f.at(s,0,-5.136),.043)
  }
  // Counter on the far east end, behind the shutter.
  f.box(19.711,.547,-4.136,6.321,1.094,.963,green)
  f.box(19.711,1.09,-4.136,6.465,.107,1.133,cream)
  b.solid(f,19.711,-4.136,6.459,1.129)
  letters(f,'ATENDIMENTO',19.711,.73,-3.635,3.653,.286,.027,white)
  for(const s of [17.73,19.75,21.78]){
    f.box(s,1.272,-4.06,.121,.351,.106,black)
    f.box(s,1.533,-4.06,.589,.355,.08,black)
  }
}

function stock(b:Site,f:Frame){
  for(const [i,s] of [-20.46,-15.237,-10.014,-4.791,.432,5.655,10.878,16.101].entries()){
    const start=i<2?-28.32:-16.213,end=[-35.16,-44.06,-52.734,-60.525,-62.936,-62.936,-62.936,-62.936][i]
    const row=(a:number,d:number,k:number)=>shelving(b,relative(f,s,0,(a+d)/2,1),a-d,k)
    if(i<2)row(start,end,i+31)
    else{
      row(start,-32.261,i+12)
      row(-36.63,end,i+46)
    }
    const x=s+2.607
    const t=start+.67
    f.box(x,4.256,t,1.581,.823,.118,green)
    f.box(x,3.918,t,1.594,.172,.129,red)
    for(const side of [0,2])letters(relative(f,x,4.321,t,side),'0'+(i+1),0,0,.071,.721,.471,.026,white)
    for(const k of [-1,1])f.box(x+k*.507,(pitch(t)+4.407)/2,t,.026,pitch(t)-4.902,.025,steel)
  }
  for(const s of [-25.679,-20.412,-15.181]){
    for(const [j,t] of [-17.473,-22.605].entries()){
      if(s< -23&&j===1)continue
      fruit(b,relative(f,s,0,t),Math.round(-s)+j)
    }
  }
  f.box(-20.591,4.418,-14.372,11.237,1.407,.173,deep)
  f.box(-20.591,3.693,-14.372,11.23,.082,.193,lime)
  letters(f,'HORTIFRUTI',-20.591,4.452,-14.253,7.381,.818,.049,white)
  for(const x of [-25.71,-15.49])f.box(x,7.271,-14.372,.046,4.496,.056,steel)
  for(let i=0;i<5;i++)cooler(b,relative(f,23.403,0,-17.208-10.578*i,-1),10,green)
  for(const s of [4.27,11.51,18.735])cooler(b,relative(f,s,0,-67.902),7,red)
  f.box(11.812,3.66,-68.481,24.127,1.713,.392,red)
  letters(f,'AÇOUGUE',11.812,3.675,-68.253,6.092,1.011,.055,white)
  f.box(23.965,3.707,-38.76,.261,1.605,50.932,green)
  letters(relative(f,23.813,3.699,-36.233,-1),'FRIOS E LATICÍNIOS',0,0,0,12.386,.977,.065,white)
}

export function martMinas(b:Site){
  const f=new Frame(b,E,level,S,dx,dz)
  structure(b,f)
  service(b,f)
  storefront(b,f)
  canopy(b,f)
  approaches(b,f)
  registers(b,f)
  stock(b,f)
}
