import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { oval } from './garden.ts'
import { extinguisher } from './fuel.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const pine=0x764833,table=0x42332b,caramel=0xa07950,steel=0xb6b6af
const trim=0xebe4d8,peach=0xc9845c,tile=0x69635f,linen=0xf8f7ec,black=0x232328
const sheet=0xa6b7c8,screen=0x1d3048

function flower(b:Site,g:Frame,c:number){
  g.upright(0,0,0,.138,.069,0x526e60,10,.104,Mat.Aluminium)
  for(let i=0;i<12;i++){
    const h=.213+(i%5)*.031,s=.122*Math.sin(i*2.399),t=.122*Math.cos(i*2.399)
    b.rod(g.at(0,.115,0),g.at(s,h,t),.005,0x49712f,4)
    oval(b,g.at(s*.67,h*.773,t*.674),.044,.062,.031,0x4d6e28,Mat.Leaves,6,3)
    oval(b,g.at(s,h,t),.051,.043,.052,tint(c,1-.057*(i%5)),Mat.Petal,7,4)
  }
}

/** Single beds, curved timber headboards, blue sheets and folded towels
 * from the hotel's triple-room photograph. */
function bed(b:Site,g:Frame){
  for(const i of [-1,1]){
    g.box(i*.447,.541,-.026,.084,1.073,.083,pine,Mat.Veneer)
    g.box(i*.423,.192,1.857,.064,.384,.074,table,Mat.Veneer)
  }
  for(let i=0;i<14;i++){
    const e=(k:number,h:number,t:number)=>g.at(.833*(k/14-.5),h,t)
    const crest=(k:number)=>1.023-.117*(k/7-1)**2
    b.quad(e(i,.815,-.011),e(i+1,.815,-.011),e(i+1,crest(i+1),-.011),e(i,crest(i),-.011),pine,Mat.Veneer,.061,.211)
    b.rod(e(i,crest(i),-.011),e(i+1,crest(i+1),-.011),.01,caramel,5)
    const y=(k:number)=>.665+.037*Math.cos(k*Math.PI/7)
    b.quad(e(i,.554,.014),e(i+1,.554,.014),e(i+1,y(i+1),.014),e(i,y(i),.014),pine,Mat.Veneer)
  }
  g.box(0,.343,.994,.908,.16,1.916,pine,Mat.Veneer)
  g.box(0,.458,.994,.938,.159,1.921,linen,Mat.Canvas)
  g.box(0,.541,1.028,.983,.036,1.902,sheet,Mat.Striped)
  for(const i of [-1,1])for(let k=0;k<22;k++){
    const pos=(a:number,z:number)=>g.at(i*(.486+.019*z+.008*Math.cos(a*3)),.552-z*(.319+.023*Math.sin(a*2.345)),.363+a*.074)
    b.quad(pos(k,0),pos(k+1,0),pos(k+1,1),pos(k,1),tint(sheet,.921+.057*Math.sin(k*.741)),Mat.Striped,.074,.361,k*.074,0)
  }
  g.box(0,.384,1.975,.992,.338,.062,sheet,Mat.Striped)
  const s=relative(g,.013,0,.359,.035)
  s.box(0,.613,0,.701,.079,.386,sheet,Mat.Striped)
  oval(b,s.at(0,.656,.037),.381,.089,.203,sheet,Mat.Striped,12,7)
  const u=relative(g,-.099,0,1.536,.232)
  for(let j=0;j<4;j++){
    const width=.362-(j>1?.12:0)
    u.box(j*.008,.584+.039*j,0,width,.04,j<2?.247:.179,j%2?linen:0xe4e1db,Mat.Canvas)
    u.box(.006*j,.596+.039*j,-.088,width-.009,.026,.017,trim)
  }
  b.solid(g,0,.99,1.008,2.071)
}

/** Small untextured landscape: soft hills and a broken reflection of the sun. */
function lake(b:Site,g:Frame,w:number,h:number,dusk:boolean){
  g.panel(0,0,0,w,h,dusk?0xf3b77f:0xa6c8cc)
  b.rod(g.at(-w*.218,.143*h,.001),g.at(-w*.218,.143*h,.003),.115*h,0xffe5af,20,.115*h,0,true)
  for(let j=0;j<2;j++){
    const at=(i:number,land:boolean)=>g.at(w*(i/18-.5),h*(land?.078*Math.cos(i*.525+j*2.26)-.068*j-.039*Math.sin(i*1.421):-.144),.005+j*.002)
    for(let i=0;i<18;i++)b.quad(at(i,false),at(i+1,false),at(i+1,true),at(i,true),j?0x415f5c:0x768d85)
  }
  g.panel(0,-.314*h,.009,w,h*.371,dusk?0x806965:0x5a8f9d)
  for(let j=0;j<7;j++)g.panel(w*(-.218+.037*Math.cos(j*2.31)),h*(-.173-j*.041),.011,w*(.088+.081*Math.sin(j+1)),.018*h,dusk?0xf8b766:0xeadebf)
}

function room(b:Site,g:Frame){
  for(const t of [-1.115,-2.989,-4.874])bed(b,relative(g,-3.632,0,t,-1))
  const side=relative(g,-3.581,0,-2.988,-1)
  side.box(0,1.811,0,.663,.471,.054,table,Mat.Veneer)
  side.panel(0,1.811,.033,.606,.412,trim)
  lake(b,relative(side,0,1.811,.038),.51,.32,false)
  side.panel(.583,1.276,.041,.085,.147,0xb59f72)
  side.box(.581,1.26,.049,.037,.047,.019,white)
  const tv=relative(g,-8.446,0,-3.157,1)
  tv.box(0,1.638,.061,1.106,.643,.113,black)
  tv.panel(0,1.638,.128,1.034,.599,screen,Mat.Display)
  tv.box(0,2.419,.116,.948,.337,.24,white,Mat.Aluminium)
  tv.box(0,2.331,.237,.842,.052,.027,black)
  tv.box(0,.772,.276,1.698,.066,.537,pine,Mat.Veneer)
  for(const i of [-1,1])tv.box(i*.775,.387,.284,.078,.771,.473,table)
  tv.box(.42,.357,.302,.461,.713,.511,white)
  tv.box(.419,.623,.56,.346,.037,.029,chrome)
  b.solid(tv,0,.283,1.764,.551)
  for(const s of [-7.882,-6.042]){
    for(let i=-3;i<=3;i++){
      const offset=-.35-.122*Math.cos(i)
      g.box(s+i*.078,1.474,offset,.109,1.956,.083,tint(white,.945+.049*Math.cos(i)),Mat.Canvas)
    }
    b.wall(g,s,-.331,.614,.153)
  }
  g.box(-6.932,2.495,-.313,2.677,.061,.143,pine)
}

const white=0xf4f3ed,chrome=0xc2c5c1

function lobby(b:Site,g:Frame){
  for(const [s,t,w,d] of [[-.56,-2.998,3.129,.539],[-1.842,-1.995,.561,1.52]]){
    g.box(s,.521,t,w,1.069,d,0xbc9c83,Mat.Marble)
    g.box(s,1.071,t,w+.037,.079,d+.049,0xe2bda1,Mat.Marble)
    b.solid(g,s,t,w+.037,d+.05)
  }
  flower(b,relative(g,.636,1.113,-2.979),0xf2c333)
  flower(b,relative(g,-1.876,1.113,-1.881),0x9173ac)
  const computer=relative(g,.915,0,-1.566,-.354)
  computer.box(0,.413,0,.893,.82,.496,table,Mat.Veneer)
  computer.box(0,1.031,.042,.527,.312,.061,black)
  computer.panel(0,1.031,.077,.488,.269,0xc2d1cf,Mat.Neon)
  computer.box(0,.881,0,.136,.174,.052,black)
  computer.box(0,.833,.179,.394,.031,.141,black)
  b.solid(computer,0,0,.915,.541)
  const clock=relative(g,1.612,2.176,-2.696,-1)
  b.rod(clock.at(0,0,0),clock.at(0,0,.048),.247,steel,24,.247,0,true)
  b.rod(clock.at(0,0,.049),clock.at(0,0,.059),.227,white,24,.227,0,true)
  for(let i=1;i<=12;i++){
    const a=i*Math.PI/6
    letters(clock,String(i),-.184*Math.sin(a),.184*Math.cos(a),.062,i>9?.047:.024,.038,.005,black)
  }
  for(const [v,k] of [[-.128,.062],[.016,.159]])b.rod(clock.at(0,0,.077),clock.at(v,k,.077),.007,black,5)
  for(const j of [-1,1]){
    g.box(-.986+j*.749,1.507,-.363,.083,1.838,.087,trim)
  }
  g.box(-.992,2.483,-.351,2.133,.055,.061,chrome)
}

function couch(b:Site,g:Frame){
  for(const i of [-1,1])for(const t of [-1,1])g.upright(i*.771,.011,t*.263,.124,.034,chrome,6)
  g.box(0,.263,0,1.861,.325,.841,black,Mat.Canvas)
  g.box(0,.632,-.366,1.889,.526,.216,black,Mat.Canvas)
  for(const i of [-1,1]){
    g.box(i*.364,.454,.106,.717,.103,.603,0x29272d,Mat.Canvas)
    g.box(i*.864,.486,.059,.221,.332,.832,black,Mat.Canvas)
    oval(b,g.at(i*.864,.631,.049),.124,.065,.391,black,Mat.Canvas)
    oval(b,g.at(.236*i,.653,-.039),.223,.238,.116,0x422136,Mat.Canvas)
  }
  b.solid(g,0,0,1.958,.947)
}

function lounge(b:Site,g:Frame){
  couch(b,relative(g,4.016,0,-3.663,1))
  couch(b,relative(g,7.873,0,-3.422,-1))
  for(const t of [-1.531,-3.191,-4.85,-6.508])g.box(8.374,1.476,t,.024,2.859,.018,table)
  g.box(8.371,2.446,-3.692,.031,.022,6.801,table)
  g.box(3.384,2.245,-6.377,.073,.11,.372,white,Mat.Lamp)
  const tv=relative(g,5.574,0,-7.057)
  tv.box(0,1.731,.039,1.148,.673,.084,black)
  tv.panel(0,1.731,.087,1.092,.61,screen,Mat.Display)
  for(const i of [-1,1]){
    b.rod(tv.at(i*.542,0,.148),tv.at(i*.614,.841,.168),.022,table,5)
    b.rod(tv.at(i*.562,0,.283),tv.at(i*.614,.841,.237),.02,table,5)
    b.rod(tv.at(i*.143,1.45,.033),tv.at(i*.104,.88,.142),.006,black,4)
  }
  tv.box(0,.846,.196,1.297,.031,.354,pine,Mat.Veneer)
  tv.box(0,.893,.217,.328,.064,.253,black)
  flower(b,relative(tv,-.527,.874,.191),0x787937)
  b.solid(tv,0,.193,1.347,.395)
  const desk=relative(g,5.964,0,-3.574)
  desk.upright(0,.517,0,.027,.408,0x888774,16,.408,Mat.MirrorGlass)
  for(const i of [-1,1])for(const j of [-1,1]){
    b.rod(desk.at(i*.242,0,j*.203),desk.at(-i*.254,.519,-j*.21),.013,table,6)
  }
  flower(b,relative(desk,0,.542,.047),0xebc724)
  b.post(desk.at(0,0,0),.423)
  g.box(6.001,.196,-1.003,.784,.225,.726,0x816153)
  for(const j of [-1,1])g.box(6+.35*j,.476,-1.004,.136,.468,.738,trim,Mat.Linen)
  g.box(6,.565,-.704,.783,.668,.146,trim,Mat.Linen)
  g.box(6,.423,-1.04,.623,.222,.708,trim,Mat.Linen)
  b.solid(g,6,-.962,.86,.811)
  g.upright(4.203,0,-1.647,.37,.184,table,10,.244)
  for(let j=0;j<15;j++){
    const a=j*2.399,x=4.203+.463*Math.cos(a),t=-1.647+.447*Math.sin(a),y=.967+.432*Math.cos(j*.82)
    b.rod(g.at(4.203,.297,-1.647),g.at(x,y,t),.063,0x375c2e,5,.009,Mat.Leaves)
  }
  b.post(g.at(4.203,0,-1.647),.276)
}

/** Approximate plan. One horizontal landing links the top step, waiting
 * room, reception and triple room. The void is left clear above the flight. */
export function lundInterior(b:Site,g:Frame){
  const z=-7.304
  b.slab(g,0,0,(z-9.283)*.5,17.211,9.283+z,.156,tile,Mat.FloorTile)
  for(const [a,d] of [[-8.57,1.696],[3.297,8.57]])b.slab(g,(a+d)/2,0,(z-.103)/2,d-a,-z-.103,.156,tile,Mat.FloorTile)
  for(const x of [-8.438,-3.488,1.688,3.306,8.433]){
    const outside=Math.abs(x)>8,t=outside?-9.212:z
    g.box(x,1.466,t*.5,.098,2.986,-t,trim)
    b.access.fence(g.at(x,0,-.044),g.at(x,0,t),.057)
    g.box(x,.067,t*.5,.153,.136,-t,stone)
  }
  g.box(0,1.422,-9.143,16.964,2.953,.061,trim)
  b.wall(g,0,-9.143,16.966,.083)
  b.wall(g,0,-.172,16.953,.228)
  for(const [a,d] of [[-8.405,-7.579],[-6.159,-3.469],[3.336,6.523],[7.963,8.437]]){
    const x=(a+d)/2
    g.box(x,1.447,-7.186,d-a,2.989,.196,x>0?peach:trim,Mat.Plaster)
    g.box(x,.067,-7.182,d-a,.131,.216,tile)
    b.wall(g,x,-7.186,d-a,.214)
  }
  g.box(.013,2.897,-4.645,17.101,.042,9.166,trim)
  for(const [s,w] of [[-6.869,1.461],[7.245,1.48]]){
    for(const i of [-1,1]){
      g.box(s+i*w*.5,1.099,-7.187,.101,2.191,.226,table,Mat.Veneer)
      b.post(g.at(s+i*w*.5,0,-7.187),.076)
    }
    g.box(s,2.519,-7.187,w,.773,.206,trim)
    g.box(s,2.152,-7.187,w+.144,.071,.233,table)
    g.box(s,2.451,-7.312,w*.783,.284,.064,table)
    letters(relative(g,s,2.451,-7.356,2),s<0?'103':'TV',0,0,0,.398,.166,.02,linen)
  }
  for(const s of [-6.152,-2.223,1.688,5.67]){
    for(const t of [-8.286,-5.114,-1.91]){
      if(s===1.688&&t>z)continue
      g.box(s,2.827,t,.337,.093,.717,chrome)
      g.box(s,2.773,t,.298,.031,.654,linen,Mat.Lamp)
    }
  }
  for(const x of [-3.194,.942,4.846]){
    g.box(x,1.687,-9.069,.712,.578,.054,pine)
    g.panel(x,1.687,-9.041,.644,.504,white)
    lake(b,relative(g,x,1.687,-9.038),.593,.435,x!==.942)
  }
  const face=relative(g,-1.102,0,-7.25,2)
  face.box(0,2.558,0,3.817,.74,.14,trim)
  face.box(0,2.462,.086,1.971,.331,.041,table)
  letters(face,'RECEPÇÃO',0,2.454,.112,1.516,.171,.021,white)
  extinguisher(g,-8.141,-8.811)
  b.post(g.at(-8.142,0,-8.811),.157)
  room(b,g)
  lobby(b,g)
  lounge(b,g)
}
const stone=0x57463d
