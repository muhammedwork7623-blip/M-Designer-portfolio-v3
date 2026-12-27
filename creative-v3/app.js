import {ico} from './icons.js'
import {archive,params,nextMatch} from './ui/archive.js?v=barns76'
const doc=document.documentElement,{home,base}=doc.dataset
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const t=(ar,en)=>doc.lang==='ar'?ar:en
const current=$('#project'),prefs=matchMedia('(prefers-reduced-motion: reduce)')
const ctx={$,all,t,home,base}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
function read(k){try{return localStorage.getItem(k)}catch{return null}}
let motion=read('motion')!=='off'&&!prefs.matches
const legacy=location.hash.match(/^#project\/([a-z0-9-]+)(?:\/(\d+))?$/)
if(legacy&&!current&&all('.tile').some(a=>a.dataset.id===legacy[1]))location.replace(home+'project/'+legacy[1]+'/?v='+(legacy[2]||1))
const menu=open=>{
 $('header').classList.toggle('expanded',open)
 $('.menu').setAttribute('aria-expanded',open)
 $('.menu').innerHTML=ico(open?'close':'menu')
 $('.menu').setAttribute('aria-label',open?t('إغلاق القائمة','Close menu'):t('القائمة','Menu'))
}
function update(){
 const y=scrollY
 $('header').style.setProperty('--read',Math.min(1,Math.max(0,y/Math.max(1,doc.scrollHeight-innerHeight))))
 $('header').classList.toggle('light',!!current||y>$('#signature').offsetHeight-125)
 $('header').classList.toggle('scrolled',y>30)
 if(current)return
 const active=['contact','designer','archive','selected'].find(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.48)
 all('#nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active))
 if(y<innerHeight*1.8)$('#signature').style.setProperty('--depth',motion?Math.min(1,y/$('#signature').offsetHeight):0)
}
function signal(){
 doc.classList.toggle('still',!motion)
 const control=$('.motion')
 control.innerHTML=ico(motion?'pause':'play')
 control.title=motion?t('إيقاف الحركة','Pause motion'):t('تشغيل الحركة','Enable motion')
 control.setAttribute('aria-label',control.title)
 window.dispatchEvent(new Event('scenechange'))
 update()
}
$('.motion').onclick=()=>{motion=!motion;save('motion',motion?'on':'off');signal()}
prefs.addEventListener('change',()=>{motion=!prefs.matches&&read('motion')!=='off';signal()})
$('.menu').onclick=()=>{
 const open=!$('header').classList.contains('expanded')
 menu(open)
 if(open)$('#nav a').focus()
}
document.addEventListener('click',e=>{if(!e.composedPath().includes($('.menu'))&&$('.expanded'))menu(false)})
document.addEventListener('focusin',e=>{if(!e.target.closest('header')&&$('.expanded'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.expanded')){menu(false);$('.menu').focus()}})
$('.language').onclick=e=>{
 const a=e.currentTarget
 const section=current?'':['contact','designer','archive','selected'].find(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.45)
 a.search=location.search
 a.hash=section||''
 save('lang',a.lang)
}
let scheduled=false
window.addEventListener('scroll',()=>{
 if(scheduled)return
 scheduled=true
 requestAnimationFrame(()=>{scheduled=false;update()})
},{passive:true})
window.addEventListener('resize',update)
window.addEventListener('pageshow',update)
matchMedia('(max-width:900px)').addEventListener('change',()=>menu(false))
doc.classList.add('js')
signal()
function unavailable(img){
 if(!img.matches('.tile img,.exhibit img,.enlarge img,.versions img,.related img')||!img.isConnected)return
 img.classList.add('unavailable')
 const bar=$('#feedback')
 bar.innerHTML=`<button>${t('تعذّر عرض صورة · إعادة المحاولة','Image unavailable · Retry')}</button>`
 bar.querySelector('button').onclick=()=>{
  bar.replaceChildren()
  all('img.unavailable').forEach(im=>{im.classList.remove('unavailable');im.src=im.src})
 }
}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)unavailable(e.target)},true)
all('img').filter(im=>im.complete&&!im.naturalWidth).forEach(unavailable)
async function index(){
 const r=await fetch(base+'index.json?v=vodafone78',{signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error()
 const data=await r.json()
 if(!Array.isArray(data.index)||data.index.length!==78||new Set(data.index.map(x=>x.id)).size!==78||
   data.index.some(x=>!data.cats[x.cat]||!x.images?.length||!x.images.every(a=>/^media\/[a-z0-9.-]+$/.test(a[1]))||
   !/^[a-z0-9-]+$/.test(x.id)||!x.brand?.ar||!x.brand?.en||!x.tag?.ar||!x.tag?.en))throw Error('Invalid archive')
 return data
}
function fallback(){
 doc.classList.add('basic')
 all('.tile').forEach(el=>el.hidden=false)
 $('#feedback').innerHTML=`<button>${t('تعذّر تحميل الفلاتر · أعد المحاولة','Filters unavailable · Retry')}</button>`
 $('#feedback button').onclick=()=>location.reload()
 if(current)$('.related').hidden=false
}
// Animate only crossings from outside the viewport. Direct links stay visible.
const cue=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  cue.unobserve(target)
  if(motion&&!target.matches(':focus-within'))target.classList.add('arrive')
 }
})
all('.section-heading, .craft li, footer .wrap, .bio>div:first-child').forEach((el,i)=>{
 if(el.getBoundingClientRect().top<innerHeight)return
 el.style.setProperty('--beat',el.matches('li')?i%3:0)
 cue.observe(el)
})
if(current){
 if(params().size){
  $('.related').hidden=true
  index().then(data=>{nextMatch(ctx,data);$('.related').hidden=$('.related').dataset.empty==='true'}).catch(fallback)
 }
 import('./ui/project.js').then(m=>m.project(ctx)).catch(()=>doc.classList.add('basic-project'))
}else{
 const upgrade=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  target.srcset=target.dataset.srcset
  upgrade.unobserve(target)
 }),{rootMargin:'220px 0px'})
 all('img[data-srcset]').forEach(im=>upgrade.observe(im))
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');obs.unobserve(e.target)}}),{threshold:.06})
 all('[data-reveal]').forEach(e=>{if(e.getBoundingClientRect().top>=innerHeight){e.classList.remove('shown');obs.observe(e)}})
 index().then(data=>archive(ctx,data)).catch(fallback)
 const canvas=$('#hall')
 if(canvas.dataset.scene==='true'){
  const loadScene=new IntersectionObserver(([e])=>{
   if(!e.isIntersecting||document.hidden)return
   loadScene.disconnect()
   canvas.dataset.ready='loading'
   import('./model/hall.js').then(m=>m.mount(canvas,()=>motion)).catch(()=>{canvas.dataset.ready='false'})
  })
  loadScene.observe(canvas)
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&!canvas.dataset.ready){loadScene.unobserve(canvas);loadScene.observe(canvas)}
  })
 }
}
