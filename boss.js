// Yeni nesil bosslar: Emre'nin ChatGPT çizimi, Tripo AI modeli (boss/yap.mjs ile iskelet takıldı). Hareketler: Quaternius (CC0).
// Model, o bossun bölgesine girince iner; inmezse eski boss görünür. BOSSKIT.on=false hepsini eskiye çevirir.
// yan: parlayan yer (0..1), GLSL. vO modelin kendi noktası, diffuseColor boya rengi
const BOSSKIT={on:true,'Kızıl Alfa':{f:'boss1',high:2.6,glow:0xff7a1c,yan:'smoothstep(.0105,.004,length(vec3(abs(vO.x),vO.yz)-vec3(.0185,.905,.045)))'},
'Sürgün Yüzbaşı':{f:'boss2',high:2.6,ink:[.72,.83,1.08],fill:.12,glow:0xffc861,yan:'1.6*smoothstep(.0072,.0035,length(vec3(abs(vO.x),vO.yz)-vec3(.0177,.9365,.047)))'},
// isi: köz çatlakları ve gözler ayrı ışık resminden (<ad>-yan) parlar, ağır ağır nefes alır
'Köz Devriyesi':{f:'boss3',bin:'boss3p',high:2.6,glow:0xff5a10,isi:true,yan:'0.'},
'Buzdiş':{f:'boss4',high:3.35,bar:3.1,glow:0x5fd8ff,ink:[.72,.76,.82],fill:.12,yan:'(abs(vO.x+.012)>.014?smoothstep(.0036,.0016,length(vO.yz-mix(vec2(.757,.236),vec2(.766,.212),clamp(dot(vO.yz-vec2(.757,.236),vec2(.009,-.024))/.000657,0.,1.)))):0.)'},
// mor taşlar ayrı ışık resminden parlar; silahIsik: asadaki büyük kristal daha kısık, yüzü seçilsin
'Küllerin Beyi':{f:'boss5',bin:'boss5b',buyu:true,high:2.75,glow:0x7a22ff,isi:true,silahIsik:.7,yan:'smoothstep(.0085,.003,length(vec3(abs(vO.x),vO.yz)-vec3(.0147,.887,.043)))'},
'Lanet Pençesi':{f:'boss6',high:2.5,ink:[1.75,1.05,1.9],fill:.16,glow:0xb23cff,yan:'smoothstep(.011,.006,length(vec3(abs(vO.x-.029),vO.yz)-vec3(.041,.914,.056)))'}}
{const saat={value:0},kit={},busy={},low=LITE?'-k':'',mine=e=>BOSSKIT.on&&e?.b&&BOSSKIT[bosses[D.z]]
function skin(c){let m=new T.MeshStandardMaterial({map:skinTex(c.f+low),roughness:.6,metalness:.06,color:new T.Color(...c.ink||[1.45,1.4,1.4]),side:T.DoubleSide,shadowSide:T.FrontSide})
if(c.isi){let x=m.emissiveMap=skinTex(c.f+'-yan');x.colorSpace=T.NoColorSpace;m.emissive=new T.Color(c.glow);m.emissiveIntensity=3.2}
m.onBeforeCompile=s=>{s.uniforms.fill={value:c.fill??.2};s.uniforms.now=saat;s.uniforms.eyeInk={value:new T.Color(c.glow)}
s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;')
s.fragmentShader='varying vec3 vO;uniform vec3 eyeInk;uniform float fill,now;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.8+.2*sin(now*2.+vO.y*9.);totalEmissiveRadiance+=diffuseColor.rgb*fill+eyeInk*3.*'+c.yan+';')};m.customProgramCacheKey=()=>c.f;m.onBeforeRender=()=>{saat.value=performance.now()/1000%1000};return m}
// silah sağ el kemiğine bağlıdır (boss/silah.mjs)
function armSkin(c){let data=f=>{let x=skinTex(f);x.colorSpace=T.NoColorSpace;return x},f=c.f+'-silah',o=data(f+'-orm');let m=new T.MeshStandardMaterial({map:skinTex(f),roughnessMap:o,metalnessMap:o,metalness:.55,normalMap:data(f+'-norm'),color:new T.Color(1.4,1.4,1.4)})
if(c.isi){m.emissiveMap=data(f+'-yan');m.emissive=new T.Color(c.glow);m.emissiveIntensity=c.silahIsik||3.2}
m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.2;')};return m}
async function fetchBoss(c){if(kit[c.f]||busy[c.f]>2)return;if(busy[c.f]<0)return;let tries=busy[c.f]||0;busy[c.f]=-1
try{let p=await loadPack((c.bin||c.f)+'.bin'),r=p.info.rigs[c.f],mat=skin(c),armMat=r.arm&&armSkin(c);await texReady();kit[c.f]={...r,geo:p.geo(LITE?r.lite:r.mesh),clips:p.clips(r.clips,r.bones),mat,armMat,armGeo:r.arm&&p.geo(LITE?r.armLite:r.arm)}
for(let e of en)if(mine(e)==c&&e.rig){e.rig.root.removeFromParent();e.rig.skel.dispose();e.rig=null;dressFoe(e)}}catch(x){busy[c.f]=tries+1;console.warn('Boss modeli inmedi',x)}}
let dress0=dressFoe
dressFoe=e=>{let c=mine(e),k=c&&kit[c.f];if(!k||e.rig)return dress0(e)
for(let o of e.children)if(o!=e.bar&&o.geometry?.type!='RingGeometry'&&o.geometry?.type!='CircleGeometry')o.visible=false
let r=makeRig(k.bones),o=r.skin(k.geo,k.mat);o.castShadow=o.receiveShadow=true;r.root.scale.setScalar(c.high)
if(k.armGeo){let a=new T.Mesh(k.armGeo,k.armMat);a.castShadow=a.receiveShadow=true;a.frustumCulled=false;r.b.hand_r.add(a)}
e.add(r.root);e.bar.position.y=(c.bar||c.high)+.2;Object.assign(e,{rig:r,kit:k,kind:c.f,age:rand()*3,was:e.position.clone(),pace:0,act:9,cdWas:e.cd});poseFoe(e,.01)}
// dövüşmeyen boss figürü (yerinde.js); modeli henüz inmediyse indirmeyi başlatır ve boş döner
globalThis.bossFigure=n=>{let c=BOSSKIT.on&&foeKit&&BOSSKIT[n];if(!c)return null;let k=kit[c.f];if(!k){if(started)fetchBoss(c);return null}
let z=bosses.indexOf(n),e=new T.Group,r=makeRig(k.bones),o=r.skin(k.geo,k.mat);o.castShadow=o.receiveShadow=true;r.root.scale.setScalar(c.high)
if(k.armGeo){let a=new T.Mesh(k.armGeo,k.armMat);a.castShadow=a.receiveShadow=true;a.frustumCulled=false;r.b.hand_r.add(a)}
e.add(r.root);e.scale.setScalar(z%3==2?1.96:1.48);return Object.assign(e,{rig:r,kit:k,kind:c.f,age:rand()*3,was:new V,pace:0,act:9,cd:0,cdWas:0})}
if(R.isWebGLRenderer)setInterval(()=>{let c=BOSSKIT.on&&BOSSKIT[bosses[D.z]];if(started&&c&&foeKit)fetchBoss(c)},1500)}
