import { type World } from '../world/data.ts'
import { clamp, rad } from '../world/geo.ts'
import { type Observer } from './observer.ts'
import { featured, home, type View } from './places.ts'

export const site='https://tarikdsm.github.io/mapa_lagoa_santa_3D/'
export const repository='https://github.com/tarikdsm/mapa_lagoa_santa_3D'

/** Numbers supplied by the visitor never enter the camera matrices unvalidated. */
function decimal(p:URLSearchParams,key:string,from:number,to:number) {
  const value=p.get(key)
  if(!value?.trim())return
  const n=Number(value)
  if(Number.isFinite(n))return clamp(n,from,to)
}
export function loadLocation(p:URLSearchParams,w:World){
  let view=featured.find(v=>v.id===p.get('lugar'))?.view
  const lat=decimal(p,'lat',-90,90),lon=decimal(p,'lon',-180,180)
  const mode=p.get('modo')
  const yaw=decimal(p,'rumo',-360,360)
  const pitch=decimal(p,'inclinacao',-89.97,88.4)
  const fov=decimal(p,'campo',18,99)
  const [west,south,east,north]=w.meta.limits
  if(lat!==undefined&&lon!==undefined&&lat>=south&&lat<=north&&lon>=west&&lon<=east){
    const point=w.coords.fromGPS(lat,lon)
    if(Math.abs(point.x)<=w.meta.width*.5&&Math.abs(point.z)<=w.meta.depth*.5){
      const kind:View['mode']=mode==='voo'?'fly':mode==='caminhada'?'walk':'orbit'
      const level=p.get('andar')??''
      view={...home,...point,mode:kind,level:kind==='walk'&&/^[a-z0-9-]{1,48}$/.test(level)?level:undefined,yaw:yaw??0,pitch:pitch??(kind==='orbit'?-39:-2),fov,
        distance:decimal(p,'distancia',.69,7200)??(kind==='fly'?48:132)}
    }
  }
  const photo=decimal(p,'foto',1,w.panoramas.length)
  return {view,fair:p.get('feira')!=='0',cars:p.get('carros')!=='0',photo:photo===undefined?undefined:Math.round(photo)-1,
    compare:p.get('comparar')==='1',tour:mode==='passeio'||p.has('trilha'),ride:p.get('trilha')??'central',paused:p.get('pausa')==='1',
    along:decimal(p,'trecho',0,100000),speed:decimal(p,'velocidade',.5,16),
    hour:decimal(p,'hora',5,21),satellite:p.get('satelite')==='1',contours:p.get('curvas')==='1',yaw,pitch,fov}
}

export function shareLocation(nav:Observer,hour:number,satellite=false,contours=false,base=site){
  nav.complete()
  const url=new URL(base)
  url.hash='';url.search=''
  const p=url.searchParams
  const put=(k:string,v:number,d=3)=>p.set(k,String(+v.toFixed(d)))
  if(nav.mode==='photo'){
    put('foto',nav.photoIndex+1)
    if(nav.comparing)p.set('comparar','1')
  }else if(nav.mode==='tour'){
    p.set('modo','passeio')
    if(nav.ride.id!=='central')p.set('trilha',nav.ride.id)
    put('trecho',nav.tourPosition)
    put('velocidade',nav.speed)
    if(nav.paused)p.set('pausa','1')
  }else{
    const {lat,lon}=nav.location
    put('lat',lat,8)
    put('lon',lon,8)
    if(nav.mode!=='orbit')p.set('modo',nav.mode==='fly'?'voo':'caminhada')
    if(nav.mode!=='walk')put('distancia',nav.view().distance)
    else if(nav.level)p.set('andar',nav.level)
  }
  put('rumo',nav.bearing)
  put('inclinacao',nav.pitch/rad)
  put('campo',nav.camera.fov)
  put('hora',hour,5)
  if(satellite)p.set('satelite','1')
  if(contours)p.set('curvas','1')
  if(!nav.survey.fair)p.set('feira','0')
  if(!nav.survey.cars)p.set('carros','0')
  return url.href
}
