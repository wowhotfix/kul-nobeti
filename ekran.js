// Ekran kartı bağlantısı: telefon belleği dolunca ya da sürücü sıfırlanınca tarayıcı 3B görüntüyü bırakır, geriye yalnız simgeler kalır.
if(R.isWebGLRenderer){try{localStorage.kulGl=1}catch{}
R.domElement.addEventListener('webglcontextlost',()=>{if(guard.leaving)return
save();try{if(afk&&!dg)sessionStorage.kulAfk=1}catch{}
if(!guard.retry('Görüntü yenileniyor…'))guard.cover('Görüntü koptu. Başka sekmeleri kapatıp yeniden dene.',true)})
// sayfa yenilenirken eski görüntünün belleği hemen bırakılır, yeni sayfa yer bulur
addEventListener('pagehide',e=>{if(e.persisted)return;guard.leaving=true;R.forceContextLoss()})
}else{let had=false;try{had=!!localStorage.kulGl}catch{}
// bu cihaz 3B'yi daha önce açtıysa sorun geçicidir; hak biterse oyun sade görünümle sürer
if(had)guard.retry('Görüntü yenileniyor…')}
