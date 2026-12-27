// T2 savaş tırpanı, T0 ve T1'in sade kılıçları. Silah takılınca iner, gelene kadar eski kılıç elde kalır.
// haresiz kılıçlar: size genişlik, boy, kalınlık
const BLADES={T0:{file:'kilic0',size:[1.3,1.08,1.3],mat:()=>steelMat('kilic0-renk','kilic0-metal','kilic0-normal',.8)},
T1:{file:'kilic1',size:[1.3,1.08,1.3],mat:()=>{let m=steelMat('kilic1-renk','kilic1-metal','kilic1-normal',1.3);m.metalness=.32;return m}}}
// --- T2 tırpanı: boy 1 birim, sap ekseni x=0, ağız +X yönünde. Alev yalnız ağzın keskin kenarında gezer, gövde önde kalır
const SCYTHE={len:2.05,rest:.03,strike:-.2,file:'tirpan'} // boy; sapta tutulan yer: dururken ortaya yakın, vururken alttan
let scythe=null,scytheAsked=false
const burnMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{tN:{value:noiseTex},time:{value:0},tall:{value:1}},
// way: kenardan dışa yön; side.x: kenar boyu (0-1), side.y: dışa uzaklık (0-1). Uçlar dünyada yukarı kıvrılır
vertexShader:'attribute vec2 way,side;varying vec2 u;uniform float tall;void main(){u=side;float o=max(side.y,0.);vec4 p=modelMatrix*vec4(position+vec3(way*side.y*.085*tall,0.),1.);p.y+=o*o*.16*tall;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:'varying vec2 u;uniform float time;'+NOISE+'void main(){float k=u.x,o=max(u.y,0.),n=ns(vec2(k*26.+o*2.,o*3.-time*3.4))*.62+ns(vec2(k*60.-time*.8,o*6.-time*6.))*.38,ends=smoothstep(0.,.1,k)*smoothstep(1.,.93,k);float rim=exp(-o*13.),tongue=smoothstep(.02,.34,n*1.12-o*(1.25-.3*k))*(1.-o);float a=(rim*.7+tongue*.5)*ends*(.85+.15*sin(time*3.+k*9.))*smoothstep(-.35,0.,u.y);gl_FragColor=vec4(mix(vec3(1.05,.02,.02),vec3(2.1,.3,.16),clamp(rim*.9+tongue*tongue*.35-o*.4,0.,1.))*a,a*.4);}'})
function burnMesh(edge){let g=new T.BufferGeometry,p=[],w=[],sd=[],ix=[],n=edge.length,O=[-.35,0,.3,.65,1]
edge.forEach(([x,y],i)=>{let a=edge[Math.max(0,i-1)],b=edge[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
O.forEach((o,j)=>{let q=p.length/3;p.push(x,y,0);w.push(dy/l,-dx/l);sd.push(i/(n-1),o);if(i<n-1&&j<4)ix.push(q,q+1,q+5,q+1,q+6,q+5)})})
g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('way',new T.Float32BufferAttribute(w,2));g.setAttribute('side',new T.Float32BufferAttribute(sd,2));g.setIndex(ix);let o=new T.Mesh(g,burnMat);o.frustumCulled=false;o.renderOrder=2;return o}
async function loadScythe(){scytheAsked=true;let p=await loadPack(SCYTHE.file+'.bin'),mat=emberMat(SCYTHE.file+'-renk',SCYTHE.file+'-kor',SCYTHE.file+'-normal',1,'vec3(1.1,.03,.02),vec3(2.4,.16,.06)');mat.metalness=.45;mat.envMapIntensity=1.5;await texReady()
let o=new T.Group;o.add(new T.Mesh(p.geo(p.info.meta[0]),mat),burnMesh(p.info.edge));o.userData.mid=p.info.edge[p.info.edge.length*.55|0];o.visible=false;o.scale.setScalar(SCYTHE.len);rig.b.hand_r.add(o);scythe=o;gearIn()}
// Tırpan dururken dik taşınır: dirsek öne kırılır, bilek sapı kavrar. Vuruşta el hareketine döner ve sapın altından tutulur.
const REACH=new V,KNUCKLE=new V(-.02,-.1,.02),mA=new T.Matrix4,vb=new V,vc=new V,vd=new V,qc=new T.Quaternion,qd=new T.Quaternion
const HOLD={rest:[[-.1,1,.08],[-.8,0,.6]],run:[[-.3,1,-.42],[-.75,0,.65]],spin:[[-1,.12,0],[0,0,-1]]},FORE={rest:[-.28,-.38,.88],run:[-.3,-.2,.9],spin:[-1,.05,.1]}
// kemiği, dinlenme ekseni dir yönüne bakacak kadar w oranında çevirir (dir gövdeye göre)
function aimBone(b,axis,dir,w){body.getWorldQuaternion(qa);vb.set(...dir).normalize().applyQuaternion(qa);b.getWorldQuaternion(qb);vc.copy(axis).applyQuaternion(qb);qc.setFromUnitVectors(vc,vb).multiply(qb);b.parent.getWorldQuaternion(qd);b.quaternion.slerp(qd.invert().multiply(qc),w)}
const CUTS=[[.8,0,.6],[-.5,.9,-.5],[1,0,0]] // ağzın baktığı yön: yukarıdan aşağı, aşağıdan yukarı, tam dönüş
function holdScythe(moving){let cut=slash<.52?Math.min(1,slash/.05,(.52-slash)/.2):0,whirl=spin>.05,kind=swingKind,k=whirl?'spin':gait>.4?'run':'rest'
if(kind==3)cut*=.6;let w=whirl?1:1-Math.max(0,cut),b=rig.b
hero.updateMatrixWorld(true);if(w>.01){aimBone(b.lowerarm_r,REACH.copy(b.hand_r.home).normalize(),FORE[k],w*.85);hero.updateMatrixWorld(true)}
// sapın ve ağzın hedef yönü
let [U,F]=HOLD[k];vb.set(...U).normalize();vc.set(...F);vc.addScaledVector(vb,-vc.dot(vb)).normalize();vd.crossVectors(vc,vb);mA.makeBasis(vc,vb,vd);body.getWorldQuaternion(qa);qc.setFromRotationMatrix(mA).premultiply(qa)
b.hand_r.getWorldQuaternion(qb);qc.premultiply(qb.invert())
// vuruşta sap elin hareketini izler, ağız savruluş yönüne bakar
qd.setFromAxisAngle(vb.set(1,0,0),GRIP);b.hand_r.getWorldQuaternion(qb);vb.set(0,1,0).applyQuaternion(qd).applyQuaternion(qb);if(vb.y<-.16){vb.y=-.16;vb.normalize()} /* baş toprağa gömülmez */vc.set(...(CUTS[kind]||CUTS[0])).applyQuaternion(qa);vc.addScaledVector(vb,-vc.dot(vb)).normalize();vd.crossVectors(vc,vb)
scythe.quaternion.setFromRotationMatrix(mA.makeBasis(vc,vb,vd)).premultiply(qb.invert()).slerp(qc,w)
let g=SCYTHE.strike+(SCYTHE.rest-SCYTHE.strike)*w;scythe.position.set(0,-g*SCYTHE.len,0).applyQuaternion(scythe.quaternion).add(KNUCKLE)}

async function loadBlade(b){b.asked=true;let p=await loadPack(b.file+'.bin'),mat=b.mat();await texReady()
let o=new T.Mesh(p.geo(p.info.meta[0]),mat);o.visible=false;o.rotation.y=.7;rig.hand.add(o);b.o=o;gearIn()}
// eski kayıtlardaki T2 kılıcının adı tırpan olur
for(let a of [...D.gear,...D.stash,...D.spirits.flatMap(x=>x.gear)])if(a?.set=='T2'&&!a.s&&a.title)a.title=a.title.replace('Kılıcı','Tırpanı')
const swordSet=()=>rig&&!D.role&&D.gear[0]?.v?D.gear[0].set:'',holdsScythe=()=>swordSet()=='T2'&&!!scythe
{let wear0=wearHero,burn0=burnBlade,pose0=poseHero
wearHero=()=>{wear0();if(scythe)scythe.visible=false;if(!rig||D.role)return
let set=swordSet(),mine=BLADES[set]
if(set=='T2'&&!scytheAsked)loadScythe().catch(e=>{scytheAsked=false;console.warn('T2 tırpanı yüklenemedi',e)})
if(mine&&!mine.asked)loadBlade(mine).catch(e=>{mine.asked=false;console.warn(mine.file+' yüklenemedi',e)})
let on=holdsScythe(),any=on||!!mine?.o;if(rig.blade)rig.blade.visible=!any
if(any)rig.core.visible=false
if(scythe)scythe.visible=on
let h=rig.hand.scale;for(let b of Object.values(BLADES))if(b.o){b.o.visible=b==mine;b.o.scale.set(b.size[0]/h.x,b.size[1]/h.y,b.size[2]/h.z);b.o.position.set(0,-.02/h.y,0)}}
poseHero=m=>{pose0(m);if(holdsScythe())holdScythe(m)}
burnBlade=still=>{let low=BLADES[swordSet()],mine=swordSet()=='T2';if(!low&&!mine||!rig.root.visible){bladeLight.color.set(0xff5a24);return burn0(still)}
bladeFire.visible=bladeSparks.visible=bladeGlow.visible=false;bladeLight.intensity=0;if(low||!scythe)return
let u=burnMat.uniforms;u.time.value=t;u.tall.value=LITE?1.2:1
let [x,y]=scythe.userData.mid;scythe.localToWorld(va.set(x,y,0));bladeLight.color.set(0xff3a1c);bladeLight.position.copy(va);bladeLight.intensity=1.4}}
