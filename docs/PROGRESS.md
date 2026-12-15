# Yıldız Taşı: Yeniden Tasarım İlerlemesi

Ana yönerge: `docs/YILDIZ_TASI_DIRECTIVE.md`. Her aşamanın sonunda kullanıcı onayı beklenir; onay gelmeden sonraki aşamaya geçilmez.
Ayrıntılı oturum kayıtları `docs/GELISTIRME_GUNLUGU.md`'de. Bu dosya kısa durum panosudur.

## Aşamalar

| Aşama | Konu | Durum | Onay |
|---|---|---|---|
| Phase 0 | Denetim ve yedek | **Bitti** (2026-12-14) | onaylandı (silah değişikliğiyle) |
| Phase 1 | Yaratıcı yeniden tasarım (GDD, sanat yönü, anlatı, referans analizi, dünya, sütunlar, yol haritası) | **Belgeler hazır** (2026-12-15) | bekliyor (5 karar açık) |
| Phase 2 | Dünya topolojisi ve keşif prototipi | başlamadı | |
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

## Kullanıcı onayı bekleyen kararlar

1. **Hikâye öncülü:** A "Işık Unutturur" (önerim) / B "Kut Kavgası" / C "Yarım Kalan Dörtlü" (NARRATIVE > 3)
2. **Silah seti:** 1 "Miras ve Zanaat" (önerim) / 2 "Barut ve Demir" / 3 "Kıymık Büyüsü" (GDD > 5.3)
3. **Para birimi:** Akçe (önerim) / Kor / Takas (GDD > 10)
4. **Eski kayıtlar:** Arşivle (önerim) / Göç et / Sıfırla (GDD > 11)
5. **A seçilirse büyük ihanet:** Tolga Hoca (önerim) / Kontes Peçe; ayrıca "Melisa'nın Bahçesi" adı, küfür kuralı (NARRATIVE > 11)
6. Sanat örneği ve palet onayı; isteğe bağlı 1 pixellab portre denemesi (ART > 11)
7. Başsız test koşucusunun `test/run.mjs` olarak alınması (ROADMAP 2.1)

## Sıradaki adım

Kullanıcı Phase 1 belgelerini inceleyip yukarıdaki kararları verir. Seçilen öncül A değilse NARRATIVE ve WORLD'deki "A'ya özel" satırlar yeniden yazılır.
Onaydan sonra Phase 2, ilk iş `test/run.mjs` (ROADMAP 2.1).
