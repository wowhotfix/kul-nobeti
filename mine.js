const M=D.mine??={lv:1,xp:0,pick:1,raw:0,shard:0,core:0,hits:0,veins:[3,4,5],ready:[0,0,0]}
const namesOre=['Demir','Altın','Bakır','Gümüş','Mitril','Obsidyen'],tints=['#d0dae4','#ffc24a','#ff925c','#95eaff','#7affe3','#cf8bff'],mineralMax=[5,5,4,4,4,4]
M.depth??=1;M.stock??=[0,0,0,0,0,0]
for(let j=0;j<6;j++){M.veins[j]??=mineralMax[j];M.ready[j]??=0}
const grade=()=>Math.min(5,1+Math.floor((M.pick-1)/2)),pickCost=()=>8*M.pick*M.pick, extraCost=()=>grade()===1?0:M.pick*4,capacity=()=>2*M.depth+1
const qty=j=>j===0?D.ore:j===1?D.g:M.stock[j],gainRate=j=>j===0?M.pick:j===1?M.pick*12:Math.max(1,M.pick-j+1)
const mineIron=()=>60*M.depth*M.depth,mineGold=()=>480*M.depth*M.depth
const canDig=()=>M.depth<5&&D.ore>=mineIron()&&D.g>=mineGold()
const canPick=()=>M.pick<11&&M.pick<capacity()&&D.ore>=pickCost()&&(!extraCost()||qty(grade())>=extraCost())
let mining=false,vein=0,centre=.5,phase=0,lastStrike=-1e5,mineStart=0,mineFrame,oldAuto=false
const pick=$('pickVisual'),oreField=$('oreField'),hammer=$('hitBtn'),forge=$('workshop')

function crystal(i){
let c=tints[i],svg='<svg viewBox="0 0 160 122" aria-hidden="true"><defs><radialGradient id="a'+i+'"><stop stop-color="'+c+'" stop-opacity=".65"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient></defs><ellipse cx="80" cy="94" rx="71" ry="20" fill="#030910ad"/><ellipse cx="80" cy="80" rx="80" ry="42" fill="url(#a'+i+')"/>'
for(let k of [0,2,4,6,1,3,5,7,8,9]){
let x=22+k*17%115,y=k<7?88:102,h=(k<7?34+(k*37)%44:17+k),w=k<7?17:13
svg+='<g transform="translate('+x+' '+y+') rotate('+((x-80)*.34)+') scale('+w/20+' '+h/70+')"><path fill="'+c+'" stroke="#182734" d="M-18 0L-20 -43L-5 -70L16 -50L20 -6L0 7Z"/><path fill="#fff8" d="M-20 -43L-5 -70L-3 -43L-14 -5Z"/><path fill="#0913209a" d="M-3 -43L16 -50L20 -6L0 7Z"/><path fill="#0c1c3455" d="M-18 0L-3 -43L0 7Z"/><path stroke="#fffd" fill="none" stroke-width="2" d="M-20 -43L-3 -43L16 -50M-3 -43L-5 -70"/></g>'}
return svg+'</svg>'}
for(let j=0;j<6;j++){let b=document.createElement('button');b.className='vein';b.style.setProperty('--gem',tints[j]);b.innerHTML=crystal(j)+'<span>'+namesOre[j]+'</span><small></small>';b.onclick=()=>choose(j);oreField.append(b)}
function choose(j){if(j<0||j>M.depth||M.ready[j]>Date.now())return;vein=j;centre=.27+rand()*.46;mineStart=performance.now();miningHud();$('hitText').textContent=namesOre[j]+' damarı seçildi'}
function miningHud(){
let full=M.pick>=capacity(),p=full?Math.min(D.ore/mineIron(),D.g/mineGold()):Math.min(D.ore/pickCost(),extraCost()?qty(grade())/extraCost():1)
$('mineLevel').textContent='Ocak '+M.depth+'/5 · Kazma +'+M.pick+'　'+(M.pick>=11?'En yüksek':full?'Sonraki hedef · Ocak':'Sonraki hedef · Kazma')
$('mx').style.width=(M.pick>=11?100:Math.min(100,p*100))+'%'
$('cargo').innerHTML='<span>Demir <b>'+D.ore+'</b></span><span>Altın <b>'+D.g+'</b></span>'+(M.depth>1?'<span>'+namesOre[Math.max(2,vein>1?vein:M.depth)]+' <b>'+qty(vein>1?vein:M.depth)+'</b></span>':'')
$('forgeBtn').textContent=canDig()||canPick()?'Geliştir ↑':'Atölye'
let n=M.depth+1
oreField.dataset.n=n
for(let j=0;j<6;j++){
let b=oreField.children[j],wait=Math.ceil((M.ready[j]-Date.now())/1000)
b.hidden=j>=n;if(b.hidden)continue
let cols=n<=3?n:n===4?2:3,count=j>=cols?n-cols:cols
b.style.left='calc('+((j%cols+.5)*100/count)+'% - var(--w)/2)'
b.style.top='calc('+(n<=3?42:j<cols?30:51)+'% - var(--w)*.5)'
if(wait<=0&&M.veins[j]<=0)M.veins[j]=mineralMax[j]
b.disabled=wait>0;b.classList.toggle('chosen',vein===j&&!b.disabled)
b.querySelector('small').textContent=wait>0?wait+' sn':M.veins[j]+' / '+mineralMax[j]
}
hammer.disabled=oreField.children[vein].disabled
hammer.textContent=hammer.disabled?'Damar yenileniyor':namesOre[vein]+' · Vur'
$('sweet').style.left=(centre*100)+'%';$('sweet').style.width=2*targetSize()*100+'%'
}
function targetSize(){return .115+.006*M.pick-.013*vein}
function sweep(now){return .5+.475*sin((now-mineStart)*(.00255+.0005*vein))}
function tickMine(now){
if(!mining)return
if(forge.hidden){$('needle').style.left=sweep(now)*100+'%';if(Math.floor(now/300)!=phase){phase=Math.floor(now/300);miningHud()}}
mineFrame=requestAnimationFrame(tickMine)}
function strikeMine(now=performance.now()){
if(!mining||!forge.hidden||hammer.disabled||now-lastStrike<430||M.veins[vein]<=0||vein>M.depth)return
lastStrike=now
let diff=Math.abs(sweep(now)-centre),perfect=diff<targetSize()*.38,good=diff<targetSize()
let gained=gainRate(vein)*(perfect?3:good?2:1)
if(vein===0)D.ore+=gained
else if(vein===1)give(gained)
else M.stock[vein]+=gained
M.hits++
let note=(perfect?'Kusursuz! ':good?'İsabet! ':'')+'+'+gained+' '+namesOre[vein]
let j=vein,b=oreField.children[j]
pick.style.left=(b.offsetLeft+b.offsetWidth*.53)+'px'
pick.style.top=(b.offsetTop+b.offsetHeight*.27)+'px'
pick.animate([{opacity:1,transform:'rotate(15deg)'},{opacity:1,transform:'rotate(-74deg)',offset:.32},{opacity:0,transform:'rotate(-33deg)'}],{duration:430})
b.animate([{transform:'translateY(0)'},{transform:'translateY(5px)'},{transform:'translateY(0)'}],{duration:200})
for(let i=0;i<(perfect?18:8);i++){let f=document.createElement('i');f.className='chip';f.style.cssText='background:'+tints[j]+';left:'+(b.offsetLeft+b.offsetWidth*.48)+'px;top:'+(b.offsetTop+b.offsetHeight*.4)+'px';$('mine').append(f)
let x=rand()*150-75;f.animate([{transform:'translate(0,0)'},{transform:'translate('+x*.6+'px,-'+(30+80*rand())+'px)'},{transform:'translate('+x+'px,38px)',opacity:0}],{duration:580}).onfinish=()=>f.remove()}
if(!--M.veins[j]){M.ready[j]=Date.now()+[2100,4200,4500,5100,5700,6200][j];let next=namesOre.map((_,i)=>(j+i+1)%(M.depth+1)).find(k=>M.ready[k]<=Date.now());if(next!=null)vein=next}
centre=.21+rand()*.58
$('hitText').textContent=note;miningHud();save()
}
function shopMine(){
forge.hidden=false
let p=M.pick,l=M.depth,j=grade(),cost=(i,n)=>'<span style="color:'+(qty(i)>=n?'#88dfbd':'#ffba88')+'">'+namesOre[i]+' '+qty(i)+' / '+n+'</span>'
$('shopContent').innerHTML='<h2>Fener Ocağı · '+l+'/5</h2>'+
(l<5?row('Ocak '+(l+1)+' · '+namesOre[l+1]+' açılır',cost(0,mineIron())+'<br>'+cost(1,mineGold()),btn('Genişlet','mineTrade(1)',canDig())):'<p>Altı damar da açıldı.</p>')+
(p<11?row('Kazma +'+p+' → +'+(p+1),(p>=capacity()?'Önce ocağı genişlet.<br>':'')+cost(0,pickCost())+(extraCost()?'<br>'+cost(j,extraCost()):''),btn('Geliştir','mineTrade(0)',canPick())):'<p>Kazma +11 · En yüksek kademe</p>')+
'<p>Her kazma kademesi vuruş başına +1 demir, +12 altın ve açık özel damarlarda daha fazla cevher verir.</p><div class="oreList">'+namesOre.slice(0,l+1).map((s,i)=>'<small style="color:'+tints[i]+'">'+s+' ×'+qty(i)+' · +'+gainRate(i)+'/vuruş</small>').join('')+'</div>'}
function mineTrade(type=0){
if(!mining||forge.hidden)return
if(type===1&&canDig()){D.ore-=mineIron();D.g-=mineGold();M.depth++;choose(M.depth)}
else if(!type&&canPick()){D.ore-=pickCost();if(extraCost())M.stock[grade()]-=extraCost();M.pick++;$('hitText').textContent='Kazma +'+M.pick}
else return
save();shopMine();miningHud()}

function openMine(){
if(mining||!panel.hidden)return
oldAuto=afk;manual();hold=false;keys={};joy=[0,0];leave()
mining=true;$('mine').hidden=false;forge.hidden=true;document.body.classList.add('underground')
miningHud();let avail=[0,1,2,3,4,5].find(j=>j<=M.depth&&M.ready[j]<=Date.now());if(avail!=null)choose(avail)
tickMine(performance.now())}
function leaveMine(){
if(!mining)return
mining=false;cancelAnimationFrame(mineFrame);$('mine').hidden=true;document.body.classList.remove('underground');save();clock.getDelta();hud()
if(oldAuto)auto.click()
}
$('mineBtn').onclick=openMine;$('exitMine').onclick=leaveMine;$('forgeBtn').onclick=shopMine;$('backMine').onclick=()=>forge.hidden=true
hammer.onpointerdown=e=>{e.preventDefault();strikeMine()}
hammer.onclick=e=>{if(!e.detail)strikeMine()}
