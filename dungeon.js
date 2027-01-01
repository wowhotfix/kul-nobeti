// Zindanlar: 10. seviyede açılır, her 10 seviyenin kendi zindanı var (25. seviyedeki 20'liğe girer). Günde 3 ortak giriş.
// 60. seviyedeki zindan ruh özü ve amblem verir. Ayrıca Tier 0 boss odası: sınırsız, yalnız boss.
const DG={lv:10,daily:3,name:'Kül Mahzeni',mini:'Mahzen Bekçisi',boss:'Kül Lordu'},ROOM={
t0:{name:'Kül Tahtı',boss:'Küllerin Efendisi',z:9,hp:840,hit:1.15,em:'em',e:0,ess:.22,tier:'Tier 0',set:'T0',drop:.05,jewel:.05,ghosts:1,ink:'#ffd54a'},
t1:{name:'Kor Tahtı',boss:'Kor Hükümdarı',z:7,hp:2520,hit:1.5,em:'em1',e:1,ess:.4,tier:'Tier 1',set:'T1',drop:.05,jewel:.05,rage:120,ghosts:2,ink:'#ff9a3c'},
// hp, girişte istenen nöbetçi sayısıyla ölçüldü. Tier 2: 3 nöbetçi ve tam Tier 1 ile yaklaşık 2 dk, tam Tier 2 ile yaklaşık 1 dk
t2:{name:'Alev Tahtı',boss:'Alev Hükümdarı',z:6,hp:9300,hit:1.9,em:'em2',e:2,ess:.5,tier:'Tier 2',set:'T2',drop:.03,rage:240,ghosts:3,ink:'#ff4b4b',loot:[1,2,5,6,7]},
t2j:{name:'Alev Hazinesi',boss:'Hazine Bekçisi',z:8,hp:9300,hit:1.9,em:'em2',e:2,ess:.5,tier:'Tier 2',set:'T2',drop:.03,rage:240,ghosts:3,ink:'#ff4b4b',loot:[4,4,8,9,10,10]},
t2w:{name:'Alev Ocağı',boss:'Alev Demircisi',z:9,hp:9300,hit:1.9,em:'em2',e:2,ess:.5,tier:'Tier 2',set:'T2',drop:.03,rage:240,ghosts:3,ink:'#ff4b4b',loot:[0,3]}}
const room=()=>dg&&ROOM[dg.kind]
let dg=null // zindandayken {kind:'lv'|'t0'|'t1',back,run,from,done}
function today(){let d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
// AFK'da günde en çok T2DAILY Tier 2 parça düşer; elle kesişte sınır yok. Dövüşün bir anında AFK açıksa kesiş AFK sayılır
const T2DAILY=2
function t2Left(){if(D.t2D?.day!==today())D.t2D={day:today(),n:0};return Math.max(0,T2DAILY-D.t2D.n)}
function dgLeft(){if(D.dg.day!==today()){D.dg.day=today();D.dg.n=0}return DG.daily-D.dg.n}
function dgSave(){return dg?{...D,...dg.back}:D}
const dgTier=(lv=D.lv)=>Math.min(60,Math.max(10,Math.floor(lv/10)*10))
// o seviyeye yeni gelmiş oyuncuya göre ölçülmüş zorluk (pet ve yetenekler dahil) (10,20..60)
const DGP=[48,150,260,520,760,1200],DGL=[330,760,1450,2700,4300,6200],DGHP=[22,95,200]
// Kül Mahzeni'nde düz vuruşun çarpanı (Sv. 10-60; kaçılabilen kırmızı alan 1): o seviyenin Rare takımıyla her vuruş canın yaklaşık %3-4'ünü götürür, 60'ta 200-300
const DGHARD=[.65,.85,1.2,1.25,1.3,1.5]
const dgAt=(list,L=dg.run.lvl)=>list[L/10-1]
function dgMini(b,camp){return !!dg&&dg.kind=='lv'&&!b&&camp==3&&D.count==8&&!en.length}
// 8. alanın bossu iri olduğu için daha çok vuruş yer, süre tutsun diye canı da o kadar fazla
const bigHp=()=>D.z==8?1.25:1
// Beceriler hafifleyince zindan, boss ve kule süreleri uzamasın diye canlar aynı oranda indi (Sv. 10-60)
const DGEASE=[.92,.86,.8,.75,.74,.72]
function dgHp(w){return Math.round(dgAt(DGP)*dgAt(DGEASE)*(room()?room().hp*bigHp():DGHP[w.b?2:w.mini?1:0]))}
// İksir 3 saniyede bir içildiği için zindan, bosslar ve kule daha sert: düz vuruş, kırmızı alan
const BLEED=[1.15,1.25]
function dgHit(k){return Math.round(dgAt(DGL)*k*(bleeds()?BLEED[k<.2?0:1]:1)*(room()?room().hit*(dg.rage?6:1):k<.1?DGHARD[dg.run.lvl/10-1]:1))}
function dgXp(e){return room()?0:Math.round(dg.run.budget*xpMul()*(e.b?.2:e.mini?.1:.3/9))}
function dgLoot(e){if(room()){let R=room(),l=R.loot||SETLOOT;if(!e.b)return null;if(R.set=='T2'){if(rand()>=R.drop||dg.auto&&!t2Left())return null;if(dg.auto)D.t2D.n++;return setItem('T2',l[Math.floor(rand()*l.length)])}return rand()<R.drop?setItem(R.set,l[Math.floor(rand()*l.length)]):rand()<(R.jewel||0)?setItem(R.set,JEWELBOX[Math.floor(rand()*JEWELBOX.length)]):null}
return e.b?mkItem(epicHere()&&rand()<.25?2:1,weakSlot()):e.mini?mkItem(highMap()||rand()<.4?1:0,weakSlot()):null}
function dgGo(kind,run){started=true;D.found[kind]=true;
for(let a of loot)pickup(a);loot=[]
let R=ROOM[kind],z=R?R.z:9;dg={kind,run,time:0,back:{z:D.z,count:D.count,boss:D.boss},from:D.lv};area[z]=R?R.name:DG.name;bosses[z]=R?R.boss:DG.boss;levels[z]=R?'60':run.lvl;ratings[z]=1;zoneInk[z]=R?R.ink:'#ff7be9'
D.h=max();go(z,run.count,run.boss);save()}
const dgBudget=()=>D.lv>=60?0:need()+(D.lv<59?NEED(D.lv+1):0)
// Solda yanıp sönen hatırlatma: bugün zindan hakkı ya da yarım kalan giriş varsa görünür, tıklanınca öneri açılır
function dgNudge(){let el=$('dgTip'),run=!!D.dg.run?.lvl,left=dgLeft(),show=!dg&&D.lv>=DG.lv&&(run||left>0)&&D.dg.hush!==today()
el.hidden=!show;if(!show)return
let key=run?'run':left+(D.lv<60?'xp':'ess');if(el.dataset.key===key)return
el.dataset.key=key;el.innerHTML='<b>🗝 '+(run?'<span>Yarım zindan</span>':left+'<span> zindan hakkı</span>')+'</b><small>'+(run?'Devam et':D.lv<60?'Daha çok XP':'Ruh özü kazan')+'</small>'}
function dgOffer(){if(dg||!panel.hidden)return
let run=D.dg.run?.lvl?D.dg.run:null,left=dgLeft(),budget=run?run.budget:dgBudget();atGate='';menu(5);panel.classList.add('offer')
document.querySelector('article').innerHTML='<div class="dgHead"><strong>'+(run?'Yarım kalan zindanın var':'Bugün '+left+' zindan hakkın var')+'</strong><div class="keys">'+'🗝'.repeat(left)+'<span style="opacity:.25">'+'🗝'.repeat(DG.daily-left)+'</span></div>'
+'<p>'+(run?'Kaldığın yerden sürdürebilirsin, yeni hak harcanmaz.':budget?'Haklarını kullan, daha çok XP kazan!':'Haklarını kullan, ruh özü ve amblem kazan!')+'</p>'
+(run?'':'<h2 style="justify-content:center">'+(budget?'+'+Math.round(budget*xpMul()).toLocaleString('tr')+' XP':'1 ruh özü · 5 '+EM[0])+'</h2><small>'+(budget?'Bir girişin toplam ödülü, ayrıca Rare'+(dgTier()>=40&&highMap()?' ya da Epic':'')+' eşya':'Bir girişin ödülü')+' · 2-3 dakika sürer</small>')
+enterBtn('lv',run?'Devam et':'Zindana gir','dgEnter()',true)+'<br>'+btn('Sonra','closeMenu()')+' '+btn('Bugün hatırlatma','D.dg.hush=today();closeMenu()')+'</div>'}
function dgEnter(){if(dg||D.lv<DG.lv)return
if(!D.dg.run?.lvl){if(dgLeft()<=0)return;D.dg.n++;D.dg.run={count:0,boss:false,lvl:dgTier(),budget:dgBudget()}}
dgGo('lv',D.dg.run)}
function roomEnter(k){if(roomLock(k))return;if(room())dgLeave();if(dg)return;stuck={k:'',p:0};dgGo(k,{count:10,boss:true,lvl:60,budget:0})}
// boss kesilince odada kalınır ve boss yeniden doğar; AFK böylece aynı bosta döner
function roomAgain(){Object.assign(dg,{done:false,ask:0,auto:false,rage:false,time:0});D.boss=true;D.count=10;wave();save()}
// rage süresi olan boss o sürede kesilmezse öfkelenir; ölürsen canı dolar
function dgTick(d){let R=room();if(dg?.ask&&panel.hidden){if(dg.ask==1)askNext();else roomAgain();return}if(R&&afk&&!dg.done&&(dg.falls>1||dg.time>TOWGIVE)&&stepRoom(dg.kind,-1)){roomFall();return}if(!R?.rage||dg.done||!en.length)return;let e=en[0];if(e.hp<e.max){dg.time+=d;if(afk)dg.auto=true}if(dg.time>R.rage&&!dg.rage){dg.rage=true;celebrate(R.boss+' öfkelendi','Hasarı 6 katına çıktı');burst(e.position,0xff2200,5)}}
function dgDeath(){if(room()?.rage){dg.time=0;dg.rage=false;if(afk)dg.falls=(dg.falls||0)+1;for(let e of en)e.hp=e.max;return 'Girişe döndün · Boss iyileşti'}return dg?'Girişe döndün · Kaldığın yerden sürdür':'Kampa döndün · Düşmanlar iyileşti'}
function dgLeave(){let b=dg.back;for(let a of loot)pickup(a);loot=[];if(dg.kind=='lv')D.dg.run=null;dg=null;go(b.z,b.count,b.boss);save()}
function dgWin(){let mine=dg,R=room(),k=dg.kind,name=bosses[D.z],top=dg.run.lvl==60,won=[],from=dg.from;dg.done=true;D.boss=false;D.count=0
if(R?.floor)won=towerWin(R,dg.time)
else if(R?.soul){D[k]=(D[k]||0)+1;D.ess+=R.souls;won.push('Ruh özü ×'+R.souls);feed(logo('ess'),'Ruh özü ×'+R.souls,'Toplam '+D.ess,'#c7a8ff',true)
if(D[k]==1&&R.soul<15)won.push(ROOM['s'+(R.soul+1)].boss+' açıldı')}
else if(R){shopTab=R.e;let n=R.set=='T2'?1:1+Math.floor(rand()*3);D[R.em]+=n;D[k]++;won.push(EM[R.e]+' ×'+n);feed(logo(R.em),EM[R.e]+' ×'+n,'Toplam '+D[R.em],TIER[R.set].ink,true)
if(rand()<R.ess){D.ess++;won.push('Ruh özü ×1');feed(logo('ess'),'Ruh özü ×1','Toplam '+D.ess,'#c7a8ff',true)}}
else{let bonus=Math.round(dg.run.budget*.4*xpMul());D.dg.done++;exp(bonus);if(bonus)won.push('+'+bonus.toLocaleString('tr')+' XP')
if(top){D.ess++;D.em+=5;won.push('Ruh özü ×1',EM[0]+' ×5');feed(logo('ess'),'Ruh özü ×1','Toplam '+D.ess,'#c7a8ff',true);feed(logo('em'),EM[0]+' ×5','Toplam '+D.em,'#ffd54a',true)}}
celebrate(name+' yenildi',won.join(' · '));save()
setTimeout(()=>{if(dg!==mine)return;if(R?.floor||R?.soul){dg.won=won;if(D.after=='up'&&roomUp())return;if(D.after)roomAgain();else dg.ask=1;return}if(R)roomAgain();else dgLeave();if(afk||!panel.hidden)return;menu(5);document.querySelector('article').innerHTML='<div class="dgHead"><strong>'+(R?name+' yenildi':'Zindan tamamlandı')+'</strong>'+(D.lv>from?'<h2 style="justify-content:center">Sv. '+from+' → '+D.lv+'</h2>':'')+'<p>'+won.join('<br>')+'</p>'
+(R?btn('Tekrar savaş','closeMenu()')+' '+(R.em?btn('Satıcıya bak · '+D[R.em]+' '+logo(R.em),'menu(7)')+' ':'')+btn('Haritaya dön',"dgLeave();openMap('taht')"):'<small>Bugün kalan giriş: '+dgLeft()+'</small>')+(R?'':'<br>'+btn('Devam et','closeMenu()'))+'</div>'},R?2000:2800)}
function dgPage(){let left=dgLeft(),run=D.dg.run?.lvl?D.dg.run:null,L=run?run.lvl:dgTier(),next=L<60?L+10:0
if(dg)return '<div class="dgHead"><strong>'+area[D.z]+'</strong><p>Şu an içeridesin.'+(dg.kind=='lv'?' Çıkarsan bu giriş yanar.':'')+'</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave()')+'</div>'+(room()?.floor||room()?.soul?afterRows():'')
let steps=[['3 kamp','8 yaratık'],[DG.mini,'Miniboss ve bir muhafız'],[DG.boss,L>=40&&highMap()?'Rare ya da Epic eşya kesin':'Rare eşya kesin'],L==60?['Ödül','1 ruh özü ve 5 '+EM[0]]:['Zindan görevi','Boss ölünce tamamlanır, toplamda yaklaşık 2 seviye']]
return '<div class="dgHead"><strong>'+DG.name+' · Sv. '+L+'</strong><div class="keys">'+'🗝'.repeat(left)+'<span style="opacity:.25">'+'🗝'.repeat(DG.daily-left)+'</span></div><small>Bugün kalan giriş: '+left+' / '+DG.daily+' · Gece yarısı yenilenir</small><br>'
+(D.lv<DG.lv?btn(DG.lv+'. seviyede açılır','',false):run?'<p>Yarım kalan girişin var.</p>'+enterBtn('lv','Kaldığın yerden devam et','dgEnter()',true):enterBtn('lv',left?'Zindana gir':'Bugünlük bitti','dgEnter()',left>0))+'</div>'
+'<p>2-3 dakika sürer, AFK ile de oynanır. Ölürsen başa dönersin ama öldürdüklerin geri gelmez, bossun canı da kaldığı yerde kalır.'+(next?' '+next+'. seviyede bir üst zindan açılır.':'')+'</p>'
+steps.map((x,i)=>row((i+1)+' · '+x[0],x[1])).join('')
+(atGate=='lv'?'':'<div class="dgHead ghost" style="margin-top:14px"><strong>Dünya haritası</strong><p>Tier 0, 1 ve 2 bossları ile ruh özü düşüren 15 boss haritada.</p>'+btn('Haritayı aç · M','openMap()')+' '+btn('Kül Kulesi','openTower()')+'</div>')}
function roomHint(k){let R=ROOM[k],need={t1:'T0',t2:'T1',t2j:'T1',t2w:'T1'}[k]
return ({t2:'5 kıyafet parçasını düşürür. ',t2j:'Yüzük, küpe, kolye ve kemer düşürür. ',t2w:'Dev kılıç ve kalkan düşürür. '}[k]||'')+(R.rage?R.rage/60+' dakikada kesemezsen öfkelenir, ölürsen canı dolar. ':'')+(R.ghosts?'<b>'+R.ghosts+' aktif nöbetçi şart</b> (şu an '+ghostOn().length+'), ':'')+(need?'tam Tier '+need[1]+' set önerilir (şu an '+Math.min(5,setCount(D.gear,need))+'/5). ':'')+'Ruh özü ihtimali %'+Math.round(R.ess*100)+'.'}
function roomCard(k){let R=ROOM[k],n=D[k];return '<div class="dgHead t0 '+k.slice(0,2)+'"><strong>'+R.name+'</strong><small>'+R.tier+' boss odası · giriş sınırsız · içeride yalnız boss var</small><p>'+R.boss+' her kesişte '+(R.set=='T2'?1:'1-3')+' <b>'+EM[R.e]+'</b> verir, %'+Math.round(R.drop*100)+' ihtimalle '+R.tier+' '+(R.set=='T2'?'parçası':'set parçası, kılıç ya da kalkan')+(R.jewel?', %'+Math.round(R.jewel*100)+' ihtimalle '+R.tier+' takısı ya da kemeri':'')+' düşürür. '+(R.set=='T2'?'AFK’da günde en çok '+T2DAILY+' Tier 2 parça düşer (bugün kalan '+t2Left()+'), elle kesişte sınır yok. İşine yaramayan parçayı satıcı fiyatının %'+T2BACK*100+'’ine alır. ':'')+roomHint(k)+'<br>'+(n?n+' kez yenildi':'Henüz yenilmedi')+'</p>'+btn(roomLock(k)||'Boss odasına gir',"roomEnter('"+k+"')",!roomLock(k))+(D.lv<60?'':' '+btn('Satıcı · '+D[R.em]+' '+logo(R.em),'shopTab='+R.e+';menu(7)'))+'</div>'}
