// Telefon: ısınmayı azaltır. Saniyede en çok 30 kare çizilir, görüntü daha az noktayla çizilir; 30 kare tutmazsa çözünürlük kendiliğinden iner.
const SHARP=[1.35,1.2,1,.85,.75],GAP=33.3 // kalite basamakları: ekranın her noktasına düşen çizim
let sharpAt=0,drawnAt=0,slowFor=0,smoothFor=0,avgGap=0
const phoneShadow=()=>sharpAt>2?5:3
if(LITE&&R.isWebGLRenderer){
globalThis.phoneRatio=()=>Math.min(devicePixelRatio,SHARP[sharpAt])
globalThis.skipFrame=()=>{let now=performance.now(),gap=now-drawnAt;if(gap<GAP-5)return true
drawnAt=now;if(gap>400){avgGap=0;return false}
avgGap=avgGap?avgGap*.95+gap*.05:gap
// 2 sn hedefin altında kalırsa bir basamak iner, 90 sn rahat giderse bir basamak çıkar
if(avgGap>GAP*1.2){slowFor+=gap;smoothFor=0}else{slowFor=0;smoothFor+=gap}
if(slowFor>2000&&sharpAt<SHARP.length-1)sharpen(1);else if(smoothFor>90000&&sharpAt>0)sharpen(-1)
return false}
const sharpen=k=>{sharpAt+=k;slowFor=smoothFor=avgGap=0;resize()}
resize()}
