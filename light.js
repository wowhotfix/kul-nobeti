// Işık ve atmosfer: gölge, ışık huzmesi, yer sisi, ateş parlaması ve renk ayarı. Her bölgenin ve odanın kendi rengi var.
// Sahne önce ara görüntüye çizilir, sonra tek geçişte sis, parlama ve renk eklenir.
// 0-5 bölgeler, 6-9 oda ve zindan zeminleri. sun/power/from güneş, sky/earth/fill dolgu, fog/back sis, glow huzme, fire meşale rengi
const MOODS=[
{sun:0xffd9a0,power:3.6,from:[-.62,.62,-.48],sky:0x7fa8c8,earth:0x2c3a26,fill:1.15,fog:[.055,.105,.115],glow:[1,.72,.42],back:0x1b3036,fire:0xff8a35},
{sun:0xffb469,power:3.9,from:[.7,.5,-.5],sky:0xa58fae,earth:0x4a2f22,fill:1.05,fog:[.17,.095,.065],glow:[1,.55,.24],back:0x47302a,fire:0xff8a2e},
{sun:0xffa27c,power:3,from:[-.55,.6,-.58],sky:0x8a7894,earth:0x4a1c12,fill:1.25,fog:[.095,.055,.055],glow:[1,.42,.24],back:0x2c1718,fire:0xff5a1e},
{sun:0xe6f1ff,power:3,from:[.6,.62,-.5],sky:0x8fb8e0,earth:0x51687c,fill:1.05,fog:[.2,.32,.41],glow:[.62,.82,1],back:0x54718a,fire:0x5fc4ff},
{sun:0xddc8ff,power:3,from:[-.6,.66,-.44],sky:0x7d74c0,earth:0x2a1a3c,fill:1.3,fog:[.075,.062,.115],glow:[.72,.55,1],back:0x231a38,fire:0xb45cff},
{sun:0xffe2b0,power:3.5,from:[.64,.62,-.46],sky:0x6fc4d0,earth:0x1f4a4c,fill:1.15,fog:[.05,.17,.19],glow:[1,.8,.52],back:0x1a434b,fire:0xff9a4a},
{sun:0xe2f0a8,power:3.1,from:[-.6,.68,-.42],sky:0x74a88a,earth:0x24361c,fill:1.15,fog:[.04,.1,.06],glow:[.75,1,.45],back:0x162a1e,fire:0x9dff5a},
{sun:0xffb283,power:3.2,from:[.55,.64,-.54],sky:0x96787e,earth:0x4c2414,fill:1.2,fog:[.115,.068,.055],glow:[1,.52,.28],back:0x351c16,fire:0xff7424},
{sun:0xc2d8ff,power:2.9,from:[-.58,.66,-.48],sky:0x7796d0,earth:0x222e4c,fill:1.2,fog:[.06,.1,.2],glow:[.45,.66,1],back:0x1b2a48,fire:0x5c9cff},
{sun:0xecc6f0,power:3,from:[.58,.66,-.48],sky:0x8468b4,earth:0x2e1834,fill:1.3,fog:[.085,.058,.11],glow:[.9,.58,.95],back:0x281736,fire:0xe45cff}]
// boss odası, ruh adası ve kule katında ateşler odanın kendi rengiyle yanar
// kül diyarı (Sv. 41-60 büyük haritası): siyah ve kırmızı, kuzeydoğusu mor
const ASHMOOD={sun:0xffa88c,power:3.1,from:[-.6,.6,-.5],sky:0x8a5f9c,earth:0x4a1a16,fill:1.25,fog:[.05,.022,.036],glow:[1,.34,.3],back:0x1c0c16,fire:0xff4a1e}
const moodHere=()=>{let m=globalThis.nightMood?.()||(inAsh()?ASHMOOD:MOODS[lookZ()]),R=room();return m&&(R?.ink?{...m,fire:R.ink}:m)}
let moodLit=false
// adresin sonuna ?isiksiz eklenirse eski görünüm açılır (karşılaştırma için)
let mood=null,moodOff=/isiksiz/.test(location.search),plain=false
const sky=S.children.find(o=>o.isHemisphereLight),sunHome=[sun.position.clone(),sun.intensity,sky.color.clone(),sky.groundColor.clone(),sky.intensity]
const campLight=new T.PointLight(0xff8a35,0,11,1.6);let campFires=[],torches=[]
// su birikintisi hesabı: zemin boyası, yansıma ve lamba ışığı aynı kenarı kullanır
const PUDDLE='float puddle(vec2 p,float s){if(s<=0.)return 0.;float n=ns(p*.42+7.)*.62+ns(p*1.35)*.28+ns(p*3.1)*.1;return smoothstep(.8-.22*s,.86-.22*s,n)*min(1.,s*8.);}'
// iz haritası (iz.js doldurur): rg eğim, b derinlik. izR: adım halkaları (x, z, an, güç). Zemin boyası ve son geçiş aynı izi okur
const IZU={tI:{value:null},izM:{value:new T.Vector4(0,0,1,0)},izR:{value:Array.from({length:8},()=>new T.Vector4(0,0,-99,0))}}
const IZ='uniform sampler2D tI;uniform vec4 izM;vec4 izAt(vec2 p){vec2 q=(p-izM.xy)*izM.z;if(izM.w<.5||max(abs(q.x),abs(q.y))>.49)return vec4(0.);vec4 c=texture2D(tI,q+.5);return vec4(c.rg-128./255.,c.b,c.a);}float izWater(float b,float s){return smoothstep(.5,.82,b)*smoothstep(.12,.45,s);}\n'
const IZWAVE='uniform vec4 izR[8];vec2 izWave(vec2 p){vec2 o=vec2(0.);for(int i=0;i<8;i++){float a=time-izR[i].z;if(a<0.||a>2.4)continue;vec2 v=p-izR[i].xy;float l=length(v)+.001,x=l-a*1.15;o+=v/l*sin(x*26.)*exp(-x*x*22.)*exp(-a*1.5)*exp(-l*.35)*izR[i].w;}return o;}\n'
const VERT='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const screenQuad=new T.Mesh(new T.PlaneGeometry(2,2)),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1);screenQuad.frustumCulled=false
const pass=(frag,uniforms)=>new T.ShaderMaterial({vertexShader:VERT,fragmentShader:frag,uniforms,depthTest:false,depthWrite:false,toneMapped:false})
const WORLD='uniform sampler2D tD;uniform mat4 unproject;vec3 worldAt(vec2 u){vec4 p=unproject*vec4(vec3(u,texture2D(tD,u).r)*2.-1.,1.);return p.xyz/p.w;}\n'
C.layers.enable(1);let shots3=null
// ışığı bu noktaya ulaşmayan lamba ve meşale hesaplanmaz; görüntü aynı kalır, sönük ve uzak ışıklar bedava olur
{let k='lights_fragment_begin',s=T.ShaderChunk[k],i=s.indexOf('getPointLightInfo('),j=s.indexOf('RE_Direct(',i);if(i>0&&j>0)T.ShaderChunk[k]=s.slice(0,j)+'if(directLight.visible)'+s.slice(j)}
function makeShots(){let half={type:T.HalfFloatType,depthBuffer:false},full=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:LITE?0:devicePixelRatio>=1.5?2:4});full.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType)
let a=new T.WebGLRenderTarget(4,4,half),b=new T.WebGLRenderTarget(4,4,half),un={value:new T.Matrix4},eye={value:C.position},time={value:0},glowC={value:new V},sunDir={value:new V}
// telefon: küçük çizilen sahneyi ekran netliğine büyütür (Catmull-Rom), sonra komşu renklerin dışına taşmadan keskinleştirir. Pahalı sahne küçük kalır, bu geçiş ucuzdur
let out=new T.WebGLRenderTarget(4,4,{depthBuffer:false}),grow=pass(`varying vec2 u;uniform sampler2D tC;uniform vec2 px;vec3 g(vec2 p){return texture2D(tC,p*px).rgb;}
void main(){vec2 p=u/px,m=floor(p-.5)+.5,f=p-m,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,q=m+w2/w;
vec3 n=g(vec2(q.x,m.y-1.)),s=g(vec2(q.x,m.y+2.)),l=g(vec2(m.x-1.,q.y)),r=g(vec2(m.x+2.,q.y)),o=g(q);float a=w.x*w0.y,b=w.x*w3.y,d=w0.x*w.y,e=w3.x*w.y,k=w.x*w.y;vec3 c=(n*a+s*b+l*d+r*e+o*k)/(a+b+d+e+k);
vec3 n1=g(p+vec2(0.,-1.)),s1=g(p+vec2(0.,1.)),l1=g(p+vec2(-1.,0.)),r1=g(p+vec2(1.,0.)),lo=min(o,min(min(n1,s1),min(l1,r1))),hi=max(o,max(max(n1,s1),max(l1,r1)));
c=clamp(c+(c-(n1+s1+l1+r1)*.25)*.55,lo,hi);gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.,1.);}`,{tC:{value:out.texture},px:{value:new T.Vector2}})
return{full,a,b,out,grow,un,time,glowC,sunDir,
// rgb: parlak yerler, a: gölge haritasından geçen ışık huzmesi
pick:pass(WORLD+'#include <packing>\nvarying vec2 u;uniform sampler2D tC,tS;uniform vec3 eye;uniform mat4 toSun;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(tC,u+px*(vec2(i&1,i>>1)-.5)).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.95,1.7,l);'
+'vec3 w=worldAt(u),d=w-eye;float n=length(d);d/=n;n=min(n,34.);float s=0.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));const int N='+(LITE?10:18)+';for(int i=0;i<N;i++){vec3 p=eye+d*n*(float(i)+j)/float(N);vec4 q=toSun*vec4(p,1.);if(q.x>.01&&q.x<.99&&q.y>.01&&q.y<.99)s+=step(q.z-.002,unpackRGBAToDepth(texture2D(tS,q.xy)))*exp(-max(p.y,0.)*.16);}gl_FragColor=vec4(c,s/float(N)*n/34.);}',
{tC:{value:full.texture},tD:{value:full.depthTexture},tS:{value:null},unproject:un,eye,toSun:{value:sun.shadow.matrix},px:{value:new T.Vector2}}),
blur:pass('varying vec2 u;uniform sampler2D tA;uniform vec2 px;void main(){vec4 c=texture2D(tA,u)*.2;c+=(texture2D(tA,u+px*1.4)+texture2D(tA,u-px*1.4))*.2;c+=(texture2D(tA,u+px*3.3)+texture2D(tA,u-px*3.3))*.13;c+=(texture2D(tA,u+px*5.3)+texture2D(tA,u-px*5.3))*.07;gl_FragColor=c;}',{tA:{value:null},px:{value:new T.Vector2}}),
mix:pass(WORLD+'varying vec2 u;uniform sampler2D tC,tB;uniform vec3 eye,fogC,glowC,sunDir,mid;uniform float time,reach;\nfloat h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}'+NOISE+'\n'+(LITE?'':'uniform float hq,soak,rain;uniform sampler2D tL,tW;uniform vec2 lp;'+PUDDLE+IZ+IZWAVE+'vec3 m0(vec2 v){return vec3(.5,.6,.7)*max(v.x*.5-v.y,0.)*.22;}vec2 ripple(vec2 p){vec2 i=floor(p);float a=h(i),k=fract(time*1.15+a);vec2 f=fract(p)-.5-(vec2(h(i+3.1),h(i+7.7))-.5)*.4;float r=length(f)+.001,x=r-k*.42;return f/r*sin(x*60.)*smoothstep(.07,0.,abs(x))*(1.-k);}\n')
+(LITE?'vec3 lo(vec2 p){return min(texture2D(tC,p).rgb,2.);}float lum(vec3 c){float l=dot(c,vec3(.3,.59,.11));return l/(l+.35);}':'')+'uniform float night;uniform sampler2D tG;vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(tC,u).rgb;'
// telefonda ucuz kenar yumuşatma (FXAA): yalnız kenar boyunca karıştırır, doku ayrıntısına dokunmaz
+(LITE?'{vec2 q=1./vec2(textureSize(tC,0));vec3 e0=lo(u+q*vec2(-.5,-.5)),e1=lo(u+q*vec2(.5,-.5)),e2=lo(u+q*vec2(-.5,.5)),e3=lo(u+q*.5);float a=lum(e0),b=lum(e1),g=lum(e2),f=lum(e3),m=lum(min(c,2.)),lw=min(m,min(min(a,b),min(g,f))),hi=max(m,max(max(a,b),max(g,f)));if(hi-lw>max(.045,hi*.14)){vec2 v=vec2(g+f-a-b,a+g-b-f);v=clamp(v/(min(abs(v.x),abs(v.y))+max((a+b+g+f)*.03,.008)),-6.,6.)*q;vec3 r=(lo(u-v/6.)+lo(u+v/6.))*.5,w=r*.5+(lo(u-v*.5)+lo(u+v*.5))*.25;float k=lum(w);c=k<lw||k>hi?r:w;}}':'')+'vec4 b=texture2D(tB,u);vec3 w=worldAt(u),d=w-eye;float n=length(d),far=length(w.xz-mid.xz);d/=n;'+(LITE?'':`if(hq>.5){vec4 q=texture2D(tL,u+lp*vec2(.5,.5))+texture2D(tL,u+lp*vec2(-.5,.5))+texture2D(tL,u+lp*vec2(.5,-.5))+texture2D(tL,u-lp*.5);c*=mix(1.,q.a*.25,.85);
if(soak>.003&&w.y<.05&&n<40.){float p=max(puddle(w.xz,soak),izWater(izAt(w.xz).b,soak)*.85);vec2 r=rain>.01?(ripple(w.xz*1.25)+ripple(w.zx*1.9+4.3))*rain*smoothstep(26.,8.,n):vec2(0.);if(p>.01){vec2 v=izWave(w.xz);r+=v*1.6;c+=m0(v)*p;}vec3 m=texture2D(tL,u+r*vec2(.02,.03)).rgb*.4+texture2D(tL,u+r*.02+lp*vec2(0.,2.)).rgb*.3+texture2D(tL,u+r*.02-lp*vec2(1.5,1.)).rgb*.3;float f=.2+.75*pow(1.+d.y,2.2);c=mix(c,m*(1.15+.1*night)+max(r.x+r.y,0.)*.12,p*f*.92);c+=m*soak*(.035+.1*night)*(1.-p);
vec4 g=texture2D(tG,u+r*.02);c+=mix(vec3(1.,.42,.1),vec3(.22,.55,1.),g.a)*g.g*night;}
c*=mix(1.,.8,smoothstep(5.,17.,far));}`)
// gece: oyuncunun çevresi hafif aydınlık kalır, gerçek ışığı olmayan lambalar da yeri aydınlatır (tG'yi gece.js doldurur)
+'vec4 G=vec4(0.);if(night>.01){G=texture2D(tG,u);c*=1.+1.1*night*smoothstep(5.,.5,length(w-mid));c+=c*mix(vec3(1.,.55,.22),vec3(.3,.58,1.),G.a)*G.b*8.;'+(LITE?'if(w.y<.05)c+=mix(vec3(1.,.42,.1),vec3(.22,.55,1.),G.a)*G.g;':'')+'}'
+'float mist=ns(w.xz*.16+time*.12)*.65+ns(w.xz*.45-time*.17)*.35;float low=exp(-max(w.y,0.)*.75)*smoothstep(4.,16.,far*reach)*smoothstep(.25,.85,mist)*.62;float deep=smoothstep(9.,30.,far*reach)*.8;float sunny=pow(max(dot(d,sunDir),0.),3.);'
+'vec3 air=mix(fogC,glowC*.36,sunny*.12);c=mix(c,air*1.15,clamp(max(low,deep),0.,.96));c+=glowC*max(b.a-.07,0.)*(.1+.5*sunny)*smoothstep(7.,28.,far*reach);c+=b.rgb*.95;'+(LITE?'':'if(hq>.5)c+=texture2D(tW,u).rgb*vec3(1.05,.95,.85)*.7;')
+'c+=mix(vec3(1.,.42,.11),vec3(.2,.5,1.),G.a)*G.r*(.7+.6*mist);'+'c=film(c*1.06);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c=mix(c*vec3(.9,1.,1.07),c*vec3(1.06,1.,.92),smoothstep(.12,.6,l));vec2 v=u-.5;c*=1.-dot(v,v)*.62;'+(LITE?'gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)),1.);}':'gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)),1.);gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)/255.;}'),
{tC:{value:full.texture},tD:{value:full.depthTexture},tN:{value:noiseTex},tB:{value:null},unproject:un,eye,time,fogC:{value:new V},reach:{value:1},glowC,sunDir,mid:{value:P},night:{value:0},tG:{value:null},...(LITE?{}:{hq:{value:0},soak:{value:0},rain:{value:0},tL:{value:null},tW:{value:null},lp:{value:new T.Vector2},...IZU})})}}
function fitShots(){let v=R.getDrawingBufferSize(new T.Vector2),k=shots3;k.small=LITE||(globalThis.sceneShare?.()||1)<1;if(k.small)v.multiplyScalar(globalThis.sceneShare?.()||1).round();if(k.full.width===v.x&&k.full.height===v.y)return;k.full.setSize(v.x,v.y);if(k.small){k.out.setSize(v.x,v.y);k.grow.uniforms.px.value.set(1/v.x,1/v.y)}let w=Math.ceil(v.x/(LITE?5:4)),h=Math.ceil(v.y/(LITE?5:4));k.a.setSize(w,h);k.b.setSize(w,h);k.pick.uniforms.px.value.set(1/w*.5,1/h*.5)}
// alev: iki çapraz düzlem yerine kameraya dönen tek düzlem, şekli gürültüyle kıvrılır
const flameTime={value:0},flameMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tN:{value:noiseTex},time:flameTime,edge:{value:new V},core:{value:new V}},vertexShader:'varying vec2 u;varying float s,seen;void main(){u=uv;vec4 o=modelMatrix*vec4(0.,0.,0.,1.);seen=smoothstep(32.,17.,distance(o.xyz,cameraPosition));s=o.x*3.+o.z*5.;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));float z=length(modelMatrix[0].xyz);gl_Position=projectionMatrix*viewMatrix*vec4(o.xyz+r*position.x*z+vec3(0.,(position.y+.5)*z*1.7,0.),1.);}',
fragmentShader:'varying vec2 u;varying float s,seen;uniform float time;uniform vec3 edge,core;'+NOISE+'void main(){float y=u.y,t=time+s,n=ns(vec2(u.x*5.+s,y*4.-t*3.2))*.6+ns(vec2(u.x*11.,y*8.-t*5.))*.4;float x=abs(u.x-.5+(n-.5)*.45*y)*2.;float w=(1.-y)*.85*smoothstep(-.12,.22,y);float a=smoothstep(w,w*.25,x+n*.32*y);a*=smoothstep(1.,.55,y+n*.35)*seen;vec3 c=mix(edge,core,smoothstep(.35,.95,a-y*.45));gl_FragColor=vec4(c*a,a);}'})
const flamePlane=new T.PlaneGeometry(1,1)
function flameAt(parent,x,y,z,s){let o=new T.Mesh(flamePlane,flameMat);o.position.set(x,y,z);o.scale.setScalar(s);o.frustumCulled=false;parent.add(o);return o}
// yazılar sisin üstüne çizilsin diye ayrı katmanda durur
let signs=[]
function shade(){signs=[];S.traverse(o=>{if(o.isSprite&&!o.material.depthTest){o.layers.set(1);signs.push(o)}if(!o.isMesh)return;let m=o.material,solid=m&&!m.transparent&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial);o.receiveShadow=!!m&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial)
// telefonda ot, küçük bitki ve kamp eşyaları gölge düşürmez
o.castShadow=!!solid&&!o.userData.noCast&&o!==ground&&o!==ribbon&&!(o.isInstancedMesh&&(m===worldMats.Grass||LITE&&(m===worldMats.Leaves||m===worldMats.Flowers||/^Trim/.test(m.map?.image?.src?.split('/tex/')[1]||''))))})
if(LITE)land.traverse(o=>{if(o.isMesh&&!/Leaves_|Bark|Rocks/.test(Object.keys(worldMats).find(k=>worldMats[k]===o.material)||''))o.castShadow=false})}
function setMood(){let want=!moodOff&&worldKit&&moodHere()||null
for(let f of torches)f.removeFromParent();torches=[];flames.forEach(o=>o.visible=!want)
mood=want
if(moodLit!==!!want){moodLit=!!want;R.shadowMap.enabled=!!want;R.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=!!want
S.traverse(o=>{if(o.material&&!o.material.isShaderMaterial)o.material.needsUpdate=true})
if(!want){sun.position.copy(sunHome[0]);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();sun.intensity=sunHome[1];sky.color.copy(sunHome[2]);sky.groundColor.copy(sunHome[3]);sky.intensity=sunHome[4];campLight.removeFromParent();bladeLight.removeFromParent();S.fog.far=radius+23}}
if(!want){for(let o of signs)o.material.opacity=1;return}
if(!shots3){shots3=makeShots();let c=sun.shadow.camera;let w=LITE?14:19;c.left=c.bottom=-w;c.right=c.top=w;c.near=1;c.far=70;c.updateProjectionMatrix();sun.shadow.mapSize.setScalar(LITE?768:2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sun.shadow.radius=LITE?2:3;S.add(sun.target)}
let m=want,k=shots3;sun.color.set(m.sun);sun.intensity=m.power;sky.color.set(m.sky);sky.groundColor.set(m.earth);sky.intensity=m.fill;S.background.set(m.back);S.fog.color.copy(S.background)
k.mix.uniforms.fogC.value.set(...m.fog);k.glowC.value.set(...m.glow);k.sunDir.value.set(...m.from).normalize()
S.add(campLight);if(LITE)lamps.forEach(l=>l.visible=false);else S.add(bladeLight);{let f=new T.Color(m.fire),q=c=>Math.pow(c,1.3);flameMat.uniforms.edge.value.set(q(f.r)*2.6,q(f.g)*2.2,q(f.b)*2.6);flameMat.uniforms.core.value.set(.35+f.r*3.6,.5+f.g*5,.1+f.b*3.8).clampScalar(0,4.4)}campLight.color.set(m.fire);lamps.forEach(l=>{l.color.set(m.fire);torches.push(flameAt(S,l.position.x,1.42,l.position.z,.62))})
campFires=[];for(let o of land.children){let cones=o.children.filter(c=>c.material?.isMeshBasicMaterial&&c.geometry===cone);if(cones.length<2||o.children.length<8)continue;cones.forEach(c=>c.visible=false);flameAt(o,0,.12,0,1.15);campFires.push(o.position)}
// telefonda tek ateş ışığı vardır, en yakın ateşe ya da meşaleye geçer
if(LITE)for(let l of lamps)campFires.push(l.position)
shade()}
{let scenery0=scenery,pose0=cameraPose,render0=R.render.bind(R),pic0=gearPicture,spawn0=spawn,dress0=dress,sync0=syncGhosts,frameNo=0
scenery=()=>{scenery0();setMood()}
let mark=f=>(...a)=>{let r=f(...a);if(mood)shade();return r}
spawn=mark(spawn0);dress=mark(dress0);syncGhosts=mark(sync0)
gearPicture=()=>{plain=true;try{pic0()}finally{plain=false}}
// güneş oyuncuyu izler; adım adım kayması gölgenin titremesini önler
cameraPose=()=>{pose0();if(!mood)return;let q=(LITE?28:38)/sun.shadow.mapSize.x*8,x=Math.round(P.x/q)*q,z=Math.round((P.z-3)/q)*q;sun.target.position.set(x,0,z);sun.position.set(x,0,z).addScaledVector(shots3.sunDir.value,34);sun.target.updateMatrixWorld()
S.fog.near=radius+(LITE?9:12);S.fog.far=radius+(LITE?21:27)
for(let o of signs)o.material.opacity=Math.min(1,Math.max(0,(radius+20-va.setFromMatrixPosition(o.matrixWorld).distanceTo(C.position))/7))
let near=campFires.reduce((a,b)=>!a||b.distanceTo(P)<a.distanceTo(P)?b:a,null);if(near){campLight.position.set(near.x,near.y||1.1,near.z);campLight.intensity=(26+4*sin(t*11)+3*sin(t*17.3))*(near.y>1.5?.4:1)}else campLight.intensity=0}
R.render=(s,c)=>{if(!mood||s!==S||plain)return render0(s,c)
let k=shots3,hot=rig?.core?.visible?rig.core.material.color:null,was=hot?.clone();hot?.multiplyScalar(2.6);fitShots()
// telefonda gölge her karede yenilenmez
R.shadowMap.autoUpdate=!LITE||!(frameNo++%phoneShadow());if(!sun.shadow.map)R.shadowMap.needsUpdate=true
R.setRenderTarget(k.full);C.layers.set(0);render0(S,C);if(hot)hot.copy(was)
k.un.value.multiplyMatrices(C.matrixWorld,C.projectionMatrixInverse);k.time.value=flameTime.value=t;k.pick.uniforms.tS.value=sun.shadow.map.texture
let go2=(m,to)=>{screenQuad.material=m;R.setRenderTarget(to);render0(screenQuad,flatCam)},auto0=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false
globalThis.hqPasses?.(go2);globalThis.lampPass?.(go2);go2(k.pick,k.a);let b=k.blur.uniforms;for(let r of LITE?[1]:[1,2.4]){b.tA.value=k.a.texture;b.px.value.set(r/k.a.width,0);go2(k.blur,k.b);b.tA.value=k.b.texture;b.px.value.set(0,r/k.a.height);go2(k.blur,k.a)}
globalThis.hqWide?.(go2);k.mix.uniforms.tB.value=k.a.texture;go2(k.mix,k.small?k.out:null);if(k.small)go2(k.grow,null);let sky2=S.background;S.background=null;R.autoClear=false;C.layers.set(1);render0(S,C);C.layers.enable(0);R.autoClear=true;S.background=sky2;R.shadowMap.autoUpdate=auto0}}
