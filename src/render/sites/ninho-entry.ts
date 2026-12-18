import { Frame, Mat } from '../batch.ts'
import { relative } from './details.ts'
import { shrub } from './garden.ts'
import { letters } from './letters.ts'
import { atGround, type Site } from './site.ts'
import { railStair } from './tower.ts'
import { guard } from './ninho-stands.ts'

const pearl=0xe3e0d5,iron=0x353d41,red=0xac3033,grey=0xa09d92,white=0xf8f4ed
const porch=-2.694

/** The support block has its own roof axis, almost due east. u runs along
 * the facade and v through the open middle towards the bowl. */
export function entryPoint(u:number,v:number):[number,number]{
  const a=.49*Math.PI/2,c=Math.cos(a),d=Math.sin(a)
  return [-16.92+c*u+d*v,-16.69-d*u+c*v]
}

function approach(b:Site,f:Frame){
  const terrain=(s:number,v:number)=>atGround(f,b.w,s,v,.146).at(0,0)
  const foot=relative(f,0,porch-.672,-9.745)
  const a=terrain(-2.147,-16.09),d=terrain(2.147,-16.09)
  b.deck(a,d,foot.at(2.147,0),foot.at(-2.147,0),0xc7b991,Mat.Paver)
  railStair(b,foot,4.278,4,.672,1.412,grey)
  b.slab(f,0,porch,-6.414,5.898,3.85,2.357,grey,Mat.Slab)
  for(const k of [-1,1]){
    for(let i=0;i<12;i++){
      const t=-15.324+.555*i,g=atGround(f,b.w,k*2.647,t)
      shrub(b,g.at(0,0),.467,.63,753+i*5+k,0x824531)
    }
    f.box(2.574*k,porch+.153,-6.92,.693,.497,2.836,pearl,Mat.Plaster)
    b.solid(f,2.574*k,-6.92,.697,2.832)
    for(let j=0;j<6;j++)shrub(b,f.at(k*2.574,porch+.378,-8.126+j*.475),.29,.453,82+j+k,0x638238)
  }
  railStair(b,relative(f,0,porch,-4.494),5.273,8,1.347,2.656,grey)
  b.slab(f,0,-1.347,-.851,5.273,1.978,2.83,grey,Mat.Slab)
  railStair(b,relative(f,0,-1.347,.136),5.273,8,1.347,2.656,grey)
  b.slab(f,0,.012,4.733,5.876,3.893,3.822,pearl,Mat.Slab)
  for(const v of [-4.497,.13])f.box(0,porch-1.124+(v>0?1.347:0),v+1.334,5.274,2.244,2.68,grey,Mat.Plaster)
  // The stairs are supported from below. Leave the open hall clear.
  for(const v of [-4.531,.091,2.834]){
    const y=v< -1?porch:v<2?-1.347:0
    for(let i=-7;i<=7;i++)f.upright(.266*i,y+.002,v,.006,.019,0xf0c464,6)
  }
}

function wings(b:Site,f:Frame){
  for(const k of [-1,1]){
    f.box(9.934*k,-.577,0,14.285,7.474,10.581,pearl,Mat.Plaster)
    b.solid(f,9.934*k,0,14.285,10.581)
    f.box(9.934*k,porch+.062,-5.371,14.274,.526,.257,grey,Mat.Stone)
    const front=relative(f,9.934*k,porch,-5.318,2)
    const back=relative(f,9.934*k,0,5.318)
    for(const g of [front,back]){
      for(let j=-2;j<=2;j++){
        const s=j*2.693
        g.box(s,1.553,.046,1.935,.936,.118,iron)
        g.panel(s,1.553,.109,1.752,.795,0x597f8e,Mat.Glass)
        g.box(s,1.087,.142,2,.091,.361,grey)
        g.box(s,2.064,.416,2.196,.072,.912,red)
        for(let i=-3;i<=3;i++)g.box(s+i*.231,1.553,.172,.028,.857,.041,iron)
        g.box(s,1.553,.177,1.774,.032,.042,iron)
      }
    }
    front.box(0,3.009,.018,14.287,.552,.116,red)
    for(let j=-2;j<=2;j++)front.panel(j*2.685,4.302,.014,2.218,1.199,iron,Mat.Grate)
    front.box(0,5.286,.172,14.306,.16,.529,iron)
    back.box(0,2.632,.014,14.246,.217,.193,red)
    for(const i of [-1,1]){
      const g=relative(f,2.783*k,0,i*3.819,-k)
      g.box(0,i<0?porch+1.086:1.079,.034,1.398,2.176,.093,iron)
      g.panel(0,i<0?porch+1.039:1.047,.086,1.302,2.067,red,Mat.Garage)
      g.box(.441,i<0?porch+.997:1,.121,.216,.041,.076,pearl)
    }
    f.box(2.844*k,.275,-5.551,.315,5.887,.481,iron)
    f.box(2.844*k,1.532,5.554,.322,3.16,.481,iron)
    f.box(2.73*k,1.866,0,.141,.097,10.357,red)
    for(const s of [4.218,9.915,15.693]){
      f.box(s*k,.25,-5.785,.178,6.16,.178,iron)
      f.box(s*k,1.448,5.785,.178,3.564,.178,iron)
    }
  }
  f.box(0,2.218,-5.84,6.058,1.625,.326,iron)
  const header=relative(f,0,0,-6.004,2)
  letters(header,'NINHO',0,2.406,.016,3.257,.706,.076,white)
  letters(header,'SKATE PARK',0,1.806,.016,3.202,.326,.052,white)
  header.box(0,1.426,.081,6.153,.105,.392,red)
  for(let j=-1;j<=1;j++)f.box(0,3.019,j*3.447,1.647,.084,.312,pearl,Mat.Lamp)
}

function roof(b:Site,f:Frame){
  f.box(0,3.146,0,34.66,.158,12.591,iron,Mat.Metal)
  for(const k of [-1,1]){
    const p=(s:number,d:number)=>f.at(s,3.226+(6.315-d)*.133,d*k)
    b.quad(p(-17.38,0),p(17.38,0),p(17.38,6.315),p(-17.38,6.315),0xc0ccd3,Mat.Blind,34.76,6.37)
    b.triangle(p(17.35*k,0),p(17.35*k,6.315),f.at(k*17.35,3.226),grey,Mat.Plaster)
    f.box(0,3.203,6.321*k,34.844,.26,.156,pearl)
    f.box(k*17.38,3.203,0,.139,.217,12.616,pearl)
    for(const j of [-1,1])b.rod(p(j*17.33,0),p(j*17.33,6.315),.074,iron,6)
    b.rod(f.at(k*4.063,4.117),f.at(k*2.571,3.31,-6.34),.117,0x818e93,6)
  }
  f.box(0,4.081,0,34.787,.097,.194,0x808994)
}

export function entrance(b:Site,base:Frame){
  const f=relative(base,-16.92,0,-16.69,.49)
  approach(b,f)
  wings(b,f)
  roof(b,f)
  guard(b,f.at(-2.838,0,5.881),f.at(-15.96,0,5.881))
  guard(b,f.at(2.838,0,5.881),f.at(15.96,0,5.881))
}
