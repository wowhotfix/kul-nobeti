// T2 (kurt başlı), T1 (pati armalı) ve T0 (yuvarlak bakır) kalkanlar. Kalkan takılınca iner; gelene kadar eski kalkan kolda kalır.
// size boy çarpanı, out ve up koldan dışa ve yukarı kayma
const WARDS={T0:{file:'kalkan0.bin',size:.8,out:.05,up:.03,mat:()=>steelMat('kalkan0-renk','kalkan0-metal','kalkan0-normal',1.1)},
T1:{file:'kalkan1.bin',size:.8,out:.05,up:.03,mat:k=>gildMat(steelMat('kalkan1-renk'+k,'kalkan1-metal'+k,'kalkan1-normal',1),{from:.65,to:-.65,wide:.05,mark:[0,.14,.14]})},
T2:{file:'kalkan.bin',size:.86,out:.05,up:.05,mat:k=>{let m=emberMat('kalkan-renk'+k,'kalkan-kor'+k,'kalkan-normal',.8);m.metalness=.4;m.envMapIntensity=1.3;return m}}}
async function loadWard(w){w.asked=true;let p=await loadPack(w.file),mat=w.mat(LITE?'-k':'');await texReady()
w.o=new T.Mesh(p.geo(p.info.meta[0]),mat);w.o.visible=false;rig.arm.add(w.o);gearIn()}
{let wear0=wearHero;wearHero=()=>{wear0();if(!rig||D.role)return
let s=D.gear[GUARD],set=s?.v&&s.set,mine=WARDS[set];if(mine&&!mine.asked)loadWard(mine).catch(e=>{mine.asked=false;console.warn(set+' kalkanı yüklenemedi',e)})
if(rig.ward)rig.ward.visible=!mine?.o
let k=rig.arm.scale.x;for(let w of Object.values(WARDS))if(w.o){w.o.visible=w==mine;w.o.scale.setScalar(w.size/k);w.o.position.set(0,w.up/k,w.out/k)}}}
