// Hız testi (GM menüsü): aynı yerde durup parçaları sırayla kapatır, karenin süresini nereye harcadığını gösterir. Bitince her şey eski haline döner.
let hizTesti=()=>{}
;(()=>{let busy=false
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
hizTesti=async()=>{if(busy)return;busy=true;closeMenu();if(!openWorld)await enterWorld();if(!openWorld){busy=false;return}if(!inWorld())go(0)
let rich0=isRich(),god0=god,tired0=hqTired,frame0=frame,draw0=R.render,glow0=lightLayer,cpu=0,gaps=[],last=0,mode='',tuned=globalThis.tuneInfo?.()||'';god=true;let auto0=afk;afk=false
let box=document.createElement('div');box.style.cssText='position:fixed;inset:64px 50% auto auto;transform:translateX(50%);z-index:90;width:min(94vw,430px);padding:12px 14px;border-radius:12px;background:#0b1016f5;border:1px solid #b98a45;color:#f3e3bd;font:13px/1.45 system-ui;white-space:pre-wrap;max-height:calc(100dvh - 90px);overflow:auto';document.body.append(box)
let hidden=[],hide=f=>{S.traverse(o=>{if(o.isMesh&&o.visible&&f(o)){hidden.push(o);o.layers.set(7)}})},show=()=>{for(let o of hidden)o.layers.set(0);hidden=[]}
frame=()=>{let a=performance.now();if(last)gaps.push(a-last);last=a;if(mode=='bos')requestAnimationFrame(frame);else frame0();cpu+=performance.now()-a}
R.render=(s,c)=>{if(mode!='cizimsiz')draw0(s,c)}
let inField=o=>{for(let p=o.parent;p;p=p.parent)if(p===field())return true},field=()=>worldInfo().field
let sun=null;S.traverse(o=>{if(o.isDirectionalLight&&o.castShadow)sun=o})
const RUN=[['Oyunun kendi ayarı',()=>{globalThis.testScale=globalThis.tuneScale?.()||1}],['En yüksek netlik',()=>{}],['Ekranın sınırı (oyun durur)',()=>{mode='bos'}],['Çizim kapalı',()=>{mode='cizimsiz'}],['Çözünürlük yarım',()=>{globalThis.testScale=.5}],['Yüksek grafik kapalı',()=>{hqTired=true}],['Gölge kapalı',()=>{if(sun)sun.castShadow=false}],['Işık katmanı kapalı',()=>{lightLayer=()=>{};$('aura').hidden=true}],['Ağaç ve ot kapalı',()=>hide(o=>(o.isInstancedMesh||o.userData.lawn)&&inField(o))],['Zemin kapalı',()=>hide(o=>!o.isInstancedMesh&&!o.userData.lawn&&inField(o))],['Düşmanlar kapalı',()=>{for(let e of en)e.traverse(o=>{if(o.isMesh){hidden.push(o);o.layers.set(7)}})}],['Düz görünüm',()=>richWorld(false)],['Eski yol',()=>leaveWorld()],['Olduğu gibi (tekrar)',async()=>{richWorld(rich0);await enterWorld()}]]
let undo=()=>{mode='';globalThis.testScale=1;hqTired=tired0;if(sun)sun.castShadow=true;lightLayer=glow0;$('aura').hidden=false;show()},out=[]
try{for(let i=0;i<RUN.length;i++){let [n,on]=RUN[i];box.textContent=`Hız testi ${i+1}/${RUN.length}: ${n}\nOyuna dokunma, yarım dakika sürer.`
undo();await on();await wait(/Düz|Eski|tekrar/.test(n)?1800:900);gaps=[];cpu=0;last=0;await wait(1500);let l=gaps.slice().sort((a,b)=>a-b),avg=l.reduce((a,b)=>a+b,0)/l.length
out.push(`${n}: ${Math.round(1000/avg)} FPS · işlemci ${(cpu/(l.length+1)).toFixed(1)} ms · en kötü ${Math.round(l.at(-1))} ms`)}}
catch(e){out.push('Hata: '+e.message)}
undo();globalThis.testScale=0;frame=frame0;R.render=draw0;god=god0;afk=auto0
let gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),v=new T.Vector2;R.getDrawingBufferSize(v)
let text=`HIZ TESTİ · ${document.querySelector('script[src^="gm.js"]').src.split('v=')[1]}\n${x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}\nEkran ${innerWidth}x${innerHeight} x${devicePixelRatio} · çizilen ${v.x}x${v.y} (sahne x${globalThis.tuneScale?.()||1}) · ${tuned}\n\n${out.join('\n')}`
box.textContent=text;let row=document.createElement('div');row.style.cssText='display:flex;gap:8px;margin-top:10px'
for(let [s,f] of [['Kopyala',async e=>{try{await navigator.clipboard.writeText(text);e.target.textContent='Kopyalandı'}catch{e.target.textContent='Olmadı, ekran görüntüsü al'}}],['Kapat',()=>box.remove()]]){let b=document.createElement('button');b.textContent=s;b.style.cssText='min-height:44px;padding:0 16px';b.onclick=f;row.append(b)}
box.append(row);globalThis.hizSonuc=text;busy=false}})()
