# Yıldız Taşı

## Yeniden tasarım (2026-12-14'ten itibaren)

- Ana yönerge: `docs/YILDIZ_TASI_DIRECTIVE.md`. Eski kararlarla çelişirse yönerge geçerli. Durum panosu: `docs/PROGRESS.md`.
- Dal kuralı: bütün iş `yeniden-tasarim` dalında. `main` yayındaki oyundur (GitHub Pages); kullanıcı onayı olmadan `main`'e birleştirme ya da push yok. Geri dönüş noktası: `pre-redesign` etiketi.
- Onay kapısı: her aşamanın (Phase 0-9) sonunda dur, kullanıcı onayını bekle. Phase 1 belgeleri onaylanmadan oyun koduna dokunma. Kullanıcıya ait kararlarda (hikâye, karakter akıbeti, içerik silme, sanat stili, kayıt uyumu) 2-3 seçenek ve önerini sun.
- Dil: oyun içi bütün metinler Türkçe; proje belgeleri Türkçe.
- Silinmeyecek karakterler: Göko, Eftu, Mete, Eşref, Tolga Hoca, Mert (açık gerekçe ve onay olmadan).
- Oturum protokolü: başta `CLAUDE.md`, `docs/GELISTIRME_GUNLUGU.md`, `docs/OYUN_PLANI.md`, `docs/PROGRESS.md` ve yönergenin ilgili bölümlerini oku. Sonda günlüğe oturum raporunu ekle (yapılan, değişen dosyalar, sistemler, testler, bilinen hatalar, doğrulanmayanlar, kalanlar, sıradaki adım), "Sıradaki adım"ı güncelle, kullanıcıya özetle.
- Yedek: büyük değişiklikten önce `yedek/<tarih>_<aşama>/`; doğrulanmış her adımdan sonra açık mesajlı commit; kayıt biçimine dokunmadan önce kayıt yedeği.
- Çalıştırma: `index.html`'i tarayıcıda aç (derleme yok). Yeni dünya prototipi: ana menü > Fısıltı Ormanı (prototip) ya da `index.html#orman` (kod `js/dunya/`, eski kısım sisteminden ayrı).
- Test: tek komut `node test/run.mjs` (başsız Edge; rapor ve ekran görüntüleri `test/cikti/`; çıkış kodu 0 = geçti). Ayrıntı: dosyanın başındaki açıklama.
  Elle: `test/*.js` tarayıcıda oyun sayfasına yüklenir. Önce `Game.instant = true; Game.trans = null;`. Fonksiyonlar: `fullFlow(0-3, 'random'|'first'|'last')`, `memTests()`, `npcTests()`, `relTests()`, `feasible(kısım, baş, son)`, `simAll()`. Bu makinede Chrome yok; başsız Edge + CDP koşucusu kullanılır (bkz. `docs/PROJECT_AUDIT.md` > 2).
- Üretim araçları (`pixellab`, `elevenlabs`): yalnız ücretsiz hak var (pixellab ~40 üretim toplam, elevenlabs ayda 10.000 kredi); para ödenmeyecek. Asıl yöntem kodla piksel çizim ve kodla ses (Web Audio); araçlar yalnız kilit parçalar için. Her üretimden önce ne, kaç adet ve kalan haktan ne kadar gideceğini söyle, onay bekle. Kodla çizimde çocuksu görünümden kaçın: sınırlı karanlık palet, güçlü ışık-gölge, dithering, atmosfer.
