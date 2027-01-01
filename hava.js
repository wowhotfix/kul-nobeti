// Hava durumu: bölgeye göre yağmur, kar ve kül yağışı. Yalnız görüntüdür, ara sıra başlayıp diner.
// Tek çizim çağrısı; taneler ekran kartında hareket eder. Telefonda sayı azdır, çözünürlük kendiliğinden düştükçe daha da azalır.
// w/h tane boyu, fall düşme hızı, wind yana kayma, sway salınım, dim güneşi ne kadar kısar, n bilgisayardaki tane sayısı
const RAIN={n:2300,w:.034,h:.95,fall:16,wind:2.2,sway:0,a:.62,c:0xcfe4f2,c2:0xcfe4f2,dim:.28},SNOW={n:2300,w:.13,h:.13,fall:1.7,wind:.7,sway:.35,a:.95,c:0xffffff,c2:0xe6f4ff,dim:.12},ASH={n:1500,w:.12,h:.12,fall:.95,wind:.5,sway:.5,a:.8,c:0xc9bfd2,c2:0x8d8398,dim:.15}
const SKYFALL=[RAIN,{...RAIN,n:1700,wind:3.4},{...ASH,c2:0xff8a3a},SNOW,ASH,{...RAIN,wind:-2.6}]
// kül diyarında ince kül ve köz zerresi yağar
const ASHFALL={...ASH,c2:0xff5a1e}
// yağmur sürenin onda birinde yağar; kar ve kül kendi saatiyle, yaklaşık yarı yarıya. on: yağış süresi, off: ara (saniye, en az ve en çok)
const spell=(on,off)=>({on,off,goal:0,till:null,now:0}),RAINTIME=spell([45,75],[360,720]),DUSTTIME=spell([70,140],[80,150])
let sleet=null,wet=0,wetForce=0
// saat bölge değişince ve zindanda da işler; till ilk çağrıda turun rastgele bir yerinden başlar
function tickSpell(c,d){let len=()=>{let [a,b]=c.goal?c.on:c.off;return a+rand()*(b-a)}
if(c.till===null){let on=c.on[0]+c.on[1],off=c.off[0]+c.off[1];c.goal=+(rand()<on/(on+off));c.till=t+len()*rand()}
while(t>c.till){c.goal=1-c.goal;c.till+=len()}
c.now+=Math.max(-d/6,Math.min(d/6,(wetForce?+(wetForce>0):c.goal)-c.now));return c.now}
function makeSleet(){let g=new T.InstancedBufferGeometry,q=new T.PlaneGeometry(1,1),seed=new Float32Array(6900);for(let i=0;i<6900;i++)seed[i]=rand()
g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);g.setAttribute('seed',new T.InstancedBufferAttribute(seed,3))
let U={};for(let k of ['time','fall','wind','sway','alpha','streak'])U[k]={value:0};U.mid={value:P};U.size={value:new T.Vector2};U.c={value:new T.Color};U.c2={value:new T.Color}
let m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,toneMapped:false,uniforms:U,
vertexShader:'attribute vec3 seed;uniform float time,fall,wind,sway,streak;uniform vec3 mid;uniform vec2 size;varying vec2 u;varying float k,near;void main(){u=uv;k=fract(seed.x*91.7);vec3 B=vec3(34.,14.,34.),p=seed*B;float s=.8+.4*fract(seed.z*57.3);p.y-=time*fall*s;p.x+=time*wind*s;p.xz+=sway*vec2(sin(time*1.3+seed.y*40.),cos(time*1.1+seed.x*40.));p=mod(p-vec3(mid.x,0.,mid.z),B);p+=vec3(mid.x-17.,0.,mid.z-17.);'
+'vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=streak>.5?normalize(vec3(-wind,fall,0.)):vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);near=smoothstep(2.,5.,distance(p,cameraPosition));p+=r*position.x*size.x*(.7+.6*k)+up*position.y*size.y*(.7+.6*k);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
fragmentShader:'uniform vec3 c,c2;uniform float alpha,streak;varying vec2 u;varying float k,near;void main(){vec2 q=u*2.-1.;float a=streak>.5?(1.-abs(q.x))*u.y*(1.-u.y)*4.:smoothstep(1.,.35,length(q));gl_FragColor=vec4(mix(c,c2,step(.7,k)),a*alpha*near);\n#include <colorspace_fragment>\n}'})
let o=new T.Mesh(g,m);o.frustumCulled=false;o.layers.set(1);o.renderOrder=-1;S.add(o);return o}
// wetForce: GM menüsünden 1 açık, -1 kapalı, 0 kendi halinde
// Büyük haritada yağış, üstünde durulan zemine göre değişir: karlı yerde yağmurun yerini kar alır, sınırda ikisi birden yağar.
// snowy: yağışın ne kadarı kar (0-1). rainy: yalnız yağmurun gücü; su birikintisi, yağmur sesi ve ayak sıçraması buna bakar
let flakes=null,snowy=0,rainy=0
const RINGS=[[0,0]];for(let r of [6,12])for(let a=0;a<6;a++)RINGS.push([sin(a*pi/3+r)*r,cos(a*pi/3+r)*r])
const snowNear=()=>{let f=inWorld()&&globalThis.snowAt;return f?RINGS.reduce((n,[x,z])=>n+f(P.x+x,P.z+z),0)/RINGS.length:0}
function pour(o,k,much){let u=o.material.uniforms,few=LITE?.26*Math.max(0,1-Math.max(0,sharpAt-2)*.3):1;o.visible=much>0;o.geometry.instanceCount=Math.floor(k.n*few*much)
u.time.value=t%2000;for(let q of ['fall','wind','sway'])u[q].value=k[q];u.alpha.value=k.a;u.streak.value=+(k.fall>5);u.size.value.set(k.w*(LITE?1.35:1),k.h);u.c.value.set(k.c);u.c2.value.set(k.c2)}
const dry=()=>{if(sleet)sleet.visible=false;if(flakes)flakes.visible=false;rainy=0}
function weather(d){let k=inAsh()?ASHFALL:SKYFALL[lookZ()];if(dg||!k){dry();wet=0;return}
let rain=tickSpell(RAINTIME,d),dust=tickSpell(DUSTTIME,d),here=k.fall>5?rain:dust
let near=snowNear();snowy=here+dust>0?snowy+Math.max(-d/2,Math.min(d/2,near-snowy)):near
wet=here*(1-snowy)+dust*snowy
if(mood)sun.intensity=mood.power*(1-(k.dim+(SNOW.dim-k.dim)*snowy)*wet)
if(wet<=0)return dry()
rainy=k.fall>5?here*(1-snowy):0
if(snowy<1)pour(sleet??=makeSleet(),k,here*(1-snowy));else if(sleet)sleet.visible=false
if(snowy>0)pour(flakes??=makeSleet(),SNOW,dust*snowy);else if(flakes)flakes.visible=false}
if(R.isWebGLRenderer){let pose0=cameraPose,seen=0;cameraPose=()=>{pose0();let d=Math.min(.2,Math.max(0,t-seen));seen=t;weather(d);globalThis.rainSound?.(rainy)}}
