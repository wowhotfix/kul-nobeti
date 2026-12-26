// Tier 0 seti, satıcı, küllerinden doğuş ve nöbetçiler
const EM=['Kül Amblemi','Kor Amblemi'] // Tier 0 ve Tier 1 para birimi
const T0SET=[{s:6,n:'Kül Muhafızı Eldiveni',p:25},{s:7,n:'Kül Muhafızı Botu',p:25},{s:2,n:'Kül Muhafızı Kaskı',p:35},{s:5,n:'Kül Muhafızı Pantolonu',p:45},{s:1,n:'Kül Muhafızı Göğüslüğü',p:50}]
const T1P={6:30,7:30,2:40,5:50,1:60} // Tier 1: aynı parçanın Tier 0'ı + Kor Amblemi
function setItem(t,s){let up=t=='T1',a=mkItem(3,s,60,up?1.3:1.05);a.set=t;a.title=T0SET.find(x=>x.s==s).n.replace('Kül',up?'Kor':'Kül');return a}
const t0Item=s=>setItem('T0',s)
// Tier 1 parçası Tier 0 setine de sayılır, yükseltirken bonus kaybolmaz
function setCount(gear=D.gear,t='T0'){return gear.filter(a=>a.set=='T1'||a.set==t).length}
const stepOf=n=>n>=5?2:n>=2?1:0
const setPow=()=>Math.max(.1*stepOf(setCount()),.15*stepOf(setCount(D.gear,'T1')))
const setHero=()=>(D.path||0)==1?1+setPow():1,setPet=()=>D.path==2?1+setPow():1,setDrop=()=>D.path?0:Math.max(.15*stepOf(setCount()),.2*stepOf(setCount(D.gear,'T1')))
function setBonusText(t='T0'){let up=t=='T1',n=setCount(D.gear,t),k=stepOf(n),p=D.path||0,line=(need,m,on)=>'<div class="'+(on?'on':'')+'">('+need+') '+['Denge: +%'+m*(up?20:15)+' drop','Kahraman: +%'+m*(up?15:10)+' hasar','Sürü: +%'+m*(up?15:10)+' pet hasarı'].map((v,j)=>'<span class="'+(j==p?'me':'')+'">'+v+'</span>').join(' · ')+'</div>'
return '<div class="setb"><b>'+(up?'Kor':'Kül')+' Muhafızı seti · '+n+'/5</b>'+line(2,1,k>0)+line(5,2,k>1)+'<small>Bonus, seçili savaş tarzına göre çalışır: '+PATHS[p].n+(up?'. Tier 0 bonusunun yerine geçer.':'')+'</small></div>'}
const canWear=a=>ilv(a)<=D.lv
function ownsSet(s){return D.gear.concat(D.stash,...D.spirits.map(x=>x.gear)).filter(a=>a.set=='T0'&&a.s==s).length}

// fareyle üstüne gelince açıklama
function tipFor(code){let [k,i]=code.split(':'),a=k=='v'?t0Item(+i):k=='w'?setItem('T1',+i):k=='g'?D.gear[i]:D.stash[i];if(!a||!a.v)return ''
return nameOf(a)+'<small>'+slots[a.s]+' · Sv. '+ilv(a)+'</small><p>'+statText(a).split('　').join('<br>')+'</p>'+(k=='g'?'':'<small>'+diffText(a)+'</small>')+(a.set?setBonusText(a.set):'')}
const tipEl=document.getElementById('tip')
addEventListener('pointermove',e=>{let b=e.pointerType=='mouse'&&e.target.closest?.('[data-tip]');if(!b){tipEl.hidden=true;return}
if(tipEl.dataset.c!==b.dataset.tip||tipEl.hidden){let h=tipFor(b.dataset.tip);if(!h){tipEl.hidden=true;return}tipEl.innerHTML=h;tipEl.dataset.c=b.dataset.tip;tipEl.hidden=false}
let w=tipEl.offsetWidth,h=tipEl.offsetHeight;tipEl.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX+16))+'px';tipEl.style.top=Math.max(6,Math.min(innerHeight-h-6,e.clientY+14))+'px'})
addEventListener('pointerdown',()=>tipEl.hidden=true,true)

// satıcı
function buySet(s){let x=T0SET.find(x=>x.s==s);if(D.em<x.p||D.stash.length>=32)return;D.em-=x.p;let a=t0Item(s);D.stash.push(a);save();menu(7);celebrate(a.title,'Çantana eklendi')}
let shopTab=0
function haveT0(){return T0SET.filter(x=>D.gear.concat(D.stash).some(a=>a.set&&a.s==x.s)).length}
function buyT1(s){let g=D.gear[s].set=='T0',j=D.stash.findIndex(a=>a.set=='T0'&&a.s==s);if(D.em1<T1P[s]||haveT0()<5||!g&&j<0)return
D.em1-=T1P[s];let a=setItem('T1',s);if(g)D.gear[s]=a;else D.stash[j]=a;styleHero();save();menu(7);celebrate(a.title,g?'Yükseltildi ve üstünde':'Çantanda yükseltildi')}
function swapEm(){if(D.em<10)return;D.em-=10;D.em1++;save();menu(7)}
function shopPage(){let up=shopTab==1
return '<div class="bagTabs">'+btn('Tier 0 · '+D.em+' '+logo('em'),'shopTab=0;menu(7)',up)+btn('Tier 1 · '+D.em1+' '+logo('em1'),'shopTab=1;menu(7)',!up)+'</div><div class="dgHead t0 '+(up?'t1':'')+'"><strong>Külbaz</strong><h2 style="justify-content:center">'+logo(up?'em1':'em')+'&nbsp;'+(up?D.em1:D.em)+' '+EM[shopTab]+'</h2><small>'+(up?ROOM.t1.name+' bossundan (1-3) kazanılır. Her parça, aynı parçanın Tier 0’ını yükseltir. Önce tam Tier 0 gerekir ('+haveT0()+'/5).':ROOM.t0.name+' bossundan (1-3) ve Sv. 60 zindanından (5) kazanılır.')+'</small>'+(up?'<br>'+holdBtn('10 '+logo('em')+' → 1 '+logo('em1'),'swapEm()',D.em>=10):'')+'</div>'
+T0SET.map(x=>{let a=setItem(up?'T1':'T0',x.s),own=D.gear.concat(D.stash).some(b=>b.s==x.s&&(b.set==a.set||b.set=='T1')),base=D.gear.concat(D.stash).some(b=>b.s==x.s&&b.set=='T0'),p=up?T1P[x.s]:x.p
return '<div class="shopRow" data-tip="'+(up?'w:':'v:')+x.s+'"><i>'+symbols[x.s]+'</i><div><b>'+a.title+'</b>'+(own?' <small style="display:inline;color:#8ff0c4">✓ sende var</small>':'')+'<small>'+statText(a)+(up&&!base&&!own?'<br>Tier 0 parçası gerekli':'')+'</small></div>'+btn(p+' '+logo(up?'em1':'em'),(up?'buyT1(':'buySet(')+x.s+')',up?D.em1>=p&&base&&haveT0()>=5:D.em>=p&&D.stash.length<32)+'</div>'}).join('')+setBonusText(up?'T1':'T0')}
let npc=null
function buildNpc(){npc=group(S,2,0,-2.3);npc.rotation.y=-.25;npc.visible=false // yalnız Tier 0 ve Tier 1 boss odalarında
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
function ghostHit(x){return Math.max(1,Math.round((baseAtk(60)+x.gear.reduce((n,a)=>n+itemStats(a).atk,0))*1.2*ghostScale()))}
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
function ghostDress(i){let x=D.spirits[i],n=0;for(let a of D.stash.slice()){if(a.kind)continue;let k=slotFor(a,x.gear),old=x.gear[k];if(worth(a)<=worth(old))continue;let j=D.stash.indexOf(a);x.gear[k]=a;if(old.v)D.stash[j]=old;else D.stash.splice(j,1);n++}
if(n)celebrate(x.n,n+' parça takıldı');save();menu(6)}
function burnAsk(){menu(6);document.querySelector('article').innerHTML='<div class="dgHead burn"><strong>🔥 Küllerinden doğ</strong><p>Savaşçın <b>üstündeki eşyalarla</b> yanar ve nöbetçin olur. Sen 1. seviyeden yeni bir savaşçıyla başlarsın.</p><p><b>Kalır:</b> altın, amblem, ruh özü, petler, çantandaki eşyalar, nöbetçiler<br><b>Sıfırlanır:</b> seviye, stat, beceri, yetenek, haritalar ve bölge görevleri</p><small>Bu geri alınamaz. Her aktif nöbetçi +%25 tecrübe verir.</small><br>'+btn('Vazgeç','menu(6)')+' '+btn('Yan ve doğ','burn()')+'</div>'}
function burn(){if(D.lv<60||dg)return
D.births++;D.spirits.push({n:'Nöbetçi '+D.births,gear:D.gear});D.gear=freshGear()
Object.assign(D,{lv:1,xp:0,tal:[0,0,0,0,0],st:[0,0,0,0],sk:{...SK0},won:D.won.map(()=>0),qp:[0,0,0,0,0,0],tasks:{},open:0,incoming:{}});D.dg.run=null
undoSale=null;syncPets();rally();syncGhosts();styleHero();go(0);D.h=max();save();hud()
let el=$('lvup');el.className='';el.innerHTML='<small>KÜLLERİNDEN DOĞDUN</small><strong>🔥</strong><div>'+D.spirits.at(-1).n+' artık yanında savaşıyor</div>';void el.offsetWidth;el.className='big'
for(let k=0;k<5;k++)burst(P,[0xff5a1a,0xffb03a,0xfff0b0,0xc7a8ff,0xff7a2a][k],1.4+k*1.1)}
function ghostPage(){let p=SLOTP[D.slots],on=ghostOn().length
return '<div class="dgHead ghost"><strong>Nöbetçiler</strong><h2 style="justify-content:center">'+logo('ess')+'&nbsp;'+D.ess+' ruh özü</h2><small>Sv. 60 zindanı günde 3 öz verir; Kül ve Kor Tahtı bossları da düşürür.</small></div>'
+'<div class="slotRow">'+[0,1,2,3,4,5].map(i=>'<div class="'+(i<D.slots?'open':'')+'">'+(i<D.slots?(D.spirits[i]?'👻':'○'):'🔒')+'<small>'+(i<D.slots?(D.spirits[i]?D.spirits[i].n.replace('Nöbetçi','N.'):'Boş'):SLOTP[i]+' '+logo('ess'))+'</small></div>').join('')+'</div>'
+(D.slots<6?row((D.slots+1)+'. yuva',p+' ruh özü'+(D.slots==5?' ve 12/12 Bilge yeteneği':''),btn('Aç · '+p+' '+logo('ess'),'buySlot()',D.ess>=p&&slotOk())):'<p>Altı yuva da açık.</p>')
+(D.lv>=60?'<div class="dgHead burn"><strong>🔥 Küllerinden doğ</strong><p>60. seviyedesin: yanıp nöbetçi bırakabilirsin. İstersen önce Tier 0 setini kas, zorunlu değil.</p>'+btn('Yanmaya hazırım','burnAsk()')+'</div>':'<p>60. seviyede savaşçın yanıp nöbetçi olabilir.</p>')
+D.spirits.map((x,i)=>'<div class="talent" style="--t:#c7a8ff"><i>👻</i><div><b>'+x.n+' <span>'+(i<D.slots?'Yanında':'Yedekte')+'</span></b><small>⚔ '+ghostHit(x)+' vuruş · Set '+setCount(x.gear)+'/5</small><small>'+x.gear.map((a,s)=>a.v?'<span style="color:'+colors[a.r]+'">'+symbols[typeOf(s)]+'</span>':'<span style="opacity:.3">'+symbols[typeOf(s)]+'</span>').join(' ')+'</small></div>'+btn('Donat','ghostDress('+i+')')+(i?btn('Öne al','ghostFirst('+i+')'):'')+'</div>').join('')
+(D.spirits.length?'<small>“Donat” çantandaki en iyi parçaları nöbetçiye takar. Nöbetçilerin gücü sen seviye atladıkça açılır'+(on?' (şu an %'+Math.round(ghostScale()*100)+')':'')+'.</small>':'')}

// paralar: her birinin kendi logosu var, altın görünen her yerde birlikte görünür
const LOGO={
g:'<circle cx="12" cy="12" r="9.500" fill="#f3b93b" stroke="#7a4b0c" stroke-width="1.600"/><circle cx="12" cy="12" r="6.200" fill="none" stroke="#fff0b0" stroke-width="1.400"/><path d="M12 8L15 12L12 16L9 12Z" fill="#8a560f"/>',
em:'<path d="M12 1.500L21.500 5V12Q21 19 12 22.500Q3 19 2.500 12V5Z" fill="#8f979e" stroke="#2f353a" stroke-width="1.500"/><path d="M12 5Q17 10 15.500 14.500Q14.500 18 12 18Q9.500 18 8.500 14.500Q8.300 12 10 10.500Q10.500 12.500 11.500 12.500Q12.800 9.500 12 5Z" fill="#f4f6f7"/>',
em1:'<path d="M12 1L21.500 6.500V17.500L12 23L2.500 17.500V6.500Z" fill="#b3261a" stroke="#4a0d08" stroke-width="1.500"/><path d="M12 4.500Q18 10 16.200 15Q15 19 12 19Q9 19 7.800 15Q7.500 12 9.800 10Q10.300 12.500 11.500 12.500Q13 9 12 4.500Z" fill="#ffb02e"/><path d="M12 12Q14.500 15 12 17.600Q9.500 15 12 12Z" fill="#fff3b8"/>',
ess:'<path d="M12 1.500Q20 10.500 19 15.500Q17.800 22.500 12 22.500Q6.200 22.500 5 15.500Q4 10.500 12 1.500Z" fill="#8f6bff" stroke="#2f1c70" stroke-width="1.500"/><circle cx="9.300" cy="14.500" r="1.700" fill="#fff"/><circle cx="14.700" cy="14.500" r="1.700" fill="#fff"/>'}
const logo=k=>'<svg class="logo" viewBox="0 0 24 24">'+LOGO[k]+'</svg>'
const PURSE=[['g','Altın','#ffda91'],['em',EM[0],'#dfe5e8'],['em1',EM[1],'#ff9a5c'],['ess','Ruh özü','#c7a8ff']]
const coinNum=n=>n>=1e6?(Math.floor(n/1e4)/100).toString().replace('.',',')+' M':n.toLocaleString('tr')
function money(){return '<span class="money">'+PURSE.map(x=>'<span title="'+x[1]+'" style="color:'+x[2]+'">'+logo(x[0])+coinNum(D[x[0]])+'</span>').join('')+'</span>'}
function purse(){return '<div class="purse">'+PURSE.map(x=>'<div style="--t:'+x[2]+'">'+logo(x[0])+'<b>'+coinNum(D[x[0]])+'</b><small>'+x[1]+'</small></div>').join('')+'</div>'}
