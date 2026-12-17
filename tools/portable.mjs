/** Vite build => single offline file. All network-capable external links require a click. */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { resolve, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root=fileURLToPath(new URL('..',import.meta.url))
const dist=resolve(root,'dist'),out=resolve(root,'output')
await mkdir(out,{recursive:true})
const file=name=>readFile(resolve(dist,name),'utf8')
let html=await file('index.html')
const js=html.match(/<script type="module"[^>]* src="([^"]+)"[^>]*><\/script>/)
const styles=html.match(/<link rel="stylesheet"[^>]* href="([^"]+)"[^>]*>/)
if(!js||!styles) throw Error('É preciso compilar o visualizador com npm run build.')
let [script,css]=await Promise.all([file(js[1]),file(styles[1])])
if(/<link rel="modulepreload"/.test(html))throw Error('A versão portátil espera um só módulo.')
for(const m of css.matchAll(/url\((['"]?)([^)'"]+\.woff2)\1\)/g)) {
  const data=await readFile(resolve(dist,styles[1],'..',m[2]))
  css=css.replace(m[0],()=>`url(data:font/woff2;base64,${data.toString('base64')})`)
}
const payload={}
const notices=await file('LICENCAS.txt')
payload['LICENCAS.txt']=Buffer.from(notices).toString('base64')
for(const dir of ['data','arte']) {
  for(const e of await readdir(resolve(dist,dir),{withFileTypes:true,recursive:true})){
    if(!e.isFile()||!/\.(json|bin|gz|jpg|webp)$/i.test(e.name))continue
    const path=resolve(e.parentPath,e.name)
    payload[relative(dist,path).split(sep).join('/')]=(await readFile(path)).toString('base64')
  }
}
html=html.replace(js[0],'').replace(styles[0],()=>'<style>'+css+'</style>')
script=script.replace(/<\/script/gi,'<\\/script')
html=html.replace('</body>',()=>`<script>window.__lagoa=${JSON.stringify(payload)}</script>
<script type="module">${script}
</script></body>`)
const target=resolve(out,'Lagoa-Santa.html')
await writeFile(target,html)
console.log(target,'·',Object.keys(payload).length,'recursos ·',(Buffer.byteLength(html)/1048576).toFixed(2),'MiB')
