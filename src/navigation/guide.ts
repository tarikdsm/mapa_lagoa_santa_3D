export type Chapter={
  name:string; area:string; summary:string; description:string; source:string; access:string; stops:string[]
}
export const guide:Record<string,Chapter>={
  lund:{
    name:'Praça Dr. Lund',area:'Centro',stops:['lund','fonte','teatro'],
    summary:'Do busto sobre a fonte, atravesse o platô e desça os degraus centrais até o palco sob a lona.',
    description:'As plantas da reforma indicam o palco a 757,45 m e o platô a 760,20 m. A escadaria azul marca o espelho d’água. A membrana curva fica suspensa por uma treliça e um mastro de pouco mais de 13 m. Mobiliário, cores e plantio são aproximações.',
    access:'Praça e palco a pé',
    source:'https://turismo.lagoasanta.mg.gov.br/index.php/centro/'
  },
  matriz:{
    name:'Matriz Nossa Senhora da Saúde',area:'Centro',stops:['matriz','santuario','cupula','presbiterio'],
    summary:'Suba os dois lances até a marquise. Ao passar pelas portas de vidro, olhe para cima e siga as nervuras da abóbada.',
    description:'O santuário tem uma cúpula branca, galerias laterais e uma torre triangular. A reconstituição segue o contorno cartográfico e as fotos da Prefeitura e da Arquidiocese. Os painéis da abóbada são uma criação para o mapa. A escadaria e as alturas foram estimadas.',
    access:'Adro, nave e frente do altar',
    source:'https://arquidiocesebh.org.br/arquidiocese/santuarios/santuario-arquidiocesano-nossa-senhora-da-saude/'
  },
  piedade:{
    name:'Praça Mãe da Piedade',area:'Centro',stops:['piedade'],
    summary:'Contorne o canteiro para ver a água sobre a pedra escura e observe o grupo em pedra clara.',
    description:'A praça foi inaugurada em agosto de 2024 junto ao santuário. As fotos da Arquidiocese orientaram a posição estimada da fonte diante da fachada curva e a interpretação em pequena escala da Pietà e do jardim.',
    access:'Passeio em torno do canteiro',
    source:'https://arquidiocesebh.org.br/noticias/no-jubileu-de-nossa-senhora-da-saude-lagoa-santa-ganha-nova-praca/'
  },
  mamaca:{
    name:'Sobrado de Mamaca',area:'Praça Dr. Lund, 85',stops:['mamaca'],
    summary:'Da praça, atravesse a faixa até a rampa azul do sobrado. Observe a cornija do telhado e as cinco janelas do andar superior.',
    description:'O sobrado aparece numa planta do centro de 1863. O nome vem de Geraldo Francisco de Freitas, conhecido como Mamaca. As fotos municipais orientaram o telhado de quatro águas, as venezianas e as fachadas vizinhas. As medidas e os letreiros são aproximados.',
    access:'Fachada e passeio',
    source:'https://www.lagoasanta.mg.gov.br/turismo-cultura-o-que-conhecer/centro?start=4'
  },
  escola:{
    name:'Escola Dr. Lund',area:'Praça Dr. Lund, 33',stops:['escola','portao'],
    summary:'Atravesse a faixa diante da escola e observe a escada de terracota, o arco sobre a porta e as venezianas azuis.',
    description:'O antigo Grupo Escolar Dr. Lund foi criado em 1914. A parte histórica ocupa a frente do conjunto. Os vãos baixos no embasamento acompanham o terreno em declive. O telhado, o jardim e o muro foram ajustados visualmente a partir do acervo municipal.',
    access:'Vista pelo lado de fora do portão',
    source:'https://mapacultural.lagoasanta.mg.gov.br/espaco/11/'
  },
  biblioteca:{
    name:'Biblioteca Escolar Dr. Lund',area:'Centro',stops:['biblioteca'],
    summary:'Procure a caixa alta na lateral e as lâminas do volume circular que se abrem sobre a cobertura.',
    description:'A antiga sede da Biblioteca Pública Municipal Padre Agenor de Assis Alves Pinto fica junto à escola. A fachada voltada para a praça é protegida por lâminas horizontais. A posição e o volume foram estimados a partir das vistas públicas do conjunto.',
    access:'Vista externa',
    source:'https://turismo.lagoasanta.mg.gov.br/index.php/centro/'
  },
  rosario:{
    name:'Capela do Rosário',area:'Centro',stops:['rosario','nave','pulpito','altar'],
    summary:'Entre pelo portão do adro, suba os degraus azuis e siga pelo corredor entre os bancos de madeira.',
    description:'A capela preserva a memória da comunidade negra de Lagoa Santa. O cruzeiro fica do lado de fora da grade. Na nave, procure o púlpito suspenso, a escada estreita e os três nichos do altar. O interior é uma interpretação das fotos do acervo municipal, com dimensões estimadas.',
    access:'Adro e nave a pé',
    source:'https://mapacultural.lagoasanta.mg.gov.br/espaco/5/'
  },
  tumulo:{
    name:'Túmulo de Peter Lund',area:'Rua Caiçara · Brant',stops:['tumulo','memorial','pequi'],
    summary:'Passe pelo portão branco e siga a trilha de pedra até o busto. À esquerda, procure o monumento sob os galhos baixos do pequizeiro.',
    description:'O naturalista dinamarquês escolheu ser sepultado sob a árvore onde gostava de ler. O jardim também guarda a memória de seus colaboradores e do botânico Eugene Warming. A distribuição interna das peças, os rostos e as inscrições são interpretações do acervo municipal.',
    access:'Jardim, bancos e monumentos',
    source:'https://turismo.lagoasanta.mg.gov.br/index.php/tumulo-dr-lund-e-colaboradores/'
  },
  felipe:{
    name:'Praça Felipe Rodrigues',area:'Orla norte',stops:['letreiro','praca','alameda','marco'],
    summary:'Passe pelo coração vermelho, dê a volta no jardim circular e percorra a alameda entre duas fileiras de árvores.',
    description:'A praça fica na rotatória que liga a orla à Avenida Belmiro João Salomão. O contorno dos caminhos vem do OpenStreetMap. As vistas da Prefeitura orientaram os bancos, as árvores e as letras em relevo. A parada do Marco Zero usa as coordenadas da lei municipal de 2025.',
    access:'Rotatória, letreiro e alameda',
    source:'https://turismo.lagoasanta.mg.gov.br/index.php/orla-da-lagoa-central/'
  },
  deck:{
    name:'Píer da Praça Felipe Rodrigues',area:'Lagoa Central',stops:['embarque','atracadouro'],
    summary:'Na calçada em frente ao letreiro, siga pelo tablado de madeira. Da ponta é possível ver as duas margens da lagoa.',
    description:'O píer prolonga o passeio sobre a água. A orientação foi comparada com a vista aérea municipal. O desenho das tábuas, as fundações e a altura em relação à superfície da água são estimativas.',
    access:'Calçadão e tablado a pé',
    source:'https://www.em.com.br/app/noticia/turismo/2023/03/06/interna_turismo%2C1465346/lagoa-santa-da-alvorada-ao-poente-aqui-o-sol-e-um-espetaculo.shtml'
  },
  girassol:{
    name:'Parque Girassol',area:'Horto Florestal',stops:['girassol','horto','brinquedos','foguete'],
    summary:'Entre pelo pórtico azul e laranja. Siga o caminho à direita até o piso colorido, passe pelo cubo e suba a rampa de madeira.',
    description:'A Prefeitura inaugurou o parque sensorial no Horto em maio de 2026. Fotos da Prefeitura e da Sedese mostram os aparelhos, o portão e os pisos de borracha. A posição de cada brinquedo é aproximada. Os equipamentos são estáticos na visita virtual.',
    access:'Alameda, piso sensorial e rampa',
    source:'https://www.lagoasanta.mg.gov.br/noticias/12201-parque-girassol-e-inaugurado-em-lagoa-santa'
  },
  feira:{
    name:'Feira Lagoa Artesanta',area:'Orla · Av. Getúlio Vargas',stops:['feira','bolsas','paineis','quitandas','toldos'],
    summary:'Entre pelo lado da Rua Milton Campos e acompanhe a curva da avenida até o setor de comidas. Nas aberturas entre as barracas, procure as vistas da lagoa.',
    description:'O cenário de domingo usa a contagem divulgada pela Prefeitura em 2013. São 90 bancas de artesanato e 15 de alimentação. Toldos e saias seguem fotos da feira. A arrumação e as peças são criações para o mapa. Para ver a avenida livre, desative a feira em Camadas.',
    access:'Corredor e passagens a pé',
    source:'https://turismo.lagoasanta.mg.gov.br/index.php/feira-lagoa/'
  },
  uaiffel:{
    name:'Torre UAIffel',area:'Várzea · Av. Getúlio Vargas',stops:['uaiffel','trelica','terraco'],
    summary:'Cruze o vão entre os quatro pés da torre. Siga até a areia e procure as escadas pretas que levam às tendas do terraço.',
    description:'Uma réplica de 30 metros se destacou na orla em 2023. Fotos do clube inspiraram a malha de aço, os arcos, as tendas e o pátio. O passeio virtual reconstitui essa fase do local, com posição e dimensões dos apoios aproximadas.',
    access:'Pátio e escadas laterais no modelo',
    source:'https://revistacasaejardim.globo.com/curiosidades/noticia/2023/04/clube-mineiro-cria-torre-uaiffel-replica-do-monumento-frances-e-causa-burburinho-na-web.ghtml'
  },
  sebastiao:{
    name:'Igreja de São Sebastião',area:'Várzea · Rua Melo Viana',stops:['sebastiao','arcos','vitrais','torres'],
    summary:'Veja as duas torres da esquina. Suba os degraus, atravesse o portal e siga o corredor central. Pouco antes do altar, vire à direita para passar sob os arcos e ver os vitrais.',
    description:'A foto do acervo local mostra as torres quadradas, as aberturas em ponta e as cruzes sobre os telhados. A vista aérea confirma a implantação na esquina da Rua São Sebastião. Os interiores, a ornamentação e as alturas são interpretações feitas para o passeio virtual.',
    access:'Portal, nave e dois corredores laterais',
    source:'https://www.lagoasanta.com.br/agosto/igrejas1.htm'
  },
  socorro:{
    name:'Capela Nossa Senhora do Perpétuo Socorro',area:'Centro · Rua Acadêmico Nilo Figueiredo',
    stops:['socorro','campanario','lustres','abside'],
    summary:'Suba a escada do portão e siga o caminho sob a torre verde. Na nave, repare nas três coberturas de madeira que se abrem em leque sobre as janelas.',
    description:'A cúpula de vidro, o óculo e os arcos sob a torre seguem fotografias da capela. A ortofoto municipal mostra o caminho em diagonal e os telhados poligonais. A pintura ocre reproduz uma fase registrada em 2009. A altura, as escadas e o interior são interpretações para a visita virtual.',
    access:'Adro, pórtico, nave e duas alas laterais',
    source:'https://minas-gerais-brasil.blogspot.com/2012/09/lagoa-santa-cidade-das-aguas-que-curam.html'
  },
  floriano:{
    name:'Praça Marechal Floriano Peixoto',area:'Centro · Rua Barão do Rio Branco',
    stops:['floriano','canteiro','chafariz','ilhas'],
    summary:'Entre na praça pela faixa junto às palmeiras. Contorne o chafariz entre os bancos curvos e siga pela outra faixa até a calçada. Passe pela padaria Florença e continue até a porta branca do museu.',
    description:'A ortofoto municipal orientou as curvas do meio-fio e os canteiros. O documento da Prefeitura descreve um jato de espuma de até 1,20 m e um refletor submerso. As proporções das bacias seguem uma fotografia da praça. A queda d’água, as flores e as mudanças de cor são interpretações para o mapa.',
    access:'Praça e caminhada até o CAALE',
    source:'https://www.lagoasanta.mg.gov.br/attachments/article/11001/ANEXO%20IV%20-%20TR_FONTES%20REVISADO.pdf'
  },
  estadio:{
    name:'Estádio Dr. Lindouro Avelar',area:'Centro · Rua João Pinheiro',
    stops:['estadio','gramado','arquibancada','society','areia'],
    summary:'Entre pelo portão preto e atravesse o campo society. Suba até o gramado principal, passe pela marca do pênalti e siga até a arquibancada. Para chegar à areia, use a passagem entre a quadra e os vestiários.',
    description:'O traçado do campo do Lagoa Santa Esporte Clube acompanha as quatro quinas da ortofoto. A quadra segue o projeto municipal de 2025 para 43,37 × 22,32 m de grama sintética. A execução final não foi verificada em campo. Os níveis, os degraus, as fachadas e a iluminação são estimativas.',
    access:'Gramado, arquibancada, society e areia',
    source:'https://www.lagoasanta.mg.gov.br/attachments/article/11402/0.%20ERRATA%20E%20ANEXOS.pdf#page=80'
  },
  preferido:{
    name:'Posto Preferido',area:'Av. Acadêmico Nilo Figueiredo, 1750',
    stops:['preferido','bombas','pistapref','lojapref','cafepref'],
    summary:'Cruze a pista sob as duas fileiras de luminárias. Passe entre as bombas, siga a faixa verde na cobertura e entre na loja de conveniência.',
    description:'A publicação de julho de 2026 mostra a testeira PETRONAS, a parede lateral e o expositor junto à bomba. A ANP registra vínculo com a Nexta. A ilha entre as pistas acompanha a ortofoto municipal. A quantidade de bombas, a altura da cobertura e o interior da loja são estimativas.',
    access:'Pátio, bombas e conveniência',
    source:'https://www.autoyas.com/BR/Lagoa-Santa/232377230457196/Meu-Posto-Preferido'
  },
  martminas:{
    name:'Mart Minas',area:'Av. Prefeito João Daher, 787',
    stops:['martminas','entradamart','hortifruti','atacado','caixasmart'],
    summary:'Entre sob o toldo da João Daher, passe pelas bancas de frutas e percorra as fileiras de prateleiras altas. Atravesse os caixas verdes para sair pela escada.',
    description:'O Mart Minas assumiu o antigo Apoio em novembro de 2025. Uma foto de maio de 2026 mostra o conjunto dos caixas. A planta externa acompanha a ortofoto municipal. A posição dos setores, os acessos e a distribuição das cores da rede na fachada são aproximações.',
    access:'Entrada, salão e caixas',
    source:'https://www.martminas.com.br/loja/lagoa-santa/'
  },
  rubao:{
    name:'Posto Rubão',area:'Av. Prefeito João Daher, 770',
    stops:['rubao','pistarubao','abastecer','rubnoite'],
    summary:'Passe entre as bombas na esquina da Aquiles de Lisboa e veja o Mart Minas do outro lado da avenida. Ao fundo, o pátio dá acesso às lojas do Centro Empresarial Rubão.',
    description:'A cobertura única vem da imagem aérea municipal. A ANP registra o Auto Posto LS Lundcea com bandeira branca em novembro de 2026. O nome local também é usado pela autopeças. A quantidade de bombas, o letreiro e as cores da pista são uma interpretação.',
    access:'Pista, ilhas e ligação às lojas',
    source:'https://atualautopecas.com.br/index.php/unidade-lagoa-santa/'
  },
  atual:{
    name:'Atual Auto Peças',area:'Av. Prefeito João Daher, 770',
    stops:['atual','portaatual','prateleiras','rodasatual','vendasatual'],
    summary:'Suba pela rampa do pátio, atravesse a porta de vidro e vá até o balcão. Dê a volta na estante de rodas e desça pela escada lateral.',
    description:'A própria loja situa a unidade junto ao Posto Rubão. A imagem publicada no perfil da filial em março de 2026 mostra seis vãos, vagas em dois níveis, o guarda-corpo azul e o balcão à direita. A planta interna e os produtos em exposição são ilustrativos.',
    access:'Rampa, loja e escada lateral',
    source:'https://atualautopecas.com.br/index.php/unidade-lagoa-santa/'
  },
  lavo:{
    name:'Lavô Lagoa Santa Centro',area:'Av. Prefeito João Daher, 770, loja 03',
    stops:['lavo','lavadoras','balcaolavo'],
    summary:'Entre pela frente turquesa e percorra as duas fileiras de tambores até o banco do fundo. Na volta, a porta de vidro emoldura a avenida e o Mart Minas.',
    description:'A foto da filial indica julho de 2026 e mostra o painel turquesa, a placa redonda, a vitrine roxa e o acesso demarcado em azul. A quantidade das máquinas e a distribuição interna são estimativas.',
    access:'Vitrine, máquinas e bancada',
    source:'https://www.google.com/maps/search/?api=1&query=Lavanderia+Lav%C3%B4+Lagoa+Santa+Centro+Jo%C3%A3o+Daher+770'
  },
  entrefarma:{
    name:'Entrefarma Lundcéia',area:'Av. Prefeito João Daher, 770, loja 04',
    stops:['entrefarma','entradaentre','salaoentre','balcaoentre'],
    summary:'Siga pela rampa do lado da João Daher, entre pela vidraça e caminhe entre as prateleiras. Do balcão, volte pela porta principal até a pista.',
    description:'O cadastro da filial identifica a loja 04. Uma foto indicada como julho de 2023 mostra a entrada, o painel amarelo, as faixas na parede e a iluminação. A fachada superior segue referências da rede. A posição da porta, o interior e os acessos são estimados.',
    access:'Rampa, salão, balcão e escada',
    source:'https://www.google.com/maps/search/?api=1&query=Farm%C3%A1cia+Entrefarma+Jo%C3%A3o+Daher+770+Lagoa+Santa+MG'
  },
  renata:{
    name:'Renata Móveis',area:'Av. Prefeito João Daher, 755',
    stops:['renata','vitrinerenata','buferenata','cristaleira'],
    summary:'Sob a copa da árvore, há colchões e mesinhas junto à porta. Atravesse a exposição até encontrar os painéis de madeira e a cristaleira iluminada.',
    description:'A placa oval, as fileiras de janelas e os frisos coloridos seguem uma foto de junho de 2022. As publicações da loja de junho e setembro de 2026 mostram um painel de 2,57 m e um bufê de 1,80 m. A distribuição do salão é aproximada.',
    access:'Calçada e salão térreo',
    source:'https://www.instagram.com/renatamoveislagoasanta/reel/DduYABrMp8l/'
  },
  rancho:{
    name:'Shell · Boca do Rancho',area:'Av. Acadêmico Nilo Figueiredo, 2563',
    stops:['rancho','pistashell','bombashell','saidashell'],
    summary:'Entre pelo lado da avenida e passe entre as duas ilhas, sob as placas vermelhas. Contorne a fileira de trás e olhe de volta da saída da Comandante Victor.',
    description:'A Shell e a ANP identificam o Auto Posto LS Santos Dumont. A foto de agosto de 2024 orienta a testeira, os painéis V-Power e as ilhas. Alturas, acabamentos, número de bombas e posição dos abastecedores são estimativas.',
    access:'Pista, ilhas e saídas',
    source:'https://find.shell.com/br/fuel/10113705-auto-posto-ls-santos-dumont-ltda/pt_BR'
  },
  hotellund:{
    name:'Hotel Lund',area:'Av. Acadêmico Nilo Figueiredo, 2563',
    stops:['hotellund','portalhotel','escadalund','salalund','recepcaolund','quartolund'],
    summary:'Entre sob a placa amarela e suba pelo corrimão verde. No patamar, siga para a sala de TV ou passe pela recepção até o quarto com três camas.',
    description:'As fotos do hotel orientam a entrada, as janelas, a sala, o balcão e as camas. A vista externa de outubro de 2022 ajuda a situar a escada. A planta, o número de degraus e a ligação entre os ambientes são aproximações.',
    access:'Escada, sala de TV, recepção e quarto',
    source:'https://www.hotellund.com.br/servicos'
  },
  farmelhor:{
    name:'Drogaria FarMelhor',area:'Av. Acadêmico Nilo Figueiredo, 2563',
    stops:['farmelhor','portafarmelhor','balcaofarmelhor','gondolasfar'],
    summary:'Passe sob a marquise vermelha do prédio do Hotel Lund. Entre pelo vão da esquerda, contorne as gôndolas junto ao balcão e olhe para as bombas do posto.',
    description:'A rede confirma a unidade de Vila Joana Darc. Uma foto de maio de 2023 mostra a placa, a cerâmica, o vão com guarda-corpo e a frente das estantes. A fachada pode ter mudado. Planta, caixas e estoque são aproximados.',
    access:'Calçada, loja, estantes e balcão',
    source:'https://unidades.franquiafarmelhor.com.br/farmelhor-vila-joana-darc-lagoa-santa-mg-73448'
  },
  florenca:{
    name:'Florença · Padaria e Supermercado',area:'Av. Acadêmico Nilo Figueiredo, 2551',
    stops:['florenca','cafeflor','balcaoflor','feiraflor','prateleiraflor','caixaflor'],
    summary:'Entre ao lado do caixa 01. As mesas dão para a vitrine de pães e bolos. Passe pelo hortifruti e volte pelos corredores até os caixas do mercado.',
    description:'Uma foto de maio de 2026 mostra o letreiro vermelho, o emblema oval, os toldos Itaipava e os pilares escuros. Fotos internas sem data mostram a coifa de inox e os assentos de ripas. A disposição das prateleiras, as medidas e a iluminação são estimativas.',
    access:'Passeio, lanchonete e supermercado',
    source:'https://www.google.com/maps/search/?api=1&query=Padaria%20Floren%C3%A7a%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202551%20Lagoa%20Santa%20MG'
  },
  brasilcacau:{
    name:'Chocolates Brasil Cacau',area:'Av. Acadêmico Nilo Figueiredo, 2525',
    stops:['brasilcacau','presentescacau'],
    summary:'A faixa laranja marca o início da calçada ondulada. Passe pelos presentes na vitrine e siga entre os dois balcões de chocolates.',
    description:'A fotografia de dezembro de 2025 mostra o painel marrom com letras claras e laranja, o piso amadeirado, os presentes de Natal e as banquetas ao fundo. Os móveis e a profundidade da loja foram estimados.',
    access:'Calçada coberta e salão térreo',
    source:'https://www.google.com/maps/search/?api=1&query=Chocolates%20Brasil%20Cacau%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202525%20Lagoa%20Santa%20MG'
  },
  lagoacolchoes:{
    name:'Lagoa Colchões',area:'Av. Acadêmico Nilo Figueiredo, 2515',
    stops:['lagoacolchoes','camaslagoa'],
    summary:'Entre pela porta ao lado do número inclinado e caminhe entre as camas montadas e os colchões em pé.',
    description:'O painel azul e vermelho e o número 2515 seguem uma fotografia de outubro de 2021. O guia comercial conserva esse endereço. A Orthocrin também indica outra unidade no 2477. Esta vitrine é uma referência histórica e o salão é uma aproximação.',
    access:'Calçada coberta e salão térreo',
    source:'https://www.google.com/maps/search/?api=1&query=Orthocrin%20Lagoa%20Colch%C3%B5es%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202515%20Lagoa%20Santa%20MG'
  },
  boticarionilo:{
    name:'O Boticário · Vila Joana d’Arc',area:'Av. Acadêmico Nilo Figueiredo, 2503',
    stops:['boticarionilo','perfumes'],
    summary:'A vitrine verde fica entre a loja de colchões e a de roupas. Acompanhe as prateleiras de perfumes até o balcão.',
    description:'O endereço 2503 consta em cadastro de 2026. A fachada verde vem de foto de julho de 2019. A publicação de Natal da unidade em dezembro de 2026 mostra os presentes, sem confirmar a fachada atual. Cores internas e planta são estimadas.',
    access:'Calçada coberta e salão térreo',
    source:'https://www.google.com/maps/search/?api=1&query=O%20Botic%C3%A1rio%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202503%20Lagoa%20Santa%20MG'
  },
  raphas:{
    name:'Rapha’s Moda',area:'Av. Acadêmico Nilo Figueiredo, 2499 e 2501',
    stops:['raphas','araras'],
    summary:'A loja tem duas entradas. Passe pelos manequins da vitrine direita, contorne a arara central e retorne pela passagem da esquerda.',
    description:'A foto da loja de dezembro de 2025 mostra os números 2499 e 2501, a placa com frisos, as araras e a soleira de madeira. O site indica 2501. A planta foi estimada. Um emblema substitui a fotografia publicitária no painel central.',
    access:'Calçada coberta e salão térreo',
    source:'https://www.google.com/maps/search/?api=1&query=Rapha%27s%20Moda%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202501%20Lagoa%20Santa%20MG'
  },
  amigoecia:{
    name:'Amigo & Cia · Pet Shop',area:'Av. Acadêmico Nilo Figueiredo, 2493',
    stops:['amigoecia','petbalcao'],
    summary:'Procure o osso branco e as pegadas sobre a porta. Entre pela lateral do expositor redondo e siga até o balcão de atendimento.',
    description:'Imagem de agosto de 2022 com caixas de transporte, produtos em vários níveis e placa 2493. A foto da Rapha’s de dezembro de 2025 confirma a posição vizinha. O cadastro da empresa aponta 2499. Aqui vale a entrada vista nas fotos. Mobiliário aproximado.',
    access:'Calçada coberta e salão térreo',
    source:'https://www.google.com/maps/search/?api=1&query=Pet%20Shop%20Amigo%20e%20Cia%20Avenida%20Acad%C3%AAmico%20Nilo%20Figueiredo%202493%20Lagoa%20Santa%20MG'
  },
  meubhar:{
    name:'Meu Bhar Orla',area:'Av. Getúlio Vargas, 58',
    stops:['meubhar','letreirobhar','dequebhar','balcaobhar','mesasbhar'],
    summary:'Passe pelo letreiro azul e suba ao deque ao lado dos carros brancos. Siga os fios de luz até o balcão de tijolos e olhe para a lagoa entre os ombrelones.',
    description:'A referência noturna do guia municipal mostra a caneca do letreiro, os guarda-corpos e os pontos de luz abaixo do deque. As imagens da galeria mostram o balcão e as mesas. A data das fotos, a posição da escada e as dimensões internas são incertas.',
    access:'Escada, deque e salão do bar',
    source:'https://turismo.lagoasanta.mg.gov.br/wp-content/uploads/2024/10/bhar-orla.jpg'
  },
  cabana:{
    name:'Cabana da Praia',area:'Av. Getúlio Vargas, 68',
    stops:['cabana','portalcabana','bufecabana','salaocabana','varandacabana'],
    summary:'Passe entre as palmeiras e procure as travessas sob os vidros. Depois, volte até os degraus e siga por baixo da cobertura branca da varanda.',
    description:'A fachada de madeira, as mesas externas e o bufê se baseiam no guia da Prefeitura e na galeria do restaurante. A ortofoto orienta a cobertura lateral e a área de brinquedos. O tamanho do portal, o uso da varanda, as cores e a disposição do mobiliário são aproximações.',
    access:'Portal, bufê, mesas e pátio lateral',
    source:'https://restaurantguru.com.br/Cabana-da-Praia-Lagoa-Santa'
  },
  nabrasa:{
    name:'Na Brasa Grill',area:'Av. Getúlio Vargas, 100',
    stops:['nabrasa','portaogrill','toldogrill','balcaogrill','vistagrill'],
    summary:'Entre pelo portão ao lado do totem e passe sob os toldos verdes. Do alto dos degraus dá para ver a lagoa entre as colunas de madeira.',
    description:'O endereço aparece em reportagem de abril de 2025. O guia municipal e a galeria do restaurante mostram o totem, as mesas junto à orla e o telhado de madeira. A data das fotos é incerta. Os desníveis, a disposição das mesas, o balcão e a churrasqueira são estimativas.',
    access:'Mesas externas, galeria e salão',
    source:'https://restaurantguru.com.br/Na-Brasa-Grill-Lagoa-Santa'
  },
  donbiondini:{
    name:'Don Biondini',area:'Rua Cecília Dolabela Portela, 175',
    stops:['donbiondini','portalbiondini','salaobiondini','canalbiondini'],
    summary:'Passe sob a placa preta da cantina. Siga entre as mesas até o balcão e procure a ponte no painel do salão.',
    description:'O guia municipal e as fotos publicadas em abril de 2025 orientaram a fachada de pedra, as jardineiras, a cobertura e as mesas. O painel foi criado para a cena. Os degraus, a altura do telhado e o arranjo do balcão são estimativas para acomodar o desnível da rua.',
    access:'Da calçada ao salão',
    source:'https://portalimpactto.com.br/noticia/7784/don-biondini-um-pedaco-da-italia-em-lagoa-santa'
  },
  fluminense:{
    name:'Campo do Fluminense',area:'Várzea · Arena LG Tricolor',
    stops:['fluminense','portaoarena','sintetico','salaoarena','areiaarena','torcidaflu','sedetri','janelatri'],
    summary:'Entre pela Rua Nossa Senhora Aparecida. No círculo central, vire para a sede e passe pela abertura no alambrado. A escada externa leva à janela sobre o gramado. Atrás do gol leste, atravesse o salão para chegar às duas quadras de areia.',
    description:'A ortofoto municipal orientou as linhas brancas, os muros e as coberturas. As fotos da arena e da final do campeonato amador de 2025 mostram as faixas do society, o salão e a arquibancada. Cotas, acessos, mobiliário e posição das quadras são aproximações.',
    access:'Gramado, sede, arquibancada, salão e areia',
    source:'https://arenalg.com.br/arenalg/'
  },
  areiao:{
    name:'Areião · Complexo Esportivo Chafir Alcici',area:'Várzea · Avenida Getúlio Vargas',
    stops:['areiao','pergolado','playareiao','quiosque','duchas','volei','parcao','peteca','chafir','beiradagua'],
    summary:'Passe sob o pergolado e vire à direita para entrar na quadra de futebol de areia. Pelo portão lateral, siga para o parquinho e atravesse a ponte de madeira. À esquerda do pergolado ficam as outras três quadras, as duchas, a academia e o parcão.',
    description:'A foto do portal e a imagem aérea da Prefeitura orientaram a entrada, os alambrados, os caminhos e a posição do quiosque. A distribuição dos esportes segue o regulamento municipal de 2024. As alturas, os brinquedos, os aparelhos, as fachadas, o balcão e as mesas são aproximações.',
    access:'Quatro quadras, áreas de lazer e solário',
    source:'https://www.lagoasanta.mg.gov.br/noticias/10182-inauguracao-complexo-esportivo-chafir-alcici-areiao'
  },
  ninho:{
    name:'Ninho Skate Park',area:'Rotatória da pista de skate',
    stops:['ninho','portarianinho','patio','street','quarter','torcida','bowl','fundobowl'],
    summary:'Suba a escada coberta e passe pelo pátio arborizado. A pista street fica no alto, entre as arquibancadas. Do outro lado, a borda escura contorna o bowl. Desça pela curva mais rasa e passe ao lado da elevação central até a parte funda.',
    description:'A imagem aérea da Prefeitura orientou o traçado das pistas e do pátio. As pranchas da concorrência de 2021 indicam profundidades de 1,40 m e 2,40 m. As alturas se referem ao projeto. O desnível em relação à rua, as fachadas e a passagem coberta são aproximações.',
    access:'Pátio, arquibancadas e duas pistas a pé',
    source:'https://www.lagoasanta.mg.gov.br/licitacao/concorrencia/8271-2021-concorrencia-12'
  },
  biblia:{
    name:'Praça da Bíblia',area:'Centro · Av. Prefeito João Daher',
    stops:['biblia','leques','basebandeira','florbiblia','mastrobiblia','bandeira','jardimbiblia'],
    summary:'Entre pela diagonal entre as palmeiras. Contorne a base do mastro e siga até o passeio circular. Perto da árvore de flores roxas, vire à direita para ver a bandeira acima das copas.',
    description:'O desenho dos canteiros, as quatro passagens e o mastro de 38 m seguem o projeto municipal de 2020. A bandeira brasileira de 7,70 × 5,40 m é uma das opções previstas pela Prefeitura. A vegetação, a iluminação e o vento são estimativas. A execução atual pode diferir do projeto.',
    access:'Centro, quatro caminhos e passeio circular a pé',
    source:'https://www.lagoasanta.mg.gov.br/licitacao/tomada-preco/7236-2020-tomada-de-precos-5'
  },
  rodoviaria:{
    name:'Rodoviária de Lagoa Santa',area:'Av. Prefeito João Daher · Centro',
    stops:['rodoviaria','plataforma','espera','guiche','cafe02','porta6002','motorista','onibus','terminalalto'],
    summary:'Siga pelas palmeiras e atravesse a faixa até o salão. Passe pelo guichê 08 e entre no café. O ônibus laranja fica do outro lado dos quiosques. Suba pela porta dianteira e siga pelo corredor até a porta de trás.',
    description:'A planta municipal de 2010 orientou os cinco anexos e os bancos do Terminal João Cândido Dias de Avelar. A pintura do ônibus 6002 Lapinha e a cobertura seguem uma foto da Prefeitura. A cabine, as alturas e o uso atual das lojas são aproximações. O veículo fica parado.',
    access:'Salão, café e duas portas do ônibus a pé',
    source:'https://www.lagoasanta.mg.gov.br/licitacao/concorrencia/396-2010-concorrencia-003-2010'
  },
  caale:{
    name:'Centro de Arqueologia',area:'CAALE · Centro',stops:['caale','acervo','ceramica','luzia'],
    summary:'Entre pela porta branca. Passe pelo vestíbulo e siga entre as vitrines. À direita, atravesse a abertura na divisória para ver o painel sobre Luzia.',
    description:'O CAALE foi criado em 1983 e leva o nome de Annette Laming Emperaire. A fachada e as salas se baseiam no acervo municipal. Os objetos são modelos didáticos. As vitrines, as ilustrações e os textos formam uma exposição virtual própria.',
    access:'Vestíbulo e duas salas de exposição',
    source:'https://turismo.lagoasanta.mg.gov.br/index.php/caale/'
  },
  piquenique:{
    name:'Praça do Piquenique Literário',area:'Orla · Joana d’Arc',stops:['piquenique','livros','parquinho','ponte','garcas'],
    summary:'Passe por baixo do pergolado. Siga a curva até a toalha com livros, procure a placa junto aos brinquedos e suba a escada de madeira.',
    description:'Na esquina da Rua Manoel de Paula, o encontro literário reuniu crianças, histórias e livros às margens da Lagoa Central. O traçado dos caminhos e a posição do pergolado seguem a ortofoto municipal. O piquenique e as garças são cenas imaginadas para a visita.',
    access:'Alameda, bancos, passarela e escorregador',
    source:'https://turismo.lagoasanta.mg.gov.br/index.php/orla-da-lagoa-central/'
  },
  atlantica:{
    name:'Transamerica Lagoa Santa',area:'Joana d’Arc · MG-010',stops:['transamerica','balcao','estar','cafe','suite','banheira','cascata','barcobertura','parapeito'],
    summary:'Entre pela torre de vidro. Ao fundo, o elevador da esquerda leva à suíte e o da direita sobe ao terraço, com uma cascata e vista para a lagoa.',
    description:'O antigo Ramada tem duas fileiras de varandas de cada lado da entrada. As fotos do hotel orientaram a curva da fachada, o salão de pé-direito duplo e o perfil da piscina. As cotas, a distribuição da suíte e as conexões internas são estimadas. Toque no botão do elevador ou pressione X.',
    access:'Interiores virtuais de um hotel privado',
    source:'https://www.letsatlantica.com.br/hotel/transamerica-lagoa-santa'
  },
  lagoon:{
    name:'Lagoon Prime Hotel',area:'Joana d’Arc · MG-010',stops:['lagoon','saguao','relogios','mesaslagoon','dequelagoon','rooftop','janelalagoon'],
    summary:'Entre pela marquise de vidro. Vire à esquerda perto dos relógios e pegue o elevador para o terraço. Suba ao deque e olhe para a lagoa ao amanhecer.',
    description:'A torre recua em degraus na esquina com a Rua Cônego Calazans. A fachada, o saguão e o deque seguem imagens do hotel. A altura entre pisos e a orientação da piscina são estimadas. No elevador virtual, toque no botão ou pressione X. Experimente ajustar a hora para 6h36.',
    access:'Saguão e cobertura virtuais de um hotel privado',
    source:'https://www.lagoonprimehotel.com.br/'
  },
  esuites:{
    name:'eSuites SPA Lagoa Santa',area:'Orla oeste · Rua dos Operários',stops:['esuites','hotelspa','recepcao','restaurante','piscina','solario','varanda'],
    summary:'Chegue pela rua alta, atravesse a recepção e desça ao pátio. Entre as duas alas escalonadas, a borda da piscina enquadra a Lagoa Central.',
    description:'O contorno em U e a piscina seguem a ortofoto municipal. A fachada, o balcão, o restaurante e o mobiliário são interpretações do passeio virtual do hotel. A escada e a posição das salas são aproximações para explorar o modelo. O elevador virtual à esquerda da entrada dá acesso à varanda sul.',
    access:'Passeio virtual em propriedade privada',
    source:'https://tour.hotelspalagoasanta.com.br/'
  },
  olhos:{
    name:'Lagoa Olhos d’Água',area:'Dr. Lund e Recanto do Poeta',stops:['olhos','pista','academia','espelho'],
    summary:'Siga as luminárias pela sombra dos jamelões até a academia. No outro lado da lagoa, a Avenida das Palmeiras acompanha a curva do braço oeste.',
    description:'A pista liga as margens junto a quatro bairros. Posições aproximadas dos equipamentos, dos bancos e da arborização seguem as fotos da vistoria municipal de setembro de 2026. A caminhada virtual tem cerca de 1,92 km.',
    access:'Volta completa a pé ou em voo',
    source:'https://www.lagoasanta.mg.gov.br/codema-pautas-reunioes?download=38839%3A2026-10-16-40a-re#page=42'
  },
  mercadao:{
    name:'Mercadão Internacional',area:'Jardim Ipê · Rua das Árvores',stops:['mercadao','vilarejo','bancas','galeria','fumaca'],
    summary:'Repare nas portas coloridas do casario. Passe sob o arco e percorra as bancas até a exposição. No cruzamento central, a saída leste leva ao pátio do avião.',
    description:'O artista Waldney de Araújo Guedes se inspirou nas fazendas e nos casarões de Minas. O galpão do mapa acompanha o contorno aéreo. A disposição das bancas é uma interpretação e as doze pinturas foram criadas para esta galeria virtual.',
    access:'Rua cenográfica, bancas e galeria',
    source:'https://curtalagoa.com.br/mercadao-2/'
  },
  ppsma:{
    name:'Boeing 737-200 · PP-SMA',area:'Mercadão Internacional',stops:['ppsma','escada737','cabine'],
    summary:'Dê a volta no avião até a porta da frente. Suba a escada e vire à direita para percorrer o corredor entre as poltronas.',
    description:'O antigo avião da VASP está representado no pátio, com a faixa azul desgastada e as asas sem motores. As dimensões seguem o desenho técnico da Boeing. A cabine recria uma configuração de época para o passeio virtual. O acesso real pode ser diferente.',
    access:'Pátio, escada e cabine no mapa',
    source:'https://mapacultural.lagoasanta.mg.gov.br/espaco/38/'
  },
  aviaozinho:{
    name:'Aviãozinho da entrada',area:'MG-010 · Av. Salgado Filho',
    stops:['aviaozinho','painelt6','motort6','asast6','capotat6','altot6'],
    summary:'Procure o 1378 na fuselagem. Dê a volta no canteiro, olhe para o motor radial e passe sob a asa. Na vista alta, repare na parte reta entre as duas asas elevadas.',
    description:'O T-6 em pedestal marca a entrada do Parque Aeronáutico. A ficha do Museu Aeroespacial indica 8,8 m de comprimento e 12,9 m de envergadura para o T-6D. A pintura e a placa seguem fotos do monumento. O pedestal, a inclinação, os assentos e o jardim são estimativas.',
    access:'Volta virtual pelo jardim externo e vistas aéreas',
    source:'https://www2.fab.mil.br/musal/index.php/aeronaves-em-exposicao?catid=55&id=347&view=article'
  },
  topo:{
    name:'Topo do Mundo',area:'Encosta leste · LGT-025',stops:['topo','carlosdias','lgt025','bifurcacao','encosta','crista','bicicleta','lgt305'],
    summary:'Da Rua Carlos Dias Ribeiro, siga pela LGT-025 e vire à direita na trilha estreita. Olhe para oeste na subida. A Lagoa Central aparece por trás do morro. A volta pela LGT-305 termina na bifurcação.',
    description:'A trilha municipal tem 3,681 km. No modelo são 3,67 km em planta e 168 m de subida acumulada. O caminho estreito na encosta é aproximado. A bicicleta é um detalhe de cena. Escolha uma etapa no perfil para ir direto à vista da lagoa.',
    access:'Percurso virtual · acesso real não verificado',
    source:'https://geo.lagoasanta.mg.gov.br/server/rest/services/Hosted/Trajetos_Turismo/FeatureServer/0'
  },
  iate:{
    name:'Iate Clube e píer do Joá',area:'Orla leste',stops:['iate','pier'],
    summary:'Atravesse o pórtico azul e siga a alameda de palmeiras até a ponta do píer.',
    description:'As alas curvas do antigo Clube Náutico Joá acompanham a avenida. Da água, procure a escada em espiral e o mirante circular. A implantação segue a planta municipal e o píer acompanha a linha visível no CBERS-4A. A altura das alas e o jardim são aproximados.',
    access:'Passagem e píer a pé',
    source:'https://mapacultural.lagoasanta.mg.gov.br/espaco/15/'
  }
}
