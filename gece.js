// Gece-gündüz döngüsü: DAYS ve NIGHTS içindeki haritalarda, telefonda da. Gündüz güneş gökte yürür ve gölgeler döner; gece karanlık çöker, yol boyu sokak lambaları yanar.
// Işığın siste dağılması, uzak lambaların aydınlatması ve ıslak zemindeki yansıma küçük çözünürlükte tek geçişte hesaplanır; light.js'teki son geçiş yalnız sonucu ekler.
const DAYS={0:{sun:0xffd79a,power:8.6,sky:0x8fbdf0,earth:0x33401f,fill:.95,fog:[.105,.175,.225],glow:[1,.76,.42],back:0x4a7893}}
const NIGHTS={0:{sun:0x8f9ee8,power:1,from:[-.62,.62,-.48],sky:0x5d62a8,earth:0x2a1f22,fill:.6,fog:[.0065,.006,.0165],glow:[.3,.34,.75],back:0x05060d,fire:0xff8a35}}
// bir tur 7 dakika; karanlık, akşam ve sabahın yarısıyla birlikte turun üçte biri. Saat gerçek zamandan okunur, menüde de ilerler
const DAY=255,TURN=25,NIGHT=115,CYCLE=DAY+TURN+NIGHT+TURN
// GM menüsünden 1 gece, -1 gündüz, 0 kendi halinde
let nightForce=0
const clockNow=()=>Date.now()/1000%CYCLE
const nightGoal=()=>{if(nightForce)return+(nightForce>0);let s=clockNow();return+(s>=DAY&&s<DAY+TURN+NIGHT)}
// günün neresindeyiz: 0 sabah, 1 akşam
const dayPart=()=>{if(nightForce<0)return .2;let s=clockNow();return s<DAY?s/DAY:s<DAY+TURN+NIGHT?1:0}
const nightOn=()=>!!NIGHTS[lookZ()]&&!dg&&!moodOff&&feels('dn')
// light.js bölgenin rengini seçerken sorar
globalThis.nightMood=()=>null
if(R.isWebGLRenderer){
const ICE=0x5fa8ff,LAMPGAP=12.5,LAMPS=LITE?6:12,U=()=>shots3.mix.uniforms
let heads=[],shown=false,dark=null,seen=0,live={}
// gerçek ışık pahalı olduğu için yenisi eklenmez: başlangıçtaki dört meşale ışığı, oyuncuya en yakın dört meşale ya da lambaya geçer
const homes=lamps.map(l=>l.userData.home=l.position.clone()),REAL=lamps.length
function sendHome(){lamps.forEach((l,i)=>{l.position.copy(homes[i]);l.distance=6;l.decay=2;l.color.set(MOODS[0].fire)})}
// r: siste dağılan ışık, g: ıslak zeminde uzayan yansıma, b: gerçek ışığı olmayan lambaların aydınlatması, a: karlı bölgenin mavi ateşlerinin payı
const spill=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false}),spillU={tD:{value:null},tN:{value:noiseTex},unproject:{value:null},eye:{value:C.position},soak:{value:0},rain:{value:0},lampP:{value:Array.from({length:LAMPS},()=>new T.Vector4(0,-50,0,0))},lampK:{value:new Float32Array(LAMPS)},lampI:{value:new Float32Array(LAMPS)}}
let spillMat=null,lit=0,damp=0 // damp: telefonda zemin ıslaklığı
const spillPass=()=>spillMat??=(spillU.tD.value=shots3.full.depthTexture,spillU.unproject=shots3.un,pass(WORLD+NOISE+PUDDLE+`varying vec2 u;uniform vec3 eye;uniform float soak,rain;uniform vec4 lampP[${LAMPS}];uniform float lampK[${LAMPS}],lampI[${LAMPS}];
void main(){vec3 w=worldAt(u),d=w-eye,o=vec3(0.);float ice=0.,all=1e-4;float n=length(d);d/=n;bool wetHere=w.y<.05&&n<40.&&soak>.01;float p=0.,g=0.,tr=0.;vec2 hd=vec2(0.,1.);if(wetHere){p=puddle(w.xz,soak);g=ns(w.xz*2.7);hd=normalize(d.xz);tr=atan(-d.y,length(d.xz));}
for(int i=0;i<${LAMPS};i++){float k=lampP[i].w;if(k<=0.)continue;vec3 o0=o;
vec3 q=lampP[i].xyz-eye,v=lampP[i].xyz-w;float b=dot(q,d),e=sqrt(max(dot(q,q)-b*b,0.)+.07),l=length(q);o.r+=k*(atan((min(n,90.)-b)/e)+atan(b/e))/e*exp(-l*.018)*smoothstep(1.,11.,l);
if(n<70.)o.b+=lampK[i]*smoothstep(11.,0.,length(v))/(1.+dot(v,v)*.09);
if(wetHere){float al=dot(hd,v.xz);if(al>.05){float la=v.x*hd.y-v.z*hd.x+(g-.5)*mix(.5,.1,p),up=atan(v.y,al)-tr,wd=mix(.11,.035,p)+al*.01;o.g+=k*exp(-la*la/wd)*exp(-up*up*mix(2.6,6.,p))/(1.+al*.06);}}float add=(o.r-o0.r)*.04+(o.g-o0.g)*.5+(o.b-o0.b);all+=add;ice+=add*lampI[i];}
o.r*=.034+.014*rain;o.g*=soak*mix(.85*g*g+.05,1.15,p)*(.5+.5*pow(1.+d.y,2.));gl_FragColor=vec4(o,ice/all);}`,spillU))
globalThis.lampPass=draw=>{if(!shown||lit<=0)return;let f=shots3.full,w=Math.min(800,Math.ceil(f.width/(LITE?4:3))),h=Math.ceil(w*f.height/f.width);if(spill.width!==w||spill.height!==h)spill.setSize(w,h)
spillU.soak.value=LITE?damp:soak;spillU.rain.value=wet;draw(spillPass(),spill);U().tG.value=spill.texture}
// yol boyu fener, kampların ağzında meşale, yolun sonunda (boss) mangal; karda İskandinav biçimleri. Modeller lamba.js'te
function plantPosts(){heads=[];if(!globalThis.roadLamps)return;let list=[],town=(globalThis.craft&&townSpots(craft.key())?.lamps||[]).map(p=>({...p,x:p.x,z:p.z,own:1,turn:0})),ends=stops.slice(1,-1)
let clear=(x,z,r)=>obstacles.every(o=>Math.hypot(o.x-x,o.z-z)>o.r+.7)&&land.children.every(o=>o.isInstancedMesh||Math.hypot(o.position.x-x,o.position.z-z)>1.5)&&town.concat(list,homes).every(o=>Math.hypot(o.x-x,o.z-z)>r)
let put=(x,z,turn,kind)=>list.push({x,z,turn,kind:kind+(globalThis.snowAt?.(x,z)?'Kar':'')})
// taşın, kapının ya da kampın içine denk gelirse karşı kenara geçer
let side=(s,k,r)=>{let a=along(Math.min(ROAD,s)),h=heading(s),at=k=>{let x=a.x+cos(h)*k*3.1,z=a.z+sin(h)*k*3.1;return clear(x,z,r)&&{x,z,turn:pi-h+(k<0?pi:0)}};return at(k)||r>3&&at(-k)}
for(let k of [-1,1]){let p=side(ROAD-7,k,2);if(p)put(p.x,p.z,p.turn,'mangal')}
// büyük haritada kamp yolun dışındadır: ağzının iki yanına birer meşale
if(inWorld())for(let c of worldRoads.legs[worldRoads.leg].camps)for(let b of [-3.3,3.3]){let x=c.x-cos(c.h)*c.side*2.4-sin(c.h)*b,z=c.z-sin(c.h)*c.side*2.4+cos(c.h)*b;if(clear(x,z,2))put(x,z,c.h,'mesale')}
for(let i=0,s=17;s<ROAD-15;s+=LAMPGAP,i++){let p=side(s,i%2?1:-1,5);if(p)put(p.x,p.z,p.turn,ends.some(e=>Math.abs(e-s)<LAMPGAP/2)?'mesale':'fener')}
heads=roadLamps.set(list.concat(town))}
const ca=new T.Color,cb=new T.Color,blend=(a,b,k)=>ca.set(a).lerp(cb.set(b),k).getHex(),line=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),DAYRAIN=new T.Color
// gündüz ile gece arasındaki renk; akşam ve sabah güneş kızıllaşır
// gündüz güneş soldan doğar, öne doğru yükselir, sağdan batar. Yön, ışığın en az olduğu anda aya geçer
function mixMood(k){let dull=.65*wet,p=dayPart(),base=MOODS[lookZ()],a={...base,...DAYS[lookZ()]},b=NIGHTS[lookZ()],red=4*k*(1-k),low=Math.pow(Math.abs(p*2-1),2.5)
a.sun=blend(a.sun,0xffa860,low*.75);for(let q of ['fog','glow'])a[q]=line(a[q],base[q],dull);a.fog=line(a.fog,[.235,.135,.085],low*.6*(1-wet));a.back=blend(a.back,base.back,dull);a.power*=1-.3*wet-.2*low
Object.assign(live,a);let turn=-1.3+2.4*p,rise=.36+.22*sin(pi*p),flat=Math.sqrt(1-rise*rise);live.from=k<.5?[sin(turn)*flat,rise,-cos(turn)*flat]:b.from;shots3?.sunDir.value.set(...live.from).normalize()
for(let q of ['sky','earth','back','fire'])live[q]=blend(a[q],b[q],k);live.sun=blend(blend(a.sun,b.sun,k),0xff7a3c,red*.6)
for(let q of ['fog','glow'])live[q]=line(a[q],b[q],k);live.fog=line(live.fog,[.12,.062,.06],red*.45);for(let q of ['power','fill'])live[q]=a[q]+(b[q]-a[q])*k;live.power*=1-.9*Math.pow(red,3);return live}
function applyMood(){sun.color.set(live.sun);sky.color.set(live.sky);sky.groundColor.set(live.earth);sky.intensity=live.fill;S.background.set(live.back);S.fog.color.copy(S.background);U().fogC.value.set(...live.fog);shots3.glowC.value.set(...live.glow)}
globalThis.nightMood=()=>nightOn()?mixMood(dark??=nightGoal()):null
let set0=setMood;setMood=()=>{let on=nightOn()&&!!worldKit;if(shown||on)sendHome();shown=on;if(on)plantPosts();else globalThis.roadLamps?.hide()
set0();if(shots3&&!on)U().night.value=0}
// telefonda tek gerçek ışık vardır: en yakın ateşe, meşaleye ya da lambaya geçer; ötekiler ucuz aydınlatmayla yanar
function phoneLamps(on){let gap=Math.min(.2,Math.max(0,t-dampAt));dampAt=t;damp+=Math.max(-gap/(26-20*snowy),Math.min(gap/7,rainy-damp))
let u=U();u.night.value=on;if(on<=0)return
let far=a=>Math.hypot(a.x-P.x,a.z-P.z),all=campFires.map(a=>({x:a.x,y:a.y>1?1.75:.75,z:a.z,d:far(a),f:1})).concat(heads.map(a=>({x:a.x,y:a.y,z:a.z,ice:a.ice,lift:a.lift,big:a.big,d:far(a)}))).sort((a,b)=>a.d-b.d)
let q=all[0],w=smooth(0,4,all[1]?.d-q.d);if(q.f){campLight.intensity*=1-on*(1-w);campLight.color.set(live.fire)}else{campLight.position.set(q.x,q.y+q.lift,q.z);campLight.color.set(q.ice?ICE:0xff8f38);campLight.intensity=38*q.big*w*on}
for(let i=0;i<LAMPS;i++){let q=all[i],a=spillU.lampP.value[i];if(!q){a.set(0,-50,0,0);spillU.lampK.value[i]=0;continue}
let k=on*smooth(42,28,q.d)*(all[LAMPS]?smooth(0,3,all[LAMPS].d-q.d):1);a.set(q.x,q.y,q.z,k*(q.f?.6+.08*sin(t*11+q.x):q.ice?.45:1));spillU.lampK.value[i]=k*(q.f||q.ice?.5:1)*(i?1:1-w);spillU.lampI.value[i]=q.ice||0}
warmRain(on)}
let dampAt=0
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
let pose0=cameraPose
cameraPose=()=>{if((nightOn()&&!!worldKit)!==shown)setMood()
// akşam ve sabah TURN saniye sürer; bu harita görünmüyorken saat ilerlediyse beklemeden yetişir
let gap=t-seen;seen=t;if(!shown||gap>5||gap<0)dark=nightGoal();else dark+=Math.max(-gap/TURN,Math.min(gap/TURN,nightGoal()-dark))
if(shown)mixMood(dark)
pose0();if(!shown||!mood||!shots3)return
applyMood();let on=lit=smooth(.3,.75,dark);globalThis.roadLamps?.tick(on)
if(LITE)return phoneLamps(on)
let u=U(),far=a=>Math.hypot(a.x-P.x,a.z-P.z),near=homes.map(a=>({a,d:far(a),k:0,f:1})).concat(on>0?heads.map(a=>({a,d:far(a),k:1})):[]).sort((a,b)=>a.d-b.d),edge=near[REAL]?.d??99
// sıradan çıkan lamba sönerek çıkar, ışık bir anda atlamaz; söndüğü kadarını son geçişteki ucuz aydınlatma tamamlar
lamps.forEach((l,i)=>{let n=near[i];if(!n){l.intensity=0;return}let w=smooth(0,5,edge-n.d);l.position.copy(n.a);l.distance=n.f?6:13;l.decay=n.f?2:1.5;l.color.set(n.f?live.fire:n.a.ice?ICE:0xff8f38);if(n.f)n.k=.4*(1-w)
if(n.f)l.intensity=(15+sin(t*13+i)*2)*w;else{n.k=1-w;l.position.y+=n.a.lift;l.intensity=36*n.a.big*w*on*(1+.03*sin(t*9+n.a.x))}})
let fires=campFires.map(a=>({a:{x:a.x,y:.75,z:a.z},d:far(a),k:.6,f:1})).sort((a,b)=>a.d-b.d);if(fires[0])fires[0].k=0
let all=near.concat(fires).sort((a,b)=>a.d-b.d),n=LAMPS
for(let i=0;i<n;i++){let q=all[i];if(!q){spillU.lampP.value[i].set(0,-50,0,0);spillU.lampK.value[i]=0;continue}
let w=on*smooth(46,32,q.d)*(all[n]?smooth(0,3,all[n].d-q.d):1);spillU.lampP.value[i].set(q.a.x,q.a.y,q.a.z,w*(q.f?.6+.08*sin(t*11+q.a.x):q.a.ice?.45:1));spillU.lampK.value[i]=q.k*w*(q.a.ice?.5:1);spillU.lampI.value[i]=q.a.ice||0}
u.night.value=on;if(hqOn())rimInk.set([1.1+.4*dark,1.45,1.95+.35*dark,.05+.15*dark])
warmRain(on)}
// yağmur damlaları lamba ışığını alır
function warmRain(on){if(sleet?.visible){let r=sleet.material.uniforms;r.c.value.lerp(DAYRAIN.set(0xd8c8d8),on);r.c2.value.lerp(DAYRAIN.set(0xffc58a),on);r.alpha.value+=(.5-r.alpha.value)*on}
// kar gece ay ışığında soluk mavi, yağmur gibi turuncuya dönmez
if(flakes?.visible){let r=flakes.material.uniforms;r.c.value.lerp(DAYRAIN.set(0x8f9cc4),on);r.c2.value.lerp(DAYRAIN.set(0xc3c6d6),on);r.alpha.value+=(.75-r.alpha.value)*on}}
}
