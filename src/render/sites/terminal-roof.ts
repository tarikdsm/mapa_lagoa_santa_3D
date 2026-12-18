import { triangles } from '../../world/shell.ts'
import { Frame, Mat } from '../batch.ts'
import type { Site } from './site.ts'
import type { Pair } from './masonry.ts'

const steel=0x303939, sheet=0xd6d4c9
// The two wings are continuous above the hall. Coordinates follow the six
// eaves, with an offset at the inside corner instead of a rectangular box.
const outline:Pair[]=[[-8.62,21.78],[9.08,32.16],[29.79,19.86],[12.88,9.94],[13.1,-29.66],[-8.48,-17.37]]
const height=(s:number)=>5.66-.019*s

function roof(b:Site,f:Frame){
  const at=(i:number,h:number)=>f.at(outline[i][0],height(outline[i][0])+h,outline[i][1])
  for(const [i,j,k] of triangles(outline.flat())){
    const uv=[i,j,k].flatMap(n=>[outline[n][0],outline[n][1]])
    b.triangle(at(i,.093),at(j,.093),at(k,.093),sheet,Mat.Metal,uv)
    b.triangle(at(k,0),at(j,0),at(i,0),0xccbeab,Mat.Metal,[...outline[k],...outline[j],...outline[i]])
  }
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const a=at(j,.148),d=at(i,.148)
    const length=Math.hypot(a[0]-d[0],a[2]-d[2])
    b.quad(at(j,-.425),at(i,-.425),d,a,0xdddede,Mat.Blind,length,.575)
    b.rod(a,d,.034,0xbebcb2,5)
    b.rod(at(j,-.42),at(i,-.42),.032,0xbab6ad,5)
  }
  // Clip longitudinal purlins against the non-convex outline.
  for(let s=-8.1;s<29.55;s+=1.624){
    const hits:number[]=[]
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const [x,z]=outline[j],[u,v]=outline[i]
      if((x<s)!==(u<s))hits.push(z+(v-z)*(s-x)/(u-x))
    }
    hits.sort((a,b)=>a-b)
    for(let k=0;k<hits.length-1;k+=2){
      const low=hits[k]+.02,high=hits[k+1]-.02
      f.box(s,height(s)-.054,(low+high)*.5,.079,.122,high-low,steel)
    }
  }
}

function truss(b:Site,f:Frame,[x,z]:Pair,[u,v]:Pair){
  const n=Math.ceil(Math.hypot(u-x,v-z)/.804)
  const point=(i:number,h:number)=>{
    const s=x+(u-x)*i/n
    return f.at(s,height(s)+h,z+(v-z)*i/n)
  }
  for(const h of [-.168,-.822])b.rod(point(0,h),point(n,h),.074,steel,4,.074,0,true)
  for(let j=0;j<=n;j++){
    b.rod(point(j,-.162),point(j,-.822),.043,steel,4)
    if(j)b.rod(point(j-1,j%2?-.822:-.163),point(j,j%2?-.163:-.822),.039,steel,4)
  }
}

export function concourseRoof(b:Site,f:Frame){
  roof(b,f)
  const pillars:Pair[]=[[-5.12,-15.04],[-5.12,-4.65],[-5.12,5.84],[-5.12,16.52],
    [.29,24.9],[9,29.87],[24.06,21.15],[15.87,16.35],[11.24,9.48],
    [9.985,-.68],[9.985,-11.94],[9.985,-22.25]]
  for(const [s,t] of pillars){
    const h=height(s)-.128
    f.box(s,h*.5,t,.289,h,.299,steel)
    f.box(s,.17,t,.383,.34,.411,0x535751,Mat.Plaster)
    f.box(s,h-.712,t,.392,.203,.415,steel)
    b.post(f.at(s,0,t),.19)
  }
  for(const [a,d] of [[0,1],[1,2],[2,3],[3,4],[4,5],[6,7],[7,8],[8,9],[9,10],[10,11]])
    truss(b,f,pillars[a],pillars[d])
  for(const [a,d] of [
    [[-8.31,-16.62],[12.98,-24.25]],[[-8.35,-5.43],[12.88,-13.36]],
    [[-8.52,7.27],[12.85,-2]], [[-8.53,18.16],[12.79,8.86]],
    [[-2.33,25.21],[19.03,13.75]],[[6.56,30.57],[27.57,18.58]],
    [[-8.42,12.61],[16.54,26.96]], [[-2.71,8.62],[21.54,22.63]]
  ] as [Pair,Pair][])truss(b,f,a,d)
  // Suspended lights are independent of the roofs of the five kiosks.
  for(const [s,t] of [[-3.8,-13.1],[-3.8,-3.31],[-3.8,5.91],[2.55,-19.31],[2.55,-10.54],
    [2.55,-2.85],[2.55,6.78],[2.55,15.42],[8.74,-18.18],[8.74,-7],[8.74,4.2],
    [8.74,13.51],[6.47,19.87],[12.18,19.89],[16.91,21.7],[19.04,24.82]]){
    const h=height(s)-1.061
    f.box(s,h,t,.295,.093,1.546,steel)
    for(const d of [-.58,.58])f.upright(s,h,t+d,.981,.011,steel,4)
    for(const d of [-.073,.073])f.box(s+d,h-.064,t,.077,.066,1.437,0xfffaea,Mat.Lamp)
  }
}
