import {ico} from '../icons.js'
import {params} from './archive.js'
export function project({$,all,t,home}){
 const images=JSON.parse($('#images').content.textContent)
 const modal=$('#viewer'),buttons=all('[data-variant]'),q=params()
 $('.back').href=home+(q.size?'?'+q:'')+'#archive'
 let enhanced=false,active=0,returnFocus,pending,zoom=1
 const get=()=>Number(new URLSearchParams(location.search).get('v')||1)-1
 function select(n,write){
  if(!Number.isInteger(n)||!images[n])n=0
  active=n
  $('.notice').replaceChildren()
  const im=images[n]
  buttons.forEach((el,i)=>el.setAttribute('aria-current',String(i===n)))
  $('.project-image').classList.toggle('tall',im.tall)
  $('.enlarge').innerHTML=im.html
  $('.enlarge').href=im.zoom
  if(write){
   const u=new URL(location.href);u.searchParams.set('v',n+1)
   history.replaceState(null,'',u)
  }
  if(modal.open)load()
 }
 buttons.forEach((a,i)=>a.onclick=e=>{e.preventDefault();select(i,true)})
 select(get(),false)
 window.addEventListener('popstate',()=>select(get(),false))
 $('.share').onclick=async()=>{
  const copied=active
  const url=location.origin+location.pathname+(active?'?v='+(active+1):'')
  try{
   await navigator.clipboard.writeText(url)
   if(active!==copied)return
   $('.notice').textContent=t('نُسخ رابط المشروع','Project link copied')
  }catch{
   if(active!==copied)return
   const input=document.createElement('input')
   input.value=url;input.readOnly=true;input.setAttribute('aria-label',t('رابط المشروع','Project link'))
   $('.notice').replaceChildren(input);input.select()
  }
 }
 const btn=(c,label,icon)=>`<button class="${c}" aria-label="${label}">${icon}</button>`
 const control=images.length>1?`<div class="switch">${btn('prev',t('النسخة السابقة','Previous version'),ico('arrow','back-icon'))}<bdi role="status"></bdi>${btn('forward',t('النسخة التالية','Next version'),ico('arrow','mirror'))}</div>`:''
 modal.innerHTML=`<div class="bar"><strong></strong><span dir="ltr"></span>${btn('minus',t('تصغير','Zoom out'),ico('minus'))}${btn('resetzoom',t('ملاءمة','Fit'),'1×')}${btn('plus',t('تكبير','Zoom in'),ico('plus'))}${btn('dismiss',t('إغلاق','Close'),ico('close'))}</div>
 <div class="pan" tabindex="0" aria-label="${t('مساحة الصورة','Artwork')}" role="region" dir="ltr"><div></div></div>${control}<div class="quality" role="status"></div>`
 $('.bar strong').textContent=$('.project-info h1 bdi').textContent
 const pan=$('.pan')
 function scale(z,cx=pan.clientWidth/2,cy=pan.clientHeight/2){
  const x=(pan.scrollLeft+cx)/zoom,y=(pan.scrollTop+cy)/zoom
  zoom=Math.max(1,Math.min(5,z))
  pan.firstChild.style.cssText='width:'+zoom*100+'%;height:'+zoom*100+'%'
  pan.scrollLeft=x*zoom-cx;pan.scrollTop=y*zoom-cy
  $('.resetzoom').textContent=Number(zoom.toFixed(1))+'×'
  if(zoom>1&&!enhanced&&!pending)enhance()
  const focused=document.activeElement
  $('.minus').disabled=zoom===1;$('.plus').disabled=zoom===5
  if(focused?.disabled)pan.focus({preventScroll:true})
 }
 function cancel(){
  if(pending){pending.removeAttribute('src');pending=null}
 }
 function load(){
  cancel()
  enhanced=false
  touches.clear();pinch=grab=touch=null
  const im=images[active]
  $('.bar span').textContent=im.px+' px'
  if(control)$('.switch bdi').textContent=(active+1)+' / '+images.length
  pan.firstChild.innerHTML=im.html
  const preview=pan.querySelector('img')
  preview.sizes='100vw'
  $('.quality').textContent=t('جارٍ عرض الصورة…','Loading image…')
  preview.onload=()=>{if(preview.isConnected&&!pending)$('.quality').textContent=''}
  preview.onerror=()=>{if(preview.isConnected&&!pending)enhance()}
  scale(1)
 }
 function enhance(){
  const im=images[active]
  const hi=pending=new Image()
  hi.alt=pan.querySelector('img').alt
  $('.quality').textContent=t('جارٍ تحميل التفاصيل…','Loading details…')
  hi.src=im.zoom
  hi.decode().then(()=>{
   if(pending!==hi)return
   enhanced=true
   hi.style.animation='none'
   pan.firstChild.replaceChildren(hi);pending=null
   $('.quality').textContent=''
  }).catch(()=>{
   if(pending!==hi)return
   pending=null
   $('.quality').innerHTML=btn('retry',t('إعادة المحاولة','Retry'),t('تعذّر تحميل التفاصيل · إعادة المحاولة','Details unavailable · Retry'))
   $('.retry').onclick=()=>{pan.focus();enhance()}
  })
 }
 function open(e){
  if(!modal.showModal||modal.open)return
  e.preventDefault()
  returnFocus=e.currentTarget
  modal.showModal();document.body.classList.add('viewing');$('.dismiss').focus();load()
 }
 for(const el of all('.expand,.enlarge,.inspect'))el.onclick=open
 $('.plus').onclick=()=>scale(zoom+1)
 $('.minus').onclick=()=>scale(zoom-1)
 $('.resetzoom').onclick=()=>scale(1)
 $('.dismiss').onclick=()=>modal.close()
 modal.onclose=()=>{if(modal.open)return;cancel();pan.firstChild.replaceChildren();document.body.classList.remove('viewing');returnFocus?.focus({preventScroll:true})}
 const step=d=>{if(control)select((active+d+images.length)%images.length,true)}
 if(control){$('.prev').onclick=()=>step(-1);$('.forward').onclick=()=>step(1)}
 pan.ondblclick=()=>scale(zoom===1?2:1)
 let grab,touch,pinch
 const touches=new Map()
 function gesture(){
  const [[ax,ay],[bx,by]]=touches.values(),r=pan.getBoundingClientRect()
  return {distance:Math.max(1,Math.hypot(ax-bx,ay-by)),x:(ax+bx)/2-r.left,y:(ay+by)/2-r.top}
 }
 pan.onpointerdown=e=>{
  if(e.button!==0)return
  pan.setPointerCapture(e.pointerId)
  const {clientX:x,clientY:y}=e
  if(e.pointerType==='mouse')e.preventDefault()
  else{
   touches.set(e.pointerId,[x,y])
   if(touches.size===1)touch=[x,y]
   else{
    touch=grab=null
    pinch={...gesture(),zoom}
    return
   }
  }
  grab=[x+pan.scrollLeft,y+pan.scrollTop]
 }
 pan.onpointermove=e=>{
  if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY])
  if(pinch&&touches.size>=2){
   const g=gesture()
   scale(pinch.zoom*g.distance/pinch.distance,g.x,g.y)
  }else if(grab&&zoom>1){
   pan.scrollLeft=grab[0]-e.clientX
   pan.scrollTop=grab[1]-e.clientY
  }
 }
 function release(e){
  touches.delete(e.pointerId)
  grab=pinch=null
  if(touches.size===1){
   const [[x,y]]=touches.values()
   grab=[x+pan.scrollLeft,y+pan.scrollTop]
  }
  if(e.type==='pointerup'&&touch&&zoom===1&&Math.abs(e.clientX-touch[0])>50&&Math.abs(e.clientY-touch[1])<50)step((e.clientX<touch[0]?1:-1)*t(-1,1))
  touch=null
 }
 pan.onpointerup=pan.onpointercancel=release
 pan.onlostpointercapture=e=>{if(touches.has(e.pointerId)||e.pointerType==='mouse')release(e)}
 document.addEventListener('keydown',e=>{
  if(!modal.open||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='0')scale(1)
  if(zoom>1&&e.key.startsWith('Arrow')){
   e.preventDefault()
   const [x,y]=({ArrowLeft:[-70,0],ArrowRight:[70,0],ArrowUp:[0,-70],ArrowDown:[0,70]})[e.key]||[0,0]
   pan.scrollBy(x,y)
  }
  if(e.key==='+'||e.key==='=')scale(zoom+1)
  if(e.key==='-')scale(zoom-1)
  if(zoom===1&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step((e.key==='ArrowLeft'?-1:1)*t(-1,1))}
 })
}
