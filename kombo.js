// Dövüş animasyonu: kılıç vuruşları hazır klipten değil, burada anlatılan duruşlardan her karede hesaplanır.
// Ayaklar yere basılı kalır (bacaklar ayağa göre bükülür); güç kalçadan omuza, omuzdan kola geçer. Birimler iskeletin kendi ölçüsüdür, açılar derece.
// SWING_T: bir vuruşun haste 1 iken süresi. %25 hazırlık, %15 hızlanma, %5 değme, %30 devam, %25 toparlanma
const SWING_T=.44,REST_T=.32,LIGHT_PH=[.25,.4,.45,.75],HEAVY_PH=[.15,.4,.45,.75]
let PH=LIGHT_PH
// body: kalça x y z, kalça dönüş/eğim/yatış, bel dönüş/eğim/yatış, kalkan eli x y z (göğse göre), sol/sağ topuk, sağ ayak yönü
const GUARD_POSE=[.03,-.15,-.09, -14,4,0, -14,6,0, .2,-.13,.31, 0,14,-42, -14,6,0, -14,6,0]
// tilt: kesiş düzleminin eğimi (0 yatay, 90 dikey); blade/arm: o düzlemde kılıcın ve kolun açısı (0 tam karşı); O: kolun merkezi; dört değer: hazırlık, değme, devam, bitiş
// 0 hızlı çapraz açılış; 1 alçaktan yükselen ters kesiş, gövde doğrulur; 5 kalçadan geniş biçme, arka ayak döner; 2 geriye çekilip çapraz inen infaz
const STROKES={
0:{tilt:50,R:.45,O:[-.05,0,.03],blade:[-138,16,94,108],arm:[-108,12,62,74],body:[
[-.07,-.17,-.17, -34,3,-3, -36,-8,-7, .18,.02,.4, 0,0,-46],
[.05,-.23,.15, 14,7,3, 14,14,6, .38,-.15,.1, 0,22,-28],
[.09,-.26,.2, 34,9,4, 36,22,9, .46,-.15,.06, 0,40,-12],
[.07,-.23,.16, 32,8,3, 33,18,7, .36,-.17,.13, 0,34,-14]]},
1:{tilt:30,R:.46,O:[.02,-.22,.03],blade:[136,6,-92,-108],arm:[98,12,-74,-86],body:[
[.1,-.3,.09, 40,11,5, 46,22,10, .36,-.2,.08, 0,38,-12],
[.03,-.2,.14, -6,3,0, -10,4,0, .27,-.1,.26, 0,22,-26],
[.02,-.11,.12, -34,-2,-4, -42,-12,-9, .2,-.02,.38, 14,6,-44],
[.02,-.13,.12, -32,0,-3, -38,-6,-6, .19,-.06,.36, 7,6,-44]]},
5:{tilt:5,R:.49,O:[-.02,-.28,.02],blade:[-164,-6,122,140],arm:[-116,-10,80,92],body:[
[-.15,-.26,-.12, -58,6,-4, -54,4,-7, .17,-.03,.42, 0,0,-58],
[.03,-.33,.05, 14,9,0, 14,13,0, .42,-.12,.06, 0,28,-22],
[.13,-.31,.09, 54,8,5, 54,12,7, .52,-.12,.02, 0,50,8],
[.09,-.26,.11, 50,7,4, 49,10,6, .4,-.15,.08, 0,44,4]]},
2:{tilt:74,R:.49,O:[-.04,.02,.02],blade:[-156,24,46,43],arm:[-112,20,46,43],lift:.13,body:[
[-.08,-.08,-.24, -28,-7,-3, -24,-22,-6, .22,.08,.38, 22,10,-44],
[.03,-.31,.18, 10,13,1, 8,30,2, .42,-.08,.13, 0,38,-16],
[.05,-.43,.23, 20,17,2, 18,42,5, .44,-.03,.24, 0,54,-4],
[.03,-.35,.17, 17,15,2, 15,36,4, .37,-.06,.28, 0,49,-8]]}}
// Kılıç Dalgası: ağırlık arka ayakta, kılıç sağ omzun üstünden geride; arka bacakla öne atılıp yere indirir, öne eğik kalır
STROKES[4]={tilt:80,R:.5,O:[-.03,.04,.02],blade:[-166,34,50,47],arm:[-126,24,46,43],steps:[[.29,.2,-.3,-.38],[.21,.5,-.3,-.38],[.21,.49,-.26,-.27]],lift:.13,coil:.07,body:[
[-.1,-.25,-.22, -46,-3,-4, -40,-15,-8, .19,.03,.4, 10,0,-52],
[.04,-.34,.2, 14,12,2, 10,30,2, .42,-.08,.14, 0,40,-14],
[.05,-.48,.25, 20,17,2, 15,42,4, .43,-.02,.26, 0,56,-6],
[.04,-.42,.2, 18,16,2, 13,38,4, .38,-.04,.29, 0,53,-8]]}
// Deprem: çökerek sıçrar, havada yay gibi gerilir, inişte bütün gövde kılıcın ardından yere kapanır
STROKES.leap={tilt:87,R:.5,O:[-.02,.05,.02],blade:[-164,38,52,49],arm:[-116,26,48,45],feet:[.27,.36,-.27,-.26],lift:.1,coil:.05,body:[
[-.03,-.02,-.06, -20,-9,-2, -18,-24,-4, .34,.14,.3, 20,30,-34],
[.02,-.38,.12, 8,14,0, 6,30,0, .4,-.06,.18, 0,36,-22],
[.03,-.52,.16, 12,19,0, 10,42,2, .43,-.02,.26, 0,56,-14],
[.03,-.48,.15, 11,18,0, 9,38,2, .4,-.03,.28, 0,52,-16]]}
// kombonun her vuruşu, sonrakinin hazırlığına doğru üçte bir yol almış biter
for(let [i,j] of [[0,1],[1,5],[5,2]])STROKES[i].body[3]=STROKES[i].body[3].map((x,k)=>x+(STROKES[j].body[0][k]-x)*.33)
// --- silah profili: yalnız görüntüyü etkiler, hasar ve süreler aynıdır.
// visualMass çöküş ve ağırlık, inertia silahın geç hızlanıp geç durması, swingRadius kolun açılması, anticipationStrength hazırlık,
// followThroughStrength değdikten sonraki taşma, recoveryWeight silahı durduran karşı kuvvet, torsoContribution kalça ve bel payı, wristLag bileğin gecikmesi
// grip: sağ elin saptaki yeri (vuruşta, taşırken; ortadan ölçü, silah boyuna oran) · gap: iki elin arası (iskelet ölçüsü) hazırlıkta, savururken, değerken, devamda, dururken
// stance: savaş duruşu; ayaklar, gövde ve silahın yönü · trail: izin sapa doğru payı. Yeni bir iki elli silah yalnız buraya bir satır ekler
const HAND1={dual:false,grip:[-.2,.03],trail:.8}
const HAND2={dual:true,grip:[-.2,.03],gap:[.46,.41,.36,.42,.44],trail:.2,stance:{feet:[.3,0,.2,-.29,0,-.34],body:[.0,-.22,-.03, -22,8,0, -10,13,0, .2,-.2,.3, 0,11,-44, -10,10,0, -8,9,0],hand:[-.12,-.21,.3],dir:[-.5,.8,.36],edge:[.55,0,.83],grip:.35}}
const WEAPONS={
OneHandSword:{...HAND1,visualMass:1,inertia:.1,swingRadius:1,anticipationStrength:1,followThroughStrength:1,recoveryWeight:.25,torsoContribution:1,wristLag:.1},
TwoHandScythe:{...HAND2,visualMass:2.35,inertia:1,swingRadius:1.06,anticipationStrength:1.26,followThroughStrength:1.26,recoveryWeight:1.15,torsoContribution:1.18,wristLag:.8}}
WEAPONS.TwoHandSword={...WEAPONS.TwoHandScythe,visualMass:2.35,inertia:.9,wristLag:.65,gap:[.3,.28,.26,.27,.3],trail:.45};WEAPONS.TwoHandAxe={...WEAPONS.TwoHandScythe,visualMass:2.6,inertia:1.1};WEAPONS.TwoHandHammer={...WEAPONS.TwoHandScythe,visualMass:3,inertia:1.25,recoveryWeight:1.4}
const weaponOf=()=>holdsScythe()?WEAPONS.TwoHandSword:WEAPONS.OneHandSword,YAWMAX=62
// vuruş tablosu profile göre bir kez hesaplanır; değme anının duruşu hep aynı kalır
// silahın modeli sonradan inebilir (tırpan) ya da karakterin boyu değişebilir: o zaman bütün çözümler yenilenir
function madeOf(w){let k=(rig?rig.root.scale.x:0)+(holdsScythe()?'t':'k');if(w.madeKey!==k){w.madeKey=k;w.made={}}return w.made}
function tuned(key,w){let c=madeOf(w);if(c[key])return c[key];let S=STROKES[key];if(w.dual&&S.dual)S={...S,...S.dual};let b=S.body,A=w.anticipationStrength,F=w.followThroughStrength,m=w.visualMass-1,yaw=x=>Math.max(-YAWMAX,Math.min(YAWMAX,x*w.torsoContribution))
let from=(p,q,k)=>q.map((x,i)=>i<9?p[i]+(x-p[i])*k:x),g=GUARD_POSE,B=[from(g,b[0],A),b[1].slice(),from(b[1],b[2],F)];B.push(b[3].map((x,i)=>i<9?x+(B[2][i]-b[2][i])*.6:x))
B.forEach((p,i)=>{if(i!=1)p[3]=yaw(p[3]),p[6]=yaw(p[6]);p[1]-=[.03,.02,.035,.03][i]*m});let far=(a,k)=>[a[1]+(a[0]-a[1])*(1+(A-1)*k),a[1],a[1]+(a[2]-a[1])*(1+(F-1)*k*1.4),a[3]+(a[2]-a[1])*(F-1)*k]
let made=c[key]={...S,R:S.R*w.swingRadius,body:B,blade:far(S.blade,.35),arm:far(S.arm,.3),way:Math.sign(S.blade[2]-S.blade[0])};solveAim(key,made);PH=S.ph||PHASES[key]||(HEAVY_KIND[key]||key=='leap'?HEAVY_PH:LIGHT_PH);return made}
// Adımlar: [sol x, sol z, sağ x, sağ z] · hazırlık, değme, toparlanma. Yer değiştirmeyen ayak basılı kalır, ötekinin çevresinde döner
STROKES[0].steps=[[.2,.14,-.19,-.31],[.2,.37,-.19,-.31],[.2,.37,-.2,-.28]] // ön ayak kısa adım, arka topuk kalkar
STROKES[1].steps=[[.2,.37,-.2,-.28],[.2,.37,-.31,-.08],[.2,.37,-.3,-.1]] // ön ayakta döner, arka ayak yandan öne gelir
STROKES[5].steps=[[.2,.37,-.36,-.3],[.33,.29,-.36,-.3],[.32,.3,-.33,-.28]] // arka ayak genişe açılır, ön ayak yana basar
STROKES[2].steps=[[.21,.19,-.27,-.33],[.2,.47,-.27,-.33],[.2,.47,-.23,-.17]] // ön ayak geri çekilip sertçe öne basar, sonra arka ayak yetişir
STROKES[6]=STROKES[0]
// iki elle tutulan tırpanda sağ el gövdenin önünden fazla uzaklaşmaz ki sol el sapa yetişsin; değme duruşu aynıdır. pull: hazırlıkta elin gövdeye çekilmesi
// Yalnız tırpan, referans kayda göre: 2. vuruş sol üstten sağ alta iner, geniş çöküşte biter. 3. vuruş çöküşten kalkar, sol ayak öne tekme gibi savrulurken tırpan
// önden sola süpürür, elde bir tur döner, ayak yere vururken sağ üstten sol alta iner. İki iniş göğüste X çizer.
// via: hazırlıkta elin ve sapın geçtiği ara yer · keys: hazırlığın ara duruşları (at: hazırlığın oranı; body, hand, dir, edge, foot: sol ayak) · ph: bölümler · hity: değme yüksekliği (m)
// free: değdikten sonra silah takılmaz, momentumunu sürdürüp doğal yavaşlar; kalça önce durulur, silah en son
STROKES[1].dual={tilt:-50,R:.46,O:[-.02,-.05,.1],hity:1,ph:[.24,.4,.45,.84],settle:1.12,free:1,flow:1.6,via:{hand:[.1,.05,.3],dir:[1,.25,-.3]},blade:[132,8,-112,-122],arm:[72,8,-10,-46],shift:[-.1,-.32,-.3,-.3],rise:[0,0,.08,.05],
steps:[[.23,.38,-.23,-.29],[.23,.38,-.4,-.06],[.23,.38,-.4,-.06]],body:[
[.11,-.15,.05, 36,1,4, 34,-6,7, .24,.05,.2, 0,26,-24],
[.03,-.26,.13, -14,11,1, -3,14,0, .3,-.1,.2, 0,12,-34],
[-.13,-.53,.04, -45,15,-5, -46,24,-8, .24,-.1,.2, 6,0,-38],
[-.15,-.54,.02, -44,18,-5, -45,29,-7, .24,-.1,.2, 10,0,-38]]}
STROKES[5].dual={tilt:52,R:.46,O:[-.04,.02,.03],hity:.95,shift:[0,-.32,-.12,-.06],rise:[0,0,.16,.12],ph:[.23,.4,.45,.64],settle:1,free:1,blade:[-140,14,106,72],arm:[-106,10,46,44],
// chain: hazırlıkta her halkanın önden gitme (+) ya da geride kalma (-) payı; dönüşü kalça başlatır, omuz izler, kol ve silah en son gelir
chain:[.06,.09,.05,.02,-.005,0,-.035,-.05],
// aralar eşit değildir: silah altta ağırlaşıp durulur, kalkarken yavaş toplanır, baş üstünde hızlanır, tepede yeniden ağırlaşıp inişe gerilir
keys:[
{at:.17,body:[-.19,-.55,.02, -47,17,-6, -46,25,-8, .24,-.1,.2, 14,0,-38],hand:[-.47,-.18,.36],dir:[-.93,.16,-.26],edge:[.2,-.3,.9],foot:[.23,.0,.38]},
{at:.4,body:[-.23,-.28,.03, -38,10,-3, -39,13,-3, .24,-.05,.2, 22,0,-38],hand:[-.4,.06,.32],dir:[-.45,.88,.1],edge:[.6,.2,.75],foot:[.24,.0,.37]},
{at:.65,body:[-.25,-.16,-.01, 18,2,-3, 22,4,-3, .24,.05,.2, -10,0,-38],hand:[-.07,.17,.48],dir:[.72,.2,.66],edge:[.66,0,-.74],foot:[.27,.27,.51]},
{at:.8,body:[-.24,-.13,.0, 14,2,-4, 20,2,-3, .24,.05,.2, -12,0,-38],hand:[-.15,.32,.45],dir:[-.12,.02,.98],edge:[-.95,.1,-.12],foot:[.25,.37,.5]},
{at:.89,body:[-.23,-.12,.0, -10,1,-3, -4,-2,-4, .22,.05,.28, -10,0,-38],hand:[-.28,.4,.24],dir:[-.93,.3,.2],edge:[-.3,.6,-.72],foot:[.24,.35,.49]},
{at:.96,body:[-.21,-.12,.0, -34,0,-3, -32,-6,-6, .2,.05,.34, -6,2,-38],hand:[-.32,.39,.0],dir:[-.56,.5,-.66],edge:[-.55,.8,.2],foot:[.23,.28,.47]}],
stomp:[.23,.22,.45],steps:[[.23,.38,-.4,-.06],[.24,.44,-.4,-.06],[.24,.44,-.4,-.06]],body:[
[-.19,-.12,-.01, -45,0,-3, -47,-9,-7, .2,.05,.36, -4,4,-38],
[-.01,-.3,.17, 23,18,2, 12,26,4, .38,-.12,.1, 0,18,-34],
[.05,-.41,.19, 44,19,4, 42,31,6, .42,-.14,.06, 0,34,-30],
[.02,-.34,.13, 24,14,2, 24,24,4, .34,-.13,.18, 0,20,-32]]}
// shift: elin sağa kayması; sapın alt ucu göğse girmez, sağ kalçanın yanından geçer
STROKES[0].dual=STROKES[6].dual={shift:[0,-.34,-.1,0]};STROKES[2].dual={shift:[0,-.34,-.34,-.3]}
STROKES[4].dual=STROKES.leap.dual={shift:[0,-.34,-.34,-.3]}
let leapOn=false // vuruş, Deprem'in sıçrayışı mı
// Fırtına: kılıç iki omuz arasında yukarı kalkar, diz çökerken yere saplanır
STROKES[7]={tilt:89,R:.46,O:[.02,.02,.05],blade:[-96,80,84,83],arm:[-84,38,42,41],feet:[.22,.36,-.2,-.26],lift:.1,body:[
[0,.02,-.05, -6,-6,0, -6,-16,0, .24,.05,.34, 16,16,-34],
[.01,-.36,.08, 4,12,0, 4,30,0, .34,-.18,.16, 0,44,-16],
[.01,-.42,.09, 4,14,0, 4,36,0, .36,-.22,.1, 0,52,-12],
[.01,-.4,.09, 4,14,0, 4,34,0, .36,-.21,.1, 0,50,-12]]}
const HEAVY_KIND={2:1,4:1,6:1,7:1}
const GUARD_HAND=new V(-.27,-.3,.2),GUARD_EDGE=new V(-.25,.75,.6).normalize(),GUARD_FEET=[.213,0,.135,-.184,0,-.319]
const D2R=pi/180,clamp01=k=>k<0?0:k>1?1:k,ease=k=>{k=clamp01(k);return k*k*(3-2*k)}
const swordPose=()=>({n:GUARD_POSE.slice(),hand:GUARD_HAND.clone(),dir:GUARD_EDGE.clone(),edge:new V(0,0,1),feet:GUARD_FEET.slice()})
const nowPose=swordPose(),fromPose=swordPose(),restPose=swordPose(),midPose=swordPose()
function copyPose(a,b){for(let i=0;i<NP;i++)a.n[i]=b.n[i];for(let i=0;i<6;i++)a.feet[i]=b.feet[i];a.hand.copy(b.hand);a.dir.copy(b.dir);a.edge.copy(b.edge)}
// vuruşun hangi bölümünde ve ne kadarında: hazırlık yavaş, savuruş gittikçe hızlı, değince ağırlaşır, sonra momentumla açılır
// Güç zinciri: bacak, kalça, alt bel, orta bel, göğüs, kalkanla ayaklar, kol, bilek. Hareketi bacak başlatır, bilek en geç gelip hepsini değme anında yakalar
// settle: savruluşun sonu ne kadar geç durulur (küçükse silah akmayı sürdürür) · flow: hazırlık durağan başlamaz, önceki vuruşun hızını sürdürür
let segNo=0,segAt=0,heft=null,settleBy=1,flowBy=0,freeBy=0
const LEG=0,HIPS=1,LOW=2,MID=3,CHEST=4,LIMBS=5,ARM=6,WRIST=7
const LOAD=[1.55,1.38,1.28,1.2,1.1,1,1.1,1],DRIVE=[1.05,1.25,1.42,1.6,1.8,1.8,1.85,2.3],SETTLE=[3.4,3.1,2.8,2.6,2.4,2,2.3,2]
// her değerin tablodaki sırası ve hangi halkaya bağlı olduğu (son altısı alt bel ve göğüs)
const NP=21,SRC=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,6,7,8,6,7,8],PART=[0,0,0,1,1,1,3,3,3,5,5,5,5,5,5,2,2,2,4,4,4]
// her vuruşun kendi zaman eğrisi; değme hep %40'tadır
const PHASES={0:[.21,.4,.45,.72],1:[.23,.4,.45,.74],5:[.28,.4,.46,.79]}
function segment(u,p){let w=heft,lag=p==WRIST?1:p==ARM?.4:0;if(u<PH[0]){segNo=0;segAt=flowBy?1-(1-Math.min(1,u/PH[0]*(1+(LOAD[p]-1)*.4)))**flowBy:ease(u/PH[0]*LOAD[p])**(1+.55*w.inertia*lag)}
else if(u<PH[1]){segNo=1;segAt=((u-PH[0])/(PH[1]-PH[0]))**(DRIVE[p]+(p==WRIST?1.1*w.wristLag:p==ARM?.35*w.inertia:0))}
else if(freeBy&&u<PH[3]){segNo=2;segAt=1-(1-(u-PH[1])/(PH[3]-PH[1]))**(SETTLE[p]*settleBy+(p==WRIST?.5:0))}
else if(u<PH[2]){segNo=2;segAt=.12*(u-PH[1])/(PH[2]-PH[1])}
else if(u<PH[3]){segNo=2;segAt=.12+.88*(1-(1-(u-PH[2])/(PH[3]-PH[2]))**((SETTLE[p]-.4*w.inertia*lag)*settleBy))}
else{segNo=3;segAt=ease(((u-PH[3])/(1-PH[3]))**(freeBy?.95:1+.35*w.recoveryWeight))}}
const xa=new V,xb=new V,viaV=new V
const inPlane=(o,deg,tilt)=>{let a=deg*D2R,c=tilt*D2R,s=sin(a);return o.set(s*cos(c),-s*sin(c),cos(a))}
function turnTo(o,a,b,k){let away=Math.max(0,-a.dot(b)/(a.length()*b.length()||1));o.copy(a).lerp(b,k);if(away)o.y+=away*.5*sin(pi*k);let l=a.length()*(1-k)+b.length()*k;return o.setLength(l)}
// kind vuruşunun u anındaki (0-1) duruşu; torso: yalnız kol ve gövde (iz için yeter)
// önceki hareketin hızı: yeni vuruş durağan başlamaz, hız hazırlık boyunca erir
const carry={n:new Float32Array(NP),hand:new V,dir:new V,on:false},lastPose=swordPose();let lastSlash=-1
function takeSpeed(){carry.on=false;let d=slashWas-lastSlash;if(!(d>.002&&d<.12))return;let c=(x,m)=>Math.max(-m,Math.min(m,x));carry.on=true
for(let i=0;i<NP;i++){let deg=PART[i]&&!(i>8&&i<12);carry.n[i]=c((nowPose.n[i]-lastPose.n[i])/d,deg?420:1.6)}
carry.hand.copy(nowPose.hand).sub(lastPose.hand).divideScalar(d).clampLength(0,4);carry.dir.copy(nowPose.dir).sub(lastPose.dir).divideScalar(d).clampLength(0,9)}
let slashWas=0
// --- ayak kilidi: yere basan ayak dünyadaki yerinde durur, gövde dönse de kaymaz; kahraman çok döndüyse kısa bir düzeltme adımı atar
const lock=[0,1].map(()=>({on:false,go:false,at:new V,x:0,z:0}))
function lockFeet(o,dt,free){for(let i=0;i<2;i++){let k=lock[i],q=i*3;if(free){k.on=k.go=false;k.x=k.z=0;continue}
let tx=o.feet[q],tz=o.feet[q+2],down=o.feet[q+1]<.004
if(down){if(!k.on){k.on=true;k.go=false;k.at.set(tx+k.x,0,tz+k.z);rig.root.localToWorld(k.at)}
xa.copy(k.at);rig.root.worldToLocal(xa);k.x=xa.x-tx;k.z=xa.z-tz;let d=Math.hypot(k.x,k.z);if(d>.17)k.go=true
if(k.go){let r=Math.exp(-dt*20);k.x*=r;k.z*=r;d*=r;o.feet[q+1]+=Math.min(.05,d*.5);k.at.set(tx+k.x,0,tz+k.z);rig.root.localToWorld(k.at);if(d<.015)k.go=false}}
else{k.on=k.go=false;let r=Math.exp(-dt*16);k.x*=r;k.z*=r}
o.feet[q]=tx+k.x;o.feet[q+2]=tz+k.z}}
// hazırlığın ara duruşlarından geçen yumuşak eğri: fromPose, keys, sonra hazırlığın son duruşu (body[0], blade[0], arm[0])
const keyFoot=[0,0,0],keyEnd={hand:[0,0,0],dir:[0,0,0],edge:[0,0,0]}
// rush: önceki vuruşun hızını bu hazırlığın birimine çevirir, geçişte silah durmadan akar
function keyPose(S,x0,o){let K=S.keys,n=K.length+1,j,mix,rush=SWING_T*PH[0]*4.4,at=i=>i<=0?0:i>=n?1:K[i-1].at
let link=p=>{let x=x0+(S.chain?S.chain[p]:0)*4*x0*(1-x0);j=0;while(j<n-1&&x>=at(j+1))j++
let t0=at(j),t1=at(j+1),h=t1-t0,k=(x-t0)/h,k2=k*k,k3=k2*k,a=2*k3-3*k2+1,b=k3-2*k2+k,c=3*k2-2*k3,d=k3-k2
mix=(g,v=0)=>{let p=g(j),q=g(j+1),m0=j?(q-g(j-1))/(t1-at(j-1)):carry.on?v*rush:(q-p)/h*.4,m1=j+1<n?(g(j+2)-p)/(at(j+2)-t0):(q-p)/h*1.2;return a*p+b*h*m0+c*q+d*h*m1}}
for(let i=0;i<NP;i++){if(!i||PART[i]!=PART[i-1])link(PART[i]);o.n[i]=mix(l=>l?l<n?K[l-1].body[SRC[i]]:S.body[0][SRC[i]]:fromPose.n[i],carry.n[i])}
inPlane(xa,S.blade[0],S.tilt).toArray(keyEnd.dir);inPlane(xa,S.blade[0]+90,S.tilt).multiplyScalar(S.blade[1]>S.blade[0]?1:-1).toArray(keyEnd.edge);xa.set(...S.O).addScaledVector(inPlane(xb,S.arm[0],S.tilt),S.R).toArray(keyEnd.hand)
for(let p of ['hand','dir','edge']){link(p=='hand'?ARM:WRIST);for(let i=0;i<3;i++)o[p].setComponent(i,mix(l=>l?l<n?K[l-1][p][i]:keyEnd[p][i]:fromPose[p].getComponent(i),p=='edge'?0:carry[p].getComponent(i)))}
link(LEG);o.dir.normalize();o.edge.normalize();for(let i=0;i<3;i++)keyFoot[i]=Math.max(i==1?0:-9,mix(l=>l?l<n?K[l-1].foot[i]:S.stomp[i]:fromPose.feet[i]))}
function strokePose(kind,u,o,torso){let w=heft=weaponOf(),S=tuned(kind==2&&leapOn?'leap':kind,w);settleBy=S.settle||1;flowBy=S.flow||0;freeBy=S.free||0;PH=S.ph||PHASES[kind]||(HEAVY_KIND[kind]?HEAVY_PH:LIGHT_PH)
let keyed=S.keys&&u<PH[0];if(keyed)keyPose(S,u/PH[0],o);else for(let i=0;i<NP;i++){if(!i||PART[i]!=PART[i-1])segment(u,PART[i]);let a=segNo?S.body[segNo-1][SRC[i]]:fromPose.n[i],b=S.body[segNo][SRC[i]];o.n[i]=a+(b-a)*segAt}
// silahı durduran karşı kuvvet: ağırlık önce silahla sürüklenir, sonra gövde geri asılır
let r=w.recoveryWeight*(u>PH[1]?1:0);if(r){let x=(u-PH[1])/(1-PH[1]),pull=sin(pi*Math.min(1,x*1.9))*(1-x)*r,back=sin(pi*clamp01((x-.38)/.62))*r;o.n[0]+=.022*S.way*pull;o.n[1]-=.028*pull;o.n[5]+=2.5*S.way*pull;o.n[18]+=S.way*(5*pull-5*back);o.n[19]-=4*back;o.n[2]-=.02*back;o.n[9]+=.03*back}
let ride=carry.on&&!keyed&&u<PH[0]?u*SWING_T*(1-u/PH[0])**2:0;if(ride)for(let i=0;i<NP;i++)if(i<9||i>14)o.n[i]+=carry.n[i]*ride
if(kind==2&&leapOn&&spin>.51){let c=sin(pi*clamp01((.62-spin)/.11));o.n[1]-=.3*c;o.n[4]+=8*c;o.n[7]+=16*c} // sıçramadan önce çöker
segment(u,WRIST);if(keyed);else if(!segNo){turnTo(o.dir,fromPose.dir,inPlane(xa,S.blade[0],S.tilt),segAt);segment(u,ARM);xb.set(...S.O).addScaledVector(inPlane(xa,S.arm[0],S.tilt),S.R*(S.pull||1));if(S.via){let k=segAt,f=2*k*(1-k),l=fromPose.dir.length()*(1-k)+inPlane(xa,S.blade[0],S.tilt).length()*k;o.dir.copy(fromPose.dir).normalize().multiplyScalar((1-k)**2).addScaledVector(xa.normalize(),k*k).addScaledVector(viaV.set(...S.via.dir).normalize(),f).setLength(l);o.hand.copy(fromPose.hand).multiplyScalar((1-k)**2).addScaledVector(xb,k*k).addScaledVector(viaV.set(...S.via.hand),f)}else turnTo(o.hand,fromPose.hand,xb,segAt)
if(ride){let l=o.dir.length();o.dir.addScaledVector(carry.dir,ride).setLength(l);o.hand.addScaledVector(carry.hand,ride)}
inPlane(xa,S.blade[0]+90,S.tilt).multiplyScalar(S.blade[1]>S.blade[0]?1:-1);turnTo(o.edge,fromPose.edge,xa,segAt)}
else{let g=(l,p)=>{segment(u,p);let k=segNo==1&&S.coil?segAt-S.coil*sin(pi*Math.min(1,(u-PH[0])/(PH[1]-PH[0])*2)):segAt;return l[segNo-1]+(l[segNo]-l[segNo-1])*k},b=g(S.blade,WRIST);inPlane(o.dir,b,S.tilt);inPlane(o.edge,b+90,S.tilt).multiplyScalar(S.blade[1]>S.blade[0]?1:-1);o.hand.set(...S.O).addScaledVector(inPlane(xa,g(S.arm,ARM),S.tilt),S.R*(segNo==1&&S.pull?S.pull+(1-S.pull)*segAt:1))}
if(S.shift){segment(u,ARM);let a=segNo?S.shift[segNo-1]:0;o.hand.x+=a+(S.shift[segNo]-a)*segAt;if(S.rise){a=segNo?S.rise[segNo-1]:0;o.hand.y+=a+(S.rise[segNo]-a)*segAt}}
aimFix(o,S,u)
{let f=S.steps;if(f){let g=(a,b,x)=>{for(let i=0;i<2;i++){let q=i*3,far=Math.hypot(b[i*2]-a[i*2],b[i*2+1]-a[i*2+1]);o.feet[q]=a[i*2]+(b[i*2]-a[i*2])*x;o.feet[q+2]=a[i*2+1]+(b[i*2+1]-a[i*2+1])*x;o.feet[q+1]=far<.05?0:sin(pi*x)*(S.lift||.08)*Math.min(1,far/.2)}}
let a=fromPose.feet,p0=PH[0]*.8;if(u<p0){let y=[a[1],a[4]],x=ease(u/p0);g([a[0],a[2],a[3],a[5]],f[0],x);o.feet[1]+=y[0]*(1-x);o.feet[4]+=y[1]*(1-x)
if(kind==2&&!leapOn&&w.dual&&y[0]>.015){let l=ease(u/p0/.5),r=ease((u/p0-.5)/.5);o.feet[0]=a[0]+(f[0][0]-a[0])*l;o.feet[1]=y[0]*(1-l);o.feet[2]=a[2]+(f[0][1]-a[2])*l;o.feet[3]=a[3]+(f[0][2]-a[3])*r;o.feet[4]=sin(pi*r)*.06;o.feet[5]=a[5]+(f[0][3]-a[5])*r}}else if(u<.72)g(f[0],f[1],ease((u-p0)/(.385-p0)));else g(f[1],f[2],ease((u-.72)/.26))
let q=S.stomp;if(q&&u<PH[1]){if(keyed)for(let i=0;i<3;i++)o.feet[i]=keyFoot[i];else{let k=((u-PH[0])/(PH[1]-PH[0]))**1.4;o.feet[0]=q[0]+(f[1][0]-q[0])*k;o.feet[1]=q[1]*(1-k);o.feet[2]=q[2]+(f[1][1]-q[2])*k}}
q=S.leg;if(q){let k=ease((u-q.up[0])/(q.up[1]-q.up[0]))*(1-ease((u-q.down[0])/(q.down[1]-q.down[0])));if(k>0){o.feet[0]+=(q.x-o.feet[0])*k;o.feet[1]+=q.y*k;o.feet[2]+=(q.z-o.feet[2])*k;o.n[12]+=(q.heel-o.n[12])*k}}}
else stepFeet(o,ease((u-.1)/.28),S.feet[0],S.feet[1],S.feet[2],S.feet[3],S.lift||.09)}
if(torso)return
// havada: öndeki diz karna çekilir, arka bacak geride uzanır
if(kind==2&&leapOn){let h=clamp01(body.position.y/1.3);o.feet[1]+=.34*h;o.feet[2]+=.02*h;o.feet[4]+=.2*h;o.feet[5]-=.3*h;o.n[12]+=22*h;o.n[13]+=30*h}}
// --- nişan: silahın kesen ağzının ortası, değme anında hedefin önünde ve vuruşun yüksekliğinde olsun diye kol ve silah bütün halinde döndürülür.
// Açılar modelin gerçek ağız koordinatlarından silah ve vuruş başına bir kez çözülür. HITY: değme yüksekliği (m), 0: ağız yere değer
const HITY={0:.95,1:1,5:.66,2:.82,6:.95,4:0,leap:0},FIXMAX=36,aimQ=new T.Quaternion,edgeA=new V,edgeM=new V,edgeB=new V
let aimSolving=false,reachGap=0 // reachGap: hedef, silahın değme uzaklığından ne kadar ötede (+) ya da beride (-), iskelet ölçüsüyle
function aimFix(o,S,u){let f=S.fix;if(!f)return;segment(u,WRIST);let i=segNo,k=segAt,y=i?f.yaw[i-1]+(f.yaw[i]-f.yaw[i-1])*k:0,p=i?f.pitch[i-1]+(f.pitch[i]-f.pitch[i-1])*k:0
if(i&&(y||p)){aimQ.setFromEuler(eul.set(p*D2R,y*D2R,0,'YXZ'));o.hand.applyQuaternion(aimQ);o.dir.applyQuaternion(aimQ);o.edge.applyQuaternion(aimQ)}
// hedef yakınsa kol ve gövde toplanır, uzaksa uzanır; hazırlıkta başlar, değmede tamdır, toparlanırken bırakılır
if(!aimSolving&&S.reach){let z=Math.max(-.3,Math.min(.2,reachGap))*ease(u/.36)*(1-ease((u-.5)/.3));o.n[2]+=z*.5;o.hand.z+=z*.5}}
// kesen ağzın başı, ortası ve ucu: gerçek kemiklerle, kahramana göre (m, x sol, y yukarı, z ön)
function edgeLocal(o){torsoOf(o);let k=rig.root.scale.y,l=o.dir.length();dirE.copy(o.dir).divideScalar(l)
if(holdsScythe()){ // sapın yumruktaki yeri ve yere eğilme sınırı kilic.js'teki vuruş tutuşuyla aynıdır
let e=scythe.userData.edge,L=SCYTHE.len;sideE.copy(o.edge).multiplyScalar(.6).add(xa.copy(pH).sub(pS).normalize());lowDir(dirE,dipOf(pH.y));sideE.addScaledVector(dirE,-sideE.dot(dirE)).normalize().negate();acrE.crossVectors(sideE,dirE)
gripE.copy(pH).addScaledVector(acrE,PALM.x).addScaledVector(sideE,PALM.y).addScaledVector(dirE,PALM.z-SCYTHE.strike*L);hookE.copy(o.edge).addScaledVector(dirE,-o.edge.dot(dirE)).normalize()
let q=(v,i)=>v.copy(gripE).addScaledVector(hookE,e[i][0]*L).addScaledVector(dirE,e[i][1]*L);q(edgeA,0);q(edgeM,e.length>>1);q(edgeB,e.length-1)}
else{let r=(v,x)=>v.copy(pH).addScaledVector(dirE,x);r(edgeA,.35);r(edgeM,.6);r(edgeB,.85)}
for(let v of [edgeA,edgeM,edgeB])v.multiplyScalar(k);return edgeM}
const dirE=new V,sideE=new V,acrE=new V,gripE=new V,hookE=new V
const edgeLow=()=>Math.min(edgeA.y,edgeM.y,edgeB.y)
function solveAim(key,S){let hity=S.hity??HITY[key];if(hity===undefined)return;let was=leapOn,from=swordPose(),o=swordPose(),y=0,p=0,down=!hity,kind=key=='leap'?2:+key,c=x=>Math.max(-FIXMAX,Math.min(FIXMAX,x));aimSolving=true;leapOn=key=='leap';let sp=spin;spin=0
S.fix={yaw:[0,0,0,0],pitch:[0,0,0,0]};let at=u=>{strokePose(kind,u,o,true);return edgeLocal(o)}
for(let n=0;n<9;n++){let m=at(.4);y=c(y-Math.atan2(m.x,m.z)/D2R*.8);p=c(p+((down?edgeLow():m.y)-hity)*22);S.fix.yaw=[0,y,y,y];S.fix.pitch=[0,p,p,p]}
if(down||key==2)for(let i of [2,3]){let u=i==2?PH[3]-.001:.999;for(let n=0;n<8;n++){at(u);S.fix.pitch[i]=c(S.fix.pitch[i]+edgeLow()*22)}}
S.reach=at(.4).z;spin=sp;leapOn=was;aimSolving=false}
// silahın değme uzaklığı (m): kombonun dört vuruşunun ortalaması. Savaş mesafesi buna göre kurulur
function weaponReach(){if(!rig||D.role)return 1.7;let w=weaponOf(),c=madeOf(w);if(c.reach)return c.reach;if(swingOn)return c.reach||1.9;let l=[0,1,5,2].map(k=>tuned(k,w).reach);return c.reach=l.reduce((a,b)=>a+b)/4}
// vuruşun u anında ağzın dünyadaki yeri; hasar anındaki efektler gerçek temas noktasında doğsun diye
function edgeWorld(kind,u,a,m,b){strokePose(kind,u,trailEdge,true);edgeLocal(trailEdge);a.copy(edgeA);m.copy(edgeM);b.copy(edgeB);let k=1/rig.root.scale.y;for(let v of [a,m,b])rig.root.localToWorld(v.multiplyScalar(k))}
const trailEdge=swordPose()
// adım: ayak yer değiştirecekse kalkar, basar; değiştirmeyecekse yerinden oynamaz
function stepFeet(o,k,lx,lz,rx,rz,high){let f=fromPose.feet;for(let i=0;i<2;i++){let x=i?rx:lx,z=i?rz:lz,q=i*3,far=Math.hypot(x-f[q],z-f[q+2]);o.feet[q]=f[q]+(x-f[q])*k;o.feet[q+2]=f[q+2]+(z-f[q+2])*k;o.feet[q+1]=f[q+1]*(1-k)+sin(k*pi)*(i?.07:high)*(high>.1&&!i?1:Math.min(1,far/.12))}}
function restTo(k,o){k=ease(k);for(let i=0;i<NP;i++)o.n[i]=fromPose.n[i]+(restPose.n[i]-fromPose.n[i])*k;turnTo(o.dir,fromPose.dir,restPose.dir,k);turnTo(o.hand,fromPose.hand,restPose.hand,k);turnTo(o.edge,fromPose.edge,restPose.edge,k);let f=restPose.feet;stepFeet(o,k,f[0],f[2],f[3],f[5],.06)}
// --- iskelet çözümü
const quat=()=>new T.Quaternion,qPel=quat(),qSp=[quat(),quat(),quat()],qCh=quat(),qT=quat(),qU=quat(),qW1=quat(),qW2=quat(),qHd=quat(),eul=new T.Euler(0,0,0,'YXZ'),yawPitchRoll=(q,y,p,r)=>q.setFromEuler(eul.set(p*D2R,y*D2R,r*D2R,'YXZ'))
const pPel=new V,pCh=new V,pC=new V,pS=new V,pH=new V,pole=new V,ax=new V,ay=new V,az=new V,elbow=new V,tmpV=new V,mB=new T.Matrix4
// dir yönüne bakan, up tarafını göz önünde tutan çerçeve
function frameOf(q,d,p){ay.copy(d).normalize();az.copy(p).addScaledVector(ay,-p.dot(ay)).normalize();ax.crossVectors(ay,az);return q.setFromRotationMatrix(mB.makeBasis(ax,ay,az))}
const boneFrame={}
function restFrame(n,child,p){return boneFrame[n]??=frameOf(quat(),rig.b[child].home,p).invert()}
const BACK_Z=new V(0,0,-1),FORE_Z=new V(0,0,1)
// iki kemikli kol/bacak: kök from, uç to, eklem pole yönüne kırılır; dünya açıları qW1 ve qW2'ye yazılır
function limb(a,b,c,from,to,bend){let l1=rig.b[b].home.length(),l2=rig.b[c].home.length(),d=tmpV.copy(to).sub(from),far=d.length(),max=(l1+l2)*.995;if(far>max){to.copy(from).addScaledVector(d,max/far);far=max}d.normalize()
let along=(l1*l1-l2*l2+far*far)/(2*far),out=Math.sqrt(Math.max(0,l1*l1-along*along));elbow.copy(pole).addScaledVector(d,-pole.dot(d)).normalize()
xa.copy(d).multiplyScalar(along).addScaledVector(elbow,out);xb.copy(d).multiplyScalar(far).sub(xa);let p=elbow
frameOf(qW1,xa,p).multiply(restFrame(a,b,bend));frameOf(qW2,xb,p).multiply(restFrame(b,c,bend))}
// gövdenin ve kılıç elinin yeri; iz de aynı hesabı kullanır
const CLAV_R=new V,TO_C=new V(0,.1,-.045)
const shoulder={x:0,v:0},springTo=(s,to,w,dt)=>{let e=s.x-to,k=(s.v+w*e)*dt,r=Math.exp(-w*dt);s.v=(s.v-w*k)*r;s.x=to+(e+k)*r}
const SPINE3=['spine_01','spine_02','spine_03']
function torsoOf(o){let n=o.n,b=rig.b;pPel.copy(b.pelvis.home);pPel.x+=n[0];pPel.y+=n[1];pPel.z+=n[2];yawPitchRoll(qPel,n[3],n[4],n[5]);{let L=(b.calf_l.home.length()+b.foot_l.home.length())*.985;for(let i=0;i<2;i++){let h=xa.copy(b[i?'thigh_r':'thigh_l'].home).applyQuaternion(qPel),q=i*3,dx=pPel.x+h.x-o.feet[q],dz=pPel.z+h.z-o.feet[q+2],flat=Math.min(L*L*.9,dx*dx+dz*dz);pPel.y=Math.min(pPel.y,.06+o.feet[q+1]+sin(n[12+i]*D2R)*.1+Math.sqrt(L*L-flat)-h.y)}} // bacak yetmiyorsa kalça alçalır, ayak kaymaz
yawPitchRoll(qSp[0],n[15]/3,n[16]/3,n[17]/3);yawPitchRoll(qSp[1],n[6]/3,n[7]/3,n[8]/3);yawPitchRoll(qSp[2],n[18]/3,n[19]/3,n[20]/3)
qCh.copy(qPel);pCh.copy(pPel);for(let i=0;i<3;i++){pCh.add(tmpV.copy(b[SPINE3[i]].home).applyQuaternion(qCh));qCh.multiply(qSp[i])}
pC.copy(TO_C).applyQuaternion(qCh).add(pCh);pH.copy(pC).add(o.hand)
// köprücük kemiği uzanan kola yardım eder
let cl=b.clavicle_r.home,up=b.upperarm_r.home;pS.copy(cl).applyQuaternion(qCh).add(pCh);CLAV_R.copy(up).applyQuaternion(qCh);xa.copy(CLAV_R).normalize();xb.copy(pH).sub(pS).normalize().multiplyScalar(.42).add(xa).normalize();qU.setFromUnitVectors(xa,xb);pS.add(CLAV_R.applyQuaternion(qU))
let l=b.lowerarm_r.home.length()+b.hand_r.home.length();tmpV.copy(pH).sub(pS);if(tmpV.length()>l*.985)pH.copy(pS).addScaledVector(tmpV.normalize(),l*.985)}
const qOut=quat()
function setBone(n,parent,world,w){let o=rig.b[n];o.quaternion.slerp(qOut.copy(parent).invert().multiply(world),w);if(n!='pelvis')o.position.lerp(o.home,w)}
function solvePose(o,w,legs){let b=rig.b,n=o.n;torsoOf(o);let lw=w*legs
if(lw>.01){b.pelvis.position.lerp(pPel,lw);b.pelvis.quaternion.slerp(qPel,lw)}
for(let i=0;i<3;i++){let s=SPINE3[i];b[s].quaternion.slerp(qSp[i],w);b[s].position.lerp(b[s].home,w)}
// baş hedefe bakmayı sürdürür
yawPitchRoll(qHd,(n[3]+n[6])*.22,(n[4]+n[7])*.35+3,0);qT.copy(qCh).invert().multiply(qHd);qW1.identity().slerp(qT,.5);b.neck_01.quaternion.slerp(qW1,w);qW2.copy(qW1).invert().multiply(qT);b.Head.quaternion.slerp(qW2,w)
// kılıç kolu
let qClav=qT.copy(qU).multiply(qCh);setBone('clavicle_r',qCh,qClav,w);let qc=qHd.copy(qClav)
pole.set(-.75,-.75,-.35).applyQuaternion(qCh);if(o.hand.y>.12)pole.x-=.5
limb('upperarm_r','lowerarm_r','hand_r',pS,pH,BACK_Z);setBone('upperarm_r',qc,qW1,w);setBone('lowerarm_r',qW1,qW2,w)
// el: kılıç dir yönünde, parmaklar ön kolu ve kesişi izler
xa.copy(pH).sub(pS).normalize().addScaledVector(o.edge,.6);az.copy(o.dir).normalize();ay.copy(xa).addScaledVector(az,-xa.dot(az)).normalize().negate();ax.crossVectors(ay,az);qc.setFromRotationMatrix(mB.makeBasis(ax,ay,az));setBone('hand_r',qW2,qc,w)
// kalkan kolu göğse göre durur; omuz zırhı gövdeyi kritik sönümlü bir yayla izler, dönüşte hafifçe geride kalır
let cl=b.clavicle_l,ul=b.upperarm_l;cl.quaternion.slerp(qOut.setFromAxisAngle(FORE_Z,o==nowPose?shoulder.x*.16:0),w);pS.copy(cl.home).add(ul.home).applyQuaternion(qCh).add(pCh);xb.set(n[9],n[10],n[11]).applyQuaternion(qCh).add(pC);pH.copy(xb);pole.set(.7,-.75,-.2).applyQuaternion(qCh);limb('upperarm_l','lowerarm_l','hand_l',pS,pH,BACK_Z);setBone('upperarm_l',qCh,qW1,w);setBone('lowerarm_l',qW1,qW2,w)
if(lw<=.01)return
for(let i=0;i<2;i++){let s=i?'_r':'_l',q=i*3,yawF=(i?n[14]:n[3]*.35)*D2R,h=n[12+i]*D2R,ball=.121
// topuk kalkarsa parmak ucu yerinde kalır
let rise=sin(h)*ball,back=ball*(1-cos(h)),y0=i?-.52:0,px=pivotBy*ball*(sin(y0)-sin(yawF)),pz=pivotBy*ball*(cos(y0)-cos(yawF));pS.copy(b['thigh'+s].home).applyQuaternion(qPel).add(pPel);pH.set(o.feet[q]+sin(yawF)*back+px,.045+o.feet[q+1]+rise,o.feet[q+2]+cos(yawF)*back+pz);pole.set(sin(yawF)*.8+(i?-.12:.12),0,1);limb('thigh'+s,'calf'+s,'foot'+s,pS,pH,FORE_Z);setBone('thigh'+s,qPel,qW1,lw);setBone('calf'+s,qW1,qW2,lw);yawPitchRoll(qc,yawF/D2R,h/D2R,0);setBone('foot'+s,qW2,qc,lw);b['ball'+s].quaternion.slerp(qOut.setFromAxisAngle(ax.set(1,0,0),-h*.85),lw)}}
// --- vuruş saati: slash 0-SWING_T vuruş, sonra REST_T boyunca gard. Duraksama yalnız bu saati durdurur, oyun akar; kaybı devam bölümünde kapanır
let swingOn=false,swingW=0,resting=false,strikeHold=0,strikeLag=0,heavyFor=0 // heavyFor: ağır vuruş değdikten sonra geçen süre
// --- iki elli savaş duruşu: vuruşlar arasında klip yerine hesaplanır. Soluk çok hafiftir; ağırlık arada bir ayaktan ayağa küçükçe geçer
let stanceW=0,stanceOf=null,calmFor=0
function setStance(w){if(stanceOf==w)return;stanceOf=w;let s=w.stance,g=s||{body:GUARD_POSE,feet:GUARD_FEET};for(let i=0;i<NP;i++)restPose.n[i]=g.body[i];for(let i=0;i<6;i++)restPose.feet[i]=g.feet[i]
if(s){restPose.hand.set(...s.hand);restPose.dir.set(...s.dir).normalize();restPose.edge.set(...s.edge).normalize()}else{restPose.hand.copy(GUARD_HAND);restPose.dir.copy(GUARD_EDGE);restPose.edge.set(0,0,1)}}
function poseStance(dt,moving){let want=weaponOf().dual&&dash<=0&&(spin<=0||leapOn)?dualW*(1-clamp01(gait*1.8)):0;stanceW+=(want-stanceW)*(1-Math.exp(-dt*(want<stanceW?20:13)));if(stanceW<.01){stanceW=0;calmFor=0;return}
calmFor+=dt;copyPose(nowPose,restPose);let k=ease(calmFor/.8),n=nowPose.n,b=sin(t*1.7),s=ease(.5+.9*sin(t*.55)+.35*sin(t*.93+1))-.5
n[1]+=.005*b*k-.006*k*Math.abs(s);n[7]+=.9*b*k;n[19]+=.5*b*k;n[0]+=.022*s*k;n[5]+=1.1*s*k;n[8]-=.9*s*k;nowPose.hand.y+=.007*sin(t*1.7-.6)*k;nowPose.dir.x+=.012*s*k
lockFeet(nowPose,dt,moving||gait>.35);solvePose(nowPose,stanceW,1)}
function beginStroke(){setStance(weaponOf());calmFor=0;leapOn=swingKind==2&&spin>.21;if(swingKind==3){swingOn=false;return}
if(swingOn&&swingW>.6){takeSpeed();copyPose(fromPose,nowPose)}else{carry.on=false;copyPose(fromPose,restPose)}lastSlash=slashWas=-1;swingOn=true;for(let k of lock)k.x=k.z=0;aimReach();resting=false;strikeHold=strikeLag=heavyFor=0}
// hedefin görünen uzaklığı ile bu vuruşun değme uzaklığı arasındaki fark
function aimReach(){let S=tuned(leapOn?'leap':swingKind,weaponOf()),e=target&&en.includes(target)?target:en.length?nearest():null;reachGap=0;if(!e||!S.reach||leapOn||swingKind==4)return
let x=e.position.x+(e.foot?.x||0)-P.x,z=e.position.z+(e.foot?.z||0)-P.z,l=Math.hypot(x,z);if(l<3.3)reachGap=(l-S.reach)/rig.root.scale.y}
function swingClock(dt){let run=dt*Math.max(1,haste());if(strikeHold>0){let k=Math.min(dt,strikeHold)/Math.max(dt,1e-6);strikeHold-=dt;strikeLag+=run*k*.96;run*=1-k*.96}
if(strikeLag>0&&strikeHold<=0){dragT=Math.min(1,dragT+dt/(freeBy?.012:.07));let back=Math.min(strikeLag,run*(.1+.55*dragT*dragT));strikeLag-=back;run+=back}else dragT=0 // silah etten çıkarken ağır başlar, sonra momentumunu bulur
// ağır vuruşun bitiş duruşu, duraksamadan sonra HIT.heavy.pose kadar tutulur
if(HEAVY_KIND[swingKind]&&slash<SWING_T){heavyFor+=dt*Math.max(1,haste());if(heavyFor<HIT.heavy.stop+(swingKind==7?HIT.storm:swingKind==4?HIT.wave:HIT.heavy).pose)run=Math.max(0,Math.min(run,SWING_T*.75-slash));else strikeLag=0}
let a=leapOn?0:beatNow().after[swingKind],u=slash/SWING_T;if(a)run*=1+(a-1)*(weaponOf().dual&&swingKind==5?ease((u-.5)/.24):ease((u-.45)/.08));return run}
let dragT=0,pivotBy=0 // pivotBy: X vuruşunda ayak, bileğin değil parmak ucunun üzerinde döner (0-1)
let capeWhip=0 // göğsün dönüş hızı (-1..1): pelerin geride kalıp sonra yetişir
function poseSwing(dt,moving){if(!swingOn||slash>=SWING_T)capeWhip*=Math.exp(-dt*12);if(!swingOn){swingW=0;setStance(weaponOf());springTo(shoulder,capeWhip,17,Math.min(.05,dt));poseStance(dt,moving);return}
let u=slash/SWING_T;pivotBy+=((u<1&&weaponOf().dual&&(swingKind==1||swingKind==5)?1:0)-pivotBy)*Math.min(1,dt*8)
if(u<1){swingW+=(1-swingW)*Math.min(1,dt*Math.max(1,haste())*22+(slash<=0?0:.05));let yaw=nowPose.n[18]+nowPose.n[3];if(slash>slashWas+.004||slash<slashWas){copyPose(lastPose,nowPose);lastSlash=slashWas;slashWas=slash}strokePose(swingKind,u,nowPose);lockFeet(nowPose,dt,moving||leapOn||gait>.35);if(dt>0)capeWhip+=(Math.max(-1,Math.min(1,(nowPose.n[18]+nowPose.n[3]-yaw)/dt/700))-capeWhip)*Math.min(1,dt*20)}
else{if(!resting){resting=true;copyPose(fromPose,nowPose)}let k=(slash-SWING_T)/REST_T;if(k>=1||moving&&k>.6){swingOn=false;swingW=0;poseStance(dt,moving);return}restTo(k*1.35,nowPose);lockFeet(nowPose,dt,moving||gait>.35);let y=weaponOf().dual&&dash<=0?dualW*(1-clamp01(gait*1.8)):0;stanceW=y;calmFor=0;swingW=Math.max(y,1-ease((k-.45)/.55))}
springTo(shoulder,capeWhip,17,Math.min(.05,dt));solvePose(nowPose,swingW,leapOn&&u<1?1:1-clamp01(gait*1.6))}
