// Bölge yolu: başlangıçtan bossa kıvrılan patika, yol üstü kamplar ve çevresi. Zindanlar eski küçük alanı kullanır.
const HALF=7.5 // yolun iki yanında yürünebilen genişlik
let way=[],stops=[],slots0=[],nextSlot=0,wild=null,wildKey='',ribbon=null
// yolun boyu ve kamp sayısı: trail[0] başlangıç, 1..CAMPS kamplar, sonuncusu boss
// openWorld: dunya.js'in büyük haritası açık mı; açıkken yolun boyu haritadan gelir
let openWorld=false,ROAD=204
// kamp sayısı eski yolda 8, büyük haritanın her ayağında 3; campShift ayağın ilk kampının türü
let CAMPS=8,campShift=0
const FIRST=24
// her bölgenin yol şekli: [yön derecesi (0 ileri, 90 sağ, -90 sol), düz gidilen pay]. Yön hep 0'da biter; ters yöne dönen iki kol arasında pay en az 10 olsun ki kollar yaklaşmasın
const SHAPES=[
[[0,5],[42,8],[-42,14],[38,9],[90,20],[0,14],[-48,14],[0,4]],
[[0,8],[-90,20],[0,12],[45,10],[-35,12],[90,24],[0,8]],
[[0,4],[-45,12],[45,16],[-45,14],[-90,16],[0,20],[50,10],[0,4]],
[[0,8],[90,22],[0,16],[-90,34],[0,16],[40,8],[0,4]],
[[0,4],[50,12],[0,6],[-90,26],[-20,14],[48,16],[-40,12],[0,4]],
[[0,6],[-40,10],[40,10],[90,22],[0,18],[-90,18],[-35,8],[0,6]]]
const BEND=8 // dönüş yarıçapı
function layRoute(){ROAD=204;CAMPS=8;let list=SHAPES[D.z]||SHAPES[0],arc=0,run=0,h=0
for(let [a,n] of list){arc+=Math.abs(a-h)*pi/180*BEND;run+=n;h=a}
let k=(ROAD-arc)/run,x=0,z=0,s=0;h=0;way=[{x,z,s,h}]
let go2=(len,to)=>{let n=Math.ceil(len),from=h;for(let i=1;i<=n;i++){let mid=from+(to-from)*(i-.5)/n;x+=sin(mid)*len/n;z-=cos(mid)*len/n;s+=len/n;h=from+(to-from)*i/n;way.push({x,z,s,h})}}
for(let [a,n] of list){a*=pi/180;if(a!=h)go2(Math.abs(a-h)*BEND,a);go2(n*k,a)}
stops=[0];for(let i=0;i<CAMPS;i++)stops.push(FIRST+i*(ROAD-FIRST)/CAMPS);stops.push(ROAD)
trail=stops.map(along);obstacles=[];placeFoes()
for(let i=0;i<=CAMPS;i++)for(let far of i%3==2?[1,0]:[0]){let p=beside(i,far?4.6:-4.6);obstacles.push({x:p.x,z:p.z,r:1.22+i%3*.25,id:(i+far*2)%5})}}
// uzun yolda av seyrekleşir; tecrübe, altın ve eşya bu katsayıyla eski kazancı korur (AFK'da ölçüldü)
// büyük haritada tur uzun olduğu için av da boss da seyrek gelir; fark burada ve bossWorth'te kapanır
// beceriler hafifleyince yaratık geç ölür; seviye, altın ve eşya kazanma hızı aynı kalsın diye av başına kazanç harita harita arttı
const KILLPAY=[1.25,1.2,1.22,1.32,1.25,1.35]
const roadPay=()=>dg?1:(KILLPAY[D.z]??1)*(1.29+D.lv/900)*toughPay()*(inWorld()?(1+.031*Math.min(14,D.lv-1-D.z*10))*(D.z<ASHZ?1-.04*D.z:.96+.03*(D.z-ASHZ)):1),bossWorth=()=>inWorld()?2.4:1,bossWins=()=>inWorld()?[2,3,4,4,4,4][D.z]:1 // ayak eski turun iki katı sürer, bossu iki zafer sayılır
const heading=s=>(way.find(q=>q.s>=s)||way.at(-1)).h
// i. ara yolun ortasından yana kaydır; artı taraf ilerisi (kapılar orada, yüzü oyuncuya dönük)
function beside(i,off,at=.5){let s=stops[i]+(stops[i+1]-stops[i])*at,q=along(s),h=heading(s),k=sin(h)>.01?-1:1
return new V(q.x+k*cos(h)*off,0,q.z+k*sin(h)*off)}
// kamp yerleşimi: x yolun dışına (dönüşün dış yanına), z yolun gerisine doğru
function campSpot(i,x,z){let s=stops[i],h=heading(s),turn=heading(s+6)-heading(s-6),k=Math.abs(turn)<.1?(i%2?1:-1):turn>0?-1:1,o=group(land,trail[i].x+cos(h)*k*x-sin(h)*z,0,trail[i].z+sin(h)*k*x+cos(h)*z);o.rotation.y=-h;o.side=k;return o}
// yol boyunca rastgele yer; iki uçtan da biraz taşar
function roadside(){let s=rand()*(ROAD+36)-17,off=rand()*40-20,q=along(Math.max(0,Math.min(ROAD,s))),h=heading(s);return{x:q.x+cos(h)*off,z:q.z+sin(h)*off+(s<0?-s:s>ROAD?ROAD-s:0)}}
// Düşman yerleri: her kampta 2-3, kampların arasındaki yolda ikişer düşman. LANDENDS: her kampın sonundaki toplam av, sonuncusu boss
let LANDENDS=[]
function placeFoes(){slots0=[];LANDENDS=[];for(let i=0;i<=CAMPS;i++){let gap=stops[i+1]-stops[i]
for(let k=0;k<2;k++){let s=stops[i]+gap*(k?.7:.38),q=along(s),h=heading(s),off=((i+k)%2?1:-1)*1.3;slots0.push({s,camp:(i+k)%3==2?3:1,at:new V(q.x+cos(h)*off,0,q.z+sin(h)*off)})}
if(i<CAMPS)for(let k=0;k<(i%2?2:3);k++)slots0.push({s:stops[i+1],camp:i%4,at:trail[i+1].clone().add(new V(sin(k*2.1)*1.1,0,cos(k*2.1)*1.1))})
if(i<CAMPS-1)LANDENDS.push(slots0.length)}
LANDENDS.push(slots0.length,slots0.length+1)
// eski kısa yolda da bölgenin kendi yaratıkları çıkar
if(TUR[D.z]){let c=0,seen=-1;for(let q of slots0){while(c<CAMPS&&q.s>stops[c+1]+.1)c++;q.tur=turOf(D.z,c);q.camp=q.tur.look?1:0;if(c>4&&c<CAMPS&&q.s==stops[c+1]&&seen!=c){seen=c;q.mini=true}}}}
// yalnız sisin içinden görünecek kadar yakındaki düşmanlar doğar
const sight=()=>(LITE?27:33)+(inWorld()?LITE?8:14:0)
// büyük harita ilk WORLDZ bölgeyi içine alır (Sv. 1-60); her bölge haritanın kendi yollarıdır (dunya.js BANDS). lookZ: ışık, hava ve süs hangi bölgeninki
// iki büyük harita var: 0 (Sv. 1-40, dunya/kurt.json) ve 1 (Sv. 41-60 kül diyarı, dunya/kul.json). ASHZ: ikincinin ilk bölgesi. Aralarındaki geçit iki yöne de açılır
const WORLDZ=6,ASHZ=4,worldNo=(z=D.z)=>+(z>=ASHZ),inWorld=()=>openWorld&&!dg&&D.z<WORLDZ,inAsh=()=>inWorld()&&!!worldNo(),lookZ=()=>inWorld()?worldNo()*ASHZ:D.z,nextZ=()=>inWorld()?worldNo()?ASHZ-1:ASHZ:D.z+1
let slotNow=null
function fillRoad(){let foes=en.filter(e=>!e.b).length;if(!foes)nextSlot=D.count
let s=project(P).s;if(!D.count&&s>ROAD*.6)s=0
while(nextSlot<slots0.length&&(!foes||slots0[nextSlot].s<s+sight())){slotNow=slots0[nextSlot++];spawn(false,true);en.at(-1).s=slotNow.s;foes++}}
// ölünce ya da zindandan dönünce sıradaki düşmanın gerisinde, kampın dışında başlanır
function restSpot(){let s=D.boss?ROAD:Math.min(slots0[D.count]?.s??ROAD,...en.map(e=>e.s??ROAD));s-=16;for(let q of stops)if(q&&Math.abs(s-q)<6)s=q-7;return along(Math.max(0,s))}
function project(p){let best={d:1e9};for(let i=1;i<way.length;i++){let a=way[i-1],b=way[i],x=b.x-a.x,z=b.z-a.z,u=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z))),qx=a.x+x*u,qz=a.z+z*u,d=Math.hypot(p.x-qx,p.z-qz)
if(d<best.d)best={d,x:qx,z:qz,s:a.s+(b.s-a.s)*u}}return best}
function along(s){let i=way.findIndex(q=>q.s>=s);if(i<0)i=way.length-1;if(!i)return new V(way[0].x,0,way[0].z);let a=way[i-1],b=way[i],u=Math.max(0,(s-a.s)/(b.s-a.s));return new V(a.x+(b.x-a.x)*u,0,a.z+(b.z-a.z)*u)}
function keepNear(p){let q=project(p);if(q.d>HALF){p.x=q.x+(p.x-q.x)*HALF/q.d;p.z=q.z+(p.z-q.z)*HALF/q.d}}
// uzak hedefe kuş uçuşu değil, patikayı izleyerek gidilir
function lead(p,q){if(dg)return q;let a=project(p).s,b=project(q).s;return Math.abs(b-a)<8?q:along(a+Math.sign(b-a)*4)}
// yakında düşman yokken biraz hızlı koşulur; son vuruştan (verilen ya da yenen) FREE.after saniye sonra yürüyüş FREE.gain kadar hızlanır, ilk vuruşta normale döner
const FREE={after:3,gain:.5,ease:.7}
let lastHit=-9
const freeRun=()=>1+FREE.gain*Math.max(0,Math.min(1,(t-lastHit-FREE.after)/FREE.ease))
const stride=()=>{let s=(dg||en.some(e=>dist(e)<8)?1:1.3)*freeRun();return globalThis.horseStride?.(s)??s} // at.js binekte artırır
// AFK'da boss kesilip ganimet toplanınca yeni tur başlangıçtan açılır; geri dönüş yolu avı yavaşlatmasın
function newLap(){if(dg||D.boss||D.count||loot.length||project(P).s<ROAD*.6)return;roadStart()}
function roadStart(){for(let a of loot)pickup(a);loot=[];dest=target=null;burst(P,0x6dffb0,1.6);P.set(0,0,0);yaw=0;pets.forEach((o,i)=>o.position.set(i-1,0,1));burst(P,0x6dffb0,1.6)}
// yol dönünce kamera da yumuşakça döner; elle çevrilirse 6 saniye karışmaz
let turnedAt=-9
function followCam(d){if(dg||t-turnedAt<6||!afk&&(vector().length()||!dest&&!target))return
let s=project(P).s,want=-heading(Math.min(ROAD,s+5))*(inWorld()?1:.7),gap=Math.atan2(sin(want-yaw),cos(want-yaw));yaw+=gap*Math.min(1,d*1.1)}
function plant(){let list=[],masks=[];for(let arr of Object.values(batches)){let o=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);arr.forEach((a,i)=>{a.updateMatrix();o.setMatrixAt(i,a.matrix)});S.add(o);list.push(o)
if(arr.some(a=>a.position.y>.65))masks.push({mesh:o,list:arr.map((a,i)=>[i,a]).filter(([,a])=>a.position.y>.45)})}batches={};return {list,masks}}
function growWild(){if(wildKey===lookZ())return;wildKey=lookZ();for(let o of wild?.list||[]){S.remove(o);o.dispose()}
let end=trail.at(-1)
for(let i=0;i<3600;i++){let {x,z}=roadside(),r=project({x,z}).d,s=.6+rand()
if(r>10&&i%3==0){part(null,0x45322a,x,1,z,.4,2,.4);for(let j=0;j<3;j++)part(null,[0x102e2e,0x174036,0x235346][j],x,(1.38+j*.81)*s,z,(3-j*.6)*s,2.7*s,(3-j*.6)*s,cone)}
else if(r>2.4&&i%8==0)part(null,0x566469,x,-.2,z,s,.68*s,s,rock).rotation.y=i
else if(r>2&&r<15)for(let j=-1;j<=1;j++)part(null,i%7?0x516e4b:0xb3a269,x+j*.1,.09,z,.11,.18+rand()*.32,.09,cone).rotation.z=-j*.42}
for(let j=0;j<12;j++){let boss=j<7,a=boss?(j-3)*.52:pi+(j-9)*.6,x=(boss?end.x:0)+sin(a)*9.2,z=(boss?end.z:0)-cos(a)*9.2
for(let i=0;i<5;i++)part(null,i%2?0x4b565c:0x687170,x,.3+i*.6,z,i==0||i==4?1.5:1,.59,i==0||i==4?1.5:1).rotation.y=a
part(null,0x902927,x,2.15,z+.58,.76,1.55,.12)}
wild=plant()}
function pathSkin(){let c=document.createElement('canvas');c.width=256;c.height=512;let g=c.getContext('2d')
for(let i=0;i<5200;i++){let u=(rand()+rand()+rand())/3,y=rand()*512;g.globalAlpha=.16+rand()*.3;g.fillStyle=i%5?'#fff':'#8a8a8a';for(let o of [-512,0,512]){g.beginPath();g.ellipse(18+u*220,y+o,5+rand()*9,3+rand()*6,rand()*3,0,7);g.fill()}}
let x=new T.CanvasTexture(c);x.wrapT=T.RepeatWrapping;x.anisotropy=4;x.colorSpace=T.SRGBColorSpace;return x}
function layRibbon(tone){ribbon??=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({map:pathSkin(),transparent:true,depthWrite:false,side:T.DoubleSide}))
let pos=[],nor=[],uv=[],idx=[];way.forEach((q,i)=>{let a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)],x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)
for(let s of [-1,1]){pos.push(q.x-z/l*s*2.1,.014,q.z+x/l*s*2.1);nor.push(0,1,0);uv.push((s+1)/2,q.s/8)}if(i){let k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}})
let g=ribbon.geometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();ribbon.material.color.set(tone);S.add(ribbon)}
// kamp ateşi, kütükler ve çadır
function pitchCamps(tone){for(let i=1;i<=CAMPS;i++){let o=campSpot(i,2.7,-1.2),k=o.side
for(let j=0;j<6;j++)part(o,0x5b6266,sin(j*1.047)*.55,.08,cos(j*1.047)*.55,.3,.24,.3,rock)
part(o,0x4a3020,0,.16,0,.9,.15,.17).rotation.y=.7;part(o,0x4a3020,0,.2,0,.9,.15,.17).rotation.y=-.7;glow(o,0xff8a2a,0,.5,0,.38,.75,.38,cone);glow(o,0xffd76a,0,.4,0,.2,.45,.2,cone)
if(globalThis.pitchTent){pitchTent(campSpot(i,5.3,-3.6),-k*2.6,2.4);continue}
let e=campSpot(i,4.7,-2.6);part(e,0x7a6347,0,1,0,2.7,2,2.7,cone);part(e,0x2a2119,-k*.55,.55,.75,.6,1.1,.5,cone);part(e,0x4a3020,0,2.12,0,.05,.42,.05)}}
// zindana girince eski alan, bölgede yol görünür
function dressLand(theme){let open=!dg;arena.list.forEach(o=>o.visible=!open);if(open){growWild();layRibbon(theme[2]);pitchCamps(theme[3])}else ribbon?.removeFromParent()
wild?.list.forEach(o=>o.visible=open);screens=open?wild.masks:arena.masks}
