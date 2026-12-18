import { along, rad, type XZ } from '../world/geo.ts'
import type { World } from '../world/data.ts'
import type { Business } from './commerce.ts'

export type Mode='orbit'|'fly'|'walk'|'tour'|'photo'
export type View={mode:'orbit'|'fly'|'walk';x:number;z:number;yaw:number;pitch:number;distance:number;fov?:number;minHFov?:number;level?:string}
export type Place = {name:string;topic:string;view:View;id?:string;key?:string;aliases?:string[];business?:Business}

export const home:View={mode:'orbit',x:-500,z:-447,yaw:12.4,pitch:-30,distance:2190,fov:58}
export const featured:Place[]=[
  {id:'geral',name:'Lagoa Central',topic:'Visão geral',view:home},
  {id:'iate',name:'Iate Clube',topic:'Clube Náutico Joá · acesso ao píer',view:{mode:'walk',x:335.41,z:142.21,yaw:-79,pitch:0,distance:1.72,fov:62}},
  {id:'pier',name:'Píer do Joá',topic:'Antigo Iate · Lagoa Central',view:{mode:'walk',x:235,z:122.902,yaw:105.8,pitch:.5,distance:1.72,fov:55}},
  {id:'mg',name:'MG-010 · Francisco Botelho',topic:'Rua Acadêmico Nilo Figueiredo',view:{mode:'fly',x:-1937.74,z:1021.33,yaw:64.44,pitch:-1.33,distance:2.63,fov:80}},
  {id:'orla',name:'Avenida Getúlio Vargas',topic:'Calçadão da orla',view:{mode:'walk',x:-1086.6,z:49.1,yaw:-28,pitch:-1,distance:1.72}},
  {id:'matriz',name:'Igreja Matriz',topic:'Nossa Senhora da Saúde',view:{mode:'walk',x:-234.6,z:-1615.83,yaw:-19,pitch:17.8,distance:1.72,fov:65}},
  {id:'santuario',name:'Santuário Nossa Senhora da Saúde',topic:'Interior da Matriz',view:{mode:'walk',x:-245.224,z:-1650.234,yaw:-4.42,pitch:12.3,distance:1.72,fov:74}},
  {id:'cupula',name:'Cúpula da Matriz',topic:'Pinturas da abóbada',view:{mode:'walk',x:-245.8015,z:-1657.7115,yaw:-4.42,pitch:83,distance:1.72,fov:94}},
  {id:'presbiterio',name:'Altar da Matriz',topic:'Presbitério e galeria',view:{mode:'walk',x:-246.2019,z:-1662.896,yaw:-4.42,pitch:8.7,distance:1.72,fov:67}},
  {id:'piedade',name:'Praça Mãe da Piedade',topic:'Pietà e fonte · Centro',view:{mode:'walk',x:-251.54,z:-1704.334,yaw:169.6,pitch:4.9,distance:1.72,fov:50}},
  {id:'letreiro',name:'Letreiro de Lagoa Santa',topic:'Coração · Praça Felipe Rodrigues',view:{mode:'walk',x:100.888,z:-1502.32,yaw:49.23,pitch:-2,distance:1.72,fov:48}},
  {id:'praca',name:'Praça Felipe Rodrigues',topic:'Orla norte · Várzea',view:{mode:'orbit',x:145,z:-1541,yaw:62,pitch:-37,distance:132,fov:57}},
  {id:'alameda',name:'Alameda da praça',topic:'Avenida Belmiro João Salomão',view:{mode:'walk',x:148.314,z:-1541.297,yaw:49.23,pitch:-3,distance:1.72,fov:64}},
  {id:'marco',name:'Marco Zero',topic:'Lei 5.487 de 2025 · Praça Felipe Rodrigues',view:{mode:'orbit',x:140.877,z:-1589.466,yaw:182,pitch:-32,distance:76}},
  {id:'embarque',name:'Píer da Praça Felipe Rodrigues',topic:'Tablado da orla · Lagoa Central',view:{mode:'walk',x:90.084,z:-1492.975,yaw:233,pitch:-8,distance:1.72,fov:63}},
  {id:'atracadouro',name:'Vista da orla norte',topic:'Ponta do píer · Praça Felipe Rodrigues',view:{mode:'walk',x:53.66,z:-1464.293,yaw:47.88,pitch:-3,distance:1.72,fov:57}},
  {id:'lund',name:'Praça Dr. Lund',topic:'Praça Doutor Lund · Centro',view:{mode:'orbit',x:-268.7,z:-1596.2,yaw:76,pitch:-34,distance:91.3,fov:53}},
  {id:'fonte',name:'Fonte e busto de Lund',topic:'Praça Dr. Lund · Centro',view:{mode:'walk',x:-276.55,z:-1596.2,yaw:-58.59,pitch:4.1,distance:1.72,fov:50}},
  {id:'teatro',name:'Anfiteatro Dr. Lund',topic:'Palco da praça · Centro',view:{mode:'walk',x:-279.355,z:-1575.483,yaw:13.8,pitch:8.5,distance:1.72,fov:69}},
  {id:'mamaca',name:'Sobrado de Mamaca',topic:'Casarão Villa Real · Praça Dr. Lund',view:{mode:'walk',x:-234.828,z:-1601.79,yaw:143.2,pitch:8.1,distance:1.72,fov:52}},
  {id:'escola',name:'Escola Dr. Lund',topic:'Grupo Escolar · Praça Dr. Lund',view:{mode:'walk',x:-196.506,z:-1633.208,yaw:145.34,pitch:4.3,distance:1.72,fov:52}},
  {id:'portao',name:'Portão da Escola Dr. Lund',topic:'Vista da escadaria',view:{mode:'walk',x:-189.34,z:-1622.844,yaw:145.34,pitch:10,distance:1.72,fov:54}},
  {id:'biblioteca',name:'Biblioteca Escolar Dr. Lund',topic:'Antiga sede da Biblioteca Municipal',view:{mode:'walk',x:-176.093,z:-1641.244,yaw:145.34,pitch:12.1,distance:1.72,fov:56}},
  {id:'centro',name:'Centro',topic:'Praça Doutor Lund',view:{mode:'orbit',x:-284,z:-1597,yaw:161,pitch:-26,distance:235}},
  {id:'olhos',name:'Lagoa Olhos d’Água',topic:'Dr. Lund',view:{mode:'orbit',x:-2228,z:633,yaw:34,pitch:-28,distance:584}},
  {id:'joa',name:'Joá',topic:'Leste da cidade',view:{mode:'orbit',x:1239,z:-108,yaw:-73,pitch:-25,distance:710}},
  {id:'rosario',name:'Capela do Rosário',topic:'Nossa Senhora do Rosário · adro',view:{mode:'walk',x:-495.3665,z:-1432.2121,yaw:26,pitch:5.5,distance:1.72,fov:49}},
  {id:'nave',name:'Nave da Capela do Rosário',topic:'Corredor e altar',view:{mode:'walk',x:-485.1537,z:-1453.3537,yaw:49.9,pitch:6.3,distance:1.72,fov:65}},
  {id:'pulpito',name:'Púlpito do Rosário',topic:'Interior da capela',view:{mode:'walk',x:-478.065,z:-1458.6224,yaw:-42,pitch:9.2,distance:1.72,fov:60}},
  {id:'altar',name:'Altar do Rosário',topic:'Retábulo · interior da capela',view:{mode:'walk',x:-479.6241,z:-1458.0102,yaw:49.9,pitch:5.5,distance:1.72,fov:57}},
  {id:'tumulo',name:'Túmulo de Peter Lund',topic:'Rua Caiçara · Cemitério do Doutor Lund',view:{mode:'walk',x:-1286.4589,z:-1764.7101,yaw:-39.426,pitch:1,distance:1.72,fov:46}},
  {id:'memorial',name:'Memorial de Lund',topic:'Busto e túmulo dos colaboradores',view:{mode:'walk',x:-1298.7671,z:-1779.6811,yaw:-39.426,pitch:-4,distance:1.72,fov:54}},
  {id:'pequi',name:'Jardim do pequizeiro',topic:'Homenagem a Warming · Brant',view:{mode:'walk',x:-1301.0549,z:-1777.7006,yaw:-90.58,pitch:3,distance:1.72,fov:64}},
  {id:'girassol',name:'Parque Girassol',topic:'Pórtico · Horto Florestal',view:{mode:'walk',x:198.525,z:-1544.883,yaw:132.333,pitch:0.44,distance:1.72,fov:44}},
  {id:'horto',name:'Horto Florestal',topic:'Alameda · Parque Girassol',view:{mode:'walk',x:208.031,z:-1536.222,yaw:132.333,pitch:-2,distance:1.72,fov:64}},
  {id:'brinquedos',name:'Jardim sensorial',topic:'Brinquedos do Parque Girassol',view:{mode:'walk',x:206.938,z:-1512.868,yaw:125.48,pitch:-8,distance:1.72,fov:63}},
  {id:'foguete',name:'Foguete do Girassol',topic:'Parque sensorial',view:{mode:'walk',x:210.625,z:-1506.669,yaw:157.34,pitch:-11,distance:1.72,fov:62}},
  {id:'uaiffel',name:'Torre UAIffel',topic:'Av. Getúlio Vargas · Várzea',view:{mode:'fly',x:307.94,z:-131.691,yaw:247.4,pitch:8.8,distance:7.63,fov:48}},
  {id:'trelica',name:'Sob a torre',topic:'Arcos e treliças · UAIffel',view:{mode:'walk',x:257.077,z:-110.347,yaw:66.42,pitch:26,distance:1.72,fov:80}},
  {id:'terraco',name:'Terraço da Várzea',topic:'UAIffel · Vista para a lagoa',view:{mode:'walk',x:289.051,z:-101.984,yaw:291.7,pitch:14.3,distance:1.72,fov:62}},
  {id:'aviaozinho',name:'Aviãozinho da entrada',topic:'MG-010 · T-6 1378',aliases:['T6','Texan','Avenida Salgado Filho','Parque Aeronáutico','PAMA-LS'],view:{mode:'walk',x:-2074.931,z:1912.402,yaw:32.109,pitch:8.6,distance:1.72,fov:31.5,minHFov:40}},
  {id:'painelt6',name:'Placa do Parque Aeronáutico',topic:'Aviãozinho · canteiro',view:{mode:'walk',x:-2066.687,z:1905.645,yaw:18.154,pitch:16.9,distance:1.72,fov:59,minHFov:46}},
  {id:'motort6',name:'Nariz vermelho do T-6',topic:'Aviãozinho · vista de frente',view:{mode:'walk',x:-2077.807,z:1885.388,yaw:132.086,pitch:9.3,distance:1.72,fov:31,minHFov:45}},
  {id:'asast6',name:'Asas do T-6',topic:'Aviãozinho · perspectiva lateral',view:{mode:'fly',x:-2074.262,z:1901.687,yaw:65.728,pitch:-10,distance:6.4,fov:43,minHFov:59}},
  {id:'capotat6',name:'Cabine de dois lugares',topic:'Aviãozinho · detalhe do T-6',view:{mode:'fly',x:-2069.617,z:1900.506,yaw:56.099,pitch:-13,distance:5.81,fov:34,minHFov:44}},
  {id:'altot6',name:'T-6 visto de cima',topic:'Aviãozinho · desenho das asas',view:{mode:'fly',x:-2064.951,z:1898.562,yaw:222.086,pitch:-89.92,distance:25.2,fov:46,minHFov:39}},
  {id:'ppsma',name:'Boeing 737-200 · PP-SMA',topic:'Mercadão Internacional · antigo avião da VASP',view:{mode:'walk',x:-2498.879,z:1443.658,yaw:14,pitch:8.57,distance:1.72,fov:50}},
  {id:'escada737',name:'Escada do PP-SMA',topic:'Mercadão · acesso à cabine',view:{mode:'walk',x:-2494.825,z:1430.922,yaw:-29.431,pitch:16.99,distance:1.72,fov:59}},
  {id:'cabine',name:'Cabine do PP-SMA',topic:'Mercadão · interior interpretativo',view:{mode:'walk',x:-2498.706,z:1422.893,yaw:60.57,pitch:-16.2,distance:1.72,fov:86}},
  {id:'mercadao',name:'Mercadão Internacional',topic:'Rua das Árvores · Jardim Ipê',view:{mode:'walk',x:-2574.081,z:1373.095,yaw:183.8,pitch:6.223,distance:1.72,fov:45}},
  {id:'vilarejo',name:'Casario do Mercadão',topic:'Fachadas cenográficas · Rua das Árvores',view:{mode:'walk',x:-2600.721,z:1381.318,yaw:128.78,pitch:4.089,distance:1.72,fov:59}},
  {id:'bancas',name:'Bancas do Mercadão',topic:'Empórios · corredor central',view:{mode:'walk',x:-2577.096,z:1390.771,yaw:186.12,pitch:9.31,distance:1.72,fov:78}},
  {id:'galeria',name:'Galeria do Mercadão',topic:'Exposição virtual · 12 pinturas',view:{mode:'walk',x:-2580.181,z:1427.092,yaw:203.82,pitch:0.6,distance:1.72,fov:73}},
  {id:'fumaca',name:'Maria Fumaça',topic:'Réplica · pátio do Mercadão',view:{mode:'walk',x:-2532.275,z:1396.352,yaw:217.15,pitch:2.4,distance:1.72,fov:53}},
  {id:'caale',name:'CAALE · Centro de Arqueologia',topic:'Annette Laming Emperaire · Centro',view:{mode:'walk',x:-594.3,z:-1618.595,yaw:23.647,pitch:-0.5,distance:1.72,fov:60}},
  {id:'acervo',name:'Vitrines do CAALE',topic:'Museu · exposição virtual',view:{mode:'walk',x:-595.133,z:-1626.169,yaw:-5.02,pitch:-11,distance:1.72,fov:74}},
  {id:'ceramica',name:'Cerâmicas',topic:'CAALE · Vasilhas e artefatos',view:{mode:'walk',x:-594.911,z:-1628.397,yaw:93.622,pitch:-28.22,distance:1.72,fov:50}},
  {id:'luzia',name:'Painel sobre Luzia',topic:'CAALE · Reconstituição didática',view:{mode:'walk',x:-591.323,z:-1631.136,yaw:-19.431,pitch:-10.23,distance:1.72,fov:55}},
  {id:'piquenique',name:'Praça do Piquenique Literário',topic:'Orla · Joana d’Arc',view:{mode:'walk',x:-1208.069,z:-357.06,yaw:72.33,pitch:-3.41,distance:1.72,fov:57}},
  {id:'livros',name:'Roda de leitura',topic:'Joana d’Arc · piquenique virtual',view:{mode:'walk',x:-1182.954,z:-378.511,yaw:60.2,pitch:-24.52,distance:1.72,fov:60}},
  {id:'parquinho',name:'Parquinho de madeira',topic:'Praça do Piquenique Literário',view:{mode:'walk',x:-1177.3,z:-397.153,yaw:25.1,pitch:-4.11,distance:1.72,fov:56}},
  {id:'ponte',name:'Entre as torres',topic:'Parquinho · passarela de madeira',view:{mode:'walk',x:-1175.714,z:-404.864,yaw:101.3,pitch:-17,distance:1.72,fov:68}},
  {id:'garcas',name:'Garças da Lagoa',topic:'Piquenique · beira da água',view:{mode:'walk',x:-1161.045,z:-379.601,yaw:113.68,pitch:-25.18,distance:1.72,fov:48}},
  {id:'pista',name:'Pista de Olhos d’Água',topic:'Caminhada · Dr. Lund',view:{mode:'walk',x:-2068.735,z:510.595,yaw:313.7,pitch:-3.607,distance:1.72,fov:54.3}},
  {id:'academia',name:'Academia ao ar livre',topic:'Margem de Olhos d’Água',view:{mode:'walk',x:-2075.661,z:505.659,yaw:277.6,pitch:-6.793,distance:1.72,fov:54}},
  {id:'espelho',name:'Recanto do Poeta',topic:'Lagoa Olhos d’Água · casario',view:{mode:'walk',x:-2428.61,z:376.31,yaw:109.78,pitch:-2.941,distance:1.72,fov:45.31}},
  {id:'esuites',name:'eSuites SPA Lagoa Santa',aliases:['Hotel SPA Lagoa Santa','Rua dos Operários 735','Avenida Getúlio Vargas 2062'],topic:'Hotel e terraços · orla oeste',view:{mode:'fly',x:-1293.825,z:-171.567,yaw:285.886,pitch:-16.67,distance:31,fov:42.1}},
  {id:'hotelspa',name:'Entrada do eSuites',topic:'Rua dos Operários · fachadas',view:{mode:'walk',x:-1423.253,z:-210.854,yaw:108.58,pitch:12,distance:1.72,fov:54}},
  {id:'recepcao',name:'Recepção do eSuites',topic:'Nível da rua alta',view:{mode:'walk',x:-1404.352,z:-204.817,yaw:174.577,pitch:-3,distance:1.72,fov:59}},
  {id:'restaurante',name:'Restaurante do eSuites',topic:'Café da manhã · nível da piscina',view:{mode:'walk',x:-1380.87,z:-210.46,yaw:104.903,pitch:-4,distance:1.72,fov:62}},
  {id:'piscina',name:'Piscina do eSuites',topic:'Orla oeste · vista para a lagoa',view:{mode:'walk',x:-1381.267,z:-193.902,yaw:95.897,pitch:-6.345,distance:1.72,fov:56}},
  {id:'solario',name:'Solário e cascata',topic:'Pátio do eSuites',view:{mode:'walk',x:-1360.753,z:-191.56,yaw:284.192,pitch:6,distance:1.72,fov:61}},
  {id:'varanda',name:'Varanda panorâmica',topic:'Ala sul do eSuites',view:{mode:'walk',x:-1372.824,z:-182.537,yaw:358.365,pitch:-28,distance:1.72,fov:64}},
  {id:'lagoon',name:'Lagoon Prime Hotel',topic:'Av. Acadêmico Nilo Figueiredo · 2425',aliases:['Bristol Lagoa Santa Hotel','Hotel Lagoon','Av. Acadêmico Nilo Figueiredo 2425'],view:{mode:'walk',x:-1602.792,z:201.932,yaw:41.045,pitch:17.1,distance:1.72,fov:54}},
  {id:'saguao',name:'Saguão do Lagoon',topic:'Do lado da avenida',view:{mode:'walk',x:-1582.107,z:186.465,yaw:68.604,pitch:-4.2,distance:1.72,fov:68}},
  {id:'relogios',name:'Relógios da recepção',topic:'Elevador para o terraço',view:{mode:'walk',x:-1577.123,z:186.47,yaw:56.41,pitch:-1,distance:1.72,fov:55.31}},
  {id:'mesaslagoon',name:'Terraço do Lagoon',topic:'Cobertura e bar',view:{mode:'walk',level:'lagoon',x:-1561.938,z:164.586,yaw:242.387,pitch:1.83,distance:1.72,fov:64.32}},
  {id:'dequelagoon',name:'Deque de madeira',topic:'Escada da piscina',view:{mode:'walk',level:'lagoon',x:-1571.888,z:161.506,yaw:290.03,pitch:-9.6,distance:1.72,fov:61.6}},
  {id:'rooftop',name:'Piscina na cobertura',topic:'Nascer do sol a leste',view:{mode:'walk',level:'lagoon',x:-1583.119,z:161.594,yaw:70.224,pitch:-8.82,distance:1.72,fov:61}},
  {id:'janelalagoon',name:'Janela para a Lagoa Central',topic:'Parapeito leste',view:{mode:'walk',level:'lagoon',x:-1562.462,z:152.809,yaw:55.937,pitch:-6.87,distance:1.72,fov:49.9}},
  {id:'transamerica',name:'Transamerica Lagoa Santa',topic:'MG-010 · 2049',aliases:['Ramada Airport Lagoa Santa','Ramada Hotel','Avenida Acadêmico Nilo Figueiredo 2049'],view:{mode:'walk',x:-1608.859,z:-109.324,yaw:104.67,pitch:14,distance:1.72,fov:55}},
  {id:'balcao',name:'Recepção do Transamerica',topic:'Balcão e mezanino',view:{mode:'walk',x:-1586.187,z:-104.32,yaw:154.352,pitch:0.4,distance:1.72,fov:61}},
  {id:'estar',name:'Salão de estar',topic:'Pé-direito duplo',view:{mode:'walk',x:-1582.288,z:-100.736,yaw:353.365,pitch:10.03,distance:1.72,fov:63}},
  {id:'cafe',name:'Café da manhã',topic:'Restaurante do Transamerica',view:{mode:'walk',x:-1578.534,z:-109.635,yaw:49.276,pitch:-0.8,distance:1.72,fov:62}},
  {id:'suite',name:'Suíte do Transamerica',topic:'Vista da cama e do armário',view:{mode:'walk',level:'suite',x:-1568.555,z:-89.873,yaw:253.157,pitch:-5.3,distance:1.72,fov:58.12}},
  {id:'banheira',name:'Janela da suíte',topic:'Banheira e varanda',view:{mode:'walk',level:'suite',x:-1572.493,z:-89.215,yaw:58.175,pitch:-11,distance:1.72,fov:64.65}},
  {id:'cascata',name:'Piscina do Transamerica',topic:'Cascata de pastilhas',view:{mode:'walk',level:'atlantica',x:-1576.27,z:-98.647,yaw:78.214,pitch:-4.938,distance:1.72,fov:59.61}},
  {id:'barcobertura',name:'Bar da cobertura',topic:'Pergolado de madeira',view:{mode:'walk',level:'atlantica',x:-1573.021,z:-107.445,yaw:138.535,pitch:-4,distance:1.72,fov:65}},
  {id:'parapeito',name:'Lagoa vista da cobertura',topic:'Transamerica · sol da manhã',view:{mode:'walk',level:'atlantica',x:-1566.527,z:-93.787,yaw:65.759,pitch:-8,distance:1.72,fov:49}},
  {id:'feira',name:'Feira Lagoa Artesanta',topic:'Acesso norte · Corredor de barracas',aliases:['domingo','artesanato','horto','feira de arte e artesanato','feira da orla'],view:{mode:'walk',x:-313.268,z:-1305.572,yaw:-127.367,pitch:-3,distance:1.72,fov:60}},
  {id:'bolsas',name:'Artesanato da orla',topic:'Bolsas e costura',view:{mode:'walk',x:-335.222,z:-1281.485,yaw:-218.602,pitch:-13,distance:1.72,fov:55}},
  {id:'paineis',name:'Pinturas da lagoa',topic:'Feira · Arte e tecidos',view:{mode:'walk',x:-337.949,z:-1276.142,yaw:-107.972,pitch:-10,distance:1.72,fov:53}},
  {id:'quitandas',name:'Quitandas de Minas',topic:'Feira · Pão de queijo e doces',view:{mode:'walk',x:-322.416,z:-1160.549,yaw:-221.528,pitch:-12,distance:1.72,fov:53}},
  {id:'toldos',name:'Curva da feira',topic:'Av. Getúlio Vargas · Vista aérea',view:{mode:'fly',x:-334.614,z:-1221.403,yaw:137.228,pitch:-19,distance:9.573,fov:57}},
  {id:'sebastiao',name:'Igreja de São Sebastião',topic:'Melo Viana · Várzea',aliases:['paróquia são sebastião','capela de são sebastião','igreja da várzea'],view:{mode:'walk',x:310.771,z:-372.104,yaw:27.851,pitch:16.32,distance:1.72,fov:57.16}},
  {id:'arcos',name:'Arcos da nave',topic:'São Sebastião · Nave central',view:{mode:'walk',x:320.553,z:-389.889,yaw:77.088,pitch:10.8,distance:1.72,fov:65.6}},
  {id:'vitrais',name:'Vitrais da Várzea',topic:'São Sebastião · Corredor lateral',view:{mode:'walk',x:333.096,z:-386.609,yaw:317.391,pitch:-5,distance:1.72,fov:73}},
  {id:'torres',name:'Torres de São Sebastião',topic:'Várzea · Vista aérea',view:{mode:'fly',x:304.399,z:-366.693,yaw:41.212,pitch:-27,distance:23.21,fov:40}},
  {id:'socorro',name:'Capela Nossa Senhora do Perpétuo Socorro',topic:'Centro · Acadêmico Nilo Figueiredo',aliases:['igreja do perpétuo socorro','capela do perpétuo socorro','torre verde'],view:{mode:'walk',x:-1046.63,z:-1018.36,yaw:259.126,pitch:20.7,distance:1.72,fov:56}},
  {id:'campanario',name:'Cúpula de vidro verde',topic:'Perpétuo Socorro · Vista aérea',view:{mode:'fly',x:-1041.663,z:-1015.606,yaw:261.126,pitch:-37,distance:25,fov:42}},
  {id:'lustres',name:'Nave do Perpétuo Socorro',topic:'Arcos e lustres',view:{mode:'walk',x:-1064.586,z:-1013.839,yaw:234.126,pitch:8.4,distance:1.72,fov:70}},
  {id:'abside',name:'Capela lateral',topic:'Perpétuo Socorro · Janelas em leque',view:{mode:'walk',x:-1072.409,z:-1014.759,yaw:143.126,pitch:6,distance:1.72,fov:67}},
  {id:'floriano',name:'Praça Marechal Floriano Peixoto',topic:'Centro · Fonte e bancos curvos',aliases:['praça floriano peixoto','praça marechal floreano peixoto','praça da fonte'],view:{mode:'walk',x:-511.1,z:-1642.346,yaw:254.995,pitch:-3.5,distance:1.72,fov:62}},
  {id:'canteiro',name:'Jardim entre as palmeiras',topic:'Praça Floriano Peixoto',view:{mode:'walk',x:-503.015,z:-1654.258,yaw:200.995,pitch:-8,distance:1.72,fov:62}},
  {id:'chafariz',name:'Chafariz da Praça Floriano Peixoto',topic:'Bacias de pastilhas e jato iluminado',view:{mode:'walk',x:-516.021,z:-1645.427,yaw:188.995,pitch:-4,distance:1.72,fov:64}},
  {id:'ilhas',name:'Jardins e travessias',topic:'Praça Floriano Peixoto · Vista aérea',view:{mode:'fly',x:-518.674,z:-1666.634,yaw:171.995,pitch:-28,distance:17.55,fov:54}},
  {id:'estadio',name:'Estádio Dr. Lindouro Avelar',topic:'Lagoa Santa Esporte Clube · Vista aérea',aliases:['campo do lagoa','lsec','lagoa santa esporte clube','estádio lindolfo avelar'],view:{mode:'fly',x:-746.116,z:-1552.746,yaw:-4.917,pitch:-36.2,distance:86,fov:54}},
  {id:'gramado',name:'Grande área',topic:'Estádio · Campo principal',view:{mode:'walk',x:-745.217,z:-1624.9,yaw:92.083,pitch:-5,distance:1.72,fov:64}},
  {id:'arquibancada',name:'Arquibancada do Lagoa',topic:'Estádio · Lateral coberta',view:{mode:'walk',x:-734.904,z:-1680.3,yaw:-116.917,pitch:-4.33,distance:1.72,fov:63}},
  {id:'society',name:'Campo society',topic:'Estádio · Projeto da quadra',view:{mode:'walk',x:-692.616,z:-1663.57,yaw:-176.917,pitch:-4,distance:1.72,fov:67}},
  {id:'areia',name:'Campo de areia',topic:'Estádio · Junto à sede',view:{mode:'walk',x:-758.455,z:-1723.031,yaw:2.083,pitch:-3,distance:1.72,fov:60}},
  {id:'fluminense',name:'Campo do Fluminense',topic:'Várzea · Arena LG Tricolor',aliases:['arena lg tricolor','campo da Várzea','fluminense esporte clube','arena do Fluminense'],view:{mode:'fly',x:841.449,z:-282.904,yaw:-140.868,pitch:-27.7,distance:76,fov:48,minHFov:64}},
  {id:'portaoarena',name:'Entrada da Arena LG',topic:'Fluminense · Rua Nossa Senhora Aparecida',view:{mode:'walk',x:799.669,z:-222.938,yaw:-132.168,pitch:2.7,distance:1.72,fov:42,minHFov:47}},
  {id:'sintetico',name:'Gramado do Fluminense',topic:'Fluminense · Círculo central',view:{mode:'walk',x:745.082,z:-163.441,yaw:-28.668,pitch:4.1,distance:1.72,fov:47,minHFov:48}},
  {id:'salaoarena',name:'Salão da arena',topic:'Fluminense · Cobertura metálica',view:{mode:'walk',x:797.836,z:-191.867,yaw:-9.568,pitch:2.61,distance:1.72,fov:61}},
  {id:'areiaarena',name:'Quadras de areia da arena',topic:'Fluminense · Atrás do gol leste',view:{mode:'walk',x:800.818,z:-184.86,yaw:136.732,pitch:-5,distance:1.72,fov:54}},
  {id:'torcidaflu',name:'Arquibancada do Fluminense',topic:'Fluminense · Lateral da Rua Santa Luzia',view:{mode:'walk',x:741.709,z:-145.9,yaw:-5.868,pitch:-4.2,distance:1.72,fov:48}},
  {id:'sedetri',name:'Sede tricolor',topic:'Fluminense · Escada externa',view:{mode:'walk',x:729.751,z:-191.276,yaw:-27.268,pitch:3,distance:1.72,fov:37,minHFov:44}},
  {id:'janelatri',name:'Janela sobre o campo',topic:'Fluminense · Andar superior',view:{mode:'walk',x:715.545,z:-221.016,yaw:103.232,pitch:-5.44,distance:1.72,fov:48}},
  {id:'areiao',name:'Areião',topic:'Complexo Esportivo Chafir Alcici · Várzea',aliases:['areião da lagoa','chafir alcici','complexo esportivo chafir alcici'],view:{mode:'walk',x:130.258,z:-554.082,yaw:-61.435,pitch:9.1,distance:1.72,fov:56}},
  {id:'pergolado',name:'Pergolado de madeira',topic:'Areião · Entrada da orla',view:{mode:'walk',x:118.838,z:-560.067,yaw:-63.435,pitch:2.21,distance:1.72,fov:67}},
  {id:'playareiao',name:'Brinquedos de madeira',topic:'Areião · Ponte e escorregador',view:{mode:'walk',x:101.951,z:-591.145,yaw:5.565,pitch:3,distance:1.72,fov:66}},
  {id:'quiosque',name:'Quiosque e solário',topic:'Areião · Terraço junto à água',view:{mode:'walk',x:138.455,z:-640.514,yaw:205.565,pitch:3,distance:1.72,fov:63}},
  {id:'duchas',name:'Duchas e academia',topic:'Areião · Exercícios ao ar livre',view:{mode:'walk',x:96.959,z:-560.018,yaw:-110.435,pitch:-4,distance:1.72,fov:64}},
  {id:'volei',name:'Vôlei de praia',topic:'Areião · Quadra 2',aliases:['futevôlei','voleibol'],view:{mode:'walk',x:104.329,z:-533.666,yaw:-11.435,pitch:-1,distance:1.72,fov:64}},
  {id:'peteca',name:'Quadras de peteca',topic:'Areião · Quadras 3 e 4',view:{mode:'walk',x:81.513,z:-491.298,yaw:38.565,pitch:-4,distance:1.72,fov:63}},
  {id:'parcao',name:'Parcão',topic:'Areião · Circuito para cães',aliases:['pet play','espaço pet'],view:{mode:'walk',x:90.028,z:-526.177,yaw:-119.435,pitch:-11,distance:1.72,fov:67}},
  {id:'beiradagua',name:'Garças na margem',topic:'Areião · Vista para o poente',view:{mode:'walk',x:76.965,z:-579.905,yaw:-53.435,pitch:-6.5,distance:1.72,fov:58}},
  {id:'chafir',name:'Quadras de areia',topic:'Areião · Vista aérea',view:{mode:'fly',x:18.754,z:-538.876,yaw:70.565,pitch:-34,distance:71,fov:52}},
  {id:'ninho',name:'Ninho Skate Park',topic:'Pistas e arquibancadas · Vista aérea',aliases:['praça de skate','pista de skate','skatepark'],view:{mode:'fly',x:529.303,z:-2029.232,yaw:4.405,pitch:-40,distance:58,fov:51}},
  {id:'portarianinho',name:'Entrada do Ninho',topic:'Escadaria e prédio de apoio',view:{mode:'walk',x:529.665,z:-2056.945,yaw:5.505,pitch:18,distance:1.72,fov:58}},
  {id:'patio',name:'Pátio do Ninho',topic:'Árvores entre as duas pistas',view:{mode:'walk',x:532.078,z:-2081.991,yaw:-18.495,pitch:0,distance:1.72,fov:60}},
  {id:'street',name:'Pista street',topic:'Ninho · Escadas e corrimãos',view:{mode:'walk',x:519.061,z:-2105.643,yaw:42.405,pitch:-7,distance:1.72,fov:59}},
  {id:'quarter',name:'Quarter pipe',topic:'Ninho · Rampa com arco',view:{mode:'walk',x:537.154,z:-2118.049,yaw:54.405,pitch:-4,distance:1.72,fov:59}},
  {id:'torcida',name:'Arquibancada do Ninho',topic:'Ninho · Vista da pista street',view:{mode:'walk',x:527.236,z:-2123.984,yaw:159.405,pitch:-12,distance:1.72,fov:67}},
  {id:'bowl',name:'Bowl do Ninho',topic:'Parte rasa · 1,40 m',view:{mode:'walk',x:560.672,z:-2102.094,yaw:-160.595,pitch:-9,distance:1.72,fov:63}},
  {id:'fundobowl',name:'Fundo do bowl',topic:'Parte funda · 2,40 m',view:{mode:'walk',x:552.786,z:-2084.869,yaw:8.405,pitch:-4,distance:1.72,fov:65}},
  {id:'rodoviaria',name:'Rodoviária',topic:'Terminal João Cândido Dias de Avelar',aliases:['terminal rodoviário','terminal de ônibus','joão cândido dias de avelar','rodoviária de lagoa santa'],view:{mode:'walk',x:-1027.954,z:-1461.479,yaw:-39.395,pitch:1,distance:1.72,fov:43}},
  {id:'plataforma',name:'Ilha das palmeiras',topic:'Rodoviária · Baia da linha 6002',view:{mode:'walk',x:-1022.63,z:-1454.168,yaw:-28.395,pitch:3,distance:1.72,fov:42}},
  {id:'guiche',name:'Guichê 08',topic:'Rodoviária · Bilhetagem',view:{mode:'walk',x:-1044.26,z:-1485.91,yaw:-105.395,pitch:-5,distance:1.72,fov:54}},
  {id:'espera',name:'Salão de espera',topic:'Rodoviária · Bancos e cobertura metálica',view:{mode:'walk',x:-1047.841,z:-1491.054,yaw:34.605,pitch:2,distance:1.72,fov:62}},
  {id:'cafe02',name:'Café da plataforma',topic:'Rodoviária · Loja 02',view:{mode:'walk',x:-1043.443,z:-1468.553,yaw:94.605,pitch:-3,distance:1.72,fov:63}},
  {id:'porta6002',name:'Porta de embarque',topic:'Rodoviária · Linha 6002 Lapinha',view:{mode:'walk',x:-1036.193,z:-1464.084,yaw:29.605,pitch:-6,distance:1.72,fov:65}},
  {id:'onibus',name:'Dentro do ônibus',topic:'Rodoviária · Corredor entre as poltronas',aliases:['ônibus 6002','linha 6002 lapinha','ônibus lagoa viva'],view:{mode:'walk',x:-1033.801,z:-1468.177,yaw:-8.395,pitch:-9,distance:1.72,fov:69}},
  {id:'motorista',name:'Posto do motorista',topic:'Rodoviária · Volante e para-brisa',view:{mode:'walk',x:-1033.888,z:-1468.558,yaw:138.605,pitch:-31,distance:1.72,fov:70}},
  {id:'terminalalto',name:'Pátio da rodoviária',topic:'Rua Aquiles de Lisboa · Vista aérea',view:{mode:'fly',x:-1027.415,z:-1433.993,yaw:-14.395,pitch:-47,distance:63,fov:50}},
  {id:'biblia',name:'Praça da Bíblia',topic:'Jardins · Av. Prefeito João Daher',aliases:['Praça Dom Pedro','rotatória da bandeira','praça da bandeira'],view:{mode:'walk',x:-982.62,z:-1583.38,yaw:45,pitch:7,distance:1.72,fov:45}},
  {id:'basebandeira',name:'Base do mastro',topic:'Praça da Bíblia · Chapa de ancoragem',view:{mode:'walk',x:-965.7,z:-1601.6,yaw:62,pitch:-18,distance:1.72,fov:57}},
  {id:'leques',name:'Palmeira de leque',topic:'Praça da Bíblia · Canteiro sul',view:{mode:'walk',x:-956.17,z:-1596.17,yaw:-126,pitch:11,distance:1.72,fov:55}},
  {id:'florbiblia',name:'Árvore de flores roxas',topic:'Praça da Bíblia · Passeio circular',view:{mode:'walk',x:-948.5,z:-1588.5,yaw:46,pitch:8,distance:1.72,fov:49}},
  {id:'mastrobiblia',name:'Mastro de 38 m',topic:'Praça da Bíblia · Av. Prefeito João Daher',view:{mode:'fly',x:-931,z:-1542,yaw:-27,pitch:-29,distance:50,fov:50}},
  {id:'bandeira',name:'Bandeira do Brasil',topic:'Praça da Bíblia · Vista para a lagoa',aliases:['bandeira nacional','bandeira brasileira'],view:{mode:'fly',x:-971.3,z:-1623.32,yaw:148,pitch:-3,distance:36.75,fov:24}},
  {id:'jardimbiblia',name:'Desenho dos canteiros',topic:'Praça da Bíblia · Planta do jardim',view:{mode:'fly',x:-963,z:-1602.9,yaw:0,pitch:-89.9,distance:84,fov:46}},
  {id:'topo',name:'Topo do Mundo',topic:'Vista da Lagoa Central · Encosta leste',aliases:['trilha topo do mundo','mirante','lagoinha de fora'],view:{mode:'walk',x:4180.8,z:-388.2,yaw:-91,pitch:-4.5,distance:1.72,fov:25}},
  {id:'carlosdias',name:'Rua Carlos Dias Ribeiro',topic:'Início da trilha do Topo do Mundo',view:{mode:'walk',x:2130.4,z:-402.59,yaw:110,pitch:-2,distance:1.72,fov:59}},
  {id:'lgt025',name:'LGT-025',topic:'Estrada de terra · Topo do Mundo',view:{mode:'walk',x:3127.6,z:-352.5,yaw:69,pitch:-1,distance:1.72,fov:53}},
  {id:'bifurcacao',name:'Bifurcação da trilha',topic:'Entrada na encosta · Traçado estimado',view:{mode:'walk',x:4024,z:-663.6,yaw:84,pitch:-3,distance:1.72,fov:60}},
  {id:'encosta',name:'Subida pela encosta',topic:'Trilha estreita · Traçado estimado',view:{mode:'walk',x:4109.3,z:-495.6,yaw:146,pitch:7.2,distance:1.72,fov:63}},
  {id:'crista',name:'Crista do Topo do Mundo',topic:'Curva do caminho · Cerca de 954 m',view:{mode:'walk',x:4259.7,z:-180.6,yaw:-91,pitch:-4,distance:1.72,fov:38}},
  {id:'bicicleta',name:'Bicicleta na crista',topic:'Topo do Mundo · Cena de cicloturismo',aliases:['bike','mtb','mountain bike'],view:{mode:'walk',x:4279.3,z:-174.5,yaw:-129,pitch:-12,distance:1.72,fov:36}},
  {id:'lgt305',name:'LGT-305',topic:'Volta para a bifurcação',view:{mode:'walk',x:4372.9,z:-522.1,yaw:-98,pitch:-4,distance:1.72,fov:52}},
  {id:'preferido',name:'Posto Preferido',topic:'PETRONAS · Av. Acadêmico Nilo Figueiredo, 1750',aliases:['posto de gasolina','posto petronas','ponto de parada','Nexta','posto de combustível'],view:{mode:'walk',x:-1616.184,z:-458.711,yaw:-25.284,pitch:11.77,distance:1.72,fov:56,minHFov:75}},
  {id:'bombas',name:'Bombas de combustível',topic:'Posto Preferido · Primeira ilha',view:{mode:'walk',x:-1619.244,z:-476.46,yaw:-153.851,pitch:-2,distance:1.72,fov:67,minHFov:62}},
  {id:'pistapref',name:'Cobertura da pista',topic:'Posto Preferido · Faixa de luz',view:{mode:'walk',x:-1620.998,z:-490.318,yaw:-174.54,pitch:2.029,distance:1.72,fov:58,minHFov:74}},
  {id:'lojapref',name:'Loja de conveniência',topic:'Posto Preferido · Acesso às mesas',view:{mode:'walk',x:-1620.255,z:-462.05,yaw:169.06,pitch:2.8,distance:1.72,fov:52,minHFov:74}},
  {id:'cafepref',name:'Café na parada',topic:'Posto Preferido · Balcão e pista',view:{mode:'walk',x:-1619.468,z:-448.325,yaw:7.976,pitch:-2.891,distance:1.72,fov:70,minHFov:70}},
  {id:'martminas',name:'Mart Minas',topic:'Atacado e varejo · Av. Prefeito João Daher, 787',aliases:['Apoio Mineiro','Supermercado Apoio Mineiro','supermercado mart minas','atacarejo'],view:{mode:'walk',x:-1148.021,z:-1454.316,yaw:119.68,pitch:10.48,distance:1.72,fov:62,minHFov:80}},
  {id:'entradamart',name:'Entrada do Mart Minas',topic:'Mart Minas · Acesso da avenida',view:{mode:'walk',x:-1150.91,z:-1441.095,yaw:140.23,pitch:5.44,distance:1.72,fov:57,minHFov:62}},
  {id:'hortifruti',name:'Bancas do hortifruti',topic:'Mart Minas · Frutas e legumes',view:{mode:'walk',x:-1138.274,z:-1424.88,yaw:128.05,pitch:4.2,distance:1.72,fov:66,minHFov:76}},
  {id:'atacado',name:'Corredor de atacado',topic:'Mart Minas · Prateleiras altas',view:{mode:'walk',x:-1123.711,z:-1431.427,yaw:141.04,pitch:7,distance:1.72,fov:66,minHFov:71}},
  {id:'caixasmart',name:'Caixas do Mart Minas',topic:'Mart Minas · Linha de saída',view:{mode:'walk',x:-1127.335,z:-1431.57,yaw:1.29,pitch:-1.5,distance:1.72,fov:61,minHFov:73}},
  {id:'rubao',name:'Posto Rubão',topic:'Centro Empresarial Rubão · Av. Prefeito João Daher, 770',aliases:['Auto Posto LS Lundcea','Posto de gasolina','Posto Lundcéia','Bandeira Branca'],view:{mode:'walk',x:-1115.897,z:-1483.115,yaw:-13.75,pitch:10.244,distance:1.72,fov:59,minHFov:80}},
  {id:'pistarubao',name:'Pista do Rubão',topic:'Posto Rubão · Entrada da avenida',view:{mode:'walk',x:-1115.349,z:-1498.314,yaw:-40.486,pitch:6.291,distance:1.72,fov:65,minHFov:76}},
  {id:'abastecer',name:'Ilha de abastecimento',topic:'Posto Rubão · Bomba e mangueiras',view:{mode:'walk',x:-1115.933,z:-1510.144,yaw:-167.18,pitch:0.31,distance:1.72,fov:63,minHFov:72}},
  {id:'rubnoite',name:'Vista para a João Daher',topic:'Posto Rubão · Acesso da Aquiles de Lisboa',view:{mode:'walk',x:-1123.922,z:-1526.237,yaw:-188.37,pitch:10.325,distance:1.72,fov:62,minHFov:75}},
  {id:'atual',name:'Atual Auto Peças',topic:'Peças automotivas · Av. Prefeito João Daher, 770',aliases:['Atual Autopeças','loja de autopeças'],view:{mode:'walk',x:-1139.808,z:-1515.757,yaw:-41.76,pitch:8.737,distance:1.72,fov:58,minHFov:82}},
  {id:'portaatual',name:'Entrada da Atual',topic:'Atual Auto Peças · Porta de correr',view:{mode:'walk',x:-1150.815,z:-1524.375,yaw:-33.026,pitch:-3.37,distance:1.72,fov:68,minHFov:66}},
  {id:'prateleiras',name:'Óleos e baterias',topic:'Atual Auto Peças · Expositores centrais',view:{mode:'walk',x:-1154.2,z:-1528.842,yaw:-23.593,pitch:-5,distance:1.72,fov:69,minHFov:70}},
  {id:'rodasatual',name:'Conjunto de rodas',topic:'Atual Auto Peças · Mostruário',view:{mode:'walk',x:-1145.979,z:-1531.028,yaw:-12.373,pitch:-3.86,distance:1.72,fov:66,minHFov:68}},
  {id:'vendasatual',name:'Balcão de vendas',topic:'Atual Auto Peças · Lateral do galpão',view:{mode:'walk',x:-1146.191,z:-1536.983,yaw:32.36,pitch:1.78,distance:1.72,fov:64,minHFov:62}},
  {id:'lavo',name:'Lavanderia Lavô Lagoa Santa Centro',topic:'Av. Prefeito João Daher, 770 · Loja 03',aliases:['Lavô Centro','Lavô Lagoa Santa','Lavanderia Centro'],view:{mode:'walk',x:-1136.594,z:-1476.22,yaw:-35.52,pitch:2.477,distance:1.72,fov:54,minHFov:61}},
  {id:'lavadoras',name:'Lavadoras e secadoras',topic:'Lavô · Portas frontais',view:{mode:'walk',x:-1141.836,z:-1484.076,yaw:-109.141,pitch:-12.614,distance:1.72,fov:69,minHFov:72}},
  {id:'balcaolavo',name:'Bancada da lavanderia',topic:'Lavô · Vista para a avenida',view:{mode:'walk',x:-1143.321,z:-1485.556,yaw:119.784,pitch:-8.95,distance:1.72,fov:67,minHFov:64}},
  {id:'entrefarma',name:'Farmácia Entrefarma · Lundcéia',topic:'Av. Prefeito João Daher, 770 · Loja 04',aliases:['Drogaria Farmaalves','Entrefarma Lagoa Santa','Entrefarma Lundcéia'],view:{mode:'walk',x:-1126.992,z:-1497.972,yaw:-96.56,pitch:6.461,distance:1.72,fov:62,minHFov:73}},
  {id:'entradaentre',name:'Vitrine da Entrefarma',topic:'Entrefarma · Entrada do pátio',view:{mode:'walk',x:-1134.92,z:-1499.688,yaw:-121.562,pitch:9.151,distance:1.72,fov:65,minHFov:74}},
  {id:'salaoentre',name:'Prateleiras da farmácia',topic:'Entrefarma · Acesso ao salão',view:{mode:'walk',x:-1140.636,z:-1495.093,yaw:-149.58,pitch:-4.252,distance:1.72,fov:71,minHFov:72}},
  {id:'balcaoentre',name:'Balcão da farmácia',topic:'Entrefarma · Corredor central',view:{mode:'walk',x:-1145.085,z:-1491.642,yaw:-95.246,pitch:-1.873,distance:1.72,fov:69,minHFov:65}},
  {id:'renata',name:'Renata Móveis',topic:'Av. Prefeito João Daher, 755 · Loja de móveis',aliases:['Renata Móveis Lagoa Santa','Loja de móveis na João Daher'],view:{mode:'walk',x:-1109.318,z:-1488.961,yaw:146.286,pitch:9.722,distance:1.72,fov:49,minHFov:66}},
  {id:'vitrinerenata',name:'Entrada da Renata Móveis',topic:'Mostruário no passeio',view:{mode:'walk',x:-1102.892,z:-1477.197,yaw:141.057,pitch:3.831,distance:1.72,fov:74,minHFov:68}},
  {id:'buferenata',name:'Bufê de madeira e sala de jantar',topic:'Renata Móveis · Salão térreo',view:{mode:'walk',x:-1093.115,z:-1473.327,yaw:142.917,pitch:-9.677,distance:1.72,fov:62,minHFov:58}},
  {id:'cristaleira',name:'Painel com cristaleira',topic:'Renata Móveis · Luz nas prateleiras',view:{mode:'walk',x:-1086.926,z:-1471.963,yaw:154.787,pitch:-13.25,distance:1.72,fov:58,minHFov:59}},
  {id:'rancho',name:'Posto Shell Boca do Rancho',topic:'Av. Acadêmico Nilo Figueiredo, 2563',aliases:['Posto Boca do Rancho','Auto Posto LS Santos Dumont','Shell Nilo Figueiredo 2563'],view:{mode:'walk',x:-1630.061,z:441.05,yaw:181.983,pitch:3.779,distance:1.72,fov:49,minHFov:63}},
  {id:'pistashell',name:'Pista do Boca do Rancho',topic:'Posto Shell · Vista da avenida',view:{mode:'walk',x:-1649.517,z:445.351,yaw:129.743,pitch:2.572,distance:1.72,fov:39.3,minHFov:59}},
  {id:'bombashell',name:'Bombas da Shell',topic:'Boca do Rancho · Entre as ilhas',view:{mode:'walk',x:-1627.923,z:454.001,yaw:195.731,pitch:-3.331,distance:1.72,fov:76,minHFov:69}},
  {id:'saidashell',name:'Acesso da Comandante Victor',topic:'Boca do Rancho · Vista do pátio',view:{mode:'walk',x:-1615.29,z:454.226,yaw:249.555,pitch:3.61,distance:1.72,fov:46,minHFov:61}},
  {id:'hotellund',name:'Hotel Lund',topic:'Av. Acadêmico Nilo Figueiredo, 2563',aliases:['Hotel Lund Lagoa Santa','Hotel de Vila Joana DArc'],view:{mode:'walk',x:-1640.235,z:445.398,yaw:86.235,pitch:10.432,distance:1.72,fov:43,minHFov:63}},
  {id:'portalhotel',name:'Entrada do Hotel Lund',topic:'Nilo Figueiredo · Nº 2563',view:{mode:'walk',x:-1620.963,z:439.186,yaw:75.725,pitch:1.914,distance:1.72,fov:64,minHFov:62}},
  {id:'escadalund',name:'Escada do Hotel Lund',topic:'Hotel Lund · Subida à recepção',view:{mode:'walk',x:-1617.036,z:438.199,yaw:75.725,pitch:24.945,distance:1.72,fov:68,minHFov:68}},
  {id:'salalund',name:'Sala de TV',topic:'Hotel Lund · Espera',view:{mode:'walk',level:'piso-lund',x:-1617.136,z:433.465,yaw:90.978,pitch:-9.533,distance:1.72,fov:58,minHFov:65}},
  {id:'recepcaolund',name:'Recepção do Hotel Lund',topic:'Hotel Lund · Balcão em L',view:{mode:'walk',level:'piso-lund',x:-1611.034,z:437.923,yaw:227.235,pitch:-9.18,distance:1.72,fov:65,minHFov:65}},
  {id:'quartolund',name:'Quarto triplo',topic:'Hotel Lund · Três camas de solteiro',view:{mode:'walk',level:'piso-lund',x:-1609.116,z:446.693,yaw:-48.595,pitch:-14.778,distance:1.72,fov:61,minHFov:69}},
  {id:'farmelhor',name:'Drogaria FarMelhor',topic:'Av. Acadêmico Nilo Figueiredo, 2563',aliases:['Farmácia FarMelhor','Drogarias FarMelhor','Drogaria Vila Joana Darc'],view:{mode:'walk',x:-1624.126,z:447.659,yaw:70.641,pitch:5.122,distance:1.72,fov:52,minHFov:72}},
  {id:'portafarmelhor',name:'Marquise da FarMelhor',topic:'Vila Joana Darc · Entrada',view:{mode:'walk',x:-1621.408,z:440.031,yaw:127.825,pitch:0.134,distance:1.72,fov:57,minHFov:64}},
  {id:'balcaofarmelhor',name:'Balcão da FarMelhor',topic:'Drogaria · Atendimento',view:{mode:'walk',x:-1615.426,z:442.128,yaw:108.844,pitch:-8.486,distance:1.72,fov:67,minHFov:68}},
  {id:'gondolasfar',name:'Corredor da FarMelhor',topic:'Drogaria · Vista para o posto',view:{mode:'walk',x:-1610.269,z:443.592,yaw:252.305,pitch:-8.362,distance:1.72,fov:69,minHFov:66}},
  {id:'florenca',name:'Florença · Padaria e Supermercado',topic:'Santos Dumont · Padaria, lanchonete e mercado',aliases:['Padaria e Supermercado Florença','Florença 2551','Supermercado Florença'],view:{mode:'walk',x:-1622.038,z:422.881,yaw:72.577,pitch:5.117,distance:1.72,fov:57,minHFov:78}},
  {id:'cafeflor',name:'Mesas da lanchonete',topic:'Florença · Mesas de granito e cadeiras de ripas',view:{mode:'walk',x:-1608.286,z:421.407,yaw:184.101,pitch:-6.781,distance:1.72,fov:63,minHFov:68}},
  {id:'balcaoflor',name:'Vitrine da padaria',topic:'Florença · Coifa e balcão de madeira',view:{mode:'walk',x:-1606.476,z:414.809,yaw:133.74,pitch:-5.048,distance:1.72,fov:55,minHFov:58}},
  {id:'feiraflor',name:'Hortifruti da Florença',topic:'Bancas de frutas e verduras',view:{mode:'walk',x:-1604.832,z:410.385,yaw:62.101,pitch:-7.35,distance:1.72,fov:61,minHFov:65}},
  {id:'prateleiraflor',name:'Corredores do supermercado',topic:'Florença · Gôndolas e geladeiras',view:{mode:'walk',x:-1598.194,z:408.332,yaw:115.101,pitch:-6,distance:1.72,fov:57,minHFov:57}},
  {id:'caixaflor',name:'Caixas da Florença',topic:'Mercado · Saída para a avenida',view:{mode:'walk',x:-1596.55,z:403.545,yaw:-36.899,pitch:-6,distance:1.72,fov:57,minHFov:62}},
  {id:'brasilcacau',name:'Chocolates Brasil Cacau',topic:'Av. Acadêmico Nilo Figueiredo, 2525',aliases:['Brasil Cacau 2525','Chocolateria Brasil Cacau'],view:{mode:'walk',x:-1604.656,z:390.147,yaw:94.101,pitch:1.821,distance:1.72,fov:52,minHFov:66}},
  {id:'presentescacau',name:'Balcões de chocolates',topic:'Brasil Cacau · Prateleiras e presentes',view:{mode:'walk',x:-1598.654,z:390.878,yaw:115.101,pitch:-6.362,distance:1.72,fov:64,minHFov:61}},
  {id:'lagoacolchoes',name:'Lagoa Colchões',topic:'Av. Acadêmico Nilo Figueiredo, 2515',aliases:['Orthocrin Lagoa Colchões 2515'],view:{mode:'walk',x:-1601.729,z:384.191,yaw:108.101,pitch:0.231,distance:1.72,fov:54,minHFov:67}},
  {id:'camaslagoa',name:'Camas e colchões',topic:'Lagoa Colchões · Mostruário',view:{mode:'walk',x:-1596.571,z:388.335,yaw:89.101,pitch:-9.26,distance:1.72,fov:66,minHFov:61}},
  {id:'boticarionilo',name:'O Boticário · Vila Joana d’Arc',topic:'Av. Acadêmico Nilo Figueiredo, 2503',aliases:['Boticário 2503','O Boticário Nilo Figueiredo'],view:{mode:'walk',x:-1600.183,z:380.369,yaw:97.473,pitch:0.216,distance:1.72,fov:49,minHFov:63}},
  {id:'perfumes',name:'Prateleiras de perfumes',topic:'O Boticário · Vila Joana d’Arc',view:{mode:'walk',x:-1595.019,z:381.917,yaw:95.101,pitch:-4.82,distance:1.72,fov:64,minHFov:60}},
  {id:'raphas',name:'Rapha’s Moda',topic:'Vila Joana d’Arc · Moda masculina e feminina',aliases:['Raphas Moda','Rapha’s 2499 e 2501'],view:{mode:'walk',x:-1597.57,z:372.867,yaw:112.892,pitch:0.031,distance:1.72,fov:59,minHFov:73}},
  {id:'araras',name:'Araras da Rapha’s',topic:'Rapha’s Moda · Roupa e provadores',view:{mode:'walk',x:-1592.948,z:376.805,yaw:105.028,pitch:-6,distance:1.72,fov:61,minHFov:59}},
  {id:'amigoecia',name:'Amigo & Cia · Pet Shop',topic:'Av. Acadêmico Nilo Figueiredo, 2493',aliases:['Pet Shop Amigo e Cia','Amigo Cia 2493'],view:{mode:'walk',x:-1593.902,z:368.138,yaw:98.101,pitch:1,distance:1.72,fov:62,minHFov:67}},
  {id:'petbalcao',name:'Expositores de ração',topic:'Amigo & Cia · Balcão e gôndolas',view:{mode:'walk',x:-1588.145,z:368.179,yaw:132.101,pitch:-5.13,distance:1.72,fov:65,minHFov:60}},
  {id:'meubhar',name:'Meu Bhar Orla',topic:'Bar e restaurante · Avenida Getúlio Vargas, 58',aliases:['meu bar orla','meu bhar orla lagoa santa','meu bar','bar da orla'],view:{mode:'walk',x:-5.59,z:-1503.337,yaw:327.415,pitch:6.7,distance:1.72,fov:43,minHFov:65}},
  {id:'letreirobhar',name:'Caneca azul',topic:'Meu Bhar Orla · Letreiro',view:{mode:'walk',x:-13.075,z:-1506.214,yaw:353.115,pitch:10.87,distance:1.72,fov:61,minHFov:58}},
  {id:'dequebhar',name:'Cadeiras do deque',topic:'Meu Bhar Orla · Varanda',view:{mode:'walk',x:-19.073,z:-1512.881,yaw:78.115,pitch:-10.1,distance:1.72,fov:59}},
  {id:'balcaobhar',name:'Balcão de tijolos',topic:'Meu Bhar Orla · Salão',view:{mode:'walk',x:-17.601,z:-1516.684,yaw:13.115,pitch:2.3,distance:1.72,fov:62,minHFov:64}},
  {id:'mesasbhar',name:'Mesas da beira da lagoa',topic:'Meu Bhar Orla · Vista',view:{mode:'walk',x:-16.179,z:-1521.771,yaw:180.115,pitch:-3.65,distance:1.72,fov:62}},
  {id:'cabana',name:'Cabana da Praia',topic:'Restaurante · Avenida Getúlio Vargas, 68',aliases:['restaurante cabana da praia','cabana da praia restaurante e pizzaria','buffet da orla'],view:{mode:'walk',x:-17.723,z:-1494.237,yaw:318.724,pitch:8.23,distance:1.72,fov:54,minHFov:74}},
  {id:'portalcabana',name:'Portal de madeira',topic:'Cabana da Praia · Entrada',view:{mode:'walk',x:-22.048,z:-1499.236,yaw:318.724,pitch:18.21,distance:1.72,fov:71,minHFov:67}},
  {id:'bufecabana',name:'Travessas do bufê',topic:'Cabana da Praia · Balcão',view:{mode:'walk',x:-29.275,z:-1507.212,yaw:255.724,pitch:-17.65,distance:1.72,fov:56}},
  {id:'salaocabana',name:'Vista entre as palmeiras',topic:'Cabana da Praia · Salão',view:{mode:'walk',x:-29.037,z:-1509.159,yaw:148.724,pitch:-7.1,distance:1.72,fov:56}},
  {id:'varandacabana',name:'Mesas sob a tenda',topic:'Cabana da Praia · Varanda',view:{mode:'walk',x:-39.978,z:-1497.256,yaw:160.724,pitch:-5,distance:1.72,fov:59}},
  {id:'nabrasa',name:'Na Brasa Grill',topic:'Restaurante · Avenida Getúlio Vargas, 100',aliases:['na brasa','restaurante na brasa','grill da orla','pizzaria orla'],view:{mode:'walk',x:-60.124,z:-1447.079,yaw:303,pitch:4.9,distance:1.72,fov:52,minHFov:73}},
  {id:'portaogrill',name:'Portão da orla',topic:'Na Brasa Grill · Entrada',view:{mode:'walk',x:-62.386,z:-1452.439,yaw:317.4,pitch:3.45,distance:1.72,fov:68,minHFov:54}},
  {id:'toldogrill',name:'Sob o toldo verde',topic:'Na Brasa Grill · Varanda',view:{mode:'walk',x:-65.611,z:-1456.158,yaw:5,pitch:1.7,distance:1.72,fov:64}},
  {id:'balcaogrill',name:'Balcão e churrasqueira',topic:'Na Brasa Grill · Salão',view:{mode:'walk',x:-71.869,z:-1462.232,yaw:322,pitch:-1,distance:1.72,fov:59,minHFov:82}},
  {id:'vistagrill',name:'Lagoa entre as colunas',topic:'Na Brasa Grill · Mesas',view:{mode:'walk',x:-73.048,z:-1463.358,yaw:145,pitch:-6,distance:1.72,fov:59}},
  {id:'donbiondini',name:'Don Biondini',topic:'Cantina italiana · Rua Cecília Dolabela Portela, 175',aliases:['ristorante don biondini','restaurante italiano','cantina don biondini','pizzaria orla'],view:{mode:'walk',x:-65.484,z:-1497.033,yaw:233.806,pitch:1.5,distance:1.72,fov:55,minHFov:78}},
  {id:'portalbiondini',name:'Entrada da cantina',topic:'Don Biondini · Varanda',view:{mode:'walk',x:-67.086,z:-1492.023,yaw:232.906,pitch:5.1,distance:1.72,fov:72,minHFov:52}},
  {id:'salaobiondini',name:'Mesas da cantina',topic:'Don Biondini · Salão',view:{mode:'walk',x:-74.846,z:-1486.303,yaw:164.806,pitch:-12.6,distance:1.72,fov:59}},
  {id:'canalbiondini',name:'Painel do canal',topic:'Don Biondini · Mural interpretativo',view:{mode:'walk',x:-77.011,z:-1478.839,yaw:256.506,pitch:-2,distance:1.72,fov:60,minHFov:71}},
  {id:'alto',name:'Vista vertical',topic:'Mapa orientado ao norte',view:{mode:'orbit',x:-160,z:0,yaw:0,pitch:-89.92,distance:4630,fov:61}},
]
export function normalize(s:string){
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,' ').replace(/\s+/g,' ').trim()
}
export function roadPlace(name:string,p:XZ,yaw=18,topic='Via'){
  return {name,topic,view:{...home,...p,yaw,distance:133,pitch:-31}}
}
export function bearing(a:number,b:number) {return Math.atan2(a,-b)/rad}

export class Index {
  readonly places:Place[]=[...featured]
  constructor(readonly world:World){
    const catalog=new Set(featured.flatMap(p=>[p.name,...p.aliases??[]].map(normalize)))
    const put=(place:Place)=>{
      const key=normalize(place.name)
      if(!key||catalog.has(key))return
      catalog.add(key)
      this.places.push(place)
    }
    for(const f of world.districts){
      put({name:f.name,topic:'Bairro',view:{...home,x:f.x,z:f.z,yaw:-18,pitch:-41,distance:695}})
    }
    for(const p of world.points){
      put({name:p.name,topic:'Ponto de interesse',view:{...home,x:p.x,z:p.z,yaw:-20,pitch:-32,distance:95}})
    }
    for(const b of world.buildings) if(b.name) {
      put({name:b.name,topic:'Edificação',view:{...home,x:b.x,z:b.z,yaw:42,pitch:-31,distance:68+b.height*1.7}})
    }
    for(const lake of world.lakes){
      if(lake.name)put({name:lake.name,topic:'Lagoa',view:{...home,x:(lake.minX+lake.maxX)*.5,z:(lake.minZ+lake.maxZ)*.5,distance:Math.sqrt(lake.area)*2.15}})
    }
    for(const r of [...world.roads].sort((a,b)=>b.length-a.length)){
      if(!r.name)continue
      const a=along(r.xy,r.distance,r.length*.5)
      put(roadPlace(r.name,{x:a.x,z:a.z},bearing(a.dx,a.dz)+16,'Rua ou avenida'))
    }
    for(const place of this.places)place.key=normalize([place.name,place.topic,...place.aliases??[]].join(' '))
  }
  search(query:string):Place[]{
    const q=normalize(query)
    if(!q)return featured
    const gps=query.trim().match(/^(-?\d{1,2}[.,]\d{2,})[ ,;]+(-?\d{1,3}[.,]\d{2,})$/)
    if(gps) {
      const lat=Number(gps[1].replace(',','.')),lon=Number(gps[2].replace(',','.'))
      const p=this.world.coords.fromGPS(lat,lon)
      if(Math.abs(p.x)<=this.world.meta.width/2 && Math.abs(p.z)<=this.world.meta.depth/2){
        return [roadPlace(lat.toFixed(6)+', '+lon.toFixed(6),p,0,'Coordenadas GPS')]
      }
      return []
    }
    const terms=q.split(' ').filter(s=>!['av','r','praca.', 'de','da','do'].includes(s))
    return this.places.filter(p=>terms.every(s=>p.key!.includes(s))).map(p=>{
      const title=normalize(p.name)
      return {p,rank:title===q?-100:title.startsWith(q)?-50:p.id?-10:title.indexOf(terms[0]??'')+8}
    }).sort((a,b)=>a.rank-b.rank).slice(0,24).map(a=>a.p)
  }
}
