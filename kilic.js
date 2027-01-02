// T2 dev kılıcı (iki elli), T0 ve T1'in sade kılıçları. Silah takılınca iner, gelene kadar eski kılıç elde kalır.
// haresiz kılıçlar: size genişlik, boy, kalınlık
const BLADES={T0:{file:'kilic1b',size:[1.12,1.1,1.12],mat:()=>gildMat(steelMat('kilic1b-renk','kilic1b-metal','kilic1b-normal',1.1),{from:1,to:-.3,wide:.04,mark:[0,.17,.03],nabiz:.5})},
T1:{file:'kilic1e',long:1.62,size:[1.3,1.16,1.2],mat:()=>gildMat(steelMat('kilic1c-renk','kilic1c-metal','kilic1c-normal',1.1),{from:1.6,to:-.35,wide:.09,mark:[0,.145,.07],nabiz:.5,kor:.55,guc:1.5})}}
// --- T2 dev kılıcı: boy 1 birim, kabza ekseni x=0, geniş yüzü ±Z, kesen kenarı +X yönünde; y=0 sağ elin balçağın altında tuttuğu yer. Isı keskin kenarlarda ince bir hat olarak gezer
// (eski silah tırpandı; scythe adı kodda "iki elli T2 silahı" anlamında kaldı)
const SCYTHE={len:2.2,rest:0,strike:0,file:'devkilic',tip:.738} // boy (iskelet ölçüsü); sapta tutulan yer; elden uca uzaklık (boya oran)
let bladeHot=0 // silahta toplanan enerji (0-1): keskin kenarı ve silahın var olan ışığını parlatır
let scythe=null,scytheAsked=false
const burnMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{tN:{value:noiseTex},time:{value:0},tall:{value:1},hot:{value:0}},
// way: kenardan dışa yön; side.x: kenar boyu (0-1), side.y: dışa uzaklık (0-1). Uçlar dünyada yukarı kıvrılır
vertexShader:'attribute vec2 way,side;varying vec2 u;uniform float tall;void main(){u=side;float o=max(side.y,0.);vec4 p=modelMatrix*vec4(position+vec3(way*side.y*.034*tall,0.),1.);p.y+=o*o*.05*tall;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:'varying vec2 u;uniform float time,hot;'+NOISE+'void main(){float k=u.x,o=max(u.y,0.),n=ns(vec2(k*26.+o*2.,o*3.-time*3.4))*.62+ns(vec2(k*60.-time*.8,o*6.-time*6.))*.38,ends=smoothstep(0.,.1,k)*smoothstep(1.,.93,k);float rim=exp(-o*13.),tongue=smoothstep(.02,.34,n*1.12-o*(1.25-.3*k))*(1.-o);float a=(rim*.32+tongue*.34)*ends*(.85+.15*sin(time*3.+k*9.))*smoothstep(-.35,0.,u.y);gl_FragColor=vec4(mix(vec3(1.05,.02,.02),vec3(2.1,.3,.16),clamp(rim*.9+tongue*tongue*.35-o*.4,0.,1.))*a+vec3(1.9,1.05,.35)*(rim+tongue*.4)*hot*ends,a*.4);}'})
function burnMesh(edge){let g=new T.BufferGeometry,p=[],w=[],sd=[],ix=[],n=edge.length,O=[-.35,0,.3,.65,1]
edge.forEach(([x,y],i)=>{let a=edge[Math.max(0,i-1)],b=edge[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
O.forEach((o,j)=>{let q=p.length/3;p.push(x,y,0);w.push(dy/l,-dx/l);sd.push(i/(n-1),o);if(i<n-1&&j<4)ix.push(q,q+1,q+5,q+1,q+6,q+5)})})
g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('way',new T.Float32BufferAttribute(w,2));g.setAttribute('side',new T.Float32BufferAttribute(sd,2));g.setIndex(ix);let o=new T.Mesh(g,burnMat);o.frustumCulled=false;o.renderOrder=2;return o}
async function loadScythe(){scytheAsked=true;let p=await loadPack(SCYTHE.file+'.bin'),mat=emberMat(SCYTHE.file+'-renk',SCYTHE.file+'-kor',SCYTHE.file+'-normal',1,{ink:'vec3(1.1,.03,.02),vec3(2.2,.13,.045)',core:'vec3(1.6,.75,.25)',way:7});mat.metalness=.62;mat.envMapIntensity=.95;await texReady()
let o=new T.Group;o.add(new T.Mesh(p.geo(p.info.meta[0]),mat),burnMesh(p.info.fire));o.userData.edge=p.info.edge;o.userData.mid=[0,.38];o.visible=false;o.scale.setScalar(SCYTHE.len);rig.b.hand_r.add(o);scythe=o;gearIn()}
// Sap her zaman yumruğun içinden geçer: elin z ekseni sapın yönüdür. Dururken dirsek öne kırılır ve bilek sapa göre döner, vuruşta sap elin hareketini izler.
const REACH=new V,PALM=new V(.034,-.095,.02),mA=new T.Matrix4,vb=new V,vc=new V,vd=new V,vu=new V,vf=new V,qc=new T.Quaternion,qd=new T.Quaternion,qh=new T.Quaternion
// gövdeye göre yönler. HOLD: sapın ve ağzın yönü, FORE: ön kolun yönü
const HOLD={rest:[[-.1,1,.08],[-.8,0,.6]],spin:[[-1,.12,0],[0,0,-1]],duel:[[-.42,1,.3],[-.62,0,.78]]},FORE={rest:[-.34,-.38,.86],spin:[-.4,-.1,.9],duel:[.1,-.12,1]}
// kemiği, axis ekseni dir yönüne bakacak kadar w oranında çevirir
function aimBone(b,axis,dir,w){b.getWorldQuaternion(qb);vc.copy(axis).applyQuaternion(qb);qc.setFromUnitVectors(vc,dir).multiply(qb);b.parent.getWorldQuaternion(qd);b.quaternion.slerp(qd.invert().multiply(qc),w)}
let gripNo=0,gripFrom=0,gripBusy=0 // art arda vuruşta el sapta geri kaymaz
let gripRest=1,scytheRest=1 // 1: taşıma tutuşu, 0: vuruş tutuşu
// kılıç en çok ne kadar aşağı bakabilir: uç yere değer, toprağa girmez (Fırtına'da into kadar saplanır). high: elin yerden yüksekliği
const dipOf=(high,into=0,k=1,long=SCYTHE.tip*SCYTHE.len)=>-Math.max(.05,Math.min(.97,(high/k+into-.05)/long))
function lowDir(v,y){if(v.y>=y)return;let l=Math.hypot(v.x,v.z)||1e-4,k=Math.sqrt(1-y*y)/l;v.set(v.x*k,y,v.z*k)}
// T1'in tek elle tutulan uzun kılıcı (long: elden uca uzaklık): vuruşta uç toprağa girecekse bilek o kadar kalkar
function liftTip(long){let hand=rig.b.hand_r;hero.updateMatrixWorld(true);vb.set(0,1,0).applyQuaternion(rig.hand.getWorldQuaternion(qb));vu.copy(vb)
lowDir(vu,dipOf(hand.getWorldPosition(vd).y-hero.getWorldPosition(vc).y,swingKind==7?.3:0,rig.root.getWorldScale(vc).y,long));if(vu.y==vb.y)return
hand.getWorldQuaternion(qh).premultiply(qc.setFromUnitVectors(vb,vu));hand.parent.getWorldQuaternion(qd);hand.quaternion.copy(qd.invert()).multiply(qh)}
function holdScythe(){let cut=swingKind==3?slash<.52?Math.min(1,slash/.05,(.52-slash)/.2)*.6:0:Math.max(swingW,0),whirl=spin>.05&&!swingOn,k=whirl?'spin':'rest',rk=whirl?0:RUN.on?runK:gait>.4?1:0,two=dualW
if(!swingOn&&swingKind!=3||swingKind==3&&slash>=.52)cut=Math.max(cut,stanceW);let w=whirl?1:1-Math.max(0,cut),b=rig.b,hand=b.hand_r
hero.updateMatrixWorld(true);rig.root.getWorldQuaternion(qa)
vf.set(...FORE[k]);if(k=='rest')vf.lerp(vd.set(...FORE.duel),dualW);vf.normalize().applyQuaternion(qa);if(w*(1-rk)>.01){aimBone(b.lowerarm_r,REACH.copy(hand.home).normalize(),vf,w*.85*(1-rk));hero.updateMatrixWorld(true)}
if(rk>.01)vf.lerp(vd.copy(hand.home).normalize().applyQuaternion(b.lowerarm_r.getWorldQuaternion(qb)).multiplyScalar(.5).add(vb.set(...RUN.palm).applyQuaternion(qa)),rk).normalize() // koşarken el ön kolu izler ama sapın çevresinde dönmez
// vuruştaki el: sap yönü elin z ekseni, baş toprağa gömülmez
hand.getWorldQuaternion(qh);vb.set(0,0,1).applyQuaternion(qh);vu.copy(vb);let dip=dipOf(hand.getWorldPosition(vd).y-hero.getWorldPosition(vc).y,swingKind==7?.3:0,rig.root.getWorldScale(vc).y);lowDir(vu,dip);qh.premultiply(qc.setFromUnitVectors(vb,vu))
// taşırkenki el: başparmak yukarıda, parmaklar ön kol yönünde
vb.set(...HOLD[k][0]);if(k=='rest')vb.lerp(vd.set(...HOLD.duel[0]),dualW);vb.normalize();if(rk>0)runHold('dir',vb,rk,two);vb.applyQuaternion(qa);vc.copy(vf).negate();vc.addScaledVector(vb,-vc.dot(vb)).normalize();vd.crossVectors(vc,vb);qh.slerp(qc.setFromRotationMatrix(mA.makeBasis(vd,vc,vb)),w)
hand.parent.getWorldQuaternion(qd);hand.quaternion.copy(qd.invert()).multiply(qh)
// ağız: taşırken yana, vuruşta savruluş yönüne
vb.set(0,0,1).applyQuaternion(qh);vc.set(...HOLD[k][1]);if(rk>0)runHold('edge',vc,rk,two);vc.multiplyScalar(w);if(swingKind==3)vd.set(.8,0,.6);else vd.copy(nowPose.edge);vc.addScaledVector(vd,1-w).applyQuaternion(qa);vc.addScaledVector(vb,-vc.dot(vb)).normalize();vd.crossVectors(vc,vb)
scythe.quaternion.setFromRotationMatrix(mA.makeBasis(vc,vb,vd)).premultiply(qh.invert())
gripRest=w;if(!whirl){let g=weaponOf().stance.grip,on=swingOn&&slash<SWING_T;if(on&&gripNo!=strokeNo){gripNo=strokeNo;gripFrom=gripBusy}let busy=gripBusy=on?gripFrom+(1-gripFrom)*ease(slash/SWING_T/.16):swingOn?1-ease((slash-SWING_T)/REST_T*1.35):0;gripRest=Math.max(w*(1-(1-RUN.grip)*rk),g*(1-busy)*(1-w))}w=scytheRest=gripRest
scythe.position.copy(PALM);scythe.position.z-=(SCYTHE.strike+(SCYTHE.rest-SCYTHE.strike)*w)*SCYTHE.len}
async function loadBlade(b){b.asked=true;let p=await loadPack(b.file+'.bin'),mat=b.mat();await texReady()
let o=new T.Mesh(p.geo(p.info.meta[0]),mat);o.visible=false;o.rotation.y=.7;rig.hand.add(o);b.o=o;gearIn()}
// eski kayıtlardaki T2 kılıcının ve tırpanının adı dev kılıç olur
for(let a of [...D.gear,...D.stash,...D.spirits.flatMap(x=>x.gear)])if(a?.set=='T2'&&!a.s&&a.title)a.title=a.title.replace(/(Dev )?Kılıcı|Tırpanı/,'Dev Kılıcı')
const swordSet=()=>rig&&!D.role&&armType()=='kilic'&&D.gear[0]?.v?D.gear[0].set:'',holdsScythe=()=>swordSet()=='T2'&&!!scythe
{let wear0=wearHero,burn0=burnBlade,pose0=poseHero
wearHero=()=>{wear0();if(scythe)scythe.visible=false;if(!rig||D.role)return
let set=swordSet(),mine=BLADES[set]
if(set=='T2'&&!scytheAsked)loadScythe().catch(e=>{scytheAsked=false;console.warn('T2 kılıcı yüklenemedi',e)})
if(mine&&!mine.asked)loadBlade(mine).catch(e=>{mine.asked=false;console.warn(mine.file+' yüklenemedi',e)})
let on=holdsScythe(),any=on||!!mine?.o;if(rig.blade)rig.blade.visible=!any
if(any)rig.core.visible=false
if(scythe)scythe.visible=on
let h=rig.hand.scale;for(let b of Object.values(BLADES))if(b.o){b.o.visible=b==mine;b.o.scale.set(b.size[0]/h.x,b.size[1]/h.y,b.size[2]/h.z);b.o.position.set(0,-.02/h.y,0)}}
poseHero=m=>{pose0(m);if(holdsScythe())holdScythe();else{let b=BLADES[swordSet()];if(b?.long&&b.o?.visible)liftTip(b.long)}}
burnBlade=still=>{let low=BLADES[swordSet()],mine=swordSet()=='T2';if(!low&&!mine||!rig.root.visible){bladeLight.color.set(0xff5a24);return burn0(still)}
bladeFire.visible=bladeSparks.visible=bladeGlow.visible=false;bladeLight.intensity=0;if(low||!scythe)return
let u=burnMat.uniforms;u.time.value=t;u.tall.value=LITE?1.2:1
let [x,y]=scythe.userData.mid;scythe.localToWorld(va.set(x,y,0));bladeLight.color.set(0xff3a1c);bladeLight.position.copy(va);bladeLight.intensity=.5+1.5*emberBeat()+bladeHot*7;u.hot.value=bladeHot;u.tall.value*=1+.7*bladeHot}}
