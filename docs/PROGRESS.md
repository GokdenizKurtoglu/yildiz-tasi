# Yıldız Taşı: Yeniden Tasarım İlerlemesi

Ana yönerge: `docs/YILDIZ_TASI_DIRECTIVE.md`. Her aşamanın sonunda kullanıcı onayı beklenir; onay gelmeden sonraki aşamaya geçilmez.
Ayrıntılı oturum kayıtları `docs/GELISTIRME_GUNLUGU.md`'de. Bu dosya kısa durum panosudur.

## Aşamalar

| Aşama | Konu | Durum | Onay |
|---|---|---|---|
| Phase 0 | Denetim ve yedek | **Bitti** (2026-12-14) | onaylandı (silah değişikliğiyle) |
| Phase 1 | Yaratıcı yeniden tasarım (GDD, sanat yönü, anlatı, referans analizi, dünya, sütunlar, yol haritası) | başlamadı | |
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
- [ ] `pre-redesign` etiketi ve `yeniden-tasarim` dalının push'u: kullanıcı şimdilik istemedi (önce `gh auth login`)
- [x] Oyunu çalıştırma ve test yöntemi doğrulandı (başsız Edge koşucusu; bütün testler geçti) → `PROJECT_AUDIT.md` > 2
- [x] `docs/PROJECT_AUDIT.md` (araçlar, mimari, bağımlılık haritası, özellik envanteri, eski kararların akıbeti)
- [x] `docs/EXISTING_SYSTEMS.md`
- [x] `docs/TECHNICAL_RISKS.md`
- [x] `GELISTIRME_GUNLUGU.md`: eski kararlar ve eski "Sıradaki adım" geçersiz olarak işaretlendi, yeni karar bölümü ve oturum kaydı eklendi
- [x] `OYUN_PLANI.md`: Yol haritası v3 geçersiz olarak işaretlendi
- [x] Kökteki `CLAUDE.md` yeniden tasarım bölümüyle oluşturuldu (kaynak taslak `docs/CLAUDE_MD_TASLAK.md`)
- [x] Kullanıcı kararı: altı silah korunmuyor; yönerge Bölüm 12, CLAUDE.md, günlük ve denetim belgesi buna göre düzeltildi

## Kullanıcı onayı bekleyen kararlar

1. Push: `pre-redesign` etiketi ve `yeniden-tasarim` dalı (kullanıcı GitHub'a giriş yapınca, onayıyla).
2. Başsız test koşucusunun (`docs/test_kosucu_taslak.mjs`) `test/run.mjs` olarak projeye alınması (Phase 2'nin ilk adımı önerisi).

## Sıradaki adım

Phase 1, kullanıcı başlatınca. İlk iş kullanıcıya kısa soru turları (hikâye öncülü, mevcut karakterlerin rolü ve akıbeti,
ton sınırları, mevcut oyunda sevilen/sevilmeyenler, **silahların yeni hâli, sayısı ve silah sisteminin korunup korunmayacağı**), sonra belgeler.
