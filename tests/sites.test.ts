import test from 'node:test'
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { localWorld } from '../tools/local.ts'
import { collisionTile } from '../src/world/collision.ts'
import { sectors } from '../src/render/city.ts'
import { iateWalk } from '../src/render/sites/iate.ts'
import { sites } from '../src/render/sites/index.ts'
import { parishPoint } from '../src/render/sites/sebastiao.ts'
import { socorroPoint } from '../src/render/sites/socorro.ts'
import { gatePoint } from '../src/render/sites/socorro-yard.ts'
import { chapelPoint } from '../src/render/sites/rosario.ts'
import { gardenPoint } from '../src/render/sites/necropolis.ts'
import { felipePoint } from '../src/render/sites/felipe.ts'
import { hortoPoint } from '../src/render/sites/horto.ts'
import { towerPoint } from '../src/render/sites/uaiffel.ts'
import { jetPoint } from '../src/render/sites/ppsma.ts'
import { marketPoint } from '../src/render/sites/mercadao.ts'
import { archaeologyPoint } from '../src/render/sites/caale.ts'
import { plazaPoint } from '../src/render/sites/floriano.ts'
import { stadiumPoint } from '../src/render/sites/estadio.ts'
import { arenaGrade, arenaPoint } from '../src/render/sites/tricolor.ts'
import { cantinaPoint } from '../src/render/sites/don-biondini.ts'
import { grillPoint } from '../src/render/sites/na-brasa.ts'
import { preferidoPoint } from '../src/render/sites/preferido.ts'
import { daherPoint } from '../src/render/sites/daher.ts'
import { hotelPoint } from '../src/render/sites/hotel-lund.ts'
import { ranchoPoint } from '../src/render/sites/rancho.ts'
import { florencaPoint } from '../src/render/sites/florenca-nilo.ts'
import { frontage } from '../src/world/frontage.ts'
import { mountCar } from '../src/world/vehicle.ts'
import { renataPoint } from '../src/render/sites/renata.ts'
import { martPoint } from '../src/render/sites/mart.ts'
import { cabanaPoint } from '../src/render/sites/cabana.ts'
import { bharPoint } from '../src/render/sites/bhar.ts'
import { beachPoint } from '../src/render/sites/areiao.ts'
import { courts } from '../src/render/sites/areiao-courts.ts'
import { plazaHeight, skatePoint } from '../src/render/sites/ninho.ts'
import { entryPoint } from '../src/render/sites/ninho-entry.ts'
import { sideEntry } from '../src/render/sites/ninho-yard.ts'
import { stationPoint, platformHeight } from '../src/render/sites/terminal.ts'
import { sand, synthetic, turf } from '../src/render/sites/football.ts'
import { picnicPoint } from '../src/render/sites/picnic.ts'
import { exercisePoint } from '../src/render/sites/recanto.ts'
import { spaPoint } from '../src/render/sites/esuites.ts'
import { mirrorLevel } from '../src/render/passes.ts'
import { sanctuaryPoint } from '../src/render/sites/dome.ts'
import { Batch, Frame, Mat } from '../src/render/batch.ts'
import { flag,rigFlag } from '../src/render/flag.ts'
import { biblePoint } from '../src/render/sites/biblia.ts'
import { planePoint, planeInset } from '../src/render/sites/aviaozinho.ts'
import { displayHeight, displayPitch, texan } from '../src/render/sites/texan.ts'
import { Access, Site } from '../src/render/sites/site.ts'
import { families, familyFor, familyKeys } from '../src/render/families.ts'
import { localLights } from '../src/render/local-lights.ts'
import { detailRanges } from '../src/render/visibility.ts'
import { Survey } from '../src/world/survey.ts'
import { along, Spatial } from '../src/world/geo.ts'
import { circuits } from '../src/navigation/rides.ts'
import { transPoint } from '../src/render/sites/atlantica.ts'
import { primePoint } from '../src/render/sites/lagoon.ts'
import { Observer, neutral } from '../src/navigation/observer.ts'
import { featured } from '../src/navigation/places.ts'
import { guide } from '../src/navigation/guide.ts'
import { walkLevel } from '../src/navigation/walk.ts'
import { replaced } from '../src/world/landmark-ids.ts'
import type { V } from '../src/render/batch.ts'

const w=await localWorld(),s=new Survey(w)
function route(axis:V[],max=.4,level=''){
  let last:number|undefined
  for(let i=1;i<axis.length;i++){
    const a=axis[i-1],b=axis[i]
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.10)
    for(let j=0;j<=n;j++){
      const x=a[0]+j/n*(b[0]-a[0]),z=a[2]+j/n*(b[2]-a[2]),y=s.floor(x,z,level)
      assert.ok(s.canStand(x,z,.285,level),`Bloqueio em ${x}, ${z}`)
      if(last!==undefined)assert.ok(Math.abs(y-last)<max,`Degrau em ${x}, ${z}`)
      last=y
    }
  }
}

test('a escada do Hotel Lund muda de piso nos dois sentidos durante a caminhada e a corrida',()=>{
  const nav=new Observer(w)
  const [x,,z]=hotelPoint(2.497,3.431)
  const [a,,b]=hotelPoint(2.497,2.431)
  const yaw=Math.atan2(a-x,z-b)*180/Math.PI
  for(const dt of [.01,1/60,.035,.048,.07])for(const boost of [false,true]){
    nav.go({mode:'walk',x,z,yaw,pitch:0,distance:1.72},false)
    const count=Math.ceil(11.33/(dt*(boost?6.83:2.92)))
    for(const forward of [1,-1]){
      let changes=0
      for(let j=0;j<count;j++){
        const prev=nav.level,height=nav.eye.y
        nav.update(dt,{...neutral,forward,boost})
        if(prev!==nav.level)changes++
        assert.ok(Math.abs(nav.eye.y-height)<.46)
      }
      assert.equal(changes,1)
      assert.equal(nav.level,forward>0?'piso-lund':'')
    }
    assert.ok(Math.hypot(nav.eye.x-x,nav.eye.z-z)<.01)
  }
  const [sx,,sz]=hotelPoint(-1.758,-4.396)
  for(const level of ['','piso-lund'])assert.ok(s.canStand(sx,sz,.285,level))
  assert.equal(s.walkLandmark(sx,sz,'')?.key,'farmelhor')
  assert.equal(s.walkLandmark(sx,sz,'piso-lund')?.key,'hotellund')
  assert.equal(s.landmark(sx,sz)?.key,'hotellund')
  const [u,,v]=hotelPoint(-1.693,-7.22),[i,,j]=hotelPoint(-1.692,-7.46)
  assert.equal(s.access.cross(u,v,i,j,''),'')
  assert.equal(s.access.cross(i,j,u,v,'piso-lund'),'piso-lund')
  assert.ok(s.floor(u,v,'piso-lund')-s.floor(u,v)>3.9)
  nav.startRide('hotellund')
  const at=nav.ride.walk!.floors![0].at
  for(const d of [at+.01,at-.01,nav.length,0,at]){
    nav.seek(d)
    assert.equal(nav.level,d<at?'':'piso-lund')
  }
  nav.setMode('walk')
  assert.equal(nav.level,'piso-lund')
})

test('o acesso da farmácia tem passagem pelas duas pontas das estantes e as ilhas de bombas são sólidas',()=>{
  const line=[[-1.811,3.287],[-1.811,-5.736],[-4.417,-5.736],[-4.417,-3.676],
    [-4.036,-1.788],[-4.036,-.862],[-1.816,-.811],[-1.816,1.017]].map(([x,z])=>hotelPoint(x,z))
  route(line,.17)
  route(line.reverse(),.17)
  for(const [a,b] of [[-3.175,-3.296],[-5.754,-3.296],[-3.489,-6.774],[-5.391,-.713],[1.695,-4.417],[3.29,-2.13]]){
    const [x,,z]=hotelPoint(a,b)
    assert.equal(s.canStand(x,z,.285),false)
  }
  for(const t of [-3.591,2.787])for(const u of [-3,0,3]){
    const [x,,z]=ranchoPoint(u,t)
    assert.equal(s.canStand(x,z,.285),false)
  }
  const lane=[ranchoPoint(6.731,-.646),ranchoPoint(-7.131,-.646)]
  route(lane,.075)
  route(lane.reverse(),.075)
})

test('a galeria da Nilo tem soleiras distintas e o fundo da Florença fica desimpedido',()=>{
  for(const [a,d,key] of [
    [21.708,-2.782,'brasilcacau'],[24.637,-3.422,'lagoacolchoes'],[31.461,-3.227,'boticarionilo'],
    [36.83,-4.746,'raphas'],[40.575,-4.274,'raphas'],[46.46,-5.445,'amigoecia'],
    [-16.071,-2.433,'florenca'],[-2.518,-2.434,'florenca'],[5.969,-15.713,'florenca']
  ] as const){
    const path=[florencaPoint(a,6.685),florencaPoint(a,d)]
    route(path,.159);route(path.reverse(),.159)
    const [x,,z]=florencaPoint(a,d)
    assert.equal(s.walkLandmark(x,z)?.key,key)
  }
  route([florencaPoint(2.15,-15.672),florencaPoint(17.83,-15.672)],.1)
  route([florencaPoint(18.06,4.461),florencaPoint(48.41,4.461)],.24)
  const annex=w.buildings.find(b=>b.uid==='2b64f55d-ede9-4b17-b14b-38fbcbbd1b40')!
  assert.ok(annex)
  assert.equal(frontage(w,annex),undefined)
  for(const [a,d] of [[-3.188,-3.845],[3.853,-3.41],[-17.353,-.933],[3.84,-11.87],[20.44,-.623],
    [28.659,-2.08],[32.574,-1.879],[38.362,-2.906],[45.376,-2.532]]){
    const [x,,z]=florencaPoint(a,d)
    assert.ok(!s.canStand(x,z),`Passagem indevida em ${a},${d}`)
  }
})

test('o carro na rampa da Florença assenta os quatro pneus sobre o pátio inclinado',()=>{
  const [x,,z]=florencaPoint(13.191,3.367),[a,,d]=florencaPoint(13.191,2.367)
  const h=(x:number,z:number)=>s.access.height(x,z)
  const car=mountCar(w,x,z,a-x,d-z,6,0,h)
  assert.ok(Math.abs(car.forward[1])>.028)
  for(const {contact:[u,y,v]} of car.wheels){
    assert.ok(Number.isFinite(y))
    assert.ok(Math.abs(y-h(u,v))<.00001)
  }
})

test('a Renata Móveis liga a calçada à sala de jantar e à cristaleira',()=>{
  const path=[[-7.75,4.83],[-1.19,4.331],[-1.08,-.721],[-1.08,-4.384],[2.417,-4.573],
    [3.8,-5.42],[2.382,-6.33],[2.386,-10.727],[6.013,-10.72],[7.68,-9.963]]
    .map(([s,t])=>renataPoint(s,t))
  route(path,.185)
  route(path.reverse(),.185)
  for(const [a,d] of [[1.096,.494],[-2.917,1.763],[3.876,-7.287],[3.867,-9.027],[7.505,-12.031],[9.54,.302]]){
    const [x,,z]=renataPoint(a,d)
    assert.ok(!s.canStand(x,z,.285),`Barreira ausente em ${a},${d}`)
  }
})

test('as quatro lojas da João Daher têm acessos distintos e ligados ao posto',()=>{
  const check=(a:number[][],step=.18)=>{
    const path=a.map(([s,t])=>daherPoint(s,t))
    route(path,step)
    route(path.reverse(),step)
  }
  check([[40,29.24],[40,61],[31,64],[32.8,73.8],[32.619,76.53],[27.41,77.291],
    [27.41,84.362],[27.41,79.694],[39.384,79.694],[39.398,84.934],[39.395,79.122],
    [40.556,78.102],[42.473,77.93],[42.473,71.321]])
  check([[9.04,29.155],[9.04,35.779],[9.779,37.71],[9.774,41.089]])
  check([[9.655,32.02],[19.872,32.02],[19.875,36.8],[20.157,42.489],[20.157,46.77],
    [11.776,46.77],[24.852,46.77],[32.134,46.77],[32.159,58.092],
    [39.675,58.059],[46.821,57.959],[46.824,35.177],[53.29,35.167]])
  for(const [a,d] of [[36.48,40.81],[43.43,52.67],[36.414,46.716],[43.43,46.745],[50.211,31.581],
    [36.881,81.927],[41.208,82.952],[27.923,86.66],[8.13,38.87],[11.337,39.352],
    [14.74,48.535],[15.734,45.102],[19.475,50.923],[20.636,43.233]]){
    const [x,,z]=daherPoint(a,d)
    assert.ok(!s.canStand(x,z,.285),`Barreira ausente em ${a},${d}`)
  }
})

test('o Mart Minas tem as duas ligações com a calçada e um piso plano até os fundos',()=>{
  const path=[[-22.9,10.18],[-22.9,-26.05],[-12.52,-26.05],[-12.52,-13.2],[-7.326,-13.2],
    [-7.326,-34.21],[2.979,-34.21],[2.979,-65.17],[19.334,-65.17],[19.334,-12.23],
    [-5.91,-12.23],[-5.91,-4.254],[-6.674,-2.64],[-6.674,10.206]].map(([s,t])=>martPoint(s,t))
  route(path,.151)
  route(path.reverse(),.151)
  for(const [a,d] of [[-22.92,-6.55],[-7.33,-29.34],[2.881,-65.39],[19.053,-53.461]]){
    const [x,,z]=martPoint(a,d)
    assert.ok(Math.abs(s.floor(x,z)-47.55)<.001)
  }
  for(const [a,d] of [[-20.412,-17.47],[-6.92,-7.01],[-10,-48.12],[23.4,-27.9],
    [-18.682,-.504],[-17.431,5.81],[12.574,5.89],[4.33,-69.16]]){
    const [x,,z]=martPoint(a,d)
    assert.ok(!s.canStand(x,z,.285),`Passagem indevida em ${a}, ${d}`)
  }
  route([martPoint(-28.1,9.941),martPoint(21.01,9.941)],.194)
})

test('o Posto Preferido abre as duas pistas e a entrada da conveniência',()=>{
  const p=preferidoPoint
  const axis=[[3.6,-23],[2.82,-15],[2.82,16],[0,17],[-2.95,16],[-2.95,-15],
    [1,-21],[1,-30],[1,-33],[-2.63,-34]].map(([u,v])=>p(u,v))
  route(axis,.024)
  route(axis.reverse(),.024)
  for(const v of [-10,0,10])for(const u of [0,-.53,.53]){
    const [x,,z]=p(u,v)
    assert.ok(!s.canStand(x,z))
  }
  for(let v=-20;v<=19;v+=.25)for(let u=-5.8;u<=5.4;u+=.2){
    const [x,,z]=p(u,v),y=s.floor(x,z)
    assert.ok(Math.abs(y-(27.708+.026*v-.022*u))<.001)
    assert.ok(y>w.terrain.y(x,z)+.039)
  }
  for(const [u,v] of [[-6.53,3.1],[3.86,-32.19],[.009,-36.14],[-3.9,-32.5]]){
    const [x,,z]=p(u,v)
    assert.ok(!s.canStand(x,z))
  }
})

test('o Meu Bhar mantém a escada livre e respeita o salão vizinho',()=>{
  const p=bharPoint
  const axis=[[5.659,4.844],[5.659,-3.658],[1.842,-3.658],[1.842,-8.51],[-4.459,-8.51]]
    .map(([u,v])=>p(u,v))
  route(axis,.176)
  route(axis.reverse(),.176)
  for(const [u,v] of [[.02,2.261],[-3.561,1.98],[-1.79,-10.662],[.04,0],[2.57,-1.742],[-6.86,-8.916]]){
    const [x,,z]=p(u,v)
    assert.ok(!s.canStand(x,z,.285))
  }
  for(const [u,v] of [[-6.071,-5.624],[-6.613,-9.124],[-7.319,-7.651]]){
    const [x,,z]=cabanaPoint(u,v)
    assert.ok(Math.abs(s.floor(x,z)-1.717)<.002)
    const wall=w.building(x,z)
    if(wall)assert.ok(replaced.has(wall.uid))
  }
})

test('o portal da Cabana deixa livre a ligação entre a rua, o bufê e a cobertura lateral',()=>{
  const p=cabanaPoint
  const axis=[[0,5.2],[0,-9.443],[0,-3.73],[15.122,-3.73],[15.122,-13.261]]
    .map(([s,t])=>p(s,t))
  route(axis,.16)
  route(axis.reverse(),.16)
  for(const [u,v] of [[-3.23,-8.061],[2.853,-8.145],[4.46,1.32],[18.92,3.103],[0,-11.01],
                     [7.122,2.68],[2.39,-.81],[13.881,-14.43],[17.441,-15.464]]){
    const [x,,z]=p(u,v)
    assert.ok(!s.canStand(x,z,.285),`Obstáculo ignorado em ${u}, ${v}`)
  }
  for(const [u,v,h] of [[.041,-2.142,1.256],[0,-7.52,1.717],[12.197,-6.73,1.717],[15.13,-12.919,2.147]]){
    const [x,,z]=p(u,v)
    assert.ok(Math.abs(s.floor(x,z)-h)<.001)
  }
})

test('o Na Brasa liga as mesas de fora ao balcão e mantém a escada de entrada livre',()=>{
  const path=[[0,3.2],[0,-15.76],[4.77,-15.76]].map(([u,v])=>grillPoint(u,v))
  route(path,.174)
  route(path.reverse(),.174)
  for(const [u,v] of [[4.39,.162],[-2.155,-1.97],[-4.9,0],[8.31,-10.93],[0,-17.85],[1.398,-8.624]]){
    const [x,,z]=grillPoint(u,v)
    assert.ok(!s.canStand(x,z))
  }
  for(const [u,v,h] of [[0,-3.8,1.362],[0,-7,1.87],[0,-9.37,2.389]]){
    const [x,,z]=grillPoint(u,v)
    assert.ok(Math.abs(s.floor(x,z)-h)<.001)
  }
})

test('o eixo da Getúlio Vargas junto aos restaurantes não oscila a cada triângulo',()=>{
  const y=(s:number)=>{
    const t=s<18.2?-13.7+(s-18.2)*.025:Math.min(-12.3,-13.7+(s-18.2)*.05)
    return w.terrain.y((s-t)*Math.SQRT1_2-66,-(s+t)*Math.SQRT1_2-1464)
  }
  for(let i=-55;i<72;i+=.25)assert.ok(Math.abs(y(i+.25)-y(i))/.25<.012)
})

test('a cantina liga a rua aos dois salões e deixa as mesas fora dos corredores',()=>{
  const p=cantinaPoint
  route([[2.32,3.7],[2.32,-7.25],[1.91,-12.96],[3.45,-13.38],[5.86,-13.91],[7.3,-13.34]]
    .map(([x,t])=>p(x,t)),.171)
  for(const [x,t] of [[-.412,-1.394],[4.527,-3.719],[4.712,-8.369],[-2,-14.36],[5.526,-13.12]]){
    const [a,,c]=p(x,t)
    assert.ok(!s.canStand(a,c))
  }
  for(let x=-7.6;x<9.93;x+=.17)for(let t=-.09;t> -16.63;t-=.19){
    const [a,,c]=p(x,t)
    if(s.canStand(a,c))assert.ok(s.floor(a,c)-w.terrain.y(a,c)>.019)
  }
})

test('a lateral da Várzea acompanha o plano do sintético e mantém o solo enterrado',()=>{
  const [cx,,cz]=arenaPoint(0,0)
  assert.equal(s.landmark(cx,cz)?.key,'fluminense')
  // The retaining lip belongs to the higher walkway on the shared edge.
  for(let t=-33.58;t<35.2;t+=.4)for(let i=-49.99;i<50;i+=.5){
    const [x,,z]=arenaPoint(i,t)
    const y=arenaGrade(i,t)
    assert.ok(w.terrain.y(x,z)<y-.064,`Solo acima do tablado em ${i}, ${t}`)
    assert.ok(Math.abs(s.floor(x,z)-y)<.002,`Piso irregular em ${i}, ${t}`)
  }
  for(const [u,v,rise] of [[0,-33.6,.143],[0,35.2,.053],[50,9,.048]]){
    const [x,,z]=arenaPoint(u,v)
    assert.ok(Math.abs(s.floor(x,z)-arenaGrade(u,v)-rise)<.002)
  }
})

test('a sede do Fluminense, as duas quadras, o salão e a arquibancada são acessíveis a pé',()=>{
  const ride=circuits(w).find(r=>r.id==='fluminense')!
  assert.ok(ride.length>132&&ride.length<137)
  const trail:V[]=[]
  for(let t=0;t<=ride.length;t+=.044){
    const {x,z}=along(ride.path,ride.distance,t)
    trail.push([x,0,z])
  }
  route(trail,.211)
  assert.ok(Math.abs(s.floor(trail.at(-1)![0],trail.at(-1)![2])-22.39)<.001)
  const path=(points:number[][])=>points.map(([u,v])=>arenaPoint(u,v))
  route(path([[0,0],[-2.7,-11],[-2.7,-34],[-2.7,-38.491],[-13,-38.491]]),.209)
  route(path([[0,0],[40,-6.5],[53,-6.5],[53.58,-9],[53.58,-14.46],[55.82,-15.5],
    [55.82,-22.89],[66.4,-22.89],[66.4,-29]]),.206)
  for(const [x,,z] of path([[46.66,3.499],[55.817,-30.475],[66.412,-30.475],[-9,40]])){
    assert.equal(s.canStand(x,z,.245),false)
  }
})

test('o T-6 tem 12,9 m de envergadura, fica no canteiro e libera passagem sob a asa',()=>{
  const [x,,z]=planePoint(0,planeInset)
  const [u,,v]=planePoint(1,planeInset)
  const b=new Site(w,new Access(),'display','Ensaio de dimensões',x,z)
  const f=new Frame(b,x,w.terrain.y(x,z),z,u-x,v-z)
  texan(b,f)
  let first=Infinity,last=-Infinity,left=Infinity,right=-Infinity,clear=Infinity
  for(let i=0;i<b.positions.length;i+=3){
    const a=b.positions[i],h=b.positions[i+1],d=b.positions[i+2]
    const t=(a-x)*f.dz-(d-z)*f.dx
    const q=((a-x)*f.dx+(d-z)*f.dz)*Math.cos(displayPitch)+(h-f.y-displayHeight)*Math.sin(displayPitch)
    first=Math.min(first,q);last=Math.max(last,q)
    left=Math.min(left,t);right=Math.max(right,t)
    clear=Math.min(clear,h-s.floor(a,d))
    assert.equal(s.pavingAt(a,d),-1)
  }
  assert.ok(Math.abs(last-first-8.8)<.005)
  assert.ok(Math.abs(right-left-12.9)<.002)
  assert.ok(clear>2.93&&b.glass.count>120)
  const point=(u:number,v:number)=>planePoint(u,planeInset+v)
  const axis=Array.from({length:121},(_,i)=>point(0,2-i*.065))
  route(axis,.12)
  const pole=point(1.617,0)
  assert.equal(s.canStand(pole[0],pole[2]),false)
  assert.equal(s.landmark(x,z)?.key,'aviaozinho')
  const ride=circuits(w).find(r=>r.id==='aviaozinho')!
  assert.ok(ride.length>47&&ride.length<49)
  for(let t=0;t<ride.length;t+=.05){
    const p=along(ride.path,ride.distance,t)
    assert.ok(s.canStand(p.x,p.z,.285))
    assert.notEqual(s.pavingAt(p.x,p.z),0)
  }
})

test('a vista frontal enquadra o T-6 ao girar a tela e respeita o zoom manual',()=>{
  const nav=new Observer(w),view=featured.find(q=>q.id==='motort6')!.view
  nav.go(view,false)
  const point=new Vector3()
  for(const [width,height] of [[1440,800],[375,812],[320,720],[844,390]]){
    nav.resize(width,height)
    for(const k of [-1,1]){
      const [x,,z]=planePoint(1.1,planeInset+6.45*k)
      point.set(x,62.97,z).project(nav.camera)
      assert.ok(Math.abs(point.x)<.995&&Math.abs(point.y)<1&&point.z<1)
    }
  }
  assert.equal(nav.camera.fov,view.fov)
  nav.zoom(-1)
  const chosen=nav.camera.fov
  nav.resize(375,812)
  assert.equal(nav.camera.fov,chosen)
})

test('Praça da Bíblia mantém a rotatória asfaltada e os quatro passeios acessíveis',()=>{
  const polar=(r:number,a:number)=>biblePoint(r*Math.sin(a),r*Math.cos(a))
  const ring=(r:number)=>Array.from({length:361},(_,i)=>polar(r,i*Math.PI/180))
  for(const r of [28.78,30,32,34.9])for(const [x,,z] of ring(r))assert.equal(s.pavingAt(x,z),0)
  for(const r of [4.4,27.82]){
    const path=ring(r)
    for(const [x,,z] of path)assert.equal(s.pavingAt(x,z),1)
    route(path,.042)
  }
  for(let i=0;i<4;i++){
    const a=(i+.5)*Math.PI/2
    route([polar(1.92,a),polar(27.82,a)],.032)
    for(const [x,,z] of [polar(13,a),polar(22,a)])assert.equal(s.pavingAt(x,z),1)
    const [x,,z]=polar(16,i*Math.PI/2)
    assert.equal(s.pavingAt(x,z),-1)
    assert.ok(Math.abs(s.floor(x,z)-w.terrain.y(x,z)-.219)<.015)
  }
  assert.equal(s.canStand(-963,-1603),false)
  assert.equal(s.landmark(-963,-1603)?.key,'biblia')
})

test('bandeira preserva a tralha e o comprimento das duas faces durante as rajadas',()=>{
  const batch=new Batch()
  batch.box(0,0,0,.18,.18,.18,0xffffff)
  const first=batch.count
  flag(batch,[-962.832,77.42,-1603.08])
  const rows=31,cols=43,size=rows*cols
  assert.equal(batch.count-first,size*2)
  const g=batch.finish()!,pose=rigFlag(g),{position:p,normal:n,uv}=g.attributes
  const ranges=detailRanges(g)
  assert.ok(ranges[0]>=2*6*(cols-1)*(rows-1))
  const point=(i:number)=>new Vector3().fromBufferAttribute(p,i)
  const anchor=point(first),edge=point(first+cols-1)
  let deflection=0
  for(const t of [0,1.54,2.17,9.9,346.17]){
    pose(t,t>2?1:0)
    assert.equal(point(0).x,Math.fround(batch.positions[0]))
    deflection=Math.max(deflection,edge.distanceTo(point(first+cols-1)))
    for(let i=0;i<rows;i++){
      const row=first+i*cols
      assert.ok(Math.abs(point(row).distanceTo(anchor)-i*5.4/(rows-1))<.00001)
      assert.equal(p.getX(row),anchor.x)
      assert.equal(p.getZ(row),anchor.z)
      let length=0
      for(let j=0;j<cols;j++){
        const k=row+j
        if(j)length+=point(k).distanceTo(point(k-1))
        assert.ok(point(k).equals(point(k+size)))
        assert.equal(uv.getX(k),uv.getX(row+size+cols-1-j))
        const normal=new Vector3().fromBufferAttribute(n,k)
        assert.ok(Math.abs(normal.length()-1)<1e-6)
        assert.ok(normal.negate().equals(new Vector3().fromBufferAttribute(n,k+size)))
      }
      assert.ok(Math.abs(length-7.7)<.001)
    }
  }
  assert.ok(deflection>.37)
  g.dispose()
})

test('rodoviária preserva o meio-fio e dá acesso ao café e às duas escadas do ônibus',()=>{
  const path=[[8.96,-14.117],[11.676,-14.117],[11.676,-4.869],[8.9,-4.869]]
    .map(([x,z])=>stationPoint(x,z))
  route(path,.204)
  route(path.slice().reverse(),.204)
  route([[15.2,2.71],[9.1,2.71],[8.67,4.43],[3.223,4.43],[3.213,-6.13],
    [2.42,-12.83],[5.512,-12.83]].map(([x,z])=>stationPoint(x,z)),.206)
  const height=(s0:number,t0:number)=>{
    const [x,,z]=stationPoint(s0,t0)
    return s.floor(x,z)-platformHeight
  }
  assert.ok(Math.abs(height(13.72,2.683)+.2)<1e-5)
  assert.ok(Math.abs(height(11.676,-12.713)-.704)<1e-5)
  assert.ok(Math.abs(height(5.108,-12.898))<1e-5)
  for(const [s0,t0] of [[.51,4.49],[6.299,-13.12],[11.09,-12.781],[12.442,-14.11],[12.89,-8.11]]){
    const [x,,z]=stationPoint(s0,t0)
    assert.equal(s.canStand(x,z),false)
  }
})

test('ao fim da visita da rodoviária, seguir em frente leva de volta à plataforma',()=>{
  const nav=new Observer(w)
  nav.startRide('rodoviaria')
  nav.seek(nav.length)
  // The camera is eased across the steps. Test the actual tread separately.
  const top=s.floor(nav.eye.x,nav.eye.z)
  assert.ok(Math.abs(nav.altitude-1.72)<.01)
  for(let i=0;i<60;i++)nav.update(1/60,{...neutral,forward:1})
  const [x,,z]=stationPoint(7.913,-4.869)
  assert.equal(nav.mode,'walk')
  assert.ok(Math.hypot(x-nav.eye.x,z-nav.eye.z)<.02)
  assert.ok(Math.abs(top-s.floor(nav.eye.x,nav.eye.z)-.352)<.001)
  assert.ok(Math.abs(nav.altitude-1.72)<.005)
})

test('os seis eixos junto à rodoviária continuam sobre o asfalto',()=>{
  for(const id of [680217782,756353697,281970545,181322385,886924587,181322380]){
    const r=w.roads.find(r=>r.id===id)!
    let count=0
    for(let i=0;i<r.length;i+=.1){
      const {x,z,dx,dz}=along(r.xy,r.distance,i)
      if(Math.abs(x+1047)>54||Math.abs(z+1480)>54)continue
      for(const v of id===680217782?[-1.64,0,1.64]:[0])
        assert.equal(s.pavingAt(x-dz*v,z+dx*v),0,r.name+' · '+i)
      count++
    }
    assert.ok(count>50)
  }
})

test('pergolado, alameda, escada de madeira, travessia e descida pela praça literária',()=>{
  const routeToSlide=[picnicPoint(-6.739,3.554),picnicPoint(-5.372,-2.774),picnicPoint(-2.671,-2.491),
    picnicPoint(-1.604,0),picnicPoint(1.615,0),picnicPoint(2.654,-2.767),
    ...[[-1194.279,-363.215],[-1187.235,-372.48],[-1182.954,-378.511],[-1183.999,-390.128],
      [-1180.37,-398.691],[-1178.659,-398.232]].map(([x,z]):V=>[x,0,z]),
    ...[[3.616,5.893],[3.616,0],[0,0],[0,4.733]].map(([s,t])=>picnicPoint(s,t,true))]
  route(routeToSlide,.31);route([...routeToSlide].reverse(),.31)
  const [x,,z]=picnicPoint(0,0,true)
  assert.ok(s.floor(x,z)-w.terrain.y(x,z)>1.31)
  const [a,,d]=picnicPoint(4.747,4.155,true)
  assert.equal(s.canStand(a,d),false)
})

test('a faixa da avenida, o pórtico e a rampa do Parque Girassol são acessíveis',()=>{
  route([[0,10.68],[0,-17.9],[-8.78,-16.61],[-12.375,-18.455],[-14.728,-20.9],
    [-14.728,-24.544],[-18.58,-26.925],[-16.52,-30.155],[-9.898,-30.155]]
    .map(([u,v])=>hortoPoint(u,v)),.32)
  for(const [u,v] of [[2.61,0],[-21.96,-27.59],[-17.166,-22.345]]){
    const [x,,z]=hortoPoint(u,v)
    assert.ok(!s.canStand(x,z))
  }
})

test('alameda e letreiro de Felipe Rodrigues têm ligação a pé com o píer',()=>{
  route([[-1.26,-117],[-1.481,-31],[-7.665,13.477],[-7.011,23.12],[0,29.31],[5.66,34.29],
    [5.359,44.08],[0,46.774],[-.374,58.35],[2.32,93.37]].map(([u,v])=>felipePoint(u,v)),.277)
  const [x,,z]=felipePoint(2.32,93.37)
  assert.ok(w.lake(x,z)&&s.floor(x,z)>.65)
  assert.ok(!s.canStand(x+4,z))
  assert.ok(s.access.blocked(110.429,-1510.549,.21))
})

test('Rua Caiçara leva ao pátio de Lund e ao jardim do pequizeiro',()=>{
  route([[0,5.45],[0,-13.931],[0,-16],[2.35,-16],[2.35,-21.36],[-2.32,-21.36],
    [-2.32,-24.3],[-6.83,-24.3]].map(([u,v])=>gardenPoint(u,v)),.217)
  route([[2.35,-16.4],[3.2,-16.4],[5.7,-16.4],[6.16,-17.97],[8.7,-17.97]]
    .map(([u,v])=>gardenPoint(u,v)),.4)
  for(const [u,v] of [[0,-18.1],[-1.9,0],[8.46,-21.52]]){
    const [x,,z]=gardenPoint(u,v)
    assert.ok(!s.canStand(x,z))
  }
})

test('Matriz tem passagem até o altar pelos três corredores e doze painéis de cúpula',()=>{
  const path=[[0,37],[0,-8.13]].map(([s,t])=>sanctuaryPoint(s,t))
  route(path,.249)
  route(path.reverse(),.249)
  for(const side of [-1,1]){
    route([[0,37],[0,9.52],[5.441*side,9.52],[5.441*side,-5.81],[0,-5.81],[0,-7.776]]
      .map(([u,t])=>sanctuaryPoint(u,t)),.249)
    const [x,,z]=sanctuaryPoint(side*3.33,1.171)
    assert.ok(!s.canStand(x,z))
  }
  const dome=sites(w).models.find(model=>model.key==='matriz')!
  const tiles=new Set<number>()
  for(let i=0;i<dome.count;i++)if(dome.surface[i*4+3]===Mat.Painting){
    const u=dome.uv[2*i],v=dome.uv[2*i+1]
    assert.ok(u>0&&u<1&&v>0&&v<1)
    tiles.add(Math.floor(u*6)+6*Math.floor(v*2))
  }
  assert.equal(tiles.size,12)
  assert.ok(!s.canStand(-250.41,-1698.54))
  const circle:V[]=Array.from({length:64},(_,i)=>[
    -250.41+Math.cos(i*Math.PI/30)*2.413,0,-1698.54+Math.sin(i*Math.PI/30)*2.413])
  route(circle,.23)
})

test('travessias do Centro chegam aos passeios do sobrado, da escola e da biblioteca',()=>{
  route([[-234.828,0,-1601.79],[-227.318,0,-1591.9]],.195)
  route([[-231.46,0,-1588.57],[-222.88,0,-1595.29]],.195)
  route([[-196.506,0,-1633.208],[-189.34,0,-1622.844],[-188.1,0,-1621.44]],.195)
  route([[-176.093,0,-1641.244],[-166.83,0,-1627.36]],.195)
  assert.equal(s.canStand(-187.79,-1620.604),false)
})
test('rampa, soleira, nave e presbitério da capela formam um caminho em ambos os sentidos',()=>{
  const walk=[[-9.83,20.022],[-8.94,18.484],[-2.892,6],[-.2,1.575],[0,.72],[0,-12.74]]
    .map(([s,t])=>chapelPoint(s,t))
  route(walk,.255)
  route(walk.reverse(),.255)
  for(const [u,t] of [[2,0],[3.549,-5],[1.68,-1.72],[0,-13.86],[2.836,-7.542]]){
    const [x,,z]=chapelPoint(u,t)
    assert.ok(!s.canStand(x,z))
  }
  const [x,y,z]=chapelPoint(0,-5)
  assert.equal(w.building(x,z)?.name,'Igreja N. S. do Rosário')
  assert.ok(Math.abs(s.floor(x,z)-y)<.001)
  const nav=new Observer(w)
  nav.go(featured.find(v=>v.id==='nave')!.view,false)
  for(let i=0;i<60*5;i++)nav.update(1/60,{...neutral,forward:1})
  assert.ok(Math.hypot(nav.eye.x-x,nav.eye.z-z)>5.61)
  assert.ok(Math.abs(nav.eye.y-y-1.72-.32)<.01)
})
test('cotas da Praça Dr. Lund seguem os cortes de projeto e a passagem pelo palco é contínua',()=>{
  const high=s.floor(-269.28,-1598.9),low=s.floor(-279.355,-1575.483)
  assert.ok(Math.abs(high+738-760.2)<.001)
  assert.ok(Math.abs(low+738-757.45)<.001)
  assert.ok(Math.abs(high-low-2.75)<.001)
  route([[-274,0,-1559],[-279.355,0,-1575.483],[-275.51,0,-1591.18],[-269.28,0,-1598.9],[-269,0,-1624]],.31)
  route([[-249,0,-1586],[-259,0,-1599]],.26)
})
test('portão do Iate, galeria, jardim e ponta do píer formam um acesso contínuo',()=>{
  route([[335.41,0,142.21],...iateWalk])
  assert.ok(w.lake(235,122.902))
  assert.equal(s.canStand(235,122.902),true)
  assert.equal(s.floor(235,122.902),.53)
  assert.equal(s.canStand(235,124.8),false)
  assert.equal(s.canStand(235,121),false)
  assert.equal(s.canStand(191,110),false)
  const nav=new Observer(w)
  nav.go(featured.find(v=>v.id==='pier')!.view,false)
  for(let i=0;i<60*6;i++)nav.update(1/60,{...neutral,forward:1})
  assert.ok(nav.eye.x>251)
  assert.ok(Math.abs(nav.eye.y-2.25)<.002)
})

test('a base vazada da UAIffel e as duas escadas comunicam orla, pátio e terraço',()=>{
  route([[-27,0],[0,0],[10,0],[32,0],[19,0],[10,0],[10,-11],[4.924,-11],[4.924,-19.86],
    [23.924,-19.86],[23.924,-10]].map(([s,t])=>towerPoint(s,t)),.32)
  for(const x of [-4,4])for(const z of [-4,4]){
    const [a,,d]=towerPoint(x,z)
    assert.equal(s.canStand(a,d),false)
  }
})

test('Mercadão permite cruzar o galpão nos dois eixos e alcançar as doze obras',()=>{
  route([[0,18],[0,-69]].map(([s,t])=>marketPoint(s,t)),.344)
  route([[-37,-31.22],[58,-31.22]].map(([s,t])=>marketPoint(s,t)),.362)
  route([[39.072,-15.311],[39.072,-10.937]].map(([s,t])=>marketPoint(s,t)),.352)
  const g=sites(w).models.find(v=>v.key==='mercadao')!
  const art=new Set()
  for(let i=0;i<g.count;i++)if(g.surface[4*i+3]===Mat.Gallery){
    art.add(Math.floor(g.uv[i*2]*4)+4*Math.floor(g.uv[i*2+1]*3))
  }
  assert.equal(art.size,12)
})
test('escada, porta e corredor do PP-SMA estão ligados ao pátio a pé nos dois sentidos',()=>{
  const path=[[4.48,-10],[4.48,0],[22.311,0]].map(([s,t])=>jetPoint(s,t))
  route(path,.267)
  route(path.reverse(),.267)
  const [x,,z]=jetPoint(18,0)
  assert.ok(Math.abs(s.floor(x,z)-49.094)<.001)
})

test('CAALE tem vitrines transparentes e acesso pelo vestíbulo às duas salas',()=>{
  const axis=[[-.227,9.71],[-.227,.36],[-.198,-3.811],[-.15,-6.963],[-2.261,-7.293],
    [-2.514,-7.872],[-4.447,-7.795],[-5.517,-7.3],[-6.055,-7.18],[-6.116,-4.216]]
  const path=axis.map(([s,t])=>archaeologyPoint(s,t))
  route(path,.288)
  route(path.reverse(),.288)
  const site=sites(w).models.find(v=>v.key==='caale')!
  assert.ok(site.glass.count>=6*20&&site.glass.positions.every(Number.isFinite))
  assert.ok(site.glass.indices.every(i=>site.glass.surface[i*4+3]===Mat.Crystal))
})

test('pista de Olhos d’Água, aparelhos, beira d’água e descanso sob a pérgola',()=>{
  const axes=[[[-8.325,-0.55],[-1.01,0],[1.746,0.443],[1.885,3.16],[2.113,5.776],[4.361,6.268],[4.953,8.18],[3.67,12.622],[3.22,15.63]],
    [[.655,-.2],[.881,-3.929],[.834,-6.93],[4.053,-8.071]]]
  for(const a of axes){
    const path=a.map(([s,t])=>exercisePoint(s,t))
    route(path,.168)
    route(path.reverse(),.168)
  }
})

test('cada lagoa reflete na própria cota e só acima da água',()=>{
  for(const l of w.lakes){
    const [x,z]=l.xy
    assert.equal(mirrorLevel(w,{x,z,y:l.level+1.726}),l.level)
    assert.notEqual(mirrorLevel(w,{x,z,y:l.level-.432}),l.level)
    assert.equal(mirrorLevel(w,{x,z,y:690}),undefined)
  }
  assert.equal(mirrorLevel(w,{x:-2428.61,z:376.31,y:6.45}),4.62)
})

test('eSuites conecta as duas cotas por escada e dá acesso ao restaurante e ao solário',()=>{
  const legs=[[[0,-60],[0,-38],[0,-34],[0,-21.91],[0,-11.572],[2.27,-11.67],[4.291,-10.05],[4.885,-9.229],[4.655,-7.361]],
    [[0,-18.6],[0,-13.366],[-3.061,-13.412],[-5.17,-14.326],[-11.885,-14.331],[-13.027,-14.59],[-13.026,-6.94],[-13.664,-6.22],[-13.692,3.741]],
    [[0,-10.81],[-3.55,-8.786],[-3.596,-5.054],[-3.538,2.11],[-4.4,3.146],[-3.621,5.762],[-3.531,8.56],[-0.238,8.965],[2.52,9.267],[2.626,13.586]],
    [[10.91,0.463],[12.017,0.164],[13.351,0.337]]]
  for(const leg of legs){
    const path=leg.map(([s,t])=>spaPoint(s,t))
    route(path,.22)
    route(path.reverse(),.22)
  }
  const [x,,z]=spaPoint(0,0)
  assert.equal(s.canStand(x,z),false,'água')
  const height=(a:number,d:number)=>{
    const [x,,z]=spaPoint(a,d)
    return s.floor(x,z)
  }
  assert.ok(Math.abs(height(0,-36)-height(0,-13)-6.362)<.001)
  assert.ok(Math.abs(height(10.911,.463)-height(0,-13)-12.652)<.002)
  const hotel=sites(w).models.find(m=>m.key==='esuites')!
  assert.ok(hotel.pool.indices.length>30)
  for(let i=0;i<hotel.pool.count;i++){
    assert.ok(Math.abs(hotel.pool.positions[3*i+1]-3.748)<.001)
    assert.equal(hotel.pool.surface[4*i+3],Mat.Pool)
  }
})

test('Lagoon Prime, da avenida ao saguão e do elevador à piscina e às mesas do terraço',()=>{
  const ground=[[-5.68,6],[-5.68,0],[-5.68,-4.111],[-4.773,-10.607],[-3.327,-11.812],[-3.195,-13.105]]
  route(ground.map(([s,t])=>primePoint(s,t)),.216)
  const deck=[[[1.719,-14.191],[6.842,-13.192],[7.892,-14.8],[7.883,-19.397],[8.05,-20.687],[8.096,-21.872],[13.949,-21.871],[14.197,-9.468],[17.756,-8.535]],[[1.724,-14.191],[1.462,-17.31],[1.5,-24.108],[3.168,-26.417],[17.65,-26.246],[20.689,-26.841],[21.267,-29.206]]]
  for(const leg of deck){
    const path=leg.map(([s,t])=>primePoint(s,t))
    route(path,.19,'lagoon')
    route(path.reverse(),.19,'lagoon')
  }
  const [x,,z]=primePoint(18,-16)
  assert.equal(s.canStand(x,z,.285,'lagoon'),false)
  const [a,,d]=primePoint(6.61,-14.43)
  assert.equal(s.canStand(a,d),false)
  assert.equal(s.canStand(a,d,.285,'lagoon'),true)
  assert.equal(s.canStand(a,d,.285,'__proto__'),false)
  assert.ok(Math.abs(s.floor(a,d,'lagoon')-39.671)<1e-4)
})

test('o Transamerica tem duas saídas distintas, desnível na chegada e três pisos independentes',()=>{
  const paths:Record<string,number[][][]>={
    '':[
      [[0,15],[0,3.7],[0,-6.55],[-2.921,-9.441]],
      [[0,-6],[2.921,-9.441]],
      [[0,-6.2],[7.61,-6.233],[8.22,-7.3],[15.5,-7.3]]
    ],
    suite:[[[-6.464,-12.57],[-8.901,-13.828],[-9.211,-20.28],[-5.14,-20.43]]],
    atlantica:[
      [[1.107,-7.79],[-2.048,-8.2],[-2.178,-18.1],[-2.347,-20.039],[-8.271,-20.118]],
      [[1.107,-7.79],[6.912,-7.245],[6.92,-17.33],[6.893,-20.08],[11.878,-19.985]],
      [[-2.347,-20.039],[-8.3,-19.936],[-8.55,-13.12]]
    ]
  }
  for(const [level,legs] of Object.entries(paths)){
    for(const leg of legs){
      const path=leg.map(([u,v])=>transPoint(u,v))
      route(path,.21,level)
      route(path.reverse(),.21,level)
    }
  }
  const [x,h,z]=transPoint(-8.828,-13.721)
  assert.equal(s.canStand(x,z),false)
  assert.ok(Math.abs(s.floor(x,z,'suite')-h-9.391)<.001)
  assert.ok(Math.abs(s.floor(x,z,'atlantica')-h-14.668)<.001)
  for(const [u,v,level] of [[1.55,-13.364,'atlantica'],[-6.478,-17.354,'suite'],[-12.341,-14.45,'suite']] as const){
    const [a,,c]=transPoint(u,v)
    assert.equal(s.canStand(a,c,.285,level),false)
  }
})

test('o elevador liga somente as saídas do mesmo local e funciona nos dois sentidos',()=>{
  const nav=new Observer(w)
  for(const {from,to} of s.access.lifts){
    nav.go({mode:'walk',x:from.at[0],z:from.at[2],level:from.level,yaw:0,pitch:0,distance:1.72},false)
    assert.ok(Math.abs(nav.eye.y-from.at[1]-1.72)<.01,from.name)
    assert.equal(nav.lift,to)
    assert.equal(nav.changeFloor(),to.name)
    assert.equal(nav.level,to.level)
    assert.ok(Math.abs(nav.eye.y-to.at[1]-1.72)<.01,to.name)
    assert.equal(nav.changeFloor(),from.name)
    nav.setMode('fly')
    assert.equal(nav.level,'')
    assert.equal(nav.lift,undefined)
  }
})

test('o voo segue a geometria construída, inclusive sobre rotundas, torres e passagens abertas',()=>{
  const nav=new Observer(w)
  const center=sites(w).models.find(m=>m.key==='uaiffel')!
  assert.ok(s.surface(center.x,center.z)>s.floor(center.x,center.z)+29)
  for(const {key,x,z} of sites(w).models){
    const hit=s.landmark(x,z)!
    assert.ok(hit,key)
    const {normal:n}=hit
    assert.ok(n.y>0&&Math.abs(Math.hypot(n.x,n.y,n.z)-1)<1e-7)
    assert.ok(hit.degrees>=0&&hit.degrees<90)
    assert.ok(s.surface(x,z)>=hit.elevation)
    nav.go({mode:'fly',x,z,yaw:0,pitch:-13,distance:.2},false)
    assert.ok(nav.eye.y>hit.elevation+.68)
  }
  const [x,y,z]=transPoint(0,-6.1)
  assert.ok(s.canStand(x,z))
  assert.ok(Math.abs(s.floor(x,z)-y)<.001)
  assert.ok(s.surface(x,z)>y+17.6)
  const info=s.inspect(x,z)
  assert.equal(info.landmark?.key,'atlantica')
  assert.equal(info.structure,undefined)
  assert.equal(info.shape,undefined)
  assert.ok(info.reference?.uid)
  const [a,,c]=transPoint(1.48,-12.31)
  assert.equal(s.landmark(a,c)?.layer,'pool')
})

test('o mesmo raio distingue a suíte, a laje de cobertura e o teto do terraço',()=>{
  const [x,y,z]=transPoint(-8.9,-13.3),nav=new Observer(w)
  const room=s.landmark(x,z,y+10)!,deck=s.landmark(x,z,y+15)!,roof=s.landmark(x,z)!
  assert.ok(Math.abs(room.elevation-y-9.391)<1.e-5)
  assert.ok(Math.abs(deck.elevation-y-14.668)<1.e-5)
  assert.ok(roof.elevation>deck.elevation+2.9)
  for(const [h,level] of [[room,'suite'],[deck,'atlantica']] as const){
    assert.equal(s.levelAt(x,h.elevation,z),level)
    nav.setMode('walk',{x,z,y:h.elevation})
    assert.equal(nav.level,level)
    assert.ok(Math.abs(nav.eye.y-h.elevation-1.72)<1e-6)
  }
  assert.equal(s.levelAt(x,roof.elevation,z),'')
  assert.equal(s.landmark(x,z,-Infinity),undefined)
  const c=s.landmark(-479.1,-1459.25)!
  assert.ok(c.degrees>15&&c.degrees<45)
  const step=.001,n=c.normal
  const predicted=c.elevation-step*(n.x+n.z)/n.y
  assert.ok(Math.abs(predicted-s.landmark(-479.1+step,-1459.25+step)!.elevation)<1e-5)
})

test('as duas naves laterais de São Sebastião comunicam com o portal e o altar',()=>{
  for(const k of [-1,1]){
    const path=[[0,9],[0,-14.158],[k*5.666,-14.158],[k*5.726,-17.34],[k*5.726,-4.978]]
      .map(([u,v])=>parishPoint(u,v))
    route(path,.208)
    route(path.reverse(),.208)
    for(const [u,v] of [[2.024,-3.851],[4.15,-6.566],[5.8,-1.4],[7.3,-8.312],[0,-16.54]]){
      const [x,,z]=parishPoint(k*u,v)
      assert.equal(s.canStand(x,z),false)
    }
    const [x,,z]=parishPoint(k*5.863,-1.764)
    assert.ok(s.landmark(x,z)!.elevation>s.floor(x,z)+15)
  }
})

test('Perpétuo Socorro liga a rua, as três entradas da torre e os dois braços da nave',()=>{
  const stairs=[5,-3.64].map(t=>socorroPoint(...gatePoint(0,t)))
  const street=stairs[0]
  const path=[...stairs,...[[-4.251,9.513],[-.282,4.54],[0,2.3],[0,-11.04],[0,-12.49]]
    .map(([u,t])=>socorroPoint(u,t))]
  route(path,.21)
  route([...path].reverse(),.21)
  assert.ok(s.floor(path[4][0],path[4][2])-s.floor(street[0],street[2])>1.95)
  for(const u of [-1.17,0,1.17]){
    const strip=[5,-3.32].map(t=>socorroPoint(...gatePoint(u,t)))
    route(strip,.206)
    route(strip.reverse(),.206)
  }
  for(const k of [-1,1]){
    const side=[[k*3.72,-1.78],[0,-1.78],[0,-10.416],[k*6.441,-10.416]]
      .map(([u,t])=>socorroPoint(u,t))
    route(side,.226)
    route([...side].reverse(),.226)
    for(const [u,t] of [[1.292,-.16],[1.603,-7.141],[5.96,-7.96],[0,-13.27]]){
      const [x,,z]=socorroPoint(k*u,t)
      assert.ok(!s.canStand(x,z),String([k*u,t]))
    }
  }
  const [x,y,z]=socorroPoint(0,-1.78)
  assert.equal(s.landmark(x,z)?.key,'socorro')
  assert.ok(s.surface(x,z)>y+12)
  assert.ok(Math.abs(s.floor(x,z)-y)<.001)
})

test('Praça Floriano Peixoto mantém as travessias elevadas e a volta completa ao redor da fonte',()=>{
  const ring=Array.from({length:129},(_,i)=>plazaPoint(4.09*Math.sin(i*Math.PI/64),4.09*Math.cos(i*Math.PI/64)))
  route(ring,.02)
  route([...ring].reverse(),.02)
  for(let i=0;i<=100;i++){
    const t=i/100
    for(const [x,,z] of [plazaPoint(-7.3,4.4+11.21*t),[-495.6+9.37*t,0,-1650.65-.293*t]]){
      assert.equal(s.pavingAt(x,z),1)
      assert.ok(s.canStand(x,z))
      assert.ok(Math.abs(s.floor(x,z)-w.terrain.y(x,z)-.16)<.001)
    }
  }
  for(const [u,t] of [[0,0],[3.12,0],[7.288,-.394],[14.12,.41],[19.88,-.01],[-10,-2.32]]){
    const [x,,z]=plazaPoint(u,t)
    assert.ok(!s.canStand(x,z))
  }
})

test('no colisor do jogo, a taça da fonte sustenta o personagem e o jato não forma um obstáculo',()=>{
  const [x,,z]=plazaPoint(0,0)
  const t=sectors(w,256).find(t=>t.x<=x&&t.z<=z&&x<t.x+t.width&&z<t.z+t.depth)!
  const m=collisionTile(w,t,{terrain:false,roads:false,buildings:false,landmarks:true})
  const {start,count}=m.ranges.find(k=>k.id==='floriano')!
  let high=0
  for(const i of m.indices.subarray(start,start+count)){
    const [u,y,v]=m.positions.subarray(i*3,i*3+3)
    if(Math.hypot(u-x,v-z)<2)high=Math.max(high,y-s.floor(x,z))
  }
  assert.ok(high>2.11&&high<2.21)
})

test('no fim do passeio da praça, avançar em linha reta leva ao vestíbulo do CAALE',()=>{
  const nav=new Observer(w)
  nav.startRide('floriano')
  nav.seek(nav.length)
  assert.ok(nav.finished)
  for(let i=0;i<120;i++)nav.update(1/60,{...neutral,forward:1})
  const [x,,z]=archaeologyPoint(-.227,-1.23)
  assert.equal(nav.mode,'walk')
  assert.ok(Math.hypot(nav.eye.x-x,nav.eye.z-z)<.17)
  assert.equal(s.landmark(nav.eye.x,nav.eye.z)?.key,'caale')
})

test('os três campos do Lagoa ficam acima do terreno e seguem seus planos de jogo',()=>{
  const check=(a:number,d:number,u:number,v:number,height:(s:number,t:number)=>number)=>{
    for(let i=0;i<=54;i++)for(let j=0;j<=82;j++){
      const s0=a+(d-a)*i/54,t=u+(v-u)*j/82
      const [x,,z]=stadiumPoint(s0,t),h=height(s0,t)
      assert.ok(h-w.terrain.y(x,z)>.025)
      assert.equal(s.pavingAt(x,z),-1)
      assert.ok(Math.abs(s.floor(x,z)-h)<.00001)
    }
  }
  // At 32.40 the two faces meet and the higher tread supports the walker.
  check(-35.4,32.39,-52.9,54,turf)
  check(40.88,63.2,-53.5,-10.13,synthetic)
  check(35.92,62.92,15,50.5,sand)
})

test('os portões, os dois lances da arquibancada e a passagem para a areia funcionam na ida e na volta',()=>{
  const path=[[71.98,-61.9],[46.5,-61.9],[46.5,-48],[51,-43],[51,-32],[37.9,-32]]
  for(const branch of [
    [[30,-32],[12,0],[26,-7],[35.328,-7],[35.328,28],[17,28]],
    [[37.9,-23],[40.178,-20.394],[40.178,-8.022],[43,-8.022],[54,9],[54,18.045],[54,33],[49.42,42],[49.42,49.28]]
  ]){
    const line=[...path,...branch].map(([u,t])=>stadiumPoint(u,t))
    route(line,.206);route([...line].reverse(),.206)
  }
  for(const [u,t] of [[40.88,-33],[40.88,-31],[46,-53.5],[47,-53.5],[32.4,-9],[49.42,49.87]]){
    const [x,,z]=stadiumPoint(u,t)
    assert.ok(!s.canStand(x,z))
  }
})

test('avançar ao terminar o passeio do estádio leva da arquibancada à lateral do gramado',()=>{
  const nav=new Observer(w)
  nav.startRide('estadio')
  nav.seek(nav.length)
  assert.ok(nav.finished)
  const top=nav.eye.y
  for(let i=0;i<120;i++)nav.update(1/60,{...neutral,forward:1})
  const [x,,z]=stadiumPoint(29.488,28)
  assert.equal(nav.mode,'walk')
  assert.ok(Math.hypot(x-nav.eye.x,z-nav.eye.z)<.05)
  assert.ok(top-nav.eye.y>1.2)
  assert.ok(Math.abs(nav.altitude-1.72)<.01)
})

test('as quatro quadras do Areião acompanham o caimento da areia e mantêm as redes e os muros fechados',()=>{
  assert.equal(courts.length,4)
  for(const [index,{left:a,right:d,back:u,front:v,height}] of courts.entries()){
    for(let i=0;i<=52;i++)for(let j=0;j<=80;j++){
      const s0=a+(d-a)*i/52,t=u+(v-u)*j/80,h=height(s0,t)
      const [x,,z]=beachPoint(s0,t)
      assert.ok(h-w.terrain.y(x,z)>.03)
      assert.equal(s.pavingAt(x,z),-1)
      assert.ok(Math.abs(s.floor(x,z)-h)<.00001)
    }
    const [x,,z]=beachPoint((a+d)*.5,(u+v)*.5)
    assert.equal(s.canStand(x,z),index===0)
    const [wall,,out]=beachPoint(d,(u+v)*.5)
    assert.ok(!s.canStand(wall,out))
  }
})

test('os portões, brinquedos, duchas, parcão e solário do Areião têm acesso nos dois sentidos',()=>{
  const routes=[
    [[23.919,-29.287],[-7.77,-29.287],[-7.77,-10.764],[-14.364,-10.764],[-14.364,-8.471],[-18.475,-8.471],[-18.475,3.77],[-24.775,3.77],[-24.775,2.131],[-21.38,2.131],[-21.38,-1.485],[-25.353,-1.485],[-25.353,-4.754],[-18.475,-4.754]],
    [[-14.364,-29.287],[-14.364,24.017],[-6.226,24.017],[-6.226,35.16],[-3,35.52],[-2.836,46.61],[-6.8,46.913],[-6.8,61.77],[-12.58,63.282]],
    [[-14.364,-29.287],[-14.364,-33.813],[-12.147,-37.91],[-11.892,-48.792],[-11.892,-51.092],[-7.182,-51.092],[-7.182,-44.21],[-2.52,-44.21],[-1.138,-40.201],[-1.138,-29.287]],
    [[-7.182,-44.21],[-7.182,-59.106],[-6.952,-66.936],[2.95,-66.96],[2.95,-72.36],[-2.46,-72.36],[-2.48,-78.165]],
    [[2.327,-63.17],[2.327,-66.965],[2.95,-66.965],[2.95,-72.36],[7.124,-72.36],[8.447,-77.803]],
    [[3.625,-108.396],[3.625,-94.1],[8.342,-94.1],[9.629,-99.45]],
    [[2.95,-72.36],[2.95,-89.699],[3.625,-89.699],[3.625,-94.1]]
  ]
  for(const branch of routes){
    const line=branch.map(([s,t])=>beachPoint(s,t))
    route(line,.206);route([...line].reverse(),.206)
  }
  // The overhang above the slide must clear the camera after the bridge.
  for(let i=0;i<122;i++){
    const [x,,z]=beachPoint(-21.38-i*.01,-1.485)
    const h=s.floor(x,z)
    assert.ok(s.landmark(x,z,h+1.86)!.elevation-h<.11)
  }
  const [x,,z]=beachPoint(-41,-30.03)
  assert.ok(w.lake(x,z)&&!s.canStand(x,z))
})

test('o Ninho liga calçada, entradas, rampa, arquibancadas e bowl nos dois sentidos',()=>{
  const paths=[
   [entryPoint(0,-16.53),entryPoint(0,20),[1.556,-1.222],[1.556,6.21],[-4.21,8.745],[-5.32,13.311]],
   [sideEntry(0,-1.716),sideEntry(0,8.21),[24.125,-12],[24.125,-7.55]],
   [[-9.327,-3.514],[-14.039,-.109],[-17.389,-.801],[-17.389,3.115],[-4.546,3.115],[-4.546,5.035],[-3.053,5.019]],
   [[-5.59,13.339],[-3.04,12.16],[4.49,12.16],[6.11,12.53],[14.16,12.53],[23.483,12.835],[23.124,20.143],[23.124,25.435]],
   [[22.774,20.111],[-23.267,20.107],[-23.267,25.435]],
   [[24.154,.021],[24.154,6.839],[24.154,15.27],[28.021,15.27]],
   [[9.653,-2.152],[16.825,-1.525],[25.158,-3.153],[27.915,-6.834],[27.943,-12.124],[24.258,-12.132],[23.59,-13.531],[19.947,-16.855],[16.671,-18.904],[11.761,-18.806],[7.144,-21.222]]
  ]
  for(const branch of paths){
    const points=branch.map(([u,v])=>skatePoint(u,v))
    route(points,.247);route([...points].reverse(),.247)
  }
})

test('o bowl mantém as duas profundidades, a passagem curva e o ressalto central sobre o terreno',()=>{
  for(const [s0,t,h] of [[7.061,-21.164,-2.4],[16,-11,-1.4],[15.655,-14.904,-.8],[19.378,-8,0],[3,-8,0]]){
    const [x,,z]=skatePoint(s0,t)
    assert.ok(Math.abs(s.floor(x,z)-plazaHeight-h)<.008)
    assert.ok(s.floor(x,z)>w.terrain.y(x,z)+.1)
    assert.equal(s.landmark(x,z)?.key,'ninho')
  }
  for(let i=0;i<120;i++){
    const a=i*Math.PI/60
    for(let j=0;j<=25;j++){
      const [x,,z]=skatePoint(7.061+.197*j*Math.cos(a),-21.164+.197*j*Math.sin(a))
      assert.ok(s.floor(x,z)-w.terrain.y(x,z)>.3)
      assert.ok(Math.abs(s.landmark(x,z)!.elevation-s.floor(x,z))<.02)
    }
  }
  // Heights rise continuously through the quarter pipe on the east side.
  let prev=0,max=0
  for(let i=0;i<=80;i++){
    const [x,,z]=skatePoint(26.444+.0315*i,15.76),y=s.floor(x,z)
    if(i)assert.ok(y>=prev-1e-5&&y-prev<.145)
    prev=y;max=Math.max(max,y-plazaHeight)
  }
  assert.ok(Math.abs(max-1.548-1.7)<.002)
})

for(const relative of [false,true])test('colisores de uma face sustentam os pisos e as caminhadas · '+
    (relative?'por setor':'origem da cidade'),()=>{
  // Probe the Float32 game mesh with back-face culling. Include sectors
  // owning the model centre, even if the walk crosses the sector boundary.
  const probes:{x:number;z:number;y:number;name:string}[]=[]
  for(const channel of [s.access,...s.access.levels.values()]){
    for(const [a,b,c] of channel.floors()){
      assert.ok((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]))
      probes.push({x:(a[0]+b[0]+c[0])/3,y:(a[1]+b[1]+c[1])/3,z:(a[2]+b[2]+c[2])/3,name:'piso'})
    }
  }
  for(const r of circuits(w))if(r.walk){
    const steps=Math.ceil(r.length*10)
    for(let i=0;i<=steps;i++){
      const d=r.length*i/steps,{x,z}=along(r.path,r.distance,d)
      probes.push({x,z,y:s.floor(x,z,walkLevel(r.walk,d)),name:r.id+' '+d.toFixed(2)})
    }
  }
  for(const [start,end,t] of [[-32.94,-30.92,11.34],[27.43,28.9,6.82],[26.74,28.95,10.38],[26.44,28.95,15.76]]){
    for(let i=0;i<=26;i++){
      const [x,,z]=skatePoint(start+(end-start)*i/26,t)
      probes.push({x,z,y:s.floor(x,z),name:'quarter '+t+' '+i})
    }
  }
  const cells=new Spatial<{p:Float32Array|Float64Array;a:number;b:number;c:number}>(1)
  const key=({x,z}:{x:number;z:number})=>Math.floor((x+w.meta.width/2)/256)+8192*Math.floor((z+w.meta.depth/2)/256)
  const occupied=new Set(probes.map(key))
  for(const t of sectors(w,256)){
    const inside=({x,z}:{x:number;z:number})=>t.x<=x&&x<t.x+t.width&&t.z<=z&&z<t.z+t.depth
    if(!sites(w).models.some(inside)&&!occupied.has(key(t)))continue
    const {positions,indices,offset}=collisionTile(w,t,{buildings:false,landmarks:true,relative})
    assert.deepEqual(offset,relative?{x:t.x+t.width/2,z:t.z+t.depth/2}:{x:0,z:0})
    const p=relative?Float64Array.from(positions,(v,i)=>v+(i%3===0?offset.x:i%3===2?offset.z:0)):positions
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
      if((p[b+2]-p[a+2])*(p[c]-p[a])<=(p[b]-p[a])*(p[c+2]-p[a+2]))continue
      cells.add({p,a,b,c},{minX:Math.min(p[a],p[b],p[c]),maxX:Math.max(p[a],p[b],p[c]),
        minZ:Math.min(p[a+2],p[b+2],p[c+2]),maxZ:Math.max(p[a+2],p[b+2],p[c+2])})
    }
  }
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3()
  const A=new Vector3(),B=new Vector3(),C=new Vector3()
  for(const {x,y,z,name} of probes){
    ray.origin.set(x,y+.02,z)
    assert.ok(cells.near(x,z).some(({p,a,b,c})=>
      ray.intersectTriangle(A.fromArray(p,a),B.fromArray(p,b),C.fromArray(p,c),true,hit)&&Math.abs(y-hit.y)<.001
    ),`Sem apoio em ${name} (${x}, ${y}, ${z})`)
  }
})

test('cada marco usa somente materiais previstos no seu programa gráfico',()=>{
  const models=sites(w).models
  const registered=familyKeys.flatMap(k=>families[k].sites)
  assert.deepEqual(registered.sort(),models.map(m=>m.key).sort())
  const effects=new Set(familyKeys.flatMap(k=>families[k].lights))
  assert.deepEqual(effects,new Set(Object.keys(localLights)))
  const names=Object.entries(Mat)
  for(const m of models){
    const key=familyFor(m.key)
    const ids=families[key].materials
    for(let i=3;i<m.surface.length;i+=4){
      const id=m.surface[i]
      if(!ids.has(id))assert.fail(m.label+' em '+key+' usa '+(names.find(([,n])=>n===id)?.[0]??id))
    }
  }
})

test('as malhas dos marcos têm nomes, materiais e origem únicos e colidem com o jogo',()=>{
  const models=sites(w).models,tiles=sectors(w,256)
  assert.equal(new Set(models.map(m=>m.key)).size,models.length)
  for(const uid of replaced)assert.ok(w.buildings.some(b=>b.uid===uid),uid)
  for(const m of models){
    assert.ok(m.count>30&&m.indices.length>0)
    assert.equal(m.count*4,m.surface.length)
    assert.equal(m.count*2,m.uv.length)
    assert.ok(m.positions.every(Number.isFinite))
    assert.ok(m.indices.every(i=>i>=0&&i<m.count))
    assert.ok(m.uv.every(Number.isFinite))
    const t=tiles.find(t=>t.x<=m.x&&t.z<=m.z&&m.x<t.x+t.width&&m.z<t.z+t.depth)!
    const nav=collisionTile(w,t,{terrain:false,roads:false,buildings:false,landmarks:true})
    const r=nav.ranges.find(r=>r.layer==='landmark'&&r.id===m.key)
    assert.ok(r&&r.count>0)
    assert.ok(nav.indices.every(i=>3*i<nav.positions.length))
    assert.ok(guide[m.key],m.label)
    for(const id of guide[m.key].stops){
      const p=featured.find(p=>p.id===id)
      assert.ok(p,id)
      if(p.view.mode==='walk')assert.ok(s.canStand(p.view.x,p.view.z,.285,p.view.level),id)
    }
  }
})
