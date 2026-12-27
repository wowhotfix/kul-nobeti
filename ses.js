// Vuruş sesleri: dosya indirilmez, tarayıcı o anda üretir. Ayarlar'dan kapanır, AFK sırasında kısılır.
let sound=null,noiseBuf=null,master=null
const heardAt={}
function wakeSound(){if(!sound){let A=globalThis.AudioContext||globalThis.webkitAudioContext;if(!A)return
sound=new A;buildSound(sound)}
if(sound.state=='suspended')sound.resume().catch(()=>{})}
function buildSound(x){noiseBuf=x.createBuffer(1,x.sampleRate*2,x.sampleRate);let d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rand()*2-1
let press=x.createDynamicsCompressor();press.threshold.value=-16;press.ratio.value=6;press.attack.value=.002;press.release.value=.16;master=x.createGain();master.gain.value=1.5;master.connect(press);press.connect(x.destination)}
for(let n of ['pointerdown','keydown','touchend'])addEventListener(n,()=>{if(feels('snd'))wakeSound()},{capture:true,passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)sound?.suspend().catch(()=>{});else if(sound&&feels('snd'))sound.resume().catch(()=>{})})
// ton: a'dan b'ye kayan ses; hış: süzgeçten geçen gürültü. at gecikme, len süre, v ses yüksekliği, up yükselme süresi
function tone(a,b,len,v,{at=0,type='sine',up=.004}={}){let x=sound,s=x.currentTime+at,o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(b,s+len)
g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+up);g.gain.exponentialRampToValueAtTime(v*.012,s+len);o.connect(g).connect(master);o.start(s);o.stop(s+len+.02)}
function hiss(a,b,len,v,{at=0,kind='bandpass',q=1,up=.004,mid}={}){let x=sound,s=x.currentTime+at,o=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();o.buffer=noiseBuf;o.loop=true;f.type=kind;f.Q.value=q
f.frequency.setValueAtTime(a,s);if(mid)f.frequency.exponentialRampToValueAtTime(mid,s+len*.4);f.frequency.exponentialRampToValueAtTime(b,s+len)
g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+up);g.gain.exponentialRampToValueAtTime(v*.012,s+len);o.connect(f).connect(g).connect(master);o.start(s,rand());o.stop(s+len+.02)}
const SOUNDS={
swing:k=>hiss(700*k,600,.17,.34,{mid:2300*k,q:1.6,up:.05}),
heavy:k=>{hiss(420*k,300,.28,.5,{mid:1700*k,q:1.3,up:.07})},
hit:k=>{tone(190*k,62,.13,.75);hiss(3200*k,700,.07,.55,{kind:'lowpass'});tone(1750*k,1500*k,.09,.07,{type:'triangle'})},
crit:k=>{tone(230*k,42,.26,1);hiss(5200,500,.13,.75,{kind:'lowpass'});tone(2100*k,1850*k,.24,.12,{type:'triangle'});tone(3170*k,2900*k,.18,.07,{type:'triangle'})},
pet:k=>hiss(1500*k,500,.05,.16,{kind:'lowpass'}),
kill:k=>{tone(130*k,38,.3,.8);hiss(1800,160,.32,.4,{kind:'lowpass',up:.01})},
hurt:k=>{tone(120*k,55,.16,.6);hiss(900,250,.1,.4,{kind:'lowpass'})},
dash:k=>{hiss(500,400,.3,.6,{mid:3000*k,q:.9,up:.04})},
leap:k=>hiss(300,900*k,.3,.3,{q:1,up:.12}),
quake:()=>{tone(96,26,.85,1.1);hiss(1500,70,.95,1,{kind:'lowpass'});for(let i=0;i<6;i++)hiss(900+rand()*1600,300,.05,.3*(1-i/8),{at:.08+i*.07+rand()*.04,q:2})},
slam:()=>{tone(110,32,.45,.8);hiss(1100,90,.5,.6,{kind:'lowpass'})},
wave:k=>{hiss(500,350,.5,.8,{mid:3600,q:1.1,up:.03});tone(880*k,320,.36,.12,{type:'sawtooth',up:.02});tone(1320*k,480,.3,.09,{type:'triangle'})},
roar:()=>{for(let [f,v] of [[118,.32],[141,.22],[87,.36]])tone(f,f*.62,.85,v,{type:'sawtooth',up:.08});hiss(520,240,.85,.7,{q:.8,up:.09,mid:900});tone(70,34,.6,.7)},
blood:()=>{hiss(4200,260,.2,.9,{kind:'lowpass'});tone(170,36,.36,1);tone(523,784,.34,.13,{at:.2,up:.05});tone(784,1175,.4,.1,{at:.3,up:.06})},
storm:()=>{hiss(7500,240,.24,1,{kind:'lowpass'});tone(120,24,1.5,1);hiss(900,55,1.8,1,{kind:'lowpass',at:.06});hiss(260,180,1.2,.6,{mid:900,q:.8,up:.3})},
bolt:k=>{hiss(8000*k,700,.12,.45,{kind:'highpass'});hiss(2600*k,200,.22,.5,{kind:'lowpass'})},
boss:()=>{tone(150,22,1.7,1.1);hiss(2600,60,1.9,1,{kind:'lowpass'});for(let i=0;i<4;i++)tone([392,523,659,784][i],[392,523,659,784][i]*1.003,.9-.1*i,.12,{at:.25+i*.09,up:.02,type:'triangle'})}}
const LOUD={storm:.68,boss:.6,roar:.8,quake:.85}
function play(n,gap=.05){if(!sound||sound.state!='running'||!feels('snd')||document.hidden||!panel.hidden)return
let now=sound.currentTime;if(now-(heardAt[n]??-9)<gap)return;heardAt[n]=now;master.gain.setTargetAtTime((afk?.5:1.5)*(LOUD[n]||1),now,.01);SOUNDS[n](.92+rand()*.16)}
