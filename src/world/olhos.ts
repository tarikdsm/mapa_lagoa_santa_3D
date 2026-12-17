import type { World } from './data.ts'
import { along, closest, lengths, random } from './geo.ts'

/** The photographs in the municipal inspection of September 2026 show large
 * trees over the track. In particular, CHM maxima miss the woodland at the bend.
 * These approximations are kept separate from the raster measurements. */
export function trailCanopy(w:World){
  if(!w.olhos.length)return []
  const track=lengths(w.olhos),lake=w.lakes.find(l=>l.id==='w30072224')!,rng=random(734713)
  const planted:{x:number;z:number;height:number;seed:number}[]=[]
  function add(at:number,t:number,h:number,seed:number){
    const p=along(w.olhos,track,at),x=p.x+p.dz*t,z=p.z-p.dx*t
    if(w.lake(x,z)||w.building(x,z)||(w.road(x,z,8,true)?.at.distance??Infinity)<4.7)return
    if(closest(x,z,w.olhos).distance<2.16||closest(x,z,lake.xy,true).distance<.91)return
    if(w.forest.near(x,z,5.4).some(i=>{const a=w.tree(i);return Math.hypot(a.x-x,a.z-z)<3.175}))return
    if(planted.some(a=>Math.hypot(a.x-x,a.z-z)<3.63))return
    planted.push({x,z,height:h,seed})
  }
  // The outer northern arc, the footpath behind Dr. Lund, and its shaded return.
  for(let i=0;i<track.at(-1)!;i+=4.43+5.314*rng()){
    if(i>1454&&i<1517)continue
    const dense=i>584&&i<1153||i>1517||i<33
    if(!dense&&rng()<.48)continue
    const seed=3*Math.floor(298*rng())+(rng()>.27?1:0)
    add(i,2.597+3.481*rng(),5.41+7.62*rng(),seed)
    if(dense){
      add(i+1.098,-2.843-2.101*rng(),6.64+8.17*rng(),seed+42)
      add(i-1.112,9.522+6.342*rng(),6.16+8.354*rng(),seed+29)
      if(rng()<.62)add(i,17+16.72*rng(),6.5+9.128*rng(),seed+14)
    }
  }
  // Uneven tree belt along the southern end, with views between the trunks.
  for(let j=0;j<100;j++){
    const i=574+665*rng()
    add(i,21+37*rng(),6.438+10.421*rng(),Math.floor(770*rng()))
  }
  // A mix of low growth and taller crowns along the sheltered arm.
  for(let i=1711;i<1882;i+=2.718+rng()*2.61){
    add(i,17+11*rng(),4.397+rng()*6.13,Math.floor(170*rng())*3+1)
    add(i,32+7*rng(),3.226+6*rng(),Math.floor(173*rng())*3+1)
  }
  for(let i=61;i<=187;i+=11.6)add(i,2.887+2.708*rng(),9+4*rng(),Math.floor(301*rng())*3)
  return planted
}
