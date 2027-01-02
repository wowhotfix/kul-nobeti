// Yol kenarındaki kalıntılar: iki gri sütunlu, sarı bantlı eski kapının yerine bölgesine göre kurulan üç biçim.
// kar: karlı iki rün taşı, üstünde uçları ejder başlı oymalı kiriş ve asılı kalkan. yesil: yosunlu, sarmaşıklı, yarısı çökmüş taş kemer.
// kul: içe kıvrılan kara taş boynuzlar, korlu çatlaklar ve zincir (kül diyarı, zindan ve odalar). Hepsi kodla kurulur, dosya indirmez.
;(()=>{if(!globalThis.kapiKit?.limb)return
const {weld,tube,block,put,mat,lin,mix,gothic,archStones,limb,wood,metal,stones,chain,dragon,eyes,rune,knot,steadyMat}=kapiKit
const ROCK=lin(0x9aa0ab),GREY=lin(0xc6c4c0),WARM=lin(0xd6c8ae),COAL=lin(0x62545e),NORSE=lin(0x96785e),PALE=lin(0xd2b68e),RED=lin(0xc23a2a),BRASS=lin(0xb98a42),STEEL=lin(0x646c7a),CREAM=lin(0xf2e8d0),LEAF=lin(0x7fc244),DRY=lin(0xb9cc55)
// dikili taş: altıgen, yassı, tepesi eğik kırık. bend yana eğilmesi; face o yükseklikte ön yüzün yeri
const menhir=(x,h,r0,r1,bend,cut)=>{let g=new T.CylinderGeometry(r1,r0,h,6,9).rotateY(pi/6),p=g.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)+h/2,u=y/h;p.setXYZ(i,x+p.getX(i)+bend*u*u,y-.25-(u>.99?cut*(p.getX(i)+r1):0),p.getZ(i)*.72)}return chipped(g,.045)}
const face=(h,r0,r1,y)=>(r0+(r1-r0)*(y+.25)/h)*.866*.72+.035
const swing=(q,a,x=0,y=0,z=0)=>(q.g.rotateY(a).translate(x,y,z),q)
const LOOK={
kar(){let S=[],W=[],G=[],X=1.3,H=3.05
for(let s of [-1,1]){let bend=-s*.1,at=y=>s*X+bend*((y+.25)/H)**2;S.push({g:menhir(s*X,H,.5,.34,bend,s*.12),c:ROCK,uv:.8,moss:.15,dark:.5})
for(let i=0;i<4;i++)G.push(...rune(i*2+(s>0?1:0),at(2.1-i*.42),2.1-i*.42,face(H,.5,.34,2.1-i*.42),0,.3),...rune(i*3+2,at(2.1-i*.42),2.1-i*.42,-face(H,.5,.34,2.1-i*.42),pi,.3))
// taşa boyanmış yılan: rünlerin iki yanından dolanır
for(let f of [1,-1])W.push(wood(limb(Array.from({length:15},(_,i)=>{let u=i/14,y=.42+2*Math.sin(u*pi),e=Math.cos(u*pi)*.235;return[at(y)+e*(1-.22*y/2.4),y,f*(face(H,.5,.34,y)-.02)]}),[.008,.032,.032,.032,.05],28,4),RED,{dark:0}))
for(let q of stones(.5,6,.2,ROCK)){q.g.translate(s*X,0,0);S.push(q)}}
// kiriş: ortası hafif çökük, uçlarında dışa bakan ejderler
W.push(wood(chipped(limb([[-1.75,2.93,0],[-.8,2.89,0],[.1,2.84,0],[.9,2.9,0],[1.75,2.93,0]],[.19,.17,.16,.17,.19],14,8),.02),NORSE,{along:'x',dark:0}))
for(let q of knot(.185,-1.02,1.02,3)){q.g.rotateZ(pi/2).translate(0,2.865,0);W.push(q)}
for(let s of [-1,1]){let a=s>0?0:pi;for(let q of dragon(1.15,1.72,2.96,.22))W.push(swing(q,a));for(let q of eyes(1.15,1.72,2.96,.22))G.push(swing(q,a));for(let x of [1.02,1.6])W.push(metal(new T.CylinderGeometry(.215,.215,.08,10).rotateZ(pi/2).translate(s*x,2.91,0),x>1.5?BRASS:RED))
// taşa bağlayan halat
for(let i=0;i<3;i++)W.push(metal(new T.TorusGeometry(.25,.026,4,12).rotateY(pi/2+.1*(i-1)).translate(s*(1.24+i*.055),2.86,0),lin(0xb59a6c)))}
// zincirle asılı kalkan
for(let x of [-.2,.2])for(let q of chain(x,2.72,2.3))W.push(q)
for(let f of [1,-1])W.push({g:new T.CylinderGeometry(.42,.42,.05,20,1).rotateX(pi/2).translate(0,1.98,f*.03),uv:1.6,along:'y',dark:0,c:RED,col:p=>p.x*(p.y-1.98)>0?RED:CREAM},metal(new T.TorusGeometry(.42,.03,4,20).translate(0,1.98,f*.03),STEEL),metal(new T.SphereGeometry(.11,8,5).scale(1,1,.7).translate(0,1.98,f*.07),BRASS))
// buz sarkıtları
let I=[];for(let i=0;i<9;i++){let x=-.95+i*.23,l=.13+.2*((i*5)%7)/7;if(Math.abs(x)>.3)I.push({g:new T.ConeGeometry(.032,l,5).rotateX(pi).translate(x,2.72-l/2,.05),c:lin(0xcfe8ff),dark:0})}
return{stone:weld(S.concat(I),{snow:1.5}),wood:weld(W,{snow:1.7}),glow:weld(G)}},
yesil(){let a=1.02,y0=1.5,r=1.6,A=gothic(a,y0,r),L=archStones(A,a,y0,r,GREY,.66,.46,5),S=[],W=[],F=[]
// archStones önce sol, sonra sağ yanı verir: 3 ayak taşı, 5 kemer taşı. Sağda kemerin üç taşı düşmüş
L.forEach((q,i)=>{if(i>12)return;q.g.translate(0,-.12,0);q.moss=.95;S.push(q)})
S.push({g:put(block(.46,.4,.6,.06,.06),1.95,.16,.85,.35,.7),c:GREY,moss:.9},{g:put(block(.5,.36,.55,.06,.06),.55,.12,1.05,-.1,2.1),c:WARM,moss:.9},{g:put(block(.36,.3,.42,.06,.05),2.25,.1,-.35,.2,1.2),c:GREY,moss:.9})
for(let s of [-1,1]){S.push({g:put(block(.86,.34,.96,.07,.05),s*1.27,.02,0,0,s*.06),c:WARM,moss:.8});for(let q of stones(.62,5,.15,GREY)){q.g.translate(s*1.27,0,0);q.moss=.9;S.push(q)}}
// sarmaşık: sol ayağa dolanıp kemerin ucundan sarkar
let vine=pts=>{W.push(wood(limb(pts,[.035,.028,.02,.008],18,5),lin(0x5a4630),{dark:0}));let c=new T.CatmullRomCurve3(pts.map(p=>new V(...p))),v=new V;for(let i=0;i<30;i++){c.getPointAt((i+.5)/30,v);let w=i*2.4,k=.085+.05*((i*7)%5)/5,g=new T.CircleGeometry(k,5).scale(.9,1.35,1),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,-Math.abs(p.getX(j))*.5);for(let f of [0,1]){let q=g.clone();if(f)q.rotateY(pi);F.push({g:q.rotateX(-.5+.5*sin(w*3)).rotateY(w).translate(v.x+.07*sin(w),v.y+.03,v.z+.07*cos(w)),c:mix(LEAF,DRY,(i*3%7)/7),dark:0,uv:.3})}}}
vine([[-1.75,0,.3],[-1.2,.5,.42],[-1.6,1.05,.4],[-1.15,1.6,.42],[-1.3,2.1,.38],[-.75,2.62,.4],[-.1,2.95,.36],[.12,2.5,.4],[.1,1.95,.42]]);vine([[1.7,0,-.2],[1.65,.5,.3],[1.1,.9,.42],[1.5,1.45,.4],[1.2,1.9,.36]]);vine([[-.55,2.7,-.4],[-.6,2.2,-.42],[-.5,1.7,-.4]])
return{stone:weld(S),wood:weld(W.concat(F))}},
kul(){let S=[],W=[],G=[],HOT=[2.3,.5,.07],horn=(s,h,lean,r)=>[[s*1.5,-.25,0],[s*1.62,h*.3,0],[s*1.45,h*.65,0],[s*(1.45-lean),h,0]]
for(let s of [-1,1]){let h=s<0?3.5:2.75,P=horn(s,h,.8);S.push({g:chipped(limb(P,[.5,.44,.3,.03],11,7),.1),c:COAL,uv:.8,dark:.4})
for(let [x,z,k,t] of [[.42,.25,1.3,-.32],[-.38,-.2,.95,.3],[.1,.5,.7,.1]])S.push({g:chipped(new T.CylinderGeometry(.02,.19,k,5,3).translate(0,k/2-.1,0),.05).rotateZ(t*s).translate(s*1.5+s*x,0,z),c:COAL,dark:.4})
for(let q of stones(.68,6,.18,COAL)){q.g.translate(s*1.5,0,0);q.moss=0;S.push(q)}
// korlu çatlak: taşın önünden ve arkasından tırmanır
let c=new T.CatmullRomCurve3(P.map(p=>new V(...p)));for(let f of [1,-1]){let pts=Array.from({length:10},(_,i)=>{let u=.1+.075*i,v=c.getPointAt(u),r=u<.33?.5-.06*u*3:u<.67?.44-.14*(u-.33)*3:.3-.27*(u-.67)*3;return[v.x+(i%2?.09:-.07)*(1-u),v.y,f*r*.96]});G.push({g:limb(pts,[.012,.035,.03,.006],18,4),dark:0,col:()=>HOT});for(let i of [2,4,6])G.push({g:limb([pts[i],[pts[i][0]+s*.13,pts[i][1]+.13,pts[i][2]*.93],[pts[i][0]+s*.19,pts[i][1]+.3,pts[i][2]*.8]],[.022,.016,.004],5,4),dark:0,col:()=>HOT.map(x=>x*.7)})}
W.push(metal(new T.TorusGeometry(.4,.05,5,14).rotateX(pi/2).translate(s*1.58,1.5,0),lin(0x7c6c74)))}
// iki boynuz arasında sarkan zincir ve ortasında demir kafes içinde kor
for(let i=0;i<22;i++){let u=(i+.5)/22,x=(u-.5)*2.5,y=1.5-.62*sin(pi*u);W.push(metal(new T.TorusGeometry(.07,.02,4,8).scale(1.35,.85,1).rotateX(i%2?pi/2:0).rotateZ(Math.atan(.62*pi*-Math.cos(pi*u)/2.5)).translate(x,y,0),lin(0x94868e)))}
W.push(metal(new T.TorusGeometry(.15,.016,4,12).translate(0,.68,0),lin(0x94868e)),metal(new T.TorusGeometry(.15,.016,4,12).rotateY(pi/2).translate(0,.68,0),lin(0x94868e)));G.push({g:chipped(new T.IcosahedronGeometry(.1,0),.03).translate(0,.68,0),dark:0,col:()=>HOT})
return{stone:weld(S),wood:weld(W),glow:weld(G)}}}
const made={},old=o=>o.children[0]?.material?.color?.getHex?.()===0x485057
let firm=[]
function rebuild(){firm=[];if(!worldKit)return
for(let o of land.children.slice()){if(o.isInstancedMesh||!old(o))continue
let {x,z}=o.position,q=dg?{x:0,z:0}:project(o.position),k=dg?'kul':inWorld()?inAsh()?'kul':globalThis.snowAt?.(x,z)?'kar':'yesil':lookZ()==3?'kar':lookZ()<2?'yesil':'kul',g=made[k]??=LOOK[k]()
for(let c of o.children.slice())remove(c)
o.userData.ruin=k;o.scale.setScalar(1);o.rotation.set(0,Math.atan2(q.x-x,q.z-z),0) // yüzü yola bakar
for(let n in g){let m=new T.Mesh(g[n],n=='glow'?steadyMat:mat(n));m.castShadow=m.receiveShadow=n!='glow';o.add(m)}
if(inWorld()){let w=k=='kul'?1.5:1.3,c=cos(o.rotation.y),s=sin(o.rotation.y);for(let b of [-w,w])firm.push({x:x+c*b,z:z-s*b,r:.5})}}}
let wood0=woodland;woodland=theme=>{wood0(theme);rebuild()}
{let r0=globalThis.rocksAt;if(r0)globalThis.rocksAt=(x,z)=>{let l=r0(x,z),q=firm.filter(f=>Math.abs(f.x-x)<9&&Math.abs(f.z-z)<9);return q.length?l.concat(q):l}}
if(worldKit)scenery()
})()
