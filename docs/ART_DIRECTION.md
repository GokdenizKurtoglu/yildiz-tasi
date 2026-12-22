# Yıldız Taşı: Sanat ve Ses Yönü (Phase 1)

Dayanak: yönerge Bölüm 23-24; kullanıcı kararları (2026-12-15): piksel sanat ama çocuk oyunu gibi görünmesin; sınırlı ve karanlık palet,
güçlü ışık-gölge, dithering ve atmosfer; **pastel görünüm hiçbir katmanda kalmaz**; asıl üretim yöntemi kodla çizim ve kodla ses.

## 0. Görsel örnek (onay için)

| Dosya | Ne |
|---|---|
| `docs/sanat/ornek_sahne.png` | Fısıltı Ormanı, gece: Göko fener direğinin yanında, sağda baltasını kaldırmış bir Sisli Oduncu (saldırı uyarısı: balta ağzında kırmızı parıltı). Arkada Fısıltı Kayını (gövdede dört köşeli yıldız ve dört çentik), yırtık şenlik flamaları, yıkık tahta geçit. 320x180, 4 kat büyütülmüş |
| `docs/sanat/palet.png` | 32 renk: üstte 16 ortak çekirdek, altta 16 orman rengi |
| `docs/sanat/ornek_uret.py` | Örneği üreten betik (standart Python, oyun kodundan bağımsız). Yöntemi belgeler: her piksel "rampa + ton" olarak çizilir, ışık sonradan hesaplanır, ton geçişleri 4x4 Bayer dithering ile yapılır |

**Durum: kullanıcı örneği ve paleti onayladı (2026-12-15).** Örnek **yönü** gösterir, son kaliteyi değil: animasyon, ikincil hareket, daha zengin çevre ayrıntısı ve parçacıklar Phase 5'te (dikey dilim) gelir.
Ücretli araç kullanılmadı.

## 1. Görsel ilkeler

1. **Karanlık zemin, sıcak ışık havuzları.** Ekranın çoğu soğuk ve koyu (mavi-yeşil gölge); ilgi noktaları sıcak kehribar ışıkla ayrılır.
   Oyuncunun gözü ışığa gider: kayıt noktası, NPC, çıkış, tehlike.
2. **Silüet önce gelir.** Kahraman ve düşman her zaman arka plandan ayrılır: koyu figür + açık sis ya da aydınlık figür + koyu zemin.
   Düşmanlar arka plan renk rampasını **kullanmaz** (örnekteki ilk denemede sisli düşman sisle aynı rampadaydı ve okunmuyordu; düzeltildi).
3. **Işık hikâye anlatır.** Işığın olduğu yer güvenlidir ya da öyle görünür; tehlike kırmızısı yalnızca saldırı uyarısı ve hasarda kullanılır.
4. **Karanlık filtre yok.** Her bölge kendi paletiyle baştan çizilir; eski çizimler koyulaştırılmaz.
5. **Çocuksuluktan kaçınma ölçütleri:** iri kafa ve kısa beden yok (kafa boyun ~1/4'ü); doygun pastel ve gökkuşağı yok; sürekli gülümseyen yüz yok;
   yuvarlak "şeker" şekiller yerine kırık, aşınmış, kullanılmış nesneler; her karakterde görsel geçmiş (çatlak gözlük, yanık eldiven, bantlı diz).
6. **Dithering ölçülü:** yalnızca ışık geçişlerinde, sis kenarlarında ve büyük gradyanlarda; düz yüzeylerde yok. Ton geçişinin yalnızca orta
   %30'unda dithering (betikteki "bantlama"); ekran kafes gibi görünmemeli (ilk denemede bu hata vardı, düzeltildi).

## 2. Palet

**Kural:** her ekranda en fazla 32 renk = **16 ortak çekirdek** (her bölgede aynı) + **16 bölge rengi.** Yeni renk eklemek için bu belge güncellenir.

### 2.1 Ortak çekirdek (16)

| Rampa | Renkler (koyudan açığa) | Kullanım |
|---|---|---|
| Gece | `#07080c` `#0c1118` `#121b24` | en koyu gölgeler, gökyüzü, ana çizgi rengi |
| Taş | `#393b40` `#6c685b` | metal, taş, nötr |
| Kehribar | `#4a2414` `#8a4a1c` `#cf7d2e` `#f0b85a` `#faeab8` | ışık, fener, alev, kıvılcım, arayüz vurgusu |
| Ten | `#4a2e26` `#9a6a50` `#d8a886` | yüzler, eller |
| Tehlike | `#4a1016` `#8e2420` `#d9513a` | **yalnızca** saldırı uyarısı, hasar, kan yerine kırmızı kıvılcım |

### 2.2 Bölge renkleri

| Bölge | 16 rengin özeti (ana tonlar) | Duygu |
|---|---|---|
| **Orman** (örnekte, kesin) | sis `#1c2a33` `#2b3d45` `#44595c` `#6b8582` `#a9c4bc` · yaprak `#0b120f` `#13201a` `#1f3024` `#34432b` `#5e5a32` · kabuk `#120e10` `#241a1b` `#3b2a25` `#5e4231` `#8c6440` · kemik `#c9c2a8` | yosun yeşili, kemik beyazı, kehribar ışık |
| Mağara (uygulandı, 2026-12-22) | kömür ve pas kahvesi (`PAL.pas`: `#2a1712`, `#4b2a1c`, `#7a4428`), **camgöbeği kristal** (`PAL.kristal`: `#0f2a2f` → `#7fe0d8`) | gerçek karanlık, soğuk parıltı; seçilirlik için platform kenarları ve düşman gözleri soluk çizilir |
| Fener Burnu (taslak) | arduvaz mavisi (`#1f2a3d` → `#6f86a0`), tuz beyazı, fener altını çekirdekten | rüzgâr, tuz, yalnızlık |
| Bulut (taslak) | soluk mor (`#2a2338` → `#8f86a8`), fırtına grisi, soğuk beyaz | yükseklik, boşluk |
| Kule (taslak) | şarap kırmızısı (`#2e0f16` → `#8a3040`), kararmış altın, mürekkep siyahı | çürümüş görkem |
| Çukur (taslak) | yıldız beyazı ve boşluk (çok az renk, yüksek kontrast) | son |

Taslak paletler bölgenin dikey dilimi yapılırken orman örneğindeki gibi denenip kesinleşir.

## 3. Ölçek ve boyutlar

| Öğe | Boyut | Not |
|---|---|---|
| İç çözünürlük | 320x180, tam sayı ölçekleme | mevcut motor korunur; yazılar ayrıca 2 kat çözünürlükte (mevcut `ui.js`) |
| Karo | 16x16 | mevcut |
| Kahraman | ~14x34 gövde, 18x36 çizim alanı (silah hariç) | şimdiki 20x22'den uzun: 18-19 yaş, kafa ~1/4 boy |
| İnsan NPC | 14-18 x 30-36 | kahramanlarla aynı orantı |
| Küçük düşman | 12-20 px | hayvanlar, böcekler |
| Orta düşman | 20-28 x 30-40 | sisliler, muhafızlar |
| Büyük düşman / mini boss | 40-64 px | |
| Boss | 64-128 px | birden çok parça, ayrı hareket eden uzuvlar |
| Diyalog portresi | 48x48 | yeni; 3-4 ifade (nötr, gergin, üzgün, öfkeli) |

## 4. Işık

- **Ortam ışığı** bölge başına tek değer (orman gece: düşük); **nokta ışıklar** (fener, kandil, kristal, büyü) yarıçap ve yoğunlukla.
- Işık, rampada ton kaydırır (kodla: `ton + (ışık - eşik) × kazanç`), sonra dithering. Rampa soğuk-koyudan sıcak-açığa gider: ışık hem aydınlatır hem ısıtır.
- **Kenar ışığı (rim):** ışık kaynağına bakan sprite kenarı bir ton açılır; karakterleri karanlıkta ayırır.
- **Mağarada gerçek karanlık:** kahramanın kendi ışık yarıçapı ~24 px (şu an 64), fener açıkken koni ~110 px. Fener olmadan yol görünmez ama
  platform kenarları zayıf bir kenar ışığıyla seçilebilir (okunabilirlik ölçütü).
- Teknik: ışık katmanı her karede tam ekran yeniden hesaplanırsa pahalı; Phase 2'de ölçülür. Seçenek: ışık haritası düşük çözünürlükte (160x90)
  hesaplanıp büyütülür; statik ışıklar odaya girişte bir kez hesaplanır.

## 5. Animasyon standartları

| Hareket | Kare | Not |
|---|---|---|
| Durma | 4 | nefes, saç/atkı ikincil hareketi |
| Koşu | 8 | |
| Zıplama | 3 (yükselme, tepe, düşme) + iniş 2 | |
| İmza silahı saldırısı | 3-5 (hazırlık, vuruş, devam) | ağır silahta hazırlık uzun |
| Kaçış | 4 | |
| Hasar | 2 | + beyaz parlama 2 kare |
| Düşman saldırı uyarısı | en az 18 oyun karesi süren poz + kırmızı parıltı | elitte 12 |

Animasyon hızı ~12 kare/sn (5 oyun karesinde bir), vuruş anında vuruş duraklaması (GDD > 5.1).

## 6. Çevre ayrıntısı

- Katmanlar: gökyüzü → uzak silüet → sis bandı → orta plan (işaret yapısı) → oyun katmanı → ön plan silüeti (köşelerde, oyun alanını kapatmaz).
- Oyun katmanında **her oda en az bir anlatı nesnesi** (yarım bırakılmış iş, kişisel eşya, kırık şey).
- Tekrar eden simge: dört köşeli yıldız + dört çentik. Ölçülü kullanılır (bölge başına 2-3 kez).
- Ayrıntı yoğunluğu oyun katmanından uzaklaştıkça azalır; oyun katmanı en net, en kontrastlı katmandır.

## 7. Arayüz ve yazı

- Mevcut altyapı korunur (`ui.js`: net yazı, panel, sayfalama, sesler, Ayarlar). Görünüş: koyu panel (`#0c1118`, %90 opak), ince kehribar çerçeve,
  köşelerde dört köşeli yıldız motifi. Pastel çerçeveler ve renkli balonlar kalkar.
- Vurgu renkleri yeni palete taşınır: önemli kelime kehribar, uyarı tehlike kırmızısı, ipucu sis açığı (`#a9c4bc`).
- **Yazı tipi:** Türkçe harflerin tamamı şart; küçük boyda Z/2 ve C/O ayrımı (Pixelify Sans'taki sorun) kontrol edilir. Phase 6'da 2-3 açık lisanslı (OFL)
  piksel yazı tipi ekran görüntüsüyle karşılaştırılır ve projeye gömülür (dış bağlantı kalkar).
- Diyalog: konuşmacı adı + 48x48 portre; telsiz konuşmalarında portre cızırtılı; seçenekler kısa ve fiille başlar.
- Can: sayı yerine küçük kehribar fener simgeleri; fener yağı ince bir çubuk; barut ve testi sayısı küçük simgelerle.
- Grup itibarı: varsayılan olarak sayı yok, grup simgesi ve tavır; Ayarlar'da sayı görünümü.

## 8. Görsel efektler

Kodla parçacık: kıvılcım (kehribar), sis tutamı (sis rampası), toz, kırık taş, kemik beyazı kıymıklar, barut dumanı ve namlu alevi, efsunlar
(Yel: sis rampasında rüzgâr çizgileri; Kor: kehribar ve tehlike rampası; Gölge: gece rampasına dithering'le eriyen silüet). Vuruşta 1 kare beyaz parlama ve küçük ekran sarsıntısı
(ayarlardan kapatılabilir). Kan yok; hasarda kırmızı kıvılcım. Ekran geçişleri: kararma ya da kısa kaydırma.

## 9. Okunabilirlik ve erişilebilirlik

- Platform kenarı ve düşman her ışıkta seçilebilir (her bölge için ekran görüntüsü testi).
- Tehlike yalnızca renkle değil, biçim ve sesle de bildirilir (renk körlüğü).
- Ekran sarsıntısı, parlama ve dithering yoğunluğu ayarlardan azaltılabilir; yazı ölçeği ayarı.

## 10. Ses yönü (yönerge Bölüm 24)

- **Yöntem:** mevcut Web Audio altyapısıyla kodla üretim (osilatör + gürültü + filtre + yankı). Müzik ve efekt kanalları zaten ayrı.
- **Bölge ortam sesi:** katmanlı döngüler (orman: rüzgâr, uzak baykuş, yaprak hışırtısı; mağara: damla, uzak yankı, maden gıcırtısı; Fener Burnu: dalga, tuzlu rüzgâr;
  bulut: uğultu; kule: dişli, uzak balo müziği).
- **Müzik:** az ve yerinde. Keşifte çoğunlukla ortam sesi + seyrek melodi; boss başına ayrı tema; duygusal sahnelerde tek enstrüman.
  **Şenlik melodisi** müzik kutusunda başlar, taş kırıldıkça akordu bozulur, son dövüşte toparlanır (tekrar eden motif). Ninni motifi Ninni Ana'dan son dövüşe taşınır.
- **Stratejik sessizlik:** önemli anlarda müzik tamamen kesilir.
- **Savaş sesi:** silah başına ayrı ses (pala: ince metal ıslığı; balyoz: düşük gümbürtü + taş çatlağı; hançer: kısa çift tıkırtı; arbalet: kurma tıkırtısı + yay sesi;
  kuburluk: kuru, tok patlama + uzun yankı; barut testisi: fitil cızırtısı + gümbürtü). Vuruş sesi vuruş duraklamasıyla eş zamanlı. Düşman uyarısının sesi var.
- Telsiz cızırtısı (karanlıkta artar), mağarada efektlere yankı, fener düdüğü.

## 11. Üretim kuralı: kodla çizim ve ücretsiz kota (kullanıcı kuralı, 2026-12-15)

- **Asıl yöntem kodla piksel çizim ve kodla ses (Web Audio).** `pixellab` ve `elevenlabs` yalnız kilit parçalar için.
- Kullanıcının yalnız **ücretsiz hakkı** var: pixellab ~40 üretim (toplam), elevenlabs ayda 10.000 kredi. Para ödenmeyecek.
- **Her üretimden önce:** ne üretileceği, kaç adet olduğu ve kalan haktan ne kadar gideceği söylenir; kullanıcı onayı beklenir. Bu kural `CLAUDE.md`'de de yazılı.
- Kodla çizimde de çocuksu görünümden kaçınılır (Bölüm 1).
- Ücretli araçla üretilen her şey yeni palete indirgenir (palet dışı renk kalmaz) ve `ASSET_NEEDS.md`'de kaynağıyla işaretlenir.

**Karar (kullanıcı, 2026-12-15):** pixellab portre denemesi yapılmayacak; **portreler kodla çizilir.**
