// Yeni sürüm: ana ekrandan açılan oyun telefonda günlerce bellekte kalır, kendi kendine yenilenmez.
// Açılışta, oyuna dönünce ve 10 dakikada bir sitedeki sürüme bakılır; açılışta hemen yenilenir, oyun sırasında düğme çıkar.
const VERSION=+(document.currentScript.src.match(/v=(\d+)/)||[])[1]||0
{let asked=0,box=null,page=location.pathname,born=performance.now()
const renew=async n=>{try{if(sessionStorage.kulSurum==n)return false;sessionStorage.kulSurum=n;if(afk&&!dg)sessionStorage.kulAfk=1}catch{return false}
if(!gm)leave();location.reload();return true}
const offer=n=>{if(box)return;box=document.createElement('button');box.id='newVersion';box.textContent='Yeni sürüm hazır, yenilemek için dokun';box.onclick=()=>{try{delete sessionStorage.kulSurum}catch{};renew(n)};document.body.append(box)}
const look=async()=>{if(document.hidden||Date.now()-asked<60000)return;asked=Date.now()
// cache:'reload' sitedeki güncel sayfayı indirir ve tarayıcının sakladığı eskisinin yerine koyar
try{let r=await fetch(page,{cache:'reload'});if(!r.ok)return;let n=+((await r.text()).match(/surum\.js\?v=(\d+)/)||[])[1]
if(n>VERSION&&!(performance.now()-born<15000&&!started&&await renew(n)))offer(n)}catch{}}
look();setInterval(look,600000);document.addEventListener('visibilitychange',look);addEventListener('pageshow',look)}
