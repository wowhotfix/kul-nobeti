// Model paketleri: .bin içinde küçültülmüş ağlar, iskeletler ve hareketler. Kaynak: Quaternius ve KayKit (CC0), bkz. README
const PV=53
async function loadPack(f){let buf
// inmezse kısa aralarla iki kez daha dener
for(let n=0;!buf;n++)try{let r=await fetch(f+'?v='+PV);if(!r.ok)throw f+' '+r.status;buf=await r.arrayBuffer()}catch(e){if(n>1)throw e;await new Promise(ok=>setTimeout(ok,1000*(n+1)))}
let len=new Uint32Array(buf,0,1)[0],info=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,len))),at=4+len
return{info,geo(m){let g=new T.BufferGeometry,n=m.n,p=new Int16Array(buf,at+m.p,n*3),q=new Float32Array(n*3);for(let i=0;i<n*3;i++)q[i]=p[i]/32767*m.e
g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf,at+m.q,n*4),4,true))
if(m.uv){let s=new Uint16Array(buf,at+m.u,n*2),d=new Float32Array(n*2);for(let i=0;i<n*2;i++)d[i]=s[i]/65535*m.uv[2+i%2]+m.uv[i%2];g.setAttribute('uv',new T.BufferAttribute(d,2))}
if(m.c!==undefined)g.setAttribute('color',new T.BufferAttribute(new Uint8Array(buf,at+m.c,n*4).slice(),4,true))
if(m.j!==undefined){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(buf,at+m.j,n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(buf,at+m.w,n*4),4,true))}
g.setIndex(new T.BufferAttribute(new Uint16Array(buf,at+m.x,m.i),1));g.computeBoundingSphere();return g},
// hareket, kemik adına göre saklanır: aynı iskeleti kullanan modeller paylaşır
clips(list,bones){let o={};for(let k in list){let c=list[k],q={},v={},s={};for(let [i,a] of c.q)q[bones[i][0]]=new Int16Array(buf,at+a,c.n*4);for(let [i,a] of c.t)v[bones[i][0]]=new Float32Array(buf,at+a,c.n*3);for(let [i,a] of c.s)s[bones[i][0]]=new Float32Array(buf,at+a,c.n*3);o[k]={n:c.n,fps:c.fps,dur:(c.n-1)/c.fps,q,v,s}}return o}}}
// alev ve sis için hazır gürültü dokusu; her noktada hesaplamaktan çok daha ucuz
const noiseTex=(()=>{let d=new Uint8Array(4096);for(let i=0;i<4096;i++)d[i]=rand()*256;let x=new T.DataTexture(d,64,64,T.RedFormat);x.wrapS=x.wrapT=T.RepeatWrapping;x.magFilter=x.minFilter=T.LinearFilter;x.needsUpdate=true;return x})()
const NOISE='uniform sampler2D tN;float ns(vec2 p){return texture2D(tN,p/64.).r;}'
const texCache={},texWait=[] // dokular inmeden model gösterilmez, yoksa bir an siyah görünür
function skinTex(f){return texCache[f]??=(()=>{let x;texWait.push(new Promise(ok=>{x=new T.TextureLoader().load('tex/'+f+'.webp?v='+PV,ok,undefined,ok)}));x.colorSpace=T.SRGBColorSpace;x.flipY=false;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=4;return x})()}
const texReady=()=>Promise.all(texWait)
// dinlenme duruşunda bütün kemiklerin açısı sıfır
function makeRig(list){let root=new T.Group,bones=list.map(([n])=>{let b=new T.Bone;b.name=n;return b})
list.forEach(([n,p,q],i)=>{bones[i].position.set(...q);if(p>=0){bones[i].position.sub(new V(...list[p][2]));bones[p].add(bones[i])}else root.add(bones[i]);bones[i].home=bones[i].position.clone()})
root.updateMatrixWorld(true);let skel=new T.Skeleton(bones)
return{root,bones,skel,b:Object.fromEntries(bones.map(o=>[o.name,o])),skin(g,m){let o=new T.SkinnedMesh(g,m);o.frustumCulled=false;o.bind(skel,new T.Matrix4);root.add(o);return o}}}
const qa=new T.Quaternion,qb=new T.Quaternion,va=new V,ONE=new V(1,1,1)
// w: karışım oranı (1 = tamamen bu hareket), only: yalnız bu kemikler
function playClip(rig,c,time,w=1,loop=true,only){if(w<=0)return
let f=(loop?(time%c.dur+c.dur)%c.dur:Math.min(c.dur,Math.max(0,time)))*c.fps,i=Math.min(c.n-1,Math.floor(f)),j=Math.min(c.n-1,i+1),u=f-i
for(let b of rig.bones){if(only&&!only(b.name))continue
let q=c.q[b.name],v=c.v[b.name],s=c.s[b.name];if(q){qa.set(q[i*4],q[i*4+1],q[i*4+2],q[i*4+3]);qb.set(q[j*4],q[j*4+1],q[j*4+2],q[j*4+3]);qa.normalize().slerp(qb.normalize(),u)}else qa.identity()
if(w>=1)b.quaternion.copy(qa);else b.quaternion.slerp(qa,w)
if(v)va.set(v[i*3]+(v[j*3]-v[i*3])*u,v[i*3+1]+(v[j*3+1]-v[i*3+1])*u,v[i*3+2]+(v[j*3+2]-v[i*3+2])*u);else va.copy(b.home);b.position.lerp(va,Math.min(1,w))
if(s)va.set(s[i*3]+(s[j*3]-s[i*3])*u,s[i*3+1]+(s[j*3+1]-s[i*3+1])*u,s[i*3+2]+(s[j*3+2]-s[i*3+2])*u);else va.copy(ONE);b.scale.lerp(va,Math.min(1,w))}}
// Boya: doku parlaklığı kalır, rengi dye verir
function dyeable(mat){mat.userData.dye={value:new T.Color(1,1,1)};mat.userData.mix={value:0}
mat.onBeforeCompile=s=>{s.uniforms.dye=mat.userData.dye;s.uniforms.dyeMix=mat.userData.mix
s.fragmentShader='uniform vec3 dye;uniform float dyeMix;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat lum=pow(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.8);diffuseColor.rgb=mix(diffuseColor.rgb,dye*lum*1.9,dyeMix);')};return mat}
