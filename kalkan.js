// T2 (kurt başlı), T1 (kor taşlı pençe) ve T0 (pati armalı) kalkanlar. Kalkan takılınca iner; gelene kadar eski kalkan kolda kalır.
// size boy çarpanı, wide ek genişlik, out ve up koldan dışa ve yukarı kayma
const WARDS={T0:{file:LITE?'kalkan1b-k.bin':'kalkan1b.bin',size:.92,out:.06,up:-.08,mat:k=>gildMat(steelMat('kalkan1b-renk'+k,'kalkan1b-metal','kalkan1b-normal',1),{from:.65,to:-.65,wide:.05,mark:[0,.06,.24],nabiz:.15})},
T1:{file:LITE?'kalkan1c-k.bin':'kalkan1c.bin',size:1.14,wide:1.16,out:.07,up:-.06,mat:k=>{let m=gildMat(steelMat('kalkan1c-renk'+k,'kalkan1c-metal','kalkan1c-normal',.7),{from:.65,to:-.65,wide:.08,mark:[0,.2,.16],nabiz:.35,kor:.5,guc:1.6});m.color.setRGB(.58,.63,.74);return m}},
T2:{file:'kalkan2.bin',size:1.2,out:.08,up:-.07,mat:k=>{let m=emberMat('kalkan2-renk'+k,'kalkan2-kor','kalkan2-normal',1,{way:7,solo:true});m.envMapIntensity=.85;m.color.setScalar(.75);return m}}}
async function loadWard(w){w.asked=true;let p=await loadPack(w.file),mat=w.mat(LITE?'-k':'');await texReady()
w.o=new T.Mesh(p.geo(p.info.meta[0]),mat);w.o.visible=false;rig.arm.add(w.o);gearIn()}
{let wear0=wearHero;wearHero=()=>{wear0();if(!rig||D.role)return
let s=D.gear[GUARD],set=s?.v&&!s.w&&s.set,mine=WARDS[set];if(mine&&!mine.asked)loadWard(mine).catch(e=>{mine.asked=false;console.warn(set+' kalkanı yüklenemedi',e)})
if(rig.ward)rig.ward.visible=!mine?.o
let k=rig.arm.scale.x;for(let w of Object.values(WARDS))if(w.o){w.o.visible=w==mine;w.o.scale.set(w.size*(w.wide||1)/k,w.size/k,w.size/k);w.o.position.set(0,w.up/k,w.out/k)}}}

// --- Sırttaki kalkan: tırpan kuşanılıyken dövüş başlayınca kalkan sol böğrün yanından sırta geçer, ortalık sakinleşince kola döner.
// Yalnız görüntüdür; blok ve can kalkan nerede olursa olsun aynıdır. via: geçişte böğrün yanından geçtiği yer, free: kalkanı bırakan elin göğse göre yeri, y yükseklik, z sırttan uzaklık (iskelet ölçüsü), tilt yana yatış
const SLING={time:.6,via:[.37,1.17,-.1],free:[.26,-.3,.24],calm:5,near:8,x:.11,y:1.15,z:-.305,tilt:-.2,lean:.06}
const slingE=new T.Euler(SLING.lean,pi,SLING.tilt,'YXZ');let sling=0,slingAt=0,slingSeen=-99,slingStill=false
const slingPos=new V,slingQuat=new T.Quaternion,armPos=new V(.09,-.17,.02),armQuat=new T.Quaternion().setFromAxisAngle(new V(0,1,0),pi/2),slingMat=new T.Matrix4,slingQ=new T.Quaternion,slingV=new V
// sırttaki yer, üst omurga kemiğinin kendi uzayında
function slingSpot(){let i=rig.bones.indexOf(rig.b.spine_03);slingMat.compose(slingPos.set(SLING.x,SLING.y,SLING.z),slingQuat.setFromEuler(slingE),slingV.set(1,1,1)).premultiply(rig.skel.boneInverses[i]).decompose(slingPos,slingQuat,slingV)}
function holdShield(k){let o=rig.arm,home=k>0?rig.b.spine_03:rig.b.lowerarm_l;if(o.parent!=home)home.add(o)
if(k<=0){o.position.copy(armPos);o.quaternion.copy(armQuat);return}
if(k>=1){slingSpot();o.position.copy(slingPos);o.quaternion.copy(slingQuat);return}
o.position.copy(slingP0);o.quaternion.copy(slingQ0)}
// geçişin yolu: ön koldan, sol böğrün yanından sırta. Gövdeye yakın bir yaydır; ne yukarı kalkar ne yana açılır. Eller kalkanı bırakana kadar kol da aynı yolu izler
const slingP0=new V,slingQ0=new T.Quaternion,slingVia=new V,slingArm=new T.Quaternion
function carryShield(k){let b=rig.b,home=b.spine_03,low=b.lowerarm_l;hero.updateMatrixWorld(true);slingSpot()
let e=k*k*k*(k*(k*6-15)+10);slingMat.copy(home.matrixWorld).invert().multiply(low.matrixWorld)
slingP0.copy(armPos).applyMatrix4(slingMat);slingVia.set(...SLING.via).sub(slingV.set(0,1.3109,-.0072)) // omurganın kendi uzayı
slingP0.multiplyScalar((1-e)**2).addScaledVector(slingVia,2*e*(1-e)).addScaledVector(slingPos,e*e)
low.getWorldQuaternion(slingQ).premultiply(home.getWorldQuaternion(qd).invert());slingQ0.copy(slingQ).multiply(armQuat).slerp(slingQuat,ease((e-.12)/.88))
// kol: el kalkanı sırta kadar götürür, bırakıp sapa döner. Bütün yol iki elli tutuşla aynı çözümdür, o yüzden kol ters dönmez
let w=ease(k/.18);duInv.copy(rig.root.matrixWorld).invert();duM.multiplyMatrices(duInv,home.matrixWorld).decompose(duC,duK,duB)
slingArm.setFromAxisAngle(slingV.set(0,1,0),-pi/2).premultiply(slingQ0);duT.copy(b.hand_l.home).sub(armPos).applyQuaternion(slingArm).add(slingP0).lerp(slingV.set(...SLING.free),ease((k-.32)/.4)).applyQuaternion(duK).add(duC)
duQ.copy(duK).multiply(b.clavicle_l.quaternion);duS.copy(b.upperarm_l.home).applyQuaternion(duQ).add(duA.copy(b.clavicle_l.home).applyQuaternion(duK)).add(duC)
pole.set(.75,-.7,-.25).applyQuaternion(duK);limb('upperarm_l','lowerarm_l','hand_l',duS,duT,BACK_Z);setBone('upperarm_l',duQ,qW1,w);setBone('lowerarm_l',qW1,qW2,w)}
{let pose0=poseHero,pic0=gearPicture
poseHero=m=>{pose0(m);if(!rig||D.role)return
let dt=Math.min(.1,Math.max(0,t-slingAt)),able=!slingStill&&holdsScythe()&&rig.arm.visible;slingAt=t;dualDt=dt*Math.max(1,haste())
if(swingOn||en.some(e=>dist(e)<SLING.near))slingSeen=t;if(slingSeen>t)slingSeen=t
if(able)sling=clamp01(sling+(t-slingSeen<SLING.calm?dt:-dt)/SLING.time)
if(able&&sling>0&&sling<1)carryShield(sling)
holdShield(able?sling:0);if(able)twoHands()}
gearPicture=()=>{slingStill=true;try{pic0()}finally{slingStill=false}}}
// pelerin kalkanın altında kalır: kalkanın iç yüzünün düzlemi, karakterin kendi uzayında
const slab={on:false,at:new V,way:new V,r:.36,gap:.045}
function slabNow(inv){slab.on=!!rig&&rig.arm.visible&&sling>=1&&rig.arm.parent==rig.b.spine_03;if(!slab.on)return
slingMat.multiplyMatrices(inv,rig.arm.matrixWorld);slab.at.setFromMatrixPosition(slingMat);slab.way.set(slingMat.elements[8],slingMat.elements[9],slingMat.elements[10]).normalize()}

// --- iki el: kalkan sırttayken sol el sapı sağ elin altından kavrar; kol yetmezse el sapta sağ ele doğru kayar.
// iki elin arası silah profilinin gap değerlerinden gelir ve vuruşun bölümüne göre değişir: kurulurken açılır, değerken ön el kayar. least: kol yetmediğinde inilebilecek en kısa aralık
const DUAL={least:.1,reach:.985},PALM_L=new V(-.034,-.095,.02)
const duInv=new T.Matrix4,duM=new T.Matrix4,duHub=new V,duDir=new V,duS=new V,duT=new V,duA=new V,duB=new V,duC=new V,duQ=new T.Quaternion,duK=new T.Quaternion,duH=new T.Quaternion
const duN=new V,duSt=[0,0];let dualDt=0,dualMiss=0,dualW=0,dualGap=0
function gapNow(){let g=weaponOf().gap;if(!swingOn||slash>=SWING_T)return g[4];let u=slash/SWING_T,l=(a,b,x)=>a+(b-a)*ease(x);return u<.25?l(g[4],g[0],u/.2):u<.36?l(g[0],g[1],(u-.25)/.11):u<.45?l(g[1],g[2],(u-.36)/.06):l(g[2],g[3],(u-.47)/.25)}
// sapta kolun yetiştiği en geniş aralık; [aralık, yetmeyen pay]
function gapPick(want,long){let best=9,at=0;for(let s=want;s>=DUAL.least;s-=.02){let l=duB.copy(duHub).addScaledVector(duDir,-s).sub(duS).length();if(l<=long*DUAL.reach){duSt[0]=s;duSt[1]=0;return}if(l<best){best=l;at=s}}duSt[0]=at;duSt[1]=best-long*DUAL.reach}
function twoHands(){let w=ease((sling-.5)/.5);if(swingKind==3&&slash<.52)w*=1-Math.min(1,slash/.05,(.52-slash)/.14);dualW=w;if(w<.01)return
let b=rig.b;hero.updateMatrixWorld(true);duInv.copy(rig.root.matrixWorld).invert()
duM.multiplyMatrices(duInv,scythe.matrixWorld);duDir.setFromMatrixColumn(duM,1).normalize();duHub.set(0,SCYTHE.strike+(SCYTHE.rest-SCYTHE.strike)*scytheRest,0).applyMatrix4(duM)
// göğüs ve omuz, karakterin kendi uzayında
duM.multiplyMatrices(duInv,b.clavicle_l.parent.matrixWorld);duM.decompose(duA,duK,duB);duC.copy(b.clavicle_l.home).applyMatrix4(duM);duA.copy(b.upperarm_l.home).applyQuaternion(duK)
let long=b.lowerarm_l.home.length()+b.hand_l.home.length(),want=gapNow()
duS.copy(duC).add(duA);gapPick(want,long);duT.copy(duHub).addScaledVector(duDir,-duSt[0])
// köprücük uzanan kola yardım eder
duN.copy(duA).normalize();duB.copy(duT).sub(duC).normalize().multiplyScalar(.8).add(duN).normalize();duQ.setFromUnitVectors(duN,duB);duS.copy(duA).applyQuaternion(duQ).add(duC);gapPick(want,long);dualMiss=duSt[1];dualGap+=(duSt[0]-dualGap)*(1-Math.exp(-dualDt*24))
duT.copy(duHub).addScaledVector(duDir,-dualGap)
let clav=duQ.multiply(duK);setBone('clavicle_l',duK,clav,w)
// yumruk: z sap boyunca, parmaklar ön kol yönünde
duB.copy(duS).sub(duT).normalize();duB.addScaledVector(duDir,-duB.dot(duDir)).normalize();duA.crossVectors(duB,duDir);duH.setFromRotationMatrix(duM.makeBasis(duA,duB,duDir));duT.sub(duC.copy(PALM_L).applyQuaternion(duH))
pole.set(.75,-.7,-.25).applyQuaternion(duK);limb('upperarm_l','lowerarm_l','hand_l',duS,duT,BACK_Z);setBone('upperarm_l',clav,qW1,w);setBone('lowerarm_l',qW1,qW2,w);setBone('hand_l',qW2,duH,w)}
