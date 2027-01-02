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
let c=clsIn(a);o.atk=Math.round(o.atk*c.atk);o.hp=Math.round(o.hp*(1+lv/60)*c.hp);o.block=Math.round(o.block*(1+lv/60)*c.block)
if(lv>=60)o.pet+=2*k
return o}
function gearSum(key){return D.gear.reduce((n,a)=>n+itemStats(a)[key]*(globalThis.wearK?.(a)??1),0)}
function statText(a){let o=itemStats(a),n=x=>String(Math.round(x*100)/100).replace('.',',')
return [o.atk&&'⚔ '+o.atk,o.hp&&'♥ '+o.hp,o.block&&'⬟ '+o.block+' blok',o.crit&&'✧ %'+n(o.crit)+' kritik',o.pet&&'🐾 %'+n(o.pet)+' pet hasarı'].filter(Boolean).join('　')||'—'}
// eşyanın toplam güce katkısı: karşılaştırmalar bununla yapılır
function worth(a){let o=itemStats(a);return Math.round(o.atk*3+o.hp*.15+o.crit+o.block*5+o.pet)}
function diffText(a,old=worn(a)){if(!fits(a))return a.s?'<u class="down">'+notFit(a)+'</u>':'<u class="up">Takarsan '+clsIn(a).n+' takımına geçersin, üstündekiler gardıroba gider</u>';let d=worth(a)-worth(old);return d>0?'<u class="up">▲ '+d+' güç</u>':d<0?'<u class="down">▼ '+-d+' güç</u>':'Aynı güç'}

// Yetenek ağacı: 30. seviyede açılır, 31-60 arası her seviye 1 puan verir (30 puan)
// İlk beş küllerinden doğuş 1'er, altıncısı 5 puan ekler (10 puan); ikisi birlikte sekiz yeteneğin 40 puanını doldurur
// D.tal sırası kayıtta durur, değiştirme. g: dal
const TALLV=30,TAL=[
{n:'Altın pençe',i:'◆',g:0,m:6,d:'Altın kasan pet',t:r=>'Altın petin bonusuna +%'+r*10+' altın'},
{n:'Yırtıcı',i:'🐾',g:0,m:6,d:'Saldırı peti',t:r=>'Saldırı petinin hasarı +%'+r*10},
{n:'Şifacı',i:'✚',g:0,m:6,d:'Şifa peti',t:r=>'Şifa petinin iyileştirmesi +%'+r*10},
{n:'Canavar avcısı',i:'⚔',g:1,m:6,d:'Canavar hasarı',t:r=>'Senin vuruşların canavarlara +%'+r*10+' hasar'},
{n:'Boss avcısı',i:'♛',g:1,m:6,d:'Boss hasarı',t:r=>'Boss ve minibosslara +%'+r*10+' hasar'},
{n:'Kül bilgesi',i:'✦',g:2,m:6,d:'Doğuş tecrübesi',t:r=>'Küllerinden doğuşun tecrübe bonusu %'+r*20+' artar (şu an '+slotXpText()+')'},
{n:'Altıncı yuva',i:'👻',g:2,m:1,d:'6. ruh yuvası',t:r=>r?'6. ruh yuvası Nöbetçiler sayfasında ruh özüyle açılabilir':'6. ruh yuvasının kilidini kaldırır'},
{n:'Ruh efendisi',i:'✺',g:2,m:3,d:'Nöbetçi hasarı',t:r=>'Nöbetçilerin hasarı +%'+r*25}],TBRANCH=[['Pet','#8ff0c4'],['Savaş','#ff9d5c'],['Ruh','#c7a8ff']]
const TAL0=()=>TAL.map(()=>0),talOpen=()=>D.lv>=TALLV||D.births>0
const birthPts=()=>Math.min(5,D.births)+(D.births>5?5:0),talTotal=()=>Math.max(0,D.lv-TALLV)+birthPts()
// eski beş yeteneğin ve savaş tarzının yeni ağaçta karşılığı olmayan gücü seviyeyle kendiliğinden gelir
const grown=()=>D.lv/60,HEROK=1.6,HEALK=1.2
const skillMul=()=>1+.25*grown(),quakeCd=()=>10,xpMul=()=>(1+.24*grown())*slotXp(),lootMul=()=>1+.36*grown(),dropMul=()=>lootMul()+setDrop()+(D.lv>=60?.24:0)
// mine: oyuncunun kendi vuruşu (nöbetçiler onu tekrarladığı için onlara da geçer)
const foeMul=(e,mine)=>e.b||e.mini?(1+D.tal[4]*.1)*(e.b?1+setBoss():1):mine?1+D.tal[3]*.1:1
const goldTal=()=>D.tal[0]*.1,biteTal=()=>1+D.tal[1]*.1,healTal=()=>1+D.tal[2]*.1,rebornTal=()=>1+D.tal[5]*.2,soulTal=()=>1+D.tal[7]*.25
function fixTalents(){if(D.tal?.length!=TAL.length){D.talNew=D.tal?.some(x=>x>0)||undefined;D.tal=TAL0()}delete D.path}
const talPoints=()=>talTotal()-D.tal.reduce((a,b)=>a+b,0)
function addTalent(j){if(!talOpen()||talPoints()<=0||D.tal[j]>=TAL[j].m)return;D.tal[j]++;delete D.talNew;talSel=j;save();menu(1)}
function resetTalents(){D.tal=TAL0();save();menu(1)}
let talSel=0
function talPick(j){talSel=j;menu(1)}
function treePage(){let left=talPoints(),open=talOpen(),x=TAL[talSel],r=D.tal[talSel],c=TBRANCH[x.g][1]
return '<h2 class="split">Yetenek ağacı <b>'+(open?left+' puan':'🔒 Sv. '+TALLV)+'</b></h2>'+(D.talNew?'<small>Eski yetenekler ve savaş tarzı bu ağaçta birleşti. Eski güçleri artık seviyenle kendiliğinden geliyor.</small>':'')
+'<div class="tree'+(open?'':' shut')+'">'+TBRANCH.map(([n,c],g)=>'<div class="branch" style="--t:'+c+'"><h3>'+n+'</h3>'+TAL.map((x,j)=>x.g!=g?'':'<div class="leaf'+(D.tal[j]?' has':'')+(D.tal[j]>=x.m?' full':'')+(talSel==j?' sel':'')+'" data-tip="t:'+j+'"><button class="pick" onclick="talPick('+j+')"><i>'+x.i+'</i><b>'+x.n+'</b><small>'+x.d+'</small><span>'+D.tal[j]+'/'+x.m+'</span></button>'+holdBtn(D.tal[j]>=x.m?'Dolu':'+1','addTalent('+j+')',open&&left>0&&D.tal[j]<x.m)+'</div>').join('')+'</div>').join('')+'</div>'
+'<div class="talent" style="--t:'+c+'"><i>'+x.i+'</i><div><b>'+x.n+' <span>'+r+'/'+x.m+'</span></b><em><i style="width:'+r/x.m*100+'%"></i></em><small>'+x.t(r)+(r&&r<x.m?'<br>Sonraki: '+x.t(r+1):r?'':'<br>İlk puan: '+x.t(1))+'</small></div></div>'
+'<p>Yeteneğin üstüne gelince (telefonda dokununca) ne işe yaradığı açılır. Sıra zorunluluğu yok, puanını istediğin yeteneğe verirsin. Ağaç '+TALLV+'. seviyede açılır, sonraki her seviye 1 puan verir: 60. seviyede 30 puan. İlk beş küllerinden doğuş 1’er, altıncısı 5 puan ekler ve 40 puanla ağacın tamamı dolar. Doğuş puanların kalıcıdır, 1. seviyede de kullanılır (şu an '+birthPts()+'/10).</p>'+btn('Puanları geri al (ücretsiz)','resetTalents()',D.tal.some(x=>x>0))}
// petler puan istemez, seviyeyle kendiliğinden gelişir
function syncPets(){D.ps=[(D.lv>=15?1:0)+(D.lv>=35?1:0),Math.min(6,Math.floor(D.lv/10)),Math.min(5,Math.floor(D.lv/12)),0]}
let skTab=0
function skTabs(){return '<div class="bagTabs">'+[['Stat',statPoints()],['Beceri',skPoints()],['Yetenek',talOpen()?talPoints():0]].map(([n,p],i)=>btn(n+(p>0?' · '+p:''),'skTab='+i+';menu(1)',skTab!=i)).join('')+'</div>'}
function skills(){return skTabs()+[totalPage,barPage,treePage][skTab]()}
function totalPage(){let pct=x=>'%'+(Math.round(x*1000)/10).toString().replace('.',',')
let st=[['⚔ Saldırı',power()],['♥ Can',max()],['✧ Kritik',pct(crit())],['⬟ Blok',blockValue()],['➶ Hız','+'+pct(haste()-1)],['✺ Büyü gücü','+'+pct(magic()-1)],['🐾 Pet hasarı',petDamage()],['♛ Boss hasarı','+'+pct((1+D.tal[4]*.1)*(1+setBoss())-1)],[D.lv<60?'✦ Tecrübe':'✦ Drop','+'+pct((D.lv<60?xpMul():dropMul())-1)],['◆ Altın','+'+pct(petBonus()-1)]]
return statPage()+'<h2>Toplam</h2><div class="stats">'+st.map(x=>'<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>').join('')+'</div><small>Bunlara ek olarak her seviyede can, saldırı, beceri hasarı ve altın kendiliğinden artar.</small>'}
// ganimet seçimi: kapatılan nadirlik yerden toplanınca satılır (özel adlı görev eşyaları hariç)
function takeLoot(a){if(a.title||D.pick[a.r]!==false||a.s==0&&wantsArm())return collect(a);give(price(a));D.autoSales=(D.autoSales||0)+1;return false}
function togglePick(r){D.pick[r]=!D.pick[r];save();menu(0)}
function pickBar(){return '<div class="pick"><small>Topla:</small>'+[0,1,2].map(r=>'<button style="--t:'+colors[r]+'" class="'+(D.pick[r]?'yes':'')+'" onclick="togglePick('+r+')">'+(D.pick[r]?'✓':'✕')+' '+rarity[r]+'</button>').join('')+'</div><small>Kapattığın tür çantaya girmez, sandık ve boss ödülü olsa bile hemen satılır.</small>'}

// Stat puanı: her seviyede 1, 5 stat x 20 = 100 ama 60. seviyede 60 puan olur, yani yalnız 3'ü tam dolar
// D.st sırası: güç, can, zırh, hız, büyü gücü. Büyü gücü her sınıfta beceri hasarı verir
// Ana stat saldırı da verir, sınıfa göre değişir (D.role: Savaşçı, Mage, Okçu, Rogue): güç, büyü gücü, hız, hız
const pctOf=x=>String(Math.round(x*10)/10).replace('.',',')
// Savaşçıda hız ve büyü gücünün hasar katkısı güçten yaklaşık %10 az olacak şekilde ölçüldü; diğer sınıflarda tam değer
const HASTEK=()=>D.role?.015:.013,MAGICK=()=>D.role?.03:.021
const MAINST=[0,4,3,3],mainAtk=()=>1+D.st[MAINST[D.role]]*.02
const STAT=[{n:'Güç',i:'⚔',c:'#ff9d5c',t:()=>''},{n:'Can',i:'♥',c:'#ff7b86',t:r=>'+%'+r*3+' can'},{n:'Zırh',i:'⬟',c:'#8fd0ff',t:r=>'−%'+pctOf(r*1.5)+' alınan hasar'},{n:'Hız',i:'➶',c:'#8ff0c4',t:r=>'+%'+pctOf(r*100*HASTEK())+' vuruş, beceri ve koşu hızı'},{n:'Büyü gücü',i:'✺',c:'#c7a8ff',t:r=>'+%'+pctOf(r*100*MAGICK())+' beceri hasarı'}],SMAX=20
const ST0=()=>STAT.map(()=>0),haste=()=>1+D.st[3]*HASTEK(),magic=()=>1+D.st[4]*MAGICK()+bonus(3)*.03
// eski kayıt (hasar, can, kritik, zırh): kritik statı kalktı, puanları boşa çıkıp oyuncuya döner
function fixStats(){let s=D.st;if(!s)D.st=ST0();else if(s.length==4){D.st=[s[0],s[1],s[3],0,0];D.critBack=s[2]}}
function statPoints(){return D.lv-D.st.reduce((a,b)=>a+b,0)}
function addStat(j){if(statPoints()<=0||D.st[j]>=SMAX)return;D.st[j]++;save();menu(1)}
function resetStats(){D.st=ST0();D.h=Math.min(D.h,max());save();menu(1)}
function statPage(){let left=statPoints()
return '<h2 class="split">Stat puanı <b>'+left+' puan</b></h2>'+(D.critBack&&left?'<small>Kritik statı kalktı, '+D.critBack+' puanın geri döndü. Hız ve büyü gücü yeni statlar.</small>':'')+'<div class="statGrid">'+STAT.map((x,j)=>{let r=D.st[j]
return '<div class="talent" data-tip="p:'+j+'" style="--t:'+x.c+'"><i>'+x.i+'</i><div><b>'+x.n+' <span>'+r+'/'+SMAX+'</span></b><em><i style="width:'+r/SMAX*100+'%"></i></em><small>'+[MAINST[D.role]==j&&'+%'+r*2+' saldırı',x.t(r)].filter(Boolean).join(' · ')+'</small></div>'+holdBtn('+1','addStat('+j+')',left>0&&r<SMAX)+'</div>'}).join('')+'</div>'
+'<small>Her seviyede 1 stat ve 1 beceri puanı gelir. 60. seviyede beş stattan üçü tam dolar. Savaşçı için doğal seçim güç, can ve zırhtır; hız ve büyü gücü hasara güçten biraz az katkı verir. Kritik ihtimali yalnız kıyafetten gelir. Düğmeye basılı tutunca seri verir.</small> '+btn('Statları geri al (ücretsiz)','resetStats()',left<D.lv)}
// pet eğitimi: bedel her 10 seviyede artar (3 pet x 10 seviye = yaklaşık 3-4 saat AFK altını)
const PETCOST=[1200,9000,16000,25000,36000,50000]
const petCost=lv=>lv<60?PETCOST[Math.floor(lv/10)]:1e6*2**Math.floor((lv-60)/10) // 60 sonrası lüks: 1 milyon, her 10 seviyede iki katı
const gShort=n=>n>=1e6?String(n/1e6).replace('.',',')+' milyon':n.toLocaleString('tr')
function trainBtn(i,lv){return holdBtn('Eğit · '+gShort(petCost(lv))+' ◆','train('+i+')',D.g>=petCost(lv))}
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
