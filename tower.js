// Kül Kulesi: 50 kat, her katta bir boss, 60. seviyede açılır. Katlar sırayla açılır, en iyi süreler kat kat saklanır.
// Ölçü: Kahraman tarzı, statı, becerisi ve petleri 60 olan karakter önerilen setle katı yaklaşık 2 dakikada keser (elle).
const TOWN=50,TOWRAGE=150,TOWT2=.1,TOWDAILY=5 // kat sayısı, öfke süresi (sn), her Tier 2 parçanın kuledeki hasar katkısı, günlük ödüllü tekrar kesiş
// kat, önerilen donanım, bossun canı (milyon), vuruş gücü, altın (bin). Aradaki katlar bu basamakların arasını doldurur
const TOWSTEP=[
{l:1,set:'Epic set ve takı',hp:3.77,hit:1,gold:50,ink:'#5fdc7a'},
{l:10,set:'T0 set, Epic takı',hp:6.05,hit:1.25,gold:1000,ink:'#ffd54a'},
{l:20,set:'T0 set ve takı',hp:6.75,hit:1.45,gold:5000,ink:'#ffbd45'},
{l:30,set:'T1 set, T0 takı',hp:9.23,hit:1.7,gold:10000,ink:'#ff9a3c'},
{l:40,set:'T1 set ve takı',hp:10.63,hit:1.95,gold:15000,ink:'#ff7440'},
{l:50,set:'3 parça T2, 2 parça T1, T1 takı',hp:15.13,hit:2.2,gold:20000,ink:'#ff4b4b'}]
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
const t2Worn=()=>D.gear.filter(a=>a.v&&a.set=='T2').length,towMul=()=>room()?.floor?1+TOWT2*t2Worn():1
const clockText=s=>{let c=Math.floor(s*100);return Math.floor(c/6000)+':'+String(Math.floor(c/100)%60).padStart(2,'0')+','+String(c%100).padStart(2,'0')}
const gearLabel=()=>['T2','T1','T0'].map(s=>[D.gear.filter(a=>a.v&&a.set==s).length,s]).filter(x=>x[0]).map(x=>x.join('×')).join(' + ')||'Epic ve altı'
// zafer: her katın ilk kesişi ödüllü, tekrarlar bütün kulede günde 5 kez ödüllü; süre her zaman kaydolur. Ödül satırlarını döndürür
function towerWin(R,time){let l=R.floor,k='k'+l,won=[],list=D.kuleT[l]??=[],best=list[0]?.t,d=new Date()
let first=!D[k],paid=first||towLeft()>0;D[k]=(D[k]||0)+1;if(!first&&paid)D.kuleD.n++
if(!paid)won.push('Bugünkü ödüllü tekrarlar bitti')
else{give(R.gold);won.push('+'+R.gold.toLocaleString('tr')+' altın');feed(logo('g'),'+'+coinNum(R.gold)+' altın','Kat '+l,'#ffda91',true)
if(R.souls){D.ess+=R.souls;won.push('Ruh özü ×'+R.souls);feed(logo('ess'),'Ruh özü ×'+R.souls,'Toplam '+D.ess,'#c7a8ff',true)}
if(!first)won.push('Bugün kalan ödüllü tekrar: '+towLeft())}
time=Math.round(time*100)/100;list.push({t:time,d:String(d.getDate()).padStart(2,'0')+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+d.getFullYear(),s:gearLabel(),g:ghostOn().length,a:afk?1:0});list.sort((a,b)=>a.t-b.t);list.length=Math.min(5,list.length)
won.push('Süre '+clockText(time)+(best===undefined||time<best?' · yeni rekor':' · rekor '+clockText(best)))
if(l>D.kule){D.kule=l;if(l<TOWN)won.push('Kat '+(l+1)+' açıldı')}
return won}
// sıralama: önce en yüksek kat, eşitlikte en iyi süre
const towRank=()=>Object.keys(D.kuleT).flatMap(l=>D.kuleT[l].map(x=>({l:+l,...x}))).sort((a,b)=>b.l-a.l||a.t-b.t).slice(0,10)
let towSel=0
function openTower(l){towSel=l||Math.min(TOWN,D.kule+1);menu(9)}
function towPick(l){let y=document.querySelector('article').scrollTop;towSel=l;menu(9);document.querySelector('article').scrollTop=y}
function towHero(){if(dg)return;D.path=1;rally();save();menu(9)}
function towerPage(){if(!towSel)towSel=Math.min(TOWN,D.kule+1)
if(dg)return '<div class="dgHead"><strong>'+area[D.z]+'</strong><p>Kuleye girmek için önce buradan çık.</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave();openTower()')+'</div>'
let l=towSel,k='k'+l,R=ROOM[k],lock=roomLock(k),best=D.kuleT[l]?.[0],rank=towRank(),top=D.kuleT[D.kule]?.[0],n=t2Worn()
return '<div class="dgHead t0 t2"><strong>Kül Kulesi</strong><h2 style="justify-content:center">'+(D.kule?'En yüksek kat '+D.kule+(top?' · '+clockText(top.t):''):'Henüz kat geçilmedi')+'</h2><small>'+TOWN+' kat · giriş sınırsız · her katta bir boss · 60. seviye gerekli</small></div>'
+'<div class="floors">'+TOWBOSS.map((_,i)=>{let f=i+1;return '<button class="'+(f<=D.kule?'won ':f==D.kule+1?'new ':'shut ')+(f==l?'sel':'')+'" style="--t:'+ROOM['k'+f].ink+'" aria-label="Kat '+f+'" onclick="towPick('+f+')">'+f+'</button>'}).join('')+'</div>'
+'<div class="dgHead ghost"><strong>Kat '+l+' · '+R.boss+'</strong><p>Ödül: <b>'+R.gold.toLocaleString('tr')+' altın</b>'+(R.souls?' ve <b>'+R.souls+' ruh özü</b>':'')+'<br>İlk kesiş her zaman ödüllü'+(D[k]?' (alındı)':'')+'. Bugün kalan ödüllü tekrar: <b>'+towLeft()+' / '+TOWDAILY+'</b><br>Önerilen: <b>'+towStep(l).set+'</b><br>'+clockText(R.rage).slice(0,4)+' içinde kesemezsen öfkelenir, ölürsen canı ve süre sıfırlanır.<br>'+(D[k]?D[k]+' kez yenildi · en iyi '+clockText(best.t)+' · AFK açık, elle oyundan yaklaşık iki kat yavaş':'İlk zafer elle, sonrası AFK ile olur.')+'</p>'+btn(lock||'Kata çık',"roomEnter('"+k+"')",!lock)
+((D.path||0)==1?'':' '+btn('Kahraman tarzına geç','towHero()')+'<br><small>Şu an '+path().n+' tarzındasın. Kule Kahraman tarzına göre ayarlı, diğerleri daha yavaş keser.</small>')+'</div>'
+'<p>Kulede üstündeki her Tier 2 parça ayrıca +%'+TOWT2*100+' hasar verir · şu an '+n+' parça, +%'+Math.round(n*TOWT2*100)+'.</p>'
+'<h2>Sıralama</h2>'+(rank.length?rank.map((x,i)=>row((i+1)+'. Kat '+x.l+' · '+clockText(x.t),x.d+' · '+x.s+' · '+x.g+' nöbetçi'+(x.a?' · AFK':''))).join(''):'<p>Henüz süre yok.</p>')
+'<small>Önce en yüksek kat, eşitlikte en iyi süre sayılır. Süre ilk vuruşta başlar. Şimdilik yalnız bu cihazdaki kendi sürelerin görünür.</small>'}
