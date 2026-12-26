// Yanan kılıç. T0: kor ve kıvılcım, T1: namlu boyu alev, T2: büyük alev, bol kıvılcım ve çevreye ışık.
// Alevler dünyada yukarı doğru yanar, kılıç savrulunca geride kalır. İki çizim çağrısı ekler.
const BURN=[{n:5,size:.2,rise:.8,sparks:14,heat:.38,edge:[1.1,.12,.02],core:[1.6,.55,.1],dim:.5},{n:10,size:.4,rise:1.3,sparks:30,heat:.6,edge:[1.25,.2,.015],core:[2,.8,.12],dim:1},{n:14,size:.68,rise:1.85,sparks:64,heat:.9,edge:[1.5,.1,.02],core:[2.6,1.05,.16],dim:1}]
const FIRES=16,SPARKS=64,fireGeo=new T.InstancedBufferGeometry,bladeLight=new T.PointLight(0xff5a24,0,7,1.7)
const fireAt=new Float32Array(FIRES*4),fireLean=new Float32Array(FIRES*3),fireOld=Array.from({length:FIRES},()=>new V),sparkAt=new Float32Array(SPARKS*3),sparkHot=new Float32Array(SPARKS),embers=Array.from({length:SPARKS},()=>({life:0,full:1,p:new V,v:new V}))
{let g=new T.PlaneGeometry(1,1);fireGeo.index=g.index;fireGeo.setAttribute('position',g.attributes.position);fireGeo.setAttribute('uv',g.attributes.uv);fireGeo.setAttribute('at',new T.InstancedBufferAttribute(fireAt,4));fireGeo.setAttribute('lean',new T.InstancedBufferAttribute(fireLean,3))}
const NOISE='float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}'
const bladeFire=new T.Mesh(fireGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{time:{value:0},rise:{value:1},edge:{value:new V},core:{value:new V}},
vertexShader:'attribute vec4 at;attribute vec3 lean;varying vec2 u;varying float s;uniform float rise;void main(){u=uv;s=float(gl_InstanceID)*1.7;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 p=at.xyz+r*position.x*at.w+vec3(0.,(uv.y-.16)*at.w*rise,0.)+lean*uv.y*uv.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
fragmentShader:'varying vec2 u;varying float s;uniform float time;uniform vec3 edge,core;'+NOISE+'void main(){float y=u.y,t=time*1.25+s,n=ns(vec2(u.x*4.+s*3.,y*3.-t*3.))*.6+ns(vec2(u.x*9.-s,y*7.-t*5.))*.4;float x=abs(u.x-.5+(n-.5)*.6*y)*2.;float w=(1.-y)*.8*smoothstep(-.1,.25,y);float a=smoothstep(w,w*.15,x+n*.35*y)*smoothstep(1.,.45,y+n*.45);gl_FragColor=vec4(mix(edge,core,smoothstep(.55,1.05,a*(1.15-y*1.1)))*a*.62,a*.6);}'}))
const sparkGeo=new T.BufferGeometry;sparkGeo.setAttribute('position',new T.BufferAttribute(sparkAt,3));sparkGeo.setAttribute('hot',new T.BufferAttribute(sparkHot,1))
const bladeSparks=new T.Points(sparkGeo,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{size:{value:1}},vertexShader:'attribute float hot;varying float k;uniform float size;void main(){k=hot;vec4 p=viewMatrix*vec4(position,1.);gl_PointSize=size*(.35+hot*.65)/-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying float k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(3.2,.5+k*1.6,.08+k*.35)*k,1.)*smoothstep(1.,.2,d);}'}))
bladeFire.frustumCulled=bladeSparks.frustumCulled=false;bladeFire.visible=bladeSparks.visible=false;S.add(bladeFire,bladeSparks)
let burnAt=0
const bladePoint=(k,o)=>rig.hand.localToWorld(o.set(0,.1+.8*k,0))
function burnBlade(still){let w=D.gear[0],on=!!rig&&!D.role&&!!w?.v&&!!w.set&&rig.root.visible;bladeFire.visible=bladeSparks.visible=on;if(!on){bladeLight.intensity=0;return}
let b=BURN[Math.min(2,rankOf(w))],dt=Math.min(.1,Math.max(0,t-burnAt)),u=bladeFire.material.uniforms,p=va,vary=1+.12*sin(t*13)+.08*sin(t*21);burnAt=t
hero.updateMatrixWorld(true);u.time.value=t;u.rise.value=b.rise;u.edge.value.set(...b.edge).multiplyScalar(b.dim);u.core.value.set(...b.core).multiplyScalar(b.dim);fireGeo.instanceCount=b.n
for(let i=0;i<b.n;i++){let k=(i+.5)/b.n;bladePoint(k,p);let old=fireOld[i];if(still||old.distanceTo(p)>3)old.copy(p);old.lerp(p,Math.min(1,dt*9))
fireAt.set([p.x,p.y,p.z,b.size*(.75+.5*sin(k*pi))*(.85+.3*((i*7)%5)/4)],i*4);let l=1/Math.max(1,old.distanceTo(p)/(b.size*1.6));fireLean.set([(old.x-p.x)*l,(old.y-p.y)*l,(old.z-p.z)*l],i*3)}
fireGeo.attributes.at.needsUpdate=fireGeo.attributes.lean.needsUpdate=true
for(let i=0;i<SPARKS;i++){let e=embers[i];e.life-=dt;if(e.life<=0){if(i<b.sparks){bladePoint(rand(),e.p);e.v.set(rand()-.5,.7+rand()*1.3,rand()-.5);e.full=e.life=.35+rand()*.75}else e.life=0}
e.v.x+=(rand()-.5)*dt*9;e.v.z+=(rand()-.5)*dt*9;e.p.addScaledVector(e.v,dt);sparkAt.set([e.p.x,e.p.y,e.p.z],i*3);sparkHot[i]=e.life>0?Math.max(0,e.life/e.full):0}
sparkGeo.attributes.position.needsUpdate=sparkGeo.attributes.hot.needsUpdate=true;bladeSparks.material.uniforms.size.value=R.domElement.height*.055
if(rig.blade)for(let m of rig.blade.children)m.material.emissive.setRGB(1,.2+.08*rankOf(w),.03).multiplyScalar(b.heat*vary*(still?.6:1))
bladePoint(.6,p);bladeLight.position.copy(p);bladeLight.intensity=[0,3,9][Math.min(2,rankOf(w))]*vary}
{let render0=R.render.bind(R),pic0=gearPicture,still=false;gearPicture=()=>{still=true;try{pic0()}finally{still=false}};R.render=(s,c)=>{if(s===S)burnBlade(still);render0(s,c)}}
