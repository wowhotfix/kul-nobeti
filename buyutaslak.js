// Büyü taslakları: ateş, buz, elektrik ve toprak için ilk denemeler. Yalnız GM menüsünden açılır; hasar sayıları gösterim içindir, denge sonra ayarlanır.
// Ortak parçalar: buz kristali ve kaya havuzu (tek çizim), şimşek şeridi (tek çizim), yer lekeleri, düşmanı saran buz kabuğu.
;(()=>{if(!spellFx||!fxKit)return
const F=fxKit,rr=F.rr,mul=(a,k)=>a.map(x=>x*k),spin=()=>rand()*6.283,UP=new V(0,1,0),look=()=>spellLook(),dimK=()=>F.calm()?HIT.calm.line:1,few=n=>LITE?Math.ceil(n*.6):n
const flatP=(p,y=0)=>new V(p.x,y,p.z),sideOf=d=>new V(d.z,0,-d.x)
// --- zamanlayıcı: later bir kez, run süresi boyunca her karede çalışır
const jobs=[];const later=(s,fn)=>jobs.push({at:t+s,fn}),run=(s,fn,end)=>jobs.push({from:t,len:s,fn,end})
// --- katı parçalar: her birinin yeri, yönü, boyu ve ömrü vardır
const N_=new T.Vector3,M_=new T.Matrix4,S_=new V,P_=new V
function solids(geo,mat,cap){let o=new T.InstancedMesh(geo,mat,cap);o.frustumCulled=false;o.count=0;o.visible=false;o.castShadow=!LITE;S.add(o);fxMesh.push(o);let list=[]
return{o,list,add(q){if(list.length>=cap)list.shift();q={p:new V,q:new T.Quaternion,s:new V(1,1,1),born:t,grow:.12,life:1,out:.3,...q};list.push(q);return q},
tick(d){let n=0;for(let i=list.length;i--;){let q=list[i],a=t-q.born;if(a>q.life||q.dead){q.end?.(q);list.splice(i,1);continue}if(a<0)continue
if(q.v){q.v.y-=(q.g??14)*d;q.p.addScaledVector(q.v,d);if(q.w)q.q.premultiply(tw.setFromAxisAngle(q.ax,q.w*d));if(q.p.y<q.low&&q.v.y<0){q.p.y=q.low;q.v.y*=-.32;q.v.x*=.5;q.v.z*=.5;q.w*=.4}}
let u=clamp01(a/q.grow),k=q.grow?1+(2.2*(u-1)+1.2)*(u-1)**2*1-0:1;k=q.grow?1-(1-u)**3+.16*sin(u*pi)*u:1;let e=clamp01((q.life-a)/q.out);P_.copy(q.p);if(q.sink)P_.y-=q.s.y*(1-ease(e));S_.copy(q.s);if(!q.v&&!q.fly)S_.y*=Math.max(.001,k);else S_.multiplyScalar(Math.max(.001,k));if(!q.sink)S_.multiplyScalar(Math.max(.001,ease(e)))
o.setMatrixAt(n,M_.compose(P_,q.q,S_));if(q.c)o.setColorAt(n,q.c);n++}
o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}}}
const tw=new T.Quaternion,turnTo=(d,roll=0)=>new T.Quaternion().setFromUnitVectors(UP,N_.copy(d).normalize()).multiply(new T.Quaternion().setFromAxisAngle(UP,roll))
// halkalardan örülen, yüzleri düz kesik biçim. rings: [y, yarıçap]; son nokta uçtur
function facet(sides,rings,wob,seed,tip=[0,1,0]){let q=()=>(seed=seed*16807%2147483647)/2147483647,R_=rings.map(([y,r])=>Array.from({length:sides},(_,i)=>{let a=i/sides*6.283+(q()-.5)*wob*.8,k=r*(1+(q()-.5)*wob);return[cos(a)*k,y+(q()-.5)*wob*.12,sin(a)*k]})),p=[]
for(let j=0;j<R_.length-1;j++)for(let i=0;i<sides;i++){let a=R_[j][i],b=R_[j][(i+1)%sides],c=R_[j+1][i],d=R_[j+1][(i+1)%sides];p.push(...a,...c,...b,...b,...c,...d)}
let l=R_.at(-1);for(let i=0;i<sides;i++)p.push(...l[i],...tip,...l[(i+1)%sides]);let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}
const iceMat=new T.ShaderMaterial({transparent:true,uniforms:{now:F.u0.now,tN:{value:noiseTex}},toneMapped:false,vertexShader:`varying vec3 e,n,l;void main(){l=position;mat4 m=modelViewMatrix*instanceMatrix;vec4 q=m*vec4(position,1.);e=q.xyz;vec3 s=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));n=normalize(mat3(m)*(normal/max(s,vec3(1e-6))));gl_Position=projectionMatrix*q;}`,
fragmentShader:`${NOISE}varying vec3 e,n,l;void main(){vec3 v=normalize(-e),N=normalize(n);float f=pow(1.-abs(dot(N,v)),2.2),d=clamp(dot(N,normalize(vec3(-.35,.8,.45)))*.5+.5,0.,1.),s=pow(max(dot(reflect(-normalize(vec3(-.35,.8,.45)),N),v),0.),26.);
float w=ns(vec2(l.x*3.+l.z*2.,l.y*5.))*.6+ns(vec2(l.z*9.,l.y*13.+l.x*7.))*.4,c=smoothstep(.62,.72,w);vec3 k=mix(vec3(.02,.13,.34),vec3(.2,.55,.86),d*d)+vec3(.28,.6,.8)*c*.35+vec3(.45,.85,1.1)*f*.75+vec3(1.1,1.25,1.35)*s;k+=vec3(.25,.5,.62)*smoothstep(.55,1.,l.y)*.6;
gl_FragColor=vec4(k,mix(.8,.97,f));
#include <colorspace_fragment>
}`})
const ice=solids(facet(6,[[0,.7],[.12,.92],[.6,1]],.3,17,[.18,1,-.1]),iceMat,LITE?70:130)
const stoneMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true});stoneMat.onBeforeCompile=s=>{s.uniforms.tN={value:noiseTex};s.vertexShader='varying vec3 lp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlp=position;');s.fragmentShader=NOISE+'varying vec3 lp;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat rn=ns(vec2(lp.x*4.+lp.z*3.,lp.y*7.))*.6+ns(vec2(lp.z*11.,lp.y*17.+lp.x*9.))*.4;diffuseColor.rgb*=mix(.5,1.45,smoothstep(.25,.75,rn));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.4,.33,.22),smoothstep(.6,1.,lp.y)*.3);')}
const ROCK=[0x57432f,0x463829,0x654d34,0x3c3128].map(c=>new T.Color(c)),rockInk=()=>ROCK[rand()*4|0]
const fang=solids(facet(6,[[0,1],[.3,.86],[.62,.55],[.84,.27]],.42,29,[.1,1,.06]),stoneMat,LITE?50:90)
const lump=(()=>{let g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,q=new V;for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);let k=1+.2*sin(q.x*5.1+1)*cos(q.y*4.3)+.14*sin(q.z*7.7+q.y*3);p.setXYZ(i,q.x*k,q.y*k*.92,q.z*k)}g.computeVertexNormals();return g})()
const rocks=solids(lump,stoneMat,LITE?60:120)
// göktaşı: siyah kabuk, çatlaklarından kor görünür
const lavaU={now:F.u0.now,tN:{value:noiseTex},heat:{value:1}},meteor=new T.Mesh(lump,new T.ShaderMaterial({uniforms:lavaU,toneMapped:false,vertexShader:'varying vec3 l,n;void main(){l=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`${NOISE}uniform float now,heat;varying vec3 l,n;void main(){float a=ns(l.xy*5.+l.z*4.)*.6+ns(l.zy*11.+l.x*9.)*.4,c=1.-smoothstep(0.,.075,abs(a-.5));vec3 k=vec3(.010,.006,.005)*(1.4+n.y)+vec3(1.7,.3,.012)*c*heat+vec3(.5,.06,.004)*smoothstep(.1,1.,-n.y)*.3+vec3(.8,.12,.008)*pow(1.-abs(n.z),3.)*.6;gl_FragColor=vec4(k,1.);}`}));meteor.visible=false;meteor.frustumCulled=false;S.add(meteor);fxMesh.push(meteor)
// --- şimşek: kırık çizgi her 45 ms'de yeniden çizilir, dalları vardır
const AP=LITE?700:1500,aPos=new Float32Array(AP*6),aInk=new Float32Array(AP*8),aUv=new Float32Array(AP*2),aGeo=new T.BufferGeometry,dyn=(a,n)=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage)
aGeo.setAttribute('position',dyn(aPos,3));aGeo.setAttribute('ink',dyn(aInk,4));for(let i=0;i<AP;i++){aUv[i*2]=-1;aUv[i*2+1]=1}aGeo.setAttribute('v',new T.BufferAttribute(aUv,1));{let x=[];for(let i=0;i<AP-1;i++){let q=i*2;x.push(q,q+1,q+2,q+1,q+3,q+2)}aGeo.setIndex(x)}
const arcMesh=new T.Mesh(aGeo,new T.ShaderMaterial({...F.glsl,vertexShader:'attribute vec4 ink;attribute float v;varying vec4 c;varying float u;void main(){c=ink;u=v;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec4 c;varying float u;void main(){float d=abs(u);float k=smoothstep(.17,.07,d),g=exp(-d*4.2)*smoothstep(1.,.6,d);gl_FragColor=vec4((vec3(1.5,1.55,1.9)*k+c.rgb*g*.9)*c.a,k*c.a*.5);}'}));arcMesh.frustumCulled=false;arcMesh.visible=false;arcMesh.renderOrder=4;S.add(arcMesh);fxMesh.push(arcMesh)
const arcs=[];let an=0,hs=1;const hr=()=>(hs=hs*16807%2147483647)/2147483647,A0=new V,A1=new V,A2=new V,A3=new V
function arc(a,b,o={}){let q={a,b,born:t,life:.3,w:.12,jag:.16,forks:0,ink:look().mid,seed:1+(rand()*1e6|0),...o};arcs.push(q);return q}
function strip(a,b,w,jag,ink,al,forks){let len=a.distanceTo(b),n=Math.max(3,Math.min(40,Math.ceil(len/.2)));if(an+n+3>AP)return;let d=A0.copy(b).sub(a).normalize().clone(),x=new V().crossVectors(d,Math.abs(d.y)>.9?new V(1,0,0):UP).normalize(),y=new V().crossVectors(d,x),pts=[],ox=0,oy=0,amp=jag*Math.sqrt(len)
for(let i=0;i<=n;i++){let u=i/n,e=Math.min(1,Math.min(u,1-u)*5+(i==0||i==n?0:.25));ox=ox*.62+(hr()-.5)*amp;oy=oy*.62+(hr()-.5)*amp;pts.push(new V().lerpVectors(a,b,u).addScaledVector(x,ox*e).addScaledVector(y,oy*e))}
let put=(p,s,k)=>{let i=an*6;aPos[i]=p.x-s.x;aPos[i+1]=p.y-s.y;aPos[i+2]=p.z-s.z;aPos[i+3]=p.x+s.x;aPos[i+4]=p.y+s.y;aPos[i+5]=p.z+s.z;for(let j=0;j<2;j++)aInk.set([ink[0],ink[1],ink[2],k],an*8+j*4);an++}
put(pts[0],A3.set(0,0,0),0);for(let i=0;i<=n;i++){A1.copy(pts[Math.min(n,i+1)]).sub(pts[Math.max(0,i-1)]);A2.copy(C.position).sub(pts[i]);A3.crossVectors(A1,A2).normalize().multiplyScalar(w*(forks<0?1-.8*i/n:1));put(pts[i],A3,al*(forks<0?1-i/n*.7:1))}put(pts[n],A3.set(0,0,0),0)
for(let i=0;i<forks;i++){let j=1+(hr()*(n-2)|0),p=pts[j],l=len*(.12+.2*hr()),e=d.clone().multiplyScalar(.7).addScaledVector(x,(hr()-.5)*2.2).addScaledVector(y,(hr()-.5)*2.2).normalize().multiplyScalar(l).add(p);if(e.y<.06)e.y=.06;strip(p,e,w*.5,jag*1.1,ink,al*.75,-1)}}
function arcTick(){an=0;for(let i=arcs.length;i--;){let q=arcs[i],a=t-q.born;if(a>=q.life){arcs.splice(i,1);continue}if(a<0)continue;let f=Math.floor(a/.045);hs=q.seed+f*7919;hr();let k=1-a/q.life,al=Math.sqrt(k)*(.65+.35*hr())*(F.calm()?.6:1);strip(q.a.isVector3?q.a:q.a(),q.b.isVector3?q.b:q.b(),q.w*(.55+.45*k),q.jag,q.ink,al,q.forks)}
aGeo.setDrawRange(0,Math.max(0,an-1)*6);arcMesh.visible=an>1;if(an)for(let k of ['position','ink'])aGeo.attributes[k].needsUpdate=true}
// --- yer lekeleri. kind 0: nişan halkası, 1: kırağı, 2: korlu yanık
const decals=[0,1,2,3].map(i=>{let u={now:F.u0.now,tN:{value:noiseTex},kind:{value:0},k:{value:0},a:{value:1},ink:{value:new V}},o=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-pi/2),new T.ShaderMaterial({...F.glsl,uniforms:u,vertexShader:'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`${NOISE}varying vec2 u;uniform float now,kind,k,a;uniform vec3 ink;void main(){float r=length(u),g=atan(u.y,u.x);if(r>1.)discard;vec3 c=vec3(0.);float o=0.;
if(kind<.5){float e=smoothstep(.03,.0,abs(r-.95))+.7*smoothstep(.018,.0,abs(r-.82)),s=step(.5,fract(g*3.8197+now*.35))*smoothstep(.05,.03,abs(r-.885)),f=smoothstep(k,k-.04,r)*(.1+.22*smoothstep(k-.3,k,r));c=ink*(e+s*.8+f)*a;}
else if(kind<1.5){float n=ns(u*7.)*.6+ns(u*19.)*.4,b=smoothstep(k,k-.28,r+(n-.5)*.42),v=1.-smoothstep(0.,.07,abs(ns(u*11.+3.)-.5)),w=1.-smoothstep(0.,.06,abs(ns(u*26.)-.5)),z=smoothstep(.0,.35,b)*(1.-b);o=b*.62*a;c=(vec3(.26,.47,.6)*(.45+.6*n)+vec3(.4,.7,.85)*(v*.5+w*.25)+ink*z*.8)*b*a*.75;}
else{float n=ns(u*6.)*.6+ns(u*17.)*.4,b=smoothstep(1.,.45,r+(n-.5)*.7),v=1.-smoothstep(0.,.05+.05*k,abs(ns(u*8.+5.)*.7+ns(u*21.)*.3-.5));o=b*.8*a;c=vec3(.012,.009,.008)*o+ink*v*b*k*(.75+.25*sin(now*5.+n*20.))*smoothstep(1.,.2,r);}
gl_FragColor=vec4(c,o);}`}));o.visible=false;o.renderOrder=1;S.add(o);fxMesh.push(o);o.position.y=.05+i*.006;return{o,u,end:0}})
function decal(kind,p,r,life,ink,fn){let q=decals.reduce((a,b)=>a.end<b.end?a:b);Object.assign(q,{born:t,end:t+life,life,fn});q.u.kind.value=kind;q.u.ink.value.set(...ink);q.o.position.x=p.x;q.o.position.z=p.z;q.o.scale.setScalar(r);q.u.a.value=q.u.k.value=0;return q}
const decalTick=()=>{for(let q of decals){let on=q.end>t;q.o.visible=on;if(on){let a=t-q.born;[q.u.k.value,q.u.a.value]=q.fn(a,q.life-a)}}}
// --- düşmanı saran buz: gövdenin ağını ve kemiklerini paylaşan kesik yüzlü kabuk. Donan düşman kıpırdamaz
const coats=[]
function coatMat(){let m=new T.MeshBasicMaterial({transparent:true,toneMapped:false,fog:false}),u=m.userData.u={w:{value:.03},k:{value:0},tN:{value:noiseTex}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='uniform float w;varying vec3 ep,bp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbp=position;transformed+=normalize(normal)*w;').replace('#include <project_vertex>','#include <project_vertex>\nep=mvPosition.xyz;')
s.fragmentShader='uniform float k;varying vec3 ep,bp;'+NOISE+s.fragmentShader.replace('#include <opaque_fragment>',`vec3 N=normalize(cross(dFdx(ep),dFdy(ep))),v=normalize(-ep);float f=pow(1.-abs(dot(N,v)),1.6),n=ns(vec2(bp.x*4.+bp.z*3.,bp.y*4.))*.6+ns(vec2(bp.z*11.+bp.x*8.,bp.y*12.))*.4,s=pow(max(dot(reflect(-normalize(vec3(-.35,.8,.45)),N),v),0.),14.),c=1.-smoothstep(0.,.05,abs(n-.52));if(n>k*1.3)discard;gl_FragColor=vec4(vec3(.05,.24,.48)*(.5+.6*N.y)+vec3(.35,.72,.95)*f*.8+vec3(.5,.8,.95)*c*.4+vec3(1.,1.15,1.25)*s*.8,.6+.35*f);
#include <colorspace_fragment>
#define opaque_done`)};m.customProgramCacheKey=()=>'buyubuz';return m}
function freeze(e,life){let old=coats.find(c=>c.e==e);if(old){old.end=Math.max(old.end,t+life);return old}let m=coatMat(),list=[],all=[];e.traverse(o=>{if(o.isMesh&&o.visible&&!o.isInstancedMesh&&(o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial)&&!o.material.transparent&&o.geometry.attributes.normal)all.push(o)})
for(let o of all.slice(0,LITE?4:9)){let q;if(o.isSkinnedMesh){q=new T.SkinnedMesh(o.geometry,m);q.bind(o.skeleton,o.bindMatrix)}else q=new T.Mesh(o.geometry,m);q.position.copy(o.position);q.quaternion.copy(o.quaternion);q.scale.copy(o.scale);q.frustumCulled=false;q.castShadow=false;o.parent.add(q);let s=o.getWorldScale(new V);m.userData.u.w.value=.022/Math.max(.01,(s.x+s.y+s.z)/3);list.push(q)}
let c={e,m,list,born:t,end:t+life};coats.push(c);return c}
function thaw(c){for(let q of c.list)q.removeFromParent();c.m.dispose();coats.splice(coats.indexOf(c),1)}
function coatTick(){for(let c of coats.slice()){c.m.userData.u.k.value=ease(clamp01((t-c.born)/.16));if(t>c.end||!en.includes(c.e)){thaw(c);if(en.includes(c.e))c.crack?.()}}}
{let h0=globalThis.foeHeld;globalThis.foeHeld=e=>coats.some(c=>c.e==e)||h0?.(e)}
// --- havaya kalkan düşman: yalnız görüntü
const tossed=[];const toss=(e,h,s)=>{tossed.push({e,h,s,at:t})}
// --- hasar ve tepki
let hitNo=0
function strike(e,dmg,dir,{a=.85,hold=.05,push=.5,deg=16,time=.2}={}){if(!en.includes(e))return;let was=[spellQuiet,hitKind,numberFor];spellQuiet=true;hitKind='skill';numberFor=e;try{hurt(e,power()*dmg)}finally{[spellQuiet,hitKind,numberFor]=was}
if(!en.includes(e))return;F.kick(e,dir,a,F.holdFor(hold));if(e.kick)Object.assign(e.kick,{lv:1,time,push:e.b?0:push,deg:e.b?deg*.3:deg,x:dir.x,z:dir.z,side:0,shown:true,pale:true})}
const bodyOf=e=>new V(e.position.x+(e.foot?.x||0),.85*Math.max(1,e.scale.y*.85),e.position.z+(e.foot?.z||0)),inside=(p,r)=>en.filter(e=>Math.hypot(e.position.x-p.x,e.position.z-p.z)<r)
const away=(e,p)=>{let v=new V(e.position.x-p.x,0,e.position.z-p.z);return v.lengthSq()<.02?new V(sin(hero.rotation.y),0,cos(hero.rotation.y)):v.normalize()}
const dust=(p,n,s=.7,c=[.2,.165,.125])=>{for(let i=few(n);i--;){let a=spin(),v=rr(.4,2.2);F.dotFx(new V(p.x+cos(a)*.2,rr(.1,.4),p.z+sin(a)*.2),[cos(a)*v,rr(.4,1.5),sin(a)*v],c,{kind:2,life:rr(.6,1.2),size:s*rr(.6,1.2),g:-.3,drag:2.4})}}
const chips=(p,n,c,fast=5,up=5,size=.05)=>{for(let i=few(n);i--;){let a=spin(),v=fast*rr(.3,1);F.dotFx(p,[cos(a)*v,up*rr(.2,1.1),sin(a)*v],mul(c,rr(.6,1.2)),{kind:3,life:rr(.45,.95),size:size*rr(.5,1.5),g:13,drag:.8})}}
const debris=(p,n,s=.12,fast=4,up=5)=>{for(let i=few(n);i--;){let a=spin(),v=fast*rr(.3,1),k=s*rr(.45,1.3);rocks.add({p:p.clone(),v:new V(cos(a)*v,up*rr(.35,1.1),sin(a)*v),w:rr(4,14),ax:new V(rr(-1,1),rr(-1,1),rr(-1,1)).normalize(),low:k*.6,s:new V(k,k*rr(.7,1),k*rr(.8,1.2)),grow:0,life:rr(1,1.7),out:.3,c:rockInk()})}}
const quake=(a,len=.22,dir=null,z=.015)=>F.quakeCam(a,dir,len,z)
const tipNow=()=>cast.tip.clone()
const flash=(p,c,r,life=.12)=>F.flat(F.RAYS,p,mul(c,dimK()),{face:1,from:r*.55,to:r,life,ax:[1,0,spin()],ay:[0,1,0],full:true})
const crystals=(p,n,r,h,life,lean=.5,wait=0)=>{for(let i=0;i<n;i++){let a=i/n*6.283+rr(-.3,.3),q=r*rr(.7,1.1),hh=h*rr(.6,1.15),w=hh*rr(.16,.24);ice.add({p:new V(p.x+cos(a)*q,-.05,p.z+sin(a)*q),q:turnTo(new V(cos(a)*lean*rr(.6,1.3),1,sin(a)*lean*rr(.6,1.3)),spin()),s:new V(w,hh,w),born:t+wait+rand()*.05,grow:.13,life:life+wait+rr(0,.08),out:.05,end:q=>shatter(q.p,q.s.y,3)})}}
const SNOW=[.55,.95,1.25],shatter=(p,h,n)=>{let q=new V(p.x,h*.5,p.z);chips(q,n,[.4,.72,.95],3.4,3.6,.05);F.dotFx(q,[rr(-.5,.5),rr(.3,1),rr(-.5,.5)],[.22,.34,.42],{kind:2,life:rr(.4,.8),size:h*.6,g:-.2,drag:2})}
// ============ ATEŞ · Meteor (alan)
function castMeteor(e,to){let c=flatP(e?e.position:to),dir=away({position:c},P),sd=sideOf(dir),R0=2.7,fall=.78,from=c.clone().addScaledVector(dir,-2.2).addScaledVector(sd,-3.4).setY(8.5),land=c.clone().setY(.35),v=land.clone().sub(from).normalize(),at=new V
decal(0,c,R0,fall+.05,[1.5,.42,.05],(a,b)=>[a/fall,Math.min(1,a*8)]);let drip=0
run(fall,(k,d)=>{let q=k**1.35;at.lerpVectors(from,land,q);meteor.visible=true;meteor.position.copy(at);meteor.scale.setScalar(.85);meteor.rotation.set(t*5,t*3,0);F.lightUp(at,0xff7a2a,40,.12,null,Math.max(1.2,at.y))
drip+=d;while(drip>0){drip-=LITE?.012:.006;let o=new V(rr(-.5,.5),rr(-.5,.5),rr(-.5,.5));spellFx.wisps.push({p:at.clone().add(o).addScaledVector(v,-.6),v:v.clone().multiplyScalar(rr(0,2)),dir:v.clone(),born:t,life:rr(.22,.42),r:rr(.2,.38),long:rr(1.1,2.3),seed:rand(),hot:rr(.55,.95),line:.5});if(rand()<.22)F.dotFx(at.clone().add(o),[rr(-.4,.4),rr(0,.8),rr(-.4,.4)],[.1,.075,.065],{kind:2,life:rr(.6,1.1),size:rr(.5,.9),g:-.4,drag:1.5});F.dotFx(at.clone().add(o),[-v.x*rr(0,3)+rr(-1,1),-v.y*rr(0,3),-v.z*rr(0,3)+rr(-1,1)],look().mid,{life:rr(.3,.7),size:rr(.03,.06),g:3,drag:1.6})}},()=>{meteor.visible=false
let m=c.clone().setY(.5);flash(m,look().core,2.5,.13);spellFx.pops.push({p:m,born:t,life:.14,r:1,a:.75*dimK(),hot:.85,seed:rand()});F.ringFx(c,mul(look().mid,1.2*dimK()),R0*1.25,.42);F.ringFx(c,mul(look().edge,.9*dimK()),R0*.8,.6,{wait:.06});F.crackFx(c,[1.6,.4,.04],R0*1.05,1.2);F.lightUp(m,0xff8a35,130,.55,null,1.6);quake(.55,.32)
debris(m,16,.17,5.5,7);chips(m,26,[.09,.07,.06],7,7,.06);dust(c,12,1.2,[.13,.1,.085]);for(let i=few(14);i--;)F.dotFx(new V(c.x+rr(-.6,.6),rr(.3,1),c.z+rr(-.6,.6)),[rr(-.5,.5),rr(2,5),rr(-.5,.5)],[.1,.075,.06],{kind:2,life:rr(1,1.7),size:rr(1,1.7),g:-.5,drag:1.6});F.spray(m,36,look().mid,{fast:10,up:6,life:.55,size:.05,g:10,drag:1.6})
for(let i=few(22);i--;){let a=spin(),s=rr(2,5.5);spellFx.gobs.push({p:m.clone(),v:new V(cos(a)*s,rr(2.5,6),sin(a)*s),born:t,life:rr(.7,1.2),r:rr(.08,.16),seed:rand()*9,hot:.8})}
for(let i=0,n=few(26);i<n;i++){let a=i/n*6.283,x=cos(a),z=sin(a);for(let j=0;j<4;j++){let q=R0*(.25+.75*j/3)*rr(.9,1.05);spellFx.wisps.push({p:new V(c.x+x*q,.08,c.z+z*q),v:new V(x*2,.5,z*2),dir:new V(-x*.15,-1,-z*.15).normalize(),born:t+j*.05,life:rr(.3,.5),r:rr(.15,.25),long:rr(.9,1.7),seed:rand(),hot:.9})}}
for(let e of inside(c,R0+.3))strike(e,6,away(e,c),{push:.9,deg:26,time:.3,hold:.08})
let burn=2.4;decal(2,c,R0*1.1,burn+.7,[1.9,.5,.04],(a,b)=>[clamp01(b/2.4),clamp01(b/.8)]);let owe=0,tick=.6
run(burn,(k,d)=>{owe+=d*(LITE?40:105)*(1-k*.75);while(owe>1){owe--;let a=spin(),q=R0*Math.sqrt(rand())*.92;spellFx.wisps.push({p:new V(c.x+cos(a)*q,.05,c.z+sin(a)*q),v:new V(0,rr(.4,1),0),dir:new V(rr(-.12,.12),-1,rr(-.12,.12)).normalize(),born:t,life:rr(.3,.55),r:rr(.09,.18)*(1-k*.4),long:rr(.5,1.15)*(1-k*.4),seed:rand(),hot:.7})}
if((tick-=d)<0){tick=.6;for(let e of inside(c,R0))strike(e,.5,away(e,c),{a:.2,push:.05,deg:3,hold:0})}})})}
// ============ BUZ · Buz Mızrağı (tekil): üç mızrak art arda, üçüncüsü dondurur
function castLance(e){let base=tipNow(),fw=new V(sin(hero.rotation.y),0,cos(hero.rotation.y)),sd=sideOf(fw);flash(base,look().mid,.6)
for(let i=0;i<3;i++){let side=(i-1)*.62,at=base.clone().addScaledVector(sd,side).addScaledVector(fw,-.1).setY(base.y+.5-Math.abs(i-1)*.2),wait=.24+i*.15,go=false,last=i==2,k=last?1.25:1,aim=fw.clone(),q=ice.add({fly:true,p:at,q:turnTo(fw),s:new V(.12*k,1.25*k,.12*k),grow:.1,life:3,out:.01}),old=new V
F.spray(at,5,SNOW,{fast:1.6,up:1,life:.3,size:.03,g:1})
jobs.push({from:t,len:3,fn(u,d,a){if(a<wait){at.y+=.12*d;let m=e&&en.includes(e)?bodyOf(e):base.clone().addScaledVector(fw,6);aim.copy(m).sub(at).normalize();q.q.copy(turnTo(aim));return}
let m=e&&en.includes(e)?bodyOf(e).add(new V(0,(1-i)*.18,0)):base.clone().addScaledVector(fw,6),go=17*d;aim.copy(m).sub(at);let l=aim.length();aim.normalize();q.q.copy(turnTo(aim));old.copy(at)
if(l>go+.75){at.addScaledVector(aim,go);F.flat(F.STREAK,at.clone().addScaledVector(aim,-.35),mul(look().mid,.55),{face:0,from:.5,to:.7,life:.14,ax:[aim.x,aim.y,aim.z],ay:[0,.2,0],full:true});for(let j=0;j<(LITE?2:4);j++)F.dotFx(at.clone().addScaledVector(aim,-rr(0,.5)),[rr(-.5,.5)+aim.x*2,rr(-.3,.6),rr(-.5,.5)+aim.z*2],j%2?SNOW:look().edge,{kind:j%2?1:0,life:rr(.25,.5),size:rr(.03,.06),g:1.5,drag:2.5});if(rand()<.4)F.dotFx(at,[0,.1,0],[.13,.2,.26],{kind:2,life:.45,size:.3,g:0,drag:1});return}
q.dead=true;this.stop=true;let p=m.clone().addScaledVector(aim,-.35);flash(p,look().mid,last?1:.6,.09);chips(p,last?18:9,[.45,.78,1],4.5,4,.055);F.spray(p,10,SNOW,{dir:aim.clone().negate(),wide:1.1,fast:5,up:3,life:.35,size:.035,g:8});F.lightUp(p,look().hex,last?50:24,.2,null,1)
if(!e||!en.includes(e))return;strike(e,last?1.6:.9,aim.clone().setY(0).normalize(),last?{push:.3,deg:8}:{push:.28,deg:12,time:.14})
if(last){decal(1,flatP(e.position),1.25,2.1,look().mid,(a,b)=>[clamp01(a/.25)*1.05,clamp01(b/.5)]);crystals(e.position,8,.52,.62,1.35,.6);freeze(e,1.35).crack=()=>{let p=bodyOf(e);F.ringFx(e.position,mul(look().mid,.7*dimK()),1.5,.3);flash(p,look().mid,1.1,.1);chips(p,34,[.45,.78,1],5.5,5.5,.075);F.spray(p,18,SNOW,{fast:6,up:4,life:.45,size:.04,g:9});strike(e,1.4,fw,{push:.45,deg:15});quake(.2,.18,fw)}}}})}}
// ============ BUZ · Ayaz Çemberi (alan): büyücünün çevresinden dışa koşan buz dikenleri
function castNova(){let c=flatP(P),R0=3.7,v=9,hold=1.45;flash(tipNow(),look().core,.8);F.ringFx(c,mul(look().mid,1*dimK()),R0*1.08,.45);F.lightUp(c,look().hex,70,.5,null,1.5);quake(.3,.24)
decal(1,c,R0*1.12,hold+1.5,look().mid,(a,b)=>[ease(clamp01(a/.42))*1.08,clamp01(b/.9)])
for(let j=0;j<4;j++){let r=1.15+j*.82,n=few([9,14,19,25][j]);for(let i=0;i<n;i++){let a=(i+.5*(j%2))/n*6.283+rr(-.1,.1),q=r+rr(-.2,.2),h=(.42+j*.2)*rr(.65,1.25),w=h*rr(.17,.25),wait=(q-1)/v;ice.add({p:new V(c.x+cos(a)*q,-.05,c.z+sin(a)*q),q:turnTo(new V(cos(a)*rr(.45,.8),1,sin(a)*rr(.45,.8)),spin()),s:new V(w,h,w),born:t+wait,grow:.12,life:hold+wait*.4+rand()*.06,out:.04,end:z=>shatter(z.p,z.s.y,LITE?2:4)})}
later((r-1)/v,()=>{for(let i=few(14);i--;){let a=spin();F.dotFx(new V(c.x+cos(a)*r,.2,c.z+sin(a)*r),[cos(a)*3,rr(.4,1.6),sin(a)*3],i%3?SNOW:[.16,.25,.32],{kind:i%3?0:2,life:rr(.4,.8),size:i%3?.04:rr(.5,.8),g:i%3?4:0,drag:2.2})}})}
let snow=0;run(hold,(k,d)=>{snow+=d*50;while(snow>1){snow--;let a=spin(),q=R0*Math.sqrt(rand());F.dotFx(new V(c.x+cos(a)*q,rr(.1,1.6),c.z+sin(a)*q),[-sin(a)*1.2,rr(-.2,.5),cos(a)*1.2],SNOW,{kind:1,life:rr(.4,.8),size:rr(.025,.05),g:.4,drag:.6})}},()=>{F.ringFx(c,mul(look().mid,.7*dimK()),R0*1.15,.35);quake(.25,.2)})
for(let e of inside(c,R0+.35)){let l=Math.max(0,(Math.hypot(e.position.x-c.x,e.position.z-c.z)-1)/v);later(l,()=>{strike(e,1.5,away(e,c),{push:.35,deg:10});crystals(e.position,5,.45,.5,hold-l,.5);freeze(e,hold-l).crack=()=>{chips(bodyOf(e),20,[.45,.78,1],5,5,.07);strike(e,2,away(e,c),{push:.6,deg:18})}})}}
// ============ ELEKTRİK · Yıldırım (tekil): gökten tek büyük şimşek
const ELEC=()=>look().mid,tingle=(e,s)=>{let owe=0;run(s,(k,d)=>{if(!en.includes(e))return;owe+=d;if(owe>.05){owe=0;let b=bodyOf(e),q=()=>b.clone().add(new V(rr(-.45,.45),rr(-.75,.75),rr(-.45,.45)));arc(q(),q(),{w:.045,life:.09,jag:.2});if(rand()<.5)F.dotFx(q(),[rr(-1,1),rr(0,2),rr(-1,1)],ELEC(),{life:.3,size:.03,g:6})}})}
function castBolt(e,to){let c=flatP(e?e.position:to),tip=tipNow(),sky=c.clone().add(new V(rr(-.8,.8),11,rr(-.8,.8))),lead=.3;arc(tip,tip.clone().add(new V(0,9,0)),{w:.07,life:.22,jag:.14,forks:2});flash(tip,look().core,.8);F.lightUp(tip,look().hex,40,.2)
decal(0,c,1.15,lead+.1,mul(ELEC(),.8),(a,b)=>[a/lead,Math.min(1,a*9)]);run(lead,(k,d)=>{if(rand()<d*26){let a=spin();arc(new V(c.x+cos(a)*rr(.5,1.1),.06,c.z+sin(a)*rr(.5,1.1)),new V(c.x+cos(a)*.3,rr(.4,1.8),c.z+sin(a)*.3),{w:.04,life:.1})}F.dotFx(new V(c.x+rr(-1,1),rr(.1,.5),c.z+rr(-1,1)),[0,rr(1,3),0],ELEC(),{life:.3,size:.035,g:-3,drag:1})},()=>{let foot=c.clone().setY(.08),m=c.clone().setY(1)
arc(sky,foot,{w:.6,life:.4,jag:.13,forks:7});arc(sky.clone().add(new V(.3,0,.2)),m,{w:.2,life:.24,jag:.2,forks:4});later(.13,()=>arc(sky,foot,{w:.42,life:.24,jag:.15,forks:5}))
flash(m,look().core,2,.1);F.lightUp(m,0xb8b0ff,150,.32,null,2.4);F.ringFx(c,mul(ELEC(),1.1*dimK()),1.9,.3);F.crackFx(c,mul(look().edge,1.2),1.3,.9);decal(2,c,1.25,1.7,mul(ELEC(),.9),(a,b)=>[clamp01(1-a/1.1),clamp01(b/.6)]);quake(.45,.24)
for(let i=0;i<7;i++){let a=i/7*6.283+rr(-.3,.3),r=rr(1.1,2.1);arc(foot.clone(),new V(c.x+cos(a)*r,.07,c.z+sin(a)*r),{w:.1,life:rr(.18,.36),jag:.2,forks:1})}
F.spray(m,34,look().core,{fast:9,up:6,life:.4,size:.04,g:12,drag:1.4});chips(foot,14,[.1,.09,.1],5,6);dust(c,5,.8,[.12,.11,.15]);if(e&&en.includes(e)){strike(e,5,away(e,P),{push:.55,deg:22,time:.28,hold:.09});tingle(e,.9)}})}
// ============ ELEKTRİK · Zincir Şimşek (alan): düşmandan düşmana sıçrar
function castChain(e){let list=[],left=en.slice(),at=P;if(e)list.push(e);left=left.filter(x=>x!=e);while(list.length<6&&left.length){let l=list.at(-1)||{position:at};left.sort((a,b)=>a.position.distanceTo(l.position)-b.position.distanceTo(l.position));if(left[0].position.distanceTo(l.position)>5)break;list.push(left.shift())}
flash(tipNow(),look().core,.9);let step=.1;list.forEach((f,i)=>later(i*step,()=>{if(!en.includes(f))return;let from=i?bodyOf(list[i-1]):tipNow,to_=bodyOf(f),hold=.42+(list.length-i)*.07,a=i?()=>bodyOf(list[i-1]):()=>cast.tip;arc(a,()=>bodyOf(f),{w:.34,life:hold,jag:.2,forks:3});arc(a,()=>bodyOf(f),{w:.16,life:hold*.9,jag:.34,forks:1})
flash(to_,look().core,.95,.09);F.lightUp(to_,look().hex,55,.2,null,1.4);F.ringFx(f.position,mul(ELEC(),.8*dimK()),1,.25);F.spray(to_,14,look().core,{fast:6,up:4,life:.32,size:.035,g:10});for(let j=0;j<3;j++){let g=spin(),r=rr(.6,1.1);arc(to_.clone(),new V(to_.x+cos(g)*r,.07,to_.z+sin(g)*r),{w:.07,life:.2,jag:.2})}
let d=i?away(f,list[i-1].position):away(f,P);strike(f,2.4*.9**i,d,{push:.35,deg:14});tingle(f,.8);if(!i)quake(.18,.16,d)}))}
// ============ TOPRAK · Kaya Savurma (tekil): yerden sökülen kaya havada toplanır, sonra fırlar
function castBoulder(e,to){let fw=new V(sin(hero.rotation.y),0,cos(hero.rotation.y)),sd=sideOf(fw),g=flatP(P).addScaledVector(fw,.75).addScaledVector(sd,-.95),R0=.52,rise=.42,at=g.clone().setY(-.3),core=rocks.add({fly:true,p:at,s:new V(R0,R0,R0),grow:.18,life:4,out:.01,c:ROCK[0]}),turn=new V(.3,.8,.5).normalize()
F.crackFx(g,[.7,.42,.12],1.1,1);dust(g,7,.8);debris(g.clone().setY(.1),8,.1,2.5,4);quake(.16,.16)
for(let i=0;i<few(9);i++){let a=spin(),q=rocks.add({fly:true,p:new V(g.x+cos(a)*1.1,.05,g.z+sin(a)*1.1),s:new V(1,1,1).multiplyScalar(rr(.07,.15)),q:turnTo(new V(rr(-1,1),1,rr(-1,1))),grow:.08,life:rise,out:.02,c:rockInk()}),p0=q.p.clone(),w=spin();run(rise,k=>{let u=ease(k);q.p.lerpVectors(p0,at,u*.9);q.p.y+=sin(k*pi)*.4;q.p.x+=cos(w+k*6)*.25*(1-k);q.p.z+=sin(w+k*6)*.25*(1-k)})}
run(rise,(k,d)=>{at.y=-.3+1.75*ease(k);core.q.premultiply(tw.setFromAxisAngle(turn,d*(2+k*6)));if(rand()<.6)F.dotFx(at.clone().add(new V(rr(-.3,.3),-.4,rr(-.3,.3))),[0,-.5,0],[.16,.13,.1],{kind:2,life:.5,size:.35,g:1})},()=>{let from=at.clone(),m0=e&&en.includes(e)?bodyOf(e):to,len=Math.max(.2,from.distanceTo(m0)/13);F.ringFx(g,[.55,.4,.2],1,.25)
run(len,(k,d)=>{let m=e&&en.includes(e)?bodyOf(e):to;at.lerpVectors(from,m,k);at.y+=sin(k*pi)*.55;core.q.premultiply(tw.setFromAxisAngle(sd,d*13));F.dotFx(at.clone().add(new V(rr(-.25,.25),rr(-.25,.25),rr(-.25,.25))),[rr(-.3,.3),.2,rr(-.3,.3)],[.24,.2,.15],{kind:2,life:.55,size:rr(.35,.6),g:0,drag:1});chips(at,1,[.2,.16,.12],1.2,1)},()=>{core.dead=true;let p=at.clone(),d=away(e||{position:p},P);debris(p,18,.2,4.6,4.6);chips(p,26,[.26,.21,.15],6,5.5,.07);dust(p,11,1);flash(p,mul(look().mid,.9),1.2,.09);F.ringFx(p,[.75,.55,.28],1.9,.32);F.crackFx(p,[.5,.33,.12],1.25,1);F.lightUp(p,look().hex,30,.2,null,1.2);quake(.42,.26,d,.02);if(e)strike(e,4.2,d,{push:1.05,deg:27,time:.36,hold:.1})})})}
// ============ TOPRAK · Yer Yaran (alan): öne doğru koşan kaya dişleri düşmanları havaya kaldırır
function castFangs(e,to){let fw=away({position:e?e.position:to},P),sd=sideOf(fw),v=13,L0=7.6,stay=1.5;quake(.3,.55);dust(flatP(P).addScaledVector(fw,.8),5,.7)
for(let x=1.1,i=0;x<L0;x+=.42,i++){let k=x/L0,wide=.25+.75*k,wait=(x-1)/v,c=flatP(P).addScaledVector(fw,x);later(wait,()=>{for(let j=0,n=i%2?2:3;j<n;j++){let s=(j-(n-1)/2)*(1.15*wide)+rr(-.16,.16),mid=1-Math.abs(s)/(1.3*wide+.3),h=(.55+1.15*k)*(.5+.7*mid)*rr(.8,1.2),w=h*rr(.3,.42),p=c.clone().addScaledVector(sd,s).setY(-.06);fang.add({p,q:turnTo(fw.clone().multiplyScalar(rr(.25,.5)).addScaledVector(sd,s*.35).setY(1),spin()),s:new V(w,h,w),grow:.11,life:stay+rr(0,.25),out:.3,sink:true,c:rockInk()})}
debris(c.clone().setY(.15),LITE?1:3,.09,2.6,5);chips(c.clone().setY(.2),6,[.24,.19,.14],2.6,5.5,.05);if(i%3==0)dust(c,2,.7);if(i%4==1)F.crackFx(c,[.95,.5,.1],1.05,1.1);if(i%5==0)F.lightUp(c,look().hex,26,.2,null,.8)})}
later(stay+.15,()=>{for(let x=2;x<L0;x+=1.1)dust(flatP(P).addScaledVector(fw,x),2,.7)})
for(let f of en.slice()){let r=f.position.clone().sub(P).setY(0),x=r.dot(fw),s=Math.abs(r.dot(sd));if(x>.4&&x<L0+.4&&s<.5+1.3*x/L0)later((x-1)/v,()=>{toss(f,1.7,.7);strike(f,3.6,fw,{push:.5,deg:20,time:.5,hold:.05})})}}
// --- liste ve GM denemesi. foes: kuklaların büyücüye göre yerleri [ileri, yan]
const DR=globalThis.DRAFTS={
meteor:{n:'Ateş · Meteor',el:'fire',form:1,slow:.7,go:castMeteor,foes:[[5.4,0],[4.6,1.5],[4.6,-1.5],[6.5,1.1],[6.5,-1.1]]},
mizrak:{n:'Buz · Buz Mızrağı',el:'ice',form:0,slow:1,go:castLance,foes:[[5.4,0]]},
ayaz:{n:'Buz · Ayaz Çemberi',el:'ice',form:1,slow:.75,go:castNova,foes:[[2.5,.3],[2,2.1],[2,-1.9],[-.6,2.8],[-.5,-2.9],[3.1,-1.6]]},
yildirim:{n:'Elektrik · Yıldırım',el:'bolt',form:1,slow:.8,go:castBolt,foes:[[5,0]]},
zincir:{n:'Elektrik · Zincir Şimşek',el:'bolt',form:0,slow:1,go:castChain,foes:[[4,.4],[4.6,2.9],[7,2.2],[7.2,-.8],[4.9,-2.6]]},
kaya:{n:'Toprak · Kaya Savurma',el:'earth',form:0,slow:.9,go:castBoulder,foes:[[5.4,0]]},
diken:{n:'Toprak · Yer Yaran',el:'earth',form:1,slow:.75,go:castFangs,foes:[[2.9,.1],[4.6,-.9],[5.2,.9],[7,-.7],[7.3,1.3]]}}
globalThis.draftStage=k=>{let q=DR[k],a=hero.rotation.y;dummySet('savasci',q.foes.length);en.forEach((e,i)=>{let [f,s]=q.foes[i];e.position.set(P.x+sin(a)*f+cos(a)*s,0,P.z+cos(a)*f-sin(a)*s);let y=Math.atan2(P.x-e.position.x,P.z-e.position.z);e.rotation.y=y;e.home.copy(e.position);e.spot=[e.position.x,e.position.z,y];if(e.was)e.was.copy(e.position)});target=null}
globalThis.draftGo=k=>{let q=DR[k];target=en[0]||target;cd[0]=0;let ok=draftCast(q.el,q.form,q.slow,q.go);target=null;return ok}
globalThis.draftShow=k=>{if(!isMage())setClass('mage');draftStage(k);draftNow=k;draftAt=t+.8}
let draftNow='',draftAt=0
const wipe=()=>{for(let c of coats.slice())thaw(c);jobs.length=arcs.length=tossed.length=0;for(let p of [ice,fang,rocks])p.list.length=0;for(let q of decals)q.end=0;meteor.visible=false;draftNow=''}
fxMore.push(d=>{if(draftNow){if(!dummies||!isMage())draftNow='';else if(t>draftAt&&!cast.on&&cd[0]<=0){draftGo(draftNow);draftAt=t+4.2}}
for(let j of jobs.slice()){if(j.fn&&j.at!==undefined){if(t>=j.at){jobs.splice(jobs.indexOf(j),1);j.fn()}continue}let a=t-j.from,k=Math.min(1,a/j.len);j.fn(k,d,a);if(k>=1||j.stop){let i=jobs.indexOf(j);if(i>=0)jobs.splice(i,1);if(!j.stop)j.end?.()}}
for(let q of tossed.slice()){let k=(t-q.at)/q.s;if(k>=1||!en.includes(q.e)){q.e.position.y=0;tossed.splice(tossed.indexOf(q),1);if(k>=1){dust(q.e.position,4,.6)}continue}q.e.position.y=q.h*4*k*(1-k)}
ice.tick(d);fang.tick(d);rocks.tick(d);arcTick();decalTick();coatTick()})
let go0=go;go=(...a)=>{wipe();return go0(...a)}
})()
