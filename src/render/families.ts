import { Mat as M } from './batch.ts'
import type { LightZone } from './local-lights.ts'

export type Family={
  lights:readonly LightZone[]
  sites:readonly string[]
  materials:ReadonlySet<number>
}

const family=(lights:LightZone[],sites:string[],materials:number[]):Family=>({
  lights,sites,materials:new Set(materials)
})

/** Keep one draw call per mesh. The named sets let the viewer prepare the
 * programs in parallel with I/O, before any of the meshes exist. Every
 * site belongs to one family, checked against its actual surface bytes. */
const ground=[
  M.Ground,M.Horizon,M.Plain,M.Slab,M.Metal,M.Asphalt,M.Paver,M.Earth,M.Cycle,M.Stripe,M.Lamp,M.Plaster,
  M.Brick,M.Sign,M.Wood,M.Grass,M.Runway,M.Track
]
// Meet at 512 m sector boundaries. Keep pools of light on adjacent
// sidewalks, road surfaces and terrain as well as on the custom meshes.
export function outdoor(x:number,z:number){
  if(x< -896)return z< -640?'daher':'nilo'
  if(x<128&&z< -1152)return 'oldTown'
  return 'sports'
}

export const families={
  daher:family(['rubao','renata','martminas','rodoviaria'],[],ground),
  nilo:family(['hotellund','rancho','preferido','florenca','niloStores'],[],ground),
  oldTown:family(['rone','meubhar','cabana','nabrasa','donbiondini','estadio','floriano','matriz','piedade'],[],ground),
  sports:family(['ninho','areiao','fluminense'],[],ground),
  housing:family([],[],[
    M.Plain,M.Wall,M.Tower,M.Shop,M.Ceramic,M.Slab,M.Metal,M.Paver,M.Stripe,M.Glass,M.Lamp,
    M.Plaster,M.Brick,M.Sign,M.Wood,M.Grate,M.Garage,M.WaterTank,M.Grass,M.WallBack,
    M.WallBase,M.ShopGlass,M.LitSign,M.Solar,M.Blind,M.Enamel,M.Display
  ]),
  props:family([],[],[
    M.Plain,M.Slab,M.Metal,M.Paver,M.Earth,M.Stripe,M.Glass,M.Lamp,M.Plaster,M.Brick,M.Sign,
    M.Wood,M.Bark,M.Palm,M.Grate,M.Garage,M.WaterTank,M.Grass,M.Net,M.ShopGlass,M.LitSign,
    M.Blacktop,M.Canvas,M.Enamel,M.Display,M.Aluminium,M.AutoPaint,M.AutoGlass,M.Tire
  ]),
  gardens:family([],['iate','lund','escola','biblioteca','tumulo','felipe','deck','girassol',
    'uaiffel','piquenique','olhos','feira','topo','biblia','aviaozinho'],[
    M.Plain,M.Ceramic,M.Slab,M.Metal,M.Paver,M.Earth,M.Stripe,M.Glass,M.Lamp,M.Plaster,
    M.Sign,M.Wood,M.Bark,M.Palm,M.Grate,M.WaterTank,M.Grass,M.Net,M.Leaves,M.ShopGlass,
    M.Mosaic,M.Fountain,M.Canvas,M.Stone,M.Bronze,M.Marble,M.Enamel,M.Exhibit,M.Shoot,
    M.Gravel,M.Flag,M.Petal,M.Aluminium
  ]),
  churches:family(['rosario','socorro','matriz','piedade'],['rosario','matriz','piedade','sebastiao','socorro'],[
    M.Plain,M.Ceramic,M.Paver,M.Stripe,M.Glass,M.Lamp,M.Plaster,M.Wood,M.Bark,M.Grate,
    M.Grass,M.Net,M.Leaves,M.Fountain,M.Stone,M.Bronze,M.Painting,M.Stained,M.Marble,
    M.Lining,M.Shoot
  ]),
  galleries:family(['caale','mercadao','ppsma'],['caale','mercadao','ppsma'],[
    M.Plain,M.Ceramic,M.Slab,M.Metal,M.Paver,M.Earth,M.Glass,M.Lamp,M.Plaster,M.Brick,
    M.Wood,M.Bark,M.Palm,M.Garage,M.WaterTank,M.Grass,M.Leaves,M.ShopGlass,M.Stone,M.Marble,
    M.Enamel,M.Airskin,M.Gallery,M.Exhibit
  ]),
  pitches:family(['ninho','areiao','fluminense','estadio'],['estadio','fluminense','areiao','ninho'],[
    M.Plain,M.Slab,M.Metal,M.Paver,M.Earth,M.Stripe,M.Glass,M.Lamp,M.Plaster,M.Wood,M.Bark,
    M.Palm,M.Grate,M.Garage,M.WaterTank,M.Grass,M.Net,M.Leaves,M.ShopGlass,M.Blind,M.Canvas,
    M.Stone,M.Enamel,M.Shoot,M.Aluminium,M.AutoPaint,M.AutoGlass,M.Tire
  ]),
  hotels:family(['atlantica','lagoon','esuites'],['esuites','atlantica','lagoon'],[
    M.Plain,M.Slab,M.Metal,M.Paver,M.Glass,M.Lamp,M.Plaster,M.Wood,M.Bark,M.Palm,
    M.WaterTank,M.Grass,M.Leaves,M.Blacktop,M.Solar,M.Mosaic,M.Fountain,M.Canvas,M.Stone,
    M.Marble,M.Enamel,M.LagoonTile,M.MirrorGlass,M.Aluminium,M.AutoPaint,M.AutoGlass,M.Tire
  ]),
  centre:family(['rodoviaria','floriano'],['mamaca','rodoviaria','floriano'],[
    M.Plain,M.Ceramic,M.Slab,M.Metal,M.Asphalt,M.Earth,M.Stripe,M.Glass,M.Lamp,M.Plaster,
    M.Brick,M.Wood,M.Bark,M.Palm,M.Grass,M.Leaves,M.ShopGlass,M.Blind,M.Mosaic,M.Fountain,
    M.Canvas,M.Stone,M.Bronze,M.Marble,M.Enamel,M.Aluminium,M.AutoPaint,M.AutoGlass,M.Tire
  ]),
  beach:family(['meubhar','cabana','nabrasa','donbiondini'],['donbiondini','nabrasa','cabana','meubhar'],[
    M.Plain,M.Ceramic,M.Slab,M.Metal,M.Paver,M.Earth,M.Glass,M.Lamp,M.Plaster,M.Brick,
    M.Wood,M.Bark,M.Palm,M.Grass,M.ShopGlass,M.Stone,M.Marble,M.Enamel,M.Crystal,
    M.Aluminium,M.AutoPaint,M.AutoGlass,M.Tire,M.Neon,M.Linen
  ]),
  fuel:family(['rone','rubao','hotellund','rancho','preferido'],['rone','rancho','rubao','atual','lavo','entrefarma','preferido'],[
    M.Plain,M.Slab,M.Metal,M.Paver,M.Earth,M.Stripe,M.Glass,M.Lamp,M.Plaster,M.Wood,
    M.Garage,M.Solar,M.Stone,M.Marble,M.Enamel,M.MirrorGlass,M.Aluminium,M.Tire,M.Neon,
    M.AutoPaint,M.AutoGlass,M.Linen,M.Packet,M.Cladding,M.FloorTile
  ]),
  niloStores:family(['niloStores'],['brasilcacau','lagoacolchoes','boticarionilo','raphas','amigoecia'],[
    M.Plain,M.Slab,M.Metal,M.Glass,M.Lamp,M.Plaster,M.Grate,M.Solar,M.Mosaic,M.Canvas,M.Marble,
    M.Aluminium,M.Neon,M.Linen,M.Packet,M.Cladding,M.FloorTile,M.Veneer,M.MirrorGlass,M.Striped
  ]),
  bakery:family(['florenca'],['florenca'],[
    M.Plain,M.Slab,M.Metal,M.Paver,M.Glass,M.Lamp,M.Plaster,M.Grate,M.Solar,M.Canvas,M.Marble,M.Enamel,M.Wood,
    M.Aluminium,M.AutoPaint,M.AutoGlass,M.Tire,M.Neon,M.Packet,M.Cladding,M.FloorTile,M.Veneer
  ]),
  market:family(['renata','martminas'],['martminas','renata'],[
    M.Plain,M.Slab,M.Metal,M.Paver,M.Earth,M.Stripe,M.Glass,M.Lamp,M.Plaster,M.Brick,M.Wood,
    M.Bark,M.Grate,M.Garage,M.Leaves,M.Canvas,M.Bronze,M.Marble,M.Enamel,M.Shoot,M.Display,
    M.Aluminium,M.AutoPaint,M.AutoGlass,M.Tire,M.Neon,M.Linen,M.Packet,M.Cladding,
    M.FloorTile,M.Veneer
  ]),
  hotelLund:family(['hotellund','rancho'],['hotellund','farmelhor'],[
    M.Plain,M.Slab,M.Metal,M.Paver,M.Glass,M.Lamp,M.Plaster,M.Brick,M.Garage,M.Leaves,
    M.Canvas,M.Stone,M.Marble,M.MirrorGlass,M.Petal,M.Display,M.Aluminium,M.Neon,M.Linen,
    M.Packet,M.Cladding,M.FloorTile,M.Veneer,M.Striped
  ]),
}
export type FamilyKey=keyof typeof families

const bySite=new Map<string,FamilyKey>()
export const familyKeys=Object.keys(families) as FamilyKey[]
for(const key of familyKeys){
  for(const site of families[key].sites){
    if(bySite.has(site))throw Error('Família de materiais repetida em '+site)
    bySite.set(site,key)
  }
}

export function familyFor(site:string){
  const key=bySite.get(site)
  if(!key)throw Error('Falta a família de materiais de '+site)
  return key
}
