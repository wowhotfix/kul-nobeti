// Perde: kamera ile şövalye, yakındaki düşmanlar ya da toplanan damar arasına giren ağaç, taş, lamba ve kamp eşyası 150 ms'de %20 opaklığa iner, aradan çıkınca geri gelir.
// Saydamlık noktalı elemeyle yapılır: nesne derinliğe yazmayı sürdürür, sıralama ve ek çizim gerekmez, gölgesi yerinde kalır.
const VEIL={low:.2,time:.15,foes:5,reach:9} // foes: önü açılan en çok düşman, reach: ne kadar yakındaki (m)
let veilTrees=null // dunya.js: büyük haritanın ağaçları. Listeler oyuncuyla birlikte yenilenir
let veilPosts=null // lamba.js'teki yol ateşleri: her çeşit için scatter'ın verdiği biçimde bir kayıt
const veilOn=!!R.isWebGLRenderer
// kopyalı nesnelerde (InstancedMesh) kopya başına nitelik, tek nesnelerde malzeme değeri kullanılır
function veilPatch(m,own={value:0}){if(!veilOn||m.isShaderMaterial||m.userData.veiled)return m
let make=m.onBeforeCompile,key=m.customProgramCacheKey();m.userData.veiled=true
m.onBeforeCompile=(s,r)=>{make.call(m,s,r);s.uniforms.veilOwn=own
s.vertexShader='attribute float veil;varying float vVeil;uniform float veilOwn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvVeil=max(veil,veilOwn);')
s.fragmentShader='varying float vVeil;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(vVeil>.004&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vVeil)discard;\n#include <clipping_planes_fragment>')}
m.customProgramCacheKey=()=>key+'perde';m.needsUpdate=true;return m}
// şekiller ortak kullanıldığı için nitelik, köşeleri paylaşan bir kopyaya eklenir
function veilArray(o){if(o.userData.veil)return o.userData.veil
let g=new T.BufferGeometry,a=new T.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count),1);a.setUsage(T.DynamicDrawUsage)
Object.assign(g.attributes,o.geometry.attributes);g.index=o.geometry.index;g.groups=o.geometry.groups;g.boundingSphere=o.geometry.boundingSphere;g.boundingBox=o.geometry.boundingBox
g.setAttribute('veil',a);o.geometry=g;veilPatch(o.material);return o.userData.veil=a}
function veilGroup(o,k){let v=o.userData.veil;if(!v){if(!k)return;v=o.userData.veil={own:{value:0},list:[]}
o.traverse(m=>{if(!m.isMesh||m.material.isShaderMaterial)return;veilPatch(m.material);let c=m.material.clone();c.userData={};let own=m.material.userData.rich;c.onBeforeCompile=own?.make||(()=>{});if(own)c.customProgramCacheKey=()=>own.key;veilPatch(c,v.own);v.list.push([m,m.material,c])})}
if(!v.own.value!==!k)for(let [m,was,c] of v.list)m.material=k?c:was
v.own.value=k}
const veilBox=new T.Box3
function veilSize(o){return o.userData.size??=(()=>{veilBox.setFromObject(o);let b=veilBox,p=o.position;return b.isEmpty()?{r:0,h:0}:{r:Math.min(3,Math.max(b.max.x-p.x,p.x-b.min.x,b.max.z-p.z,p.z-b.min.z)),h:b.max.y}})()}
if(veilOn){let pose0=cameraPose,dress0=dressLand,seen=0,eyes=[]
const covers=(x,z,wide,top,was)=>{if(was)wide+=.4;for(let q of eyes){let dx=x-q.x,dz=z-q.z,k=dx*q.ux+dz*q.uz;let w=wide+Math.max(0,k/q.len-.45)*1.3;if(k>(wide>1.8?.45-wide*.5:.45)&&k<q.len+wide*.8&&Math.abs(dx*q.uz-dz*q.ux)<w&&q.y+q.rise*Math.max(0,Math.min(k,q.len)-wide*.6)<top)return true}return false} // kameraya yakın olan daha geniş yer kaplar, tepesi kameranın üstünde duran ağaç da sayılır; geniş taç, gövdesi hafif arkada kalsa da öne sarkar
dressLand=theme=>{dress0(theme);for(let o of land.children){o.userData.veil=o.userData.size=null;o.traverse(m=>{if(m.isMesh)veilPatch(m.material)})}}
cameraPose=()=>{pose0();let d=Math.max(0,t-seen);seen=t;let step=Math.min(1,d/VEIL.time)*(1-VEIL.low)
let foes=en.filter(e=>dist(e)<VEIL.reach).sort((a,b)=>(b===target)-(a===target)||dist(a)-dist(b)).slice(0,VEIL.foes),node=globalThis.craft?.aim?.()
if(node&&Math.hypot(node.x-P.x,node.z-P.z)>VEIL.reach)node=null
eyes=[P,...foes.map(e=>e.position),node].filter(Boolean).map(p=>{let x=C.position.x-p.x,z=C.position.z-p.z,len=Math.hypot(x,z)||1;return{x:p.x,z:p.z,ux:x/len,uz:z/len,len,y:.35,rise:(C.position.y-.35)/len}})
const move=(k,on)=>on?Math.min(1-VEIL.low,k+step):Math.max(0,k-step)
for(let b of [...screens,...veilPosts||[],...veilTrees||[]]){if(b.live&&!b.mesh.parent?.visible)continue
// ağaçların kopyaları oyuncuyla yer değiştirir; three.js'in ilk karede hesaplayıp sakladığı küre onlarda eskidir, bakılmaz
let ball=b.live?null:b.mesh.boundingSphere,near=!ball||dg||ball.center.distanceTo(P)-ball.radius<radius+9;if(!near&&!b.busy)continue
b.busy=false
for(let [i,a] of b.list){let k=a.veil||0,to=move(k,near&&covers(a.position.x,a.position.z,a.wide||1.6,a.position.y+a.scale.y*.5,k>0));if(to>0)b.busy=true;if(to!==k){a.veil=to;for(let o of b.more?[b.mesh,...b.more]:[b.mesh])(veilArray(o).setX(i,to),o.userData.veil.needsUpdate=true)}}}
for(let o of land.children){if(o.isInstancedMesh||!o.visible)continue;let k=o.userData.veil?.own.value||0,s=veilSize(o),to=move(k,s.h>.9&&covers(o.position.x,o.position.z,s.r+.3,s.h,k>0));if(to!==k)veilGroup(o,to)}
// kapılar haritanın dışında ayrı durur; aynı kurala uyar
for(let g in gates){let o=gates[g];if(!o.visible)continue;let k=o.userData.veil?.own.value||0,to=move(k,covers(o.position.x,o.position.z,2,3.4,k>0));if(to!==k)veilGroup(o,to)}}}
