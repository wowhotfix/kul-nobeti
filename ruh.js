// Nöbetçiler: yarı saydam ruhlar. Sırayla kılıçlı, yaylı ve asalı; belden aşağısı dumana karışır. Yalnız görünüş, vuruş kuralları ashes.js'te.
const soulTime={value:0},SOUL_KINDS=['sword','bow','staff']
const soulOut='gl_FragColor.rgb*=.92;\n#include <colorspace_fragment>\n'
let soulMat=null,smokeMat=null,soulParts=null
function soulMats(){soulMat=new T.ShaderMaterial({transparent:true,toneMapped:false,uniforms:{tN:{value:noiseTex},map:{value:skinTex('hero-ranger')},time:soulTime},
vertexShader:'#include <common>\n#include <skinning_pars_vertex>\nvarying vec3 nn,vv;varying vec2 u;varying float rest,up;void main(){u=uv;\n#include <skinbase_vertex>\n#include <beginnormal_vertex>\n#include <skinnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n#include <project_vertex>\nnn=transformedNormal;vv=-mvPosition.xyz;up=(modelMatrix*vec4(transformed,1.)).y;\n#ifdef USE_SKINNING\nrest=position.y;\n#else\nrest=2.;\n#endif\n}',
fragmentShader:'varying vec3 nn,vv;varying vec2 u;varying float rest,up;uniform sampler2D map;uniform float time;'+NOISE+'void main(){vec3 n=normalize(nn),v=normalize(vv);float rim=pow(1.-clamp(dot(n,v),0.,1.),1.7),fog=ns(vec2(u.x*9.+up*2.,up*5.-time*1.6));float fade=smoothstep(.8,1.14,rest+(fog-.5)*.42);float l=rest>1.9?.42:dot(texture2D(map,u).rgb,vec3(.4));l=smoothstep(.02,.5,l)*(.65+.35*n.y);float a=(.4+.6*rim+.12*l)*fade;if(a<.05)discard;vec3 c=mix(vec3(.07,.045,.3),vec3(.42,.34,1.05),l);c+=vec3(.62,.55,1.5)*rim*1.15;gl_FragColor=vec4(c,min(a,.94));'+soulOut+'}'})
smokeMat=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide,uniforms:{tN:{value:noiseTex},time:soulTime},
vertexShader:'varying float k,e,a0;uniform float time;void main(){k=1.-uv.y;a0=uv.x;vec3 p=position;float s=k*k;p.x+=sin(time*1.7+k*5.)*.24*s;p.z+=-s*.6+cos(time*1.3+k*4.)*.12*s;vec4 m=modelViewMatrix*vec4(p,1.);e=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
fragmentShader:'varying float k,e,a0;uniform float time;'+NOISE+'void main(){float n=ns(vec2(a0*12.+k*3.,k*3.-time*.9))*.6+ns(vec2(a0*28.-k*5.,k*7.-time*1.7))*.4;float a=smoothstep(.28+k*.12,.7,n+.12*(1.-k))*smoothstep(0.,.14,k)*smoothstep(1.,.55,k)*smoothstep(.03,.55,e);gl_FragColor=vec4(mix(vec3(.2,.14,.75),vec3(.72,.62,1.7),smoothstep(.45,.8,n)*(1.-k*.5)),a*.8);'+soulOut+'}'})}
// gövdenin bacakları çizilmez: diz altındaki üçgenler atılır
function above(g,low,high=9){let o=g.clone(),p=g.attributes.position,x=g.index.array,keep=[];for(let i=0;i<x.length;i+=3){let y=Math.max(p.getY(x[i]),p.getY(x[i+1]),p.getY(x[i+2]));if(y>low&&y<high)keep.push(x[i],x[i+1],x[i+2])}o.setIndex(keep);return o}
function soulShapes(){let tail=w=>{let l=[];for(let i=0;i<=10;i++){let k=i/10;l.push(new T.Vector2(w*(.17+.17*sin(Math.min(1,k*1.7)*pi*.5))*(1-Math.pow(k,1.6)*.9),1.2-k*1.5))}return new T.LatheGeometry(l.reverse(),14)}
return{body:above(rig.low,.72),tail:tail(1),robe:tail(1.45),bow:new T.TorusGeometry(.62,.022,5,22,2.25),rod:new T.CylinderGeometry(1,1,1,6),gem:new T.OctahedronGeometry(1),eye:roundGem}}
function dressGhost(o,i){if(o.rig)return
if(!soulMat)soulMats();soulParts??=soulShapes()
for(let c of o.children)c.visible=false
let k=soulParts,kind=o.kind=SOUL_KINDS[i%3],r=o.rig=makeRig(rig.bonesInfo),add=(p,g,x,y,z,a,b,c)=>{let m=new T.Mesh(g,soulMat);m.position.set(x,y,z);m.scale.set(a,b,c);p.add(m);return m}
r.skin(k.body,soulMat);if(kind=='sword')for(let n of ['r_pad','r_pad2'])r.skin(rig.parts[n].geometry,soulMat)
if(kind=='staff'){let b=add(r.b.Head,cone,0,-.17,.12,.17,.46,.1);b.rotation.set(pi-.12,0,0)}
r.root.scale.setScalar(1.28);r.root.position.y=.3;o.add(r.root)
let smoke=new T.Mesh(kind=='staff'?k.robe:k.tail,smokeMat);r.root.add(smoke)
// omuzlardan arkaya savrulan ikinci duman; telefonda çizilmez
if(!LITE){let m=new T.Mesh(k.tail,smokeMat);m.position.set(0,.5,-.16);m.scale.set(1.15,1.05,.8);m.rotation.x=.22;r.root.add(m)}
for(let s of [-1,1])glow(r.b.Head,0xf4f0ff,s*.034,.085,.108,.034,.024,.024,k.eye)
if(kind=='bow'){let h=o.tool=group(r.b.hand_l,0,-.09,.02),b=add(h,k.bow,0,0,0,1,1,1);b.rotation.z=-2.25/2;b.position.x=-.45;add(h,k.rod,-.18,0,0,.006,1.12,.006);let q=group(r.b.spine_03,.08,.08,-.2);q.rotation.z=-.45;add(q,k.rod,0,0,0,.065,.5,.065);for(let j=0;j<3;j++)add(q,k.rod,(j-1)*.03,.32,0,.012,.22,.012)}
if(kind=='staff'){let h=o.tool=group(r.b.hand_r,-.02,-.09,.02);add(h,k.rod,0,.1,0,.022,1.9,.022);add(h,k.gem,0,1.2,0,.075,.17,.075);for(let j=0;j<4;j++){let a=j*pi/2,m=add(h,k.rod,sin(a)*.085,1.1,cos(a)*.085,.013,.24,.013);m.rotation.set(cos(a)*.35,0,-sin(a)*.35)}o.gem=glow(h,0xd9d0ff,0,1.2,0,.04,.1,.04,k.gem)}
o.was=o.position.clone();o.pace=0;o.cut=9;o.cdWas=o.cd;armGhost(o)}
function armGhost(o){if(o.kind!='sword'||o.tool||!worldKit)return;let h=o.tool=group(o.rig.b.hand_r,-.02,-.1,.02);h.rotation.x=GRIP;h.scale.set(1.25,1.3,1.25);for(let m of worldKit.Sword_Bronze)h.add(new T.Mesh(m.geo,soulMat))}
function poseGhost(o,i,d){let c=rig.clips,m=o.position.distanceTo(o.was);o.was.copy(o.position);o.pace+=((m>d*1.2?1:0)-o.pace)*Math.min(1,d*6);if(o.cd>o.cdWas+.5)o.cut=0;o.cdWas=o.cd;o.cut+=d
playClip(o.rig,o.kind=='sword'?c.guard:c.idle,t+i*.7)
// koşmaz, süzülür: gövde öne eğilir, duman arkada kalır
o.rig.root.rotation.x=o.pace*.3
let long=.7,w=Math.min(1,o.cut/.06,(long-o.cut)/.15);if(o.cut<long){if(o.kind=='sword')playClip(o.rig,c.atk,ATK[0]+(ATK[1]-ATK[0])*o.cut/long,w,false);else playClip(o.rig,c.cast,c.cast.dur*o.cut/long,w,false)}
if(o.gem)o.gem.scale.setScalar(.05*(1+(o.cut<long?1.4*sin(o.cut/long*pi):.15*sin(t*3))))}
{let sync0=syncGhosts,update0=ghostUpdate
syncGhosts=()=>{sync0();if(rig)ghosts.forEach(dressGhost)}
ghostUpdate=d=>{soulTime.value=t;update0(d);ghosts.forEach((o,i)=>o.rig&&poseGhost(o,i,d))}}
