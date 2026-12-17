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
