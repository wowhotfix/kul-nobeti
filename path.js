// Bölge yolu: başlangıçtan bossa kıvrılan patika, yol üstü kamplar ve çevresi. Zindanlar eski küçük alanı kullanır.
const HALF=7.5 // yolun iki yanında yürünebilen genişlik
let way=[],wild=null,wildKey='',ribbon=null
// ara noktalar: 0 başlangıç, 1-4 kamplar, 5 boss
function layRoute(){let side=D.z%2?-1:1,z=0;trail=[new V()]
for(let i=1;i<5;i++){z-=11.5+sin(i*17+D.z*5);trail.push(new V((i%2?side:-side)*(4.6+.9*sin(i*31+D.z*7)),0,z))}
trail.push(new V(0,0,z-12.5))
way=[{x:0,z:0,s:0}]
for(let i=0;i<5;i++)for(let k=1;k<=12;k++){let u=k/12,e=u*u*(3-2*u),a=trail[i],b=trail[i+1],x=a.x+(b.x-a.x)*e,y=a.z+(b.z-a.z)*u,l=way.at(-1);way.push({x,z:y,s:l.s+Math.hypot(x-l.x,y-l.z)})}
obstacles=[]
for(let i=0;i<5;i++)for(let far of i>2?[1,0]:[0]){let p=beside(i,far?4.6:-4.6);obstacles.push({x:p.x,z:p.z,r:1.22+i%3*.25,id:(i+far*2)%5})}}
// i. ara yolun ortasından yana kaydır; artı taraf ilerisi (kapılar orada, yüzü oyuncuya dönük)
function beside(i,off,at=.5){let a=trail[i],b=trail[i+1],q=way[Math.round((i+at)*12)],x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z),k=x>0?1:-1
return new V(q.x+k*z/l*off,0,q.z-k*x/l*off)}
function project(p){let best={d:1e9};for(let i=1;i<way.length;i++){let a=way[i-1],b=way[i],x=b.x-a.x,z=b.z-a.z,u=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z))),qx=a.x+x*u,qz=a.z+z*u,d=Math.hypot(p.x-qx,p.z-qz)
if(d<best.d)best={d,x:qx,z:qz,s:a.s+(b.s-a.s)*u}}return best}
function along(s){let i=way.findIndex(q=>q.s>=s);if(i<0)i=way.length-1;if(!i)return new V();let a=way[i-1],b=way[i],u=Math.max(0,(s-a.s)/(b.s-a.s));return new V(a.x+(b.x-a.x)*u,0,a.z+(b.z-a.z)*u)}
function keepNear(p){let q=project(p);if(q.d>HALF){p.x=q.x+(p.x-q.x)*HALF/q.d;p.z=q.z+(p.z-q.z)*HALF/q.d}}
// uzak hedefe kuş uçuşu değil, patikayı izleyerek gidilir
function lead(p,q){if(dg)return q;let a=project(p).s,b=project(q).s;return Math.abs(b-a)<8?q:along(a+Math.sign(b-a)*4)}
// yakında düşman yokken koşulur; uzun yol avı yavaşlatmasın
const stride=()=>dg||en.some(e=>dist(e)<8)?1:2.4
// AFK'da boss kesilip ganimet toplanınca yeni tur başlangıçtan açılır; geri dönüş yolu avı yavaşlatmasın
function newLap(){if(dg||D.boss||D.count||loot.length||project(P).s<way.at(-1).s*.6)return;burst(P,0x6dffb0,1.6);P.set(0,0,0);pets.forEach((o,i)=>o.position.set(i-1,0,1));burst(P,0x6dffb0,1.6)}
function plant(){let list=[],masks=[];for(let arr of Object.values(batches)){let o=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);arr.forEach((a,i)=>{a.updateMatrix();o.setMatrixAt(i,a.matrix)});S.add(o);list.push(o)
if(arr.some(a=>a.position.y>.65))masks.push({mesh:o,list:arr.map((a,i)=>[i,a]).filter(([,a])=>a.position.y>.45)})}batches={};return {list,masks}}
function growWild(){if(wildKey===D.z)return;wildKey=D.z;for(let o of wild?.list||[]){S.remove(o);o.dispose()}
let end=trail[5].z
for(let i=0;i<3600;i++){let x=rand()*54-27,z=22+rand()*(end-48),r=project({x,z}).d,s=.6+rand()
if(r>10&&i%3==0){part(null,0x45322a,x,1,z,.4,2,.4);for(let j=0;j<3;j++)part(null,[0x102e2e,0x174036,0x235346][j],x,(1.38+j*.81)*s,z,(3-j*.6)*s,2.7*s,(3-j*.6)*s,cone)}
else if(r>2.4&&i%8==0)part(null,0x566469,x,-.2,z,s,.68*s,s,rock).rotation.y=i
else if(r>2&&r<15)for(let j=-1;j<=1;j++)part(null,i%7?0x516e4b:0xb3a269,x+j*.1,.09,z,.11,.18+rand()*.32,.09,cone).rotation.z=-j*.42}
for(let j=0;j<12;j++){let boss=j<7,a=boss?(j-3)*.52:pi+(j-9)*.6,x=sin(a)*9.2,z=(boss?end:0)-cos(a)*9.2
for(let i=0;i<5;i++)part(null,i%2?0x4b565c:0x687170,x,.3+i*.6,z,i==0||i==4?1.5:1,.59,i==0||i==4?1.5:1).rotation.y=a
part(null,0x902927,x,2.15,z+.58,.76,1.55,.12)}
wild=plant()}
function pathSkin(){let c=document.createElement('canvas');c.width=256;c.height=512;let g=c.getContext('2d')
for(let i=0;i<5200;i++){let u=(rand()+rand()+rand())/3,y=rand()*512;g.globalAlpha=.16+rand()*.3;g.fillStyle=i%5?'#fff':'#8a8a8a';for(let o of [-512,0,512]){g.beginPath();g.ellipse(18+u*220,y+o,5+rand()*9,3+rand()*6,rand()*3,0,7);g.fill()}}
let x=new T.CanvasTexture(c);x.wrapT=T.RepeatWrapping;x.anisotropy=4;x.colorSpace=T.SRGBColorSpace;return x}
function layRibbon(tone){ribbon??=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({map:pathSkin(),transparent:true,depthWrite:false,roughness:.95,side:T.DoubleSide}))
let pos=[],nor=[],uv=[],idx=[];way.forEach((q,i)=>{let a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)],x=b.x-a.x,z=b.z-a.z,l=Math.hypot(x,z)
for(let s of [-1,1]){pos.push(q.x-z/l*s*2.1,.014,q.z+x/l*s*2.1);nor.push(0,1,0);uv.push((s+1)/2,q.s/8)}if(i){let k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}})
let g=ribbon.geometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();ribbon.material.color.set(tone);S.add(ribbon)}
// kamp ateşi, kütükler ve çadır
function pitchCamps(tone){for(let i=1;i<5;i++){let k=trail[i].x>0?1:-1,o=group(land,trail[i].x+k*2.7,0,trail[i].z-1.2)
for(let j=0;j<6;j++)part(o,0x5b6266,sin(j*1.047)*.55,.08,cos(j*1.047)*.55,.3,.24,.3,rock)
part(o,0x4a3020,0,.16,0,.9,.15,.17).rotation.y=.7;part(o,0x4a3020,0,.2,0,.9,.15,.17).rotation.y=-.7;glow(o,0xff8a2a,0,.5,0,.38,.75,.38,cone);glow(o,0xffd76a,0,.4,0,.2,.45,.2,cone)
let e=group(land,trail[i].x+k*4.7,0,trail[i].z-2.6);part(e,0x7a6347,0,1,0,2.7,2,2.7,cone);part(e,0x2a2119,-k*.55,.55,.75,.6,1.1,.5,cone);glow(e,tone,0,2.1,0,.17,.3,.17,rock)}}
// zindana girince eski alan, bölgede yol görünür
function dressLand(theme){let open=!dg;arena.list.forEach(o=>o.visible=!open);if(open){growWild();layRibbon(theme[2]);pitchCamps(theme[3])}else ribbon?.removeFromParent()
wild?.list.forEach(o=>o.visible=open);screens=open?wild.masks:arena.masks}
