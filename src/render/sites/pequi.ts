import { random } from '../../world/geo.ts'
import { Frame, Mat, tint, type V } from '../batch.ts'
import { foliageCluster, oval } from './garden.ts'
import { type Site, tau } from './site.ts'

/** Low fork, twisted limbs and broad leaflets. Geometry, including the fine
 * silhouettes, is present in the glTF model as well as the browser. */
export function pequizeiro(b:Site,f:Frame) {
  const rng=random(98912),c=0x61432c
  const limb=(a:V,e:V,r:number,t:number)=>{
    b.rod(a,e,r,tint(c,.92+rng()*.19),r>.15?10:6,t,Mat.Bark)
    if(t>.12)oval(b,e,t*1.09,t*1.03,t*1.09,c,Mat.Bark,9,5,.22)
  }
  const at=(d:number,y:number,angle:number)=>f.at(d*Math.cos(angle),y,d*Math.sin(angle))
  for(let i=0;i<8;i++)limb(at(0,.29,i),at(.78+rng(),-.19,i*.785),.233,.071)
  const trunk=f.at(-.134,1.27,.09)
  limb(f.at(0,-.21,0),trunk,.486,.355)
  b.post(f.at(0,0),.53)
  const crown=(p:V,w:number,k:number)=>{
    const color=tint(0x537635,.715+.59*rng())
    foliageCluster(b,p,w*.871,w*.61,k,0xddd4aa,1)
    // Group three blades at the end of each twig.
    for(let n=0;n<43;n++){
      const a=n*2.39996,v=rng()*1.92-.96
      const radius=w*Math.sqrt(1-v*v)
      const x=p[0]+Math.cos(a)*radius*.78,y=p[1]+w*.59*v,z=p[2]+Math.sin(a)*radius*.711
      b.rod(p,[x,y,z],.016,0x665338,3,.006)
      const tilt=rng()*.276-.185
      for(const j of [-1,0,1]){
        const angle=a+j*.92,dx=Math.cos(angle),dz=Math.sin(angle)
        const len=.16+.13*rng(),m=.05+rng()*.05
        const t=(u:number,g:number,h:number):V=>[x+dx*len*u+dz*m*g,y+tilt*u+h,z+dz*len*u-dx*m*g]
        const color0=tint(color,.789+rng()*.58)
        b.quad(t(0,0,0),t(.56,1,.014),t(1,0,.033),t(.51,-1,.005),color0)
      }
    }
  }
  for(let i=0;i<9;i++){
    const a=i*2.39996,r=(i<7?4.46:1.38)+rng()*.84
    // The broad lower limbs clear Warming's monument on the entrance side.
    const clearance=.16+.529*Math.max(0,Math.sin(a))
    const h=i<7?3.18+rng()*1.13+clearance:5.71+rng()*.54
    const elbow=at(r*.296,1.9+rng()*.65,a+.19)
    limb(trunk,elbow,i<2?.274:.162,.123)
    const br=at(r*.655,h*.624+.35,a-.04)
    limb(elbow,br,.137,.093)
    for(let j=0;j<4;j++){
      const angle=a-.4+j*.235,top=h+(j%2)*1.41-.273
      const reach=r*(j%2?.68:.957)
      const mid=at((reach+r*.655)*.5,top*.73+.5,angle)
      const tip=at(reach,top,angle)
      limb(br,mid,.08,.05)
      limb(mid,tip,.052,.025)
      crown(tip,1.25+.65*rng(),i*12+j)
    }
  }
  // A prop under a long branch, visible beside the stone benches.
  limb(at(4.02,-.18,0),at(4.24,2.71,0),.056,.048)
  b.post(at(4.02,0,0),.072)
}
