import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
http.createServer((req,res)=>{
const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
if(!/^(foto\/[a-zA-Z0-9_-]+\.(jpe?g|png|webp)|index.html|guide.css|guide.js|offline.html)$/.test(name)){res.writeHead(404);return res.end()}
res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'})[path.extname(name)]||'image/jpeg')
fs.createReadStream(name==='offline.html'?'outputs/AroundPWT-v3.html':'dist/'+name).on('error',()=>{res.writeHead(404);res.end()}).pipe(res)
}).listen(4327,'127.0.0.1',()=>console.log('http://127.0.0.1:4327'))
