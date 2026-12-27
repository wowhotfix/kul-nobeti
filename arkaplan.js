// Arka plan avı: sekme gizliyken ya da pencere küçültülmüşken AFK avı gerçek hızında sürer, yalnız çizim durur.
// Tarayıcı gizli sayfanın kendi saatini yavaşlatır; bu yüzden saat ayrı bir işçide (Worker) tutulur.
// Telefon ya da tarayıcı sayfayı tümden dondurursa aradaki süre eskisi gibi nöbet raporuyla ödenir.
const AWAYGAP=60 // bundan uzun donma (sn) canlı oynatılmaz, nöbet raporuna kalır
const away={on:false,at:0,ran:0,ticker:null,
start(){if(!started||!afk||!$('mine').hidden)return false
this.on=true;this.at=Date.now();this.ran=0;hold=false;joy=[0,0];keys={};save()
// tarayıcı uyuyan sekmeyi bellekten atarsa dönüşte AFK yeniden açılır (acilis.js okur)
try{if(!dg)sessionStorage.kulAfk=1}catch{}
let beat=()=>this.tick()
try{let url=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'])),w=new Worker(url);URL.revokeObjectURL(url);w.onmessage=beat;this.ticker=()=>w.terminate()}
catch{let id=setInterval(beat,250);this.ticker=()=>clearInterval(id)}
return true},
tick(){if(!this.on)return
let now=Date.now(),gap=(now-this.at)/1000;if(gap<=0){this.at=now;return}
this.at=now;if(gap>=AWAYGAP){off();return}
this.ran+=gap;D.bank+=rate()/60*gap
while(gap>0){let d=Math.min(.25,gap);gap-=d;step(timeFlow(d));cameraPose();globalThis.fxStep?.();chores()}
if(now-D.stamp>5000)save()},
// arka planda av sürdüyse true döner, o zaman nöbet raporu gerekmez
stop(){if(!this.on)return false
this.tick();this.on=false;this.ticker();this.ticker=null;last=-1;clock.getDelta();save()
if(!R.isWebGLRenderer||!R.getContext().isContextLost())try{sessionStorage.removeItem('kulAfk')}catch{}
if(this.ran>=60&&panel.hidden)toast('Sen yokken av sürdü · '+Math.floor(this.ran/60)+' dk')
return true}}
