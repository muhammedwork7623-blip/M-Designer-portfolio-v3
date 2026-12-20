import * as T from '../vendor/three.module.js'
import {createMark} from './mark.js'

const vertex=`varying vec3 wp; varying vec2 st;
void main(){st=uv; vec4 world=modelMatrix*vec4(position,1.);wp=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`
const grain=`float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}`
function material(uniforms,shader){
 return new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:`
 varying vec3 wp;varying vec2 st; uniform float light,shift;
 ${grain}
 ${shader}`,side:T.DoubleSide})
}
const daylight=`
void main(){
 vec2 s=wp.xy+vec2(shift*1.1,.45);
 float glow=exp(-length(s*vec2(.167,.14)));
 float ray=pow(.5+.5*cos((s.x+.38*s.y)*.68),6.);
 vec3 c=vec3(.017,.036,.129)+vec3(.072,.24,.67)*glow;
 c+=vec3(.22,.32,.44)*exp(-length((s-vec2(-2.,2.))*vec2(.33,.27)));
 c+=vec3(.07,.114,.175)*ray*glow;
 c+=vec3(.38,.43,.5)*exp(-max(0.,wp.y+1.85)*2.6)*exp(-abs(s.x)*.12);
 c+=vec3(.005,.045,.19)*exp(-abs(wp.y+1.86)*.35);
 c=mix(c,vec3(.89,.94,1.),light*.9);
 gl_FragColor=vec4(c+.022*(noise(gl_FragCoord.xy)-.5),1.);
}`
// Swept sections vary along the gallery axis. Each interval is a curved blade, reveal and polished lip.
function gallery(side,count,shared){
 const pos=[],uv=[],idx=[],segments=68
 for(let i=0;i<count;i++){
  const z0=5.2-i*.76
  const start=pos.length/3
  for(let j=0;j<=segments;j++){
   const v=j/segments, t=v*1.78-.12
   for(let e=0;e<=4;e++){
    const z=z0-[0,.048,.14,.656,.69][e]
    const radius=(side<0?4.25:7.6)+.73*Math.sin(.31*z+.64)+[0,-.03,.13,.22,.26][e]
    const x=side*(radius*Math.cos(t)+.31*z)-.48+(side<0?.8:-.45)*Math.sin(2.7*t)
    const y=-1.92+(5.88+z*.14+.8*Math.sin(z*.4))*Math.sin(t)+.4*v
    pos.push(x,y,z+.63*Math.sin(t*2.+.22*z))
    uv.push((i+e/5)/count,v)
    if(j&&e){const ix=start+j*5+e;idx.push(ix-6,ix-1,ix,ix-6,ix,ix-5)}
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 const mat=material(shared,`void main(){
 float u=st.x*${count}.;
 float f=fract(u);
 float v=st.y;
 float distanceFade=smoothstep(4.,21.,u);
 float r=.5+.5*sin(6.*v+u*.31+shift*.13);
 float lamp=exp(-pow(abs(v-.21-.011*u)*6.,2.));
 float rim=exp(-pow(abs(f-.08)*9.,2.));
 float strip=1.-smoothstep(.0,.095,abs(f-.06));
 float key=pow(r,4.);
 vec3 c=mix(vec3(.024,.049,.136),vec3(.055,.18,.44),r);
 c+=vec3(.22,.29,.38)*(1.-smoothstep(.23,.83,f))*(.08+.65*key+.38*lamp);
 c+=vec3(.18,.29,.5)*rim*(.25+key+.52*lamp);
 c+=vec3(.018,.043,.091)*lamp*(1.-distanceFade);
 c*=1.-.14*distanceFade;
 c+=vec3(.41,.51,.55)*strip*pow(.5+.5*sin(9.*v+u*.37),2.);
 c+=vec3(.02,.145,.56)*exp(-max(0.,wp.y+1.84)*2.7);
 c+=vec3(.51,.61,.66)*exp(-abs(wp.y+1.72)*42.);
 c+=vec3(.15,.235,.32)*distanceFade;
 c=mix(c,vec3(.93,.96,1.),.78*light);
 gl_FragColor=vec4(c+.023*(noise(gl_FragCoord.xy)-.5),1.);
 }`)
 return new T.Mesh(g,mat)
}
const terrazzo=`
uniform sampler2D mark;
uniform mat4 inverseMark;
void main(){
 vec2 p=wp.xz;
 float n=noise(floor(p*vec2(103.,330.)));
 float n2=noise(floor(p*vec2(5.,160.)));
 float grain=.35*n+.65*n2-.5;
 float pool=exp(-abs(p.x+.6)*.48)*(1.-smoothstep(-3.,6.,p.y));
 float falloff=exp(-length(p*vec2(.29,.45)));
 float brushed=pow(max(0.,cos(p.x*4.2-.3*p.y)),8.);
 vec3 c=vec3(.027,.055,.14)+vec3(.16,.225,.32)*falloff;
 c+=vec3(.16,.34,.61)*pool;
 c+=vec3(.09,.16,.29)*brushed*pool;
 c+=vec3(.15,.24,.41)*exp(-abs(p.x+3.55+.22*p.y)*2.0);
 float far=(1.-smoothstep(-10.,1.,p.y));
 c+=far*vec3(.14,.26,.42);
 vec3 eye=(inverseMark*vec4(cameraPosition,1.)).xyz;
 vec3 hit=(inverseMark*vec4(wp,1.)).xyz;
 vec3 d=hit-eye; d.y*=-1.;
 vec2 loc=(hit+d*((.3625-hit.z)/min(d.z,-.001))).xy;
 float blur=clamp(abs(loc.y+1.81)*.013,.0,.12);
 vec2 q=.5+(loc+vec2(grain*blur*4.,grain*blur*1.6))/5.823;
 vec4 reflectLogo=texture2D(mark,q,2.);
 c=mix(c,vec3(.012,.07,.31)+pow(max(vec3(.0),reflectLogo.rgb),vec3(.4545))*.84,reflectLogo.a*.85*exp(-abs(loc.y+1.8)*.65));
 float shadow=exp(-1.15*pow(abs(p.y-.15-.28*p.x),2.)-pow(abs(p.x*.43),4.));
 vec2 foot=vec2(abs(hit.x)-1.74,hit.z);
 float contact=exp(-dot(foot*vec2(2.2,4.1),foot*vec2(2.2,4.1)));
 c*=1.-.63*shadow;
 c*=1.-.58*contact;
 vec2 tiles=abs(fract((p+vec2(1.25,1.42))/vec2(3.4,2.4))-.5);
 float seam=1.-smoothstep(.0,.002,min(tiles.x,tiles.y));
 c*=1.-.24*seam;
 c+=grain*vec3(.055,.069,.095)+.015*(noise(gl_FragCoord.xy)-.5);
 c=mix(c,vec3(.82,.88,.99),light*.82);
 gl_FragColor=vec4(c,1.);
}`
// Software rasterizers may compile on first draw. Queue it offscreen while the
// static identity stays interactive. Poll the fence without blocking the main thread.
async function prepare(renderer,gl,scene,cam,tex,software){
 const yieldToPage=()=>new Promise(resolve=>setTimeout(resolve,0))
 await tex.image.decode?.().catch(()=>{})
 await yieldToPage()
 renderer.initTexture(tex)
 await yieldToPage()
 await renderer.compileAsync(scene,cam)
 if(!software||gl.isContextLost())return
 const target=new T.WebGLRenderTarget(8,8,{colorSpace:T.SRGBColorSpace,samples:gl.getContextAttributes().antialias?4:0})
 try{
  renderer.setRenderTarget(target)
  renderer.render(scene,cam)
  renderer.setRenderTarget(null)
  const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  gl.flush()
  if(!fence)return
  const deadline=performance.now()+1600
  while(!gl.isContextLost()&&performance.now()<deadline&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){
   await new Promise(resolve=>setTimeout(resolve,16))
  }
  gl.deleteSync(fence)
 }finally{renderer.setRenderTarget(null);target.dispose()}
}
export async function mount(canvas,motion){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'})
 if(!gl)throw new Error('No WebGL2')
 const info=gl.getExtension('WEBGL_debug_renderer_info')
 const cpu=info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,powerPreference:'low-power'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.1,85)
 const mobile=canvas.clientWidth<=820
 let mark
 try{mark=await createMark(mobile||cpu||navigator.connection?.saveData?1024:2048)}catch(err){renderer.dispose();throw err}
 const {mesh,tex}=mark
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.NoToneMapping
 const events=new AbortController()
 const on=(obj,name,fn)=>obj.addEventListener(name,fn,{signal:events.signal,passive:name!=='webglcontextlost'})
 const tiers=[168000,480000,750000,1240000]
 const top=cpu?0:(mobile?2:3)
 let tier=top,last=0,deltas=[],slow=0,fast=0,lost=false,disposed=false,intersects=true
 function adapt(time){
  const d=time-last;last=time
  if(d>150||d<=0){deltas=[];return}
  deltas.push(d)
  if(deltas.length<24)return
  const median=deltas.sort((a,b)=>a-b)[12]
  deltas=[]
  slow=median>34?slow+1:0
  fast=median<22?fast+1:0
  const previous=tier
  if(slow>=2&&tier>0){tier--;slow=0}
  if(fast>=3&&tier<top){tier++;fast=0}
  if(previous!==tier)fastRatio=Math.min(maxRatio,Math.sqrt(tiers[tier]/w/h))
 }
 const u={mark:{value:tex},light:{value:0},shift:{value:0},inverseMark:{value:new T.Matrix4()}}
 const sky=new T.Mesh(new T.PlaneGeometry(160,110),material(u,daylight))
 sky.position.z=-13
 const floor=new T.Mesh(new T.PlaneGeometry(180,120),material(u,terrazzo))
 floor.rotation.x=-Math.PI*.5
 floor.position.y=-1.813
 mesh.renderOrder=-1
 sky.renderOrder=3
 floor.renderOrder=2
 scene.add(sky,floor,gallery(-1,24,u),gallery(1,24,u),mesh)
 cam.position.set(.24,.26,10)
 cam.lookAt(0,-.08,0)
 try{await prepare(renderer,gl,scene,cam,tex,cpu)}catch{
  // Continue with the regular draw path when optional warm-up is unavailable.
 }
 if(gl.isContextLost()){tex.dispose();renderer.dispose();throw Error('Context unavailable')}
 const hero=canvas.closest('section')
 let maxRatio=1,fastRatio=1,settleTimer,finalFrame=false
 let active=true,frame=0,start=0,w,h,portrait,headroom=0,px=0,py=0,tx=0,ty=0,drag=0,orbit=0,pointer=null
 const clamp=(a,l=0,r=1)=>Math.max(l,Math.min(r,a))
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  // Grid owns the available space. Canvas aspect alone cannot identify a stacked layout.
  portrait=getComputedStyle(hero).getPropertyValue('--stack').trim()==='1'
  headroom=document.querySelector('header').offsetHeight/h
  maxRatio=Math.min(devicePixelRatio,1.65,Math.sqrt((cpu?1050000:2040000)/w/h))
  fastRatio=Math.min(maxRatio,Math.sqrt(tiers[tier]/w/h))
  if(!active)return
  const desired=motion()?fastRatio:maxRatio
  if(canvas.width!==Math.floor(w*desired)||canvas.height!==Math.floor(h*desired))renderer.setDrawingBufferSize(w,h,desired)
  request()
 }
 function request(){if(!frame&&active)frame=requestAnimationFrame(draw)}
 function draw(t){
  frame=0
  if(!active||!w||!h)return
  if(!start)start=t
  const dt=last?clamp((t-last)/16.67,.25,3):1
  adapt(t)
  const still=!motion()
  const full=finalFrame||still
  finalFrame=false
  const ratio=full?maxRatio:fastRatio
  if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
  const intro=still?0:Math.pow(1-clamp((t-start)/1480),3)
  const distance=still?0:clamp(-hero.getBoundingClientRect().top/h)
  const travel=distance*(.65+.35*distance*(3.-2.*distance))
  const rtl=document.documentElement.dir==='rtl'
  const dir=rtl?1:-1
  const blend=1-Math.pow(.78,dt)
  px+=(tx-px)*blend;py+=(ty-py)*blend
  const rx=still?0:px,ry=still?0:py
  orbit+=(drag-orbit)*(1-Math.pow(pointer===null?.885:.62,dt))
  const angle=still?0:orbit
  const wide=w/h
  const offX=portrait?0:dir*Math.min(.222,Math.max(.216,.16+.038*wide))
  const offY=portrait ? .025-headroom/2 : .003
  // Bound the projected mark by both available width and header-free height.
  const span=portrait?Math.max(5.8/wide,5.65/(1-headroom)):Math.max(7.08,10.5/wide)
  cam.fov=2*Math.atan(span/20)*180/Math.PI
  cam.setViewOffset(w,h,w*offX*(1-.75*travel),offY*h,w,h)
  cam.position.set(.24+1.04*rx+angle+intro*1.98-1.28*travel,.26-.44*ry-.63*intro+.87*travel,10+intro*1.72-4.3*travel)
  cam.lookAt(0,-.08+travel*.56,0)
  mesh.rotation.y=-.24+travel*.38+intro*.16
  mesh.updateMatrixWorld()
  u.inverseMark.value.copy(mesh.matrixWorld).invert()
  u.shift.value=rx+angle
  u.light.value=travel*travel
  if(gl.isContextLost())return
  try{renderer.render(scene,cam)}catch{dispose();return}
  if(canvas.dataset.tier!==String(tier))canvas.dataset.tier=String(tier)
  canvas.dataset.calls=renderer.info.render.calls
  canvas.dataset.triangles=renderer.info.render.triangles
  canvas.dataset.textures=renderer.info.memory.textures
  canvas.dataset.frames=renderer.info.render.frame
  if(canvas.dataset.ready!=='true')canvas.dataset.ready='true'
  clearTimeout(settleTimer)
  if(!still&&(intro>0||Math.abs(drag-orbit)>.012||Math.abs(tx-px)+Math.abs(ty-py)>.012))request()
  else if(!full&&fastRatio<maxRatio)settleTimer=setTimeout(()=>{finalFrame=true;request()},105)
 }
 function stop(){
  clearTimeout(settleTimer)
  cancelAnimationFrame(frame);frame=0;last=0
 }
 function sync(){
  active=!disposed&&!lost&&intersects&&!document.hidden
  if(!active){stop();return}
  resize()
 }
 on(hero,'pointermove',e=>{
  if(!motion()||!active)return
  if(pointer!=null)drag=clamp((e.clientX-pointer)/w*(portrait?6:8),-3.4,3.4)
  if(e.pointerType!=='touch'){tx=(e.clientX/w-.5)*.86;ty=((e.clientY-hero.getBoundingClientRect().top)/h-.5)*.72}
  request()
 })
 on(hero,'pointerleave',()=>{tx=0;ty=0;if(motion())request()})
 on(canvas,'pointerdown',e=>{if(motion()&&e.isPrimary){pointer=e.clientX;canvas.setPointerCapture(e.pointerId)}})
 on(canvas,'lostpointercapture',()=>{pointer=null;drag=0;if(motion())request()})
 on(window,'scroll',()=>{if(motion())request()})
 on(window,'scenechange',()=>{
  stop()
  if(!motion()){start=-10000;px=py=tx=ty=orbit=drag=0;pointer=null}
  request()
 })
 const sizes=new ResizeObserver(resize)
 sizes.observe(canvas)
 const visibility=new IntersectionObserver(([e])=>{intersects=e.isIntersecting;sync()})
 visibility.observe(hero)
 on(document,'visibilitychange',sync)
 // Remove the old renderer’s disposal listeners on loss. The same geometry
 // and texture source are reusable after Three initializes the new context.
 function releaseBindings(){
  scene.traverse(obj=>{
   obj.geometry?.dispose()
   if(obj.material)for(const m of [obj.material].flat())m.dispose()
  })
  tex.dispose()
 }
 on(canvas,'webglcontextlost',e=>{
  e.preventDefault();lost=true;canvas.dataset.ready='false';sync();releaseBindings()
 })
 on(canvas,'webglcontextrestored',()=>{
  lost=false;tex.needsUpdate=true
  start=-10000;sync()
 })
 function dispose(){
  if(disposed)return
  disposed=true;active=false;stop()
  visibility.disconnect();sizes.disconnect();events.abort()
  releaseBindings()
  renderer.dispose();canvas.dataset.ready='false'
 }
 on(window,'pagehide',e=>{if(!e.persisted)dispose();else stop()})
 on(window,'pageshow',sync)
 sync()
 return dispose
}
