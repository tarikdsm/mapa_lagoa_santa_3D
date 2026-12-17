/** A locally distributable Three.js library. The demo supplies its own copy of Three. */
import {build} from 'vite'
import {cp, mkdir, readFile, readdir, writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'

const outDir=resolve('output/ThreeJS')
const pkg=JSON.parse(await readFile('package.json','utf8'))
await build({
  configFile:false,
  publicDir:false,
  build:{
    lib:{entry:resolve('src/index.ts'),formats:['es'],fileName:()=> 'lagoa-santa.mjs'},
    outDir,emptyOutDir:false,copyPublicDir:false,rolldownOptions:{external:['three']},
    minify:false,target:'es2022'
  }
})
const declarations=join(outDir,'types')
for(const name of await readdir(declarations,{recursive:true})){
  if(!name.endsWith('.d.ts'))continue
  const file=join(declarations,name)
  const s=await readFile(file,'utf8')
  await writeFile(file,s.replace(/(["']\.{1,2}\/[^"']+)\.ts(["'])/g,'$1.js$2'))
}
await cp('public',join(outDir,'public'),{recursive:true})
await cp('examples/kit/index.html',join(outDir,'index.html'))
await cp('tools/serve.mjs',join(outDir,'servir.mjs'))
await cp('docs/integracao.md',join(outDir,'README.md'))
await cp('README.md',join(outDir,'CREDITOS.md'))
await mkdir(join(outDir,'vendor'),{recursive:true})
for(const f of ['three.module.js','three.core.js'])await cp('node_modules/three/build/'+f,join(outDir,'vendor',f))
await writeFile(join(outDir,'package.json'),JSON.stringify({
  name:'lagoa-santa-3d',version:pkg.version,description:pkg.description,private:true,
  type:'module',sideEffects:false,main:'./lagoa-santa.mjs',types:'./types/index.d.ts',
  exports:{'.':{types:'./types/index.d.ts',import:'./lagoa-santa.mjs'},'./public/*':'./public/*'},
  files:['lagoa-santa.mjs','types','public','README.md','CREDITOS.md'],
  peerDependencies:{three:pkg.dependencies.three},
  repository:'https://github.com/tarikdsm/mapa_lagoa_santa_3D'
},null,2)+'\n')
