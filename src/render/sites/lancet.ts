import { Frame, Mat, tint } from '../batch.ts'

// The two halves are arcs of circles centred on the spring line. The radius is
// solved from the half-span and the rise so the moulding also meets at the apex.
type Fill='open'|'louvre'|'light'|'glass'|'bronze'
export const chalk=0xfffaef, sand=0xd6b99e, buff=0xbc8f67
export function lancet(f:Frame,x:number,t:number,r:number,spring:number,rise:number,
                       head:number,depth:number,sill:number,fill:Fill,trim=sand,lip=.08,wall=chalk){
  const b=f.b,front=t,back=t-depth,d=t-depth*.465
  const R=(rise*rise+r*r)/(2*r),alpha=Math.atan2(rise,R-r),n=r>1?13:7
  const width=(h:number)=>h<spring?r:Math.max(0,r-R+Math.sqrt(Math.max(0,R*R-(h-spring)**2)))
  const h=spring-sill,bright=fill==='light'
  const color=fill==='glass'?0x81b6c5:bright?0xffe6bd:fill==='bronze'?0x645445:0x323b3c
  const mat=bright||fill==='glass'?Mat.Stained:Mat.Plain
  for(const side of [1,-1]){
    const arc=(j:number,z:number,expand=0)=>{
      const u=alpha*j/n
      return f.at(x+side*(r-R+Math.cos(u)*R)*(1+expand/r),spring+(rise+expand)/rise*Math.sin(u)*R,z)
    }
    const cap=(j:number,z:number)=>f.at(x+side*(r-R+Math.cos(alpha*j/n)*R),head,z)
    const edge=x+r*side
    b.quad(f.at(edge,sill,front),f.at(edge,sill,back),f.at(edge,spring,back),f.at(edge,spring,front),
      tint(trim,.777),Mat.Plaster,depth,h)
    for(let j=0;j<n;j++){
      const a=arc(j,front),q=arc(j+1,front),c=arc(j+1,back),p=arc(j,back)
      b.quad(a,q,c,p,tint(trim,.85),Mat.Plaster,rise/n,depth)
      for(const y of [front,back]){
        b.quad(arc(j,y),cap(j,y),cap(j+1,y),arc(j+1,y),wall,Mat.Plaster,head-spring,r/n)
        const out=y+(y===front?.026:-.026)
        b.quad(arc(j,out),arc(j+1,out),arc(j+1,out,lip),arc(j,out,lip),trim,Mat.Plaster,rise/n,lip)
        b.rod(arc(j,out,lip),arc(j+1,out,lip),lip*.197,tint(trim,1.12),5)
      }
      if(fill!=='open'){
        b.triangle(f.at(x,spring,d),arc(j,d),arc(j+1,d),color,mat,[0,0,j/n,1,(j+1)/n,1])
        if(fill==='glass'||bright)b.rod(arc(j,d,.008),arc(j+1,d,.008),.025,0x574335,5)
      }
    }
    for(const z of [front+.021,back-.021])
      f.box(edge+side*lip*.5,sill+h*.5,z,lip,h,.052,trim,Mat.Plaster)
  }
  if(fill==='open')return
  f.panel(x,sill+h*.5,d,r*2,h,color,mat)
  f.box(x,sill-.049,d,r*2+lip*3,.102,depth+.279,tint(trim,.898),Mat.Stone)
  if(fill==='louvre'||fill==='bronze'){
    const step=fill==='louvre'?.179:.118
    for(let y=sill+.063;y<spring+rise-.056;y+=step){
      const w=width(y+.039),z=d+.051
      b.quad(f.at(x-w,y,z+.071),f.at(x+w,y,z+.071),f.at(x+w,y+step*.748,z),f.at(x-w,y+step*.748,z),
        fill==='bronze'?0x897056:0x56635f,Mat.Plain)
      f.box(x,y,z+.071,2*w,.023,.022,0xa4a296)
    }
    f.box(x,sill+(h+rise)*.489,d+.117,.063,(h+rise)*.978,.061,0x4d4a3c)
    return
  }
  // Leaded panes. Each tessera stops at the actual curved reveal.
  const metal=0x514237
  const paint=bright?[0xfae2bd,0xffd4a0,0xffeece]:[0x4287aa,0xa75235,0xe7b75b,0x4d929c]
  const rows=Math.max(2,Math.round(h/.472)),step=h/rows
  for(let i=0;i<rows;i++)for(const s of [1,-1]){
    const xx=x+r*s*.483,y=sill+step*(i+.5)
    const points=[[0,.497],[.446,0],[0,-.497],[-.446,0]].map(([u,v])=>f.at(xx+u*r,y+v*step,d-.009))
    const col=paint[(i+(s===1?0:2))%paint.length]
    b.quad(points[0],points[1],points[2],points[3],col,Mat.Stained)
    for(let j=0;j<4;j++)b.rod(points[j],points[(j+1)%4],.007,metal,4)
    if(s>0)f.box(x,y+step*.5,d,.012+2*r,.027,.072,metal)
  }
  f.box(x,sill+(h+rise)*.491,d,.037,(h+rise)*.982,.077,metal)
  for(let i=1;i<=2;i++){
    const y=spring+i*rise*.302
    f.box(x,y,d,2*width(y),.023,.05,metal)
  }
}
