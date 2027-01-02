// Büyük haritalar: Emre'nin çizdiği planlardan (dunya/kurt.json Sv. 1-40, dunya/kul.json Sv. 41-60) kurulan gezilebilir dünyalar. Aynı anda biri kuruludur, bölge değişince useWorld ötekini kurar; Ayarlar'daki düğmeyle eski kısa yola dönülür.
// Yürünen yer hep düz (y=0), dağ yükselir, su çöker; efektlerin hepsi düz zemine göre yazılmıştır. Kare 2 metre, dünya 1024x1024 metre. Yolun başı oyunun (0,0) noktasıdır.
const ORMAN=0,CAYIR=1,SONBAHAR=2,YOL=3,SU=4,DAG=5,KAR=6,KUL=7,LAV=8,KOZ=9,MOR=10
let worldWait=false,worldRadar=()=>{},enterWorld=()=>{},leaveWorld=()=>{}
if(R.isWebGLRenderer)(()=>{
const CH=32,VIEW=LITE?44:64,CASTS=LITE?13:19,GRASS=LITE?16:27,INKS=[[.62,.9,.5],[.76,1.02,.54],[1.75,1.05,.42],[1,1,.8],[.8,1,.9],[1,1,1],[1,1,1],[.95,.55,.85],[1,1,1],[1,1,1],[1,1,1]]
const RADAR=[[38,84,46],[104,146,66],[176,108,48],[206,186,138],[40,96,132],[118,118,122],[214,222,230],[88,62,98],[255,96,20],[34,26,28],[104,48,150]]
// kabartılı görünüm: GM menüsünden kapatılınca ilk düz hali gelir (karşılaştırma için)
let rich=true
let W=null,N=0,CELL=2,SIZE=0,ox=0,oz=0,kind,land0,high,wall,gap,base,places=[]
const cellAt=(x,z)=>{let i=Math.floor((x+ox)/CELL+N/2),j=Math.floor((z+oz)/CELL+N/2);return i<0||j<0||i>=N||j>=N?-1:j*N+i},kindAt=(x,z)=>{let k=cellAt(x,z);return k<0?SU:kind[k]}
const midX=p=>(p%N+.5-N/2)*CELL-ox,midZ=p=>((p/N|0)+.5-N/2)*CELL-oz
const hash=(x,y)=>{let s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function wave2(x,y){let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
// her karenin, koşulu sağlayan en yakın kareye uzaklığı
function away(test){let d=new Float32Array(N*N),b=1.414;for(let k=0;k<N*N;k++)d[k]=test(k)?0:1e4
for(let j=0;j<N;j++)for(let i=0;i<N;i++){let k=j*N+i,m=d[k];if(i)m=Math.min(m,d[k-1]+1);if(j){m=Math.min(m,d[k-N]+1);if(i)m=Math.min(m,d[k-N-1]+b);if(i<N-1)m=Math.min(m,d[k-N+1]+b)}d[k]=m}
for(let j=N-1;j>=0;j--)for(let i=N-1;i>=0;i--){let k=j*N+i,m=d[k];if(i<N-1)m=Math.min(m,d[k+1]+1);if(j<N-1){m=Math.min(m,d[k+N]+1);if(i<N-1)m=Math.min(m,d[k+N+1]+b);if(i)m=Math.min(m,d[k+N-1]+b)}d[k]=m}return d}
// çim ile karın yürünerek birbirine geçtiği yerler: sınıra uzaklık (metre; kar tarafında artı, çim tarafında eksi). Araya dağ ya da göl giren yer sayılmaz
const MELT=30;let cold=null
function coldFront(){cold=null;if(W.camps)return;let c=new Float32Array(N*N).fill(99),q=[],snow=p=>land0[p]==KAR,ok=p=>free(p)&&land0[p]!=YOL
for(let p=N;p<N*N-N;p++)if(ok(p))for(let e of [p+1,p+N])if(ok(e)&&snow(p)!=snow(e))for(let o of [p,e])if(c[o]==99){c[o]=CELL/2;q.push(o)}
if(!q.length)return
// kareler arası gerçek uzaklığa yakın olsun diye çapraz adım 1,4 sayılır; kuyruk küçük olduğundan yeniden gezmek ucuzdur
for(let a=0;a<q.length;a++){let p=q[a];if(c[p]>MELT)continue;for(let [e,d] of [[p-1,1],[p+1,1],[p-N,1],[p+N,1],[p-N-1,1.4],[p-N+1,1.4],[p+N-1,1.4],[p+N+1,1.4]])if(ok(e)&&snow(e)==snow(p)&&c[e]>c[p]+d*CELL+.01){c[e]=c[p]+d*CELL;q.push(e)}}
cold=c;for(let p=0;p<N*N;p++)if(!snow(p))c[p]=-c[p]}
// karın payı: 0 çim, 1 kar; geçiş dışında tam değer
const chill=(p,x,z)=>{let s=cold?.[p]??99;return Math.abs(s)>MELT?-1:Math.min(1,Math.max(0,.5+s/MELT*.5+((wave2(x/5,z/5)-.5)*.35+(wave2(x/1.7+9,z/1.7)-.5)*.2)*Math.min(1,(MELT-Math.abs(s))/9)))}
// geçişte ağaç ve otun türü: sınıra yaklaştıkça karlı çam ile yeşil ağaç karışır
const mixed=(k,x,z)=>{if(!cold||k>SONBAHAR&&k!=KAR)return k;let c=cellAt(x,z),h=chill(c,midX(c),midZ(c));if(h<0)return k;let n=Math.abs(sin(x*12.9898+z*78.233)*43758.5453)%1;return k==KAR?(h<.5&&n<.3?ORMAN:k):h>.3&&n<h*.9?KAR:k}
const free=p=>kind[p]!=SU&&kind[p]!=DAG&&kind[p]!=LAV
// plandan arazi: yükseklik, yürünmez yerler, zemin boyası, yola dönüş okları
function build(){N=W.n;CELL=W.cell;SIZE=N*CELL;[ox,oz]=W.legs[0].way[0];kind=new Uint8Array(N*N);let at=0;for(let [,k,n] of W.g.matchAll(/([A-K])([0-9a-z]+)/g)){n=parseInt(n,36);kind.fill(k.charCodeAt()-65,at,at+=n)}
for(let i=0;i<N;i++)kind[i]=kind[i*N]=kind[i*N+N-1]=kind[N*N-1-i]=SU
layLegs();clearCamps()
// yolun altındaki bölge: ağaç ve ot rengi için en yakın yol olmayan tür
land0=kind.slice();for(let n=0;n<14;n++){let o=land0.slice();for(let p=N;p<N*N-N;p++)if(o[p]==YOL)for(let e of [p-1,p+1,p-N,p+N])if(o[e]!=YOL&&o[e]!=SU&&o[e]!=DAG&&o[e]!=LAV){land0[p]=o[e];break}}
let rock=away(p=>kind[p]!=DAG),deep=away(p=>kind[p]!=SU),shore=away(p=>kind[p]==SU),M=N+1;high=new Float32Array(M*M)
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){let p=Math.min(N-1,j)*N+Math.min(N-1,i),h=0;if(kind[p]==SU)h=-Math.min(2.6,.5+deep[p]*.35);else if(kind[p]==DAG)h=Math.min(34,rock[p]**1.12*1.5)*(.5+wave2(i/7,j/7)*.75);high[j*M+i]=h}
for(let r=0;r<2;r++){let o=high.slice();for(let j=1;j<N;j++)for(let i=1;i<N;i++){let p=j*M+i;if(o[p])high[p]=(o[p]*2+o[p-1]+o[p+1]+o[p-M]+o[p+M])/6}}
coldFront()
// yürünmez yerlerin yumuşatılmış alanı: kenara gelen kayarak ilerler
wall=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=0,n=0;for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)if(i+x>=0&&j+y>=0&&i+x<N&&j+y<N){a+=!free((j+y)*N+i+x);n++}else{a++;n++}wall[j*N+i]=a/n}
// yola uzaklık
gap=spread(tour).far
paint(shore)
base=document.createElement('canvas');base.width=base.height=N;let g=base.getContext('2d'),d=g.createImageData(N,N);for(let p=0;p<N*N;p++){let c=RADAR[kind[p]];for(let k=0;k<3;k++)d.data[p*4+k]=c[k];d.data[p*4+3]=255}g.putImageData(d,0,0)}
// yürünen yerde hafif çukurlar: ayak boyunu geçmez, oyunun y=0 düzleminin üstüne çıkmaz; taş yolda sıfırdır
function dip(x,z){let c=cellAt(x,z);if(!rich||c<0||!free(c))return 0;let far=Math.min(1,Math.max(0,((gap[c]>99?99:gap[c])*CELL-3)/3));return -far*.2*(wave2((x+ox)/3.1,(z+oz)/3.1)*.65+wave2((x+ox)/1.3+40,(z+oz)/1.3)*.35)}
// verilen noktalardan bütün yürünür karelere: uzaklık ve oraya götüren bir sonraki kare
function spread(list,walk){let far=new Uint16Array(N*N).fill(65535),to=new Int32Array(N*N).fill(-1),q=[];for(let o of list){let p=cellAt(o.x,o.z);if(far[p]){far[p]=0;q.push(p)}}
let run=ok=>{for(let a=0;a<q.length;a++){let p=q[a];for(let e of [p-1,p+1,p-N,p+N,p-N-1,p-N+1,p+N-1,p+N+1])if(far[e]==65535&&ok(e)){far[e]=far[p]+1;to[e]=p;q.push(e)}}}
// yürüyüş yolu kenarlara sürtünmez: önce açık kareler, sonra kenarda kalanlar
if(walk)run(e=>free(e)&&wall[e]<.3);run(free);return {far,to}}
const height=(x,z)=>bare(x,z)+dip(x,z)
function bare(x,z){let u=Math.min(N-.001,Math.max(0,(x+ox)/CELL+N/2)),v=Math.min(N-.001,Math.max(0,(z+oz)/CELL+N/2)),i=u|0,j=v|0,M=N+1;u-=i;v-=j
return (high[j*M+i]*(1-u)+high[j*M+i+1]*u)*(1-v)+(high[(j+1)*M+i]*(1-u)+high[(j+1)*M+i+1]*u)*v}
// --- zemin: iki küçük doku (karışım ve renk) bütün dünyaya yeter; ayrıntı döşemelerden gelir
const U={tMix:{value:null},tInk:{value:null},off:{value:new T.Vector2},span:{value:1},dark:{value:0}}
// kül diyarının zemini: küle çalan renk, közlü çatlaklar, mor lanetli toprak ve akan lav. İşaretleri tMix ile tInk'in boş kanallarında durur
const ASH={pick:`vec4 inkA=texture2D(tInk,lq);vec3 ink=inkA.rgb*2.,nw=vec3(0.),lglow=vec3(0.);if(dark>.5){nw=vec3(inkA.a,lk.b,inkA.b);lk.b=0.;ink=vec3(.9,.72,.84);}`,
paint:`if(dark>.5){lc=mix(lc,vec3(dot(lc,vec3(.34))),.82)*mix(vec3(.62,.47,.57),vec3(.8,.68,.72),lk.a);nw=smoothstep(.3,.7,nw+(rag-.3)*.35*step(.02,nw)*step(nw,vec3(.98)));
float vein=abs(sin(lw.x*.55+2.3*sin(lw.y*.37)+rag*2.)+sin(lw.y*.61+2.1*sin(lw.x*.31))),crack=smoothstep(.15,.015,vein)*(1.-lk.a),flow=.5+.5*sin(lw.x*.4+now*.35+2.*sin(lw.y*.3-now*.25)+rag*5.);
lc=mix(lc,lc*vec3(.34,.26,.27),nw.g);lc=mix(lc,lc*vec3(1.05,.5,1.75),nw.b);lc=mix(lc,vec3(.02,.008,.006),nw.r);
lglow=nw.r*mix(vec3(.55,.03,.005),vec3(1.9,.42,.04),flow*flow*(.5+rag))+(1.-nw.r)*crack*(nw.g*vec3(1.1,.1,.014)+nw.b*vec3(.3,.045,.62))*(.75+.25*sin(now*1.4+lw.x*.2));}`}
const ashen=f=>f.replace('vec3 ink=texture2D(tInk,lq).rgb*2.;',ASH.pick).replace('diffuseColor.rgb=lc*',ASH.paint+'diffuseColor.rgb=lc*').replace('smoothstep(15.,20.,vW.y','(1.-dark)*smoothstep(15.,20.,vW.y').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lglow;').replace('uniform float span;','uniform float span,dark,now;')
function paint(shore){let bank=W.camps?null:away(p=>kind[p]==KAR)
let a=new Uint8Array(N*N*4),b=new Uint8Array(N*N*4)
for(let p=0;p<N*N;p++){let k=kind[p],l=land0[p],c=INKS[l],i=p*4,sand=k!=DAG&&shore[p]<4
a[i]=sand?235:k==YOL?200:l==SONBAHAR?90:l==KUL?70:0;a[i+1]=k==DAG?255:l==KUL?120:0;a[i+2]=l==KAR&&k!=YOL?255:0;a[i+3]=k==YOL?255:0
// karın altı topraktır: kar bitince önce toprak çıkar, araya yeşil çizgi girmez. Açık toprağa kenardan kar taşar, içeride öbek öbek seyrelir
let drift=0;if(!W.camps&&l==KAR){if(k==KAR)a[i]=200;else if(k==YOL){let q=Math.min(1,Math.abs(cold?.[p]??99)/MELT),n=(wave2(midX(p)/4.3+7,midZ(p)/4.3)-.5)*.75+(wave2(midX(p)/1.9,midZ(p)/1.9+5)-.5)*.3;drift=Math.min(1,Math.max(0,Math.max(.27-.1*q,.95-.22*q-bank[p]*(.14+.1*q))+n));a[i+2]=255*drift}}
// dağın eteği yanındaki zemini sürdürür: karlı tarafta kar, yolda toprak; arada parlak yeşil şerit kalmaz
if(k==DAG&&!W.camps){let l=[p-1,p+1,p-N,p+N,p-N-1,p-N+1,p+N-1,p+N+1].map(e=>kind[e]);if(l.includes(KAR))a[i+2]=255;if(l.includes(KAR)||l.includes(YOL))a[i]=200}
let f=k==DAG||k==SU?-1:chill(p,midX(p),midZ(p))
if(f>=0){let g=l==KAR?INKS[ORMAN]:c,e=INKS[KAR],u=Math.min(1,f*1.5);c=[0,1,2].map(n=>g[n]*(1-u)+[1.02,.93,.78][n]*u*.55+e[n]*u*.45) // çim sınıra yaklaştıkça solar
let w=Math.min(1,Math.max(0,(f-.28)/.5));if(k==YOL)a[i+2]=255*(l==KAR?drift*Math.min(1,w*1.6):w*(.45+wave2(midX(p)/4.3+7,midZ(p)/4.3)*.7));else{a[i+2]=255*w;if(!sand)a[i]=Math.max(l==SONBAHAR?90:0,200*Math.min(1,Math.max(0,(f-.1)/.32)))}} // arada çıplak, kırağılı toprak
b[i]=c[0]*127;b[i+1]=c[1]*127;b[i+2]=c[2]*127;b[i+3]=255
if(W.camps){a[i]=sand&&k!=LAV?120:k==YOL?200:60;a[i+1]=k==DAG?255:40;a[i+2]=k==KOZ?255:0;b[i+2]=k==MOR?255:0;b[i+3]=k==LAV?255:0}}
let mk=d=>{let x=new T.DataTexture(d,N,N);x.magFilter=x.minFilter=T.LinearFilter;x.needsUpdate=true;return x};U.tMix.value?.dispose();U.tInk.value?.dispose();U.dark.value=+!!W.camps;U.tMix.value=mk(a);U.tInk.value=mk(b);U.off.value.set(ox,oz);U.span.value=SIZE}
const tile=f=>{let x=skinTex(f);x.wrapS=x.wrapT=T.MirroredRepeatWrapping;return x}
// kabartılı zemin. Yükseklik resmin kendisinden çıkarılmıştır (dunya/doku.py): taş yüksek, toprak alçak. Bakışa göre kayma derinlik verir, ışık eğime göre düşer, güneşe karşı duran çıkıntı arkasını gölgeler
const RELIEF=`vec4 relief(sampler2D k,sampler2D c,vec2 w,vec3 eye,float deep,float near,out vec3 col){vec2 q=w;
// kayma yalnız yakında hesaplanır; uzakta fark edilmez
if(near>.03){vec2 v=eye.xz/max(eye.y,.32)*deep*near;float h=texture2D(k,q/TILE).b;q=w+v*(h*.8-.67);
#ifdef SUNNY
h=mix(h,texture2D(k,q/TILE).b,.75);q=w+v*(h-.75);
#endif
}
vec4 n=texture2D(k,q/TILE);vec2 flip=1.-2.*mod(floor(q/TILE),2.);col=texture2D(c,q/TILE).rgb;float sh=1.;
#ifdef SUNNY
if(near>.03){float up=texture2D(k,(q+sunAt.xz/max(sunAt.y,.4)*.11)/TILE).b;sh=1.-clamp((up-n.b-.06)*1.7,0.,.62)*near;}
#endif
return vec4((n.rg*2.-1.)*flip,n.b,sh);}
`.replaceAll('TILE','7.')
function richMat(m,key){let make=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{make.call(m,s,r);Object.assign(s.uniforms,U,{now:windU,sunAt:shots3?.sunDir||{value:new V(.4,.8,.3)}});let wet=s.fragmentShader.includes('gH=mix(')
s.vertexShader='varying vec3 vW,vLN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vLN=normal;')
let f=s.fragmentShader.replace('gP=puddle(vG.xz,soak);','gP=puddle(vG.xz,soak)*step(abs(vG.y+.1),.16);').replace('gH=mix(texture2D(tH,vG.xz/2.3),texture2D(tH,vG.zx/5.7),.35);','gH=vec4(lN.x*.5+.5,.5-lN.y*.5,lH,1.);').replace('vec4(g.x,1.,g.y,0.)','vec4(normalize(vLN/max(vLN.y,.2)+vec3(g.x,0.,g.y)),0.)')
.replace('#include <map_fragment>',`vec2 lq=(vW.xz+off)/span+.5,lw=vW.xz;vec3 eye=cameraPosition-vW;float dist=length(eye);eye/=dist;float near=smoothstep(34.,12.,dist);vec4 lk=texture2D(tMix,lq);vec3 ink=texture2D(tInk,lq).rgb*2.;
vec3 lA,lB,lK;float rag=texture2D(tC,lw/9.).g,big=texture2D(tC,lw/61.).g;
lk=smoothstep(.3,.7,lk+(rag-.3)*.35*step(.02,lk)*step(lk,vec4(.98)));
// tek zeminin göründüğü yerde öteki hiç okunmaz; yol, kaya ve karın altı da öyle
vec4 rA=vec4(0.,0.,.5,1.),rB=rA;lA=lB=vec3(.2);bool bare=lk.b*step(.9,vLN.y)>.97||lk.g>.97;if(!bare&&lk.r<.9)rA=relief(kA,tA,lw,eye,.34,near,lA);if(!bare&&lk.r>.12)rB=relief(kB,tB,lw+3.1,eye,.42,near,lB);
// iki zemin birbirine yüksekliğe göre geçer: taşlar öteki zeminin içinden çıkar
float ab=clamp((lk.r*.92-.5)*2.+(rB.b-rA.b)*1.1*(1.-abs(lk.r*.92*2.-1.))+.5,0.,1.);ab=smoothstep(.12,.88,ab);
float slope=smoothstep(.93,.76,vLN.y),stone=max(lk.g,slope);vec3 tw=abs(vLN);vec4 nK=vec4(0.,0.,.5,1.);
if(stone>.02){vec2 kq=(tw.x>tw.z&&tw.y<.7?vW.zy:tw.y<.7?vW.xy:lw)/5.;vec4 kn=texture2D(kR,kq);lK=texture2D(tR,kq).rgb;lK=mix(lK,vec3(dot(lK,vec3(.34))),.6)*2.3*vec3(1.06,1.,.9);nK=vec4((kn.rg*2.-1.)*(1.-2.*mod(floor(kq),2.)),kn.b,1.);}
lA*=ink*1.45;
// yaprak dökülmüş yerler: ormanda öbek öbek, sonbaharda her yerde
float lf=ink.r>ink.g*1.25?1.:step(ink.g,.96)*(sin(lw.x*.13+sin(lw.y*.09)*1.7)*sin(lw.y*.11+sin(lw.x*.07)*2.1)+(rag-.3)*.9)*2.6-.55*(1.-dark);lf*=1.-ab;if(!bare&&lf>.02){vec3 lD;vec4 rD=LEAF;lf=smoothstep(.3,.7,clamp(lf,0.,1.)+(rD.b-rA.b)*.5*step(lf,.98));lA=mix(lA,mix(vec3(dot(lD,vec3(.34))),lD,.72)*vec3(1.05,1.02,1.1)*mix(vec3(1.),ink,.35)*1.12,lf);rA=mix(rA,rD,lf);}
vec4 rG=mix(rA,rB,ab);vec3 lc=mix(lA,mix(lB,vec3(dot(lB,vec3(.34))),.28)*1.12,ab);stone=smoothstep(.2,.8,stone+(nK.b-rG.b)*.5*step(.02,stone)*step(stone,.98));lc=mix(lc,lK*vec3(1.05,1.,.95),stone);rG=mix(rG,nK,stone);
float snow=max(lk.b*(1.-slope*.9),smoothstep(15.,20.,vW.y+rag*6.)*(1.-slope*.8));snow=smoothstep(.25,.75,snow+(.45-rG.b)*.5*step(.02,snow));lc=mix(lc,vec3(.74,.83,.93)*(.86+rag*.3),snow);rG=mix(rG,vec4(rG.rg*.28,.62,mix(rG.a,1.,.7)),snow);
vec2 lN=rG.rg*1.55*mix(.25,1.,near);float lH=rG.b;lc*=(.84+.7*big)*rG.a;lc*=mix(1.,.55+.75*lH,.75);diffuseColor.rgb=lc*WET;`.replace('WET',wet?'1.02':'1.12').replace('LEAF',LITE?'texture2D(kD,lw/4.8);rD.rg=(rD.rg*2.-1.)*(1.-2.*mod(floor(lw/4.8),2.));rD.a=1.;lD=texture2D(tD,lw/4.8).rgb':'relief(kD,tD,lw*1.45,eye,.4,near,lD)'))
if(!wet)f=f.replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(normalize(vLN/max(vLN.y,.2)+vec3(lN.x,0.,lN.y)),0.)).xyz);')
s.fragmentShader=ashen((LITE?'':'#define SUNNY\n')+'varying vec3 vW,vLN;uniform sampler2D tMix,tInk,tA,tB,tC,kA,kB,tR,kR,tD,kD;uniform vec2 off;uniform float span;uniform vec3 sunAt;\n'+RELIEF+f)}
m.customProgramCacheKey=()=>'dunyakabarti'+key;return m}
const plainTile=f=>{let x=tile(f);x.colorSpace=T.NoColorSpace;return x}
function landMat(m,key){let make=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{make.call(m,s,r);Object.assign(s.uniforms,U,{now:windU})
s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;')
s.fragmentShader='varying vec3 vW;uniform sampler2D tMix,tInk,tA,tB,tC;uniform vec2 off;uniform float span;\n'+s.fragmentShader.replace('gP=puddle(vG.xz,soak);','gP=puddle(vG.xz,soak)*step(abs(vG.y),.05);').replace('#include <map_fragment>',`vec2 lq=(vW.xz+off)/span+.5,lw=vW.xz;vec4 lk=texture2D(tMix,lq);vec3 ink=texture2D(tInk,lq).rgb*2.;
float rag=texture2D(tC,lw/9.).g;lk=smoothstep(.3,.7,lk+(rag-.3)*.35*step(.02,lk)*step(lk,vec4(.98)));lk.r*=.92;
vec3 lA=texture2D(tA,lw/7.).rgb*ink*1.35,lB=texture2D(tB,lw/7.).rgb*1.1,lK=texture2D(tC,lw/8.).rgb*1.7;vec3 ln=normalize(cross(dFdx(vW),dFdy(vW)));float slope=smoothstep(.86,.7,abs(ln.y));
vec3 lc=mix(lA,lB,lk.r);lc=mix(lc,lK*vec3(1.05,1.,.95),max(lk.g,slope*.8));float snow=max(lk.b*(1.-slope),smoothstep(15.,20.,vW.y+rag*6.)*(1.-slope*.8));lc=mix(lc,vec3(.78,.86,.95)*(.75+rag*.5),snow*.93);
lc*=.88+.48*texture2D(tC,lw/61.).g;diffuseColor.rgb=lc*TONE;`.replace('TONE',LITE?'.8':'.8'));s.fragmentShader=ashen(s.fragmentShader)}
m.customProgramCacheKey=()=>'dunya'+key;return m}
const field=new T.Group;field.visible=false
let ink=null,sea=null,ashSoil,lawnSoil
const tiles=new Map
function tileGeo(cx,cz){let n=rich&&!LITE?32:16,g=new T.BufferGeometry,p=[],q=[],o=[],s=CH/n;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){let x=cx*CH-ox+i*s,z=cz*CH-oz+j*s;p.push(x,height(x,z),z);let e=rich?.7:2,a=(height(x-e,z)-height(x+e,z))*(rich?1.3:1),b=(height(x,z-e)-height(x,z+e))*(rich?1.3:1),l=Math.hypot(a,2*e,b);q.push(a/l,2*e/l,b/l)
if(i<n&&j<n){let k=j*(n+1)+i;o.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}
g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(o);g.computeBoundingSphere();return g}
// --- bitki örtüsü: bir parçanın ağaç ve otları hep aynı tohumla doğar, saklanmaz
const FLORA={[ORMAN]:{gap:5.4,tree:['Pine_5','CommonTree_5','Pine_4','CommonTree_3'],ink:0x5f9440},[CAYIR]:{gap:15,tree:['CommonTree_5','CommonTree_3'],ink:0x7fae48},[SONBAHAR]:{gap:6.6,tree:['CommonTree_5','CommonTree_3','DeadTree_1'],ink:0xd9842a},[KAR]:{gap:9,tree:['Pine_5','Pine_4'],ink:0xc8dfe8},[KUL]:{gap:8,tree:['DeadTree_3','TwistedTree_5','DeadTree_1'],ink:0x8a4fd0}}
// dolgun görünümün ağaçları: dunya/agac.bin (ez-tree ile üretildi, MIT; bkz. README)
const NEWTREE={Mese_1:6.2,Mese_2:6.8,Mese_3:5,Hus_1:6.8,Cam_1:7,Cam_2:8.2,Agac_1:7.2,Agac_2:8},GROVE={[ORMAN]:['Agac_1','Cam_1','Mese_1','Agac_2','Cam_2','Mese_3'],[CAYIR]:['Agac_1','Agac_2','Mese_3'],[SONBAHAR]:['Agac_1','Mese_1','Agac_2','Hus_1','DeadTree_1'],[KAR]:['Cam_1','Cam_2'],[KUL]:['DeadTree_3','Mese_3','DeadTree_1']}
// kül diyarının bitkileri: kuru ağaç, seyrek kızılımsı ot; mor toprakta eğri mor ağaçlar
const DARK={[KUL]:{gap:8,tree:['DeadTree_3','DeadTree_1'],ink:0x54404e,low:.55},[KOZ]:{gap:11,tree:['DeadTree_1','DeadTree_3'],ink:0x5a1c12,low:.22},[MOR]:{gap:7.5,tree:['TwistedTree_5','DeadTree_3','TwistedTree_5'],ink:0x7a34c8,low:.7}},flora=k=>W.camps?DARK[k]:FLORA[k]
// uzaktaki kopya: ince dallar çizilmez, yaprakların yarısı kalır ve büyür
function farPart(m){let g=m.geo.clone(),x=m.geo.index.array;if(/^Bark|Kabuk|Govde/.test(m.key))g.setIndex(new T.BufferAttribute(x.slice(0,Math.floor(x.length*(m.key=='Govde'?.2:.16))*3),1));else{let p=g.attributes.position,out=[];for(let l=0;l*12<x.length;l+=2){let c=new V;for(let i=0;i<8;i++)c.add(v0.fromBufferAttribute(p,l*8+i));c.multiplyScalar(1/8);for(let i=0;i<8;i++){v0.fromBufferAttribute(p,l*8+i).sub(c).multiplyScalar(1.38).add(c);p.setXYZ(l*8+i,v0.x,v0.y,v0.z)}for(let i=0;i<12;i++)out.push(x[l*12+i])}g.setIndex(out)}return{key:m.key,geo:g}}
async function plantTrees(){if(!worldKit||worldKit.Mese_1)return;let p=await loadPack('dunya/agac.bin');for(let k in p.info.models){let l=p.info.models[k].map(m=>({key:m.name,geo:p.geo(m)}));l.thin=l.map(farPart);worldKit[k]=l}p=await loadPack('dunya/foto.bin');for(let k in p.info.models){let l=worldKit[k]=p.info.models[k].map(m=>({key:m.name,geo:p.geo(m)}));if(NEWTREE[k])l.thin=l.map(farPart)}Object.assign(TALL,NEWTREE)}
// Poly Haven'dan gelen fotoğraf bitkiler eski düz modellerin yerine geçer
const PHOTO={Grass_Common_Short:['Grass_P1','Grass_P3'],Grass_Wispy_Short:['Grass_P2'],Fern_1:['Egrelti_1','Egrelti_2']},SIZES={G:[.75,.7],E:[1.5,1.1],F:[.8,.9],K:[.8,.6]}
const LOWS=['Grass_Common_Short','Grass_Wispy_Short','Grass_Common_Short','Fern_1','Bush_Common','Flower_3_Group']
// kampların, boss alanının ve kapıların çevresi açık kalır
const open=(x,z,r)=>!globalThis.nodeNear?.(x,z,r)&&Math.hypot(x,z)>10+r&&places.every(q=>Math.hypot(q.x-x,q.z-z)>(q.boss?10:8)+r)
// çimin üstünde uzun ot, fidan ve eğrelti durmaz; taşlar ile tek tük çalı ve çiçek kalır
const tidy=(k,b,i)=>lawnOn()&&LUSH[k]&&b<=.985&&(b<.36||i%(b>.968?3:9)!=0)
function grow(cx,cz){let seed=(cx*73856093^cz*19349663)>>>0,r=()=>((seed=Math.imul(seed^seed>>>15,1|seed)+0x6D2B79F5>>>0)/4294967296),trees=[],low=[],x0=cx*CH-ox,z0=cz*CH-oz
let clear=(x,z,d)=>[[d,0],[-d,0],[0,d],[0,-d]].every(([a,b])=>{let k=kindAt(x+a,z+b);return k!=YOL&&k!=SU&&k!=LAV}),far=(x,z)=>(gap[cellAt(x,z)]??9)*CELL
for(let g=5,j=0;j<CH/g;j++)for(let i=0;i<CH/g;i++){let x=x0+(i+.1+r()*.8)*g,z=z0+(j+.1+r()*.8)*g,a=r(),b=r(),s=r(),t=r(),k=mixed(kindAt(x,z),x,z),f=flora(k);if(k==DAG){if(a<.12)low.push({n:STONES[Math.floor(b*3)],x,z,s:1+s*2,r:t*7,ink:W.camps?0x7d6a78:0xb8bcb8});continue}
if(!f||a>(g/f.gap)**2*(rich&&k!=CAYIR?.52:1)*(wave2(x/30,z/30)*1.2+.3)||!clear(x,z,3)||far(x,z)<7||!open(x,z,2))continue;let kinds=rich&&worldKit.Mese_1&&!W.camps?GROVE[k]:f.tree,n=kinds[Math.floor(b*kinds.length)],size=TALL[n]*(1+s*.6);trees.push({n,x,z,s:size/modelHigh(n),r:t*7,ink:f.ink,veil:0,position:{x,y:size*.5,z},scale:{y:size},wide:modelWide(n)*size/modelHigh(n)*(NEWTREE[n]?.95:.8)+.3})}
for(let i=0;i<(rich?LITE?130:320:LITE?80:210);i++){let x=x0+r()*CH,z=z0+r()*CH,b=r(),s=r(),t=r(),k=mixed(kindAt(x,z),x,z);let f=flora(k);if(!f||!clear(x,z,.8)||far(x,z)<3||f.low<t||globalThis.nodeNear?.(x,z,-.2))continue;if(k==KAR&&b>.2)continue;if(tidy(k,b,i))continue;let n=b>.985?STONES[0]:rich&&b>.968&&worldKit.Cali_1&&far(x,z)>5?'Cali_1':LOWS[Math.floor(b*14)]||LOWS[i%2];if(rich&&n=='Bush_Common'&&worldKit.Cali_1)n='Cali_1';let c=n[0];if(rich&&worldKit.Grass_P1){let q=(k==KAR||!lawnOn())&&k!=CAYIR&&!W.camps&&i%(k==KAR?53:31)==7?['Fidan_1']:k!=KAR&&PHOTO[n];if(q){n=q[Math.floor(t*97)%q.length];let v=SIZES[n[0]];low.push({n,x,z,s:v[0]+s*v[1],r:t*7,ink:f.ink});continue}}low.push({n,x,z,s:n=='Cali_1'?(b<.9?.28+s*.4:.6+s*.6):c=='R'?.4+s:c=='B'?.5+s*.4:n=='Fern_1'?.4+s*.3:n[0]=='F'?.35+s*.3:.45+s*.5,r:t*7,ink:c=='R'?W.camps?0x7d6a78:0xa3aba2:f.ink})}
// devrilmiş kütükler
if(rich&&worldKit.Kutuk_1)for(let i=0;i<5;i++){let x=x0+r()*CH,z=z0+r()*CH,s=r(),t=r(),k=kindAt(x,z);if((k==ORMAN||k==SONBAHAR||k==KUL||k==MOR)&&clear(x,z,2)&&far(x,z)>5&&open(x,z,2))low.push({n:'Kutuk_1',x,z,s:1.2+s*.7,r:t*7,ink:0x5f9440})}
// zemine gömülü gerçek küçük taşlar, öbek öbek
if(rich)for(let i=0;i<(LITE?7:16);i++){let x1=x0+r()*CH,z1=z0+r()*CH,m=1+Math.floor(r()*4);for(let j=0;j<m;j++){let x=x1+(r()-.5)*1.6,z=z1+(r()-.5)*1.6,b=r(),s=r(),t=r(),k=kindAt(x,z);if(k==SU||k==DAG||k==LAV||k==KAR||far(x,z)<3.2)continue;low.push({n:STONES[Math.floor(b*3)],x,z,s:.07+s*s*.2,r:t*7,ink:W.camps?0x6a5862:0xb3aa98})}}
return{trees,low,hard:low.map(hardOf).filter(Boolean)}}
// --- geçilmeyen taşlar: yarıçapı HARD metreden büyük her taş engeldir, çakıllar değildir. Dağdaki taşların yalnız eteğe taşanları sayılır
const HARD=.5,foot={},BIN=8
function hardOf(a){if(a.n[0]!='R')return null;let f=foot[a.n]??=(()=>{let b=new T.Box3;for(let m of worldKit[a.n]){m.geo.computeBoundingBox();b.union(m.geo.boundingBox)}return{x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2,r:(b.max.x-b.min.x+b.max.z-b.min.z)/4*.92}})()
let r=f.r*a.s;if(r<HARD)return null;let c=cos(a.r)*a.s,s=sin(a.r)*a.s,x=a.x+f.x*c+f.z*s,z=a.z-f.x*s+f.z*c
if(kindAt(a.x,a.z)==DAG){if(height(a.x,a.z)>2)return null;r*=.85;let out=false;for(let i=0;i<8;i++)out||=edge(x+sin(i*pi/4)*r,z+cos(i*pi/4)*r)<.5;if(!out)return null}
return{x,z,r}}
// taşlar 8 metrelik gözlere dağıtılır, her göz çevresindeki 7 metreyi de bilir
let bins=null,ring=[]
globalThis.rocksAt=(x,z)=>{if(!W||!field.visible)return[];if(!bins){bins=new Map;for(let l of [ring,...[...tiles.values()].map(o=>o.hard)])for(let o of l){let m=o.r+7;for(let i=Math.floor((o.x-m)/BIN);i<=Math.floor((o.x+m)/BIN);i++)for(let j=Math.floor((o.z-m)/BIN);j<=Math.floor((o.z+m)/BIN);j++){let k=i+','+j,b=bins.get(k);b?b.push(o):bins.set(k,[o])}}}
return bins.get(Math.floor(x/BIN)+','+Math.floor(z/BIN))||[]}
// aynı modelin bütün kopyaları tek çizim. Malzeme oyunun kendisininkiyle ortaktır; bölge rengi, palete oranla kopyaya yazılır
const tc=new T.Color,pc=new T.Color,toneOf={Leaves_NormalTree:['leaf',1.25],Leaves_Pine:['leaf',1.25],Leaves_Cam:['leaf',1.25],Leaves_Mese:['leaf',1.25],Leaves_TwistedTree:['bush',1.25],Leaves:['grass',1.3],Grass:['grass',1.7],Rocks:['stone',1],Bitki:['leaf',1]}
// --- dolgun ağaçlar: yaprak kartlarının ışığı tek tek kart yüzüne değil, tacın yuvarlağına göre düşer; tacın içi karanlık, ucu aydınlıktır
const LEAFY={Leaves_NormalTree:'yaprak-genis',Leaves_TwistedTree:'yaprak-kucuk',Leaves_Pine:'yaprak-cam',Leaves_Cam:'dal-cam',Leaves_Mese:'dal-mese'},rough={},puffed=new Map,windU={value:0}
const WOOD={Kutuk:['p-kutuk',0xe8ddd0],Govde:['p-govde',0xd8cfc4],Kabuk:['p-kabuk',0xc9b8a6]}
function treeSkins(){skinTex('p-govde');skinTex('p-kabuk');for(let f of Object.values(LEAFY))skinTex(f)}
function puff(part,n){if(!LEAFY[part.key])return part.geo;let was=puffed.get(part.geo);if(was)return was
let g=part.geo.clone(),p=g.attributes.position;g.computeBoundingBox();let b=g.boundingBox,c=b.getCenter(new V),h=b.getSize(new V),nor=new Float32Array(p.count*3),deep=new Float32Array(p.count),pine=/Pine|Cam/.test(part.key)
for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(y-b.min.y)/h.y,wide=pine?Math.max(.12,1-k)*h.x*.5:h.x*.5;v0.set((x-(pine?0:c.x))/wide,pine?.55:(y-c.y+h.y*.1)/(h.y*.5),(z-(pine?0:c.z))/wide);deep[i]=Math.min(1,pine?Math.hypot(v0.x,v0.z)*.85+k*.2:v0.length()*.8);v0.normalize();nor.set([v0.x,v0.y,v0.z],i*3)}
g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('deep',new T.BufferAttribute(deep,1));puffed.set(part.geo,g);return g}
function roughMat(k){return rough[k]??=(()=>{let leaf=LEAFY[k],old=leaf||k=='Bitki'||WOOD[k]?null:worldMat(k),m
if(WOOD[k]){let x=skinTex(WOOD[k][0]);m=new T.MeshLambertMaterial({map:x,color:WOOD[k][1],bumpMap:x,bumpScale:4});m.customProgramCacheKey=()=>'dolgunodun';return k=='Kutuk'?m:veilPatch(m)}
if(k=='Bitki'){m=new T.MeshLambertMaterial({map:skinTex('p-bitki'),side:T.DoubleSide,alphaTest:.4});m.color.setRGB(.66,1.02,.62);m.onBeforeCompile=s=>{s.uniforms.wind=windU
s.vertexShader='uniform float wind;varying float vUp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvUp=position.y;\n#ifdef USE_INSTANCING\nfloat f=instanceMatrix[3].x*.9+instanceMatrix[3].z*.7;transformed.xz+=vec2(sin(wind*1.7+f),cos(wind*1.4+f*1.3))*.09*position.y;\n#endif')
s.fragmentShader='varying float vUp;\n'+s.fragmentShader.replace('normal *= faceDirection;','').replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;','')).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.5+.6*smoothstep(0.,.32,vUp);')};m.customProgramCacheKey=()=>'dolgunbitki';return m}
if(leaf){m=new T.MeshLambertMaterial({map:skinTex(leaf),side:T.DoubleSide,alphaTest:.42});m.color.set(LAND[0][toneOf[k][0]]).multiplyScalar(1.9);m.onBeforeCompile=s=>{Object.assign(s.uniforms,{wind:windU,sunAt:shots3?.sunDir||{value:new V(.4,.8,.3)}})
s.vertexShader='attribute float deep;varying float vDeep;varying vec3 vCr;uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDeep=deep;\n#ifdef USE_INSTANCING\nvCr=mat3(modelMatrix)*mat3(instanceMatrix)*normal;float f=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;\n#else\nvCr=mat3(modelMatrix)*normal;float f=modelMatrix[3].x*.7;\n#endif\n{transformed.xz+=vec2(sin(wind*1.3+f+position.y),cos(wind*1.1+f+position.x*2.))*.045*position.y*.2;}')
s.fragmentShader='varying float vDeep;varying vec3 vCr;uniform vec3 sunAt;\n'+s.fragmentShader.replace('normal *= faceDirection;','').replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
// ışık tacın arkasından geçerken yaprak ısınarak parlar
.replace('#include <color_fragment>','#include <color_fragment>\nfloat lit=dot(normalize(vCr),sunAt);diffuseColor.rgb*=mix(.32,1.12,smoothstep(.25,.95,vDeep));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.3,1.16,.62),smoothstep(.1,.9,lit)*.55);')
.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*(.10+.16*clamp(-lit,0.,1.))*vDeep;')}}
else if(k=='Rocks'){m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tC:U.tR,kC:U.kR,dark:U.dark});let inst='#ifdef USE_INSTANCING\nmat4 rockM=modelMatrix*instanceMatrix;\n#else\nmat4 rockM=modelMatrix;\n#endif\n'
s.vertexShader='varying vec3 vRW,vRN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+inst+'vRW=(rockM*vec4(position,1.)).xyz;vRN=normalize(mat3(rockM)*normal);')
// taş: üç yönden sarılan gerçek taş dokusu, çatlakları eğimli; üstü yosunlu
s.fragmentShader='varying vec3 vRW,vRN;uniform sampler2D tC,kC;uniform float dark;vec4 rk;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 rw=pow(abs(vRN),vec3(4.));rw/=rw.x+rw.y+rw.z;vec3 rq=vRW/2.6;vec4 kx=texture2D(kC,rq.zy),ky=texture2D(kC,rq.xz),kz=texture2D(kC,rq.xy);vec3 rc=texture2D(tC,rq.zy).rgb*rw.x+texture2D(tC,rq.xz).rgb*rw.y+texture2D(tC,rq.xy).rgb*rw.z;rk=kx*rw.x+ky*rw.y+kz*rw.z;
rc=mix(rc,vec3(dot(rc,vec3(.34))),.75)*3.1*vec3(1.12,1.,.84)*(.45+.8*rk.b);float moss=smoothstep(.55,.9,vRN.y+(.5-rk.b)*.6);rc=mix(rc,mix(vec3(.13,.19,.045),vec3(.06,.045,.055),dark)*(.6+rk.b),moss*.75);rc*=smoothstep(-.15,.4,vRW.y)*.3+.7;diffuseColor.rgb*=rc;`)
.replace('#include <normal_fragment_maps>','{vec3 rn=normalize(vRN);vec2 g=(rk.rg*2.-1.)*1.3;rn=normalize(rn+vec3(g.x*(1.-rw.x),g.y*(1.-rw.y),(rw.z>rw.x?-g.y:g.x)*(1.-rw.z)));normal=normalize((viewMatrix*vec4(rn,0.)).xyz);}')}}
else if(/^Bark/.test(k)){m=new T.MeshLambertMaterial({map:old.map,color:k=='Bark_NormalTree'?0x93806c:0xb9aea4,bumpMap:old.map,bumpScale:5})}
else return old
let name='dolgun'+(leaf?'yaprak':k=='Rocks'?'tas':'kabuk');m.customProgramCacheKey=()=>name;m.userData.rich={make:m.onBeforeCompile,key:name};return veilPatch(m)})()}
// oyunun kendi koyduğu taş ve ağaçlar da aynı görünüme geçer
function dressRich(list){if(!rich||!worldKit)return;for(let o of list){let k=Object.keys(worldMats).find(k=>worldMats[k]===o.material);if(!k||!(LEAFY[k]||k=='Rocks'||/^Bark/.test(k)))continue;if(LEAFY[k]){if(o.isInstancedMesh)continue;o.geometry=puff({key:k,geo:o.geometry})}o.material=roughMat(k)}}
class Herd{constructor(part,cap,cast,veil){if(part.key=='Bitki'&&!part.up){part.up=true;let q=part.geo.attributes.normal;for(let i=0;i<q.count;i++){v0.set(q.getX(i)*.3,1,q.getZ(i)*.3).normalize();q.setXYZ(i,v0.x,v0.y,v0.z)}}this.o=new T.InstancedMesh(rich?puff(part):part.geo,rich?roughMat(part.key):worldMat(part.key),cap);this.o.frustumCulled=false;this.o.userData.noCast=!cast;this.o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);this.cap=cap;this.key=part.key;this.n=0;this.veil=veil?veilArray(this.o):null;field.add(this.o)}
add(mx,a){if(this.n>=this.cap)return-1;this.o.setMatrixAt(this.n,mx);let k=toneOf[this.key];if(this.key=='Bitki'){tc.set(a.ink);pc.set(0x5f9440);this.o.instanceColor.setXYZ(this.n,Math.min(1.9,.35+.65*tc.r/pc.r),Math.min(1.7,.35+.65*tc.g/pc.g),Math.min(3,.35+.65*tc.b/pc.b))}else if(k){tc.set(a.ink);pc.set(rich&&this.key=='Rocks'?0xa3aba2:(rich&&LEAFY[this.key]?LAND[0]:palette())[k[0]]);this.o.instanceColor.setXYZ(this.n,tc.r/pc.r,tc.g/pc.g,tc.b/pc.b)}this.veil?.setX(this.n,a.veil);return this.n++}
end(){this.o.count=this.n;this.o.visible=this.n>0;this.o.instanceMatrix.needsUpdate=this.o.instanceColor.needsUpdate=true;if(this.veil)this.veil.needsUpdate=true;this.n=0}}
const herds={},masks=[]
// düzgün çim (cim.js): orman, çayır ve sonbahar toprağında; kül diyarında ve düz görünümde yoktur
const lawn=makeLawn(U,windU,field),LUSH={[ORMAN]:1,[CAYIR]:1,[SONBAHAR]:1},lawnOn=()=>rich&&!W.camps,lush=(x,z)=>{let p=cellAt(x,z),k=p<0?SU:kind[p];if(LUSH[k])return true;if(k!=KAR||!cold)return false;let h=chill(p,midX(p),midZ(p));return h>=0&&h<.45}
function herdOf(n,near){let k=n+(near?'+':'');return herds[k]??=(()=>{let tall=TALL[n],l=(near?worldKit[n]:worldKit[n].thin||worldKit[n]).map(m=>new Herd(m,tall?near?70:220:/Grass/.test(n)?(LITE?700:1900)*(rich?1.7:1):rich?700:300,near,near&&tall));if(near&&tall){let b={mesh:l[0].o,more:l.slice(1).map(h=>h.o),list:[]};masks.push(b);l.mask=b}return l})()}
let last={x:1e9,z:0,a:0},shown=0
const mx=new T.Matrix4,q0=new T.Quaternion,UP=new V(0,1,0),v0=new V,v1=new V
function stream(){let jump=Math.hypot(P.x-last.x,P.z-last.z),cx=Math.floor((P.x+ox)/CH),cz=Math.floor((P.z+oz)/CH),r=Math.ceil(VIEW/CH)
for(let [k,o] of tiles)if(Math.hypot((o.cx+.5)*CH-ox-P.x,(o.cz+.5)*CH-oz-P.z)>VIEW+CH*1.6){field.remove(o.mesh);o.mesh.geometry.dispose();tiles.delete(k);bins=null}
let want=[];for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){let d=Math.hypot(i,j);if(d<=r+.3&&!tiles.has((cx+i)+','+(cz+j)))want.push([d,cx+i,cz+j])}
if(want.length){want.sort((a,b)=>a[0]-b[0]);for(let [,x,z] of want.slice(0,jump>20?1e9:2)){let mesh=new T.Mesh(tileGeo(x,z),ink);mesh.userData.noCast=mesh.receiveShadow=true;field.add(mesh);tiles.set(x+','+z,{cx:x,cz:z,mesh,...grow(x,z),lawn:lawnOn()?lawn.sow(mesh,CH,lush,(x,z,r)=>globalThis.nodeNear?.(x,z,r)?.45:1):[]})}bins=null;jump=9}
if(jump<2.5&&Math.abs(sin((last.a-yaw)/2))<.06)return;last={x:P.x,z:P.z,a:yaw};shown=0
let away2=radius*cos(pitch),sx=sin(yaw),sz=cos(yaw),wide=Math.tan(C.fov*pi/360)*C.aspect*1.25,seen=(x,z,m)=>{let a=x-P.x-sx*away2,b=z-P.z-sz*away2,f=-a*sx-b*sz;return f>-m&&Math.abs(a*sz-b*sx)<Math.max(0,f)*wide+m}
for(let b of masks)b.list.length=0
lawn.begin()
for(let o of tiles.values()){lawn.add(o.lawn,seen);for(let a of o.trees){let d=Math.hypot(a.x-P.x,a.z-P.z);if(d>VIEW||!seen(a.x,a.z,9))continue;shown++;mx.compose(v0.set(a.x,rich?dip(a.x,a.z)-.07:-.06,a.z),q0.setFromAxisAngle(UP,a.r),v1.setScalar(a.s));let l=herdOf(a.n,d<CASTS),i=0;for(let h of l)i=h.add(mx,a);if(l.mask&&i>=0)l.mask.list.push([i,a])}
for(let a of o.low){let d=Math.hypot(a.x-P.x,a.z-P.z),big=a.n[0]=='R'&&a.s>1;if(d>(big?VIEW:GRASS)||!seen(a.x,a.z,3))continue;mx.compose(v0.set(a.x,big?height(a.x,a.z)-.3:rich?dip(a.x,a.z)-.02:-.03,a.z),q0.setFromAxisAngle(UP,a.r),v1.setScalar(a.s));for(let h of herdOf(a.n))h.add(mx,a)}}
for(let l of Object.values(herds))for(let h of l)h.end();lawn.end(lawnOn())}
// --- oyunun yol işlevleri büyük haritada buradan okur
// Yol beş ayaktır: her ayak üç kamp ve bir boss (sıra dunya/kurt.json'da).
// Seviye dilimleri: her bölgenin (0: Sv. 1-10, 1: 11-20, 2: 21-30, 3: 31-40) haritadaki yolları. Dilimi büyütüp küçültmek için yolların yerini değiştirmek yeter.
const ALLBANDS=[[[0],[1],[2],[3,4]],[,,,,[0],[1]]]
let BANDS=ALLBANDS[0];const zoneOf=n=>BANDS.findIndex(l=>l?.includes(n))
let legs=[],tour=[],leg=0,seenWon=0,wasAt=null
// Kamplar yolun üstünde değil, kenardaki ormanın içinde açılan toprak alanlardadır; yoldan kısa bir patikayla gidilir.
// Emre'nin çizdiği her kamp yeri bir av yeridir: orada bir çeşidin iki kampı yan yana durur (0-1 ilk çeşit, 2-3 ikinci, 4-5 üçüncü).
const GLADE=9.5,SPUR=1.7 // açıklığın yarıçapı, patikanın yarı eni (m)
function clearCamps(){places=[];let all=[];const roadFar=(x,z)=>{let b=1e9;for(let i=0;i<tour.length;i+=2)b=Math.min(b,Math.hypot(tour[i].x-x,tour[i].z-z));return b}
const cells=(x,z,r,f)=>{let k=Math.ceil(r/CELL)+1,c=cellAt(x,z);for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++){let p=c+j*N+i,d=Math.hypot(midX(p)-x,midZ(p)-z);if(p>=0&&p<N*N&&d<=r)f(p,d)}}
if(W.camps)W.legs.forEach((l,n)=>{for(let c of l.camps){let hit={...c,x:c.x-ox,z:c.z-oz,side:1,leg:n};if(c.from)hit.from=[c.from[0]-ox,c.from[1]-oz];all.push(hit);legs[n].camps.push(hit)}})
else legs.forEach((l,n)=>{l.marks.slice(1,-1).forEach((m,g)=>{for(let k=0;k<2;k++){let best=-1e9,hit=null,pair=l.camps[g*2]
// iyi yer çıkmazsa (göl, dağ kenarı) ikinci turda daha uzağa bakılır
for(let wide=0;wide<2&&best<-30;wide++)for(let ds=-75-wide*45;ds<=75+wide*45;ds+=5)for(let side of [-1,1])for(let off=22;off<=36;off+=3.5){let s=Math.max(34,Math.min(l.road-42,m+ds)),q=l.way.find(q=>q.s>=s),x=q.x+cos(q.h)*side*off,z=q.z+sin(q.h)*side*off,score=-Math.abs(ds)*.12-(off-22)*.25
if(cellAt(x,z)<0||all.some(c=>c!=pair&&Math.hypot(c.x-x,c.z-z)<34))continue
if(pair){let d=Math.hypot(pair.x-x,pair.z-z);if(d<27||d>62+wide*28)continue;score-=Math.abs(d-44)*.3}
let bad=0,tree=0;cells(x,z,GLADE+2.5,p=>{if(!free(p)||kind[p]==YOL)bad++;else if(kind[p]!=CAYIR)tree++});if(bad)score-=40+bad*4
for(let u=3;u<off;u+=2)if(!free(cellAt(q.x+cos(q.h)*side*u,q.z+sin(q.h)*side*u)))score-=60
score+=tree*.12;if(score<=best||roadFar(x,z)<16)continue;best=score;hit={x,z,s,side,h:q.h,off,leg:n,g,k,score}}
if(!hit)throw new Error('Kampa yer yok '+n+' '+g)
all.push(hit);l.camps.push(hit)}})})
// açıklık ve patikanın zemini toprak olur, ağaçlar oradan çekilir
for(let c of all){cells(c.x,c.z,GLADE+1,(p,d)=>{if(free(p)&&d<GLADE-1.2+wave2(midX(p)/3,midZ(p)/3)*2.4)kind[p]=YOL})
if(c.from){let n=Math.hypot(c.from[0]-c.x,c.from[1]-c.z);for(let u=0;u<n;u++){let w=sin(u/n*pi)*2.2;cells(c.x+(c.from[0]-c.x)*u/n-sin(c.h)*w,c.z+(c.from[1]-c.z)*u/n+cos(c.h)*w,SPUR,p=>{if(free(p))kind[p]=YOL})}}
for(let u=0;u<c.off;u+=1){let w=sin(u/c.off*pi)*2.2*(c.k?1:-1),x=c.x-cos(c.h)*c.side*(c.off-u)+sin(c.h)*w,z=c.z-sin(c.h)*c.side*(c.off-u)-cos(c.h)*w;cells(x,z,SPUR,p=>{if(free(p))kind[p]=YOL})}
places.push(c)}
for(let l of legs){let e=l.way.at(-1);places.push({x:e.x,z:e.z,boss:1,leg:legs.indexOf(l)})}}
function layLegs(){legs=W.legs.map(l=>{let w=l.way.map(([x,z])=>({x:x-ox,z:z-oz,s:0,h:0}));for(let i=1;i<w.length;i++)w[i].s=w[i-1].s+Math.hypot(w[i].x-w[i-1].x,w[i].z-w[i-1].z)
for(let i=0,h=null;i<w.length;i++){let a=w[Math.max(0,i-2)],b=w[Math.min(w.length-1,i+2)],n=Math.atan2(b.x-a.x,a.z-b.z);h=h===null?n:h+Math.atan2(sin(n-h),cos(n-h));w[i].h=h}
return {way:w,road:w.at(-1).s,marks:l.marks,camps:[]}})
tour=[];for(let l of legs){let s=tour.at(-1)?.s||0;for(let q of l.way)tour.push({...q,s:s+q.s})}
pickLeg()}
// kayıttaki yol bölgesine uymuyorsa bölgenin ilk yolu
function pickLeg(){let l=BANDS[D.z];if(!l)return;leg=l.includes(D.leg)?D.leg:l[0];D.leg=leg;seenWon=D.won[D.z]}
function layWorld(){let l=legs[leg];way=l.way;ROAD=l.road;CAMPS=l.camps.length;stops=[0,...l.camps.map(c=>c.s),ROAD];trail=stops.map((s,i)=>i&&i<=CAMPS?new V(l.camps[i-1].x,0,l.camps[i-1].z):along(s))
for(let p of places)p.mine=p.leg==leg
placeFoes()
if(leg&&!P.x&&!P.z)P.copy(trail[0])
obstacles=[];let rock=(x,z,i)=>{if(kindAt(x,z)!=SU&&kindAt(x,z)!=LAV)obstacles.push({x,z,r:1.22+i%3*.25,id:W.camps&&i*3%5==4?3:i*3%5})} // 4 mavi taşlı su gözü, kül diyarında olmaz
for(let i=0;i<14;i++){let s=ROAD*(i+.8)/15,q=along(s),h=heading(s),o=i%3==2?5.2:-5.2,x=q.x+cos(h)*o,z=q.z+sin(h)*o;if(l.camps.every(c=>Math.abs(c.s-s)>6&&Math.hypot(c.x-x,c.z-z)>13))rock(x,z,i)}
// açıklığın ormana bakan kenarında iki kaya
l.camps.forEach((c,i)=>{for(let a of [-.95,1.1])rock(c.x+(cos(c.h)*cos(a)-sin(c.h)*sin(a))*c.side*10,c.z+(sin(c.h)*cos(a)+cos(c.h)*sin(a))*c.side*10,i+(a>0?3:0))})}
// başka ayağa geçiş: oyuncu yerinde kalır, o ayağın kaldığı yerden sürer
function setLeg(n){let z=zoneOf(n),moved=z!=D.z;leg=n;D.leg=n;D.z=z;for(let e of en){remove(e.warn);remove(e)}en=[];D.count=0;D.boss=false;target=null;bossLost=0;seenWon=D.won[z];scenery();wave();save();if(moved)toast(area[z]+' · '+levelText(z))}
// boss kesilince: seviye dolduysa sonraki bölge, dolmadıysa bölgenin öbür yolu; tek yollu bölgede AFK yolun başına döner
function nextLeg(){let z=D.z,l=BANDS[z],i=l.indexOf(leg);seenWon=D.won[z];if(moveUp())return
if(i<l.length-1)return setLeg(l[i+1]);if(afk)return roadStart()
if(z+1<area.length&&D.lv<(z+1)*10)toast(area[z+1]+' '+(z+1)*10+'. seviyede')}
// bölgenin seviyesi dolduysa ve kapısı açıksa sıradaki bölge
const canMove=()=>D.lv>(D.z+1)*10&&D.open>D.z&&autoGo(D.z+1)
function moveUp(){let z=D.z+1;if(!canMove())return false;if(z<WORLDZ&&worldNo(z)==worldNo()){let n=BANDS[z][0],far=Math.hypot(legs[n].way[0].x-P.x,legs[n].way[0].z-P.z)>60;if(far&&!afk)return false;setLeg(n);if(far)roadStart();return true}
if(!afk)return false;travel(z);return true}
// her adımda: biten yolun ardından sıradakine geçilir; serbest gezen oyuncu hangi yoldaysa oranın düşmanları çıkar
// kül diyarında kamplar yoldan uzakta: o ayağın en yakın kampına uzaklık
const campNear=i=>W.camps?Math.min(...legs[i].camps.map(c=>Math.hypot(c.x-P.x,c.z-P.z))):1e9
let look=0,waited=0,warned=-1,aimAt=-1,pathAt=-1
function worldTick(d){if(!inWorld()||!W||!legs.length)return;(wasAt??=new V).copy(P)
if(D.won[D.z]>seenWon){if(loot.length&&(waited+=d)<5)return;waited=0;D.count=0;return nextLeg()}
if(afk&&!globalThis.gatherOn?.()&&!loot.length&&!en.some(e=>dist(e)<7)&&canMove()&&moveUp())return
if(afk||(look-=d)>0)return;look=.5;let here=Math.min(project(P).d,campNear(leg));if(here<45||en.some(e=>e.b&&dist(e)<20))return
let best=30,to=-1;for(let i=0;i<legs.length;i++)if(i!=leg){let w=legs[i].way;for(let j=0;j<w.length;j+=3){let m=Math.hypot(w[j].x-P.x,w[j].z-P.z);if(m<best){best=m;to=i}}if(W.camps&&campNear(i)<best){best=campNear(i);to=i}}
if(to<0)return;let z=zoneOf(to);if(z<=D.open&&!lvGap(z))setLeg(to);else if(warned!=to){warned=to;toast(area[z]+' · '+(z>D.open?'Önce '+bosses[z-1]+' yenilmeli':'Sv. '+z*10+' gerekli'))}}
const edge=(x,z)=>{let u=(x+ox)/CELL+N/2-.5,v=(z+oz)/CELL+N/2-.5,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=N-1||j>=N-1)return 1;u-=i;v-=j;let p=j*N+i;return (wall[p]*(1-u)+wall[p+1]*u)*(1-v)+(wall[p+N]*(1-u)+wall[p+N+1]*u)*v}
const lineFree=(a,b)=>{let l=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(l);for(let i=1;i<=n;i++)if(edge(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)>.5)return false;return true}
const byRoad=new V,ahead=new V
// öbür büyük haritaya geçiş: eski arazinin parçaları atılır, yenisi kurulur
let maps=[],wno=-1
const useWorld=z=>{let n=worldNo(z);if(n==wno)return;wno=n;W=maps[n];BANDS=ALLBANDS[n];for(let o of tiles.values()){field.remove(o.mesh);o.mesh.geometry.dispose()}tiles.clear();last.x=1e9;wildKey='';gateKey='';wasAt=null;aimAt=pathAt=-1;warned=-1;U.tA.value=(n?ashSoil:lawnSoil)[0];U.kA.value=(n?ashSoil:lawnSoil)[1];build();sea?.material.color.set(n?0x150a24:0x2c7f90)}
{let lay0=layRoute,near0=keepNear,lead0=lead,foes0=placeFoes,fill0=fillRoad,rest0=restSpot,start0=roadStart,go0=go,spot0=gateSpot,wild0=growWild,camp0=pitchCamps,wood0=woodland,rib0=layRibbon
layRoute=()=>inWorld()?layWorld():lay0()
// gezinti serbest: yalnız su, dağ ve dünyanın kenarı durdurur
keepNear=p=>{if(!inWorld())return near0(p)
for(let n=0;n<6;n++){let f=edge(p.x,p.z);if(f<=.5)return;let e=.5,gx=(edge(p.x+e,p.z)-edge(p.x-e,p.z))/(2*e),gz=(edge(p.x,p.z+e)-edge(p.x,p.z-e))/(2*e),g=gx*gx+gz*gz;if(g<1e-5)break;let k=Math.min(2/Math.sqrt(g),(f-.49)/g);p.x-=gx*k;p.z-=gz*k}
if(edge(p.x,p.z)<=.55)return;let best=1e9,b=null,c=cellAt(p.x,p.z);if(c>=0)for(let r=1;r<40&&!b;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){let i=c%N+x,j=(c/N|0)+y;if(i<0||j<0||i>=N||j>=N||wall[j*N+i]>.4)continue;let d=x*x+y*y;if(d<best){best=d;b=j*N+i}}
if(b){p.x=midX(b);p.z=midZ(b)}else{let q=project(p);p.x=q.x;p.z=q.z}}
// yoldan uzaktaysa ve hedef doğrudan görünmüyorsa önce yola dönülür
// oyuncu seçilen ara noktaya varmadan yenisi aranmaz: kıyı köşelerinde iki kare arasında gidip gelmesin
let held={to:null,at:new V,n:0}
const follow=(to,p)=>{if(p!==P)return step(to,p);let l=Math.hypot(held.at.x-P.x,held.at.z-P.z);if(held.to===to&&l>.9&&l<12&&held.n++<30)return held.at
let q=step(to,p);held.to=q?to:null;if(q)held.at.copy(q);held.n=0;return q}
const step=(to,p)=>{let c=cellAt(p.x,p.z);if(c<0)return null
// yürünmez karenin kenarına basılıyorsa en yakın açık kare
if(to[c]<0){let b=1e9,n=-1;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){let e=c+y*N+x;if(!(to[e]>=0))continue;let d=Math.hypot(midX(e)-p.x,midZ(e)-p.z);if(d<b){b=d;n=e}}if(n<0)return null;return byRoad.set(midX(n),0,midZ(n))}
c=to[c];byRoad.set(midX(c),0,midZ(c));for(let i=0;i<4&&to[c]>=0;i++){c=to[c];ahead.set(midX(c),0,midZ(c));if(!lineFree(p,ahead))break;byRoad.copy(ahead)}return byRoad}
// yolun dışındaki uzak bir yere (kapı, dokunulan nokta) en kısa yürünür yol
let aimTo=null
const across=(p,q)=>{let c=cellAt(q.x,q.z);if(c<0||!free(c))return null;if(c!=aimAt){aimAt=c;aimTo=spread([q],true).to}return follow(aimTo,p)}
lead=(p,q)=>{if(!inWorld())return lead0(p,q);let a=project(p);let b=project(q);if(a.d<7&&b.d<7)return lead0(p,q);if(a.d<5&&b.d>=7&&Math.abs(b.s-a.s)>7&&p!==q&&!(p===P&&q===dest&&!afk))return lead0(p,along(b.s));if(Math.hypot(q.x-p.x,q.z-p.z)<45&&lineFree(p,q))return q
if(p===P&&q===dest){let r=across(p,q);if(r)return r}
if(W.camps&&p===P){let r=across(p,q);if(r)return r} // kül diyarında kamplar yoldan uzakta, yan yolların ucunda
if(a.d<5)return lead0(p,q);return follow(legs[leg].back??=spread(way,true).to,p)||along(a.s)}
// uzun yolda düşman sıklığı eskisine yakın kalsın: kamp aralarında ikişerli gruplar
// kamplar: grup birlikte doğar; hepsi ölünce 20-30 saniye sonra birlikte geri gelir
placeFoes=()=>{if(!inWorld())return foes0();slots0=[];LANDENDS=[]
for(let [i,c] of legs[leg].camps.entries()){let u=TUR[D.z][c.g],n=CAMPSIZE[D.z][c.g][c.k],inX=-cos(c.h)*c.side,inZ=-sin(c.h)*c.side;c.list=[];c.back=0
for(let k=0;k<n;k++){let mini=c.k==1&&!k,a=(k-(c.k?1:0))/Math.max(1,n-(c.k?1:0))*pi*2+i*1.3,r=mini?0:3.6+k%2*1.2,x=c.x+inX*1.6+cos(a)*r,z=c.z+inZ*1.6+sin(a)*r,q={s:c.s,tur:u,mini,camp:u.look?1:0,at:new V(x,0,z),home:c,e:null,dead:false};c.list.push(q);slots0.push(q)}
if(i<CAMPS-1)LANDENDS.push(slots0.length)}LANDENDS.push(slots0.length,slots0.length+1)}
fillRoad=()=>{if(!inWorld())return fill0()
for(let c of legs[leg].camps){let near=Math.hypot(c.x-P.x,c.z-P.z)
for(let q of c.list)if(q.e&&!en.includes(q.e)){q.e=null;q.dead=true}
if(!c.back&&c.list.every(q=>q.dead))c.back=t+respawnIn()
if(c.back&&t>=c.back){c.back=0;c.fresh=true;for(let q of c.list)q.dead=false}
if(near>sight()+22){for(let q of c.list){let e=q.e;if(e&&e!==target){remove(e.warn);remove(e);en.splice(en.indexOf(e),1);q.e=null}if(!c.back&&!q.e)q.dead=false}}
else if(near<sight()){for(let q of c.list)if(!q.dead&&!q.e){slotNow=q;spawn(false,true);let e=q.e=en.at(-1);e.s=q.s;e.camp0=c;if(c.fresh&&near<26)burst(q.at,0xb9a4ff,1.1)}c.fresh=false}}}
restSpot=()=>{if(!inWorld())return rest0();let s=(D.boss?ROAD:project(P).s)-16;return along(Math.max(0,s))}
{let spot1=campSpot;campSpot=(i,x,z)=>{if(!inWorld())return spot1(i,x,z);let c=legs[leg].camps[i-1],k=c.side,h=c.h,o=group(land,c.x+cos(h)*k*x-sin(h)*z,0,c.z+sin(h)*k*x+cos(h)*z);o.rotation.y=-h;o.side=k;return o}}
const face=()=>{if(inWorld())yaw=-heading(Math.min(ROAD,project(P).s+4))}
roadStart=()=>{if(inWorld()&&legs.length){start0();setLeg(BANDS[D.z][0]);P.copy(trail[0]);pets.forEach((o,i)=>o.position.set(P.x+i-1,0,P.z+1))}else start0();face()}
const lap0=newLap;newLap=()=>{if(!inWorld())lap0()} // büyük haritada ayak ayak ilerlenir, bak worldTick
let away1=false
go=(...a)=>{let from=away1;away1=!!dg;if(openWorld&&!dg&&a[0]<WORLDZ&&W){useWorld(a[0]);D.z=a[0];pickLeg()}go0(...a);if(inWorld()&&W){
if(from&&wasAt)P.copy(wasAt);pets.forEach((o,i)=>o.position.set(P.x+i-1,0,P.z+1))}face()}
{let place0=placeGates,tick0=gateTick;placeGates=()=>{if(!inWorld()||!tour.length)return place0();let w=way;way=tour;try{place0()}finally{way=w}}
gateTick=d=>{worldTick(d);tick0(d)}}
// zindan kapısı bölgenin başında, başa dönüş bölgenin son bossunda, geçit haritanın son bossunda
gateSpot=k=>{if(!inWorld())return spot0(k);if(k=='next'&&worldNo()){let q=legs[0].way.find(q=>q.s>6),h=q.h;return new V(q.x-cos(h)*6,0,q.z-sin(h)*6)} // 1-40 haritasına dönüş geçidi yolun başında
if(k=='lv'){let q=legs[BANDS[D.z][0]].way.find(q=>q.s>12),c=cos(q.h)*5.6,s=sin(q.h)*5.6;return kindAt(q.x+c,q.z+s)==SU?new V(q.x-c,0,q.z-s):new V(q.x+c,0,q.z+s)}let e=k=='next'?tour.at(-1):legs[BANDS[D.z].at(-1)].way.at(-1),h=e.h,f=k=='next'?6.3:-1.6,r=k=='next'?0:5.6;return new V(e.x+sin(h)*f+cos(h)*r,0,e.z-cos(h)*f+sin(h)*r)}
growWild=()=>{if(!inWorld())return wild0();if(wildKey==='dunya'+wno)return;wildKey='dunya'+wno;for(let o of wild?.list||[]){S.remove(o);o.dispose()}
// boss alanını sancaklar çevreler
let list=[];for(let l of legs){let e=l.way.at(-1),h=e.h;for(let j=0;j<9;j++){let a=h+(j-4)*.5,x=e.x+sin(a)*9.6,z=e.z-cos(a)*9.6;list.push(j%2?{n:'Banner_1',x,z,s:1.15,r:-a}:{...thing(STONES[j%3],x,z,.95),h:1.5})}}ring=list.map(hardOf).filter(Boolean);bins=null
wild=worldKit?scatter(list):{list:[],masks:[]};if(worldKit)for(let n in TALL)herdOf(n,true);dressRich(wild.list);wild.masks=wild.masks.concat(masks)}
// bu bölgeye ait olmayan kamplar: şimdilik yalnız ateş ve çadır
layRibbon=tone=>{if(!inWorld()||!tour.length)return rib0(tone);let w=way;way=tour;try{rib0(tone)}finally{way=w}}
pitchCamps=tone=>{camp0(tone);if(!inWorld())return;land.traverse(o=>o.isMesh&&dressRich([o]));for(let p of places)if(!p.mine){if(p.boss)continue; // orada boss durur (yerinde.js)
let o=group(land,p.x,0,p.z);for(let j=0;j<6;j++)part(o,0x5b6266,sin(j*1.047)*.55,.08,cos(j*1.047)*.55,.3,.24,.3,rock)
part(o,0x4a3020,0,.16,0,.9,.15,.17).rotation.y=.7;part(o,0x4a3020,0,.2,0,.9,.15,.17).rotation.y=-.7;glow(o,0xff8a2a,0,.5,0,.38,.75,.38,cone);glow(o,0xffd76a,0,.4,0,.2,.45,.2,cone)
if(globalThis.pitchTent)pitchTent(group(land,p.x+2.7,0,p.z-2.5),-2.7,2.5);else{let e=group(land,p.x+2.4,0,p.z-1.8);part(e,0x7a6347,0,1,0,2.7,2,2.7,cone);part(e,0x4a3020,0,2.12,0,.05,.42,.05)}if(worldKit){prop('Banner_1',group(land,p.x-3,0,p.z-1.5),0,0,0,1.15,.4);prop('Crate_Wooden',group(land,p.x+1.8,0,p.z+1.9),0,0,0,.8,1)}}}
// eski zemin resmi burada görünmez; her ayakta yeniden çizilip oyunu takmasın
const ref0=refineGround,blank=document.createElement('canvas');blank.width=blank.height=4;refineGround=(...a)=>inWorld()?blank:ref0(...a)
// suya denk gelen yol süsü kalkar
woodland=theme=>{wood0(theme);if(inWorld())for(let o of land.children.slice())if(edge(o.position.x,o.position.z)>.3||!obstacles.some(q=>q.x==o.position.x&&q.z==o.position.z)&&places.some(c=>!c.boss&&Math.hypot(c.x-o.position.x,c.z-o.position.z)<13))remove(o)}
}
worldRadar=(g,dot)=>{g.globalAlpha=.8;g.drawImage(base,-SIZE/2-ox,-SIZE/2-oz,SIZE,SIZE);g.globalAlpha=1;let q=quest();for(let p of places)if(Math.hypot(p.x-P.x,p.z-P.z)<60&&(!p.mine||!p.boss))dot(p,p.mine&&p.g===q?.g?2.2:1.2,p.boss?'#d884e8':p.mine&&p.g===q?.g?'#ffd24a':'#e0c79a')}
// dağın yanında kamera dağın içine girmez, üstünden bakar
{let base0=cameraPose;cameraPose=()=>{base0();if(!inWorld()||!W||!worldKit)return;let y=height(C.position.x,C.position.z)+1.2;if(y>1.3&&C.position.y<y){C.position.y=y;C.lookAt(P.x,.83,P.z);C.updateMatrixWorld()}}}
let pose0=cameraPose;cameraPose=()=>{pose0();let on=inWorld()&&!!worldKit&&!!W;field.visible=on;ground.visible=!on;if(shots3)shots3.mix.uniforms.reach.value=on?.5:1;if(!on)return
S.fog.near=radius+VIEW*.35;S.fog.far=radius+VIEW-3
let m=landFor(ground.material!==groundMat);if(m!==ink){ink=m;for(let o of tiles.values())o.mesh.material=m}
if(LITE)stoneRoad(rich);windU.value=t;sea.position.set(P.x,rich?-.42:-.3,P.z);stream()}
// telefonda bölge yolu da kabartılı taş olur (bilgisayarda bunu parlak.js yapar)
let roadMat=null,sandMat=null
function stoneRoad(on){if(!ribbon)return;if(!on){if(ribbon.material===roadMat)ribbon.material=sandMat;return}if(ribbon.material===roadMat)return
roadMat??=(()=>{let n=skinTex('yol-tas-n');n.colorSpace=T.NoColorSpace;let m=new T.MeshLambertMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,map:skinTex('yol-tas')});m.onBeforeCompile=s=>{s.uniforms.tN={value:n};s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;')
s.fragmentShader='varying vec3 vW;uniform sampler2D tN;vec4 rn;\n'+s.fragmentShader.replace('#include <map_fragment>','{vec2 q=vW.xz/3.1;rn=texture2D(tN,q);float e=(1.-abs(vMapUv.x*2.-1.))*3.4+(rn.b-.45)*1.6;diffuseColor=vec4(texture2D(map,q).rgb*(.55+.85*rn.b)*1.15,smoothstep(.35,.75,e));}').replace('#include <normal_fragment_maps>','{vec2 g=(rn.rg*2.-1.)*1.2;normal=normalize((viewMatrix*vec4(g.x,1.,-g.y,0.)).xyz);}')}
m.customProgramCacheKey=()=>'dunyatasyol';return m})()
sandMat=ribbon.material;ribbon.material=roadMat}
const made={},landFor=wet=>made[(wet?'islak':'kuru')+rich]??=(rich?richMat:landMat)(wet?wetLand():new T.MeshLambertMaterial,wet?'islak':'kuru')
let busy=false
// first: oyun açılırken kendiliğinden (menüleri kapatmaz, inemezse sessizce eski yolda kalır)
enterWorld=async first=>{if(busy)return;busy=true;try{if(!W){if(!first)toast('Yeni harita açılıyor');let w=await Promise.all(['kurt','kul'].map(async f=>{let r=await fetch('dunya/'+f+'.json?v='+PV);if(!r.ok)throw r.status;return r.json()})),from=texWait.length;w[1].camps=true;ashSoil=[tile('z-orman'),plainTile('z-orman-k')];lawnSoil=[tile('z-cim'),plainTile('z-cim-k')];Object.assign(U,{tA:{value:lawnSoil[0]},tB:{value:tile('z-toprak')},tC:{value:tile('z-tas')},kA:{value:lawnSoil[1]},kB:{value:plainTile('z-toprak-k')},tR:{value:tile('z-tas-net')},kR:{value:plainTile('z-tas-net-k')},tD:{value:tile('z-yaprak')},kD:{value:plainTile('z-yaprak-k')}});treeSkins();skinTex('p-bitki');skinTex('p-kutuk');for(let i=0;!worldKit&&i<400;i++)await new Promise(r=>setTimeout(r,50));await plantTrees();await Promise.all(texWait.slice(from));maps=w;useWorld(dg?dg.back.z:D.z)
ink=landFor(false);sea=new T.Mesh(new T.PlaneGeometry(320,320).rotateX(-pi/2),new T.MeshLambertMaterial({color:wno?0x150a24:0x2c7f90,transparent:true,opacity:.78}));field.add(sea);S.add(field)}
if(first){while(!worldKit)await new Promise(r=>setTimeout(r,50));if(!isOn('world'))return}
if(dg&&!first)dgLeave();openWorld=true;gateKey='';last.x=1e9;if(!first){if(D.z<WORLDZ)go(D.z)}else if(inWorld()){pickLeg();for(let e of en){remove(e.warn);remove(e)}en=[];for(let a of loot)pickup(a);loot=[];target=dest=null;D.boss=false;D.count=0;P.set(0,0,0);scenery();P.copy(trail[0]);pets.forEach((o,i)=>o.position.set(P.x+i-1,0,P.z+1));yaw=-heading(4);wave();cameraPose()}}
catch(e){console.error('Büyük harita açılamadı',e);if(!first)toast('Yeni harita açılamadı, bağlantını kontrol edip tekrar dene')}finally{busy=false;worldWait=false}}
// yeni harita varsayılandır; Ayarlar'dan eski yola dönülür
worldWait=R.isWebGLRenderer&&isOn('world');if(worldWait)enterWorld(true)
{let set0=setShow;setShow=k=>{set0(k);if(k=='world')isOn(k)?enterWorld():leaveWorld()}}
leaveWorld=()=>{stoneRoad(false);if(dg)dgLeave();openWorld=false;gateKey='';if(D.z<WORLDZ)go(D.z)}
// hava.js sorar: burası karlı mı
globalThis.snowAt=(x,z)=>{let p=W?cellAt(x,z):-1;return p>=0&&land0[p]==KAR?1:0}
globalThis.richWorld=on=>{rich=on;for(let k in herds){for(let h of herds[k]){field.remove(h.o);h.o.dispose()}delete herds[k]}masks.length=0;for(let o of tiles.values()){field.remove(o.mesh);o.mesh.geometry.dispose()}tiles.clear();last.x=1e9;wildKey='';if(D.z<WORLDZ)go(D.z)}
globalThis.isRich=()=>rich
// isaret.js: dokunulan yerin en yakın yürünür, oyuncudan ulaşılabilir karesi (en çok 30 m ötesi)
globalThis.worldSpot=q=>{let reach=spread([P],true).far,i0=Math.floor((q.x+ox)/CELL+N/2),j0=Math.floor((q.z+oz)/CELL+N/2),best=1e9,hit=-1
for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){let i=i0+x,j=j0+y,d=x*x+y*y;if(i<1||j<1||i>=N-1||j>=N-1||d>=best||d>225)continue;let p=j*N+i;if(free(p)&&wall[p]<.3&&reach[p]<65535){best=d;hit=p}}
return hit<0?null:best?new V(midX(hit),0,midZ(hit)):q.clone()}
// oyuncudan q'ya yürünür yol, köşeleri düzleştirilmiş
let pathTo=null
globalThis.worldPath=q=>{let c=cellAt(q.x,q.z);if(c<0)return null;if(c!=pathAt){pathAt=c;pathTo=spread([q],true).to}
let from=P,out=[];for(let n=0;n<400;n++){if(lineFree(from,q)){out.push(q);return out}
let p=cellAt(from.x,from.z),good=null
// duvara değen karede en yakın açık kareden başlanır
if(p<0)return null;if(pathTo[p]<0){let b=1e9,near=-1;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){let e=p+y*N+x;if(!(pathTo[e]>=0))continue;let d=x*x+y*y;if(d<b){b=d;near=e}}if(near<0)return null;p=near;good=new V(midX(p),0,midZ(p))}
for(let i=1;pathTo[p]>=0;i++){p=pathTo[p];if(i>1&&i%3)continue;let m=new V(midX(p),0,midZ(p));if(i>1&&!lineFree(from,m))break;good=m}
if(!good)return null;out.push(good);from=good}return out}
globalThis.worldRoads={get legs(){return legs},get leg(){return leg},get done(){return D.won[D.z]>seenWon},zoneOf,setLeg} // yerinde.js
globalThis.worldInfo=()=>({field,ox,oz,base,size:SIZE,trees:shown,tiles:tiles.size,edge,places,bosses:legs.map((l,i)=>({at:l.way.at(-1),z:zoneOf(i),on:i==leg})),open,start:legs[0]?.way,wild:(x,z)=>{let c=cellAt(x,z);if(c<0||gap[c]>65000)return null;let k=kind[c];return{k,far:gap[c]*CELL}},
// meslek.js: maden, bitki ve köyün yerinden ağaçlar çekilsin diye çevre yeniden dikilir
replant(){for(let o of tiles.values()){field.remove(o.mesh);o.mesh.geometry.dispose()}tiles.clear();bins=null;last.x=1e9},rich:dressRich,slots:()=>slots0,camps:()=>legs[leg]?.camps||[]})
})()
// GM menüsünden açılan kare sayacı: çizilen gerçek kareyi sayar, eski yolla büyük haritayı karşılaştırmak için
let fpsBox=null
function showFps(){if(fpsBox){fpsBox.remove();fpsBox=null;return closeMenu()}fpsBox=document.createElement('div');fpsBox.style.cssText='position:fixed;left:50%;top:calc(var(--safe,8px) + 104px);transform:translateX(-50%);z-index:6;padding:3px 9px;border-radius:8px;background:#000b;color:#fff;font:600 13px system-ui;pointer-events:none';fpsBox.textContent='… FPS';document.body.append(fpsBox);closeMenu()}
{let shake0=shakeView,n=0,from=performance.now();shakeView=(...a)=>{n++;let now=performance.now();if(now-from>1000){if(fpsBox)fpsBox.textContent=Math.round(n*1000/(now-from))+' FPS';n=0;from=now}return shake0(...a)}}
