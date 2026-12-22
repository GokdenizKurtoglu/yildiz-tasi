# Yıldız Taşı: Geliştirme Günlüğü

Bu belge oturumlar arası hafızadır. **Her yeni oturuma bu dosyayı ve OYUN_PLANI.md'yi okuyarak başla.**
En alttaki "Sıradaki adım" bölümü kaldığımız yeri gösterir.

> **Yeniden tasarım (2026-12-14):** Oyun yeni, daha karanlık yöne geçti. Ana yönerge `docs/YILDIZ_TASI_DIRECTIVE.md`, durum panosu
> `docs/PROGRESS.md`. Her oturuma ayrıca bu iki dosyayı ve yönergenin ilgili bölümlerini okuyarak başla.

## Yeniden tasarım kararları (kullanıcı, 2026-12-14; geçerli)

Bu kararlar aşağıdaki eski "Değiştirilemez kararlar"ın yerini alır. Ayrıntı: yönerge, Bölüm 4-30 ve XIII. bölüm.

- **Yön:** keşif odaklı, atmosferik, gizemli, karakter ve sonuç odaklı bir aksiyon-macera. Çocuk oyunu sunumu (pastel, sürekli şaka) bırakılır;
  güzel yerler, komik karakterler, sıcak ilişkiler olabilir ama dünya inandırıcı olmalı. Her düşman iyi değildir, her hikâye mutlu bitmez.
- **Dünya:** kısa ve ayrık kısımlar yerine birbirine bağlı bölgeler (mağaralar, gizli geçitler, kestirmeler, ilerleme kapıları, harita).
  "Kısım başına en az 4 dakika" kuralı kalktı.
- **Korunan çekirdek:** Pırıltı Vadisi, Yıldız Taşı ve tanınır dünya öğeleri; yeniden yorumlanabilirler. Göko, Eftu, Mete, Eşref,
  Tolga Hoca ve Mert açık gerekçe ve onay olmadan çıkarılmaz; Mert bağımsız ve anlamlı bir rol taşır, Tolga Hoca'ya dönüşmez.
  **Silahlar (kullanıcı kararı, Phase 0 onayında):** altı silah (Terlik, Su Tabancası, Çekirdek Atar, Kepçe-rang, Işık Feneri, Baloncuk)
  korunmaz; şakacı kimlikleri yeni tona uymuyor. Yeni silahlar, sayıları ve mevcut silah sisteminin (değiştirme, menzil türleri, depo/dolum,
  yönlü saldırı) kalıp kalmayacağı Phase 1'de seçeneklerle kullanıcıya sorulur. Sonradan gelen silah otomatik daha güçlü olmaz.
- **Hikâye:** mevcut hikâye ve Kont Pus finali yönergenin 5. bölümüne göre yeniden yorumlanabilir (Phase 1'de kullanıcıyla).
  Sataşma ve komedi yeni tona uyar: kasıtlı ve ölçülü.
- **Dil:** oyun içi metinler Türkçe; belgeler Türkçe.
- **Çalışma:** aşama aşama (Phase 0-9), her aşama sonunda kullanıcı onayı. Phase 1 belgeleri onaylanmadan oyun koduna dokunulmaz.
  Bütün iş `yeniden-tasarim` dalında; `main` yayındaki oyun, kullanıcı onayıyla birleşir. Geri dönüş noktası `pre-redesign` etiketi.
- **Süregelen kurallar:** eski kayıtlar sessizce silinmez (sürümleme ve göç); test edilmemiş özellik bitti diye raporlanmaz;
  menüdeki her buton çalışır; ücretli üretim araçları onaysız kullanılmaz.
- Yönergenin değinmediği eski kararların tek tek akıbeti: `docs/PROJECT_AUDIT.md` > 6.

## Değiştirilemez kararlar (kullanıcı, 2026-12-14) — GEÇERSİZ, tarihçe olarak duruyor

> Yeniden tasarım kararıyla (yukarıda) geçersiz oldu. Çelişen maddelerde yönerge geçerlidir; çelişmeyenlerin akıbeti `docs/PROJECT_AUDIT.md` > 6.

- 4 ana karakter (Göko, Eftu, Mete, Eşref) ve 6 silah (Terlik, Su Tabancası, Çekirdek Atar, Kepçe-rang, Işık Feneri, Baloncuk) korunur.
- C silahları ve X kişisel yetenekleri tamamen bağımsız. Silahlar herkese açık, X yetenekleri karaktere özel.
- Eşref'in mucit kimliği ve oynanıştaki önemi artırılacak.
- Mert silinmez, hikâyede gerçek bir rolü olur. Avokado satış ve ödül sistemi **Tolga Hoca**'nın olur.
- İtme ve çekme mekaniği eklenecek.
- Her chapter normal oyuncu için en az 4 dakika (yapay uzatma yok).
- Sataşma ve komedi artacak; karakterler önceki olayları hatırlayacak.
- Mevcut hikâye ve Kont Pus finali korunur. Eski kayıtlar silinmez.
- Test edilmemiş veya yarım özellik hazır diye raporlanmaz. Menüdeki her buton gerçekten çalışır.

## Kalıcılık ve yedek kuralları

- Büyük değişiklikten önce `yedek/<tarih>_<aşama>/` klasörüne kopya alınır.
- Her alt adım sonunda bu günlük güncellenir ve artifact yeniden yayınlanır (md dosyaları dahil), böylece proje klasörü kaybolsa bile
  bütün kod ve belgeler artifact'ta durur. Artifact: `3a35ce2b-943a-4705-97c8-0b1c18047dec`.
- Kayıt anahtarı `yildiz-tasi-v2` (localStorage). Yeni alanlar `freshSave()`'e eklenir, yüklerken eskilerle birleştirilir; hiçbir alan silinmez.

## Mimari analizi (Oturum 1, 2026-12-14)

Saf HTML5 Canvas + JavaScript, kütüphane yok. 320x180 dünya tamponu, 640x360 ana tuvale 2x çizilir; yazılar ana tuvalde.
Sabit 60 FPS adım (`game.js` ana döngü). Dosyalar sırayla yüklenir ve sonraki dosyalar öncekilerin yöntemlerini sarar
(`Object.assign(Play.prototype, ...)` ve "orijinali çağır + ekle" deseni).

| Dosya | Satır (yaklaşık) | Görevi |
|---|---|---|
| sprites.js | 430 | Kahraman çizici `charSprite(id, poz, kare)`, temel düşmanlar, eşyalar, `makeTiles`, `makeBG`, `themeArt` |
| sprites2.js | 75 | Silah ikonları (`WSPR`), mermiler (`PSPR`), kasklı pus, Fısıltı Ağacı, `castSprite`/`speakerSprite` |
| sprites3.js | 190 | Mağara teması, bulmaca parçaları (`PZ`), yarasa, sarkıt, Tosun Dede, Yankı, Duman |
| data.js | 120 | `CHARS`, `WEAPONS`, `SPEAKERS`, `SHOP`, `SHOP_TALK`, `FLOW` |
| story.js | 330 | `STORY` sahneleri, `QUIPS` telsiz şakaları |
| levels.js | 330 | `LEVELS` 1-1…3-3 (C(genişlik,{satır}) parçaları, extra, quips, winds, switchTimes) |
| engine.js | 560 | Girdi, ses efektleri, müzik çalar (`SONGS`, `Music`), `moveBody`, `Level`, `Player`, `Enemy` |
| play.js | 470 | `Play` sahnesi: etkileşimler, kamera, dünya çizimi, HUD |
| combat.js | 290 | Silahlar, mermiler, `hitEnemy`, telsiz sistemi (`queue/event/updateQuips`) |
| puzzles.js | 230 | Şalter-kapı, sandık (sadece itme), anahtar-kapı, mağara ışığı, yarasa/sarkıt |
| boss.js | 230 | Çavuş Duman |
| chapter3.js | 330 | Gökyüzü teması, rüzgâr, zıplatan bulut, yıldırım bulutu, rüzgâr ruhu, Baloncuk, Rüzgâr Kardeşler |
| chapter4.js | 450 | Kule teması, Sis Şövalyesi, Kont Pus final boss, 4-1…4-3, final hikâyesi, FLOW uzatma |
| game.js | 520 | Menüler, seçim, hikâye, tezgâh, Kısımlar, kayıt, ana döngü |

Test araçları (yayına girmez): `test/bot.js` (otomatik koşucu), `test/feasible.js` (zor bölümlerin her karakterle geçilebilirliği).

### Çalışan sistemler (korunacak)
4 bölüm / 12 kısım / 4 boss; 6 silah; telsiz şakaları; şalter-kapı, sandık itme, anahtar-kapı; asansörler, çürük platform,
yay, zıplatan bulut, rüzgâr; mağara ve karanlık ışık sistemi; can/hayat/kalkan; tezgâh; Kısımlar menüsü; kayıt; dokunmatik tuşlar.

### İsteğe göre eksikler (aşama aşama)
| Konu | Şu anki durum | Gereken | Aşama |
|---|---|---|---|
| Animasyonlar | Koşu 4 kare, tek zıplama/düşme karesi, basit ölüm | Daha akıcı yürüme/koşma, saldırı, hasar, ölüm, yeniden doğma | 1 |
| Sahne geçişleri, boss kamerası | Sadece kararma | Daire geçiş, boss girişi sinema çubukları, yenilgide ağır çekim | 1 |
| Ana menü, karakter seçimi | Basit | Daha etkileyici (tüm menü maddeleri Aşama 9'da, çalışır halde) | 1 + 9 |
| Eşref X | X = sapan (silaha benziyor) | X = icatlar: geçici platform, uzak şalter, düzenek, tuzak kapatma | 2 |
| Göko X | Çift zıplama | + süzülme / hava kontrolü, hava bulmacaları | 2 |
| Eftu X, Mete X | Atılma, yere çakılma | Korunur, kombinasyonlar ve özel parkurlar | 2 + 5 |
| Kombo, kritik, sersemletme | Sadece tepeden basma kombosu | Silah kombosu, kritik vuruş, sersemletme | 3 |
| Silah geliştirmeleri | Yok | Tolga Hoca'dan geliştirme | 3 + 7 |
| İtme-çekme | Sandık yalnız itilir | Çekme, ağır taş blok, gizli geçit, mekanizmalar | 4 |
| Chapter süresi | Bot bir kısmı 25-45 sn'de bitiriyor; normal oyuncu için kısım başına tahmini 1-2 dk, chapter yaklaşık 4-6 dk | Ölç, gerekirse içerikle uzat, gizli oda ve alternatif yollar | 5 |
| Tolga Hoca | Yok (tezgâh Mert'te) | Yeni karakter + dükkân; Mert'e hikâyede yeni rol | 6 |
| Koleksiyon, kostüm, başarım, derece | Sadece dev avokado sayımı | Gerçek kullanım amacı, kostümler, başarımlar, derecelendirme | 7 |
| Modlar, mini oyunlar | Yok | Zor mod, zamana karşı, boss tekrarları, 4 karaktere özel mini oyun | 8 |
| Ses ayarları | Tek ses aç/kapa | Müzik ve efekt ayrı ses seviyesi | 9 |
| Menüler | Devam/Kısımlar/Yeni/Ses | Karakterler, Koleksiyon, Başarımlar, Mini Oyunlar, Ayarlar, Kontroller | 9 |

## Oturum kayıtları

### Oturum 1 (2026-12-14): Analiz, yedek, Aşama 1 başlangıcı
- Yedek: `yedek/2026-12-14_asama0_oncesi/` (index.html, OYUN_PLANI.md, js/*.js). Ayrıca artifact sürüm geçmişi de yedek görevi görür
  (bu oturum öncesi son sürüm: `1797199615-87af`).
- Belgeler artifact'a da yüklendi: `docs/OYUN_PLANI.md`, `docs/GELISTIRME_GUNLUGU.md`.

**Tamamlanan geliştirmeler (Aşama 1, birinci bölüm):**
- Kahraman animasyonları: 6 karelik koşu döngüsü (`run6`), 2 karelik düşme, yere iniş çömelmesi (`land`, uzun düşüşten sonra),
  ara sıra göz kırpma (`blink`), 2 karelik saldırı (hazırlanma `windup` + vuruş). Koşarken her adımda toz.
- Hasar: ilk 12 karede beyaz parlama, sonra yanıp sönme.
- Ölüm: kahraman dönerek fırlar, başının üstünde yıldızlar döner, sonunda "puf" bulutu.
- Yeniden doğma: ışık sütunundan aşağıdan yukarı belirme, parıltılar ve ses (hem can kaybında hem çukur/dikende).
- Sahne geçişleri: kahramanın üstüne kapanıp açılan altın kenarlı daire (hikâye, seçim, kısım başı/sonu, ana menü).
- Ortam parçacıkları: bahçe ve ormanda yaprak, koruda ateş böceği, mağarada toz, bulutta parıltı, kulede kıvılcım (paralakslı).
- Boss sinema efektleri: savaş başlayınca sinema çubukları, boss'a yakınlaşan kamera, isim kartı; boss yenilince ağır çekim ve beyaz parlama.
- Ana menü: arka plan 5 tema arasında yumuşakça değişir, harfleri dalgalanan başlık, dönen parıltılar, gökyüzünde uçan Kont Pus,
  toplanan yıldız parçaları göstergesi, seçili maddede ok ve nabız efekti.
- Karakter seçimi: seçili kahraman sırayla koşu, zıplama, düşme, saldırı ve kendi X yeteneği pozunu gösterir.

**Değiştirilen dosyalar:** `js/sprites.js` (yeni pozlar), `js/engine.js` (poz seçimi, iniş sayacı), `js/play.js` (ölüm/doğma/parlama çizimi),
`js/game.js` (kamera yakınlaştırma kancası, seçim önizlemesi, oyunun tüm dosyalar yüklendikten sonra başlaması),
yeni `js/visuals.js`, `index.html` (visuals.js eklendi).

**Test edilenler:** 12 kısmın hepsi 4 karakterle girişli kısa koşu (hata yok); önsözden finale tam akış (hasar, ölüm, çukur,
yeniden doğma, 3 boss sahnesi dahil; hata yok); ana menü, boss sinema efekti, yeniden doğma ve daire geçişi ekran görüntüsüyle kontrol edildi.

**Bulunan ve giderilen hatalar:**
- Yazı tipi önbellekteyse oyun son dosya yüklenmeden başlıyordu (geçiş efekti çalışmıyordu). Oyun artık sayfanın tamamı yüklenince başlıyor.
- Hikâye sahnesinde Kont Pus hem sahnede hem konuşurken iki kez çiziliyordu.
- Kısım sonu kutlamasında havadayken kahraman bir anlığına yanlış kareye düşüyordu.

**Eksik kalan (Aşama 1'in devamı):** daha detaylı çevre süslemeleri (temaya özel ön plan ve dekor nesneleri), yavaş yürüme ile koşmanın
ayrı animasyonu, karakter seçim ekranında daha zengin bilgi düzeni. Bunlar elle oynanış testinden sonra değerlendirilecek.

**Elle oynanış testi notları (kullanıcıdan rica):** Ölüm/doğma animasyonlarının süresi rahatsız ediyor mu; boss sinema efekti sırasında
kontrol kaybı hissi var mı (efekt 2,5 sn sürüyor, oyun durmuyor); geçişler çok mu sık geliyor.

### Oturum 2 (2026-12-14): Yönlü saldırı, telsiz atışmaları, Göko süzülmesi
Kullanıcı isteği: alttaki telsiz yazıları daha komik ve karmaşık olsun ama sürekli olmasın; uçan düşmanlara karşı yukarı saldırı olsun.
- Yedek: `yedek/2026-12-14_oturum2_oncesi/`.

**Tamamlanan geliştirmeler:**
- **Yönlü saldırı (bütün silahlar):** ↑ + C yukarı, ↑ + ← / → + C çapraz yukarı. Terlik başın üstünde yay çizer; su, çekirdek, baloncuk,
  kepçe-rang ve Işık Feneri nişana göre gider. Fener ışığı ve mağara karanlığındaki ışık konisi de nişanla döner (`beamPoly`).
  Eşref'in sapanı da yönlü. Yeni "yukarı saldırı" pozu (`atkup`).
- **Terlikle aşağı vuruş:** havada ↓ + C. İsabet edince kahraman seker (pogo), çift zıplama ve atılma yenilenir.
- **Kontrol değişikliği:** ↑ ve W artık zıplamıyor, yukarı nişan alıyor. Zıplama Z / Boşluk / K. Tuş açıklaması güncellendi;
  dokunmatik ekrana "↑C" düğmesi eklendi.
- **Telsiz atışmaları (`js/banter.js`):** rastgele olay konuşmaları arasında en az ~35 sn bekleme; kısım konuşmalarından sonra da bekleme.
  2-4 satırlık atışmalar, öndeki kahramana göre seçim, lakaplar (Turbo, Buzdolabı, Profesör, Kartal Göz...), sayaçlar
  (kısımdaki çukur ve ölüm sayısı, kısımdan kısıma artan Mete açlık seviyesi `save.memo.aclik`), bölüme özel girişler, aynı atışmanın
  tekrarını önleme. Yeni olaylar: terlik sekmesi, uçan düşmanı yukarıdan vurma, Göko süzülmesi, uçan düşman ipucu (oyun başına en çok 2 kez).
  Boss'ların rastgele lafları en az 15 sn arayla.
- **Aşama 2 başlangıcı, Göko:** çift zıplamadan sonra zıplamayı basılı tutunca en fazla ~1,7 sn süzülme (yeni `glide` pozu, iz parçacıkları).
  Karakter açıklaması güncellendi.

**Değiştirilen dosyalar:** `js/combat.js`, `js/engine.js`, `js/sprites.js`, `js/puzzles.js`, `js/chapter3.js`, `js/data.js`,
`js/visuals.js`, yeni `js/banter.js`, `index.html`.

**Test edilenler:** 6 silah + sapan ile yukarı vuruş (hepsi isabet), çapraz su, terlik yukarı (yakın), aşağı vuruş ve sekme, Göko
süzülmesi (havada kalma 52 → 101 kare), 3 dakikalık zorlanmış olay testinde telsiz sıklığı (~35 sn'de bir atışma), önsözden finale
tam akış (hata yok), 4 zor bölümde dört karakterle geçilebilirlik (hepsi geçiyor), görsel kontrol (mağarada çapraz fener).

**Bulunan ve giderilen hatalar:** test modunda (anında geçiş) bekleyen eski bir sahne geçişi kahramanı donduruyordu; anında geçiş artık
bekleyenleri temizliyor. (Oyuncuyu etkileyen bir hata değildi.)

**Elle oynanış notları:** ↑ artık zıplamıyor; alışkanlıkla ↑'a basan oyuncular için bu değişikliğin rahat olup olmadığını kullanıcıya sor.
Telsiz sıklığı (35 sn) gerçek oyunda az/çok geliyorsa `QUIP_GAP` (banter.js) ile ayarlanır.

### Oturum 3 (2026-12-14): Dinamikler (kullanım limiti nedeniyle yarıda kaldı)
Kullanıcı isteği: grafikleri geliştirmeye devam; oyun dinamiklerini gözden geçir; hikâyeyi daha karışık yap; diyaloglar daha komik
olsun, **argo kullanılabilir** (küfür yok); 4 ana karakter **yakın arkadaş**; hikâyeye başka karakterler ekle (uzun geçmiş gerekmez,
kullanıcı sonra değiştirecek, sadece küçük iç hikâyeler).
- Yedek: `yedek/2026-12-14_oturum3_oncesi/`.
- **Yapılan (yeni `js/dynamics.js` + küçük düzenlemeler):** kafa köşesi düzeltmesi (≤4 px), zıplama tepesinde kısa askı (engine.js),
  düşerken kamera aşağıyı önceden gösterir (play.js), vuruş kombosu sayacı ve kombo bitince avokado ödülü, kritik vuruş
  (Mete %16, diğerleri %8, iki kat hasar), ağır vuruşlarla sersemletme (dönen yıldızlar), Eftu'nun atılırken terlikle dönme saldırısı.
- **Test:** 12 kısım kısa girişli koşu, hata yok; Eftu dönme saldırısı düşmanı vurdu. Kombo ödülü ve kritik vuruş görsel olarak henüz
  kontrol edilmedi. Tam akış ve zor bölüm testleri bu değişiklikten sonra yeniden yapılmadı.
- `hitcombo` ve `spin` telsiz olaylarının metinleri henüz yazılmadı (şu an sessiz geçiyor, hata vermiyor).

### Oturum 4 (2026-12-14): Yeni düşmanlar, gizem hikâyesi, Tolga Hoca, temaya özel süslemeler
Kullanıcı isteği: geliştirmeye devam; oyunu daha eğlenceli yap; **yeni düşmanlar** ekle; oyunun **tonu hafif daha ciddi** olsun.
(Oturum 3'ün istekleri de geçerli: argo serbest ama küfür yok, 4 ana karakter yakın arkadaş, kısa iç hikâyeli yeni karakterler.)
- Yedek: `yedek/2026-12-14_oturum4_oncesi/`.
- **Oturum 3'ün eksik testleri tamamlandı:** tam akış 4 karakterle hatasız; kritik vuruş yazısı, sersemletme (70 kare) ve kombo
  ödülü doğrulandı.
- **Yeni düşmanlar (`js/enemies.js`):**
  - `h` Sisli Kirpi: seni görünce top olup yuvarlanır; yuvarlanırken üstüne basılmaz (Mete hariç); duvara çarpınca sersemler; terlik
    yuvarlanmayı durdurur.
  - `t` Boynuzlu Toynak: titreyerek uyarır ("!"), sonra hücum eder (hız 3.3); duvara toslarsa uzun sersemler, sersemken iki kat hasar alır.
  - `c` Sis Kargası: havada süzülür; altına girince kısa uyarıdan sonra çapraz pike yapar, sonra yerine döner.
  - `w` Sis Hayaleti: görünür ve kaybolur; görünmezken ona hiçbir şey değmez ve o da sana değmez; Işık Feneri onu açığa çıkarır,
    yavaşlatır ve iki kat hasar verir.
  - Yerleşim: 1-1, 1-2, 1-3, 2-1, 2-2, 3-1, 3-2, 4-1, 4-2 (toplam 22 yeni düşman; boss kısımlarına konmadı).
  - İlk karşılaşmada bir kez telsiz açıklaması (`save.memo.seen`). Yeni sesler: curl, snort, charge, bonk, caw, ghost.
- **Hikâye (`js/lore.js`, story.js ve chapter4.js düzenlemeleri), ton biraz daha ciddi:**
  - Gizem katmanı: postacı kirpi **Pıtırcık** "G." imzalı mektuplar getirir; pelerinli **Gölge** uzaktan izler. İpuçları: fener yağı
    kokusu, eski fener jetonları, Rüzgâr Kardeşler'e uçurtma sözünü veren kukuletalı kişi, kulenin altındaki makine uğultusu.
  - **Profesör Zıpzıp** (kurbağa mucit, Eşref'in rakibi): bilmeden sis makinesini yapan o; kulede kapatma anahtarını Eşref'e verir.
  - Final öncesi açıklama: Gölge, eski Fener Bekçisi **Gece**. Yıldız Taşı vadiyi aydınlatınca feneri kapanmış ve unutulmuş; vadi
    karanlık kalırsa hatırlanacağını sanmış, sis elinden kaçmış. Pişman olur; Eşref makineyi kapatır, feneri yeniden yanar.
  - Yeni düşmanlar hikâyeye bağlandı: Sisli Kirpiler Pıtırcık'ın kuzenleri, sise yakalanmış hayvanlar; sis dağılınca kendilerine gelirler.
  - Prologa daha ciddi bir tehlike eklendi (ağaçlar grileşiyor) ve çitin ardındaki pelerinli figür.
  - **Tolga Hoca dükkânı devraldı** ("Tolga Hoca'nın Tezgâhı", çizim, dükkân konuşmaları, satın alma mesajları). Mert'in yeni rolü:
    Avokado Kamyoneti şoförü, Merve ile ipucu bulur; kepçe hediyesi ve kötü şakaları duruyor.
  - Yeni sahneler (FLOW değişmedi, kayıtlar güvende): tolga1, golge1, zipzip1, mektup2, mektup3, zipzip2, gece. `next` ile
    ara1, son1, magara, son2, son3, kule, son4 sahnelerine bağlandı. `castAt` ile sahne içinde Gölge→Gece kılık değişimi.
  - Telsiz: gizemle ilgili yakın arkadaş atışmaları (hafif argo: kanka, abi, aşırı, efsane), `hitcombo` ve `spin` metinleri yazıldı.
- **Grafik (`js/decor.js`):** her temaya özel zemin nesneleri (avokado fidanı, çit, kova, eğrelti, kütük, kök, ışıklı mantar,
  kristal, dikit, bulut pofuduğu, kurdele, mum, varil, bayrak); kristal, mantar ve mumlar karanlıkta yumuşak parlar; ekranın altında
  hızlı kayan ön plan siluetleri; açık hava bölümlerinde ışık huzmeleri.
- **Değişen dosyalar:** yeni `js/enemies.js`, `js/lore.js`, `js/decor.js`; düzenlenen `index.html`, `js/engine.js` (yeni düşman
  harfleri ve boyları), `js/play.js` (yeni düşman çizimi, saydamlık, hayalet temas), `js/story.js`, `js/chapter4.js`, `js/data.js`,
  `js/game.js` (dükkân). Test aracı: `test/flow.js` (kaydı koruyarak tüm akış; zincirli sahnelerin her satırını çizer).
- **Testler:** tam akış (24 sahne, 12 kısım, 4 boss) 4 karakterle hatasız, kayıt adımı 37 (öncekiyle aynı). 12 kısımın her birinde
  4 karakterle 700 karelik karışık girişli koşu hatasız. Yeni düşmanların davranışları tek tek doğrulandı. 12 zor bölümün
  geçilebilirliği 4 karakterle doğrulandı (1-1 81-97 ve 119-137, 1-2 60-79, 1-3 40-61, 2-1 41-60 ve 100-120, 3-1 41-60 ve 81-100,
  3-2 21-39, 4-1 61-80, 4-2 21-39 ve 61-80). Konsolda hata yok. Ekran görüntüleriyle bakıldı: yeni düşman çizimleri, Tolga Hoca
  sahnesi, Gölge sahnesi, dükkân, bahçe ışık huzmeleri, mağara kristalleri, kule mumları.
- **Bilinen eksik:** yeni düşmanlar bot tarafından düşmanlı olarak baştan sona oynanmadı (geçilebilirlik testleri düşmansız);
  zorluğu gerçek oyuncu hissiyle değerlendirmek gerekir.

### Oturum 5 (2026-12-14): Diyalog seçim sistemi
Kullanıcı isteği: diyalogları seçebilmek ve hikâyenin gidişatına yön vermek; her karakterin kendine özel karakteristik diyalogları
olsun, her karakterle oynamak yeni bir oyun gibi ilgi çeksin; **diyalog seçimi çok çok önemli**. Her seçimin bir sonucu olması
gerekmez ama her seçim başka diyaloglara yol açsın (Disco Elysium, Baldur's Gate 3 örnek). Her şeyi sıfırdan yazma, açık
kaynak metinlerden ve internetten yararlan.
- Yedek: `yedek/2026-12-14_oturum5_oncesi/`.
- **Araştırma:** Nasreddin Hoca fıkraları sözlü halk geleneğinden derlenmiştir (en eski yazma 1571), atasözleri de halk malıdır;
  belirli modern basımların metni kopyalanmadı, fıkralar kendi sözlerimizle uyarlandı. Kullanılanlar: "Kazan doğurdu" (Eşref ile
  Zıpzıp), "Ya tutarsa!" (Göko, Mete'yi bulutta sakinleştirir), "Sakla samanı gelir zamanı" ve "Acele işe şeytan karışır" (Tolga Hoca).
  Kaynaklar: TDV İslâm Ansiklopedisi "Nasreddin Hoca" maddesi; Akşehir Belediyesi fıkra derlemesi; TDK Atasözleri ve Deyimler Sözlüğü.
- **Diyalog motoru (`js/dialog.js`):** sahne satırları artık seçim düğümü, koşullu satır, dallanma (`if`), bayrak (`set`) ve
  sahne içi kadro değişimi (`cast`) içerebilir. Seçenek özellikleri: yalnızca bir karaktere özel (`pov`), koşullu (`req`, ekranda
  [HATIRLA] etiketiyle), arkadaş onayı (`bond`), bayrak (`set`), soru-cevap merkezi (`hub`: seçilen soru düşer, liste geri gelir,
  `end` ile çıkılır). Konuşan `@` = bakış açısı karakteri, `~x` = x (bakış açısı karakteri x ise satır atlanır), `ic` = iç ses,
  `$dost` = en yüksek onaylı arkadaş. Yer tutucular: `{ad}`, `{dost}`. Koşullar: `pov`, `npov`, `f`, `nf`, `bond`, `any`, `maxbond`, `lowbond`.
  Bayraklar `save.flags`, onaylar `save.bond`, bakış açısı `save.pov` içinde. Eski kayıtlarda bakış açısı son seçilen karakter olur.
- **Arayüz:** seçenekler numaralı listede (↑ ↓, 1-5, Enter, tıklama/dokunma); karaktere özel seçenekler iç ses etiketiyle renkli,
  ipucuna bağlı seçenekler [HATIRLA]; onay bildirimi sağ üstte ("Eftu bunu beğendi."); Esc artık sahneyi değil, sıradaki seçime kadar atlar.
- **Bakış açısı seçimi:** "Maceraya Başla / Baştan Başla" sonrası "Bu hikâyeyi kimin gözünden yaşayacaksın?" ekranı. İç sesler (Disco
  Elysium'daki beceri seslerinden esinlenme): Göko HAVALILIK, Eftu KRONOMETRE, Mete MİDE, Eşref TEORİ.
- **İçerik (`js/secim1.js`, `js/secim2.js`):** 23 seçim noktası (3'ü soru-cevap merkezi), her birinde iç ses satırı, herkese açık
  seçenekler ve dört karaktere ayrı ayrı özel seçenekler. Hikâyeyi değiştiren başlıca dallar: Kont Pus'a terlik atmak, ilk mektubu
  saklamak/yırtmak (sonra Merve sorar, Gece hatırlar), ipuçlarını toplayıp Gölge'nin kim olduğunu önceden çözmek (Tosun Dede, jeton,
  su damgası, danışman), Duman'a sert ya da dost davranmak, Rüzgâr Kardeşler'e uçurtma sözü ya da alay, Gölge'ye cevap mektubu (kulede
  ve yüzleşmede farklı cevaplar), Kont Pus'tan parçayı zorla ya da nazikçe almak, Gece'yi affetmek/özür istemek/kızgın kalmak, terliğin
  akıbeti. Final bu bayraklara, en yakın arkadaşa (en yüksek onay) ve bakış açısı karakterine göre değişir.
- **Değişen dosyalar:** yeni `js/dialog.js`, `js/secim1.js`, `js/secim2.js`; düzenlenen `index.html`, `js/story.js`, `js/lore.js`,
  `js/chapter4.js` (paneli taşıran üç uzun satır kısaltıldı). Test aracı `test/flow.js` artık seçim stratejisi alır.
- **Testler:** bütün seçim bağlantı noktaları bulundu (`SECIM_HATA` boş). 4 karakter × 3 strateji (hep ilk, hep son, rastgele) =
  12 tam oyun, hepsi sona ulaştı (kayıt adımı 37), hata yok, bilinmeyen konuşan ya da kalan yer tutucu yok; oyun başına 25-40 seçim,
  446-489 diyalog satırı. Gerçek tuş olaylarıyla ↓ ve 2 tuşu denendi, seçim ve bayrak kaydı doğrulandı. Ekran görüntüleri: bakış açısı
  ekranı, seçim listesi ([MİDE] etiketi, onay bildirimi), iç ses satırı. Konsolda hata yok.
- **Bilinen eksik:** seçim listesi uzun olduğunda panel yukarı büyüyüp sahnedeki karakterlerin alt kısmını örtüyor (okunabilirlik
  sorun değil). Telsiz atışmaları (`banter.js`) henüz bayraklara ve bakış açısına bağlı değil.

### Oturum 6 (2026-12-14): Kapsamlı analiz, yol haritası v3, metin ve diyalog arayüzü
Kullanıcı yeni kapsamlı bir yönerge verdi (17 madde): grafiksel yenileme, dallanan hikâye (küçük/orta/büyük seçimler, seçim geçmişi),
diyaloglar hikâyenin merkezinde, yeni sahne ve yan görevler, yeni platform alanları (kısım başına en az 4 dk), silah dengesi
(Su Tabancası fazla güçlü) ve yükseltme sistemi (Tolga Hoca), düşman ve boss geliştirme, gizli alanlar ve koleksiyonlar, ses ve
müzik, gerçek oyun testleri. Sabit takvim yok; bir aşama gerçekten bitmeden sonrakine geçilmeyecek. Değiştirilemez kurallar
`OYUN_PLANI.md` ve aşağıdaki kurallarla aynı.
- Yedek: `yedek/2026-12-14_oturum6_oncesi/`.
- **Analiz** (ayrıntısı `OYUN_PLANI.md` > "Mevcut durum analizi"): yazılar düşük çözünürlükte çizilip büyütüldüğü için bulanık;
  diyalog kutusunda sayfalama yok (taşma riski); Su Tabancası saniyede 4,3 hasarla ve doldurma cezası olmadan en güçlü silah;
  Işık Feneri de alan hasarıyla fazla güçlü; mağarada kahramanın ışık yarıçapı ekranın %40'ı olduğundan karanlık hissedilmiyor;
  seçimlerin sonuçları neredeyse yalnızca diyalogda; müzik ve efekt sesi ayrı ayarlanamıyor.
- **Yol haritası v3** yazıldı (11 aşama, her birinin "bitti" ölçütü var). Sıra gerekçesi: diyalog ağırlıklı aşamalar (5-7) metin
  arayüzüne dayandığı için önce metin arayüzü; yeni bölümler son silah setine göre tasarlanacağı için silah dengesi bölümlerden önce.
- **Font değerlendirmesi:** Pixelify Sans, VT323, Jersey 10, Tiny5, Silkscreen ve Handjet aynı Türkçe metinle iki kat çözünürlükte
  karşılaştırıldı. Silkscreen küçük Türkçe harfleri bozuyor, Handjet yüklenmedi, VT323 çok geniş, Tiny5 uzun metin için çok küçük.
  Asıl sorun font değil bulanıklıktı. Karar: başlık ve adlar Jersey 10, uzun metin Pixelify Sans (daha ince, 500 kalınlık).
- **Yapılan (yeni `js/ui.js`, `js/dialog.js` ve `js/game.js` düzenlemeleri, `index.html` font bağlantısı):**
  - Tuval 1280x720; oyun koordinatları 640x360 kaldı, dünya yine 320x180 piksel sanatı. Bütün yazılar keskin.
  - Ortak piksel çerçeve (`panel`): basamaklı köşeler, koyu dış çizgi, renkli iç çizgi, üst parlama. Bütün menüler ve kutular bunu kullanıyor.
  - Zengin metin: `*vurgu*`, `^uyarı^`, `%ipucu%`, özel adların otomatik renklenmesi, soluk sahne notları.
  - Diyalog kutusu: konuşmacı adı plakası, çerçeveli portre (konuşurken sallanır, telsizde tarama çizgisi ve anten, iç seste
    yarı saydam, bağırınca titrer), 3 satırlık otomatik sayfalama ("1/2", "▼ devamı"), daktilo noktalamada duraklar.
  - Kontroller: Enter tamamını gösterir veya ilerler, C basılı tutunca 3 kat hızlanır, Esc sıradaki seçime kadar geçer.
  - Karaktere özgü konuşma sesleri (20 konuşmacının her birinin perdesi ve ses tipi ayrı, iç ses daha pes ve yumuşak).
  - Telsiz kutusu: ad plakası, daktilo (oyun karesiyle ilerler), metne göre büyüyen kutu; kahraman kutunun arkasına girince kutu saydamlaşır.
  - Tabela ve dükkân kutuları aynı tasarımda; sığmayan metin önce küçülür, yine sığmazsa "…" ile kesildiği gösterilir.
  - Seçim listesi yeni tasarımda (ad plakası, seçili satırda sarı çizgi, özel adlar renkli).
  - **Ayarlar ekranı** (ana menü): yazı hızı (Yavaş/Normal/Hızlı/Anında), yazı akışı (harf harf/kelime kelime), müzik sesi, efekt
    sesi, konuşma sesleri; canlı örnek konuşma. Ayrı anahtarda (`yildiz-tasi-ayar`) saklanır, oyun kaydından bağımsız.
  - Ses kanalları: müzik ve efektler ayrı kazanç düğümlerinden geçiyor.
- **Testler:** 959 hikâye metni ölçüldü: yalnızca 1 satır 3 satıra sığmıyor ve artık 2 sayfaya bölünüyor (ekranda doğrulandı); 3
  satırdan uzun seçenek yok. Hız ölçümü 60 karede: yavaş 27, normal 54 harf; C basılıyken 30 karede 78 harf; kelime kelime akış doğru.
  Ayarlar değiştirilip sayfa yenilendi, değerler korundu; müzik kanalı 6/8 = 0,75 kazanç. "Anında" hızı kelime akışıyla birlikte
  çalışmıyordu, düzeltildi. Tam akış 4 karakterle (rastgele/ilk/son seçim) hatasız, 12 kısım uzun telsiz cümlesiyle hatasız, dükkân
  konuşmalarının hepsi ve ayarlar/bakış açısı ekranları hatasız çizildi, konsolda hata yok. Ekran görüntüleri: başlık, hikâye
  kutusu, sayfalama, seçim listesi, telsiz, tabela, dükkân, ayarlar, karakter seçimi.
- **Bilinen eksikler:** Ayarlar yalnızca ana menüden açılıyor (duraklatma menüsünde yok). Telsizde konuşma sesi yok (oyun sırasında
  yorucu olmasın diye bilerek). Önizleme panelinde animasyon kareleri arka planda durduğu için bazı testler kareler elle ilerletilerek yapıldı.

### Oturum 7 (2026-12-14): Aşama 3a, kahramanların yeni çizimi ve pozları
- Yedek: `yedek/2026-12-14_oturum7_oncesi/`.
- **Analiz:** kahraman çizici (`charSprite`) tek kol, düz renkli gömlek ve yüz, tek tip siyah dış çizgi kullanıyordu; saldırı
  pozu bütün silahlarda aynıydı; hasar alınca poz yoktu (yalnızca yanıp sönme); bölüm sonunda zıplayan "idle" pozu vardı.
- **Yapılan (yeni `js/heroes.js`, `index.html`'de en sona yüklenir):**
  - Aynı 20x22 ölçü ve aynı poz adlarıyla yeni çizici; bütün insan karakterler (4 kahraman, Melisa, Mert, Tolga Hoca, Gece) aynı
    çizicide olduğu için tutarlı biçimde yenilendi. Merve de aynı dış çizgiye geçirildi.
  - Sol üstten ışık: ten (sağ yan, çene, uzak kulak gölgesi), gömlek (açık sol, koyu sağ, alt şerit), pantolon, ayakkabı parlaması.
  - **Renkli dış çizgi** (selective outline): kenar pikseli komşu rengin koyusu; alt ve sağ kenarlar daha koyu. Düz siyah çizgiyle
    yan yana karşılaştırıldı, karanlık mağarada siluetin okunduğu doğrulandı.
  - Yüz ifadeleri: normal, odak (çatık kaş), bağırma (açık ağız, dil), göz kırpma, hasar (kısık gözler, kalkık kaşlar, dalgalı ağız),
    mutlu (yay gözler, gülümseme), şaşkın (düşerken), konuşma.
  - İkincil hareket: koşuda saç bir kare geriden gelir, zıplarken aşağı, düşerken yukarı savrulur (Eşref ve Tolga Hoca'da gözlük
    kaymasın diye kapalı). Arkadaki kol artık görünür ve koşuda öndeki kolla zıt sallanır. Eftu'nun atkısı dalgalanır.
  - Kimlik ayrıntıları: Göko'ya pilot ceketi yakası ve fermuar, Eftu'ya forma şeridi, Mete'ye cebinden sarkan sandviç, Eşref'e kalemli cep ve alet kemeri.
  - Yeni pozlar: terlik için 3 kare (hazırlık, vuruş, takip), atışlı silahlar (Su Tabancası, Işık Feneri) için iki elle nişan ve geri
    tepme, fırlatılan silahlar (Çekirdek Atar, Kepçe-rang, Baloncuk) ve Eşref'in sapanı için 2 kare fırlatma, 2 kare hasar, sevinme.
  - Poz seçimi: silah türüne göre doğru saldırı pozu; hasar alınca 26 kare hasar pozu; bölüm sonunda yerdeyken sevinme.
- **Testler:** eski çizim, yeni düz çizgi ve yeni renkli çizgi 5 kat büyütülerek yan yana karşılaştırıldı (4 kahraman, 6 poz).
  Oyun içinde poz eşleşmeleri ölçüldü: hasar → hurt0/hurt1; terlik → attack0, attack1, attack2; su → shoot1, shoot0; fener → shoot0;
  çekirdek, kepçe, baloncuk → throw0, throw1; bölüm sonu → cheer. Mağarada ve hikâye sahnesinde ekran görüntüsü. Tam akış 4 karakterle
  hatasız, 4 zor bölüm 4 karakterle geçilebilir, konsolda hata yok.
- **Kalan (3b):** yetenek efektleri, hayvan/özel yan karakterler (Pıtırcık, Zıpzıp, Gölge, Kont Pus, Duman) aynı dış çizgiye, düşman
  ve boss animasyonları ile saldırı uyarı kareleri.

### Oturum 8 (2026-12-14): Kalıcı hafıza sistemi
Kullanıcı iki yeni yönerge verdi: (1) gelişmiş diyalog, düşman zekâsı, karakter ve düşman hafızası (12 madde); (2) çok sayıda
değiştirilebilir NPC, merkezi NPC kayıt sistemi, görevler, `NPC_LISTESI.md`. Sıra: önce hafıza (ikisinin de temeli), sonra NPC
sistemi, sonra düşman ekosistemi. Plan `OYUN_PLANI.md` > "Hafıza, düşman zekâsı ve etkileşim planı".
- Yedek: `yedek/2026-12-14_oturum8_oncesi/`.
- **Yapılan (yeni `js/memory.js`; `js/dialog.js`'e `memo` ve `npc` düğümleri):**
  - `save.mem`: kısım sayaçları (ölüm, çukur ve çukur noktası, gizli kutu, dev avokado, düşen sandık, kalkana vuruş, en iyi süre),
    boss sonuçları (karşılaşma, yenme, boss önünde ölüm, ilk denemede yenme, kullanılan silahlar), önemli anlar (en çok 40, aynı an
    bir kez), seçim geçmişi (en çok 80), Tolga Hoca'dan alınanlar, söylenen replikler (tekrar önleme, en çok 300). Eski kayıtlar uyumlu.
  - Kayıt kancaları: çukur (konum kovası), dev avokado, sis topunu geri sektirme, terlik sekmesi, dönme saldırısı, kalkana önden vuruş,
    gizli kutu, uçurumdan düşen sandık, ölüm, boss başlama/ölüm/kazanma/silah kullanımı, kısım bitişi ve süresi, satın alma, seçimler.
  - Hafızaya bağlı diyaloglar (her olay için 4 kahramanın kendi yorumu; konuşan hiçbir zaman öndeki ya da bakış açısı karakteri değil):
    kısım başı telsizi (önceki kısımdaki gerçek olaya gönderme: sandık, aynı çukur, gizli kutu, çok ölüm, hızlı bitiş, dev avokado,
    terlik sekmesi, sis topu sektirme, şövalye kalkanı, zorlu boss), aynı çukura 3., 5., 8. düşüş, boss önünde ölüm (Duman için
    doğru taktik ipucu), hikâye sahnelerindeki 8 hafıza düğümü (ara1, magara, son2, bulut, son3, kule, son4, final).
  - **Boss hafızası:** kahraman düşünce boss savaşı baştan kurulur; dönüşte boss oyuncuyu tanır ("Yine mi siz?! Geçen sefer 1 kere
    fenerden döndünüz!"); Kısımlar menüsünden tekrar oynanınca yenildiğini hatırlar; Esinti alay edilmeyi, Kont Pus terliği hatırlar;
    savaştan sonraki sahnede kaç denemede yenildiğine göre konuşur.
  - **NPC hafızası:** Pıtırcık'a ilgi gösterildiyse ya da sandviç verildiyse hatırlar, hiç sorulmadıysa küskün konuşur; Fısıltı
    Ağacı'na soru sorulmadan gidildiyse kuzeni Fidan bunu söyler; Tolga Hoca tezgâhta son alışverişi, hiç harcamamayı, çok alışverişi hatırlar.
- **Testler (`test/memory.js`, 19 denetim, hepsi geçti):** NPC yardım edildi → hatırlıyor; NPC görmezden gelindi → farklı konuşma
  (Pıtırcık ve Fidan); boss ilk karşılaşmada tanımıyor, ölümden dönünce tanıyor, ikinci ziyarette yenildiğini hatırlıyor, boss önünde
  ölünce iki arkadaş konuşuyor (öndeki değil); aynı çukura 1. ve 2. düşüşte tepki yok, 3.'de var; gizli kutu aynı adımda "geçmiş"
  sayılmıyor, sonraki adımda kısım adıyla anılıyor; kayıt/yükleme ve gerçek sayfa yenilemesinden sonra hafıza aynen korunuyor;
  karaktere özel replikler doğru kişiden; yaşanmamış olay için hiçbir replik yok; eski kayıt hatasız. Tam akış 3 karakterle hatasız.

### Oturum 8 (devam): NPC sistemi
- **Yapılan:** yeni `js/npc_data.js` (merkezi kayıt; bütün metinler burada, başında alan açıklamaları), yeni `js/npc.js` (motor,
  metin yok), yeni `NPC_LISTESI.md` (düzenleme kılavuzu ve tablo).
  - 15 geçici NPC, 4 bölümün 9 kısmında: 5 görev veren (bul, yen, ulaş, ilet türleri), 3 bilgi veren, 1 ödül veren, 2 atmosfer
    (baş üstü balonları), 1 gizli alanda açılan, 1 seçime bağlı (Sisçik: Duman'a dost ya da sert davranıldıysa), 1 görevle açılan
    (Kristalci: Madenci'nin görevi bitince), 1 ilerledikçe yer değiştiren (Mantarcı: ormandan mağaraya), 1 teslim noktası.
  - İnsan NPC'ler kahraman çizicisiyle (saç stili, sakal, etek, şapka, kask veriden), hayvanlar 5 şablonla (tavşan, kurbağa, kuş,
    sincap, sis) ve aynı renkli dış çizgiyle çizilir. Hareket: sabit, gezer, uçar; kahramana döner.
  - Konuşma: ↑ ile; oyun durur, hikâyedeki diyalog motoru (seçim, koşul, bayrak, sayfalama, konuşma sesi) kullanılır. İlk konuşma,
    sonraki konuşmalar sırayla, öndeki kahramana özel satırlar, görev öncesi/sırası/tamamı/sonrası, hafıza ve seçime bağlı satırlar.
  - Görevler kayıtta (`q_<id>` bayrakları, eşya/sayaç bayrakları, `save.npc[id].n` konuşma sayısı). Görev işareti (! ve ?),
    kısımla ilgili görev listesi, ödülde avokado ve bayrak. Kayıtlarda NPC adı geçmez; ad değişince hiçbir şey bozulmaz.
  - Hikâye sahnelerine `{ npc: 'id' }` düğümüyle NPC konuşması eklenebilir (altyapı hazır, henüz kullanılmıyor).
- **Bulunan ve düzeltilen hata:** zıplatan bulutun ('O') üstüne yerleşen NPC'nin yanında kahraman hiç yere basamadığı için konuşamıyordu;
  NPC'ler artık çürük ve zıplatan zemine konmuyor.
- **Testler (`test/npc.js`, 25 denetim, hepsi geçti):** 4 görev türünün her biri baştan sona (kabul, eşya/sayaç/hedef, ödül, sonraki
  konuşma); ödül bir kez veriliyor; gizli kutu bulunmadan Kovuk Bilgesi yok, bulununca var; Kristalci görevden önce yok, sonra var;
  Sisçik seçimsiz yok, `duman_sert` ile sert davranışı hatırlayan cümleler; Mantarcı adıma göre yer değiştiriyor ve taşındığını
  söylüyor; Mete öndeyken özel satır; kayıt/yüklemede görev ve konuşma sayıları korunuyor; kayıtta NPC adı yok; ad değişince görev
  durumu aynı. Ekran görüntüsü: görev işareti, oyun içi konuşma kutusu. Tam akış 2 karakterle ve hafıza testlerinin 19'u yeniden
  hatasız, konsolda hata yok.

### Oturum 9 (2026-12-14): NPC ilişki sistemi
Kullanıcı yeni kapsamlı yönerge verdi (11 madde): sürükleyici diyaloglar, **NPC ilişki sistemi** (çok önemli), komik ve ödüllü NPC
görevleri, yeni marketler, grafik, yeni silahlar, mekanikler, kayıt uyumu, testler. Önerilen sıra izleniyor; plan `OYUN_PLANI.md` >
"İlişki, görev, market ve oynanış planı". Düşman ekosistemi planı korunuyor (sonraki aşamalara yerleştirildi).
- Yedek: `yedek/2026-12-14_oturum9_oncesi/`.
- **Yapılan:** yeni `js/iliski_data.js` (kurallar, NPC'ye özel ayarlar ve ödüller, zulalar, seçenek etkileri; bütün metinler burada),
  yeni `js/iliski.js` (motor, metin yok); `js/npc.js` (teslim işareti, konuşma sırasında ekran kararmasının bitmesi, menü etiketleri).
  - NPC başına 0-100 puan, 5 seviye; öndeki kahramana göre başlangıç; kolay/zor ikna; mizah tercihi; tekrar edilemeyen olay
    anahtarları; sohbet sınırı; bozuk kayıtta kendini onaran veri.
  - Tekrar konuşmalarda seviyeye göre karşılama ve sohbet menüsü: sohbet, hediye (5 avokado), takılma, ters cevap (öndeki kahramanın
    kişiliğine göre cümleler), açılan özel konular, seviyeye göre veda.
  - Gerçek sonuçlar: özel konuşma konuları, avokado, anahtar ve anahtarla açılan gizli zulalar (Bahçe kulübesi, maden sandığı),
    kalıcı +1 can, gizli patika bayrağı, indirim değeri (marketler için), bir kez kurtarma (gizli).
  - Görev kabul/red/tamam ve söz tutmama ilişkiyi etkiler; söz tutulmasa da görev sonradan bitirilip ilişki düzeltilebilir.
  - Bildirimler (tanışma, puan değişimi, seviye atlama, yeni ödül) ve üç yeni ses. İlişkiler ekranı (ana menü ve oyun içinde Tab).
- **Bulunan ve düzeltilen hatalar:** konuşma oyunu durdurduğu için açılış kararması da donuyor ve menü soluk görünüyordu; oyun
  içi menüde seçenek etiketleri çizilmiyordu; İlişkiler ekranındaki alt satır panelden taşıyordu.
- **Testler (`test/iliski.js`, 25 denetim, hepsi geçti):** kahramana göre başlangıç (Göko, Eftu, Mete), artış ve azalış, hediye
  avokado harcıyor, aynı ziyarette tekrar puan yok, kabalık düşürüyor, sohbet sınırı, seviyeyle açılan konu (39'da yok, 41'de var),
  anahtar ve ödüller bir kez, zula bir kez açılıyor, gizli kurtarma bir kez, indirim değeri, görev kabul ve tamam bir kez, söz tutmama
  bir kez ve telafi, kayıt/yükleme, bozuk kayıt çökmüyor, takılma cümleleri kahramana göre. NPC (25) ve hafıza (19) testleri yeni sisteme
  uyarlandı, hepsi geçti; tam akış 2 karakterle hatasız; konsolda hata yok. Ekran görüntüleri: sohbet menüsü ve bildirimler, İlişkiler ekranı.
- **Kalan:** market indirimlerinin uygulanması (market aşamasında), Sisçik, Güvercin ve Çırak Şövalye için ilişki ödülleri,
  hikâye sahnelerinde NPC ilişkisine gönderme.

### Oturum 10 (2026-12-14): Yeni kontrol düzeni
Kullanıcı: kontrol şeması rahatsız ediyor (X, C, Q çok ayrı yerlerde); ileride fareyle oynama fikri var (şimdi değil). Kayıt
aktarma şimdilik istenmiyor. Web yayını için en verimli yolu seçmem istendi.
- Yedek: `yedek/2026-12-14_oturum10_oncesi/`.
- **Yapılan (yeni `js/kontrol.js`):** iki düzen aynı anda çalışıyor: **Ok tuşları + Z X C V** (Z zıpla, X saldır, C yetenek, V silah)
  ve **WASD + J K L U** (K zıpla, J saldır, L yetenek, U ya da I silah). Ortak: Boşluk zıpla, Enter onay, Esc/P duraklat, M ses,
  Tab silah ve duraklatınca İlişkiler, 1-5 diyalog seçimi. Q ve Shift artık bağlı değil.
  - Metinlerde tuş adı yerine `{tus:saldir}` gibi yer tutucular; son kullanılan düzenin tuşu sarı vurguyla gösterilir. 15 metin
    (tabela, telsiz, hikâye, dükkân, karakter açıklamaları, gösterge, diyalog ipucu) ve sayfa altındaki tuş satırı güncellendi.
  - Ana menüde **Kontroller** ekranı: iki düzen yan yana, tuş kapaklarıyla, son kullanılan işaretli.
- **Testler:** gerçek tuş olaylarıyla 15 tuşun eylemi doğrulandı; oyun içinde V/U silah değiştiriyor, X/J saldırıyor, C atılma, K
  zıplama; tuş adları düzene göre değişiyor (X/J); göstergeler doğru. Tam akış 4 karakterle, hafıza 19, NPC 25, ilişki 25 denetim,
  1-3 geçilebilirlik 4 karakterle: hepsi geçti. Konsolda hata yok. Ekran görüntüsü: Kontroller ekranı, gösterge.
- **Fare desteği (ileride):** yer tutucu sistemi buna hazır; fare eklendiğinde etiketler "sol tık" gibi değişecek. Öneri: sol tık
  saldır (imleç yönüne nişan), sağ tık yetenek, tekerlek silah değiştir, klavye hareket için kalır.
- **Web yayını (GitHub Pages):** kullanıcı onayıyla herkese açık depo açıldı ve oyun yayınlandı.
  - Oynama adresi: https://gokdenizkurtoglu.github.io/yildiz-tasi/
  - Depo: https://github.com/GokdenizKurtoglu/yildiz-tasi (dal `main`, Pages kaynağı `main` kökü)
  - GitHub aracı (gh) kuruldu, giriş kullanıcı tarafından tarayıcıdan onaylandı. Bu depoda kayıtlar kişisel e-posta yerine
    GitHub'ın gizli "noreply" adresiyle atılıyor (yalnızca bu depo için ayarlı).
  - `yedek/` ve `.claude/` yayına girmez (`.gitignore`). `test/` ve md belgeleri depoda var ama oyun onları yüklemez.
  - Doğrulama: yayındaki sayfa HTTP 200; 31 betiğin hepsi yüklendi; konsolda hata yok; başlık menüsü ve hikâye açılışı çalışıyor.
  - Not: tarayıcı kayıtları alan adına bağlıdır; yayındaki oyunun kaydı Claude içindeki önizlemenin kaydından ayrıdır.
  - **Güncelleme akışı:** her oturum sonunda değişiklikler kaydedilir (commit) ve kullanıcıya sorulduktan sonra `git push` ile
    yüklenir; Pages yaklaşık 1 dakikada yeni sürümü yayınlar.

### Oturum 11 (2026-12-14): Yeniden tasarım, Phase 0 (denetim ve yedek)
Kullanıcı yeni ana yönerge verdi (`docs/YILDIZ_TASI_DIRECTIVE.md`) ve oyunu yeni, daha karanlık yöne taşıma kararını aldı. Bu oturum yalnızca
Phase 0. Oturum ortasında kullanıcı kısıt koydu: push yok, `js/` değişmez, dosya silinmez; yalnızca okuma, yedek ve `docs/` içine yazma.

**Tamamlanan işler:**
- Yerel klasör git deposu değildi; `test/`, `README.md`, `.gitignore`, `yedek/` yoktu, belgeler `docs/` altındaydı. GitHub deposuyla
  karşılaştırıldı: yerel kod ve belgeler `origin/yeniden-tasarim` (`e3da9a5`) ile satır sonları dışında aynı (kayıp iş yok).
- Yedek: `yedek/2026-12-14_yeniden_tasarim_oncesi/` (37 dosya).
- Yerel git (kısıttan önce): `git init`, `origin`, yerel `yeniden-tasarim` dalı uzak dalı izliyor, `pre-redesign` etiketi `3479d38`'de
  (yerel), depodan `test/`, `README.md`, `.gitignore` geri yüklendi. Commit ve push yapılmadı.
- Oyun başsız Edge'de (Chrome DevTools Protokolü, Node koşucusu) açılıp bütün test araçları çalıştırıldı.
- Denetim: mimari, sarma zincirleri, kayıt şeması, sistemler, riskler, eski kararların akıbeti.
- Belgeler: eski kararlar ve eski "Sıradaki adım" geçersiz olarak işaretlendi; yeni karar bölümü eklendi; OYUN_PLANI'nda Yol haritası v3 geçersiz.

**Değişen dosyalar:** yeni `docs/PROJECT_AUDIT.md`, `docs/EXISTING_SYSTEMS.md`, `docs/TECHNICAL_RISKS.md`, `docs/PROGRESS.md`,
`docs/CLAUDE_MD_TASLAK.md`; düzenlenen `docs/GELISTIRME_GUNLUGU.md`, `docs/OYUN_PLANI.md`. Proje kökünde: `.git/` (yeni), `test/`,
`README.md`, `.gitignore` (depodan geri yüklendi), `yedek/…`. **Oyun koduna (`js/`, `index.html`) dokunulmadı.**

**Uygulanan sistemler:** yok (Phase 0).

**Testler:** `fullFlow` 4 karakter (random/first/last/random): hepsi sona ulaştı, adım 37, hata yok, kötü satır yok. `memTests` 19/19,
`npcTests` 25/25, `relTests` 25/25. `feasible` 8 zor bölüm × 4 karakter: hepsi geçilebilir. `simAll` (basit bot) bilgi amaçlı: bulmaca ve
boss kısımlarında takılıyor (beklenen). Konsol hatası 0. Ekran görüntüsü: 1-1 ve 2-2.

**Bilinen hatalar:** oyunda yeni hata bulunmadı. Test kurulumu notu: `sim`/`feasible` öncesinde `Game.instant = true` gerekli.
Gözlem: Pixelify Sans'ta küçük boyda Z/2 ve C/O karışıyor.

**Doğrulanmayanlar:** elle oynanış yapılmadı; FPS/performans ölçülmedi; pixellab ve elevenlabs denenmedi; günlükteki "4 boss" ifadesi
kodda 3 boss kaydıyla (Duman, Rüzgâr Kardeşler, Kont Pus) eşleşiyor, dördüncüsü doğrulanmadı.

**Kalanlar (onay bekleyen):** Phase 0 onayı; belge taşımasının commit'i ve `pre-redesign` + `yeniden-tasarim` push'u (`gh auth login`
gerekli); `docs/CLAUDE_MD_TASLAK.md` metninin kökteki `CLAUDE.md`'ye yazılması; test koşucusunun `test/run.mjs` olarak eklenmesi.

**Phase 0 onayı (aynı gün, kullanıcı):** onaylandı, bir değişiklikle: **altı silah korunmuyor** (şakacı silahlar yeni tona uymuyor).
Yeni silahlar, sayıları ve silah sisteminin korunup korunmayacağı Phase 1'de seçeneklerle belirlenecek. Buna göre yönerge Bölüm 12
(silah listesi yerine karar metni), CLAUDE.md taslağı, bu günlüğün karar bölümü ve `PROJECT_AUDIT.md` düzeltildi. Kökte `CLAUDE.md`
oluşturuldu, `CLAUDE.local.md` `.gitignore`'a eklendi, README'deki belge yolları `docs/` olarak güncellendi; belge taşımasıyla birlikte
`yeniden-tasarim` dalına commit edildi. Push kullanıcı isteğiyle yapılmadı (gh kurulu, giriş yapılmamış).
2026-12-15: kullanıcı GitHub'a giriş yaptı; `yeniden-tasarim` dalı ve `pre-redesign` etiketi push edildi. `main` (yayındaki oyun) değişmedi.

### Oturum 12 (2026-12-15): Phase 1, yaratıcı yeniden tasarım belgeleri
Kullanıcı Phase 0'ı onayladı ve Phase 1'i başlattı. Önce soru turları, sonra belgeler. **Oyun koduna (`js/`, `index.html`) dokunulmadı.**

**Kullanıcı kararları (4 soru turu + yazılı cevaplar):**
- Öncül: soru turunda "A + karışım" seçildi; yazılı cevapta "araştır, 2-3 öncül sun" denildi. Çelişki soruldu → **2-3 öncül sunulacak, A dahil**; seçim kullanıcıda.
- Ton: karanlık ama korku değil; gizem, macera, aksiyon, ihanet. Eski "ponçik" havadan hiçbir şey kalmaz; **pastel hiçbir katmanda kullanılmaz**
  (fikir havuzundaki "eski oyun = yalan katman" fikri bu yüzden bırakıldı). Mizah kuru, karakterden.
- 16+; dörtlü 18-19 yaş. Ölüm paketi **Bedelli**; Mert'in ölümü önlenebilir; Merve asla ölmez.
- Karakter sistemi: **lider + bağlamsal yardım**; lider oyun başında seçilir, diğer üçü hikâyenin merkezinde ve ara ara oynanır.
  Ortak omurga + her lider için kişisel katman; **aşamalı**: önce Göko'nun yolu, diğer üç katman sonra. İş yükü bildirildi (hikâye ~2x, proje ~1,3-1,4x).
- Silah: **İmza + Araç** sistemi; kullanıcı ayrıca 2-3 silah seti istedi (GDD > 5.3'te). Lanetli Kıymık: evet.
- Ölçek orta; dikey dilim Fısıltı Ormanı; Türk mitolojisi esini evet; tuhaf sonlar evet (5-15); **avokado para birimi kaldırıldı**.
- Tolga Hoca ve Mert yan karakter, rolleri değişebilir/küçülebilir.
- Üretim araçları: yalnız ücretsiz kota (pixellab ~40 üretim, elevenlabs ayda 10.000 kredi), para ödenmeyecek; asıl yöntem kodla çizim ve kodla ses;
  her üretimden önce ne, kaç adet, kalan haktan ne kadar gideceği sorulur. `CLAUDE.md`'ye işlendi.

**Tamamlanan işler:** kısa web araştırması (referans oyunlar, ihanet/gizem anlatı yapıları, karanlık palet ve dithering); yedi Phase 1 belgesi,
`ROADMAP.md`, kodla üretilmiş görsel örnek (iki düzeltme turuyla: dithering kafes görünümü bantlamayla azaltıldı, Göko'nun orantısı yetişkinleştirildi,
sisli düşman sisle aynı rampadaydı ve okunmuyordu, koyu silüete çevrildi).

**Değişen dosyalar:** yeni `docs/REFERENCE_GAME_ANALYSIS.md`, `docs/CORE_GAMEPLAY_PILLARS.md`, `docs/NARRATIVE_DIRECTION.md`, `docs/WORLD_DESIGN.md`,
`docs/GAME_DESIGN_DOCUMENT.md`, `docs/ART_DIRECTION.md`, `docs/ASSET_NEEDS.md`, `docs/ROADMAP.md`, `docs/sanat/ornek_uret.py`, `docs/sanat/ornek_sahne.png`,
`docs/sanat/palet.png`; düzenlenen `CLAUDE.md` (kota kuralı), `docs/OYUN_PLANI.md` (etkin yol haritası özeti), `docs/PROGRESS.md`, bu günlük.
Kullanıcının fikir havuzu `docs/Yildiz_Tasi_Beyin_Firtinasi_onemli_notlar.md` belgelerin kaynağı olarak commit'e eklendi.

**Uygulanan sistemler:** yok (Phase 1, belge aşaması).

**Testler:** oyun kodu değişmediği için oyun testleri çalıştırılmadı. Görsel örnek betiği çalıştı (32 renk doğrulaması, PNG çıktıları gözle kontrol edildi).
Belgeler arası bölüm atıfları kontrol edilip düzeltildi.

**Bilinen hatalar:** yok (kod değişmedi).

**Doğrulanmayanlar:** görsel örneğin oyun motorunda (Canvas) aynı görünmesi ve ışık hesabının oyunda performansı (Phase 2'de ölçülecek); iş yükü ve oturum
tahminleri kaba; Dan the Man ve Cactus McCoy için geliştirici kaynağı bulunamadı (incelemelere dayanıldı); pixellab/elevenlabs kullanılmadı.

**Kalanlar (kullanıcı kararı bekleyen):** öncül (A/B/C), silah seti (1/2/3), para birimi, eski kayıtlar, A'da büyük ihanetin sahibi, bahçe adı, küfür kuralı,
sanat örneği onayı, isteğe bağlı 1 pixellab portre denemesi, `test/run.mjs`. Liste: `docs/PROGRESS.md`.

**Oturum 12 devamı (aynı gün): kullanıcının ikinci tur kararları.**
- Öncül A beğenilmedi ("Tolga en güvendiğim kişi değil; en güvendiklerim diğer üç arkadaş"). B temel alınıp **"Kırık Kut"** yazıldı (NARRATIVE > 3):
  - Yıldız Taşı vadinin kutudur ve tutan, vadiye neyi unutacağını seçtirir.
  - Dört parça dört grupta: Saray, Tarikat, Bekçiler, Yel İyeleri; Köy Meclisi de taraf.
  - Dörtlünün her birinin bir sebebi var: Göko intikam, Eftu aile, Mete korku, Eşref ihtiras. Lider için bu bir ayartma, diğerleri için ihanet riski
    (gizli "kırılma" değeri). 5. perdede ortak "Kırık Yemin" ihaneti; kimse kırılmadıysa Kontes'in sahte ihaneti ya da çift ajan.
  - 6 ana son. A'dan unutulan geçmiş (kanıt) ve Bekçi Feneri kaldı.
  - Varyantlar: V1 "Kırık Yemin" (önerildi), V2 "Açık Kut" (~%15-20 daha fazla iş).
  - İş yükü: Göko'lu tam oyun ~1,3x (52-70 oturum); 7b +9-12.
- Silah: karma set (Set 1 + Kuburluk, Barut Testisi + Yel/Kor/Gölge efsunları, en basit hâliyle, should-have). Akçe; fener yağı kaynak (para değil).
  Eski kayıtlar arşivlenir. Küfüre izin var; "Melisa'nın Bahçesi" onaylı. Sanat örneği ve palet onaylı; pixellab portre denemesi yok. `test/run.mjs` onaylı.
- Güncellenen belgeler: `NARRATIVE_DIRECTION.md` (yeniden yazıldı), `GAME_DESIGN_DOCUMENT.md`, `WORLD_DESIGN.md`, `CORE_GAMEPLAY_PILLARS.md`, `ART_DIRECTION.md`,
  `ASSET_NEEDS.md`, `ROADMAP.md`, `OYUN_PLANI.md`, `PROGRESS.md`, bu günlük.
- **Commit yapılmadı** (kullanıcı talimatı: Phase 1 onayına kadar commit/push yok). Önceki commit `11bfd40` ilk taslağı içeriyor.

**Oturum 12 sonu (aynı gün): Phase 1 onayı.** Kullanıcı V2 "Açık Kut"u seçti (her arkadaş kendi perdesinde ihanet edebilir, birden çok ihanet olabilir;
"zaman sorun değil"), Eftu'nun rehine kardeşini (geçici ad Ece) onayladı ve **Phase 1'i onayladı.** V2 belgelere işlendi:
- **NARRATIVE > 3.5:** pencereler Göko 2., Mete 3., Eftu 4., Eşref 5. perde + 6. perde son pencere; hiç ihanet olmazsa 5. perdede sahte ihanet;
  çift ajan; ayrılık/dönüş/rakip/ölüm; "Yalnız Lider" yolu.
- **GDD > 3 ve > 14:** ayrılan arkadaş ekipten çıkar; ihanet simülasyonu testi (6 ölçüt, `test/ihanet.js`).
- **WORLD > 4.1:** her ekip kapısına araç yolu.
- **ROADMAP:** 4.10/4.10b/4.10c maddeleri; tahmin ~58-78 oturum + 7b için 11-14.

Değişen dosyalar (bu bölüm): NARRATIVE_DIRECTION, GAME_DESIGN_DOCUMENT, WORLD_DESIGN, ROADMAP, CORE_GAMEPLAY_PILLARS, OYUN_PLANI, PROGRESS, ART_DIRECTION, ASSET_NEEDS, bu günlük.
Kullanıcı isteğiyle `yeniden-tasarim` dalına commit ve push; `main`'e dokunulmadı. Oyun koduna dokunulmadı; test çalıştırılmadı (kod değişmedi).

### Oturum 13 (2026-12-15 gecesi, gözetimsiz): Phase 2, ilk üç adım

Kullanıcı talimatı: gece gözetimsiz; Phase 2'nin ilk üç adımı sırayla; onay kapısı yok; her adımın planı `PROGRESS.md`'ye, test geçerse commit ve
`yeniden-tasarim`'e push; kararlar `PROGRESS.md` > "GECE KARARLARI"; pixellab/elevenlabs yok; `main`'e dokunma yok.

**Yapılan:**
1. `test/run.mjs` (ROADMAP 2.1): takımlar, ölçütler, çıkış kodu, konsol hatası, tuval görüntüleri, kare süresi, `test/cikti/rapor.md`, `--ifade` ayıklama.
   Taslaktaki iki test kurulumu sorunu düzeltildi (`feasible` hep ✗; test sonrası yarım sahne konsola hata düşürüyordu).
2. Kayıt sürümleme (2.2): `js/kayit.js`; `yildiz-tasi-v3`, `ver`, göç zinciri, onarım, eski kaydın arşivi, karantina; başlıkta bir kez not.
   Eski testler `SAVE_KEY` kullanıyor ve kayıt yoksa artık sahte bir `v2` yazmıyor (eski testlerde böyle bir yan etki vardı).
3. Fısıltı Ormanı kaba prototipi (2.4-2.8 kaba): `js/dunya/` (orman.js veri, sanat.js kodla çizim, dunya.js motor), 7 oda, yeni `Lider`, takipçiler,
   fener ve yağ, çatlak duvar (iki yol), kestirme, kayıt fenerleri, harita, unutulmuş ad; `test/dunya.js` (51 ölçüt, gerçek yörüngelerle erişilebilirlik araması).

**Değişen dosyalar:** yeni `test/run.mjs`, `js/kayit.js`, `test/kayit.js`, `js/dunya/orman.js`, `js/dunya/sanat.js`, `js/dunya/dunya.js`, `test/dunya.js`;
düzenlenen `index.html` (4 betik), `js/game.js` (kayıt bağlantısı, başlık notu, yeni oyunda `eskiKayit`/`dunya` korunur), `js/dialog.js` (aynı),
`test/flow.js`, `test/memory.js`, `test/npc.js`, `test/iliski.js` (kayıt anahtarı), `.gitignore` (`test/cikti/`), `CLAUDE.md` (test komutu), `docs/PROGRESS.md`, bu günlük.

**Sistemler:** test koşucusu; kayıt sürümleme ve arşiv; oda tabanlı dünya (oda biçimi, geçiş, kamera, kapı durumları, dünya durumu, harita); yeni lider hareketi;
takipçiler; ışık haritası ve kodla sanat; erişilebilirlik araması.

**Testler (son koşu, `node test/run.mjs`, çıkış 0):** flow 4/4 `end`, mem 19/19, npc 25/25, rel 25/25, feas 8×4, kayıt 29/29, dünya 51/51, konsol hatası 0,
kare süresi oda başına ort. ~1-1,2 ms (p95 ≤ 1,8). Commit'ler: `27de712` (2.1), `c0d911e` (2.2), `1553d05` (koşucu eki), `04bf817` (prototip), belge commit'i.

**Bilinen hatalar / zayıflıklar:** takipçiler liderin yolunu birebir izler (lider süzülürken onlar da havada); oda geçişinde komşu oda kısa süre görünür;
erişilebilirlik araması tutucu; dünya prototipinde savaş ve düşman yok (Phase 3).

**Doğrulanmayanlar:** prototip elle oynanmadı (his, zorluk, okunabilirlik); dokunmatik denenmedi; ses dengesi dinlenmedi; Chrome/Firefox'ta denenmedi (yalnız başsız Edge).

**Kalanlar:** 2.3 kanca altyapısı (gerek duyulmadı), 2.5'in grup/akıbet/parça alanları, kayıt yuvaları, `Play`'in emeklilik planı, Phase 2 onayı.

### Oturum 14 (2026-12-15, gözetimsiz): tek kahraman, Phase 2 sonu, Phase 3

Kullanıcı talimatı: gözetimsiz; adım planı PROGRESS'e; test geçerse commit + push; kararlar "OTOMATİK KARARLAR"a; Phase 3 bitince dur; pixellab/elevenlabs yok.
Önce (aynı oturumun başında) açılış hatası teşhis edildi ve tek kahraman planı sunuldu.

**Yapılan:** Adım 0 teşhis (vibe-wise eklentisinin `python3` hook'u; Store kısayolu). Adım 1 tek kahraman (takipçiler kalktı; ara sahne, kamp, telsiz;
Mete'nin telsiz çağrı noktası; ekip hamlesi kalktı). Phase 2 kalanı (2.5 hikâye durumu, kayıt sürümü 2, 3 yuva, 2.9; 2.3 yerine emeklilik planı).
Phase 3: 3.1 sprite üreticisi, 3.2 hareket, 3.3-3.7 + 3.5b + 3.5c + 3.9 savaş/düşman/merhamet/efsun/kapma, 3.8 diğer kahramanlar ve kısa bölüm.
Ayrıntı ve kararlar: `PROGRESS.md` > "OTOMATİK ÇALIŞMA RAPORU" ve "OTOMATİK KARARLAR".

**Değişen dosyalar:** yeni `js/dunya/sahne.js`, `figur.js`, `savas.js`, `dusman.js`, `efsun.js`, `ses.js`, `test/savas.js`, `docs/ESKI_OYUN_EMEKLILIK.md`;
düzenlenen `js/dunya/dunya.js`, `orman.js`, `sanat.js` (eski figür çıktı), `js/kayit.js` (sürüm 2, yuvalar), `js/engine.js` (KEYMAP'e yeni eylem adları),
`js/game.js`, `js/dialog.js` (yeni oyunda korunan alanlar), `index.html`, `test/dunya.js`, `test/kayit.js`, `test/run.mjs` (savas takımı, yeni görüntüler, `--png`),
`docs/GAME_DESIGN_DOCUMENT.md`, `NARRATIVE_DIRECTION.md`, `WORLD_DESIGN.md`, `ROADMAP.md`, `PROGRESS.md`, bu günlük.

**Sistemler:** telsiz, ara sahne, kamp; hikâye durumu (fate/fac/rupt/shards); kayıt yuvaları; oda kapsamlı varlıklar; iskelet tabanlı sprite üreticisi;
lider durum makinesi (kaçış, tutunma, tırmanma, hasar, ölüm); savaş (duraklama, sarsıntı, şarj, pike); araç yuvaları (fener, zincir, kuburluk, testi);
düşman çekirdeği ve 3 tür; Bitir/Bağışla/teslim; kapma; efsunlar; kısa bölüm; Web Audio silah sesleri; yeni arayüz.

**Testler:** `node test/run.mjs` geçti: eski takımlar aynen; kayit 36/36, dunya 91/91, savas 44/44; konsol hatası 0; kare süresi p95 ≤ 1,7 ms.

**Bilinen hatalar / zayıflıklar:** vuruş parlamasında beyaz silüet ışık haritasıyla kareli görünebilir; kesik yayı ince; dokunmatik yeni eylemler yok;
düşmanlar uçurum kenarında durur ama dikenleri tanımaz; muhafızın devriyesi basit; eski oyunun Kontroller ekranı pastel (eski tasarım).

**Doğrulanmayanlar:** elle oynanış (his, zorluk), ses dengesi, dokunmatik, Chrome/Firefox (yalnız başsız Edge).

**Kalanlar:** his turu; Phase 4. Commit'ler: `320a9b2`, `83c76f6`, `0c4803e`, `f3c853c`, `244f641`, `299adcd` + rapor commit'i.

### Oturum 15 (2026-12-15, gözetimsiz): Phase 4, anlatı ve dünya sistemleri

- **Yapılan:** ROADMAP 4.1-4.11 ve isteğe bağlı dokunmatik bağlama; adım adım plan, test, commit, push (`yeniden-tasarim`; `main`'e dokunulmadı).
  Ayrıntı ve kararlar: `PROGRESS.md` > "OTOMATİK ÇALIŞMA RAPORU (Phase 4)", "OTOMATİK KARARLAR (Phase 4)" P4-1…P4-30.
- **Yeni dosyalar:** `js/dunya/` hikaye_ayar, hikaye_veri, anlati, kirilma, kisi, kisi_veri, itibar, ekonomi, omurga, ihanet, son, gorev, defter;
  `test/` anlati, kisi, grup, ihanet, metin. **Değişen:** dunya.js, sahne.js, dusman.js (itibar sorgusu, borazan olayı), orman.js (Mum Sofrası, eşyalar,
  kanıt yerleri), figur.js (5 NPC figürü), game.js (eski `newGame` hikâye alanını korur), index.html (betikler, dokunmatik), test/run.mjs, test/dunya.js
  ve test/savas.js (bilinçli uyarlamalar), docs/PROGRESS.md, docs/ESKI_OYUN_EMEKLILIK.md.
- **Sistemler:** anlatı hafızası ve koşul dili, tepki havuzu (gönderme güvencesi), ilişki boyutları, seçim arayüzü, telsizde kırılma işaretleri, kamp,
  NPC veritabanı, grup itibarı ve grup kapısı, ekonomi ve fener yağının üç kullanımı, kırılma/ihanet (pencere, dönüş, rakip, sahte ihanet, çift ajan,
  ayartma), akıbet ve miras, görevler (Ninni ikilemi), parça sahipliği ve sonlar, Defter, hikâye masası (prototip), yeni başlık, eski oyunun arşivi.
- **Testler:** `node test/run.mjs` GEÇTİ; yeni takımlar anlati, kisi, grup, ihanet, ihsim (6884 durum), metin, statik.
- **Bilinen hatalar / doğrulanmayanlar:** prototip elle oynanmadı; dokunmatik gerçek cihazda denenmedi; 2-6. perdeler yalnız bayrak düzeyinde (omurga).
- **Kalanlar:** Phase 5 (bölge içeriği), Ninni boss dövüşü, Merve, köy; eski `Play`'in koddan kaldırılması (Phase 8, onayla).

## Oturum: gerçek klavye hatası (2026-12-15)

- **Hata:** gerçek klavyede X (vur) ve öbür yeni eylemler çalışmıyordu. `js/kontrol.js` `engine.js`'ten sonra yükleniyor ve `KEYMAP`'i silip eski
  düzenle yeniden yazıyordu; vur, kac, arac1, arac2, efsun, harita kayboluyordu. Testler girdiyi doğrudan verdiği için yakalamamıştı.
- **Yapılan:** `KEYMAP`'in tek kaynağı `js/engine.js` oldu; eski oyunun eylemleri (attack, skill, swap...) ile yeninin eylemleri aynı tuşta birlikte
  (Z zıpla · X vur · C/Shift kaç · A/S araçlar · Q efsun · Tab harita · ↑ incele · Esc/P menü; alternatif J K L U I O). `kontrol.js` artık haritaya
  dokunmuyor, yalnız ekrandaki düzen adını izliyor. Eski oyunun A ve B düzeni aynen çalışıyor.
- **Tuş yazıları:** Tuşlar ekranında ↑ "incele · konuş", Esc "menü"; sayfanın altındaki tuş satırı (index.html) yeni düzene geçti; eski dokunmatik
  düğmelerde X/C harfleri klavyeyle aynı olacak şekilde düzeltildi (yalnız etiket).
- **Test:** yeni `klavye` takımı (varsayılanda): CDP `Input.dispatchKeyEvent` ile gerçek keydown/keyup; 21 tuş dünyada girdiOku'ya, 8 tuş çalışan
  oyun döngüsünde `Dunya.adim`'e ulaşıyor mu, Tab haritayı ve Esc menüyü açıp kapıyor mu, eski oyunda 15 tuş ve sağ okla gerçek yürüme. Eski kodla
  koşturuldu: 18 ölçüt kaldı (hatayı yakalıyor). `dokunmatikTests` her düğmeyi (dünya ve eski) pointer olayıyla sınıyor.
- **Değişen dosyalar:** js/engine.js, js/kontrol.js, js/dunya/dunya.js, js/dunya/hikaye_ayar.js (yorum), index.html, test/run.mjs, test/metin.js,
  docs/EXISTING_SYSTEMS.md.
- **Kontrol (4. madde):** gerçek klavye yolunda başka bozuk eylem bulunmadı; dokunmatikte bütün düğmeler doğru eylemi basıyor. Not: yeni oyunun
  seçim penceresinde 1-5 rakam tuşları yok (yalnız eski oyunda); Defter'in tuşu yok, durdurma menüsünden açılıyor.
- **Testler:** `node test/run.mjs` GEÇTİ (klavye 50/50).
- **Doğrulanmayanlar:** elle gerçek klavyeyle oynanmadı (test gerçek tarayıcı olayı kullanıyor); dokunmatik gerçek cihazda denenmedi.

## Oturum: HİS TURU 1 ve karakter yetenekleri (2026-12-15)

- **Yapılan:** kullanıcının prototip notlarına göre his turu. Ayrıntı ve değerler: `docs/PROGRESS.md` > HİS TURU 1; tasarım: GDD > 3.1.
  Kalkanlı muhafıza birden çok yol (gard, açık toparlanma, yavaş dönüş, kalkan sökme); menziller ~%40 uzun; can arttı, merhem ve ardıç tanesi;
  dört kahramana ayrı oyun tarzı (Göko üçlü kesik + atılma kesiği; Eftu suikast/kritik/Gölge Adımı; Mete şok dalgası/hücum/zırh/çakılma alanı;
  Eşref delici cıvata/kapan/zayıf nokta/platform); iki yeni deneme odası ve "Kahraman denemesi" menüsü.
- **Sistemler:** yeni `js/dunya/his_ayar.js` (tek ayar yeri; SALDIRI, MERMI, ARAC, DUSMAN ve Lider.HIZ/KAHRAMAN buraya taşındı).
  `savas.js` (kombo, atılma, dalga, kritik/suikast sonucu, Mermi tablosu, Kapan, ardıç tanesi), `dusman.js` (gard, yonel, tuzak, suikast,
  görmediğine dönmeme), `dunya.js` (Gölge Adımı, hücum, kapan, zırh, merhem, tane düşürme, deneme modu, HUD, Tuşlar), `orman.js` (iki oda,
  iki deneme bölümü, Kuzey Yolu'na muhafız), `ihanet.js` (Hikâye masasında deneme).
- **Değişen dosyalar:** index.html, js/dunya/{his_ayar (yeni), savas, dusman, dunya, orman, ihanet, hikaye_ayar}.js, test/{his.js (yeni), savas.js,
  dunya.js, run.mjs}, docs/{GAME_DESIGN_DOCUMENT, PROGRESS, GELISTIRME_GUNLUGU}.md.
- **Testler:** `node test/run.mjs` GEÇTİ; yeni `his` takımı 41/41, `klavye` 55/55 (gerçek tuşla merhem, atılma kesiği, delici, menüden deneme).
  Bilerek değişen ölçütler güncellendi: Eftu canı, Mete balyoz hasarı (×2 hilesi kalktı), Eşref platformu (↑+C), kaçışta X artık atılma kesiği.
- **Bilinen hatalar / doğrulanmayanlar:** elle oynanmadı; deneme odalarının zorluğu ve sayıları yalnız betikle sınandı (Eşref çukuru ve seti,
  Mete duvarı geçilebilir). Yeni pozlar çizilmedi: hücum 'kac', kapan 'firlat', delici 'atis' pozunu kullanıyor. Boss yok; suikastın boss kuralı
  (`T.boss`) yalnız kodda. Sandık yok (iyileşme düşmandan).
- **Kalanlar:** kullanıcının his denemesi ve H1-H5 kararları; gerekirse sayı ayarı (his_ayar.js).

## Oturum 16 (2026-12-22, gözetimsiz): Phase 5.1, dikey dilim (önsöz + Fısıltı Ormanı)

- **Yapılan:** Adım 0: kökteki eski belgeler (GELISTIRME_GUNLUGU, OYUN_PLANI, NPC_LISTESI) `yedek/2026-12-22_kok_eski_belgeler/` altına; kullanıcı kararı
  "komedi yok" belgelere (NARRATIVE oranı, tuhaf sonlar, GDD, sütunlar) ve metinlere (Eşref'in "teorik olarak" kalıbı) işlendi. Adım 1: görsel kalite
  onaylı örnek sahne seviyesine (sis rampasında ağaç silüetleri, karakter boyunda sis bandı, hafif karartma + vinyet, dokulu gövdeler, aydınlık toprak,
  ön plan silüeti, parçacıklar; arayüz çakışmaları). Adım 2: önsöz köyü (4 oda), Pıtırcık ve yedi kuzen, dört ninni dizesi, Fısıltı Ağacı, Tarikat
  öncüsü ve orman parçası, Sisli Koru (Doğan'ın enkazı), Ninni Ana (dört çözüm + boss), Kök Yolu kestirmesi, köye dönüş. Adım 3: kodla ortam sesi,
  müzik kutusu motifi, Ninni teması, geçiş sesi, öğretici ipuçları.
- **Sistemler:** yeni `js/dunya/koy.js` (veri: 8 yeni oda, sahneler, dizeler) ve `js/dunya/dilim.js` (mantık: önsöz, bariyer, kayıt ışığında bağışlama,
  kuzenler, dizeler, adlar, sonra noktaları, Fısıltı Ağacı, NinniBoss, kestirme, dönüş, ipuçları); Dunya'ya kancalar; `Kisi` durum `gizli` bayrağı;
  `ses.js`'e ortam/tema; `figur.js`'e 5 figür (çocuk ölçeği); `his_ayar.js`'e `DUSMAN.ninni`.
- **Değişen dosyalar:** index.html, js/dunya/{koy, dilim (yeni), dunya, sanat, sahne, savas, figur, his_ayar, orman, kisi, kisi_veri, hikaye_veri, ses}.js,
  test/{dilim.js (yeni), dunya, kisi, ihanet, run.mjs}, docs/{NARRATIVE_DIRECTION, GAME_DESIGN_DOCUMENT, CORE_GAMEPLAY_PILLARS, PROGRESS, GELISTIRME_GUNLUGU}.md.
- **Testler:** `node test/run.mjs` GEÇTİ (konsol hatası 0). Yeni `dilim` takımı 68/68; dunya 94/94, kisi 50/50, ihanet 66/66 (yeni dünyaya uyarlandı).
- **Bilinen hatalar / doğrulanmayanlar:** elle oynanmadı; süre (35-50 dk) tahmin; ses başsız tarayıcıda duyulmadı (yalnız hatasız çalıştığı ölçüldü);
  Merve küçültülmüş figürle çiziliyor (piksel ölçeği farklı); WORLD > 8'deki oda sayıları tam değil (bkz. PROGRESS raporu).
- **Kalanlar:** kullanıcı onayı (Phase 2, 3, 4, 5.1); elle oynanış turu; Phase 5.2'ye geçilmedi.

## Oturum 17 (2026-12-22, gözetimsiz): Phase 5.1 tamamlama

- **Yapılan:** görsel düzeltmeler (kafes görünümü, evler, meydan, Merve çizimi, kule); altı yeni oda (Kenar Meşesi, gizli Bekçi Zulası, Oduncu Yamacı,
  Kütük Deposu, Koru Derinliği, Sınama Taşı); lider seçiminde kilitli kahramanlar; Pıtırcık'ın ölümü (G.'nin mektubu, üç sürüm, mezar, telsiz/kamp, Göko'nun kararı);
  baştan sona gerçek tuşla oynanış testi; Sisli Koru'da geri dönülemeyen yer hatası; diyalog okuması.
- **Değişen dosyalar:** js/dunya/{dilim, koy, orman, sanat, dunya, sahne, figur, kisi_veri, hikaye_veri}.js, test/{run.mjs, dilim, dunya, ihanet}.js, docs/{PROGRESS, NARRATIVE_DIRECTION, GELISTIRME_GUNLUGU}.md.
- **Testler:** `node test/run.mjs` GEÇTİ; yeni `oynanis` 21/21; dilim 82/82; dunya 95/95; ihsim 6884/6884.
- **Bilinmeyenler:** elle oynanmadı; süre tahmin; oynanış testinde odalar arası geçiş doğrulanmış yolla taşıma; can testte dolu.
- **Kalanlar:** kullanıcı onayı (Phase 2-4, 5.1 kararları, T-1…T-11).

## Oturum 18 (2026-12-22, gözetimsiz): derinlik turu + Phase 5.2 (Yankı Mağaraları)

- **Yapılan:** talimatın 1-8. bölümleri: düzeltmeler ve orman odalarının kimliği; karşılama, kıl payı, ağırlık tepkileri, katmanlı ses, Bitir, çevreyle savaş, kalabalık rolleri, erişilebilirlik ayarları; Göko'nun 5 ana silahı ve çatallı yükseltmeler; 4 orman düşmanı + Ayı İni; ödüller, sandıklar, 5 yeni görev; üç aşamalı karar sonuçları, süreli kararlar, sözler; ilişkiler; Yankı Mağaraları (20 oda, karanlık, ses, çan; 5 düşman, Kenan, Kerim; 6 kişi; 7 görev; Duman; büyük seçim; köye dönüş). 5.3'e geçilmedi.
- **Değişen dosyalar:** yeni `js/dunya/{cevre, silah, odul, arena, dusman2, dusman3, gorev_ek, karar, iliski_ek, magara_veri, magara, magara_kisi, magara_son}.js`; değişen `js/dunya/{dunya, savas, his_ayar, figur, sanat, dilim, koy, sahne, anlati, gorev, defter, ekonomi, hikaye_veri, ses, dusman}.js`, `js/{engine, ui}.js`, `index.html`; `test/{derinlik.js (yeni), run.mjs, pafta.mjs (yeni), dunya, dilim, ihanet, metin}.js`; `docs/{PROGRESS, GAME_DESIGN_DOCUMENT, ROADMAP, ART_DIRECTION, GELISTIRME_GUNLUGU}.md`.
- **Sistemler:** `Silah`, `Odul`, `Cevre`, `Arena`, `Karar` (KARAR_SONUC, SOZLER), `IliskiEk`, `Magara`, `MagaraKisi`, `DumanSon`; kayıt göçü ver 3 (silahlar, çatal, ödüller, sandıklar).
- **Testler:** `node test/run.mjs` GEÇTİ (20 takım, konsol hatası 0); yeni `derin` 195/195; ihsim geçti; en kötü kare p95 4,7 ms.
- **Bilinen hatalar:** yok (test kapsamında). Test adımlayıcısı (`Dunya.adim`) ekran solmasını azaltmıyor; görüntü alırken elle sıfırlanıyor (oyunda sorun yok).
- **Doğrulanmayan:** mağara ve yeni dövüşler elle oynanmadı; denge sayıları tahmin; bölüm süreleri ölçülmedi.
- **Kalanlar:** kullanıcı onayı (Phase 2-4, 5.1, derinlik turu + 5.2; PROGRESS > rapor > 6).

## Oturum 19 (2026-12-22, gözetimsiz): sağlamlaştırma + Phase 5.3 (Fener Burnu + Batık Köy)

- **Yapılan:** talimatın 0-6. adımları (PROGRESS > en üstteki rapor). 5.4'e geçilmedi.
- **Değişen dosyalar:** yeni `js/dunya/{fener, fener_veri, fener_kimlik, fener_silah, fener_dusman, fener_hikaye, fener_gorev, eftu_kulube, mete_ihanet, perde3_arkadas, muhtar, kovalama, aclik}.js`, `tools/fener_oda.py`, `test/fener.js`, `test/veri/oynanis_*.json`; değişen `js/dunya/{dunya, dilim, dusman, dusman2, dusman3, magara, magara_kisi, mete_esik, parca_karar, sahne, ihanet, arena}.js`, `test/{run.mjs, bossbot, saglam, dunya}`, `index.html`, `docs/`.
- **Sistemler:** `Fener`, `FenerKimlik`, `FenerHikaye`, `Ani`, `FenerGorev`, `FenerKanca`, `EftuKulube`, `MeteIhanet`, `MuhtarSon`, `Kovala`, `Aclik`; `ParcaKarar.ozel`.
- **Testler:** `node test/run.mjs` GEÇTİ (162 sn; aynı anda en çok 9 tarayıcı). Yeni: `fsilah, fdusman, feftu, fhikaye, fmete, fgorev, fmuhtar, faclik, oynanis4, 4b, 5, 5h, 6, 6h`.
- **Bilinen hatalar:** test kapsamında yok. Batık Meydan'ın kare süresi bütçeye yakın (p95 13-15,7 ms; bütçe 16,7).
- **Doğrulanmayan:** elle oynanış, tempo, ses, zorluk hissi; ayrıntı raporun 6. maddesi.
- **Kalanlar:** kullanıcı onayı (Phase 2-5.3).

## Sıradaki adım

**Geçerli (yeniden tasarım):**
1. Kullanıcı `PROGRESS.md`'nin en üstündeki raporu (Phase 5.3) ve "DÖNÜNCE ONAYLANACAKLAR"ı okur; Phase 2, 3, 4, 5.1, 5.2 ve 5.3'ü onaylar ya da düzeltme ister.
2. Üç perdeyi elle oynar (rapor > 5); notlarıyla his/denge turu (özellikle Muhtar, kovalamaca ve gelgit).
3. Onaydan sonra Phase 5.4. Kullanıcı onayı olmadan sonraki bölgeye geçilmez.

**Eski "Sıradaki adım" listesi — GEÇERSİZ, tarihçe olarak duruyor** (her maddenin akıbeti `docs/PROJECT_AUDIT.md` > 6):

1. **Komik ve ödüllü NPC görevleri** (yönerge 3. madde): çok aşamalı ve gizli görevler, küs iki NPC'yi barıştırma, düşmanla konuşma
   görevi, gereksiz eşyayı çok önemliymiş gibi arayan NPC, çekirdek koleksiyoncusu; ödüller: silah geliştirme malzemesi, kostüm,
   koleksiyon eşyası, anahtar, yeni NPC ilişkisi.
2. **Yeni marketler** (bölüme özgü, ilerledikçe açılan), ürün kategorileri, stok, ilişkiye göre fiyat ve ürünler, market arayüzü.
3. Düşman ekosistemi (planı `OYUN_PLANI.md`'de).
4. **Aşama 3b:** yetenek efektleri (Göko çift zıplama halkası ve süzülme izi, Eftu atılma hız çizgileri, Mete çakılma toz dalgası ve ekran
sarsıntısı, Eşref sapan çekme pozu), hayvan ve özel karakterlerin yeni dış çizgiye geçmesi, düşmanlara 3-4 karelik yürüme ve saldırı
öncesi uyarı kareleri, boss'lara ek pozlar. Ardından Aşama 4 (ortam ve atmosfer, mağaranın gerçekten karanlık olması).
0. Seçim sistemini genişletme fikirleri: telsiz atışmalarının bayraklara ve onaylara tepki vermesi; onay seviyesine göre arkadaş
   yetenek bonusu; ikinci oynanışta "önceki seçimlerin" özeti; Kısımlar menüsünden hikâye sahnelerini tekrar oynama.
1. **Aşama 2 devam: Eşref'in X'i.** X artık sapan değil, mucit icatları olacak: geçici mekanik platform, uzak şalter çalıştırma,
   tuzak etkisizleştirme. Sapan nereye gidecek? Öneri: silah listesine "Sapan" olarak eklenmesi değil, Eşref'in icat menüsünde bir icat
   olarak kalması (X basılı tut = icat seç). Karar verilirken "silahlar X'in yerini almasın" kuralı esas.
2. Eftu ve Mete için X geliştirmeleri (atılma + saldırı kombinasyonu, Mete'nin ağır nesne etkileşimi Aşama 4 ile birlikte).
3. Aşama 4: itme-çekme mekaniği (Kontroller menüsünde görünmeli, mevcut tuşlarla çakışmamalı).
4. Aşama 5: her bölüm en az 4 dakika (yeni düşmanlar biraz uzattı; ölçüm yapılmalı).
5. Aşama 7: Tolga Hoca ödülleri (kostüm, başarımlar, dev avokadoların gerçek kullanımı); Tolga'nın "ilerlemeyi takip" etmesi.

## Oturum 19 (2026-12-22, gözetimsiz): sağlamlaştırma turu, 1-2. bölümler bitti, 3. bölüm başladı

- **Bitti ve push edildi:** 1. bölüm (kesik izi, seri sayacı, harita, index.html, zaman çizelgesi `docs/ZAMAN_CIZELGESI.md`; commit 2efbb4b, 0efee41) · 2. bölüm (dövüş ve boss'lar, test botları; commit 0b34752). Ölçümler `docs/OLCUMLER.md`, kararlar PROGRESS > S-1…S-13.
- **Diskte, commit edilmedi (test edilmedi):** 3a fener aç/kapa (`savas.js > araclar`, `YAG_HIZ` 0,0111 ≈ 2,5 dk), 3b ışık (mağara karanlığı azaldı, fener ışığında gerçek renk `acik` parametresi, karanlıkta düşman silüeti), `test/magara_pafta.mjs` (fenerli/fenersiz mağara paftası).
- **Bilinen:** HUD ve ipucunda hâlâ "Fener basılı tut" yazıyor; Garnizon paftada simsiyah (oyuncu yerleşimi ya da oda içi incelenmeli); mağara kayası ve arka planı karanlıkta ayrışmıyor (3c'de ele alınacak).
- **Sıradaki adım:** `node test/run.mjs` ile 3a/3b'yi doğrula, kalan "basılı tut" metinlerini düzelt, commit. Sonra PROGRESS'teki 3. bölüm oda planı (3c kimlik, 3d odalar, 3e toplu mezar, 3f ölçüt testi), ardından 4. bölüm. 5.3'e 1-4 bitmeden geçilmez.
