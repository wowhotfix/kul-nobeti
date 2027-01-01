// T0'ın alev alan kılıcı: yükleme ekranındaki gibi kor namlu, üstünden kopan turuncu alev dilleri, birkaç kıvılcım ve yere vuran ışık.
// Alev tek düzlemdir: namludan geçer ve kameraya döner, biçimi ekran kartında hesaplanır. Dünyada yukarı yanar, kılıç savrulunca geride kalır (arka).
// en: namludan yana taşma, boy: dillerin yüksekliği, dip/uc: namlunun başı ve sonu (kılıcın kendi boyu), kor: namlunun akkorluğu
const ALEV={T0:{en:.115,boy:.31,dip:.2,uc:.79,kor:1,kivilcim:16}}
{const u={tN:{value:noiseTex},time:{value:0},A:{value:new V},B:{value:new V},arkaA:{value:new V},arkaB:{value:new V},en:{value:.06},boy:{value:.27}}
const g=new T.PlaneGeometry(1,1),alev=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,uniforms:u,
vertexShader:`uniform vec3 A,B,arkaA,arkaB;uniform float en,boy;varying vec2 p;varying vec2 b2,fa,fb;
vec2 yon(vec3 k){vec2 f=(viewMatrix*vec4(0.,1.,0.,0.)).xy;f*=boy*max(.7,length(f))/max(length(f),.01);return f+(viewMatrix*vec4(k,0.)).xy;}
void main(){vec3 a=(viewMatrix*vec4(A,1.)).xyz,b=(viewMatrix*vec4(B,1.)).xyz;b2=b.xy-a.xy;fa=yon(arkaA);fb=yon(arkaB);float L=max(length(b2),.02);vec2 d=b2/L,n=vec2(-d.y,d.x);
vec2 x=vec2(dot(fa,d),dot(fa,n)),y=vec2(L+dot(fb,d),dot(fb,n)),lo=min(min(vec2(0.),vec2(L,0.)),min(x,y))-en*1.6,hi=max(max(vec2(0.),vec2(L,0.)),max(x,y))+en*1.6,c=mix(lo,hi,uv);p=d*c.x+n*c.y;
float e=clamp((b.z-a.z)/L,-1.5,1.5);gl_Position=projectionMatrix*vec4(a.xy+p,(a.z+b.z)*.5+e*(c.x-L*.5)+.035,1.);}`,
fragmentShader:'varying vec2 p,b2,fa,fb;uniform float time,en,boy;'+NOISE+`void main(){float s=clamp(dot(p,b2)/max(dot(b2,b2),1e-4),0.,1.);vec2 f=mix(fa,fb,s),v=p-b2*s;float H=length(f);f/=H;vec2 q=vec2(dot(p,vec2(f.y,-f.x)),dot(p,f));
float ic=en*mix(1.,.55,s);
q.x+=(ns(vec2(q.x*12.,q.y*13.-time*4.))-.5)*.07*smoothstep(0.,boy*.5,dot(v,f));
float n=ns(vec2(q.x*40.,q.y*10.-time*4.6))*.66+ns(vec2(q.x*84.+7.,q.y*24.-time*8.5))*.34;
float al=dot(v,f),ac=dot(v,vec2(f.y,-f.x)),e=length(vec2(ac/ic,al>0.?al/(H*mix(1.,.55,s)):al/(ic*.5)));
float k=mix(1.,smoothstep(.28,.7,n)*1.15+.16,smoothstep(.0,.22,e))-e,a=smoothstep(0.,.1,k);if(a<.01)discard;
vec3 c=mix(vec3(.85,.07,.003),vec3(1.2,.22,.006),smoothstep(.02,.25,k));c=mix(c,vec3(1.35,.55,.06),smoothstep(.35,.85,k));gl_FragColor=vec4(c*a,a*.92);}`}))
alev.frustumCulled=false;alev.visible=false;alev.renderOrder=3;S.add(alev)
// namlunun akkorluğu: dipte koyu turuncu, uca ve ağızlara doğru sarı
for(let k in ALEV){let b=BLADES[k],w=ALEV[k],mat0=b.mat;b.mat=()=>{let m=mat0(),c0=m.onBeforeCompile,key=m.customProgramCacheKey();m.onBeforeCompile=s=>{c0(s);s.uniforms.tN={value:noiseTex};s.fragmentShader=(s.fragmentShader.includes('float ns(')?'':NOISE)+s.fragmentShader.replace('#include <opaque_fragment>',`{float y=smoothstep(${w.dip.toFixed(3)},${w.uc.toFixed(3)},vRest.y),in_=smoothstep(${(w.dip-.03).toFixed(3)},${(w.dip+.05).toFixed(3)},vRest.y),n=ns(vec2(vRest.x*9.,vRest.y*5.-emberTime*.9))*.6+ns(vec2(vRest.x*22.,vRest.y*12.-emberTime*1.7))*.4,h=clamp(n*.75+y*.45+abs(vRest.x)*5.,0.,1.);
outgoingLight=mix(outgoingLight,outgoingLight*.22+mix(vec3(.5,.035,.003),mix(vec3(.95,.13,.004),vec3(1.2,.48,.06),smoothstep(.62,1.05,h)),smoothstep(.2,.7,h))*${w.kor.toFixed(2)},in_*.88);}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>key+'alev';return m}}
let at=0,dolu=false;const a=u.A.value,b=u.B.value,oA=new V,oB=new V
const geri=(o,p,k,dt,still)=>{if(still||!dolu||o.distanceTo(p)>3)o.copy(p);o.lerp(p,1-Math.exp(-dt*11));k.subVectors(o,p).clampLength(0,.55)}
let burn0=burnBlade;burnBlade=still=>{burn0(still);let w=ALEV[swordSet()],o=BLADES[swordSet()]?.o,on=!!w&&!!o?.visible&&rig.root.visible;alev.visible=on;if(!on){dolu=false;return}
let dt=Math.min(.1,Math.max(0,t-at));at=t;u.time.value=t;u.en.value=w.en;u.boy.value=w.boy
o.localToWorld(a.set(0,w.dip,0));o.localToWorld(b.set(0,w.uc,0));geri(oA,a,u.arkaA.value,dt,still);geri(oB,b,u.arkaB.value,dt,still);dolu=!still
// kıvılcımlar: flame.js'in noktaları
bladeSparks.visible=!still;let n=w.kivilcim*(LITE?.6:1)
for(let i=0;i<SPARKS;i++){let e=embers[i];e.life-=dt;if(e.life<=0){if(i<n){e.p.lerpVectors(a,b,rand());e.v.set(rand()-.5,.5+rand()*.9,rand()-.5).multiplyScalar(.8);e.full=e.life=.4+rand()*.8}else e.life=0}
e.v.x+=(rand()-.5)*dt*7;e.v.z+=(rand()-.5)*dt*7;e.p.addScaledVector(e.v,dt);sparkAt.set([e.p.x,e.p.y,e.p.z],i*3);sparkHot[i]=e.life>0?e.life/e.full:0}
sparkGeo.attributes.position.needsUpdate=sparkGeo.attributes.hot.needsUpdate=true;bladeSparks.material.uniforms.size.value=R.domElement.height*.026}}
