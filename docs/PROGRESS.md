# Yıldız Taşı: Yeniden Tasarım İlerlemesi

Ana yönerge: `docs/YILDIZ_TASI_DIRECTIVE.md`. Her aşamanın sonunda kullanıcı onayı beklenir; onay gelmeden sonraki aşamaya geçilmez.
Ayrıntılı oturum kayıtları `docs/GELISTIRME_GUNLUGU.md`'de. Bu dosya kısa durum panosudur.

## KAYIT EKRANI: bitti (2026-12-22)

8 kayıt yuvası, kayan liste (`js/dunya/yuva_ekrani.js`, saklama `js/kayit.js`). Dolu yuvada menü: Devam et, Kopyala, Baştan başla, Sil, Vazgeç; boş yuvada Enter yeni yolculuk.
Sil ve Baştan başla onay sorar (imleç Vazgeç'te) ve önce yedek alır (`yildiz-tasi-v3-silinen`, son 5 kayıt); yedek yazılamazsa silinmez. "Son silineni geri al" eski yuvaya, doluysa ilk boş yuvaya döndürür.
Yuvada perde, yer, süre, tarih ve arkadaşlar yazar; süre dünya durumu sürüm 4 ile eklendi (`sure`, `sureEksik`; eski kayıtta "bilinmiyor", sonradan oynanan kısım parantezde).
"Baştan başla" aynı yuvadaki eski oyun ilerlemesini bırakır. Yalnız ses ayarı yazılmış yuva boş sayılır; okunamayan kaydın üstüne küçük ayar yazılmaz.
Durdur menüsü 7 satır; "Yolculuğu baştan başlat" aynı onayı ve yedeği kullanır. Test: `node test/run.mjs yuva` (gerçek tuş, fare, dokunma, sayfa yenileme; 53 ölçüt).

## OTOMATİK ÇALIŞMA RAPORU (Phase 5.3: Fener Burnu + Batık Köy; 2026-12-22, beşinci tur)

**Durum:** Talimatın 0-6. adımları bitti; her adım test edilip `yeniden-tasarim`'a push edildi. **5.4'e geçilmedi.** `main`'e dokunulmadı, dosya silinmedi, pixellab/elevenlabs kullanılmadı.
Phase 2-5.2 "kullanıcı onayı bekliyor" olarak duruyor; 5.3 de onay bekliyor. Oyun elle (bir insan tarafından) **oynanmadı**; aşağıdaki her şey otomatik testtir.

### 1. Yapılanlar
| Adım | Özet |
|---|---|
| 0 | Testler onarıldı; boss ölçütü 7 silahla; Kerim'in basamak kilidi; Göko karanlıkta kendi renkleriyle |
| 5a | 16 oda (12 Fener Burnu, 4 Batık Köy), her birinin kimliği; gelgit, yüzme, nefes, gelgit çarkı |
| 5b | 4 düşman, mini boss Gelgit Yengeci, 2 ana silah, 1 kapma silahı |
| 5c | Eftu'nun bölümü ve yüzleşme; Gece ve gerçek tarih; Kör Fitil; Kayıkçı'nın anı ücreti; Yağ Deposu; Mete'nin oynanan ihaneti (ya da sadakati); 6 yan görev; arkadaş başına 2 kamp konuşması; telsiz; 13 eski karar izi |
| 5d | Boğulmuş Muhtar (üç yol) ve Gece kovalamacası |
| 5e | Köye dönüş: tok / kıt / aç / Tarikat'ın köyü; kim yaşar; dükkânlar; fener parçasının kararı; kapanış |
| 6 | 2. ve 3. perde gerçek tuşla, 3. perde ihanetli ve ihanetsiz; ekran görüntüleri ve diyaloglar gözden geçirildi |

**6. adımda bulunup düzeltilenler:** (1) Mete'nin Ölülerin Eşiği bölümü bitirilemiyordu: çukur 6 karoydu, Mete en çok ~4 karo zıplıyor. (2) Garnizon Kapısı'nın verisi yoktu, hiç açılmıyordu.
(3) Gece'nin iki defteri aynı kanıta yazılıyordu. (4) Unutan köyde Kova Nine ve Melisa, Mete'yi hâlâ hatırlayabiliyordu. (5) Fener metinde sönüyor, görüntüde yanıyordu.

### 2. Ölçütler
| Ölçüt | Hedef | Ölçülen |
|---|---|---|
| Tam test koşusu | hepsi geçer | geçti; ~162 sn (gerçek tuşlu 6 yeni oyun eklendi, eskiden ~80 sn) |
| Ezberci bot | hiçbir boss'u yenemez | 0/6 (7 boss/mini boss × 7 silah) |
| Dikkatli bot | en az 4/6 | en düşük 4/6 |
| Mini boss süresi, palayla | 25-60 sn | Ayı 35, Kenan 29, Kerim 51, Yengeç 41 |
| Boss süresi, palayla | 75-180 sn | Ninni 86, Muhtar 90; Duman da aralıkta |
| Kovalamaca | kaçılabilir; yakalanan baştan başlamaz | dikkatli koşu 0 yakalanma; hiç durmayan 3 kez yakalandı, yine bitirdi |
| Mete'nin ihaneti (rastgele oyuncu) | ~1/3 | %28 (ihmal eden %100, emek veren %0) |
| İhanet simülasyonu | 0 hata | 6884/6884 |
| Kare süresi, p95 | ≤ 16,7 ms | en kötü 15,0 ms (Batık Meydan; art arda koşularda 13-15,7). Pay az |
| Yan görev / kamp | ≥ 6 / ≥ 2 | 6 / arkadaş başına 2 (+ satılan anı konuşması) |

### 3. Önemli kararlar
Gerekçe ve geri alma yolu aşağıda "OTOMATİK KARARLAR" S-26…S-45'te. En çok bakman gerekenler: **S-36** (Gece'nin asıl adı Yusuf, Ömer kardeşi), **S-39** (yağ kararı Mete'nin ihanetini etkiler), **S-42** (sahte ad = Muhtar'ın kendi adı), **S-44** (Kova Nine ölebilir).

### 4. Yeni silahlar ve görevler
| Silah | Nerede | Çatal |
|---|---|---|
| Zıpkın | Kayıkçı: bir anı karşılığı ya da görevinde gerçeği söylersen | Çapa / Makara |
| Nöbet Zinciri | Burun Ucu, Son Nöbet dövüşü | Dolama / Kor |
| Kürek (kapma) | Boğulmuşlardan düşer | yok |

| Görev | Kimin | Nerede başlar | Ödül (çözüme göre) |
|---|---|---|---|
| Son Nöbet | Göko | Burun Ucu, mezar taşları | Nöbet Zinciri çatalı / can kabı |
| Kayıkçı'nın Yükü | Kayıkçı | Bekçi İskelesi | zıpkın ve çatalı / Burun Ucu'na yolculuk ve merhem |
| Ömer'in Lambası | Gece | Fener Kulesi, gevşek taş | kanıt / can kabı / daha az yağ yakan fener |
| Mühürlü Küpler | Mete | Su Altı Ambarı | merhem ve köye ekmek / kanıt / akçe |
| Ece'nin Çıngırağı | Eftu | Gelgit Kulesi | kovalamacada açık geçit / daha çabuk kaçış |
| Fuarın Ölçüsü | Eşref | Bekçi İskelesi'ndeki kamp konuşması | kanıt / huzmeyi bir kez keser / akçe |

### 5. Nasıl denersin
1. `index.html` > Yolculuk. 3. perde, 2. perde bitince köy meydanındaki kamyonetle başlar.
2. Her şeyi denemek için: `node test/run.mjs`. Yalnız 3. perde: `node test/run.mjs oynanis5 oynanis6` (Mete kalıyor), `oynanis5h oynanis6h` (Mete gidiyor).
3. İhaneti görmek için Mete'yi ihmal et, yağı kendine sakla, sofrada "Bir sofraya bizi satma" de. Muhtar'ı dövüşsüz çözmek için önce Batık Meydan'daki tahtayı oku.

### 6. Elle doğrulanmayanlar
- Hiçbir bölüm bir insan tarafından oynanmadı: zorluk hissi, tempo, ses ve müzik, bölüm süresi bilinmiyor.
- Gerçek tuş testinde can sabit tutuldu, boss'ların canı indirildi (tam dövüşler botla ölçüldü); odalar arası yol yürünerek değil erişim aramasıyla doğrulandı.
- İhanetli yolda Mete'nin kırılması testte elle 88'e çıkarıldı (önceki perdelerin seçimlerini temsil etsin diye). İhanet oranını ayrı simülasyon ölçer.
- Yan görevler ve Kayıkçı dışındaki seçimler tuşla değil, kod üzerinden denendi. Bağcık ödülünün hissi denenmedi.
- Makinede 01:06'da açılmış, önceki oturumdan kalma 10 süreçlik bir başsız Edge duruyor (`yildiz-tasi-edge-22832`); kare sürelerini kötüleştirmiş olabilir. Ben açmadığım için kapatmadım.

### 7. Senden beklenen kararlar
"DÖNÜNCE ONAYLANACAKLAR"ın başındaki Phase 5.3 listesi. Onaydan sonra sıradaki iş 5.4.

## SAĞLAMLAŞTIRMA + PHASE 5.3 ÇALIŞMA PLANI (otomatik çalışma, 2026-12-22, dördüncü ve beşinci tur)

Kullanıcı talimatı: "2. perdeyi sağlamlaştırma + Phase 5.3 (Fener Burnu)". Bölümler sırayla; her adım: plan → uygula → `node test/run.mjs` → commit → push.
Aynı talimat yeniden gelirse bu tablodan "bitti" olmayan ilk adımdan devam edilir. 5. bölüme yalnız 1-4 bitip ölçütleri tutunca geçilir; 6. bölüm bitince DUR.
Kullanıcının cevapları: D-13, D-28, D-40/D-42, D-43 önerildiği gibi kalır · D-37 (mağara karanlığı) kalmaz, 3. bölüme göre değişir · Phase 2-5.2 onay bekliyor.

| Adım | Plan | Durum |
|---|---|---|
| 1a | Kesik izi: vuruş anında en güçlü, sonra söner; dolgun, silaha özgü, silahın hareketini izler (2.1 de burada) | bitti (`IZ_YAY`, `IZ_STIL`; test `saglam`) |
| 1b | Seri sayacı: `Savas.sifirla` seri/seriT'yi sıfırlar; ara sahne, konuşma ve seçimde çizilmez | bitti |
| 1c | Harita ekranının alt açıklaması iki satıra ve ekrana sığar | bitti |
| 1d | index.html yeni ton (gece/kehribar), tanıtım metni, tuş satırında V; kayıt ekranında "(prototip)" yok | bitti |
| 1e | Kenan–Merve çelişkisi (çizimler kuyuya atılır); `docs/ZAMAN_CIZELGESI.md`; metin denetimi (yaş, yıl) ve test | bitti |
| 2a | Düşman sarsılması (ilk vuruştan geri esneme + itilme); vuruş parlaması birkaç kare ve figürün üstünde ince; uyarı kenar ışığı / silah ucu parıltısı (düz leke yok) | bitti (commit 2b ile) |
| 2b | Mini boss'lar (Sisli Ayı, Kenan, Kerim): ≥3 saldırı, can azalınca değişen davranış; denge kırılınca açık, Bitir/Bağışla/teslim yalnız can azalınca | bitti (Ayı 5, Kenan 6, Kerim 5 saldırı) |
| 2c | Çavuş Duman baştan: ≥5 saldırı, üç evrede üç ayrı dövüş, askerlerle birlikte, arena dövüşe katılır, karanlık evre ses/kıvılcım/parıltıyla okunur | bitti (9 saldırı; mahzenin görünüşü 3. bölümde) |
| 2d | Ninni Ana aynı ölçütle; beş ana silahın her birinin üstün/zayıf olduğu düşman | bitti (Ninni 3 evre, 5 saldırı; `SILAH_ETKI`) |
| 2e | Test botları "ezberci" ve "dikkatli"; süre ölçütleri; silah × düşman tablosu | bitti (`boss` takımı 20/20; `silah` bilgi takımı) |
| 3a | Fener aç/kapa (A'ya bir bas); dolu fener ≥2-3 dk; Bağışla buna göre | bitti (≈2,5 dk) |
| 3b | Işık: oda ışık kaynakları (kristal, kandil, mangal, kor, ay ışığı), fenersiz de seçilir; fener ışığında gerçek renk | bitti |
| 3c | Oda kimliği (arka plan, silüet, işaret); aydınlık, kalabalık Garnizon | bitti (`magara_kimlik.js`) |
| 3d | Odaları elden geçir: yükseklik, tehlike/bulmaca, amaç; vagon, sessiz göl, asansör, çöken zemin, kristal yansıtma, çan yolu, patlatılan duvar; Garnizon gizli/baskın + alarm; gereksiz oda birleşir | bitti: yükseklik/çukur/barikat (`tools/magara_oda.py`), `magara_mekanik.js` (çöken zemin %, vagon, ışık kristalleri, asansör, sessiz göl, garnizon alarmı); oda birleştirme gerekmedi (S-25) |
| 3e | Toplu mezar: fener ilerledikçe otuz kişinin eşyası ve adı; müzik susar | bitti (`MagaraMezar`, `MEZAR_OTUZ`) |
| 3f | Ölçüt testi ve ekran görüntüleri (fenerli/fenersiz seçilirlik, boş kutu oda yok) | bitti (`saglam` > `magara_secilirlik`, `magara_duz_oda_yok`; pafta `test/cikti/pafta_magara_isik.png`) |
| | *3. bölüm ayrıntı (oda planı; konum ve kapı hizaları korunur, içler yeniden):* Işık kaynakları dekorda (`kandil`, `kor`, `ay` yarık ışığı, `mesale`, `kristal`, `mangal`); oda kimliği `js/dunya/magara_kimlik.js` (arka plan türü, ton, işaret). **Kuyu Dibi**: kuyudan sızan ay ışığı, Merve'nin ıslak çizimleri (iz), ilk yağ sızıntısı · **Paslı Asansör**: takozu çek → çalışan asansör (kafes iner/çıkar; dönüş kestirmesi) · **Madenci Kampı**: aydınlık merkez (kandiller, ateş), Usta, Yankı, kayıt feneri · **Raylı Tünel**: sürülen vagon (vur → yuvarlanır, üstünde dikenli yarığı geç), kör madenciler · **Damla Mağarası**: çöken zemin (üstünde durursan çöker), dikey iniş, yağ sızıntısı · **Kristal Yarık**: ışık kristalleri (fener ışığı değince yanar; üçü yanınca kristal kapı açılır), Q duvar · **Kristal Galeri** (isteğe bağlı meydan okuma) · **Tosun'un Eşiği**: kor ışığı, Tosun (4b Mete bölümü burada) · **Toplu mezar** (3e) · **Sessiz Göl**: sesle düşen sarkıtlar (koşarsan düşer; ↓ ile sessiz geç), sandal · **Kör Ocak**: Kenan arenası (sütunlar, çıkıntılar, kor) · **Çan Odası**: çan, yükselen platformlar · **Sarkıt Bacası**: dikey tırmanış, sarkıt avcıları · **Sümüklü Dehliz**: Kerim, sümüklüler, ıslak parıltı · **Paslı Köprü**: çöken tahtalar, kristal dikenler · **Garnizon Kapısı**: nöbet yeri, alarm çanı (gizli geç ya da bas) · **Garnizon**: aydınlık, taş örme, sancaklar, kalabalık; alarm çalarsa takviye · **Barut Deposu**: patlatılan duvar (barut fıçısı) · **Duman'ın Avlusu**: yemin taşı · **Eski Fener Mahzeni**: mangallar, kırık fener (boss arenası) | |
| 4a | 2. perdede her arkadaşla ≥2 kamp konuşması + olaya bağlı telsiz | bitti (`perde2_arkadas.js`) |
| 4b | Mete'yle kısa bölüm: Tosun Dede'nin Eşiği | bitti (`mete_esik.js`) |
| 4c | İhanet sistemi gerçek oyuna bağlı (perde başı baskılar, gerçek sahnelerde pencereler) | bitti (2. perde başı `perdeBasla(2)`; Duman kararı Göko'nun penceresi; Mete'nin penceresi 5.3'te sahneyle) |
| 4d | Kırılma dengesi (gerçek seçim verisiyle simülasyon; ~1/3 rastgele oyuncuda Mete ihanet); kırılma işaretleri | bitti (rastgele %30, ihmal %100, emek %0; `kirsim` takımı) |
| 4e | Duman sonrası parça kararı (tut / Bekçiler / Meclis / Tarikat / Saray / yok et); grupların isteği, teklif, tehdit; taşımanın ağırlığı | bitti (`parca_karar.js`) |
| 4f | Orman parçasının sonuçları aynı ağırlıkta | bitti (elindeyse aynı karar ve aynı ağırlık) |
| 5 | Phase 5.3 Fener Burnu + Batık Köy (alt adımlar aşağıda) | bitti; kullanıcı onayı bekliyor |
| 0 | Beşinci tur başı: testler, boss'ların ağır silaha cevabı, Kerim döngüsü, Göko'nun karanlıktaki görünüşü | bitti (S-26…S-29) |
| 5a | Oda iskeleti (16 oda: Fener Burnu 12 + Batık Köy 4; üreteç `tools/fener_oda.py`), fırtına görünüşü (yağmur, şimşek, uzakta dönen huzmeli fener), gelgit (yollar açılır/kapanır), yüzme ve nefes, kamyonetle yolculuk, 3. perde başlangıcı | bitti (`fener*.js`; test `saglam`) |
| 5b | Düşmanlar (Boğulmuş, Fener Pervanesi, Leş Kargası, Tuzlu Kabuklu), 2 yeni ana silah + 1 kapma silahı; silah × düşman tablosu | bitti (S-32…S-34; `fsilah`, `fdusman`, `sdenge`, `boss`) |
| 5c | Kişiler ve hikâye: Gece, Kayıkçı (anı ücreti), Dalgıç Feneri, Eftu'nun kısa bölümü (Gece'nin Kulübesi, paketin yüzleşmesi), Mete'nin penceresi oynanan sahne, Göko'nun ayartılması, fenerin yağı kararı, ≥6 yan görev, önceki kararların izleri | bitti |
| | *5c ayrıntı (hikâye planı):* **1)** Gece'nin Kulübesi'ne ilk varışta Eftu telsizden ayrılır, oyuncu Eftu'yu oynar (`fener_eftu`): paketin üç izi (yıldız mühür, kendi düğümü, Gece'nin defteri: "sormadığı için seçtim"), seçim: Göko'ya söyle / sakla. Sonra kulübede dördünün yüzleşmesi; 1. ve 2. perde seçimlerine göre dört hâl. **2)** Fener Odası'nda Gece: gerçek tarih; Ömer Gece'nin kardeşi, o gece lambayı Gece tutacaktı. Sisi bilerek saldı. Ayartma: "Kör Fitil" (vuruş ×1,25; yağ tavanı 60). Parça onda değil: suya attı, Boğulmuş Muhtar buldu. **3)** Kayıkçı (iskele kapısı üç yol: işaret / anı / yüzerek); ücret bir arkadaşla yaşanmış gerçek bir anı; Defter'den silinir, arkadaş hatırlar. **4)** Yağ Deposu: köy / Bekçiler / fenerim / Saray'la pazarlık (Mete'nin penceresinden önce verilebilir ve onu değiştirir). **5)** Mete'nin penceresi: Fener Odası'ndan inerken kıyıda mum alayı; ihanet ederse kule dibinde yüz yüze oynanan sahne, etmezse mumu söndürdüğü sahne. **6)** Muhtar'dan sonra fener parçası kararı. **7)** Yan görevler: Harun'un Son Dalışı, Kayıkçı'nın Yükü, Üç Ekmek (Mete), Batık Şenlik Defteri / Ece'nin Kurdelesi (Eftu), Fuarın Ölçüsü (Eşref), Son Nöbet (Göko). | |
| 5d | Boss'lar: Gece kovalamacası (fırtınada huzmeden kaç), Boğulmuş Muhtar (gelgit yükselir, arena daralır; sahte ad / gerçek ad); botlar | bitti |
| 5e | Köye dönüş: köyde açlık (yağ kararına ve köyün durumuna göre), 3. perdenin sonu | bitti |
| 6 | Kontrol: 2. ve 3. perde gerçek tuşla, ihanetli/ihanetsiz; kare süresi; ekran görüntüleri ve diyaloglar; rapor | bitti |

## OTOMATİK KARARLAR (sağlamlaştırma + 5.3)

Her satır: karar · neden · geri alma yolu.
- **S-1** Kesik izi yeniden yazıldı: ilk etkin karede doğar ve en parlak o andadır; ön ucu silahın etkin kareleri boyunca yayı süpürür, kuyruğu arkadan kapanır, 9 karede söner; oyuncuyla yürür. Silaha özgü kalınlık/renk/uç parçacığı (`IZ_STIL`); mızrak düz şerit. · Neden: eski koşul izi vuruş anında gizliyordu (hata 1.1) ve ince noktalıydı (2.1). · Geri alma: `savas.js > yayCiz` ve `IZ_YAY/IZ_STIL`.
- **S-2** Seri sayacı ara sahne, konuşma, seçim, harita, menü ve Defter'de çizilmez (`Savas.sessizAn`); `Savas.sifirla` seriyi sıfırlar. · Geri alma: aynı yer.
- **S-3** index.html gece/kehribar tonunda (düz çerçeve, koyu dokunmatik düğmeler); yazı gölgesi de mordan geceye döndü (`game.js > text`, eski oyunu da etkiler). · Geri alma: dosyanın `<style>` bölümü.
- **S-4** Zaman çizelgesi (`docs/ZAMAN_CIZELGESI.md`): Kenan 9 yıl önce indirildi, Melisa o sırada hamileydi; Merve 8 yaşında, babasını hiç görmedi, her ay kuyuya çizim atar (Melisa'ya "kuyuya anlat" diyen Kenan'ın mektubu); Kenan çizimleri Kuyu Dibi'nde bulur. Melisa'nın mektubu dokuz yıl Saray'da tutulmuş ("Tutuldu"). Yankı'nın adı ninesi (baskında öldü) ile annesinin (sonradan öldü) arasına kazınmış. Yaşlar: Kova Nine altmışların sonu, Halil yirmilerin sonu, Madenci Usta ellilerin sonu. · Neden: Kenan on yıldır kayıpken cebinde Merve'nin çizimi olamazdı; Yankı (~10) için "annesinin yanına kazıdım" otuz yıllık mezarla çelişiyordu. · Geri alma: `magara_kisi.js`, `gorev_ek.js > MEKTUP.melisa`, `magara_son.js`.
- **S-5** Düşman çizimi (2a): vuruş parlaması 6 kare, figürün üstünde yarı saydam örtü (çizim görünür); ilk vuruştan itibaren 10 karelik geri esneme (1-3 px) ve irkilme pozu, en az 0,9 itilme (boss/mini boss 0,5); uyarıda düz kırmızı silüet yerine kenar ışığı (şiddeti vuruşa yaklaştıkça artar) ve silahın ucunda büyüyen yıldız parıltı (ucun yeri figürün iskeletinden). Muhafızın mızrağı artık elinde çizilir (eskiden görünmüyordu). · Geri alma: `Dunya.figurCiz` (`beyaz` parametresi), `Dusman.parlaK/parilti/kenarSiddet`, `Sanat.karis`.
- **S-6** Boss ve mini boss ortak kuralları (2b): **zırh** (`T.zirh`): açık değilken vuruş %15 işler (Ayı/Kenan/Kerim/Ninni/Duman), denge %20; 50 karede 3 vuruş yerse kısa uyarılı (14 kare) karşı saldırı. **Açık**: sendeler, toparlanır, karşılanmış, fark etmemiş. Hazırlıktayken ağır vuruşla bölünmezler. **Denge kırılınca** can yüksekse yalnız sendeler (40-50 kare açık; sendelerken açık uzamaz); **Bitir/Bağışla/teslim** ancak can eşiğin altındayken (`bitirEsik`: Ayı %25, Kenan %30, Kerim %30); eşik görmeden ölmezler (diken, duvar, boşluk dahil). Karşılamanın boss'taki açığı kısa ve çarpansız (`T.karsila`), kıl payı karşı vuruşu yarım güçte. *Neden:* "ilk denge kırılmasında Bitir" yüzünden mini boss'lar 2-6 sn'de ölüyordu; ezbere basan oyuncu boss'u eritmesin, uyarıyı okuyan açığı cezalandırsın. · Geri alma: `T.zirh`, `T.bitirEsik` alanlarını silmek eski davranışa döndürür.
- **S-7** Sisli Ayı (5 saldırı): pençe · hücum (duvara çarparsa 80 kare açık) · kükreme · yarı canda ikili pençe (ikinci vuruşun 20 karelik kendi uyarısı) ve sıçrayış (iniş yeri işaretli, şok) · saldırıdan sonra geri çekilip dolanır (açık değil). Özel saldırılar sırayla. · `dusman2.js > SisliAyi`, `DUSMAN.ayi`.
- **S-8** Kenan (6 saldırı): kazma savuruşu (her ikincisi ikili) · yer vuruşu (zıpla) · sese dalış (duvara saplanırsa 60 kare açık; 4 sn'de bir) · taş atma (uzaktaki sese) · toparlanırken dibindeki vuruş sesine döner (gürültülü silahla açık kısalır) · %45'te tavan çöküşü (işaretli). · `dusman3.js > Kenan`.
- **S-9** Kerim (5 saldırı): dürtüş · üçlü dürtüş (her dürtüşte adım) · kalkan hamlesi (2 hasar; boşa duvara çarparsa sendeler) · %40'ta kalkanını atar: hızlanır, çizme tekmesi ve uzun hamle; kalkanla tutulan üç vuruştan sonra iter; saldırıdan sonra kalkanın ardına çekilir (40 kare). · `dusman3.js > Kerim`.
- **S-10** Ninni Ana (3 evre, 5 saldırı): kol · sis dalgası · ninni halkası (değen oyuncu ağdaki gibi yavaşlar, zıplayamaz; ardından kol) · %66'da düşen beşikler · %33'te ağlayış (üç dalga). Evre geçişinde odanın ortasına süzülür ve söylenir (vurulmaz). · `dilim.js > NinniBoss`.
- **S-11** **Çavuş Duman baştan (9 saldırı, üç ayrı dövüş).** 1) Sıra: askerleriyle (askerler sırayla saldırır; "Sıra!" emrinde birlikte), ikili kesik, mangal tekmesi (yuvarlanan korlar), askerler düşerse borazanla en çok iki takviye. 2) Duman (%70): mangalı devirir, askerler dağılır; görünmez ama çizme sesi halkaları, kılıcın parıltısı ve kıvılcımlarla okunur: dumandan atılım, sahte yankılar (yalnız gerçeğinin kılıcı parlar), kıvılcım izi. 3) Hatırlama (%35): duman kalkar, son emir (iki kesik + ağır tepeden vuruş: 2 hasar, şok) ve yemin taşı (tavandan taş, yerler işaretli). %15'te yıkılır (yargı oyuncunun; erken çözümler aynı). · Geri alma: `magara_son.js > DumanBoss` (eski sınıf git geçmişinde, `ad251ba`).
- **S-12** Silah × yüzey tablosu (`SILAH_ETKI`, his_ayar.js): pala ahşap ×1,3 / zırh ×0,75 · mızrak beden ×1,2 / kristal ×0,6 · balta ahşap ×1,5 / zırh ×1,1 / kristal ×0,75 · kazma kristal ×2 / zırh ×1,5 / sis ×0,75 · çifte beden ×1,25 / sis ×0,45 / zırh ×0,45. Ölçülen en iyi/en kötü düşmanlar raporda. · Geri alma: tabloyu boşaltmak.
- **S-13** Test botları (`test/bossbot.js`): *ezberci* (kaçmaz, yürür, X) ve *dikkatli* (uyarının son karelerinde kaçar ya da karşılar, kaçışı hazır değilse çekilir, dalgaları zıplar, işaretli yerlerden çekilir, açığı 12 kare insan tepkisiyle cezalandırır, her uyarıda -4..+4 kare zamanlama sapması, güvenli anda merhem). Ölçüt default takımda (`boss`), pala ile. Silah tablosu bilgi takımı (`node test/run.mjs silah`, ~2 dk).
- **S-14** Fener aç/kapa (3a): araç tuşuna bir bas yanar, bir daha bas söner (`Savas.araclar > D.fenerAcik`); yağ bitince söner. Dolu fener ≈2,5 dk (`YAG_HIZ` 0,16 → 0,0111). Orman dengesini de etkiler (yağ artık uzun yeter). · Geri alma: `YAG_HIZ`, `araclar`'daki fener satırı.
- **S-15** Mağara ışığı (3b): karanlık 0,12 + oda × 0,5 (eski 0,22 + × 0,68); oyuncunun kendi ışığı 58 px; fener ışığı karanlığın %97'sini kaldırır ve neredeyse renk katmaz (Göko'nun renkleri gerçek); kayanın yüzeye yakın kısmı bir ton açık; düşmanlar karanlıkta soluk kopya ve gözleriyle seçilir; oyuncu silüeti yalnız karanlık odalarda. · `MAGARA_AYAR`, `Sanat.isikCiz` (`acik`).
- **S-16** Oda kimlikleri (3c, `magara_kimlik.js`): 11 arka plan türü (kuyu, maden, kristal, göl, baca, ocak, dehliz, garnizon, mezar, mahzen, eşik) ve ışık dekorları (kandil, kor, ay yarığı, meşale). Garnizon odaları aydınlık (karanlık ≈0,3), taş örme, sancaklı. · Geri alma: dosyayı index.html'den çıkar.
- **S-17** Oda içleri (3d, `tools/magara_oda.py`, yedek `yedek/2026-12-22_magara_oda/`): konum ve kapılar aynı; içlere yükseklik, dikenli yarık, çöken zemin (%), barikat (C) eklendi; düşman ve dekor yükseklikleri oyunda yeni zemine hizalanır. Mekanikler (`magara_mekanik.js`): çöken zemin, sürülen vagon (barikatı kırar; üstten zor yol da var), ışık kristalleri (Q duvarın üçüncü yolu), asansör (takoz + kafes), Sessiz Göl'ün sese düşen sarkıtları, garnizonda borazan çalınca iki takviye. Kenan'ın arenası: iki yanda alçak sütun. Oda birleştirme yapılmadı (20 oda kaldı). · Geri alma: yedekteki magara_veri.js + iki dosyayı index'ten çıkar.
- **S-18** Toplu mezar (3e): otuz kişinin her biri bir eşya ve bir ad (`MEZAR_OTUZ`); fener ışığı yaklaştıkça tek tek belirir (acele edilmez: en az 16 karede bir), adı ekranda kısa süre görünür, sayaç "n / 30 ad"; odada müzik ve ortam susar; kemik dekoru kaldırıldı (vahşet yok, yalnız eşya). Otuzu görülünce kanıt (toplu_mezar) ve dört satırlık sahne; Rasim, Nazlı, Ömer Defter'e geçer (Duman'ın erken çözümü). Yankı'nın ninesi Nermin. · `magara_mekanik.js > MagaraMezar`.
- **S-19** Seçilirlik ölçütü (3f): her mağara odası fenersiz çizilir; oyuncu ve her düşman çizilince bulunduğu bölge en az 8 parlaklık birimi değişmeli (görünür), zeminin üst kenarı üstündeki boşluktan en az 3 birim ayrışmalı. Karanlık odalarda kenar çizgisi daha belirgin, zemin kenarı iki piksel; Gölge Sümüklü'ye ıslak parıltı. · `test/saglam.js`.
- **S-20** 2. perdenin arkadaş konuşmaları (4a, `perde2_arkadas.js`): Eftu (Ece; Kontes'in peçe mühürlü mektubu: yak / sakla / al — ilk ayartma), Mete (aç köy ve Tarikat'ın ekmeği; otuz ad: yaz / sakla / Tarikat), Eşref (sisin makineden geldiği; fuar gecesi itirafı güvene bağlı; "Saray Mucidi" ilanı; Duman'a kâğıt mı kılıç mı). 1. perdenin cevapları sürümü seçer (sandık itirafı, fısıltılara cevap). 15 olay telsizi (Kenan'ın çizimi, otuz ad, Tosun, alarm, vagon, kristaller, Sabri, Kerim'in üç akıbeti) ve düşük güvende susan/yalan söyleyen telsiz. Her seçim güveni ve kırılmayı oynatır. · Geri alma: dosyayı index'ten çıkar.
- **S-21** Mete'nin kısa bölümü "Ölülerin Eşiği" (4b, `mete_esik.js`): Tosun anlattıktan sonra Tosun'un Eşiği'ne girince Mete telsizle ayrılır; oyuncu Mete'yi oynar (balyoz). Gizli oda, sesler yürüdükçe konuşur (Nazlı), sonunda Tarikat mumcusu: dinle (kırılma −12, Tarikat −6) / sustur (mumu alır; kırılma +15, Tarikat +10) / Göko'ya sor (güvene göre). Göko bilmez; avluda kamp konuşmasıyla sezer (mum kokusu, "biri teklif etti"). · Sayılar `HIKAYE_AYAR.meteEsik`.
- **S-22** İhanet gerçek oyunda (4c): 2. perde ilk girişte `Ihanet.perdeBasla(2)` (perde başı baskıları); Duman kararı Göko'nun (liderin) penceresi: öldürmek ayartmayı kabul (`ayartma_goko_duman`), Meclis'e götürmek Göko'nun derdini çözer (`goko_adalet`, kırılma −45). Mete'nin penceresi 3. perdede gerçek sahneyle (5.3). · `magara.js`, `magara_son.js > sonuc`.
- **S-23** Kırılma dengesi (4d): simülasyon (`test/kirilma_sim.js`, 20 000 oyun × 3 tip) gerçek seçim tablolarını okur. Önce: rastgele oyuncunun %0,5'inde Mete ihanet ediyordu. Değişiklik: Mete'nin başlangıç kırılması 30 (yeni oyunda; eski kayıtlarda değer korunur, bozuksa 30'a onarılır) ve 3. perdenin kendi baskıları (Tarikat sofrası +14, Gece'nin sisi köyü yutmuş +12; açlık +18 zaten vardı) 5.3'te sahneye bağlanacak. Sonuç: rastgele %30, ihmal eden %100, emek veren %0. Kırılma işaretleri: yalan konum (Mete, Eftu), ilahi sesi ve mum ucu, eksik yollanan ölçümler. · `HIKAYE_AYAR.kirilma.baslangic`, `HIKAYE_AYAR.kirilmaSim`.
- **S-24** Parçanın kimde kalacağı (4e-4f, `parca_karar.js`): Duman parçayı verir; köye dönüşte Melisa (Meclis), Mum Bacı (Tarikat), çizmeli kâtip (Saray: teklif ve tehdit; Duman yargılanıyorsa "yargıyı biz yaparız") ve G.'nin notu (Bekçiler: "kırın") ister; Eftu Saray'ı (Ece), Mete köyün doymasını, Eşref "sende kalsın"ı söyler. Altı yol: tut (bir can fazla, göğüste atan yıldız, kut fısıltısı, üç arkadaşa güven −6 ve kırılma +4, telsizde kuşku) · Meclis (Meclis +20, Saray −10, Mete −8) · Tarikat (Tarikat +20, Bekçiler −15, Mete −6) · Saray (Saray +25, Bekçiler −20, Meclis −10, Eftu −8, Mete +6) · Bekçiler (Bekçiler +20, Saray −15; 3. perdede gizli iskele bayrağı) · yok et (Bekçiler +12, Saray −12, Tarikat −8). Orman parçası elindeyse aynı karar ve ağırlık onun için de. · Sayılar `HIKAYE_AYAR.parca`.
- **S-25** Mağarada oda birleştirme yapılmadı: 3d'den sonra 20 odanın her birinin ayrı bir işi var (plan satırı 3. bölüm ayrıntı: asansör, vagon, çöken zemin, kristal kapı, sessiz göl, Kenan arenası, çan, dikey baca, Kerim, çöken köprü, alarm kapısı, kalabalık garnizon, patlatılan duvar, yemin taşı, boss). Birleştirmek eski kayıtlardaki oda konumlarını, harita çizimini ve kapı hizalarını bozardı; kazancı düşük. Geri alma: gerekirse 2 oda tek odaya `tools/magara_oda.py` ile birleştirilir ve kayıt göçü eklenir.
- **S-26** Boss'ların ağır silaha cevabı. *Neden:* ezberci bot baltayla Ayı'yı 5,6, Duman'ı 20 saniyede yeniyordu: zırh hasarı kesiyordu ama ağır silah dengeyi zırhın üstünden kırıyor, sonra tek açıkta canın yarısını alıyordu. *Ne:* (1) kapalı zırha gelen vuruş dengeyi bitiremez, yalnız şarjlı vuruş ve barut bitirir; (2) ağır vuruş zırhta iki kat öfkelendirir (iki vuruşta karşı saldırı); (3) tek açıkta alınabilecek can sınırlı (`zirh.acikSinir`, canın %10-12'si), sınıra gelen boss silkinip karşı saldırır; (4) tepesinde seken oyuncuyu ikinci sekişte yana atar; (5) menzil dışından dürtene Ayı hücumla, Ninni dalgayla cevap verir. Balta hâlâ açıkları en çabuk değerlendiren silah. Kerim: aradaki tek karoluk basamağı çıkamadığı için kilitleniyordu; artık atlar, hafif vuruş kalkanını açmaz, uzun saldırıları uzun toparlanır, can 14 → 18. Kazmanın zayıf yüzeyi sis yerine ahşap. *Ölçüt:* 5 boss × 5 silah × 6 değişik dövüş (eski test tek ve hep aynı dövüşü ölçüyordu): ezberci 0/6, dikkatli en az 4/6. · Geri alma: `T.zirh` içindeki `acikSinir`, `enCok`; `Dusman.silkin`, `tepedenAt`.
- **S-27** Ara sahnedeki telsiz tuşla ilerler. *Neden:* Sisli Geçit'teki tartışma oyuncuyu 35 saniye hiçbir tuşa cevap vermeden bekletiyordu. · Geri alma: `Telsiz.gec` çağrısı (`dunya.js`).
- **S-28** Test koşucusu takımları ayrı tarayıcılarda aynı anda koşar (5,5 dk → ~1 dk); 1. perde oynanış testi üç parçaya bölündü, parçalar ara kayıttan başlar ve ara kaydın güncelliği denetlenir. `node test/run.mjs sirali` eski düzende koşar.
- **S-29** Göko karanlıkta kendi çizimi ve renkleriyle görünür (düz mavi silüet kalktı): karanlığın üstüne kendi karesi bir kez daha, oda karanlığına göre %35-85 saydamlıkla; su altında %75. *Ölçüt:* her karanlık odada bölgesinde en az 8 ayrı renk ve sıcak (ten, kehribar) piksel. · Geri alma: `magara.js > secilirlik` içindeki oyuncu bölümü, `MAGARA_AYAR.oyuncuAlfa`.
- **S-30** Fener Burnu'nun görünüşü (`fener_kimlik.js`): açık hava arduvaz mavisi ve tuz beyazı (gök, iki bulut katı, köpüklü deniz, oda başına ufuk silüeti, oda yaklaştıkça büyüyen kırmızı-beyaz kule ve dönen huzme); şimşek yalnız göğü aydınlatır, yağmurun çoğu karakterlerin arkasındadır. Dokuz iç mekânın dokuz ayrı arka planı ve ışığı var; su altı karartması 0,35 → 0,1. *Ölçüt:* S-19 seçilirliği bütün 5.3 odalarında iki gelgitle ve su altında; açık hava ortalama parlaklığı ≥ 42 ve mavi; her oda çifti görüntüde ayrılıyor. · Geri alma: dosyayı index'ten çıkarmak yetmez, `fener.js > arkaCiz` onu çağırıyor (git: `d4f4b25`).
- **S-31** Gelgit: bekleme 40 → 18 saniye (en uzun bekleme, dönüş dahil, 22 sn). Sağ üstte herkese açık su göstergesi (yükseklik, yön, kalan süre; tablo saniyeyi ekler), duvarda yüksek su izi, dönüşten 5 sn önce yanıp söner. Gelgit Kulesi'nin çarkı suyu hemen çevirir ve 90 saniye tutar. · `FENER_AYAR.gelgit`, `carkSure`, `Fener.carkCevir`.
- **S-32** Yeni silahlar (`fener_silah.js`; sayılar `his_ayar.js`): **Bekçi Zıpkını** (çeker: şarjlı atış hafif düşmanı ayağına getirir, ağır düşmana seni götürür, kalkanı söker, kancaya takılır; çatal Makara / Çapa), **Nöbet Zinciri** (iki yanı birden vurur, dengeyi çabuk kırar; uçanlara, zırha ve kabuğa zayıf; çatal Kor / Dolama), kapma **Kürek** (az hasar, çok itme). *Ölçüt:* `sdenge` takımı 7 silah × 19 durum: hiçbiri durumların %40'ından fazlasında birinci değil, her silah en az iki yerde öne çıkıyor ve en az iki yerde geride. Bunun için baltanın sis çarpanı 0,8, beden çarpanı 0,85, ahşap çarpanı 1,2 oldu (balta 19 durumun 8'inde birinciydi). · Geri alma: `SILAH_ETKI`.
- **S-33** Fener Burnu düşmanları (`fener_dusman.js`): Boğulmuş (suya çeker; su çekilince kurur ve zayıflar), Fener Pervanesi (yanan feneri söndürür, sönükken umursamaz), Leş Kargası (işaretli pike, ıskalarsa saplanır; leşe ve pervaneye gider, patlamadan kaçar), Tuzlu Kabuklu (önden geçilmez; ters çevrilir), mini boss Gelgit Yengeci (Deniz Mağarası; Dalgıç Feneri'nin yolunda; yaşadıkça mağarayı tıkar, su bilekte kalır). Yengeç, Ayı'nın dövüş iskeletini kullanır, saldırıları ve çizimi kendinin. · Geri alma: `tools/fener_oda.py > DUSMAN` tablosu.
- **S-34** Son Nöbet (Burun Ucu, isteğe bağlı, dört dalga): ödülü Nöbet Zinciri. Oyuncu mezarların başındaki feneri yakınca başlar, girince değil. · `arena.js > ARENA.fener_burun`.
- **S-35** Paketin yüzleşmesi (5c-1, `eftu_kulube.js`): Eftu'nun bölümü kulübeye ilk varışta kendiliğinden başlar; dört cevap + susmak (süreli). Göko sandık konuşmasında paketi öğrenip söylemediyse Mete ve Eşref bunu yüzüne vurur; Ece'nin senedini sakladıysa bunu söyleme seçeneği açılır ve en ağır güven kaybı odur. · Sayılar `HIKAYE_AYAR.eftuPaket`.
- **S-36** Gece'nin geçmişi: asıl adı Yusuf, Ömer kardeşi; baskın gecesi nöbeti ona bırakıp balığa çıkmış. *Neden:* zaman çizelgesi bağı 5.3'e bırakmıştı; "sormadığı için seçtim" ile "sormadan taşıdım" (Kayıkçı) ve "sormadım" (Eftu) aynı temayı üç kişide kurar. Dalgıcın adı Selim yerine Harun oldu (Öncü Selim ile karışıyordu); Harun, Kayıkçı'nın oğlu. · Geri alma: `fener_hikaye.js`, `fener_gorev.js`.
- **S-37** Kör Fitil (Göko'nun 3. perde ayartması): her vuruş ×1,25 kalıcı, fener yağı tavanı 100 → 60 kalıcı, üç arkadaşın güveni −8. · `HIKAYE_AYAR.fener.korFitil`.
- **S-38** Kayıkçı'nın ücreti: seçenekler yalnız yaşanmış anılar (arkadaş başına en özel olanı). Verilen anı Defter'den silinir, yerine boş satır kalır; olay bayrakları durur (hikâye bozulmaz), yalnız Göko'nun bilgisi gider. Aynı arkadaş sonraki kampta o günü sorar. Anı vermek istemeyen için: işaret, anahtar, yüzerek ya da zorla; zıpkın için de Kayıkçı'nın görevi. · `ANILAR`, `Ani`.
- **S-39** Yağ kararı Mete'nin penceresinden **önce** verilebilir ve onu değiştirir: köye vermek Mete'nin derdini çözer (−45) ve ihaneti neredeyse kapatır. "Yarısı köye, yarısı fenere" dört kanıt ister. · `HIKAYE_AYAR.fener.depo`.
- **S-40** Mete'nin ihaneti oynanır (`mete_ihanet.js`): ihanet edip etmeyeceğini geçmiş seçimler belirler; oyuncu Mete'yi yürütür ve şartını seçer (Gece yaşasın / önce ekmek). Sonra kule dibinde yüzleşme. Fener ve bulut parçaları henüz ortada olmadığı için verilemez (`Ihanet.ihanetEt`). Verilen parça Göko'daysa can kabı da gider; Meclis, Bekçiler ya da Saray'daysa bedel itibardan; hiç parça yoksa yalnız Gece. Motor ekipten ayrılanı sahnede konuşturmuyordu; `Sahne.baslat`'a `gelen` listesi eklendi.
- **S-41** Yan görevler ve ödülleri (`fener_gorev.js`), 12+ karar izi (`FENER_KANCA`), 3. perde kampı ve telsizi (`perde3_arkadas.js`). Ödüllerden ikisi kovalamacada işler (Eftu yolu açar, Eşref huzmeyi keser).
- **S-42** Boğulmuş Muhtar (`muhtar.js`): su yükselir, döşeme iki yandan çöker (arena 43 → 28 → 18 karo); suda ya da kenarda asılı kalanı boğulmuşların elleri tutar. Adını sorar: gerçek ad (can tavanı harf harf düşer, ama Muhtar %15 zayıf başlar) · susmak · sahte ad olarak onun kendi adı "İlyas" (Batık Meydan'daki tahtada; dövüşsüz çözer). *Neden:* "sahte ad" herhangi bir yalan olsaydı bedava çıkış olurdu; adı bulmak keşif istiyor. · Sayılar `DUSMAN.muhtar`.
- **S-43** Gece kovalamacası (`kovalama.js`, oda `fener_kovala`): karanlık → işaret → tarama döngüsü, dokuz siper. Yakalanan sırayla merhem, yağ şişesi, akçe ya da (son canı değilse) bir can kaybeder, kaldığı yerden sürer. Mete ihanet ettiyse feneri Tarikat döndürür, etmediyse Gece. İki hâlde de Gece'nin defteri kanıt olarak kalır. · `FENER_AYAR.huzme`.
- **S-44** Köye dönüş (`aclik.js`): ekmek ve yağ bütün perdelerden toplanır (depo, Kova Nine'ye verilen şişeler, köy ambarı, batık küpler, Tarikat'a verilen parça). Ekmek azsa Sakine Teyze, çok azsa Mete'nin anneannesi ölür; yağ azsa Ebe Hatice'yi sis alır; ikisi de yoksa Kova Nine ölür. Fener parçasını o gece ekmek karşılığı Tarikat'a ya da Saray'a veren Kova Nine'yi kurtarır. Mete ihanet ettiyse köy toktur ama ölenleri ve Mete'yi unutmuştur. *Neden:* 3. perdenin parça kararı böylece bir kişinin canıyla tartılır. Kova Nine "silinmeyecek karakterler" listesinde değil; yine de onayına sunulur. · Sayılar `HIKAYE_AYAR.aclik`; ölümü kapatmak için `belirle`/`sabah` içindeki `kova_oldu`.
- **S-45** Gerçek tuş testleri 2. ve 3. perdeyi de kapsar (`oynanis4`..`oynanis6h`; ihanetli ve ihanetsiz iki yol, ara kayıtlarla). Bulunan ve düzeltilen tıkanmalar: Mete'nin Ölülerin Eşiği bölümündeki dikenli çukur 6 karoydu, Mete en çok ~4 karo zıplar (bölüm bitirilemiyordu; 3 karoya indi); Garnizon Kapısı'nın verisi yoktu, kapı hiç açılmıyordu (dört yol eklendi). Koşucu aynı anda en çok 9 tarayıcı açar.

## OTOMATİK ÇALIŞMA RAPORU (Derinlik turu + Phase 5.2; 2026-12-22, üçüncü tur)

**Durum:** Talimatın 1-8. bölümleri bitti, her adım test edilip `yeniden-tasarim`'a commit ve push edildi. 8. bölümden sonra durdum; **5.3'e geçilmedi.** `main`'e dokunulmadı; pixellab/elevenlabs kullanılmadı; dosya silinmedi.

### 1. Yapılanlar (bölüm bölüm)
| Bölüm | Özet | Commit |
|---|---|---|
| 1 Düzeltmeler | Meydan evleri zemine oturdu, arka çit; Pıtırcık'ın ölüm sahnesi (oturma pozu, Göko ona döner, kuzenler); perde kapanışı 4 satır; 12 orman odasına kendi kimliği (gök, silüet, ışık, işaret) | f4089bd |
| 2 Aksiyon | Karşılama (V/H), kıl payı kaçış + ağır çekim, ağırlığa göre tepkiler (kaldırma, savrulma, duvara çarpma, boşluğa itme), havada kombo, katmanlı vuruş sesi, silah başına Bitir, çevreyle savaş (barut fıçısı, asılı kütük, halat), kalabalıkta roller, erişilebilirlik ayarları | 600b10e, 75f728d |
| 3 Silahlar | Göko'nun ana silahı değişir (fenerde X); 5 ana silah, her birinde çatallı yükseltme; 4 kapma silahı; kayıt göçü (ver 3) | 74566fd, a505202 |
| 4 Düşmanlar | Aç Tilki, Ağ Örümceği, Mantar Ana, mini boss Sisli Ayı; isteğe bağlı dövüş odası Ayı İni | 83dbaab |
| 5 Görevler | Ödül alanı + ödül afişi + Defter; 9 sandık; Tolga'nın birer kez alınan eşyaları; Posta Düdüğü; 5 yeni yan görev + 4 eski görev derinleşti | 15f6107, 809675e |
| 6 Kararlar | Üç aşamalı sonuç (sahne / bölge / sonraki perde, 20+ karar), süreli kararlar, sözler, Pıtırcık kararının ağırlaşması (Sabri, Kerim), T-5 güvene bağlı | 39b1c4e |
| 7 İlişkiler | Kamp konuşmaları cevaba göre, güvenin somut etkileri, taraf tutma, köylüler değişir, Rıfat | e41d0d0 |
| 8a Mağara iskeleti | 20 oda, gerçek karanlık, seçilirlik, ses mekaniği, yağ sızıntısı, Yankı Çanı, kristal duvar | 610877d |
| 8b Mağara içeriği | 5 düşman türü, mini boss Kenan, adlı düşman Kerim, 6 kişi, 7 görev, 1. perde kancaları | 4d057ab |
| 8c Perde sonu | Boss Çavuş Duman (3 evre), Göko'nun büyük seçimi, 3 arkadaşın tepkisi, köye dönüş ve değişen köy | 242949e + bu commit |

### 2. Silahlar
| Silah | Tür | Nerede / nasıl | Çatallı yükseltme (hak nereden) |
|---|---|---|---|
| Pervane Palası | orta | başlangıç | Kartal / Girdap (Doğan'ın Son Konağı görevi) |
| Muhafız Mızrağı | uzun, dürtüş | Koru Derinliği: teslim olan muhafızı **bırakırsan** bırakır | Saplama / Siper (Koru Derinliği sandığı) |
| Ustanın Baltası | ağır | Kütük Deposu'nun dibindeki sandık | Fırlat / Kök Sökücü (Ayı İni sandığı) |
| Madenci Kazması | hızlı, 4'lü dizi, kristal kırar | Kör Ocak: Kenan'ı bağışla ya da öldür (Kardeşim Kenan) | Kıvılcım / Tırmanış (Kristal Galeri sandığı) |
| Kırma Çifte | barut, 2 fişek | Barut Deposu'ndaki Saray sandığı | Saçma / Tek Kurşun (Sabri'yi Kurtar) |
Kapma (geçici): balta (oduncu), mızrak (teslim olan muhafız), meşale (Kayın Dibi, oduncu sandığı), kazma (Kör Madenci). Araçlar: Posta Düdüğü (mektuplar), Yankı Çanı (Çan Odası).

### 3. Görevler
| Görev | Kimin derdi | Yer | Ödül |
|---|---|---|---|
| Doğan'ın Son Konağı | Göko | Koru Derinliği'nin doğusu (yeni oda) | pala çatal hakkı; günlük (kanıt) / arkadaşlar gerçeği bilir / kül |
| Teslim Edilmemiş Mektuplar | Pıtırcık | köy ve orman | düdük yükseltmesi / mektup sırları (kanıt) / akçe |
| Ece'nin Senedi | Eftu | Koru Derinliği | Eftu'nun 2. perde yardımı / senet (kanıt) |
| Boş Ambar | Mete | Kütük Deposu | köy fırını (satıcı) / un mührü (kanıt) / akçe |
| Üç Ölçüm | Eşref | Kayın Dibi, Sisli Geçit, Sisli Koru | Eşref'in fişeği (Duman'da) / ölçümler (kanıt) / akçe |
| Kova, Saadet, Ninni, Kuzenler (eski, derinleşti) | Kova Nine, Saadet, Gülsüm, Pıtırcık | köy / orman | merhem kabı, kanıt, ninni yardımı, kuzen köprüsü |
| Kardeşim Kenan | Madenci Usta | Kör Ocak | **Madenci Kazması**; bağışla → Usta yarı fiyat, öldür → tezgâh kapanır |
| Yankı'nın Adı | Yankı (Elif) | Kamp + Toplu Mezar | söyle → çan yükseltmesi / sakla → Kör Ocak kestirmesi |
| Unutulan Otuz | Tosun Dede | Toplu Mezar (kristal duvarın ardı) | kanıt + Tosun'un çentikleri (Duman'da okunur) + akçe |
| Kova'nın Oğlu | Kova Nine / Halil | Garnizon | Halil kaçar (Duman'da bir asker eksik) / nöbet çizelgesi (kanıt) |
| Sabri'yi Kurtar | Demirci Sabri | Garnizon hücresi (intikam yolunda) | çifte çatal hakkı; köyde demirhane yeniden tüter |
| Yalnız İnen | Rıfat ya da Kâmil | Sümüklü Dehliz (sessiz yolunda) | Kerim'in elinden kurtulur |
| Mektubun Öbür Yarısı | Pıtırcık'a söz | Kerim'de | G.'nin tam mektubu (kanıt; Duman'da erken çözüm) |
| Çavuş Duman | Göko | Eski Fener Mahzeni | öldür / bağışla (tanık) / Meclis'e götür (iki kanıt ister) |

### 4. Testler
- `node test/run.mjs`: **GEÇTİ**, 20 takım, konsol hatası 0. `derin` 195/195 (karşılama, kıl payı, silahlar, düşmanlar, sandıklar, ödüller, üç aşamalı sonuçlar, kişisel görevler, mağara, boss, iki perdelik akış), `ihsim` geçti, `oynanis` (gerçek tuşla 1. perde) geçti.
- Kare süresi: en kötü p95 **4,7 ms** (Kuyu Dibi; sınır 16,7).
- Görsel denetim: `test/cikti/pafta_*.png` (orman kimliği, Pıtırcık sahnesi, silahlar, düşmanlar, mağara karanlığı, Duman, değişen köy).
- Diyaloglar okundu; tona uymayan iki satır değişti.
- **Doğrulanmayan:** mağara elle oynanmadı (iki perdelik akış testi kapıdan gerçek fizikle iniyor, gerisini kodla ilerletiyor); dövüş dengesi sayıları tahmin; süreler ölçülmedi.

### 5. Nasıl denenir
- `index.html#orman` (ya da ana menü > Yolculuk, **boş bir yuva**). Yeni tuşlar: **V** (ya da H) karşıla; kaçışla saldırının içinden geç = kıl payı; kayıt fenerinde **X** silah değiştir, **V** çatal seç.
- Mağara 1. perde bitince açılır (Kök Yolu'nun tabanı). Doğrudan denemek için tarayıcı konsolunda (etkin yuvayı sıfırlar; boş yuvada yap):
  `Dunya.testBaslat('magara_kuyu', { sifirla: true, dusman: true }); Anlati.olay('dilim_bitti'); Dunya.d.esya.fener = true; Dunya.d.yag = 100;`
- Boss'a: aynı komutta `'magara_duman'`.

### 6. Senden beklenen kararlar
1. **D-13** Göko'nun değiştirilebilir ana silahı (GDD 5.2'deki "imza silahı sabit" kuralını Göko için kırdı). Seçenekler: a) kalsın (öneri), b) Göko'da da tek silah, diğerleri araç olsun.
2. **D-28** Pıtırcık kararının sonuçları (Sabri'nin götürülmesi, Kerim). a) kalsın (öneri), b) daha hafif.
3. **D-40/D-42** Kenan'ın Merve'nin babası olması ve Tosun Dede'nin her zaman ölmesi. a) kalsın (öneri), b) Tosun Dede yalnız mezarı görmeden dönersen yaşasın.
4. **D-43** Duman'ın üç sonu ve sonraki perde bayrakları. a) kalsın (öneri), b) "Meclis" seçeneği kanıtsız da açık olsun.
5. **D-37** Mağaranın karanlık düzeyi (elle oynayınca çok karanlık gelirse `MAGARA_AYAR.karanlikKat` düşer).
6. Phase 2, 3, 4, 5.1 ve bu tur (5.2): onay ya da düzeltme. Sonra 5.3.


## DERİNLİK TURU + PHASE 5.2 ÇALIŞMA PLANI (otomatik çalışma, 2026-12-22, üçüncü tur)

Kullanıcı talimatı: "Aksiyon, silah, görev ve karar derinliği + Phase 5.2". Bölümler sırayla; her adım: plan → uygula → `node test/run.mjs` → commit → push.
Aynı talimat yeniden gelirse bu tablodan "bitti" olmayan ilk adımdan devam edilir. 8. bölüm bitince DUR (5.3'e geçilmez).
Kullanıcının cevapları: T-1 G. kalır · T-4 etkiler 6. bölüme göre ağırlaşır · T-5 "Aynı gece." güvene bağlanır · Sisli Koru'nun 3. odası = Doğan'ın son konakladığı yer.

| Adım | Plan | Durum |
|---|---|---|
| 1a | Düzeltmeler: meydanın arka evleri zemine oturur (temel + arka çit); Pıtırcık yaralı oturma pozu ve çit, Göko ona döner, sahne sırasında oda başlığı çıkmaz; köy odalarının başlığı "Pırıltı Köyü"; perde kapanışı hikâye diliyle | bitti |
| 1b | Orman odalarının kimliği: her odaya kendi silüeti (uzak katman biçimi), ışık rengi/ay hâli ve bir işaret nesnesi (veride `kimlik`) | bitti (pafta: `test/cikti/pafta_orman.png`, araç `node test/pafta.mjs`) |
| 2a | Karşılama (parry), kıl payı kaçış (kısa ağır çekim + güçlü karşı vuruş), Ayarlar: sarsıntı / parlama / ağır çekim azaltma | bitti |
| 2b | Ağırlığa göre düşman tepkileri (irkilme, savrulma, havaya kalkma, duvara çarpıp sersemleme, dikene/boşluğa itilme), havada süren kombo | bitti |
| 2c | Katmanlı vuruş sesi (silah × yüzey: zırh, ahşap, beden, sis); silah başına kısa Bitir animasyonu (vahşetsiz) | bitti |
| 2d | Çevreyle savaş: barut fıçısı, düşen kütük, kopan halat (en az üç); kalabalıkta sıra ve roller (saldıran, kuşatan, bekleyen) | bitti |
| 3a | Ana silah altyapısı: Göko'nun silah yuvası, kayıt feneri menüsünde değiştirme, kayıt göçü; her silahın dizisi/şarjı/hava vuruşu/sesi/izi | bitti (beş silah, çatal hamleleri ve kapma tablosu dahil; yerleştirme 3b) |
| 3b | Dört yeni kalıcı ana silah (Orman 2, Mağara 2 — mağaradakiler 8. bölümde yerleşir), çatallı yükseltme (her silahta iki yön), geçici silahların çoğalması | bitti (Orman: balta sandıkta, mızrak merhamette; Mağara silahları 8b'de yerleşir) |
| 4 | Orman düşmanları: Ağ Örümceği, Aç Tilkiler, Mantar Ana, mini boss Sisli Ayı; türler arası etkileşim; isteğe bağlı ödüllü dövüş odası | bitti |
| 5a | Görev verisine ödül alanı, ödül ekranı ve Defter; açılan sandıklar (elle yerleştirilmiş içerik); dükkân eşyaları; Pıtırcık'ın düdüğüne işlev | bitti (sandıklar 3b'de) |
| 5b | Yeni yan görevler (Doğan'ın son konakladığı yer, Pıtırcık'ın son mektupları, üç kişisel görev ve diğerleri) + mevcut 4 görevin derinleşmesi | bitti |
| 6 | Kararların ağırlığı: üç aşamalı sonuç (sahne / bölge / sonraki perde), süreli karar (susmak da cevap; ayardan kapanır), sözler, Pıtırcık kararının iki yolu ve çizmeli Saray adamı, Defter > Seçimler'de yaşanan sonuçlar | bitti (2. perde kancaları 8'de yaşanır) |
| 7 | İlişkiler: perde başına arkadaş başına iki kamp konuşması (önceki cevaba göre), güvenin somut etkileri, arkadaşlar arası anlar, NPC'lerin değişmesi | bitti |
| 8a | Phase 5.2 Yankı Mağaraları: oda iskeleti (~20 ana + Kristal Galeri), görünüş (gerçek karanlık, kristal, pas), ses mekaniği, ışık yakıtı, Yankı Çanı | bitti (pafta: `test/cikti/pafta_magara.png`) |
| | *8a ayrıntı:* giriş Kök Yolu'nun tabanındaki perde kapısından (1. perde bitince açılır; Melisa'nın kuyu feneri ipucu). Üç kat: üst (Kuyu Dibi, Paslı Asansör, Madenci Kampı, Raylı Tünel, Damla Mağarası, Kristal Yarık, isteğe bağlı Kristal Galeri) · orta (Tosun Dede'nin Eşiği, gizli toplu mezar, Sessiz Göl, Kör Ocak, Çan Odası, Sarkıt Bacası) · alt (Sümüklü Dehliz, Paslı Köprü, Garnizon Kapısı, Garnizon, Barut Deposu) · en alt (Duman'ın Avlusu, Eski Fener Mahzeni: boss). Kristal duvar (Yankı Çanı ya da kazma kırar), Saray grup kapısı (iki yolu var), kestirme kapak. Gerçek karanlık: oyuncu ışığı küçük, fener şart; platform kenarı karanlıkta da çizilir. Ses: koşmak ve vurmak duyulur, ↓ basılı yürümek sessiz. Yağ sızıntıları. Yankı Çanı: sersemletir, kristal kırar, yankı haritası, ama uyandırır. | |
| 8b | Mağara düşmanları + mini boss; Tosun Dede, Yankı, Madenci Usta; en az 5 ödüllü yan görev; toplu mezar; 1. perdenin sonuçları | bitti |
| | *8b ayrıntı:* düşmanlar `js/dunya/dusman3.js`: Yankı Yarasası (uyur, sese uyanır, dalış), Kör Madenci (sisli, kör, sese yürür, kapma kazma), Sarkıt Avcısı (tavanda saklı, düşer), Kristal Kemirgen (kristal ışığını ve fener yağını yer), Gölge Sümüklü (dokununca fener söner), mini boss **Kenan** (Kör Ocak; Madenci Usta'nın kardeşi, Merve'nin babası; bağışlanabilir). NPC: Madenci Usta (kamp; araç yükseltme satıcısı), Yankı (kamp; sesi alınmış çocuk), Tosun Dede (eşik; ölür), Halil (garnizon; Kova'nın oğlu), Sabri (garnizon hücresi; intikam yolunda), **Kerim** (Sümüklü Dehliz; adlı düşman, Pıtırcık'ın katili; teslim olunca öldür/bırak/Duman'a götür). Görevler: Kardeşim Kenan (ödül Madenci Kazması), Yankı'nın Adı, Unutulan Otuz (toplu mezar), Halil, Sabri'yi Kurtar ya da Yalnız İnen, Mektubun Öbür Yarısı. Kırma Çifte Barut Deposu sandığında. 1. perde kancaları (`Karar.perde`): kuzen köprüsü, Rıza kestirmesi, ninni yarasaları, muhafız borcu, Saray'ın aradığı yüz. | |
| | *8c ayrıntı:* boss Çavuş Duman (Eski Fener Mahzeni): üç evre (yankılardan emir ve askerler → duman karanlığı, sesinden bulunur → hatırlama); öldürmeden çözüm (G.'nin mektubu ya da "Adını sordun mu?"). Göko'nun büyük seçimi: öldür / bağışla / Meclis'e götür; üç arkadaş ayrı tepki (telsiz ve köyde), sonuçlar sonraki perdelere bayrak. Köye dönüş (asansör kestirmesi), köy değişmiş, "İkinci perdenin sonu". Oynanış testi iki perde; rapor. | |
| 8c | Boss Çavuş Duman ve Göko'nun büyük seçimi; arkadaş tepkileri; köye dönüş (köy değişir); iki perdelik oynanış testi; rapor | bitti |

## OTOMATİK KARARLAR (derinlik turu + 5.2)

Her satır: karar · neden · geri alma yolu.
- **D-1** Perde kapanışı: geliştirici satırı yerine dört satırlık kapanış (gömülme, Kova Nine'nin beşinci tabağı, Merve'nin çizimi, kuyudan gelen kazma sesi → Mağara'ya köprü); başlık "Birinci perdenin sonu · Unutmayanlar". · `ORMAN.dilim.olum.son`, `Dilim.pitircikOlum`.
- **D-2** Oda başlığının üstündeki bölge adı odadan gelir (`bolgeAdi`; köy odaları "Pırıltı Köyü"); afişe `ust` alanı. Mağara odaları kendi adını taşıyacak. · `Dunya.bolgeAdi`.
- **D-3** Orman odalarının kimliği: gök (6 ay hâli), uzak silüet (7 tür), ton, işaret nesnesi (12 tür), iki odada orta plan ağaçsız (manzara). Kodla, önbellekli; kare süresi değişmedi (en kötü p95 4,8 ms). · `koy.js > ODA_KIMLIK` (satırı silmek eski görünüşe döndürür).
- **D-5** Karşılama tuşu **V** (alternatif **H**; dokunmatikte V düğmesi). Pencere 10 kare, ıska 26 kare savunmasız (kaçış ve vuruş yok), başarı düşmanı 90 kare açar ve o sırada hasarı iki kat. Yalnız önden gelen vuruş; çevre hasarı ve tavandan düşen beşik karşılanmaz. Neden: kolay okunur (zaten var olan kırmızı uyarı), güçlü ama riskli. · `HIS_AYAR.karsila`, `Savas.karsila*`.
- **D-6** Kıl payı: kaçışın dokunulmaz karelerinde saldırının içinden geçmek; 34 kare ağır çekim (dünya 3 karede bir ilerler), 50 kare içinde ilk vuruş 2 kat hasar/denge, kalkanı söker. · `HIS_AYAR.kilPayi`, `Savas.kilPayi`.
- **D-7** Ayarlar'a dört satır: Ekran sarsıntısı, Parlama, Ağır çekim (Kapalı/Az/Tam), Süreli kararlar (Açık/Kapalı). Ayarlar ekranındaki eski şakacı örnek satır ciddi bir satırla değişti. · `js/ui.js > AYAR`.
- **D-8** Tepki tablosu: vuruş ağırlığı (hafif/orta/ağır/kaldır) × düşman kütlesi (pusucu 0,6 · oduncu 1 · muhafız 1,5). ↑+X kaldırır; havadaki düşmana hava kesiği onu ve oyuncuyu asılı tutar (seri sayacı ×N). Savrulan düşman duvara çarparsa 1 can + 50 kare sersem; dikene düşen 2 can; boşluğa düşen ölür (Bitir sayılır). Sisli ağır vuruşla önce havaya kalkar, yere inince sersemler. Düşmanlar kendi isteğiyle dikenli çukura girmez. · `his_ayar.js > TEPKI`, `Dusman.tepki`.
- **D-9** Katmanlı vuruş sesi: yüzey (zırh/ahşap/beden/sis) + ağırlık katmanı (ağırda derin gümbürtü ve kuyruk). · `Ses.vurus`, `DUSMAN.*.yuzey`.
- **D-10** Bitir artık anında değil: silah başına kısa hareket (pala yatay, balta ve balyoz tepeden, hançer çift, arbalet nişan); düşman hareketin etkin karesinde, kan yerine sis/kıvılcımla düşer. · `SALDIRI.bitir_*`, `Savas.bitirVurus`.
- **D-11** Çevreyle savaş (yeni `js/dunya/cevre.js`): barut fıçısı (Oduncu Kampı, Koru Derinliği; vurulunca fitil, patlama alanı oyuncuyu da yakar, kalkanı söker, zincirleme), asılı kütük (Kütük Deposu; halata vurulunca düşer, ezer), kopan halat (Oduncu Yamacı; sarkan kütük devriye yolunu süpürür). Kullanılan nesne fener/ölüm sıfırlamasında geri gelir. · oda verisinde `cevre`.
- **D-12** Kalabalık: aynı odada aynı anda en çok 2 düşman saldırır (bilet). Bileti olmayan rolüne göre yer tutar: oduncu önde kuşatır, pusucu arkaya dolanır, muhafız yakında yolu keser. · `his_ayar.js > KALABALIK`.
- **D-13** **Büyük karar (GDD 5.2 değişti):** Göko'nun ana silahı değiştirilebilir; Eftu, Mete, Eşref imza silahında kalır. Beş ana silah: Pervane Palası (orta, hava), Muhafız Mızrağı (uzun; dibini vurmaz), Ustanın Baltası (ağır; kalkan ve sarmaşık), Madenci Kazması (hızlı; kristal), Kırma Çifte (barutlu; iki atım + dolum, dolumda dipçik, havada aşağı ateş kaldırır). Her birinin dizisi, şarjı, hava/yukarı/aşağı vuruşu, sesi, izi ve Bitir'i ayrı. Kayıt feneri menüsünde X ile değiştirilir. Kayıt sürümü world v3 (göç: eski kayıtta yalnız pala). Geri alma: `world.silah = 'pala'` ve `Silah.etkin` null döndürürse eski davranış. · `js/dunya/silah.js`, `SALDIRI` (his_ayar.js).
- **D-14** Çatallı yükseltme öne alındı (ROADMAP 7.1): her silahta iki yön ve yeni hamle (Pala: Kartal şok dalgası / Girdap · Mızrak: Saplama / Siper · Balta: Fırlat / Kök Sökücü · Kazma: Kıvılcım / Tırmanış · Çifte: Saçma / Tek Kurşun, uzak şalteri vurur). Hak kazanılınca fenerde V ile seçilir; öbürü o oyunda kapanır. · `SILAH.*.catal`, `Silah.catalSec`.
- **D-15** Uzun silahlarda itme yönü vuruş kutusunun değil oyuncunun merkezine göre (mızrağın ucu düşmanı yanlış yöne itiyordu).
- **D-16** Silahların yeri (dükkân yok): **Ustanın Baltası** Kütük Deposu'nun dibindeki sandıkta (meydan okuma ödülü) · **Muhafız Mızrağı** Koru Derinliği'nde teslim olan muhafızı bırakırsan (teslimken öldürürsen o oyunda kapanır: merhametin karşılığı) · Mızrağın çatal hakkı Koru Derinliği'ndeki Saray nöbet sandığında · Kazma ve Çifte Mağara'da (8b). · `SANDIK`, `SILAH.*.kazanim`.
- **D-17** Sandıklar açılır, içleri elle yazıldı (6 sandık: kanıt, merhem kabı, yağ, meşale, balta, çatal hakkı). Ödüller tek yoldan (`Odul.ver`): akçe, yağ, barut, testi, can kabı, **merhem kabı** (yeni: +1 merhem), silah, çatal hakkı, kanıt, araç ve araç yükseltmesi, kapma, kestirme, satıcı, yardım. · `js/dunya/odul.js`.
- **D-18** Kapma silahları dörde çıktı: balta (oduncu), mızrak (teslim olan muhafız düşürür), meşale (Kayın Dibi'nde ve oduncu sandığında; ağı/sarmaşığı yakar, ışık verir), kazma (Mağara). · `KAPMA`.
- **D-19** Orman'a dört yeni tür (`js/dunya/dusman2.js`): **Aç Tilki** (sürü; sırayla sıçrar, canı azalınca kaçar, iki kaçan olunca sürü dağılır; sersemlemiş sisliyi avlar: karar vermekte geciken köylüyü kaybeder, sayaç `merhamet.av`, köyde mezar), **Ağ Örümceği** (tavanda ipine asılı; ağ atar, tutulan oyuncu yavaşlar ve zıplayamaz, X/C ile silkinir; yerdeki ağ tilkileri de tutar; vurulunca düşer; meşale ve Kor iki kat), **Mantar Ana** (kımıldamaz destek; spor bulutu düşmanları iyileştirir, oyuncuyu yakar; fener ışığında spor tutmaz ve mantar kavrulur), mini boss **Sisli Ayı** (pençe, duvara kadar hücum: duvara çarpınca 100 kare açık, kükreme: iter ve tilkileri dağıtır; yarı canda hızlanır; bağışlanabilir). Yerleşim: Kenar Meşesi (tilki), Kütük Deposu ve Sisli Geçit (örümcek), Koru Derinliği (Mantar Ana pusucuları iyileştirir), Sisli Koru (Mantar Ana + tilkiler oduncuyu avlar).
- **D-20** İsteğe bağlı dövüş odası **Ayı İni** (Kenar Meşesi'nin tepesindeki delikten): girince geçit kapanır, üç dalga (tilkiler → örümcek + Mantar Ana + tilkiler → Sisli Ayı), ölünce sıfırlanır. Ödül sandığı: can kabı + balta çatal hakkı + akçe. Ayıyı **bağışlarsan** Ayıcı Rıza köye döner ve 2. perdede Mağara'da bir kestirme gösterir; **öldürürsen** ayı pençesi (+1 can kabı). · `js/dunya/arena.js`, `ORMAN.odalar.ayi_ini`.
- **D-21** Görev verisinde `odul` (her sonuçta) ve `odulSonuc` (çözüme göre) alanları; bitince afiş ("Görev bitti · ad · Ödül: ...") ve Defter > Görevler'de "Ödül:" satırı. · `Gorev.odulVer`.
- **D-22** Tolga'nın tezgâhına biriktirmeye değer, birer kez alınan eşyalar: merhem kabı (34), Bekçi fener camı (yağ %30 az yanar, 40), zincir halkası (menzil 170, 30), kuburluk namlusu (dolum 48, 30), Merve'nin orman haritası (gezilmemiş odaların kaba hatları, 16). Haritada açılmamış sandıklar küçük kutuyla görünür. · `Ekonomi.ESYA`, `ARAC_YUK`.
- **D-23** Pıtırcık'ın düdüğü araç oldu (**Posta Düdüğü**, emanet alınınca): çalınca yakındaki sisliler sesi tanır, durup dinler (sersemler: Bitir/Bağışla); ses yüksektir, başka düşmanlar da duyar; 6 sn bekleme. Kuzen görevini kolaylaştırır; ölümünden sonra miras olarak kalır. Fener her zaman A yuvasına geçer. · `ARAC.duduk`, `Savas.dudukCal`.
- **D-24** Beş yeni yan görev (`js/dunya/gorev_ek.js`): **Doğan'ın Son Konağı** (yeni oda, Koru Derinliği'nin doğusu; günlük; dönüş: kopya Posta Ustası Kâmil'e, yani Pıtırcık'ın ustasına verilmiş; karar al/anlat/yak; ödül pala çatal hakkı + sonuca göre kanıt/arkadaş yardımı) · **Teslim Edilmemiş Mektuplar** (çantadaki üç mektup: Kova Nine, Tolga, Melisa; okumak ya da okumamak; dönüş: Tolga Doğan'ın uçuş gününü ve Pıtırcık'ın yolunu satmış, çizmelinin adı **Kerim** (Duman'ın yaveri); sonuç okuma sayısına göre) · **Ece'nin Senedi** (Eftu; dönüş: borcu on iki yıl önce Doğan ödemiş) · **Boş Ambar** (Mete; dönüş: Tarikat'ın "bağış" unu Saray'ın) · **Üç Ölçüm** (Eşref; fenerle üç nokta; dönüş: sis Kule'den, desen Eşref'in). Kişisel görevler kırılmayı düşürür (`HIKAYE_AYAR.kisiselGorev`); bazı çözümler yükseltir.
- **D-25** Mevcut dört görev: kişi alanı ve sonuca göre ödül (Ninni: uyut → ninni yardımı, hatırlat → tanıklık, teslim → akçe + ucuz mumcu, bitir → beşik zinciri/zincir yükseltmesi · Kuzenler: kurtuldu → kuzenlerin yardımı, kayboldu → barut ve testi · On İki Ev: gizli dönüş (12. ev Doğan'ın) ve merhem kabı · Saadet: kanıt ve akçe).
- **D-26** Dünyada görünen sonuçlar: Melisa'nın kuyu feneri, köy meydanında fırın (ekmek satıcısı), konakta kül, Kova'nın penceresi, Tolga'nın sürgünü. Ekmek artık işe yarar: merhem bitince ↓ basılı somun ekmek (+1 can). Tepki havuzuna `olay` alanı (söylenince olay yaşanır).
- **D-27** Kararların üç aşamalı sonucu (`js/dunya/karar.js > KARAR_SONUC`, 20 karar): sahnede (seçeneğin satırları) · aynı bölgede (kararın ardından belirli bir odaya ilk girişte dünya değişmiş olur) · sonraki perdede (bayrak; Mağara içeriği `Karar.perde` ile yaşatır). Defter > Seçimler her kararın altında yaşanan sonuçları gösterir.
- **D-28** **Pıtırcık kararı ağırlaştı (T-4):** *intikam* → Saray köyü cezalandırır, Demirci Sabri Mağara garnizonuna götürülür (kurtarma 2. perdede), Bekçiler katilin adını verir: **Kerim, Duman'ın yaveri**; Duman yeminini yargıda yüzüne vurur. *Sessiz* → köy korunur, Kerim serbest; kuzenlerden Rıfat (kavuştuysa) ya da Posta Ustası Kâmil tek başına Mağara'ya iner. Kerim adlı, yüzü olan düşman olarak 2. perdede karşına çıkar (8).
- **D-29** Süreli kararlar: Pıtırcık kararı (10 sn; süre dolarsa sessiz kalırsın) ve Eftu'nun sandık konuşması (7 sn; susarsan "sustun", Eftu'nun kırılması +3). Ayarlar > Süreli kararlar kapalıysa süre yok. · `Secenek.ac({ sure, sus })`.
- **D-30** Sözler kaydı (5 söz: Pıtırcık'a "Beraber", mektubun yarısı, Tarikat'a Ninni sözü, Mete'ye yağ, "Susan olursa gelip bulurum"); Defter'de açık/tutuldu/bozuldu; tutulan ve bozulan sözler bölgede karşına çıkar. · `SOZLER`.
- **D-31** **T-5 uygulandı:** Eftu'nun "Aynı gece."i Göko'ya güvenine bağlı (bağ güveni ≥ 45 söyler; altında telsizde susar). Başlangıç güveni 40: söyletmek için güven kazanmak gerekir. · `HIKAYE_AYAR.karar.eftuAyniGece`.
- **D-32** İlişkiler (`js/dunya/iliski_ek.js`): her arkadaşla 1. perdede en az iki kamp konuşması (Mete'ye yeni: Ninninin Eşiği'nde "Deli miyim?" — sor / sakla / inkâr); önceki cevaplar Pıtırcık'tan sonraki kampları değiştirir (8 varyant).
- **D-33** Güvenin somut karşılığı (eşikler `HIKAYE_AYAR.iliskiEk`): Eftu yüksek güvende Koru Derinliği'nde pusuyu haber verir, düşük güvende "Derinlik temiz" diye yalan söyler · Mete yüksek güvende Kenar Meşesi'nin çürük duvarını söyler (gizli yol, Bekçi Zulası barutsuz açılır) · Eşref yüksek güvende mercek bırakır (fener yükseltmesi), Ninni Ana dövüşünde bir kez işaret fişeği atar (boss sendeler); düşük güvende ölçümleri saklar ("gürültü").
- **D-34** Taraf tutma: telsizde iki tartışma (Mete–Eftu: Tarikat ekmeği; Eşref–Mete: kanıt mı ölüler mi). Taraf tutulan arkadaşla güven +6, öbürüyle −6 ve aralarındaki bağ −6; "ikiniz de" seçeneği ikisini birbirine yaklaştırır, sana uzaklaştırır.
- **D-35** Köylüler değişir: Melisa (intikam/sessiz, Ninni), Merve (ninniyi söyler ya da çizimini saklar, Doğan'ın planörü), Kova Nine (görev, açılmış mektup), Tolga (yüzleşmeden sonra korkar); yeni NPC kuzen **Rıfat** (kavuşulduysa ve yalnız intikama inmediyse kampta).
- **D-36** **Phase 5.2 Yankı Mağaraları iskeleti:** 20 oda (18 ana + gizli toplu mezar + isteğe bağlı Kristal Galeri), dört kat; giriş Kök Yolu'nun tabanındaki perde kapısı (1. perde bitince açılır), ilk girişte 2. perde başlar. Haritalar kapı hizası tutarlı olsun diye bir üreteçle çıkarıldı (`js/dunya/magara_veri.js`, elle düzenlenebilir). Bölge paleti kesinleşti: camgöbeği kristal (5) ve pas (3) (ART > 2.2). · `js/dunya/magara.js`.
- **D-37** Gerçek karanlık (karartma 0,22 + oda × 0,68; oyuncunun ışığı 36 px; fener şart); seçilirlik: platform kenarları, fener sönükken oyuncunun silüeti ve düşman gözleri karanlığın üstüne çizilir. Ses: tam hızda koşmak 18 karede bir duyulur, vuruş ve araç sesleri ×1,6; ↓ basılı yürüyüş %45 hızda ve sessiz. Yağ sızıntıları (Ş) feneri +45 doldurur, kayıt fenerinde yenilenir. **Yankı Çanı** (araç, Çan Odası): sersemletir, kristal duvarı kırar, yankı haritası, ama bütün mağara duyar. Kazmanın kristal kıran vuruşu da duvarı açar. · `MAGARA_AYAR`, `ARAC.can`.
- **D-38** Orman kapsamlı eski erişim ölçütleri mağarayı dışarıda bırakır (mağaranın erişimi kendi ölçütüyle sınanır; perde kapısı açıkken bütün mağara odaları erişilir). Oda sayısı ölçütü 40-60.
- **D-39** Mağara düşmanları (`js/dunya/dusman3.js`): Yankı Yarasası, Kör Madenci (kör: yalnız ses; ↓ ile sessiz geçilir; kapma kazma), Sarkıt Avcısı, Kristal Kemirgen (kristalleri söndürür, fener yağını çalar), Gölge Sümüklü (dokununca fener 2,5 sn yanmaz), mini boss **Kenan** (Madenci Usta'nın kardeşi, Merve'nin babası; yere vuruş; bağışlanabilir), adlı düşman **Kerim** (teslim olunca öldür / bırak / Duman'a tanık; süreli karar).
- **D-40** Mağaranın insanları ve görevleri (`js/dunya/magara_kisi.js`): Madenci Usta (araç yükseltmesi tezgâhı; Kenan öldürülürse tezgâhı kapanır), Yankı (Bekçi torunu; adı Elif), **Tosun Dede** (baskını anlatır; toplu mezar görüldükten sonra ölür; Mete'yle güven yüksekse Mete yetişir), Halil (Kova'nın oğlu), Sabri (intikam yolunda garnizonda). Görevler: Kardeşim Kenan (ödül **Madenci Kazması**; bağışla → Usta yarı fiyat, öldür → tezgâh kapalı) · Yankı'nın Adı (söyle → çan yükseltmesi / sakla → Kör Ocak kestirmesi) · Unutulan Otuz (toplu mezar: üç ad + kanıt; Tosun'un çentikleri Duman'ın yargısında) · Kova'nın Oğlu (kaç / kal) · Sabri'yi Kurtar · Yalnız İnen · Mektubun Öbür Yarısı. **Kırma Çifte** Barut Deposu'nun sandığında; Kristal Galeri sandığı can kabı + kazma çatal hakkı.
- **D-41** 1. perdenin sonuçları mağarada (`MAGARA_KANCA`): Tarikat parçası/kini, Ninni'nin dört yolu (yarasalara ninni, Merve'nin haritası, Gülsüm'ün adı avlu taşında), Eftu'nun ambalajı tanıması (yüzleştiyse söyler, inanıldıysa susar), bırakılan muhafızın açık bıraktığı sürgü, kuzen köprüsü, Rıza'nın kestirmesi, Kerim'in peşindeki yalnız inen.
- **D-42** Boss Çavuş Duman (`js/dunya/magara_son.js`): üç evre. 1) Duman geride emir verir, iki muhafız dövüşür (Halil kaçtıysa biri eksik); Duman'a vurulamaz. 2) Mangalı devirir, mahzen kararır (+0,2 karanlık); yalnız bağırınca (ses halkası + kehribar ışık), çan yankısında ya da Eşref'in fişeğinde görünür; Eftu'ya güven yüksekse arkadan bir kez vurur. 3) Canının çeyreğinde yıkılır, itiraf eder: ölmez, yargı oyuncunun. Öldürmeden erken çözüm: G.'nin tam mektubu ya da toplu mezarın üç adı. *Neden:* yönergenin "karanlık ve ses" teması boss'ta da sürsün; tek "yen" yolu olmasın. *Geri alma:* `magara_son.js`'i index.html'den çıkar.
- **D-43** Büyük seçim süresiz: Öldür / Bağışla / Meclis'e götür (en az iki kanıt ister). Üç arkadaş her yolda ayrı söz söyler (Eftu: Saray'ın tepkisi; Mete: fısıltılar; Eşref: kanıt). Sonuçlar: itibar (bekçiler/saray/meclis), kırılma (öldürmek Mete +10, Eftu +8), kanıt (`duman_tanik` / `duman_yargi`), sonraki perde bayrağı (`duman_olu` / `duman_tanik` / `duman_yargi`, `KARAR_SONUC`). *Geri alma:* aynı dosya.
- **D-44** Köye dönüş: mahzenin asansörü kuyuya çıkar; meydanda Sabri, Halil, Kenan, Tosun Dede'nin akıbetlerine göre satırlar; şenlik süsleri (flama, kandil) iner; direkte Duman'ın palası ya da meydanda Duman ve Saray nöbetçileri. Afiş: "İkinci perdenin sonu: Hatırlayanlar". *Neden:* yönerge "köye dönüş, köy değişmiş" istiyor. *Geri alma:* `DumanSon.dekorCiz` ve `koyeDonus`.
- **D-4** Ara sahnede aktör olarak çizilen kişinin NPC kopyası çizilmez (Pıtırcık iki kez görünüyordu). · `Dunya.kisiCiz`.

## OTOMATİK ÇALIŞMA RAPORU (Phase 5.1 tamamlama; 2026-12-22, ikinci tur)

Gözetimsiz çalışıldı; bitince durdum, **5.2'ye geçilmedi.** Her adım ayrı commit, `yeniden-tasarim`'e push edildi; `main`'e dokunulmadı; pixellab/elevenlabs
kullanılmadı. Onayladığın **P5-10** (Merve bulunur) uygulandı; **P5-9** ve **P5-4** istediğin gibi değişti. Diğer P5 kararları ve Phase 2, 3, 4 **kullanıcı onayı bekliyor.**

### 1. Yapılanlar ve yapılamayanlar

| Adım | Ne | Commit |
|---|---|---|
| 1 | **Görsel:** kafes görüntüsünün iki kaynağı vardı: sis bandının her pikselde dithering'i ve ışık katmanının her yerde dithering'li karanlığı. İkisi de artık düz; dithering yalnız ton geçişinin ortasında (ART 1.6). **Evler:** dolu çatı, kiremit sıraları, saçak, baca (tören öncesi duman), kapı. **Meydan:** arkada ev sırası, şenlik tezgâhları, kalabalık silüeti; tören sonrası tezgâhlar devrik, kalabalık yok, pencereler sönük. **Merve:** ayrı çocuk çizimi (12x24, diğerleriyle aynı piksel ölçeği; küçültme kalktı). **Kule iskelesi** kiriş + X destek. Bütün odalar paftayla gözden geçirildi | `2a29073` |
| 2 | **Altı yeni oda** (aşağıda). Sisli Koru'ya **üçüncü oda eklenmedi**: anlamlı fikir kalmadı, dolgu olurdu | `8d9f99b` |
| 3a | **Lider seçimi:** Eftu, Mete, Eşref "kilitli" görünür, seçilemez (Göko'ya yönlendirme kalktı) | `5a095a7` |
| 3b | **Pıtırcık'ın ölümü** (aşağıda) | `28a145f` |
| 4 | **Baştan sona oynanış testi** (gerçek tuş olayları) + bulduğu hata: **Sisli Koru'nun dibinden geri çıkılamıyordu** (düzeltildi) + "her odadan dönülür" ölçütü + diyalog okuması | `54fdf40` |

**Yeni odalar (amaçları):**
- **Kenar Meşesi** (Orman Kenarı'nın üstü): tırmanış ve manzara; dalda yepyeni bir **Saray dürbün sehpası**, kampı görüyor (Pıtırcık ipucu 1). İki pusucu.
- **Bekçi Zulası** (gizli; Kenar Meşesi'nin çatlak duvarının ardı, **barut testisiyle** açılır): Bekçilerin yağ listesi, **can kabı**.
- **Oduncu Yamacı** (kampın üstü): muhafız devriyesi ve pusucu; **Pıtırcık'ın ikinci sahnesi**, açılmış **Saray kâtibi zarfı** ve sırtta bir **gölge** (ipucu 2-3).
- **Kütük Deposu** (yamacın üstü): dikenli **ödüllü meydan okuma** (yağ şişesi ve barut).
- **Koru Derinliği** (Sisli Koru'nun doğusu): pusucu sürüsü ve muhafız; asılı pelerin ve muhafızın kayıt defteri: "Ulak kampta. Mühürlü zarf. Emir bekleniyor." (ipucu 4).
- **Sınama Taşı** (Sisli Koru'nun üstü): fenerle kolaylaşan dikenli **ödüllü meydan okuma** (**can kabı**).
Düşman yerleşimi: ağaç dallarında pusucu, devriyeli muhafız, pusucu sürüsü + muhafız, meydan okuma içinde karışık.

**Pıtırcık (her oynayışta ölür):**
- **Mektup:** G. (son Bekçi) şenlikten önceki gece Pıtırcık'a verdi; Melisa'ya ve Meclis'e. İçinde **Saray'ın kendi baskın defterinden bir yaprak**:
  otuz yıl önce Fener'de öldürülenlerin adları, altında Kont'un mührüyle tek kelime: **UNUTUN.** Eftu'nun paketini veren aynı pelerinli adam, **aynı gece.**
- **Önce sevdir:** kampta dileği (dağın öbür yanına mektup götürmek; oraya otuz yıldır kimse mektup göndermedi), korkusu (emanetin yanlış ele geçmesi),
  **emanet** (posta düdüğü: "Bulduğunda çal"). Yamaçta mektubu gösterir, kayışı kesik çantadan kuşkulanır, **"Melisa'nın kapısına beraber gidelim mi?" · "Beraber."**
- **Zaman:** Merve'yle Melisa kavuştuktan hemen sonra Köy Yolu'ndan "Göko!" sesi; Melisa'nın kapısına on adım kala.
- **Üç sonuç (kuzenler):** **dördü döndüyse** kuzenlerine kavuşur, zarfı sana verir: **tam kanıt** (G.'nin mektubu) · **dördü öldüyse** yalnız ölür, zarfın
  yerinde Saray kâtibinin boş zarfı: **mektup Saray'da** · **arada** ise zarfın **yarısı** (mühür ve "UNUTUN" var, adlar yok): **öbür yarısı sonraki perdelerde aranır.**
- **Kalıcı iz:** köy mezarlığında mezarı (kavuştuysa yedi küçük taş ve asılı çanta; yalnızsa adsız; yarımsa yarım kazınmış ad); çantası ve içindeki **son mektup**
  ("Teslim Edilemedi" sonu, artık köyde); düdük **miras** olur. Telsizde Eftu ("Aynı gece."), Mete, Eşref; köy meydanının fenerinde üçünün **kamp** konuşmaları.
  Eftu'nun kırılması +10 (sırrı ağırlaşır), Mete +4, Eşref +2. **Göko'nun kararı:** "Bunu yapanı bulacağım" (Saray -15, Bekçiler +5) ya da "Sus. Melisa'nın elini tut"
  (Meclis +5). G.'nin mektubu kanıt sayılır (sonlarda kanıt sayısına girer) ve Tolga'ya **satılabilir** (Saray +10, Meclis -15).
- Anlatım: kan ve vahşet yok; yarım kalan cümle ("Bir mektup daha vardı; dağın öbür..."), söz ve geride kalanlar. Merve kuralı değişmedi.

**Yapılamayanlar / sınırlar:**
- **Elle oynanmadı.** Uçtan uca test gerçek tuşla oynuyor ama odalar arası geçişte oyuncuyu taşıyor: her taşımadan önce, o anki kapı ve eşyalarla oraya
  liderin gerçek zıplama yörüngeleriyle **yol olduğu** doğrulanıyor. Düz yollar (meydan, bahçe → kenar, bahçe → sokak) gerçek ok tuşlarıyla yürünüyor.
  Testte can dolu tutuluyor (zorluk ölçülmedi).
- Sisli Koru +3 yerine +2. "Sonra dönerim" noktaları haritada simgesiz. Süre hâlâ tahmin (~50-60 dk; yeni odalarla).
- Kenar Meşesi'ndeki "gölge" ipucu yalnız Yamaç'ta sahne içinde; ayrıca Kenar'da yürüyen bir gölge çizilmedi (dürbün sehpası var).

### 2. Testler

`node test/run.mjs` → **GEÇTİ** (konsol hatası 0). **oynanis 21/21** (yeni; ~2 dk) · **dilim 82/82** (Pıtırcık'ın üç sürümü, kalıcılık, ölümün hiçbir yeri kilitlememesi,
emanet, yamaç sahnesi, kilitli lider) · **dunya 95/95** (yeni: **her odanın dibinden başlangıca dönülür**; düzeltme olmadan Sisli Koru hatasını yakaladığı denendi) ·
kisi 50/50 · ihanet 66/66 · **ihsim 6884/6884**. Bilerek değişen ölçütler: kuzenler 4 ölünce Pıtırcık artık kaybolmaz, kampta "yalnız" kalır; dönüş özetinde Pıtırcık yok
(ölüm sahnesine taşındı); bilinçli çıkmaz odalar veride `cikmaz: true`.
Ekran görüntüleri `test/cikti/`: `pafta_odalar.png`, `pafta_yeni.png` (yeni odalar), `50_onsoz`, `51_toren_tas_kirilir`, `53_koy_sonra`, `54_pitircik_olum`, `11x/12x_oda_*`.
Oynanış testinin geçiş günlüğü: `test/cikti/oynanis_gunluk.txt`.

### 3. Önemli kararlar (ayrıntı: "OTOMATİK KARARLAR (Phase 5.1 tamamlama)")

T-1 mektubun yazarı ve içeriği · T-2 ölüm yeri ve zamanı · T-3 üç sürümün eşiği · T-4 Göko'nun kararı ve etkileri · T-5 Eftu bağlantısı ("aynı gece") ·
T-6 düdük emaneti ve mirası · T-7 Sisli Koru +2 · T-8 gizli oda barutla · T-9 bağışlama ışık payı · T-10 kilitli lider.

### 4. Nasıl denenir

`index.html` → **Yolculuk** → **boş bir yuva.** Önsöz → kule → tören → orman → kampta **Pıtırcık** (düdük) → **Oduncu Yamacı** (kampın sol üstündeki dallardan;
mektup ve söz) → … → Ninni çözülünce Kök Yolu → bahçe → batıya **Köy Yolu**: Pıtırcık'ın ölümü.
**Üç sonucu görmek için üç yuva:**
- **Kavuşur:** kuzen sislilerden **dördünü bağışla** (fenerin ya da kayıt fenerinin ışığında ↑/A basılı). Kuzenler: Kenar (fenerin yanında), Kamp ×2, Sisli Geçit,
  Sisli Koru ×2, Ninninin Eşiği.
- **Yalnız:** dördünü **X ile bitir.**
- **Yarım:** dördüne ulaşmadan (ör. 2 bağış, 1 ölüm) Ninni'yi çöz ve köye dön.
Sonra: Köy Yolu'nun mezarlığı (mezarın farkı), Pıtırcık'ın çantası (son mektup), köy meydanının fenerinde arkadaşlar, Esc > Defter > Seçimler/Görevler.
Gizli oda: Kayın Dibi'ndeki **Barut Testisi**'ni al, Kenar Meşesi'nin batı duvarına at.

### 5. Benden beklenen kararlar

- **T-1** Mektubun yazarı G. ve içeriği ("UNUTUN" yaprağı) uygun mu? (Seçenek: yazar Doğan, 12 yıl önce yazılmış, postada bekletilmiş.)
- **T-4** Göko'nun kararının etkileri (Saray -15 / Meclis +5) yeterince ağır mı?
- **T-5** Eftu'nun "Aynı gece." ipucu erken mi? (3. perdede açığa çıkacak sırrı ima ediyor.)
- Sisli Koru'nun üçüncü odası: istersen 5.2'den önce bir **hikâye odası** (Doğan'ın son konakladığı yer) eklenebilir.
- Bunlar ve diğer P5 kararları, Phase 2, 3, 4: dilimi oynadıktan sonra.

## OTOMATİK KARARLAR (Phase 5.1 tamamlama)

Her satır: karar · neden · geri alma yolu.
- **T-1** Pıtırcık'ın mektubu: yazarı **G.** (Gece, son Bekçi); alıcısı Melisa ve Köy Meclisi; içinde Saray'ın baskın defterinden "UNUTUN" mühürlü ad yaprağı.
  Neden: Kırık Kut'un "unutturulmuş suç" çekirdeği; G.'nin Eftu'yu da kullanması ihanet hattını besler. · `ORMAN.dilim.olum.mektupTam`, `kisi_veri.js > pitircik`.
- **T-2** Ölüm yeri Köy Yolu (Melisa'nın kapısına on adım), zaman Merve'nin kavuşma sahnesinin hemen ardından; dönüş özetinden Pıtırcık çıkarıldı. · `Dilim.donus`, `Dilim.pitircikOlum`.
- **T-3** Üç sürüm: kuzen seçimi `kurtuldu` → kavuşur, `kayboldu` → yalnız, ikisi de değil → yarım. Ölümden sonra kuzen sonucu onu "eve döndürmez". · `Dilim.pitircikSonu`, `pitircikSonrasi`.
- **T-4** Göko'nun kararı: intikam (Saray -15, Bekçiler +5, Mete kırılma +3, `dunya.pitircikIntikam`) · sessiz (Meclis +5, Eftu güveni +3). Sonraki perdelerde bayraklar okunur. · `HIKAYE_VERI.etki['secim:pitircik_hesap=…']`.
- **T-5** Eftu: telsizde "Aynı gece." (paketini aldığı gece); kırılma +10; köy meydanında "Benimkini kimse öldürmedi. Henüz." · `tepki.pitircik_eftu`, `kamp_pitircik_eftu`.
- **T-6** Emanet: posta düdüğü (tanışmada); ölümle `world.state.dudukMiras` (henüz mekaniği yok). · `etki.pitircik_gordu`, `pitircikSonrasi`.
- **T-7** Sisli Koru +2 oda (Derinlik, Sınama Taşı); üçüncüsü dolgu olacağı için yok.
- **T-8** Gizli oda Bekçi Zulası barut testisiyle açılır (çatlak duvar; Mete çağrı noktası yok). · `koy.js > zula`, kapı `kenar_tepe_C`.
- **T-9** Kayıt feneri ışığında bağışlama payı 92 → 120 px; ilk sisli fenere yakın (sütun 10). Neden: vuruşla itilen sisli ışıktan çıkıyordu (oynanış testi buldu). · `Dilim.kayitIsigi`.
- **T-10** Lider seçimi: yazılmamış üç lider "kilitli" görünür, seçilemez (Secenek'e `kilitli`). · `ORMAN.dilim.liderSor`, `Secenek.sec`.
- **T-11** Teknik: bilinçli çıkmaz odalar `cikmaz: true`; kapılı açıklıklar (R, C) bağlantı sayılır; "her odanın dibinden dönülür" ölçütü.

## PHASE 5.1 TAMAMLAMA PLANI (otomatik çalışma, 2026-12-22, ikinci tur)

| Adım | Plan | Durum |
|---|---|---|
| 1 | Görsel: sis bandı ve ışık katmanında dithering yalnız geçişte (kafes kalktı); evlere dolu çatı, kiremit, saçak, baca, kapı; meydana arka ev sırası, tezgâhlar, kalabalık (tören sonrası devrik/boş); Merve ayrı çocuk çizimi (12x24, aynı piksel ölçeği); kule iskelesi; bütün odalar pafta hâlinde gözden geçirildi (`test/cikti/pafta_odalar.png`) | bitti |
| 2 | Eksik odalar: Kenar Meşesi (tırmanış, manzara, Saray dürbünü), Bekçi Zulası (gizli; çatlak duvar, barut testisi; can kabı), Oduncu Yamacı (savaş; Pıtırcık'ın ikinci sahnesi), Kütük Deposu (ödüllü meydan okuma: yağ ve barut), Koru Derinliği (pusu; Saray muhafızının kayıt defteri), Sınama Taşı (ödüllü meydan okuma: can kabı). Sisli Koru'ya üçüncü oda eklenmedi (dolgu olurdu). Bilinçli çıkmazlar veride `cikmaz: true` | bitti |
| 3 | Pıtırcık'ın ölümü (Saray'ın mektubu; üç sonuç; kalıcı iz) ve lider seçiminde kilitli kahramanlar | bitti (`5a095a7`, `28a145f`) |
| 4 | Baştan sona gerçek tuş olaylı test; diyalog okuması | bitti (`54fdf40`) |

## OTOMATİK ÇALIŞMA RAPORU (Phase 5.1: dikey dilim; 2026-12-22)

Gözetimsiz çalışıldı. Phase 5.1 bitince durdum; **5.2'ye geçilmedi.** Her adım ayrı commit, `yeniden-tasarim`'e push edildi; `main`'e dokunulmadı.
pixellab/elevenlabs kullanılmadı (bütün görseller kodla çizim, bütün sesler Web Audio). Phase 2, 3 ve 4 hâlâ **kullanıcı onayı bekliyor.**

### 1. Yapılanlar

| Adım | Ne | Commit |
|---|---|---|
| 0 | Kökteki eski belgeler `yedek/2026-12-22_kok_eski_belgeler/`'e (commit edilmedi; yedek/ git dışı). **Komedi yok**: NARRATIVE'de %20 mizah kaldırıldı (%60 gerilim-gizem / %30 dostluk / %10 yas-sessizlik), tuhaf sonlar ironik-trajik, Eşref'in "teorik olarak" kalıbı ve espri satırları ciddi satırlara çevrildi, GDD ve sütunlar düzeltildi | `0670f0f` |
| 1 | **Görsel kalite** örnek sahne seviyesine: gökyüzü gece→sis, uzak ağaçlar sis rampasında okunur taç kümeleri, karakter boyunda dithering'li **sis bandı** (koyu figür + açık sis), karartma katmanı hafifledi + vinyet, dokulu ağaç gövdeleri (orta plan + odada bir dev gövde, Kayın Dibi'nde yıldız oyması), aydınlık toprak ve taşlar, dal kenarında açık dudak, ön plan yaprak silüetleri, parçacıklar (zerre, yaprak, fener kıvılcımı), büyük fener ışık havuzu. **Arayüz:** telsiz kutusu artık "akçe · merhem" satırının altında; Defter sayacı araç kutularının altında; kontrol ipucu ekrandan taşıyordu (iki satır oldu); akçe satırı HUD kutusunun içinde. Karşılaştırma: `test/cikti/karsilastirma_kenar.png` | `cfe5619` |
| 2 | **İçerik** (aşağıda ayrıntı) | `49dec1e` |
| 3 | **Ses ve cila:** kodla ortam (orman: rüzgâr, yaprak, baykuş, dal; sisli; ağaç içi: dron, damla; yuva: fısıltı), köyde şenlik mırıltısı ve **müzik kutusu** (tören sonrası akordu bozuk parçalar), taş kırılınca 5 sn **sessizlik**, **Ninni teması** (dron + ninni ezgisi), bölge geçişinde hışırtı, menüde susar. **Öğretici ipuçları** (bir kez, telsiz kutusunda): kayıt feneri, savaş, sersem sisli, merhem, harita, fener | `a6ddd6e` + son commit |

**İçerik (WORLD > 8 sırasıyla):**
1. **Önsöz (Pırıltı Köyü, 4 oda):** Şenlik Kulesi, Şenlik Meydanı, Köy Yolu, Melisa'nın Bahçesi. Yeni yolculuk meydanda başlar: dörtlünün şenlik konuşması
   (on bir yıllık çentikler, Kova Nine'nin dört kişilik sofrası), **lider seçimi**, kulede **Göko'nun kişisel açılışı** (babasının planörü; Merve'nin
   "DOĞAN AMCA" çizimi), **tören**: Kont taşı kaldırır, taş dört parçaya bölünür, ışık söner, sis yükselir, **Merve kaybolur** (Eftu "kürsüden uzaklaşalım",
   Mete karanlıkta adını duyar, Eşref'in ölçeri ters döner: üç sırrın ilk tohumu). Tören bitmeden ormana gidilmez. Köy sonra karanlık ve sisli.
2. **Orman Kenarı:** köyden yürünerek girilir; dörtlünün ayrılış sahnesi; kayıt fenerinin yanında **ilk sisli**: fener yokken bile **kayıt fenerinin
   ışığında ↑ basılı** tutarak bağışlanır (yağ harcamaz). Bitir/Bağışla öğretimi.
3. **Oduncu Kampı:** balta, sarmaşık kapısı (önceden vardı), **Pıtırcık** (posta çırağı) ve **Yedi Kuzen** görevi: kuzenler ormandaki oduncu sislileri
   (Kenar, Kamp ×2, Sisli Geçit, Sisli Koru ×2, Eşik). Dördü bağışlanırsa Pıtırcık köye döner; dördü öldürülürse sise yürür, çantası kalır; çantadaki
   **son mektup** tuhaf son "Teslim Edilemedi"yi açar.
4. **Fener Kulübesi:** Bekçi Feneri ve G. mektubu (önceden vardı); **fenerle görünen dize** (gizli katman).
5. **Kayın Gövdesi / Kayın Dibi:** dize, **Fısıltı Ağacı** (bildiğin bir sır karşılığı unuttuğun bir dize; sır Tolga'ya satılmış gibi yayılır),
   **Tarikat öncüsü Selim** ve taşın orman parçası: bırak / zorla al / bir şişe yağla al / "Ninni'yi size bırakırım" sözü (bozulursa Tarikat -25).
   Öncüyle konuşunca **Mete'nin ilk Tarikat sofrası** (telsiz: "Bir tas çorba verdiler. Bir şey sormadılar."; Mete kırılma +3).
6. **Sisli Koru (isteğe bağlı):** Kayın Gövdesi'nin sağ duvarındaki yarıktan; dikenli meydan okuma (fenerle kolay), iki kuzen, **Doğan'ın enkazı**
   (kurşun deliği; Göko telsizde Mete'ye "eski bir enkaz" der, Mete susar), **üç unutulmuş ad** (Hamdi, Necla, İlyas), dize.
7. **Ninni Ana:** Sisli Geçit'in dibinden (Mete'nin "orada biri adını sayıyor" dediği yer) **Ninninin Eşiği** (kayıt feneri, dize) ve **Yuva**.
   Merve beşikte uyuyor. Çözümler: **dört dize** (uyutur, öldürmeden), **"Ayaz."** (hatırlatır), **Tarikat'ın mumu** (teslim), ya da **dövüş**:
   üç saldırı (kol savurma, iki yana sis dalgası, tavandan düşen beşikler; hepsinin ≥26 karelik uyarısı ve kırmızı işareti), toparlanırken açık,
   yarı canda hızlanır; canı bitince ölmez, **yıkılır**: öldürmeden çözümler hâlâ açık ya da **Bitir**.
8. **Köye dönüş:** hangi yoldan olursa olsun Merve uyanır, **Kök Yolu** kestirmesi açılır (kök perdesi; köy bahçesindeki kuyunun kapağı aşağıdan).
   Bahçede Melisa ve Merve; seçimlerin sonucu köyde: yanan pencereler (bağışlanan sisliler + verilen yağ), mezarlıkta yeni taşlar (öldürülenler),
   Pıtırcık, Ninni'nin akıbeti, parçanın kimde olduğu. "Birinci Perde · Son".
- **"Sonra dönerim" noktaları (3):** Kayın Dibi'nde Saray mühürlü **demir kapı** (Mağara), Fener Kulübesi'nde **kopmuş teleferik halatı** (Rüzgâr Tüyü),
  Sisli Koru'da **kristal damar** (Yankı Çanı).
- Tek kahraman kuralı korundu: arkadaşlar önsözde ve ara sahnelerde görünür, ormanda telsiz/kamp/ara sahneyle.

### 2. Kalanlar ve sınırlar (dürüst liste)

- **Elle oynanmadı.** Akış, erişim, boss ve bütün çözümler betikle sınandı; his, zorluk, okunabilirlik ve süre senin denemeni bekliyor.
- **Süre (35-50 dk) ölçülmedi, tahmin:** önsöz ~6 dk, Kenar+Kamp ~13, Kayın+Kulübe+Kovuk ~9, Sisli Geçit ~5, Ninni ~7, dönüş ~4 → ana yol ~45 dk;
  isteğe bağlı (Sisli Koru, Mum Sofrası, Kuzey Yolu) +10-15 dk. Okuma hızına çok bağlı.
- **Oda sayıları WORLD > 8'in gerisinde:** Orman Kenarı 1 (hedef 3), Oduncu Kampı 1 (3), Sisli Koru 1 (4); köy 4 ✓, Ninni 2 ✓, Kayın 3 + Kovuk ✓.
  İçerik odalara yoğunlaştırıldı; eksik odalar 5.1 onayından sonra eklenebilir.
- **Ses başsız tarayıcıda duyulamadı:** yalnız hatasız çalıştığı ve bölgeye göre doğru katmanın seçildiği sınandı. Ses düzeyleri tahmin.
- Merve, aynı iskeletin %72 küçültülmüş hâli (piksel ölçeği farklı görünür); Phase 6'da ayrı çocuk çizimi önerilir. Portre yok (Phase 6).
- "Sonra dönerim" noktaları haritada simgeyle gösterilmiyor (yalnız yerinde not). Mete'nin Tarikat sofrası telsizle, ayrı ara sahne değil.
- Ninni boss'u kodla çizildi (yırtık örtü, yüzsüz başlık; 4 kare sallanma); ayrı ölüm/uyku animasyonu yok (soluyor).

### 3. Testler

`node test/run.mjs` → **GEÇTİ** (konsol hatası 0). Yeni **dilim** takımı **68/68**: önsöz akışı (lider, bariyer, kule, tören, karanlık, Merve kayıp, kenar açılışı),
kayıt ışığında bağışlama (fenersiz, yağ harcamadan, ↑ kayda dönmeden), kuzenler (4 kurtarılınca / 4 ölünce, son mektup), dizeler (fenerle görünen dahil),
Fısıltı Ağacı, enkaz sahnesi ve Mete'nin susması, üç ad, sonra noktaları, Ninni'nin dize yolu, kestirme ve kuyu kapağı, dönüş sonuçları, boss (üç saldırı,
uyarı ≥26 kare, toparlanırken açık, 2. evre, yıkılır-ölmez, Bitir), parça yolları ve sözün bozulması, ses seçimi, ipuçları, yeni nesnelere erişim.
Uyarlanan eski ölçütler (bilerek): oda sayısı 6-8 → 14-24; çıkmaz oda toleransı 2 → 4 (Kule, Sisli Koru, Mum Sofrası); kapı ardındaki odalar (Ninni, Kök Yolu)
kapı açıkken erişilir; açılış sahnesi artık törenden sonra Orman Kenarı'nda; Ninni'nin yeri Kovuk → Yuva. dunya 94/94, kisi 50/50, ihanet 66/66, ihsim 6884/6884.
FPS: en kötü p95 5,5 ms (bütçe 16,7). Ekran görüntüleri `test/cikti/`: `1xx_oda_*` (19 oda), `50_onsoz`, `51_toren_tas_kirilir`, `52_ninni_boss`, `53_koy_sonra`, `20_harita`.

### 4. Nasıl denenir

`index.html` → **Yolculuk** → **boş bir yuva** (eski kaydını korumak için 2. ya da 3. yuva). Eski kayıtlar ormanda kaldığı yerden açılır (önsöz yaşanmış sayılır).
1. Meydanda dörtlü; Melisa "kim başınızda?" → Göko. Direği (↑) incele. **Batıya** git, kuleye tırman; tepede Göko'nun sahnesi.
2. Meydana dön: tören. Sonra **doğuya**, bahçeden ormana. Kenarda kayıt fenerinin yanındaki sisliyi sersemlet, ışığın içinde **↑ basılı** tut.
3. Kampta **Pıtırcık** (girişte). Kayın Dibi'nde **Öncü Selim** (parça). Kayın Gövdesi'nde **Fısıltı Ağacı** ve dize; sağ duvardaki **yarık** → Sisli Koru.
4. Fener Kulübesi'nde feneri al; dizeyi fenerle oku. Sisli Geçit'te Mete'nin duvarı → duvarın ardındaki **yarıktan aşağı**: Eşik (kaydet) → Yuva.
5. Ninni Ana'yla konuş (↑): dört dizen varsa "Ninniyi söyle"; yoksa "Merve'yi geri ver" (dövüş). Batıdaki kök perdesi açılır → Kök Yolu → kuyu kolu → köy.
İki ayrı yuvada iki farklı yol (öldürmeden / Bitir; kuzenleri bağışla / öldür) köyde farkı gösterir. Esc > Defter > Görevler/Seçimler/Unutulanlar.

### 5. Benden beklenenler

- "DÖNÜNCE ONAYLANACAKLAR" > Phase 5.1 kararlarını onayla ya da değiştir (özellikle **P5-10 Merve'nin 1. perdede bulunması**, **P5-9 Pıtırcık'ın insan
  olması**, **P5-4 lider seçiminin gösterimi**, **P5-12 dize metinleri**).
- Dilimi baştan sona oyna; süreyi, zorluğu (boss), okunabilirliği (karanlık odalar, ağaç içi), ses düzeyini not et.
- Onaylarsan sıradaki: eksik odalar (Kenar ve Kamp'a ikişer oda, Sisli Koru'ya meydan okuma odaları) ya da doğrudan Phase 5.2.

## OTOMATİK KARARLAR (Phase 5.1)

Her satır: karar · neden · geri alma yolu.
- **P5-1** Komedi yok: ton oranı %60 gerilim-gizem / %30 dostluk / %10 yas-sessizlik; tuhaf sonlar ironik-trajik ("Son Lokma" yeniden yazıldı, "Peruk" → "Maske").
  Neden: kullanıcı kararı. · NARRATIVE > 1, 7; `git revert 0670f0f`.
- **P5-2** Görsel: karartma katmanı `0.05 + karanlık×0.4` (dış), `0.06 + karanlık×0.36` (iç) + vinyet; sis bandı odanın zeminine bağlı; her açık odada bir dev
  gövde (veride `devGovde: false` ile kapanır). Neden: örnek sahnenin ortam ışığı. · `Dunya.draw`, `Sanat.arka`.
- **P5-3** Önsöz köyü Orman Kenarı'nın batısında 4 oda; yeni yolculuk meydanda başlar; eski kayıtlarda önsöz yaşanmış sayılır. · `koy.js`, `ORMAN.baslangic`, `Dilim.baslat`.
- **P5-4** Lider seçimi dört seçenekle gösterilir; yalnız Göko yolu yazılı, diğerleri kısa bir satırla Göko'ya bırakır (Phase 7b). · `ORMAN.dilim.liderSor`.
- **P5-5** Tören bitmeden ormana gidilmez (bahçede yumuşak bariyer). · `Dilim.adim`.
- **P5-6** Göko'nun açılışı kulede; Merve "DOĞAN AMCA" çizimini verir (Merve unutulanı görür). · `ORMAN.dilim.kule`.
- **P5-7** Törende üç sır tohumu: Eftu kürsüden uzaklaşmak ister, Mete adını duyar, Eşref'in ölçeri ters döner. · `ORMAN.dilim.toren`.
- **P5-8** Kayıt fenerinin ışığında, fener yokken ↑ basılı Bağışla (yağsız); ilk sisli Kenar'daki kayıt fenerinin yanında. Neden: Bağışla öğretimi fenerden önce
  gelmeli. · `Savas.merhamet` (`isik`), `orman.js` kenar dusman.
- **P5-9** Pıtırcık postacı kirpi değil, 17 yaşında posta çırağı (insan): sevimli hayvan tona aykırı. Yedi kuzen = oduncu sislileri. · `kisi_veri.js > pitircik`, `KUZENLER`.
- **P5-10** **Merve 1. perdenin sonunda Ninni Ana'nın yuvasında bulunur** ve köye döner (haritalar onun). Neden: beyin fırtınası "Ninni Ana Merve'yi korur";
  boss'a duygusal hedef. Bundan sonra ana itki parçalar ve dörtlünün kırılması. Seçenek B: yuvada yalnız Merve'nin çizimleri bulunur, Merve kayıp kalır. · `ORMAN.dilim.merveUyanir`, `Dilim.ninniCozuldu`.
- **P5-11** Ninni Ana Kovuk'tan Sisli Geçit'in altındaki Yuva'ya taşındı; dört çözüm (dize, Ayaz, mum, dövüş → Bitir); canı bitince ölmez, yıkılır. · `NinniBoss`, `ninniKarar`.
- **P5-12** Dört dize metni (özgün) ve yerleri: Kayın Gövdesi, Fener Kulübesi (fenerle), Sisli Koru, Eşik. Fısıltı Ağacı bir sır karşılığı bir dize verir. · `ORMAN.dilim.dizeler`, `Dilim.agac`.
- **P5-13** Orman parçası Tarikat öncüsü Selim'de (yeni NPC, Kayın Dibi): bırak +10 / zorla -30 / yağ -10 / Ninni sözü (bozulursa -25). · `kisi_veri.js > oncu`.
- **P5-14** Mete'nin ilk Tarikat sofrası telsizle (öncüyle konuşunca), Mete kırılma +3. · `HIKAYE_VERI.tepki.mete_sofra`, `etki.oncu_gordu`.
- **P5-15** Doğan'ın enkazı Sisli Koru'da (isteğe bağlı); Göko sırrı saklar, Mete susar. Girişi Kayın Gövdesi'nin sağ duvarındaki yarık (zincirsiz). · `ORMAN.dilim.enkaz`.
- **P5-16** Üç "sonra dönerim" noktası (demir kapı, kopmuş halat, kristal damar); şimdilik yalnız işaret ve not. · `ORMAN.dilim.sonra`.
- **P5-17** Kestirme: Kök Yolu (Ninni çözülünce kök perdesi açılır) → bahçedeki kuyu (kol aşağıdan). · `koy.js > kok_yolu`, kapı `ninni_yuva_R`.
- **P5-18** Dönüş sahnesi sonuçları özetler; perde sayacı ilerletilmedi (5.2'de). · `Dilim.donus`.
- **P5-19** Ninni boss değerleri: can 30, denge 9, uyarı kol 28 / dalga 34 / beşik 46 kare (2. evrede en az 24), toparlanma 46. · `his_ayar.js > DUSMAN.ninni`.
- **P5-20** Ses: ortam katmanları ve müzik kutusu; Ninni teması; taş kırılınca sessizlik. · `ses.js > ORTAM, MOTIF, tema, sus`.
- **P5-21** Öğretici ipuçları telsiz kutusunda, her biri bir kez. · `Dilim.ipuclari`.
- **P5-22** Çocuk figürü küçültmeyle (Merve %72); Phase 6'da ayrı çizim. · `Figur.TIP.merve.olcek`.
- **P5-23** Teknik: `Kisi` durumlarında `gizli` bayrağı (öldürülen NPC görünmez, izi kalır); `Dilim` kancaları Dunya'da `typeof Dilim` ile korunur (dosya
  çıkarılırsa oyun Phase 4 gibi çalışır).
- **P5-24** Geçici adlar: Melisa (belgeden), Öncü Selim, Hamdi, Necla, İlyas.

## PHASE 5.1 ÇALIŞMA PLANI (otomatik çalışma, 2026-12-22)

| Adım | Plan | Durum |
|---|---|---|
| 0 | Kökteki eski belgeler yedeğe; komedi yok kararı belgelere ve metinlere | bitti (`0670f0f`) |
| 1 | Görsel kalite: gökyüzü ve uzak ağaçlar sis rampasında (okunur silüet), karakter boyunda sis bandı, karartma katmanı hafifler, dokulu orta plan gövdeleri, aydınlık toprak ve yosun kenarı, ön plan silüeti, parçacıklar (toz, ateş böceği, yaprak, sis tutamı); arayüz çakışması (telsiz kutusu ↔ akçe satırı, Defter sayacı ↔ araç kutuları); önce Orman Kenarı, örnekle yan yana | bitti (karşılaştırma: `test/cikti/karsilastirma_kenar.png`) |
| 2 | İçerik (WORLD > 8 sırasıyla): önsöz köyü, orman kenarı öğretimi, kamp, fener kulübesi, Kayın, Sisli Koru, Ninni boss'u, köye dönüş | bitti (`49dec1e`) |
| 3 | Ses ve cila: ortam sesi, boss teması, geçişler, öğretici ipuçları | bitti (`a6ddd6e` + düzeltme) |

## DÖNÜNCE ONAYLANACAKLAR

Her satır: karar · geri alma/değiştirme yolu. "Onaylıyorum" ya da "şunu değiştir" demen yeterli. (Phase 5.3 sonunda güncellendi.)

**Phase 5.3 (ayrıntı: "OTOMATİK KARARLAR (sağlamlaştırma + 5.3)" S-26…S-45):**
- S-44 · Kova Nine açlıktan ölebilir (yağ ve ekmek yoksa, parça Tarikat'a ya da Saray'a verilmezse) · `aclik.js`. Önerim: kalsın
- S-36 · Gece'nin asıl adı Yusuf; Ömer kardeşi; Kayıkçı baskın askerlerini taşımış, dalgıç Harun onun oğlu · `fener_hikaye.js`, `fener_gorev.js`
- S-40 · Mete'nin ihaneti oynanır; ihanet ederse köy tok ama unutmuş olur · `mete_ihanet.js`, `aclik.js`
- S-42 · Muhtar'ın dövüşsüz çözümü onun kendi adını bulmak; herhangi bir yalan yetmez · `muhtar.js`
- S-37/38 · Kör Fitil'in kalıcı bedeli (yağ tavanı 60); satılan anı Defter'den silinir · `HIKAYE_AYAR.fener`
- S-43 · Kovalamacada yakalanmanın bedeli: merhem, yağ, akçe ya da can · `FENER_AYAR.huzme`
- S-26 · Boss'ların ağır silaha direnci (bütün boss'ları etkiler) · `his_ayar.js`
- S-45 · 2. perde düzeltmeleri: Ölülerin Eşiği çukuru, Garnizon Kapısı'nın dört yolu · `mete_esik.js`, `magara_kisi.js`

**Derinlik turu + Phase 5.2 (ayrıntı: "OTOMATİK KARARLAR (derinlik turu + 5.2)" D-1…D-44):**
- D-13 · Göko'nun ana silahı değişir (5 silah); arkadaşlar imza silahında · `js/dunya/silah.js`, GDD 5.2
- D-14 · Çatallı yükseltme öne alındı (ROADMAP 7.1) · `SILAH.*.catal`
- D-5/6/7 · Karşılama V/H, kıl payı ağır çekim, erişilebilirlik ayarları · `HIS_AYAR.karsila/kilPayi`, `UI.opts`
- D-19/20 · Orman'ın 4 yeni düşmanı ve Ayı İni · `dusman2.js`, `arena.js`
- D-24/25 · 5 yeni görev, 4 eski görev derinleşti · `gorev_ek.js`
- D-27/28/29/30 · Üç aşamalı sonuç, Pıtırcık kararının ağırlaşması, süreli kararlar, sözler · `karar.js`
- D-31 · T-5: "Aynı gece." güven ≥ 45 · `HIKAYE_AYAR.karar`
- D-32…35 · İlişkiler, taraf tutma, köylüler · `iliski_ek.js`
- D-36/37 · Mağara: 20 oda, gerçek karanlık · `magara_veri.js`, `MAGARA_AYAR`
- D-39/40/41 · Mağara düşmanları, kişiler, 7 görev, 1. perde kancaları · `dusman3.js`, `magara_kisi.js`
- D-42/43/44 · Duman, büyük seçim, köye dönüş · `magara_son.js`
- **Derinlik turu ve Phase 5.2: bitti, kullanıcı onayı bekliyor. 5.3'e geçilmedi.**

**Phase 5.1 tamamlama (ayrıntı: "OTOMATİK KARARLAR (Phase 5.1 tamamlama)" T-1…T-11):**
- T-1 · Pıtırcık'ın mektubu: yazar G., Saray'ın "UNUTUN" yaprağı (seçenek: yazar Doğan) · `ORMAN.dilim.olum`
- T-3 · Üç sürüm eşiği (4 bağış / 4 ölüm / arada) · `Dilim.pitircikSonu`
- T-4 · Göko'nun kararı ve itibar etkileri · `etki['secim:pitircik_hesap=…']`
- T-5 · Eftu'nun "Aynı gece." ipucu ve kırılma +10 · `tepki.pitircik_eftu`
- T-7/8 · Sisli Koru +2; gizli oda barutla · `koy.js`
- T-9 · Bağışlama ışık payı 120 px · `Dilim.kayitIsigi`
- P5-10 onaylandı (Merve bulunur). P5-9 ve P5-4 senin kararınla değişti (Pıtırcık ölür; liderler kilitli).

**Phase 5.1 (dikey dilim; ayrıntı yukarıda "OTOMATİK KARARLAR (Phase 5.1)" P5-1…P5-24):**
- P5-10 · Merve 1. perdenin sonunda bulunur · **onaylandı**
- P5-9 · **değişti:** Pıtırcık insan ve her oynayışta ölür (bkz. T-1…T-6)
- P5-4 · **değişti:** yazılmamış liderler kilitli (T-10)
- P5-12 · Dört ninni dizesinin metni ve yerleri; Fısıltı Ağacı sır karşılığı dize verir · `ORMAN.dilim.dizeler`
- P5-11 · Ninni'nin dört çözümü; canı bitince ölmez, yıkılır · `NinniBoss`
- P5-13/14 · Orman parçası dört yol; Mete'nin Tarikat sofrası telsizle · `kisi_veri.js > oncu`
- P5-8 · Kayıt fenerinin ışığında fenersiz Bağışla · `Savas.merhamet`
- P5-6/7 · Kule sahnesi ve tören satırları (üç sır tohumu) · `koy.js`
- P5-1 · Komedi yok: ton oranı ve tuhaf sonlar · NARRATIVE > 1, 7
- P5-2 · Görsel değerler (karartma, sis bandı, dev gövde) · `Dunya.draw`, `Sanat.arka`
- P5-19/20 · Boss sayıları, ses düzeyleri · `his_ayar.js`, `ses.js`
- **Phase 5.1 (tamamlama dahil): bitti, kullanıcı onayı bekliyor. Phase 2, 3, 4: hâlâ kullanıcı onayı bekliyor.**

**Phase 2 ve 3 (önceki otomatik çalışma; ayrıntı aşağıda "ÖNEMLİ KARARLAR" A-K):**
- A · Dörtlü açılışta bilerek ayrılır · `ORMAN.sahneler.acilis`
- B · Mete'nin noktası telsiz çağrı noktası ("Orada biri adını sayıyor") · `ORMAN.sahneler.meteDuvar`
- C · Eşref kampta Eftu'nun paketine ima eder; Eftu Kuzey Yolu'nda Göko'ya yalan söyler · `ORMAN.kamp`, `ORMAN.kisaBolumler`
- D · Ekip hamlesi kaldırıldı · GDD > 5.2
- E · Göko'nun görünüşü (kömür ceket, kehribar atkı, çatlak gözlük, kında pala) · `Figur.TIP.goko`
- F · Üç orman düşmanı (yüzsüz Sisli Oduncu, Yaprak Pusucu, Saray Muhafızı) · odaların `dusman` listeleri
- G · Bağışlanan sislinin tek cümlesi, köyde pencere yanar · `ORMAN.metin.bagislandi`
- H · Ölünce son kayıt fenerinde uyanış, ceza yok · `Dunya.dirilt`
- I · Vuruş hissi (duraklama 3/6, kırmızı uyarı parıltısı) · `SALDIRI`, `DUSMAN`
- J · Tuş düzeni Z/X/C/A/S/Q · `KEYMAP`, `Dunya.girdiOku`
- K · Silah başına Web Audio sesi, müzik yok · `js/dunya/ses.js`
- Phase 2 ve Phase 3: **bitti, kullanıcı onayı bekliyor.**

- Phase 2 ve Phase 3: **bitti, kullanıcı onayı bekliyor.** (yukarıdaki satır)

**Phase 4 (ayrıntı: aşağıda "OTOMATİK KARARLAR (Phase 4)" P4-1…P4-30):**
- P4-20 · İhanet sebepleri/hedefleri, eşik 70, hainin son telsiz konuşmaları · `OMURGA.sebep`, `HIKAYE_VERI.ihanetSahne`, `HIKAYE_AYAR.kirilma`
- P4-21 · Dönen arkadaşın liderle güveni ömür boyu en çok 20 · `donusBagTavani`
- P4-22 · Perde baskıları ve grubun çekimi (ör. Mete'ye köye 3 şişe yağ verilmezse 3. perdede +18) · `OMURGA.baski/cekim`
- P4-23 · Sahte ihanetin kurbanı en sadık arkadaş; suçlarsan "oyuncu hain" · `Ihanet.sahteKontrol/sahteCoz`
- P4-27 · **Ninni ikilemi** (Ninni Ana = Gülsüm, oğlu Ayaz otuz yıl önce Saray mutfağına alındı; teslim → Ninni ve Sisten Dönen ölür, Tarikat ormanı tutar;
  hatırlat → Saray'ın suçuna tanık, Tarikat çekilir, Eftu "Saray'ın mutfağı" der) · `HIKAYE_VERI.ninniKarar`, `gorev.ninni`
- P4-9 · Eftu yüzleşmesi: el izini gördüysen Eftu paketi kısmen erken itiraf eder · `tepki.kamp_eftu`
- P4-10 · Mete'nin kampı: köy açlığı, Tarikat ekmeği; söz / uzak dur / al · `tepki.kamp_mete`
- P4-24 · Göko'nun Orman ayartması: teslim olan muhafızdan Duman'ın adı, "babamın hesabı" · `ORMAN.metin.muhafizKonusur`
- P4-5 · Teslim olmuş askeri öldürmek Göko–Mete güvenini kalıcı 45'e kilitler · `etki.muhafiz_infaz`
- P4-18 · Sır satmak (Eftu'nun paketini Tolga'ya: Eftu duyar, güven kalıcı 15) · `HIKAYE_VERI.sirlar`
- P4-17 · Fener yağı şişe olarak; üç kullanım (kendin / köy / kanıt) · `Ekonomi`
- P4-29 · Altı sonun koşulları ve önceliği · `Son`, `Parca`
- P4-26 · Miras eşyaları ve yas telsizleri · `HIKAYE_VERI.miras`
- P4-11, P4-13 · Orman'ın 6 NPC'si (adlar geçici) ve yeni isteğe bağlı oda Mum Sofrası (Tarikat'ın grup kapısının ardında) · `kisi_veri.js`, `ORMAN.odalar.mum_sofrasi`
- P4-14 · Saray'a yakınsan muhafızlar saldırmaz · `Itibar.barisci`
- P4-8 · Kırılma işaretleri (geç/kesik cevap, susma, boş yatak; bar yok) · `Telsiz.hazirla`, `HIKAYE_AYAR.kirilma.bantlar`
- P4-30 · Eski oyun silinmedi, "Eski oyun (arşiv)" altına alındı; yeni başlık ve "Yolculuk" · `dunya.js` sonu
- P4-25 · Teslim olan muhafızda ↑ artık seçim açar (Phase 3 testi uyarlandı)
- Teknik: P4-1 (tepki havuzu yeni çalışma zamanında), P4-2/3 (gönderme güvencesi, grup), P4-6/7 (başlangıç bağları), P4-12, P4-15, P4-16, P4-19, P4-28
- **Phase 4: bitti, kullanıcı onayı bekliyor.** His değerleri (hareket, vuruş, düşman, tuşlar) Phase 4'te değişmedi; `HIKAYE_AYAR` yalnız anlatı/ekonomi sayılarını tutar.

## HİS TURU 1 (2026-12-15; kullanıcının prototip notları)

Bütün sayılar tek dosyada: `js/dunya/his_ayar.js` (`HIS_AYAR`, `SALDIRI`, `MERMI`, `ARAC`, `DUSMAN`). Tasarım: GDD > 3.1 Oyun tarzları.

**1. Kalkanlı muhafız artık "imkânsız duvar" değil** (birden çok yol):

| Yol | Değer |
|---|---|
| Gard: önden tutulan her vuruş gardı düşürür; bitince gardı açılır (sendeler, kalkan tutmaz) | gard 4 · açık 75 kare · pala 1, üçlü kesiğin sonu 2, Mete hücumu 3, şarjlı yarma hepsi |
| Saldırısından sonra toparlanırken kalkan iner | toparlanma 26 → 40 kare; uyarı 20 → 22 |
| Ağır zırh: arkasına geçene geç döner (kaçış, Gölge Adımı) | dönüş 30 kare; kovalama 0,95 → 0,85 |
| Kalkanı söker (kalıcı): kuburluk, testi, Mete'nin balyozu, Eşref'in delici cıvatası | kuburluk/testi hasar 4, denge 8 |
| Diğer: zincir kalkanı çeker; pike (yukarıdan) ve şok dalgası kalkana takılmaz; kapan sabitler | |

**2. Menzil** (~%40 uzun, kutular daha yüksek; duraklama ve sarsıntı aynı): yan kesik 30 → 42 px, ağır yarma 40 → 56, yukarı 30 → 40,
havada 26 → 34, pike 42 → 46, hançer 20 → 30, balyoz 34 → 48. Kesik yayları da büyüdü.

**3. Can ve iyileşme:** Göko 3 → 6 (can kabıyla artar), Eftu 2 → 4, Mete 4 → 8, Eşref 3 → 5. Kayıt feneri tam doldurur (değişmedi).
Merhem: 3 tane, ↓ basılı 40 kare (dururken) = +2 can; fenerde ve fenerde uyanınca dolar (kayıtta `world.merhem`; eski kayıtlar dolu başlar).
Ardıç tanesi (+1): bağışlanan köylü bırakır; öldürülenden %30, üç öldürmede bir garanti. Karışım gerekçesi: fener güvenli nokta, merhem
sınırlı ve riskli (sürerken açıksın), tane savaşın içinde küçük bir nefes; merhametin de küçük bir karşılığı olur.

**4. Kahramanların oyun tarzı** (ayrıntı GDD > 3.1):
- **Göko:** üçlü kesik (yan → ters → ağır bitirici, pencere 14 kare), kaçışın içinde X atılma kesiği; şarjlı yarma, pike, fener, zincir, barut, efsun.
- **Eftu (baştan):** arkadan/açıktakine kritik ×3; fark edilmeden arkadan suikast (insanı ve yabanı indirir, sisliyi sersemletir, boss'a 12 hasar);
  C = Gölge Adımı (atılma + 75 kare görünmezlik, bekleme 120); sessiz (görülme menzili %70, ses %40). Atılma 22 → 16 kare ama 5,4 → 5,6 hız.
- **Mete:** balyoz hasar 5 (eski "×2" hilesi kalktı), kalkanı söker, 52 px şok dalgası; yerde C zırhlı omuz hücumu; havada C çakılma
  (56 px çevreyi sersemletir); balyoz sallarken ve hücumda zırhlı (geri tepmez).
- **Eşref:** cıvata 2; X basılı 30 kare delici cıvata (4, kalkanı söker, iki düşman deler); yerde C kapan (30 px öne, en çok 2, 150 kare sabitler);
  ↑+C platform önüne iki karo yukarı (eskiden üç), havada C ayağının altına; zayıf nokta: açıktaki düşmana cıvata ×2, kalkan kayışını görür.
- **Kahraman denemeleri:** duraklatma menüsü > **Kahraman denemesi** (ya da Hikâye masası): Eftu · Kuzey Yolu, Mete · Değirmen Yolu (yeni oda),
  Eşref · Saray Deposu (yeni oda). Hikâyeye ve dünya durumuna yazılmaz, her seferinde baştan. Kuzey Yolu'na ateşte ısınan üçüncü bir muhafız
  (sırtı dönük: suikast dersi) eklendi.

**Testler:** yeni `his` takımı (41 ölçüt), `klavye` takımına gerçek tuşla ↓ merhem, C→X atılma kesiği, Eşref'in basılı X'i ve menüden deneme
(55 ölçüt). `node test/run.mjs` GEÇTİ.

**Onayına sunulan kararlar** (değiştirmek kolay; hepsi `his_ayar.js`'te):
- H1 · Eftu'nun sisliye suikastı öldürmez, sersemletir (Bitir/Bağışla seçimi kaybolmasın).
- H2 · Merhem tuşu ↓ basılı (yeni tuş eklemeden). İstersen ayrı bir tuş yapılır.
- H3 · Mete'nin kaçışı yok; yerinde zırhlı omuz hücumu var. Eşref'in yerdeki C'si kapan, platform ↑+C ya da havada.
- H4 · İlk X basışı hemen vurur, basılı kalınca şarj dolar (eskisi gibi); Eşref'in delicisi için X'i bir an daha uzun tut.
- H5 · Sandıklar henüz yok (dekor); iyileşme düşmandan ve bağışlamadan gelir.

**Yeniden denemen gerekenler:** muhafızla dövüş (gard, arkaya geçme, şarjlı yarma), vuruş menzili ve tokluğu, can ve merhem dengesi,
üç deneme bölümü (özellikle Eşref'in çukuru ve yüksek seti, Mete'nin duvarı), Eftu ile Kuzey Yolu'nun başındaki suikast.

## OTOMATİK ÇALIŞMA RAPORU (Phase 4; 2026-12-15)

Gözetimsiz çalışıldı. Phase 4 bitince durdum, Phase 5'e geçilmedi. Her adım ayrı commit, `yeniden-tasarim`'e push edildi; `main`'e dokunulmadı.
pixellab/elevenlabs kullanılmadı. Phase 3'ün his değerleri değiştirilmedi.

### 1. Yapılanlar

| ROADMAP | Durum | Commit |
|---|---|---|
| 4.2 Tepki havuzu (koşul dili, öncelik, tek seferlik, gönderme güvencesi) | bitti | `3f93605` |
| 4.3 İlişki boyutları (Güven/Korku/Borç, kalıcı bozulma, onarım) | bitti | `f2d5fc0` |
| Ara sahne, telsiz, kamp (seçim arayüzü, kırılma işaretleri, seçimli kamp konuşmaları) | bitti | `d5a0838` |
| 4.4 NPC veritabanı (durum değişimi, taşınma, ölüm, iz; 6 NPC) | bitti | `494034f` |
| 4.9 Grup itibarı (5 grup, Mum kapısı 4 yol, Mum Sofrası) | bitti | `2790ff1` |
| 4.8 Ekonomi (akçe, satıcılar, güç dengesi, yağın üç kullanımı, Tolga'nın Tezgâhı, sır satma) | bitti | `d0e27e3` |
| 4.10 Kırılma ve ihanet (pencereler, birden çok ihanet, dönüş/rakip/ölüm, sahte ihanet, çift ajan, ayartma) | bitti | `ecda4ef` |
| 4.10b İhanet simülasyonu | bitti | `fe63baf` |
| 4.10c Kapıların arkadaşsız yolu | bitti | `120036d` |
| 4.5 Akıbet ve miras eşyası | bitti | `b52d62b` |
| 4.6 Görev sistemi + Ninni ikilemi | bitti | `4d4b398` |
| 4.11 Parça sahipliği ve sonlar | bitti | `52fee93` |
| 4.7 Defter (seçim geçmişi, Unutulanlar Defteri, sonlar ekranı) | bitti | `2431512` |
| 4.1 Eski metinlerin emekliye ayrılması | bitti | `1d4e4d6` |
| 15 Dokunmatik düğmeler yeni eylemlere (isteğe bağlı) | bitti | `beecb0f` |
| Kod incelemesi (1 ajan, yalnız okuma): 10 bulgu, hepsi düzeltildi | bitti | son commit |

**Yapılamayan / sınırlar:** prototip **elle oynanmadı**; dokunmatik gerçek cihazda denenmedi; 2-6. perdeler yalnız bayrak düzeyinde (`OMURGA`), yani ihanet
pencereleri Orman'da gerçek oyunla değil **Hikâye masası**yla görülüyor; Ninni Ana'nın boss dövüşü, Merve ve köy Phase 5'te; eski `Play` kodu silinmedi (arşiv).

İnceleme bulguları (düzeltildi): teslim olmuş muhafız mermiyle/testiyle öldürülünce infaz sayılmıyordu; hiç görünmemiş NPC'nin izi çıkıyordu; boş yatak aynı
fenerdeki diğer kamp konuşmalarını kilitliyordu; yeni ilişki kilidi eskisini gevşetebiliyordu; ölü arkadaş akıbet çağrısıyla "dirilebiliyordu"; sahte ihanetin
kurbanı sonradan ölmüş olsa da suçlanabiliyordu; görev döngüsü kendi olaylarını kaçırabiliyordu; ayartma iki kez kabul edilebiliyordu; koşul dili rakam içeren
olay adlarını okuyamıyordu; `secim:` koşulu ilk kararı döndürüyordu (artık sonuncusunu).

### 2. Testler

`node test/run.mjs` → **GEÇTİ** (konsol hatası 0). Eski oyun: flow 4/4, mem 19/19, npc 25/25, rel 25/25, feas 8×4. Phase 2-3: kayit 36/36, dunya 91/91, savas 44/44.
Phase 4: **anlati 61/61** (tepki, ilişki, telsiz, kamp; 400 rastgele durumda 4300+ aday replik, gönderme hatası 0) · **kisi 50/50** (NPC, görev, Defter) ·
**grup 47/47** (itibar, kapı, ekonomi) · **ihanet 66/66** (ihanet, kapılar, akıbet, sonlar; 3000 durumluk son simülasyonunda altı sonun hepsi) ·
**ihsim: 6884 durum, 6884 geçti, 0 kaldı** (lider × hainler × zaman × akıbet × ittifak + sahte ihanet + çift ajan; ölçüt hataları kapı 0, konuşma 0, pencere 0,
sahte 0, son 0, çocuk 0; test kendisi de sınandı: kurallar kasıtlı bozulunca binlerce hata yakaladı) · **metin 10/10** · **statik 4/4**.
Ekran görüntüleri (git dışında) `test/cikti/`: `01_baslik` (yeni başlık), `27_secim_kamp`, `28_defter_gorevler`, `29_defter_secimler`, `29b_defter_sonlar`,
`44_durdur_menu`, oda görüntüleri `1x_oda_*` (Mum Sofrası dahil). Rapor `test/cikti/rapor.md`.

### 3. ÖNEMLİ KARARLAR

Hikâye/karakter/his: yukarıdaki "DÖNÜNCE ONAYLANACAKLAR > Phase 4" listesi (her biri tek satır + geri alma yeri); gerekçeler aşağıda P4-numarasıyla.
Teknik (kısa): yeni sistemler yalnız `js/dunya/`'da, eski kayıt alanlarına dokunmadan (`save.hikaye`) · ayarlar `hikaye_ayar.js`'te tek yerde · koşul dili tek
(`Anlati.kosul`) · omurga verisi (`omurga.js`) bütün oyunu bayrakla sınamak için · bulunan sonlar yuvalardan bağımsız anahtarda (`yildiz-tasi-v3-sonlar`) ·
eski oyunun `newGame`'i artık hikâye alanını silmiyor · iki Phase 2-3 testi bilinçli uyarlandı (erişilebilirlik: kapı ardındaki oda; teslim: seçim menüsü).

### 4. Oyunda nasıl denenir

`index.html` → **Yolculuk** → kayıt yuvası (boş yuva = yeni yolculuk; eski kaydı denemek istemezsen 2. ya da 3. yuva). Eski oyun: **Eski oyun (arşiv)**.
Esc → duraklatma menüsü: **Defter** (← → sayfalar) ve **Hikâye masası (prototip)**.
1. **Tepki ve ilişki:** Oduncu Kampı'nda bir sislinin dengesini kırıp **X ile bitir** → Mete telsizde "biri öldü mü?" der; bir sonrakini **fenerle bağışla** →
   "uyanmak gibi", Orman Kenarı'nda **Sisten Dönen** belirir. Muhafızı teslim ettir → ↑ → **Konuştur** → **Babamın hesabı** (ayartma + Mete'nin "o sen miydin?").
2. **Eftu yüzleşmesi:** kamptaki baltayı incele (el izi) → ateşin başındaki telsizle **Kuzey Yolu** → Orman Kenarı'nın feneri: Eftu bekliyor → 2. seçenek.
3. **Ninni ikilemi:** Fener Kulübesi'nden Kovuk'a düş, dipteki **Ninni Ana**yla konuş; Sisli Geçit'te (Mete'nin duvarından sonra değil, önce: geçidin başında)
   **Mum Bacı** mumu verir. *Teslim:* Ninni'nin yanında "Tarikat'ın mumunu yak". *Hatırlat:* bir **yağ şişesi** bul (Kayın Gövdesi'ndeki yatağın yanı ya da
   Fener Kulübesi), Oduncu Kampı'nda sandıkların yanındaki noktada **fener yanarken ↑ → uzun yak** (Saray'ın baskın defteri: Ayaz), sonra Ninni'ye **"Ayaz."**
   İki sonucu görmek için iki ayrı yuva kullan; Defter > Görevler/Seçimler/Unutulanlar farkı gösterir (Tolga'nın yeri, Sisten Dönen, Mum Bacı, Gülsüm adı, telsiz).
4. **Ekonomi:** Tolga (Orman Kenarı) → Tezgâha bak; Kova Nine'ye şişe ver (Mete'ye söz verdiysen "Sözü saydım"); kanıt bulunca Tolga'ya **sır sat**.
5. **Grup kapısı:** Mete'nin duvarından sonra geçidin sonundaki **mum kapısı**: dört yol (Tarikat dostu, 25 akçe, Gölge Efsunu, zorla) → Mum Sofrası.
6. **İhanet:** Esc → Hikâye masası → "Bir arkadaşın kırılmasını ayarla" → Eftu → **eşik** → "Perdeyi ilerlet" (4. perdeye kadar) → Eftu'nun son telsiz konuşması;
   sonra telsizi susar, kampı boş, Defter > Seçimler'de görünür. "Derdini çöz" → dönüş; "rakip yap" → kanalı açık bırakıp telsize çıkar; "ölsün" → miras + yas.
   Hiç ihanet olmadan 5'ten 6'ya geçince **sahte ihanet** kurulur (kanıtla çöz ya da suçla). "Sonu hesapla" o anki sonu söyler.
   Eşik bandını yalnız ayarlayıp perdeyi ilerletmeden Orman'da gezersen kırılma işaretlerini görürsün (geç cevap, susma, boş yatak, çağrı noktasında sessizlik).

### 5. Önerilen sıradaki adım

1. "DÖNÜNCE ONAYLANACAKLAR"ı oku; Phase 2, 3, 4 onayı ya da düzeltme listesi.
2. Prototipi 20-30 dakika oyna (yukarıdaki 1-6). His turu (vuruş/kaçış/düşman değerleri, dokunmatik yerleşim) senin notlarınla yarım oturum.
3. Sonra **Phase 5.1: dikey dilim** (önsöz + Fısıltı Ormanı son kaliteye yakın: köy, Merve, Ninni boss'u, Doğan'ın enkazı, Pıtırcık). Phase 4'ün sistemleri
   içerik yazmaya hazır: yeni NPC/görev/replik yalnız veri dosyalarına eklenir; testler gönderme ve ihanet kurallarını kendiliğinden denetler.

## OTOMATİK ÇALIŞMA RAPORU (2026-12-15; Phase 2 sonu + Phase 3)

Gözetimsiz çalışıldı. Phase 3 bitince durdum, Phase 4'e geçilmedi. Bütün işler `yeniden-tasarim`'e commit'lendi ve push edildi; `main`'e dokunulmadı.
pixellab/elevenlabs kullanılmadı (bütün görseller kodla piksel çizim, bütün sesler Web Audio).

### 1. Yapılanlar ve yapılamayanlar

| Adım | Durum | Commit |
|---|---|---|
| 0 Açılış hatası | teşhis edildi (bölüm 5); ayarlara dokunulmadı | — |
| 1 Tek kahraman | **bitti**: takipçiler kalktı; ara sahne, kamp konuşması, telsiz; Mete'nin telsiz çağrı noktası; ekip hamlesi kalktı; GDD, NARRATIVE, WORLD, ROADMAP | `320a9b2` |
| 2.3 Kanca altyapısı | **gerekçeyle atlandı** → `docs/ESKI_OYUN_EMEKLILIK.md` (yeni dünya ayrı çalışma zamanı) | `83c76f6` |
| 2.5 Dünya ve hikâye durumu | **bitti**: `world.rooms/gates/state`, `fate`, `fac`, `rupt`, `shards`; kayıt sürümü 2 ve göç | `83c76f6` |
| Kayıt yuvaları | **bitti**: 3 yuva, seçim ekranı | `83c76f6` |
| 2.9 Büyük oda performansı | **bitti**: etkin oda + komşu güncellemesi; 3 ekranlık odada p95 ~1,3 ms | `83c76f6` |
| Phase 2 | **bitti (otomatik)** | |
| 3.1 Göko'nun sprite'ı | **bitti**: iskelet tabanlı üretici, 20 poz / 53 kare; diğer üç kahraman ve insan düşmanlar aynı üreticiyle | `0c4803e` |
| 3.2 Hareket | **bitti**: kaçış, kenara tutunma + tırmanma, iniş toparlanması, saldırı arabelleği; değerler GDD > 4.1 | `f3c853c` |
| 3.3 Vuruş hissi | **bitti**: duraklama 2/3/5-6, sarsıntı, düşman parlaması ve itilmesi, toparlanma kareleri, şarjlı ağır yarma | `244f641` |
| 3.4 + 3.5 Silah sistemi | **bitti**: Pervane Palası (yan, yukarı, havada dönen, pike, şarj) + 2 araç yuvası (A, S): Bekçi Feneri, Çeki Zinciri. Eski 6 şakacı silah yeni dünyada yok (eski oyunda, eski testler için duruyor) | `244f641` |
| 3.5b Barutlu araçlar | **bitti**: Kuburluk (tek atım, 75 kare dolum, sınırlı mermi, kalkan tanımaz), Barut Testisi (alan, çatlak duvarı kırar) | `244f641` |
| 3.5c Efsunlar | **bitti (en basit hâli)**: Yel, Kor, Gölge; tek yuva (Q), bekleme | `244f641` |
| 3.6 Düşman çekirdeği + 3 düşman | **bitti**: görüş/ses algısı, ?/!, en az 18 kare uyarı, denge/sendeleme, alarm; Sisli Oduncu, Yaprak Pusucu, Saray Muhafızı | `244f641` |
| 3.7 Bitir / Bağışla | **bitti**: yağ bedeli, sayaçlar ve köy bayrakları kayıtta; muhafız teslim olur, bırakılabilir | `244f641` |
| 3.9 Kapma silahları | **bitti**: oduncunun baltası (dengesi ilk kırılınca düşer, 8 vuruş, sarmaşık keser) | `244f641` |
| 3.8 Diğer üç kahraman + kısa bölüm | **bitti**: Eftu, Mete, Eşref hareket ve saldırıları; kısa bölüm "Eftu · Kuzey Yolu" (lider değişip geri döner) | `299adcd` |

**Yapılamayan / eksik kalan:**
- Prototip **elle oynanmadı**: his, zorluk ve okunabilirlik yalnız testler, bot simülasyonu ve ekran görüntüleriyle kontrol edildi.
- **Dokunmatik** düğmeler yeni eylemlere (vur, kaç, araçlar, efsun) bağlanmadı; yalnız klavye.
- Ses dengesi dinlenmedi (başsız tarayıcıda ses yok). Müzik yok.
- 3.3-3.7, 3.5b, 3.5c ve 3.9 tek commit'te (birbirine bağlı tek bir vuruş altyapısı). Tek tek geri almak için veri düzeyinde yollar aşağıda.
- Teslim olup bırakılan muhafızın sonra başka yerde karşına çıkması, köyün kendisi (pencereler, mezarlar), Kıymık ve Yankı Çanı: Phase 4-5.

### 2. Testler ve ekran görüntüleri

`node test/run.mjs` → **GEÇTİ** (çıkış 0, konsol hatası 0). Eski oyun: flow 4/4 `end`, mem 19/19, npc 25/25, rel 25/25, feas 8×4.
Yeni: kayit **36/36**, dunya **91/91**, savas **44/44**. Kare süresi: her odada p95 ≤ 1,7 ms (bütçe 16,7); düşmanlı Sisli Geçit p95 ~1,6 ms.
Ölçülenler: Sisli Oduncu pala ile 90 kare (~1,5 sn); düşman uyarıları 24/20/18 kare; kaçış 16 kare ~59 px.
Ekran görüntüleri (git dışında) `test/cikti/`: `23_acilis_sahnesi`, `24_telsiz`, `25_kamp_esref`, `26_kayit_yuvasi`, `30-33_figur_*` (dört kahramanın
bütün pozları), `40_savas_dusmanlar`, `41_savas_kesik`, `42_savas_bagisla`, `43_savas_sisli_gecit`, oda görüntüleri `1x_oda_*`, harita `20_harita`.

### 3. ÖNEMLİ KARARLAR (his, ton, hikâye, görünüş)

| # | Karar | Gerekçe (bir cümle) | Geri alma |
|---|---|---|---|
| A | Dörtlü açılışta **bilerek ayrılır** ("İz üçe ayrılıyor; telsizler açık") | Tek kahramanı hikâyeye bağlar; ayrı yollar kimin neyi sakladığını belirler | `ORMAN.sahneler.acilis` |
| B | Mete'nin noktası **telsiz çağrı noktası**: duvarı öbür yandan yıkar, "Orada biri adını sayıyor" der | Üç yol kuralı korunur, Mete'nin sırrına ilk ima; ekipte değilse yalnız cızırtı | `ORMAN.sahneler.meteDuvar` |
| C | Eşref kampta Eftu'nun paketine ima eder; Eftu kısa bölümde el izini bulur ve Göko'ya **yalan söyler** | V2 "Açık Kut": kırılma küçük yalanlarla görünür; oyuncu bilir, Göko bilmez | `ORMAN.kamp`, `ORMAN.kisaBolumler` |
| D | **Ekip hamlesi kaldırıldı** | Arkadaş yanında değilken tuşla çağrılan vuruşun karşılığı yok | GDD > 5.2 |
| E | Göko'nun görünüşü: önü açık koyu kömür ceket, kehribar atkı, çatlak pilot gözlüğü, kında pala; sis rampası yok | Arka plandan ayrılsın, olgun orantı | `Figur.TIP.goko` |
| F | Üç düşman: başlıklı, **yüzsüz soluk Sisli Oduncu** (fenerde bir anlık gerçek yüz), yaprak yığını sanılan Pusucu, kalkanlı/borazanlı Saray Muhafızı | Üç aile, üç soru: merhamet, dikkat, kalkan okuma; Saray'ın ormandaki varlığı | odaların `dusman` listeleri |
| G | Bağışlanan sisli tek cümle söyler ("Adım neydi? Biri adımı istemişti.") ve gider; köyde pencere yanar | Unutulan adlar temasına bağlar; dünya gösterir, çubuk yok | `ORMAN.metin.bagislandi` |
| H | Ölünce son kayıt fenerinde uyanış, ceza yok; kayıt feneri canı ve yağı doldurur, düşmanları geri getirir | Prototipte adil ve açık; ölüm cezası Phase 7 dengesinde | `Dunya.dirilt` |
| I | Vuruş hissi: orta duraklama 3, ağır 6 kare; düşman uyarısında silah ucunda kırmızı parıltı + sprite kırmızı yanıp söner | Tok ve okunur; kırmızı yalnız tehlikede (ART) | `SALDIRI`, `DUSMAN` |
| J | Tuşlar: Z zıpla, X vur (basılı: şarj), C/Shift kaç, A/S araçlar, Q efsun, Tab harita; fener A'da basılı | Tek el Z-X-C-A-S, öbür el oklar | `KEYMAP`, `Dunya.girdiOku` |
| K | Ses: silah başına Web Audio sesi (kuburlukta uzun kuyruk, kalkanda çınlama); müzik hâlâ yok | Tokluk sesle de gelsin; müzik Phase 6 | `js/dunya/ses.js` |

**Kod incelemesi (bir inceleme ajanı, yalnız okuma):** 7 gerçek hata bulundu ve düzeltildi: X/Shift feneri de yakıyordu (eski `skill` eylemi);
araç menüsünde S aşağı da sayılıyordu; baştan başlatınca kısa bölüm bayrağı kalıyordu; zincir hasar/ölümden sonra çekmeye devam ediyordu;
Bitir tutunma/kaçış/sahne durumunu bozabiliyordu; dikende ölünce şarj kalıyordu; vuruş duraklamasında basılan saldırı/zıplama kayboluyordu.

**Teknik kararlar (kısa):** yeni dünya ayrı çalışma zamanı, 2.3 yerine emeklilik planı · kayıt sürümü 2 (`save.dunya` → `save.world`, öncesi yedeklenir) ·
yuvalar bütün kaydı kapsar, 1. yuva eski anahtar · varlıklar yalnız etkin oda + komşularda güncellenir · ses olaylarına sıra numarası (düşman algısı) ·
test başlatıcısı varsayılan düşmansız (`testBaslat(id, { dusman: true })`) · kısa bölüm odaları `gizli` (haritada yok, bağlantısız) ·
ayrıntı ve alternatifler aşağıda "OTOMATİK KARARLAR" 1-18.

### 4. Nasıl denenir

`index.html`'i tarayıcıda aç → ana menü **"Fısıltı Ormanı (prototip)"** → kayıt yuvası seç (boş yuva = yeni yolculuk). Doğrudan: `index.html#orman`.
Tuşlar: ← → yürü · **Z** zıpla (havada tekrar çift, basılı süzül) · **X** vur (↑+X yukarı, havada ↓+X pike, basılı tut + bırak: ağır yarma) ·
**C/Shift** kaç · **A / S** araçlar (fener: basılı tut) · **Q** efsun · **↑** etkileşim / tutunurken tırman · **Tab** harita · **Esc** durdur
(menüde "Tuşlar" ve "Kahraman dene"). Ana menü > Kontroller'de ← → ile Fısıltı Ormanı sayfası.
Denenecekler, sırayla:
1. Açılış ara sahnesi (dörtlü ayrılır). Orman Kenarı'nın sağında bir yaprak yığını: yaklaş.
2. Oduncu Kampı: kütükte balta sallayan Sisli Oduncu ve sandıkları bekleyen Saray Muhafızı (önden kalkan tutar; arkadan, zincirle ya da kuburlukla).
   Oduncunun dengesini kır → **X Bitir** ya da **fener ışığında tut: Bağışla**. Düşen baltayı al (↑), soldaki sarmaşığı kes → can kabı.
   Sandıklardan Çeki Zinciri ve barut. Ateşin başındaki telsiz → **Eftu · Kuzey Yolu** kısa bölümü (C ile uzun atılma).
3. Kayın Dibi: iki pusucu, Barut Testisi. Kayın Gövdesi: kenara tutunma, tepede Yel sunağı, kanca halkası (zincirle).
4. Fener Kulübesi: Eşref'le kamp konuşması, Bekçi Feneri, Kuburluk. Kovuk dibi: Gölge sunağı, kestirme kolu.
5. Sisli Geçit: çatlak duvar üç yoldan: telsizle Mete, testi, ya da fenerle görünen platformlar. Kor sunağı, ikinci oduncu, muhafız, Saadet'in adı (fenerle).
Bakılacaklar: vuruşun tokluğu (duraklama, sarsıntı, ses), uyarıların okunurluğu, kaçış ve tutunmanın hissi, düşman sayısı ve zorluk, Göko'nun görünüşü.

### 5. Açılış hatası ("SessionStart:startup hook failed — Python bulunamadı")

- **Kaynak:** kullanıcı ayarları değil; claude.ai hesabından eşitlenen **vibe-wise** eklentisi (0.1.44):
  `C:\Users\elved\.claude\plugins\synced\...\hooks\hooks.json` her açılışta `python3 ".../hooks/session_start.py"` çalıştırıyor.
- **Sebep:** `python` → `C:\Python314\python.exe` (3.14.2) ve `py` çalışıyor; ama `python3` adlı dosya yok, bu yüzden Windows'un Microsoft Store kısayolu
  (`...\WindowsApps\python3.exe`) devreye giriyor ve "Python bulunamadı" yazıyor. Betik gerçek Python ile sorunsuz çalışıyor (çıkış 0).
- **Senin yapacağın en basit düzeltme:** Git Bash'te `cp /c/Python314/python.exe /c/Python314/python3.exe` (hiçbir şey silinmez; `C:\Python314` PATH'te
  WindowsApps'ten önce). Alternatif: eklentiyi kullanmıyorsan `/plugin` menüsünden kapat. (Eklentinin `hooks.json`'unu düzenlemek eşitlemede geri dönebilir.)

### 6. Senden beklenen kararlar ve önerilen sıradaki adım

1. **Prototipi 15-20 dakika oyna** ve his notu ver: vuruş tok mu, kaçış/tutunma rahat mı, düşmanlar fazla mı az mı, Göko ve düşmanlar nasıl görünüyor.
2. Yukarıdaki önemli kararlar A-K: beğenmediğini söyle (özellikle C: Eftu'nun yalanı ve Eşref'in iması, F: düşmanlar, H: ölüm kuralı).
3. Phase 2 ve Phase 3 onayı.
4. Açılış hatası için düzeltmeyi uygula (bölüm 5).
**Önerim:** önce his turu (geri bildirime göre değer ayarı ve dokunmatik eylemler, yarım oturum), sonra Phase 4 (anlatı ve dünya sistemleri:
tepki havuzu, kırılma ve ihanet, grup itibarı; ilk iş 4.1 eski metinlerin emekliye ayrılması ve 4.10 kırılma).

## Aşamalar

| Aşama | Konu | Durum | Onay |
|---|---|---|---|
| Phase 0 | Denetim ve yedek | **Bitti** (2026-12-14) | onaylandı (silah değişikliğiyle) |
| Phase 1 | Yaratıcı yeniden tasarım (GDD, sanat yönü, anlatı, referans analizi, dünya, sütunlar, yol haritası) | **Bitti** (2026-12-15) | onaylandı (Kırık Kut, V2) |
| Phase 2 | Dünya topolojisi ve keşif prototipi | **Bitti (otomatik)** (2026-12-15; tek kahraman geri bildirimi dahil) | onay bekliyor |
| Phase 3 | Çekirdek oynanış (hareket, savaş, düşman) | **Bitti (otomatik)** (2026-12-15; 3.1-3.9 + 3.5c) | onay bekliyor |
| Phase 4 | Anlatı ve dünya sistemleri | **Bitti (otomatik)** (2026-12-15; 4.1-4.11 + dokunmatik bağlama) | onay bekliyor |
| Phase 5 | Bölge üretimi (ilk bölge = dikey dilim, onaylı) | başlamadı | |
| Phase 6 | Sanat, ses, sunum | başlamadı | |
| Phase 7 | İlerleme ve tekrar oynanabilirlik | başlamadı | |
| Phase 8 | Entegrasyon ve QA | başlamadı | |
| Phase 9 | Son cila | başlamadı | |

## OTOMATİK ÇALIŞMA (Phase 4; gözetimsiz, 2026-12-15'ten itibaren)

Kullanıcı talimatı: Phase 2 ve 3 onayı beklenirken Phase 4; adım başına plan burada, test geçerse commit + `yeniden-tasarim`'e push;
`main`'e dokunma yok; pixellab/elevenlabs yok; Phase 4 bitince dur. Kararlar aşağıda "OTOMATİK KARARLAR (Phase 4)".

**Mimari (bütün adımlar için):** yeni sistemler yeni dünya çalışma zamanında (`js/dunya/`), eski `Play`'e ve eski kayıt alanlarına
(`flags`, `mem`, `rel`, `npc`, `bond`) dokunmadan. Hikâye durumu kayıtta `save.hikaye` (+ Phase 2'nin `fate`, `fac`, `rupt`, `shards`).
- `js/dunya/hikaye_ayar.js`: Phase 4'ün bütün ayar değerleri (eşikler, fiyatlar, itibar etkileri) tek yerde. Phase 3'ün his değerleri
  kendi tablolarında kalır (`Lider.HIZ`, `SALDIRI`, `ARAC`, `DUSMAN`, `EFSUN`, `KEYMAP`); Phase 4 kodu bunlara bağlanmaz (statik test).
- `js/dunya/anlati.js`: olay hafızası, koşul dili (`'oda:kamp'`, `'olay:x'`, `'rupt:eftu>=60'`...), seçim geçmişi, tepki havuzu, ilişkiler.
- İçerik (`js/dunya/hikaye_veri.js`): repliklerin, NPC'lerin, görevlerin, satıcıların ve olay etkilerinin verisi; kod değil veri.

### Adım 4.2: tepki havuzu
Plan: `Anlati` (olay kaydı, koşul dili) + `Tepki` (koşullu replik, öncelik, tek seferlik/tekrar sayısı, tetik). Her replik `gerek` listesiyle
yaşanmış olaylara bağlı; seçici gerek listesi tutmayanı asla seçmez. Orman'ın telsiz/oda/kamp satırları havuza taşınır.
Test: rastgele durumlarda seçilen her replik gerek listesini sağlar; **gönderme taraması** (metinde bir olayın anahtar sözcüğü geçiyorsa o olay gerekte);
ekipte olmayan arkadaş konuşmaz; tek seferlik bir kez; öncelik sırası.
Durum: **bitti.** `anlati` 25/25 (400 rastgele durumda 4333 aday replik, gönderme hatası 0). Orman'ın bütün telsiz ve kamp satırları havuzda.

### Adım 4.3: ilişki boyutları
Plan: `Iliski` (Güven/Korku/Borç; NPC anahtarı lider–NPC, `bag:a-b` iki kahraman arası; başlangıç bağları veride); kalıcı bozulma (`kir`: tavan,
onaranOlay yoksa kalıcı); tavır (dost/düşman/korkar/borçlu/mesafeli); bağ etkin kırılmayı bastırır; olay etkileri veriden.
Test (eski `relTests`'in yeni dünya sürümü): sınır, simetri, kalıcı kilit, anlamlı eylemle onarım, tavır, bağ→kırılma, olayın kalıcı izi, kayıtta korunma.
Durum: **bitti.** `anlati` takımı 39/39 (ilişki 14 ölçüt dahil).

### Adım 3 (talimat): ara sahne, telsiz ve kamp sisteminin tamamlanması
Plan: seçim arayüzü (`Secenek`: koşullu seçenekler, seçim geçmişine yazım, sahneye dal ekleme); ara sahneye `sor`, `eger`, `olay` adımları;
telsizde kırılma işaretleri (kırık: geç cevap ya da kesik/yalan satırlar; eşik: arkadaş başlatmaz, lider başlatırsa cızırtı; çağrı noktasında
"telsiz açık, cevap yok"); kamp her kayıt fenerinde olabilir (haritada K yoksa fenerin yanı); eşikteki arkadaşın yatağı boş; seçimli yeni kamp
konuşmaları (Eftu: sandık yalanıyla yüzleşme; Mete: köy açlığı ve Tarikat ekmeği) ve seçime bağlı telsizler.
Test: seçim, sahne dalı, kırılma bantlarına göre telsiz, susan konuşmanın işaretlenmemesi, çağrı noktasında susma, kamp konuşmaları ve kalıcı sonuçları, boş yatak.
Durum: **bitti.** `anlati` takımı 61/61. Ekran görüntüsü `test/cikti/27_secim_kamp.png`.

### Adım 4.4: NPC veritabanı genişlemesi
Plan: `KISI_VERI` (`js/dunya/kisi_veri.js`; yönerge Bölüm 19'un bütün alanları: geçici ad, görünüş, yer, kısa kişilik, diyalog setleri, etkileşim türü,
ilişki, görünme koşulu, durumlar, geçişler, eylemler) + `Kisi` çalışma zamanı (durum değişimi olaydan, taşınma, ölüm/kayıp, iz, duruma ve tavra göre
satır, tek seferlik olaya bağlı satırlar tepki havuzunda). Orman'a 5 NPC: Tolga Hoca, Kova Nine, Mum Bacı, Ninni Ana, Sisten Dönen. Kodla çizilmiş 5 yeni figür.
Test (`npcTests`'in yeni dünya sürümü, `kisi` takımı): veri, yerler geçerli, görünme koşulu, ilk tanışma, tavra göre satır, ölüm + iz, taşınma, hâl değişimi,
kayıp, iz incelenir, geçiş bir kez, kayıtta korunur, çizim.
Durum: **bitti.** `kisi` 22/22.

### Adım 4.9: grup itibarı
Plan: `Itibar` (`js/dunya/itibar.js`): beş grup, tavır (düşman/soğuk/mesafeli/yakın/müttefik; sayı gösterilmez), gizli Yel İyeleri (öğrenilene kadar görünmez),
fiyat çarpanı ve dükkân erişimi (4.8 kullanır), nöbetçi davranışı, efsun sunakları, müttefik ve ittifak (ihanet hedefi ve son için). Grup kapısı verisi
`HIKAYE_VERI.grupKapi`: Orman'da **Mum kapısı** (Sisli Geçit'in doğusu) → yeni isteğe bağlı oda **Mum Sofrası** (Tarikat sofrası, Mumcu Hasan, kanıt yeri).
Test (`grup`): tavır, gizli grup, fiyat, dükkân, müttefik; kapının dört yolu koşullarıyla ve bedelleriyle; kapıdan geçiş; kapalıyken geçilmez; nöbetçi;
sunaklar. Erişilebilirlik testi kapı ardındaki odayı kapı açıkken arar (kapı her zaman zor yoldan açılabildiği için softlock yok).
Durum: **bitti.** `grup` 25/25, `dunya` 91/91.

### Adım 4.8: ekonomi
Plan: `Ekonomi` (`js/dunya/ekonomi.js`): akçe; satıcı verisi (`HIKAYE_VERI.satici`: stok, taban fiyat); fiyat = taban × grup itibarı × satıcıyla ilişki
(güven ve borç) × yağda güç dengesi; stok sınırlı, yağ stoğu Saray'ın gücüyle, barut Saray düşmanlığıyla azalır; güç = parça sayısı + olay etkileri.
Fener yağı şişesi (para değil) üç yerde: fener boşalınca yedek (kendin), Kova Nine (köy: ev başına bir şişe; Mete'ye verilen söz tutulur), kanıt yeri Z
(fener yanarken bir şişe: tam okunur; bazen bir ad). Tolga'nın Tezgâhı yeni altyapıda; ayrıca **sır satma** (kanıt karşılığı akçe, bilgi yayılır).
Kaynaklar odalarda: 2 akçe kesesi, 2 yağ şişesi; Sisten Dönen borcunu bir şişeyle öder.
Durum: **bitti.** `grup` 47/47 (ekonomi 22 ölçüt).

### Adım 4.10: kırılma ve ihanet sistemi (V2)
Plan: oyunun bayrak düzeyindeki omurgası `OMURGA` (`js/dunya/omurga.js`: 6 perde, pencereler, sebepler ve dertler, grubun çekimi, perde baskıları,
araçların perdesi, 13 soyut kapı); `Ihanet` (`js/dunya/ihanet.js`): pencere (kendi perdesi + 6. perde), eşik, hedef (ittifak ya da lider), hain parçayı
grubuna taşır, birden çok ihanet, iki kez yok, dönüş (dert çözülünce; güven kalıcı olarak 20), rakip, sahte ihanet (5. perde sonu), çift ajan, ayartma;
`Akibet` (çocuklar ölmez, miras); `Kapi` (soyut kapı geçilebilirliği); `Son` (4.11 için çekirdek). Ayrılan arkadaş telsizden, kamptan, çağrı noktasından ve
ara sahneden çıkar; rakip telsize "kanalı açık bıraktın" diye çıkar. Orman'da örnek ayartma: teslim olan muhafızı konuşturup Duman'ın adını öğrenmek ve
"babamın hesabı". Oyunda deneme: duraklatma > **Hikâye masası (prototip)**.
Test (`ihanet` birim): 29/29.
Durum: **bitti.**

### Adım 4.10b: ihanet simülasyonu (`test/ihanet.js` > `ihanetSim`, takım `ihsim`)
Plan: bayrak düzeyinde, oynamadan: lider (4) × her arkadaş için {sadık | (kendi penceresi | son pencere) × (dönüş | rakip | ölüm)} (7³) × ittifak (5) = 6860,
ayrıca sahte ihanetin iki çözümü (dönüşümlü), çift ajan (24) ve her 7. durumda Ortak Ateş koşulları. Altı ölçüt (GDD > 14). Rapor `test/run.mjs` çıktısında.
Durum: **bitti.** **6884 durum, 6884 geçti, 0 kaldı** (~1,3 sn). Sonların dağılımı: Hainin Zaferi 2523, Demir Taht 2229, Uzun Gece 1837, Mum Işığı 285,
Ortak Ateş 10 (Yeni Kont simülasyonda ayartma olmadığı için yok; 4.11 testinde ayrıca). Testin kendisi de sınandı: konuşma kuralı, çocuk koruması,
eşik ve sahte ihanet kasıtlı bozulunca simülasyon binlerce hata yakaladı.

### Adım 4.10c: kapıların arkadaşsız yolu
Plan: omurgada her kapının arkadaşsız ve itibarsız bir yolu (araç ya da zor yol) var; araç yolları kapının perdesinden önce ya da aynı perdede kazanılır;
karakter kapılarında üç yol (lider, araç, miras). Gerçek Orman haritasında bütün arkadaşlar yokken (biri ölü, ikisi ayrılmış) fenerle ve grup kapısı zor yoldan
açıkken bütün odalar ve bütün izler erişilir; Barut Testisi kapıdan önce alınabilir ve duvarı gerçekten kırar; Eftu'nun kısa bölümü Eftu yoksa açılmaz.
Durum: **bitti.** `ihanet` takımı 37/37 (kapı 8 ölçüt); simülasyon da her perdede kapıları denetler.

### Adım 4.5: karakter akıbeti ve miras eşyası
Plan: `Akibet` (ekip/ayrildi/rakip/olu/kayip; çocuklar ve lider ölmez; NPC verisinde `cocuk` bayrağı da ölümü reddeder); ölüm: miras eşyası (Mete: balyozun
başı · Eftu: durmuş saat · Eşref: Işık Ölçer · Göko: Pervane Palası), seçim geçmişine yazılır, kalanlar telsizde yas tutar, ölen hiçbir kanalda konuşmaz;
bedel: Ortak Ateş en az üç yaşayan kahraman ister, çağrı noktası yalnız mirasla çalışır. Orman'da Mete ölüyse Sisli Geçit'teki çağrı noktasında lider
duvarı balyozun başıyla kendisi yıkar.
Test: çocuk/lider/çocuk NPC ölmez; miras; yas; ölen konuşmaz; ölümün son bedeli; mirasla kapı; **8 ölüm alt kümesinin her birinde** Orman'ın bütün odaları
ve omurganın bütün kapıları geçilir.
Durum: **bitti.** `ihanet` takımı 48/48.

### Adım 4.6: görev sistemi
Plan: `Gorev` (`js/dunya/gorev.js`) + `HIKAYE_VERI.gorev`: aşamalar herhangi bir sırayla tamamlanır, gizli aşama tamamlanınca görünür, son aşama ikilem
(seçim kalıcı). Orman'da üç görev: **Ninni** (ikilem; Mum Bacı'nın teklifi, gizli hedef: Oduncu Kampı'ndaki Saray baskın defteri), **On İki Ev** (getirme:
Kova Nine'ye yağ), **Adı Verilen Kadın** (soruşturma: Saadet ve Sisten Dönen).
Test: veri, başlama, aşama ilerlemesi, gizli hedefin gizli kalıp bulununca görünmesi, ikilemin iki yolu ve her birinin kalıcı izleri (NPC, itibar, güç dengesi,
köy, defter, telsiz, kayıt), ikilem tek kez, diğer iki görev türü.
Durum: **bitti.** `kisi` takımı 40/40 (görev 18 ölçüt).

### Adım 4.11: parça sahipliği ve son belirleme
Plan: `Parca` (ver, al: pazarlık/çalma, yok et; itibar ve seçim geçmişi) ve `Son` (`js/dunya/son.js`): altı ana son öncelik sırasıyla (Yeni Kont > Ortak Ateş >
Hainin Zaferi > en çok parçayı tutan: Demir Taht / Mum Işığı / Uzun Gece; eşitlikte ve İyeler/Meclis/oyuncu çoğunluğunda Uzun Gece), 8 tuhaf son bayrakla
ve ana sondan önce; bulunan sonlar yuvalardan bağımsız ayrı anahtarda (sonlar ekranı için).
Test: elle kurulmuş altı durum, öncelik, Ortak Ateş'in altı koşulunun her biri gerekli, eşitlik, sekiz tuhaf son, parça işlemleri, dört parçayı dört gruba
dağıtmak (tuhaf son), **3000 durumluk rastgele bayrak simülasyonu** (her durum tek bir ana son; altısı da çıkıyor: Uzun Gece 1525, Hainin Zaferi 963, Mum Işığı 244,
Demir Taht 241, Ortak Ateş 23, Yeni Kont 4), sonun kaydı.
Durum: **bitti.** `ihanet` takımı 66/66.

### Adım 4.7: seçim geçmişi, Unutulanlar Defteri, sonlar ekranı
Plan: duraklatma menüsünde **Defter** (`js/dunya/defter.js`): Görevler (gizli hedef bulununca), Seçimler (perdeyle, yeniden eskiye), Unutulanlar (x / 30, kısa
iz), Gruplar (tavır sözcüğü ve tek cümle; gizli grup "???"; S ile sayı), Sonlar (bulunanlar ve ipuçlu boş kutular, 14 son). Satırlar kayıttan hesaplanır.
Duraklatma menüsü 8 maddeye çıktı (sıkıştırıldı).
Durum: **bitti.** `kisi` takımı 50/50 (Defter 10 ölçüt). Görüntüler `28_defter_gorevler`, `29_defter_secimler`, `29b_defter_sonlar`, `44_durdur_menu`.


### Adım 4.1: eski hikâye metinlerinin emekliye ayrılması
Plan: eski `Play` kodu eski testler için kalır (bilinçli karar, aşağıda P4-30); ana menü yeni oyunla açılır, eski oyun yalnız "Eski oyun (arşiv)" altında;
başlık yeni tonda; eski metin dosyalarının kopyası `yedek/2026-12-15_phase4_eski_metinler/`; metin taraması testleri. Ayrıntı `docs/ESKI_OYUN_EMEKLILIK.md`.
Durum: **bitti.** `metin` 6/6, `statik` 4/4. Görüntü `01_baslik.png`.

### Adım 15 (isteğe bağlı): dokunmatik düğmeler yeni eylemlere
Plan: yalnız teknik bağlama (değer ve yerleşim ayarı yok): dünyada Z, X, C, A, S, Q, ↑, ▼, harita, durdur düğmeleri; başka sahnelerde eski düğmeler (`#touch[data-mod]`).
Durum: **bitti.** `metin` takımında 4 ölçüt (eylemler, iki mod, basınca eylem). Gerçek dokunmatik cihazda **denenmedi**.

## OTOMATİK KARARLAR (Phase 4)

Her karar: ne · neden · alternatif · geri alma.

P4-1. **Tepki havuzu yeni çalışma zamanında, `memory.js`'in üstünde değil** (`js/dunya/anlati.js`). Neden: `memory.js` eski kısım sistemine (`save.mem`,
   `LEVELS`, `step`) bağlı; yeni dünya ayrı çalışma zamanı (Phase 2 kararı 4). Desen aynen taşındı (öncelik, söylenme sayacı, "yalnız yaşanmış olan").
   Alternatif: `memory.js`'i genişletmek (emekliye ayrılacak koda yatırım). Geri alma: 4.2 commit'i.
P4-2. **Gönderme güvencesi iki katlı:** her replik `gerek` listesiyle yaşanmış olaya bağlı (seçici tutmayanı seçmez) **ve** `HIKAYE_VERI.anahtar` tablosu
   metinde bir olayın sözcüğü geçen her repliğin o olayı gerek listesinde taşıdığını denetler (yazım hatası testte yakalanır). Alternatif: yalnız elle koşul.
P4-3. **Aynı olayın birden çok hâli** (ör. Kayın Dibi telsizi: üçü de ekipteyse üç kişilik, biri yoksa iki kişilik) `grup` alanıyla; biri çalınca öbürleri susar.
   Mete yoksa Sisli Geçit'te Göko kendi kendine konuşur. Geri alma: `HIKAYE_VERI.tepki`.
P4-4. **Yeni telsiz tepkileri** (Mete'nin sırrına bağlı): ilk sisli öldürülünce Mete "biri bir ad söyledi, sonra sustu" der; ilk bağışlamada "uyanmak gibi".
   Teslim olan muhafız bırakılınca Eftu "Kont onu bırakmaz" der; borazanda Eşref. Neden: arkadaşlar uzakta ama oyuncunun kararını duyuyor; Mete'nin ölüleri
   duyması sır olarak büyüyor. Geri alma: `HIKAYE_VERI.tepki` (`mete_ilk_olum`, `mete_ilk_bagis`, `eftu_asker`, `borazan_esref`).
P4-5. **Teslim olmuş askeri öldürmek kalıcı iz bırakır:** Mete adını telsizde duyar ("o sen miydin?"), Göko uzun bir yalanla cevap verir; Göko–Mete
   bağında Güven kalıcı olarak 45'e kilitlenir (onaran olay yok), Korku +15, Mete'nin kırılması +8, Saray itibarı −10. Neden: yönerge "bazı ilişkiler
   kalıcı bozulur"; teslim olana kıymak oyunun en net "geri alınamaz" kararı. Alternatif: onarılabilir kilit. Geri alma: `HIKAYE_VERI.etki.muhafiz_infaz`.
P4-6. **Kahramanlar arası başlangıç bağları:** Göko–Mete en yüksek (55), Eftu–Eşref en düşük (10: Eşref paketi fark etti, susuyor), Eftu Göko'ya borçlu
   (Göko bir kez borcunu ödemiş). Bağ, liderin arkadaşının kırılmasını en çok 15 puan bastırır. Geri alma: `HIKAYE_VERI.bag`, `HIKAYE_AYAR.kirilma`.
P4-7. **Eftu'nun Kuzey Yolu yalanı kırılmasını +8 artırır** (suçluluk). Geri alma: `HIKAYE_VERI.etki.eftu_kuzey_bitti`.
P4-8. **Kırılmanın görünür işaretleri** (bar yok): 30-59 "çatlak" fark edilmez; 60-79 "kırık": telsizde geç cevap (1,5 sn sessizlik) ya da kesik/yalan satırlar;
   80+ "eşik": arkadaş telsizi kendisi açmaz, Göko seslenirse yalnız cızırtı ("telsiz açık, cevap yok"), kampta yatağı boştur (eşyası eksik, bir iz bırakır).
   Neden: NARRATIVE > 3.5 "davranıştan okunur". Alternatif: oyuncuya görünür ilişki çubuğu. Geri alma: `HIKAYE_AYAR.kirilma.bantlar`, `Telsiz.hazirla`.
P4-9. **Eftu yüzleşmesi** (hikâyeyi etkiler): Göko Oduncu Kampı'ndaki baltada kehribar el izini incelediyse, Eftu'nun kamp konuşmasında onu sıkıştırabilir;
   Eftu paketi taşıdığını ve paranın kardeşinin borcuna gittiğini **kısmen itiraf eder** (içeriğini bilmediğini söyler). Etki: Eftu'nun kırılması −12
   (itiraf yükü hafifletir), Göko'ya güveni −4, borcu +5, "paket itirafı" kanıtı. "İnanıyorum" güveni artırır ama yalan sürer; "sonra" kırılmayı +3 artırır
   ve Eftu telsizde "sonra ne zaman?" diye sorar. NARRATIVE > 4.1'de Göko paketi 3. perdede öğreniyordu; bu, oyuncunun dikkatine bağlı **erken ve kısmi**
   bir öğrenme (paketin içeriği ve Gece hâlâ 3. perdede). Alternatif: yüzleşme seçeneği olmadan yalnız ima. Geri alma: `HIKAYE_VERI.tepki` > `kamp_eftu`.
P4-10. **Mete'nin kampı** (hikâyeyi etkiler): köy aç, Tarikat ekmek dağıtıyor. "Söz" (kırılma −8; söz kayda geçer, tutulup tutulmadığı sonra sayılır),
   "uzak dur" (kırılma +6, Tarikat −3; "karnı tok olanın öğüdü"), "al" (kırılma −3, Tarikat +5; Mete'nin Tarikat sofrasına ilk adımı: 3. perdedeki
   penceresinde çekim olarak sayılacak). Geri alma: `kamp_mete`, `HIKAYE_VERI.etki['secim:mete_soz=…']`.
P4-11. **Orman'ın NPC'leri** (adlar geçici): *Tolga Hoca* Orman Kenarı'nda tezgâh açmış sıradan tüccar (Göko'nun babasını hatırlamaz: taşın unutturması);
   Tarikat ormanı tutarsa onların yanına taşınır. *Kova Nine* Meclis adına yağ toplar ("on iki ev"). *Mum Bacı* Sisli Geçit'te Tarikat öncüsü. *Ninni Ana*
   Kovuk'un dibinde boş beşik sallayan sisli anne. *Sisten Dönen* ilk bağışlanan sislinin köylü hâli (bağışlayınca Orman Kenarı'nda belirir; Saadet'in adını
   bulduysan "karım mıydı?" diye sorar). Geri alma: `js/dunya/kisi_veri.js`, 4.4 commit'i.
P4-12. **Ölüm ve kayıp NPC'de iz bırakır** (incelenebilir not ve yanan bir mum), taşınan NPC bırakmaz. Ninni Ana Kovuk'un kapağının üstünde durur
   (sisli; kapak açılınca havada kalması kasıtlı tekinsizlik). Geri alma: `KISI_VERI.*.durumlar`.
P4-13. **Orman'ın grup kapısı: Tarikat'ın Mum kapısı → Mum Sofrası** (yeni, isteğe bağlı oda; Sisli Geçit'in doğusu, Mete'nin duvarının ardında). Dört yol:
   itibar (Tarikat "yakın"), rüşvet (25 akçe; Tarikat −3), Gölge Efsunu (kimse görmez, bedelsiz), zorla (mumları devir; Tarikat −15, Bekçiler +2).
   Sofrada on iki tabak ve masanın altında bir sislinin başlığı; toprakta fenerle okunacak bir kanıt (4.8'de "kanıt için yakma"). Neden: Tarikat'ın "merhamet"inin
   ormandaki yüzü ve Mete'nin ekmek meselesinin yeri. Geri alma: `ORMAN.odalar.mum_sofrasi`, `HIKAYE_VERI.grupKapi`, geçit haritasının son sütunu.
P4-14. **Nöbetçi davranışı itibarla değişir:** Saray'a "yakın"san (≥15) muhafızlar seni görür ama saldırmaz; vurduğun an biter. Düşman davranış koduna tek
   satırlık bir itibar sorgusu eklendi (his değerleri değişmedi). Geri alma: `Itibar.barisci`, `dusman.js > gorur`.
P4-15. **Efsun sunakları grubuna bağlı:** grup düşmansa (≤ −40) sunak söner ("Tarikat düşmanına ateş vermez"); ilk alışta grup +3. Yel sunağı Yel İyeleri'nin
   varlığını öğretir (gizli grup Defter'de görünür olur). Geri alma: `Itibar.SUNAK`, `ORMAN.metin.sonukSunak`.
P4-16. **Tolga Hoca, Ninni Ana Tarikat'a teslim edilirse Mum Sofrası'na taşınır** (tezgâh gücün yanına gider). Mumcu Hasan: Tarikat'ın satıcısı (4.8).
P4-17. **Fener yağı şişe olarak taşınır** (kayıt feneri feneri doldurmaya devam eder: Phase 3 kararı H korunur). Şişe gerçek bir seçimdir: fenerin boşalınca
   kendiliğinden yedek olur; Kova Nine'ye verilirse köyde bir ev siste ayakta kalır (üç şişede Kova köye döner, Meclis +4/şişe, Mete'ye söz verdiysen tutulur:
   kırılması −10); kanıt yerinde yakılırsa iz tam okunur (Mum Sofrası: Tarikat'ın gömdüğü on bir sisli ve bir ad, *Bekir*; Oduncu Kampı: Duman imzalı
   baskın defteri, *Ayaz*). Alternatif: yağ = fenerin kendi deposu (seçim olmazdı). Geri alma: `Ekonomi`, `HIKAYE_VERI.kanitYeri`, `yagKoye`.
P4-18. **Sır satmak** (Tolga): kanıtı akçeye çevirirsin, kanıt sende kalır ama bilgi yayılır. En karanlığı: Eftu'nun paketi (20 akçe) → Eftu telsizde
   "Kaça gittiğimi merak ettim" der, kırılması +20, Göko'ya güveni kalıcı olarak 15'e kilitlenir, Saray +5. Geri alma: `HIKAYE_VERI.sirlar`, `etki.sir_satildi_*`.
P4-20. **İhanet anları ve sebepleri** (hikâyeyi belirgin etkiler): eşik 70 (etkin kırılma + grubun çekimi). Hain: Eftu → Saray (kardeşi Ece), Mete → Tarikat
   (köy, açlık), Eşref → Saray (Saray Mucidi unvanı), Göko (lider değilken) → Bekçiler (intikam). Hedef: oyuncunun en yakın olduğu grup (ittifak; −20 itibar)
   ya da doğrudan lider. Hain bir parçayı grubuna taşır (önce oyuncunun, sonra ittifakın). Ayrılırken telsizde kısa bir son konuşma (sessizlik payıyla):
   Eftu "Sen olsan ne yapardın? Cevap verme.", Mete "Affetme. Ben de etmiyorum.", Eşref "Teorik olarak hiçbir şey değişmedi. Pratikte her şey."
   Geri alma: `HIKAYE_VERI.ihanetSahne`, `OMURGA.sebep`, `HIKAYE_AYAR.kirilma.ihanetEsigi`.
P4-21. **Dönüşün bedeli kalıcı:** dönen arkadaşın liderle güveni ömür boyu en çok 20 (NARRATIVE "bağ kalıcı olarak düşük kalır"). Diğer arkadaşlarının hain'e
   güveni −30. Geri alma: `HIKAYE_AYAR.kirilma.donusBagTavani`.
P4-22. **Perde baskıları** (omurga): Göko 2. perdede +20 (Duman'ın itirafı); Mete 3. perdede +18 **yalnız köye 3 şişeden az yağ verildiyse**; Eftu 3. perdede +10,
   4. perdede +18; Eşref 5. perdede +22. Dert çözümü −45. Grubun çekimi: Mete için "Tarikat ekmeğini al" +12, Ninni'yi Tarikat'a vermek +6, köy sözünü tutmak −8;
   Eftu için paketini satmak +10, yüzleşmek −6. Geri alma: `OMURGA.baski`, `OMURGA.cekim`.
P4-23. **Sahte ihanetin kurbanı** kırılması en düşük (en sadık) arkadaştır (en çok acıtan). Çözüm: en az iki kanıt ya da ekipte Eşref (Işık Ölçer). Suçlarsan masum
   sürülür, liderle güveni −20'ye kilitlenir ve "oyuncu hain" bayrağı kalır. Geri alma: `Ihanet.sahteKontrol/sahteCoz`.
P4-24. **Göko'nun Orman'daki ayartması:** teslim olan muhafız "Konuştur" seçeneğiyle Duman'ın planörü düşürdüğünü (içkili bir övünme olarak) söyler. "Babamın hesabı"
   seçilirse ayartma kabul (Bekçiler +6, Saray −10, Mete'yle bağda korku +8, Yeni Kont sayacı) ve infaz sonuçları da gelir. Göko Duman'ın adını 2. perdeden
   önce, söylenti olarak öğrenir (NARRATIVE > 4.1 ile uyumlu: kesin itiraf yine 2. perdede). Geri alma: `ORMAN.metin.muhafizKonusur`, `HIKAYE_VERI.ayartma`.
P4-25. **Teslim olan muhafızda ↑ artık bir seçim açar** (Bırak / Konuştur). Phase 3 testi `teslim_ve_birak` buna göre güncellendi (ilk seçenek bırakır).
P4-26. **Miras eşyaları ve yas** (hikâyeyi etkiler): ölen arkadaşın eşyası lidere geçer ve o arkadaşın kapı türünü açar (balyozun başı: çatlak duvar; durmuş saat:
   uzun boşluk; Işık Ölçer: uzak şalter ve gizli nesne; Pervane Palası: yüksek çıkıntı). Kalanlar telsizde birer kısa yas satırı söyler ("Mete'nin kanalı hâlâ açık.
   Kapatamadım."; Eftu, Eşref'in sırrını bildiğini ölünce söyler). Ölüm bedeli: Ortak Ateş için en az üç yaşayan kahraman. Geri alma: `HIKAYE_VERI.miras`, `yas_*`.
P4-27. **Ninni ikilemi** (hikâyeyi belirgin etkiler; Orman'ın ilk grup seçimi): Ninni Ana, otuz yıl önceki Saray baskınında iki yaşındaki oğlu Ayaz'ı kaybetmiş ve
   unutturulmuş bir anne. **Teslim** (Mum Bacı'nın mumu): Ninni susar ve ölür; Tarikat +20, ormanı tutar (güç +1, Tolga taşınır), köye Tarikat ekmeği gider (Meclis +5),
   Tarikat sisli avına çıkar ve **Sisten Dönen adam ölür** (iz: Tarikat mumu); Mete "bir ninni vardı, şimdi yok" der; Ninni'nin adı Unutulanlar Defteri'ne hiç
   giremez. **Hatırlat** (gizli hedef: kampta, bir şişe yağla okunan baskın defteri, Duman imzalı: "Ayaz... Saray mutfağına"): Ninni kadın olarak uyanır, adı
   *Gülsüm* deftere geçer, Saray baskınının tanığı olur (kanıt), Tarikat −10 ve ormandan çekilir (Mum Bacı kaybolur), Saray −10, Bekçiler +10, köy ekmeksiz
   kalır (Mete'nin kırılması +6); Eftu telsizde "Saray'ın mutfağı mı dedin?" der: kardeşi Ece'nin de Saray mutfağında olduğu ilk kez yankılanır. Ninni boss'u
   (dövüş seçeneği) Phase 5'te. Geri alma: `HIKAYE_VERI.ninniKarar`, `gorev.ninni`, `etki['secim:ninni=…']`, `KISI_VERI.*.gecis`.
P4-28. **Mum Bacı'nın teklifi ilk konuşmada** gelir (oyuncu ikinci kez konuşmayabilir). Geri alma: `tepki.mumbaci_teklif`.
P4-29. **Sonların koşulları ve önceliği** (sonu belirgin etkiler): Yeni Kont = en az 3 ayartma kabul + oyuncuda en az 3 parça. Ortak Ateş = Meclis ≥40, ≥4 kanıt,
   ≥20 ad, lider dahil ≥3 yaşayan ve ekipte kahraman, köye ≥3 şişe yağ, parçaların ≥3'ü oyuncuda ya da Meclis'te. Hainin Zaferi = karşılıksız (dönmemiş,
   ölmemiş) bir hainin grubu en çok parçayı tutuyor. Sonra çoğunluk: Saray → Demir Taht, Tarikat → Mum Işığı, Bekçiler ya da çoğunluk yok/İyeler/Meclis →
   Uzun Gece (kimse tek başına yönetemez). Parça vermek grubu +20, rakipleri −5; çalmak −30; yok etmek Bekçiler +15, Saray −10. Geri alma: `Son`, `Parca`.
P4-30. **Eski oyun koddan silinmedi, arşive alındı** (bilinçli emeklilik): ana menüde yeni oyun önde ("Yolculuk"); eski oyun ve bütün şakacı metinleri (QUIPS,
   avokado, eski 24 sahne, telsiz lakapları) yalnız "Eski oyun (arşiv)" altında. Neden: eski testleri kırmadan yeni oyunu eski metinden tamamen ayırmak;
   eski kodu silmek Phase 8'in işi (onayla). Alternatif: eski oyunu ve testlerini şimdi tamamen kaldırmak (geri dönüşü zor). Yeni başlık: kodla çizilmiş gece
   ormanı ve "Vadi otuz yıldır bir şeyi unutuyor." Geri alma: `dunya.js` sonundaki `Game.titleItems`/`Game.d_title` sarmalayıcısı.
P4-19. **Güç dengesi = parça sayısı + olaylar** (Ninni Tarikat'a verilirse Tarikat +1). Saray'ın her gücü yağı %35 pahalılaştırır ve Tolga'nın stoğunu azaltır;
   Tarikat Saray'dan güçlüyse kendi presi ucuzlar. Fiyatlar: yağ 14, barut 6, testi 11 akçe (taban); başlangıç 12 akçe. Geri alma: `HIKAYE_AYAR.ekonomi`.

## OTOMATİK ÇALIŞMA (Phase 2 sonu + Phase 3; gözetimsiz, 2026-12-15)

Kullanıcı talimatı: adım adım onay yok; her adımın planı burada; test geçerse commit + `yeniden-tasarim`'e push; `main`'e dokunma yok;
pixellab/elevenlabs yok; Phase 3 bitince dur. Kararlar aşağıda "OTOMATİK KARARLAR"da.

### Adım 0: açılış hatası (yalnız teşhis)
Durum: **bitti** (ayarlara dokunulmadı). Sonuç raporda.

### Adım 1: tek kahraman (oyuncu geri bildirimi)
Plan: takipçileri kaldır; arkadaşlarla iletişimi üç kanala bağla (ara sahne, kamp, telsiz: `js/dunya/sahne.js`); açılışta dörtlünün ayrıldığı
kısa ara sahne; Fener Kulübesi'nin kayıt fenerinde Eşref'le kamp konuşması; Sisli Geçit'teki yardım noktasını telsiz **çağrı noktası**na çevir;
oda girişlerinde ve olaylarda arkadaş satırlarını telsize ya da Göko'ya taşı; ekip hamlesini kaldır; belgeler (GDD, NARRATIVE, WORLD, ROADMAP).
Test: açılış sahnesi bir kez ve kontrol geri gelir; telsiz oyunu durdurmaz; koşullu, tek seferlik telsiz; kamp konuşması; çağrı noktası Mete'yle açılır,
Mete ekipte değilse açılmaz; yüz yüze konuşma yalnız sahnede (metin taraması); takipçi yok.
Durum: **bitti.** `dunya` 70/70, bütün takımlar geçti.

### Adım 2: Phase 2'nin kalanı
Plan: 2.3 kanca altyapısı gerekli mi bak, değilse emeklilik planını yaz; 2.5 hikâye alanları (`fate`, `fac`, `rupt`, `shards`) ve `world`
(`rooms`, `gates`, `state`) kayıtta; kayıt sürümü 2 (göç: `save.dunya` → `save.world`); 3 kayıt yuvası ve seçim ekranı; 2.9 oda kapsamlı
varlık güncellemesi + 3 ekranlık odada kare süresi ölçümü.
Durum: **bitti.**
- 2.3: **atlandı, gerekçeli** → `docs/ESKI_OYUN_EMEKLILIK.md` (yeni dünya ayrı çalışma zamanı; `Play`'e yeni sistem eklenmiyor; 6 adımlı emeklilik planı).
- 2.5: `Dunya.hikayeOnar` (akıbet: ekip/ayrildi/rakip/olu/kayip; itibar -100..100; kırılma 0..100; parça sahibi grup/oyuncu/yok). Test: yaz → yeniden aç → aynı;
  bozuk alan onarılır; yoksa kurulur. Kayıt `SAVE_VER` 2; sürüm 1 kaydı (ve gece prototipinin `dunya` alanı) göçle taşınır, öncesi yedeklenir.
- Kayıt yuvaları: `Kayit.yuvaSec/ozet/yuvaOku`; 1. yuva eski anahtar (`yildiz-tasi-v3`), 2-3. yuva `-yuva2/3`. Ana menü > Fısıltı Ormanı → yuva ekranı.
  Test: yuvalar birbirini ezmez, özet hiçbir şey yazmaz, seçim hatırlanır, geçersiz seçim 1'e döner.
- 2.9: `Dunya.varliklar` yalnız etkin oda + komşularında güncellenir (test: 7 odada 84 sahte varlık, yalnız komşular sayıldı). Kayın Gövdesi
  (22x36 karo, 3,2 ekran) 84 varlıkla 180 kare: p95 ölçümü `test/cikti/rapor.json` > dunya; bütçenin çok altında.

**Phase 2 kapanışı (otomatik):** 2.1-2.9 bitti (2.3 gerekçeli atlandı). Prototipte 7 oda, harita, fener kapısı, çağrı noktası, kestirme,
erişilebilirlik araması, dünya ve hikâye durumu, 3 yuva. Kullanıcı onayı bekliyor.

### Adım 3.1: Göko'nun yeni sprite'ı ve tam animasyon seti
Plan: eski parça parça figürü iskelet tabanlı üreticiye çevir (`js/dunya/figur.js`): her poz bir iskelet (kalça, diz, ayak, omuz, dirsek, el, baş,
etek, atkı, silah açısı); kenar ışığı + dış çizgi; ART > 5 kare sayıları; aynı üretici diğer üç kahramanı da çizer (3.8 için).
Durum: **bitti.** 20 poz, kahraman başına 53 kare: durma 4, koşu 8, zıplama 2, düşüş 2, iniş 2, süzülme 2, kaçış 4, tutunma 2, tırmanma 3,
yerde kesik 4, yukarı kesik 4, havada dönen kesik 4, pike 2, şarj 2, ağır yarma 4, hasar 2, ölüm 4, atış 3, fırlatma 3, sendeleme 2.
Görüntüler: `test/cikti/30_figur_goko.png` … `33_figur_esref.png`. Test: her poz boş değil, palet dışı renk yok, kare sayıları ART > 5'e uygun.

### Adım 3.2: hareket iyileştirmeleri
Plan: kaçış, kenara tutunma + tırmanma, iniş toparlanması, saldırı arabelleği; diğer kahramanların C yetenekleri (3.8'in hareket kısmı);
yeni eylem tuşları (eski oyunu bozmadan KEYMAP'e ek ad); ölçüler belgeye.
Durum: **bitti.** Değerler GDD > 4.1 tablosunda (kaçış 16 kare/~59 px/10 kare dokunulmaz; tutunma 4 px tolerans; ağır iniş 10 kare ×0,3).
Test: kaçış mesafesi ve dokunulmazlık, bekleme, havada bir kez, tutunma ve tırmanma, bırakma, ağır iniş ve kaçışla iptal, arabellek,
Mete çakılmayla duvar kırar, Eşref platform kurar ve platform söner, Eftu'nun uzun dokunulmaz atılması.

### Adım 3.3-3.7, 3.5b, 3.9: vuruş hissi, silah sistemi, araçlar, düşmanlar, Bitir/Bağışla, kapma
Plan: `js/dunya/savas.js` (saldırı tanımları, duraklama, sarsıntı, şarj, araç yuvaları, mermi/zincir/testi, merhamet), `js/dunya/dusman.js` (algı, fark,
uyarı, denge, alarm; 3 tür), `js/dunya/ses.js` (Web Audio gürültü tabanlı silah sesleri), `js/dunya/efsun.js` (3.5c'nin en basit hâli, aynı adımda);
Orman odalarına düşman, eşya, sunak ve sarmaşıklı gizli köşe; arayüz (can, yağ, yuvalar, efsun, istemler); `test/savas.js`.
Durum: **bitti.** `savas` 37/37 (vuruş duraklaması, denge ölçütü, şarj, pike, kalkan, zincir kanca ve kalkan çekme, kuburluk, testiyle duvar kırma,
fark etme ve uyarı süreleri, sesten şüphe, borazan alarmı, gizlenen pusucu, sendeleme, Bitir, Bağışla, yağ bedeli, kayda yazılma, teslim ve bırakma,
balta düşer/alınır/sarmaşık keser/kırılır, sarmaşık ardındaki can kabı, oyuncu hasarı, ölüm ve fenerde uyanış, diken, üç efsun, düşmanlı odada kare süresi).
Değerler GDD > 5.1. Görüntüler `test/cikti/40-43_*.png`.

### Adım 3.8: diğer üç kahraman ve kısa bölüm prototipi
Plan: Eftu (hançer, uzun atılma, 2 can), Mete (balyoz, çift hasar, yere çakılma, 4 can), Eşref (arbalet cıvatası, geçici platform); kısa bölüm altyapısı
(lider geçici olarak değişir, bölüm bitince Göko'ya dönülür, bölümde ölünce bölümün başı); Oduncu Kampı'nın ateşinde Eftu'nun telsizi →
"Kuzey Yolu" (gizli oda, haritada yok); duraklatma menüsünde "Kahraman dene"; "Tuşlar" sayfası (duraklatma ve ana menü > Kontroller, ← →).
Durum: **bitti.** Test: kısa bölüm başlar, Eftu oynanır, çıkışta Göko'ya ve kampa dönülür, dönüş telsizi gelir; Kuzey Yolu Eftu'nun hareketiyle
hasarsız geçilir (bot); kahraman denemesi döngüsü; Mete balyozu çift hasar; Eşref'in cıvatası.

## OTOMATİK KARARLAR (Phase 2 sonu + Phase 3)

Her karar: ne · neden · alternatif · geri alma.

1. **Mete'nin yardım noktası → telsiz çağrı noktası** (Mete duvarın öbür yanından gelir, içeriden yıkar, yoluna gider). Neden: "üç yol" kuralı
   (lider / arkadaş / araç) korunuyor, telsiz oynanışa bağlanıyor, kısa bir hikâye anı çıkıyor (Mete'nin ölüleri duyduğu sırrına ilk ima),
   arkadaş yanında yürümüyor; Mete ekipte değilse yalnız cızırtı (kırılma/ihanet işaretine oturur). Alternatif: duvar önceden yıkılmış olur
   (an boşa gider) ya da yardım noktası tamamen kalkar (üç yol ikiye düşer). Geri alma: Adım 1 commit'i.
2. **Ekip hamlesi kaldırıldı**; yerine hikâye anına bağlı nadir yardım (senaryolu). "Ekip kapısı" → "karakter kapısı", "yardım noktası" → "çağrı noktası".
   Neden: arkadaş yanında değilken tuşla çağrılan vuruşun karşılığı yok. Alternatif: telsizle uzaktan destek (telsizin rolü büyür, oynanışta iş artar).
3. **Dörtlü hikâyede bilerek ayrılır** (açılış sahnesi): ayrı yollar kimin neyi gördüğünü ve sakladığını belirler; ihanet sistemi bundan beslenir.
   Eşref kamp konuşmasında Eftu'nun paketine ilk kez ima eder (NARRATIVE > 4.1: Eşref 1. perdede fark edip susar).
4. **Dünya durumu adları:** `gezilen/kapilar/gorulen` → `rooms/gates/state` (ROADMAP 2.5'in adları). Gece prototipinin kaydı kendiliğinden taşınır (test).
5. **Kanca altyapısı (2.3) yapılmadı**, yerine eski oyunun emeklilik planı (`docs/ESKI_OYUN_EMEKLILIK.md`). Neden: yeni sistemler `Play`'e eklenmiyor.
   Alternatif: kancaları yine de yazmak (emekliye ayrılacak koda yatırım). Geri alma: yok (kod eklenmedi).
6. **Kayıt sürümü 2 ve `save.world`:** dünya alanı `dunya` → `world`; hikâye alanları kaydın üst düzeyinde (GDD > 9 tablosu). Alternatif: hepsini `world` içinde
   tutmak (GDD tablosuyla çelişir). Geri alma: Adım 2 commit'i (göç geri alınırsa `world` alanı bilinmeyen alan olarak korunur, kayıp olmaz).
8. **Göko'nun görünüşü** (görünüşü belirgin etkiler): uzun, önü açık koyu kömür ceket (arka etek kahverengi astarlı, koşarken açılır), kehribar atkı,
   alında çatlak camlı pilot gözlüğü, kahverengi pantolon ve bot, Pervane Palası kalçada kında (yalnız saldırıda elde). Kahramanlar sis rampasını
   kullanmaz (ART > 1.2: arka plandan ayrılsın). Alternatif: gece prototipindeki mavi-gri ceket (sis rampası; arka planla karışıyordu).
   Geri alma: `js/dunya/figur.js` > `Figur.TIP.goko` ya da 3.1 commit'i.
9. **Tuşlar (dünya):** ← → yürü · Z zıpla · X vur (basılı: şarj) · C/Shift kaç · A araç 1 · S araç 2 · Q efsun · ↑ etkileşim · Tab harita · Esc durdur.
   Alternatif düzen: J vur, K zıpla, L kaç, U/I araçlar, O efsun. Dünyada A/S yürüme sayılmaz (ok tuşları); eski oyunda WASD aynen çalışır.
   Neden: Z/X/C/A/S tek el, ok tuşları öbür el (platform oyunlarının alışılmış düzeni). Alternatif: eski X=yetenek, C=saldırı düzeni (C ile kaçış daha doğal).
10. **Kaçış = alçak atılma** (GDD'deki "yuvarlanma" yerine): dönen sprite çizmek yerine öne eğik, alçak bir atılma; ilk 10 kare dokunulmaz. His olarak tok ve kısa.
11. **Fısıltı Ormanı'nın üç düşmanı** (ton ve görünüş): *Sisli Oduncu* (başlıklı, yüzü olmayan soluk bir köylü; kütükte balta sallamaya devam ediyor;
    fener yaklaşınca bir anlığına gerçek yüzü görünür; bağışlanabilir), *Yaprak Pusucu* (yaprak yığını sanılan, ince bacaklı bir yaban), *Saray Muhafızı*
    (miğfer, uzun kalkan, mızrak; görünce borazan çalar; canı azalınca teslim olur, bırakılabilir). Neden: üç aile (sisli/yaban/insan), üç ayrı soru
    (merhamet / dikkat / kalkan okuma), Saray'ın ormandaki varlığı hikâyeye bağlanır. Alternatif: Aç Tilkiler (sürü) ya da Ağ Örümceği. Geri alma: Orman
    odalarındaki `dusman` listeleri.
12. **Bağışla'nın sonucu:** sisli köylüye döner, tek cümle söyler ("Adım neydi? Biri adımı istemişti."), gider; köyde pencere yanar (`world.state.koy.pencere`).
    Bitir: mezar (`koy.mezar`). Sayaçlar `world.state.merhamet` (GDD'deki `mem.mercy` yerine dünya durumunda; köy değişikliği oradan okunur).
    Teslim olan muhafız bırakılabilir ("Kont sormayacak. Ben de söylemeyeceğim."), sonra başka yerde karşına çıkabilir (Phase 4).
13. **Ölüm kuralı:** can biterse son kayıt fenerinde uyanış, düşmanlar yerine döner, sisli kararları kalıcı, ceza yok (para/eşya kaybı yok).
    Alternatif: öldüğün yerde "yankı" (GDD > 7 "Senin Yankın") ya da ruh/para bırakma. Neden: prototipte açık ve adil; ölüm cezası Phase 7 dengesinde.
14. **Fener araç yuvasında** (A basılı tut); X artık saldırı. Fener alındığında boş yuvaya girer. Kayıt fenerinde araç menüsü.
15. **Araçların yerleri:** Çeki Zinciri ve barut Oduncu Kampı'ndaki Saray sandıklarında, Kuburluk Fener Kulübesi'ndeki Bekçi zulasında, Barut Testisi
    Kayın Dibi'nde; can kabı Oduncu Kampı'nda sarmaşıkla kapalı bir köşede (balta ya da Kor efsunu). Efsun sunakları: Yel (Kayın Gövdesi tepesi),
    Kor (Sisli Geçit, Tarikat mumu), Gölge (Kovuk dibi, Bekçi işareti); tek yuva, son dokunulan kalır.
16. **Ses:** silah başına ayrı Web Audio sesi (gürültü + süzgeç), kuburlukta uzun kuyruk, kalkanda çınlama, telsizde cızırtı. Müzik hâlâ yok.
17. **İlk kısa bölüm: Eftu · Kuzey Yolu** (hikâyeyi etkiler): Eftu Saray sandığının kilidinde, şenlikten önce paketi teslim ettiği adamın kehribar
    renkli el izini bulur; kendi kendine "Göko'ya söylemeyeceğim. Henüz." der, telsizde "Şenlik malları. Bir şey yok." diye **yalan söyler.**
    Neden: V2 "Açık Kut"ta kırılma küçük yalanlarla görünür (NARRATIVE > 3.5); oyuncu yalanı bilir, Göko bilmez. Ayrıca oyuncunun Göko'nun kampındaki
    sandıktaki el iziyle (Oduncu Kampı notu) bağ kurmasını sağlar. Alternatif: tarafsız bir keşif bölümü. Geri alma: `ORMAN.kisaBolumler`, `kuzey_yolu`.
18. **Kahraman deneme** duraklatma menüsünde yalnız prototip içindir (oyuncu hareket setlerini denesin diye); son oyunda kısa bölümler dışında yok.
7. **Yuvalar bütün kaydı kapsar** (eski oyun + dünya); 1. yuva eski anahtar. Neden: geriye uyum, tek kayıt nesnesi. Alternatif: yalnız dünya için yuva
   (eski oyun ayrı) — eski oyun emekliye ayrılacağı için gereksiz karmaşa.

## GECE RAPORU (2026-12-15 gecesi; sabah okumak için)

**Yapılanlar (üçü de bitti, testler geçti, `yeniden-tasarim`'e push edildi; `main`'e dokunulmadı):**
1. **Test koşucusu** `node test/run.mjs`: bütün testler tek komutla, geçti/kaldı ölçütleri, konsol hatası yakalama, ekran görüntüleri ve kare süresi;
   rapor `test/cikti/rapor.md`. Ayıklama için `--ifade "<js>"`.
2. **Kayıt sürümleme** (`js/kayit.js`): yeni anahtar `yildiz-tasi-v3`, sürüm alanı, göç zinciri, onarım. Eski kayıt (`v2`) hiç değişmiyor,
   birebir kopyası arşive yazılıyor, yeni oyun temiz başlıyor, başlıkta bir kez kısa not. Bozuk kayıt silinmiyor, karantinaya kopyalanıyor.
3. **Fısıltı Ormanı kaba prototipi** (7 oda, `js/dunya/`): yatay ve dikey oda geçişi, dikey kamera, Göko'nun yeni ölçekte hareketi (çift zıplama,
   süzülme), üç arkadaş takipçi, Bekçi Feneri ve yağ, fenerle görünen platformlar, Mete'nin yardım noktası, tek yönlü kestirme, kayıt fenerleri,
   harita ekranı, bir unutulmuş ad, kodla çizilmiş karanlık orman (32 renk, dithering, ışık haritası). **Nasıl açılır:** `index.html` → ana menüde
   "Fısıltı Ormanı (prototip)" ya da doğrudan `index.html#orman`. Tuşlar: ← → yürü, Z zıpla (havada tekrar: çift zıplama, basılı: süzül),
   X basılı: fener, ↑ incele/etkileş, Tab harita, Esc durdur.

**Test edilenler** (son koşu, hepsi geçti): eski akış 4 karakter `end`; hafıza 19/19; NPC 25/25; ilişki 25/25; zor kesitler 8×4; kayıt 29/29;
dünya 51/51 (veri, sınır tutarlılığı, erişilebilirlik araması, iki yönlü kapı, kestirme tek yön, geçişler, kamera, fener ve yağ, yardım, kayıt,
harita, takipçiler, bütün odaların çizimi); konsol hatası 0; kare süresi oda başına ~1-1,5 ms (bütçe 16,7). 14 ekran görüntüsü `test/cikti/`'de.

**Kontrol etmeni istediğim kararlar** (ayrıntı ve geri alma yolu aşağıda "GECE KARARLARI"nda): prototip eski sistemden ayrı yazıldı (4);
yeni hareket değerleri (6); prototipteki yeni hikâye tohumları: "G." imzalı mektup, Saadet, sahte Bekçi işareti (7); müzik yok, yalnız rüzgâr (11).

**Doğrulanmayanlar:** prototip **elle oynanmadı** (his, zorluk, okunabilirlik yalnız testler ve ekran görüntüleriyle bakıldı); dokunmatik denenmedi;
erişilebilirlik araması tutucu (kafa çarpması, duvara sürtünme gibi incelikleri saymaz).

**Kalanlar:** 2.3 kanca altyapısı (prototip ayrık olduğu için gerekmedi; eski `Play` emekliye ayrılınca karar), 2.5'in grup/akıbet/parça alanları,
3 kayıt yuvası, takipçilerin havada lideri birebir izlemesi (geçici), Phase 3 (savaş, düşman, yeni sprite'ın tam animasyonu).
**Önerilen sıradaki adım:** prototipi 10 dakika oyna, his/ton/görünüş için not ver; sonra Phase 2'nin kalanı ya da Phase 3'e geçiş kararı.

## Phase 0 teslimleri

- [x] Dosya yedeği: `yedek/2026-12-14_yeniden_tasarim_oncesi/`
- [x] Yerel git: `yeniden-tasarim` dalı `origin/yeniden-tasarim`'i izliyor; yerel `pre-redesign` etiketi → `3479d38`
- [x] Belgelerin `docs/` altına taşınması `yeniden-tasarim` dalına commit edildi (README yolları güncellendi, `CLAUDE.local.md` `.gitignore`'da)
- [x] `yeniden-tasarim` dalı (`25bc563`) ve `pre-redesign` etiketi (`3479d38`) GitHub'a gönderildi (2026-12-15)
- [x] Oyunu çalıştırma ve test yöntemi doğrulandı (başsız Edge koşucusu; bütün testler geçti) → `PROJECT_AUDIT.md` > 2
- [x] `docs/PROJECT_AUDIT.md` (araçlar, mimari, bağımlılık haritası, özellik envanteri, eski kararların akıbeti)
- [x] `docs/EXISTING_SYSTEMS.md`
- [x] `docs/TECHNICAL_RISKS.md`
- [x] `GELISTIRME_GUNLUGU.md`: eski kararlar ve eski "Sıradaki adım" geçersiz olarak işaretlendi, yeni karar bölümü ve oturum kaydı eklendi
- [x] `OYUN_PLANI.md`: Yol haritası v3 geçersiz olarak işaretlendi
- [x] Kökteki `CLAUDE.md` yeniden tasarım bölümüyle oluşturuldu (kaynak taslak `docs/CLAUDE_MD_TASLAK.md`)
- [x] Kullanıcı kararı: altı silah korunmuyor; yönerge Bölüm 12, CLAUDE.md, günlük ve denetim belgesi buna göre düzeltildi

## Phase 1 teslimleri

- [x] Soru turları (4 tur) ve kullanıcı kararları → `GELISTIRME_GUNLUGU.md` > Oturum 12
- [x] `docs/REFERENCE_GAME_ANALYSIS.md` (6 oyun, kaynaklı)
- [x] `docs/CORE_GAMEPLAY_PILLARS.md` (7 sütun + karar kuralları)
- [x] `docs/NARRATIVE_DIRECTION.md` (3 öncül, ortak iskelet, dört lider katmanı ve kesişme tablosu, akıbetler, sonlar, iş yükü)
- [x] `docs/WORLD_DESIGN.md` (üç katlı vadi, 7 bölge + gizli, kapılar, harita, dikey dilim planı)
- [x] `docs/GAME_DESIGN_DOCUMENT.md` (karakter sistemi, 3 silah seti, savaş, düşman, boss, hafıza, ekonomi, kayıt)
- [x] `docs/ART_DIRECTION.md` + `docs/sanat/` (32 renkli palet, kodla çizilmiş örnek sahne, üretici betik; ses yönü)
- [x] `docs/ASSET_NEEDS.md`
- [x] `docs/ROADMAP.md` + `OYUN_PLANI.md` özeti
- [x] Ücretsiz kota kuralı `CLAUDE.md`'ye ve sanat yönüne eklendi

## Phase 1 kararları (kullanıcı, 2026-12-15, ikinci tur)

- Öncül A beğenilmedi; **B "Kut Kavgası" temelli yeni öncül "Kırık Kut"** yazıldı: ihanetler dörtlünün içinden, lidere ve kararlara göre değişir; gruplar arası
  güç savaşı; A'dan unutulan geçmiş ve fener kaldı. Tolga Hoca ihanetin merkezi değil, küçük tüccar.
- Silah: karma set (Miras ve Zanaat + Kuburluk ve Barut Testisi + 3 basit efsun, efsunlar should-have).
- Para: Akçe; fener yağı hikâyede ve oynanışta önemli kaynak (para değil).
- Eski kayıtlar: Arşivle. Küfüre izin var. "Melisa'nın Bahçesi" tamam.
- Sanat örneği ve palet onaylı; pixellab portre denemesi yok, portreler kodla.
- `test/run.mjs` onaylandı (Phase 2'nin ilk adımı).

## Phase 1 onayı (kullanıcı, 2026-12-15, üçüncü tur)

- Öncül **"Kırık Kut"**, varyant **V2 "Açık Kut"**: her arkadaş kendi perdesinde ihanet edebilir, aynı oyunda birden çok ihanet olabilir (zaman sorun değil).
- Eftu'nun Sarayda rehine tutulan küçük kardeşi eklendi (geçici ad Ece; çocuk: ölmez, dövüş hedefi olmaz).
- V2 belgelere işlendi: NARRATIVE (ihanet pencereleri, ayrılık/dönüş/rakip, sahte ihanet güvencesi), GDD (ekipten ayrılma, hain boss'ları, ihanet simülasyonu testi),
  WORLD (ekip kapılarına araç yolu), ROADMAP (4.10, 4.10b `test/ihanet.js`, 4.10c; tahmin ~58-78 + 11-14 oturum).
- **Phase 1 onaylandı.** Commit ve push yapıldı (`yeniden-tasarim`; `main`'e dokunulmadı).

## Gece çalışması (2026-12-15 gecesi, gözetimsiz)

Kullanıcı talimatı: Phase 2'nin ilk üç adımı sırayla; bu gece onay kapısı yok; her adımın planı burada, test geçerse commit + `yeniden-tasarim`'e push.
Kararlar aşağıda "GECE KARARLARI"nda; her büyük karar ayrı commit (geri almak için `git revert <commit>`).

### Adım 1: başsız test koşucusu `test/run.mjs` (ROADMAP 2.1)

Plan: `docs/test_kosucu_taslak.mjs`'i projeye al; takım (suite) yapısı, her takım için geçti/kaldı ölçütü, çıkış kodu, konsol hatası yakalama,
tuval ekran görüntüleri, kare süresi ölçümü, rapor dosyası (`test/cikti/rapor.md` + `rapor.json`; klasör `.gitignore`'da). Yeni test dosyaları
(`test/kayit.js`, `test/dunya.js`) varsa kendiliğinden yüklenir.

Durum: **bitti.** `node test/run.mjs` → flow ✓ (4 karakter `end`), mem 19/19, npc 25/25, rel 25/25, feas 8 kesit × 4 karakter ✓, konsol hatası 0.
Kare süresi (update+draw, başsız): eski kısımlarda ort. ~1,2 ms, p95 ≤ 2,4 ms (bütçe 16,7 ms).
Bulunan iki test kurulumu sorunu (oyun hatası değil): taslakta `feasible` hep ✗ veriyordu (`fullFlow` sonunda `Game.instant=false` kalıyordu);
`npcTests` bitince gerçek oyun döngüsü yarım kalmış sahneyi oynatıp konsola hata düşürüyordu. Koşucu her takımdan önce `instant`'ı açıyor,
takım bittiği anda aynı değerlendirmede başlığa dönüyor.

### Adım 2: kayıt sürümleme ve eski kaydın arşivi (ROADMAP 2.2)

Plan: yeni modül `js/kayit.js` (`Kayit`): anahtar `yildiz-tasi-v3`, `ver` alanı, sıralı göç zinciri (`Kayit.GOC`), alan onarımı, eski kaydın arşivi,
bozuk ve gelecek sürümlü kayıtlar için karantina. `game.js`'teki `loadSave`/`writeSave` bu modüle bağlanır. Eski testler gerçek anahtarı
`SAVE_KEY` üstünden saklayıp geri koyar. Yeni `test/kayit.js` sahte depoyla çalışır, gerçek `localStorage`'a dokunmaz.

Durum: **bitti.** `kayitTests()` 29/29; eski testler tam geçti; konsol hatası 0. Başlıkta arşiv notu ekran görüntüsüyle doğrulandı
(`test/cikti/01b_baslik_eski_kayit_notu.png`).
Davranış özeti:
- `yildiz-tasi-v2` hiç yazılmaz, silinmez. İlk açılışta birebir kopyası `yildiz-tasi-arsiv-v2`'ye yazılır. Eski kayıt sonradan değişirse ikinci
  kopya zaman damgasıyla alınır, ilki ezilmez.
- Yeni oyun temiz başlar. Başlıkta bir kez not: "Eski yolculuğun arşivlendi; silinmedi. Bu yol baştan başlıyor." (ilk Enter'da görüldü sayılır).
- Okunamayan kayıt → `yildiz-tasi-karantina-bozuk-<zaman>`; bu koddan yeni sürüm → `...-gelecek-v<n>-<zaman>`; göç adımı eksik → `...-goc-<zaman>`.
  Her durumda oyun temiz kayıtla açılır, ham veri kaybolmaz.
- Göçten önce ham kayıt `yildiz-tasi-v3-yedek-v<eski sürüm>`'e yazılır. Bilinmeyen alanlar korunur; bilinen alanların türü bozuksa varsayılana döner.
- Yüklemek kaydı yazmaz; oyuncu bir şey yapınca yazılır.

Yapılmayan (bilerek): 3 kayıt yuvası (GDD > 11). Yuva arayüzü dünya kaydıyla (2.5) birlikte anlamlı; `Kayit.KEY` tek yerde, yuvalar
`yildiz-tasi-v3-<n>` olarak eklenebilir. Gizli mektup (GDD > 11) anlatı işi: Phase 4.

### Adım 3: 6-8 odalık kaba Fısıltı Ormanı prototipi (ROADMAP 2.4-2.8'in kaba hâli)

Plan: eski `Play`/`Level`'e dokunmadan yeni bir çalışma zamanı (`js/dunya/orman.js` veri, `sanat.js` kodla çizim, `dunya.js` motor), sahne `'dunya'`.
Oda biçimi + geçiş + dikey kamera (2.4), dünya durumu kayıtta (2.5, kaba), harita (2.6), takipçiler + yardım noktası + fener kapısı + kestirme (2.7),
gerçek hareket kodundan ölçülen yörüngelerle erişilebilirlik araması (2.8, kaba), oda başına kare süresi (2.9). Test: `test/dunya.js`.

Durum: **bitti (kaba).** 7 oda, dünya ızgarasında yerleşik (köy tarafından doğuya ve yukarı):

| Oda | Boyut (karo) | İçerik |
|---|---|---|
| Orman Kenarı | 44x14 | başlangıç, kayıt feneri, yırtık şenlik flamaları, devrik araba (yüz yakılmamış mum), diken |
| Oduncu Kampı | 32x14 | kütükte bırakılmış balta, Saray mühürlü şenlik sandıkları, yüzü kazınmış dört çöp adam çizimi; tavanda kestirme ağzı |
| Kayın Dibi | 26x14 | gövdeye kazınmış dört köşeli yıldız; gövdenin içine çıkan dallar; doğuda Sisli Geçit |
| Kayın Gövdesi | 22x36 | dikey şaft (3 ekran), yüksek çıkıntı (çift zıplama), parlayan mantarlar, biri burada uyumuş; kanca halkası (sonra dönülecek) |
| Fener Kulübesi | 46x14 | Bekçi Feneri, kayıt feneri, "G." imzalı yarım mektup, vadinin manzarası; batıda Kovuk'a düşüş |
| Kovuk | 20x36 | tek yönlü düşüş şaftı; dipte kol: kapak açılır, Oduncu Kampı'na kısa yol |
| Sisli Geçit | 40x20 | bilerek örülmüş çatlak duvar: Mete'nin yardım noktası **ya da** fenerle görünen platformlar; arkada unutulmuş ad (Saadet), kanca halkası |

Ölçülen hareket: tek zıplama ≈3,4 karo, çift zıplama ≈5,5 karo (gerçek koddan). Fenersiz en yüksek basamakla duvar oyuğu arasında 8 karo var:
kapı gerçek kapı (arama ve ölçü birlikte doğruluyor).
Geliştirirken testlerin yakaladığı ve düzeltilen tasarım hataları: tümsekten atlayan oyuncu dikenlere iniyordu (dikenler kaydırıldı); 3 karoluk basamakta
zıplama payı sıfırdı (zıplama 5,5 → 5,8); kanca noktası etkileşim yarıçapı dışındaydı; geniş yarıçaplı nesne yakındaki adı gölgeliyordu
(en yakın nesne seçimi); haritada bir satır değişikliği iki satıra uygulanmıştı (tekil nesne testi eklendi).

## GECE KARARLARI

Her karar: ne seçildi · neden · alternatif · geri alma (commit).

1. **Test çıktıları proje içinde, git dışında** (`test/cikti/`, `.gitignore`'da). Neden: sabah raporu ve ekran görüntüleri kolay bulunsun; depoyu
   şişirmesin. Alternatif: işletim sisteminin geçici klasörü (taslaktaki gibi). Geri alma: `YT_OUT` ortam değişkeni ya da commit `27de712`.
2. **Eski kaydın arşivi: kopyala, dokunma, yeni oyun temiz** (kullanıcının "Arşivle" kararının uygulaması). Ayrıntı: Adım 2. Alternatif: eski
   kaydı göçle yeni şemaya taşımak (eski ilerleme yeni dünyada anlamsız; reddedildi). Başlık notu kısa ve şakasız (GDD > 11 tonu).
3. **Bozuk ya da gelecek sürümlü kayıt atılmaz, karantinaya kopyalanır.** Neden: kayıt kaybı en kötü hata; sessiz silme yok. Alternatif: yüklemeyi
   reddedip oyunu açmamak (oyuncuyu kilitler). Commit `c0d911e`.
4. **Prototip eski kısım sisteminden ayrı yazıldı** (`js/dunya/`, sahne `'dunya'`; yalnız `moveBody`, `Input`, `Sound` ortak). Neden: `Play` beş katlı
   sarma zincirleriyle dolu (TECHNICAL_RISKS R4), `Level` 12 satıra kilitli (R1); ayrı yazınca eski testler bozulmadı ve yeni yapı (bölge başına veri
   dosyası, WORLD > 9) temiz başladı. Alternatif: `Level`'e değişken yükseklik eklemek ve `Play`'i genişletmek (daha az kod, çok daha riskli).
   Sonuç: eski oyun olduğu gibi duruyor; ileride `Play` emekliye ayrılacak. Geri alma: commit `04bf817`'yi geri al ya da `index.html`'deki üç `js/dunya/` satırını kaldır.
5. **Oda bağlantısı dünya koordinatlarıyla** (ayrı kapı listesi yok): iki odanın sınır karoları açıksa geçilir; odadan dışarı karo sorgusu komşu odaya
   düşer (sınırda çarpışma kesintisiz), harita doğrudan oda dikdörtgenlerinden çizilir. Alternatif: her odaya çıkış listesi (daha esnek, tutarsızlık riski).
   Tutarlılık testle denetleniyor (yan açıklık boşluğa açılamaz, bütün odalar bağlı).
6. **Yeni ölçek ve yeni hareket kodu** (`Lider`: gövde 10x30, çizim 18x36, ART > 3). Değerler: koşu 1,75 · havada 1,9 · zıplama 5,8 (≈3,4 karo) ·
   çift zıplama 5,0 (toplam ≈5,5 karo) · süzülme düşüşü 0,75 (en çok 100 kare) · zıplama arabelleği 7, coyote 6. Zıplama 5,5'ten 5,8'e çıkarıldı:
   ölçüm 3 karoluk basamakta pay bırakmıyordu. Alternatif: eski 20x22 `Player` (çocuksu oran, eski sisteme bağlı). Phase 3'te ince ayar.
   Geri alma: `js/dunya/dunya.js` > `Lider.HIZ`.
7. **Prototipteki hikâye tohumları** (kanon değil; beğenmezsen metinler `js/dunya/orman.js`'te tek yerde): Göko'nun babası Doğan'a "G." imzalı
   bir uyarı ("Feneri yakma, Doğan. Yaktığın an seni de görürler."); Saray mühürlü ama yağmalanmamış şenlik sandıkları; yüzü kazınmış dört çöp adam
   (dörtlünün biri silinmiş: ihanet imâsı); Sis Kulesi'nde otuz yıldır olmayan Bekçilerin işaret düzenini **taklit eden** bir ışık; adını "birine
   vermiş" unutulmuş kadın Saadet (adların toplandığı imâsı); Tarikat'ın yanık bıraktığı mum; "birilerinin bilerek ördüğü" duvar. Ton: gizem, kayıp,
   güvensizlik; şaka yok. Alternatif: nötr yer tutucu metinler. Seçim gerekçesi: senin yönün (gizem, ihanet; daha karanlık ve olgun olanı seç).
8. **İlk ekip kapısı Sisli Geçit'te çatlak duvar** (WORLD > 4.1 "çatlak duvar"): yardım noktasında Mete yıkar (kısa olay, menü yok) **ya da** fener
   yanarken görünen platformlardan duvarın yüksek oyuğuna çıkılır (araç yolu yerine fener yolu). Alternatif: yüksek çıkıntı kapısı (Göko kendi
   yeteneğiyle geçer; prototipte bir şey sınamaz). Kestirme: Kovuk'un dibindeki kol yalnız yukarıdan çekilir, kampa iner; aşağıdan çıkılamaz (testli).
9. **Fener ve yağ:** X basılı tutulunca yanar; yağ 100 birim, kare başı 0,16 (≈10 sn); kayıt fenerinde dolar. Yanarken fenerle görünen platformlar
   basılır; fener sönerse üstündeysen düşersin. Yağ azalınca ışık titrer. Alternatif: aç/kapa tuşu (GDD > 4.2 "basılı tutunca"ya aykırı).
10. **Sanat yöntemi:** her şey kodla (pixellab/elevenlabs kullanılmadı). 32 renkli palet; oda karoları odaya girince bir kez çizilir; ışık 160x90 haritada
    Bayer dithering'le nicelenip büyütülür (sıcak ışık hem aydınlatır hem ısıtır); arka planda ay, iki katman orman silüeti, Fısıltı Kayını işaret yapısı
    (her odadan görünür), sis. Karakterler parça parça kodla çizilir, dört arkadaşın kıyafeti farklı (Göko: koyu palto, pilot gözlüğü, kehribar atkı).
    Ölçüm: kare başına ~1-1,5 ms. Alternatif: elle çizilmiş sprite atlası (zaman), ücretli araç (yasak).
11. **Müzik yok, yalnız seyrek rüzgâr.** Eski çiptün yeni tonla uyumsuz; Phase 6'da ortam sesi. Alternatif: eski "orman" parçası.
12. **Prototipin girişi:** ana menüye "Fısıltı Ormanı (prototip)" maddesi ve `index.html#orman`. Eski oyunun "Baştan Başla"sı prototip ilerlemesini
    silmez. Alternatif: yalnız gizli adres (sabah bulması zor).
13. **Dünya durumu `Game.save.dunya` altında, `SAVE_VER` 1'de kaldı.** Kayıt modülü bilinmeyen alanı korur; `Dunya.durumOnar` kendi alanını onarır.
    Alternatif: SAVE_VER 2 ve göç (alan isteğe bağlı olduğu için gereksiz).
14. **Erişilebilirlik araması** (`dunyaErisim`): liderin gerçek kodundan ölçülen 100+ yörünge (iki yön) her basılabilir karodan yürütülür; engel ya da
    diken yolu keser. Tutucu: "ulaşılır" dediği gerçekten ulaşılır. Alternatif: soyut zıplama kuralları (gerçek fizikten kopabilir).


## Kullanıcı onayı bekleyen kararlar

- Gece kararları 4-14 (özellikle 4, 6, 7, 11): beğenmediğini söyle, geri alırım.
- Phase 2'nin kalanı (2.3 kanca altyapısı, 2.5'in grup/akıbet/parça alanları, kayıt yuvaları) mı, Phase 3'e geçiş mi?

## Sıradaki adım

00. (Derinlik turu + 5.2 sonrası, geçerli) En üstteki rapor > 6: kararlar ve onay; sonra Phase 5.3. Elle oynama ve his/denge turu.
0. (Phase 4 sonrası, geçerli) En üstteki "OTOMATİK ÇALIŞMA RAPORU (Phase 4)" > 5.
1. Kullanıcı prototipi oynar (`index.html#orman`, bkz. en üstteki "OTOMATİK ÇALIŞMA RAPORU" > 4) ve önemli kararlara (A-K) bakar.
2. His turu: geri bildirime göre değer ayarı (vuruş, kaçış, düşman sayısı/zorluk), dokunmatik eylemler.
3. Phase 2 ve 3 onayından sonra Phase 4 (4.1 eski metinlerin emekliye ayrılması, 4.10 kırılma ve ihanet, 4.2 tepki havuzu, 4.9 grup itibarı).
