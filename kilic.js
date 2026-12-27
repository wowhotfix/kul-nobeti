// T2 kılıcı ve haresi, T0 ve T1'in sade kılıçları. Kılıç takılınca iner; alev yerine ağzın kenarını izleyen ince bir hare yanıp söner, kılıcın kendisi önde kalır.
const HALOS={buz:{n:'Buz mavisi',edge:[.03,.3,1.05],core:[.4,1.15,1.6],light:0x5cb8ff},mor:{n:'Mor',edge:[.36,.04,1.1],core:[1.05,.42,1.75],light:0xa060ff}}
let haloInk='buz' // hare rengi: buz ya da mor
let edgeBlade=null,edgeAsked=false
const SWORD=[1.4,1.14,1.4] // genişlik, boy, kalınlık: tek ele ve kalkana göre
// haresiz kılıçlar: size genişlik, boy, kalınlık
const BLADES={T0:{file:'kilic0',size:[1.3,1.08,1.3],mat:()=>steelMat('kilic0-renk','kilic0-metal','kilic0-normal',.8)},
T1:{file:'kilic1',size:[1.3,1.08,1.3],mat:()=>{let m=steelMat('kilic1-renk','kilic1-metal','kilic1-normal',1.3);m.metalness=.32;return m}}}
// ağız elde hafif çevrik durur, geniş yüzü hem yandan hem oyun kamerasından görünür
const haloMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{tN:{value:noiseTex},time:{value:0},wide:{value:1},edge:{value:new V},core:{value:new V}},
// at: boy, yarı genişlik, yarı kalınlık; side: hangi kenar, dışa uzaklık. Şerit her açıda kılıcın dış çizgisine oturur
vertexShader:'attribute vec3 at;attribute vec2 side;varying float k,o,e;uniform float wide;void main(){k=position.y;o=side.y;e=side.x;vec3 c=(modelViewMatrix*vec4(0.,at.x,0.,1.)).xyz,a=(modelViewMatrix*vec4(0.,1.,0.,0.)).xyz,X=(modelViewMatrix*vec4(1.,0.,0.,0.)).xyz,Z=(modelViewMatrix*vec4(0.,0.,1.,0.)).xyz;vec3 d=cross(normalize(c),normalize(a));float l=length(d);d/=max(l,.001);float w=length(vec2(dot(X,d)*at.y,dot(Z,d)*at.z));vec3 p=c+d*side.x*(w+o*.06*wide)+normalize(a)*max(o,0.)*.06*wide*smoothstep(.86,1.,k);gl_Position=projectionMatrix*vec4(p,1.);}',
fragmentShader:'varying float k,o,e;uniform float time;uniform vec3 edge,core;'+NOISE+'void main(){float s=e*7.+3.,n=ns(vec2(k*34.-time*2.6,s+o*3.-time*1.1))*.6+ns(vec2(k*80.-time*5.,s*2.+o*5.))*.4;float wave=ns(vec2(k*9.-time*1.5,s*5.+time*.35)),live=mix(.35,1.,smoothstep(.25,.75,wave))*(.78+.22*sin(time*2.4));'
+'float x=max(o,0.),rim=exp(-x*9.),tongue=smoothstep(.0,.35,n*1.05-x)*(1.-x);float a=(rim*.95+tongue*.6)*live*smoothstep(0.,.06,k)*smoothstep(1.,.72,x);gl_FragColor=vec4(mix(edge,core,clamp(rim*.85*live+.05,0.,1.))*a,a*.45);}'})
function haloMesh(prof){let g=new T.BufferGeometry,p=[],at=[],sd=[],ix=[],n=prof.length,O=[-.12,.18,.5,1],y0=prof[0][0],y1=prof[n-1][0]
for(let s of [-1,1])prof.forEach(([y,w,d],i)=>O.forEach((o,j)=>{let q=p.length/3;p.push(0,(y-y0)/(y1-y0),0);at.push(y,w,d);sd.push(s,o);if(i<n-1&&j<3)ix.push(q,q+1,q+4,q+1,q+5,q+4)}))
g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('at',new T.Float32BufferAttribute(at,3));g.setAttribute('side',new T.Float32BufferAttribute(sd,2));g.setIndex(ix);let o=new T.Mesh(g,haloMat);o.frustumCulled=false;return o}
async function loadSword(){edgeAsked=true;let p=await loadPack('kilic.bin'),mat=emberMat('kilic-renk','kilic-kor','kilic-normal',.9);mat.metalness=.4;mat.envMapIntensity=1.5;await texReady()
let o=new T.Group;o.add(new T.Mesh(p.geo(p.info.meta[0]),mat),haloMesh(p.info.edge));o.visible=false;o.rotation.y=.7;rig.hand.add(o);edgeBlade=o;gearIn()}
async function loadBlade(b){b.asked=true;let p=await loadPack(b.file+'.bin'),mat=b.mat();await texReady()
let o=new T.Mesh(p.geo(p.info.meta[0]),mat);o.visible=false;o.rotation.y=.7;rig.hand.add(o);b.o=o;gearIn()}
const swordSet=()=>rig&&!D.role&&D.gear[0]?.v?D.gear[0].set:'',t2Sword=()=>swordSet()=='T2'
{let wear0=wearHero,burn0=burnBlade
wearHero=()=>{wear0();if(!rig||D.role)return
let on=t2Sword(),mine=BLADES[swordSet()]
if(on&&!edgeAsked)loadSword().catch(e=>{edgeAsked=false;console.warn('T2 kılıcı yüklenemedi',e)})
if(mine&&!mine.asked)loadBlade(mine).catch(e=>{mine.asked=false;console.warn(mine.file+' yüklenemedi',e)})
on=on&&!!edgeBlade;let any=on||!!mine?.o;if(rig.blade)rig.blade.visible=!any
if(any)rig.core.visible=false
let h=rig.hand.scale,put=(o,show,k)=>{if(!o)return;o.visible=show;if(show){o.scale.set(k[0]/h.x,k[1]/h.y,k[2]/h.z);o.position.set(0,-.02/h.y,0)}}
put(edgeBlade,on,SWORD);for(let b of Object.values(BLADES))put(b.o,b==mine,b.size)}
burnBlade=still=>{let low=BLADES[swordSet()];if(!low&&!t2Sword()||!rig.root.visible)return burn0(still)
bladeFire.visible=bladeSparks.visible=bladeGlow.visible=false;bladeLight.intensity=0;if(low||!edgeBlade)return
let h=HALOS[haloInk],u=haloMat.uniforms;u.time.value=t;u.wide.value=LITE?1.25:1;u.edge.value.set(...h.edge);u.core.value.set(...h.core)
bladePoint(.6,va);bladeLight.color.set(h.light);bladeLight.position.copy(va);bladeLight.intensity=.6}
let burn1=burnBlade;burnBlade=still=>{if(!t2Sword())bladeLight.color.set(0xff5a24);burn1(still)}}
