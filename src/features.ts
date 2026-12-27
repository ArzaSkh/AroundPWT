root.addEventListener('load',(e:any)=>{if(e.target.matches?.('.cover img'))e.target.classList.add('loaded')},true)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const remember=(key,value)=>{if(value)put(key,[value,...get(key,[]).filter(x=>x!==value)].slice(0,6))}
const section=(name,ls)=>ls.length?'<section class="wrap block">'+h2(name,'all')+grid(ls)+'</section>':''
const picks=()=>section("Editor’s Picks",['jenggala','Arasta Alpha','mendoan','Java Heritage'].map(find).filter(Boolean))
const recent=()=>section(tr('Terakhir dilihat','Recently viewed'),get('recent',[]).map(item).filter(Boolean).slice(0,4))
function projects(n=100){
 const list=localNews.filter(x=>x[1]==='Pembangunan').sort((a,b)=>Number(!!b[7])-Number(!!a[7]))
 return '<p class="summary">'+tr('Status saat laporan terbit. Buka judul untuk membaca sumber.','Status at publication. Open a story for sources.')+'</p>'+list.slice(0,n).map(x=>'<div class="project"><b class="flag">'+x[6]+'</b>'+newsCard(x)+'</div>').join('')
}
function gallery(p){
 if(!p.gallery?.length)return ''
 return '<div class="thumbs">'+[p.photo,...p.gallery].map((f,i)=>'<button data-photo="'+esc(f)+'">'+photo(f,p.name+' '+(i+1))+'</button>').join('')+'</div><small>Foto tambahan dari pencarian gambar · pratinjau</small>'
}
let compared=get('compare',[]).filter(item)
const compareButton=p=>'<button class="outline" data-do="compare/'+p.id+'">'+(compared.includes(p.id)?'✓ ':'+ ')+label('compare')+'</button>'
function toggleCompare(id,b){
 if(compared.includes(id))compared=compared.filter(x=>x!==id)
 else if(compared.length<3)compared.push(id)
 else return notify('Maksimal 3 tempat')
 put('compare',compared)
 if(path()[0]==='compare')render(true)
 else{b.outerHTML=compareButton(item(id));$('#compareLink').hidden=!compared.length}
}
function comparison(){
 return '<p>Pilih hingga tiga tempat dari halaman detail. Ketuk ✓ untuk menghapus.</p><div class="compare">'+compared.map(item).filter(Boolean).map(p=>'<div>'+card(p)+compareButton(p)+'<p>'+esc(p.price||'Harga belum tersedia')+'</p><p>'+esc(p.hours||'Jam belum tersedia')+'</p><p>'+esc(p.tags.join(' · '))+'</p></div>').join('')+'</div>'+link('all')
}
function openNow(hours='',mode){
 if(/^24 jam$/i.test(hours.trim()))return true
 if(mode==='24 jam')return false
 const now=new Date(Date.now()+7*3600000),day=now.getUTCDay(),time=now.getUTCHours()*60+now.getUTCMinutes()
 const days=['Min','Sen','Sel','Rab','Kam','Jum','Sab']
 return hours.split(/,\s*/).some(s=>{
 const m=s.trim().match(/^(?:(Sen|Sel|Rab|Kam|Jum|Sab|Min)(?:[–-](\w+))?\s+)?(\d{1,2})[.:](\d\d)\s*[–-]\s*(\d{1,2})[.:](\d\d)$/)
 if(!m)return false
 const start=+m[3]*60+(+m[4]),end=+m[5]*60+(+m[6]),a=days.indexOf(m[1]),b=days.indexOf(m[2]||m[1])
 const ok=d=>a<0||(d-a+7)%7<=(b-a+7)%7
 return end>start?ok(day)&&time>=start&&time<end:ok(day)&&time>=start||ok(day-1)&&time<end
 })
}
const lines=routes.flatMap((r,i)=>r.legs.map(stops=>({code:r.code,stops,color:['#ec4825','#09816d','#7d53cf','#bd6500','#2672cf','#aa4073'][i]})))
function routeFinder(){
 const options=unique(lines.flatMap(l=>l.stops)).map(s=>'<option>'+esc(s)+'</option>').join('')
 return '<section class="finder"><h2>Cari perjalanan</h2><div class="filters"><input list="stations" id="origin" placeholder="Halte asal"><input list="stations" id="destination" placeholder="Halte tujuan"></div><datalist id="stations">'+options+'</datalist><div id="journey" aria-live="polite"></div><details><summary>Skema koridor</summary>'+lines.map(line=>'<div class="rail" style="--lineColor:'+line.color+'"><b>'+line.code+'</b>'+line.stops.map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>').join('')+'</details></section>'
}
function journey(){
 const a=$('#origin').value,b=$('#destination').value,out=$('#journey')
 out.textContent=''
 if(!a||!b)return
 const leg=(l,x,y)=>'<a href="#bus/'+l.code+'" style="color:'+l.color+'">'+l.code+' · '+esc(x)+' → '+esc(y)+'</a>'
 const from=lines.filter(l=>l.stops.includes(a)),to=lines.filter(l=>l.stops.includes(b))
 for(const l of from)if(l.stops.indexOf(b)>l.stops.indexOf(a)){out.innerHTML=leg(l,a,b);return}
 for(const l of from)for(const r of to)for(const stop of l.stops.slice(l.stops.indexOf(a)+1)){
 if(r.stops.includes(stop)&&r.stops.indexOf(stop)<r.stops.indexOf(b)){out.innerHTML=leg(l,a,stop)+'<br>Transit → '+leg(r,stop,b);return}
 }
 out.textContent='Pilih dua halte dari daftar. Rute langsung atau satu transit belum ditemukan.'
}
function lookup(){
 const modal=$('#lookup')
 modal.innerHTML=box()+'<div id="suggest"></div>'
 modal.showModal()
 const input=modal.querySelector('input')
 input.focus()
 input.oninput=()=>{$('#suggest').innerHTML=input.value?catalog.filter(p=>matches(p.name+' '+p.area,input.value)).slice(0,6).map(p=>'<a class="row" href="#place/'+p.id+'">'+esc(p.name)+'</a>').join(''):get('queries',[]).map(q=>'<a class="row" href="#all/'+encodeURIComponent(q)+'">'+esc(q)+'</a>').join('')}
 input.oninput()
 modal.onclick=e=>{if(e.target===modal||e.target.closest('a'))modal.close()}
}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();lookup()}})
root.addEventListener('input',(e:any)=>{if(['origin','destination'].includes(e.target.id))journey()})
root.addEventListener('click',(e:any)=>{
 const b=e.target.closest('[data-photo]')
 if(b){$('.detail figure>img').src=img(b.dataset.photo);$('.detail figcaption').hidden=b!==$('.thumbs button')}
})
let dragging=-1
root.addEventListener('dragstart',(e:any)=>{const row=e.target.closest('[data-index]');dragging=row?+row.dataset.index:-1})
root.addEventListener('dragover',e=>{if(dragging>=0)e.preventDefault()})
root.addEventListener('dragend',()=>dragging=-1)
root.addEventListener('drop',(e:any)=>{
 const row=e.target.closest('[data-index]')
 if(dragging<0||!row)return
 e.preventDefault();trip.splice(+row.dataset.index,0,trip.splice(dragging,1)[0]);dragging=-1;put('trip',trip);render(true)
})
function changeTheme(e,b){
 const flip=()=>{dark=!dark;put('dark',dark);document.documentElement.classList.toggle('dark',dark);b.innerHTML=icon(dark?'sun':'moon')}
 if(reduce||!document.startViewTransition)return flip()
 const pos=e.clientX+'px '+e.clientY+'px'
 document.startViewTransition(flip).ready.then(()=>document.documentElement.animate({clipPath:['circle(0 at '+pos+')','circle(150vmax at '+pos+')']},{duration:520,pseudoElement:'::view-transition-new(root)'}))
}
let first=true
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 observer.unobserve(target)
 target.classList.add('visible')
 if(target.hasAttribute('data-count')){
 const end=+target.textContent!,start=performance.now()
 function count(t){const f=Math.min(1,(t-start)/850);target.textContent=String(Math.round(end*f));if(f<1)requestAnimationFrame(count)}
 requestAnimationFrame(count)
 }
}),{rootMargin:'60px'})
function enhance(){
 root.insertAdjacentHTML('beforeend','<dialog id="lookup" aria-label="Cari"></dialog><a id="compareLink" href="#compare">'+label('compare')+' ↗</a><button id="up" aria-label="Ke atas" data-do="up">↑</button><div class="dock">'+['home','all','map','trip','saved'].map(link).join('')+'</div>')
 $('#compareLink').hidden=!compared.length||path()[0]==='compare'
 if($('.hero')){
 $('.hero').insertAdjacentHTML('afterend','<div class="wrap stats">'+cats.slice(0,4).map(k=>'<div><strong data-count>'+locs(k).length+'</strong> '+label(k)+'</div>').join('')+'</div>')
 $('.stats').after($('.city'))
 }
 observer.disconnect()
 if(!reduce){
 if(first&&$('.hero'))root.insertAdjacentHTML('beforeend','<div class="intro">AroundPWT<i>.</i></div>')
 root.querySelectorAll('.block, [data-count],footer .giant').forEach(el=>{el.classList.add('reveal');observer.observe(el)})
 }
 first=false
 progress()
}
function progress(){
 const h=document.documentElement
 h.classList.toggle('scrolled',scrollY>36)
 h.style.setProperty('--progress',(scrollY/Math.max(1,h.scrollHeight-innerHeight)*360)+'deg')
 if($('#up'))$('#up').hidden=scrollY<550
 if(!reduce&&$('#scene'))$('#scene').style.translate='0 '+Math.min(scrollY*.18,innerHeight*.18)+'px'
}
window.addEventListener('scroll',progress,{passive:true})
setInterval(()=>{if($('.hero')&&!paused&&!document.hidden&&scrollY<innerHeight)shift(slide+1)},7500)
root.addEventListener('pointermove',(e:any)=>{
 const b=e.target.closest('.red,.mapbtn')
 if(!b||reduce||e.pointerType!=='mouse')return
 const r=b.getBoundingClientRect()
 b.style.translate=(e.clientX-r.left-r.width/2)*.08+'px '+(e.clientY-r.top-r.height/2)*.12+'px'
 b.onpointerleave=()=>b.style.translate=''
})
