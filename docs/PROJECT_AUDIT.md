# Yıldız Taşı: Proje Denetimi (Phase 0)

Tarih: 2026-12-14. Kapsam: yeniden tasarım yönergesinin (`docs/YILDIZ_TASI_DIRECTIVE.md`) Phase 0'ı. Bu oturumda oyun koduna dokunulmadı.
Ayrıntılı sistem dökümü `EXISTING_SYSTEMS.md`'de, riskler `TECHNICAL_RISKS.md`'de. Aşama takibi `PROGRESS.md`'de.

## 1. Proje klasörünün durumu ve yedek

Oturum başında yerel klasör (`C:\Users\elved\projeleri\yildiz-tasi`) **git deposu değildi** ve şunlar eksikti: `test/`, `README.md`,
`.gitignore`, `yedek/`. Belgeler (`GELISTIRME_GUNLUGU.md`, `OYUN_PLANI.md`, `NPC_LISTESI.md`) depodaki gibi kökte değil, `docs/` içindeydi.

GitHub deposu (`GokdenizKurtoglu/yildiz-tasi`) ile karşılaştırma (salt okunur klonla):

| Dal / etiket | Commit | İçerik |
|---|---|---|
| `origin/main` | `3479d38` | Yayındaki oyun (Oturum 10 sonu) |
| `origin/yeniden-tasarim` | `e3da9a5` | `main` + yönerge dosyası. Dal kullanıcı tarafından önceden açılmış |
| `pre-redesign` etiketi | yoktu | |

Yerel `js/*.js`, `index.html`, üç md belgesi ve yönerge, `origin/yeniden-tasarim` ile **satır sonları dışında birebir aynı**
(dosya dosya `diff --strip-trailing-cr` ile doğrulandı). Yani kaybolmuş ya da commit edilmemiş bir iş yok.

Bu oturumda yapılanlar:
1. **Dosya yedeği:** `yedek/2026-12-14_yeniden_tasarim_oncesi/` (index.html, js/, docs/, CLAUDE.local.md; 37 dosya). `yedek/` `.gitignore`'da.
2. **Yerel git kurulumu** (kullanıcının "push yok, silme yok" talimatından önce yapıldı; hiçbir dosya silinmedi, hiçbir şey gönderilmedi):
   - `git init`, `origin` uzak adresi, yerel `yeniden-tasarim` dalı `origin/yeniden-tasarim`'i izliyor. Çalışma dosyaları değişmedi.
   - Depodan geri yüklendi: `test/` (6 dosya), `README.md`, `.gitignore`.
   - Yerel etiket `pre-redesign` → `3479d38` (`origin/main`). **Henüz push edilmedi.**
   - Bu depo için commit kimliği GitHub "noreply" adresine ayarlandı (günlükteki kural).
3. **Commit atılmadı.** Git'in gördüğü durum: kökteki üç md "silinmiş", `docs/` altındakiler "yeni" (yani bir taşıma). Bunu commit etmek
   depoda kökteki dosyaların silinmesi anlamına geldiği için onaya bırakıldı.
4. Artifact yedeği (`3a35ce2b-…`, son sürüm `1797266264-b530`) var; bu oturumda yeniden yayınlanmadı (yazma kısıtı).

**Kullanıcı onayı gereken git adımları:** belgelerin `docs/` altına taşınmasının commit edilmesi (README'deki yolların da güncellenmesiyle),
`pre-redesign` etiketinin ve `yeniden-tasarim` dalının push edilmesi. Push için `gh auth login` gerekli (gh şu an giriş yapmamış).

## 2. Oyunu çalıştırma ve test etme (doğrulandı)

**Oynamak:** `index.html`'i tarayıcıda açmak yeterli (derleme yok, sunucu gerekmez; fontlar Google Fonts'tan gelir, ağ yoksa yedek fonta düşer).
Yayındaki sürüm: https://gokdenizkurtoglu.github.io/yildiz-tasi/ (`main` dalı).

**Otomatik testler:** `test/*.js` dosyaları oyuna yüklenmez; oyun sayfası açıkken tarayıcıda çalıştırılan betiklerdir.

| Betik | Fonksiyon | Ne yapar | Bu oturumdaki sonuç |
|---|---|---|---|
| `test/flow.js` | `fullFlow(karakter, 'random'\|'first'\|'last')` | Prologdan finale bütün akış, seçimlerle | 4 karakter × farklı strateji: hepsi `end`, adım 37, hata yok, kötü satır yok (923-989 satır, 25-40 seçim) |
| `test/memory.js` | `memTests()` | Hafıza senaryoları | 19/19 geçti |
| `test/npc.js` | `npcTests()` | NPC ve görevler | 25/25 geçti |
| `test/iliski.js` | `relTests()` | İlişki sistemi | 25/25 geçti |
| `test/feasible.js` | `feasible(kısım, başSütun, sonSütun)` | Zor bölümün düşmansız geçilebilirliği | 8 zor bölüm × 4 karakter: hepsi ✓ |
| `test/bot.js` | `sim(kısım, karakter)`, `simAll()` | Basit "sağa koş, zıpla" botu | Bilgi amaçlı: bulmaca ve boss kısımlarında takılıyor (beklenen; bot şalter, anahtar, boss çözmez) |

Önemli: `sim` ve `feasible` çağrılmadan önce `Game.instant = true; Game.trans = null;` yapılmalı, yoksa `startLevel()` geçiş efekti
yüzünden `Game.play` henüz `null` olur ve test hata verir (bu oturumda yaşandı; oyun hatası değil, test kurulumu).

**Bu makinede başsız tarayıcı ile test (yeni, doğrulandı):** Chrome yok, Microsoft Edge var. Node 24 ile Edge'i `--headless=new
--remote-debugging-port` açıp Chrome DevTools Protokolü üzerinden sayfayı yükleyen, `test/*.js`'i enjekte eden, sonuçları ve konsol
hatalarını toplayan, ekran görüntüsü alan bir koşucu yazıldı (bu oturumda geçici klasörde; kopyası `docs/test_kosucu_taslak.mjs`). Phase 2'de `test/run.mjs` olarak projeye
eklenmesi önerilir; böylece her oturumda tek komutla (`node test/run.mjs flow mem npc rel feas`) bütün testler çalışır.
Konsol hatası: 0. Ekran görüntüleri alındı (1-1 Bahçe Yolu, 2-2 Kristal Galeri).

**Elle oynanış testi bu oturumda yapılmadı** (bot ve senaryo testleri gerçek oyuncu hissinin yerini tutmaz).

## 3. Kullanılabilir araçlar ve yetenekler (doğrulanmış olanlar işaretli)

| Araç | Durum | Kullanım |
|---|---|---|
| Bash (Git Bash), PowerShell | ✓ kullanıldı | Dosya, git, betik |
| git 2.52 | ✓ | Dal, etiket, commit |
| GitHub CLI (gh) | kurulu, **giriş yok** | Push için `gh auth login` gerekir |
| Node 24, Python 3.14 | ✓ | Test koşucusu, betikle sprite/ses üretimi |
| Microsoft Edge (başsız, CDP) | ✓ kullanıldı | Gerçek tarayıcıda test, ekran görüntüsü |
| Alt ajanlar (Explore, Plan, genel amaçlı) | mevcut, **bu oturumda kullanılmadı** | Phase 1+: kod denetimi, referans araştırması, QA, belge incelemesi |
| WebSearch / web-fetch | mevcut, kullanılmadı | Phase 1 referans oyun analizi |
| `pixellab` MCP (görsel, ses efekti, müzik üretimi) | bağlı, **denenmedi**, ücretli | Kullanıcı onayıyla; çıktı kalitesi henüz doğrulanmadı |
| `elevenlabs` MCP (ses, müzik, seslendirme) | bağlı, **denenmedi**, ücretli | Kullanıcı onayıyla |
| Claude Artifacts | ✓ (salt okuma) | Mevcut artifact yedeği; görsel örnek sayfalar (Phase 1 sanat örneği) |
| Context7 | mevcut | Kütüphane belgesi (oyunda kütüphane yok, düşük önem) |
| Figma, Canva | bağlı | Gerekmiyor (sanat kodla ya da pixellab ile üretilecek) |

Not: yönerge gereği "görsel üretim aracı var" varsayımı yapılmıyor. pixellab ve elevenlabs bağlı ama ücretli ve doğrulanmamış;
kullanılmadan önce ne üretileceği ve kaç adet olduğu kullanıcıya sorulacak (CLAUDE.local.md kuralı).

## 4. Mimari özeti

- Saf HTML5 Canvas + JavaScript, kütüphane ve derleme yok. 31 betik, ~8.400 satır (testler hariç ~8.000).
- Dünya 320x180 tampona (16 px karo) çizilir; tuval 1280x720, oyun koordinatları 640x360; yazılar yüksek çözünürlükte.
- Sabit 60 adımlı döngü (`game.js` sonu, `requestAnimationFrame` + biriktirici).
- **Sahne makinesi:** `Game` nesnesi, `scene` alanı ve `u_<sahne>` / `d_<sahne>` çiftleri (title, story, select, shop, play, pov,
  ayarlar, kontrol, iliski…). Akış `FLOW` dizisi (38 adım: hikâye, kısım, dükkân).
- **Oynanış:** `Play` sınıfı (play.js) bir kısmı yönetir; `Level` 12 satır sabit yükseklikte harf ızgarası, `Player`, `Enemy` (engine.js).
- **Genişletme deseni:** sonraki dosyalar öncekinin yöntemini saklayıp sarar ("orijinali çağır + ekle") ya da `Object.assign` ile
  veri ekler. Yükleme sırası `index.html`'de ve kritik.

### Bağımlılık haritası (sarma zincirleri, yükleme sırasıyla)

```
Yükleme: sprites → sprites2 → sprites3 → data → story → levels → engine → play → combat → puzzles → boss → chapter3
         → chapter4 → game → ui → visuals → banter → dynamics → enemies → lore → decor → dialog → secim1 → secim2
         → heroes → memory → npc_data → npc → iliski_data → iliski → kontrol

Play.prototype.update      : play → visuals → dynamics → enemies → heroes → npc            (5 kat sarma)
Play.prototype.hitEnemy    : combat → chapter4 → dynamics → enemies
Play.prototype.initPuzzles : puzzles → boss → chapter3 → chapter4
Play.prototype.initCombat  : combat → banter → decor → npc
Play.prototype.draw        : play → visuals → dynamics → decor
Play.prototype.drawCombatUI: combat → ui → dynamics → npc
Play.prototype.defeat      : combat → boss → banter → npc
Game.u_story               : game → lore (sarar) → dialog (tamamen değiştirir; lore'un sarması devre dışı)
Game.titleItems            : game → ui → kontrol → iliski
DLG.pick                   : dialog → memory → iliski
Game.levelDone / buy / u_shop : game → memory
Veri yamaları              : chapter3/4, lore, secim1/2 → STORY, LEVELS, SPEAKERS, SPR, ART (ör. secim2 `delete STORY.gece.castAt`)
Metin yer tutucuları       : kontrol.js `UI.tokens` → bütün metinlerde {tus:…}
Kayıt                      : game.js `freshSave/loadSave/writeSave` ← memory (save.mem), npc (save.npc), iliski (save.rel), dialog (flags, bond, pov)
```

Veri ile motorun ayrıldığı iyi örnekler: `npc_data.js`/`npc.js`, `iliski_data.js`/`iliski.js`, `secim1-2.js`/`dialog.js`. Harita, düşman,
silah ve boss mantığı ise veriyle iç içe ve bölüm dosyalarına (chapter3/4) dağılmış.

## 5. Özellik envanteri ve karar önerisi

Karar türleri: **Koru** (olduğu gibi), **Yeniden tasarla** (altyapı kalır, işlev/sunum değişir), **Değiştir** (yeni sistem yerini alır),
**Genişlet** (korunur ve büyütülür), **Bırak**. Bunlar öneri; Phase 1 belgeleriyle kesinleşir.

| Özellik | Öneri | Gerekçe |
|---|---|---|
| Canvas motoru, sabit adım döngüsü, girdi, iki tuş düzeni, dokunmatik | Koru | Sağlam, testli |
| Yazı/diyalog arayüzü (ui.js: net yazı, panel, sayfalama, sesler, Ayarlar) | Koru, görseli yeniden tasarla | Teknik olarak iyi; renk ve çerçeve yeni sanat yönüne uymalı |
| Diyalog seçim motoru (dialog.js) | Koru + genişlet | Seçim, koşul, bayrak, hub, bakış açısı, iç ses zaten var; NARRATIVE için temel |
| Hafıza (memory.js) | Koru + genişlet | Yönergedeki "narrative memory"nin büyük kısmı hazır; bölge, rota, NPC hayatta kalma alanları eklenmeli |
| NPC kaydı (npc_data.js, npc.js) | Koru + genişlet | Yönergenin istediği merkezi, düzenlenebilir NPC veritabanı zaten bu |
| NPC ilişki sistemi (iliski*.js) | Yeniden tasarla | Tek eksenli 0-100 puan; yönerge güven/korku/borç gibi boyutlar ve kalıcı bozulma istiyor |
| Kahraman çizici (heroes.js), renkli dış çizgi, pozlar | Koru, paleti yeniden tasarla | Teknik kalite iyi; görünüm çocuksu, yeni sanat yönüyle değişecek |
| Kısım/bölüm haritaları (levels.js, 12 satır şerit) | Değiştir | Bağlantılı, dikey keşif dünyası istenen yapı; mevcut format buna izin vermiyor (bkz. TECHNICAL_RISKS R1) |
| `FLOW` doğrusal akışı | Değiştir | Bağlantılı dünyada dünya durumu + bayraklarla ilerleme; eski kayıtlar için göç gerekir |
| Kısımlar menüsü (bölüm tekrar oynama) | Yeniden tasarla | Hızlı yolculuk / bölge seçimine dönüşebilir |
| 4 kahraman ve X yetenekleri | Yeniden tasarla | Karakter sistemi önerisi Phase 1'de (değiştirme mi, parti mi) |
| 6 silah | Değiştir (kullanıcı kararı, Phase 0 onayı) | Şakacı silahlar yeni tona uymuyor. Yeni silahlar, sayıları ve silah sisteminin (değiştirme, menzil, depo/dolum, yönlü saldırı) korunup korunmayacağı Phase 1'de seçeneklerle belirlenecek. Altyapı (silah türleri: yakın, seri atış, fırlatma, bumerang, ışın) yeni silahlarda yeniden kullanılabilir |
| Kombo, kritik, sersemletme, aşağı vuruş, yönlü saldırı | Koru, gözden geçir | Combat tasarımı Phase 1/3'te |
| Düşmanlar (19 tür) | Genişlet + yeniden tasarla | Davranış çekirdeği planı (Oturum 8) yönergeyle uyumlu |
| Boss'lar (Çavuş Duman 2-3, Rüzgâr Kardeşler 3-3, Kont Pus 4-3; günlükte "4 boss" geçiyor, kodda 3 boss kaydı var) | Yeniden tasarla | Çok evreli, sonuçlu, bazısı öldürmeden yenilen |
| Bulmacalar (şalter, sandık, anahtar, ışık) | Koru + genişlet | Keşif kapıları için temel parçalar |
| Mağara karanlığı ve ışık | Yeniden tasarla | Şu an karanlık hissettirmiyor (ışık yarıçapı büyük); yeni atmosferin anahtarı |
| Telsiz atışmaları (banter.js), QUIPS | Yeniden tasarla | Ton: daha az sürekli şaka; bayraklara duyarlı |
| Hikâye sahneleri (24), seçimler (23 nokta) | Yeniden yaz (motor korunur) | Yeni anlatı yönüne göre; Phase 1'de kullanıcıyla |
| Tolga Hoca'nın Tezgâhı (5 ürün) | Genişlet | Kalır, tek dükkân olmaktan çıkar |
| Avokado ekonomisi | Yeniden tasarla | Para birimi kalabilir; adı ve tonu yeni yöne göre değerlendirilmeli (kullanıcı kararı) |
| Ses ve müzik (osilatörle üretim) | Genişlet | Kodla üretim çalışıyor; bölge ortam sesleri eklenebilir |
| Kayıt (`yildiz-tasi-v2`, tek yuva, sürümsüz) | Yeniden tasarla | Sürüm alanı ve göç fonksiyonu şart (R3) |
| Görsel efektler (geçiş, sinema çubukları, ortam parçacıkları) | Koru, ayarla | Altyapı iyi |
| Ana menü (gökyüzünde uçan Kont Pus, dalgalanan başlık) | Yeniden tasarla | Yeni kimliğe göre |

## 6. Eski kararların ve yol haritası maddelerinin akıbeti

Kullanıcının 2026-12-14 kararıyla bu yönerge geçerli; çelişen eski kararlar geçersiz. Yönergenin değinmediği eski kararlar ve maddeler:

| Eski karar / madde | Öneri | Not |
|---|---|---|
| C silahları ile X kişisel yeteneklerinin bağımsızlığı (silahlar herkese açık) | Koru | Yönergeyle çelişmiyor; karakter sistemi önerisinde gözden geçirilecek |
| Eşref'in mucit kimliğini artırma; X = icatlar (geçici platform, uzak şalter) | Yeniden tasarla | Yönergedeki "uzak mekanizma Eşref'i gerektirir" kapısıyla birebir örtüşüyor |
| İtme-çekme mekaniği | Koru (yeni dünyada) | Keşif bulmacası ve ağır blok kapıları için |
| "Her chapter en az 4 dakika" | Bırak | Yönerge açıkça kaldırdı |
| Sataşma ve komedi artacak | Bırak | Yeni ton: mizah var ama kasıtlı ve ölçülü |
| Mevcut hikâye ve Kont Pus finali korunur | Yeniden tasarla | Bölüm 5'e göre yeniden yorumlanabilir; Phase 1'de kullanıcıya sorulacak |
| Eski kayıtlar silinmez | Koru | Yönerge Bölüm 28 ile aynı |
| Test edilmemiş özellik hazır diye raporlanmaz; menüdeki her buton çalışır | Koru | Yönergeyle aynı |
| Argo serbest, küfür yok | Koru (Phase 1'de teyit) | Ton sınırı sorusu |
| 4 kahraman yakın arkadaş | Yeniden tasarla | Yönerge daha karmaşık ilişkiler istiyor (anlaşmazlık olabilir); kullanıcıya sorulacak |
| Mert: Avokado Kamyoneti şoförü | Koru, rolü derinleştir | Yönerge: bağımsız ve anlamlı rol |
| Kontrol düzenleri (ok+ZXCV, WASD+JKLU), ↑ zıplamaz | Koru | |
| Fare desteği (ileride) | Ertele (nice-to-have) | |
| Yol haritası v3, aşama 3b (yetenek efektleri, düşman kareleri) | Yeniden tasarla | Yeni sanat yönüyle Phase 3/6 |
| Aşama 4 ortam ve atmosfer, mağaranın gerçekten karanlık olması | Koru (öncelikli) | Yeni atmosferin çekirdeği |
| Aşama 5 silah dengesi ve yükseltme | Koru | Phase 3 + 7 |
| Aşama 6 seçim sonuçları altyapısı, seçim geçmişi ekranı | Koru | Phase 4 |
| Aşama 7 oyun içi diyaloglar, bayrağa duyarlı telsiz | Koru | Phase 4 |
| Aşama 8 yeni platform alanları (kısım başına) | Değiştir | Bağlantılı bölgelerle değişti |
| Aşama 9 düşman/boss, 10 ses, 11 test | Koru | Phase 3, 6, 8 |
| Sıradaki adım: komik NPC görevleri | Yeniden tasarla | Görevler yeni tona göre (Bölüm 20) |
| Sıradaki adım: yeni marketler, indirim | Koru | Bölüm 21 |
| Düşman ekosistemi planı (kişilik, fark etme, alarm, bölgeye özel türler) | Koru, uyarla | Bölüm 13 ile uyumlu; tür adları yeni bölgelere göre |
| Koleksiyon, kostüm, başarım, derece; modlar, mini oyunlar | Ertele | Replayability tasarımında değerlendirilecek; mini oyunlar büyük olasılıkla bırakılır |
| Ana menü maddeleri (Karakterler, Koleksiyon, Başarımlar, Mini Oyunlar) | Ertele | Yeni yapıya göre |
| Seçim fikirleri: bayrağa duyarlı telsiz, onay bonusu, 2. oynanış özeti, sahne tekrar | Koru (Phase 4/7) | |
