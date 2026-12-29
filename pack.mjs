// Build a self-contained edition for classrooms without a network connection.
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'

const {buildSync}=createRequire(import.meta.url)('esbuild')
const dir=fileURLToPath(new URL('.',import.meta.url))
const text=name=>readFileSync(resolve(dir,name),'utf8')
const mime={webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml'}
function data(file){
 const type=mime[file.split('.').at(-1)]
 if(!type)throw Error('Unrecognised resource '+file)
 return 'data:'+type+';base64,'+readFileSync(resolve(dir,file)).toString('base64')
}
const images=Object.fromEntries(['grass','paper','flax','pip','cheer','investigator'].map(k=>[k,data('assets/art/'+k+'.webp')]))
const result=buildSync({absWorkingDir:dir,entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,target:'es2022',
  charset:'utf8',minify:true,legalComments:'none',define:{TMS_IMAGES:JSON.stringify(images)}})
let html=text('index.html')
const resources=new Map()
const css=Array.from(html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g),m=>text(m[1])).join('\n')
 .replace(/url\(['"]\.\.\/(assets\/[^'"]+)['"]\)/g,(_,file)=>{
   if(!resources.has(file))resources.set(file,'--tms-asset-'+resources.size)
   return 'var('+resources.get(file)+')'
 })
const fonts=['nunito-sans','fraunces'].map(n=>text('assets/fonts/'+n+'-OFL.txt')).join('\n')
// @font-face descriptors cannot resolve custom properties.
let styles=css,vars=''
for(const [file,key] of resources){
 const value='url("'+data(file)+'")'
 if(file.endsWith('.woff2'))styles=styles.replaceAll('var('+key+')',value)
 else vars+=key+':'+value+';'
}
styles=':root{'+vars+'}\n'+styles
html=html.replace(/<link rel="(?:stylesheet|preload)"[^>]*>\s*/g,'')
 .replace('assets/spool.svg',data('assets/spool.svg'))
 .replace('</head>',()=>'<style>'+styles+'</style>\n</head>')
 .replace('<script type="module" src="src/main.js"></script>',()=>'<script>'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>\n<script type="text/plain" id="font-licences">'+fonts+'</script>')
if(process.argv.includes('--zh'))html=html.replace('<html lang="en">','<html lang="zh-CN">')
const output=resolve(process.argv.slice(2).find(x=>!x.startsWith('--'))||'dist/Two-Metres-Short.html')
if(output===resolve(dir,'index.html')||!output.toLowerCase().endsWith('.html'))throw Error('Use a new .html output')
mkdirSync(dirname(output),{recursive:true})
writeFileSync(output,html)
console.log('Wrote',output,Math.round(Buffer.byteLength(html)/1024)+' KiB')
