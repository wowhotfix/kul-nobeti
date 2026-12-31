// Harita süsleri: ağaç, taş, bitki ve kamp eşyaları (Quaternius). Engeller, yol ve kapılar aynı yerde; paket yüklenemezse eski şekiller kalır.
let worldKit=null
const SHEET={Leaves_NormalTree:1,Leaves_Pine:1,Leaves_TwistedTree:1,Leaves:1,Flowers:1,Banner:'Trim_Cloth'},worldMats={}
function worldMat(k){return worldMats[k]??=(()=>{let leaf=SHEET[k]===1,f=typeof SHEET[k]=='string'?SHEET[k]:k.replace('_Vertex','')
let m=new T.MeshLambertMaterial({map:skinTex(f),vertexColors:/_Vertex/.test(k),side:leaf||k=='Grass'||k=='Banner'?T.DoubleSide:T.FrontSide,alphaTest:leaf?.4:0});return k=='Grass'?m:veilPatch(m)})()}
async function loadWorld(){let p=await loadPack('world.bin'),kit={};for(let k in p.info.models)kit[k]=p.info.models[k].map(m=>(worldMat(m.name),{key:m.name,geo:p.geo(m)}));await texReady();return kit}
// tek parça: haritadaki az sayıdaki eşya için
function prop(name,parent,x,y,z,s=1,turn=0){let o=group(parent,x,y,z);o.scale.setScalar(s);o.rotation.y=turn;for(let m of worldKit[name])o.add(new T.Mesh(m.geo,worldMat(m.key)));return o}
// Bölge paleti: ağaçlar, çalılar, yaprak / ot / taş rengi
const LAND=[
{tree:['Pine_5','CommonTree_5','Pine_4','CommonTree_3'],low:['Bush_Common','Fern_1','Flower_3_Group','Mushroom_Common'],leaf:0x5f9440,bush:0x4f8a3c,grass:0x6f9a3e,stone:0xa3aba2,bark:0xffffff},
{tree:['CommonTree_5','DeadTree_1','CommonTree_3'],low:['Bush_Common','Flower_3_Group','Plant_1_Big'],leaf:0xd9842a,bush:0xc06a2a,grass:0xc09a45,stone:0xb8977a,bark:0xffe2c4},
{tree:['DeadTree_1','DeadTree_3','TwistedTree_5'],low:['Bush_Common','Fern_1'],leaf:0xb8321f,bush:0x8a3426,grass:0x7d5340,stone:0x77646a,bark:0x8a7272},
{tree:['Pine_5','Pine_4','DeadTree_1'],low:['Bush_Common','Fern_1'],leaf:0xc8dfe8,bush:0xb4d0de,grass:0xa9c6d2,stone:0xb9cbdc,bark:0xd6dce6},
{tree:['DeadTree_3','TwistedTree_5','DeadTree_1'],low:['Bush_Common','Mushroom_Common','Fern_1'],leaf:0x8a4fd0,bush:0x6b43a8,grass:0x6c5490,stone:0x7d7098,bark:0x8d7f9c},
{tree:['CommonTree_5','TwistedTree_5','CommonTree_3'],low:['Plant_1_Big','Fern_1','Bush_Common','Flower_3_Group'],leaf:0x35b8a4,bush:0xe8705c,grass:0x3fa895,stone:0x86b0b0,bark:0xb9d6d2}]
const TALL={Pine_5:5.2,Pine_4:6.2,CommonTree_5:4.8,CommonTree_3:5.6,DeadTree_1:4.6,DeadTree_3:5.6,TwistedTree_5:5.6},STONES=['Rock_Medium_1','Rock_Medium_2','Rock_Medium_3']
// zindan odaları (6 ve üstü) kendi rengine en yakın bölgenin bitkilerini alır
const palette=()=>LAND[lookZ()<6?lookZ():[5,0,2,3,4][(lookZ()-5)%5]]
function tintLand(){let p=palette();for(let k of ['Leaves_NormalTree','Leaves_Pine'])worldMat(k).color.set(p.leaf).multiplyScalar(1.25);worldMat('Leaves_TwistedTree').color.set(p.tree.includes('TwistedTree_5')?p.leaf:p.bush).multiplyScalar(1.25);worldMat('Leaves').color.set(p.grass).multiplyScalar(1.3);worldMat('Grass').color.set(p.grass).multiplyScalar(1.7);worldMat('Rocks').color.set(p.stone)
worldMat('Banner').color.set(0xc8452f);for(let k of ['Bark_NormalTree','Bark_DeadTree','Bark_TwistedTree'])worldMat(k).color.set(p.bark)}
let blotTex=null
function blotMat(){blotTex??=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),f=g.createRadialGradient(32,32,2,32,32,32);f.addColorStop(0,'#000c');f.addColorStop(1,'#0000');g.fillStyle=f;g.fillRect(0,0,64,64);return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,color:0x03080c,opacity:.62})})();return blotTex}
const modelHigh=n=>worldKit[n].high??=Math.max(...worldKit[n].map(m=>(m.geo.computeBoundingBox(),m.geo.boundingBox.max.y)))
const modelWide=n=>worldKit[n].wide??=Math.max(...worldKit[n].map(m=>{m.geo.computeBoundingBox();let b=m.geo.boundingBox;return Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z)}))
// Aynı modeller 16 birimlik karelere ayrılır: ekran dışındaki kare çizilmez
function scatter(list){let sets={},out=[],masks=[],m=new T.Matrix4,q=new T.Quaternion,up=new V(0,1,0)
for(let a of list)(sets[a.n+'|'+Math.floor(a.x/16)+'|'+Math.floor(a.z/16)]??=[]).push(a)
for(let set of Object.values(sets))for(let part3 of worldKit[set[0].n]){let o=new T.InstancedMesh(part3.geo,worldMat(part3.key),set.length)
let tall=set.map((a,i)=>{m.compose(new V(a.x,a.y||0,a.z),q.setFromAxisAngle(up,a.r),new V(a.s,a.s*(a.h||1),a.s));o.setMatrixAt(i,m);let h=modelHigh(a.n)*a.s;return[i,{position:{x:a.x,y:h*.5,z:a.z},scale:{y:h},wide:modelWide(a.n)*a.s*.8+.3,matrix:m.clone()},h]}).filter(x=>x[2]>1.3)
o.computeBoundingSphere();S.add(o);out.push(o);if(tall.length)masks.push({mesh:o,list:tall})}
let trunks=list.filter(a=>TALL[a.n]||/Rock/.test(a.n)&&a.s>.6);if(trunks.length){let o=new T.InstancedMesh(new T.PlaneGeometry(1,1),blotMat(),trunks.length);trunks.forEach((a,i)=>{let w=TALL[a.n]?3.6:a.s*3.4;m.makeRotationX(-pi/2).scale(new V(w,w,1)).setPosition(a.x,.025,a.z);o.setMatrixAt(i,m)});S.add(o);out.push(o)}
return{list:out,masks}}
const pickOf=l=>l[Math.floor(rand()*l.length)]
function thing(n,x,z,s){return{n,x,z,s,r:rand()*pi*2}}
function treeAt(n,x,z,k=1){return thing(n,x,z,TALL[n]*k*(.8+rand()*.45)/modelHigh(n))}
// telefonda ağaç ve ot sayısı azalır
function lushWild(){if(wildKey==='yeni'+lookZ())return;wildKey='yeni'+lookZ();for(let o of wild?.list||[]){S.remove(o);o.dispose()}
let p=palette(),end=trail.at(-1),small=Math.min(innerWidth,innerHeight)<600,list=[],tall=[],spot=roadside
for(let i=0;i<4000&&tall.length<(small?165:270);i++){let {x,z}=spot(),r=project({x,z}).d;if(r<9.6||r>19||tall.some(a=>Math.hypot(a.x-x,a.z-z)<(r<12?2.5:3.2)))continue;tall.push(treeAt(p.tree[tall.length%p.tree.length],x,z,r>13?1.2:1))}
for(let i=0,n=0;i<2400&&n<190;i++){let {x,z}=spot(),r=project({x,z}).d;if(r<3||r>14)continue;n++;let k=pickOf(p.low);list.push(thing(k,x,z,({Bush_Common:.62,Fern_1:.55,Flower_3_Group:.55,Mushroom_Common:1.5,Plant_1_Big:.42}[k])*(.7+rand()*.6)))}
for(let i=0,n=0;i<2400&&n<112;i++){let {x,z}=spot(),r=project({x,z}).d;if(r<8.3||r>15)continue;n++;list.push(thing(pickOf(STONES),x,z,.3+rand()*.7))}
for(let i=0,n=0;i<8000&&n<(small?370:980);i++){let {x,z}=spot(),r=project({x,z}).d;if(r<2.3||r>13)continue;n++;list.push(thing(n%3?'Grass_Common_Short':'Grass_Wispy_Short',x,z,.4+rand()*.45))}
// boss alanını sancaklar ve taşlar çevreler, başlangıçta üç sancak durur
for(let j=0;j<12;j++){let boss=j<7,a=boss?(j-3)*.52:pi+(j-9)*.6,x=(boss?end.x:0)+sin(a)*9.2,z=(boss?end.z:0)-cos(a)*9.2;list.push(j%2?{n:'Banner_1',x,z,s:1.15,r:-a}:{...thing(STONES[j%3],x,z,.95),h:1.5})}
wild=scatter(tall.concat(list))}
let hall=null,hallKey=''
function lushArena(){let key=lookZ()+'|'+(dg?.kind||'');if(hallKey===key)return;hallKey=key;for(let o of hall?.list||[]){S.remove(o);o.dispose()}
let p=palette(),list=[]
for(let i=0;i<34;i++){let a=i*pi/17+rand()*.1,r=18.5+rand()*4.5;list.push(treeAt(p.tree[i%p.tree.length],sin(a)*r,cos(a)*r))}
for(let j=0;j<12;j++){let a=j*pi/6,x=sin(a)*16,z=cos(a)*16;list.push({...thing(STONES[j%3],x,z,1.15),h:1.35});if(j%2)list.push({n:'Banner_1',x:x*1.03,z:z*1.03,s:1.2,r:a+pi})}
for(let i=0;i<150;i++){let a=rand()*pi*2,r=5+rand()*11;list.push(thing(i%3?'Grass_Common_Short':'Grass_Wispy_Short',sin(a)*r,cos(a)*r,.35+rand()*.35))}
for(let i=0;i<22;i++){let a=rand()*pi*2,r=9+rand()*7;list.push(thing(i%3?pickOf(STONES):'Bush_Common',sin(a)*r,cos(a)*r,.22+rand()*.25))}
for(let [n,a,s] of [['Barrel',.35,1],['Crate_Wooden',.42,.8],['WeaponStand',2.6,1.1],['Barrel',3.7,1],['Vase_4',3.8,1.2],['Cauldron',5.2,.8],['Crate_Wooden',5.3,.8]])list.push({n,x:sin(a)*16.7,z:cos(a)*16.7,s,r:a+pi})
hall=scatter(list)}
// engel taşları: yarıçap aynı, yalnız görünüş değişir
function lushStones(){for(let o of obstacles){if(o.id===1||o.id===4)continue
let box=land.children.find(a=>a.position.x===o.x&&a.position.z===o.z);if(!box)continue
for(let c of box.children.slice())remove(c)
for(let k=0;k<3;k++){let n=STONES[(o.id+k)%3],b=worldKit[n][0].geo.boundingSphere.radius;prop(n,box,k?sin(k*2.6+o.id)*o.r*.62:0,-.12,k?cos(k*2.6+o.id)*o.r*.62:0,o.r*(k?.6:.98)/b,o.id*2+k).scale.y*=.68}
if(o.id!=2){let n=palette().tree[o.id%palette().tree.length];prop(n,box,0,.2,-.1,3.9/modelHigh(n),o.id)}
for(let k=0;k<4;k++)prop('Grass_Common_Short',box,sin(k*1.7)*o.r*1.02,0,cos(k*1.7)*o.r*1.02,.5,k)}}
function lushCamps(){for(let i=1;i<=CAMPS;i++){let o=campSpot(i,4.1,.7),k=o.side
prop(i%2?'Barrel':'Crate_Wooden',o,0,0,0,.8,i);prop('Crate_Wooden',o,k*.85,0,.45,.62,i*2);prop(['Vase_4','Bag'][i%2],o,-k*.05,0,.95,.9,i)
let w=campSpot(i,2.7,-3.4);prop(i%2?'WeaponStand':'Anvil_Log',w,0,0,0,i%2?1:.85,k*-.5)
prop('Banner_1',campSpot(i,6.2,-1.2),0,0,0,1.15,-k*.5)}}
{let woodland0=woodland,dressLand0=dressLand,growWild0=growWild
growWild=()=>worldKit?lushWild():growWild0()
woodland=theme=>{woodland0(theme);if(worldKit){tintLand();lushDecor();lushStones()}}
dressLand=theme=>{dressLand0(theme);if(!worldKit)return
if(dg){lushArena();screens=hall.masks}else lushCamps()
arena.list.forEach(o=>o.visible=false);hall?.list.forEach(o=>o.visible=!!dg)}}
// Kristalli kalıntılar: Kül Kalesi'nde yıkık taş sütun, Köz Madeni'nde kor damarı, Ayaz Sırtı'nda buz. Hepsi iki çizim çağrısı.
const SHARDS={2:[[.5,.05,.01],[1.9,.5,.06]],3:[[.1,.32,.6],[.7,1.3,1.7]],4:[[.2,.06,.5],[1.15,.5,2]]},shardGeo={}
let crystalMat=null
// parçaları tek geometride toplar; köşeler keskin kalsın diye üçgenler ayrıdır
function joined(list,ink){let pos=[],uv=[],col=[],nor=[],a=new V,b=new V,c=new V,n=new V,sun3=new V(-.4,.7,.6).normalize()
for(let g0 of list){let g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position;for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);n.copy(c).sub(b).cross(va.copy(a).sub(b)).normalize()
for(let q of [a,b,c]){pos.push(q.x,q.y,q.z);nor.push(n.x,n.y,n.z);uv.push((Math.abs(n.y)>.7?q.x:q.x*Math.abs(n.z)+q.z*Math.abs(n.x))*.55,(Math.abs(n.y)>.7?q.z:q.y)*.55)
if(ink){let k=Math.min(1,Math.max(0,(q.y-g0.low)/g0.tall)),l=.45+.75*Math.max(0,n.dot(sun3));k=.12+.88*k*k;for(let j=0;j<3;j++)col.push((ink[0][j]+(ink[1][j]-ink[0][j])*k)*l)}}}}
let o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setAttribute('normal',new T.Float32BufferAttribute(nor,3));o.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(ink)o.setAttribute('color',new T.Float32BufferAttribute(col,3));o.computeBoundingSphere();return o}
function shard(x,y,z,r,h,tilt,turn){let g=new T.CylinderGeometry(r*.82,r*.6,h*.68,6,1).translate(0,h*.34,0),tip=new T.ConeGeometry(r*.82,h*.32,6,1,true).translate(0,h*.84,0)
return[g,tip].map(q=>{q.rotateZ(tilt).rotateY(turn).translate(x,y,z);q.low=y;q.tall=h;return q})}
// taşı yontulmuş ve aşınmış gösterir: aynı yerdeki köşeler aynı yöne kayar
function chipped(g,k){let p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=s=>(Math.abs(sin(Math.round(x*50)*12.9+Math.round(y*50)*78.2+Math.round(z*50)*37.7+s)*43758.5)%1-.5)*k;p.setXYZ(i,x+f(1),y+f(2),z+f(3))}return g}
function shardRock(z){return shardGeo[z]??=(()=>{let stone=[],gems=[],drum=(r,h,y,x=0,q=0,turn=0)=>stone.push(chipped(new T.CylinderGeometry(r*.96,r,h,9,2),.07).rotateY(turn).translate(x,y+h/2,q))
if(z==4){stone.push(chipped(new T.BoxGeometry(1.15,.24,1.15,3,1,3),.08).translate(0,.12,0));drum(.5,.14,.24);drum(.4,.62,.37,0,0,.2);drum(.385,.56,.98,.03,-.02,.9)
let top=chipped(new T.CylinderGeometry(.36,.38,.62,9,3),.07),p=top.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>.05)p.setY(i,p.getY(i)-.3*(p.getX(i)+.36)*(p.getY(i)>.2?1.3:.5));stone.push(top.translate(0,1.84,.02))
stone.push(chipped(new T.CylinderGeometry(.33,.35,.5,9,2),.08).rotateZ(1.5).rotateY(.7).translate(.82,.3,.42));for(let [x,q,r] of [[-.7,.45,.2],[.55,-.7,.16],[-.45,-.68,.13]])stone.push(chipped(new T.IcosahedronGeometry(r,1),.05).translate(x,r*.5,q))
gems.push(...shard(-.08,1.78,.02,.15,.95,.1,0),...shard(.12,1.72,.1,.1,.66,-.42,.5),...shard(-.17,1.82,-.1,.09,.6,.5,.7),...shard(.36,.25,.4,.09,.5,-.45,-.6),...shard(-.42,.22,.36,.08,.42,.5,-.5),...shard(.3,.98,.24,.06,.3,-1,-.7))}
else{for(let [x,y,q,r] of [[0,.12,0,.72],[.62,.06,.25,.44],[-.6,.05,.2,.46],[.1,.05,.6,.4],[-.2,.04,-.6,.42]])stone.push(chipped(new T.IcosahedronGeometry(r,1),r*.24).scale(1,.72,1).translate(x,y,q))
gems.push(...shard(0,.25,0,.24,2.1,.08,0),...shard(.24,.2,.12,.18,1.45,-.4,.2),...shard(-.26,.2,.05,.19,1.6,.38,-.2),...shard(.05,.2,.32,.13,.95,.45,-1.6),...shard(-.1,.2,-.3,.14,1.05,.4,1.5),...shard(.6,.12,.3,.09,.6,-.5,-.4),...shard(-.6,.12,.3,.08,.52,.55,.4))}
return[joined(stone),joined(gems,SHARDS[z])]})()}
function ruinShards(){let z=SHARDS[lookZ()]?lookZ():4,old=land.children.filter(o=>/^(221c34|322b34|c9e7ff)$/.test(o.children[0]?.material?.color?.getHexString()));if(!old.length||dg)return
crystalMat??=new T.MeshBasicMaterial({vertexColors:true});let set=shardRock(z).map((g,i)=>new T.InstancedMesh(g,i?crystalMat:worldMat('Rocks'),old.length)),m=new T.Matrix4,q=new T.Quaternion,up=new V(0,1,0)
old.forEach((o,i)=>{let s=(z==4?1.05:.8)*(.85+.3*((i*7)%5)/4);m.compose(o.position,q.setFromAxisAngle(up,i*2.4),va.set(s,s*(i%3==1?.8:1),s));for(let a of set)a.setMatrixAt(i,m);remove(o)})
for(let o of set){o.computeBoundingSphere();land.add(o)}}
// yol kenarındaki eski mantar ve tabela şekilleri
function lushDecor(){if(lookZ()>1)return ruinShards();land.children.slice().forEach((o,i)=>{let old=o.children[0]?.material?.color?.getHex();if(old!==0xe8d29d&&old!==0x512f24)return
for(let c of o.children.slice())remove(c);o.scale.setScalar(1)
if(lookZ()==0){prop('Mushroom_Common',o,0,0,0,2.1,i);prop('Mushroom_Common',o,.5,0,.3,1.4,i*2);prop('Fern_1',o,-.4,0,-.3,.5,i)}
else{prop(i%2?'Banner_1':'WeaponStand',o,0,0,0,1.15,i%2?0:.4);prop('Barrel',o,.95,0,.2,.75,i)}})}
// sisin arkasında kalan dilimler çizilmez
{let pose0=cameraPose;cameraPose=()=>{pose0();if(worldKit&&!dg)for(let o of wild?.list||[])if(o.boundingSphere)o.visible=o.boundingSphere.center.distanceTo(C.position)-o.boundingSphere.radius<S.fog.far
if(!dg)for(let o of land.children)if(o.visible&&!o.isInstancedMesh&&o.position.distanceTo(C.position)>S.fog.far+4)o.visible=false}}
if(R.isWebGLRenderer)loadWorld().then(k=>{worldKit=k;scenery();armPack();dressNpc()}).catch(e=>console.warn('Harita parçaları yüklenemedi',e))
