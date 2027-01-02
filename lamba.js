// Yol ışıkları: modern sokak lambası yerine bölgesine göre değişen ateşler. Hepsi burada kodla kurulur, dosya indirmez.
// fener: eğri dala zincirle asılı köz feneri (yol boyu), mesale: yere saplı kaba meşale (kamp), mangal: üç ayaklı demir mangal (köy, boss).
// Karda üçünün de İskandinav biçimi vardır: ejder başlı oymalı direk, kalkanlı rünlü direk, ejder ayaklı mangal; ateşleri soluk mavi yanar.
// Yerlerini ve verdikleri ışığı gece.js bilir; gerçek ışık eklenmez.
;(()=>{if(!globalThis.kapiKit)return
const {weld,tube,block,put,mat,lin,mix}=kapiKit,OAK=lin(0x80573a),DARK=lin(0x4d3626),IRON=lin(0x34343c),RUST=lin(0x5a4238),STONE=lin(0x86858a),ROPE=lin(0xb59a6c)
const NORSE=lin(0x96785e),PALE=lin(0xd2b68e),RED=lin(0xc23a2a),BRASS=lin(0xb98a42),STEEL=lin(0x646c7a)
// eğri, incelen dal ya da boyun. r: uçlardaki kalınlıklar
function limb(pts,rs,seg=10,n=6){let c=new T.CatmullRomCurve3(pts.map(p=>new V(...p))),g=new T.TubeGeometry(c,seg,1,n,false),p=g.attributes.position,o=new V
for(let i=0;i<=seg;i++){c.getPointAt(i/seg,o);let k=i/seg*(rs.length-1),j=Math.min(rs.length-2,k|0),r=rs[j]+(rs[j+1]-rs[j])*(k-j);for(let q=0;q<=n;q++){let m=i*(n+1)+q;p.setXYZ(m,o.x+(p.getX(m)-o.x)*r,o.y+(p.getY(m)-o.y)*r,o.z+(p.getZ(m)-o.z)*r)}}return g}
const wood=(g,c,more)=>({g,c,along:'y',uv:1.4,dark:.5,...more}),metal=(g,c=IRON,more)=>({g,c,uv:.15,dark:0,...more})
const hoop=(r,w,x,y,z=0,n=10)=>new T.TorusGeometry(r,w,4,n).rotateX(pi/2).translate(x,y,z)
const stones=(r,n,s,c=STONE)=>Array.from({length:n},(_,i)=>{let a=i*2*pi/n+.4,q=s*(.8+.35*((i*7)%5)/4);return{g:chipped(new T.IcosahedronGeometry(q,1),.05).scale(1,.75,1).translate(sin(a)*r,q*.3,cos(a)*r),c,uv:.8,moss:.5,dark:.3}})
const chain=(x,y0,y1)=>{let n=Math.max(2,Math.round((y0-y1)/.075));return Array.from({length:n},(_,i)=>metal(new T.TorusGeometry(.036,.011,3,6).scale(.75,1.25,1).rotateY(i%2*pi/2).translate(x,y0-(i+.5)*(y0-y1)/n,0),STEEL))}
// közler ve ateş dili; renk parlaklığı da taşır
const HOT=[[2.6,.62,.1],[1.5,.24,.03]],COLD=[[.22,.85,1.9],[.06,.3,1.05]]
const coals=(x,y,r,n,s,ice)=>{let [a,b]=ice?COLD:HOT;return Array.from({length:n},(_,i)=>{let k=Math.sqrt((i+.3)/n)*r,w=i*2.4;return{g:chipped(new T.IcosahedronGeometry(s*(.8+.4*(i*3%4)/3),0),s*.4).translate(x+sin(w)*k,y+s*.5*(1-k/r),cos(w)*k),dark:0,col:(p,m)=>mix(b,a,Math.min(1,Math.max(0,m.y*.6+.35)))}})}
// --- fenerin gövdesi: altı telli demir kafes, sivri külah
function cage(x,y,c,n=6,ring=IRON){let L=[metal(new T.CylinderGeometry(.03,.235,.2,n,1).translate(x,y+.33,0),c),metal(new T.CylinderGeometry(.235,.2,.045,n).translate(x,y+.215,0),ring),metal(new T.CylinderGeometry(.19,.13,.1,n).translate(x,y-.22,0),c),metal(new T.CylinderGeometry(.06,.02,.09,n).translate(x,y-.31,0),ring),metal(hoop(.185,.016,x,y-.02,0,n*2),ring),metal(new T.TorusGeometry(.045,.014,4,8).translate(x,y+.46,0),ring)]
for(let i=0;i<n;i++){let a=(i+.5)*2*pi/n;L.push(metal(limb([[x+sin(a)*.17,y-.18,cos(a)*.17],[x+sin(a)*.2,y,cos(a)*.2],[x+sin(a)*.185,y+.2,cos(a)*.185]],[.013,.013],3,3),ring))}return L}
// --- ejder boynu ve başı; ağzı +x yönüne açılır
function dragon(k,x,y,tilt=0){let L=[],at=(g,c,more)=>L.push(wood(g.scale(k,k,k).rotateZ(tilt).translate(x,y,0),c,{dark:0,...more}))
at(limb([[-.02,0,0],[.2,.07,0],[.42,0,0],[.6,.03,0]],[.13,.15,.085,.055],8,7),NORSE);at(limb([[.02,-.09,0],[.2,-.2,0],[.44,-.24,0]],[.09,.075,.025],6,6),NORSE)
at(new T.TorusGeometry(.055,.024,5,9).translate(.6,.09,0),BRASS)
for(let s of [-1,1]){at(limb([[.06,.1,s*.09],[-.14,.25,s*.15],[-.36,.22,s*.17]],[.045,.032,.004],6,5),PALE);at(new T.SphereGeometry(.042,6,4).scale(1.3,.7,.8).translate(.2,.155,s*.085),BRASS);for(let i=0;i<3;i++)at(new T.ConeGeometry(.016,.065,4).rotateX(pi).translate(.27+i*.1,-.055,s*(.07-i*.012)),lin(0xe8e0cc))}
return L}
const eyes=(k,x,y,tilt=0)=>[-1,1].map(s=>({g:new T.SphereGeometry(.03,6,4).translate(.215,.15,s*.108).scale(k,k,k).rotateZ(tilt).translate(x,y,0),dark:0,col:()=>COLD[0]}))
// rünler: çizgileri ince şeritlerdir. at: [x,y,z,dönüş,boy]
const RUNES=[[[2,0,2,8],[2,1,6,3],[2,4,6,6]],[[2,0,2,8],[6,0,6,8],[2,2,6,6]],[[4,0,4,8],[1,3,4,0],[4,0,7,3]],[[1,0,7,8],[7,0,1,8]],[[2,0,2,8],[2,0,6,3],[6,3,2,5],[2,5,6,8]],[[4,0,4,8],[1,2,7,6]],[[6,0,2,4],[2,4,6,8]]]
const rune=(i,x,y,z,ry,s)=>RUNES[i%7].map(([a,b,c,d])=>{let l=Math.hypot(c-a,d-b)/8*s;return{g:new T.PlaneGeometry(l+.012,.024).rotateZ(-Math.atan2(d-b,c-a)).translate(((a+c)/2-4)/8*s,(4-(b+d)/2)/8*s,0).rotateY(ry).translate(x,y,z),dark:0,col:()=>[.16,.75,1.7]}})
// düğüm oyması: direğe iki yönde sarılan şeritler
const knot=(r,y0,y1,turns)=>[0,pi].flatMap(a0=>[-1,1].map(d=>wood(limb(Array.from({length:turns*6+1},(_,i)=>{let u=i/(turns*6),a=a0+d*u*turns*2*pi;return[sin(a)*r,y0+(y1-y0)*u,cos(a)*r]}),[.022,.022],turns*10,3),PALE,{dark:0})))
// head: ateşin yeri, size: alevin boyu, lift: ışığın ateşe göre yüksekliği, spark: kıvılcım sayısı
const KIND={
fener(){let x=.84,y=2.36,S=[wood(chipped(limb([[-.05,-.1,0],[.06,.7,.05],[-.1,1.5,-.03],[-.04,2.25,.03],[.2,2.86,0],[.56,3.1,0],[.9,3.02,0],[1.02,2.9,0]],[.15,.115,.105,.09,.075,.06,.045,.02],22,7),.025),OAK),wood(limb([[-.07,1.75,0],[-.24,2.02,.06],[-.3,2.28,.05]],[.06,.04,.015],4,5),DARK,{dark:0}),wood(limb([[.1,2.72,0],[-.02,3.02,-.05],[-.04,3.24,-.12]],[.055,.035,.012],4,5),DARK,{dark:0})]
for(let [y,r] of [[.42,.135],[1.28,.13]])S.push(metal(new T.CylinderGeometry(r,r,.09,8).translate(y<1?.02:-.06,y,0),RUST));for(let i=0;i<4;i++)S.push(metal(hoop(.07,.014,.8+i*.014,3.045-i*.004).rotateZ(0),ROPE))
return{solid:S.concat(chain(x,3.02,y+.48),cage(x,y,IRON),stones(.24,5,.15)),glow:coals(x,y-.14,.12,9,.055),head:[x,y,0],fire:[x,y-.15,0],size:.4,lift:-.3,spark:3,tall:3.3}},
mesale(){let S=[wood(chipped(limb([[.02,-.1,0],[.03,.5,.02],[-.02,1,-.02],[0,1.5,0]],[.055,.075,.065,.07],8,7),.022),OAK),wood(new T.CylinderGeometry(.125,.085,.24,8,2).translate(0,1.46,0),lin(0x3a2a22),{dark:0})]
for(let i=0;i<4;i++)S.push(metal(hoop(.09+i*.008,.017,0,1.33+i*.05),i%2?ROPE:lin(0x8d7448)));for(let i=0;i<5;i++){let a=i*2*pi/5;S.push(metal(limb([[sin(a)*.07,1.2,cos(a)*.07],[sin(a)*.17,1.42,cos(a)*.17],[sin(a)*.15,1.72,cos(a)*.15]],[.018,.02,.006],5,4)))}
S.push(metal(hoop(.172,.016,0,1.5)),metal(new T.CylinderGeometry(.085,.085,.06,8).translate(0,1.2,0),RUST))
return{solid:S.concat(stones(.17,5,.12)),glow:coals(0,1.57,.1,7,.05),head:[0,1.75,0],fire:[0,1.52,0],size:.66,lift:.2,spark:5,tall:2.1}},
mangal(){let S=[metal(new T.LatheGeometry([[.1,.78],[.3,.84],[.43,.98],[.47,1.1],[.42,1.1],[.3,.96],[0,.93]].map(p=>new T.Vector2(...p)),14),IRON),metal(hoop(.47,.028,0,1.1,0,16),RUST),metal(hoop(.25,.018,0,.38,0,12))]
for(let i=0;i<3;i++){let a=i*2*pi/3+.5,c=cos(a),s=sin(a);S.push(metal(limb([[s*.52,-.06,c*.52],[s*.38,.1,c*.38],[s*.22,.42,c*.22],[s*.34,.8,c*.34],[s*.5,1.08,c*.5],[s*.56,1.3,c*.56]],[.05,.034,.03,.034,.03,.006],12,5)))}
for(let i=0;i<6;i++){let a=i*pi/3;S.push(metal(new T.ConeGeometry(.03,.17,4).translate(sin(a)*.47,1.19,cos(a)*.47)))}
for(let [a,r] of [[.3,.5],[1.5,-.45],[2.6,.55]])S.push(wood(new T.CylinderGeometry(.05,.06,.62,6).rotateZ(pi/2-.35).rotateY(a).translate(0,1.16,0),lin(0x2c1d16),{dark:0,along:'x'}))
return{solid:S.concat(stones(.36,6,.12)),glow:coals(0,1.04,.34,20,.075),head:[0,1.5,0],fire:[0,1.02,0],size:1.05,lift:.25,spark:11,tall:2.2}},
// --- kar
fenerKar(){let x=.9,y=2.34,S=[wood(new T.CylinderGeometry(.11,.155,2.4,8,3).translate(0,1.1,0),NORSE),wood(block(.3,.92,.3,.03,0).translate(0,1.42,0),NORSE,{dark:0}),
wood(limb([[0,2.2,0],[-.13,2.55,0],[-.1,2.92,0],[.1,3.18,0],[.36,3.2,0]],[.125,.12,.115,.12,.13],12,8),NORSE,{dark:0}),...dragon(1,.34,3.2,-.06),...knot(.145,.16,.92,1),...knot(.128,1.92,2.3,1)]
for(let [y,r] of [[.13,.185],[.94,.175],[1.9,.165],[2.32,.15]])S.push(metal(new T.CylinderGeometry(r,r,.065,10).translate(y>2?-.04:0,y,0),BRASS));S.push(metal(new T.CylinderGeometry(.152,.152,.1,10).translate(-.06,2.42,0),RED))
// sırttaki yele
for(let i=0;i<6;i++){let u=i/5,px=-.2+.0*u+(u>.5?(u-.5)*.62:0)-.04*sin(u*pi),py=2.5+.78*Math.min(1,u*1.12),a=.25+1.35*(1-u*.95);S.push(wood(new T.ConeGeometry(.055,.2,4).scale(1,1,.45).rotateZ(a).translate(px-.02,py,0),i%2?BRASS:RED,{dark:0}))}
let G=coals(x,y-.14,.12,9,.055,true).concat(eyes(1,.34,3.2,-.06));[0,pi,pi/2].forEach((a,j)=>{for(let i=0;i<3;i++)G.push(...rune(i+j*2,sin(a)*.158,1.7-i*.28,cos(a)*.158,a,.19))})
return{solid:S.concat(chain(x-.1,2.97,y+.48).map(q=>(q.g.translate(.1,0,0),q)),cage(x,y,STEEL,8,BRASS),stones(.26,7,.17)),glow:G,head:[x,y,0],fire:[x,y-.15,0],size:.42,lift:-.3,spark:3,tall:3.5}},
mesaleKar(){let S=[wood(new T.CylinderGeometry(.085,.12,1.5,8,2).translate(0,.72,0),NORSE),...knot(.115,.1,.62,1),metal(new T.CylinderGeometry(.22,.1,.2,10).translate(0,1.53,0),STEEL),metal(hoop(.22,.022,0,1.63,0,12),BRASS),metal(new T.CylinderGeometry(.13,.13,.06,10).translate(0,1.4,0),BRASS)]
for(let i=0;i<4;i++){let a=i*pi/2+.78;S.push(wood(limb([[sin(a)*.1,1.3,cos(a)*.1],[sin(a)*.3,1.46,cos(a)*.3],[sin(a)*.34,1.72,cos(a)*.34],[sin(a)*.25,1.95,cos(a)*.25]],[.035,.04,.028,.004],7,5),lin(0xf0e6cc),{dark:0}))}
// yuvarlak kalkan: dört dilim boya, demir göbek
for(let f of [1,-1]){let g=new T.CylinderGeometry(.36,.36,.05,16,1).rotateX(pi/2).translate(0,.9,f*.15);S.push({g,uv:1.6,dark:0,along:'y',c:RED,col:p=>Math.hypot(p.x,p.y-.9)>.01&&p.x*(p.y-.9)>0?RED:lin(0xf2e8d0)},metal(new T.TorusGeometry(.36,.026,4,16).translate(0,.9,f*.15),STEEL),metal(new T.SphereGeometry(.09,8,5).scale(1,1,.7).translate(0,.9,f*.185),BRASS))}
return{solid:S.concat(stones(.2,6,.14)),glow:coals(0,1.6,.15,9,.055,true),head:[0,1.85,0],fire:[0,1.57,0],size:.68,lift:.2,spark:5,tall:2.3}},
mangalKar(){let S=[metal(new T.LatheGeometry([[.1,.74],[.3,.8],[.44,.95],[.49,1.1],[.43,1.1],[.3,.94],[0,.91]].map(p=>new T.Vector2(...p)),14),STEEL),metal(hoop(.49,.03,0,1.1,0,16),BRASS)],G=coals(0,1.02,.35,20,.075,true),turn=(q,a)=>(q.g.rotateY(a),q)
for(let i=0;i<3;i++){let a=i*2*pi/3+.5;S.push(turn(wood(limb([[.54,-.12,0],[.34,.2,0],[.3,.5,0],[.5,.8,0],[.56,1.12,0],[.66,1.3,0]],[.11,.085,.075,.08,.075,.08],12,7),NORSE),a),turn(metal(new T.TorusGeometry(.085,.022,4,9).rotateX(pi/2).translate(.3,.5,0),BRASS),a));for(let q of dragon(.62,.64,1.3,.1))S.push(turn(q,a));for(let q of eyes(.62,.64,1.3,.1))G.push(turn(q,a))}
return{solid:S.concat(stones(.3,6,.15)),glow:G,head:[0,1.5,0],fire:[0,1.0,0],size:1.05,lift:.25,spark:11,tall:2.3}}}
const made={},model=k=>made[k]??=(()=>{let m=KIND[k](),ice=/Kar$/.test(k);return{...m,ice,solid:weld(m.solid,{snow:ice?1.7:0}),glow:weld(m.glow)}})()
// közlerin ve rünlerin parlaklığı: gündüz sönük, gece parlak
const emberMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// --- bütün alevler tek çizimde. at: yer ve boy, ice: mavi payı
const fireU={tN:{value:noiseTex},time:flameTime}
const fireMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:fireU,vertexShader:'attribute vec4 at;attribute float ice;varying vec2 u;varying float s,seen,vI;void main(){u=uv;vI=ice;seen=smoothstep(58.,34.,distance(at.xyz,cameraPosition));s=at.x*3.+at.z*5.;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));gl_Position=projectionMatrix*viewMatrix*vec4(at.xyz+r*position.x*at.w+vec3(0.,(position.y+.5)*at.w*1.7,0.),1.);}',
fragmentShader:'varying vec2 u;varying float s,seen,vI;uniform float time;'+NOISE+'void main(){float y=u.y,t=time+s,n=ns(vec2(u.x*5.+s,y*4.-t*3.2))*.6+ns(vec2(u.x*11.,y*8.-t*5.))*.4;float x=abs(u.x-.5+(n-.5)*.45*y)*2.;float w=(1.-y)*.85*smoothstep(-.12,.22,y);float a=smoothstep(w,w*.25,x+n*.32*y);a*=smoothstep(1.,.55,y+n*.35)*seen;vec3 c=mix(mix(vec3(2.6,.62,.06),vec3(.03,.34,1.5),vI),mix(vec3(3.9,2.,.5),vec3(.55,1.5,2.5),vI),smoothstep(.35,.95,a-y*.45));gl_FragColor=vec4(c*a,a);}'})
// kıvılcımlar: yerleri ekran kartında hesaplanır
const sparkMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:flameTime,size:{value:1}},vertexShader:'attribute vec4 seed;varying vec3 c;uniform float time,size;void main(){float l=fract(time*(.35+.4*seed.x)+seed.y),r=seed.w>1.5?.28:seed.w>.5?.1:.05;vec3 p=position;float a=seed.z*6.283;p.x+=cos(a)*r+sin(l*6.+a)*.16*l;p.z+=sin(a)*r+cos(l*5.+a*2.)*.16*l;p.y+=l*(seed.w>1.5?2.1:seed.w>.5?1.3:.7);vec4 q=viewMatrix*vec4(p,1.);float k=(1.-l)*smoothstep(0.,.1,l)*smoothstep(34.,22.,-q.z);c=mix(vec3(3.2,1.1,.18),vec3(.3,1.1,2.4),step(10.,seed.x))*k;gl_PointSize=size*(.5+.5*seed.z)*step(.01,k)/-q.z;gl_Position=projectionMatrix*q;}',
fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*smoothstep(1.,.2,d),1.);}'})
sparkMat.vertexShader=sparkMat.vertexShader.replace('.35+.4*seed.x','.35+.4*fract(seed.x)')
let rows=[],kinds={},fires=null,dots=null,around=null,lastOn=-1
const drop=()=>{for(let k in kinds)for(let o of kinds[k].m){o.removeFromParent();o.dispose()}kinds={};for(let o of [fires,dots])if(o){o.removeFromParent();o.geometry.dispose()}fires=dots=null;veilPosts=null;around=null}
const NEAR=62 // bundan uzaktaki direk sisin içindedir, çizilmez
globalThis.roadLamps={
// list: {x,z,turn,kind,own}; own: kendi modeli başka yerde çizilir (köy), yalnız ışığı sayılır. Ateşlerin yerini döndürür
set(list){drop();rows=list.filter(p=>!p.own).map(p=>({...p,m:new T.Matrix4().compose(new V(p.x,0,p.z),new T.Quaternion().setFromAxisAngle(new V(0,1,0),p.turn),new V(1,1,1)),veil:0}))
for(let p of rows)(kinds[p.kind]??={n:0,m:[]}).n++
for(let k in kinds){let g=model(k),q=kinds[k];q.m=[[g.solid,mat('wood')],[g.glow,emberMat]].map(([g,m],i)=>{let o=new T.InstancedMesh(g,m,q.n);o.castShadow=o.receiveShadow=!i;veilArray(o);S.add(o);return o});q.v={mesh:q.m[0],more:[q.m[1]],list:[]}}
veilPosts=Object.values(kinds).map(q=>q.v)
if(rows.length){let g=new T.InstancedBufferGeometry;g.index=flamePlane.index;g.attributes.position=flamePlane.attributes.position;g.attributes.uv=flamePlane.attributes.uv;g.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(rows.length*4),4));g.setAttribute('ice',new T.InstancedBufferAttribute(new Float32Array(rows.length),1));fires=new T.Mesh(g,fireMat);fires.frustumCulled=false;S.add(fires)
let n=rows.reduce((a,p)=>a+model(p.kind).spark,0);g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('seed',new T.BufferAttribute(new Float32Array(n*4),4));dots=new T.Points(g,sparkMat);dots.frustumCulled=false;S.add(dots)}
return list.map(p=>{let g=model(p.kind),v=new V(...g.head).applyAxisAngle(new V(0,1,0),p.turn);v.x+=p.x;v.z+=p.z;v.ice=+g.ice;v.lift=g.lift;v.big=/mangal/.test(p.kind)?g.ice?.32:1.25:g.ice?g.lift<0?.7:.38:1;return v})},
hide(){drop();rows=[]},
// her karede: on gecenin koyuluğu. Yalnız yakındaki direkler dizilir
tick(on){if(!fires)return;sparkMat.uniforms.size.value=R.domElement.height*.05;emberMat.color.setScalar(.6+on)
if(around&&Math.hypot(around.x-P.x,around.z-P.z)<6&&Math.abs(on-lastOn)<.04)return
around={x:P.x,z:P.z};lastOn=on;let f=0,d=0,at=fires.geometry.attributes,da=dots.geometry.attributes,v=new V;for(let k in kinds){kinds[k].i=0;kinds[k].v.list.length=0}
for(let p of rows){if(Math.hypot(p.x-P.x,p.z-P.z)>NEAR)continue;let g=model(p.kind),q=kinds[p.kind],i=q.i++
for(let o of q.m){o.setMatrixAt(i,p.m);o.userData.veil.setX(i,p.veil)}
q.v.list.push([i,p.a??={position:{x:p.x+(g.head[0]?Math.cos(p.turn)*.4:0),y:g.tall/2,z:p.z-(g.head[0]?Math.sin(p.turn)*.4:0)},scale:{y:g.tall},wide:.75,get veil(){return p.veil},set veil(x){p.veil=x}}])
v.set(...g.fire).applyMatrix4(p.m);at.at.setXYZW(f,v.x,v.y,v.z,g.size*(g.lift<0?.7+.3*on:1));at.ice.setX(f++,+g.ice)
for(let j=0;j<g.spark;j++){let h=n=>{let s=sin((d+1)*n)*43758.5;return s-Math.floor(s)};da.position.setXYZ(d,v.x,v.y+.1,v.z);da.seed.setXYZW(d++,h(12.9)*.98+(g.ice?10:0),h(78.2),h(37.7),g.spark>8?2:g.spark>4?1:0)}}
for(let k in kinds)for(let o of kinds[k].m){o.count=kinds[k].i;o.visible=o.count>0;o.instanceMatrix.needsUpdate=o.userData.veil.needsUpdate=true;if(o.count)o.computeBoundingSphere()}
fires.geometry.instanceCount=f;dots.geometry.setDrawRange(0,d);for(let q of [at.at,at.ice,da.position,da.seed])q.needsUpdate=true}}
// tek başına duran ateş (köy): kendi modeli ve alevi olan grup
const steadyMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
Object.assign(kapiKit,{limb,wood,metal,stones,chain,dragon,eyes,rune,knot,steadyMat}) // kalinti.js
globalThis.standLamp=(o,p,k,s=1,flame=true)=>{let a=group(o,p.x,0,p.z),g=model(k);a.scale.setScalar(s);a.rotation.y=p.turn||0;let m=new T.Mesh(g.solid,mat('wood'));m.castShadow=m.receiveShadow=true;a.add(m,new T.Mesh(g.glow,steadyMat));if(flame)flameAt(a,g.fire[0],g.fire[1],g.fire[2],g.size);return a}
// başlangıçtaki ve odalardaki dört küp meşale de aynı kaba meşaleye döner; alevlerini light.js koyar
for(let o of S.children.slice())if(o.isMesh&&o.geometry?.type=='BoxGeometry'&&lamps.some(l=>{let h=l.userData.home||l.position;return Math.abs(o.position.x-h.x)<.01&&Math.abs(o.position.z-h.z)<.01&&o.position.y<1.5}))o.removeFromParent()
lamps.forEach((l,i)=>{let h=l.userData.home||l.position;standLamp(S,{x:h.x,z:h.z,turn:i*1.7},'mesale',.92,false)})
if(mood)setMood()
})()
