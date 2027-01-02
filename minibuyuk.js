// Büyük mini harita: N tuşu ya da mini haritanın yuvarlağına dokunmak, onu yerinden büyüterek ekranın ortasına getirir. Oyun arkada sürer.
// Yakınlaştırma: tekerlek, iki parmak ya da köşedeki + ve −. Yakınken sürükleyince harita kayar; kapanıp açılınca yine bütünü görünür.
// Dokununca işaret konur (isaret.js); sağ tık ya da işaretin üstüne dokunmak onu siler.
let toggleRadar=()=>{}
(()=>{let box=document.createElement('div'),shut=null;box.id='bigRadar';box.hidden=true
box.innerHTML='<div role="dialog" aria-label="Mini harita"><header><b></b><button data-x aria-label="Kapat">✕</button></header><div class="view"><canvas width="1400" height="1400"></canvas><div class="zoom"><button data-zoom="1.6" aria-label="Yakınlaştır">+</button><button data-zoom=".625" aria-label="Uzaklaştır">−</button></div></div><footer><span><i style="background:#a7f9ff"></i>Sen</span><span><i style="background:#d884e8"></i>Boss</span><span><i style="background:#fe8166"></i>Düşman</span><button data-go>Hedefe git</button></footer></div>'
document.body.append(box)
let card=box.firstChild,c=box.querySelector('canvas'),g=c.getContext('2d'),name=box.querySelector('b'),go=box.querySelector('[data-go]')
// büyük haritanın çizilmiş resmi (dunya/harita-ciz.py); inene kadar düz renkli hâli görünür
let art=null,arts=[],toMap=null
// Z: kaç kat yakın, vx ve vy: görünen parçanın sol üst köşesi (bütün harita 1000 x 1000)
const ZMAX=5;let Z=1,vx=0,vy=0,me=[500,500],due=0
function look(z,x,y){Z=Math.min(ZMAX,Math.max(1,z));let top=1000-1000/Z;vx=Math.min(top,Math.max(0,x));vy=Math.min(top,Math.max(0,y))
box.querySelector('[data-zoom=".625"]').disabled=Z<=1;box.querySelector('[data-zoom="1.6"]').disabled=Z>=ZMAX;c.classList.toggle('near',Z>1)
due||=requestAnimationFrame(()=>{due=0;if(!box.hidden)paint()})}
// ekranda (sx, sy) noktasının altındaki yer, yakınlaşırken yerinde kalır
const zoomAt=(z,sx,sy)=>{z=Math.min(ZMAX,Math.max(1,z));look(z,vx+sx/Z-sx/z,vy+sy/Z-sy/z)}
function paint(){name.textContent=area[D.z];let big=inWorld()&&globalThis.worldInfo,x0,z0,k
if(dg){k=1000/34;x0=z0=-17}
else if(big){let w=worldInfo();k=1000/w.size;x0=-w.size/2-w.ox;z0=-w.size/2-w.oz}
else{let xs=way.map(q=>q.x),zs=way.map(q=>q.z),a=Math.min(...xs),b=Math.max(...xs),d=Math.min(...zs),e=Math.max(...zs),s=Math.max(b-a,e-d)+34;k=1000/s;x0=(a+b-s)/2;z0=(d+e-s)/2}
me=[(P.x-x0)*k,(P.z-z0)*k];toMap={x0,z0,k};x0+=vx/k;z0+=vy/k;k*=Z
// işaretler haritadan daha yavaş büyür ki yakınlaşınca araları açılsın
let u=Z**.35,at=p=>[(p.x-x0)*k,(p.z-z0)*k],dot=(p,r,ink,rim='#000b',s=u)=>{r*=s;let [x,y]=at(p);g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=ink;g.fill();g.lineWidth=3;g.strokeStyle=rim;g.stroke()},word=(p,s,size=22)=>{let [x,y]=at(p);g.font='700 '+size*u+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#20140a';g.fillText(s,x,y+1)}
g.setTransform(1.4,0,0,1.4,0,0);g.clearRect(0,0,1000,1000)
if(big){art=arts[worldNo()];if(!art){art=arts[worldNo()]=new Image;art.onload=()=>{if(!box.hidden)paint()};art.src='dunya/'+['harita','kul'][worldNo()]+'.webp?v='+PV}g.drawImage(art.complete&&art.naturalWidth?art:worldInfo().base,-vx*Z,-vy*Z,1000*Z,1000*Z);for(let p of worldInfo().places)if(!p.mine)if(p.boss)dot(p,11,'#9a6aa6');else if(mapPins.camp())mapPins.tent(g,at(p),22*u,'#d2bd94')}
if(!dg){g.lineJoin=g.lineCap='round';for(let [w,ink] of [[big?11*u:Math.max(12,k*4.2+6),'#0009'],[big?6*u:Math.max(7,k*4.2),big?'#fff3c4':'#ecd19a']]){g.lineWidth=w;g.strokeStyle=ink;g.beginPath();for(let q of way)g.lineTo(...at(q));g.stroke()}}
else{g.beginPath();g.arc(...at({x:0,z:0}),14.6*k,0,7);g.fillStyle='#ffffff14';g.fill()}
if(!big)for(let o of obstacles)dot(o,o.r*k,'#638785a0','#0000',1)
mapPins.jobs(g,at,u,big)
gateDots((p,r,ink)=>dot(p,9,ink))
if(big&&inWorld()){let q=quest();if(mapPins.camp())for(let c of worldInfo().camps()){let on=c.g==q.g;mapPins.tent(g,at(c),(on?46:36)*u,on?'#ffd24a':'#e6d3a8',c.g+1)}
dot(trail.at(-1),21,'#d884e8',q.boss?'#ffd27a':'#000b');word(trail.at(-1),'B')
g.font='800 '+21*u+'px system-ui';g.textAlign='center';g.lineWidth=6;g.lineJoin='round';let l=mapPins.camp()?worldInfo().camps():[];for(let i=0;i<l.length;i+=2){let [x,y]=at({x:(l[i].x+l[i+1].x)/2,z:Math.max(l[i].z,l[i+1].z)}),s=TUR[D.z][l[i].g].n;g.strokeStyle='#000c';g.fillStyle=l[i].g==q.g?'#ffd27a':'#f3e6c8';g.strokeText(s,x,y+34*u);g.fillText(s,x,y+34*u)}}
else for(let i=1;i<trail.length;i++){let boss=i==trail.length-1,done=i<=stage();dot(trail[i],boss?21:17,boss?'#d884e8':done?'#8b8f86':'#ffd27a');word(trail[i],boss?'B':done?'✓':i)}
// her yolun bossunun altında bölgesinin seviyesi
if(big){g.font='800 '+25*u+'px system-ui';g.textAlign='center';g.lineWidth=7;g.lineJoin='round';for(let b of worldInfo().bosses){let [x,y]=at(b.at),s='Sv. '+levels[b.z];g.strokeStyle='#000c';g.fillStyle=b.z>D.open?'#c9c3b8':zoneInk[b.z];g.strokeText(s,x,y+42*u);g.fillText(s,x,y+42*u)}}
for(let e of en)if(!e.b)dot(e.position,big?6:9,'#fe8166')
if(marker.on()){let m=marker.at();for(let [w,ink] of [[9,'#04222ccc'],[5,'#4fe6ff']]){g.lineWidth=w*u;g.strokeStyle=ink;g.setLineDash([16*u,13*u]);g.beginPath();g.moveTo(...at(P));for(let q of marker.path())g.lineTo(...at(q));g.stroke()}g.setLineDash([]);dot(m,17,'#22d8ff','#fff');dot(m,6,'#fff','#0000')}
go.textContent=marker.on()?'Noktaya git':'Hedefe git'
let [x,y]=at(P);g.save();g.translate(x,y);g.scale(u,u);g.rotate(pi-hero.rotation.y);g.beginPath();g.moveTo(0,-25);g.lineTo(17,19);g.lineTo(0,10);g.lineTo(-17,19);g.closePath();g.fillStyle='#a7f9ff';g.fill();g.lineWidth=5;g.strokeStyle='#071623';g.stroke();g.restore()}
// kart, mini haritanın durduğu yerden ve onun boyundan başlar
function slide(back){let from=$('radar').getBoundingClientRect(),to=card.getBoundingClientRect(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,r=from.width?from:{left:50,top:120,width:60,height:60}
let small={transform:`translate(${r.left+r.width/2-to.left-to.width/2}px,${r.top+r.height/2-to.top-to.height/2}px) scale(${r.width/to.width})`,opacity:.3,borderRadius:'50%'},full={transform:'none',opacity:1,borderRadius:'12px'}
box.animate([{backgroundColor:'#0000'},{backgroundColor:'#0004'}],{duration:calm?1:280,direction:back?'reverse':'normal',fill:'both'})
return card.animate(calm?[{opacity:0},{opacity:1}]:[small,full],{duration:calm?1:280,easing:'cubic-bezier(.2,.8,.25,1)',direction:back?'reverse':'normal',fill:'both'})}
toggleRadar=on=>{let open=!box.hidden&&!shut;on??=!open;if(on==open)return;if(on){if(!panel.hidden||!$('mine').hidden)return;shut?.cancel();shut=null;box.hidden=false;hold.clear();look(1,0,0);paint();slide(false)}
else{let a=shut=slide(true);a.onfinish=()=>{if(shut===a){box.hidden=true;shut=null}}}}
// hold: haritaya basan parmaklar ya da fare; konumlar 1000'lik ölçüde
let hold=new Map,spot=e=>{let r=c.getBoundingClientRect();return [(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*1000]}
// iki parmağın ortası ve arası; tek parmakta yalnız yeri
let grip=()=>{let [a,b]=[...hold.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(20,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,1]}
// tap: yerinden oynamadan kalkan tek parmak; sürükleme ve iki parmak işaret koymaz
let tap=null
c.oncontextmenu=e=>e.preventDefault()
c.onpointerdown=e=>{if(e.button==2){tap=null;marker.clear();return paint()}if(e.button||hold.size>1)return;tap=hold.size?null:{x:e.clientX,y:e.clientY,t:performance.now()};c.setPointerCapture(e.pointerId);hold.set(e.pointerId,spot(e))}
c.onpointermove=e=>{if(!hold.has(e.pointerId))return;if(tap){if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8)return;tap=null}let [x,y,d]=grip();hold.set(e.pointerId,spot(e));let [x1,y1,d1]=grip()
let z=Math.min(ZMAX,Math.max(1,Z*d1/d));look(z,vx+x/Z-x1/z,vy+y/Z-y1/z)}
c.onpointerup=e=>{let was=hold.has(e.pointerId)&&tap;hold.delete(e.pointerId);tap=null;if(!was||performance.now()-was.t>700)return
let [x,y]=spot(e),q=toMap,put=p=>[((p.x-q.x0)*q.k-vx)*Z,((p.z-q.z0)*q.k-vy)*Z],px=1000/c.clientWidth
if(marker.on()){let [a,b]=put(marker.at());if(Math.hypot(a-x,b-y)<22*px){marker.clear();return paint()}}
marker.set((vx+x/Z)/q.k+q.x0,(vy+y/Z)/q.k+q.z0);paint()}
c.onpointercancel=c.onlostpointercapture=e=>{if(hold.delete(e.pointerId))tap=null}
// dokunmatik yüzeyin küçük adımları az, farenin tık tık tekerleği çok yakınlaştırır
box.addEventListener('wheel',e=>{e.preventDefault();let d=e.deltaY*(e.deltaMode?33:1);zoomAt(Z*Math.exp(-Math.min(120,Math.max(-120,d))*(e.ctrlKey?.01:.0022)),...(e.target==c?spot(e):[500,500]))},{passive:false})
let hud0=routeHUD;routeHUD=()=>{hud0();if(!box.hidden){if(!panel.hidden||!$('mine').hidden){box.hidden=true;shut=null}else paint()}}
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code=='KeyN')toggleRadar();else if(e.code=='Escape'||e.code=='KeyM')toggleRadar(false)})
box.onclick=e=>{if(e.target===box||e.target.closest('[data-x]'))toggleRadar(false);else if(e.target.closest('[data-zoom]')){let z=Z*e.target.closest('[data-zoom]').dataset.zoom
// bütün harita görünürken + seni ortaya alır
if(Z==1&&z>1)look(z,me[0]-500/z,me[1]-500/z);else zoomAt(z,500,500)}
else if(e.target.closest('[data-go]')){toggleRadar(false);marker.on()?marker.go():followTrail()}}
$('radar').addEventListener('click',e=>{e.stopPropagation();toggleRadar()})})()
