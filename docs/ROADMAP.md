# Yıldız Taşı: Yeniden Tasarım Yol Haritası (Phase 1 önerisi)

Durum: **onaylı (Phase 1 onayı, 2026-12-15).** `OYUN_PLANI.md`'deki etkin yol haritası bu belgedir. Öncül: Kırık Kut, V2 "Açık Kut".
Öncelik: **M** must-have (olmadan oyun yayınlanmaz) · **S** should-have (planlanır, zaman daralırsa ertelenir) · **N** nice-to-have.
Her madde **test edilebilir bir ölçütle** biter; ölçüt gerçek oyunda (başsız tarayıcı testi + ekran görüntüsü, gerekirse elle) doğrulanmadan madde bitmiş sayılmaz.
Her aşamanın sonunda kullanıcı onayı. Oturum sayıları kaba tahmindir (bir oturum ≈ bir uzun çalışma oturumu).

**Temel ilke:** önce **Göko ile baştan sona oynanabilir oyun**; diğer üç liderin kişisel katmanı (Phase 7b) sonra.

## Phase 2: Dünya topolojisi ve keşif prototipi (~4-6 oturum)

| # | Madde | Ö | Ölçüt |
|---|---|---|---|
| 2.1 | Başsız test koşucusu `test/run.mjs` (mevcut testler + ekran görüntüsü + FPS; **kullanıcı onayladı**) | M | Tek komutla bütün eski testler geçer, rapor dosyası çıkar |
| 2.2 | Kayıt sürümleme: `yildiz-tasi-v3`, `ver`, göç zinciri, eski kayıt arşivi (seçilen seçeneğe göre) | M | Eski kayıt hiç değişmeden yedekte duruyor; eski/yeni/bozuk kayıt testleri geçer |
| 2.3 | ~~Kanca altyapısı (`Play.hooks`)~~ → **eski oyunun emeklilik planı** (`ESKI_OYUN_EMEKLILIK.md`; yeni dünya ayrı çalışma zamanı) | M | Yeni sistemler `Play`'e eklenmiyor; eski akış testleri geçer |
| 2.4 | Oda formatı (değişken boyut ızgara + bağlantılar), oda geçişi, dikey kamera | M | 6-8 odalık gri kutu Orman parçasında yatay ve dikey geçiş, kamera sınırları doğru |
| 2.5 | Dünya durumu modülü (`world.rooms`, `world.gates`, `world.state`, `fate`, `fac`, `rupt`, `shards`) | M | Kayda yazılır, yeniden açılınca korunur (test) |
| 2.6 | Harita ekranı (Merve'nin haritası: gezilen odalar, kapı simgeleri, konum) | M | Gri kutuda gezilen odalar çiziliyor, gezilmeyenler boş |
| 2.7 | ~~Ekip takipçileri~~ (kaldırıldı: tek kahraman) + bir çağrı noktası (telsiz) + bir fener kapısı + bir kestirme; ara sahne, kamp, telsiz | M | Prototipte bir kapı iki yoldan da geçiliyor; arkadaşsız geçiş testli |
| 2.8 | Erişilebilirlik testi (dünya sürümü): her kritik kapı her durumda çözülebilir | M | Prototip grafiğinde softlock yok |
| 2.9 | Büyük oda performansı | M | 3 ekranlık odada 60 FPS (başsız ölçüm), etkin oda + komşu güncellemesi |

## Phase 3: Çekirdek oynanış (~5-7 oturum)

| # | Madde | Ö | Ölçüt |
|---|---|---|---|
| 3.1 | Göko'nun yeni sprite'ı (18x36) ve tam animasyon seti | M | Ekran görüntüsünde bütün pozlar okunur; ART > 5 kare sayıları |
| 3.2 | Hareket iyileştirmeleri: kaçış, kenara tutunma, iniş toparlanması, saldırı arabelleği | M | Ölçülen değerler belgede; geçilebilirlik testi |
| 3.3 | Vuruş hissi: vuruş duraklaması, sarsılma, toparlanma kareleri, şarjlı vuruş | M | Her vuruş türünde ölçülen kare değerleri; ekran kaydıyla kontrol |
| 3.4 | Silah sistemi: imza silahı + 2 araç yuvası (ekip hamlesi kaldırıldı: tek kahraman) | M | Eski 6 silah yeni sistemde yok; yeni sistemde tuşlar Kontroller ekranında |
| 3.5 | Pervane Palası + Bekçi Feneri (fener yağıyla) + Çeki Zinciri | M | Denge ölçütü (GDD > 5.1): sıradan düşman ~2 sn |
| 3.5b | Barutlu araçlar: Kuburluk, Barut Testisi | M | Tok his (vuruş duraklaması, ses); sınırlı mermi; her birinin üstün olduğu durum var |
| 3.5c | Efsunlar (Yel, Kor, Gölge; en basit hâli) | S | Tek yuva, bekleme süresi; zaman daralırsa Phase 7'ye |
| 3.6 | Düşman davranış çekirdeği (fark etme, uyarı, sarsılma, alarm) + 3 orman düşmanı | M | Her düşmanın uyarı karesi var; davranış testi |
| 3.7 | Bitir / Bağışla | M | Sayaçlar kayda yazılıyor; köy değişikliği tetikleniyor (test bayrağı) |
| 3.8 | Diğer üç kahramanın hareket setleri yeni çizimde (yalnız kısa yan bölümler için) | M | Kısa bölüm prototipinde lider değişip geri dönüyor |
| 3.9 | Kapma silahları | S | Bir düşman türü baltasını düşürüyor, 6-10 kullanımda kırılıyor |

## Phase 4: Anlatı ve dünya sistemleri (~4-6 oturum)

| # | Madde | Ö | Ölçüt |
|---|---|---|---|
| 4.1 | Eski hikâye metinlerinin emekliye ayrılması (QUIPS, avokado, eski sahneler) | M | Oyunda eski metin kalmadı (metin taraması) |
| 4.2 | Tepki havuzu (koşullu replik, öncelik, tek seferlik) `memory.js` üstüne | M | Yaşanmamış olaya gönderme testi 0 hata |
| 4.3 | İlişki boyutları (Güven, Korku, Borç), kalıcı bozulma | M | `relTests` yeni sürümü geçer |
| 4.4 | NPC veritabanı genişlemesi (durum değişimi, taşınma, ölüm) | M | `npcTests` yeni sürümü geçer |
| 4.5 | Karakter akıbet sistemi + miras eşyası | M | Her ölüm durumunda erişilebilirlik testi geçer |
| 4.6 | Görev sistemi genişlemesi (çok aşamalı, gizli hedef, ikilem) | M | Örnek ikilem görevi iki sonuçla da bitiyor |
| 4.7 | Seçim geçmişi, Unutulanlar Defteri, sonlar ekranı | S | Ekranlar kayıttan doğru dolduruluyor |
| 4.8 | Akçe ve satıcı altyapısı (stok, ilişkiye ve grup itibarına göre fiyat), fener yağı ve barut kaynakları | M | Tolga'nın Tezgâhı yeni altyapıda; yağ fiyatı güç dengesiyle değişiyor (test) |
| 4.9 | **Grup itibarı** (Saray, Tarikat, Bekçiler, Meclis, İyeler) ve grup kapıları | M | Her grup kapısı iki yoldan geçiliyor; itibar dükkân/yol/müttefik etkisi test ediliyor |
| 4.10 | **Kırılma ve ihanet sistemi (V2)**: gizli değer, dört ihanet penceresi + son pencere, birden çok ihanet, ayrılık/dönüş/rakip, sahte ihanet, çift ajan, ayartmalar | M | Sistem bayraklarla çalışıyor; ayrılan arkadaş telsizden, kamplardan ve çağrı noktalarından çıkıyor |
| 4.10b | **İhanet simülasyonu testi** `test/ihanet.js` (GDD > 14: lider × hain alt kümeleri × zaman × akıbet × ittifak; 6 ölçüt) | M | Bütün durumlar geçer; rapor `test/run.mjs` çıktısında |
| 4.10c | Karakter kapılarının araç yolu (WORLD > 4.1) | M | Her kapı arkadaşsız geçilebiliyor (erişilebilirlik testi) |
| 4.11 | Parça sahipliği ve son belirleme | M | 6 ana sona bayrak simülasyonuyla ulaşılıyor |

## Phase 5: Bölge üretimi (~3-4 oturum / bölge; Orman ~5)

| # | Madde | Ö | Ölçüt |
|---|---|---|---|
| 5.1 | **Dikey dilim: önsöz + Fısıltı Ormanı**, yeni sanat ve ses yönüyle, son kaliteye yakın | M | WORLD > 8 ölçütleri; 35-50 dk; **kullanıcı onayı olmadan sonraki bölgeye geçilmez** |
| 5.2 | Yankı Mağaraları (**bitti 2026-12-22, onay bekliyor**) | M | Bölge yoğunluk kuralları (WORLD > 5); erişilebilirlik testi |
| 5.3 | Fener Burnu | M | aynı |
| 5.4 | Bulut Köprüleri | M | aynı |
| 5.5 | Sis Kulesi (maskeli balo, Eşref'in penceresi, sahte ihanet) | M | aynı |
| 5.6 | Yıldız Çukuru, son pencere, son dövüş, koşullu hain dövüşleri (birden çok) | M | 6 ana sona ulaşılabilir (bayrak simülasyonu + ihanet simülasyonu) |
| 5.7 | İsteğe bağlı alt bölgeler (Sisli Koru M dilimde; Kristal Galeri, Batık Köy, Ayaz Tepeleri S) | S | |

## Phase 6: Sanat, ses, sunum (~4-5 oturum)

| # | Madde | Ö | Ölçüt |
|---|---|---|---|
| 6.1 | Arayüzün yeni görünüşü, yazı tipi seçimi ve gömülmesi | M | Z/2, C/O ayrımı ekran görüntüsünde net; dış font bağlantısı yok |
| 6.2 | Bütün bölgelerde ortam sesi, boss temaları, müzik kutusu motifi | M | Her bölgede ayrı ortam katmanı |
| 6.3 | Portreler (48x48) | S | Kahramanlar ve ana NPC'ler |
| 6.4 | Ana menü ve kapanış sahneleri | M | |
| 6.5 | Erişilebilirlik ayarları (sarsıntı, parlama, yazı ölçeği) | M | Ayarlar kayda yazılıyor |

## Phase 7: İlerleme ve tekrar oynanabilirlik (~4-6 oturum + 7b)

| # | Madde | Ö | Ölçüt |
|---|---|---|---|
| 7.1 | Çatallı yükseltmeler, araç yükseltmeleri, can kapları (**öne alındı:** silahların çatalları ve can kapları derinlik turunda yapıldı) | M | Her yükseltme oyunda bir şeyi değiştiriyor (liste + test) |
| 7.2 | Yankı saldırıları (bağışlanan boss'lar) | S | |
| 7.3 | Kıymık ve isim aşınması | M | Unutma sırası doğru, Yeni Kont sonuna ulaşılabiliyor |
| 7.4 | Tuhaf sonlar (8 hedef) | S | Sonlar ekranında görünüyorlar |
| 7.5 | Meydan okuma odaları, gizli silahlar | S | |
| 7.6 | Yeni Oyun+ | S | |
| 7.7 | Kök Altı, Dip Han, Senin Yankın | N | |
| **7b** | **Diğer üç liderin kişisel katmanları** (Eftu, Mete, Eşref: açılış, ayartma yolu, 2-3 özel sahne, kilit sahne bakışları, kapanışlar; ilk ek liderle Göko'nun ihanet yolu) | S | Her lider oyunu baştan sona bitirebiliyor; kesişme tablosu (NARRATIVE > 4.1) oyunda doğrulanıyor. Tahmin: lider başına ~3-4 oturum |

## Phase 8: Entegrasyon ve QA (~3-4 oturum)

| # | Madde | Ö | Ölçüt |
|---|---|---|---|
| 8.1 | Tam oyun otomatik akışı (her son, her ölüm durumu, her lider) | M | Bot/simülasyon tam geçiş |
| 8.2 | Denge (silah, düşman, ekonomi) | M | Denge tablosu ve ölçümler |
| 8.3 | Elle oynanış turu ve hata düzeltme | M | Doğrulanamayanlar listesi raporda |
| 8.4 | Eski kayıtla açılış testi | M | Eski kayıt silinmeden yeni oyun açılıyor |

## Phase 9: Son cila (~2-3 oturum)

Tempo, karşılaşma kalitesi, görsel tutarlılık, ses geri bildirimi, erişilebilirlik. `main`'e birleştirme **yalnızca kullanıcı onayıyla.**

## Toplam kaba tahmin

| Kapsam | Oturum |
|---|---|
| Göko ile tamamlanmış oyun (Phase 2-9, 7b hariç; Kırık Kut V2) | ~58-78 |
| + diğer üç liderin katmanı (7b) | +11-14 |

Tahmin belirsiz; Phase 2 prototipinden sonra güncellenir. En büyük belirsizlikler: oda formatı dönüşümü (R1), kodla sanat üretim hızı (R11), seçim kombinasyonlarının testi.

## Kesinti sırası (zaman daralırsa)

1. N maddeleri → 2. S maddeleri (7b dahil) → 3. isteğe bağlı alt bölgelerin oda sayısı → 4. ana bölgelerin oda sayısı (yoğunluk korunarak).
Bölge sayısı, ana sonlar, Bitir/Bağışla, ihanet sistemi ve dikey dilim kalitesi kesilmez. Efsunlar ilk kesilecek S maddelerindendir.
