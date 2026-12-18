import { signHeight } from './lettering.ts'

// The last seven rows of the lettering atlas are unused by the shop signs.
export const clothRect={left:64,top:signHeight-1080,width:1480,height:1036}

// Star centres relative to the celestial sphere in units of 1/210 module.
// Five apparent sizes, as in Annex 2 of Lei 5.700. See docs/lugares.md.
const stars=[
  [-600,-132,1],[-535,177,1],[-625,243,2],[-463,132,4],[-382,250,2],[-404,323,3],
  [228,-228,1],[515,258,1],[617,265,3],[545,323,2],[368,477,2],[367,551,3],
  [441,419,3],[500,382,2],[365,405,3],[-280,30,2],[200,-37,3],[0,330,1],
  [85,184,2],[0,118,2],[-74,184,3],[-37,235,4],[220,495,2],[283,430,3],
  [162,412,3],[-295,390,1],[0,575,5]
]

/** Draw the flag in 20 × 14 modules, using the two concentric arcs and
 * common centre of the national construction diagram. Both faces read forward. */
export function nationalFlag(c:CanvasRenderingContext2D){
  const {left,top,width,height}=clothRect
  c.save()
  c.fillStyle='#009739';c.fillRect(left-12,top-12,width+24,height+24)
  c.translate(left,top)
  c.scale(width/20,height/14)
  c.fillStyle='#ffdf00'
  c.beginPath();c.moveTo(1.7,7);c.lineTo(10,1.7);c.lineTo(18.3,7);c.lineTo(10,12.3);c.closePath();c.fill()
  c.fillStyle='#002776'
  c.beginPath();c.arc(10,7,3.5,0,Math.PI*2);c.fill();c.clip()
  c.strokeStyle='white';c.lineWidth=.5
  c.beginPath();c.arc(8,14,8.25,-2,-.735);c.stroke()
  c.fillStyle='#fff'
  for(const [x,y,size] of stars){
    const r=[0,.15,.125,.10,1/14,.05][size]
    c.beginPath()
    for(let j=0;j<10;j++){
      const a=Math.PI*j/5,d=j%2?r*.382:r
      c.lineTo(10+x/210+Math.sin(a)*d,7+y/210-Math.cos(a)*d)
    }
    c.closePath();c.fill()
  }
  c.font='bold 120px Arial, sans-serif'
  c.textAlign='center';c.textBaseline='alphabetic'
  c.fillStyle='#008541'
  const motto='ORDEM E PROGRESSO'
  for(const [i,letter] of [...motto].entries()){
    if(letter===' ')continue
    const angle=(i<5?-7+i*3:i===6?9.75:14.5+(i-8)*3)*Math.PI/180
    c.save()
    c.translate(8,14);c.rotate(angle);c.translate(0,-8.25)
    const size=i===6?.30:.33
    c.scale((i===6?.25:.30)/c.measureText(letter).width,size/87)
    c.fillText(letter,0,43)
    c.restore()
  }
  c.restore()
}
