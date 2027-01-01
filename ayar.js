// Ayarlar: ekranda uçan yazılar tek tek açılıp kapanır, seçim kayıtta durur
const SHOWS={hit:['Verdiğim hasar','Vuruş, kritik, beceri, pet ve nöbetçi hasarı',['me','crit','skill','pet']],hurt:['Aldığım hasar','Yediğin ve petinin engellediği hasar',['hurt','block']],
xp:['Kazanılan XP','Her canavardan gelen tecrübe, örneğin +50 XP',['xp']],gain:['Altın ve can','Toplanan altın ve yenilenen can',['info','heal']]}
const shows=kind=>{for(let k in SHOWS)if(SHOWS[k][2].includes(kind))return D.show?.[k]!==false;return true}
const isOn=k=>D.show?.[k]??k!='calm' // calm dışındaki her seçenek açık başlar
function setShow(k){D.show??={};D.show[k]=!isOn(k);save();menu(10)}
function setAll(on){D.show??={};for(let k in SHOWS)D.show[k]=on;save();menu(10)}
// son 5 dakikalık oyun süresinde kazanılan tecrübeden seviye hızı
let xpLog=[],xpFrom=0
function xpSeen(n){if(!xpLog.length)xpFrom=t;xpLog.push([t,n]);while(xpLog[0][0]<t-300)xpLog.shift()}
function paceText(){if(D.lv>=60)return 'En üst seviyedesin.'
let span=Math.min(300,t-xpFrom);if(!xpLog.length||span<60)return 'Bir dakika avlanınca burada görünür.'
let per=xpLog.filter(x=>x[0]>=t-300).reduce((a,x)=>a+x[1],0)/span*60;if(per<1)return 'Son 5 dakikada XP kazanmadın.'
return 'Dakikada '+Math.round(per).toLocaleString('tr')+' XP · bir seviye yaklaşık '+pctOf(need()/per)+' dakika'}
// vuruş hissi: ses, sarsıntı ve titreşim (vurus.js okur)
const FEELS={snd:['Vuruş sesleri','Kılıç, isabet ve beceri patlaması; AFK sırasında kısık çalar'],shk:['Ekran sarsıntısı','Kritik, beceri ve ölümcül vuruşta kamera sarsılır'],calm:['Sarsıntı ve parlamayı azalt','Kamera daha az oynar, parlamalar ve düz kırmızı vuruş söner'],blood:['Kan','2. ve 3. vuruşta düşmandan kan sıçrar, yere ve kılıca kısa süre iz kalır'],...(navigator.vibrate&&navigator.maxTouchPoints?{vib:['Titreşim','Kritikte ve becerilerde telefon titrer, AFK sırasında titremez']}:{})}
const feels=k=>isOn(k)
function switches(SHOWS){return Object.keys(SHOWS).map(k=>{let on=isOn(k)
return '<div class="row"><div>'+SHOWS[k][0]+'<small>'+SHOWS[k][1]+'</small></div><button class="switch'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="'+SHOWS[k][0]+'" onclick="setShow(\''+k+'\')"><i></i>'+(on?'Açık':'Kapalı')+'</button></div>'}).join('')}
const DAYNIGHT=['Gece ve gündüz','İlk haritada güneş, gölge, karanlık ve sokak lambaları; kapalıyken hep aynı ışık kalır']
const WORLDSHOW=['Yeni büyük harita','1-40 seviye arası tek büyük harita; oyun yavaşlarsa kapat, eski kısa yollara dönersin']
const VIEWS={world:WORLDSHOW,hq:['Yüksek grafik (deneme)','İlk haritada taş yol, ıslak zemin ve yansıma; oyun yavaşlarsa kapat'],dn:DAYNIGHT}
const PHONEVIEWS={world:WORLDSHOW,sharp:['Keskin görüntü','Telefonda daha net çizim; telefon ısınırsa ya da pil hızlı biterse kapat'],dn:DAYNIGHT}
function setPage(){return (globalThis.fullRow?.()||'')+'<h2>Görüntü</h2>'+switches(LITE?PHONEVIEWS:VIEWS)+'<h2>Vuruş hissi</h2>'+switches(FEELS)+'<h2>Ekrandaki yazılar</h2>'+switches(SHOWS)
+btn('Hepsini aç','setAll(true)')+' '+btn('Hepsini kapat','setAll(false)')+'<h2>Seviye hızın</h2><p>'+paceText()+'</p><p><small>Sürüm '+VERSION+'</small></p>'}
$('setBtn').onclick=()=>menu(10)
