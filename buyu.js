// Büyü çizimi: şarjda dönen alev şeritleri, çekirdek, uçan top ve kuyruğu. Renkler buyuayar.js'teki "looks" satırından gelir.
// Kıvılcım, halka ve parlama vurus.js'in ortak havuzundan çıkar. Bütün şeritler tek, bütün alevler tek çizim çağrısıdır.
let spellFx=null
if(fxKit){const F=fxKit,L0=spellLook(),U={now:{value:0},tN:{value:noiseTex},core:{value:new V(...L0.core)},mid:{value:new V(...L0.mid)},edge:{value:new V(...L0.edge)},dark:{value:new V(...L0.dark)},rim:{value:new V(...L0.rim)},rag:{value:1},dim:{value:1}}
const HEAT='uniform vec3 core,mid,edge,dark;uniform float rag,dim,now;vec3 heat(float h){return h<.33?mix(dark,edge,h/.33):h<.68?mix(edge,mid,(h-.33)/.35):mix(mid,core,(h-.68)/.32);}'
const mat=(vertexShader,fragmentShader,more={})=>new T.ShaderMaterial({...F.glsl,uniforms:{...U,...more},vertexShader,fragmentShader:HEAT+NOISE+fragmentShader})
const add=(g,m)=>{let o=new T.Mesh(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=3;S.add(o);fxMesh.push(o);return o}
// --- alev şeritleri: asanın ucunda, kameraya hafif yatık düzlemlerde dönen hilaller. at.x: yay boyunca (0 baş, 1 kuyruk), at.y: en
const SEG=26,ribGeo=new T.InstancedBufferGeometry;{let p=[],ix=[];for(let i=0;i<=SEG;i++){p.push(i/SEG,-1,0,i/SEG,1,0);if(i<SEG){let q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}ribGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));ribGeo.setIndex(ix);ribGeo.instanceCount=SPELL.ribbon.n}
const B=SPELL.ribbon,ribU={at:{value:new V},k:{value:0},swallow:{value:1},seed:{value:0},shape:{value:new T.Vector4(B.from,B.to,B.turn*6.2832,B.sweep)},thin:{value:new T.Vector3(B.wide,B.wait/SPELL.charge,B.n)}}
const ribs=add(ribGeo,mat(`uniform vec3 at,thin;uniform vec4 shape;uniform float k,swallow,seed;varying vec2 u;varying float a,sd;
void main(){float n=float(gl_InstanceID),q=clamp((k-n*thin.y)/(1.-n*thin.y),0.,1.),s=position.x;sd=seed+n*7.3;u=vec2(s,position.y);a=smoothstep(0.,.22,q);
float pull=1.-pow(1.-q,1.7),r=mix(shape.x,shape.y,pull)*(.72+.75*s*s)*swallow,g=n*6.2832/thin.z+seed-shape.z*(q*.55+q*q*.45)+s*shape.w*(.6+.4*pull);
float w=thin.x*sin(3.1416*pow(s,.62))*(1.-.35*s)*mix(.55,1.,pull)*(.35+.65*swallow);
float c=cos(g),v=sin(g),tl=n*2.1+seed;vec3 o=vec3(c,v,0.)*(r+position.y*w);o.z=o.x*sin(tl)*.55+o.y*cos(tl)*.45;
vec4 m=viewMatrix*vec4(at,1.);m.xyz+=o;gl_Position=projectionMatrix*m;}`,
`varying vec2 u;varying float a,sd;void main(){float s=u.x,n=ns(vec2(s*5.+now*7.,u.y*1.6+sd*3.))*.65+ns(vec2(s*13.+now*12.,u.y*3.+sd*9.))*.35;
float d=abs(u.y+(n-.5)*.7*s*rag),f=1.-d-(1.-n)*.75*s*rag;float b=smoothstep(0.,.28,f);if(b<.004)discard;float h=clamp(f*1.05*(1.12-s*.95)+.12-u.y*.12,0.,1.);
gl_FragColor=vec4(heat(h)*b,b*.35)*a*mix(1.,dim,.5);}`,ribU))
// --- alev topu: head'den tail'e uzanan damla. Uzunluk sıfırken yuvarlak çekirdektir. Uçuşta kopan alev dilleri de aynı şekildir
const N=LITE?44:72,flGeo=new T.InstancedBufferGeometry,buf=(k,s)=>{let a=new T.InstancedBufferAttribute(new Float32Array(N*s),s);a.setUsage(T.DynamicDrawUsage);flGeo.setAttribute(k,a);return a}
{let q=new T.PlaneGeometry(1,1);flGeo.index=q.index;flGeo.setAttribute('position',q.attributes.position)}const aH=buf('head',3),aT=buf('tail',3),aP=buf('form',4),aR=buf('line',1) // form: yarıçap, sıcaklık, tohum, opaklık; line: artıysa koyu dış çizgi, eksiyse hâlenin kısılması
const flames_=add(flGeo,mat(`attribute vec3 head,tail;attribute vec4 form;attribute float line;varying float ln;varying vec2 q;varying float len;varying vec3 f;
void main(){vec3 h=(viewMatrix*vec4(head,1.)).xyz,b=(viewMatrix*vec4(tail,1.)).xyz;vec2 d=b.xy-h.xy;float l=length(d),r=form.x;ln=line;d=l>1e-4?d/l:vec2(0.,-1.);len=l/r;f=form.yzw;
float x=mix(-3.4,len+1.6,position.x+.5),y=position.y*6.8;q=vec2(x,y);vec3 p=mix(h,b,clamp(x/max(len,.01),0.,1.));p.xy=h.xy+d*x*r+vec2(-d.y,d.x)*y*r;p.z+=.12;gl_Position=projectionMatrix*vec4(p,1.);}`,
`uniform vec3 rim;varying float ln;varying vec2 q;varying float len;varying vec3 f;void main(){float x=q.x,y=q.y,L=max(len,1.),u=clamp(x/L,0.,1.),far=smoothstep(.4,2.2,len),sd=f.y;
float n=ns(vec2(x*1.15-now*13.,y*1.5+sd*17.))*.6+ns(vec2(x*2.6-now*21.,y*3.4+sd*31.))*.4;
float ball=sqrt(max(0.,1.-x*x)),w=x<0.?ball:mix(ball,pow(max(0.,1.-u),.8)*(1.+.12*sin(u*9.)),far);y+=(n-.5)*1.5*u*far*rag;
float r=length(vec2(x<0.?x:x*(1.-far),y)),body=w-abs(y)+(n-.55)*mix(.35,1.25*u+.3,far)*rag;body=x>1.&&far<.01?-1.:body;
float b=smoothstep(0.,.34,body)*step(-1.4,x)*(1.-smoothstep(.62,.98,u)*far),h=clamp(smoothstep(0.,.95,body)*(1.2-u*1.75*far)*f.x+.1*(1.-u),0.,1.);
float gl=exp(-dot(vec2(x<0.?x:x*(1.-.8*far),y),vec2(x<0.?x:x*(1.-.8*far),y))*.62)*(1.-smoothstep(2.3,3.3,length(vec2(min(x,0.)+max(x-L,0.),y))))*f.x;float fade=1.-u*far;gl*=fade*(1.+min(ln,0.));
vec3 c=heat(h)*b+edge*gl*.24*dim+core*exp(-r*r*3.2)*.42*fade*fade*fade*f.x;
// koyu dış çizgi: aynı biçimin biraz büyüğü, arkasındaki sarıyı örter
float o=0.;if(ln>0.){float xr=x<0.?x/1.42:x,wr=x<0.?sqrt(max(0.,1.-xr*xr)):w;o=smoothstep(0.,.16,wr+.42*(1.-u*.55)-abs(y)+(n-.55)*mix(.35,1.25*u+.3,far)*rag)*step(-1.42,x)*(1.-smoothstep(.72,1.,u)*far)*ln;c=c*mix(1.,.5+.5*b,o)+(rim*(1.-b)+mix(edge,mid,.35)*b*u*.8)*o;}
gl_FragColor=vec4(c,max(b*.55,o*.97*(1.-b*.4)))*f.z;}`))
let n=0;const put=(h,q,r,hot,seed,a=1,line=0)=>{if(n>=N||a<=.004||r<=.002)return;h.toArray(aH.array,n*3);q.toArray(aT.array,n*3);aP.array.set([r,hot,seed,a],n*4);aR.array[n]=line;n++}
// --- yere serilen parıltı: asa ucu ve top için birer tane, gerçek ışık eklemez
const floors=[0,1].map(()=>{let m=bladeGlow.material.clone(),o=new T.Mesh(bladeGlow.geometry,m);o.visible=false;o.renderOrder=1;S.add(o);fxMesh.push(o);return o})
function floorAt(i,p,k){let o=floors[i];o.visible=k>.01;if(!o.visible)return;o.position.set(p.x,.06+i*.004,p.z);o.scale.setScalar(SPELL.light.floor*(1+.05*sin(t*31+i))/(.75+.25*Math.max(.6,p.y)));o.material.opacity=Math.min(1,k)*(LITE?.62:.4);o.material.color.setHex(spellLook().hex)}
const wisps=[],gobs=[],pops=[],v0=new V,v1=new V,rr=F.rr
function inks(){let l=spellLook();for(let k of ['core','mid','edge','dark'])U[k].value.set(...l[k]);U.rag.value=l.ragged}
const lightOf=()=>F.calm()?HIT.calm.light:1
spellFx={wisps,gobs,pops,heat:HEAT,mat,tipLight:{k:0,at:new V},rest(){ribs.visible=false;flames_.visible=false;for(let o of floors)o.visible=false;wisps.length=gobs.length=pops.length=0;this.tipLight.k=0},
// her karede bir kez: s = {tip, left (T'ye kalan, şarj oranıyla ölçekli sn) ya da null, seed}, bolts = uçan toplar
draw(d,s,bolts){inks();U.now.value=t%600;U.dim.value=F.calm()?HIT.calm.line:1;n=0;let C0=SPELL.core,look=spellLook(),tl=this.tipLight
let on=s.left!==null;ribs.visible=on;let glow=0
if(on){let k=1-s.left/SPELL.charge,sq=clamp01(1-s.left/C0.squeeze);ribU.at.value.copy(s.tip);ribU.k.value=k;ribU.swallow.value=1-.8*ease(sq);ribU.seed.value=s.seed
let born=clamp01(1-s.left/C0.born),r=C0.r*(1-(1-born)**2.2)*(1-(1-C0.tight)*ease(sq))*(1+.05*sin(t*47));put(s.tip,s.tip,r,.55+.45*born+.25*sq,s.seed)
glow=.25*k+.75*born**1.4+.25*sq
// havadan çekilen kıvılcımlar
if((s.ember=(s.ember||0)+d)>(LITE?.03:.015)){s.ember=0;let a=rand()*6.283,e=rr(.55,1.05),y=rr(-.5,.8);v0.set(cos(a)*e,y,sin(a)*e);F.dotFx(v1.copy(s.tip).add(v0),[-v0.x,-v0.y,-v0.z],look.mid,{kind:5,life:rr(.16,.28),size:rr(.02,.036)})}}
let kick=s.after<.12?1-s.after/.12:0
tl.k=Math.max(glow*SPELL.light.charge,kick*SPELL.light.cast*lightOf())*(1+.1*sin(t*39)+.06*sin(t*61));tl.at.copy(s.tip);floorAt(0,s.tip,Math.max(glow,kick)*.9)
let lead=null
for(let b of bolts){let f=SPELL.fly,w=SPELL.view,far=spellView(b.at),big=1+(w.ball-1)*far,g=ease(b.age/f.grow),long=Math.min(f.long*(1+(w.tail-1)*far),b.gone*1.02)*g;v0.copy(b.dir).multiplyScalar(-long).add(b.at);v0.y+=.03*sin(t*30)*g;put(b.at,v0,f.r*big*(1+.06*sin(t*53+b.seed))*(1-.12*g),1-.12*far,b.seed,1,far*w.rim);lead=b
b.wisp-=d;while(b.wisp<0){b.wisp+=f.wisps*(LITE?1.7:1);wisps.push({p:b.at.clone().addScaledVector(b.dir,-long*rr(.25,.75)).add(v1.set(rr(-.07,.07),rr(-.06,.08),rr(-.07,.07))),v:b.dir.clone().multiplyScalar(rr(1.5,4)).setY(rr(.2,.9)),dir:b.dir.clone(),born:t,life:f.wispLife*rr(.7,1.2),r:rr(.035,.075)*(1+.4*far),long:rr(.22,.5),seed:rand(),line:far*w.rim*.8})}
b.ember-=d;while(b.ember<0){b.ember+=f.embers*(LITE?2:1);v1.copy(b.at).addScaledVector(b.dir,-rr(.1,long*.6+.1));F.dotFx(v1,[b.dir.x*rr(-1,4)+rr(-1.1,1.1),rr(-.4,1.6),b.dir.z*rr(-1,4)+rr(-1.1,1.1)],rand()<.4?look.mid:look.edge,{kind:rand()<.6?0:1,life:rr(.2,.5),size:rr(.02,.045),g:4,drag:2.4})}}
for(let i=wisps.length;i--;){let w=wisps[i],k=(t-w.born)/w.life;if(k>=1||k<-9){wisps.splice(i,1);continue}if(k<0)continue;w.p.addScaledVector(w.v,d);w.v.multiplyScalar(Math.exp(-d*5));v0.copy(w.p).addScaledVector(w.dir,-w.long*(1-.4*k));v0.y+=.05*k;put(w.p,v0,w.r*(1-k*k*.8),(w.hot||.5)*(1-k),w.seed,(w.hot?.95:.7)*(1-k*k),w.line||0)}
// patlamanın parlak çekirdeği: kısa sürede büyür ve söner
for(let i=pops.length;i--;){let w=pops[i],k=(t-w.born)/w.life;if(k>=1||k<0){pops.splice(i,1);continue}put(w.p,w.p,w.r*(.45+.55*Math.sqrt(k)),w.hot||1,w.seed,(1-k*k)*w.a,w.line||0)}
// seken alevler: havada kavis çizer, yere değince sıçrar ve küçülür
for(let i=gobs.length;i--;){let w=gobs[i],k=(t-w.born)/w.life;if(k>=1||k<0){gobs.splice(i,1);continue}w.v.y-=SPELL.burst.gob.g*d;w.v.multiplyScalar(Math.exp(-d*.9));w.p.addScaledVector(w.v,d);let low=.06+w.r*.6
if(w.p.y<low&&w.v.y<0){w.p.y=low;if(w.v.y<-1)for(let j=0;j<(LITE?2:4);j++)F.dotFx(w.p,[rr(-1.6,1.6),rr(1,2.8),rr(-1.6,1.6)],look.mid,{life:rr(.18,.34),size:rr(.02,.034),g:9,drag:2});w.v.y*=-SPELL.burst.gob.hop;w.v.x*=.72;w.v.z*=.72;w.r*=.86}
let l=w.v.length(),s=Math.min(.55,.1+l*.085)*(1-.5*k);v0.copy(w.p).addScaledVector(w.v,-s/(l||1));v0.y+=.1*(1-Math.min(1,l/4));put(w.p,v0,w.r*(1-k*k*.75),(w.hot||.95)-.6*k,w.seed,(1-k**4)*(w.soft?Math.min(1,.25+(t-w.born)/w.soft):1),w.line||0)
if((w.drip=(w.drip||0)-d)<0){w.drip=LITE?.09:.045;F.dotFx(w.p,[rr(-.4,.4),rr(.2,1.1),rr(-.4,.4)],look.edge,{kind:1,life:rr(.2,.4),size:rr(.03,.05),g:-.6,drag:2})}}
flGeo.instanceCount=n;flames_.visible=n>0;if(n)for(let a of [aH,aT,aP,aR])a.needsUpdate=true
if(lead){let k=ease(lead.age/.05);F.lightUp(lead.at,look.hex,SPELL.light.fly*k*(1+.1*sin(t*43)),.12,null,Math.max(.55,lead.at.y-.15));floorAt(1,lead.at,k)}else floorAt(1,s.tip,0)},
// T anı: küçük parlama, atış yönüne dik ince halka, öne saçılan kıvılcım
cast(p,dir){let c=SPELL.cast,l=spellLook(),k=F.calm()?HIT.calm.line:1,q=v0.copy(p).addScaledVector(dir,.08),side=[dir.z,0,-dir.x],up=[0,1,0],ink=(a,m)=>a.map(x=>x*m*k)
F.flat(F.RAYS,q,ink(l.core,.62),{face:1,from:c.flash*.55,to:c.flash,life:c.flashLife,ax:[1,0,rand()*6],ay:[0,1,0],full:true})
F.flat(F.STREAK,q,ink(l.mid,.7),{face:0,from:.5,to:.8,life:c.flashLife,ax:[dir.x,dir.y,dir.z],ay:[0,.16,0],full:true})
let w=SPELL.view,far=spellView(p),mix=(a,b)=>a+(b-a)*far,ring=mix(c.ring,w.ring);F.flat(F.RINGW,q,ink(l.mid,mix(1.5,w.ringInk)),{face:0,from:ring*.2,to:ring,life:mix(c.ringLife,w.ringLife),ax:side,ay:up,vel:[dir.x*1.2,0,dir.z*1.2],full:true})
F.spray(q,c.sparks,l.mid,{dir,wide:.55,fast:8,up:2.2,life:.26,size:.035,g:8,drag:3})}}}
