// Dünya haritası (M): dört alan (Sınır Yolu, Taht Adaları, Kül Kulesi, Ruhlar Kıtası). Alana dokununca içi açılır; 60 isteyen alan kapalıyken yalnız ne işe yaradığı ve uyarı görünür.
// Taht Adaları (Tier 0, 1, 2) ve Ruhlar Kıtası bosslarının bölgede kapısı yoktur, haritadan girilir.
// Ruh bossları: 1-5 tam Tier 0, 6-10 tam Tier 1, 11-15 tam Tier 2 setle rahat dönülecek şekilde ölçüldü.
// n: ad, hp ve hit: ROOM ile aynı ölçek, x/y: haritadaki yer (1000 x 1500)
const SOULS=[
{n:'Solgun Yankı',hp:700,hit:1,x:130,y:1330},{n:'Mezar Fısıltısı',hp:860,hit:1.1,x:315,y:1270},{n:'Zincirli Ruh',hp:1020,hit:1.2,x:500,y:1330},{n:'Yitik Gözcü',hp:1190,hit:1.3,x:685,y:1270},{n:'Ağıt Anası',hp:1380,hit:1.4,x:870,y:1330},
{n:'Kemik Rahip',hp:2620,hit:1.5,x:870,y:880},{n:'Sis Biçici',hp:3200,hit:1.6,x:685,y:820},{n:'Gece Yası',hp:3790,hit:1.7,x:500,y:880},{n:'Kara Fener',hp:4310,hit:1.8,x:315,y:820},{n:'Ruh Zindancısı',hp:4900,hit:1.9,x:130,y:880},
{n:'Boşluk Avcısı',hp:7580,hit:2.1,x:130,y:430},{n:'Kefen Şövalyesi',hp:9440,hit:2.3,x:315,y:370},{n:'Solmuş Kral',hp:11240,hit:2.5,x:500,y:430},{n:'Sessizlik',hp:13040,hit:2.7,x:685,y:370},{n:'Ruh Yiyen',hp:12950,hit:3,x:870,y:430}]
const SOULBAND=[{set:'T0',ink:'#8ff0c4'},{set:'T1',ink:'#8fb8ff'},{set:'T2',ink:'#d08bff'}],bandOf=l=>Math.floor((l-1)/5)
SOULS.forEach((s,i)=>{let l=i+1,b=bandOf(l);ROOM['s'+l]={name:'Ruhlar Kıtası',boss:s.n,z:6+i%4,hp:s.hp,hit:s.hit,soul:l,souls:b+1,ess:0,drop:0,tier:'Sv. '+l+' ruh',rage:180,ghosts:b?2:0,ink:SOULBAND[b].ink,map:1,x:s.x,y:s.y}})
for(let [k,x,y] of [['t2',205,390],['t2w',500,350],['t2j',795,390],['t1',500,830],['t0',500,1235]])Object.assign(ROOM[k],{map:1,x,y})
// girilemiyorsa nedeni, girilebiliyorsa boş
function roomLock(k){let R=ROOM[k]
if(D.lv<60)return '60. seviyede açılır'
if(R.floor>1&&D.kule<R.floor-1)return 'Önce '+(R.floor-1)+'. kat geçilmeli'
if(R.soul>1&&!D['s'+(R.soul-1)])return 'Önce '+ROOM['s'+(R.soul-1)].boss+' yenilmeli'
return ghostOn().length<(R.ghosts||0)?R.ghosts+' aktif nöbetçi gerekli':''}
// box: büyük haritada dokunulan yer (sol, üst, en, boy; yüzde)
const AREAS={
ruh:{n:'Ruhlar Kıtası',ink:'#d9c8ff',lv:60,box:[6,3,88,29],d:'15 ruh bossu. Her kesiş ruh özü verir; nöbetçi yuvalarını açmak için gerekir. Tier 0, 1 ve 2 olarak üç kata ayrılır.'},
taht:{n:'Taht Adaları',ink:'#ff9d92',lv:60,box:[4,35,50,29],d:'Tier 0, Tier 1 ve Tier 2 bossları. Set parçası, silah, takı ve satıcıda harcanan amblemleri düşürürler.'},
kule:{n:'Kül Kulesi',ink:'#ffe08a',lv:60,box:[58,35,38,29],d:'50 kat, her katta bir boss. Altın kazandırır, en iyi sürelerin kaydedilir.'},
yol:{n:'Sınır Yolu',ink:'#8ff0c4',lv:1,box:[4,67,92,30],d:'1-60 arası 6 bölge. Seviye atlamak, eşya ve altın toplamak için buradasın.'}}
const ROADSPOT=[[270,1290],[730,1200],[270,840],[730,750],[270,390],[730,300]]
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
return spot((R.soul?'':'big ')+(lock?'shut ':won?'won ':'new ')+(mapSel==k?'sel':''),R.x,R.y,R.ink,R.boss,R.soul?'':R.name,"mapPick('"+k+"')",R.soul||{t0:'T0',t1:'T1',t2:symbols[1],t2j:symbols[4],t2w:symbols[0]}[k])}
const zoneNode=j=>spot('big '+(j>D.open?'shut ':j==D.z?'won ':'new ')+(mapZone==j?'sel':''),...ROADSPOT[j],zoneInk[j],area[j],area[j],'mapPick('+j+')',j>D.open?'🔒':j+1)
// çizimler: 1000 x 1500, dik
const isleArt=(x,y,w,h,a,b,line)=>'<g transform="translate('+x+' '+y+') scale('+w/280+' '+h/140+')"><path d="M-135 -5Q-130 -60 -60 -58Q0 -78 62 -60Q135 -58 138 0Q140 55 70 58Q0 76 -66 60Q-138 52 -135 -5Z" fill="'+b+'" stroke="'+line+'" stroke-opacity=".55" stroke-width="4"/><path d="M-118 -10Q-112 -50 -52 -48Q0 -64 54 -50Q118 -48 120 -6Q118 34 58 38Q0 52 -58 40Q-120 34 -118 -10Z" fill="'+a+'"/></g>'
const hillArt=(x,y,c,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M-40 26L0 -38L40 26Z" fill="'+c+'"/><path d="M-14 -15L0 -38L14 -15L0 -6Z" fill="#fff5"/></g>'
const trailLine=p=>'<path d="M'+p.map(q=>q.join(' ')).join('L')+'" fill="none" stroke="#0008" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/><path d="M'+p.map(q=>q.join(' ')).join('L')+'" fill="none" stroke="#f0ddb0" stroke-width="7" stroke-dasharray="6 18" stroke-linecap="round" stroke-linejoin="round"/>'
const LANDINK=['#2f5a35','#7a5424','#6a2a20','#6d90a8','#4d3568','#1f6f70']
function mapArt(){let s=''
if(!mapArea)s=isleArt(500,235,840,370,'#4b3a78','#231d46','#c7a8ff')+hillArt(300,250,'#6a52a0')+hillArt(690,230,'#6a52a0',1.3)+hillArt(500,180,'#3f6a78',1.1)
+isleArt(190,665,250,150,'#8a2a26','#3a0f16','#ff6b5e')+isleArt(375,800,250,150,'#8a4a1c','#3b1d0b','#ffa95c')+isleArt(180,890,230,130,'#80692c','#352a10','#ffe08a')+hillArt(190,650,'#5a161c')+hillArt(380,780,'#5e3011')+hillArt(185,875,'#5a491d')
+isleArt(770,850,300,170,'#4a4350','#221d2a','#ffe08a')+'<path d="M725 850L738 600L728 600L728 565L742 565L742 580L758 580L758 560L782 560L782 580L798 580L798 565L812 565L812 600L802 600L815 850Z" fill="#6d6372"/><path d="M760 640h20v28h-20zM760 710h20v28h-20zM758 790h24v60h-24z" fill="#ffc861"/>'
+isleArt(500,1215,900,370,'#35603a','#1a3322','#8ff0c4')+LANDINK.map((c,i)=>hillArt(190+i*124,1190+(i%2?45:-30),c,1.25)).join('')+trailLine([[130,1290],[300,1255],[440,1300],[600,1250],[740,1295],[880,1230]])
if(mapArea=='taht')s=isleArt(500,400,930,360,'#8a2a26','#3a0f16','#ff6b5e')+hillArt(350,300,'#5a161c')+hillArt(655,300,'#5a161c')+isleArt(500,850,640,320,'#8a4a1c','#3b1d0b','#ffa95c')+hillArt(330,840,'#5e3011')+hillArt(680,850,'#5e3011')+isleArt(500,1255,560,290,'#80692c','#352a10','#ffe08a')+hillArt(350,1245,'#5a491d')+hillArt(650,1255,'#5a491d')
if(mapArea=='ruh')s=isleArt(500,400,960,400,'#5a3a86','#28184a','#d08bff')+isleArt(500,850,960,400,'#344c84','#182448','#8fb8ff')+isleArt(500,1300,960,380,'#2c6458','#133029','#8ff0c4')+hillArt(400,300,'#7a52b0')+hillArt(620,500,'#7a52b0')+hillArt(300,760,'#4a68a8')+hillArt(700,960,'#4a68a8')+hillArt(410,1390,'#3f8272')+hillArt(620,1200,'#3f8272')+trailLine(SOULS.map(q=>[q.x,q.y]))
if(mapArea=='yol')s=ROADSPOT.map(([x,y],i)=>isleArt(x,y+20,450,370,LANDINK[i],'#101c26',zoneInk[i])+hillArt(x-130,y-10,LANDINK[i],1.3)+hillArt(x+130,y+10,LANDINK[i],1.1)).join('')+trailLine(ROADSPOT)
return '<svg viewBox="0 0 1000 1500" aria-hidden="true"><defs><radialGradient id="sea"><stop offset="0" stop-color="#17405a"/><stop offset="1" stop-color="#071522"/></radialGradient></defs><rect width="1000" height="1500" fill="url(#sea)"/>'
+Array.from({length:14},(_,i)=>'<path d="M'+(i*370%820)+' '+(60+i*105)+'q25 -10 50 0t50 0" fill="none" stroke="#8fd0ff22" stroke-width="4"/>').join('')+s+'</svg>'}
function areaSpot(k){let A=AREAS[k],[x,y,w,h]=A.box,shut=areaShut(k)
return '<button class="area'+(shut?' shut':'')+(k=='yol'?' here':'')+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%;--t:'+A.ink+'" onclick="areaPick(\''+k+'\')"><b>'+(shut?'🔒 ':'')+A.n+'</b><small>'+(shut?'Sv. '+A.lv+' gerekli':k=='yol'?'Buradasın · '+area[D.z]:k=='kule'?'Kat '+D.kule+' / '+TOWN:k=='taht'?'T0 · T1 · T2':'15 ruh bossu')+'</small></button>'}
function areaRow(k){let A=AREAS[k],shut=areaShut(k)
return '<div class="areaRow'+(shut?' shut':'')+'" style="--t:'+A.ink+'"><div><b>'+(shut?'🔒 ':'')+A.n+'</b><small>'+A.d+'</small></div>'+btn(shut?'Sv. '+A.lv:'Aç',"areaPick('"+k+"')",!shut)+'</div>'}
function zoneCard(j){let shut=j>D.open,here=j==D.z
return '<div class="dgHead zoneHead" style="--ink:'+zoneInk[j]+'"><strong>'+area[j]+'</strong><small>'+levelText(j)+' · Önerilen güç '+ratings[j]+'</small><p>'+(shut?'🔒 Önce '+bosses[j-1]+' yenilmeli':pill(j))+'<br>'+forecast(j)+' / av<br>⚔ '+bosses[j]+(D.won[j]?' · '+D.won[j]+' zafer':' · Henüz yenilmedi')+'</p>'+btn(here?'Buradasın':shut?'Kilitli':danger(j)==3?'Yine de gir':'Bölgeye git','travel('+j+')',!here&&!shut)+' '+btn('60 yolu ve ödüller','menu(4)')+'</div>'}
function mapCard(k){let R=ROOM[k],lock=roomLock(k),n=D[k]||0
if(!R.soul)return roomCard(k)
let t=SOULBAND[bandOf(R.soul)].set,c=Math.min(5,setCount(D.gear,t))
return '<div class="dgHead ghost"><strong>'+R.boss+'</strong><small>Sv. '+R.soul+' ruh bossu · giriş sınırsız</small><p>Her kesişte <b>'+R.souls+' ruh özü</b> verir. Önerilen: tam Tier '+t[1]+' set (şu an '+c+'/5)'+(R.ghosts?' ve 2 aktif nöbetçi':'')+'.<br>'+R.rage/60+' dakikada kesemezsen öfkelenir, ölürsen canı dolar.<br>'+(n?n+' kez yenildi':'Henüz yenilmedi')+'</p>'+btn(lock||'Savaşa gir',"roomEnter('"+k+"')",!lock)+'</div>'}
function mapPage(){
if(dg)return '<div class="dgHead"><strong>'+area[D.z]+'</strong><p>İçerideyken haritadan yolculuk edilmez.</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave()')+'</div>'
let A=AREAS[mapArea],W=AREAS[mapWarn],keys=Object.keys(ROOM).filter(k=>ROOM[k].map&&!!ROOM[k].soul==(mapArea=='ruh'))
let nodes=!A?Object.keys(AREAS).map(areaSpot).join(''):mapArea=='yol'?ROADSPOT.map((_,j)=>zoneNode(j)).join(''):keys.map(mapNode).join('')
return '<div class="mapWrap"><div class="world">'+mapArt()+nodes+(A?'<button class="mapBack" onclick="openMap()">‹ Dünya</button><b class="mapName" style="--t:'+A.ink+'">'+A.n+'</b>':'')
+(W?'<div class="mapWarn" role="alert" style="--t:'+W.ink+'"><b>🔒 '+W.n+'</b><strong>'+W.lv+'. seviye gerekli</strong><small>Şu an '+D.lv+'. seviyedesin</small><p>'+W.d+'</p>'+btn('Tamam','openMap()')+'</div>':'')+'</div><div class="mapSide">'
+(!A?Object.keys(AREAS).reverse().map(areaRow).join(''):mapArea=='yol'?zoneCard(mapZone):(mapArea=='ruh'?'<div class="legend">'+SOULBAND.map((b,i)=>'<span style="color:'+b.ink+'">● Sv. '+(i*5+1)+'-'+(i*5+5)+' · Tier '+i+'</span>').join('')+'</div>':'')+mapCard(mapSel))+'</div></div>'}
