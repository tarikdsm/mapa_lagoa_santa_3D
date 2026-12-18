import type { Activity } from '../world/frontage.ts'

export const signRows=25
export const signHeight=signRows*160
export const signStart=52

// The census is a statistical hint from 2022. No proprietor or brand names.
export const fascia={
  bakery:['PADARIA','',0x984724],
  market:['MERCADO','',0x39684f],
  meal:['RESTAURANTE','',0x942f27],
  snack:['LANCHONETE','',0x9c4426],
  bar:['BAR','',0x204338],
  pharmacy:['FARMÁCIA','',0x176957],
  repair:['OFICINA','',0x223650],
  beauty:['SALÃO','',0x593747],
  pet:['PET SHOP','',0x206572],
  fitness:['ACADEMIA','',0x273340],
  building:['MATERIAIS','',0x355577],
  fashion:['VESTUÁRIO','',0x353947],
  books:['PAPELARIA','',0x305679],
  office:['ESCRITÓRIO','',0x364354],
  shop:['LOJAS','',0x426069],
  school:['ENSINO','',0x27557e],
  health:['SAÚDE','',0x1c696f],
  worship:['TEMPLO','',0x484c53],
  mixed:['GALERIA','',0x374454]
} satisfies Record<Activity,[string,string,number]>
export const symbols=Object.keys(fascia) as Activity[]
