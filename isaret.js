// İşaret: N haritasında dokunulan yere nokta konur; yerdeki ok ve mini haritanın altındaki pusula oraya götüren yolu gösterir.
// Yol suyun ve dağın çevresinden dolaşır. Karakter kendiliğinden yürümez; pusulaya ya da haritadaki "Noktaya git"e basılınca yürür. Varınca işaret kalkar.
let marker={on:()=>false}
// kendi kapsamında durur: buradaki go, set ve clear oyunun aynı adlı işlevlerini (bölge geçişi go) ezmesin
;(()=>{const NEAR=2.5 // bu kadar yaklaşınca varılmış sayılır (m)
let at=null,where='',pts=[],old=0,walk=null
// işaret konduğu haritada geçerlidir: her büyük haritanın bölgeleri tek yer, zindan ve kısa yollar ayrı
const here=()=>dg?'zindan'+D.z:inWorld()?'dunya'+worldNo():'yol'+D.z,on=()=>!!at&&where==here()
function route(){if(inWorld())return worldPath(at)||[at]
if(dg)return [at]
let a=project(P).s,b=project(at).s,l=[],k=Math.sign(b-a);for(let s=a+k*4;(b-s)*k>4;s+=k*4)l.push(along(s));l.push(at);return l}
// köşeye yaklaşınca hemen yenilenir ki geçilen köşeye dönülmesin
const fresh=()=>{if(t-old>.4||t<old||!pts.length||Math.hypot(pts[0].x-P.x,pts[0].z-P.z)<4){pts=route();old=t}return pts}
// yolda birkaç adım ilerisi
function ahead(m=5){let l=fresh(),p=P;for(let q of l){let d=Math.hypot(q.x-p.x,q.z-p.z);if(d>=m)return new V(p.x+(q.x-p.x)*m/d,0,p.z+(q.z-p.z)*m/d);m-=d;p=q}return l.at(-1)}
const left=()=>{let n=0,p=P;for(let q of fresh()){n+=Math.hypot(q.x-p.x,q.z-p.z);p=q}return n}
function clear(){if(walk&&dest===walk)dest=null;at=walk=null;pts=[];show()}
// yürünmeyen yere dokununca en yakın kıyıya konur, çok uzaksa konmaz
function set(x,z){let q=new V(x,0,z);if(inWorld()){q=worldSpot(q);if(!q)return toast('Oraya yürünmüyor')}else if(dg){let l=Math.hypot(x,z);if(l>13)q.multiplyScalar(13/l)}else keepNear(q)
clear();if(Math.hypot(q.x-P.x,q.z-P.z)<NEAR)return toast('Zaten buradasın')
at=q;where=here();show()}
function go(){if(!on()||!panel.hidden||!$('mine').hidden)return;manual();shopWalk=false;dest=walk=at.clone();let v=ahead().clone().sub(P);yaw=Math.atan2(-v.x,-v.z);cameraPose()}
marker={on,set,clear,go,at:()=>at,path:fresh}
{let lead0=lead;lead=(p,q)=>p===P&&q===walk&&walk&&on()?ahead(3):lead0(p,q)}
// işarete yürürken kamera o yöne döner
{let cam0=followCam;followCam=d=>{if(!walk||dest!==walk||!on())return cam0(d);if(t-turnedAt<6||vector().length())return;let v=ahead(8),w=Math.atan2(P.x-v.x,P.z-v.z)-yaw;yaw+=Math.atan2(sin(w),cos(w))*Math.min(1,d*1.1)}}
// pusula
let chip=document.createElement('button');chip.id='mark';chip.hidden=true;chip.setAttribute('aria-label','İşaretlediğin noktaya git');chip.innerHTML='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><path d="M20 5L30 31L20 25L10 31Z"/></svg><b></b>';$('navigate').after(chip);chip.onclick=go
let needle=chip.querySelector('path'),far=chip.querySelector('b')
// yerdeki ok ve varılacak yerdeki ışık
let flat=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,fog:false})
let s=new T.Shape;s.moveTo(0,.95);s.lineTo(.62,-.2);s.lineTo(.2,-.06);s.lineTo(.2,-.75);s.lineTo(-.2,-.75);s.lineTo(-.2,-.06);s.lineTo(-.62,-.2);s.closePath()
let arrow=new T.Mesh(new T.ShapeGeometry(s).rotateX(-pi/2),flat(0x5fe9ff,.9)),pin=new T.Group
pin.add(new T.Mesh(new T.RingGeometry(.75,1,40).rotateX(-pi/2),flat(0x5fe9ff,.9)),new T.Mesh(new T.CylinderGeometry(.28,.28,9,16,1,true).translate(0,4.5,0),flat(0x5fe9ff,.3)))
for(let o of [arrow,pin]){o.visible=false;o.traverse(m=>{m.userData.noCast=true;m.renderOrder=3});S.add(o)}
function show(){let v=on();chip.hidden=arrow.visible=pin.visible=!v;if(v)return tick();arrow.visible=pin.visible=false}
function tick(){arrow.visible=pin.visible=true;pin.position.set(at.x,.07,at.z);pin.children[0].scale.setScalar(1+.12*Math.sin(t*4))
let v=ahead(),a=Math.atan2(v.x-P.x,P.z-v.z),n=left();arrow.rotation.y=-a;arrow.position.set(P.x+sin(a)*(1.9+.12*Math.sin(t*5)),.09,P.z-cos(a)*(1.9+.12*Math.sin(t*5)));arrow.visible=n>4
needle.style.transform='rotate('+(a+yaw)+'rad)';let m=Math.round(n)+' m';if(far.textContent!=m)far.textContent=m}
{let pose0=cameraPose;cameraPose=()=>{pose0();if(!at)return;if(!on()){if(!chip.hidden)show();return}if(chip.hidden)return show()
if(P.distanceTo(at)<NEAR){clear();return toast('İşaretlediğin yere vardın')}tick()}}
// mini haritada nokta; uzaktaysa kenarda durur
{let hud0=routeHUD;routeHUD=()=>{hud0();if(!on())return;let g=$('radar').getContext('2d'),k=5.95/(inWorld()?2.6:1),x=(at.x-(dg?0:P.x))*k,y=(at.z-(dg?0:P.z))*k,c=Math.cos(yaw),n=Math.sin(yaw),l=Math.min(1,84/Math.hypot(x,y))
g.setTransform(1,0,0,1,104,104);g.beginPath();g.arc((x*c-y*n)*l,(x*n+y*c)*l,10,0,7);g.fillStyle='#22d8ff';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke()}}})()
