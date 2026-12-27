import fs from 'node:fs'
import vm from 'node:vm'
import {stripTypeScriptTypes} from 'node:module'
import assert from 'node:assert/strict'
const read=file=>fs.readFileSync(file,'utf8'), write=fs.writeFileSync, json=f=>JSON.parse(read('src/'+f+'.json'))
const {routes,credits,coords,urls}=json('refs')
if(!fs.existsSync('public/foto')&&fs.existsSync('dist/foto'))fs.cpSync('dist/foto','public/foto',{recursive:true})
const {places,localNews,calendar,tips,services,journeys}=vm.runInNewContext(read('src/original.js')+'\n'+read('src/content.js')+'\n;({places,localNews,calendar,tips,services,journeys})')
const ext=(code)=>urls[code]||code
const extras=json('coords'),rates=fs.existsSync('src/prices.json')?json('prices'):[]
const db=places.map(p=>({...p,category:p.cat==='Kuliner'?'food':'tour',photo:p.id+'.jpg',photoUrl:p.photo,credit:p.author,tags:[p.cat]}))
for(const [file,category] of [['cafes','cafe'],['stays','stay'],['sights','tour'],['food2','food']])db.push(...json(file).map(p=>({...p,category})))
const extra=json('around')
const albums=json('gallery').map(id=>db.find(p=>p.id===id))
assert.equal(albums[45].name,'Taman Apung Mas Kemambang')
db.push(...extra.add)
localNews.push(...extra.news)
const photos=fs.readdirSync('public/foto')
for(const p of db){
 const key=extra.add.includes(p)?p.id:'ap'+(500+albums.indexOf(p))
 const files=photos.filter(f=>f.startsWith(key+'-'))
 if(!files.length)continue
 if(!p.photo){p.photo=files.shift();p.credit='Pratinjau pencarian gambar'}
 p.gallery=files
}
console.log(Object.fromEntries(['cafe','stay','tour','food'].map(k=>[k,db.filter(p=>p.category===k).length])),localNews.length)
const coordsFor=(p,k)=>{[p.lat,p.lng]=coords[k];p.coordSrc=ext(k)}
for (let p of db){
 const ep=extras.find(x=>x.id===p.id)
 if(ep){p.lat=ep.lat;p.lng=ep.lng;p.coordSrc=ep.src}
 const rate=rates.find(x=>x.id===p.id)
 if(rate)Object.assign(p,rate)
 for(let [n,k] of [['java heritage','t10_0'],['aston purwokerto','t10_1'],['d’ben','t10_2'],['cor hotel','t10_6'],['rita supermall','co1_1']])if(p.name.toLowerCase().startsWith(n))coordsFor(p,k)
 if(!p.lat){
 const pc=p.address?.match(/\b([23456789CFGHJMPQRVWX]{4})\+([23456789CFGHJMPQRVWX]{2,3})\b/)
 if(pc){let code='6P4F'+pc[1]+pc[2],a=-90,b=-180,s=20,abc='23456789CFGHJMPQRVWX'
 for(let i=0;i<10;i+=2){a+=s*abc.indexOf(code[i]);b+=s*abc.indexOf(code[i+1]);if(i<8)s/=20}
 let x=abc.indexOf(code[10]);a+=x<0?s/2:(Math.floor(x/4)+.5)*s/5;b+=x<0?s/2:(x%4+.5)*s/4
 if(a>-7.7&&a<-7.1&&b>108.9&&b<109.6){p.lat=+a.toFixed(6);p.lng=+b.toFixed(6);p.coordSrc=p.src}}
 }
 if(p.photo)assert(fs.existsSync('public/foto/'+p.photo),p.photo)
}
for(let [id,name,k,area,desc,photo] of [
 ['rail','Stasiun Purwokerto','co1_2','Purwokerto Barat','Untuk pindah ke Trans Banyumas, ikuti petunjuk pintu barat.','vp-stn.jpg'],
 ['terminal','Terminal Bulupitu','co1_0','Purwokerto Selatan','Titik transit bus antarkota, Trans Banyumas dan Trans Jateng.',''],
 ['unsoed','Unsoed','t9_2','Purwokerto Utara','Kampus Universitas Jenderal Soedirman di kawasan Grendeng.','']]){
 let p={id,name,category:id==='unsoed'?'study':'bus',area,desc,photo,src:ext(k),tags:[id==='unsoed'?'Kampus':'Transit'],address:area,photoUrl:credits.stn,credit:'Pikiran Rakyat Jateng'}
 coordsFor(p,k);db.push(p)
}
assert.equal(new Set(db.map(p=>p.id)).size,db.length)
for(const p of db){
 assert(/^https?:\/\//.test(ext(p.src)),p.name)
 if(p.lat!=null)assert(p.lat>-7.8&&p.lat< -7.1&&p.lng>108.8&&p.lng<109.7,p.name)
 if(p.photo)assert(fs.existsSync('public/foto/'+p.photo),p.photo)
}
for(const n of localNews){
 assert(/^https?:\/\//.test(ext(n[4])),n[2])
 if(n[5])assert(fs.existsSync('public/foto/'+n[5]),n[5])
}
for(const r of routes)assert(r.legs.flat().length>1&&/^https?:\/\//.test(ext(r.src)),r.code)
const data={db,localNews,calendar,tips,journeys,services,routes,credits,urls}
for(const [,,pic,...items] of journeys)for(let x of items)assert(db.some(p=>p.id===x||p.name.toLowerCase().includes(x.toLowerCase())),x)
const code=stripTypeScriptTypes(read('src/guide.ts').replace('// enhancements',()=>read('src/features.ts')))
const ds='const DATA='+JSON.stringify(data)+';\n'
new vm.Script(ds+code)
fs.mkdirSync('dist',{recursive:true})
fs.cpSync('public/foto','dist/foto',{recursive:true})
let html=read('src/template.html'),css=read('src/guide.css')+read('src/motion.css')
write('dist/index.html',html);write('dist/guide.css',css);write('dist/guide.js',ds+code)
write('public/guide.js',ds+code)
write('app/guide.css',css)
const names=fs.readdirSync('public/foto').filter(f=>!f.startsWith('ap')||db.some(p=>p.photo===f||p.gallery?.includes(f)))
if(process.argv.includes('--offline')){
fs.mkdirSync('outputs',{recursive:true})
const images=Object.fromEntries(names.filter(x=>/\.(jpe?g|webp|png)$/i.test(x)).map(x=>[x,'data:image/'+(x.endsWith('png')?'png':x.endsWith('webp')?'webp':'jpeg')+';base64,'+fs.readFileSync('public/foto/'+x).toString('base64')]))
 const joined=html.replace('<link rel="stylesheet" href="guide.css">',()=>'<style>'+css+'</style>').replace('<script defer src="guide.js"></script>','').replace('</body>',()=>'<script>const EMBED='+JSON.stringify(images)+';\n'+(ds+code).replace(/<\\?\/script/gi,'<\\/script')+'</script></body>')
 write('outputs/AroundPWT-v3.html',joined)
}
console.log({places:db.length-3,photoCount:names.length,withCoords:db.filter(p=>p.lat).length,prices:db.filter(p=>p.price).length})
