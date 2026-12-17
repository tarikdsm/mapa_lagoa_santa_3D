import { rad } from '../../world/geo.ts'
import { Frame, Mat, type V } from '../batch.ts'
import { oval } from './garden.ts'
import { arc, prism, type Pair } from './masonry.ts'
import { limestone, platform, ringStep, skyBlue, tileBlue } from './plaza.ts'
import { Site } from './site.ts'

const bronze=0x695341,shadow=0x45392e,light=0x8a724f,arch=0x473e41

/** Small bronze bust with cut shoulders and lapels, in the style of the surviving
 * public memorials. The facial details are an interpretation at walking scale. */
export function bust(b:Site,f:Frame,h:number){
  const pt=(s:number,y:number,d:number)=>f.at(s,y+h,d)
  const form=(s:number,y:number,d:number,x:number,r:number,z:number,c=bronze)=>
    oval(b,pt(s,y,d),x,r,z,c,Mat.Bronze,17,9)
  // Tapered jacket and sculpted collar.
  const bands=[[0,.357,.162],[.044,.353,.153],[.174,.312,.135],[.234,.233,.122],[.296,.111,.1]]
  for(let i=1;i<bands.length;i++)for(let j=0;j<20;j++){
    const vertex=(i:number,j:number)=>{
      const [y,x,z]=bands[i],a=Math.PI*j/10
      return pt(Math.cos(a)*x,y,Math.sin(a)*z)
    }
    b.quad(vertex(i-1,j),vertex(i-1,j+1),vertex(i,j+1),vertex(i,j),bronze,Mat.Bronze,.089,.12)
  }
  for(const s of [-1,1]){
    const p=pt(s*.026,.032,.17),q=pt(s*.136,.297,.092)
    b.triangle(p,q,pt(s*.181,.204,.126),light,Mat.Bronze)
    b.triangle(p,q,pt(s*.067,.251,.126),shadow,Mat.Bronze)
    b.triangle(pt(s*.045,.151,.146),pt(s*.084,.297,.073),pt(.0,.251,.136),0x9d895f,Mat.Bronze)
  }
  f.upright(0,h+.222,-.009,.204,.087,bronze,16,.097,Mat.Bronze)
  form(0,.458,.001,.158,.195,.151)
  form(0,.393,.034,.134,.128,.125)
  form(0,.48,-.06,.161,.197,.137,shadow)
  form(-.03,.602,-.01,.14,.074,.14,shadow)
  form(.0,.53,.065,.147,.103,.084)
  form(.0,.414,.15,.029,.059,.043,light)
  form(.0,.353,.13,.053,.014,.023,shadow)
  form(.0,.312,.109,.07,.044,.045,bronze)
  for(const s of [-1,1]){
    form(s*.152,.429,0,.026,.052,.03)
    form(s*.072,.465,.127,.045,.019,.02,shadow)
    form(s*.071,.485,.123,.057,.019,.029,bronze)
    form(s*.075,.415,.109,.056,.041,.032,bronze)
    form(s*.043,.379,.152,.055,.022,.015,0x544332)
    form(s*.134,.457,.046,.025,.082,.028,shadow)
  }
}

export function monument(b:Site){
  // The fountain faces the central dry square. The reference is point 1 of
  // CP 004/2020. Points 3 and 4 locate the transverse axis of the steel ribs.
  const f=new Frame(b,-293.691,22.2,-1606.633,-.502,Math.sqrt(1-.502**2))
  const spread=82*rad,channel=21.2*rad
  const rim:Pair[]=[]
  for(let i=0;i<=60;i++){
    const a=-spread+2*spread*i/60
    rim.push([6.47*Math.sin(a),6.47*Math.cos(a)])
  }
  const edge:Pair[]=[...rim,[6.35,-2.44],...arc(.0,-1.42,6.35,4.66,0,-Math.PI,34).slice(1,-1),[-6.35,-2.44]]
  platform(b,f,edge,2.1,3.08,limestone)
  // Concave rear wall of the pool. A series of angular treads defines each fall.
  const ink:Pair[]=[...rim.map(([x,z])=>[x*.979,z*.979] as Pair)]
  for(let j=0;j<=40;j++){
    const t=j/40,s=6.254-12.508*t
    ink.push([s,.76-2.84*Math.exp(-(s*s)/6.27)])
  }
  prism(f,ink,2.107,2.164,skyBlue,Mat.Mosaic,tileBlue,Mat.Fountain)
  for(let j=0;j<ink.length;j++){
    const a=ink[j],d=ink[(j+1)%ink.length]
    if(j>60||Math.abs(a[0])>2.245){
      b.rod(f.at(a[0],2.191,a[1]),f.at(d[0],2.191,d[1]),.056,0xd7cdb8,6,.057)
    }
    b.access.fence(f.at(a[0],0,a[1]),f.at(d[0],0,d[1]),.068)
  }
  for(const side of [-1,1]){
    const a=side<0?-spread:channel,d=side<0?-channel:spread
    for(let j=0;j<6;j++)ringStep(b,f,a,d,6.45+j*.584,6.45+(j+1)*.584,2.1-j*.35,.365,limestone)
    const at=(h:number,r:number,angle:number)=>f.at(Math.sin(angle)*r,h,Math.cos(angle)*r)
    for(const angle of [channel*side,spread*side]){
      const p=at(2.17,6.42,angle),q=at(.093,10,angle)
      b.quad(p,q,at(-1.06,10,angle),at(-1.06,6.42,angle),0xdbd0bc,Mat.Stone,4.24,2.14)
      b.rod(p,q,.069,0xcdbea2,6,.074)
    }
  }
  for(let j=0;j<8;j++){
    const inner=6.42+j*.451
    ringStep(b,f,-channel,channel,inner,inner+.451,2.1-j*.261,.268,
      j%2?0x284a82:0x30558a,Mat.Mosaic,'out',false)
    if(j<7){
      const at=(t:number)=>f.at(Math.sin(t)*(inner+.446),2.112-j*.261,Math.cos(t)*(inner+.446))
      for(let i=-9;i<9;i++)b.rod(at(i*channel/9),at((i+1)*channel/9),.021,0x8599b4,4)
    }
  }
  for(const a of [-.99,-.565,-.216,0,.216,.565,.99]){
    const p=f.at(Math.sin(a)*5.61,2.143,Math.cos(a)*5.61)
    b.rod(p,[p[0],p[1]+.078,p[2]],.044,0xbaad89,9,.048,Mat.Bronze,true)
  }
  // Five elliptical steel ribs with transverse ties converge at two plinths.
  const steel=(index:number,j:number):V=>{
    const t=Math.PI*j/56,stretch=Math.sin(t)
    return f.at(-7.04*Math.cos(t),2.168+stretch*(3.737-.194*index*index),-.403+stretch*(.088+index*.924))
  }
  for(let i=-2;i<=2;i++){
    for(let j=0;j<56;j++)b.rod(steel(i,j),steel(i,j+1),.047,arch,6,.046,Mat.Bronze)
    if(i<2)for(const j of [7,13,20,28,36,43,49])b.rod(steel(i,j),steel(i+1,j),.041,arch,5,.04,Mat.Bronze)
  }
  for(const side of [-1,1]){
    f.box(side*7.04,1.066,-.403,.834,2.323,1.15,0x937d63,Mat.Stone)
    b.post(f.at(side*7.04,0,-.403),.568)
  }
  f.box(0,2.757,.04,.639,1.302,.587,0x948878,Mat.Stone)
  for(const [i,y] of [2.251,3.152,3.237,3.417].entries())
    f.box(0,y,.04,.76-i%2*.06,.071,.684-i%2*.057,0xad9e87,Mat.Stone)
  f.box(0,2.877,.352,.413,.452,.048,shadow,Mat.Bronze)
  bust(b,f,3.451)
}
