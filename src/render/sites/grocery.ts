import { Frame, Mat, tint } from '../batch.ts'
import { relative } from './details.ts'
import { oval } from './garden.ts'
import { letters } from './letters.ts'
import type { Site } from './site.ts'

const tyre=0x232526,steel=0x7b8887,pale=0xc9ceca,white=0xf7f5ee
const red=0xbb3024,ochre=0xe28a1f,slate=0x375675,blue=0x1f4170
const colours=[0xdbb947,0xcb2721,0xf5d885,0x318e61,0xcbddd2,0x2464a2,0xd97927,0x578cba,0xa5b04d,0xcc6044]

/** Wire basket tapered towards the front, with a hinged back and four castors.
 * Local positive T runs from the customer to the front of the cart. */
export function cart(b:Site,f:Frame,handle:number){
  for(const i of [-1,1]){
    const side=relative(f,i*.229,0,0,i)
    for(const j of [-1,1]){
      const start=side.at(j*.319,.072,-.039),end=side.at(j*.319,.072,.011)
      b.rod(start,end,.071,tyre,9,.071,0,true)
      b.rod(end,side.at(j*.319,.072,.027),.043,pale,8,.041,0,true)
      side.box(j*.319,.149,0,.046,.132,.034,steel)
    }
    side.box(0,.187,0,.729,.034,.042,steel)
    b.rod(f.at(i*.228,.184,-.316),f.at(i*.259,.968,-.423),.021,steel,6)
    b.rod(f.at(i*.22,.179,-.31),f.at(i*.171,.484,.282),.016,pale)
    const point=(k:number,r:number)=>f.at(i*(.221+.031*r),.423+.067*k+(.423-.145*k)*r,-.313+.756*k+r*.051*(k*2-1))
    for(let k=0;k<=8;k++)b.rod(point(k/8,0),point(k/8,1),.006,steel,4)
    for(const r of [0,.25,.5,.75,1])b.rod(point(0,r),point(1,r),r===1?.014:.007,pale,5)
  }
  for(const k of [0,1]){
    for(const r of [0,.24,.5,.75,1]){
      const x=.22+.031*r,y=.423+.067*k+(.423-.145*k)*r,t=-.313+.756*k+r*.051*(k*2-1)
      b.rod(f.at(-x,y,t),f.at(x,y,t),.008,pale,5)
    }
    for(let j=-3;j<=3;j++){
      const s=j*.062
      b.rod(f.at(s,.423+.067*k,-.313+.756*k),f.at(s,.846-.078*k,-.364+.858*k),.006,steel,4)
    }
  }
  b.rod(f.at(-.292,.97,-.421),f.at(.292,.97,-.421),.025,handle,9,.025,0,true)
  f.box(0,.674,-.244,.367,.021,.201,handle)
  f.box(0,.674,.482,.23,.112,.018,handle)
  for(let j=-2;j<=2;j++)b.rod(f.at(j*.08,.423,-.311),f.at(j*.08,.49,.443),.006,steel,4)
  b.solid(f,0,.029,.55,.907)
}

export function checkout(b:Site,f:Frame,n:number,body:number,trim:number){
  // Groceries move toward the exit (+T) on a dark belt.
  f.box(0,.416,0,.913,.832,3.568,body)
  f.box(0,.107,0,.938,.214,3.594,tyre)
  f.box(0,.817,0,1.06,.162,3.871,tyre)
  f.box(0,.897,-1.035,.88,.024,1.729,0x434646)
  f.box(0,.901,1.09,.924,.029,1.637,steel,Mat.Aluminium)
  for(let i=0;i<9;i++)f.box(0,.915,.443+.161*i,.917,.019,.021,pale,Mat.Aluminium)
  for(const s of [-1,1])f.box(s*.504,.928,-1.036,.048,.08,1.766,pale,Mat.Aluminium)
  f.box(0,.9,.03,.86,.026,.436,0x141c25)
  f.box(0,.919,.03,.397,.015,.233,0x492425)
  f.panel(0,.506,1.789,.612,.165,trim)
  // Register, card pad, receipt roll and the clear shield from the shop photo.
  f.box(.177,1.149,.013,.071,.532,.103,tyre)
  const screen=relative(f,.217,1.439,.029,1)
  screen.box(0,0,0,.63,.425,.106,tyre)
  screen.panel(0,0,.055,.568,.371,0x446572,Mat.Neon)
  for(let j=0;j<6;j++){
    screen.panel(-.078,.117-j*.044,.059,.304-.021*j,.013,white)
    screen.panel(.179,.117-j*.044,.059,.086,.012,white)
  }
  f.box(-.376,1.004,-.066,.181,.206,.32,0x57655d)
  f.box(-.379,1.147,-.069,.203,.116,.283,red)
  for(const t of [-.468,1.217])f.box(-.499,1.381,t,.043,.984,.046,pale,Mat.Aluminium)
  f.box(-.499,1.869,.375,.042,.052,1.746,white)
  const pane=(t:number,h:number)=>f.at(-.499,h,t)
  b.glass.quad(pane(-.467,1.207),pane(1.219,1.207),pane(1.219,1.856),pane(-.467,1.856),0xb4d1c8,Mat.Crystal)
  f.box(.691,.966,.411,.414,.102,.361,tyre)
  f.box(.641,1.136,.489,.223,.268,.258,0xebe8dc)
  f.box(.64,1.242,.343,.142,.166,.023,white)
  f.box(.421,1.915,1.708,.062,2.034,.062,steel)
  for(const side of [0,2]){
    const plate=relative(f,.422,2.881,1.703,side)
    plate.box(0,0,.072,.616,.51,.139,trim)
    letters(plate,String(n),0,0,.149,n>9?.382:.214,.324,.009,white)
  }
  f.box(.681,.105,.581,.527,.194,.471,body)
  // Small leaflet dispenser beside the terminal and a promotion on its face.
  f.box(-.381,1.109,.622,.234,.407,.453,body)
  f.box(-.361,1.339,.626,.154,.073,.362,white)
  for(let j=0;j<3;j++){
    f.box(-.503,1.066+.065*j,.625,.017,.033,.312,j===2?0xf2d467:trim)
    f.box(-.397,1.385,.482+j*.126,.126,.017,.074,j===2?0xd92525:trim)
  }
  f.box(.359,2.052,1.325,.041,.493,.423,white)
  f.box(.383,2.226,1.325,.023,.127,.422,trim)
  f.box(.335,2.226,1.325,.023,.127,.422,trim)
  f.box(.412,2.189,1.571,.037,.032,.273,steel)
  b.solid(f,0,0,1.054,3.863)
  b.solid(f,.666,.591,.51,.492)
}


/** Two-sided pallet rack. Positive S follows the aisle. Sacks, shrink wrap
 * and trays use solid batches below and a less frequent stock pattern above. */
export function shelving(b:Site,f:Frame,length:number,seed:number,tall=true){
  const bays=Math.max(1,Math.round(length/2.78)),pitch=length/bays,top=tall?5.91:2.12
  b.solid(f,0,0,length,1.526)
  f.box(0,.078,0,length,.156,1.524,slate)
  for(const y of [.504,.88,1.254,1.629,2.004])f.box(0,y,0,length,.073,1.57,0xdad0b2)
  for(const y of tall?[.142,2.113,3.829,5.539]:[.142,2.114]){
    for(const t of [-.79,.79])f.box(0,y,t,length,.132,.092,ochre)
    if(y>2.1)f.box(0,y,0,length,.124,1.49,0x998971)
  }
  for(let j=0;j<=bays;j++){
    const s=-length/2+j*pitch
    for(const t of [-.768,.768]){
      f.box(s,top/2,t,.105,top,.102,blue)
      f.box(s,.212,t,.173,.424,.153,0xf5ae28)
    }
    for(let k=0;k<(tall?5:2);k++){
      const t=k%2?.74:-.74
      b.rod(f.at(s,.16+k*1.055,t),f.at(s,.16+(k+1)*1.055,-t),.038,blue,4)
    }
    if(j===bays)continue
    const a=seed*23+j*17
    for(let k=0;k<5;k++){
      const count=(a+k)%3===0?3:2,span=(pitch-.112)/count
      for(let l=0;l<count;l++){
        const idx=a+k*3+l,c=colours[(idx*7)%colours.length]
        const w=Math.round((span-.062)/.143)*.143
        const t=(idx%5-2)*.033
        f.box(s+.056+span*(l+.5),.342+.375*k,t,Math.min(w,span-.014),.292,1.344-Math.abs(t),c,Mat.Packet)
      }
      const t=(a+k)%2?.789:-.789
      f.box(s+pitch*.364,.505+.375*k,t,.211,.081,.017,(k+j)%3?white:ochre)
    }
    if(tall)for(const [level,y] of [2.182,3.898,5.608].entries()){
      for(const sign of [-1,1]){
        const idx=a+sign+level*7
        if(idx%11===0||level===2&&idx%5===0)continue
        const x=s+pitch*(.5+sign*.247),w=pitch*.45
        const h=.292*(2+idx%4),c=colours[idx%colours.length]
        f.box(x,y+.061,0,w+.064,.122,1.36,0x947152,Mat.Wood)
        f.box(x,y+.122+h/2,.013*(idx%5-2),w,h,1.259,idx%5?c:0xb88853,idx%5?Mat.Packet:Mat.Plaster)
        if(idx%3===0)f.box(x,y+.14+h*.62,0,w+.009,.052,1.356,pale)
      }
    }
  }
}

/** Price boards are unnumbered. Fruit and veg are low-poly solids in sloped bins. */
export function fruit(b:Site,f:Frame,seed:number){
  const fresh=[0xa82e1d,0xe17714,0x63982b,0xeded8b,0x6c2546,0x39853c,0xe1b532,0xc23818]
  f.box(0,.401,0,1.703,.802,3.706,0x493529,Mat.Wood)
  for(const s of [-.879,.879])for(let i=0;i<5;i++)f.box(s,.113+i*.155,0,.062,.126,3.713,0x9d6943,Mat.Wood)
  f.box(0,.805,0,1.92,.099,3.812,tyre)
  for(let l=0;l<4;l++)for(const sign of [-1,1]){
    const z=-1.409+l*.941
    f.box(sign*.461,.883,z,.892,.108,.892,0x243e31)
    const id=(l*3+sign+seed*2+3)%8
    for(const edge of [-1,1]){
      f.box(sign*.461,.949,z+edge*.444,.894,.205,.032,0x255738)
      f.box(sign*.461+edge*.427,.915,z,.036,.138,.867,0x336444)
    }
    for(let i=0;i<16;i++){
      const x=sign*(.15+(i%4)*.205+.014*Math.cos(7*i)),t=z-.297+Math.floor(i/4)*.197
      const r=.093+.009*Math.sin(i*31+l),y=1.015+.064*(.904-Math.abs(x))
      oval(b,f.at(x,y,t),r,r*(id===4?1.226:.93),r*1.011,tint(fresh[id],.987+.161*Math.cos(9*i+seed)),0,6,4,.053,i+33)
    }
    f.box(.031*sign,1.207,z,.032,.697,.033,tyre)
    f.box(.049*sign,1.51,z,.04,.201,.306,tyre)
    f.box(.074*sign,1.51,z,.013,.121,.271,0xedd376)
  }
  b.solid(f,0,0,1.919,3.801)
}

/** Freestanding cool case, seen from the front on +T. */
export function cooler(b:Site,f:Frame,doors:number,trim=blue){
  const w=doors*.897+.094
  b.solid(f,0,0,w,1.034)
  f.box(0,1.219,-.144,w,2.437,.734,slate)
  f.box(0,.183,.323,w,.366,.398,tyre,Mat.Grate)
  f.box(0,2.253,.329,w,.363,.386,trim)
  f.box(0,2.071,.413,w,.027,.147,white,Mat.Lamp)
  for(let i=0;i<=doors;i++){
    const s=(i-doors/2)*.897
    f.box(s,1.214,.362,.063,1.722,.293,pale,Mat.Aluminium)
    if(i===doors)break
    for(let k=0;k<5;k++){
      f.box(s+.447,.513+k*.337,.301,.817,.29,.281,colours[(3*i+k+2)%colours.length],Mat.Packet)
      f.box(s+.447,.676+k*.337,.296,.835,.035,.347,pale,Mat.Aluminium)
    }
    f.box(s+.106,1.219,.554,.035,.735,.051,tyre)
    for(const y of [.89,1.548])f.box(s+.106,y,.504,.042,.043,.139,tyre)
  }
  b.glass.quad(f.at(-w*.5,.36,.484),f.at(w*.5,.36,.484),f.at(w*.5,2.072,.484),f.at(-w*.5,2.072,.484),0x8aabb8,Mat.Crystal)
}
