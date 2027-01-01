// Zindan kapıları: haritada durur, yanına yürüyünce açılır. İlk giriş kapıdan, sonrası Zindan menüsünden de olur.
const GATES={lv:{c:0xb06bff,n:()=>DG.name,s:()=>D.lv<DG.lv?'Sv. '+DG.lv+' gerekli':'Zindan · Sv. '+dgTier()},
next:{c:0x6dffb0,n:()=>area[nextZ()],s:()=>gateShut('next')?'Önce '+bosses[nextZ()-1]+' yenilmeli':lvGap(nextZ())?'Ölümcül · Sv. '+nextZ()*10+' gerekli':(inWorld()?'Geçit · ':'Sonraki bölge · ')+levelText(nextZ())},back:{c:0xffc46b,n:()=>'Yolun başı',s:()=>D.boss?'Boss yenilince açılır':'Bölgenin girişine dön'},exit:{c:0x8fd8ff,n:()=>'Çıkış',s:()=>''}}
const gateShut=k=>k=='lv'?D.lv<DG.lv:k=='next'?D.open<nextZ():k=='back'&&D.boss
let gates={},gateKey='',atGate='',gateLeft='',swirlTex=null
const worldLabels=[] // boyu ve saydamlığı etiket.js ayarlar
function sign(){let c=document.createElement('canvas');c.width=512;c.height=128;let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace
let sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:false}));sp.scale.set(2.9,.73,1)
sp.write=(a,b,col)=>{if(sp.text===a+b)return;sp.text=a+b;let g=c.getContext('2d');g.clearRect(0,0,512,128);g.textAlign='center';g.lineWidth=8;g.strokeStyle='#000';g.font='bold 50px Georgia';g.fillStyle=col;g.strokeText(a,256,54);g.fillText(a,256,54);g.font='32px system-ui';g.fillStyle='#fff';g.strokeText(b,256,104);g.fillText(b,256,104);tx.needsUpdate=true};worldLabels.push(sp);return sp}
function swirl(){let c=document.createElement('canvas');c.width=c.height=256;let g=c.getContext('2d'),f=g.createRadialGradient(128,128,4,128,128,126);f.addColorStop(0,'#ffffff');f.addColorStop(.25,'#ffffffcc');f.addColorStop(.7,'#ffffff66');f.addColorStop(1,'#ffffff22');g.fillStyle=f;g.beginPath();g.arc(128,128,127,0,7);g.fill()
g.globalCompositeOperation='destination-out';g.lineCap='round'
for(let k=0;k<5;k++){g.beginPath();for(let i=0;i<60;i++){let a=k*1.2566+i*.09,r=14+i*1.95;g.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}g.lineWidth=11;g.strokeStyle='#000a';g.stroke()}
let x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;return x}
function buildGate(k){let o=group(),c=GATES[k].c,stone=0x596170,dark=0x3b414e;swirlTex??=swirl()
part(o,dark,0,.07,.1,3.1,.14,1.5);part(o,stone,0,.19,0,2.6,.12,1.05)
for(let s of [-1,1]){part(o,dark,s*1.13,.42,0,.72,.45,.78);part(o,stone,s*1.13,1.3,0,.5,1.4,.56);part(o,dark,s*1.13,2.06,0,.66,.2,.7);part(o,stone,s*.86,2.48,0,.62,.52,.56).rotation.z=s*.62
glow(o,c,s*1.13,1.35,.3,.11,.62,.05,rock);glow(o,c,s*1.13,2.36,.02,.22,.34,.22,rock)}
part(o,stone,0,2.79,0,.98,.44,.6);part(o,dark,0,3.03,0,.6,.16,.66);glow(o,c,0,2.8,.32,.27,.33,.12,rock)
o.back=glow(o,c,0,1.36,-.04,1,1,1,new T.CircleGeometry(1,36));o.back.scale.set(.93,1.2,1);o.back.material.transparent=true;o.back.material.opacity=.34;o.back.material.side=T.DoubleSide
o.spin=glow(o,c,0,1.36,.03,1,1,1,new T.CircleGeometry(1,36));o.spin.material=new T.MeshBasicMaterial({map:swirlTex,color:c,transparent:true,side:T.DoubleSide,depthWrite:false});o.spinBox=group(o,0,1.36,.03);o.spinBox.scale.set(.93,1.2,1);o.spinBox.add(o.spin);o.spin.position.set(0,0,0)
o.mark=ring(o,c,1.25);o.mark.position.z=1.35;o.mark.scale.set(.8,.8,1)
o.sign=sign();o.sign.position.y=3.65;o.add(o.sign);return o}
// yol kenarındaki yerler; sonraki bölgenin kapısı bossun arkasında
function gateSpot(k){return k=='next'?trail.at(-1).clone().add(new V(0,0,-6.3)):k=='back'?trail.at(-1).clone().add(new V(5.6,0,1.6)):beside(0,5.6)}
function placeGates(){let key=D.z+'|'+(dg?dg.kind:'');if(key===gateKey)return;gateKey=key;gateLeft=''
for(let k in GATES){let o=gates[k]??=buildGate(k);o.visible=dg?k=='exit':k=='lv'||k=='back'||k=='next'&&(D.z<ZONES-1||inAsh());if(!o.visible)continue
let q=k=='exit'?new V(-2.7,0,2.6):gateSpot(k),face=k=='exit'||project(q);o.position.copy(q);o.rotation.y=k=='exit'?.75:Math.atan2(face.x-q.x,face.z-q.z)}}
const gateFront=k=>gates[k].position.clone().add(new V(sin(gates[k].rotation.y),0,cos(gates[k].rotation.y)).multiplyScalar(1.35))
const gateFound=k=>D.found[k]||D.dg.done>0
function openGate(k){if(k=='next'){dest=target=null;if(gateShut(k))toast('Kapı kilitli · Önce '+bosses[nextZ()-1]+' yenilmeli');else{travel(nextZ());if(lvGap())toast('Tehlikeli · Sv. '+D.z*10+' gerekli')}return}
if(k=='back'){if(D.boss)toast('Önce '+bosses[D.z]+' yenilmeli');else roadStart();return}
atGate=k;dest=target=null;menu(5)}
function goGate(k){closeMenu();if(dg)return;manual();gateLeft='';dest=gateFront(k);toast(GATES[k].n()+' kapısına yürüyorsun')}
function clickGate(ray){for(let k in gates){let o=gates[k];if(!o.visible||ray.ray.distanceToPoint(o.position.clone().add(new V(0,1.4,0)))>1.35)continue
if(P.distanceTo(gateFront(k))<2){openGate(k);return true}
if(afk&&k!='exit'){toast('Kapıya yürümek için AFK’yı kapat');return true}
manual();gateLeft='';gateWant=k;dest=gateFront(k);return true}return false}
let gateWant=''
function gateTick(d){placeGates();for(let k in gates){let o=gates[k];if(!o.visible)continue
let shut=gateShut(k);if(!o.show){o.spin.rotation.z-=d*(shut?.15:1.5);o.spin.material.opacity=shut?.25:.95;o.back.material.opacity=shut?.14:.3+.08*sin(t*2.4)}
if(Math.floor(t*2)!=o.tick){o.tick=Math.floor(t*2);o.sign.write(GATES[k].n(),GATES[k].s(),'#'+GATES[k].c.toString(16).padStart(6,'0'))}
let near=P.distanceTo(gateFront(k))<1.15
if(!near){if(gateLeft===k)gateLeft='';continue}
if(gateLeft===k||afk||!panel.hidden||arriving>t)continue
if(k=='exit'&&gateWant!='exit')continue
gateLeft=k;gateWant='';openGate(k)}}
function gateDots(dot){for(let k in gates)if(gates[k].visible)dot(gates[k].position,1.25,'#'+GATES[k].c.toString(16).padStart(6,'0'))}
// giriş düğmesi: kapı keşfedilmediyse önce oraya yürünür
function enterBtn(k,label,call,ok){if(!ok||gateFound(k)||atGate===k)return btn(label,call,ok);return btn('🚪 Kapıya yürü',"goGate('"+k+"')")+'<br><small>İlk girişte kapıyı haritada bulman gerekir. Sonra buradan da girebilirsin.</small>'}
