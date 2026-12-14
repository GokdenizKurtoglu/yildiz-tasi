# Yıldız Taşı: Teknik Riskler ve Bağımlılıklar (Phase 0)

Önem: **Y** yüksek (yeniden tasarımı engeller ya da veri kaybı riski), **O** orta, **D** düşük. Her riskin yanında önerilen önlem ve
hangi aşamada ele alınacağı var.

## Yüksek

**R1 (Y) Bölüm formatı yalnızca yatay şerit.** `Level` her haritayı 12 satır sabit yükseklikte kurar (`engine.js`), parçalar yan yana
birleşir, `C()` yardımcısı 12 satır üretir. Görüntü 180 px, harita 192 px: dikey keşif, katmanlı mağara, dikey şaft imkânsız.
Yönergenin en yüksek öncelikli isteği (bağlantılı, dikey bölgeler) bu formatla yapılamaz.
→ Önlem: Phase 2'de değişken yükseklikli "oda" formatı (oda = ızgara + kapılar/bağlantılar), oda geçişi ve kamera sınırları.
`Level` yapıcısı yükseklik parametresi alacak şekilde genişletilebilir; çarpışma (`moveBody`) zaten yükseklikten bağımsız.
Eski 12 kısım yeni formatta yeniden kurulabilir ya da dönüştürücüyle taşınabilir. Önce küçük bir prototipte doğrulanmalı.

**R2 (Y) Doğrusal `FLOW` ilerlemesi.** Oyun ilerlemesi tek bir `save.step` sayacına bağlı; hikâye, dükkân, bölüm sırası sabit.
Bağlantılı dünyada ilerleme bayraklar ve dünya durumu ile ölçülmeli. Eski kayıtlarda `step` anlamını yitirecek.
→ Önlem: `step` → dünya durumu göç tablosu (hangi adımdaysa hangi bölgeler açık, hangi bayraklar var). Phase 2 tasarımı, Phase 4 uygulaması.

**R3 (Y) Kayıt şemasında sürüm yok; tek yuva.** `yildiz-tasi-v2` anahtarında sürüm alanı yok, birleştirme yüzeysel. Şema değişince
eski kayıtlar sessizce bozulabilir. `newGame()` ilerlemeyi tamamen siliyor.
→ Önlem: şemaya dokunmadan önce (Phase 2/4) `save.ver` alanı, sıralı göç fonksiyonları, yüklemede eski kaydın ayrı anahtara
kopyalanması (`yildiz-tasi-v2-yedek-<tarih>`), eksik alan onarımı, eski/yeni kayıt testleri. Kayıt aktarma (dışa/içe aktar) eklenmesi
önerilir (Oturum 10'da kullanıcı şimdilik istememişti; yeniden sorulmalı).

**R4 (Y) Sarma zincirleri ve yükleme sırası.** `Play.prototype.update` 5 kez, `hitEnemy`, `initPuzzles`, `initCombat`, `draw` 4'er kez
sarılıyor; `dialog.js` `lore.js`'in sarmasını tamamen eziyor; `secim2.js` başka dosyanın verisini (`STORY.gece.castAt`) siliyor.
Davranış "hangi dosya en son yüklendi"ye bağlı; hata ayıklamak ve sistem değiştirmek zor. Yeni dünya yapısı bu zincirlerin çoğuna dokunacak.
→ Önlem: Phase 2'de bütün zincirlere dokunan büyük yeniden yazım yerine, yeni sistemler için açık kanca noktaları (ör. `Play.hooks.update`
listesi) ve yeni dosyalarda sarma yerine kanca kaydı. Eski zincirler yalnızca dokunulduğunda sadeleştirilir. Her adımda tam akış testi.

## Orta

**R5 (O) Genel durum (global state).** Bütün sistemler `Game`, `Game.save`, `Game.play` küresel nesnelerine doğrudan erişiyor; oyun
mantığı ile çizim birçok yerde aynı fonksiyonda. Yeni sistemler eklendikçe yan etkiler artar.
→ Önlem: yeni sistemlerde veri/motor ayrımı (npc_data/npc deseni), dünya durumu tek modülde (`WORLD` gibi) ve tek kayıt alanında.

**R6 (O) Büyük haritalarda performans.** Çizim yatayda sınırlı ama dikeyde bütün satırları dolaşıyor; düşmanlar ve nesneler kısım
boyunca her karede güncelleniyor; mağara ışık katmanı her kare yeniden çiziliyor. Oda tabanlı yapıda yalnızca etkin oda ve komşuları güncellenirse sorun küçük. Henüz FPS ölçümü yok.
→ Önlem: Phase 2 prototipinde FPS ve kare süresi ölçümü (test koşucusuna eklenecek), etkin oda + komşu güncelleme, dikey culling.

**R7 (O) Karakter seçim modeli.** Kısım başında tek karakter seçiliyor; Player sınıfı karaktere göre dallanıyor. Karakter kapıları
(yönergenin örnekleri: çatlak duvar Mete, yüksek çıkıntı Göko) tek karakterle softlock (ilerleyememe) yaratabilir.
→ Önlem: Phase 1'de karakter sistemi önerisi (oyun içinde değiştirme / parti yetenekleri / yetenek edinme). Her kapı için
"geri dönüş yolu var mı" otomatik kontrolü (geçilebilirlik testinin dünya sürümü).

**R8 (O) Test araçlarının kapsamı.** Testler sağlam ama kısım tabanlı (`startLevel`, `LEVELS`, `FLOW`). Dünya yapısı değişince
`flow.js`, `bot.js`, `feasible.js` yeniden yazılmalı. Testler tarayıcıda elle yapıştırılarak çalışıyordu.
→ Önlem: başsız Edge koşucusunu `test/run.mjs` olarak projeye almak (bu oturumda doğrulandı); dünya için erişilebilirlik testi
(her kritik ilerleme kapısının çözülebilir olması), softlock taraması.

**R9 (O) İçerik metinleri dağınık.** Hikâye metinleri `story.js`, `lore.js`, `chapter4.js`, `secim1.js`, `secim2.js`, `banter.js`,
`memory.js`, `data.js` ve `levels.js` (tabelalar, quips) arasında dağılmış. Yeni anlatıya geçerken eski/yeni metin karışabilir.
→ Önlem: yeni içerik için bölge başına tek veri dosyası; eski metinler yeni anlatı onaylanınca dosya dosya emekliye ayrılır.

**R10 (O) Yayın dalı.** GitHub Pages `main` kökünden yayınlıyor; her `main` push'u herkese açık oyunu değiştirir.
→ Önlem: bütün iş `yeniden-tasarim` dalında; `main`'e birleştirme yalnızca kullanıcı onayıyla. Yerel klasör artık bu dala bağlı
ama ilk commit/push henüz yapılmadı (PROJECT_AUDIT > 1).

**R11 (O) Sanat üretim kapasitesi.** Bütün grafikler kodla çiziliyor (dikdörtgen listeleri). Yeni, daha olgun ve detaylı sanat yönü
bu yöntemle çok zaman alır. pixellab ve elevenlabs bağlı ama ücretli ve çıktıları denenmedi.
→ Önlem: Phase 1'de stil rehberi ve küçük bir örnek sahne (kodla) ile yöntemi doğrulamak; ücretli araç denemesi yalnızca kullanıcı
onayıyla ve önce tek örnekle. `docs/ASSET_NEEDS.md` Phase 1'de açılacak.

## Düşük

**R12 (D) Font okunabilirliği.** Pixelify Sans küçük boyda "Z"/"2" ve "C"/"O" ayrımını zayıflatıyor (tuş ipuçlarında). Yeni UI
tipografisinde değerlendirilmeli.

**R13 (D) Dış font bağımlılığı.** Fontlar Google Fonts'tan; çevrim dışı açılışta yedek fonta düşer. Fontların projeye gömülmesi düşünülebilir (lisansları OFL).

**R14 (D) Satır sonları.** Depo LF, bu makinede `core.autocrlf` etkisiyle klon CRLF; yerel kopya LF. Fark yalnızca görünüş; ileride
`.gitattributes` ile sabitlemek karışıklığı önler.

**R15 (D) Belge konumu.** Depoda belgeler kökte, yerel kopyada `docs/` altında. README ve oyun içi bağlantılar (yok) etkilenmez;
README'deki yollar güncellenmeli. Taşımanın commit'i kullanıcı onayına bağlı.

## Uygulama bağımlılıkları (sıralama)

1. Kayıt sürümleme ve göç (R3) → dünya durumu (R2) → bölge/oda formatı (R1) → bölge geçişleri ve harita ekranı.
2. Karakter sistemi kararı (R7) → ilerleme kapıları → erişilebilirlik testi (R8).
3. Kanca altyapısı (R4) → yeni sistemlerin eklenmesi (dünya, düşman davranış çekirdeği, ilişki boyutları).
4. Sanat yönü onayı (Phase 1) → dikey dilim bölgesi (Phase 5).
5. Test koşucusunun projeye alınması (R8) Phase 2'nin ilk adımı olmalı; sonraki her adım onunla doğrulanır.
