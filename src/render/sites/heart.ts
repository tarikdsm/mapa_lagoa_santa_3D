import { random } from '../../world/geo.ts'
import { type Frame, Mat, tint, type V } from '../batch.ts'
import { relative } from './details.ts'
import { type Site, tau } from './site.ts'

/** A continuous metal ribbon wrapped around an open heart-shaped cage. */
function heart(b:Site,f:Frame){
  const rng=random(812)
  const paths=15,steps=86
  const point=(u:number,n:number)=>{
    const phi=u*tau
    const a=n*2.399963+.083*phi+(n%2?.91:-.69)*Math.sin(phi+.76*n)+Math.sin(phi*.5+n)*.318
    const k=Math.sin(phi),l=Math.cos(phi),e=Math.cos(a),h=Math.sin(a)
    const s=1.094*k*(.787-.15*l-.098*Math.cos(2*phi))
    const y=.941+.783*l-.177*Math.cos(2*phi)-.058*Math.cos(3*phi)+.279*Math.abs(k)
    const r=.44*Math.sqrt(Math.max(.015,y))*Math.abs(k)*(.95+.05*Math.sin(7*phi+n))
    return f.at(s*(.806+.219*e),.057+Math.max(0,y-.027),h*r)
  }
  // Two nested loops meet at the notch and converge at the mounting foot.
  for(let n=0;n<paths;n++){
    const c=tint(0xc62f36,.7+.46*rng())
    let last=point(0,n)
    for(let i=1;i<=steps;i++){
      const p=point(i/steps,n)
      b.rod(last,p,.025,c,4,.024,Mat.Enamel)
      last=p
    }
  }
  // Cross-laced hoops attach to opposite sides at different heights.
  const local=(p:V)=>[(p[0]-f.x)*f.dx+(p[2]-f.z)*f.dz,p[1]-f.y,
                       (p[0]-f.x)*f.dz-(p[2]-f.z)*f.dx]
  for(let j=0;j<40;j++){
    const v=.116+.334*(j+.5)/40,w=.12+.325*((13*j+1)%40)/40
    const a=local(point(v,j)),e=local(point(-w,j))
    const shade=tint(0xc43235,.731+rng()*.492)
    let last:V|undefined
    for(let i=0;i<=32;i++){
      const angle=i*tau/32,t=.5+.5*Math.cos(angle),d=Math.sin(angle)
      const s=a[0]*t+e[0]*(1-t)
      const y=a[1]*t+e[1]*(1-t)+.078*Math.sin(3*angle+j)-.283*d*d*Math.pow(Math.max(0,1-1.4*Math.abs(s)),2)
      const z=(a[2]*t+e[2]*(1-t))*.48+.516*d*Math.min(1,y)
      const p=f.at(s,Math.max(.104,y),z)
      if(last)b.rod(last,p,.0235,shade,4,.0235,Mat.Enamel)
      last=p
    }
  }
  f.box(0,.092,0,.446,.182,.402,0x982326)
  b.wall(f,0,0,1.71,.89)
}

type Stroke=number[][]
/** Cubic curves specified in a local drawing plane. Variable width, front
 * and back caps, and a solid edge. A rounded section catches the sunlight. */
function ribbon(b:Site,f:Frame,stroke:Stroke,z:number,depth:number,c:number){
  const pts:number[][]=[stroke[0]]
  for(let i=1;i<stroke.length;i++){
    const [x,y,r]=pts.at(-1)!
    const [u,v,s,t,q,e,w]=stroke[i]
    for(let j=1;j<=12;j++){
      const k=j/12,a=1-k
      const point=(x:number,u:number,s:number,q:number)=>a*a*a*x+3*a*a*k*u+3*a*k*k*s+k*k*k*q
      pts.push([point(x,u,s,q),point(y,v,t,e),r+(w-r)*k])
    }
  }
  let last:V[]=[]
  for(let i=0;i<pts.length;i++){
    const [x,y,r]=pts[i]
    const next=pts[Math.min(i+1,pts.length-1)],prev=pts[Math.max(i-1,0)]
    const a=Math.atan2(next[1]-prev[1],next[0]-prev[0]),d=Math.cos(a),e=Math.sin(a)
    const at=(w:number,t:number)=>f.at(5.81-.0158*(x-e*w*r),.041+.0158*(166-y-d*w*r),z+t)
    const p=[at(1,0),at(1,depth-.016),at(.79,depth),at(-.79,depth),at(-1,depth-.016),at(-1,0)]
    if(i===0||i===pts.length-1)b.quad(p[0],p[1],p[4],p[5],c)
    if(last.length)for(let j=0;j<6;j++){
      const k=(j+1)%6
      b.quad(last[j],p[j],p[k],last[k],tint(c,j===2||j===5?1:.87),Mat.Enamel)
    }
    last=p
  }
}
export function waterfrontSign(b:Site,f:Frame) {
  // White lower-case script over three blue waves. Independent of any font.
  heart(b,relative(f,4.493,0,0))
  const white=0xfffcf2,blue=0x1376ca
  const pen=(p:Stroke)=>ribbon(b,f,p,.102,.087,white)
  ribbon(b,f,[[148,160,1],[177,161,209,114,251,113,9],[283,111,299,158,334,158,8],
    [361,158,385,109,434,109,9],[477,109,505,158,534,158,9],[572,158,588,116,632,116,9],
    [673,116,689,178,723,154,2]],-.089,.18,blue)
  // L, including the loop on the baseline.
  pen([[246,46,2],[243,14,222,52,205,94,5.8],[189,138,170,92,190,95,4.5],
    [202,98,210,126,242,107,4.5]])
  const a=(x:number,y:number,tail=0)=>{
    pen([[x+19,y-4,2.6],[x+12,y-12,x-12,y+23,x+1,y+21,5.1],
      [x+9,y+24,x+15,y+7,x+19,y,5.3],[x+10,y+26,x+32,y+29,x+43+tail,y+14,3.2]])
  }
  a(237,90)
  pen([[312,91,3.8],[306,74,278,116,297,112,5.8],[304,112,307,104,313,90,5.5],
    [309,124,282,159,257,158,4.1],[241,155,287,133,328,110,3.5]])
  pen([[347,91,3.7],[334,80,314,112,333,114,5.2],[349,117,357,77,341,95,4],
    [342,99,355,97,362,93,3.1]])
  a(359,91,4)
  // S with a tall upper flourish.
  pen([[421,105,2.6],[437,136,469,103,454,83,5.8],[442,67,443,43,476,41,5.7],
    [496,40,494,52,479,57,2.3]])
  a(464,91,1)
  pen([[506,105,3],[527,87,537,81,528,115,5.5],[554,90,549,92,556,111,5.1],
    [562,127,573,115,579,108,3.1]])
  pen([[603,76,4.6],[592,85,580,107,580,114,5.6],[581,126,603,113,611,106,3.5]])
  pen([[584,83,2.8],[593,78,630,74,640,80,2.1]])
  a(613,96,0)
  pen([[653,113,3.4],[665,118,672,104,675,93,1.1]])
  for(const x of [245,432,630])f.box(5.81-x*.0158,.397,-.071,.043,.796,.051,0x55545a)
  b.wall(f,-1.076,0,8.974,.291)
}
