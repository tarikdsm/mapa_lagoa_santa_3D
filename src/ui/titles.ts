import { film, shotTime, type frame } from '../navigation/film.ts'
import { clamp } from '../world/geo.ts'

const ink='#0a1a21',mint='#a6efda',gold='#ffd18c',paper='#f7fbfa'
const smooth=(v:number)=>{const x=clamp(v,0,1);return x*x*(3-2*x)}
type Context=CanvasRenderingContext2D

function tracking(c:Context,s:string,x:number,y:number,space:number){
  for(const ch of s){
    c.fillText(ch,x,y)
    x+=c.measureText(ch).width+space
  }
}
function lake(c:Context,x:number,y:number,k:number){
  c.save();c.translate(x,y);c.scale(k,k)
  c.fillStyle=gold;c.beginPath();c.arc(12,-12,8,0,Math.PI*2);c.fill()
  c.strokeStyle=mint;c.lineWidth=3.2;c.lineCap='round'
  for(let i=0;i<3;i++){
    const a=i*8
    c.beginPath();c.moveTo(-21,a)
    c.bezierCurveTo(-8,a-11,6,a+10,22,a);c.stroke()
  }
  c.restore()
}
/** Shared captions for the real-time interactive camera and the H.264 export.
 * Drawing coordinates here are CSS pixels, independent of device pixel ratio. */
export function titles(c:Context,w:number,h:number,f:ReturnType<typeof frame>,printing=false,still=false){
  const {shot,index,elapsed:t}=f
  const narrow=w<650,short=h<460
  const k=clamp(Math.min(w/1300,h/732),.68,1.76),x=Math.round(narrow?w*.061:w*.05)
  const bottom=printing?.117*h:short?89:narrow?151:Math.max(121,h*.145)
  const s=Math.min((index===0?61:43)*k,w/(shot.title.length*.55+1))
  const y=h-bottom
  c.save()
  const g=c.createLinearGradient(0,h,0,Math.max(0,y-3.5*s))
  g.addColorStop(0,printing?'#04151cf0':'#06151ded')
  g.addColorStop(.47,'#0718208d');g.addColorStop(1,'#03182000')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const a=still?1:smooth((t+.043)*2.3)*smooth((shotTime-t+.2)*3.27)
  c.save()
  c.translate(x,y+9*k*(1-a))
  c.globalAlpha=a
  c.shadowColor='#04131ab5';c.shadowBlur=13*k;c.shadowOffsetY=2
  c.fillStyle=paper;c.font='650 '+s+'px Grotesk,Manrope,Arial'
  c.fillText(shot.title,0,0,w-2*x)
  const top=-s-6*k
  c.fillStyle=mint;c.fillRect(1,top-6*k,35*k,2.75*k)
  c.fillStyle=gold;c.font='800 '+14.2*k+'px Manrope,Arial'
  tracking(c,shot.area,47*k,top,narrow?.71:2*k)
  c.restore()
  if(!short){
    const pos=printing?h*.079:Math.min(61,k*47)
    c.shadowColor='#07181f';c.shadowBlur=10*k
    c.fillStyle='#102832ad'
    c.beginPath();c.roundRect(x-12*k,pos-21*k,197*k,42*k,21*k);c.fill()
    lake(c,x+12*k,pos,.605*k)
    c.shadowBlur=0;c.fillStyle=paper;c.font='750 '+12.9*k+'px Manrope,Arial'
    tracking(c,'LAGOA SANTA',x+36*k,pos+4.6*k,k)
    c.fillStyle=mint;c.font='700 '+16.6*k+'px Grotesk,Arial'
    c.fillText('3D',x+149*k,pos+5.1*k)
  }
  if(printing){
    const n=film.length,d=8.8*k
    for(let i=0;i<n;i++){
      c.fillStyle=i===index?gold:i>index?'#ffffff75':mint
      c.fillRect(w-x-(n-i)*d,y+(i===index?-24:-16)*k,3*k,(i===index?24:16)*k)
    }
    c.font='600 '+13.5*k+'px Manrope,Arial';c.fillStyle='#d6e3e3'
    c.fillText('© Colaboradores do OpenStreetMap    /    Overture Maps    /    INPE    /    GEDTM30',x,h-27*k)
  }
  if(!still){
    const fade=1-smooth(Math.min(t,shotTime-t)/.215)
    if(fade>0){c.fillStyle=ink;c.globalAlpha=fade*(printing?1:.78);c.fillRect(0,0,w,h)}
  }
  c.restore()
}

export function credits(c:Context,w:number,h:number,time:number){
  c.save();c.scale(w/1920,h/1080)
  c.fillStyle=ink;c.fillRect(0,0,1920,1080)
  c.translate(144,176)
  c.globalAlpha=smooth(time*2)
  lake(c,34,0,1.58)
  c.fillStyle=paper;c.font='650 77px Grotesk,Arial';c.fillText('Lagoa Santa em 3D',0,145)
  c.fillStyle=mint;c.font='700 34px Manrope,Arial'
  c.fillText('tarikdsm.github.io/mapa_lagoa_santa_3D/',0,215)
  c.fillStyle=gold;c.font='800 20px Manrope,Arial';tracking(c,'CARTOGRAFIA E RELEVO',0,341,4)
  c.fillStyle='#d2dcdf';c.font='550 23px Manrope,Arial'
  const lines=[
    '© Colaboradores do OpenStreetMap, openstreetmap.org/copyright   •   Overture Maps, Microsoft e Google Open Buildings   •   ODbL 1.0',
    'CBERS-4A WPM, INPE   •   GEDTM30, Y.-F. Ho e T. Hengl, OpenTopography   •   CNEFE, IBGE',
    'Altura das copas, Meta e WRI, CC BY 4.0   •   Source imagery for CHM © 2016 Vantor',
    'Horizon produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018',
    'provided under COPERNICUS by the European Union and ESA, all rights reserved.',
    'Materiais e modelos de árvores de Poly Haven   •   Fachadas, interiores e cenografia interpretativos',
    'Método e licenças em github.com/tarikdsm/mapa_lagoa_santa_3D'
  ]
  lines.forEach((s,i)=>c.fillText(s,0,404+i*55,1608))
  c.restore()
}
