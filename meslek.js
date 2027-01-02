// Madencilik ve bitkicilik: toplama yerleri, AFK toplama, yıpranma ve tamir, iksirler, 10. seviye öğreticisi ve meslek sayfaları.
// Sayılar meslekayar.js'te, çizimler meslekgorunum.js'te. Her cevher ve bitki çantada tek yer kaplar; kitler ve iksirler üst üste durur.
let gatherKind='',job=null,gatherWalk=null,vendorWant='' // job: toplanan yer. gatherKind: AFK'da 'm' maden, 'h' bitki
const gatherOn=globalThis.gatherOn=()=>afk&&!!gatherKind
const nodesAll={},nodeBins={};let nodeView=()=>{},strikeFx=()=>{},townSpots=()=>null,curOutline=null
;(()=>{
// --- kayıt
// --- banka: mesleği CRAFT.bank seviyesine gelince toplananlar D.depo'da sınırsız birikir; kit ve iksir önce çantadakini, sonra bankadakini kullanır
const bagOf=k=>D.stash.reduce((n,a)=>n+(a.kind===k),0),bankOf=k=>D.depo?.[k]||0,rawOf=k=>bagOf(k)+bankOf(k),room_=()=>32-D.stash.length
const bankOn=j=>(CRAFT.bankBy=='char'?D.lv:lvOf(j).l)>=CRAFT.bank,full=j=>!bankOn(j)&&room_()<1
function putBank(k,n=1){(D.depo??={})[k]=bankOf(k)+n}
// çantadaki cevher ya da bitkileri bankaya taşır
KIND.twin=KIND.xp;POP.twin=[24,1.5,70,1500]
// --- kazma ve makas: altınla gelişir, hız ve iki katı şansı verir
const toolLv=j=>Math.min(CRAFT.tool.cost.length,PR().tool?.[j]||0),strikeOf=j=>CRAFT.strike/(1+CRAFT.tool.speed*toolLv(j)),twinOf=j=>Math.min(1,CRAFT.tool.twin*toolLv(j))
function upTool(j){let l=toolLv(j),c=CRAFT.tool.cost[l];if(!c||D.g<c||!learned(j))return;D.g-=c;(PR().tool??={})[j]=l+1;save();play('metal');celebrate(JOBS[j].tool+' · Kademe '+(l+1),'%'+Math.round(CRAFT.tool.speed*(l+1)*100)+' hız · %'+Math.round(twinOf(j)*100)+' iki katı şansı');menu(13)}
function bankAll(j){for(let k in RAW)if(RAW[k].job==j){let n=bagOf(k);if(n){takeRaw(k,n);putBank(k,n)}}refill();save();menu(13)}
function takeBank(k,n){n=Math.min(n,bankOf(k));D.depo[k]-=n;return n}
function bankSell(k,n){n=takeBank(k,n);if(!n)return;D.g+=n*RAW[k].price;toast(n.toLocaleString('tr')+' '+RAW[k].n+' satıldı · +'+(n*RAW[k].price).toLocaleString('tr')+' ◆');save();menu(13)}
function takeRaw(k,n){let sel=D.stash[selected];for(let i=D.stash.length-1;i>=0&&n;i--)if(D.stash[i].kind===k){D.stash.splice(i,1);n--}selected=D.stash.indexOf(sel);if(n>0&&bankOf(k))takeBank(k,n)}
const svg=(ink,d)=>'<svg class="mi" viewBox="0 0 24 24" style="color:'+ink+'">'+d+'</svg>'
const ORE='<path d="M3 17L6 9L12 5L18 8L21 16L16 20L7 20Z" fill="#5b5f66"/><path d="M6 9L12 5L18 8L12 11Z" fill="#7d838c"/><path d="M7 14L10 11L12 14L9 17ZM13 12L17 11L18 15L14 16Z" fill="currentColor"/><path d="M10 11L12 14L9 14Z" fill="#fff8"/>'
const HERB='<path d="M12 22Q11 15 12 9M12 18Q7 18 5 13Q10 13 12 17M12 16Q17 15 19 10Q14 11 12 15" fill="#4f9a4a" stroke="#3f8a44" stroke-width="1.5"/><circle cx="12" cy="5" r="2.200" fill="currentColor"/><circle cx="8.500" cy="7.500" r="2" fill="currentColor"/><circle cx="15.500" cy="7.500" r="2" fill="currentColor"/>'
const KIT='<path d="M3 9H21V20H3Z" fill="#6b4a2c"/><path d="M8 9V6H16V9" fill="none" stroke="#9a7448" stroke-width="2"/><path d="M3 13H21" stroke="#2c1c10" stroke-width="1.500"/><path d="M9 18L14 12M12.500 10.500L16 14" stroke="currentColor" stroke-width="2.200"/>'
const VIAL='<path d="M9 2H15V4H14V9Q20 12 19 17Q18 22 12 22Q6 22 5 17Q4 12 10 9V4H9Z" fill="#cfe3ee55" stroke="#d9e6ee" stroke-width="1.200"/><path d="M6.200 15H17.800Q18.500 20.800 12 20.800Q5.500 20.800 6.200 15Z" fill="currentColor"/>'
// cevher ve bitki simgeleri: tex/ham.webp, RAW sırasıyla yan yana 9 kare
for(let k in RAW){let r=RAW[k];goods[k]=[r.n,(n=>n<9?'<x-i class="ham" style="--n:'+n+'"></x-i>':svg(r.ink,r.job=='m'?ORE:HERB))(Object.keys(RAW).indexOf(k)),r.ink,r.job=='m'?'Tamir kiti yapımında kullanılır.':'<i>'+r.latin+'</i> · '+r.fact];KINDPRICE[k]=r.price}
for(let g of KITS)if(g.k)goods[g.k]=[g.n,svg(g.ink,KIT),g.ink,g.who+' ekipmanı onarır. Ekipman kırılınca kendiliğinden kullanılır.']
goods.flask2=['Büyük iksir',svg('#ff3f6e',VIAL),'#ff5f8a','Canın %45’ini yeniler. Dövüş odalarında önce bu içilir.'];KINDPRICE.flask2=10
for(let b of Object.values(BREW))if(b.buff)goods[b.k]=[b.n,svg(b.ink,VIAL),b.ink,b.t+'.']
const fresh=()=>({m:0,h:0,q:0,dur:[CRAFT.wear,CRAFT.wear],know:{},must:false})
const PR=()=>D.prof??=fresh()
if(!D.prof&&D.lv>=CRAFT.open)veteran();D.elx??={}
// meslekler gelmeden önce bu seviyeyi geçmiş kayıt: ekipmanı kırılmaz, hediye kitle başlar; aynı öğretici isteğe bağlı durur
function veteran(){D.prof={...fresh(),q:1,old:true};deposit('kit0',CRAFT.gift);if(D.open>=ASHZ&&D.lv>=40)deposit('kit1',CRAFT.gift)}
const lvOf=j=>{let x=PR()[j]||0,l=1;while(l<CRAFTMAX&&x>=craftNeed(l))x-=craftNeed(l++);return{l,x,need:craftNeed(l)}},yieldOf=j=>1+CRAFT.yieldAt.filter(l=>lvOf(j).l>=l).length
const learned=j=>PR().q>=JOBS[j].done,hasGhost=()=>ghostOn().length>=CRAFT.ghost,afkOpen=j=>learned(j)&&D.lv>=CRAFT.open&&hasGhost(),homeMap=()=>+(D.z>=ASHZ),herbHere=()=>homeMap()&&D.lv>=RAW.yaki.lv?'yaki':'kantaron'
// toplanabilir mi: karakter seviyesi yetmeli ve çıktığı harita açılmış olmalı
const rawLv=k=>RAW[k].lv||CRAFT.open,rawOpen=k=>D.lv>=rawLv(k)&&(!!RAW[k].share[0]||D.open>=ASHZ),rawLock=k=>D.lv<rawLv(k)?rawLv(k)+'. seviyede açılır':'40-60 haritası açılınca'
// --- yıpranma: aynı kitle onarılan parçalar birlikte yıpranır
const groupOf=a=>a.set?2+TIERS.indexOf(a.set):a.r>1?1:0
const wears=g=>g==0?D.lv>=CRAFT.open:g==1&&D.lv>=40&&D.open>=ASHZ,has=g=>D.gear.some(a=>a.v&&groupOf(a)==g)
const isBroken=g=>g<2&&wears(g)&&PR().dur[g]<=0
globalThis.wearK=a=>a?.v&&isBroken(groupOf(a))?CRAFT.broken:1
const mustFix=()=>PR().must&&PR().q<5
function wearTick(d){let p=PR();if(p.q<1||p.must)return
if(gatherOn()||job||!afk&&t-lastHit>6)return
for(let g=0;g<2;g++)if(wears(g)&&has(g)&&p.dur[g]>0){p.dur[g]-=d;if(p.dur[g]<=0)spent(g)}}
function spent(g){let p=PR(),K=KITS[g];if(take(K.k)){p.dur[g]=CRAFT.wear;toast(K.n+' kullanıldı · '+amount(K.k)+' kaldı')}
else{p.dur[g]=0;D.h=Math.min(D.h,max());celebrate('Ekipmanın kırıldı',K.who+' parçaların yarı güçte · Tamir kiti gerekli')}save()}
function repair(g){let p=PR(),K=KITS[g];if(!take(K.k))return;p.dur[g]=CRAFT.wear;play('metal')
if(p.q==4){p.q=5;p.must=false;celebrate('Madencilik öğrenildi',(hasGhost()?'AFK maden toplama açıldı':'Elle toplamaya devam edebilirsin')+' · Sırada bitkicilik var')}
else bagNotice='Ekipman onarıldı';save();menu(tab)}
// bankadan yapılanın çantada yeri olmalı; çantadan harcanan malzeme zaten yer açar
const noRoom=(k,use)=>!stack(k)&&room_()<1&&!use.some(bagOf)&&(toast('Çanta dolu, yer aç'),true)
function makeKit(g,all){let K=KITS[g],n=0;if(noRoom(K.k,[K.ore]))return;while(rawOf(K.ore)>=CRAFT.kitCost&&amount(K.k)<CRAFT.kitMax){takeRaw(K.ore,CRAFT.kitCost);deposit(K.k);n++;if(!all)break}
if(!n)return;refill();let p=PR();if(p.q==2||p.q==3)p.q=4;if(isBroken(g)&&p.q>4){take(K.k);p.dur[g]=CRAFT.wear}save();menu(tab)}
// --- iksirler
const canBrew=id=>Object.entries(BREW[id].use).every(([k,n])=>rawOf(k)>=n),maxBrew=id=>Math.min(...Object.entries(BREW[id].use).map(([k,n])=>Math.floor(rawOf(k)/n)))
function brew(id,all){let b=BREW[id],n=all?maxBrew(id):1;if(!PR().know[id]||n<1||!canBrew(id)||noRoom(b.k,Object.keys(b.use)))return
for(let k in b.use)takeRaw(k,b.use[k]*n);deposit(b.k,n);refill();let p=PR();if(p.q==8){p.q=9;celebrate('Bitkicilik öğrenildi',hasGhost()?'AFK bitki toplama açıldı · Meslekler sayfasından başlat':'AFK toplama ilk nöbetçinle açılır')}save();menu(tab)}
function learn(id){let p=PR();if(p.know[id]||D.lv<BREW[id].lv)return;p.know[id]=1;if(p.q==7||p.q==6)p.q=8;save();menu(tab)}
function drink(id){let b=BREW[id];if(!take(b.k))return;D.elx[id]=(D.elx[id]||0)+CRAFT.elix;D.elx[id]=Math.min(D.elx[id],CRAFT.elix*3);refill();burst(P,parseInt(b.ink.slice(1),16),1.6);save();if(!panel.hidden)menu(tab)}
const on=id=>D.elx[id]>0
{let p0=power,d0=damage;power=()=>{let n=p0();return on('guc')?Math.round(n*(1+CRAFT.power)):n}
damage=n=>d0(n*(on('zirh')?1-CRAFT.armor:1)*(areaHit&&on('direnc')?1-CRAFT.resist:1))}
// --- toplama yerleri: her büyük haritada hep aynı yerlerde, tohumdan hesaplanır
const keyNow=()=>dg||worldWait?'':inWorld()?globalThis.worldInfo?.().start?'w'+worldNo():'':'r'+D.z
const rng=s=>()=>{s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0;return(s>>>0)/4294967296}
// torbadan çekilir: paylar (gümüş %60, bakır %40 gibi) haritada birebir tutar, sıra yine karışık kalır
let bag={};const pickRaw=(j,m,r)=>{let b=bag[j]??=[];if(!b.length)for(let k in RAW)if(RAW[k].job==j)for(let i=Math.round(RAW[k].share[m]*20);i--;)b.push(k);return b.splice(Math.floor(r()*b.length),1)[0]}
function makeNodes(key){bag={};let m=+(key[0]=='w'?key[1]:key.slice(1)>=ASHZ),list=[],add=(x,z,k,r)=>list.push({id:list.length,x,z,k,job:RAW[k].job,turn:r()*6.3,size:.88+r()*.3,left:0,back:0})
if(key[0]=='w'){let w=worldInfo(),r=rng(m?7717:3301),n=Math.floor(w.size/CRAFT.cell),c=CRAFT.cell
let good=(x,z,near)=>{let q=w.wild(x,z);if(!q||q.k==3||q.far<7||q.far>95||!w.open(x,z,4)||list.some(o=>Math.hypot(o.x-x,o.z-z)<near)||Math.hypot(x-w.start[0].x,z-w.start[0].z)<24)return false
for(let i=0;i<6;i++)if(w.edge(x+sin(i*1.047)*1.9,z+cos(i*1.047)*1.9)>.2)return false;return true}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){let what=r()<CRAFT.oreShare?'m':'h',many=1+(r()<.42)+(r()<.16),twin=r()<.2
for(let q=0;q<7;q++){let x=-w.size/2-w.ox+(i+.06+r()*.88)*c,z=-w.size/2-w.oz+(j+.06+r()*.88)*c;if(!good(x,z,13))continue
add(x,z,pickRaw(what,m,r),r)
for(let e=1,a=r()*6.3;e<many;e++){a+=1.5+r()*2;let d=2.6+r()*2.2,x1=x+sin(a)*d,z1=z+cos(a)*d;if(good(x1,z1,2.3))add(x1,z1,pickRaw(twin?'mh'[+(what=='m')]:what,m,r),r)}break}}
// köyün hemen dışında ilk görev için birkaç yer hep bulunur
for(let j of 'mh')for(let q=0,got=0;q<400&&got<4;q++){let a=r()*6.3,d=26+r()*26,x=w.start[0].x+sin(a)*d,z=w.start[0].z+cos(a)*d;if(good(x,z,5)){add(x,z,j=='m'?m&&got%2?'gumus':'bakir':m?'yaki':'kantaron',r);got++}}}
else{let r=rng(991+ +key.slice(1)*17);for(let s=13,i=0;s<ROAD-8;s+=15+r()*14,i++){if(stops.some(q=>q&&Math.abs(q-s)<6))continue;let q=along(s),h=heading(s),off=(r()<.5?-1:1)*(5.4+r()*1.4),x=q.x+cos(h)*off,z=q.z+sin(h)*off;if(obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+1.3))continue;add(x,z,pickRaw(i%2?'h':'m',m,r),r)}}
return list}
function nodes(){let k=keyNow();if(!k)return[];let l=nodesAll[k];if(l)return l;l=nodesAll[k]=makeNodes(k);let b=nodeBins[k]=new Map;for(let o of [...l,...(townSpots(k)?.clear||[])]){let R=(o.r||1.1)+3;for(let i=Math.floor((o.x-R)/8);i<=Math.floor((o.x+R)/8);i++)for(let j=Math.floor((o.z-R)/8);j<=Math.floor((o.z+R)/8);j++){let q=i+','+j;b.has(q)?b.get(q).push(o):b.set(q,[o])}}
if(k[0]=='w')worldInfo().replant();return l}
globalThis.nodeNear=(x,z,r)=>!!nodeBins[keyNow()]?.get(Math.floor(x/8)+','+Math.floor(z/8))?.some(o=>Math.hypot(o.x-x,o.z-z)<(o.r||1.1)+r)
const far=n=>Math.hypot(n.x-P.x,n.z-P.z),live=n=>n.back<=t
globalThis.craftNodes=nodes
// --- toplama
const REACH={m:1.5,h:1.05}
function approach(n,r=REACH[n.job],turn=0){let a0=Math.atan2(P.x-n.x,P.z-n.z)+turn;for(let i=0;i<8;i++){let a=a0+(i%2?1:-1)*Math.ceil(i/2)*.8,q=new V(n.x+sin(a)*r,0,n.z+cos(a)*r);if(!inWorld()||worldInfo().edge(q.x,q.z)<.35)return q}return new V(n.x,0,n.z)}
function dropJob(){if(dest&&dest===gatherWalk)dest=null;job=gatherWalk=null}
// AFK'da karakter yakında bekler (r), toplamayı ilk nöbetçi yapar (ghost)
function startJob(n){let g=gatherOn();job={n,at:0,wait:0,best:1e9,work:false,ghost:g,r:g?CRAFT.stand:REACH[n.job],call:0};gatherWalk=dest=approach(n,job.r);target=null}
// nöbetçi damarın karaktere bakmayan yanında durur; ulaşamazsa belirir
const spotOf=()=>job.spot??=approach(job.n,job.n.job=='m'?1.25:1.1,1.25)
globalThis.ghostSpot=o=>job?.ghost&&o==ghosts[0]&&!foeClose()&&(job.near||far(job.n)<7)?spotOf():null
function stopGather(full){let k=gatherKind;gatherKind='';dropJob();if(afk){afk=false;auto.classList.remove('on')}dest=target=null
if(full)celebrate('Çantan doldu','AFK '+(k=='m'?'maden':'bitki')+' toplama durdu · '+(k=='m'?'Tamirciye götür':'İksir yap'));save();hud()}
function startGather(j){if(!afkOpen(j)||dg)return;if(full(j)){bagNotice='Çanta dolu, önce yer aç';return openBag()}if(!nodes().length)return toast('Burada toplanacak bir şey yok')
closeMenu();started=true;dropJob();shopWalk=false;vendorWant='';target=dest=null;gatherKind=j;afk=true;auto.classList.add('on');toast(ghosts[0]?ghostOn()[0].n+(j=='m'?' maden topluyor':' bitki topluyor'):'AFK toplama başladı')}
{let m0=manual,a0=auto.onclick;manual=()=>{gatherKind='';dropJob();vendorWant='';m0()}
auto.onclick=()=>{if(!afk&&mustFix())return toast('Önce ekipmanını tamir et'),nudge();gatherKind='';dropJob();vendorWant='';a0()}}
// AFK toplarken kamera yola değil damara döner (telefonda ruh ekranda kalsın); oyuncu kamerayı çevirdiyse 15 saniye karışmaz
{let cam0=followCam;followCam=d=>{if(!job?.ghost)return cam0(d);if(t-turnedAt<15||foeClose()||far(job.n)>9)return;let q=Math.atan2(P.x-job.n.x,P.z-job.n.z)+.3-yaw;yaw+=Math.atan2(sin(q),Math.cos(q))*(1-Math.exp(-d*1.3))}}
const pickNode=()=>{let best=null,m=1e9;for(let n of nodes())if(n.job==gatherKind&&rawOpen(n.k)&&live(n)&&!(n.skip>t)){let l=far(n);if(l<m){m=l;best=n}}return best}
const foeClose=()=>en.some(e=>!e.b&&dist(e)<4)
function gatherPre(d){if(afk&&mustFix()){afk=false;auto.classList.remove('on');gatherKind=''}
if(gatherKind&&!afk)gatherKind='',dropJob()
if(gatherOn()){if(dg||!hasGhost()||!ghosts.length)return stopGather();if(full(gatherKind))return stopGather(true);if(!job){let n=pickNode();if(n)startJob(n)}}
if(!job)return;let n=job.n
if(!live(n)||dg||!nodes().includes(n))return dropJob()
if(!afk&&(vector().length()||target||dash>0))return dropJob()
if(gatherOn()&&foeClose()){job.work=job.near=false;job.call=0;return}
if(!job.work){let l=far(n);if(job.near&&l<job.r+2||l<job.r+.35||P.distanceTo(gatherWalk)<.25){
if(job.ghost){let o=ghosts[0];job.near=true;if(dest===gatherWalk)dest=null;walk(hero,new V(n.x,0,n.z),0);if(Math.hypot(o.position.x-spotOf().x,o.position.z-spotOf().z)>.4){if((job.call+=d)<2.5)return;o.position.copy(spotOf())}}
job.work=true;job.at=0;job.first=true;dest=null;globalThis.dismount?.();if(!n.left)n.left=yieldOf(n.job)}
else{if(dest!==gatherWalk){if(!afk)return dropJob();dest=gatherWalk}
// ilerleyemiyorsa bu yer bir süre atlanır
if(l<job.best-.4){job.best=l;job.wait=0}else if((job.wait+=d)>6){n.skip=t+150;dropJob()}}}}
// hareketin evresi: kazma (.58) hep barın dolduğu ana denk gelir
const beat=()=>{let u=Math.min(1,job.at/strikeOf(job.n.job)),m=job.n.job=='m';return job.first?u*(m?1.58:.58):.58+u*(m?2:1)}
// toplama barı
const castBar=document.createElement('div');castBar.id='castBar';castBar.hidden=true;castBar.innerHTML='<i></i><b></b><small></small>';document.body.append(castBar)
let castFlash=-9,castN=null,castCut=0,castU=0
function castTick(){let on=!!job?.work&&!(gatherOn()&&foeClose())
if(on){let R=RAW[job.n.k];castU=Math.min(1,job.at/strikeOf(job.n.job));if(castN!==job.n){castN=job.n;castBar.style.setProperty('--t',R.ink);castBar.children[1].textContent=R.n}castCut=0;castBar.classList.remove('cut');castBar.children[2].textContent=Math.max(0,strikeOf(job.n.job)-job.at).toFixed(1)+' sn'}
else if(castN){let cut=castU>.02&&castU<.97&&craftLive(castN);castN=null;castCut=t+(cut?.5:.15);if(cut){castBar.classList.add('cut');castBar.children[1].textContent='Yarıda kesildi';castBar.children[2].textContent=''}else castU=1}
{let f=castFlash>t&&castFlash-t<1;castBar.classList.toggle('twin',f);if(f&&castN)castBar.children[1].textContent='×2 '+RAW[castN.k].n;else if(castN)castBar.children[1].textContent=RAW[castN.k].n}
castBar.hidden=!on&&!(castCut>t&&castCut-t<1);castBar.children[0].style.transform='scaleX('+castU.toFixed(3)+')'}
// toplanan parça: simgesi ve adediyle yükselir (×1, iki gelirse ×2). n yoksa karakterin üstünde, uçan küre varınca çıkar
const gains=[];let gainNo=0
function gainPop(n,k,many){if(document.hidden||!panel.hidden||!shows('xp'))return;let e=gains[gainNo++%4]??=document.body.appendChild(Object.assign(document.createElement('div'),{className:'gain'})),R=RAW[k],wait=n?0:many>1?740:600
e.style.setProperty('--t',many>1?'#ffe45c':R.ink);e.classList.toggle('twin',many>1);e.innerHTML='<i>'+goods[k][1]+'</i><b>×'+many+'</b>'
let v=new V(n?n.x:P.x,n?1.5:2.5,n?n.z:P.z).project(C),x=Math.max(50,Math.min(innerWidth-50,(v.x+1)*innerWidth/2)),y=Math.max(innerHeight*.2,Math.min(innerHeight*.7,(1-v.y)*innerHeight/2));e.style.left=x+'px';e.style.top=y+'px'
e.move?.cancel();e.move=e.animate([{opacity:0,transform:'translate(-50%,-50%) scale(.4)'},{opacity:1,transform:'translate(-50%,-60%) scale('+(many>1?1.35:1.15)+')',offset:.14},{opacity:1,transform:'translate(-50%,-75%) scale(1)',offset:.26},{opacity:1,transform:'translate(-50%,-130%) scale(1)',offset:.75},{opacity:0,transform:'translate(-50%,-175%) scale(.95)'}],{duration:many>1?1500:1250,delay:wait,easing:'ease-out'})}
const craftLive=n=>n.back<=t
function gatherPost(d){if(!job?.work)return;let n=job.n;if(gatherOn()&&foeClose())return
walk(hero,new V(n.x,0,n.z),0);if(job.ghost)walk(ghosts[0],new V(n.x,0,n.z),0);let was=beat();job.at+=d
// bar dolarken aradaki kazma vuruşu yalnız ses ve kıvılcım çıkarır, parça bar dolunca gelir
if(job.at<strikeOf(n.job)){if(n.job=='m'&&Math.floor(beat()+.42)>Math.floor(was+.42)){n.hit=t;strikeFx(n);play('metal',.03,.9,1.2)}}
else{if(full(n.job)){toast('Çanta dolu, yer aç');return gatherOn()?stopGather(true):dropJob()}
let R=RAW[n.k],before=lvOf(n.job).l;let wasBank=bankOn(n.job);// alet kademesi şans verirse parça iki gelir (çantada yer varsa)
let many=rand()<twinOf(n.job)&&(wasBank||room_()>1)?2:1;for(let i=many;i--;)if(wasBank)putBank(n.k);else D.stash.push({kind:n.k,qty:1});PR()[n.job]=(PR()[n.job]||0)+Math.min(2,R.tier)*many;n.left--;n.hit=t;strikeFx(n);play(n.job=='m'?'metal':'pet',.05,n.job=='m'?.8:.5,n.job=='m'?1.15:1.5)
if(job.ghost)globalThis.soulGive?.(n,many);gainPop(job.ghost?null:n,n.k,many);if(many>1){strikeFx(n);burst(new V(n.x,0,n.z),0xffd75a,1.3);castFlash=t+.55}let now=lvOf(n.job).l;if(now>before)celebrate((n.job=='m'?'Madencilik':'Bitkicilik')+' · Seviye '+now,!wasBank&&bankOn(n.job)?'Banka açıldı · '+(hasGhost()?'AFK toplama artık durmaz':'Çantan artık dolmaz'):yieldOf(n.job)+' parça / '+(n.job=='m'?'damar':'öbek'));tutor();if(panel.hidden===false&&tab==0)menu(0)}
if(job&&job.at>=strikeOf(n.job)){job.at=0;job.first=false;if(n.left<1){n.back=t+CRAFT.back[0]+rand()*(CRAFT.back[1]-CRAFT.back[0]);n.left=0;dropJob();save()}}}
{let u0=update,n0=nearest,l0=lead,lap0=newLap,path=[],seen=-9,pathFor=null
nearest=()=>gatherOn()?en.filter(e=>!e.b&&dist(e)<4).sort((a,b)=>dist(a)-dist(b))[0]:n0()
newLap=()=>{if(!gatherOn())lap0()}
// toplama yerine ve satıcıya dağın, suyun çevresinden dolaşan kısa yol
lead=(p,q)=>{if(p!==P||q!==gatherWalk||!inWorld())return l0(p,q);if(pathFor!==q||t-seen>.5||t<seen||!path.length||Math.hypot(path[0].x-P.x,path[0].z-P.z)<1.2){path=worldPath(q)||[q];seen=t;pathFor=q}return path[0]}
update=d=>{gatherPre(d);u0(d);gatherPost(d);castTick();wearTick(d);vendorTick();if(D.lv>=CRAFT.open&&!PR().q)begin10();for(let k in D.elx)if(D.elx[k]>0&&(D.elx[k]-=d)<=0){delete D.elx[k];toast(BREW[k].n+' bitti')}}}
// --- satıcılar
const SELLER={smith:{n:'Tamirci',page:11,c:'#ffb35c'},herb:{n:'Bitkici',page:12,c:'#8fe88a'}}
globalThis.SELLER=SELLER
const spotOfSeller=k=>townSpots(keyNow())?.[k]
function goSeller(k){let q=spotOfSeller(k);if(!q)return toast(SELLER[k].n+' köyde, yolun başında');if(P.distanceTo(q.front)<2.4)return openSeller(k)
if(afk||panel.hidden===false)closeMenu();manual();vendorWant=k;gatherWalk=dest=q.front.clone();shopWalk=false}
function openSeller(k){vendorWant='';dest=null;let p=PR();if(k=='smith'&&p.q==2&&rawOf('bakir')>=CRAFT.learnOre)p.q=3;if(k=='herb'&&p.q==6)p.q=7;menu(SELLER[k].page)}
function vendorTick(){if(!vendorWant)return;let q=spotOfSeller(vendorWant);if(!q||vector().length())return vendorWant='';if(P.distanceTo(q.front)<1.3)openSeller(vendorWant)}
// köye dönüş ve geldiğin yere geri gidiş
function toTown(){if(dg)return;let q=townSpots(keyNow());if(!q){closeMenu();manual();P.copy(along(0));return}
closeMenu();manual();let R=inWorld()?worldRoads:null;if(P.distanceTo(q.mid)>60)PR().from={x:P.x,z:P.z,leg:R?R.leg:0,map:keyNow()};hop(q.mid)}
function hop(q){burst(P,0x6dffb0,1.6);P.copy(q);pets.forEach((o,i)=>o.position.set(P.x+i-1,0,P.z+1));burst(P,0x6dffb0,1.6);save()}
function goBack(){let f=PR().from;if(!f||f.map!=keyNow())return;closeMenu();manual();delete PR().from;if(inWorld()&&worldRoads.leg!=f.leg)worldRoads.setLeg(f.leg);hop(new V(f.x,0,f.z))}
// --- öğretici: 1 bakır topla, 2 Tamirciye git, 3 kit al, 4 tamir et, 5 bitki topla, 6 Bitkiciye git, 7 iksiri öğren, 8 ilk iksiri yap, 9 bitti
function begin10(){let p=PR();if(dg)return;p.q=1;if(D.lv>CRAFT.open+2)return veteran()
p.must=true;p.dur[0]=0;D.h=Math.min(D.h,max());manual();celebrate('Ekipmanın kırıldı','Bakır topla ve Tamirciye tamir ettir');save()}
const herbCount=()=>Math.max(rawOf('kantaron'),rawOf('yaki'))
function tutor(){let p=PR();if(p.q==1&&rawOf('bakir')>=CRAFT.learnOre){p.q=2;celebrate('Bakır tamam','Şimdi köydeki Tamirciye git')}
else if(p.q==2&&rawOf('bakir')<CRAFT.learnOre)p.q=1
if(p.q==5&&herbCount()>=CRAFT.learnHerb){p.q=6;celebrate('Bitkiler tamam','Şimdi köydeki Bitkiciye git')}
else if((p.q==6||p.q==7)&&herbCount()<CRAFT.learnHerb)p.q=5}
const nearOf=k=>{let b=null,m=1e9;for(let n of nodes())if((n.k==k||n.job==k)&&rawOpen(n.k)&&live(n)&&far(n)<m){m=far(n);b=n}return b}
// yanıp sönen hedef: öğreticide sıradaki maden, bitki ya da satıcı
globalThis.craftAim=()=>{let p=PR();if(dg||!p.q||p.q>8)return null;if(p.q==1)return{node:nearOf('bakir')};if(p.q==5)return{node:nearOf(herbHere())};return{seller:p.q<5?'smith':'herb'}}
const NEW=()=>Object.keys(BREW).filter(id=>D.lv>=BREW[id].lv&&!PR().know[id]&&(id!='can'||PR().q>8))
function tipNow(){let p=PR(),n=gatherOn();if(D.lv<CRAFT.open||dg||!p.q)return null
if(n)return['gather',gatherKind=='m'?'⛏ Maden':'🌿 Bitki',bankOn(gatherKind)?'Banka '+bankSum(gatherKind).toLocaleString('tr'):'Çanta '+D.stash.length+'/32']
if(p.q==1)return full('m')&&rawOf('bakir')<CRAFT.learnOre?['bag','Çanta dolu','Yer aç']:['node','⛏ Bakır '+Math.min(CRAFT.learnOre,rawOf('bakir'))+'/'+CRAFT.learnOre,'Madene git']
if(p.q<5)return['smith','🔨 Tamirci',p.q==2?'Bakırı götür':'Kiti al, tamir et']
for(let g=0;g<2;g++)if(isBroken(g)&&has(g))return amount(KITS[g].k)?['smith','🔨 Kırık','Tamir et']:['page','🔨 Kırık',RAW[KITS[g].ore].n.split(' ')[0]+' gerek']
if(p.q==5)return full('h')&&herbCount()<CRAFT.learnHerb?['bag','Çanta dolu','Yer aç']:['node','🌿 Bitki '+Math.min(CRAFT.learnHerb,herbCount())+'/'+CRAFT.learnHerb,'Bitkiye git']
if(p.q<9)return['herb','🌿 Bitkici',p.q==6?'Bitkileri götür':'İksiri öğren']
if(NEW().length)return['herb','🌿 Yeni tarif','Bitkiciye uğra']
if(brews()&&!potAll())return['page','✚ İksir bitti','Bitki topla'];return null}
function nudge(){let x=tipNow();if(!x||!panel.hidden||!$('mine').hidden)return
if(x[0]=='bag')return openBag();if(x[0]=='page'||x[0]=='gather')return menu(13)
if(x[0]=='node'){let n=craftAim()?.node;if(!n)return toast('Yakında yok, biraz bekle');manual();let q=approach(n);if(P.distanceTo(q)<3)return toast('Yanındasın · '+RAW[n.k].n+' üstüne dokun');gatherWalk=dest=q;return}
let q=spotOfSeller(x[0]);if(!q||P.distanceTo(q.front)>90)toTown();goSeller(x[0])}
const tip=$('profTip');tip.onclick=nudge
const buffs=document.createElement('div');buffs.id='elixBar';document.body.append(buffs)
{let n0=nextHud;nextHud=()=>{n0();tutor();{let h=D.lv>=CRAFT.open&&!PR().seen;$('mineBtn').classList.toggle('hot',h);$('jobBtn').classList.toggle('hot',h)}let x=tipNow();tip.hidden=!x;if(x){let h='<b>'+x[1]+'</b><small>'+x[2]+'</small>';if(tip.was!=h)tip.innerHTML=tip.was=h;tip.classList.toggle('calm',x[0]=='gather')}
let b=Object.keys(D.elx).filter(on).map(id=>'<span style="--t:'+BREW[id].ink+'">'+goods[BREW[id].k][1]+Math.ceil(D.elx[id]/60)+' dk</span>').join('');if(buffs.was!==b)buffs.innerHTML=buffs.was=b}}
// --- dokunma
{let c0=clickNpc;clickNpc=ray=>{for(let k of ['smith','herb']){let q=spotOfSeller(k);if(q&&P.distanceTo(q.at)<60&&ray.ray.distanceToPoint(new V(q.at.x,1.1,q.at.z))<1.15){goSeller(k);return true}}
if(c0(ray))return true;if(dg||foeUnder(ray))return false
let best=null,m=.95;for(let n of nodes())if(live(n)&&far(n)<45){let l=ray.ray.distanceToPoint(new V(n.x,n.job=='m'?.5:.55,n.z));if(l<m){m=l;best=n}}
if(!best)return false;if(D.lv<CRAFT.open){toast('Meslekler '+CRAFT.open+'. seviyede açılır');return true}
if(!rawOpen(best.k)){toast(RAW[best.k].n+' · '+rawLock(best.k));return true}
if(full(best.job)){toast('Çanta dolu, yer aç');return true}
shopWalk=false;manual();startJob(best);aimRing.visible=false;return true}}
// --- harita noktaları
{let g0=gateDots;gateDots=dot=>{g0(dot);let q=townSpots(keyNow());if(q)for(let k in SELLER)dot(q[k].at,1.35,SELLER[k].c)}} // maden ve bitki: haritaisaret.js
// --- çanta
globalThis.goodsNote=a=>{let k=a.kind,m=goods[k],acts='';if(k=='flask2')acts=btn(cd[3]>0?'Bekle':'İç',"consume('flask2')",D.h<max()&&cd[3]<=0)
else if(RAW[k]){let n=bagOf(k);return row(m[0]+' · çantada '+n,m[3],'')+'<div class="packActions">'+btn('Birini sat · '+RAW[k].price+' ◆',"craft.sell('"+k+"',1)")+btn('Hepsini sat · '+RAW[k].price*n+' ◆',"craft.sell('"+k+"',99)")+'</div>'}
else{let g=KITS.findIndex(x=>x.k==k),id=Object.keys(BREW).find(x=>BREW[x].k==k&&BREW[x].buff);if(g<0&&!id)return'';acts=g>=0?btn('Tamir et','craft.repair('+g+')',has(g)&&wears(g)&&PR().dur[g]<CRAFT.wear*.95):btn('İç',"craft.drink('"+id+"')")}
return row(m[0]+' ×'+a.qty,m[3],acts)+(KINDPRICE[k]?'<div class="packActions">'+btn('Sat · tanesi '+KINDPRICE[k]+' ◆','askSale(D.stash['+D.stash.indexOf(a)+'])')+'</div>':'')}
function sellRaw(k,n){n=Math.min(n,bagOf(k));takeRaw(k,n);D.g+=n*RAW[k].price;undoSale=null;selected=-1;refill();bagNotice=n+' '+RAW[k].n+' satıldı · +'+n*RAW[k].price+' ◆';save();menu(0)}
const pct=g=>Math.max(0,Math.round(PR().dur[g]/CRAFT.wear*100))
function duraRow(g){let K=KITS[g],n=D.gear.filter(a=>a.v&&groupOf(a)==g).length,x=pct(g),bad=isBroken(g);return '<div class="dura'+(bad?' bad':'')+'" style="--t:'+K.ink+'"><span>'+K.who+' · '+n+' parça<b>'+(bad?'Kırık · yarı güç':'%'+x)+'</b></span><em><i style="width:'+x+'%"></i></em></div>'}
const duraBar=()=>D.lv<CRAFT.open||!PR().q?'':[0,1].filter(g=>has(g)&&wears(g)).map(duraRow).join('')
{let w0=wearBar;wearBar=()=>duraBar()+w0()}
// --- sayfalar
const hot=(x,s)=>s?x.replace('<button ','<button class="hot" '):x
const cost=(k,n)=>'<span style="color:'+RAW[k].ink+'">'+goods[k][1]+' '+RAW[k].n+' '+(rawOf(k)>9999?'9999+':rawOf(k))+'/'+n+'</span>'
function smithPage(){let p=PR(),out='<p class="say">'+(p.q==1?'“Önce bana '+CRAFT.learnOre+' bakır getir, sonra bu hâline bakarız.”':p.q<4?'“Bakırı getirdin demek. Kitini hazırlayayım.”':p.q==4?'“Kit sende. Şimdi ekipmanını onar.”':'“Kiti yanında taşı. Ekipmanın kırılırsa kendiliğinden kullanılır.”')+'</p>'+(duraBar()||'<small>Ekipmanın '+CRAFT.open+'. seviyeden sonra yıpranır.</small>')
for(let g=0;g<2;g++){let K=KITS[g],n=amount(K.k),ok=rawOf(K.ore)>=CRAFT.kitCost&&n<CRAFT.kitMax&&p.q>1
out+='<div class="craft" style="--t:'+K.ink+'"><i>'+goods[K.k][1]+'</i><div><b>'+K.n+' <u>'+n+'/'+CRAFT.kitMax+'</u></b><small>'+K.who+' ekipmanı onarır<br>'+cost(K.ore,CRAFT.kitCost)+(g?' · 40-60 haritasında çıkar':'')+'</small></div><div class="do">'+hot(btn('Kit al','craft.kit('+g+')',ok),!g&&(p.q==2||p.q==3)&&ok)+(rawOf(K.ore)>=CRAFT.kitCost*2&&p.q>4?btn('Hepsi','craft.kit('+g+',1)',ok):'')+hot(btn('Tamir et','craft.repair('+g+')',n>0&&has(g)&&wears(g)&&p.dur[g]<CRAFT.wear*.95||p.q==4&&!g&&n>0),p.q==4&&!g)+'</div></div>'}
return out+'<small>Üstünde en çok '+CRAFT.kitMax+' kit taşırsın. Bir kit, sürekli AFK avda yaklaşık '+CRAFT.wear/60+' dakika yeter.<br>Tier 0 altın, Tier 1 titanyum, Tier 2 mitril ister. Bu madenler üst haritalarla gelecek; o zamana kadar o ekipmanlar yıpranmaz.</small>'}
function brewRow(id,shop){let b=BREW[id],p=PR(),know=p.know[id],n=maxBrew(id),step=p.q>5&&p.q<9&&id==(rawOf('yaki')>rawOf('kantaron')?'buyuk':'can'),ok=D.lv>=b.lv&&(p.q>6||p.know[id]),herbs=Object.keys(b.use)
return '<div class="craft" style="--t:'+goods[b.k][2]+'"><i>'+goods[b.k][1]+'</i><div><b>'+b.n+' <u>×'+amount(b.k)+'</u></b><small>'+b.t+'<br>'+herbs.map(k=>cost(k,b.use[k])).join(' · ')+'</small></div><div class="do">'+(know?hot(btn('Yap',"craft.brew('"+id+"')",n>0),step&&p.q==8)+(n>1&&p.q>8?btn('Hepsi · '+n,"craft.brew('"+id+"',1)"):'')+(b.buff&&amount(b.k)?btn('İç'+(on(id)?' · '+Math.ceil(D.elx[id]/60)+' dk':''),"craft.drink('"+id+"')"):''):shop?hot(btn(D.lv<b.lv?'Sv. '+b.lv:'Öğren',"craft.learn('"+id+"')",ok),step&&p.q==7||ok&&p.q>8):'<small>'+(D.lv<b.lv?'Sv. '+b.lv:'Bitkiciden öğren')+'</small>')+'</div></div>'}
function herbPage(){let p=PR();return '<p class="say">'+(p.q<5?'“Hoş geldin. Önce ekipmanını Tamirciye göster, sonra bana uğra.”':p.q==5?'“Bana '+CRAFT.learnHerb+' '+RAW[herbHere()].n.toLocaleLowerCase('tr')+' getir, can iksirini öğreteyim.”':p.q==7?'“Güzel toplamışsın. Dikkatle izle.”':p.q==8?'“Şimdi sıra sende, ilk iksirini yap.”':'“Öğrendiğin iksiri istediğin yerde yapabilirsin.”')+'</p>'+Object.keys(BREW).map(id=>brewRow(id,true)).join('')+herbBook()}
const herbBook=()=>'<h2>Bitki defteri</h2>'+Object.keys(RAW).filter(k=>RAW[k].job=='h').map(k=>{let r=RAW[k];return '<div class="herbNote"><b style="color:'+r.ink+'">'+goods[k][1]+' '+r.n+'</b> <i>'+r.latin+'</i><small>'+r.fact+' <a href="'+r.src[1]+'" target="_blank" rel="noopener">Kaynak: '+r.src[0]+'</a></small></div>'}).join('')+'<small>Oyundaki etkiler kurgudur, sağlık önerisi değildir.</small>'
const mapName=m=>m?'40-60 haritası':'1-40 haritası'
function jobCard(j){let J=JOBS[j],L=lvOf(j),cur=gatherOn()&&gatherKind==j,top=L.l>=CRAFTMAX
return '<div class="jobCard'+(jobView==j?' on':'')+'" style="--t:'+J.ink+'"><div class="jobTop" role="button" tabindex="0" onclick="craft.view(\''+j+'\')"><span class="jobLv" style="--p:'+(top?100:L.x/L.need*100).toFixed(1)+'%"><b>'+L.l+'</b></span><span><b><s>'+J.icon+' </s>'+J.n+'</b><small>'+(top?'En yüksek seviye':L.x+' / '+L.need+' tecrübe')+'</small></span></div>'
+(cur?btn('Durdur','craft.stop()'):btn(J.afk,"craft.start('"+j+"')",afkOpen(j)&&!dg))+(afkOpen(j)?'':whyLocked(j))+'</div>'}
// meslek yolu: meslek seviyesiyle açılanlar
const jobPath=j=>[...CRAFT.yieldAt.map((lv,i)=>({lv,n:i+2+' parça',d:'bir '+JOBS[j].from})),...(CRAFT.bankBy=='char'?[]:[{lv:CRAFT.bank,n:'Banka',d:'çanta dolmaz'}]),...JOBS[j].path].sort((a,b)=>a.lv-b.lv)
function pathRow(j){let L=lvOf(j),P_=jobPath(j),nx=P_.find(x=>x.lv>L.l),left=-L.x;if(nx)for(let l=L.l;l<nx.lv;l++)left+=craftNeed(l)
return '<h2>Meslek yolu</h2><div class="jobPath">'+P_.map((x,i)=>{let b=P_[i+1],go=L.l>=x.lv,f=!go||!b?0:b.lv==x.lv?1:Math.min(1,(L.l-x.lv+L.x/L.need)/(b.lv-x.lv));return '<div class="'+(go?'got':x==nx?'next':'')+'"><i>'+(go?'✓':x.lv)+'</i>'+(b?'<em><u style="width:'+f*100+'%"></u></em>':'')+'<b>'+x.n+'</b><small>'+x.d+'<br>Sv. '+x.lv+'</small></div>'}).join('')+'</div><small>'+(nx?'Sıradaki açılış Sv. '+nx.lv+', '+left.toLocaleString('tr')+' tecrübe kaldı. ':'Bütün açılışlar tamam. ')+'1-40 haritasının parçaları 1, 40-60 haritasının parçaları 2 tecrübe verir.</small>'}
function toolBox(j){let J=JOBS[j],l=toolLv(j),C=CRAFT.tool,top=l>=C.cost.length,c=C.cost[l],know=learned(j),pc=x=>'%'+Math.round(x*100),sec=x=>(CRAFT.strike/(1+C.speed*x)).toFixed(2).replace('.',',')
let line=(n,a,b)=>'<span>'+n+'<b>'+a+(top?'':' <s>→ '+b+'</s>')+'</b></span>'
return '<h2>'+J.tool+' · Kademe '+l+'/'+C.cost.length+'</h2><div class="toolBox"><div class="pips">'+C.cost.map((_,i)=>'<i class="'+(i<l?'on':'')+'"></i>').join('')+'</div><div class="toolStat">'+line('Toplama hızı','+'+pc(C.speed*l),'+'+pc(C.speed*(l+1)))+line('Bir parça',sec(l)+' sn',sec(l+1)+' sn')+line('İki katı gelme şansı',pc(Math.min(1,C.twin*l)),pc(Math.min(1,C.twin*(l+1))))+'</div>'
+(top?'<small>En yüksek kademe. Her parça iki gelir.</small>':btn('Geliştir · '+c.toLocaleString('tr')+' ◆',"craft.upTool('"+j+"')",know&&D.g>=c)+'<small>'+(!know?'Mesleğin görevi bitince geliştirilir.':D.g<c?(c-Math.floor(D.g)).toLocaleString('tr')+' altın daha gerek.':'Elle ve AFK toplamada geçerli.')+'</small>')+'</div>'}
const bankSum=j=>Object.keys(RAW).reduce((n,k)=>n+(RAW[k].job==j?bankOf(k):0),0)
const closetLink=()=>'<h2>Gardırop</h2><small>Her sınıfın setini ayrı dolapta sakla, tek tuşla değiştir. Herkese açık.</small>'+btn('Gardırobu aç','openCloset()')
function bankBox(j){let open=bankOn(j),all=Object.keys(RAW).filter(k=>RAW[k].job==j&&bankOf(k)),bag=Object.keys(RAW).reduce((n,k)=>n+(RAW[k].job==j?bagOf(k):0),0)
if(!open&&!all.length)return '<h2>Banka</h2><div class="jobWhy"><b>🔒 '+(CRAFT.bankBy=='char'?'':JOBS[j].n+' ')+CRAFT.bank+'. seviyede açılır</b>Topladıkların çantaya değil bankaya gider ve sınırsız birikir. Çanta dolmadığı için AFK toplama hiç durmaz.</div>'
return '<h2>Banka</h2><small>Topladıkların buraya gelir, sınırı yok. Kit ve iksir yaparken buradan da harcanır.</small>'+all.map(k=>'<div class="unlock got"><i>'+goods[k][1]+'</i><div><b style="color:'+goods[k][2]+'">'+RAW[k].n+'</b><small>Tanesi '+RAW[k].price+' ◆</small></div><strong>'+bankOf(k).toLocaleString('tr')+'</strong>'+btn('100 sat',"craft.bankSell('"+k+"',100)",bankOf(k)>=100)+'</div>').join('')+(all.length?'':'<div class="jobWhy">Banka şimdilik boş.</div>')+(open&&bag?btn('Çantadaki '+bag+' parçayı bankaya koy',"craft.bankAll('"+j+"')"):'')}
// bu meslekle toplananlar ve yapılanlar: RAW, KITS ve BREW'dan kendiliğinden gelir
const unlockRow=(k,n,d,ok,state)=>'<div class="unlock'+(ok?' got':'')+'"><i>'+goods[k][1]+'</i><div><b style="color:'+goods[k][2]+'">'+n+'</b><small>'+d+'</small></div><span>'+state+'</span></div>'
function unlocks(j){let raws=Object.keys(RAW).filter(k=>RAW[k].job==j&&RAW[k].share.some(x=>x)),out='<h2>Toplayabildiklerin</h2>'
for(let k of raws){let R=RAW[k],ok=rawOpen(k);out+=unlockRow(k,R.n,(R.latin?'<i>'+R.latin+'</i><br>':'')+R.share.map((x,i)=>x?mapName(i):'').filter(Boolean).join(' ve '),ok,ok?'✓ Açık':'🔒 '+rawLock(k))}
out+='<h2>Yapabildiklerin</h2>'
for(let g of KITS)if(g.k&&RAW[g.ore].job==j){let ok=rawOpen(g.ore);out+=unlockRow(g.k,g.n,g.who+' ekipmanı onarır<br>'+CRAFT.kitCost+' '+RAW[g.ore].n.toLocaleLowerCase('tr')+', Tamirci yapar',ok,ok?'✓ Açık':'🔒 '+rawLock(g.ore))}
for(let id in BREW){let b=BREW[id];if(!Object.keys(b.use).some(k=>RAW[k].job==j))continue;let know=PR().know[id];out+=unlockRow(b.k,b.n,b.t+'<br>'+Object.keys(b.use).map(k=>b.use[k]+' '+RAW[k].n.toLocaleLowerCase('tr')).join(', '),know,know?'✓ Öğrenildi':D.lv>=b.lv?'Bitkiciden öğren':'🔒 '+b.lv+'. seviyede açılır')}
return out+'<small>Buradaki kilitler karakter seviyene ve haritana bağlıdır.</small>'}
// kilitli AFK butonunun altında: neden kilitli, hangi adımda ve göreve götüren buton
function whyLocked(j){let p=PR(),q=p.q,box=(h,b='')=>'<div class="jobWhy"><b>🔒 '+h+'</b>'+b+'</div>'
if(learned(j)&&!hasGhost())return box('İlk nöbetçinle açılır','Sen yakında beklersin, toplamayı nöbetçin yapar. İlk nöbetçin, 60. seviyede küllerinden doğunca gelir. Elle toplama her zaman açık.')+btn('Nöbetçiler','menu(6)')
if(D.lv<CRAFT.open)return box(CRAFT.open+'. seviyede açılır',learned(j)?'Mesleğin duruyor, toplamaya o seviyede devam edersin. Şu an Sv. '+D.lv+'.':'Görev o seviyeye gelince kendiliğinden başlar. Şu an Sv. '+D.lv+'.')
if(dg)return box('Görevi bitmedi','Zindandan çıkınca devam edebilirsin.')
if(j=='h'&&q<5)return box('Önce madencilik','Bitkicilik görevi, madencilik görevi bitince başlar.')
let S=j=='m'?[['Bakır topla · '+Math.min(CRAFT.learnOre,rawOf('bakir'))+'/'+CRAFT.learnOre,1],['Köydeki Tamirciden kit al',3],['Ekipmanını tamir et',4]]:[['Bitki topla · '+Math.min(CRAFT.learnHerb,herbCount())+'/'+CRAFT.learnHerb,5],['Köydeki Bitkiciden iksiri öğren',7],['İlk iksirini yap',8]]
return box(hasGhost()?'Görevi bitince açılır, bir kez yapılır':'Görev ve ilk nöbetçi gerekir',S.map(([n,l],i)=>q>l?'<s>✓ '+n+'</s>':(i+1)+'. '+n).join('<br>')+(hasGhost()?'':'<br>'+(S.length+1)+'. İlk nöbetçini kazan · Sv. 60'))+btn('Göreve git','craft.quest()').replace('<button ','<button class="hot" ')}
let jobView=''
function jobsPage(){let p=PR(),back=p.from&&p.from.map==keyNow(),B=[homeMap()?'buyuk':'can',...Object.keys(BREW)].filter((k,i,l)=>l.indexOf(k)==i),ids=Object.keys(JOBS)
jobView||=ids.find(j=>!learned(j))||ids[0];let J=JOBS[jobView]
return '<div class="jobs">'+ids.map(jobCard).join('')+'</div><small>'+(hasGhost()?'AFK’da sen yakında beklersin, toplamayı nöbetçin yapar. ':'')+(ids.every(bankOn)?'Topladıkların bankaya gider, AFK toplama durmaz.':'Her parça çantada bir yer kaplar (şu an '+D.stash.length+'/32). Çanta dolunca AFK toplama durur'+(ids.some(bankOn)?', bankası açık meslekte durmaz.':'.'))+'</small><div class="packActions">'+btn('Köye dön','craft.town()',!dg)+(back?btn('Geldiğin yere git','craft.back()',!dg):'')+'</div>'
+'<div class="jobBody" style="--t:'+J.ink+'"><h2 class="jobName">'+J.icon+' '+J.n+' · Sv. '+lvOf(jobView).l+'</h2><p>'+J.about+'</p>'+toolBox(jobView)+pathRow(jobView)+bankBox(jobView)+closetLink()
+(jobView=='m'&&duraBar()?'<h2>Ekipman</h2>'+duraBar()+'<small>'+[0,1].map(g=>KITS[g].n+' '+amount(KITS[g].k)+'/'+CRAFT.kitMax).join(' · ')+' · Kiti köydeki Tamirci yapar</small>':'')
+(jobView=='h'&&Object.keys(p.know).length?'<h2>İksir yap</h2>'+B.filter(id=>p.know[id]).map(id=>brewRow(id)).join(''):'')+unlocks(jobView)+'</div>'}
globalThis.craftPage=i=>i==11?smithPage():i==12?herbPage():jobsPage()
globalThis.craft={toolLv,strikeOf,upTool,bankAll,bankSell,rawOpen,rawLock,beat:()=>beat()%1,repair,kit:makeKit,brew,learn,drink,start:startGather,stop:()=>{stopGather();menu(13)},sell:sellRaw,town:toTown,back:goBack,raw:rawOf,lv:lvOf,nodes,far,live,key:keyNow,aim:()=>job?.n,working:()=>job?.work&&!job.ghost?job:null,ghostWork:()=>job?.work&&job.ghost&&!foeClose()?job:null,nudge,quest:()=>{closeMenu();nudge()},view:j=>{jobView=j;menu(13)},learned,broken:isBroken}
openMine=()=>{};$('mineBtn').onclick=$('jobBtn').onclick=()=>{PR().seen=1;menu(13)}
// açık Meslekler sayfası AFK toplarken yenilenir
{let l0=liveMenu,n=0,was='';liveMenu=()=>{l0();if(panel.hidden||tab!=13||!afk||pressing||++n%6)return;let s=D.stash.length+'|'+PR().m+'|'+PR().h;if(s!=was){was=s;menu(13)}}}
globalThis.gmCraft=i=>{if(i==0){D.lv=10;D.prof=null;D.elx={};closeMenu();return}
if(i==1)D.prof={...fresh(),q:9,m:1200,h:1200,know:Object.fromEntries(Object.keys(BREW).map(k=>[k,1]))}
if(i==2){PR();for(let k of ['bakir','gumus',herbHere()])for(let n=0;n<8&&room_()>1;n++)D.stash.push({kind:k,qty:1});for(let g of [0,1])if(amount(KITS[g].k)<5)deposit(KITS[g].k,5)}
if(i==5){let x=0;for(let l=1;l<CRAFT.bank;l++)x+=craftNeed(l);D.prof={...fresh(),...PR(),q:9,must:false,m:x,h:x}}
if(i==6){let T=PR().tool??={};for(let j in JOBS)T[j]=(toolLv(j)+1)%(CRAFT.tool.cost.length+1)}
if(i==3)PR().dur=[0,0];if(i==4)return toTown();gmDone()}
})()
