// Zindanlar: 10. seviyede açılır, her 10 seviyenin kendi zindanı var (25. seviyedeki 20'liğe girer). Günde 3 ortak giriş.
// 60. seviyedeki zindan ruh özü ve amblem verir. Ayrıca Tier 0 boss odası: sınırsız, yalnız boss.
const DG={lv:10,daily:3,name:'Kül Mahzeni',mini:'Mahzen Bekçisi',boss:'Kül Lordu'},ROOM={
t0:{name:'Kül Tahtı',boss:'Küllerin Efendisi',z:9,hp:320,hit:1.15,em:'em',e:0,ess:.22,tier:'Tier 0',set:'T0',drop:.05,ink:'#ff7be9'},
t1:{name:'Kor Tahtı',boss:'Kor Hükümdarı',z:7,hp:700,hit:1.5,em:'em1',e:1,ess:.4,tier:'Tier 1',set:'T1',drop:.05,rage:120,ghosts:2,ink:'#ff9c51'},
// Tier 2: hp, tam Tier 1 setle yaklaşık 2 dk, tam Tier 2 ile yaklaşık 1 dk sürecek şekilde ölçüldü
t2:{name:'Alev Tahtı',boss:'Alev Hükümdarı',z:6,hp:2180,hit:1.9,em:'em2',e:2,ess:.5,tier:'Tier 2',set:'T2',drop:.03,rage:240,ghosts:2,ink:'#6fd3ff'},
t2j:{name:'Alev Hazinesi',boss:'Hazine Bekçisi',z:8,hp:2570,hit:1.9,em:'em2',e:2,ess:.5,tier:'Tier 2',set:'T2',drop:.03,rage:240,ghosts:2,ink:'#ff8ade',loot:[4,4,9,10,10]}}
const room=()=>dg&&ROOM[dg.kind]
let dg=null // zindandayken {kind:'lv'|'t0'|'t1',back,run,from,done}
function today(){let d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dgLeft(){if(D.dg.day!==today()){D.dg.day=today();D.dg.n=0}return DG.daily-D.dg.n}
function dgSave(){return dg?{...D,...dg.back}:D}
const dgTier=(lv=D.lv)=>Math.min(60,Math.max(10,Math.floor(lv/10)*10))
// o seviyeye yeni gelmiş oyuncuya göre ölçülmüş zorluk (pet ve yetenekler dahil) (10,20..60)
const DGP=[48,150,260,520,760,1200],DGL=[330,760,1450,2700,4300,6200],DGHP=[22,95,200]
const dgAt=(list,L=dg.run.lvl)=>list[L/10-1]
function dgMini(b,camp){return !!dg&&dg.kind=='lv'&&!b&&camp==3&&D.count==8&&!en.length}
function dgHp(w){return Math.round(dgAt(DGP)*(room()?room().hp:DGHP[w.b?2:w.mini?1:0]))}
function dgHit(k){return Math.round(dgAt(DGL)*k*(room()?room().hit*(dg.rage?6:1):.85))}
function dgXp(e){return room()?0:Math.round(dg.run.budget*xpMul()*(e.b?.2:e.mini?.1:.3/9))}
function dgLoot(e){if(room()){let R=room(),l=R.loot||T0SET.map(x=>x.s);return e.b&&rand()<R.drop?setItem(R.set,l[Math.floor(rand()*l.length)]):null}
return e.b?mkItem(rand()<.25?2:1,weakSlot()):e.mini?mkItem(rand()<.4?1:0,weakSlot()):null}
function dgGo(kind,run){started=true;D.found[kind]=true;if(kind=='lv'||!D[kind]){afk=false;auto.classList.remove('on')}
for(let a of loot)pickup(a);loot=[]
let R=ROOM[kind],z=R?R.z:9;dg={kind,run,time:0,back:{z:D.z,count:D.count,boss:D.boss},from:D.lv};area[z]=R?R.name:DG.name;bosses[z]=R?R.boss:DG.boss;levels[z]=R?'60':run.lvl;ratings[z]=1;zoneInk[z]=R?R.ink:'#ff7be9'
D.h=max();go(z,run.count,run.boss);save()}
function dgEnter(){if(dg||D.lv<DG.lv)return
if(!D.dg.run?.lvl){if(dgLeft()<=0)return;D.dg.n++;D.dg.run={count:0,boss:false,lvl:dgTier(),budget:D.lv>=60?0:need()+(D.lv<59?NEED(D.lv+1):0)}}
dgGo('lv',D.dg.run)}
function roomEnter(k){if(dg||roomLock(k))return;dgGo(k,{count:10,boss:true,lvl:60,budget:0})}
// rage süresi olan boss o sürede kesilmezse öfkelenir; ölürsen canı dolar
function dgTick(d){let R=room();if(!R?.rage||dg.done||!en.length)return;let e=en[0];if(e.hp<e.max)dg.time+=d;if(dg.time>R.rage&&!dg.rage){dg.rage=true;celebrate(R.boss+' öfkelendi','Hasarı 6 katına çıktı');burst(e.position,0xff2200,5)}}
function dgDeath(){if(room()?.rage){dg.time=0;dg.rage=false;for(let e of en)e.hp=e.max;return 'Girişe döndün · Boss iyileşti'}return dg?'Girişe döndün · Kaldığın yerden sürdür':'Kampa döndün · Düşmanlar iyileşti'}
function dgLeave(){let b=dg.back;for(let a of loot)pickup(a);loot=[];if(dg.kind=='lv')D.dg.run=null;dg=null;go(b.z,b.count,b.boss);save()}
function dgWin(){let mine=dg,R=room(),k=dg.kind,name=bosses[D.z],top=dg.run.lvl==60,won=[],from=dg.from;dg.done=true;D.boss=false;D.count=0
if(R?.soul){D[k]=(D[k]||0)+1;D.ess+=R.souls;won.push('Ruh özü ×'+R.souls);feed(logo('ess'),'Ruh özü ×'+R.souls,'Toplam '+D.ess,'#c7a8ff',true)
if(D[k]==1&&R.soul<15)won.push(ROOM['s'+(R.soul+1)].boss+' açıldı')}
else if(R){shopTab=R.e;let n=1+Math.floor(rand()*3);D[R.em]+=n;D[k]++;won.push(EM[R.e]+' ×'+n);feed(logo(R.em),EM[R.e]+' ×'+n,'Toplam '+D[R.em],'#ffd54a',true)
if(rand()<R.ess){D.ess++;won.push('Ruh özü ×1');feed(logo('ess'),'Ruh özü ×1','Toplam '+D.ess,'#c7a8ff',true)}}
else{let bonus=Math.round(dg.run.budget*.4*xpMul());D.dg.done++;exp(bonus);if(bonus)won.push('+'+bonus.toLocaleString('tr')+' XP')
if(top){D.ess++;D.em+=5;won.push('Ruh özü ×1',EM[0]+' ×5');feed(logo('ess'),'Ruh özü ×1','Toplam '+D.ess,'#c7a8ff',true);feed(logo('em'),EM[0]+' ×5','Toplam '+D.em,'#ffd54a',true)}}
celebrate(name+' yenildi',won.join(' · '));save()
setTimeout(()=>{if(dg!==mine)return;dgLeave();if(R?.map)mapSel=k;menu(R?.map?8:5);document.querySelector('article').innerHTML='<div class="dgHead"><strong>'+(R?name+' yenildi':'Zindan tamamlandı')+'</strong>'+(D.lv>from?'<h2 style="justify-content:center">Sv. '+from+' → '+D.lv+'</h2>':'')+'<p>'+won.join('<br>')+'</p>'
+(R?.soul?btn('Tekrar gir',"roomEnter('"+k+"')")+' '+(R.soul<15&&!roomLock('s'+(R.soul+1))?btn('Sıradaki · '+ROOM['s'+(R.soul+1)].boss,"roomEnter('s"+(R.soul+1)+"')")+' ':'')+btn('Haritaya dön','openMap()'):R?btn('Tekrar gir',"roomEnter('"+k+"')")+' '+btn('Satıcıya bak · '+D[R.em]+' '+logo(R.em),'menu(7)'):'<small>Bugün kalan giriş: '+dgLeft()+'</small>')+'<br>'+btn('Devam et','closeMenu()')+'</div>'},R?2000:2800)}
function dgPage(){let left=dgLeft(),run=D.dg.run?.lvl?D.dg.run:null,L=run?run.lvl:dgTier(),next=L<60?L+10:0
if(dg)return '<div class="dgHead"><strong>'+area[D.z]+'</strong><p>Şu an içeridesin.'+(dg.kind=='lv'?' Çıkarsan bu giriş yanar.':'')+'</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave()')+'</div>'
let steps=[['3 kamp','8 yaratık'],[DG.mini,'Miniboss ve bir muhafız'],[DG.boss,'Rare ya da Epic eşya kesin'],L==60?['Ödül','1 ruh özü ve 5 '+EM[0]]:['Zindan görevi','Boss ölünce tamamlanır, toplamda yaklaşık 2 seviye']]
const T0T='Zafer başına %22 ihtimalle ruh özü de verir.',T1T='2 dakikada kesemezsen öfkelenir, ölürsen canı dolar. <b>2 aktif nöbetçi şart</b>, tam Tier 0 set önerilir (şu an '+ghostOn().length+'/2 nöbetçi, '+Math.min(5,setCount())+'/5 set). Ruh özü ihtimali %40.'
if(atGate=='t0')return roomCard('t0',T0T)
if(atGate=='t1')return roomCard('t1',T1T)
return '<div class="dgHead"><strong>'+DG.name+' · Sv. '+L+'</strong><div class="keys">'+'🗝'.repeat(left)+'<span style="opacity:.25">'+'🗝'.repeat(DG.daily-left)+'</span></div><small>Bugün kalan giriş: '+left+' / '+DG.daily+' · Gece yarısı yenilenir</small><br>'
+(D.lv<DG.lv?btn(DG.lv+'. seviyede açılır','',false):run?'<p>Yarım kalan girişin var.</p>'+enterBtn('lv','Kaldığın yerden devam et','dgEnter()',true):enterBtn('lv',left?'Zindana gir':'Bugünlük bitti','dgEnter()',left>0))+'</div>'
+'<p>Yalnız elle oynanır, 2-3 dakika sürer. Ölürsen başa dönersin ama öldürdüklerin geri gelmez, bossun canı da kaldığı yerde kalır.'+(next?' '+next+'. seviyede bir üst zindan açılır.':'')+'</p>'
+steps.map((x,i)=>row((i+1)+' · '+x[0],x[1])).join('')
+(atGate=='lv'?'':roomCard('t0',T0T)+roomCard('t1',T1T)+'<div class="dgHead t0 t2" style="margin-top:14px"><strong>Dünya haritası</strong><p>Tier 2 bossları ve ruh özü düşüren 15 boss haritada.</p>'+btn('Haritayı aç · M','openMap()')+'</div>')}
function T2T(k){return (k=='t2j'?'Yüzük, küpe ve kolye düşürür. ':'Set parçaları düşürür. ')+ROOM[k].rage/60+' dakikada kesemezsen öfkelenir, ölürsen canı dolar. <b>2 aktif nöbetçi şart</b>, tam Tier 1 set önerilir (şu an '+Math.min(5,setCount(D.gear,'T1'))+'/5). Ruh özü ihtimali %50.'}
function roomCard(k,extra){let R=ROOM[k],n=D[k];return '<div class="dgHead t0 '+k.slice(0,2)+'"><strong>'+R.name+'</strong><small>'+R.tier+' boss odası · giriş sınırsız · içeride yalnız boss var</small><p>'+R.boss+' her kesişte 1-3 <b>'+EM[R.e]+'</b> verir, %'+Math.round(R.drop*100)+' ihtimalle '+R.tier+' parçası düşürür. '+extra+'<br>'+(n?n+' kez yenildi · AFK açık':'İlk zafer elle, sonrası AFK ile olur.')+'</p>'+(R.map?btn:(l,c,o)=>enterBtn(k,l,c,o))(roomLock(k)||'Boss odasına gir',"roomEnter('"+k+"')",!roomLock(k))+(D.lv<60?'':' '+btn('Satıcı · '+D[R.em]+' '+logo(R.em),'shopTab='+R.e+';menu(7)'))+'</div>'}
