# Yıldız Taşı: Oyun Planı

Hikâyeli, piksel grafikli, dallanan diyaloglu bir platform-aksiyon-macera oyunu. Tarayıcıda çalışır.
Ayrıntılı oturum kayıtları `GELISTIRME_GUNLUGU.md` dosyasında.

## Hikâye (korunacak çekirdek)

Pırıltı Vadisi'nde Melisa ile Mert'in Avokado Bahçesi'ni her gece Yıldız Taşı aydınlatır. Yıldız Şenliği gecesi Kont Pus
taşı kapar; taş dört parçaya bölünür, vadiyi sis kaplar, Merve bir parçanın peşinden ormana koşar. Dört yakın arkadaş,
**Göko, Eftu, Mete ve Eşref**, Merve'yi ve parçaları bulmak için yola çıkar. Gizem katmanı: postacı kirpi Pıtırcık'ın getirdiği
"G." imzalı mektuplar ve pelerinli Gölge. Gölge, Yıldız Taşı yüzünden unutulmuş eski Fener Bekçisi **Gece**'dir; Kont Pus'a taşı o
önermiş, Zıpzıp'ın makinesiyle sisi o yaymıştır. Final: Büyük Yıldız Şenliği.

Kişilikler (değiştirilemez): Göko havalı görünmeye çalışır ve bazen gereksiz özgüvenlidir; Eftu sabırsızdır; Mete hep açtır ve
karanlıktan korkar; Eşref teorik konuşur, icatlarını savunur. Yan karakterler: Melisa, Mert (Avokado Kamyoneti şoförü, kepçe
hediyesi), Merve, **Tolga Hoca** (avokado bilgini, tezgâh ve ödüller), Pıtırcık, Profesör Zıpzıp, Tosun Dede, Yankı, Çavuş Duman,
Fısıltı Ağacı ve Fidanı, Rüzgâr Kardeşler (Esinti ve Bora), Kont Pus, Gece.

## Mevcut durum analizi (Oturum 6, 2026-12-14)

### Teknik yapı
- 23 betik, yaklaşık 5.900 satır, kütüphane yok. Sonraki dosyalar öncekilerin yöntemlerini sarmalayarak genişletir
  (`Play.prototype.update` örneğin dynamics.js ve enemies.js tarafından sarılıyor). Esnek ama yükleme sırası kritik;
  sıra `index.html` içinde, yeni dosya her zaman ilgili sistemin ardından yüklenmeli.
- Dünya 320x180 tampona çiziliyor, 640x360 tuvale 2 kat büyütülüyor. **Yazılar da 640x360'a çizilip CSS ile büyütüldüğü için
  büyük ekranlarda bulanıklaşıyor.**
- Kayıt: `localStorage['yildiz-tasi-v2']`, tek yuva. Alanlar: step, best, avo, lives, shop, weapons, wsel, memo, pov, flags, bond.
  Eski kayıtlar üst düzeyde yeni alanlarla birleştiriliyor. Sürüm alanı yok. `FLOW` dizisine adım eklenmez (eski kayıtların
  adım numarası kayar); yeni sahneler `next` ile zincirlenir.

### Grafik
- Bütün çizimler kodla (dikdörtgen listeleri ve otomatik dış çizgi). Kahramanlar 20x22 piksel; gömlekte 3 ton, saç ve yüz düz.
- Pozlar: durma, koşu (4 ve 6 kare), zıplama, düşme, iniş, göz kırpma, saldırı (2 kare), yukarı saldırı, süzülme, atılma,
  çakılma, fırlatma, hasar, konuşma. Eksik: silaha göre farklı saldırı, ikincil hareket (saç, kıyafet), yüz ifadeleri.
- Düşmanlar çoğunlukla 2 kare; boss'larda saldırı pozları var.
- Arka plan: gökyüzü, bulut, uzak, orta, yakın paralaks katmanları, sis şeridi; temaya özel süslemeler (decor.js), ortam parçacıkları.
- **Mağara neden aydınlık:** karanlık katmanı %88, ama kahramanın ışık yarıçapı 64 piksel (ekran genişliğinin %40'ı), fenerler 72,
  kristaller 46. Işık Feneri bu yüzden pek gerekmiyor.

### Yazı ve diyalog arayüzü
- Yazı tipi Pixelify Sans (Türkçe harfler tam). Diyalog kutusu en fazla 3 satır, sayfalama yok: uzun satır taşıyor
  (önceki oturumda üç satır elle kısaltıldı). Yazı hızı sabit (karede 0,9 harf), hızlandırma ya da ayar yok.
- Vurgu (renkli kelime) desteği yok. Konuşma sesi herkes için aynı. Telsiz kutusu, tabela ve dükkân kutularının her biri ayrı çizim.

### Seçim sistemi (dialog.js, secim1.js, secim2.js)
- Sahne satırları seçim düğümü, koşullu satır, dallanma, bayrak, kadro değişimi içerebilir. Seçenekler karaktere özel, ipucuna bağlı
  ([HATIRLA]), arkadaş onayını değiştiren, soru-cevap merkezi şeklinde olabilir. Bakış açısı karakteri ve iç sesler var.
- 23 seçim noktası. **Zayıf yan:** sonuçlar neredeyse yalnızca diyalogda. Seçimler bölümleri, ödülleri, yan görevleri,
  NPC'lerin oyundaki davranışını değiştirmiyor. Seçim geçmişi ekranı yok. Bölüm içi telsiz atışmaları bayraklardan habersiz.

### Silahlar (sayılarla)
| Silah | Hasar | Bekleme | Depo / dolum | Saniyede hasar | Not |
|---|---|---|---|---|---|
| Terlik | 1 (Mete 2) | 16 kare | sınırsız | 3,75 (Mete 7,5) | yakın, sis topunu sektirir, aşağı vuruşla seker |
| Su Tabancası | 0,5 | 7 kare (Eftu 5) | 14 atış, 200 karede dolar | **4,3, uzaktan, basılı tut** | doldurma cezası yok: **en güçlü** |
| Çekirdek Atar | 2 | 20 kare | 3, tanesi 83 karede | düşük | seker, 2 düşmana çarpar |
| Kepçe-rang | 1 (Mete 2) | 12 kare | sınırsız | orta | duvardan geçer, tek seferde bir tane |
| Işık Feneri | 0,5 / 6 kare | sürekli | 90 kare yanar | **5, alan, kalkanı deler** | hasarı da fazla yüksek |
| Baloncuk | 1 | 18 kare | 4, yavaş dolum | düşük | düşmanı hapseder |

### Düzeyler, düşmanlar, ses
- 4 bölüm, 12 kısım, 4 boss, 15 düşman türü. Kısım süreleri ölçülmedi.
- Ses: osilatörle üretiliyor; müzik ile efekt aynı çıkışta, yalnızca tümden sessize alma var.

## Hafıza, düşman zekâsı ve etkileşim planı (Oturum 8, kullanıcının 12 maddelik yönergesi)

### Analiz
- Kalıcı veri: `save.flags` (seçim bayrakları), `save.bond` (onaylar), `save.memo` (açlık sayacı, görülen düşmanlar), `save.best`.
  Kısım içindeki olaylar (ölüm, çukur, gizli kutu, düşen sandık, boss denemeleri, kullanılan silah) **hiç kaydedilmiyordu**;
  telsiz atışmaları yalnızca o anki kısmın sayaçlarına bakıyordu. Boss'lar her karşılaşmada aynı cümleleri söylüyordu.
- Düşmanlar: 19 tür, çoğu tek davranışlı; birbirleriyle konuşmuyor, oyuncunun tarzına tepki vermiyor; kişilik yok.

### Hafıza sistemi (`js/memory.js`, Oturum 8)
- `save.mem`: `lv` (kısım başına ölüm, çukur ve çukur noktaları, gizli kutu, dev avokado, düşen sandık, kalkana vuruş, süre),
  `boss` (karşılaşma, yenme, boss önünde ölüm, ilk denemede yenme, kullanılan silahlar), `ep` (önemli anlar: en çok 40),
  `ch` (seçim geçmişi: en çok 80), `alis` (Tolga Hoca'dan alınanlar), `said` (söylenen hafıza replikleri, tekrar önleme).
  Eski kayıtlarda alan yoksa sessizce oluşturulur. Aynı an bir kez kaydedilir; sayaçlar sınırlıdır.
- Kullanım yerleri: kısım başı telsizi (önceki kısımlardaki gerçek olaylara gönderme), aynı çukura 3. ve 5. düşüş, boss önünde ölüm,
  boss'la yeniden karşılaşma (boss oyuncuyu tanır), hikâye sahnelerine eklenen hafıza düğümleri (`{memo: ...}`), Tolga Hoca'nın
  tezgâhta önceki alışverişi hatırlaması, NPC'lerin (Pıtırcık, Fidan) yardım edilip edilmediğini hatırlaması.
- Her olay için dört kahramanın **kendi yorumu** ayrı yazılır (Göko takılır ya da destek olur, Eftu süreyi sayar, Mete yemeğe bağlar
  ya da duygusallaşır, Eşref teknik açıklama yapar). Konuşan, öndeki kahraman ya da bakış açısı karakteri dışındakilerden seçilir.

### Düşman ekosistemi (sonraki oturumlar, sırayla)
1. **Davranış çekirdeği:** düşmanlara kişilik alanı (korkak, saldırgan, tembel, kibirli, meraklı), görüş ve "fark etme" durumu
   (önce "?" sonra "!"), alarm verme (yakındaki düşmanları uyandırır), grup davranışı (korkak tek başına saldırmaz, güçlünün
   arkasına saklanır), okunabilir uyarı kareleri. Oyuncuyu fark ettirmeden geçilen grup için "sessiz geçiş" ödülü.
2. **Düşman sohbetleri:** oyuncu yaklaşınca savaş başlamadan duyulan kısa konuşmalar (konuşma balonuyla), türlere özel.
3. **Oyun tarzına tepki** (adil ve okunabilir): uzaktan saldırıya siper alma, yakın dövüşe mesafe koruma, havadan saldırıya yukarı
   saldırı, aynı silahın tekrarına kalkan kaldırma; hepsi önceden görülen bir hazırlık animasyonuyla.
4. **Bölüme özel yeni türler** (renk değişimi değil, yeni oynanış):
   - Orman: kamufle **Yaprak Pusucu** (çalı gibi durur, yaklaşınca sıçrar), tuzak kuran **Ağ Örümceği** (yavaşlatan ağ), **Diken Sarmaşık** (yol kapatır, kesilir).
   - Mağara: **Yankı Yarasası** (sese göre yön bulur, koşunca fark eder, yürürken fark etmez), ışıktan kaçan **Gölge Sümüklü**,
     kristali karartan **Kristal Kemirgen**.
   - Bulut: rüzgâr veren **Körük Kuşu** (platformdan iter), bulutu silen **Bulut Yiyen**, yıldırım bağlayan **Şimşek İkizi** (ikisi arası çizgi).
   - Kule: görüşü bozan **Sis Büyücüsü** (sahte platform gösterir), mekanizma kullanan **Kule Bekçisi** (şalteri kapatır), ayna kalkanlı **Yansıtıcı**.
   - Destek: **Sis Davulcusu** (yakındaki düşmanları hızlandırır), **Pus Hemşiresi** (iyileştirir; önce o vurulmalı).
   - Nadir: **Altın Hoppus** (kaçar; yakalanırsa dev avokado ve gizli hikâye notu).
5. **Düşman hafızası genişlemesi:** Sis Şövalyeleri arkadan vurulduğunu hatırlar ve sırtını duvara verir; bağışlanan düşmanlar
   (ör. sersemken geçilen) sonraki karşılaşmada kaçar ya da yardım eder.

## İlişki, görev, market ve oynanış planı (Oturum 9, kullanıcının 11 maddelik yönergesi)

### Analiz
- Diyalog motoru (dialog.js) seçim, koşul, bayrak, hafıza (`memo`) ve NPC (`npc`) düğümlerini destekliyor; NPC sistemi (npc.js,
  npc_data.js) 15 NPC, 4 görev türü, görünme koşulları içeriyor. **Eksik:** NPC başına ilişki değeri yok; NPC'lerle tekrar konuşmak
  hep aynı tek satır; ilişkiye bağlı ödül, indirim, anahtar yok; tek market (Tolga Hoca) ve 5 ürün; görevler sıradan.
- `save.bond` dört kahraman arası onay içindir (dokunulmayacak); NPC ilişkileri ayrı alanda tutulacak.

### Aşamalar (sırayla; biri bitmeden ötekine geçilmez)
1. **[bitti, Oturum 9] NPC ilişki sistemi:** NPC başına 0-100 puan ve 5 seviye (Yabancı, Tanıdık, Dostça, Güvenilir, Yakın Dost), NPC'ye
   özel kurallar (başlangıç, kahramana göre başlangıç farkı, kolay/zor ikna, takılmayı sever/sevmez), olaylar (konuşma, yardım,
   kabalık, görev kabul/tamam/söz tutmama, hediye), tekrarlanamaz olay anahtarları, bildirim ve ses, İlişkiler ekranı.
2. **[bitti, Oturum 9; indirim değeri kayıtta, marketlerde kullanımı 4. adımda] İlişkinin sonuçları:** tekrar konuşmalarda sohbet menüsü (sohbet, hediye, takılma, açılan özel konular), seviyeye
   göre ödüller (avokado, özel konuşma, anahtar ve gizli zula, gizli NPC/görev açılması, kalıcı can, market indirimi, tehlikede
   kurtarma). Bozulan ilişkiyi düzeltme yolları (hediye, gecikmeli görev tamamlama).
3. Komik ve ödüllü NPC görevleri (çok aşamalı ve gizli görevler, barıştırma, düşmanla konuşma görevi).
4. Yeni marketler (bölüme özgü, ilerledikçe açılan), ürün kategorileri, stok, ilişkiye göre fiyat ve ürün, market arayüzü.
5. Grafik ve arayüz (NPC ayırt edilebilirliği, mağara atmosferi, bölüme özgü paletler, efektler, boss atmosferi) = Aşama 3b + 4.
6. Yeni silahlar ve savaş (silah dengesi, yükseltme) = Aşama 5.
7. Yeni mekanikler (itme-çekme, ışık-gölge, eşlikçi NPC bölümleri) = Aşama 8.
8. Bütün sistemlerin birlikte testi.

## Yeniden tasarım yol haritası (etkin)

**Etkin yol haritası: `docs/ROADMAP.md`** (Phase 1 onayı, 2026-12-15). Öncül: Kırık Kut, V2 "Açık Kut".
Ana yönerge: `docs/YILDIZ_TASI_DIRECTIVE.md`, durum: `docs/PROGRESS.md`.

Özet (her madde must/should/nice ve test ölçütüyle ROADMAP'te):
- **Phase 2:** test koşucusu, kayıt sürümleme, kanca altyapısı, oda formatı ve dikey kamera, dünya durumu, harita, ekip takipçileri ve kapılar,
  erişilebilirlik testi, performans (gri kutu Orman prototipi).
- **Phase 3:** Göko'nun yeni çizimi, hareket ve vuruş hissi, imza + araç silah sistemi (barutlu araçlar, basit efsunlar), düşman davranış çekirdeği, Bitir / Bağışla.
- **Phase 4:** eski metinlerin emekliye ayrılması, tepki havuzu, çok boyutlu ilişki, karakter akıbetleri, görevler, akçe ve satıcılar, fener yağı,
  **grup itibarı** ve **kırılma/ihanet sistemi** (öncül "Kırık Kut").
- **Phase 5:** dikey dilim (önsöz + Fısıltı Ormanı, kullanıcı onayı), sonra beş bölge.
- **Phase 6-9:** sanat/ses yayılımı, ilerleme ve sonlar, **7b: diğer üç liderin katmanı**, QA, cila.
- İlke: önce Göko ile baştan sona oynanabilir oyun (~58-78 oturum), diğer üç lider sonra (+11-14).

Phase 1 belgeleri: `GAME_DESIGN_DOCUMENT.md`, `NARRATIVE_DIRECTION.md`, `WORLD_DESIGN.md`, `ART_DIRECTION.md` (+ `sanat/`), `REFERENCE_GAME_ANALYSIS.md`,
`CORE_GAMEPLAY_PILLARS.md`, `ASSET_NEEDS.md` (hepsi `docs/` altında).

## Yol haritası v3 (aşamalar ve "bitti" ölçütleri) — GEÇERSİZ, tarihçe olarak duruyor

> 2026-12-14 yeniden tasarım kararıyla geçersiz oldu. Maddelerin akıbeti (koru / yeniden tasarla / değiştir / bırak): `docs/PROJECT_AUDIT.md` > 6.

Bir aşama ölçütlerinin hepsi gerçek oyun testiyle sağlanmadan bitti sayılmaz. Her aşama birden çok oturum sürebilir.

1. **[bitti] Analiz ve plan** (bu bölüm).
2. **[bitti, Oturum 6] Metin ve diyalog arayüzü**: net (yüksek çözünürlüklü) yazı, font değerlendirmesi, ortak panel tasarımı,
   vurgulu kelimeler, otomatik sayfalama (taşma yok), yazı hızı ve hızlandırma, harf ya da kelime akışı, karaktere özgü konuşma
   sesleri, konuşmacı adı ve portre, telsiz/tabela/dükkân kutularında aynı tasarım, ayarlar ekranı (yazı hızı, müzik ve efekt sesi).
   Ölçüt: hiçbir sahnede metin taşmıyor; ayarlar kayda yazılıyor ve oyun yeniden açılınca korunuyor. *(İkisi de test edildi.)*
   Kalan küçük işler: duraklatma menüsüne "Ayarlar" girişi; seçim geçmişi ekranı 6. aşamada.

   **Metin yazım kuralları (yeni içerik için):** `*kelime*` sarı vurgu, `^kelime^` pembe uyarı, `%kelime%` camgöbeği ipucu.
   Özel adlar (Yıldız Taşı, Kont Pus, Fener Burnu, bölüm adları...) kendiliğinden renklenir (`UI.KEYW`). Satır başındaki
   `(telsizden)` gibi sahne notları soluk yazılır; `(telsizden)` portreye telsiz efekti ekler. Büyük harfli ve ünlemli satırlar
   kutuyu kısa süre sallar. Uzun satırlar 3 satırlık sayfalara kendiliğinden bölünür; yine de bir satır ideal olarak 130 harfi geçmemeli.
3. **Karakter pixel art ve animasyon** *(devam ediyor)*: yeni gölgelendirme paleti, yüz ifadeleri, saç ve kıyafet ikincil hareketi,
   silaha göre saldırı pozları, yetenek ve hasar animasyonları; düşman ve boss kareleri. Ölçüt: her poz ekran görüntüsüyle kontrol, okunabilirlik.
   - [bitti, Oturum 7] 3a. Kahramanlar ve insan yan karakterler (`js/heroes.js`).
   - [ ] 3b. Yetenek efektleri (çift zıplama halkası, atılma hız çizgileri, çakılma toz dalgası), Pıtırcık/Zıpzıp/Gölge gibi
     hayvan ve özel karakterler, düşmanların 3-4 karelik animasyonları ve saldırı uyarı kareleri, boss pozları.
4. **Ortam ve atmosfer**: canlı çimen, su, titreşen ışık, katmanlı sis; mağarada gerçek ışık sistemi (dar görüş, fener şart);
   bulutta fırtına, kulede mekanizmalar; darbe, toz, kıvılcım, su sıçraması efektleri. Ölçüt: platform ve düşmanlar her zaman seçilebilir.
5. **Silah dengesi ve yükseltme sistemi**: şarjör ve doldurma süresi, menzil, geri tepme, sersemletme değerleri; Su Tabancası ve
   Fener'in düzeltilmesi; Tolga Hoca'da ikili yükseltme yolları (biri güçlenirken öteki zayıflar); 1-2 yeni silah.
   Ölçüt: hiçbir silah boss'u tek başına kolaylaştırmıyor; her silahın üstün olduğu bir durum var.
6. **Seçim sonuçları altyapısı**: seçim geçmişi ekranı, NPC durumları, yan görev kaydı, seçimle açılan geçit/ödül/yardımcı,
   seçimlerin boss ve bölüm olaylarına etkisi. Ölçüt: her bölümde en az bir orta seviye, oyunda en az üç büyük sonuç oyun içinde görülüyor.
7. **Oyun içi diyaloglar**: gizli alan, yetenek, boss ilk karşılaşma ve saldırıdan kaçış, eşya bulma, yan görev bitirme ve önceki
   olaylara gönderme anları; bayrak ve onaya duyarlı telsiz; tekrar önleme.
8. **Yeni platform alanları, yan görevler, gizli alanlar, koleksiyonlar**: her bölüm için ayrı oturum. Yeni mekanik önce öğretilir
   sonra birleştirilir; itme-çekme, ışık-gölge, rüzgâr akımları, karaktere özel alternatif yollar. Ölçüt: her kısım normal oyuncu
   için en az 4 dakika, 4 karakterle de geçilebilir (otomatik geçilebilirlik testi + elle kontrol).
9. **Düşmanlar ve boss savaşları**: yeni türler, zayıf noktalar, silah tepkileri, çok evreli ve çevreyle etkileşen boss'lar.
10. **Ses ve müzik**: bölüm ve boss müzikleri, mağara yankısı, silah ve karakter sesleri.
11. **Genel test, denge ve hata düzeltme.**

## Oyun sistemleri (özet)
- Avokado: haritada, kutularda, kombolarda. Tolga Hoca'nın Tezgâhı'nda harcanır. Dev avokadolar her kısımda 3 tane.
- Can ve hayat, fener kayıt noktaları, kombo, kritik vuruş, sersemletme, vuruş serisi ödülü.
- Mekanikler: asansörler, çürük platform, yay, çatlak taş, gizli kutu, şalter-kapı, sandık itme, anahtar, rüzgâr alanı, zıplatan bulut.
- Düşmanlar: sis yaratığı, dikenli, baykuşçuk, hoppus, sis çiçeği, kasklı pus, yarasa, sarkıt, fırtına bulutu, rüzgâr ruhu,
  Sis Şövalyesi, Sisli Kirpi, Boynuzlu Toynak, Sis Kargası, Sis Hayaleti. Boss'lar: Çavuş Duman, Rüzgâr Kardeşler, Kont Pus.

## Teknik yapı
| Dosya | İçerik |
|---|---|
| `index.html` | Sayfa, tuval, dokunmatik tuşlar, betik sırası |
| `js/sprites*.js` | Kahramanlar, düşmanlar, eşyalar, temalar, arka planlar, yan karakter çizimleri |
| `js/data.js` | Karakterler, silahlar, konuşanlar, tezgâh, oyun akışı (FLOW) |
| `js/story.js`, `js/lore.js` | Hikâye sahneleri, telsiz şakaları, gizem katmanı ve yeni karakterler |
| `js/levels.js`, `js/chapter3.js`, `js/chapter4.js` | Bölüm haritaları ve bölüme özel sistemler, boss'lar |
| `js/engine.js` | Girdi, ses, müzik, fizik, bölüm, kahraman, düşmanlar |
| `js/play.js`, `js/combat.js`, `js/puzzles.js`, `js/boss.js` | Oynanış, dövüş, bulmacalar, ilk boss |
| `js/game.js` | Menüler, seçim ekranları, tezgâh, akış, kayıt, ana döngü |
| `js/ui.js` | Metin ve arayüz sistemi: iki kat çözünürlük, fontlar, zengin metin, sayfalama, kutular, konuşma sesleri, ses kanalları, Ayarlar |
| `js/visuals.js`, `js/decor.js` | Geçişler, animasyonlar, sinematik, ortam süsleri |
| `js/banter.js`, `js/dynamics.js`, `js/enemies.js` | Telsiz atışmaları, oyun hissi, yeni düşmanlar |
| `js/dialog.js`, `js/secim1.js`, `js/secim2.js` | Diyalog seçim motoru ve seçim içerikleri |
| `test/` | Otomatik test araçları (yayına girmez): `flow.js`, `bot.js`, `feasible.js` |

Harita harfleri ve tasarım kuralları için `GELISTIRME_GUNLUGU.md` ve `levels.js` başındaki açıklamalara bakın.
Tasarım kuralı: Mete'nin zıplayışı en kısa; zorunlu yolda "2 kare boşluk + 2 kare yukarı" zıplaması olmamalı.
