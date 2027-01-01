// Yoldaş köpekler: altın, saldırı ve şifa köpeği ayrı Tripo modelleridir (kopek/yap.mjs); biri inmezse eski tek model üç renkle onun yerini tutar. Hareket kodla yapılır; ayak hızı gerçekten gidilen yola göre ayarlanır.
let packWolf=null
// görevine göre kürk rengi: altın getiren sarı, saldıran kızıl, can veren beyaz. Siyah yele, patiler ve bej burun boyanmaz
// her kürkün gölge ve ışık tonu; üçüncüsü mavi gök ışığının gölgede rengi bozmasını dengeler
const COATS=[[0xb06a00,0xffd21c,[.2,.075,0]],[0x7a1206,0xff7a2e,[0,0,0]],[0x78848f,0xd3deee,[.18,.105,.04]]]
function coat(c){let m=new T.MeshStandardMaterial({map:packWolf.tex,roughness:.85,metalness:0}),dark={value:new T.Color(c[0])},fur={value:new T.Color(c[1])}
m.onBeforeCompile=s=>{s.uniforms.fur=fur;s.uniforms.dark=dark;s.uniforms.fill={value:new V(...c[2])};s.fragmentShader='uniform vec3 fur,dark,fill;float coatK;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float hi=max(q.r,max(q.g,q.b)),lo=min(q.r,min(q.g,q.b)),k=smoothstep(.74,.92,(hi-lo)/max(hi,.001));diffuseColor.rgb=mix(q*1.6,mix(dark,fur,smoothstep(.0,.11,q.g))*(.95+hi*2.1),k);coatK=k*(.5+hi*1.6);}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=fill*coatK;')};return m}
const DOGKIT={on:true,list:[{f:'kopek-altin'},{f:'kopek-saldiri',ink:1.75,metal:.45},{f:'kopek-sifa',ink:.86}]},dogs=[]
async function loadDog(c,i){let p=await loadPack(c.f+'.bin'),data=x=>{x=skinTex(c.f+x);x.colorSpace=T.NoColorSpace;return x}
let m=new T.MeshStandardMaterial({map:skinTex(c.f+(LITE?'-k':'')),roughness:.8,metalness:0,color:new T.Color(1,1,1).multiplyScalar(c.ink||1.35)})
if(!LITE){m.normalMap=data('-norm');m.roughnessMap=m.metalnessMap=data('-orm');m.roughness=1;m.metalness=c.metal||.3}
m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.12;')};m.customProgramCacheKey=()=>'kopek'
dogs[i]={g:p.geo(p.info.meta[LITE?1:0]),bones:p.info.bones,top:p.info.top,m}}
const WOLFSIZE=2.55,LEGS=['fl','fr','bl','br']
// adım sırası (0-1, patinin yere değdiği an), yerde kalma payı ve patinin omuz-kalça hizasına göre yeri
const TROT=[.5,1,0,.5],GALLOP=[.5,.62,0,.12],PAWDUTY=[.5,.23],PAWREACH=.34,PAWMID=[-.01,.03]
async function loadWolf(){let p=await loadPack('kurt.bin'),g=p.geo(p.info.meta[LITE?1:0]),tex=skinTex('kurt'+(LITE?'-k':''));if(DOGKIT.on)await Promise.all(DOGKIT.list.map((c,i)=>loadDog(c,i).catch(e=>console.warn('Köpek modeli yüklenemedi',e))));await texReady();packWolf={g,tex,bones:p.info.bones};pets.forEach((o,i)=>wearWolf(o,i));if(foeKit)en.forEach(dressFoe);if(mood)shade()}
// vahşi kurtlar: aynı model, çeşidin kendi rengi (yaratik.js). Boya çeşit başına bir kez yapılır
const wildCoat={}
globalThis.wearBeast=e=>{if(!packWolf)return false;let c=e.mini?e.tur.mcoat:e.tur.coat;wearWolf(e,0,wildCoat[foeName(e)]??=coat(c));return true}
function wearWolf(o,i,mat){let k=mat?null:dogs[i],r=makeRig((k||packWolf).bones);mat??=k?k.m:coat(COATS[i])
for(let n of o.children)if(n!==o.bar&&n.geometry?.type!='CircleGeometry'&&n.geometry?.type!='RingGeometry')n.visible=false;else if(n.geometry?.type=='RingGeometry')n.material.color.set(0xf4f8ff)
o.barY=k?k.top*WOLFSIZE+.14:1.78;if(o.bar)o.bar.position.y=o.barY;let skin=r.skin(k?k.g:packWolf.g,mat);if(k)skin.castShadow=skin.receiveShadow=true;r.root.scale.setScalar(WOLFSIZE);o.add(r.root);o.wolf={r,step:rand(),face:o.rotation.y,run:0,pace:0,bite:9,cd:0,last:o.position.clone(),at:t,tilt:0}}
// bacak: patinin yeri hesaplanır, omuz ve diz ona göre bükülür. u: adımın neresinde (0 = pati yere değer, duty = kalkar)
function legStep(b,l,front,u,duty,long,run,go,leap,back){let A=b[l+'1'],B=b[l+'2'],E=b[l+'3'],up=b.hip.rotation.x,y=b.hip.position.y,z=b.hip.position.z,H=A.home
if(front){let c=b.chest.home;y+=c.y*cos(up)-c.z*sin(up);z+=c.y*sin(up)+c.z*cos(up);up+=b.chest.rotation.x}
y+=H.y*cos(up)-H.z*sin(up);z+=H.y*sin(up)+H.z*cos(up)
let mid=b.hip.home.z+(front?b.chest.home.z:0)+H.z+PAWMID[front?0:1],s,h=0,fly=0
if(u<duty)s=.5-u/duty;else{let x=(u-duty)/(1-duty),m=-.55*(1-duty)/duty;fly=sin(x*pi);h=fly*(.055+.05*run);s=-.5+x*x*(3-2*x)+m*(x*(1-x)*(1-x)-x*x*(1-x))}
let F=b[l+'4'],m=0,ty=.05+h-y,tz=mid+s*long-z
// yeni köpeklerin arka bacağı gerçekteki gibi üç parça: diz öne, topuk arkaya kırılır. Önce topuğun yeri bulunur
if(F){let f=F.home,w=Math.atan2(f.z,f.y),n=Math.hypot(f.y,f.z);m=fly*.55-s*(.35+.35*run);tz-=.05;ty-=.005+n*cos(w+m);tz-=n*sin(w+m)}
let a=B.home,c=E.home,la=Math.hypot(a.y,a.z),lc=Math.hypot(c.y,c.z),d=Math.min((la+lc)*.995,Math.max(.12,Math.hypot(ty,tz))),to=Math.atan2(tz,ty)
let p=to-Math.acos(Math.min(1,(la*la+d*d-lc*lc)/(2*la*d))),r=to+Math.acos(Math.min(1,(lc*lc+d*d-la*la)/(2*lc*d))),near=x=>Math.atan2(sin(x),cos(x)),r1=near(p-Math.atan2(a.z,a.y)),r2=near(r-Math.atan2(c.z,c.y))
A.rotation.x=near(r1-up)*go*(1-leap*.6)-leap*(front?.85:-.6)+back*.25;B.rotation.x=near(r2-r1)*go+leap*(front?.35:.1);E.rotation.x=(F?near(m-r2):-r2*.8+fly*.6)*go;if(F)F.rotation.x=(fly*.5-m*.8)*go}
function poseWolf(o,i){let w=o.wolf,b=w.r.b,dt=Math.min(.1,t-w.at);if(dt<=0)return
w.at=t;let k=o.scale.x*WOLFSIZE,v=Math.min(16,Math.hypot(o.position.x-w.last.x,o.position.z-w.last.z)/dt);w.last.copy(o.position)
w.pace+=(v-w.pace)*(1-Math.exp(-dt*9));let go=st01(.25,1.6,w.pace),fast=st01(3.2,5.5,w.pace);w.run+=(fast-w.run)*(1-Math.exp(-dt*6))
// yerdeki pati gövdenin hızıyla geriye gider: adım boyu gerçek hızdan çıkar, pati kaymaz
let duty=PAWDUTY[0]+(PAWDUTY[1]-PAWDUTY[0])*w.run,beat=2.5*Math.min(1,w.pace/3.4)**.6,long=Math.min(PAWREACH,w.pace/k*duty/Math.max(.2,beat));w.step=(w.step+dt*beat)%1
if(o.cd>w.cd+.3)w.bite=0;w.cd=o.cd;w.bite+=dt
let y1=o.rotation.y,spun=Math.atan2(sin(y1-w.face),cos(y1-w.face))/dt||0;w.face=y1;w.tilt+=(Math.max(-.16,Math.min(.16,-spun*.045))*go-w.tilt)*(1-Math.exp(-dt*7))
let q=w.step*pi*2,air=t*1.7+i*2
// ısırma: geri yaylanır, ileri atılır, başını silker
let a=w.bite<.5?w.bite/.5:1,back=a<1?sin(Math.min(1,a/.25)*pi)*.6:0,leap=a<1&&a>.15?sin((a-.15)/.85*pi):0
// stretch: dörtnalda arka ayaklar itince +1 uzar, dördü altında toplanınca -1 kamburlaşır
let R1=w.run*go,T1=(1-w.run)*go,stretch=cos(q-.4*2*pi),hop=T1*cos(q*2-.6)*.006+R1*(.5+.5*cos(q*2-.8*2*pi))*.022
b.hip.position.y=b.hip.home.y+hop-.035*go+leap*.09-back*.02+(1-go)*sin(air)*.003
b.hip.position.z=b.hip.home.z+leap*.17-back*.06
b.hip.rotation.set(stretch*.09*R1-leap*.2+back*.1,0,sin(q)*.03*T1+w.tilt)
b.chest.rotation.set(-stretch*.14*R1+(1-go)*sin(air)*.012,-sin(q)*.04*T1,0)
// baş, gövdenin yaylanmasını karşılar ve ileri bakar
let pitch=(b.hip.rotation.x+b.chest.rotation.x)*go
b.neck.rotation.set(.1*go+.14*w.run*go-pitch*.55+leap*.28,(1-go)*sin(t*.43+i*3)*.22,0)
b.head.rotation.set(-.05*go-pitch*.3+(1-go)*sin(t*.6+i)*.06-back*.25+leap*.1,(1-go)*sin(t*.43+i*3+.4)*.25+leap*sin(a*30)*.22,0)
for(let n in LEGS)legStep(b,LEGS[n],n<2,(w.step+1-(TROT[n]+(GALLOP[n]-TROT[n])*w.run)+1)%1,duty,long,w.run,go,leap,back)
let bound=stretch
let wag=sin(t*(go>.5?6:3.4)+i);b.tail1.rotation.set(.12*go+.16*w.run-bound*.1*w.run*go,wag*.16*(1-.4*w.run),0);b.tail2.rotation.set(.06*go,sin(t*(go>.5?6:3.4)+i-.7)*.2,0);b.tail3.rotation.set(-.08*go,sin(t*(go>.5?6:3.4)+i-1.4)*.24,0)}
const st01=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
{let companions0=companions,rally0=rally
companions=d=>{companions0(d);if(packWolf)pets.forEach((o,i)=>{if(!o.wolf)return;if(o.visible)poseWolf(o,i);o.rotation.x=0})}
rally=()=>{rally0();if(packWolf)for(let o of pets)if(o.bar)o.bar.position.y=o.barY||1.78}}
if(R.isWebGLRenderer)loadWolf().catch(e=>console.warn('Kurt modeli yüklenemedi',e))
