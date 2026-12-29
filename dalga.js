// Kılıç Dalgası'nın zemini yaran enerji cephesi, Deprem'in patlaması ve gerçek taş parçaları. Hepsi 3 çizim çağrısıdır, geometriler yeniden kullanılır.
if(fxKit){
const K=fxKit,{few,rr,dotFx,flat,spray,onGround}=K,ROCKS=LITE?36:80,LEN=7.6,GOLD=[1.6,.6,.08],HOT=[1.25,.6,.16],FIRE=[1.4,.2,.012],BLAZE=[1.45,.36,.03]
K.wide[K.STREAK]=.05;K.wide[K.FLAME]=.12
// --- taşlar: yere düşene kadar yerçekimiyle uçar ve döner, sonra yerde kalıp küçülür
const rockGeo=(()=>{let g=new T.IcosahedronGeometry(1,0),p=g.attributes.position,h=new Map;for(let i=0;i<p.count;i++){let k=[p.getX(i),p.getY(i),p.getZ(i)].map(x=>x.toFixed(2)).join();if(!h.has(k))h.set(k,.62+.5*rand());p.setXYZ(i,p.getX(i)*h.get(k),p.getY(i)*h.get(k),p.getZ(i)*h.get(k))}
let o=new T.InstancedBufferGeometry;o.setAttribute('position',p);o.instanceCount=ROCKS;return o})()
const rockField=(k,s)=>{let a=new T.InstancedBufferAttribute(new Float32Array(ROCKS*s).fill(k=='born'?-99:0),s);a.setUsage(T.DynamicDrawUsage);rockGeo.setAttribute(k,a);return a}
const rockAt=[['born',1],['life',1],['at',3],['vel',3],['form',3],['spin',4]].map(x=>rockField(...x))
const rockMat=new T.ShaderMaterial({uniforms:{now:K.u0.now},toneMapped:false,vertexShader:`attribute float born,life;attribute vec3 at,vel,form;attribute vec4 spin;uniform float now;varying vec3 w;varying float heat;
void main(){float a=now-born,k=a/life;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
float g=17.,land=(vel.y+sqrt(vel.y*vel.y+2.*g*max(0.,at.y-.04)))/g,f=min(a,land),r=spin.w*f+spin.x*6.;vec3 x=normalize(spin.xyz-.5),p=position*form*(1.-smoothstep(.72,1.,k));
p=p*cos(r)+cross(x,p)*sin(r)+x*dot(x,p)*(1.-cos(r));w=p;heat=exp(-a*2.6);p+=at+vel*f;p.y=max(0.02,p.y-.5*g*f*f);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`varying vec3 w;varying float heat;void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));float l=.3+.7*max(dot(n,normalize(vec3(.4,.8,.3))),0.);gl_FragColor=vec4(vec3(.17,.14,.125)*l+vec3(1.5,.42,.05)*heat*(.12+.8*max(-n.y,0.)),1.);}`})
const rocks=new T.Mesh(rockGeo,rockMat);rocks.frustumCulled=false;rocks.visible=false;S.add(rocks);let rockN=0,rockTill=0
function rockFx(p,v,size,{life=1.6,wait=0,flat:slab=.7}={}){let i=rockN++%ROCKS,b=K.nowAt()+wait;[[b],[life],[p.x,p.y,p.z],v,[size*rr(.8,1.3),size*rr(.5,.9)*slab,size*rr(.7,1.1)],[rand(),rand(),rand(),rr(5,16)*(rand()<.5?-1:1)]].forEach((x,j)=>{rockAt[j].set(x,i*rockAt[j].itemSize);rockAt[j].needsUpdate=true});rockTill=Math.max(rockTill,b+life)}
// --- enerji cephesi. org: kahramanın yeri, way: yön, at: başlangıç anı
const waveU={now:K.u0.now,tN:K.u0.tN,org:{value:new V},way:{value:new V(0,0,1)},at:{value:-99},speed:{value:23},cool:{value:2.4},seed:{value:0},dim:{value:1}}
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
float tip=exp(-b*speed*1.6)*smoothstep(1.4,.3,abs(u.x))*ends,glow=exp(-u.x*u.x*.9)*exp(-b*2.6)*.26*ends;
vec3 o=ramp*crack*heat*1.5+vec3(1.6,.62,.16)*edge+vec3(1.5,.6,.1)*tip*.45+vec3(1.,.26,.03)*glow*dim;
gl_FragColor=vec4(o*die,clamp(crack*.85+side*.22*(1.-heat),0.,.9)*die);}`})
const tear=new T.Mesh(new T.PlaneGeometry(2,1),tearMat);tear.geometry.translate(0,.5,0);tear.frustumCulled=false;tear.visible=false;tear.renderOrder=1;S.add(tear)
// hilal: yere yakın geniş yay (vuruşun genişliği kadar) ve ortada dik kesici kanat; ikisi de geriye doğru uzayan şerittir
const crescentMat=new T.ShaderMaterial({...K.glsl,uniforms:waveU,vertexShader:`attribute float part;varying float pt;${HEAD}
void main(){a=now-at;u=uv;pt=part;float f=${WAVE0.toFixed(1)}+a*speed,x,y,z,k=uv.x,v=uv.y,wb=sin(k*9.+a*70.+seed)*.05*v;
if(part<.5){x=k*(1.5-.25*v);z=.25-1.15*k*k-v*(.95-.4*abs(k));y=.12+v*(.75*(1.-k*k)+.08)+wb;}
else{float t=k*.5+.5;x=sin(t*4.+a*40.)*.05*v;z=.45-1.5*t*t-v*(1.7*sin(min(1.,t+.12)*2.6)+.1);y=.08+1.95*t-v*(.5*t)+wb;}
vec3 p=org+vec3(way.z,0.,-way.x)*x+way*(f+z);p.y=y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`varying float pt;${HEAD}${NOISE}void main(){float k=u.x,v=u.y,len=${(LEN-WAVE0).toFixed(1)}/speed,live=smoothstep(0.,.03,a)*(1.-smoothstep(len*.86,len*1.15,a)),t=mix(1.-k*k,smoothstep(-1.,-.8,k)*smoothstep(1.,.35,k),pt);
// akış: gürültü geriye doğru kayar ve kendini büker
vec2 q=vec2(k*7.+seed,v*2.6-a*26.);q.x+=(ns(q*1.3+4.)-.5)*1.4*v;float n=ns(q)*.6+ns(q*vec2(3.1,1.7)+11.)*.4,cut=smoothstep(v*1.02,v*1.02+.22,n*1.18*sqrt(max(t,0.))+.12*(1.-v));
float edge=exp(-v*17.),body=pow(1.-v,1.4)*cut,fil=smoothstep(.6,.78,ns(vec2(k*22.+seed,v*2.-a*17.)))*(1.-v)*cut,thin=smoothstep(0.,.3,t);
vec3 c=mix(vec3(.95,.05,.005),vec3(1.4,.3,.02),smoothstep(.15,.75,body*n*1.8));c=mix(c,vec3(1.7,1.3,.7),clamp(edge*1.25,0.,1.));
float e=(edge*1.1*thin+body*(.3+.75*n)+fil*.4)*live*.8;gl_FragColor=vec4(c*e,clamp((body*1.1+edge*.6)*live,0.,1.));}`})
{let p=[],w=[],pt=[],ix=[],N=22,M=5;for(let s=0;s<2;s++)for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){let q=p.length/3;p.push(0,0,0);w.push(i/N*2-1,(j/M)**1.5);pt.push(s);if(i<N&&j<M)ix.push(q,q+1,q+M+1,q+1,q+M+2,q+M+1)}
var crescentGeo=new T.BufferGeometry;crescentGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));crescentGeo.setAttribute('uv',new T.Float32BufferAttribute(w,2));crescentGeo.setAttribute('part',new T.Float32BufferAttribute(pt,1));crescentGeo.setIndex(ix)}
const crescent=new T.Mesh(crescentGeo,crescentMat);crescent.frustumCulled=false;crescent.visible=false;crescent.renderOrder=4;S.add(crescent);fxMesh.push(rocks,tear,crescent)
// kılıç yere değdiği an: ışık, yatay parlama, kıvılcım, taş; sonra cephe öne koşar
tearFx=v=>{let W=HIT.wave,side=new V(v.z,0,-v.x),hit=new V(P.x+v.x*1.35,.3,P.z+v.z*1.35),at=(s,x=0,y=.1)=>new V(P.x+v.x*s+side.x*x,y,P.z+v.z*s+side.z*x),soft=K.calm()?HIT.calm.line:1
waveU.org.value.copy(P).setY(0);waveU.way.value.copy(v);waveU.at.value=K.nowAt();waveU.speed.value=W.speed;waveU.cool.value=W.cool;waveU.seed.value=rand()*40
K.stop(W.stop);K.quakeCam(W.cam,v,HIT.heavy.cam.life);play('wave');play('thump');K.buzz([25,20,35])
flat(K.RAYS,hit,HOT.map(x=>x*soft*.8),{face:1,from:1.5,to:1.9,life:.26,ax:[1,0,0],ay:[0,1,0],full:true});flat(K.STREAK,hit,[1.6*soft,.75*soft,.2*soft],{face:1,from:4.6,to:5.4,life:.42,ax:[1,0,0],ay:[0,.05,0],full:true})
K.glowFx(hit,[.4,.1,.012],2.8,.45);K.lightUp(hit,0xff8a30,42,LEN/W.speed+.4,v.clone().multiplyScalar(W.speed*.62))
spray(hit,26,GOLD,{dir:v,wide:.5,fast:15,up:5.5,life:.5,size:.05,g:14,drag:1.8});spray(hit,10,HOT,{dir:v,wide:1.1,fast:7,up:9,life:.4,size:.04,g:16,drag:1.4})
for(let i=0;i<few(7);i++)rockFx(at(1.35,rr(-.3,.3),.15),[v.x*rr(1,5)+side.x*rr(-3,3),rr(3,7),v.z*rr(1,5)+side.z*rr(-3,3)],rr(.05,.13))
// yol boyunca: cephe geçtikçe alev sütunu, iki yana taş, toz ve havada kalan köz
let n=LITE?8:15;for(let i=0;i<n;i++){let s=1.5+(LEN-1.9)*i/(n-1),w=(s-WAVE0)/W.speed,x=rr(-.3,.3),big=.62+.6*i/n
flat(K.FLAME,at(s,x),i%3?FIRE:BLAZE,{face:2,from:.42*big,to:.75*big,life:rr(.38,.62),wait:w,ax:X,ay:[0,rr(.95,1.55)*big,0]})
for(let q=-1;q<2;q+=2)if(!LITE||i%2==(q>0))rockFx(at(s,q*.3,.12),[side.x*q*rr(1.2,3.6)+v.x*rr(0,2),rr(2.6,6),side.z*q*rr(1.2,3.6)+v.z*rr(0,2)],rr(.05,.15),{wait:w,life:rr(1.3,2.1)})
if(i%2)rockFx(at(s,rr(-.35,.35),.05),[side.x*rr(-.6,.6),rr(.8,1.8),side.z*rr(-.6,.6)],rr(.16,.26),{wait:w,life:W.cool*.9,flat:.6}) // yerinden oynayan levha
if(!LITE||i%2)dotFx(at(s,rr(-.7,.7),.3),[v.x*2+side.x*rr(-2,2),rr(.4,1),v.z*2+side.z*rr(-2,2)],[.15,.12,.1],{kind:2,life:rr(.7,1.1),size:rr(.5,.8),wait:w+.05,g:0,drag:2})
for(let j=0;j<(LITE?1:3);j++)dotFx(at(s,rr(-.5,.5),.2),[rr(-.7,.7),rr(1.2,3),rr(-.7,.7)],[1.7,rr(.4,.8),.06],{kind:j?1:0,life:rr(.9,1.9),size:j?rr(.05,.1):.035,wait:w+rr(0,.35),g:-.4,drag:1.3})
dotFx(at(s,0,.2),[side.x*rr(-5,5),rr(4,9),side.z*rr(-5,5)],GOLD,{life:rr(.3,.6),size:.045,wait:w,g:13,drag:1})}
let end=at(LEN-.3,0,.4);flat(K.RAYS,end,GOLD.map(x=>x*.7*soft),{face:1,from:1,to:1.4,life:.24,wait:(LEN-1.5)/W.speed,ax:[1,0,0],ay:[0,1,0]})}
const X=[1,0,0]
// Deprem: merkezden dışa yayılan çatlaklar, her boyda taş, kısa toz halkası, çatlaklardan yükselen közler, sönen sıcak zemin
earthFx=()=>{K.quakeNow();let lava=[1.9,.5,.05],p=K.foot(),a0=hero.rotation.y,tip=new V(P.x+sin(a0)*1.2,.25,P.z+cos(a0)*1.2)
K.crackFx(P,lava,4.3,2.6);K.crackFx(P,[1.1,.22,.02],3,2.2,{wait:.04});K.glowFx(P,[.6,.15,.015],4.2,1.5);K.ringFx(P,[1.1,.3,.03],4.4,.36);K.ringFx(P,[.26,.15,.09],3.9,.6,{wait:.05})
flat(K.RAYS,tip,GOLD,{face:1,from:1.5,to:1.8,life:.2,ax:[1,0,0],ay:[0,1,0],full:true})
let n=LITE?14:30;for(let i=0;i<n;i++){let a=i/n*pi*2+rand()*.4,r=rr(.8,3.4),big=i%5==0,q=new V(P.x+sin(a)*r,.1,P.z+cos(a)*r);rockFx(q,[sin(a)*rr(.8,4),big?rr(2.5,4.5):rr(4,8.5),cos(a)*rr(.8,4)],big?rr(.17,.28):rr(.05,.14),{wait:r*.03,life:rr(1.3,2.2),flat:big?.6:.9})}
let m=few(12);for(let i=0;i<m;i++){let a=i/m*pi*2+rand()*.4,r=rr(1.7,3.4);flat(K.FLAME,new V(P.x+sin(a)*r,.1,P.z+cos(a)*r),i%2?FIRE:BLAZE,{face:2,from:.26,to:.42,life:rr(.3,.5),wait:r*.035,ax:X,ay:[0,rr(.35,.62),0]})}
// toz halkası: yere yakın, dışa doğru; gövdenin önüne geçmez
for(let i=0;i<few(20);i++){let a=i/few(20)*pi*2,r=1.3;dotFx(new V(P.x+sin(a)*r,.18,P.z+cos(a)*r),[sin(a)*rr(6,8.5),rr(.1,.5),cos(a)*rr(6,8.5)],[.2,.16,.125],{kind:2,life:rr(.55,.8),size:rr(.5,.8),g:0,drag:2.8})}
for(let i=0;i<few(34);i++){let a=rand()*pi*2,r=rr(.9,3.7);dotFx(new V(P.x+sin(a)*r,.12,P.z+cos(a)*r),[rr(-.4,.4),rr(.7,2.3),rr(-.4,.4)],[1.7,rr(.4,.75),.05],{kind:i%3?1:0,life:rr(.9,1.8),size:i%3?rr(.05,.1):.035,wait:.1+rand()*.7,g:-.3,drag:1})}
spray(p,20,GOLD,{fast:8,up:7,life:.5,size:.05,g:16,drag:1});K.lightUp(P,0xff8a3a,85,.6);K.heavyBeat();play('quake');K.buzz([30,20,45])}
// --- hazırlık: közler kılıca çekilir, uçta parlama büyür
let gatherAt=0;fxMore.push(d=>{let now=K.nowAt(),b=now-waveU.at.value;crescent.visible=b>=0&&b<LEN/waveU.speed.value*1.2;tear.visible=b>=0&&b<waveU.cool.value+LEN/waveU.speed.value;rocks.visible=rockTill>now;waveU.dim.value=K.calm()?HIT.calm.area:1
if(!blow||blow.kind!=4||D.role||!rig||!D.gear[0].v)return
let k=1-blow.left*blow.rate/blow.lead;if(k<.12||k>.86||t<gatherAt)return;gatherAt=t+(LITE?.034:.016);hero.updateMatrixWorld(true);let tip=K.tip().clone(),r=.35+.75*k
flat(K.RAYS,tip,HOT.map(x=>x*(.35+.5*k)),{face:1,from:r,to:r,life:.06,ax:[1,0,0],ay:[0,1,0]});flat(K.STREAK,tip,[1.7*k,.8*k,.25*k],{face:1,from:.6+1.5*k,to:.6+1.5*k,life:.05,ax:[1,0,0],ay:[0,.04,0]})
for(let i=0;i<(LITE?1:2);i++){let a=rand()*6.3,f=rr(-.4,1),q=rr(.6,1.5),o=[sin(a)*q,f*q,cos(a)*q];dotFx(tip.clone().add(tmpV.set(...o)),o.map(x=>-x),[1.9,rr(.5,1.1),.1],{kind:5,life:rr(.13,.22),size:rr(.025,.05)})}
K.lightUp(tip,0xff9a40,12*k,.1)})}
