const T=THREE,R=new T.WebGLRenderer({antialias:true}),S=new T.Scene,C=new T.PerspectiveCamera(35),V=T.Vector3,rand=Math.random,pi=Math.PI,sin=Math.sin,cos=Math.cos
document.body.append(R.domElement)
let yaw=0,pitch=.65,zoom=1,camY=8
function resize(){let a=innerWidth/innerHeight,y=Math.max(8,5.8/a);camY=y;Object.assign(C,{aspect:a,near:.1,far:160});C.updateProjectionMatrix();R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
S.background=new T.Color(0x213945);S.fog=new T.Fog(0x213945,37,54)
S.add(new T.HemisphereLight(0xd6edff,0x898078,1.6))
let sun=new T.DirectionalLight(0xffdfac,2.3);sun.position.set(-6,10,4);S.add(sun)
let box=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(.5),cone=new T.ConeGeometry(.5,1,8),mats={},batches={}
function group(parent=S,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function part(p,c,x,y,z,w,h,d,g=box){let m=mats[c]??=new T.MeshStandardMaterial({color:c,flatShading:true}),o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);if(p)p.add(o);else(batches[c+g.uuid]??=[]).push(o);return o}
function glow(p,c,x,y,z,w,h,d,g){let o=part(p,c,x,y,z,w,h,d,g);o.material=new T.MeshBasicMaterial({color:c});return o}
function ring(p,c,r){let o=glow(p,c,0,.045,0,1,1,1,new T.RingGeometry(r-.055,r,64));o.rotation.x=-pi/2;return o}
part(S,0x314740,0,-.2,0,95,.4,95)
for(let i=0;i<2800;i++){let x=rand()*56-28,z=rand()*56-28,path=Math.abs(x-2*sin(z*.35))<1+rand()*2;let o=part(null,path?[0x70614e,0x605745][i%2]:[0x364e41,0x3d5947,0x283e39][i%3],x,-.06,z,rand()*2+.4,.14+rand()*.05,rand()*2+.4,rock);o.rotation.y=i}
for(let i=0;i<1300;i++){let x=rand()*58-29,z=rand()*58-29,r=Math.hypot(x,z),s=.65+rand()
if(r>18&&i%3==0){part(null,0x392d28,x,1,z,.4,2,.4);for(let j=0;j<3;j++)part(null,[0x102e2e,0x174036,0x235346][j],x,(1.5+j*.86)*s,z,(3-j*.6)*s,2.8*s,(3-j*.6)*s,cone)}
else if(i%9==0)part(null,0x475859,x,-.18,z,s,.7*s,s,rock)
else if(Math.abs(x-2*sin(z*.35))>2)for(let j=-1;j<=1;j++)part(null,i%2?0x668052:0x476c45,x+j*.1,.11,z,.12,.2+rand()*.32,.1,cone).rotation.z=-j*.4}
for(let arr of Object.values(batches)){let o=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length);arr.forEach((a,i)=>{a.updateMatrix();o.setMatrixAt(i,a.matrix)});S.add(o)}
for(let x of [-4,4])for(let z of [-4,5]){part(S,0x513b2b,x,.7,z,.18,1.4,.18);part(S,0x252934,x,1.3,z,.4,.35,.4);glow(S,0xffb434,x,1.74,z,.43,.84,.43,cone);let l=new T.PointLight(0xff771f,11,6);l.position.set(x,1.8,z);S.add(l)}
let hero=group(),body=group(hero),steel=0x869cb1,gold=0xe1a545,ink=0x202338,red=0xb11d28
function shadow(p){let o=glow(p,0x050911,0,.04,0,1,1,.8,new T.CircleGeometry(.65,20));o.rotation.x=-pi/2;o.material.transparent=true;o.material.opacity=.48}
shadow(hero);ring(hero,0xedd192,.85)
part(body,ink,0,.91,0,.7,.92,.48);part(body,steel,0,1.13,0,.9,.72,.62,rock);part(body,red,0,.97,-.37,.84,1.28,.12).rotation.x=.32
let feet=[]
for(let s of [-1,1]){feet.push(part(body,ink,s*.21,.32,0,.31,.61,.39));part(body,gold,s*.46,1.32,0,.49,.4,.6,rock);part(body,steel,s*.5,1,.13,.26,.56,.3)}
part(body,gold,0,.78,0,.78,.12,.54);part(body,steel,0,1.69,0,.58,.63,.58);part(body,ink,0,1.72,.3,.55,.12,.04);part(body,gold,0,1.66,.33,.08,.49,.07);part(body,red,0,2,0,.14,.34,.69,rock)
let sword=group(body,-.57,1,.3);sword.rotation.x=1.12;part(sword,gold,0,.15,0,.66,.12,.13);let blade=glow(sword,0xe8fbff,0,.91,0,.17,1.4,.1)
part(body,0x32425a,.62,1,.36,.83,1,.18,rock);part(body,gold,.62,1,.46,.14,.75,.07)
function wolf(c){let p=group();shadow(p);part(p,c,0,.65,0,.82,.89,1.67,rock);part(p,c,0,.91,.61,.78,.76,.81,rock);part(p,ink,0,.8,.99,.41,.31,.38);part(p,c,0,.7,-.91,.28,.29,.85).rotation.x=.5;p.legs=[]
for(let s of [-1,1]){part(p,c,s*.24,1.29,.51,.24,.43,.23,cone);glow(p,0xff8822,s*.19,.98,.93,.1,.08,.07);for(let z of [-.45,.45])p.legs.push(part(p,c,s*.24,.31,z,.19,.61,.2))}return p}
let pet=wolf(0xf5bd63);pet.scale.setScalar(.65);pet.position.set(1.2,0,1)
let P=hero.position,en=[],loot=[],fx=[],data={lv:1,k:0,g:0,h:100,atk:4,up:0,items:[],boss:false}
try{Object.assign(data,JSON.parse(localStorage.kul1||'{}'))}catch{}
let D=data,max=()=>90+D.lv*10,power=()=>9+D.lv*2+D.atk+D.up*3,gm=false,save=()=>{if(gm)return;try{localStorage.kul1=JSON.stringify(D)}catch{}}
const MAXLV=60,need=()=>5+D.lv*2
D.xp??=0;D.lv=Math.min(D.lv,MAXLV)
function spawn(b=false,r=10){let w=wolf(b?0x842b34:0x454453),a=rand()*6.28;w.position.set(P.x+r*sin(a),0,P.z+r*cos(a));if(w.position.length()>17)w.position.setLength(15);w.hp=w.max=41*(b?5:1);w.b=b;w.cd=1;w.bar=glow(w,red,0,1.7,0,1,.085,.08);if(b)w.scale.setScalar(1.55);en.push(w)}
for(let i=0;i<7;i++)spawn(i==0&&D.boss,4+i)
let afk=false,keys={},joy=[0,0],dest=null,target=null,t=0,cd=[0,0,0],dash=0,spin=0,hit=0,regen=0,started=false,hold=false,buttons=[...document.querySelectorAll('footer button')],timer
function toast(s){msg.textContent=s;clearTimeout(timer);timer=setTimeout(()=>msg.textContent='',1800)}
function float(p,s,c='#fff'){let v=p.clone();v.y+=1.6;v.project(C);let e=document.createElement('div');e.className='fly';e.style.cssText='left:'+((v.x+1)*50)+'%;top:'+((1-v.y)*50)+'%;color:'+c;e.textContent=s;document.body.append(e);setTimeout(()=>e.remove(),850)}
function manual(){started=true;afk=false;auto.classList.remove('on');dest=target=null}
auto.onclick=()=>{started=true;afk=!afk;auto.classList.toggle('on',afk);dest=target=null;toast(afk?'Otomatik av başladı':'Manuel kontrol')}
function inventory(){panel.hidden=false;panel.innerHTML='<button style="float:right" onclick="panel.hidden=true">Kapat</button><h2>Asker çantası</h2>Can '+Math.ceil(D.h)+' / '+max()+' · Hasar '+power()+' · '+D.g+' altın<hr>Kılıç +'+D.up+' · Taban hasarı '+D.atk+'<p><button id=forge>Güçlendir · '+(D.up+1)*30+' altın</button></p><small>Güçlendirme yeni kılıca aktarılır. Çanta dolunca yeni ganimetler satılır.</small><hr>'+D.items.map((n,i)=>'<div style="color:'+(n>10?'#cc94ff':'#88deff')+'">Kılıç · '+n+' <button onclick="equip('+i+')">Kuşan</button><button onclick="sell('+i+')">Sat +'+n+'</button></div>').join('')+(D.items.length?'':'Tilkin ganimetleri toplayacak.');forge.disabled=D.g<(D.up+1)*30;forge.onclick=()=>{D.g-=(++D.up)*30;save();inventory()}}
function equip(i){[D.atk,D.items[i]]=[D.items[i],D.atk];save();inventory()}
function sell(i){D.g+=D.items.splice(i,1)[0];save();inventory()}
bag.onclick=()=>panel.hidden?inventory():panel.hidden=true
function walk(o,q,l){let v=q.clone().sub(o.position);v.y=0;if(v.length()<.02)return;o.rotation.y=Math.atan2(v.x,v.z);o.position.addScaledVector(v.normalize(),Math.min(l,o.position.distanceTo(q)))}
let dist=w=>P.distanceTo(w.position),nearest=()=>en.slice().sort((a,b)=>dist(a)-dist(b))[0]
function attack(i){if(cd[i]>0||!panel.hidden)return;let w=target||nearest();if(w&&(!i||afk||(!joy[0]&&!joy[1]&&!Object.values(keys).some(Boolean))))walk(hero,w.position,0)
cd[i]=[.46,2.4,4][i];if(i==1)dash=.19;if(i==2)spin=.48;hit=.27
let radius=[2.65,2,3.65][i],o=glow(hero,i==2?0x66eeff:0xffdfa1,0,.82,0,1,1,1,new T.RingGeometry(radius-.22,radius,48,1,i?0:pi*.18,i?2*pi:pi*.64));o.rotation.x=pi/2;o.material.side=T.DoubleSide;o.material.transparent=true;fx.push(o)
for(let e of en.slice())if(dist(e)<radius){let crit=rand()<.2,n=Math.round(power()*(crit?2:1)*[1,1.3,2.4][i]);e.hp-=n;float(e.position,n,crit?'#ffcd47':'white');e.position.addScaledVector(e.position.clone().sub(P).normalize(),.23)
if(e.hp<=0){S.remove(e);en.splice(en.indexOf(e),1);if(target==e)target=null;D.k++;if(e.b){D.boss=false;toast('Alfa düştü · Nadir kılıç!')}if(D.lv<MAXLV&&++D.xp>=need()){D.xp=0;D.lv++;D.h=max();toast(D.lv==MAXLV?'Seviye 60 · En üst seviye':'Seviye '+D.lv+' · Can yenilendi')}if(D.k%10==0&&!D.boss){D.boss=true;spawn(true,6);toast('Kızıl Alfa geldi!')}
let item=e.b||rand()<.32,a=glow(S,item?0x9c65ff:0xffc032,e.position.x,.36,e.position.z,.31,item?.8:.31,.31,rock);a.item=item?(e.b?12:3)+D.lv+Math.floor(rand()*6):0;loot.push(a);save()}}}
buttons.forEach((b,i)=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);manual();hold=i==0;attack(i)};b.onlostpointercapture=()=>hold=false})
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);manual();pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,l=Math.max(30,Math.hypot(x,z));joy=[x/l,z/l];pad.firstChild.style.transform='translate('+joy[0]*30+'px,'+joy[1]*30+'px)'}
pad.onlostpointercapture=()=>{joy=[0,0];pad.firstChild.style.transform=''}
onkeydown=e=>{if(e.repeat)return;let k=e.code;if(k=='KeyI')bag.click();if(k=='KeyF')auto.click();if(k=='Escape')panel.hidden=true;if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','Space'].includes(k)){e.preventDefault();manual();keys[k]=1;if(k=='KeyQ')attack(1);if(k=='KeyE')attack(2)}}
onkeyup=e=>keys[e.code]=0;onblur=()=>{keys={};hold=false}
const ptr=new Map,turn=(dx,dy)=>{yaw-=dx*.008;pitch=Math.max(.4,Math.min(1.15,pitch+dy*.005))}
const cv=R.domElement
cv.oncontextmenu=e=>e.preventDefault()
cv.addEventListener('pointermove',e=>{let q=ptr.get(e.pointerId);if(!q)return;let dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;if(!q.drag&&Math.hypot(e.clientX-q.sx,e.clientY-q.sy)>8){q.drag=true;dest=target=null}if(q.drag||q.r)turn(dx/ptr.size,dy/ptr.size)})
for(let n of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>ptr.delete(e.pointerId))
addEventListener('wheel',e=>{if(!panel.hidden)return;e.preventDefault();if(Math.abs(e.deltaX)>Math.abs(e.deltaY))turn(e.deltaX*.6,0);else zoom=Math.max(.6,Math.min(1.5,zoom+Math.sign(e.deltaY)*.05))},{passive:false})
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,r:e.button==2,sx:e.clientX,sy:e.clientY});if(e.button==2)return;if(e.pointerType=='touch'&&ptr.size>1){dest=target=null;return}manual();let ray=new T.Raycaster;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},C);dest=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V);target=en.find(w=>w.position.distanceTo(dest)<1.5)}
let clock=new T.Clock(),last=-1
function frame(){requestAnimationFrame(frame);let dt=Math.min(.08,clock.getDelta());if(!panel.hidden)return;t+=dt;let d=started?dt:0
if(started&&msg.textContent.startsWith('KÜL'))toast('10 avda Kızıl Alfa ortaya çıkar')
cd=cd.map(x=>Math.max(0,x-d));spin-=d;dash-=d;hit-=d;regen-=d
let v=new V(joy[0]+(keys.KeyD||0)-(keys.KeyA||0),0,joy[1]+(keys.KeyS||0)-(keys.KeyW||0)).applyAxisAngle(new V(0,1,0),yaw),w=afk?nearest():target,q=w?w.position:dest,old=P.clone()
if(dash>0){P.x+=sin(hero.rotation.y)*d*19;P.z+=cos(hero.rotation.y)*d*19}
else if(v.length())walk(hero,P.clone().add(v),d*5)
else if(q&&P.distanceTo(q)>(w?1.6:.15))walk(hero,q,d*5)
if(P.length()>16)P.setLength(16)
if(w&&dist(w)<2.45)attack(afk&&!cd[2]?2:0)
if(hold||keys.Space)attack(0)
body.position.y=dash>0?sin(dash/.19*pi)*.8:Math.abs(sin(t*11))*(old.distanceTo(P)>.01?.12:.018)
body.rotation.y=spin>0?spin*19:hit>0?hit*6-.8:0;sword.rotation.x=hit>0?1.7:.85;blade.material.color.set(D.up>2?0xff6534:D.up?0x65eaff:0xf0ffff)
feet.forEach((o,i)=>o.rotation.x=old.distanceTo(P)>.01?sin(t*14+i*pi)*.7:0)
for(let a of fx.slice()){a.material.opacity-=dt*4;a.scale.multiplyScalar(1+dt);if(a.material.opacity<=0){hero.remove(a);a.material.dispose();a.geometry.dispose();fx.splice(fx.indexOf(a),1)}}
if(en.length<7)spawn()
for(let e of en){let l=dist(e);e.bar.rotation.y=yaw-e.rotation.y;e.bar.scale.x=e.hp/e.max;e.cd-=d
if(l<6||e.b||l>16){if(l>1.25)walk(e,P,d*(e.b?2:1.65));else if(e.cd<=0&&dash<=0){let n=e.b?13:4;if(gm&&god)n=0;D.h-=n;regen=2;e.cd=1.5;float(P,'−'+n,'#ff7052')}}
for(let b of en)if(b!=e&&b.position.distanceTo(e.position)<1)e.position.addScaledVector(e.position.clone().sub(b.position).normalize(),d*1.6)
e.legs.forEach((o,i)=>o.rotation.x=started&&l<6&&l>1.25?sin(t*12+i*3)*.6:0)}
if(D.h<=0){D.h=max();P.set(0,0,0);for(let e of en)e.position.set(7*sin(e.id),0,7*cos(e.id));toast('Kampa döndün · Can yenilendi')}
if(regen<=0)D.h=Math.min(max(),D.h+d*5)
for(let a of loot){a.rotation.y=t*4;a.position.y=.42+.13*sin(t*4)}
let a=loot[0];walk(pet,a?a.position:P.clone().add(new V(1,0,1)),d*8);pet.legs.forEach((o,i)=>o.rotation.x=sin(t*14+i*3)*.32)
if(a&&a.position.distanceTo(pet.position)<.85){let n=6+D.lv;D.g+=n;if(a.item){if(D.items.length<16)D.items.push(a.item);else D.g+=a.item}float(pet.position,'+'+n+(a.item?' ⚔':''),'#ffcf54');S.remove(a);a.material.dispose();loot.shift();save()}
{let r=camY*3.1*zoom;C.position.set(P.x+sin(yaw)*cos(pitch)*r,P.y+sin(pitch)*r,P.z+cos(yaw)*cos(pitch)*r);C.lookAt(P)}
if(last!=Math.floor(t*10)){last=Math.floor(t*10);hud.innerHTML='<b>KÜL NÖBETİ　·　Sv. '+D.lv+'</b><em><i style="width:'+D.h/max()*100+'%"></i></em>♥ '+Math.ceil(D.h)+'　 ◆ '+D.g+' altın　 ⚔ '+power()+'<small>'+(gm?'GM MODU · ':'')+(D.lv<MAXLV?'Sv. için '+(need()-D.xp)+' av　·　':'')+(D.boss?'Kızıl Alfa avı':'Alfa için '+(10-D.k%10)+' av')+'　·　Çanta '+D.items.length+'/16</small>';buttons.forEach((b,i)=>b.innerHTML=['Vur','Atıl','Kasırga'][i]+'<small>'+(cd[i]?cd[i].toFixed(1):['␣','Q','E'][i])+'</small>')}
R.render(S,C)}
// GM (test) modu: açıkken kayıt yapılmaz, kapatınca normal kayda dönülür
let god=false,gmBtn=document.createElement('button')
gmBtn.textContent='GM';document.querySelector('nav').append(' ',gmBtn)
function gmPanel(){panel.hidden=false;const b=(a,t)=>'<button data-gm="'+a+'">'+t+'</button>'
panel.innerHTML='<button style="float:right" data-gm="x">Kapat</button><h2>GM modu</h2><small>Burada yaptıkların normal kaydını değiştirmez.</small><hr>'
+'Seviye: '+D.lv+'<br>'+b('lv1','1')+b('lv10','10')+b('lv20','20')+b('lv40','40')+b('lv60','60')
+'<br><input id=gmlv type=number min=1 max=60 value='+D.lv+' style="width:70px;min-height:40px;user-select:text;touch-action:auto">'+b('go','Seviyeye git')
+'<hr>Kılıç +'+D.up+' · '+D.atk+' · '+D.g+' altın<br>'+b('up-','Kılıç −1')+b('up+','Kılıç +1')+b('atk','Taban hasar +10')+b('gold','+1000 altın')
+'<hr>'+b('boss','Kızıl Alfa çağır')+b('god',god?'Ölümsüzlük: açık':'Ölümsüzlük: kapalı')
+'<hr>'+b('reset','Sıfırla')+b('off','GM modunu kapat')}
function setLv(n){D.lv=Math.max(1,Math.min(MAXLV,Math.round(n)||1));D.xp=0;D.h=max()}
panel.addEventListener('click',e=>{let a=e.target.dataset&&e.target.dataset.gm;if(!a)return
if(a=='x'){panel.hidden=true;return}
if(a=='off'){location.reload();return}
if(a.startsWith('lv'))setLv(+a.slice(2))
if(a=='go')setLv(+document.getElementById('gmlv').value)
if(a=='up+')D.up=Math.min(10,D.up+1)
if(a=='up-')D.up=Math.max(0,D.up-1)
if(a=='atk')D.atk+=10
if(a=='gold')D.g+=1000
if(a=='god')god=!god
if(a=='boss'&&!en.some(w=>w.b)){D.boss=true;spawn(true,6);toast('Kızıl Alfa geldi!')}
if(a=='reset'){Object.assign(D,{lv:1,xp:0,k:0,g:0,atk:4,up:0,items:[],boss:false});D.h=max()
for(let w of en.filter(w=>w.b)){S.remove(w);en.splice(en.indexOf(w),1)}}
last=-1;gmPanel()})
gmBtn.onclick=()=>{if(!gm){save();gm=true;gmBtn.classList.add('on')}manual();gmPanel()}
frame()
