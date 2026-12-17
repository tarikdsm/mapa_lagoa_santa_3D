/** Printed panels for the green awnings, handmade cloth and menus. The last
 * 512 pixels of the education atlas are shared with the portable glTF. */
export function prints(c:CanvasRenderingContext2D){
  c.save()
  c.translate(0,1536)
  const g=c.createLinearGradient(0,0,0,384)
  g.addColorStop(0,'#0b6333');g.addColorStop(.53,'#1d9243');g.addColorStop(1,'#157d3b')
  c.fillStyle=g;c.fillRect(0,0,1024,384)
  for(let i=0;i<120;i++){
    const x=i*8.72
    c.strokeStyle='rgba(248,255,238,.032)';c.lineWidth=2.9
    c.beginPath();c.moveTo(x,0)
    c.bezierCurveTo(x+37,148,x-32,169,x+11,384);c.stroke()
  }
  // A folding sun and curved lettering, drawn anew for the market.
  const label=(s:string,x:number,y:number,font:string,col:string,width=960)=>{
    c.fillStyle=col;c.font=font;c.textAlign='center';c.fillText(s,x,y,width)
  }
  c.save()
  c.translate(512,186)
  for(let i=0;i<10;i++){
    const a=-2.894+i*.264
    c.beginPath();c.moveTo(0,0)
    c.arc(0,0,86,a,a+.264);c.closePath();c.fillStyle=['#f5bf26','#ee821c','#f9d036','#de5220'][i%4];c.fill()
  }
  for(const [i,ch] of Array.from('FEIRA').entries()){
    c.save();c.rotate((i-2)*.276)
    label(ch,0,-103,'bold 45px Georgia','#fed34a');c.restore()
  }
  c.restore()
  label('Artesanta',512,226,'bold italic 73px Georgia','#ffe058')
  label('LAGOA SANTA  •  MG',512,282,'bold 25px Arial','#f6ecca')
  c.fillStyle='#ece5ce'
  c.fillRect(0,368,1024,4)
  c.fillStyle='#127943';c.fillRect(0,384,1024,128)
  label('FEIRA   LAGOA   ARTESANTA',512,465,'bold 47px Arial','#f4f7ea')
  for(const x of [102,922]){
    c.strokeStyle='#f9e688';c.lineWidth=5
    c.beginPath();c.arc(x,448,29,0,Math.PI*2);c.stroke()
    for(let i=-1;i<=1;i++){
      c.beginPath();c.moveTo(x-22,449+7*i);c.quadraticCurveTo(x-8,458+7*i,x+21,444+7*i);c.stroke()
    }
  }
  const signs=['CAFÉ COADO','PÃO DE QUEIJO','DOCES','QUEIJOS','ARTESANATO','FEITO À MÃO','CERÂMICA','BOLSAS']
  for(const [i,title] of signs.entries()){
    const x=1024+(i%4)*256,y=Math.floor(i/4)*128
    c.fillStyle='#a57345';c.fillRect(x,y,256,128)
    c.fillStyle='#293631';c.fillRect(x+7,y+6,242,116)
    label(title,x+128,y+62,'bold 28px Georgia','#fff2c7',217)
    label('•  Minas Gerais  •',x+128,y+96,'italic 21px Georgia','#ebbf68')
  }
  for(let i=0;i<4;i++){
    c.save();c.translate(1024+i*256,256)
    c.fillStyle=['#22567a','#ae3534','#efd6ab','#2d7772'][i];c.fillRect(0,0,256,256)
    c.beginPath();c.rect(0,0,256,256);c.clip()
    for(let u=0;u<6;u++)for(let v=0;v<6;v++){
      const x=52*u-16+(v%2)*26,y=v*51
      c.fillStyle=i===2?'#557c50':'#f9e5c6'
      for(let j=0;j<5;j++){
        c.beginPath();c.arc(x+11*Math.cos(j*1.2566),y+11*Math.sin(j*1.2566),7,0,2*Math.PI);c.fill()
      }
      c.fillStyle=i===2?'#be3229':'#d99b1c'
      c.beginPath();c.arc(x,y,6.4,0,2*Math.PI);c.fill()
    }
    c.restore()
  }
  c.restore()
}
