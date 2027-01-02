// Vuruş hissi ve beceri patlamaları: kılıç izi, kıvılcım, geri tepme, kısa duraklama, sarsıntı. Hasar ve hız hesapları game.js ile skills.js'te kalır.
// Bütün parçacıklar tek, bütün düzlemler (yer dalgası, çatlak, kesik, şimşek) tek çizim çağrısıdır; hareketleri ekran kartı hesaplar.
let fxKit=null,tearFx=()=>{},earthFx=()=>{};const fxMore=[],fxMesh=[],fxLast=[] // dalga.js doldurur; fxLast: darbe tepkisi gövdeye işlendikten sonra, çizimden hemen önce
if(R.isWebGLRenderer){
const DOTS=LITE?420:900,FLATS=LITE?56:96,few=n=>LITE?Math.ceil(n*.5):n
const u0={now:{value:0},hero:{value:new V},tN:{value:noiseTex},tC:{value:null},px:{value:1},calm:{value:1},foe:{value:new V(0,-99,0)},foeH:{value:1.5},area:{value:new Array(8).fill(1)}},glsl={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,uniforms:u0}
function pool(n,fields,mat){let g=new T.InstancedBufferGeometry,q=new T.PlaneGeometry(2,2),at=0,till=0;g.index=q.index;g.setAttribute('position',q.attributes.position)
let list=fields.map(([k,s])=>{let a=new T.InstancedBufferAttribute(new Float32Array(n*s).fill(k=='born'?-99:0),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a})
g.instanceCount=n;let o=new T.Mesh(g,mat);o.frustumCulled=false;o.visible=false;o.renderOrder=2;S.add(o)
return{o,add(...v){v.forEach((x,i)=>{list[i].set(Array.isArray(x)?x:[x],at*list[i].itemSize);list[i].needsUpdate=true});at=(at+1)%n;till=Math.max(till,v[0]+v[1])},tick(){o.visible=till>u0.now.value}}}
// --- parçacıklar. kind: 0 kıvılcım (hızı yönünde uzar), 1 kor, 2 duman, 3 taş, 4 kahramana akan can, 5 kılıca çekilen enerji (vel: varacağı yerin uzaklığı)
const dotMat=new T.ShaderMaterial({...glsl,vertexShader:`attribute float born,life,kind,grp;attribute vec3 at,vel,ink;attribute vec4 form;uniform float now,area[8];uniform vec3 hero;varying vec2 u;varying float dimA;varying float k,K,s;varying vec3 c;
void main(){float a=now-born;k=a/life;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}dimA=area[int(grp+.5)];u=position.xy;K=kind;c=ink;s=form.w;float g=form.y,d=max(form.z,.01),e=exp(-d*a);vec3 p=at+vel*(1.-e)/d,v=vel*e;p.y-=.5*g*a*a;v.y-=g*a;p.y=max(p.y,.09);
if(kind>3.5){float q=k*k*(3.-2.*k);p=mix(at,hero+vec3(0.,1.,0.),q)+vel*sin(k*3.1416)*.4;v=(hero-at);}
if(kind>4.5){p=at+vel*k*k;v=vel*2.;}
float z=form.x;vec4 m=viewMatrix*vec4(p,1.);
if(kind<.5||kind>3.5){vec2 w=(viewMatrix*vec4(v,0.)).xy;float l=length(w);w=l>.01?w/l:vec2(0.,1.);z*=1.-k*.7;m.xy+=w*position.y*z*(1.+min(l*.32,7.))+vec2(-w.y,w.x)*position.x*z;}
else{if(kind>2.5)z*=1.-smoothstep(.75,1.,k);else if(kind>1.5)z*=.45+k;else z*=1.-k*k;float r=kind>1.5?s*6.3+a*(s-.5)*(kind>2.5?18.:1.5):0.;m.xy+=mat2(cos(r),sin(r),-sin(r),cos(r))*position.xy*z;}
gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying vec2 u;varying float k,K,s,dimA;varying vec3 c;${NOISE}
void main(){if(K<.5||K>3.5){float a=pow(max(1.-abs(u.x),0.),1.5)*pow(max(1.-abs(u.y),0.),.7);gl_FragColor=vec4(mix(c,c+.9,a*a*.6)*a*(1.-k*k),0.);}
else if(K<1.5){float a=exp(-dot(u,u)*4.)-.018;gl_FragColor=vec4(c*max(a,0.)*(1.-k),0.);}
else if(K<2.5){float r=length(u),a=smoothstep(1.,.15,r+(ns(u*2.6+s*40.+k)-.35)*.9)*(1.-k)*(1.-k)*.6;gl_FragColor=vec4(c*a*(.75+.5*u.y),a);}
else{vec2 q=abs(u);float e=max(q.x*.9+q.y*.35,q.y*.85+q.x*.2);if(e>.72)discard;float l=.55+.6*step(u.x*.6,u.y+s-.5);gl_FragColor=vec4(c*l,1.);}if(K<2.5||K>3.5)gl_FragColor*=dimA;}`})
const dots=pool(DOTS,[['born',1],['life',1],['at',3],['vel',3],['ink',3],['kind',1],['form',4],['grp',1]],dotMat)
// alan efekti: bir becerinin çıkardığı bütün düzlem ve parçacıklar tek gruptur; çok grup üst üste binince eskiler solar (HIT.area)
let areaNow=null,areaNo=0;const areas=[]
const areaOf=fn=>(...v)=>{let was=areaNow;areaNow={s:areaNo++%7+1,end:t};u0.area.value[areaNow.s]=1;for(let i=areas.length;i--;)if(areas[i].s==areaNow.s)areas.splice(i,1);areas.push(areaNow);try{return fn(...v)}finally{areaNow=was}}
function areaTick(d){for(let i=areas.length;i--;)if(areas[i].end<=t)areas.splice(i,1);let A=HIT.area,old=areas.length-A.keep,v=u0.area.value;areas.forEach((g,i)=>{if(i<old||g.low){g.low=true;v[g.s]=Math.max(A.low,v[g.s]-(1-A.low)*d/A.fade)}})}
const rgb=(c,k=1)=>{let q=new T.Color(c);return[q.r*k,q.g*k,q.b*k]},rr=(a,b)=>a+rand()*(b-a)
function dotFx(p,v,c,{kind=0,life=.35,size=.05,g=9,drag=2,wait=0}={}){dots.add(t-epoch+wait,life,[p.x,p.y,p.z],v,c,kind,[size,g,drag,rand()],areaNow?.s||0)}
// koni biçiminde saçılma; dir verilmezse her yöne
function spray(p,n,c,{dir,wide=.7,fast=7,up=2.5,...o}={}){for(let i=0;i<few(n);i++){let a=dir?Math.atan2(dir.x,dir.z)+rr(-wide,wide):rand()*pi*2,f=fast*rr(.35,1);dotFx(p,[sin(a)*f,up*rr(-.25,1.25),cos(a)*f],c,{...o,life:(o.life||.35)*rr(.6,1.2),size:(o.size||.05)*rr(.6,1.3)})}}
// --- düzlemler. face: 0 dünyada ax/ay eksenlerine yatar, 1 kameraya döner, 2 dik durur ve kameraya döner
const RINGW=0,CRACK=1,STAR=2,CUT=3,WAVE=4,BOLT=5,VORTEX=6,BALL=7,GLOW=8,COLUMN=9,LINE=10,STREAK=11,RAYS=12,FLAME=13
const crackTex=(()=>{let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d'),seed=11,q=()=>(seed=seed*16807%2147483647)/2147483647;g.fillStyle='#000';g.fillRect(0,0,512,512);g.lineCap='round';g.lineJoin='round'
let lines=[],grow=(x,y,a,l,w)=>{let pts=[[x,y]];while(l>0){let s=9+q()*17;a+=(q()-.5)*.95;x+=cos(a)*s;y+=sin(a)*s;l-=s;pts.push([x,y]);if(w>1.6&&q()<.3)grow(x,y,a+(q()<.5?-1:1)*(.5+q()*.6),l*.6,w*.55)}lines.push([pts,w])}
for(let i=0;i<11;i++)grow(256,256,i/11*pi*2+q()*.35,150+q()*85,5.5)
for(let [blur,ink,k] of [[16,'#5a5a5a',3.2],[6,'#8a8a8a',1.7],[0,'#fff',1]]){g.shadowBlur=blur;g.shadowColor=ink;g.strokeStyle=ink;for(let [pts,w] of lines){g.globalAlpha=blur?.35:1;for(let i=1;i<pts.length;i++){g.lineWidth=w*k*(1-i/pts.length*.75);g.beginPath();g.moveTo(...pts[i-1]);g.lineTo(...pts[i]);g.stroke()}}}
return new T.CanvasTexture(c)})();u0.tC.value=crackTex
// Alan etkileri kahramanın önünü kapatmaz (gövdesinin çevresinde saydamlaşır) ve üst üste binince calm ile topluca kısılır
const flatMat=new T.ShaderMaterial({...glsl,vertexShader:`attribute float born,life,kind,grp;attribute vec3 at,vel,ink,ax,ay;attribute vec4 form;uniform float now,area[8];varying float dimA;uniform vec3 hero,foe;uniform float foeH;centroid varying vec2 u;centroid varying float k;varying float K,s,a;varying vec3 c,at3,low3,top3,low4,top4;
void main(){a=now-born;k=a/life;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}dimA=area[int(grp+.5)];u=position.xy;K=kind;c=ink;s=form.w;float z=mix(form.x,form.y,1.-pow(1.-k,3.));vec3 p=at+vel*a;vec4 m;
if(form.z<.5)m=viewMatrix*vec4(p+(ax*u.x+ay*u.y)*z,1.);
else{m=viewMatrix*vec4(p,1.);if(form.z<1.5){float r=ax.z;m.xy+=mat2(cos(r),sin(r),-sin(r),cos(r))*(u*vec2(ax.x,ay.y))*z;m.z+=.7;}else{vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;m.xyz+=vec3(1.,0.,0.)*u.x*ax.x*z+up*(kind>12.5?(u.y+1.)*(1.-exp(-a*13.)):u.y)*ay.y;}}
at3=m.xyz;if(kind>9.5&&kind<12.5){gl_Position=projectionMatrix*m;gl_Position.z=-gl_Position.w*.99;return;}low3=(viewMatrix*vec4(hero+vec3(0.,.25,0.),1.)).xyz;top3=(viewMatrix*vec4(hero+vec3(0.,1.65,0.),1.)).xyz;low4=(viewMatrix*vec4(foe+vec3(0.,.2,0.),1.)).xyz;top4=(viewMatrix*vec4(foe+vec3(0.,foeH,0.),1.)).xyz;gl_Position=projectionMatrix*m;}`,
fragmentShader:`centroid varying vec2 u;centroid varying float k;varying float K,s,a,dimA;varying vec3 c,at3,low3,top3,low4,top4;uniform sampler2D tC;uniform float calm,foeH;${NOISE}
void main(){float r=length(u),q=1.-k,e=0.,h=0.,o=0.;vec3 hot=c*1.25+.26;
if(K<.5){float w=mix(.42,.1,k);e=smoothstep(.95-w,.93,r)*smoothstep(1.,.95,r)*(.35+1.1*ns(u*9.+s*30.));h=smoothstep(.86,.95,r)*q;e*=q*sqrt(q);}
else if(K<1.5){float m=texture2D(tC,u*.5+.5).r*smoothstep(0.,.12,min(k*7.,1.)-r);e=m*(.25+q*q*q*1.6)*smoothstep(0.,.3,q);h=smoothstep(.5,1.,m)*q*q;o=smoothstep(.45,.9,m)*.85*smoothstep(0.,.4,q);}
else if(K<2.5){vec2 v=abs(u);float x=exp(-v.x*22.)*pow(max(1.-v.y,0.),2.)+exp(-v.y*22.)*pow(max(1.-v.x,0.),2.);e=(x+exp(-r*11.))*smoothstep(1.,.7,r)*q*q;h=min(1.,e);}
else if(K<3.5){float w=(1.-u.x*u.x)*q*q;e=smoothstep(w,w*.1,abs(u.y))*step(.004,w);h=smoothstep(w*.5,0.,abs(u.y));}
else if(K<4.5){float d=length(u-vec2(0.,-.62));e=smoothstep(1.42,1.36,d)*smoothstep(.62+.5*abs(u.x),1.38,d)*smoothstep(1.,.62,abs(u.x))*(.5+.8*ns(vec2(u.x*14.+s*9.,d*5.-a*22.)));h=smoothstep(1.26,1.37,d)*e;e*=smoothstep(0.,.35,q);}
else if(K<5.5){float f=floor(a*22.)+s*31.,b=smoothstep(-1.,-.5,u.y),x=((ns(vec2(u.y*4.+f*3.1,f))-.5)*.8+(ns(vec2(u.y*13.,f*2.3))-.5)*.35)*b,d=abs(u.x-x);e=(exp(-d*30.)+exp(-d*6.)*.3)*smoothstep(1.,.7,abs(u.x))*smoothstep(1.,.9,u.y)*(.55+.45*ns(vec2(f*7.,1.)))*sqrt(q);h=exp(-d*34.);}
else if(K<6.5){float g=atan(u.y,u.x),v=sin(g*3.+r*9.-a*17.)*.5+.5;e=pow(v,7.)*.8*smoothstep(.12,.5,r)*smoothstep(1.,.72,r)*(.35+ns(u*8.-a*3.))*smoothstep(0.,.35,q)*smoothstep(0.,.1,k);h=e*.35;}
else if(K<7.5){float n=ns(u*2.6+s*50.-vec2(0.,a*2.))*.65+ns(u*7.+s*20.)*.35,b=smoothstep(1.,.3,r+(n-.4)*1.05);float f=smoothstep(.55,0.,k+r*.25-n*.18);e=b*f;h=f*f*b;float w=mix(.3,1.,smoothstep(.1,.75,r));e*=w;h*=w;o=b*smoothstep(0.,.55,q)*.5*w;}
else if(K<8.5){e=max(exp(-r*r*4.2)-.02,0.)*q*mix(.4,1.,smoothstep(0.,.5,r));}
else if(K>12.5){float y=u.y*.5+.5,wv=(ns(vec2(y*1.9-a*5.,s*50.))-.5)*(.25+1.2*y)+(ns(vec2(y*5.5-a*9.,s*70.))-.5)*.5*y,sx=u.x+wv,rise=(.22+1.*ns(vec2(sx*1.9+s*40.,a*3.2+s*9.)))*(1.-sx*sx*.75),n=ns(vec2(sx*3.1+s*9.,y*2.2-a*6.5))*.6+ns(vec2(sx*8.+s*30.,y*4.6-a*11.))*.4;
float f=(1.-y/max(rise,.05))*.8+(n-.5)*1.6-k*.7,bits=(ns(vec2(sx*6.+s*60.,y*5.-a*7.5))-.74)*3.*smoothstep(1.,.5,abs(u.x))*(1.-k*.6);f=max(f,bits);float lim=smoothstep(1.,.62,abs(u.x))*smoothstep(1.,.78,y);
e=smoothstep(.0,.2,f)*lim*smoothstep(0.,.05+.3*u.x*u.x,y)*sqrt(q)*(.4+.6*smoothstep(.08,.6,f));h=smoothstep(.35,.95,f)*q*1.4*(1.-y*.7);o=smoothstep(.05,.4,f)*.6*q*lim*smoothstep(0.,.12,y);}
else if(K>11.5){float g=atan(u.y,u.x),y=ns(vec2(g*3.2+s*20.,s*7.))*.7+ns(vec2(g*9.+s*50.,3.))*.5;e=(exp(-r*7.)*1.5+pow(y,2.5)*exp(-r*3.4)*1.3)*smoothstep(1.,.55,r)*q*q;h=exp(-r*9.);}
else if(K>10.5){float d=abs(u.y);e=(exp(-d*26.)+exp(-d*7.)*.22)*pow(1.-u.x*u.x,3.)*q*q*(.7+.3*ns(vec2(u.x*20.+s*9.,1.)));h=exp(-d*30.)*(1.-abs(u.x));}
else if(K>9.5){float w=mix(1.,.15,k)*(1.-u.x*u.x*.8),n=ns(vec2(u.x*26.+s*40.,s*9.));e=smoothstep(w,w*.45,abs(u.y))*smoothstep(k*1.5-.62,k*1.5-.5,n);h=e;}
else{float y=u.y*.5+.5,n=ns(vec2(u.x*3.+s*9.,y*5.-a*5.))*.65+ns(vec2(u.x*8.,y*10.-a*9.))*.35;e=smoothstep(.95,.1,abs(u.x)*(1.1+y*.5)+n*.75)*pow(1.-y,.8)*smoothstep(0.,.06,y)*q*1.6;h=e*e*.45;}
if(K<2.5||K>5.5&&K<9.5||K>12.5){vec2 f=at3.xy/-at3.z,b=low3.xy/-low3.z,g=top3.xy/-top3.z-b;float d=length(f-b-g*clamp(dot(f-b,g)/dot(g,g),0.,1.))*-low3.z,w=mix(.25,1.,smoothstep(.28,.7,d));b=low4.xy/-low4.z;g=top4.xy/-top4.z-b;d=length(f-b-g*clamp(dot(f-b,g)/max(dot(g,g),1e-6),0.,1.))*-low4.z/max(1.,foeH*.6);w*=mix(.4,1.,smoothstep(.25,.65,d));e*=w*calm;o*=w;}
gl_FragColor=vec4(mix(c,hot,clamp(h,0.,1.)*.7)*e,clamp(o,0.,1.))*dimA;}`})
const flats=pool(FLATS,[['born',1],['life',1],['at',3],['vel',3],['ink',3],['kind',1],['form',4],['ax',3],['ay',3],['grp',1]],flatMat)
const X1=[1,0,0],Z1=[0,0,1]
// Geniş etkilerin ekranı ne kadar aydınlattığı; turuncu ve kırmızılar ayrıca %40 kısıktır
const HEAVY={[RINGW]:.25,[CRACK]:.3,[STAR]:.15,[VORTEX]:.4,[BALL]:1,[GLOW]:.7,[COLUMN]:.5};let glare=0
function flat(kind,p,c,{life=.4,from=.3,to=1,face=0,ax=X1,ay=Z1,vel=[0,0,0],wait=0,full=false}={}){if(!full&&HEAVY[kind]){if(c[0]>c[2])c=c.map(x=>x*.6);glare+=HEAVY[kind]*to*to*Math.max(...c)/22}
flats.add(t-epoch+wait,life,[p.x,p.y,p.z],vel,c,kind,[from,to,face,rand()],ax,ay,areaNow?.s||0);if(areaNow)areaNow.end=Math.max(areaNow.end,t+wait+life)}
const onGround=(p,y=.13)=>new V(p.x,y,p.z),spun=()=>{let a=rand()*6.3;return{ax:[cos(a),0,sin(a)],ay:[-sin(a),0,cos(a)]}}
const ringFx=(p,c,r,life=.4,o={})=>flat(RINGW,onGround(p),c,{from:r*.25,to:r,life,...o}),starFx=(p,c,r,life=.16,turn=rand(),wait=0)=>flat(STAR,p,c,{from:r,to:r*1.15,life,wait,face:1,ax:[1,0,turn],ay:[0,1,0]})
const ballFx=(p,c,r,life=.55,o={})=>flat(BALL,p,c,{from:r*.45,to:r,life,face:1,ax:[1,0,rand()*6],ay:[0,1,0],...o})
const crackFx=(p,c,r,life=HIT.crack,o={})=>flat(CRACK,onGround(p,.11),c,{from:r,to:r,life:Math.min(life,HIT.crack-Math.min(.1,o.wait||0)),...spun(),...o}),glowFx=(p,c,r,life=.5,o={})=>flat(GLOW,onGround(p,.12),c,{from:r*.8,to:r,life,...o})
let epoch=0 // zaman küçük sayılarla gönderilir, uzun oyunda da akıcı kalır
// --- bilgisayarda patlamanın çevreye vurduğu ışık
const blast=LITE?null:new T.PointLight(0xffffff,0,13,1.6);if(blast)S.add(blast);let blastAt=-9,blastLen=1,blastPow=0
let blastGo=null
function lightUp(p,c,pow,len=.35,go=null,y=3){if(!blast)return;blastGo=go;blast.color.set(c);blast.position.set(p.x,y,p.z);blastAt=t;blastLen=len;blastPow=pow*.6*(calm()?HIT.calm.light:1)}
// --- duraksama: yalnız vuran kahramanın ve vurulan düşmanın görüntüsü kısa süre durur; oyun zamanı, petler ve bekleme süreleri akar
let slowFlow=0,debt=0,stopOn=true
timeFlow=dt=>{if(slowFlow>0){slowFlow-=dt;debt+=dt*.65;return dt*.35}let back=Math.min(debt,dt*.28);debt-=back;return dt+back}
const holdFor=s=>stopOn?s/Math.max(1,haste()):0
function stop(s){strikeHold=Math.max(strikeHold,holdFor(s))} // aynı anda çok hedef vurulsa da birikmez
// --- kamera tepkisi: tek ve yönlü bir itme, 80-140 ms'de tamamen söner. Düz vuruşta, pet vuruşunda ve AFK'da yoktur; yazılar ve düğmeler hiç oynamaz
let push=null
const calm=()=>feels('calm')
function quakeCam(a,dir,len,zoom=0){if(afk||!feels('shk'))return;a=Math.min(.6,a)*(calm()?HIT.calm.cam:1);let now=performance.now(),old=push&&now-push.at<push.len?push.a*(1-(now-push.at)/push.len):0;if(a<old)return
push={a,zoom:zoom*(calm()?HIT.calm.cam:1),at:now,len:len*1000||80+60*Math.min(1,a/.4),x:dir?dir.x*.5:0,y:dir?-.25:-.6,z:dir?dir.z*.5:0}}
function buzz(ms){if(!afk&&feels('vib')&&navigator.vibrate&&LITE)try{navigator.vibrate(ms)}catch{}}
shakeView=()=>{if(!push)return;let x=(performance.now()-push.at)/push.len;if(x>=1){push=null;return}
let y=(x-.2)/.8,env=x<.2?ease(x/.2):(1-y)**2*cos(y*2.6),k=push.a*radius/14*env;if(push.zoom)C.position.lerp(tmpV.copy(P).setY(1),push.zoom*Math.max(0,env));C.position.x+=push.x*k;C.position.y+=push.y*k;C.position.z+=push.z*k;C.updateMatrixWorld()}
// --- düşman tepkisi: yalnız görüntüde geri itilir, yaylanır ve bir an beyaz parlar; yeri ve saldırısı değişmez
const hotMats=new WeakMap,hotOf=(m,k)=>{let q=hotMats.get(m);if(!q)hotMats.set(m,q=[]);return q[k]??=(()=>{let h=m.clone();h.emissive.set(0xffc58a);h.emissiveIntensity=[.07,.04,.16,.09][k];return h})()}
// side: gövdenin savrulduğu yan (+1 kahramanın solu), down: yukarıdan ezilme, hold: donma süresi (sn)
const SIDE={0:1,6:1,7:0,1:-1,5:1,4:0,2:0},bulk=e=>e.b?.22:e.mini||e.kind=='dragon'?.55:e.scale.x<.85?1.1:1
function blowWay(dir,kind){let s=SIDE[kind]??0,a=hero.rotation.y,x=cos(a)*s,z=-sin(a)*s;return s?new V(dir.x*.45+x,0,dir.z*.45+z).normalize():dir}
// lv: 0 hafif, 1 orta, 2 ağır. Yön darbenin geldiği yandan, küçük pay rastgeledir; yukarıdan gelen darbe (down) dizleri çökertir
function kick(e,dir,a,hold=0,kind=-1){let heavy=kind==2,way=blowWay(dir,heavy&&hitting!=6?-1:kind),down=kind==2||kind==4?1:0,lv=heavy||a>=.9?2:a>=.8||kind==5&&a>.3?1:0,turn=rr(-.2,.2),c=cos(turn),n=sin(turn),f=e.foot
e.kick={x:way.x*c-way.z*n,z:way.x*n+way.z*c,side:heavy?(e.lastSide=-(e.lastSide||1)):SIDE[kind]||0,down,a:heavy?bulk(e):Math.min(1.1,a)*bulk(e),lv,deg:STAG.deg[lv]*(a<.3?.4:1)*rr(.86,1.1)*(e.b?.3:bulk(e)<.6?.6:1),at:t,hold,shown:heavy,heavy,legs:e.rig?null:e.legs?.map(o=>o.rotation.x),fx:f?f.kx:0,fz:f?f.kz:0,foot:rand()<.5?0:1}}
// Sendeleme: gövde ayaktan yatmaz. Tepki kalça, bel ve göğse dağılır, baş gecikir, dizler yükü karşılar, ağır darbede ayaklar sırayla geri basar.
// deg: gövdenin toplam eğimi (derece), time: süre (sn), turn: göğsün dönmesi (derece), knee: dizlerin kırılması (radyan)
const STAG={deg:[8,14.5,27],time:[.17,.26,.42],turn:[4,10,15],knee:[.1,.2,.42],settle:.24}
const bendAx=new V,twistQ=new T.Quaternion,HUMAN=[['hips',.18],['spine',.36],['chest',.46]],BEAST=[['Body',.55],['Neck',.35]]
const stagOf=o=>o.stag??={x:0,z:0,hx:0,hz:0,tw:0,kn:0,on:false}
// zaman içinde tepki: hızlı yükselir, yumuşak iner, ağır darbede sonunda çok az öne tartılır; taşma ve sallanma yok
function stagEnv(q,late=0){let a=t-q.at,u=Math.min(a,q.hold)*.45+Math.max(0,a-q.hold)-late,T1=(q.time||STAG.time[q.lv]),p=T1*.24;if(u<=0)return 0;if(u<p)return sin(u/p*pi/2);if(u<T1)return 1-ease((u-p)/(T1-p));return q.lv==2&&u<T1+STAG.settle?-.1*sin(pi*(u-T1)/STAG.settle):0}
const stagOver=q=>t-q.at>q.hold+(q.time||STAG.time[q.lv])+(q.lv==2?STAG.settle:.06)
// hedef değere hızla ama kesintisiz yaklaşır: üst üste darbede açı birikmez, duruş sıçramaz
function stagStep(s,q,yawNow,d){let k=1-Math.exp(-d*34),A=0,H=0,W=0,N=0,lx=0,lz=0;if(q){let c=cos(yawNow),n=sin(yawNow);lx=q.x*c-q.z*n;lz=q.x*n+q.z*c;let v=stagEnv(q),r=q.deg*D2R*(q.down?.78:1);A=r*v;H=r*(stagEnv(q,.05)*.75-v*.5);W=STAG.turn[q.lv]*D2R*(q.deg/STAG.deg[q.lv])*(q.side||(q.foot?.35:-.35))*stagEnv(q,.012);N=STAG.knee[q.lv]*(q.down?1.35:1)*Math.min(1,q.deg/STAG.deg[q.lv])*Math.max(0,stagEnv(q,.03))}
s.x+=(lx*A-s.x)*k;s.z+=(lz*A-s.z)*k;s.hx+=(lx*H-s.hx)*k;s.hz+=(lz*H-s.hz)*k;s.tw+=(W-s.tw)*k;s.kn+=(N-s.kn)*k;return s.on=!!q||Math.abs(s.x)+Math.abs(s.z)+Math.abs(s.tw)+s.kn>.004}
const boneBack=[];let boneN=0
function turnBone(o,x,y,z){if(!o)return;let r=boneBack[boneN]??={o:null,q:new T.Quaternion};r.o=o;r.q.copy(o.quaternion);boneN++;let l=Math.hypot(x,y,z);if(l>1e-4)o.quaternion.premultiply(twistQ.setFromAxisAngle(bendAx.set(x/l,y/l,z/l),l))}
// s.z>0: kahramandan öteye (öne bakan yüzün tersine değil, kendi önüne) eğim; eksen (z,0,-x)
function stagPose(rig,s,feet){let b=rig.b,list=b.hips?HUMAN:BEAST,far=b.hips?1:.6;for(let [n,w] of list)turnBone(b[n],s.z*w*far,n=='hips'?0:-s.tw*.5,-s.x*w*far)
turnBone(b.head||b.Head,s.hz,s.tw*.45,-s.hx);if(!b.hips)return
let up=s.tw*.8;turnBone(b['upperarm.l'],s.z*.5,0,-s.x*.4+Math.abs(s.x)*.2+Math.abs(s.z)*.25+up*.3);turnBone(b['upperarm.r'],s.z*.5,0,-s.x*.4-Math.abs(s.x)*.2-Math.abs(s.z)*.25+up*.3)
for(let i=0;i<2;i++){let n=i?'.r':'.l',f=feet?feet[i]:null,k=s.kn+(f?f[2]:0);turnBone(b['upperleg'+n],-k-s.z*.18-(f?f[1]:0),0,s.x*.18+(f?f[0]:0));turnBone(b['lowerleg'+n],k*2,0,0);turnBone(b['foot'+n],-k+(f?f[1]:0),0,f?-f[0]:0)}}
// adımlar: gövde geri kayarken önce bir ayak kalkıp arkaya basar, sonra öteki yetişir; yerde kalan ayak olduğu yerde durur
const stepFeet2=[[0,0,0],[0,0,0]]
function stagFeet(e,q,yawNow){let f=e.foot;if(!f||!q||q.lv<1||e.b)return null;let dx=f.kx-q.fx,dz=f.kz-q.fz,X=dx*q.x+dz*q.z,D=q.lv==2?HIT.heavy.foe.push:(q.push||HIT.light.push)*1.6;if(X<.01)return null
let u=(t-q.at-q.hold)/(q.time||STAG.time[q.lv]),leg=.56*e.rig.root.scale.y*e.scale.y,c=cos(yawNow),n=sin(yawNow),lx=q.x*c-q.z*n,lz=q.x*n+q.z*c;if(u>1.05)return null
for(let i=0;i<2;i++){let first=i==q.foot,w=clamp01(first?(u+.02)/.46:(u-.42)/.5),at=ease(w)*(D+(first?.08:0)*(1-clamp01((u-.8)/.25))),r=Math.max(-.6,Math.min(.6,(X-at)/leg))*(1-clamp01((u-.9)/.15)),o=stepFeet2[i];o[0]=-lx*r;o[1]=-lz*r;o[2]=sin(pi*w)*(q.lv==2?.5:.3)}return stepFeet2}
globalThis.feelSwitch=(k,v)=>k=='stop'?stopOn=v:trailShow=v
globalThis.foeHeld=e=>e.kick&&t-e.kick.at<e.kick.hold
let corpses=[],stagAt=0
function reactions(){let undo=[],now=performance.now(),d=Math.max(0,Math.min(.1,t-stagAt));stagAt=t;boneN=0
for(let e of en){let q=e.kick;if(q&&stagOver(q))q=e.kick=null;let s=e.stag;if(!q&&!s?.on)continue;s=stagOf(e);let y=e.rotation.y;if(!stagStep(s,q,y,d)&&!q){s.x=s.z=s.hx=s.hz=s.tw=s.kn=0;continue}
let p=e.position,a=q?t-q.at:9,x0=p.x,y0=p.y,z0=p.z,rx=e.rotation.x,rz=e.rotation.z
if(q){let shiver=e.b?sin(now*.09)*HIT.heavy.boss.shake*(q.heavy?1:.45)*(1-clamp01(a/.3)):a<q.hold?sin(now*.09)*.018*Math.min(1,q.a):0;p.x+=q.z*shiver;p.z-=q.x*shiver}
if(e.rig){if(e.position.distanceToSquared(P)<196){stagPose(e.rig,s,stagFeet(e,q,y));let b=e.rig.b;if(b.hips)p.y-=.5*(1-cos(s.kn))*e.rig.root.scale.y*e.scale.y}}
else{e.rotation.order='YXZ';e.rotation.x=s.z*.62;e.rotation.z=-s.x*.62;e.rotation.y=y-s.tw;p.y-=s.kn*.12;if(q?.legs&&a<q.hold)e.legs.forEach((o,i)=>o.rotation.x=q.legs[i])}
let mats=null;if(q&&!q.heavy&&!q.pale&&(a<.036||!q.shown)){q.shown=true;mats=[];e.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){mats.push([o,o.material]);o.material=hotOf(o.material,(a<.022&&!calm()?2:0)+(e.b||calm()?1:0))}})}
undo.push(()=>{p.set(x0,y0,z0);if(!e.rig){e.rotation.order='XYZ';e.rotation.set(rx,y,rz)}if(mats)for(let [o,m] of mats)o.material=m})}
// ölen gövde darbenin tepkisini düşüşe taşır, düşerken söner
for(let f of fallen)if(f.stag?.on){if(f.wait>0)f.q&&stagStep(f.stag,f.q,f.yaw0,d);else stagStep(f.stag,null,0,d*.35);stagPose(f.rig,f.stag,null)}
if(boneN)undo.push(()=>{while(boneN){let r=boneBack[--boneN];r.o.quaternion.copy(r.q)}})
return undo}
// --- kılıç izi: kılıcın kabzası ve ucu her karede ölçülür, kareler arası aynı duruş hesabıyla doldurulur; şerit tek ağdır, bellek yeniden ayrılmaz
// şeridin dış kenarı kılıcın ucunu aşar (OUT): uçta ince parlak kenar, dışında yumuşak ışıma, içeride akış boyunca uzayan enerji çizgileri; kuyruk uca doğru incelir
const TRAIL=128,OUT=.14,trailMat=new T.ShaderMaterial({...glsl,uniforms:{now:u0.now,tN:u0.tN,ink:{value:new V},rim:{value:new V},core:{value:new V},life:{value:.12},rich:{value:0}},vertexShader:'attribute vec3 mark;uniform float now,life;centroid varying vec3 u;centroid varying float k,pw;void main(){u=vec3(uv,mark.z);k=clamp((now-mark.x)/life,0.,1.);pw=mark.y;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
fragmentShader:`centroid varying vec3 u;centroid varying float k,pw;uniform vec3 ink,rim,core;uniform float rich;${NOISE}
void main(){float v=u.y,e=1./(1.+${.14}),q=max(0.,1.-k),s=u.z,z=v/e+(ns(vec2(s*2.6,3.))-.5)*.09*rich*(.4+k);
float wob=(ns(vec2(s*1.6,v*3.))-.5)*.1*rich,lo=mix(.97,mix(.05,.93,pow(k,1.15))+wob+(1.-pw)*.35,smoothstep(0.,1.5,s)),body=smoothstep(lo,lo+.3,z)*smoothstep(1.02,.97,z);
float n1=ns(vec2(s*.9+3.,(z+wob)*17.)),n2=ns(vec2(s*2.2,(z+wob)*38.+9.)),str=smoothstep(.35,.85,n1*.65+n2*.35);
float line=smoothstep(.9,.975,z)*smoothstep(1.03,.985,z),halo=exp(-abs(z-1.)*15.)*.35*smoothstep(1.,.93,v),fil=smoothstep(.62,.8,n2)*body*.7;
body*=mix(1.,smoothstep(k*1.25-.3,k*1.25,n1*.6+n2*.4+.12),rich);float heat=clamp(body*(.25+str*.9)*mix(.5,1.3,z)*q,0.,1.);vec3 c=mix(ink*.55,mix(ink,core,smoothstep(.35,.9,heat)),smoothstep(.0,.55,heat));
float b=body*mix(.32,.25+1.1*str,rich);float shred=smoothstep(.56,.72,ns(vec2(s*3.2,z*9.+40.)))*smoothstep(1.13,1.,z)*smoothstep(.96,1.02,z)*rich;vec3 o=c*b*q+ink*shred*q*.9+core*line*mix(1.25,.95,rich)*sqrt(q)+rim*halo*q+core*fil*q*rich*.35;
gl_FragColor=vec4(o*pw,clamp((b*mix(.32,.95,rich)+line*.4)*sqrt(q)*pw,0.,.95));}`})
const tPos=new Float32Array(TRAIL*6),tMark=new Float32Array(TRAIL*6),tGeo=new T.BufferGeometry,trailAt=(k,n)=>{let a=new T.BufferAttribute(k,n);a.setUsage(T.DynamicDrawUsage);return a}
{let uv=[],ix=[];for(let i=0;i<TRAIL;i++){uv.push(0,0,0,1);if(i<TRAIL-1){let q=i*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}tGeo.setAttribute('position',trailAt(tPos,3));tGeo.setAttribute('mark',trailAt(tMark,3));tGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));tGeo.setIndex(ix)}
const trailOn=new T.Mesh(tGeo,trailMat);trailOn.frustumCulled=false;trailOn.visible=false;trailOn.renderOrder=3;S.add(trailOn)
// vuruşa göre savurma sesi: [perde, yükseklik, alttaki pes hava katmanı]. Yandan gelen ince ve kısa, yukarıdan inen pes ve uzundur
const VOICE={0:[1,1,0],1:[1.1,.92,0],5:[.93,1.05,.14],2:[.84,1.1,.26],4:[.78,1.1,.3],6:[.92,1.05,.2],7:[.8,1.1,.25]}
let trailN=0,trailU=9,trailNo=0,trailT=0,trailShow=true,whoosh=''
const hiltW=new V,tipW=new V,hiltA=new V,tipA=new V,trailPose=swordPose()
// kabza ve uç, dünyada
function bladeEnds(){if(holdsScythe()){let l=scythe.userData.edge,q=scythe.userData.ends??=[l[0],l.at(-1)].sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));scythe.localToWorld(hiltW.set(...q[0],0));scythe.localToWorld(tipW.set(...q[1],0));return}
let o=Object.values(BLADES).find(b=>b.o?.visible)?.o||rig.blade?.children[0],top=1;if(o){let g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();top=g.boundingBox.max.y*(o.parent==rig.hand?o.scale.y:1)+(o.parent==rig.hand?o.position.y:0)}
rig.hand.localToWorld(hiltW.set(0,top*.28,0));rig.hand.localToWorld(tipW.set(0,top,0))}
// u anında kılıcın hesaplanan yeri (gövde ölçüsünde tutulan boylarla)
let hiltL=.3,tipL=1;const handA=new V
function pathAt(u){strokePose(swingKind,u,trailPose,true);torsoOf(trailPose);hiltA.copy(pH).addScaledVector(trailPose.dir,hiltL);tipA.copy(pH).addScaledVector(trailPose.dir,tipL);rig.root.localToWorld(hiltA);rig.root.localToWorld(tipA);rig.root.localToWorld(handA.copy(pH))}
function trailPut(h,q,born,pow){if(trailN==TRAIL){tPos.copyWithin(0,6);tMark.copyWithin(0,6);trailN--}let i=trailN++;h.toArray(tPos,i*6);tmpV.copy(q).sub(h).multiplyScalar(OUT).add(q).toArray(tPos,i*6+3);if(i&&pow>0)trailS+=q.distanceTo(trailTip);trailTip.copy(q);tMark[i*6]=tMark[i*6+3]=born;tMark[i*6+1]=tMark[i*6+4]=pow;tMark[i*6+2]=tMark[i*6+5]=trailS}
let trailS=0;const trailTip=new V
const EDGE={T0:[.42,.68,1.15],T1:[1.5,.5,.1],T2:[1.7,.16,.06]},edgeInk=()=>rage>0?[1.7,.26,.04]:EDGE[D.gear[0].set]||(D.gear[0].r>1?rgb(inkOf(D.gear[0]),1.1):[.95,.8,.55])
// normal silah gümüş-beyaz, takım silahı kendi renginde, nara sürerken kor; el alanı olan silahlar (ateş, buz, zehir) için renkler hazır
const ELEMENT={fire:[1.7,.4,.06],ice:[.4,.95,1.6],poison:[.15,1.3,.45]},trailColor=()=>rage>0?ELEMENT.fire:ELEMENT[D.gear[0].el]||EDGE[D.gear[0].set]||[.95,1,1.12]
function swingFx(kind,big){if(!rig||D.role||!D.gear[0].v)return
let k=TRAILS[kind],c=trailColor(),u=trailMat.uniforms;if(k&&!(k==TRAILS[0]&&(rage>0||D.gear[0].el))){trailInk.set(...k.ink);u.rim.value.set(...k.rim);u.core.value.set(...k.core)}else{k=k||TRAILS.old;trailInk.set(...c).multiplyScalar(big?1.3:1);u.rim.value.set(...c);u.core.value.set(...c).multiplyScalar(.8).addScalar(.35)}
if(u.life.value!=k.life)trailN=0;u.life.value=k.life;u.rich.value=k.rich;trailWide=k.wide||0;trailSpark=k.spark}
// normal vuruşta kısa çelik-beyaz, kombo sonunda biraz daha uzun, Deprem'de altın, Kılıç Dalgası'nda beyaz merkezli kızıl-altın. wide: şerit ele doğru ne kadar uzar
const TRAILS={0:{ink:[.5,.58,.7],rim:[.45,.6,.85],core:[1.15,1.2,1.3],life:.13,rich:.25,spark:.25},2:{ink:[.75,.72,.68],rim:[.9,.6,.3],core:[1.3,1.25,1.2],life:.19,rich:.5,spark:.5},
q:{ink:[1.35,.42,.03],rim:[1,.3,.03],core:[1.5,1.05,.35],life:.3,rich:1,wide:.5,spark:1.6},4:{ink:[1.4,.17,.012],rim:[.5,.16,.75],core:[1.6,1.02,.4],life:.36,rich:1,wide:.6,spark:2.4},old:{life:.13,rich:.25,spark:.25}};TRAILS[1]=TRAILS[5]=TRAILS[0]
let trailWide=0,trailSpark=0,sparkAt=0
const trailInk=new V,trailDir=new V,seen=[],arcP=new V,arcQ=new V,arcAt=new V
// b'den c'ye: aradaki yol, vuruşun kendi duruş hesabından gelir; iki uçta ölçülen gerçek yere oturacak kadar düzeltilir. Böylece az karede bile köşe kalmaz
const tipK=[0,1,0],ez=new V,ends4=[0,1,2,3].map(()=>new V)
function tipBasis(){let o=nowPose;rig.root.worldToLocal(arcP.copy(tipW)).sub(rig.root.worldToLocal(arcQ.copy(xb)));ez.crossVectors(o.dir,o.edge).normalize();tipK[0]=arcP.dot(o.dir);tipK[1]=arcP.dot(o.edge);tipK[2]=arcP.dot(ez)}
function pathTip(u){strokePose(swingKind,u,trailPose,true);torsoOf(trailPose);let o=trailPose;ez.crossVectors(o.dir,o.edge).normalize();rig.root.localToWorld(tipA.copy(pH).addScaledVector(o.dir,tipK[0]).addScaledVector(o.edge,tipK[1]).addScaledVector(ez,tipK[2]));rig.root.localToWorld(handA.copy(pH))}
function pathFit(b,c){let [t0,h0,t1,h1]=ends4;pathTip(b.u);t0.copy(b.tip).sub(tipA);h0.copy(b.hand).sub(handA);pathTip(c.u);t1.copy(c.tip).sub(tipA);h1.copy(c.hand).sub(handA)}
function pathTo(b,c,q){pathTip(b.u+(c.u-b.u)*q);let [t0,h0,t1,h1]=ends4;tipA.addScaledVector(t0,1-q).addScaledVector(t1,q);handA.addScaledVector(h0,1-q).addScaledVector(h1,q)}
function trailArc(b,c){if(c.u<=.2)return;pathFit(b,c);let n=Math.min(16,Math.ceil(b.tip.distanceTo(c.tip)/.1)+(c.u-b.u>.03?4:1)),span=Math.max(1e-4,(c.u-b.u)*SWING_T);arcAt.copy(b.tip);if(b.tip.distanceTo(trailTip)>.02){trailPut(b.tip,b.tip,c.T-c.d,0);trailS=0}
for(let i=1;i<=n;i++){let q=i/n;pathTo(b,c,q);let fast=tipA.distanceTo(arcAt)/(span/n),w=ease((fast-6)/13),turned=arcQ.copy(tipA).sub(arcAt).normalize()
if(turned.dot(trailDir)<.3&&trailS>0){w=0;trailS=0}trailDir.lerp(turned,.6) // ağız yön değiştirince eski iz kesilir, yenisi sıfırdan açılır
hiltA.copy(tipA).lerp(handA,holdsScythe()?trailWide*.72||.42:trailWide||.8) // dev kılıçta iz namlunun uç yarısının süpürdüğü geniş şerittir
// savrulma yönünde kopan parçacıklar
if(w>.3&&(sparkAt+=tipA.distanceTo(arcAt)*trailSpark*(LITE?.5:1))>.5){sparkAt=0;{let v=arcQ.multiplyScalar(Math.min(9,fast*.22)),k=trailMat.uniforms.core.value;dotFx(tipA,[v.x+rr(-1,1),v.y+rr(-.5,1.2),v.z+rr(-1,1)],trailWide?[1.9,rr(.5,1.1),.1]:[k.x*.8,k.y*.8,k.z*.8],{life:rr(.18,.4)*(trailWide?1.5:1),size:rr(.025,.045),g:7,drag:2.2})}}
trailPut(hiltA,tipA,c.T-c.d*(1-q),w);arcAt.copy(tipA)}}
function trailTick(d){let live=swingOn&&!resting&&swingKind!=3&&rig&&!D.role&&D.gear[0].v,u=live?slash/SWING_T:9
if(whoosh&&(!live||u>.22)){let v=VOICE[swingKind]||VOICE[0],q=Math.min(1.3,haste()**.4)*(beatNow().slow>1?.88:1)*v[0];play(whoosh,.05,v[1],q);if(v[2]&&!afk)play('dash',0,v[2],.55*q,{});whoosh=''} // savurma sesi kılıç hızlanınca çıkar
if(live&&trailShow&&u<.9){hero.updateMatrixWorld(true);bladeEnds();let k=rig.root.getWorldScale(tmpV).y,fresh=trailNo!=seenStroke||trailU>u;rig.b.hand_r.getWorldPosition(xb);hiltL=hiltW.distanceTo(xb)/k;tipL=tipW.distanceTo(xb)/k
let T=u0.now.value;if(fresh){if(trailN){hiltA.fromArray(tPos,(trailN-1)*6);tipA.fromArray(tPos,(trailN-1)*6+3);trailPut(hiltA,tipA,T,0)}trailPut(tipW,tipW,T,0);trailS=0;trailNo=seenStroke;trailU=u;seen.length=0}
if(!seen.length||u>trailU){seen.push({tip:tipW.clone(),hand:xb.clone(),u,T,d});if(seen.length>2)seen.shift();trailU=u
if(seen.length>1){tipBasis();trailArc(seen.at(-2),seen.at(-1))}}}
let on=trailN>1&&u0.now.value-tMark[(trailN-1)*6]<trailMat.uniforms.life.value;trailOn.visible=on;if(!on){trailN=0;return}
trailMat.uniforms.ink.value.copy(trailInk);tGeo.setDrawRange(0,(trailN-1)*6);tGeo.attributes.position.needsUpdate=tGeo.attributes.mark.needsUpdate=true}
// --- isabet
let lastKind='',quiet=false,blows=0,hitting=-1,blowAt=-9
const dirTo=e=>{let v=e.position.clone().sub(P);v.y=0;return v.lengthSq()<.001?new V(sin(hero.rotation.y),0,cos(hero.rotation.y)):v.normalize()}
const midOf=(e,dir)=>new V(e.position.x-dir.x*.35,(e.b?1.35:.85)*Math.max(1,e.scale.y*.85),e.position.z-dir.z*.35)
// Kılıcın hedefin gövdesine değdiği nokta: değme anındaki kılıç duruşundan bulunur, gövdenin yüzeyine çekilir
const touchBlade=[0,1,2].map(()=>[new V,new V,new V]);let touchT=-1
const SWEEP=[.34,.37,.4]
function contactOf(e,dir){let big=Math.max(1,e.scale.y*.85),r=(e.b?.6:.36)*big,h=(e.b?1.35:.85)*big,p=new V(-dir.x*r,h,-dir.z*r)
if(hitting>=0&&hitting!=3&&hitting!=4&&rig&&!D.role&&D.gear[0].v){// ağzın değmeden hemen önce ve değerken süpürdüğü yüzeyde gövdeye en yakın nokta; efekt gövdenin silaha bakan yanında doğar
if(touchT!=t){touchT=t;SWEEP.forEach((u,i)=>edgeWorld(swingKind,u,...touchBlade[i]))}
let qx=e.position.x+(e.foot?.x||0),qz=e.position.z+(e.foot?.z||0),best=9
for(let l of touchBlade)for(let i=0;i<2;i++){let a=l[i],b=l[i+1],x=b.x-a.x,z=b.z-a.z,s=clamp01(((qx-a.x)*x+(qz-a.z)*z)/(x*x+z*z||1)),bx=a.x+x*s-qx,bz=a.z+z*s-qz,d=Math.hypot(bx,bz);if(d<best){best=d;let k=d>r?r/d:1;p.set(d>.08?bx*k:-dir.x*r*.6,Math.max(h*.4,Math.min(h*1.6,a.y+(b.y-a.y)*s)),d>.08?bz*k:-dir.z*r*.6)}}}
p.x+=e.position.x+(e.foot?.x||0);p.z+=e.position.z+(e.foot?.z||0);return p}
const clamp01=x=>Math.max(0,Math.min(1,x))
// Darbe sesi hedefin malzemesine göre: zırh, kemik, yaratık; kurtlarda deri
const STUFF={warrior:'metal',minion:'bone',rogue:'bone',mage:'bone',slime:'flesh',dragon:'flesh',bat:'flesh'};let thudT=-1,thuds=0
function thud(e,crit,soft,lv=-1){if(thudT!=t){thudT=t;thuds=0}if(thuds++>1)return;let n=STUFF[e.kind]||'hit',k=(thuds>1?.55:1)*(soft?HIT.light.loud:1);let p=(hitting==2||hitting==4?.88:hitting==1?1.07:1)*(e.scale.x>1.2?.86:1); // ağır vuruş ve iri gövde daha pes
let wet=HIT.blood.loud[lv];if(crit)play('crit',.05,k*(lv>0?.8:1),p);play(n,.05,(crit?k*.55:k)*(HIT.blood.under[lv]??1),p);if(wet)play('et'+(lv+1),.05,wet*(thuds>1?.55:1),e.scale.x>1.2?.92:1)}
const edgeHex=c=>new T.Color(...c.map(x=>Math.min(1,x)))
// --- kan (kan.js çizer): yalnız 2. ve 3. vuruşta, her düşmandan ve bosstan; iskelet ve zırhlıda koyu ve daha az, balçıkta kendi renginde. Kılıçta kısa süre iz kalır
const stain={value:0};let stainAt=-99
// düz vuruşun kan ya da ses seviyesi; listede olmayan vuruşta ve beceride yoktur (-1)
const levelIn=(list,kind)=>hitting<0||waveHit||kind=='skill'?-1:list[hitting]??-1
const inkOf=e=>e.b?HIT.blood.ink:e.kind=='slime'?rgb(lookOf(e)?.[1]??0x7fd04f,.28):STUFF[e.kind]=='bone'||STUFF[e.kind]=='metal'?HIT.blood.dry:HIT.blood.ink
function bleed(e,way,kind){let lv=levelIn(HIT.blood.of,kind);if(lv<0||!feels('blood'))return
let dry=!e.b&&/bone|metal/.test(STUFF[e.kind]);if(e.kind!='slime'||e.b)stainAt=t
let to=dirTo(e),p=contactOf(e,to),big=Math.max(1,e.scale.y*.85);if(e.b)p.addScaledVector(to,-.5*big); // iri gövdenin içinde kaybolmasın
p.y+=((e.b?1.5:.95)*big-p.y)*.65 // alçak kesişte de kan göğüs hizasından çıksın, kahramanın arkasında kaybolmasın
fxKit.blood?.(p,way,rig&&!D.role&&D.gear[0].v?slant():rr(-.6,.6),lv,inkOf(e),big,dry?HIT.blood.dryness:1)}
function stainTick(){let k=1-(t-stainAt)/HIT.blood.stain;stain.value=feels('blood')&&k>0?Math.min(1,k*2):0
for(let o of [scythe,...Object.values(BLADES).map(b=>b.o)])if(o&&!o.userData.stained){o.userData.stained=true;o.traverse(m=>{let a=m.material;if(!m.isMesh||!a.isMeshStandardMaterial||!a.map||a.userData.stained)return;a.userData.stained=true;let make=a.onBeforeCompile,key=a.customProgramCacheKey();a.onBeforeCompile=(s,r)=>{make.call(a,s,r);s.uniforms.stain=stain;s.fragmentShader='uniform float stain;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec2 q=vMapUv*31.;float n=sin(q.x+sin(q.y*.7)*2.)*sin(q.y*1.3+sin(q.x*.6)*2.2);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.006,.01),stain*smoothstep(.25,.5,n)*.9);}')};a.customProgramCacheKey=()=>key+'kan';a.needsUpdate=true})}}
// --- ağır vuruş (kombonun 4.sü, Deprem, Kan Darbesi): değerler vurusayar.js'te
let heavyHit=false,quakeT=-1
// değme anının bir kez olan kısmı: kamera itmesi ve "güm"
function heavyBeat(dir){quakeCam(HIT.heavy.cam.push,dir,HIT.heavy.cam.life/Math.max(1,haste()),HIT.heavy.cam.zoom);play('thump')}

// kırmızı, modelin boyasının üstüne karışır; gölge ve hatlar kalan paydan görünür
const reds=[],redMats=new WeakMap
function redOf(m){let c=redMats.get(m);if(c)return c;let k=HIT.heavy.red.mix;c=m.clone();c.userData={};c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey
c.color.multiplyScalar(1-k);c.emissive.multiplyScalar(c.emissiveIntensity*(1-k)).add(new T.Color(HIT.heavy.red.ink).multiplyScalar(k));c.emissiveIntensity=1;redMats.set(m,c);return c}
function redden(o){if(calm())return;o.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial&&!reds.some(r=>r[0]==m)){reds.push([m,m.material,t+HIT.heavy.red.life/Math.max(1,haste())]);m.material=redOf(m.material)}})}
function unRed(all){for(let i=reds.length;i--;){let [m,was,end]=reds[i];if(all||t>=end){m.material=was;reds.splice(i,1)}}}
// kılıcın ucunun ekranda indiği yön
const cutP=[0,1,2,3].map(()=>new V);function cutAngle(){edgeWorld(swingKind,.35,cutP[2],cutP[0],cutP[3]);edgeWorld(swingKind,.4,cutP[2],cutP[1],cutP[3]);let a=cutP[0].project(C),b=cutP[1].project(C);return Math.atan2(b.y-a.y,(b.x-a.x)*C.aspect)}
// o vuruşun ekrandaki yönü, kare başına bir kez
let slantT=-1,slantA=0
const slant=()=>{if(slantT!=t){slantT=t;slantA=cutAngle()}return slantA}
// değme parlaması: küçük parlak merkez, darbe yönünde kısa ince ışık çizgileri, çok kısa yerel ışık. Yalnız gerçekten değen vuruşta ve hasarla aynı anda çıkar
function flashFx(p,ang,c,lv,many,cold){let f=HIT.flash,k=f.size[lv]*(calm()?.8:1),dim=(many?.55:1)*(calm()?HIT.calm.line:1),hot=cold?[.9,1.1,1.7]:[1.7,1.25,.75],h=Math.max(1,haste())
flat(RAYS,p,hot.map(x=>x*dim*f.core),{face:1,from:k*.55,to:k*.8,life:f.life[lv]*.7/h,ax:[1,0,ang],ay:[0,1,0]})
for(let i=0;i<=lv;i++)flat(CUT,p,(i?c:hot).map(x=>x*dim*(i?.75:.9)),{face:1,from:k*(i?.5:.72),to:k*(i?.95:1.2),life:f.life[lv]*(1+i*.2)/h,wait:i*.012,ax:[1,0,ang+(i?(i%2?1:-1)*rr(.1,.3):0)],ay:[0,f.wide*(i?.7:1),0]})
if(!many&&lv&&(t-blastAt>blastLen*.6))lightUp(p,cold?0x9fc4ff:0xffb066,lv==2?20:13,.1)}
function heavySparks(p,dir){let h=HIT.heavy.sparks,n=few(h.n[0]+rand()*(h.n[1]-h.n[0])|0),a0=Math.atan2(dir.x,dir.z)
for(let i=0;i<n;i++){let a=a0+rr(-.55,.55),f=h.fast*rr(.35,1),up=rr(-.6,h.up),land=(up+Math.sqrt(up*up+2*h.g*Math.max(0,p.y-.09)))/h.g
dotFx(p,[sin(a)*f,up,cos(a)*f],h.inks[i%h.inks.length],{life:Math.min(h.life[1],Math.max(h.life[0],land+.18)),size:.05*rr(.6,1.3),g:h.g,drag:h.drag})}}
function impact(e,dir,kind){let p=contactOf(e,dir),way=blowWay(dir,hitting),crit=kind=='crit',strong=crit||kind=='skill',cold=hitting==7,c=crit&&!cold?[1.9,.85,.1]:cold?[.6,1,1.9]:edgeInk(),many=t==blowAt;blowAt=t // aynı anda çok düşmana değince ekran beyaza boğulmasın
let ang=hitting>=0&&hitting!=3&&!waveHit&&rig&&!D.role&&D.gear[0].v?slant()+rr(-.08,.08):(blows++%2?1:-1)*rr(.35,.95)
flashFx(p,ang,c,heavyHit?2:strong?1:0,many,cold)
if(hitting==5&&!many)fxKit.cross?.(p,dir)
if(heavyHit&&!many){heavySparks(p,dir);return}
spray(p,many?4:strong?8+rand()*7|0:4+rand()*5|0,c,{dir:way,wide:crit?.5:.38,fast:crit?14:11,up:2.4,life:crit?.34:.26,size:crit?.055:.045,g:13,drag:3})}
function deathFx(e,dir){let p=new V(e.position.x,.7,e.position.z),c=dg?[1.2,.5,2]:rgb(zoneInk[D.z],.9)
if(e.b){bossDeath(p);return}
ballFx(p,[1,.42,.12],1.15,.5);ringFx(p,c,1.9,.42);spray(p,10,c,{fast:2.6,up:4.6,kind:1,life:.95,size:.12,g:-1.2,drag:2.2});spray(p,6,[.16,.13,.11],{fast:3.4,up:2.4,kind:2,life:.7,size:.6,g:0,drag:3})}
function bossDeath(p){let gold=[1.6,.75,.12];starFx(p.clone().setY(1.5),gold,3.6,.4,0);for(let i=0;i<3;i++)ringFx(p,i?[1.4,.38,.05]:gold,4+i*2.4,.7+i*.2,{wait:i*.12});crackFx(p,[1.7,.42,.05],4.6,2.6)
for(let i=0;i<few(7);i++)ballFx(new V(p.x+rr(-1.4,1.4),rr(.6,2.6),p.z+rr(-1.4,1.4)),[1.5,.5,.1],rr(1.4,2.3),rr(.6,.95),{wait:i*.07})
spray(p,46,gold,{fast:12,up:9,life:.9,size:.07,g:12,drag:1.6});spray(p,22,gold,{fast:3,up:7,kind:1,life:1.7,size:.17,g:-.6,drag:1.6});flat(COLUMN,p.clone().setY(3.4),gold,{face:2,from:1.6,to:.9,life:1,ax:[1,0,0],ay:[0,3.4,0]});lightUp(p,0xffc060,130,.9);quakeCam(.6);play('boss');buzz([40,30,90])}
// ölen düşman darbenin gittiği yöne devrilir (klip arkaya düşer, gövde o yöne döner)
const turnBy=(a,b)=>{let d=(b-a)%(2*pi);if(d>pi)d-=2*pi;if(d<-pi)d+=2*pi;return d}
const inkHit={g:[.5,.3,1.6],e:[.5,.3,1.6]}
{let hurt0=hurt,pop0=popNumber,damage0=damage
popNumber=(p,s,c,kind)=>{lastKind=kind;pop0(p,s,c,kind)}
hurt=(e,n,petHit=false)=>{if(!en.includes(e)||spellQuiet)return hurt0(e,n,petHit)
let was=e.hp,dir=dirTo(e),falls=fallen.length,noisy=e.position.distanceTo(P)<14,cut0=hitting;if(waveHit)hitting=4;try{lastKind='';let heavy=!petHit&&!D.role&&(hitting==2||hitting==6||quakeT==t&&hitKind=='skill');if(heavy)numberBig=HIT.heavy.number;numberFor=e;try{hurt0(e,n,petHit)}finally{numberBig=1;numberFor=null}if(e.hp>=was||!noisy)return
let dead=e.hp<=0,kind=lastKind=='pet'?petHit?'pet':'me':[ 'crit','skill'].includes(lastKind)?lastKind:'me'
if(lastKind==''||lastKind=='xp'||lastKind=='info')kind=petHit?'pet':hitKind=='skill'?'skill':'me'
if(petHit){let p=midOf(e,dir);spray(p,3,inkHit[petHit]||[1.3,.7,.2],{fast:5,up:2.6,life:.24,size:.04});if(!e.kick)kick(e,dir,.14);play('pet',.12)}
else{heavyHit=heavy;impact(e,dir,kind);heavyHit=false;let end=heavy,cut=!end&&!waveHit&&kind!='skill'&&weaponOf().dual?HIT.cross.hit[hitting]:null,hold=cut?cut.stop+(kind=='crit'?.01:0):dead?HIT.kill.stop:end?HIT.heavy.stop:kind=='skill'?.09:Math.max(beatNow().stop?.[hitting]||0,kind=='crit'?.058:.038);kick(e,dir,kind=='crit'?end?1.1:.85:kind=='skill'?.95:end?.95:.6,holdFor(hold),end?2:hitting);if(cut&&e.kick){e.kick.deg*=cut.sway;if(cut.cam)quakeCam(cut.cam,blowWay(dir,hitting),cut.camLife)}if((hitting>=0||end)&&!waveHit)stop(hold);bleed(e,blowWay(dir,hitting),kind)
if(end)redden(dead&&e.rig&&fallen.length>falls?fallen.at(-1).box:e)
thud(e,kind=='crit'&&!end,!end,levelIn(HIT.blood.cut,kind));if(kind=='crit'&&!end){if(!cut)quakeCam(.13,blowWay(dir,hitting));buzz(18)}}
if(!dead)return
deathFx(e,dir);if(e.b)slowFlow=.45;play('kill',.07)
let f=fallen.length>falls?fallen.at(-1):null,push=e.b?1.2:petHit?2.5:HIT.kill.push
let way=petHit?dir:blowWay(dir,hitting);let wait=petHit?0:holdFor(HIT.kill.stop)
if(f){f.wait=wait;if(e.kick){f.q=e.kick;f.stag=stagOf(e);f.yaw0=e.rotation.y;f.stag.on=true}f.push=[way.x*push,way.z*push];if(!petHit){f.turn=turnBy(f.box.rotation.y,Math.atan2(-way.x,-way.z));f.fast=heavy?1.9:1.45;if(!e.b)f.fly=0}}else if(!e.rig){e.kick=null;if(e.bar)e.bar.visible=false;S.add(e);e.visible=true;corpses.push({o:e,age:0,wait,push:[way.x*push,way.z*push],side:-(Math.sign(way.x*cos(e.rotation.y)-way.z*sin(e.rotation.y))||1)})}}finally{hitting=cut0}}
damage=n=>{let was=D.h;damage0(n);let lost=was-D.h;if(lost<=0)return;shake=0
let big=lost>max()*.1;spray(new V(P.x,1.1,P.z),big?12:5,[1.7,.08,.04],{fast:5,up:3,life:.35,size:.05});if(big)quakeCam(.2);play('hurt',.12);if(big){redEdge();buzz(35)}}}
const red=document.createElement('div');red.id='redEdge';document.body.append(red)
function redEdge(){red.getAnimations().forEach(a=>a.cancel());red.animate([{opacity:.85},{opacity:0}],{duration:420,easing:'ease-out'})}
// --- genel halka (seviye, kapı, iksir): eski halkanın yeni hali
burst=(p,c,r=1,arc=false)=>{if(quiet)return;let q=rgb(c,1.2),h=onGround(p,.6);ringFx(p,q,r*1.15,.42);glowFx(p,rgb(c,.3),r*1.1,.4);spray(h,9,q,{fast:3+r,up:4,life:.45,size:.05,g:9});spray(h,5,q,{fast:1.6,up:3.4,kind:1,life:.8,size:.11,g:-1})}
// --- düz vuruş ve becerilerin patlamaları
const hush=(f,...a)=>{let q=quiet;quiet=true;try{return f(...a)}finally{quiet=q}}
const foot=()=>new V(P.x,.12,P.z)
{let attack0=attack,cast0=castSkill,ult0=ultimate
attack=i=>{if(i||D.role)return dashOrSpin(i);let next=combo>0?(streak+1)%comboLen():0,end=next==comboLen()-1,ready=!(blow&&!D.role||cd[0]>0||!panel.hidden&&!afk||spin>0||dash>0)
if(ready){swingFx(next,end);let n=end?'heavy':'swing';if(rig&&!D.role)whoosh=n;else play(n)}hush(attack0,0)}
function dashOrSpin(i){let d0=dash,s0=spin,h0=D.h;(i==3||D.role?attack0(i):hush(attack0,i))
if(dash>d0&&!D.role){play('dash');dashFrom=P.clone();dashSpark=0;ringFx(P,[.25,.75,1.3],1.7,.3);spray(foot(),8,[.2,.17,.14],{dir:dir.clone().negate(),wide:.6,fast:4,up:1.3,kind:2,life:.55,size:.55,g:0,drag:3});quakeCam(.07,dir)}
if(spin>s0&&!D.role){play('leap');swingFx('q',true);whoosh='heavy';glowFx(P,[.45,.13,.02],2.6,.45);spray(foot(),8,[.2,.16,.12],{fast:3,up:1.2,kind:2,life:.5,size:.5,g:0,drag:3})}}
castSkill=(i,w)=>{let was=cd[i];hush(cast0,i,w);if(!(cd[i]>was))return
if(i==5)roarFx();if(i==4){swingFx(4,true);if(D.role)play('wave');else{whoosh='heavy';if(!afk)play('dash',0,.5,.5,{rise:1.7,fade:HIT.wave.lead*.85/Math.max(1,haste())})}}if(i==6){swingFx(6,true);whoosh='heavy';}}
roarFx=areaOf(roarFx);bloodFx=areaOf(bloodFx);stormFx=areaOf(stormFx);groundFx=areaOf(groundFx);waveFx=areaOf(waveFx);let hitNow0=hitNow;hitNow=()=>{let h=hitting;hitting=blow&&!D.role?blow.kind:-1;try{hush(hitNow0)}finally{hitting=h}}
skillFx=(i,to,boss,v)=>i!=4?bloodFx(to,boss):D.role?waveFx(to):tearArea(v)
struck=kind=>{if(kind==2&&!D.role)groundFx()}
let storm1=()=>{let list=en.filter(e=>dist(e)<9&&clearShot(P,e.position)).map(e=>e.position.clone()),was=storm;hush(ult0);if(storm>was)stormFx(list)}
// kılıç yere saplandığı anda hasar işler ve ilk yıldırım düşer
ultimate=()=>{if(blow?.kind==7)return;if(D.role||spin>0||dash>0||cd[7]>0||D.lv<30||!panel.hidden&&!afk||!en.some(e=>dist(e)<9&&clearShot(P,e.position)))return storm1();started=true;swingFx(7,true);whoosh='heavy';swingOut(7,()=>{storm1();if(!afk){let s=HIT.heavy.stop+HIT.storm.pose;for(let i of [0,4,5,6])cd[i]=Math.max(cd[i],s)}},windUp(HIT.storm.lead))}}
const tearArea=areaOf(v=>{waveGroup=areaNow.s;tearFx(v)}),earthArea=areaOf(()=>earthFx());let waveGroup=0,dashFrom=null,dashSpark=0,auraAt=0
// Deprem: yere inince lav çatlakları, kaya parçaları ve toz halkası
quakeFx=()=>{if(!D.role)return earthArea();quakeT=t;let lava=[1.9,.42,.04],p=foot();crackFx(P,lava,4.3,1.9);ringFx(P,[1.3,.42,.07],5.2,.5);ringFx(P,[.5,.2,.07],4.1,.75,{wait:.05});glowFx(P,[.5,.12,.015],4.4,.7);starFx(p.clone().setY(.7),lava,1.9,.2,0)
for(let i=0;i<few(10);i++){let a=i/few(10)*pi*2+rand()*.4,r=rr(1.5,3.3),q=new V(P.x+sin(a)*r,.3,P.z+cos(a)*r);flat(COLUMN,q.clone().setY(.85),lava,{face:2,from:.4,to:.2,life:rr(.35,.6),wait:r*.03,ax:X1,ay:[0,.95,0]});dotFx(q,[sin(a)*rr(1,3),rr(5,9),cos(a)*rr(1,3)],[.2,.15,.12],{kind:3,life:rr(.7,1),size:rr(.12,.26),g:20,drag:.6})}
spray(p,16,[.24,.18,.14],{fast:8,up:1,kind:2,life:.85,size:.95,g:0,drag:2.6});spray(p,22,lava,{fast:7,up:8,life:.6,size:.06,g:16,drag:1});spray(p,10,lava,{fast:4,up:5,kind:1,life:1,size:.13,g:2});lightUp(P,0xff7a2a,85,.5);heavyBeat();play('quake');buzz([30,20,45])}
slamFx=p=>slamArea(p);const slamArea=areaOf(p=>{let c=[1.8,.22,.04];crackFx(p,c,3.2,1.2);ringFx(p,c,3.6,.42);ballFx(new V(p.x,.7,p.z),c,1.9,.55);spray(onGround(p,.3),14,[.2,.13,.11],{fast:6,up:1.6,kind:2,life:.7,size:.8,g:0,drag:2.6});spray(onGround(p,.3),14,c,{fast:6,up:7,life:.5,size:.055,g:15});for(let i=0;i<few(6);i++)dotFx(onGround(p,.3),[rr(-4,4),rr(4,8),rr(-4,4)],[.2,.14,.12],{kind:3,life:.8,size:rr(.1,.2),g:19,drag:.5})
if(P.distanceTo(p)<7){quakeCam(.24);play('slam',.2)}})
// Kombo sonu: kılıç yere inince önünde toprak yarılır, alev ve kıvılcım yükselir
function groundFx(){let a=hero.rotation.y,f=[sin(a),cos(a)],p=new V(P.x+f[0]*1.75,.12,P.z+f[1]*1.75),c=edgeInk(),fire=[1.7,.5,.08];crackFx(p,c,2.3,1.1);glowFx(p,c.map(x=>x*.14),2,.35)
for(let i=0;i<2;i++)flat(WAVE,p.clone().setY(.16+i*.1),c.map(x=>x*(i?.3:.55)),{from:.7,to:1.5-i*.3,life:.17,wait:i*.03,vel:[f[0]*8,0,f[1]*8],ax:[f[1],0,-f[0]],ay:[f[0]*.7,0,f[1]*.7]}) // şok dalgası darbenin gittiği yöne
for(let i=0;i<few(3);i++){let s=(i-1)*.5;flat(COLUMN,new V(p.x+f[1]*s+f[0]*rr(0,.5),.6,p.z-f[0]*s+f[1]*rr(0,.5)),fire,{face:2,from:.34,to:.18,life:rr(.25,.38),ax:X1,ay:[0,rr(.55,.8),0]})}
spray(p,9,c,{dir:new V(f[0],0,f[1]),wide:.8,fast:9,up:5,life:.4,size:.05,g:16,drag:1.5});spray(p,9,[.22,.17,.13],{dir:new V(f[0],0,f[1]),wide:1.2,fast:6,up:1,kind:2,life:.6,size:.65,g:0,drag:2.6})
for(let i=0;i<few(6);i++)dotFx(p,[rr(-3,3)+f[0]*2,rr(4,7),rr(-3,3)+f[1]*2],[.2,.15,.12],{kind:3,life:rr(.5,.8),size:rr(.08,.16),g:20,drag:.6});lightUp(p,0xff8a3a,14,.35);heavyBeat(new V(f[0],0,f[1]));buzz(22)}
// Kılıç Dalgası (başka sınıflarda): öne uçan ışık hilali, ardında yarılan zemin
function waveFx(to){let v=to.sub(P);v.y=0;v.normalize();let side=[v.z,0,-v.x],c=edgeInk().map(x=>x*1.15),go=v.clone().multiplyScalar(27),ay=[v.x*.95,0,v.z*.95];
for(let [y,s,w] of [[.75,1.75,0],[1.05,1.45,.02],[.4,1.5,.045]])flat(WAVE,new V(P.x+v.x*.5,y,P.z+v.z*.5),w?c.map(x=>x*.6):c,{from:s*.75,to:s*1.15,life:.28,wait:w,vel:[go.x,0,go.z],ax:side,ay})
for(let k=1;k<=few(8);k++){let s=k*7.4/few(8),p=new V(P.x+v.x*s,.4,P.z+v.z*s),w=s/27;flat(CUT,onGround(p,.14),c.map(x=>x*.7),{from:.7,to:1,life:.6,wait:w,ax:[v.x,0,v.z],ay:[side[0]*.16,0,side[2]*.16]});for(let j=0;j<2;j++){let q=j?1:-1;dotFx(p,[side[0]*q*rr(2,5),rr(2,5),side[2]*q*rr(2,5)],c,{life:.4,size:.055,wait:w,g:12});dotFx(p,[side[0]*q*1.8,.7,side[2]*q*1.8],[.2,.19,.2],{kind:2,life:.6,size:.55,wait:w,g:0,drag:2})}}
let end=new V(P.x+v.x*7.4,.8,P.z+v.z*7.4);starFx(end,c,1.2,.2,rand(),.26);flats.o.visible=true;lightUp(P.clone().addScaledVector(v,2.6),0x9fd8ff,34,.25);quakeCam(.17,v)}
// Savaş Narası: kızıl kükreme halkaları, alev sütunu; 8 saniye boyunca ayaklardan kor yükselir
function roarFx(){let c=[1.6,.2,.035];for(let i=0;i<3;i++)ringFx(P,i==1?[1.4,.5,.07]:c,3.6+i*1.3,.55,{wait:i*.11});
for(let i=0;i<few(8);i++){let a=i/few(8)*pi*2;flat(COLUMN,new V(P.x+sin(a)*.95,1.25,P.z+cos(a)*.95),c,{face:2,from:.62,to:.35,life:rr(.6,.95),wait:.04*(i%3),ax:X1,ay:[0,1.35,0]})}
glowFx(P,[.6,.1,.015],3.6,.9);spray(foot(),26,c,{fast:3.4,up:7.5,life:.9,size:.055,g:3,drag:1.4});lightUp(P,0xff5230,75,.7);quakeCam(.3);play('roar');buzz([20,30,60])}
// Kan Darbesi: hedefte çapraz kesik ve kan patlaması, ardından can kahramana akar
function bloodFx(to,boss){let c=[1.9,.03,.05],k=boss?1.5:1,p=new V(to.x,1*k,to.z);play('blood')
for(let i=0;i<2;i++)flat(CUT,p,c,{face:1,from:1*k,to:1.8*k,life:.26,wait:i*.06,ax:[1,0,i?-.75:.75],ay:[0,.11,0]});starFx(p,[1.9,.12,.1],1.5*k,.22,.78);ringFx(to,c.map(x=>x*HIT.fade),2.6*k,.4);ballFx(p,[.8,.012,.025],1.5*k,.45);glowFx(to,[.4,.01,.02],1.9*k,.5)
spray(p,24,[1.9,.05,.08],{fast:7.5,up:5,life:.6,size:.075,g:16,drag:1.4});for(let i=0;i<few(16);i++)dotFx(p,[rr(-3.5,3.5),rr(.5,4),rr(-3.5,3.5)],i%3?[1.8,.08,.1]:[.15,1.6,.45],{kind:4,life:rr(.45,.85),size:.085,wait:.1+rand()*.12})
ringFx(P,[.06,1.2*HIT.fade,.35*HIT.fade],1.5,.5,{wait:.6});lightUp(p,0xff2030,34,.3);heavyBeat(dirTo({position:to}))}
// Fırtına: dönen girdap ve her hedefe ayrı düşen şimşek
function stormFx(list){let c=[.24,.62,1.9],soft=c.map(x=>x*HIT.fade),a0=hero.rotation.y,tip=new V(P.x+sin(a0)*.75,.3,P.z+cos(a0)*.75);flat(VORTEX,onGround(P,.16),soft,{from:3,to:8.4,life:1.15,...spun()});ringFx(P,soft,9,.6);crackFx(tip,c,3.6,1.6);starFx(tip,c,1.5,.2,0);spray(tip,14,c,{fast:7,up:6,life:.5,size:.05,g:14})
let bolt=(p,w,s=1)=>{flat(BOLT,new V(p.x,4.3,p.z),c,{face:2,from:1.15*s,to:.95*s,life:.34,wait:w,ax:X1,ay:[0,4.3,0]});let q=new V(p.x,.7,p.z);starFx(q,c,1.3*s,.2,rand(),w);crackFx(p,c,1.6*s,1.1,{wait:w});ringFx(p,soft,2*s,.35,{wait:w});for(let i=0;i<few(9);i++)dotFx(q,[rr(-6,6),rr(2,8),rr(-6,6)],c,{life:.45,size:.05,wait:w,g:14})}
list.slice(0,LITE?6:12).forEach((p,i)=>bolt(p,i*.05));for(let i=0;i<few(8);i++){let a=i/few(8)*pi*2+rand()*.5,r=rr(3,7);bolt(new V(P.x+sin(a)*r,0,P.z+cos(a)*r),.1+rand()*.6,.7)}
for(let i=0;i<few(34);i++){let a=rand()*pi*2,r=rr(1.5,6);dotFx(new V(P.x+sin(a)*r,.3,P.z+cos(a)*r),[cos(a)*9,rr(1,6),-sin(a)*9],c,{life:rr(.5,1),size:.06,g:-1,drag:1.5,wait:rand()*.35})}
lightUp(P,0x9fc4ff,85,.9);quakeCam(.58);play('storm');for(let i=0;i<4;i++)setTimeout(()=>play('bolt',.02),120+i*130);buzz([50,30,30,30,60])}
// --- her kare
globalThis.fxStep=()=>fxTick() // arka planda çizim yokken yerdeki cesetleri ve efektleri temizler
let lastT=0
function fxTick(){let d=Math.max(0,Math.min(.2,t-lastT));lastT=t
if(!dots.o.visible&&!flats.o.visible&&t-epoch>60)epoch=t
u0.now.value=t-epoch;u0.hero.value.copy(P);stainTick();{let e=target&&en.includes(target)?target:en.length?nearest():null;if(e&&dist(e)<4){u0.foe.value.set(e.position.x+(e.foot?.x||0),0,e.position.z+(e.foot?.z||0));u0.foeH.value=1.9*e.scale.y}else u0.foe.value.y=-99}
glare*=Math.exp(-d/.3);u0.calm.value+=((calm()?HIT.calm.area:1)/(1+Math.max(0,glare-1)*.6)-u0.calm.value)*(1-Math.exp(-d*30));dots.tick();flats.tick();trailTick(d);for(let f of fxMore)f(d)
if(blast){let k=(t-blastAt)/blastLen;blast.intensity=k<1?blastPow*(1-k)**2:0;if(blastGo&&k<1)blast.position.addScaledVector(blastGo,d)}
if(dash>0&&dashFrom&&t>dashSpark){dashSpark=t+.016;let b=dir;for(let i=0;i<2;i++){let s=rr(-.45,.45);flat(CUT,new V(P.x-b.x*.7+b.z*s,rr(.35,1.7),P.z-b.z*.7-b.x*s),[.25,.8,1.5],{from:1,to:1.5,life:.24,ax:[b.x,0,b.z],ay:[0,.045,0]})}}
if(rage>0&&t>auraAt){auraAt=t+(LITE?.12:.06);let a=rand()*pi*2;dotFx(new V(P.x+sin(a)*.6,.15,P.z+cos(a)*.6),[0,rr(1.6,3),0],[1.6,.25,.03],{kind:rand()<.5?1:0,life:.8,size:.09,g:-1,drag:.6});if(rand()<.12)glowFx(P,[.35,.05,.01],1.5,.6)}
unRed();areaTick(d);
for(let f of fallen)if(f.push&&!(f.wait>0)){if(f.fly<HIT.kill.air){f.fly+=d;f.box.position.y=Math.max(0,sin(f.fly/HIT.kill.air*pi))*HIT.kill.lift}if(f.turn){let r=f.turn*Math.min(1,d*14);f.box.rotation.y+=r;f.turn-=r}let k=Math.exp(-d*6);f.box.position.x+=f.push[0]*d;f.box.position.z+=f.push[1]*d;f.push[0]*=k;f.push[1]*=k}
for(let f of corpses.slice()){if(f.wait>0){f.wait-=d;continue}f.age+=d;let k=Math.exp(-d*6),o=f.o;o.position.x+=f.push[0]*d;o.position.z+=f.push[1]*d;f.push[0]*=k;f.push[1]*=k;o.rotation.z=f.side*1.5*Math.min(1,f.age/.28)**2;o.position.y=f.age<.28?sin(f.age/.28*pi)*.35+.2:f.age>1?.2-(f.age-1)*1.6:.2;if(f.age>1.6){o.removeFromParent();o.wolf?.r.skel.dispose();corpses.splice(corpses.indexOf(f),1)}}}
fxKit={STUFF,turnBy,get corpses(){return corpses},pool,kick,holdFor,stagOf,bossDeath,slow:s=>slowFlow=s,waveDim:()=>u0.area.value[waveGroup],areaId:()=>areaNow?.s||0,areaDim:s=>u0.area.value[s],u0,glsl,few,rr,dotFx,flat,spray,onGround,crackFx,ringFx,glowFx,lightUp,quakeCam,stop,heavyBeat,buzz,calm,trailOn,dots,flats,blast,foot,wide:HEAVY,tip:()=>{bladeEnds();return tipW},RINGW,CRACK,STAR,GLOW,STREAK,RAYS,FLAME,nowAt:()=>t-epoch,quakeNow:()=>quakeT=t}
{let render0=R.render.bind(R),pic0=gearPicture,still=false,go0=go
gearPicture=()=>{still=true;let l=[dots.o,flats.o,trailOn,...fxMesh,...corpses.map(f=>f.o)].filter(Boolean),v=l.map(o=>o.visible);l.forEach(o=>o.visible=false);try{pic0()}finally{still=false;l.forEach((o,i)=>o.visible=v[i])}}
go=(...a)=>{unRed(true);for(let f of corpses){f.o.removeFromParent();f.o.wolf?.r.skel.dispose()}corpses=[];slowFlow=debt=0;trailN=0;seen.length=0;return go0(...a)}
R.render=(s,c)=>{if(s!==S||still)return render0(s,c);fxTick();let undo=reactions();for(let f of fxLast)f();try{render0(s,c)}finally{for(let f of undo)f()}}}
}
