// T2 kalkanı (kurt başlı). Kalkan takılınca iner; gelene kadar eski kalkan kolda kalır.
let wolfShield=null,wolfAsked=false
const WARD={size:.86,out:.05,up:.05} // boy çarpanı, koldan dışa ve yukarı kayma
async function loadWard(){wolfAsked=true;let p=await loadPack('kalkan.bin'),k=LITE?'-k':'',mat=emberMat('kalkan-renk'+k,'kalkan-kor'+k,'kalkan-normal',.8);mat.metalness=.4;mat.envMapIntensity=1.3;await texReady()
let o=new T.Mesh(p.geo(p.info.meta[0]),mat);o.visible=false;rig.arm.add(o);wolfShield=o;wearHero();if(mood)shade();if($('look')&&!panel.hidden)gearPicture()}
{let wear0=wearHero;wearHero=()=>{wear0();if(!rig||D.role)return
let s=D.gear[GUARD],on=!!s?.v&&s.set=='T2';if(on&&!wolfAsked)loadWard().catch(e=>{wolfAsked=false;console.warn('T2 kalkanı yüklenemedi',e)})
on=on&&!!wolfShield;if(rig.ward)rig.ward.visible=!on;if(!wolfShield)return
wolfShield.visible=on;if(on){let k=rig.arm.scale.x;wolfShield.scale.setScalar(WARD.size/k);wolfShield.position.set(0,WARD.up/k,WARD.out/k)}}}
