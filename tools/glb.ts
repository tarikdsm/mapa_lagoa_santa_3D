/** Indexed glTF 2.0 writer. Geometry remains sectorized and in metre coordinates.
 * Reusable meshes only need core glTF nodes, with no required extensions. */
import { openSync, writeSync, closeSync } from 'node:fs'
import { Mat, type MeshData } from '../src/render/batch.ts'
import { signRows } from '../src/render/lettering.ts'
import type { Images } from './glb-textures.ts'
import type { World } from '../src/world/data.ts'
import { walkCamera, type Track } from './tracks.ts'
import { carParts } from '../src/render/vehicles.ts'
import { parkingId, type ParkedCar } from '../src/world/parking.ts'

export const LAKE=80,TREE=81
type Spec={name:string; image?:string; repeat?:[number,number]; gain?:number; rough?:number; metal?:number; cut?:boolean}
type Data=Uint8Array|Uint16Array|Uint32Array|Float32Array
type Json=Record<string,unknown>
const specs:Record<number,Spec>={
  [LAKE]:{name:'Água',rough:.21,metal:.11},
  [TREE]:{name:'Copas',image:'vegetation',cut:true},
  [Mat.Plain]:{name:'Pigmento'},
  [Mat.Ground]:{name:'Solo · CBERS e ocupação',image:'solo'},
  [Mat.Wall]:{name:'Fachada',image:'wall'},
  [Mat.Tower]:{name:'Apartamentos',image:'tower'},
  [Mat.Shop]:{name:'Comércio',image:'shop'},
  [Mat.Ceramic]:{name:'Telha cerâmica',image:'clay_roof_tiles_02',repeat:[2.86,2.86],gain:1.09},
  [Mat.Slab]:{name:'Laje',image:'grey_plaster_03',repeat:[2.45,2.45],gain:1.1},
  [Mat.Metal]:{name:'Chapa',image:'sheet',repeat:[3.7,3.7],metal:.23,rough:.56},
  [Mat.Asphalt]:{name:'Asfalto',image:'asphalt_02',repeat:[5.4,5.4],gain:1.09},
  [Mat.Paver]:{name:'Calçada',image:'concrete_pavers',repeat:[2.95,2.95],gain:1.09},
  [Mat.Earth]:{name:'Terra batida',image:'cracked_red_ground',repeat:[5.22,5.22],gain:1.13},
  [Mat.Gravel]:{name:'Cascalho',rough:.94},
  [Mat.Flag]:{name:'Bandeira nacional',image:'signs',rough:.87},
  [Mat.Petal]:{name:'Folhas ornamentais'},
  [Mat.Display]:{name:'Mostruário de vitrine',metal:.05,rough:.26},
  [Mat.Cycle]:{name:'Ciclovia',image:'asphalt_02',repeat:[3,3],gain:1.12},
  [Mat.Stripe]:{name:'Sinalização horizontal'},
  [Mat.MirrorGlass]:{name:'Pele de vidro',rough:.128,metal:.46,gain:1.168},
  [Mat.Glass]:{name:'Vidro',rough:.215,metal:.32,gain:1.19},
  [Mat.Lamp]:{name:'Luz'},
  [Mat.Plaster]:{name:'Reboco',image:'grey_plaster_03',repeat:[2.48,2.48],gain:1.11},
  [Mat.Brick]:{name:'Cerâmico',image:'clay_block_wall',repeat:[.75,.75]},
  [Mat.Sign]:{name:'Letreiros',image:'signs'},
  [Mat.Wood]:{name:'Madeira',image:'palm_tree_bark',repeat:[.77,3]},
  [Mat.Bark]:{name:'Tronco',image:'palm_tree_bark',repeat:[1,1.76]},
  [Mat.Palm]:{name:'Palmeira'},
  [Mat.Grate]:{name:'Grade',image:'grate',repeat:[.56,.695],cut:true},
  [Mat.Garage]:{name:'Porta de aço',image:'garage',repeat:[1.28,1.35],metal:.11},
  [Mat.WaterTank]:{name:'Reservatório'},
  [Mat.Grass]:{name:'Gramado',image:'grass_ground',repeat:[2.77,2.77],gain:1.12},
  [Mat.WallBack]:{name:'Fundo'},
  [Mat.WallBase]:{name:'Fundação'},
  [Mat.Net]:{name:'Alambrado',image:'net',repeat:[.36,.36],cut:true},
  [Mat.Leaves]:{name:'Folhas',image:'cerca_viva',repeat:[2.5,2.5],gain:1.32},
  [Mat.ShopGlass]:{name:'Vitrine',image:'glass',repeat:[1.19,2.84],rough:.28},
  [Mat.LitSign]:{name:'Placas',image:'signs'},
  [Mat.Runway]:{name:'Pista',image:'asphalt_02',repeat:[6,6],gain:1.1},
  [Mat.Blacktop]:{name:'Pátio',image:'asphalt_02',repeat:[5.4,5.4],gain:1.09},
  [Mat.Solar]:{name:'Painel solar',rough:.29,metal:.23},
  [Mat.Blind]:{name:'Portão',image:'sheet',repeat:[2.44,1.32]},
  [Mat.Mosaic]:{name:'Pastilhas cerâmicas',image:'mosaic',repeat:[16/23,16/23],gain:1.15,rough:.38},
  [Mat.Fountain]:{name:'Espelho da fonte',image:'ripples',repeat:[1.75,1.75],gain:1.18,rough:.17,metal:.23},
  [Mat.Canvas]:{name:'Membrana tensionada',rough:.77},
  [Mat.Stone]:{name:'Pedra clara',image:'grey_plaster_03',repeat:[2.8,2.8],gain:1.2},
  [Mat.Bronze]:{name:'Bronze patinado',metal:.74,rough:.35},
  [Mat.Painting]:{name:'Pinturas da cúpula',image:'abobada',rough:.86},
  [Mat.Stained]:{name:'Vidros coloridos',rough:.23},
  [Mat.Marble]:{name:'Pedra polida',rough:.32},
  [Mat.Lining]:{name:'Revestimento interno',rough:.824},
  [Mat.Enamel]:{name:'Esmalte',rough:.312,metal:.12},
  [Mat.Airskin]:{name:'Alumínio pintado',rough:.476,metal:.28},
  [Mat.Aluminium]:{name:'Alumínio acetinado',rough:.379,metal:.407},
  [Mat.AutoPaint]:{name:'Verniz automotivo',rough:.273,metal:.224},
  [Mat.AutoGlass]:{name:'Vidro automotivo',rough:.162,metal:.427},
  [Mat.Tire]:{name:'Pneu',rough:.867},
  [Mat.Neon]:{name:'Letreiro luminoso',rough:.42},
  [Mat.Linen]:{name:'Toalha de mesa',rough:.94},
  [Mat.Packet]:{name:'Embalagens no varejo',rough:.52},
  [Mat.Cladding]:{name:'Chapa de fachada frisada',rough:.58,metal:.13},
  [Mat.FloorTile]:{name:'Piso de loja',rough:.38},
  [Mat.Striped]:{name:'Algodão listrado',rough:.71},
  [Mat.Veneer]:{name:'MDF com lâmina de madeira',rough:.34},
  [Mat.Gallery]:{name:'Galeria de Minas',image:'galeria',rough:.84},
  [Mat.Crystal]:{name:'Vitrines',rough:.075,metal:.037},
  [Mat.Exhibit]:{name:'Painéis educativos',image:'exhibit',rough:.712},
  [Mat.Shoot]:{name:'Ramos',image:'ramos',cut:true},
  [Mat.Pool]:{name:'Lâmina da piscina',rough:.117,metal:.248},
  [Mat.LagoonTile]:{name:'Pastilhas da piscina',rough:.29}
}

function linear(input:number){
  const r=Math.min(1,input/255)
  return Math.round(255*(r<=.04045?r/12.92:((r+.055)/1.055)**2.4))
}
const aligned=(size:number)=>Math.ceil(size/4)*4

export class GLB {
  private bin:Buffer[]=[]
  private offset=0
  private views:Json[]=[]
  private accessors:Json[]=[]
  private materials:Json[]=[]
  private textures:Json[]=[]
  private images:Json[]=[]
  private nodes:{name:string;mesh?:number;children?:number[];extras?:Json;camera?:number;translation?:number[];rotation?:number[];matrix?:number[]}[]=[]
  private vehicleMeshes=new Map<MeshData,number>()
  private cameras:Json[]=[]
  private animations:Json[]=[]
  private meshes:Json[]=[]
  private roots:number[]=[]
  private loaded=new Map<string,number>()
  private colors=new Map<number,number>()
  private groups=new Map<string,number>()
  private count=0
  private kept=0
  private removed=0
  constructor(readonly art:Images,readonly world:World){}

  private chunk(data:Data,target?:number){
    const id=this.views.push({buffer:0,byteOffset:this.offset,byteLength:data.byteLength,target})-1
    const bytes=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
    this.bin.push(bytes)
    const pad=aligned(bytes.length)-bytes.length
    if(pad)this.bin.push(Buffer.alloc(pad))
    this.offset+=bytes.length+pad
    return id
  }
  private attribute(array:Data,dim:number,pos=false){
    const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
    if(pos)for(let i=0;i<array.length;i++){
      const k=i%3
      min[k]=Math.min(min[k],array[i]);max[k]=Math.max(max[k],array[i])
    }
    if(pos&&![...min,...max].every(Number.isFinite))throw new Error('Coordenada inválida')
    return this.accessors.push({
      bufferView:this.chunk(array,dim===1?34963:34962),
      count:array.length/dim, type:dim===1?'SCALAR':'VEC'+dim,
      componentType:array instanceof Float32Array?5126:array instanceof Uint32Array?5125:array instanceof Uint16Array?5123:5121,
      normalized:array instanceof Uint8Array?true:undefined,min:pos?min:undefined,max:pos?max:undefined})-1
  }
  private useTexture(image:string){
    const have=this.loaded.get(image)
    if(have!==undefined)return have
    const input=this.art.get(image)
    if(!input)throw Error('Textura ausente '+image)
    const tex=this.images.push({name:image,mimeType:input.mimeType,bufferView:this.chunk(input.data)})-1
    this.textures.push({source:tex,sampler:image==='solo'||image==='vegetation'||image==='signs'?1:0})
    this.loaded.set(image,tex)
    return tex
  }
  private material(key:number){
    const have=this.colors.get(key)
    if(have!==undefined)return have
    const s=specs[key]
    if(!s)throw Error('Material indefinido '+key)
    const index=this.materials.push({
      name:s.name,doubleSided:key!==Mat.Flag,
      pbrMetallicRoughness:{
        ...(s.image?{baseColorTexture:{index:this.useTexture(s.image)}}:{}),
        ...(key===Mat.Crystal?{baseColorFactor:[1,1,1,.118]}:{}),
        ...(key===Mat.Pool?{baseColorFactor:[1,1,1,.38]}:{}),
        metallicFactor:s.metal??0,roughnessFactor:s.rough??.87
      },
      ...(s.cut?{alphaMode:'MASK',alphaCutoff:.36}:{}),
      ...(key===Mat.Crystal||key===Mat.Pool?{alphaMode:'BLEND'}:{}),
      ...(key===Mat.Lamp?{emissiveFactor:[.4,.28,.14]}:{}),
      ...(key===Mat.Neon?{emissiveFactor:[.24,.24,.24]}:{})
    })-1
    this.colors.set(key,index)
    return index
  }
  private mesh(group:string,name:string,b:MeshData,override?:number){
    if(!b.indices.length)return
    const {surface:c,positions:p,indices:t,uv}=b
    const perMaterial=new Map<number,number[]>()
    for(let i=0;i<t.length;i+=3){
      const key=override??c[4*t[i]+3]
      let list=perMaterial.get(key)
      if(!list)perMaterial.set(key,list=[])
      list.push(t[i],t[i+1],t[i+2])
    }
    const prims:Json[]=[]
    const remap=new Int32Array(b.count).fill(-1)
    for(const [m,list] of perMaterial){
      const spec=specs[m]
      const [su,sv]=spec.repeat??[1,1]
      const gain=spec.gain??1
      const signs=m===Mat.Sign||m===Mat.LitSign
      const needColor=!(signs||m===Mat.Brick||m===Mat.Ground||m===Mat.ShopGlass)
      const tex=!!spec.image
      const vertices:number[]=[],indices:number[]=[],colors:number[]=[],coords:number[]=[],normals:number[]=[]
      const ids:number[]=[]
      let sign=0
      function point(i:number,x:number,y:number,z:number){
        let k=remap[i]
        if(k===-1){
          k=remap[i]=vertices.length/3
          ids.push(i)
          vertices.push(Math.fround(p[i*3]),Math.fround(p[i*3+1]),Math.fround(p[i*3+2]))
          if(needColor)colors.push(linear(c[i*4]*gain),linear(c[i*4+1]*gain),linear(c[i*4+2]*gain),255)
          if(tex){
            const u=uv[2*i],v=uv[2*i+1]
            if(signs)coords.push(((sign%4)+.013+(u-sign)*.974)/4,(Math.floor(sign/4)+.987-v*.974)/signRows)
            else coords.push(u/su,1-v/sv)
          }
          normals.push(0,0,0)
        }
        normals[3*k]+=x;normals[3*k+1]+=y;normals[3*k+2]+=z
        indices.push(k)
      }
      for(let i=0;i<list.length;i+=3){
        const a=list[i],b0=list[i+1],d=list[i+2]
        if(Math.max(a,b0,d)>=b.count)throw Error('Índice de vértice inválido')
        const x0=Math.fround(p[3*a]),y0=Math.fround(p[3*a+1]),z0=Math.fround(p[3*a+2])
        const x1=Math.fround(p[3*b0])-x0,y1=Math.fround(p[3*b0+1])-y0,z1=Math.fround(p[3*b0+2])-z0
        const x2=Math.fround(p[3*d])-x0,y2=Math.fround(p[3*d+1])-y0,z2=Math.fround(p[3*d+2])-z0
        const x=y1*z2-y2*z1,y=z1*x2-z2*x1,z=x1*y2-x2*y1
        if(x*x+y*y+z*z<1.e-16){this.removed++;continue}
        if(signs)sign=Math.round(Math.min(uv[2*a],uv[2*b0],uv[2*d]))
        const reverse=y<0&&(m===LAKE||m===Mat.Ground||group==='Pavimento'||group==='Edificações'&&
          (m===Mat.Ceramic||m===Mat.Metal||m===Mat.Slab))
        if(reverse){
          point(a,-x,-y,-z);point(d,-x,-y,-z);point(b0,-x,-y,-z)
        }else{
          point(a,x,y,z);point(b0,x,y,z);point(d,x,y,z)
        }
      }
      if(!indices.length)continue
      for(const i of ids)remap[i]=-1
      for(let j=0;j<normals.length;j+=3){
        const len=Math.hypot(normals[j],normals[j+1],normals[j+2])
        if(len<1.e-12){normals[j]=normals[j+2]=0;normals[j+1]=1}
        else {normals[j]/=len;normals[j+1]/=len;normals[j+2]/=len}
      }
      const attributes:Json={POSITION:this.attribute(new Float32Array(vertices),3,true),NORMAL:this.attribute(new Float32Array(normals),3)}
      if(needColor)attributes.COLOR_0=this.attribute(new Uint8Array(colors),4)
      if(tex)attributes.TEXCOORD_0=this.attribute(new Float32Array(coords),2)
      const idx=ids.length<=65535?new Uint16Array(indices):new Uint32Array(indices)
      prims.push({attributes,indices:this.attribute(idx,1),material:this.material(m)})
      this.count+=vertices.length/3
      this.kept+=indices.length/3
    }
    if(!prims.length)return
    return this.meshes.push({name,primitives:prims})-1
  }
  private group(group:string){
    let parent=this.groups.get(group)
    if(parent===undefined){
      parent=this.nodes.push({name:group,children:[]})-1
      this.groups.set(group,parent);this.roots.push(parent)
    }
    return parent
  }
  add(group:string,name:string,b:MeshData,override?:number,extras?:Json){
    const mesh=this.mesh(group,name,b,override)
    if(mesh===undefined)return
    const parent=this.group(group)
    this.nodes[parent].children!.push(this.nodes.push({name,mesh,extras})-1)
  }
  /** Reuse bodywork by finish and tyres by diameter. Each vehicle is one
   * movable node. Four child wheels preserve independent suspension travel. */
  parked(c:ParkedCar,sector:string){
    const group='Carros de rua',parent=this.group(group)
    const {forward:a,up:d,right:e,origin:p}=c
    const parts=carParts(c,c.color)
    const meshes=parts.map(({model},i)=>{
      const hit=this.vehicleMeshes.get(model)
      if(hit!==undefined)return hit
      const key=i?'Roda':c.type+' · #'+c.color.toString(16).padStart(6,'0')
      const mesh=this.mesh(group,key,model)
      if(mesh===undefined)throw Error('Peça de veículo vazia')
      this.vehicleMeshes.set(model,mesh)
      return mesh
    })
    const id=parkingId(c),children:number[]=[]
    const extras={id,sector,type:c.type,source:'procedural',road:c.road.name,station:c.station}
    const matrix=[...a,0,...d,0,...e,0,...p,1]
    const root=this.nodes.push({name:'LS_Car_'+id,mesh:meshes[0],matrix,extras,children})-1
    this.nodes[parent].children!.push(root)
    for(let i=1;i<parts.length;i++){
      const {at:q,bank}=parts[i]
      const translation=[a,d,e].map(v=>v[0]*(q[0]-p[0])+v[1]*(q[1]-p[1])+v[2]*(q[2]-p[2]))
      const rotation=bank<0?[0,1,0,0]:undefined
      const name=(i<3?'Traseira':'Dianteira')+(bank<0?' esquerda':' direita')
      children.push(this.nodes.push({name,mesh:meshes[i],translation,rotation})-1)
    }
  }
  view(name:string,translation:number[],rotation:number[],yfov:number,extras:Json){
    const camera=this.cameras.push({name,type:'perspective',perspective:{yfov,znear:.06,zfar:21000}})-1
    if(!this.groups.has('Câmeras')){
      const parent=this.nodes.push({name:'Câmeras',children:[]})-1
      this.groups.set('Câmeras',parent)
      this.roots.push(parent)
    }
    const parent=this.groups.get('Câmeras')!
    const node=this.nodes.push({name,translation,rotation,camera,extras})-1
    this.nodes[parent].children!.push(node)
    return node
  }
  walks(tracks:Track[]){
    const first=tracks[0]
    if(!first)return
    const fov=first.info.fov
    const node=this.view(walkCamera,first.info.start,first.rotations.slice(0,4),fov*Math.PI/180,
      {id:walkCamera,mode:'tour'})
    for(const {info,eyes,rotations} of tracks){
      const {fps,frames}=info
      if(info.fov!==fov||eyes.length!==3*frames||rotations.length!==4*frames)
        throw Error('Dados de câmera incompatíveis em '+info.id)
      // Animation samplers have no GL buffer target. Compute time bounds
      // after conversion to float32 so accessors match the bytes on disk.
      const keys=(data:Float32Array,type:string)=>this.accessors.push({
        bufferView:this.chunk(data),count:frames,type,componentType:5126,
        ...(type==='SCALAR'?{min:[data[0]],max:[data[frames-1]]}:{})
      })-1
      const input=keys(Float32Array.from({length:frames},(_,i)=>i/fps),'SCALAR')
      const translation=keys(new Float32Array(eyes),'VEC3')
      const rotation=keys(new Float32Array(rotations),'VEC4')
      this.animations.push({
        name:info.clip,extras:info,
        samplers:[translation,rotation].map(output=>({input,output,interpolation:'LINEAR'})),
        channels:['translation','rotation'].map((path,sampler)=>({sampler,target:{node,path}}))
      })
    }
  }
  save(filename:string) {
    const {origin,epsg,width,depth,limits,step}=this.world.meta
    const model={
      asset:{version:'2.0',generator:'Lagoa Santa em 3D · mapa_lagoa_santa_3D',
        copyright:'© OpenStreetMap contributors · Overture Maps Foundation · Google Research · Microsoft · GEDTM30 · INPE · Meta/WRI · IBGE · Poly Haven. https://github.com/tarikdsm/mapa_lagoa_santa_3D',
        extras:{origin,epsg,width,depth,limits,step,unit:'m',axis:['Easting','Height','-Northing'],datum:'738 m, referência aproximada',database:'ODbL-1.0'}},
      scene:0,scenes:[{name:'Lagoa Santa · MG', nodes:this.roots}],
      nodes:this.nodes,meshes:this.meshes,materials:this.materials,
      ...(this.cameras.length?{cameras:this.cameras}:{}),
      ...(this.animations.length?{animations:this.animations}:{}),
      ...(this.images.length?{images:this.images,textures:this.textures,samplers:[
        {magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497},
        {magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}]}:{}),
      buffers:[{byteLength:this.offset}],bufferViews:this.views,accessors:this.accessors
    }
    const json=Buffer.from(JSON.stringify(model),'utf8'),j=aligned(json.length)
    const header=Buffer.alloc(20),binary=Buffer.alloc(8)
    const size=28+j+this.offset
    header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(size,8)
    header.writeUInt32LE(j,12);header.write('JSON',16)
    binary.writeUInt32LE(this.offset,0);binary.write('BIN',4)
    const fd=openSync(filename,'w')
    try{
      for(const data of [header,json,Buffer.alloc(j-json.length,32),binary,...this.bin]){
        let n=0
        while(n<data.length)n+=writeSync(fd,data,n,data.length-n)
      }
    }finally{closeSync(fd)}
    console.log(filename,(size/1048576).toFixed(2),'MiB ·',this.count,'vértices ·',this.kept,'faces ·',this.removed,'degeneradas removidas')
    return {filename,size,vertices:this.count,faces:this.kept}
  }
}
