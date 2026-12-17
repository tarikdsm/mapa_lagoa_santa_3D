import { Frame, Mat, tint, type V } from '../batch.ts'
import { oval } from './garden.ts'
import { Site, tau } from './site.ts'
import { relative } from './details.ts'
import { cover } from './plaza.ts'

const ivory=0xf1e8d7,chisel=0xd5ccbd,shadow=0xae9d8a,granite=0x333133

/** Independent miniature devotional group in pale stone. Volumes run along the
 * anatomically local axis of each limb. Gathered robes use fluted sections. */
function pieta(b:Site,base:Frame){
  const f=relative(base,0,1.335,0)
  const at=(s:number,y:number,t:number)=>f.at(s,y,t)
  const ball=(s:number,y:number,t:number,x:number,h:number,d:number,c=ivory)=>
    oval(b,at(s,y,t),x,h,d,c,Mat.Stone,13,8)
  const limb=(p:V,q:V,r0:number,r1:number,c=ivory)=>{
    b.rod(p,q,r0,c,11,r1,Mat.Stone)
    oval(b,p,r0,r0,r0,c,Mat.Stone,9,6)
    oval(b,q,r1,r1,r1,c,Mat.Stone,9,6)
  }
  const fold=(sections:number[][],freq:number,phase:number,c:number)=>{
    const points=40
    const origin=b.count
    for(let i=0;i<sections.length;i++){
      const [s,y,t,w,d,angle]=sections[i]
      for(let j=0;j<points;j++){
        const a=j*tau/points,delta=1+.093*Math.cos(freq*a+phase+i*.37)+.067*Math.sin((freq-3)*a-i*.284)
        const x=w*Math.cos(a)*delta,r=d*Math.sin(a)*delta
        const p=at(s+x*Math.cos(angle),y+x*Math.sin(angle),t+r)
        const v=b.point(...p,tint(c,.78+delta*.213),Mat.Stone,a*delta*w,y)
        if(!i)continue
        const u=origin+points*i+(j+1)%points
        b.indices.push(v-points,v,u,u,u-points,v-points)
      }
    }
  }
  // Draped seated figure, gathered mantle, veil and encircling arm.
  ball(0,.057,0,.651,.094,.356,chisel)
  fold([[0,.042,0,.668,.403,.017],[0,.148,.023,.61,.357,.001],[.002,.289,.034,.538,.331,.016],
    [.011,.433,.044,.523,.329,.063],[-.009,.604,.022,.482,.318,.049],[0,.665,-.076,.418,.248,-.051],
    [.011,.853,-.112,.291,.171,-.046],[0,1.102,-.109,.248,.17,.021],[0,1.229,-.079,.139,.12,-.034]],11,.61,chisel)
  fold([[.029,.129,.175,.317,.243,-.094],[.039,.281,.164,.274,.214,.203],
    [.123,.458,.154,.24,.224,.304],[.188,.62,.083,.219,.198,-.171],[.23,.716,.014,.104,.133,-.154]],8,.94,ivory)
  for(const sign of [-1,1]){
    fold([[sign*.368,.537,-.126,.159,.177,sign*.133],[sign*.352,.707,-.092,.136,.179,sign*.354],
      [sign*.29,.943,-.087,.121,.151,sign*.409],[sign*.176,1.116,-.123,.102,.119,sign*.223]],7,.3,ivory)
  }
  ball(-.046,1.256,-.081,.146,.182,.146,chisel)
  ball(-.046,1.23,.021,.107,.132,.093)
  ball(-.041,1.193,.11,.016,.029,.016,ivory)
  ball(-.045,1.145,.079,.037,.007,.011,shadow)
  for(const s of [-1,1]){
    const k=s*.042-.046
    b.rod(at(k-.026,1.22,.104),at(k+.02,1.22,.105),.006,shadow,6)
    b.rod(at(k-.027,1.237,.094),at(k+.025,1.241,.093),.009,chisel,6)
    limb(at(-.047+s*.098,1.323,.004),at(-.039+s*.141,1.045,.031),.049,.059,ivory)
  }
  ball(-.043,1.362,-.024,.133,.079,.128,ivory)
  limb(at(-.362,.694,-.007),at(-.53,.778,.122),.063,.041,chisel)
  ball(-.569,.787,.154,.081,.045,.045)
  // Reclining figure supported across the lap, cloth resting in deep folds.
  const head=at(.527,.873,.105),shoulder=at(.302,.805,.167),hip=at(-.109,.625,.216)
  ball(.518,.874,.09,.114,.123,.119,shadow)
  ball(.51,.895,.144,.102,.103,.103,ivory)
  ball(.48,.966,.194,.022,.022,.027)
  ball(.443,.873,.199,.059,.074,.044,chisel)
  limb(head,shoulder,.062,.112)
  limb(shoulder,at(.086,.713,.196),.154,.12)
  limb(at(.091,.713,.191),hip,.118,.147)
  limb(at(.281,.832,.263),at(.304,.629,.399),.062,.049)
  limb(at(.304,.629,.399),at(.154,.443,.47),.05,.029)
  limb(at(.154,.443,.47),at(.11,.352,.464),.036,.022)
  limb(at(.293,.869,.062),at(.055,.824,-.005),.058,.045)
  limb(at(.055,.824,-.005),at(-.066,.743,.048),.045,.024)
  for(let i=0;i<=1;i++){
    const knee=at(-.44-i*.072,.564+i*.046,.249-i*.161)
    const ankle=at(-.561-i*.122,.238+i*.055,.258-i*.143)
    limb(hip,knee,.137,.074,i?chisel:ivory)
    limb(knee,ankle,.083,.037,i?chisel:ivory)
    limb(ankle,at(-.622-i*.123,.18+i*.061,.333-i*.133),.048,.031)
  }
  fold([[-.182,.405,.314,.105,.061,-.22],[-.16,.511,.299,.148,.114,-.28],
    [-.136,.613,.222,.192,.193,.017],[-.134,.715,.178,.185,.153,.099],[-.139,.769,.144,.073,.081,.25]],9,.612,ivory)
}

export function piedade(b:Site){
  // Island between three arms of the junction opposite the curved north wall.
  const f=new Frame(b,-250.41,23.092,-1698.54,Math.sqrt(1-.186264**2),.186264)
  cover(b,[-251.12,-1705.53,-246.53,-1698.33,-246.89,-1696.24,-253.615,-1694.7,-254.179,-1696.59],.132,0xc4b7a1,Mat.Stone)
  f.upright(0,-.64,0,.917,1.914,0xd9cfbe,64,1.858,Mat.Stone)
  f.upright(0,.274,0,.043,1.858,0xffe3b8,64,1.875,Mat.Lamp)
  f.upright(0,.311,0,.056,1.906,granite,64,1.924)
  f.upright(0,.362,0,.042,1.685,0x523c2d,64)
  f.upright(0,.391,0,.397,1.092,0xd7cabb,64,1.133,Mat.Stone)
  f.upright(0,.78,0,.044,1.119,0xffda88,64,1.146,Mat.Lamp)
  f.upright(0,.821,0,.063,1.211,granite,64)
  f.upright(0,.883,0,.012,1.051,0x5e877e,64,1.052,Mat.Fountain)
  f.upright(0,.89,0,.41,.667,granite,48)
  f.upright(0,1.292,0,.065,.72,ivory,48,.686,Mat.Stone)
  for(let i=0;i<78;i++){
    const a=i*tau/78,d=Math.cos(a),e=Math.sin(a)
    const p=(r:number,h:number)=>f.at(d*r,h,e*r)
    b.rod(p(.678,1.287),p(.74,.889),.008,0x83afb5,4,.013,Mat.Fountain)
    const color=[0xcb6662,0xe2c9ad,0xe99691,0xa33e4c][i%4]
    const r=1.373+.091*Math.sin(i*27.58)
    oval(b,p(r,.493),.174,.163,.185,0x586329,Mat.Leaves,7,4,.41,i)
    for(let j=0;j<3;j++)oval(b,p(r+.071*(j-1),.622+.081*Math.sin(i*75+j)),.045,.043,.047,color,Mat.Plain,6,3,.25,i+j)
  }
  pieta(b,f)
  b.post(f.at(0,0),1.921)
}
