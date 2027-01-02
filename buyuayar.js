// Büyücü ayarları: temel saldırının süreleri, ölçüleri ve renkleri tek yerde. Süreler sn, uzunluklar m; saldırı hızı arttıkça süreler aynı oranda kısalır.
// T = topun elden çıktığı an. Yeni bir büyü (buz, yıldırım) yalnız "el" altına bir satır ekler, geri kalanını buyu.js aynen çizer.
const SPELL={
el:'fire', // kullanılan büyü
every:1, // iki atış arası
charge:.4, // T'den önceki şarj
range:7.2, // menzil
speed:9.9, // topun hızı (m/sn): düşman 5,6 metredeyken yolu asa ucundan 0,33 sn'de alır
power:2.65, // atış başına güç: savaşçının düz vuruşunun saniyelik tek hedef hasarına (2,65) eşittir, vuruş ayarları değişirse birlikte bakılmalı
retry:.12, // yürüyüp iptal edince yeniden şarja kadar bekleme
test:5.6, // GM kuklasının uzaklığı
// beceriler: k: büyü (buyutaslak.js), power: toplam güç, raw: büyünün çizimdeki vuruşlarının toplamı, near: yanındakilere yarısının vurduğu uzaklık, buff: hasar artışı (sn), rest: atıştan sonra beklenen süre
skill:{2:{k:'mizrak',power:2.4,raw:4.8,rest:.75},4:{k:'yildirim',power:1.5,raw:5,near:2.3,rest:.6},5:{k:'ayaz',power:1.2,raw:3.5,buff:8,rest:.7},6:{k:'mezar',power:2.6,raw:4.4,rest:.75},7:{k:'meteor',raw:7.5,rest:.9}},
ribbon:{n:3,from:.8,to:.2,turn:1.7,sweep:2.5,wide:.105,wait:.055}, // alev şeritleri: sayı, başladığı ve toplandığı yarıçap, topladığı tur, yay boyu (radyan), yarı genişlik, birbirinden gecikme
core:{r:.155,born:.3,squeeze:.08,tight:.76}, // top: yarıçap, büyümeye başladığı an (T'den önce), sıkışma süresi, sıkışınca kalan boy
cast:{flash:.62,flashLife:.1,ring:.72,ringLife:.24,sparks:12,recoil:.15,back:.42}, // fırlatma parlaması ve halkası, geri tepme, duruşa dönüş
fly:{r:.17,long:1.35,grow:.09,wisps:.026,wispLife:.24,embers:.017}, // uçan top: yarıçap, kuyruk boyu, uzama süresi; alev dili ve kıvılcım bırakma aralığı
// isabet (normal, kritik): flash: beyaz-sarı parlamanın süresi (0,1 sn'yi geçmez) ve yarıçapı; back/thru: geriye ve düşmanın içinden saçılan kıvılcım; tongue: açılan alev dili; gobs: seken alev
burst:{flash:.1,r:[.3,.46],back:[20,34],thru:[9,16],tongue:[9,14],gobs:[9,15],ring:[.8,1.5],stop:[.05,.09],light:[46,80],
gob:{g:13,hop:.55,life:[.6,1.05],r:[.07,.125]}, // seken alev: yer çekimi, yerden sıçrama payı, ömrü, yarıçapı
foe:{push:[.55,.85],deg:[16,25],time:[.15,.24]}, // geri itilme (m), gövdenin eğimi (derece), toparlanma (sn)
cam:{push:.34,life:.2,zoom:.02}}, // yalnız kritikte kamera itmesi
// oyun kamerası: kamera "near" m'den uzaklaştıkça bu değerler devreye girer, "full" m'de tamdır. Yakın çekim yukarıdaki değerlerle kalır
view:{near:5.5,full:8,
ball:1.6,tail:2,rim:1, // uçan top ve kuyruk kaç kat büyür; rim: koyu dış kenarın gücü
ring:.36,ringLife:.12,ringInk:.42, // fırlatma halkası: yarıçap, ömür, parlaklık (topun altında kalır)
gob:.62, // seken alevlerin sıcaklığı: turuncu kalır, beyaza dönmez
halo:.95, // isabet alevlerinin çevresindeki pus ne kadar kısılır: düşmanın hatları açık kalsın
flash:[.08,.12],white:.32,tongue:.38,lamp:.3, // isabet parlaması (normal, kritik), beyazlığı, alev dillerinin sıcaklığı, ışığın düşmanı ağartma payı
fan:[7,10],fanWide:.95}, // düşmanın arkasından çıkan kıvılcım sayısı ve yelpazenin yarı açısı (radyan)
late:.5, // ölümden bu kadar sonra "+XP" yazısı ve ganimet ışığı çıkar
burn:{time:1.5,wide:.034,flame:.036}, // kenardaki ateş çizgisi ve küçük alevler: süre, çizginin kalınlığı (m), alev bırakma aralığı. Hasar vermez
ash:{time:.6,ring:1.5,flames:16}, // ölüm: kora dönüp dağılma süresi, yerdeki ateş halkası
num:{me:[18,1.25,40,560],crit:[36,1.45,58,1000],ink:'#ffd08a',hot:'#ff7a2c'}, // sayı: boy, ilk büyüme, yükseliş, ömür (ms)
snd:{charge:.38,cast:.55,fly:.36,boom:.7,burn:.42,ash:.55,fall:.62,hit:1,ground:.55,crit:.6,
iceC:.42,iceGo:.5,iceHit:.72,iceBreak:.8,nova:.85,boltC:.42,boltLead:.5,bolt:.95,boltTail:.5,earthC:.45,pit:.85,fill:.8,stone:.8,climb:.75}, // ses yükseklikleri
light:{charge:15,fly:26,cast:34,floor:2.6,face:.5}, // iki gerçek ışık: asa ucu ve top. floor: yere serilen parıltının boyu, face: telefonda gerçek ışık yerine cübbe ve yüzün ısınması
// core: en sıcak yer, mid: gövde, edge: dış alev, dark: sönen uç, rim: topun koyu dış çizgisi; hex: ışığın rengi
looks:{fire:{core:[2.8,2.1,1.0],mid:[1.9,.6,.05],edge:[1.15,.15,.01],dark:[.42,.03,.004],rim:[.5,.018,0],hex:0xff8a35,ragged:1},
ice:{core:[1.3,2.1,2.6],mid:[.22,.85,1.6],edge:[.04,.32,.95],dark:[.01,.06,.25],rim:[0,.04,.2],hex:0x6fd0ff,gem:0x2aa8ff,ragged:.5},
bolt:{core:[2.3,2.2,3],mid:[.75,.7,2.2],edge:[.32,.14,1.3],dark:[.07,.02,.35],rim:[.05,0,.22],hex:0xa090ff,gem:0x8a5cff,ragged:1.4},
earth:{core:[2.1,1.5,.65],mid:[.95,.58,.15],edge:[.42,.22,.05],dark:[.12,.06,.015],rim:[.12,.05,.01],hex:0xe0a050,gem:0xd08a20,ragged:.8}}}
const spellLook=()=>SPELL.looks[SPELL.el]
const spellView=p=>{let v=SPELL.view;return Math.min(1,Math.max(0,(C.position.distanceTo(p)-v.near)/(v.full-v.near)))} // 0 yakın çekim, 1 oyun kamerası
let spellQuiet=false // büyünün hasarı işlerken kılıcın isabet efekti çıkmaz
