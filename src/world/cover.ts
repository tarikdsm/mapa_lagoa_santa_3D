import { clamp, mix } from './geo.ts'

export type GroundMix={vegetation:number;earth:number;paving:number}

/** Visual blend on bare terrain. The actual road, lake, building and site
 * geometry remains authoritative. North is row zero, X increases eastwards.
 * Each byte is (vegetation << 4) | earth. The reserved value 255 is water. */
export class GroundCover {
  readonly cols:number
  readonly rows:number
  constructor(readonly bytes:Uint8Array,width:number,depth:number,readonly step=4){
    this.cols=width/step;this.rows=depth/step
    if(!(step>0)||!Number.isInteger(this.cols)||!Number.isInteger(this.rows)||this.cols*this.rows!==bytes.length)
      throw Error('Dimensão inválida da cobertura de solo.')
    for(const b of bytes)if(b!==255&&(b>>4)+(b&15)>15)throw Error('Pesos de cobertura inválidos.')
  }
  /** Bilinear interpolation around pixel centres, as on the GPU. Blend the
   * shore with a grassy bank but never claim ground cover in a water cell. */
  at(x:number,z:number):GroundMix|undefined{
    const {cols,rows,step,bytes}=this
    const u=x/step+cols*.5,v=z/step+rows*.5
    if(!(u>=0&&u<cols&&v>=0&&v<rows)||bytes[Math.floor(u)+Math.floor(v)*cols]===255)return
    const a=clamp(u-.5,0,cols-1),b=clamp(v-.5,0,rows-1)
    const i=Math.floor(a),j=Math.floor(b),dx=a-i,dz=b-j
    const k=i+j*cols,p=k+(i+1<cols?1:0),d=j+1<rows?cols:0
    const digit=(i:number,s:number)=>((bytes[i]===255?bank:bytes[i])>>s)&15
    const channel=(s:number)=>mix(mix(digit(k,s),digit(p,s),dx),mix(digit(k+d,s),digit(p+d,s),dx),dz)/15
    const vegetation=channel(4),earth=channel(0)
    return {vegetation,earth,paving:Math.max(0,1-vegetation-earth)}
  }
  /** Downsample both weights together if the renderer cannot fit the grid. */
  channels(limit=Infinity){
    let width=this.cols,height=this.rows
    let data=new Uint8Array(width*height*2)
    for(let i=0;i<this.bytes.length;i++){
      const b=this.bytes[i]===255?bank:this.bytes[i]
      data[2*i]=(b>>4)*17;data[2*i+1]=(b&15)*17
    }
    while(Math.max(width,height)>limit){
      if(width%2||height%2)throw Error('Limite de textura insuficiente para a cobertura.')
      width/=2;height/=2
      const small=new Uint8Array(width*height*2)
      for(let j=0;j<height;j++)for(let i=0;i<width;i++){
        const k=2*(i+j*width),a=4*(i+j*2*width),b=a+4*width
        for(let s=0;s<2;s++)small[k+s]=Math.round((data[a+s]+data[b+s]+data[a+2+s]+data[b+2+s])*.25)
      }
      data=small
    }
    return {data,width,height}
  }
}
const bank=0xb4
