export type Chapter={
  name:string; area:string; summary:string; description:string; source:string; access:string; stops:string[]
}
export const guide:Record<string,Chapter>={
  iate:{
    name:'Iate Clube e píer do Joá',area:'Orla leste',stops:['iate','pier'],
    summary:'Atravesse o pórtico azul e siga a alameda de palmeiras até a ponta do píer.',
    description:'As alas curvas do antigo Clube Náutico Joá acompanham a avenida. Da água, procure a escada em espiral e o mirante circular. A implantação segue a planta municipal e o píer acompanha a linha visível no CBERS-4A. A altura das alas e o jardim são aproximados.',
    access:'Passagem e píer a pé',
    source:'https://mapacultural.lagoasanta.mg.gov.br/espaco/15/'
  }
}
