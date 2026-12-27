// T2 şövalye zırhı. zirh.bin tek ağdır; takılı T2 parçalarının üçgenleri yan yana dizilir, hepsi tek çizimle gelir.
// Model ve dokular ancak üstünde T2 kıyafet varken indirilir, gelene kadar eski T2 görünümü kalır.
const PLATE=[[HELM,'helm'],[VEST,'chest'],[PANTS,'pants'],[GLOVES,'gloves'],[BOOTS,'boots']]
let plate=null,plateAsked=false
const emberTime={value:0}
// metalin yansıtacağı küçük gökyüzü: üstte soğuk ışık, ufukta kor, altta karanlık. Bir kez hesaplanır
function forgeSky(){let s=new T.Scene,box=(c,k,x,y,z,a,b,d)=>{let o=new T.Mesh(new T.BoxGeometry(a,b,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);s.add(o)}
box(0x1c2028,1,0,0,0,20,20,20);box(0xc8d8f0,7,0,8,0,9,.1,9);box(0xffb070,5,8,2,2,.1,5,7);box(0x9fb8e0,4,-8,3,-2,.1,6,6);box(0xffd8b0,3,0,3,8,7,3,.1);box(0xbfd0ec,3,0,4,-8,8,3,.1);box(0x3a1c10,1,0,-8,0,14,.1,14)
let p=new T.PMREMGenerator(R),x=p.fromScene(s,.03).texture;p.dispose();s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return x}
let forgeEnv=null
function emberMat(col,ash,normal,heat){let tex=skinTex(col),kor=skinTex(ash),bump=skinTex(normal);kor.colorSpace=bump.colorSpace=T.NoColorSpace
let m=new T.MeshStandardMaterial({map:tex,roughnessMap:kor,normalMap:bump,metalness:.72,roughness:.82,envMap:forgeEnv??=forgeSky(),envMapIntensity:.9,side:T.DoubleSide});m.normalScale.set(1,-1)
// kor.r parlama maskesi: 0,5 üstü lav çatlağı, altı kızgın kenar
m.onBeforeCompile=s=>{s.uniforms.emberTime=emberTime;s.uniforms.emberHeat={value:heat};s.fragmentShader='uniform float emberTime,emberHeat;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float kor=texture2D(roughnessMap,vRoughnessMapUv).r,nabiz=.82+.18*sin(emberTime*2.2+vRoughnessMapUv.x*23.+vRoughnessMapUv.y*17.);totalEmissiveRadiance+=(mix(vec3(1.5,.16,.02),vec3(3.6,1.05,.12),smoothstep(.35,.8,kor))*kor)*nabiz*emberHeat;')}
return m}
async function loadPlate(){plateAsked=true;let p=await loadPack('zirh.bin'),g=p.geo(p.info.meta[0]),k=LITE?'-k':'',mat=emberMat('zirh-renk'+k,'zirh-kor'+k,'zirh-normal',1);await texReady()
let all=g.index.array,o=rig.skin(g,mat);o.visible=false;plate={o,all,parts:p.info.parts,on:''};wearHero();if(mood)shade();if($('look')&&!panel.hidden)gearPicture()}
function wearPlate(){if(!rig||D.role)return
let on=PLATE.filter(([i])=>D.gear[i]?.v&&D.gear[i].set=='T2'),is=n=>on.some(x=>x[1]==n)
if(on.length&&!plateAsked)loadPlate().catch(e=>{plateAsked=false;console.warn('T2 zırhı yüklenemedi',e)})
let home=plate&&is('chest');rig.back.position.set(0,home?.13:.2,home?-.05:0);rig.cloak.scale.x=home?.4:.46;if(home)rig.cloak.material.color.multiplyScalar(.7);if(!plate)return
plate.o.visible=on.length>0;let key=on.map(x=>x[1]).join();if(!key)return
if(key!=plate.on){plate.on=key;let l=on.map(([,n])=>plate.all.subarray(plate.parts[n][0],plate.parts[n][0]+plate.parts[n][1])),a=new Uint16Array(l.reduce((n,x)=>n+x.length,0)),k=0;for(let x of l){a.set(x,k);k+=x.length}
let g=plate.o.geometry;g.index.array.length==a.length?(g.index.array.set(a),g.index.needsUpdate=true):g.setIndex(new T.BufferAttribute(a,1))}
let hide=(...l)=>{for(let k of l)rig.parts[k].visible=false}
if(is('helm'))hide('r_hood','hair_top','hair_beard','hair_brow','eyes');if(is('helm')&&is('chest'))hide('skin_head')
if(is('chest'))hide('p_body','p_arms','r_body','r_pad','r_pad2','r_belt','skin_torso','skin_upperarm')
if(is('pants')&&is('chest'))hide('p_legs','r_legs','skin_thigh')
if(is('gloves')){hide('r_bracer','skin_forearm','skin_hand');if(is('chest'))hide('r_arms')}
if(is('boots')){hide('p_feet','r_feet','r_knee','skin_calf','skin_foot')}}
{let wear0=wearHero,pose0=poseHero;wearHero=()=>{wear0();wearPlate()}
poseHero=m=>{emberTime.value=t;pose0(m)}}
