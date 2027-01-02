// GM (test) modu: açıkken kayıt yapılmaz; kapatınca sayfa yenilenir ve normal kayıt geri gelir
let gm=false,god=false
openMine=()=>{}
const gmBtn=document.createElement('button');gmBtn.id='gmBtn';gmBtn.textContent='GM';$('dock').append(gmBtn)
const realDamage=damage;damage=n=>{if(!god)realDamage(n)}
function gmMenu(){tab=-1;panel.classList.remove('wide','offer');asking=false;panel.hidden=false;hold=false;joy=[0,0];keys={}
document.querySelector('.title strong').textContent='GM modu';document.querySelector('nav').innerHTML=''
const b=(t,c)=>'<button onclick="'+c+'">'+t+'</button> '
document.querySelector('article').innerHTML='<small>Burada yaptıkların normal kaydını değiştirmez. · Sürüm 191</small>'
+'<h2>Seviye '+D.lv+'</h2>'+[1,10,20,30,40,50,60].map(n=>b(n,'gmLevel('+n+')')).join('')+b("Seviye atla (kutlamayla)","gmUp()")+b('Her şeyi fulle','gmFull()')
+'<h2>Kıyafet · '+scoreText()+'</h2>'+b('Common giy','gmWear(0)')+b('Rare giy','gmWear(1)')+b('Epic giy','gmWear(2)')+TIERS.map(t=>b('Tier '+t[1]+' tam takım giy',"gmSet('"+t+"')")).join('')+TIERS.map(t=>b('Yalnız Tier '+t[1]+' takı giy',"gmJewel('"+t+"')")).join('')+TIERS.map(t=>b('Yalnız Tier '+t[1]+' silah ve kalkan giy',"gmWeapon('"+t+"')")).join('')+b('Hepsini çıkar','gmWear(-1)')
+dummyMenu(b)+'<h2>Harita</h2>'+area.slice(0,ZONES).map((a,i)=>b(a,'gmGo('+i+')')).join('')
+(R.isWebGLRenderer?'<h2>Kurt Geçidi haritası</h2>'+(openWorld?b('Eski yola dön',"setShow('world');closeMenu()")+b(isRich()?'Düz görünüme geç':'Kabartılı görünüme geç','richWorld(!isRich())'):b('Yeni haritaya geç',"setShow('world');closeMenu()"))+b('FPS göster / gizle','showFps()')+b('Hız testi (yarım dakika)','hizTesti()'):'')+'<h2>Hava</h2>'+b('Yağış başlat','wetForce=1;closeMenu()')+b('Yağışı durdur','wetForce=-1;closeMenu()')+b('Kendi haline bırak','wetForce=0;closeMenu()')
+'<h2>Gece ve gündüz (ilk harita)</h2>'+b('Gece yap','nightForce=1;closeMenu()')+b('Gündüz yap','nightForce=-1;closeMenu()')+b('Kendi haline bırak','nightForce=0;closeMenu()')
+'<h2>Meslek</h2>'+b('Öğreticiyi baştan başlat','gmCraft(0)')+b('Meslekleri öğrenilmiş yap','gmCraft(1)')+b('Meslekleri 45 yap (banka)','gmCraft(5)')+b('Kazma ve makası bir kademe yükselt','gmCraft(6)')+b('Maden, bitki ve kit ver','gmCraft(2)')+b('Ekipmanı kır','gmCraft(3)')+b('Köye git','gmCraft(4)')+'<h2>Zindan</h2>'+b('Zindana gir','gmDungeon()')+b('Boss aşamasına atla','gmDgBoss()')+b('T0 bossuna git','gmT0()')+b('T1 bossuna git','gmT1()')+b('T2 set bossuna git',"gmT1('t2')")+b('T2 silah bossuna git',"gmT1('t2w')")+b('T2 takı bossuna git',"gmT1('t2j')")+b('Dünya haritası','openMap()')+b('Ruh bosslarının hepsini aç','SOULS.forEach((s,i)=>D[\'s\'+(i+1)]||=1);gmDone()')+b('Kül Kulesi','openTower()')+b('Kulenin bütün katlarını aç','D.kule=TOWN;gmDone()')+b('Günlük kule ödülünü yenile','D.kuleD.n=0;gmDone()')+b('Günlük AFK T2 hakkını yenile','D.t2D=null;gmDone()')+'<h2>Nöbetçi ve Tier 0</h2>'+b('6 nöbetçiyi fulle','gmGhosts()')+b('2 nöbetçi (donanımlı)','gmGhost2()')+b('Nöbetçileri sil','gmNoGhosts()')+b('+100 ruh özü','D.ess+=100;gmDone()')+b('+100 Kül Amblemi','D.em+=100;gmDone()')+b('+100 Kor Amblemi','D.em1+=100;gmDone()')+b('+100 Alev Amblemi','D.em2+=100;gmDone()')+b('Yan ve doğ','D.lv=60;burn();gmDone()')+b('Satıcı','menu(7)')+'<h2>Diğer</h2>'+b('+1000 altın','D.g+=1000;gmDone()')+b('+1 milyon altın','D.g+=1e6;gmDone()')+b('Boss çağır','gmBoss()')+b('Ölümsüzlük: '+(god?'açık':'kapalı'),'god=!god;gmMenu()')
+'<hr>'+b('Sıfırla','gmReset()')+b('GM modunu kapat','location.reload()')}
function gmDone(){if(talPoints()<0)D.tal=TAL0();syncPets();rally();D.h=max();styleHero();hud();gmMenu()}
function gmLevel(n){D.lv=n;D.xp=0;if(statPoints()<0)D.st=ST0();if(skPoints()<0)D.sk={...SK0};gmDone()}
function gmUp(){if(D.lv<60){closeMenu();started=true;exp(need()-D.xp)}}
function gmWear(r){let k=curCls()||jobOf();D.gear=GEARS.map(j=>r<0?{s:typeOf(j),v:0,r:0,tier:1}:asCls(mkItem(r,typeOf(j),D.lv,1),k));gmDone()}
function gmGo(z){if(dg)dgLeave();D.open=Math.max(D.open,z);const d=danger;danger=()=>0;if(z!=D.z){travel(z)}danger=d;gmDone()}
function gmDungeon(){if(dg)dgLeave();D.lv=Math.max(DG.lv,D.lv);D.dg.n=0;D.dg.run=null;D.h=max();dgEnter()}
function gmT1(k='t1'){if(dg)dgLeave();D.lv=60;D[k]=Math.max(1,D[k]||0);syncPets();gmNeed(k);D.h=max();roomEnter(k)}
function gmGhost2(){gmGhosts();D.spirits.length=2;D.slots=2;syncGhosts();gmDone()}
function gmWeapon(t){let k=curCls()||jobOf();D.lv=60;D.gear=D.gear.map(a=>WEAPON[a.s]?setItem(t,a.s,k):a);gmDone()}
function gmJewel(t){let k=curCls()||jobOf();D.lv=60;D.gear=D.gear.map(a=>JEWEL[a.s]?setItem(t,a.s,k):a);gmDone()}
// odanın istediği kadar nöbetçi yoksa ekle
function gmNeed(k){let n=ROOM[k].ghosts||0;if(ghostOn().length>=n)return;let own=D.spirits.slice();gmGhosts();D.spirits=[...own,...D.spirits.filter(x=>!own.includes(x))].slice(0,Math.max(n,own.length));D.slots=Math.max(n,own.length);syncGhosts()}
function gmT0(){if(dg)dgLeave();D.lv=60;D.t0=Math.max(1,D.t0);syncPets();gmNeed('t0');D.h=max();roomEnter('t0')}
// 13 yuvanın hepsi
function gmSet(t='T0'){let k=curCls()||jobOf();D.lv=60;D.gear=GEARS.map(j=>setItem(t,typeOf(j),k));gmDone()}
function gmGhosts(){D.slots=6;D.births=Math.max(6,D.births);while(D.spirits.length<6)D.spirits.push({n:'Nöbetçi '+(D.spirits.length+1),gear:[]});for(let x of D.spirits)x.gear=GEARS.map(typeOf).map(s=>T0SET.some(q=>q.s==s)?t0Item(s):mkItem(2,s,60,1));syncGhosts();gmDone()}
function gmNoGhosts(){D.slots=1;D.births=0;D.spirits=[];syncGhosts();gmDone()}
function gmFull(){D.lv=60;D.xp=0;D.births=Math.max(6,D.births);D.tal=TAL.map(x=>x.m);D.st=[20,20,20,0,0];for(let i in D.sk)D.sk[i]=SKMAX;D.pack=[60,60,60];gmSet()}
function gmDgBoss(){if(!dg)gmDungeon();gmBoss()}
function gmBoss(){if(inWorld())Object.assign(chain(),{i:6,n:0});if(D.boss&&en.some(e=>e.b))return;for(let e of en){remove(e.warn);remove(e)}en=[];D.boss=true;D.count=campEnds().at(-2);wave();closeMenu()}
function gmReset(){if(dg)dgLeave();SOULS.forEach((s,i)=>delete D['s'+(i+1)]);TOWBOSS.forEach((s,i)=>delete D['k'+(i+1)]);D.kule=0;D.kuleT={};D.kuleD={day:'',n:0};D.t2D=null;Object.assign(D,{lv:1,xp:0,g:0,up:0,stash:[],dolap:{},tal:TAL0(),st:ST0(),sk:{...SK0},pack:[1,0,0],won:[0,0,0,0,0,0],qp:[0,0,0,0,0,0],tasks:{},av:{},leg:0,dg:{day:'',n:0,run:null,done:0},incoming:{},prof:null,em:0,em1:0,em2:0,t2:0,t2j:0,t2w:0,ess:0,t0:0,t1:0,spirits:[],slots:1,births:0,found:{}});syncGhosts();D.boss=false;D.count=0
D.gear=freshGear();gmGo(0);D.open=0;gmDone()}
gmBtn.onclick=()=>{if(!gm){save();gm=true;save=()=>{};gmBtn.classList.add('on')}started=true;gmMenu()}
