import { createServer } from 'node:http'
import { spawn,spawnSync } from 'node:child_process'
import { existsSync,createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve,sep,extname } from 'node:path'

const kit=import.meta.url.endsWith('/servir.mjs')
const root=resolve(fileURLToPath(new URL(kit?'./':'../dist',import.meta.url)))
if(kit&&!existsSync(resolve(root,'index.html')))throw Error('Exemplo do pacote não encontrado')
if(!existsSync(resolve(root,'index.html'))){
  const build=spawnSync(process.execPath,[resolve(root,'../node_modules/vite/bin/vite.js'),'build','--base=./'],{stdio:'inherit'})
  if(build.status!==0)process.exit(1)
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
 '.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.gz':'application/gzip',
 '.mjs':'text/javascript; charset=utf-8','.txt':'text/plain; charset=utf-8'}
const server=createServer(async (req,res)=>{
  const fail=code=>{res.writeHead(code);res.end()}
  try{
    if(!['HEAD','GET'].includes(req.method))return fail(405)
    const url=new URL(req.url,'http://localhost')
    const key=decodeURIComponent(url.pathname).replaceAll('\\','/')
    const path=resolve(root,key==='/'?'index.html':'.'+key)
    if(!path.startsWith(root+sep)||key.split('/').some(s=>s.startsWith('.')))return fail(404)
    const meta=await stat(path)
    if(!meta.isFile())return fail(404)
    res.writeHead(200,{'Content-Type':types[extname(path)]??'application/octet-stream','Content-Length':meta.size,
      'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache','Cross-Origin-Resource-Policy':'same-origin'})
    if(req.method==='HEAD')res.end()
    else createReadStream(path).on('error',()=>res.destroy()).pipe(res)
  }catch{fail(404)}
})
server.listen(0,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+server.address().port+'/'
  console.log('Lagoa Santa 3D ·',url,'· Ctrl+C encerra o servidor local.')
  if(process.argv.includes('--open')){
    const [cmd,...args]=process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler',url]:
      process.platform==='darwin'?['open',url]:['xdg-open',url]
    spawn(cmd,args,{detached:true,windowsHide:true,stdio:'ignore'}).unref()
  }
})
