// Dövüş animasyonu: kılıç vuruşları hazır klipten değil, burada anlatılan duruşlardan her karede hesaplanır.
// Ayaklar yere basılı kalır (bacaklar ayağa göre bükülür); güç kalçadan omuza, omuzdan kola geçer. Birimler iskeletin kendi ölçüsüdür, açılar derece.
// SWING_T: bir vuruşun haste 1 iken süresi. %25 hazırlık, %15 hızlanma, %5 değme, %30 devam, %25 toparlanma
const SWING_T=.44,REST_T=.32,LIGHT_PH=[.25,.4,.45,.75],HEAVY_PH=[.15,.4,.45,.75]
let PH=LIGHT_PH
// body: kalça x y z, kalça dönüş/eğim/yatış, bel dönüş/eğim/yatış, kalkan eli x y z (göğse göre), sol/sağ topuk, sağ ayak yönü
const GUARD_POSE=[.03,-.15,-.09, -14,4,0, -14,6,0, .2,-.13,.31, 0,14,-42]
// tilt: kesiş düzleminin eğimi (0 yatay, 90 dikey); blade/arm: o düzlemde kılıcın ve kolun açısı (0 tam karşı); O: kolun merkezi; dört değer: hazırlık, değme, devam, bitiş
const STROKES={
0:{tilt:48,R:.45,O:[-.05,0,.03],blade:[-142,16,96,110],arm:[-112,12,62,74],feet:[.2,.35,-.18,-.31],body:[
[-.08,-.17,-.17, -40,3,-3, -40,-9,-7, .22,-.05,.36, 0,0,-46],
[.04,-.21,.09, 14,7,3, 14,14,6, .29,-.17,.2, 0,22,-28],
[.08,-.24,.15, 34,9,4, 36,22,9, .33,-.24,.03, 0,40,-12],
[.06,-.21,.1, 32,8,3, 33,18,7, .32,-.2,.08, 0,34,-14]]},
1:{tilt:20,R:.45,O:[.02,-.24,.03],blade:[132,6,-88,-104],arm:[94,12,-72,-84],feet:[.2,.35,-.18,-.3],body:[
[.09,-.24,.05, 38,8,4, 44,16,8, .3,-.2,.1, 0,36,-12],
[.01,-.18,.1, -4,6,0, -8,8,0, .25,-.12,.22, 0,24,-24],
[-.06,-.15,.09, -30,3,-3, -38,-3,-7, .2,-.08,.34, 8,8,-40],
[-.05,-.16,.05, -30,3,-2, -36,0,-5, .2,-.09,.34, 4,8,-42]]},
5:{tilt:4,R:.46,O:[-.02,-.27,.02],blade:[-156,-6,112,130],arm:[-112,-10,74,88],feet:[.23,.37,-.22,-.2],body:[
[-.1,-.23,-.12, -52,6,-3, -52,6,-6, .2,-.1,.36, 0,0,-52],
[.01,-.27,.09, 12,9,0, 14,13,0, .3,-.16,.18, 0,24,-26],
[.09,-.25,.13, 46,8,4, 52,12,6, .36,-.2,-.03, 0,44,-2],
[.08,-.23,.1, 44,7,3, 48,10,5, .35,-.19,0, 0,40,-4]]},
2:{tilt:88,R:.48,O:[-.03,.01,.02],blade:[-152,24,42,40],arm:[-108,20,44,42],feet:[.21,.41,-.2,-.24],lift:.17,body:[
[-.02,-.03,-.13, -16,-5,-2, -14,-20,-3, .2,.06,.36, 24,22,-34],
[.02,-.29,.14, 8,13,0, 6,30,0, .31,-.2,.12, 0,38,-16],
[.03,-.37,.17, 14,16,0, 12,40,2, .36,-.26,-.02, 0,52,-8],
[.03,-.34,.15, 12,15,0, 10,35,2, .35,-.25,0, 0,48,-10]]}}
STROKES[6]=STROKES[0]
// Kılıç Dalgası: ağırlık arka ayakta, kılıç sağ omzun üstünden geride; arka bacakla öne atılıp yere indirir, öne eğik kalır
STROKES[4]={tilt:80,R:.5,O:[-.03,.04,.02],blade:[-166,34,50,47],arm:[-126,24,46,43],feet:[.2,.43,-.2,-.38],lift:.13,coil:.07,body:[
[-.1,-.21,-.24, -46,-3,-4, -40,-15,-8, .19,.03,.38, 10,0,-52],
[.04,-.31,.15, 14,12,2, 10,30,2, .34,-.12,.14, 0,40,-14],
[.05,-.45,.2, 20,17,2, 15,42,4, .4,-.2,-.1, 0,56,-6],
[.05,-.42,.18, 18,16,2, 13,38,4, .39,-.19,-.07, 0,53,-8]]}
// Deprem: çökerek sıçrar, havada yay gibi gerilir, inişte bütün gövde kılıcın ardından yere kapanır
STROKES.leap={tilt:87,R:.5,O:[-.02,.05,.02],blade:[-164,38,52,49],arm:[-116,26,48,45],feet:[.27,.36,-.27,-.26],lift:.1,coil:.05,body:[
[-.03,-.02,-.06, -20,-9,-2, -18,-24,-4, .34,.14,.3, 20,30,-34],
[.02,-.38,.12, 8,14,0, 6,30,0, .36,-.12,.16, 0,36,-22],
[.03,-.52,.16, 12,19,0, 10,42,2, .42,-.22,-.04, 0,56,-14],
[.03,-.48,.15, 11,18,0, 9,38,2, .4,-.21,-.02, 0,52,-16]]}
// kombonun her vuruşu, sonrakinin hazırlığına doğru üçte bir yol almış biter
for(let [i,j] of [[0,1],[1,5],[5,2]])STROKES[i].body[3]=STROKES[i].body[3].map((x,k)=>x+(STROKES[j].body[0][k]-x)*.33)
let leapOn=false // vuruş, Deprem'in sıçrayışı mı
// Fırtına: kılıç iki omuz arasında yukarı kalkar, diz çökerken yere saplanır
STROKES[7]={tilt:89,R:.46,O:[.02,.02,.05],blade:[-96,80,84,83],arm:[-84,38,42,41],feet:[.22,.36,-.2,-.26],lift:.1,body:[
[0,.02,-.05, -6,-6,0, -6,-16,0, .24,.05,.34, 16,16,-34],
[.01,-.36,.08, 4,12,0, 4,30,0, .34,-.18,.16, 0,44,-16],
[.01,-.42,.09, 4,14,0, 4,36,0, .36,-.22,.1, 0,52,-12],
[.01,-.4,.09, 4,14,0, 4,34,0, .36,-.21,.1, 0,50,-12]]}
const HEAVY_KIND={2:1,4:1,6:1,7:1}
const GUARD_HAND=new V(-.27,-.3,.2),GUARD_EDGE=new V(-.25,.75,.6).normalize(),GUARD_FEET=[.213,0,.135,-.184,0,-.319]
const D2R=pi/180,clamp01=k=>k<0?0:k>1?1:k,ease=k=>{k=clamp01(k);return k*k*(3-2*k)}
const swordPose=()=>({n:GUARD_POSE.slice(),hand:GUARD_HAND.clone(),dir:GUARD_EDGE.clone(),edge:new V(0,0,1),feet:GUARD_FEET.slice()})
const nowPose=swordPose(),fromPose=swordPose(),restPose=swordPose(),midPose=swordPose()
function copyPose(a,b){for(let i=0;i<15;i++)a.n[i]=b.n[i];for(let i=0;i<6;i++)a.feet[i]=b.feet[i];a.hand.copy(b.hand);a.dir.copy(b.dir);a.edge.copy(b.edge)}
// vuruşun hangi bölümünde ve ne kadarında: hazırlık yavaş, savuruş gittikçe hızlı, değince ağırlaşır, sonra momentumla açılır
// Güç zinciri: kalça, bel, kalkan ve ayaklar, kol, bilek ayrı hızlanır. Önce kalça döner, bilek en geç gelip hepsini değme anında yakalar
let segNo=0,segAt=0
const HIPS=0,BACK=1,LIMBS=2,ARM=3,WRIST=4,LOAD=[1.35,1.18,1,1.12,1],DRIVE=[1.2,1.55,1.8,1.75,2.5],SETTLE=[3.2,2.7,2,2.4,1.9]
function segment(u,p){if(u<PH[0]){segNo=0;segAt=ease(u/PH[0]*LOAD[p])}
else if(u<PH[1]){segNo=1;segAt=((u-PH[0])/(PH[1]-PH[0]))**DRIVE[p]}
else if(u<PH[2]){segNo=2;segAt=.12*(u-PH[1])/(PH[2]-PH[1])}
else if(u<PH[3]){segNo=2;segAt=.12+.88*(1-(1-(u-PH[2])/(PH[3]-PH[2]))**SETTLE[p])}
else{segNo=3;segAt=ease((u-PH[3])/(1-PH[3]))}}
const xa=new V,xb=new V
const inPlane=(o,deg,tilt)=>{let a=deg*D2R,c=tilt*D2R,s=sin(a);return o.set(s*cos(c),-s*sin(c),cos(a))}
function turnTo(o,a,b,k){o.copy(a).lerp(b,k);if(o.lengthSq()<.04)o.y+=.3;let l=a.length()*(1-k)+b.length()*k;return o.setLength(l)}
// kind vuruşunun u anındaki (0-1) duruşu; torso: yalnız kol ve gövde (iz için yeter)
function strokePose(kind,u,o,torso){PH=HEAVY_KIND[kind]?HEAVY_PH:LIGHT_PH;let S=STROKES[kind==2&&leapOn?'leap':kind]
for(let part=0;part<3;part++){segment(u,part);let [i0,i1]=[[0,6],[6,9],[9,15]][part],a=segNo?S.body[segNo-1]:fromPose.n,b=S.body[segNo];for(let i=i0;i<i1;i++)o.n[i]=a[i]+(b[i]-a[i])*segAt}
if(kind==2&&leapOn&&spin>.51){let c=sin(pi*clamp01((.62-spin)/.11));o.n[1]-=.3*c;o.n[4]+=8*c;o.n[7]+=16*c} // sıçramadan önce çöker
segment(u,WRIST);if(!segNo){turnTo(o.dir,fromPose.dir,inPlane(xa,S.blade[0],S.tilt),segAt);segment(u,ARM);xb.set(...S.O).addScaledVector(inPlane(xa,S.arm[0],S.tilt),S.R);turnTo(o.hand,fromPose.hand,xb,segAt)
inPlane(xa,S.blade[0]+90,S.tilt).multiplyScalar(S.blade[1]>S.blade[0]?1:-1);turnTo(o.edge,fromPose.edge,xa,segAt)}
else{let g=(l,p)=>{segment(u,p);let k=segNo==1&&S.coil?segAt-S.coil*sin(pi*Math.min(1,(u-PH[0])/(PH[1]-PH[0])*2)):segAt;return l[segNo-1]+(l[segNo]-l[segNo-1])*k},b=g(S.blade,WRIST);inPlane(o.dir,b,S.tilt);inPlane(o.edge,b+90,S.tilt).multiplyScalar(S.blade[1]>S.blade[0]?1:-1);o.hand.set(...S.O).addScaledVector(inPlane(xa,g(S.arm,ARM),S.tilt),S.R)}
if(torso)return
let k=ease((u-.1)/.28);stepFeet(o,k,S.feet[0],S.feet[1],S.feet[2],S.feet[3],S.lift||.09)
// havada: öndeki diz karna çekilir, arka bacak geride uzanır
if(kind==2&&leapOn){let h=clamp01(body.position.y/1.3);o.feet[1]+=.34*h;o.feet[2]+=.02*h;o.feet[4]+=.2*h;o.feet[5]-=.3*h;o.n[12]+=22*h;o.n[13]+=30*h}}
// adım: ayak yer değiştirecekse kalkar, basar; değiştirmeyecekse yerinden oynamaz
function stepFeet(o,k,lx,lz,rx,rz,high){let f=fromPose.feet;for(let i=0;i<2;i++){let x=i?rx:lx,z=i?rz:lz,q=i*3,far=Math.hypot(x-f[q],z-f[q+2]);o.feet[q]=f[q]+(x-f[q])*k;o.feet[q+2]=f[q+2]+(z-f[q+2])*k;o.feet[q+1]=f[q+1]*(1-k)+sin(k*pi)*(i?.07:high)*(high>.1&&!i?1:Math.min(1,far/.12))}}
function restTo(k,o){k=ease(k);for(let i=0;i<15;i++)o.n[i]=fromPose.n[i]+(restPose.n[i]-fromPose.n[i])*k;turnTo(o.dir,fromPose.dir,restPose.dir,k);turnTo(o.hand,fromPose.hand,restPose.hand,k);turnTo(o.edge,fromPose.edge,restPose.edge,k);stepFeet(o,k,GUARD_FEET[0],GUARD_FEET[2],GUARD_FEET[3],GUARD_FEET[5],.06)}
// --- iskelet çözümü
const quat=()=>new T.Quaternion,qPel=quat(),qSp=quat(),qCh=quat(),qT=quat(),qU=quat(),qW1=quat(),qW2=quat(),qHd=quat(),eul=new T.Euler(0,0,0,'YXZ'),yawPitchRoll=(q,y,p,r)=>q.setFromEuler(eul.set(p*D2R,y*D2R,r*D2R,'YXZ'))
const pPel=new V,pCh=new V,pC=new V,pS=new V,pH=new V,pole=new V,ax=new V,ay=new V,az=new V,elbow=new V,tmpV=new V,mB=new T.Matrix4
// dir yönüne bakan, up tarafını göz önünde tutan çerçeve
function frameOf(q,d,p){ay.copy(d).normalize();az.copy(p).addScaledVector(ay,-p.dot(ay)).normalize();ax.crossVectors(ay,az);return q.setFromRotationMatrix(mB.makeBasis(ax,ay,az))}
const boneFrame={}
function restFrame(n,child,p){return boneFrame[n]??=frameOf(quat(),rig.b[child].home,p).invert()}
const BACK_Z=new V(0,0,-1),FORE_Z=new V(0,0,1)
// iki kemikli kol/bacak: kök from, uç to, eklem pole yönüne kırılır; dünya açıları qW1 ve qW2'ye yazılır
function limb(a,b,c,from,to,bend){let l1=rig.b[b].home.length(),l2=rig.b[c].home.length(),d=tmpV.copy(to).sub(from),far=d.length(),max=(l1+l2)*.995;if(far>max){to.copy(from).addScaledVector(d,max/far);far=max}d.normalize()
let along=(l1*l1-l2*l2+far*far)/(2*far),out=Math.sqrt(Math.max(0,l1*l1-along*along));elbow.copy(pole).addScaledVector(d,-pole.dot(d)).normalize()
xa.copy(d).multiplyScalar(along).addScaledVector(elbow,out);xb.copy(d).multiplyScalar(far).sub(xa);let p=elbow
frameOf(qW1,xa,p).multiply(restFrame(a,b,bend));frameOf(qW2,xb,p).multiply(restFrame(b,c,bend))}
// gövdenin ve kılıç elinin yeri; iz de aynı hesabı kullanır
const CLAV_R=new V,TO_C=new V(0,.1,-.045)
function torsoOf(o){let n=o.n,b=rig.b;pPel.copy(b.pelvis.home);pPel.x+=n[0];pPel.y+=n[1];pPel.z+=n[2];yawPitchRoll(qPel,n[3],n[4],n[5]);yawPitchRoll(qSp,n[6]/3,n[7]/3,n[8]/3)
qCh.copy(qPel);pCh.copy(pPel);for(let s of ['spine_01','spine_02','spine_03']){pCh.add(tmpV.copy(b[s].home).applyQuaternion(qCh));qCh.multiply(qSp)}
pC.copy(TO_C).applyQuaternion(qCh).add(pCh);pH.copy(pC).add(o.hand)
// köprücük kemiği uzanan kola yardım eder
let cl=b.clavicle_r.home,up=b.upperarm_r.home;pS.copy(cl).applyQuaternion(qCh).add(pCh);CLAV_R.copy(up).applyQuaternion(qCh);xa.copy(CLAV_R).normalize();xb.copy(pH).sub(pS).normalize().multiplyScalar(.42).add(xa).normalize();qU.setFromUnitVectors(xa,xb);pS.add(CLAV_R.applyQuaternion(qU))
let l=b.lowerarm_r.home.length()+b.hand_r.home.length();tmpV.copy(pH).sub(pS);if(tmpV.length()>l*.985)pH.copy(pS).addScaledVector(tmpV.normalize(),l*.985)}
const qOut=quat()
function setBone(n,parent,world,w){let o=rig.b[n];o.quaternion.slerp(qOut.copy(parent).invert().multiply(world),w);if(n!='pelvis')o.position.lerp(o.home,w)}
function solvePose(o,w,legs){let b=rig.b,n=o.n;torsoOf(o);let lw=w*legs
if(lw>.01){b.pelvis.position.lerp(pPel,lw);b.pelvis.quaternion.slerp(qPel,lw)}
for(let s of ['spine_01','spine_02','spine_03']){b[s].quaternion.slerp(qSp,w);b[s].position.lerp(b[s].home,w)}
// baş hedefe bakmayı sürdürür
yawPitchRoll(qHd,(n[3]+n[6])*.22,(n[4]+n[7])*.35+3,0);qT.copy(qCh).invert().multiply(qHd);qW1.identity().slerp(qT,.5);b.neck_01.quaternion.slerp(qW1,w);qW2.copy(qW1).invert().multiply(qT);b.Head.quaternion.slerp(qW2,w)
// kılıç kolu
let qClav=qT.copy(qU).multiply(qCh);setBone('clavicle_r',qCh,qClav,w);let qc=qHd.copy(qClav)
pole.set(-.75,-.75,-.35).applyQuaternion(qCh);if(o.hand.y>.12)pole.x-=.5
limb('upperarm_r','lowerarm_r','hand_r',pS,pH,BACK_Z);setBone('upperarm_r',qc,qW1,w);setBone('lowerarm_r',qW1,qW2,w)
// el: kılıç dir yönünde, parmaklar ön kolu ve kesişi izler
xa.copy(pH).sub(pS).normalize().addScaledVector(o.edge,.6);az.copy(o.dir).normalize();ay.copy(xa).addScaledVector(az,-xa.dot(az)).normalize().negate();ax.crossVectors(ay,az);qc.setFromRotationMatrix(mB.makeBasis(ax,ay,az));setBone('hand_r',qW2,qc,w)
// kalkan kolu göğse göre durur
let cl=b.clavicle_l,ul=b.upperarm_l;cl.quaternion.slerp(qOut.identity(),w);pS.copy(cl.home).add(ul.home).applyQuaternion(qCh).add(pCh);xb.set(n[9],n[10],n[11]).applyQuaternion(qCh).add(pC);pH.copy(xb);pole.set(.7,-.75,-.2).applyQuaternion(qCh);limb('upperarm_l','lowerarm_l','hand_l',pS,pH,BACK_Z);setBone('upperarm_l',qCh,qW1,w);setBone('lowerarm_l',qW1,qW2,w)
if(lw<=.01)return
for(let i=0;i<2;i++){let s=i?'_r':'_l',q=i*3,yawF=(i?n[14]:n[3]*.35)*D2R,h=n[12+i]*D2R,ball=.121
// topuk kalkarsa parmak ucu yerinde kalır
let rise=sin(h)*ball,back=ball*(1-cos(h));pS.copy(b['thigh'+s].home).applyQuaternion(qPel).add(pPel);pH.set(o.feet[q]+sin(yawF)*back,.045+o.feet[q+1]+rise,o.feet[q+2]+cos(yawF)*back);pole.set(sin(yawF)*.8+(i?-.12:.12),0,1);limb('thigh'+s,'calf'+s,'foot'+s,pS,pH,FORE_Z);setBone('thigh'+s,qPel,qW1,lw);setBone('calf'+s,qW1,qW2,lw);yawPitchRoll(qc,yawF/D2R,h/D2R,0);setBone('foot'+s,qW2,qc,lw);b['ball'+s].quaternion.slerp(qOut.setFromAxisAngle(ax.set(1,0,0),-h*.85),lw)}}
// --- vuruş saati: slash 0-SWING_T vuruş, sonra REST_T boyunca gard. Duraksama yalnız bu saati durdurur, oyun akar; kaybı devam bölümünde kapanır
let swingOn=false,swingW=0,resting=false,strikeHold=0,strikeLag=0,heavyFor=0 // heavyFor: ağır vuruş değdikten sonra geçen süre
function beginStroke(){leapOn=swingKind==2&&spin>.21;if(swingKind==3){swingOn=false;return}
if(swingOn&&swingW>.6)copyPose(fromPose,nowPose);else copyPose(fromPose,restPose);swingOn=true;resting=false;strikeHold=strikeLag=heavyFor=0}
function swingClock(dt){let run=dt*Math.max(1,haste());if(strikeHold>0){let k=Math.min(dt,strikeHold)/Math.max(dt,1e-6);strikeHold-=dt;strikeLag+=run*k*.96;run*=1-k*.96}
if(strikeLag>0&&strikeHold<=0){let back=Math.min(strikeLag,run*.6);strikeLag-=back;run+=back}
// ağır vuruşun bitiş duruşu, duraksamadan sonra HIT.heavy.pose kadar tutulur
if(HEAVY_KIND[swingKind]&&slash<SWING_T){heavyFor+=dt*Math.max(1,haste());if(heavyFor<HIT.heavy.stop+(swingKind==7?HIT.storm:swingKind==4?HIT.wave:HIT.heavy).pose)run=Math.max(0,Math.min(run,SWING_T*.75-slash));else strikeLag=0}return run}
function poseSwing(dt,moving){if(!swingOn){swingW=0;return}
let u=slash/SWING_T
if(u<1){swingW+=(1-swingW)*Math.min(1,dt*Math.max(1,haste())*22+(slash<=0?0:.05));strokePose(swingKind,u,nowPose)}
else{if(!resting){resting=true;copyPose(fromPose,nowPose)}let k=(slash-SWING_T)/REST_T;if(k>=1||moving&&k>.6){swingOn=false;swingW=0;return}restTo(k*1.35,nowPose);swingW=1-ease((k-.45)/.55)}
solvePose(nowPose,swingW,leapOn&&u<1?1:1-clamp01(gait*1.6))}
