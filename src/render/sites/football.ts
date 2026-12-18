import { Frame, Mat, tint, type V } from '../batch.ts'
import { mix } from '../../world/geo.ts'
import { type Site, tau } from './site.ts'

type Projection=(s:number,t:number,height?:number)=>V
export const turf=(s:number,t:number)=>36.68-.009*s+.003*t
export const synthetic=(s:number)=>35.56-.002*(s-52.04)
export const sand=(s:number)=>36.29-.021*(s-36)
const white=0xeeeae0

/** Each surface has a constant grade. Keep the walking faces planar even
 * where the colour varies across worn areas of the pitch. */
function field(b:Site,p:Projection,left:number,right:number,back:number,front:number,
               columns:number,rows:number,mat:number,colour:(s:number,t:number,j:number)=>number){
  const width=right-left,length=front-back
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const s=left+width*i/columns,t=back+length*j/rows
    const id=b.point(...p(s,t),colour(s,t,j),mat,s,t)
    if(i&&j)b.indices.push(id-columns-2,id-columns-1,id,id-columns-2,id,id-1)
  }
  const a=p(left,back),d=p(right,back),c=p(right,front),e=p(left,front)
  b.access.triangle(a,d,c);b.access.triangle(a,c,e)
  const lower=([x,y,z]:V):V=>[x,y-1.47,z]
  for(const [u,v] of [[a,d],[d,c],[c,e],[e,a]]){
    b.quad(u,v,lower(v),lower(u),0x9c927e,Mat.Plaster,Math.hypot(u[0]-v[0],u[2]-v[2]),1.47)
  }
}

function natural(s:number,t:number){
  const bare=Math.exp(-((s*.146)**2+((Math.abs(t)-48)*.167)**2))
  const centre=Math.exp(-((s*.09)**2+(t*.061)**2))
  const patch=.5+.15*Math.sin(.33*s+.16*t)+.11*Math.cos(.55*t-.47*s)+.21*Math.sin(.17*s-.22*t)
  const wear=Math.min(1,patch*.57+centre*.32+.74*bare)
  return ((81+91*wear)<<16)|((116+22*wear)<<8)|(61+28*wear)
}

/** The projection used to lay the lines out also positions both goal frames,
 * their feet, the folded nylon and the collision barriers behind the posts. */
export function goal(b:Site,p:Projection,end:number,width:number,height:number,depth:number){
  const side=Math.sign(end),r=width>5?.059:.045,x=width*.5+r,z=depth*.531
  const at=(u:number,y:number,t=0)=>p(u,end+t*side,y)
  const pipe=(a:V,d:V,rad:number)=>b.rod(a,d,rad,white,8,rad,Mat.Plain,true)
  const net=(a:V,d:V,c:V,e:V,w:number,h:number)=>b.quad(a,d,c,e,0xe1dfcf,Mat.Net,w*.393,h*.393)
  for(const s of [-x,x]){
    pipe(at(s,0),at(s,height+r),r)
    pipe(at(s,height),at(s,height-.081,z),r*.42)
    pipe(at(s,height-.081,z),at(s,height-.76),r*.385)
    pipe(at(s,.034),at(s,.034,depth),r*.525)
    b.post(at(s,0),r)
    b.access.fence(at(s,0),at(s,0,depth),.025)
    net(at(s,0),at(s,0,depth),at(s,height-.081,z),at(s,height),depth,height)
  }
  pipe(at(-x,height+r),at(x,height+r),r)
  pipe(at(-x,.034,depth),at(x,.034,depth),r*.522)
  b.access.fence(at(-x,0,depth),at(x,0,depth),.023)
  const top=(u:number)=>at(u,height-.081-.13*(1-(u/x)**2),z)
  const middle=(u:number)=>at(u,height*.44,depth*.88+.101*(1-(u/x)**2))
  for(let i=0;i<8;i++){
    const a=x*(i/4-1),d=a+x/4
    net(at(a,height),at(d,height),top(d),top(a),d-a,z)
    net(top(a),top(d),middle(d),middle(a),d-a,height*.56)
    net(middle(a),middle(d),at(d,.021,depth),at(a,.021,depth),d-a,height*.44)
    b.rod(top(a),top(d),.009,white,4)
  }
}

export function chalk(b:Site,p:Projection,w:number,l:number,small=false){
  const half=small?.043:.06,at=(x:number,z:number)=>p(x,z,.019)
  const line=(s:number,t:number,x:number,z:number)=>{
    const length=Math.hypot(x-s,z-t),a=(z-t)*half/length,d=(s-x)*half/length
    b.quad(at(s+a,t+d),at(x+a,z+d),at(x-a,z-d),at(s-a,t-d),white,Mat.Stripe,length,half*2)
  }
  const arc=(s:number,t:number,r:number,a=0,d=tau)=>{
    const n=Math.max(10,Math.ceil(Math.abs(d-a)*Math.sqrt(r)*5.8))
    const pt=(i:number,v:number)=>at(s+v*Math.cos(mix(a,d,i/n)),t+v*Math.sin(mix(a,d,i/n)))
    for(let i=0;i<n;i++)b.quad(pt(i,r-half),pt(i,r+half),pt(i+1,r+half),pt(i+1,r-half),
      white,Mat.Stripe,2*half,r*Math.abs(d-a)/n)
  }
  const spot=(t:number)=>{
    for(let i=0;i<10;i++)b.triangle(at(0,t),at(.118*Math.cos(i*tau/10),t+.118*Math.sin(i*tau/10)),
      at(.118*Math.cos((i+1)*tau/10),t+.118*Math.sin((i+1)*tau/10)),white,Mat.Stripe)
  }
  line(-w,0,w,0);arc(0,0,small?3:9.15);spot(0)
  for(const k of [-1,1]){
    const t=k*l
    line(-w,t,w,t);line(k*w,-l,k*w,l)
    const box=(r:number,h:number)=>{
      const u=t-k*h
      line(-r,t,-r,u);line(-r,u,r,u);line(r,u,r,t)
    }
    box(small?6.5:20.16,small?5:16.5)
    const mark=t-k*(small?6:11)
    spot(mark)
    if(!small){
      box(9.16,5.5)
      const theta=Math.acos(5.5/9.15)
      arc(0,mark,9.15,-k*tau/4-theta,-k*tau/4+theta)
    }
    for(const j of [-1,1]){
      const a=Math.atan2(-k,-j)
      arc(j*w,t,small?.43:1,a-tau/8,a+tau/8)
      if(small)continue
      const x=j*(w+.105),z=t+k*.105
      b.rod(p(x,z),p(x,z,1.56),.024,white)
      b.triangle(p(x,z,1.55),p(x,z,1.216),p(x+.397,z+.178,1.314),0xf4ae33,Mat.Canvas)
      b.post(p(x,z),.024)
    }
    goal(b,p,t,small?4:7.32,small?2:2.44,small?1.16:1.94)
  }
}

export function pitches(b:Site,f:Frame){
  const grass:Projection=(s,t,h=0)=>f.at(s,turf(s,t)+h,t)
  field(b,grass,-35.4,32.4,-52.9,54,31,49,Mat.Grass,natural)
  // Bilinear fit to the four chalk corners of the municipal orthophoto.
  const main:Projection=(s,t,h)=>{
    const u=s/62.1+.5,v=t/99.38+.5
    return grass(mix(mix(-31.104,30.361,u),mix(-32.995,29.644,u),v),
      mix(mix(-50.28,-49.483,u),mix(49.811,49.186,u),v),h)
  }
  chalk(b,main,31.05,49.69)
  const side:Projection=(s,t,h=0)=>f.at(s,synthetic(s)+h,t)
  field(b,side,40.88,63.2,-53.5,-10.13,1,24,Mat.Grass,(_s,_t,j)=>tint(0x487b4e,j%4<2?.914:1.044))
  chalk(b,(s,t,h)=>side(52.04+s,t-31.815,h),10.16,20,true)
  const beach:Projection=(s,t,h=0)=>f.at(s,sand(s)+h,t)
  field(b,beach,35.92,62.92,15,50.5,12,17,Mat.Earth,(s,t)=>tint(0xe3c493,.965+.043*Math.cos(t*.81+s*.39)))
  for(const k of [-1,1])goal(b,(s,t,h)=>beach(49.42+s,32.75+t,h),16*k,3.2,2,1.12)
}

/** White retaining walls and tensioned wire follow the actual grade of each
 * terrace. The upper cord, uprights and rebars survive the mesh cutout at range. */
export function screen(b:Site,a:V,d:V,high:number,wall:number,spacing=3.1){
  const lime=0xe1ded0,steel=0x504e49
  const length=Math.hypot(a[0]-d[0],a[2]-d[2])
  const n=Math.ceil(length/spacing)
  const at=(u:number,y:number):V=>[mix(a[0],d[0],u),mix(a[1],d[1],u)+y,mix(a[2],d[2],u)]
  b.access.fence(a,d,.072)
  const nx=.072*(d[2]-a[2])/length,nz=.072*(a[0]-d[0])/length
  const edge=(u:number,y:number,k:number):V=>{
    const [x,h,z]=at(u,y)
    return [x+nx*k,h,z+nz*k]
  }
  for(const k of [-1,1]){
    b.quad(edge(0,-1.49,k),edge(1,-1.49,k),edge(1,wall,k),edge(0,wall,k),
      lime,Mat.Plaster,length,wall+1.49)
    b.quad(edge((k+1)/2,-1.49,1),edge((k+1)/2,-1.49,-1),edge((k+1)/2,wall,-1),
      edge((k+1)/2,wall,1),lime,Mat.Plaster,.144,wall+1.49)
  }
  b.quad(edge(0,wall,-1),edge(1,wall,-1),edge(1,wall,1),edge(0,wall,1),0xb6b2a7,Mat.Slab,length,.144)
  if(high<=wall)return
  for(let i=0;i<=n;i++)b.rod(at(i/n,wall),at(i/n,high+.05),.038,steel,5)
  b.quad(at(0,wall),at(1,wall),at(1,high),at(0,high),steel,Mat.Net,length,high-wall)
  b.rod(at(0,high),at(1,high),.026,steel,5)
  if(high-wall>3)b.rod(at(0,(wall+high)*.5),at(1,(wall+high)*.5),.013,steel,4)
}
