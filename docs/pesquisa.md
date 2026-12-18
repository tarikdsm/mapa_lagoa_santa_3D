# Lagoa Santa em 3D · fontes, método e precisão

Pesquisa e consulta de dados em 17 e 18 de dezembro de 2026. [Abrir o mapa](https://tarikdsm.github.io/mapa_lagoa_santa_3D/) e [ver o trecho da MG-010](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=mg).

## A área representada

O retângulo tem 8.960 m de oeste a leste e 5.376 m de norte a sul, totalizando 48,16896 km². Ele engloba a Lagoa Central e a área urbana em torno dela. O horizonte estende o relevo para dar continuidade à paisagem. Só a parte interna tem o conjunto completo de geometria urbana.

| Referência | Valor adotado |
| --- | --- |
| Sistema horizontal | WGS 84 / UTM 23S, EPSG 32723 |
| Limites em metros | E 611968 a 620928, N 7825024 a 7830400 |
| Origem local | E 616448, N 7827712, H ≈ 738 m |
| Eixos | X para leste, Y para cima, Z para sul |
| Malha principal | 1.121 × 673 amostras, passo 8 m, diagonal NO–SE |
| Escala vertical | 1 unidade = 1 metro, sem exagero vertical |
| Imagem de contexto | CBERS-4A WPM, 23/07/2026, pixel de 2 m |
| Altitude do terreno condicionado | Aproximadamente 708 a 956 m |
| Direções | A cena usa o norte da grade. O inspetor converte o azimute das ruas para norte geográfico. A diferença é próxima de 0,37° no centro. |

As coordenadas GPS são convertidas pela projeção. Coordenadas com seis casas decimais ajudam a encontrar o mesmo ponto. Essa quantidade de dígitos não expressa uma precisão física de centímetros.

## O que existe em Lagoa Santa

A [Prefeitura contratou em 2022 um levantamento aerofotogramétrico](https://www.lagoasanta.mg.gov.br/attachments/article/8788/CONTRATO%20-%20072-2022.pdf#page=14) com previsão de ortofotos urbanas de 10 cm, modelos de terreno e superfície e curvas de nível de 1 m para a escala 1:2.000. Isso indica a existência de uma fonte potencialmente melhor para os desníveis urbanos. O contrato especifica os produtos. Não confirma a sua disponibilidade para redistribuição.

O [catálogo geográfico municipal](https://geo.lagoasanta.mg.gov.br/server/rest/services) expunha serviços e referências a ortofotos na consulta. Não foi identificado um pacote completo do MDT municipal com permissão clara para reutilização no jogo e no repositório público. A [IDE-Sisema](https://geoportal.meioambiente.mg.gov.br/) e os levantamentos regionais da [RMBH](https://www.agenciaminas.mg.gov.br/noticia/regiao-metropolitana-da-capital-tera-mapeamento-em-3d-53350) são referências complementares. O modelo distribuído não inclui os mosaicos municipais.

A localização do Marco Zero é verificável na [Lei Municipal 5.487/2025](https://www.lagoasanta.mg.gov.br/legislacao-leis/category/973-leis-2025?download=32407%3Alei-n-5-487-de-13-de-janeiro-de-2025&start=140#page=1). O par −19,6280166, −43,8880824 corresponde a X ≈ 140,88 m e Z ≈ −1.589,47 m. O teste de projeção também verifica o ponto −19,651771, −43,9077683 da MG-010. O enquadramento de destaque avança cerca de 5,4 m sobre o eixo para mostrar a fachada e o canteiro.

A arquitetura usa como referências públicas a [Matriz e o Centro](https://www.lagoasanta.mg.gov.br/turismo-cultura-o-que-conhecer/centro?showall=1), as [capelas históricas](https://www.lagoasanta.mg.gov.br/turismo-cultura-o-que-conhecer/capelas-historicas?showall=1) e a [orla](https://turismo.lagoasanta.mg.gov.br/index.php/orla-da-lagoa-central/). Os detalhes são geometrias desenhadas para a cena. Portas, toldos, placas, ferragens e coberturas têm dimensões estimadas.

## Experiências em outras cidades

| Projeto | Aplicação aqui |
| --- | --- |
| [Streets GL](https://github.com/StrandedKitty/streets-gl) | Mostra como usar vetores do OSM para gerar uma cidade navegável no navegador e detalhar objetos por proximidade. |
| [Worldhood](https://github.com/worldhood/worldhood) | Experimentos com exploração em escala humana e dados urbanos, inclusive de Helsinque. A cena de Lagoa Santa usa uma malha comum para observador, solo e vias. |
| [City Sample, Epic Games](https://dev.epicgames.com/documentation/unreal-engine/city-sample-project-unreal-engine-demonstration) | Referência de divisão do cenário em setores e uso de diferentes níveis de detalhe para os objetos. |
| [GlobalBuildingAtlas](https://github.com/zhu-xlab/GlobalBuildingAtlas) | Alternativa global para alturas e sólidos simples. A restrição de uso não comercial dos dados limita sua adoção em projetos de terceiros. Nenhum desses dados foi incorporado. |

Esses trabalhos serviram como referências de abordagem. O código e as malhas da cidade foram construídos neste projeto.

## Produção do mundo

Há [ajustes locais com referências arquitetônicas](lugares.md). A Praça Dr. Lund usa cotas de projeto, com interpolação de transição para o entorno. As superfícies elevadas, a arquibancada, as escadas e os píeres integram as malhas das construções. Os arquivos de terreno de 8 m contêm a superfície de apoio. A nuvem de alturas de copa é ajustada nos jardins modelados individualmente.

1. **Vias e água.** Extração do [OpenStreetMap, Sudeste](https://download.geofabrik.de/south-america/brazil/sudeste.html) de 16/12/2026. O gerador preserva os nós centrais dos traçados e interpola os intervalos com curvas cúbicas. Antes da quantização, limita a diferença lateral para o segmento original a 45 cm. As coordenadas vetoriais guardam décimos de metro, e a malha do pavimento guarda centímetros. Larguras sem etiqueta usam a categoria e o número de faixas. A ciclovia e o calçadão são deslocamentos estimados do eixo da Avenida Getúlio Vargas. O [ajuste das margens](../tools/margens.py) parte do vetor e estima, a cada 2,5 m, a transição entre solo e água na cena do INPE. Para cada lagoa, estima-se a cor típica da água longe da margem. A busca ao longo da normal fica limitada a 7 m na Central e 18 m em Olhos d’Água. A otimização penaliza mudanças bruscas e aproximações das vias. Ruído, sombras, copas e variações do nível da água limitam a precisão. A margem da Central passou de 181 para 578 vértices. Em Olhos d’Água passou de 22 para 206, com área modelada de 91.792 m².
2. **Terreno.** A fonte principal é o [GEDTM30 v1.2](https://portal.opentopography.org/datasetMetadata?otCollectionID=OT.082025.4326.1), de Ho e Hengl, 2025, distribuído pelo OpenTopography, com espaçamento de um segundo de arco. O ajuste inclui interpolação cúbica, filtragem suave e uma solução de mínimos quadrados para a inclinação transversal do pavimento. A grade de 8 m dá continuidade à geometria. Detalhes menores que a resolução da fonte continuam incertos. O [Copernicus DEM GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) fornece a paisagem distante e uma comparação independente da superfície, que também contém vegetação e construções.
3. **Orla e pavimento.** Cada lagoa tem um plano. Para a Central foi adotada a cota de referência de aproximadamente 738 m a partir do produto de superfície. Um corredor suavizado acompanha o perfil longitudinal da orla. A malha se ajusta à borda vetorial nos cruzamentos com as diagonais do terreno. Os triângulos de pavimento são recortados sobre essas mesmas faces, inclusive nos entroncamentos. A geometria sob a água é apenas suporte numérico. A profundidade não foi deduzida. Pequenas pontes e passagens podem acompanhar o terreno sem tabuleiro separado.
4. **Edificações.** A base da [Overture Maps Foundation](https://docs.overturemaps.org/guides/buildings/) de 16/12/2026 forneceu contornos do OpenStreetMap, Google Open Buildings e Microsoft ML Buildings. O processamento remove duplicações, recorta conflitos e preserva pátios. As lacunas receberam 611 contornos inferidos da presença orbital e três aproximações locais no cruzamento da MG-010. O total é de 30.251 estruturas modeladas. Um galpão pode ser subdividido em várias coberturas, e imóveis vizinhos podem formar um polígono único.
5. **Volumes.** De cada polígono com suporte suficiente, o gerador toma o percentil 70 de alturas válidas do [Open Buildings 2.5D Temporal V1](https://sites.research.google/gr/open-buildings/temporal), ano de 2023. O produto vem de Sentinel-2 e tem resolução efetiva de 4 m. A máscara exige presença de pelo menos 0,32, altura de pelo menos 2,1 m e quatro células reamostradas cobrindo ao menos 12,5% da projeção. Há 25.711 alturas orientadas por esse produto, uma por informação explícita e 4.539 estimadas por regras locais. A fundação acompanha as cotas baixas e a cobertura tem uma folga mínima sobre o lado alto da implantação. Planos inclinados se encontram em cumeeiras recortadas pelo polígono. A tipologia do telhado é inferida. O volume calcula a integral da diferença entre telhado e solo acima da fundação, sem preencher os pátios. A cúpula da Matriz usa amostragem aproximada.
6. **Imagem e vegetação.** O [CBERS-4A WPM, INPE](https://data.inpe.br/bdc/stac/v1/collections/CB4A-WPM-PCA-FUSED-1/items/CBERS4A_WPM_PCA_RGB321_20260723_200_138) foi recortado, registrado e corrigido em cor. O visualizador alterna a cena com essa imagem drapeada na mesma malha. A cor do chão reduz sombras duplicadas. Do [mapa de altura de copas CHMv2](https://registry.opendata.aws/dataforgood-fb-forestsv2/) extraíram-se 68.797 máximos locais depois de afastar troncos de vias, construções e água. O valor é uma estimativa de copas, não uma contagem botânica. Os produtos são de datas diferentes.
7. **Uso e rua.** O [CNEFE 2022 do IBGE](https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/Censo_Demografico_2022/Arquivos_CNEFE/CSV/Municipio/31_MG/3137601_LAGOA_SANTA.zip) apoia a classificação por concentração de estabelecimentos e ajuda a escolher qual parede deve receber a entrada. Postes, carros, fiação, palmeiras, calçadas e marcações são cenográficos, exceto onde há feição mapeada correspondente.

## Fachadas e ladeiras

**Qual parede dá para a rua?** O gerador [frentes.py](../tools/frentes.py) examina as paredes externas com pelo menos 2,5 m. Ele compara a direção da face com a tangente local do eixo viário e desconta metade da largura da rua. Testa três linhas até a borda da via, uma central e duas afastadas 36 cm. Outras construções, alas da própria edificação e águas podem bloquear a aproximação. O teste no mapa verifica espaço geométrico. Portões, muros e permissões de passagem exigem conferência no local.

**Como se estima a atividade?** A [apresentação do IBGE](https://agenciadenoticias.ibge.gov.br/media/com_mediaibge/arquivos/3026e54d4716c1c515f3ef1dcb3ac9dd.pdf#page=48) e as [notas metodológicas](https://www.ibge.gov.br/biblioteca/visualizacao/livros/liv102091.pdf#page=17) orientam a leitura do cadastro. Usamos registros do nível de georreferenciamento 1. O nome normalizado da rua e o lado do eixo precisam coincidir. Repetimos o cálculo após deslocar cada ponto em 2 m para oito direções. A mesma parede deve vencer pelo menos seis vezes e nenhuma outra edificação pode ganhar uma das comparações. Esse filtro testa a estabilidade da associação. Ele não mede a precisão do GPS.

Os registros residenciais ajudam a escolher o lado da entrada e evitar vitrines em casas. Para estabelecimentos, a espécie e termos na descrição permitem inferir uma categoria ampla. As exportações omitem nomes de titulares, números de porta, identificadores e coordenadas dos registros do Censo. A base contém 238 associações de atividade. Um contorno recebeu arquitetura própria e uma frente ficou atrás da [lanchonete da Florença](comercio.md#florença-e-as-lojas-da-calçada-ondulada). Restam 236 frentes com essa indicação na cena. As demais lojas genéricas usam decoração ilustrativa. Obras e mudanças de uso posteriores ao Censo podem alterar bastante a rua, a exemplo da [revitalização da entrada da cidade anunciada em 2026](https://www.lagoasanta.mg.gov.br/sdu-noticias/11859-prefeitura-inicia-obras-de-revitalizacao-da-entrada-de-lagoa-santa).

**O que entra na cena?** Dos 30.251 contornos, 22.778 receberam via e 7.445 receberam uma face para o pátio. Em 28 faltou espaço. A camada de fachadas omite 81 dessas frentes em contornos especiais, substituídos ou encobertos por outro prédio. Sobram 22.702 frentes para vias e 7.440 para pátios. A profundidade livre é testada por faixas até 12 m e respeita prédios, lagos e pistas. O visor procura uma posição de caminhada em ambos os lados da via, dá preferência à calçada e verifica a linha de visão. Vegetação, mobiliário e o próprio relevo ainda podem ocultar parte da fachada. A comparação externa envia posição e ângulo ao Google Maps. As imagens do Street View permanecem naquele serviço.

**Como o relevo afeta o telhado?** Os extremos da implantação incluem os cantos dos anéis, os vértices da malha no interior e os cruzamentos das bordas com as três direções das arestas do terreno. O modelo situa a fundação 70 cm abaixo da cota mínima. Para coberturas comuns, o topo fica na altura de referência sobre o centro ou pelo menos 2,18 m acima da cota mais alta. Ao escolher a inclinação, o gerador reserva 2,26 m sob o beiral das coberturas inclinadas. Onde falta altura, reduz a inclinação até usar um plano. Essas folgas fazem parte da construção do cenário.

### Três acessos na Nilo Figueiredo, 2563

A [cobertura do posto](https://www.openstreetmap.org/way/238998842) e o prédio do [Hotel Lund e da FarMelhor](comercio.md#hotel-lund-farmelhor-e-boca-do-rancho) formam dois eixos distintos. Os contornos de referência dão direção e posição aproximadas. Não obtivemos ortofoto municipal dessa quadra. Os detalhes da entrada seguem as fotografias disponíveis.

A superfície do pátio e o passeio têm inclinações próprias, com transição gradual para a malha de 8 m. A [correção](../tools/patrimonio.py) altera 25 vértices em valores de −43 a +64 cm e preserva os eixos viários. A escada tem 22 degraus, altura total de 3,958 m e projeção de 6,138 m. Essas dimensões são de projeto do modelo. Na subida e na descida, uma linha na borda do patamar troca o nível de colisão. A passagem fica livre por baixo das outras salas.

### Mostruário na João Daher, 755

A [loja de móveis](comercio.md#renata-móveis) ocupa o primeiro volume, de 24,3 × 12,5 m, orientado pelo alinhamento das duas quinas e pela cumeeira da ortofoto. O galpão por trás continua separado. A vitrine fica acima da descida lateral e o piso plano se liga à rampa de entrada. O material de MDF das peças reproduz a variação suave da lâmina. As [fontes das medidas e referências visuais](comercio.md#renata-móveis) distinguem foto externa, dimensões publicadas e planta estimada.

### Pátio do Centro Empresarial Rubão

Na [quadra da João Daher](comercio.md#centro-empresarial-rubão), dois polígonos ocupavam o espaço de uma só cobertura de cerca de 15,3 × 24,5 m. A pista sob ela recebe uma inclinação estimada de 2,8% transversal e 1,4% longitudinal no trecho central. O ajuste `posto_rubao` em [patrimonio.py](../tools/patrimonio.py) muda em até 32 cm a altura de 17 vértices da grade de 8 m. A transição preserva a ligação às ruas e a via de serviço. Os contornos do galpão da autopeças e da frente da galeria deram lugar a salões com entradas distintas. O telhado ao fundo do último módulo marca uma dependência anexa. Assim, a rua não indica uma segunda vitrine atrás da parede. As barreiras das bombas, prateleiras, degraus, corrimãos e portões estão no mesmo sistema de consulta da caminhada.

### Mart Minas e a Rua Mauro Caiana

O [edifício da João Daher](comercio.md#mart-minas) tem uma mudança de cota de cerca de 5,5 m entre os acessos na avenida e os fundos junto à rua diagonal. O salão fica no nível local 47,55 m, cerca de 785,55 m de altitude no referencial aproximado do mapa. A laje retangular se prolonga em trapézio até os fundos e o nível baixo recebe portas de serviço fechadas. Os testes percorrem a rampa, os corredores, os dois lados dos caixas e os seis degraus até a calçada. Os carros do recuo usam a inclinação das rodas no terreno e pertencem ao modelo da loja.

### Ilha do Posto Preferido

Na [imagem aérea da ilha entre as duas pistas](https://geo.lagoasanta.mg.gov.br/server/rest/services/gisdb_sde_PM_LAGOA_SANTA_ORTO_7828_614_Rev_01/MapServer), a cobertura tem aproximadamente 10 × 29,4 m. O relevo regional distribuía o desnível entre as pistas por todo o pátio, com mais de 13% de inclinação transversal no miolo. O [ajuste local](../tools/patrimonio.py) envolve 116 vértices e concentra a transição junto ao muro oeste. Para o piso da pista adotei 2,6% no sentido do comprimento e 2,2% de queda para a direita na vista de chegada pelo sul. Estes valores são hipóteses construtivas. As pistas preservam cotas distintas. A [verificação](../tests/sites.test.ts) percorre as passagens nos dois sentidos e confere a folga entre piso e terreno.

### Trecho comercial da Getúlio Vargas

Junto aos restaurantes, o ajuste da margem e da ciclovia produzia uma sucessão de lombadas artificiais nos triângulos de 8 m. O perfil transversal estimado em `orla_gastronomica` altera 81 vértices, com uma transição nas extremidades. Do lado da água, o cálculo permite baixar o solo e preserva a margem. No eixo de 127 m, com uma amostra a cada 13 cm, o máximo da inclinação longitudinal absoluta caiu de 9,53% para 0,83%. O máximo sobre o limite da Lagoa Central continua cerca de 1 cm abaixo do espelho. As medidas descrevem a malha calculada.

## Iluminação das vias

O [cadastro de iluminação de abril de 2024](https://www.lagoasanta.mg.gov.br/attachments/article/10487/ANEXO%207%20-%20Resumo%20cadastro%20IP%20L%20Sta%2004-2024.pdf) relaciona 17.050 pontos de luz no município. O [estudo do projeto Lagoa Santa 360, seção 3.1](https://projeto360.lagoasanta.mg.gov.br/storage/documentos/wVvrZf2YMCo4yx8jGQgBhsPm5U4EGake7WRKUuGJ.pdf#page=30) já considera 19.063. O cenário usa a edição com coordenadas por rua de 2024. Uma luminária pode compartilhar suporte com outra. A distância entre o ponto cadastrado e o eixo de uma rua também depende da precisão do GPS e do traçado no OpenStreetMap.

1. [A extração](../tools/luzes.py) verifica a soma SHA-256 do PDF e a presença das 17.050 linhas. Normaliza os separadores decimais e os sinais das coordenadas no quadrante sudoeste e aplica o recorte em UTM. Restam 10.344 registros.
2. A associação considera o nome da rua e a distância à margem estimada de uma pista próxima. Em 9.318 casos foi possível escolher uma via. Nas posições ambíguas próximas do eixo, a distribuição local ajuda a escolher a margem. Os registros da mesma margem em até 4,15 m de extensão formam 8.859 bases candidatas. A cena recebe o índice da via, a distância ao longo dela em decímetros, o lado e o número de registros associados.
3. [A montagem](../src/world/lighting.ts) ajusta as bases às calçadas e aos canteiros. Se houver conflito com uma pista, parede, vitrine, tronco, passagem, marco ou outro poste, tenta mover a base até 2,85 m ao longo da mesma margem. As posições ainda incompatíveis são descartadas. Restam 8.273 bases associadas a 8.700 registros. Outras 1.539 são estimativas em lacunas e caminhos. A contagem exclui os ornamentos específicos das praças, como os oito postes de jardim da Praça da Bíblia.

O tom quente se inspira na premissa de 3.000 K da seção 3.3.4 do [estudo de engenharia](https://projeto360.lagoasanta.mg.gov.br/storage/documentos/wVvrZf2YMCo4yx8jGQgBhsPm5U4EGake7WRKUuGJ.pdf). O efeito no [visualizador](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?modo=caminhada&lat=-19.640640&lon=-43.888067&rumo=310.03&inclinacao=4&campo=62&hora=19.56) usa a tangente da via, a altura sobre o terreno, a direção da superfície e a distância aos pontos de luz. Formatos, braços, cores, alturas e fios são ilustrativos. A iluminação serve à exploração virtual e não expressa iluminância medida ou condições atuais de uma via.

## Estacionamento

As silhuetas são projetos originais. Para conferir a escala, usei as dimensões de compactos em [ficha técnica da Stellantis](https://www.media.stellantis.com/br-en/download-model-document/81#page=3) e no [manual do Polo](https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-novo-polo/my25/polo_br_25B_5B1_POL_66.pdf#page=298). O hatch tem 3,77 m. O sedã e a perua têm 4,39 m. As posições são cenográficas. Não indicam vagas legais, placas ou veículos reais.

O [posicionamento](../src/world/parking.ts) reserva cruzamentos, travessias, pontos de ônibus, passeios guiados e acessos. A [suspensão](../src/world/vehicle.ts) ajusta o plano do chassi à elevação dos dois eixos e dos dois lados. Cada roda compensa o restante no seu ponto de apoio. Em mudanças de inclinação bruscas, o algoritmo descarta o candidato se o deslocamento ultrapassar 4,2 cm. O [teste](../tests/parking.test.ts) confere os pneus e as extremidades no asfalto, os sólidos de colisão e o retorno por link.

## Cobertura do solo

O [gerador](../tools/cobertura.py) combina a imagem colorida da cena de 23/07/2026 com as [bandas 3 e 4 da mesma passagem do CBERS-4A WPM](https://data.inpe.br/bdc/stac/v1/collections/CB4A-WPM-L4-DN-1/items/CBERS_4A_WPM_20260723_200_138_L4). A [câmera WPM](https://data.inpe.br/dados/cbers-4a/) oferece dados multiespectrais a 8 m. A imagem RGB usada no mapa resulta da fusão com a banda pancromática a 2 m.

Em seis subáreas, a correlação do detalhe da banda vermelha com a imagem RGB já registrada deu o mesmo deslocamento adicional de −2 m em E e −2 m em N. Aplicamos a mesma translação às duas bandas, amostradas em conjunto. A diferença normalizada `(B4 − B3) / (B4 + B3)` indica o contraste entre infravermelho próximo e vermelho. O produto [L4-DN](https://data.inpe.br/bdc/stac/v1/collections/CB4A-WPM-L4-DN-1) fornece números digitais. Os limiares visuais valem para esta cena. Medições de reflectância ou de saúde das plantas exigem calibração própria.

O contraste, a cor avermelhada do solo, a altura das copas e a proximidade de construções orientam a mistura de vegetação, terra e piso construído. Os pesos são estimativas visuais, sensíveis à estação, à sombra e às datas das fontes. As vias, os lagos, os prédios e os pisos desenhados têm geometrias próprias. A camada não delimita lotes nem mede a impermeabilização.

O mapa de cores e os pesos são gravados por `tools/cidade.py`. Para refazer só essa etapa com o arquivo de cidade e as amostras existentes, execute `python tools/obter.py nir` e `python tools/cobertura.py`. A imagem de comparação `cbers.webp` permanece separada. Veja o [formato dos pesos](integracao.md#cobertura-do-solo).

## Volta de Olhos d’Água

O [traçado de 1,92 km](../tools/olhos.py) acompanha os trechos do OpenStreetMap 1018654412 e 1018654413 e o caminho 808090435. Na Avenida das Palmeiras e nas ruas sem eixo de pedestre, foi aproximado pelo deslocamento lateral da via e por conexões interpretadas sobre o CBERS. A pista é modelada com 2,35 m de largura. O [parecer municipal 088/2026, páginas 40 a 47](https://www.lagoasanta.mg.gov.br/codema-pautas-reunioes?download=38839%3A2026-10-16-40a-re#page=40) documenta o caminho entre as árvores, as luminárias e a academia. A posição dos equipamentos e a largura da pista são estimativas. O circuito tem uma linha própria no GeoPackage e usa o mesmo piso do passeio no navegador. A extensão não é somada às vias da cidade para evitar duplicar trechos mapeados.

## Topo do Mundo e relevo das estradas

A [camada municipal Trajetos Turismo](https://geo.lagoasanta.mg.gov.br/server/rest/services/Hosted/Trajetos_Turismo/FeatureServer/0) identifica o percurso 4, Trilha Topo do Mundo, com 3.681,04 m. A visita liga os eixos OpenStreetMap 182603828, 756295736, 182609067, 1049389656 e 182612611. Um [traçado interpretado](../src/world/topo-plan.json) de cerca de 550 m liga a bifurcação à crista. O modelo usa a referência do município, a cena CBERS de julho de 2026 e curvas arredondadas para a caminhada. A largura aproximada de 1,8 m, as irregularidades da terra e o cascalho são escolhas da cena. O caminho virtual fica fora da contagem de ruas.

O [registro de cicloturismo com vistas do Topo do Mundo](https://pt.wikiloc.com/trilhas-mountain-bike/poco-azul-completo-invertido-136650548) orientou o capim alto, a terra exposta e a vista para oeste. A bicicleta é uma criação para a visita. A imagem regional CBERS do horizonte tem 8 m por pixel, com o mesmo deslocamento de registro da cena urbana. A área jogável permanece inalterada.

O [ajuste da seção transversal](../tools/regularizar.py) usa a largura da via em metros, com meias larguras entre 1,65 m e 6,50 m. Um termo adicional preserva as diferenças de cota entre estações consecutivas da mesma via. Os alvos de inclinação transversal são 2% na rua pavimentada e 3,5% na terra. Os ajustes por vértice chegam a 2,20 m junto ao asfalto e 3,85 m nas encostas de terra. A superfície de apoio de alguns marcos e as margens das lagoas têm ajustes próprios.

Em 294 cortes da LGT-305 espaçados em cerca de 2,8 m, a mediana da inclinação lateral absoluta passou de 30,2% na versão 0.7.0 para 4,2%. Nos mesmos pontos a mediana longitudinal absoluta passou de 7,29% para 7,31%. A trilha inteira tem 3.671,26 m em planta, 3.690,06 m sobre o relevo, 168,48 m de subida e 124,08 m de descida. A cota máxima no caminho é de cerca de 954 m. Os valores descrevem a malha virtual, sem precisão topográfica ou confirmação de passagem em campo.

## Imagens ao nível do solo

Estão incluídos [16 panoramas de Túllio](../public/data/360/index.json), de 18/01/2026, nas duas pistas de um acesso na borda sudoeste. A seleção foi feita com o [catálogo do Panoramax](https://docs.panoramax.fr/federated-catalog/overview/). As imagens são arquivos SD originais com autoria e URL por fotografia. O alinhamento do sentido de rodagem aplica uma compensação visual de cerca de 86° na câmera. O GPS e a orientação da captura têm incerteza. Esse trecho é distinto da esquina em destaque da MG-010. A consulta ao KartaView não forneceu outra sequência útil. Não se confirmou uma cobertura adicional licenciada do Mapillary neste recorte.

As [diretrizes de uso do Google](https://about.google/brand-resource-center/products-and-services/geo-guidelines/) e as [políticas das imagens de rua](https://developers.google.com/maps/documentation/streetview/policies) orientaram a separação das fotos licenciadas e do link externo. A ação Street View usa [Maps URLs](https://developers.google.com/maps/documentation/urls/guide). Não há panoramas, texturas, capturas nem malhas extraídas do Google Maps ou Google Earth no projeto. Os produtos abertos do Google Research são bases distintas.

## Árvores na escala do pedestre

O [gerador de árvores](../tools/arvores.mjs) reduz troncos e ramos dos três [modelos de Poly Haven](materiais.md) com a [biblioteca meshoptimizer](https://github.com/zeux/meshoptimizer). Agrupa as posições das folhas em células tridimensionais e distribui ramos texturizados em torno das posições médias. Cada forma tem de 5.694 a 9.053 triângulos. No navegador os exemplares próximos compartilham três malhas. Os mais distantes usam quatro vistas pré-renderizadas por forma, também usadas como base para a vegetação de fundo do GLB.

O raio de troca nominal é 29, 48 ou 64 m, em qualidade média, alta ou ultra, com ajuste pela altura da árvore. A qualidade baixa usa somente as vistas leves. O pequizeiro, o jamelão da academia e as árvores floridas das praças possuem galhos próprios. As espécies, os diâmetros e as árvores complementares dos passeios são escolhas de modelagem. As posições do CHMv2 indicam as copas e podem diferir da base real dos troncos.

## Detalhe por distância

O horizonte conserva cada vértice na fronteira da área urbana. Na faixa externa de 150 m há uma transição suave. Depois dela, os anéis usam a grade de 50 m alinhada à origem da fonte do horizonte. Um teste confere a área projetada, todas as arestas interiores e cada segmento de 8 m no contato com a cidade. O recorte jogável preserva a malha de terreno integral.

Nos marcos, o visualizador considera a distância até a superfície da esfera que envolve a construção, a projeção da câmera e a resolução de desenho. Um triângulo só entra nas faixas de descarte quando ocupa pouca área **e** sua maior aresta também é curta. Abaixo de 90 m o modelo de cada marco está completo. O índice de renderização usa uma cópia separada da malha disponível à consulta física e à exportação.

## Verificação e limites

- A borda vetorial principal mede cerca de 6,43 km. A área de 1,685 km² está na ordem de grandeza descrita no [estudo de Brighenti, UFMG](https://www.rmpcecologia.com/art_pdf/Diss_Ludmila_Brighenti.pdf#page=61). O perímetro da água muda conforme a época e o nível.
- A ciclovia modelada percorre aproximadamente 6,497 km. O registro de [uma volta a pé na orla](https://pt.wikiloc.com/trilhas-corrida/volta-orla-lagoa-santa-200414837) informa 6,49 km. São verificações de escala e extensão. Altimetria de um trajeto gravado em GPS não certifica as rampas individuais.
- O pavimento aéreo foi comparado com o cadastro [DECEA / SBLS](https://aisweb.decea.mil.br/index.cfm?amdt=2296&codigo=SBLS&i=aerodromos). O vetor usado tem cerca de 1.827 m contra 1.840 m publicados. A diferença exemplifica a precisão cartográfica disponível.
- O [Banco de Dados Geodésicos do IBGE](https://geoservicos.ibge.gov.br/geoserver/CGED/ows?service=WFS&version=1.0.0&request=GetCapabilities) retornou poucas referências de nível antigas no recorte. As cotas normais de Imbituba e as coordenadas históricas não são equivalentes à amostragem de um MDT global. Houve diferenças locais de vários metros. Não se aplicou uma correção global forçada a partir desses pontos.
- Os testes automatizados conferem áreas, furos, inclinações, continuidade da água, rampas, volumes sobre terrenos inclinados, índices de colisão, movimento e coordenadas. Eles validam a consistência interna do modelo.

Para elevar a precisão física, o insumo mais relevante seria o MDT municipal georreferenciado com referências horizontal e vertical e termos de reutilização. A incorporação exige conferir o registro com pontos independentes, reprojetar, respeitar as quebras de talude e refazer terreno, pavimentos e fundações em conjunto. Para as fachadas, sequências próprias ou licenciadas com sobreposição fotográfica e pontos de controle permitem reconstrução local. Uma única imagem de rua não determina a profundidade de um quarteirão.

## Como refazer o processamento

A distribuição inclui os dados compactados. Para executar o mapa, basta seguir o [guia inicial](../README.md). Para reconstruir as bases a partir das fontes use Python 3.11, Node.js 26, Chrome ou Chromium e internet. Disponibilize também o comando `pdftotext` no PATH para extrair a tabela de iluminação com `-layout -enc UTF-8`. A partir da raiz, em um ambiente virtual, execute na ordem a seguir.

```sh
npm ci
python -m pip install -r tools/requirements.txt
python tools/obter.py
python tools/extrair_osm.py
python tools/amostras.py
python tools/cidade.py
python tools/pavimento.py
python tools/panoramas.py
python tools/materiais.py
node tools/cozer.mjs
node tools/arvores.mjs
npm run thumbs
npm run check
npm test
npm run portable
```

Os arquivos brutos e intermediários ficam em `.cache/`. Reserve alguns GB. O PBF do Sudeste sozinho tem cerca de 860 MB. As consultas de edifícios usam as extensões `httpfs` e `spatial` do DuckDB. Versões datadas de catálogos remotos podem ser retiradas ou migradas. Para trocar uma edição, confira a partição espacial, a soma de verificação, a atribuição e a licença. Depois de trocar insumos, invalide o cache dos produtos correspondentes. O ambiente de publicação do GitHub Pages utiliza os resultados em `public/` sem acessar esses serviços.
