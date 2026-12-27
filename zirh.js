// T0 bakır, T1 çelik ve T2 lav zırhları. Her takım tek ağdır; takılı parçalarının üçgenleri yan yana dizilir, takım başına tek çizimle gelir.
// Model ve dokular ancak üstünde o takımdan kıyafet varken indirilir, gelene kadar eski görünüm kalır.
const PLATE=[[HELM,'helm'],[VEST,'chest'],[PANTS,'pants'],[GLOVES,'gloves'],[BOOTS,'boots']]
const emberTime={value:0},emberBeat=()=>(.5+.5*Math.sin(emberTime.value*2.8+1.9))**1.6 // T2 çatlakları yaklaşık 2,2 saniyede bir yanıp söner
// metalin yansıtacağı küçük gökyüzü: üstte soğuk ışık, ufukta kor, altta karanlık. Bir kez hesaplanır
function forgeSky(){let s=new T.Scene,box=(c,k,x,y,z,a,b,d)=>{let o=new T.Mesh(new T.BoxGeometry(a,b,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);s.add(o)}
box(0x1c2028,1,0,0,0,20,20,20);box(0xc8d8f0,7,0,8,0,9,.1,9);box(0xffb070,5,8,2,2,.1,5,7);box(0x9fb8e0,4,-8,3,-2,.1,6,6);box(0xffd8b0,3,0,3,8,7,3,.1);box(0xbfd0ec,3,0,4,-8,8,3,.1);box(0x3a1c10,1,0,-8,0,14,.1,14)
let p=new T.PMREMGenerator(R),x=p.fromScene(s,.03).texture;p.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return x}
let forgeEnv=null
// T0 ve T1: parlamayan, sade metal. data.g pürüz, data.b metal (lacivert kumaş metal gibi parlamaz)
function steelMat(col,data,normal,shine){let tex=skinTex(col),dat=skinTex(data),bump=skinTex(normal);dat.colorSpace=bump.colorSpace=T.NoColorSpace
let m=new T.MeshStandardMaterial({map:tex,roughnessMap:dat,metalnessMap:dat,normalMap:bump,metalness:.5,roughness:1,envMap:forgeEnv??=forgeSky(),envMapIntensity:shine,side:T.DoubleSide});m.normalScale.set(1,-1);return m}
function emberMat(col,ash,normal,heat,ink='vec3(1.5,.16,.02),vec3(3.6,1.05,.12)'){let tex=skinTex(col),kor=skinTex(ash),bump=skinTex(normal);kor.colorSpace=bump.colorSpace=T.NoColorSpace
let m=new T.MeshStandardMaterial({map:tex,roughnessMap:kor,normalMap:bump,metalness:.72,roughness:.82,envMap:forgeEnv??=forgeSky(),envMapIntensity:.9,side:T.DoubleSide});m.normalScale.set(1,-1)
// kor.r parlama maskesi: 0,5 üstü lav çatlağı, altı kızgın kenar
m.onBeforeCompile=s=>{s.uniforms.emberTime=emberTime;s.uniforms.emberHeat={value:heat};s.fragmentShader='uniform float emberTime,emberHeat;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float kor=texture2D(roughnessMap,vRoughnessMapUv).r,vurgu=pow(.5+.5*sin(emberTime*2.8+vRoughnessMapUv.x*2.2+vRoughnessMapUv.y*1.6),1.6),nabiz=.08+2.*vurgu;diffuseColor.rgb*=mix(1.,.16+.84*vurgu,smoothstep(.06,.35,kor));totalEmissiveRadiance+=(mix('+ink+',smoothstep(.35,.8,kor))*kor)*nabiz*emberHeat;')}
m.customProgramCacheKey=()=>ink
return m}
// T1: altın kenarlarda yukarıdan aşağı gezen ince ışıltı (3,6 sn'de bir) ve pati armasında yavaş nabız. Altın, dokunun renginden bulunur; ek resim gerekmez
// from, to: ışıltının modeldeki yolu, mark: armanın yeri (x, y, yarıçap), skin: kaskın içindeki yüz (y alt, y üst) ışıldamaz
function gildMat(m,{from,to,wide,mark,skin=[9,9]}){let f=x=>x.toFixed(3)
m.onBeforeCompile=s=>{s.uniforms.emberTime=emberTime;s.vertexShader='varying vec3 vRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;')
s.fragmentShader='uniform float emberTime;varying vec3 vRest;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`vec3 ton=sqrt(diffuseColor.rgb);float altin=smoothstep(.2,.36,(ton.r-ton.b)/max(ton.r,.05))*smoothstep(.3,.5,ton.r);
if(abs(vRest.x)<.05&&vRest.y>${f(skin[0])}&&vRest.y<${f(skin[1])})altin=0.;
float yol=mix(${f(from)},${f(to)},fract(emberTime/3.6)/.4),uzak=(vRest.y+vRest.x*.3-yol)/${f(wide)},isilti=exp(-uzak*uzak),arma=smoothstep(${f(mark[2])},${f(mark[2]*.85)},distance(vRest.xy,vec2(${f(mark[0])},${f(mark[1])})))*step(0.,vRest.z);
totalEmissiveRadiance+=vec3(1.9,1.3,.5)*isilti*(altin+.05)+vec3(1.25,.72,.16)*altin*arma*pow(.5+.5*sin(emberTime*1.75),1.5);`)}
m.customProgramCacheKey=()=>'altin'+[from,to,wide,...mark,...skin];return m}
const PLATES={T0:{file:'zirh0.bin',mat:k=>steelMat('zirh0-renk'+k,'zirh0-metal','zirh0-normal',1.1)},
T1:{file:'zirh1.bin',mat:k=>gildMat(steelMat('zirh1-renk'+k,'zirh1-metal'+k,'zirh1-normal',.8),{from:2,to:-.2,wide:.075,mark:[0,1.385,.045],skin:[1.53,1.66]})},
T2:{file:'zirh.bin',mat:k=>emberMat('zirh-renk'+k,'zirh-kor'+k,'zirh-normal',1)}}
// geç inen parça takılınca: ışık, gölge ve çanta resmi yenilenir
function gearIn(){wearHero();if(mood)shade();if($('look')&&!panel.hidden)gearPicture()}
async function loadPlate(s){s.asked=true;let p=await loadPack(s.file),g=p.geo(p.info.meta[0]),mat=s.mat(LITE?'-k':'');await texReady()
s.all=g.index.array;s.parts=p.info.parts;s.on='';s.o=rig.skin(g,mat);s.o.visible=false;gearIn()}
function wearSet(set,s){let on=PLATE.filter(([i])=>D.gear[i]?.v&&D.gear[i].set==set).map(x=>x[1])
if(on.length&&!s.asked)loadPlate(s).catch(e=>{s.asked=false;console.warn(set+' zırhı yüklenemedi',e)})
if(!s.o)return[]
s.o.visible=on.length>0;let key=on.join();if(key&&key!=s.on){s.on=key;let l=on.map(n=>s.all.subarray(s.parts[n][0],s.parts[n][0]+s.parts[n][1])),a=new Uint16Array(l.reduce((n,x)=>n+x.length,0)),k=0;for(let x of l){a.set(x,k);k+=x.length}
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
poseHero=m=>{emberTime.value=t;pose0(m)}}
