// Dünya haritası (M): dört alan (Sınır Yolu, Taht Adaları, Kül Kulesi, Ruhlar Kıtası). Alana dokununca içi açılır; 60 isteyen alan kapalıyken yalnız ne işe yaradığı ve uyarı görünür.
// Taht Adaları (Tier 0, 1, 2) ve Ruhlar Kıtası bosslarının bölgede kapısı yoktur, haritadan girilir.
// Ruh bossları: 1-5 tam Tier 0, 6-10 tam Tier 1, 11-15 tam Tier 2 setle rahat dönülecek şekilde ölçüldü.
// n: ad, hp ve hit: ROOM ile aynı ölçek, x/y: haritadaki yer (1000 x 1500)
const SOULS=[
{n:'Solgun Yankı',hp:700,hit:1,x:125,y:1438},{n:'Mezar Fısıltısı',hp:860,hit:1.1,x:365,y:1354},{n:'Zincirli Ruh',hp:1020,hit:1.2,x:625,y:1321},{n:'Yitik Gözcü',hp:1190,hit:1.3,x:850,y:1244},{n:'Ağıt Anası',hp:1380,hit:1.4,x:448,y:1173},
{n:'Kemik Rahip',hp:2620,hit:1.5,x:156,y:1058},{n:'Sis Biçici',hp:3200,hit:1.6,x:448,y:952},{n:'Gece Yası',hp:3790,hit:1.7,x:760,y:900},{n:'Kara Fener',hp:4310,hit:1.8,x:927,y:781},{n:'Ruh Zindancısı',hp:4900,hit:1.9,x:688,y:679},
{n:'Boşluk Avcısı',hp:7580,hit:2.1,x:354,y:631},{n:'Kefen Şövalyesi',hp:9440,hit:2.3,x:94,y:521},{n:'Solmuş Kral',hp:11240,hit:2.5,x:208,y:379},{n:'Sessizlik',hp:13040,hit:2.7,x:500,y:340},{n:'Ruh Yiyen',hp:12950,hit:3,x:760,y:288}]
const SOULBAND=[{set:'T0',ink:'#8ff0c4'},{set:'T1',ink:'#8fb8ff'},{set:'T2',ink:'#d08bff'}],bandOf=l=>Math.floor((l-1)/5)
SOULS.forEach((s,i)=>{let l=i+1,b=bandOf(l);ROOM['s'+l]={name:'Ruhlar Kıtası',boss:s.n,z:6+i%4,hp:s.hp,hit:s.hit,soul:l,souls:b+1,ess:0,drop:0,tier:'Sv. '+l+' ruh',rage:180,ghosts:b?2:0,ink:SOULBAND[b].ink,map:1,x:s.x,y:s.y}})
for(let [k,x,y] of [['t2',205,335],['t2w',510,345],['t2j',825,335],['t1',500,845],['t0',515,1262]])Object.assign(ROOM[k],{map:1,x,y})
// girilemiyorsa nedeni, girilebiliyorsa boş
function roomLock(k){let R=ROOM[k]
if(D.lv<60)return '60. seviyede açılır'
if(R.floor>1&&D.kule<R.floor-1)return 'Önce '+(R.floor-1)+'. kat geçilmeli'
if(R.soul>1&&!D['s'+(R.soul-1)])return 'Önce '+ROOM['s'+(R.soul-1)].boss+' yenilmeli'
return ghostOn().length<(R.ghosts||0)?R.ghosts+' aktif nöbetçi gerekli':''}
// box: büyük haritada dokunulan yer (sol, üst, en, boy; yüzde)
const AREAS={
ruh:{n:'Ruhlar Kıtası',ink:'#d9c8ff',lv:60,box:[3,1,94,25],d:'15 ruh bossu. Her kesiş ruh özü verir; nöbetçi yuvalarını açmak için gerekir. Tier 0, 1 ve 2 olarak üç kata ayrılır.'},
taht:{n:'Taht Adaları',ink:'#ff9d92',lv:60,box:[2,31,50,30],d:'Tier 0, Tier 1 ve Tier 2 bossları. Set parçası, silah, takı ve satıcıda harcanan amblemleri düşürürler.'},
kule:{n:'Kül Kulesi',ink:'#ffe08a',lv:60,box:[54,22,44,39],d:'50 kat, her katta bir boss. Altın kazandırır, en iyi sürelerin kaydedilir.'},
yol:{n:'Sınır Yolu',ink:'#8ff0c4',lv:1,box:[2,63,96,31],d:'1-60 arası 6 bölge. Seviye atlamak, eşya ve altın toplamak için buradasın.'}}
const ROADSPOT=[[285,1240],[790,1175],[310,730],[785,715],[315,272],[800,258]]
let mapSel='',mapArea='',mapWarn='',mapZone=0
const areaShut=k=>D.lv<AREAS[k].lv
const soulTop=()=>{let l=1;while(l<15&&D['s'+l])l++;return 's'+l}
function openMap(k=''){mapWarn='';mapArea='';if(k&&!areaShut(k))areaPick(k);else menu(8)}
function areaPick(k){if(areaShut(k)){mapWarn=k;menu(8);return}
mapWarn='';if(k=='kule'&&!dg){openTower();return}
if(k=='taht'&&!(ROOM[mapSel]&&!ROOM[mapSel].soul&&ROOM[mapSel].map))mapSel=!D.t0?'t0':!D.t1?'t1':'t2'
if(k=='ruh'&&!ROOM[mapSel]?.soul)mapSel=soulTop()
if(k=='yol')mapZone=Math.min(D.z,ZONES-1)
mapArea=k;menu(8);document.querySelector('article').scrollTop=0}
function mapPick(k){let a=document.querySelector('article'),y=a.scrollTop;if(mapArea=='yol')mapZone=k;else mapSel=k;menu(8);a.scrollTop=y}
const spot=(cls,x,y,ink,label,name,pick,face)=>'<button class="node '+cls+'" style="left:'+x/10+'%;top:'+y/15+'%;--t:'+ink+'" aria-label="'+label+'" onclick="'+pick+'">'+face+(name?'<span>'+name+'</span>':'')+'</button>'
function mapNode(k){let R=ROOM[k],lock=roomLock(k),won=D[k]>0
return spot((R.soul?'':'big ')+(lock?'shut ':won?'won ':'new ')+(mapSel==k?'sel':''),R.x,R.y,R.ink,R.boss,R.soul?'':R.name,"mapPick('"+k+"')",R.soul||{t0:'T0',t1:'T1',t2:iconOf({set:'T2',s:1}),t2j:iconOf({set:'T2',s:4}),t2w:iconOf({set:'T2',s:0})}[k])}
const zoneNode=j=>spot('big '+(j>D.open?'shut ':j==D.z?'won ':'new ')+(mapZone==j?'sel':''),...ROADSPOT[j],zoneInk[j],area[j],area[j],'mapPick('+j+')',j>D.open?'🔒':j+1)
// çizimler: tex/harita-*.webp, dik 2:3
const mapArt=()=>'<img src="tex/harita-'+(mapArea||'dunya')+'.webp" alt="">'
function areaSpot(k){let A=AREAS[k],[x,y,w,h]=A.box,shut=areaShut(k)
return '<button class="area'+(shut?' shut':'')+(k=='yol'?' here':'')+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;--t:'+A.ink+'" onclick="areaPick(\''+k+'\')"><b>'+(shut?'🔒 ':'')+A.n+'</b><small>'+(shut?'Sv. '+A.lv+' gerekli':k=='yol'?'Buradasın · '+area[D.z]:k=='kule'?'Kat '+D.kule+' / '+TOWN:k=='taht'?'T0 · T1 · T2':'15 ruh bossu')+'</small></button>'}
function areaRow(k){let A=AREAS[k],shut=areaShut(k)
return '<div class="areaRow'+(shut?' shut':'')+'" style="--t:'+A.ink+'"><div><b>'+(shut?'🔒 ':'')+A.n+'</b><small>'+A.d+'</small></div>'+btn(shut?'Sv. '+A.lv:'Aç',"areaPick('"+k+"')",!shut)+'</div>'}
function zoneCard(j){let shut=j>D.open,here=j==D.z
return '<div class="dgHead zoneHead" style="--ink:'+zoneInk[j]+'"><strong>'+area[j]+'</strong><small>'+levelText(j)+' · Önerilen güç '+ratings[j]+'</small><p>'+(shut?'🔒 Önce '+bosses[j-1]+' yenilmeli':pill(j))+'<br>'+forecast(j)+' / av<br>⚔ '+bosses[j]+(D.won[j]?' · '+D.won[j]+' zafer':' · Henüz yenilmedi')+'</p>'+btn(here?'Buradasın':shut?'Kilitli':danger(j)==3?'Yine de gir':'Bölgeye git','travel('+j+')',!here&&!shut)+' '+btn('60 yolu ve ödüller','menu(4)')+'</div>'}
function mapCard(k){let R=ROOM[k],lock=roomLock(k),n=D[k]||0
if(!R.soul)return roomCard(k)
let t=SOULBAND[bandOf(R.soul)].set,c=Math.min(5,setCount(D.gear,t))
return '<div class="dgHead ghost"><strong>'+R.boss+'</strong><small>Sv. '+R.soul+' ruh bossu · giriş sınırsız</small><p>Her kesişte <b>'+R.souls+' ruh özü</b> verir. Önerilen: tam Tier '+t[1]+' set (şu an '+c+'/5)'+(R.ghosts?' ve 2 aktif nöbetçi':'')+'.<br>'+R.rage/60+' dakikada kesemezsen öfkelenir, ölürsen canı dolar.<br>'+(n?n+' kez yenildi':'Henüz yenilmedi')+'</p>'+btn(lock||'Savaşa gir',"roomEnter('"+k+"')",!lock)+'</div>'+afterRows()}
function mapPage(){
if(dg)return '<div class="dgHead"><strong>'+area[D.z]+'</strong><p>İçerideyken haritadan yolculuk edilmez.</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave()')+'</div>'
let A=AREAS[mapArea],W=AREAS[mapWarn],keys=Object.keys(ROOM).filter(k=>ROOM[k].map&&!!ROOM[k].soul==(mapArea=='ruh'))
let nodes=!A?Object.keys(AREAS).map(areaSpot).join(''):mapArea=='yol'?ROADSPOT.map((_,j)=>zoneNode(j)).join(''):keys.map(mapNode).join('')
return '<div class="mapWrap"><div class="world">'+mapArt()+nodes+(A?'<button class="mapBack" onclick="openMap()">‹ Dünya</button><b class="mapName" style="--t:'+A.ink+'">'+A.n+'</b>':'')
+(W?'<div class="mapWarn" role="alert" style="--t:'+W.ink+'"><b>🔒 '+W.n+'</b><strong>'+W.lv+'. seviye gerekli</strong><small>Şu an '+D.lv+'. seviyedesin</small><p>'+W.d+'</p>'+btn('Tamam','openMap()')+'</div>':'')+'</div><div class="mapSide">'
+(!A?Object.keys(AREAS).reverse().map(areaRow).join(''):mapArea=='yol'?zoneCard(mapZone):(mapArea=='ruh'?'<div class="legend">'+SOULBAND.map((b,i)=>'<span style="color:'+b.ink+'">● Sv. '+(i*5+1)+'-'+(i*5+5)+' · Tier '+i+'</span>').join('')+'</div>':'')+mapCard(mapSel))+'</div></div>'}
