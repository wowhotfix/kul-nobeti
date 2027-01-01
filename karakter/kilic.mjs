// Yeni T1 kılıcı: node karakter/kilic.mjs <kilic.glb> <hazırlık klasörü> <çıktı.bin>. Tripo namluyu kare kesitli kalas gibi çıkarıyor: kabza, çapraz ve topuz modelden gelir, namlu baştan kurulur
// (önden görünüşü çizimdeki gibi, kesiti oluklu ve keskin ağızlı). Dokunun sağ beşte biri namlunun önden görünüşüdür, onu takim-doku.py yazar
import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer';import {yukle} from '../boss/ortak.mjs';await S.ready
const [,,GLB,OUT,FILE]=process.argv,{P,N,U,I,n}=yukle(GLB,OUT),BOY=.94,EL=.155,PAY=.8,YARIM=.0265,ALT=.3,ENI=3.3,BOYU=1.85,CAP=1.9,SAP=1.7 // ENI, BOYU: namlunun çizime göre genişlik ve uzunluk çarpanı, CAP: çaprazın büyümesi, SAP: elin altındaki sapın uzaması. El yumruğunun içi olduğu gibi kalır
// çizimdeki yükseklikten kılıçtaki yüksekliğe
const yer=y=>y<.13?.13+(y-.13)*SAP:y<.25?y:y<ALT?.25+(y-.25)*CAP:.25+(ALT-.25)*CAP+(y-ALT)*CAP
for(let [f,a] of Object.entries({P,N,U,I}))fs.writeFileSync(OUT+'/'+f,Buffer.from(a.buffer,a.byteOffset,a.byteLength))
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
// namlunun yarı genişliği, modelin önden görünüşünden
const DIL=48,en=new Float32Array(DIL);for(let i=0;i<n;i++){let y=P[i*3+1];if(y>.37){let k=Math.min(DIL-1,Math.floor((y-.37)/.63*DIL));en[k]=Math.max(en[k],Math.abs(P[i*3]))}}
for(let k=1;k<DIL-1;k++)if(!en[k])en[k]=en[k-1]
const w=y=>{let k=Math.min(DIL-1.001,Math.max(0,(y-.37)/.63*DIL-.5)),i=Math.floor(k);let v=(en[Math.max(0,i-1)]+en[i]*2+en[i+1])/4*(1-k+i)+(en[i]+en[i+1]*2+en[Math.min(DIL-1,i+2)])/4*(k-i);return y>.96?v*Math.min(1,(1-y)/.03):v}
// kabza tarafı
let J=[];for(let t=0;t<I.length;t+=3){let y=0,x=0;for(let k=0;k<3;k++){y+=P[I[t+k]*3+1]/3;x+=Math.abs(P[I[t+k]*3])/3}if(y<.335||y<.37&&x>.03)J.push(I[t],I[t+1],I[t+2])}
const A=new Float32Array(n*5);for(let i=0;i<n;i++){A.set(N.subarray(i*3,i*3+3),i*5);A[i*5+3]=U[i*2];A[i*5+4]=U[i*2+1]}
let [x]=S.simplifyWithAttributes(Uint32Array.from(J),P,3,A,5,[.25,.25,.25,.5,.5],null,3800*3,1,[])
const q=new Map,p=[],nn=[],u=[],ix=[];for(let v of x){if(!q.has(v)){q.set(v,q.size);let y=P[v*3+1],yas=1-.5*ss(.235,.265,y)-.32*ss(.07,.05,y),m=[N[v*3],N[v*3+1],N[v*3+2]/yas],l=Math.hypot(...m)||1
p.push([P[v*3]*(1+1.5*ss(.245,.3,y)+.6*ss(.07,.05,y)),yer(y),P[v*3+2]*yas*(1+.5*ss(.245,.3,y)+.6*ss(.07,.05,y))]);nn.push(m.map(a=>a/l));u.push([U[v*2]*PAY,U[v*2+1]])}ix.push(q.get(v))}
console.log('kabza',ix.length/3)
// namlu: her yüz ayrı şerit, köşeler keskin kalır
const KES=[[0,.5],[.12,.56],[.21,1],[.7,.82],[1,.03]],KAL=.0155,Y=[];for(let y=ALT;y<.9;y+=.025)Y.push(y);for(let y=.9;y<.9999;y+=.01)Y.push(y);Y.push(1)
for(let z of [1,-1])for(let s of [1,-1])for(let k=0;k<KES.length-1;k++){let b=p.length;Y.forEach((y,r)=>{let g=Math.max(w(y),y==1?.0004:.001),t=KAL*(1-.35*ss(.4,1,y))*Math.min(1,g/.012);for(let [a,h] of [KES[k],KES[k+1]]){p.push([s*a*g*ENI,yer(ALT)+(y-ALT)*BOYU,z*h*t]);let dx=(KES[k+1][0]-KES[k][0])*g*ENI,dz=(KES[k+1][1]-KES[k][1])*t,l=Math.hypot(dx,dz);nn.push([-s*dz/l,0,z*dx/l]);u.push([PAY+(1-PAY)*(.5+s*a*g/YARIM/2),1-(y-ALT)/(1-ALT)])}
if(r){let c=b+r*2,[i,j,e,f]=[c-2,c-1,c,c+1];ix.push(...(s*z>0?[i,j,e,j,f,e]:[i,e,j,j,e,f]))}})}
for(let v of p){v[1]-=EL;for(let k=0;k<3;k++)v[k]*=BOY}
const e=Math.max(...p.flat().map(Math.abs)),c=p.length;let ch=[],off=0;const add=a=>{let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),o=off;ch.push(b);off+=b.length;let z=(4-off%4)%4;if(z){ch.push(Buffer.alloc(z));off+=z}return o}
let meta={name:'kilic',n:c,i:ix.length,e,p:add(Int16Array.from(p.flat(),v=>Math.round(v/e*32767))),q:add(Int8Array.from(nn.flatMap(v=>[...v,0]),v=>Math.round(v*127))),u:add(Uint16Array.from(u.flat(),v=>Math.round(Math.min(1,Math.max(0,v))*65535))),uv:[0,0,1,1],x:add(Uint16Array.from(ix))},h=Buffer.from(JSON.stringify({meta:[meta]}));while(h.length%4)h=Buffer.concat([h,Buffer.from(' ')])
let l=Buffer.alloc(4);l.writeUInt32LE(h.length);fs.writeFileSync(FILE,Buffer.concat([l,h,...ch]));console.log('üçgen',ix.length/3,'köşe',c,'bayt',4+h.length+off)
