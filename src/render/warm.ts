import { BoxGeometry, LinearSRGBColorSpace, Mesh, PerspectiveCamera, Scene, type WebGLRenderer } from 'three'
import { surfaces } from './shaders.ts'

/**
 * Only for the dedicated viewer. Its shaders already write their final display
 * colours for both the reflection and the canvas. Using the same output setting
 * for both lets Three reuse the program. An embedded city never changes the
 * output or tone mapping of its host renderer.
 */
export function prepareViewer(renderer:WebGLRenderer){
  renderer.outputColorSpace=LinearSRGBColorSpace
  const geometry=new BoxGeometry(),materials=surfaces()
  const scene=new Scene()
  for(const material of Object.values(materials))scene.add(new Mesh(geometry,material))
  // Scene data, image decoding, mesh construction and program compilation can
  // proceed together. This mesh is compiled only, so no textures are required.
  const ready=renderer.compileAsync(scene,new PerspectiveCamera())
  // The city takes ownership of the programs, including off-screen venues.
  return {ready,materials,release(){
    scene.clear()
    geometry.dispose()
  }}
}
