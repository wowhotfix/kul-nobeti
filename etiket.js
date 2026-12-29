// Dünya yazıları (kapı adları, satıcı): ekrandaki boyu sınırlıdır, yakına gelince ve savaşta geri çekilir, karakterin üstüne binmez, ekran kenarında silinir.
const LABEL={min:30,max:50,near:5.5,fight:.3,over:.1,edge:.35} // min/max: yazı tabelasının ekrandaki boyu (px)
{let pose0=cameraPose,seen=0,at=new T.Vector3,box=e=>{let [x,y]=spotOf(e,2.3),[,b]=spotOf(e,0),w=Math.max(26,(b-y)*.42);return[x-w,y-8,x+w,b+6]}
cameraPose=()=>{pose0();let d=Math.min(.1,Math.max(0,t-seen));seen=t;let boxes=null,fight=t-combatTime<3&&en.length
for(let s of worldLabels){if(!s.parent?.visible)continue;let base=s.base??=s.scale.clone();s.getWorldPosition(at);let far=at.distanceTo(C.position),pix=innerHeight/(2*Math.tan(C.fov*D2R/2)*far),h=base.y*pix,k=Math.max(LABEL.min,Math.min(LABEL.max,h))/h;s.scale.set(base.x*k,base.y*k,1)
at.project(C);let want=0;if(at.z<1){let x=(at.x+1)*innerWidth/2,y=(1-at.y)*innerHeight/2,w=base.x*k*pix/2,q=base.y*k*pix/2,room=Math.min(x,innerWidth-x)/w
boxes??=[hero,...en.filter(e=>dist(e)<7)].map(box)
want=Math.min(1,Math.max(0,(room-LABEL.edge)/(1-LABEL.edge)))*Math.min(1,Math.max(.25,(far-2.5)/(LABEL.near-2.5)));if(fight)want*=LABEL.fight;if(boxes.some(b=>x+w>b[0]&&x-w<b[2]&&y+q>b[1]&&y-q<b[3]))want*=LABEL.over/(fight?LABEL.fight:1)}
s.seen??=want;s.seen+=(want-s.seen)*(1-Math.exp(-d*8));s.material.opacity=Math.min(s.material.opacity0??1,1)*s.seen*Math.min(1,Math.max(0,(radius+20-far)/7))}}}
