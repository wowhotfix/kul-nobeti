// Yeni savaşçı gövdesi: Emre'nin ChatGPT çizimi, Tripo AI modeli (karakter/yap.mjs ile iskelete giydirildi). Parça adları eski gövdeyle aynıdır, kıyafet kuralları değişmez.
// govde.bin inmezse eski gövde kalır. BODYKIT.on=false eskiye çevirir.
const BODYKIT={on:true}
// saçlar başlığın dışına taşmasın: başlık takılıyken kafanın üstü bu yumurtanın içine çekilir (merkez, yarıçap)
const tuck={value:0},SKULL={c:[0,1.668,-.022],r:[.079,.118,.1]}
function bodyMat(head){let m=new T.MeshStandardMaterial({map:skinTex(LITE?'govde-k':'govde'),roughness:head?.62:.72,metalness:0,color:new T.Color(1.35,1.32,1.3)})
if(!LITE){let b=m.normalMap=skinTex('govde-norm');b.colorSpace=T.NoColorSpace;m.normalScale.set(1,-1)}
// gece yüz ve kollar kapkara kalmasın diye boyanın küçük bir payı kendiliğinden aydınlıktır
let fill=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.1;')}
m.onBeforeCompile=fill;m.customProgramCacheKey=()=>'govde'
if(head){m.onBeforeCompile=s=>{fill(s);s.uniforms.tuck=tuck;s.vertexShader='uniform float tuck;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{vec3 c=vec3(${SKULL.c.map(x=>x.toFixed(3))}),d=(position-c)/vec3(${SKULL.r.map(x=>x.toFixed(3))});float e=length(d),k=tuck*smoothstep(1.66,1.72,position.y+max(0.,-position.z)*.8);if(e>1.)transformed=mix(position,c+(position-c)/e,k);}`)};m.customProgramCacheKey=()=>'govde-bas'}
return m}
async function loadBody(){let p=await loadPack('govde.bin'),g=p.geo(p.info.meta[0]),all=g.index.array,head=bodyMat(true),skin=bodyMat(false),none=new T.BufferGeometry;await texReady()
none.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3))
for(let k in p.info.parts){let [a,n]=p.info.parts[k],o=new T.BufferGeometry;for(let q in g.attributes)o.setAttribute(q,g.attributes[q]);o.setIndex(new T.BufferAttribute(all.slice(a,a+n),1));o.boundingSphere=g.boundingSphere
let m=rig.parts[k]??=rig.skin(o,skin);m.geometry=o;m.castShadow=rig.parts.skin_head.castShadow;m.receiveShadow=rig.parts.skin_head.receiveShadow;m.material=/head|neck/.test(k)?head:skin}
// yüz, göz, saç ve sakal artık tek parça
for(let k of ['eyes','hair_brow','hair_top','hair_beard']){rig.parts[k].geometry=none;rig.parts[k].layers.disableAll()}
rig.lit=false;rig.yeni=true;gearIn()}
if(R.isWebGLRenderer&&BODYKIT.on){let tries=0,go=()=>{if(!rig)return setTimeout(go,200);loadBody().catch(e=>{console.warn('Yeni gövde yüklenemedi',e);if(++tries<3)setTimeout(go,4000)})};go()}
// boyun, yalnız kask ve göğüslük ikisi de zırhken gizlenir
{let wear0=wearHero;wearHero=()=>{wear0();if(!rig?.yeni||D.role)return;tuck.value=rig.parts.r_hood.visible?1:0
let plate=i=>D.gear[i]?.v&&PLATES[D.gear[i].set]?.o;rig.parts.skin_neck.visible=!(plate(HELM)&&plate(VEST))}}
