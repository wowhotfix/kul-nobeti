// Dev kılıcın 2. ve 3. vuruşunun X izi: iki çizgi de ağzın o vuruşta gerçekten geçtiği yerlerden örneklenir ve başı ağızla birlikte ilerler.
// İlki parlar, soğuyup kızıl bir ize iner; ikinci kesişte yeniden parlayıp X'i tamamlar, sonra ikisi birlikte çözülür. Tek çizimdir.
if(fxKit){
const K=fxKit,X=HIT.cross,N=LITE?18:28,pos=new Float32Array((N+1)*12),geo=new T.BufferGeometry,at=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
{let w=[],l=[],ix=[];for(let i=0;i<2;i++)for(let j=0;j<=N;j++){let q=w.length/2;w.push(j/N,-1,j/N,1);l.push(i,i);if(j<N)ix.push(q,q+1,q+2,q+1,q+3,q+2)}geo.setAttribute('position',at);geo.setAttribute('uv',new T.Float32BufferAttribute(w,2));geo.setAttribute('line',new T.Float32BufferAttribute(l,1));geo.setIndex(ix)}
// head: çizginin çizilen payı, pow: parlaklık, melt: çözülme (0-1), man: kahramanın ekrandaki yeri ve boyu
const V2=()=>({value:new T.Vector2}),head=V2(),pow=V2(),melt=V2(),man={value:new T.Vector4},veil={value:X.veil},mat=new T.ShaderMaterial({...K.glsl,depthTest:false,uniforms:{tN:K.u0.tN,head,pow,melt,man,veil},
vertexShader:'attribute float line;uniform vec2 head,pow,melt;uniform vec4 man;varying vec2 u,m;varying float h,p,o;void main(){u=uv;float a=1.-step(.5,line);h=mix(head.y,head.x,a);p=mix(pow.y,pow.x,a);o=mix(melt.y,melt.x,a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);m=(gl_Position.xy/gl_Position.w-man.xy)/man.zw;}',
fragmentShader:`uniform float veil;varying vec2 u,m;varying float h,p,o;${NOISE}void main(){float s=u.x,q=min(1.,p),shown=smoothstep(h,h-.05,s),tip=exp(-max(0.,h-s)*8.)*(1.-smoothstep(.98,1.02,h)),w=pow(max(0.,sin(3.1416*s)),1.25)*mix(.62,1.,q),d=abs(u.y)/max(w,.01);
float n=ns(vec2(s*11.,u.y*1.3+4.)),worn=1.-smoothstep(n-.12,n+.16,o*1.25-.14),core=smoothstep(.34,.1,d),mid=smoothstep(.62,.2,d),rim=smoothstep(1.,.35,d);
vec3 c=vec3(1.22,1.12,1.)*core*smoothstep(.12,.75,q+tip)+vec3(1.05,.3,.04)*mid*.7+vec3(.8,.02,.05)*rim*.75;c*=1.+tip*.5+max(0.,p-1.)*.45;
float k=shown*worn*q*mix(veil,1.,smoothstep(.55,1.15,length(m)));gl_FragColor=vec4(c*k,clamp(core*.75+rim*.2,0.,1.)*k);}`})
const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=5;S.add(mesh);fxMesh.push(mesh)
const pts=()=>Array.from({length:N+1},()=>new V),line=[0,1].map(()=>({u:0,at:-9,done:-9,off:-9,seen:-1,pt:pts()})),a=new V,m=new V,b=new V,go=new V,see=new V,side=new V,face=new V,cam=new V
let warm=4,deep=0,woke=-9
// kahraman kameraya yan dururken X üst üste binmesin: yolun derinliği korunarak düzlemi kameraya döner. Arkadan ve önden bakınca yol olduğu gibi kalır
function turn(l,i){let r=hero.rotation.y;face.set(sin(r),0,cos(r));side.set(-face.z,0,face.x);cam.set(1,0,0).applyQuaternion(C.quaternion).setY(0).normalize();let d=side.dot(cam),k=Math.abs(d);b.copy(side);side.lerp(cam.multiplyScalar(d<0?-1:1),1-k*k).normalize()
if(!i||line[0].at<0){a.copy(l.pt[N>>1]).sub(P);deep=a.dot(face)}
for(let p of l.pt){a.copy(p).sub(P);let x=a.dot(b),z=a.dot(face),y=p.y;p.set(P.x,0,P.z).addScaledVector(side,x).addScaledVector(face,deep+(z-deep)*k).setY(y)}}
// yol vuruş başına bir kez örneklenir, sonra yalnız genişliği kameraya döner
function lay(i,kind){let l=line[i],[u0,u1]=X.span[i];for(let j=0;j<=N;j++){edgeWorld(kind,u0+(u1-u0)*j/N,a,m,b);l.pt[j].copy(m)}
// ağız değmede çok hızlıdır: noktalar yol boyunca eşit aralığa dizilir ki uçlar düzgün incelsin; way: hangi anda yolun neresinde olduğu
let len=[0];for(let j=1;j<=N;j++)len[j]=len[j-1]+l.pt[j].distanceTo(l.pt[j-1]);l.way=len.map(x=>x/len[N]);let old=l.pt.map(p=>p.clone());for(let j=0,q=0;j<=N;j++){let x=j/N;while(q<N-1&&l.way[q+1]<x)q++;l.pt[j].copy(old[q]).lerp(old[q+1],Math.min(1,(x-l.way[q])/Math.max(1e-5,l.way[q+1]-l.way[q])))}
for(let k=0;k<2;k++){old.forEach((p,j)=>p.copy(l.pt[j]));for(let j=1;j<N;j++)l.pt[j].copy(old[j-1]).add(old[j+1]).multiplyScalar(.25).addScaledVector(old[j],.5)}turn(l,i)}
function widen(i){let l=line[i].pt;for(let j=0;j<=N;j++){let p=l[j];go.copy(l[Math.min(N,j+1)]).sub(l[Math.max(0,j-1)]);see.copy(C.position).sub(p);go.cross(see).normalize().multiplyScalar(X.wide);let q=(i*(N+1)+j)*6;a.copy(p).sub(go).toArray(pos,q);a.copy(p).add(go).toArray(pos,q+3)}at.needsUpdate=true}
const headAt=(l,i,u)=>{let [u0,u1]=X.span[i],x=Math.max(0,Math.min(1,(u-u0)/(u1-u0)))*N,q=Math.min(N-1,x|0);return l.way[q]+(l.way[q+1]-l.way[q])*(x-q)}
K.crossed=()=>line[0].at>0&&line[0].off<0&&t-line[0].at<3 // ilk iz ekranda mı
const hot=[[1.9,1.5,1],[1.9,.5,.07],[1.6,.1,.06]]
// ikinci kesişin değdiği an: ilk iz yeniden parlar, iki izin kesiştiği noktada kısa ve küçük bir enerji parlaması, kesiş yönünde kıvılcım
K.cross=(p,dir)=>{if(!K.crossed())return;let dim=K.calm()?HIT.calm.line:1,h=Math.max(1,haste()),l=line[1];woke=t;if(l.seen!=seenStroke)start(1)
let best=1e9,x=p.clone();for(let i=2;i<N-1;i++)for(let j=2;j<N-1;j++){let d=line[0].pt[i].distanceToSquared(l.pt[j]);if(d<best){best=d;x.copy(line[0].pt[i]).lerp(l.pt[j],.5)}}
for(let [c,r,k] of [[[1.7,1.4,1.05],X.flash*.6,.8],[[1.5,.2,.07],X.flash,1]])K.flat(K.RAYS,x,c.map(v=>v*dim),{face:1,from:r*.6,to:r,life:X.flashLife*k/h,ax:[1,0,.78],ay:[0,1,0]})
go.copy(l.pt[N-3]).sub(l.pt[3]).normalize();for(let i=0,n=K.few(X.sparks);i<n;i++){let f=K.rr(4,10);K.dotFx(x,[go.x*f+K.rr(-1.3,1.3)+dir.x*2,go.y*f*.55+K.rr(-.6,2.2),go.z*f+K.rr(-1.3,1.3)+dir.z*2],hot[i%3],{life:K.rr(.16,.32),size:K.rr(.025,.045),g:12,drag:3})}
for(let i=0,n=K.few(X.embers);i<n;i++)K.dotFx(l.pt[4+(rand()*(N-8)|0)],[K.rr(-.5,.5),K.rr(.3,1.1),K.rr(-.5,.5)],hot[1+i%2],{life:K.rr(.45,.7),size:K.rr(.03,.05),g:-.4,drag:1.8,kind:1})}
function start(i){let l=line[i];l.seen=seenStroke;l.at=t;l.done=l.off=-9;l.u=0;if(!i)line[1].at=-9;lay(i,swingKind)}
fxMore.push(d=>{if(warm>0){warm--;mesh.visible=true;return}
let on=swingOn&&!resting&&rig&&!D.role&&D.gear[0].v&&holdsScythe(),i=!on?-1:swingKind==1?0:swingKind==5?1:-1,u=slash/SWING_T,h=Math.max(1,haste())
if(i>=0){let l=line[i];if(u>=X.span[i][0]&&u<.95&&l.seen!=seenStroke)start(i)
if(l.seen==seenStroke&&l.u<1&&u>=X.span[i][0]){l.u=headAt(l,i,u);if(l.u>=.999){l.u=1;l.done=t;if(i)line[0].off=line[1].off=t}}}
let A=line[0];if(A.off<0&&(t-A.at>X.hold/h||on&&swingKind!=1&&swingKind!=5&&swingKind!=3||line[1].at<A.at&&!en.length))A.off=t
let any=false,dim=K.calm()?HIT.calm.line:1;line.forEach((l,j)=>{let p=0,o=0;if(l.at>0){o=l.off<0?0:(t-l.off)*h/X.fade;if(o<1){any=true;widen(j);p=1;if(!j){if(l.done>0)p=X.low+(1-X.low)*Math.exp(-(t-l.done)*h/X.cool);if(woke>l.at){let w=(t-woke)*h;p=Math.max(p,X.low+(X.wake-X.low)*Math.min(1,w/.03))}}
if(woke>line[0].at&&line[0].at>0)p+=.6*Math.exp(-(t-woke)*h/.05);p*=(1-o*o*.6)*dim}else p=0}
let v=l.u*1.06;if(j){pow.value.y=p;head.value.y=v;melt.value.y=Math.min(1,Math.max(0,o))}else{pow.value.x=p;head.value.x=v;melt.value.x=Math.min(1,Math.max(0,o))}})
if(any){a.set(P.x,1,P.z).project(C);b.set(P.x,2.05,P.z).project(C);let y=Math.abs(b.y-a.y);man.value.set(a.x,a.y,y*.5/C.aspect,y)}mesh.visible=any})
}
