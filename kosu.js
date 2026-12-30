// Ağır zırhlı koşu: adımlar hazır kliplerdendir, bu katman her karede üstüne biner. Gövdeyi doğrultur, basınca kalçayı indirir, ayağı yere kilitler, silahı dengeli taşıtır.
// Yalnız görüntüdür; hız, hasar ve vuruşlar değişmez. Vuruşta, atılmada ve sıçramada kendiliğinden çekilir. Uzunluklar iskelet ölçüsüdür, açılar derece.
const RUN={on:true,
lean:.71, // öne eğilmenin kalan payı (%29 daha dik)
nod:.45, // göğsün adım içindeki baş sallamasının kalan payı
head:[4,.12,.22], // başın bakışı (0 ufuk), göğsün dönüşünü ve sallanmasını izleme payı
rise:.045,sink:.036,shift:.017, // kalçanın genel yüksekliği, basınca inişi ve basan ayağa kayması
arms:.62, // tırpansız kolların savrulmasından alınan pay
palm:[-.15,.3,.85], // elin saptaki yönü
grip:.2, // tırpanda elin saptaki yeri: 1 dururkenki gibi ortadan, 0 vuruştaki gibi alttan
one:{hand:[-.35,-.13,.29],dir:[-.17,.68,-.69],edge:[-.62,0,.78]}, // tek el: sağ elin göğse göre yeri, sapın yönü, ağzın yönü
two:{hand:[-.25,-.13,.38],dir:[-.62,.68,-.3],edge:[-.62,0,.78]}, // iki el
lag:[11,.75], // silahı taşıyan elin gecikmesi: yayın hızı, elde kalan pay
late:[.05,.05],swing:[2.6,2.4], // göğsün kalçadan, silahın başının göğüsten geri kalması (sn); sapın adım başına salınımı: öne-arkaya, yana (derece)
reach:.09,knee:.028,push:11,back:.02, // havadaki adımın uzaması, ön dizin kalkışı, arka ayağın itişi (derece), basma aralığının geriye kayması
start:6,stop:-8,brake:.17, // kalkışta öne, duruşta geriye yaslanma (derece), fren yapan ön ayağın uzanması
bank:9, // dönüşün içine eğilme (derece / radyan)
turn:[17,11,28], // dönüşte kalçanın, göğsün ve başın yetişme hızı
// gait: klibin göğüs ve kalça eğimi, kalça yüksekliği ve zıplamanın kalan payı, göğüs ve kalça dönüş payı, basma aralıkları (sol, sağ), saniyedeki tur (1,09 adımın uzama payı), bu turun hızı (m/sn)
run:{chest:39.6,pel:5.7,y:.838,hop:.5,sway:.105,twist:[.44,-.18],step:[.035,.19,.53,.69],beat:1.35/.9333/1.09,speed:5.45},
sprint:{chest:47.6,pel:22.7,y:.868,hop:.62,sway:.062,twist:[.66,-.26],step:[.035,.215,.58,.755],beat:1.5/.6667/1.09,speed:7.085}}
let runPh=0,fastK=0,nearK=0,runLay=0,runK=0,runV=0,runYaw=null,runTilt=0,runSide=0,runWas=false,stopLeg=0,stopAt=0,stopFor=9
const runLag={x:0,v:0},runChest={x:0,v:0},runHead={x:0,v:0},runSway={x:0,v:0},runPush={x:0,v:0},runHeft={x:0,v:0},runArm={x:0,v:0},runLast=new V
const rA=new V,rB=new V,rP=new V,rN=new V,rC=new V,rK=new V,rF=[new V,new V],rKnee=[new V,new V],rQ=[0,0,0,0,0,0,0,0].map(()=>new T.Quaternion),rE=new T.Euler(0,0,0,'YXZ'),rYPR=[0,0,0]
const mixG=k=>RUN.run[k]+(RUN.sprint[k]-RUN.run[k])*fastK,mixAt=(k,i)=>RUN.run[k][i]+(RUN.sprint[k][i]-RUN.run[k][i])*fastK
// saat: adım temposu gerçek hıza bağlıdır; durunca bacaklar yavaşlayarak susar
function runClock(dt,moving,fast,near){let k=(a,b,r)=>a+(b-a)*(1-Math.exp(-dt*r));if(moving&&gait<.05)runPh=.05
// kalkış ve duruş: gövdeye bir itme verilir, silah daha geç sönümlenir. Durunca sıradaki ayak öne basıp fren yapar
if(moving!=runWas&&dt>0){runWas=moving;let a=moving?RUN.start*(1-gait):RUN.stop*gait;runPush.v+=a*9*2.718;runHeft.v+=a*5.5*2.718;if(!moving){let d=[0,2].map(i=>{let x=mixAt('step',i)+.03-runPh;return x-Math.floor(x)});stopLeg=d[0]<d[1]?0:1;stopAt=d[stopLeg];stopFor=0}}
springTo(runPush,0,9,dt);springTo(runHeft,0,5.5,dt);stopFor+=dt
gait+=((moving?1:0)-gait)*(1-Math.exp(-dt*(moving?11:swingOn?14:7.5)));gait=moving?Math.min(1,gait+dt*.35):Math.max(0,gait-dt*.35)
fastK=gait<.05?+fast:k(fastK,+fast,moving?6:0);nearK=k(nearK,+near,9)
if(dt>0){let l=Math.hypot(P.x-runLast.x,P.z-runLast.z)/dt;runLast.copy(P);if(l<14&&moving)runV=k(runV,l,22)}
let beat=mixG('beat')*Math.max(.72,Math.min(1.4,runV/mixG('speed'))),go=dt*beat;if(!moving){go=Math.min(stopAt,dt*Math.max(beat,stopAt/Math.max(.02,.13-stopFor)));stopAt-=go}runPh=(runPh+go)%1
// dönüş: kahraman anında döner, kalça ve göğüs arkasından yetişir
let yawNow=hero.rotation.y,d=runYaw===null?0:Math.atan2(sin(yawNow-runYaw),Math.cos(yawNow-runYaw));runYaw=yawNow
if(moving||gait>.3){for(let s of [runLag,runChest,runHead,runArm])s.x=Math.max(-3.3,Math.min(3.3,s.x-d))}springTo(runHead,0,RUN.turn[2],dt);springTo(runLag,0,RUN.turn[0],dt);springTo(runChest,0,RUN.turn[1],dt);springTo(runArm,0,8,dt)}
// iki klip aynı evrede oynar, geçişte adım atlamaz
function playRun(c){let [a,b]=fastK<.5?['run','sprint']:['sprint','run'],m=Math.min(fastK,1-fastK);playClip(rig,c[a],runPh*c[a].dur);if(m>.01)playClip(rig,c[b],runPh*c[b].dur,m)}
function yprOf(q){rE.setFromQuaternion(q);rYPR[0]=rE.y/D2R;rYPR[1]=rE.x/D2R;rYPR[2]=rE.z/D2R;return rYPR}
const phIn=(p,a,b)=>{let x=p-a;x-=Math.floor(x);return x/(b-a)} // a'dan beri geçen evre, basma süresine oran
const bump=x=>x>0&&x<1?sin(pi*x)**2:0
// basınca çabuk iner, yavaş toparlanır
const sinkAt=x=>x<2?sin(pi*(x/2)**.62)**2:0
let armMean=null
function armRest(){armMean={};let names=['clavicle_l','upperarm_l','lowerarm_l','clavicle_r','upperarm_r','lowerarm_r'];for(let k of ['run','sprint']){let c=rig.clips[k];armMean[k]=names.map(n=>{let q=c.q[n],s=[0,0,0,0];if(q)for(let i=0;i<c.n;i++){let f=q[i*4]*s[0]+q[i*4+1]*s[1]+q[i*4+2]*s[2]+q[i*4+3]*s[3]<0?-1:1;for(let j=0;j<4;j++)s[j]+=f*q[i*4+j]}else s[3]=1;return[n,new T.Quaternion(...s).normalize()]})}return armMean}
function runLayer(dt,moving){let free=dash>0||spin>0?0:1-Math.max(swingW,swingKind==3&&slash<.52?1:0);runLay+=(free-runLay)*(1-Math.exp(-dt*(free<runLay?26:12)));if(slingStill)runLay=0
runK=ease(gait)*runLay;rig.root.rotation.y=RUN.on?runLag.x*runK:0
if(!RUN.on||gait<.01||runLay<.01)return
let w=runLay,b=rig.b,two=holdsScythe(),pel=b.pelvis,set=(n,parent,world)=>b[n].quaternion.slerp(rQ[7].copy(parent).invert().multiply(world),w)
// klibin kalçası, göğsü ve ayakları
let q0=rQ[0].copy(pel.quaternion);rP.copy(pel.position);let qc=rQ[1].copy(q0);for(let n of SPINE3)qc.multiply(b[n].quaternion)
let step=[mixAt('step',0),mixAt('step',1),mixAt('step',2),mixAt('step',3)],xs=[phIn(runPh,step[0],step[1]),phIn(runPh,step[2],step[3])],T_=1/mixG('beat')/Math.max(.72,Math.min(1.4,runV/mixG('speed'))),V_=runV/rig.root.scale.z/.855
let feetQ=[rQ[2],rQ[3]],toeUp=[0,0]
for(let i=0;i<2;i++){let s=i?'_r':'_l',q=rQ[7].copy(q0);rA.copy(b['thigh'+s].home).applyQuaternion(q).add(rP);q.multiply(b['thigh'+s].quaternion);rB.copy(b['calf'+s].home).applyQuaternion(q).add(rA);q.multiply(b['calf'+s].quaternion);let f=rF[i].copy(b['foot'+s].home).applyQuaternion(q).add(rB);q.multiply(b['foot'+s].quaternion);feetQ[i].copy(q)
rKnee[i].copy(rB).sub(rA.add(f).multiplyScalar(.5));let ball=rA.copy(b['ball'+s].home).applyQuaternion(q).add(f);rK.copy(ball).sub(f)
// basan ayak dünyada durur: ayağın geriye gidişi tam koşu hızına eşitlenir, fark ayak kalkınca erir, havadaki adım klipteki gibi kalır
let on=(step[i*2+1]-step[i*2]),x=xs[i],half=V_*T_*on/2,z0=ENDS(i,0),z1=ENDS(i,1),mid=(z0+z1)*.35-RUN.back,off=x<=1?mid+half*(1-2*x)-ball.z:(mid-half-z1)*(1-ease((x-1)/(1/on-1)/.45))+(mid+half-z0)*ease(((x-1)/(1/on-1)-.6)/.4)
f.x+=off*sin(-runLag.x*runK)*.5;f.z+=off
let air=x>1?(x-1)/(1/on-1):0,heel=RUN.push*D2R*bump((x-.45)/1.05);f.z+=ball.z*RUN.reach*sin(pi*air);f.y+=RUN.knee*bump((air-.45)/.5)
if(heel>.002){f.add(rK);rQ[7].setFromAxisAngle(rN.set(1,0,0),heel);f.sub(rK.applyQuaternion(rQ[7]));feetQ[i].premultiply(rQ[7])}toeUp[i]=heel
if(!moving&&i==stopLeg)f.z+=RUN.brake*ease(stopFor/.13)
f.y+=Math.max(0,.013-ball.y,.061-f.y)}
// kalça
let [cy,cp,cr]=yprOf(qc),rate=1/T_;let tw=chestAt(runPh-RUN.late[0]*rate)*mixAt('twist',0),lean=mixG('chest')*RUN.lean+(cp-mixG('chest'))*RUN.nod,roll=cr*.22
let [,pp,pr]=yprOf(q0);let sink=(sinkAt(xs[0])+sinkAt(xs[1]))*RUN.sink,bank=Math.max(-1.1,Math.min(1.1,runLag.x))*RUN.bank,push=runPush.x
let side=bump(phIn(runPh,step[0]-.1,step[1]+.1))-bump(phIn(runPh,step[2]-.1,step[3]+.1))
rN.set(rP.x*.5+RUN.shift*side,mixG('y')+(rP.y-mixG('y'))*mixG('hop')+RUN.rise-sink-Math.abs(push)*.003,rP.z+push*.005)
let qp=yawPitchRoll(rQ[4],cy*mixAt('twist',1),pp*RUN.lean+sink*60+push*.4,pr*.8+bank)
pel.position.lerp(rN,w);pel.quaternion.slerp(qp,w)
for(let i=0;i<2;i++){let s=i?'_r':'_l';pole.copy(rKnee[i]);pole.z+=.12;pS.copy(b['thigh'+s].home).applyQuaternion(qp).add(rN);pH.copy(rF[i]);limb('thigh'+s,'calf'+s,'foot'+s,pS,pH,FORE_Z);set('thigh'+s,qp,qW1);set('calf'+s,qW1,qW2);set('foot'+s,qW2,feetQ[i]);if(toeUp[i])b['ball'+s].quaternion.premultiply(rQ[7].setFromAxisAngle(rA.set(1,0,0),-toeUp[i]*w))}
// göğüs kalçaya ters döner; dönüşte biraz geç yetişir
let late=(runChest.x-runLag.x)*runK/D2R*.55,qn=yawPitchRoll(rQ[5],tw+late,lean+sink*90+push,roll+bank*1.3),third=qT.copy(qp).invert().multiply(qn);qU.identity().slerp(third,1/3)
rC.copy(rN);let q=rQ[6].copy(qp);for(let n of SPINE3){rC.add(rA.copy(b[n].home).applyQuaternion(q));b[n].quaternion.slerp(qU,w);q.multiply(qU)}
// baş ileriye bakar, gövdeyi az izler
let H=RUN.head;yawPitchRoll(qHd,tw*H[1]+Math.max(-65,Math.min(65,(runHead.x-runLag.x)*runK/D2R)),H[0]+(lean-mixG('chest')*RUN.lean)*H[2],roll*H[2]);qT.copy(qn).invert().multiply(qHd);qW1.identity().slerp(qT,.5);b.neck_01.quaternion.slerp(qW1,w);qW2.copy(qW1).invert().multiply(qT);b.Head.quaternion.slerp(qW2,w)
// kollar
armMean||armRest();for(let k of [0,1])if(k?fastK>.01:fastK<.99)for(let [n,m] of armMean[k?'sprint':'run'])b[n].quaternion.slerp(m,RUN.arms*w*(k?fastK:1-fastK))
// silahın ataleti: kalçanın inip kalkmasını yay gecikmeli izler, fark elde ve sapın eğiminde görünür
// silahın ağır başı göğsü geç izler: sap, elde adım başına birkaç derece döner. Dönüşte ve duruşta savrulup gövdeden sonra durulur
let bob=rN.y-mixG('y')-RUN.rise;springTo(runSway,bob,RUN.lag[0],dt);let miss=runSway.x-bob,old=runPh-(RUN.late[0]+RUN.late[1])*rate;
runTilt=(chestAt(old,1)-mixG('y'))/mixG('sway')*RUN.swing[0]-runHeft.x*.7;runSide=chestAt(old)*mixAt('twist',0)/16*RUN.swing[1]+Math.max(-9,Math.min(9,(runArm.x-runLag.x)*runK*9))
if(!two)return
let m=dualW,o=RUN.one.hand,p=RUN.two.hand;yawPitchRoll(rQ[7],tw*.6+late*.5,lean*.35,0);pH.set(o[0]+(p[0]-o[0])*m,o[1]+(p[1]-o[1])*m,o[2]+(p[2]-o[2])*m).applyQuaternion(rQ[7]).add(rC);pH.y+=miss*RUN.lag[1]
qc=rQ[7].copy(qn).multiply(b.clavicle_r.quaternion);pS.copy(b.clavicle_r.home).applyQuaternion(qn).add(rC).add(rA.copy(b.upperarm_r.home).applyQuaternion(qc))
pole.set(-.6-.15*m,-.85+.3*m,-.35-.25*m).applyQuaternion(qn);limb('upperarm_r','lowerarm_r','hand_r',pS,pH,BACK_Z);let put=(n,parent,world)=>b[n].quaternion.slerp(qOut.copy(parent).invert().multiply(world),w);put('upperarm_r',qc,qW1);put('lowerarm_r',qW1,qW2)}
// klipte ayağın bastığı ve kalktığı andaki yeri (parmak kökü, z)
let runEnds=null
// klipte göğsün dönüşü (what 0, derece) ya da kalçanın yüksekliği (1) herhangi bir evrede; gecikmeli izleme için bir kez tabloya dökülür
let chestTab=null
const FORE_X=new V(1,0,0),UP_Y=new V(0,1,0)
function chestAt(ph,what=0){if(!chestTab){chestTab={};let q=new T.Quaternion,l=new T.Quaternion;for(let k of ['run','sprint']){let c=rig.clips[k],yaw=[],y=[];for(let i=0;i<c.n;i++){q.identity();for(let n of ['pelvis',...SPINE3]){let a=c.q[n];if(a)q.multiply(l.set(a[i*4],a[i*4+1],a[i*4+2],a[i*4+3]).normalize())}yaw.push(yprOf(q)[0]);y.push(c.v.pelvis?c.v.pelvis[i*3+1]:RUN[k].y)}chestTab[k]=[yaw,y]}}
ph-=Math.floor(ph);let at=k=>{let l=chestTab[k][what],f=ph*(l.length-1),i=Math.floor(f);return l[i]+(l[Math.min(l.length-1,i+1)]-l[i])*(f-i)},a=at('run');return a+(at('sprint')-a)*fastK}
function ENDS(i,j){if(!runEnds){runEnds={};let o={b:{}};for(let k of ['run','sprint']){let c=rig.clips[k],s=RUN[k].step;runEnds[k]=s.map((ph,n)=>{let side=n<2?'_l':'_r',f=ph*(c.n-1),a=Math.floor(f),u=f-a,get=(name,out)=>{let q=c.q[name];if(!q)return out.identity();qa.set(q[a*4],q[a*4+1],q[a*4+2],q[a*4+3]).normalize();out.set(q[a*4+4],q[a*4+5],q[a*4+6],q[a*4+7]).normalize();return out.slerp(qa,1-u)}
let v=c.v.pelvis,at=v?new V(v[a*3],v[a*3+1],v[a*3+2]):rig.b.pelvis.home.clone(),q=new T.Quaternion,l=new T.Quaternion;get('pelvis',q);for(let nm of ['thigh','calf','foot','ball']){at.add(new V().copy(rig.b[nm+side].home).applyQuaternion(q));if(nm!='ball')q.multiply(get(nm+side,l))}return at.z})}}
let n=i*2+j;return runEnds.run[n]+(runEnds.sprint[n]-runEnds.run[n])*fastK}
// koşarken sapın ve ağzın yönü (gövdeye göre); atalet eğimi de buradan geçer
function runHold(what,v,k,two){let a=RUN.one[what],b=RUN.two[what];rA.set(a[0]+(b[0]-a[0])*two,a[1]+(b[1]-a[1])*two,a[2]+(b[2]-a[2])*two).normalize();if(what=='dir'){rA.applyAxisAngle(FORE_X,-runTilt*D2R);rA.applyAxisAngle(UP_Y,runSide*D2R)}v.lerp(rA,k).normalize()}
