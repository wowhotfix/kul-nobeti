// Görevler ve zindan
// 1) Tekrarlanan av: her haritanın ilk kampı kendi eşyasını düşürür. xp: kaç av değerinde tecrübe
const HUNT=[
{name:'Kurt avı',item:'Kurt dişi',need:5,xp:8},{name:'Karakol nişanları',item:'Paslı nişan',need:20,xp:45},
{name:'Köz toplama',item:'Köz parçası',need:20,xp:45},{name:'Ayaz avı',item:'Buz boynuzu',need:20,xp:45},
{name:'Kül mühürleri',item:'Kül mührü',need:20,xp:45},{name:'Mercan avı',item:'Mercan pulu',need:20,xp:45}]
// 2-3) Bölge görevleri: lider avı (Rare) ve bölge bitirme (Epic görev eşyası)
const CHIEF=5,FINISH=50
const RELIC=[['Alfa Dişi',0],['Karakol Siperi',3],['Köz Göğüslüğü',1],['Ayaz Tacı',2],['Kül Yürüyüşü',7],['Gelgit Pençeleri',6]]
let taskAt=0
function questXP(){return Math.round(xpHere()*HUNT[D.z].xp)}
function questGold(){return Math.round((7+D.z*6)*HUNT[D.z].xp*.4*petBonus())}
function autoQuest(){if(!started||dg)return
let h=HUNT[D.z];if(D.qp[D.z]<h.need)return
let xp=questXP(),g=questGold();D.qp[D.z]-=h.need;D.hunts=(D.hunts||0)+1;D.g+=g;exp(xp);celebrate(h.name+' tamamlandı','+'+xp.toLocaleString('tr')+' XP · +'+g+' ◆');save()}
function giveTask(key,a,title){D.tasks[key]=true;collect(a);celebrate(title,(a.title||rarity[a.r]+' '+slots[a.s])+' kazandın');lootCard(a);taskAt=t+2.6;save()}
function checkTasks(){if(!started||dg||t<taskAt||D.stash.length>=32)return
for(let z=0;z<ZONES;z++){let top=(z+1)*10
if(D.won[z]>=CHIEF&&!D.tasks['a'+z])return giveTask('a'+z,mkItem(1,weakSlot(),Math.min(D.lv,top),1.06),area[z]+' · Lider avı')
if(D.won[z]>=FINISH&&D.lv>=top&&!D.tasks['b'+z]){let [title,s]=RELIC[z],a=mkItem(2,s,top,1.12);a.title=title;return giveTask('b'+z,a,area[z]+' tamamlandı')}}}
function taskCard(color,name,now,need,text,prize,done){return '<div class="task'+(done?' ok':'')+'" style="--t:'+color+'"><b>'+(done?'✓ ':'')+name+'</b>'+(done?'':'<em><i style="width:'+Math.min(100,now/need*100)+'%"></i></em>')+'<small>'+(done?'Tamamlandı':Math.min(now,need)+' / '+need+' · '+text)+'</small><small class="prize">Ödül: '+prize+'</small></div>'}
function tasksPage(){let z=dg?dg.back.z:D.z,h=HUNT[z],top=(z+1)*10,[title,s]=RELIC[z]
if(dg)return '<p>Zindandasın. Bölge görevleri zindandan çıkınca devam eder.</p>'
return '<h2>'+area[z]+'</h2>'
+taskCard('#ffd76a','↻ '+h.name,D.qp[z],h.need,h.item+' topla · ilk kamptaki '+campNames[0].toLocaleLowerCase('tr')+'lardan düşer. Kendiliğinden teslim edilir ve yeniden başlar',questXP().toLocaleString('tr')+' XP · '+questGold()+' ◆')
+taskCard('#5aa8ff','Lider avı',D.won[z],CHIEF,bosses[z]+' yen','Rare eşya, en zayıf yuvana',D.tasks['a'+z])
+taskCard('#5fdc7a','Bölgeyi bitir',D.won[z],FINISH,bosses[z]+' yen ve '+top+'. seviyeye ulaş (şu an '+D.lv+')','Epic görev eşyası · '+title+' ('+slots[s]+')',D.tasks['b'+z])
+taskCard('#5fdc7a','↻ Lider ödülü',D.won[z]%PRIZE,PRIZE,bosses[z]+' yen','Epic eşya, en zayıf yuvana')
+'<h2>Kamplar</h2>'+[...campNames,bosses[z]].map((x,i)=>row((i+1)+' · '+x,i<stage()?'Temizlendi':i==stage()?'Hedef · '+(campEnds[i]-D.count)+' kaldı':'Sırada',i==stage()?btn('Git','closeMenu();followTrail()'):'')).join('')
+'<h2>Diğer bölgeler</h2>'+area.slice(0,ZONES).map((a,j)=>j==z||j>D.open?'':row(a,(D.tasks['a'+j]?'✓':'○')+' Lider avı　'+(D.tasks['b'+j]?'✓':'○')+' Bölgeyi bitir　↻ '+D.qp[j]+'/'+HUNT[j].need)).join('')}

// Zindan: 30. seviyede açılır, günde 3 giriş, elle oynanır, tamamı yaklaşık 2 seviye verir
const DG={lv:30,daily:3,name:'Kül Mahzeni',mini:'Mahzen Bekçisi',boss:'Kül Lordu'}
let dg=null // zindandayken {back:{z,count,boss},done}
function today(){let d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dgLeft(){if(D.dg.day!==today()){D.dg.day=today();D.dg.n=0}return DG.daily-D.dg.n}
function dgSave(){return dg?{...D,...dg.back}:D}
// zorluk seviyeye göre: iyi eşya zindanı gerçekten kolaylaştırır
const dgPower=()=>(40+2*D.lv+itemBase(D.lv)*1.4)*(1+(D.lv-30)/30),dgLife=()=>(90+10*D.lv+itemBase(D.lv)*6.5)*(1+(D.lv-30)/120)
function dgMini(b,camp){return !!dg&&!b&&camp==3&&D.count==8&&!en.length}
function dgHp(w){return Math.round(dgPower()*(w.b?DGHP[2]:w.mini?DGHP[1]:DGHP[0]))}
const DGHP=[45,210,470]
function dgHit(k){return Math.round(dgLife()*k)+blockValue()*.5|0}
function dgXp(e){return Math.round(D.dg.run.budget*xpMul()*(e.b?.2:e.mini?.1:.3/9))}
function dgLoot(e){let a=e.b?mkItem(rand()<.25?2:1,weakSlot()):e.mini?mkItem(rand()<.4?1:0,weakSlot()):null;if(a&&e.b)a.keep=true;return a}
function dgEnter(){if(dg||D.lv<DG.lv)return
let left=dgLeft();if(!D.dg.run){if(left<=0)return;D.dg.n++;D.dg.run={count:0,boss:false,budget:need()+(D.lv<59?NEED(D.lv+1):0)}}
if(D.lv>=60)D.dg.run.budget=0
let run=D.dg.run;started=true;afk=false;auto.classList.remove('on')
for(let a of loot)pickup(a);loot=[]
dg={back:{z:D.z,count:D.count,boss:D.boss},from:D.lv};D.h=max();go(9,run.count,run.boss);save()}
function dgLeave(){let b=dg.back;for(let a of loot)pickup(a);loot=[];dg=null;D.dg.run=null;go(b.z,b.count,b.boss);save()}
function dgWin(){let bonus=Math.round(D.dg.run.budget*.4*xpMul()),from=dg.from;dg.done=true;D.boss=false;D.count=0;D.dg.done++;exp(bonus)
celebrate(DG.boss+' yenildi','Zindan görevi · +'+bonus.toLocaleString('tr')+' XP')
let mine=dg;setTimeout(()=>{if(dg!==mine)return;dgLeave();menu(5);let a=document.querySelector('article');a.innerHTML='<div class="dgHead"><strong>Zindan tamamlandı</strong><h2 style="justify-content:center">Sv. '+from+' → '+D.lv+'</h2><small>Boss ödülün çantana eklendi. Bugün kalan giriş: '+dgLeft()+'</small>'+btn('Devam et','closeMenu()')+'</div>'},2800)}
function dgPage(){let left=dgLeft(),run=D.dg.run
let steps=[['3 kamp','8 yaratık'],[DG.mini,'Miniboss ve bir muhafız'],[DG.boss,'Boss · Rare ya da Epic eşya kesin'],['Zindan görevi','Boss ölünce tamamlanır, tecrübenin en büyük parçası']]
return '<div class="dgHead"><strong>'+DG.name+'</strong><div class="keys">'+'🗝'.repeat(left)+'<span style="opacity:.25">'+'🗝'.repeat(DG.daily-left)+'</span></div><small>Bugün kalan giriş: '+left+' / '+DG.daily+' · Gece yarısı yenilenir</small>'
+(dg?'<p>Şu an içeridesin. Çıkarsan bu giriş yanar.</p>'+btn('Devam et','closeMenu()')+' '+btn('Zindandan çık','dgLeave()'):D.lv<DG.lv?btn('30. seviyede açılır','',false):run?'<p>Yarım kalan girişin var.</p>'+btn('Kaldığın yerden devam et','dgEnter()'):btn(left?'Zindana gir':'Bugünlük bitti','dgEnter()',left>0))+'</div>'
+'<p>'+(D.lv>=60?'60. seviyedesin: zindan artık tecrübe vermez, eşya için girilir.':'Bir giriş toplam yaklaşık 2 seviye kazandırır.')+' Yalnız elle oynanır, AFK çalışmaz. Ölürsen başa dönersin ama öldürdüklerin geri gelmez, bossun canı da kaldığı yerde kalır.</p>'
+steps.map((x,i)=>row((i+1)+' · '+x[0],x[1])).join('')+(D.dg.done?'<small>Toplam '+D.dg.done+' kez bitirdin.</small>':'')}
