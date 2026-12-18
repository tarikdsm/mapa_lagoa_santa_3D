import { Frame, Mat, tint, Batch, type V } from '../batch.ts'
import { letters } from './letters.ts'
import { tau, type Site } from './site.ts'

// Display aircraft, not a flying model. Metres from mid-length, with the
// nose at +4.4 and the wings spanning 12.9. Use a single rigid tilt after
// assembling both the opaque parts and the separate canopy panes.
const metal=0xc0c2be, pale=0xdedfd8, joint=0x72797a, ink=0x1e2428, red=0xb52f21
const green=0x174d38,gold=0xf3be31,amber=0xcd5325
type Station=[number,number,number,number] // longitudinal, vertical centre, vertical and lateral radii
const skin:Station[]=[
  [-4.32,.176,.037,.031],[-4.18,.168,.115,.09],[-3.79,.116,.207,.15],
  [-3.21,.067,.286,.191],[-2.81,.036,.335,.224],[-2.37,.006,.395,.267],
  [-1.93,-.02,.454,.31],[-1.34,-.055,.519,.37],[-.71,-.098,.574,.455],
  [-.14,-.131,.602,.514],[.72,-.13,.62,.57],[1.42,-.083,.604,.61],
  [1.96,-.042,.597,.626],[2.53,-.018,.615,.634],[3.12,-.008,.659,.663],[3.44,0,.676,.676]
]

const ring=(f:Frame,[s,c,h,r]:Station,a:number,dr=0)=>f.at(s,c+(h+dr)*Math.sin(a),(r+dr)*Math.cos(a))

function loft(f:Frame,rows:Station[],paint:number,n=40,mat:number=Mat.Aluminium){
  const b=f.b
  for(let i=0;i<rows.length;i++)for(let j=0;j<n;j++){
    const st=rows[i],angle=tau*j/n
    const k=b.point(...ring(f,st,angle),paint,mat,st[0],angle)
    if(!i)continue
    const d=j===n-1?1-n:1
    b.indices.push(k-n,k-n+d,k+d,k-n,k+d,k)
  }
}

function stationAt(s:number):Station{
  const i=skin.findIndex(row=>row[0]>=s)
  if(i<=0)return i?skin.at(-1)!:skin[0]
  const a=skin[i-1],b=skin[i],t=(s-a[0])/(b[0]-a[0])
  return [s,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]
}

function cap(f:Frame,s:number,y:number,r:number,c:number,front=true){
  const p=f.at(s,y),n=32
  for(let j=0;j<n;j++){
    const v=(i:number)=>f.at(s,y+r*Math.sin(i*tau/n),r*Math.cos(i*tau/n))
    if(front)f.b.triangle(p,v(j),v(j+1),c)
    else f.b.triangle(p,v(j+1),v(j),c)
  }
}

function hull(f:Frame){
  const b=f.b
  loft(f,skin,metal)
  // Sheet joints around the taper, access covers and the black anti-glare panel.
  for(const s of [-3.26,-2.55,-1.66,-.73,.34,1.17,1.957,2.59,3.04]){
    const p=stationAt(s)
    for(let j=0;j<32;j++){
      const a=ring(f,p,tau*j/32,.003)
      b.rod(a,ring(f,p,tau*(j+1)/32,.003),.0055,joint,4)
    }
  }
  for(let i=0;i<skin.length-1;i++)for(const a of [-.48,0,.48,Math.PI-.48,Math.PI,Math.PI+.48])
    b.rod(ring(f,skin[i],a,.003),ring(f,skin[i+1],a,.003),.0034,0x8c9392,4)
  for(const s of [1.94,2.19,2.44,2.69,2.94,3.19]){
    for(let i=0;i<10;i++){
      const at=(x:number,j:number)=>ring(f,stationAt(x),Math.PI*.5+(j-5)*.106,.019)
      b.quad(at(s,i),at(s,i+1),at(s+.25,i+1),at(s+.25,i),0x272f31)
    }
  }
  for(const side of [-1,1]){
    const v=(s:number,t:number,lift=0):V=>{
      const [,y,h,r]=stationAt(s)
      return f.at(s,t,side*(r*Math.sqrt(Math.max(0,1-((t-y)/h)**2))+lift))
    }
    // Lay the fuselage number onto the changing radius, in reading order
    // from both sides. Triangulated lettering is part of the exported mesh.
    const stencil=new Batch()
    const g=new Frame(stencil,0,0,0,side,0)
    letters(g,'1378',0,0,0,1.051,.438,.006,0x192126,0,.066)
    // Long flat triangles disappear into the round side. Divide them before
    // wrapping, preserving the counters of the digits in both projections.
    type XY=[number,number]
    const add=(p:XY,q:XY,r:XY)=>{
      const sorted=[p,q,r].sort((a,d)=>a[1]-d[1])
      const [a,c,d]=sorted
      if(d[1]-a[1]>.059){
        const mid:XY=[(a[0]+d[0])*.5,(a[1]+d[1])*.5]
        add(a,mid,c);add(mid,d,c)
        return
      }
      const at=([x,y]:XY)=>v(x-1.62,y+.016,.014)
      const forward=((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]))*side<0
      if(forward)b.triangle(at(p),at(q),at(r),0x162128)
      else b.triangle(at(r),at(q),at(p),0x162128)
    }
    const pos=stencil.positions
    for(let i=0;i<stencil.indices.length;i+=3){
      const [a,c,d]=stencil.indices.slice(i,i+3).map(k=>k*3)
      if(!pos[a+2]||!pos[c+2]||!pos[d+2])continue
      add([pos[a],pos[a+1]],[pos[c],pos[c+1]],[pos[d],pos[d+1]])
    }
    for(const x of [1.18,-.022]){
      const hub=v(x,-.05,.006)
      for(let j=0;j<14;j++){
        const p=(i:number)=>v(x+.089*Math.cos(tau*i/14),-.05+.089*Math.sin(tau*i/14),.01)
        b.rod(p(j),p(j+1),.007,joint,4)
      }
      b.rod(hub,v(x,-.05,.016),.035,joint,6,.028,Mat.Plain,true)
    }
  }
  // Rear wheel remains below the rudder. The main wheels are retracted.
  b.rod(f.at(-3.37,-.06),f.at(-3.54,-.297),.038,ink,7)
  b.rod(f.at(-3.54,-.301,-.051),f.at(-3.54,-.301,.051),.121,0x474139,12,.121,Mat.Plain,true)
  b.rod(f.at(-3.54,-.301,-.056),f.at(-3.54,-.301,.056),.058,pale,10,.058,Mat.Aluminium,true)
}

function radial(f:Frame){
  const b=f.b
  // The photographed pedestal has a red spinner and no propeller blades.
  loft(f,[[3.157,0,.69,.69],[3.225,0,.721,.721],[3.798,0,.718,.718]],0xcfd0ca)
  loft(f,[[3.798,0,.718,.718],[3.94,0,.713,.713],[4.026,0,.661,.661],
    [4.075,0,.597,.597],[4.041,0,.546,.546],[3.97,0,.522,.522]],red)
  cap(f,3.948,0,.551,0x211f1c)
  for(let i=0;i<9;i++){
    const angle=tau*i/9,r=(s:number,t:number,a=angle)=>f.at(s,t*Math.sin(a),t*Math.cos(a))
    b.rod(r(3.986,.132),r(3.986,.497),.062,0x53514b,6,.091,Mat.Plain,true)
    for(let j=0;j<4;j++){
      const u=.33+.049*j
      b.rod(r(3.986,u),r(3.986,u+.019),.098,joint,6)
    }
    b.rod(r(4.046,.172),r(4.045,.455,angle+.074),.013,metal,5)
    const row:Station=[3.474,0,.723,.723]
    for(let j=0;j<4;j++){
      const a=angle+.05*j
      b.rod(ring(f,row,a),ring(f,row,a+.05),.009,0x979994,4)
    }
  }
  b.rod(f.at(4.006,0),f.at(4.186,0),.153,joint,18,.14,Mat.Aluminium,true)
  loft(f,[[4.128,0,.202,.202],[4.215,0,.207,.207],[4.312,0,.171,.171],
    [4.38,0,.102,.102],[4.4,0,.034,.034]],red,24)
  cap(f,4.4,0,.034,red)
  for(const k of [-1,1]){
    b.rod(f.at(3.477,-.09,k*.677),f.at(2.804,-.087,k*.637),.069,joint,8,.028,Mat.Aluminium,true)
    for(let i=0;i<3;i++)b.rod(f.at(2.596+i*.127,.171,k*.63),f.at(2.566+i*.127,.025,k*.647),.014,ink,5)
  }
  b.rod(f.at(3.25,-.578,.252),f.at(2.678,-.794,.406),.084,0x494239,10,.094,Mat.Aluminium,true)
  b.rod(f.at(2.678,-.794,.406),f.at(2.671,-.797,.407),.075,0x25221e,10,.078,Mat.Plain,true)
}

function cockpit(f:Frame,glass:Batch){
  const b=f.b
  // Tandem seats and the hoops of the elongated canopy. The height of
  // each end tapers into its respective end of the aluminium fairing.
  const ribs=[
    [-.852,.449,.551,.243],[-.506,.451,.963,.359],[-.264,.455,1.021,.383],
    [.098,.463,1.031,.404],[.435,.47,1.026,.418],[.663,.47,1.042,.425],
    [1.109,.476,1.048,.421],[1.514,.485,1.043,.396],[1.707,.492,.969,.39],
    [1.996,.493,.605,.346]
  ]
  const hoop=(i:number,j:number)=>{
    const [s,base,h,w]=ribs[i],angle=Math.PI*j/10
    return f.at(s,base+(h-base)*(1-Math.pow(1-Math.sin(angle),1.87)),w*Math.cos(angle))
  }
  f.box(.551,.445,0,2.762,.055,.586,0x263335)
  for(const s of [-.282,.767]){
    f.box(s,.603,0,.135,.287,.473,0x343c39)
    f.box(s-.017,.776,0,.117,.139,.246,0x53493b)
    f.box(s+.734,.587,0,.119,.233,.584,0x253032)
    b.rod(f.at(s+.312,.473),f.at(s+.363,.677),.016,joint,5)
  }

  for(let i=0;i<ribs.length;i++)for(let j=0;j<10;j++){
    const a=hoop(i,j),d=hoop(i,j+1)
    b.rod(a,d,i===0||i===5||i===7||i===9?.026:.0165,pale,6)
    if(i===0) continue
    const p=hoop(i-1,j),q=hoop(i-1,j+1)
    glass.quad(p,q,d,a,0x91b5bc,Mat.Crystal)
    if(j===0||j===2||j===8)b.rod(p,a,j===0?.026:.011,metal,5)
    if(j===9)b.rod(q,d,.026,metal,5)
    if(j===0||j===9){
      const r=j===0?p:q,t=j===0?a:d
      b.quad(r,t,[t[0],t[1]-.161,t[2]],[r[0],r[1]-.161,r[2]],metal,Mat.Aluminium)
      b.rod([r[0],r[1]-.049,r[2]],[t[0],t[1]-.049,t[2]],.0155,joint,5)
    }
  }
  for(const i of [0,ribs.length-1])for(let j=0;j<10;j++)
    glass.triangle(f.at(ribs[i][0],ribs[i][1]),hoop(i,j),hoop(i,j+1),0xa5b5b4,Mat.Crystal)
}

type Chord=[number,number,number,number,number] // span, leading, trailing, height, thickness
const wing:Chord[]=[
  [0,2.635,.04,-.497,.221],[.64,2.64,.049,-.495,.218],
  [.9,2.665,.204,-.49,.207],[1.45,2.558,.27,-.481,.179],
  [3.56,2.131,.361,-.282,.137],[5.272,1.803,.431,-.11,.101],
  [6.04,1.654,.461,-.038,.078],[6.218,1.596,.47,-.022,.071],
  [6.32,1.448,.577,-.009,.058],[6.373,1.26,.759,.002,.035],
  [6.397,1.14,.941,.006,.019]
]
const elevator:Chord[]=[
  [0,-2.32,-3.92,.239,.091],[.468,-2.382,-3.932,.238,.086],
  [1.497,-2.829,-3.929,.224,.061],[1.77,-2.952,-3.824,.218,.048],
  [1.92,-3.036,-3.662,.211,.035],[1.978,-3.119,-3.45,.21,.02],
  [1.991,-3.194,-3.312,.21,.012]
]

// Section runs from the rounded leading edge back to a fine trailing edge.
// Through the centre panel the wing is nearly flat, then it rises ~5.7°.
function foil(f:Frame,side:number,rows:Chord[]){
  const large=rows===wing
  const b=f.b,edge=[0,.014,.043,.09,.17,.28,.39,.52,.65,.736,.84,.938,1]
  const point=([span,front,back,y,thick]:Chord,u:number,sign:number,lift=0)=>{
    const r=Math.sqrt(u)*(1-u)*2.598
    const h=thick*(sign*(.031+.969*r)+.163*Math.sin(Math.PI*u))+(large?.048*(.56-u):0)
    return f.at(front+(back-front)*u,y+h+lift,span*side)
  }
  for(const k of [1,-1]){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],d=rows[i]
      for(let j=1;j<edge.length;j++){
        const u=edge[j-1],v=edge[j]
        const c=large?(u>.73||i>7?0xc04824:amber):u>.52?0xc64b27:0xbd5428
        const l=point(a,u,k),r=point(d,u,k),q=point(d,v,k),p=point(a,v,k)
        const paint=tint(c,.95+.046*Math.sin(i*19+(u>.73?2:0)))
        if(k*side>0)b.quad(l,r,q,p,paint,Mat.Aluminium)
        else b.quad(p,q,r,l,paint,Mat.Aluminium)
        if(i===3||i===5||i===8)b.rod(l,p,large?.0055:.0035,0x823622,4)
        if(i===rows.length-1&&k===1)b.quad(r,q,point(d,v,-1),point(d,u,-1),c,Mat.Aluminium)
      }
      for(const u of large?[.736]:[.52])
        b.rod(point(a,u,k,.002*k),point(d,u,k,.002*k),large?.011:.006,0x552d21,5)
      if(k===1)for(const u of [0,1])
        b.quad(point(a,u,1),point(a,u,-1),point(d,u,-1),point(d,u,1),large?amber:0xc64b27,Mat.Aluminium)
    }
  }
  if(!large)return
  const tip=point(rows.at(-1)!,.391,1)
  b.rod(tip,[tip[0],tip[1],tip[2]-side*.053],.043,side===1?0x275346:0x9a2826,8,.025,Mat.Plain,true)
  // Flush wheel covers and shell joins on the underside.
  const p=(a:number,rad:number,lift=0)=>{
    const s=1.947+.323*rad*Math.cos(a),t=.928+.335*rad*Math.sin(a)
    return f.at(s,-.713-.039*(s-1.947)+lift,side*t)
  }
  for(let i=0;i<32;i++){
    const a=tau*i/32,d=tau*(i+1)/32
    b.triangle(p(0,0),p(a,1),p(d,1),0xa74d29,Mat.Aluminium)
    b.rod(p(a,1),p(d,1),.012,0x6a4537,4)
    b.quad(p(a,1),p(d,1),p(d,1,.086),p(a,1,.086),0xb84a26)
  }
  b.rod(f.at(1.947,-.674,side*.928),f.at(1.947,-.749,side*.928),.123,0x79675d,10,.127,Mat.Aluminium,true)
}

function tail(f:Frame){
  const b=f.b
  // Silver fin ahead of a two-tone, fabric-covered rudder.
  const levels=[
    [.111,-1.55,-3.696,-4.362,.078],[.23,-1.874,-3.705,-4.398,.076],
    [.426,-2.376,-3.724,-4.37,.075],[.606,-2.62,-3.735,-4.321,.074],
    [1.21,-3.122,-3.778,-4.163,.068],[1.587,-3.409,-3.809,-4.069,.057],
    [1.735,-3.535,-3.82,-3.996,.05],[1.801,-3.656,-3.827,-3.889,.033]
  ]
  const at=(i:number,col:number,k:number)=>{
    const [h,x,u,v,r]=levels[i]
    return f.at([x,u,u+.457*(v-u),v][col],h,k*r*[.35,1,.85,.46][col])
  }
  for(let i=1;i<levels.length;i++){
    for(let j=0;j<3;j++){
      const c=[metal,green,gold][j]
      for(const k of [-1,1]){
        const a=at(i-1,j,k),d=at(i,j,k),e=at(i,j+1,k),g=at(i-1,j+1,k)
        if(k===1)b.quad(g,a,d,e,c,Mat.Aluminium)
        else b.quad(a,g,e,d,c,Mat.Aluminium)
        if(j===1)b.rod(a,d,.009,ink,5)
      }
      if(i===levels.length-1)b.quad(at(i,j,-1),at(i,j,1),at(i,j+1,1),at(i,j+1,-1),c)
    }
    for(const j of [0,3])b.quad(at(i-1,j,-1),at(i,j,-1),at(i,j,1),at(i-1,j,1),j===0?metal:gold)
  }
  for(const k of [-1,1]){
    const g=new Frame(b,0,0,0,k,0)
    letters(g,'T-6D',-3.45*k,.988,.079,.363,.091,.005,ink)
    letters(g,'1378',-3.45*k,.848,.079,.376,.096,.005,ink)
  }
}

export const displayPitch=7.2*Math.PI/180
export const displayHeight=4.185
export function texan(b:Site,base:Frame){
  const start=b.positions.length,glassStart=b.glass.positions.length
  const f=new Frame(b,0,0,0,1,0)
  hull(f);radial(f);cockpit(f,b.glass)
  for(const k of [-1,1]){foil(f,k,wing);foil(f,k,elevator)}
  tail(f)
  const sin=Math.sin(displayPitch),cos=Math.cos(displayPitch)
  function pose(mesh:Batch,offset:number){
    const p=mesh.positions
    for(let i=offset;i<p.length;i+=3){
      const s=p[i],y=p[i+1]
      const v=base.at(s*cos-y*sin,displayHeight+s*sin+y*cos,-p[i+2])
      p[i]=v[0];p[i+1]=v[1];p[i+2]=v[2]
    }
  }
  pose(b,start)
  pose(b.glass,glassStart)
}
