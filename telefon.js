// Telefon ve tablet: saniyede en çok 30 kare çizilir (ısınma). Bilgisayarda sınır yok; penceresi küçük olduğu için bu sade görünüme düşen bilgisayar 60 kareyi hedefler. Sahne SCENE kadar noktayla çizilir, light.js son geçişte onu SCREEN netliğine büyütüp keskinleştirir.
// Hedef kare sayısı tutmazsa basamak kendiliğinden iner, rahatlayınca geri çıkar.
const SCENE=[1.65,1.5,1.35,1.15,1,.85,.75],SCREEN=[2.5,2.5,2.2,2,1.75,1.5,1.3],GAP=matchMedia('(pointer:coarse)').matches?33.3:16.7 // ekranın her noktasına düşen çizim
let sharpAt=0,drawnAt=0,slowFor=0,smoothFor=0,avgGap=0
const phoneShadow=()=>sharpAt>4?5:3
const sharpTop=()=>feels('sharp')?0:2 // Ayarlar'daki "Keskin görüntü" kapalıyken en üst iki basamak kullanılmaz
if(LITE&&R.isWebGLRenderer){
globalThis.phoneRatio=()=>Math.min(devicePixelRatio,SCREEN[sharpAt])
globalThis.sceneShare=()=>Math.min(1,SCENE[sharpAt]/phoneRatio())*(globalThis.testScale||1)
let climb=20000,trial=null,top=sharpTop(),calmFrom=0
sharpAt=top
globalThis.skipFrame=()=>{let now=performance.now(),gap=now-drawnAt;if(gap<GAP-(GAP>20?5:4))return true
drawnAt=now;if(top!==sharpTop()){let was=top;top=sharpTop();climb=20000;trial=null;if(top<was||sharpAt<top)sharpen(top-sharpAt)}
// açılıştaki ve harita geçişindeki takılmalar telefonun yavaş olduğu anlamına gelmez
if(!guard.ready||!$('loading').hidden)calmFrom=now+4000
if(gap>400||now<calmFrom){avgGap=slowFor=0;return false}
avgGap=avgGap?avgGap*.95+gap*.05:gap
if(trial){trial.left-=gap;if(trial.left>0)return false
let q=trial;trial=null
// inmek hızlandırmadıysa sorun çözünürlük değildir: geri çıkar, 5 dakika bir daha denemez
if(q.down&&avgGap>q.was*.93){calmFrom=now+300000;sharpen(-1);return false}
// çıkınca yavaşladıysa iner ve bir sonraki denemeyi geciktirir
if(!q.down&&avgGap>GAP*1.2){climb=Math.min(climb*3,600000);sharpen(1);return false}
if(!q.down)climb=Math.max(20000,climb/3)}
// 2 sn hedefin altında kalırsa bir basamak iner, bir süre rahat giderse bir basamak çıkar
if(avgGap>GAP*1.2){slowFor+=gap;smoothFor=0}else{slowFor=0;smoothFor+=gap}
if(slowFor>2000&&sharpAt<SCENE.length-1){let was=avgGap;sharpen(1);trial={down:true,was,left:3000}}else if(smoothFor>climb&&sharpAt>top){sharpen(-1);trial={left:3000}}
return false}
const sharpen=k=>{sharpAt+=k;slowFor=smoothFor=avgGap=0;resize()}
resize()}
