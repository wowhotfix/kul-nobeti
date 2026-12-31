// Büyük mini harita: N tuşu ya da mini haritanın yuvarlağına dokunmak, onu yerinden büyüterek ekranın ortasına getirir. Oyun arkada sürer.
let toggleRadar=()=>{}
(()=>{let box=document.createElement('div'),shut=null;box.id='bigRadar';box.hidden=true
box.innerHTML='<div role="dialog" aria-label="Mini harita"><header><b></b><button data-x aria-label="Kapat">✕</button></header><canvas width="1400" height="1400"></canvas><footer><span><i style="background:#a7f9ff"></i>Sen</span><span><i style="background:#ffd27a"></i>Kamp</span><span><i style="background:#d884e8"></i>Boss</span><span><i style="background:#fe8166"></i>Düşman</span><button data-go>Hedefe git</button></footer></div>'
document.body.append(box)
let card=box.firstChild,c=box.querySelector('canvas'),g=c.getContext('2d'),name=box.querySelector('b')
// büyük haritanın çizilmiş resmi (dunya/harita-ciz.py); inene kadar düz renkli hâli görünür
let art=null
function paint(){name.textContent=area[D.z];let big=inWorld()&&globalThis.worldInfo,x0,z0,k
if(dg){k=1000/34;x0=z0=-17}
else if(big){let w=worldInfo();k=1000/w.size;x0=-w.size/2-w.ox;z0=-w.size/2-w.oz}
else{let xs=way.map(q=>q.x),zs=way.map(q=>q.z),a=Math.min(...xs),b=Math.max(...xs),d=Math.min(...zs),e=Math.max(...zs),s=Math.max(b-a,e-d)+34;k=1000/s;x0=(a+b-s)/2;z0=(d+e-s)/2}
let at=p=>[(p.x-x0)*k,(p.z-z0)*k],dot=(p,r,ink,rim='#000b')=>{let [x,y]=at(p);g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=ink;g.fill();g.lineWidth=3;g.strokeStyle=rim;g.stroke()},word=(p,s,size=22)=>{let [x,y]=at(p);g.font='700 '+size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#20140a';g.fillText(s,x,y+1)}
g.setTransform(1.4,0,0,1.4,0,0);g.clearRect(0,0,1000,1000)
if(big){if(!art){art=new Image;art.onload=()=>{if(!box.hidden)paint()};art.src='dunya/harita.webp?v='+PV}g.drawImage(art.complete&&art.naturalWidth?art:worldInfo().base,0,0,1000,1000);for(let p of worldInfo().places)if(!p.mine)dot(p,p.boss?11:8,p.boss?'#9a6aa6':'#b9a789')}
if(!dg){g.lineJoin=g.lineCap='round';for(let [w,ink] of [[big?11:Math.max(12,k*4.2+6),'#0009'],[big?6:Math.max(7,k*4.2),big?'#fff3c4':'#ecd19a']]){g.lineWidth=w;g.strokeStyle=ink;g.beginPath();for(let q of way)g.lineTo(...at(q));g.stroke()}}
else{g.beginPath();g.arc(500,500,14.6*k,0,7);g.fillStyle='#ffffff14';g.fill()}
if(!big)for(let o of obstacles)dot(o,o.r*k,'#638785a0','#0000')
gateDots((p,r,ink)=>dot(p,9,ink))
if(big&&inWorld()){let q=quest();for(let c of worldInfo().camps()){let on=c.g==q.g;dot(c,on?16:12,on?'#ffd27a':'#d8c7a4');word(c,c.g+1,on?20:16)}
dot(trail.at(-1),21,'#d884e8',q.boss?'#ffd27a':'#000b');word(trail.at(-1),'B')
g.font='800 21px system-ui';g.textAlign='center';g.lineWidth=6;g.lineJoin='round';let l=worldInfo().camps();for(let i=0;i<l.length;i+=2){let [x,y]=at({x:(l[i].x+l[i+1].x)/2,z:Math.max(l[i].z,l[i+1].z)}),s=TUR[D.z][l[i].g].n;g.strokeStyle='#000c';g.fillStyle=l[i].g==q.g?'#ffd27a':'#f3e6c8';g.strokeText(s,x,y+34);g.fillText(s,x,y+34)}}
else for(let i=1;i<trail.length;i++){let boss=i==trail.length-1,done=i<=stage();dot(trail[i],boss?21:17,boss?'#d884e8':done?'#8b8f86':'#ffd27a');word(trail[i],boss?'B':done?'✓':i)}
// her yolun bossunun altında bölgesinin seviyesi
if(big){g.font='800 25px system-ui';g.textAlign='center';g.lineWidth=7;g.lineJoin='round';for(let b of worldInfo().bosses){let [x,y]=at(b.at),s='Sv. '+levels[b.z];g.strokeStyle='#000c';g.fillStyle=b.z>D.open?'#c9c3b8':zoneInk[b.z];g.strokeText(s,x,y+42);g.fillText(s,x,y+42)}}
for(let e of en)if(!e.b)dot(e.position,big?6:9,'#fe8166')
let [x,y]=at(P);g.save();g.translate(x,y);g.rotate(pi-hero.rotation.y);g.beginPath();g.moveTo(0,-25);g.lineTo(17,19);g.lineTo(0,10);g.lineTo(-17,19);g.closePath();g.fillStyle='#a7f9ff';g.fill();g.lineWidth=5;g.strokeStyle='#071623';g.stroke();g.restore()}
// kart, mini haritanın durduğu yerden ve onun boyundan başlar
function slide(back){let from=$('radar').getBoundingClientRect(),to=card.getBoundingClientRect(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,r=from.width?from:{left:50,top:120,width:60,height:60}
let small={transform:`translate(${r.left+r.width/2-to.left-to.width/2}px,${r.top+r.height/2-to.top-to.height/2}px) scale(${r.width/to.width})`,opacity:.3,borderRadius:'50%'},full={transform:'none',opacity:1,borderRadius:'12px'}
box.animate([{backgroundColor:'#0000'},{backgroundColor:'#0004'}],{duration:calm?1:280,direction:back?'reverse':'normal',fill:'both'})
return card.animate(calm?[{opacity:0},{opacity:1}]:[small,full],{duration:calm?1:280,easing:'cubic-bezier(.2,.8,.25,1)',direction:back?'reverse':'normal',fill:'both'})}
toggleRadar=on=>{let open=!box.hidden&&!shut;on??=!open;if(on==open)return;if(on){if(!panel.hidden||!$('mine').hidden)return;shut?.cancel();shut=null;box.hidden=false;paint();slide(false)}
else{let a=shut=slide(true);a.onfinish=()=>{if(shut===a){box.hidden=true;shut=null}}}}
let hud0=routeHUD;routeHUD=()=>{hud0();if(!box.hidden){if(!panel.hidden||!$('mine').hidden){box.hidden=true;shut=null}else paint()}}
addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.code=='KeyN')toggleRadar();else if(e.code=='Escape'||e.code=='KeyM')toggleRadar(false)})
box.onclick=e=>{if(e.target===box||e.target.closest('[data-x]'))toggleRadar(false);else if(e.target.closest('[data-go]')){toggleRadar(false);followTrail()}}
$('radar').addEventListener('click',e=>{e.stopPropagation();toggleRadar()})})()
