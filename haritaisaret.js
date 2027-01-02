// Harita işaretleri: maden, bitki ve kamp; mini haritada ve N haritasında nokta yerine minik şekil. N haritasının altındaki iki düğmeyle açılıp kapanır, seçim kayıtta durur (D.show.job, D.show.camp).
(()=>{const PIN={job:'Meslek',camp:'Kamplar'},made={},S_=96
const path=(g,l)=>{g.beginPath();for(let [x,y] of l)g.lineTo(x,y);g.closePath()}
// şekiller -10..10 kutusunda; önce kalın koyu çevre, sonra renk
const DRAW={
// maden: kazma; başı cevherin renginde
m(g,ink){let sap=()=>{g.beginPath();g.moveTo(-7.5,8.5);g.lineTo(3.5,-3.5)},head=()=>{g.beginPath();g.moveTo(-6.5,-8);g.quadraticCurveTo(3,-10,6,-6);g.quadraticCurveTo(10,-3,8.5,7);g.quadraticCurveTo(6.5,0,2.6,-2.6);g.quadraticCurveTo(-1,-6,-6.5,-8);g.closePath()},[w,c]=[g.lineWidth,g.strokeStyle]
g.lineWidth=w+3;sap();g.stroke();g.lineWidth=w;head();g.stroke();g.lineWidth=3;g.strokeStyle='#b98250';sap();g.stroke();g.lineWidth=w;g.strokeStyle=c;head();g.fillStyle=ink;g.fill();g.lineWidth=1;g.strokeStyle='#fff9';g.beginPath();g.moveTo(-4.5,-7.9);g.quadraticCurveTo(3,-9,5.6,-5.4);g.stroke();g.lineWidth=w;g.strokeStyle=c},
h(g,ink){let leaf=s=>{g.beginPath();g.moveTo(0,7);g.quadraticCurveTo(s*2,-1,s*9,-1);g.quadraticCurveTo(s*8,7,0,7)},stem=()=>{g.beginPath();g.moveTo(0,9);g.lineTo(0,-3)},petal=()=>{g.beginPath();for(let i=0;i<5;i++){let a=i*1.2566-1.57;g.moveTo(Math.cos(a)*2.9+2.7,-4.6+Math.sin(a)*2.9);g.arc(Math.cos(a)*2.9,-4.6+Math.sin(a)*2.9,2.7,0,7)}}
for(let f of [()=>leaf(1),()=>leaf(-1),stem,petal]){f();g.stroke()}g.fillStyle='#62c94a';leaf(1);g.fill();leaf(-1);g.fillStyle='#8be86c';g.fill();let [w,c]=[g.lineWidth,g.strokeStyle];g.lineWidth=2;g.strokeStyle='#8be86c';stem();g.stroke();g.lineWidth=w;g.strokeStyle=c;petal();g.fillStyle=ink;g.fill();g.beginPath();g.arc(0,-4.6,1.7,0,7);g.fillStyle='#3a2408';g.fill()},
// kamp: çadır; door yoksa içine numara yazılır
c(g,ink,door){let tent=[[0,-8],[9.5,8],[-9.5,8]],poles=()=>{g.beginPath();g.moveTo(0,-8);g.lineTo(-2,-10);g.moveTo(0,-8);g.lineTo(2,-10)};path(g,tent);g.stroke();path(g,tent);g.fillStyle=ink;g.fill();path(g,[[0,-8],[9.5,8],[4,8]]);g.fillStyle='#0003';g.fill();if(door){path(g,[[0,-1.5],[3.4,8],[-3.4,8]]);g.fillStyle='#2a1708';g.fill()}let [w,c]=[g.lineWidth,g.strokeStyle];g.lineWidth=1.3;g.strokeStyle=ink;poles();g.stroke();g.lineWidth=w;g.strokeStyle=c}}
function icon(kind,ink,door=true){return made[kind+ink+door]??=(()=>{let c=document.createElement('canvas');c.width=c.height=S_;let g=c.getContext('2d');g.setTransform(S_/25,0,0,S_/25,S_/2,S_/2);g.lineJoin=g.lineCap='round';g.lineWidth=3.6;g.strokeStyle='#0b0805';DRAW[kind](g,ink,door);return c})()}
const put=(g,c,x,y,s)=>g.drawImage(c,x-s/2,y-s/2,s,s)
const jobNodes=()=>D.lv>=CRAFT.open&&isOn('job')?craft.nodes().filter(n=>craft.rawOpen(n.k)&&craft.live(n)):[]
const GOLD='#ffd24a',SAND='#e0c79a'
// --- mini harita: şekiller harita dönse de dik durur
{let hud0=routeHUD;routeHUD=()=>{hud0();if(dg)return;let g=$('radar').getContext('2d'),k=5.95/(inWorld()?2.6:1),c=Math.cos(yaw),n=Math.sin(yaw),put_=(p,i,s,min=0)=>{let x=(p.x-P.x)*k,y=(p.z-P.z)*k,l=Math.hypot(x,y);if(l<96&&l>=min)put(g,i,104+x*c-y*n,104+x*n+y*c,s)}
g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.arc(104,104,100,0,7);g.clip()
for(let q of jobNodes())put_(q,icon(q.job,RAW[q.k].ink),37,10)
if(isOn('camp')&&inWorld()){let q=quest();for(let p of worldInfo().places)if(!p.boss){let on=p.mine&&p.g===q?.g;put_(p,icon('c',on?GOLD:SAND),on?46:36,13)}}
g.restore()}}
// --- N haritası (minibuyuk.js çağırır): at yeri ekrana çevirir, u işaret boyu
globalThis.mapPins={camp:()=>isOn('camp'),
tent(g,[x,y],s,ink,no){put(g,icon('c',ink,!no),x,y,s);if(no){g.font='900 '+s*.44+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#20140a';g.fillText(no,x,y+s*.13)}},
// uzaktan bakınca yan yana duran aynı tür tek işaret olur, yaklaşınca ayrılır
jobs(g,at,u,big){let s=(big?25:34)*u,seen=[];for(let q of jobNodes()){let [x,y]=at(q);if(x<-s||y<-s||x>1000+s||y>1000+s||seen.some(o=>o[2]==q.k&&Math.hypot(o[0]-x,o[1]-y)<s*.95))continue;seen.push([x,y,q.k]);put(g,icon(q.job,RAW[q.k].ink),x,y,s)}}}
// --- düğmeler
let foot=document.querySelector('#bigRadar footer'),go=foot.querySelector('[data-go]'),btns=Object.keys(PIN).map(k=>{let b=document.createElement('button');b.dataset.pin=k;b.className='pin';let pics=k=='job'?[icon('m','#e08a4f'),icon('h','#ffd94a')]:[icon('c',GOLD)]
for(let c of pics){let i=new Image;i.alt='';i.src=c.toDataURL();b.append(i)}b.append(Object.assign(document.createElement('span'),{textContent:PIN[k]}),document.createElement('s'));foot.insertBefore(b,go);b.onclick=e=>{e.stopPropagation();D.show??={};D.show[k]=!isOn(k);save();sync();routeHUD()};return b})
function sync(){for(let b of btns){let on=isOn(b.dataset.pin);b.classList.toggle('off',!on);b.setAttribute('aria-pressed',on);b.lastChild.textContent=on?'Açık':'Kapalı'}}
{let r0=toggleRadar;toggleRadar=on=>{sync();r0(on)}}})()
