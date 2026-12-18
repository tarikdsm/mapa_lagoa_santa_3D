import { Raycaster, Vector2, Vector3, type PerspectiveCamera } from 'three'
import { roadTypes, sources, origins, styles } from '../world/data.ts'
import { activities, facadeView, frontage } from '../world/frontage.ts'
import { guide } from '../navigation/guide.ts'
import { closest, inside, rad, type XZ } from '../world/geo.ts'
import { section } from '../world/survey.ts'
import { inventoryURL, postInfo, type StreetLight } from '../world/lighting.ts'
import type { Observer } from '../navigation/observer.ts'
import type { LagoaSanta } from '../render/city.ts'
import { canvasSize } from './atlas.ts'
import { icon } from './icons.ts'

export const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const num=(n:number,d=1)=>n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})
export const dist=(d:number)=>d>=1000?num(d/1000,2)+' km':num(d)+' m'
export const row=(label:string,value:string)=>`<div class="detail"><span>${label}</span><b>${value}</b></div>`
export const metrics=(a:string,b:string,c:string,d:string)=>`<div class="metrics"><div><small>${a}</small><b>${b}</b></div><div><small>${c}</small><b>${d}</b></div></div>`
export const close=`<button data-act="close" class="round" title="Fechar (Esc)" aria-label="Fechar">${icon('cross',18)}</button>`
export const heading=(title:string)=>`<div class="header"><h2 id="modal-heading">${title}</h2>${close}</div>`
export const button=(act:string,img:string,text:string,cl='secondary')=>`<button data-act="${act}" class="${cl}">${icon(img,16)}${text}</button>`
export function streetUrl(lat:number,lon:number,heading:number,pitch=0){
  const view=lat.toFixed(7)+'%2C'+lon.toFixed(7)
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${view}&heading=${heading.toFixed(2)}&pitch=${pitch.toFixed(2)}&fov=90`
}

export function download(name:string,data:string,type='application/geo+json'){
  const url=URL.createObjectURL(new Blob([data],{type}))
  const a=document.createElement('a')
  a.download=name;a.href=url;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),6500)
}

const dirs=['N','NE','L','SE','S','SO','O','NO']
const cardinal=(angle:number)=>dirs[Math.round(angle/45)%8]
const pavement=['Asfalto','Calçada','Estrada de terra','Passeio','Ciclovia','Pista']
type Selection=XZ & {site?:string;y?:number;angle?:number;azimuth?:number;post?:StreetLight}
export class Inspector {
  private ray=new Raycaster()
  private projection=new Vector3()
  private drawing=false
  target?:Selection
  frontView:ReturnType<typeof facadeView>
  path:XZ[]=[]
  measure?:ReturnType<typeof section>
  constructor(readonly city:LagoaSanta,readonly nav:Observer,readonly guide:HTMLCanvasElement){}
  pick(x:number,y:number):Selection|undefined {
    const {camera}=this.nav
    this.ray.setFromCamera(new Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
    this.ray.far=14600
    const scene=this.city.blocks.filter(m=>m.visible&&(!Array.isArray(m.material)&&this.city.opaque.has(m.material)||m===this.city.water||m.material===this.city.poolMat))
    const hit=this.ray.intersectObjects(scene,false)[0]
    if(!hit)return
    const pos=hit.point,p:Selection={x:pos.x,z:pos.z,y:pos.y,site:hit.object.userData.site}
    // A projecting sign or awning can be more than a metre from its wall.
    // Keep triangle ownership when batching, even on an oblique pick.
    const owners=hit.object.userData.owners as {end:number;id:number}[]|undefined
    const triangle=hit.faceIndex
    const posts=hit.object.userData.posts as {start:number;end:number;post:StreetLight}[]|undefined
    if(posts&&triangle!=null)p.post=posts.find(q=>triangle>=q.start&&triangle<q.end)?.post
    const owner=triangle!=null&&owners?.find(v=>triangle<v.end)
    if(owner){
      const b=this.city.world.buildings[owner.id-1]
      if(!inside(p.x,p.z,b)){
        const q=closest(p.x,p.z,b.xy,true)
        for(const t of [0,.055,-.055]){
          const x=q.x-q.dz*.024+q.dx*t,z=q.z+q.dx*.024+q.dz*t
          if(inside(x,z,b)){p.x=x;p.z=z;break}
        }
      }
    }
    if(hit.face){
      // Use the geometric normal of the actual triangle, not a smoothed
      // interpolated shading normal. Orient it towards the visible side.
      const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
      if(n.dot(this.ray.ray.direction)>0)n.negate()
      const horizontal=Math.hypot(n.x,n.z)
      // A wall hit may fall just outside the double-precision footprint.
      if(horizontal>.9&&hit.object.name.startsWith('Edificações')){
        const x=pos.x-n.x*.022,z=pos.z-n.z*.022
        if(this.city.world.building(x,z)){p.x=x;p.z=z}
      }
      p.angle=Math.atan2(horizontal,Math.abs(n.y))/rad
      if(horizontal>1e-4)p.azimuth=this.city.world.coords.trueBearing(pos.x,pos.z,Math.atan2(n.x,-n.z)/rad)
    }
    return p
  }
  inspect(p:Selection) {
    const {nav}=this
    // A ray may strike a projecting luminaire. Inspection refers to the base.
    // A measurement that bypasses the inspector still uses the exact click.
    if(p.post)p={post:p.post,x:p.post.x,z:p.post.z}
    this.target=p
    const {x,z}=p
    const {gps:g,structure:b,street,water,ground,floor,road,roof,paving,cover,shape,bend}=nav.survey.inspect(x,z)
    const w=this.city.world
    const landmark=p.site?guide[p.site]:undefined
    const front=b&&!landmark?frontage(w,b):undefined
    const address=front?.street?.name||street?.road.name||''
    const view=this.frontView=b&&front?facadeView(nav.survey,b,nav.camera.aspect,this.city.streets.poles):undefined
    const at=view?w.coords.gps(view.x,view.z):g
    const heading=view?w.coords.trueBearing(view.x,view.z,view.yaw):w.coords.trueBearing(x,z,nav.bearing)
    const lamp=p.post&&postInfo(w,p.post)
    const tag=lamp?'Iluminação viária':landmark?'Visita · '+landmark.area:b?'Edificação':water?'Hidrografia':paving>=0?'Via pública':'Terreno'
    const title=b?.name || (b&&styles[b.kind])||water?.name||(water?'Lagoa':address)||'Ponto selecionado'
    const score=ground.slope>.01?' · '+cardinal(ground.downhill):''
    const surface=cover?(cover.vegetation>.55?'Vegetação':cover.earth>.55?'Terra exposta':
      cover.paving>.55?'Piso construído':'Mista'):undefined
    const feature=lamp?[
      row('Posição da base',lamp.source),
      lamp.records?row('Registros agrupados',String(lamp.records)):'',
      row('Altura no modelo',num(lamp.height,2)+' m'),
      row('Altura da luminária',num(lamp.armHeight,2)+' m'),
      row('Alcance do braço',num(lamp.reach,2)+' m'),
      row('Azimute',num(lamp.bearing)+'°'+(lamp.dual?' e '+num((lamp.bearing+180)%360)+'°':'')),
      lamp.records?`<a class="link" target="_blank" rel="noopener" href="${inventoryURL}">Cadastro municipal de 2024 ${icon('external',15)}</a>`:''
    ].join(''):b&&roof&&shape?[
      view?`<div class="row action">${button('facade','walk','Ver fachada','control')}</div>`:'',
      row('Uso provável',styles[b.kind]),
      front?.activity?row('Indício em 2022 · IBGE',activities[front.activity]):'',
      front?row(front.street?'Frente estimada':'Face para o pátio',num(front.width)+' m · '+num(front.bearing,0)+'° '+cardinal(front.bearing)):'',
      row('Área da projeção',num(shape.footprint,0)+' m²'),
      row('Retângulo envolvente',num(shape.length)+' × '+num(shape.width)+' m'),
      row('Área do telhado',num(shape.cover,0)+' m²'),
      row('Volume sobre o solo',num(shape.cubic,0)+' m³'),
      row('Altura de referência',num(b.height)+' m'),
      row('Inclinação no telhado',num(roof.degrees)+'°'),
      row('Contorno',sources[b.source]),row('Altura',origins[b.origin])
    ].join(''):water?[
      row('Espelho d’água',num(water.area/10000,2)+' ha'),row('Nível no modelo',num(water.level+w.meta.origin[2])+' m'),
      row('Contorno','OpenStreetMap')
    ].join(''):street&&road?[
      paving>=0?row('Superfície',pavement[paving]):'',
      row('Via mais próxima',roadTypes[street.road.kind]),
      row('Distância ao eixo',dist(street.at.distance)),
      row('Largura adotada',num(street.road.width)+' m'),
      row('Azimute geográfico',num(road.azimuth)+'° · '+cardinal(road.azimuth)),
      row('Rampa nessa direção',num(road.slope)+'% · '+num(road.degrees)+'°'),
      row('Trecho amostrado',num(road.flat)+' m'),
      row('Caimento lateral',num(Math.abs(road.crossfall))+'%'),
      bend?row('Curva em '+num(bend.span,0)+' m',bend.radius===null?'Quase reto':num(Math.abs(bend.turn))+'° à '+(bend.turn>0?'direita':'esquerda')):'',
      bend?.radius?row('Raio local aproximado',dist(bend.radius)):''
    ].join(''):''
    const coords=g.lat.toFixed(6)+', '+g.lon.toFixed(6)
    const h=water?water.level+w.meta.origin[2]:floor
    return `<div class="inspection"><div class="header"><span class="mini-kicker">${tag}</span>${close}</div>
      <h2>${esc(lamp?lamp.dual?'Poste de dois braços':'Poste de iluminação':landmark?.name??title)}</h2>
      ${lamp?.road?`<p>${esc(lamp.road)}</p>`:address&&b?`<p>${esc(address)}</p>`:''}
      <button class="gps-copy" data-act="copy" title="Copiar coordenadas">${coords} ${icon('copy',14)}</button>
      ${metrics(water?'Cota da água':'Altitude do solo',num(h)+' m',water?'Superfície':'Inclinação do solo',water?'Plana':num(ground.degrees)+'°')}
      ${water?'':row('Declive do terreno',num(ground.slope)+'%'+score)}
      ${surface&&!landmark?row('Cobertura estimada',surface):''}
      ${landmark&&p.y!==undefined?`<p>${esc(landmark.summary)}</p>
        ${row('Cota no ponto clicado',num(w.meta.origin[2]+p.y,2)+' m')}
        ${row(water?'Sobre a água':'Sobre o terreno',num(w.meta.origin[2]+p.y-floor,2)+' m')}
        ${p.angle===undefined?'':row('Inclinação da face',num(p.angle)+'°')}
        ${p.azimuth===undefined?'':row('Normal visível',num(p.azimuth)+'° · '+cardinal(p.azimuth))}
        ${row('Acesso no modelo',esc(landmark.access))}
        <a target="_blank" rel="noopener" class="link" href="${landmark.source}">Consultar referência ${icon('external',14)}</a>`:feature}
      <div class="rule"></div>
      <p>${lamp?'As coordenadas indicam a base no mapa. Altura, braço e tipo de luminária são estimativas para a cena.':landmark?esc(landmark.description):b?'Medidas do modelo. O volume considera o terreno inclinado, os pátios e o telhado. Alturas e acabamentos são aproximados.':water?'A superfície é nivelada pelo contorno. A profundidade do lago não foi medida.':'Relevo de ~30 m, interpolado em malha de 8 m. Rampas e curvas estimadas no sentido do eixo mapeado.'}</p>
      ${landmark?`<div class="row action">${button('stop-at:'+landmark.stops[0],'book','Visitar no roteiro','control')}</div>`:''}
      <div class="row action">${button('stand','walk','A pé aqui','control')}${button('around','orbit','Orbitar')}</div>
      <div class="row action">${button('start-line','ruler','Medir daqui')}${button('point-file','download','GeoJSON')}</div>
      <a target="_blank" rel="noopener" class="link" href="${streetUrl(at.lat,at.lon,heading,view?.pitch)}">${view?'Comparar no Street View':'Abrir no Street View'} ${icon('external',14)}</a></div>`
  }
  report(){
    this.measure=section(this.city.world,this.path)
    const {horizontal,total,ascent,descent,delta,peak,degrees}=this.measure
    return `<div class="measuring">${heading('Perfil do terreno')}
      <p>${this.path.length<1?'Clique no terreno para definir o primeiro ponto.':this.path.length===1?'Clique em outro ponto para medir o trecho.':'Clique para adicionar outro ponto ou arraste para ajustar a câmera.'}</p>
      ${this.path.length<2?'':`
        ${metrics('Sobre a superfície',dist(total),'Desnível',num(delta)+' m')}
        <canvas id="profile-chart" aria-label="Gráfico da altitude ao longo do traçado"></canvas>
        ${row('Distância horizontal',dist(horizontal))}
        ${row('Ângulo entre as pontas',num(degrees)+'°')}
        ${row('Acumulado','↗ '+num(ascent)+' m &nbsp; ↘ '+num(descent)+' m')}
        ${row('Maior rampa',num(peak)+'%')}
        <div class="row action">${button('section-file','download','Salvar GeoJSON','control')}</div>`}
      <div class="row action">${button('undo','undo','Desfazer')}${button('reset-path','cross','Limpar')}</div>
      <div class="rule"></div>
      <p>O perfil segue o terreno e a superfície da água. As cotas são aproximadas, com base no GEDTM30.</p>
    </div>`
  }
  chart(){
    const canvas=document.getElementById('profile-chart') as HTMLCanvasElement|null
    if(!canvas||!this.measure)return
    const {c,width,height}=canvasSize(canvas)
    const {horizontal,samples:p}=this.measure
    if(!p.length||horizontal<=0)return
    let high=-Infinity,low=Infinity
    for(const {h} of p){high=Math.max(high,h);low=Math.min(low,h)}
    const bottom=height-18,top=12
    const first=8,last=width-61
    c.textBaseline='middle';c.font='540 10px Grotesk'
    c.strokeStyle='#ffffff29';c.fillStyle='#a7c3c1'
    for(const y of [top,bottom]){
      c.beginPath();c.moveTo(first,y);c.lineTo(last,y);c.stroke()
      c.fillText(num(y===top?high:low)+' m',last+6,y)
    }
    const gradient=c.createLinearGradient(0,top,0,bottom)
    gradient.addColorStop(0,'#9cedce61');gradient.addColorStop(1,'#9cedce03')
    c.beginPath();c.lineWidth=1.8;c.strokeStyle='#9cedce'
    for(const [i,q] of p.entries()){
      const x=first+(last-first)*q.s/horizontal
      const y=bottom-(bottom-top)*((q.h-low)/Math.max(.08,high-low))
      if(i)c.lineTo(x,y)
      else c.moveTo(x,y)
    }
    c.stroke();c.lineTo(last,bottom);c.lineTo(first,bottom);c.closePath()
    c.fillStyle=gradient;c.fill()
  }
  export(line=false){
    const {world:w}=this.city
    const gps=(p:XZ,h?:number)=>{
      const g=w.coords.gps(p.x,p.z)
      return [g.lon,g.lat,...(h===undefined?[]:[h])]
    }
    if(line&&this.measure){
      const {samples,horizontal,total,ascent,descent,peak,delta,degrees}=this.measure
      const feature={type:'Feature',geometry:{type:'LineString',coordinates:samples.map(p=>gps(p))},
        properties:{distancia_m:total,horizontal_m:horizontal,subida_m:ascent,descida_m:descent,rampa_max_percent:peak,
          desnivel_m:delta,inclinacao_graus:degrees,cotas_aproximadas_m:samples.map(p=>+p.h.toFixed(3)),origem:'GEDTM30, malha de 8 m'}}
      download('perfil-lagoa-santa.geojson',JSON.stringify(feature))
    }else if(this.target){
      const p=this.target,info=this.nav.survey.inspect(p.x,p.z)
      if(p.post){
        const q=postInfo(w,p.post)
        const properties={via:q.road,origem:q.source,registros_ip:q.records,altura_m:q.height,altura_luz_m:q.armHeight,
          cota_base_m:q.y+w.meta.origin[2],alcance_m:q.reach,azimute_braco:q.bearing,bracos:q.dual?2:1,
          xyz_local:[q.x,q.y,q.z],referencia:q.records?inventoryURL:undefined,
          atribuicao:'Lagoa Santa em 3D · representação virtual estimada · © OpenStreetMap contributors · ODbL 1.0'}
        download('lagoa-santa-poste.geojson',JSON.stringify({type:'Feature',geometry:{type:'Point',coordinates:gps(p)},properties}))
        return
      }
      const landmark=p.site?guide[p.site]:undefined
      if(landmark&&p.y!==undefined){
        // Preserve WGS84 longitude/latitude. Model elevations have a local
        // datum and do not belong in an ellipsoidal GeoJSON altitude.
        const props={id:p.site,nome:landmark.name,referencia:landmark.source,
          utm23s:[p.x+w.meta.origin[0],w.meta.origin[1]-p.z],xyz_local:[p.x,p.y,p.z],
          cota_modelo_m:w.meta.origin[2]+p.y,cota_base_m:info.floor,altura_sobre_base_m:w.meta.origin[2]+p.y-info.floor,
          inclinacao_face_graus:p.angle,azimute_normal_visivel_graus:p.azimuth,
          origem:'Reconstrução 3D aproximada. O ponto refere-se à face selecionada no modelo.',
          atribuicao:'© OpenStreetMap contributors, Overture Maps Foundation, Google Research, Microsoft · ODbL 1.0'}
        download('lagoa-santa-'+p.site+'.geojson',JSON.stringify({type:'Feature',geometry:{type:'Point',coordinates:gps(p)},properties:props}))
        return
      }
      const b=info.structure,a=b||info.water
      const geometry=a?{type:'Polygon',coordinates:[a.xy,...a.holes].map(r=>{
        const coords:number[][]=[]
        for(let i=r.length-2;i>=0;i-=2)coords.push(gps({x:r[i],z:r[i+1]}))
        coords.push(coords[0])
        return coords
      })}:{type:'Point',coordinates:gps(p)}
      const face=b&&frontage(w,b)
      const props={nome:a?.name||face?.street?.name||info.street?.road.name,utm23s:[p.x+w.meta.origin[0],w.meta.origin[1]-p.z],
        frente_m:face?.width,azimute_frente_graus:face?.bearing,via_frente:face?.street?.name,
        atividade_provavel_2022:face?.activity&&activities[face.activity],
        fonte_atividade:face?.activity&&'IBGE CNEFE 2022 · associação espacial estimada',
        superficie_m:info.floor,declive_percentual:info.water?0:info.ground.slope,id:b?.uid??info.water?.id,
        altura_m:b?.height,origem_altura:b&&origins[b.origin],origem:b?sources[b.source]:info.water?'OpenStreetMap':'GEDTM30',
        area_m2:info.shape?.footprint,telhado_m2:info.shape?.cover,volume_modelo_m3:info.shape?.cubic,
        pesos_visuais:info.cover&&{vegetacao:info.cover.vegetation,terra:info.cover.earth,piso:info.cover.paving},
        fonte_cobertura:info.cover&&'Estimativa visual · INPE CBERS-4A WPM 23/07/2026 e CHMv2, Meta e WRI · CC BY 4.0',
        azimute_via_graus:info.road?.azimuth,rampa_via_percent:info.road?.slope,raio_curva_m:info.bend?.radius,
        atribuicao:'© OpenStreetMap contributors, Overture Maps Foundation, Google Research, Microsoft · ODbL 1.0'}
      download('lagoa-santa.geojson',JSON.stringify({type:'Feature',geometry,properties:props}))
    }
  }
  draw(camera:PerspectiveCamera,mode:string){
    const show=mode==='inspect'&&this.target||mode==='measure'&&this.path.length
    if(!show&&!this.drawing)return
    const {c,width,height}=canvasSize(this.guide)
    c.clearRect(0,0,width,height)
    this.drawing=!!show
    if(!show)return
    const w=this.city.world
    const project=(p:XZ)=>{
      const hit=mode==='inspect'?this.target?.y:undefined
      const h=hit??(mode==='inspect'&&this.city.layers.buildings&&!this.city.u.uPhotoMix.value?
        this.nav.survey.surface(p.x,p.z)+.26:w.floor(p.x,p.z)+.26)
      const q=this.projection.set(p.x,h,p.z).project(camera)
      if(q.z>1||q.z< -1)return
      return {x:width*(q.x+1)*.5,z:height*(1-q.y)*.5}
    }
    const points=mode==='measure'?this.path:[this.target!]
    if(mode==='measure'&&this.measure){
      c.lineJoin='round';c.lineCap='round'
      c.beginPath()
      let start=true
      for(const t of this.measure.samples){
        const p=project(t)
        if(!p){start=true;continue}
        if(start)c.moveTo(p.x,p.z)
        else c.lineTo(p.x,p.z)
        start=false
      }
      c.lineWidth=5;c.strokeStyle='#0b202aab';c.stroke()
      c.lineWidth=2.5;c.strokeStyle='#ffda86';c.stroke()
    }
    for(const t of points){
      const p=project(t)
      if(!p)continue
      c.beginPath();c.arc(p.x,p.z,6,0,Math.PI*2)
      c.shadowColor='#0008';c.shadowBlur=7
      c.fillStyle='#ffcf73';c.strokeStyle='#fffef8';c.lineWidth=2.5;c.fill();c.stroke();c.shadowBlur=0
      c.beginPath();c.arc(p.x,p.z,13,0,Math.PI*2);c.strokeStyle='#ffde9a99';c.lineWidth=1.6;c.stroke()
    }
  }
}
