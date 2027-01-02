// Meslek çizimleri: köy, satıcılar, maden damarları, bitkiler, yanıp sönen çerçeve ve toplama duruşları. Hepsi kodla kurulur; yeni model inmez.
;(()=>{
const col=h=>{let c=new T.Color(h);return[c.r,c.g,c.b]}
// --- renkli küçük geometri kurucusu: parçaları tek geometride toplar
function plot(){let pos=[],nor=[],ink=[],va=new V,vb=new V,n=new V,o={
tri(a,b,c,k,k2){n.copy(va.copy(c).sub(b)).cross(vb.copy(a).sub(b)).normalize();let up=Math.abs(n.y);for(let [p,q] of [[a,k],[b,k],[c,k2||k]]){pos.push(p.x,p.y,p.z);nor.push(n.x*.6,Math.max(.35,up),n.z*.6);ink.push(...q)}},
leaf(at,dir,len,wide,k,k2,sag=.25){let d=dir.clone().normalize(),s=new V(-d.z,0,d.x).normalize().multiplyScalar(wide/2),m=at.clone().addScaledVector(d,len*.45),e=at.clone().addScaledVector(d,len);e.y-=len*sag;m.y+=len*.05;o.tri(at,m.clone().add(s),e,k,k2);o.tri(at,e,m.clone().sub(s),k,k2)},
stem(a,b,r,k,k2){for(let i=0;i<3;i++){let p=i*2.094,q=p+2.094,A=new V(sin(p)*r,0,cos(p)*r),B=new V(sin(q)*r,0,cos(q)*r),a1=a.clone().add(A),a2=a.clone().add(B),b1=b.clone().addScaledVector(A,.6),b2=b.clone().addScaledVector(B,.6);o.tri(a1,a2,b2,k,k2);o.tri(a1,b2,b1,k,k2)}},
ball(at,r,k,k2){let g=new T.IcosahedronGeometry(r,0).attributes.position,v=[];for(let i=0;i<g.count;i++)v.push(new V(g.getX(i),g.getY(i),g.getZ(i)).add(at));for(let i=0;i<v.length;i+=3)o.tri(v[i],v[i+1],v[i+2],k,k2)},
done(){let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(ink,3));g.computeBoundingSphere();return g}};return o}
let seed=1;const r_=()=>{seed=seed*16807%2147483647;return seed/2147483647}
const G0=col('#2f6b2c'),G1=col('#6fae45'),G2=col('#8fcf5a')
const PLANT={
kantaron(){seed=77;let p=plot(),Y=col('#ffd21f'),Y2=col('#ff9a1a');for(let i=0;i<9;i++){let a=i*2.4,d=.06+.2*r_(),lean=.1+.22*r_(),h=.62+.3*r_(),b=new V(sin(a)*d,0,cos(a)*d),e=new V(sin(a)*(d+lean),h,cos(a)*(d+lean));p.stem(b,e,.017,col('#6b4a26'),G1)
for(let j=1;j<7;j++){let q=b.clone().lerp(e,j/7),w=a+j*1.57;for(let s of [0,pi])p.leaf(q,new V(sin(w+s),.5,cos(w+s)),.17,.06,G0,G2)}
for(let j=0;j<5;j++){let w=j*1.257+a,c=e.clone().add(new V(sin(w)*.1,.02+.06*r_(),cos(w)*.1));for(let q=0;q<5;q++)p.leaf(c,new V(sin(q*1.257+w),.35,cos(q*1.257+w)),.085,.055,Y,Y,.1);p.ball(c.clone().add(new V(0,.025,0)),.02,Y2)}}return p.done()},
yaki(){seed=31;let p=plot(),M=col('#ff4fae'),M2=col('#ffa0dc');for(let i=0;i<8;i++){let a=i*2.4,d=.05+.22*r_(),h=.95+.35*r_(),b=new V(sin(a)*d,0,cos(a)*d),e=new V(sin(a)*(d+.1),h,cos(a)*(d+.1));p.stem(b,e,.02,col('#7a3040'),col('#a04060'))
for(let j=1;j<9;j++){let q=b.clone().lerp(e,j/15),w=a+j*2.4;p.leaf(q,new V(sin(w),.35,cos(w)),.24,.05,G0,G1)}
for(let j=0;j<17;j++){let u=.55+j*.026,q=b.clone().lerp(e,u),w=j*2.4,l=.12*(1.25-(u-.55)*2);for(let s of [-.35,.35])p.leaf(q,new V(sin(w+s),.3,cos(w+s)),l,.07,M,M2,.05)}}return p.done()},
guzelavrat(){seed=53;let p=plot(),B=col('#141021'),F=col('#8a3fc0'),F2=col('#c79aff');for(let i=0;i<8;i++){let a=i*2.4,h=.45+.3*r_(),lean=.22+.25*r_(),b=new V(sin(a)*.05,0,cos(a)*.05),e=new V(sin(a)*lean,h,cos(a)*lean);p.stem(b,e,.024,col('#4a2f4f'),G0)
for(let j=2;j<7;j++){let q=b.clone().lerp(e,j/6),w=a+j*2.2;p.leaf(q,new V(sin(w),.25,cos(w)),.3,.17,G0,G1)}
let c=e.clone();p.ball(c.clone().add(new V(.05,-.02,.03)),.052,B,col('#4b3a78'));p.ball(c.clone().add(new V(-.08,-.05,.05)),.045,B,col('#4b3a78'));let q=c.clone().add(new V(.02,.03,-.08));for(let s=0;s<5;s++)p.leaf(q,new V(sin(s*1.257)*.45,-1,cos(s*1.257)*.45),.12,.06,F,F2,0)}return p.done()},
atkuyrugu(){seed=19;let p=plot(),A=col('#3f8f52'),A2=col('#a8ef9a'),K=col('#5a4a30');for(let i=0;i<9;i++){let a=i*2.4,d=.05+.26*r_(),h=.6+.4*r_(),b=new V(sin(a)*d,0,cos(a)*d),e=new V(sin(a)*(d+.07),h,cos(a)*(d+.07));p.stem(b,e,.026,A,A2)
for(let j=1;j<9;j++){let u=j/9,q=b.clone().lerp(e,u);p.ball(q,.026,K);for(let s=0;s<8;s++)p.leaf(q,new V(sin(s*.785+j),.75,cos(s*.785+j)),.26*(1.05-u*.75),.02,A,A2,0)}p.ball(e,.04,col('#c9a86a'))}return p.done()}}
const made={},plantMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
plantMat.onBeforeCompile=s=>{s.uniforms.now=sway;s.vertexShader='uniform float now;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float f=modelMatrix[3].x*.7+modelMatrix[3].z;transformed.xz+=vec2(sin(now*1.6+f),cos(now*1.3+f))*.045*position.y*position.y;}');s.fragmentShader=s.fragmentShader.replace('normal *= faceDirection;','')}
const sway={value:0}
// maden: çatlak kaya ve içinden çıkan metal topaklar. [koyu, açık, yeşil pas]
const METAL={bakir:['#7a3313','#ffb070','#4fa58a'],gumus:['#5d6d80','#ffffff','#9fb4cc'],altin:['#7a4d08','#ffe27a','#c98b1c'],titanyum:['#3c4f63','#cfe2f2','#6d8aa5'],mitril:['#0f5a70','#b5fbff','#45c5e0']}
const rockGeo=()=>made.rock??=joined([[0,.24,0,.62],[.5,.12,.2,.38],[-.48,.13,.14,.42],[.06,.1,.5,.34],[-.16,.1,-.48,.38]].map(([x,y,z,r])=>chipped(new T.IcosahedronGeometry(r,1),r*.26).scale(1,.85,1).translate(x,y,z)))
function oreGeo(k){return made[k]??=(()=>{seed=k.length*97;let [lo,hi,pas]=METAL[k].map(h=>col(h).map(v=>v*1.15)),bits=[],rust=[]
for(let i=0;i<15;i++){let a=i*2.4+r_(),y=.16+r_()*.56,d=Math.sqrt(Math.max(.05,1-((y-.22)/.58)**2))*.6,r=.075+r_()*.085,g=chipped(new T.IcosahedronGeometry(r,0),r*.5).translate(sin(a)*d,y,cos(a)*d);g.low=y-r;g.tall=r*2;(i%5==4?rust:bits).push(g)}
for(let [x,z,h,lean,w] of [[.05,.1,.5,.15,0],[-.22,.12,.36,.5,.3],[.27,-.06,.4,-.45,-.2]])bits.push(...shard(x,.45,z,.085,h,lean,w))
let a=joined(bits,[lo,hi]),b=joined(rust,[pas.map(v=>v*.35),pas]),o=new T.BufferGeometry;for(let n of ['position','normal','uv','color'])o.setAttribute(n,new T.Float32BufferAttribute([...a.attributes[n].array,...b.attributes[n].array],a.attributes[n].itemSize));o.computeBoundingSphere();return o})()}
const metalMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.25,emissive:0xffffff,emissiveIntensity:.1,flatShading:false})
metalMat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb*3.;')}
// --- çerçeve: modelin arkasında büyütülmüş tek renk kabuk, yanıp söner
const blink={value:0},rimMat=new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{k:blink},vertexShader:'#include <common>\n#include <skinning_pars_vertex>\nuniform float k;void main(){vec3 transformed=position;vec3 objectNormal=normalize(normal);\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\nvec4 p=modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(normalMatrix*objectNormal);p.xyz+=n*(.035+.025*k);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float k;void main(){gl_FragColor=vec4(mix(vec3(1.,.62,.08),vec3(1.,.97,.55),k),.35+.65*k);}'})
// bitki ve kaya için düz kabuk: yuvarlak halka yeter
function rimOf(m){let o;if(m.isSkinnedMesh){o=new T.SkinnedMesh(m.geometry,rimMat);o.frustumCulled=false;o.bind(m.skeleton,m.bindMatrix)}else o=new T.Mesh(m.geometry,rimMat);o.userData.noCast=true;o.renderOrder=1;return o}
// hedefin üstünde inip kalkan ok ve yerde halka
const aim=group(S);aim.visible=false;{let a=glow(aim,0xffd76a,0,0,0,.42,.6,.42,cone);a.rotation.x=pi;a.userData.noCast=true;aim.cone=a;let r=new T.Mesh(new T.RingGeometry(.82,1,40).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xffd76a,transparent:true,depthWrite:false}));r.userData.noCast=true;aim.add(r);aim.ring=r}
// --- görünen yerler
const shown=new Map,SEE=LITE?40:56;let nameTag=null
function build(n){let o=group(S,n.x,0,n.z);o.rotation.y=n.turn;let s=n.size;if(n.job=='m'){let a=new T.Mesh(rockGeo(),worldMat('Rocks')),b=new T.Mesh(oreGeo(n.k),metalMat);o.add(a,b);o.scale.setScalar(s*1.12);o.body=a;if(inWorld())worldInfo().rich([a])}
else{let a=new T.Mesh(made[n.k]??=PLANT[n.k](),plantMat);o.add(a);o.scale.setScalar(s*1.15);o.body=a}
for(let m of o.children)m.castShadow=m.receiveShadow=n.job=='m';o.full=o.scale.x;return o}
let keyWas='',due=0,rimAt=null
// --- parıltı: toplanabilir her yerden süzülüp yanıp sönen ışıltılar; hepsi tek çizimde, hareket ekran kartında
let sparks=null,sparkWas=''
const sparkMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{now:sway,H:{value:700},least:{value:9},see:{value:SEE},hi:{value:CRAFT.spark.high},big:{value:CRAFT.spark.size},glow:{value:CRAFT.spark.glow}},
vertexShader:`uniform float now,H,least,see,hi,big,glow;attribute vec4 s;attribute vec3 ink;varying vec3 c;varying float a,tw,soft;
void main(){c=ink;float px=H*projectionMatrix[1][1]*.5,far_=1.-smoothstep(see*.9,see*1.1,distance(position.xz,cameraPosition.xz));vec3 p=position;
if(s.z<=0.){soft=1.;tw=.5+.5*sin(now*2.2+s.w*40.);a=far_*(.5+.3*tw)*smoothstep(7.,16.,distance(position,cameraPosition));p.y+=.7;}
else{soft=0.;float u=fract(s.w+now*s.z),an=s.x+now*.35+u*1.6;p+=vec3(sin(an)*s.y,.2+u*hi,cos(an)*s.y);tw=pow(.5+.5*sin(now*(3.+s.z*9.)+s.w*40.),1.5);a=smoothstep(0.,.1,u)*(1.-smoothstep(.65,1.,u))*(.35+.65*tw)*far_;}
vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;if(soft>.5){vec4 d=projectionMatrix*vec4(q.xy,min(-.3,q.z+1.7),1.);gl_Position.z=d.z/d.w*gl_Position.w;}float k=px/max(.1,-q.z);gl_PointSize=soft>.5?clamp(glow*k,least*1.6,H*.4):clamp(big*(.6+fract(s.w*7.)*.8)*(.6+.55*tw)*k,least*(.55+.6*tw),H*.1);}`,
fragmentShader:`varying vec3 c;varying float a,tw,soft;void main(){vec2 p=abs(gl_PointCoord*2.-1.);float r=length(p),in_=max(0.,1.-r);
if(soft>.5){float k=pow(in_,2.)*a;if(k<.01)discard;gl_FragColor=vec4(c*k*.5,k*.16);return;}
float star=in_*(.05/(p.x*p.y*3.+.05)),core=smoothstep(.3,.05,r),halo=pow(in_,2.)*.6,k=clamp(star+core+halo,0.,1.)*a;if(k<.01)discard;gl_FragColor=vec4(mix(c,vec3(1.,.97,.8),core*.9)*k*1.1,k);}`})
function showSparks(){let on=D.lv>=CRAFT.open||gm,list=on?[...shown.values()].map(o=>o.n).filter(n=>craft.live(n)&&craft.rawOpen(n.k)):[],key=craft.key()+list.map(n=>n.id).join();if(sparkMat.uniforms.H.value!==R.domElement.height){sparkMat.uniforms.H.value=R.domElement.height;sparkMat.uniforms.least.value=CRAFT.spark.min*R.getPixelRatio()}
if(key===sparkWas)return;sparkWas=key;let N=LITE?Math.ceil(CRAFT.spark.many*.7):CRAFT.spark.many,at=[],s=[],ink=[]
for(let n of list){let c=new T.Color(RAW[n.k].ink).lerp(new T.Color('#ffd257'),.3),g=n.id*7.13;at.push(n.x,0,n.z);s.push(0,0,0,g%1);ink.push(c.r,c.g,c.b);for(let i=0;i<N;i++){let h=q=>{let v=Math.sin(g+i*12.9898+q*78.233)*43758.5453;return v-Math.floor(v)};at.push(n.x,0,n.z);s.push(h(1)*6.283,(.25+.75*h(2))*(n.job=='m'?.95:.7),.16+.16*h(3),h(4));ink.push(c.r,c.g,c.b)}}
if(!sparks){sparks=new T.Points(new T.BufferGeometry,sparkMat);sparks.frustumCulled=false;sparks.userData.noCast=true;sparks.renderOrder=3;S.add(sparks)}
sparks.geometry.dispose();let b=sparks.geometry=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(at,3));b.setAttribute('s',new T.Float32BufferAttribute(s,4));b.setAttribute('ink',new T.Float32BufferAttribute(ink,3));sparks.visible=!!list.length}
function showNodes(){let k=craft.key();if(k!=keyWas){for(let o of shown.values())o.removeFromParent();shown.clear();keyWas=k}
if(!k||!worldKit){for(let o of shown.values())o.visible=false;return}
if(t>due||t<due-1){due=t+.35;let list=D.lv>=CRAFT.open-1||gm?craft.nodes():craft.nodes();for(let n of list){let near=craft.far(n)<SEE;if(near&&!shown.has(n.id)){let o=build(n);o.n=n;shown.set(n.id,o)}else if(!near&&shown.has(n.id)){let o=shown.get(n.id);o.removeFromParent();shown.delete(n.id)}}}
let A=craftAim()
for(let o of shown.values()){let n=o.n,live=craft.live(n),want=live?1:0,hit=t-(n.hit??-9);o.k=(o.k??want)+(want-(o.k??want))*.14;o.visible=o.k>.03;let shake_=hit<.28&&hit>=0?sin(hit*60)*(.28-hit)*.22:0;let pull=globalThis.soulPull?.(n)||0;if(pull)shake_+=sin(t*47)*.011*pull;o.scale.setScalar(o.full*Math.max(.01,o.k));o.rotation.z=shake_;o.rotation.y=n.turn+shake_*.4}
// adı: en yakındaki yerin üstünde
let best=null,m=6.5;for(let o of shown.values())if(o.visible&&craft.live(o.n)&&craft.far(o.n)<m){m=craft.far(o.n);best=o}
if(!nameTag){nameTag=sign();S.add(nameTag)}nameTag.visible=!!best&&!job?.work;if(best){let R=RAW[best.n.k];nameTag.position.set(best.n.x,best.n.job=='m'?1.9:1.95,best.n.z);nameTag.write(R.n,craft.rawOpen(best.n.k)?R.latin||'Maden damarı':'🔒 '+craft.rawLock(best.n.k),R.ink)}
return A}
strikeFx=n=>{let w=job?.ghost&&ghosts[0]?ghosts[0].position:P,c=new T.Color(RAW[n.k].ink),m=n.job=='m',q={x:n.x+(w.x-n.x)*.35,y:m?.55:.5,z:n.z+(w.z-n.z)*.35};if(w==P)shake=Math.max(shake,m?.05:0);if(!fxKit)return
for(let i=0;i<(LITE?8:16);i++){let a=rand()*6.3,v=m?1.6+rand()*2.4:.6+rand();fxKit.dotFx({...q},[sin(a)*v,m?1.5+rand()*2.6:1+rand(),cos(a)*v],m?i%3?[c.r*2,c.g*2,c.b*2]:[2.4,1.7,.7]:i%3?[.25,.6,.15]:[c.r*1.5,c.g*1.5,c.b*1.5],{life:.35+rand()*.4,size:m?.03+rand()*.03:.035+rand()*.03,g:m?9:3,drag:1})}}
// --- köy
// Yerler yolun başından ölçülür; yürünmeyen ya da geçide yakın aday elenir
const towns={}
townSpots=key=>{if(!key)return null;if(key in towns)return towns[key];let big=key[0]=='w';if(!big&&key!='r0'&&key!='r'+ASHZ)return towns[key]=null
let w0=big?worldInfo().start:way,at=(s,o)=>{let q=w0.find(q=>q.s>=s)||w0[0],h=q.h,s0=s<0?s:0;return new V(q.x+cos(h)*o+sin(h)*s0,0,q.z+sin(h)*o-cos(h)*s0)},edge=big?worldInfo().edge:()=>0,wild=big?worldInfo().wild:()=>({far:9})
let gate=big?['lv',+key[1]?'next':''].filter(Boolean).map(k=>key[1]=='1'&&k=='next'?at(6,-6):at(12,5.6)).concat(at(12,-5.6)):[beside(0,5.6)],used=[]
let ok=(p,r,gap=0)=>{if(edge(p.x,p.z)>.15||gate.some(g=>Math.hypot(g.x-p.x,g.z-p.z)<r+3.2)||used.some(u=>Math.hypot(u.x-p.x,u.z-p.z)<u.r+r+gap))return false;if(big&&!(wild(p.x,p.z)?.far>=(r>2?6:3)))return false;for(let i=0;i<8;i++)if(edge(p.x+sin(i*.785)*r,p.z+cos(i*.785)*r)>.3)return false;return true}
let torch=lamps.map(l=>l.userData.home||l.getWorldPosition(new V)),find=(list,r,gap)=>{for(let [s,o] of list){let p=at(s,o);if(r==1.7){let q=at(s,o-Math.sign(o)*1.55);if(torch.some(l=>Math.hypot(l.x-q.x,l.z-q.z)<1.3||Math.hypot(l.x-p.x,l.z-p.z)<1))continue}if(ok(p,r,gap)){p.r=r;p.s=s;used.push(p);return p}}return null}
let near=side=>{let l=[];for(let o=5.2;o<9;o+=.8)for(let s of [4,2,6,0,8,17,19,-3,22])l.push([s,o*side]);return l},swap=big&&key[1]=='1'?-1:1
let A=find([...near(-1),...near(1)],1.7),B=find([...near(1),...near(-1)],1.7)
if(!A||!B)return towns[key]=null
let face=p=>{let q=at(Math.max(0,p.s),0);return Math.atan2(q.x-p.x,q.z-p.z)},seller=p=>({at:p,turn:face(p),front:new V(p.x+sin(face(p))*1.55,0,p.z+cos(face(p))*1.55)})
let houses=[];if(big)for(let s=-9;s<34&&houses.length<6;s+=3)for(let side of [-1,1])for(let o of [11,13,15,17]){if(houses.length>5)break;let p=at(s,o*side);if(ok(p,3.1,1)){p.r=3.1;p.s=s;p.turn=face(p)+(r_()-.5)*.3;used.push(p);houses.push(p);break}}
let lamps3=[];if(big)for(let [s,o] of [[1,3.1],[1,-3.1],[9,3.1],[9,-3.1],[18,3.1],[18,-3.1],[26,-3.1],[26,3.1]]){let p=at(s,o);if(ok(p,.3))lamps3.push(p)}
let well=big?find([[-4,6],[-4,-6],[-7,5],[-7,-5],[15,-7],[20,7],[24,-7],[24,7]],1.1):null,z={smith:seller(A),herb:seller(B),houses,lamps:lamps3,well,mid:at(3,0),key}
z.clear=[...houses.map(p=>({x:p.x,z:p.z,r:5})),...[A,B].map(p=>({x:p.x,z:p.z,r:3.6})),...(well?[{x:well.x,z:well.z,r:2}]:[])]
z.hard=[...houses.map(p=>({x:p.x,z:p.z,r:2.55})),...[z.smith,z.herb].map(v=>({x:v.at.x-sin(v.turn)*1.5,z:v.at.z-cos(v.turn)*1.5,r:1.2})),...(well?[{x:well.x,z:well.z,r:.85}]:[])]
return towns[key]=z}
{let r0=globalThis.rocksAt;if(r0)globalThis.rocksAt=(x,z)=>{let l=r0(x,z),q=towns[craft.key()];return q&&Math.hypot(q.mid.x-x,q.mid.z-z)<50?l.concat(q.hard):l}}
// ev: kütük duvar, kerpiç dolgu, saz çatı, taş temel ve ışıklı pencere
const skin=(f,c,more)=>{let x=skinTex(f);x.wrapS=x.wrapT=T.RepeatWrapping;return new T.MeshLambertMaterial({map:x,color:c,...more})}
let H=null
function houseKit(){return H??=(()=>{let B=(w,h,d,x,y,z,rz=0,ry=0)=>new T.BoxGeometry(w,h,d).rotateZ(rz).rotateY(ry).translate(x,y,z),log=(l,r,x,y,z,ax)=>{let g=new T.CylinderGeometry(r,r*1.04,l,8);ax=='x'?g.rotateZ(pi/2):ax=='z'?g.rotateX(pi/2):0;return g.translate(x,y,z)}
let wood=[],wall=[],stone=[],roof=[],W2=2.05,D2=1.7,top=2.35
stone.push(chipped(new T.BoxGeometry(W2*2+.35,.5,D2*2+.35,6,1,5),.08).translate(0,.16,0),chipped(new T.BoxGeometry(.75,3.9,.75,2,6,2),.07).translate(-1.35,2,-D2-.25))
wall.push(B(W2*2,top-.3,D2*2,0,.3+(top-.3)/2,0));{let g=new T.BufferGeometry,y1=top+1.75;g.setAttribute('position',new T.Float32BufferAttribute([-W2,top,D2,W2,top,D2,0,y1,D2, W2,top,-D2,-W2,top,-D2,0,y1,-D2],3));wall.push(g)}
for(let x of [-W2,0,W2])for(let z of [-D2,D2])if(x||z<0)wood.push(log(top,.13,x,top/2+.2,z))
for(let z of [-D2,D2]){wood.push(log(W2*2+.5,.12,0,top,z,'x'),log(W2*2+.1,.1,0,.48,z,'x'));for(let s of [-1,1]){let l=Math.hypot(W2,1.75);wood.push(new T.BoxGeometry(l+.3,.16,.18).rotateZ(-s*Math.atan2(1.75,W2)).translate(s*W2/2,top+.9,z))}wood.push(log(1.5,.08,0,top+.8,z))}
for(let x of [-W2,W2])wood.push(log(D2*2+.5,.12,x,top,0,'z'),log(D2*2,.1,x,1.35,0,'z'))
wood.push(B(1,1.75,.14,-.55,1.2,D2+.04),B(.1,1.85,.2,-1.1,1.24,D2+.05),B(.1,1.85,.2,0,1.24,D2+.05),B(1.25,.12,.24,-.55,2.14,D2+.05))
for(let s of [-1,1]){let a=Math.atan2(1.75,W2),l=Math.hypot(W2,1.75)+.55;for(let i=0;i<4;i++)roof.push(chipped(new T.BoxGeometry(l/4+.14,.2,D2*2+.95,2,1,7),.09).translate(s*(i+.5)*l/4,.05+(3-i)*.025,0).rotateZ(-s*a).translate(0,top+1.86,0))}
roof.push(chipped(new T.CylinderGeometry(.17,.17,D2*2+1,7,5),.05).rotateX(pi/2).translate(0,top+1.98,0))
let frame_=[B(.86,.1,.2,1.05,1.05,D2+.06),B(.86,.1,.2,1.05,1.86,D2+.06),B(.1,.9,.2,.66,1.45,D2+.06),B(.1,.9,.2,1.44,1.45,D2+.06),B(.06,.8,.14,1.05,1.45,D2+.06)]
return[[joined(wood.concat(frame_)),skin('p-kabuk',0xa08468)],[joined(wall),skin('z-toprak',0xf3dfbb)],[joined(stone),skin('z-tas-net',0xb9b3a8)],[joined(roof),skin('z-yaprak',0xd8a765)],[new T.PlaneGeometry(.72,.74).translate(1.05,1.45,D2+.035),new T.MeshBasicMaterial({color:0xffb648})]]})()}
function house(p,o,i){let a=group(o,p.x,0,p.z);a.rotation.y=p.turn;a.scale.setScalar(.92+i%3*.07);for(let [g,m] of houseKit()){let q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=!m.isMeshBasicMaterial;a.add(q)}
if(i%2){prop('Barrel',a,1.9,0,2.25,1,.4);prop('Crate_Wooden',a,2.5,0,1.5,.8,.2)}else prop('Crate_Wooden',a,1.7,0,2.3,.85,.6)}
function lantern(p,o){let a=group(o,p.x,0,p.z);part(a,0x4b3320,0,1.05,0,.12,2.1,.12,soft);part(a,0x4b3320,.18,2.05,0,.5,.08,.08);part(a,0x2c2a2e,.36,1.72,0,.22,.05,.22);glow(a,0xffc05a,.36,1.86,0,.16,.24,.16,rock);part(a,0x2c2a2e,.36,2.01,0,.24,.06,.24)}
function wellAt(p,o){let a=group(o,p.x,0,p.z),g=joined(Array.from({length:10},(_,i)=>chipped(new T.BoxGeometry(.5,.72,.3,1,2,1),.06).translate(0,.34,.75).rotateY(i*.628)));let m=new T.Mesh(g,houseKit()[2][1]);m.castShadow=true;a.add(m);glow(a,0x1d4657,0,.45,0,1.2,.02,1.2,roundGem);for(let s of [-1,1])part(a,0x4b3320,s*.8,1,0,.13,2,.13);part(a,0x4b3320,0,1.75,0,1.7,.1,.1);let r=part(a,0x7a5632,0,2.15,.33,2.1,.09,.85);r.rotation.x=.6;r=part(a,0x7a5632,0,2.15,-.33,2.1,.09,.85);r.rotation.x=-.6}
function person(k,v,o){let a=group(o,v.at.x,0,v.at.z);a.rotation.y=v.turn;a.tag=sign();a.tag.position.y=2.55;a.add(a.tag);a.k=k;a.dressed=false;return a}
// gövde ve tezgâh, modeller inince giydirilir
function dressSeller(a){if(a.dressed||!rig||!worldKit)return;a.dressed=true;let smith=a.k=='smith',mat=dyeable(new T.MeshStandardMaterial({map:skinTex('hero-ranger'),roughness:.8}));mat.userData.dye.value.set(smith?0x8a4a22:0x3f8a3c);mat.userData.mix.value=.85
a.rig=lowBody(a,mat,smith?1.42:1.3);a.rig.root.traverse(m=>{if(m.isMesh)m.castShadow=true});let body_=a.rig.root.children.find(m=>m.isSkinnedMesh);a.rim=rimOf(body_);a.rim.visible=false;a.rig.root.add(a.rim)
prop('Stall_Empty',a,0,0,-1.55,1.15,0)
if(smith){let h=group(a.rig.b.hand_r,.03,-.09,.02);h.rotation.x=pi/2;part(h,0x5a3a22,0,.14,0,.035,.42,.035,soft);part(h,0x6d747c,0,.34,0,.09,.1,.2);part(a,0xe7d3b4,0,.01,0,.01,.01,.01);prop('Anvil_Log',a,1.15,0,.15,1,.3);prop('WeaponStand',a,-1.45,0,-.5,.95,.5);prop('Workbench',a,0,0,-1.1,.8,0)}
else{prop('Cauldron',a,1.15,0,.1,.95,0);glow(a,0x7dff6a,1.15,.52,.1,.5,.03,.5,roundGem);prop('Vase_4',a,-1.2,0,-.2,.9,0);for(let [n,x,z,s] of [['kantaron',-1.25,.45,.6],['guzelavrat',-.55,-1.15,.6],['yaki',.6,-1.2,.55]]){let m=new T.Mesh(made[n]??=PLANT[n](),plantMat);m.position.set(x,n=='kantaron'?0:.75,z);m.scale.setScalar(s);a.add(m)}prop('Bag',a,-1.5,0,-.75,.8,1)}}
const boxes={};let boxKey=''
function showTown(A){let k=craft.key(),z=townSpots(k),o=boxes[k];for(let q in boxes)if(q!=k)boxes[q].visible=false
if(!z||!worldKit||!rig)return;let l=P.distanceTo(z.mid);if(!o){if(l>75)return;o=boxes[k]=group(S);o.men=['smith','herb'].map(n=>person(n,z[n],o));z.houses.forEach((p,i)=>house(p,o,i));z.lamps.forEach(p=>lantern(p,o));if(z.well)wellAt(z.well,o)}
o.visible=l<75;if(!o.visible)return
for(let a of o.men){dressSeller(a);let me=A?.seller==a.k;a.tag.write(SELLER[a.k].n,a.k=='smith'?'Tamir kiti':'İksir ve bitki',SELLER[a.k].c);a.rim.visible=me;if(a.position.distanceTo(P)<26){playClip(a.rig,rig.clips.idle,t+(a.k=='smith'?1.3:0));if(a.position.distanceTo(P)<7){let w=Math.atan2(P.x-a.position.x,P.z-a.position.z)-a.rotation.y;w=Math.atan2(sin(w),cos(w));if(Math.abs(w)<1.3)a.rig.b.Head.quaternion.multiply(turnQ.setFromAxisAngle(UPV,w*.6))}}}}
const turnQ=new T.Quaternion,UPV=new V(0,1,0)
// --- toplama duruşu: kombo.js'in iskelet çözümü kullanılır
const mk=(b,hand,dir,edge,feet,off)=>({n:[...b,b[6],b[7],b[8],b[6],b[7],b[8]],hand:new V(...hand),dir:new V(...dir).normalize(),edge:new V(...edge).normalize(),feet,off})
const FP=[.2,0,.24,-.2,0,-.3],FK=[.17,0,.34,-.16,0,-.34]
const M0=mk([.0,-.1,-.06,-10,2,0,-12,2,0,.2,-.2,.3,0,8,-35],[-.14,-.08,.34],[.15,.75,.6],[0,.6,-.8],FP,-.24)
const M1=mk([-.03,-.05,-.12,-20,-6,0,-22,-14,-2,.2,.3,.1,0,16,-38],[-.2,.42,-.02],[.05,.5,-.86],[0,.86,.5],FP,-.22)
const M2=mk([.03,-.27,.13,8,14,0,6,30,0,.2,-.2,.4,0,30,-26],[-.06,-.2,.47],[.02,-.3,.95],[0,-.95,-.3],FP,-.26)
const H0=mk([.0,-.5,.0,6,10,0,6,18,0,.13,-.42,.3,0,58,-14],[-.16,-.4,.32],[0,-.5,.86],[0,0,1],FK)
const H1=mk([.02,-.56,.06,10,18,0,8,34,0,.1,-.5,.34,0,62,-14],[-.05,-.47,.44],[0,-.8,.6],[0,0,1],FK)
const H2=mk([-.02,-.46,-.02,-6,6,0,-10,10,-2,.12,-.44,.32,0,56,-14],[-.26,-.2,.24],[.1,.3,.9],[0,0,1],FK)
const now=mk([...M0.n.slice(0,15)],[0,0,0],[0,1,0],[0,0,1],FP.slice(),0)
function mix(a,b,k){for(let i=0;i<21;i++)now.n[i]=a.n[i]+(b.n[i]-a.n[i])*k;for(let i=0;i<6;i++)now.feet[i]=a.feet[i]+(b.feet[i]-a.feet[i])*k;now.hand.lerpVectors(a.hand,b.hand,k);now.dir.lerpVectors(a.dir,b.dir,k).normalize();now.edge.lerpVectors(a.edge,b.edge,k).normalize();now.off=a.off+(b.off-a.off)*k}
let tool=null,sickle=null,w=0,kind='m',wasT=0,hid=[]
function makeTool(hand=rig.b.hand_r){let tool=new T.Group,sickle;let wood=0x6e4526,iron=0x8b939c;let s=part(tool,wood,0,0,.1,.036,.036,.74,soft);part(tool,0x3a2617,0,0,.43,.06,.085,.075,rock)
// iki yana kıvrılan kazma başı; y ekseni vuruş yönü
let head=new T.Shape;head.moveTo(0,.035);head.quadraticCurveTo(.17,.03,.31,-.09);head.quadraticCurveTo(.16,-.035,0,-.035);head.quadraticCurveTo(-.16,-.035,-.31,-.09);head.quadraticCurveTo(-.17,.03,0,.035)
let g=new T.ExtrudeGeometry(head,{depth:.045,bevelEnabled:false}).translate(0,0,-.0225).rotateY(pi/2).rotateX(pi/2);let m=new T.Mesh(g,new T.MeshStandardMaterial({color:iron,roughness:.4,metalness:.55}));m.position.z=.45;m.castShadow=true;tool.add(m);hand.add(tool);tool.position.set(.034,-.095,.02)
// makas: çapraz iki kanat, her kesişte açılıp kapanır
sickle=new T.Group;sickle.half=[1,-1].map(d=>{let h=new T.Group;h.position.z=.1;let sh=new T.Shape;sh.moveTo(-.016*d,-.02);sh.lineTo(.02*d,-.01);sh.quadraticCurveTo(.03*d,.12,.002*d,.24);sh.lineTo(-.008*d,.1);let b=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.009,bevelEnabled:false}).rotateX(pi/2).translate(0,d*.005+.004,0),new T.MeshStandardMaterial({color:iron,roughness:.35,metalness:.55,side:T.DoubleSide}));
let arm_=part(h,wood,-.022*d,d*.005,-.06,.02,.02,.1,soft);arm_.rotation.y=.35*d;let ring=new T.Mesh(new T.TorusGeometry(.034,.009,6,14),arm_.material);ring.rotation.x=pi/2;ring.scale.y=1.3;ring.position.set(-.045*d,d*.005,-.135);b.castShadow=true;h.add(b,ring);h.blade=b.material;sickle.add(h);return h});part(sickle,0xd8b25a,0,.006,.1,.022,.03,.022,rock);sickle.iron=sickle.half.map(h=>h.blade);tool.iron=[m.material];
hand.add(sickle);sickle.position.set(.034,-.095,.02);sickle.rotation.z=.95;sickle.scale.setScalar(1.55);return[tool,sickle]}
// aletin demiri kademe rengini alır
function tint(T_,k){let l=craft.toolLv(k);if(T_.step===l)return;T_.step=l;let c=TOOLINK[Math.ceil((l+1)/2)-1]??TOOLINK.at(-1);for(let m of T_.iron){m.color.set(c);m.emissive?.set(c);m.emissiveIntensity=l>7?.45:l>1?.12:0}}
// evreye (u) göre duruşu now'a yazar; makas uzanırken açık, keserken üç kez kırpar
function phase(kind,u,sickle){if(kind=='h'){let a=u>.3&&u<.6?.1+.3*Math.abs(Math.cos((u-.3)*31.4)):.3;sickle.half[0].rotation.y=-a;sickle.half[1].rotation.y=a}
if(kind=='m'){if(u<.42)mix(M0,M1,smooth(u/.42));else if(u<.58)mix(M1,M2,((u-.42)/.16)**2.2);else if(u<.68)mix(M2,M2,0);else mix(M2,M0,smooth((u-.68)/.32))
torsoOf(now);va2.copy(pH).addScaledVector(now.dir,now.off).sub(pC).applyQuaternion(qi.copy(qCh).invert());now.n[9]=va2.x;now.n[10]=va2.y;now.n[11]=va2.z}
else{if(u<.3)mix(H0,H1,smooth(u/.3));else if(u<.58){mix(H1,H1,0);let q=sin((u-.3)*48);now.hand.x+=q*.035;now.hand.z+=q*.02}else if(u<.76)mix(H1,H2,smooth((u-.58)/.18));else mix(H2,H0,smooth((u-.76)/.24))}}
const smooth=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)}
{let p0=poseHero;poseHero=m=>{p0(m);if(!rig||D.role||!worldKit)return;let j=craft.working(),dt=Math.min(.1,Math.max(0,t-wasT));wasT=t;if(j)kind=j.n.job;w+=((j?1:0)-w)*(1-Math.exp(-dt*(j?11:18)));if(w<.02){if(hid.length){for(let [o,v] of hid)o.visible=v;hid=[];tool.visible=sickle.visible=false;wearHero()}w=j?w:0;if(!j)return}
if(!tool)[tool,sickle]=makeTool()
// eldeki silah ve kalkan toplarken görünmez
for(let o of [...rig.b.hand_r.children,...(rig.arm.parent==rig.b.lowerarm_l?[rig.arm]:[])])if(!o.isBone&&o!=tool&&o!=sickle&&o.visible){if(!hid.some(h=>h[0]==o))hid.push([o,true]);o.visible=false}
let seen_=w>.35;tool.visible=seen_&&kind=='m';sickle.visible=seen_&&kind=='h'
if(seen_)tint(kind=='m'?tool:sickle,kind)
let u=j?craft.beat():0
phase(kind,u,sickle);solvePose(now,w,1)}}
// --- AFK: toplamayı nöbetçi yapar. Madende ruh ellerini uzatıp büyü yapar, kazma damarın başında kendi uçup vurur; bitkide makası kendisi tutar.
// Kopan parçalar sarmal çizerek ellerinin arasındaki küreye emilir, küre bar doldukça büyür, bar dolunca karaktere uçar.
const CA=mk([0,0,-.05,0,-8,0,0,-12,0,.24,.2,.36,0,8,-20],[-.24,.2,.36],[.25,.9,.35],[0,.3,1],FP,0),CB=mk([0,-.03,.06,0,10,0,0,12,0,.15,-.04,.5,0,8,-20],[-.15,-.04,.5],[.3,.4,.85],[0,.3,1],FP,0)
const SH=LITE?14:26,gifts=[],hA=new V,hB=new V,sA=new V,dm=new T.Object3D;let fx=null,fxW=0,fxN=null,fxFrom=null
function makeFx(){fx=group(S);let c=document.createElement('canvas');c.width=c.height=64;let x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffffb0');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);fx.tex=new T.CanvasTexture(c)
fx.ink=new T.MeshBasicMaterial({toneMapped:false});fx.sh=new T.InstancedMesh(new T.OctahedronGeometry(1),fx.ink,SH);fx.sh.frustumCulled=false;fx.sh.userData.noCast=true;fx.add(fx.sh)
fx.orb=orbOf();fx.pick=makeTool(fx)[0];fx.children.find(o=>o.half).visible=false;fx.pick.scale.setScalar(1.9);fx.pick.children[0].material=new T.MeshStandardMaterial({color:0x8a6cff,emissive:0x5a3cff,emissiveIntensity:.9,roughness:.5})}
function orbOf(){let o=group(fx);o.core=new T.Mesh(roundGem,new T.MeshBasicMaterial({toneMapped:false}));o.halo=new T.Sprite(new T.SpriteMaterial({map:fx.tex,transparent:true,depthWrite:false,toneMapped:false}));o.add(o.halo,o.core);o.set=(c,size,a=1)=>{o.visible=size>.01;o.core.scale.setScalar(size);o.core.material.color.copy(c).lerp(WHITE,.2).multiplyScalar(1.5);o.halo.scale.setScalar(size*5.5+.1);o.halo.material.color.copy(c).lerp(SOUL,.15).multiplyScalar(1.4);o.halo.material.opacity=.75*a};return o}
const WHITE=new T.Color(1,1,1),SOUL=new T.Color(.62,.5,1.6),inkC=new T.Color,kOf=(i,q)=>{let v=Math.sin(i*12.9898+q*78.233)*43758.5453;return v-Math.floor(v)}
// bar doldu: küre ruhtan ayrılıp karaktere uçar (iki katı gelirse iki küre)
globalThis.soulGive=(n,many)=>{if(!fx||!fxFrom)return;for(let i=0;i<many;i++){let o=orbOf();gifts.push({o,c:new T.Color(many>1?'#ffe45c':RAW[n.k].ink),a:fxFrom.clone(),at:-i*.16,side:i?-.7:.7})}}
{let g0=ghostUpdate;ghostUpdate=d=>{g0(d);let j=craft.ghostWork();ghosts.forEach((o,i)=>{if(!o.rig)return;let on=j&&!i;o.gw=(o.gw||0)+((on?1:0)-(o.gw||0))*(1-Math.exp(-d*(on?9:14)));let show=o.gw>.35
if(on){walk(o,new V(j.n.x,0,j.n.z),0);o.gk=j.n.job;o.gu=craft.beat()}if(o.tool)o.tool.visible=!show
if(!o.kit){if(!on)return;let [a,b]=makeTool(o.rig.b.hand_r);a.removeFromParent();o.kit=b}
o.kit.visible=show&&o.gk=='h';if(o.gw<.02)return
if(o.kit.visible)tint(o.kit,'h')
let mine=rig;rig=o.rig;try{
if(o.gk=='h'){phase('h',o.gu,o.kit);now.n[1]+=.42;now.hand.y-=.08} // ruh çömelmez, süzülerek eğilir
else{let u=o.gu;u<.42?mix(CB,CA,smooth(u/.42)):u<.56?mix(CA,CB,smooth((u-.42)/.14)):mix(CB,CB,0);now.hand.y+=.02*sin(t*5);now.n[10]-=.02*sin(t*5)}
solvePose(now,o.gw,1)}finally{rig=mine}
o.position.y+=(o.gk=='m'?.12+.05*sin(t*2.1):-.42)*o.gw})
soulFx(d,j)}}
function soulFx(d,j){if(!fx){if(!j||!soulMat||!worldKit)return;makeFx()}
fxW+=((j?1:0)-fxW)*(1-Math.exp(-d*(j?6:10)));if(j)fxN=j.n;fx.visible=fxW>.02||gifts.length>0;if(!fx.visible)return
let n=fxN,m=n.job=='m',g=ghosts[0];if(g?.rig){g.updateMatrixWorld(true);g.rig.b.hand_r.getWorldPosition(hA);g.rig.b.hand_l.getWorldPosition(hB);if(m){hA.add(hB).multiplyScalar(.5)}else hA.copy(hB);hA.x+=sin(g.rotation.y)*.16;hA.z+=Math.cos(g.rotation.y)*.16;if(!m)hA.y+=.12;fxFrom??=new V;fxFrom.copy(hA)}
if(!fxFrom)return
let u=j?craft.beat():0,bar=j?j.at/craft.strikeOf(n.job):0;inkC.set(RAW[n.k].ink)
// küre
let pulse=1+.1*sin(t*14);fx.orb.position.copy(fxFrom);fx.orb.set(inkC,(.05+.17*bar)*pulse*fxW*(m?1:.75))
// emilen parçalar: her biri damardan kopar, sarmalla küreye girer
fx.ink.color.copy(inkC).lerp(WHITE,.18).multiplyScalar(1.45);let dir=Math.atan2(fxFrom.x-n.x,fxFrom.z-n.z)
for(let i=0;i<SH;i++){let sp=.55+.35*kOf(i,1),q=(t*sp+kOf(i,2))%1,e=q*q*(1.6-.6*q),a=kOf(i,3)*6.28,rr=(m?.75:.35)*kOf(i,4);sA.set(n.x+sin(a)*rr,m?.35+.55*kOf(i,5):.5+.4*kOf(i,5),n.z+cos(a)*rr).lerp(fxFrom,e)
let w=sin(pi*Math.min(1,q*1.1))*.42,an=q*9+a;sA.x+=sin(dir+pi/2)*Math.cos(an)*w;sA.z+=Math.cos(dir+pi/2)*Math.cos(an)*w;sA.y+=sin(an)*w*.7+sin(pi*q)*.25
dm.position.copy(sA);dm.rotation.set(t*5+i,t*4+i*2,0);let z=(m?.07:.045)*(.6+.8*kOf(i,6))*Math.min(1,q*7)*(1-e*.75)*fxW;dm.scale.set(z,z*(m?1.5:.35),z);dm.updateMatrix();fx.sh.setMatrixAt(i,dm.matrix)}
fx.sh.instanceMatrix.needsUpdate=true;fx.sh.visible=fxW>.02
// uçan kazma: kalkar, hızla iner, vurduğu yerde bir an kalır
let k=fx.pick;k.visible=m&&fxW>.05;if(k.visible){tint(k,'m');let up=-1.25,hit=.12,r_=u<.42?hit+(up-hit)*smooth(u/.42):u<.58?up+(hit-up)*((u-.42)/.16)**2.2:hit,a=Math.atan2(P.x-n.x,P.z-n.z)-1.2
k.position.set(n.x+sin(a)*1.3,1.02+.16*smooth(u<.42?u/.42:u<.58?1-(u-.42)/.16:0)+.03*sin(t*3),n.z+Math.cos(a)*1.3);k.rotation.order='YXZ';k.rotation.set(r_,a+pi,.1*sin(t*2.3)*(u<.42?1:0));k.scale.setScalar(1.9*fxW)}
// karaktere uçan küreler
for(let i=gifts.length;i--;){let q=gifts[i];q.at+=d;let v=Math.min(1,Math.max(0,q.at/.62)),e=v*v*(3-2*v);sA.set(P.x,1.25,P.z);q.o.position.lerpVectors(q.a,sA,e);q.o.position.y+=sin(pi*e)*.9;let b=sin(pi*e)*q.side*.6,h=Math.atan2(P.x-q.a.x,P.z-q.a.z)+pi/2;q.o.position.x+=sin(h)*b;q.o.position.z+=Math.cos(h)*b;q.o.set(q.c,q.at<0?0:.2*(1-.55*e),1)
if(v>=1){fxKit&&Array.from({length:LITE?4:9},()=>{let a=rand()*6.3;fxKit.dotFx({x:P.x,y:1.2,z:P.z},[sin(a)*1.4,.6+rand()*1.3,Math.cos(a)*1.4],[q.c.r*2,q.c.g*2,q.c.b*2],{life:.3+rand()*.25,size:.03+rand()*.02,g:3,drag:2})});q.o.removeFromParent();q.o.core.material.dispose();q.o.halo.material.dispose();gifts.splice(i,1)}}}
// damar emilirken titrer ve küreye doğru hafifçe çekilir
globalThis.soulPull=n=>fx&&n===fxN?fxW*(.25+.75*(craft.ghostWork()?craft.beat()<.6?1:.5:0)):0
const va2=new V,qi=new T.Quaternion
// --- her karede
{let p0=cameraPose;cameraPose=()=>{p0();sway.value=t;if(!R.isWebGLRenderer)return;blink.value=.5+.5*sin(t*6.5);let A=showNodes();showSparks();showTown(A)
let q=A?.node||(A?.seller&&townSpots(craft.key())?.[A.seller]?.at);aim.visible=!!q&&!job?.work&&(D.lv>=CRAFT.open);if(aim.visible){aim.position.set(q.x,0,q.z);let hi=A.seller?3.25:2.45;aim.cone.position.y=hi+.16*sin(t*5);aim.ring.scale.setScalar(1.05+.14*blink.value);aim.ring.position.y=.06;aim.ring.material.opacity=.35+.6*blink.value}
let o=A?.node&&shown.get(A.node.id);if(rimAt&&rimAt!==o){rimAt.rim.visible=false;rimAt=null}if(o){o.rim??=(()=>{let r=rimOf(o.body);o.add(r);return r})();o.rim.visible=true;rimAt=o}}}
{let g0=gearPicture;gearPicture=()=>{let l=[...Object.values(boxes),...shown.values(),aim,nameTag,sparks,fx].filter(o=>o?.visible);l.forEach(o=>o.visible=false);try{g0()}finally{l.forEach(o=>o.visible=true)}}}
})()
