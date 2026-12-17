import { Frame, Mat, tint } from '../batch.ts'
import { oval } from './garden.ts'
import { type Site, atGround, tau } from './site.ts'
import { relative } from './details.ts'
import { cover } from './plaza.ts'
import { arc, type Pair } from './masonry.ts'

const red=0xe0292b,yellow=0xffbb16,blue=0x194997,dark=0x202429,white=0xe5ebee,wood=0xe3b876
function mosaic(b:Site,f:Frame){
  const block= .426
  f.upright(0,-.1,0,1.802,.067,white,10)
  const palette=[[0x1e66b9,0x2157a8,0x3ca561,red],[yellow,0xef5d2e,white,0x42ad62],[0x19b9cf,red,blue,0x2fba6d]]
  for(let j=0;j<3;j++){
    const r=relative(f,0,.423+block*j,0,[.062,-.182,.018][j])
    r.box(0,0,0,block*3.01,block*1.018,block*3.01,dark)
    for(let k=0;k<4;k++){
      const side=relative(r,0,0,0,k)
      for(const v of [-block,0,block])side.box(v,0,block*1.517,block-.033,block-.035,.041,palette[j][k])
    }
    if(j===2)for(const v of [-block,0,block])for(const t of [-block,0,block])
      r.box(v,.221,t,block-.03,.021,block-.03,0xff9220)
  }
  b.post(f.at(0,0),.786)
}

/** Hollow passenger bay and two actual helical springs. */
function rocket(b:Site,f:Frame){
  for(const s of [-.796,.796]){
    const at=(i:number)=>f.at(s+.137*Math.cos(i*tau/13),.47*i/86-.029,.137*Math.sin(i*tau/13))
    for(let i=0;i<86;i++)b.rod(at(i),at(i+1),.014,red,5)
  }
  const tip=f.at(-1.774,.879)
  b.rod(f.at(-1.015,.879),tip,.489,red,21,.082,Mat.Plain,true)
  oval(b,tip,.073,.083,.074,red)
  b.rod(f.at(.99,.882),f.at(1.569,.882),.502,red,20,.291,Mat.Plain,true)
  b.rod(f.at(1.524,.882),f.at(1.601,.882),.263,dark,18,.254,Mat.Plain,true)
  f.box(0,.57,0,2.09,.256,.791,red)
  for(let i=0;i<22;i++){
    const point=(s:number,k:number,r:number)=>{
      const a=(-.743+k/22*4.63)
      return f.at(s,.872-r*Math.sin(a),r*Math.cos(a))
    }
    for(const radius of [.502,.396])b.quad(point(-1,i,radius),point(1,i,radius),point(1,i+1,radius),
      point(-1,i+1,radius),radius>.4?red:0xb12621)
  }
  for(const side of [-1,1]){
    const z=side*.381
    b.rod(f.at(-1,1.206,z),f.at(1,1.206,z),.058,red,9)
    f.box(side*.879,.742,0,.338,.113,.712,0xb42922)
    oval(b,f.at(1.325,.793,side*.51),.256,.078,.324,yellow,0,11,6)
    f.box(.965*side,1.013,0,.126,.528,.76,red)
  }
  oval(b,f.at(1.311,1.304),.302,.209,.092,yellow,0,15,6)
  b.access.fence(f.at(-1.212,0),f.at(1.34,0),.456)
}

function climbing(b:Site,f:Frame){
  const panel=[[-1.958,0],[-.3,1.426],[.55,1.426],[2.217,0]]
  for(let i=0;i<3;i++){
    const [s,y]=panel[i],[u,v]=panel[i+1]
    const a=f.at(s,y,-1.252),d=f.at(u,v,-1.252),p=f.at(u,v,1.252),q=f.at(s,y,1.252)
    b.deck(a,d,p,q,wood,Mat.Wood)
    for(const k of [1,-1,0]){
      b.rod(f.at(s,y,1.254*k),f.at(u,v,1.254*k),.047,white,6)
      if(k!==0)b.access.fence(f.at(s,0,1.254*k),f.at(u,0,1.254*k),.04)
    }
    if(i===1)continue
    for(let k=1;k<=4;k++)for(let j=1;j<=4;j++){
      const t=k*.211+(j%2)*.057
      const base=f.at(s+(u-s)*t,y+(v-y)*t+.023,.192+.244*j)
      oval(b,base,.075,.063,.084,[red,yellow,blue,0x6c973e,0x932274][(3*k+j+i)%5],0,7,4,.3,j)
    }
  }
  for(const s of [-.3,.55])for(const v of [-1,1]){
    f.upright(s,-.391,v*1.242,2.72,.049,white)
    b.rod(f.at(s,2.232,v*1.242),f.at(s,2.232,0),.033,white)
  }
  f.box(.1,1.102,0,.635,.149,2.33,white)
}
function swing(b:Site,f:Frame){
  for(const side of [-1,1]){
    for(const t of [-1,1]){
      const foot=f.at(side*1.487,-.153,t*1.235)
      b.rod(foot,f.at(side*1.438,2.627),.054,white,8)
      b.post(foot,.069)
    }
    b.rod(f.at(side*1.48,1.027,-.681),f.at(side*1.48,1.027,.681),.043,white)
  }
  b.rod(f.at(-1.575,2.629),f.at(1.575,2.629),.062,white,8)
  for(const d of [-1,1]){
    b.rod(f.at(d*.294,2.591),f.at(d*.44,.502),.022,0x605d5b,6)
    b.rod(f.at(d*.353,1.606),f.at(d*.412,.489,.463),.033,yellow)
    b.rod(f.at(d*.353,1.606),f.at(d*.412,.489,-.463),.033,yellow)
  }
  f.upright(0,.42,0,.086,.662,yellow,22)
  f.upright(0,.503,0,.009,.579,0x667776,22)
  b.post(f.at(0,0),.64)
}

export function playground(b:Site,f:Frame){
  const init=(s:number,t:number)=>atGround(f,b.w,s,t,.139)
  const color=(pts:Pair[],h:number,c:number)=>{
    cover(b,pts.flatMap(([s,t])=>{const [x,,z]=f.at(s,0,t);return [x,z]}),h,c,Mat.Plaster)
  }
  // Curved fields of different coloured rubber over the sloping ground.
  color([[-11.5,-8.64],[11.5,-8.64],[11.5,8.63],[-11.5,8.63]],.098,0x488595)
  color([[-11.501,-8.639],[-11.501,8.636],[-6,8.636],...arc(-6,.01,3.8,8.623,Math.PI*.5,-Math.PI*.5,28)],.108,0x4b8874)
  for(let j=0;j<36;j++){
    const point=(i:number,k:number):Pair=>{
      const s=23*i/36-11.5
      return [s,k*1.519-.115*s+2*Math.sin(s*.336-.5)]
    }
    color([point(j,-1),point(j,1),point(j+1,1),point(j+1,-1)],.119,0xc96f40)
  }
  for(const [s,z,r,c] of [[-6.832,4.33,2.586,0xdab844],[7.876,-5.119,3.033,0xa65247],[-8,-4.72,3.271,0x387f6d]]){
    color(arc(s,z,r,r,0,tau*39/40,39),.128,c)
  }
  mosaic(b,init(3.381,3.868))
  rocket(b,init(-1.432,-1.41))
  swing(b,init(-7.99,-4.996))
  climbing(b,init(7.78,-4.539))
  const platform=init(-6.832,4.33)
  platform.upright(0,-.219,0,.623,.951,0xb54738,32,.476)
  platform.upright(0,.401,0,.009,.336,0x51403e,21)
  b.post(platform.at(0,0),.83)
  const disc=init(8.344,4.542)
  disc.upright(0,-.101,0,.202,.904,wood,32)
  for(const z of [-.632,.632]){
    disc.upright(0,.071,z,.762,.037,red,8)
    b.post(disc.at(0,0,z),.052)
  }
  b.rod(disc.at(0,.819,-.657),disc.at(0,.819,.657),.036,red,9)
  b.wall(relative(disc,0,0,0,1),0,0,1.263,.073)
  for(let i=0;i<5;i++){
    const g=init(-3.412+.93*i,3.463+.3*Math.sin(4*i))
    g.upright(0,-.066,0,.192,.274,0x74404a,14,.144)
    oval(b,g.at(0,.129),.143,.045,.146,0x894856,0,8,4)
  }
  for(const [s,t] of [[5.131,5.79],[-3.785,1.36],[-9,-2.37],[7.338,-2.15]]){
    const p=init(s,t)
    p.upright(0,-.1,0,1.447,.027,0x303331)
    p.box(0,1.133,0,.414,.591,.025,0x336847)
    p.panel(0,1.109,.015,.377,.472,0xf1ba44)
    for(let i=0;i<6;i++)p.panel(.017,1.26-i*.042,.017,.302-i%3*.029,.013,tint(0x81553a,.88+.042*i))
    b.post(p.at(0,0),.053)
  }
}
