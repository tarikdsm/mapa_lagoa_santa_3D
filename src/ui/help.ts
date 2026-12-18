import { heading,button,streetUrl } from './inspect.ts'
import { repository } from '../navigation/links.ts'
import { inventoryURL } from '../world/lighting.ts'

export function controls(controller=false){
  const actions=[
    ['Girar a câmera','Arraste com o mouse'],
    ['Mover a vista lateralmente','Botão direito + arraste'],
    ['Aproximar ou afastar','Roda do mouse'],
    ['Mover e acelerar','W|A|S|D|Shift'],
    ['Girar e inclinar','←|→|↑|↓'],
    ['Descer e subir no voo','Q|E'],
    ['Pular a pé ou pausar o passeio','Espaço'],
    ['Órbita, voo e caminhada','1|2|3'],
    ['Usar elevador diante da porta','X'],
    ['Ativar ou desativar controle','U'],
    ['Roteiro pela cidade','J'],
    ['Filme de 90 s · pausar, mudar de cena, explorar','I|Espaço|←|→|Esc'],
    ['Vista anterior e próxima no roteiro','PageUp|PageDown'],
    ['Pausar ou retomar a visita automática','K'],
    ['Passeios na orla e em marcos · escolha no rodapé','P'],
    ['Buscar endereço ou coordenadas','/'],
    ['Mapa, camadas e medição','M|L|G'],
    ['Norte e vista inicial','N|R'],
    ['Copiar link desta vista','C'],
    ['Tela cheia e ocultar interface','F|H'],
    ['Fechar painel ou sair do passeio','Esc']
  ]
  return heading('Como explorar')+`<p>Clique no cenário para ver o relevo, a inclinação da rua e a origem de uma construção. Em edifícios com frente estimada para uma via, escolha <b>Ver fachada</b> para chegar a pé. Na busca, digite um lugar ou um par de coordenadas, como −19.651771, −43.907768.</p>
    <h3>Mouse e teclado</h3>`+
    actions.map(([t,k])=>`<div class="detail"><span>${t}</span><b>${k.length>12&&!k.includes('|')?k:k.split('|').map(x=>`<kbd>${x}</kbd>`).join('')}</b></div>`).join('')+`
    <h3>Celular e controle</h3>
    <p>Use dois dedos para aproximar e mover o mapa. Para voar ou andar, arraste no canto inferior esquerdo para se deslocar e no lado direito para olhar. Com o celular na vertical, toque no olho sob a bússola para ocultar os controles. Toque no olho do canto superior para voltar.</p>
    <p>Para usar um controle padrão, ative-o com U e solte os botões e analógicos. Use os analógicos para andar e olhar, os gatilhos para mudar a altura, A para pular, X para usar o elevador e Y para trocar de modo.</p>
    <div class="row action">${button('controller','detail',controller?'Desativar controle':'Ativar controle')}</div>
    <h3>O que é estimado</h3>
    <p>O relevo de origem tem cerca de 30 m de resolução. As alturas são em grande parte estimadas por satélite. O mobiliário e as fachadas são interpretações visuais. A simulação é destinada a exploração e jogos.</p>
    <div class="row action">${button('share','share','Copiar link desta vista')}</div>
    <div class="row action">${button('credits','info','Fontes')}${button('close','check','Entendi','control')}</div>`
}

const link=(url:string,text:string)=>`<a target="_blank" rel="noopener" href="${url}">${text}</a>`
export function credits(){
  const local=window.__lagoa?.['LICENCAS.txt']
  const notices=local?'data:text/plain;charset=utf-8;base64,'+local:'./LICENCAS.txt'
  return heading('Dados e créditos')+`
  <p>Lagoa Santa, Minas Gerais · 8,96 × 5,376 km. A cidade usa metros e a grade UTM 23S, com o norte apontando para −Z. A iluminação simula o curso do Sol em julho.</p>
  <h3>Ruas, bairros e volumes</h3>
  <p>© ${link('https://www.openstreetmap.org/copyright','colaboradores do OpenStreetMap')} · extrato ${link('https://download.geofabrik.de/south-america/brazil/sudeste.html','Geofabrik')}. Edificações da ${link('https://docs.overturemaps.org/guides/buildings/','Overture Maps Foundation')}, Google Open Buildings, Microsoft e OSM. Base derivada sob ${link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0')}.</p>
  <p>Altura e presença de construções estimadas com ${link('https://sites.research.google/gr/open-buildings/temporal','Open Buildings Temporal V1')}, Google Research, 2023. Usos aproximados com ${link('https://www.ibge.gov.br/estatisticas/sociais/populacao/38734-cadastro-nacional-de-enderecos-para-fins-estatisticos.html','IBGE · CNEFE 2022')}. Nomes de lojas genéricas e fachadas são ilustrativos.</p>
  <p>Iluminação das vias baseada no ${link(inventoryURL,'cadastro de abril de 2024 da Prefeitura de Lagoa Santa')}. A posição foi ajustada à rua. Há postes adicionais estimados. Clique num poste para consultar a origem da base.</p>
  <h3>Comércio</h3>
  <p>O catálogo distingue modelos próprios, endereços de referência e pontos aproximados. As fotos do ${link('https://turismo.lagoasanta.mg.gov.br/index.php/turismo/onde-comer/','guia municipal')} ficam no site de origem. Datas de cadastro e de publicação não determinam a data das fotos ou o funcionamento atual.</p>
  <p>${link('https://docs.overturemaps.org/attribution/','Overture Maps · Places')} de 16/12/2026. Meta, Microsoft e Uberall sob CDLA Permissive 2.0. Foursquare sob Apache 2.0 e AllThePlaces sob CC0. Seleção local, nomes, ramos e posições adaptados. Postos selecionados do ${link('https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/dados-cadastrais-dos-revendedores-varejistas-de-combustiveis-automotivos','cadastro da ANP')} de 18/12/2026. Consulte os ${link('https://github.com/tarikdsm/mapa_lagoa_santa_3D/blob/main/docs/comercio.md','critérios e referências')}.</p>
  <h3>Solo, vegetação e imagem orbital</h3>
  <p>A cobertura estimada mistura terra, vegetação e piso construído. Usa as ${link('https://data.inpe.br/bdc/stac/v1/collections/CB4A-WPM-L4-DN-1/items/CBERS_4A_WPM_20260723_200_138_L4','bandas vermelha e infravermelha do INPE')} de 8 m, a imagem colorida de 2 m, as copas e a ocupação do terreno.</p>
  <p>${link('https://doi.org/10.5069/G9BV7DT1','GEDTM30')} v1.2 · Y.-F. Ho e T. Hengl, 2025, OpenTopography. Grade interpolada a 8 m. Imagem multiespectral de 23/07/2026 © ${link('https://data.inpe.br/bdc/stac/v1/collections/CB4A-WPM-PCA-FUSED-1/items/CBERS4A_WPM_PCA_RGB321_20260723_200_138','INPE · CBERS-4A WPM')} com registro e cor ajustados. Altura de copa © ${link('https://registry.opendata.aws/dataforgood-fb-forestsv2/','Meta e World Resources Institute')}, High Resolution Canopy Height Maps v2, 2026, consulta em 17/12/2026. Source imagery for CHM © 2016 Vantor. ${link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}.</p>
  <p lang="en">Horizon produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</p>
  <h3>Imagens de rua e acabamento</h3>
  <p>Fotos panorâmicas © Túllio via ${link('https://panoramax.openstreetmap.fr/','Panoramax')} · 18/01/2026 · ${link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}. As 16 fotos locais cobrem um trecho rodoviário na borda sudoeste. Os links do Street View abrem um serviço externo.</p>
  <p>Materiais, vegetação e céus de ${link('https://polyhaven.com/license','Poly Haven · CC0')}. Projeto independente com Three.js e Proj4js. Fontes Manrope e Space Grotesk sob SIL OFL.</p>
  <p>${link(repository,'Código, dados e documentação')} · <a download="LICENCAS.txt" href="${notices}">Licenças das bibliotecas e fontes</a></p>
  <div class="row action">${button('help','help','Atalhos')}${button('close','check','Concluir','control')}</div>`
}

export function photoLink(lat:number,lon:number,yaw:number){
  return `<a class="link" href="${streetUrl(lat,lon,yaw)}" target="_blank" rel="noopener">Street View neste ponto ↗</a>`
}
