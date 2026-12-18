import { Frame, Mat, tint } from './batch.ts'
import { fascia, symbols, signStart } from './lettering.ts'
import { clamp, random } from '../world/geo.ts'
import type { Building, World } from '../world/data.ts'
import { shopPlan, type Activity } from '../world/frontage.ts'

const steel=0x323838,sill=0xa69e8c,silver=0xbec3bf
const food=new Set<Activity>(['meal','snack','bakery','bar'])
const packages=[0xe5ab37,0xd45739,0x9fba8c,0xe4d5ae,0x32868c,0xed8450,0xe2cd4a,0x526c99]
const medical=[0xf8f5ee,0xdac8b1,0xb9d5dd,0x58ac92,0x87bfb9,0x718da8]

/** Shop recess within the available wall-to-pavement clearance. The dark
 * backs are behind real display furniture and a separate aluminium frame. */
function goods(f:Frame,mid:number,width:number,rim:number,height:number,depth:number,kind:Activity,seed:number){
  const rng=random(seed)
  const d=depth*.54
  const n=Math.max(3,Math.min(11,Math.floor(width/.197)))
  const shelf=(y:number,w=width-.09)=>f.box(mid,y,d,w,.044,depth*.61,0x967756,Mat.Display)
  if(kind==='office'||kind==='fitness'||kind==='school'||kind==='health'||kind==='worship'){
    const c=kind==='school'?0xd7b05d:0x8aa8ac
    f.panel(mid,rim+height*.42,d,width-.05,height*.345,c,Mat.Display)
    f.panel(mid,rim+height*.648,d,width-.05,.053,tint(c,1.26),Mat.Display)
    return
  }
  if(kind==='fashion'){
    const top=rim+height*.79
    f.box(mid,top,d,width-.07,.035,.025,silver,Mat.Display)
    const count=clamp(Math.floor(width/.39),1,5)
    for(let j=0;j<count;j++){
      const x=mid+width*((j+.5)/count-.5),c=packages[Math.floor(rng()*packages.length)]
      const w=Math.min(.258,width/count*.576)
      const h=height*(.245+.158*rng())
      f.box(x,top-.076,d,.018,.136,.02,silver,Mat.Display)
      f.box(x,top-.131-h*.5,d,w,h,.052,c,Mat.Display)
      f.box(x,top-.195,d,w*1.58,.133,.049,c,Mat.Display)
    }
    shelf(rim+.23)
    return
  }
  const palette=kind==='pharmacy'?medical:packages
  const shelves=kind==='pharmacy'||kind==='books'?4:3
  if(food.has(kind)){
    const y=rim+height*.40
    f.box(mid,y-.19,d,width-.06,.38,depth*.64,0x5e4634,Mat.Wood)
    shelf(y)
    for(let j=-1;j<=1;j++){
      const x=mid+j*width*.3
      const hue=kind==='bakery'?0xe6a55e:packages[Math.floor(rng()*packages.length)]
      f.upright(x,y+.022,d,.037,Math.min(width*.132,depth*.31),0xf6eada,9,Math.min(width*.154,depth*.35),Mat.Display)
      f.upright(x,y+.059,d,.092,Math.min(width*.09,depth*.31),hue,8,Math.min(width*.085,depth*.28),Mat.Display)
    }
    const drop=height*.273
    f.box(mid,rim+height-drop*.5,d,.015,drop,.02,steel)
    f.upright(mid,rim+height-drop-.117,d,.122,Math.min(width*.14,depth*.39),0xb66733,8,.04)
    f.upright(mid,rim+height-drop-.133,d,.024,Math.min(width*.12,depth*.34),0xffd789,8,undefined,Mat.Lamp)
    return
  }
  for(let j=0;j<shelves;j++){
    const y=rim+height*(.12+.755*j/shelves)
    shelf(y)
    const pitch=(width-.147)/n
    for(let i=0;i<n;i++){
      if(rng()>.92)continue
      const x=mid+(i-(n-1)/2)*pitch,h=height*(.31+.357*rng())/shelves
      const color=palette[Math.floor(rng()*palette.length)]
      const w=pitch*(.47+.49*rng()),size=depth*(.23+.29*rng())
      f.box(x,y+.022+h*.5,d,w,h,size,color,Mat.Display)
      if(i%3===0)f.panel(x,y+.022+h*.6,d+size*.5+.004,pitch*.345,h*.235,0xf6eee1,Mat.Display)
    }
  }
}

function awning(f:Frame,width:number,y:number,base:number,to:number,color:number,fabric:boolean){
  const drop=fabric?Math.min(.38,(to-base)*.33):.044
  const bands=fabric?2*Math.floor(width/.706)+1:1
  const b=f.b
  for(let i=0;i<bands;i++){
    const l=(i/bands-.5)*width,r=((i+1)/bands-.5)*width,c=i%2?0xf5e7c6:color
    b.quad(f.at(l,y,base),f.at(r,y,base),f.at(r,y-drop,to-.028),f.at(l,y-drop,to-.028),c)
    f.box((l+r)*.5,y-drop-.066,to-.025,r-l,.146,.046,c)
  }
  f.box(0,y-drop-.145,to-.03,width,.037,.054,0xe4ddc9)
  for(const s of [-1,1]){
    const x=s*(width*.5-.076)
    b.rod(f.at(x,y-.06,base),f.at(x,y-drop-.054,to-.034),.023,silver)
    b.rod(f.at(x,y-.54,base),f.at(x,y-drop-.057,to-.125),.021,steel)
  }
}

/** A procedural ground floor. All furniture fits inside a clear rectangle
 * measured in the plan, including the ends of the awning and its supports. */
export function storefront(f:Frame,w:World,b:Building,l:number,h:number,style:number,close:boolean){
  const kind=b.front?.activity,service=kind==='repair'||kind==='building'
  const ecclesial=kind==='worship'
  const plan=shopPlan(b,l,h)
  if(!plan)return
  const {width,depth,reveal,top,band,canopy}=plan,sash=kind?silver:steel
  const head=top-band
  const outside=kind?fascia[kind][2]:style
  const index=kind?signStart+symbols.indexOf(kind):b.seed%24
  const xh=width*.5-.106
  const panes=clamp(Math.round(width/(service?3.72:2.39)),2,6)
  const door=panes%2===0?b.seed%2===0?panes/2:panes/2-1:Math.floor(panes/2)
  const pitch=(width-.22)/panes
  const soil=(s:number,out:number)=>{
    const p=f.at(s,0,out)
    return w.terrain.y(p[0],p[2])-f.y
  }
  const doorMid=(door+.5-panes/2)*pitch
  const y=clamp(soil(doorMid,reveal)+.161,.09,Math.max(.09,head-1.95))
  const base=0x514f45,frame=reveal+.021
  if(!close){
    // A compact sign on a continuous fascia prevents lettering distortion
    // on long walls. Every wall carries just one message.
    f.box(0,head+band*.5,reveal/2,width,band,reveal,outside)
    const ratio=kind?clamp(.53*fascia[kind][0].length,2.98,5.04):4.17
    const textWidth=Math.min(width-.185,band*ratio)
    const lit=kind&&kind!=='school'&&!ecclesial?Mat.LitSign:Mat.Sign
    f.panel(0,head+band*.5,reveal+.009,textWidth,Math.min(band-.013,textWidth/2.88),outside,lit,1,1,index)
    f.box(0,top-.01,(reveal+.022)*.5,width+.018,.048,reveal+.022,tint(outside,1.12))
    f.box(0,head-.035,frame*.5,width,.071,frame,steel)
    for(const s of [-1,1])f.box(s*(width*.5-.066),(head-.17)*.5,(reveal+.006)*.5,.132,head+.17,reveal+.006,sill,Mat.Plaster)
    if(canopy){
      const fabric=!!kind&&food.has(kind)&&head>2.51
      awning(f,width-.014,head-.04,reveal,depth,outside,fabric)
    }
    f.panel(0,(head+y)*.5,.018,width-.14,head-y,kind?0x1e2c31:0x304244,Mat.Display)
    f.box(0,y+.034,(reveal+.009)*.5,width-.135,.07,reveal+.009,base)
  }
  const cap=Math.min(head-.086,2.21)
  for(let i=0;i<panes;i++){
    const mid=(i+.5-panes/2)*pitch
    const entry=i===door || (ecclesial&&Math.abs(mid)<pitch)
    const roll=service&&!entry
    const glass=!entry&&kind&&!service
    const higher=Math.max(soil(mid-pitch*.5,reveal),soil(mid+pitch*.5,reveal))
    const rim=roll?y+.01:Math.max(y+.088,.15+(b.seed%3)*.117)
    const baseHeight=entry?y:Math.min(cap-.55,Math.max(higher+.127,rim))
    if(!close){
      f.box(mid-pitch*.5,head*.5,frame,.06,head,.042,sash)
      if(i===panes-1)f.box(mid+pitch*.5,head*.5,frame,.06,head,.042,sash)
      if(!glass){
        f.panel(mid,(cap+baseHeight)/2,reveal,pitch-.026,cap-baseHeight,
          roll?0x85847d:ecclesial?0x895839:entry?0x3d5357:0x40575b,
          roll?Mat.Garage:ecclesial?Mat.Wood:Mat.Display)
      }
      if(baseHeight>y+.04)f.box(mid,baseHeight/2,(reveal+.008)*.5,pitch-.02,baseHeight,reveal+.008,sill)
      if(head-cap>.1)f.panel(mid,(head+cap)*.5,reveal,pitch-.028,head-cap,0x394e52,Mat.Display)
      f.box(mid,cap,frame,pitch,.05,.044,sash)
      if(entry&&pitch>1.61)f.box(mid,(cap+y)*.5,frame,.048,cap-y,.034,sash)
    }else{
      if(glass&&reveal>.135&&cap-baseHeight>.8)goods(f,mid,pitch-.07,baseHeight,cap-baseHeight,reveal,kind,b.seed+i*641)
      const both=entry&&pitch>1.61
      if(entry){
        for(const sign of both?[-1,1]:[1]){
          const x=mid+(both?sign*.104:pitch*.5-.151)
          f.box(x,y+.93,reveal+.061,.033,.49,.023,0xe2deb9)
          for(const t of [.754,1.106])f.box(x,y+t,reveal+.028,.038,.036,.062,steel)
        }
        f.box(mid,y+.047,frame,pitch-.05,.09,.047,sash)
      }
      if(roll)f.box(mid,baseHeight+.26,frame,pitch*.26,.05,.042,steel)
      if(!entry&&!roll){
        f.box(mid,baseHeight,frame,pitch,.059,.052,sash)
        if(pitch>1.653)f.box(mid,(head+baseHeight)/2,frame,.033,head-baseHeight,.033,sash)
      }
      // A continuous plinth with an individual skirt per bay follows the
      // low side of a sloping street, without a strip of floating concrete.
      const step=Math.min(depth,.71)
      const toe=Math.min(soil(mid-pitch*.5,step),soil(mid+pitch*.5,step))
      const foot=Math.min(-.161,toe-.26)
      f.box(mid,(y+foot)*.5,step*.5,pitch,y-foot,step,0xb4a994,Mat.Paver)
      if(entry){
        const steps=Math.min(Math.floor((depth-step)/.268),Math.floor((y-toe-.09)/.153))
        for(let k=1;k<=steps;k++){
          const edge=step+.268*(k-.5),height=y-.153*k
          const base=Math.min(foot,soil(mid,edge)-.23)
          f.box(mid,(height+base)*.5,edge,pitch,height-base,.268,0xcfc3af,Mat.Paver)
        }
        if(kind&&head>2.23)f.box(mid,head-.103,reveal-.023,pitch*.673,.028,.042,0xffe4b1,Mat.Lamp)
      }
    }
  }
  if(!close)return
  const gap=width*.5-.5*Math.min(width-.185,band*5.1)
  if(gap>.542)for(const s of [-1,1]){
    const x=s*(xh-gap*.46)
    if(kind==='pharmacy'||kind==='health'){
      const r=band*.534
      f.box(x,head+band*.5,reveal+.017,r,r*.294,.026,0xdaf8cc,Mat.Lamp)
      f.box(x,head+band*.5,reveal+.02,r*.294,r,.026,0xdaf8cc,Mat.Lamp)
    }else{
      for(const t of [-1,1])f.box(x,head+band*(.5+t*.06),reveal+.008,gap*.671,.022,.013,0xdfd4bd)
    }
  }
}
