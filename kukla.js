// GM modundaki dövüş denemesi: ölmeyen, saldırmayan, yerinden oynamayan kuklalar. Vuruş, beceri ve tepkiler gerçek düşmandaki gibi işler.
// tür: [ad, boss mu, görünüş (0: kurt), boy, küçük boss mu]
const DUMMY={kurt:['Kurt',false,0,.77],iskelet:['İskelet',false,['minion',0xffffff],.81],savasci:['Zırhlı savaşçı',false,['warrior',0xc3b4da],.9],balcik:['Balçık',false,['slime',0x5fd6c0],.9],mini:['Küçük boss',false,['rogue',0xff9ae0],1.3,true],boss:['Boss',true,['warrior',0xff8a78],1.5],ejder:['Ejder boss',true,['dragon',0xff7a4d],1.6]}
let dummies='',dummySlow=1,dummyStop=true,dummyTrail=true,dummyPets=true,dummySkill=true,dummyLog=[],dummyBox=null
function dummyMenu(b){return classMenu(b)+'<h2>Dövüş denemesi</h2><small>Ölmeyen kuklalar. Onlar sana vurmaz.</small><br>'+Object.keys(DUMMY).map(k=>b(DUMMY[k][0],"dummySet('"+k+"')")).join('')+b('4’lü kurt grubu',"dummySet('kurt',4)")+b('6’lı kurt grubu',"dummySet('kurt',6)")+b('Karışık grup',"dummySet('karma')")+(dummies?b('Kuklaları kaldır','dummyEnd()'):'')
+'<br>'+b('Hız: '+(dummySlow<1?'¼ ağır çekim':'normal'),'dummySlow=dummySlow<1?1:.25;gmMenu()')+b('Vuruş duraksaması: '+(dummyStop?'açık':'kapalı'),"feelSwitch('stop',dummyStop=!dummyStop);gmMenu()")+b('Kılıç izi: '+(dummyTrail?'açık':'kapalı'),"feelSwitch('trail',dummyTrail=!dummyTrail);gmMenu()")+b('Petler: '+(dummyPets?'açık':'gizli'),'dummyPets=!dummyPets;gmMenu()')+b('AFK beceri: '+(dummySkill?'açık':'kapalı'),'dummySkill=!dummySkill;gmMenu()')}
function clearFoes(){for(let e of en){remove(e.warn);remove(e)}en=[];target=dest=null}
function dummySet(kind,n=1){if(dg)dgLeave();clearFoes();dummies=kind;dummyLog=[];D.boss=false
let list=kind=='karma'?['iskelet','kurt','balcik','savasci']:Array(n).fill(kind),boss=DUMMY[kind]?.[1],far=arm().far?arm().test:boss?1.9:1.6,face=hero.rotation.y
list.forEach((k,i)=>{let [name,b,look,size,mini]=DUMMY[k],had=dressFoe,keep=slotNow
dressFoe=()=>{};slotNow={camp:look?1:0,at:P.clone(),s:0};try{spawn(b,true)}finally{dressFoe=had;slotNow=keep}
let e=en.at(-1),a=face+(list.length>1?(i-(list.length-1)/2)*.62:0),r=far+(list.length>1?.35:0);e.look=look;e.mini=!!mini;e.dummy=name;dressFoe(e);e.scale.setScalar(size)
e.position.set(P.x+sin(a)*r,0,P.z+cos(a)*r);e.rotation.y=a+pi;e.home.copy(e.position);e.spot=[e.position.x,e.position.z,e.rotation.y];e.hp=e.max=1e12;if(e.was)e.was.copy(e.position)})
hud();closeMenu();toast('Kukla hazır · Boşluk ile vur, 1-5 ile beceri dene')}
function dummyEnd(){dummies='';dummyLog=[];clearFoes();if(dummyBox)dummyBox.hidden=true;go(D.z)}
// ekrana gerçekten çizilen kare sayısı, bir saniyelik ortalama
let fpsNow=0,fpsN=0,fpsAt=0
{let pose0=cameraPose;cameraPose=()=>{pose0();if(!dummies)return;let now=performance.now();fpsN++;if(now-fpsAt>1000){if(now-fpsAt<1600)fpsNow=Math.round(fpsN*1000/(now-fpsAt));fpsN=0;fpsAt=now}}}
{let mobs0=mobs,hurt0=hurt,wave0=wave,fill0=fillRoad,flow0=timeFlow,comp0=companions,pick0=afkPick,go0=go
timeFlow=d=>flow0(d*(gm?dummySlow:1))
wave=()=>{if(!dummies)wave0()};fillRoad=()=>{if(!dummies)fill0()}
go=(...a)=>{dummies='';if(dummyBox)dummyBox.hidden=true;return go0(...a)}
afkPick=()=>gm&&!dummySkill?0:pick0()
companions=d=>{let off=gm&&!dummyPets;for(let o of pets)if(off)o.visible=false;else if(o.hidden0)o.visible=true;for(let o of pets)o.hidden0=off;if(!off)comp0(d)}
hurt=(e,n,p)=>{let was=e.hp;hurt0(e,n,p);if(e.dummy&&e.hp<was){dummyLog.push([t,was-e.hp,!p]);e.hp=e.max}}
// kuklalar oyunun düşman kurallarından geçmez: yalnız duruşları ve can çubukları işler
mobs=d=>{if(!dummies)return mobs0(d);let list=en;en=[];mobs0(d);en=list
for(let e of en){e.flash=(e.flash||0)-d;e.cd=e.cdWas=9;e.position.set(e.spot[0],0,e.spot[1]);e.rotation.set(0,e.spot[2],0);e.bar.rotation.y=yaw-e.rotation.y;e.bar.scale.x=1;if(e.rig)poseFoe(e,globalThis.foeHeld?.(e)?0:d)}
if(!dummyBox){dummyBox=document.createElement('div');dummyBox.id='dummyBox';document.body.append(dummyBox)}
dummyBox.hidden=false;while(dummyLog.length&&t-dummyLog[0][0]>10)dummyLog.shift();let own=0,pets_=0;for(let [,n,me] of dummyLog)me?own+=n:pets_+=n
let s=Math.max(1,Math.min(10,dummyLog.length?t-dummyLog[0][0]:1)),x='Saniyede hasar · sen <b>'+Math.round(own/s).toLocaleString('tr')+'</b> · petler <b>'+Math.round(pets_/s).toLocaleString('tr')+'</b>'+(fpsNow?' · FPS <b>'+fpsNow+'</b>':'');if(dummyBox.was!=x)dummyBox.innerHTML=dummyBox.was=x}}
