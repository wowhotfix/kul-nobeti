// Karakter modeli: Quaternius (CC0). hero.bin gövdeyi ve kıyafet parçalarını tek iskelette tutar; yüklenemezse eski gövde kalır.
let rig=null
const GRIP=pi/2,VEST=1,HELM=2,GUARD=3,PANTS=5,GLOVES=6,BOOTS=7,BELT=8
async function loadHero(){let p=await loadPack('hero.bin'),r=makeRig(p.info.bones),parts={},low=null
for(let m of p.info.meta){let g=p.geo(m);if(m.name=='low'){low=g;continue}
let k=m.name[0],mat=new T.MeshStandardMaterial({map:skinTex('hero-'+(m.name=='eyes'?'eye':m.name.startsWith('hair')?'hair':k=='s'?'skin':k=='r'?'ranger':'peasant')),roughness:k=='s'?.62:.75,metalness:0})
if(k=='r'||k=='p')dyeable(mat);if(k=='h')mat.color.set(0x7a4a2a)
parts[m.name]=r.skin(g,mat)}
r.root.scale.setScalar(1.27/.855);await texReady()
return{...r,parts,low,bonesInfo:p.info.bones,clips:p.clips(p.info.clips,p.info.bones),...armoury(r.b)}}
function armoury(b){
let own=(p,c,...a)=>{let o=part(p,c,...a);o.material=o.material.clone();return o}
let hand=group(b.hand_r,-.02,-.1,.02),blades=[],long=new T.OctahedronGeometry(.5)
let steelBlade=own(hand,0xdfeaf5,0,.56,0,.105,1.02,.03,long);blades.push(steelBlade)
let core=glow(hand,0xffffff,0,.5,0,.03,.74,.034,long)
let hilt=[own(hand,gold,0,.09,0,.26,.045,.06,soft),own(hand,gold,0,-.13,0,.06,.06,.06,roundGem)];part(hand,0x4a2c1c,0,-.02,0,.036,.2,.036,soft)
for(let s of [-1,1])hilt.push(Object.assign(own(hand,gold,s*.13,.115,0,.04,.09,.045,cone)))
hand.rotation.x=GRIP
let arm=group(b.lowerarm_l,.09,-.17,.02);arm.rotation.y=pi/2
let dish=shell([[0,.09],[.12,.085],[.25,.04],[.3,0],[0,-.01]],28)
let face=own(arm,0x869cb1,0,0,0,1,1,1,dish);face.rotation.x=pi/2
let rim=own(arm,gold,0,0,.005,1,1,1,new T.TorusGeometry(.3,.02,8,32)),boss=own(arm,gold,0,0,.085,.13,.13,.08,roundGem),gem=glow(arm,0xffffff,0,0,.125,.05,.07,.04,cut)
return{hand,arm,blades,core,hilt,face,rim,boss,gem}}
function wearHero(){
if(!rig)return
let on=!D.role;rig.root.visible=on;oldBody.visible=!on;if(!on)return
let g=D.gear,has=i=>!!g[i]?.v,fine=i=>has(i)&&(g[i].set||g[i].r>1),sleeve=fine(GLOVES),show={}
let c=has(VEST),fc=fine(VEST),p=has(PANTS),b=has(BOOTS),gl=has(GLOVES)
Object.assign(show,{p_body:c&&!fc,p_arms:c&&!fc,r_body:fc,r_arms:sleeve,r_bracer:gl,p_legs:p&&!fine(PANTS),r_legs:fine(PANTS),p_feet:b&&!fine(BOOTS),r_feet:fine(BOOTS),r_knee:fine(BOOTS)&&!!g[BOOTS].set,r_hood:has(HELM),r_pad:fc,r_pad2:fc&&!!g[VEST].set,r_belt:has(BELT),
skin_head:true,eyes:true,hair_brow:true,hair_beard:true,hair_top:!has(HELM),skin_torso:!c,skin_upperarm:!sleeve,skin_forearm:!sleeve,skin_hand:!sleeve,skin_thigh:!p,skin_calf:!b,skin_foot:!b})
for(let k in rig.parts)rig.parts[k].visible=!!show[k]
for(let [i,l] of [[VEST,['p_body','p_arms','r_body','r_pad','r_pad2']],[HELM,['r_hood']],[PANTS,['p_legs','r_legs']],[GLOVES,['r_arms','r_bracer']],[BOOTS,['p_feet','r_feet','r_knee']],[BELT,['r_belt']]])for(let k of l){
let m=rig.parts[k].material,a=g[i]||{},plate=/pad|bracer|knee|belt/.test(k);if(!a.v)continue
m.userData.dye.value.set(inkOf(a)).multiplyScalar(!a.set||plate?1:/legs|arms/.test(k)?.26:/hood/.test(k)?.62:/feet/.test(k)?.62:.85);m.userData.mix.value=a.set?.92:a.r?.38:0;m.metalness=a.set?.3:0;m.roughness=a.set?.42:.75
m.emissive.set(inkOf(a)).multiplyScalar(a.set&&plate?.04+.05*rankOf(a):0)}
let w=g[0],s=g[GUARD],wi=w.set?rankOf(w)+3:w.r;rig.hand.visible=!!w.v;rig.arm.visible=!!s.v
rig.hand.scale.set(1+.07*wi,.86+.055*wi,1+.07*wi);for(let o of rig.blades)o.material.color.set(w.set?inkOf(w):0xdfeaf5)
rig.core.visible=w.set||w.r>0||D.up>4;rig.core.material.color.set(D.up>=8?'#ff6332':inkOf(w))
rig.arm.scale.setScalar(.82+.05*(s.set?rankOf(s)+3:s.r));rig.face.material.color.set(s.v?inkOf(s):'#869cb1').multiplyScalar(.75);rig.gem.material.color.set(s.set?'#fff3c8':'#9fe9ff')
if(rig.blade){dyeGear(rig.blade,w);dyeGear(rig.ward,s)}}
// Paketteki kılıç ve kalkan. Harita paketiyle gelir, gelene kadar eski kılıç ve kalkan elde kalır
function gearMesh(name,parent,steel){let o=group(parent);for(let m of worldKit[name]){let mat=dyeable(new T.MeshStandardMaterial({map:skinTex(m.key.replace('_Vertex','')),vertexColors:/_Vertex/.test(m.key),roughness:.45,metalness:.35}));o.add(new T.Mesh(m.geo,mat))}return o}
function armPack(){if(!rig||!worldKit||rig.blade)return
rig.blade=gearMesh('Sword_Bronze',rig.hand);for(let o of [...rig.blades,...rig.hilt])o.visible=false;rig.hand.children.forEach(o=>{if(o.isMesh&&o!=rig.core)o.visible=false})
rig.ward=gearMesh('Shield_Wooden',rig.arm);rig.ward.scale.setScalar(1.25);for(let o of [rig.face,rig.rim,rig.boss,rig.gem])o.visible=false
for(let o of ghosts)armGhost(o);wearHero();if($('look')&&!panel.hidden)gearPicture()}
function dyeGear(o,a){for(let m of o.children){m.material.userData.dye.value.set(inkOf(a));m.material.userData.mix.value=a.set?.8:a.r?.45:0;m.material.emissive.set(inkOf(a)).multiplyScalar(a.set?.06+.05*rankOf(a):0)}}
// Hareketler hazır paketten gelir; vuruş gövdenin üstünde, koşu bacaklarda aynı anda oynar
const upper=n=>!/pelvis|thigh|calf|foot|ball/.test(n)
const shieldArm=n=>/^(clavicle|upperarm|lowerarm|hand)_l$/.test(n)
let gait=0,slash=9,seenStroke=0,aimed=null,poseAt=0,runAt=0
function poseHero(moving){if(!rig||D.role)return
let dt=Math.min(.1,Math.max(0,t-poseAt));poseAt=t;gait+=((moving?1:0)-gait)*Math.min(1,dt*11+.02)
// kılıcın yeri vuruşun kalan süresinden okunur: hasarın işlediği karede kılıç tam değme noktasındadır
if(strokeNo!=seenStroke){seenStroke=strokeNo;slash=0;swingKind=stroke;aimed=blow}else slash+=dt*Math.max(1,haste())
if(aimed){if(blow==aimed)slash=Math.max(0,CONTACT[swingKind]-blow.left*blow.rate);else{slash=CONTACT[swingKind];aimed=null}}
let c=rig.clips,fast=moving&&stride()>1,near=en.some(e=>dist(e)<8);runAt+=dt*(fast?1.5:1.35)
if(spin<=0&&dash<=0)body.position.y=0
if(spin<=0)body.rotation.y=0
if(dash>0)body.rotation.x=.25
playClip(rig,near?c.guard:c.idle,t)
playClip(rig,fast?c.sprint:c.run,runAt,gait)
if(spin>.21)playClip(rig,c.jump,.4,.8)
if(slash<.52){let w=Math.min(1,slash/.03,(.52-slash)/.14),roar=swingKind==3
playClip(rig,roar?c.cast:c.atk,roar?slash:swingAt(swingKind,slash),w,false,gait>.3?upper:null);if(spin<=0){body.rotation.y=swingTurn(swingKind,slash);if(dash<=0)body.position.y=swingHop(swingKind,slash)}
// kalkan kolu vuruşta da gardını korur, gövde yere kapanmaz
playClip(rig,c.guard,t,.6*Math.min(1,slash/.05,(.52-slash)/.12),true,n=>/spine|neck|Head/.test(n))
playClip(rig,c.guard,t,.85*Math.min(1,slash/.05,(.52-slash)/.12),true,shieldArm)}}
// Vuruş eğrisi: kılıç 0,07 sn'de hedefe iner, sonra yavaşça toplanır. 0 yukarıdan aşağı, 1 ters yönde aşağıdan yukarı, 2 tam dönüşle biçme, 3 nara
const ATK=[.12,1.05] // nöbetçilerin kılıç hareketinde kullanılan aralık (sn), ruh.js
let swingKind=0
const SWING=[[0,.26],[.07,.445],[.12,.55],[.3,.7],[.52,1.05]],BACK=[[0,.6],[.07,.44],[.12,.34],[.3,.27],[.52,.16]]
// kombo sonu: dönerek yükselir, kılıç 0,17 sn'de önündeki toprağa iner ve orada kalır
const SLAM=[[0,.24],[.06,.31],[.12,.36],[.15,.42],[.17,.49],[.34,.52],[.52,.8]]
function swingAt(kind,s){let c=kind==1?BACK:kind==2?SLAM:SWING,i=c.findIndex(q=>q[0]>=s);if(i<1)return i?c.at(-1)[1]:c[0][1];let [a,x]=c[i-1],[b,y]=c[i];return x+(y-x)*(s-a)/(b-a)}
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
const swingTurn=(kind,s)=>{if(kind==4){let k=Math.min(1,s/.24);return pi*2*(1-(1-k)*(1-k))}return kind==2?ease(s/.15)*pi*2-.12*ease((s-.1)/.07)*(1-ease((s-.34)/.18)):0}
const swingHop=(kind,s)=>kind==2&&s<.17?sin(s/.17*pi)*.42:0
// Külbaz ve nöbetçiler aynı gövdenin tek parça hafif halini kullanır (nöbetçiler ruh.js'te)
function lowBody(parent,mat,s){let r=makeRig(rig.bonesInfo);r.skin(rig.low,mat);r.root.scale.setScalar(s);parent.add(r.root);return r}
function dressNpc(){if(!rig||!npc)return
if(!npc.rig){let mat=dyeable(new T.MeshStandardMaterial({map:skinTex('hero-ranger'),roughness:.8}));mat.userData.dye.value.set(0x6a4a9c);mat.userData.mix.value=.85
npc.old=npc.children.filter(o=>o.isMesh&&o.geometry.type!='RingGeometry');for(let o of npc.old)o.visible=false
npc.rig=lowBody(npc,mat,1.32);playClip(npc.rig,rig.clips.idle,0);let h=npc.rig.b.Head;for(let s of [-1,1])glow(h,0xffa53a,s*.035,.085,.105,.022,.022,.022,roundGem)}
if(worldKit&&!npc.stall){npc.stall=true;prop('Chest_Wood',npc,-1.25,0,.35,.8,.2);prop('Stall_Empty',npc,0,0,-1.5,1.05,0);prop('Bag',npc,1,0,.2,.8,1);prop('Vase_4',npc,1.35,0,-.3,.9,0)}}
{let update0=ghostUpdate,build0=buildNpc
ghostUpdate=d=>{update0(d);if(npc?.visible&&npc.rig)playClip(npc.rig,rig.clips.idle,t)}
buildNpc=()=>{build0();dressNpc()}}
const oldBody=group();for(let o of body.children.slice())oldBody.add(o)
body.add(oldBody)
{let dress0=dress,flutter0=flutter,pic0=gearPicture
dress=()=>{dress0();wearHero()}
flutter=m=>{flutter0(m);poseHero(m)}
gearPicture=()=>{if(rig&&!D.role){let k=[hit,spin,dash];hit=spin=dash=0;gait=0;let b=aimed;aimed=null;slash=9;poseHero(false);[hit,spin,dash]=k;aimed=b}pic0()}}
if(R.isWebGLRenderer)loadHero().then(r=>{rig=r;body.add(r.root);armPack();wearHero();syncGhosts();dressNpc();if($('look')&&!panel.hidden)gearPicture()}).catch(e=>console.warn('Karakter modeli yüklenemedi',e))
globalThis.heroNew=()=>!!rig&&!D.role
