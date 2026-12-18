import test from 'node:test'
import assert from 'node:assert/strict'
import { localWorld } from '../tools/local.ts'
import { Survey, grade, circuitProfile, section, streetGrade } from '../src/world/survey.ts'
import { along, lengths, rad } from '../src/world/geo.ts'
import { walkLevel } from '../src/navigation/walk.ts'
import { duration, film, shotTime, take } from '../src/navigation/film.ts'
import { fairPlan } from '../src/world/fair.ts'
import { collisionTile } from '../src/world/collision.ts'
import { sectors } from '../src/render/city.ts'
import { pavingLifts } from '../src/world/data.ts'
import { Observer, neutral } from '../src/navigation/observer.ts'
import { Index, featured, home } from '../src/navigation/places.ts'
import { loadLocation, shareLocation } from '../src/navigation/links.ts'

import { itinerary, nearestStop, nextStop, stopIndex } from '../src/navigation/itinerary.ts'

const w=await localWorld(),survey=new Survey(w)

test('apresentação de 90 s entrega a câmera ao visitante em cada quadro',()=>{
  const nav=new Observer(w)
  nav.resize(1920,1080)
  assert.equal(duration,90)
  for(let i=0;i<film.length;i++){
    for(let n=0;n<60*shotTime;n++){
      const old=nav.eye.clone(),f=take(nav,i*shotTime+n/60)
      const {view:v,shot}=f
      assert.equal(f.index,i)
      assert.ok(Math.hypot(nav.eye.x-v.x,nav.eye.z-v.z)<.0001,shot.title)
      assert.equal(nav.level,v.level??'')
      if(v.mode==='walk'){
        assert.ok(nav.survey.canStand(v.x,v.z,.285,nav.level))
        assert.ok(Math.abs(nav.altitude-1.72)<.00001)
        if(n)assert.ok(old.distanceTo(nav.eye)<.1,shot.title)
      }else{
        assert.ok(Math.abs(nav.altitude-v.distance)<.0001,shot.title)
        assert.ok(nav.eye.y-nav.survey.surface(v.x,v.z)>.71,shot.title)
      }
    }
  }
  assert.equal(take(nav,duration+999).time,90)
  assert.equal(take(nav,Number.NaN).time,0)
})

test('a feira de domingo pode desaparecer sem deixar toldos nem colisões na avenida',()=>{
  const nav=new Observer(w),s=nav.survey
  const {slots,point,length}=fairPlan(w)
  assert.ok(length>249&&length<251)
  assert.equal(slots.filter(p=>p.food).length,15)
  assert.equal(slots.filter(p=>!p.food).length,90)
  const tile=sectors(w,256).find(t=>t.x<=-329&&t.x+256> -329&&t.z<=-1199&&t.z+256> -1199)!
  assert.equal(s.fair,true)
  for(const fair of [true,false]){
    s.fair=fair
    const data=collisionTile(w,tile,{buildings:false,landmarks:true,roads:false,terrain:false,fair})
    assert.equal(data.ranges.some(r=>r.id==='feira'),fair)
    const params=new URL(shareLocation(nav,10)).searchParams
    assert.equal(loadLocation(params,w).fair,fair)
    for(const {m,side} of slots){
      const a=point(m,side*1.774),c=point(m),h=s.landmark(a.x,a.z)
      assert.equal(s.canStand(a.x,a.z),!fair)
      assert.ok(s.canStand(c.x,c.z,.83))
      if(fair)assert.ok(h?.key==='feira'&&h.elevation>s.floor(a.x,a.z)+2.3)
      else assert.equal(h,undefined)
    }
  }
})

test('o roteiro tem uma câmera única em cada parada, com acesso de ida e volta',()=>{
  const nav=new Observer(w)
  assert.equal(new Set(itinerary.map(v=>v.id)).size,itinerary.length)
  for(const [i,stop] of itinerary.entries()){
    const v=stop.place.view
    assert.equal(stopIndex(stop.id),i)
    assert.equal(nearestStop(v)?.id,stop.id)
    assert.equal(nextStop(nextStop(i,1),-1),i)
    nav.go(v,false)
    if(v.mode==='walk')assert.ok(Math.abs(nav.altitude-1.72)<1e-5)
  }
  assert.equal(stopIndex('__proto__'),-1)
  assert.equal(nextStop(itinerary.length-1,1),0)
})

test('um link restaura o ponto, o modo, os ângulos e a altura sem expor caminhos locais',()=>{
  const nav=new Observer(w),second=new Observer(w)
  for(const p of featured){
    nav.go(p.view,false)
    const link=new URL(shareLocation(nav,17.1,true,true))
    assert.equal(link.protocol,'https:')
    const s=loadLocation(link.searchParams,w)
    assert.ok(s.view&&s.satellite&&s.contours)
    assert.equal(s.hour,17.1)
    second.go(s.view,false)
    assert.equal(nav.mode,second.mode)
    assert.ok(nav.eye.distanceTo(second.eye)<.04,p.name)
    assert.ok(Math.abs(nav.bearing-second.bearing)<.001)
    assert.ok(Math.abs(nav.pitch-second.pitch)<.001)
  }
  const invalid=loadLocation(new URLSearchParams('lat=-90&lon=4&rumo=nan&distancia=Infinity&hora=a'),w)
  assert.ok(!invalid.view&&!invalid.hour&&!invalid.yaw)
  nav.setMode('tour');nav.tour(4);nav.paused=true
  const tour=loadLocation(new URL(shareLocation(nav,11)).searchParams,w)
  assert.ok(tour.paused&&tour.tour&&Math.abs(tour.along!-nav.tourPosition)<.002)
  nav.photo(5);nav.comparing=true
  const photo=loadLocation(new URL(shareLocation(nav,11)).searchParams,w)
  assert.equal(photo.photo,5);assert.ok(photo.compare)
})

test('inclinação, vetor normal e sentido de queda das duas faces da célula',()=>{
  const g=w.terrain
  for(let x=-4479.32;x<4478;x+=173.19)for(let z=-2687.15;z<2687;z+=163.16){
    if(Math.abs((x-z)/8-Math.round((x-z)/8))<.00003)continue
    const sample=grade(g,x,z)
    assert.ok(Math.abs(sample.normal.length()-1)<1e-7)
    assert.ok(sample.downhill>=0&&sample.downhill<360)
    const d=sample.downhill*rad,r=.00001
    const delta=g.y(x,z)-g.y(x+Math.sin(d)*r,z-Math.cos(d)*r)
    assert.ok(Math.abs(delta/r-sample.slope/100)<.0001)
    assert.ok(Math.abs(Math.cos(sample.degrees*rad)-sample.normal.y)<1e-7)
  }
})

test('os pisos dos marcos respeitam o perfil de todas as superfícies das vias',()=>{
  for(const p of w.paving)if(p.kind!==6){
    const {indices:t,coords:v}=p
    for(let i=0;i<t.length;i+=3){
      let x=p.x,z=p.z
      for(let j=0;j<3;j++){x+=v[2*t[i+j]]/300;z+=v[1+2*t[i+j]]/300}
      const level=survey.access.height(x,z)
      if(Number.isFinite(level))assert.ok(level-w.terrain.y(x,z)-pavingLifts[p.kind]<1e-5,
        `Interferência no pavimento ${p.kind} em ${x}, ${z}`)
    }
  }
})

test('colisão de passeio e asfalto coincide com o centro de milhares de triângulos desenhados',()=>{
  let n=0
  for(const p of w.paving)if(p.kind!==6){
    const {indices:t,coords:v}=p
    for(let i=0;i<t.length;i+=57){
      let x=p.x,z=p.z
      for(let j=0;j<3;j++){x+=v[2*t[i+j]]/300;z+=v[1+2*t[i+j]]/300}
      assert.equal(survey.pavingAt(x,z),p.kind)
      if(!w.lake(x,z))assert.ok(Math.abs(survey.floor(x,z)-w.terrain.y(x,z)-pavingLifts[p.kind])<1e-5)
      n++
    }
  }
  assert.ok(n>45000)
  const point=survey.inspect(-1940.31,1026.12)
  assert.equal(point.paving,0)
  assert.ok(point.road!.bearing>26&&point.road!.bearing<30)
  assert.ok(Math.abs(streetGrade(w,point.street!.road,point.street!.at.at).degrees)<14)
})

test('margens, ilhas e perfis respeitam o plano da água',()=>{
  let checks=0
  for(const lake of w.lakes)for(const ring of [lake.xy,...lake.holes]){
    const p=ring.concat(ring.slice(0,2))
    const d=lengths(p)
    for(let s=0;s<d.at(-1)!;s+=.91){
      const {x,z}=along(p,d,s)
      assert.ok(w.terrain.y(x,z)<lake.level, lake.id)
      checks++
    }
  }
  assert.ok(checks>10000)
  const water=section(w,[{x:-595,z:-268},{x:-250,z:-358}])
  assert.equal(water.peak,0)
  assert.equal(water.ascent,0)
  assert.ok(water.samples.every(p=>p.h===738))
  const crossing=section(w,[{x:-1700,z:-275},{x:200,z:-275}])
  assert.ok(crossing.samples.filter(p=>p.h===738).length>80)
  assert.ok(crossing.total>crossing.horizontal)
  assert.ok(Math.abs(crossing.ascent-crossing.descent-crossing.delta)<1e-6)
})

test('voltas a pé pelas duas lagoas seguem o pavimento, com câmeras e links retomáveis',()=>{
  const nav=new Observer(w)
  const loops=nav.rides.filter(t=>!t.walk)
  assert.deepEqual(loops.map(t=>t.id),['central','calcada','olhos','recanto'])
  for(const ride of loops){
    nav.startRide(ride.id)
    nav.tourPosition=36.738
    nav.tour(0,true)
    const link=loadLocation(new URL(shareLocation(nav,13)).searchParams,w)
    assert.ok(link.tour&&link.ride===ride.id)
    assert.ok(Math.abs(link.along!-36.738)<.0011)
    if(!ride.onFoot)continue
    const {path,distance,length}=ride
    assert.deepEqual(path.slice(0,2),path.slice(-2))
    assert.ok(ride.id==='calcada'?length>6400&&length<6600:length>1860&&length<1990)
    let prior=NaN
    for(let d=0;d<length;d+=.2){
      const {x,z}=along(path,distance,d)
      assert.ok(nav.survey.canStand(x,z),`${ride.id} · obstáculo em ${d.toFixed(1)} m`)
      assert.ok([0,3].includes(nav.survey.pavingAt(x,z)),`${ride.id} · sem piso em ${d.toFixed(1)} m`)
      const y=nav.survey.floor(x,z)
      if(Number.isFinite(prior))assert.ok(Math.abs(prior-y)<.18)
      prior=y
    }
    nav.tourPosition=length-.20;nav.tour(0,true);nav.tour(.15)
    assert.ok(nav.tourPosition<.15)
    assert.ok(Math.abs(nav.altitude-1.72)<.1)
    nav.update(.016,{...neutral,forward:1})
    assert.equal(nav.mode,'walk')
  }
  nav.startRide('fora')
  assert.equal(nav.ride.id,'central')
})

test('caminhadas pelos marcos mantêm os pés no piso e terminado o trajeto permitem caminhar livremente',()=>{
  const nav=new Observer(w)
  const walks=nav.rides.filter(t=>t.walk)
  assert.ok(walks.length>=17)
  assert.equal(new Set(nav.rides.map(r=>r.id)).size,nav.rides.length)
  for(const ride of walks){
    nav.startRide(ride.id)
    assert.equal(nav.tourPosition,0)
    assert.ok(itinerary.some(p=>p.key===ride.walk!.site))
    assert.ok(ride.length>=10&&(ride.id==='topo'?ride.length<3700:ride.length<500))
    // 5 mm spacing catches seams at portals and between curved treads that a
    // character advancing in 10 cm increments can skip altogether.
    let prev=nav.eye.y-1.72
    for(let i=0;i<=Math.ceil(ride.length/.005);i++){
      const d=Math.min(ride.length,i*.005)
      const {x,z}=along(ride.path,ride.distance,d)
      const level=walkLevel(ride.walk!,d)
      const floor=nav.survey.floor(x,z,level)
      if(!nav.survey.canStand(x,z,.285,level)||Math.abs(prev-floor)>.251)
        assert.fail(ride.id+' a '+d.toFixed(3)+' m, salto de '+(floor-prev).toFixed(3))
      prev=floor
    }
    nav.seek(ride.length*.635)
    nav.togglePause()
    const pos=nav.eye.clone(),angle=nav.yaw
    nav.tour(.08)
    assert.ok(nav.eye.distanceTo(pos)<1e-5)
    const params=new URL(shareLocation(nav,11.05)).searchParams
    const link=loadLocation(params,w)
    assert.ok(link.tour&&link.ride===ride.id&&link.paused)
    nav.startRide(link.ride)
    nav.seek(link.along!)
    assert.ok(nav.eye.distanceTo(pos)<.0025)
    assert.ok(Math.abs(nav.yaw-angle)<.015)
    nav.seek(0)
    let t=0
    const maxTime=240+ride.length/ride.walk!.pace
    while(t++<maxTime/.05&&!nav.finished){
      const prev=nav.eye.clone(),a=nav.yaw,p=nav.pitch
      nav.tour(.05)
      assert.ok(nav.eye.distanceTo(prev)<.219,ride.id)
      assert.ok(Math.hypot(nav.pitch-p,nav.yaw-a)<.081,ride.id)
      assert.ok(Math.abs(nav.altitude-1.72)<.121)
    }
    assert.ok(nav.finished&&nav.paused,ride.id)
    const end=nav.eye.clone()
    nav.tour(.043)
    assert.ok(nav.eye.distanceTo(end)<1e-6)
    nav.jump()
    assert.ok(nav.tourPosition===0&&!nav.paused)
    nav.seek(ride.length*.621)
    const level=walkLevel(ride.walk!,nav.tourPosition)
    nav.spin(.17,.64)
    const eye=nav.eye.clone()
    const orientation=nav.camera.quaternion.clone(),fov=nav.camera.fov
    nav.update(.016,{...neutral,forward:1})
    assert.equal(nav.mode,'walk')
    assert.equal(nav.level,level)
    assert.ok(nav.eye.distanceTo(eye)<.189)
    assert.ok(nav.camera.quaternion.angleTo(orientation)<1e-6,ride.id)
    assert.equal(nav.camera.fov,fov)
  }
})

test('Topo do Mundo liga as duas estradas pela encosta e permite retomar cada etapa no perfil',()=>{
  const nav=new Observer(w)
  nav.startRide('topo')
  const {path,distance,length,stages}=nav.ride
  assert.equal(stages?.length,8)
  assert.ok(Math.abs(length-3681.038)<12)
  const profile=section(w,distance.map((_,i)=>({x:path[2*i],z:path[2*i+1]})))
  assert.ok(profile.total>3685&&profile.total<3695)
  assert.ok(profile.ascent>160&&profile.ascent<174)
  assert.ok(profile.descent>118&&profile.descent<131)
  assert.ok(profile.peak<32)
  assert.ok(Math.abs(Math.max(...profile.samples.map(p=>p.h))-954)<1)
  for(let d=0;d<=length;d+=.18){
    const {x,z}=along(path,distance,d)
    const kind=survey.pavingAt(x,z)
    assert.ok(kind===0||kind===2,'Piso da trilha a '+d.toFixed(2)+' m')
  }
  const fork=along(path,distance,stages![3].at)
  assert.ok(Math.hypot(path.at(-2)!-fork.x,path.at(-1)!-fork.z)<12)
  nav.paused=true
  for(const [i,mark] of stages!.entries()){
    nav.spin(1.23,.54)
    nav.seekStage(i)
    assert.equal(nav.tourPosition,mark.at)
    assert.ok(nav.paused&&survey.canStand(nav.eye.x,nav.eye.z))
    if(i===4)assert.ok(Math.abs(nav.bearing-269)<2.1)
  }
  nav.speed=nav.maxSpeed
  assert.equal(nav.speed,16)
  const link=loadLocation(new URL(shareLocation(nav,14.91)).searchParams,w)
  assert.ok(link.ride==='topo'&&link.paused&&link.speed===16)
  nav.seek(0);nav.togglePause()
  for(let i=0;i<144*20&&!nav.finished;i++)nav.tour(.05)
  assert.ok(nav.finished&&nav.paused)
  nav.startRide('crista')
  assert.equal(nav.speed,4)
  assert.equal(nav.ride.stages?.length,4)
  assert.equal(survey.landmark(4275.626,-171.938)?.key,'topo')
  assert.equal(survey.canStand(4275.626,-171.938),false)
})

test('o corte da estrada LGT-305 reduz a queda lateral e mantém a descida da serra',()=>{
  const east=w.roads.find(p=>p.id===182612611)!
  assert.equal(east.width,7.8)
  const cross:number[]=[]
  for(let d=0;d<east.length;d+=2.4){
    cross.push(Math.abs(streetGrade(w,east,d).crossfall))
  }
  cross.sort((a,b)=>a-b)
  assert.ok(cross[Math.floor(cross.length*.5)]<5)
  assert.ok(cross[Math.floor(cross.length*.95)]<9)
  assert.ok(cross.at(-1)!<18)
  const start=along(east.xy,east.distance,0),ridge=along(east.xy,east.distance,554)
  assert.ok(w.floor(ridge.x,ridge.z)-w.floor(start.x,start.z)>14)
})

test('orla completa sem trechos submersos, circuito fechado e passeio contínuo',()=>{
  const p=circuitProfile(w)
  assert.ok(p.total>=6496&&p.total<=6501)
  assert.ok(p.samples.every(a=>a.h>738))
  assert.ok(p.peak<12)
  assert.ok(Math.abs(p.ascent-p.descent)<1e-5)
  const nav=new Observer(w)
  nav.setMode('tour')
  nav.tourPosition=nav.length-.2
  nav.tour(1/20)
  assert.ok(nav.tourPosition>0&&nav.tourPosition<1)
  nav.jump()
  const s=nav.tourPosition
  nav.tour(1)
  assert.equal(nav.tourPosition,s)
  nav.jump()
  for(let n=0;n<1420;n++) {
    nav.tour(.3)
    assert.ok(nav.altitude>=1.29)
    assert.ok(Number.isFinite(nav.camera.matrixWorld.determinant()))
  }
})

test('entrada a pé só em solo livre, salto e limites do voo',()=>{
  const nav=new Observer(w)
  for(const p of [{x:-595,z:-268},...w.buildings.filter(b=>b.source===3)]){
    assert.ok(!survey.canStand(p.x,p.z))
    nav.setMode('walk',p)
    nav.complete()
    assert.ok(survey.canStand(nav.eye.x,nav.eye.z))
  }
  const y=nav.eye.y
  nav.jump()
  for(let i=0;i<23;i++)nav.update(1/60,neutral)
  assert.ok(nav.eye.y>y+.7)
  for(let i=0;i<100;i++)nav.update(1/60,neutral)
  assert.ok(Math.abs(nav.eye.y-y)<1e-6)
  for(let i=0;i<100;i++)nav.update(.05,{...neutral,forward:1,boost:true})
  assert.ok(survey.canStand(nav.eye.x,nav.eye.z))
  nav.setMode('fly')
  nav.pan(1e5,-1e4)
  assert.ok(Math.abs(nav.eye.x)<4480&&Math.abs(nav.eye.z)<2688)
  assert.ok(nav.altitude>=.68)
})

test('busca por GPS, ruas e pontos de interesse, 360° e retorno',()=>{
  const nav=new Observer(w),index=new Index(w)
  assert.equal(index.search('MG-010 Francisco Botelho')[0].id,'mg')
  assert.ok(index.search('getulio vargas').some(p=>p.id==='orla'))
  for(const text of ['-19.651771, -43.9077683','-19,651771; -43,9077683']){
    const match=index.search(text)[0]
    assert.ok(match&&Math.abs(match.view.x+1940.31)<.02)
  }
  assert.equal(index.search('-15.61234, -45.4321').length,0)
  for(const a of featured){
    nav.go(a.view,true)
    nav.complete()
    assert.ok(nav.altitude>0)
  }
  nav.go(home,false)
  nav.photo(-1)
  assert.equal(nav.photoIndex,w.panoramas.length-1)
  nav.photo(0)
  assert.equal(nav.photoIndex,0)
  assert.ok(Math.abs(nav.bearing-w.panoramas[0].yaw)<.01)
  nav.leavePhoto()
  assert.equal(nav.mode,home.mode)
  assert.equal(nav.focus.x,home.x)
})
