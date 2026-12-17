import { BackSide, BoxGeometry, Mesh, RepeatWrapping, Scene, ShaderMaterial, type Texture } from 'three'
import { rad } from '../world/geo.ts'
import type { FileSource, Panorama } from '../world/data.ts'
import { picture, texture } from './assets.ts'

export class PhotoRoom {
  readonly scene=new Scene()
  private material=new ShaderMaterial({
    uniforms:{image:{value:null as Texture|null},heading:{value:0}},
    side:BackSide, depthWrite:false,
    vertexShader:`varying vec3 ray;
      void main(){ray=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*ray,1.)).xyww;}`,
    fragmentShader:`varying vec3 ray;
      uniform sampler2D image;
      uniform float heading;
      void main(){
        vec3 n=normalize(ray);
        vec2 uv=vec2(.5+(atan(n.x,-n.z)-heading)/6.283185307,.5+asin(n.y)/3.141592654);
        gl_FragColor=vec4(textureLod(image,uv,0.).rgb,1.);
      }`
  })
  private box=new Mesh(new BoxGeometry(2,2,2),this.material)
  private counter=0
  loading=false
  constructor(readonly read:FileSource,private limit=Infinity) {
    this.box.frustumCulled=false
    this.scene.add(this.box)
  }
  async set(p:Panorama){
    const current=++this.counter
    this.loading=true
    try {
      const img=await picture(this.read,'data/360/'+p.id+'.jpg')
      if(current!==this.counter)return
      const map=texture(img,false,this.limit)
      map.wrapS=RepeatWrapping
      const u=this.material.uniforms
      u.image.value?.dispose()
      u.image.value=map
      u.heading.value=(p.yaw-p.opticalOffset)*rad
    }finally{
      if(current===this.counter)this.loading=false
    }
  }
  dispose(){
    this.box.geometry.dispose()
    this.material.uniforms.image.value?.dispose()
    this.material.dispose()
  }
}
