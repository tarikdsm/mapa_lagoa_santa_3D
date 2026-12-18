import { Frame, Mat, tint } from '../batch.ts'
import { pane } from './daher.ts'
import { relative } from './details.ts'
import { oval } from './garden.ts'
import { letters } from './letters.ts'
import { mattress } from './moveis.ts'
import { pharmacyShelf } from './pharmacy.ts'
import type { Site } from './site.ts'

const white=0xf2efe1,light=0xded9ca,red=0xc61f2c,dark=0x29272c,brown=0x492d21
const black=0x18171c,alu=0xaca9a2,steel=0x6e7175,gold=0xd0a143,cyan=0x337c88

function cash(b:Site,f:Frame,w:number,c:number,trim:number){
  f.box(0,.448,0,w,.898,.63,c,Mat.Veneer)
  f.box(0,.059,0,w+.026,.119,.642,dark)
  f.box(0,.942,0,w+.072,.097,.741,trim)
  f.box(.113,1.077,0,.103,.193,.076,black)
  f.box(.113,1.258,0,.447,.277,.076,dark)
  f.box(-.353,1.076,.159,.156,.174,.241,black)
  f.panel(-.353,1.1,.284,.129,.072,cyan,Mat.Neon)
  b.solid(f,0,0,w+.072,.738)
}

function gift(f:Frame,c:number,r:number){
  f.box(0,.5*r,0,1.29*r,r,r,c)
  f.box(0,.947*r,0,1.347*r,.156*r,1.06*r,tint(c,1.16))
  f.box(0,.52*r,0,.118*r,1.04*r,1.094*r,gold)
  f.box(0,1.017*r,0,1.357*r,.042*r,.088*r,gold)
  for(const s of [-1,1])f.b.rod(f.at(0,1.033*r,0),f.at(s*.235*r,1.18*r,0),r*.038,gold,5,r*.11,0,true)
}

export function cacau(b:Site,g:Frame){
  const orange=0xf26422,dusk=0x554340
  g.box(0,2.805,.148,4.577,.973,.177,black)
  g.box(-.426,2.804,.242,3.441,.841,.072,dusk)
  g.box(1.797,2.797,.218,.899,.962,.163,orange,Mat.Aluminium)
  letters(g,'BRASIL',.334,2.821,.285,1.426,.237,.048,white,0,.029,0,Mat.Neon)
  letters(g,'CACAU',-1.177,2.821,.285,1.491,.237,.048,orange,0,.029,0,Mat.Neon)
  pane(b,g,-1.313,.031,.047,1.743,2.346,steel)
  g.box(-1.312,.31,-.292,1.695,.624,.608,dusk)
  g.box(-1.312,.646,-.304,1.71,.051,.619,0x235044)
  g.box(.703,.012,-.28,1.838,.021,.532,brown)
  b.solid(g,-1.312,-.279,1.746,.68)
  for(let i=0;i<3;i++){
    const x=-1.822+i*.494
    gift(relative(g,x,.674,-.249,i*.085),[red,white,0x396459][i],.278)
    const f=relative(g,x,.963,-.26)
    oval(b,f.at(0,.063),.091,.108,.087,0xa56936,Mat.Linen,8,4)
    for(const j of [-1,1]){
      f.upright(.066*j,.12,0,.047,.037,0x754128,6)
      f.upright(.036*j,.076,.078,.018,.011,black,5)
    }
  }
  for(const x of [-1.41,.448]){
    g.box(x,3.031,-2.346,.141,.156,4.581,brown,Mat.Veneer)
    for(let j=0;j<6;j++){
      const t=-.739-j*.636
      g.upright(x,2.905,t,.051,.055,dark,7)
      g.upright(x,2.887,t,.021,.041,white,7,.041,Mat.Lamp)
    }
  }
  cash(b,relative(g,1.761,0,-2.543,-1),3.556,brown,orange)
  cash(b,relative(g,-.95,0,-2.575),1.323,light,white)
  for(let j=0;j<2;j++)for(let i=0;i<7;i++){
    gift(relative(g,1.842-j*.222,.993,-4.016+i*.255),[brown,red,0x6a3521,gold][(i+j)%4],.134+j*.026)
    gift(relative(g,-1.438+.17*i,.993,-2.821+.474*j),[brown,0x246345,red][(i+j)%3],.117)
  }
  for(const [k,x] of [-1.944,1.944].entries())pharmacyShelf(b,relative(g,x,0,-7.39,k?-1:1),k+3,5.027,6,brown,gold,brown,orange)
  for(let i=0;i<4;i++){
    const x=-.923+.596*i
    g.upright(x,0,-10.635,.752,.077,dark,6)
    g.upright(x,.753,-10.635,.063,.209,orange,10)
    b.post(g.at(x,0,-10.635),.201)
  }
  g.box(0,.99,-11.337,3.533,.095,.607,light)
  b.solid(g,0,-11.337,3.53,.61)
}

function displayBed(b:Site,f:Frame,c:number){
  for(const i of [-1,1])for(const j of [-1,1])f.upright(i*.707,.009,j*.89,.169,.037,black)
  f.box(0,.262,0,1.596,.27,1.962,c,Mat.Linen)
  f.box(0,.525,0,1.594,.25,1.961,light,Mat.Linen)
  f.box(0,.466,0,1.602,.053,1.985,c,Mat.Linen)
  f.box(0,.661,0,1.603,.041,1.978,white,Mat.Linen)
  f.box(0,.698,.526,1.625,.042,.593,c,Mat.Linen)
  for(const i of [-1,1]){
    f.box(i*.799,.54,.526,.032,.335,.593,c,Mat.Linen)
    f.box(i*.385,.738,-.637,.657,.154,.402,white,Mat.Linen)
  }
  b.solid(f,0,0,1.621,1.99)
}

export function beds(b:Site,g:Frame){
  const blue=0x282364
  g.box(0,2.804,.153,6.213,.935,.186,dark)
  g.box(.035,2.801,.221,6.12,.861,.084,white)
  g.panel(-2.21,2.799,.268,1.578,.856,red)
  letters(g,'LAGOA',1.602,3.053,.28,1.607,.187,.014,blue,0,.068)
  g.panel(1.081,2.927,.283,2.776,.043,blue)
  g.panel(1.984,2.787,.284,.936,.141,blue)
  letters(g,'COLCHÕES',.568,2.763,.296,1.709,.186,.016,blue)
  letters(g,'A loja dos seus sonhos',.49,2.535,.288,1.705,.086,.014,blue)
  letters(g,'ORTHOCRIN',-2.2,2.718,.276,1.236,.188,.015,white)
  for(let k=0;k<3;k++)for(let i=0;i<12;i++){
    const v=(n:number)=>g.at(.672-.069*n,2.991+k*.048+.059*Math.sin(n*.528),.28)
    b.rod(v(i),v(i+1),.014,blue,5)
  }
  const icon=relative(g,-.96,2.831,.292,0)
  for(let j=0;j<4;j++)icon.box(0,-.089+j*.067,0,.605,.066,.036,j%2?light:0x534039)
  pane(b,g,1.093,.037,.076,3.913,2.317,steel)
  g.box(-1.185,1.233,.045,.684,2.466,.272,white)
  g.box(-1.19,.701,.048,.699,1.399,.289,dark,Mat.Marble)
  letters(g,'2515',-1.19,1.914,.198,.49,.158,.013,dark,0,.08,.357)
  g.panel(1.073,1.872,.087,3.826,.813,0xc5d9de)
  g.panel(1.073,1.478,.092,3.826,.042,red)
  letters(g,'Splendor',1.147,1.923,.097,2.081,.348,.015,red,0,0,0,0,.153)
  b.wall(g,.772,.04,4.609,.182)
  g.upright(-2.83,.82,-.446,.535,.107,red,10)
  g.upright(-2.83,1.354,-.446,.101,.106,red,10,.049)
  g.box(-2.831,1.48,-.444,.194,.066,.049,black)
  b.post(g.at(-2.834,0,-.443),.117)
  for(let i=0;i<4;i++){
    displayBed(b,relative(g,1.57,0,-1.155-i*2.36,.989),[0x485978,0x926350,blue,0x5e756b][i])
    mattress(b,relative(g,-2.909,0,-2.451-i*1.933,1),1.605,1.987,i%2?light:0x9dabb7)
  }
  cash(b,relative(g,-1.043,0,-10.483),3.218,light,red)
}

export function botica(b:Site,g:Frame){
  const green=0x89ad6c,olive=0x38543d
  g.box(0,2.823,.163,3.889,.934,.119,light)
  for(let i=0;i<11;i++)for(let j=0;j<3;j++){
    const x=-1.664+i*.333
    g.panel(x,2.548+j*.273,.226,.338,.277,tint(green,1+.044*Math.sin(i*12+j*32)))
    if((i+j)%4===3)g.panel(x-.127,2.551+j*.273,.229,.043,.152,0xa5c295)
  }
  for(let j=0;j<2;j++)for(let i=0;i<24;i++){
    const p=(k:number)=>g.at(.864+.238*Math.cos(.2618*k),2.787+.107*j+.314*Math.sin(.2618*k),.251)
    b.rod(p(i),p(i+1),.012,olive,4)
  }
  letters(g,'oBoticário',0,2.862,.274,2.718,.458,.054,white,0,.014,0,Mat.Neon,.039)
  pane(b,g,1.13,.044,.037,1.55,2.353,white)
  b.wall(g,1.128,.026,1.562,.092)
  g.box(-.594,.023,-.474,1.78,.036,.929,0x413032)
  g.box(1.174,.377,-.549,1.274,.753,.827,0x293932)
  g.panel(1.186,.287,-.127,1.192,.023,gold)
  b.solid(g,1.174,-.547,1.287,.838)
  for(let i=0;i<3;i++){
    const x=.769+i*.372
    gift(relative(g,x,.761,-.591),i===1?0x672a24:olive,.243)
    g.upright(x,.761,-.253,.148,.054,[gold,red,0x312730][i],10)
    g.upright(x,.912,-.253,.035,.035,gold,9)
  }
  for(const [j,x] of [-1.659,1.654].entries()){
    const f=relative(g,x,0,-5.064,j?-1:1)
    f.box(0,1.224,-.179,7.506,2.45,.203,brown,Mat.Veneer)
    f.box(0,.207,0,7.522,.413,.448,0x765442,Mat.Veneer)
    b.solid(f,0,0,7.536,.483)
    for(let n=0;n<5;n++){
      const y=.478+n*.379
      f.box(0,y,0,7.501,.044,.426,alu,Mat.Aluminium)
      f.box(0,y-.022,.212,7.432,.015,.031,white,Mat.Lamp)
      for(let i=0;i<9;i++){
        const x=-3.258+i*.813
        const shade=[0x4d3322,0x8dbd84,0xb67854,0x6c4c79,0x9b3b48][(n+j+i)%5]
        f.box(x,y+.136,-.008,.737,.228,.188,shade,Mat.Packet)
        if(n===2||n===3){
          f.upright(x,y+.022,.154,.186,.062,shade,8)
          f.upright(x,y+.204,.154,.038,.046,gold,8)
        }
      }
    }
  }
  cash(b,relative(g,-.326,0,-9.857),2.421,olive,light)
  g.box(.1,1.847,-11.872,3.361,1.865,.091,olive)
  letters(g,'oBoticário',0,2.141,-11.811,1.871,.357,.033,gold)
  g.box(.438,.541,-3.947,.926,1.082,1.317,0xa32e32)
  b.solid(g,.431,-3.941,.93,1.321)
  for(let i=0;i<6;i++)gift(relative(g,.171+i%2*.468,1.087,-4.43+.415*Math.floor(i/2)),i%2?olive:0x632421,.279)
}

/** Full-size window forms, textile sleeves and two differing hems.
 * All lengths in metres, local +T is the street-facing side. */
function form(b:Site,f:Frame,top:number,trouser:number,skirt=false){
  const hip=skirt?.885:.926
  for(const d of [-1,1]){
    const ankle=f.at(.142*d,.079,-.071*d),knee=f.at(.121*d,.473,.063-.033*d)
    f.box(.142*d,.052,.041-.071*d,.122,.103,.242,white)
    b.rod(ankle,knee,skirt?.049:.071,skirt?white:trouser,8,.072,Mat.Linen)
    b.rod(knee,f.at(.105*d,hip),.076,trouser,9,.101,Mat.Linen)
    const a=f.at(.195*d,1.404,0),elbow=f.at(.278*d,1.101,.016),wrist=f.at(.241*d,.884,.118)
    b.rod(a,elbow,.081,top,8,.057,Mat.Linen)
    b.rod(elbow,wrist,.056,white,8,.039)
    oval(b,f.at(.238*d,.817,.132),.046,.088,.038,white,0,7,4)
    oval(b,a,.082,.072,.08,top,Mat.Linen,7,4)
  }
  const ribbon=(t:number,y:number,rx:number,rz:number)=>f.at(rx*Math.cos(t),y,rz*Math.sin(t))
  const sections=[[skirt?.482:.811,skirt?.262:.199,skirt?.179:.144],[hip,.197,.147],[1.031,.169,.118],
    [1.144,skirt?.156:.196,.12],[1.361,.226,.136],[1.434,.216,.121],[1.486,.068,.069]]
  for(let i=1;i<sections.length;i++){
    const p=(k:number,n:number)=>ribbon(Math.PI*k/7,sections[n][0],sections[n][1],sections[n][2])
    for(let k=0;k<14;k++)b.quad(p(k,i-1),p(k+1,i-1),p(k+1,i),p(k,i),skirt||i>2?top:trouser,Mat.Linen)
  }
  f.upright(0,1.475,0,.087,.059,white,7)
  oval(b,f.at(0,1.654,.013),.094,.138,.106,white,0,10,6)
}

export function clothes(b:Site,g:Frame){
  const wine=0x581d28,caramel=0xa38b6b
  g.box(0,2.811,.149,3.163,.817,.101,0xe3dfd2,Mat.Aluminium)
  for(const d of [-1,1])for(let j=0;j<9;j++)g.box(d*1.448,2.488+.081*j,.203,.183,.053,.014,brown)
  g.box(.956,2.817,.218,.344,.384,.061,wine)
  letters(g,'R',.955,2.817,.253,.207,.231,.017,light)
  letters(g,'Rapha’s',-.237,2.918,.207,1.787,.251,.027,black,0,.064)
  letters(g,'masculina e feminina',-.26,2.636,.213,1.393,.08,.007,black,0,.047)
  g.box(.357,1.184,0,2.196,2.387,.224,white)
  g.box(.357,.892,.014,2.198,1.786,.235,wine)
  g.panel(.357,.894,.134,1.899,1.568,0x824445,Mat.Striped)
  b.rod(g.at(.357,1.094,.141),g.at(.357,1.094,.163),.409,white,21,.403,0,true)
  letters(g,'R',.357,1.095,.169,.387,.477,.024,wine)
  letters(g,'Rapha’s',.357,.441,.142,1.277,.19,.021,white)
  letters(g,'2499',1.015,2.08,.123,.571,.162,.012,black,0,.085,.369)
  b.wall(g,.357,0,2.211,.241)
  for(let i=0;i<2;i++){
    const x=i?3.296:-3.175
    pane(b,g,x,.049,.032,i?1.578:1.804,2.368,steel)
    g.box(x,.071,-.507,i?1.587:1.806,.145,1.041,light)
    b.solid(g,x,-.506,i?1.587:1.807,1.095)
    form(b,relative(g,x+.378,.146,-.531,.031),i?0x617660:0x9e6856,0x204359,i===0)
    form(b,relative(g,x-.378,.146,-.526,-.029),i?0xb5877c:0x263942,caramel,i===1)
  }
  for(const x of [-1.46,1.981])g.box(x,.016,-.304,x<0?1.404:.953,.028,.514,black)
  // Black steel rails and individual draped garments.
  for(const [j,x] of [-3.797,-.26,3.796].entries()){
    const f=relative(g,x,0,-5.019,1)
    for(const s of [-2.749,0,2.749]){
      f.box(s,.053,0,.154,.088,.762,dark)
      f.box(s,.879,0,.037,1.752,.039,dark)
    }
    f.box(0,1.679,0,5.661,.039,.048,black)
    f.box(0,.236,0,5.649,.039,.664,caramel,Mat.Veneer)
    for(let i=0;i<44;i++){
      const s=-2.579+i*.121,c=[wine,caramel,0x254e6a,light,0x314539,white,0x50454e][(j+Math.floor(i*.394))%7]
      const h=.677+.273*(i%6*.188)
      f.box(s,1.558,0,.023,.256,.022,steel)
      f.box(s,1.481-h*.5,0,.099,h,.426,c,Mat.Linen)
      f.box(s,1.386,0,.102,.209,.512,tint(c,.917),Mat.Linen)
    }
    b.solid(f,0,0,5.638,.758)
  }
  cash(b,relative(g,-1.81,0,-9.76),3.259,brown,light)
  for(const x of [.891,2.799]){
    g.box(x,1.333,-10.764,1.788,2.666,2.421,dark)
    g.panel(x,1.275,-9.542,1.641,2.381,wine,Mat.Striped)
    b.solid(g,x,-10.763,1.796,2.43)
  }
}

function bone(f:Frame,c:number,r:number,t:number){
  f.box(0,0,t,r*2.767,r*.579,.04,c)
  for(const k of [-1,1])for(const j of [-1,1]){
    const x=k*1.359*r,y=j*.235*r
    f.b.rod(f.at(x,y,t-.024),f.at(x,y,t+.021),.322*r,c,14,.322*r,0,true)
  }
}

export function pets(b:Site,g:Frame){
  g.box(0,2.768,.174,5.031,1.029,.142,red,Mat.Aluminium)
  g.box(-2.271,1.854,.147,.452,.827,.042,red)
  letters(g,'2493',-2.269,1.604,.174,.388,.134,.015,white)
  const sign=relative(g,0,2.851,.25)
  bone(sign,black,.72,.017)
  bone(sign,white,.685,.064)
  letters(sign,'Amigo & Cia',0,.015,.092,1.847,.23,.024,red,0,.013)
  letters(sign,'PET SHOP',0,-.35,.039,1.099,.152,.02,white)
  for(const x of [-2.075,-1.613,1.584,2.068]){
    const paw=relative(g,x,2.788+.164*Math.sin(x*3),.254)
    for(const [u,v,r] of [[0,0,.075],[-.101,.087,.032],[-.043,.131,.036],[.036,.143,.036],[.109,.083,.032]]){
      b.rod(paw.at(u,v),paw.at(u,v,.009),r,white,8,r,0,true)
    }
  }
  for(const [i,x] of [-2.09,2.094].entries()){
    const f=relative(g,x,0,-4.482,i?-1:1)
    pharmacyShelf(b,f,6+i,7.849,5,white,alu,cyan,gold)
    for(let j=0;j<9;j++){
      const s=-3.421+.858*j
      f.box(s,1.961,0,.687,.349,.568,[0x426280,0x704a4a,0x367566][j%3])
      f.box(s,2.146,0,.709,.045,.599,black)
      f.box(s,2.234,0,.681,.156,.552,dark)
      f.box(s,2.351,0,.213,.112,.058,black)
      f.panel(s,2.045,.303,.334,.372,alu,Mat.Grate)
    }
  }
  for(let j=0;j<3;j++){
    const f=relative(g,0,0,-2.071-2.39*j,j===1?.218:0)
    f.upright(0,.012,0,1.278,.089,steel,9)
    for(let k=0;k<4;k++){
      const h=.123+.322*k,r=.597-.034*k
      f.upright(0,h,0,.05,r,white,14)
      for(let i=0;i<10;i++){
        const v=relative(relative(f,0,0,0,.4*i),0,h+.05,r-.126)
        const c=[0xc75b31,0xa1b66c,red,0xecc54f,cyan,0x643444][(i+3*j+k)%6]
        v.box(0,.123,0,.173,.234,.117,c,Mat.Packet)
        v.box(0,.252,0,.174,.033,.04,c)
      }
    }
    b.post(f.at(0,0),.605)
  }
  cash(b,relative(g,.854,0,-9.542),2.533,light,white)
  g.box(0,1.46,-11.975,4.826,2.828,.079,0x758995)
  letters(g,'Banho e Tosa',0,2.225,-11.922,2.584,.287,.022,white)
}
