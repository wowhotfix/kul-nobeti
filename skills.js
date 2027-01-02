// Beceri barı, yeni beceriler, hasar sayıları ve toplu kuşanma
// Becerilerin vuruş gücü (düz vuruşun kaç katı) ve her beceri puanının kazancı. Beceri kesmeyi kolaylaştırır ama tek başına bitirmez; asıl güç eşyadan gelir
const SKX={1:1.1,2:1.8,4:1.5,6:2.6,7:3,x:5.5},SKSTEP=.03,NARA=.25,inTr=n=>String(Math.round(n*100)/100).replace('.',',')
const SK={
1:{n:'Atıl',i:'➤',lv:1,cd:()=>2.25,d:'Baktığın yöne atılır, yolundakilere vurur'},
2:{n:'Deprem',i:'✹',lv:1,cd:()=>quakeCd(),d:'Çevrendeki herkese '+inTr(SKX[2])+' kat hasar'},
4:{n:'Kılıç Dalgası',i:'❱❱',lv:4,cd:()=>7,d:'Önündeki hatta herkese '+inTr(SKX[4])+' kat hasar'},
5:{n:'Savaş Narası',i:'📯',lv:12,cd:()=>22,get d(){return '8 sn boyunca +%'+ragePct()+' hasar, canının %10’unu yeniler'}},
6:{n:'Kan Darbesi',i:'🩸',lv:22,cd:()=>9,d:'Tek hedefe '+inTr(SKX[6])+' kat hasar, canının %15’ini yeniler'},
7:{n:'Fırtına',i:'🌪',lv:30,cd:()=>60,d:'Çevrendeki herkese '+inTr(SKX[7])+' kat hasar, 50. seviyeden sonra '+inTr(SKX.x)+' kat'}}
// hız becerilerin bekleme süresini de kısaltır
// Fırtına hız ile de 45 sn'nin altına inmez
const ULTMIN=45,cdOf=i=>Math.max(i==7?ULTMIN:0,SK[i].cd()/haste())
const SKIDS=[1,2,4,5,6]
// Beceri seviyesi: her karakter seviyesinde 1 puan, 6 beceri x 10 = 60, yani 60. seviyede hepsi dolar. Seviye başına +%3 (SKSTEP, toplamalı)
const SK0={1:0,2:0,4:0,5:0,6:0,7:0},SKMAX=10
const lvMul=i=>1+D.sk[i]*SKSTEP,rageMul=()=>1+NARA*lvMul(5),ragePct=()=>String(Math.round((rageMul()-1)*1000)/10).replace('.',',')
function skPoints(){return D.lv-Object.values(D.sk).reduce((a,b)=>a+b,0)}
function addSkill(i){if(skPoints()<=0||!open_(i)||D.sk[i]>=SKMAX)return;D.sk[i]++;save();menu(1)}
function resetSkills(){D.sk={...SK0};save();menu(1)}
let rage=0,hitKind='me',hitSkill=-1
const open_=i=>D.lv>=SK[i].lv
function skillHurt(e,n,i){hitKind='skill';hitSkill=i;hurt(e,n*skillMul()*magic()*lvMul(i));hitKind='me';hitSkill=-1}
let skillFx=()=>{} // (beceri, hedefin yeri, boss mu) vurus.js çizer, kılıç değdiği anda çağrılır
// bitiş pozu kadar düz vuruş bekler, becerinin beklemesi o kadar kısalır
function restAfter(i,h){if(afk)return;let s=Math.max(0,(h.stop+h.pose)/haste()-cd[0]);cd[0]+=s;cd[i]-=s}
// Kılıç Dalgası'nın hasarı enerji cephesi düşmana varınca işler; hedefler değme anında bir kez seçilir, her düşman tek hasar alır
const waveHits=[],WAVE0=1.2;let waveHit=false // WAVE0: cephenin yerden çıktığı uzaklık (m)
function waveTick(d){if(!waveHits.length)return;waveHit=true;try{for(let h of waveHits.splice(0)){if((h.left-=d)>0)waveHits.push(h);else if(en.includes(h.e))skillHurt(h.e,h.n,4)}}finally{waveHit=false}}
function castSkill(i,w){let c=0xffc366
if(i==5){rage=8;D.h=Math.min(max(),D.h+max()*.1);burst(P,0xff5a3a,3.4);burst(P,0xffc24a,2.1);hitNow();stroke=3;strokeNo++;hit=.28;toast('Savaş narası · +%'+ragePct()+' hasar')}
else{if(!w||!clearShot(P,w.position)||dist(w)>(i==4?7:range()+.8)){if(!afk)toast('Yakında hedef yok');return}
walk(hero,w.position,0);streak=comboLen()-1;let to=w.position.clone(),boss=w.b
if(i==4)swingOut(4,()=>{let v=w.position.clone().sub(P);v.y=0;v.normalize()
if(D.role)skillFx(4,to,boss,v);if(D.role)for(let k=1;k<5;k++)burst(P.clone().addScaledVector(v,k*1.6),k%2?0x9fe4ff:c,1.05+k*.1)
for(let e of en.slice()){let r=e.position.clone().sub(P),along=r.dot(v);if(along>-.5&&along<7.4&&r.addScaledVector(v,-along).length()<1.5){if(D.role)skillHurt(e,power()*SKX[4],4);else waveHits.push({e,n:power()*SKX[4],left:Math.max(0,(along-WAVE0)/HIT.wave.speed)})}}
if(!D.role){skillFx(4,to,boss,v);waveTick(0);restAfter(4,HIT.wave)}},windUp(HIT.wave.lead))
if(i==6)swingOut(6,()=>{skillFx(6,to,boss);burst(w.position,0xff2f3f,1.9);skillHurt(w,power()*SKX[6],6);let h=max()*.15;D.h=Math.min(max(),D.h+h);float(P,'+'+Math.round(h),'#6dff9a','heal');restAfter(6,HIT.heavy)},windUp(HIT.drain))}
cd[i]=cdOf(i);shake=Math.max(shake,.1)}
// AFK: bardaki hazır beceriyi kullan (Atıl hariç)
function afkPick(){return D.bar.find(i=>i>1&&open_(i)&&!cd[i]&&!(i==5&&D.h>max()*.95&&en.length<2))||0}

// bar: Vur · 1-5 · İksir · Fırtına
// tex/skill-simge.webp içindeki sıra: Vur, Atıl, Deprem, Kılıç Dalgası, Savaş Narası, Kan Darbesi, İksir, Fırtına
const SKART={0:0,1:1,2:2,4:3,5:4,6:5,3:6,7:7},artAt=id=>SKART[id]/7*100+'%'
const barEl=document.getElementById('bar'),barBtns=[]
for(let k=0;k<8;k++){let b=document.createElement('button');if(k==7)b.id='ultimate';b.style.setProperty('--fr',[1,0,0,0,0,0,2,3][k]/3*100+'%');b.onanimationend=e=>{if(e.animationName=='barReady')b.classList.remove('flash')};b.innerHTML='<i></i><s></s><kbd>'+['␣','1','2','3','4','5','R','X'][k]+'</kbd><u></u>';barEl.append(b);barBtns.push(b)
b.onpointerdown=e=>{e.preventDefault();started=true;if(k==0){b.setPointerCapture(e.pointerId);manual();hold=true;attack(0)}else if(k<6)attack(D.bar[k-1]);else if(k==6)attack(3);else ultimate()}
b.onlostpointercapture=()=>{if(!k)hold=false}}
function barHud(){barBtns.forEach((b,k)=>{let [ico,s,u]=[b.children[0],b.children[1],b.children[3]],id=k==0?0:k<6?D.bar[k-1]:3,left=0,total=1,lock=0,name
if(k==7){lock=D.lv<30?30:0;name=skName(7);left=cd[7];total=cdOf(7);s.textContent=left>0?Math.ceil(left):''}
else{if(k==0)name='Vur';else if(k==6)name='İksir';else{name=SK[id].n;if(!open_(id))lock=SK[id].lv}
left=k?cd[id]:0;total=k==6?POTCD:k?cdOf(id):1;s.textContent=left>0?left<1?left.toFixed(1):Math.ceil(left):''}
let art=artAt(k==7?7:id),set=skArt();if(b.art!=art+set){b.art=art+set;b.was=0;ico.className=set.trim();ico.style.backgroundPositionX=art}
// bekleme bitince altın parıltı; Vur çok sık olduğu için hariç
if(k&&b.was>0&&left<=0&&!lock)b.classList.add('flash');b.was=lock?0:left
if(lock)s.textContent='Sv.'+lock;b.setAttribute('aria-label',name);b.dataset.tip='k:'+(k==7?7:id);b.classList.toggle('lock',!!lock);b.classList.toggle('ready',k==7&&!lock&&left<=0);b.classList.toggle('rage',id==5&&k>0&&k<6&&rage>0)
b.style.setProperty('--cd',lock?0:Math.min(1,left/total)*100+'%');u.textContent=k==6?potAll():'';b.classList.toggle('empty',k==6&&!potAll());b.classList.toggle('low',k==6&&left<=0&&D.h>0&&D.h<max()*.35&&!!potAll())})}
function assign(id,slot){let from=D.bar.indexOf(id);D.bar[from]=D.bar[slot];D.bar[slot]=id;save();menu(1);barHud()}
function barPage(){let left=skPoints();return '<h2 class="split">Beceriler <b>'+left+' puan</b></h2>'+[...SKIDS,7].map(id=>{let x=SK[id],at=D.bar.indexOf(id),r=D.sk[id]
return '<div class="skillRow'+(open_(id)?'':' shut')+'" data-tip="k:'+id+'"><i class="'+skArt()+'" style="background-position-x:'+artAt(id)+'"></i><div><b>'+x.n+(open_(id)?' <span>'+r+'/'+SKMAX+'</span>':' · 🔒 Sv. '+x.lv)+'</b><small>'+x.d+(x.cd?' · '+String(Math.round(cdOf(id)*10)/10).replace('.',',')+' sn':'')+'</small><small class="gain">'+(id==5?x.gain||'Nara gücü':'Hasar')+' +%'+Math.round(r*SKSTEP*100)+(r<SKMAX?' · sonraki +%'+Math.round((r+1)*SKSTEP*100):' · en üst seviye')+'</small></div><div class="ctl">'+holdBtn('+1','addSkill('+id+')',left>0&&open_(id)&&r<SKMAX)+'<span class="keys">'+(id==7?'<small>Tuş X</small>':[0,1,2,3,4].map(k=>'<button class="'+(k==at?'on':'')+'" onclick="assign('+id+','+k+')">'+(k+1)+'</button>').join(''))+'</span></div></div>'}).join('')+'<small>Her seviyede 1 beceri puanı gelir, her puan o beceriyi %'+SKSTEP*100+' güçlendirir. 60. seviyede altısı da dolar.</small> '+btn('Beceri puanlarını geri al (ücretsiz)','resetSkills()',left<D.lv)+'<br><small>Rakama basınca beceri o tuşa geçer, oradaki beceriyle yer değiştirir. İksir hep R, Fırtına hep X.</small>'}

// hasar sayıları: benim vuruşum sağda, petinki solda, yediğim hasar tam üstümde kırmızı
let lane=0
const KIND={me:[26,-8],crit:[58,-44],skill:[70,-20],pet:[-44,-6],hurt:[0,-46],block:[-6,6],heal:[-58,-30],info:[0,40],xp:[0,60]}
// boy (px), en iri anındaki kat, yükseliş (px), süre (ms). Tecrübe, altın ve görev yazıları alttan başlar, hasarın üstüne binmez
const POP={me:[18,1.25,44,760],crit:[34,1.45,56,1100],skill:[24,1.3,48,950],pet:[13,1.12,30,700],hurt:[30,1.35,44,1200],block:[12,1.1,30,800],heal:[19,1.2,40,1200],info:[15,1.08,14,1300],xp:[16,1.08,14,1300]}
let numberBig=1,numberFor=null // ağır vuruşta sayı büyür; düşmana ait sayı isminin üstünden başlar
const numbers=[];let numberNo=0 // kutular bir kez açılır, sırayla yeniden kullanılır
// hasar yazıları ekranın üst %12'sine girmez; yükselişi de hesaba katılır
const TOPFREE=.12,SIDEFREE=()=>innerWidth>820?92:4 // yandaki düğmelerin payı
// düşmanın isim ve can barının ekrandaki yeri: [sol, üst, sağ, alt]
let spotV=null
function spotOf(e,high){spotV??=new T.Vector3;spotV.set(e.position.x+(e.foot?.x||0),e.scale.y*high,e.position.z+(e.foot?.z||0)).project(C);return[(spotV.x+1)*innerWidth/2,(1-spotV.y)*innerHeight/2]}
function plateOf(e){let [x,y]=spotOf(e,e.b?2.85:2.28),low=e.bar?spotOf(e,e.bar.position.y)[1]:y,w=Math.max(42,e.scale.x*30);return[x-w,Math.min(y-15,low-8),x+w,Math.max(y+5,low+9)]}
// kahramanın ekrandaki silueti: hasar yazısı üstüne binmesin
function heroPlate(){let [x,y]=spotOf(hero,2.2),[,b]=spotOf(hero,0),w=(b-y)*.3;return[x-w,y,x+w,b]}
// aynı beceri birden çok düşmana değerse sayılar tek toplamda birleşir: 41.360 (x4). Toplam, patlamanın merkezinin üstünde durur ve cephe yeni düşmana değdikçe büyür
let total=null
function popNumber(p,s,c,kind='info'){let e=numberFor,big=kind=='crit';if(!e||hitSkill<0||kind!='skill'&&!big||typeof s!='number')return showNumber(p,s,c,kind)
let now=performance.now(),q=total;if(!q||q.id!=hitSkill||t-q.at>.4||q.foes.includes(e))q=total={id:hitSkill,sum:0,foes:[],color:c,kind,n:null,from:now,mid:P.clone()}
q.at=t;q.sum+=s;q.foes.push(e);if(big){q.kind=kind;q.color=c}if(q.n&&q.n.group==q){q.n.till=0;q.n.move?.cancel();q.n.e.hidden=true}
q.n=showNumber(p,q.foes.length>1?q.sum.toLocaleString('tr')+' (x'+q.foes.length+')':q.sum,q.color,q.kind,q);if(q.n){q.n.group=q;if(q.foes.length>1)q.n.move.currentTime=Math.min(60,now-q.from)}}
function groupPlate(q){let l=q.foes.map(plateOf),x=q.id==2||q.id==7?spotOf(hero,1)[0]:l.reduce((n,b)=>n+(b[0]+b[2])/2,0)/l.length,w=(l[0][2]-l[0][0])/2;return[x-w,Math.min(...l.map(b=>b[1]),q.id==2||q.id==7?spotOf(hero,2.4)[1]:1e9),x+w,Math.max(...l.map(b=>b[3]))]}
function showNumber(p,s,c,kind='info',group=null){if(document.hidden||!panel.hidden||!shows(kind))return;if(group&&group.foes.length<2)group=null;let e0=numberFor,over=e0&&kind!='info'&&kind!='xp',v=p.clone();v.y+=1.6;v.project(C);let [x,y]=KIND[kind],[size0,big,rise,life]=POP[kind],size=size0*numberBig*(group?1.12:1),low=kind=='info'||kind=='xp',now=performance.now(),text=typeof s=='number'?s.toLocaleString('tr'):String(s);lane=(lane+1)%3
if(group)rise*=.5;let w=text.length*size*.6,h=size*1.1,X=(v.x+1)*innerWidth/2+x+(low||kind=='hurt'?0:lane*8),Y=(1-v.y)*innerHeight/2+y,least=innerHeight*TOPFREE+rise+h*.6
let live=numbers.filter(n=>now<n.till),hits=(X,Y)=>live.find(n=>Math.abs(X-n.x-n.dx)<(w+n.w)/2&&Math.abs(Y-n.y-n.dy+n.rise*(now-n.born)/n.life)<(h+n.h)/2-1)
if(over){// önce ismin üstü, yer yoksa iki yanı; başka düşmanın ismine de binmez
let plates=en.filter(e=>dist(e)<9).map(plateOf),me=group?groupPlate(group):plateOf(e0),own=heroPlate(),mid=(me[0]+me[2])/2,half=(me[2]-me[0])/2+w/2+8,spread=group?0:(kind=='pet'?-1:lane-1)*30,best=null,cost=1e9
let blocked=(X,Y)=>plates.some(b=>X+w/2>b[0]-3&&X-w/2<b[2]+3&&Y+h*.6>b[1]-3&&Y-rise-h*.6<b[3]+3)
for(let row=0;row<5;row++)for(let [ax,ay,bias] of [[mid+spread,me[1]-7-h*.6,0],[mid-half*.6,me[1]-7-h*.6,30],[mid+half*.6,me[1]-7-h*.6,30],...group?[[mid-w*.8,me[1]-7-h*.6,60],[mid+w*.8,me[1]-7-h*.6,60]]:[[mid+(spread<0?-half:half),me[3]+h,90],[mid+(spread<0?half:-half),me[3]+h,95]]]){let up=bias<90,ty=ay+(up?-1:1)*row*h,tx=Math.max(w/2+SIDEFREE(),Math.min(innerWidth-w/2-SIDEFREE(),ax)),bad=(ty<least?4000+least-ty:0)+(hits(tx,ty)?1500:0)+(blocked(tx,ty)?2500:0)+(tx+w/2>own[0]&&tx-w/2<own[2]&&ty+h/2>own[1]&&ty-rise-h/2<own[3]?900:0)+bias+row*24;if(bad<cost){cost=bad;best=[tx,ty]}}
[X,Y]=best}
// ekranda duran yazıya denk gelirse yanına kayar: hasar yukarı, diğerleri aşağı
else for(let i=0;i<8;i++){let n=hits(X,Y);if(!n)break;Y=n.y+n.dy-n.rise*(now-n.born)/n.life+(low?1:-1)*(h+n.h)/2}
Y=Math.max(Y,least)
let k=numberNo++%(LITE?24:40),n=numbers[k];if(!n){n=numbers[k]={e:document.createElement('div')};document.body.append(n.e)}
let e=n.e;n.move?.cancel();if(group){let o=[2,7].includes(group.id)?group.mid:group.foes.reduce((v,f)=>v.add(f.position),new T.Vector3).divideScalar(group.foes.length);e0={position:o,scale:{x:1,y:1}}} // toplam bir düşmana değil, patlamanın yerine bağlıdır
let at0=over?spotOf(e0,2):null;Object.assign(n,{x:X,y:Y,w,h,rise,life,born:now,till:now+life*.75,foe:over?e0:null,at0,least,dx:0,dy:0});e.style.translate='';e.hidden=false;e.className='num '+kind;e.style.left=X+'px';e.style.top=Y+'px';e.style.color=c;e.style.fontSize=size==size0?'':size+'px';e.textContent=text
// ilk 70 ms'de küçükten büyüğe patlar, normal boya oturur, hafifçe yükselip silinir
let at=(up,z,opacity,offset)=>({transform:'translate(-50%,-50%) translateY('+-up+'px) scale('+z+')',opacity,offset}),a=70/life,o=kind=='block'?.8:1
n.group=group;n.move=e.animate([at(0,.35,.3,0),at(2,big,o,a),at(5,1,o,a*2.3),at(rise*.6,1,o,.62),at(rise,.94,0,1)],{duration:life});n.move.onfinish=()=>e.hidden=true;return n}
// kamera ya da düşman kayınca yazı da isimle birlikte kayar, üst sınırı aşmaz
function carryNumbers(){let plates=null,put=[];for(let n of numbers){if(!n.foe||n.e.hidden)continue;let [x,y]=spotOf(n.foe,2),dx=Math.round(x-n.at0[0]),dy=Math.max(y-n.at0[1],n.least-n.y),up=n.rise*(performance.now()-n.born)/n.life;plates??=en.filter(e=>dist(e)<9).map(e=>[e,...plateOf(e)])
// altına başka düşman girerse yazı onun isminin üstüne çıkar, yer yoksa silinir
if(!n.group)for(let [e,l,o,r,b] of plates){let Y=n.y+dy-up;if(e!=n.foe&&Math.abs(n.x+dx-(l+r)/2)<(n.w+r-l)/2&&Y+n.h*.6>o&&Y-n.h*.6<b){dy=o-n.h*.6-2-n.y+up;if(n.y+dy<n.least)n.e.hidden=true}}
// iki düşman yaklaşınca yazıları üst üste kaymasın: sonra gelen yana açılır
for(let [x,y,w,h] of put){let gx=(n.w+w)/2+4-Math.abs(n.x+dx-x),gy=(n.h+h)/2-Math.abs(n.y+dy-up-y);if(gx>0&&gy>0)dx+=Math.round(n.x+dx<x?-gx:gx)}
dx=Math.max(n.w/2+SIDEFREE(),Math.min(innerWidth-n.w/2-SIDEFREE(),n.x+dx))-n.x;put.push([n.x+dx,n.y+dy-up,n.w,n.h]);dy=Math.round(dy);if(dx!=n.dx||dy!=n.dy){n.dx=dx;n.dy=dy;n.e.style.translate=dx+'px '+dy+'px'}}}

// en iyileri tek tuşla kuşan
// [eşya, yuva] listesi; çift yuvalara en iyi iki parça gider
function upgrades(){let sim=D.gear.slice(),list=[];for(let a of D.stash.filter(a=>!a.kind&&canWear(a)).sort((a,b)=>!!a.s-!!b.s||worth(b)-worth(a))){let k=slotFor(a,sim);if(!suits(a,sim[k],armOf(sim[0])))continue;if(worth(a)>worth(sim[k])||k==3&&!sameKind(a,sim[3])&&armOf(sim[0])!=armType()){sim[k]=a;list.push([a,k])}}return list}
function wearAll(){let list=upgrades();if(!list.length)return;let prev=score()
for(let [a,k] of list){let j=D.stash.indexOf(a),old=D.gear[k];D.gear[k]=a;if(old.v)D.stash[j]=old;else D.stash.splice(j,1)}
$('drop').hidden=true;selected=chosenSlot=-1;finishGear(prev);bagNotice=list.length+' eşya kuşanıldı · Güç '+prev+' → '+score();menu(0)}
function wearBar(){let n=upgrades().length;return '<button class="wearAll" '+(n?'':'disabled')+' onclick="wearAll()">'+(n?'▲ En iyileri kuşan · '+n+' parça':'En iyi parçalar üstünde')+'</button>'}
function mainVal(a){let o=itemStats(a);return a.s==0?o.atk:a.s==3?o.block:a.s==4||a.s==9?o.atk:a.s==10?Math.round(o.pet):o.hp}

// ganimet akışı: düşen her şey sağda kart olarak belirir
// telefonda kart yerine küçük simge çıkar; aynı eşya yeni simge açmaz, sayısı artar
const tinyFeed=matchMedia('(max-width:700px),(max-height:530px)')
function feedTiny(icon,title,color,big){let box=$('feed'),e=[...box.children].find(o=>o.key===title+color)
if(e){clearTimeout(e.off);e.n++}else{e=document.createElement('div');e.key=title+color;e.n=1}
e.className=big?'big':'';e.style.setProperty('--t',color);e.innerHTML='<i>'+icon+'</i>'+(e.n>1?'<u>'+e.n+'</u>':'');e.title=title
if(!e.parentNode)box.append(e);while(box.children.length>4)box.firstChild.remove();e.off=setTimeout(()=>e.remove(),2600)}
function feed(icon,title,sub,color,big){if(tinyFeed.matches)return feedTiny(icon,title,color,big)
let box=$('feed'),e=document.createElement('div');e.style.setProperty('--t',color);if(big)e.className='big'
e.innerHTML='<i>'+icon+'</i><div><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>';box.append(e);while(box.children.length>5)box.firstChild.remove();setTimeout(()=>e.remove(),big?4200:3000)}
function feedLoot(a,kept){if(!panel.hidden)return
if(a.i)feed(iconOf(a.i),(a.i.title||rarity[a.i.r]+' '+kindName(a.i)),kept?'Sv. '+ilv(a.i)+' · '+statText(a.i):'Satıldı · +'+(a.i.set=='T2'?t2Back(a.i.s)+' '+EM[2]:price(a.i)+' ◆'),kept?inkOf(a.i):'#8b9aa2',kept&&a.i.r>0)
if(a.extra==='fang'){let h=HUNT[D.z];feed('◢',h.item,Math.min(D.qp[D.z],h.need)+' / '+h.need+' · '+h.name,'#ffb45e')}
else if(a.extra){let m=goods[a.extra];feed(m[1],m[0],'',m[2])}
if(a.flask)feed(goods.flask[1],'İksir'+(a.flask>1?' ×'+a.flask:''),'',goods.flask[2])}
