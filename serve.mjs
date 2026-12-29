import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,sep,extname} from 'node:path'
const root=fileURLToPath(new URL('.',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.pdf':'application/pdf','.png':'image/png','.txt':'text/plain; charset=utf-8'}
const port=Number(process.argv[2]||41833)
createServer(async(req,res)=>{
 try {
  let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)||'index.html'
  if(p.endsWith('/'))p+='index.html'
  const f=resolve(root,p)
  if(!/^((assets|src|docs)\/|index\.html$)/.test(p)||p.includes('..')||p.includes('\\')||!f.startsWith(resolve(root)+sep)||!types[extname(p)])throw new Error('Bad path')
  const data=await readFile(f)
  res.writeHead(200,{'Content-Type':types[extname(p)],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
  res.end(data)
 }catch{res.writeHead(404);res.end('Unavailable')}
}).listen(port,'127.0.0.1',()=>console.log('Two Metres Short at http://127.0.0.1:'+port+'/'))
