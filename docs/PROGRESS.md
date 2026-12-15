# Yıldız Taşı: Yeniden Tasarım İlerlemesi

Ana yönerge: `docs/YILDIZ_TASI_DIRECTIVE.md`. Her aşamanın sonunda kullanıcı onayı beklenir; onay gelmeden sonraki aşamaya geçilmez.
Ayrıntılı oturum kayıtları `docs/GELISTIRME_GUNLUGU.md`'de. Bu dosya kısa durum panosudur.

## Aşamalar

| Aşama | Konu | Durum | Onay |
|---|---|---|---|
| Phase 0 | Denetim ve yedek | **Bitti** (2026-12-14) | onaylandı (silah değişikliğiyle) |
| Phase 1 | Yaratıcı yeniden tasarım (GDD, sanat yönü, anlatı, referans analizi, dünya, sütunlar, yol haritası) | **Bitti** (2026-12-15) | onaylandı (Kırık Kut, V2) |
| Phase 2 | Dünya topolojisi ve keşif prototipi | **sürüyor** (gece oturumu 2026-12-15: 2.1, 2.2, kaba Orman prototipi) | |
| Phase 3 | Çekirdek oynanış (hareket, savaş, düşman) | başlamadı | |
| Phase 4 | Anlatı ve dünya sistemleri | başlamadı | |
| Phase 5 | Bölge üretimi (ilk bölge = dikey dilim, onaylı) | başlamadı | |
| Phase 6 | Sanat, ses, sunum | başlamadı | |
| Phase 7 | İlerleme ve tekrar oynanabilirlik | başlamadı | |
| Phase 8 | Entegrasyon ve QA | başlamadı | |
| Phase 9 | Son cila | başlamadı | |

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

## GECE KARARLARI

Her karar: ne seçildi · neden · alternatif · geri alma (commit).

1. **Test çıktıları proje içinde, git dışında** (`test/cikti/`, `.gitignore`'da). Neden: sabah raporu ve ekran görüntüleri kolay bulunsun; depoyu
   şişirmesin. Alternatif: işletim sisteminin geçici klasörü (taslaktaki gibi). Geri alma: `YT_OUT` ortam değişkeni ya da commit `27de712`.
2. **Eski kaydın arşivi: kopyala, dokunma, yeni oyun temiz** (kullanıcının "Arşivle" kararının uygulaması). Ayrıntı: Adım 2. Alternatif: eski
   kaydı göçle yeni şemaya taşımak (eski ilerleme yeni dünyada anlamsız; reddedildi). Başlık notu kısa ve şakasız (GDD > 11 tonu).
3. **Bozuk ya da gelecek sürümlü kayıt atılmaz, karantinaya kopyalanır.** Neden: kayıt kaybı en kötü hata; sessiz silme yok. Alternatif: yüklemeyi
   reddedip oyunu açmamak (oyuncuyu kilitler). 

## Kullanıcı onayı bekleyen kararlar

Yok. Phase 2'ye geçiş kullanıcı başlatınca.

## Sıradaki adım

Phase 2 (kullanıcı başlatınca): ilk iş `test/run.mjs` (ROADMAP 2.1, onaylı), sonra kayıt sürümleme (arşivle), kanca altyapısı ve gri kutu Orman prototipi.
Phase 2 başında kapsam kullanıcıyla netleştirilir (yönerge Bölüm 32: büyük aşama birden çok oturuma bölünür).
