// Büyünün isabeti: patlama, seken alevler, düşmanın tepkisi, yanma, ölümde küle dağılma ve sesler. Bütün değerler buyuayar.js'tedir.
var spellSay=()=>{},spellHush=()=>{}
;(()=>{
// --- sesler: büyücü ilk kez seçilince iner. Ayarlar'daki "Vuruş sesleri" ve AFK kısılması ortak yoldan geçer
// ElevenLabs ile üretilen ham seslerden katman katman karıştırıldı. ates.bin büyücüyle, buyuler.bin (buz, yıldırım, mezar) deneme büyüsü açılınca iner
// c1..c4: asada toplanmanın dört seçeneği (nefes, uğultu, tını, parlama), GM menüsünden denenir. cast: çıkış, fly: uçuş, boom: patlama, burn: yanma, ash: küle dönüş, fall/hit/ground: Meteor
// sonu C olanlar öteki elementlerin şarjı. pit, .3 sn koşan yarıkla başlar; fill .42 sn'de kapanır; climb .45 sn kıpırdanmayla başlar
const BANKS={ates:{cast:[16299,16299,16299],fly:[14627,14627,14627],boom:[28838,28838,28838],burn:[28420,28420,28420],ash:[29674,29674,29674],fall:[14627,14627],hit:[55587,55587],ground:[47646,47646],c1:[9194,9194,9194],c2:[9194,9194,9194],c3:[9194,9194,9194],c4:[9194,9194,9194]},
buyuler:{iceC:[9194,9194],iceGo:[12119,12119,12119],iceHit:[21732,21732,21732],iceBreak:[29674,29674],nova:[31346,31346],boltC:[9194,9194],boltLead:[6686,6686],bolt:[48900,48900],boltTail:[28420,28420],earthC:[9194,9194],pit:[36361,36361],fill:[20061,20061],stone:[18807,18807],climb:[31346,31346]}},now={},asked={};let gather=2
for(let n of ['boom','cast','hit','iceGo','iceHit','iceBreak','nova','bolt','stone'])PUNCH.add('b_'+n)
async function bank(f){if(!sound||asked[f]>Date.now())return;asked[f]=1/0;try{let r=await fetch(f+'.bin?v=1');if(!r.ok)throw Error(r.status);let all=await r.arrayBuffer(),at=0,B=BANKS[f];for(let n in B){let l=[];B[n].forEach((size,i)=>{let part=all.slice(at,at+=size);new Promise((ok,no)=>sound.decodeAudioData(part,ok,no)).then(b=>{l[i]=b;if(!PUNCH.has('b_'+n))b.lead=0;SOUNDS['b_'+n]=l}).catch(()=>{})})}}catch(e){asked[f]=Date.now()+15000;console.warn('büyü sesi',e)}}
globalThis.spellBank=()=>{bank('ates');bank('buyuler')}
globalThis.spellGather=k=>{if(k)gather=k;return gather}
spellSay=(n,speed=1,loud=1)=>{bank(n in BANKS.buyuler?'buyuler':'ates');let k=n=='charge'?'c'+gather:n;globalThis.spellLog?.push([n,t,speed,loud]);now[n]=play('b_'+k,.03,SPELL.snd[n]*loud,speed)}
spellHush=(n,fade=.06)=>{let v=now[n];now[n]=null;globalThis.spellLog?.push(['-'+n,t]);if(v&&sound)try{let a=sound.currentTime;v.g.gain.cancelScheduledValues(a);v.g.gain.setTargetAtTime(0,a,fade/3);v.s.stop(a+fade*2)}catch{}}
if(!spellFx||!fxKit)return
const F=fxKit,B=SPELL.burst,rr=F.rr,mul=(a,k)=>a.map(x=>x*k),spin=()=>rand()*6.283
// --- patlama. p: gövdenin büyücüye bakan yüzü, dir: topun yönü
function burstAt(p,dir,e,c){let l=spellLook(),dim=F.calm()?HIT.calm.line:1,sx=dir.z,sz=-dir.x,big=c?1.35:1,W=SPELL.view,far=spellView(p),mix=(a,b)=>a+(b-a)*far,flash=mix(B.flash,W.flash[c]),pale=mix(1,W.white),wide=Math.max(.36,(e.size?.side||.36))
let few=n=>LITE?Math.ceil(n*.6):n
spellFx.pops.push({p:p.clone(),born:t,life:flash,r:B.r[c]*mix(1,.85),a:dim*pale*(c?mix(1,.75):1),hot:mix(1,.8),line:-W.halo*far,seed:rand()})
F.flat(F.RAYS,p,mul(l.core,.6*dim*pale),{face:1,from:.55*big*mix(1,.6),to:1.05*big*mix(1,.6),life:flash,ax:[1,0,spin()],ay:[0,1,0],full:true})
F.flat(F.RINGW,p,mul(l.mid,1.1*dim*mix(1,.3)),{face:0,from:B.ring[c]*.2,to:B.ring[c]*mix(1,.72),life:mix(.2,.14),ax:[sx,0,sz],ay:[0,1,0],full:true})
F.lightUp(p.clone().addScaledVector(dir,-1.3*far),l.hex,B.light[c]*mix(1,W.lamp),.24,null,Math.max(.8,p.y));F.glowFx(p,mul(l.edge,.5*dim*mix(1,.6)),1.5*big,.4)
// alev dilleri: değdiği yüzeyden dışa açılır, birazı geriye yatar
let n=few(B.tongue[c]),a0=spin();for(let i=0;i<n;i++){let a=a0+i/n*6.283+rr(-.25,.25),s=cos(a),u=sin(a),f=rr(3.4,6)*big,v=new V(sx*s*f-dir.x*rr(1.2,3),u*f*.85+.8,sz*s*f-dir.z*rr(1.2,3)),q=v.clone().normalize();spellFx.wisps.push({p:p.clone().addScaledVector(q,mix(.12,.42*big)),v,dir:q,born:t,life:rr(.26,.44)*(c?1.15:1),r:rr(.075,.125)*big,long:rr(.38,.62)*big,seed:rand(),hot:mix(1,W.tongue),line:-W.halo*far})}
// seken alevler: büyücüye doğru ve yanlara sıçrar, yerde bir iki kez hoplar
for(let i=few(B.gobs[c]);i--;){let g=B.gob,s=rr(-2.7,2.7),b=rr(.9,3.4)*big;spellFx.gobs.push({p:p.clone().add(new V(-dir.x*.1,rr(-.15,.25),-dir.z*.1)),v:new V(-dir.x*b+sx*s,rr(1.4,4.2)*(c?1.15:1),-dir.z*b+sz*s),born:t,life:rr(...g.life),r:rr(...g.r)*big,seed:rand()*9,soft:far*.16,hot:mix(.95,W.gob),line:-W.halo*far})}
// kıvılcımın çoğu geriye, bir kısmı düşmanın içinden arkaya
let back=dir.clone().negate(),rear=p.clone().addScaledVector(dir,wide*2+.1)
F.spray(p,B.back[c]*mix(1,.6),far>.5?l.mid:l.core,{dir:back,wide:.95,fast:c?12:9.5,up:3.6,life:.3,size:.036,g:11,drag:2.6});F.spray(p,B.back[c]*.5,l.mid,{dir:back,wide:1.3,fast:4.5,up:4,life:.62,size:.034,g:12,drag:1})
if(far<.5){F.spray(rear,B.thru[c],l.core,{dir,wide:.3,fast:c?15:12,up:1.6,life:.26,size:.034,g:8,drag:2.4});F.spray(rear,B.thru[c]*.5,l.edge,{dir,wide:.6,fast:4,up:2,kind:1,life:.5,size:.06,g:4,drag:2})}
// oyun kamerasında: tek çizgi değil, eşit aralıklı yönlere açılan yelpaze
else for(let i=0,n=W.fan[c];i<n;i++){let a=((i+.5)/n*2-1)*W.fanWide+rr(-.08,.08),v=rr(4.2,6.6)*(c?1.15:1);F.dotFx(rear.clone().add(new V(sx*a*.22,rr(-.12,.22),sz*a*.22)),[(dir.x*cos(a)+sx*sin(a))*v,rr(1.2,4.2),(dir.z*cos(a)+sz*sin(a))*v],i%2?l.mid:l.edge,{kind:0,life:rr(.34,.52),size:rr(.034,.05),g:10,drag:1.6})}
F.spray(p,c?4:2,[.13,.1,.085],{fast:1,up:1.7,kind:2,life:.6,size:c?.62:.42,g:-.6,drag:2})}
// --- yanma: gövdenin dışını saran ince ateş kabuğu. Kabuk düşmanın kendi ağını ve kemiklerini paylaşır, yalnız kenarı görünür
const burns=[]
function shellMat(){let m=new T.MeshBasicMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,fog:false}),u=m.userData.u={k:{value:1},w:{value:.03},now:{value:0},tN:{value:noiseTex},core:{value:new V},mid:{value:new V},edge:{value:new V},dark:{value:new V},rag:{value:1},dim:{value:1}}
m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='uniform float w,now;varying vec3 bp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbp=position;transformed+=normalize(normal)*w;')
s.fragmentShader='uniform float k;varying vec3 bp;'+spellFx.heat+NOISE+s.fragmentShader.replace('#include <opaque_fragment>',`float n=ns(vec2(bp.x*2.3+bp.z*1.9,bp.y*2.1-now*1.5))*.6+ns(vec2(bp.x*5.+bp.z*4.,bp.y*5.-now*3.4))*.4;float a=smoothstep(.0,.22,n-.62+k*.75);if(a<.01)discard;gl_FragColor=vec4(heat(clamp(.28+n*.55*k+.12*k,0.,1.))*a*dim*1.15,a*.7);`)};m.customProgramCacheKey=()=>'buyukabuk';return m}
function ignite(e){let b=burns.find(b=>b.e==e);if(b){b.end=t+SPELL.burn.time;return}
let m=shellMat(),l=spellLook(),list=[];for(let k of ['core','mid','edge','dark'])m.userData.u[k].value.set(...l[k]);let all=[];e.traverse(o=>{if(o.isMesh&&o.visible&&!o.isSprite&&(o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial)&&!o.material.transparent&&o.geometry.attributes.normal)all.push(o)})
for(let o of all.slice(0,LITE?3:8)){let q;if(o.isSkinnedMesh){q=new T.SkinnedMesh(o.geometry,m);q.bind(o.skeleton,o.bindMatrix)}else q=new T.Mesh(o.geometry,m);q.position.copy(o.position);q.quaternion.copy(o.quaternion);q.scale.copy(o.scale);q.frustumCulled=false;q.renderOrder=1;q.castShadow=false;o.parent.add(q);let s=o.getWorldScale(new V);q.userData.w=1/Math.max(.01,(s.x+s.y+s.z)/3);list.push(q)}
burns.push({e,m,at:t,list,end:t+SPELL.burn.time,next:t+.1,h:e.b?2.3:1.7*Math.max(.5,e.scale.y)})}
function douse(b){for(let q of b.list)q.removeFromParent();b.m.dispose();burns.splice(burns.indexOf(b),1)}
function burnTick(){for(let b of burns.slice()){let k=(b.end-t)/SPELL.burn.time,e=b.e;if(k<=0||!en.includes(e)){douse(b);continue}
let u=b.m.userData.u;u.k.value=Math.sqrt(k);u.now.value=t%600;u.dim.value=(F.calm()?HIT.calm.line+.2:1)*(1-.5*spellView(e.position)*Math.max(0,1-(t-b.at)/.25));let far=Math.min(2.2,Math.max(1,C.position.distanceTo(e.position)/5.5));for(let q of b.list){u.w.value=SPELL.burn.wide*(.45+.55*k)*q.userData.w*far}
if(t>b.next){b.next=t+SPELL.burn.flame*(LITE?1.8:1)/(.25+.75*k);let a=spin(),r=.4*e.scale.x*(e.b?1.5:1),x=e.position.x+(e.foot?.x||0),z=e.position.z+(e.foot?.z||0),p=new V(x+cos(a)*r,b.h*rr(.15,.95),z+sin(a)*r);spellFx.wisps.push({p,v:new V(rr(-.2,.2),rr(.7,1.5),rr(-.2,.2)),dir:new V(rr(-.15,.15),-1,rr(-.15,.15)).normalize(),born:t,life:rr(.26,.44),r:rr(.045,.08)*(.5+.5*k),long:rr(.2,.38)*(.5+.5*k),seed:rand(),hot:.8})
if(rand()<.5)F.dotFx(p,[rr(-.4,.4),rr(.8,1.8),rr(-.4,.4)],spellLook().mid,{kind:1,life:rr(.4,.7),size:rr(.025,.045),g:-1,drag:1.5})}}}
// --- ölüm: gövde kararıp kora döner, alttan üste delinerek küle dağılır
const ashes=[]
function ashMat(m,u){let c=m.clone();c.userData={};let make=m.onBeforeCompile,key=m.customProgramCacheKey();c.onBeforeCompile=(s,r)=>{make?.call(m,s,r);Object.assign(s.uniforms,u);if(!/tN;/.test(s.fragmentShader))s.fragmentShader=NOISE+'\n'+s.fragmentShader
s.vertexShader='varying vec3 ap;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nap=position;')
s.fragmentShader='uniform float ash,ashS;uniform vec3 ashMid,ashEdge;varying vec3 ap;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
vec3 aq=ap*ashS;float an=ns(aq.xy*5.+aq.z*4.)*.5+ns(aq.zy*11.+aq.x*9.)*.5,al=smoothstep(.22,.78,an)*.72+clamp(aq.y*.5,0.,1.)*.28,ac=(ash-.24)*1.42-.08;if(al<ac)discard;float ae=1.-smoothstep(0.,.11,al-ac);diffuseColor.rgb*=mix(1.,.03,smoothstep(0.,.22,ash));`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
float ag=smoothstep(.0,.16,ash),av=1.-smoothstep(0.,.13,abs(ns(aq.xy*4.3+aq.zx*3.7)-.5));totalEmissiveRadiance=totalEmissiveRadiance*(1.-ag)+ashEdge*ag*(.1+av*1.1)+ashMid*ae*ag*.95;`)}
c.customProgramCacheKey=()=>key+'kul';return c}
function toAsh(e,dir,c){let f=ashes.fallen;ashes.fallen=null;let o=f?f.box:e,l=spellLook(),h=(e.b?2.3:1.8)*(f?1:1)*Math.max(.5,e.scale.y),u={ash:{value:0},ashS:{value:1},ashMid:{value:new V(...l.mid)},ashEdge:{value:new V(...l.edge)},tN:{value:noiseTex}},mats=[]
if(f){f.wait=99;if(e.kick){f.q=e.kick;f.stag=F.stagOf(e);f.yaw0=e.rotation.y;f.stag.on=true}}else{e.kick=null;if(e.bar)e.bar.visible=false;S.add(e);e.visible=true}
let top=0;o.traverse(m=>{if(!m.isMesh||!m.visible||!(m.material.isMeshStandardMaterial||m.material.isMeshLambertMaterial))return;let g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();top=Math.max(top,g.boundingBox.max.y-g.boundingBox.min.y);let was=m.material;m.material=ashMat(was,u);mats.push([m,was])})
u.ashS.value=1.8/Math.max(.1,top);let p=new V(o.position.x,0,o.position.z),A=SPELL.ash,s=e.b?1.8:1
ashes.push({o,f,u,mats,from:t+F.holdFor(B.stop[c]),p,h,dir:dir.clone(),next:0,moved:0,s})
let dim=F.calm()?HIT.calm.line:1;F.ringFx(p,mul(l.edge,.8*dim),A.ring*s*1.08,.5);F.glowFx(p,mul(l.edge,.7*dim),1.7*s,.7)
let n=LITE?Math.ceil(A.flames*.6):A.flames,a0=spin();for(let i=0;i<n;i++){let a=a0+i/n*6.283,x=cos(a),z=sin(a);// halka: merkezden dışa koşan, diplerinden yere basan dik alevler
for(let j=0;j<3;j++){let f=(j+rand()*.6)/3,q=A.ring*s*(.3+.7*Math.sqrt(f));spellFx.wisps.push({p:new V(p.x+x*q,.07,p.z+z*q),v:new V(x*1.5*(1-f),.35,z*1.5*(1-f)),dir:new V(-x*.1,-1,-z*.1).normalize(),born:t+f*.34,life:rr(.26,.4),r:rr(.06,.1),long:rr(.26,.46)*(1-.25*f),seed:rand(),hot:1})}}
if(e.b){F.bossDeath(p.clone().setY(.7));F.slow(.45)}}
function ashTick(d){for(let a of ashes.slice()){let k=(t-a.from)/SPELL.ash.time;if(k>=1){if(a.f){a.f.wait=0;a.f.age=9}a.o.visible=false;if(!a.f)a.o.removeFromParent();for(let [m,was] of a.mats){m.material.dispose();m.material=was}ashes.splice(ashes.indexOf(a),1);continue}
if(k<0)continue;a.u.ash.value=k;let go=.35*ease(clamp01(k*2)),dx=go-a.moved;a.moved=go;a.o.position.x+=a.dir.x*dx;a.o.position.z+=a.dir.z*dx
if((a.next-=d)<0){a.next=LITE?.026:.01;let g=spin(),r=.34*a.s*Math.sqrt(rand()),p=new V(a.o.position.x+cos(g)*r,a.h*clamp01(k*.9+rr(-.25,.2))+.1,a.o.position.z+sin(g)*r),hot=rand();F.dotFx(p,[a.dir.x*rr(.2,1.4)+rr(-.5,.5),rr(.7,2.2),a.dir.z*rr(.2,1.4)+rr(-.5,.5)],hot<.55?spellLook().mid:spellLook().edge,{kind:hot<.7?0:1,life:rr(.4,.9),size:rr(.022,.045),g:-.8,drag:1.6})
F.dotFx(p,[a.dir.x*rr(.2,1.2)+rr(-.7,.7),rr(.3,1.6),a.dir.z*rr(.2,1.2)+rr(-.7,.7)],[.1,.085,.08],{kind:3,life:rr(.7,1.2),size:rr(.012,.03),g:1.6,drag:2.2});if(rand()<.22)F.dotFx(p,[a.dir.x*.6,rr(.5,1.1),a.dir.z*.6],[.09,.075,.07],{kind:2,life:rr(.6,.9),size:rr(.3,.5),g:-.5,drag:1.5})}}}
// numberBig tam 1 iken boyu css belirler; ayar dosyasındaki boy geçsin diye 1.0001 verilir
// Yanma ve kül malzemeleri ilk şarjda hazırlanır, yoksa ilk isabette ekran takılır. Örnekler saklanır: atılırsa derlenmiş hâli de gider
const warm=new Map;let warmed=new WeakSet
function warmUp(e){if(!e||warmed.has(e)||!R.compile)return;warmed.add(e);let box=new T.Group,u={ash:{value:0},ashS:{value:1},ashMid:{value:new V},ashEdge:{value:new V},tN:{value:noiseTex}};e.traverse(o=>{if(!o.isMesh||!o.visible||!(o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial))return;let m=o.material,k=[m.type,m.customProgramCacheKey(),!!m.map,!!m.normalMap,!!m.emissiveMap,!!m.roughnessMap,!!m.vertexColors,m.side,m.transparent,!!o.isSkinnedMesh,o.receiveShadow]+'';if(warm.has(k))return;let l=[shellMat(),ashMat(m,u)];warm.set(k,l);for(let q of l){let c;if(o.isSkinnedMesh){c=new T.SkinnedMesh(o.geometry,q);c.bind(o.skeleton,o.bindMatrix)}else c=new T.Mesh(o.geometry,q);c.receiveShadow=o.receiveShadow;box.add(c)}})
if(box.children.length)try{R.compile(box,C,S)}catch(e){console.warn('büyü ısınma',e)}}
{let say0=spellSay;spellSay=(n,...a)=>{if(n=='charge')warmUp(cast.e);return say0(n,...a)}}
// --- isabet anı: hasar, sayı, donma, tepki, kamera ve ses aynı karede
let mark=null,heldTill=0
// ölümün yazısı ve ganimet ışığı kül dağılırken karışmasın diye biraz sonra gelir. Ganimetin kendisi hemen düşer, yalnız görüntüsü bekler
const later=[],veiled=[]
function lateTick(){for(let q of later.slice())if(t>=q.at){later.splice(later.indexOf(q),1);let was=KIND.xp;KIND.xp=[0,-26];try{popNumber(q.p,q.s,q.c,'xp')}finally{KIND.xp=was}}
for(let q of veiled.slice())if(t>=q.at||!loot.includes(q.o)){veiled.splice(veiled.indexOf(q),1);q.o.visible=true}}
{let pop0=popNumber;popNumber=(p,s,c,kind)=>{if(mark&&kind=='xp'){later.push({at:t+SPELL.late,p:p.clone(),s,c});return}if(!mark||typeof s!='number')return pop0(p,s,c,kind);let crit=kind=='crit',N=SPELL.num,was=[POP.me,POP.crit];mark.crit=crit;mark.n++;POP.me=N.me;POP.crit=N.crit;let big0=numberBig;numberBig=1.0001;try{pop0(p,s,crit?N.hot:N.ink,crit?'crit':'me')}finally{numberBig=big0;[POP.me,POP.crit]=was}}}
let hit0=spellHit;spellHit=b=>{let e=b.e,was=e.hp,falls=fallen.length,drops=loot.length,dir=b.dir.clone().setY(0);if(dir.lengthSq()<.01)dir.set(0,0,1);dir.normalize();let p=new V(e.position.x+(e.foot?.x||0),b.at.y,e.position.z+(e.foot?.z||0)).addScaledVector(dir,-(e.b?.6:.38)*Math.max(1,e.scale.y*.85))
mark={crit:false,n:0};let f0=numberFor;numberFor=e;try{hit0(b)}finally{numberFor=f0}let c=mark.crit?1:0;let took=was-e.hp>0||mark.n>0;mark=null;spellHush('fly',.04);if(!took)return
let dead=e.hp<=0||!en.includes(e),hold=F.holdFor(B.stop[c]),q=B.foe;burstAt(p,dir,e,c);F.kick(e,dir,.85,hold);Object.assign(e.kick,{lv:1,time:q.time[c],push:q.push[c]*(e.b?0:1),deg:q.deg[c]*(e.b?.3:1),x:dir.x,z:dir.z,side:0});if(spellView(p)>.5)e.kick.shown=e.kick.pale=true;F.stop(B.stop[c]);heldTill=t+hold
spellSay('boom',c?.86:1,c?1.1:1);if(c){play('thump',.05,SPELL.snd.crit);let m=B.cam;F.quakeCam(m.push,dir,m.life,m.zoom);F.buzz(20)}
if(dead){for(let o of loot.slice(drops)){o.visible=false;veiled.push({o,at:t+SPELL.late})}ashes.fallen=fallen.length>falls?fallen.at(-1):null;let b=burns.find(b=>b.e==e);if(b)douse(b);toAsh(e,dir,c);spellSay('ash')}else{ignite(e);spellSay('burn')}}
fxMore.push(d=>{if(isMage())bank('ates');burnTick();ashTick(d);lateTick();if(burnTest&&dummies){for(let e of en)if(!burns.some(b=>b.e==e&&b.end-t>.75))ignite(e)}else burnTest=false})
// GM denemesi: beş düşman durmadan yanar, alttaki satır FPS'i gösterir
let burnTest=false;globalThis.spellBurnTest=()=>{dummySet('savasci',5);burnTest=true}
let go0=go;go=(...a)=>{for(let b of burns.slice())douse(b);for(let a of ashes){if(a.f){a.f.wait=0;a.f.age=9}else a.o.removeFromParent()}ashes.length=later.length=veiled.length=0;return go0(...a)}
})()
