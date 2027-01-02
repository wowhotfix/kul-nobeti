// Meslek ayarları: miktarlar, süreler ve dağılım. Dengeyi değiştirmek için yalnız bu dosyaya bakmak yeter.
const CRAFT={
open:10,             // mesleklerin açıldığı seviye
kitCost:10,kitMax:10, // bir kit kaç maden ister, üstünde en çok kaç kit taşınır
wear:600,            // bir kit ekipmanı kaç saniyelik AFK ya da dövüş boyunca sağlam tutar
broken:.5,           // kırık ekipman gücünün ne kadarını verir
potCost:2,bigCost:2,elixCost:6, // bir can iksiri, büyük can iksiri ve güç/zırh/direnç iksiri kaç bitki ister
elix:1200,           // iksirin süresi (sn, yalnız oyun oynanırken akar)
power:.1,armor:.1,resist:.25, // saldırı artışı, her hasardan ve alan/büyü hasarından düşen pay
strike:2,            // toplama barı bir parça için kaç saniyede dolar
yieldAt:[1,15,30,45],// bir damar ya da öbek bu meslek seviyelerinde 2, 3, 4, 5 parça verir
back:[120,190],      // toplanan yer kaç saniyede yeniden dolar
bite:[2,2.8,2.1,1.7,1.5,1.35], // 10. seviyeden sonra bölge bölge yaratıkların vuruş çarpanı: AFK avda iksir bununla gerekir olur (ölçülüp ayarlandı; haritanın başında üçte biri işler)
spark:{many:7,power:.7,halo:.45,size:.42,high:2.1,min:17,glow:2.3}, // maden ve bitkilerin parıltısı: yer başına ışıltı sayısı, ışıltıların ve dipteki halenin gücü (1 = eskisi), boyu (m), yükseldiği yer (m), uzakta en az kaç piksel kalır, dipteki halenin boyu (m)
cell:54,             // haritadaki seyreklik (m): küçültünce yerler sıklaşır
oreShare:.5,         // yerlerin ne kadarı maden, kalanı bitki
tool:{cost:[1e5,2e5,5e5,1e6,2e6,3e6,4e6,5e6,6e6,7e6], // kazma ve makasın kademe bedelleri (altın); kademe sayısı bu listenin boyudur
speed:.05,twin:.1},    // her kademe toplama hızını ve bir parçanın iki gelme şansını bu kadar artırır
bank:45,bankBy:'job', // banka hangi seviyede açılır; 'job' mesleğin kendi seviyesi, 'char' karakter seviyesi
learnOre:10,learnHerb:12, // öğretici görevde toplanacak miktar
ghost:1,              // AFK toplama için gereken aktif nöbetçi sayısı; toplamayı o yapar
stand:3.2,            // AFK toplarken karakterin damara uzaklığı
gift:3}              // mesleklerden önce 10. seviyeyi geçmiş kayıtlara verilen kit
const CRAFTMAX=60,craftNeed=l=>10+4*l // l. seviyeden sonrakine geçmek için gereken tecrübe (1. kademe parça 1, 2. kademe 2 verir)
// lv: karakter bu seviyeye gelmeden toplanamaz (yoksa CRAFT.open)
// map: 0 Sv. 1-40 haritası, 1 Sv. 41-60 haritası (yoksa henüz çıkmaz). share: o haritadaki payı
const RAW={
bakir:{n:'Bakır cevheri',job:'m',tier:1,share:[1,.4],ink:'#e08a4f',price:4},
gumus:{n:'Gümüş cevheri',job:'m',tier:2,lv:40,share:[0,.6],ink:'#dfe8f2',price:12},
altin:{n:'Altın cevheri',job:'m',tier:3,share:[0,0],ink:'#ffd54a',price:30},      // T0
titanyum:{n:'Titanyum cevheri',job:'m',tier:4,share:[0,0],ink:'#9fb6c9',price:60}, // T1
mitril:{n:'Mitril cevheri',job:'m',tier:5,share:[0,0],ink:'#8ff0ff',price:120},    // T2
kantaron:{n:'Sarı kantaron',latin:'Hypericum perforatum',job:'h',tier:1,share:[1,0],ink:'#ffd94a',price:3,fact:'Geleneksel olarak küçük yaralarda ve hafif deri iltihabında kullanılır.',src:['EMA','https://www.ema.europa.eu/en/documents/herbal-opinion/second-draft-european-union-herbal-monograph-hypericum-perforatum-l-herba-traditional-use-revision-1_en.pdf']},
yaki:{n:'Yakı otu',latin:'Chamaenerion angustifolium',job:'h',tier:2,lv:40,share:[0,.5],ink:'#ff6fc0',price:8,fact:'Yangın geçen toprağı ilk kaplayan bitkilerdendir; kül diyarında bu yüzden boldur.',src:['US Forest Service','https://fs.usda.gov/wildflowers/plant-of-the-week/chamerion_angustifolium.shtml']},
guzelavrat:{n:'Güzelavrat otu',latin:'Atropa belladonna',job:'h',tier:2,lv:40,share:[0,.25],ink:'#a06bff',price:8,fact:'Zehirlidir: göz bebeğini büyütür, kalbi hızlandırır. Gerçek hayatta uzak dur.',src:['US Forest Service','https://www.fs.usda.gov/wildflowers/ethnobotany/Mind_and_Spirit/belladonna.shtml']},
atkuyrugu:{n:'Tarla atkuyruğu',latin:'Equisetum arvense',job:'h',tier:2,lv:40,share:[0,.25],ink:'#7fe08a',price:8,fact:'Geleneksel olarak yüzeysel yaraların bakımında kullanılır.',src:['EMA','https://www.ema.europa.eu/en/documents/herbal-monograph/final-european-union-herbal-monograph-equisetum-arvense-l-herba_en.pdf']}}
// kit: hangi ekipmanı onarır. Madeni henüz çıkmayan gruplar (T0-T2) yıpranmaz
const KITS=[{k:'kit0',ore:'bakir',n:'Bakır tamir kiti',who:'Common ve Rare',ink:'#e08a4f'},{k:'kit1',ore:'gumus',n:'Gümüş tamir kiti',who:'Epic',ink:'#dfe8f2'},{ore:'altin',who:'Tier 0'},{ore:'titanyum',who:'Tier 1'},{ore:'mitril',who:'Tier 2'}]
const BREW={
can:{k:'flask',lv:10,use:{kantaron:CRAFT.potCost},n:'Can iksiri',t:'Canın %30’unu yeniler'},
buyuk:{k:'flask2',lv:40,use:{yaki:CRAFT.bigCost},n:'Büyük can iksiri',t:'Canın %45’ini yeniler'},
guc:{k:'elx_guc',lv:40,use:{guzelavrat:CRAFT.elixCost},n:'Güç iksiri',ink:'#a06bff',buff:1,t:'20 dakika +%10 saldırı, büyücüde büyü gücü'},
zirh:{k:'elx_zirh',lv:50,use:{atkuyrugu:CRAFT.elixCost},n:'Zırh iksiri',ink:'#7fe08a',buff:1,t:'20 dakika aldığın hasar %10 azalır'},
direnc:{k:'elx_direnc',lv:60,use:{guzelavrat:CRAFT.elixCost/2,atkuyrugu:CRAFT.elixCost/2},n:'Direnç iksiri',ink:'#6fd6ff',buff:1,t:'20 dakika kırmızı ve mor alanlardan gelen hasar %25 azalır'}}
// Meslekler ekranı buradan kurulur. Yeni meslek için buraya bir satır, RAW'a toplayacağı şeyler (job: aynı harf) eklenir; ekran kartını, yolunu ve açılanlarını kendi çizer.
// tool: geliştirilen aletin adı. done: öğretici görevin kaçıncı adımında meslek öğrenilmiş sayılır (AFK toplama ayrıca CRAFT.ghost kadar nöbetçi ister). path: meslek seviyesiyle açılanlar; parça sayısı yieldAt'ten kendiliğinden gelir, başka kilit eklemek için {lv,n,d}
const JOBS={
m:{n:'Madencilik',icon:'⛏',ink:'#ffb35c',done:5,spot:'damar',from:'damardan',afk:'AFK maden topla',tool:'Kazma',path:[],
about:'Haritadaki damarlardan cevher çıkarırsın. Tamirci cevherden tamir kiti yapar, kit de dövüşte yıpranan ekipmanını onarır.'},
h:{n:'Bitkicilik',icon:'🌿',ink:'#8fe88a',done:9,spot:'öbek',from:'öbekten',afk:'AFK bitki topla',tool:'Makas',path:[],
about:'Yabani bitkileri toplar, iksire çevirirsin. Can iksirleri dövüşte canını yeniler, diğer iksirler bir süre seni güçlendirir.'}}
// aletin demirinin rengi, kademe ilerledikçe (0-1 demir, 2-3 bakır, 4-5 gümüş, 6-7 altın, 8-9 mor, 10 kor)
const TOOLINK=[0x8b939c,0xd98a55,0xe4edf5,0xffcb45,0xb65cff,0xff6a2a]
