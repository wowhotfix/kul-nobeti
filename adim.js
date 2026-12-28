// Düşman ayakları: darbede geri adım atar, sendeler, yeniden sokulur; dövüşürken yerinde durmaz, kahramanın çevresinde adımlar, ısırırken atılır.
// Yalnız görüntüdür: düşmanın hesaplardaki yeri, menzili, saldırı sırası ve canı değişmez, hasar dengesi ve AFK hızı aynı kalır.
{const SLIDE=9,near=2.8
// A: yanlara, B: geriye dolaşma payı (m), run: geri dönüş hızı (m/sn), far: en çok ne kadar kayar
const GAIT={mob:{A:.3,B:.2,run:2.1,far:.75,beat:1.9},boss:{A:.34,B:.1,run:.9,far:.42,beat:1}}
function stepFoe(e,d){if(e.dummy)return // kukla yerinde kalır, yalnız yaylanır
let f=e.foot??={x:0,z:0,vx:0,vz:0,ux:0,uz:1,go:0,walk:0,beat:e.id%7,rest:0,reel:0,lunge:0,seen:null,cd:e.cd,face:e.rotation.y},g=e.b?GAIT.boss:GAIT.mob
let x=P.x-e.position.x,z=P.z-e.position.z,l=Math.hypot(x,z),fight=started&&l<near&&l>.05,q=e.kick;if(l>.05){f.ux=x/l;f.uz=z/l}
// saldırı anı: bekleme sayacı yeniden kurulduğunda öne atılır, hemen öncesinde geriye yaslanır
if(e.cd>f.cd+.3&&!e.warn&&fight)f.lunge=e.b?.3:.45;f.cd=e.cd
if(q&&q!==f.seen&&q.heavy){f.seen=q;let h=HIT.heavy.foe,a=e.b?0:h.push*(e.mini||e.kind=='dragon'?.55:1);f.vx=-f.ux*a*SLIDE;f.vz=-f.uz*a*SLIDE;f.rest=h.back;if(!e.b){f.reel=h.back;f.jerk=.7}}
else if(q&&q!==f.seen){f.seen=q;let x1=q.x*.6-f.ux*.7,z1=q.z*.6-f.uz*.7,a=e.b?0:HIT.light.push*Math.min(1,q.a/.5)*SLIDE/(Math.hypot(x1,z1)||1);f.vx=x1*a;f.vz=z1*a;f.rest=HIT.light.back*.5;if(q.a>.3&&!e.b){f.reel=.36;f.jerk=Math.min(.85,q.a)}}
if(globalThis.foeHeld?.(e)){f.go=0;return}
let ox=f.x,oz=f.z,k=Math.exp(-SLIDE*d);f.x+=f.vx*(1-k)/SLIDE;f.z+=f.vz*(1-k)/SLIDE;f.vx*=k;f.vz*=k;f.rest-=d;f.reel-=d;f.beat+=d*g.beat
if(f.rest<=0){let s=0,r=0;if(fight&&!e.warn){s=sin(f.beat)*g.A;r=(.5+.5*sin(f.beat*.63+1))*g.B}
let tx=-f.ux*r+f.uz*s-f.x,tz=-f.uz*r-f.ux*s-f.z,m=Math.hypot(tx,tz),go=Math.min(m,g.run*d);if(m>1e-4){f.x+=tx/m*go;f.z+=tz/m*go}}
let m=Math.hypot(f.x,f.z);if(m>g.far){f.x*=g.far/m;f.z*=g.far/m}
let back=fight&&!e.b&&!e.warn&&l<1.45&&e.cd>0&&e.cd<.2?-.16:0;f.lunge+=(back-f.lunge)*(1-Math.exp(-d*(back?16:7)))
let dx=f.x-ox,dz=f.z-oz;f.go=d>0?Math.hypot(dx,dz)/d:0;f.walk+=(dx*f.ux+dz*f.uz<-.001*d?-1:1)*Math.min(2,.35+f.go)*d
if(!fight){f.face=e.rotation.y;return}
let t0=(Math.atan2(x,z)-f.face)%(2*pi);if(t0>pi)t0-=2*pi;if(t0<-pi)t0+=2*pi;if(!e.warn)f.face+=t0*(1-Math.exp(-d*(e.b?4:9)));e.rotation.y=f.face;e.bar.rotation.y=yaw-f.face
if(!e.rig&&f.go>.12&&l<=1.4)e.legs.forEach((o,i)=>o.rotation.x=sin(f.walk*13+i*3)*.6*Math.min(1,f.go/.7))}
let mobs0=mobs,remove0=remove;mobs=d=>{mobs0(d);for(let e of en)stepFoe(e,d)}
// ölen düşman göründüğü yerde yıkılır
remove=o=>{let f=o?.foot;if(f&&o.hp<=0){o.position.x+=f.x;o.position.z+=f.z;o.foot=null}remove0(o)}
let render0=R.render.bind(R)
R.render=(s,c)=>{if(s!==S)return render0(s,c);let list=[];for(let e of en){let f=e.foot;if(!f)continue;let p=e.position;list.push([p,p.x,p.y,p.z]);p.x+=f.x+f.ux*f.lunge;p.z+=f.z+f.uz*f.lunge;if(!e.rig)p.y+=Math.max(0,f.lunge)*.4}
try{render0(s,c)}finally{for(let [p,x,y,z] of list)p.set(x,y,z)}}}
