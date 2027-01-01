// Kül Kulesi: 50 kat, her katta bir boss, 60. seviyede açılır. Katlar sırayla açılır, en iyi süreler kat kat saklanır.
// Ölçü: 60. seviye, statı, becerisi ve petleri 60, 3 nöbetçili karakter önerilen setle katı 2,5-3,5 dakikada keser (AFK; Fırtına 60, Deprem 10 sn beklemeyle).
const TOWN=50,TOWRAGE=240,TOWDAILY=5 // kat sayısı, öfke süresi (sn), günlük ödüllü tekrar kesiş
// kat, önerilen donanım, bossun canı (milyon), vuruş gücü, altın (bin). Aradaki katlar bu basamakların arasını doldurur
const TOWSTEP=[
{l:1,set:'Epic set ve takı',hp:7,hit:1,gold:50,ink:'#b65cff'},
{l:10,set:'T0 set ve silah, Epic takı',hp:11.9,hit:1.25,gold:1000,ink:'#ffd54a'},
{l:20,set:'T0 tam takım',hp:13.4,hit:1.45,gold:5000,ink:'#ffbd45'},
{l:30,set:'T1 set ve silah, T0 takı',hp:19.3,hit:1.7,gold:10000,ink:'#ff9a3c'},
{l:40,set:'T1 tam takım',hp:21.5,hit:1.95,gold:15000,ink:'#ff7440'},
{l:50,set:'T2 kılıç ve 3 T2 set parçası, kalanı T1',hp:29.7,hit:2.2,gold:20000,ink:'#ff4b4b'}]
const TOWBOSS=['Kapı Bekçisi','Paslı Zırh','Sönük Meşale','Taş Yumruk','Kül Süpürücü','Merdiven Cadısı','Kırık Kalkan','İsli Pençe','Çatlak Maske','Kapıların Efendisi',
'Sarı Kukuleta','Kül Tazısı','Köz Dişi','Altın Muhafız','Yanık Rahip','Kum Saati','Kara Çan','Demir Yele','Duman Avcısı','Külün Naibi',
'Kor Tırpanı','Kızgın Zincir','Lav Yüreği','Alaz Süvarisi','Bakır Dev','Korlu Taç','Ateş Yutan','Yarık Miğfer','Kızıl Ozan','Korun Naibi',
'Volkan Kanı','Eriyen Şövalye','Harlı Gölge','Yangın Anası','Obsidyen Göz','Magma Boynuzu','Kavruk Melek','Tutuşan Yemin','Son Kıvılcım','Kor Mareşali',
'Alev Dansçısı','Güneş Yiyen','Kızıl Fırtına','Alevden Taht','Yanan Kehanet','Cehennem Atlısı','Ölümsüz Kor','Tepe Gözcüsü','Zirvenin Gölgesi','Kulenin Efendisi']
const towStep=l=>TOWSTEP.filter(x=>x.l<=l).at(-1)
// iki basamak arası: can ve vuruş oranla, altın eşit adımla artar
function towAt(l,key,even){let i=Math.min(TOWSTEP.indexOf(towStep(l)),TOWSTEP.length-2),a=TOWSTEP[i],b=TOWSTEP[i+1],f=(l-a.l)/(b.l-a.l);return even?a[key]+(b[key]-a[key])*f:a[key]*(b[key]/a[key])**f}
const towGold=l=>Math.round(towAt(l,'gold',true))*1000
TOWBOSS.forEach((n,i)=>{let l=i+1;ROOM['k'+l]={name:'Kül Kulesi · Kat '+l,boss:n,z:6+Math.floor(i/10)%4,hp:towAt(l,'hp')*1e6/DGP[5],hit:towAt(l,'hit'),floor:l,gold:towGold(l),souls:l==TOWN?3:0,ess:0,drop:0,tier:'Kat '+l,rage:TOWRAGE,ink:towStep(l).ink}})
D.kule??=0;D.kuleT??={};D.kuleD??={day:'',n:0} // en yüksek geçilen kat, kat başına en iyi 5 süre, bugünkü ödüllü tekrarlar
function towLeft(){if(D.kuleD.day!==today())D.kuleD={day:today(),n:0};return TOWDAILY-D.kuleD.n}
const clockText=s=>{let c=Math.floor(s*100);return Math.floor(c/6000)+':'+String(Math.floor(c/100)%60).padStart(2,'0')+','+String(c%100).padStart(2,'0')}
const gearLabel=()=>['T2','T1','T0'].map(s=>[D.gear.filter(a=>a.v&&a.set==s).length,s]).filter(x=>x[0]).map(x=>x.join('×')).join(' + ')||'Epic ve altı'
// zafer: her katın ilk kesişi ödüllü, tekrarlar bütün kulede günde 5 kez ödüllü; süre her zaman kaydolur. Ödül satırlarını döndürür
function towerWin(R,time){let l=R.floor,k='k'+l,won=[],list=D.kuleT[l]??=[],best=list[0]?.t,d=new Date()
let first=!D[k],paid=first||towLeft()>0;D[k]=(D[k]||0)+1;if(!first&&paid)D.kuleD.n++
if(!paid)won.push('Bugünkü ödüllü tekrarlar bitti')
else{give(R.gold);won.push('+'+R.gold.toLocaleString('tr')+' altın');feed(logo('g'),'+'+coinNum(R.gold)+' altın','Kat '+l,'#ffda91',true)
if(R.souls){D.ess+=R.souls;won.push('Ruh özü ×'+R.souls);feed(logo('ess'),'Ruh özü ×'+R.souls,'Toplam '+D.ess,'#c7a8ff',true)}
if(!first)won.push('Bugün kalan ödüllü tekrar: '+towLeft())}
time=Math.round(time*100)/100;list.push({t:time,d:String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear(),s:gearLabel(),g:ghostOn().length});list.sort((a,b)=>a.t-b.t);list.length=Math.min(5,list.length)
won.push('Süre '+clockText(time)+(best===undefined||time<best?' · yeni rekor':' · rekor '+clockText(best)))
if(l>D.kule){D.kule=l;if(l<TOWN)won.push('Kat '+(l+1)+' açıldı')}
return won}
// sıralama: önce en yüksek kat, eşitlikte en iyi süre
const towRank=()=>Object.keys(D.kuleT).flatMap(l=>D.kuleT[l].map(x=>({l:+l,...x}))).sort((a,b)=>b.l-a.l||a.t-b.t).slice(0,10)
// Kule ve ruh bossu bitince ne olacağı (D.after): '' sorar, 'farm' aynı bossu yeniden keser, 'up' sıradaki bossa geçer. AFK'da da elle de aynı
// AFK'da bir bossta iki kez ölünür ya da 5 dakikada kesilemezse öncekine inilir ve güç artana dek orada kasılır
D.after??=''
const TOWGIVE=300,AFTER={farm:['Hep aynı bossu kes (farm)','Boss yeniden doğar, bir daha sorulmaz'],up:['Her bosstan sonra otomatik üst kata geç','Ruh bosslarında sıradaki bossa geçer. Son bossta ya da gücün yetmezse aynı yerde kasar']}
let stuck={k:'',p:0}
const stepRoom=(k,by)=>{let n=k[0]+(+k.slice(1)+by);return (ROOM[k]?.floor||ROOM[k]?.soul)&&ROOM[n]?n:''}
function roomGo(k){let back=dg.back,open=panel.hidden?-1:tab,box=document.querySelector('article'),y=box.scrollTop
dgGo(k,{count:10,boss:true,lvl:60,budget:0});dg.back=back;save();if(open>=0){menu(open);box.scrollTop=y}}
function roomUp(){let n=stepRoom(dg.kind,1);if(!n||roomLock(n)||stuck.k==n&&score()<=stuck.p)return false;roomGo(n);return true}
const roomName=k=>ROOM[k].floor?'Kat '+ROOM[k].floor:ROOM[k].boss
function roomFall(){let k=dg.kind,n=stepRoom(k,-1);stuck={k,p:score()};roomGo(n);toast(roomName(k)+' için gücün yetmedi · '+roomName(n)+' kasılıyor')}
// boss sonu sorusu: açıkken yeni boss doğmaz; pencere kapatılırsa aynı boss yeniden doğar
function askNext(){let k=dg.kind,R=ROOM[k],n=stepRoom(k,1),lock=n&&roomLock(n);dg.ask=2;menu(5)
document.querySelector('article').innerHTML='<div class="dgHead"><strong>'+R.boss+' yenildi</strong><p>'+dg.won.join('<br>')+'</p><h2 style="justify-content:center">Şimdi ne yapalım?</h2>'+btn('Tekrar kes','closeMenu()')+' '
+(n?btn(lock||(R.floor?roomName(n)+' · ':'Sıradaki · ')+ROOM[n].boss,'closeMenu();roomUpNow()',!lock)+' ':'')+btn(R.floor?'Kuleye dön':'Haritaya dön','dgLeave();'+(R.floor?'openTower()':"openMap('ruh')"))+'</div>'+afterRows()}
function roomUpNow(){let n=stepRoom(dg.kind,1);stuck={k:'',p:0};if(n&&!roomLock(n))roomGo(n)}
function afterRows(){return '<h2>Bir daha sorma</h2>'+Object.keys(AFTER).map(m=>{let on=D.after==m
return '<div class="row"><div>'+AFTER[m][0]+'<small>'+AFTER[m][1]+'</small></div><button class="switch'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+AFTER[m][0]+'" onclick="setAfter(\''+m+'\')"><i></i>'+(on?'Açık':'Kapalı')+'</button></div>'}).join('')+'<small>İkisi de kapalıyken her bosstan sonra oyun durup sorar. '+(dg?.ask?'Birini açınca hemen başlar.':'')+'</small>'}
function setAfter(m){D.after=D.after==m?'':m;save();if(dg?.ask){closeMenu();if(D.after=='up')roomUp()}else{let box=document.querySelector('article'),y=box.scrollTop;menu(tab);box.scrollTop=y}}
let towSel=0
function openTower(l){towSel=l||Math.min(TOWN,D.kule+1);menu(9)}
function towPick(l){let y=document.querySelector('article').scrollTop;towSel=l;menu(9);document.querySelector('article').scrollTop=y}
function towerPage(){if(!towSel)towSel=Math.min(TOWN,D.kule+1)
if(dg)return '<div class="dgHead"><strong>'+area[D.z]+'</strong><p>Kuleye girmek için önce buradan çık.</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave();openTower()')+'</div>'
let l=towSel,k='k'+l,R=ROOM[k],lock=roomLock(k),best=D.kuleT[l]?.[0],rank=towRank(),top=D.kuleT[D.kule]?.[0]
return '<div class="dgHead t0 t2"><strong>Kül Kulesi</strong><h2 style="justify-content:center">'+(D.kule?'En yüksek kat '+D.kule+(top?' · '+clockText(top.t):''):'Henüz kat geçilmedi')+'</h2><small>'+TOWN+' kat · giriş sınırsız · her katta bir boss · 60. seviye gerekli</small></div>'
+'<div class="floors">'+TOWBOSS.map((_,i)=>{let f=i+1;return '<button class="'+(f<=D.kule?'won ':f==D.kule+1?'new ':'shut ')+(f==l?'sel':'')+'" style="--t:'+ROOM['k'+f].ink+'" aria-label="Kat '+f+'" onclick="towPick('+f+')">'+f+'</button>'}).join('')+'</div>'
+'<div class="dgHead ghost"><strong>Kat '+l+' · '+R.boss+'</strong><p>Ödül: <b>'+R.gold.toLocaleString('tr')+' altın</b>'+(R.souls?' ve <b>'+R.souls+' ruh özü</b>':'')+'<br>İlk kesiş her zaman ödüllü'+(D[k]?' (alındı)':'')+'. Bugün kalan ödüllü tekrar: <b>'+towLeft()+' / '+TOWDAILY+'</b><br>Önerilen: <b>'+towStep(l).set+' ve 3 aktif nöbetçi</b> (şu an '+ghostOn().length+')<br>'+clockText(R.rage).slice(0,4)+' içinde kesemezsen öfkelenir, ölürsen canı ve süre sıfırlanır.<br>'+(D[k]?D[k]+' kez yenildi · en iyi '+clockText(best.t):'Henüz yenilmedi')+'<br>AFK’da 5 dakikada kesemezsen bir alt katta kasılır.</p>'+btn(lock||'Kata çık',"roomEnter('"+k+"')",!lock)+'</div>'
+afterRows()
+'<h2>Sıralama</h2>'+(rank.length?rank.map((x,i)=>row((i+1)+'. Kat '+x.l+' · '+clockText(x.t),x.d+' · '+x.s+' · '+x.g+' nöbetçi')).join(''):'<p>Henüz süre yok.</p>')
+'<small>Önce en yüksek kat, eşitlikte en iyi süre sayılır. Süre ilk vuruşta başlar. Şimdilik yalnız bu cihazdaki kendi sürelerin görünür.</small>'}
