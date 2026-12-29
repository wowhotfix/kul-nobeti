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

// --- Sırttaki kalkan: tırpan kuşanılıyken dövüş başlayınca kalkan sol omzun üstünden sırta geçer, ortalık sakinleşince kola döner.
// Yalnız görüntüdür; blok ve can kalkan nerede olursa olsun aynıdır. y yükseklik, z sırttan uzaklık (iskelet ölçüsü), tilt yana yatış
const SLING={time:.45,calm:5,near:8,x:.11,y:1.2,z:-.305,tilt:-.2,lean:.06}
let sling=0,slingAt=0,slingSeen=-99,slingStill=false
const slingPos=new V,slingQuat=new T.Quaternion,armPos=new V(.09,-.17,.02),armQuat=new T.Quaternion().setFromAxisAngle(new V(0,1,0),pi/2),slingMat=new T.Matrix4,slingQ=new T.Quaternion,slingV=new V
// sırttaki yer, üst omurga kemiğinin kendi uzayında
function slingSpot(){let i=rig.bones.indexOf(rig.b.spine_03);slingMat.compose(slingPos.set(SLING.x,SLING.y,SLING.z),slingQuat.setFromEuler(new T.Euler(SLING.lean,pi,SLING.tilt,'YXZ')),slingV.set(1,1,1)).premultiply(rig.skel.boneInverses[i]).decompose(slingPos,slingQuat,slingV)}
function holdShield(k){let o=rig.arm,home=k>0?rig.b.spine_03:rig.b.lowerarm_l;if(o.parent!=home)home.add(o)
if(k<=0){o.position.copy(armPos);o.quaternion.copy(armQuat);return}
slingSpot();if(k>=1){o.position.copy(slingPos);o.quaternion.copy(slingQuat);return}
hero.updateMatrixWorld(true);let e=k*k*(3-2*k),low=rig.b.lowerarm_l;slingMat.copy(home.matrixWorld).invert().multiply(low.matrixWorld)
o.position.copy(armPos).applyMatrix4(slingMat).lerp(slingPos,e);o.position.x+=.3*sin(pi*e);o.position.y+=.22*sin(pi*e)
low.getWorldQuaternion(slingQ).premultiply(home.getWorldQuaternion(qd).invert());o.quaternion.copy(slingQ).multiply(armQuat).slerp(slingQuat,e)}
{let pose0=poseHero,pic0=gearPicture
poseHero=m=>{pose0(m);if(!rig||D.role)return
let dt=Math.min(.1,Math.max(0,t-slingAt)),able=!slingStill&&holdsScythe()&&rig.arm.visible;slingAt=t;dualDt=dt*Math.max(1,haste())
if(swingOn||en.some(e=>dist(e)<SLING.near))slingSeen=t;if(slingSeen>t)slingSeen=t
if(able)sling=clamp01(sling+(t-slingSeen<SLING.calm?dt:-dt)/SLING.time)
// geçiş sırasında sol kol omzun üstünden arkaya uzanır
let w=able?sin(pi*sling):0;if(w>.02){hero.updateMatrixWorld(true);body.getWorldQuaternion(qa);let b=rig.b
aimBone(b.upperarm_l,slingV.copy(b.lowerarm_l.home).normalize(),vf.set(.62,.6,.1).normalize().applyQuaternion(qa),w);hero.updateMatrixWorld(true)
aimBone(b.lowerarm_l,slingV.copy(b.hand_l.home).normalize(),vf.set(-.45,.3,-.8).normalize().applyQuaternion(qa),w)}
holdShield(able?sling:0);if(able)twoHands()}
gearPicture=()=>{slingStill=true;try{pic0()}finally{slingStill=false}}}
// pelerin kalkanın altında kalır: kalkanın iç yüzünün düzlemi, karakterin kendi uzayında
const slab={on:false,at:new V,way:new V,r:.36,gap:.045}
function slabNow(inv){slab.on=!!rig&&rig.arm.visible&&sling>=1&&rig.arm.parent==rig.b.spine_03;if(!slab.on)return
slingMat.multiplyMatrices(inv,rig.arm.matrixWorld);slab.at.setFromMatrixPosition(slingMat);slab.way.set(slingMat.elements[8],slingMat.elements[9],slingMat.elements[10]).normalize()}

// --- iki el: kalkan sırttayken sol el sapı sağ elin altından kavrar; kol yetmezse el sapta sağ ele doğru kayar.
// far ve near: iki yumruk arasındaki en uzun ve en kısa aralık (iskelet ölçüsü)
const DUAL={far:.4,near:.15,reach:.97},PALM_L=new V(-.034,-.095,.02)
const duInv=new T.Matrix4,duM=new T.Matrix4,duHub=new V,duDir=new V,duS=new V,duT=new V,duA=new V,duB=new V,duC=new V,duQ=new T.Quaternion,duK=new T.Quaternion,duH=new T.Quaternion
let dualDt=0,dualMiss=0,dualW=0,dualGap=0
function twoHands(){let w=ease((sling-.5)/.5);if(swingKind==3&&slash<.52)w*=1-Math.min(1,slash/.05,(.52-slash)/.14);dualW=w;if(w<.01)return
let b=rig.b;hero.updateMatrixWorld(true);duInv.copy(rig.root.matrixWorld).invert()
duM.multiplyMatrices(duInv,scythe.matrixWorld);duDir.setFromMatrixColumn(duM,1).normalize();duHub.set(0,SCYTHE.strike+(SCYTHE.rest-SCYTHE.strike)*scytheRest,0).applyMatrix4(duM)
// göğüs ve omuz, karakterin kendi uzayında
duM.multiplyMatrices(duInv,b.clavicle_l.parent.matrixWorld);duM.decompose(duA,duK,duB);duC.copy(b.clavicle_l.home).applyMatrix4(duM);duA.copy(b.upperarm_l.home).applyQuaternion(duK)
let long=b.lowerarm_l.home.length()+b.hand_l.home.length(),pick=()=>{let best=9,at=0;for(let s=DUAL.far;s>=DUAL.near-.001;s-=.025){let l=duB.copy(duHub).addScaledVector(duDir,-s).sub(duS).length();if(l<=long*DUAL.reach)return[s,0];if(l<best){best=l;at=s}}return[at,best-long*DUAL.reach]}
duS.copy(duC).add(duA);let [gap]=pick();duT.copy(duHub).addScaledVector(duDir,-gap)
// köprücük uzanan kola yardım eder
duB.copy(duT).sub(duC).normalize().multiplyScalar(.6).add(duA.clone().normalize()).normalize();duQ.setFromUnitVectors(duA.clone().normalize(),duB);duS.copy(duA).applyQuaternion(duQ).add(duC);[gap,dualMiss]=pick();dualGap+=(gap-dualGap)*(1-Math.exp(-dualDt*24));duT.copy(duHub).addScaledVector(duDir,-dualGap)
let clav=duQ.multiply(duK);setBone('clavicle_l',duK,clav,w)
// yumruk: z sap boyunca, parmaklar ön kol yönünde
duB.copy(duS).sub(duT).normalize();duB.addScaledVector(duDir,-duB.dot(duDir)).normalize();duA.crossVectors(duB,duDir);duH.setFromRotationMatrix(duM.makeBasis(duA,duB,duDir));duT.sub(duC.copy(PALM_L).applyQuaternion(duH))
pole.set(.75,-.7,-.25).applyQuaternion(duK);limb('upperarm_l','lowerarm_l','hand_l',duS,duT,BACK_Z);setBone('upperarm_l',clav,qW1,w);setBone('lowerarm_l',qW1,qW2,w);setBone('hand_l',qW2,duH,w)}
