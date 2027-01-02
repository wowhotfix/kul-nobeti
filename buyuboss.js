// Büyücü bosslar (BOSSKIT'te buyu:true): asasıyla vurmaz, uzaktan büyü yapar. Alanın süresi, çapı, hasarı öteki bosslarla aynıdır (game.js mobs).
// Sırayla iki alan büyüsü: yerden fışkıran sütun ve gökten kavisle inen küre. Aralarda bir küçük küre atar, yana çekilen kurtulur.
const HEXB={bite:.2,speed:9.5,at:1.75,aim:.35,hit:.75,range:6.5,stay:4.3,ink:[.62,.2,1.7],pale:[1.1,.8,2],dark:[.16,.05,.34],hex:0x9a4dff}
{const F=fxKit,orbs=[],tip0=new V(.018,-.004,.41),glowMap=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#c79bff');r.addColorStop(.6,'#5a18c055');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,64,64);let x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;return x})()
// büyük kristalin dünyadaki yeri
const tipAt=(e,o=new V)=>{let h=e.rig.b.hand_r;h.updateWorldMatrix(true,false);return o.copy(tip0).applyMatrix4(h.matrixWorld)}
const orb=(p,r)=>{let o=group(S,p.x,p.y,p.z);glow(o,0xf0e2ff,0,0,0,r,r,r,roundGem);let s=new T.Sprite(new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));s.scale.setScalar(r*6.5);o.add(s);o.halo=s;o.r=r;return o}
const lose=b=>{remove(b.o);b.o.halo.material.dispose();orbs.splice(orbs.indexOf(b),1)}
const trail_=(o,d)=>{o.owed=(o.owed||0)+d;let gap=LITE?.05:.022;while(o.owed>gap){o.owed-=gap;F?.dotFx(o.position,[rand()-.5,rand()*.8,rand()-.5],rand()<.4?HEXB.pale:HEXB.ink,{kind:rand()<.5?0:1,life:.25+rand()*.35,size:.04+o.r*.12*rand(),g:-.4,drag:2})}}
// alanın patlaması: kind 1 gökten inen küre, 0 yerden çıkan sütun
globalThis.hexFx=(p,e)=>{if(!F)return burst(p,HEXB.hex,3.25);let {ink,pale,dark}=HEXB;F.ringFx(p,ink,3.6,.45);F.crackFx(p,ink,3.2,1.2);F.glowFx(p,ink.map(x=>x*.4),3,.6)
F.flat(F.RAYS,p.clone().setY(.9),pale.map(x=>x*.6),{face:1,from:1,to:2.4,life:.16,ax:[1,0,rand()*6],ay:[0,1,0]})
if(!e.falls)F.flat(9,p.clone().setY(2.4),ink,{face:2,from:1.5,to:.7,life:.55,ax:[1,0,0],ay:[0,2.6,0]})
F.spray(p.clone().setY(.3),26,ink,{fast:6,up:e.falls?5:10,life:.55,size:.06,g:e.falls?13:5});F.spray(p.clone().setY(.3),12,pale,{fast:3,up:6,kind:1,life:.8,size:.09,g:-.5});F.spray(p.clone().setY(.3),10,dark,{fast:4,up:1.4,kind:2,life:.7,size:.7,g:0,drag:2.6})
F.lightUp(p,HEXB.hex,16,.4);if(P.distanceTo(p)<12)F.quakeCam(.35);spellSay('boom',.78);play('quake',.05,.5,.8)}
// alan büyüsü başladı (game.js)
globalThis.hexStart=e=>{e.anim='cast';e.falls=!e.falls;e.shot=false;spellSay('charge',.8)}
const castTick=(e,d)=>{let p=tipAt(e),l=dist(e)
if(e.warn){if(F){e.suck=(e.suck||0)+d;let gap=LITE?.05:.02;while(e.suck>gap){e.suck-=gap;let a=rand()*6.283,r=.7+rand()*.6,y=rand()*1.4-.6;F.dotFx(new V(p.x+cos(a)*r,p.y+y,p.z+sin(a)*r),[-cos(a)*r*3.4,-y*3.4,-sin(a)*r*3.4],rand()<.3?HEXB.pale:HEXB.ink,{life:.26,size:.045,g:0,drag:.4})
let b=rand()*6.283;F.dotFx(new V(e.warn.position.x+cos(b)*3,.1,e.warn.position.z+sin(b)*3),[0,1.6+rand()*2,0],HEXB.ink,{kind:1,life:.5,size:.05,g:-1,drag:1})}
F.lightUp(p,HEXB.hex,5*(1-e.cd/.85),.12,null,p.y)}
if(e.falls&&e.cd<.55&&!e.meteor){e.meteor=true;let o=orb(p,.3);orbs.push({o,e,from:p.clone(),to:e.warn.position.clone(),warn:e.warn});spellSay('cast',.85)}}
else{e.meteor=false
if(!e.shot&&e.cd<HEXB.at&&e.cd>HEXB.at-.5&&l<HEXB.range+1&&clearShot(P,e.position)&&(e.mad||P.distanceTo(e.home)<8)){e.shot=true;e.anim='bolt';e.act=0;e.slow=false;e.loose=HEXB.aim}
if(e.loose>0&&(e.loose-=d)<=0){let v=new V(P.x,1,P.z).sub(p).normalize(),o=orb(p,.17);orbs.push({o,e,v,left:1.3});spellSay('cast',1.1,.8);F?.lightUp(p,HEXB.hex,7,.2,null,p.y);F?.flat(F.RAYS,p,HEXB.pale.map(x=>x*.5),{face:1,from:.3,to:.8,life:.13,ax:[1,0,rand()*6],ay:[0,1,0]})}}}
let mobs0=mobs;mobs=d=>{mobs0(d);for(let e of en)if(e.buyu&&e.rig&&started)castTick(e,d)
for(let b of orbs.slice()){let o=b.o;if(!en.includes(b.e)){lose(b);continue}
if(b.to){if(b.e.warn!==b.warn){lose(b);continue}let u=clamp01(1-b.e.cd/.55);o.position.lerpVectors(b.from,b.to,u*u*.35+u*.65);o.position.y=b.from.y+(b.to.y-b.from.y)*u*u+sin(u*pi)*1.7;o.scale.setScalar(1+u*.8);trail_(o,d);continue}
o.position.addScaledVector(b.v,HEXB.speed*d);trail_(o,d);b.left-=d;let hit=Math.hypot(o.position.x-P.x,o.position.z-P.z)<HEXB.hit
if(hit||b.left<0||o.position.y<.1){if(hit)areaHit=true,damage(FOEBITE[D.z]*foeHard()*HEXB.bite),areaHit=false;if(F){F.spray(o.position,14,HEXB.ink,{fast:4,up:3,life:.35,size:.05});F.flat(F.RINGW,o.position,HEXB.ink,{face:1,from:.15,to:.8,life:.22,ax:[1,0,0],ay:[0,1,0]});F.lightUp(o.position,HEXB.hex,6,.2,null,1)}spellSay('hit',1.2,.4);lose(b)}}}
let pick0=dressFoe;dressFoe=e=>{pick0(e);e.buyu=!!(e.b&&BOSSKIT.on&&e.kind&&BOSSKIT[bosses[D.z]]?.buyu&&e.kind==BOSSKIT[bosses[D.z]].f)}}
