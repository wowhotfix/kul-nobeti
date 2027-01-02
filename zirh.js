// T0 bakır, T1 çelik ve T2 lav zırhları. Her takım tek ağdır; takılı parçalarının üçgenleri yan yana dizilir, takım başına tek çizimle gelir.
// Model ve dokular ancak üstünde o takımdan kıyafet varken indirilir, gelene kadar eski görünüm kalır.
const PLATE=[[HELM,'helm'],[VEST,'chest'],[PANTS,'pants'],[GLOVES,'gloves'],[BOOTS,'boots']]
// cübbe giyiliyse gövde zırhı altında kalır, yalnız kask görünür
const robed=()=>wears(VEST,'cubbe'),plated=(i,n)=>!!D.gear[i]?.v&&!D.gear[i].w&&(n=='helm'||!robed())
const emberTime={value:0},emberBeat=()=>(.5+.5*Math.sin(emberTime.value*2.4+1.9))**1.6 // T2 ışığının nefesi, çatlaklardaki dalgayla aynı hızda
// metalin yansıtacağı küçük gökyüzü: üstte soğuk ışık, ufukta kor, altta karanlık. Bir kez hesaplanır
function forgeSky(){let s=new T.Scene,box=(c,k,x,y,z,a,b,d)=>{let o=new T.Mesh(new T.BoxGeometry(a,b,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);s.add(o)}
box(0x1c2028,1,0,0,0,20,20,20);box(0xc8d8f0,7,0,8,0,9,.1,9);box(0xffb070,5,8,2,2,.1,5,7);box(0x9fb8e0,4,-8,3,-2,.1,6,6);box(0xffd8b0,3,0,3,8,7,3,.1);box(0xbfd0ec,3,0,4,-8,8,3,.1);box(0x3a1c10,1,0,-8,0,14,.1,14)
let p=new T.PMREMGenerator(R),x=p.fromScene(s,.03).texture;p.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return x}
let forgeEnv=null
// T0 ve T1: parlamayan, sade metal. data.g pürüz, data.b metal (lacivert kumaş metal gibi parlamaz)
function steelMat(col,data,normal,shine){let tex=skinTex(col),dat=skinTex(data),bump=skinTex(normal);dat.colorSpace=bump.colorSpace=T.NoColorSpace
let m=new T.MeshStandardMaterial({map:tex,roughnessMap:dat,metalnessMap:dat,normalMap:bump,metalness:.5,roughness:1,envMap:forgeEnv??=forgeSky(),envMapIntensity:shine,side:T.DoubleSide});m.normalScale.set(1,-1);return m}
// T2 parlaması. kor: parlama haritası (0 sönük, 1 çizginin ortası). Soğuk kenarı koyu kızıl, ortası akkor sarıdır; ısı aşağıdan yukarı akan dalgalarla gezer, hiç bütünüyle sönmez.
// solo: harita yalnız parlamayı tutar (gri), pürüz rengin kendisinden çıkar: çizik ve aşınmış yerler cilalı, isli yerler mat. ink: kenar ve orta rengi, way: modelin boyuna göre dalga sıklığı
function emberMat(col,ash,normal,heat,{ink='vec3(1.05,.05,.01),vec3(2.7,.5,.045)',core='vec3(2.4,1.35,.34)',way=4.2,solo=false}={}){let tex=skinTex(col),kor=skinTex(ash),bump=skinTex(normal);kor.colorSpace=bump.colorSpace=T.NoColorSpace;tex.anisotropy=kor.anisotropy=8
let m=new T.MeshStandardMaterial({map:tex,roughnessMap:kor,normalMap:bump,metalness:.72,roughness:.82,envMap:forgeEnv??=forgeSky(),envMapIntensity:.9,side:T.DoubleSide});m.normalScale.set(1,-1)
m.onBeforeCompile=s=>{Object.assign(s.uniforms,{emberTime,emberHeat:{value:heat},tN:{value:noiseTex}});s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;')
s.fragmentShader='uniform float emberTime,emberHeat;varying vec3 vRest;\n'+NOISE+'\n'+s.fragmentShader
.replace('#include <roughnessmap_fragment>',solo?'float isik=dot(diffuseColor.rgb,vec3(.3,.59,.11)),roughnessFactor=mix(.62,.27,smoothstep(.015,.16,isik));':'#include <roughnessmap_fragment>')
.replace('#include <emissivemap_fragment>',`float kor=texture2D(roughnessMap,vRoughnessMapUv).r;if(kor>.02){vec2 q=vec2(vRest.x+vRest.z*.7,vRest.y);
float akis=ns(q*vec2(34.,26.)-vec2(0.,emberTime*2.6))*.6+ns(q*vec2(80.,64.)+vec2(emberTime*1.3,-emberTime*4.))*.4,dalga=pow(.5+.5*sin(vRest.y*${way.toFixed(2)}-emberTime*2.4+(akis-.5)*1.6),2.),isi=kor*(.5+.5*dalga+.55*(akis-.5));
diffuseColor.rgb*=1.-.75*smoothstep(.1,.6,kor);totalEmissiveRadiance+=(mix(${ink},smoothstep(.28,.62,isi))*smoothstep(.06,.5,isi)+${core}*smoothstep(.66,.98,isi))*emberHeat;}`)}
m.customProgramCacheKey=()=>'kor'+ink+core+way+solo
return m}
// T1: altın kenarlarda yukarıdan aşağı gezen ince ışıltı (3,6 sn'de bir) ve pati armasında yavaş nabız. Altın, dokunun renginden bulunur; ek resim gerekmez
// from, to: ışıltının modeldeki yolu, mark: armanın yeri (x, y, yarıçap), skin: kaskın içindeki yüz (y alt, y üst) ışıldamaz
function gildMat(m,{from,to,wide,mark,skin=[9,9],nabiz=1,kor=0,guc=1}){let f=x=>x.toFixed(3)
m.onBeforeCompile=s=>{s.uniforms.emberTime=emberTime;s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;')
s.fragmentShader='uniform float emberTime;varying vec3 vRest;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`vec3 ton=sqrt(diffuseColor.rgb);float altin=smoothstep(.2,.36,(ton.r-ton.b)/max(ton.r,.05))*smoothstep(.3,.5,ton.r);
if(abs(vRest.x)<.05&&vRest.y>${f(skin[0])}&&vRest.y<${f(skin[1])})altin=0.;
float yol=mix(${f(from)},${f(to)},fract(emberTime/3.6)/.4),uzak=(vRest.y+vRest.x*.3-yol)/${f(wide)},isilti=exp(-uzak*uzak),arma=smoothstep(${f(mark[2])},${f(mark[2]*.85)},distance(vRest.xy,vec2(${f(mark[0])},${f(mark[1])})))*step(0.,vRest.z);
totalEmissiveRadiance+=vec3(1.9,1.3,.5)*${f(guc)}*isilti*(altin+.05)+vec3(1.25,.6,.05)*${f(kor)}*altin*smoothstep(.55,.72,ton.g/max(ton.r,.05))*(.8+.2*sin(emberTime*1.75))+vec3(1.25,.72,.16)*${f(nabiz)}*altin*arma*pow(.5+.5*sin(emberTime*1.75),1.5);`)}
m.customProgramCacheKey=()=>'altin'+[from,to,wide,...mark,...skin,nabiz,kor,guc];return m}
const PLATES={T0:{file:LITE?'zirh1b-k.bin':'zirh1b.bin',mat:k=>{let m=gildMat(steelMat('zirh1b-renk'+k,'zirh1b-metal','zirh1b-normal',1),{from:2,to:-.2,wide:.075,mark:[0,1.4,.05],nabiz:.5});m.color.setRGB(.95,.97,1.05);return m}},
T1:{file:LITE?'zirh1c-k.bin':'zirh1c.bin',mat:k=>{let m=gildMat(steelMat('zirh1c-renk'+k,'zirh1c-metal','zirh1c-normal',.7),{from:2,to:-.2,wide:.075,mark:[0,1.43,.1],nabiz:.2});m.color.setRGB(.52,.56,.66);return m}},
T2:{file:LITE?'zirh2-k.bin':'zirh2.bin',mat:k=>{let m=emberMat('zirh2-renk'+k,'zirh2-kor','zirh2-normal',1,{solo:true});m.envMapIntensity=.85;m.color.setScalar(.6);return m},
kask:{file:LITE?'kask2-k.bin':'kask2.bin',mat:k=>{let m=emberMat('kask2-renk'+k,'kask2-kor','kask2-normal',1,{solo:true});m.envMapIntensity=.85;m.color.setScalar(.6);return m}}}}
// T2 kıvılcımları: zırhtan kopup yükselen birkaç keskin kor. Yerleri ekran kartında hesaplanır, tek çizimdir. Her takılı T2 zırh parçası sayıyı artırır
const cinder=(()=>{let n=LITE?20:40,g=new T.BufferGeometry,p=new Float32Array(n*3),a=new Float32Array(n*4);for(let i=0;i<n;i++){let y=rand()*6.283,r=.2+rand()*.22;p.set([Math.cos(y)*r,.25+rand()*1.35,Math.sin(y)*r],i*3);a.set([rand(),.35+rand()*.45,rand()*6.283,.5+rand()],i*4)}
g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('seed',new T.BufferAttribute(a,4))
let o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{emberTime,size:{value:1}},vertexShader:'attribute vec4 seed;uniform float emberTime,size;varying float k;void main(){float a=fract(emberTime*seed.y+seed.x);vec3 p=position*(1.+a*.35);p.y+=a*a*.5+a*.55;p.x+=sin(emberTime*1.7+seed.z+a*5.)*.12*a;p.z+=cos(emberTime*1.3+seed.z*2.+a*4.)*.12*a;k=smoothstep(0.,.08,a)*(1.-a*a)*(.75+.25*sin(emberTime*19.+seed.z*7.));vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=max(1.5,size*seed.w*(.4+.6*(1.-a))/-v.z);gl_Position=projectionMatrix*v;}',
fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.6,.12,.01),vec3(4.5,1.7,.3),k*(1.-d))*k*smoothstep(1.,.35,d),1.);}'}))
o.frustumCulled=false;o.visible=false;o.raycast=()=>{};S.add(o);return o})()
function cinderTick(){let n=rig&&!D.role&&rig.root.visible&&PLATES.T2.o?PLATE.filter(([i,n])=>plated(i,n)&&D.gear[i].set=='T2').length:0;cinder.visible=n>0;if(!n)return
cinder.position.copy(P);cinder.geometry.setDrawRange(0,(LITE?4:8)*n);cinder.material.uniforms.size.value=(globalThis.shots3?.full?.height||R.domElement.height)*.03}
// geç inen parça takılınca: ışık, gölge ve çanta resmi yenilenir
function gearIn(){wearHero();if(mood)shade();if($('look')&&!panel.hidden)gearPicture()}
async function loadPlate(s){s.asked=true;let p=await loadPack(s.file),g=p.geo(p.info.meta[0]),mat=s.mat(LITE?'-k':'');await texReady()
// kask: takımın kaskı ayrı modelse zırhtaki eskisinin yerine kafa kemiğine takılır
if(s.kask){let q=await loadPack(s.kask.file),h=q.geo(q.info.meta[0]),m=s.kask.mat(LITE?'-k':'');await texReady();h.applyMatrix4(rig.skel.boneInverses[rig.bones.indexOf(rig.b.Head)]);let o=s.kask.o=new T.Mesh(h,m);o.visible=false;o.castShadow=true;rig.b.Head.add(o)}
s.all=g.index.array;s.parts=p.info.parts;s.on='';s.o=rig.skin(g,mat);s.o.visible=false;gearIn()}
function wearSet(set,s){let on=PLATE.filter(([i,n])=>plated(i,n)&&D.gear[i].set==set).map(x=>x[1])
if(on.length&&!s.asked)loadPlate(s).catch(e=>{s.asked=false;console.warn(set+' zırhı yüklenemedi',e)})
if(!s.o)return[]
if(s.kask?.o)s.kask.o.visible=on.includes('helm');let body=s.kask?.o?on.filter(n=>n!='helm'):on;s.o.visible=body.length>0;let key=body.join();if(key&&key!=s.on){s.on=key;let l=body.map(n=>s.all.subarray(s.parts[n][0],s.parts[n][0]+s.parts[n][1])),a=new Uint16Array(l.reduce((n,x)=>n+x.length,0)),k=0;for(let x of l){a.set(x,k);k+=x.length}
let g=s.o.geometry;g.index.array.length==a.length?(g.index.array.set(a),g.index.needsUpdate=true):g.setIndex(new T.BufferAttribute(a,1))}
return on}
function wearPlate(){if(!rig||D.role)return
let on=[];for(let k in PLATES)on.push(...wearSet(k,PLATES[k]))
let is=n=>on.includes(n)
// açık kalan yüz zırhla aynı ışığı alsın, yanında kapkara kalmasın
if(on.length&&!rig.lit){rig.lit=true;for(let k in rig.parts)if(/^(skin|hair|eyes)/.test(k)){let m=rig.parts[k].material;m.envMap=forgeEnv;m.envMapIntensity=.7;m.needsUpdate=true}}
let hide=(...l)=>{for(let k of l)rig.parts[k].visible=false}
if(is('helm'))hide('r_hood','hair_top','hair_beard','hair_brow','eyes','skin_head')
if(is('chest'))hide('p_body','p_arms','r_body','r_pad','r_pad2','r_belt','skin_torso','skin_upperarm')
if(is('pants')&&is('chest'))hide('p_legs','r_legs','skin_thigh')
if(is('gloves')){hide('r_bracer','skin_forearm','skin_hand');if(is('chest'))hide('r_arms')}
if(is('boots')){hide('p_feet','r_feet','r_knee','skin_calf','skin_foot')}}
{let wear0=wearHero,pose0=poseHero;wearHero=()=>{wear0();wearPlate()}
poseHero=m=>{emberTime.value=t;pose0(m);cinderTick()}}
