// Vuruş ayarları: ritim, duraksama, kamera ve efekt değerleri tek yerde. Süreler sn, uzunluklar m; saldırı hızı arttıkça süreler aynı oranda kısalır.
const HIT={
// değme anları arası: 1→2, 2→3, 3→4 ve ağır vuruştan sonraki toparlanma
gap:[.35,.35,.55,.45],
// tuşa basıldıktan sonra kılıcın değmesine kadar geçen süre
lead:[.16,.176,.176,.36],
// döngü 1,76 sn'den 1,70 sn'ye indi: vuruş başına hasar da kısılır (sondaki çarpan ölçülerek bulundu), saniyedeki hasar değişmez
even:1.7/1.76*.987,
heavy:{
slowAt:.25,slow:.4,fastAt:.07,fast:2.2, // değmeden önce kılıcın hızı
stop:.11,killStop:.16,pose:.18, // vuran ve vurulan donar, sonra bitiş pozu tutulur
red:{life:.12,ink:0xff8a4a,mix:.16}, // hedefin ısındığı süre, sıcak rengin payı (kalanı modelin kendi boyası, ışığı ve gölgesi)
cam:{push:.42,life:.25,zoom:.035},
sparks:{n:[28,38],life:[.6,.9],fast:10,up:3.6,g:13,drag:1.1,inks:[[2,.95,.16],[1.9,.62,.07],[1.7,.36,.03]]}, // sarıdan turuncuya; yere değdikten az sonra söner
foe:{push:.6,back:.42}, // geri itilme (adımla), doğrulma süresi; gövdenin eğimi vurus.js STAG'dedir
boss:{shake:.07,life:.2},
number:1.4},
// değme parlaması [hafif, kritik/beceri, ağır]: yarı uzunluk (m), süre (sn); core: merkezin parlaklığı, wide: çizginin inceliği
flash:{size:[.5,.78,1.05],life:[.09,.13,.16],core:.8,wide:.045},
// hafif vuruş ve öldüren vuruş
light:{push:.15,back:.2,loud:.708}, // loud: 3 dB kısık
kill:{stop:.16,push:7.5,lift:.38,air:.32},
// Fırtına: kılıç kalkar, yere saplanır, ilk yıldırım o anda düşer
drain:.36, // Kan Darbesi: basıştan temasa
storm:{lead:.36,pose:.3},
// Kılıç Dalgası: basıştan yere değmeye, bitiş pozu, enerji cephesinin hızı (m/sn), kamera itmesi, zemindeki izin soğuma süresi
wave:{lead:.4,pose:.32,stop:.09,speed:23,cam:.3,cool:1.55},
fade:.6, // Fırtına ve Kan Darbesi halkalarının opaklığı
blood:{light:2,heavy:6,ink:[.34,.012,.016],stain:3}, // damla sayısı, renk, silahta kalma süresi
calm:{cam:.35,line:.4,light:.4,area:.6}} // "Sarsıntı ve parlamayı azalt" açıkken çarpanlar
// ağır vuruşta kılıcın saati: k = değmeye kadar geçen sürenin oranı (0-1). Kalkar, tepede yavaşlar, hızla iner
const heavyClock=(()=>{let h=HIT.heavy,L=HIT.lead[3],a=L-h.slowAt,b=h.slowAt-h.fastAt,all=a+b*h.slow+h.fastAt*h.fast
return k=>{let x=Math.max(0,Math.min(1,k))*L;return(Math.min(x,a)+Math.max(0,Math.min(b,x-a))*h.slow+Math.max(0,x-a-b)*h.fast)/all}})()
