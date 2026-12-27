// Tier 0 seti, satıcı, küllerinden doğuş ve nöbetçiler
const EM=['Kül Amblemi','Kor Amblemi','Alev Amblemi'] // Tier 0, 1 ve 2 para birimleri
const T0SET=[{s:6,n:'Kül Muhafızı Eldiveni',p:25},{s:7,n:'Kül Muhafızı Botu',p:25},{s:2,n:'Kül Muhafızı Kaskı',p:35},{s:5,n:'Kül Muhafızı Pantolonu',p:45},{s:1,n:'Kül Muhafızı Göğüslüğü',p:50}]
const T1P={6:30,7:30,2:40,5:50,1:60} // Tier 1: aynı parçanın Tier 0'ı + Kor Amblemi
const T2P={6:80,7:80,2:100,5:120,1:140,0:140,3:120,8:80,4:100,10:100,9:120},T2BACK=.75 // Tier 2: Alev Amblemi fiyatı ve geri satış oranı
const JEWEL={4:'Yüzüğü',9:'Kolyesi',10:'Küpesi',8:'Kemeri'},WEAPON={0:'Kılıcı',3:'Kalkanı'} // takı (kemer dahil), kılıç ve kalkan set bonusuna sayılmaz
const JEWELBOX=[4,4,8,9,10,10],J0P={0:50,3:45,8:25,4:35,10:35,9:45},J1P={0:60,3:50,8:30,4:40,10:40,9:50} // boss ganimeti (çift yuvalılar iki kat olası); T0 Kül Amblemi, T1 yükseltme Kor Amblemi fiyatı
// n: ad, hero: senin ve petlerin hasarı, drop: eşya düşme şansı, boss: bosslara hasar (hepsi adım başına, 5 parçada iki adım)
const TIER={T0:{n:'Kül',ink:'#ffd54a',hero:.1,drop:.15,boss:.1},T1:{n:'Kor',ink:'#ff9a3c',hero:.1,drop:.2,boss:.2},T2:{n:'Alev',ink:'#ff4b4b',hero:.1,drop:.25,boss:.32}},TIERS=['T0','T1','T2']
const isArmor=s=>T0SET.some(x=>x.s==s),rankOf=a=>TIERS.indexOf(a.set),inkOf=a=>TIER[a.set]?.ink||colors[a.r]
function setItem(t,s){let a=mkItem(3,s,60,1,t);a.title=(isArmor(s)?T0SET.find(x=>x.s==s).n.replace('Kül',TIER[t].n):TIER[t].n+' Muhafızı '+(JEWEL[s]||WEAPON[s]))+' ('+t+')';return a}
const SHOPROWS=[['Set parçaları',T0SET.map(x=>x.s)],['Kılıç ve kalkan',[0,3]],['Takılar',[4,10,9,8]]],SETLOOT=[...T0SET.map(x=>x.s),0,3] // set bosslarının düşürdükleri
const t0Item=s=>setItem('T0',s)
// üst kademe parça alt kademe setine de sayılır, yükseltirken bonus kaybolmaz
function setCount(gear=D.gear,t='T0'){return gear.filter(a=>a.set&&isArmor(a.s)&&rankOf(a)>=TIERS.indexOf(t)).length}
const stepOf=n=>n>=5?2:n>=2?1:0
const setBest=k=>Math.max(...TIERS.map(t=>TIER[t][k]*stepOf(setCount(D.gear,t))))
const setPow=()=>setBest('hero'),setBoss=()=>setBest('boss')
const setHero=()=>1+setPow(),setDrop=()=>setBest('drop')
function setBonusText(t='T0'){let S=TIER[t],pc=v=>Math.round(v*100),n=setCount(D.gear,t),k=stepOf(n),line=(need,m,on)=>'<div class="'+(on?'on':'')+'">('+need+') Bosslara +%'+pc(S.boss*m)+' hasar · Sen ve petlerin +%'+pc(S.hero*m)+' hasar · +%'+pc(S.drop*m)+' drop</div>'
return '<div class="setb"><b style="color:'+S.ink+'">'+S.n+' Muhafızı seti · '+n+'/5</b>'+line(2,1,k>0)+line(5,2,k>1)+(t=='T0'?'':'<small>Alt kademenin bonusunun yerine geçer.</small>')+'</div>'}
const canWear=a=>ilv(a)<=D.lv
function ownsSet(s){return D.gear.concat(D.stash,...D.spirits.map(x=>x.gear)).filter(a=>a.set=='T0'&&a.s==s).length}

// fareyle üstüne gelince açıklama
function tipFor(code){let [k,i]=code.split(':'),a=k=='v'?t0Item(+i):k=='w'?setItem('T1',+i):k=='x'?setItem('T2',+i):k=='g'?D.gear[i]:D.stash[i];if(!a||!a.v)return ''
return nameOf(a)+'<small>'+slots[a.s]+' · Sv. '+ilv(a)+'</small><p>'+statText(a).split('　').join('<br>')+'</p>'+(k=='g'?'':'<small>'+diffText(a)+'</small>')+(a.set&&isArmor(a.s)?setBonusText(a.set):'')}
const tipEl=document.getElementById('tip')
addEventListener('pointermove',e=>{let b=e.pointerType=='mouse'&&e.target.closest?.('[data-tip]');if(!b){tipEl.hidden=true;return}
if(tipEl.dataset.c!==b.dataset.tip||tipEl.hidden){let h=tipFor(b.dataset.tip);if(!h){tipEl.hidden=true;return}tipEl.innerHTML=h;tipEl.dataset.c=b.dataset.tip;tipEl.hidden=false}
let w=tipEl.offsetWidth,h=tipEl.offsetHeight;tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX+16))+'px';tipEl.style.top=Math.max(6,Math.min(innerHeight-h-6,e.clientY+14))+'px'})
addEventListener('pointerdown',()=>tipEl.hidden=true,true)

// satıcı
const shopPrice=(s,up)=>up?T1P[s]||J1P[s]:J0P[s]||T0SET.find(x=>x.s==s).p
function buySet(s){let p=shopPrice(s);if(D.em<p||D.stash.length>=32)return;D.em-=p;let a=t0Item(s);D.stash.push(a);save();menu(7);celebrate(a.title,'Çantana eklendi')}
let shopTab=0
function haveT0(){return T0SET.filter(x=>D.gear.concat(D.stash).some(a=>a.set&&a.s==x.s)).length}
function buyT1(s){let p=shopPrice(s,true),g=GEARS.find(k=>typeOf(k)==s&&D.gear[k].set=='T0'),worn0=g!==undefined,j=D.stash.findIndex(a=>a.set=='T0'&&a.s==s);if(D.em1<p||haveT0()<5||!worn0&&j<0)return
D.em1-=p;let a=setItem('T1',s);if(worn0)D.gear[g]=a;else D.stash[j]=a;styleHero();save();menu(7);celebrate(a.title,worn0?'Yükseltildi ve üstünde':'Çantanda yükseltildi')}
function swapEm(){if(D.em<10)return;D.em-=10;D.em1++;save();menu(7)}
// Tier 2: Alev Amblemiyle alınır, fazlası fiyatın %75'ine geri satılır
const t2Back=s=>Math.round(T2P[s]*T2BACK)
function buyT2(s){if(D.em2<T2P[s]||D.stash.length>=32)return;D.em2-=T2P[s];let a=setItem('T2',s);D.stash.push(a);undoSale=null;save();menu(7);celebrate(a.title,'Çantana eklendi')}
function sellT2(j){let a=D.stash[j];if(!a||a.set!='T2'||a.lock||a.gem)return
let gain=t2Back(a.s),at=tab;undoSale={items:[a],gain,cur:'em2'};D.em2+=gain;D.stash.splice(j,1);refill();selected=-1;bagNotice=a.title+' satıldı · +'+gain+' '+EM[2];save();menu(at)}
function shopT2(){let left=D.stash.map((a,j)=>[a,j]).filter(([a])=>a.set=='T2')
return '<div class="dgHead t0 t2"><strong>Külbaz</strong><h2 style="justify-content:center">'+logo('em2')+'&nbsp;'+D.em2+' '+EM[2]+'</h2><small>'+ROOM.t2.name+', '+ROOM.t2w.name+' ve '+ROOM.t2j.name+' bosslarından kesiş başına 1 kazanılır.</small></div>'
+(left.length?'<h2>Çantandaki Tier 2</h2><small>Fazlasını fiyatının %'+T2BACK*100+'’ine geri satabilir ya da Nöbetçiler sayfasında “Donat” ile ruhlarına takabilirsin.</small>'+left.map(([a,j])=>'<div class="shopRow" style="--c:'+inkOf(a)+'" data-tip="s:'+j+'"><i>'+symbols[a.s]+'</i><div><b>'+a.title+'</b><small>'+statText(a)+'</small></div>'+btn(a.lock?'Kilitli':a.gem?'Taşlı':'Sat · '+t2Back(a.s)+' '+logo('em2'),'sellT2('+j+')',!a.lock&&!a.gem)+'</div>').join(''):'')
+(undoSale?.cur=='em2'?btn('Satışı geri al','restoreSale()'):'')
+SHOPROWS.map(([h,l])=>'<h2>'+h+'</h2>'+l.map(s=>{let a=setItem('T2',s),n=D.gear.concat(D.stash).filter(b=>b.s==s&&b.set=='T2').length
return '<div class="shopRow" style="--c:'+inkOf(a)+'" data-tip="x:'+s+'"><i>'+symbols[s]+'</i><div><b>'+a.title+'</b>'+(n?' <small style="display:inline;color:#8ff0c4">✓ sende '+(n>1?n+' tane ':'')+'var</small>':'')+'<small>'+statText(a)+'</small></div>'+btn(T2P[s]+' '+logo('em2'),'buyT2('+s+')',D.em2>=T2P[s]&&D.stash.length<32)+'</div>'}).join('')).join('')+setBonusText('T2')}
function shopPage(){let up=shopTab==1,tabs='<div class="bagTabs shop3">'+[['em',0],['em1',1],['em2',2]].map(([k,i])=>btn('Tier '+i+' · '+D[k]+' '+logo(k),'shopTab='+i+';menu(7)',shopTab!=i)).join('')+'</div>'
if(shopTab==2)return tabs+shopT2()
return tabs+'<div class="dgHead t0 '+(up?'t1':'')+'"><strong>Külbaz</strong><h2 style="justify-content:center">'+logo(up?'em1':'em')+'&nbsp;'+(up?D.em1:D.em)+' '+EM[shopTab]+'</h2><small>'+(up?ROOM.t1.name+' bossundan (1-3) kazanılır. Her parça, aynı parçanın Tier 0’ını yükseltir. Önce tam Tier 0 gerekir ('+haveT0()+'/5).':ROOM.t0.name+' bossundan (1-3) ve Sv. 60 zindanından (5) kazanılır.')+'</small>'+(up?'<br>'+holdBtn('10 '+logo('em')+' → 1 '+logo('em1'),'swapEm()',D.em>=10):'')+'</div>'
+SHOPROWS.map(([h,l])=>'<h2>'+h+'</h2>'+l.map(s=>{let x={s},a=setItem(up?'T1':'T0',s),n=D.gear.concat(D.stash).filter(b=>b.s==s&&rankOf(b)>=rankOf(a)).length,own=n>0,base=D.gear.concat(D.stash).some(b=>b.s==x.s&&b.set=='T0'),p=shopPrice(s,up)
return '<div class="shopRow" style="--c:'+inkOf(a)+'" data-tip="'+(up?'w:':'v:')+x.s+'"><i>'+symbols[x.s]+'</i><div><b>'+a.title+'</b>'+(own?' <small style="display:inline;color:#8ff0c4">✓ sende '+(n>1?n+' tane ':'')+'var</small>':'')+'<small>'+statText(a)+(up&&!base&&!own?'<br>Tier 0 parçası gerekli':'')+'</small></div>'+btn(p+' '+logo(up?'em1':'em'),(up?'buyT1(':'buySet(')+x.s+')',up?D.em1>=p&&base&&haveT0()>=5:D.em>=p&&D.stash.length<32)+'</div>'}).join('')).join('')+setBonusText(up?'T1':'T0')}
let npc=null
function buildNpc(){npc=group(S,2,0,-2.3);npc.rotation.y=-.25;npc.visible=false // yalnız boss odalarında
part(npc,0x2c2438,0,.62,0,.92,1.25,.8,cone);part(npc,0x3b2f4d,0,1.12,0,.72,.5,.56,soft);part(npc,0x201a2b,0,1.58,0,.6,.66,.62,cone);part(npc,0x0b0910,0,1.44,.17,.34,.28,.24,soft)
for(let s of [-1,1]){glow(npc,0xffa53a,s*.075,1.46,.3,.06,.06,.03);part(npc,0x3b2f4d,s*.4,1.02,.16,.22,.5,.24,soft).rotation.x=-.6}
part(npc,0x5a3a22,.62,.9,.3,.08,1.8,.08);glow(npc,0xffc24a,.62,1.72,.3,.24,.3,.24,rock)
part(npc,0x5a3a22,-1.05,.36,.3,.9,.7,.62);part(npc,0x8d2f2a,-1.05,.74,.3,1,.08,.72);for(let j=0;j<3;j++)glow(npc,[0xffd54a,0xff8a3a,0xc7a8ff][j],-1.32+j*.27,.87,.3,.14,.18,.14,rock)
ring(npc,0xffd54a,1.15)
let c=document.createElement('canvas');c.width=512;c.height=128;let g=c.getContext('2d');g.textAlign='center';g.lineWidth=8;g.strokeStyle='#000';g.font='bold 52px Georgia';g.fillStyle='#ffe08a';g.strokeText('❖ Külbaz',256,54);g.fillText('❖ Külbaz',256,54);g.font='32px system-ui';g.fillStyle='#fff';g.strokeText('Set satıcısı',256,102);g.fillText('Set satıcısı',256,102)
let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.scale.set(2.3,.58,1);sp.position.y=2.45;npc.add(sp)}
let shopWalk=false
function clickNpc(ray){if(!npc?.visible||ray.ray.distanceToPoint(npc.position.clone().add(new V(0,1,0)))>1.1)return false
if(P.distanceTo(npc.position)<4){menu(7);return true}
if(!afk){manual();dest=npc.position.clone().add(new V(-1,0,1.1));shopWalk=true}else menu(7);return true}

// nöbetçiler
const SLOTP=[0,20,50,100,250,500]
const ghostOn=()=>D.spirits.slice(0,D.slots)
const ghostScale=()=>Math.min(1,((D.lv+10)/70)**2)
function ghostHit(x){return Math.max(1,Math.round((baseAtk(60)+x.gear.reduce((n,a)=>n+itemStats(a).atk,0))*1.2*ghostScale()*soulTal()))}
// Nöbetçi, sen vururken verdiğin hasarın payını tekrarlar: ilk beşi %50, altıncısı %100. Kendi donanımının vuruşu daha büyükse (seviye atlarken) o geçerli
const ghostShare=i=>(i==5?1:.5)*soulTal()
function ghostStrike(o,i,x,foe){let own=ghostHit(x),n=o.echo*ghostShare(i);o.echo=0;if(n>own*foeMul(foe)*(1+.8*crit()))hurt(foe,n,'e');else hurt(foe,own,'g')}
// Açılan her yuva tecrübeye kalıcı +%100 ekler; bedava gelen ilk yuva ilk doğuştan sonra sayılır
const slotXp=()=>1+(D.slots-1+(D.births>0?1:0))*rebornTal(),slotXpText=()=>'+%'+Math.round((slotXp()-1)*100)
let ghosts=[],ghostMat=null
function syncGhosts(){let want=ghostOn();while(ghosts.length>want.length)remove(ghosts.pop())
ghostMat??=new T.MeshStandardMaterial({color:0x8fb8ff,emissive:0x4a5cff,emissiveIntensity:.55,transparent:true,opacity:.5,roughness:.4,depthWrite:false})
while(ghosts.length<want.length){let o=group();o.cd=rand();o.echo=0;o.position.copy(P);let m=(...a)=>{let x=part(o,0x8fb8ff,...a);x.material=ghostMat;return x}
m(0,1.02,0,.72,.7,.5,soft);m(0,1.62,0,.5,.54,.5,soft);m(0,1.94,-.03,.12,.3,.5,rock);m(0,.42,0,.62,.85,.5,cone).rotation.x=pi
for(let s of [-1,1]){m(s*.46,1.28,0,.4,.34,.46,rock);glow(o,0xfff0c0,s*.1,1.64,.25,.08,.05,.03)}
o.sword=group(o,-.52,1,.26);let b=part(o.sword,0xffffff,0,.62,0,.12,1.25,.07);b.material=ghostMat;ghosts.push(o)}}
function ghostUpdate(d){if(!ghosts.length)return
let list=ghostOn(),foe=nearest()
ghosts.forEach((o,i)=>{o.cd-=d;let ang=hero.rotation.y+pi+(i-(ghosts.length-1)/2)*.62,fight=foe&&en.includes(foe)&&dist(foe)<7.5&&clearShot(P,foe.position)
let a2=i/ghosts.length*2*pi+t*.25,aim=fight?foe.position.clone().add(new V(sin(a2)*1.45,0,cos(a2)*1.45)):P.clone().add(new V(sin(ang)*2.3,0,cos(ang)*2.3))
if(o.position.distanceTo(P)>12)o.position.copy(P);if(o.position.distanceTo(aim)>.2)walk(o,aim,d*7.5);bound(o.position);o.position.y=.12+.09*sin(t*3+i)
o.sword.rotation.x=o.cd>1?1.6:.5
if(!fight)o.echo=0;else if(o.position.distanceTo(foe.position)<2.1&&o.cd<=0){o.cd=1.3;walk(o,foe.position,0);ghostStrike(o,i,list[i],foe);foe=nearest()}})}
function slotOk(){return D.slots<5||D.slots==5&&D.tal[6]>0}
function buySlot(){let p=SLOTP[D.slots];if(D.slots>=6||D.ess<p||!slotOk())return;D.ess-=p;D.slots++;syncGhosts();save();hud();menu(6);celebrate(D.slots+'. yuva açıldı','Kalıcı tecrübe bonusun: '+slotXpText())}
function ghostFirst(i){let [x]=D.spirits.splice(i,1);D.spirits.unshift(x);syncGhosts();save();menu(6)}
// çantadaki en iyi parçaları nöbetçiye tak; çıkanlar çantaya döner
function ghostDress(i){let x=D.spirits[i],n=0;for(let a of D.stash.slice()){if(a.kind)continue;let k=slotFor(a,x.gear),old=x.gear[k];if(worth(a)<=worth(old))continue;let j=D.stash.indexOf(a);x.gear[k]=a;if(old.v)D.stash[j]=old;else D.stash.splice(j,1);n++}
if(n)celebrate(x.n,n+' parça takıldı');save();menu(6)}
function burnAsk(){menu(6);document.querySelector('article').innerHTML='<div class="dgHead burn"><strong>🔥 Küllerinden doğ</strong><p>Savaşçın <b>üstündeki eşyalarla</b> yanar ve nöbetçin olur. Sen 1. seviyeden yeni bir savaşçıyla başlarsın.</p><p><b>Kalır:</b> altın, amblem, ruh özü, petler, çantandaki eşyalar, nöbetçiler<br><b>Sıfırlanır:</b> seviye, stat, beceri, seviyeden gelen yetenek puanları, haritalar ve bölge görevleri</p><p><b>Kazanırsın:</b> '+(D.births<5?'1 kalıcı yetenek puanı':D.births==5?'5 kalıcı yetenek puanı':'yeni bir nöbetçi (doğuş puanlarının hepsi alındı)')+'</p><small>Bu geri alınamaz. Doğduktan sonra tecrübe bonusun: <b>+%'+D.slots*100+'</b>, Kül bilgesi yeteneği bunu artırır. Açtığın her yuva +%100 ekler ve hiç sıfırlanmaz.</small><br>'+btn('Vazgeç','menu(6)')+' '+btn('Yan ve doğ','burn()')+'</div>'}
function burn(){if(D.lv<60||dg)return
D.births++;D.spirits.push({n:'Nöbetçi '+D.births,gear:D.gear});D.gear=freshGear()
Object.assign(D,{lv:1,xp:0,tal:TAL0(),st:ST0(),sk:{...SK0},won:D.won.map(()=>0),qp:[0,0,0,0,0,0],tasks:{},open:0,incoming:{}});D.dg.run=null
undoSale=null;syncPets();rally();syncGhosts();styleHero();go(0);D.h=max();save();hud()
let el=$('lvup');el.className='';el.innerHTML='<small>KÜLLERİNDEN DOĞDUN</small><strong>🔥</strong><div>'+D.spirits.at(-1).n+' artık yanında savaşıyor</div>';void el.offsetWidth;el.className='big'
for(let k=0;k<5;k++)burst(P,[0xff5a1a,0xffb03a,0xfff0b0,0xc7a8ff,0xff7a2a][k],1.4+k*1.1)}
function ghostPage(){let p=SLOTP[D.slots],on=ghostOn().length
return '<div class="dgHead ghost"><strong>Nöbetçiler</strong><h2 style="justify-content:center">'+logo('ess')+'&nbsp;'+D.ess+' ruh özü</h2><small>En çok Dünya haritasındaki (M) ruh bosslarından gelir. Sv. 60 zindanı günde 3 öz verir, boss odaları da düşürür.</small></div>'
+'<div class="slotRow">'+[0,1,2,3,4,5].map(i=>'<div class="'+(i<D.slots?'open':'')+'">'+(i<D.slots?(D.spirits[i]?'👻':'○'):'🔒')+'<small>'+(i<D.slots?(D.spirits[i]?D.spirits[i].n.replace('Nöbetçi','N.'):'Boş'):SLOTP[i]+' '+logo('ess'))+'</small></div>').join('')+'</div>'
+row('✦ Tecrübe bonusu: '+slotXpText(),'Açtığın her yuva kalıcı +%100 tecrübe verir, küllerinden doğunca sıfırlanmaz.'+(D.births?'':' Baştan açık olan ilk yuvanın bonusu ilk doğuşunda başlar.'),'')
+(D.slots<6?row((D.slots+1)+'. yuva',p+' ruh özü'+(D.slots==5?' ve “Altıncı yuva” yeteneği':'')+' · +%100 tecrübe',btn('Aç · '+p+' '+logo('ess'),'buySlot()',D.ess>=p&&slotOk())):'<p>Altı yuva da açık.</p>')
+(D.lv>=60?'<div class="dgHead burn"><strong>🔥 Küllerinden doğ</strong><p>60. seviyedesin: yanıp nöbetçi bırakabilirsin. Kül Adası 1, Kor Adası 2, Alev Adası 3 aktif nöbetçi ister.</p>'+btn('Yanmaya hazırım','burnAsk()')+'</div>':'<p>60. seviyede savaşçın yanıp nöbetçi olabilir.</p>')
+D.spirits.map((x,i)=>'<div class="talent" style="--t:#c7a8ff"><i>👻</i><div><b>'+x.n+' <span>'+(i<D.slots?'Yanında':'Yedekte')+'</span></b><small>⚔ '+(i<D.slots?'Senin hasarının %'+Math.round(ghostShare(i)*1000)/10+'’i':'Yedekte vurmaz')+' · Set '+setCount(x.gear)+'/5</small><small>'+x.gear.map((a,s)=>a.v?'<span style="color:'+inkOf(a)+'">'+symbols[typeOf(s)]+'</span>':'<span style="opacity:.3">'+symbols[typeOf(s)]+'</span>').join(' ')+'</small></div>'+btn('Donat','ghostDress('+i+')')+(i?btn('Öne al','ghostFirst('+i+')'):'')+'</div>').join('')
+(D.spirits.length?'<small>“Donat” çantandaki en iyi parçaları nöbetçiye takar. Nöbetçiler senin hasarının bir payı kadar vurur, altıncısı diğerlerinin iki katıdır. Ruh efendisi yeteneği bu payı artırır; sen güçlendikçe onlar da güçlenir. Seviye atlarken kendi donanımları daha güçlüyse onunla vururlar.</small>':'')}

// paralar: her birinin kendi logosu var, altın görünen her yerde birlikte görünür
const LOGO={
g:'<circle cx="12" cy="12" r="9.500" fill="#f3b93b" stroke="#7a4b0c" stroke-width="1.600"/><circle cx="12" cy="12" r="6.200" fill="none" stroke="#fff0b0" stroke-width="1.400"/><path d="M12 8L15 12L12 16L9 12Z" fill="#8a560f"/>',
em:'<path d="M12 1.500L21.500 5V12Q21 19 12 22.500Q3 19 2.500 12V5Z" fill="#e0a91c" stroke="#5a3d06" stroke-width="1.500"/><path d="M12 5Q17 10 15.500 14.500Q14.500 18 12 18Q9.500 18 8.500 14.500Q8.300 12 10 10.500Q10.500 12.500 11.500 12.500Q12.800 9.500 12 5Z" fill="#fff6c4"/>',
em1:'<path d="M12 1L21.500 6.500V17.500L12 23L2.500 17.500V6.500Z" fill="#e06a12" stroke="#542203" stroke-width="1.500"/><path d="M12 4.500Q18 10 16.200 15Q15 19 12 19Q9 19 7.800 15Q7.500 12 9.800 10Q10.300 12.500 11.500 12.500Q13 9 12 4.500Z" fill="#ffd08a"/><path d="M12 12Q14.500 15 12 17.600Q9.500 15 12 12Z" fill="#fff3b8"/>',
em2:'<path d="M12 .8L15.800 5.200L21.800 6.200L20.500 12L21.800 17.800L15.800 18.800L12 23.200L8.200 18.800L2.200 17.800L3.500 12L2.200 6.200L8.200 5.200Z" fill="#c81e1e" stroke="#4d0606" stroke-width="1.500"/><path d="M12 4.800Q17.500 10 16 14.800Q14.800 18.500 12 18.500Q9.200 18.500 8 14.800Q7.700 12 9.800 10.200Q10.300 12.500 11.500 12.500Q13 9 12 4.800Z" fill="#ff9d8a"/><path d="M12 12Q14.300 15 12 17.300Q9.700 15 12 12Z" fill="#fff1ec"/>',
ess:'<path d="M12 1.500Q20 10.500 19 15.500Q17.800 22.500 12 22.500Q6.200 22.500 5 15.500Q4 10.500 12 1.500Z" fill="#8f6bff" stroke="#2f1c70" stroke-width="1.500"/><circle cx="9.300" cy="14.500" r="1.700" fill="#fff"/><circle cx="14.700" cy="14.500" r="1.700" fill="#fff"/>'}
const logo=k=>'<svg class="logo" viewBox="0 0 24 24">'+LOGO[k]+'</svg>'
const PURSE=[['g','Altın','#ffda91'],['em',EM[0],TIER.T0.ink],['em1',EM[1],TIER.T1.ink],['em2',EM[2],TIER.T2.ink],['ess','Ruh özü','#c7a8ff']]
const coinNum=n=>n>=1e6?(Math.floor(n/1e4)/100).toString().replace('.',',')+' M':n.toLocaleString('tr')
function money(){return '<span class="money">'+PURSE.map(x=>'<span title="'+x[1]+'" style="color:'+x[2]+'">'+logo(x[0])+coinNum(D[x[0]])+'</span>').join('')+'</span>'}
function purse(){return '<div class="purse">'+PURSE.map(x=>'<div style="--t:'+x[2]+'">'+logo(x[0])+'<b>'+coinNum(D[x[0]])+'</b><small>'+x[1]+'</small></div>').join('')+'</div>'}
