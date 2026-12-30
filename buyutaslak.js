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
// --- duman ve alev kareleri: gerçek duman simülasyonundan (kendi hesabımız) alınmış film şeritleri. Kanallar: r güneş gören duman, g alev ısısı, b alevin dumana vuran ışığı, a örtücülük
const keyC={value:new V},ambC={value:new V},sheets=[]
function sheet(file,cols,rows,ratio,pivot,cap,front=1.3){let g=new T.InstancedBufferGeometry,q=new T.PlaneGeometry(1,1),list=[],A={};g.index=q.index;g.setAttribute('position',q.attributes.position);for(let [k,s] of [['at',3],['form',4],['fr',4],['ax',4]]){A[k]=new T.InstancedBufferAttribute(new Float32Array(cap*s),s);A[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,A[k])}
let u={tA:{value:null},grid:{value:new T.Vector2(cols,rows)},key:keyC,amb:ambC},o=new T.Mesh(g,new T.ShaderMaterial({...F.glsl,uniforms:u,vertexShader:`attribute vec3 at;attribute vec4 form,fr,ax;uniform vec2 grid;varying vec2 a,b;varying float m,al,hot,sm;
void main(){vec2 p=position.xy+.5;vec2 q=vec2((fr.w<0.?1.-p.x:p.x),p.y);m=fr.z;al=form.z;hot=form.w;sm=ax.w;vec2 e=vec2(.002);q=clamp(q,e,1.-e);a=(vec2(mod(fr.x,grid.x),grid.y-1.-floor(fr.x/grid.x))+q)/grid;b=(vec2(mod(fr.y,grid.x),grid.y-1.-floor(fr.y/grid.x))+q)/grid;
vec4 v=viewMatrix*vec4(at,1.);vec2 d=vec2(0.,1.);if(dot(ax.xyz,ax.xyz)>.01){d=(viewMatrix*vec4(ax.xyz,0.)).xy;float l=length(d);d=l>.05?d/l*max(l,.55):vec2(0.,1.);}
v.xy+=vec2(d.y,-d.x)/length(d)*(p.x-.5)*form.x+d*(p.y-${pivot.toFixed(4)})*form.y;gl_Position=projectionMatrix*v;vec4 n=projectionMatrix*vec4(v.xy,v.z+${front.toFixed(1)},1.);gl_Position.z=n.z/n.w*gl_Position.w;}`,
fragmentShader:`uniform sampler2D tA;uniform vec3 key,amb;varying vec2 a,b;varying float m,al,hot,sm;void main(){vec4 t=mix(texture2D(tA,a),texture2D(tA,b),m);t.rgb*=t.rgb;float d=(1.-pow(1.-t.a,1.7))/max(t.a,.01);t.r*=d;t.a*=d*al;if(t.a<.004)discard;t.rgb*=al;float f=t.g*hot;
vec3 c=(key*t.r+amb*t.a)*vec3(.26,.225,.20)*sm+vec3(1.,.24,.03)*t.b*hot*.26;float h=f/max(al,.01);h=mix(h,h*h,.55);float e=smoothstep(.02,.45,h);c+=al*vec3(min(h*1.75,1.35)*e,h*h*.72*e,h*h*h*h*h*.2);float k=max(t.a,.02);c=c/k;c=c/(1.+c*.22);gl_FragColor=vec4(c,t.a);
#include <colorspace_fragment>
gl_FragColor.rgb*=k;}`}));o.frustumCulled=false;o.visible=false;o.renderOrder=3;S.add(o);fxMesh.push(o);let asked=false,N=cols*rows
let s={list,load(){if(asked)return;asked=true;let x=new T.TextureLoader().load('tex/'+file+'.webp?v=1',()=>{u.tA.value=x});x.colorSpace=T.NoColorSpace;x.generateMipmaps=true;x.minFilter=T.LinearMipmapLinearFilter;x.premultiplyAlpha=false},
// w: genişlik (m), from..to: kare aralığı, len: süre, loop: döner. hot: alev, smoke: duman rengi, fade: [giriş, çıkış]
add(q){if(list.length>=cap)list.shift();list.push({born:t,len:1,from:0,to:N-1.01,loop:0,a:1,hot:1,smoke:1,fade:[.02,.2],flip:rand()<.5?-1:1,grow:0,...q})},
tick(d){let n=0;if(list.length){let e=C.position;list.sort((a,b)=>b.at.distanceToSquared(e)-a.at.distanceToSquared(e))}
for(let i=0;i<list.length;i++){let q=list[i],a=t-q.born;if(a>=q.len||q.stop){list.splice(i--,1);continue}if(a<0||!u.tA.value)continue;q.tick?.(q,a,d);if(q.v){q.at.addScaledVector(q.v,d);q.v.multiplyScalar(Math.exp(-d*(q.drag||1.5)))}
let k=q.loop?(q.from+a*q.loop)%N:q.from+(q.to-q.from)*(q.ease?1-(1-a/q.len)**q.ease:a/q.len),f=Math.floor(k),w=q.w*(1+q.grow*(a/q.len)),al=q.a*Math.min(1,a/q.fade[0],(q.len-a)/q.fade[1])
A.at.setXYZ(n,q.at.x,q.at.y,q.at.z);A.form.setXYZW(n,w,w*ratio*(q.tall||1),Math.max(0,al),typeof q.hot=='function'?q.hot(a):q.hot);A.fr.setXYZW(n,f,q.loop?(f+1)%N:Math.min(N-1,f+1),k-f,q.flip);let x=q.ax;A.ax.setXYZW(n,x?x.x:0,x?x.y:0,x?x.z:0,q.smoke);n++}
g.instanceCount=n;o.visible=n>0;if(n)for(let k in A)A[k].needsUpdate=true}};sheets.push(s);return s}
const boom=sheet('patlama',8,8,1,.8/7,14),wake=sheet('kuyruk',8,4,2,.72/5.2,2,-.9),blaze=sheet('yer-ates',8,4,1,.25/2.2,LITE?10:22),loadSheets=()=>sheets.forEach(s=>s.load())
function sheetTick(d){let night=shots3?.mix?.uniforms.night?.value??0,k=sun.intensity*.30;keyC.value.set(sun.color.r,sun.color.g,sun.color.b).multiplyScalar(k);ambC.value.set(sky.color.r,sky.color.g,sky.color.b).multiplyScalar(sky.intensity*.28);for(let s of sheets)s.tick(d)}
// --- yerde gerçek çukur: zemin malzemesi bu alanlarda çizilmez, içi ayrı ağdır. a: x, z, yön; b: yarı en, yarı boy, tür (0 kapalı, 1 oval, 2 dikdörtgen), kenar pürüzü
const holeU={hA:{value:[new T.Vector4,new T.Vector4]},hB:{value:[new T.Vector4,new T.Vector4]}},cutDone=new WeakSet
function cutGround(){for(let o of [ground,ribbon]){let m=o?.material;if(!m||cutDone.has(m)||!m.isMaterial)continue;cutDone.add(m);let f0=m.onBeforeCompile,key0=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{f0.call(m,s,r);Object.assign(s.uniforms,holeU);if(!/tN;/.test(s.fragmentShader)){s.fragmentShader=NOISE+'\n'+s.fragmentShader;s.uniforms.tN={value:noiseTex}}
s.vertexShader='varying vec3 cutP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutP=(modelMatrix*vec4(position,1.)).xyz;')
let at=s.fragmentShader.lastIndexOf('void main');s.fragmentShader=s.fragmentShader.slice(0,at)+'uniform vec4 hA[2],hB[2];varying vec3 cutP;\n'+s.fragmentShader.slice(at).replace('{',`{for(int i=0;i<2;i++){if(hB[i].z<.5)continue;vec2 v=cutP.xz-hA[i].xy,q=abs(vec2(v.x*hA[i].w-v.y*hA[i].z,v.x*hA[i].z+v.y*hA[i].w))/max(hB[i].xy,vec2(.001));float n=(ns(cutP.xz*5.)-.5)*hB[i].w;if((hB[i].z<1.5?length(q):max(q.x,q.y))+n<1.)discard;}`)};m.customProgramCacheKey=()=>key0+'cukur';m.needsUpdate=true}}
function hole(i,p,turn,w,l,kind,rough=0){holeU.hA.value[i].set(p.x,p.z,sin(turn),cos(turn));holeU.hB.value[i].set(w,l,kind,rough)}
// toprak: çukurun duvarı, kraterin içi ve mezar tümseği aynı malzemeyi kullanır
function soilMat(o={}){let u={burn:{value:0},ember:{value:0},deep:{value:0},tN:{value:noiseTex},now:F.u0.now},m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,...o});m.userData.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 lp,wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlp=position;wp=(modelMatrix*vec4(position,1.)).xyz;')
s.fragmentShader=NOISE+'uniform float burn,ember,deep,now;varying vec3 lp,wp;float sn;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=vec2(wp.x+wp.z*.6,wp.y*1.6+wp.z*.7);sn=ns(q*6.)*.5+ns(q*17.)*.3+ns(q*41.)*.2;vec3 c=mix(vec3(.075,.045,.026),vec3(.23,.15,.09),smoothstep(.25,.75,sn));float st=smoothstep(.62,.68,ns(q*9.+30.));c=mix(c,vec3(.27,.25,.22),st*.55);c=mix(c,vec3(.016,.013,.012)*(.6+sn),burn*smoothstep(1.05,.35,length(lp.xz)+(sn-.5)*.5));c*=mix(1.,smoothstep(-1.75,.1,wp.y),deep);diffuseColor.rgb=c;}`).replace('#include <normal_fragment_maps>','{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=dFdx(sn),hy=dFdy(sn);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*.07);}').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(ember>.001){float e=1.-smoothstep(0.,.09,abs(ns(wp.xz*3.1+5.)*.65+ns(wp.xz*9.)*.35-.5)),r=smoothstep(.95,.25,length(lp.xz));totalEmissiveRadiance+=vec3(2.6,.42,.03)*e*r*ember*(.7+.3*sin(now*3.+sn*30.))+vec3(.5,.05,.0)*r*r*ember*sn;}`)};return m}
// krater: ortası çökük, kenarı kabarık
const craterY=r=>r<.62?-.30*(1-(r/.62)**2.4):.105*Math.exp(-(((r-.72)/.11)**2))*(r<.72?1:1),craterMat=soilMat(),crater=(()=>{let N=40,M=14,p=[],ix=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let r=j/M,a=i/N*6.2832,w=sin(a*3+1)*.05+sin(a*7+2)*.035+sin(a*13)*.02,q=r*(1+w*r),n=(sin(a*9+r*17)*cos(a*5-r*11))*.022*(r>.15?1:0);p.push(cos(a)*q,craterY(r)+n*(1-r)*2-(r>.97?.03:0),sin(a)*q);if(i<N&&j<M){let k=j*(N+1)+i;ix.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();let o=new T.Mesh(g,craterMat);o.receiveShadow=true;o.visible=false;o.frustumCulled=false;S.add(o);fxMesh.push(o);return o})()
// göktaşı: pürüzlü, delikli, güneşte gölge düşüren gerçek taş; yalnız derin çatlakları kor
const meteor=(()=>{let g=new T.IcosahedronGeometry(1,LITE?3:5),p=g.attributes.position,q=new V,pit=Array.from({length:15},(_,i)=>{let y=1-2*(i+.5)/15,a=i*2.4;return[new V(cos(a)*Math.sqrt(1-y*y),y,sin(a)*Math.sqrt(1-y*y)),.24+.2*((i*7%5)/5)]});for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).normalize();let k=1+.13*sin(q.x*3.1+1)*cos(q.y*2.7+q.z)+.07*sin(q.z*6.7+q.y*5)+.035*sin(q.x*13+q.y*9)*sin(q.z*12);for(let [c,r] of pit){let d=q.distanceTo(c)/r;if(d<1.25)k+=d<1?-.11*(1-d*d):.02*(1.25-d)*4}p.setXYZ(i,q.x*k,q.y*k*.93,q.z*k)}
g.computeVertexNormals();let u={tN:{value:noiseTex},now:F.u0.now},m=new T.MeshStandardMaterial({color:0xffffff,roughness:.92});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='varying vec3 lp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlp=position;');s.fragmentShader=NOISE+'uniform float now;varying vec3 lp;float sn;float n3(vec3 p){return (ns(p.xy)+ns(p.yz+17.)+ns(p.zx+31.))/3.;}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nsn=n3(lp*4.)*.5+n3(lp*11.)*.3+n3(lp*27.)*.2;diffuseColor.rgb=mix(vec3(.02,.016,.014),vec3(.13,.10,.085),smoothstep(.35,.65,sn));').replace('#include <normal_fragment_maps>','{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=dFdx(sn),hy=dFdy(sn);vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(hx*r1+hy*r2)*.16);}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float c=1.-smoothstep(0.,.03,abs(n3(lp*2.6+3.)-.5)),d=smoothstep(1.02,.86,length(lp));totalEmissiveRadiance+=vec3(2.2,.33,.02)*(c*.8*smoothstep(.62,.45,sn)+d*d*.35*sn);}')}
let o=new T.Mesh(g,m);o.castShadow=true;o.visible=false;o.frustumCulled=false;S.add(o);fxMesh.push(o);return o})()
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
else if(kind>2.5){float n=ns(u*5.+now*.6)*.6+ns(u*13.-now*.9)*.4,b=smoothstep(k,k*.35,r);o=b*(.35+.5*k)*a;c=ink*(exp(-pow((r-k*.93)*9.,2.))*.55*n+smoothstep(.75,0.,r)*k*k*.35*n)*a;}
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
let craterEnd=0
function castMeteor(e,to){loadSheets();cutGround();let c=flatP(e?e.position:to),dir=away({position:c},P),sd=sideOf(dir),R0=2.7,fall=.78,from=c.clone().addScaledVector(dir,-2.2).addScaledVector(sd,-3.4).setY(8.5),land=c.clone().setY(.3),v=land.clone().sub(from).normalize(),back=v.clone().negate(),at=from.clone(),size=.82
decal(3,c,R0,fall+.03,[1.5,.4,.04],(a,b)=>[.12+.88*ease(a/fall),Math.min(1,a*6)]);let puff=0
wake.add({at,ax:back,w:3.3,tall:1.05,len:fall,loop:34,fade:[.05,.01],hot:1.05,smoke:.8})
run(fall,(k,d)=>{let q=k**1.35;at.lerpVectors(from,land,q);meteor.visible=true;meteor.position.copy(at);meteor.scale.setScalar(size);meteor.rotation.set(t*2.6,t*1.7,0);F.lightUp(at,0xff6a22,55,.12,null,Math.max(1,at.y))
if((puff-=d)<0){puff=LITE?.09:.05;boom.add({at:at.clone().addScaledVector(back,2.6),w:rr(2,2.8),len:rr(1.1,1.6),from:rr(30,36),to:62,a:.55,hot:.5,smoke:.75,fade:[.12,.8],v:new V(rr(-.2,.2),rr(.2,.5),rr(-.2,.2)),grow:.5})}
for(let i=LITE?1:3;i--;)F.dotFx(at.clone().add(new V(rr(-.5,.5),rr(-.5,.5),rr(-.5,.5))),[back.x*rr(1,5)+rr(-1.2,1.2),back.y*rr(1,5),back.z*rr(1,5)+rr(-1.2,1.2)],[1.6,.42,.04],{life:rr(.3,.8),size:rr(.015,.035),g:4,drag:1.4})},()=>{meteor.visible=false
let m=c.clone().setY(.5),dk=dimK(),big=R0*1.02
boom.add({at:c.clone().setY(.02),w:8.4,len:2.9,ease:1.7,a:1,hot:1.05*(.6+.4*dk),smoke:.9,fade:[.01,.9]})
// çarpmayla yere yayılan toz: dumanın geç karelerinden, dışa kayan alçak bulutlar
for(let i=0,n=LITE?5:9;i<n;i++){let a=i/n*6.283+rr(-.25,.25);boom.add({at:new V(c.x+cos(a)*1.2,-.1,c.z+sin(a)*1.2),w:rr(2.4,3.2),tall:.62,len:rr(1.1,1.7),from:rr(27,33),to:62,a:.62,hot:.12,smoke:1.25,fade:[.06,.8],v:new V(cos(a)*rr(3.2,4.6),.12,sin(a)*rr(3.2,4.6)),drag:2.6,grow:.5})}
flash(m,look().core,1.7,.07);F.lightUp(m,0xff8a3a,190,.7,null,1.8);quake(.6,.34)
debris(m,LITE?12:26,.2,6.2,8);chips(m,30,[.07,.055,.045],7.5,7.5,.055);F.spray(m,46,[1.8,.55,.06],{fast:11,up:7.5,life:.8,size:.032,g:11,drag:1.1})
hole(0,c,0,big*.6,big*.6,1,.1);crater.position.set(c.x,.012,c.z);crater.visible=true;crater.rotation.y=0;let cu=craterMat.userData.u,born=t,stay=7;craterEnd=t+stay
run(stay,(k,d,a)=>{if(craterEnd>born+stay+.01)return;let up=ease(clamp01(a/.09)),out=ease(clamp01((stay-a)/1.1));crater.scale.set(big*(.55+.45*up),big*Math.max(.02,up*out),big*(.55+.45*up));cu.burn.value=1;cu.ember.value=Math.exp(-a*.38)*1.5*Math.min(1,(stay-a));if(out<.03){hole(0,c,0,0,0,0);crater.visible=false}},()=>{if(craterEnd<=t+.01){hole(0,c,0,0,0,0);crater.visible=false}})
decal(2,c,R0*1.5,stay+1.2,[.9,.16,.01],(a,b)=>[.75*Math.exp(-a*1.1),clamp01(b/2)*Math.min(1,a*14)])
for(let e of inside(c,R0+.3)){strike(e,6,away(e,c),{push:.9,deg:26,time:.3,hold:.08});sunk.push({e,c,big,end:t+stay})}
// yer ateşi: kraterin çevresinde ayrı ayrı yanan, sırayla sönen alevler
let burn=2.4,n=LITE?7:15,owe=0,tick=.6;for(let i=0;i<n;i++){let a=i*2.4,q=big*(.2+.78*Math.sqrt((i+.5)/n)),w=rr(.85,1.7)*(1.15-.35*i/n),l=burn*rr(.55,1.12);blaze.add({at:new V(c.x+cos(a)*q,q<big*.6?-.12:.02,c.z+sin(a)*q),born:t+.1+rand()*.12,w,tall:rr(.85,1.25),len:l,loop:rr(24,31),from:rand()*31|0,fade:[.16,.75],hot:1,smoke:.6})}
run(burn+.4,(k,d)=>{F.lightUp(c,0xff7428,(95*(1-k)**1.2+4)*(1+.16*sin(t*23)+.1*sin(t*37+1)),.12,null,1.1);owe+=d*(LITE?10:26)*(1-k);while(owe>1){owe--;let a=spin(),q=R0*Math.sqrt(rand())*.9;F.dotFx(new V(c.x+cos(a)*q,rr(.1,.5),c.z+sin(a)*q),[rr(-.4,.4),rr(.8,2.2),rr(-.4,.4)],[1.6,.4,.03],{kind:0,life:rr(.6,1.3),size:rr(.012,.024),g:-.6,drag:1})}
if((tick-=d)<0&&k<.85){tick=.6;for(let e of inside(c,R0))strike(e,.5,away(e,c),{a:.2,push:.05,deg:3,hold:0})}})
for(let i=0;i<(LITE?2:4);i++)boom.add({at:new V(c.x+rr(-.8,.8),.3,c.z+rr(-.8,.8)),born:t+1+i*.45,w:rr(2.6,3.4),len:2.4,from:40,to:62,a:.34,hot:.1,smoke:.7,fade:[.7,1.3],v:new V(rr(-.15,.15),.55,rr(-.15,.15)),drag:.2,grow:.6})})}
// kraterin içinde kalan düşman çukurun dibine basar
const sunk=[];function sunkTick(){for(let i=sunk.length;i--;){let q=sunk[i];if(t>q.end||!en.includes(q.e)){if(en.includes(q.e))q.e.position.y=0;sunk.splice(i,1);continue}let r=Math.hypot(q.e.position.x+(q.e.foot?.x||0)-q.c.x,q.e.position.z+(q.e.foot?.z||0)-q.c.z)/q.big;q.e.position.y=r<1?craterY(r)*crater.scale.y:0}}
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
// ============ TOPRAK · Mezar (tekil): yer açılır, düşman içine düşer, üstü kapanır. Ölmeyen tırmanıp çıkar, ölen içeride kalır
const pitMat=soilMat({side:T.DoubleSide});pitMat.userData.u.deep.value=1
const PITD=1.75,pit=(()=>{let g=new T.BoxGeometry(2,1,2,8,8,12),p=g.attributes.position,ix=[...g.index.array],q=new V,keep=[];for(let i=0;i<ix.length;i+=3){let y=(p.getY(ix[i])+p.getY(ix[i+1])+p.getY(ix[i+2]))/3;if(y<.499)keep.push(ix[i],ix[i+1],ix[i+2])}g.setIndex(keep);for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);let y=q.y-.5,k=1.07+.05*sin(q.z*7+y*9)+.04*sin(q.x*6+y*13);p.setXYZ(i,q.x*k,y,q.z*(1.05+.03*sin(q.x*9+y*11)))}g.computeVertexNormals();let o=new T.Mesh(g,pitMat);o.visible=false;o.frustumCulled=false;o.receiveShadow=true;S.add(o);fxMesh.push(o);return o})()
const moundMat=soilMat(),mound=(()=>{let N=34,M=9,p=[],ix=[];for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let r=j/M,a=i/N*6.2832,c=cos(a),s=sin(a),e=1/Math.pow(Math.pow(Math.abs(c),3.4)+Math.pow(Math.abs(s),3.4),1/3.4),n=sin(a*7+r*9)*.05+sin(a*13-r*15)*.035;p.push(c*e*r*(1+n*.6*r),(1-r**2.6)*(1+n*2.2)-(r>.97?.12:0),s*e*r*(1+n*.4*r));if(i<N&&j<M){let k=j*(N+1)+i;ix.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();let o=new T.Mesh(g,moundMat);o.castShadow=o.receiveShadow=true;o.visible=false;o.frustumCulled=false;S.add(o);fxMesh.push(o);return o})()
const stone=(()=>{let s=new T.Shape;s.moveTo(-.34,-.4);s.lineTo(-.36,.62);s.absarc(0,.62,.36,pi,0,true);s.lineTo(.34,-.4);s.closePath();let h=new T.Path;for(let [x,y] of [[-.05,.2],[-.05,.58],[-.17,.58],[-.17,.68],[-.05,.68],[-.05,.84],[.05,.84],[.05,.68],[.17,.68],[.17,.58],[.05,.58],[.05,.2]])h[h.curves.length||h.currentPoint.x||h.currentPoint.y?'lineTo':'moveTo'](x,y);let g=new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:10});g.translate(0,0,-.075)
let m=stoneMat.clone();m.onBeforeCompile=stoneMat.onBeforeCompile;m.color.set(0x8d8878);let o=new T.Mesh(g,m),x=new T.Mesh(new T.ShapeGeometry(new T.Shape(h.getPoints())),new T.MeshBasicMaterial({color:0x16130f}));x.position.z=.112;o.add(x);o.castShadow=true;o.visible=false;S.add(o);fxMesh.push(o);return o})()
const SOIL=[.16,.105,.065],DIRT=[0x3a2618,0x2c1d12,0x4a3422].map(c=>new T.Color(c)),clods=(p,n,s,fast,up,wx=.5,wz=.9)=>{for(let i=few(n);i--;){let k=s*rr(.4,1.3),a=spin(),v=fast*rr(.3,1);rocks.add({p:new V(p.x+rr(-wx,wx),rr(.02,.2),p.z+rr(-wz,wz)),v:new V(cos(a)*v,up*rr(.4,1.1),sin(a)*v),w:rr(3,11),ax:new V(rr(-1,1),rr(-1,1),rr(-1,1)).normalize(),low:k*.5,s:new V(k,k*rr(.7,1),k*rr(.8,1.3)),grow:0,life:rr(1.1,2),out:.4,c:DIRT[rand()*3|0]})}}
// yerden kalkan toprak tozu: gerçek duman kareleri, alevsiz
const puffs=(p,n,w,sp,a=.6)=>{for(let i=few(n);i--;){let g=i/n*6.283+rr(-.3,.3);boom.add({at:new V(p.x+cos(g)*.4,-.12,p.z+sin(g)*.4),w:w*rr(.8,1.2),tall:.7,len:rr(.9,1.5),from:rr(24,32),to:62,a,hot:0,smoke:1.7,fade:[.05,.8],v:new V(cos(g)*sp*rr(.6,1.1),.15,sin(g)*sp*rr(.6,1.1)),drag:2.6,grow:.4})}}
const buried=[];let graveNo=0
function castGrave(e,to){loadSheets();cutGround();let my=++graveNo,c=flatP(e?e.position:to),fw=away({position:c},P),turn=Math.atan2(fw.x,fw.z)+pi/2,W=.74,L=1.12,lead=.3,open=.26,rim=(k,s)=>new V(c.x+sin(turn)*k*L+cos(turn)*s*W,0,c.z+cos(turn)*k*L-sin(turn)*s*W),mine=()=>graveNo==my
for(let o of [pit,mound,stone]){o.visible=false;o.position.set(c.x,0,c.z);o.rotation.set(0,turn,0)}stone.rotation.set(0,0,0);hole(1,c,0,0,0,0)
// yarık büyücüden düşmana koşar
let p0=flatP(P).addScaledVector(fw,.9),far=p0.distanceTo(c);for(let i=0;i<7;i++)later(i/7*lead,()=>{let q=p0.clone().lerp(c,(i+.5)/7);F.crackFx(q,[.32,.2,.08],.62,1);clods(q,3,.055,1.3,3,.2,.2);if(i%2)puffs(q,1,1,.4,.45)});quake(.16,.3)
later(lead,()=>{let has=e&&en.includes(e),q={e,y:0,rx:0,mode:'fall',at:t,bar:e?.bar};if(has)buried.push(q);quake(.36,.3);puffs(c,7,2,2.1);clods(c,18,.1,2.6,5.2);chips(c.clone().setY(.1),26,SOIL,3.4,5,.045)
pit.visible=true
// açılış: uzun bir yarık yana doğru ayrılır
run(open,k=>{if(!mine())return;let u=ease(k);hole(1,c,turn,W*(.12+.88*u),L*(.6+.4*Math.min(1,u*1.6)),2,.16);pit.scale.set(W*(.12+.88*u),PITD,L*(.6+.4*Math.min(1,u*1.6)))})
// kenarda biriken toprak
for(let i=0,n=few(22);i<n;i++){let a=i/n*6.283,s=rr(.09,.2),w=rim(sin(a)*1.13,cos(a)*1.2);rocks.add({p:w.setY(s*.15),q:new T.Quaternion().setFromAxisAngle(UP,spin()),s:new V(s*1.2,s*.75,s),born:t+rr(.02,.2),grow:.12,life:2.3+rr(0,.3),out:.5,sink:true,fly:false,c:DIRT[i%3]})}
later(.62,()=>{puffs(c,3,1.5,.8,.5);quake(.14,.16)})
// üstü kapanır: toprak dolar, tümsek kabarır
let fill=.98;run(.5,k=>{},()=>0);later(fill,()=>{if(!mine())return;clods(c,16,.12,.8,2.6,.6,.95);mound.visible=true;run(.42,k=>{if(!mine())return;let u=ease(k);mound.position.y=-PITD*.9*(1-u);mound.scale.set(W*(.95+.22*u),.34*(.35+.65*u),L*(.95+.17*u));mound.scale.y=.4*(.35+.65*u)},()=>{if(!mine())return;mound.position.y=0;hole(1,c,0,0,0,0);pit.visible=false;puffs(c,6,1.7,1.5,.6);quake(.3,.22);chips(c.clone().setY(.3),16,SOIL,2.4,3.6,.045)
let falls=fallen.length;if(has){q.mode='under';strike(e,4.4,fw,{push:0,deg:0,time:.05,hold:.02})}
let dead=has&&!en.includes(e);if(dead){if(fallen.length>falls){let f=fallen.at(-1);f.box.visible=false;f.age=1.6}buried.splice(buried.indexOf(q),1)}
// mezar taşı: yalnız ölende dikilir
if(dead){let at=rim(-1.28,0),yaw0=Math.atan2(C.position.x-c.x,C.position.z-c.z);later(.28,()=>{if(!mine())return;stone.visible=true;stone.rotation.set(-.05,yaw0,.045);run(.2,k=>{stone.position.set(at.x,-1+1.32*(1-(1-k)**3),at.z)},()=>{puffs(at,3,1,.7,.55);clods(at,7,.07,1.5,2.8,.25,.2);quake(.2,.16)})})
later(4.6,()=>{if(!mine())return;run(.9,k=>{mound.scale.y=.4*(1-ease(k))+.01;stone.position.y=.32-1.6*ease(k)},()=>{if(mine())mound.visible=stone.visible=false})})}
else later(.75,()=>{if(!mine()||!has){mound.visible=false;return}
// tırmanış: önce tümsek kıpırdar, baş ve kollar çıkar, soluklanır, sonra kendini dışarı atar
let shake=0;run(.45,(k,d)=>{mound.scale.y=.4*(1+.14*sin(t*34)*k);if((shake-=d)<0){shake=.09;clods(c,2,.06,.9,2.4,.25,.25)}},()=>{if(!mine())return;clods(c,14,.11,2.1,4.6,.35,.35);puffs(c,4,1.4,1.2,.55);quake(.15,.15);q.mode='climb';q.at=t
later(.62,()=>{clods(c,10,.09,1.6,3.4,.4,.4);puffs(c,3,1.2,1,.5)});later(1.05,()=>run(.7,k=>{if(mine()){mound.scale.y=.4*(1-ease(k))+.01;mound.scale.x=W*1.17*(1+.2*k)}},()=>{if(mine())mound.visible=false}))})})})})})}
// gömülen düşmanın görüntüsü: düşüş, toprağın altı, tırmanış. Kollar tırmanırken yukarı uzanır
const armQ=new T.Quaternion,armX=new V(1,0,0),lift=(b,x,z)=>{if(b)b.quaternion.premultiply(armQ.setFromAxisAngle(armX,x)).premultiply(tw.setFromAxisAngle(N_.set(0,0,1),z))}
function buryTick(){for(let i=buried.length;i--;){let q=buried[i],e=q.e,a=t-q.at;if(!en.includes(e)){buried.splice(i,1);continue}let y=0,b=e.rig?.b,arms=0,wave=0,show=true
if(q.mode=='fall'){let k=clamp01((a-.1)/.42);y=-1.62*k*k;arms=Math.min(1,a/.16);wave=sin(t*26)*.35;e.rotation.z=.32*k}
else if(q.mode=='under'){y=-2.6;show=false}
else{let k=a<.3?.52*ease(a/.3):a<.62?.52+.03*sin((a-.3)*20):.52+.48*ease(clamp01((a-.62)/.42));y=-1.55*(1-k)+(a>.62?.16*sin(clamp01((a-.62)/.42)*pi):0);arms=a<.95?1:Math.max(0,1-(a-.95)/.2);wave=sin(t*19)*.3*(a<1?1:0);e.rotation.z=.12*sin(t*15)*(1-k);if(a>1.2){e.position.y=0;e.bar.visible=true;buried.splice(i,1);continue}}
e.position.y=y;if(e.bar)e.bar.visible=show&&y>-.5;if(b&&arms>.01){lift(b['upperarm.l'],0,1.9*arms+wave*arms);lift(b['upperarm.r'],0,-1.9*arms+wave*arms)}}}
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
mezar:{n:'Toprak · Mezar',el:'earth',form:1,slow:.85,go:castGrave,foes:[[4.6,0]]},
diken:{n:'Toprak · Yer Yaran',el:'earth',form:1,slow:.75,go:castFangs,foes:[[2.9,.1],[4.6,-.9],[5.2,.9],[7,-.7],[7.3,1.3]]}}
globalThis.draftStage=k=>{loadSheets();cutGround();let q=DR[k],a=hero.rotation.y;dummySet('savasci',q.foes.length);en.forEach((e,i)=>{let [f,s]=q.foes[i];e.position.set(P.x+sin(a)*f+cos(a)*s,0,P.z+cos(a)*f-sin(a)*s);let y=Math.atan2(P.x-e.position.x,P.z-e.position.z);e.rotation.y=y;e.home.copy(e.position);e.spot=[e.position.x,e.position.z,y];if(e.was)e.was.copy(e.position)});target=null}
globalThis.draftGo=k=>{let q=DR[k];target=en[0]||target;cd[0]=0;let ok=draftCast(q.el,q.form,q.slow,q.go);target=null;return ok}
globalThis.draftShow=k=>{if(!isMage())setClass('mage');draftStage(k);draftNow=k;draftAt=t+.8}
let draftNow='',draftAt=0
const wipe=()=>{for(let c of coats.slice())thaw(c);jobs.length=arcs.length=tossed.length=0;for(let p of [ice,fang,rocks])p.list.length=0;for(let q of decals)q.end=0;meteor.visible=crater.visible=pit.visible=mound.visible=stone.visible=false;buried.length=0;graveNo++;sunk.length=0;for(let q of sheets)q.list.length=0;for(let i of [0,1])hole(i,P,0,0,0,0);draftNow=''}
fxMore.push(d=>{if(draftNow){if(!dummies||!isMage())draftNow='';else if(t>draftAt&&!cast.on&&cd[0]<=0){draftGo(draftNow);draftAt=t+4.2}}
for(let j of jobs.slice()){if(j.fn&&j.at!==undefined){if(t>=j.at){jobs.splice(jobs.indexOf(j),1);j.fn()}continue}let a=t-j.from,k=Math.min(1,a/j.len);j.fn(k,d,a);if(k>=1||j.stop){let i=jobs.indexOf(j);if(i>=0)jobs.splice(i,1);if(!j.stop)j.end?.()}}
for(let q of tossed.slice()){let k=(t-q.at)/q.s;if(k>=1||!en.includes(q.e)){q.e.position.y=0;tossed.splice(tossed.indexOf(q),1);if(k>=1){dust(q.e.position,4,.6)}continue}q.e.position.y=q.h*4*k*(1-k)}
sunkTick();buryTick();sheetTick(d);ice.tick(d);fang.tick(d);rocks.tick(d);arcTick();decalTick();coatTick()})
let go0=go;go=(...a)=>{wipe();return go0(...a)}
})()
