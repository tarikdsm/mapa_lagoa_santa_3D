# Comércios de Lagoa Santa

O levantamento cobre o mesmo retângulo de 48,17 km² do mapa. A prioridade é reconhecer, na altura de uma pessoa, a sequência das fachadas, a esquina certa e a relação entre rua, entrada, salão e área externa.

## Explorar no mapa

O [catálogo da cidade](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1) reúne 743 fichas, entre elas 113 restaurantes, 47 bares, 15 mercados, um atacarejo e oito postos. Na lupa, escolha **Comércio**. Os filtros combinam ramo, texto e disponibilidade de foto municipal ou modelo próprio. **Ver no mapa** mostra os resultados no mapa vetorial ou na imagem de satélite. Números reúnem pontos que se sobrepõem na escala atual. Toque neles para escolher uma ficha.

| Informação na ficha | Total | Como interpretar |
| --- | ---: | --- |
| [Modelo 3D](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&filtro=3d) | 19 | A ficha abre na primeira vista do roteiro. Há detalhes interpretativos. |
| No Mercadão | 15 | As referências compartilham a posição do complexo. A localização exata das bancas está em revisão. |
| Endereço de referência | 10 | Mercados e postos selecionados manualmente. A entrada precisa de conferência. |
| Cadastro cruzado | 195 | Há um nome semelhante no CNEFE a até 36 m. A coordenada é arredondada a 5 m. O número só aparece se coincidir também com o endereço. |
| Área aproximada | 504 | O ponto da fonte é arredondado a 25 m. Ele identifica uma região. O erro real pode ser maior. |

As [55 fichas com foto do guia](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&filtro=foto) estão distribuídas entre os grupos acima. **Foto do guia** abre o arquivo no servidor da Prefeitura. Uma foto de um prato, por exemplo, ajuda a identificar o negócio e deixa em aberto o desenho da entrada.

As buscas antigas por Apoio Mineiro e Carrefour Bairro levam às referências de [Mart Minas](https://www.martminas.com.br/loja/lagoa-santa/) e [Supernosso na Nilo](https://www.waze.com/live-map/directions/supernosso-r.-academico-nilo-figueiredo-2400-lagoa-santa?to=place.w.207160900.2071543460.1146123). As duas filiais dos [Supermercados BH](https://www.supermercadosbh.com.br/wp-content/uploads/2023/04/21-04-Tiradentes-.pdf#page=5) têm fichas separadas. Na Nilo, 2057, a [aquisição anunciada](https://diariodocomercio.com.br/economia/confira-onde-114-lojas-do-epa-e-do-mineirao-adquiridas-pelo-supermercados-bh/) e o [processo de conversão das lojas](https://www.supervarejo.com.br/varejo/supermercados-bh-anuncia-conversao-de-mais-cinco-lojas-do-epa-em-minas-gerais) deixam em aberto qual letreiro está hoje na fachada. O endereço continua acessível por “Epa Plus”.

## Lista de trabalho

- [104 fichas de alimentação](../dados/comercio/gastronomia.csv) do [guia municipal](https://turismo.lagoasanta.mg.gov.br/index.php/turismo/onde-comer/). Consulte o bairro e a coluna de referência para abrir a foto no site da Prefeitura. As fichas T047 e T104 citam o Baroni. T019 e T059 trazem aviso de fechamento temporário no guia.
- [17 revendedores](../dados/comercio/postos.csv) sob Lagoa Santa, MG no [cadastro da ANP](https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/dados-cadastrais-dos-revendedores-varejistas-de-combustiveis-automotivos) de 18 de dezembro de 2026. A coluna de vínculo indica a data cadastrada para a bandeira. A razão social pode ser diferente do nome na pista.
- [Contagens e cruzamentos](../dados/comercio/cobertura.json) de estabelecimentos de alimentação, mercados, bares, lojas, serviços, hospedagem, postos e outras atividades. A base espacial inclui 2.059 referências da Overture e 38 do OpenStreetMap. Há filiais, registros repetidos, atividades sem loja física e outros pontos de interesse.
- [Marcos já visitáveis](../README.md#lugares-para-conhecer), incluindo Mercadão, hotéis e espaços de lazer. A presença do edifício no mapa não confirma as lojas que funcionam nele hoje.

As duas primeiras listas abrangem o município. O recorte 3D deixa de fora parte da Rua Pinto Alves, a Lapinha e o aeroporto de Confins. Os totais das fontes se sobrepõem. É possível pesquisar sistematicamente as fontes conhecidas, mas não determinar o universo de cadastros existentes na internet.

## Visitas reconstruídas

### Hotel Lund, FarMelhor e Boca do Rancho

O número **2563 da Avenida Acadêmico Nilo Figueiredo** tem três destinos. A cobertura das bombas acompanha o traçado oblíquo da pista. A marquise vermelha liga os dois acessos do prédio de trás.

- [Posto Boca do Rancho](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=rancho&hora=11.63) · a [Shell](https://find.shell.com/br/fuel/10113705-auto-posto-ls-santos-dumont-ltda/pt_BR) e o registro 1260806 da [ANP](../dados/comercio/postos.csv) identificam o Auto Posto LS Santos Dumont. Na [vista de agosto de 2024](https://www.google.com/maps/search/?api=1&query=Posto%20Shell%20Nilo%20Figueiredo%202563%20Lagoa%20Santa%20MG), aparecem a concha, os painéis V-Power e as ilhas retangulares. O [modelo](../src/render/sites/rancho.ts) inclui os abastecedores, mangueiras, tampas no chão, canaletas e saída pela Comandante Victor. A disposição precisa e a quantidade de bombas são estimativas.
- [Hotel Lund](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=hotellund&hora=11.7) · a [galeria do hotel](https://www.hotellund.com.br/servicos) mostra a placa amarela, a cerâmica ao redor da porta, os corrimãos verdes, a sala de TV, a recepção e o quarto triplo. A [foto externa de outubro de 2022](https://www.google.com/maps/search/?api=1&query=Hotel%20Lund%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202563%20Lagoa%20Santa%20MG) ajuda a localizar a entrada. No [prédio](../src/render/sites/hotel-lund.ts), a escada contínua liga o passeio ao [interior](../src/render/sites/lund-interior.ts). O vão da loja à esquerda fica sem marca até nova confirmação. A planta do pavimento, o número de degraus e a distribuição dos móveis são estimativas. Os andares mais altos aparecem por fora.
- [Drogaria FarMelhor](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=farmelhor&hora=18.92) · a [rede](https://unidades.franquiafarmelhor.com.br/farmelhor-vila-joana-darc-lagoa-santa-mg-73448) confirma a loja de Vila Joana Darc. A [foto de maio de 2023](https://www.google.com/maps/search/?api=1&query=Drogaria%20FarMelhor%20Vila%20Joana%20Darc%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202563%20Lagoa%20Santa%20MG) mostra os letreiros, os dois vãos, o gradil vermelho, a soleira e a frente das estantes. No [salão](../src/render/sites/farmelhor.ts), a profundidade, os corredores, o estoque e o balcão são interpretações.

As datas acima correspondem às imagens consultadas nas galerias. Os links abrem os locais nos mapas e a ordem das fotos pode mudar. As três fachadas ainda precisam de conferência com fotos mais novas.

### Renata Móveis

O [salão da Renata Móveis](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=renata&hora=10.78) fica na Avenida Prefeito João Daher, 755. O [perfil da loja](https://www.instagram.com/renatamoveislagoasanta/) e duas publicações de 2026 confirmam o nome comercial e o número. A [foto externa de junho de 2022](https://www.google.com/maps/search/?api=1&query=Renata%20M%C3%B3veis%20Av%20Prefeito%20Jo%C3%A3o%20Daher%20755%20Lagoa%20Santa%20MG) orienta a fachada de três pisos, as janelas basculantes, os frisos em três cores, os letreiros ovais e o mostruário ao lado da árvore. A posição e o telhado de quatro águas seguem a [ortofoto da prefeitura](https://geo.lagoasanta.mg.gov.br/server/rest/services/gisdb_sde_PM_LAGOA_SANTA_ORTO_7829_615_Rev_01/MapServer). Falta uma nova foto externa para conferir o acabamento atual.

A [caminhada de 30 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=renata&hora=10.78) passa por dois conjuntos modelados em escala. O [vídeo de 25 de setembro de 2026](https://www.instagram.com/renatamoveislagoasanta/reel/DduYABrMp8l/) mostra o [bufê de 1,80 × 0,82 × 0,39 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=buferenata&hora=10.78), com três portas, quatro gavetas e pés inclinados. O [de 3 de junho de 2026](https://www.instagram.com/renatamoveislagoasanta/reel/DZJAZAwujK_/) mostra o [painel de 2,57 m de largura](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=cristaleira&hora=18.97), com ripas e uma cristaleira à esquerda. A posição desses móveis no [salão](../src/render/sites/moveis.ts), o restante do estoque e os desníveis do [passeio](../src/render/sites/renata.ts) são estimativas. A visita dá acesso ao térreo.

### Centro Empresarial Rubão

As quatro fichas do número 770 da Avenida Prefeito João Daher têm entradas e roteiros próprios. A [ortofoto municipal](https://geo.lagoasanta.mg.gov.br/server/rest/services/gisdb_sde_PM_LAGOA_SANTA_ORTO_7829_615_Rev_01/MapServer) diferencia a cobertura na esquina da Aquiles de Lisboa, a galeria a oeste e o galpão ao fundo. As datas das imagens abaixo são as indicadas nos perfis públicos. As cores e posições que extrapolam o campo da foto são aproximações. Os materiais e elementos gráficos dos modelos foram desenhados para esta cena.

- **[Posto Rubão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=anp1260805&hora=17.71)**. O [passeio entre as ilhas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=rubao&hora=17.71) tem 71 m. A [página da loja vizinha](https://atualautopecas.com.br/index.php/unidade-lagoa-santa/) usa o nome local. A [ANP](../dados/comercio/postos.csv) registra o Auto Posto LS Lundcea, código 1260805, com bandeira branca desde 17 de novembro de 2026. Ainda falta uma foto recente da pista. A [cobertura](../src/render/sites/rubao.ts) segue a projeção na imagem aérea. As cores, o letreiro, as bombas, o totem e a posição das ilhas são interpretações.
- **[Atual Auto Peças](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=atual&hora=10.61)**. O [percurso de 65 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=atual&hora=10.61) entra pela frente e passa pelo balcão de vendas. O [endereço publicado pela empresa](https://atualautopecas.com.br/) e a [imagem da filial de março de 2026](https://www.google.com/maps/search/?api=1&query=Atual+Auto+Pe%C3%A7as+Lagoa+Santa+Jo%C3%A3o+Daher+770) orientam os seis vãos, a divisão das vagas em dois níveis e o guarda-corpo. O [interior](../src/render/sites/atual.ts) combina os balcões visíveis com estantes e produtos ilustrativos.
- **[Lavanderia Lavô Lagoa Santa Centro](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=aedccb55&hora=11.67)**. A [foto de julho de 2026](https://www.google.com/maps/search/?api=1&query=Lavanderia+Lav%C3%B4+Lagoa+Santa+Centro+Jo%C3%A3o+Daher+770) mostra o painel turquesa, o letreiro circular, a comunicação vertical da loja 03 e a faixa azul na entrada. A [visita de 22 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=lavo&hora=11.67) inclui um [interior estimado](../src/render/sites/lavo.ts), com oito tambores frontais, banco, bancada e terminal. O código da ficha antiga foi preservado.
- **[Farmácia Entrefarma](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=entrefarma&hora=11.58)**. O [perfil da filial](https://www.google.com/maps/search/?api=1&query=Farm%C3%A1cia+Entrefarma+Jo%C3%A3o+Daher+770+Lagoa+Santa+MG) indica a loja 04 e exibia em dezembro de 2026 uma atualização do horário feita pela empresa 12 semanas antes. A imagem de julho de 2023 mostra a porta, as faixas internas, os painéis da vitrine e parte das prateleiras. A placa superior considera a [identidade visual usada em outra unidade](https://entrefarmaprata.com.br/). A [posição da porta e o restante da planta](../src/render/sites/entrefarma.ts) são aproximados. O [trajeto de 39 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=entrefarma&hora=11.58) usa a rampa e a escada modeladas para vencer o desnível.

### Mart Minas

Abra a [ficha da Av. Prefeito João Daher, 787](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=martminas&hora=11.4) ou siga a [caminhada de 132,43 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=martminas&hora=11.4). A [página da unidade](https://www.martminas.com.br/loja/lagoa-santa/) e a [notícia da inauguração em 25 de novembro de 2025](https://pordentrodetudo.com.br/mart-minas-inaugura-unidade-em-lagoa-santa-e-abre-nova-loja-em-pedro-leopoldo-nesta-quinta-feira/) identificam a loja. A busca também aceita “Apoio Mineiro”.

A [ortofoto da Prefeitura](https://geo.lagoasanta.mg.gov.br/server/rest/services/gisdb_sde_PM_LAGOA_SANTA_ORTO_7829_615_Rev_01/MapServer) mostra o recuo com vagas oblíquas, o volume projetado sobre a entrada, a faixa elevada da cobertura e a parede diagonal junto à Rua Mauro Caiana. A [foto externa indicada como maio de 2025](https://www.google.com/maps/search/?api=1&query=Apoio%20Mineiro%20Av.%20Prefeito%20Jo%C3%A3o%20Daher%20787%20Lagoa%20Santa%20MG) ainda mostra o Apoio, com chapa vertical, marquise, refletores e toldo. A distribuição do branco, do vermelho e do verde no [modelo](../src/render/sites/mart.ts) interpreta a identidade visual atual da rede. Ainda falta uma imagem local datada da fachada depois da troca.

Na [galeria da unidade atual](https://www.google.com/maps/search/?api=1&query=Mart+Minas+787+Jo%C3%A3o+Daher+Lagoa+Santa+MG), uma foto indicada como maio de 2026 mostra os caixas verdes, as divisórias transparentes, a faixa vermelha na vidraça, o forro baixo e as luminárias em linha. Os meses são os exibidos pela plataforma. A quantidade de caixas, a divisão dos setores, os corredores, as alturas, as docas e as embalagens são estimativas. O passeio representa um acesso virtual. Uma [notícia de dezembro de 2026](https://pordentrodetudo.com.br/carro-invade-entrada-de-pedestres-de-supermercado-em-lagoa-santa-e-acesso-fica-fechado/) registra uma interdição na entrada de pedestres. O mapa não acompanha essas condições em tempo real.

### Posto Preferido

Na [ficha da Avenida Acadêmico Nilo Figueiredo, 1750](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=anp1012684&hora=17.83), escolha o roteiro ou siga a [caminhada de 54,66 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=preferido&hora=17.83). As [publicações de 14 e 17 de julho de 2026](https://www.autoyas.com/BR/Lagoa-Santa/232377230457196/Meu-Posto-Preferido) identificam a unidade PETRONAS. A foto da cobertura mostra o recorte da testeira, a faixa de luz verde, a posição do expositor em relação à bomba e a parede de contenção. A [tabela da ANP](../dados/comercio/postos.csv) mantém a razão social Ponto de Parada e o vínculo com a Nexta desde 18/05/2026.

A [ortofoto municipal](https://geo.lagoasanta.mg.gov.br/server/rest/services/gisdb_sde_PM_LAGOA_SANTA_ORTO_7828_614_Rev_01/MapServer) permite distinguir a cobertura alongada e um segundo telhado com painéis solares. O [modelo](../src/render/sites/preferido.ts) segue esses dois volumes. As três ilhas, a altura livre, os equipamentos e o interior da conveniência são aproximações. Os visores das [bombas](../src/render/sites/fuel.ts) são cenográficos.

### Meu Bhar Orla

[Veja o letreiro à noite](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=meubhar&hora=19.51) ou [faça o percurso do deque ao bar](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=meubhar&hora=19.51). O [anúncio do evento de 31/12/2026](https://4ticket.app/eventos/reveillon-meubhar-orla-2027/) aponta o nº 58 da Getúlio Vargas. A [imagem no guia municipal](https://turismo.lagoasanta.mg.gov.br/wp-content/uploads/2024/10/bhar-orla.jpg) orientou o desenho da caneca, as luzes na base do deque, a posição dos dois carros, os montantes brancos e o guarda-corpo. A [galeria de imagens](https://restaurantguru.com.br/Meu-Bhar-Lagoa-Santa) tem vistas da estrutura de madeira, das mesas com encostos alaranjados, do piso verde e do balcão de tijolos.

A orientação da cobertura branca foi ajustada à ortofoto, junto à curva da avenida. A [geometria](../src/render/sites/bhar.ts) tem um acesso lateral de quatro degraus. A posição da escada e do bar, a altura do deque, o alinhamento das mesas e a tipografia da marca são estimados. A data das fotos permanece incerta.

### Cabana da Praia

[Veja a entrada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=cabana&hora=11.32) ou [caminhe até a varanda](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=cabana&hora=11.32). O [cadastro municipal de restaurantes](https://www.lagoasanta.mg.gov.br/turismo-cultura-onde-comer) e o endereço do CNEFE indicam o nº 68 da Getúlio Vargas. A [galeria de fotos](https://restaurantguru.com.br/Cabana-da-Praia-Lagoa-Santa) cita também a Rua Cecília Dolabela, 164. Na ortofoto, o telhado tem uma projeção sobre a entrada entre duas fileiras de ombrelones que correspondem à vista da fachada.

A [foto T021 da Prefeitura](https://turismo.lagoasanta.mg.gov.br/wp-content/uploads/2024/05/cabana-da-praia.jpg) serviu de referência para o bufê com travessas, anteparos e garrafas. O [modelo](../src/render/sites/cabana.ts) acomoda os balcões no salão e representa a cobertura clara e os brinquedos do lado da esquina. A divisão entre as áreas de atendimento, os desníveis, as dimensões, as mesas e o tipo de brinquedo são interpretações. As fotos não têm data de captura confirmada.

### Na Brasa Grill

[Visite o nº 100 da Av. Getúlio Vargas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=nabrasa&hora=10.62) ou [caminhe até o balcão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=nabrasa&hora=18.91). A [reportagem de 29 de abril de 2025](https://portalimpactto.com.br/noticia/7803/praticidade-e-sabor-a-beira-da-lagoa-na-brasa-grill-apresenta-linha-de-pratos-executivos-em-lagoa-santa) confirma o endereço. O [guia municipal](https://turismo.lagoasanta.mg.gov.br/wp-content/uploads/2024/10/na-brasa-grill.jpg) mostra o totem e os ombrelones. A [galeria do restaurante](https://restaurantguru.com.br/Na-Brasa-Grill-Lagoa-Santa) mostra em outras vistas a jardineira, a faixa vermelha nos vidros, as duas cores das cadeiras, os arcos verdes e a estrutura de madeira. Faltam datas de captura para confirmar a configuração mais recente.

A [reconstrução](../src/render/sites/na-brasa.ts) usa três patamares estimados para acomodar o desnível da quadra. A distribuição de mesas, as luzes, os degraus e o equipamento atrás do balcão são interpretativos. A caminhada de 32,29 m entra entre as folhas de madeira e termina olhando para a água.

### Don Biondini

[Entre pela Rua Cecília Dolabela Portela](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=donbiondini&hora=18.42) ou [acompanhe a caminhada de 31 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=donbiondini&hora=18.6). A placa suspensa, a alvenaria revestida de pedra, os vidros, as jardineiras e a bandeira se baseiam na [foto do guia municipal](https://turismo.lagoasanta.mg.gov.br/wp-content/uploads/2024/05/dom-biondini.jpg) e nas [imagens publicadas em abril de 2025](https://portalimpactto.com.br/noticia/7784/don-biondini-um-pedaco-da-italia-em-lagoa-santa).

A [ortofoto municipal](https://geo.lagoasanta.mg.gov.br/server/rest/services/gisdb_sde_PM_LAGOA_SANTA_ORTO_7829_616_Rev_01/MapServer) e o endereço do CNEFE ajudam a separar esta entrada da varanda vizinha na Getúlio Vargas. No modelo há dois pisos com quatro espelhos de 13,9 cm para acomodar o desnível do terreno. A escada, as dimensões, a posição do bar, as mesas e o painel em relevo são interpretações para o passeio. A malha original da cantina foi criada em [don-biondini.ts](../src/render/sites/don-biondini.ts).

## Conferência visual

Cada ficha do guia recebeu uma classificação da imagem. Em 24 aparece uma entrada ou fachada, em 23 um balcão e em 15 uma área externa. Outras 25 mostram interiores, 14 mostram detalhes, produtos ou pessoas e 3 destacam uma placa ou marca. A classificação descreve a parte mais útil para reconstruir a cena. As fotos continuam com os respectivos autores nos sites de origem.

A pesquisa dá prioridade a imagens com publicação datada de 2025 e 2026. Fotos anteriores ajudam a identificar o imóvel. A data do cadastro, da atualização de uma página ou da pasta de um arquivo não comprova quando a cena foi fotografada. A posição do imóvel, a marca e o aspecto da fachada são conferidos separadamente. As dimensões sem levantamento direto são estimadas.

| Trecho em conferência | Referências e decisão |
| --- | --- |
| Av. Getúlio Vargas, 58 | [Meu Bhar Orla](https://restaurantguru.com.br/Meu-Bhar-Lagoa-Santa) e foto T026. Conferir acesso e estacionamento na frente. |
| Rua Cecília Dolabela Portela, 175 | [Don Biondini](https://portalimpactto.com.br/noticia/7784/don-biondini-um-pedaco-da-italia-em-lagoa-santa) em 28/04/2025 e foto T024. A varanda tem cobertura de telha, mesas com toalhas e iluminação quente. |
| Av. Getúlio Vargas, 100 | [Na Brasa Grill](https://portalimpactto.com.br/noticia/7803/praticidade-e-sabor-a-beira-da-lagoa-na-brasa-grill-apresenta-linha-de-pratos-executivos-em-lagoa-santa) em 29/04/2025 e foto T027. A notícia confirma o endereço. A foto no guia mostra a área de mesas junto à água. |
| Av. Getúlio Vargas, 230 | Restaurante Flamboyant, T029. Há registros conflitantes da mesma marca. Conferir o imóvel junto à orla. |
| Av. Prefeito João Daher, 787 | [Mart Minas](https://www.martminas.com.br/loja/lagoa-santa/) desde a [troca de bandeira de 25/11/2025](https://pordentrodetudo.com.br/mart-minas-inaugura-unidade-em-lagoa-santa-e-abre-nova-loja-em-pedro-leopoldo-nesta-quinta-feira/). O nome Apoio Mineiro permaneceu em bases anteriores. |
| Rua das Árvores, 290 | T005 a T020. Conferir posição de cada operação no Mercadão, inclusive [Confraria 263](https://minasgerais.com.br/pt/apoio/confraria-263) e Trem Bar. |
| Rua Pinto Alves, 4650 | [BH Atacado e Varejo](https://www.supervarejo.com.br/varejo/supermercados-bh-inaugura-primeira-unidade-no-formato-atacado-e-varejo-em-lagoa-santa-mg) fica além do recorte. As fotos de inauguração dessa unidade não identificam a loja da Várzea. |

## Como conferir os dados

Na raiz do projeto, use o ambiente Python descrito em [Pesquisa](pesquisa.md#como-refazer-o-processamento). A rotina usa o extrato OSM local, gerado com `python tools/extrair_osm.py`, e baixa os demais insumos que faltarem.

```sh
python tools/comercio.py
python tools/catalogo.py
python tools/test_comercio.py
python tools/comercio.py --anp
```

A primeira execução reproduz as contagens e a fila local em `.cache/comercio.json`. A última salva a consulta atual da ANP em outro arquivo para comparação. Os dados publicados se mantêm na data indicada mesmo quando a fonte muda.

1. O [Overture Places](https://docs.overturemaps.org/guides/places/) da [edição 2026-12-16.0](https://docs.overturemaps.org/blog/2026/12/16/release-notes/) é recortado em coordenadas métricas. A fila local identifica a origem de cada candidato. [Créditos dos fornecedores](https://docs.overturemaps.org/attribution/) incluem Meta, Microsoft e Uberall sob CDLA-Permissive-2.0, AllThePlaces sob CC0 e Foursquare sob Apache 2.0, com [aviso do fornecedor](https://opensource.foursquare.com/places-notice-txt/). Consulte as [licenças incluídas](../public/LICENCAS.txt) antes de redistribuir os dados.
2. O extrato © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright) fornece uma segunda lista. Os pontos são confrontados com 2.118 registros de estabelecimentos no [CNEFE 2022 do IBGE](https://www.ibge.gov.br/estatisticas/sociais/populacao/38734-cadastro-nacional-de-enderecos-para-fins-estatisticos.html), após filtrar tipo, precisão e descrição. Endereços residenciais, telefones e e-mails não são necessários para esse cruzamento.
3. Na fila local, uma distância acima de 80 m para o mesmo endereço gera alerta. Um nome parecido até 55 m sugere uma associação. Repetições do nome no mesmo endereço ou até 70 m entram em revisão. A fila conserva os originais.
4. [A seleção](../tools/catalogo.py) gera o [arquivo usado pelo mapa](../public/data/comercio.json) a partir dos ramos de atendimento ao público. Ela filtra divergências, dados de contato, baixa confiança, indícios de residência e cadastros marcados como fechados. Nomes idênticos após normalização, a até 38 m e sem conflito de número e rua, aparecem uma vez. Ainda pode haver filiais confundidas, duplicatas e atividades sem fachada.
5. A [seleção manual](../dados/comercio/selecionados.csv) tem prioridade sobre os cadastros antigos. A [tabela de vínculos](../dados/comercio/guia-locais.csv) associa fotos ao cadastro pelo código. Os identificadores abreviados são conferidos contra a edição usada. A revisão visual compara fotos do estabelecimento e da vizinhança, a [ortofoto da Prefeitura](https://geo.lagoasanta.mg.gov.br/server/rest/services/) e as frentes dos imóveis. Só a revisão individual altera letreiros ou geometria.
