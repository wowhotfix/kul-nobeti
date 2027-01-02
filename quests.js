// Görevler
// 1) Sınırsız toplama: eşya bölgedeki bütün yaratıklardan düşer (yaratik.js HUNTDROP). Sayı ve tecrübe bölgeyle büyür. xp: kaç av değerinde tecrübe
const HUNT=[
{name:'Tılsım avı',item:'Kırık tılsım',need:20,xp:30},{name:'Nişan avı',item:'Paslı nişan',need:30,xp:45},
{name:'Köz avı',item:'Köz parçası',need:50,xp:75},{name:'Kristal avı',item:'Buz kristali',need:70,xp:105},
{name:'Kül mühürleri',item:'Kül mührü',need:80,xp:120},{name:'Lanet avı',item:'Lanetli kristal',need:90,xp:135}]
// 2-3) Bölge görevleri: lider avı (Rare) ve bölge bitirme (40-60 haritasında Epic, öncesinde Rare görev eşyası)
const CHIEF=2,FINISH=14
const relicName=(z,k=jobOf())=>k=='kilic'?RELIC[z][0]:RELIC[z][0].split(' ')[0]+' '+CLS[k].poss[RELIC[z][1]] // adı eşyanın sınıfına uyar
const RELIC=[['Alfa Dişi',0],['Karakol Siperi',3],['Köz Göğüslüğü',1],['Ayaz Tacı',2],['Kül Yürüyüşü',7],['Lanet Pençeleri',6]]
let taskAt=0
function questXP(){return Math.round(xpHere()*HUNT[D.z].xp*roadPay())}
function questGold(){return Math.round((7+D.z*6)*HUNT[D.z].xp*.4*petBonus()*roadPay())}
function autoQuest(){if(!started||dg)return
let h=HUNT[D.z];if(D.qp[D.z]<h.need)return
let xp=questXP(),g=questGold();D.qp[D.z]-=h.need;D.hunts=(D.hunts||0)+1;D.g+=g;exp(xp);celebrate(h.name+' tamamlandı','+'+xp.toLocaleString('tr')+' XP · +'+g+' ◆');save()}
function giveTask(key,a,title){D.tasks[key]=true;takeLoot(a);celebrate(title,(a.title||rarity[a.r]+' '+kindName(a))+' kazandın');lootCard(a);taskAt=t+2.6;save()}
function checkTasks(){if(!started||dg||t<taskAt||D.stash.length>=32)return
// Epic sandıklar 1-40 haritasında açılmaz, 40-60 haritasına geçince sırayla açılır
if(D.chests?.length&&highMap()){let lv=D.chests.shift(),a=mkItem(2,weakSlot(),lv,1);takeLoot(a);celebrate('Epic sandık açıldı',rarity[2]+' '+kindName(a)+' kazandın');lootCard(a);taskAt=t+2.6;return save()}
for(let z=0;z<ZONES;z++){let top=(z+1)*10;if(z>=ASHZ&&!highMap())continue
if(D.won[z]>=CHIEF&&!D.tasks['a'+z])return giveTask('a'+z,mkItem(1,weakSlot(),Math.min(D.lv,top),1.06),area[z]+' · Lider avı')
if(D.won[z]>=FINISH&&D.lv>=top&&!D.tasks['b'+z]){let [title,s]=RELIC[z],a=mkItem(epicHere(z)?2:1,s,top,1.12);a.title=relicName(z,a.c);return giveTask('b'+z,a,area[z]+' tamamlandı')}}}
function taskCard(color,name,now,need,text,prize,done){return '<div class="task'+(done?' ok':'')+'" style="--t:'+color+'"><b>'+(done?'✓ ':'')+name+'</b>'+(done?'':'<em><i style="width:'+Math.min(100,now/need*100)+'%"></i></em>')+'<small>'+(done?'Tamamlandı':Math.min(now,need)+' / '+need+' · '+text)+'</small><small class="prize">Ödül: '+prize+'</small></div>'}
function tasksPage(){let z=dg?dg.back.z:D.z,h=HUNT[z],top=(z+1)*10,[title,s]=RELIC[z],best=z>=ASHZ?2:1,two=bossWins()>1?' (her biri '+bossWins()+' sayılır)':''
if(dg)return '<p>Zindandasın. Bölge görevleri zindandan çıkınca devam eder.</p>'
return '<h2>'+area[z]+'</h2>'
+taskCard('#ffd76a','↻ '+h.name+' · sınırsız',D.qp[z],h.need,h.item+' topla · '+(TUR[z]?'bütün yaratıklardan %'+HUNTDROP*100+' ihtimalle düşer':campNames[0].toLocaleLowerCase('tr')+' kamplarından düşer')+'. Dolunca ödülü kendiliğinden gelir ve yeniden başlar',questXP().toLocaleString('tr')+' XP · '+questGold()+' ◆')
+chainPage(z)
+'<h2>Bölge ödülleri</h2>'+taskCard('#5aa8ff','Lider avı',D.won[z],CHIEF,bosses[z]+' yen'+two,'Rare eşya, en zayıf yuvana',D.tasks['a'+z])
+taskCard(colors[best],'Bölgeyi bitir',D.won[z],FINISH,bosses[z]+' yen'+two+' ve '+top+'. seviyeye ulaş (şu an '+D.lv+')',rarity[best]+' görev eşyası · '+relicName(z)+' ('+kindName({s,c:jobOf()})+')',D.tasks['b'+z])
+taskCard(colors[best],'↻ Lider ödülü',D.won[z]%PRIZE,PRIZE,bosses[z]+' yen'+two,rarity[best]+' eşya, en zayıf yuvana')
+(TUR[z]?'':'<h2>Kamplar</h2>'+[...Array.from({length:CAMPS},(_,i)=>campName(i)),bosses[z]].map((x,i)=>row((i+1)+' · '+x,i<stage()?'Temizlendi':i==stage()?'Hedef · '+(campEnds()[i]-D.count)+' kaldı':'Sırada',i==stage()?btn('Git','closeMenu();followTrail()'):'')).join(''))
+'<h2>Diğer bölgeler</h2>'+area.slice(0,ZONES).map((a,j)=>j==z||j>D.open?'':row(a,(D.tasks['a'+j]?'✓':'○')+' Lider avı　'+(D.tasks['b'+j]?'✓':'○')+' Bölgeyi bitir　↻ '+D.qp[j]+'/'+HUNT[j].need)).join('')}

