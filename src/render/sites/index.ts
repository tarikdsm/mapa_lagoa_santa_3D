import type { World } from '../../world/data.ts'
import { Packed } from '../batch.ts'
import { Access, Site } from './site.ts'
import { iate } from './iate.ts'
import { lund } from './lund.ts'
import { rosario } from './rosario.ts'
import { mamaca, neighbors } from './mamaca.ts'
import { biblioteca, escola } from './escola.ts'
import { matriz } from './matriz.ts'
import { piedade } from './piedade.ts'
import { necropolis } from './necropolis.ts'
import { felipe, northPier } from './felipe.ts'
import { horto } from './horto.ts'
import { uaiffel } from './uaiffel.ts'
import { ppsma } from './ppsma.ts'
import { mercadao } from './mercadao.ts'
import { caale } from './caale.ts'
import { picnic } from './picnic.ts'
import { recanto } from './recanto.ts'
import { esuites } from './esuites.ts'
import { lagoon } from './lagoon.ts'
import { atlantica } from './atlantica.ts'
import { feira } from './feira.ts'
import { sebastiao } from './sebastiao.ts'
import { perpetuo } from './socorro.ts'
import { floriano } from './floriano.ts'
import { estadio } from './estadio.ts'
import { fluminense } from './tricolor.ts'
import { areiao } from './areiao.ts'
import { ninho } from './ninho.ts'
import { terminal } from './terminal.ts'
import { topo } from './topo.ts'
import { biblia } from './biblia.ts'
import { aviaozinho } from './aviaozinho.ts'
import { biondini } from './don-biondini.ts'
import { naBrasa } from './na-brasa.ts'
import { cabana } from './cabana.ts'
import { meuBhar } from './bhar.ts'
import { rubao } from './rubao.ts'
import { atual } from './atual.ts'
import { lavo } from './lavo.ts'
import { entrefarma } from './entrefarma.ts'
import { renata } from './renata.ts'
import { rancho } from './rancho.ts'
import { hotelLund } from './hotel-lund.ts'
import { farmelhor } from './farmelhor.ts'
import { florencaNilo } from './florenca-nilo.ts'
import { brasilCacau, lagoaColchoes, boticarioNilo, raphas, amigoECia } from './nilo-arcade.ts'
import { rone } from './rone.ts'
import { martMinas } from './mart.ts'
import { preferido } from './preferido.ts'

export class Landmark extends Packed {
  readonly spots:Site['spots']
  readonly key:string
  readonly label:string
  readonly x:number
  readonly z:number
  readonly glass:Packed
  readonly pool:Packed
  constructor(b:Site){
    super(b)
    this.spots=b.spots
    this.key=b.key
    this.label=b.label
    this.x=b.x
    this.z=b.z
    this.glass=new Packed(b.glass)
    this.pool=new Packed(b.pool)
  }
}

const cache=new WeakMap<World,{models:Landmark[],access:Access,fairAccess:Access}>()
export function sites(w:World){
  const hit=cache.get(w)
  if(hit)return hit
  const access=new Access(),fairAccess=new Access(),models:Landmark[]=[]
  const make=(key:string,label:string,x:number,z:number,build:(b:Site)=>void,channel=access)=>{
    const model=new Site(w,channel,key,label,x,z)
    build(model);models.push(new Landmark(model))
  }
  make('iate','Iate Clube e píer do Joá',320.65,139.735,iate)
  make('lund','Praça Doutor Lund',-269.28,-1598.9,lund)
  make('rosario','Capela de Nossa Senhora do Rosário',-479.1,-1459.25,rosario)
  make('mamaca','Sobrado de Mamaca',-222.1,-1585.03,b=>{mamaca(b);neighbors(b)})
  make('escola','Escola Municipal Dr. Lund',-176.3,-1604.4,escola)
  make('biblioteca','Biblioteca Escolar Dr. Lund',-161.2,-1618.74,biblioteca)
  make('matriz','Santuário Nossa Senhora da Saúde',-245.84,-1658.21,matriz)
  make('piedade','Praça Mãe da Piedade',-250.41,-1698.54,piedade)
  make('tumulo','Túmulo de Peter Lund e colaboradores',-1301.42,-1782.88,necropolis)
  make('felipe','Praça Felipe Rodrigues',166,-1560.6,felipe)
  make('deck','Píer da Praça Felipe Rodrigues',67.2,-1474.67,northPier)
  make('girassol','Parque Girassol e Horto Florestal',209,-1504.3,horto)
  make('uaiffel','Torre UAIffel e terraço da Várzea',264,-113,uaiffel)
  make('mercadao','Mercadão Internacional de Lagoa Santa',-2580.346,1420.826,mercadao)
  make('ppsma','Boeing 737-200 PP-SMA',-2490.04,1418.0,ppsma)
  make('caale','Centro de Arqueologia Annette Laming Emperaire',-593.052,-1628.34,caale)
  make('piquenique','Praça do Piquenique Literário',-1185.257,-379.178,picnic)
  make('olhos','Lagoa Olhos d’Água e academia ao ar livre',-2085.7,504.8,recanto)
  make('esuites','eSuites SPA e pátio da orla',-1370,-193,esuites)
  make('lagoon','Lagoon Prime e terraço',-1568.7,167.4,lagoon)
  make('atlantica','Transamerica Lagoa Santa',-1570,-105,atlantica)
  make('feira','Feira Lagoa Artesanta',-328.61,-1198.638,feira,fairAccess)
  make('sebastiao','Igreja de São Sebastião',327,-390.514,sebastiao)
  make('socorro','Capela Nossa Senhora do Perpétuo Socorro',-1068.18,-1011.19,perpetuo)
  make('floriano','Praça Marechal Floriano Peixoto',-516.66,-1640.77,floriano)
  make('estadio','Estádio Dr. Lindouro Avelar',-767.16,-1664.38,estadio)
  make('fluminense','Arena LG Tricolor · Campo do Fluminense',740.146,-186.495,fluminense)
  make('areiao','Areião · Complexo Esportivo Chafir Alcici',122.06,-591.2,areiao)
  make('ninho','Ninho Skate Park',534.065,-2097.006,ninho)
  make('rodoviaria','Terminal Rodoviário João Cândido Dias de Avelar',-1047.43,-1480.57,terminal)
  make('topo','Topo do Mundo',4275.626,-171.938,topo)
  make('biblia','Praça da Bíblia',-963,-1603,biblia)
  make('aviaozinho','Aviãozinho · T-6 1378',-2065.23,1898.93,aviaozinho)
  make('donbiondini','Don Biondini · Cantina Italiana',-77.666,-1486.806,biondini)
  make('nabrasa','Na Brasa Grill',-70.688,-1461.051,naBrasa)
  make('cabana','Cabana da Praia',-36.47,-1503.768,cabana)
  make('meubhar','Meu Bhar Orla',-16.236,-1518.311,meuBhar)
  make('rubao','Auto Posto Rubão · Centro Empresarial',-1123.067,-1508.468,rubao)
  make('atual','Atual Auto Peças',-1153.023,-1531.014,atual)
  make('lavo','Lavô · Lagoa Santa Centro',-1142.447,-1484.201,lavo)
  make('entrefarma','Entrefarma · Lundcéia',-1144.222,-1493.628,entrefarma)
  make('renata','Renata Móveis',-1095.439,-1469.93,renata)
  make('rancho','Posto Shell · Boca do Rancho',-1631.33,460.53,rancho)
  make('hotellund','Hotel Lund',-1616.168,437.974,hotelLund)
  make('farmelhor','Drogaria FarMelhor',-1612.171,443.511,farmelhor)
  make('florenca','Florença · Supermercado e Padaria',-1601.806,413.131,florencaNilo)
  make('brasilcacau','Chocolates Brasil Cacau',-1594.214,393.294,brasilCacau)
  make('lagoacolchoes','Lagoa Colchões',-1591.923,388.175,lagoaColchoes)
  make('boticarionilo','O Boticário · Vila Joana d’Arc',-1589.745,383.305,boticarioNilo)
  make('raphas','Rapha’s Moda',-1587.137,377.474,raphas)
  make('amigoecia','Amigo & Cia · Pet Shop',-1584.345,371.233,amigoECia)
  make('rone','Grupo Rone · Pinto Alves',-594.875,-2060.685,rone)
  make('martminas','Mart Minas · João Daher',-1126.45,-1447.16,martMinas)
  make('preferido','Posto Preferido',-1623.6,-482.17,preferido)
  const collection={models,access,fairAccess}
  cache.set(w,collection)
  return collection
}
