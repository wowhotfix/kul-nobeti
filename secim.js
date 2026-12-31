// Seçilen düşman: üstüne dokununca adı ve canı ekranın üstünde durur, ayağının altında halka döner
let picked=null
const pickRing=ring(S,0xffd24a,1);pickRing.visible=false;pickRing.position.y=.07
const picking=()=>{if(picked&&!(dist(picked)<34&&(picked.sign?picked.parent:en.includes(picked))))picked=null;return picked}
function foeUnder(ray){let best=null,top=1
for(let o of en.concat(globalThis.standing?.()||[])){if(!o.visible||dist(o)>34)continue;let boss=o.b||o.sign,k=ray.ray.distanceToPoint(o.position.clone().add(new V(o.foot?.x||0,boss?1.55:.76,o.foot?.z||0)))/(boss?1.6:o.mini?1.25:LITE?1.15:.95);if(k<top){top=k;best=o}}
return best}
// üstteki kutu: ad, can çubuğu, kalan can
function foePlate(e){let sign=!!e.sign,p=sign?1:Math.max(0,e.hp/e.max),z=e.zone??D.z
return '<span class="foeName'+(e.b||sign?' boss':e.mini?' mini':'')+'">'+foeName(e)+'</span><em><i style="width:'+p*100+'%"></i></em><small>'+(sign?'Bölge lideri · Sv. '+levels[z]+(z>D.open?' · 🔒 kilitli':''):Math.ceil(Math.max(0,e.hp)).toLocaleString('tr')+' / '+e.max.toLocaleString('tr')+(e.b?' · '+(e.warn?(e.buyu?'Mor':'Kırmızı')+' alandan kaç!':dg?'Boss':'Bölge lideri'):e.mini?' · '+(e.warn?'Kırmızı alandan kaç!':'Miniboss'):dg?'':' · Sv. '+levels[z]))+'</small>'}
{let pose0=cameraPose;cameraPose=()=>{pose0();let e=picking();pickRing.visible=!!e;if(!e)return;pickRing.position.set(e.position.x+(e.foot?.x||0),.07,e.position.z+(e.foot?.z||0));pickRing.scale.setScalar((e.b||e.sign?1.25:.95)*Math.max(.8,e.scale.x)*(1+.05*sin(t*5)))}}
