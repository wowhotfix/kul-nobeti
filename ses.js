// Vuruş sesleri: ElevenLabs ile üretildi, hepsi ses.bin içinde art arda duran küçük mp3'ler. Ayarlar'dan kapanır, AFK sırasında kısılır.
// Sayılar ses.bin içindeki dosya boylarıdır; bir adın birden çok sesi varsa sırayla değil, aynısı üst üste gelmeden rastgele çalar.
const PACKED={swing:[5642,5642,5642,5642],heavy:[9090,9090,9090],hit:[5955,5955,5955,5955],crit:[10344,10344,10344],pet:[2821,2821],kill:[7836,7836,7836],hurt:[4388,4388],dash:[5642,5642],quake:[21315,21315],slam:[12852,12852],wave:[12852,12852],roar:[17240,17554],blood:[15046,15046],storm:[30720],bolt:[6896,6896],boss:[36675,33854],metal:[6269,6269,6269],bone:[5642,5642,5642],flesh:[5955,5955,5955],thump:[7940,7940,7940],et1:[6269,6269],et2:[8777,8777,8777],et3:[11702,11702,11702]}
const SOUNDS={},BORROW={leap:['dash',.72,.7],ground:['quake',1.3,.6]}
let sound=null,master=null,soundFile=null,ready=false
const heardAt={},lastTake={}
function wakeSound(){if(!sound){let A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return
sound=new A;buildSound(sound)}
if(!ready){ready=true;loadSounds(sound).catch(e=>{ready=false;console.warn('ses',e)})}
if(sound.state=='suspended')sound.resume().catch(()=>{})}
// Üst üste binen vuruşlar patlamasın diye en sonda bir sınırlayıcı durur
function buildSound(x){let press=x.createDynamicsCompressor();press.threshold.value=-9;press.ratio.value=8;press.attack.value=.002;press.release.value=.12;master=x.createGain();master.connect(press);press.connect(x.destination)}
function fetchSounds(){return soundFile||=fetch('ses.bin?v=156').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).catch(e=>{soundFile=null;throw e})}
async function loadSounds(x){let all=await fetchSounds(),at=0,jobs=[];for(let n in PACKED){SOUNDS[n]=[];PACKED[n].forEach((size,i)=>{let part=all.slice(at,at+=size);jobs.push(new Promise((ok,no)=>x.decodeAudioData(part,ok,no)).then(b=>SOUNDS[n][i]=b))})}
await Promise.all(jobs)}
addEventListener('load',()=>{if(feels('snd'))setTimeout(()=>fetchSounds().catch(()=>{}),1500)})
for(let n of ['pointerdown','keydown','touchend'])addEventListener(n,()=>{if(feels('snd'))wakeSound()},{capture:true,passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound?.suspend().catch(()=>{});else if(sound&&feels('snd'))sound.resume().catch(()=>{})})
// Darbe sesi gecikmesin: dosyanın başındaki hazırlık kısmı atlanır, ses tam vurduğu yerden başlar
const PUNCH=new Set(['hit','crit','pet','hurt','quake','slam','blood','metal','bone','flesh','thump','et1','et2','et3'])
function leadOf(b,punch){let d=b.getChannelData(0),w=b.sampleRate/500|0,env=[];for(let i=0;i+w<d.length&&i<b.sampleRate*.4;i+=w){let e=0;for(let j=0;j<w;j++)e+=d[i+j]**2;env.push(Math.sqrt(e/w))}
let top=Math.max(...env)*(punch?.45:.06);return Math.max(0,env.findIndex(e=>e>=top)*w/b.sampleRate-.003)}
// at: kaç sn sonra, rise: çalarken hızın varacağı kat, fade: açılma süresi
function voice(n,loud=1,speed=1,{at=0,rise=0,fade=0}={}){let [from,rate,vol]=BORROW[n]||[n,1,1],takes=(SOUNDS[from]||[]).filter(Boolean);if(!takes.length)return
let i=rand()*takes.length|0;if(takes.length>1&&i==lastTake[n])i=(i+1)%takes.length;lastTake[n]=i
let b=takes[i],s=sound.createBufferSource(),g=sound.createGain();s.buffer=b;s.playbackRate.value=rate*speed*(.95+rand()*.1);g.gain.value=vol*loud*(.9+rand()*.2);s.connect(g).connect(master);let from0=b.lead??=leadOf(b,PUNCH.has(from)),t0=sound.currentTime+at;if(rise)s.playbackRate.exponentialRampToValueAtTime(s.playbackRate.value*rise,t0+Math.max(.2,fade));if(fade){let v=g.gain.value;g.gain.setValueAtTime(.001,t0);g.gain.linearRampToValueAtTime(v,t0+fade)}s.start(t0,from0);return{s,g}}
function play(n,gap=.05,loud=1,speed=1,o){if(!sound||sound.state!='running'||!feels('snd')||document.hidden||!panel.hidden)return
let now=sound.currentTime;if(!o){if(now-(heardAt[n]??-9)<gap)return;heardAt[n]=now}master.gain.setTargetAtTime(afk?.4:1,now,.01);return voice(n,loud,speed,o)}
// Yağmur sesi: yagmur.mp3 dikişsiz döner, yağmurun şiddetiyle yükselip alçalır. İlk yağmurda iner.
let rainBuf=null,rainAsk=false,rainNode=null,rainGain=null,rainWant=0,rainHush=0,rainLevel=0
function rainSound(level){rainLevel=level;if(!sound||sound.state!='running')return
let on=level>0&&feels('snd');if(!rainBuf){if(on&&!rainAsk){rainAsk=true;fetch('yagmur.mp3?v=90').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>sound.decodeAudioData(b,ok,no))).then(b=>rainBuf=b).catch(e=>{console.warn('yağmur sesi',e);setTimeout(()=>rainAsk=false,20000)})}return}
let now=sound.currentTime
if(on&&!rainNode){rainGain=sound.createGain();rainGain.gain.value=0;rainGain.connect(sound.destination);rainNode=sound.createBufferSource();rainNode.buffer=rainBuf;rainNode.loop=true;rainNode.loopStart=.2;rainNode.loopEnd=.2+13;rainNode.connect(rainGain);rainNode.start(0,.2+rand()*12);rainWant=0}
if(!rainNode)return
let want=on?.4*level*(afk?.4:1)*(panel.hidden?1:.5):0;if(want)rainHush=now
if(Math.abs(want-rainWant)>.004||!want&&rainWant){rainWant=want;rainGain.gain.setTargetAtTime(want,now,.35)}
if(!want&&now-rainHush>3){rainNode.stop();rainNode.disconnect();rainGain.disconnect();rainNode=null}}
// Menü açıkken oyun durur; ses ayarı ve kısılma yine hemen işlesin
setInterval(()=>{if(rainNode&&!panel.hidden)rainSound(rainLevel)},250)
