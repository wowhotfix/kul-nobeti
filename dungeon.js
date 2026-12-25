// Zindanlar: 10. seviyede açılır, her 10 seviyenin kendi zindanı var (25. seviyedeki 20'liğe girer). Günde 3 ortak giriş.
// 60. seviyedeki zindan ruh özü ve amblem verir. Ayrıca Tier 0 boss odası: sınırsız, yalnız boss.
const DG={lv:10,daily:3,name:'Kül Mahzeni',mini:'Mahzen Bekçisi',boss:'Kül Lordu'},T0ROOM={name:'Kül Tahtı',boss:'Küllerin Efendisi'}
let dg=null // zindandayken {kind:'lv'|'t0',back,run,from,done}
function today(){let d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dgLeft(){if(D.dg.day!==today()){D.dg.day=today();D.dg.n=0}return DG.daily-D.dg.n}
function dgSave(){return dg?{...D,...dg.back}:D}
const dgTier=(lv=D.lv)=>Math.min(60,Math.max(10,Math.floor(lv/10)*10))
// o seviyeye yeni gelmiş oyuncuya göre ölçülmüş zorluk (pet ve yetenekler dahil) (10,20..60)
const DGP=[48,150,260,520,760,1200],DGL=[330,760,1450,2700,4300,6200],DGHP=[22,95,200],T0HP=320
const dgAt=(list,L=dg.run.lvl)=>list[L/10-1]
function dgMini(b,camp){return !!dg&&dg.kind=='lv'&&!b&&camp==3&&D.count==8&&!en.length}
function dgHp(w){return Math.round(dgAt(DGP)*(dg.kind=='t0'?T0HP:DGHP[w.b?2:w.mini?1:0]))}
function dgHit(k){return Math.round(dgAt(DGL)*k*(dg.kind=='t0'?1.15:.85))}
function dgXp(e){return dg.kind=='t0'?0:Math.round(dg.run.budget*xpMul()*(e.b?.2:e.mini?.1:.3/9))}
function dgLoot(e){if(dg.kind=='t0')return e.b&&rand()<.05?t0Item(T0SET[Math.floor(rand()*5)].s):null
return e.b?mkItem(rand()<.25?2:1,weakSlot()):e.mini?mkItem(rand()<.4?1:0,weakSlot()):null}
function dgGo(kind,run){started=true;if(kind=='lv'||!D.t0){afk=false;auto.classList.remove('on')}
for(let a of loot)pickup(a);loot=[]
dg={kind,run,back:{z:D.z,count:D.count,boss:D.boss},from:D.lv};area[9]=kind=='t0'?T0ROOM.name:DG.name+' '+run.lvl;bosses[9]=kind=='t0'?T0ROOM.boss:DG.boss
D.h=max();go(9,run.count,run.boss);save()}
function dgEnter(){if(dg||D.lv<DG.lv)return
if(!D.dg.run?.lvl){if(dgLeft()<=0)return;D.dg.n++;D.dg.run={count:0,boss:false,lvl:dgTier(),budget:D.lv>=60?0:need()+(D.lv<59?NEED(D.lv+1):0)}}
dgGo('lv',D.dg.run)}
function t0Enter(){if(dg||D.lv<60)return;dgGo('t0',{count:10,boss:true,lvl:60,budget:0})}
function dgLeave(){let b=dg.back;for(let a of loot)pickup(a);loot=[];if(dg.kind=='lv')D.dg.run=null;dg=null;go(b.z,b.count,b.boss);save()}
function dgWin(){let mine=dg,t0=dg.kind=='t0',top=dg.run.lvl==60,won=[],from=dg.from;dg.done=true;D.boss=false;D.count=0
if(t0){let n=1+Math.floor(rand()*3);D.em+=n;D.t0++;won.push(EM[0]+' ×'+n);feed('❖',EM[0]+' ×'+n,'Toplam '+D.em,'#ffd54a',true)}
else{let bonus=Math.round(dg.run.budget*.4*xpMul());D.dg.done++;exp(bonus);if(bonus)won.push('+'+bonus.toLocaleString('tr')+' XP')
if(top){D.ess++;D.em+=5;won.push('Ruh özü ×1',EM[0]+' ×5');feed('✧','Ruh özü ×1','Toplam '+D.ess,'#c7a8ff',true);feed('❖',EM[0]+' ×5','Toplam '+D.em,'#ffd54a',true)}}
celebrate(bosses[9]+' yenildi',won.join(' · '));save()
setTimeout(()=>{if(dg!==mine)return;dgLeave();menu(5);document.querySelector('article').innerHTML='<div class="dgHead"><strong>'+(t0?T0ROOM.boss+' yenildi':'Zindan tamamlandı')+'</strong>'+(D.lv>from?'<h2 style="justify-content:center">Sv. '+from+' → '+D.lv+'</h2>':'')+'<p>'+won.join('<br>')+'</p>'
+(t0?btn('Tekrar gir','t0Enter()')+' '+btn('Satıcıya bak · '+D.em+' ❖','menu(7)'):'<small>Bugün kalan giriş: '+dgLeft()+'</small>')+'<br>'+btn('Devam et','closeMenu()')+'</div>'},t0?2000:2800)}
function dgPage(){let left=dgLeft(),run=D.dg.run?.lvl?D.dg.run:null,L=run?run.lvl:dgTier(),next=L<60?L+10:0
if(dg)return '<div class="dgHead"><strong>'+area[9]+'</strong><p>Şu an içeridesin.'+(dg.kind=='lv'?' Çıkarsan bu giriş yanar.':'')+'</p>'+btn('Devam et','closeMenu()')+' '+btn('Çık','dgLeave()')+'</div>'
let steps=[['3 kamp','8 yaratık'],[DG.mini,'Miniboss ve bir muhafız'],[DG.boss,'Rare ya da Epic eşya kesin'],L==60?['Ödül','1 ruh özü ve 5 '+EM[0]]:['Zindan görevi','Boss ölünce tamamlanır, toplamda yaklaşık 2 seviye']]
return '<div class="dgHead"><strong>'+DG.name+' · Sv. '+L+'</strong><div class="keys">'+'🗝'.repeat(left)+'<span style="opacity:.25">'+'🗝'.repeat(DG.daily-left)+'</span></div><small>Bugün kalan giriş: '+left+' / '+DG.daily+' · Gece yarısı yenilenir</small><br>'
+(D.lv<DG.lv?btn(DG.lv+'. seviyede açılır','',false):run?'<p>Yarım kalan girişin var.</p>'+btn('Kaldığın yerden devam et','dgEnter()'):btn(left?'Zindana gir':'Bugünlük bitti','dgEnter()',left>0))+'</div>'
+'<p>Yalnız elle oynanır, 2-3 dakika sürer. Ölürsen başa dönersin ama öldürdüklerin geri gelmez, bossun canı da kaldığı yerde kalır.'+(next?' '+next+'. seviyede bir üst zindan açılır.':'')+'</p>'
+steps.map((x,i)=>row((i+1)+' · '+x[0],x[1])).join('')
+'<div class="dgHead t0"><strong>'+T0ROOM.name+'</strong><small>Tier 0 boss odası · giriş sınırsız · içeride yalnız boss var</small><p>'+T0ROOM.boss+' her kesişte 1-3 <b>'+EM[0]+'</b> verir, %5 ihtimalle Tier 0 parçası düşürür.<br>'+(D.t0?D.t0+' kez yenildi · AFK açık':'İlk zafer elle, sonrası AFK ile olur.')+'</p>'+btn(D.lv<60?'60. seviyede açılır':'Boss odasına gir','t0Enter()',D.lv>=60)+' '+btn('Satıcı · '+D.em+' ❖','menu(7)')+'</div>'}
