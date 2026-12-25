// Tier 0 seti, satıcı, küllerinden doğuş ve nöbetçiler
const EM=['Kül Amblemi','Kor Amblemi'] // Tier 0 ve Tier 1 para birimi
const T0SET=[{s:6,n:'Kül Muhafızı Eldiveni',p:25},{s:7,n:'Kül Muhafızı Botu',p:25},{s:2,n:'Kül Muhafızı Kaskı',p:35},{s:5,n:'Kül Muhafızı Pantolonu',p:45},{s:1,n:'Kül Muhafızı Göğüslüğü',p:50}]
function t0Item(s){let a=mkItem(3,s,60,1.05);a.set='T0';a.title=T0SET.find(x=>x.s==s).n;return a}
function setCount(gear=D.gear){return gear.filter(a=>a.set=='T0').length}
const setStep=()=>{let n=setCount();return n>=5?2:n>=2?1:0}
const setHero=()=>(D.path||0)==1?1+.1*setStep():1,setPet=()=>D.path==2?1+.1*setStep():1,setDrop=()=>D.path?0:.15*setStep()
function setBonusText(){let n=setCount(),k=setStep(),p=D.path||0,line=(need,vals,on)=>'<div class="'+(on?'on':'')+'">('+need+') '+vals.map((v,j)=>'<span class="'+(j==p?'me':'')+'">'+v+'</span>').join(' · ')+'</div>'
return '<div class="setb"><b>Kül Muhafızı seti · '+n+'/5</b>'+line(2,['Denge: +%15 drop','Kahraman: +%10 hasar','Sürü: +%10 pet hasarı'],k>0)+line(5,['Denge: +%30 drop','Kahraman: +%20 hasar','Sürü: +%20 pet hasarı'],k>1)+'<small>Bonus, seçili savaş tarzına göre çalışır: '+PATHS[p].n+'</small></div>'}
const canWear=a=>ilv(a)<=D.lv
function ownsSet(s){return D.gear.concat(D.stash,...D.spirits.map(x=>x.gear)).filter(a=>a.set=='T0'&&a.s==s).length}

// fareyle üstüne gelince açıklama
function tipFor(code){let [k,i]=code.split(':'),a=k=='v'?t0Item(+i):k=='g'?D.gear[i]:D.stash[i];if(!a||!a.v)return ''
return nameOf(a)+'<small>'+slots[a.s]+' · Sv. '+ilv(a)+'</small><p>'+statText(a).split('　').join('<br>')+'</p>'+(k=='g'?'':'<small>'+diffText(a)+'</small>')+(a.set?setBonusText():'')}
const tipEl=document.getElementById('tip')
addEventListener('pointermove',e=>{let b=e.pointerType=='mouse'&&e.target.closest?.('[data-tip]');if(!b){tipEl.hidden=true;return}
if(tipEl.dataset.c!==b.dataset.tip||tipEl.hidden){let h=tipFor(b.dataset.tip);if(!h){tipEl.hidden=true;return}tipEl.innerHTML=h;tipEl.dataset.c=b.dataset.tip;tipEl.hidden=false}
let w=tipEl.offsetWidth,h=tipEl.offsetHeight;tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX+16))+'px';tipEl.style.top=Math.max(6,Math.min(innerHeight-h-6,e.clientY+14))+'px'})
addEventListener('pointerdown',()=>tipEl.hidden=true,true)

// satıcı
function buySet(s){let x=T0SET.find(x=>x.s==s);if(D.em<x.p||D.stash.length>=32)return;D.em-=x.p;let a=t0Item(s);D.stash.push(a);save();menu(7);celebrate(a.title,'Çantana eklendi')}
function shopPage(){return '<div class="dgHead t0"><strong>Külbaz</strong><small>Tier 0 satıcısı</small><h2 style="justify-content:center">❖ '+D.em+' '+EM[0]+'</h2><small>'+T0ROOM.name+' bossundan (1-3) ve Sv. 60 zindanından (5) kazanılır.</small></div>'
+T0SET.map(x=>{let a=t0Item(x.s),own=ownsSet(x.s);return '<div class="shopRow" data-tip="v:'+x.s+'"><i>'+symbols[x.s]+'</i><div><b>'+x.n+'</b>'+(own?' <small style="display:inline;color:#8ff0c4">✓ sende var</small>':'')+'<small>'+statText(a)+'</small></div>'+btn(x.p+' ❖','buySet('+x.s+')',D.em>=x.p&&D.stash.length<32)+'</div>'}).join('')
+setBonusText()+'<div class="after"><div style="--t:#ffb52e"><i>🔒</i><div><b>Tier 1 set</b><small>'+EM[1]+' ile alınacak, önce tam Tier 0 gerekir. (Yakında)</small></div></div></div>'}
let npc=null
function buildNpc(){npc=group(S,2,0,-2.3);npc.rotation.y=-.25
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
function ghostHit(x){return Math.max(1,Math.round((baseAtk(60)+x.gear.reduce((n,a)=>n+itemStats(a).atk,0))*.5*ghostScale()))}
const rebornXp=()=>1+.25*Math.min(D.births,ghostOn().length)
let ghosts=[],ghostMat=null
function syncGhosts(){let want=ghostOn();while(ghosts.length>want.length)remove(ghosts.pop())
ghostMat??=new T.MeshStandardMaterial({color:0x8fb8ff,emissive:0x4a5cff,emissiveIntensity:.55,transparent:true,opacity:.5,roughness:.4,depthWrite:false})
while(ghosts.length<want.length){let o=group();o.cd=rand();o.position.copy(P);let m=(...a)=>{let x=part(o,0x8fb8ff,...a);x.material=ghostMat;return x}
m(0,1.02,0,.72,.7,.5,soft);m(0,1.62,0,.5,.54,.5,soft);m(0,1.94,-.03,.12,.3,.5,rock);m(0,.42,0,.62,.85,.5,cone).rotation.x=pi
for(let s of [-1,1]){m(s*.46,1.28,0,.4,.34,.46,rock);glow(o,0xfff0c0,s*.1,1.64,.25,.08,.05,.03)}
o.sword=group(o,-.52,1,.26);let b=part(o.sword,0xffffff,0,.62,0,.12,1.25,.07);b.material=ghostMat;ghosts.push(o)}}
function ghostUpdate(d){if(!ghosts.length)return
let list=ghostOn(),foe=nearest()
ghosts.forEach((o,i)=>{o.cd-=d;let ang=hero.rotation.y+pi+(i-(ghosts.length-1)/2)*.62,fight=foe&&en.includes(foe)&&dist(foe)<7.5&&clearShot(P,foe.position)
let a2=i/ghosts.length*2*pi+t*.25,aim=fight?foe.position.clone().add(new V(sin(a2)*1.45,0,cos(a2)*1.45)):P.clone().add(new V(sin(ang)*2.3,0,cos(ang)*2.3))
if(o.position.distanceTo(P)>12)o.position.copy(P);if(o.position.distanceTo(aim)>.2)walk(o,aim,d*7.5);bound(o.position);o.position.y=.12+.09*sin(t*3+i)
o.sword.rotation.x=o.cd>1?1.6:.5
if(fight&&o.position.distanceTo(foe.position)<2.1&&o.cd<=0){o.cd=1.3;walk(o,foe.position,0);hurt(foe,ghostHit(list[i]),'g');foe=nearest()}})}
function slotOk(){return D.slots<5||D.slots==5&&D.tal[1]>=TMAX}
function buySlot(){let p=SLOTP[D.slots];if(D.slots>=6||D.ess<p||!slotOk())return;D.ess-=p;D.slots++;syncGhosts();save();menu(6)}
function ghostFirst(i){let [x]=D.spirits.splice(i,1);D.spirits.unshift(x);syncGhosts();save();menu(6)}
// çantadaki en iyi parçaları nöbetçiye tak; çıkanlar çantaya döner
function ghostDress(i){let x=D.spirits[i],n=0;for(let a of D.stash.slice()){if(a.kind||worth(a)<=worth(x.gear[a.s]))continue;let j=D.stash.indexOf(a),old=x.gear[a.s];x.gear[a.s]=a;if(old.v)D.stash[j]=old;else D.stash.splice(j,1);n++}
if(n)celebrate(x.n,n+' parça takıldı');save();menu(6)}
function burnAsk(){menu(6);document.querySelector('article').innerHTML='<div class="dgHead burn"><strong>🔥 Küllerinden doğ</strong><p>Savaşçın <b>üstündeki eşyalarla</b> yanar ve nöbetçin olur. Sen 1. seviyeden yeni bir savaşçıyla başlarsın.</p><p><b>Kalır:</b> altın, amblem, ruh özü, petler, çantandaki eşyalar, nöbetçiler<br><b>Sıfırlanır:</b> seviye, stat, yetenek, haritalar ve bölge görevleri</p><small>Bu geri alınamaz. Her aktif nöbetçi +%25 tecrübe verir.</small><br>'+btn('Vazgeç','menu(6)')+' '+btn('Yan ve doğ','burn()')+'</div>'}
function burn(){if(D.lv<60||dg)return
D.births++;D.spirits.push({n:'Nöbetçi '+D.births,gear:D.gear});D.gear=[4,0,0,0,0,0,0,0].map((v,s)=>({s,v,r:0,tier:1,lv:1}))
Object.assign(D,{lv:1,xp:0,tal:[0,0,0,0,0],st:[0,0,0,0],won:D.won.map(()=>0),qp:[0,0,0,0,0,0],tasks:{},open:0,incoming:{}});D.dg.run=null
undoSale=null;syncPets();rally();syncGhosts();styleHero();go(0);D.h=max();save();hud()
let el=$('lvup');el.className='';el.innerHTML='<small>KÜLLERİNDEN DOĞDUN</small><strong>🔥</strong><div>'+D.spirits.at(-1).n+' artık yanında savaşıyor</div>';void el.offsetWidth;el.className='big'
for(let k=0;k<5;k++)burst(P,[0xff5a1a,0xffb03a,0xfff0b0,0xc7a8ff,0xff7a2a][k],1.4+k*1.1)}
function ghostPage(){let p=SLOTP[D.slots],on=ghostOn().length
return '<div class="dgHead ghost"><strong>Nöbetçiler</strong><h2 style="justify-content:center">✧ '+D.ess+' ruh özü</h2><small>Sv. 60 zindanı günde 3 öz verir.</small></div>'
+'<div class="slotRow">'+[0,1,2,3,4,5].map(i=>'<div class="'+(i<D.slots?'open':'')+'">'+(i<D.slots?(D.spirits[i]?'👻':'○'):'🔒')+'<small>'+(i<D.slots?(D.spirits[i]?D.spirits[i].n.replace('Nöbetçi','N.'):'Boş'):SLOTP[i]+' ✧')+'</small></div>').join('')+'</div>'
+(D.slots<6?row((D.slots+1)+'. yuva',p+' ruh özü'+(D.slots==5?' ve 12/12 Bilge yeteneği':''),btn('Aç · '+p+' ✧','buySlot()',D.ess>=p&&slotOk())):'<p>Altı yuva da açık.</p>')
+(D.lv>=60?'<div class="dgHead burn"><strong>🔥 Küllerinden doğ</strong><p>60. seviyedesin: yanıp nöbetçi bırakabilirsin. İstersen önce Tier 0 setini kas, zorunlu değil.</p>'+btn('Yanmaya hazırım','burnAsk()')+'</div>':'<p>60. seviyede savaşçın yanıp nöbetçi olabilir.</p>')
+D.spirits.map((x,i)=>'<div class="talent" style="--t:#c7a8ff"><i>👻</i><div><b>'+x.n+' <span>'+(i<D.slots?'Yanında':'Yedekte')+'</span></b><small>⚔ '+ghostHit(x)+' vuruş · Set '+setCount(x.gear)+'/5</small><small>'+x.gear.map((a,s)=>a.v?'<span style="color:'+colors[a.r]+'">'+symbols[s]+'</span>':'<span style="opacity:.3">'+symbols[s]+'</span>').join(' ')+'</small></div>'+btn('Donat','ghostDress('+i+')')+(i?btn('Öne al','ghostFirst('+i+')'):'')+'</div>').join('')
+(D.spirits.length?'<small>“Donat” çantandaki en iyi parçaları nöbetçiye takar. Nöbetçilerin gücü sen seviye atladıkça açılır'+(on?' (şu an %'+Math.round(ghostScale()*100)+')':'')+'.</small>':'')}
