// Vuruş ayarları: ritim, duraksama, kamera ve efekt değerleri tek yerde. Süreler sn, uzunluklar m; saldırı hızı arttıkça süreler aynı oranda kısalır.
const HIT={
// gap: kılıçta değme anları arası (1→2, 2→3, 3→4 ve en uzunu 4→1); yaratık canı da buna bağlı (game.js beat). beat: silaha göre ritim, slow aralığın katı · lead: basıştan değmeye · after: değdikten sonra saatin hızı (vuruş türüne göre)
// scythe.gap: tırpanın kendi araları; 2→3 referans kayıttan ölçüldü (60 karede 44,5 kare), toplam yine kılıcın 1,4 katıdır
// flat: hazırlığı ara duruşlardan geçen vuruş, saati eşit akar. pow: vuruş başına güç; eski 1,70 sn'lik döngüye göre yavaşlama kadar artar, saniyedeki hasar ve Fırtına'nın dolması aynı kalır. skill: beceriden sonra düz vuruşun fazladan beklediği süre (beceriler uzun aralara bedava sığmasın diye, ölçülerek). Tırpan kılıçtan 1,4 kat yavaştır
gap:[.7,.7,1.1,1.2],
beat:{sword:{slow:1,lead:[.24,.36,.36,.56],after:{0:.75,1:.75,5:.46,2:.64},pow:3.7/1.7,skill:.5},
scythe:{slow:1.4,gap:[.98,.74,1.66,1.8],flat:5,lead:[.3,.52,.58,.86],after:{0:.55,1:1,5:.22,2:.38},pow:1.4*3.7/1.7,skill:.65}},
// değmeden önceki bu süre (sn) boyunca silahın hızı lead uzasa da değişmez; fazlası gerilmeye gider. [hafif, ağır]
quick:[.075,.25],pace:[.176,.36],
// döngü 1,76 sn'den 1,70 sn'ye indi: vuruş başına hasar da kısılır (sondaki çarpan ölçülerek bulundu), saniyedeki hasar değişmez
even:1.7/1.76*.957,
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
wave:{lead:.4,pose:.32,stop:.09,speed:23,cam:.3,cool:.87},
fade:.6, // Fırtına ve Kan Darbesi halkalarının opaklığı
// kan: of düz vuruşun türüne göre seviye (0: 1. vuruş, 1: 2. vuruş, 5: 3. vuruş, 2: bitirici). dry: iskelet ve zırhlının koyu, az kanı. stain: silahta, stay: yerde kalma süresi (sn)
// level: damla sayısı, hızı, boyu, yukarı hızı, yayılması; sheet: kan perdesinin yarı boyu (m); mist: sis; splat: yerdeki lekenin yarıçapı, reach: düştüğü uzaklık
blood:{of:{0:0,1:1,5:2,2:2},ink:[.2,.003,.005],dry:[.12,.004,.005],dryness:.75,stain:3,stay:5,level:[
{drops:10,fast:4.6,size:.05,up:3.6,wide:.6,sheet:.62,sheets:1,sheetLife:.22,mist:1,mistSize:.36,splats:1,splat:.26,reach:1},
{drops:34,fast:6.8,size:.07,up:5.2,wide:.75,sheet:1.15,sheets:1,sheetLife:.3,mist:2,mistSize:.6,splats:3,splat:.5,reach:1.9},
{drops:54,fast:8.2,size:.08,up:6.4,wide:.95,sheet:1.6,sheets:2,sheetLife:.38,mist:4,mistSize:.8,splats:4,splat:.72,reach:2.5}],
// et sesi: seviyeye göre yükseklik; under: altındaki zırh, kemik ve deri sesinin payı
loud:[.6,.95,1.15],under:[.85,.6,.5]},
// alan efektleri: aynı anda keep taneden fazlası varsa eskiler fade sn içinde low opaklığa iner. crack: zemin çatlağının toplam süresi (sn)
area:{keep:2,low:.35,fade:.2},crack:1.2,
// tırpanın X'i. hit: iki kesişin darbesi (stop: vuran ve vurulan bu kadar donar, sway: gövde tepkisinin katı, cam: kamera). span: izin başladığı ve bittiği vuruş anı, wide: yarı genişlik (m)
// cool: ilk izin soğuma hızı (sn), low: indiği parlaklık, hold: ikinci kesiş gelmezse kalma süresi, wake: ikinci kesişte yeniden parlama, fade: tamamlanan X'in çözülmesi (sn), veil: karakterin üstünde kalan pay
cross:{hit:{1:{stop:.03,sway:1.05},5:{stop:.06,sway:1.35,cam:.075,camLife:.13}},span:[[.3,.57],[.27,.57]],wide:.17,cool:.1,low:.3,hold:.95,wake:.9,fade:.19,veil:.4,flash:.5,flashLife:.1,sparks:14,embers:5},
calm:{cam:.35,line:.4,light:.4,area:.6}} // "Sarsıntı ve parlamayı azalt" açıkken çarpanlar
// ağır vuruşta kılıcın saati: k = değmeye kadar geçen sürenin oranı (0-1). Kalkar, tepede yavaşlar, hızla iner
const heavyClock=(()=>{let h=HIT.heavy,L=HIT.pace[1],a=L-h.slowAt,b=h.slowAt-h.fastAt,all=a+b*h.slow+h.fastAt*h.fast
return k=>{let x=Math.max(0,Math.min(1,k))*L;return(Math.min(x,a)+Math.max(0,Math.min(b,x-a))*h.slow+Math.max(0,x-a-b)*h.fast)/all}})()
// kombo vuruşunun saati: son bölüm hep aynı hızda iner, öncesi lead süresine yayılır
function leadClock(kind,k,L){let h=kind==2?1:0,q=HIT.quick[h],p=HIT.pace[h],c=h?heavyClock:x=>x;k=Math.max(0,Math.min(1,k));if(L<=p)return c(k);let left=(1-k)*L;if(left<=q)return c(1-left/p);let x0=c(1-q/p),s=(L-left)/(L-q);if(h||beatNow().flat==kind)return x0*s;let e=(L-q)/(p*x0);return x0*(.5*s+.5*s**(2*e-1))}
