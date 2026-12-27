// Statlar, eşya özellikleri, yetenekler ve ganimet seçimi
// Her seviye kendiliğinden can ve saldırı artar
const baseAtk=lv=>10+Math.floor(lv*2.2),lifeBase=lv=>Math.round(100+10*lv+.65*lv*lv)
// Eşya: ana değer (v) + 30'dan sonra saldırı ve can, 40'ta daha çok, 60'ta pet hasarı
// Kademe çarpanları: Common = Epic'in 1/3'ü, Rare = 2/3'ü; Tier 0 = Epic +%50, Tier 1 = Tier 0 +%50, Tier 2 = Tier 1 +%100
const RARK=[1.78/3,1.78*2/3,1.78],SETK={T0:RARK[2]*1.5,T1:RARK[2]*1.5*1.5,T2:RARK[2]*1.5*1.5*2}
// Kritik ihtimali yalnız kıyafetten gelir: 13 yuvanın tamamı aynı kademedeyse toplam bu yüzdeye ulaşır (karışık takımda arada kalır)
// Her parça toplamın payını verir: kılıç, kalkan ve zırh parçaları 2/20, takı ve kemer 1/20
const CRITSET={T0:15,T1:35,T2:60},CRITR=[10/3,20/3,10],CRITW=[2,2,2,2,1,2,2,2,1,1,1]
const gearCrit=a=>(CRITSET[a.set]||CRITR[Math.min(2,a.r||0)])*CRITW[a.s]/20
const gearK=a=>SETK[a.set]||RARK[Math.min(2,a.r||0)]
const ilv=a=>a.lv||Math.min(D.lv,(a.tier||1)*10)
function itemStats(a){let o={atk:0,hp:0,block:0,crit:0,pet:0};if(!a||!a.v)return o
o.crit=gearCrit(a)
let s=a.s,lv=ilv(a),k=gearK(a),b=itemBase(lv)*k
if(s==0)o.atk=a.v;else if(s==3)o.block=a.v;else if(s==4)o.atk=Math.ceil(a.v*.3);else if(s==9)o.atk=a.v;else if(s==10)o.pet=Math.round(a.v*3)/10;else o.hp=a.v
if(lv>=30){let more=lv>=40?1:.6;o.atk+=Math.round(b*.12*more);if(s==0||s==3||s==4)o.hp+=b*.8*more;else o.hp+=b*.25*more}
o.hp=Math.round(o.hp*(1+lv/60));o.block=Math.round(o.block*(1+lv/60))
if(lv>=60)o.pet+=2*k
return o}
function gearSum(key){return D.gear.reduce((n,a)=>n+itemStats(a)[key],0)}
function statText(a){let o=itemStats(a),n=x=>String(Math.round(x*100)/100).replace('.',',')
return [o.atk&&'⚔ '+o.atk,o.hp&&'♥ '+o.hp,o.block&&'⬟ '+o.block+' blok',o.crit&&'✧ %'+n(o.crit)+' kritik',o.pet&&'🐾 %'+n(o.pet)+' pet hasarı'].filter(Boolean).join('　')||'—'}
// eşyanın toplam güce katkısı: karşılaştırmalar bununla yapılır
function worth(a){let o=itemStats(a);return Math.round(o.atk*3+o.hp*.15+o.crit+o.block*5+o.pet)}
function diffText(a,old=worn(a)){let d=worth(a)-worth(old);return d>0?'<u class="up">▲ '+d+' güç</u>':d<0?'<u class="down">▼ '+-d+' güç</u>':'Aynı güç'}

// Yetenekler: her seviyede 1 puan, 5 yetenek x 12 = 60, yani 60. seviyede hepsi dolar
const TAL=[
{n:'Beceri Ustası',i:'✹',c:'#ff9d5c',t:r=>'Atıl, Deprem ve Fırtına +%'+r*5+' hasar · Deprem '+(5-r*.2).toFixed(1).replace('.',',')+' sn'},
{n:'Bilge',i:'✦',c:'#ffd76a',t:r=>D.lv>=60?'60. seviyedesin: tecrübe yerine eşya düşme şansı +%'+r*2:'+%'+r*2+' tecrübe · 60’tan sonra eşya düşme şansına döner'},
{n:'Boss Avcısı',i:'♛',c:'#ff7b86',t:r=>'Boss ve minibosslara +%'+r*4+' hasar'},
{n:'Kıyım',i:'⚔',c:'#8fd0ff',t:r=>'Normal yaratıklara +%'+r*3+' hasar'},
{n:'Yağmacı',i:'◆',c:'#8ff0c4',t:r=>'+%'+r*3+' altın · eşya düşme şansı +%'+r*3}],TMAX=12
const skillMul=()=>1+D.tal[0]*.05,xpMul=()=>(1+D.tal[1]*.02)*slotXp(),foeMul=e=>(1+(e.b||e.mini?D.tal[2]*.04:D.tal[3]*.03))*(e.b?1+setBoss():1),lootMul=()=>1+D.tal[4]*.03,dropMul=()=>lootMul()+setDrop()+(D.lv>=60?D.tal[1]*.02:0)
function talPoints(){return D.lv-D.tal.reduce((a,b)=>a+b,0)}
function addTalent(j,n){n=Math.min(n,talPoints(),TMAX-D.tal[j]);if(n<=0)return;D.tal[j]+=n;save();menu(1)}
function resetTalents(){D.tal=[0,0,0,0,0];save();menu(1)}
// petler puan istemez, seviyeyle kendiliğinden gelişir
function syncPets(){D.ps=[(D.lv>=15?1:0)+(D.lv>=35?1:0),Math.min(6,Math.floor(D.lv/10)),Math.min(5,Math.floor(D.lv/12)),0]}
function skills(){let left=talPoints(),pct=x=>'%'+(Math.round(x*1000)/10).toString().replace('.',',')
let st=[['⚔ Saldırı',power()],['♥ Can',max()],['✧ Kritik',pct(crit())],['⬟ Blok',blockValue()],['➶ Hız','+'+pct(haste()-1)],['✺ Büyü gücü','+'+pct(magic()-1)],['🐾 Pet hasarı',petDamage()],['♛ Boss hasarı','+'+pct((1+D.tal[2]*.04)*(1+setBoss())-1)],[D.lv<60?'✦ Tecrübe':'✦ Drop','+'+pct(D.lv<60?D.tal[1]*.02:dropMul()-1)],['◆ Altın','+'+pct(petBonus()-1)]]
return statPage()+'<h2>Toplam</h2><div class="stats">'+st.map(x=>'<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('')+'</div><small>Bunlara ek olarak her seviyede can ve saldırı kendiliğinden artar.</small>'+barPage()
+'<h2 class="split">Yetenekler <b>'+left+' puan</b></h2>'+TAL.map((x,j)=>{let r=D.tal[j]
return '<div class="talent" style="--t:'+x.c+'"><i>'+x.i+'</i><div><b>'+x.n+' <span>'+r+'/'+TMAX+'</span></b><em><i style="width:'+r/TMAX*100+'%"></i></em><small>'+x.t(r)+'</small></div>'+holdBtn('+1','addTalent('+j+',1)',left>0&&r<TMAX)+'</div>'}).join('')
+'<p>Her seviyede 1 puan gelir. 60. seviyede beşi de dolar; önce hangisini açacağını sen seçersin.</p>'+btn('Puanları geri al (ücretsiz)','resetTalents()',left<D.lv)}
// ganimet seçimi: kapatılan nadirlik yerden toplanınca satılır (özel adlı görev eşyaları hariç)
function takeLoot(a){if(a.title||D.pick[a.r]!==false)return collect(a);give(price(a));D.autoSales=(D.autoSales||0)+1;return false}
function togglePick(r){D.pick[r]=!D.pick[r];save();menu(0)}
function pickBar(){return '<div class="pick"><small>Topla:</small>'+[0,1,2].map(r=>'<button style="--t:'+colors[r]+'" class="'+(D.pick[r]?'yes':'')+'" onclick="togglePick('+r+')">'+(D.pick[r]?'✓':'✕')+' '+rarity[r]+'</button>').join('')+'</div><small>Kapattığın tür çantaya girmez, sandık ve boss ödülü olsa bile hemen satılır.</small>'}

// Stat puanı: her seviyede 1, 5 stat x 15 = 75 ama 60. seviyede 60 puan olur, yani yalnız 4'ü tam dolar
// D.st sırası: güç, can, zırh, hız, büyü gücü. Büyü gücü her sınıfta beceri hasarı verir
// Ana stat saldırı da verir, sınıfa göre değişir (D.role: Savaşçı, Mage, Okçu, Rogue): güç, büyü gücü, hız, hız
const pct15=r=>String(r*1.5).replace('.',',')
const MAINST=[0,4,3,3],mainAtk=()=>1+D.st[MAINST[D.role]]*.02
const STAT=[{n:'Güç',i:'⚔',c:'#ff9d5c',t:()=>''},{n:'Can',i:'♥',c:'#ff7b86',t:r=>'+%'+r*3+' can'},{n:'Zırh',i:'⬟',c:'#8fd0ff',t:r=>'−%'+pct15(r)+' alınan hasar'},{n:'Hız',i:'➶',c:'#8ff0c4',t:r=>'+%'+pct15(r)+' vuruş ve koşu hızı'},{n:'Büyü gücü',i:'✺',c:'#c7a8ff',t:r=>'+%'+r*3+' beceri hasarı'}],SMAX=15
const ST0=()=>STAT.map(()=>0),haste=()=>1+D.st[3]*.015,magic=()=>1+D.st[4]*.03+bonus(3)*.03
// eski kayıt (hasar, can, kritik, zırh): kritik statı kalktı, puanları boşa çıkıp oyuncuya döner
function fixStats(){let s=D.st;if(!s)D.st=ST0();else if(s.length==4){D.st=[s[0],s[1],s[3],0,0];D.critBack=s[2]}}
function statPoints(){return D.lv-D.st.reduce((a,b)=>a+b,0)}
function addStat(j){if(statPoints()<=0||D.st[j]>=SMAX)return;D.st[j]++;save();menu(1)}
function resetStats(){D.st=ST0();D.h=Math.min(D.h,max());save();menu(1)}
function statPage(){let left=statPoints()
return '<h2 class="split">Stat puanı <b>'+left+' puan</b></h2>'+(D.critBack&&left?'<small>Kritik statı kalktı, '+D.critBack+' puanın geri döndü. Hız ve büyü gücü yeni statlar.</small>':'')+'<div class="statGrid">'+STAT.map((x,j)=>{let r=D.st[j]
return '<div class="talent" style="--t:'+x.c+'"><i>'+x.i+'</i><div><b>'+x.n+' <span>'+r+'/'+SMAX+'</span></b><em><i style="width:'+r/SMAX*100+'%"></i></em><small>'+[MAINST[D.role]==j&&'+%'+r*2+' saldırı',x.t(r)].filter(Boolean).join(' · ')+'</small></div>'+holdBtn('+1','addStat('+j+')',left>0&&r<SMAX)+'</div>'}).join('')+'</div>'
+'<small>Her seviyede 1 stat, 1 beceri, 1 yetenek puanı gelir. 60. seviyede beş stattan dördü tam dolar, birinden vazgeçersin. Kritik ihtimali yalnız kıyafetten gelir. Düğmeye basılı tutunca seri verir.</small> '+btn('Statları geri al (ücretsiz)','resetStats()',left<D.lv)}
// pet eğitimi: bedel her 10 seviyede artar (3 pet x 10 seviye = yaklaşık 3-4 saat AFK altını)
const PETCOST=[1200,9000,16000,25000,36000,50000]
const petCost=lv=>lv<60?PETCOST[Math.floor(lv/10)]:1e6*2**Math.floor((lv-60)/10) // 60 sonrası lüks: 1 milyon, her 10 seviyede iki katı
const gShort=n=>n>=1e6?String(n/1e6).replace('.',',')+' milyon':n.toLocaleString('tr')
function trainBtn(i,lv){return holdBtn('Eğit · '+gShort(petCost(lv))+' ◆','train('+i+')',D.g>=petCost(lv))}
// savaş tarzı: karakteri mi, petleri mi kasıyorsun
const PATHS=[{n:'Denge',i:'⚖',me:1,pet:1,hp:1,heal:1,d:'Sen ve petlerin normal güçte'},{n:'Kahraman',i:'⚔',me:1.6,pet:.8,hp:1,heal:1.2,d:'Sen +%60 hasar, petler −%20 hasar, +%20 şifa'},{n:'Sürü Lideri',i:'🐾',me:.65,pet:1.8,hp:1.8,heal:1,d:'Petler +%80 hasar ve can, sen −%35 hasar'}]
const path=()=>PATHS[D.path||0]
function setPath(j){if(dg){toast('Zindanda değiştirilemez');return}D.path=j;rally();save();menu(2)}
function pathPage(){return '<h2>Savaş tarzı</h2><div class="paths">'+PATHS.map((x,j)=>'<button class="'+((D.path||0)==j?'on':'')+'" onclick="setPath('+j+')"><i>'+x.i+'</i><b>'+x.n+'</b><small>'+x.d+'</small></button>').join('')+'</div>'}
// basılı tutunca hızlanarak tekrarlanan düğme (dokunuş/tık bir kez çalışır)
function holdBtn(txt,code,ok=true){return '<button '+(ok?'':'disabled')+' data-hold="'+code+'" onclick="'+code+'">'+txt+'</button>'}
let holdTimer=0,held=false
function holdStop(){clearTimeout(holdTimer);holdTimer=0;setTimeout(()=>held=false,30)}
document.getElementById('panel').addEventListener('pointerdown',e=>{let b=e.target.closest('[data-hold]');if(!b||b.disabled||e.button)return
let code=b.dataset.hold,wait=170,id=e.pointerId;clearTimeout(holdTimer);held=false
let run=()=>{if(!held){held=true;try{panel.setPointerCapture(id)}catch{}}
let live=[...document.querySelectorAll('[data-hold]')].find(x=>x.dataset.hold===code);if(panel.hidden||!live||live.disabled){holdStop();return}
(0,eval)(code);wait=Math.max(45,wait*.88);holdTimer=setTimeout(run,wait)}
holdTimer=setTimeout(run,380)})
for(let n of ['pointerup','pointercancel'])addEventListener(n,holdStop,true)
document.getElementById('panel').addEventListener('click',e=>{if(held&&e.target.closest('button')){e.stopPropagation();e.preventDefault()}},true)
document.getElementById('panel').addEventListener('contextmenu',e=>{if(e.target.closest('[data-hold]'))e.preventDefault()})
