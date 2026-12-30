// Telefon: menü düğmeleri sağ üstteki okun arkasında durur, dokununca açılır. Görevler ve sıradaki ödül de telefonda bu menüye taşınır.
{const small=matchMedia('(max-width:700px),(max-height:530px)'),dock=$('dock'),arrow=$('menuBtn'),side=$('compass')
const open=on=>{document.body.classList.toggle('menuOpen',on);arrow.setAttribute('aria-expanded',on);arrow.setAttribute('aria-label',on?'Menüyü kapat':'Menüyü aç')}
const place=()=>{open(false);if(small.matches)dock.append($('tasks'),$('next'));else $('navigate').after($('tasks'),$('next'))}
arrow.onclick=()=>open(!document.body.classList.contains('menuOpen'))
// bir düğme seçilince ya da menünün dışına dokununca kapanır
dock.addEventListener('click',e=>{if(e.target.closest('button'))open(false)})
addEventListener('pointerdown',e=>{if(!e.target.closest?.('#dock,#menuBtn'))open(false)},true)
small.addEventListener('change',place);place()}
