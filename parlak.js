// Yüksek grafik denemesi: yalnız bilgisayarda ve HQZONES içindeki haritalarda. Taş yol, kabartmalı zemin, yağmur birikintisi, yansıma, köşe gölgesi, geniş parlama ve karakter ışığı.
// Ayarlar'dan kapanır; bilgisayar zorlanırsa kendiliğinden kapanır. Yeni harita eklemek için numarasını HQZONES'a yazmak yeter.
const HQZONES=[0,4]
let hqTired=false,soak=0
const hqOn=()=>!LITE&&R.isWebGLRenderer&&!hqTired&&!dg&&HQZONES.includes(lookZ())&&feels('hq')
if(!LITE&&R.isWebGLRenderer){
const wetU={tN:{value:noiseTex},soak:{value:0}},data=f=>{let x=skinTex(f);x.colorSpace=T.NoColorSpace;x.anisotropy=8;return x}
// dokular inmeden zemin değişmez, yoksa yol bir an siyah görünür
globalThis.hqReady=false;let asked=false
function fetchSkins(){asked=true;let from=texWait.length;skinTex('yol-tas');data('yol-tas-n');data('toprak-n');Promise.all(texWait.slice(from)).then(()=>globalThis.hqReady=true)}
let wetGround=null,wetPath=null,plainPath=null
function wetMat(road){let m=new T.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,envMapIntensity:road?.22:.1,transparent:road,depthWrite:!road}),stone=skinTex('yol-tas');stone.anisotropy=8
let tint={value:new T.Color}
m.userData.tint=tint;m.onBeforeCompile=s=>{Object.assign(s.uniforms,wetU,{tI:IZU.tI,izM:IZU.izM,tH:{value:data(road?'yol-tas-n':'toprak-n')},tS:{value:stone},tint})
s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=(modelMatrix*vec4(position,1.)).xyz;')
s.fragmentShader='varying vec3 vG;uniform float soak;uniform sampler2D tH,tS;uniform vec3 tint;'+NOISE+PUDDLE+IZ+'vec4 gH,gI;float gP;\n'+s.fragmentShader
.replace('rimInk.a>0.','false').replace('#include <map_fragment>',road?`{float side=1.-abs(vMapUv.x*2.-1.);vec2 q=vG.xz/3.1;gH=texture2D(tH,q);vec3 c=texture2D(tS,q).rgb;c=mix(c,c*tint*2.1,.35)*(.75+.5*ns(vG.xz*.6));
gP=puddle(vG.xz,soak*1.12)*smoothstep(.78,.42,gH.b);gP=max(gP,puddle(vG.xz,soak)*.8);float e=side*3.4+(gH.b-.45)*1.5+(ns(vG.xz*1.8)-.5)*1.1;diffuseColor=vec4(c,smoothstep(.35,.75,e));}`
:`#include <map_fragment>\n{gH=mix(texture2D(tH,vG.xz/2.3),texture2D(tH,vG.zx/5.7),.35);gP=puddle(vG.xz,soak);vec3 c=diffuseColor.rgb;float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,1.12)*(.62+.8*gH.b),0.);diffuseColor.rgb=c;}`)
.replace('#include <roughnessmap_fragment>',`{vec3 e=normalize(cameraPosition-vG);gI=izAt(vG.xz);gI=izAt(vG.xz-e.xz/max(e.y,.3)*gI.b*.07);float b=gI.b;${road?'{float k=smoothstep(.0,.2,b)*.95+gI.a*.4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.03,.018)*(.6+.8*ns(vG.xz*11.)),min(k,.95));}':'{float g=.75+.5*ns(vG.xz*9.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.085,.05)*g*(.6+.7*gH.b),gI.a*.85);diffuseColor.rgb*=1.+.9*max(gI.a*.6-b*2.,0.);}'}${road?'':'diffuseColor.rgb*=mix(vec3(1.),vec3(.34,.31,.3),smoothstep(0.,.9,b)*.9);'}gP=max(gP,izWater(b,soak)*.85);}
float roughnessFactor=mix(1.,.86,soak);{float w=soak*.55;diffuseColor.rgb*=mix(1.,.62,w);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.3,.34,.36),gP);roughnessFactor=mix(roughnessFactor-${road?.3:.1}*soak*gH.b,.36,gP);}`)
.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\nreflectedLight.directSpecular*=mix(${road?.16:.03},.13,gP);`).replace('#include <normal_fragment_maps>',`{vec2 g=(gH.rg*2.-1.)*mix(${road?'1.15':'.95'},.04,gP);g=vec2(g.x,-g.y)-gI.rg*4.*(1.-izWater(gI.b,soak)*.8);normal=normalize((viewMatrix*vec4(g.x,1.,g.y,0.)).xyz);}`)}
// kuru zeminde parıltı binde birkaç kalıyordu; yalnız su birikintisinde hesaplanır (yolda her zaman)
if(!road){let make=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{make(s,r);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX','if(gP>.004)reflectedLight.directSpecular += irradiance * BRDF_GGX'))}}
return m}
globalThis.wetLand=()=>wetMat(false) // dunya.js aynı ıslak zemini büyük haritaya serer
// karakterlerin (oyuncu, düşman, pet) arkadan vuran kenar ışığı; süsler başka malzeme kullandığı için etkilenmez
const rimInk=globalThis.rimInk=new Float32Array(4)
for(let k of ['physical','standard'])if(T.ShaderLib[k]&&!T.ShaderLib[k].uniforms.rimInk){let s=T.ShaderLib[k];s.uniforms.rimInk={value:rimInk};if(!s.fragmentShader.includes('uniform vec4 rimInk'))s.fragmentShader='uniform vec4 rimInk;\n'+s.fragmentShader.replace('#include <opaque_fragment>','\n#if defined(USE_MAP)||defined(USE_COLOR)\nif(rimInk.a>0.){float q=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;outgoingLight+=rimInk.rgb*q*q*q*smoothstep(-.35,.7,dot(normal,up)+normal.x*.35)*(.35+diffuseColor.rgb)+diffuseColor.rgb*rimInk.a;}\n#endif\n#include <opaque_fragment>')}
// --- ekran geçişleri: yarı çözünürlükte yansıma (rgb) ve köşe gölgesi (a), bir de geniş parlama
const HALF={type:T.HalfFloatType,depthBuffer:false},aux=new T.WebGLRenderTarget(4,4,HALF),wideA=new T.WebGLRenderTarget(4,4,HALF),wideB=new T.WebGLRenderTarget(4,4,HALF),toClip={value:new T.Matrix4}
let look=null
const lookPass=()=>look??=pass(WORLD+`varying vec2 u;uniform sampler2D tC;uniform vec3 eye,air;uniform mat4 toClip;uniform vec2 px;uniform float soak;${NOISE}
void main(){vec3 w=worldAt(u),d=normalize(w-eye);float n=length(w-eye),j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
vec3 a=worldAt(u+vec2(px.x,0.))-w,a2=w-worldAt(u-vec2(px.x,0.)),b=worldAt(u+vec2(0.,px.y))-w,b2=w-worldAt(u-vec2(0.,px.y));if(dot(a2,a2)<dot(a,a))a=a2;if(dot(b2,b2)<dot(b,b))b=b2;vec3 N=normalize(cross(a,b));
float ao=0.;if(n<45.){float r=clamp(.75/n,.012,.12);for(int i=0;i<10;i++){float k=(float(i)+j)/10.,g=float(i)*2.4+j*6.283;vec3 v=worldAt(u+vec2(cos(g)*px.x/px.y,sin(g))*r*k)-w;float q=dot(v,v);ao+=max(dot(v,N)-.03-n*.0015,0.)/(q+.05)*smoothstep(1.4,.3,q);}ao=1./(1.+ao*.32);}else ao=1.;
vec3 c=air;if(soak>.003&&w.y<.08&&n<40.){vec3 r=reflect(d,vec3(0.,1.,0.));float t=.12,back=0.,hit=0.;vec2 h=u;for(int i=0;i<26;i++){vec4 p=toClip*vec4(w+r*t,1.);vec2 q=p.xy/p.w*.5+.5;if(q.x<0.||q.x>1.||q.y>1.||q.y<0.)break;vec3 s=worldAt(q);float far=length(s-eye),me=length(w+r*t-eye);if(far<me-.02&&far>me-.35-t*.22&&s.y>.1){hit=1.;h=q;float lo=back,hi=t;for(int z=0;z<5;z++){float m=(lo+hi)*.5;vec4 g=toClip*vec4(w+r*m,1.);vec2 e=g.xy/g.w*.5+.5;if(length(worldAt(e)-eye)<length(w+r*m-eye)-.02){hi=m;h=e;}else lo=m;}break;}back=t;t*=1.17;t+=.05;}
if(hit>0.){vec2 v=smoothstep(vec2(0.),vec2(.08),h)*smoothstep(vec2(1.),vec2(.9),h);c=mix(c,min(texture2D(tC,h).rgb,vec3(5.)),v.x*v.y*smoothstep(16.,9.,t));}}
gl_FragColor=vec4(c,ao);}`,{tC:{value:shots3.full.texture},tD:{value:shots3.full.depthTexture},tN:{value:noiseTex},unproject:shots3.un,eye:{value:C.position},air:{value:new V},toClip,soak:wetU.soak,px:{value:new T.Vector2}})
const size=new T.Vector2,mixU=()=>shots3.mix.uniforms
// light.js her karede çağırır: draw(malzeme, hedef)
globalThis.hqPasses=draw=>{let on=hqOn()&&hqReady,U=mixU();U.hq.value=on?1:0;if(!on)return
size.set(shots3.full.width,shots3.full.height);let w=Math.min(1100,Math.ceil(size.x/2)),h=Math.ceil(w*size.y/size.x);if(aux.width!=w||aux.height!=h){aux.setSize(w,h);wideA.setSize(w>>3,h>>3);wideB.setSize(w>>3,h>>3)}
let L=lookPass();L.uniforms.px.value.set(1/w,1/h);let f=U.fogC.value;L.uniforms.air.value.set(f.x*1.25+.01,f.y*1.25+.012,f.z*1.25+.018);toClip.value.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);draw(L,aux)
U.tL.value=aux.texture;U.tW.value=wideA.texture;U.lp.value.set(1/w,1/h);U.soak.value=soak;U.rain.value=rainy}
globalThis.hqWide=draw=>{if(!hqOn()||!hqReady)return;let b=shots3.blur.uniforms;b.tA.value=shots3.a.texture;b.px.value.set(1.6/wideA.width,0);draw(shots3.blur,wideB);for(let k of [1.2,2.2]){b.tA.value=wideB.texture;b.px.value.set(0,k/wideA.height);draw(shots3.blur,wideA);if(k<2){b.tA.value=wideA.texture;b.px.value.set(2.2/wideA.width,0);draw(shots3.blur,wideB)}}}
// malzemeleri haritaya göre değiştir
function dressHq(){let on=hqOn()&&!!mood&&hqReady
if(on){wetGround??=wetMat(false);wetPath??=wetMat(true);if(wetGround.map!==groundMat.map){wetGround.map=groundMat.map;wetGround.needsUpdate=true}ground.material=wetGround
if(ribbon){if(ribbon.material!==wetPath)plainPath=ribbon.material;wetPath.map=plainPath.map;wetPath.userData.tint.value.copy(plainPath.color);ribbon.material=wetPath}
rimInk.set([1.1,1.45,1.95,.05])}
else{ground.material=groundMat;if(ribbon&&plainPath)ribbon.material=plainPath;rimInk.fill(0)}}
let was=null,pose0=cameraPose,seen=0,avg=0,slow=0,at=0
// akıcılık: 50 karenin altında kalınca çözünürlük basamak basamak iner. İnmek hızlandırmıyorsa (tarayıcı kareyi kendi sınırlıyordur) geri çıkar ve bir daha denemez
// Sahne daha az noktayla çizilir, light.js ekran netliğine büyütüp keskinleştirir; yazılar ve düğmeler hep tam nettir. Bulunan basamak bir sonraki açılışa kalır
const SCALES=[1,.87,.76,.66,.58];let step3=0,heavy=0,easy=0,trial=null,fixed=0,climb=90000
try{step3=Math.min(SCALES.length-1,Math.max(0,+localStorage.kulNet||0))}catch{}
const keep=()=>{try{localStorage.kulNet=step3}catch{}}
const sharpness=on=>{globalThis.hqScale=globalThis.testScale||(on?SCALES[step3]:1)}
globalThis.sceneShare=()=>globalThis.hqScale||1
const lag=()=>openWorld?18.6:21 // büyük haritada hedef 60 kareye daha yakın tutulur
globalThis.tuneScale=()=>SCALES[step3]
globalThis.tuneInfo=()=>'netlik kademesi '+(step3+1)+'/'+SCALES.length+(fixed>0?' (sabit)':'')
function tune(gap){if(globalThis.testScale)return;if(trial){trial.left-=gap;if(trial.left>0)return
let q=trial;trial=null;heavy=easy=0
if(!q.down){if(avg>lag()){step3++;climb=Math.min(600000,climb*2)}return keep()}
if(avg<q.was*.93)return keep()
if(!q.again&&step3<SCALES.length-1){step3++;trial={...q,again:true,left:3000};return}
step3=q.from;fixed=60000;return keep()}
if((fixed-=gap)>0)return
if(avg>lag()){heavy+=gap;easy=0}else{heavy=0;easy+=gap}
if(heavy>2000&&step3<SCALES.length-1){trial={down:true,from:step3,was:avg,left:3000};step3++}else if(easy>climb&&step3){trial={left:3000};step3--}}
{let lay0=layRibbon;layRibbon=tone=>{if(ribbon&&plainPath)ribbon.material=plainPath;lay0(tone)}
let set0=setMood;setMood=()=>{set0();was=null}}
cameraPose=()=>{pose0();if(!asked&&mood&&hqOn())fetchSkins();let on=hqOn()&&!!mood&&hqReady,key=on+'|'+lookZ()+'|'+groundMat.map?.uuid;if(key!==was){was=key;dressHq()}
let d=Math.min(.2,Math.max(0,t-seen));seen=t
// yağmur dinince zemin 26 saniyede kurur; karlı yere girince birikinti 6 saniyede kaybolur
soak+=Math.max(-d/(26-20*snowy),Math.min(d/7,rainy-soak));wetU.soak.value=soak;sharpness(on);if(!on)return
// 6 saniye boyunca saniyede 28 kareyi bulamayan bilgisayarda kendini kapatır
let now=performance.now(),gap=now-at;at=now;if(gap>400||document.hidden){avg=0;return}avg=avg?avg*.95+gap*.05:gap;tune(gap);slow=avg>36?slow+gap:0
if(slow>6000){hqTired=true;toast('Oyun akıcı kalsın diye yüksek grafik kapandı')}}
}
