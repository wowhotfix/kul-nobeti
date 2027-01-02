// Silah türleri. Beceriler, menzil, duruş ve sesler sınıfa değil 1. eldeki silaha bağlıdır; karakter hepsini takabilir.
// Yeni silah: KINDS'e eşyası, ARMS'a davranışı eklenir. Eşyanın türü a.w'de durur; w yoksa kılıç, kalkan, göğüslük ve kask sayılır, eski kayıtlar değişmez.
// s: yuva (0: 1. El, 3: 2. El), n: ad, t: takım adındaki hâli, off: yanına yakışan 2. el
const KINDS={yay:{s:0,n:'Yay',t:'Yayı',off:'sadak'},asa:{s:0,n:'Asa',t:'Asası',off:'kitap'},
sadak:{s:3,n:'Sadak',t:'Sadağı'},kitap:{s:3,n:'Büyü Kitabı',t:'Büyü Kitabı'},cubbe:{s:1,n:'Cübbe',t:'Cübbesi'},baslik:{s:2,n:'Büyücü Başlığı',t:'Başlığı'}}
// hero: bu silahla anılan ad, far: uzaktan vurur, range: menzil, test: kuklanın uzaklığı, art: beceri resimleri, wear: GM'de birlikte giyilenler (yuva: tür)
// skills: silahın becerileri (skills.js'teki SK'nin üstüne yazar), info: "Ne zaman?" yazısı, hit: düz vuruşun açıklaması
const ARMS={kilic:{n:'Kılıç',hero:'Savaşçı',range:()=>2.35,test:1.6,hit:'Düz kılıç vuruşu.',wear:{}},
asa:{n:'Asa',hero:'Büyücü',far:1,range:()=>SPELL.range,test:SPELL.test,hit:'Ateş topu. Yürürsen şarj bozulur.',wear:{0:'asa',3:'kitap',1:'cubbe',2:'baslik'},art:'asa',skills:{
2:{n:'Buz Mızrağı',d:'Aynı hedefe art arda 3 mızrak, toplam '+inTr(SPELL.skill[2].power)+' kat hasar. Sonuncusu dondurur. Bosslar donmaz',info:'Tek hedefe en sık kullanacağın büyü. Donan düşman 1,3 sn sana vuramaz.'},
4:{n:'Yıldırım',d:'Gökten düşen şimşek hedefe '+inTr(SPELL.skill[4].power)+' kat hasar verir, yanındakilere yarısını vurur',info:'Düşmanlar sıkışıkken ortadakine at.'},
5:{n:'Ayaz Çemberi',gain:'Hasar artışı',get d(){return 'Çevrendeki herkese '+inTr(SPELL.skill[5].power)+' kat hasar, 1,4 sn dondurur. 8 sn boyunca +%'+ragePct()+' hasar. Bosslar donmaz'},info:'Düşmanlar dibine girince kullan. Puan verdikçe hasar artışı büyür.'},
6:{n:'Mezar',d:'Yer açılır, hedef içine düşer ve üstü kapanır: '+inTr(SPELL.skill[6].power)+' kat hasar. Ölmeyen tırmanıp çıkar',info:'Gömülen düşman birkaç saniye dövüşemez. En güçlü düşmana sakla.'},
7:{n:'Meteor',get d(){return 'Hedefin üstüne meteor düşer, herkese toplam '+inTr(SKX[7])+' kat hasar, 50. seviyeden sonra '+inTr(SKX.x)+' kat'},info:'En güçlü becerin. Kalabalığa ya da bossa sakla. Beklemesi 45 sn’nin altına inmez.'}}},
yay:{n:'Yay',hero:'Okçu',far:1,range:()=>BOW.range,test:BOW.test,hit:'Oku gerip bırakır. Yürürsen yay boşalır, oklar bitmez.',wear:{0:'yay',3:'sadak'},art:'yay',skills:{
2:{n:'Dörtleme',d:'Aynı hedefe art arda 4 ok, her biri '+inTr(BOW.skill[2].power)+' kat hasar',info:'Düz atışların arasına sıkıştır. Hedef yolda ölürse kalan oklar en yakın düşmana gider.'},
4:{n:'Kor Ok',d:'Yanan ok hedefe '+inTr(BOW.skill[4].power)+' kat hasar verir, patlayıp çevresindekilere de yarısını vurur',info:'Düşmanlar sıkışıkken ortadakine at.'},
5:{n:'Ayaz Oku',gain:'Hasar artışı',get d(){return 'Hedefi '+inTr(BOW.skill[5].freeze)+' sn dondurur, '+BOW.skill[5].buff+' sn boyunca +%'+ragePct()+' hasar. Bosslar donmaz'},info:'Sana koşan düşmanı durdurmak için ya da diğer becerilerden hemen önce kullan. Puan verdikçe hasar artışı büyür.'},
6:{n:'Son Nefes',d:'Uzun gerilen tek ok, '+inTr(BOW.skill[6].power)+' kat hasar. Canı %'+BOW.skill[6].low*100+' altındaki hedefte kesin kritik',info:'Bitirici atış. Düşmanın canı %20’nin altına inince bas, AFK da öyle kullanır.'},
7:{n:'Kara Yağmur',get d(){return 'Hedefin çevresine ok yağdırır, herkese toplam '+inTr(SKX[7])+' kat hasar, 50. seviyeden sonra '+inTr(SKX.x)+' kat'},info:'En güçlü becerin. Kalabalığa ya da bossa sakla. Beklemesi 45 sn’nin altına inmez.'}}}}
const armOf=a=>a?.v&&ARMS[a.w]?a.w:'kilic',armType=()=>armOf(D.gear[0]),arm=()=>ARMS[armType()]
const isMage=()=>armType()=='asa',isBow=()=>armType()=='yay',wears=(s,w)=>!!D.gear[s]?.v&&D.gear[s].w==w
const kindName=a=>KINDS[a.w]?.n||['Kılıç','Göğüslük','Kask','Kalkan'][a.s]||slots[a.s],sameKind=(a,b)=>(a?.w||'')==(b?.w||'')
// eşyanın türünü değiştirir, takım adını da yeniler
function asKind(a,w){if(!a?.v)return a;let k=KINDS[w];if(k&&k.s!=a.s)return a;if(k)a.w=w;else delete a.w;if(a.set)a.title=setItem(a.set,a.s,a.w).title;return a}
// ana silah değişince çantadaki en iyi uygun 2. el de birlikte takılır. Yoksa eskisi özelliğiyle üstünde kalır
function matchOff(){let want=KINDS[armType()]?.off,now=D.gear[3];if(now?.v&&(now.w||'')==(want||''))return ''
let best=D.stash.filter(a=>!a.kind&&a.s==3&&(a.w||'')==(want||'')&&canWear(a)).sort((a,b)=>worth(b)-worth(a))[0];if(!best)return ''
let j=D.stash.indexOf(best);D.gear[3]=best;if(now?.v)D.stash[j]=now;else D.stash.splice(j,1);return kindName(best)}
// silahın becerileri SK'nin üstüne biner: ad, açıklama ve bekleme hep takılı silahınkidir
for(let i in SK){let o=SK[i];SK[i]=new Proxy(o,{get:(o,k)=>arm().skills?.[i]?.[k]??o[k]})}
const skArt=()=>arm().art?' '+arm().art:'',skName=i=>i==7?arm().skills?.[7]?.n||'Fırtına':SK[i].n
// GM: silahı ve ona yakışan kıyafeti giydirir. Çıkan eşya çantaya gider, envanterden geri takılabilir
function gmArm(k){let want=ARMS[k].wear
for(let s of [0,3,1,2]){let w=want[s]||'',old=D.gear[s];if(old.v&&(old.w||'')==w||!old.v&&s&&!w)continue
let fit=D.stash.filter(a=>!a.kind&&a.s==s&&(a.w||'')==w&&a.set==old.set&&canWear(a)).sort((a,b)=>worth(b)-worth(a))[0]
if(fit&&(!old.v||worth(fit)>=worth(old)))D.stash.splice(D.stash.indexOf(fit),1)
else{fit=old.v?{...old}:mkItem(2,s,D.lv,1);delete fit.gem;delete fit.ench;asKind(fit,w)}
if(old.v&&D.stash.length<32)D.stash.push(old);D.gear[s]=fit}
blow=null;target=null;styleHero();wearHero()}
const armMenu=b=>'<h2>Silah · '+arm().n+'</h2><small>Silahla birlikte 2. eli de takar, çıkan eşya çantana gider. Envanterden de değiştirebilirsin.</small><br>'+Object.keys(ARMS).map(k=>b(ARMS[k].n+(k=='asa'?', kitap ve cübbe':k=='yay'?' ve sadak':' ve kalkan'),"gmArm('"+k+"');gmDone()")).join('')

// gardıroptaki bütün eşyalar (gardirop.js)
const closets=()=>Object.values(D.dolap||{}).flat(),owned=()=>D.gear.concat(D.stash,closets())
// --- drop seçimi: bundan sonra düşen ve satılan eşya bu sınıfın türünde olur. Seçilmediyse üstündeki silahınkidir
const jobOf=()=>ARMS[D.drop]?D.drop:D.drop=armType(),jobW=s=>ARMS[jobOf()].wear[s]
// yükseltme sayılır mı: üstündekiyle aynı tür ya da seçtiğin sınıfın türü. 2. el ancak eldeki silaha uyarsa
const suits=(a,old,main=armType())=>a.s==3?(a.w||'')==(KINDS[main]?.off||''):sameKind(a,old)||(a.w||'')==(jobW(a.s)||'')
// seçilen sınıfın silahı hiç yoksa ilk düşen eşya o silah olur
const wantsArm=()=>{let j=jobOf();return j!='kilic'&&![...owned(),...Object.values(D.incoming)].some(a=>a?.v&&!a.kind&&a.s==0&&a.w==j)}
function setJob(k){if(!ARMS[k])return;D.drop=k;selected=-1;bagNotice=ARMS[k].hero+' eşyaları düşecek'+(wantsArm()?'. İlk düşen eşya '+ARMS[k].n.toLocaleLowerCase('tr')+' olacak':'');save();menu(tab==7||tab==14?tab:0)}
const jobBar=()=>'<div class="jobPick"><small>Düşen eşya</small>'+Object.keys(ARMS).map(k=>'<button class="'+(jobOf()==k?'on':'')+'" aria-pressed="'+(jobOf()==k)+'" onclick="setJob(\''+k+'\')">'+ARMS[k].hero+'</button>').join('')+'</div>'
