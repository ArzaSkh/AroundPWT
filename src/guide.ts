(()=>{
const root=document.getElementById('guide')!
type Place={id:string,name:string,area:string,category:string,address:string,desc:string,tags:string[],photo?:string,lat?:number,lng?:number,[k:string]:any}
const {db,localNews,calendar,tips,journeys,services,routes,credits,urls}=DATA
const $=(s:string)=>document.querySelector(s) as any
const esc=(x:any='')=>String(x??'').replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string))
const img=(f:string)=>typeof EMBED==='undefined'?'foto/'+f:EMBED[f]
const photo=(f:string,alt='',eager=false)=>f?'<img src="'+esc(img(f))+'" alt="'+esc(alt)+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+'>':''
const norm=(x:any)=>String(x).toLowerCase().replace(/baturaden/g,'baturraden').replace(/sroto/g,'soto').replace(/café|cafe/g,'kafe').replace(/[-.,]/g,' ')
const matches=(s:string,q:string)=>norm(q).trim().split(/\s+/).every(w=>norm(s).includes(w))
const dateID=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'})
const get=(key:string,d:any)=>{try{return JSON.parse(localStorage.getItem('vp2.'+key)||'null')??d}catch{return d}}
const put=(k:string,v:any)=>{try{localStorage.setItem('vp2.'+k,JSON.stringify(v))}catch{notify('Penyimpanan browser tidak tersedia')}}
let en=get('en',false),dark=get('dark',false),saved:string[]=get('saved',[]),trip:string[]=get('trip',[]),money:number[]=get('budget',[1,0,0,0,0,0]),edits:Place[]=get('edits',[])
const tr=(id:string,eng:string)=>en?eng:id
let catalog:Place[]=[]
function refresh(){catalog=[...edits,...db.filter((p:Place)=>!edits.find(x=>x.id===p.id))]}
refresh()
const item=(id:string)=>catalog.find(p=>p.id===id)
const find=(q:string)=>item(q)||item(db.find((p:Place)=>norm(p.name).includes(norm(q)))?.id)||catalog.find(p=>norm(p.name).includes(norm(q)))!
const ico:any={search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',heart:'M20.5 4.9c-2.4-2.3-6.3-1.8-8.5.9C9.8 3.1 5.9 2.6 3.5 4.9c-2.7 2.6-2.3 6.3.1 8.8L12 21l8.4-7.3c2.4-2.5 2.8-6.2.1-8.8Z',menu:'M2 6h20M2 12h20M2 18h20',pin:'M20 10c0 5.5-8 12-8 12S4 15.5 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',map:'m2 5 7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',moon:'M20.8 14a9 9 0 0 1-10.9-11A9.25 9.25 0 1 0 20.8 14Z',sun:'M16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M18 18l1.4 1.4M5 19l1.4-1.4M18 6l1.4-1.4',x:'m6 6 12 12M6 18 18 6',plus:'M5 12h14M12 5v14',check:'m4 12 5 5L20 6',globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2C6 8 6 16 12 22 18 16 18 8 12 2Z',camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',up:'m6 15 6-6 6 6'}
const icon=(n:string,w=21)=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="${w}" height="${w}" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ico[n]}"/></svg>`
const brand=`<a class="brand" href="#home">AroundPWT<i>.</i></a>`
const names=()=>({projects:tr('Pembangunan','Development'),compare:tr('Bandingkan','Compare'),home:tr('Beranda','Home'),tour:tr('Wisata','Sights'),cafe:tr('Kafe','Cafés'),food:tr('Kuliner','Food'),stay:tr('Menginap','Stays'),bus:tr('Transportasi','Transport'),news:tr('Kabar Kota','City news'),event:tr('Agenda','Events'),map:tr('Peta','Map'),trip:tr('Rencana Trip','Plan a trip'),saved:tr('Tersimpan','Saved'),all:tr('Semua tempat','All places'),help:tr('Info Praktis','Essentials'),study:tr('Kampus','Campus'),admin:tr('Kelola direktori','Manage places'),source:tr('Sumber dan kredit','Sources and credits')}) as Record<string,string>
const label=(k:string)=>names()[k]||k
const link=(k:string)=>`<a href="#${k}">${label(k)}</a>`
const ext=(url:string,name:string,cls='')=>{const href=urls[url]||url;return /^https?:\/\//.test(href)?`<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${name}</a>`:''}
const maps=(p:Place)=>p.mapUrl||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.map||[p.name,p.address,p.area,'Banyumas'].join(', '))
const box=(q='')=>`<form class="search" data-form="search">${icon('search',23)}<input type="search" name="query" value="${esc(q)}" placeholder="${tr('Cari wisata, kafe, hotel, bus','Find cafés, hotels, buses')}" aria-label="${tr('Cari di AroundPWT','Search AroundPWT')}"><button class="red">${tr('Cari','Search')}</button></form>`
const btn=(a:string,n:string,title:string)=>`<button type="button" data-do="${a}" aria-label="${title}" title="${title}">${icon(n)}</button>`
const cats=['tour','cafe','food','stay','bus']
function top(){
return `<header><div class="wrap top">${brand}<nav><details><summary>${tr('Jelajahi','Explore')}${icon('down',15)}</summary><div>${[...cats.slice(0,4),'all','projects','compare','help'].map(link).join('')}</div></details>${['news','bus','event','trip'].map(link).join('')}</nav>
<div class="tools">${btn('lookup','search','Cari · Ctrl K')}<button data-do="lang">${icon('globe',18)} ${en?'EN':'ID'}</button>${btn('dark',dark?'sun':'moon',tr('Ganti tema','Toggle theme'))}<a href="#saved" aria-label="${label('saved')}" id="heart">${icon('heart')}<b>${saved.length||''}</b></a><a href="#map" class="mapbtn">${icon('map',18)}${label('map')}</a><button class="burger" data-do="menu" aria-label="Menu">${icon('menu')}</button></div></div><div id="menu" hidden>${[...cats,'projects','compare','news','event','map','trip','saved','help'].map(link).join('')}</div></header>`
}
const footer=()=>`<footer><div class="wrap">${brand}<div>${['all','help','source','admin'].map(link).join('')}</div><small>${tr('Panduan independen Purwokerto dan sekitarnya','Independent city guide')} · 27 Des 2026</small></div><a class="giant" href="#home">AroundPWT<i>.</i></a></footer>`
let slide=0, paused=matchMedia('(prefers-reduced-motion: reduce)').matches
ico.pause='M9 5v14M15 5v14'
ico.play='M7 4l12 8-12 8Z'
const slides=[['menara.jpg','Menara Pandang Teratai','menara1'],['gubuk.jpg','Gunung Slamet','karang'],['jenggala.jpg','Curug Jenggala','jenggala'],['vp-night.jpg','Jalan Bung Karno','menara1']]
const hero=()=>`<div class="scene scene${slide}">${photo(slides[slide][0],slides[slide][1],true)}</div>`
const caption=()=>`<a href="#place/${slides[slide][2]}">${icon('pin',17)}${slides[slide][1]}</a><small>0${slide+1} / 04</small><div class="controls">${btn("pause",paused?"play":"pause",paused?"Putar":"Jeda")}${btn('prev','prev',tr('Foto sebelumnya','Previous photo'))}${btn('next','next',tr('Foto berikutnya','Next photo'))}</div>`
const h2=(title:string,to:string)=>`<div class="headline"><h2>${title}</h2><a href="#${to}">${tr('Lihat semua','View all')}</a></div>`
const firstPic=(k:string)=>catalog.find(p=>p.photo&&p.category===k)?.photo||''
const strip=(k:string)=>`<section class="wrap block">${h2(({cafe:tr('Coffee Scene','Coffee Scene'),stay:tr('Stay Around','Stay Around'),food:tr('Cita rasa Banyumas','Local flavours')})[k],k)}<div class="grid">${catalog.filter(p=>p.category===k&&p.photo).slice(0,4).map(card).join('')}</div></section>`
const daily=()=>calendar.filter(x=>x[0]>=dateID)
function home(){
const tiles=['jenggala.jpg',find('Arasta Alpha').photo,'mendoan.jpg',firstPic('stay'),'vp-rute.jpg']
return `<section class="hero"><div id="scene">${hero()}</div><div class="wrap heroInner"><div class="eyebrow">${icon('pin',17)}${tr('Jawa Tengah, Indonesia','Central Java, Indonesia')}</div><h1>Purwokerto<span>.</span></h1><p>${tr('Dari kedai kopi di kota sampai curug di kaki Gunung Slamet.','From downtown coffee shops to the waterfalls of Mount Slamet.')}</p>${box()}</div><div class="wrap base"><div class="steps">${slides.map((s,i)=>`<button aria-label="${s[1]}" data-do="slide/${i}" aria-current="${i===slide}"></button>`).join('')}</div><div id="caption">${caption()}</div></div></section>
<section class="wrap block explore">${h2(tr('Explore Around','Explore Around'),'all')}<div class="categories">${cats.map((k,i)=>`<a href="#${k}">${photo(tiles[i],label(k))}<strong>${label(k)}</strong></a>`).join('')}</div></section>
<section class="wrap block city">${h2("Happening Now",'news')}<div class="mag"><a href="#article/3">${photo(find('Pasar Wage').photo)}<small>${tr('Pembangunan','Development')} · Des 2026</small><h2>${localNews[3][2]}</h2></a><div>${[0,1,2,5].map(i=>newsCard(localNews[i])).join('')}</div></div></section>
${picks()}${strip('cafe')}<section class="wrap block">${h2('City Development','projects')}${projects(3)}</section>${strip('food')}
<section class="wrap block"><a class="banner" href="#bus">${photo('vp-bus2.jpg')}<div><small>GETTING AROUND</small><h2>${tr('Keliling kota naik bus','Around town by bus')}</h2><p>Trans Banyumas &amp; Trans Jateng</p><span class="red">${tr('Cek rute dan halte','Find routes and stops')}</span></div></a></section>
<section class="wrap block">${h2('What’s On','event')}${events(daily().slice(0,3))}</section>
<section class="wrap block">${h2(tr('Ide perjalanan','Itineraries'),'trip')}${ideas(3)}</section>
${strip('stay')}${recent()}<section class="wrap block"><a href="#map" class="atlas">${icon('map',50)}<h2>${tr('Buka peta Purwokerto','Open Purwokerto map')}</h2></a></section>`
}

const fave=(p:Place)=>`<button class="fav" data-do="save/${p.id}" aria-label="${tr('Simpan','Save')} ${esc(p.name)}" aria-pressed="${saved.includes(p.id)}">${icon('heart',19)}</button>`
const preview=(p:Place)=>`<div class="meta">${icon('pin',15)}${esc(p.area)} · ${label(p.category)}</div>`
function card(p:Place){
return `<article class="${p.photo?'':'textonly'}"><a href="#place/${p.id}">${p.photo?'<div class="cover">'+photo(p.photo,p.name)+'</div>':''}<h3>${esc(p.name)}</h3>${preview(p)}${p.photo?'':'<p>'+esc(p.address)+'</p>'}${p.price?'<p>'+esc(p.price)+'</p>':''}</a>${fave(p)}</article>`
}
const head=(title:string)=>`<div class="pagehead"><a href="#home">${icon('prev',15)}${tr('Beranda','Home')}</a><h1>${esc(title)}</h1></div>`
const empty=(msg:string)=>`<p class="empty">${msg}</p>`
const grid=(ls:Place[])=>ls.length?`<div class="grid">${ls.map(card).join('')}</div>`:empty(tr('Belum ada tempat yang cocok.','No places found.'))
let filters={open:'',area:'',tag:'',cost:'',q:'',sort:''},limit=16,placeCategory='',geo:any=null
const select=(name:string,title:string,list:string[],v='')=>`<select aria-label="${title}" data-filter="${name}"><option value="">${title}</option>${list.map(x=>`<option ${v===x?'selected':''} value="${esc(x)}">${esc(x)}</option>`).join('')}</select>`
const locs=(k:string)=>catalog.filter(p=>k==='all'||p.category===k)
const unique=(a:any[])=>[...new Set(a.filter(Boolean))].sort()
const dist=(p:Place)=>geo&&p.lat?Math.hypot((p.lat-geo[0])*111.2,(p.lng!-geo[1])*110.3):Infinity
let currentDir='',restoreDir=false,dirY=0
function directory(k:string,q:string){
if(!restoreDir||currentDir!==location.hash){placeCategory=k;filters={open:'',q,tag:'',area:'',cost:'',sort:''};limit=16;dirY=0}
currentDir=location.hash
q=filters.q
if(filters.sort&&filters.sort!=='A–Z')filters.sort=tr('Terdekat','Nearest')
let arr=locs(k)
return head(label(k))+`<div class="tabs">${['all',...cats.slice(0,4)].map(c=>`<a href="#${c}" class="${k===c?'active':''}">${label(c)}</a>`).join('')}</div>
<div class="filters"><label>${icon('search')}<input id="query" type="search" aria-label="Search" placeholder="${tr('Nama, area, fasilitas','Name, area, amenities')}" value="${esc(q)}"></label>
${select('area',tr('Semua wilayah','All areas'),unique(arr.map(p=>p.area)))}${select('tag',tr('Fasilitas & jenis','Amenities & type'),unique(arr.flatMap(p=>p.tags)))}
${arr.some(p=>p.price)?select('cost',tr('Harga acuan','Guide price'),k==='stay'?['< Rp100.000','Rp100.000–300.000','> Rp300.000']:['< Rp20.000','Rp20.000–40.000','> Rp40.000',...(k==='all'?['Rp100.000–300.000','> Rp300.000']:[])]):''}
${select('sort',tr('Pilihan','Featured'),['A–Z',tr('Terdekat','Nearest')])}${k==="cafe"?select("open","Jam buka",["Buka sekarang","24 jam"]):""}<button data-do="reset">Reset</button></div><div id="results"></div>`
}
function results(){
const {q,area,tag,cost,sort}=filters
let ls=locs(placeCategory).filter(p=>matches([p.name,p.area,p.address,p.keywords,...p.tags].join(' '),q)&&(!area||p.area===area)&&(!tag||p.tags.includes(tag)))
if(placeCategory==='cafe'&&filters['open'])ls=ls.filter(p=>openNow(p.hours,filters['open']))
if(cost)ls=ls.filter(p=>{
const nums=p.price?.replace(/\.(?=\d{3})/g,'').match(/\d+/g)?.map(Number)
if(!nums?.length)return false
const low=p.price.includes('≤')?0:Math.min(...nums),high=Math.max(...nums)
return ({'< Rp20.000':low<20000,'Rp20.000–40.000':high>=20000&&low<=40000,'> Rp40.000':high>40000,'< Rp100.000':low<100000,'Rp100.000–300.000':high>=100000&&low<=300000,'> Rp300.000':high>300000})[cost]})
if(sort==='A–Z')ls.sort((a,b)=>a.name.localeCompare(b.name))
else if(sort&&geo)ls=ls.filter(p=>p.lat).sort((a,b)=>dist(a)-dist(b))
else ls.sort((a,b)=>Number(!!b.photo)-Number(!!a.photo))
const all=placeCategory==='all'&&q
const aux=all?[...localNews.filter(a=>matches(a.join(' '),q)).map(newsCard),...routes.filter(r=>matches([r.code,r.name,'bus',r.code=='B1'?'trans jateng':'trans banyumas',r.legs.flat()].join(' '),q)).map(r=>`<a class="row" href="#bus/${r.code}">${r.code} · ${r.name}</a>`),...calendar.filter(a=>matches(a.join(' '),q)).map(a=>events([a])),...tips.filter(a=>matches(a[0],q)).map(a=>`<a class="row" href="#bus">${a[0]}</a>`)]:[]
$('#results').innerHTML=(aux.length?`<div class="related"><strong>${tr('Hasil lain','Related results')}</strong>${aux.join('')}</div>`:'')+`<p class="summary">${ls.length} ${tr('tempat','places')} ${cost?tr('· Kisaran harga sesuai sumber','· Based on published price ranges'):''}${geo&&sort&&sort!=='A–Z'?tr(' · Hanya lokasi berpeta',' · Mapped locations only'):''}</p>`+grid(ls.slice(0,limit))+(ls.length>limit?`<button class="outline more" data-do="more">${tr('Tampilkan lebih banyak','Show more')}</button>`:'')
}
const tripToggle=(p:Place)=>`<button class="outline" data-do="add/${p.id}">${trip.includes(p.id)?icon('check')+tr('Di rencana','In itinerary'):icon('plus')+tr('Tambah ke trip','Add to trip')}</button>`
function credit(p:Place){
const license=p.license||''
if(!p.photoUrl&&p.credit)return esc(p.credit)
return ext(p.photoUrl,esc(p.credit||'Foto'))+(license.startsWith('CC')?' · '+ext('https://creativecommons.org/licenses/'+(license.includes('SA')?'by-sa':'by')+'/'+license.slice(-3)+'/',license):esc(license?' · '+license:''))
}
function place(p:Place){
 remember('recent',p.id)
return `<div class="crumb"><button data-do="back">${icon('prev',16)}${tr('Kembali','Back')}</button>${link(p.category==='study'?'help':p.category)}</div><div class="detail ${p.photo?'':'nopic'}">
${p.photo?`<figure>${photo(p.photo,p.name,true)}<figcaption>${credit(p)}</figcaption>${gallery(p)}</figure>`:''}
<div>${preview(p)}<h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p>${p.tip?'<p>'+esc(p.tip)+'</p>':''}
<div class="tags">${p.tags.map(t=>`<a href="#all/${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div>
<dl>${[[tr('Alamat','Address'),p.address],[tr('Jam buka','Hours'),p.hours],[tr('Harga acuan','Guide price'),p.price]].filter(a=>a[1]).map(([a,b])=>'<dt>'+a+'</dt><dd>'+esc(b)+'</dd>').join('')}</dl>
<div class="actions">${ext(maps(p),icon('pin',17)+'Google Maps','red')}${tripToggle(p)}${fave(p)}${compareButton(p)}${ext("https://wa.me/?text="+encodeURIComponent(p.name+" · "+maps(p)),"WhatsApp","outline")}</div>
<div class="links">${ext(p.src,tr('Sumber','Source'))}${ext(p.priceSrc,tr('Sumber harga','Price source'))}${ext(p.ig,'Instagram')}${ext(p.booking,tr('Situs penginapan','Booking site'))}${p.lat?'<a href="#map/'+p.id+'">'+label('map')+'</a>':''}${link('trip')}</div>
<small>${tr('Arsip 27 Des 2026. Konfirmasi harga dan jam buka sebelum berangkat.','Archived 27 Dec 2026. Confirm rates and hours before you go.')}</small></div></div><section class="block">${h2(p.category==='stay'?tr('Di wilayah yang sama','In this area'):tr('Lihat juga','You may also like'),p.category==='study'?'all':p.category)}${grid(catalog.filter(x=>p!==x&&(p.category==='stay'?x.area===p.area:x.category===p.category)&&x.photo).sort((a,b)=>Number(b.area===p.area)-Number(a.area===p.area)).slice(0,4))}</section>`
}
function newsCard(n){return `<a class="story" href="#article/${localNews.indexOf(n)}"><div><small>${n[1]} · ${n[0]}</small><h3>${n[2]}</h3></div>${photo(n[5])}</a>`}
function news(k:string){
const tags=['Semua',...unique(localNews.map(n=>n[1]))]
return head(label('news'))+`<div class="tabs">${tags.map(t=>`<a class="${t===(k||'Semua')?'active':''}" href="#news/${t}">${t==='Semua'?tr(t,'All'):t}</a>`).join('')}</div><p class="summary">${tr('Status sesuai laporan saat diterbitkan · Kurasi 27 Des 2026','Status at the time of reporting · Updated 27 Dec 2026')}</p><div class="newslist">${localNews.filter(n=>!k||k==='Semua'||n[1]===k).map(n=>`<div><b class="flag">${n[6]}</b>${newsCard(n)}</div>`).join('')}</div>`
}
function story(n){
let img=n[5]||({'Pembangunan':find('Pasar Wage').photo,'Kafe':catalog.find(p=>n[2].includes(p.name.split(' ')[0])&&p.category==='cafe'&&p.photo)?.photo})[n[1]]
return `<section class="reading"><div class="crumb">${link('news')}</div><small>${n[0]} · ${n[1]}</small><h1>${n[2]}</h1><b class="flag">${n[6]}</b>${n[5]?photo(img):n===localNews[3]?photo(img):''}<p>${n[3]}</p>${n[7]?ext("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(n[7]+", Banyumas"),"Google Maps","outline"):""}${ext(n[4],tr('Baca sumber asli','Original source'),'outline')}</section>`
}
function events(a:any[]){return a.length?a.map(([d,n,p,s])=>ext(s,`<time>${d.slice(-2)} <small>DES 2026</small></time><div><h3>${n}</h3>${p}</div>`,'event')).join(''):empty(tr('Belum ada agenda berikutnya.','No upcoming events listed.'))}

function transit(k:string){
const active=routes.find(r=>r.code===k)||routes[0]
const promo=dateID>='2026-12-06'&&dateID<='2026-12-31'
return head(label('bus'))+`${routeFinder()}<div class="travel"><div><h2>Trans Banyumas & Trans Jateng</h2>
<p>${tr('Pilih koridor, lalu cek urutan halte sesuai arah tujuan.','Pick a line and check the stops for your direction.')}</p>
<div class="tabs">${routes.map(r=>`<a class="${r===active?'active':''}" href="#bus/${r.code}">${r.code}</a>`).join('')}</div>
<h2>${active.name}</h2>
<p>${active.code==='B1'?'Trans Jateng':'Trans Banyumas'} · ${active.hours} WIB</p>
<p>${active.code==='B1'?tr('Acuan tarif umum Rp5.000, khusus Rp1.000.','Indicative regular fare Rp5,000, concession Rp1,000.'):promo?ext('transp_1','Rp0 · 6–31 Des 2026'):tr('Acuan 2026 Rp3.900 umum, Rp2.000 khusus untuk kartu terdaftar. Konfirmasi tarif terbaru ke operator.','2026 reference fares Rp3,900 regular, Rp2,000 registered concession. Check for updates.')}</p>
<p>${active.code==='B1'?tr('Layanan antarkota menuju Purbalingga. Cek syarat tarif khusus sebelum naik.','Regional service to Purbalingga. Check concession eligibility.'):tr('Siapkan kartu uang elektronik atau QRIS. Gunakan aplikasi MitraDarat untuk mengecek posisi bus.','Bring an e-money card or QRIS. Check bus locations with MitraDarat.')}</p>
${active.code==='K3B'?'<p>Daftar K3B dari ModaHub hanya memuat segmen TMP Tanjung Nirwana hingga stasiun. Konfirmasikan sambungan ke Bulupitu kepada petugas.</p>':''}
<div class="actions">${ext(active.src,tr('Peta rute & jadwal','Route map & schedule'),'red')}${ext('t1_0',tr('Info operator','Service info'),'outline')}</div><small>${tr('Acuan jadwal ModaHub, Desember 2026. Jam tiap halte berbeda.','ModaHub reference, Dec 2026. Times vary by stop.')}</small></div>
<div class="stops"><label>${icon('search',18)}<input type="search" id="stop" placeholder="${tr('Cari halte di semua koridor','Find a stop across lines')}" aria-label="Halte"></label><div id="stoplist">${stopList(active,'')}</div></div></div>
<section class="block"><h2>${tr('Panduan perjalanan','Getting around')}</h2>${tips.map(a=>`<details class="fold"><summary>${a[0]}${icon('down')}</summary><p>${a[1]}</p>${ext(a[2],tr('Info selengkapnya','More info'))}</details>`).join('')}</section>`
}
function stopList(active,q:string){
const out=(q?routes:[active]).map(r=>r.legs.map((stops,i)=>{
if(q&&!stops.some(x=>matches(x,q)))return ''
return `<details class="line" ${q||!i?'open':''}><summary>${r.code} · ${stops[0]} – ${stops.at(-1)} (${stops.length})${icon('down',16)}</summary><ol>${stops.map((stop,j)=>q&&!matches(stop,q)?'':`<li><span>${j+1}</span>${q?'<a href="#bus/'+r.code+'">'+esc(stop)+'</a>':ext('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Halte '+stop+', '+(r.code==='B1'?'Jawa Tengah':'Banyumas')),esc(stop))}</li>`).join('')}</ol></details>`
}).join('')).join('')
return out||empty(tr('Halte tidak ditemukan','Stop not found'))
}
const directions=(ls:Place[])=>{const query=ls.map(p=>encodeURIComponent(p.map||p.name+', '+p.area+', Banyumas'));return query.length<2?maps(ls[0]):'https://www.google.com/maps/dir/?api=1&origin='+query[0]+'&destination='+query.at(-1)+(query.length>2?'&waypoints='+query.slice(1,-1).join('%7C'):'')}
const ideas=(n=10)=>`<div class="ideas">${journeys.slice(0,n).map(([name,area,pic,...items],i)=>`<a href="#plan/${i}">${photo(pic==='cafe'?find('Arasta Alpha').photo:pic+'.jpg')}<div><span>${area}</span><h3>${name}</h3></div></a>`).join('')}</div>`
function schedule(ids:string[],edit=false){
 const ls=ids.map(item).filter(Boolean) as Place[]
 if(!ls.length)return empty(tr('Tambahkan tempat dari direktori atau pakai ide perjalanan di bawah.','Add stops from the directory or choose a suggested itinerary.'))
 return ls.map((p,i)=>`<div class="row" ${edit?'draggable="true" data-index="'+i+'"':''}><b>${i+1}</b><a href="#place/${p.id}">${esc(p.name)}<small>${esc(p.area)}</small></a>${edit?`<div class="actions">${i?btn('raise/'+i,'up','Naik'):''}${i!==ls.length-1?btn('lower/'+i,'down','Turun'):''}${btn('drop/'+i,'x','Hapus')}</div>`:''}</div>`).join('')+`<div class="actions">${ext(directions(ls),'Google Maps','outline')}</div>`
}
const total=()=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(money[1]+money[2]+money[0]*(money[3]+money[4]+money[5]))
function planner(){
return head(label('trip'))+`<div class="travel"><div><h2>${tr('Urutan kunjungan','Your stops')}</h2>${schedule(trip,true)}<a class="outline" href="#all">${icon('plus')}${tr('Pilih tempat','Add places')}</a></div>
<div class="budget"><h2>${tr('Hitung biaya','Plan your budget')}</h2><p>${tr('Masukkan total biaya perjalanan dalam rupiah.','Enter costs for the whole trip in rupiah.')}</p>
${(en?['Travelers','Accommodation · group','Transport · group','Food · each','Tickets · each','Other · each']:['Jumlah orang','Penginapan · grup','Transportasi · grup','Makan · per orang','Tiket · per orang','Lainnya · per orang']).map((n,i)=>`<label>${n}<input type="number" inputmode="numeric" data-cost="${i}" min="${i?0:1}" value="${money[i]||''}" placeholder="0"></label>`).join('')}<h3>Total <output>${total()}</output></h3></div></div>
<section class="block"><h2>${tr('Ide perjalanan','Itineraries')}</h2>${ideas()}</section>`
}
function plan(i){const [title,area,,...ids]=journeys[i];return head(title)+`<div class="reading"><h3>${area}</h3>${schedule(ids.map(x=>find(x).id))}<button class="red" data-do="plan/${i}">${tr('Tambahkan ke trip','Add to itinerary')}</button></div>`}
let leaflet:any=null,mapCat='all',markerId=''
const mapped=()=>locs(mapCat).filter(p=>p.lat&&p.lng).sort((a,b)=>geo?dist(a)-dist(b):0)
function atlas(id:string){
 markerId=id;mapCat='all'
 return head(label('map'))+`<div class="filters">${select('map',label('all'),[...cats,'study'].map(label))}<button class="outline" data-do="geo">${icon('pin')}${tr('Lokasi saya','My location')}</button></div>
 <p class="summary" id="mapInfo"></p><div class="mapgrid"><div id="map"></div><div id="near"></div></div>`
}
let tilesUnavailable=false
function paintMap(){
 if(!$('#map'))return
 if(leaflet){leaflet.remove();leaflet=null}
 const a=mapped()
 $('#near').innerHTML=a.map(p=>`<div class="row"><button data-do="center/${p.id}">${icon('pin',17)}${esc(p.name)}</button><a href="#place/${p.id}">${geo?dist(p).toFixed(1)+' km':'Detail'}</a></div>`).join('')
 $('#mapInfo').textContent=a.length+tr(' lokasi dengan koordinat. Jarak diukur garis lurus.',' places with coordinates. Distances are straight-line estimates.')
 const el=$('#map')
 if(!a.length){el.innerHTML=empty(tr('Belum ada titik untuk kategori ini.','No mapped places in this category.'));return}
 if(!window.L||tilesUnavailable||location.protocol==='file:'){
 el.innerHTML='<div class="fallback"><strong>'+tr('Peta titik · Utara di atas','Location plot · North up')+'</strong><div class="plot"></div><p>'+tr('Pilih titik untuk melihat detail dan membuka Google Maps. Peta jalan tersedia lewat server dengan koneksi internet.','Choose a point for details and Google Maps. Street tiles require a web server and internet access.')+'</p></div>'
 const lats=a.map(p=>p.lat!),lngs=a.map(p=>p.lng!),x=Math.min(...lngs),y=Math.max(...lats),span=Math.max(.001,Math.max(...lngs)-x,y-Math.min(...lats))
 $('.plot').innerHTML=a.map(p=>`<a class="dot" style="left:${5+90*(p.lng!-x)/span}%;top:${5+90*(y-p.lat!)/span}%" href="#place/${p.id}" title="${esc(p.name)}" aria-label="${esc(p.name)}"></a>`).join('')
 if(!$('#leaflet')&&!tilesUnavailable&&location.protocol!=='file:'){
 let css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.append(css)
 let js=document.createElement('script');js.id='leaflet';js.onload=paintMap;js.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';document.head.append(js)
 }
 return
 }
 el.innerHTML=''
 const L=window.L,m=leaflet=L.map(el,{scrollWheelZoom:false})
 let fetched=0,failed=0
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('tileload',()=>fetched++).on('tileerror',()=>{
 if(!fetched&&++failed===4&&leaflet===m){tilesUnavailable=true;setTimeout(paintMap,0)}
 }).addTo(m)
 m.fitBounds(a.map(p=>[p.lat,p.lng]),{padding:[35,35],maxZoom:14})
 if(geo)L.circleMarker(geo,{color:'#2563eb',radius:9,fillOpacity:.85}).addTo(m).bindTooltip(tr('Lokasi saya','My location'))
 a.forEach(p=>{
 let mk=L.circleMarker([p.lat,p.lng],{color:'white',weight:2,fillColor:({tour:'#e74523',cafe:'#6728bd',stay:'#113db5',food:'#107653',bus:'#151515'})[p.category]||'#151515',fillOpacity:1,radius:8}).addTo(m)
 mk.bindTooltip(esc(p.name)).bindPopup('<a href="#place/'+p.id+'"><b>'+esc(p.name)+'</b><br>'+esc(p.area)+' · Detail</a>')
 if(p.id===markerId){m.flyTo([p.lat,p.lng],16,{animate:!reduce,duration:.65});mk.openPopup()}
 })
}

function sources(){
return head(label('source'))+`<p>${tr('Kurasi 27 Desember 2026. Harga berupa acuan, bukan penawaran pemesanan. Sebagian foto dipotong sesuai layar. Hak foto milik fotografer atau penerbit masing-masing.','Updated 27 December 2026. Prices are indicative. Images cropped to fit. Credits belong to the respective authors.')}</p>
<div class="links">${ext('https://www.instagram.com/sscpurwokerto/','@sscpurwokerto')}${ext('https://www.instagram.com/referensicafepwt/','@referensicafepwt')}${ext('https://dolanbanyumas.banyumaskab.go.id/','Dolan Banyumas')}</div>
<h2>Foto</h2>${Object.entries(credits).map(([k,url],i)=>ext(url as string,({rute:'Bus · Radar Banyumas',mill:'Rita Supermall · Radar Cirebon TV',night:'Jalan Bung Karno · Bianka Citra',stn:'Stasiun · Pikiran Rakyat Jateng',bus2:'Trans Banyumas · Suara Merdeka',city2:'Menara Teratai · Kabar Utara / Radar Banyumas'})[k],'row')).join('')}${ext('https://unsplash.com/photos/brown-house-standing-on-grass-field-eN5C2I3lpdM','Gunung Slamet · Unsplash','row')}
${catalog.map(p=>`<div class="row wraprow">${ext(p.src,esc(p.name))}${p.photo?credit(p):''}${ext(p.coordSrc,'Koordinat')}${ext(p.priceSrc,'Harga')}</div>`).join('')}`
}
function editor(id:string){
 const p=item(id)||{} as Place
 const fields={name:'Nama',area:'Wilayah',address:'Alamat',desc:'Deskripsi',tags:'Fasilitas (pisahkan dengan koma)',hours:'Jam buka',price:'Harga acuan',src:'URL sumber'}
 return head(label('admin'))+`<div class="reading"><p>Perubahan tersimpan di browser ini. Ekspor salinan untuk memindahkan data.</p><select id="edit"><option value="">Tambah tempat</option>${catalog.map(a=>`<option value="${a.id}" ${a.id===id?'selected':''}>${esc(a.name)}</option>`).join('')}</select>
 <form data-form="editor" id="editor"><label>Kategori<select name="category">${[...cats,'study'].map(k=>`<option value="${k}" ${p.category===k?'selected':''}>${label(k)}</option>`).join('')}</select></label>
 ${Object.entries(fields).map(([k,t])=>`<label>${t}<input name="${k}" type="${k==='src'?'url':'text'}" value="${esc(p[k])}" ${['name','area','src','desc','address'].includes(k)?'required':''}></label>`).join('')}<div class="actions"><button class="red">Simpan</button><button type="button" data-do="export" class="outline">Ekspor JSON</button>${p.id&&edits.some(x=>x.id===p.id)?'<button type="button" data-do="undo">Batalkan edit lokal</button>':''}</div></form></div>`
}
const title=(s:string)=>document.title=s+' · AroundPWT'
let timer,historySize=0
function notify(s:string){if(!$('#toast'))return;$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>{if($('#toast'))$('#toast').textContent=''},2300)}
function path(){try{return location.hash.slice(1).split('/').map(decodeURIComponent)}catch{return ['home']}}
function render(restore=false){
 const [k='home',id='']=path(),oldY=window.scrollY
 restoreDir=!!$('.detail')||restore
 if($('#results')&&k==='place')dirY=oldY
 if(leaflet){leaflet.remove();leaflet=null}
 document.documentElement.lang=en?'en':'id';document.documentElement.classList.toggle('dark',dark)
 let html='',heading=label(k)
 if([...cats.slice(0,4),'all'].includes(k))html=directory(k,id)
 else if(k==='place'&&item(id)){heading=item(id)!.name;html=place(item(id)!)}
 else if(k==='saved')html=head(label(k))+(saved.length?grid(saved.map(item).filter(Boolean) as Place[]):empty(tr('Tekan ikon hati untuk menyimpan tempat.','Tap a heart to save a place.')))+link('all')
 else if(k==='projects')html=head(label(k))+projects()
 else if(k==='compare')html=head(label(k))+comparison()
 else if(k==='news')html=news(id)
 else if(k==='article'&&localNews[+id]){heading=localNews[+id][2];html=story(localNews[+id])}
 else if(k==='event')html=head(label(k))+events(daily())+'<details class="fold"><summary>'+tr('Agenda lalu','Past events')+'</summary>'+events(calendar.filter(x=>x[0]<dateID))+'</details>'+ext('https://bludpariwisata.com/',tr('Agenda BLUD Pariwisata','Tourism events'),'outline')
 else if(k==='bus')html=transit(id)
 else if(k==='trip')html=planner()
 else if(k==='plan'&&journeys[+id]){heading=journeys[+id][0];html=plan(+id)}
 else if(k==='map')html=atlas(id)
 else if(k==='help')html=head(label(k))+services.map(([t,txt,url])=>`<div class="row wraprow"><h3>${t}</h3>${/^\d+$/.test(txt)?'<a class="red" href="tel:'+txt+'">'+txt+'</a>':''}${ext(url,/^\d+$/.test(txt)?'Info':txt)}</div>`).join('')+'<div class="links"><a href="#all/Nugas">Kafe untuk nugas</a>'+link('bus')+'</div>'
 else if(k==='admin')html=editor(id)
 else if(k==='source')html=sources()
 else {heading=tr('Panduan Kota','City guide');html=home()}
 title(heading)
 root.innerHTML=top()+'<main class="'+(k&&k!=='home'?'wrap page':'')+'">'+html+'</main>'+footer()+'<div role="status" id="toast"></div>'
 if($('#results')){
 document.querySelectorAll<HTMLSelectElement>('[data-filter]').forEach(s=>s.value=filters[s.dataset.filter!]||'')
 results()
 }
 if($('#map'))paintMap()
 if($('.hero'))initSwipe()
 enhance()
 window.scrollTo(0,restore?oldY:restoreDir&&$('#results')?dirY:0)
}
function initSwipe(){let x=0;$('.hero').ontouchstart=e=>x=e.touches[0].clientX;$('.hero').ontouchend=e=>{let diff=e.changedTouches[0].clientX-x;if(Math.abs(diff)>65)shift(slide+(diff<0?1:-1))}}
function shift(n:number){slide=(n+slides.length)%slides.length;const old=$('#scene').firstElementChild;$('#scene').insertAdjacentHTML('beforeend',hero());setTimeout(()=>old?.remove(),900);$('#caption').innerHTML=caption();document.querySelectorAll('.steps button').forEach((b,i)=>b.setAttribute('aria-current',String(i===slide)))}
function locate(){
 const fail=()=>{notify(tr('Lokasi tidak tersedia. Periksa izin lokasi.','Location unavailable. Check permissions.'));if($('#results')){filters.sort='';$('[data-filter=sort]').value='';results()}}
 if(!navigator.geolocation)return fail()
 navigator.geolocation.getCurrentPosition(p=>{geo=[p.coords.latitude,p.coords.longitude];if($('#map'))paintMap();if($('#results'))results()},fail,{timeout:9000,maximumAge:120000})
}
root.addEventListener('click',(e:any)=>{
 const b=e.target.closest('[data-do]'),[act,id]=b?.dataset.do.split('/')||[]
 if(!e.target.closest('nav details'))$('nav details').open=false
 if(!e.target.closest('#menu')&&act!=='menu')$('#menu').hidden=true
 if(!act)return
 switch(act){
 case 'menu':$('#menu').hidden=!$('#menu').hidden;break
 case 'lang':en=!en;put('en',en);render(true);break
 case 'dark':changeTheme(e,b);break
 case 'lookup':lookup();break
 case 'compare':toggleCompare(id,b);break
 case 'up':window.scrollTo({top:0,behavior:reduce?'instant':'smooth'});break
 case 'pause':paused=!paused;$('#caption').innerHTML=caption();break
 case 'next':shift(slide+1);break
 case 'prev':shift(slide-1);break
 case 'slide':shift(+id);break
 case 'save':
 saved=saved.includes(id)?saved.filter(x=>x!==id):[id,...saved];put('saved',saved)
 if(path()[0]==='saved')render(true)
 else{b.setAttribute('aria-pressed',String(saved.includes(id)));$('#heart b').textContent=saved.length||''}
 notify(saved.includes(id)?tr('Tempat disimpan','Saved'):tr('Dihapus dari tersimpan','Removed'));break
 case 'back':if(historySize>0)history.back();else location.hash=item(path()[1])?.category||'all';break
 case 'more':limit+=24;results();break
 case 'reset':filters['open']='';if(path()[1])location.hash=placeCategory;else render();break
 case 'add':if(!trip.includes(id)&&trip.length>=5){notify(tr('Maksimal lima tempat per trip','Limit of five stops'));break}
 trip=trip.includes(id)?trip.filter(x=>x!==id):[...trip,id];put('trip',trip);b.outerHTML=tripToggle(item(id)!);break
 case 'raise':case 'lower':case 'drop':{let p=trip.splice(+id,1)[0];if(act!=='drop')trip.splice(+id+(act==='raise'?-1:1),0,p);put('trip',trip);render(true);break}
 case 'plan':{let combined=[...new Set([...trip,...journeys[+id].slice(3).map(x=>find(x).id)])];if(combined.length>5){notify(tr('Sisakan ruang di trip. Maksimal lima tempat.','Free up space in your trip. Five stops maximum.'));break}trip=combined;put('trip',trip);location.hash='trip';break}
 case 'geo':locate();break
 case 'center':if(!leaflet){location.hash='place/'+id;break}markerId=id;paintMap();$('#map').scrollIntoView({block:'center'});break
 case 'export':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(catalog,null,2)],{type:'application/json'}));a.download='AroundPWT-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);break}
 case 'undo':edits=edits.filter(x=>x.id!==path()[1]);put('edits',edits);refresh();location.hash='admin';break
 }
})
root.addEventListener('input',(e:any)=>{
 let el=e.target
 if(el.id==='query'){filters.q=el.value;limit=16;results()}
 if(el.id==='stop')$('#stoplist').innerHTML=stopList(routes.find(r=>r.code===path()[1])||routes[0],el.value)
 if(el.dataset.cost!==undefined){let i=+el.dataset.cost;money[i]=Math.max(i?0:1,Math.floor(+el.value));put('budget',money);$('output').textContent=total()}
})
root.addEventListener('change',(e:any)=>{
 const el=e.target,key=el.dataset.filter
 if(el.id==='edit')location.hash='admin/'+el.value
 if(key==='map'){mapCat=[...cats,'study'].find(x=>label(x)===el.value)||'all';markerId='';paintMap()}
 else if(key){filters[key]=el.value;limit=16;if(key==='sort'&&el.value&&el.value!=='A–Z'&&!geo)locate();results()}
})
root.addEventListener('submit',(e:any)=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(e.target)) as any
 if(e.target.dataset.form==='editor'){
 if(!/^https?:\/\//.test(data.src)){notify('Masukkan URL sumber yang valid');return}
 const existing=item(path()[1]),id=existing?.id||'local-'+Date.now()
 const update={...existing,...data,id,tags:data.tags.split(',').map(x=>x.trim()).filter(Boolean)}
 if(existing&&existing.address!==update.address){delete update.lat;delete update.lng;delete update.mapUrl;delete update.map}
 edits=[update,...edits.filter(x=>x.id!==id)];put('edits',edits);refresh();location.hash='place/'+id
 }else {remember('queries',data.query.trim());location.hash='all/'+encodeURIComponent(data.query.trim());$('#lookup')?.close()}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#menu').hidden=true;$('nav details').open=false}})
if('scrollRestoration' in history) history.scrollRestoration='manual'
// enhancements
window.addEventListener('hashchange',()=>{historySize++;render()})
render()
})()
