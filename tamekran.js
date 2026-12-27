// Tam ekran: tarayıcı çubuklarını gizler. iPhone buna izin vermez; orada oyun ana ekrana eklenince tam ekran açılır.
const fullRoot=document.documentElement,canFull=!!(fullRoot.requestFullscreen||fullRoot.webkitRequestFullscreen)
const isFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),asApp=()=>navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches&&!isFull()
const FULLHELP='Bu telefonda tarayıcı tam ekrana izin vermiyor. Paylaş düğmesine bas, “Ana Ekrana Ekle”yi seç; oyunu oradaki simgeden açınca tam ekran olur. Kaydın orada ayrı tutulabilir, yani yeni karakterle başlayabilirsin.'
async function fullScreen(){if(!canFull){menu(10);return}
try{if(isFull())await(document.exitFullscreen||document.webkitExitFullscreen).call(document);else await(fullRoot.requestFullscreen?fullRoot.requestFullscreen({navigationUI:'hide'}):fullRoot.webkitRequestFullscreen())}catch{toast('Tarayıcı tam ekrana izin vermedi')}}
function fullRow(){if(asApp())return '';let on=isFull()
return '<h2>Ekran</h2>'+(canFull?'<div class="row"><div>Tam ekran<small>Tarayıcı çubuklarını gizler</small></div><button class="switch'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="Tam ekran" onclick="fullScreen()"><i></i>'+(on?'Açık':'Kapalı')+'</button></div>':'<div class="row"><div>Tam ekran<small>'+FULLHELP+'</small></div></div>')}
$('fullBtn').onclick=fullScreen
function fullMark(){$('fullBtn').hidden=asApp();$('fullBtn').classList.toggle('on',isFull());$('fullBtn').title=isFull()?'Tam ekrandan çık':'Tam ekran';if(!panel.hidden&&tab==10)menu(10)}
for(let n of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{fullMark();resize()});fullMark()
