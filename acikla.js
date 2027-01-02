// Yetenek, beceri ve stat açıklamaları: fareyle üstüne gelince, telefonda dokununca açılır (kutu ve fare takibi ashes.js'te)
const SPIRITINFO='<b>Ruh (nöbetçi) nedir?</b> 60. seviyede küllerinden doğunca eski savaşçın ruh olarak yanında kalır ve sen vurdukça hasarının bir payını tekrarlar. Açtığın her ruh yuvası ayrıca kalıcı +%100 tecrübe verir.'
const noPet=(i,n)=>!D.pack[i]?'Bu petin henüz yok, önce Pet sayfasından al.':!roster().includes(i)?n+' şu an aktif değil. Pet sayfasında öne al, yoksa etkisi olmaz.':''
// ne: ne yapar, neden: kime yarar, uyar: şu an işe yaramıyorsa nedeni
const TALINFO=[
{ne:'Altın petin (Kehribar Tazı) yanındayken canavarlardan ve görevlerden daha çok altın kazanırsın.',neden:'Petlerini daha hızlı eğitmek istiyorsan. Eğitim altınla yapılır.',uyar:()=>noPet(0,'Altın petin')},
{ne:'Saldırı petin (Kor Mastı) daha sert ısırır.',neden:'Pet hasarına oynuyorsan. Senin kendi vuruşunu artırmaz.',uyar:()=>noPet(1,'Saldırı petin')},
{ne:'Şifa petin (Ay Muhafızı) her vuruşunda sana daha çok can verir.',neden:'Bosslarda ölüyorsan ya da AFK’da daha uzun dayanmak istiyorsan.',uyar:()=>noPet(2,'Şifa petin')},
{ne:'Kendi vuruşların ve becerilerin normal canavarlara daha çok vurur. Ruhların vuruşunu tekrarladığı için onlar da güçlenir.',neden:'Seviye ve altın kasarken kampları daha hızlı temizlersin. Bosslara etkisi yok.'},
{ne:'Bosslara ve minibosslara verdiğin bütün hasar artar, pet ve ruh hasarı da buna dahil.',neden:'Tier bossları, ruh bossları ve Kül Kulesi için. 60’tan sonra en çok işine yarayan yeteneklerden biri.'},
{ne:'Ruh yuvalarından gelen kalıcı tecrübe bonusunu büyütür. Örneğin bonusun +%100 ise 1 puanla +%120, 6 puanla +%220 olur.',neden:'Küllerinden doğduktan sonra 60’a çok daha çabuk dönersin. Ne kadar çok yuvan varsa o kadar kazandırır. 60. seviyedeyken tecrübe işe yaramaz, puanını geri alıp başka yere verebilirsin.',uyar:()=>D.slots<2&&!D.births?'Henüz ruh bonusun yok. İlk doğuşundan ya da 2. yuvadan sonra çalışmaya başlar.':'',ruh:1},
{ne:'6. ruh yuvasını açabilmeni sağlar. Yuva ayrıca '+SLOTP[5]+' ruh özü ister.',neden:'6. ruh diğerlerinin iki katı vurur ve yuvası +%100 tecrübe daha verir. İlk 5 yuvan açılmadan gerekmez.',uyar:()=>D.slots>5?'6. yuvan zaten açık, bu puana artık ihtiyacın yok.':D.slots<5?'Şu an '+D.slots+' yuvan açık.':'',ruh:1},
{ne:'Yanındaki bütün ruhlar daha çok vurur. 3 puanda normal bir ruh hasarının %50’si yerine %87,5’ini tekrarlar.',neden:'Yanında 2 ya da daha çok ruh varsa hasarını en çok artıran yeteneklerden biri.',uyar:()=>ghostOn().length?'':'Yanında henüz ruh yok, ilk doğuşundan sonra çalışır.',ruh:1}]
const SKINFO={
1:'Hem saldırı hem kaçış: bossun kırmızı alanından çıkmak için kullan. AFK yalnız kaçarken atılır.',
2:'Etrafın sarılınca kullan. Kalabalık kamplarda en çok işe yarayan beceri.',
4:'Düşmanlar önünde sıralıyken kullan, uzaktakilere de ulaşır.',
5:'Boss dövüşünden ve diğer becerilerden hemen önce bas, hepsi daha çok vurur. Puan verdikçe hasar artışı büyür.',
6:'Boss için en iyi tek hedef becerisi, üstelik canını doldurur.',
7:'En güçlü vuruşun. Temel beklemesi 60 sn, hız statı kısaltır ama 45 sn’nin altına inmez. Bossa ya da kalabalığa sakla; AFK da öyle kullanır.'}
const STATINFO=[
'Kılıç vuruşunu ve bütün becerilerini güçlendirir, ruhların da onunla güçlenir. Savaşçının ana hasar statı.',
'Can havuzunu büyütür. İksir ve can yenileyen beceriler yüzdeyle çalıştığı için onlar da daha çok can verir.',
'Düşmandan yediğin her vuruşu azaltır. Bosslarda ölüyorsan can ile birlikte ver.',
'Daha sık vurursun, becerilerin daha çabuk dolar ve daha hızlı koşarsın.',
'Yalnız becerilerini güçlendirir (Atıl, Deprem, Kılıç Dalgası, Kan Darbesi, Fırtına). Düz kılıç vuruşuna etkisi yok.']
function infoTip(k,i){let box=(c,n,sub,body)=>'<b style="color:'+c+'">'+n+'</b> <small>'+sub+'</small>'+body,pt=(a,b)=>'<small>'+a+'</small>'+(b?'<small class="up">'+b+'</small>':'')
if(k=='t'){let x=TAL[i],o=TALINFO[i],r=D.tal[i],w=o.uyar?.();return box(TBRANCH[x.g][1],x.n,r+'/'+x.m,'<p>'+o.ne+'</p><p><b>Kime yarar?</b> '+o.neden+'</p>'+(w?'<p class="warn">⚠ '+w+'</p>':'')+pt(r?'Şu an: '+x.t(r):'Henüz puan vermedin',r<x.m?(r?'Sonraki puan: ':'İlk puan: ')+x.t(r+1):'')+(o.ruh?'<p class="lore">'+SPIRITINFO+'</p>':''))}
if(k=='p'){let x=STAT[i],r=D.st[i],f=r=>[MAINST[D.role]==i&&'+%'+r*2+' saldırı',x.t(r)].filter(Boolean).join(' · ');return box(x.c,x.n,r+'/'+SMAX,'<p>'+STATINFO[i]+'</p>'+pt('Şu an: '+f(r),r<SMAX?'Sonraki puan: '+f(r+1):''))}
if(i==0)return box('#ffe2a6','Vur','','<p>'+arm().hit+' Basılı tutarsan sürekli vurur.</p>')
if(i==3)return box('#ffe2a6','İksir','R','<p>Canının %30’unu yeniler. 3 saniyede bir içilir, AFK canın %60’ın (zindanda ve bosslarda %75’in) altına inince kendisi içer. Çantanda azken sık, çokken seyrek düşer; '+POT.many+' olunca harcayana kadar düşmez.</p>')
let x=SK[i],r=D.sk[i];return box('#ffe2a6',x.n,open_(i)?r+'/'+SKMAX:'🔒 Sv. '+x.lv,'<p>'+x.d+'.</p><p><b>Ne zaman?</b> '+(x.info||SKINFO[i])+'</p>'+pt((x.cd?'Bekleme: '+pctOf(cdOf(i))+' sn · ':'')+(i==5?x.gain||'Nara gücü':'Hasar')+' +%'+Math.round(r*SKSTEP*100),r<SKMAX?'Sonraki puan: +%'+Math.round((r+1)*SKSTEP*100):''))}
// telefon: karta dokununca açılır, bir sonraki dokunuşta kapanır; +1 ve tuş düğmeleri açmaz
let tapKind=''
addEventListener('pointerdown',e=>tapKind=e.pointerType,true)
document.getElementById('panel').addEventListener('click',e=>{if(tapKind=='mouse'||e.target.closest('[data-hold],.keys'))return
let b=e.target.closest('[data-tip]'),c=b?.dataset.tip;if(!c||!/^[tkp]:/.test(c))return
let q=b.getBoundingClientRect();tipEl.innerHTML=tipFor(c);tipEl.dataset.c=c;tipEl.hidden=false
let w=tipEl.offsetWidth,h=tipEl.offsetHeight,y=q.bottom+6;if(y+h>innerHeight-6)y=q.top-h-6
tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,q.left+q.width/2-w/2))+'px';tipEl.style.top=Math.max(6,Math.min(innerHeight-h-6,y))+'px'},true)
