# Yıldız Taşı: Mevcut Sistemler (Phase 0)

Bu belge oyunun bugünkü sistemlerini, nerede durduklarını ve yeniden tasarımda nasıl kullanılabileceklerini özetler.
Sayılar 2026-12-14 kodundan ve başsız tarayıcıdaki ölçümden alındı. Karar önerileri `PROJECT_AUDIT.md` > 5'te.

## 1. Çekirdek motor (`engine.js`, `game.js`, `play.js`)

- **Sabitler:** karo `TS=16`, görüntü `VW=320 VH=180`, yerçekimi `0.3`, en hızlı düşüş `6.5`.
- **Girdi:** `Input` (basılı/bu karede basıldı), `KEYMAP`, dokunmatik düğmeler; `KEYMAP` tek kaynak `engine.js` (eski ve yeni eylemler birlikte); `kontrol.js` eski oyunun iki düzeninin ekran adlarını yönetir.
- **Fizik:** `moveBody` eksen eksen karo çarpışması (önce x, sonra y). Tek yönlü platform (`=`, `K`), kafa çarpması (`bonk`), duvar teması.
  Eğim yok, duvar tutunma yok, kenar tutunma yok.
- **Kahraman hissi (mevcut):** zıplama arabelleği 7 kare, coyote 6 kare, değişken zıplama yüksekliği (tuş bırakılınca ek yerçekimi),
  tepe noktasında kısa askı, kafa köşesi düzeltmesi (≤4 px, dynamics.js), iniş çömelmesi, ezilip uzama (squash).
  Yerde/havada ayrı ivme ve yavaşlama, karaktere göre `speed`, `air`, `jump`, `slide`.
- **Bölüm (`Level`):** `chunks` parçalarından birleşen **12 satır sabit yükseklikte** harf ızgarası; `extra` ile tek karo ekleme.
  Harf sözlüğü `levels.js` başında (zemin, platform, diken, kutu, asansör, şalter, sandık, anahtar, düşmanlar, NPC `@`, tabela 1-9…).
- **Kamera:** yatay ve dikey yumuşak takip, düşerken aşağıyı önceden gösterir; ama seviye 192 px, görüntü 180 px olduğundan dikeyde
  neredeyse hareket yok.
- **Çizim:** karolar yatayda görünür sütunlarla sınırlı (culling), dikeyde bütün satırlar. Arka plan 320x180 hazır resimler, paralaks.
- **Kayıt noktası:** fener (`L`), son güvenli zemin (`trackSafe`). Çukur/diken = can kaybı ve güvenli noktaya dönüş.
- **Sahne makinesi:** `Game.scene` + `u_x`/`d_x`. Akış `FLOW` (38 adım). Dükkân adımları akışın içinde.

## 2. Karakterler (`data.js`, `heroes.js`)

| Kahraman | Hız / hava / zıplama | Can | X yeteneği | Diğer |
|---|---|---|---|---|
| Göko | 1.45 / 1.95 / 5.3 | 3 | Çift zıplama + süzülme (~1,7 sn) | Havada en iyi kontrol |
| Eftu | 2.25 / 2.2 / 5.15 | 2 | Atılma (dokunulmaz), atılırken terlikle dönme saldırısı | Silahları hızlı kullanır, kayar |
| Mete | 1.4 / 1.45 / 4.95 | 4 | Yere çakılma (çatlak taş kırar, şok dalgası) | 2 kat hasar, dikenliye basar, %16 kritik |
| Eşref | 1.65 / 1.7 / 5.3 | 3 | Sapan (6 taş, torbayla dolar) | Gizli kutuları görür, silahlar çabuk dolar |

- Oyun başında **tek karakter seçilir**, kısım boyunca değişmez. Bakış açısı karakteri (`save.pov`) ayrıca hikâyeyi etkiler.
- Çizim: 20x22 piksel, kodla çizilen pozlar (koşu 6 kare, zıplama, düşme, iniş, 3 kare terlik, nişan, fırlatma, hasar, sevinme,
  süzülme, atılma, çakılma), renkli dış çizgi, yüz ifadeleri, saç/atkı ikincil hareketi.

## 3. Savaş (`combat.js`, `dynamics.js`, `chapter3.js` Baloncuk)

| Silah | Tür | Hasar | Bekleme | Depo | Özellik |
|---|---|---|---|---|---|
| Terlik | yakın | 1 (Mete 2) | 16 | sınırsız | sis topunu sektirir, havada ↓ ile pogo |
| Su Tabancası | seri atış | 0,5 | 7 (Eftu 5) | 14, dolum 0,07/kare | basılı tut; ölçülen en güçlü silah |
| Çekirdek Atar | fırlatma | 2 | 20 | 3, yavaş dolum | seker, 2 düşman deler |
| Kepçe-rang | bumerang | 1 (Mete 2) | 12 | sınırsız | duvardan geçer, şaltere uzaktan vurur |
| Işık Feneri | ışın | 0,5 / 6 kare | sürekli | 100 | alan hasarı, kalkan deler, hayaleti açığa çıkarır, karanlığı aydınlatır |
| Baloncuk | fırlatma | 1 | 18 | 4 | düşmanı hapseder |

- Yönlü saldırı (↑ yukarı, ↑+yön çapraz), havada ↓ aşağı vuruş ve sekme, kombo sayacı ve avokado ödülü, kritik vuruş, sersemletme.
- Silahlar herkese açık, X yetenekleri karaktere özel. Silah değiştirme tek tuş.
- Eksikler: hasar alma sonrası toparlanma ve saldırı taahhüdü (commitment) tasarımı yok, düşman vuruş tepkisi (stagger) sınırlı,
  düşman zayıflık tablosu yalnızca birkaç özel durumda (hayalet ↔ fener, şövalye kalkanı).

## 4. Düşmanlar ve boss'lar (`engine.js`, `enemies.js`, `chapter3/4.js`, `boss.js`)

- **19 tür:** sis yaratığı, dikenli böcek, baykuşçuk, hoppus, sis çiçeği, kasklı pus, yarasa, sarkıt, fırtına bulutu, rüzgâr ruhu,
  Sis Şövalyesi (önden kalkan), Sisli Kirpi (top olup yuvarlanır), Boynuzlu Toynak (uyarı + hücum, duvara toslar), Sis Kargası (pike),
  Sis Hayaleti (görünür/kaybolur) ve diğerleri. Yeni türlerde uyarı ("!") ve ilk karşılaşma telsiz açıklaması var.
- Çoğu düşman tek davranışlı; fark etme durumu, birbirleriyle etkileşim, bölgeye göre davranış yok.
- **Boss'lar:** Çavuş Duman (2-3: şok dalgası, takviye, sis topu, ezme), Rüzgâr Kardeşler Esinti ve Bora (3-3), Kont Pus (4-3).
  Sinema çubukları, isim kartı, ağır çekim. **Boss hafızası** var (oyuncuyu tanır, kaç denemede yenildiğini hatırlar).

## 5. Bulmaca ve ortam mekanikleri (`puzzles.js`, `chapter3.js`, `chapter4.js`)

Şalter-kapı, itilebilir sandık (yalnız itme), anahtar-kilitli kapı, çatlak taş (Mete), gizli kutu (Eşref görür), yay, yatay/dikey
asansör, çürük platform, rüzgâr alanı, zıplatan bulut, yıldırım bulutu, mağara karanlığı ve ışık delikleri (kahraman 64 px, fener 72,
kristal 46 yarıçap), sarkıt. Keşif kapıları için iyi bir başlangıç seti.

## 6. Anlatı sistemleri

- **Hikâye sahneleri (`story.js`, `lore.js`, `chapter4.js`, `secim1.js`, `secim2.js`):** 24 sahne; tam bir oyunda 923-989 diyalog satırı.
- **Diyalog motoru (`dialog.js`):** seçim düğümü, koşullu satır, `if` dallanma, bayrak (`set`), kadro değişimi, hafıza (`memo`) ve NPC (`npc`)
  düğümleri; seçenek türleri: karaktere özel (`pov`), koşullu ([HATIRLA]), arkadaş onayı (`bond`), soru-cevap merkezi (`hub`).
  Bakış açısı karakteri ve iç sesler (HAVALILIK, KRONOMETRE, MİDE, TEORİ). 23 seçim noktası, oyun başına 25-40 seçim.
- **Seçim sonuçları:** neredeyse tamamen diyalogda; finalde bayraklar, en yakın arkadaş ve bakış açısına göre farklı satırlar.
  Bölge, NPC hayatı, dükkân, rota değişmiyor.
- **Hafıza (`memory.js`, `save.mem`):** kısım sayaçları, boss sonuçları, önemli anlar (40), seçim geçmişi (80), alışverişler, söylenen
  replikler (tekrar önleme). Yaşanmamış olaya gönderme yapılmaması test ediliyor.
- **Telsiz atışmaları (`banter.js`, `QUIPS`):** en az ~35 sn arayla, öndeki kahramana göre, lakaplar, sayaçlar. Bayraklardan habersiz.
- **Ton:** çocuk masalı ağırlıklı, sık şaka, avokado esprileri. Oturum 4'te hafif ciddileşti (Gölge/Gece gizemi, grileşen ağaçlar).

## 7. NPC, görev ve ilişki

- **NPC kaydı (`npc_data.js`):** 15 geçici NPC, bütün metinler veride; alanlar: ad, renk, kişilik, görünüm, yer (kısım, sütun, koşul),
  hareket (sabit, gezer, uçar), ses, görünme koşulu, diyalog setleri, balonlar, görev, ilk ödül. Yönergenin Bölüm 19'da istediği
  "merkezi, düzenlenebilir NPC veritabanı" büyük ölçüde hazır. Düzenleme kılavuzu `NPC_LISTESI.md`.
- **Görevler (`npc.js`):** 4 tür (bul, yen, ulaş, ilet), `q_<id>` bayrakları, görev işaretleri, kısım içi görev listesi.
- **İlişki (`iliski_data.js`, `iliski.js`, `save.rel`):** NPC başına tek puan 0-100, 5 seviye; sohbet, hediye, takılma, ters cevap;
  ödüller (konu, avokado, anahtar + zula, kalıcı can, gizli patika bayrağı, indirim değeri, bir kez kurtarma). İlişkiler ekranı.
- **Kahramanlar arası onay (`save.bond`):** dört kahraman arası, seçeneklerle değişir.

## 8. Ekonomi ve ilerleme

- Para: avokado (harita, kutular, kombo, görev). Dev avokado her kısımda 3 tane.
- Tek dükkân: Tolga Hoca'nın Tezgâhı, 5 ürün (hayat, kalkan, kalp kabı, Çekirdek Atar, taş torbası). Silahlar hikâyeyle ya da dükkânla gelir.
- Kalıcı ilerleme: kalp kabı, silahlar, ilişki ödülleri. Yetenek ilerlemesi yok.

## 9. Arayüz, görsel ve ses

- **Arayüz (`ui.js`):** yüksek çözünürlüklü yazı (Jersey 10 başlık, Pixelify Sans metin), ortak piksel panel, zengin metin
  (`*vurgu*`, `^uyarı^`, `%ipucu%`, özel ad renklenmesi), 3 satırlık otomatik sayfalama, daktilo, konuşmacıya özel sesler,
  Ayarlar (yazı hızı/akışı, müzik, efekt, konuşma sesi; `yildiz-tasi-ayar` anahtarında), Kontroller ve İlişkiler ekranları.
- **Görsel:** her şey kodla çizilir (dikdörtgen listeleri, `outline`), 6 tema (bahçe, orman, koru, mağara, bulut, kule), temaya özel
  süsler (`decor.js`), ortam parçacıkları, ışık huzmeleri, geçiş efektleri (`visuals.js`). Paleti pastel ve doygun.
  Ekran görüntüsü gözlemi: Pixelify Sans'ta küçük boyda "Z" ile "2", "C" ile "O/0" birbirine çok benziyor (tuş ipuçlarında okunabilirlik sorunu).
- **Ses:** Web Audio osilatörleriyle üretilen efektler ve müzik (`SONGS`, her şarkı `lead`/`bass` dizisi), müzik ve efekt kanalları ayrı.
  Dosyadan yüklenen ses ve görsel yok.

## 10. Kayıt

- `localStorage['yildiz-tasi-v2']`, tek yuva, **sürüm alanı yok** (yalnızca `save.mem.v = 1`).
- Alanlar: `step, best, muted, lastChar, avo, lives, shop, weapons, wsel, memo, pov, flags, bond, mem, npc, rel`.
- Yükleme: `freshSave()` ile yüzeysel birleştirme (`shop` hariç iç içe alanlar birleştirilmez; her modül kendi alanını kendisi onarır).
- `newGame()` ilerlemeyi siler (yalnızca `muted` ve `best` kalır); onay sorusu var mı Phase 2'de kontrol edilmeli.
- `FLOW` dizisine adım eklenmez kuralı (eski kayıtların `step` numarası kayar).

## 11. Yeniden kullanım özeti

Doğrudan kullanılabilir: motor döngüsü, girdi, ses altyapısı, yazı/diyalog arayüzü, diyalog motoru, hafıza, NPC kaydı, görev
altyapısı, bulmaca parçaları, kahraman çizici altyapısı, test araçları. Köklü değişmesi gereken: bölüm formatı ve dünya yapısı,
`FLOW` tabanlı ilerleme, kayıt şeması (sürüm + göç), görsel palet ve ton, karakter seçim modeli.
