// Kapılar ve çadırlar. Dört kapının her biri ayrı biçimdedir: lv zindanın demirli ahşap kapısı, next iki harita arasındaki büyük taş halka,
// back yolun başına dönen dikili taşlar, exit zindandan çıkan kemer. Kamplarda üç çadır dolaşır: branda, beylik otağı, deri çadır.
// Hepsi burada kodla kurulur, dosya indirmez. Kapıların yeri ve çalışması gates.js'te, çadırların yeri path.js ve dunya.js'tedir.
;(()=>{if(!R.isWebGLRenderer)return
const lin=h=>{let c=new T.Color(h);return[c.r,c.g,c.b]},mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),step=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const dice=s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5>>>0)/4294967296),hash=(x,y,z)=>{let s=Math.sin(x*12.99+y*78.23+z*37.72)*43758.5;return s-Math.floor(s)}
// --- dokular: gri çizilir, rengi köşelerden gelir. draw her lekeyi kenarlardan taşırarak döşenebilir yapar
function paint(n,base,draw){let c=document.createElement('canvas');c.width=c.height=n;let g=c.getContext('2d'),r=dice(n*7+base.length);g.fillStyle=base;g.fillRect(0,0,n,n)
draw(g,r,(x,y,f)=>{for(let i of [-n,0,n])for(let j of [-n,0,n]){g.save();g.translate(x+i,y+j);f(g);g.restore()}})
let x=new T.CanvasTexture(c);x.wrapS=x.wrapT=T.RepeatWrapping;x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x}
const blob=(w,h,a)=>g=>{g.rotate(a);g.scale(w,h);g.beginPath();g.arc(0,0,1,0,7);g.fill()}
const stoneTex=()=>paint(256,'#c2c0bc',(g,r,at)=>{for(let i=0;i<260;i++){let v=r();g.fillStyle=v<.5?'rgba(70,68,70,.07)':'rgba(255,252,245,.08)';at(r()*256,r()*256,blob(6+r()*26,4+r()*14,r()*3))}
for(let i=0;i<2600;i++){let v=r();g.fillStyle=v<.55?'rgba(40,38,42,.28)':'rgba(255,255,250,.3)';at(r()*256,r()*256,blob(.5+r()*1.3,.5+r()*.9,r()*3))}
g.lineCap='round';for(let i=0;i<9;i++){let a=r()*6,l=[[0,0]];for(let k=0;k<9;k++){a+=(r()-.5)*1.3;l.push([l.at(-1)[0]+Math.cos(a)*9,l.at(-1)[1]+Math.sin(a)*9])}at(r()*256,r()*256,g=>{for(let [o,s] of [[1,'rgba(255,255,255,.3)'],[0,'rgba(30,28,32,.6)']]){g.strokeStyle=s;g.lineWidth=1.2;g.beginPath();for(let p of l)g.lineTo(p[0]+o,p[1]+o);g.stroke()}})}})
const woodTex=()=>paint(256,'#b9b0a6',(g,r,at)=>{for(let i=0;i<420;i++){let v=r();g.fillStyle=v<.6?'rgba(45,32,24,.2)':'rgba(255,240,215,.16)';at(r()*256,r()*256,blob(.5+r()*1.6,16+r()*70,0))}
for(let i=0;i<5;i++)at(r()*256,r()*256,g=>{for(let k=5;k;k--){g.strokeStyle='rgba(40,26,18,.35)';g.lineWidth=1.4;g.beginPath();g.ellipse(0,0,k*1.7,k*4.2,0,0,7);g.stroke()}})})
const linenTex=()=>paint(512,'#e2ddd4',(g,r,at)=>{for(let i=0;i<90;i++){g.fillStyle=r()<.6?'rgba(90,72,50,.06)':'rgba(255,255,255,.09)';at(r()*512,r()*512,blob(14+r()*60,12+r()*44,r()*3))}
for(let i=0;i<512;i+=3){g.fillStyle=`rgba(60,48,36,${.07+r()*.1})`;g.fillRect(i,0,1,512);g.fillStyle=`rgba(60,48,36,${.06+r()*.09})`;g.fillRect(0,i,512,1)}
// dikiş: iki kumaş arasındaki kabarık bant ve iplikler
for(let x of [0,256]){g.fillStyle='rgba(50,36,24,.34)';g.fillRect(x+4,0,2,512);g.fillStyle='rgba(255,250,240,.28)';g.fillRect(x+14,0,2,512);for(let y=0;y<512;y+=16){g.fillStyle='rgba(70,50,32,.6)';g.fillRect(x+6,y,8,3)}}
for(let i=0;i<14;i++){g.fillStyle='rgba(58,38,22,.16)';at(r()*512,r()*512,blob(5+r()*12,5+r()*10,r()*3))}})
const mats={},mat=k=>mats[k]??=({
stone:()=>{let x=stoneTex();return new T.MeshLambertMaterial({map:x,bumpMap:x,bumpScale:3,vertexColors:true})},
wood:()=>{let x=woodTex();return new T.MeshLambertMaterial({map:x,bumpMap:x,bumpScale:3,vertexColors:true})},
iron:()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.55}),
linen:()=>{let x=linenTex();return new T.MeshLambertMaterial({map:x,bumpMap:x,bumpScale:1.5,color:new T.Color(1.3,1.3,1.3),vertexColors:true,side:T.DoubleSide})}})[k]()
// --- kurucu: parçalar tek geometride toplanır. c renk, soft yumuşak yüz, moss yosun payı, dark: dipte kararma boyu, uv: doku sıklığı
const MOSS=lin(0x4d6a26),SNOWY=lin(0xe9f1f8)
function weld(list,o={}){let pos=[],nor=[],uv=[],col=[],a=new V,b=new V,c=new V,n=new V,id=0
for(let p of list){let g=p.g.index?p.g.toNonIndexed():p.g,q=g.attributes.position,N=[],tone=.86+.28*hash(++id,3,7),du=hash(id,1,2)*5,dv=hash(id,5,9)*5,own=p.keepUv&&g.attributes.uv,sum={}
for(let i=0;i<q.count;i+=3){a.fromBufferAttribute(q,i);b.fromBufferAttribute(q,i+1);c.fromBufferAttribute(q,i+2);n.copy(c).sub(b).cross(va.copy(a).sub(b));if(p.soft)for(let v of [a,b,c]){let k=Math.round(v.x*500)+','+Math.round(v.y*500)+','+Math.round(v.z*500);(sum[k]??=new V).add(n)}n.normalize();N.push(n.clone())}
for(let i=0;i<q.count;i++){a.fromBufferAttribute(q,i);let f=N[i/3|0],m=p.soft?sum[Math.round(a.x*500)+','+Math.round(a.y*500)+','+Math.round(a.z*500)].clone().normalize():f
pos.push(a.x,a.y,a.z);nor.push(m.x,m.y,m.z);let s=p.uv??.9
if(own)uv.push(own.getX(i),own.getY(i));else if(p.along){let t_=p.along=='x'?[f.y*f.y>.5?a.z:a.y,a.x]:[f.x*f.x>.5?a.z:a.x,a.y];uv.push(t_[0]*s+du,t_[1]*s*.5+dv)}else uv.push((Math.abs(f.x)>.6?a.z:a.x)*s+du,(Math.abs(f.y)>.6?a.z:a.y)*s+dv)
let k=p.col?p.col(a,m):p.c,sh=tone*(p.dark===0?1:.5+.5*step(-.1,p.dark??.9,a.y));k=k.map(x=>x*sh);let h=hash(Math.round(a.x*4),Math.round(a.y*4),Math.round(a.z*4))
if(p.moss)k=mix(k,MOSS,p.moss*step(.3,.85,m.y+h*.3)*(.55+.45*h));if(o.snow)k=mix(k,o.snow>1?SNOWY.map(x=>x*o.snow):SNOWY,step(.3,.6,m.y+(h-.5)*.25));col.push(...k)}}
let g=new T.BufferGeometry;for(let [k,v,s] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,s));g.computeBoundingSphere();return g}
// kenarı pahlı taş
function block(w,h,d,e=.045,chip=.03){let g=new T.BoxGeometry(w,h,d,3,3,3),p=g.attributes.position,half=[w/2,h/2,d/2];for(let i=0;i<p.count;i++){let v=[p.getX(i),p.getY(i),p.getZ(i)],inn=v.map((x,j)=>{let m=half[j]-e,u=x/half[j];return Math.abs(u)>.9?Math.sign(u)*m:Math.sign(u)*m*.5}),out=v.map((x,j)=>Math.abs(x/half[j])>.9?Math.sign(x):0),l=Math.hypot(...out)||1;p.setXYZ(i,...inn.map((x,j)=>x+out[j]/l*e*(l>1?1.25:1)))}return chip?chipped(g,chip):g}
const put=(g,x,y,z,rz=0,ry=0,rx=0)=>{if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);return g.translate(x,y,z)}
// kemer taşı: dışa doğru genişler; a açısı yukarıdan saat yönünde
function wedge(r0,r1,a,wide,d,chip=.03){let r=(r0+r1)/2,g=block(2*r*Math.tan(wide/2)-.025,r1-r0,d,.05,chip),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(r+p.getY(i))/r);return g.translate(0,r,0).rotateZ(-a)}
function boulder(r,x,y,z,s=[1,1,1],seed=1){let g=new T.IcosahedronGeometry(1,4),p=g.attributes.position;for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i),c=p.getZ(i),f=1+.16*Math.sin(a*2.7+seed)*Math.sin(b*3.1+seed*2)+.1*Math.sin(c*5.3+seed*3+a*3)+.05*Math.sin(b*9+seed)*Math.sin(a*8+c*7);
let q=Math.max(Math.abs(a),Math.abs(b),Math.abs(c));f*=.82+.25/Math.max(.72,q*1.1)*.7;p.setXYZ(i,a*f*r*s[0]+x,b*f*r*s[1]+y,c*f*r*s[2]+z)}return g}
const tube=(a,b,r0,r1=r0,n=6)=>{let u=new V(...a),w=new V(...b),d=w.clone().sub(u),l=d.length();return new T.CylinderGeometry(r1,r0,l,n,1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize())).translate((u.x+w.x)/2,(u.y+w.y)/2,(u.z+w.z)/2)}
globalThis.kapiKit={weld,tube,block,put,mat,lin,mix} // lamba.js aynı kurucuyu kullanır
const mesh=(o,g,k)=>{let m=new T.Mesh(g,mat(k));m.castShadow=m.receiveShadow=true;o.add(m);return m}
// --- kapının içi: dönen derin girdap. k ortadan kenara 0-1; bakış yönüne göre kat kat kayar, içi derin görünür
const clock_={value:0}
const warp=c=>new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{tN:{value:noiseTex},time:clock_,ink:{value:new T.Color(c)},live:{value:1},own:{value:0},fade:{value:1},mid:{value:new T.Vector2}},
vertexShader:'attribute float k;varying float vK;varying vec3 vP,vE;void main(){vK=k;vP=position;vE=position-(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying float vK;varying vec3 vP,vE;uniform vec3 ink;uniform vec2 mid;uniform float time,live,own,fade;'+NOISE+`
vec2 spin(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
void main(){if(own>.004&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<own)discard;
vec2 par=vE.xy/max(abs(vE.z),.35);float tm=time*mix(.12,1.,live);vec3 hue=pow(ink,vec3(1.7))*.8,c=hue*.05;float wob=ns(vP.xy*5.+tm*1.3)*.6+ns(vP.xy*11.-tm*1.9)*.4;
for(int i=0;i<3;i++){float f=float(i),z=.15+f*.75;vec2 p=vP.xy-mid+par*z;float r=length(p);vec2 q=spin(p,tm*(.75-f*.17)+3.4/(r+.55));float n=ns(q*(2.6+f*1.3)+f*17.)*.62+ns(q*(6.5+f*2.)+f*5.+tm*.4)*.38;float w=pow(1.-abs(2.*n-1.),4.);c+=mix(hue,ink,.5*w)*w*(.8-f*.2)*smoothstep(-.1,.8,r)*live;}
vec2 m=vP.xy-mid+par*1.4;c+=mix(ink,vec3(1.),.2)*exp(-dot(m,m)*5.)*.7*live*(.85+.15*sin(time*2.4));
float rim=smoothstep(.74,1.,vK+(wob-.5)*.26);c+=mix(hue,ink,rim)*rim*rim*mix(.14,1.7,live);
gl_FragColor=vec4(c,mix(.9,.97,live)*smoothstep(1.,.975,vK)*fade);
#include <colorspace_fragment>
}`})
function pane(line,mid){let n=line.length,M=6,pos=[],k=[],idx=[];for(let j=0;j<=M;j++)for(let p of line){pos.push(mid[0]+(p[0]-mid[0])*j/M,mid[1]+(p[1]-mid[1])*j/M,0);k.push(j/M)}
for(let j=0;j<M;j++)for(let i=0;i<n;i++){let a=j*n+i,b=j*n+(i+1)%n;idx.push(a,a+n,b,b,a+n,b+n)}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('k',new T.Float32BufferAttribute(k,1));g.setIndex(idx);g.computeBoundingSphere();return g}
// --- taşa oyulmuş ışıklı harfler
let runeTex=null
const runes=()=>runeTex??=(()=>{let c=document.createElement('canvas');c.width=512;c.height=64;let g=c.getContext('2d');g.lineCap='round';g.lineJoin='round'
let L=[[[2,0,2,8],[2,1,6,3],[2,4,6,6]],[[2,0,2,8],[6,0,6,8],[2,2,6,6]],[[4,0,4,8],[1,3,4,0],[4,0,7,3]],[[1,0,7,8],[7,0,1,8]],[[4,0,7,3],[7,3,4,6],[4,6,1,3],[1,3,4,0],[4,6,4,8]],[[2,0,2,8],[2,0,6,3],[6,3,2,5],[2,5,6,8]],[[4,0,4,8],[1,2,7,6]],[[6,0,2,4],[2,4,6,8]]]
L.forEach((l,i)=>{for(let [w,s] of [[13,'#ffffff38'],[5.5,'#fff']]){g.lineWidth=w;g.strokeStyle=s;for(let [a,b,c,d] of l){g.beginPath();g.moveTo(i*64+12+a*5,10+b*5.5);g.lineTo(i*64+12+c*5,10+d*5.5);g.stroke()}}})
let x=new T.CanvasTexture(c);return x})()
const runeMat=c=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{map:{value:runes()},time:clock_,ink:{value:new T.Color(c)},live:{value:1},own:{value:0},fade:{value:1}},vertexShader:'attribute float k;varying vec2 u;varying float vK;void main(){u=uv;vK=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying vec2 u;varying float vK;uniform sampler2D map;uniform vec3 ink;uniform float time,live,own,fade;void main(){float a=texture2D(map,u).a,w=.55+.45*sin(time*1.8-vK*6.283);gl_FragColor=vec4((ink+.12)*a*mix(.22,1.1+1.5*w*w,live)*(1.-own)*fade,1.);\n#include <colorspace_fragment>\n}'})
// at: [x,y,z,dönüş,boy]
function runeSet(at){let pos=[],uv=[],k=[],idx=[];at.forEach(([x,y,z,a,s],i)=>{let n=i*4,c=Math.cos(a),q=Math.sin(a);for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]]){let X=(u-.5)*s,Y=(v-.5)*s;pos.push(x+X*c-Y*q,y+X*q+Y*c,z);uv.push((i*3%8+u)/8,v);k.push(i/at.length)}idx.push(n,n+1,n+2,n,n+2,n+3)});let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('k',new T.Float32BufferAttribute(k,1));g.setIndex(idx);g.computeBoundingSphere();return g}
// --- kapıdan süzülen ışık taneleri; yerleri ekran kartında hesaplanır
const moteMat=c=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:clock_,ink:{value:new T.Color(c)},live:{value:1},fade:{value:1},size:{value:1}},vertexShader:'attribute vec3 seed;varying float a;uniform float time,size,live;void main(){float u=fract(time*(.1+.12*seed.x)+seed.y);vec3 p=position;p.z+=u*(.5+seed.z*1.3);p.y+=u*(.3+seed.x*1.1);p.x+=sin(u*5.+seed.z*6.)*.2;a=sin(u*3.14159)*live;vec4 q=viewMatrix*modelMatrix*vec4(p,1.);gl_PointSize=size*(.5+seed.z)/-q.z;gl_Position=projectionMatrix*q;}',
fragmentShader:'varying float a;uniform vec3 ink;uniform float fade;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4((ink*2.2+.35)*a*fade*smoothstep(1.,.1,d),1.);\n#include <colorspace_fragment>\n}'})
function motes(o,c,line,mid,n){let r=dice(line.length*91),pos=[],seed=[];for(let i=0;i<n;i++){let p=line[Math.floor(r()*line.length)],k=.35+.6*Math.sqrt(r());pos.push(mid[0]+(p[0]-mid[0])*k,mid[1]+(p[1]-mid[1])*k,.05);seed.push(r(),r(),r())}let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('seed',new T.Float32BufferAttribute(seed,3));let m=new T.Points(g,moteMat(c));m.frustumCulled=false;o.add(m);return m}
// yere vuran ışık
let poolTex=null
function pool(o,c,w,d,z){poolTex??=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.35,'#8a8a8a');f.addColorStop(.7,'#262626');f.addColorStop(1,'#000');g.fillStyle=f;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()
let m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-pi/2),new T.MeshBasicMaterial({map:poolTex,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.position.set(0,.06,z);m.userData.noCast=true;m.renderOrder=1;o.add(m);return m}
// --- sivri kemer: a yarı açıklık, y0 ayakların boyu, r kemerin yarıçapı
const gothic=(a,y0,r)=>{let end=Math.acos((r-a)/r),at=(s,u,q=r)=>[s*(Math.cos(u*end)*q-(r-a)),y0+Math.sin(u*end)*q];return{end,at,top:at(1,1)[1],roof:x=>y0+Math.sqrt(Math.max(0,r*r-(Math.abs(x)+r-a)**2)),
line(){let l=[[a,0],[a,y0*.5]];for(let i=0;i<=10;i++)l.push(at(1,i/10));for(let i=9;i>=0;i--)l.push(at(-1,i/10));l.push([-a,y0*.5],[-a,0]);for(let i=1;i<4;i++)l.push([-a+2*a*i/4,0]);return l}}}
function archStones(G,a,y0,r,c,d,wide,n){let list=[],h=y0/3
for(let s of [-1,1]){for(let i=0;i<3;i++){let w=wide+(i%2?-.05:.07);list.push({g:put(block(w,h-.02,d+(i%2?0:.06)),s*(a+w/2),h*(i+.5),0),c,moss:.6})}
for(let i=0;i<n;i++){let u=(i+.5)/n*G.end,g=wedge(r,r+wide*(i%2?1:1.1),pi/2-u,G.end/n,d+(i%2?.05:0));if(s<0)g=g.scale(-1,1,1);g.translate(-s*(r-a),y0,0);if(s<0){let p=g.attributes.position;g.index.array.reverse()}list.push({g,c,moss:.5})}}return list}
Object.assign(kapiKit,{gothic,archStones}) // kalinti.js
const GREY=lin(0x8b8a90),DARKS=lin(0x6a6870),WARM=lin(0xa39580),COLD=lin(0x7f8796),OAK=lin(0x7a5234),IRON=lin(0x3c3e46),GOLD=lin(0xc08a3a)
const KIND={
// zindan: kayaya gömülü mahzen, iki kanatlı kapı
lv(o,c){let a=1.05,y0=1.45,r=1.75,G=gothic(a,y0,r),L=archStones(G,a,y0,r,GREY,.85,.5,5),wood=[],iron=[]
L.push({g:put(block(.5,.78,1,.07),0,G.top+.3,.04),c:WARM,moss:.3},{g:put(block(4.9,.17,1.15,.05),0,.085,.72),c:DARKS,moss:.5},{g:put(block(3.5,.17,.75,.05),0,.25,.5),c:GREY,moss:.4})
for(let s of [-1,1]){let x=s*2.06;L.push({g:put(block(.86,.42,.95,.06),x,.3,.1),c:DARKS,moss:.5});for(let i=0;i<4;i++)L.push({g:put(block(.66-i*.02,.56,.72-i*.02),x,.77+i*.57,.06,0,(i%2-.5)*.05),c:GREY,moss:.6});L.push({g:put(block(.84,.2,.9,.05),x,2.86,.06),c:WARM,moss:.6},{g:new T.CylinderGeometry(.03,.42,.72,4,1).rotateY(pi/4).translate(x,3.3,.06),c:GREY,moss:.5})
iron.push({g:tube([x,1.9,.4],[x,2.02,.86],.03),c:IRON},{g:new T.CylinderGeometry(.19,.1,.17,8,1,true).translate(x,2.1,.88),c:IRON},{g:new T.CylinderGeometry(.16,.1,.1,8).translate(x,2.08,.88),c:lin(0x1a1512)},{g:new T.TorusGeometry(.19,.02,4,12).rotateX(pi/2).translate(x,2.19,.88),c:IRON})}
for(let [R1,x,y,z,s,k] of [[2.15,0,1.5,-2.05,[1.15,1.15,.72],1],[1.5,-1.9,.85,-1.35,[1,1.1,.75],4],[1.55,1.95,.75,-1.45,[1,1.15,.8],7],[1,-2.95,.3,-.6,[1,.85,.9],3],[.9,2.95,.25,-.55,[1,.9,1],9],[.95,.5,3.15,-1.2,[1.3,.75,.8],5],[.5,-2.75,.1,.55,[1,.8,1],6],[.36,2.8,.08,.7,[1,.8,1],2]])L.push({g:boulder(R1,x,y,z,s,k),c:k%2?COLD:GREY,soft:true,moss:.95,uv:.6})
let hole=new T.Mesh(pane(G.line(),[0,1.35]),new T.MeshBasicMaterial({color:0x07050c}));hole.position.z=-.4;
o.leaf=[-1,1].map(s=>{let W=[],I=[],w=(a-.02)/4;for(let i=0;i<4;i++){let x0=i*w,g=new T.BoxGeometry(w-.018,1,.11,2,1,1),p=g.attributes.position;for(let j=0;j<p.count;j++){let x=p.getX(j)+x0+w/2;p.setXYZ(j,-s*x,p.getY(j)>0?G.roof(s*(a-x))-.035:.34,p.getZ(j)+hash(i,s,2)*.03)}if(s>0)g.index.array.reverse();W.push({g,c:mix(OAK,lin(0x553522),hash(i,s,5)),along:'y',dark:1.2,uv:1.6})}
for(let y of [.62,1.3,1.98]){I.push({g:put(new T.BoxGeometry(.86,.11,.17),-s*.45,y,.015),c:IRON});for(let i=0;i<4;i++)I.push({g:new T.SphereGeometry(.035,6,4).translate(-s*(.12+i*.24),y,.1),c:lin(0x8a8c96)})}
I.push({g:new T.TorusGeometry(.1,.018,5,14).translate(-s*.86,1.58,.13),c:GOLD},{g:new T.SphereGeometry(.04,6,5).translate(-s*.86,1.68,.1),c:IRON})
let q=group(o,s*(a-.01),0,.16);mesh(q,weld(W),'wood');mesh(q,weld(I),'iron');q.side=s;return q})
// seviye yetmeyince kapıyı tutan zincir
let chain=[];for(let s of [-1,1])for(let i=0;i<13;i++){let u=(i+.5)/13,x=(u-.5)*2.1,y=1.5+s*(u-.5)*1.15-.1*sin(pi*u);chain.push({g:new T.TorusGeometry(.07,.019,4,8).scale(1.45,1,1).rotateX(i%2?pi/2:0).rotateZ(s*.5).translate(x,y,.33),c:lin(0x70727c)})}
chain.push({g:put(block(.34,.38,.14,.04,0),0,1.42,.38),c:GOLD},{g:new T.TorusGeometry(.11,.028,5,12,pi).translate(0,1.61,.38),c:lin(0x8a8c96)},{g:new T.CylinderGeometry(.035,.035,.03,8).rotateX(pi/2).translate(0,1.42,.46),c:lin(0x111114)})
o.chain=mesh(o,weld(chain),'iron');o.add(hole);mesh(o,weld(L),'stone');mesh(o,weld(iron),'iron');o.fires=[-1,1].map(s=>flameAt(o,s*2.06,2.06,.88,.62))
return{line:G.line(),mid:[0,1.45],z:-.1,runes:[[0,G.top+.3,.56,0,.4],...[1,2,3].flatMap(i=>[-1,1].map(s=>{let [x,y]=G.at(s,(i+.5)/5,r+.26);return[x,y,.47,-s*(pi/2-(i+.5)/5*G.end),.3]}))],pool:[4.6,3.6,1.5],sign:4.5,n:22}},
// geçit: rünlü taş halka
next(o,c){let r0=1.5,r1=2.02,y=2.1,L=[],n=14,at=[];for(let i=0;i<n;i++){let a=(i+.5)*2*pi/n,big=i%2;L.push({g:wedge(r0,r1+(big?.06:-.03),a,2*pi/n,.62+(big?.08:0),.04).translate(0,y,0),c:big?COLD:GREY,moss:.6});at.push([Math.sin(a)*1.77,y+Math.cos(a)*1.77,.38,-a,.36])}
// dört yöndeki boynuzlar
for(let [a,h] of [[0,.95],[pi/2,.62],[-pi/2,.62],[.72,.5],[-.72,.5]]){L.push({g:wedge(r1-.06,r1+.26,a,.34,.78,.03).translate(0,y,0),c:WARM,moss:.4},{g:new T.CylinderGeometry(.02,.2,h,5,3).translate(0,r1+.24+h/2,0).rotateZ(-a).translate(0,y,0),c:DARKS,moss:.3})}
L.push({g:put(block(5.3,.2,1.9,.06),0,.1,.05),c:DARKS,moss:.6},{g:put(block(4.3,.2,1.5,.06),0,.29,.02),c:GREY,moss:.5},{g:put(block(3,.22,1.1,.06),0,.49,0),c:COLD,moss:.4})
for(let s of [-1,1]){L.push({g:put(block(.9,.75,.95,.08),s*1.5,.9,0,-s*.5),c:GREY,moss:.5},{g:put(block(.72,.34,.72,.06),s*2.95,.2,.4),c:DARKS,moss:.6},{g:put(new T.CylinderGeometry(.2,.33,1.5,4,3).rotateY(pi/4),s*2.95,1.1,.4),c:GREY,moss:.6});at.push([s*2.95,1.1,.68,0,.38])}
for(let [x,z,r] of [[-2.5,1.35,.26],[2.3,-.95,.34],[-2.6,-.7,.4],[2.75,1.3,.18]])L.push({g:boulder(r,x,r*.4,z,[1,.75,1],x),c:GREY,soft:true,moss:.9})
mesh(o,weld(L),'stone');gems(o,c,[[-2.95,2.35,.4,.17,.5],[2.95,2.35,.4,.17,.5],[0,y+r1+.02,.42,.13,.3]])
// halkadan kopup havada asılı kalan taşlar
let F=[];for(let [x,h,z,s] of [[-2.35,3.9,.1,.24],[2.45,3.6,-.1,.2],[-1.6,4.55,-.2,.17],[1.5,4.7,.15,.19],[2.75,2.95,.1,.13],[-2.8,3.1,-.15,.14]])F.push({g:put(block(s*1.5,s,s,.03,.04),x,h,z,x*.7,h),c:GREY,dark:0,moss:.4});o.drift=mesh(o,weld(F),'stone')
return{line:Array.from({length:40},(_,i)=>[Math.sin(-i*pi/20)*(r0+.03),y+Math.cos(i*pi/20)*(r0+.03)]),mid:[0,y],z:0,runes:at,pool:[6.4,4.6,1.7],sign:5.6,n:34}},
// dönüş: birbirine eğilen iki dikili taş
back(o,c){let WARM=lin(0xcbbd9f),GREY=lin(0xb9b6b2),DARKS=lin(0xa79c8c),L=[],at=[],line=[];for(let s of [-1,1]){let g=new T.CylinderGeometry(.13,.46,3.5,7,12).translate(0,1.75,0),p=g.attributes.position;for(let i=0;i<p.count;i++){let h=p.getY(i)/3.5;p.setXYZ(i,p.getX(i)+s*(1.42+.42*Math.sin(h*2.5)-h*h*1.35),p.getY(i),p.getZ(i)*.82)}
L.push({g:chipped(g,.07),c:WARM,moss:.55});for(let [h,w] of [[.55,1.04],[2.05,.8]]){let x=s*(1.42+.42*Math.sin(h/3.5*2.5)-(h/3.5)**2*1.35);L.push({g:put(block(w*.94,.16,w*.8,.04),x,h,0,s*(h>1?.16:-.1)),c:DARKS,moss:.4})}
for(let h of [.98,1.5,2.55]){let u=h/3.5;at.push([s*(1.42+.42*Math.sin(u*2.5)-u*u*1.35),h,.44-.3*u+.02,s*(u>.5?.25:-.1),.34])}
L.push({g:put(block(1.15,.2,1.15,.06),s*1.45,.08,0,0,s*.2),c:DARKS,moss:.7})}
for(let i=0;i<9;i++){let a=(i-4)*.36;L.push({g:put(block(.46,.12,.36,.04,.04),Math.sin(a)*2.15,.05,Math.cos(a)*2.15-.3,0,a),c:i%2?GREY:WARM,moss:.6})}
L.push({g:boulder(.36,-2.25,.1,-.3,[1,.7,1],3),c:WARM,soft:true,moss:.9},{g:boulder(.28,2.3,.08,.45,[1,.7,1],5),c:GREY,soft:true,moss:.9})
mesh(o,weld(L),'stone');gems(o,c,[[0,3.55,0,.2,.56]])
for(let i=0;i<36;i++){let a=i*pi/18;line.push([-Math.sin(a)*1.06,1.62+Math.cos(a)*1.4])}
return{line,mid:[0,1.62],z:0,runes:at,pool:[4.4,3.4,1.1],sign:4.5,n:22}},
// zindan çıkışı: kemerden gün ışığı girer
exit(o,c){let a=.95,y0=1.35,r=1.55,G=gothic(a,y0,r),L=archStones(G,a,y0,r,COLD,.7,.44,5)
L.push({g:put(block(.44,.62,.84,.06),0,G.top+.24,.03),c:WARM},{g:put(block(3.3,.16,1.1,.05),0,.08,.4),c:DARKS},{g:put(block(2.5,.14,.7,.05),0,.22,.25),c:GREY});for(let s of [-1,1])L.push({g:put(block(.6,.34,.86,.06),s*1.2,.24,.02),c:DARKS})
mesh(o,weld(L),'stone');return{line:G.line(),mid:[0,1.4],z:0,runes:[[0,G.top+.24,.47,0,.34]],pool:[3.8,3,1.2],sign:3.65,n:16}}}
// havada dönen kristaller
function gems(o,c,l){let m=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(1.5)});o.gems=l.map(([x,y,z,r,h])=>{let g=new T.CylinderGeometry(0,r,h*.62,5,1).translate(0,h*.31,0).toNonIndexed(),k=new T.CylinderGeometry(r,0,h*.38,5,1).translate(0,-h*.19,0).toNonIndexed(),q=[g,k].map(g=>({g,c:null,dark:0,col:(a,n)=>{let l=.35+.65*Math.max(0,n.x*.5+n.y*.5+.35);return[l,l,l]}})),e=new T.Mesh(weld(q),m);m.vertexColors=true;e.position.set(x,y,z);e.y0=y;e.userData.noCast=true;o.add(e);return e});o.gemMat=m;m.ink=m.color.clone()}
buildGate=k=>{let o=group(),c=GATES[k].c,q=KIND[k](o,c)
let w=new T.Mesh(pane(q.line,q.mid),warp(c));w.position.z=q.z;w.material.uniforms.mid.value.set(...q.mid);o.add(w);let r=new T.Mesh(runeSet(q.runes),runeMat(c));o.add(r);let m=motes(o,c,q.line,q.mid,LITE?q.n>>1:q.n);m.position.z=q.z;let p=pool(o,c,...q.pool)
o.lit=[w,r,m].map(x=>x.material.uniforms);o.size=m.material.uniforms.size;o.pool=p;o.mark=ring(o,c,1.25);o.mark.position.z=1.5;o.mark.scale.set(.8,.8,1);o.mark.userData.noCast=true
o.sign=sign();o.sign.position.y=q.sign;o.add(o.sign);o.sign.layers.set(mood?1:0);o.on=null;o.turn=.1
// her çizimde çağrılır: shut kilitli mi, d geçen süre
o.show=(d,shut)=>{let far=o.position.distanceTo(C.position),near=o.position.distanceTo(P),want=shut?0:1;o.on=o.on===null?want:o.on+(want-o.on)*Math.min(1,d*3);clock_.value=t
let fade=Math.min(1,Math.max(0,(S.fog.far-far)/9)),own=o.userData.veil?.own.value||0;for(let u of o.lit){u.live.value=o.on;u.fade.value=fade;if(u.own)u.own.value=own}
o.size.value=R.domElement.height*.075;p.material.opacity=(.1+.34*o.on+.04*sin(t*2.4)*o.on)*fade*(k=='exit'?.6:1);o.mark.material.transparent=true;o.mark.material.opacity=.25+.55*o.on
if(o.leaf){let goal=shut?0:near<7.5?1.75:.34;o.turn+=(goal-o.turn)*(1-Math.exp(-d*(goal>1?4.5:2.5)));for(let l of o.leaf)l.rotation.y=l.side*o.turn;o.chain.visible=shut;w.visible=!shut;for(let f of o.fires)f.visible=!!mood}
if(o.gems){for(let [i,g] of o.gems.entries()){g.rotation.y=t*.9+i*2;g.position.y=g.y0+.06*sin(t*1.6+i*2)}o.gemMat.color.copy(o.gemMat.ink).multiplyScalar(.25+.75*o.on)}
if(o.drift){o.drift.position.y=.09*sin(t*.9);o.drift.rotation.z=.012*sin(t*.6)}}
return o}

// ====================== çadırlar ======================
const sheet=(nu,nv,f)=>{let g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){let a=u.getX(i),b=1-u.getY(i),q=f(a,b);p.setXYZ(i,q[0],q[1],q[2]);if(q[3]!==undefined)u.setXY(i,q[3],q[4])}return g}
const cloth=(g,c,more)=>({g,c,soft:true,keepUv:true,dark:.55,...more}),rope=(a,b)=>({g:tube(a,b,.014,.014,4),c:lin(0xb59a6c),dark:0}),peg=(x,z)=>({g:put(new T.CylinderGeometry(.03,.02,.3,5),x,.1,z,x*.18,0,-z*.12),c:OAK}),pole=(a,b,r=.05)=>({g:tube(a,b,r,r*.8,7),c:mix(OAK,lin(0xa98a66),.4),along:'y',dark:0,uv:1.5})
// yatak: serili post, yuvarlanmış battaniye
const bed=(x,z,a,c)=>[{g:put(block(.72,.1,1.6,.05,.03),x,.1,z,0,a),c,dark:0},{g:put(new T.CylinderGeometry(.14,.14,.66,9).rotateZ(pi/2),x+Math.sin(a)*-.62,.24,z-Math.cos(a)*.62,0,a),c:mix(c,[.6,.5,.35],.5),dark:0}]
const TENT={
// branda: çatal direkli, açık ağızlı sefer çadırı
branda(c){let H=2.15,A=1.55,Z=1.7,F=[],W=[],dip=u=>.13*Math.sin(pi*u)
for(let s of [-1,1]){F.push(cloth(sheet(12,8,(u,v)=>{let z=(u-.5)*2*(Z+.12*(1-v)),sag=Math.sin(pi*v)*(.17+.05*Math.sin(pi*u*4)**2);return[s*(A*v**.94-sag*.55),Math.max(.05,(H-dip(u))*(1-v)-sag*.45+.11*v*Math.abs(Math.sin(pi*u*4))),z,u*1.5,v*.9]}),c))
// ağzı: yana açılıp bağlanmış iki kanat
F.push(cloth(sheet(5,6,(u,v)=>{let e=s*A*v**.94*.97,y=Math.max(.06,H*(1-v)*.985),w=u*v*.95,f=.06*Math.sin(u*9)*v;return[e+s*w*.42+f*.5,y+.02*w,Z+w*.8+f,u*.5,v*.9]}),c.map(x=>x*.9)))
// arkası kapalı
F.push(cloth(sheet(5,6,(u,v)=>[s*A*v**.94*u*.98,Math.max(.03,H*(1-v)*.98),-Z+.07*Math.sin(u*pi)*v,u*.5,v*.9]),c.map(x=>x*.85)))
for(let z of [Z+.06,-Z-.06])W.push(pole([s*(A+.08),0,z],[-s*.2,H+.34,z],.052))
for(let i=0;i<4;i++){let z=(i-1.5)/1.5*Z*.86;W.push(rope([s*A*.98,.14,z],[s*(A+.42),.05,z]),peg(s*(A+.45),z))}}
W.push(pole([0,H-.02,-Z-.35],[0,H-.02,Z+.35],.045));for(let z of [Z+.06,-Z-.06])W.push({g:new T.TorusGeometry(.075,.035,5,9).translate(0,H+.03,z),c:lin(0xb59a6c),dark:0})
W.push(rope([0,H,-Z-.3],[0,.05,-Z-1.25]),peg(0,-Z-1.28))
// yamalar
for(let [s,u,v,w] of [[1,.68,.55,.17],[-1,.3,.62,.2],[1,.25,.34,.13]])F.push(cloth(sheet(2,2,(a,b)=>{let V2=v+(b-.5)*w*.9,sag=Math.sin(pi*V2)*.19;return[s*(A*V2**.94-sag*.55+.022),H*(1-V2)-sag*.45+.05,((u-.5)*2+(a-.5)*w*1.2)*Z,a*.3+.2,b*.3]}),mix(c,lin(0x6e4a2c),.55)))
return[F,W.concat(bed(-.62,-.35,.06,lin(0x7d5a3c)),{g:put(block(.42,.36,.34,.08,.04),.7,.2,-.75,0,.5),c:lin(0x8a6a3e),dark:0})]},
// otağ: çizgili, saçaklı, flamalı
otag(c,c2){let n=12,R0=1.78,R1=1.6,E=1.86,H=1.5,top=3.05,F=[],W=[],roof=v=>top-(top-H)*(1-(1-v)**1.75)
for(let i=0;i<n;i++){let a0=i*2*pi/n-pi/n,w=2*pi/n,k=i%2?c:c2,pt=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r]
// çatı dilimi
F.push(cloth(sheet(4,9,(u,v)=>{let r=.07+(E-.07)*v,a=a0+w*u,q=Math.sin(pi*u)*.06*v,[x,z]=pt(a,r-q);return[x,roof(v)-q*.8,z,u*.5,v*1.1]}),k,{dark:0}))
// saçak: dilim dilim sarkar
F.push(cloth(sheet(6,2,(u,v)=>{let [x,z]=pt(a0+w*u,E+.02+.03*v);return[x,H-.01-v*(.1+.2*Math.sin(pi*u)),z,u*.5,v*.2]}),i%2?c2:c,{dark:0}))
// duvar; ön dilim kapıdır
if(i)F.push(cloth(sheet(5,4,(u,v)=>{let r=R1+(R0-R1)*v+.035*Math.sin(u*pi*4)*v,[x,z]=pt(a0+w*u,r);return[x,(H+.06)*(1-v)+.03,z,u*.5,v*.8]}),k.map(x=>x*.92)))
else for(let s of [-1,1])F.push(cloth(sheet(6,7,(u,v)=>{let tie=1-.62*Math.sin(pi*Math.min(1,v*1.12))**2,a=s*(w/2)*(1-u*.72*tie),r=R1+(R0-R1)*v+.05*Math.sin(u*11)+.05,[x,z]=pt(a,r);return[x,(H+.06)*(1-v)+.03,z,u*.5,v*.8]}),k))
if(i%2==0&&i){let a=a0,[x,z]=pt(a,E),[x1,z1]=pt(a,E+.95);W.push(rope([x,H,z],[x1,.06,z1]),peg(x1,z1))}}
for(let s of [-1,1]){let a=s*pi/n;W.push(pole([Math.sin(a)*(R0+.03),0,Math.cos(a)*(R0+.03)],[Math.sin(a)*(R1+.08),H+.04,Math.cos(a)*(R1+.08)],.045))}
W.push(pole([0,0,0],[0,top+.75,0],.05),{g:new T.SphereGeometry(.09,8,6).translate(0,top+.78,0),c:GOLD,dark:0},{g:new T.CylinderGeometry(.05,.15,.2,8).translate(0,top+.02,0),c:GOLD,dark:0})
F.push(cloth(sheet(7,2,(u,v)=>[.05+u*.85,top+.68-(v-.5)*.34*(1-u*.92)-.17-u*.06,.07*Math.sin(u*6.5)*u,u*.4,v*.2]),c,{dark:0}))
return[F,W.concat(bed(-.65,-.5,.5,lin(0x6b2f2a)),{g:put(block(.62,.4,.42,.05,.02),.75,.22,-.5,0,-.6),c:OAK,along:'y',dark:0},{g:put(block(.66,.08,.46,.03,0),.75,.45,-.5,0,-.6),c:GOLD,dark:0})]},
// deri çadır: çatallanan sırıklar, boyalı kuşak, dibinde taşlar
deri(c,c2){let n=10,Rr=1.68,H=2.85,F=[],W=[],L=[],open=.3
let skin_=(a,v)=>{let k=1-v,r=.1+(Rr-.1)*v-.1*Math.sin(pi*v)-.05*v*Math.sin(a*n/2+pi/2)**2;return[Math.sin(a)*r,H*k+.03,Math.cos(a)*r+.12*k]}
let band=(a)=>{let v=1-a.y/H,z=Math.abs((Math.atan2(a.x,a.z)*n/pi/1)%1-.5);return v>.6&&v<.68||Math.abs(v-.8)<.02?c2:v<.16?c.map(x=>x*.38):v>.93?c.map(x=>x*.6):c}
// ağzı önde, üçgen açıklık; örtüsü yana kıvrık
F.push(cloth(sheet(44,20,(u,v)=>{let gap=open*step(.34,1,v)*1.15,a=gap+(2*pi-2*gap)*u;let q=skin_(a,v);return[...q,u*3,v*1.3]}),c,{col:band}))
for(let s of [-1,1])F.push(cloth(sheet(5,8,(u,v)=>{let y=.36+.64*v,a=s*open*step(.34,1,y)*1.15,q=skin_(a,y),w=u*.55*step(0,.5,v);return[q[0]+s*w*.72,q[1]+.02,q[2]+w*.5+.07*Math.sin(u*4)+.02,u*.4,v]}),c.map(x=>x*.82),{}))
for(let i=0;i<8;i++){let a=(i+.5)*pi/4,p=skin_(a,1),q=skin_(a,0),d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],k=1.16+.05*hash(i,2,1);W.push(pole([p[0]*.99,0,p[2]*.99],[p[0]+d[0]*k*1.04,p[1]+d[1]*k,p[2]+d[2]*k*1.04],.042))}
W.push({g:new T.TorusGeometry(.13,.035,5,12).rotateX(pi/2).translate(0,H-.02,.12),c:lin(0xb59a6c),dark:0})
// ağzı tutan kemik iğneler
for(let i=0;i<4;i++){let y=1.95+i*.19,z=skin_(0,1-y/H)[2]+.04;W.push({g:tube([-.11,y,z],[.11,y+.03,z],.016,.01,5),c:lin(0xe6dcc4),dark:0})}
for(let i=0;i<13;i++){let a=.5+i*(2*pi-1)/12,r=.13+.06*hash(i,4,4);L.push({g:boulder(r,Math.sin(a)*(Rr+.1),r*.35,Math.cos(a)*(Rr+.1),[1,.8,1],i),c:GREY,soft:true,moss:.5})}
return[F,W.concat(bed(-.5,-.4,.3,lin(0x5d4630))),L]}}
const TENTS=[['branda',lin(0xcdb78a)],['otag',lin(0x9c2f26),lin(0xdccba6)],['deri',lin(0xb58e62),lin(0x8c3a22)]],ASHY=[['branda',lin(0x6d6068)],['otag',lin(0x3a2c44),lin(0x8a3a2a)],['deri',lin(0x5d4a4c),lin(0xb04a20)]]
const shapes={},shapeOf=(i,look)=>shapes[i+look]??=(()=>{let [k,...c]=(look=='kul'?ASHY:TENTS)[i],l=TENT[k](...c),o={snow:look=='kar'};return l.map(x=>weld(x,o))})()
// o: kampın çadır yeri (group), x z: ateşin o gruptaki yeri. Ağzı ateşe bakar. Kendi köşesi çadırın yerinden seçilir, kamp hep aynı çadırı gösterir
let firm=[]
globalThis.pitchTent=(o,x,z)=>{let w=o.getWorldPosition(new V),big=inWorld(),look=big?inAsh()?'kul':globalThis.snowAt?.(w.x,w.z)?'kar':'':D.z>3?'kul':D.z==3?'kar':'',i=Math.floor(hash(Math.round(w.x),2,Math.round(w.z))*3)%3
let e=group(o);e.rotation.y=Math.atan2(x,z);shapeOf(i,look).forEach((g,j)=>mesh(e,g,['linen','wood','stone'][j]));if(big)firm.push({x:w.x,z:w.z,r:1.45,on:o})}
{let r0=globalThis.rocksAt;if(r0)globalThis.rocksAt=(x,z)=>{let l=r0(x,z),q=firm.filter(f=>Math.abs(f.x-x)<9&&Math.abs(f.z-z)<9);let g=gates.lv;if(g?.visible&&Math.abs(g.position.x-x)<9&&Math.abs(g.position.z-z)<9){let s=sin(g.rotation.y),c=cos(g.rotation.y);q.push({x:g.position.x-s*1.9,z:g.position.z-c*1.9,r:1.7})}return q.length?l.concat(q):l}}
// oyun adımı durduğunda da (açılışta, bölge değişince) kapılar dönmeye devam eder
{let pose0=cameraPose,seen=0;cameraPose=()=>{pose0();let d=Math.min(.1,Math.max(0,t-seen));seen=t;for(let k in gates)if(gates[k].visible)gates[k].show?.(d,gateShut(k))}}
{let p0=pitchCamps;pitchCamps=tone=>{firm=[];p0(tone)}}
})()
