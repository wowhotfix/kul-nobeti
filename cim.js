// Düzgün çim: yürünen yeşil yerleri kısa, eşit boylu çimle kaplar (dunya.js kurar). Zemin dokusu: dunya/cim.py.
// Her zemin karesi bir çim yaması taşır; dört köşesinin yüksekliği kopyaya yazılır, yama zemine tam oturur. Yol, kamp, su ve kar sınırı zemin boyasından okunur.
// Yakındaki yama sık ve kıvrık, uzaktaki seyrek ve tek üçgenlidir; kenarda boyu sıfıra iner, orada aynı renkteki zemin dokusu devralır.
const LAWN={tall:.17,near:11,far:LITE?15:27,blades:LITE?[150,90]:[120,46]} // metre, metre, metre, yama başına yaprak (telefonda yama 2 metre)
const makeLawn=(U,wind,field)=>{
let at={value:P},sets=null,side=LITE?2:1
// bir yama: birim karede yapraklar. way: yaprağın yönü, hi: boydaki yeri, r: rastgele
function patch(n,bent,wide){let g=new T.InstancedBufferGeometry,p=[],q=[],ix=[],s=n*31+7,r=()=>(s=s*16807%2147483647)/2147483647,k=Math.ceil(Math.sqrt(n))
for(let i=0;i<n;i++){let x=(i%k+.1+r()*.8)/k,z=Math.min(.999,(Math.floor(i/k)+.1+r()*.8)/Math.ceil(n/k)),a=r()*6.283,w=wide*(.75+r()*.5),f=r(),b=p.length/3
for(let [e,h] of bent?[[-1,0],[1,0],[-.72,.55],[.72,.55],[0,1]]:[[-1,0],[1,0],[0,1]]){p.push(x,h,z);q.push(a,e*w,f)}
bent?ix.push(b,b+1,b+2,b+2,b+1,b+3,b+2,b+3,b+4):ix.push(b,b+1,b+2)}
g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('leaf',new T.Float32BufferAttribute(q,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3==1?1:0),3));g.setIndex(ix)
return g}
const mat=new T.MeshLambertMaterial({side:T.DoubleSide});mat.onBeforeCompile=s=>{Object.assign(s.uniforms,{tMix:U.tMix,tInk:U.tInk,tC:U.tC,off:U.off,span:U.span,wind,at},HOLES)
s.vertexShader='attribute vec3 leaf;attribute vec4 high,spot;uniform sampler2D tMix,tInk;uniform vec2 off;uniform float span,wind;uniform vec3 at;varying vec3 vInk;varying float vUp;varying vec2 vAt;\n'+s.vertexShader.replace('#include <begin_vertex>',`
// aynı yama yan yana gelince belli olmasın: köşe numarasına göre aynalanır ve döner
vec2 q=position.xz;if(mod(spot.w,2.)>.5)q.x=1.-q.x;if(mod(spot.w,4.)>1.5)q.y=1.-q.y;if(spot.w>3.5)q=q.yx;
vec2 w=spot.xy+q*${side.toFixed(1)},lq=(w+off)/span+.5;vec4 lk=texture2D(tMix,lq);vec3 ink=texture2D(tInk,lq).rgb*2.;
float gold=step(ink.g*1.25,ink.r),k=1.-smoothstep(.4,.58,max(lk.r,max(lk.g,lk.b))+(leaf.z-.5)*.22);k*=1.-smoothstep(${(LAWN.far*.62).toFixed(1)},${LAWN.far.toFixed(1)},distance(w,at.xz)+leaf.z*3.);k*=mix(1.,step(leaf.z,.4)*.85,gold);
float r2=fract(leaf.z*17.3+spot.w*.37),tall=${LAWN.tall}*(.72+.5*r2)*(.9+.14*sin(w.x*.5+sin(w.y*.37)*2.))*k*spot.z;
float y=mix(mix(high.x,high.y,q.x),mix(high.z,high.w,q.x),q.y),a=leaf.x+spot.w;vec2 way=vec2(cos(a),sin(a)),bend=vec2(-way.y,way.x)*(.25+.5*r2)*tall*position.y*position.y;
bend+=vec2(sin(wind*1.6+w.x*.8+w.y*.5),cos(wind*1.3+w.y*.9))*.16*tall*position.y*position.y;
vec3 transformed=vec3(w.x,y-.012,w.y);transformed.xz+=way*leaf.y*step(.01,k)+bend;transformed.y+=tall*position.y;
vInk=ink*(.9+.24*r2)*mix(vec3(1.),vec3(1.16,1.05,.8),step(.93,fract(leaf.z*71.)));vUp=position.y;vAt=w;`)
s.fragmentShader='uniform vec4 hA[2],hB[2];uniform sampler2D tC;varying vec3 vInk;varying float vUp;varying vec2 vAt;\n'+s.fragmentShader.replace('normal *= faceDirection;','').replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
.replace('#include <map_fragment>','for(int i=0;i<2;i++){if(hB[i].z<.5)continue;vec2 v=vAt-hA[i].xy,c=abs(vec2(v.x*hA[i].w-v.y*hA[i].z,v.x*hA[i].z+v.y*hA[i].w))/max(hB[i].xy*1.06,vec2(.001));if((hB[i].z<1.5?length(c):max(c.x,c.y))<1.)discard;}diffuseColor.rgb=vec3(.122,.183,.046)*vInk*1.45*(.42+.95*vUp)*(.84+.7*texture2D(tC,vAt/61.).g);')}
mat.customProgramCacheKey=()=>'cim'
function make(){let set=(n,bent,wide,cap)=>{let g=patch(n,bent,wide),buf=k=>{let a=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a},high=buf('high'),spot=buf('spot'),o=new T.Mesh(g,mat);o.frustumCulled=false;o.receiveShadow=true;o.userData.noCast=o.userData.lawn=true;field.add(o);return{o,g,high,spot,cap,n:0}}
sets=LITE?[set(LAWN.blades[0],false,.022,90),set(LAWN.blades[1],false,.034,160)]:[set(LAWN.blades[0],true,.0115,520),set(LAWN.blades[1],false,.022,1700)]}
return{
// bir zemin parçasının yamaları: [x,z,boy,tür, dört köşe yüksekliği]
sow(mesh,cell,green,low){let p=mesh.geometry.attributes.position,n=Math.round(Math.sqrt(p.count))-1,out=[],f=cell/n
if(Math.abs(f-side)>.01)return out
for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,x=p.getX(a),z=p.getZ(a);if(!green(x+f/2,z+f/2))continue
out.push([x,z,low(x+f/2,z+f/2,f*.5),(i*7+j*13+(i*j)%5)%8,p.getY(a),p.getY(a+1),p.getY(a+n+1),p.getY(a+n+2)])}
return out},
begin(){if(!sets)make();for(let s of sets)s.n=0},
add(list,seen){let h=side/2;for(let a of list){let d=Math.hypot(a[0]+h-P.x,a[1]+h-P.z);if(d>LAWN.far+2||!seen(a[0]+h,a[1]+h,2))continue
let s=sets[d<LAWN.near&&!hqTired?0:1];if(s.n>=s.cap)continue;let i=s.n++;s.spot.setXYZW(i,a[0],a[1],a[2],a[3]);s.high.setXYZW(i,a[4],a[5],a[6],a[7])}},
end(on){if(sets)for(let s of sets){s.o.visible=on&&s.n>0;s.g.instanceCount=s.n;s.high.needsUpdate=s.spot.needsUpdate=true}},
count:()=>sets?.map(s=>s.n)}}
