// Yay ayarları: süreler sn, uzunluklar m. Saldırı hızı arttıkça süreler aynı oranda kısalır. T = okun kirişten çıktığı an.
// Yay 1. ele takılınca çalışır (silah.js); oklar bitmez, 2. ele takılan sadak kalkan gibi kalıcı özellik verir.
const BOW={
range:8.2,test:6.2, // menzil, GM kuklasının uzaklığı
every:.85,charge:.42, // iki atış arası, T'den önceki gerilme
power:2.25, // ok başına güç: saniyede 2,65 eder, kılıcın ve asanın düz vuruşuyla aynıdır
retry:.1, // yürüyüp bırakınca yeniden germeye kadar bekleme
speed:27,arc:.012, // okun hızı, yolunun tepe yüksekliği (uzaklığın payı)
keep:4, // bir düşmanda kalan ok sayısı; yenisi gelince en eskisi düşer
depth:[.13,.24], // etin içine giren boy
quiver:{deg:7.5,hz:13,fade:6.5}, // saplanan okun titreşimi
ground:5, // yere saplanan okun kalma süresi
// isabet [normal, kritik]: itme, gövdenin eğimi, toparlanma, duraksama, kamera
hit:{push:[.22,.5],deg:[11,19],time:[.16,.24],hold:[.035,.07],cam:[0,.2]},
kill:{push:4.2,lift:.85},
// beceriler: güç, gerilme, atıştan sonra bağlı kalınan süre
skill:{
2:{form:'dort',charge:.34,busy:.72,shots:4,gap:.13,power:.6},
4:{form:'kor',charge:.5,busy:.42,power:1.5,near:2.3,share:.5},
5:{form:'ayaz',charge:.52,busy:.5,power:1.1,freeze:2.2,slow:1.1,buff:8,crack:.6},
6:{form:'nefes',charge:.78,busy:.55,power:2.6,low:.2},
7:{form:'yagmur',charge:.6,busy:.6,wait:.42,waves:5,gap:.24,r:4.4,arrows:[11,20]}},
snd:{draw:.42,nock:.3,shot:.8,heavy:1,fly:.34,flesh:.95,bone:.9,metal:.85,ground:.5,rain:.7}}
// okun kanı: kılıçtaki gibi geniş tel değil, giriş yerinden sıçrayan birkaç koyu damla (HIT.blood.level'in 3. ve 4. sırası)
HIT.blood.level[3]={drops:13,fast:4.2,size:.042,up:2.3,wide:.55,sheet:0,sheets:0,mist:1,mistSize:.3,splats:1,splat:.24,reach:.9}
HIT.blood.level[4]={drops:34,fast:6.4,size:.05,up:3.6,wide:.6,sheet:0,sheets:0,mist:2,mistSize:.42,splats:2,splat:.36,reach:1.5}
