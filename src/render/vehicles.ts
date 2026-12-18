import { Batch, Mat, Packed, tint, type V } from './batch.ts'
import { vehicleTypes, type CarMount, type VehicleType } from '../world/vehicle.ts'

const black=0x171d21,trim=0x303337,alloy=0xb0b6ba,mirror=0xbecbd1,glass=0x283946
const paint=Mat.AutoPaint,windows=Mat.AutoGlass
const bodies=new Map<string,Packed>(),wheels=new Map<number,Packed>()

/** Revolved tyre section. Each hub is mounted independently on its own contact.
 * The two outer rings leave a bead and a recessed wheel behind the spokes. */
function wheel(radius:number){
  const cached=wheels.get(radius)
  if(cached)return cached
  const b=new Batch(),n=16
  const p=(j:number,r:number,t:number):V=>[Math.sin(j*2*Math.PI/n)*r,-Math.cos(j*2*Math.PI/n)*r,t]
  const ring=(r:number,t:number,d:number,v:number,color:number,mat:number=Mat.Tire)=>{
    for(let i=0;i<=n;i++){
      const k=b.point(...p(i,r,t),color,mat,t,i/n)
      b.point(...p(i,d,v),color,mat,v,i/n)
      if(i)b.indices.push(k-2,k,k+1,k-2,k+1,k-1)
    }
  }
  ring(.184,-.081,radius-.029,-.093,0x25272a)
  ring(radius-.029,-.093,radius,-.072,0x212427)
  ring(radius,-.072,radius,.072,0x27292b)
  ring(radius,.072,radius-.026,.094,0x1b1d20)
  ring(radius-.026,.094,.191,.091,0x272a2d)
  ring(.191,.091,.168,.096,0xb4b6b8,Mat.Aluminium)
  ring(.168,.096,.157,.076,0x535c62,Mat.Aluminium)
  for(let i=0;i<n;i++){
    b.triangle([0,0,.076],p(i,.16,.076),p(i+1,.16,.076),0x343a3c)
    b.triangle([0,0,-.081],p(i+1,.184,-.081),p(i,.184,-.081),0x181919)
    if(i%2)continue
    b.quad(p(i-.638,.052,.106),p(i-.263,.167,.095),p(i+.251,.167,.095),p(i+.636,.052,.106),alloy,Mat.Aluminium)
    b.quad(p(i+.636,.052,.106),p(i+.251,.167,.095),p(i+.25,.159,.081),p(i+.61,.052,.081),0x626a6f)
    b.triangle([0,0,.113],p(i-1,.059,.108),p(i+1,.059,.108),0x9b9fa1,Mat.Aluminium)
  }
  const model=new Packed(b)
  wheels.set(radius,model)
  return model
}

/** Form the lower skins around the wheel wells. Longitudinal sections follow
 * the arches up and back down. A strip of dark inner metal closes each opening. */
function body(type:VehicleType,c:number){
  const key=type+'/'+c
  const hit=bodies.get(key)
  if(hit)return hit
  const b=new Batch()
  const {length,width,height,rear,front,radius}=vehicleTypes[type]
  const hatch=type==='hatch',estate=type==='wagon',sedan=type==='sedan'
  const l=length*.5,w=width*.5
  const ledge=(s:number)=>.862-.026*s+(estate?.063:0)-.095*Math.max(0,s-l+.685)
  const end=(s:number)=>Math.max(0,Math.abs(s)-l+.289)/.289
  const half=(s:number)=>w-.136*end(s)**2
  const points=[-l,-l+.074,-l+.186,-l+.289,l-.289,l-.186,l-.074,l]
  const arch=radius+.069
  for(const s of [rear,front]){
    for(let i=0;i<=10;i++)points.push(s+arch*Math.cos(i*Math.PI/10))
    points.push(s-arch-.019,s+arch+.019)
  }
  points.push(-.37,.479)
  points.sort((a,d)=>a-d)
  for(const k of [-1,1]){
    let last:number[]|undefined
    for(const s of points){
      const gap=Math.min(Math.abs(s-rear),Math.abs(s-front))
      const opening=gap<arch+.0001
      const y=opening?radius+Math.sqrt(Math.max(0,arch*arch-gap*gap)):.189+.046*end(s)
      const h=ledge(s),t=half(s)
      const p:V[]=[[s,y,.543*k],[s,y,(t-.028)*k],[s,y+.026,(t-.003)*k],
        [s,y+.054,(t+(opening?.008:-.001))*k],
        [s,.742*h+.258*y,t*k],[s,h-.071,t*k],[s,h,(t-.035)*k]]
      const row=p.map(([x,y,z],j)=>b.point(x,y,z,j===0?black:j<3&&opening&&estate?trim:j===1?tint(c,.683):c,paint))
      if(last)for(let j=1;j<row.length;j++){
        const ids=[last[j-1],row[j-1],row[j],last[j]]
        if(k<0)ids.reverse()
        b.indices.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3])
      }
      if(Math.abs(s)===l&&k===1)for(let j=2;j<p.length;j++){
        const a=p[j-1],d=p[j]
        b.quad(a,[s,a[1],-a[2]],[s,d[1],-d[2]],d,c,paint)
      }
      last=row
    }
    b.quad([.099-l,.188,.534*k],[l-.099,.188,.534*k],[l-.099,.727,.534*k],[.099-l,.727,.534*k],black)
    b.box(-.018,.213,(w-.013)*k,front-rear-2*arch-.065,.079,.029,estate?black:tint(c,.748))
  }
  b.quad([-l,.181,-.538],[-l,.181,.538],[l,.181,.538],[l,.181,-.538],black)
  // Roof crown, windscreen rake and hatch angle vary independently.
  const rearGlass=sedan?-1.644:-l+.137,pillar=sedan?-.824:hatch?-1.292:-1.473
  const cowl=hatch?.927:1.044,roof=hatch?.176:.279
  type Section={s:number;h:number;t:number;crown:number;pane:boolean}
  const row=(s:number,h:number,t:number,crown:number,pane=false):Section=>({s,h,t,crown,pane})
  const seam=(s:number)=>row(s,ledge(s),half(s)-.035,.04)
  const sections=[
    seam(-l),seam(-l+.074),...(sedan?[seam(-l+.186),seam(-l+.289)]:[]),
    seam(rearGlass),row(rearGlass+.048,ledge(rearGlass)+.088,w-.069,.061),
    row(pillar-.05,height-.147,w-.182,.078,true),row(pillar,height-.093,w-.181,.061),
    row(-.463,height-.051,w-.156,.051),row(.037,height-.059,w-.166,.049),
    row(roof,height-.104,w-.185,.069),
    row(roof+.057,height-.142,w-.172,.075),row(cowl-.061,ledge(cowl)+.053,w-.08,.086,true),
    seam(cowl),seam(front),seam(l-.385),seam(l-.289),seam(l-.186),seam(l-.074),seam(l)
  ]
  const at=(r:Section,t:number,extra=0):V=>[r.s,r.h+(1-t*t)*r.crown,r.t*t+extra]
  const strips=[-1,-.918,-.647,0,.647,.918,1]
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],d=sections[i]
    for(let j=1;j<strips.length;j++){
      const v=strips[j-1],t=strips[j]
      const isGlass=d.pane&&j>1&&j<strips.length-1
      b.quad(at(a,v),at(a,t),at(d,t),at(d,v),isGlass?glass:c,isGlass?windows:paint)
    }
    if(a.s<rearGlass||d.s>cowl)continue
    for(const k of [-1,1]){
      const base=(r:Section):V=>[r.s,ledge(r.s),k*(half(r.s)-.035)]
      const A=base(a),D=base(d),H=at(a,k),J=at(d,k)
      const mix=(a:V,d:V,k:number)=>a.map((v,i)=>v+k*(d[i]-v)) as V
      const panel=(a:V,d:V,g:V,q:V,color:number,mat:number)=>{
        if(k===1)b.quad(a,d,g,q,color,mat)
        else b.quad(q,g,d,a,color,mat)
      }
      if(a.s===rearGlass||d.s===cowl){
        if(a.s===rearGlass)b.triangle(A,D,J,c,paint)
        else b.triangle(A,D,H,c,paint)
        continue
      }
      const p=mix(A,H,.069),q=mix(D,J,.069),r=mix(D,J,.904),v=mix(A,H,.904)
      panel(A,D,q,p,c,paint)
      panel(p,q,r,v,glass,windows)
      panel(v,r,J,H,c,paint)
      const offset=(p:V):V=>[p[0],p[1],p[2]+.004*k]
      b.rod(offset(p),offset(q),.009,black,4)
      if(d.pane){
        const ends=(j:number)=>mix(mix(A,D,j),mix(H,J,j),.89)
        if(a.s<0)b.triangle(A,mix(A,D,.43),ends(.63),c,paint)
        b.rod(offset(H),offset(J),a.s<0?.043:.031,c,6,undefined,paint,true)
      }
    }
  }
  for(const k of [-1,1]){
    const post=(s:number,shift:number,top:number,thick:number,col:number)=>{
      const t=(w-.023)*k,h=ledge(s)+.009
      const a:V=[s,h,t],d:V=[s+thick,h,t]
      const e:V=[s+shift,top,(w-.149)*k],u:V=[s+shift+thick,top,(w-.149)*k]
      b.quad(a,d,u,e,col)
    }
    post(-.297,-.044,height-.066,.116,black)
    if(estate)post(-1.248,.019,height-.111,.063,black)
    // Lower door seams, integrated handles and a shell mirror on a short arm.
    for(const s of [-.233,.704]){
      const bottom=s>0?.203:height*.143
      b.rod([s,bottom,k*w],[s,ledge(s)-.066,k*w],.006,tint(c,.344),4)
      b.box(s-.113,ledge(s)-.098,(w+.011)*k,.149,.029,.035,tint(c,.729),Mat.Enamel)
    }
    b.rod([.691,ledge(.691),.774*k],[.602,.977,.918*k],.026,black,6)
    b.box(.61,.991,.929*k,.123,.098,.181,tint(c,.887),paint)
    b.box(.543,.988,.932*k,.011,.072,.149,mirror,windows)
    if(estate){
      b.rod([-1.421,height-.013,k*.538],[.19,height-.041,k*.538],.022,alloy,5)
      for(const s of [-1.331,-.611,.112])b.box(s,height-.065,k*.538,.096,.086,.054,trim)
    }
  }
  for(const k of [-1,1]){
    const s=k*l,h=ledge(s),a=half(s)-.035,tintPanel=k===1?0xd2dce0:0xac1e20
    const p=(t:number,y:number,extra=0):V=>[s+k*extra,y,t]
    const face=(t:number,y:number,width:number,height:number,color:number,extra=.004,mat:number=0)=>{
      b.quad(p(t-width/2,y-height/2,extra),p(t-width/2,y+height/2,extra),
        p(t+width/2,y+height/2,extra),p(t+width/2,y-height/2,extra),color,mat)
    }
    for(const t of [-1,1]){
      b.quad(p(0,h+.04),p(.647*a*t,h+.0233),p(t*a,h),p(0,h),c,paint)
    }
    b.box(s,.264,0,.052,.093,a*1.94,trim)
    if(k>0){
      face(0,.398,.907,.196,black)
      b.quad(p(-.316,.53,.008),p(-.419,h-.018,.008),p(.419,h-.018,.008),p(.316,.53,.008),black)
      for(let j=0;j<4;j++)face(0,.552+.043*j,.642+.041*j,.013,0x576167,.014)
      face(0,h-.022,.751,.024,alloy,.016,Mat.Aluminium)
    }else{
      face(0,.62,.507,.188,tint(c,.421))
      face(0,h-.116,.74,.032,alloy,.013,Mat.Aluminium)
      b.rod([s-.042,.207,.413],[s+.14,.207,.413],.041,0x42484b,8,.046,Mat.Aluminium,true)
    }
    const y=k>0?.426:.608
    face(0,y,.411,.133,0xe4e6df,.019)
    face(0,y+.051,.411,.023,0x335695,.021)
    for(const j of [-1,1]){
      const top=h-.049,base=top-.119
      const t0=(k===1?.397:.365)*j,t1=(a+.031)*j
      b.quad(p(t0,top,.011),p(t1,top,.011),p(t1,base,.011),p(t0,base+.027,.011),tintPanel,Mat.Enamel)
      const lens=(u:number,q:number):V=>{
        const x=s-k*u
        const y=ledge(x)-.054-q*(.127-.293*u)
        return [x+(u===0?.011*k:0),y,(half(x)+.007)*j]
      }
      const steps=[0,.074,.186,.289]
      for(let i=1;i<steps.length;i++){
        const a=steps[i-1],d=steps[i]
        b.quad(lens(a,0),lens(d,0),lens(d,1),lens(a,1),tintPanel,Mat.Enamel)
      }
      face(j*.513,top-.048,.199,.038,k===1?0xf3f3e7:0xe85139,.014)
      face(j*.602,top-.089,.065,.032,k===1?0xe4a25c:0xf4c098,.016)
      face(j*.549,.346,.124,.042,k===1?0x40474a:0xba3128,.008)
    }
  }
  // Round the two bumper corners after attaching the lamps and trim.
  for(let i=0;i<b.positions.length;i+=3){
    const x=b.positions[i],z=b.positions[i+2]
    const a=Math.max(0,Math.abs(z)-.369)
    const end=Math.max(0,Math.min(1,(Math.abs(x)-l+.442)/.442))
    b.positions[i]-=Math.sign(x)*.47*a*a*end*end
  }
  const model=new Packed(b)
  bodies.set(key,model)
  return model
}

/** Local meshes are shared by every vehicle of a given finish. glTF instances
 * keep these transforms. The real-time map batches them into street cells. */
export function carParts(c:CarMount,color:number){
  const shell=body(c.type,color),tire=wheel(vehicleTypes[c.type].radius)
  return [{model:shell,at:c.origin,bank:1},...c.wheels.map(q=>({model:tire,at:q.hub,bank:q.bank}))]
}

export function drawCar(b:Batch,c:CarMount,color:number){
  const a=c.forward,d=c.up,e=c.right
  for(const {model,at,bank} of carParts(c,color)){
    const idx=b.count,p=model.positions,r=model.surface
    for(let i=0;i<model.count;i++){
      const s=p[3*i]*bank,h=p[3*i+1],t=p[3*i+2]*bank
      b.positions.push(at[0]+a[0]*s+d[0]*h+e[0]*t,at[1]+a[1]*s+d[1]*h+e[1]*t,at[2]+a[2]*s+d[2]*h+e[2]*t)
      b.surface.push(r[4*i],r[4*i+1],r[4*i+2],r[4*i+3])
      b.uv.push(model.uv[2*i],model.uv[2*i+1])
    }
    for(const i of model.indices)b.indices.push(idx+i)
  }
}
