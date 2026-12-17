import { Frame, Mat, type V } from '../batch.ts'
import { oval } from './garden.ts'
import { cross, globe, relative, arch } from './details.ts'
import { prism } from './masonry.ts'
import { Site, tau } from './site.ts'

const gold=0xeab45a, honey=0x976026, white=0xfff7de, sky=0x7dbad8, blue=0x35749c
const mahogany=0x622f1c

function bead(b:Site,p:V,r:number,c=gold){
  oval(b,p,r,r,r,c,Mat.Bronze,7,4)
}

/** Stylised small carved figure, mantle, crown and radiating nimbus.
 * Depicts a liturgical motif, not a scan of a work in the chapel. */
function carving(b:Site,f:Frame,h:number,c:number){
  const p=(x:number,y:number,t:number)=>f.at(x*h,y*h,t*h)
  for(let i=0;i<22;i++){
    const a=i*tau/22
    b.rod(p(.127*Math.cos(a),.797+.127*Math.sin(a),-.027),p(.232*Math.cos(a),.797+.232*Math.sin(a),-.027),
      .013*h,gold,4,.003*h,Mat.Bronze)
  }
  for(let i=0;i<2;i++)f.upright(0,h*i*.051,0,h*.05,h*(.24-i*.035),i?white:gold,12,h*(.225-i*.052))
  f.upright(0,.11*h,0,.618*h,h*.209,c,22,h*.077)
  for(let i=-4;i<5;i++){
    const a=i*.36,l=p(.211*Math.sin(a),.107,.211*Math.cos(a)),u=p(.082*Math.sin(a),.684,.082*Math.cos(a))
    b.rod(l,u,h*(Math.abs(i)===2?.014:.006),i%2?gold:white,4,.003*h)
  }
  bead(b,p(0,.786,0),.086*h,0x633d28)
  oval(b,p(0,.782,.053),.062*h,.083*h,.056*h,0xc3885f,Mat.Plain,9,7)
  f.upright(0,.859*h,0,.105*h,h*.066,gold,8,h*.113,Mat.Bronze)
  for(const side of [-1,1]){
    const a=p(.078*side,.66,.044),l=p(.143*side,.489,.066),v=p(side*.055,.577,.122)
    b.rod(a,l,h*.041,c,7,h*.056)
    b.rod(l,v,h*.032,white,6,h*.024)
    bead(b,v,h*.024,0xd5a17d)
  }
  cross(f,0,.963*h,0,.112*h,.014*h,gold)
}

/** Mirrored gilded foliage. */
function scroll(f:Frame,s:number,y:number,t:number,side:number,k=1){
  let last=f.at(s,y,t)
  for(let i=1;i<=29;i++){
    const a=i/29,ang=a*7.58,r=a<.39?.303*a:(1-a)*.19
    const l=f.at(s+side*k*(Math.min(a,.51)*.516+Math.sin(ang)*r),y+k*(.174*a+r*Math.cos(ang)),t)
    f.b.rod(last,l,k*(.025-.015*a),i%3===0?0xf6d582:gold,5,k*(.0247-.015*a),Mat.Bronze)
    if(i<12&&i%2===1){
      const q:V=[l[0]-side*f.dx*k*.033,l[1]-.114*k,l[2]-side*f.dz*k*.033]
      f.b.rod(l,q,.021*k,gold,5,.003*k,Mat.Bronze)
    }
    last=l
  }
}

function niche(b:Site,f:Frame,x:number,y:number,z:number,r:number,h:number,c:number){
  const q=relative(f,x,y,z)
  const spring=h-r
  arch(q,0,spring,0,r,r,h+.17,.228,sky,white,r*.134,20)
  q.panel(0,h*.5,-.233,2*r+.012,h,0x30638a)
  for(const side of [-1,1]){
    q.box(side*(r+.087),h/2,0,.139,h,.236,white)
    q.box(side*r,spring/2,.039,.045,spring,.063,gold,Mat.Bronze)
    for(let i=0;i<3;i++)q.box(side*(r+.088),h-.066+.071*i,0,.24-i*.048,.061,.273-i*.05,i===1?gold:white)
    q.upright(side*(r+.088),h+.121,0,.174,.059,gold,6,.006)
    q.upright(side*(r-.135),.03,-.086,h*.373,r*.06,white,6)
    q.upright(side*(r-.135),h*.373,-.086,h*.061,r*.107,white,6,r*.061)
  }
  q.box(0,-.029,0,2*r+.395,.11,.514,white)
  q.box(0,-.104,0,2*r+.324,.044,.457,gold)
  q.box(0,.126,.044,r*1.18,.179,.43,sky)
  q.box(0,.248,.058,r*1.3,.071,.502,white)
  carving(b,relative(q,0,.287,.092),Math.min(r*1.96,h-.429),c)
}

function table(b:Site,f:Frame,scale:number){
  const w=1.92*scale
  f.box(0,.079,0,w,.157,.766,white,Mat.Plaster)
  f.box(0,.495,0,w*.94,.777,.711,0xf7ecd4,Mat.Plaster)
  f.box(0,.936,.003,w+.105,.135,.916,white,Mat.Plaster)
  f.box(0,.828,.013,w+.071,.054,.839,gold,Mat.Bronze)
  f.box(0,.763,.457,w+.1,.224,.027,white)
  for(let i=-8;i<=8;i++){
    const x=i*(w+.04)/17
    const a=f.at(x-.058,.672,.473),d=f.at(x,.589,.473),e=f.at(x+.058,.672,.473)
    b.triangle(a,d,e,white)
    b.rod(a,d,.006,gold,4);b.rod(d,e,.006,gold,4)
  }
  const u=Math.min(.995,scale)
  for(const sign of [-1,1]){
    const x=sign*(w*.47-.02)
    f.upright(x,.124,.324,.632,.074,white,9,.084)
    for(const y of [.111,.165,.567,.733])f.upright(x,y,.324,.057,.081,gold,10,.091,Mat.Bronze)
    scroll(f,0,.424,.382,sign,u)
    scroll(f,.337*sign,.395,.382,sign,.815*u)
    scroll(f,x,.295,.395,-sign,.527)
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12
    bead(b,f.at(.101*Math.cos(a),.411+.113*Math.sin(a),.416),.033)
  }
  f.upright(0,.299,.39,.226,.078,gold,9,.077,Mat.Bronze)
  cross(f,0,.321,.481,.184,.02,honey)
  b.wall(f,0,0,w,.745)
}

export function retablo(b:Site,base:Frame){
  const f=relative(base,0,.32,-16.33)
  f.box(0,2.56,-.46,5.949,5.22,.33,sky,Mat.Plaster)
  for(const s of [-1,1]){
    const x=2.049*s
    f.box(x,2.247,-.065,1.542,4.567,.398,0x9dc5db,Mat.Plaster)
    f.box(x,1.01,.168,.514,1.74,.142,blue)
    for(const k of [-1,1])f.box(x+k*.552,1.01,.151,.132,1.89,.196,white)
    niche(b,f,x,2.123,.43,.349,1.666,s===1?0x553729:0x653632)
    f.box(x,4.211,.082,1.482,.139,.43,white)
    f.box(x,2.036,.119,1.413,.142,.611,white)
    globe(f,x,1.831,.512,.069)
  }
  niche(b,f,0,2.102,.016,1.016,2.675,0xa63120)
  for(let i=-2;i<3;i++)f.box(0,.145+i*.047+.572,.343,2.52-(i+2)*.143,.074,.868-(i+2)*.129,
    i%2?gold:white)
  f.box(0,1.127,.082,1.733,.6,.643,white)
  f.box(0,1.566,.229,.42,.491,.398,0xf8dec4)
  cross(f,0,1.439,.437,.314,.027,gold)
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const x=side*(.558+.189*i)
    f.upright(x,1.419,.393,.091,.072,gold,8,.023)
    f.upright(x,1.505,.393,.299,.029,0xfff1d6)
    globe(f,x,1.83,.393,.022)
  }
  // A shallow platform behind the altar remains closed to the walker.
  b.wall(f,0,.373,6.71,.736)
  table(b,relative(base,0,.324,-13.918),1.18)
  const ambo=relative(base,1.868,.321,-13.005)
  ambo.upright(0,0,0,.104,.439,white,8)
  ambo.upright(0,.096,0,.884,.282,sky,8,.4)
  ambo.box(0,1.05,0,.794,.153,.594,white)
  for(const u of [-1,1])scroll(ambo,0,.926,.426,u,.542)
  b.post(ambo.at(0,0,0),.402)
}

/** Lightweight octagonal pulpit and narrow ladder on the wall of the nave. */
export function pulpit(b:Site,f:Frame){
  const p=relative(f,2.972,2.131,-8.71,-1)
  const path:[number,number][]=[[-.668,-.379],[-.668,.219],[-.398,.506],[.393,.506],[.668,.219],[.668,-.379]]
  prism(p,path,-.153,0,blue)
  prism(p,path,.931,1.04,blue)
  for(let j=1;j<path.length;j++){
    const [a,t]=path[j-1],[c,d]=path[j]
    for(const y of [.02,.891]){
      b.rod(p.at(a,y,t),p.at(c,y,d),.059,sky,5)
      b.rod(p.at(a,y+.048,t),p.at(c,y+.048,d),.014,gold,5)
    }
    const n=Math.ceil(Math.hypot(c-a,d-t)/.142)
    for(let i=0;i<n;i++){
      const s=a+(c-a)*i/n,z=t+(d-t)*i/n
      p.upright(s,.054,z,.806,.024,sky,7,.036)
      p.upright(s,.223,z,.228,.041,0xcde8eb,7,.016)
      p.upright(s,.449,z,.033,.031,gold,7)
    }
  }
  p.upright(0,-.44,0,.281,.061,white,8,.511)
  p.upright(0,-.559,0,.131,.025,sky,7,.107)
  for(const s of [2.744,3.158]){
    b.rod(f.at(s,.004,-6.91),f.at(s,2.166,-8.175),.046,blue,5)
    b.rod(f.at(s,.817,-6.91),f.at(s,2.944,-8.175),.04,blue,6)
    f.upright(s,0,-6.91,.882,.04,blue)
    f.upright(s,2.131,-8.175,.893,.034,blue)
  }
  for(let i=1;i<=11;i++)f.box(2.953,i*.191,-6.91-.114*i,.432,.049,.153,white)
  b.access.fence(f.at(2.934,0,-6.899),f.at(2.934,0,-9.08),.26)
}

export function chandelier(b:Site,f:Frame,t:number,height:number,drop=2.57){
  const p=relative(f,0,height,t)
  p.upright(0,-.481,0,drop+.48,.017,honey,6)
  for(const y of [-.571,-.153,.127,.641]){
    bead(b,p.at(0,y,0),.102)
    p.upright(0,y-.072,0,.068,.17,gold,10,.11,Mat.Bronze)
  }
  for(let i=0;i<12;i++){
    const a=i*tau/12,n=i%2,r=n?.564:.328,h=n?.094:.485
    const at=(u:number,y:number)=>p.at(r*u*Math.cos(a),h+y,r*u*Math.sin(a))
    let last=at(0,-.391)
    for(let k=1;k<=11;k++){
      const q=k/11,pt=at(q,-.384-.131*Math.sin(q*3.6)+.311*q**3)
      b.rod(last,pt,.018,gold,5,.015,Mat.Bronze)
      if(k===8){
        b.rod(pt,[pt[0],pt[1]-.174,pt[2]],.008,gold,4)
        bead(b,[pt[0],pt[1]-.196,pt[2]],.032,white)
      }
      last=pt
    }
    b.rod(last,at(1,.029),.021,gold,8,.074,Mat.Bronze,true)
    b.rod(at(1,.029),at(1,.191),.024,white,6)
    oval(b,at(1,.223),.039,.073,.039,0xfff5cc,Mat.Lamp,7,4)
  }
}

export function benches(b:Site,f:Frame){
  for(const side of [-1,1])for(let j=0;j<8;j++){
    const p=relative(f,side*1.65,0,-1.747-j*1.021)
    for(const k of [-.877,.877]){
      p.box(k,.247,0,.105,.473,.49,mahogany,Mat.Wood)
      p.box(k,.042,-.063,.161,.084,.72,0x492719,Mat.Wood)
      p.box(k,.656,.162,.117,.533,.105,0x492719,Mat.Wood)
    }
    p.box(0,.453,-.072,1.946,.077,.413,0x895138,Mat.Wood)
    p.box(0,.703,.155,1.939,.369,.066,0x75402a,Mat.Wood)
    p.box(0,.914,.15,2.001,.079,.143,mahogany,Mat.Wood)
    p.box(0,.911,.147,2.044,.023,.129,0xb56d3e)
    p.box(0,.25,.327,1.75,.06,.157,0x5f361f,Mat.Wood)
    b.wall(p,0,-.016,1.785,.518)
  }
}
