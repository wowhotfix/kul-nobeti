// telefon ve tablet: hafif çizim (telefon.js)
const LITE=Math.min(innerWidth,innerHeight)<600||navigator.maxTouchPoints>1&&innerWidth<1100
const T=THREE,R=makeRenderer(),S=new T.Scene,C=new T.PerspectiveCamera(52,1,.15,110),V=T.Vector3,rand=Math.random,pi=Math.PI,sin=Math.sin,cos=Math.cos
document.body.append(R.domElement)
function bevel(){
let geo=new T.BoxGeometry(1,1,1,3,3,3),p=geo.attributes.position,n=geo.attributes.normal
for(let i=0;i<p.count;i++){
let v=new T.Vector3().fromBufferAttribute(p,i)
for(let axis of ['x','y','z'])if(Math.abs(v[axis])<.49)v[axis]=Math.sign(v[axis])*.36
let core=v.clone().clampScalar(-.36,.36),dir=v.sub(core).normalize()
v=core.addScaledVector(dir,.14);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,dir.x,dir.y,dir.z)}
return geo}
function refineGround(tile,theme,z){
let layer=document.createElement('canvas');layer.width=layer.height=2560
let g=layer.getContext('2d'),seed=3200+z,rr=()=>((seed=seed*16807%2147483647)/2147483647)
g.imageSmoothingQuality='high';g.drawImage(tile,512,512,1024,1024,0,0,2560,2560)
if(globalThis.terrainArt?.naturalWidth){
let q=[0,1,2,2,2,3,0,1,2,2][lookZ()%10],a=terrainArt.width/2
for(let i=0;i<4;i++)for(let j=0;j<4;j++){
g.save();g.globalAlpha=lookZ()==3?.38:.64;g.translate((i+i%2)*640,(j+j%2)*640);g.scale(i%2?-1:1,j%2?-1:1);g.drawImage(terrainArt,q%2*a+5,(q>>1)*a+5,a-10,a-10,0,0,640,640);g.restore()}}
let noise=document.createElement('canvas');noise.width=noise.height=512;let n=noise.getContext('2d'),img=n.createImageData(512,512)
for(let k=0;k<img.data.length;k+=4){let v=rr()*255;img.data[k]=img.data[k+1]=img.data[k+2]=v;img.data[k+3]=255}
n.putImageData(img,0,0);let pat=g.createPattern(noise,'repeat')
g.globalCompositeOperation='soft-light';for(let scale of [.6,1.6,4.5,12,26]){
g.save();g.globalAlpha=scale>10?.17:.2;g.scale(scale,scale);g.fillStyle=pat;g.fillRect(0,0,2560/scale,2560/scale);g.restore()}
g.globalCompositeOperation='source-over'
for(let k=0;k<14500;k++){
let x=rr()*2310+125,y=rr()*2310+125,r=rr()*3+.5
g.beginPath();g.fillStyle='#060d1f50';g.ellipse(x,y,r*1.45,r,0,0,7);g.fill()
g.beginPath();g.fillStyle=theme[2]+'77';g.ellipse(x-.35,y-r*.55,r,r*.57,0,0,7);g.fill()
}
for(let k=0;k<235;k++){
let x=rr()*2190+185,y=rr()*2190+185
if(Math.abs(x-1280-237*sin((y/2.5+512)/130))<115||Math.abs(y-1280-160*cos((x/2.5+512)/110))<115)continue
for(let j=0;j<40;j++){let a=rr()*6.28,r=rr()*30,h=rr()*15+5,u=x+cos(a)*r,v=y+sin(a)*r
g.fillStyle=j>35?theme[3]+'92':j%2?theme[0]+'c0':theme[2]+'85';g.beginPath();g.moveTo(u-2,v);g.quadraticCurveTo(u,v-h*.8,u+cos(a)*h,v-h);g.lineTo(u+2,v);g.fill()}}
for(let o of land.children){let x=1280+o.position.x*51.2,y=1280+o.position.z*51.2
g.save();g.translate(x+12,y+10);g.rotate(.6);g.scale(1.36,.71);let gr=g.createRadialGradient(0,0,1,0,0,75);gr.addColorStop(0,'#010916ae');gr.addColorStop(1,'#01091600');g.fillStyle=gr;g.fillRect(-80,-80,160,160);g.restore()}
return layer}
let screens=[],zoom=1,yaw=0,pitch=.52,radius=14
function cameraPose(){
radius=zoom*(innerWidth<innerHeight?16.8:13.6)
let h=radius*cos(pitch)
C.position.copy(P).add(new V(h*sin(yaw),radius*sin(pitch)+.83,h*cos(yaw)))
C.lookAt(P.x,.83,P.z);C.updateMatrixWorld()
if(!R.isWebGLRenderer)for(let b of screens){ // ekran kartı varsa bunu perde.js saydamlıkla yapar
let ball=b.mesh.boundingSphere;if(ball&&!dg&&ball.center.distanceTo(P)-ball.radius>radius+3)continue // uzaktaki ağaç oyuncuyu örtemez
let dirty=false
for(let [i,a] of b.list){let dx=a.position.x-P.x,dz=a.position.z-P.z,front=dx*sin(yaw)+dz*cos(yaw)
let mask=front>0&&front<radius&&Math.abs(dx*cos(yaw)-dz*sin(yaw))<(a.wide||2.35)&&front*Math.tan(pitch)<a.position.y+a.scale.y*.6
if(!!a.mask!==mask){a.mask=mask;b.mesh.setMatrixAt(i,mask?flatMatrix:a.matrix);dirty=true}}
if(dirty)b.mesh.instanceMatrix.needsUpdate=true}
S.fog.near=radius+3;S.fog.far=radius+23
for(let o of land.children){let v=o.position.clone().sub(P),d=v.x*sin(yaw)+v.z*cos(yaw)
o.visible=R.isWebGLRenderer||!(d>.5&&d<radius&&Math.abs(v.x*cos(yaw)-v.z*sin(yaw))<1.8&&d*Math.tan(pitch)<3.3)}
}
function resize(){C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()

R.setPixelRatio(globalThis.phoneRatio?.()||Math.min(2.5,Math.max(1.25,devicePixelRatio),Math.sqrt(3550000/(innerWidth*innerHeight))));R.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
S.background=new T.Color(0x213945);S.fog=new T.Fog(0x213945,34,47)
S.add(new T.HemisphereLight(0xd6edff,0x898078,1.6))
let sun=new T.DirectionalLight(0xffdfac,2.3);sun.position.set(-6,10,4);S.add(sun)
let soft=bevel(),roundGem=new T.SphereGeometry(.5,R.isWebGLRenderer?20:8,R.isWebGLRenderer?14:6),box=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(.5),cone=new T.ConeGeometry(.5,1,8),mats={},batches={}
function group(parent=S,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function part(p,c,x,y,z,w,h,d,g=box){let m=mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:false,roughness:.62,metalness:c===0xe1a545||c===0x869cb1?.38:.06}),o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);if(p)p.add(o);else(batches[c+g.uuid]??=[]).push(o);return o}
function glow(p,c,x,y,z,w,h,d,g){let o=part(p,c,x,y,z,w,h,d,g);o.material=new T.MeshBasicMaterial({color:c});return o}
const ringShape={},shadeShape=new T.CircleGeometry(.65,20),warnShape=new T.CircleGeometry(1,40)
function ring(p,c,r){let o=glow(p,c,0,.045,0,1,1,1,ringShape[r]??=new T.RingGeometry(r-.055,r,36));o.rotation.x=-pi/2;return o}
let hero=group(),body=group(hero),steel=0x869cb1,gold=0xe1a545,ink=0x202338,red=0xb11d28
// şekiller paylaşılır: her düşmanla yeni geometri birikmesin
function shadow(p){let o=glow(p,0x050911,0,.04,0,1,.82,1,shadeShape);o.rotation.x=-pi/2;o.material.transparent=true;o.material.opacity=.48}
shadow(hero);ring(hero,0xedd192,.85)
part(body,ink,0,.91,0,.7,.92,.48);let chest=part(body,steel,0,1.13,0,.9,.78,.62,roundGem);let cape=part(body,red,0,.97,-.37,.84,1.28,.12);cape.rotation.x=.32
let feet=[]
for(let s of [-1,1]){feet.push(part(body,ink,s*.21,.32,0,.31,.61,.39));part(body,gold,s*.46,1.32,0,.49,.4,.6,rock);part(body,steel,s*.5,1,.13,.26,.56,.3)}
part(body,gold,0,.78,0,.78,.12,.54);let helm=part(body,steel,0,1.69,0,.676,.76,.68,roundGem);part(body,ink,0,1.72,.3,.55,.12,.04);part(body,gold,0,1.66,.33,.08,.49,.07);part(body,red,0,2,0,.14,.34,.69,rock)
for(let s of [-1,1]){
part(body,gold,s*.258,1.61,.17,.07,.32,.25).rotation.z=.14*s
part(body,steel,s*.21,.36,.17,.29,.32,.18,rock)
part(body,0x53311c,s*.21,.14,.08,.33,.21,.53)
part(body,gold,s*.49,.88,.16,.32,.095,.33)}
part(body,0xffca5a,0,1.18,.32,.19,.22,.1,rock)
part(body,0x971a26,0,1.43,0,.75,.155,.69,rock)
part(body,0xb42221,0,1.95,-.34,.145,.29,.58,rock).rotation.x=-.55
let sword=group(body,-.57,1,.3);sword.rotation.x=1.12;part(sword,gold,0,.15,0,.66,.12,.13);let blade=glow(sword,0xe8fbff,0,.91,0,.17,1.4,.1)
let shield=part(body,0x32425a,.62,1,.36,.83,1,.18,rock);part(body,gold,.62,1,.46,.12,.75,.07);part(body,gold,.62,1.08,.46,.55,.09,.07)
part(body,0x56c1dd,.62,1.08,.51,.19,.21,.1,rock)
part(sword,0xb68939,0,-.05,0,.08,.48,.08)
part(sword,gold,0,-.31,0,.16,.18,.16,rock)
function wolf(c){
let p=group();shadow(p);p.legs=[]
part(p,c,0,.72,0,.72,.82,1.68,roundGem)
part(p,c,0,.91,.45,.84,.96,.83,roundGem)
part(p,c,0,1.14,.71,.74,.69,.8,roundGem)
part(p,0xd4b99a,0,1.04,1,.48,.32,.62,roundGem)
part(p,ink,0,1.1,1.26,.32,.19,.2,soft)
for(let j=0;j<3;j++)part(p,j==2?0xc3b598:c,0,.75-j*.093,-.75-j*.24,.32-j*.044,.36,.67,roundGem).rotation.x=-.44
for(let s of [-1,1]){
part(p,c,s*.211,1.47,.635,.29,.51,.315,cone).rotation.z=-.17*s
part(p,0x493136,s*.211,1.461,.715,.17,.3,.133,cone).rotation.z=-.17*s
glow(p,0xffc75a,s*.21,1.202,.998,.104,.064,.071,roundGem)
part(p,0xf6e5b8,s*.17,.94,1.123,.072,.18,.076,cone).rotation.x=pi
for(let j=0;j<3;j++)part(p,c,s*(.32+j*.019),1.03-j*.112,.48-j*.18,.241,.19,.62,rock).rotation.x=-.54
for(let z of [-.48,.46]){
let leg=group(p,s*.22,.67,z);p.legs.push(leg)
part(leg,c,0,-.14,0,.297,.53,.39,roundGem)
part(leg,0x40373a,0,-.43,0,.166,.41,.186,soft)
part(leg,0x302734,0,-.58,.085,.226,.17,.352,roundGem)}}
return p}

let pet=wolf(0xf5bd63);pet.scale.setScalar(.65);pet.position.set(1.2,0,1)
function toast(s){msg.textContent=s;clearTimeout(timer);timer=setTimeout(()=>msg.textContent='',1800)}
function float(p,s,c='#fff',kind){popNumber(p,s,c,kind)}
function walk(o,q,l){if(l>0)q=bend(o.position,q);let v=q.clone().sub(o.position);v.y=0;if(v.length()<.02)return;o.rotation.y=Math.atan2(v.x,v.z);o.position.addScaledVector(v.normalize(),Math.min(l,o.position.distanceTo(q)))}
// denge: ilk karakter 1'den 60'a AFK ile en çok 3 saatte çıkar, 30 dakikada ~10 seviye (oyunun kendi kodu hızlandırılıp ölçüldü)
// haritanın ilk seviyesinde, o seviyenin eşyasıyla AFK ölünmeyecek ama can düşecek şekilde ölçüldü
// HPZ: düz vuruş döngüsü 3,7 sn iken yaratık canı. Vuruş yavaşladıkça tek vuruş aynı oranda güçlenir (saniyelik hasar sabit); can da onunla ölçeklenir ki vuruş sayısı değişmesin
const beat=()=>HIT.gap.reduce((a,b)=>a+b)/3.7,foeLife=z=>Math.round(HPZ[z]*beat())
const HPZ=[350,1100,2250,4000,9200,14800],XPZ=[12,24,38,46,54,63],xpZone=z=>XPZ[z]??12+z*7 // av başına tecrübe
// seviye başına XP ağırlığı: ilk 9 seviye hızlı (zindana ~10 dk), 27'ye kadar yavaşlar, sonra sabit (AFK'da ölçülen süre ~2,5 dk, menü ve ölümle ~3 dk)
const PACE=lv=>lv<10?.09+.059*lv:Math.min(2.5,1.35+.07*(lv-10))
const NEED=lv=>Math.round(PACE(lv)*(lv<10?KPM*1.95:KPM*1.15)*(12+7*Math.floor((lv-1)/10)))
const KPM=140,PRIZE=11 // KPM: PACE'i tecrübeye çeviren av hızı; kaç lider zaferinde bir epik ödül
const WT=[1,2,1.4,.28,.45,1.3,.8,.8,.8,.3,.3];
// Yuvalar: 0-10 eşya türüyle aynı, 11 ikinci yüzük, 12 ikinci küpe
const GEARN=13,GEARS=[...Array(GEARN).keys()],typeOf=j=>j==11?4:j==12?10:j
const freshGear=()=>GEARS.map(j=>({s:typeOf(j),v:j?0:6,r:0,tier:1,lv:1,c:'kilic'}))
const fillGear=l=>{for(let j of GEARS)l[j]??={s:typeOf(j),v:0,r:0,tier:1};return l}
// eşyanın gideceği yuva: çift yuvalarda zayıf olan
function slotFor(a,l=D.gear){return GEARS.filter(j=>typeOf(j)==a.s).sort((x,y)=>worth(l[x])-worth(l[y]))[0]}
const worn=a=>D.gear[slotFor(a)]
const $=id=>document.getElementById(id),P=hero.position,area=['Kurt Geçidi','Yitik Karakol','Köz Madeni','Ayaz Sırtı','Kül Kalesi'],bosses=['Kızıl Alfa','Sürgün Yüzbaşı','Köz Devriyesi','Buzdiş','Küllerin Beyi'],slots=['1. El','Göğüslük','Kask','2. El','Yüzük','Pantolon','Eldiven','Bot','Kemer','Kolye','Küpe'],stats=['Hasar','Can','Can','Blok','Hasar','Can','Can','Can','Can','Hasar','Pet'],rarity=['Common','Rare','Epic','Set'],colors=['#f2f2f2','#5aa8ff','#b65cff','#ffd54a'],costs=[90,300,900,2400,6000]
let D={role:0,hunt:true,flasks:10,ps:[0,0,0,0],build:[0,0,0],petType:0,pack:[1,0,0],mode:0,plan:0,won:[0,0,0,0,0],kills:0,lv:1,k:0,g:0,h:100,up:0,xp:0,z:0,open:0,count:0,boss:false,skill:[0,0,0],pet:1,gear:[4,0,0,0,0,0,0,0].map((v,s)=>({s,v,r:0})),stash:[],workers:0,bank:0,job:0,until:0,rank:[0,0,0],ore:0,earned:0,stamp:Date.now(),record:0},storage=true
try{if(localStorage.kul2)Object.assign(D,JSON.parse(localStorage.kul2))
else if(localStorage.kul1){let a=JSON.parse(localStorage.kul1);for(let k of ['lv','k','g','up'])D[k]=a[k];D.gear[0].v=a.atk;D.stash=a.items.map(v=>({s:0,v,r:v>10?2:1}));D.h=90+D.lv*10}}catch{storage=false}
fillGear(D.gear);D.role=0
D.quest??={ore:0,wolves:0,chief:0,dust:0,done:[]}
let Q=D.quest,chosenSlot=-1
const contracts=[['ore',8,'8 demir cevheri topla','Ocağın Kalbi',1],['wolves',6,'6 Bozkurt kes · 1. kamp','Kurt Dişi',0],['dust',5,'5 yıldız tozu çıkar','Ay Mührü',4],['chief',2,'2 bölüm lideri yen','Sancaktar',2]]
const iconOf=a=>a.w?'<x-i class="eq w '+a.w+'"></x-i>':a.set||a.r<3?'<x-i class="eq '+(a.set||'r'+a.r)+'" style="--n:'+a.s+'"></x-i>':symbols[a.s] // her takımın ve sıradan eşyanın kendi logosu var (tex/ekipman-t0 t1 t2, r0 common, r1 rare, r2 epic)
const symbols=[
'<path d="M20.500 2L21.800 3.500L11 16L8 13Z"/><path d="M5.500 12.500L11.500 18.500L10 20L4 14ZM6 16.500L7.700 18.200L4 22L2 20Z" opacity=".7"/>',
'<path d="M7 3L10 5Q12 6.500 14 5L17 3L22 6L20 11L18 10.500V16L12 21.500L6 16V10.500L4 11L2 6Z"/><path d="M12 8V19M8 12H16" stroke="#0009" stroke-width="1.300"/>',
'<path d="M4 21V11Q4 3 12 3Q20 3 20 11V21L15 22V14H9V22Z"/><path d="M11 1H13V11H11Z" opacity=".6"/>',
'<path d="M12 1.500L21 5V12Q20 19 12 22.500Q4 19 3 12V5Z"/><path d="M12 4.500V19.500M6 10H18" stroke="#0009" stroke-width="1.600"/>',
'<path fill-rule="evenodd" d="M12 8A7 7 0 1 1 11.900 8ZM12 10.500A4.500 4.500 0 1 0 12.100 10.500Z"/><path d="M12 1L16 4.500L12 9L8 4.500Z" opacity=".75"/>',
'<path d="M5 2H19L20.500 22H14L12 10L10 22H3.500Z"/><path d="M5 5H19" stroke="#0009" stroke-width="1.300"/>',
'<path d="M7 22V15L3 10L5 8.500L8 11V4Q9.200 2.500 10.300 4V3Q11.700 1 13 3V4Q14.500 2.500 15.700 4.500V6Q17.500 5 18.500 7V15L17 22Z"/><path d="M7 18.500H17.500" stroke="#0009" stroke-width="1.300"/>',
'<path d="M7 2H15V13L21 17V21H7Z"/><path d="M7 6H15M7 18.500H21" stroke="#0009" stroke-width="1.300"/>',
'<path d="M1 9H23V16H1Z"/><path d="M8.500 7H15.500V18H8.500Z"/><path d="M10.500 9.500H13.500V15.500H10.500Z" fill="#000a"/>',
'<path d="M4 2Q4 14 12 15Q20 14 20 2" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M12 12L16 17L12 23L8 17Z"/>',
'<path d="M12 8V5A2.500 2.500 0 1 0 9.500 5" fill="none" stroke="currentColor" stroke-width="1.700"/><path d="M12 8L17 15Q17 22 12 22Q7 22 7 15Z"/>'
].map(p=>'<svg class="gi" viewBox="0 0 24 24">'+p+'</svg>'),gems=['','ruby','sapphire','emerald','diamond']
const goods={
flask:['İksir','✚','#ff787c','Canın %30’unu yeniler. Savaş çubuğundan da kullanabilirsin.'],
food:['Et','🍖','#ffd894','Canın %25’ini yeniler.'],
fang:['Kırık tılsım','◢','#ffd17b','Görev eşyası · Toplama görevi dolunca XP kazandırır.'],
ruby:['Yakut','♦','#ff5f76','+5 hasar'],sapphire:['Safir','♦','#56beff','+18 can'],emerald:['Zümrüt','♦','#68efb6','+%3 büyü gücü'],diamond:['Elmas','♦','#d6faff','+2 blok']}
let selected=-1,bagNotice=''
D.pending??={};D.incoming??={}
D.fang??=(D.stash.find(a=>a.kind==='fang')?.qty||0)+(D.pending.fang||0);D.stash=D.stash.filter(a=>a.kind!=='fang');delete D.pending.fang
if(!D.qp){D.qp=[0,0,0,0,0,0];D.qp[0]=Math.min(5,D.fang)}D.tasks??={};D.av??={};D.pick??=[true,true,true];D.bar??=[1,2,4,5,6];fixStats();D.sk??={...SK0};syncPets();D.dg??={day:'',n:0,run:null,done:0};D.em??=0;D.ess??=0;D.t0??=0;D.t1??=0;D.em1??=0;D.em2??=0;D.t2??=0;D.t2j??=0;D.t2w??=0;D.spirits??=[];D.spirits.forEach(x=>fillGear(x.gear));D.slots??=1;D.births??=0;D.found??={};fixTalents()
D.mode=0
if(D.z<6&&D.z*10>D.lv)D.z=Math.floor(D.lv/10) // seviyesi yetmeyen haritada kalmış kayıt kendi haritasında açılır
D.dolap??={}
for(let a of [...owned(),...Object.values(D.incoming)])if(!a.kind)a.tier=Math.min(6,a.tier||1)
function stack(k){return D.stash.find(a=>a.kind===k)}
function amount(k){return stack(k)?.qty||0}
function deposit(k,n=1){
if(!n)return
let a=stack(k)
if(a)a.qty+=n
else if(D.stash.length<32)D.stash.push({kind:k,qty:n})
else D.pending[k]=(D.pending[k]||0)+n
}
function refill(){
for(let k of Object.keys(D.pending))if(D.stash.length<32||stack(k)){let n=D.pending[k];delete D.pending[k];deposit(k,n)}
for(let k of Object.keys(D.incoming))if(D.stash.length<32){D.stash.push(D.incoming[k]);delete D.incoming[k]}
}
function take(k,n=1){let a=stack(k);if(!a||a.qty<n)return false
a.qty-=n;if(!a.qty){let sel=D.stash[selected];D.stash.splice(D.stash.indexOf(a),1);selected=D.stash.indexOf(sel);if(!panel.hidden&&tab===0)menu(0)}return true}
if(!D.pack9){
deposit('flask',D.flasks);D.flasks=0
if(D.mine?.raw){D.g+=D.mine.raw*52;D.exchange=D.mine.raw*52;D.mine.raw=0}
D.pack9=true
}
function readyTask(){return contracts.some(([k,n],i)=>Q[k]>=n&&!Q.done[i])}
function journal(){return tasksPage()}
function claim(i){let [k,n,label,title,s]=contracts[i];if(Q.done[i]||Q[k]<n||D.stash.length>=32)return
Q.done[i]=true;D.stash.push({s,v:Math.max(worn({s}).v+1,Math.ceil((D.lv+3)*WT[s])),r:3,title});save();selected=D.stash.length-1;menu(0)}
function protectedItem(a){return a.kind||a.title||a.gem||a.ench||a.lock}
function bonus(type){return D.gear.reduce((sum,a)=>sum+(a.gem==type?1:0),0)}
function bonusAtk(){return D.gear.reduce((sum,a)=>sum+(a.ench||0),0)*2+bonus(1)*5}
function blockValue(){return Math.round(gearSum('block'))+2*bonus(4)}
function gearText(a){return (a.gem?' · '+goods[gems[a.gem]][0]+' '+goods[gems[a.gem]][3]:'')+(a.ench?' · Efsun +'+a.ench*2+' hasar':'')}
function finishGear(prev){undoSale=null;refill();D.h=Math.min(D.h,max());gearReport(prev);styleHero();save();menu(0)}
function unwear(j){let a=D.gear[j];if(!a.v||D.stash.length>=32)return
let prev=score();D.stash.push(a);D.gear[j]={s:typeOf(j),v:0,r:0};bagNotice='Çantaya alındı · '+slots[typeOf(j)];selected=-1;finishGear(prev)}
// seçili yuva eşyaya uyuyorsa oraya, yoksa zayıf yuvaya
function wearSlot(a){return chosenSlot>=0&&typeOf(chosenSlot)==a.s?chosenSlot:slotFor(a)}
function wear(j,quick=false){let a=D.stash[j];if(!a||a.kind)return
if(!canWear(a)){bagNotice='Bu eşya '+ilv(a)+'. seviye ister';menu(0);return}
if(!fits(a)){if(a.s){bagNotice=notFit(a);menu(0);return}
let was=score();swapCls(a);chosenSlot=-1;bagNotice=clsIn(a).n+' takımına geçtin, eskisi gardıropta';selected=-1;finishGear(was);return}
let prev=score(),k=wearSlot(a),old=D.gear[k];chosenSlot=quick?-1:k;D.gear[k]=a
if(old.v)D.stash[j]=old;else D.stash.splice(j,1)
let off=a.s?'':matchOff();bagNotice=kindName(a)+(off?' ve '+off:'')+' kuşanıldı';selected=-1;finishGear(prev)}
function socket(j,id){
let a=D.gear[j],k=gems[id]
if(D.lv<50||!a.v||a.gem===id||(!id&&!a.gem)||id&&!amount(k))return
let prev=score()
if(id&&a.gem&&D.stash.length>=32&&amount(k)>1&&!stack(gems[a.gem]))return
if(!id&&D.stash.length>=32&&!stack(gems[a.gem]))return
if(id)take(k)
if(a.gem)deposit(gems[a.gem])
a.gem=id;bagNotice=id?'Taş takıldı':'Taş çantaya döndü';finishGear(prev)}
function collect(a){
if(D.stash.length<32){D.stash.push(a);return true}
let best=Math.max(0,...[worn(a),...D.stash,...closets()].filter(o=>o.s===a.s&&!o.kind&&sameKind(a,o)).map(worth)) // başka silahın eşyası üstündekiyle değil kendi türüyle ölçülür
let prev=D.incoming[a.s]
if(worth(a)>best&&(!prev||worth(a)>worth(prev))){
D.incoming[a.s]=a
if(prev){cashIn(prev);D.autoSales=(D.autoSales||0)+1}
return true}
cashIn(a);D.autoSales=(D.autoSales||0)+1;return false}
// çanta doluyken fazla eşya: Tier 2 kendi amblemine, diğerleri altına döner
function cashIn(a){if(a.set=='T2')D.em2+=t2Back(a.s);else give(price(a))}
function weaker(a){return !protectedItem(a)&&(sameKind(a,worn(a))&&worth(a)<=worth(worn(a))||D.stash.concat(closets()).filter(b=>!b.kind&&b.s===a.s&&sameKind(a,b)&&worth(b)>worth(a)).length>=GEARS.filter(j=>typeOf(j)==a.s).length)}
function sellAll(){sellBatch(D.stash.filter(weaker))}
function sell(j){let a=D.stash[j];if(a&&!protectedItem(a))sellBatch([a])}
function sellBatch(items){
if(!items.length)return
let gain=items.reduce((n,a)=>n+price(a),0)
undoSale={items,gain}
D.g+=gain;D.stash=D.stash.filter(a=>!items.includes(a));refill();bagNotice=items.length+' eşya satıldı · +'+gain+' ◆';selected=-1;save();menu(0)}
function restoreSale(){if(!undoSale)return
if(D.stash.length+undoSale.items.length>32){bagNotice='Geri almak için çantada yer yok';menu(0);return}
D[undoSale.cur||'g']-=undoSale.gain;D.stash.push(...undoSale.items);undoSale=null;selected=-1;bagNotice='Satış geri alındı';save();menu(tab==7?7:0)}
function lockItem(j){let a=D.stash[j];if(!a||a.kind)return;undoSale=null;a.lock=!a.lock;save();menu(0)}
function consume(k){
if(D.h>=max()||!['food','flask','flask2'].includes(k)||k!='food'&&cd[3]>0||!take(k))return
if(k!='food')cd[3]=POTCD
let old=D.h;D.h=Math.min(max(),D.h+Math.ceil(max()*(k=='food'?.25:potHeal(k))));bagNotice='+'+Math.ceil(D.h-old)+' can';undoSale=null;refill();selected=-1;save();menu(0)}
// page 1: üstteki yuva seçildi, page 0: çanta kutusu seçildi
function bagView(page,j=-1){bagNotice='';selected=page?-1:j;if(page)chosenSlot=chosenSlot===j?-1:j;menu(0)}
function openBag(){chosenSlot=-1;bagView(0)}
function packTile(a,j){
if(!a)return '<span class="cell empty"></span>'
let meta=goods[a.kind],label=meta?meta[0]:a.title||kindName(a),icon=meta?meta[1]:iconOf(a),c=meta?meta[2]:inkOf(a)
return '<button class="cell '+(selected===j?'lit ':'')+(chosenSlot>=0?!meta&&a.s===typeOf(chosenSlot)&&fits(a)?'fits':'dim':!meta&&!fits(a)?'other':'')+'" style="--t:'+c+'" aria-label="'+label+'"'+(meta?'':' data-tip="s:'+j+'"')+' data-i="'+j+'" onclick="bagView(0,'+j+')"><i>'+icon+'</i><small>'+label+'</small><b>'+(meta?'×'+a.qty:'+'+mainVal(a))+'</b>'+(meta?'':clsMark(a))+(a.lock||a.title?'<u>⚑</u>':!meta&&canWear(a)&&fits(a)&&worth(a)>worth(worn(a))?'<u>↑</u>':'')+'</button>'}
function details(j){
let a=D.stash[j]
if(!a)return chosenSlot>=0?slotDetails(chosenSlot):'<small>Bir yuva ya da eşya seç. Yeşil ok, üstündekinden güçlü demektir.<br>'+bagHint()+'</small>'
if(a.kind){let k=a.kind,m=goods[k],gem=gems.includes(k)
let own=globalThis.goodsNote?.(a);if(own)return own
return row(m[0]+' ×'+a.qty,m[3]+(gem?' · 50. seviyeden sonra üstte bir kıyafet yuvası seçip takabilirsin.':''),gem?'':btn(k=='food'?'Ye':cd[3]>0?'Bekle':'İç',"consume('"+k+"')",D.h<max()&&(k=='food'||cd[3]<=0)))+(KINDPRICE[k]?'<div class="packActions">'+btn('Sat · tanesi '+KINDPRICE[k]+' ◆','askSale(D.stash['+j+'])')+'</div>':'')}
return row(nameOf(a),statText(a)+'<br>'+diffText(a,D.gear[wearSlot(a)])+(a.set&&isArmor(a.s)?setBonusText(a.set,clsOf(a)):''),btn(!canWear(a)?'Sv. '+ilv(a):fits(a)?'Kuşan':a.s?CLS[clsOf(a)].n+' takımı':CLS[clsOf(a)].n+' ol','wear('+j+')',canWear(a)&&(fits(a)||!a.s)))+closetRow(j)+
(a.set=='T2'?'<div class="packActions">'+btn(a.lock?'Kilidi aç':'Kilitle','lockItem('+j+')')+btn('Sat · '+t2Back(a.s)+' '+logo('em2'),'sellT2('+j+')',!a.lock&&!a.gem)+'</div>':a.title||a.gem||a.ench?'<div class="packActions">'+btn(a.lock?'Kilidi aç':'Kilitle','lockItem('+j+')')+btn('Sat · '+price(a)+' ◆','askSale(D.stash['+j+'])',!a.lock)+'</div><small>Toplu satışta satılmaz.</small>':'<div class="packActions">'+btn(a.lock?'Kilidi aç':'Kilitle','lockItem('+j+')')+btn('Sat · '+price(a)+' ◆','sell('+j+')',!a.lock)+'</div>')}
function slotDetails(j){
let a=D.gear[j],full=D.stash.length>=32,own=D.stash.filter(b=>!b.kind&&b.s===typeOf(j)&&fits(b)).length
if(!a.v)return row(slots[typeOf(j)],'Yuva boş · '+(own?'aşağıda parlayan '+own+' eşya buraya uyar':'çantanda uygun eşya yok'))
return row(nameOf(a),statText(a)+(a.set&&isArmor(a.s)?setBonusText(a.set,clsOf(a)):''),btn(full?'Çanta dolu':'Çıkar','unwear('+j+')',!full))
+(a.gem?row('◇ '+goods[gems[a.gem]][0],goods[gems[a.gem]][3],btn('Taşı çıkar','socket('+j+',0)',!full||amount(gems[a.gem]))):D.lv<50?'':gems.map((k,i)=>i&&amount(k)?row(goods[k][0]+' ×'+amount(k),goods[k][3],btn('Tak','socket('+j+','+i+')')):'').join(''))}
// insan vücudu düzeni, soldan sağa ve yukarıdan aşağı; null boşluk, 'set' set sayacı
const DOLL=[10,2,12,null,9,null,6,1,'set',4,8,11,0,5,3,null,7,null]
function dollSlot(j){
if(j===null)return '<span></span>'
if(j==='set'){let k=setCount(D.gear,'T2')?2:setCount(D.gear,'T1')?1:0;return '<span class="setTag '+(k?'t'+k:'')+'">Tier '+k+'<b>'+setCount(D.gear,'T'+k)+'/5</b></span>'}
let o=D.gear[j],k=typeOf(j)
return '<button class="gearSlot '+(o.v?'':'none ')+(chosenSlot===j?'lit':'')+'" style="--t:'+(o.v?inkOf(o):'#5d7280')+'" data-tip="g:'+j+'" aria-label="'+slots[k]+'" onclick="bagView(1,'+j+')">'+(o.v?iconOf(o):symbols[k])+'<small>'+slots[k]+'</small>'+(o.gem?'<u style="color:'+goods[gems[o.gem]][2]+'">♦</u>':'')+'</button>'}
function charSheet(){return '<div class="charSheet"><div class="who"><canvas id="look" width="448" height="448"></canvas><h2>'+scoreText()+'</h2><small>'+arm().hero+' · Sv. '+D.lv+'</small><div class="whoStats"><span>⚔ '+power()+'</span><span>♥ '+max()+'</span><span>⬟ '+blockValue()+'</span><span>✧ %'+Math.round(crit()*100)+'</span><span>🐾 '+petDamage()+'</span></div></div><div class="doll">'+DOLL.map(dollSlot).join('')+'</div></div>'}
function inventory(){
let n=D.stash.length,weak=D.stash.filter(weaker).length
let notice='<div class="packNote">'+bagNotice+'</div>' // boşken de yer tutar, çanta kaymaz
let waiting=Object.keys(D.pending).map(k=>goods[k][0]+' ×'+D.pending[k]).concat(Object.values(D.incoming).map(a=>kindName(a)+' +'+a.v)).join(', ')
return charSheet()+closetBar()+jobBar()+wearBar()+notice+'<h2 class="split">Çanta <span class="bagSide"><b>'+n+'/32</b><button id="sellMark" onclick="sellMark()">'+logo('g')+' Sat</button></span></h2><div class="bagGrid">'+Array.from({length:Math.max(32,Math.ceil(n/8)*8)},(_,i)=>packTile(D.stash[i],i)).join('')+'</div><div class="inspect">'+details(selected)+'</div><div class="packActions">'+(undoSale?btn('Geri al','restoreSale()'):btn('Zayıfları sat · '+weak,'sellAll()',weak>0))+btn('Sırala','sortLoot()')+'</div>'+pickBar()+purse()+'<small>Çanta dolunca her tür için en güçlü yeni yükseltme bekler. Diğer yeni ekipmanlar satılır.'+(waiting?'<br>Bekleyen · '+waiting:'')+(D.autoSales?'<br>Otomatik satılan · '+D.autoSales:'')+'</small>'}
function sortLoot(){D.stash.sort((a,b)=>(a.kind?-1:a.s)-(b.kind?-1:b.s)||(a.kind?a.kind.localeCompare(b.kind):(b.v||0)-(a.v||0)));bagView(0);save()}

const campNames=['Bozkurt','Yol kesen','Buzkurdu','Kara muhafız']
// her kampın sonundaki toplam av; sonuncusu boss. Zindanda 4, bölgelerde 8 kamp var (path.js), kamp türleri sırayla döner
const DGENDS=[3,5,8,10,11],campEnds=()=>dg?DGENDS:LANDENDS
function stage(){let e=campEnds(),i=e.findIndex(n=>D.count<n);return D.boss||i<0?e.length-1:i}
let trail=[],obstacles=[]
function chart(){
if(!dg)return layRoute()
let theta=lookZ()*1.13
trail=[new V()]
for(let i=0;i<5;i++){let a=theta+i*1.2566,r=i===4?11.8:8.2+1.5*sin(i*31+lookZ())
trail.push(new V(r*sin(a),0,-r*cos(a)))}
obstacles=[]
for(let i=0;i<5;i++){
let a=theta+.65+i*1.2566,r=i%2?10.7:5.8
obstacles.push({x:r*sin(a),z:-r*cos(a),r:1.22+i%3*.31,id:i})
}}
chart()
function bound(p){
if(!dg)keepNear(p)
else if(p.length()>14.6)p.setLength(14.6)
let m=girth(p);for(let o of solids(p))shove(p,o,o.r+m);return p}
// engeller: yolun kendi kayaları ve büyük haritaya serpilen büyük taşlar (dunya.js rocksAt). girth: gövdenin taşa bıraktığı pay, atta daha geniş
const solids=p=>{let l=dg||!inWorld()?null:globalThis.rocksAt?.(p.x,p.z);return l?.length?obstacles.concat(l):obstacles}
const girth=p=>.3+(p===P?.6*(globalThis.mounted?.()||0):0)
function shove(p,o,r){let x=p.x-o.x,z=p.z-o.z,d=Math.hypot(x,z);if(d<r){p.x=o.x+r*(d?x/d:1);p.z=o.z+r*(d?z/d:0)}}
// yolu kesen en yakın taşın kısa yanından dolaşılır; bitişik taş ya da su varsa öbür yan seçilir
function bend(p,q){
let list=solids(p),m=girth(p),to=q
for(let o of list)if(Math.hypot(q.x-o.x,q.z-o.z)<o.r+m){if(to===q)to=q.clone();shove(to,o,o.r+m+.02)}
q=to;let x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,z)
if(d<.35)return q
x/=d;z/=d;let hit=null,near=d
for(let o of list){let a=o.x-p.x,b=o.z-p.z,u=x*a+z*b;if(u>0&&u<near&&Math.abs(x*b-z*a)<(o.r+m)*.99){hit=o;near=u}}
if(!hit)return q
let best=1e9,way2=q,edge=!dg&&inWorld()&&globalThis.worldInfo?.().edge
for(let side of [-1,1]){let c=new V,off=hit.r+m+.3,n=0;do{c.set(hit.x-z*side*off,0,hit.z+x*side*off);off+=.5}while(++n<14&&list.some(o=>Math.hypot(c.x-o.x,c.z-o.z)<o.r+m+.1))
let cost=Math.hypot(c.x-p.x,c.z-p.z)+Math.hypot(c.x-q.x,c.z-q.z)+(n>13||edge&&edge(c.x,c.z)>.45?60:0);if(cost<best){best=cost;way2=c}}
return way2}
function clearShot(p,q){
let x=q.x-p.x,z=q.z-p.z,d=x*x+z*z
if(d<3)return true
return !obstacles.some(o=>{
if(o.id===1||o.id===4)return false
let u=((o.x-p.x)*x+(o.z-p.z)*z)/d
return u>0&&u<1&&Math.hypot(p.x+x*u-o.x,p.z+z*u-o.z)<o.r*.74})}
function wave(){if(dg?.done)return;if(D.boss){if(!en.some(e=>e.b))spawn(true,true);return}if(!dg)return fillRoad();for(let i=D.count;i<campEnds()[stage()];i++)spawn(false,true)}
function woodland(theme){
let step=0;for(let o of land.children.slice()){
if(o.position.length()<4)remove(o)
else if(!dg){let n=step++;o.position.copy(beside(n%(CAMPS+1),(n%2?1:-1)*(8.6+n%3*.5),.2+.6*((n*7)%10)/10));o.scale.multiplyScalar(.84)}
else {o.position.setLength(15.35);o.scale.multiplyScalar(.84)}}
for(let {x,z,r,id} of obstacles){
let a=group(land,x,0,z)
if(id===1||id===4){
part(a,0x192629,0,.018,0,r*1.97,.11,r*1.97,roundGem)
part(a,lookZ()===2?0xcf4b17:0x2c6471,0,.045,0,r*1.64,.11,r*1.64,roundGem)
for(let k=0;k<12;k++)part(a,0x566568,sin(k*.524)*r*.87,.08,cos(k*.524)*r*.87,.42+rand()*.5,.25+rand()*.39,.64,rock)
}else{
part(a,lookZ()===3?0x99bdcb:0x465749,0,-.15,0,2.36*r,1.65,2.2*r,roundGem)
for(let k=0;k<6;k++)part(a,k%2?0x57605c:0x69716c,sin(k*2.4)*r*.65,.25,cos(k*2.4)*r*.65,1.04,.61+rand()*.84,1.2,rock)
if(id!=2){
part(a,0x513b2e,0,1.35,0,.38,2.1,.38,soft)
for(let j=0;j<5;j++)part(a,lookZ()==3?0x9ab7c3:j%2?0x215441:0x347052,sin(j*2.41)*.55,2.25+j*.19,cos(j*2.41)*.55,1.92,1.39,1.93,rock)
}}
}

}
function routeHUD(){
let g=$('radar').getContext('2d'),wide=inWorld()?2.6:1;g.setTransform(5.95/wide,0,0,5.95/wide,104,104);g.clearRect(-48,-48,96,96)
g.save();g.rotate(yaw);if(!dg)g.translate(-P.x,-P.z)
function dot(p,r,col){g.fillStyle=col;g.beginPath();g.arc(p.x,p.z,r*(1+(wide-1)*.6),0,7);g.fill()}
if(wide>1)worldRadar(g,dot)
if(!dg){g.strokeStyle='#d8bd8a90';g.lineWidth=2.4;g.lineCap='round';g.beginPath();for(let q of way)g.lineTo(q.x,q.z);g.stroke()}
for(let o of obstacles)dot(o,o.r,'#63878560')
for(let o of en)dot(o.position,o.b?1.55:.87,o.b?'#ffba58':'#fe8166')
gateDots(dot);dot(P,1.65,'#071623');dot(P,1.08,'#a7f9ff')
g.restore()
let mob=globalThis.goalAt?goalAt():nearest()?.position,v=mob?lead(P,mob).clone().sub(P):new V(),a=Math.atan2(v.x,-v.z)+yaw
$('trailLabel').innerHTML='↑↗→↘↓↙←↖'[(Math.round(a*4/pi)%8+8)%8]+'<span> '+(D.boss||inWorld()&&quest().boss?'Boss’a git':'Hedefe git')+'</span>'
$('tasks').textContent='Görevler'
}
function followTrail(){if(!panel.hidden||!$('mine').hidden)return;if(!afk)manual();let near=nearest();if(!afk)target=near;if(near){let v=lead(P,near.position).clone().sub(P);yaw=Math.atan2(-v.x,-v.z);cameraPose()}}

let max=()=>Math.round((bonus(2)*18+(D.mine?.core||0)*20+lifeBase(D.lv)+gearSum('hp')+D.build[2]*18)*(1+D.st[1]*.03)),power=()=>Math.round((bonusAtk()+(D.mine?.core||0)*8+baseAtk(D.lv)+gearSum('atk')+D.up*3+D.build[0]*5)*mainAtk()),need=()=>NEED(D.lv),crit=()=>gearSum('crit')*.01,rate=()=>D.workers*(2+D.rank[1]+D.build[1]*2)+D.build[2]*6,price=i=>Math.ceil(i.v*([1,2,5,6,7,8].includes(i.s)?.5:2)+5)*(1+i.r),save=()=>{D.stamp=Date.now();try{localStorage.kul2=JSON.stringify(dgSave())}catch{storage=false}}
let timer,t=0,started=false,afk=false,keys={},joy=[0,0],dest,target,en=[],fx=[],loot=[],cd=[0,0,0,0,0,0,0,0],dash=0,spin=0,hit=0,regen=0,petTime=0,hold=false,shake=0,tab=0,streak=0,combo=0,skillHit=false,dir=new V,runGold=0,runTime=0,angle=0
let ground=part(S,0x314740,0,-.22,0,100,.4,100),groundMat=ground.material=new T.MeshLambertMaterial({color:0x314740}),lamps=[],flames=[],trees=[]
// A mottled floor with wandering tracks and scattered slate
let map=document.createElement('canvas');map.width=map.height=1024;let ctx=map.getContext('2d')
ctx.fillStyle='#77837b';ctx.fillRect(0,0,1024,1024)
for(let i=0;i<53000;i++){let x=rand()*1024,y=rand()*1024,z=y/10-51,road=Math.abs(x-512-23*sin(z*.33))<12+rand()*22||Math.abs(y-515-18*cos(x/45))<8+rand()*10
ctx.fillStyle=road?(i%2?'#d2b38899':'#a19b8077'):['#243d3960','#70898277','#a5b19266'][i%3];ctx.beginPath();ctx.ellipse(x,y,rand()*8+1,rand()*5+1,rand()*3,0,7);ctx.fill()}
groundMat.map=new T.CanvasTexture(map);groundMat.map.colorSpace=T.SRGBColorSpace
for(let i=0;i<1650;i++){let x=rand()*48-24,z=rand()*48-24,r=Math.hypot(x,z),s=.6+rand()
if((r>17&&i%3==0)){part(null,0x45322a,x,1,z,.4,2,.4);for(let j=0;j<3;j++)part(null,[0x102e2e,0x174036,0x235346][j],x,(1.38+j*.81)*s,z,(3-j*.6)*s,2.7*s,(3-j*.6)*s,cone)}
else if(i%8==0)part(null,0x566469,x,-.2,z,s,.68*s,s,rock).rotation.y=i
else if(Math.abs(x-2*sin(z*.35))>2)for(let j=-1;j<=1;j++)part(null,i%7?0x516e4b:0xb3a269,x+j*.1,.09,z,.11,.18+rand()*.32,.09,cone).rotation.z=-j*.42}
for(let side of [-1,1])for(let j=0;j<3;j++){let x=side*(16.45+j*.42),z=-2.4-j*.54
part(null,0x342b22,x,.69,z,.23,1.46,.23)
for(let k=0;k<3;k++)part(null,[0x12322d,0x1b4639,0x29604c][k],x,.96+k*.61,z,1.7-.32*k,1.62,1.7-.32*k,cone)}
for(let j=0;j<12;j++){let a=j*pi/6,x=sin(a)*16,z=cos(a)*16
for(let i=0;i<5;i++)part(null,i%2?0x4b565c:0x687170,x,.3+i*.6,z,i==0||i==4?1.5:1,.59,i==0||i==4?1.5:1).rotation.y=a
part(null,0x902927,x,2.15,z-.58*Math.sign(z),.76,1.55,.12)
}
const flatMatrix=new T.Matrix4().makeScale(0,0,0)
const arena=plant();trees.push(...arena.list.filter(o=>[0x102e2e,0x174036,0x235346].includes(o.material.color.getHex())));screens=arena.masks
for(let x of [-4,4])for(let z of [-4,5]){part(S,0x513b2b,x,.7,z,.18,1.4,.18);part(S,0x252934,x,1.3,z,.4,.35,.4);flames.push(glow(S,0xffb434,x,1.74,z,.43,.84,.43,cone));let l=new T.PointLight(0xff831f,15,6);l.position.set(x,1.8,z);lamps.push(l);S.add(l)}
let sparks=new T.BufferGeometry(),points=new Float32Array(600)
for(let i=0;i<600;i++)points[i]=i%3==1?rand()*6:rand()*36-18
sparks.setAttribute('position',new T.BufferAttribute(points,3));let dust=new T.Points(sparks,new T.PointsMaterial({size:.055,color:0xffdc98,alphaTest:.5,map:(()=>{let c=document.createElement('canvas');c.width=c.height=32;let g=c.getContext('2d');g.fillStyle='#fff';g.arc(16,16,15,0,7);g.fill();return new T.CanvasTexture(c)})()}));dust.frustumCulled=false;S.add(dust)
function biome(){let m=Math.min(4,lookZ());groundMat.color.set([0x9cb2a9,0xc7a085,0x93675c,0xd7edff,0x867987][m]);sun.color.set([0xffe9c2,0xffb382,0xff9364,0xc4eaff,0xeeb1ff][m]);S.fog.color.set([0x253d47,0x69443c,0x532e2d,0x99c5de,0x423351][m]);dust.material.color.set([0xffda81,0xffc166,0xff6326,0xffffff,0xd794ff][m]);trees.forEach(o=>o.material.color.set([0x194132,0x55422d,0x372626,0x87afba,0x322544][m]))}
const levels=['1–10','11–20','21–30','31–40','41–50','51–60'],ratings=[68,215,560,1000,1850,3000],ZONES=6,labels=['Çok kolay','Dengeli','Zor · Fazla iksir','Ölümcül'],tones=['#73ebb0','#ffdf68','#ff9e4d','#ff737e'],zoneInk=['#76d4ad','#f4c36f','#ff8052','#91e2ff','#c89dff']
const classes=['Savaşçı','Mage','Okçu','Rogue'],weapons=['Kılıç','Asa','Yay','Hançer'],icons=['⚔','✧','➶','⚡'],accents=[0xffc366,0x82ddff,0x69f5b4,0xe1a4ff]
const acts=[['Vur','Atıl','Deprem','İksir','Fırtına'],['Küre','Işınlan','Meteor','İksir','Nova'],['Ok','Kaçış','Salvo','İksir','Ok yağmuru'],['Kes','Gölge','Pusu','İksir','İnfaz']]
const newNames=['Lanetli Diyar','Zümrüt Harabeler','Kızıl Kanyon','Yıldırım Tapınağı','Tutulma Tahtı'],newBoss=['Lanet Pençesi','Sarmaşık Muhafızı','Kum Celladı','Fırtına Yelesi','Son Hükümdar']
const zones=[['#241033','#5b2f7d','#a98fb8','#cf8bff'],['#14362d','#347655','#a4b585','#b0ff84'],['#5c2626','#b95836','#efb570','#ff9c51'],['#222e59','#516d9c','#a7b7dd','#89ccff'],['#20142f','#53315f','#b1769f','#ff7be9']]
function expand(){
while(area.length<ZONES){
let j=area.length,m=(j-5)%5,k=Math.floor((j-5)/5),post=k?' · '+(k+1):''
area.push(newNames[m]+post);bosses.push(newBoss[m]+post);zoneInk.push(zones[m][3])
}
while(D.won.length<area.length)D.won.push(0)
}
if(D.won[4])D.open=5
D.open=Math.min(ZONES-1,D.open);D.z=Math.min(ZONES-1,D.z);D.lv=Math.min(60,D.lv)
expand()
area[9]=DG.name;bosses[9]=DG.boss;zoneInk[9]='#ff7be9';ratings[9]=1
let combatTime=-100,shots=[],aimRing=ring(S,0x8cf9dc,.44),costume=group(body),swing=0,storm=0
aimRing.visible=false
const range=()=>arm().range(),roleColor=()=>accents[D.role]
function combatGear(){
for(let child of costume.children.slice())remove(child)
sword.visible=D.role==0;shield.visible=D.role==0
for(let o of body.children)if(o.isMesh&&Math.abs(o.position.x-.62)<.01&&o.position.z>.4)o.visible=!D.role
for(let o of ornaments.children)if(o.position.x>0&&o.position.z>.42)o.visible=!D.role
let c=roleColor(),metal=D.up>4?0xffc36a:c
if(D.role){
cape.material.color.set([0,0x252069,0x126343,0x471843][D.role])
part(costume,[0,0x39327b,0x186445,0x352041][D.role],0,1.84,-.08,.86,.91,.87,rock)
glow(costume,c,0,1.73,.35,.38,.04,.04)
}
if(D.role==1){
part(costume,0x342d84,0,2.29,-.03,1.05,1.07,1.05,cone)
part(costume,gold,0,2.02,0,1.28,.12,1.28,rock)
part(costume,0x4a3478,0,.61,0,1.12,1.2,.85,cone)
part(costume,0x966238,-.68,1.07,.27,.09,2.18,.09)
glow(costume,metal,-.68,2.35,.27,.38,.66,.38,rock)
for(let s of [-1,1])part(costume,gold,-.68+s*.2,2.18,.27,.095,.6,.095,cone).rotation.z=-s*.3
}
if(D.role==2){
for(let k=-4;k<=4;k++){let a=k*.31;part(costume,0xb77636,-.52,1.16+sin(a)*1.24,.3+cos(a)*.72,.12,.44,.14).rotation.x=-a*.76}
glow(costume,metal,-.52,1.16,.45,.026,2.37,.026)
part(costume,0x6c3420,.38,1.43,-.38,.42,1.12,.45).rotation.z=-.41
for(let k=0;k<3;k++)part(costume,c,.48+k*.11,2.06,-.41,.07,.47,.08).rotation.z=-.4
}
if(D.role==3){for(let s of [-1,1]){part(costume,ink,s*.64,1.36,0,.5,.32,.57,rock)
glow(costume,metal,s*.68,1.03,.79,.19,1.36,.17,cone).rotation.x=1.35;part(costume,gold,s*.68,.9,.34,.51,.08,.14)}
part(costume,ink,0,1.58,.31,.51,.23,.16)}
dress();$('classBtn').innerHTML=icons[D.role]+' '+arm().hero
$('packBtn').textContent=D.hunt?'🐾 Avda':'🐾 Pasif';$('packBtn').classList.toggle('on',D.hunt)
}
function pickRole(j){blow=null;for(let b of shots)remove(b.o);shots=[];D.role=j;dest=target=null;spin=dash=hit=0;styleHero();save();menu(1)}
function roleMenu(){return '';return '<div class="roles">'+classes.map((x,i)=>'<button class="'+(D.role==i?'on':'')+'" onclick="pickRole('+i+')">'+icons[i]+'<small>'+x+'</small></button>').join('')+'</div><p>'+['Yakın dövüş ve alan hasarı','Uzaktan patlayan büyü ve meteor','Uzun menzil ve çoklu ok','Hızlı çift hançer ve gölge saldırısı'][D.role]+' · '+acts[D.role][4]+' (X)</p>'}
function fire(e,n,c,rad=0){
let o=glow(S,c,P.x,1.26,P.z,.17,.17,D.role==2?1.15:.48,D.role==2?box:rock)
shots.push({o,e,n,c,rad})
}
function missiles(d){
for(let b of shots.slice()){
let aim=b.e.position.clone();aim.y=.8
let o=b.o,v=aim.clone().sub(o.position);o.lookAt(aim)
if(v.length()<d*19+.22){
if(en.includes(b.e))hurt(b.e,b.n)
if(b.rad){burst(aim,b.c,b.rad);for(let e of en.slice())if(e!=b.e&&e.position.distanceTo(b.e.position)<b.rad)hurt(e,b.n*.64)}
remove(o);shots.splice(shots.indexOf(b),1)
}else o.position.addScaledVector(v.normalize(),d*19)
}}
function ultimate(){
if(!panel.hidden&&!afk)return;if(D.lv<30){toast('Fırtına 30. seviyede açılır');return}if(cd[7]>0){toast('Fırtına hazır değil · '+Math.ceil(cd[7])+' sn');return}
let enemies=en.filter(e=>dist(e)<9&&clearShot(P,e.position))
if(!enemies.length){toast('Yakında hedef yok');return}
started=true;cd[7]=cdOf(7);storm=.55;shake=.14;combatTime=t
let color=roleColor();burst(P,color,5)
for(let e of enemies){
if(D.role==2||D.role==1)fire(e,power()*4.2*lvMul(7),color,D.role==1?2:0)
else{burst(e.position,color,1.6);skillHurt(e,power()*(D.lv>=50?SKX.x:SKX[7]),7)}
}
toast(acts[D.role][4]+' · +%30 altın ve XP')
}
function special(w){
let j=D.role,c=roleColor()
if(!w||!clearShot(P,w.position)||dist(w)>range()+.8){cd[2]=0;return}
hit=.3
if(j==1){fire(w,power()*3.2,0xff913e,3.65)}
if(j==2){for(let e of en.filter(e=>dist(e)<9&&clearShot(P,e.position)))fire(e,power()*2.2,c);fire(w,power(),c)}
if(j==3){let v=w.position.clone().sub(P).normalize();P.copy(w.position).addScaledVector(v,-.68);burst(P,c,3);for(let e of en.slice())if(dist(e)<3.15)hurt(e,power()*(e==w?4:2))}
}
function showTerrain(){
let z=lookZ(),m=(z-5)%5,theme=z<5?[['#152e24','#486544','#9f8760','#c7ffac'],['#472d21','#91613c','#dbb277','#ffc356'],['#271923','#55343b','#856057','#ff8024'],['#47667d','#92b4c4','#e0edf0','#baffff'],['#201728','#493653','#9c87aa','#dd93ff']][z]:zones[m]
let tile=document.createElement('canvas');tile.width=tile.height=2048
let g=tile.getContext('2d'),seed=888+z,random=()=>((seed=seed*16807%2147483647)/2147483647)
let path=(x,y)=>Math.abs(105*sin(x/213+z)+y-1024)
g.fillStyle=theme[0];g.fillRect(0,0,2048,2048)
for(let k=0;k<3200;k++){let x=530+random()*1000,y=530+random()*1000,r=10+random()*78
let gradient=g.createRadialGradient(x,y,0,x,y,r);gradient.addColorStop(0,theme[1]+'ac');gradient.addColorStop(1,theme[1]+'00');g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2)}
for(let y=544;y<1520;y+=11)for(let x=544;x<1520;x+=14){
let a=x+random()*5,b=y+random()*4,d=path(a,b),inside=d<34+random()*18
if(z>=5&&m==0&&d>80){g.fillStyle='#a6fffa55';g.fillRect(a,b,random()*12,1);continue}
g.fillStyle=inside?theme[2]+(random()<.3?'88':'b0'):random()<.6?'#06172226':'#d2ffcb19'
g.beginPath();if((z==4||m==3||m==4)&&z!=3)g.rect(x,y,13,10);else g.ellipse(a,b,3+random()*7,2+random()*5,random(),0,7);g.fill()
if(!inside&&random()<.47){g.fillStyle=theme[2]+'5a';g.fillRect(a,b,2,2)}
}
for(let i=0;i<33;i++){let x=680+random()*690,y=610+random()*670
g.beginPath();g.moveTo(x,y);for(let j=0;j<12;j++)g.lineTo(x+=random()*28-14,y+=random()*19)
g.strokeStyle=(z==2||m==3||m==4)?theme[3]+'a0':'#16222845';g.lineWidth=1.6;g.stroke()}
for(let [x,y] of [[1024,1024],[878,890],[1160,1140]]){
g.strokeStyle=theme[3]+'a0';g.lineWidth=1.6
for(let r of [39,46,50]){g.beginPath();g.arc(x,y,r,0,pi*2);g.stroke()}
for(let i=0;i<16;i++){let a=i*pi/8;g.fillStyle=theme[3]+'b0';g.fillRect(x+sin(a)*43,y+cos(a)*43,3,3)}}
for(let k=0;k<32;k++){
let a=pi*2*k/32,r=13.5+random()*2.3,x=r*sin(a),y=r*cos(a)
let shade=g.createRadialGradient(1024+x*20,1024+y*20,1,1024+x*20,1024+y*20,54);shade.addColorStop(0,'#050912ac');shade.addColorStop(1,'#05091200');g.fillStyle=shade;g.fillRect(962+x*20,962+y*20,125,125)}
if(z>=5){
for(let i=0;i<10;i++){
let a=pi*i/5,q=i%2?9:5.1,f=group(land,q*sin(a+.45),0,q*cos(a+.45))
part(f,0x25303c,0,.22,0,1.68,.72,1.56,rock)
if(m==0||m==1){for(let k=-1;k<=1;k++){let h=k==0?2.4:1.6;part(f,m==0?0xb8584f:0x65412c,k*.43,h*.47,0,.26,h,.25).rotation.z=-k*.41;part(f,m==0?0xff9162:0x275b37,k*.74,h,0,m==0?.72:1.88,.92,1.16,rock)}
glow(f,theme[3],0,1.3,.29,.19,.6,.19,rock)}
else{let h=m==2?1.7:2.7;part(f,m==2?0x9a402b:0x30334d,0,h/2,0,.81,h,.78)
for(let j=0;j<4;j++)part(f,gold,0,j*h/4,0,.91,.09,.91)
glow(f,theme[3],0,h+.36,0,.5,.86,.5,rock);glow(f,theme[3],0,h/2,.41,.09,h*.74,.06)
if(m==4)for(let s of [-1,1])part(f,0x68264c,s*.55,1,0,.57,2.55,.6,cone).rotation.z=-s*.34}
}
}
for(let sign of [-1,1]){
let arch=group(land,sign*3.1,0,-4.9)
for(let side of [-1,1]){part(arch,0x485057,side*.87,1.24,0,.48,2.48,.52);part(arch,gold,side*.87,2.36,0,.68,.23,.73)}
part(arch,0x38404a,0,2.64,0,2.68,.37,.76);glow(arch,theme[3],0,2.67,.42,.37,.39,.16,rock)}
woodland(theme);dressLand(theme);groundMat.map.dispose();ground.scale.set(dg?50:650,.4,dg?50:650);groundMat.map=new T.CanvasTexture(refineGround(tile,theme,z));groundMat.map.anisotropy=4;if(!dg){groundMat.map.wrapS=groundMat.map.wrapT=T.MirroredRepeatWrapping;groundMat.map.repeat.set(13,13);groundMat.map.offset.set(-6,-6)};groundMat.map.colorSpace=T.SRGBColorSpace;groundMat.color.set(0xffffff)
S.fog.color.set(theme[0]);S.background.copy(S.fog.color).lerp(new T.Color(0x9fbcd4),.36);S.fog.color.copy(S.background);dust.material.color.set(theme[3]);lamps.forEach(l=>l.color.set(theme[3]));flames.forEach(l=>l.material.color.set(theme[3]))
}

let ornaments=group(body),edge=group(sword),land=group(),noticeUntil=0,equipNote='',lastAsked=-1,asking=false,arriving=0
const originalMap=ctx.getImageData(0,0,1024,1024)
function score(){return Math.round(power()*3*(1+(D.st[3]+D.st[4])*.01)+max()*.15+crit()*100+5*blockValue()+petDamage()*1.2)}
// güç yazısının rengi: takılı eşyalarda toplam gücü en çok olan kademe; tam 5'li set kendi renginin altına düşmez
function scoreInk(){let sum={},best=colors[0],top=0
for(let a of D.gear)if(a.v){let c=inkOf(a);sum[c]=(sum[c]||0)+worth(a);if(sum[c]>=top){top=sum[c];best=c}}
let full=TIERS.findLast(t=>setCount(D.gear,t)>=5),has=TIERS.findIndex(t=>TIER[t].ink==best)
return full&&has<TIERS.indexOf(full)?TIER[full].ink:best}
const scoreText=()=>'<span class="power" style="color:'+scoreInk()+'">Güç '+score().toLocaleString('tr')+'</span>'
function danger(j){if(lvGap(j))return 3;let r=score()/ratings[j];return r>=1.32?0:r>=.94?1:2}
function forecast(j){let gold=n=>Math.round((n+j*6)*income[D.mode]*petBonus()*roadPay());return gold(7)+'–'+gold(12)+' ◆ · '+Math.round(xpZone(j)*fit(j)*xpMul()*roadPay())+' XP'}
function levelText(j){return 'Sv. '+levels[j]}
function pill(j){let d=danger(j);return '<span style="color:'+tones[d]+'">'+labels[d]+(d==3?' · Sv. '+j*10+' gerekli':'')+'</span>'}
function guide(j){return '<div class="route" style="--tone:'+tones[danger(j)]+';--ink:'+zoneInk[j]+'"><div><strong>'+area[j]+'</strong>　'+levelText(j)+'</div><div>'+pill(j)+' · Önerilen güç '+ratings[j]+'</div><small>'+forecast(j)+' / av</small><small>'+bosses[j]+' · '+D.won[j]+' zafer · Ödüle '+(PRIZE-D.won[j]%PRIZE)+' kaldı</small></div>'}
function atlas(){return road()}
// haritanın seviyesi geçilince her seviyede yeniden sorulur; AFK'da yanıt gelmezse kendiliğinden geçilir ki tecrübe düşen haritada takılıp kalınmasın
const askKey=()=>D.z*100+(fit(D.z)<1?D.lv:0),autoGo=j=>danger(j)<2||danger(j)==2&&fit(D.z)<1&&score()>=ratings[j]*.5
function recommend(){let j=D.z+1;if(dg||inWorld()||!started||loot.length||D.boss||j>D.open||j>=area.length||lastAsked==askKey()||!panel.hidden||danger(D.z)!=0&&fit(D.z)==1||danger(j)>(fit(D.z)<1?2:1)||arriving>t)return
lastAsked=askKey();asking=true;tab=-1;if(afk)setTimeout(()=>{if(asking&&afk&&panel.hidden==false&&(!document.hidden||away.on)){if(D.boss){lastAsked=-1;closeMenu()}else if(autoGo(j))travel(j);else closeMenu()}},15000);hold=false;keys={};joy=[0,0];panel.hidden=false;document.querySelector('nav').innerHTML='';$('wealth').innerHTML=scoreText()
document.querySelector('article').innerHTML='<h2>Burası sana kolay geliyor.</h2><p>'+area[j]+' bölgesine geçmek ister misin? Orada daha çok XP kazanır, daha güçlü ekipman bulursun.'+(fit(D.z)<1?' Seviyen bu bölgeyi aştı; burada tecrüben %'+Math.round(fit(D.z)*100)+' oranına düştü.':'')+'</p>'+guide(D.z)+guide(j)+'<p>'+(danger(j)==2?'İksirini hazır tut. ':'')+'Geçişte av sayacı sıfırlanır. Burada kalırsan Harita üzerinden daha sonra geçebilirsin.</p>'+(afk?'<p>15 saniye yanıt vermezsen '+(autoGo(j)?area[j]+' bölgesine geçilir.':'av burada devam eder.')+'</p>':'')+''+btn('Burada kal','closeMenu()')+btn(area[j]+' →','travel('+j+')');document.querySelector('article').scrollTop=0}
function outfit(){
for(let root of [ornaments,edge])for(let m of root.children.slice())remove(m)
let [w,a,h,s,r]=D.gear
let tier=i=>i.v?Math.min(4,1+Math.max(i.r,Math.floor((i.v/WT[i.s]-3)/11))):0
let dye=i=>i.set?inkOf(i):[0x52647c,0xaabdd1,0x299ada,0x9952c3,0xec9b34][tier(i)]
let gem=i=>i.set?inkOf(i):[0x91adb4,0xc9daef,0x49d9ff,0xd68aff,0xffc144][tier(i)]
let A=tier(a),H=tier(h),B=tier(s),W=Math.min(5,tier(w)+Math.floor(D.up/3))
chest.material.color.set(dye(a));shield.material.color.set(dye(s));helm.material.color.set(dye(h))
if(!cape.userData.own){cape.material=cape.material.clone();cape.userData.own=true}
cape.material.color.set([0x88222b,0x9a1223,0x135197,0x641281,0xc43f0e][A]);cape.scale.x=.8+A*.15;cape.scale.y=1.2+A*.13
blade.scale.x=.12+.05*W;blade.scale.y=1.17+.17*W+.04*D.up;blade.position.y=.14+blade.scale.y/2;let hue=D.up>=8?0xff6332:D.up>=5?0xb38cff:gem(w);blade.material.color.set(hue)
glow(edge,hue,0,.14+blade.scale.y+.105,0,blade.scale.x,.29,.14,cone)
if(W>=2)part(edge,0x324767,0,blade.position.y,.063,.05,blade.scale.y*.83,.03)
for(let k of [-1,1]){
if(A){part(ornaments,dye(a),k*.5,1.36,0,.58+.065*A,.46,.78,rock);part(ornaments,gold,k*.59,1.27,.08,.43,.14,.73,rock);if(A>1)part(ornaments,dye(a),k*.25,.46,.23,.36,.38,.24,rock);if(A>2)part(ornaments,gold,k*.68,1.61,0,.18,.5,.19,cone).rotation.z=-k*.44}
if(H){part(ornaments,dye(h),k*.29,1.7,0,.19,.5,.52,rock);glow(ornaments,gem(h),k*.125,1.72,.33,.15,.055,.055);part(ornaments,H>1?gold:dye(h),k*.36,1.91,-.04,.19,.25+H*.14,.26,cone).rotation.z=-k*.55}
if(W>1)part(edge,gold,k*.3,.27,0,.145,.24+.07*W,.17,cone).rotation.z=k*.53
if(B)part(ornaments,gold,.62+k*(.33+B*.035),1,.49,.085,.64+B*.08,.08)
}
if(B){shield.scale.set(.96+.11*B,1.12+B*.1,.26);glow(ornaments,gem(s),.62,1.07,.55,.27,.35,.12,rock)}
if(A)glow(ornaments,gem(a),0,1.2,.38,.22,.32,.14,rock)
if(r.v){let orbit=ring(ornaments,gem(r),.93+tier(r)*.045);orbit.position.y=.09;for(let i=0;i<4;i++)glow(ornaments,gem(r),sin(i*pi/2),.15,cos(i*pi/2),.12,.24,.12,rock)}
}
function scenery(){chart();
for(let o of land.children.slice())remove(o)
let z=Math.min(lookZ(),4);ctx.putImageData(originalMap,0,0)
if(z){ctx.fillStyle=['','#95572f','#342831','#add6e8','#36304c'][z];ctx.fillRect(0,0,1024,1024)
for(let y=260;y<770;y+=z==4?11:17)for(let x=245;x<780;x+=z==4?21:17){ctx.fillStyle=rand()<.5?'#ffffff12':'#03071b2b';ctx.fillRect(x+(z==4&&y%2?10:0),y,z==4?20:16,z==4?10:16)}
for(let k=0;k<25;k++){let x=270+rand()*470,y=280+rand()*470;ctx.beginPath();ctx.moveTo(x,y);for(let l=0;l<9;l++)ctx.lineTo(x+=rand()*23-11,y+=rand()*16);ctx.strokeStyle=['','#d4924a99','#ff6c21','#4080a3','#9971d5'][z];ctx.lineWidth=z==2?2.2:1;ctx.stroke()}
if(z==1){ctx.fillStyle='#e4be85a0';ctx.fillRect(483,255,58,512);ctx.fillRect(260,492,500,40)}}
groundMat.map.needsUpdate=true;groundMat.color.set(z==3?0xffffff:0xd9d9d9)
for(let k=0;k<8;k++){let x=(k%2?1:-1)*(3.18+(k%4>1?2:0)),q=[-3,-3,1,1,6,6,-9,-9][k],o=group(land,x,0,q)
if(z==0){for(let u=0;u<3;u++){part(o,0xe8d29d,u*.26,.18,0,.12,.35,.12);part(o,0xb02d23,u*.26,.39,0,.47,.32,.47,rock)}}
if(z==1){for(let i=-1;i<=1;i++)part(o,0x512f24,i*.37,.8,0,.27,1.6,.3);part(o,0xad7032,0,1.36,.13,1.68,.24,.18);part(o,0xc02321,0,1,.24,.51,1.23,.09);part(o,gold,0,1.13,.31,.26,.38,.08,rock)}
if(z==2||z==3){part(o,z==2?0x322b34:0xc9e7ff,0,.25,0,1.7,.95,1.43,rock);for(let u=-1;u<2;u++){let h=u?1.36:2.25;part(o,z==2?0xd44112:0x63c8ff,u*.4,h/2,0,.59,h,.55,cone).rotation.z=-u*.42;glow(o,z==2?0xff9e23:0xe3ffff,u*.4,h*.48,.18,.16,h*.69,.15,cone).rotation.z=-u*.42}}
if(z==4&&lookZ()==4){part(o,0x221c34,0,1,0,.89,2,.89);for(let y of [.22,1.86])part(o,0xb89053,0,y,0,1.13,.22,1.13);glow(o,0xcc87ff,0,2.46,0,.56,.92,.56,rock);glow(o,0xe096ff,0,1,.46,.1,1.33,.07)}}
lamps.forEach(l=>l.color.set([0xff831f,0xffab4a,0xff4f12,0x82deff,0xb153ff][z]));flames.forEach(l=>l.material.color.set([0xffb434,0xff9234,0xff5225,0xadffff,0xe28bff][z]))
showTerrain()}

let tails=[],ears=[]
for(let i of pet.children){if(i.isMesh&&i.position.z<-.8)tails.push(i);if(i.position.y>1.24)ears.push(i)}
const petNames=['Kehribar Tazı','Kor Mastı','Ay Muhafızı'],petColors=[0xffd02e,0xff6a3c,0xf1f4f8]
D.pack[D.petType]=D.pet
if(D.until){if(Date.now()>=D.until){D.g+=[80,190,390][D.job]+20*D.rank[D.job];D.rank[D.job]++;if(D.job==0)collect(item(true))}else D.g+=[45,90,160][D.job];D.until=0}
const pets=[pet,wolf(petColors[1]),wolf(petColors[2])]
const petRoles=['Altın','Saldırı','Şifa']
let team=[],undoSale=null
function roster(){return [D.petType,...[0,1,2].filter(i=>i!=D.petType&&D.pack[i]>0)].slice(0,1+D.ps[0])}
function strike(i){return Math.round((D.pack[i]*(i==1?3.2:1.8)+D.ps[1]*3+3)*(1+.16*D.ps[1])*(1+gearSum('pet')/100)*(i==1?biteTal():1)*setHero())}
function petDamage(){return roster().reduce((a,i)=>a+strike(i),0)}
function petBonus(){return (roster().includes(0)?1+Math.min(.35,.05+D.pack[0]*.02)+goldTal():1)*lootMul()}
function petMax(i){return Math.round((36+D.pack[i]*15+D.ps[2]*24)*(1+D.lv/30))}
function rally(){
team=roster();pets.forEach((o,i)=>{if(o.hp>petMax(i))o.hp=petMax(i)
o.visible=team.includes(i)&&(!o.bar||o.hp>0)
o.scale.setScalar(.49+Math.min(10,D.pack[i])*.025)
if(!o.bar){o.position.set(i-1,0,1);o.hp=petMax(i);o.cd=0;o.rest=0;o.bar=glow(o,0x62efc1,0,1.66,0,1,.075,.09);o.position.copy(P).add(new V(i-1,0,1))
o.traverse(n=>{if(n.material?.isMeshStandardMaterial&&n.material.color.getHex()!=ink){n.material=n.material.clone();n.material.color.set(petColors[i])}if(n.position.z<-.8&&i==0)n.scale.y=.48})
if(i==2)ring(o,0x84ceff,.79)
}
if(o.previous&&o.previous<petMax(i))o.hp+=petMax(i)-o.previous
o.previous=petMax(i)
})
}
function changePet(j){let n=D.pack[j]?0:[0,260,720][j];pay(n,()=>{D.petType=j;D.pet=D.pack[j]||1;D.pack[j]=D.pet;rally()})}
function train(i){if(D.pack[i])pay(petCost(D.pack[i]),()=>{D.pack[i]++;D.pet=D.pack[D.petType];rally()})}
// petin senin yerine yediği pay. Haritalarda yüksektir; zindanda, kapılı bosslarda ve kulede en çok %30, yoksa 60'ta yaratıklar hiç can götüremiyordu
const bleeds=()=>!!dg||en.some(e=>e.b&&dist(e)<9) // iksir harcatan yerler: zindan, Ruhlar Kıtası, T0-T2, kule ve haritaların bossları
const petShare=()=>bleeds()?D.ps[2]*.06:Math.min(.85,.25+D.ps[2]*.12)
function protect(v){
if(!D.ps[2])return v
let i=team.filter(i=>pets[i].hp>0&&pets[i].position.distanceTo(P)<5).sort((a,b)=>pets[b].hp-pets[a].hp)[0]
if(i===undefined)return v
let o=pets[i],taken=Math.min(o.hp,Math.ceil(v*petShare()))
o.hp-=taken;float(o.position,'▣ '+taken,'#75e7ff','block');if(!o.hp){o.rest=10;o.visible=false}
return v-taken}
const PETGAP=1.5,PETBITE=2.6 // şövalyeye uzaklık; hedef şövalyeye bu kadar yaklaşınca pet ısırır
// tek pet kendine yakın yanı seçer; iki ve üç petin yeri sabittir
function petSide(o,index,face){if(index==2)return pi;if(team.length>1)return index?1.85:-1.85
let a=Math.atan2(o.position.x-P.x,o.position.z-P.z)-face,s=sin(a);if(Math.abs(s)>.35||!o.side)o.side=s<0?-1:1;return o.side*1.85}
// Petin koşusu: hızı ve yönü yumuşak değişir, şövalyenin hızına ayak uydurur. Yerine varınca durup bir kare sonra yeniden fırlamaz (titremenin sebebi buydu)
const PACK={pull:4.5,ease:9,turn:8,spin:10} // yerine çekilme, hızlanma ve dönüş (1/sn); spin: en hızlı dönüş (radyan/sn)
let packFace=null,packAt=null,packV=new V
const petTurn=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
function packLead(d){if(d<=0)return;let top=globalThis.riding?.()?18:14,x=packAt?(P.x-packAt.x)/d:0,z=packAt?(P.z-packAt.z)/d:0,v=Math.hypot(x,z),k=1-Math.exp(-d*(v<.5?22:12))
if(v>40)x=z=0;else if(v>top){x*=top/v;z*=top/v} // ışınlanma sayılmaz, atılma sınırlanır
packAt=P.clone();packV.x+=(x-packV.x)*k;packV.z+=(z-packV.z)*k
packFace=packFace===null?hero.rotation.y:packFace+petTurn(packFace,hero.rotation.y)*(1-Math.exp(-d*5))}
// follow: 1 hedef yeri şövalyeyle birlikte gidiyor, 2 düşmanın çevresinde, 0 ganimete koşuyor; look: yerindeyken baktığı düşman
function trot(o,aim,d,top,follow,look){if(d<=0)return
let m=o.trot??={x:0,z:0,rest:false},l=Math.hypot(aim.x-o.position.x,aim.z-o.position.z),hv=follow==1?Math.hypot(packV.x,packV.z):0
top*=1+Math.min(.35,Math.max(0,l-2.5)*.1) // geride kalan hızlanıp yetişir
m.rest=follow&&(look||o.position.distanceTo(P)>.9)&&hv<(look?.35:1.6)&&l<(look?m.rest?.5:.2:m.rest?1.8:1.3) // şövalye durunca olduğu yerde durur, bir adım için geri dönmez
let q=bend(o.position,lead(o.position,aim)),x=q.x-o.position.x,z=q.z-o.position.z,n=Math.hypot(x,z)||1,s=m.rest?0:Math.min(top,Math.max(follow?0:2,l*PACK.pull))
x=x/n*s;z=z/n*s;if(follow==1&&!m.rest){x+=packV.x;z+=packV.z}
let v=Math.hypot(x,z),most=Math.max(top,hv*1.1);if(v>most){x*=most/v;z*=most/v;v=most}
// yönü tutmuyorsa önce döner, sonra hızlanır; yan yan kaymaz
let near=look&&l<.7,to=near?Math.atan2(look.x-o.position.x,look.z-o.position.z):m.rest?packFace:v>.5?Math.atan2(x,z):o.rotation.y,a=petTurn(o.rotation.y,to)
if(!near){let c=.35+.65*Math.max(0,cos(a));x*=c;z*=c}
o.rotation.y+=Math.max(-PACK.spin*d,Math.min(PACK.spin*d,a*(1-Math.exp(-d*PACK.turn))))
let k=1-Math.exp(-d*PACK.ease*(m.rest?2:1));m.x+=(x-m.x)*k;m.z+=(z-m.z)*k
o.position.x+=m.x*d;o.position.z+=m.z*d;m.go=Math.hypot(m.x,m.z)}
function companions(d){packLead(d)
let shot=preyNow(),enemy=shot||nearest(),carrier=team.find(i=>pets[i].hp>0)
// av sırasında petler hedefe değil şövalyeye göre yer tutar: iki yanında, üçüncüsü arkasında, hedefle arasında değil
let fight=D.hunt&&enemy&&(shot||dist(enemy)<7)&&clearShot(P,enemy.position),face=fight?Math.atan2(enemy.position.x-P.x,enemy.position.z-P.z):0
// uzaktan vurulan düşman şövalyeye gelene kadar petler onun çevresine dalar; yanaşınca eski yerlerine döner
let size=enemy?Math.max(1,enemy.scale.x):1,raid=fight&&shot&&dist(enemy)>PETBITE*size
for(let [index,i] of team.entries()){
let o=pets[i];o.cd-=d
if(o.hp<=0){o.rest-=d;if(o.rest>0)continue;o.hp=petMax(i);o.position.copy(P);o.visible=true}
if(regen<=0)o.hp=Math.min(petMax(i),o.hp+d*petMax(i)*.08)
let a=i===carrier?loot[0]:null,rode=globalThis.riding?.(),ang=packFace+pi+(index-(team.length-1)/2+(rode&&team.length%2?.62:0))*1.45,off=rode?2.5:1.34 // atın ayağına dolaşmaz
let hunt=fight&&en.includes(enemy)
let turn=petSide(o,index,face),beside=face+turn
let round=face+pi+[1.15,-1.15,pi][index],aim=a?a.position: hunt&&raid?enemy.position.clone().add(new V(sin(round)*1.2*size,0,cos(round)*1.2*size)): hunt?P.clone().add(new V(sin(beside)*PETGAP,0,cos(beside)*PETGAP)):P.clone().add(new V(sin(ang)*off,0,cos(ang)*off))
if(!a&&o.position.distanceTo(P)>15){o.position.copy(aim);o.trot=null}trot(o,aim,d,(7+D.pack[i]*.23)*stride(),a?0:hunt&&raid?2:1,hunt?enemy.position:null);bound(o.position);let moving=o.trot?.go>.3
o.bar.scale.x=o.hp/petMax(i);o.bar.rotation.y=yaw-o.rotation.y
o.legs.forEach((l,k)=>l.rotation.x=moving?sin(t*14+k*3)*.36:0)
if(a&&a.age>.32&&a.position.distanceTo(o.position)<1){pickup(a,o);loot.shift();save()}
else if(hunt&&en.includes(enemy)&&(raid?o.position.distanceTo(enemy.position)<1.9*size:dist(enemy)<PETBITE*size&&o.position.distanceTo(aim)<.7)&&o.cd<=0){
o.cd=1.35-D.ps[1]*.07
if(i==2)D.h=Math.min(max(),D.h+(max()*.008+D.pack[i]*.6)*HEALK*healTal())
hurt(enemy,strike(i),true);enemy=nearest()
}
o.rotation.x=o.cd>1.17-D.ps[1]*.07?-.42:0
}
if(carrier===undefined&&loot[0]?.age>.4){pickup(loot.shift(),hero);save()}
}

function styleHero(){




;[blade,chest,helm,shield].forEach((o,i)=>{if(!o.userData.individual){o.material=o.material.clone();o.userData.individual=true}let item=D.gear[i];o.material.color.set(i==0&&D.up>4?'#ff7b30':item.v?inkOf(item):[steel,steel,steel,ink][i]);if(o.material.emissive)o.material.emissive.set(o.material.color).multiplyScalar(.09*item.r)});blade.scale.y=1.4+Math.min(.65,D.up*.07);cape.scale.z=.14;outfit();combatGear()}
let village=group()
// Shaped armour and class-specific silhouettes
const atelier=group(body),kits=[],boots=[],trims=[],plates=[],runes=[],mantles=[]
const enamel=0x17223a, brass=0xffc977, silver=0xe0efff
function shell(profile,n=24){if(!R.isWebGLRenderer)n=Math.min(n,9);return new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),n)}
const dome=shell([[0,-.38],[.42,-.38],[.54,-.24],[.49,.03],[.37,.23],[.2,.32],[0,.35]])
const lip=shell([[.47,-.32],[.56,-.3],[.55,-.21],[.47,-.19]])
const hood=shell([[0,-.48],[.54,-.46],[.48,-.11],[.46,.2],[.33,.43],[.12,.58],[0,.63]])
const cut=shell([[0,-.55],[.49,-.12],[.36,.17],[0,.62]],5)
function trace(parent,color,pts,r=.025){
let curve=new T.CatmullRomCurve3(pts.map(v=>new V(...v)))
return part(parent,color,0,0,0,1,1,1,new T.TubeGeometry(curve,pts.length*3,r,6,false))}
function unique(o,list){o.material=o.material.clone();list.push(o);return o}
function jewel(parent,x,y,z,s){let o=glow(parent,0xffffff,x,y,z,s,s*1.6,s*.75,cut);runes.push(o);return o}
function buildKnight(){
for(let o of body.children)if(o.isMesh&&![chest,cape,helm,shield].includes(o))o.visible=false
body.scale.setScalar(.855)
chest.geometry=shell([[0,-.52],[.36,-.46],[.42,-.1],[.5,.17],[.4,.4],[.21,.48],[0,.48]])
helm.geometry=shell([[0,-.45],[.42,-.4],[.5,.06],[.45,.27],[.28,.44],[0,.51]],20)
blade.geometry=new T.OctahedronGeometry(.62);blade.scale.z=.17
for(let r=0;r<4;r++)kits.push(group(atelier))
let [knight,wizard,ranger,shade]=kits
part(atelier,enamel,0,.87,0,.68,.91,.47,roundGem)
part(atelier,0x492c26,0,.78,0,.77,.15,.58,soft)
part(atelier,brass,0,.78,.311,.22,.15,.068,soft)
part(atelier,brass,0,1.2,.32,.26,.29,.085,cut)
jewel(atelier,0,1.2,.366,.135)
for(let s of [-1,1]){
let boot=group(atelier,s*.19,.68,0);boots.push(boot)
part(boot,enamel,0,-.29,0,.3,.65,.33,roundGem)
part(boot,0x303e52,0,-.53,.07,.32,.26,.51,soft)
part(boot,brass,0,-.49,.27,.27,.05,.09,soft)
unique(part(boot,steel,0,-.29,.155,.32,.4,.22,dome),plates)
part(boot,brass,0,-.29,.156,.32,.4,.22,lip)
for(let j=0;j<3;j++){
let plate=unique(part(atelier,steel,s*(.202+j*.025),.701-j*.077,.077,.38,.236,.552,dome),plates)
plate.rotation.z=-s*.24
part(atelier,brass,plate.position.x,plate.position.y,.077,.38,.236,.552,lip).rotation.z=-s*.24}
trace(atelier,0x73452a,[[s*.29,1.404,-.22],[s*.24,1.49,0],[s*.29,1.34,.255],[s*.091,1.182,.329]],.041)
trace(knight,brass,[[s*.11,1.655,.318],[s*.126,1.537,.326],[s*.095,1.469,.294]],.016)
let guard=group(atelier,s*.5,1.345,0);guard.rotation.z=-s*.24
for(let i=0;i<2;i++){
let w=.68-i*.09
unique(part(guard,steel,0,i*.136,0,w,.48,w*1.12,dome),plates)
part(guard,brass,0,i*.136,0,w,.48,w*1.12,lip)}
jewel(guard,0,.09,.386,.102)
part(atelier,enamel,s*.532,1.04,.08,.28,.6,.32,roundGem)
part(atelier,0x704235,s*.55,.99,.18,.294,.34,.33,soft).rotation.x=-.38
part(atelier,brass,s*.55,.925,.216,.311,.075,.358,soft)
part(atelier,enamel,s*.55,.88,.321,.27,.265,.284,roundGem)
trace(atelier,brass,[[s*.377,1.389,.115],[s*.26,1.29,.27],[0,1.176,.345]],.032)
for(let i=0;i<2;i++)trace(atelier,0x46566e,[[s*.32,1.09-i*.12,.14],[s*.17,1.01-i*.12,.245],[0,.97-i*.12,.267]],.047)
part(knight,enamel,s*.15,1.73,.306,.31,.148,.092,soft).rotation.z=s*.14
jewel(knight,s*.143,1.723,.357,.063).scale.set(.146,.047,.042)
trace(knight,brass,[[0,1.762,.37],[s*.19,1.821,.29],[s*.327,1.79,.08],[s*.26,1.79,-.205]],.034)
part(knight,0x43526a,s*.17,1.567,.253,.215,.255,.122,soft).rotation.z=-s*.19
trace(knight,brass,[[s*.262,1.77,.14],[s*.408,1.885,.018],[s*.47,2.126,-.18]],.055)
for(let r=1;r<=3;r++){
let face=kits[r]
glow(face,0x94fcff,s*.12,1.747,.398,.142,.036,.036,soft).rotation.z=s*.18
trace(face,brass,[[0,1.963,.341],[s*.269,1.811,.321],[s*.314,1.503,.298]],.022)}
trace(wizard,brass,[[-.68,1.94,.27],[-.68+s*.281,2.295,.27],[-.68+s*.149,2.581,.27]],.035)
trace(ranger,0x98e2ad,[[-.29*s,1.856,0],[-.51*s,2.02,-.18],[-.59*s,2.21,-.38]],.045)
trace(shade,silver,[[s*.68,.96,.32],[s*.812,1.08,.96],[s*.68,1.25,1.51]],.028)
trace(sword,brass,[[0,.12,0],[s*.31,.18,0],[s*.373,.33,0]],.038)
}
part(knight,brass,0,1.705,.364,.089,.429,.07,soft)
for(let i=0;i<6;i++)unique(part(knight,red,0,2.085-i*i*.014,.116-i*.109,.144,.43,.225,roundGem),mantles).rotation.x=-.28-i*.17
let rim=part(knight,brass,.62,1,.465,1,1,.13,new T.TorusGeometry(.427,.036,6,20));trims.push(rim)
trims.push(jewel(knight,.62,1,.572,.285))
for(let r=1;r<4;r++){
let cloth=[0,0x3a3981,0x175640,0x422658][r]
part(kits[r],cloth,0,1.738,-.077,.938,.91,.946,hood)
part(kits[r],0x090e21,0,1.713,.276,.582,.55,.225,roundGem)
part(kits[r],cloth,0,1.541,.326,.53,.188,.155,roundGem)
jewel(kits[r],0,1.975,.366,.09)}
part(wizard,0x342968,0,.63,0,1.052,.946,.868,shell([[0,-.5],[.55,-.5],[.35,.28],[0,.41]]))
trace(ranger,brass,[[-.52,-.015,.524],[-.52,.57,.931],[-.52,1.16,.994],[-.52,1.76,.931],[-.52,2.34,.524]],.045)
}
function dress(){
if(cloakMaps.length){cape.material.map=cloakMaps[D.role];cape.material.needsUpdate=true}
kits.forEach((o,i)=>o.visible=i===D.role)
helm.visible=!D.role
for(let o of costume.children)if(o.position.x===0)o.visible=false
for(let o of ornaments.children)if(D.role&&o.position.y>1.65)o.visible=false
for(let o of plates)o.material.color.copy(chest.material.color)
for(let o of mantles)o.material.color.copy(cape.material.color)
for(let o of runes)o.material.color.set([null,0xff3850,0x42daff,0x57ff9c,0xb9efff][D.gear.find(a=>a.gem)?.gem]??(D.up>=8?0xff873a:roleColor()))
shield.visible=!D.role&&!!D.gear[3].v;trims.forEach(o=>o.visible=shield.visible);sword.visible=!D.role&&!!D.gear[0].v;trims[0].scale.set(shield.scale.x,shield.scale.y,.16)
}
buildKnight()
let silk=new T.PlaneGeometry(1,1,14,9),fabric=silk.attributes.position
for(let i=0;i<fabric.count;i++){let x=fabric.getX(i),y=fabric.getY(i);fabric.setXYZ(i,x*(1-y*.5),y+.035*sin(x*17),.49*sin(x*20)-1.5*(.5-y))}
silk.computeVertexNormals();cape.geometry=silk;cape.material=cape.material.clone();cape.material.side=T.DoubleSide
const cloakMaps=[0,1,2,3].map(i=>{
let c=document.createElement('canvas');c.width=256;c.height=384;let g=c.getContext('2d')
g.fillStyle='#c8c8d4';g.fillRect(0,0,256,384)
for(let x=0;x<256;x++){g.fillStyle='rgba(0,0,12,'+(.14+.13*sin(x*.105))+')';g.fillRect(x,0,1,384)}
g.strokeStyle='#fff7da';g.lineWidth=5;g.strokeRect(10,8,236,365)
g.translate(128,187)
for(let j=0;j<4+i;j++){g.rotate(2*pi/(4+i));g.beginPath();g.moveTo(0,14);g.lineTo(21,39);g.lineTo(0,94);g.lineTo(-21,39);g.closePath();g.stroke()}
let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx})
function flutter(moving){
for(let i=0;i<fabric.count;i++){let x=fabric.getX(i),y=fabric.getY(i)
fabric.setZ(i,.43*sin(x*20+t*2)-1.53*(.5-y)+(.5-y)*(moving?.56:.25)*sin(t*(moving?11:3)+y*6+x*2))}
fabric.needsUpdate=true;silk.computeVertexNormals()}
let rimLight=new T.DirectionalLight(0x97ccff,1.12);rimLight.position.set(4,5,-7);S.add(rimLight)
rally();styleHero();biome();scenery()
function give(n){D.g+=n;runGold+=n;D.earned+=n}
// Harita seviyesi: seviyesi yetmeden girene düşmanlar çok vurur ve zor ölür. 31–40 haritasına 30. seviyede girilir, 29'da kolayca ölünür
const lvGap=(z=D.z)=>z<ZONES?Math.max(0,z*10-D.lv):0,homeZone=()=>Math.min(D.open,Math.floor(D.lv/10),ZONES-1)
// haritanın sonuna doğru yaratıklar daha sert ısırır; canın da büyüdüğü için iksir harita boyunca gerekir
const foeHard=()=>dg||D.z>=ZONES?1:lvGap()?5+lvGap()*.5:(1+bandAt())*(brews()?1+(CRAFT.bite[D.z]-1)*(.35+.65*bandAt()):1),foeTough=()=>dg?1:lvGap()?2.2+lvGap()*.25:1/foeEase()
// Haritaya yeni gelen (Sv. 1, 10, 20...) normal yaratığı 5-6 vuruşta, ortasında 3-4, sonunda 1-2 vuruşta keser (oyunun kendi kodu oynatılıp ölçüldü).
// Eşya ve puan bunun bir kısmını verir; kalanı haritanın yaratıklarına alışmaktan gelir: MASTER, haritanın son seviyesinde hasarın kaç katına çıktığı
const MASTER=[2,2.4,2.6,2.4,2.9,3]
const bandAt=(z=D.z)=>Math.max(0,Math.min(1,(D.lv-Math.max(1,z*10))/(z?9:8)))
// MASTER'ın ne kadarını alacağını üstündeki eşya belirler: seviyene yakın Common yarısını, Rare beşte dördünü, Epic tamamını verir; kademe setleri (T0-T2) daha çoğunu
const EDGE=[.45,.8,1.1],EDGET=1.3,gearEdge=()=>D.gear.reduce((n,a)=>n+(a?.v?(a.set?EDGET:EDGE[Math.min(2,a.r||0)])*Math.min(1,ilv(a)/D.lv):0),0)/D.gear.length
const foeEase=(z=D.z)=>z<ZONES?1+(MASTER[z]-1)*gearEdge()*bandAt(z)**2.5:1
// haritanın başında yaratık geç ölür, o yüzden av başına tecrübe, altın ve eşya TOUGHPAY kadar daha çoktur; son seviyede fark kalmaz
const TOUGHPAY=[.8,1,1,1,1,1],toughPay=(z=D.z)=>z<ZONES?1+TOUGHPAY[z]*beat()*(1-bandAt(z)):1
// İksir: çantada az varken sık, çok varken seyrek düşer; harcayan bulur, harcamayanda birikmez
const POTCD=3,POTHEAL=.3 // kaç saniyede bir içilir, canın ne kadarını yeniler
const POT={most:.2,least:0,few:10,many:40}
// 10. seviyeden sonra iksiri oyuncu bitkiden yapar: yaratıktan yalnız çanta boşalınca, seyrek düşer
const POTLATE={chance:.03,keep:3},brews=()=>D.lv>=10
const potStock=()=>potAll()+(D.pending.flask||0)+(D.pending.flask2||0)
// küçük ve büyük can iksiri: dövüş odalarında önce büyüğü, dışarıda önce küçüğü içilir
const POTBIG=.45,potHeal=k=>k=='flask2'?POTBIG:POTHEAL,potAll=()=>amount('flask')+amount('flask2'),potKind=()=>(bleeds()?['flask2','flask']:['flask','flask2']).find(k=>amount(k))
const potChance=()=>Math.max(POT.least,POT.most-(POT.most-POT.least)*Math.max(0,potStock()-POT.few)/(POT.many-POT.few))
const potDrop=e=>dg?e.b?2:rand()<.14?1:0:brews()?potStock()<POTLATE.keep&&(e.b||rand()<POTLATE.chance)?1:0:e.b?potStock()<POT.many/2?2:potStock()<POT.many?1:0:rand()<potChance()?1:0
const REGEN=[.02,.03] // saniyede yenilenen can: zindan, bosslar ve kule; bölgeler
const FOEHIT=[32,95,245,500,870,1350],FOEBITE=[5.5,17,52,122,260,395] // kırmızı alan, düz vuruş
let bossLost=0 // AFK'da bossa üst üste 2 kez yenilen baştan avlanıp güçlenir, bossun önünde takılıp kalmaz
let retreat=false // seviyesi yetmeyen haritada ölen kendi haritasına döner
function goHome(){retreat=false;if(dg||!lvGap())return;let z=D.z;go(homeZone());celebrate(area[z]+' için Sv. '+z*10+' gerekli',area[D.z]+' haritasına döndün')}
function fit(z){let over=D.lv-(z+1)*10;return over<=0?1:Math.max(.1,1-.3*over)} // seviyesi geçilen bölgede tecrübe azalır
function xpHere(){return Math.max(1,xpZone(D.z)*fit(D.z)*xpMul())}
function exp(n){if(D.lv>=60){D.xp=0;return}xpSeen(n);D.xp+=n;let from=D.lv;while(D.lv<60&&D.xp>=need()){D.xp-=need();D.lv++;syncPets();reward(D.lv)}if(D.lv>=60)D.xp=0;if(D.lv>from){rally();D.h=max();levelUp(from)}}
function mapTier(z){return Math.min(6,z+1)}
const itemBase=lv=>3+.6*lv+.0065*lv*lv // eşya değeri seviyeyle artar
function itemLv(){return Math.min(D.lv,dg?60:(D.z+1)*10)}
function mkItem(r,slot,lv=itemLv(),spread=.97+rand()*.06,set,k=jobOf()){let a={lv,tier:Math.ceil(lv/10),r,s:slot,c:k},w=clsW(k,slot);if(w)a.w=w;if(set)a.set=set;a.v=Math.ceil(itemBase(lv)*spread*gearK(a)*WT[slot]);return a}
// eski kayıttaki eşyaları yeni kademe çarpanlarına bir kez uyarla (gk: kayıttaki çarpan sürümü)
if(D.gk!=3){for(let a of [...D.gear,...D.stash,...Object.values(D.incoming),...D.spirits.flatMap(x=>x.gear)]){if(!a||a.kind||!a.v)continue
if(a.set)a.v=mkItem(3,a.s,60,1,a.set).v;else if(a.r<3)a.v=Math.max(1,Math.round(a.v*gearK(a)/({1:[1.3,1.4,1.5],2:[1.55,1.66,1.78]}[D.gk]||[1,1.39,1.78])[a.r]))}D.gk=3}
giveClass()
for(let a of [...owned(),...Object.values(D.incoming),...D.spirits.flatMap(x=>x.gear)])if(a?.set)a.title=setTitle(a.set,a.s,clsOf(a))
function openSlots(){return D.lv>=10?GEARS:[0,1,2,3,5,6,7,8]} // takı 10. seviyeden sonra
const slotRate=()=>openSlots().length/(D.lv>=10?8:7) // yuva arttıkça eşya da artar; yuva başına düşme hızı aynı kalır
function weakSlot(){if(wantsArm())return 0;let own=loadout(jobOf(),{any:true});return openSlots().map(i=>[i,(own[i]?.v||0)/WT[typeOf(i)]]).sort((a,b)=>a[1]-b[1]).map(x=>typeOf(x[0]))[0]}
// 1-40 haritası Common ve Rare, 40-60 haritası Rare ve Epic verir. Zindanda kapısından girilen harita sayılır
const highMap=(z=D.z)=>(dg?dg.back.z:z)>=ASHZ,epicHere=(z=D.z)=>highMap(z)&&!(dg&&dg.run.lvl<40)
function item(b,prize=false){
let x=rand(),top=epicHere()?2:1,r=prize?top:b?(x<.01?top:x<.2?1:0):x<.002?top:x<.05?1:0,open=openSlots();if(!r&&highMap())r=1
return mkItem(r,prize||wantsArm()?weakSlot():typeOf(open[Math.floor(rand()*open.length)]))}

function kennel(){return '<h2>Aktif petler　'+team.length+'/'+(1+D.ps[0])+'</h2><div class="supplies"><span>⚔ '+petDamage()+' hasar</span><span>◆ +%'+Math.round((petBonus()-1)*100)+'</span></div>'+petNames.map((name,i)=>{
let lv=D.pack[i],price=[0,260,720][i]
return '<div class="petcard" style="--c:#'+petColors[i].toString(16)+'"><b>'+name+'</b>　'+(lv?'Sv. '+lv:'')+'<small>'+petRoles[i]+(lv?'　⚔ '+strike(i)+'　♥ '+Math.ceil(pets[i].hp)+'/'+petMax(i):'')+'</small><div class="toolrow">'+btn(team.includes(i)?'Aktif':lv?'Öne al':'Al · '+price+' ◆','changePet('+i+')',!team.includes(i)&&(lv||D.g>=price))+(lv?trainBtn(i,lv):'')+'</div></div>'}).join('')+'<small>Eğitim her 10 seviyede pahalılaşır; düğmeye basılı tutunca seri eğitir. Petlerin sınırı yok ama 60’tan sonrası çok pahalı.<br>Petler puan istemez, seninle gelişir: 2. pet yuvası 15, 3. yuva 35. seviyede açılır. Her 10 seviyede hasarları artar; 12. seviyeden sonra seni korurlar ve düşerlerse 10 sn sonra dönerler.</small>'}

const modes=['Av'],income=[1],drop=[.1]
function off(){undoSale=null;let sec=Math.min(28800,Math.floor((Date.now()-D.stamp)/1000));if(sec<60)return;asking=false;let n=Math.floor(sec/80*Math.min(2,(power()+(D.hunt?petDamage()*.65:0))/(18+18*D.z))),g=Math.floor(n*(6+5*D.z)*income[D.mode]*petBonus()),w=Math.floor(rate()*sec/60);let bottles=Math.min(Math.floor(n*.08),Math.max(0,(brews()?POTLATE.keep:POT.many)-potStock()));deposit('flask',bottles);D.g+=g;D.bank+=w;exp(Math.round(n*xpHere()*.5));let drops=Math.min(14,Math.floor(n*drop[D.mode]*.38*slotRate()));for(let j=0;j<drops;j++)takeLoot(item(false));save();panel.hidden=false;document.querySelector('nav').innerHTML='';$('wealth').innerHTML=money();document.querySelector('article').innerHTML='<h2>Nöbet raporu</h2><p>Seçimin · '+modes[D.mode]+'<br>Sen yokken '+Math.floor(sec/60)+' dakika devriye gezdin. En fazla 8 saat hesaplanır.</p><h2>+'+g+' altın</h2>+'+Math.round(n*xpHere()*.5)+' deneyim · '+drops+' eşya · '+bottles+' iksir<p>'+(w?'İşçilerin kasaya '+w+' altın bıraktı.':'')+'</p><button onclick="closeMenu()">Geçide dön</button>'}
function row(name,desc,btn=''){return '<div class="row"><div>'+name+'<small>'+desc+'</small></div>'+btn+'</div>'}
function btn(txt,code,ok=true){return '<button '+(ok?'':'disabled')+' onclick="'+code+'">'+txt+'</button>'}
function nameOf(i){return '<span style="color:'+inkOf(i)+'">'+(i.title||rarity[i.r]+' '+kindName(i))+gearText(i)+' '+clsTag(i)+(i.tier&&!i.title?' · Sv. '+(i.lv||Math.min(D.lv,i.tier*10)):'')+'</span>'}
function pay(n,fn){if(D.g>=n){undoSale=null;D.g-=n;fn();save();menu(tab)}}

function gearReport(before){let n=score()-before;equipNote='Güç '+before+' → '+score()+' ('+(n>=0?'+':'')+n+')';noticeUntil=Date.now()+5000;document.querySelector('article').scrollTop=0}
function gearPicture(){
let c=$('look');if(!c)return
let prev=[hero.rotation.y,body.rotation.x,body.rotation.y,sword.rotation.x,body.position.y]
hero.rotation.y=-.24;body.rotation.x=body.rotation.y=body.position.y=0;sword.rotation.x=.54
C.position.copy(P).add(new V(0,1.05,3.5).normalize().multiplyScalar((globalThis.heroNew?.()?3.3:3.68)/Math.min(1,C.aspect)));let mid=globalThis.heroNew?.()?1.2:1.04;C.position.y+=mid;C.lookAt(P.clone().add(new V(0,mid,0)))
let hidden=[...en,...fx,...loot,...pets,land,village,...shots.map(b=>b.o)];hidden.forEach(o=>o.visible=false)
R.render(S,C)
let src=R.domElement,l=Math.min(src.width,src.height*.95),ctx2=c.getContext('2d');ctx2.drawImage(src,(src.width-l)/2,Math.max(0,(src.height-l)/2),l,l,0,0,448,448)
hidden.forEach(o=>o.visible=true);pets.forEach((o,i)=>o.visible=team.includes(i)&&o.hp>0);[hero.rotation.y,body.rotation.x,body.rotation.y,sword.rotation.x,body.position.y]=prev
cameraPose();R.render(S,C)}
function menu(i){asking=false;panel.classList.remove('offer');if(tab!=i||panel.hidden)document.querySelector('article').scrollTop=0;tab=i;panel.hidden=false;hold=false;joy=[0,0];keys={};$('wealth').innerHTML=money()
document.querySelector('nav').innerHTML='';document.querySelector('.title strong').textContent=['Karakter','Yetenek','Petler','Görevler','60 Yolu','Zindan','Nöbetçiler','Satıcı','Harita','Kül Kulesi','Ayarlar','Tamirci','Bitkici','Meslekler','Gardırop'][i];panel.classList.toggle('wide',i==8)
$('wealth').innerHTML=money()
if(i!=0&&i!=7)undoSale=null
let s=i==0?inventory():i==1?skills():i==2?kennel():i==3?journal():''












if(i==4)s=atlas()
if(i==5)s=dgPage()
if(i==6)s=ghostPage()
if(i==7)s=shopPage()
if(i==8)s=mapPage()
if(i==9)s=towerPage()
if(i==10)s=setPage()
if(i>10)s=i==14?closetPage():craftPage(i)
document.querySelector('article').innerHTML=s;if(i==0)gearPicture();if(i==4&&D.z>=3)document.querySelectorAll('.zone')[D.z]?.scrollIntoView({block:'start'})}
function closeMenu(){atGate='';undoSale=null;document.querySelector('.title strong').textContent='KÜL NÖBETİ';asking=false;panel.hidden=true;panel.classList.remove('wide','offer');save();hud()}
$('closeBtn').onclick=closeMenu;bag.onclick=()=>panel.hidden?openBag():closeMenu();$('skillBtn').onclick=()=>menu(1);$('petBtn').onclick=()=>menu(2)
function remove(o){if(!o)return;o.removeFromParent();o.traverse(n=>{if(n.material?.isMeshBasicMaterial)n.material.dispose();if(n.geometry?.type=='RingGeometry'||n.geometry?.type=='CircleGeometry')n.geometry.dispose()})}
function spawn(b=false,initial=false){let c=[0x535266,0x714635,0x813c27,0xc7dbea,0x443047][Math.min(4,D.z)],w;if(D.z>=5)c=[0xa44c3a,0x377459,0xb06930,0x515a99,0x683a6f][(D.z-5)%5]
let camp=b?4:dg?stage()%4:slotNow.camp,tur=b||dg?null:slotNow.tur;if(!b)c=[0x68544a,0x91402a,0x83bed9,0x372647][camp];if(b||camp%2){w=group();shadow(w);w.legs=[];for(let s of [-1,1]){w.legs.push(part(w,ink,s*.19,.32,0,.26,.63,.33));part(w,steel,s*.43,1,0,.27,.61,.33)}
part(w,b?red:c,0,1,0,.86,1,.65,soft);for(let j of [-1,1]){part(w,0x705548,j*.4,1.34,0,.48,.36,.63,rock);part(w,0x392933,j*.19,.13,.1,.31,.24,.45,soft)};part(w,ink,0,1.57,0,.73,.73,.73,roundGem);part(w,0x886038,0,1.72,0,.76,.12,.76,soft);glow(w,0xff6633,0,1.6,.29,.41,.08,.04);part(w,steel,.5,1.18,.53,.1,.13,1.3).rotation.x=-.65}
else w=wolf(b?0x9d2822:c)
if(D.z>=5||camp>=2){for(let s of [-1,1]){
part(w,b?gold:0x2e2739,s*.37,1.26,.03,.37,b?1.42:.85,.43,cone).rotation.z=-s*.68
glow(w,zoneInk[D.z],s*.26,1.21,.33,.11,.34,.12,rock)
}}
let a=en.length*2.1;w.camp=camp;w.position.copy(b?trail.at(-1):dg?trail[stage()+1]:slotNow.at);if(!b&&dg)w.position.add(new V(sin(a)*1.1,0,cos(a)*1.1));w.home=w.position.clone()
w.scale.setScalar(camp%2?.81:.77)
if(b||camp%2){
for(let s of [-1,1]){
part(w,b?0x6f1d26:0x43475a,s*.443,1.3,0,.62,.57,.78,dome)
part(w,b?gold:steel,s*.443,1.3,0,.62,.57,.78,lip)
part(w,0x3b2927,s*.424,.946,.123,.276,.237,.367,soft)
part(w,0x586580,s*.251,1.51,.21,.122,.321,.189,soft)
if(b){for(let i=0;i<4;i++)part(w,i===3?gold:0x60382d,s*(.3+i*.085),1.765+i*.145,-i*.075,.26-i*.043,.39,.28-i*.043,rock).rotation.z=-s*.43
part(w,0x8b1d2a,s*.21,.726,-.3,.56,1.285,.106,soft).rotation.z=s*.14}}
part(w,0x452e26,0,.8,0,.94,.178,.72,soft)
glow(w,b?0xffab37:0xbfe8fb,0,1.205,.339,.22,.34,.178,cut)
if(b)part(w,steel,.51,1.585,1.023,.675,.47,.17,rock)}
w.b=b;w.tur=tur;w.mini=dgMini(b,camp)||!!tur&&!!slotNow.mini;if(tur)w.look=w.mini?tur.mlook:tur.look;w.hp=w.max=dg?dgHp(w):Math.round(foeLife(D.z)*(b?ZBOSS.hp[0]+(ZBOSS.hp[1]-ZBOSS.hp[0])*bossGrow():w.mini?MINI.hp:1));w.cd=b?1.3:1;w.bar=glow(w,0xff4a3d,0,b?2.58:2.02,0,1,.07,.09);if(b){w.scale.setScalar(D.z%3==2?1.96:1.48);ring(w,0xff7528,.94);for(let s of [-1,1])part(w,gold,s*.25,1.66,.3,.23,.77,.23,cone).rotation.z=-s*.4}
if(w.mini){w.scale.setScalar(1.3);ring(w,0xff4fd0,.94)}
en.push(w)}
function travel(j){if(dg||j==D.z||j>D.open)return;go(j)}
function go(j,count=0,boss=false){globalThis.showGate?.(j);lastAsked=-1;blow=null;arriving=t+1.6;for(let e of en){remove(e.warn);remove(e)}en=[];for(let a of loot)pickup(a);loot=[];P.set(0,0,0);pets.forEach((o,i)=>o.position.set(i-1,0,1));D.z=j;for(let b of shots)remove(b.o);shots=[];aimRing.visible=false;D.boss=boss;D.count=count;target=dest=null;dash=spin=hit=0;for(let o of fx)remove(o);fx=[];biome();scenery();yaw=0;if(!dg&&count){P.copy(restSpot());pets.forEach((o,i)=>o.position.set(P.x+i-1,0,P.z+1))}wave();closeMenu();msg.textContent='';let el=$('entry');el.innerHTML='<small>'+(dg?'ZİNDAN':'BÖLGE '+String(j+1).padStart(2,'0'))+'　·　'+levelText(j)+'</small>'+area[j]+'<small>'+(dg?bosses[j]:forecast(j))+'</small>';el.style.color=zoneInk[j];el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,offset:.17},{opacity:1,offset:.76},{opacity:0}],{duration:1750})}
let dist=e=>P.distanceTo(e.position),nearest=()=>en.slice().sort((a,b)=>dist(a)-dist(b))[0]
function burst(p,c,r=1,arc=false){let g=new T.RingGeometry(.84,1,44,1,arc?.2:0,arc?pi-.4:pi*2),o=glow(S,c,p.x,arc?.8:.15,p.z,r,r,1,g);o.rotation.order='YXZ';o.rotation.x=pi/2;o.rotation.y=hero.rotation.y;o.material.side=T.DoubleSide;o.material.transparent=true;o.life=.28;fx.push(o)
for(let j=0;j<7;j++){let a=glow(S,c,p.x,.6,p.z,.08,.16,.08,rock);a.vel=new V(rand()*6-3,rand()*5,rand()*6-3);a.life=.36;fx.push(a)}}
// görünüşü vurus.js değiştirir; orası çalışmazsa bu sade halleri kalır
let quakeFx=()=>burst(P,0x75eaff,3.7),slamFx=p=>burst(p,0xff4411,3.25),timeFlow=dt=>dt,shakeView=()=>{if(shake>0)C.position.x+=(rand()-.5)*shake}
function storeLoot(a){
give(a.money);deposit('flask',a.flask)
if(a.extra==='fang')D.qp[D.z]++;else if(a.extra)deposit(a.extra)
return a.i?takeLoot(a.i):false}
function pickup(a,o=pet){let kept=storeLoot(a);float(o.position,'+'+a.money+' ◆','#ffd15f');feedLoot(a,kept);if(kept)lootCard(a.i);remove(a)}
const skillWait=()=>{if(!D.role)cd[0]=Math.max(0,cd[0])+beatNow().skill/haste()}
const beatNow=()=>HIT.beat[holdsScythe()?'scythe':swordSet()=='T1'?'long':'sword']
function hurt(e,n,petHit=false){if(!en.includes(e)||!clearShot(P,e.position))return;lastHit=t;e.mad=2;if(!petHit){combatTime=t;if(!preyNow())engage(e)}let big=rand()<crit();n=petHit=='e'?Math.round(n):Math.round(n*(petHit?1:HEROK*setHero())*(big?1.8:1)*foeMul(e,!petHit)*(!petHit&&rage>0?rageMul():1)/(petHit=='e'?1:foeTough()));if(!petHit)for(let o of ghosts)o.echo+=n;float(e.position,n,petHit==='g'||petHit==='e'?'#c9b0ff':petHit?'#6ff0d2':big?'#ffd23f':hitKind=='skill'?'#ff9f45':'#ffffff',petHit?'pet':big?'crit':hitKind);e.hp-=n;e.flash=.24
if(e.hp>0)return
let a=group();a.position.copy(e.position);let prize=e.b&&(dg?(D.won[D.z]+1)%PRIZE===0:D.won[D.z]%PRIZE+bossWins()>=PRIZE)
a.i=dg?dgLoot(e):prize||rand()<(e.b?.95:drop[0]*roadPay()*(e.mini?MINI.item:1))*dropMul()*slotRate()?item(e.b,prize):null;a.money=(7+D.z*6+Math.floor(rand()*6))*(e.b?dg?6:10*bossWorth():e.mini&&!dg?MINI.pay:1);a.money=Math.round(a.money*(t-combatTime<3?1.3:1)*income[D.mode]*petBonus()*roadPay());a.extra=!dg&&(TUR[D.z]?e.b||e.mini||rand()<HUNTDROP:e.camp===0)?'fang':rand()<.18?'food':null;a.age=0;a.flask=potDrop(e);if(a.flask){glow(a,0xeb3546,.32,.24,0,.34,.38,.34,rock);glow(a,gold,.32,.49,0,.16,.18,.16)}
glow(a,a.i?inkOf(a.i):0xffc032,0,.3,0,.36,a.i?.8:.36,.36,rock);if(a.i){let beam=glow(a,inkOf(a.i),0,.95+a.i.r*.8,0,.08+a.i.r*.05,1.9+a.i.r*1.6,.08+a.i.r*.05);beam.material.transparent=true;beam.material.opacity=.5}loot.push(a)
remove(e.warn);remove(e);en.splice(en.indexOf(e),1);if(target==e){target=dest=null}D.k++;countKill(e);{let n=dg?dgXp(e):Math.round(xpHere()*(e.b?4*bossWorth():e.mini?MINI.pay:1)*roadPay()*(t-combatTime<3?1.3:1));if(n&&D.lv<60)float(a.position,'+'+n.toLocaleString('tr')+' XP','#b9e4ff','xp');exp(n)}
if(dg&&e.b)dgWin()
else if(e.b){bossLost=0;let first=!D.won[D.z];D.won[D.z]+=bossWins();D.boss=false;D.count=0;D.open=Math.min(ZONES-1,Math.max(D.open,D.z+1));if(D.z>=ZONES-1)toast(bosses[D.z]+' yenildi');else{toast(area[D.z+1]+' kapısı açık');if(first){celebrate(area[D.z+1]+' açıldı',inWorld()&&worldNo()==worldNo(D.z+1)?'Seviyen yetince yol buradan devam eder':inWorld()?'Buradaki geçitten geç':'Bossun arkasındaki kapıdan geç');burst(gates.next.position,GATES.next.c,2.6)}}}
else if(!inWorld()&&!D.boss&&++D.count>=campEnds().at(-2)){D.boss=true;toast(dg?bosses[D.z]+' ortaya çıktı!':'Yol temizlendi · '+bosses[D.z]+' seni bekliyor')}
if(dg&&!dg.done)Object.assign(dg.run,{count:D.count,boss:D.boss})
if(!en.length||D.boss)wave();if(dg?!en.length&&!D.boss&&D.count:!inWorld()&&!e.b&&!D.boss&&LANDENDS.includes(D.count)){toast('Kamp temizlendi · '+campName(stage())+' kampına ilerle')}
save()}
function damage(n){lastHit=t;if(dash>0||spin>.19)return;let v=Math.max(1,Math.round((n-blockValue())*(1-D.st[2]*.015)*takeMul()));v=Math.round(protect(v));if(!v)return;D.h-=v;regen=2;shake=.08;float(P,'−'+v.toLocaleString('tr'),'#ff2d2d','hurt')
if(D.h<=0){D.h=max();P.copy(dg?new V:restSpot());for(let e of en){remove(e.warn);e.warn=null;e.position.copy(e.home);e.mad=0;if(!dg)e.hp=e.max}dest=target=null;retreat=!dg&&lvGap()>0;if(!dg&&afk&&(D.boss||inWorld()&&quest().boss))bossLost++;toast(dgDeath())}}
// AFK'da kırmızı alandan dışarı kaçan yön; alan yoksa sıfır
function flee(){for(let e of en)if(e.warn&&!e.stuck&&P.distanceTo(e.warn.position)<3.6){let v=P.clone().sub(e.warn.position);v.y=0;if(v.length()<.1)v.set(1,0,0);return v.normalize()}return new V()}
function vector(){return afk?flee():new V(joy[0]+(keys.KeyD||0)-(keys.KeyA||0),0,joy[1]+(keys.KeyS||0)-(keys.KeyW||0)).applyAxisAngle(new V(0,1,0),yaw)}
// Vuruş: tuşa basınca kılıç kalkar, hasar ve bütün etkiler kılıcın hedefe değdiği anda (CONTACT) işler.
// kind: 0 omuzdan çapraz, 1 ters kesiş, 5 yatay biçme, 2 kombo sonunda yere, 3 nara, 4 kılıç dalgası, 6 Kan Darbesi, 7 Fırtına. Değme, vuruş süresinin (0,44 sn) %40'ındadır
const CONTACT=[.176,.176,.176,0,.176,.176,.176,.176],COMBO=[0,1,5,2]
// 4 vuruşluk kombonun çarpanları eski 3 vuruşluk kombonun (1, 1, 1,65) ortalamasına eşittir; hasar dengesi değişmez (arkadakine yalnız bitirici değer: 1,65/3 yerine 2,2/4)
const COMBO_POW=[1,1,1,4*3.65/3-3].map(x=>x*HIT.even),comboLen=()=>D.role?3:4,comboEnd=()=>streak==comboLen()-1
let tapAt=-9,wasDown=false,blow=null,stroke=0,strokeNo=0,struck=()=>{},wish=0
// kılıç daha değmeden yeni vuruş başlamaz: bekler, beklediği süre bekleme süresinden düşülür (saldırı sıklığı değişmez)
const heldAt={};function holdOff(i){heldAt[i]??=runTime;if(i>3||i==2)wish=i}
function owed(i){let w=heldAt[i]===undefined?0:runTime-heldAt[i];delete heldAt[i];return w>.35?0:w}
// ağır becerinin uzun kalkışı AFK'da kısalır: kendi kendine savaşırken denge eskisiyle aynı kalsın
const windUp=x=>afk?CONTACT[0]:x
function swingOut(kind,run,pace){hitNow();let k=Math.max(1,haste());stroke=kind;strokeNo++;hit=.28;if(kind==4||kind>5)skillWait();let lead=D.role?kind==2?.17:.07:pace??CONTACT[kind];blow={kind,run,rate:k,lead,left:lead/k}}
function hitNow(){let b=blow;if(!b)return;blow=null;struck(b.kind);b.run()}
function attack(i){if(!afk&&!D.role&&(i==2||i>3)&&cd[i]<=0&&panel.hidden&&(spin>0||dash>0)){wish=i;return} // sıçrarken basılan beceri kaybolmaz
if(cd[i]>0||!panel.hidden&&!afk||spin>0||dash>0)return
if(i==3){let k=potKind();if(!k){if(!afk)toast("İksir kalmadı");return}if(D.h<max()){take(k);refill();D.h=Math.min(max(),D.h+max()*potHeal(k));cd[3]=POTCD;save();burst(P,0x64ffab,1.2);float(P,'+ Can','#66ff98','heal')}return}
if(i&&!open_(i)){if(!afk)toast(SK[i].n+' '+SK[i].lv+'. seviyede açılır');return}
if(blow&&!D.role&&i!=1){holdOff(i);return}
if(i>3){let was=cd[i];castSkill(i,target||nearest());let w=owed(i);if(cd[i]>was)cd[i]-=w;return}
hitNow();let w=target||nearest(),v=vector();if(w&&(i!=1||!v.length()))walk(hero,w.position,0)
cd[i]=(i?cdOf(i):[.44,.64,.41,.29][D.role]/haste())-owed(i)
if(i==1){dash=.23;dir=v.length()?v.normalize():new V(sin(hero.rotation.y),0,cos(hero.rotation.y));if(!v.length()&&D.role==2)dir.negate();if(D.role==1){burst(P,roleColor(),1.2);P.addScaledVector(dir,3);bound(P);dash=.09;burst(P,roleColor(),1.45)}hero.rotation.y=Math.atan2(dir.x,dir.z);for(let e of en)e.cut=false;return}
if(i==2&&D.role){special(w);return}
if(!i&&(D.role==1||D.role==2)){if(w&&clearShot(P,w.position)&&dist(w)<range()+.6){hit=.19;fire(w,power()*(D.role==1?1.45:1),roleColor(),D.role==1?1.7:0)}else cd[0]=.1;return}
if(i==2){skillWait();spin=.62;skillHit=false;stroke=2;strokeNo++;return}
streak=combo>0?(streak+1)%comboLen():0;combo=1.25;
let rhythm=beatNow(),mul=D.role?1:rhythm.pow
// kombo ritmi: iki değme arasındaki süre HIT.beat'ten gelir; başlangıçlar arası, iki vuruşun kalkış farkı kadar kayar
if(!D.role)cd[0]+=(rhythm.lead[streak]+(rhythm.gap?.[streak]??HIT.gap[streak]*rhythm.slow)-rhythm.lead[(streak+1)%4]-.44)/haste(),combo=Math.max(combo,cd[0]+.7);
let end=comboEnd(),pow=D.role?end?1.45:.84:COMBO_POW[streak]*mul;burst(P,end?0xff9735:roleColor(),2.55,!end)
swingOut(D.role?streak:COMBO[streak],()=>{for(let e of en.slice()){let front=e.position.clone().sub(P).dot(new V(sin(hero.rotation.y),0,cos(hero.rotation.y)))>=-.2;if(e==w&&dist(e)<3.1||dist(e)<2.65&&(end||front))hurt(e,power()*(end&&!front&&!D.role?2.2*HIT.even*mul:pow))}},D.role?undefined:rhythm.lead[streak])}
function manual(){started=true;afk=false;auto.classList.remove('on');dest=target=null}
auto.onclick=()=>{started=true;afk=!afk;auto.classList.toggle('on',afk);dest=target=null;toast(afk?'Otomatik av başladı':'Manuel kontrol')}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);manual();pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,l=Math.max(32,Math.hypot(x,z));joy=[x/l,z/l];pad.firstChild.style.transform='translate('+joy[0]*30+'px,'+joy[1]*30+'px)'}
pad.onlostpointercapture=()=>{joy=[0,0];pad.firstChild.style.transform=''}
onkeydown=e=>{if(e.repeat)return;let k=e.code;if(!$('mine').hidden){e.preventDefault();if(k=='Space')strikeMine();if(k=='Escape'){if(forge.hidden)leaveMine();else forge.hidden=true}return}if(k=='KeyM'){if(!panel.hidden&&tab==8)closeMenu();else if(panel.hidden||tab>=0)openMap();return}if(k=='KeyI'){bag.click();return}if(k=='Escape'){closeMenu();return}if(!panel.hidden)return;if(k=='KeyX')ultimate();if(/^(Digit|Numpad)[1-5]$/.test(k)){started=true;attack(D.bar[k.slice(-1)-1])}if(k=='KeyG')$('packBtn').click();if(k=='KeyF')auto.click();if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyR','Space'].includes(k)){e.preventDefault();manual();keys[k]=1;if(k=='KeyQ')attack(1);if(k=='KeyE')attack(2);if(k=='KeyR')attack(3)}}
onkeyup=e=>keys[e.code]=0;onblur=()=>{keys={};hold=false;joy=[0,0]}
const view=R.domElement,contacts=new Map()
let orbiting=false,pinchGap=0
function dolly(v){zoom=Math.min(1.65,Math.max(.44,v));cameraPose()}
view.onwheel=e=>{if(panel.hidden){e.preventDefault();dolly(zoom*Math.exp(Math.sign(e.deltaY)*.1))}}
function pointTo(e){
let ray=new T.Raycaster;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},C)
let foe=foeUnder(ray)
if(afk&&foe){picked=foe;return} // AFK avı sürerken yalnız bakılır
let hitPos=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V)
if(!hitPos||clickNpc(ray)||clickGate(ray))return
shopWalk=false;manual();dest=bound(hitPos)
picked=foe;target=e.shiftKey||foe?.sign?null:foe
if(target)dest=null
if(dest){aimRing.position.copy(dest);aimRing.position.y=.065;aimRing.visible=true}else aimRing.visible=false
}
view.oncontextmenu=e=>e.preventDefault()
view.onpointerdown=e=>{
if(!panel.hidden||!$('mine').hidden)return
view.setPointerCapture(e.pointerId)
if(!contacts.size)orbiting=e.button===2
contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
if(contacts.size>1){orbiting=true;pinchGap=0}}
view.onpointermove=e=>{
let p=contacts.get(e.pointerId);if(!p)return
let dx=e.clientX-p.x,dy=e.clientY-p.y
if(!orbiting&&Math.hypot(dx,dy)<6)return
orbiting=true;p.x=e.clientX;p.y=e.clientY
if(contacts.size>1){let [a,b]=contacts.values(),d=Math.hypot(a.x-b.x,a.y-b.y);if(pinchGap&&d>5)dolly(zoom*pinchGap/d);pinchGap=d;return}
turnedAt=t;yaw-=dx*.007;pitch=Math.min(1.14,Math.max(.24,pitch+dy*.005));cameraPose()}
view.onpointerup=e=>{if(contacts.delete(e.pointerId)&&!orbiting&&panel.hidden&&$('mine').hidden)pointTo(e)}
view.onlostpointercapture=view.onpointercancel=e=>contacts.delete(e.pointerId)

$('packBtn').onclick=()=>{if(!panel.hidden)return;D.hunt=!D.hunt;started=true;combatGear();save();toast(D.hunt?'Petler ava çıktı':'Petler takipte · Saldırı kapalı')}
$('classBtn').onclick=()=>menu(1)
// Kapılı bosslar (Ruhlar Kıtası, T0-T2, kule) alan saldırılarının arasında yakındakine düz vuruş da yapar (alan döngüsü başına yaklaşık iki); üst seviyelerde sertliği alan saldırısı taşır. AFK zindanda ve Ruhlar Kıtası'nda üç alandan birine, T0-T2 ve kulede çoğuna yakalanır: iksiri varken yaşar, bitince ölür
// Harita bosslarının canı (yaratığın kaç katı; haritaya yeni gelene düşük, ortasından sonra tam), düz vuruşu (kırmızı alanın payı) ve AFK'nın alana yakalanma ihtimali; minibosslar düz vuruşta yaratık kadar vurur
const ZBOSS={hp:[7,12],jab:.45,caught:.5},bossGrow=()=>Math.min(1,1.6*bandAt()),bossHard=()=>lvGap()?foeHard():.85+.6*bossGrow()
const JAB=.15,caught=()=>!dg?ZBOSS.caught:room()&&!room().soul?.85:.35
function jab(e,l,d){e.jab=(e.jab??1)-d;if(e.jab>0||l>2.2||e.cd<.35)return;e.jab=1.4;e.act=0;e.slow=false;if(e.foot)e.foot.lunge=.35;damage(dg?dgHit(JAB/room().hit):e.b?FOEHIT[D.z]*bossHard()*ZBOSS.jab:FOEBITE[D.z]*foeHard())}
let areaHit=false // alan saldırısı ve büyü hasarı: direnç iksiri yalnız bunları azaltır
// Agro: yaratık seni bu uzaklıktan görür. Seviye eşitse elindeki silahın menzili kadar, sen yüksekse kısalır, düşükse uzar.
// Yaratığın seviyesi haritanın aralığıdır (Kurt Geçidi 1-10); aralığın içindeyken eşit sayılır. Vurulan yaratık uzaklığa bakmadan gelir.
const AGRO={least:5.2,up:.55,min:1.8,down:.9,max:16,hit:22,see:5,run:3.6} // en kısa eşit mesafe, seviye başına kısalma ve alt sınır, seviye başına uzama ve üst sınır, evinden ayrılma payı (vurulan, gören), koşu hızı
const foeLevel=()=>Math.max(D.z*10+(D.z?0:1),Math.min((D.z+1)*10,D.lv)),agroBase=()=>Math.max(AGRO.least,arm().far?range():0)
function agroOf(e){let b=Math.max(agroBase(),e.buyu?HEXB.range:0);if(dg||e.b)return b;let k=D.lv-foeLevel();return k>0?Math.max(AGRO.min,b-k*AGRO.up):Math.min(AGRO.max,b-k*AGRO.down)}
// e.mad: 0 sakin, 1 gördü, 2 vuruldu. Evinden çok uzaklaşırsan vazgeçip döner
function agro(e,l){let far=P.distanceTo(e.home),see=agroOf(e);if(!started)return false;if(e.mad&&far>(e.mad>1?AGRO.hit:see+AGRO.see))e.mad=0;if(!e.mad&&l<see&&far<see+1.5&&clearShot(P,e.position))e.mad=1;return !!e.mad}
// uzaktan vurduğun düşman: petler ve nöbetçiler ona koşar
let prey=null,preyAt=-9
function engage(e){if(e){prey=e;preyAt=t}}
const preyNow=()=>arm().far&&prey&&t-preyAt<5&&en.includes(prey)&&dist(prey)<17?prey:null
function mobs(d){

for(let e of en.slice()){let l=dist(e);e.cd-=d;e.flash=(e.flash||0)-d;e.rotation.z=e.flash>.11?.19:0
if(e.warn){e.warn.scale.setScalar(1+(.85-e.cd)*2.4);if(e.cd<=0){let pos=e.warn.position;e.buyu?hexFx(pos,e):slamFx(pos);if(P.distanceTo(pos)<3.25){areaHit=true;damage(dg?dgHit(.27):FOEHIT[D.z]*(e.b?bossHard():foeHard()));areaHit=false}remove(e.warn);e.warn=null;e.cd=2.9}}
else if(agro(e,l)){let open=clearShot(P,e.position);if(dg?e.b&&room():(e.b||e.mini)&&!e.buyu)jab(e,l,d);if((e.b||e.mini)&&l<(e.buyu?HEXB.range:D.z>0?5:3.1)&&e.cd<=0&&open){e.cd=.85;e.warn=ring(S,e.buyu?0xe2b4ff:0xff3d24,1);if(e.buyu)hexStart(e);e.stuck=afk&&bleeds()&&rand()<caught();e.warn.position.copy(D.z>0?P:e.position);e.warn.position.y=.09;let disk=glow(e.warn,e.buyu?0x7a1cff:0xff2100,0,0,0,1,1,1,warnShape);disk.material.transparent=true;disk.material.opacity=.28;disk.material.side=T.DoubleSide}
else if(l>(e.buyu&&open?HEXB.stay:1.32))walk(e,P,d*(l>2.8?Math.max(AGRO.run,Math.min(4,1.6+D.z*.2)):e.b?2.6:Math.min(4,1.6+D.z*.2)));else if(e.cd<=0&&!e.buyu){damage(dg?dgHit(.055):FOEBITE[D.z]*foeHard());e.cd=1.65}}
else if(e.position.distanceTo(e.home)>.15)walk(e,e.home,d*2);bound(e.position);for(let b of en)if(b!=e&&b.position.distanceTo(e.position)<1)e.position.addScaledVector(e.position.clone().sub(b.position).normalize(),d*1.4)
e.bar.rotation.y=yaw-e.rotation.y;e.bar.scale.x=e.hp/e.max;e.legs.forEach((o,i)=>o.rotation.x=started&&l<6&&l>1.25?sin(t*12+i*3)*.62:0)}
}
// Deprem sıçrayışı: 70 ms çöker, hızla yükselir, tepede asılı kalır, son 80 ms'de gittikçe hızlanarak iner (x: başlangıçtan beri geçen süre, değme .41'de)
const leapAt=x=>x<.07?0:x<.2?sin((x-.07)/.13*pi/2):x<.33?1-.05*(x-.2)/.13:Math.max(0,.95*(1-((x-.33)/.08)**2.4))
function update(d){waveTick(d);if(retreat)goHome();if(bossLost>1){bossLost=0;if(inWorld()&&quest().boss)Object.assign(chain(),{i:0,n:0});if(!dg&&(D.boss||inWorld())){go(D.z);toast('Boss ağır geldi · Eşyanı ve puanlarını güçlendir')}}runTime+=d;storm-=d;missiles(d);if(!dest||P.distanceTo(dest)<.22)aimRing.visible=false;aimRing.scale.setScalar(.85+.12*sin(t*8));cd=cd.map(x=>Math.max(0,x-d));spin-=d;dash-=d;rage-=d;hit-=d;regen-=d;combo-=d;shake-=d;petTime-=d
if(blow&&(blow.left-=d)<=d/2)hitNow()
if(wish&&!blow&&spin<=0&&dash<=0){let i=wish;wish=0;attack(i)}
let v=vector(),w=afk?nearest():target,q=w?w.position:dest,old=P.clone()
if(dash>0){P.addScaledVector(dir,d*18);for(let e of en.slice())if(!e.cut&&dist(e)<1.8){e.cut=true;skillHurt(e,power()*SKX[1],1)}}
else if(spin>0){if(spin<.21&&!skillHit){skillHit=true;shake=.19;quakeFx();for(let e of en.slice())if(dist(e)<3.8)skillHurt(e,power()*SKX[2],2)}}
else if(v.length())walk(hero,P.clone().add(v),d*5.6*stride()*haste())
else if(q&&(P.distanceTo(q)>(w?arm().far?range()-.4:Math.min(4.6,range()-.5):.15)||!clearShot(P,q)))walk(hero,lead(P,q),d*5.3*stride()*haste())
if(afk)newLap();followCam(d);if(!dg&&!D.boss)fillRoad()
bound(P)
if(afk){if(D.h<max()*(bleeds()?.75:.6))attack(3);if(v.length()&&!cd[1])attack(1);if(!cd[7]&&D.lv>=30&&w&&dist(w)<9&&clearShot(P,w.position)&&(w.b||w.mini||en.filter(e=>dist(e)<9).length>1))ultimate() // uzun bekleme tek yaratığa harcanmasın
}
if(w&&clearShot(P,w.position)&&dist(w)<range())attack(afk?afkPick():0)
// beklerken basılan vuruş kaybolmaz: süre dolunca çıkar
let down=!!(hold||keys.Space);if(down&&!wasDown)tapAt=runTime;wasDown=down;if(down||!D.role&&runTime-tapAt<.45){let n=strokeNo;attack(0);if(strokeNo!=n)tapAt=-9}
let moving=old.distanceTo(P)>.01
body.position.y=spin>.21?leapAt(.62-spin)*1.56:dash>0?sin(dash/.23*pi)*.6:Math.abs(sin(t*11))*(moving?.12:.018)
body.rotation.y=spin>0?spin>.38?(1-((1-Math.min(1,(spin-.38)/.17))**1.4))*2*pi:0:hit>0&&(D.role==0||D.role==3)?(hit*8-1.1)*(streak==1?-1:1):0;body.rotation.x=dash>0?.64:0;sword.rotation.x=spin>.21?-.6:hit>0?1.73:.78;cape.rotation.x=moving?.94+sin(t*14)*.1:.32
flutter(moving);boots.forEach((o,i)=>o.rotation.x=moving?sin(t*14+i*pi)*.57:0);cape.rotation.z=.06*sin(t*5);atelier.rotation.z=moving?.035*sin(t*14):0
mobs(d);if(regen<=0)D.h=Math.min(max(),D.h+d*max()*REGEN[bleeds()?0:1])
for(let a of loot){a.age+=d;a.position.y=Math.max(0,sin(Math.min(1,a.age*2)*pi))*.77;a.rotation.y=t*4}
companions(d);ghostUpdate(d);dgTick(d);gateTick(d);if(shopWalk&&P.distanceTo(npc.position)<2.2){shopWalk=false;dest=null;menu(7)}


}
function hud(){routeHUD();$('bag').dataset.full=D.stash.length===32?'yes':'no';let b=en.find(e=>e.b&&(D.boss||dg||dist(e)<14));$('portrait').textContent=D.lv;$('info').innerHTML='<span class="hpLine">♥ '+Math.ceil(D.h).toLocaleString('tr')+' / '+max().toLocaleString('tr')+'<b>'+scoreText()+'</b></span><em><i style="width:'+D.h/max()*100+'%"></i></em>'+money();nextHud()
let sel=picking();goal.innerHTML=sel&&(sel!=b||!room()?.floor)?foePlate(sel):b?(b.dummy||bosses[D.z])+'<em><i style="width:'+b.hp/b.max*100+'%"></i></em><small>'+(b.warn?(b.buyu?'Mor':'Kırmızı')+' alandan kaç!':room()?.floor?'⏱ '+clockText(dg.time)+' / '+clockText(TOWRAGE).slice(0,4):'Bölge lideri')+'</small>':'<span style="color:'+tones[danger(D.z)]+'">●</span> <span class="zoneName">'+area[D.z]+'</span>'+(dg?'':'<span class="rank"> · '+levelText(D.z)+'</span>')+' ▾<small>'+(started?inWorld()?questLine():campName(stage())+' · '+(campEnds()[stage()]-D.count)+' kaldı':'Sürükle · Kamera　 Dokun · Yürü')+'</small>'
barHud()}
let clock=new T.Clock(),last=-1
const aura=$('aura'),brush=aura.getContext('2d')
let cacheW=0,cacheH=0
function lightLayer(){if(LITE&&R.isWebGLRenderer){aura.hidden=!D.mine?.core;if(aura.hidden)return} // telefonda tam ekran ışık katmanı yalnız maden çekirdeği varken çizilir
let w=innerWidth,h=innerHeight,g=brush,u=h/(radius*.976)
if(cacheW!=w||cacheH!=h){let r=Math.min(devicePixelRatio,globalThis.phoneRatio?1.5:2);cacheW=w;cacheH=h;aura.width=w*r;aura.height=h*r;aura.style.width=w+"px";aura.style.height=h+"px";g.setTransform(r,0,0,r,0,0)}
g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter'
function dot(x,y,col,r,alpha){
if(x< -r||x>w+r||y< -r||y>h+r)return
let gr=g.createRadialGradient(x,y,0,x,y,r)
gr.addColorStop(0,col);gr.addColorStop(1,col+'00');g.fillStyle=gr;g.globalAlpha=alpha;g.fillRect(x-r,y-r,2*r,2*r)}
if(D.mine?.core){for(let i=0;i<=D.mine.core;i++)for(let j=0;j<9;j++){
let a=t*2.5+i*2*pi/(D.mine.core+1)-j*.055,x=w/2+cos(a)*u*.87,y=h/2+(.36*sin(a)-.56)*u
dot(x,y,'#49f4ff',j?4:16,j?.6-j*.06:.72);if(!j)dot(x,y,'#fffefe',5,1)}g.globalAlpha=1}
function pixel(p,y=0){let a=new V(p.x,y,p.z).project(C);return a.z>1||a.z< -1?[-500,-500]:[(1+a.x)*w/2,(1-a.y)*h/2]}
for(let l of lamps)dot(...pixel(l.userData.home||l.position,1.75),zoneInk[lookZ()],u*1.3,.31+.08*sin(t*12))
for(let {o} of shots)dot(...pixel(o.position,o.position.y),'#'+o.material.color.getHexString(),u*.6,.67)
for(let o of loot)if(o.i)dot(...pixel(o.position,.4),inkOf(o.i),u*.85,.37)
for(let i=0;i<(globalThis.phoneRatio?16:42);i++){
let x=(w*(.5+.5*sin(i*78))+.12*w*sin(i+t*.55)+w)%w,y=(h*1.6+i*57+(lookZ()==3?34:-13)*t)%(h+100)
if(y<0)y+=h+100
dot(x,y-50,zoneInk[lookZ()],2+i%5,.32+.25*sin(t*1.8+i))
}
for(let o of en)if(o.warn)dot(...pixel(o.warn.position),'#ff4313',u*3.3,.32)
let col='#'+new T.Color(roleColor()).getHexString()
if(storm>0||dash>0||hit>.13)dot(w/2,h/2-u*.65,col,u*(storm>0?4:1.3),.27)
if(D.lv>=30&&!cd[7])dot(w/2,h/2,col,u*1.25,.17+.06*sin(t*6))
if(D.role==1)dot(...pixel(new V(P.x-.58*cos(hero.rotation.y),0,P.z+.58*sin(hero.rotation.y)),2.03),col,u*.67,.39)
g.globalAlpha=1;g.globalCompositeOperation='source-over'
g.save();g.font='bold 11px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#09121c';g.fillStyle='#ffe0af'
let mob=en.filter(o=>dist(o)<7).sort((a,b)=>a.position.z-b.position.z)[0]
if(mob){let [x,y]=pixel({x:mob.position.x+(mob.foot?.x||0),z:mob.position.z+(mob.foot?.z||0)},mob.scale.x*(mob.b?2.85:2.28)),label=foeName(mob);g.strokeText(label,x,y);g.fillText(label,x,y)}
g.restore()
}

function frame(){requestAnimationFrame(frame);if(globalThis.skipFrame?.())return;let dt=timeFlow(Math.min(.25,clock.getDelta()));if((!panel.hidden&&last>=0&&!afk)||document.hidden||!$('mine').hidden)return;step(dt)
cameraPose();carryNumbers();shakeView()
if(last!=Math.floor(t*8)){last=Math.floor(t*8);hud();if(npc)npc.visible=!!room()?.em;chores();liveMenu()}R.render(S,C);lightLayer()}
// oyunun bir adımı, çizim yok: ekranda frame, arka planda arkaplan.js çağırır
function step(dt){t+=dt
if(started&&t>=arriving){let n=Math.ceil(dt/.04);for(let i=0;i<n;i++)update(dt/n)}
for(let a of fx.slice()){a.life-=dt;if(a.vel){a.vel.y-=11*dt;a.position.addScaledVector(a.vel,dt)}else{a.material.opacity=Math.max(0,a.life*3.5);a.scale.multiplyScalar(1+dt*.42)}if(a.life<=0){remove(a);fx.splice(fx.indexOf(a),1)}}
lamps.forEach((l,i)=>{l.intensity=15+sin(t*13+i)*2;flames[i].scale.y=.84+sin(t*12+i)*.14})
for(let i=1;i<points.length;i+=3){points[i]=(points[i]+dt*(lookZ()==3?-1:.36)+6)%6;points[i-1]-=36*Math.round((points[i-1]-P.x)/36);points[i+1]-=36*Math.round((points[i+1]-P.z)/36)};sparks.attributes.position.needsUpdate=true}
function chores(){recommend();autoQuest();checkTasks()}
if(!dg){D.count=0;D.boss=false}wave()
$('tasks').onclick=()=>menu(3);$('navigate').onclick=followTrail;goal.onclick=()=>{if(panel.hidden)menu(dg?5:4)}
// Oyunu başlatır. Son dosya (acilis.js) çağırır: nöbet raporu ve ilk kare, sonraki dosyalardaki işlevleri de kullanır
function begin(){try{off()}catch(e){console.error('Nöbet raporu açılamadı',e)}
frame()
setInterval(()=>{if(document.hidden)return;D.bank+=rate()/60;if(!panel.hidden&&tab==2&&$('collectCash')){$('collectCash').textContent='Topla '+Math.floor(D.bank);$('collectCash').disabled=D.bank<1}if(Date.now()-D.stamp>5000)save()},1000)
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(away.start())return;if(asking&&afk)closeMenu();leave()}else{clock.getDelta();if(away.stop())return;if($('mine').hidden)off();else save()}})
window.addEventListener('pagehide',()=>{if(!document.hidden||away.on)leave()})}
function leave(){if(loot.length)undoSale=null;for(let a of loot){storeLoot(a);remove(a)}loot=[];save();hold=false;joy=[0,0];keys={}}
function makeRenderer(){
let canvas=document.createElement('canvas')
if(canvas.getContext('webgl2',{antialias:true}))try{return new T.WebGLRenderer({canvas,antialias:!LITE,powerPreference:LITE?'default':'high-performance'})}catch{}
canvas=document.createElement('canvas')
let g=canvas.getContext('2d'),ratio=1,lastBiome=-1,back=document.createElement('canvas'),bg=back.getContext('2d')
back.width=2200;back.height=1556
function floor(){
lastBiome=lookZ()
bg.drawImage(groundMat.map.image,0,0,2560,2560,0,0,2200,1556)
bg.fillStyle=['#0b362c99','#61392099','#431d1daa','#b6dfed88','#241e32aa'][Math.min(4,lookZ())].slice(0,7)+"33";bg.fillRect(0,0,2200,1556)
for(let k=0;k<750;k++){let x=rand()*2200,y=rand()*1556
bg.fillStyle=k%2?'#162c3044':'#ebe4bb1f';bg.beginPath();bg.ellipse(x,y,2+rand()*14,1+rand()*4,0,0,7);bg.fill()}
let list=Object.values(batches).flat().sort((a,b)=>a.position.z-b.position.z||a.position.y-b.position.y)
for(let o of list){let {x,y,z}=o.position;x=1100+x*44;let h=o.scale.y*31,w=o.scale.x*44;y=778+(z-y)*31.12
bg.fillStyle=o.material.color.getStyle();bg.beginPath();if(o.geometry===cone){bg.moveTo(x,y-h/2);bg.lineTo(x-w/2,y+h/2);bg.lineTo(x+w/2,y+h/2);bg.fill();bg.fillStyle='#08152244';bg.beginPath();bg.moveTo(x,y-h/2);bg.lineTo(x,y+h/2);bg.lineTo(x+w/2,y+h/2)}
else if(o.geometry===rock)bg.ellipse(x,y,w/2,h/2+6,0,0,7)
else bg.rect(x-w/2,y-h/2,w,h);bg.fill()}}
return {domElement:canvas,setPixelRatio(r){ratio=r},setSize(w,h){canvas.width=w*ratio;canvas.height=h*ratio;canvas.style.width=w+'px';canvas.style.height=h+'px'},render(scene,cam){
if(lookZ()!=lastBiome||back.tex!==groundMat.map){floor();back.tex=groundMat.map}
cam.updateMatrixWorld();scene.updateMatrixWorld()
let cx=canvas.width/2,cy=canvas.height/2,f=cam.projectionMatrix.elements[5]*cy,k=f/radius,unit=k
let mat=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),m0=cam.matrixWorld.elements
g.fillStyle=S.fog.color.getStyle();g.fillRect(0,0,cx*2,cy*2)
let step=Math.max(2,Math.ceil(canvas.height/340))
for(let y=0;y<canvas.height;y+=step){
let v=(cy-y)/f,den=m0[6]-v*m0[5];if(den<=.001)continue
let d=m0[13]/den;if(d>radius+24)continue
let x=m0[12]+d*(v*m0[4]-m0[8]),z=m0[14]+d*(v*m0[6]-m0[10]),a=f/d
g.save();g.beginPath();g.rect(0,y,canvas.width,step+.5);g.clip()
g.translate(cx,y);g.rotate(Math.atan2(-m0[2],m0[0]));if(dg)g.drawImage(back,(-25-x)*a,(-25-z)*a,50*a,50*a);else{let I=Math.round(x/50),J=Math.round(z/50);for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++){g.save();g.translate((i*50-x)*a,(j*50-z)*a);g.scale(i%2?-1:1,j%2?-1:1);g.drawImage(back,-25*a,-25*a,50*a,50*a);g.restore()}};g.restore()}
let faces=[]

scene.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||o==ground)return;for(let parent=o;parent;parent=parent.parent)if(!parent.visible)return
let pos=o.geometry.attributes.position,idx=o.geometry.index?.array,m=new T.Matrix4().multiplyMatrices(mat,o.matrixWorld).elements,vs=[]
if(m[15]<.2||Math.abs(m[12])>m[15]+4||Math.abs(m[13])>m[15]+4)return
for(let j=0;j<pos.count;j++){let x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j),d=m[3]*x+m[7]*y+m[11]*z+m[15];if(d<.14)return
vs.push([cx*(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/d),cy*(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/d),-d])}
let color=o.material.color.getStyle()
for(let j=0;j<(idx?idx.length:vs.length);j+=3){let a=vs[idx?idx[j]:j],b=vs[idx?idx[j+1]:j+1],c=vs[idx?idx[j+2]:j+2],dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],cross=dx*ey-dy*ex
if(cross>=0&&o.material.side!==2)continue
let light=0;if(!o.material.isMeshBasicMaterial){let dz=(b[2]-a[2])*k,ez=(c[2]-a[2])*k,nx=dy*ez-dz*ey,ny=dz*ex-dx*ez;light=.31-.34*(nx*.5+ny*.7-cross*.5)/(Math.hypot(nx,ny,cross)||1)}
faces.push([(a[2]+b[2]+c[2])/3,a,b,c,color,light,o.material.opacity])}})
faces.sort((a,b)=>a[0]-b[0]);g.lineWidth=.55
for(let [,a,b,c,color,light,opacity] of faces){g.globalAlpha=opacity;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();g.fillStyle=g.strokeStyle=color;g.fill();g.stroke();if(light>0){g.fillStyle='#061226';g.globalAlpha=light;g.fill()}}
g.globalAlpha=1;let shade=g.createRadialGradient(cx,cy,Math.min(cx,cy)*.58,cx,cy,Math.hypot(cx,cy));shade.addColorStop(0,'#07111d00');shade.addColorStop(1,'#06101cd0');g.fillStyle=shade;g.fillRect(0,0,canvas.width,canvas.height);g.fillStyle=dust.material.color.getStyle()
}}
}
globalThis.terrainArt=new Image();terrainArt.onload=()=>scenery();terrainArt.src='atlas.webp'
$('next').onclick=()=>{if(panel.hidden)menu(4)};$('dgBtn').onclick=()=>{atGate='';menu(5)};$('dgTip').onclick=dgOffer;$('ghBtn').onclick=()=>menu(6);$('mapBtn').onclick=()=>openMap();buildNpc();syncGhosts()
