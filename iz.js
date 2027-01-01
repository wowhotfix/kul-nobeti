// Dünya oyuncuya cevap verir: ayak izi, izlere dolan su, adım halkası, silahın rün ışığı ve Deprem'in rün çemberi.
// Yalnız IZZONES içindeki haritalarda çalışır; yeni harita eklemek için numarasını yazmak yeter. Hasar ve hız değişmez.
// Yüksek grafikte izler oyuncuyu izleyen bir iz haritasına basılır, zemin ve son geçiş (parlak.js, light.js) onu okuyup çöküntüyü, suyu ve yansımayı çizer.
// Telefonda ve yüksek grafik kapalıyken aynı izler yere serilen lekelerdir; güneşe bakan kenarı aydınlık, öbürü koyudur. Harita ve ek geçiş yoktur. İki durumda da bütün izler tek çizimdir.
const IZZONES=[0,4]
if(R.isWebGLRenderer){
const here=()=>!dg&&IZZONES.includes(lookZ())&&!!mood,fine=()=>!LITE&&hqOn()&&!!globalThis.hqReady
// --- iz havuzu. kind: 0 ayak, 1 pati, 2 su halkası (yalnız hafif hal). deep: toprakta 1, taş yolda sığ ve ıslak
const MAX=LITE?160:360,LIFE=LITE?30:48,SPAN=34,MAP=2048
const geo=new T.InstancedBufferGeometry,q0=new T.PlaneGeometry(2,2);geo.index=q0.index;geo.setAttribute('position',q0.attributes.position);geo.instanceCount=MAX
const put=(k,n)=>{let a=new T.InstancedBufferAttribute(new Float32Array(MAX*n).fill(k=='spot'?-99:0),n);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(k,a);return a}
const spot=put('spot',4),form=put('form',4) // spot: x, z, yön, doğuş · form: boy, tür, derinlik, ömür
let at=0,fresh=false,last=-99,t00=t
const now=()=>t-t00
function stamp(x,z,turn,size,kind,deep,life=LIFE){spot.setXYZW(at,x,z,turn,now());form.setXYZW(at,size,kind,deep,life);spot.needsUpdate=form.needsUpdate=true;at=(at+1)%MAX;fresh=true;last=now()+life}
// izin biçimi: derinlik (0-1); taban ve topuk ayrı basar, çevresinde toprak hafif kabarır. y öne bakar
const SHAPE=`float oval(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
float sole(vec2 p,float kind){float d;if(kind<.5){d=min(oval(p,vec2(.04,.3),vec2(.3,.44)),oval(p,vec2(-.02,-.5),vec2(.24,.27)));d=min(d,max(abs(p.x)/.2,abs(p.y+.15)/.4)*1.12);}
else{d=oval(p,vec2(0.,-.22),vec2(.42,.34));for(int i=0;i<4;i++){float x=(float(i)-1.5)*.33;d=min(d,oval(p,vec2(x,.5-abs(x)*.42),vec2(.16,.24)));}}return d;}
float press(vec2 p,float kind){float d=sole(p,kind);return smoothstep(1.12,.72,d)-.3*exp(-pow((d-1.32)*4.2,2.));}\n`
const UNI={now:{value:0},mid:{value:new T.Vector2},half_:{value:SPAN/2},sun_:{value:new T.Vector2(.7,.7)}}
const VARY='varying vec2 u;varying float K,k,dp;varying vec2 way;',HEADV='attribute vec4 spot,form;uniform float now;'+VARY+'\nvoid main(){float a=now-spot.w;k=a/form.w;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}K=form.y;dp=form.z;way=vec2(sin(spot.z),cos(spot.z));float z=form.x;u=position.xy*1.9;'
const PLACE='vec2 p=spot.xy+(vec2(way.y,-way.x)*u.x+way*u.y)*z;'
// --- iz haritası: rg eğim, b derinlik, a çevresinde ezilip çamurlaşan toprak
let map=null
function makeMap(){let to=new T.WebGLRenderTarget(MAP,MAP,{depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),s=new T.Scene
let base=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(128./255.,128./255.,0.,0.);}',depthTest:false,depthWrite:false,blending:T.NoBlending}))
let marks=new T.Mesh(geo,new T.ShaderMaterial({uniforms:UNI,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
vertexShader:'uniform vec2 mid;uniform float half_;'+HEADV+PLACE+'gl_Position=vec4((p-mid)/half_,0.,1.);}',
fragmentShader:VARY+SHAPE+`void main(){if(K>1.5)discard;float e=.05,h=press(u,K),fade=smoothstep(1.,.55,k);vec2 g=vec2(press(u+vec2(e,0.),K)-h,press(u+vec2(0.,e),K)-h)/e*.16;
float m=smoothstep(1.9,1.35,sole(u,K))*smoothstep(1.9,1.6,max(abs(u.x),abs(u.y)));vec2 w=(vec2(way.y,-way.x)*g.x+way*g.y)*smoothstep(.5,.9,dp);gl_FragColor=vec4(clamp(w,-.49,.49)+128./255.,max(h,0.)*dp,m*fade);}`}))
let mud=new T.Mesh(geo,new T.ShaderMaterial({uniforms:UNI,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
vertexShader:'uniform vec2 mid;uniform float half_;'+HEADV+PLACE+'gl_Position=vec4((p-mid)/half_,0.,1.);}',fragmentShader:VARY+'void main(){if(K>1.5)discard;gl_FragColor=vec4(0.,0.,0.,smoothstep(1.85,.5,length(u*vec2(1.25,1.)))*smoothstep(1.,.55,k)*mix(.55,.85,smoothstep(.4,1.,dp)));}'}))
base.frustumCulled=marks.frustumCulled=mud.frustumCulled=false;base.renderOrder=0;mud.renderOrder=1;marks.renderOrder=2;s.add(base,mud,marks);IZU.tI.value=to.texture;return{to,s}}
let drawn=-9
function drawMap(draw){let far=Math.hypot(P.x-UNI.mid.value.x,P.z-UNI.mid.value.y)>3;if(!fresh&&!far&&(now()>last||now()-drawn<.4)&&now()<last+1)return;if(now()>last+1&&!far&&drawn>last)return
map??=makeMap();fresh=false;drawn=now();let px=SPAN/MAP;UNI.mid.value.set(Math.round(P.x/px)*px,Math.round(P.z/px)*px);IZU.izM.value.set(UNI.mid.value.x,UNI.mid.value.y,1/SPAN,1)
let was=R.getRenderTarget();R.setRenderTarget(map.to);draw(map.s,flatCam);R.setRenderTarget(was)}
// --- hafif hal: aynı izler yere serilen lekeler
const leafMat=new T.ShaderMaterial({uniforms:UNI,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
vertexShader:HEADV+'if(K>1.5)z*=.25+1.5*k;'+PLACE+'gl_Position=projectionMatrix*viewMatrix*vec4(p.x,.045,p.y,1.);}',
fragmentShader:'uniform vec2 sun_;'+VARY+SHAPE+'void main(){if(K>1.5){float r=length(u),w=(exp(-pow((r-1.2)*9.,2.))+.5*exp(-pow((r-.75)*10.,2.)))*(1.-k)*(1.-k)*.34;gl_FragColor=vec4(vec3(.62,.78,.86)*w,w*.3);return;}float e=.06,h=press(u,K),f=smoothstep(1.,.6,k);vec2 g=vec2(press(u+vec2(e,0.),K)-h,press(u+vec2(0.,e),K)-h)/e*.16;float lit=dot(vec2(way.y,-way.x)*g.x+way*g.y,sun_),in_=max(h,0.),mud=smoothstep(1.75,1.,sole(u,K))*.35;vec3 c=vec3(.2,.15,.095)*max(lit,0.)*.8+vec3(.03,.02,.012)*in_;float a=clamp(in_*.72+mud+max(-lit,0.)*.7,0.,.9);gl_FragColor=vec4(c+vec3(.045,.031,.019)*mud,a)*f*mix(.75,1.,step(.5,dp));}'})
const leaf=new T.Mesh(geo,leafMat);leaf.frustumCulled=false;leaf.visible=false;leaf.renderOrder=1;S.add(leaf)
// --- su: birikinti hesabının işlemcideki eşi (light.js PUDDLE), adımın suya denk gelip gelmediğini söyler
const nd=noiseTex.image.data,ns1=(x,y)=>{x-=.5;y-=.5;let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,g=(a,b)=>nd[(b&63)*64+(a&63)]/255;return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v}
const inWater=(x,z)=>soak>.12&&ns1(x*.42+7,z*.42+7)*.62+ns1(x*1.35,z*1.35)*.28+ns1(x*3.1,z*3.1)*.1>.83-.22*soak
let waveNo=0
function ripple(x,z,k){IZU.izR.value[waveNo].set(x,z,t,k);waveNo=(waveNo+1)%IZU.izR.value.length}
// bir adım: iz bırakır, suya basıldıysa halka ve damla çıkarır
function step1(x,z,turn,size,kind,own){let road_=!dg&&project({x,z}).d<1.75,k=own?1:.6
if(fine()){if(inWater(x,z)){ripple(x,z,k);if(fxKit)for(let i=0,n=own?7:3;i<n;i++){let a=rand()*6.3,f=.5+rand()*1.3;fxKit.dotFx({x,y:.1,z},[sin(a)*f,1.1+rand()*1.5,cos(a)*f],[.34,.42,.5],{life:.3+rand()*.15,size:.018+rand()*.016,g:11,drag:.6})}if(!road_)return}
else if(soak>.35)ripple(x,z,k*.45)}
else if(rainy>.35)stamp(x,z,0,own?.3:.2,2,1,.8)
stamp(x,z,turn,size,kind,road_?.42:1,road_?LIFE*.5:LIFE)}
// kahramanın ayağı: bilek kalkıp yeniden yere inince basmış sayılır
const soles=['l','r'].map(s=>({s,low:9,up:false,x:0,z:0,at:-9})),ankle=new V,toe=new V
// koşarken bacaklar yerden hızlı gittiği için iz gidilen yola göre sıklaşır; dövüşürken gerçek ayak yeri izlenir
globalThis.hoofPrint=(x,z,a)=>{if(here())step1(x,z,a,.17,0,true)}
function heroFeet(){if(!rig||D.role||spin>.21||dash>0)return
if(globalThis.riding?.()){for(let f of soles)f.up=false;if(hero.soles){hero.soles.x=P.x;hero.soles.z=P.z}return} // atın izini at.js basar
if(gait>.6){beastFeet(hero,P.x,P.z,.37,.92,.15,0,true);for(let f of soles)f.up=false;return}
if(hero.soles){hero.soles.x=P.x;hero.soles.z=P.z}
hero.updateMatrixWorld(true);for(let f of soles){let b=rig.b['foot_'+f.s];b.getWorldPosition(ankle);rig.b['ball_'+f.s].getWorldPosition(toe)
f.low=Math.min(f.low+.0015,ankle.y);let h=ankle.y-f.low;if(h>.17)f.up=true
else if(f.up&&h<.1){f.up=false;let x=ankle.x*.4+toe.x*.6,z=ankle.z*.4+toe.z*.6;if(Math.hypot(x-f.x,z-f.z)<.22&&t-f.at<4)continue;f.x=x;f.z=z;f.at=t;step1(x,z,Math.atan2(toe.x-ankle.x,toe.z-ankle.z),.37,0,true)}}}
// düşman ve yoldaş: gidilen yola göre sağ sol basar
function beastFeet(o,x,z,size,gap,wide,kind,own=false){let f=o.soles??={x,z,n:0},dx=x-f.x,dz=z-f.z,l=Math.hypot(dx,dz);if(l<gap)return;f.x=x;f.z=z;if(l>gap*4)return
let a=Math.atan2(dx,dz),s=f.n++%2?1:-1;step1(x+cos(a)*wide*s,z-sin(a)*wide*s,a,size,kind,own)}
function others(){for(let e of en){if(!e.visible||e.kind=='bat'||e.kind=='slime'||e.dummy||dist(e)>15)continue;let k=e.scale.x,man=e.rig&&e.kind!='dragon',x=e.position.x+(e.foot?.x||0),z=e.position.z+(e.foot?.z||0)
beastFeet(e,x,z,(man?.29:e.rig?.46:.22)*k,(man?.62:e.rig?1:.46)*k,(man?.14:.2)*k,man?0:1)}
for(let o of pets)if(o.visible&&o.position.distanceToSquared(P)<196)beastFeet(o,o.position.x,o.position.z,.16,.46,.1,1)}
// --- rünler: silahın ağzına ve yer çemberine aynı harfler çizilir. Her harf 4x8'lik kutuda çizgilerdir
const GLYPHS=['0,8,0,0;0,1,4,3;0,4,4,6','0,8,0,0,4,4,4,8','0,0,0,8;0,2,3,4,0,6','2,8,2,0;0,2,2,0,4,2','0,8,0,0;4,8,4,0;0,3,4,5','2,0,2,8;0,3,4,6','0,8,0,0,4,2,0,4,4,8','4,0,0,4,4,8','0,8,0,0,2,3,4,0,4,8','2,0,4,2,2,4,0,2,2,0;2,4,0,8;2,4,4,8','2,8,2,0;0,0,2,3,4,0','0,0,4,8;4,0,0,8'].map(g=>g.split(';').map(l=>l.split(',').map(Number)))
function rune(g,n,s){g.beginPath();for(let l of GLYPHS[n%GLYPHS.length])for(let i=0;i<l.length;i+=2)g[i?'lineTo':'moveTo']((l[i]-2)*s,(l[i+1]-4)*s);g.stroke()}
const paint=(w,h,draw)=>{let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w,h);g.lineCap=g.lineJoin='round';draw(g);let x=new T.CanvasTexture(c);x.anisotropy=8;return x}
// önce yumuşak ışıma, sonra keskin çizgi
const twice=(g,wide,f)=>{for(let [b,ink,k] of [[wide*3,'#777',1.6],[0,'#fff',1]]){g.shadowBlur=b;g.shadowColor=ink;g.strokeStyle=ink;f(k)}}
// blade: namludaki yazı ayrı renkse (T0'ın kılıcı yanar). silahın rün rengi: T0 soluk altın, T1 buz mavisi, T2 kor kızılı. light: gerçek ışığın gücü
const RUNES={T0:{ink:[.32,1.05,2.3],blade:[1.5,.8,.16],hex:0xff7a26,light:3,glow:.6},T1:{ink:[2.3,1.02,.1],hex:0xffa63a,light:4.6,glow:.95},T2:{ink:[2.1,.2,.07],hex:0xff3a1c,light:4,glow:1}},PLAIN={ink:[.95,.72,.42],hex:0xffd0a0,light:0,glow:0}
const wield=()=>!D.role&&D.gear[0]?.v&&RUNES[D.gear[0].set]||PLAIN
const bladeRunes=()=>bladeRunes.map??=paint(64,512,g=>twice(g,4,k=>{g.lineWidth=5*k;for(let i=0;i<9;i++){g.save();g.translate(32,30+i*56.5);rune(g,i*5+2,5.2);g.restore()}}))
function engrave(set){let b=BLADES[set]?.o;if(!b||b.userData.runes)return b?.userData.runes;let p=b.geometry.attributes.position,top=0;for(let i=0;i<p.count;i++)top=Math.max(top,p.getY(i));let a=top*.23,z=top*.84,thick=0,wide=9;for(let y=a;y<z;y+=.05){let w=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<.03){thick=Math.max(thick,Math.abs(p.getZ(i)));w=Math.max(w,Math.abs(p.getX(i)))}wide=Math.min(wide,w)}
let m=new T.MeshBasicMaterial({alphaMap:bladeRunes(),transparent:true,depthWrite:false,toneMapped:false}),o=new T.Group;for(let i=0;i<2;i++){let q=new T.Mesh(new T.PlaneGeometry(wide*1.7,z-a).translate(0,(a+z)/2,thick+.002).rotateY(i*pi),m);q.renderOrder=3;o.add(q)}o.ink=m.color;b.add(o);return b.userData.runes=o}
let flare=0
// flame.js her çizimden önce çağırır; ışık sahnede zaten vardır, yenisi eklenmez (ışık sayısı kareyi pahalılaştırır)
{let burn0=burnBlade;burnBlade=still=>{burn0(still);let set=swordSet(),r=RUNES[set],low=BLADES[set],on=!!r&&here()&&rig?.root.visible;for(let k in BLADES){let o=BLADES[k].o?.userData.runes;if(o&&(k!=set||!on))o.visible=false}
bladeLight.decay=on?1:1.7;if(!on)return
let night=shots3?.mix.uniforms.night?.value??0,beat=.88+.12*sin(t*2.3),hot=Math.max(bladeHot,flare),dim=calm1()
if(low){let o=engrave(set);if(o){o.visible=true;o.ink.setRGB(...r.blade||r.ink).multiplyScalar(r.glow*beat*(1+1.3*hot)*(LITE?.8:1))}
if(!low.o)return;low.o.localToWorld(va.set(0,.5,0))}else{if(!scythe)return;let [x,y]=scythe.userData.mid;scythe.localToWorld(va.set(x,y,0))}
bladeLight.color.set(r.hex);bladeLight.position.copy(va);va.sub(P).setY(0);{let l=va.length()||1;bladeLight.position.addScaledVector(va,.45/l);bladeLight.position.y=Math.max(.45,bladeLight.position.y-.35)} // ışık gövdeyi değil yeri boyasın
bladeLight.intensity=r.light*beat*(.45+.75*night)*(1+dim*(1.4*bladeHot+4*flare))
if(LITE){bladeGlow.visible=true;bladeGlow.material.color.set(r.hex);bladeGlow.position.set(bladeLight.position.x,.05,bladeLight.position.z);bladeGlow.scale.setScalar(3+flare*3);bladeGlow.material.opacity=.26*beat*(1+hot*.8)}}}
const calm1=()=>feels('calm')?HIT.calm.light:1
// --- Deprem'in rün çemberi: tek düzlem, yeniden vurulunca baştan başlar, üst üste binmez; 1,2 sn'de söner
const RINGLIFE=1.15,RINGR=4.1,ringU={tN:{value:noiseTex},tR:{value:null},k:{value:1},a:{value:0},ink:{value:new V},dim:{value:1},hero_:{value:P}}
const ringMap=()=>paint(1024,1024,g=>twice(g,9,k=>{g.save();g.translate(512,512);let ring=(r,w)=>{g.lineWidth=w*k;g.beginPath();g.arc(0,0,r,0,7);g.stroke()};ring(492,5);ring(398,4);ring(270,7);ring(252,2.5)
g.lineWidth=3*k;g.beginPath();for(let i=0;i<=7;i++){let a=i*3/7*6.2832;g[i?'lineTo':'moveTo'](sin(a)*396,-cos(a)*396)}g.stroke()
g.lineWidth=6.5*k;for(let i=0;i<16;i++){g.save();g.rotate(i/16*6.2832);g.translate(0,-445);rune(g,i*7+1,7.4);g.restore()}g.restore()}))
const ring=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-pi/2),new T.ShaderMaterial({uniforms:ringU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,
vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv*2.-1.;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:'varying vec2 u;varying vec3 w;uniform sampler2D tR;uniform float k,a,dim;uniform vec3 ink,hero_;'+NOISE+`vec2 spin(vec2 p,float r){return mat2(cos(r),sin(r),-sin(r),cos(r))*p;}
void main(){float r=length(u);if(r>1.)discard;float f=min(1.,a*6.5);f=1.-(1.-f)*(1.-f);vec2 q=spin(u,(r>.77?.22:-.3)*a);float m=texture2D(tR,q*.5+.5).r*smoothstep(f+.01,f-.05,r);
float die=smoothstep(.35,1.,k),worn=smoothstep(die*1.25-.25,die*1.25,ns(u*13.+3.)*.7+ns(u*37.)*.3),edge=exp(-pow((r-f)*16.,2.))*(1.-smoothstep(.1,.3,a));
float near=mix(.35,1.,smoothstep(.35,1.1,length(w.xz-hero_.xz))),e=(m*worn*(1.-die*die)*(.8+1.3*exp(-a*5.))+edge*.7)*near*dim;gl_FragColor=vec4(ink*e+vec3(.5)*e*e*exp(-a*7.),m*worn*(1.-die)*.35);}`}))
ring.frustumCulled=false;ring.visible=false;ring.renderOrder=1;ring.scale.set(RINGR,1,RINGR);S.add(ring);fxMesh.push(ring);let ringAt=-9,ringArea=0,warm=4
{let earth0=earthFx;earthFx=()=>{earth0();if(!here()||D.role)return;ringU.tR.value??=ringMap();ring.position.set(P.x,.1,P.z);ring.rotation.y=hero.rotation.y;ringAt=t;ringArea=fxKit?.areaId()||0;ringU.ink.value.set(...wield().ink);flare=1
for(let i=0;i<3;i++)if(fine())ripple(P.x+rand()-.5,P.z+rand()-.5,1.6)}}
// --- her karede
let seen=t
{let pose0=cameraPose;cameraPose=()=>{pose0();let d=Math.min(.1,Math.max(0,t-seen));seen=t;UNI.now.value=now();flare=Math.max(0,flare-d*1.5)
let a=t-ringAt;if(warm>0&&here()){warm--;ringU.tR.value??=ringMap();ringU.dim.value=0;ring.visible=true}else{ring.visible=a<RINGLIFE&&here();ringU.a.value=a;ringU.k.value=a/RINGLIFE;ringU.dim.value=(feels('calm')?HIT.calm.area:1)*(fxKit?.areaDim(ringArea)??1)} // üst üste alan becerisinde diğer efektlerle birlikte solar
let on=here();if(on&&shots3){let s=shots3.sunDir.value;UNI.sun_.value.set(s.x,s.z).normalize()}leaf.visible=on&&!fine()&&now()<last;IZU.izM.value.w=on&&fine()&&map?1:0;if(!on||d<=0||!started)return;heroFeet();others()}}
{let render0=R.render.bind(R);R.render=(s,c)=>{if(s===S&&here()&&fine())drawMap(render0);render0(s,c)}}
}
