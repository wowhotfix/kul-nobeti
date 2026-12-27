// Yoldaş köpekler: tek model, üç renk. Hareket kodla yapılır; ayak hızı gerçekten gidilen yola göre ayarlanır.
let packWolf=null
// görevine göre kürk rengi: altın getiren sarı, saldıran kızıl, can veren beyaz. Siyah yele, patiler ve bej burun boyanmaz
// her kürkün gölge ve ışık tonu; üçüncüsü mavi gök ışığının gölgede rengi bozmasını dengeler
const COATS=[[0xb06a00,0xffd21c,[.2,.075,0]],[0x7a1206,0xff7a2e,[0,0,0]],[0x78848f,0xd3deee,[.18,.105,.04]]]
function coat(c){let m=new T.MeshStandardMaterial({map:packWolf.tex,roughness:.85,metalness:0}),dark={value:new T.Color(c[0])},fur={value:new T.Color(c[1])}
m.onBeforeCompile=s=>{s.uniforms.fur=fur;s.uniforms.dark=dark;s.uniforms.fill={value:new V(...c[2])};s.fragmentShader='uniform vec3 fur,dark,fill;float coatK;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float hi=max(q.r,max(q.g,q.b)),lo=min(q.r,min(q.g,q.b)),k=smoothstep(.74,.92,(hi-lo)/max(hi,.001));diffuseColor.rgb=mix(q*1.6,mix(dark,fur,smoothstep(.0,.11,q.g))*(.95+hi*2.1),k);coatK=k*(.5+hi*1.6);}').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=fill*coatK;')};return m}
const WOLFSIZE=2.55,LEGS=['fl','fr','bl','br']
// adım sırası (0-1) ve duruştaki bacağı ortalayan açı: arka bacaklar modelde kaçık durur
const TROT=[0,.5,.5,0],GALLOP=[.08,0,.55,.47],CENTER=[0,.05,-.22,.2]
async function loadWolf(){let p=await loadPack('kurt.bin'),g=p.geo(p.info.meta[LITE?1:0]),tex=skinTex('kurt'+(LITE?'-k':''));await texReady();packWolf={g,tex,bones:p.info.bones};pets.forEach(wearWolf);if(mood)shade()}
function wearWolf(o,i){let r=makeRig(packWolf.bones),mat=coat(COATS[i])
for(let n of o.children)if(n!==o.bar&&n.geometry?.type!='CircleGeometry'&&n.geometry?.type!='RingGeometry')n.visible=false;else if(n.geometry?.type=='RingGeometry')n.material.color.set(0xf4f8ff)
if(o.bar)o.bar.position.y=1.78;r.skin(packWolf.g,mat);r.root.scale.setScalar(WOLFSIZE);o.add(r.root);o.wolf={r,step:rand(),run:0,pace:0,bite:9,cd:0,last:o.position.clone(),at:t,tilt:0}}
function poseWolf(o,i){let w=o.wolf,b=w.r.b,dt=Math.min(.1,t-w.at);if(dt<=0)return
w.at=t;let k=o.scale.x*WOLFSIZE,v=Math.min(16,Math.hypot(o.position.x-w.last.x,o.position.z-w.last.z)/dt);w.last.copy(o.position)
w.pace+=(v-w.pace)*Math.min(1,dt*9);let go=st01(.25,1.6,w.pace),fast=st01(3.2,5.5,w.pace);w.run+=(fast-w.run)*Math.min(1,dt*6)
let reach=.5+.22*w.run;w.step=(w.step+dt*Math.min(3.4,w.pace/(k*(1.15+1.5*w.run))))%1
if(o.cd>w.cd+.3)w.bite=0;w.cd=o.cd;w.bite+=dt
let q=w.step*pi*2,lie=go,air=t*1.7+i*2
// ısırma: geri yaylanır, ileri atılır, başını silker
let a=w.bite<.5?w.bite/.5:1,back=a<1?sin(Math.min(1,a/.25)*pi)*.6:0,leap=a<1&&a>.15?sin((a-.15)/.85*pi):0
for(let n in LEGS){let l=LEGS[n],f=n<2,ph=q+pi*2*(TROT[n]+(GALLOP[n]-TROT[n])*w.run),s=sin(ph),lift=Math.max(0,Math.cos(ph))
let up=-s*reach*go*(f?1:.95)+CENTER[n]*go,low=lift*go*(f?1.05:.8)+(f?0:-.12*go)
b[l+'1'].rotation.x=up*(1-leap*.6)-leap*(f?.85:-.6)+back*.25;b[l+'2'].rotation.x=low+leap*(f?.35:.1);b[l+'3'].rotation.x=-low*.35+(f?.3:.2)*lift*go}
let bound=sin(q+1),hop=(1-w.run)*Math.abs(sin(q))*.012+w.run*(.5+.5*sin(q-.6))*.05
b.hip.position.y=b.hip.home.y+(hop-.022)*go+leap*.09-back*.02+(1-go)*sin(air)*.003
b.hip.position.z=b.hip.home.z+leap*.17-back*.06
b.hip.rotation.set(bound*.11*w.run*go-leap*.2+back*.1,0,sin(q)*.035*go*(1-w.run))
b.chest.rotation.set(-bound*.17*w.run*go+(1-go)*sin(air)*.012,-sin(q)*.05*go*(1-w.run),0)
b.neck.rotation.set(.1*go+.14*w.run+bound*.08*w.run*go+leap*.28,(1-go)*sin(t*.43+i*3)*.22,0)
b.head.rotation.set(-.05*go+sin(q*2)*.03*go+(1-go)*sin(t*.6+i)*.06-back*.25+leap*.1,(1-go)*sin(t*.43+i*3+.4)*.25+leap*sin(a*30)*.22,0)
let wag=sin(t*(go>.5?6:3.4)+i);b.tail1.rotation.set(.12*go+.16*w.run-bound*.1*w.run*go,wag*.16*(1-.4*w.run),0);b.tail2.rotation.set(.06*go,sin(t*(go>.5?6:3.4)+i-.7)*.2,0);b.tail3.rotation.set(-.08*go,sin(t*(go>.5?6:3.4)+i-1.4)*.24,0)}
const st01=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
{let companions0=companions,rally0=rally
companions=d=>{companions0(d);if(packWolf)pets.forEach((o,i)=>{if(!o.wolf)return;if(o.visible)poseWolf(o,i);o.rotation.x=0})}
rally=()=>{rally0();if(packWolf)for(let o of pets)if(o.bar)o.bar.position.y=1.78}}
if(R.isWebGLRenderer)loadWolf().catch(e=>console.warn('Kurt modeli yüklenemedi',e))
