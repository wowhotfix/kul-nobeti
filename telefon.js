// Telefon: ısınmayı azaltır. Görüntü daha az noktayla çizilir, AFK'da saniyede 30 kare yeter, kare hızı düşerse çözünürlük kendiliğinden iner.
const SHARP=[1.6,1.35,1.1,.95] // kalite basamakları: ekranın her noktasına düşen çizim
let sharpAt=0,drawnAt=0,slowFor=0,smoothFor=0,avgGap=0
const phoneShadow=()=>sharpAt>1?4:phoneGap()>20?2:3
// AFK'da, panel açıkken ya da telefon zorlanınca 30 kare
const phoneGap=()=>afk||!panel.hidden||sharpAt>1?33.3:16.6
if(LITE&&R.isWebGLRenderer){
globalThis.phoneRatio=()=>Math.min(devicePixelRatio,SHARP[sharpAt])
globalThis.skipFrame=()=>{let now=performance.now(),want=phoneGap(),gap=now-drawnAt;if(gap<want-4)return true
drawnAt=now;if(gap>400){avgGap=0;return false}
avgGap=avgGap?avgGap*.95+gap*.05:gap
// 2 sn hedefin altında kalırsa bir basamak iner, 40 sn rahat giderse bir basamak çıkar
if(avgGap>want*1.3){slowFor+=gap;smoothFor=0}else{slowFor=0;smoothFor+=gap}
if(slowFor>2000&&sharpAt<SHARP.length-1)sharpen(1);else if(smoothFor>40000&&sharpAt>0)sharpen(-1)
return false}
const sharpen=k=>{sharpAt+=k;slowFor=smoothFor=avgGap=0;resize()}
resize()}
