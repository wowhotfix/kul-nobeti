// Gece-gündüz döngüsü: yüksek grafikle birlikte açılır, yani yalnız bilgisayarda ve NIGHTS içindeki haritalarda. Gece yol boyu sokak lambaları, ışığın siste dağılması ve ıslak zeminde uzayan yansıma.
// Işık huzmesi, uzak lambaların aydınlatması ve yansıma light.js'teki son geçişte, lampP listesinden hesaplanır.
const NIGHTS={0:{sun:0x93a0e6,power:1.35,from:[-.62,.62,-.48],sky:0x6a64a6,earth:0x33231f,fill:.9,fog:[.026,.017,.036],glow:[.5,.46,.85],back:0x120d19,fire:0xff8a35}}
// bir tur 10 dakika: gündüz 5, akşam yarım, gece 4, sabah yarım dakika. Saat gerçek zamandan okunur, menüde de ilerler
const DAY=300,TURN=30,NIGHT=240
// GM menüsünden 1 gece, -1 gündüz, 0 kendi halinde
let nightForce=0
const nightGoal=()=>{if(nightForce)return+(nightForce>0);let s=Date.now()/1000%(DAY+TURN+NIGHT+TURN);return+(s>=DAY&&s<DAY+TURN+NIGHT)}
const nightOn=()=>!!globalThis.hqReady&&hqOn()&&!!NIGHTS[D.z]&&!moodOff
// light.js bölgenin rengini seçerken sorar
globalThis.nightMood=()=>null
if(!LITE&&R.isWebGLRenderer){
const LAMPGAP=12.5,REAL=4,U=()=>shots3.mix.uniforms
let posts=null,heads=[],shown=false,dark=null,seen=0,live={}
const ironMat=new T.MeshLambertMaterial({color:0x24232a}),glassMat=new T.MeshBasicMaterial({color:new T.Color(5.2,2.9,1.05)})
// yalnız oyuncuya en yakın lambalar gerçek ışık verir; ışıklar yol boyunca lambadan lambaya geçer
const beams=Array.from({length:REAL},()=>new T.PointLight(0xff8f38,0,13,1.5))
// demir direk, yola uzanan kol ve asılı fener; kol +x yönüne bakar
function postShape(){let cyl=(a,b,h,x,y,n=8)=>new T.CylinderGeometry(a,b,h,n,1).translate(x,y,0),box=(w,h,d,x,y,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
let iron=[cyl(.2,.27,.2,0,.1),cyl(.11,.17,.32,0,.36),cyl(.055,.08,2.75,0,1.8),cyl(.1,.1,.07,0,1.25),cyl(.1,.07,.09,0,3.2),cyl(0,.07,.24,0,3.36),box(.86,.06,.06,.42,3.02),new T.BoxGeometry(.6,.045,.045).rotateZ(.72).translate(.24,2.78,0),cyl(.012,.012,.16,.78,2.93,5),
cyl(.05,.25,.17,.78,2.79,4).rotateY(0),cyl(.17,.12,.06,.78,2.25,4)]
for(let [x,z] of [[.17,0],[-.17,0],[0,.17],[0,-.17]])iron.push(box(.028,.44,.028,.78+x,2.49,z))
return[joined(iron),joined([cyl(.14,.105,.4,.78,2.49,4)])]}
function plantPosts(){heads=[];let list=[],m=new T.Matrix4,q=new T.Quaternion,up=new V(0,1,0)
for(let i=0,s=17;s<ROAD+4;s+=LAMPGAP,i++){let a=along(Math.min(ROAD,s)),h=heading(s);
// taşın, kapının ya da kampın içine denk gelirse karşı kenara geçer
let free=k=>{let x=a.x+cos(h)*k*3.1,z=a.z+sin(h)*k*3.1;return obstacles.every(o=>Math.hypot(o.x-x,o.z-z)>o.r+.7)&&land.children.every(o=>o.isInstancedMesh||Math.hypot(o.position.x-x,o.position.z-z)>1.5)&&{x,z,k}}
let p=free(i%2?1:-1)||free(i%2?-1:1);if(!p)continue
let turn=pi-h+(p.k<0?pi:0);list.push(m.clone().compose(new V(p.x,0,p.z),q.setFromAxisAngle(up,turn),new V(1,1,1)));heads.push(new V(.78,2.49,0).applyMatrix4(list.at(-1)))}
posts?.forEach(o=>{o.removeFromParent();o.dispose()});let shape=postShape.made??=postShape()
posts=shape.map((g,i)=>{let o=new T.InstancedMesh(g,i?glassMat:ironMat,list.length);list.forEach((x,j)=>o.setMatrixAt(j,x));o.computeBoundingSphere();S.add(o);return o})}
const ca=new T.Color,cb=new T.Color,blend=(a,b,k)=>ca.set(a).lerp(cb.set(b),k).getHex(),line=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),DAYRAIN=new T.Color,glassDay=new T.Color(.16,.13,.1),glassNight=glassMat.color.clone()
// gündüz ile gece arasındaki renk; akşam ve sabah güneş kızıllaşır
function mixMood(k){let a=MOODS[D.z],b=NIGHTS[D.z],red=4*k*(1-k);Object.assign(live,a);for(let q of ['sky','earth','back','fire'])live[q]=blend(a[q],b[q],k);live.sun=blend(blend(a.sun,b.sun,k),0xff7a3c,red*.6)
for(let q of ['fog','glow'])live[q]=line(a[q],b[q],k);live.fog=line(live.fog,[.12,.062,.06],red*.45);for(let q of ['power','fill'])live[q]=a[q]+(b[q]-a[q])*k;return live}
function applyMood(){sun.color.set(live.sun);sky.color.set(live.sky);sky.groundColor.set(live.earth);sky.intensity=live.fill;S.background.set(live.back);S.fog.color.copy(S.background);U().fogC.value.set(...live.fog);shots3.glowC.value.set(...live.glow)}
globalThis.nightMood=()=>nightOn()?mixMood(dark??=nightGoal()):null
let set0=setMood;setMood=()=>{let on=nightOn()&&!!worldKit;shown=on;if(on){plantPosts();for(let l of beams)S.add(l)}else{posts?.forEach(o=>o.removeFromParent());for(let l of beams)l.removeFromParent()}
set0();if(shots3&&!on)U().night.value=0}
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
let pose0=cameraPose
cameraPose=()=>{if((nightOn()&&!!worldKit)!==shown)setMood()
// akşam ve sabah TURN saniye sürer; bu harita görünmüyorken saat ilerlediyse beklemeden yetişir
let gap=t-seen;seen=t;if(!shown||gap>5||gap<0)dark=nightGoal();else dark+=Math.max(-gap/TURN,Math.min(gap/TURN,nightGoal()-dark))
if(shown)mixMood(dark)
pose0();if(!shown||!mood||!shots3)return
applyMood();let on=smooth(.3,.75,dark);glassMat.color.copy(glassDay).lerp(glassNight,on)
let u=U(),far=a=>Math.hypot(a.x-P.x,a.z-P.z),near=heads.map(a=>({a,d:far(a),k:1})).sort((a,b)=>a.d-b.d),edge=near[REAL]?.d??99
// sıradan çıkan lamba sönerek çıkar, ışık bir anda atlamaz; söndüğü kadarını son geçişteki ucuz aydınlatma tamamlar
beams.forEach((l,i)=>{let n=near[i];if(!n){l.intensity=0;return}let w=smooth(0,5,edge-n.d);n.k=1-w;l.position.copy(n.a);l.position.y-=.3;l.intensity=36*w*on*(1+.03*sin(t*9+n.a.x))})
let fires=campFires.map(a=>({a:{x:a.x,y:.75,z:a.z},d:far(a),k:.6,f:1})).sort((a,b)=>a.d-b.d);if(fires[0])fires[0].k=0
let all=near.concat(fires,lamps.map(l=>({a:{x:l.position.x,y:1.75,z:l.position.z},d:far(l.position),k:0,f:1}))).sort((a,b)=>a.d-b.d),n=u.lampP.value.length
for(let i=0;i<n;i++){let q=all[i];if(!q){u.lampP.value[i].set(0,-50,0,0);u.lampK.value[i]=0;continue}
let w=on*smooth(46,32,q.d)*(all[n]?smooth(0,3,all[n].d-q.d):1);u.lampP.value[i].set(q.a.x,q.a.y,q.a.z,w*(q.f?.6+.08*sin(t*11+q.a.x):1));u.lampK.value[i]=q.k*w}
u.night.value=on;rimInk.set([1.1+.4*dark,1.45,1.95+.35*dark,.05+.15*dark])
// yağmur damlaları lamba ışığını alır
if(sleet?.visible){let r=sleet.material.uniforms;r.c.value.lerp(DAYRAIN.set(0xd8c8d8),on);r.c2.value.lerp(DAYRAIN.set(0xffc58a),on);r.alpha.value+=(.5-r.alpha.value)*on}}
}
