import { random } from '../../world/geo.ts'
import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { oval } from './garden.ts'
import { tau, type Site } from './site.ts'

const edge=0x629591,ivory=0xe8d2b2,umber=0x8f684a,wood=0x875333

export function panel(f:Frame,id:number,x:number,y:number,t:number,width=.794) {
  const h=1.49*width
  f.box(x,y,t,width+.073,h+.073,.039,0x705341,Mat.Wood)
  f.box(x,y,t+.019,width+.025,h+.025,.011,0xbca681)
  f.panel(x,y,t+.027,width,h,0xffffff,Mat.Exhibit,.246,.3705,(id%4+.008)*.25,.25+(1-Math.floor(id/4)+.006)*.375)
}

/** Curved teaching models, dimensioned to the cases. No photogrammetric claim. */
function vessel(f:Frame,r:number,h:number,c:number) {
  const loop=[[.07,.02],[.532,0],[.697,.058],[.899,.252],[1,.477],[.97,.654],[.842,.761],[.592,.89],
    [.584,.964],[.657,.995],[.65,1],[.527,1],[.503,.935],[.505,.894],[.697,.727],[.861,.52],[.713,.213],[.01,.177]]
  const n=21,first=f.b.count
  for(const [j,[x,y]] of loop.entries())for(let i=0;i<n;i++){
    const a=tau*i/n
    const rad=r*x*(1+.014*Math.sin(a*3)+.018*Math.cos(a*7))
    const col=j>=13?tint(c,.64):tint(c,.899+.105*Math.sin(j+1))
    f.b.point(...f.at(rad*Math.cos(a),y*h,rad*Math.sin(a)),col,Mat.Plain,i*.1,j*.123)
    if(j){
      const s=first+(j-1)*n+i,d=first+(j-1)*n+(i+1)%n
      f.b.indices.push(s,d,d+n,s,d+n,s+n)
    }
  }
  if(r>.089)for(let i=0;i<n;i++){
    const p=(j:number)=>f.at(Math.cos(tau*j/n)*r*.946,h*.291,Math.sin(tau*j/n)*r*.946)
    f.b.rod(p(i),p(i+1),.003,0xb48b60,4)
  }
}

function tusk(f:Frame){
  const knot=(i:number)=>{
    const u=i/19
    return {p:f.at(.289*(u-.5),.041+.267*(u-.5)**2,.013*Math.sin(4*u)),
      r:.031*Math.min(1,.16+u*7)*(1.083-.71*u)*Math.sqrt(1.01-u)}
  }
  for(let i=0;i<19;i++){
    const a=knot(i),d=knot(i+1)
    f.b.rod(a.p,d.p,a.r,0xd3a168,14,d.r,Mat.Plain,true)
  }
  for(const x of [-.066,.071])f.upright(x,0,0,.049,.004,0x714630)
}

// Small, deliberately interpretive cast without a mandible. Recessed orbital
// and nasal cavities are shaped into horizontal sections of the front face.
function cast(f:Frame) {
  const h=.265,b=f.b
  const points=[
    [0,.12,.13,.193],[.092,.196,.112,.19],[.168,.213,.151,.143],
    [.264,.309,.237,.058],[.321,.371,.29,-.018],[.42,.364,.369,-.073],
    [.56,.387,.444,-.074],[.701,.374,.464,-.091],[.838,.317,.39,-.112],
    [.943,.227,.299,-.104],[.998,.063,.093,-.13]
  ]
  const n=94,m=58,start=b.count
  const mix=(s:number,i:number)=>{
    let j=1
    while(j<points.length-1&&points[j][0]<s)j++
    const p=points[j-1],q=points[j]
    return p[i]+(s-p[0])*(q[i]-p[i])/(q[0]-p[0])
  }
  const rand=random(782)
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    const y=j*.998/m,a=tau*i/n,w=mix(y,1),d=mix(y,2),t=mix(y,3)
    const x=w*Math.sin(a),z=t+d*Math.cos(a)
    const orbit=Math.hypot((Math.abs(x)-.169)/.108,(y-.443)/.112)
    const nasal=Math.hypot(x/(.071-(y-.274)*.174),(y-.266)/.119)
    const pit=Math.cos(a)>.31?Math.min(orbit,nasal):3
    const recess=1/(1+Math.exp(17*(pit-.974)))
    const bone=.031*Math.exp(-Math.pow((pit-1.215)*6,2))
    const relief=.043*Math.exp(-(x*x*194+(y-.443)**2*35))
    const front=z-.136*recess+bone+relief+.008*(rand()-.5)
    const col=pit<.91?0x382b21:pit<1.044?umber:0xd5b48a
    const k=b.point(...f.at(h*x,h*y+.025,h*front),tint(col,.879+.163*rand()),Mat.Plain,x,y)
    if(j){
      const q=start+j*n+(i+1)%n
      b.indices.push(k-n,k,q,q,q-n,k-n)
    }
  }
  oval(b,f.at(0,.288,-.034),.019,.004,.027,0xc4a781,Mat.Plain,11,5)
  f.upright(0,0,-.042,.173,.016,0x574633)
  for(let i=-5;i<=5;i++){
    if(i===3||i===-4)continue
    oval(b,f.at(.009*i,.023+.002*Math.cos(i),.077-.00178*i*i),.0056,.012,.0072,ivory,Mat.Plain,8,5)
  }
}

function lithics(f:Frame,id:number){
  const rand=random(id*425+4)
  for(let j=0;j<2;j++)for(let i=0;i<5;i++){
    const u=(i-2)*.217,v=(j-.5)*.258
    const scale=.054+rand()*.033
    const col=[0x686259,0x978575,0xbe8861,0x635448,0x95815e][(i+2*j+id)%5]
    oval(f.b,f.at(u,.025,v),scale,.035,scale*.689,col,Mat.Plain,6,4,.451,j+68*i+id)
    f.box(u,.003,v+.089,.076,.004,.033,ivory)
  }
}

export function showcase(b:Site,f:Frame,id:number,w=1.506,d=.788){
  const top=.892,cap=1.336
  for(let i=0;i<4;i++){
    const u=[1,1,-1,-1],v=[-1,1,1,-1]
    const p=(j:number,y:number,k:number)=>f.at(u[j%4]*w*.5*k,y,v[j%4]*d*.5*k)
    const a=p(i,top,1),q=p(i+1,top,1),c=p(i+1,cap,1),e=p(i,cap,1)
    b.quad(p(i,0,.86),p(i+1,0,.86),q,a,wood,Mat.Wood,i%2?w:d,top)
    b.glass.quad(a,q,c,e,0xc0dee1,Mat.Crystal)
    b.rod(c,e,.004,edge,4);b.rod(a,e,.005,edge,4)
    b.rod(a,q,.012,0x643b26,4)
    if(i===0)b.glass.quad(e,c,p(2,cap,1),p(3,cap,1),0xd6e9eb,Mat.Crystal)
  }
  f.box(0,.078,0,w*.896,.153,d*.896,0x3d2a22,Mat.Wood)
  f.box(0,top-.009,0,w,.026,d,0x412c24)
  f.box(0,top-.112,d*.491,w*.315,.08,.023,0x986733)
  b.wall(f,0,0,w-d*.823,d*.946)
  const g=relative(f,0,top+.005,0)
  if(id===0||id===2||id===6)lithics(g,id)
  if(id===1){
    for(const [x,t,r,h,c] of [[-.487,.021,.121,.178,0x70412b],[-.17,-.116,.124,.22,0x9e6142],[.198,.046,.152,.249,0xd09854],[.514,-.095,.13,.086,0xae7557]]){
      vessel(relative(g,x,0,t),r,h,c)
      g.box(x,.006,.251,.145,.008,.079,0xeee1cf)
    }
  }
  if(id===3){
    const h=relative(g,0,.05,0)
    g.box(0,.021,0,.391,.053,.307,0x292726)
    cast(h)
    g.box(0,.007,.251,.212,.009,.092,ivory)
  }
  if(id===4){
    for(const k of [-1,1])tusk(relative(g,.238*k,0,.124*k))
    g.box(.351,.006,.218,.163,.008,.063,pearlLabel)
  }
  if(id===5){
    for(let i=0;i<5;i++){
      const x=(i-2)*.222
      vessel(relative(g,x,0,0),.077+.01*Math.cos(i),.08+i*.043,0x905835)
      g.box(x,.006,.184,.097,.008,.064,ivory)
    }
  }
}
const pearlLabel=0xece4ce
