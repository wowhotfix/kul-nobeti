// Karakter modeli: Quaternius (CC0). hero.bin gövdeyi ve kıyafet parçalarını tek iskelette tutar; yüklenemezse eski gövde kalır.
let rig=null
const VEST=1,HELM=2,GUARD=3,PANTS=5,GLOVES=6,BOOTS=7,BELT=8
async function loadHero(){
let tex=async(f,flip)=>{let x=await new T.TextureLoader().loadAsync(f+'.webp?v=45');x.colorSpace=T.SRGBColorSpace;x.flipY=false;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=4;return x}
let [buf,...maps]=await Promise.all([fetch('hero.bin?v=45').then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}),...['hero-skin','hero-ranger','hero-peasant','hero-hair','hero-eye'].map(tex)])
let len=new Uint32Array(buf,0,1)[0],info=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len))),at=4+len
let bones=info.bones.map(([n])=>{let b=new T.Bone;b.name=n;return b}),root=new T.Group
info.bones.forEach(([n,p,q],i)=>{let par=info.bones[p];bones[i].position.set(...q);if(par){bones[i].position.sub(new V(...par[2]));bones[p].add(bones[i])}else root.add(bones[i]);bones[i].userData.home=bones[i].position.clone()})
root.updateMatrixWorld(true)
let skel=new T.Skeleton(bones),b=Object.fromEntries(bones.map(o=>[o.name,o])),parts={}
let [skin,ranger,peasant,hair,eye]=maps
for(let m of info.meta){
let g=new T.BufferGeometry,[p,n,u,j,w,x]=m.o.map(o=>o+at),set=(k,a,s,norm)=>g.setAttribute(k,new T.BufferAttribute(a,s,norm))
let pos=new Int16Array(buf,p,m.n*4),real=new Float32Array(m.n*3);for(let i=0;i<m.n;i++)for(let k=0;k<3;k++)real[i*3+k]=pos[i*4+k]/32767*2
set('position',real,3);set('normal',new Int8Array(buf,n,m.n*4),4,true);set('uv',new Uint16Array(buf,u,m.n*2),2,true);set('skinIndex',new Uint8Array(buf,j,m.n*4),4);set('skinWeight',new Uint8Array(buf,w,m.n*4),4,true)
g.setIndex(new T.BufferAttribute(new Uint16Array(buf,x,m.i),1))
let k=m.name[0],mat=new T.MeshStandardMaterial({map:m.name=='eyes'?eye:m.name.startsWith('hair')?hair:k=='s'?skin:k=='r'?ranger:peasant,roughness:k=='s'?.62:.75,metalness:0})
if(k=='r'||k=='p')dyeable(mat);if(k=='h')mat.color.set(0x7a4a2a)
let o=new T.SkinnedMesh(g,mat);o.frustumCulled=false;o.bind(skel,new T.Matrix4);root.add(o);parts[m.name]=o}
root.scale.setScalar(1.27)
return{root,b,parts,...armoury(b)}}
// Kademe boyası: doku parlaklığı metal gibi kalır, rengi kademe verir
function dyeable(mat){
mat.userData.dye={value:new T.Color(1,1,1)};mat.userData.mix={value:0}
mat.onBeforeCompile=s=>{s.uniforms.dye=mat.userData.dye;s.uniforms.dyeMix=mat.userData.mix
s.fragmentShader='uniform vec3 dye;uniform float dyeMix;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat lum=pow(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.8);diffuseColor.rgb=mix(diffuseColor.rgb,dye*lum*1.9,dyeMix);')}}
function armoury(b){
let own=(p,c,...a)=>{let o=part(p,c,...a);o.material=o.material.clone();return o}
let hand=group(b.hand_r,-.02,-.1,.02),blades=[],long=new T.OctahedronGeometry(.5)
let steelBlade=own(hand,0xdfeaf5,0,.56,0,.105,1.02,.03,long);blades.push(steelBlade)
let core=glow(hand,0xffffff,0,.5,0,.03,.74,.034,long)
let hilt=[own(hand,gold,0,.09,0,.26,.045,.06,soft),own(hand,gold,0,-.13,0,.06,.06,.06,roundGem)];part(hand,0x4a2c1c,0,-.02,0,.036,.2,.036,soft)
for(let s of [-1,1])hilt.push(Object.assign(own(hand,gold,s*.13,.115,0,.04,.09,.045,cone)))
let arm=group(b.lowerarm_l,.09,-.17,.02);arm.rotation.y=pi/2
let dish=shell([[0,.09],[.12,.085],[.25,.04],[.3,0],[0,-.01]],28)
let face=own(arm,0x869cb1,0,0,0,1,1,1,dish);face.rotation.x=pi/2
let rim=own(arm,gold,0,0,.005,1,1,1,new T.TorusGeometry(.3,.02,8,32)),boss=own(arm,gold,0,0,.085,.13,.13,.08,roundGem),gem=glow(arm,0xffffff,0,0,.125,.05,.07,.04,cut)
let cloak=new T.Mesh(silk,cape.material.clone());cloak.position.set(0,-.45,-.17);cloak.scale.set(.46,1.02,.09);let back=group(b.spine_03,0,.2,0);back.add(cloak)
return{hand,arm,back,cloak,blades,core,hilt,face,rim,boss,gem}}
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
rig.back.visible=!!g[VEST].set;if(g[VEST].set)rig.cloak.material.color.set(inkOf(g[VEST])).multiplyScalar(.42)}
// Yürüme, koşma ve vuruş; kemiklerin dinlenme açısı sıfırdır
let gait=0
function poseHero(moving){
if(!rig||D.role)return
let b=rig.b,ease=(o,k,v,r=.3)=>o.rotation[k]+=(v-o.rotation[k])*r
gait+=((moving?1:0)-gait)*.2
let a=t*10.5,s=sin(a)*gait,breath=sin(t*2.1),hitting=hit>0,k=hitting?1-Math.min(1,hit/.28):0
if(spin<=0&&dash<=0)body.position.y=Math.abs(cos(a))*.05*gait
if(spin<=0)body.rotation.y*=.45
for(let [q,m] of [['l',1],['r',-1]]){let f=s*m
b['thigh_'+q].rotation.x=-f*.72-.08*gait-(moving?0:.03);b['calf_'+q].rotation.x=Math.max(0,cos(a)*m)*1.05*gait+.12*gait+.05;b['foot_'+q].rotation.x=-.02+f*.22;b['thigh_'+q].rotation.z=m*.07}
b.pelvis.position.y=b.pelvis.userData.home.y-.012*gait+.004*breath
b.spine_01.rotation.x=.13*gait+.02;b.spine_02.rotation.y=-s*.12;b.spine_03.rotation.x=.02*breath+.03*gait;b.Head.rotation.x=-.1*gait-.02;b.Head.rotation.y=s*.07
ease(b.upperarm_l,'x',s*.35-.34);ease(b.upperarm_l,'z',.2);ease(b.lowerarm_l,'x',-1.02)
if(spin>.21){ease(b.upperarm_r,'x',-2.7,.6);ease(b.lowerarm_r,'x',-.5,.6);b.hand_r.rotation.x=.2}
else if(hitting){let c=k<.3?k/.3:1-(k-.3)/.7;b.upperarm_r.rotation.x=-2.65*c-.35;b.upperarm_r.rotation.z=(streak==1?-.55:.25)*c;b.lowerarm_r.rotation.x=-.9*c-.2;b.hand_r.rotation.x=.45+.7*(1-c);b.spine_02.rotation.y=(streak==1?-1:1)*(.45-.9*k);b.spine_01.rotation.x=.18}
else{ease(b.upperarm_r,'x',-s*.4-.12,.25);ease(b.upperarm_r,'z',-.14,.25);ease(b.lowerarm_r,'x',-.62-.2*gait,.25);ease(b.hand_r,'x',.55,.25)}
rig.back.rotation.x=.1+gait*.5+.04*sin(t*3)}
const oldBody=group();for(let o of body.children.slice())oldBody.add(o)
body.add(oldBody)
{let dress0=dress,flutter0=flutter,pic0=gearPicture
dress=()=>{dress0();wearHero()}
flutter=m=>{flutter0(m);poseHero(m)}
gearPicture=()=>{if(rig&&!D.role){let k=[hit,spin,dash];hit=spin=dash=0;for(let i=0;i<25;i++)poseHero(false);[hit,spin,dash]=k}pic0()}}
if(R.isWebGLRenderer)loadHero().then(r=>{rig=r;body.add(r.root);r.root.scale.multiplyScalar(1/.855);wearHero();if($('look')&&!panel.hidden)gearPicture()}).catch(e=>console.warn('Karakter modeli yüklenemedi',e))
globalThis.heroNew=()=>!!rig&&!D.role
