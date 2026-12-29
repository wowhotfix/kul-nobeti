// Tırpanın 2. ve 3. vuruşunun beyaz X izi: ağzın gerçek yolundan iki ince ışık çizgisi. İlki ikincisi gelene kadar yerinde kalır, X tamamlanınca ikisi birlikte söner. Tek çizimdir.
if(fxKit){
const K=fxKit,X=HIT.cross,N=LITE?18:28,pos=new Float32Array((N+1)*12),geo=new T.BufferGeometry,at=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage)
{let w=[],l=[],ix=[];for(let i=0;i<2;i++)for(let j=0;j<=N;j++){let q=w.length/2;w.push(j/N,-1,j/N,1);l.push(i,i);if(j<N)ix.push(q,q+1,q+2,q+1,q+3,q+2)}geo.setAttribute('position',at);geo.setAttribute('uv',new T.Float32BufferAttribute(w,2));geo.setAttribute('line',new T.Float32BufferAttribute(l,1));geo.setIndex(ix)}
const head={value:new T.Vector2},pow={value:new T.Vector2},flash={value:0},mat=new T.ShaderMaterial({...K.glsl,depthTest:false,uniforms:{tN:K.u0.tN,head,pow,flash},vertexShader:'attribute float line;uniform vec2 head,pow;varying vec2 u;varying float h,p;void main(){u=uv;h=line<.5?head.x:head.y;p=line<.5?pow.x:pow.y;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
fragmentShader:`uniform float flash;varying vec2 u;varying float h,p;${NOISE}void main(){float s=u.x,shown=smoothstep(h,h-.07,s),tip=exp(-max(0.,h-s)*9.)*(1.-smoothstep(.98,1.02,h)),w=pow(max(0.,sin(3.1416*s)),1.7),d=abs(u.y)/max(w,.012);
float worn=smoothstep(1.-p,1.35-p,ns(vec2(s*9.,u.y*1.5+4.))+.35),core=smoothstep(.5,.2,d),body=exp(-d*3.2)*smoothstep(1.,.75,d),k=shown*p*worn;
vec3 c=vec3(1.25,1.28,1.32)*core*(1.+flash*.5+tip*.4)+vec3(.62,.7,.82)*body*.55;gl_FragColor=vec4(c*k,clamp(core*.9+body*.35,0.,1.)*k);}`})
const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=5;S.add(mesh);fxMesh.push(mesh)
const line=[0,1].map(()=>({u:0,at:-9,off:-9,seen:-1})),pt=Array.from({length:N+1},()=>new V),a=new V,m=new V,b=new V,go=new V,see=new V,mid=new V
let warm=4
// kahraman kameraya yan dururken X üst üste binmesin: iz, dövüşün önündeki düzleme alınır ve düzlem kameraya döner. Arkadan ve önden bakınca yol olduğu gibi kalır
const side=new V,face=new V,cam=new V;let deep=0
function turn(q,i){let r=hero.rotation.y;face.set(sin(r),0,cos(r));side.set(-face.z,0,face.x);cam.set(1,0,0).applyQuaternion(C.quaternion).setY(0).normalize();let d=side.dot(cam),k=Math.abs(d),w=q.map(p=>{a.copy(p).sub(P);return[a.dot(side),p.y,a.dot(face)]});if(!i||line[0].at<0)deep=w[1][2]
side.lerp(cam.multiplyScalar(d<0?-1:1),1-k*k).normalize();q.forEach((p,j)=>p.set(P.x,0,P.z).addScaledVector(side,w[j][0]).addScaledVector(face,deep+(w[j][2]-deep)*k).setY(w[j][1]))}
// çizginin yolu: ağzın vuruşta geçtiği üç yerden yumuşak bir yay, uçları biraz uzatılmış; genişliği kameraya döner ki her açıdan okunsun
function lay(i,kind){let q=X.span[i].map(u=>{edgeWorld(kind,u,a,m,b);return m.clone()}),[A,M,B]=q,L=X.long[i];turn(q,i);M.multiplyScalar(2).addScaledVector(A,-.5).addScaledVector(B,-.5);mid.copy(A).lerp(B,.5);M.lerp(mid,1-X.bend[i]);go.copy(B).sub(A);see.copy(C.position).sub(mid);let far=go.length();go.cross(see).normalize();M.addScaledVector(go,far*X.bow*(go.y<0?-1:1)) // en az bu kadar kavis
for(let j=0;j<=N;j++){let k=-L+(1+2*L)*j/N;pt[j].set(0,0,0).addScaledVector(A,(1-k)*(1-k)).addScaledVector(M,2*k*(1-k)).addScaledVector(B,k*k)}
for(let j=0;j<=N;j++){let p=pt[j];go.copy(pt[Math.min(N,j+1)]).sub(pt[Math.max(0,j-1)]);see.copy(C.position).sub(p);go.cross(see).normalize().multiplyScalar(X.wide);let q=(i*(N+1)+j)*6;a.copy(p).sub(go).toArray(pos,q);a.copy(p).add(go).toArray(pos,q+3)}at.needsUpdate=true}
K.crossed=()=>line[0].off<0&&t-line[0].at<3 // ilk çizgi ekranda mı
K.cross=(p,dir)=>{if(!K.crossed())return;let dim=K.calm()?HIT.calm.line:1,h=Math.max(1,haste());flash.value=dim
flat2(K.RAYS,p,[1.9*dim,.12*dim,.06*dim],X.flash,X.flashLife/h);for(let i=0,n=K.few(X.sparks);i<n;i++){let s=i%2?1:-1,f=K.rr(4,9);K.dotFx(p,[-dir.z*s*f*.6-dir.x*f*.3,K.rr(-1,5),dir.x*s*f*.6-dir.z*f*.3],i%3?[1.5,1.4,1.3]:[1.9,.3,.1],{life:K.rr(.18,.34),size:K.rr(.03,.05),g:13,drag:2.5})}}
const flat2=(k,p,c,r,life)=>K.flat(k,p,c,{face:1,from:r*.7,to:r,life,ax:[1,0,.78],ay:[0,1,0]})
fxMore.push(d=>{if(warm>0){warm--;mesh.visible=true;return}
let on=swingOn&&!resting&&rig&&!D.role&&D.gear[0].v&&holdsScythe(),i=!on?-1:swingKind==1?0:swingKind==5?1:-1,u=slash/SWING_T,h=Math.max(1,haste())
if(i>=0){let l=line[i],[u0,,u1]=X.span[i];if(u>=u0&&u<.95&&l.seen!=seenStroke){l.seen=seenStroke;l.at=t;l.off=-9;l.u=0;if(!i)line[1].at=-9}
if(l.seen==seenStroke&&l.u<1&&u>=u0){lay(i,swingKind);l.u=Math.min(1,(u-u0)/(u1-u0));if(i&&l.u>=1)line[0].off=line[1].off=t+X.stay/h}}
let A=line[0];if(A.off<0&&(t-A.at>X.hold/h||on&&swingKind!=1&&swingKind!=5&&swingKind!=3||line[1].at<A.at&&!en.length))A.off=t
flash.value*=Math.exp(-d*9);let any=false,dim=K.calm()?HIT.calm.line:1;line.forEach((l,j)=>{let q=l.at<0?0:l.off<0?1:1-(t-l.off)*h/X.fade;q=Math.max(0,Math.min(1,q))*dim;if(q>0)any=true;(j?pow.value.y=q:pow.value.x=q);let v=l.u*1.08;j?head.value.y=v:head.value.x=v});mesh.visible=any})
}
