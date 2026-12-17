import { Frame, Mat, tint } from '../batch.ts'
import { tau } from './site.ts'

type Profile=[number,number,number,number]

/** Loft successive cross sections perpendicular to the neck or torso.
 * Vertical and transverse radii are separate, so the folded wing tapers to a blade. */
function feather(f:Frame,points:Profile[],t:number,c:number,n=10){
  const b=f.b
  let last:number[]=[]
  for(let i=0;i<points.length;i++){
    const [s,y,rs,rt]=points[i],before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)]
    const dx=after[0]-before[0],dy=after[1]-before[1],d=Math.hypot(dx,dy)
    const row:number[]=[]
    for(let j=0;j<n;j++){
      const a=tau*j/n,r=rs*Math.cos(a)
      row.push(b.point(...f.at(s-dy*r/d,y+dx*r/d,t+rt*Math.sin(a)),tint(c,1-.074*Math.sin(a)**2),Mat.Plain))
    }
    if(i)for(let j=0;j<n;j++){
      const k=(j+1)%n
      b.indices.push(last[j],row[j],row[k],last[j],row[k],last[k])
    }
    last=row
  }
}

export function egret(f:Frame,pose=0){
  const b=f.b,legs=0x353536,white=0xfffdfa
  for(const k of [-1,1]){
    const x=k*(pose===1?.081:.031),t=.031*k,ankle=f.at(-.038,.196,t)
    b.rod(f.at(.031,.418,t),ankle,.01,legs,7,.007)
    b.rod(ankle,f.at(x,-.008,t),.008,legs,7,.006)
    for(const [s,v] of [[.083,.037],[.094,0],[.068,-.041],[-.042,0]])
      b.rod(f.at(x,-.007,t),f.at(x+s,-.012,t+v),.0046,legs,5,.0016)
  }
  feather(f,[[-.271,.325,.002,.001],[-.179,.353,.042,.058],[-.087,.37,.078,.083],
    [.014,.396,.087,.082],[.087,.417,.079,.064],[.133,.467,.057,.047],[.145,.51,.036,.032]],0,white,13)
  for(const k of [-1,1]){
    feather(f,[[-.265,.356,.002,.001],[-.181,.371,.039,.013],[-.076,.408,.055,.031],
      [.024,.424,.058,.035],[.092,.421,.031,.013],[.111,.423,.002,.001]],k*.054,0xf6f8f8)
    for(let j=0;j<6;j++)b.rod(f.at(-.079,.453-j*.015,k*(.061+j*.004)),f.at(-.264-.011*j,.399-.014*j,k*.048),.012,
      j%2?0xf8f9fa:0xf3efdc,5,.002)
  }
  const h=pose===0?.795:pose===1?.852:.663,s=pose===2?.185:.129
  const neck:Profile[]=[[.124,.437,.061,.056],[.143,.474,.048,.045],[.144,.495,.044,.04]]
  for(let j=1;j<=22;j++){
    const u=j/22,l=(1-u)
    const x=.144*l*l*l+.148*3*l*l*u+(pose===1?.036:-.062)*3*l*u*u+s*u**3
    const y=.495+(h-.495)*(u+.075*Math.sin(Math.PI*(u-.5)*1.99))
    neck.push([x,y,.039-.019*u,.036-.017*u])
  }
  feather(f,neck,0,white,10)
  feather(f,[[s-.05,h-.007,.006,.007],[s-.025,h+.002,.03,.026],[s+.007,h,.037,.031],
    [s+.043,h-.006,.023,.021],[s+.064,h-.008,.011,.017]],0,white)
  const tip=f.at(s+.197,h-.032-(pose===2?.032:0))
  b.rod(f.at(s+.048,h-.011),tip,.014,0xe0a127,8,.001)
  b.rod(f.at(s+.049,h-.022),tip,.005,0xc77a1e,7,.001)
  for(const k of [-1,1]){
    b.rod(f.at(s+.019,h+.001,k*.021),f.at(s+.019,h+.001,k*.032),.0077,0xe3af31,9,.0073,Mat.Plain,true)
    b.rod(f.at(s+.021,h+.001,k*.032),f.at(s+.021,h+.001,k*.034),.0049,0x181a1c,8,.0044,Mat.Plain,true)
  }
}
