// Boyama arayüz simgeleri: ekipman, stat ve yetenek (resimler tex/ içinde, görünüm arayuz.css'te)
const paint=(sheet,n)=>'<x-i class="'+sheet+'" style="--n:'+n+'"></x-i>'
symbols.forEach((_,i)=>symbols[i]=paint('eq',i))
;['flask','food','ruby','sapphire','emerald','diamond'].forEach((k,i)=>goods[k][1]=paint('mal',i)) // iksir, et ve taşlar (tex/malzeme.webp)
STAT.forEach((x,i)=>x.i=paint('art',i))
TAL.forEach((x,i)=>x.i=paint('art',i+5))
