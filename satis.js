// Çantadan satış (sürükle, onayla) ve hızlı giyme: farede sağ tık, telefonda iki kez dokunma
const KINDPRICE={flask:5,food:3,ruby:100,sapphire:100,emerald:100,diamond:100} // tanesi, altın. İksir azken sık düştüğü için ucuz
const touchOnly=matchMedia('(hover:none)').matches
const bagHint=()=>touchOnly?'İki kez dokun: giy ya da çıkar · Basılı tutup sürükle: sat':'Sağ tık: giy ya da çıkar · Sürükle: sat'
const zone=document.createElement('div');zone.id='sellZone';zone.innerHTML=logo('g')+'<b>Satmak için buraya bırak</b>';document.body.append(zone)
const saleBox=document.createElement('div');saleBox.id='sale';saleBox.hidden=true;document.body.append(saleBox)

// satış penceresi: eşya numarasıyla değil kendisiyle tutulur, av sürerken çanta kaysa da yanlış eşya satılmaz
let saleItem=null,saleN=1
function saleGain(a,n){return a.kind?KINDPRICE[a.kind]*n:a.set=='T2'?t2Back(a.s):price(a)}
function saleCoin(a){return logo(a.set=='T2'?'em2':'g')}
function askSale(a){if(!a||!D.stash.includes(a)||a.kind&&!KINDPRICE[a.kind])return
if(a.lock){bagNotice='Bu eşya kilitli. Satmak için önce kilidini aç.';selected=D.stash.indexOf(a);menu(0);return}
saleItem=a;saleN=1
let many=a.kind&&a.qty>1,note=a.gem?'Üstündeki taş çantana döner.':a.set=='T0'?'Tier 0 parçası Tier 1’e yükseltmek için gerekir.':a.title?'Bu özel bir eşya.':''
saleBox.innerHTML='<div class="saleCard"><strong>Satılsın mı?</strong><p>'+(a.kind?'<span style="color:'+goods[a.kind][2]+'">'+goods[a.kind][1]+' '+goods[a.kind][0]+'</span>':nameOf(a))+'</p>'
+(many?'<div class="saleQty"><button onclick="saleSet(saleN-1)" aria-label="Azalt">−</button><input id="saleRange" type="range" min="1" max="'+a.qty+'" value="1" aria-label="Adet" oninput="saleSet(+this.value)"><button onclick="saleSet(saleN+1)" aria-label="Artır">+</button><button onclick="saleSet(saleItem.qty)">Hepsi</button></div>':'')
+'<h2 id="saleSum"></h2>'+(note?'<small>'+note+'</small>':'')+'<p class="saleWarn">⚠ Bu satış geri alınamaz.</p><div class="packActions"><button onclick="closeSale()">Vazgeç</button><button class="saleYes" onclick="sellNow()">Evet, sat</button></div></div>'
saleBox.hidden=false;saleSet(1)}
function saleSet(n){let a=saleItem;if(!a)return
saleN=a.kind?Math.max(1,Math.min(a.qty,n)):1;let r=$('saleRange');if(r){r.max=a.qty;r.value=saleN}
$('saleSum').innerHTML=(a.kind?saleN+' adet · ':'')+'+'+saleGain(a,saleN).toLocaleString('tr')+' '+saleCoin(a)}
function closeSale(){saleBox.hidden=true;saleItem=null}
function sellNow(){let a=saleItem,j=D.stash.indexOf(a);closeSale();if(j<0||a.lock)return
let n=a.kind?Math.min(saleN,a.qty):1,gain=saleGain(a,n)
if(a.kind&&n<a.qty)a.qty-=n;else D.stash.splice(j,1)
if(a.gem)deposit(gems[a.gem])
D[a.set=='T2'?'em2':'g']+=gain;undoSale=null;selected=-1;refill()
bagNotice=(a.kind?n+' '+goods[a.kind][0]:a.title||kindName(a))+' satıldı · +'+gain.toLocaleString('tr')+' '+(a.set=='T2'?EM[2]:'altın');save();if(!panel.hidden&&tab===0)menu(0)}
function sellMark(){let a=D.stash[selected];if(a)return askSale(a);bagNotice=touchOnly?'Önce bir kutuya dokun ya da basılı tutup sürükle.':'Önce bir kutuya tıkla ya da kutuyu buraya sürükle.';menu(0)}
saleBox.addEventListener('click',e=>{if(e.target===saleBox)closeSale()})
addEventListener('keydown',e=>{if(saleBox.hidden)return;e.stopImmediatePropagation();if(e.code=='Escape')closeSale()},true)

// giy / çıkar
function quickGear(b){
if(b.dataset.i!==undefined){let j=+b.dataset.i,a=D.stash[j];if(a?.kind)bagView(0,j);else if(a)wear(j,true)
return}
let j=+b.dataset.tip.slice(2);if(!D.gear[j].v)return
chosenSlot=-1;if(D.stash.length>=32){bagNotice='Çanta dolu, önce yer aç';selected=-1;menu(0)}else unwear(j)}
const gearBox=e=>tab===0&&!panel.hidden?e.target.closest?.('.cell[data-i],.gearSlot'):null
const boxItem=b=>b.dataset.i!==undefined?D.stash[b.dataset.i]:D.gear[b.dataset.tip.slice(2)]

// sürükleme: farede hemen, dokunmada kısa basılı tutunca (yoksa çanta kaydırılır)
let drag=null,dragEnd=-1e9,byTouch=false,lastTap=null,lastTapAt=0
function dragStart(){let d=drag;d.on=true;clearTimeout(d.timer);let g=d.ghost=document.createElement('div');g.id='dragGhost';g.innerHTML=d.icon;g.style.color=d.color;if(d.touch)g.style.top='-68px';document.body.append(g)
let q=panel.getBoundingClientRect();zone.style.cssText='left:'+(q.left+14)+'px;width:'+(q.width-28)+'px;bottom:'+(innerHeight-q.bottom+14)+'px'
document.body.classList.add('dragging');if(d.touch)navigator.vibrate?.(15);dragMove(d.x,d.y)}
const inside=(el,x,y)=>{let q=el?.getBoundingClientRect();return !!q&&x>=q.left&&x<=q.right&&y>=q.top&&y<=q.bottom}
const overSale=(x,y)=>inside(zone,x,y)||inside($('sellMark'),x,y)
function dragMove(x,y){drag.x=x;drag.y=y;drag.ghost.style.transform='translate('+x+'px,'+y+'px)';document.body.classList.toggle('overSale',overSale(x,y))}
function dragStop(drop){let d=drag;if(!d)return;drag=null;clearTimeout(d.timer);if(!d.on)return
let hit=drop&&overSale(d.x,d.y);d.ghost.remove();document.body.classList.remove('dragging','overSale');if(hit)askSale(d.item)}
addEventListener('pointerdown',e=>{byTouch=e.pointerType!='mouse';if(drag&&e.pointerId!==drag.id&&drag.on)return
dragStop(false);let b=gearBox(e);if(e.button||b?.dataset.i===undefined)return
let item=boxItem(b);if(!item)return
drag={id:e.pointerId,item,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,touch:byTouch,icon:b.querySelector('i').innerHTML,color:b.style.getPropertyValue('--t')}
if(byTouch)drag.timer=setTimeout(dragStart,320)},true)
addEventListener('pointermove',e=>{let d=drag;if(!d||e.pointerId!==d.id)return
if(d.on)return dragMove(e.clientX,e.clientY)
if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<8)return
if(d.touch)dragStop(false);else{d.x=e.clientX;d.y=e.clientY;dragStart()}},true)
addEventListener('pointerup',e=>{if(e.pointerId!==drag?.id)return;if(drag.on)dragEnd=e.timeStamp;dragStop(true)},true)
addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)dragStop(false)},true)
addEventListener('blur',()=>dragStop(false))
panel.addEventListener('touchmove',e=>{if(drag?.on)e.preventDefault()},{passive:false})
panel.addEventListener('contextmenu',e=>{let b=gearBox(e);if(!b)return;e.preventDefault();if(!byTouch)quickGear(b)})
panel.addEventListener('click',e=>{
if(e.timeStamp-dragEnd<80){e.stopPropagation();e.preventDefault();return}
let b=byTouch&&gearBox(e),a=b?boxItem(b):null,now=e.timeStamp // olayın kendi saati: yavaş telefonda çizim beklese de iki dokunuş doğru ölçülür
if(a&&a===lastTap&&now-lastTapAt<380){lastTap=null;e.stopPropagation();e.preventDefault();quickGear(b);return}
lastTap=a;lastTapAt=now},true)
