// Bölgelerin yaratıkları (Sv. 1-60): her bölgede 3 çeşit, her çeşidin 2 kampı ve ikinci kampında bir minibossu var.
// look: foes.js'teki model ve renk; coat: kurt modeli (kurt.js) [gölge, kürk, gölge dolgusu]. mini: minibossun adı, mlook/mcoat: onun rengi
const TUR=[
[{n:'Bozkurt',coat:[0x24282c,0x949ba4,[.015,.015,.02]],mini:'Kanlı Diş',mcoat:[0x1c0806,0x8a2a1c,[.05,.01,0]]},
{n:'Yol Kesen',look:['rogue',0xe9cda0],mini:'Kör Haydut',mlook:['rogue',0xff8f6a]},
{n:'Orman Balçığı',look:['slime',0x7fd04f],mini:'Koca Balçık',mlook:['slime',0xc8e04a]}],
[{n:'Hortlak Er',look:['minion',0xfff0d8],mini:'Paslı Çavuş',mlook:['minion',0xe08a4c]},
{n:'Kara Muhafız',look:['warrior',0x8f86a8],mini:'Demir Bekçi',mlook:['warrior',0xb86a5a]},
{n:'Leş Yarasası',look:['bat',0xa58a78],mini:'Gece Kanadı',mlook:['bat',0x9a5cff]}],
[{n:'Köz Madencisi',look:['minion',0xffa266],mini:'Ustabaşı Kor',mlook:['minion',0xff5a2a]},
{n:'Kor Balçığı',look:['slime',0xff7a2a],mini:'Erimiş Yürek',mlook:['slime',0xff3a14]},
{n:'Kül Tazısı',coat:[0x120c0a,0x6e3420,[.05,.012,0]],mini:'Alev Dişi',mcoat:[0x6a1c06,0xff7420,[.26,.08,0]]}],
[{n:'Buzkurdu',coat:[0x6c8aa2,0xdff0fb,[.04,.07,.11]],mini:'Ak Yele',mcoat:[0x2a5c90,0x86c8ff,[.05,.12,.24]]},
{n:'Ayaz Hortlağı',look:['warrior',0x9fd4ff],mini:'Donmuş Nöbetçi',mlook:['warrior',0x4fa8ff]},
{n:'Ayaz Cadısı',look:['mage',0xb8e2ff],mini:'Kırağı Ana',mlook:['mage',0x7a9cff]}],
[{n:'Kül Yürüyen',look:['minion',0x8a7470],mini:'Kömür Ata',mlook:['minion',0xff4a1e]},
{n:'Kor Ejderi',look:['dragon',0xff5226],mini:'Alev Kanat',mlook:['dragon',0xffa028]},
{n:'Kızıl Şövalye',look:['warrior',0xb03a34],mini:'Kara Cellat',mlook:['warrior',0x5a4048]}],
[{n:'Mor Tazı',coat:[0x140a22,0x5a2f86,[.06,.015,.11]],mini:'Gölge Diş',mcoat:[0x2a0a4a,0xa04cff,[.16,.03,.3]]},
{n:'Lanet Cadısı',look:['mage',0xb072ff],mini:'Kara Ana',mlook:['mage',0xff4fb0]},
{n:'Boşluk Yarasası',look:['bat',0x9a4cff],mini:'Boşluk Kanadı',mlook:['bat',0xff3c6e]}]]
// Bir çeşidin iki kampındaki yaratık sayısı [ilk kamp, minibosslu kamp]
const CAMPSIZE=[[[4,5],[5,5],[5,6]],[[5,6],[5,6],[6,6]],[[6,6],[6,6],[6,6]],[[6,6],[6,6],[6,6]],[[6,6],[6,6],[6,6]],[[6,6],[6,6],[6,6]]]
const respawnIn=()=>20+rand()*10 // kampın sonuncusu ölünce grubun birlikte yeniden doğma süresi (sn)
// miniboss: can, kazanç ve eşya ihtimali çarpanı
const MINI={hp:3,pay:3,item:4}
const HUNTDROP=.3 // toplama eşyası bölgedeki bütün yaratıklardan bu ihtimalle düşer; boss ve minibosstan her seferinde
const turOf=(z,i)=>TUR[z]?.[i%3]
const foeName=e=>e.dummy||e.sign||(e.b?bosses[D.z]:e.mini?dg?DG.mini:e.tur.mini:e.tur?e.tur.n:campName(e.camp))
// Sıralı görevler: çeşidi kes, minibossunu kes, sonraki çeşit... sonda boss. Bitince baştan başlar. D.av[bölge]={i: kaçıncı görev, n: ilerleme, r: kaçıncı tur}
const KILL=[[20,15,20],[30,25,30],[50,30,40],[60,40,50],[70,50,60],[80,60,70]]
const chain=(z=D.z)=>D.av[z]??={i:0,n:0,r:0}
// görev: g çeşit sırası, mini ya da boss, need kaç tane, xp ve altın kaç av değerinde
function quest(z=D.z,i=chain(z).i){if(!TUR[z])return null;if(i>5)return{boss:true,name:bosses[z],need:1,pay:12+z*4};let g=i>>1,u=TUR[z][g];return i%2?{g,mini:true,name:u.mini,need:1,pay:5+z}:{g,name:u.n,need:KILL[z][g],pay:Math.round(KILL[z][g]*.4)}}
const questText=q=>q.name+(q.need>1?' kes':q.boss?' · Bölge lideri':' · Miniboss')
function countKill(e){if(dg||!TUR[D.z])return;let c=chain(),q=quest(),u=TUR[D.z][q.g];if(q.boss?!e.b:q.mini?!e.mini||e.tur!=u:e.tur!=u)return
if(++c.n<q.need)return
let xp=chainXP(q),g=chainGold(q);c.n=0;if(++c.i>6){c.i=0;c.r++}
D.g+=g;exp(xp);celebrate('Görev tamam · '+q.name,'+'+xp.toLocaleString('tr')+' XP · +'+g.toLocaleString('tr')+' ◆<br>Sıradaki: '+questText(quest()))}
const chainXP=q=>Math.round(xpHere()*q.pay*roadPay()),chainGold=q=>Math.round((7+D.z*6)*q.pay*petBonus()*roadPay())
// Görevler sayfası: sıranın tamamı; bitenler tikli, şimdiki parlak, ötekiler sönük
function chainPage(z){if(!TUR[z])return '';let c=chain(z)
return '<h2>Sıralı av görevleri</h2><div class="chain">'+[0,1,2,3,4,5,6].map(i=>{let q=quest(z,i),now=i==c.i,done=i<c.i
return '<div class="link'+(done?' ok':now?' now':'')+(q.boss?' boss':q.mini?' mini':'')+'"><i>'+(done?'✓':i+1)+'</i><b>'+q.name+'</b><small>'+(q.boss?'Bölge lideri':q.mini?'Miniboss':q.need+' tane kes')+'</small>'+(now?'<em><i style="width:'+c.n/q.need*100+'%"></i></em><small>'+c.n+' / '+q.need+'</small>':'')+'<small class="prize">'+chainXP(q).toLocaleString('tr')+' XP</small></div>'}).join('')+'</div>'+btn('Göreve git','closeMenu();followTrail()')}
// üstteki tabelada şimdiki görev
function questLine(){let q=quest(),w=globalThis.questWait?.()||0;return w?q.name+' · '+w+' sn sonra doğacak':q.need>1?q.name+' kes · '+chain().n+' / '+q.need:questText(q)}
