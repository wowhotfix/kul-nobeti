// Kılıç Dalgası'nın zemini yaran enerji cephesi, Deprem'in patlaması ve gerçek taş parçaları. Hepsi 3 çizim çağrısıdır, geometriler yeniden kullanılır.
if(fxKit){
const K=fxKit,{few,rr,dotFx,flat,spray,onGround}=K,LEN=7.6,GOLD=[1.6,.6,.08],HOT=[1.25,.6,.16],FIRE=[1.4,.2,.012],BLAZE=[1.45,.36,.03]
K.wide[K.STREAK]=.05;K.wide[K.FLAME]=.12
// --- taşlar ve zemin plakaları: iki sabit havuz, tek boyama. Taş yerçekimiyle uçar, döner, yere düşünce kalır ve küçülür;
// plaka cephe geçince yerinden kalkar, yarıktan dışa yatar, sonra geri çöker. Enerjiye bakan yüzleri kızgındır
const hash=x=>{let y=Math.sin(x*127.1)*43758.5453;return y-Math.floor(y)}
function rough(g,k){g=g.index?g.toNonIndexed():g;let p=g.attributes.position;for(let i=0;i<p.count;i++){let q=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*50)),h=q[0]*.37+q[1]*1.7+q[2]*3.1;p.setXYZ(i,p.getX(i)*(1-k+2*k*hash(h)),p.getY(i)*(1-k*.5+k*hash(h+5)),p.getZ(i)*(1-k+2*k*hash(h+9)))}return p}
const stoneFrag='varying vec3 w,hd;varying float heat,tint;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float l=.24+.76*max(dot(n,normalize(vec3(.35,.85,.3))),0.),e=max(dot(n,hd),0.)*.85+max(-n.y,0.)*.4;e*=e;gl_FragColor=vec4(vec3(.2,.165,.14)*tint*l+(vec3(1.5,.36,.03)*e+vec3(1.1,.75,.25)*e*e*heat)*heat*1.6,1.);}'
function stonePool(n,pos,vs){let g=new T.InstancedBufferGeometry,till=0,at=0;g.setAttribute('position',pos);g.instanceCount=n
let list=[['born',1],['life',1],['at',3],['vel',3],['form',3],['spin',4]].map(([k,s])=>{let a=new T.InstancedBufferAttribute(new Float32Array(n*s).fill(k=='born'?-99:0),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a})
let o=new T.Mesh(g,new T.ShaderMaterial({uniforms:{now:K.u0.now},toneMapped:false,vertexShader:'attribute float born,life;attribute vec3 at,vel,form;attribute vec4 spin;uniform float now;varying vec3 w,hd;varying float heat,tint;vec3 turn(vec3 p,vec3 x,float r){return p*cos(r)+cross(x,p)*sin(r)+x*dot(x,p)*(1.-cos(r));}\nvoid main(){float a=now-born,k=a/life;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}tint=.75+.5*spin.y;'+vs+'gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:stoneFrag}));o.frustumCulled=false;o.visible=false;S.add(o);fxMesh.push(o)
return{o,add(born,...v){let i=at++%n;[[born],...v].forEach((x,j)=>{list[j].set(x,i*list[j].itemSize);list[j].needsUpdate=true});till=Math.max(till,born+v[0][0])},left:()=>till-K.nowAt(),tick(){o.visible=till>K.nowAt()}}}
const rocks=stonePool(LITE?44:110,rough(new T.IcosahedronGeometry(1,0),.3),`
float g=17.,land=(vel.y+sqrt(vel.y*vel.y+2.*g*max(0.,at.y-.04)))/g,f=min(a,land),r=spin.w*f+spin.x*6.;vec3 x=normalize(spin.xyz-.5),p=turn(position*form*(1.-smoothstep(.75,1.,k)),x,r);
w=p;hd=normalize(vec3(-vel.x,-.6,-vel.z));heat=exp(-a*1.9);p+=at+vel*f;p.y=max(.02,p.y-.5*g*f*f);`)
const slabs=stonePool(LITE?22:46,rough(new T.CylinderGeometry(1,.82,1,6,1),.24),`
float up=(1.-exp(-a*20.))*(1.+.35*sin(min(a*16.,3.1416))),down=smoothstep(life-.5,life-.04,a);vec2 o2=normalize(vel.xz);vec3 out3=vec3(o2.x,0.,o2.y),x=vec3(o2.y,0.,-o2.x);
vec3 p=turn(position*form,vec3(0.,1.,0.),spin.x*6.3);p=turn(p,x,spin.w*up*(1.-.7*down));w=p;hd=normalize(vec3(-o2.x,-.25,-o2.y));heat=exp(-a*1.7);p+=at+out3*length(vel.xz)*up;p.y+=vel.y*up-(vel.y+form.y+.12)*down;`)
function rockFx(p,v,size,{life=1.4,wait=0,flat:slab=.8}={}){rocks.add(K.nowAt()+wait,[life],[p.x,p.y,p.z],v,[size*rr(.8,1.35),size*rr(.55,.95)*slab,size*rr(.7,1.15)],[rand(),rand(),rand(),rr(4,17)*(rand()<.5?-1:1)])}
// out: yarıktan dışa yön, tilt: dışa yatma (radyan), rise: kalkma (m)
function slabFx(p,out,size,tilt,rise,{life=1.35,wait=0}={}){slabs.add(K.nowAt()+wait,[life],[p.x,-.02,p.z],[out.x*.1,rise,out.z*.1],[size*rr(.8,1.3),size*rr(.35,.6),size*rr(.7,1.1)],[rand(),rand(),rand(),tilt])}
// --- enerji cephesi. org: kahramanın yeri, way: yön, at: başlangıç anı
const waveU={now:K.u0.now,tN:K.u0.tN,org:{value:new V},way:{value:new V(0,0,1)},at:{value:-99},speed:{value:23},cool:{value:1.55},seed:{value:0},dim:{value:1}}
const HEAD='uniform float now,at,speed,cool,seed,dim;uniform vec3 org,way;varying vec2 u;varying float a;'
// zemin: önde koşan tırtıklı ışık kenarı, arkasında dallanan kor çatlak, zemine vuran sıcak ışık
const tearMat=new T.ShaderMaterial({...K.glsl,uniforms:waveU,vertexShader:HEAD+`void main(){a=now-at;u=vec2(position.x*2.3,position.y*${LEN.toFixed(1)}+.5);vec3 p=org+vec3(way.z,0.,-way.x)*u.x+way*u.y;p.y=.1;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:HEAD+NOISE+`void main(){float s=u.y,b=a-(s-${WAVE0.toFixed(1)})/speed;if(b<0.)discard;
vec2 q=vec2(u.x,s)+seed;float ends=smoothstep(.5,1.3,s)*smoothstep(${(LEN+.5).toFixed(1)},${(LEN-1).toFixed(1)},s);
vec2 wr=(vec2(ns(q*2.1),ns(q*2.1+17.))-.5)*.9;float c=(ns(vec2(q.y*1.7,seed))-.5)*.5+(ns(vec2(q.y*6.,seed+5.))-.5)*.28,d=abs(u.x-c),w=(.07+.13*ns(vec2(q.y*3.5,seed+2.)))*ends;
float main_=smoothstep(w,w*.25,d),n=abs(ns((q+wr)*vec2(1.7,1.9))-.5)*2.,n2=abs(ns((q+wr*1.6)*4.3+9.)-.5)*2.,reach=.75+.7*ns(vec2(q.y*2.3,seed+8.)),side=smoothstep(reach,reach*.15,d)*ends,vein=max(smoothstep(.11,.02,n),smoothstep(.13,.03,n2)*.6*smoothstep(.75,.1,d))*side;
float crack=max(main_,vein)*smoothstep(0.,.07,b),heat=exp(-b*2.1/cool*1.25)*(.75+.5*ns(q*5.+a)),die=1.-smoothstep(cool*.62,cool,b);
vec3 ramp=mix(vec3(.55,.05,.0),vec3(1.45,.27,.02),smoothstep(.12,.5,heat));ramp=mix(ramp,vec3(1.7,.95,.28),smoothstep(.55,1.05,heat*(main_*.5+.5)));
// iki yana açılan beyaz tırtıklı kenar
float x=1.35*(1.-exp(-b*7.))*(.55+.45*ends),jag=(ns(vec2(q.y*4.,seed+3.))-.5)*.5+(ns(vec2(q.y*13.,seed+4.))-.5)*.22,e=abs(abs(u.x)-x-jag*(.4+x)),edge=(exp(-e*34.)+exp(-e*8.)*.22)*exp(-b*8.)*ends;
// cephenin ucu
float tip=exp(-b*speed*1.6)*smoothstep(1.4,.3,abs(u.x))*ends,glow=exp(-u.x*u.x*.9)*exp(-b*3.)*.3*ends;
vec3 o=ramp*crack*heat*1.5+vec3(1.6,.62,.16)*edge+vec3(1.5,.6,.1)*tip*.45+vec3(1.,.26,.03)*glow*dim;
gl_FragColor=vec4(o*die,clamp(crack*.85+side*(.42+.3*smoothstep(.5,.15,n))*smoothstep(0.,.1,b),0.,.92)*die);}`})
const tear=new T.Mesh(new T.PlaneGeometry(2,1),tearMat);tear.geometry.translate(0,.5,0);tear.frustumCulled=false;tear.visible=false;tear.renderOrder=1;S.add(tear)
// cephe: vuruş genişliğinde sivri dilli yay ve arkasından yükselen dikey patlama sırtı. Uçlar düzensizdir, gürültüyle yenir
const crescentMat=new T.ShaderMaterial({...K.glsl,uniforms:waveU,vertexShader:`attribute float part;varying float pt;${HEAD}
void main(){a=now-at;u=uv;pt=part;float f=${WAVE0.toFixed(1)}+a*speed,x,y,z,k=uv.x,v=uv.y,g=floor(a*24.),sp;
if(part<.5){sp=.3+.7*pow(abs(sin(k*8.3+seed+g*.7)*sin(k*14.7+seed*2.+g)),.55);float l=((1.-k*k)*1.15*sp+.1);x=k*(1.5-.12*v);z=.35-.95*k*k+sin(k*23.+seed)*.08-v*l*.75;y=.06+v*l*.8;}
else{float t=k*.5+.5;sp=.35+.65*pow(abs(sin(t*11.+seed+g*.6)*sin(t*19.+seed*3.+g)),.6);float l=sin(3.1416*pow(t,1.7))*2.1*sp+.05;x=(sin(t*9.+a*30.+seed)*.12+sin(t*23.+seed)*.07)*(.3+v);z=.3-2.2*(1.-t)+v*l*.28;y=.04+v*l;}
vec3 p=org+vec3(way.z,0.,-way.x)*x+way*(f+z);p.y=y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`varying float pt;${HEAD}${NOISE}void main(){float k=u.x,v=u.y,len=${(LEN-WAVE0).toFixed(1)}/speed,live=smoothstep(0.,.03,a)*(1.-smoothstep(len*.86,len*1.15,a)),t=mix(1.-k*k,smoothstep(-1.,-.55,k)*smoothstep(1.,.7,k),pt);
vec2 q=vec2(k*8.+seed,v*1.4-a*15.);q.x+=(ns(q*1.7+4.)-.5)*1.3*v;float n=ns(q)*.6+ns(q*vec2(3.3,2.)+11.)*.4,cut=smoothstep(v*.92,v*.92+.14,n*1.35*sqrt(max(t,0.)));
float edge=exp(-v*9.),heat=clamp((1.-v)*n*1.7,0.,1.),fil=smoothstep(.62,.76,ns(vec2(k*34.+seed,v*1.5-a*19.)))*(1.-v);
vec3 c=mix(vec3(.6,.03,.003),vec3(.95,.2,.012),smoothstep(.1,.45,heat));c=mix(c,vec3(1.15,.5,.08),smoothstep(.45,.85,heat));c=mix(c,vec3(1.35,1.,.5),clamp(edge*1.1*t-.1,0.,1.));
float e=(cut*(.4+.5*heat)+fil*cut*.5+edge*t*.4)*live;gl_FragColor=vec4(c*e,clamp(cut*.8*live,0.,1.));}`})
{let p=[],w=[],pt=[],ix=[],N=LITE?36:56,M=5;for(let s=0;s<2;s++)for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){let q=p.length/3;p.push(0,0,0);w.push(i/N*2-1,(j/M)**1.5);pt.push(s);if(i<N&&j<M)ix.push(q,q+1,q+M+1,q+1,q+M+2,q+M+1)}
var crescentGeo=new T.BufferGeometry;crescentGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));crescentGeo.setAttribute('uv',new T.Float32BufferAttribute(w,2));crescentGeo.setAttribute('part',new T.Float32BufferAttribute(pt,1));crescentGeo.setIndex(ix)}
const crescent=new T.Mesh(crescentGeo,crescentMat);crescent.frustumCulled=false;crescent.visible=false;crescent.renderOrder=4;S.add(crescent);fxMesh.push(tear,crescent)
// arka arkaya vurulunca ikincil taş ve közler seyrelir; ana siluet hep çizilir
const dense=()=>(rocks.left()>.5?.6:1)*(LITE?.5:1),many=n=>Math.max(1,Math.round(n*dense()))
const pebbles=(n,at=.4,loud=.17)=>{if(!afk)for(let i=0;i<(LITE?Math.ceil(n/2):n);i++)play('bone',0,loud*rr(.6,1.1),rr(1.5,2.5),{at:at+i*.075+rr(0,.05)})} // düşen taşlar
// kılıç yere değdiği an: ışık, yatay parlama, sivri kıvılcım yelpazesi; sonra cephe zemini yararak öne koşar
tearFx=v=>{let W=HIT.wave,side=new V(v.z,0,-v.x),hit=new V(P.x+v.x*1.35,.3,P.z+v.z*1.35),at=(s,x=0,y=.1)=>new V(P.x+v.x*s+side.x*x,y,P.z+v.z*s+side.z*x),soft=K.calm()?HIT.calm.line:1,when=s=>Math.max(0,(s-WAVE0)/W.speed)
waveU.org.value.copy(P).setY(0);waveU.way.value.copy(v);waveU.at.value=K.nowAt();waveU.speed.value=W.speed;waveU.cool.value=W.cool;waveU.seed.value=rand()*40
if(waveHits.length)K.stop(W.stop);K.quakeCam(W.cam,v,HIT.heavy.cam.life,HIT.heavy.cam.zoom);K.buzz([25,20,35])
play('wave');play('thump');play('metal',0,.8,.82,{});play('slam',0,.6,.8,{at:.03});play('dash',0,.3,.7,{at:.12,rise:.6});pebbles(6)
flat(K.RAYS,hit,HOT.map(x=>x*soft*.6),{face:1,from:1.4,to:1.7,life:.26,ax:[1,0,0],ay:[0,1,0],full:true});flat(K.STREAK,hit,[1.6*soft,.75*soft,.2*soft],{face:1,from:4.6,to:5.4,life:.45,ax:[1,0,0],ay:[0,.05,0],full:true})
K.glowFx(hit,[.26,.065,.008],2.6,.4);K.lightUp(hit,0xff8a34,34,LEN/W.speed+.45,v.clone().multiplyScalar(W.speed*.6),1.1)
for(let i=0,n=many(16);i<n;i++){let a=rr(-.5,.5),f=rr(9,19),u=rr(2,11);dotFx(hit,[(v.x*Math.cos(a)+side.x*sin(a))*f,u,(v.z*Math.cos(a)+side.z*sin(a))*f],[1.8,rr(.7,1.2),.22],{life:rr(.16,.32),size:rr(.06,.11),g:8,drag:4})}
spray(hit,many(18),GOLD,{dir:v,wide:.5,fast:15,up:5.5,life:.5,size:.045,g:14,drag:1.8})
// zemin plakaları: yarığın iki yanında, büyükten küçüğe, dışa yatık
let n=LITE?7:13;for(let i=0;i<n;i++)for(let q=-1;q<2;q+=2){let s=1.35+(LEN-1.7)*(i+rr(.1,.9))/n,x=q*rr(.16,.5),w=when(s)+rr(0,.02);slabFx(at(s,x),{x:side.x*q,z:side.z*q},rr(.2,.42)*(1-Math.abs(x)*.5),rr(.55,1.25),rr(.06,.24),{wait:w,life:rr(1.05,1.45)})}
// kayalar cepheyi izler: büyük, orta, küçük
let eject=(n,a,b,up,out,life)=>{for(let i=0;i<n;i++){let s=1.3+(LEN-1.6)*(i+rand())/n,q=rand()<.5?-1:1,o=q*rr(...out),f=rr(0,3.2);rockFx(at(s,q*rr(.05,.35),.12),[side.x*o+v.x*f,rr(...up),side.z*o+v.z*f],rr(a,b),{wait:when(s)+rr(0,.05),life:rr(...life)})}}
eject(LITE?4:9,.15,.25,[4,6.8],[.7,2.2],[1.2,1.5]);eject(many(17),.075,.13,[4.5,8.4],[1,3.6],[1.1,1.5]);eject(many(30),.025,.055,[3,9],[1,5],[.8,1.3])
// patlamalar: birkaç uzun ince sütun, aralarda kısa diller, sonra geride küçük artçılar; aralıkları ve boyları düzensiz
let tall=LITE?3:5;for(let i=0;i<tall;i++){let s=2+(LEN-2.3)*(i+rr(.15,.85))/tall,h=rr(.9,1.35)*(.8+.45*i/tall);flat(K.FLAME,at(s,rr(-.15,.15)),BLAZE,{face:2,from:.24*h,to:.5*h,life:rr(.42,.6),wait:when(s),ax:X,ay:[0,h,0]})}
for(let i=0,m=LITE?6:13;i<m;i++){let s=1.4+(LEN-1.6)*rand(),h=.16+.55*rand()**2;flat(K.FLAME,at(s,rr(-.4,.4)),i%2?FIRE:BLAZE,{face:2,from:rr(.12,.3),to:rr(.26,.6),life:rr(.22,.45),wait:when(s)+rr(0,.05),ax:X,ay:[0,h,0]})}
for(let i=0,m=many(6);i<m;i++){let s=rr(1.6,LEN-.4),w=when(s)+rr(.22,.55),p=at(s,rr(-.25,.25));flat(K.FLAME,p,FIRE,{face:2,from:.14,to:.3,life:rr(.2,.34),wait:w,ax:X,ay:[0,rr(.2,.5),0]});for(let j=0;j<3;j++)dotFx(p,[rr(-2,2),rr(3,6),rr(-2,2)],GOLD,{life:.35,size:.035,wait:w,g:12,drag:1})}
for(let i=0,m=many(14);i<m;i++){let s=1.4+(LEN-1.6)*(i+rand())/m,w=when(s);dotFx(at(s,rr(-.2,.2),.2),[side.x*rr(-3,3)+v.x*4,rr(3,6.5),side.z*rr(-3,3)+v.z*4],[1.6,rr(.45,.8),.1],{life:rr(.18,.32),size:rr(.035,.06),wait:w,g:12,drag:2.4})
if(i%2)dotFx(at(s,rr(-.8,.8),.25),[side.x*rr(-2,2)+v.x,rr(.3,.8),side.z*rr(-2,2)+v.z],[.13,.105,.09],{kind:2,life:rr(.7,1.1),size:rr(.45,.75),wait:w+.06,g:0,drag:2})}
for(let i=0,m=many(38);i<m;i++){let s=rr(1.3,LEN-.2);dotFx(at(s,rr(-.6,.6),.15),[rr(-.6,.6),rr(.9,2.9),rr(-.6,.6)],[1.6,rr(.35,.75),.05],{kind:i%3?1:0,life:rr(.6,1.25),size:i%3?rr(.04,.085):.032,wait:when(s)+rr(0,.3),g:-.4,drag:1.3})}}
const X=[1,0,0]
// Deprem: merkezden dışa yayılan çatlaklar, her boyda taş, kısa toz halkası, çatlaklardan yükselen közler, sönen sıcak zemin
earthFx=()=>{K.quakeNow();let lava=[1.9,.5,.05],p=K.foot(),a0=hero.rotation.y,tip=new V(P.x+sin(a0)*1.2,.25,P.z+cos(a0)*1.2)
K.crackFx(P,lava,4.3,2.6);K.crackFx(P,[1.1,.22,.02],3,2.2,{wait:.04});K.glowFx(P,[.6,.15,.015],4.2,1.5);K.ringFx(P,[1.1,.3,.03],4.4,.36);K.ringFx(P,[.26,.15,.09],3.9,.6,{wait:.05})
flat(K.RAYS,tip,GOLD,{face:1,from:1.5,to:1.8,life:.2,ax:[1,0,0],ay:[0,1,0],full:true})
let ringAt=(i,n,r)=>{let a=i/n*pi*2+rand()*.5;return[new V(P.x+sin(a)*r,.1,P.z+cos(a)*r),{x:sin(a),z:cos(a)},r*.03]}
for(let i=0,n=LITE?6:13;i<n;i++){let [q,o,w]=ringAt(i,n,rr(1.5,3.2));slabFx(q,o,rr(.13,.26),rr(.35,.8),rr(.02,.1),{wait:w,life:rr(1.1,1.6)})}
let n=many(36);for(let i=0;i<n;i++){let big=i%6==0,mid=i%3==1,[q,o,w]=ringAt(i,n,rr(.9,3.4)),f=rr(.8,4);rockFx(q,[o.x*f,big?rr(3.2,5.2):rr(4,8.5),o.z*f],big?rr(.15,.24):mid?rr(.07,.12):rr(.03,.06),{wait:w,life:rr(1.1,1.8)})}
let m=few(12);for(let i=0;i<m;i++){let [q,,w]=ringAt(i,m,rr(1.7,3.4));flat(K.FLAME,q,i%2?FIRE:BLAZE,{face:2,from:.2,to:.36,life:rr(.26,.46),wait:w,ax:X,ay:[0,rr(.18,.6),0]})}
// toz halkası: yere yakın, dışa doğru; gövdenin önüne geçmez
for(let i=0;i<few(20);i++){let a=i/few(20)*pi*2,r=1.3;dotFx(new V(P.x+sin(a)*r,.18,P.z+cos(a)*r),[sin(a)*rr(6,8.5),rr(.1,.5),cos(a)*rr(6,8.5)],[.2,.16,.125],{kind:2,life:rr(.55,.8),size:rr(.5,.8),g:0,drag:2.8})}
for(let i=0;i<many(38);i++){let a=rand()*pi*2,r=rr(.9,3.7);dotFx(new V(P.x+sin(a)*r,.12,P.z+cos(a)*r),[rr(-.4,.4),rr(.7,2.3),rr(-.4,.4)],[1.7,rr(.4,.75),.05],{kind:i%3?1:0,life:rr(.9,1.8),size:i%3?rr(.05,.1):.035,wait:.1+rand()*.7,g:-.3,drag:1})}
spray(p,20,GOLD,{fast:8,up:7,life:.5,size:.05,g:16,drag:1});K.lightUp(P,0xff8a3a,75,.6,null,2.2);K.heavyBeat();play('quake');play('slam',0,.45,.72,{at:.02});pebbles(5,.45,.15);K.buzz([30,20,45])}
// --- hazırlık: közler kılıca çekilir, uçta parlama büyür
let gatherAt=0,warm=4;fxMore.push(d=>{let now=K.nowAt(),b=now-waveU.at.value;crescent.visible=b>=0&&b<LEN/waveU.speed.value*1.2;tear.visible=b>=0&&b<waveU.cool.value+LEN/waveU.speed.value;rocks.tick();slabs.tick();if(warm>0&&rig){warm--;for(let o of [crescent,tear,rocks.o,slabs.o,K.dots.o,K.flats.o,K.trailOn])o.visible=true} // gölgelendiriciler ilk vuruşta değil, açılışta derlenir
bladeHot=Math.max(0,bladeHot-d*(b>=0&&b<.3?2.2:6));waveU.dim.value=K.calm()?HIT.calm.area:1
if(!blow||blow.kind!=4||D.role||!rig||!D.gear[0].v)return
let k=1-blow.left*blow.rate/blow.lead;if(k<.12||k>.9||t<gatherAt)return;bladeHot=Math.max(bladeHot,Math.min(1,k*1.25)**1.6);gatherAt=t+(LITE?.034:.016);hero.updateMatrixWorld(true);let tip=K.tip().clone(),r=.35+.75*k
flat(K.RAYS,tip,HOT.map(x=>x*(.35+.5*k)),{face:1,from:r,to:r,life:.06,ax:[1,0,0],ay:[0,1,0]});flat(K.STREAK,tip,[1.7*k,.8*k,.25*k],{face:1,from:.6+1.5*k,to:.6+1.5*k,life:.05,ax:[1,0,0],ay:[0,.04,0]})
for(let i=0;i<(LITE?1:2);i++){let a=rand()*6.3,f=rr(-.4,1),q=rr(.6,1.5),o=[sin(a)*q,f*q,cos(a)*q];dotFx(tip.clone().add(tmpV.set(...o)),o.map(x=>-x),[1.9,rr(.5,1.1),.1],{kind:5,life:rr(.13,.22),size:rr(.025,.05)})}
K.lightUp(tip,0xff9a40,12*k,.1,null,2.4)})}
