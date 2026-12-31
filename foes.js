// Düşman ve boss modelleri: iskeletler KayKit, ejder, yarasa ve balçık Quaternius. Can, hasar ve hız game.js'te kalır, burası yalnız görünüş.
let foeKit=null
const campName=i=>!dg&&TUR[D.z]?turOf(D.z,i).n:dg&&foeKit&&['Hortlak',,'Yarasa'][i]||campNames[(inWorld()?i+campShift:i)%4] // zindanda kurt yerine bunlar çıkar
async function loadFoes(){let p=await loadPack('foes.bin'),kit={},all=p.info.rigs
for(let k in all){let r=all[k],own=all[r.share]||r;kit[k]={...r,geo:p.geo(r.mesh),clips:p.clips(own.clips,own.bones)}}
skinTex('skeleton');await texReady();return kit}
const foeMats={}
function foeMat(kind,tint){return foeMats[kind+tint]??=new T.MeshStandardMaterial({color:tint,map:foeKit[kind].mesh.uv?skinTex('skeleton'):null,vertexColors:foeKit[kind].mesh.c!==undefined,roughness:.75,metalness:.05,emissive:tint,emissiveIntensity:.06})}
const BONE=0xffffff,LOOKS=[[/Gölge|Avcı|Gece|Sis|Kefen|Hazine/,'rogue',0xb9a6e8],[/Cadı|Rahip|Kehanet|Lordu|Efendi|Bey|Kral|Fener|Ağıt|Fısıltı/,'mage',0xffb49a],[/Fırtına|Hükümdar|Buzdiş|Boynuz|Yutan|Yiyen|Tazı|Ejder/,'dragon',0xff7a4d],[/Pençe|Kanat|Yankı|Boşluk/,'bat',0xb58cff],[/Balçık|Gelgit|Sessizlik|Çamur/,'slime',0x5fd6c0]]
const SPECIAL={'Kızıl Alfa':['warrior',0xff8a78],'Köz Devriyesi':['rogue',0xffa05c],'Buzdiş':['dragon',0x9adcff],'Gelgit Pençesi':['slime',0x4fd8d0],'Kor Hükümdarı':['dragon',0xff6a3a],'Alev Hükümdarı':['dragon',0xffa23a],'Alev Demircisi':['warrior',0xffa05c]}
function lookOf(e){
if(e.look)return e.look
if(e.b){let n=bosses[D.z]||'',hit=SPECIAL[n]||LOOKS.find(l=>l[0].test(n))?.slice(1);return hit||[['warrior','mage','rogue'][n.length%3],[0xffb08a,0xc9b0ff,0x9fe0ff][n.length%3]]}
if(e.mini)return['rogue',0xff9ae0]
if(e.camp%2)return e.camp==3?['warrior',0xc3b4da]:en.indexOf(e)%2?['rogue',BONE]:['minion',BONE]
return dg?[['minion',BONE],['bat',0xb58cff]][e.camp/2]:null} // bölgelerdeki kurtlar kurt kalır
// kurdun gövdesi ve bacakları tek parçaya kaynaşır: kurt başına onlarca çizim yerine birkaç tane (telefonu yormasın)
const fusedGeo={};let fusedMat=null
function fuse(box,key){let list=box.children.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial);if(list.length<2)return
let g=fusedGeo[key]??=(()=>{let pos=[],nor=[],col=[];for(let o of list){o.updateMatrix();let a=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix),c=o.material.color
for(let v of a.attributes.position.array)pos.push(v);for(let v of a.attributes.normal.array)nor.push(v);for(let i=0;i<a.attributes.position.count;i++)col.push(c.r,c.g,c.b)}
let b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('normal',new T.Float32BufferAttribute(nor,3));b.setAttribute('color',new T.Float32BufferAttribute(col,3));return b})()
for(let o of list)o.removeFromParent();fusedMat??=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.06});box.add(new T.Mesh(g,fusedMat))}
function dressFoe(e){if(!foeKit||e.rig||e.wolf)return
if(e.tur?.coat&&globalThis.wearBeast?.(e))return
let look=lookOf(e);if(!look){if(!dg&&!e.fused){e.fused=true;let k=D.z+'|'+e.camp;fuse(e,k);e.legs.forEach((l,i)=>fuse(l,k+'|'+i))}return}
let [kind,tint]=look,k=foeKit[kind],r=makeRig(k.bones),high=e.b?2.3:1.95
for(let o of e.children)if(o!=e.bar&&o.geometry?.type!='RingGeometry'&&o.geometry?.type!='CircleGeometry')o.visible=false
r.skin(k.geo,foeMat(kind,tint));let s=(kind=='slime'?.42:kind=='dragon'?1.1:kind=='bat'?1.05:1)*high/(k.h-k.lo);r.root.scale.setScalar(s);r.root.position.y=-k.lo*s
e.add(r.root);e.bar.position.y=high+.25;e.rig=r;e.kit=k;e.kind=kind;e.age=rand()*3;e.was=e.position.clone();e.pace=0;e.act=9;e.cdWas=e.cd;poseFoe(e,.01)}
function poseFoe(e,d){let c=e.kit.clips,moved=e.foot?.moved??e.position.distanceTo(e.was);e.was.copy(e.position);e.age+=d;let f=e.foot;e.pace+=((moved>d*.4?1:f?Math.min(1,f.go/.8):0)-e.pace)*Math.min(1,d*12);e.path=(e.path??e.age)+(moved>d*.4||!f?d:f.go>.12?Math.sign(f.walk-(f.was??0))*d*Math.min(1.5,.5+f.go*.6):0);if(f)f.was=f.walk
if(e.cd>e.cdWas+.3&&!(e.buyu&&e.slow&&!e.warn)){e.act=0;e.slow=!!e.warn}e.cdWas=e.cd;e.act+=d
playClip(e.rig,c.idle,e.age);if(c.walk)playClip(e.rig,c.walk,e.path*1.25,e.pace)
// alan saldırısında hareket uyarı süresine yayılır, yakın vuruşta kısalır
let long=e.slow?1.05:.7;let A=c[e.anim]||c.atk;if(e.act<long)playClip(e.rig,A,A.dur*e.act/long,Math.min(1,e.act/.08,(long-e.act)/.15),false)
else if(c.hit&&f?.reel>0)playClip(e.rig,c.hit,Math.max(0,.36-f.reel)*1.4,Math.min(1,f.reel/.14)*f.jerk,false)
else if(c.hit&&e.flash>0&&!e.b&&!e.kick)playClip(e.rig,c.hit,(.24-e.flash)*1.3,Math.min(1,e.flash/.08)*.9,false)}
// ölen düşman kısa süre yerde kalır, sonra toprağa karışır
let fallen=[]
{let spawn0=spawn,mobs0=mobs,remove0=remove
spawn=(b,initial)=>{spawn0(b,initial);dressFoe(en.at(-1))}
mobs=d=>{mobs0(d);for(let e of en){e.visible=!!dg||e.position.distanceTo(C.position)<S.fog.far+3;if(e.wolf&&e.visible){if(!globalThis.foeHeld?.(e))poseWolf(e,0)}else if(e.rig&&e.visible){let far=e.position.distanceToSquared(P),n=far>400?3:far>196?2:1;e.owed=(e.owed||0)+(globalThis.foeHeld?.(e)?0:d);e.turnNo=(e.turnNo??e.id??0)+1;if(e.turnNo%n==0){poseFoe(e,e.owed);e.owed=0}}} // uzaktaki 2-3 karede bir canlanır; sisin arkasındaki çizilmez
for(let f of fallen.slice()){if(f.wait>0){f.wait-=d;continue}f.age+=d;playClip(f.rig,f.clip,f.age*(f.fast||1.3),1,false);if(f.age>1.1)f.box.position.y-=d*1.6;if(f.age>1.9){f.box.removeFromParent();f.rig.skel.dispose();fallen.splice(fallen.indexOf(f),1)}}}
remove=o=>{if(o?.rig&&o.kit){if(o.hp<=0&&en.includes(o)){let box=group(S,o.position.x,0,o.position.z);box.rotation.y=o.rotation.y;box.scale.copy(o.scale);box.add(o.rig.root);fallen.push({box,rig:o.rig,clip:o.kit.clips.die,age:0})}else o.rig.skel.dispose()}remove0(o)}}
// oyun başlamadan ve bölgeye girerken de nefes alıp verirler
{let pose0=cameraPose,seen=0;cameraPose=()=>{pose0();if(started&&t>=arriving||t==seen)return;let d=Math.min(.1,Math.max(0,t-seen));seen=t;for(let e of en)if(e.rig)poseFoe(e,d);else if(e.wolf)poseWolf(e,0);poseHero(false)}}
if(R.isWebGLRenderer)loadFoes().then(k=>{foeKit=k;en.forEach(dressFoe)}).catch(e=>console.warn('Düşman modelleri yüklenemedi',e))
