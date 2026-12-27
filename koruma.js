// Koruma: oyun açılamazsa ya da ekran kartı bağlantısı koparsa simgeler boş ekranda kalmaz. Oyun kaydedip kendini yeniler.
// Bir dakikada en çok 2 kez kendisi dener, sonra düğme gösterir. Bu dosya bütün oyun dosyalarından önce yüklenir.
{let kept={};try{kept=JSON.parse(sessionStorage.kulTry||'{}')}catch{}
const note=(k,v)=>{try{v===null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v);return true}catch{return false}}
let busy=false
globalThis.guard={ready:false,leaving:false,
cover(text,button){let el=document.getElementById('loading');if(!el)return;el.hidden=false;el.classList.remove('gone');el.querySelector('small').textContent=text
el.querySelector('em')?.remove();if(button&&!el.querySelector('button')){let b=document.createElement('button');b.textContent='Yeniden dene';b.onclick=()=>{note('kulTry',null);location.reload()};el.append(b)}},
// yenileme hakkı varsa sayfayı yeniler ve true döner
retry(text){if(busy)return true;let now=Date.now(),n=now-(kept.at||0)<60000?kept.n:0
if(n>=2||!note('kulTry',JSON.stringify({n:n+1,at:now})))return false
busy=true;this.cover(text)
let run=()=>setTimeout(()=>location.reload(),600)
// arka plandayken yenilenmez, oyuncu dönünce yenilenir
if(document.hidden)document.addEventListener('visibilitychange',run,{once:true});else run()
return true},
fail(text){if(!this.retry(text))this.cover('Oyun yüklenemedi. Bağlantını kontrol edip yeniden dene.',true)}}
addEventListener('error',e=>{let el=e.target;if(el?.tagName=='SCRIPT'||el?.tagName=='LINK'&&el.rel=='stylesheet')guard.fail('Dosya inmedi, yeniden deneniyor…')},true)
addEventListener('load',()=>setTimeout(()=>{if(!guard.ready&&!busy)guard.fail('Oyun açılmadı, yeniden deneniyor…')},15000))}
