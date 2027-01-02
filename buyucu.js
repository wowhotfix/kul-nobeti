// Büyücü sınıfı: cübbe, asa, duruş ve temel saldırı Ateş Topu. Süreler ve renkler buyuayar.js'te, çizim buyu.js'te; savaşçının hiçbir hesabı değişmez.
// 1. ele asa takılınca çalışır (silah.js). Cübbe ve başlık ayrı eşyadır, her silahla giyilebilir.
const cast={on:false,left:0,e:null,after:9,seed:0,tip:new V,ember:0,say:'charge'},bolts=[]
let spellHit=b=>{spellQuiet=true;try{hurt(b.e,power()*SPELL.power)}finally{spellQuiet=false}} // buyuvur.js isabet efektleriyle sarar
;(()=>{const live=()=>!!rig&&isMage()&&!D.role
// --- duruşlar, kombo.js'in iskelet ölçüsüyle: [kalça x y z, kalça dönüş/eğim/yatış, bel dönüş/eğim/yatış, sol el x y z (göğse göre), sol/sağ topuk, sağ ayak yönü]
const pose=(b,hand,dir,edge,feet)=>({n:[...b,b[6],b[7],b[8],b[6],b[7],b[8]],hand:new V(...hand),dir:new V(...dir).normalize(),edge:new V(...edge).normalize(),feet})
const REST=pose([.02,-.05,-.03, -16,2,0, -10,4,0, .25,-.3,.17, 0,8,-40],[-.33,-.2,.2],[-.05,1,.1],[.1,0,1],[.17,0,.15,-.17,0,-.2])
// Büyülerin atış duruşları. Gövde geriye yatmaz, omuzlar döner; geriye çekilen yalnız asa kolu olur. left: sol el (göğse göre, kahramanın yönünde), grip: sol el asayı elin bu kadar üstünden/altından tutar
const act=(b,hand,dir,edge,feet,left,grip)=>{let o=pose([...b.slice(0,9),0,0,0,...b.slice(9)],hand,dir,edge,feet);o.own=1;o.left=new V(...(left||[0,0,0]));o.two=grip==null?0:1;o.off=grip||0;return o}
const FT={wide:[.18,0,.22,-.2,0,-.3],step:[.17,0,.44,-.19,0,-.3],deep:[.2,0,.42,-.23,0,-.34],even:[.22,0,.06,-.22,0,-.06]}
// Ateş Topu: asa omzun arkasına çekilir, sol el hedefi gösterir, sonra başın üstünden kamçı gibi öne savrulur
const F1=act([-.02,-.09,-.08, -34,-1,-1, -30,-2,-3, 6,0,-54],[-.34,.14,-.42],[-.16,.9,-.42],[.1,-.2,1],FT.wide,[.1,.06,.46])
const F2=act([-.02,-.12,-.1, -38,-1,-1, -36,-2,-4, 10,0,-56],[-.32,.2,-.5],[-.14,.72,-.68],[.1,-.2,1],FT.wide,[.07,.1,.5])
const F3=act([.02,-.12,.06, -8,3,0, -8,5,0, 0,18,-40],[-.3,.36,.06],[-.05,1,.12],[.05,-.4,.9],FT.step,[.2,-.02,.34])
const F4=act([.05,-.19,.17, 18,7,2, 24,13,4, 0,34,-26],[-.08,.02,.52],[.04,.24,1],[-.1,-.7,.7],FT.step,[.34,-.2,-.04])
const F5=act([.03,-.14,.09, 6,3,0, 8,6,2, 0,20,-32],[-.16,-.06,.4],[.06,.62,.8],[-.05,-.5,.8],FT.step,[.32,-.22,.08])
// Meteor: iki elle tutulan asa sağ kalçanın gerisinden göğe süpürülür, taş yere inerken onunla birlikte öne indirilir
const M1=act([-.03,-.17,-.1, -34,5,-2, -34,6,-5, 4,0,-54],[-.36,-.24,-.22],[-.42,-.12,-.9],[.2,-.6,.6],FT.deep,null,.3)
const M2=act([0,-.02,-.03, -10,-2,0, -8,-4,0, 14,10,-40],[-.12,.46,.12],[.02,1,-.08],[.1,-.1,1],FT.deep,null,-.26)
const M3=act([0,-.01,-.05, -14,-2,0, -12,-5,0, 16,12,-40],[-.12,.5,.04],[.0,.92,-.4],[.1,-.1,1],FT.deep,null,-.26)
const M4=act([.03,-.3,.14, 8,14,0, 10,20,2, 0,34,-30],[-.12,-.16,.46],[.03,-.12,1],[0,-.8,.6],FT.deep,null,-.24)
// Buz Mızrağı: asa cirit gibi yatay tutulup kulağın yanına çekilir, sonra her mızrakla bir kez ileri dürtülür
const I1=act([-.03,-.1,-.1, -38,0,-1, -40,0,-2, 4,0,-58],[-.3,.24,-.4],[.12,.1,1],[-.2,-.9,.2],FT.wide,[.12,.12,.48])
const I2=act([.04,-.17,.14, 16,5,1, 22,9,2, 0,30,-28],[-.12,.16,.5],[.02,.08,1],[-.2,-.9,.2],FT.step,[.3,-.14,.06])
const I3=act([0,-.13,.04, -14,3,0, -16,4,0, 0,14,-40],[-.26,.2,.1],[.05,.1,1],[-.2,-.9,.2],FT.step,[.2,.0,.32])
// Ayaz Çemberi: asa baş aşağı çevrilir, iki elle kaldırılıp ucu yere saplanır
const A1=act([0,-.03,-.02, -8,0,0, -6,-2,0, 10,10,-24],[-.2,.34,.24],[.1,-.5,.86],[.1,-.8,-.4],FT.even,null,-.24)
const A2=act([0,.0,-.03, -6,-1,0, -4,-4,0, 22,22,-24],[-.1,.52,.24],[.02,-1,.12],[.1,.1,-1],FT.even,null,-.22)
const A3=act([0,-.3,.02, 0,12,0, 0,16,0, 0,12,-24],[-.08,.12,.38],[.0,-1,.1],[.1,.1,-1],FT.even,null,-.2)
// Yıldırım: asa aşağıdan geriye alınır, tek elle göğe dikilir; şimşek inerken hedefe indirilir
const Y1=act([-.03,-.14,-.08, -34,3,-2, -36,2,-5, 4,0,-54],[-.42,-.3,-.3],[-.3,.1,-.95],[.1,-.6,.8],FT.wide,[.24,-.1,.34])
const Y2=act([.0,.0,.0, -16,-1,0, -14,-3,3, 6,16,-40],[-.2,.56,.08],[-.02,1,.06],[.1,-.1,1],FT.wide,[.42,-.12,-.02])
const Y3=act([.05,-.2,.15, 16,8,2, 20,14,4, 0,32,-28],[-.1,-.02,.52],[.03,.05,1],[-.1,-.8,.6],FT.step,[.36,-.14,-.12])
// Mezar: asanın ucu solda toprağa dalar, alçaktan sağa yukarı kaldırılıp yer açılır; sonra sol avuç aşağı bastırıp toprağı kapatır
const G1=act([.02,-.2,-.02, 26,8,2, 26,12,4, 0,14,-30],[.1,-.18,.3],[.62,-.6,-.2],[-.4,-.4,.7],FT.deep,[.2,-.2,.3])
const G2=act([-.02,-.13,.06, -10,3,0, -14,4,-2, 0,14,-40],[-.4,.12,.34],[-.3,.45,.85],[-.1,-.6,.7],FT.deep,[.2,-.12,.36])
const G3=act([-.02,-.08,.0, -14,1,0, -16,0,-2, 0,8,-44],[-.44,.2,.1],[-.3,.9,.2],[-.1,-.4,.9],FT.deep,[.16,.24,.42])
const G4=act([.0,-.2,.08, 2,8,0, 4,12,1, 0,16,-36],[-.42,-.04,.12],[-.24,.95,.12],[-.1,-.4,.9],FT.deep,[.12,-.3,.42])
// on: şarjın oranına göre [an, duruş, geçiş], sonuncusu atış anıdır; off: atıştan sonraki saniyeler. Geçiş: o yavaşlayarak, i hızlanarak, s yumuşak, l düz
const ACTS={
fire:{on:[[.5,F1,'o'],[.7,F2,'s'],[.88,F3,'i'],[1,F4,'l']],off:[[.05,F4,'l'],[.2,F5,'s'],[.57,REST,'s']]},
meteor:{on:[[.42,M1,'o'],[.55,M1,'l'],[1,M2,'s']],off:[[.3,M3,'s'],[.44,M3,'l'],[.78,M4,'i'],[1.05,M4,'l'],[1.5,REST,'s']]},
mizrak:{on:[[.55,I1,'o'],[.72,I1,'l'],[1,I2,'i']],off:[[.05,I2,'l'],[.3,I3,'s'],[.39,I2,'i'],[.47,I3,'s'],[.54,I2,'i'],[.68,I2,'l'],[1.05,REST,'s']]},
ayaz:{on:[[.42,A1,'o'],[.74,A2,'s'],[1,A3,'i']],off:[[.45,A3,'l'],[.95,REST,'s']]},
yildirim:{on:[[.48,Y1,'o'],[1,Y2,'s']],off:[[.17,Y2,'l'],[.31,Y3,'i'],[.5,Y3,'l'],[.95,REST,'s']]},
mezar:{on:[[.5,G1,'o'],[.64,G1,'l'],[1,G2,'i']],off:[[.45,G3,'s'],[1,G3,'l'],[1.3,G4,'i'],[1.5,G4,'l'],[1.9,REST,'s']]}}
const now=pose(REST.n.slice(0,15),[0,0,0],[0,1,0],[0,0,1],REST.feet.slice()),from=pose(REST.n.slice(0,15),[0,0,0],[0,1,0],[0,0,1],REST.feet.slice())
const copy=(o,a)=>{for(let i=0;i<21;i++)o.n[i]=a.n[i];for(let i=0;i<6;i++)o.feet[i]=a.feet[i];o.hand.copy(a.hand);o.dir.copy(a.dir);o.edge.copy(a.edge);o.own=a.own||0;o.two=a.two||0;o.off=a.off||0;(o.left??=new V).copy(a.left||REST.hand)}
// lift: yer değiştiren ayağın kalkması
function mix(o,a,b,k,lift=0){for(let i=0;i<21;i++)o.n[i]=a.n[i]+(b.n[i]-a.n[i])*k;for(let i=0;i<2;i++){let q=i*3,far=Math.hypot(b.feet[q]-a.feet[q],b.feet[q+2]-a.feet[q+2]);for(let j=0;j<3;j++)o.feet[q+j]=a.feet[q+j]+(b.feet[q+j]-a.feet[q+j])*k;o.feet[q+1]+=sin(pi*clamp01(k))*lift*Math.min(1,far/.12)}
o.hand.lerpVectors(a.hand,b.hand,k);o.dir.lerpVectors(a.dir,b.dir,k).normalize();o.edge.lerpVectors(a.edge,b.edge,k).normalize()
let A=a.own||0,B=b.own||0,ta=a.two||0,tb=b.two||0;(o.left??=new V).lerpVectors(A?a.left:b.left||REST.hand,B?b.left:a.left||REST.hand,k);o.off=ta&&tb?(a.off+(b.off-a.off)*k):ta?a.off:b.off||0;o.two=ta+(tb-ta)*k;o.own=A+(B-A)*k}
copy(now,REST);copy(from,REST)
let w=1,seen=0,carryK=0
// süreler saldırı hızıyla kısalır; cast.left ve cast.after hız 1'e göre sayılır
const PACE={o:k=>1-(1-k)**2.4,i:k=>k**2,s:ease,l:k=>k}
function along(keys,x,p0){let a=p0,at=0;for(let [t1,p,e] of keys){if(x<t1){mix(now,a,p,PACE[e](clamp01((x-at)/(t1-at))),.045);return true}a=p;at=t1}mix(now,a,a,1);return false}
function castPose(){let c=cast,A=ACTS[c.form]||ACTS.fire
if(c.on){along(A.on,1-c.left/SPELL.charge,from);c.was=true;return}
if(c.was===true&&c.after>=9){c.was='drop';copy(from,now);c.drop=0} // iptal: bulunduğu yerden duruşa döner
if(c.after<A.off.at(-1)[0])along(A.off,c.after,A.on.at(-1)[1])
else if(c.was=='drop'&&c.drop<.22)mix(now,from,REST,ease(c.drop/.22),.03);else{copy(now,REST);let s=sin(t*1.7);now.n[1]+=.005*s;now.n[7]+=.9*s;now.n[19]+=.6*s;now.hand.y+=.006*s;now.n[10]+=.008*sin(t*1.7-.7)}
// sol el: büyülerde kahramanın yönüne göre ya da asanın üstünde durur
if(now.own>0){torsoOf(now);let q=X.copy(now.left).add(pC);if(now.two>0)q.lerp(Y.copy(pH).addScaledVector(now.dir,now.off),now.two);q.sub(pC).applyQuaternion(cq.copy(qCh).invert());now.n[9]+=(q.x-now.n[9])*now.own;now.n[10]+=(q.y-now.n[10])*now.own;now.n[11]+=(q.z-now.n[11])*now.own}}
// koşarken yalnız asayı taşıyan kol hesaplanır, gövde ve sol kol koşu klibindedir
const inv=new T.Matrix4,mt=new T.Matrix4,c0=new V,qk=new T.Quaternion,sc=new V,sh=new V,hd=new V,cq=new T.Quaternion,X=new V,Y=new V,Z=new V
function carry(k){if(k<.01)return;let b=rig.b;hero.updateMatrixWorld(true);inv.copy(rig.root.matrixWorld).invert();mt.multiplyMatrices(inv,b.spine_03.matrixWorld).decompose(c0,qk,sc)
let beat=sin(runPh*2*pi);cq.copy(qk).multiply(b.clavicle_r.quaternion);sh.copy(b.upperarm_r.home).applyQuaternion(cq).add(X.copy(b.clavicle_r.home).applyQuaternion(qk)).add(c0)
hd.set(-.36,-.12+.02*beat,.2+.05*beat).add(c0);pole.set(-.75,-.75,-.35).applyQuaternion(qk);limb('upperarm_r','lowerarm_r','hand_r',sh,hd,BACK_Z);let set=(n,p,q)=>b[n].quaternion.slerp(qOut.copy(p).invert().multiply(q),k);set('upperarm_r',cq,qW1);set('lowerarm_r',qW1,qW2)
Z.set(-.12,.8,.58+.06*beat).normalize();X.copy(hd).sub(sh).normalize().add(Y.set(0,0,.6));Y.copy(X).addScaledVector(Z,-X.dot(Z)).normalize().negate();X.crossVectors(Y,Z);cq.setFromRotationMatrix(mt.makeBasis(X,Y,Z));set('hand_r',qW2,cq)}
// --- asa: gövdesi hafif kıvrık ağaç, başında köz taşını tutan üç pençe
let staff=null,gem=null,robe=null,tipMark=null
const TIP=1.02 // elin tuttuğu yerden asanın ucuna (iskelet ölçüsü)
function makeStaff(){staff=new T.Group;let wood=new T.MeshStandardMaterial({color:0x4a2d1c,roughness:.78}),brass_=new T.MeshStandardMaterial({color:0xb98438,roughness:.34,metalness:.75,envMap:forgeEnv??=forgeSky(),envMapIntensity:1.1})
let tube=(pts,r,m,seg=20,ends=1)=>{let c=new T.CatmullRomCurve3(pts.map(p=>new V(...p))),g=new T.TubeGeometry(c,seg,r,LITE?6:8,false),p=g.attributes.position,q=new V;for(let i=0;i<=seg;i++){c.getPointAt(i/seg,q);let k=ends<1?1-(1-ends)*(i/seg):1;for(let j=0;j<=(LITE?6:8);j++){let n=i*((LITE?6:8)+1)+j;p.setXYZ(n,q.x+(p.getX(n)-q.x)*k,q.y+(p.getY(n)-q.y)*k,q.z+(p.getZ(n)-q.z)*k)}}g.computeVertexNormals();let o=new T.Mesh(g,m);o.castShadow=true;staff.add(o);return o}
tube([[0,-.92,0],[.012,-.45,.006],[-.006,0,0],[.008,.42,-.006],[0,.82,0]],.02,wood,24)
for(let [y,r,h] of [[-.9,.028,.07],[-.13,.026,.02],[.15,.026,.02],[.74,.031,.035],[.81,.036,.05]]){let o=new T.Mesh(new T.CylinderGeometry(r,r*.9,h,12),brass_);o.position.y=y;o.castShadow=true;staff.add(o)}
for(let i=0;i<3;i++){let a=i/3*2*pi,x=cos(a),z=sin(a);tube([[x*.02,.82,z*.02],[x*.095,.89,z*.095],[x*.115,1,z*.115],[x*.055,1.13,z*.055]],.017,brass_,14,.25)}
gem=new T.Mesh(new T.OctahedronGeometry(.055,LITE?0:1),new T.MeshStandardMaterial({color:0x5a1206,emissive:0xff4a12,emissiveIntensity:.8,roughness:.25,flatShading:true}));gem.scale.y=1.35;gem.position.y=TIP;staff.add(gem)
staff.position.copy(PALM);staff.rotation.x=pi/2;rig.b.hand_r.add(staff)}
const tipOf=o=>staff.localToWorld(o.set(0,TIP,0))
// --- cübbe: belden bileğe inen etek, bacakların dışında kalacak biçimde her karede açılır ve biraz geriden gelir
const RC=LITE?20:28,RR=9,HEM=.13,WAIST=1.03,cloth=()=>{let c=document.createElement('canvas');c.width=512;c.height=256;let g=c.getContext('2d'),s=5,q=()=>(s=s*16807%2147483647)/2147483647,f=g.createLinearGradient(0,0,0,256);f.addColorStop(0,'#2b2348');f.addColorStop(.7,'#221b3c');f.addColorStop(1,'#1a1430');g.fillStyle=f;g.fillRect(0,0,512,256)
for(let x=0;x<512;x++){g.fillStyle='rgba(0,0,8,'+(.13+.13*sin(x*.098)+.06*sin(x*.27))+')';g.fillRect(x,0,1,256)}for(let i=0;i<1800;i++){g.fillStyle=q()>.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.1)';g.fillRect(q()*512,q()*256,1,5+q()*18)}
g.fillStyle='#a8702a';g.fillRect(0,226,512,6);g.fillRect(0,243,512,3);g.fillStyle='#8c3a1c';g.fillRect(0,233,512,9);g.fillStyle='#d09a48';for(let x=0;x<512;x+=32){g.beginPath();g.moveTo(x+16,232);g.lineTo(x+22,237.5);g.lineTo(x+16,243);g.lineTo(x+10,237.5);g.fill()}
let x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.wrapS=T.RepeatWrapping;x.anisotropy=4;return x}
let robeMat=null,trimMat=null,skirt=null,rad=null,vel=null,warm=true;const extra=[]
function makeRobe(){robeMat=new T.MeshStandardMaterial({map:cloth(),roughness:.86,side:T.DoubleSide,emissive:0});trimMat=new T.MeshStandardMaterial({color:0xb07a34,roughness:.4,metalness:.6,envMap:forgeEnv,envMapIntensity:.9})
let g=new T.BufferGeometry,uv=[],ix=[];for(let j=0;j<RR;j++)for(let i=0;i<=RC;i++){uv.push(i/RC*2,1-j/(RR-1));if(i<RC&&j<RR-1){let a=j*(RC+1)+i;ix.push(a,a+RC+1,a+1,a+1,a+RC+1,a+RC+2)}}
g.setAttribute('position',new T.BufferAttribute(new Float32Array(RR*(RC+1)*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);skirt=new T.Mesh(g,robeMat);skirt.frustumCulled=false;skirt.castShadow=true;rig.root.add(skirt);rad=new Float32Array(RR*RC);vel=new Float32Array(RR*RC);extra.push(skirt)
// dinlenme duruşunun ölçüsüyle kurulup kemiğe bağlanan parçalar
let pin=(bone,geo,m)=>{let o=new T.Mesh(geo,m),i=rig.bones.indexOf(rig.b[bone]);geo.applyMatrix4(rig.skel.boneInverses[i]);o.castShadow=true;o.frustumCulled=false;rig.b[bone].add(o);extra.push(o);return o},lathe=(l,n=24)=>new T.LatheGeometry(l.map(p=>new T.Vector2(...p)),n)
let plain=robeMat.clone();plain.map=null;plain.color.set(0x241c40);robe={plain}
let cape_=lathe([[.105,1.585],[.13,1.55],[.2,1.49],[.255,1.41],[.275,1.32]]);cape_.scale(1,1,.8);cape_.translate(0,0,-.015);pin('spine_03',cape_,plain)
let hem=new T.TorusGeometry(.275,.011,6,28).rotateX(pi/2).scale(1,1,.8).translate(0,1.32,-.015);pin('spine_03',hem,trimMat)
let belt=new T.CylinderGeometry(.178,.186,.07,24,1,true).scale(1,1,.82).translate(0,WAIST+.03,0);belt.computeVertexNormals();trimMat.side=T.DoubleSide;pin('pelvis',belt,trimMat)
// geniş kol ağızları
for(let s of ['_l','_r']){let a=rig.b['lowerarm'+s],b=rig.b['hand'+s],p0=new V().setFromMatrixPosition(mt.copy(rig.skel.boneInverses[rig.bones.indexOf(a)]).invert()),p1=new V().setFromMatrixPosition(mt.copy(rig.skel.boneInverses[rig.bones.indexOf(b)]).invert()),d=p1.clone().sub(p0),L=d.length(),q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize())
let g1=lathe([[.062,-.04],[.066,L*.3],[.082,L*.72],[.108,L*1.0]],16),g2=new T.TorusGeometry(.108,.008,6,20).rotateX(pi/2).translate(0,L,0);for(let [g,m] of [[g1,plain],[g2,trimMat]]){g.applyQuaternion(q);g.translate(p0.x,p0.y,p0.z);pin('lowerarm'+s,g,m)}}}
const kn=[new V,new V],an=[new V,new V],hip=new V
function drape(dt){let b=rig.b,at=(n,o)=>o.setFromMatrixPosition(mt.multiplyMatrices(inv,b[n].matrixWorld));hero.updateMatrixWorld(true);inv.copy(rig.root.matrixWorld).invert();at('pelvis',hip);at('calf_l',kn[0]);at('calf_r',kn[1]);at('foot_l',an[0]);at('foot_r',an[1])
let th=[at('thigh_l',new V),at('thigh_r',new V)],p=skirt.geometry.attributes.position,top=hip.y+(WAIST-.93),bot=HEM+Math.max(0,Math.min(an[0].y,an[1].y)-.1)*.7,mx=(an[0].x+an[1].x)/2,mz=(an[0].z+an[1].z)/2,run=clamp01(gait)
for(let j=0;j<RR;j++){let f=j/(RR-1),y=top+(bot-top)*f,cx=hip.x+(mx-hip.x)*f*.75,cz=hip.z+(mz-hip.z)*f*.75-.05*run*f
for(let i=0;i<RC;i++){let a=i/RC*2*pi,c=cos(a),s=sin(a),r=(.172+.15*f**.85)*(1-.17*Math.abs(s)*(1-f))+.012*sin(a*9+1)*f
for(let l=0;l<2;l++){let up=y>kn[l].y,A=up?th[l]:kn[l],B=up?kn[l]:an[l],q=clamp01((A.y-y)/Math.max(.02,A.y-B.y)),x=A.x+(B.x-A.x)*q-cx,z=A.z+(B.z-A.z)*q-cz+(up?0:.02),al=x*c+z*s,cr=Math.abs(x*s-z*c),need=(up?.115+.02*q:.135+.045*q);if(cr<need*1.9)r=Math.max(r,al+need*Math.sqrt(Math.max(0,1-(cr/(need*1.9))**2)))}
r+=(.02*sin(t*2.1+a*2)+.06*run*(s<0?1:.15)*(1+.5*sin(t*11+a*3)))*f*f;let k=j*RC+i;if(warm){rad[k]=r;vel[k]=0}else if(r>rad[k]){let e=1-Math.exp(-dt*45);rad[k]+=(r-rad[k])*e;vel[k]=0}else{let e=1-Math.exp(-dt*(11-4*f));rad[k]+=(r-rad[k])*e}
p.setXYZ(j*(RC+1)+i,cx+c*rad[k],y,cz+s*rad[k])}let n=j*(RC+1);p.setXYZ(n+RC,p.getX(n),p.getY(n),p.getZ(n))}
warm=false;p.needsUpdate=true;skirt.geometry.computeVertexNormals();let N=skirt.geometry.attributes.normal;for(let j=0;j<RR;j++){let a=j*(RC+1),b=a+RC,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}N.needsUpdate=true}
// --- kıyafet: iskelet ve yüz ortaktır, savaşçının zırhı, silahı, kalkanı ve pelerini gizlenir
const DYE={r_hood:0x32295a,p_body:0x2c2450,p_arms:0x2c2450,r_feet:0x3a2418},tint={}
{let wear0=wearHero;wearHero=()=>{for(let k in tint)rig.parts[k].material=rig.parts[k].userData.own;wear0();if(!rig)return;let on=live(),robe_=robed()&&!D.role,hood=wears(HELM,'baslik')&&!D.role
if((on||robe_)&&!staff){makeStaff();makeRobe();if(mood)shade()}
if(staff)staff.visible=on;for(let o of extra)o.visible=robe_
let dyed=k=>k=='r_hood'?hood:robe_;for(let k in tint){let m=rig.parts[k];m.material=dyed(k)?tint[k]:m.userData.own}
if(on)for(let b of Object.values(BLADES))if(b.o)b.o.visible=false;if(on&&scythe)scythe.visible=false
for(let k in DYE)if(dyed(k)&&!tint[k]){let m=rig.parts[k];m.userData.own=m.material;let c=dyeable(new T.MeshStandardMaterial({map:m.material.map,roughness:.85}));tint[k]=c;m.material=c}
for(let k in tint){let c=tint[k];c.userData.dye.value.set(DYE[k]).multiplyScalar(1.7);c.userData.mix.value=.94;c.metalness=0;c.roughness=.85;c.emissive.set(0)}
if(!robe_)return
for(let k in rig.parts)if(!/^(skin_head|skin_neck|eyes|hair_\w+|r_hood)$/.test(k))rig.parts[k].visible=k in DYE||k=='skin_hand'}}
// --- her karede duruş
{let pose0=poseHero;poseHero=m=>{pose0(m);if(D.role||!staff)return;let dt=Math.min(.1,Math.max(0,t-seen));seen=t;if(!live()){if(robed())drape(dt);return}if(cast.was=='drop')cast.drop+=dt
let busy=dash>0||spin>0,want=busy?0:1-clamp01(gait*1.7);w+=(want-w)*(1-Math.exp(-dt*(want<w?22:14)));if(want>.99&&w>.985)w=1
castPose();lockFeet(now,dt,m||gait>.35||busy);if(w>.01)solvePose(now,w,1);carryK=1-w;carry(carryK);if(robed())drape(dt)}}
{let pic0=gearPicture;gearPicture=()=>{if(staff){w=1;warm=true}pic0();warm=true}}
// --- atış. Şarj sırasında kahraman yerinden oynarsa iptal olur
const speedy=()=>Math.max(1,haste()),still=()=>!vector().length()&&!dest&&dash<=0&&spin<=0
let sayAs=null // taslak büyünün şarj sesi ve hızı
function cancel(){if(!cast.on)return;cast.on=false;if(cast.sk)cd[cast.sk]=.25;cast.sk=0;cast.after=9;cd[0]=SPELL.retry;spellHush(cast.say)}
const near=e=>e&&en.includes(e)&&dist(e)<SPELL.range&&clearShot(P,e.position)
function begin_(w){if(!near(w))w=near(nearest())?nearest():null;if(!w||!still()||cd[0]>0||cast.on||!panel.hidden&&!afk||!live())return
walk(hero,w.position,0);copy(from,now);Object.assign(cast,{on:true,left:SPELL.charge,e:w,seed:rand()*6,ember:0,spell:null,form:0,slow:1,sk:0});SPELL.el='fire';cast.say=sayAs?sayAs[0]:'charge';spellSay(cast.say,speedy()*(sayAs?sayAs[1]:1));cd[0]=SPELL.every/speedy();tapAt=-9;combatTime=t}
const midOf=e=>new V(e.position.x+(e.foot?.x||0),(e.b?1.35:.85)*Math.max(1,e.scale.y*.85),e.position.z+(e.foot?.z||0))
function launch(){cast.on=false;cast.after=0;if(!near(cast.e))cast.e=near(nearest())?nearest():null;hero.updateMatrixWorld(true);tipOf(cast.tip)
let e=cast.e;engage(e);let to=e?midOf(e):cast.tip.clone().add(new V(sin(hero.rotation.y),0,cos(hero.rotation.y)).multiplyScalar(5)),dir=to.clone().sub(cast.tip).normalize()
if(cast.spell){let s=cast.spell;cast.spell=null;cast.sk=0;spellHush(cast.say,.03);return s(e,to,dir)}
bolts.push({at:cast.tip.clone(),e,to,dir,age:0,gone:0,seed:rand()*9,wisp:0,ember:0});spellFx?.cast(cast.tip,dir);spellHush(cast.say,.03);spellSay('cast');spellSay('fly')}
// top hedefi izler; hedef yolda ölürse son yerine kadar gider
function fly(d){for(let b of bolts.slice()){b.age+=d;if(b.e&&en.includes(b.e))b.to=midOf(b.e);let v=b.to.clone().sub(b.at),l=v.length(),go=SPELL.speed*d;if(l>1e-4)b.dir.copy(v.divideScalar(l))
if(l>go+.25){b.at.addScaledVector(b.dir,go);b.gone+=go;continue}
bolts.splice(bolts.indexOf(b),1);if(b.e&&en.includes(b.e)){spellHit(b)}}}
{let update0=update,go0=go,attack0=attack,ult0=ultimate,afk0=afkPick,burn0=burnBlade
update=d=>{if(!live()){cast.want=0;if(cast.on||bolts.length){cast.on=false;bolts.length=0}return update0(d)}
let x=P.x,z=P.z,fire=false;if(cast.on){if(!still())cancel();else{cast.left-=d*speedy()*cast.slow;if(cast.left<=d*.5){cast.left=0;fire=true}if(near(cast.e))walk(hero,cast.e.position,0)}}else if(cast.after<9)cast.after+=d*(ACTS[cast.form]?1:speedy()) // büyülerin etkisi gerçek saniyeyle işler, hareket de onu izler
fly(d);update0(d);if(cast.on&&Math.hypot(P.x-x,P.z-z)>.012)return cancel();if(fire&&cast.on)launch()
if(cast.want&&!cast.on&&cd[0]<=.02){let i=cast.want;cast.want=0;attack(i)}}
go=(...a)=>{cast.on=false;cast.want=cast.sk=0;cast.after=9;bolts.length=0;spellFx?.rest();return go0(...a)}
// beceri: süren ateş topunun şarjını keser, süren büyüyü bekler
const conjure=i=>{if(!panel.hidden&&!afk||dash>0||spin>0||cd[i]>0)return;if(i!=7&&!open_(i)){if(!afk)toast(SK[i].n+' '+SK[i].lv+'. seviyede açılır');return}
if(cast.on&&cast.sk||!cast.on&&cast.form&&cd[0]>.1){if(!afk)cast.want=i;return}if(!near(target)&&!near(nearest())){if(!afk)toast('Yakında hedef yok');return}if(!still()){if(!afk)toast('Büyü yapmak için dur');return}
if(cast.on)cancel();let Q=SPELL.skill[i],c0=cd[0];cd[0]=0;if(!spellCast(i,Q)){cd[0]=c0;return}
cast.sk=i;cd[i]=cdOf(i);cd[0]=SPELL.charge/cast.slow/speedy()+Q.rest;started=true}
attack=i=>{if(!isMage())return attack0(i);if(i==1||i==3){if(i==1&&cd[1]<=0)cancel();return attack0(i)}if(i)return conjure(i);begin_(target||nearest())}
ultimate=()=>{if(!isMage())return ult0();if(!panel.hidden&&!afk)return;if(D.lv<30){toast('Meteor 30. seviyede açılır');return}if(cd[7]>0){toast('Meteor hazır değil · '+Math.ceil(cd[7])+' sn');return}conjure(7)}
// AFK: Ayaz Çemberi'ni düşman dibine girince, Mezar'ı dolu canlıya ve bossa kullanır
afkPick=()=>{if(!isMage())return afk0();let w=nearest();return gm&&!dummySkill?0:D.bar.find(i=>i>1&&open_(i)&&!cd[i]&&w&&(i!=5||rage<1&&(w.b||dist(w)<3.9))&&(i!=6||w.b||w.mini||w.hp/w.max>.4)&&(i==4||i==5||!(w.iced>t)))||0}
burnBlade=s=>{burn0(s);if(!live()||!staff)return;bladeFire.visible=bladeSparks.visible=bladeGlow.visible=false;let l=spellFx?.tipLight,k=l?l.k:0;bladeLight.decay=1.7;bladeLight.color.setHex(spellLook().hex);bladeLight.position.copy(l?l.at:P);if(k){bladeLight.position.x+=(P.x-l.at.x)*.12;bladeLight.position.z+=(P.z-l.at.z)*.12}bladeLight.intensity=LITE?0:k
// telefonda gerçek ışık yok: cübbe ve yüz ateşin rengine ısınır
if(LITE){let h=Math.min(1.4,k/SPELL.light.charge)*SPELL.light.face,c=spellLook().edge;for(let m of [robeMat,robe.plain,...Object.values(tint)])m.emissive.setRGB(c[0]*h*.045,c[1]*h*.05,c[2]*h*.05);for(let n of ['skin_head','hair_beard']){let m=rig.parts[n].material;m.emissive.setRGB(.2*h,.065*h,.01*h)}}
gem.material.emissive.setHex(spellLook().gem||0xff4a12);gem.material.emissiveIntensity=.7+.25*sin(t*2.6)+3*Math.min(1,k/SPELL.light.charge)}}
fxMore.push(d=>{if(!spellFx)return;if(!live()||!staff){if(spellFx.pops.length+spellFx.wisps.length+spellFx.gobs.length){cast.shown=true;return spellFx.draw(d,{tip:P,left:null,after:99,seed:0,ember:0},[])}if(cast.shown){cast.shown=false;spellFx.rest();for(let n of ['skin_head','hair_beard'])rig?.parts[n].material.emissive.set(0)}return}cast.shown=true;hero.updateMatrixWorld(true);tipOf(cast.tip)
spellFx.draw(d,{tip:cast.tip,left:cast.on?cast.left:null,after:cast.after,seed:cast.seed,get ember(){return cast.ember},set ember(v){cast.ember=v}},bolts)})
// GM menüsündeki sınıf seçimi; düğmeleri kukla.js'in menüsünün başındadır
globalThis.classMenu=b=>armMenu(b)+b('5 yanan düşman (FPS)','spellBurnTest()')+(globalThis.DRAFTS?'<h2>Büyüler (deneme)</h2>'+Object.keys(DRAFTS).map(k=>b(DRAFTS[k].n,"draftShow('"+k+"')")).join(''):'')
// taslak büyü: aynı şarjla başlar, atış anında topun yerine spell çalışır
const CHARGE={fire:'charge',ice:'iceC',bolt:'boltC',earth:'earthC'}
globalThis.draftCast=(el,form,slow,spell)=>{sayAs=[CHARGE[el],slow];try{begin_(target||nearest())}finally{sayAs=null}if(cast.on&&!cast.spell)Object.assign(cast,{spell,form,slow}),SPELL.el=el;return cast.on}
if(rig)wearHero()})()
