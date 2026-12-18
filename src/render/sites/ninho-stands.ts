import { Frame, Mat, type V } from '../batch.ts'
import { relative } from './details.ts'
import type { Site } from './site.ts'
import { railStair } from './tower.ts'

const iron=0xbdbeba,pale=0xa8a9a8,grey=0x71777c,red=0xac393c
export const rise=1.548

export function guard(b:Site,a:V,d:V,h=.965){
  const n=Math.ceil(Math.hypot(a[0]-d[0],a[2]-d[2])/1.574)
  const q=(t:number,y:number):V=>[a[0]+(d[0]-a[0])*t,a[1]+(d[1]-a[1])*t+y,a[2]+(d[2]-a[2])*t]
  for(let i=0;i<=n;i++)b.rod(q(i/n,-.032),q(i/n,h),.032,iron)
  for(const ht of [.152,h*.56,h])b.rod(q(0,ht),q(1,ht),.032,iron)
  b.access.fence(a,d,.033)
}

function stands(b:Site,f:Frame,a:number,d:number,start:number,end:number,height:number,support:number){
  const steps=8,seat=(x:number,y:number,aisle:boolean)=>{
    const run=(end-start)/steps
    for(let i=0;i<steps;i+=aisle?1:2){
      const n=i+(aisle?1:2),h=height*n/steps,l=start+i*run,r=start+n*run
      b.slab(f,(x+y)/2,h,(l+r)/2,y-x,r-l,h+support,aisle?pale:grey,Mat.Plaster)
      f.box((x+y)/2,h-.023,l-.006,y-x,.044,.018,aisle?0xf0e9d3:0x858b91)
      if(!aisle){
        const spans=Math.ceil((y-x)/4)
        for(let j=1;j<spans;j++){
          const s=x+j*(y-x)/spans
          f.box(s,h+.004,(l+r)/2,.012,.009,r-l,0x515458)
        }
      }
    }
  }
  seat(a,a+1.473,true);seat(a+1.473,d-1.473,false);seat(d-1.473,d,true)
  for(const s of [a+.035,a+1.473,d-1.473,d-.035])guard(b,f.at(s,0,start),f.at(s,height,end))
}

export function terraces(b:Site,f:Frame){
  // Sight lines onto both disciplines, including straight flights at both ends.
  stands(b,f,6.96,24.868,.681,4.148,rise,.022)
  const upper=relative(f,0,rise,0)
  stands(b,upper,-24.16,23.953,22.678,26.347,1.44,2.984)
  guard(b,upper.at(-24.16,1.44,26.292),upper.at(23.953,1.44,26.292))
  b.access.fence(upper.at(-24.16,0,25.853),upper.at(23.953,0,25.853),.035)
  // The side stairs border the open central flight. Seat fronts are separated
  // by the real riser height, so a walker can continue along each individual row.
  for(const x of [-2.09,1.556,5.159])railStair(b,relative(f,x,0,1.556),3.644,9,rise,2.592,pale,true,Mat.Slab)
  f.box(1.514,-.858,3.118,10.965,1.708,2.114,grey)
  // Inclined link on the west side. Return around the landing to enter
  // the upper deck clear of the corner bank.
  const a=-16.209,d=-4.06
  b.slab(f,-17.293,.016,1.908,2.177,4.48,2.013,pale,Mat.Slab)
  b.slab(f,-15.571,.017,-.815,5.621,2.499,2.063,pale,Mat.Slab)
  b.slab(f,(a+d)/2,.013,1.122,d-a,1.383,2.013,pale,Mat.Slab)
  b.deck(f.at(a,0,1.813),f.at(d,rise,1.813),f.at(d,rise,4.148),f.at(a,0,4.148),grey,Mat.Slab)
  const left=f.at(a,0,1.813),right=f.at(d,rise,1.813)
  b.quad(left,right,f.at(d,-2.7,1.813),f.at(a,-2.7,1.813),pale,Mat.Plaster,12,3)
  guard(b,left,right)
  b.quad(f.at(d,rise,1.813),f.at(d,rise,4.148),f.at(d,-1,4.148),f.at(d,-1,1.813),grey)
  b.access.fence(f.at(d,0,1.813),f.at(d,0,4.115),.025)
  guard(b,upper.at(24.889,0,4.182),upper.at(29.087,0,4.182))
  guard(b,upper.at(-30.896,1.24,4.185),upper.at(-28.11,1.24,4.185))
  // Two red noses on the long stand, visible from across the street course.
  for(const s of [-8.36,8.303])for(let i=0;i<3;i++)upper.box(s,.34+i*.36,22.667+i*.918,.896,.084,.042,red)
}
