// Bosslar baştan yolun sonunda durur: yaratık kesmek gerekmez, isteyen gidip bakar ya da erken dövüşür.
// Oyuncunun kendi yolundaki boss gerçektir. Öbür yolların sonundaki (kapısı kilitli olanlar da) dövüşmeyen bir figürdür.
// Büyük haritanın dışındaki kısa yollarda (Sv. 41+) yalnız o yolun bossu vardır.
// Sıra beklemeden kesilen boss REST saniye sonra döner; yolu temizleyen oyuncuya hemen gelir (D.boss).
const STAND={on:true,rest:120,far:12,side:3.4}
if(globalThis.worldRoads){let Y=worldRoads,fig={},gone={},wait=0,endAt=[],endOf=null,had=null
const atEnd=i=>{if(endOf!==Y.legs){endOf=Y.legs;endAt=[]}return endAt[i]??=(()=>{let l=Y.legs[i],q=l.way.find(q=>q.s>=l.road)||l.way.at(-1),p=new V(q.x,0,q.z)
// sıradaki yol burada başlıyorsa boss yolun kenarında durur, oyuncu içine doğmasın
if(Y.legs.some((m,j)=>j!=i&&Math.hypot(m.way[0].x-p.x,m.way[0].z-p.z)<5))for(let k of [1,-1]){let x=p.x+cos(q.h)*STAND.side*k,z=p.z+sin(q.h)*STAND.side*k;if(worldInfo().edge(x,z)<.3){p.set(x,0,z);break}}
return p})()}
const here=()=>inWorld()?Y.leg:'z'+D.z,busy=()=>inWorld()&&(Y.done||!Y.legs.length)
const away=i=>Math.hypot(atEnd(i).x-P.x,atEnd(i).z-P.z),resting=i=>gone[i]>t
const drop=i=>{let f=fig[i];if(!f)return;f.removeFromParent();f.rig.skel.dispose();delete fig[i]}
function make(i){let e=bossFigure(bosses[Y.zoneOf(i)]);if(!e)return;e.position.copy(atEnd(i));S.add(e);e.was.copy(e.position);e.sign=bosses[Y.zoneOf(i)];e.zone=Y.zoneOf(+i);fig[i]=e}
globalThis.standing=()=>Object.values(fig)
function stand(){if(had!==Y.legs){for(let i in fig)drop(i);gone={};had=Y.legs} // öbür büyük haritaya geçildi
for(let i in fig)if(!inWorld()||i==Y.leg||resting(i)||away(i)>sight()+STAND.far+15)drop(i)
if(inWorld())for(let i=0;i<Y.legs.length;i++)if(i!=Y.leg&&!fig[i]&&!resting(i)&&away(i)<sight()+STAND.far)make(i)
if(dg||D.boss||dummies||busy())return;let b=en.find(e=>e.b),k=here(),d=inWorld()?away(k):P.distanceTo(trail.at(-1))
if(!b){if(d<sight()+STAND.far&&!resting(k))spawn(true,true)}
else if(d>sight()+STAND.far+15&&b!==target){remove(b.warn);remove(b);en.splice(en.indexOf(b),1)}}
// başka bir açık yolun bossuna vurulunca o yola geçilir ve gerçek boss figürün yerini alır
function challenge(){if(afk||dg||!inWorld()||Y.done||target||en.some(e=>dist(e)<6))return;for(let i in fig){let z=Y.zoneOf(+i);if(dist(fig[i])<6&&z<=D.open&&!lvGap(z)){Y.setLeg(+i);stand();target=en.find(e=>e.b)||null;return}}}
let tick0=gateTick,mobs0=mobs,near0=nearest,hurt0=hurt,spawn0=spawn,attack0=attack
spawn=(b,...a)=>{spawn0(b,...a);if(b&&!dg&&!dummies&&inWorld()){let e=en.at(-1);e.position.copy(atEnd(Y.leg));e.home.copy(e.position);e.was?.copy(e.position)}}
attack=i=>{challenge();return attack0(i)}
gateTick=d=>{tick0(d);if(STAND.on&&(wait-=d)<0){wait=.4;stand()}}
mobs=d=>{mobs0(d);for(let i in fig){let e=fig[i];e.visible=e.position.distanceTo(C.position)<S.fog.far+3;if(!e.visible)continue;let l=dist(e);if(l<16&&l>.5)walk(e,P,0);poseFoe(e,d)}}
// otomatik av ve yön oku bossa sırası gelince gider
nearest=()=>{if(!D.boss&&!dg&&en.some(e=>e.b)){let l=en.filter(e=>!e.b||!afk&&dist(e)<9);if(l.length)return l.sort((a,b)=>dist(a)-dist(b))[0]}return near0()}
hurt=(e,...a)=>{let n=here(),big=e?.b&&!dg,r=hurt0(e,...a);if(big&&!en.includes(e))gone[n]=t+STAND.rest;return r}}
