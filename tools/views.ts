/** Transferable bookmark set. Positions are local metres. Rotation is a glTF
 * quaternion [x,y,z,w]. The anchor and eye differ in orbit mode. */
import { Observer } from '../src/navigation/observer.ts'
import { featured } from '../src/navigation/places.ts'
import { itinerary, stopIndex } from '../src/navigation/itinerary.ts'
import { site } from '../src/navigation/links.ts'
import type { World } from '../src/world/data.ts'

export function cityViews(w:World) {
  const nav=new Observer(w)
  return featured.map(({id,name,view})=>{
    if(!id)throw new Error('Vista sem chave')
    nav.go(view,false)
    const index=stopIndex(id),stop=itinerary[index]
    const {x,z}=nav.looking
    const eye=nav.eye.toArray()
    const rotation=nav.camera.quaternion.toArray()
    return {
      id,name,mode:view.mode,key:stop?.key||'',order:index+1,area:stop?.chapter.area||'',
      focusXZ:[x,z],eye,rotation,pitch:view.pitch,heading:nav.bearing,
      trueHeading:w.coords.trueBearing(eye[0],eye[2],nav.bearing),fov:nav.camera.fov,
      link:site+(stop?'?roteiro=':'?lugar=')+id,
      source:stop?.chapter.source||'',access:stop?.chapter.access||''
    }
  })
}
