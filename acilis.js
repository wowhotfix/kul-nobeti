// Yükleme ekranı: oyun açılırken ve bölge, zindan, boss geçişlerinde görünür.
// Görsel gelince dosya adlarını yaz: tall dik telefon (9:16), wide yatay ekran (16:9). Boşken sade ekran çıkar.
const ART={tall:'',wide:''}
{let el=$('loading'),born=performance.now(),off,small=el.querySelector('small'),bar=document.createElement('em');el.append(bar)
for(let k in ART)if(ART[k]){el.style.setProperty('--'+k,'url('+ART[k]+')');el.classList.add('art')}
let close=()=>{el.classList.add('gone');off=setTimeout(()=>el.hidden=true,350)}
let ready=false,open=()=>{if(ready)return;ready=true;setTimeout(close,Math.max(0,(ART.tall||ART.wide?1200:300)-(performance.now()-born)))}
// modeller inince açılır; inemezse oyunu bekletmez
let wait=setInterval(()=>{if(R.isWebGLRenderer&&!(worldKit&&foeKit&&rig)&&performance.now()-born<9000)return;clearInterval(wait);open()},100)
globalThis.showGate=j=>{if(!ready)return;clearTimeout(off);small.textContent=area[j];el.hidden=false;el.classList.remove('gone');void el.offsetWidth;off=setTimeout(close,ART.tall||ART.wide?1100:350)}}
