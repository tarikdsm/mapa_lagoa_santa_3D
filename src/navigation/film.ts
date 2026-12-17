import { clamp, mix } from '../world/geo.ts'
import type { Observer } from './observer.ts'
import { featured, type View } from './places.ts'
import { walkPose } from './walk.ts'

type Air=[x:number,y:number,z:number,yaw:number,pitch:number,fov:number]
type Pan=[yaw:number,pitch:number,fov:number]
type Scene={id:string;title:string;area:string;hour:number;pose:(nav:Observer,u:number)=>View}
export const shotTime=4.5

/** Aerial coordinates are absolute positions in the model. Heights above
 * terrain would transmit all the undulations of the ground to the camera. */
function glide(id:string,title:string,area:string,hour:number,from:Air,to:Air):Scene{
  return {id,title,area,hour,pose(nav,u){
    const [x,y,z,yaw,pitch,fov]=from.map((a,i)=>mix(a,to[i],u))
    return {mode:'fly',x,z,yaw,pitch,fov,distance:y-nav.world.floor(x,z)}
  }}
}
function pan(id:string,title:string,area:string,hour:number,from:Pan,to:Pan):Scene{
  const a=featured.find(p=>p.id===id)!.view
  return {id,title,area,hour,pose(_,u){
    const [yaw,pitch,fov]=from.map((q,i)=>mix(q,to[i],u))
    return {...a,yaw,pitch,fov}
  }}
}
function stroll(id:string,title:string,area:string,hour:number,a:number,b:number,from:Pan,to:Pan):Scene{
  return {id,title,area,hour,pose(nav,u){
    const track=nav.rides.find(r=>r.id===id)!
    const {x,z}=walkPose(track,nav.survey,mix(a,b,u))
    const [yaw,pitch,fov]=from.map((q,i)=>mix(q,to[i],u))
    return {mode:'walk',x,z,yaw,pitch,fov,distance:1.72,level:track.walk!.level}
  }}
}

/** Each cut also describes a real place to take control. No interpolated
 * transition through a roof or a wall, even between two hotel levels. */
export const film=[
  glide('geral','Lagoa Santa','MINAS GERAIS    /    BRASIL',11.52,
    [-1175,1128,1403,19,-30,55],[-729,935,1231,9,-27,53]),
  glide('toldos','A curva da orla','AVENIDA GETÚLIO VARGAS',9.25,
    [-349,25,-1248,145,-23,52],[-322,12,-1203,184,-16,52]),
  stroll('feira','Feira Lagoa Artesanta','DOMINGO NA LAGOA',10.3,8.05,15.86,[-144,-4,60],[-119,-7,56]),
  pan('letreiro','Praça Felipe Rodrigues','MARGEM NORTE',10.5,[40,-2,52],[55,-1,42]),
  glide('lund','Praça Dr. Lund','CENTRO HISTÓRICO',10.1,
    [-355,94,-1546,60,-36,53],[-319,68,-1592,81,-41,49]),
  pan('matriz','Nossa Senhora da Saúde','SANTUÁRIO',10.8,[-24,11.3,51],[-12,20,41]),
  stroll('matriz','Sob a cúpula','INTERIOR DA MATRIZ',10.8,30.5,36.2,[-6,35,78],[16,85,89]),
  stroll('rosario','Capela do Rosário','DA NAVE AO ALTAR',13.45,23.25,29.1,[48,8,63],[53,3.5,52]),
  pan('pequi','O jardim de Lund','TÚMULO DE PETER LUND',14.1,[253,0,68],[277,5,54]),
  pan('acervo','Centro de Arqueologia','ACERVO VIRTUAL    /    CAALE',14.5,[328,-10,70],[364,-6,68]),
  glide('mg','Av. Acadêmico Nilo Figueiredo','MG-010    /    RUA FRANCISCO BOTELHO',14.2,
    [-1943.4,34,1032,40,-1.8,63],[-1935.7,32.97,1017.8,64,.2,61]),
  stroll('mercadao','Mercadão Internacional','JARDIM IPÊ',13.7,16.04,24.58,[174,6.11,71],[195,3.14,64]),
  pan('ppsma','Boeing 737-200','PÁTIO DO MERCADÃO    /    PP-SMA',15.4,[-3,8,53],[27,7,44]),
  glide('olhos','Lagoa Olhos d’Água','DR. LUND    /    RECANTO DO POETA',15.18,
    [-2419,213,991,33,-28,51],[-2263,165,961,17,-25,50]),
  pan('piscina','Pátio da orla','ESUITES SPA',15.01,[81,-7,60],[104,-5,49]),
  glide('uaiffel','Torre UAIffel','VÁRZEA',15.7,
    [306,6.8,-122,259,11,49],[291,17,-142,221,2,49]),
  stroll('iate','Iate Clube','ANTIGO CLUBE NÁUTICO JOÁ',15.09,21.6,30.63,[-95,3,65],[-84,0,54]),
  pan('ponte','Piquenique Literário','PASSARELA SOBRE A ÁGUA',15.95,[78,-14,63],[113,-19,56]),
  pan('rooftop','Terraço do Lagoon Prime','ORLA OESTE',16.71,[54,-6,60],[80,-8,52]),
  glide('lagoa','Lagoa Central','FIM DE TARDE',17.11,
    [-1174,209,132,48,-13,54],[-926,172,7,37,-9,49])
]
export const duration=film.length*shotTime

export function frame(nav:Observer,seconds:number){
  const t=clamp(Number.isFinite(seconds)?seconds:0,0,duration)
  const index=Math.min(film.length-1,Math.floor(t/shotTime))
  const shot=film[index],elapsed=t-index*shotTime
  const v=elapsed/shotTime,u=v+.146*v*(1-v)*(2*v-1)
  const view=shot.pose(nav,u)
  // Portrait screens need room to see a facade on both sides of the centre.
  if(nav.camera.aspect<1.34)view.fov=Math.min(95,view.fov!*(1+.25*(1.34-nav.camera.aspect)))
  return {shot,index,elapsed,time:t,view}
}

export function take(nav:Observer,seconds:number){
  const f=frame(nav,seconds)
  nav.go(f.view,false)
  nav.moving=true
  return f
}
