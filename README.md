# Lagoa Santa em 3D

**[Explorar a cidade](https://tarikdsm.github.io/mapa_lagoa_santa_3D/)** · [Filme interativo de 90 segundos](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?filme=1) · [MG-010 e Francisco Botelho](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=mg) · [Passeio pela orla](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?modo=passeio&hora=10) · [Entardecer](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?hora=17.1)

Mapa 3D navegável de Lagoa Santa, Minas Gerais. O recorte de 8,960 × 5,376 km inclui a Lagoa Central, o Centro, Joá, Várzea, a Lagoa Olhos d’Água e parte do entorno. A cena abre em órbita. Use um navegador com WebGL 2 e aceleração gráfica.

[![Vista aérea do modelo de Lagoa Santa](public/lagoa-santa.jpg)](https://tarikdsm.github.io/mapa_lagoa_santa_3D/)

| Ação | Controle |
| --- | --- |
| Órbita, voo e caminhada | 1, 2 e 3 |
| Olhar e aproximar | Arrastar e girar a roda do mouse |
| Mover, acelerar, subir e descer em voo | W A S D, Shift, E e Q |
| Ativar ou desativar o controle de jogos | U, depois solte os botões e analógicos |
| Usar o elevador perto de uma porta sinalizada | X ou botão na tela |
| Apresentação em 20 cenas | I, setas para mudar de cena, espaço para pausar e Esc para explorar |
| Roteiro pela cidade | J, Page Up e Page Down para mudar de vista, K para pausar ou continuar |
| Passeios na orla e caminhadas pelos pontos de interesse | P, escolha o percurso pelo nome e use espaço para pausar |
| Procurar um lugar ou par de coordenadas | / |
| Abrir mapa, camadas e hora do dia | M, L e T |
| Consultar terreno e edifícios | Clique sobre o mapa 3D |
| Medir distância, desnível e perfil | G e cliques sucessivos |
| Abrir fotos 360° no trecho disponível | B |
| Copiar link com posição, ângulos e horário | C |
| Voltar ao início, ocultar a interface, ver ajuda | R, H e ? |

[Pesquisa, fontes e limites de precisão](docs/pesquisa.md) · [Guia de integração](docs/integracao.md) · [Versões e arquivos](https://github.com/tarikdsm/mapa_lagoa_santa_3D/releases)

## Lagoa Santa em 90 segundos

Em **Roteiro**, escolha **Filme de 90 s**. O botão **Explorar aqui** deixa você no mesmo ponto da tomada, inclusive dentro da Matriz ou no andar superior do hotel. Você pode também usar **W** para assumir o movimento. Com **C** você sai da apresentação e copia a posição atual.

[Abrir a apresentação](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?filme=1) · [Cúpula da Matriz](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?filme=1&segundo=29&pausa=1) · [MG-010](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?filme=1&segundo=47&pausa=1) · [Terraço do Lagoon Prime](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?filme=1&segundo=83&pausa=1)

[Baixar em MP4 · Full HD, sem áudio, 97 MiB](https://github.com/tarikdsm/mapa_lagoa_santa_3D/releases/download/v0.4.1/Lagoa-Santa-90s.mp4). A apresentação interativa é renderizada ao vivo. Para criar o MP4 localmente, use `npm run filme` com o FFmpeg disponível no PATH. O vídeo inclui sete segundos adicionais de créditos. Para gerar apenas os quadros de conferência, use `node tools/filme.mjs --prova`.

## Passeios contínuos

| Percurso | Na altura dos olhos | Voo panorâmico |
| --- | --- | --- |
| Lagoa Central | [Calçadão · 6,48 km](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=calcada&hora=13.6) | [Volta · 6,50 km](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?modo=passeio&hora=10) |
| Lagoa Olhos d’Água | [Pista · 1,92 km](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=olhos&hora=14.5) | [Recanto do Poeta](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=recanto&hora=15.2) |

Mude de percurso pelo seletor no rodapé. Arraste para olhar ao redor e ajuste a velocidade de 0,5× a 4×. Nos percursos a pé de mais de 1 km há também 8× e 16×. Ao apertar W ou sair da caminhada automática, você continua a pé no mesmo lugar. A tecla C copia um link que preserva a posição, os ângulos, o circuito, a velocidade e a pausa.

### Topo do Mundo

[Chegar à vista da lagoa](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=topo&trecho=2390.57&pausa=1&hora=16.22&campo=31) · [Bicicleta na crista](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=bicicleta&hora=14.4) · [Percurso a 16×](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=topo&velocidade=16&hora=15.5)

Na trilha, arraste o marcador amarelo sobre o perfil de altitude ou escolha uma etapa pelo nome. O número com a seta indica a subida acumulada de todo o percurso. A versão longa começa na Rua Carlos Dias Ribeiro, passa pela crista e termina de volta à bifurcação da LGT-025. O caminho estreito na encosta tem traçado estimado. A visita é virtual e o acesso em campo não foi verificado.

### Caminhadas guiadas

Cada percurso abaixo atravessa o lugar sem cortes. Use **Espaço** para pausar e retomar, arraste para olhar em outra direção e assuma a caminhada com **W**. No fim, a câmera fica onde chegou. O botão de reprodução reinicia o percurso. Os tempos são aproximados a 1×.

| Passeio | Distância horizontal | Tempo |
| --- | ---: | ---: |
| [Capela do Rosário · do portão ao altar](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=rosario&hora=10.3) | 35 m | 28 s |
| [Matriz · escadaria, cúpula e presbitério](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=matriz&hora=10.8) | 45 m | 36 s |
| [Igreja de São Sebastião · portal, nave e vitrais](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=sebastiao&hora=15.47) | 50 m | 41 s |
| [Perpétuo Socorro · da rua à capela lateral](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=socorro&hora=9.4) | 45 m | 37 s |
| [Praça Dr. Lund · da rua ao anfiteatro](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=lund&hora=15.3) | 68 m | 41 s |
| [Cemitério de Lund · pelo jardim](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=tumulo&hora=13.9) | 41 m | 35 s |
| [Praça Floriano Peixoto · da faixa ao CAALE](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=floriano&hora=10.25) | 127 m | 82 s |
| [Fluminense · da entrada até a janela da sede](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=fluminense&hora=10.73) | 134 m | 76 s |
| [Campo do Lagoa · da Rua João Pinheiro à arquibancada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=estadio&hora=10.3) | 223 m | 125 s |
| [Areião · do pórtico à lagoa ao entardecer](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=areiao&hora=16.8) | 175 m | 122 s |
| [Areião · da peteca ao vôlei pelo parcão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=peteca&hora=9.6) | 136 m | 98 s |
| [Ninho Skate Park · da entrada ao fundo do bowl](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=ninho&hora=10.43) | 195 m | 125 s |
| [Praça da Bíblia · jardins e bandeira](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=biblia&hora=10.9) | 124 m | 83 s |
| [Rodoviária · embarque na linha 6002 Lapinha](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=rodoviaria&hora=10.35) | 131 m | 105 s |
| [Topo do Mundo · da LGT-305 à vista da lagoa](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=crista&hora=16.45) | 179 m | 2 min 04 s |
| [Topo do Mundo · subida e volta pela crista](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=topo&hora=15.5) | 3.671 m | 37 min 08 s |
| [CAALE · as duas salas da exposição](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=caale&hora=10) | 26 m | 30 s |
| [Feira Lagoa Artesanta · entre os toldos da orla](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=feira&hora=10) | 232 m | 139 s |
| [Mercadão · do pórtico à galeria](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=mercadao&hora=14.47) | 80 m | 49 s |
| [Meu Bhar Orla · do deque ao bar](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=meubhar&hora=19.51) | 31 m | 27 s |
| [Cabana da Praia · salão e varanda](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=cabana&hora=11.32) | 51 m | 40 s |
| [Na Brasa Grill · da orla ao salão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=nabrasa&hora=10.62) | 32 m | 28 s |
| [Don Biondini · da rua ao mural](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=donbiondini&hora=18.6) | 31 m | 26 s |
| [Florença · da lanchonete ao supermercado](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=florenca&hora=11.7) | 55 m | 49 s |
| [Brasil Cacau · vitrine de Natal e balcões](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=brasilcacau&hora=10.87) | 16 m | 17 s |
| [Lagoa Colchões · da placa ao mostruário](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=lagoacolchoes&hora=10.94) | 15 m | 15 s |
| [O Boticário · perfumes e presentes](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=boticarionilo&hora=11.2) | 13 m | 14 s |
| [Rapha’s Moda · entre as duas portas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=raphas&hora=11.33) | 29 m | 29 s |
| [Amigo & Cia · do passeio ao pet shop](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=amigoecia&hora=11.55) | 18 m | 19 s |
| [Hotel Lund · da calçada ao quarto triplo](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=hotellund&hora=11.7) | 59 m | 61 s |
| [FarMelhor · da marquise ao balcão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=farmelhor&hora=18.92) | 32 m | 37 s |
| [Boca do Rancho · a pista do Shell](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=rancho&hora=11.63) | 53 m | 39 s |
| [Renata Móveis · da calçada à cristaleira](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=renata&hora=10.78) | 30 m | 25 s |
| [Posto Rubão · entre as duas ilhas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=rubao&hora=17.71) | 71 m | 48 s |
| [Atual Auto Peças · do pátio ao balcão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=atual&hora=10.61) | 65 m | 47 s |
| [Lavô · da vidraça às máquinas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=lavo&hora=11.67) | 22 m | 24 s |
| [Entrefarma · da rampa ao balcão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=entrefarma&hora=11.58) | 39 m | 33 s |
| [Mart Minas · das frutas aos caixas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=martminas&hora=11.4) | 132 m | 88 s |
| [Posto Preferido · da pista à conveniência](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=preferido&hora=17.83) | 55 m | 39 s |
| [Aviãozinho T-6 · volta pelo canteiro](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=aviaozinho&hora=16.33) | 48 m | 44 s |
| [Boeing 737 · escada e cabine](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=ppsma&hora=15.47) | 27 m | 28 s |
| [Iate Clube · píer do Joá](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=iate&hora=14.4) | 145 m | 82 s |
| [Praça Felipe Rodrigues · travessia até o píer](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=felipe&hora=10.67) | 134 m | 72 s |
| [Parque Girassol · jardim e brinquedos](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=girassol&hora=14.06) | 63 m | 46 s |
| [UAIffel · pelos arcos e pelo terraço vizinho](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=uaiffel&hora=16.1) | 80 m | 59 s |
| [Praça do Piquenique · pela passarela](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=piquenique&hora=14.1) | 80 m | 55 s |
| [Lagoa Olhos d’Água · academia até a margem](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=academia&hora=15.47) | 27 m | 22 s |
| [eSuites · da rua à piscina](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=esuites&hora=11.5) | 81 m | 53 s |
| [Lagoon Prime · deque superior](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=lagoon&hora=7.2) | 36 m | 28 s |
| [Transamerica · da cascata ao mirante](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=atlantica&hora=8.55) | 21 m | 20 s |

## Lugares para conhecer

[Iniciar a visita automática](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=1&hora=10.2) ou [começar pela Capela do Rosário](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=rosario). A visita pausa quando você assume a câmera. Use **Conhecer** para ler sobre o lugar, consultar a referência pública e escolher uma vista. Você pode andar livremente entre as paradas.

- [Matriz](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=matriz&hora=15) · atravesse as portas, [percorra a nave](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=santuario&hora=10.2) e [olhe para a cúpula](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=cupula). Ao norte, visite a [Praça Mãe da Piedade](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=piedade&hora=10.2).

- [Sobrado de Mamaca](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=mamaca&hora=14.2), [Escola Dr. Lund](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=escola&hora=14.2) e [biblioteca escolar](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=biblioteca&hora=10.7) · veja as fachadas históricas a partir da rua.

- [Capela do Rosário](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=rosario&hora=14.6) · entre pelo adro ou comece [dentro da nave](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=nave&hora=10.2), entre os bancos e o púlpito.

- [Praça Dr. Lund](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=lund&hora=10.2) · [ir até a fonte](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=fonte&hora=10.2) ou [subir a arquibancada a partir do palco](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=teatro).

- [Antigo Iate Clube](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=iate&hora=10) · já em modo caminhada, atravesse o portão e siga entre as palmeiras.
- [Píer do Joá](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=pier&hora=14.6) · observe as fachadas curvas do lado da água. Vire para ver o outro lado da Lagoa Central.

- [Túmulo de Peter Lund e colaboradores](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=tumulo&hora=10.2) · passe pelo portão da Rua Caiçara, visite o busto e caminhe até o pequizeiro.

- [Praça Felipe Rodrigues](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=letreiro&hora=10.2) · contorne o coração vermelho e siga pela faixa até o [píer da orla norte](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=embarque&hora=16.4).

- [Parque Girassol](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=girassol&hora=14.3) · atravesse o Horto Florestal e explore o [jardim sensorial](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=brinquedos).

- [Torre UAIffel](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=uaiffel&hora=16.7) · atravesse os arcos e suba ao terraço em frente à lagoa.

- [Aviãozinho da entrada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=aviaozinho&hora=16.45) · passe sob a asa do 1378 e veja de perto o motor e a cabine do T-6.
- [Boeing 737-200 PP-SMA](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=ppsma&hora=14.6) · explore o pátio do Mercadão e suba à cabine virtual.

- [Mercadão Internacional](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=mercadao) · casario, bancas, exposição de arte e Maria Fumaça.

- [Praça Marechal Floriano Peixoto](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=floriano&hora=10.25) · veja os [jardins de cima](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=ilhas&hora=10.25) e o [chafariz iluminado](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=chafariz&hora=19.4). Ao terminar a [caminhada até o museu](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=floriano&hora=10.25), mantenha **W** pressionado para entrar.
- [Campo do Fluminense](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=fluminense&hora=19.4) · veja a arena iluminada e a Lagoa Central. Entre pelo [salão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=salaoarena&hora=15) ou veja o gramado da [janela da sede](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=janelatri&hora=15.6).
- [Estádio Dr. Lindouro Avelar](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=estadio&hora=10.3) · entre pelo [campo society](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=society&hora=10.3), caminhe na [arquibancada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=arquibancada&hora=10.3) e veja os [refletores à noite](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=estadio&hora=19.4). No fim da visita a pé, **W** desce pela outra escada até o gramado.

- [Areião](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=areiao&hora=9.5) · passe sob o pergolado, atravesse a ponte do [parquinho](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=playareiao) e siga até o [quiosque](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=quiosque&hora=10.5). Veja as [quatro quadras iluminadas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=chafir&hora=19.4) e as [garças ao entardecer](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=beiradagua&hora=16.8).

- [Ninho Skate Park](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=ninho&hora=10.43) · suba as escadas da [pista street](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=street), desça até o [fundo do bowl](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=fundobowl) e veja a [rotatória à noite](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=ninho&hora=19.4).

- [Rodoviária](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=rodoviaria&hora=10.35) · siga da [ilha das palmeiras](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=plataforma) ao [guichê 08](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=guiche), visite o café e entre no [ônibus](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=onibus&hora=10.35). Ao final do passeio, pressione **W** para sair pela porta de trás. Veja também a [baia iluminada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=rodoviaria&hora=19.5).

- [CAALE](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=caale&hora=13.8) · entre pela porta de correr, percorra as salas e leia os painéis da exposição virtual.

- [Praça do Piquenique Literário](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=piquenique&hora=13.6) · Caminhe entre o pergolado, a roda de leitura, o parquinho e as garças na margem.

- [Lagoa Olhos d’Água](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=olhos&hora=14.3) · academia ao ar livre, pérgola e [braço oeste ao entardecer](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=espelho&hora=16.1).

- [eSuites SPA](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=esuites&hora=11.5) · [Recepção](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=recepcao) · [Pátio da piscina](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=piscina&hora=11.5)

- [Lagoon Prime Hotel](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=lagoon&hora=15.5) · [Saguão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=saguao) · [Amanhecer na cobertura](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=rooftop&hora=6.6)

- [Transamerica](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=transamerica&hora=14.4) · Atravesse a torre de vidro, visite a [suíte](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=suite) e acompanhe o nascer do sol na [cobertura](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=parapeito&hora=7.4).

- [Feira Lagoa Artesanta](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=feira&hora=10) · veja a [curva dos toldos verdes](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=toldos&hora=11.8), entre nas passagens e compare com a [avenida livre](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=toldos&feira=0&hora=11.8). Use **L** para ligar e desligar a feira.

- [São Sebastião da Várzea](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=sebastiao&hora=15.47) · caminhe sob as duas torres, entre os bancos e até os vitrais da [nave lateral](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=vitrais).

- [Capela Nossa Senhora do Perpétuo Socorro](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=socorro&hora=9.4) · veja de cima a [cúpula de vidro verde](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=campanario&hora=10) e entre na [nave à luz dos lustres](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=lustres&hora=19.5).

- [Praça da Bíblia](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=biblia&hora=10.9) · veja o [desenho dos canteiros](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=jardimbiblia&hora=11.4), o [mastro de 38 m](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=mastrobiblia&hora=10.4) e a [bandeira com a lagoa ao fundo](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=bandeira&hora=9.85). Para olhar de baixo, [pare sob as palmeiras](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?trilha=biblia&trecho=113.06&pausa=1&hora=11.44&campo=37).

Clique nas construções especiais para ler a descrição e ver a referência. Consulte as [fontes de cada local](docs/lugares.md).

Clique em qualquer parte de um marco para consultar a cota, a altura sobre o solo ou sobre a água e o ângulo da face selecionada. Em **GeoJSON** você salva esse ponto 3D com as medidas do modelo. Use **A pé aqui** em um piso livre para explorar o andar clicado. A tecla **G** mede o perfil do terreno.

## Comércio

Abra a lupa e escolha **Comércio** para filtrar por nome, rua, ramo ou tipo de referência. Use **Ver no mapa** para explorar os resultados sobre a cidade ou na imagem de satélite. Toque num número para separar os estabelecimentos agrupados. O catálogo também funciona no HTML offline. Os links externos precisam de internet.

- [746 fichas do recorte](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1) · [restaurantes e lanches](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&ramo=comida) · [bares](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&ramo=bares) · [mercados](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&ramo=mercados&mapa=1) · [postos](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&ramo=postos&mapa=1).
- [Fachadas fotografadas em 2025 e 2026](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&filtro=fachada) · [locais com imagens de referência](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&filtro=visual) · [datas e descrição das fotos](docs/comercio.md#referências-visuais).
- [Locais com modelo 3D próprio](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&filtro=3d) · [fichas com foto do guia municipal](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?comercio=1&filtro=foto) · [critérios e fontes](docs/comercio.md).

As posições aproximadas servem para orientar a pesquisa. As fichas indicam o que já foi modelado e o que ainda precisa de conferência. Um endereço pode ter mudado de ocupante.

### Avenida Prefeito João Daher

- [Renata Móveis](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=renata&hora=10.78) · entre pelo [número 755](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=vitrinerenata&hora=10.78) e visite a [sala de jantar](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=buferenata&hora=10.78) e a [cristaleira iluminada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=cristaleira&hora=18.97).
- [Posto Rubão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=rubao&hora=17.71) · atravesse a [pista iluminada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=rubnoite&hora=19.41), entre na [Atual Auto Peças](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=atual&hora=10.61) e visite a [Lavô](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=lavo&hora=11.67) e a [Entrefarma](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=entrefarma&hora=11.58).
- [Mart Minas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=martminas&hora=11.4) · entre pelo [toldo verde](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=entradamart&hora=11.4), atravesse o [hortifruti](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=hortifruti&hora=11.4) e o [atacado](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=atacado&hora=11.4) até os [caixas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=caixasmart&hora=19.35). A divisão dos setores é uma estimativa.

### Avenida Acadêmico Nilo Figueiredo

- [Florença · padaria e supermercado](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=florenca&hora=11.7) · entre na [lanchonete](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=cafeflor) e siga até o [hortifruti](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=feiraflor). Veja o [letreiro à noite](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=florenca&hora=19.1).
- Na [calçada ondulada](docs/comercio.md#florença-e-as-lojas-da-calçada-ondulada), entre na [Brasil Cacau](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=brasilcacau), [Lagoa Colchões](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=lagoacolchoes), [O Boticário](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=boticarionilo), [Rapha’s Moda](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=raphas) ou [Amigo & Cia](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=amigoecia).
- [Hotel Lund](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=hotellund&hora=11.7) · entre pelo [número 2563](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=portalhotel&hora=11.7) e suba a escada até a [sala de TV](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=salalund&hora=16.47), a [recepção](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=recepcaolund&hora=11.3) e o [quarto triplo](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=quartolund&hora=11.56). O piso muda automaticamente ao cruzar o patamar.
- [FarMelhor](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=farmelhor&hora=18.92) · siga sob a [marquise vermelha](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=portafarmelhor&hora=11.23), contorne as estantes ao lado do [balcão](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=balcaofarmelhor&hora=11.28) e olhe para o [posto](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=gondolasfar&hora=12.44).
- [Shell Boca do Rancho](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=rancho&hora=11.63) · entre pela [avenida](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=pistashell&hora=12.3), passe entre as [ilhas de abastecimento](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=bombashell&hora=11.08) e saia pela [Comandante Victor](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=saidashell&hora=17.31).
- [Posto Preferido](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=preferido&hora=17.83) · passe pela [primeira ilha](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=bombas&hora=10.55), veja a [faixa iluminada](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=pistapref&hora=19.25) e entre na [conveniência](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=lojapref&hora=18.74).

### Comércio na orla

- [Meu Bhar Orla](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=meubhar&hora=19.51) · veja a [caneca do letreiro](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=letreirobhar&hora=19.3) e siga os cordões de luz até o [balcão de tijolos](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=balcaobhar&hora=19.62).
- [Cabana da Praia](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=cabana&hora=11.32) · entre pelo [portal de madeira](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=portalcabana&hora=11.21), passe pelo [bufê](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=bufecabana&hora=10.36) e veja o [entardecer da varanda](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=varandacabana&hora=17.6).
- [Na Brasa Grill](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=nabrasa&hora=10.62) · passe pelo [portão da orla](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=portaogrill&hora=11.23), siga até o [balcão iluminado](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=balcaogrill&hora=19.73) e veja a [lagoa entre as colunas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=vistagrill&hora=10.2).
- [Don Biondini](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?roteiro=donbiondini&hora=18.42) · passe pela [entrada de vidro](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=portalbiondini&hora=18.5), caminhe entre as [mesas da cantina](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lugar=salaobiondini&hora=18.3) e procure a ponte no mural.

## Fachadas e ruas

Veja o [levantamento de comércios](docs/comercio.md), com as fichas fotográficas de alimentação, a relação de postos e a conferência de nomes e endereços.

Selecione um telhado, uma vitrine ou uma placa e clique em **Ver fachada**. A câmera vai para a rua à altura dos olhos. Caminhe com **WASD** ou use os controles de toque. Em **Comparar no Street View**, o visualizador abre o Google Maps com posição e direção sugeridas. A cobertura de panoramas varia conforme a rua.

- [Rua Acadêmico Nilo Figueiredo](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?fachada=00e03df9-09a8-41de-a005-dccf89c8b20e&hora=11) · vitrine, prateleiras, portas e pavimento superior.
- [Avenida Álvaro José dos Santos](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?fachada=0b86749f-73d2-4ba6-b69b-3996543ea7fb&hora=19.6) · restaurante ilustrativo em uma ladeira, com toldo e iluminação noturna.
- [Rua Conde Dolabela Portela](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?fachada=0cf26ef3-39d2-4a64-a14d-253b10db8be8&hora=10.3) · fachada comercial sob as janelas do segundo piso.

Há 22.702 vistas de rua calculadas no cenário. O cadastro do IBGE de 2022 sugere a atividade em 236 frentes. A posição da entrada, as vitrines, as cores e os letreiros são estimativas. Uma loja pode ter mudado ou fechado. Veja o [método](docs/pesquisa.md#fachadas-e-ladeiras) e os [dados para jogos e SIG](docs/integracao.md#fachadas-e-ruas).

## Carros nas ruas

[Caminhe pela Rua São João](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?lat=-19.62556645&lon=-43.89313671&modo=caminhada&rumo=357.014&inclinacao=-11&campo=46&hora=11.4) para ver como as rodas acompanham a ladeira. O mapa distribui 1.717 carros cenográficos de três tipos. Em **Camadas**, desligue **Carros nas ruas** para liberar o caminho. Os carros dos pátios dos marcos continuam no lugar. A escolha acompanha o link compartilhado. Veja o [método](docs/pesquisa.md#estacionamento) e a [integração no jogo](docs/integracao.md#carros).

## À noite

[Caminhar pela Avenida Getúlio Vargas](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?modo=caminhada&lat=-19.640640&lon=-43.888067&rumo=310.03&inclinacao=4&campo=62&hora=19.56) · [Voar sobre a Avenida Prefeito João Daher](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?modo=voo&lat=-19.631308&lon=-43.901091&rumo=181.302&inclinacao=-21&distancia=24&campo=47&hora=19.26)

Clique na haste ou no braço de um poste para consultar a origem da posição, a altura e a direção da luminária. **GeoJSON** salva a base do poste. Dos 9.812 postes viários, 8.273 foram ajustados a partir de pontos de luz registrados pela Prefeitura e 1.539 completam a cena por estimativa. A altura e os braços são aproximações visuais. Veja o [método](docs/pesquisa.md#iluminação-das-vias) e os [dados e colisões para jogos](docs/integracao.md#postes).

## Solo e vegetação

[Caminhar sob as árvores perto do Ninho](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?modo=caminhada&lat=-19.62377204&lon=-43.88338063&rumo=-31&inclinacao=-5&hora=15.46) · [Ver o terreno avermelhado](https://tarikdsm.github.io/mapa_lagoa_santa_3D/?modo=caminhada&lat=-19.62392719&lon=-43.88508648&rumo=143&inclinacao=-12&hora=13.21)

Clique no chão para consultar a cobertura estimada. A cena usa as [bandas vermelha e infravermelha do INPE](https://data.inpe.br/bdc/stac/v1/collections/CB4A-WPM-L4-DN-1/items/CBERS_4A_WPM_20260723_200_138_L4), a cor da imagem orbital e a distribuição de copas e construções. Em **Camadas**, alterne entre **Mundo 3D** e **Satélite** para comparar a mesma área. A vegetação baixa em 3D aparece perto da câmera a partir da qualidade média.

O [guia de integração](docs/integracao.md#cobertura-do-solo) descreve o acesso aos três pesos visuais pelo módulo Three.js, pelo GeoJSON e pelo GeoTIFF de cobertura. Veja também o [método e as limitações](docs/pesquisa.md#cobertura-do-solo).

## Como o modelo foi feito

Há 30.251 volumes construídos, 14 superfícies de água e 452,42 km de eixos mapeados, incluindo vias de acesso e pistas. O relevo de origem tem cerca de 30 m de resolução, interpolado numa malha de 8 m com ajustes nas margens e vias. As alturas de 25.711 edificações usam estimativas orbitais. Formas de telhados, fachadas, vegetação, mobiliário e elementos sem medições são interpretações visuais. O modelo serve para exploração e desenvolvimento de cenas. Obras e levantamentos cadastrais exigem dados de campo.

As coordenadas usam metros, WGS 84 / UTM 23S, EPSG 32723. X aponta para leste, Y para cima e −Z para norte. Para converter a posição local, use `E = 616448 + X`, `N = 7827712 − Z` e `H ≈ 738 + Y`.

## Executar localmente

Use Node.js 22.13 ou posterior. A publicação usa Node 26.

```sh
npm ci
npm run dev
```

`npm test` executa os testes de geometria e navegação. `npm run portable` compila uma versão autônoma em `output/Lagoa-Santa.html`. A versão publicada é gerada de `main` pelo [fluxo do GitHub Pages](.github/workflows/pages.yml).

## Baixar uma versão

O mapa online recebe as atualizações de `main`. Os pacotes são publicados em versões numeradas com somas SHA-256.

| Pacote | Como usar |
| --- | --- |
| [Offline](https://github.com/tarikdsm/mapa_lagoa_santa_3D/releases/latest/download/Lagoa-Santa-Offline.zip) | Extraia o ZIP e abra `Lagoa-Santa.html` no navegador. |
| [Cena 3D](https://github.com/tarikdsm/mapa_lagoa_santa_3D/releases/latest/download/Lagoa-Santa-GLB.zip) | Importe o GLB no editor 3D. Para percorrer a praça, selecione a câmera `LS_Walk` e a animação `LS_floriano`. |
| [Dados geográficos](https://github.com/tarikdsm/mapa_lagoa_santa_3D/releases/latest/download/Lagoa-Santa-GIS.zip) | Abra o GeoPackage e os GeoTIFF no QGIS. |
| [Biblioteca Three.js](https://github.com/tarikdsm/mapa_lagoa_santa_3D/releases/latest/download/Lagoa-Santa-ThreeJS.zip) | Entre em `ThreeJS` e rode `node servir.mjs --open`. O ZIP traz também o pacote de instalação para npm. |

## Reutilizar o mapa

- [Módulo para Three.js](docs/integracao.md). `npm run kit` gera a biblioteca, os tipos e um exemplo isolado. `npm run test:kit` verifica iluminação, passeio, descarte da cena e uma malha de colisão. Os setores fornecem triângulos de terreno, pavimento e construções em metros.
- `npm run export` produz `output/GLB/Lagoa-Santa.glb` com texturas incorporadas, terreno, volumes, ruas, guias, copas, água e destaques locais. O acabamento das ruas tem maior detalhe nos pontos de interesse. Materiais em movimento e efeitos de iluminação pertencem ao visualizador.
- Os [percursos de câmera](docs/integracao.md#usar-uma-caminhada-do-glb) são animações a 30 quadros por segundo. Veja também a camada `caminhadas` no GeoPackage e as posições do piso e da câmera em `GIS/caminhadas.json`.
- `npm run export -- --compacto` omite guias e detalhes próximos. `--setores` grava também blocos de até 1.024 m, com a mesma origem e um arquivo compartilhado para água e marcos locais.
- `npm run validate` testa o GLB completo com o validador da Khronos e renderiza com GLTFLoader. O preparo de texturas e os testes visuais usam Chrome ou Chromium via Playwright.
- `python -m pip install -r tools/requirements.txt` e `python tools/intercambio.py` geram GeoPackage, GeoJSON, curvas de nível, GeoTIFF, PNG de 16 bits e R16 em `output/GIS`. A elevação em metros é `500 + valor / 100`. As linhas vão de norte a sul e as colunas de oeste a leste. Use a diagonal noroeste–sudeste.

## Dados e créditos

A [base processada](public/data/) está incluída. Mantenha as atribuições e observe os termos aplicáveis a cada recurso.

- Eixos, água e localidades © [colaboradores do OpenStreetMap](https://www.openstreetmap.org/copyright) via [Geofabrik](https://download.geofabrik.de/south-america/brazil/sudeste.html). Edificações da [Overture Maps Foundation](https://docs.overturemaps.org/guides/buildings/), Google Open Buildings, Microsoft e OpenStreetMap. Base vetorial derivada disponível sob [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Altura e presença estimadas com [Open Buildings Temporal V1](https://sites.research.google/gr/open-buildings/temporal), Google Research, 2023. Uso aproximado com agregações do [CNEFE 2022, IBGE](https://www.ibge.gov.br/estatisticas/sociais/populacao/38734-cadastro-nacional-de-enderecos-para-fins-estatisticos.html).
- Relevo [GEDTM30](https://doi.org/10.5069/G9BV7DT1), Y.-F. Ho e T. Hengl, 2025, OpenTopography. Cena orbital [CBERS-4A WPM, INPE](https://data.inpe.br/bdc/stac/v1/collections/CB4A-WPM-PCA-FUSED-1/items/CBERS4A_WPM_PCA_RGB321_20260723_200_138) de 23/07/2026, com registro e cor ajustados. Altura de copa [High Resolution Canopy Height Maps v2](https://registry.opendata.aws/dataforgood-fb-forestsv2/), Meta e World Resources Institute, 2026, consulta em 17/12/2026. Source imagery for CHM © 2016 Vantor. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Horizon produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
- [Pontos de iluminação pública](https://www.lagoasanta.mg.gov.br/attachments/article/10487/ANEXO%207%20-%20Resumo%20cadastro%20IP%20L%20Sta%2004-2024.pdf) da Prefeitura de Lagoa Santa, abril de 2024. A cidade usa posições estimadas nas margens das ruas modeladas.
- [16 fotos de rua](public/data/360/index.json) © Túllio, 18/01/2026, via [Panoramax](https://panoramax.openstreetmap.fr/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Cobrem um trecho rodoviário no sudoeste. O Street View abre em link externo.
- Materiais, árvores e céus de [Poly Haven](https://polyhaven.com/license), CC0. [Lista de autores](docs/materiais.md). [Avisos de Three.js, Proj4js, dependências e fontes](public/LICENCAS.txt).
