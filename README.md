# kul-nobeti

Karakter modeli ve kıyafetler: [Quaternius](https://quaternius.com), CC0 1.0 (Universal Base Characters, Modular Character Outfits - Fantasy).

Binek at (yedek model ve bütün at hareketleri): [Quaternius](https://quaternius.com), CC0 1.0 (Ultimate Animated Animals); `at/paketle.py` ile renklendirildi ve donatıldı.

**TİCARİ KULLANIMA UYGUN DEĞİL, SATIŞTAN ÖNCE DEĞİŞTİR:** Savaş atı modeli (`at2.bin`, `tex/at2*.webp`) Tripo AI ücretsiz sürümüyle üretildi. `at.js` içinde `HORSE.war=false` yapınca CC0 olan eski at gelir.


Hareketler, doğa parçaları ve kamp eşyaları: [Quaternius](https://quaternius.com), CC0 1.0 (Universal Animation Library, Stylized Nature MegaKit, Fantasy Props MegaKit). Ejder, yarasa ve balçık: Quaternius Monster Pack.

Büyük haritanın yapraklı zemini, otları, eğreltisi, çam dalları ve kütüğü: [Poly Haven](https://polyhaven.com), CC0 (forest_leaves_02, grass_medium_01, fern_02, pine_sapling_small, dead_tree_trunk, tree_small_02); `dunya/foto.py` ile küçültüldü.

Büyük haritanın çimi kodla kurulur (`cim.js`), zemin dokusu (`tex/z-cim*.webp`) bu oyun için `dunya/cim.py` ile çizildi.

N haritasının resmi (`dunya/harita.webp`): Emre'nin ChatGPT ile çizdirdiği harita, `dunya/harita-ciz.py` ile hazırlandı.

41-60 kül haritası (`dunya/kul.json`, `dunya/kul.webp`): Emre'nin ChatGPT ile çizdirip 40-60 düzenleyicisinden kaydettiği harita (`dunya/kul-cizim.json`), `dunya/hazirla-kul.py` ile hazırlandı.

Büyük haritanın ağaç ve çalı biçimleri: [ez-tree](https://github.com/dgreenheck/ez-tree) ile üretildi (MIT, Copyright (c) 2024 Daniel Greenheck). Yaprak resimleri bu oyun için çizildi (`dunya/doku.py`), ez-tree'nin kendi resimleri kullanılmadı.

İskeletler: [KayKit](https://kaylousberg.itch.io/kaykit-skeletons) (Kay Lousberg), CC0 1.0.

**SATIŞTAN ÖNCE KONTROL ET:** Kızıl Alfa ve baltası (`boss1.bin`, `tex/boss1*.webp`), Sürgün Yüzbaşı ve kılıcı (`boss2.bin`, `tex/boss2*.webp`), Köz Devriyesi ve palası (`boss3p.bin`, `tex/boss3*.webp`) , Buzdiş (`boss4.bin`, `tex/boss4*.webp`), Küllerin Beyi ve asası (`boss5b.bin`, `tex/boss5*.webp`) ve Lanet Pençesi (`boss6.bin`, `tex/boss6*.webp`) Tripo AI'nin 3 günlük ücretli plan denemesinde üretildi; ticari kullanım hakkı doğrulanmadı. `boss.js` içinde `BOSSKIT.on=false` yapınca CC0 olan eski bosslar gelir. Hareketler: Quaternius Universal Animation Library, CC0; Buzdiş'inkiler elle yazıldı (`boss/ejder.mjs`).

**SATIŞTAN ÖNCE KONTROL ET:** Savaşçının gövdesi (`govde.bin`, `tex/govde*.webp`) ve T2 zırhı (`zirh2*.bin`, `tex/zirh2*.webp`) Emre'nin ChatGPT çizimlerinden Tripo AI ile üretildi; ticari kullanım hakkı bosslarla aynı durumda. `karakter/yap.mjs` ile iskelete giydirildi. `govde.js` içinde `BODYKIT.on=false` yapınca CC0 olan eski gövde gelir; eski T2 zırhı `zirh.bin` ve `tex/zirh-*.webp` olarak duruyor.

**SATIŞTAN ÖNCE KONTROL ET:** Yeni T1 takımı (`zirh1c*.bin`, `kalkan1c*.bin`, `kilic1e.bin` ve dokuları) ve boynuzlu T2 kaskı (`kask2*.bin`, `tex/kask2*.webp`) da ChatGPT çizimi ve Tripo AI ile üretildi, hakları aynı durumda. Kılıcın namlusu `karakter/kilic.mjs` ile baştan kuruldu, dokuları `karakter/takim-doku.py` yazar.

**SATIŞTAN ÖNCE KONTROL ET:** Mavi-altın takım, Sürüm 150'den beri T0: zırhı (`zirh1b*.bin`, `tex/zirh1b*.webp`), T1 kalkanı (`kalkan1b*.bin`, `tex/kalkan1b*.webp`), T2 kalkanı (`kalkan2.bin`, `tex/kalkan2*.webp`) ve T1 kılıcı (`kilic1b.bin`, `tex/kilic1b*.webp`) da aynı yolla üretildi, hakları aynı durumda. Kalkanlar ve kılıç (`KILIC=1`, namluyu inceltir) `karakter/kalkan.mjs` ya da `karakter/pisir.mjs` + `pisir.py` ile hazırlanır, dokuları `karakter/kalkan-doku.py` yazar. Eskileri `zirh1.bin`, `kalkan1.bin`, `kalkan.bin`, `kilic1.bin` ve dokularıyla duruyor.

**SATIŞTAN ÖNCE KONTROL ET:** Üç yoldaş köpek (`kopek-*.bin`, `tex/kopek-*.webp`) da Tripo AI ile üretildi, hakları aynı durumda. `kopek/yap.mjs` iskelete oturtur, `kopek/doku.py` dokuları yazar. `kurt.js` içinde `DOGKIT.on=false` yapınca eski tek model gelir.
