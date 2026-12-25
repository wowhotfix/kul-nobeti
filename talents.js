// Statlar, eşya özellikleri, yetenekler ve ganimet seçimi
// Her seviye kendiliğinden: +10 can, +2,5 saldırı, +%0,25 kritik
const baseAtk=lv=>10+Math.floor(lv*2.5),baseCrit=lv=>.1+lv*.0025
// Eşya: ana değer (v) + 30'dan sonra saldırı ve can, 40'ta daha çok, 50'de kritik, 60'ta pet hasarı
const ilv=a=>a.lv||Math.min(D.lv,(a.tier||1)*10)
function itemStats(a){let o={atk:0,hp:0,block:0,crit:0,pet:0};if(!a||!a.v)return o
let s=a.s,lv=ilv(a),k=1+a.r*.39,b=itemBase(lv)*k
if(s==0)o.atk=a.v;else if(s==3)o.block=a.v;else if(s==4)o.crit=Math.round(a.v*5)/10;else o.hp=a.v
if(lv>=30){let more=lv>=40?1:.6;o.atk+=Math.ceil(b*.12*more);if(s==0||s==3||s==4)o.hp+=Math.ceil(b*.8*more);else o.hp+=Math.ceil(b*.25*more)}
if(lv>=50)o.crit+=Math.round(5*k)/10
if(lv>=60)o.pet=Math.round(2*k)
return o}
function gearSum(key){return D.gear.reduce((n,a)=>n+itemStats(a)[key],0)}
function statText(a){let o=itemStats(a),n=x=>String(Math.round(x*10)/10).replace('.',',')
return [o.atk&&'⚔ '+o.atk,o.hp&&'♥ '+o.hp,o.block&&'⬟ '+o.block+' blok',o.crit&&'✧ %'+n(o.crit)+' kritik',o.pet&&'🐾 %'+o.pet+' pet hasarı'].filter(Boolean).join('　')||'—'}
// eşyanın toplam güce katkısı: karşılaştırmalar bununla yapılır
function worth(a){let o=itemStats(a);return Math.round(o.atk*3+o.hp*.35+o.crit+o.block*5+o.pet)}
function diffText(a){let d=worth(a)-worth(D.gear[a.s]);return d>0?'<u class="up">▲ '+d+' güç</u>':d<0?'<u class="down">▼ '+-d+' güç</u>':'Aynı güç'}

// Yetenekler: her seviyede 1 puan, 5 yetenek x 12 = 60, yani 60. seviyede hepsi dolar
const TAL=[
{n:'Beceri Ustası',i:'✹',c:'#ff9d5c',t:r=>'Atıl, Deprem ve Fırtına +%'+r*5+' hasar · Deprem '+(5-r*.2).toFixed(1).replace('.',',')+' sn'},
{n:'Bilge',i:'✦',c:'#ffd76a',t:r=>'+%'+r*2+' tecrübe'},
{n:'Boss Avcısı',i:'♛',c:'#ff7b86',t:r=>'Boss ve minibosslara +%'+r*4+' hasar'},
{n:'Kıyım',i:'⚔',c:'#8fd0ff',t:r=>'Normal yaratıklara +%'+r*3+' hasar'},
{n:'Yağmacı',i:'◆',c:'#8ff0c4',t:r=>'+%'+r*3+' altın · eşya düşme şansı +%'+r*3}],TMAX=12
const skillMul=()=>1+D.tal[0]*.05,xpMul=()=>1+D.tal[1]*.02,foeMul=e=>1+(e.b||e.mini?D.tal[2]*.04:D.tal[3]*.03),lootMul=()=>1+D.tal[4]*.03
function talPoints(){return D.lv-D.tal.reduce((a,b)=>a+b,0)}
function addTalent(j,n){n=Math.min(n,talPoints(),TMAX-D.tal[j]);if(n<=0)return;D.tal[j]+=n;save();menu(1)}
function resetTalents(){D.tal=[0,0,0,0,0];save();menu(1)}
// petler puan istemez, seviyeyle kendiliğinden gelişir
function syncPets(){D.ps=[(D.lv>=15?1:0)+(D.lv>=35?1:0),Math.min(6,Math.floor(D.lv/10)),Math.min(5,Math.floor(D.lv/12)),0]}
function skills(){let left=talPoints(),pct=x=>'%'+(Math.round(x*1000)/10).toString().replace('.',',')
let st=[['⚔ Saldırı',power()],['♥ Can',max()],['✧ Kritik',pct(crit())],['⬟ Blok',blockValue()],['🐾 Pet hasarı',petDamage()],['♛ Boss hasarı','+'+pct(D.tal[2]*.04)],['✦ Tecrübe','+'+pct(D.tal[1]*.02)],['◆ Altın','+'+pct(petBonus()-1)]]
return '<h2>Statlar</h2><div class="stats">'+st.map(x=>'<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('')+'</div><small>Her seviye kendiliğinden: +10 can, +2,5 saldırı, +%0,25 kritik.</small>'
+'<h2 class="split">Yetenekler <b>'+left+' puan</b></h2>'+TAL.map((x,j)=>{let r=D.tal[j]
return '<div class="talent" style="--t:'+x.c+'"><i>'+x.i+'</i><div><b>'+x.n+' <span>'+r+'/'+TMAX+'</span></b><em><i style="width:'+r/TMAX*100+'%"></i></em><small>'+x.t(r)+'</small></div>'+btn('+1','addTalent('+j+',1)',left>0&&r<TMAX)+(left>=5&&r<TMAX?btn('+5','addTalent('+j+',5)'):'')+'</div>'}).join('')
+'<p>Her seviyede 1 puan gelir. 60. seviyede beşi de dolar; önce hangisini açacağını sen seçersin.</p>'+btn('Puanları geri al (ücretsiz)','resetTalents()',left<D.lv)}
// ganimet seçimi: kapatılan nadirlik yerden toplanınca satılır (görev, sandık ve zindan ödülleri hariç)
function takeLoot(a){if(a.keep||D.pick[a.r]!==false)return collect(a);give(price(a));D.autoSales=(D.autoSales||0)+1;return false}
function togglePick(r){D.pick[r]=!D.pick[r];save();menu(0)}
function pickBar(){return '<div class="pick"><small>Topla:</small>'+[0,1,2].map(r=>'<button style="--t:'+colors[r]+'" class="'+(D.pick[r]?'yes':'')+'" onclick="togglePick('+r+')">'+(D.pick[r]?'✓':'✕')+' '+rarity[r]+'</button>').join('')+'</div><small>Kapattığın tür çantaya girmez, düştüğü an satılır.</small>'}
