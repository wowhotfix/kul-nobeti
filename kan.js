// Kan: düz vuruşta bıçağın savrulduğu yöne ince kan telleri, küçük damlalar, sis ve yerde serpinti. Yalnız 2. ve 3. vuruşta çıkar (HIT.blood).
// Hepsi tek çizimdir; hareketi ekran kartı hesaplar, ekranda kan yokken hiç çizilmez. Şekiller kodla çizilir, resim dosyası yoktur.
if(fxKit){
const K=fxKit,B=HIT.blood,N=LITE?150:320,{rr,few}=K,DROP=0,MIST=1,SHEET=2,SPLAT=3
const U={now:{value:0},tN:K.u0.tN,lum:{value:1}},mat=new T.ShaderMaterial({...K.glsl,uniforms:U,
// form: boy (baştan sona), yer çekimi, sürtünme, rastgele. aim: perdede ekrandaki açı ve en; lekede dönüş
vertexShader:`attribute float born,life,kind;attribute vec3 at,vel,ink;attribute vec4 form;attribute vec2 aim;uniform float now;varying vec2 u;varying float k,K,s,w;varying vec3 c;
void main(){float a=now-born;k=a/life;if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}u=position.xy;K=kind;c=ink;s=form.w;w=aim.y;float z=form.x,d=max(form.z,.01),e=exp(-d*a);vec3 p=at+vel*(1.-e)/d,v=vel*e;p.y-=.5*form.y*a*a;v.y-=form.y*a;vec4 m;
if(K>2.5){float r=aim.x;z*=.55+.45*smoothstep(0.,.05,k);m=viewMatrix*vec4(p+vec3(cos(r)*u.x-sin(r)*u.y,0.,sin(r)*u.x+cos(r)*u.y)*z,1.);}
else if(K>1.5){m=viewMatrix*vec4(p,1.);float r=aim.x;z*=mix(.55,1.,1.-pow(1.-k,3.));m.xy+=mat2(cos(r),sin(r),-sin(r),cos(r))*(u*vec2(1.,aim.y))*z;m.z+=.3+.35*z;}
else if(K>.5){m=viewMatrix*vec4(p,1.);m.xy+=u*z*(.5+.8*sqrt(k));m.z+=.2;}
else{p.y=max(p.y,.05);m=viewMatrix*vec4(p,1.);vec2 q=(viewMatrix*vec4(v,0.)).xy;float l=length(q);q=l>.01?q/l:vec2(0.,1.);z*=1.-k*k*.6;m.xy+=q*u.y*z*(1.+min(l*.42,4.))+vec2(-q.y,q.x)*u.x*z;}
gl_Position=projectionMatrix*m;if(K>1.5&&K<2.5){vec4 n=projectionMatrix*(m+vec4(0.,0.,.9,0.));gl_Position.z=n.z/n.w*gl_Position.w;}}`, // teller iri gövdenin içinde kaybolmaz
fragmentShader:`uniform float lum;varying vec2 u;varying float k,K,s,w;varying vec3 c;${NOISE}
void main(){float a=0.,h=0.;
if(K<.5){float y=u.y*.5+.5,b=mix(.14,.85,y*y)*sqrt(max(0.,1.-u.y*u.y));a=smoothstep(b,b*.4,abs(u.x))*smoothstep(1.,.7,k)*.92;h=smoothstep(.3,0.,length(u-vec2(-.15,.5)))*1.6;}
else if(K<1.5){float n=ns(u*4.+s*50.)*.55+ns(u*11.+s*23.)*.45;a=smoothstep(.9,.1,length(u)+(n-.42)*1.7)*(1.-k)*(1.-k)*.42;}
else if(K<2.5){float x=u.x*.5+.5,y=u.y-.34*(1.-u.x*u.x)+.17+(ns(vec2(u.x*3.+s*13.,s*5.))-.5)*.16;
// savrulan ince teller: boyuna uzun, enine sık; ilerledikçe kopup damlaya döner
float f=ns(vec2(u.x*2.2-k*2.+s*40.,y*26.+s*17.)),q=ns(vec2(u.x*5.-k*3.+s*9.,y*54.+s*31.)),g=ns(vec2(u.x*22.-k*4.+s*60.,y*30.)),b=pow(max(0.,sin(3.1416*pow(x,.75))),.8)*(.16+.4*x),d=abs(y)/max(b,.02);
float m=f*.5+q*.34+g*.3-d*.3-k*.42-max(0.,.2-k*3.)*(1.-x);a=smoothstep(.325,.435,m)*smoothstep(1.,.9,abs(u.x))*smoothstep(1.,.9,abs(u.y))*mix(.5,.95,smoothstep(.42,.62,m));h=smoothstep(.72,.9,g)*1.1;}
else{float r=length(u),n=ns(u*2.6+s*50.),i=ns(u*11.+s*37.),o=ns(u*21.+s*11.);
// toprağın emdiği serpinti: ortada seyrek lekeler, kenara doğru noktalar
float m=i*.55+o*.3+n*.35-r*.55;a=smoothstep(.27,.41,m)*.8*smoothstep(1.,.85,r)*smoothstep(1.,.5,k);h=-.3*k;}
if(a<.01)discard;gl_FragColor=vec4(c*(1.+h*1.5)*lum*a,a);}`})
const pool=K.pool(N,[['born',1],['life',1],['at',3],['vel',3],['ink',3],['kind',1],['form',4],['aim',2]],mat);fxMesh.push(pool.o)
let zero=0,till=0
function put(kind,p,v,c,life,size,{g=0,drag=0,wait=0,aim=0,wide=1}={}){let now=t-zero+wait;till=Math.max(till,t+wait+life);pool.add(now,life,[p.x,p.y,p.z],v,c,kind,[size,g,drag,rand()],[aim,wide])}
let bloodT=-1,wet=0
// p: değme noktası, way: savrulma yönü, ang: bıçağın ekrandaki yönü, lv: 0: 2. vuruş, 1: 3. vuruş, big: hedefin iriliği
K.blood=(p,way,ang,lv,ink,big=1,amount=1)=>{if(bloodT!=t){bloodT=t;wet=0}let crowd=wet++,Q=B.level[lv],less=crowd>3?.25:crowd?.5:1,n=Math.ceil(few(Q.drops)*amount*less),a0=Math.atan2(way.x,way.z),s=Math.min(1.5,big)
if(t-zero>90&&till<t)zero=t
if(Q.sheet&&crowd<4)for(let i=0;i<(crowd?1:Q.sheets);i++)put(SHEET,p,[way.x*1.5,.25,way.z*1.5],ink,Q.sheetLife*(weaponOf().dual?1.6:1)*rr(.9,1.1),Q.sheet*s*(i?.72:1)*rr(.92,1.08),{drag:4,wait:i*.035,aim:ang+(i?rr(.35,.6)*(rand()<.5?-1:1):rr(-.1,.1)),wide:.62})
for(let i=0;i<(crowd?1:Q.mist);i++)put(MIST,p,[way.x*rr(.6,2.2),rr(.1,.9),way.z*rr(.6,2.2)],ink.map(x=>x*.8),rr(.28,.46),Q.mistSize*s*rr(.8,1.2),{drag:3,g:.6})
let far=0;for(let i=0;i<n;i++){let a=a0+rr(-1,1)*Q.wide,f=Q.fast*rr(.25,1)*(rand()<.2?1.25:1),up=rr(-.5,Q.up),g=13,land=(up+Math.sqrt(up*up+2*g*Math.max(0,p.y-.05)))/g,life=Math.min(.85,land+.03)
put(DROP,p,[sin(a)*f,up,cos(a)*f],ink.map(x=>x*rr(.75,1.25)),life,Q.size*(rand()<.22?1.7:1)*rr(.55,1.15),{g,drag:1.3});far=Math.max(far,life)}
let m=crowd>2?0:crowd?1:Q.splats;for(let i=0;i<m;i++){let f=rr(.25,Q.reach)*(i?1:.55),a=a0+rr(-.5,.5)*(i?1:.4);put(SPLAT,{x:p.x+sin(a)*f,y:.055+rand()*.02,z:p.z+cos(a)*f},[0,0,0],ink.map(x=>x*.62),B.stay*rr(.8,1.1),Q.splat*s*(i?rr(.45,.8):1),{wait:rr(.16,.3),aim:rand()*6.3})}}
fxMore.push(()=>{pool.o.visible=till>t;if(!pool.o.visible)return;U.now.value=t-zero;U.lum.value=1-.52*((typeof shots3!='undefined'&&shots3?.mix.uniforms.night?.value)||0) /* gece görüntü aydınlatılır, kan neon durmasın */})}
