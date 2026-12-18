import { Frame, Mat, tint } from '../batch.ts'
import { arch, cross, relative } from './details.ts'
import { Site, tau } from './site.ts'

export const ochre=0xf2c780,ivory=0xfff2d6,green=0x225849,cream=0xffe6bb
const jade=0x28744f, iron=0x293c37

/** Round-headed lights with the frame set back in the masonry. Leave the
 * opening unfilled for the three arches under the bell tower. */
export function roundBay(f:Frame,w:number,base:number,r:number,spring:number,top:number,depth:number,
                         kind:'window'|'bell'|'passage'|'portal',wall=ochre){
  const open=kind==='passage'||kind==='portal',trim=kind==='portal'?ivory:wall
  const count=kind==='portal'?20:12
  arch(f,0,spring,0,r,r,top,depth,wall,trim,kind==='portal'?.225:.036,count)
  for(const k of [-1,1]){
    f.box(k*(w*.5+r)/2,(base+top)*.5,-depth*.5,w*.5-r,top-base,depth,wall,Mat.Plaster)
    if(kind==='portal'){
      f.box(k*(r+.12),spring*.5,.022,.24,spring,.115,ivory,Mat.Stone)
      f.box(k*(r+.145),.203,.021,.303,.418,.197,0xd7c7af,Mat.Stone)
    }
  }
  if(open)return
  const z=-depth*.56,h=spring-base,c=kind==='bell'?green:0x579288
  const pane=(a:number)=>f.at(r*Math.cos(a),spring+r*Math.sin(a),z)
  f.panel(0,(base+spring)*.5,z,2*r,h,c,Mat.Stained)
  for(let j=0;j<count;j++){
    f.b.triangle(f.at(0,spring,z),pane(Math.PI*j/count),pane(Math.PI*(j+1)/count),tint(c,j%2?.93:1),Mat.Stained)
  }
  for(let j=-1;j<=1;j++)f.box(j*r*.85,base+h/2,z,.026,h,.053,ivory)
  for(let j=0,n=Math.ceil(h/.295);j<=n;j++)f.box(0,base+h*j/n,z,r*2,.022,.062,ivory)
  for(const k of [-1,1])f.b.rod(f.at(k*r*.59,spring,z),f.at(0,spring+r*.84,z),.018,ivory,5)
  f.box(0,base-.046,-depth*.5,2*r+.148,.092,depth+.165,cream,Mat.Stone)
}

function rose(f:Frame){
  const r=.421,cy=4.745,depth=.354
  const at=(j:number,z:number,edge=false)=>{
    const a=tau*j/40,u=Math.cos(a),v=Math.sin(a),l=edge?.559/Math.max(Math.abs(u),Math.abs(v)):r
    return f.at(l*u,cy+l*v,z)
  }
  for(let j=0;j<40;j++){
    for(const z of [0,-depth])f.b.quad(at(j,z),at(j+1,z),at(j+1,z,true),at(j,z,true),ochre,Mat.Plaster)
    f.b.quad(at(j,0),at(j,-depth),at(j+1,-depth),at(j+1,0),0xd2a86c)
    f.b.triangle(f.at(0,cy,-.19),at(j,-.19),at(j+1,-.19),j%10<5?green:jade,Mat.Stained)
    f.b.rod(at(j,-.19),at(j+1,-.19),.023,ivory,5)
  }
  for(let k=0;k<6;k++){
    const angle=tau*k/6
    const pt=(i:number)=>{
      const q=i*Math.PI/8,s=.195*(1+Math.cos(q)),d=.081*Math.sin(q)
      return f.at(s*Math.cos(angle)-d*Math.sin(angle),cy+s*Math.sin(angle)+d*Math.cos(angle),-.174)
    }
    for(let j=0;j<16;j++)f.b.rod(pt(j),pt(j+1),.012,ivory,4)
  }
  for(const k of [-1,1])f.box(k*1.169,cy,-depth/2,1.221,1.119,depth,ochre,Mat.Plaster)
}

/** Square cloister vault. The four curved sectors meet on diagonal hips.
 * Each meridian is a rib of the green glazed roof. */
function vault(f:Frame){
  const n=14,m=10
  for(let side=0;side<4;side++){
    const g=relative(f,0,10.115,-1.78,side)
    function pane(i:number,j:number){
      const a=1.524*j/m,r=1.698*Math.cos(a)
      return g.at((2*i/n-1)*r,1.544*Math.sin(a),r)
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=pane(i,j),b=pane(i+1,j),c=pane(i+1,j+1),d=pane(i,j+1)
      g.b.quad(a,b,c,d,tint(jade,.84+.062*((7*i+3*j+side)%6)),Mat.Stained)
      g.b.rod(a,d,i?.013:.034,iron,4)
      g.b.rod(a,b,.011,iron,4)
    }
  }
  f.upright(0,11.625,-1.78,.102,.131,iron,8,.074)
  cross(f,0,11.682,-1.78,.781,.051,0x40352a)
}

export function socorroTower(b:Site,f:Frame){
  for(let face=0;face<4;face++){
    const g=relative(relative(f,0,0,-1.78,face),0,0,face%2?1.775:1.78)
    if(!face){
      roundBay(g,3.56,0,.881,1.997,4.186,.354,'portal')
      rose(g)
      g.box(0,5.998,-.177,3.56,1.389,.354,ochre,Mat.Plaster)
      for(const k of [-1,1])b.wall(g,k*1.33,-.177,.9,.354)
    }else if(face!==2){
      roundBay(g,3.512,0,.771,1.949,6.69,.354,'passage')
      for(const k of [-1,1])b.wall(g,k*1.277,-.177,1.008,.354)
    }
    if(face!==2)for(let j=1;j<=20;j++){
      const h=j*.319,r=face?.771:.881
      const opening=h<2.904?r+.018:!face&&Math.abs(h-4.745)<.47?.444:0
      const end=face?1.426:1.78
      for(const k of [-1,1])g.panel(k*(end+opening)/2,h,.011,end-opening,.018,0xc3995e)
    }
    const lamps=face%2?1:2
    g.box(0,7.051,-.172,3.55,.821,.345,ochre,Mat.Plaster)
    for(let j=0;j<lamps;j++){
      const x=lamps===1?0:(j-.5)*1.002
      roundBay(relative(g,x,0,0),lamps===1?3.56:1.003,7.46,.375,8.739,9.928,.346,'bell')
    }
    if(lamps===2)for(const k of [-1,1])g.box(k*1.391,8.695,-.173,.778,2.47,.346,ochre,Mat.Plaster)
    g.box(0,7.403,.039,lamps===1?1.097:2.046,.092,.136,cream)
    for(let i=0;i<16;i++)g.box((i-7.5)*.22,9.661,.038,.092,.254,.117,ivory,Mat.Plaster)
  }
  for(const [y,width,h,col] of [[6.64,3.738,.124,ivory],[9.825,3.718,.175,ivory],
    [9.963,3.804,.111,cream],[10.072,3.891,.119,ivory]]){
    f.box(0,y,-1.78,width,h,width,col,Mat.Plaster)
  }
  vault(f)
}
