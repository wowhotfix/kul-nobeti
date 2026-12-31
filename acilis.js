// Yükleme ekranı: oyun açılırken ve bölge, zindan, boss geçişlerinde görünür.
// Görsel style.css'te: dik ekran acilis-dik, yatay ekran acilis-yatay; cihaz yalnız kendi yönündekini indirir.
begin()
{let el=$('loading'),born=performance.now(),off,small=el.querySelector('small'),bar=document.createElement('em');el.append(bar)
let close=()=>{el.classList.add('gone');off=setTimeout(()=>el.hidden=true,350)}
let ready=false,open=()=>{if(ready)return;ready=guard.ready=true;try{if(sessionStorage.kulAfk){sessionStorage.removeItem('kulAfk');if(!afk)auto.click()}}catch{};setTimeout(close,Math.max(0,1200-(performance.now()-born)))}
// modeller inince açılır; inemezse oyunu bekletmez
let wait=setInterval(()=>{if(R.isWebGLRenderer&&(!(worldKit&&foeKit&&rig)&&performance.now()-born<9000||worldWait&&performance.now()-born<15000))return;clearInterval(wait);open()},100)
globalThis.showGate=j=>{if(!ready||afk)return;clearTimeout(off);small.textContent=area[j];el.hidden=false;el.classList.remove('gone');void el.offsetWidth;off=setTimeout(close,800)}}
