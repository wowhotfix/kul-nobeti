// Düşman ayakları: darbede geri adım atar, sendeler, yeniden sokulur; dövüşürken yerinde durmaz, kahramanın çevresinde adımlar, ısırırken atılır.
// Yalnız görüntüdür: düşmanın hesaplardaki yeri, menzili, saldırı sırası ve canı değişmez, hasar dengesi ve AFK hızı aynı kalır.
// Savaş mesafesi: düşman, silahın kesen ağzının gövdesine değdiği uzaklıkta durur; kalabalık kahramanın çevresine dağılır. Değerler modelin gerçek ölçülerinden çıkar.
{const SLIDE=9,near=2.8,HEROR=.42,room=new T.Box3
// ön: gövdenin öne uzanan payı, yan: yarı genişlik (m); ilk karede modelden ölçülür
function sizeOf(e){let k=(e.rig?e.kind:'kurt')+e.scale.x;if(e.size?.k===k)return e.size;let y=e.rotation.y,vis=o=>{for(;o&&o!=e;o=o.parent)if(!o.visible)return false;return true};e.rotation.y=0;e.updateMatrixWorld(true);room.makeEmpty();e.traverse(o=>{if(o.isMesh&&o!=e.bar&&o.parent!=e.bar&&!/Ring|Circle|Plane/.test(o.geometry.type)&&vis(o)){o.geometry.boundingBox||o.geometry.computeBoundingBox();room.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});e.rotation.y=y;e.updateMatrixWorld(true)
let p=e.position,high=room.max.y-p.y,front=room.max.z-p.z,side=Math.min((room.max.x-room.min.x)/2,high*.3);return e.size={k,high,front:Math.min(2.2,Math.max(.3,front)),side:Math.max(.32,side)}}
// bodyRadius, minimumSeparation, preferredCombatDistance: hepsi bu düşman ve eldeki silah için
function standOf(e){let z=sizeOf(e),long=!e.rig||e.kind=='dragon',body=long?z.front*.82:Math.min(z.front,z.high*.24),least=HEROR+body+.18,reach=weaponReach();return{body,least,want:Math.min(e.b||long?3.1:2.45,Math.max(least,reach+Math.max(0,body-.42)*(long?1.1:.8)))}}
// görünen yerler: gövdeler iç içe girmez, yakın olan yan boşluğa kayar, arkada kalan açık yer arar
function spread(d){let list=en.filter(e=>e.foot&&e.foot.r<4.6&&!e.dummy);for(let e of list)e.foot.pushA=e.foot.pushR=0
for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){let a=list[i],b=list[j],f=a.foot,g=b.foot,x=b.position.x+g.x-a.position.x-f.x,z=b.position.z+g.z-a.position.z-f.z,need=a.size.side+b.size.side+.12,l=Math.hypot(x,z);if(l>=need)continue
let over=(need-l)/need,da=Math.atan2(sin(g.a-f.a),Math.cos(g.a-f.a)),s=da||((a.id^b.id)&1?1:-1),w=Math.sign(s)*over*4.5/Math.max(1.2,Math.min(f.r,g.r)),fa=a==target?.2:1,fb=b==target?.2:1;f.pushA-=w*fa;g.pushA+=w*fb;let far=f.r>g.r+.05?f:g.r>f.r+.05?g:null;if(far)far.pushR+=over*2.2}
for(let e of list){let f=e.foot;f.da=Math.max(-.75,Math.min(.75,(f.da+f.pushA*d)*Math.exp(-d*.55)));f.row=Math.min(1.1,(f.row+f.pushR*d)*Math.exp(-d*.8))}}
function space(e,d,l){let f=e.foot,s=e.stand;let l1=l;f.l1=f.l1===undefined||Math.abs(l-f.l1)>.4?l:f.l1+(l-f.l1)*Math.min(1,d*10);l=f.l0=f.l0===undefined||Math.abs(l1-f.l0)>.6?l1:f.l0+(f.l1-f.l0)*Math.min(1,d*10); // uzaklık ve yön iki kez yumuşatılır
let key=weaponReach()+e.scale.x*100+(e.rig?1e4:0);if(!s||s.key!==key){s=e.stand=standOf(e);s.key=key}
let busy=started&&(swingOn||combo>-1.5||t-combatTime<3),want=busy?s.want+f.odd*.14+f.row:s.least+f.row*.5,x=Math.max(0,Math.min(1,l-want+.5)),r=l<want+.5?want+.5*x*x:l
if(l>.25){let a=Math.atan2(e.position.x-P.x,e.position.z-P.z);let near_=(q,to,k)=>q===undefined?to:q+Math.atan2(sin(to-q),Math.cos(to-q))*Math.min(1,k);f.a1=near_(f.a1,a,d*8);f.a0=near_(f.a0,f.a1,d*8)}f.a=(f.a0??0)+f.da*Math.max(0,Math.min(1,(4.2-l)/1.4))
let gx=0,gz=0;if(l<6&&started&&!e.warn||f.near&&l<6){gx=P.x+sin(f.a)*r-e.position.x;gz=P.z+Math.cos(f.a)*r-e.position.z;f.near=true;let m=Math.hypot(gx,gz);if(m>2.4){gx*=2.4/m;gz*=2.4/m}}else f.near=false
// yay dünyadaki yer üzerinde çalışır: kalabalıkta itişen gövdelerin küçük sıçramaları (30 FPS'te belirgindi) görünene geçmez
if(f.wx!==undefined){let mx=f.wx-e.position.x,mz=f.wz-e.position.z,k=Math.hypot(mx,mz)<.5?Math.max(0,Math.min(1,5.6-l)):0;f.sx+=mx*k;f.sz+=mz*k}f.wx=e.position.x;f.wz=e.position.z
// kritik sönümlü yay: titremez, taşmaz, ışınlanmaz
let w=9,k=Math.exp(-w*d),ex=f.sx-gx,ez=f.sz-gz,px=(f.svx+w*ex)*d,pz=(f.svz+w*ez)*d;f.svx=(f.svx-w*px)*k;f.svz=(f.svz-w*pz)*k;f.sx=gx+(ex+px)*k;f.sz=gz+(ez+pz)*k
f.r=Math.hypot(e.position.x+f.sx-P.x,e.position.z+f.sz-P.z)}
// A: yanlara, B: geriye dolaşma payı (m), run: geri dönüş hızı (m/sn), far: en çok ne kadar kayar
const GAIT={mob:{A:.3,B:.2,run:2.1,far:.75,beat:1.9},boss:{A:.34,B:.1,run:.9,far:.42,beat:1}}
function stepFoe(e,d){
let f=e.foot??={x:0,z:0,kx:0,kz:0,sx:0,sz:0,svx:0,svz:0,da:0,row:0,odd:rand()*2-1,r:9,a:0,vx:0,vz:0,ux:0,uz:1,go:0,walk:0,beat:e.id%7,rest:0,reel:0,lunge:0,seen:null,cd:e.cd,face:e.rotation.y},g=e.b?GAIT.boss:GAIT.mob
let x=P.x-e.position.x,z=P.z-e.position.z,l=Math.hypot(x,z),fight=started&&l<near&&l>.05,q=e.kick;if(l>.05){f.ux=x/l;f.uz=z/l}
// saldırı anı: bekleme sayacı yeniden kurulduğunda öne atılır, hemen öncesinde geriye yaslanır
if(e.cd>f.cd+.3&&!e.warn&&fight)f.lunge=e.b?.35:Math.max(.2,Math.min(.8,f.r-(e.stand?.least??1)));f.cd=e.cd
if(q&&q!==f.seen&&q.heavy){f.seen=q;let h=HIT.heavy.foe,a=e.b?0:h.push*(e.mini||e.kind=='dragon'?.55:1);f.vx=-f.ux*a*SLIDE;f.vz=-f.uz*a*SLIDE;f.rest=h.back;if(!e.b){f.reel=h.back;f.jerk=.22}}
else if(q&&q!==f.seen){f.seen=q;let x1=q.x*.6-f.ux*.7,z1=q.z*.6-f.uz*.7,a=e.b?0:(q.push||HIT.light.push)*Math.min(1,q.a/.5)*SLIDE/(Math.hypot(x1,z1)||1);f.vx=x1*a;f.vz=z1*a;f.rest=q.push?.05:HIT.light.back*.5;f.hurry=q.push?2.6:1;if(q.a>.3&&!e.b){f.reel=q.time||[.17,.26,.42][q.lv??0];f.jerk=.25*Math.min(1,q.a)}}
let held=globalThis.foeHeld?.(e);if(!held)space(e,d,l)
if(held){let mx=(f.wx??e.position.x)-e.position.x,mz=(f.wz??e.position.z)-e.position.z;if(Math.hypot(mx,mz)<.5){f.sx+=mx;f.sz+=mz;f.x+=mx;f.z+=mz}f.wx=e.position.x;f.wz=e.position.z;f.go=0;f.moved=0;return} // darbede donan gövde görünen yerinde kalır
let ox=e.position.x+f.x,oz=e.position.z+f.z,k=Math.exp(-SLIDE*d);f.kx+=f.vx*(1-k)/SLIDE;f.kz+=f.vz*(1-k)/SLIDE;f.vx*=k;f.vz*=k;f.rest-=d;f.reel-=d;f.beat+=d*g.beat
if(e.dummy){if(f.rest<=0){let m=Math.hypot(f.kx,f.kz),go=Math.min(m,1.6*(f.hurry||1)*d);if(m>1e-4){f.kx-=f.kx/m*go;f.kz-=f.kz/m*go}}f.x=f.sx+f.kx;f.z=f.sz+f.kz;return} // kukla dolaşmaz: darbede geri basar, sonra yerine döner
if(f.rest<=0){let s=0,r=0;if(fight&&!e.warn){s=sin(f.beat)*g.A;r=(.5+.5*sin(f.beat*.63+1))*g.B}
let tx=-f.ux*r+f.uz*s-f.kx,tz=-f.uz*r-f.ux*s-f.kz,m=Math.hypot(tx,tz),go=Math.min(m,g.run*(f.kx*f.kx+f.kz*f.kz>.01&&f.hurry||1)*d);if(m>1e-4){f.kx+=tx/m*go;f.kz+=tz/m*go}}
let m=Math.hypot(f.kx,f.kz);if(m>g.far){f.kx*=g.far/m;f.kz*=g.far/m}
f.x=f.kx+f.sx;f.z=f.kz+f.sz
let back=fight&&!e.b&&!e.warn&&l<1.45&&e.cd>0&&e.cd<.2?-.16:0;f.lunge+=(back-f.lunge)*(1-Math.exp(-d*(back?16:7)))
let dx=e.position.x+f.x-(f.px??ox),dz=e.position.z+f.z-(f.pz??oz);f.px=e.position.x+f.x;f.pz=e.position.z+f.z;f.go=d>0?Math.min(6,Math.hypot(dx,dz)/d):0;f.moved=f.go>.9?f.go*d:0;f.walk+=(dx*f.ux+dz*f.uz<-.001*d?-1:1)*Math.min(2,.35+f.go)*d
if(!fight){f.face=e.rotation.y;return}
let t0=(Math.atan2(x,z)-f.face)%(2*pi);if(t0>pi)t0-=2*pi;if(t0<-pi)t0+=2*pi;if(!e.warn)f.face+=t0*(1-Math.exp(-d*(e.b?4:9)));e.rotation.y=f.face;e.bar.rotation.y=yaw-f.face
if(!e.rig)e.legs.forEach((o,i)=>o.rotation.x=sin(f.walk*13+i*3)*.6*Math.min(1,f.go/.9)*(f.go>.12?1:0))}
let mobs0=mobs,remove0=remove;mobs=d=>{mobs0(d);for(let e of en)stepFoe(e,d);spread(d)}
// ölen düşman göründüğü yerde yıkılır
remove=o=>{let f=o?.foot;if(f&&(o.hp<=0)){o.position.x+=f.x;o.position.z+=f.z;o.foot=null}remove0(o)}
let render0=R.render.bind(R)
R.render=(s,c)=>{if(s!==S)return render0(s,c);let list=[];for(let e of en){let f=e.foot;if(!f)continue;let p=e.position;list.push([p,p.x,p.y,p.z]);p.x+=f.x+f.ux*f.lunge;p.z+=f.z+f.uz*f.lunge;if(!e.rig)p.y+=Math.max(0,f.lunge)*.4}
try{render0(s,c)}finally{for(let [p,x,y,z] of list)p.set(x,y,z)}}}
