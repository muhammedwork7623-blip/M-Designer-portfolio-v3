import * as T from '../vendor/three.module.js'
export async function createMark(resolution=2048){
 const [shape,tex]=await Promise.all([
  fetch(new URL('./signature.json',import.meta.url)).then(r=>r.json()),
  new T.TextureLoader().loadAsync(new URL('../brand/m-'+resolution+'.webp',import.meta.url).href)
 ])
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 const scale=4.25/1495, m=shape.sourceSize/2
 const contour=new T.Shape(shape.points.map(([x,y])=>new T.Vector2((x-m)*scale,(m-y)*scale)))
 const depth=shape.depth*scale
 const geo=new T.ExtrudeGeometry(contour,{steps:1,depth,bevelEnabled:false})
 geo.translate(0,0,-depth/2)
 const xyz=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<xyz.count;i++)uv.setXY(i,.5+xyz.getX(i)/(scale*2*m),.5+xyz.getY(i)/(scale*2*m))
 const face=new T.MeshBasicMaterial({map:tex,alphaTest:.1})
 const edge=new T.ShaderMaterial({
 vertexShader:'varying vec3 n,p,v;void main(){n=normalize(normalMatrix*normal);p=position;vec4 pos=modelViewMatrix*vec4(position,1.);v=-pos.xyz;gl_Position=projectionMatrix*pos;}',
 fragmentShader:`varying vec3 n,p,v;uniform mat3 normalMatrix;
 void main(){
 vec3 N=normalize(n), V=normalize(v);
 // Micro-bevel in the surface normal keeps the approved outline and UVs intact.
 float lip=smoothstep(.319,.362,abs(p.z));
 N=normalize(N+normalMatrix*vec3(0.,0.,sign(p.z))*lip*.45);
 float s=N.y*.72+N.x*.28;
 float spec=pow(max(0.,dot(N,normalize(vec3(.45,.88,.0)))),11.);
 vec3 ink=vec3(.012,.044,.164);
 vec3 col=mix(ink,vec3(.02,.32,.94),smoothstep(-.9,1.,s)*.86+.08);
 col+=spec*vec3(.34,.54,.64);
 col+=vec3(.02,.12,.36)*smoothstep(.26,.361,p.z);
 float rim=pow(1.-clamp(abs(dot(V,N)),0.,1.),3.);
 float bounce=exp(-abs(p.y+1.4)*3.6);
 col+=vec3(.24,.38,.56)*lip*(.42+.58*rim);
 col+=vec3(.04,.12,.23)*bounce;
 col+=vec3(.02,.06,.18)*pow(max(0.,dot(N,normalize(vec3(-.84,.37,.25)))),6.);
 col+=vec3(.04,.10,.20)*pow(1.-max(0.,dot(V,N)),4.);
 col+=.003*sin(p.z*76.+p.y*14.);
 gl_FragColor=vec4(col,1.);
 }`})
 const mesh=new T.Mesh(geo,[face,edge])
 mesh.name='M · official artwork / depth study'
 return {mesh,tex}
}
