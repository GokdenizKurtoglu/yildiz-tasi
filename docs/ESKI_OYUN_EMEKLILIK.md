# Eski oyunun (Play/Level sistemi) emeklilik planı

ROADMAP 2.3 ("kanca altyapısı `Play.hooks`") yerine yazıldı (otomatik çalışma, 2026-12-15).

## Neden kanca altyapısı yapılmadı

2.3'ün amacı, yeni sistemleri eski `Play`'e beş katlı sarma zinciri yerine kancayla eklemekti (TECHNICAL_RISKS R4). Gece oturumunda
yeni dünya **ayrı bir çalışma zamanı** olarak yazıldı (`js/dunya/`, sahne `'dunya'`; ortak olanlar yalnız `Input`, `Sound`, `Music`, `moveBody`,
`text`/`UI`, `Kayit`). Yeni sistemlerin hiçbiri `Play`'e eklenmiyor; bu yüzden kanca altyapısının çözeceği sorun ortadan kalktı.
Kanca yazmak, emekliye ayrılacak koda yatırım olurdu. Eski oyun olduğu gibi dondurulur; testleri (flow, mem, npc, rel, feas) her koşuda geçmeye devam eder.

## Emeklilik adımları

| # | Ne zaman | Ne | Ölçüt |
|---|---|---|---|
| E1 | şimdi | Eski oyun dondurulur: yeni özellik eklenmez, yalnız testleri bozan hata düzeltilir. Yeni kod `js/dunya/` altında | eski testler her koşuda geçer |
| E2 | Phase 4 (4.1) | Eski metinler (QUIPS, avokado, eski sahneler) yeni oyunda kullanılmaz; `memory.js`, `npc.js`, `iliski.js` veriye dayalı oldukları için yeni dünyaya **bağlanır** (adaptör), kopyalanmaz | yeni dünyada hafıza/NPC/ilişki testleri; eski testler hâlâ geçer |
| E3 | Phase 5 (Orman dikey dilimi bitince) | Ana menü: "Yeni Yolculuk / Devam" yeni dünyaya gider; eski kısımlar "Eski yolculuk (arşiv)" alt menüsüne taşınır | ana menüden eski oyun hâlâ oynanır; yeni oyuncu doğrudan dünyaya girer |
| E4 | Phase 5 sonu | Eski testler `node test/run.mjs eski` takımına ayrılır (varsayılan koşuda değil, ama silinmez) | iki takım ayrı geçer |
| E5 | Phase 8 (QA) | Yerine yeni karşılığı gelmiş eski dosyalar (`combat.js`, `dynamics.js`, `puzzles.js`, `chapter3.js`, `chapter4.js`, `boss.js`, `levels.js`, `heroes.js`, `banter.js`, `sprites*.js`, `enemies.js`) `yedek/arsiv/` altına taşınır; ortak çekirdek (`Input`, `Sound`, `Music`, `moveBody`, `text`, `UI`, `Kayit`) `js/cekirdek/`'e ayrılır | oyun eski dosyalar olmadan açılır; eski kayıt arşivi hâlâ okunur |
| E6 | yayın öncesi | `main`'e birleştirme (kullanıcı onayıyla) | yayın kontrol listesi |

Kural: hiçbir adımda dosya silinmez; taşınan dosya `yedek/` altında kalır ve geri alınabilir (git geçmişi de var).
Eski kayıt (`yildiz-tasi-v2`) ve arşivi hiçbir adımda değişmez.

## Phase 4.1 uygulaması (2026-12-15, otomatik çalışma)

- Ana menü yeni oyunla açılır: **Yolculuk** (kayıt yuvası → Fısıltı Ormanı), Kontroller (Fısıltı Ormanı sayfası), Ses, **Eski oyun (arşiv)**.
  Eski oyunun bütün maddeleri (Maceraya Başla, Devam Et, Kısımlar) yalnız arşiv altında; arşiv başlığında "yeni yolculukla bağı yok" notu.
- Başlık yeni tonda (kodla çizilmiş gece ormanı, "Vadi otuz yıldır bir şeyi unutuyor."); avokado sayacı ve eski çocuksu başlık yalnız arşivde.
- Eski metin taşıyan dosyaların birebir kopyası `yedek/2026-12-15_phase4_eski_metinler/` (yerel; git geçmişinde de var). Asıl dosyalar eski testler için yerinde.
- Testler: `metin` (yeni oyunun bütün metinlerinde yasak sözcük ve eski şaka satırı yok, menü düzeni) ve `statik` (yeni dünya kodu eski metin tablolarını kullanmaz).
- Eski testler (flow, mem, npc, rel, feas) emekliye ayrılmadı; eski oyun arşivde çalışmaya devam ediyor. Eski oyunun `newGame`'i artık yeni hikâye alanını (`hikaye`) da korur.
- Kalan adımlar (eski `Play`'in koddan kaldırılması, eski testlerin emekliye ayrılması): Phase 8, kullanıcı onayıyla.
