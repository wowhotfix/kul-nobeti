// Seviye yolu: ödüller, sıradaki ödül çubuğu, seviye atlama ve eşya düşme anı
// soon: sistemi henüz yapılmadı, ekranda "yakında" yazar
const MILES=[
{lv:4,n:'Kılıç Dalgası',i:'❱❱',d:'Yeni beceri'},{lv:5,n:'Rare sandık',i:'🎁',gift:1},{lv:10,n:'Zindan ve yüzükler',i:'🚪',d:'Kül Mahzeni’nin kapısı haritada açıldı · Artık yüzük düşebilir · Madencilik ve bitkicilik başladı'},
{lv:12,n:'Savaş Narası',i:'📯',d:'Yeni beceri'},{lv:15,n:'Rare sandık',i:'🎁',gift:1},
{lv:22,n:'Kan Darbesi',i:'🩸',d:'Yeni beceri'},{lv:25,n:'Rare sandık',i:'🎁',gift:1},{lv:30,n:'Fırtına ve yetenek ağacı',i:'🌪',d:'Yeni skill · X · Her seviyede 1 yetenek puanı'},
{lv:35,n:'Rare sandık',i:'🎁',gift:1},{lv:40,n:'Binek at ve epic sandık',i:'🐴',gift:2,d:'Dövüş dışında yola çıkınca atın gelir · Sandık 40-60 haritasında açılır'},
{lv:45,n:'Epic sandık',i:'🎁',gift:2,d:'40-60 haritasında açılır'},{lv:50,n:'Ulti: Fırtına II',i:'⚡',d:'Fırtına 2 kat vurur'},
{lv:55,n:'Epic sandık',i:'🎁',gift:2,d:'40-60 haritasında açılır'},{lv:60,n:'Küllerinden doğuş ve Tier 0',i:'🔥',d:'Nöbetçiler ve Kül Tahtı açıldı'}]
let gifts=[],dropTimer
function reward(lv){let m=MILES.find(m=>m.lv==lv);if(m?.gift>1&&(dg||!highMap()))(D.chests??=[]).push(lv);else if(m?.gift){let a=mkItem(m.gift,weakSlot(),lv,1);takeLoot(a);gifts.push(a)}}
const ptText=from=>D.lv-from+' stat ve beceri'+(D.lv>TALLV?', '+(D.lv-Math.max(from,TALLV))+' yetenek':'')+' puanı'
function levelUp(from){
let miles=MILES.filter(m=>m.lv>from&&m.lv<=D.lv&&!m.soon),got=gifts;gifts=[]
if(!started){return}
if(!panel.hidden){celebrate('Seviye '+D.lv,'+'+ptText(from)+miles.map(m=>' · '+m.n+(m.gift?'':' açıldı')).join(''));return}
let el=$('lvup');el.className='';el.innerHTML='<small>SEVİYE</small><strong>'+D.lv+'</strong><div>+'+(lifeBase(D.lv)-lifeBase(from))+' can　+'+(baseAtk(D.lv)-baseAtk(from))+' saldırı　+'+ptText(from)+'</div>'+miles.map(m=>'<div class="gift">'+m.i+' '+m.n+(m.gift?'':' açıldı')+(m.d?'<small style="letter-spacing:0">'+m.d+'</small>':'')+'</div>').join('')
void el.offsetWidth;el.className=miles.length?'big':'go'
burst(P,0xffd76a,2.6);burst(P,0xfff2c0,1.3)
let ray=glow(S,0xffe08a,P.x,2.2,P.z,.5,4.4,.5);ray.material.transparent=true;ray.life=.5;fx.push(ray)
for(let a of got)lootCard(a)}
function nextHud(){dgNudge();let pt=(talOpen()?talPoints():0)+statPoints()+skPoints();$('skillBtn').dataset.n=pt>0?Math.min(99,pt):'';$('menuBtn').dataset.n=pt>0?Math.min(99,pt):D.stash.length===32?'!':'';document.body.classList.toggle('deep',D.lv>=DG.lv||D.births>0);document.body.classList.toggle('ghosts',D.lv>=60||D.births>0);let el=$('next'),m=MILES.find(m=>m.lv>D.lv),done=D.lv>=60,p=done?100:Math.min(100,D.xp/need()*100)
$('xpbar').innerHTML='<i style="width:'+p+'%"></i><span>'+(done?'Seviye 60 · En üst seviye':'Sv. '+D.lv+'　'+D.xp.toLocaleString('tr')+' / '+need().toLocaleString('tr')+' XP　%'+Math.floor(p)+(slotXp()>1?'　✦ '+slotXpText():''))+'</span>'
el.hidden=!m;if(!m)return
el.classList.toggle('near',m.lv-D.lv==1);el.innerHTML='<i>'+m.i+'</i><b>'+m.n+'</b><small>Seviye '+m.lv+(m.soon?' (yakında)':'')+'</small>'}
// küçük kutlama: yukarıdan inen şerit ve saçılan parıltılar (menü açıkken de görünür)
function celebrate(title,text){let el=$('ribbon');el.className='';el.innerHTML='<b>✦ '+title+' ✦</b><small>'+text+'</small>'+Array.from({length:16},(_,i)=>{let a=i/16*6.28,d=50+Math.random()*55;return '<i style="--x:'+Math.round(Math.cos(a)*d*1.7)+'px;--y:'+Math.round(Math.sin(a)*d*.8)+'px;background:'+['#ffd76a','#fff2c0','#8ff0c4','#ff9d5c'][i%4]+'"></i>'}).join('')
void el.offsetWidth;el.className='go';burst(P,0xffd76a,1.9)}
// menü açıkken av sürüyorsa ekranı güncel tut; düğmeye basılırken dokunma
let pressing=false,menuSig='',menuTick=0
addEventListener('pointerdown',()=>pressing=true,true);for(let n of ['pointerup','pointercancel'])addEventListener(n,()=>setTimeout(()=>pressing=false,60),true)
function liveMenu(){if(panel.hidden||!afk||pressing)return
if(tab>=0)$('wealth').innerHTML=money()
if(++menuTick%5)return
let sig=[tab,talPoints()+statPoints()+skPoints(),D.lv,tab===0?D.stash.map(a=>a.qty||a.v).join():'',tab===3?D.qp[D.z]+'/'+D.count+'/'+D.boss+'/'+(TUR[D.z]?chain().i+':'+chain().n:''):''].join('|')
if(sig!==menuSig){let same=menuSig.split('|')[0]===String(tab);menuSig=sig;if(same&&tab>=0&&tab<4)menu(tab)}}
function lootCard(a){let old=worn(a),swap=!fits(a),diff=swap?a.s==0&&bestLoad().swap?1:-1:worth(a)-worth(old)
if(!started||!panel.hidden||!canWear(a)||swap&&diff<0||!a.title&&diff<=0||!D.stash.includes(a))return
let el=$('drop');if(!el.hidden&&el.item&&el.item.r>a.r&&D.stash.includes(el.item))return // daha iyi kart açıkken ezme
el.item=a;el.hidden=true;void el.offsetWidth;el.style.setProperty('--t',inkOf(a))
el.innerHTML='<i>'+iconOf(a)+'</i><div><b>'+rarity[a.r]+' '+kindName(a)+'</b> '+clsTag(a)+'<small><span class="rest">'+statText(a)+'<br></span>'+diffText(a)+'</small></div>'+(diff>0?'<button onclick="quickWear()">Kuşan</button>':'')
el.hidden=false;clearTimeout(dropTimer);dropTimer=setTimeout(()=>el.hidden=true,a.r?7000:4500)}
function quickWear(){let el=$('drop'),a=el.item,j=D.stash.indexOf(a);el.hidden=true;if(j<0)return
if(!fits(a)){if(a.s){toast(notFit(a));return}swapCls(a)}
else{let k=slotFor(a),old=D.gear[k];D.gear[k]=a;if(old.v)D.stash[j]=old;else D.stash.splice(j,1);if(!a.s)matchOff()}
undoSale=null;refill();D.h=Math.min(D.h,max());styleHero();save();hud();toast(kindName(a)+' kuşanıldı')}
function road(){let total=(D.lv-1+(D.lv<60?D.xp/need():0))/59*100,nx=MILES.find(m=>m.lv>D.lv)
return '<div class="roadHead"><h2><span>Seviye '+D.lv+'</span><span>60</span></h2><em><i style="width:'+total+'%"></i></em><small>'+scoreText()+' · Yolun %'+Math.floor(total)+' kadarı tamam</small></div>'
+'<div class="guard"><i>🔥</i><div><b>Küllerinden doğuş</b><small>60. seviyede savaşçın yanıp küle döner ve nöbetçin olarak yanında savaşır.</small></div></div>'
+area.slice(0,ZONES).map((a,j)=>{let shut=j>D.open,here=j==D.z,d=danger(j)
return '<div class="zone'+(shut?' shut':'')+'" style="--ink:'+zoneInk[j]+'"><div class="top"><div><strong>'+a+'</strong>　'+levelText(j)+'<small>'+(shut?'🔒 Önce '+bosses[j-1]+' yenilmeli':pill(j)+' · Önerilen güç '+ratings[j])+'</small><small>'+forecast(j)+' / av</small><small>⚔ '+bosses[j]+(D.won[j]?' · '+D.won[j]+' zafer · '+rarity[j>=ASHZ?2:1]+' ödüle '+(PRIZE-D.won[j]%PRIZE)+' kaldı':' · Henüz yenilmedi')+'</small></div>'
+btn(here?'Buradasın':shut?'Kilitli':d==3?'Yine de gir':'Geç','travel('+j+')',!here&&!shut)+'</div><div class="miles">'
+MILES.filter(m=>Math.ceil(m.lv/10)==j+1).map(m=>'<span class="'+(m.soon?'soon':m.lv<=D.lv?'got':m==nx?'aim':'')+'">'+(m.soon?'':m.lv<=D.lv?'✓ ':'')+'Sv. '+m.lv+' · '+m.i+' '+m.n+(m.soon?' (yakında)':'')+'</span>').join('')+'</div></div>'}).join('')
+'<h2>60’tan sonra</h2><div class="after">'+[['Epic · Rare · Görev eşyaları','Tier 0’a hazırlık. Görev eşyaları yakında.','#b65cff'],['Tier 0 set','1. boss parasıyla alınır. Haritadaki (M) Kül Adası bossundan amblem kas, satıcı Külbaz’dan al.','#ffd54a'],['Tier 1 set','Tam Tier 0 set + Kor Tahtı bossunun amblemi. Tier 2 bosslarının anahtarı.','#ff9a3c'],['Tier 2 set','Alev Adası’nda Alev Tahtı set, tırpan, kalkan ve kemer, Alev Hazinesi takı düşürür (%3). Alev Amblemiyle Külbaz’dan da alınır. Oyunun en güçlü eşyaları.','#ff4b4b']].map((x,i)=>'<div style="--t:'+x[2]+'"><i>'+(i+1)+'</i><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div></div>').join('')+'</div>'+'<p>Seviyen yetmeden girdiğin bölgede düşmanlar seni kolayca öldürür ve kendi bölgene dönersin. Seviyesini geçtiğin bölgede tecrübe hızla azalır. Aynı bölgede her '+PRIZE+' lider zaferinde bir en zayıf yuvana epic eşya düşer. Bölge değiştirince av sayacı sıfırlanır.</p>'}
