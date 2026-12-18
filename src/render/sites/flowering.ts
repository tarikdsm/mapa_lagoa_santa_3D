import { random } from '../../world/geo.ts'
import { type Frame, Mat, tint } from '../batch.ts'
import { foliageCluster, oval } from './garden.ts'
import { type Site } from './site.ts'

/** A rounded flowering crown with a trunk and reaching branches. */
export function flowering(b:Site,f:Frame,h:number,seed:number,tone=0xfac330,density=.54,clusterScale=1){
  const rng=random(seed)
  const neck=f.at(.015,h*.269,0)
  const r=.025*h
  b.rod(f.at(0,-.19),neck,r,0x63503f,9,r*.78,Mat.Bark)
  b.post(f.at(0,0),r)
  for(let i=0;i<12;i++){
    const a=2.399963*i,x=Math.cos(a),z=Math.sin(a),d=h*(.176+rng()*.16)
    const reach=i<7?d:d*.48
    const y=h*(i<7?.454+rng()*.156:.656+rng()*.191)
    const elbow=f.at(x*reach*.493,h*.421,z*reach*.435)
    const end=f.at(x*reach,y,z*reach)
    b.rod(neck,elbow,r*.526,0x655141,7,.061,Mat.Bark)
    b.rod(elbow,end,.074,0x533f2f,6,.032,Mat.Bark)
    const p=reach*.96+rng()*.29,scale=h*(.115+rng()*.057)
    const top=f.at(x*p,y+.037*h,z*p)
    foliageCluster(b,top,scale*.94,scale*.71,seed+i,tint(0xe6fbcb,.875+.273*rng()),i%2)
    for(let j=0;j<13;j++){
      const theta=j*2.3999,dx=scale*Math.cos(theta),dz=scale*Math.sin(theta)
      const d=.45+rng()*.49
      const c=tint(rng()<density?tone:0x769638,.74+rng()*.349)
      const size=scale*clusterScale
      oval(b,[top[0]+dx*d,top[1]+(.396+rng()*.31)*scale,top[2]+dz*d],size*.31,size*.24,size*.32,c,Mat.Plain,5,3,.81,seed+j*11)
    }
  }
}
