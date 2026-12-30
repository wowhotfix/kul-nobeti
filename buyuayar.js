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
ribbon:{n:3,from:.8,to:.2,turn:1.7,sweep:2.5,wide:.105,wait:.055}, // alev şeritleri: sayı, başladığı ve toplandığı yarıçap, topladığı tur, yay boyu (radyan), yarı genişlik, birbirinden gecikme
core:{r:.155,born:.3,squeeze:.08,tight:.76}, // top: yarıçap, büyümeye başladığı an (T'den önce), sıkışma süresi, sıkışınca kalan boy
cast:{flash:.62,flashLife:.1,ring:.72,ringLife:.24,sparks:12,recoil:.15,back:.42}, // fırlatma parlaması ve halkası, geri tepme, duruşa dönüş
fly:{r:.17,long:1.35,grow:.09,wisps:.026,wispLife:.24,embers:.017}, // uçan top: yarıçap, kuyruk boyu, uzama süresi; alev dili ve kıvılcım bırakma aralığı
light:{charge:15,fly:26,cast:34,floor:2.6,face:.5}, // iki gerçek ışık: asa ucu ve top. floor: yere serilen parıltının boyu, face: telefonda gerçek ışık yerine cübbe ve yüzün ısınması
// core: en sıcak yer, mid: gövde, edge: dış alev, dark: sönen uç; hex: ışığın rengi
looks:{fire:{core:[2.8,2.1,1.0],mid:[1.9,.6,.05],edge:[1.15,.15,.01],dark:[.42,.03,.004],hex:0xff8a35,ragged:1}}}
const isMage=()=>D.cls=='mage'
const spellLook=()=>SPELL.looks[SPELL.el]
let spellQuiet=false // büyünün hasarı işlerken kılıcın isabet efekti çıkmaz
