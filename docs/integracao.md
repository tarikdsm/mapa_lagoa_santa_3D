# Lagoa Santa em 3D para Three.js

O módulo funciona sem a interface do navegador da cidade. Ele usa coordenadas locais em metros, com X para leste, Y para cima e −Z para norte. A versão testada de Three.js é 0.187.0.

## Exemplo pronto

Execute `npm run kit` na raiz do repositório. O comando cria a pasta `output/ThreeJS` e o pacote `.tgz` para instalação local. Na pasta ThreeJS, execute `node servir.mjs --open`. A página usa uma cena independente, com um botão para iniciar o passeio. O servidor atende somente em 127.0.0.1.

## Usar com um projeto existente

Instale o pacote local com `npm install ./lagoa-santa-3d-0.10.0.tgz`. Copie a pasta `public` do pacote para uma pasta estática como `public/lagoa/` do projeto de destino. Sirva os arquivos mantendo os nomes e as subpastas. O JavaScript usa a cópia de Three.js do projeto que recebe a cidade.

```ts
import * as THREE from 'three'
import { createLagoaSanta, Survey, sectors, collisionTile } from 'lagoa-santa-3d'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.06, 21000)
const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

const city = await createLagoaSanta({ base: '/lagoa/', hour: 13.8, maxTextureSize: renderer.capabilities.maxTextureSize })
scene.add(city.root)
const survey = new Survey(city.world)
const target = city.world.coords.fromGPS(-19.651771, -43.9077683)
const h = survey.floor(target.x, target.z)
camera.position.set(target.x, h + 2.6, target.z)
camera.rotation.set(-0.023, -0.97, 0, 'YXZ')

renderer.setAnimationLoop(ms => {
  city.update(ms / 1000, camera.position, 'high')
  city.prepare(renderer, camera)
  renderer.render(scene, camera)
})

const tiles = sectors(city.world, 256)
const tile = tiles.find(t =>
  target.x >= t.x && target.x < t.x + t.width &&
  target.z >= t.z && target.z < t.z + t.depth
)!
const mesh = collisionTile(city.world, tile)
console.log(mesh.positions, mesh.indices, mesh.ranges)
```

A partir da versão 0.4.1, `maxTextureSize` permite adequar as imagens ao limite da placa. A textura de solo e a vista orbital continuam cobrindo a mesma extensão projetada. O visualizador já faz esse ajuste.

As malhas estáticas de `sites(world).models` contêm coordenadas `Float64Array`, UVs `Float32Array`, cores e materiais `Uint8Array` e índices `Uint16Array` ou `Uint32Array`. Leia esses buffers como dados compartilhados. Para editar em outro projeto, copie-os primeiro. A preparação da câmera reordena uma cópia dos índices para deixar de desenhar ornamentos pequenos a distância. Consulte `survey.landmark` para obter o índice da face na malha completa.

### Materiais do visor

O visor prepara em paralelo os programas gráficos das [famílias de materiais](../src/render/families.ts) enquanto carrega os dados da cidade. Cada malha mantém o mesmo conjunto de triângulos ao passar da sombra para a imagem colorida. O código de [acabamento](../src/render/finishes.ts) depende do material de cada face e o de [iluminação local](../src/render/local-lights.ts) depende da área. Os setores externos também recebem a luz que alcança passeios e vias.

Ao acrescentar um local em `sites`, inclua sua chave em uma família e associe os materiais opacos usados pelo modelo. O teste dos marcos compara a lista com os dados dos vértices. `npm run thumbs` também confere as malhas de terreno, ruas, vizinhança e objetos próximos que aparecem nas vistas. `city.opaque` reúne os materiais opacos, inclusive os que recebem sombra. O uso de `createLagoaSanta()` com um renderizador próprio continua independente do pré-carregamento do visor.

### Visor independente

A [demonstração](../examples/kit/index.html) usa `prepareStandaloneViewer(renderer)` para compilar os materiais durante a leitura dos dados. O método ajusta `renderer.outputColorSpace` para `THREE.LinearSRGBColorSpace`, pois os shaders da cidade já convertem as cores para a tela. Use essa opção quando a cidade controla o renderizador. Se o seu jogo compartilha o renderizador com outros elementos, use o exemplo acima para preservar as configurações do jogo.

O objeto retornado fornece `materials` para a opção `prepared` de `createLagoaSanta` e uma promessa `ready`. Aguarde a cena e a promessa antes do primeiro quadro. Chame `release()` para liberar a geometria temporária. Os materiais continuam na cena até `city.dispose()`.

## Sistema de coordenadas e colisão

A origem horizontal corresponde a E 616448 m e N 7827712 m, WGS 84 / UTM 23S, EPSG 32723. A vertical usa uma cota local estimada de 738 m. A origem fica próxima da Lagoa Central. Uma câmera ou cápsula precisa receber sua altura acima do piso.

- `world.coords.fromGPS(lat, lon)` e `world.coords.gps(x, z)` convertem coordenadas. `world.coords.trueBearing(x, z, angulo)` converte o azimute da grade para norte geográfico.
- `world.terrain.y(x,z)` interpola a mesma face triangular que o renderizador. `survey.floor` considera também o pavimento e a água. Use `world.lake` para volumes de água. Não há batimetria.
- `world.building` e `world.surface` consultam projeções poligonais e alturas. `measureBuilding` integra a envoltória acima do terreno. `grade`, `curvature` e `section` fornecem inclinação, curvatura e perfil.
- `collisionTile` devolve vértices XYZ em `Float32Array`, triângulos em `Uint32Array` e intervalos de índices por camada. Por padrão, as posições já estão no espaço local da cidade e `mesh.offset` vale zero. Carregue o setor vizinho também, pois a atribuição de cada construção usa o centro de seus limites.
- Para manter detalhes pequenos longe da origem, use `const mesh = collisionTile(world, tile, { relative: true })`. Os vértices ficam relativos ao centro do setor antes da conversão para `Float32Array`. Posicione o corpo estático uma única vez em `(mesh.offset.x, 0, mesh.offset.z)`. As cotas Y e os limites do setor permanecem no sistema da cidade.
- A colisão inclui terreno, pavimento, guias, paredes e planos principais dos telhados. Há uma opção `{ water: true }` para incluir os planos de água. Os marcos geram malhas próprias, inclusive a cúpula e a torre da Matriz. Para escalada, filtre ornamentos pequenos e selecione as faces de apoio adequadas à mecânica do jogo.
- `survey.access.floors()` percorre os triângulos de apoio dos marcos no térreo. Use `survey.access.on(andar)?.floors()` para outro nível. Cada item contém três vértices XYZ da cidade em ordem de face superior, para leitura. Para navegação, confira também as barreiras com `survey.canStand`, a altura livre e a inclinação máxima do personagem. Ruas e terreno pertencem a camadas próprias.
- Em `npm test`, raios verticais com descarte de faces traseiras conferem o centro de cada triângulo de apoio e as caminhadas guiadas em intervalos de até 10 cm nos dois sistemas de coordenadas. A tolerância de 1 mm mede a concordância interna entre piso e colisão. A precisão geográfica depende das fontes de cada trecho.
- Use `collisionTile(world, tile, { trunks: true })` para acrescentar troncos simplificados à camada `trunk`. A opção fica desligada por padrão. O teste de caminhada `survey.canStand` sempre consulta os troncos. Os índices em `tile.canopy` e `world.forest.near(x, z, raio)` podem ser negativos para árvores de jardins e de passeios. Passe cada índice diretamente a `world.tree(i)`. A função `trunkRadius(t)` retorna o raio aproximado em metros.
- A feira monta 105 bancas em uma camada separada. Para usar a avenida livre, aplique `city.setLayer('fair', false)` à cena e `survey.fair = false` a cada consulta de superfície. Gere os colisores dos setores com `{ fair: false }`. No GLB, o nó do conjunto tem `extras.key` igual a `feira`. O visualizador salva a escolha em `?feira=0` e volta a montar as barracas ao iniciar uma visita guiada a elas.
- Setores são múltiplos de 256 m. Para uma cena com física, gere colisores estáticos por proximidade e descarte-os ao sair da área. Evite gerar uma malha para a cidade inteira em cada quadro. Um controlador para terreno plano precisa ser adaptado para inclinações, quinas, degraus e contato com superfícies oblíquas.

- `sites(world).models` dá os marcos em lotes separados, cada um com uma chave em `guide`. Os intervalos `landmark` de `collisionTile` pertencem ao setor da origem de cada marco. Use `{ landmarks: false }` para omitir essas malhas. Para caminhar, `survey.floor` e `survey.canStand` reconhecem decks sobre a água e passagens no térreo. `world.building` continua consultando o contorno cadastrado, inclusive nas passagens.

### Coberturas, andares e pontos em 3D

Para voar sobre os marcos, use `survey.surface(x,z)`. Essa função consulta a malha construída, o pavimento e a água. Nos demais prédios, calcula o telhado paramétrico. `world.surface` continua disponível para consultar apenas a base cartográfica. `survey.inspect` traz o contorno de origem em `reference` mesmo quando o modelo especial o substitui e já não há um prédio genérico em `structure`.

- `survey.landmark(x,z,teto)` lança uma vertical descendente a partir de uma cota **local** opcional em metros. Devolve `undefined` fora dos marcos. O resultado contém `key`, `name`, `elevation` local, `degrees` em relação à horizontal, normal voltada para cima, `material`, `layer` e `triangle`. O índice da face corresponde ao lote de origem em `sites(world).models`, `.pool` ou `.glass`. Os lotes do GLB podem ser reordenados ou subdivididos por material.
- O índice de triângulos é compartilhado por mundo, construído sob demanda e inclui beirais, passarelas, pisos, móveis e piscinas. Folhas, redes e jatos de água não entram nessa consulta. Para escolher uma superfície caminhável, confira também o canal do piso e a colisão lateral.
- `survey.levelAt(x,y,z)` procura um andar elevado caminhável a menos de 38 cm do ponto e devolve uma chave ou a cadeia vazia para o térreo. Passe a chave a `survey.floor(x,z,andar)` e `survey.canStand(x,z,.285,andar)`. Os pontos de troca de piso estão em `survey.access.lifts`. Use `nav.lift` e `nav.changeFloor()` quando o visitante estiver em uma dessas saídas.
- O clique no navegador usa a interseção 3D. Em um marco, o GeoJSON exporta o ponto em longitude e latitude e guarda a cota estimada em `cota_modelo_m`, o vetor local em `xyz_local` e a inclinação da face em `inclinacao_face_graus`. A normal da face é orientada para o lado visível. Uma fachada vertical tem inclinação de 90°. Em superfícies horizontais o azimute da normal é indefinido. As alturas do modelo são separadas das coordenadas para evitar confusão com altitudes elipsoidais de GPS.

## Fachadas e ruas

`frontage(world, building)` retorna o ponto médio `x,z`, a tangente unitária `dx,dz`, largura, profundidade livre e azimute geográfico da normal exterior. A normal local é `(dz, -dx)`. A propriedade `edge` conta vértices a partir de zero no anel exterior original. `road` é o índice em `world.roads`. O valor −1 designa uma face para o pátio. Nos marcos específicos e arquivos sem a tabela opcional de frentes, o retorno pode ser `undefined`.

```ts
import { frontage, facadeView, activities } from 'lagoa-santa-3d'

const b = city.world.buildings.find(b => b.uid === '00e03df9-09a8-41de-a005-dccf89c8b20e')
if (b) {
  const f = frontage(city.world, b)
  const view = facadeView(nav.survey, b, nav.camera.aspect, city.streets.poles)
  if (f?.activity) console.log(activities[f.activity], '· estimativa de 2022')
  if (view) nav.go(view, false)
}
```

`nav` é um `Observer` da mesma cidade. O último argumento é opcional e ajuda a afastar a câmera dos postes. A vista usa o modo de caminhada e só existe quando há via e posição livre. O navegador aceita [um identificador em `?fachada=`](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?fachada=00e03df9-09a8-41de-a005-dccf89c8b20e). As colisões de edificações incluem um volume simplificado à frente das vitrines. Os expositores e toldos ficam fora dessa caixa. O volume medido do prédio considera sua envoltória sem os acessórios.

A camada `frentes` no GeoPackage usa segmentos em UTM 23S. `frentes.geojson` contém as mesmas linhas em longitude e latitude. A coluna `identificador` liga cada segmento a `edificacoes`. Os atributos incluem a orientação da face, a atividade provável em 2022 quando disponível e a URL de visita. As coordenadas `camera_E`, `camera_N` e `camera_H` são métricas. O azimute aponta para o norte geográfico a 0° e a inclinação positiva olha para cima. Em pátios a câmera fica em branco. `frentes.json` mantém os extremos e poses em coordenadas locais. O enquadramento de referência usa a proporção 1,6 e o visualizador recalcula a vista para a tela em uso.

`world.terrain.range(building)` fornece as cotas locais mínima e máxima sob a planta, inclusive ao longo de cada diagonal do relevo. A coluna `solo_alto_m` guarda a cota máxima já acrescida da altitude de origem. A exportação completa usa o módulo de geometria com Node.js. Ao executar só a etapa Python, os cálculos de fundação e topo usam os vértices exteriores e os dados de câmera ficam ausentes.

## Comércio

O catálogo funciona sem o visualizador. Use o mesmo leitor de arquivos de `loadWorld`, a partir da pasta pública. As posições usam o X e o Z locais, em metros.

```ts
import { loadDirectory } from 'lagoa-santa-3d'

const lojas = await loadDirectory(async path => {
  const response = await fetch('/lagoa/' + path)
  if (!response.ok) throw new Error(path)
  return response.arrayBuffer()
})
const origem = lojas.byCode.get('mercadao')!.view
const proximos = lojas.nearby(origem, 80)
const mercados = lojas.browse('BH', 'mercados', 'tudo', origem)
const fachadas = lojas.browse('', 'todos', 'fachada', origem)
for (const { shop, meters } of proximos) {
  console.log(shop.name, meters, shop.business.nivel)
}
```

`businessSectors` contém os códigos e títulos dos ramos. `browse` combina texto, ramo e filtro de origem (`tudo`, `foto`, `visual`, `recente`, `fachada` ou `3d`). Em `nearby`, a distância horizontal é até a referência. Há pontos aproximados e locais com várias fichas na mesma coordenada. Use `shop.business.roteiro` para vincular uma visita modelada. Evite atribuir uma marca à construção mais próxima automaticamente.

Para consultar o guia municipal use `business.guia` e `business.assunto_guia`. O campo opcional `business.imagens` reúne referências adicionais do tipo `Picture`. `recentPhoto(imagem, lojas.data.edicao)` considera fotos do local nos 24 meses até a edição. O filtro `fachada` ainda exige assunto `exterior` ou `conjunto`.

O ZIP GIS inclui a camada `comercio` no GeoPackage, em EPSG:32723, e o arquivo `comercio.geojson`, em longitude e latitude. O campo `nivel` informa a origem da posição. O campo `mapa` abre a ficha no visualizador. Consulte os [critérios e créditos](https://github.com/tarikdsm/mapa_lagoa_santa_3D/blob/main/docs/comercio.md) e `public/LICENCAS.txt` antes de distribuir os dados.

A camada `imagens_comercio` e o arquivo `imagens_comercio.geojson` trazem um ponto por referência visual e repetem a coordenada da ficha. Relacione `codigo_loja` com `comercio.id`. O campo `mes` em AAAA-MM segue o `tipo` (foto, publicação ou vídeo) e fica vazio quando o mês é desconhecido. `assunto`, `detalhe` e `fonte` permitem conferir o que foi visto. A posição representa o comércio, sem indicar onde estava a câmera. As imagens externas permanecem nos sites de origem.

## Postes

Use `streetLighting(world)` ou `survey.lighting` para obter a disposição usada pelo visualizador. As posições e os colisores aparecem mesmo com a câmera longe. A geometria de detalhe é carregada por proximidade. Os postes ornamentais feitos junto com as praças continuam nos marcos locais.

```ts
import { streetLighting, postInfo } from 'lagoa-santa-3d'

const lights = streetLighting(city.world)
const adjusted = lights.fixtures.filter(p => p.records > 0)
const example = postInfo(city.world, adjusted[0])
const posts = collisionTile(city.world, tile, {
  terrain: false, roads: false, buildings: false, posts: true, relative: true
})
```

- `fixtures` tem uma entrada por base. `records` conta quantos pontos municipais contribuíram para a posição ajustada. Zero identifica uma estimativa em lacuna ou caminho. `supports.near(x,z,r)` filtra por células. Teste a distância para recortar um raio exato.
- `postInfo(world,p)` devolve a base local em `x,y,z`, a altura da haste em `height`, a altura do braço em `armHeight`, o alcance horizontal em `reach` e o azimute geográfico em `bearing`. O segundo braço de um poste `dual` aponta na direção oposta. Os valores são estimativas da cena. A distância `station` é medida a partir do início do trecho modelado e `bank` representa o lado na direção dessa linha.
- `survey.canStand` bloqueia a base de cada poste. Na malha do jogo, a opção `posts: true` acrescenta a camada `post` de hastes tronco-cônicas. Braços, luminárias e fios ficam de fora. A malha de postes é opcional, como a de troncos de árvores.
- O GLB completo separa **Postes ajustados** e **Postes estimados** em grupos. Os modelos distantes dos marcos têm menos faces. O arquivo `cena.json` contém os totais em `lights`. A versão compacta omite os dois grupos. A simulação noturna está disponível no módulo para Three.js.
- A camada `postes` no GeoPackage traz a origem de cada base em `origem`, a contagem em `registros_ip`, a posição em UTM 23S e a cota estimada com a referência de altitude da cidade. Os mesmos postes estão em `postes.geojson` e em coordenadas locais em `postes.json`. Veja o [método](pesquisa.md#iluminação-das-vias).

## Carros

`parking(world)` e `survey.parking` devolvem a mesma lista `cars` e o índice espacial `index`. Use `parkingId(c)` para relacionar a posição ao campo `id` de um colisor ou ao nó correspondente do GLB. A chave identifica uma distância ao longo da via nesta edição do mapa.

- `carPoint(c, s, h, t)` transforma um ponto do referencial local do carro em XYZ da cidade. As distâncias positivas seguem para a frente, para cima e para a direita. `vehicleTypes[c.type]` fornece as dimensões em metros. `wheels` guarda o centro e o contato de cada roda já corrigidos pela suspensão.
- `carClearance(c, x, z)` dá a distância em planta até o retângulo da carroceria. Um valor negativo indica sobreposição. A caminhada considera essas barreiras por padrão.
- `city.setLayer('cars', false)` oculta os carros de rua. Defina também `survey.cars = false` na simulação para permitir passagem. O visualizador já sincroniza as duas opções em **Camadas** ou com `?carros=0`.
- `collisionTile(world, setor, {cars: true})` inclui a camada `car`, com um sólido fechado de 20 triângulos por veículo. Cada carro pertence ao setor de sua origem. Deixe a opção desligada para usar veículos próprios.
- O GLB agrupa os carros de rua em **Carros de rua**. As instâncias compartilham carrocerias por tipo e cor. Cada nó tem quatro rodas filhas com deslocamentos próprios. Os carros dos pátios específicos dos marcos fazem parte do mobiliário local e não entram nessa lista.

## Cobertura do solo

Ao clicar em terreno livre, o visualizador mostra a cobertura predominante estimada e salva os três pesos em `pesos_visuais` no GeoJSON. Em passarelas e edifícios, consulte a geometria e o nível de circulação para distinguir superfícies sobrepostas.

```ts
const info = survey.inspect(453, -2003)
if (info.cover) {
  const { vegetation, earth, paving } = info.cover
  console.log(vegetation, earth, paving)
}
```

`survey.inspect(x,z).cover` só fornece a mistura em terreno sem água, construção, marco ou pavimento na consulta. Para acessar diretamente o campo interpolado, use `world.cover?.at(x,z)`. Os pesos somam 1. A função devolve `undefined` em células de água ou fora do mapa. Bases anteriores sem a camada continuam legíveis. A interpretação visual do satélite não define por si só a aderência ou a capacidade de circulação de um veículo.

O raster `GIS/Cobertura-4m.tif` contém três bandas na ordem vegetação, terra e piso construído. Divida os valores por 15. O código 255 indica ausência de dado em água. São 2.240 × 1.344 células de 4 m, com a primeira linha ao norte e o centro inicial em E 611970 m e N 7830398 m, EPSG 32723. A imagem multiespectral que orienta essa estimativa tem resolução de 8 m.

Em `public/data/cobertura.bin.gz`, cada byte descompactado contém os pesos de vegetação nos quatro bits superiores e de terra nos quatro inferiores. O peso do piso é o restante até 15. A cor de fundo segue incorporada ao GLB. O navegador e o módulo Three.js acrescentam capim em 3D nas qualidades média, alta e ultra, enquanto as camadas de vegetação, terreno e detalhe estiverem ativas. A geometria temporária das folhas fica fora da colisão.

## Câmeras e roteiro

A biblioteca expõe `featured`, `itinerary`, `guide` e `nearestStop`. Para posicionar o observador no ponto cadastrado, use `nav.go(itinerary[0].place.view, false)`. Os marcos podem ter várias vistas. A chave `key` liga o marco à descrição, à fonte e às condições de acesso no modelo.

O GLB contém câmeras de perspectiva no grupo **Câmeras**. Cada nó traz `id`, `key`, `order`, `mode`, `access`, `link` e `source` em `extras`. O arquivo `GLB/cena.json` e a lista `GIS/vistas.json` guardam as mesmas poses, com posição local `eye`, rotação em quaternion na ordem XYZW e campo de visão vertical em graus. As câmeras olham no sentido do eixo −Z local. A camada `vistas` do GeoPackage e o arquivo `vistas.geojson` contêm os pontos visitados. Em órbita, esse ponto é o foco, enquanto `camera_E`, `camera_N` e `camera_H` dão a posição do observador. A ordem 0 identifica uma vista fora da sequência automática.

O parâmetro opcional `minHFov` de `View` define uma largura angular mínima em graus. Chame `observer.resize(largura, altura)` na montagem e sempre que o tamanho mudar. Em telas estreitas, o observador amplia o campo vertical até 99°. O ajuste termina quando o visitante muda manualmente o ângulo de visão. O GLB usa o campo vertical original.

### Caminhadas contínuas

`circuits(world)` retorna os circuitos das orlas e os trajetos guiados. Em cada `Ride`, `path` e `distance` descrevem a linha horizontal no sistema local e a sua distância acumulada em metros. Nos trajetos com `walk`, use `walkPose(ride, survey, metros)` para obter a posição dos olhos e a orientação `yaw, pitch` em radianos. O piso, as curvas e as rotações do olhar podem ser examinados sem WebGL.

A caminhada `hotellund` cruza uma escada. `walkPose` devolve o nível corrente em `level`. Para consultar apenas o piso, use `walkLevel(ride.walk, metros)` e passe o resultado a `survey.floor` e `survey.canStand`. No Hotel Lund, `''` identifica o térreo e os degraus e `piso-lund` identifica o patamar e os três ambientes superiores. O `Observer` faz a troca ao subir ou descer. Para um controle próprio, consulte `survey.access.cross(x,z,novoX,novoZ,level)` a cada pequeno deslocamento e valide o piso de destino antes de aceitar a nova posição.

Para reproduzir uma caminhada, use `nav.startRide('matriz')`, atualize com `nav.update(dt, neutral)` e controle com `nav.seek(metros)` ou `nav.togglePause()`. `nav.finished` sinaliza o fim de um trajeto aberto. Os circuitos das lagoas se repetem. A troca `nav.setMode('walk')` conserva o piso elevado. Os parâmetros `trilha`, `trecho` e `pausa` permitem abrir uma etapa pelo link público.

Na Praça da Bíblia, use `nav.startRide('biblia')` e `nav.seek(113.06)` para olhar para a bandeira a partir da diagonal sudeste. O tecido e a vegetação seguem o tempo em segundos fornecido a `city.update`. Mantenha esse relógio em andamento mesmo com a caminhada pausada para que o vento continue. A animação da bandeira ocorre a até 850 m do mastro. Ela atualiza apenas a região dos atributos de posição e normal correspondente ao tecido. A malha para colisão exclui o tecido e as folhas, mas mantém a base, o mastro e os troncos.

### Usar uma caminhada do GLB

Escolha a câmera **LS_Walk** e uma animação. **LS_floriano** passa pelo chafariz, **LS_socorro** entra na capela e **LS_estadio** vai da Rua João Pinheiro até a arquibancada. Todas as caminhadas usam essa câmera. Reproduza uma por vez. Os clipes preservam as curvas, a velocidade de cada trecho, a altura suavizada nos degraus e os movimentos do olhar. A iluminação dinâmica e o movimento da água são recursos do navegador da cidade.

**LS_biblia** inclui a volta pelo passeio da praça. A bandeira do GLB é estática, com duas malhas de triângulos sobrepostas, normais opostas e letras orientadas para a leitura em cada face. Preserve o descarte de faces traseiras do material `Bandeira nacional` ao importar para o motor.

No Three.js, use a cena devolvida pelo GLTFLoader. O exemplo parte de um GLB já carregado em `gltf`. A interpolação entre quadros segue os [canais de animação do glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#animations).

```js
const walker = gltf.scene.getObjectByName('LS_Walk')
const clip = gltf.animations.find(item => item.name === 'LS_floriano')
const mixer = new THREE.AnimationMixer(gltf.scene)
const action = mixer.clipAction(clip).setLoop(THREE.LoopOnce, 1)
action.clampWhenFinished = true
action.play()
walker.aspect = renderer.domElement.width / renderer.domElement.height
walker.updateProjectionMatrix()
// No laço de renderização, com delta em segundos
mixer.update(delta)
renderer.render(scene, walker) // A cena deve conter gltf.scene e as luzes.
```

O catálogo `walks` de `GLB/cena.json` relaciona cada `clip` ao identificador de percurso `id`, ao marco `key`, ao nível inicial `level` e ao link público. Se houver trocas de piso, o campo `storeys` contém pares `{at,level}`, válidos a partir da distância horizontal `at`, em metros. Ao retornar a um trecho anterior, considere a última entrada cuja distância não exceda a posição atual. A lista `cameras` mantém as vistas fixas. A câmera móvel aparece em separado nos clipes.

Os dois percursos da encosta leste, `topo` e `crista`, incluem `stages` em `circuits(world)` e no catálogo dos clipes. Cada etapa fornece o nome em `label` e a distância em planta desde o início em `at`, em metros. Para retomar uma etapa no jogo, use `observer.startRide('topo')` e `observer.seekStage(4)`. Para reproduzir a mesma tomada em GLB, localize a posição em `metres` e divida o índice por `fps`. A câmera reduz a velocidade em curvas. A distância percorrida em metros não varia de forma linear com o tempo.

### Reaproveitar os trajetos e as cotas

A camada `caminhadas` do GeoPackage e `caminhadas.geojson` guardam as linhas horizontais e as cotas mínima e máxima do piso. Incluem interiores e propriedades privadas reconstruídos para a cena. São trajetos virtuais.

Em `GIS/caminhadas.json`, cada elemento de `tracks` traz o mesmo catálogo em `info` e o traçado local `path` em pares XZ. Os demais vetores usam o mesmo índice de quadro `i`, começando em zero. O instante em segundos é `i / info.fps`.

| Campo | Leitura no quadro i |
| --- | --- |
| `eyes` | Três valores a partir de `3*i`, posição XYZ dos olhos em metros locais |
| `rotations` | Quatro valores a partir de `4*i`, quaternion XYZW da câmera |
| `metres[i]` | Distância horizontal percorrida desde a primeira posição |
| `floors[i]` | Y local do piso sob os pés, antes de suavizar a altura dos olhos |

Some a origem vertical de 738 m ao piso para obter a cota do modelo. Para posicionar um personagem entre amostras, consulte `survey.floor(x,z,level)` no nível indicado. As malhas de colisão mantêm a alvenaria das fontes e ignoram a água decorativa.

## Ciclo de vida

Use `city.update(segundos, camera.position, qualidade)` com `low`, `medium`, `high` ou `ultra`, seguido de `city.prepare(renderer,camera)` para sombras e reflexos. A raiz deve ficar sem rotação, escala ou deslocamento. Use uma PerspectiveCamera sem transformação herdada. `city.setWeather(tempestade, noite)` aceita valores de 0 a 1. `city.setHour(horaDecimal)` simula a iluminação diurna. `city.setContours(true)` exibe isolinhas. Ao sair, pare o ciclo e chame `city.dispose()`. Libere também a física criada pela aplicação hospedeira.

Para distribuir a cena, mantenha os créditos visíveis do [OpenStreetMap](https://www.openstreetmap.org/copyright), as [atribuições das demais fontes](https://github.com/tarikdsm/mapa_lagoa_santa_3D#dados-e-créditos) e o acesso à base vetorial derivada. As 16 fotos são de Túllio via Panoramax sob CC BY-SA 4.0. O arquivo `public/LICENCAS.txt` acompanha o pacote.
