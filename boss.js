// Yeni nesil bosslar: Emre'nin ChatGPT çizimi, Tripo AI modeli (boss/yap.mjs ile iskelet takıldı). Hareketler: Quaternius (CC0).
// Model, o bossun bölgesine girince iner; inmezse eski boss görünür. BOSSKIT.on=false hepsini eskiye çevirir.
const BOSSKIT={on:true,'Kızıl Alfa':{f:'boss1',high:2.6,eyes:[.0185,.905,.045],glow:0xff7a1c}}
{const kit={},busy={},low=LITE?'-k':'',mine=e=>BOSSKIT.on&&e?.b&&BOSSKIT[bosses[D.z]]
function skin(c){let m=new T.MeshStandardMaterial({map:skinTex(c.f+low),roughness:.6,metalness:.06,color:new T.Color(1.45,1.4,1.4),side:T.DoubleSide,shadowSide:T.FrontSide})
// gözler kor gibi yanar: yalnız modelin göz yuvasındaki noktalar
m.onBeforeCompile=s=>{s.uniforms.fill={value:.2};s.uniforms.eyeAt={value:new V(...c.eyes)};s.uniforms.eyeInk={value:new T.Color(c.glow)}
s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;')
s.fragmentShader='varying vec3 vO;uniform vec3 eyeAt,eyeInk;uniform float fill;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*fill+eyeInk*3.*smoothstep(.0105,.004,length(vec3(abs(vO.x),vO.yz)-eyeAt));')};return m}
// silah sağ el kemiğine bağlıdır (boss/silah.mjs)
function armSkin(c){let data=f=>{let x=skinTex(f);x.colorSpace=T.NoColorSpace;return x},f=c.f+'-silah',o=data(f+'-orm');let m=new T.MeshStandardMaterial({map:skinTex(f),roughnessMap:o,metalnessMap:o,metalness:.55,normalMap:data(f+'-norm'),color:new T.Color(1.4,1.4,1.4)})
m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*.2;')};return m}
async function fetchBoss(c){if(kit[c.f]||busy[c.f]>2)return;if(busy[c.f]<0)return;let tries=busy[c.f]||0;busy[c.f]=-1
try{let p=await loadPack(c.f+'.bin'),r=p.info.rigs[c.f],mat=skin(c),armMat=r.arm&&armSkin(c);await texReady();kit[c.f]={...r,geo:p.geo(LITE?r.lite:r.mesh),clips:p.clips(r.clips,r.bones),mat,armMat,armGeo:r.arm&&p.geo(LITE?r.armLite:r.arm)}
for(let e of en)if(mine(e)==c&&e.rig){e.rig.root.removeFromParent();e.rig.skel.dispose();e.rig=null;dressFoe(e)}}catch(x){busy[c.f]=tries+1;console.warn('Boss modeli inmedi',x)}}
let dress0=dressFoe
dressFoe=e=>{let c=mine(e),k=c&&kit[c.f];if(!k||e.rig)return dress0(e)
for(let o of e.children)if(o!=e.bar&&o.geometry?.type!='RingGeometry'&&o.geometry?.type!='CircleGeometry')o.visible=false
let r=makeRig(k.bones),o=r.skin(k.geo,k.mat);o.castShadow=o.receiveShadow=true;r.root.scale.setScalar(c.high)
if(k.armGeo){let a=new T.Mesh(k.armGeo,k.armMat);a.castShadow=a.receiveShadow=true;a.frustumCulled=false;r.b.hand_r.add(a)}
e.add(r.root);e.bar.position.y=c.high+.2;Object.assign(e,{rig:r,kit:k,kind:c.f,age:rand()*3,was:e.position.clone(),pace:0,act:9,cdWas:e.cd});poseFoe(e,.01)}
if(R.isWebGLRenderer)setInterval(()=>{let c=BOSSKIT.on&&BOSSKIT[bosses[D.z]];if(started&&c&&foeKit)fetchBoss(c)},1500)}
