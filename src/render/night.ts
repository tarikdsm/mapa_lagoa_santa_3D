import { AdditiveBlending, BufferGeometry, DataTexture, Float32BufferAttribute, LinearFilter, LinearMipmapLinearFilter, Points, ShaderMaterial } from 'three'
import type { World } from '../world/data.ts'
import { streetLighting } from '../world/lighting.ts'
import type { Lighting } from './light.ts'
import type { Lamp } from './streets.ts'
import type { Landmark } from './sites/index.ts'

/** One filtered sample to light the ground and facades. R is irradiance,
 * GB hold the weighted horizontal direction towards the bulbs, A the ground
 * height in the city's own datum. DataTexture row zero is the southern edge. */
export function lightTexture(w:World,lamps:Lamp[],limit:number){
  const {width,depth}=w.meta,step=Math.max(3,width/limit,depth/limit)
  const cols=Math.ceil(width/step),rows=Math.ceil(depth/step)
  const sx=width/cols,sz=depth/rows
  const data=new Uint8Array(cols*rows*4)
  for(let j=0;j<rows;j++){
    const z=depth*.5-(j+.5)*sz
    for(let i=0;i<cols;i++){
      const k=(i+j*cols)*4
      data[k+1]=data[k+2]=128
      data[k+3]=Math.max(0,Math.min(255,Math.round(w.terrain.y((i+.5)*sx-width*.5,z)+32)))
    }
  }
  for(const {x,z,r,direction} of lamps){
    const dx=Math.cos(direction??0),dz=Math.sin(direction??0)
    const length=r*1.09,across=direction===undefined?length:r*.697
    const col=(x+width*.5)/sx-.5,row=(depth*.5-z)/sz-.5
    const i0=Math.max(0,Math.ceil(col-length/sx)),i1=Math.min(cols-1,Math.floor(col+length/sx))
    const j0=Math.max(0,Math.ceil(row-length/sz)),j1=Math.min(rows-1,Math.floor(row+length/sz))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const a=(col-i)*sx,b=(j-row)*sz
      const d=((a*dx+b*dz)/length)**2+((a*dz-b*dx)/across)**2
      if(d>=1)continue
      const k=(j*cols+i)*4
      const watt=(1-d)**2/(1+5.31*d)
      const reach=125/Math.sqrt(a*a+b*b+41)
      const old=data[k]/255,total=old+watt,ratio=Math.min(1,1/total)
      data[k]=Math.round(Math.min(1,total)*255)
      data[k+1]=128+Math.round(((data[k+1]-128)+watt*a*reach)*ratio)
      data[k+2]=128+Math.round(((data[k+2]-128)+watt*b*reach)*ratio)
    }
  }
  const t=new DataTexture(data,cols,rows)
  t.minFilter=LinearMipmapLinearFilter
  t.magFilter=LinearFilter
  t.generateMipmaps=true
  t.needsUpdate=true
  return t
}

/** A single depth-tested pass for the small visible light sources. The
 * fixtures keep their solid geometry and continue to occlude one another. */
export function lampGlows(w:World,u:Lighting,sites:readonly Landmark[]){
  const points:number[]=[]
  for(const p of streetLighting(w).fixtures){
    const y=w.terrain.y(p.x,p.z)+p.armHeight-.126
    for(const sign of p.dual?[-1,1]:[1]){
      points.push(p.x+sign*p.reach*p.dz,y,p.z-sign*p.reach*p.dx)
    }
  }
  const direction=new Float32Array(2*(points.length/3+sites.reduce((n,s)=>n+s.spots.length,0)))
  for(const site of sites)for(const {point,dx,dz} of site.spots){
    direction.set([dx,dz],2*points.length/3)
    points.push(...point)
  }
  const g=new BufferGeometry()
  g.setAttribute('beam',new Float32BufferAttribute(direction,2))
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  const pixels={value:620}
  const m=new ShaderMaterial({
    uniforms:{uDay:u.uDay,uPixels:pixels},transparent:true,depthTest:true,depthWrite:false,
    blending:AdditiveBlending,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform float uDay,uPixels;
      attribute vec2 beam;
      varying float vEnergy,vField;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        float d=max(1.,length(mv.xyz));
        float below=(cameraPosition.y-position.y)/d;
        float fade=(1.-smoothstep(240.,820.,d))*(1.-smoothstep(-.12,.19,below));
        vField=step(.5,dot(beam,beam));
        float aim=dot(beam,(cameraPosition.xz-position.xz)/d)-.45*below;
        vEnergy=(1.-uDay)*fade*mix(1.,1.52*smoothstep(.03,.72,aim),vField);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(3.2+uPixels*projectionMatrix[1][1]*(1.28+vField*.75)/d,2.,103.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying float vEnergy,vField;
      void main(){
        vec2 p=2.*gl_PointCoord-1.;
        float r2=dot(p,p);
        if(r2>1.||vEnergy<.001)discard;
        #include <logdepthbuf_fragment>
        float light=.358*exp(-r2*88.)+.111*exp(-r2*7.8)+.036*(1.-r2);
        gl_FragColor=vec4(mix(vec3(1.,.813,.597),vec3(.876,.952,1.),vField),vEnergy*light);
      }`
  })
  const lights=new Points(g,m)
  lights.name='Brilho das luminárias'
  lights.renderOrder=9
  lights.onBeforeRender=renderer=>{pixels.value=renderer.domElement.height}
  lights.raycast=()=>{}
  return lights
}
