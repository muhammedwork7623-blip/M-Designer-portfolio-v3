import {ico} from '../icons.js'
const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0640\s\-.,،’']/g,'').replace(/[ى]/g,'ي')
const keys=['q','category','format','year','limit','view']
export function params(){
 const q=new URLSearchParams(location.search)
 return new URLSearchParams(keys.filter(k=>q.get(k)).map(k=>[k,q.get(k)]))
}
export function filtered({index,cats},q){
 const [text,cat,fmt,year]=keys.map(k=>q.get(k)||'')
 return index.filter(x=>(!cat||x.cat===cat)&&(!fmt||x.images.some(i=>i[0]===fmt))&&(!year||year===String(x.year))&&
 clean([x.brand.ar,x.brand.en,x.tag.ar,x.tag.en,x.id,...Object.values(cats[x.cat]),x.year].join(' ')).includes(clean(text)))
}
export function archive({$,all,t,home},data){
 const fields=[$('.search input'),$('#category'),$('#format'),$('#year')]
 const cards=new Map(all('.tile').map(a=>[a.dataset.id,a]))
 let limit,compact
 function init(){
  const q=params()
  fields.forEach((el,i)=>{
   el.value=q.get(keys[i])||''
   if(el.selectedIndex===-1)el.selectedIndex=0
  })
  compact=q.get('view')==='list'
  limit=Math.max(9,Math.min(data.index.length,Number.parseInt(q.get('limit'))||9))
  update(false)
 }
 function update(write=true){
  const q=new URLSearchParams()
  fields.forEach((el,i)=>{if(el.value.trim())q.set(keys[i],el.value.trim())})
  const list=filtered(data,q)
  const reset=!!q.size
  if(compact)q.set('view','list')
  $('.results').classList.toggle('compact',compact)
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='list')===compact)))
  limit=Math.min(limit,data.index.length)
  if(limit>9)q.set('limit',limit)
  const suffix=q.size?'?'+q:''
  if(write)history.replaceState(null,'',home+suffix+'#archive')
  const shown=new Set()
  for(const x of list.slice(0,limit)){
   const a=cards.get(x.id),img=a.querySelector('img')
   shown.add(x.id);a.dataset.visible=''
   const i=Math.max(0,x.images.findIndex(v=>v[0]===(q.get('format')||'landscape')))
   const src=document.documentElement.dataset.base+x.images[i][1]
   if(img.getAttribute('src')!==src)img.src=src
   img.alt=x.brand[document.documentElement.lang]+' — '+x.tag[document.documentElement.lang]+' · '+({portrait:t('عمودي','Portrait'),landscape:t('أفقي','Landscape'),square:t('مربّع','Square')})[x.images[i][0]]
   const query=new URLSearchParams(q)
   if(i)query.set('v',i+1)
   a.href=home+'project/'+x.id+'/'+(query.size?'?'+query:'')
  }
  cards.forEach((a,id)=>a.hidden=!shown.has(id))
  $('#count').innerHTML=`<bdi>${list.length} / ${data.index.length}</bdi> ${t('مشروعًا','projects')}${reset?` <button class="reset">${t('مسح الفلاتر','Clear filters')}</button>`:''}`
  $('.load').innerHTML=!list.length?`<p>${t('لا توجد أعمال مطابقة. جرّب البحث باسم آخر.','No matches. Try another brand or title.')}</p>`:list.length>limit?`<button class="more">${t('المزيد من الأعمال','More work')} ${ico('plus')}</button>`:''
 }
 $('.results').addEventListener('click',e=>{
  const tile=e.target.closest('.tile')
  if(tile)history.replaceState({item:tile.dataset.id,offset:tile.getBoundingClientRect().top},'',location.href)
 })
 function restore(){
  init()
  const item=history.state?.item
  const tile=cards.get(item)
  if(!tile||tile.hidden)return
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
   if(history.state?.item===item){
    scrollBy(0,tile.getBoundingClientRect().top-history.state.offset)
    tile.focus({preventScroll:true})
   }
  }))
 }
 restore()
 $('.filters').addEventListener('input',()=>{limit=9;update()})
 $('#archive').addEventListener('click',e=>{
  const mode=e.target.closest('[data-mode]')
  if(mode){compact=mode.dataset.mode==='list';update()}
  if(e.target.closest('.reset')){
   fields.forEach(el=>el.value='');limit=9;update();fields[0].focus()
  }
  if(e.target.closest('.more')){
   const i=limit;limit+=9;update()
   all('.tile:not([hidden])')[i]?.focus({preventScroll:true})
  }
 })
 window.addEventListener('popstate',init)
 window.addEventListener('pageshow',e=>{if(e.persisted)restore()})
}
export function nextMatch({$,t,home,base},data){
 const q=params(),results=filtered(data,q)
 const idx=results.findIndex(x=>x.id===$('#project').dataset.id)
 if(idx<0)return
 if(results.length===1){$('.related').dataset.empty='true';return}
 for(const [sel,delta,label] of [['.next',1,t('التالي ضمن النتائج','Next in results')],['.previous',-1,t('السابق ضمن النتائج','Previous in results')]]){
  const x=results[(idx+delta+results.length)%results.length]
  const i=Math.max(0,x.images.findIndex(v=>v[0]===q.get('format')))
  const query=new URLSearchParams(q)
  if(i)query.set('v',i+1)
  const a=$(sel+' a')
  a.href=home+'project/'+x.id+'/?'+query
  const img=a.querySelector('img')
  img.removeAttribute('width');img.removeAttribute('height')
  img.src=base+x.images[i][1]
  img.alt=''
  a.querySelector('bdi').textContent=x.brand[document.documentElement.lang]
  $(sel+' span').textContent=label
 }
}
