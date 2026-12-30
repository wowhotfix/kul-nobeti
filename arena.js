// Karanlık dövüş arenası: yalnız GM menüsünden açılan geliştirme sahnesi. Hareketler ve efektler oyunun kendisidir; harita, arayüz, isimler,
// petler ve çevre yalnız çizim anında gizlenir, her kareden sonra eski yerine döner. Kapalıyken hiçbir işi yoktur, kayda yazmaz.
let darkOn=false
const darkCam={yaw:1.7,pitch:.5,far:9.6,ahead:2.1,side:0,fit:true} // fit: kahraman ve silah çerçeveden taşacaksa kamera yumuşakça açılır, sonra yavaşça döner
globalThis.darkOn_=()=>darkOn
let darkFloor=null,darkRim=null,darkAt=null
function darkBuild(){let c=document.createElement('canvas');c.width=c.height=1024;let g=c.getContext('2d'),seed=7,q=()=>(seed=seed*16807%2147483647)/2147483647;g.fillStyle='#232428';g.fillRect(0,0,1024,1024)
for(let y=0;y<8;y++)for(let x=0;x<8;x++){let v=54+q()*16|0;g.fillStyle=`rgb(${v},${v+1},${v+4})`;g.fillRect(x*128+2,y*128+2,124,124);for(let i=0;i<70;i++){let l=q()<.5;g.fillStyle=l?'#ffffff07':'#0000001c';g.beginPath();g.arc(x*128+8+q()*112,y*128+8+q()*112,1+q()*9,0,7);g.fill()}}
let m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(5,5);m.anisotropy=8;m.colorSpace=T.SRGBColorSpace
darkFloor=new T.Mesh(new T.PlaneGeometry(56,56),new T.MeshPhongMaterial({map:m,color:0xffffff,specular:0x2a2d35,shininess:26}));darkFloor.rotation.x=-pi/2;darkFloor.receiveShadow=true;darkRim=new T.DirectionalLight(0xa9c4ff,1.7)}
function darkArena(kind='iskelet'){if(darkOn){darkOn=false;document.body.classList.remove('dark');darkFloor.removeFromParent();darkRim.removeFromParent();darkRim.target.removeFromParent();dummyEnd();return}
if(!gm||dg)return;darkFloor||darkBuild();dummySet(kind);let e=en[0];e.mini=false;if(!e.b)e.scale.setScalar(1.14)
darkAt=P.clone();darkCam.face=hero.rotation.y;darkFloor.position.set(P.x,.02,P.z);S.add(darkFloor,darkRim,darkRim.target);document.body.classList.add('dark');R.domElement.classList.add('sahne');darkOn=true;closeMenu()}
let fitK=1,fitUp=0,fitAt=0;const fitP=new V,fitPts=[[0,.5],[0,-.5]]
{let pose0=cameraPose,render0=R.render.bind(R),menu0=dummyMenu
dummyMenu=b=>menu0(b)+b('Karanlık arena (Esc ile çıkılır)','darkArena()')
cameraPose=()=>{pose0();if(!darkOn)return;let q=darkCam,a=q.yaw,h=q.far*Math.cos(q.pitch),x=darkAt.x+sin(q.face)*q.ahead,z=darkAt.z+Math.cos(q.face)*q.ahead;put=(k,up)=>{C.position.set(x+h*k*sin(q.face+a),q.far*k*sin(q.pitch)+.7+up,z+h*k*Math.cos(q.face+a));C.lookAt(x,.7+up,z);C.updateMatrixWorld()}
let d=Math.min(.1,Math.max(0,t-fitAt)),up=q.fit?body.position.y*.42:0;fitAt=t;fitUp+=(up-fitUp)*(1-Math.exp(-d*(up>fitUp?11:5)));put(1,fitUp)
if(q.fit&&scythe?.visible){let m=.9,see=()=>{fitP.project(C);m=Math.max(m,Math.abs(fitP.y),Math.abs(fitP.x))};hero.updateMatrixWorld(true);fitP.set(0,2.1,0);body.localToWorld(fitP);see();let e=scythe.userData.edge;for(let i=0;i<4;i++){let l=i<2?fitPts[i]:e[i==2?0:e.length-1];scythe.localToWorld(fitP.set(l[0],l[1],0));see()}
let to=m/.9*(m>.9?1.04:1);fitK+=(to-fitK)*(1-Math.exp(-d*(to>fitK?22:2.6)))}else fitK=1
put(fitK,fitUp)
let back=q.face+a+pi;darkRim.position.set(x+sin(back+.5)*9,4,z+Math.cos(back+.5)*9);darkRim.target.position.set(x,.8,z);darkRim.target.updateMatrixWorld()}
R.render=(s,c)=>{if(!darkOn||s!==S)return render0(s,c)
let keep=new Set([hero,sun,sun.target,sky,darkFloor,darkRim,darkRim.target,bladeLight,...en,...fallen.map(f=>f.box),...(fxKit?[fxKit.dots.o,fxKit.flats.o,fxKit.trailOn,fxKit.blast,...fxMesh]:[])]),undo=[],hide=o=>{if(o?.visible){o.visible=false;undo.push(()=>o.visible=true)}},set=(o,k,v)=>{let w=o[k];o[k]=v;undo.push(()=>o[k]=w)},ink=(o,v)=>{let w=o.getHex();o.set(v);undo.push(()=>o.set(w))}
for(let o of S.children)if(!keep.has(o))hide(o)
for(let o of hero.children)if(/Ring|Circle/.test(o.geometry?.type))hide(o)
for(let e of en){hide(e.bar);for(let o of e.children)if(/Ring/.test(o.geometry?.type)||o.isSprite)hide(o)}
ink(sun.color,0xfff1df);set(sun,'intensity',2.1);ink(sky.color,0x8f9bb5);ink(sky.groundColor,0x1c1a1c);set(sky,'intensity',.8);ink(S.background,0x050506);ink(S.fog.color,0x050506);set(S.fog,'near',14);set(S.fog,'far',27)
if(shots3){let u=shots3.mix.uniforms;for(let [v,x] of [[u.fogC.value,.004],[shots3.glowC.value,0]]){let w=v.clone();v.set(x,x,x*1.2);undo.push(()=>v.copy(w))}}
try{render0(s,c)}finally{for(let f of undo.reverse())f()}}}
addEventListener('keydown',e=>{if(darkOn&&e.key=='Escape'){e.stopImmediatePropagation();darkArena()}},true)
