// Gardırop: her silah türünün kendi dolabı. Tek tuşla üstündekiler kendi dolabına gider, seçilen dolaptaki set giyilir; beceriler silahla birlikte değişir.
// Kayıt: D.dolap={silah türü:[eşyalar]}. Dolaplar ARMS'tan gelir, yeni silah eklenince dolabı kendiliğinden çıkar. Çantadan ayrıdır: satılmaz, yer kaplamaz.
// Takılar dahil bütün takım birlikte değişir. Yeni sette karşılığı olmayan yuva boş kalır, hiçbir parça başka sete karışmaz.
const CLOSETMAX=60 // elle konan parçalar için sınır; set değiştirirken uygulanmaz ki hiçbir parça açıkta kalmasın
const closetOf=k=>(D.dolap??={})[k]??=[],offOf=k=>KINDS[k]?.off||'',wearKind=(k,s)=>ARMS[k].wear[s]||''
const closetFits=(a,k)=>!!a?.v&&!a.kind&&(a.s==0?armOf(a)==k:a.s==3?(a.w||'')==offOf(k):a.s<3?!a.w||a.w==wearKind(k,a.s):true)
let closetSel=null // seçili dolap eşyası: [tür, eşya]
const byWorth=(a,b)=>worth(b)-worth(a)
// k dolabından giyilecekler: yuva -> eşya. Dolapta hiç yoksa çantadakine bakılır. Takılı silahın dolabından yalnız daha iyiler gelir
function closetPlan(k){let same=k==armType()&&!!D.gear[0].v,out={}
for(let s of new Set(GEARS.map(typeOf))){let fit=a=>!a.kind&&a.s==s&&closetFits(a,k)&&canWear(a),js=GEARS.filter(j=>typeOf(j)==s),list=closetOf(k).filter(fit).sort(byWorth)
if(!same)list=list.concat(D.stash.filter(fit).sort(byWorth)).slice(0,js.length)
// çift yuvada en iyi parça zayıf yuvaya gider
if(same)js.sort((x,y)=>worth(D.gear[x])-worth(D.gear[y]))
for(let j of js){let a=list[0];if(!a||same&&worth(a)<=worth(D.gear[j]))break;out[j]=list.shift()}}
return out}
function closetWhy(k){let a=closetOf(k).find(a=>a.s==0);return a?ARMS[k].n+' '+ilv(a)+'. seviye ister':'Bu dolapta ve çantanda '+ARMS[k].n.toLocaleLowerCase('tr')+' yok'}
function wearCloset(k){if(!ARMS[k])return
let at=panel.hidden?-1:tab,cur=armType(),same=k==cur&&!!D.gear[0].v,plan=closetPlan(k),n=Object.keys(plan).length
if(!n||!same&&!plan[0]){bagNotice=same?'Dolapta üstündekilerden iyisi yok':closetWhy(k);if(at>=0)menu(at);return}
let prev=score(),empty=0
for(let j of GEARS){let a=plan[j],old=D.gear[j];if(!a&&same)continue
if(a){let box=closetOf(k),i=box.indexOf(a);if(i>=0)box.splice(i,1);else D.stash.splice(D.stash.indexOf(a),1)}else empty++
D.gear[j]=a||{s:typeOf(j),v:0,r:0,tier:1};if(old.v)closetOf(cur).push(old)}
blow=null;target=null;selected=chosenSlot=-1;closetSel=null;undoSale=null;$('drop').hidden=true;refill();D.h=Math.min(D.h,max());gearReport(prev);styleHero();save();hud()
bagNotice=ARMS[k].hero+(same?' dolabından '+n+' parça giyildi':' seti giyildi')+' · Güç '+prev.toLocaleString('tr')+' → '+score().toLocaleString('tr')+(empty?' · '+empty+' yuva boş':'');play('metal',.03,.9,1.1)
if(at>=0)menu(at)}
// çantadan dolaba, dolaptan çantaya
function closetPut(k,j){let a=D.stash[j];if(!closetFits(a,k))return
if(closetOf(k).length>=CLOSETMAX)bagNotice=ARMS[k].hero+' dolabı dolu';else{D.stash.splice(j,1);closetOf(k).push(a);undoSale=null;refill();selected=-1;bagNotice=kindName(a)+' → '+ARMS[k].hero+' dolabı';save()}
menu(0)}
function closetTake(){let [k,a]=closetSel||[],box=k&&closetOf(k),i=box?box.indexOf(a):-1;if(i<0)return
if(D.stash.length>=32)bagNotice='Çanta dolu, önce yer aç';else{box.splice(i,1);D.stash.push(a);closetSel=null;undoSale=null;bagNotice=kindName(a)+' çantana alındı';save()}
menu(14)}
// çantadaki uygun parçalardan dolaptakinden iyi olanlar; eskisi çantaya döner. Üstündekini geliştirecek parçaya dokunulmaz
function closetBetter(k){let out=[],mine=new Set(upgrades().map(x=>x[0]))
for(let s of new Set(GEARS.map(typeOf))){let fit=a=>!a.kind&&a.s==s&&closetFits(a,k),now=closetOf(k).filter(fit).sort(byWorth),best=D.stash.filter(a=>fit(a)&&!mine.has(a)).sort(byWorth),m=GEARS.filter(j=>typeOf(j)==s).length
for(let i=m-1,n=0;i>=0;i--)if(best[n]&&(!now[i]||worth(best[n])>worth(now[i])))out.push([best[n++],now[i]])}return out}
function closetFill(k){if(k==armType())return;let list=closetBetter(k);if(!list.length)return
for(let [a,old] of list){let box=closetOf(k);D.stash.splice(D.stash.indexOf(a),1);box.push(a);if(old){box.splice(box.indexOf(old),1);D.stash.push(old)}}
undoSale=null;closetSel=null;selected=-1;refill();save();bagNotice=list.length+' parça '+ARMS[k].hero+' dolabına kondu';menu(14)}
// --- görünüm
const armIcon=k=>iconOf(closetOf(k).filter(a=>a.s==0).sort(byWorth)[0]||(k==armType()?D.gear[0]:KINDS[k]?{w:k,s:0,r:0}:{s:0,r:0}))
// Karakter sayfasındaki sıra: dokununca set değişir
function closetBar(){let cur=D.gear[0].v?armType():''
return '<div class="closetBar"><small>Setlerim</small>'+Object.keys(ARMS).map(k=>{let on=k==cur,ok=on||!!closetPlan(k)[0];return '<button class="'+(on?'on':ok?'':'none')+'" aria-pressed="'+on+'" onclick="'+(on||!ok?'menu(14)':"wearCloset('"+k+"')")+'"><i>'+armIcon(k)+'</i>'+ARMS[k].hero+'<small>'+(on?'Üstünde':ok?'Giy':'Boş')+'</small></button>'}).join('')+'<button class="more" onclick="menu(14)">Gardırop</button></div>'}
function closetCell(k,a,i){return '<button class="cell '+(closetSel?.[1]===a?'lit':'')+'" style="--t:'+inkOf(a)+'" aria-label="'+(a.title||kindName(a))+'" data-tip="d:'+k+'.'+i+'" onclick="closetPick(\''+k+'\','+i+')"><i>'+iconOf(a)+'</i><small>'+(a.title||kindName(a))+'</small><b>+'+mainVal(a)+'</b>'+(a.lock||a.title?'<u>⚑</u>':'')+'</button>'}
function closetPick(k,i){let a=closetOf(k)[i];closetSel=!a||closetSel?.[1]===a?null:[k,a];bagNotice='';menu(14)}
function closetCard(k){let box=closetOf(k),on=k==armType()&&!!D.gear[0].v,plan=closetPlan(k),n=Object.keys(plan).length,better=on?[]:closetBetter(k),sel=closetSel?.[0]==k&&box.includes(closetSel[1])?closetSel[1]:null
return '<div class="closet'+(on?' on':'')+'"><div class="closetTop"><i>'+armIcon(k)+'</i><div><b>'+ARMS[k].hero+' dolabı</b><small>'+(on?'Bu set üstünde'+(box.length?' · dolapta '+box.length+' parça':''):box.length?'Dolapta '+box.length+' parça'+(plan[0]?'':' · '+closetWhy(k)):plan[0]?'Dolap boş · çantandaki silah giyilir':'Dolap boş')+'</small></div>'
+(on?n?btn('Daha iyileri giy · '+n,"wearCloset('"+k+"')"):'<span>✓ Üstünde</span>':btn('Seti giy · '+n+'/'+GEARN,"wearCloset('"+k+"')",!!plan[0]))+'</div>'
+(box.length?'<div class="bagGrid">'+box.map((a,i)=>closetCell(k,a,i)).join('')+'</div>':'')
+(sel?row(nameOf(sel),statText(sel)+'<br>'+diffText(sel),btn('Çantaya al','closetTake()',D.stash.length<32)):'')
+(better.length?btn('Çantadan '+better.length+' parça koy',"closetFill('"+k+"')"):'')
+(!on&&!plan[0]&&!box.some(a=>a.s==0)?'<small>“Düşen eşya” seçimini '+ARMS[k].hero+' yap, ilk düşen eşya '+ARMS[k].n.toLocaleLowerCase('tr')+' olur.</small>':'')+'</div>'}
function closetPage(){return '<p class="closetSay">Seti giyince üstündekilerin hepsi, takılar dahil, kendi dolabına gider, skillerin silahla birlikte değişir. Dolaptakiler satılmaz ve çantanda yer kaplamaz.</p>'+jobBar()+'<div class="packNote">'+bagNotice+'</div>'+Object.keys(ARMS).map(closetCard).join('')
+'<small>Tek bir parçayı koymak için Karakter sayfasında çantandan seç, “Dolaba koy” de. Dolapta olmayan parça çantandan tamamlanır, orada da yoksa yuva boş kalır.</small><div class="packActions">'+btn('Karakter','openBag()')+btn('Meslek bankası','menu(13)')+'</div>'}
// çantada seçilen eşyanın altındaki satır
function closetRow(j){let a=D.stash[j],ks=Object.keys(ARMS).filter(k=>closetFits(a,k));return ks.length?'<div class="packActions closetPut"><small>Dolaba koy</small>'+ks.map(k=>btn(ARMS[k].hero,"closetPut('"+k+"',"+j+")")).join('')+'</div>':''}
function openCloset(){closetSel=null;bagNotice='';menu(14)}
addEventListener('keydown',e=>{if(e.code!='KeyK'||e.repeat||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName)||!$('mine').hidden)return
if(!panel.hidden&&tab==14)closeMenu();else if(panel.hidden||tab>=0)openCloset()})
