// Eşya sınıfları: her set, silah ve takı tek bir sınıfındır (a.c) ve yalnız o sınıfın silahıyla takılır.
// Dört takım var: kılıç + kalkan, asa + küre, yay + sadak, çift hançer. Sınıf, ARMS'taki silahın anahtarıdır.
// Denge: atk, hp, block eşyanın verdiği değerin çarpanı; take alınan hasarın çarpanı. Hepsi buradan ayarlanır.
// name: sıradan eşyanın adı, poss: takım adındaki hâli. Sıra yuva türü: 1. el, göğüs, kask, 2. el, yüzük, pantolon, eldiven, bot, kemer, kolye, küpe
const CLS={
kilic:{n:'Savaşçı',ink:'#ffb27a',who:'Muhafızı',d:'Yüksek zırh ve can, dengeli hasar',atk:1,hp:1,block:1,take:1,
name:['Kılıç','Göğüslük','Kask','Kalkan','Mühür Yüzük','Zırhlı Pantolon','Zırhlı Eldiven','Zırhlı Bot','Zırh Kemeri','Madalyon','Halka Küpe']},
asa:{n:'Büyücü',ink:'#c3a2ff',who:'Kâhini',d:'Çok yüksek hasar, düşük zırh ve can',atk:1.4,hp:.65,block:.5,take:1.25,
name:['Asa','Cübbe','Büyücü Başlığı','Küre','Rün Yüzüğü','Kumaş Pantolon','Büyücü Eldiveni','Kumaş Ayakkabı','Kuşak','Rün Kolyesi','Rün Küpesi'],
poss:['Asası','Cübbesi','Başlığı','Küresi','Yüzüğü','Pantolonu','Eldiveni','Ayakkabısı','Kuşağı','Kolyesi','Küpesi']},
yay:{n:'Okçu',ink:'#9be08a',who:'Avcısı',d:'Yüksek hasar, düşük zırh ve can',atk:1.4,hp:.7,block:.55,take:1.2,
name:['Yay','Deri Yelek','Kukuleta','Sadak','Nişancı Yüzüğü','Deri Pantolon','Okçu Eldiveni','İz Sürücü Çizmesi','Ok Kemeri','Tüy Kolye','Tüy Küpe'],
poss:['Yayı','Yeleği','Kukuletası','Sadağı','Yüzüğü','Pantolonu','Eldiveni','Çizmesi','Kemeri','Kolyesi','Küpesi']},
hancer:{n:'Suikastçı',ink:'#ff8fa0',who:'Gölgesi',d:'En yüksek hasar, en düşük zırh ve can',atk:1.45,hp:.6,block:.4,take:1.35,
name:['Hançer','Gölge Yeleği','Maske','Sol Hançer','Zehirli Yüzük','Gölge Pantolonu','Sessiz Eldiven','Sessiz Çizme','Hançer Kemeri','Diş Kolye','Diş Küpe'],
poss:['Hançeri','Yeleği','Maskesi','Sol Hançeri','Yüzüğü','Pantolonu','Eldiveni','Çizmesi','Kemeri','Kolyesi','Küpesi']}}
const clsW=(k,s)=>ARMS[k]?.wear[s]||'' // o sınıfta bu yuvanın model türü (a.w)
const clsOf=a=>a?.c||Object.keys(ARMS).find(k=>a?.w&&clsW(k,a.s)==a.w)||'kilic'
const clsIn=a=>CLS[clsOf(a)]
// üstündekilerin sınıfı: silah belirler; silah yoksa giyili parçalar. Hiçbir şey yoksa boş, her şey takılabilir
const curCls=()=>{let a=D.gear[0]?.v?D.gear[0]:D.gear.find(a=>a?.v);return a?clsOf(a):''}
const closetOf=k=>(D.dolap??={})[k]??=[]
const fits=a=>!curCls()||clsOf(a)==curCls()
const takeMul=()=>(CLS[curCls()]||CLS.kilic).take
const kindName=a=>clsIn(a).name[a.s]||slots[a.s]
const sameKind=(a,b)=>clsOf(a)==clsOf(b)
const clsTag=a=>'<x-k class="cls" style="--k:'+clsIn(a).ink+'">'+clsIn(a).n+'</x-k>'
// kutunun köşesindeki küçük sınıf işareti
const CLSART={kilic:'<path d="M12 2L20 5V12Q19 18 12 22Q5 18 4 12V5Z"/>',asa:'<path d="M12 2L14.500 9.500L22 12L14.500 14.500L12 22L9.500 14.500L2 12L9.500 9.500Z"/>',yay:'<path d="M6 2Q20 6 20 12Q20 18 6 22M6 2V22M2 12H16" fill="none" stroke="currentColor" stroke-width="3"/>',hancer:'<path d="M3 3L13 13M21 3L11 13M8 21L14 15M16 21L10 15" fill="none" stroke="currentColor" stroke-width="3.400"/>'}
const clsMark=a=>'<svg class="clsMark" viewBox="0 0 24 24" style="--k:'+clsIn(a).ink+'">'+CLSART[clsOf(a)]+'</svg>'
// eşyayı başka sınıfa çevirir (yalnız GM ve eski kayıtlar), takım adını da yeniler
function asCls(a,k){if(!a?.v||!ARMS[k])return a;a.c=k;let w=clsW(k,a.s);if(w)a.w=w;else delete a.w;if(a.set)a.title=setItem(a.set,a.s,k).title;return a}
const setTitle=(t,s,k)=>k=='kilic'?(isArmor(s)?T0SET.find(x=>x.s==s).n.replace('Kül',TIER[t].n):TIER[t].n+' Muhafızı '+(JEWEL[s]||(t=='T2'&&!s?'Dev Kılıcı':WEAPON[s])))+' ('+t+')':TIER[t].n+' '+CLS[k].who+' '+CLS[k].poss[s]+' ('+t+')'

// Bir sınıfın çantadaki ve kendi dolabındaki en iyi takımı: yuva sırasıyla 13 eşya ya da null. keep: üstündekiler yerinde kalır, yalnız boşlar dolar. any: seviyesi yetmeyenler de
function loadout(k,{keep=false,any=false}={}){let out=GEARS.map(()=>null),pool=[...D.stash,...(D.dolap?.[k]||[])].filter(a=>a?.v&&!a.kind&&clsOf(a)==k&&(any||canWear(a))),best=(a,b)=>worth(b)-worth(a)
for(let s of new Set(GEARS.map(typeOf))){let js=GEARS.filter(j=>typeOf(j)==s),on=js.map(j=>D.gear[j]).filter(a=>a?.v&&clsOf(a)==k),rest=pool.filter(a=>a.s==s).sort(best)
let top=(keep?[...on,...rest]:[...on,...rest].sort(best)).slice(0,js.length)
for(let j of js)if(top.includes(D.gear[j])){out[j]=D.gear[j];top.splice(top.indexOf(D.gear[j]),1)}
for(let j of js)if(!out[j]&&top.length)out[j]=top.shift()}
return out}
const worthOf=l=>l.reduce((n,a)=>n+(a?.v?worth(a):0),0)
// takımı giydirir, hiçbir eşya kaybolmaz ya da çoğalmaz. Çıkan parça takımla aynı sınıftansa çantaya, değilse kendi sınıfının dolabına gider.
// Çantada yer kalmadıysa aynı sınıfın parçası da dolabına gider
function putOn(l){let out=D.gear.filter(a=>a?.v&&!l.includes(a)),k=clsOf(l.find(a=>a?.v));D.stash=D.stash.filter(a=>!l.includes(a));for(let c in D.dolap)D.dolap[c]=D.dolap[c].filter(a=>!l.includes(a))
for(let a of out){let c=clsOf(a);if(c==k&&D.stash.length<32)D.stash.push(a);else closetOf(c).push(a)}
D.gear=GEARS.map(j=>l[j]||{s:typeOf(j),v:0,r:0,tier:1})}
// başka sınıfın silahını takmak bütün takımı değiştirir
function swapCls(a){let l=loadout(clsOf(a));l[0]=a;putOn(l);blow=null;target=null}
const notFit=a=>clsIn(a).n+' eşyası. Takmak için önce '+ARMS[clsOf(a)]?.n.toLocaleLowerCase('tr')+' kuşan'
// boş kalan 2. el çantadan ya da dolaptan tamamlanır
function matchOff(){if(D.gear[3]?.v)return ''
let l=D.gear.slice(),best=loadout(curCls())[3];if(!best)return '';l[3]=best;putOn(l);return kindName(best)}
// "En iyileri kuşan": kendi sınıfının en iyisi. Orada yapacak bir şey yoksa ve düşen eşya seçimindeki sınıfın takımı daha güçlüyse ona geçer
function bestLoad(){let now=curCls()||jobOf(),l=loadout(now),j=jobOf();if(j!=now&&l.every((a,i)=>!a||a===D.gear[i])){let o=loadout(j);if(o[0]&&worthOf(o)>worthOf(l))return{k:j,l:o,swap:true}}
return{k:now,l,swap:false}}

// Eski kayıt: eşyalara sınıf yazılır. Türü belli olanlar kendi sınıfına, ortak sayılan zırh ve takılar Savaşçı'ya geçer.
// Hiç kılıcı olmayan oyuncuda ortak parçalar elindeki silahın sınıfına geçer ki üstü boş kalmasın.
function giveClass(){let bag=[...D.gear,...D.stash,...Object.values(D.incoming)],all=a=>a?.v&&!a.kind,fresh=0
let own=armType(),base=own!='kilic'&&!bag.some(a=>all(a)&&a.s==0&&clsOf(a)=='kilic')?own:'kilic'
let tag=(a,k)=>{if(!all(a))return;if(a.w=='kitap')a.w='kure';if(a.c)return;fresh++;let c=a.w&&KINDS[a.w]?clsOf(a):k;a.c=c;let w=clsW(c,a.s);if(w)a.w=w;else delete a.w}
for(let a of bag)tag(a,base)
for(let k in D.dolap||{})for(let a of D.dolap[k]||[])tag(a,ARMS[k]?k:'kilic')
for(let x of D.spirits){let k=x.gear[0]?.v?clsOf(x.gear[0]):'kilic';for(let a of x.gear)tag(a,k)}
// karışık giyilmişse en güçlü olan sınıfın takımı üstünde kalır, gerisi kendi dolabına gider
if(new Set(D.gear.filter(all).map(clsOf)).size>1){let sum=k=>worthOf(D.gear.filter(a=>all(a)&&clsOf(a)==k)),ks=Object.keys(ARMS).filter(k=>loadout(k)[0]).sort((a,b)=>sum(b)-sum(a)),k=ks[0]||curCls()
putOn(loadout(k,{keep:true}));bagNotice='Artık her eşya bir sınıfın. '+CLS[k].n+' takımın üstünde, uymayanlar gardıropta'}
return fresh}
