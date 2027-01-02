// Yay: model, kirişin gerilmesi, atış duruşları, uçan ve saplanıp kalan oklar, yayın becerileri ve sesleri. Değerler okcuayar.js'te.
// 1. elde yay varken çalışır (silah.js); kılıcın ve asanın hiçbir hesabına dokunmaz.
const bow={on:false,left:0,len:1,e:null,form:'duz',after:9,busy:0,want:0,arrows:[]}
;(()=>{const F=fxKit,live=()=>!!rig&&isBow()&&!D.role,rr=(a,b)=>a+rand()*(b-a),dim=()=>F?.calm()?HIT.calm.line:1,mul=(a,k)=>a.map(x=>x*k)
// --- sesler: yay ilk takılınca iner. ElevenLabs ile üretilip karıştırıldı.
// draw: kirişin gıcırtısı, shot: kirişin çınlaması ve yay kollarının vuruşu, heavy: Son Nefes'in atışı, fly: okun ıslığı, flesh/bone/metal/ground: saplanma, nock: okun kirişe takılması
const BANK={draw:[5956,5956,5956],shot:[4702,4702,4702],heavy:[7210,7210,7210],fly:[4075,4075,4075],flesh:[4389,4389,4389,4389],bone:[4389,4389,4389],metal:[4702,4702,4702],ground:[4389,4389,4389],nock:[3448,3448,3448],rain:[18495,18495]},now_={};let asked=0
for(let n of ['shot','heavy','flesh','bone','metal','ground'])PUNCH.add('o_'+n)
async function bank(){if(!sound||asked>Date.now())return;asked=1/0;try{let r=await fetch('ok.bin?v=1');if(!r.ok)throw Error(r.status);let all=await r.arrayBuffer(),at=0;for(let n in BANK){let l=[];BANK[n].forEach((size,i)=>{let part=all.slice(at,at+=size);new Promise((ok,no)=>sound.decodeAudioData(part,ok,no)).then(b=>{l[i]=b;if(!PUNCH.has('o_'+n))b.lead=0;SOUNDS['o_'+n]=l}).catch(()=>{})})}}catch(e){asked=Date.now()+15000;console.warn('yay sesi',e)}}
const say=(n,speed=1,loud=1,gap=.03)=>{globalThis.bowLog?.push([n,t,speed,loud]);return now_[n]=play('o_'+n,gap,BOW.snd[n]*loud,speed)}
const hush=(n,fade=.05)=>{let v=now_[n];now_[n]=null;if(v&&sound)try{let a=sound.currentTime;v.g.gain.cancelScheduledValues(a);v.g.gain.setTargetAtTime(0,a,fade/3);v.s.stop(a+fade*2)}catch{}}
// --- modeller (iskelet ölçüsü). Yay: y yukarı, z hedefe doğru; kabza sol elin içindedir
const BRACE=.15,PULL=.5,RACK=.05,TIP0=[.585,-.15],TIP1=[.5,-.29],LONG=.76 // kirişin dinlenme uzaklığı, tam geriliş, okun kabzadan yüksekliği, kirişin bağlandığı uçlar, okun boyu
const limbPts=d=>{let a=[[0,.012],[.1,.03],[.25,.022],[.4,-.05],[.52,-.128],[.585,-.15],[.625,-.115]],b=[[0,.012],[.1,.028],[.245,-.004],[.375,-.11],[.455,-.222],[.5,-.29],[.54,-.3]];return a.map((p,i)=>new V(0,p[0]+(b[i][0]-p[0])*d,p[1]+(b[i][1]-p[1])*d))}
function limbGeo(d,s){let c=new T.CatmullRomCurve3(limbPts(d)),N_=LITE?16:26,M=8,pos=[],ix=[],p=new V,g=new V
for(let i=0;i<=N_;i++){let u=i/N_;c.getPoint(u,p);c.getTangent(u,g);let w=(.0165-.0085*u)*(u<.12?1.15:1),h=.0125-.007*u;for(let j=0;j<M;j++){let a=j/M*2*pi,x=cos(a)*w,q=sin(a)*h;pos.push(x,(p.y-g.z*q)*s,p.z+g.y*q)}if(i<N_)for(let j=0;j<M;j++){let a=i*M+j,b=i*M+(j+1)%M;s>0?ix.push(a,b,a+M,b,b+M,a+M):ix.push(a,a+M,b,b,a+M,b+M)}}
let o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setIndex(ix);o.computeVertexNormals();return o}
let bowO=null,held=null,strA=null,strB=null,limbs=[],trims=[],quiver=null,book=null,woodTex=null
const std=(c,rough=.7,metal=0)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,...metal?{envMap:forgeEnv??=forgeSky(),envMapIntensity:1}:{}})
function grain(a,b,w=64,h=256){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=i%2?b:'rgba(255,220,170,.06)';g.fillRect(rand()*w,rand()*h,1+rand()*1.5,20+rand()*70)}let x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;return x}
// ok: ucu sıfırda, gövdesi −z yönünde uzanır. Renkler noktaların kendisindedir; böylece bütün oklar tek çizimdir
function arrowGeo(){let pos=[],nor=[],col=[],add=(g,c)=>{let q=g.index?g.toNonIndexed():g;pos.push(...q.attributes.position.array);nor.push(...q.attributes.normal.array);let k=new T.Color(c);for(let i=0;i<q.attributes.position.count;i++)col.push(k.r,k.g,k.b)}
let L=LONG,rod=(r0,r1,a,b,c,n=6)=>add(new T.CylinderGeometry(r1,r0,b-a,n).rotateX(pi/2).translate(0,0,(a+b)/2),c)
rod(.0068,.0068,-L+.01,-.05,0x8a623a);rod(.0095,.0095,-L,-L+.02,0xd8c8a8);rod(.0085,.0085,-.085,-.05,0x3a2a1c)
let head=new T.ConeGeometry(.021,.085,4).rotateX(pi/2);head.scale(1,.42,1);head.translate(0,0,-.0425);head.computeVertexNormals();add(head,0xaab2ba)
for(let i=0;i<3;i++){let s=new T.BufferGeometry,a=-L+.025,b=-L+.165,r=.036;s.setAttribute('position',new T.Float32BufferAttribute([0,.006,b,0,r,a+.045,0,r*.95,a,0,.006,b,0,r*.95,a,0,.006,a],3));s.computeVertexNormals();s.rotateZ(i*2*pi/3+.5);add(s,i?0xe6ddc8:0xa8231c)}
let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g}
const arrowG=arrowGeo(),arrowM=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide})
function makeBow(){woodTex=grain('#7a4a26','rgba(40,18,6,.28)');bowO=new T.Group;let wood=new T.MeshStandardMaterial({color:0x9a6236,roughness:.5}),wrap=std(0x3a2216,.9),gold_=std(0xc08a3c,.35,.75)
for(let s of [1,-1]){let g=limbGeo(0,s),h=limbGeo(1,s);g.morphAttributes.position=[h.attributes.position];g.morphAttributes.normal=[h.attributes.normal];let o=new T.Mesh(g,wood);o.castShadow=true;o.frustumCulled=false;bowO.add(o);limbs.push(o)
for(let [y,z,r] of [[.085,.026,.02],[.2,.027,.0185]]){let o=new T.Mesh(new T.CylinderGeometry(r,r,.016,10),gold_);o.scale.z=.85;o.position.set(0,y*s,z);o.rotation.x=(y>.1?-.05:.1)*s;bowO.add(o);trims.push(o)}}
let grip=new T.Mesh(new T.CylinderGeometry(.021,.021,.15,10),wrap);grip.scale.z=1.1;grip.position.z=.014;grip.castShadow=true;bowO.add(grip)
let sm=new T.MeshBasicMaterial({color:0xd9cdb0});strA=new T.Mesh(new T.CylinderGeometry(.0034,.0034,1,5).translate(0,.5,0),sm);strB=strA.clone();strA.frustumCulled=strB.frustumCulled=false;bowO.add(strA,strB);bowO.gold=gold_
bowO.position.copy(PALM_L);bowO.rotation.x=pi/2;rig.b.hand_l.add(bowO);held=new T.Mesh(arrowG,arrowM);held.castShadow=true;held.frustumCulled=false;bowO.add(held);string(BRACE)}
const UPY=new V(0,1,0),sv=new V,sd=new V
// kiriş iki uçtan okun gezine iner; kollar gerilişle bükülür
function string(z,d=0,y=RACK){let y0=TIP0[0]+(TIP1[0]-TIP0[0])*d,z0=TIP0[1]+(TIP1[1]-TIP0[1])*d;for(let l of limbs)l.morphTargetInfluences[0]=d
for(let [o,s] of [[strA,1],[strB,-1]]){sv.set(0,y0*s,z0);sd.set(0,y,-z).sub(sv);let l=sd.length();o.position.copy(sv);o.quaternion.setFromUnitVectors(UPY,sd.divideScalar(l));o.scale.set(1,l,1)}}
// dinlenme duruşunun ölçüsüyle kurulup kemiğe bağlanır
const pin=(bone,o)=>{let box=new T.Group,i=rig.bones.indexOf(rig.b[bone]);box.matrixAutoUpdate=false;box.matrix.copy(rig.skel.boneInverses[i]);box.add(o);rig.b[bone].add(box);return box}
function makeQuiver(){let o=new T.Group,hide=new T.MeshStandardMaterial({map:grain('#6b3f24','rgba(20,8,2,.3)'),roughness:.75}),dark=std(0x2e1a10,.85),gold_=std(0xb98438,.4,.7)
let body=new T.Mesh(new T.CylinderGeometry(.066,.05,.44,14,1,true),hide);hide.side=T.DoubleSide;body.castShadow=true;o.add(body);for(let [y,r] of [[.215,.069],[.07,.0635],[-.2,.0525]]){let b=new T.Mesh(new T.TorusGeometry(r,.0075,6,18).rotateX(pi/2),y>.2||y<0?gold_:dark);b.position.y=y;o.add(b)}
let cap=new T.Mesh(new T.CircleGeometry(.05,14).rotateX(pi/2),dark);cap.position.y=-.215;o.add(cap)
for(let i=0;i<7;i++){let a=i*2.4,r=i?.036:0,q=new T.Mesh(arrowG,arrowM);q.scale.setScalar(.72);q.rotation.x=pi/2;q.rotation.z=a;let box=new T.Group;box.add(q);box.position.set(cos(a)*r,-.2+rand()*.03,sin(a)*r);box.rotation.set(sin(a)*.05,0,-cos(a)*.05);q.castShadow=i<3;o.add(box)}
o.position.set(-.03,1.3,-.235);o.rotation.set(.1,0,.42)
let all=new T.Group,c=new T.CatmullRomCurve3([[-.1,1.47,-.17],[-.15,1.53,-.03],[-.12,1.47,.115],[.02,1.3,.165],[.14,1.14,.125],[.19,1.08,0],[.12,1.1,-.15],[.03,1.16,-.2]].map(p=>new V(...p))),s=new T.TubeGeometry(c,40,.014,5);let band=new T.Mesh(s,dark);all.add(o,band);all.band=band;quiver=pin('spine_03',all);quiver.band=band}
// büyü kitabı sol kalçada asılı durur
function makeBook(){let o=new T.Group,skin=std(0x35204f,.7),gold_=std(0xc08a3c,.35,.75),page=std(0xd9c9a2,.9),b=(m,x,y,z,a,c,d)=>{let q=new T.Mesh(new T.BoxGeometry(a,c,d),m);q.position.set(x,y,z);q.castShadow=true;o.add(q);return q}
b(page,0,0,0,.034,.2,.145);b(skin,.022,0,0,.01,.22,.165);b(skin,-.022,0,0,.01,.22,.165);b(skin,0,0,-.08,.05,.22,.012)
for(let y of [-1,1])for(let z of [-1,1])b(gold_,.0285,y*.088,z*.062,.006,.042,.038);b(gold_,0,.03,.083,.054,.03,.006)
let gem=new T.Mesh(new T.OctahedronGeometry(.026,0),new T.MeshStandardMaterial({color:0x5a1206,emissive:0xff4a12,emissiveIntensity:1.1,roughness:.3,flatShading:true}));gem.scale.x=.5;gem.position.x=.03;o.add(gem);let ring_=new T.Mesh(new T.TorusGeometry(.034,.005,6,18).rotateY(pi/2),gold_);ring_.position.x=.028;o.add(ring_)
o.position.set(.235,.88,.03);o.rotation.set(.12,0,.12);book=pin('pelvis',o)}
{let wear0=wearHero;wearHero=()=>{wear0();if(!rig)return;let on=live(),q=wears(3,'sadak')&&!D.role,k=wears(3,'kitap')&&!D.role;if(on&&!bowO){makeBow();if(mood)shade()}if(q&&!quiver){makeQuiver();if(mood)shade()}if(k&&!book){makeBook();if(mood)shade()}
if(bowO){bowO.visible=on;if(on){let w=D.gear[0],c=new T.Color(inkOf(w));bowO.gold.color.set(0xc08a3c).lerp(c,w.set?.55:.15);bowO.gold.emissive.copy(c).multiplyScalar(w.set?.16+.1*rankOf(w):0)}}
if(quiver){quiver.visible=q;let plate=D.gear[VEST]?.set&&!D.gear[VEST].w,cape_=plate;quiver.band.visible=!plate;quiver.children[0].children[0].position.z=plate?-.3:-.235}if(book)book.visible=k}}
// --- duruşlar. b: kalça x y z, dönüş/eğim/yatış, bel dönüş/eğim/yatış, sol/sağ topuk, sağ ayak yönü. L, R: bileklerin göğse göre yeri (kahramanın yönünde), A: okun yönü, U: yayın yukarısı, RA/RU: boştaki sağ elin yönü
// s: sağ el kirişte, d: geriliş, h: elde ok var, aim: ok hedefe döner. Gövde geriye yatmaz, kollar çalışır
const P0=(b,o)=>{let q={L:[.16,-.2,.4],A:[-.3,-.62,.72],U:[-.45,.8,.3],R:[-.3,-.2,.2],RA:[0,-1,.2],RU:[0,.2,1],s:1,d:0,h:1,aim:0,f:[.07,0,.17,-.15,0,-.2],...o};for(let k of ['L','A','U','R','RA','RU'])q[k]=new V(...q[k]);q.n=[...b.slice(0,9),0,0,0,...b.slice(9),b[6],b[7],b[8],b[6],b[7],b[8]];return q}
const WIDE=[.09,0,.26,-.16,0,-.28],STEP=[.1,0,.34,-.17,0,-.3],KNEE=[.12,0,.3,-.12,0,-.4]
const REST=P0([.01,-.05,-.02, -22,2,0, -14,5,0, 0,8,-40])
const D1=P0([0,-.07,-.03, -34,0,0, -26,0,0, 0,8,-52],{L:[0,.1,.56],A:[0,0,1],U:[.12,1,0],d:.12,aim:1,f:WIDE})
const D2=P0([.01,-.08,-.03, -40,0,0, -34,-1,0, 0,10,-56],{L:[-.01,.1,.64],A:[0,0,1],U:[.08,1,0],d:1,aim:1,f:WIDE})
const S1=P0([.02,-.08,0, -40,0,0, -38,0,0, 0,14,-56],{L:[.0,.09,.67],A:[0,-.1,1],U:[.1,1,0],R:[-.2,.13,-.24],RA:[.35,.1,.9],RU:[.1,1,0],s:0,h:0,f:WIDE})
const S2=P0([.02,-.07,0, -36,1,0, -32,1,0, 0,12,-52],{L:[.05,.03,.6],A:[-.05,-.3,1],U:[-.05,1,.25],R:[-.16,.33,-.2],RA:[.25,-.9,-.35],RU:[.3,.35,-.8],s:0,h:0,f:WIDE})
const S3=P0([.01,-.06,-.02, -28,2,0, -20,4,0, 0,10,-46],{L:[.1,-.08,.48],A:[-.2,-.4,.9],U:[-.3,.9,.3],R:[-.12,.16,.16],RA:[.1,-.75,.5],RU:[.1,.6,.7],s:0,h:1,f:WIDE})
// Dörtleme: yay yan yatık, yarım gerişler, ayaklar sabit
const Q1=P0([0,-.13,-.02, -34,3,0, -26,3,0, 0,12,-52],{L:[.02,.03,.62],A:[0,0,1],U:[-.75,.75,0],d:.72,aim:1,f:STEP})
const Q2=P0([.01,-.13,.01, -32,4,0, -24,4,0, 0,14,-52],{L:[.03,.03,.64],A:[0,0,1],U:[-.75,.75,0],R:[-.1,.07,.12],RA:[.1,0,1],RU:[-.5,.8,0],s:.3,d:.15,h:0,aim:1,f:STEP})
// Kor Ok: ok önce yere doğru tutuşur, sonra hedefe kalkar
const K1=P0([-.01,-.16,-.06, -38,6,0, -30,8,0, 6,6,-54],{L:[.06,-.16,.56],A:[-.1,-.55,.85],U:[-.3,.85,.4],d:.3,f:STEP})
const K2=P0([.02,-.13,.01, -40,2,0, -34,1,0, 0,16,-56],{L:[-.01,.1,.65],A:[0,0,1],U:[-.28,1,0],d:1,aim:1,f:STEP})
// Ayaz Oku: diz çöker
const A1=P0([0,-.34,-.06, -34,3,0, -26,4,0, 0,48,-40],{L:[.03,-.02,.58],A:[0,-.2,1],U:[.1,1,.2],d:.25,aim:.5,f:KNEE})
const A2=P0([.01,-.4,-.04, -38,2,0, -34,2,0, 0,55,-42],{L:[-.01,.1,.65],A:[0,0,1],U:[.05,1,0],d:1,aim:1,f:KNEE})
// Son Nefes: geniş duruş, uzun ve ağır geriliş
const N1=P0([-.01,-.11,-.05, -38,0,0, -30,2,0, 0,10,-56],{L:[.04,.2,.5],A:[0,.35,1],U:[.1,1,-.3],d:.2,aim:.3,f:STEP})
const N2=P0([.0,-.19,-.05, -44,0,0, -36,0,0, 0,12,-60],{L:[-.01,.1,.66],A:[0,0,1],U:[.03,1,0],d:1.06,aim:1,f:STEP})
const N3=P0([.03,-.16,.05, -42,2,0, -42,1,0, 0,24,-58],{L:[.02,.06,.68],A:[.05,-.22,1],U:[.15,1,.1],R:[-.34,.16,-.3],RA:[-.2,.2,.9],RU:[.1,1,0],s:0,h:0,f:STEP})
// Kara Yağmur: yay göğe döner
const Y1=P0([0,-.14,-.04, -34,2,0, -26,2,0, 0,10,-52],{L:[.06,-.02,.54],A:[0,.1,1],U:[.1,1,0],d:.2,f:STEP})
const Y2=P0([.01,-.09,-.02, -36,-3,0, -30,-7,0, 0,14,-54],{L:[.02,.36,.5],A:[0,.82,.6],U:[.05,.6,-.82],d:1,f:STEP})
const Y3=P0([.02,-.08,0, -36,-2,0, -32,-4,0, 0,16,-54],{L:[.03,.4,.5],A:[0,.75,.66],U:[.05,.66,-.75],R:[-.24,.12,-.16],RA:[.2,.5,.8],RU:[.1,1,-.3],s:0,h:0,f:STEP})
const BACKTO=[[.19,S2,'s'],[.235,S2,'l'],[.33,S3,'s'],[.44,REST,'s']],later_=(a,p)=>[[.045,p,'o'],[a,p,'l'],...BACKTO.map(([x,...k])=>[x+a,...k])]
const ACTS={duz:{on:[[.34,D1,'s'],[.9,D2,'o'],[1,D2,'l']],off:[[.04,S1,'o'],[.1,S1,'l'],...BACKTO]},
dort:{on:[[.5,D1,'s'],[1,Q1,'s']],off:[[.035,Q2,'o'],[.12,Q1,'s'],[.165,Q2,'o'],[.25,Q1,'s'],[.295,Q2,'o'],[.38,Q1,'s'],[.43,S1,'o'],[.5,S1,'l'],[.6,S2,'s'],[.72,S3,'s'],[.86,REST,'s']]},
kor:{on:[[.42,K1,'s'],[.5,K1,'l'],[.92,K2,'o'],[1,K2,'l']],off:later_(.14,S1)},
ayaz:{on:[[.42,A1,'s'],[.92,A2,'o'],[1,A2,'l']],off:[[.04,P0([.02,-.4,-.02, -38,2,0, -36,3,0, 0,56,-42],{...raw(S1),f:KNEE}),'o'],[.26,P0([.02,-.39,-.02, -36,3,0, -32,4,0, 0,54,-42],{...raw(S1),f:KNEE}),'l'],[.5,S3,'s'],[.66,REST,'s']]},
nefes:{on:[[.26,N1,'s'],[.72,N2,'s'],[1,N2,'l']],off:later_(.24,N3)},
yagmur:{on:[[.36,Y1,'s'],[.9,Y2,'o'],[1,Y2,'l']],off:later_(.26,Y3)}}
function raw(p){let o={};for(let k of ['L','A','U','R','RA','RU'])o[k]=p[k].toArray();return{...o,s:p.s,d:p.d,h:p.h,aim:p.aim}}
const VK=['L','A','U','R','RA','RU'],blank=()=>({...P0([0,0,0,0,0,0,0,0,0,0,0,0]),hand:new V(0,0,.3),dir:new V(0,1,0),edge:new V(0,0,1),feet:[0,0,0,0,0,0]}),now=blank(),from=blank()
const copy=(o,a)=>{for(let i=0;i<21;i++)o.n[i]=a.n[i];for(let i=0;i<6;i++)o.f[i]=a.f[i];for(let k of VK)o[k].copy(a[k]);for(let k of ['s','d','h','aim'])o[k]=a[k]}
function mix(a,b,k,lift=.045){for(let i=0;i<21;i++)now.n[i]=a.n[i]+(b.n[i]-a.n[i])*k;for(let i=0;i<2;i++){let q=i*3,far=Math.hypot(b.f[q]-a.f[q],b.f[q+2]-a.f[q+2]);for(let j=0;j<3;j++)now.f[q+j]=a.f[q+j]+(b.f[q+j]-a.f[q+j])*k;now.f[q+1]+=sin(pi*clamp01(k))*lift*Math.min(1,far/.12)}
for(let v of VK)now[v].lerpVectors(a[v],b[v],k);for(let v of ['s','d','aim'])now[v]=a[v]+(b[v]-a[v])*k;now.h=k<1?a.h:b.h}
copy(now,REST);copy(from,REST)
const PACE={o:k=>1-(1-k)**2.4,i:k=>k**2,s:ease,l:k=>k}
function along(keys,x,p0){let a=p0,at=0;for(let [t1,p,e] of keys){if(x<t1){mix(a,p,PACE[e](clamp01((x-at)/(t1-at))));return true}a=p;at=t1}mix(a,a,1);return false}
const endOf=f=>ACTS[f].off.at(-1)[0]
function bowPose(dt){let c=bow,A=ACTS[c.form];if(c.on){along(A.on,1-c.left/c.len,from);c.was=true;return}
if(c.was===true&&c.after>=9){c.was='drop';copy(from,now);c.drop=0}
if(c.after<endOf(c.form)){c.was=false;along(A.off,c.after,A.on.at(-1)[1])}
else if(c.was=='drop'&&c.drop<.22){c.drop+=dt;mix(from,REST,ease(c.drop/.22),.03)}else{c.was=false;copy(now,REST);let s=sin(t*1.7);now.n[1]+=.005*s;now.n[7]+=.9*s;now.n[19]+=.6*s;now.L.y+=.006*s}}
// --- iskelete uygulama: gövdeyi kombo.js çözer, iki kol burada yayın ve kirişin gerçek yerinden hesaplanır
const aA=new V,uA=new V,gr=new V,nk=new V,wl=new V,wr=new V,qB=new T.Quaternion,qR=new T.Quaternion,qS=new T.Quaternion,X=new V,Y=new V,Z=new V,shL=new V,shR=new V,m4=new T.Matrix4,qa=new T.Quaternion,inv=new T.Matrix4,aim_=new V(0,0,1)
// −y parmakların, z başparmağın yönü
function grip(q,fw,up){Y.copy(fw).normalize().negate();Z.copy(up).addScaledVector(Y,-up.dot(Y)).normalize();X.crossVectors(Y,Z);return q.setFromRotationMatrix(m4.makeBasis(X,Y,Z))}
let pull=0,snap=9,w=1,seen=0
function aimAt(){let e=bow.e;if(!e||!en.includes(e))return aim_.lerp(Z.set(0,0,1),.1);X.copy(spotIn(e));rig.root.worldToLocal(X).sub(gr);if(X.z>.3)aim_.copy(X).normalize()}
function arms(o,k,R_=1){let b=rig.b
aA.copy(o.A).normalize();if(o.aim)aA.lerp(aim_,o.aim).normalize();uA.copy(o.U)
grip(qB,aA,uA);wl.copy(pC).add(o.L);wl.y+=aim_.y*.5*o.aim
// sol kol: yayı hedefe iten neredeyse düz kol
shL.copy(b.clavicle_l.home).applyQuaternion(qCh).add(pCh).add(X.copy(b.upperarm_l.home).applyQuaternion(qCh));pole.set(.75,-.65,-.05);limb('upperarm_l','lowerarm_l','hand_l',shL,wl,BACK_Z);setBone('clavicle_l',qCh,qCh,k);setBone('upperarm_l',qCh,qW1,k);setBone('lowerarm_l',qW1,qW2,k);setBone('hand_l',qW2,qB,k)
gr.copy(PALM_L).applyQuaternion(qB).add(wl)
if(!R_)return
// sağ kol: kirişi çeneye çeken el ya da sadağa uzanan el
Z.set(0,0,1).applyQuaternion(qB);nk.copy(gr).addScaledVector(Z,RACK).addScaledVector(aA,-(BRACE+PULL*o.d));wr.copy(FING).applyQuaternion(qB).negate().add(nk)
grip(qS,o.RA,o.RU);qR.copy(qS).slerp(qB,ease(o.s));wr.lerp(X.copy(pC).add(o.R),1-ease(o.s))
shR.copy(b.clavicle_r.home).applyQuaternion(qCh).add(pCh);qa.copy(qCh);X.copy(b.upperarm_r.home).applyQuaternion(qCh);let base=shR.clone();shR.add(X)
let fold=ease(o.d);pole.set(-.8,-.55+.5*fold,-.35-.6*fold);if(o.s<.5&&o.R.y>.25)pole.set(-.9,.5,-.1)
limb('upperarm_r','lowerarm_r','hand_r',shR,wr,BACK_Z);setBone('clavicle_r',qCh,qCh,k);setBone('upperarm_r',qCh,qW1,k);setBone('lowerarm_r',qW1,qW2,k);setBone('hand_r',qW2,qR,k)}
const FING=new V(.02,-.1,.0) // kirişi tutan parmakların elin içindeki yeri
function carryBow(k){if(k<.01)return;let b=rig.b;hero.updateMatrixWorld(true);inv.copy(rig.root.matrixWorld).invert();m4.multiplyMatrices(inv,b.spine_03.matrixWorld).decompose(pCh,qCh,X);pC.copy(TO_C).applyQuaternion(qCh).add(pCh)
let beat=sin(runPh*2*pi);RUN.L.set(.3,-.25-.02*beat,.14-.05*beat);RUN.A.set(.1,-.9,.45);RUN.U.set(-.18,.5,.9+.05*beat);arms(RUN,k,0)}
const RUN=P0([0,0,0,0,0,0,0,0,0,0,0,0])
function dress(still){// ok ve kiriş: el kirişteyse ok yayın üstünde, sadaktan gelirken elin içinde durur
let on=w>.4,d=on&&now.s>.55?now.d:0;pull=d;let wave=snap<.5?.045*Math.exp(-snap*13)*Math.cos(snap*88):0;string(BRACE+PULL*d+wave,clamp01(d-.25*wave*10),on&&now.s>.55?RACK:0)
held.visible=!!now.h&&on||still;if(!held.visible)return;let hot=bow.on&&bow.form=='kor',cold=bow.on&&bow.form=='ayaz'
if(now.s>.55||still){if(held.parent!=bowO)bowO.add(held);held.position.set(-.012,RACK,-(BRACE+PULL*d)+LONG-.012);held.rotation.set(0,0,0)}else{if(held.parent!=rig.b.hand_r)rig.b.hand_r.add(held);held.position.copy(FING).y-=LONG-.03;held.rotation.set(pi/2,0,0)}}
{let pose0=poseHero;poseHero=m=>{pose0(m);if(!live()||!bowO)return;let dt=Math.min(.1,Math.max(0,t-seen));seen=t;snap+=dt
let busy=dash>0||spin>0,want=busy?0:1-clamp01(gait*1.7);w+=(want-w)*(1-Math.exp(-dt*(want<w?22:14)));if(want>.99&&w>.985)w=1
bowPose(dt);now.hand.copy(now.R);for(let i=0;i<6;i++)now.feet[i]=now.f[i];lockFeet(now,dt,m||gait>.35||busy)
if(w>.01){let shake_=bow.on&&now.d>.9?.0022*(bow.form=='nefes'?1.6:1):0;if(shake_){now.L.x+=shake_*sin(t*61);now.L.y+=shake_*sin(t*47)}solvePose(now,w,1);if(now.aim>0)aimAt();arms(now,w)}
if(w<1)carryBow(1-w);dress()}}
{let pic0=gearPicture;gearPicture=()=>{let on=live()&&bowO;if(on){w=1;snap=9;bow.after=9;bow.was=false}pic0()}}
// --- oklar: uçan, saplanan, yere düşen hepsi tek çizimdir
const CAP=LITE?44:90,pool=new T.InstancedMesh(arrowG,arrowM.clone(),CAP);pool.frustumCulled=false;pool.castShadow=!LITE;pool.count=0;pool.visible=false;pool.setColorAt(0,new T.Color(1,1,1));S.add(pool);fxMesh.push(pool)
// uçan okun arkasındaki ince hava izi
const wakeG=(()=>{let g=new T.CylinderGeometry(.011,.002,1,5,1,true).rotateX(pi/2).translate(0,0,-.5),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++){let k=p.getZ(i)>-.5?1:0;c.push(k,k,k)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g})()
const wake=new T.InstancedMesh(wakeG,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),24);wake.frustumCulled=false;wake.count=0;wake.visible=false;wake.setColorAt(0,new T.Color(1,1,1));S.add(wake);fxMesh.push(wake)
const list=bow.arrows,INK={duz:new T.Color(1,1,1),kor:new T.Color(1.9,.75,.32),ayaz:new T.Color(.75,1.35,1.9)},TRAIL={duz:new T.Color(.34,.33,.29),kor:new T.Color(1.3,.42,.05),ayaz:new T.Color(.2,.75,1.25),nefes:new T.Color(1.05,.16,.1)}
const SC=()=>rig.root.scale.y*.855,Zp=new V(0,0,1),one=new V,mA=new T.Matrix4,mB_=new T.Matrix4,qF=new T.Quaternion,qG=new T.Quaternion,pA=new V,zero=new T.Matrix4().makeScale(0,0,0)
function put(q){if(list.length>=CAP){let i=list.findIndex(a=>a.st=='ground');list.splice(i<0?0:i,1)}list.push(q);return q}
const baseOf=e=>{let z=typeof sizeOf=='function'?sizeOf(e):e.size;return z?.high||1.7*e.scale.y}
// okun hedefi: göğüs çevresi, her atış biraz başka yere
const spot_=new V,spotIn=(e,a)=>{let h=baseOf(e),r=Math.max(.3,e.size?.side||.35);a??=AIM0;return spot_.set(e.position.x+(e.foot?.x||0)+a[0]*r*cos(hero.rotation.y),h*(e.rig?.41:.34)+a[1]*h,e.position.z+(e.foot?.z||0)-a[0]*r*sin(hero.rotation.y))},AIM0=[0,0]
let side_=1;const scatter=()=>[(side_=-side_)*rr(.22,.72),rr(-.13,.08)],FAT=1.75,lean_=new V,pB_=new V // oklar iki yana dağılır, hepsi yüze gelmez. FAT: uzaktaki ok oyun kamerasından seçilsin diye kalınlaşır
// --- okun girdiği yer: düşmanın gerçek ağında ışınla bulunur ve en yakın kemiğe bağlanır
const ray=new T.Raycaster,hits=[]
function entry(e,p,dir){let g=e.position,x0=g.x,z0=g.z;if(e.foot){g.x+=e.foot.x;g.z+=e.foot.z}e.updateMatrixWorld(true);try{return entry_(e,p,dir)}finally{g.x=x0;g.z=z0}}
function entry_(e,p,dir){ray.set(pA.copy(p).addScaledVector(dir,-1.6),dir);ray.far=3.6;ray.near=0;let best=null
e.traverse(o=>{if(!o.isMesh||o==e.bar||o.parent==e.bar||o.isInstancedMesh||o.material.transparent||!o.visible||!o.geometry.attributes.normal||/Ring|Circle|Plane/.test(o.geometry.type))return;hits.length=0;let side=o.material.side;try{o.raycast(ray,hits)}catch{}for(let h of hits)if(!best||h.distance<best.distance)best=h})
if(!best)return null;let o=best.object,host=o
if(o.isSkinnedMesh&&best.face){let I=o.geometry.attributes.skinIndex,W_=o.geometry.attributes.skinWeight,v=best.face.a,k=0,m=-1;for(let j=0;j<4;j++){let x=W_.getComponent(v,j);if(x>m){m=x;k=I.getComponent(v,j)}}host=o.skeleton.bones[k]||o}
return{p:best.point.clone(),host}}
const onGear=o=>{for(let i=0;o&&i<4;i++,o=o.parent)if(/hand|weapon|shield|kalkan|wrist/i.test(o.name||''))return true;return false} // kalkana ve silaha değil ete saplansın
function stick(q,e,p,dir,host){lean_.copy(dir);if(!q.fall){lean_.x+=rr(-.2,.2);lean_.z+=rr(-.2,.2);lean_.y-=rr(.02,.26)}qF.setFromUnitVectors(Zp,lean_.normalize());qF.multiply(qG.setFromAxisAngle(Zp,q.roll));let depth=rr(...BOW.depth);mA.compose(pA.copy(p).addScaledVector(lean_,depth),qF,one.setScalar(SC()).multiply(pB_.set(FAT,FAT,1)));q.local=mB_.copy(host.matrixWorld).invert().multiply(mA).clone();Object.assign(q,{st:'stuck',host,foe:e,born:t,age:0,amp:rr(.75,1.15),deep:depth})
let mine=list.filter(a=>a.st=='stuck'&&a.foe==e);if(mine.length>BOW.keep)drop(mine[0])}
function drop(q){if(!q.world){let i=list.indexOf(q);if(i>=0)list.splice(i,1);return}q.world.decompose(pA,qF,one);Object.assign(q,{st:'drop',p:pA.clone(),q:qF.clone(),v:new V(rr(-.7,.7),rr(.4,1.1),rr(-.7,.7)),spin:rr(-5,5),born:t,foe:null,host:null})}
const inScene=o=>{for(;o;o=o.parent)if(o==S)return true;return false}
// --- isabet
const STUFF_=e=>e.b&&!e.kind?'flesh':F.STUFF[e.kind]||'flesh'
function struck(q,e,dir){let c=q.c,B=BOW.hit,was=e.hp,falls=fallen.length,skill=q.skill||0,flat=dir.clone().setY(0);if(flat.lengthSq()<.01)flat.set(sin(hero.rotation.y),0,cos(hero.rotation.y));flat.normalize()
let ent=entry(e,q.to,dir);if(!ent||onGear(ent.host))for(let k of [[0,0],[-.35,0],[.35,.03]]){let z=entry(e,spotIn(e,k).clone(),dir);if(z&&(!ent||!onGear(z.host))){ent=z;break}}ent||={p:q.to.clone().addScaledVector(dir,-.25),host:e.rig?.b?.spine_03||e.rig?.skel?.bones[2]||e}
let mat=STUFF_(e),old=[spellQuiet,hitKind,hitSkill,numberFor],sure=skill==6&&e.hp/e.max<BOW.skill[6].low,crit0=crit,pop0=popNumber,hot=false;spellQuiet=true;numberFor=e;if(skill){hitKind='skill';hitSkill=skill}if(sure)crit=()=>1
popNumber=(p,s,k,kind)=>{if(kind=='crit')hot=true;return pop0(p,s,k,kind)};let big0=numberBig;if(skill==6)numberBig=sure?1.35:1.15
try{hurt(e,power()*q.power*(skill?skillMul()*magic()*lvMul(skill):1))}finally{[spellQuiet,hitKind,hitSkill,numberFor]=old;crit=crit0;popNumber=pop0;numberBig=big0}
let took=e.hp<was||!en.includes(e)||e.dummy,dead=!en.includes(e);if(!took){drop(Object.assign(q,{world:q.world}));return}
let i=hot?1:0,p=ent.p,size=Math.max(1,e.scale.y*.85),rain=skill==7,hold=F.holdFor(B.hold[i]*(skill==6?1.5:1)*(rain?0:1)),far=spellView(p)
stick(q,e,p,dir,ent.host)
// görünen darbe: gövdede keskin geri vuruş, giriş yerinde kısa parlama, malzemesine göre sıçrayan parçalar
F.kick(e,flat,.8,hold);if(e.kick)Object.assign(e.kick,{lv:hot||skill==6?1:0,time:B.time[i],push:e.b?0:B.push[i]*(rain?.4:skill==6?1.5:1),deg:B.deg[i]*(e.b?.3:1)*(rain?.5:skill==2?.75:1),x:flat.x,z:flat.z,side:0});if(e.kick&&far>.5)e.kick.shown=true
let back=flat.clone().negate(),K=dim(),el=q.el
F.flat(F.RAYS,p,mul(el=='ayaz'?[.5,1.1,1.5]:[1.2,1.05,.8],(hot?.75:.42)*K),{face:1,from:.12,to:hot?.5:.3,life:.07,ax:[1,0,rand()*6],ay:[0,1,0],full:true})
if(mat=='metal')F.spray(p,hot?16:9,[1.7,1.05,.4],{dir:back,wide:1,fast:6.5,up:3,life:.26,size:.028,g:12,drag:2})
if(mat=='bone')F.spray(p,hot?12:7,[.5,.45,.36],{dir:back,wide:1.1,fast:3.6,up:2.6,kind:3,life:.6,size:.035,g:13,drag:1});else if(mat=='metal')F.spray(p,3,[.1,.09,.08],{dir:back,wide:.8,fast:1.2,up:1,kind:2,life:.4,size:.22,g:0,drag:3})
if(feels('blood')&&(!rain||hot))F.blood?.(p,back,0,hot?4:3,inkOf_(e),size,mat=='flesh'?1:.45)
if(!rain||rand()<.5){say(mat,(e.scale.x>1.2?.88:1)*(hot?.93:1)*(skill==2?1.06:1),(hot?1.15:1)*(rain?.5:skill==2?.8:1),.02);if(mat=='metal'&&!rain)say('flesh',1.1,.35,.02)}
if(hot&&!rain){F.quakeCam(B.cam[1]*(skill==6?1.7:1),flat,.16,skill==6?.022:.01);play('thump',.05,skill==6?.7:.4);F.buzz(18)}else if(skill==6)F.quakeCam(.18,flat,.16,.012)
if(skill==6)F.flat(F.STREAK,p.clone().addScaledVector(dir,.3),mul([1.2,.12,.06],K),{face:0,from:.7,to:1.3,life:.13,ax:[dir.x,dir.y,dir.z],ay:[0,.1,0],full:true})
if(el=='kor')blaze(e,p,dir,i,dead);if(el=='ayaz'&&!dead)frost(e,p,flat)
if(dead)fell(e,flat,falls,hold,skill==6?1.35:rain?.35:1,rain)}
const inkOf_=e=>e.b?HIT.blood.ink:e.kind=='slime'?HIT.blood.ink.map((x,i)=>[.05,.14,.03][i]):/bone|metal/.test(F.STUFF[e.kind])?HIT.blood.dry:HIT.blood.ink
// ölüm: okun geldiği yönde geriye savrulup düşer, oklar cesette kalır
function fell(e,dir,falls,wait,far,rain){if(e.b){F.bossDeath(new V(e.position.x,.7,e.position.z));F.slow(.45)}play('kill',.07,.7);iceBits?.thaw(e);spellBits?.douse(e)
let f=fallen.length>falls?fallen.at(-1):null,push=(e.b?1.2:BOW.kill.push)*far;if(f){f.wait=wait;if(e.kick){f.q=e.kick;f.stag=F.stagOf(e);f.yaw0=e.rotation.y;f.stag.on=true}f.push=[dir.x*push,dir.z*push];if(!rain)f.turn=F.turnBy(f.box.rotation.y,Math.atan2(-dir.x,-dir.z));f.fast=1.6;if(!e.b&&!rain)f.fly=0}
else if(!e.rig){e.kick=null;if(e.bar)e.bar.visible=false;S.add(e);e.visible=true;F.corpses.push({o:e,age:0,wait,push:[dir.x*push,dir.z*push],side:-(Math.sign(dir.x*cos(e.rotation.y)-dir.z*sin(e.rotation.y))||1)})}}
// yakındaki başka düşmana beceri hasarı (ok saplanmaz)
function splash(e,n,skill,dir,sure){if(!en.includes(e))return;let falls=fallen.length,old=[spellQuiet,hitKind,hitSkill,numberFor];spellQuiet=true;numberFor=e;hitKind='skill';hitSkill=skill;try{hurt(e,power()*n*skillMul()*magic()*lvMul(skill))}finally{[spellQuiet,hitKind,hitSkill,numberFor]=old}
if(!en.includes(e))return fell(e,dir,falls,0,.8);F.kick(e,dir,.8,0);if(e.kick)Object.assign(e.kick,{lv:0,time:.2,push:e.b?0:.35,deg:e.b?4:13,x:dir.x,z:dir.z,side:0})}
const awayFrom=(e,p)=>{let v=new V(e.position.x-p.x,0,e.position.z-p.z);return v.lengthSq()<.02?new V(0,0,1):v.normalize()}
function blaze(e,p,dir,c,dead){let Q=BOW.skill[4],el0=SPELL.el;SPELL.el='fire';try{spellBits?.burstAt(p.clone().addScaledVector(dir,-.1),dir,e,c);spellSay('boom',1.08,.85);if(!dead){spellBits?.ignite(e);spellSay('burn',1,.8)}
F.ringFx(new V(e.position.x,0,e.position.z),mul([1.2,.34,.04],.7*dim()),Q.near,.34);F.glowFx(new V(e.position.x,0,e.position.z),mul([1,.3,.05],.6*dim()),Q.near*.8,.5);F.quakeCam(.2,dir,.16,.01)
for(let o of en.slice())if(o!=e&&Math.hypot(o.position.x-e.position.x,o.position.z-e.position.z)<Q.near){splash(o,Q.power*Q.share,4,awayFrom(o,e.position));if(en.includes(o))spellBits?.ignite(o)}}finally{SPELL.el=el0}}
function frost(e,p,dir){let Q=BOW.skill[5],I=iceBits;if(!I)return;spellSay('iceHit',1.05,.8);I.chips(p,10,[.45,.6,.7],4.5,4,.04);I.shards(p,7,.17,3.4)
if(e.b||e.mini)return;let c=I.freeze(e,Q.freeze);e.iced=t+Q.freeze;I.crystals(e.position,LITE?4:6,.45,.42,Q.freeze,.55);I.mist(new V(e.position.x,0,e.position.z),3,1.3,1.1,.35)
c.crack=()=>{e.iced=0;if(!en.includes(e))return;spellSay('iceBreak',1.05,.75);let q=new V(e.position.x,.9*Math.max(1,e.scale.y*.85),e.position.z);I.chips(q,12,[.45,.6,.7],5,5,.045);I.shards(q,12,.22,3.9);splash(e,Q.crack,5,awayFrom(e,P))}}
// donan düşman yürümez, vurmaz; kaldığı yerden sürer
{let mobs0=mobs;mobs=d=>{let ice=en.filter(e=>e.iced>t&&!e.dummy).map(e=>[e,e.position.x,e.position.z,e.cd,e.rotation.y,e.jab]);for(let q of ice){q[0].cd=9;q[0].jab=9}mobs0(d);for(let [e,x,z,c,y,j] of ice){e.position.x=x;e.position.z=z;e.cd=c;e.rotation.y=y;e.jab=j}}}
// --- atış
const speedy=()=>Math.max(1,haste()),still=()=>!vector().length()&&!dest&&dash<=0&&spin<=0,near=e=>e&&en.includes(e)&&dist(e)<BOW.range&&clearShot(P,e.position)
const pick=w=>near(w)?w:near(nearest())?nearest():null
function cancel(){if(!bow.on)return;bow.on=false;bow.after=9;if(bow.skill)cd[bow.skill]=.25;cd[0]=BOW.retry;hush('draw');bow.skill=0}
function begin(form,skill=0){let w_=pick(target||nearest());if(!w_||!still()||!panel.hidden&&!afk||!live())return false
let S_=BOW.skill[skill];walk(hero,w_.position,0);copy(from,now);let len=S_?S_.charge:BOW.charge;Object.assign(bow,{on:true,left:len,len,e:w_,form,skill,after:9,was:true});tapAt=-9;combatTime=t
let k=speedy();say('draw',.45/len*k*.98,skill==6?1.25:form=='dort'?.7:1);cd[0]=(S_?len+S_.busy:BOW.every)/k;if(skill){cd[skill]=cdOf(skill);if(skill==4)spellSay('charge',.9*k,.7);if(skill==5)spellSay('iceC',.8*k,.8)}return true}
const nockAt=new V
// okun yaydan çıktığı yer: gerili oktaki ucun dünyadaki yeri
function muzzle(o){hero.updateMatrixWorld(true);return bowO.localToWorld(o.set(-.012,RACK,-BRACE+LONG*.6))}
function shootAt(e,{power:n,skill=0,el='duz',trail=el,speed=1}={}){let at=muzzle(new V),off=scatter(),to=e?spotIn(e,off).clone():at.clone().add(new V(sin(hero.rotation.y)*9,-1.1,cos(hero.rotation.y)*9)),far=Math.max(.1,at.distanceTo(to));snap=0
put({st:'fly',from:at,p:at.clone(),to,e,off,age:0,len:far,go:0,power:n,skill,el,trail,speed:BOW.speed*speed,roll:rand()*6,dir:to.clone().sub(at).normalize(),ember:0});say('fly',rr(.95,1.08),skill==2?.7:1,.02)
// kirişten çıkış: yayın önünde kısa hava çizgisi
let dr=to.clone().sub(at).normalize();F.flat(F.STREAK,at.clone().addScaledVector(dr,.25),mul(el=='kor'?[1.3,.4,.05]:el=='ayaz'?[.25,.8,1.3]:[.5,.48,.42],dim()),{face:0,from:.35,to:.75,life:.09,ax:[dr.x,dr.y,dr.z],ay:[0,.07,0],full:true})}
function launch(){bow.on=false;bow.after=0;let sk=bow.skill,Q=BOW.skill[sk];bow.skill=0;bow.e=pick(bow.e);let e=bow.e;engage(e);hush('draw',.02)
if(!sk){say('shot');return shootAt(e,{power:BOW.power})}
if(sk==2){bow.queue={e,left:Q.shots-1,wait:Q.gap/speedy()};say('shot',1.12,.85);return shootAt(e,{power:Q.power,skill:2})}
if(sk==4){say('shot',.94,1.1);spellHush('charge',.03);spellSay('cast',1.15,.6);return shootAt(e,{power:Q.power,skill:4,el:'kor'})}
if(sk==5){say('shot',1,1.05);spellHush('iceC',.03);spellSay('iceGo',1.1,.7);rage=Q.buff;F.ringFx(P.clone().setY(0),mul([.2,.6,1],.5*dim()),1.5,.35);return shootAt(e,{power:Q.power,skill:5,el:'ayaz'})}
if(sk==6){say('heavy');F.quakeCam(.1,null,.12);return shootAt(e,{power:Q.power,skill:6,trail:'nefes',speed:1.35})}
if(sk==7){say('heavy',1.06,.9);let c=e?e.position.clone():P.clone().add(new V(sin(hero.rotation.y)*5,0,cos(hero.rotation.y)*5)),at=muzzle(new V);snap=0
for(let i=0;i<(LITE?4:7);i++)put({st:'up',p:at.clone(),dir:new V(rr(-.16,.16)+sin(hero.rotation.y)*.55,1,rr(-.16,.16)+cos(hero.rotation.y)*.55).normalize(),age:-i*.012,roll:rand()*6,el:'duz',trail:'duz'})
bow.rain={c,e,left:Q.waves,wait:Q.wait};setTimeoutRain=t}}
let setTimeoutRain=-9
// yağmur: her dalga çemberdeki herkese birer ok indirir, kalanlar yere saplanır
function rainTick(d){let q=bow.rain;if(!q)return;q.wait-=d;if(q.wait>0)return;let Q=BOW.skill[7],n=(D.lv>=50?SKX.x:SKX[7])/Q.waves;if(q.left==Q.waves)say('rain');q.wait+=Q.gap;q.left--
if(q.e&&en.includes(q.e))q.c.lerp(q.e.position,.5);let sky=(x,z,y=0)=>{let h=rr(8.5,11),lean=new V(sin(hero.rotation.y)*.3,-1,cos(hero.rotation.y)*.3).add(X.set(rr(-.05,.05),0,rr(-.05,.05))).normalize();return{from:new V(x,y,z).addScaledVector(lean,-h),dir:lean}}
for(let e of en.slice())if(Math.hypot(e.position.x-q.c.x,e.position.z-q.c.z)<Q.r){let off=[rr(-.35,.35),.22],to=spotIn(e,off).clone(),s=sky(to.x,to.z,to.y);put({st:'fly',from:s.from,p:s.from.clone(),to,e,off,age:0,len:10,go:0,power:n,skill:7,el:'duz',trail:'duz',speed:30,roll:rand()*6,dir:s.dir,ember:0,fall:true})}
for(let i=Q.arrows[LITE?0:1];i--;){let a=rand()*6.283,r=Q.r*Math.sqrt(rand()),s=sky(q.c.x+cos(a)*r,q.c.z+sin(a)*r);put({st:'miss',p:s.from,dir:s.dir,age:-rand()*Q.gap,speed:rr(27,33),roll:rand()*6,el:'duz',trail:'duz'})}
if(q.left<=0)bow.rain=null}
function toGround(q,quiet){q.st='ground';q.born=t+rr(0,.8);q.age=0;q.amp=.8;q.deep=.2;q.p.y=-rr(.08,.16);if(rand()<(quiet?.35:1))say('ground',rr(.92,1.1),quiet?.55:1,.045);F.spray(q.p.clone().setY(.06),quiet?2:5,[.2,.16,.11],{fast:1.6,up:2.2,kind:3,life:.45,size:.03,g:12,drag:1});F.dotFx(q.p.clone().setY(.1),[0,.5,0],[.13,.11,.09],{kind:2,life:.5,size:.3,g:0,drag:2})}
// --- her kare: uçuş
function flyTick(d){let q0=bow.queue;if(q0&&(q0.wait-=d)<=0){q0.wait+=BOW.skill[2].gap/speedy();q0.left--;q0.e=pick(q0.e);say('shot',1.12+.04*(3-q0.left),.85);shootAt(q0.e,{power:BOW.skill[2].power,skill:2});if(q0.left<=0)bow.queue=null}
rainTick(d)
for(let q of list.slice()){q.age+=d;if(q.age<0)continue
if(q.st=='fly'){let go=q.speed*d;if(q.e&&en.includes(q.e))q.to.copy(spotIn(q.e,q.off));else if(q.e){q.e=null;q.lost=true}
let left=q.to.clone().sub(q.p),l=left.length();q.go+=go;if(l<=go+.3){if(q.e){if(!q.fall)q.dir.copy(left.normalize()).lerp(q.dir,.5).normalize();struck(q,q.e,q.dir)}else if(q.p.y<.25||q.lost===2){q.p.y=0;toGround(q)}else{q.lost=2;q.st='miss';q.dir.y-=.12;q.dir.normalize()}continue}
let dir=left.divideScalar(l),all=q.go+l,u=clamp01(q.go/all);q.p.addScaledVector(dir,go);q.dir.copy(dir);if(!q.fall){let h=BOW.arc*all*4;q.up=h*u*(1-u);q.dir.y+=h*(1-2*u)/all;q.dir.normalize()}
if(q.el!='duz'&&(q.ember-=d)<0){q.ember=LITE?.02:.01;let c=q.el=='kor',p=q.p.clone().addScaledVector(q.dir,-rr(0,.5));F.dotFx(p,[rr(-.7,.7),rr(-.2,1),rr(-.7,.7)],c?[1.7,.5,.05]:[.5,1.05,1.4],{kind:c?1:0,life:rr(.18,.4),size:c?rr(.04,.075):rr(.02,.04),g:c?-1:3,drag:2.5});if(c)spellFx?.wisps.push({p:p.clone(),v:q.dir.clone().multiplyScalar(4),dir:q.dir.clone(),born:t,life:rr(.12,.2),r:rr(.05,.09),long:rr(.3,.55),seed:rand(),hot:.9})}}
else if(q.st=='up'){q.p.addScaledVector(q.dir,26*d);if(q.age>.5)list.splice(list.indexOf(q),1)}
else if(q.st=='miss'){q.p.addScaledVector(q.dir,(q.speed||24)*d);if(q.p.y<=0){q.p.addScaledVector(q.dir,-q.p.y/Math.min(-.05,q.dir.y));toGround(q,!q.lost)}else if(q.age>2)list.splice(list.indexOf(q),1)}
else if(q.st=='drop'){q.v.y-=12*d;q.p.addScaledVector(q.v,d);if(q.p.y<.05){q.p.y=.05;q.v.set(0,0,0);q.spin=0}q.q.premultiply(qG.setFromAxisAngle(X.set(q.dir.z,0,-q.dir.x).normalize(),q.spin*d));if(t-q.born>1.1)list.splice(list.indexOf(q),1)}
else if(q.st=='ground'&&t-q.born>BOW.ground)list.splice(list.indexOf(q),1)}}
// çizim: saplanan ok kemiğiyle birlikte gider, ucu sabit kalıp kuyruğu titrer
const Xa=new V(1,0,0),Ya=new V(0,1,0)
function drawArrows(){let n=0,k=0,s=rig?SC():1.27,seen_=new Set;for(let q of list.slice()){if(q.age<0)continue
if(q.st=='stuck'){if(!inScene(q.host)||q.foe?.visible===false&&en.includes(q.foe)){if(!inScene(q.host))list.splice(list.indexOf(q),1);continue}
if(!seen_.has(q.foe)){seen_.add(q.foe);let r=q.host;while(r.parent&&r.parent!=S)r=r.parent;r.updateMatrixWorld(true)}
q.world??=new T.Matrix4;let a=BOW.quiver;q.world.multiplyMatrices(q.host.matrixWorld,q.local);let v=q.amp*a.deg*D2R*Math.exp(-q.age*a.fade)*Math.cos(q.age*a.hz*2*pi);if(Math.abs(v)>.0005)q.world.multiply(mA.makeRotationFromQuaternion(qG.setFromAxisAngle(Xa,v)))}
else{q.world??=new T.Matrix4;if(q.st=='drop')qF.copy(q.q);else{qF.setFromUnitVectors(Zp,q.dir);qF.multiply(qG.setFromAxisAngle(Zp,q.roll||0))}pA.copy(q.p);if(q.up)pA.y+=q.up;if(q.st=='ground'){let v=q.amp*6*D2R*Math.exp(-q.age*7)*Math.cos(q.age*82);qF.multiply(qG.setFromAxisAngle(Xa,v));let e=clamp01((BOW.ground-(t-q.born))/.6);pA.y-=(1-ease(e))*.8}
if(q.st!='stuck')q.world.compose(pA,qF,one.setScalar(s*(q.st=='drop'?clamp01((1.1-(t-q.born))/.25):1)).multiply(pB_.set(FAT,FAT,1)))}
pool.setMatrixAt(n,q.world);pool.setColorAt(n,q.el!='duz'&&q.st!='fly'?cool.copy(INK.duz).lerp(INK[q.el],Math.exp(-q.age*.9)):INK[q.el]||INK.duz);n++
if((q.st=='fly'||q.st=='up'||q.st=='miss')&&k<24){let l=Math.min(q.trail=='nefes'?3.2:q.fall||q.st!='fly'?1.6:2.1,Math.max(.01,q.st=='fly'?q.go:9));wake.setMatrixAt(k,mA.compose(pA.addScaledVector(q.dir,-LONG*s*.5),qF,one.set(s*(q.trail=='duz'?1:2.2),s*(q.trail=='duz'?1:2.2),l)));wake.setColorAt(k,cool.copy(TRAIL[q.trail]||TRAIL.duz).multiplyScalar(dim()));k++}}
pool.count=n;pool.visible=n>0;pool.instanceMatrix.needsUpdate=true;pool.instanceColor.needsUpdate=true;wake.count=k;wake.visible=k>0;if(k){wake.instanceMatrix.needsUpdate=true;wake.instanceColor.needsUpdate=true}}
const cool=new T.Color
// şarjda okun ucunda toplanan ateş ya da kırağı
let gather=0;function tipFx(d){if(!bow.on||!bowO||bow.form!='kor'&&bow.form!='ayaz')return;let c=bow.form=='kor',k=1-bow.left/bow.len;if(k<.3||(gather-=d)>0)return;gather=LITE?.03:.014;let p=held.localToWorld(new V(rr(-.01,.01),rr(-.01,.01),-rr(0,.16)));if(c){spellFx?.wisps.push({p,v:new V(rr(-.2,.2),rr(.5,1.3),rr(-.2,.2)),dir:new V(0,-1,0),born:t,life:rr(.16,.28),r:rr(.035,.06)*(.5+k),long:rr(.14,.26)*(.5+k),seed:rand(),hot:.9});F.dotFx(p,[rr(-.4,.4),rr(.5,1.6),rr(-.4,.4)],[1.7,.5,.05],{kind:1,life:rr(.2,.45),size:rr(.02,.04),g:-1,drag:1.5})}
else{F.dotFx(p,[rr(-.5,.5),rr(-.3,.5),rr(-.5,.5)],[.55,1.1,1.45],{kind:0,life:rr(.2,.4),size:rr(.016,.032),g:1.5,drag:2});if(rand()<.25)F.dotFx(p,[0,-.3,0],[.16,.25,.32],{kind:2,life:.5,size:.22,g:.3,drag:2})}}
fxMore.push(d=>{if(live()&&bowO){bank();held.updateWorldMatrix(true,false);tipFx(d);held.material=arrowM}})
fxLast.push(()=>{if(list.length||pool.visible)drawArrows()})
{let update0=update,go0=go,attack0=attack,ult0=ultimate,afk0=afkPick,burn0=burnBlade
update=d=>{if(!live()){if(bow.on){bow.on=false;bow.queue=bow.rain=null}flyTick(d);return update0(d)}
let x=P.x,z=P.z,fire=false;if(bow.on){if(!still())cancel();else{bow.left-=d*speedy();if(bow.left<=d*.5){bow.left=0;fire=true}if(near(bow.e))walk(hero,bow.e.position,0)}}else if(bow.after<9){bow.after+=d*speedy();if(bow.after>endOf(bow.form))bow.after=9,bow.was=false}
flyTick(d);update0(d);if(bow.on&&Math.hypot(P.x-x,P.z-z)>.012)return cancel();if(fire&&bow.on)launch()
if(bow.want&&!bow.on&&cd[0]<=.02){let i=bow.want;bow.want=0;attack(i)}}
go=(...a)=>{bow.on=false;bow.after=9;bow.queue=bow.rain=null;bow.want=0;list.length=0;return go0(...a)}
// beceri: süren düz gerilişi keser, süren beceriyi bekler
const cast=i=>{if(!panel.hidden&&!afk||dash>0||spin>0||cd[i]>0)return;if(i!=7&&!open_(i)){if(!afk)toast(SK[i].n+' '+SK[i].lv+'. seviyede açılır');return}
if(bow.on&&bow.skill||!bow.on&&bow.after<.25&&cd[0]>.1||bow.queue){if(!afk)bow.want=i;return}if(!pick(target||nearest())){if(!afk)toast('Yakında hedef yok');return}if(!still()){if(!afk)toast('Yayı germek için dur');return}
if(bow.on)cancel();cd[0]=0;if(begin(BOW.skill[i].form,i))started=true}
attack=i=>{if(!live())return attack0(i);if(i==1||i==3){if(i==1&&cd[1]<=0)cancel();return attack0(i)}if(i)return cast(i);if(cd[0]>0||bow.on||bow.queue)return;begin('duz')}
ultimate=()=>{if(!live())return ult0();if(!panel.hidden&&!afk)return;if(D.lv<30){toast('Kara Yağmur 30. seviyede açılır');return}if(cd[7]>0){toast('Kara Yağmur hazır değil · '+Math.ceil(cd[7])+' sn');return}cast(7)}
// AFK: Son Nefes'i canı azalana ve bossa saklar, Ayaz Oku'nu donmuş hedefe harcamaz
afkPick=()=>{if(!live())return afk0();let w=nearest();return gm&&!dummySkill?0:D.bar.find(i=>i>1&&open_(i)&&!cd[i]&&(i!=6||w&&(w.b||w.mini||w.hp/w.max<BOW.skill[6].low))&&(i!=5||w&&!(w.iced>t)&&rage<1))||0}}
if(rig)wearHero()})()
