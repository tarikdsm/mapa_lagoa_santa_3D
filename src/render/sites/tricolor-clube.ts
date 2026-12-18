import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { screen } from './football.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const plaster=0xeceade,iron=0x3c4240,rust=0x622f25,green=0x16483f,claret=0x732e3e
const ash=0xc7c6bb

/** North club building. The two-storey frontage has four openings below the
 * spectator windows. Its enclosed ground floor has no public route inside.
 * All circulation above it uses the actual open flight on the east. */
export function clubhouse(b:Site,f:Frame){
  const x=-12,t=43,h=22.39
  const g=relative(f,x,h,t)
  b.slab(g,0,0,0,21.5,6,4.28,plaster,Mat.Plaster)
  g.box(0,-3.084,-3.026,21.5,.606,.061,ash)
  for(let i=0;i<4;i++){
    const s=(i-1.5)*5.32
    g.box(s,-1.672,-3.034,3.44,.636,.111,iron)
    for(let j=0;j<4;j++){
      g.box(s+(.854*j-1.281),-1.662,-3.088,.813,.552,.021,0x344743,Mat.Glass)
    }
  }
  for(const s of [-9.81,1.67,9.71]){
    g.box(s,-2.36,-3.061,1.454,2.16,.14,ash)
    g.box(s,-2.39,-3.136,1.273,2.08,.03,green)
    for(let i=0;i<5;i++)g.box(s+i*.21-.42,-2.41,-3.162,.024,1.929,.039,iron)
    g.box(s-.41,-2.36,-3.207,.217,.051,.117,ash)
  }
  for(let j=0;j<2;j++){
    const s=-6.93+j*14.52
    g.box(s,-.598,-3.073,.397,.179,.16,iron)
    g.box(s,-.632,-3.178,.344,.132,.059,0xfff0d3,Mat.Lamp)
  }
  g.box(0,1.59,2.911,21.5,3.18,.178,plaster,Mat.Plaster)
  g.box(-10.658,1.591,0,.184,3.182,6,plaster,Mat.Plaster)
  g.box(10.658,1.591,-1.13,.184,3.182,3.74,plaster,Mat.Plaster)
  g.box(10.658,1.591,2.61,.184,3.182,.78,plaster,Mat.Plaster)
  g.box(10.658,2.773,1.48,.184,.831,1.482,plaster,Mat.Plaster)
  b.wall(g,0,2.912,21.5,.178)
  b.wall(g,0,-2.907,21.5,.186)
  for(const [s,a,d] of [[-10.659,-3,3],[10.659,-3,.74],[10.659,2.22,3]]){
    b.access.fence(g.at(s,0,a),g.at(s,0,d),.092)
  }
  // Low sill, masonry piers and sliding panes parked at the ends of the bays.
  g.box(0,.444,-2.907,21.5,.888,.186,plaster,Mat.Plaster)
  g.box(0,.901,-2.892,21.5,.042,.238,ash,Mat.Slab)
  g.box(0,2.932,-2.907,21.5,.624,.186,plaster,Mat.Plaster)
  for(const s of [-10.656,-4.993,4.96,10.657])g.box(s,1.751,-2.907,.186,1.737,.186,plaster,Mat.Plaster)
  for(const y of [.948,2.58])g.box(0,y,-2.885,21.24,.068,.075,iron)
  for(const s of [-9.68,-6,-3.99,3.99,5.98,9.68]){
    const p=(u:number,y:number)=>g.at(s+u,y,-2.902)
    b.glass.quad(p(-.889,1),p(.889,1),p(.889,2.57),p(-.889,2.57),0x95b3ba,Mat.Crystal)
    for(const k of [-1,1])g.box(s+.889*k,1.76,-2.902,.042,1.64,.052,iron)
  }
  g.box(0,3.282,0,21.709,.18,6.23,0xdbdcd3,Mat.Metal)
  g.box(0,3.362,-3,21.726,.543,.241,plaster,Mat.Plaster)
  for(const s of [-8.68,-4.36,0,4.36,8.68]){
    g.box(s,3.16,0,1.12,.071,.213,0xffebc9,Mat.Lamp)
    g.box(s,1.506,2.818,3.419,1.217,.036,green)
    for(const y of [1.034,1.982])g.box(s,y,2.786,3.42,.119,.035,claret)
  }
  letters(relative(g,0,0,0,2),'FLUMINENSE',0,1.512,-2.76,3.012,.368,.013,plaster)
  for(const s of [-7.66,0,7.66]){
    g.box(s,.414,2.218,4.991,.126,.473,0xa87b54,Mat.Wood)
    for(const k of [-1,1])g.box(s+2.1*k,.181,2.218,.136,.362,.388,iron)
    b.solid(g,s,2.218,4.99,.473)
  }
  // Landing, 19 equal risers, handrails and an open triangular steel stringer.
  const stair=relative(f,0,18.97,44.48)
  b.slab(stair,-.72,3.42,0,1.06,1.48,.164,ash,Mat.Slab)
  for(let j=0;j<19;j++){
    b.slab(stair,5.36-.3*j,.18*(j+1),0,.3,1.48,.146,0xa5a699,Mat.Slab)
    stair.box(5.492-.3*j,.18*(j+1)-.037,0,.041,.078,1.502,iron)
  }
  for(const k of [-1,1]){
    const t=.716*k
    const pt=(s:number,y:number)=>stair.at(s,y,t)
    b.rod(pt(5.55,-.095),pt(-.19,3.349),.102,iron,6)
    b.rod(pt(5.58,1.041),pt(-.19,4.503),.043,iron)
    b.rod(pt(-.19,4.503),pt(-1.24,4.503),.043,iron)
    for(let j=0;j<7;j++){
      const s=5.36-.9*j
      stair.upright(s,.18*(1+3*j),t,1.03,.032,iron)
    }
    b.access.fence(pt(5.58,0),pt(-1.25,0),.037)
  }
}

function table(b:Site,g:Frame,s:number,t:number){
  const yellow=0xf1c135
  const f=relative(g,s,0,t)
  f.upright(0,.706,0,.083,.695,yellow,14)
  f.upright(0,.063,0,.655,.093,0x6c6961)
  f.upright(0,.009,0,.062,.398,0x6c6961)
  b.post(f.at(0,0),.68)
  for(let i=0;i<4;i++){
    const a=relative(f,0,0,0,i+.037*i),d=1.044+.087*Math.sin(s+i*3.16)
    a.box(0,.443,d,.463,.072,.467,yellow)
    a.box(0,.852,d+.216,.463,.136,.044,yellow)
    for(const j of [-1,0,1])a.box(j*.211,.648,d+.208,.047,.392,.034,yellow)
    for(const j of [-1,1])for(const k of [-1,1]){
      a.box(k*.183,.208,d+.178*j,.047,.41,.053,yellow)
    }
    b.solid(a,0,d,.463,.467)
  }
}

function trusses(b:Site,g:Frame){
  const hw=6.66,eave=4.115,peak=5.484
  const height=(x:number)=>peak-(peak-eave)*Math.abs(x)/hw
  for(const k of [-1,1]){
    const a=g.at(0,peak,-9.33),d=g.at(k*hw,eave,-9.33)
    const c=g.at(k*hw,eave,9.33),e=g.at(0,peak,9.33)
    b.quad(a,d,c,e,0xe0e0d8,Mat.Metal,6.8,18.66)
    g.box(k*hw,eave-.072,0,.095,.22,18.72,plaster)
    for(let j=1;j<6;j++){
      const x=k*hw*j/6
      g.box(x,height(x)-.063,0,.071,.113,18.66,rust)
    }
  }
  g.box(0,peak,0,.187,.115,18.7,ash)
  for(let i=0;i<6;i++){
    const t=-8.61+i*3.444
    for(const k of [-1,1]){
      const p=(s:number,y:number)=>g.at(s*k,y,t)
      b.rod(p(0,peak-.147),p(hw,eave-.147),.083,rust,4)
      b.rod(p(0,3.83),p(hw,3.83),.078,rust,4)
      for(let j=0;j<4;j++){
        const u=j*hw/4
        if(k===1||j>0)b.rod(p(u,3.83),p(u,height(u)-.147),.043,rust,4)
        b.rod(p(u,height(u)-.147),p(u+hw/4,3.83),.043,rust,4)
      }
      g.box(k*6.047,1.977,t,.255,3.954,.32,plaster,Mat.Plaster)
      b.solid(g,k*6.047,t,.255,.32)
    }
    g.box(0,3.745,t,1.231,.097,.267,0xffedcf,Mat.Lamp)
  }
  for(const t of [-8.899,8.899]){
    b.triangle(g.at(-6.222,4.01,t),g.at(6.222,4.01,t),g.at(0,peak-.058,t),plaster,Mat.Plaster)
    g.box(0,3.816,t,12.454,.547,.181,plaster,Mat.Plaster)
    g.box(0,4.004,t,.481,.256,.196,iron)
  }
}

export function pavilion(b:Site,f:Frame){
  // Open hall behind the eastern goal, with a separate gate to the sand courts.
  const floor=19.846
  const g=relative(f,57.78,floor,-7)
  b.slab(f,56.986,floor,-7,13.972,18,1.45,0xc8ad8b,Mat.Paver)
  g.box(6.093,1.806,0,.208,3.612,18,plaster,Mat.Plaster)
  b.access.fence(g.at(6.093,0,-9),g.at(6.093,0,9),.104)
  g.box(3.163,1.806,8.906,6.064,3.612,.188,plaster,Mat.Plaster)
  b.wall(g,3.163,8.906,6.064,.188)
  g.box(5.939,2.303,0,.137,2.631,4.696,0x202521)
  g.box(5.842,2.303,0,.071,2.486,4.522,0x232f36,Mat.Glass)
  g.box(5.711,.291,0,.555,.57,4.7,green,Mat.Wood)
  b.solid(g,5.711,0,.555,4.7)
  for(const k of [-1,1]){
    g.box(5.895,1.205,5.901*k,.198,2.449,1.709,ash)
    g.box(5.763,1.147,5.901*k,.079,2.332,1.49,claret)
    g.box(5.662,1.108,5.901*k-.537,.139,.042,.221,ash)
  }
  for(const t of [5.29,.82,-3.93])table(b,g,1.904,t)
  for(const t of [5.47,-4.96])table(b,g,-2.041,t)
  trusses(b,g)
  // Corridor with a shallow crossfall and a short flight at the end.
  b.slab(f,57.36,floor,-17,14.72,2,1.52,ash,Mat.Paver)
  for(let j=0;j<6;j++){
    b.slab(f,55.8175,floor+(j+1)*(20.91-floor)/6,-18-(j+.5)*4.01/6,3.335,4.01/6,1.91,ash,Mat.Slab)
  }
  for(const s of [54.15,57.485]){
    const p=f.at(s,20.829,-18),q=f.at(s,21.94,-22.01)
    b.access.fence(p,q,.043)
    b.rod(p,q,.043,iron,6)
    for(const j of [0,3,5])f.upright(s,floor+.18*j,-18.16-.682*j,1.125,.032,iron)
  }
  for(const [s,u] of [[50,54.15],[57.485,71.67]]){
    b.slab(f,(s+u)*.5,20.901,-20.006,u-s,4.012,2.04,0xb8b1a4,Mat.Paver)
    b.access.fence(f.at(s,0,-18.036),f.at(u,0,-18.036),.042)
    f.box((s+u)*.5,21.046,-18.04,u-s,.391,.532,green)
    f.box((s+u)*.5,23.219,-19.64,u-s+.05,.123,4.958,0xb2b9b8,Mat.Metal)
    for(const x of [s+.14,u-.14]){
      f.box(x,22.036,-18.196,.151,2.365,.174,iron)
      b.post(f.at(x,0,-18.196),.117)
    }
  }
  b.slab(f,67.51,20.497,-17,5.57,2,1.6,ash,Mat.Paver)
  screen(b,f.at(63.871,floor,2),f.at(63.871,floor,-16),2.08,2.08)
  screen(b,f.at(63.871,floor,-16),f.at(70.295,20.497,-16),2.08,2.08)
  screen(b,f.at(70.295,20.497,-16),f.at(71.8,20.91,-22),2.08,2.08)
}
