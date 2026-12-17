import { CanvasTexture } from 'three'
import { prints } from './fair-art.ts'

const texts=[
  ['O centro','Desde 1983, o CAALE guarda materiais arqueológicos e aproxima os visitantes das pesquisas na região de Lagoa Santa. O nome homenageia a arqueóloga Annette Laming Emperaire.','Prefeitura de Lagoa Santa'],
  ['Luzia','Uma missão franco-brasileira encontrou os vestígios conhecidos como Luzia na década de 1970. As datações indicam uma antiguidade de cerca de 11 mil a 11,5 mil anos.','Museu Nacional • UFRJ'],
  ['Pedra lascada','Observe as arestas das pedras. Cada golpe pode destacar uma lasca e deixar marcas na peça que lhe deu origem. Quais superfícies parecem ter sido trabalhadas?','Modelos didáticos'],
  ['Cerâmica','O contorno de uma borda ajuda a imaginar o formato do recipiente. Compare as curvas, a espessura das paredes e as aberturas das vasilhas expostas.','Modelos didáticos'],
  ['Nas paredes','Figuras de animais e sinais geométricos aparecem nas pinturas rupestres da região. Repare na direção dos movimentos e nas formas desenhadas umas sobre as outras.','Ilustração interpretativa'],
  ['Lapa Vermelha IV','O sítio onde foi encontrada Luzia fica em Pedro Leopoldo. Ele faz parte da região arqueológica de Lagoa Santa, que se estende além dos limites do município.','Museu Nacional • UFRJ'],
  ['A missão','Na década de 1970, Annette Laming Emperaire coordenou uma equipe de pesquisadores brasileiros e franceses. As escavações em Minas ajudaram a estudar o povoamento das Américas.','Museu Nacional • UFRJ'],
  ['Os vestígios','Para entender um objeto, importa saber onde ele foi encontrado. A profundidade, o tipo de sedimento e os outros vestígios próximos ajudam a reconstruir seu contexto.','Visita virtual • Lagoa Santa']
]

/** Original interpretive panels. High-resolution text is also baked into glTF. */
export function exhibits(){
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=2048
  const c=canvas.getContext('2d')!
  for(const [i,[title,body,ref]] of texts.entries()){
    c.save()
    c.translate(i%4*512,Math.floor(i/4)*768)
    const accent=['#275665','#823729','#88532a','#774531'][i%4]
    c.fillStyle='#ede7d8';c.fillRect(0,0,512,768)
    c.fillStyle=accent;c.fillRect(0,0,512,233)
    c.font='bold 23px Arial';c.fillStyle='#fffbe4';c.fillText('LAGOA SANTA     /     ARQUEOLOGIA',34,49)
    const poly=(arr:number[][],col:string)=>{
      c.beginPath();for(const p of arr)c.lineTo(p[0],p[1])
      c.closePath();c.fillStyle=col;c.fill()
    }
    poly([[0,187],[84,114],[157,129],[221,81],[325,159],[415,117],[512,151],[512,233],[0,233]],'#efc16f')
    poly([[0,146],[118,215],[258,113],[383,166],[456,151],[512,182],[512,233],[0,233]],'#cf7a4c')
    poly([[0,211],[124,175],[221,182],[346,204],[443,171],[512,192],[512,234],[0,234]],'#392c2a')
    if(i===3){
      poly([[226,91],[287,91],[279,117],[318,147],[303,193],[281,215],[226,215],[197,192],[191,145],[233,121]],'#fff4cc')
      c.fillStyle=accent;c.fillRect(199,155,110,9)
    }else if(i===2){
      poly([[257,76],[321,136],[296,206],[178,213],[203,144]],'#ffedc2')
      poly([[257,88],[267,165],[211,202]],'#9f5f37')
      poly([[267,111],[305,137],[283,188]],'#aa834f')
    }else{
      c.strokeStyle=i===4?'#712519':'#fff6d3';c.lineWidth=10;c.lineCap='round'
      for(const segments of [[[187,145],[284,140],[316,100],[341,106]],[[283,143],[257,176],[291,207]],
        [[199,145],[165,183],[141,178]],[[205,145],[229,183],[199,213]],
        [[269,143],[300,169],[349,156]],[[191,144],[167,120]],[[317,100],[302,77],[283,73]]]){
        c.beginPath();for(const [x,y] of segments)c.lineTo(x,y);c.stroke()
      }
      c.lineWidth=22;c.beginPath();c.moveTo(200,145);c.lineTo(275,138);c.stroke()
    }
    c.font='bold 48px Georgia,serif';c.fillStyle=accent
    c.fillText(title,34,309,450)
    c.fillRect(36,335,63,6)
    c.font='27px Arial,sans-serif';c.fillStyle='#2c2823'
    let line='',y=393
    for(const w of body.split(' ')){
      const test=line?line+' '+w:w
      if(c.measureText(test).width>439){c.fillText(line,35,y);y+=35;line=w}
      else line=test
    }
    c.fillText(line,35,y)
    c.fillStyle=accent;c.fillRect(35,674,442,2)
    c.font='bold 21px Arial';c.fillText(ref,35,717,382);c.fillText('0'+(i+1),448,717)
    c.restore()
  }
  prints(c)
  const tex=new CanvasTexture(canvas)
  tex.anisotropy=8
  return tex
}
