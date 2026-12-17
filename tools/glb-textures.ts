/** Bake portable JPEG / PNG materials from assets already present in the project.
 * No WebP extensions, off-site dependencies or GLSL required by importers. */
import { createServer } from 'vite'
import { chromium } from 'playwright'

export type Images=Map<string,{mimeType:string;data:Buffer}>

export async function makeImages():Promise<Images> {
  const server=await createServer({server:{port:0,host:'127.0.0.1',hmr:false},logLevel:'error'})
  await server.listen()
  const browser=await chromium.launch({channel:'chrome',headless:true}).catch(()=>chromium.launch({headless:true}))
  try{
    const page=await browser.newPage()
    await page.route('**/pbr.html',r=>r.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><body></body>'}))
    await page.goto(server.resolvedUrls!.local[0]+'pbr.html')
    const entries=await page.evaluate<Record<string,string>>("import('/tools/glb-browser.ts').then(mod=>mod.bake())")
    return new Map(Object.entries(entries).map(([k,v])=>[k,{mimeType:v.slice(5,v.indexOf(';')),data:Buffer.from(v.slice(v.indexOf(',')+1),'base64')}]))
  }finally{
    await browser.close()
    await server.close()
  }
}
