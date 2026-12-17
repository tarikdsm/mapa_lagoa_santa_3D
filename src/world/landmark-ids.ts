import { MATRIZ, ROSARIO } from './roofs.ts'

// Stable identifiers of envelopes replaced by surveyed or visually reconstructed architecture.
// Matching by ID prevents the wrong building changing on a future release of the map.
export const IATE='b9896cf0-4c1b-4b54-a15f-df044e49a77a'
export const LONA='5db78571-3581-417d-88d5-3fe9d89d568f'
export const MAMACA='03e064d9-6d6c-458b-831c-f91048bc00e6'
export const ESCOLA='966d21aa-79ee-4b45-9429-d2145d2ed68f'
export const PADARIA='a1724555-646e-4f3a-9f7a-d10a6a163599'
export const LOJAS='6f30286a-b318-4e98-8a3b-dbd8ffca6318'
// Small raster envelope at the corner of the main church forecourt.
export const ADRO='104876cd-7397-4e16-b3a9-7c17b7cb73ee'
export const replaced=new Set([IATE,LONA,ROSARIO,MAMACA,PADARIA,LOJAS,ESCOLA,MATRIZ,ADRO])
export const accessible=new Set([IATE,LONA,ROSARIO,MATRIZ,ADRO])

/** The older canopy raster misses trees visible around public plazas, while
 * retaining trees that stand in the way of new stairs and restored gateways.
 * These visual additions are independent of the count in the canopy dataset. */
export const planted=[
  [-1309.82,-1794.35,10.56,356],[-1315.73,-1782.78,8.98,382],[-1303.43,-1798.98,9.43,368],
  [-1286.74,-1776.07,7.8,656],[-1301.19,-1768.46,9.36,722],[-1288.28,-1780.62,8.96,671],
  [-1317.02,-1784.57,9.3,719],[-1307.22,-1796.26,7.82,386],[-1311.64,-1788.73,9.65,389],
  [-1294.4,-1790.74,7.81,359],[-1303.7,-1770.4,9.42,356],
  [-479.43,-1442.72,10.64,723],[-470.163,-1455.439,5.57,688],
  [-200.196,-1604.43,8.78,369],[-205.699,-1606.074,7.54,346],
  [-301.1,-1609.3,9.31,356],[-300.57,-1601.66,8.9,343],[-297.368,-1595.19,7.816,745],
  [-294.81,-1589.47,9.28,346],[-290.91,-1582.26,7.65,345],[-288.03,-1576.98,8.72,349],
  [-285.16,-1616.28,8.69,722],[-277.16,-1617.2,9.65,329],[-265.1,-1617.99,8.08,349],
  [-254.91,-1619.05,8.668,379],[-245.135,-1619.62,8.47,318],
  [-253.08,-1609.241,13.6,356],[-254.62,-1601.96,12.03,383],
  [-239.844,-1605.936,10.71,353],[-268.95,-1574.03,9.62,743],
  [-251.57,-1587.56,9.08,355],[-245.29,-1592.858,8.557,759]
].map(([x,z,height,seed])=>({x,z,height,seed}))

export function plannedGarden(x:number,z:number) {
  if(x>=-1309&&x< -1297&&z>=-1797&&z< -1771)return true
  if(x>=296&&x<331&&Math.abs(z-139.6)<9.6)return true
  if(x>=-262&&x< -233&&z< -1629&&z>=-1686)return true
  if(x>=-200&&x< -155&&z< -1596&&z>=-1631)return true
  if(z>=-1621&&z< -1576&&x> -304&&x< -235)return true
  return false
}
