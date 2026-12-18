import { lettering } from '../src/render/assets.ts'
import { signHeight, signRows, signStart, symbols, fascia } from '../src/render/lettering.ts'
import { exhibits } from '../src/render/exhibits.ts'
import { random } from '../src/world/geo.ts'

export async function bake() {
  const images:Record<string,string>={}
  const canvas=document.createElement('canvas')
  const c=canvas.getContext('2d',{willReadFrequently:true})!
  const load=async (name:string)=>{
    const img=new Image()
    img.src='/'+name+'.webp'
    await img.decode()
    canvas.width=img.width;canvas.height=img.height
    c.drawImage(img,0,0)
  }
  await load('data/solo')
  images.solo=canvas.toDataURL('image/jpeg',.88)
  await load('arte/abobada')
  images.abobada=canvas.toDataURL('image/jpeg',.92)
  await load('arte/galeria')
  images.galeria=canvas.toDataURL('image/jpeg',.94)
  await load('arte/copas')
  images.vegetation=canvas.toDataURL('image/png')
  await load('arte/ramos')
  images.ramos=canvas.toDataURL('image/png')
  for(const name of ['asphalt_02','concrete_pavers','clay_roof_tiles_02','grey_plaster_03',
                     'grass_ground','cracked_red_ground','clay_block_wall','palm_tree_bark','cerca_viva']){
    await load('arte/'+name)
    if(name!=='clay_block_wall'){
      const pixels=c.getImageData(0,0,canvas.width,canvas.height)
      const a=pixels.data
      let sum=0
      for(let i=0;i<a.length;i+=4)sum+=a[i]*.299+a[i+1]*.587+a[i+2]*.114
      const mean=sum/(a.length*.25)
      const variation=name==='clay_roof_tiles_02'?1.48:name==='grey_plaster_03'?.89:1.09
      for(let i=0;i<a.length;i+=4){
        const lum=a[i]*.299+a[i+1]*.587+a[i+2]*.114
        a[i]=a[i+1]=a[i+2]=218+(lum-mean)*variation
      }
      c.putImageData(pixels,0,0)
    }
    images[name]=canvas.toDataURL('image/jpeg',.91)
  }
  const rect=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  canvas.width=canvas.height=512
  // Greyscale maps multiply the vertex tint. Keep the same 23 tiles/metre
  // as the real-time material, with a periodic water pattern for still exports.
  const rng=random(17349)
  rect(0,0,512,512,'#ffffff')
  for(let j=0;j<512;j+=32)for(let i=0;i<512;i+=32){
    const k=169+Math.floor(rng()*65)
    rect(i+1,j+1,30,30,'#9b9b9b')
    rect(i+1,j+2,29,29,'rgb('+k+','+k+','+k+')')
    rect(i+1,j+2,1,28,'#eeeeee')
  }
  images.mosaic=canvas.toDataURL('image/jpeg',.95)
  const surface=c.getImageData(0,0,512,512)
  for(let j=0;j<512;j++)for(let i=0;i<512;i++){
    const u=i*Math.PI/256,v=j*Math.PI/256
    const a=Math.sin(5*u+2*Math.sin(4*v)+Math.cos(2*u-7*v))
    const b=Math.sin(8*v+2*Math.sin(3*u)+Math.cos(7*u-3*v))
    const ripple=Math.pow(1-Math.abs(.5*a+.5*b),7)
    const k=4*(j*512+i)
    surface.data[k]=surface.data[k+1]=surface.data[k+2]=204+17*a+12*b+74*ripple
  }
  c.putImageData(surface,0,0)
  images.ripples=canvas.toDataURL('image/jpeg',.94)
  for(const kind of ['wall','tower','shop','garage','sheet','glass']){
    rect(0,0,512,512,'#f6f5f1')
    const h=kind==='shop'?388:kind==='tower'?281:205
    const top=kind==='shop'?104:kind==='tower'?116:139
    const width=kind==='shop'?436:kind==='tower'?366:240
    const left=(512-width)*.5
    if(kind==='garage'||kind==='sheet'){
      for(let i=0;i<512;i+=16){
        if(kind==='garage'){
          rect(0,i,512,3,'#929292')
          rect(0,i+3,512,3,'#cbcbcb')
        }else{
          rect(i,0,4,512,'#bdbdbd')
          rect(i+4,0,2,512,'#e3e3e3')
        }
      }
    }else{
      const x=kind==='glass'?0:left,y=kind==='glass'?0:top,w=kind==='glass'?512:width,l=kind==='glass'?512:h
      rect(x-11,y-8,w+22,l+22,'#cecece')
      rect(x-4,y-4,w+8,l+7,'#505960')
      const g=c.createLinearGradient(0,y,0,y+l)
      g.addColorStop(0,'#324754');g.addColorStop(.4,'#647889');g.addColorStop(.44,'#738598');g.addColorStop(.46,'#455455')
      g.addColorStop(.8,'#3f484a');g.addColorStop(1,'#637274')
      c.fillStyle=g;c.fillRect(x+3,y+4,w-6,l-8)
      for(let j=1;j<(kind==='tower'?3:2);j++)rect(x+w*j/(kind==='tower'?3:2)-4,y,7,l,'#c3c8ca')
      rect(x,y+.29*l,w,5,'#bfc7c6')
      rect(x-11,y+l+8,w+22,8,'#878989')
      rect(x-13,y+l+3,w+26,6,'#f7f8f3')
      if(kind==='tower'){rect(0,0,512,11,'#c4c4be');rect(0,11,512,4,'white')}
      if(kind==='shop'){rect(0,15,512,72,'#a5b2b8');rect(0,84,512,19,'#595e60')}
    }
    images[kind]=canvas.toDataURL('image/jpeg',.94)
  }
  for(const kind of ['grate','net']){
    c.clearRect(0,0,512,512)
    c.lineWidth=kind==='net'?10:21;c.strokeStyle='white';c.beginPath()
    for(let i=-512;i<=1024;i+=kind==='net'?128:128){
      c.moveTo(i,0);c.lineTo(kind==='net'?i+512:i,512)
      if(kind==='net'){c.moveTo(i,0);c.lineTo(i-512,512)}
    }
    if(kind==='grate'){c.moveTo(0,5);c.lineTo(512,5)}
    c.stroke()
    images[kind]=canvas.toDataURL('image/png')
  }
  images.exhibit=exhibits().image.toDataURL('image/png')
  const letters=lettering().image
  canvas.width=2048;canvas.height=signHeight
  const colors=['#a13b32','#51756c','#367361','#265389','#bb452c','#32598c','#285377','#3a6a52']
  for(let i=0;i<signRows*4;i++)rect(512*(i%4),160*Math.floor(i/4),512,160,
    symbols[i-signStart]?'#'+fascia[symbols[i-signStart]][2].toString(16).padStart(6,'0'):
    i===24?'#284574':i===25?'#b13528':i===26?'#2b7255':i===27?'#b14325':i===32?'#b53722':colors[i%8])
  c.drawImage(letters,0,0)
  images.signs=canvas.toDataURL('image/jpeg',.95)
  return images
}
