// Dünya haritası (M): Kül, Kor ve Alev Adası (Tier 0, 1, 2 bossları) ile Ruhlar Kıtası. Buradaki bossların bölgede kapısı yoktur, haritadan girilir.
// Ruh bossları: 1-5 tam Tier 0, 6-10 tam Tier 1, 11-15 tam Tier 2 setle rahat dönülecek şekilde ölçüldü.
// n: ad, hp ve hit: ROOM ile aynı ölçek, x/y: haritadaki yer (1000 x 600)
const SOULS=[
{n:'Solgun Yankı',hp:700,hit:1,x:455,y:500},{n:'Mezar Fısıltısı',hp:860,hit:1.1,x:535,y:530},{n:'Zincirli Ruh',hp:1020,hit:1.2,x:615,y:500},{n:'Yitik Gözcü',hp:1190,hit:1.3,x:690,y:535},{n:'Ağıt Anası',hp:1380,hit:1.4,x:775,y:505},
{n:'Kemik Rahip',hp:2620,hit:1.5,x:860,y:460},{n:'Sis Biçici',hp:3200,hit:1.6,x:790,y:405},{n:'Gece Yası',hp:3790,hit:1.7,x:700,y:425},{n:'Kara Fener',hp:4310,hit:1.8,x:610,y:390},{n:'Ruh Zindancısı',hp:4900,hit:1.9,x:520,y:350},
{n:'Boşluk Avcısı',hp:7580,hit:2.1,x:560,y:265},{n:'Kefen Şövalyesi',hp:9440,hit:2.3,x:650,y:290},{n:'Solmuş Kral',hp:11240,hit:2.5,x:745,y:300},{n:'Sessizlik',hp:13040,hit:2.7,x:830,y:245},{n:'Ruh Yiyen',hp:12950,hit:3,x:745,y:165}]
const SOULBAND=[{set:'T0',ink:'#8ff0c4'},{set:'T1',ink:'#8fb8ff'},{set:'T2',ink:'#d08bff'}],bandOf=l=>Math.floor((l-1)/5)
SOULS.forEach((s,i)=>{let l=i+1,b=bandOf(l);ROOM['s'+l]={name:'Ruhlar Kıtası',boss:s.n,z:6+i%4,hp:s.hp,hit:s.hit,soul:l,souls:b+1,ess:0,drop:0,tier:'Sv. '+l+' ruh',rage:180,ghosts:b?2:0,ink:SOULBAND[b].ink,map:1,x:s.x,y:s.y}})
for(let [k,x,y] of [['t2',110,145],['t2w',200,145],['t2j',290,145],['t1',200,325],['t0',200,500]])Object.assign(ROOM[k],{map:1,x,y})
const mapKeys=()=>Object.keys(ROOM).filter(k=>ROOM[k].map)
// girilemiyorsa nedeni, girilebiliyorsa boş
function roomLock(k){let R=ROOM[k]
if(D.lv<60)return '60. seviyede açılır'
if(R.floor>1&&D.kule<R.floor-1)return 'Önce '+(R.floor-1)+'. kat geçilmeli'
if(R.soul>1&&!D['s'+(R.soul-1)])return 'Önce '+ROOM['s'+(R.soul-1)].boss+' yenilmeli'
return ghostOn().length<(R.ghosts||0)?R.ghosts+' aktif nöbetçi gerekli':''}
let mapSel=''
const soulTop=()=>{let l=1;while(l<15&&D['s'+l])l++;return 's'+l}
function openMap(){menu(8);let box=$('worldBox'),R=ROOM[mapSel];if(box)box.scrollLeft=box.scrollWidth*R.x/1000-box.clientWidth/2}
function mapPick(k){let left=$('worldBox').scrollLeft;mapSel=k;menu(8);$('worldBox').scrollLeft=left}
function mapNode(k){let R=ROOM[k],lock=roomLock(k),won=D[k]>0
return '<button class="node '+(R.soul?'':'big ')+(lock?'shut ':won?'won ':'new ')+(mapSel==k?'sel':'')+'" style="left:'+R.x/10+'%;top:'+R.y/6+'%;--t:'+R.ink+'" aria-label="'+R.boss+'" onclick="mapPick(\''+k+'\')">'+(R.soul||{t0:'T0',t1:'T1',t2:symbols[1],t2j:symbols[4],t2w:symbols[0]}[k])+'</button>'}
function worldArt(){let line=SOULS.map(s=>s.x+' '+s.y).join('L'),hill=(x,y,c)=>'<path d="M'+(x-22)+' '+(y+14)+'L'+x+' '+(y-20)+'L'+(x+22)+' '+(y+14)+'Z" fill="'+c+'"/><path d="M'+(x-8)+' '+(y-8)+'L'+x+' '+(y-20)+'L'+(x+8)+' '+(y-8)+'L'+x+' '+(y-3)+'Z" fill="#fff5"/>'
return '<svg viewBox="0 0 1000 600" aria-hidden="true"><defs><radialGradient id="sea"><stop offset="0" stop-color="#17405a"/><stop offset="1" stop-color="#071522"/></radialGradient><linearGradient id="soul" x2="0" y2="1"><stop offset="0" stop-color="#4b3472"/><stop offset=".55" stop-color="#2f3b66"/><stop offset="1" stop-color="#28564f"/></linearGradient></defs><rect width="1000" height="600" fill="url(#sea)"/>'
+[60,150,240,330,420,510].map((y,i)=>'<path d="M'+(i%2*40)+' '+y+'q25 -10 50 0t50 0M'+(350+i%3*14)+' '+(y+30)+'q14 -7 28 0t28 0" fill="none" stroke="#8fd0ff22" stroke-width="3"/>').join('')
+[[135,'#7a2026','#3a0f16','#ff6b5e'],[325,'#7d431a','#3b1d0b','#ffa95c'],[500,'#77622a','#352a10','#ffe08a']].map(([y,a,b,c],i)=>'<linearGradient id="isle'+i+'" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient><path transform="translate(200 '+y+')" d="M-135 -5Q-130 -60 -60 -58Q0 -78 62 -60Q135 -58 138 0Q140 55 70 58Q0 76 -66 60Q-138 52 -135 -5Z" fill="url(#isle'+i+')" stroke="'+c+'88" stroke-width="5"/>').join('')
+hill(200,98,'#5a161c')+hill(110,345,'#5e3011')+hill(292,318,'#5e3011')+hill(108,515,'#5a491d')+hill(290,496,'#5a491d')
+'<path d="M355 135Q360 105 425 102Q490 105 495 135Q490 172 425 172Q360 172 355 135Z" fill="#3a3340" stroke="#ffe08a88" stroke-width="5"/>'
+'<path d="M410 480Q395 410 455 385Q440 300 500 235Q560 195 640 205Q660 90 770 95Q880 100 900 205Q960 300 915 385Q950 490 850 540Q700 600 560 580Q430 575 410 480Z" fill="url(#soul)" stroke="#c7a8ff66" stroke-width="5"/>'
+hill(850,350,'#443a72')+hill(680,235,'#5a4286')+hill(480,440,'#2f5a5e')+hill(875,185,'#5a4286')
+'<path d="M'+line+'" fill="none" stroke="#0008" stroke-width="9" stroke-linejoin="round"/><path d="M'+line+'" fill="none" stroke="#f0ddb0" stroke-width="3.500" stroke-dasharray="3 9" stroke-linecap="round" stroke-linejoin="round"/>'
+'<g text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="25" stroke="#050b14" stroke-width="5" paint-order="stroke"><text x="200" y="48" fill="#ff8a80">Alev Adası</text><text x="200" y="250" fill="#ffb877">Kor Adası</text><text x="200" y="425" fill="#ffe08a">Kül Adası</text><text x="425" y="66" fill="#ffe08a">Kül Kulesi</text><text x="600" y="168" fill="#dccfff">Ruhlar Kıtası</text></g></svg>'}
function mapCard(k){let R=ROOM[k],lock=roomLock(k),n=D[k]||0
if(!R.soul)return roomCard(k)
let t=SOULBAND[bandOf(R.soul)].set,c=Math.min(5,setCount(D.gear,t))
return '<div class="dgHead ghost"><strong>'+R.boss+'</strong><small>Sv. '+R.soul+' ruh bossu · giriş sınırsız</small><p>Her kesişte <b>'+R.souls+' ruh özü</b> verir. Önerilen: tam Tier '+t[1]+' set (şu an '+c+'/5)'+(R.ghosts?' ve 2 aktif nöbetçi':'')+'.<br>'+R.rage/60+' dakikada kesemezsen öfkelenir, ölürsen canı dolar.<br>'+(n?n+' kez yenildi':'Henüz yenilmedi')+'</p>'+btn(lock||'Savaşa gir',"roomEnter('"+k+"')",!lock)+'</div>'}
function mapPage(){if(!ROOM[mapSel])mapSel=!D.t0?'t0':!D.t1?'t1':soulTop()
if(dg)return '<div class="dgHead"><strong>'+area[D.z]+'</strong><p>İçerideyken haritadan yolculuk edilmez.</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave()')+'</div>'
return '<div id="worldBox"><div class="world">'+worldArt()+mapKeys().map(mapNode).join('')+'<button class="node big '+(D.lv<60?'shut':D.kule==TOWN?'won':'new')+'" style="left:42.5%;top:19%;--t:#ffe08a" aria-label="Kül Kulesi" onclick="openTower()">'+(D.kule||'♜')+'</button></div></div><div class="legend">'+SOULBAND.map((b,i)=>'<span style="color:'+b.ink+'">● Sv. '+(i*5+1)+'-'+(i*5+5)+' · Tier '+i+'</span>').join('')+'</div>'+mapCard(mapSel)}
