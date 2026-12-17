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
  iate:{
    name:'Iate Clube e píer do Joá',area:'Orla leste',stops:['iate','pier'],
    summary:'Atravesse o pórtico azul e siga a alameda de palmeiras até a ponta do píer.',
    description:'As alas curvas do antigo Clube Náutico Joá acompanham a avenida. Da água, procure a escada em espiral e o mirante circular. A implantação segue a planta municipal e o píer acompanha a linha visível no CBERS-4A. A altura das alas e o jardim são aproximados.',
    access:'Passagem e píer a pé',
    source:'https://mapacultural.lagoasanta.mg.gov.br/espaco/15/'
  }
}
