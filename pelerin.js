// Pelerin: T0 lacivert, T1 kömür grisi, T2 yanık siyah. Küçük bir kumaş benzetimi: üst kenarı omuz kemiklerine bağlı,
// kalanı sarkar, koşunca arkaya açılır, dönünce geride kalır. Sırtın ve bacakların önüne geçemez.
// Noktalar karakterin kendi uzayındadır (boy ~1,86), o yüzden ışınlanınca ya da harita değişince savrulmaz.
const CU=7,CV=12,CR=19 // benzetim sütunu ve satırı, çizilen sütun
const CAPES={T0:{wide:.2,y:1.49,lift:.05,z:-.175,side:.085,back:.215,drop:1.12},T1:{wide:.2,y:1.49,lift:.05,z:-.175,side:.085,back:.215,drop:1.12},T2:{wide:.225,y:1.505,lift:.09,z:-.195,side:.1,back:.275,drop:1.16}}
let mantle=null,mantleStill=false
// dokular çizilir, indirilmez: T0 altın şeritli lacivert, T1 bakır şeritli kömür, T2 alt ucu yırtık ve kor kenarlı siyah
function clothTex(set){let c=document.createElement('canvas'),w=c.width=256,h=c.height=512,g=c.getContext('2d'),s=7,rnd=()=>(s=s*16807%2147483647)/2147483647
if(set!='T2'){let T1=set=='T1';g.fillStyle=T1?'#1b1d26':'#1c2848';g.fillRect(0,0,w,h);let f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'rgba(5,8,22,.45)');f.addColorStop(.35,'rgba(5,8,22,0)');f.addColorStop(1,'rgba(5,8,22,.3)');g.fillStyle=f;g.fillRect(0,0,w,h)
g.strokeStyle=T1?'#8f5a26':'#a87c30';g.lineWidth=7;g.strokeRect(9,-20,w-18,h+8);g.strokeStyle='rgba(185,138,53,.55)';g.lineWidth=2;g.strokeRect(19,-20,w-38,h-2)}
else{let f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#1d191b');f.addColorStop(.55,'#2a1c1c');f.addColorStop(1,'#5a1a10');g.fillStyle=f;g.fillRect(0,0,w,h)
let cut=[[0,h]];for(let x=0;x<=w;x+=12)cut.push([x,h-8-rnd()*62*(x/12%2?1:.25)]);cut.push([w,h]);g.strokeStyle='#c2441a';g.lineWidth=5;g.beginPath();cut.slice(1,-1).forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.stroke()
g.globalCompositeOperation='destination-out';g.beginPath();cut.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.fill();g.globalCompositeOperation='source-atop'}
for(let i=0;i<2600;i++){let v=rnd()>.5;g.fillStyle=v?'rgba(255,255,255,.035)':'rgba(0,0,0,.08)';g.fillRect(rnd()*w,rnd()*h,v?1:2,6+rnd()*22)}
let x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return x}
function makeMantle(){let g=new T.BufferGeometry,n=CR*CV,uv=[],ix=[];for(let j=0;j<CV;j++)for(let i=0;i<CR;i++){uv.push(i/(CR-1),1-j/(CV-1));if(i<CR-1&&j<CV-1){let a=j*CR+i;ix.push(a,a+1,a+CR,a+1,a+CR+1,a+CR)}}
g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
let o=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.95,metalness:0,side:T.DoubleSide,alphaTest:.5,envMap:forgeEnv,envMapIntensity:.55}));o.frustumCulled=false;o.visible=false;rig.root.add(o)
let q=()=>new Float32Array(CU*CV*3),links=[],at=(i,j)=>j*CU+i
for(let j=0;j<CV;j++)for(let i=0;i<CU;i++){if(j<CV-1)links.push([at(i,j),at(i,j+1),0,1]);if(i<CU-1)links.push([at(i,j),at(i+1,j),1,1]);if(i<CU-1&&j<CV-1)links.push([at(i,j),at(i+1,j+1),2,.5],[at(i+1,j),at(i,j+1),2,.5]);if(j<CV-2)links.push([at(i,j),at(i,j+2),0,.35])}
return{o,p:q(),old:q(),links,maps:{},set:'',yaw:0,time:0,wind:0,side:0}}
const capeInv=new T.Matrix4,capeMat=new T.Matrix4,capeUp=new V,capeQ=new T.Quaternion
// kemikle birlikte hareket eden nokta: modelin düz duruşundaki yerinden bugünkü yerine
function bonePoint(name,x,y,z,out){let b=rig.b[name],i=rig.bones.indexOf(b);return out.set(x,y,z).applyMatrix4(rig.skel.boneInverses[i]).applyMatrix4(capeMat.multiplyMatrices(capeInv,b.matrixWorld))}
function dropMantle(m,set){let k=CAPES[set];m.set=set;m.o.material.map=m.maps[set]??=clothTex(set);m.o.material.needsUpdate=true
let rest=m.rest=new Float32Array(CU*CV*3);for(let j=0;j<CV;j++)for(let i=0;i<CU;i++){let u=i/(CU-1)*2-1,v=j/(CV-1);rest.set([u*k.wide*(1+.42*v),k.y+k.lift*u*u*(1-v)-k.drop*v,(k.z+k.side*u*u)*(1-Math.min(1,v*11))-(k.back+.055*v)*Math.min(1,v*11)],(j*CU+i)*3)}
for(let l of m.links){let [a,b]=l;l[4]=Math.hypot(rest[a*3]-rest[b*3],rest[a*3+1]-rest[b*3+1],rest[a*3+2]-rest[b*3+2])}
m.p.set(rest);m.old.set(rest);m.warm=true}
const capePin=Array.from({length:CU*2},()=>new V),capeBack=[0,1,2,3].map(()=>[new V,new V]),capeLegs=Array.from({length:14},()=>new V)
// sırtın x,y noktasındaki derinliği; her sıranın sağ ve sol ucu ayrı, gövde burkulunca eğim de döner
function backAt(x,y){let i=0,mid=r=>(r[0].y+r[1].y)/2;while(i<2&&y>mid(capeBack[i+1]))i++;let A=capeBack[i],B=capeBack[i+1],w=Math.min(1,Math.max(0,(y-mid(A))/(mid(B)-mid(A)||1))),side=[0,1].map(k=>[A[k].x+(B[k].x-A[k].x)*w,A[k].z+(B[k].z-A[k].z)*w]),[l,r]=side,f=(x-l[0])/(r[0]-l[0]||1),g=Math.min(1,Math.max(0,f))
return l[1]+(r[1]-l[1])*g+Math.max(0,Math.abs(f-.5)-.55)*.32}
function stepMantle(m,wind,time){let {p,old,links}=m,k=CAPES[m.set],h=1/60,n=CU*CV
for(let a=CU*2;a<n;a++){let i=a%CU,v=(a/CU|0)/(CV-1),u=i/(CU-1)*2-1,q=a*3,gust=sin(time*3.1-v*5-u*1.3)*.6+sin(time*7.3-v*9+u*3.1)*.4,tip=(u>0?sin(time*3.7+.9):sin(time*2.9))*u*u*v*v,keep=.935+.045*v // üstte ağır, uçlarda serbest; iki alt uç ayrı fazda
let ax=((gust*.5+u*.6)*(.5+wind*.16)+m.side*v)*v+capeWhip*9*v*v+tip*(.4+wind*.22),ay=-9.8+wind*(.22*gust*v+.3*tip),az=-(.35+wind)*(.75+.35*gust*v+.3*tip)
for(let c=0;c<3;c++){let was=p[q+c],vel=(was-old[q+c])*keep;p[q+c]=was+Math.max(-.06,Math.min(.06,vel))+(c==0?ax:c==1?ay:az)*h*h;old[q+c]=was}}
for(let it=0;it<5;it++){for(let a=0;a<CU*2;a++){p[a*3]=capePin[a].x;p[a*3+1]=capePin[a].y;p[a*3+2]=capePin[a].z}
for(let [a,b,,s,len] of links){let A=a*3,B=b*3,x=p[B]-p[A],y=p[B+1]-p[A+1],z=p[B+2]-p[A+2],d=Math.hypot(x,y,z)||1e-6,wa=a<CU*2?0:1,wb=b<CU*2?0:1;if(!(wa+wb))continue;let f=(d-len)/d*s/(wa+wb);p[A]+=x*f*wa;p[A+1]+=y*f*wa;p[A+2]+=z*f*wa;p[B]-=x*f*wb;p[B+1]-=y*f*wb;p[B+2]-=z*f*wb}
for(let a=CU*2;a<n;a++){let q=a*3,x=p[q],y=p[q+1],lim=9
// sırt: belden enseye dört noktalı çizgi
if(y>capeBack[0][0].y-.05)lim=backAt(x,y)
for(let s of capeLegs){let r=.17,d=r*r-(x-s.x)**2-(y-s.y)**2;if(d>0)lim=Math.min(lim,s.z-Math.sqrt(d)*.78)}
if(slab.on){let sx=x-slab.at.x,sy=y-slab.at.y,sz=p[q+2]-slab.at.z;if(sx*sx+sy*sy<slab.r*slab.r){let d=sx*slab.way.x+sy*slab.way.y+sz*slab.way.z+slab.gap;if(d>0)p[q+2]-=d/Math.min(-.5,slab.way.z)}}
if(p[q+2]>lim)p[q+2]=lim;let far=.36+.12*(a/CU|0)/CV;if(Math.abs(x)>far)p[q]+=(Math.sign(x)*far-x)*.5;if(y<.06)p[q+1]=.06}}}
function drawMantle(m){let P=m.o.geometry.attributes.position,a=P.array,p=m.p
for(let j=0;j<CV;j++)for(let i=0;i<CR;i++){let f=i/(CR-1)*(CU-1),c=Math.min(CU-2,f|0),w=f-c,A=(j*CU+c)*3,B=A+3,q=(j*CR+i)*3,v=j/(CV-1),u=i/(CR-1)
for(let d=0;d<3;d++)a[q+d]=p[A+d]*(1-w)+p[B+d]*w
a[q+2]-=(sin(u*pi*9+sin(v*3)*.7)*.5+.5)*(.01+.045*Math.pow(v,.7))}
P.needsUpdate=true;m.o.geometry.computeVertexNormals()}
function moveMantle(moving){let m=mantle;if(!m?.o.visible)return
let k=CAPES[m.set];rig.root.updateWorldMatrix(true,true);capeInv.copy(rig.root.matrixWorld).invert();slabNow(capeInv)
for(let j=0;j<2;j++)for(let i=0;i<CU;i++){let a=j*CU+i,u=i/(CU-1)*2-1,s=Math.abs(u),q=a*3,r=m.rest;bonePoint('spine_03',r[q],r[q+1],r[q+2],capePin[a]);if(s>.3)capePin[a].lerp(bonePoint(u>0?'clavicle_l':'clavicle_r',r[q],r[q+1],r[q+2],va),(s-.3)*.8)}
[['pelvis',.93],['spine_01',1.13],['spine_03',1.33],['spine_03',1.5]].forEach(([b,y],i)=>{for(let e of [0,1])bonePoint(b,e?.18:-.18,y,-k.back,capeBack[i][e])})
let n=0;for(let s of ['l','r']){let A=va.setFromMatrixPosition(rig.b['thigh_'+s].matrixWorld).applyMatrix4(capeInv).clone(),B=va.setFromMatrixPosition(rig.b['calf_'+s].matrixWorld).applyMatrix4(capeInv).clone(),F=va.setFromMatrixPosition(rig.b['foot_'+s].matrixWorld).applyMatrix4(capeInv).clone();for(let i=0;i<3;i++)capeLegs[n++].lerpVectors(A,B,i/3);for(let i=0;i<4;i++)capeLegs[n++].lerpVectors(B,F,i/3)}
// dönüşte kumaş biraz geride kalır
capeUp.set(0,0,1).applyQuaternion(rig.root.getWorldQuaternion(capeQ));let yaw=Math.atan2(capeUp.x,capeUp.z),turn=Math.atan2(sin(yaw-m.yaw),Math.cos(yaw-m.yaw));m.yaw=yaw;let spun=turn
if(!m.warm&&!mantleStill&&turn){turn=-Math.max(-.06,Math.min(.06,turn*.4));let c=Math.cos(turn),s=sin(turn);for(let a=CU*2;a<CU*CV;a++){let q=a*3,x=m.p[q],z=m.p[q+2];m.p[q]=x*c+z*s;m.p[q+2]=z*c-x*s}}
// rüzgâr gerçek hızdan gelir; durunca yavaş söner, kumaş gövdeden sonra yerleşir. side: dönüşün dışına sürüklenme
let dt=Math.min(.1,Math.max(0,t-m.time)),to=moving?runV*1.72:0;m.wind+=(to-m.wind)*(1-Math.exp(-dt*(to>m.wind?7:3.4)));if(mantleStill)m.wind=0;if(dt>0)m.side+=(-Math.max(-7,Math.min(7,spun/dt*m.wind*.12))-m.side)*(1-Math.exp(-dt*9))
let wind=m.wind+(dash>0?14:0),steps=m.warm||mantleStill?70:Math.min(4,Math.round((t-m.time)*60)||0)
if(steps){for(let i=0;i<steps;i++)stepMantle(m,wind,t-(steps-1-i)/60);m.time=t;m.warm=false}
drawMantle(m)}
{let wear0=wearHero,pose0=poseHero,pic0=gearPicture
wearHero=()=>{wear0();if(!rig)return
let a=D.gear[VEST],set=!D.role&&a?.v&&!a.w&&CAPES[a.set]&&PLATES[a.set].o?a.set:'';if(!set){if(mantle)mantle.o.visible=false;return}
mantle??=makeMantle();if(mantle.set!=set||!mantle.o.visible)dropMantle(mantle,set);mantle.o.visible=true}
poseHero=m=>{pose0(m);if(rig&&!D.role)moveMantle(m)}
gearPicture=()=>{mantleStill=true;try{pic0()}finally{mantleStill=false}}}
