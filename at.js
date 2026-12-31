// Binek at: 40. seviyede açılır. Dövüş dışında yola çıkınca közden belirir, vuruşta, becerede ya da darbe yiyince iner. Zindan ve boss odalarında çıkmaz.
// Model ve hareketler: Quaternius (CC0); renk, eyer, zırh ve kor yele at/paketle.py ile eklendi. at.bin 40. seviyeden önce indirilmez.
// Savaş atı (at2.bin, at2-*.webp): TİCARİ KULLANIMA UYGUN DEĞİL, SATIŞTAN ÖNCE DEĞİŞTİR (Tripo AI ücretsiz çıktısı; at/giydir.py). HORSE.war=false yapınca eski CC0 at gelir.
const HORSE={war:true,lv:40,size:.62,seat:[0,3.17,-.24],bit:[.2,-.52,.62],sit:.86, // seat: eyerin oturulan yeri (atın kendi ölçüsü), sit: oturunca kalçanın bodyden yüksekliği (iskelet ölçüsü)
pace:2.1,over:1.25, // hız çarpanı: yayan hız 1 iken dörtnal; yayanken alınan hızdan en az bu kadar üstün
calm:3,clear:9,walk:.35,far:18, // binmek için: son dövüşten geçen süre, düşmansız çevre (m), yürüme süresi; AFK'da hedef bu kadar uzaksa
stride:[1.9,4.2,5.2]} // bir turda alınan yol (m): yürüyüş, dörtnal, en hızlı dörtnal
const horse={on:false,k:0,v:0,go:0,ph:0,yaw:0,turn:0,bank:0,ramp:0,moved:0,fought:-9,seen:0,box:null,asked:false,hide:false,hoof:[0,0,0,0],last:new V}
const horseOpen=()=>D.lv>=HORSE.lv,horseWant=()=>horseOpen()&&D.at!==false&&!D.role
// yolun hızı: at kalkışta hızlanır, 1 saniyede dörtnala varır. path.js'teki stride çağırır. AFK'da kazanç değişmesin diye yayan hızda kalır
globalThis.horseStride=s=>horse.on&&!afk?s+(Math.max(HORSE.pace,s*HORSE.over)-s)*horse.ramp:s
globalThis.riding=()=>horse.on
{const down=new V(0,-1,0),qR=new T.Quaternion,qS=new T.Quaternion,vR=new V,vS=new V,E=new T.Euler,fire={value:0},gone={value:1},soft=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
// kor: vColor.a yelenin, kuyruğun ve gözün parlayan payı. gone: közden belirip köze dağılma
function skinOf(metal){let m=new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.46:.6,metalness:metal?.38:0});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{fire,gone,tN:{value:noiseTex}})
s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvColor*=vColor;vO=position;')
s.fragmentShader='varying vec3 vO;uniform float fire,gone;'+NOISE+'\n'+s.fragmentShader.replace('#include <map_fragment>','float cut=ns(vO.zy*5.+vO.x*3.)*.75+ns(vO.zy*13.)*.25;if(cut<gone)discard;')
.replace('#include <emissivemap_fragment>','float lick=ns(vec2(vO.z*7.,vO.y*7.-fire*5.))*.6+ns(vec2(vO.z*17.+fire*3.,vO.y*15.-fire*9.))*.4;totalEmissiveRadiance+=mix(vec3(.9,.09,.01),vec3(2.2,.75,.14),lick*vColor.a)*vColor.a*(.45+.9*lick)+vec3(2.6,.7,.12)*smoothstep(.14,.0,cut-gone)*step(.001,gone);')};return m}
// savaş atının derisi: boya, pürüz-metal ve kabartma dokuları; yele ve kuyruk uçları köz gibi yanar
const hair={value:new T.Vector4},hairAt={value:new T.Vector2}
function warSkin(){let k=LITE?'-k':'',data=f=>{let x=skinTex(f);x.colorSpace=T.NoColorSpace;return x},orm=data('at2-orm'+k),m=new T.MeshStandardMaterial({map:skinTex('at2'+k),normalMap:data('at2-norm'+k),roughnessMap:orm,metalnessMap:orm,metalness:.6,roughness:1,vertexColors:true,side:T.DoubleSide,shadowSide:T.FrontSide})
m.onBeforeCompile=s=>{Object.assign(s.uniforms,{fire,gone,tN:{value:noiseTex}})
s.uniforms.hair=hair;s.uniforms.hairAt=hairAt
// yele ve kuyruk köşe hesabında dalgalanır, ek çizim ya da kemik yok. color.r: yelede, color.g: kuyrukta dipten uca serbestlik. hair: rüzgârın yeri, koşu gücü, adımın yeri, dönüş
s.vertexShader='varying vec3 vO;uniform vec4 hair;uniform vec2 hairAt;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nvO=position;vColor.rgb=vec3(1.);')
.replace('#include <begin_vertex>',`#include <begin_vertex>
{float m=color.r,k=color.g,run=hair.y,yan=clamp(position.x*5.,-1.,1.);if(m+k>.004){
float tel=position.z*3.1+position.y*1.7,a=sin(hair.x-m*4.6+tel),b=sin(hair.x*1.63-m*7.+tel*2.7+position.x*4.),kalk=run*(.5+.5*sin(hair.z-m*2.2)),g=m*sqrt(m);
transformed+=g*vec3(yan*(.07+.11*a+run*(.16+.17*a)+.20*kalk)+hairAt.x,.10*run+.30*kalk+b*(.05+.10*run),-.30*run-.18*kalk+b*(.09+.12*run)+a*(.07+.08*run));
float c=sin(hair.x*1.1-k*5.2+tel*.25),e=sin(hair.x*1.9-k*8.+position.x*7.);
transformed+=k*vec3(c*(.10+.20*run)+e*.05+hairAt.y,0.,e*(.05+.06*run)+run*.22*sin(hair.z-k*3.4));}}`)
s.fragmentShader='varying vec3 vO;uniform float fire,gone;'+NOISE+'\n'+s.fragmentShader.replace('#include <map_fragment>','float cut=ns(vO.zy*5.+vO.x*3.)*.75+ns(vO.zy*13.)*.25;if(cut<gone)discard;\n#include <map_fragment>')
.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nroughnessFactor=mix(max(roughnessFactor,.66),roughnessFactor,smoothstep(.1,.4,metalnessFactor));diffuseColor.rgb*=mix(.45,.85,smoothstep(.02,.13,max(diffuseColor.r,metalnessFactor)));')
.replace('#include <opaque_fragment>','if(!gl_FrontFacing)outgoingLight=vec3(.022,.004,.005);\n#include <opaque_fragment>') // kalkan yelenin altı boş değil, gölgede görünür
.replace('(.35+diffuseColor.rgb)','(.07+diffuseColor.rgb*.8)')
.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=mix(.25,1.,smoothstep(.1,.4,metalnessFactor));') // tüy ışıkta ağarmaz, kara ve kızıl kalır
.replace('#include <emissivemap_fragment>','float lick=ns(vec2(vO.z*7.,vO.y*7.-fire*5.))*.6+ns(vec2(vO.z*17.+fire*3.,vO.y*15.-fire*9.))*.4;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.9,1.3,.8)*vColor.a*(.3+1.1*lick)+vec3(2.6,.7,.12)*smoothstep(.14,.0,cut-gone)*step(.001,gone);')};return m}
async function loadHorse(){horse.asked=true;let war=HORSE.war,p=await loadPack(war?'at2.bin':'at.bin'),r=makeRig(p.info.bones),m=p.info.meta,n=LITE?2:0;horse.clips=p.clips(p.info.clips,p.info.bones);horse.back=p.info.bones.find(b=>b[0]=='Torso')[2]
for(let i of war?[0]:[0,1]){let o=r.skin(p.geo(m[war?+LITE:n+i]),war?warSkin():skinOf(i));o.castShadow=o.receiveShadow=true}if(war)await texReady()
let box=group(hero);box.visible=false;r.root.scale.setScalar(HORSE.size);box.add(r.root)
let strap=new T.CylinderGeometry(.013,.013,1,5),mat=new T.MeshStandardMaterial({color:0x2a1710,roughness:.7});horse.reins=[-1,1].map(s=>{let o=new T.Mesh(strap,mat);o.castShadow=!LITE;box.add(o);return o})
horse.rig=r;horse.box=box;mark_()}
// --- binme ve inme
function puff(n,up){if(!fxKit)return;for(let i=0;i<(LITE?n>>1:n);i++){let a=rand()*6.3,r=rand()*1.1;fxKit.dotFx({x:P.x+sin(a)*r*.6,y:.1+rand()*1.9,z:P.z+cos(a)*r},[sin(a)*.8,up*(.4+rand()),cos(a)*.8],[1.9,.45+rand()*.4,.08],{life:.35+rand()*.5,size:.03+rand()*.035,g:-1.5,drag:1.6})}}
function mount(){if(horse.on||!horse.rig)return;horse.on=true;horse.ramp=0;horse.v=0;horse.yaw=hero.rotation.y;horse.turn=0;puff(46,2.2);burst(P,0xff8a3a,1.9);play('leap',.2,.6);mark_()
if(D.at===undefined){D.at=true;celebrate('Binek at','Dövüş dışında yola çıkınca gelir · H ile çağır ya da gönder');save()}}
globalThis.dismount=()=>{if(!horse.on)return;horse.on=false;horse.moved=0;puff(34,1.6);mark_()}
function blocked(){return !!dg||!horseWant()||!!dummies}
function rideTick(d,moving){let l=Math.hypot(P.x-horse.last.x,P.z-horse.last.z);horse.last.copy(P);if(l>3)l=0
if(horseOpen()&&!horse.asked)loadHorse().catch(e=>{horse.asked=false;horse.fought=t+20;console.warn('At modeli yüklenemedi',e)})
horse.moved=moving?horse.moved+d:Math.max(0,horse.moved-d*2)
if(horse.on&&(blocked()||spin>0||dash>0||swingOn))dismount()
else if(!horse.on&&horse.rig&&!blocked()&&horse.moved>HORSE.walk&&t-Math.max(horse.fought,combatTime)>HORSE.calm&&spin<=0&&dash<=0&&!en.some(e=>dist(e)<HORSE.clear)){let f=afk?nearest():null;if(!f||dist(f)>HORSE.far)mount()}
horse.k=Math.min(1,Math.max(0,horse.k+(horse.on?d/.42:-d/.3)))
let v=d>0?l/d:0;horse.v+=(v-horse.v)*(1-Math.exp(-d*9));horse.ramp=moving&&horse.on?Math.min(1,horse.ramp+d/.9):Math.max(0,horse.ramp-d*3)}
// --- atın duruşu
const discs=hero.children.filter(o=>/Ring|Circle/.test(o.geometry?.type)),near=x=>Math.atan2(sin(x),cos(x))
function poseHorse(d){let h=horse,r=h.rig,c=h.clips,b=r.b,v=h.v,trot=soft(.3,1.6,v),run=soft(2.6,5.2,v)
let want=near(hero.rotation.y-h.yaw),was=h.yaw;h.yaw+=want*(1-Math.exp(-d*8));let spun=d>0?near(h.yaw-was)/d:0;h.turn+=(Math.max(-4,Math.min(4,spun))-h.turn)*(1-Math.exp(-d*7))
let len=v<2.6?HORSE.stride[0]:HORSE.stride[0]+(HORSE.stride[1]-HORSE.stride[0])*run+(HORSE.stride[2]-HORSE.stride[1])*soft(7,12,v);h.ph=(h.ph+d*Math.min(2.5,v/len))%1
playClip(r,c.idle,t);if(trot>.01)playClip(r,c.walk,h.ph*c.walk.dur,trot);if(run>.01)playClip(r,c.gallop,h.ph*c.gallop.dur,run)
// boyun dönüşe önce girer
let look=Math.max(-.5,Math.min(.5,want*.45+h.turn*.05));for(let n of ['Neck1','Neck2','Neck3','Head'])b[n].quaternion.premultiply(qR.setFromAxisAngle(vR.set(0,1,0),look*.3))
let sway=-h.turn*.07;for(let n of ['Tail2','Tail4','Tail6'])b[n].quaternion.premultiply(qR.setFromAxisAngle(vR.set(0,1,0),sway+sin(t*2.3+n.charCodeAt(4))*.05*(1-run)))
hair.value.set((hair.value.x+d*(1.7+7.5*soft(.3,7,v)))%(200*pi),hair.value.y+(soft(1,7,v)-hair.value.y)*(1-Math.exp(-d*4)),h.ph*2*pi,0);let side=-h.turn*.09;hairAt.value.x+=(side-hairAt.value.x)*(1-Math.exp(-d*5));hairAt.value.y+=(side*1.8-hairAt.value.y)*(1-Math.exp(-d*3.5))
h.bank=-h.turn*.055*run;h.box.position.set(0,0,0);h.box.rotation.set(0,near(h.yaw-hero.rotation.y),h.bank)
let wideK=h.on?h.k:0;for(let o of discs)o.scale.y=(o.base0??=o.scale.y)*(1+.75*wideK) // yerdeki halka ve gölge atın boyuna uzar
gone.value=h.k>=1?-.01:1-h.k*1.02;fire.value=t%600;h.box.visible=h.k>0
if(h.on&&run>.5)hooves()}
// nal yere değdiği an: iz, toz, ses. Dörtnalda sıra: arka sağ, arka sol, ön sağ, ön sol
const BEAT=[[.4,'FFB_R'],[.55,'FFB_L'],[.8,'FF_R'],[.02,'FF_L']]
let hoofWas=0
function hooves(){let p=horse.ph,w=hoofWas;hoofWas=p;if(p==w)return
for(let [a,n] of BEAT){let hitIt=w<=p?a>w&&a<=p:a>w||a<=p;if(!hitIt)continue
horse.rig.b[n].getWorldPosition(vR);globalThis.hoofPrint?.(vR.x,vR.z,horse.yaw)
if(fxKit)for(let i=0;i<(LITE?1:3);i++){let s=rand()*6.3;fxKit.dotFx({x:vR.x,y:.12,z:vR.z},[sin(s)*.9,.5+rand()*.7,cos(s)*.9],[.17,.14,.11],{kind:2,life:.4+rand()*.25,size:.3+rand()*.2,g:0,drag:2.4})}
if(!LITE&&fxKit){let s=rand()*6.3;fxKit.dotFx({x:vR.x,y:.1,z:vR.z},[sin(s)*1.2,1.4+rand(),cos(s)*1.2],[1.8,.5,.08],{life:.3+rand()*.25,size:.022,g:5,drag:1})}
play('thump',.05,n[2]=='B'?.16:.24,1.5+rand()*.25)}}
// --- binici: at k oranında bindirir; kılıç ve kalkan kendi dosyalarında bu duruşun üstüne yerleşir
const SIT={thigh:[.60,-.42,.62],calf:[.02,-.95,-.30],foot:.12}
function towards(n,parentQ,dir,w){qR.setFromUnitVectors(down,vR.set(...dir).normalize());qS.copy(parentQ).invert().multiply(qR);rig.b[n].quaternion.slerp(qS,w);return new T.Quaternion().copy(parentQ).multiply(rig.b[n].quaternion)}
function poseRider(w){let h=horse,b=rig.b,run=soft(2.6,5.2,h.v),still=1-soft(.3,1.6,h.v)
let q=h.ph*2*pi,bob=run*sin(q*1+1.2),lean=.05+.2*run+.05*bob,id=qa.identity().clone(),set=(n,x,y,z)=>b[n].quaternion.slerp(qR.setFromEuler(E.set(x,y,z,'YXZ')),w)
b.pelvis.position.lerp(b.pelvis.home,w);set('pelvis',.04+.05*run,0,0);let pel=b.pelvis.quaternion.clone()
let breathe=sin(t*1.7)*.012*still;for(let n of ['spine_01','spine_02','spine_03'])set(n,lean/3+breathe,-h.bank*.2,-h.bank*.35)
set('neck_01',-lean*.45,h.turn*.05,0);set('Head',-lean*.45,h.turn*.07,0)
for(let [s,k] of [['l',1],['r',-1]]){let g=SIT.thigh,c=SIT.calf,a=towards('thigh_'+s,pel,[g[0]*k,g[1]-.12*run,g[2]-.03*bob],w),e=towards('calf_'+s,a,[c[0]*k,c[1],c[2]-.12*run+.05*bob],w)
qS.copy(e).invert().multiply(qR.setFromEuler(E.set(-SIT.foot,.25*k,0,'YXZ')));b['foot_'+s].quaternion.slerp(qS,w);b['ball_'+s].quaternion.slerp(id,w);b['clavicle_'+s].quaternion.slerp(id,w)}
let spine=pel.clone();for(let n of ['spine_01','spine_02','spine_03'])spine.multiply(b[n].quaternion)
// sol el dizginde, sağ el silahı uyluğun yanında dik taşır
let ul=towards('upperarm_l',spine,[.32,-.93,.12+.12*bob],w),ll=towards('lowerarm_l',ul,[-.5,-.12,.86],w);b.hand_l.quaternion.slerp(id,w)
let ur=towards('upperarm_r',spine,[-.34,-.93,.02-.06*bob],w);towards('lowerarm_r',ur,[-.1,-.42-.05*bob,.9],w);b.hand_r.quaternion.slerp(qR.setFromEuler(E.set(-.25,0,0)),w)}
function seat(w){let h=horse,o=h.rig.b.Torso,s=HORSE.seat,k0=h.back;h.box.updateMatrixWorld(true);vS.set(s[0],s[1]-k0[1],s[2]-k0[2]);o.localToWorld(vS);hero.worldToLocal(vS);let k=rig.root.scale.y*body.scale.y,ry=h.box.rotation.y
body.rotation.set(0,ry*w,h.bank*w);body.position.set(vS.x*w,(vS.y-HORSE.sit*k)*w+body.position.y*(1-w),vS.z*w)}
function reins(){let h=horse,b=h.rig.b;hero.updateMatrixWorld(true);rig.b.hand_l.localToWorld(vR.set(0,-.09,.02));h.box.worldToLocal(vR)
h.reins.forEach((o,i)=>{b.Head.localToWorld(vS.set((i?1:-1)*HORSE.bit[0],HORSE.bit[1],HORSE.bit[2]));h.box.worldToLocal(vS);o.position.copy(vR).add(vS).multiplyScalar(.5);let d=vS.sub(vR).length();o.scale.set(1,d,1);o.quaternion.setFromUnitVectors(down,vS.normalize());o.visible=h.on&&h.k>.9})}
let up=0,poseSeen=0
{let pose0=poseHero;poseHero=m=>{if(!rig||D.role||horse.hide||!horse.rig){pose0(m);return}
let d=Math.min(.1,Math.max(0,t-poseSeen));poseSeen=t;if(!horse.k&&!horse.on){if(up){up=0;for(let o of discs)o.scale.y=o.base0;body.position.x=body.position.z=0;body.rotation.z=0}pose0(m);return}
pose0(horse.on?false:m);poseHorse(d);up=horse.on?soft(.1,1,horse.k):up*Math.exp(-d*16);let w=up;if(w>.003){seat(w);poseRider(w)}else{body.position.x=body.position.z=0;body.rotation.z=0}reins()}}
{let pic0=gearPicture;gearPicture=()=>{let a=[body.position.clone(),body.rotation.clone(),horse.box?.visible];horse.hide=true;if(horse.box)horse.box.visible=false;if(horse.k){body.position.set(0,0,0);body.rotation.set(0,0,0)}
try{pic0()}finally{horse.hide=false;if(horse.k){body.position.copy(a[0]);body.rotation.copy(a[1])}if(horse.box)horse.box.visible=a[2]}}}
// --- oyunla bağ: vuruş ve darbe indirir
{let update0=update,attack0=attack,ulti0=ultimate,damage0=damage,pose0=cameraPose,wide=0,seen=0
update=d=>{let x=P.x,z=P.z;update0(d);rideTick(d,Math.hypot(P.x-x,P.z-z)>.01)}
attack=i=>{if(horse.on&&i!=3&&cd[i]<=0&&(panel.hidden||afk)&&(!i||open_(i))){horse.fought=t;dismount()}attack0(i)}
ultimate=()=>{let was=storm;ulti0();if(storm>was){horse.fought=t;dismount()}}
damage=n=>{let h=D.h;damage0(n);if(D.h<h){horse.fought=t;dismount()}}
// atta kamera biraz geri çekilir
cameraPose=()=>{let d=Math.min(.1,Math.max(0,t-seen));seen=t;wide+=((horse.on?.13+.12*horse.ramp:0)-wide)*(1-Math.exp(-d*2.6));let z=zoom;zoom*=1+wide;try{pose0()}finally{zoom=z}}}
// --- düğme ve H tuşu
const btn_=document.createElement('button');btn_.id='atBtn';btn_.title='Atı çağır ya da gönder (H)';$('packBtn').after(btn_)
function mark_(){btn_.hidden=!horseOpen();btn_.textContent=D.at===false?'🐴 Yayan':'🐴 At';btn_.classList.toggle('on',D.at!==false)}
{let hud0=hud;hud=()=>{hud0();if(btn_.hidden==horseOpen())mark_()}}
btn_.onclick=()=>{if(!panel.hidden||!horseOpen())return;started=true;if(D.at===false){D.at=true;if(blocked())toast('At burada çıkamaz');else if(t-Math.max(horse.fought,combatTime)<=HORSE.calm||en.some(e=>dist(e)<HORSE.clear))toast('Dövüşten uzaklaşınca atın gelir');else if(horse.rig)mount()}else{D.at=false;dismount();toast('At gönderildi · Yayan gidiyorsun')}save();mark_()}
addEventListener('keydown',e=>{if(e.code=='KeyH'&&!e.repeat&&panel.hidden&&$('mine').hidden)btn_.click()});mark_()}
