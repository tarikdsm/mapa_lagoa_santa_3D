import { Frame, Mat, type V } from '../batch.ts'
import { along, lengths, random } from '../../world/geo.ts'
import { pavingLifts } from '../../world/data.ts'
import type { Site } from './site.ts'
import uphill from '../../world/topo-plan.json' with {type:'json'}

const rubber=0x252425,metal=0xb7bab7,black=0x162125,paint=0xc03722,orange=0xf78537
const tau=Math.PI*2

/** A parked hardtail is set dressing for the cycling route. Use wheelbase
 * and two terrain contacts to orient the frame. The top leans on the trunk. */
function bicycle(b:Site){
  const dx=.72,dz=Math.sqrt(1-dx*dx)
  const f=new Frame(b,4275.5+.664*dz,0,-171.5-.664*dx,dx,dz)
  const ground=(s:number)=>{
    const [x,,z]=f.at(s,0)
    return b.w.terrain.y(x,z)
  }
  const back=-.433,front=.703,tyre=.363
  const tilt=Math.atan2(ground(front)-ground(back),front-back)
  const a=Math.cos(tilt),d=Math.sin(tilt)
  const base=ground(back)-back*d-.004
  const lean=.276,cs=Math.cos(lean),sn=Math.sin(lean)
  const at=([s,h,t]:V):V=>{
    const y=h*cs+t*sn
    return f.at(s*a-y*d,base+s*d+y*a,t*cs-h*sn)
  }
  const rod=(p:V,q:V,r:number,c:number=black,n=7,r2=r)=>b.rod(at(p),at(q),r,c,n,r2,Mat.Plain,true)
  const wheel=(s:number)=>{
    const p=(i:number,r:number,t=0):V=>[s+r*Math.cos(i*tau),tyre+r*Math.sin(i*tau),t]
    for(let i=0;i<40;i++){
      const u=i/40,v=(i+1)/40
      rod(p(u,.332),p(v,.332),.028,rubber,8)
      rod(p(u,.301),p(v,.301),.011,black,5)
      for(const k of [-1,1]){
        rod(p(u,.319,.026*k),p(v,.319,.026*k),.0039,0xa78053,4)
        rod(p(u,.356,.014*k),p(u+.007,.356,.005*k),.007,0x393430,4)
        if(i===9||i===10||i===31)rod(p(u,.3,.01*k),p(v,.3,.01*k),.0059,orange,4)
      }
    }
    for(let j=0;j<28;j++){
      const side=j%2?1:-1
      rod(p(j/28,.026,.044*side),p((j+side*2)/28,.296,0),.00125,0x596467,4)
    }
    rod(p(0,0,-.072),p(0,0,.072),.021,black,10)
    rod(p(0,0,-.055),p(0,0,-.047),.084,metal,18)
    for(let i=0;i<8;i++)rod(p(i/8,.055,-.059),p(i/8,.055,-.043),.018,black,5)
  }
  wheel(back);wheel(front)
  const bottom:V=[0,.32,0],seat:V=[-.147,.741,0],head:V=[.49,.803,0],steerer:V=[.445,.932,0]
  rod(bottom,seat,.021,paint,9)
  rod(bottom,head,.033,paint,9,.028)
  rod([.203,.52,0],[.345,.66,0],.032,orange,9,.031)
  rod(seat,[.459,.89,0],.018,paint,8,.026)
  rod(head,steerer,.031,black,10)
  rod(seat,[-.225,.956,0],.014,black)
  rod([-.3,.96,0],[-.182,.96,0],.047,rubber,9,.035)
  rod([-.192,.96,0],[-.074,.954,0],.032,rubber,8,.013)
  for(const k of [-1,1]){
    const axle:V=[back,tyre,.068*k]
    rod(axle,[0,.32,.035*k],.014,paint,6,.018)
    rod(axle,seat,.012,black)
    rod([front,tyre,.074*k],[.564,.656,.074*k],.022,black,8)
    rod([.606,.567,.074*k],[.58,.625,.074*k],.0225,orange)
    rod([.564,.656,.074*k],[.501,.787,.074*k],.015,metal)
    rod([.501,.787,.074*k],head,.022,black)
    rod([.515,.967,0],[.506,.996,.25*k],.014,black)
    rod([.506,.996,.25*k],[.488,1,.377*k],.018,0x474546)
    rod([.51,.99,.224*k],[.553,.967,.302*k],.006,metal,4)
    rod([.51,.99,.22*k],[.648,.813,.108*k],.003,black,4)
    rod([.648,.813,.108*k],[.49,.81,.027*k],.003,black,4)
    const pedal:V=[.143*k,.32-.083*k,.087*k]
    rod([0,.32,.074*k],pedal,.011,black)
    rod(pedal,[pedal[0],pedal[1],.18*k],.017,rubber,5)
  }
  rod(steerer,[.515,.967,0],.017)
  rod([-.049,.492,0],[-.108,.657,0],.034,0xe7dec0,10)
  rod([-.108,.657,0],[-.116,.68,0],.026,0xa52818,8)
  for(const [s,r] of [[0,.083],[back,.066]]){
    const h=s===0?.32:tyre
    rod([s,h,.05],[s,h,.066],r,0x454340,19)
    rod([s,h,.066],[s,h,.069],r*.69,metal,12)
    rod([s,h,.069],[s,h,.074],r*.28,black,8)
  }
  for(const k of [-1,1])rod([back,tyre+.066*k,.064],[0,.32+.083*k,.064],.0043,0x383735,5)
  b.access.fence(f.at(-.78,0,-.073),f.at(1.052,0,-.073),.146)
  b.access.fence(f.at(.48,0,-.61),f.at(.48,0,.107),.047)
}

/** Loose gravel at the sides of the approach. Low, irregular pieces use
 * the height of their own terrain triangles and leave the walking line free. */
function gravel(b:Site){
  const rng=random(94501),height=pavingLifts[2]
  const path=uphill.flat(),d=lengths(path)
  const ridge=b.w.roads.find(r=>r.id===1049389656)!
  for(const [axis,dist,half] of [[path,d,.91],[ridge.xy,ridge.distance,1.85]] as const){
    const length=dist.at(-1)!
    for(let i=0;i<length*2.46;i++){
      const s=rng()*length
      const p=along(axis,dist,s)
      const offset=(i%2?1:-1)*half*(.43+.43*rng())
      const x=p.x-p.dz*offset,z=p.z+p.dx*offset
      const y=b.w.terrain.y(x,z)+height
      const r=.012+.052*rng()**2
      const color=[0xce9e72,0x955e42,0x856250,0xb78c68,0x965a38][i%5]
      const top:V=[x,y+r*(.32+rng()*.54),z]
      const h=6.28*rng(),start=b.count
      b.point(...top,color,Mat.Gravel)
      for(let j=0;j<5;j++){
        const u=h+j*1.256637
        b.point(x+r*Math.cos(u),y-.47*r,z+r*Math.sin(u)*.78,color,Mat.Gravel)
      }
      for(let j=0;j<5;j++)b.indices.push(start,start+1+(j+1)%5,start+1+j)
    }
  }
}

export function topo(b:Site){
  bicycle(b)
  gravel(b)
}
