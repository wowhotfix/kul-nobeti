// Sıradaki görev yolu gösterir: AFK yalnız o görevin kamplarında avlanır, grup yeniden doğarken yanında bekler; sırası gelince bossa gider.
// Yön oku ve "Hedefe git" de aynı yeri gösterir. Büyük haritanın dışında eski düzen sürer.
{let near0=nearest,update0=update,follow0=followTrail
const on=()=>inWorld()&&!!quest()&&!(afk&&globalThis.gatherOn?.()),byDist=l=>l.sort((a,b)=>dist(a)-dist(b))[0]
const wanted=(q,e)=>q.boss?e.b:!e.b&&e.tur==TUR[D.z][q.g]&&(!q.mini||e.camp0?.k==1)
const questFoe=()=>{let q=quest();return byDist(en.filter(e=>wanted(q,e)))}
// görevin yeri: dolu kampların en yakını, ikisi de boşsa önce dolacak olanın yola bakan kenarı; boss sırasında yolun sonu
const questCamps=()=>{let q=quest();return q.boss?[]:worldInfo().camps().filter(c=>c.g==q.g&&(!q.mini||c.k==1))}
function questSpot(){let l=questCamps(),far=c=>Math.hypot(c.x-P.x,c.z-P.z);if(!l.length)return trail.at(-1)||null
let full=l.filter(c=>!c.back).sort((a,b)=>far(a)-far(b))[0];if(full)return new V(full.x,0,full.z)
let c=l.sort((a,b)=>a.back-b.back)[0];return new V(c.x-cos(c.h)*c.side*6,0,c.z-sin(c.h)*c.side*6)}
// görevin bütün kampları boşsa ilk grubun doğmasına kalan saniye
globalThis.questWait=()=>{if(!on())return 0;let l=questCamps();return l.length&&l.every(c=>c.back)?Math.max(1,Math.ceil(Math.min(...l.map(c=>c.back))-t)):0}
nearest=()=>{if(!afk||!on()||D.boss)return near0()
let threat=byDist(en.filter(e=>!e.b&&dist(e)<3.5));return threat||questFoe()}
let had=false
update=d=>{if(afk&&on()&&!D.boss){if(!nearest()){dest=questSpot();had=true}else if(had){dest=null;had=false}}else if(had){dest=null;had=false}update0(d)}
globalThis.goalAt=()=>on()&&!D.boss?questFoe()?.position||questSpot():nearest()?.position
followTrail=()=>{if(!on()||D.boss)return follow0();if(!panel.hidden||!$('mine').hidden)return
let f=questFoe(),q=f?.position||questSpot();if(!afk){manual();target=f||null;dest=f?null:q.clone()}
let v=lead(P,q).clone().sub(P);yaw=Math.atan2(-v.x,-v.z);cameraPose()}}
