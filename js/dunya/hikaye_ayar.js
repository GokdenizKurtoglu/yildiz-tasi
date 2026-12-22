'use strict';
/* Yıldız Taşı: Phase 4 ayarları (anlatı ve dünya sistemleri). Bütün sayılar burada; sistem kodu bunları okur.
   Phase 3'ün HİS değerleri bu dosyada DEĞİL, kendi tablolarındadır ve Phase 4 kodu onlara bağlanmaz (test: statik tarama):
     hareket, kahramanlar, vuruş, mermi, araç, düşman, can ve iyileşme → HIS_AYAR, SALDIRI, MERMI, ARAC, DUSMAN (js/dunya/his_ayar.js)
     odaların düşman listeleri → js/dunya/orman.js
     efsun      → EFSUN                           (js/dunya/efsun.js)
     tuşlar     → KEYMAP                          (js/engine.js)
     fener yağı → YAG_MAX, YAG_HIZ                (js/dunya/dunya.js)
   Bu değerler değişirse Phase 4 sistemleri etkilenmez. */
const HIKAYE_AYAR = {
  /* ilişki boyutları (GDD > 9): Güven, Korku, Borç; -100..100 */
  iliski: {
    boyutlar: ['guven', 'korku', 'borc'], min: -100, max: 100,
    // tavır eşikleri: hangi diyalog setinin, fiyatın, yardımın açılacağı
    dost: 40, dusman: -40, korkar: 40, borclu: 30,
  },
  /* kırılma (NARRATIVE > 3.5): 0..100, gizli. Bant = davranış işareti (bar yok). Etkin değer = kırılma − bağ katkısı. */
  kirilma: {
    bantlar: [[80, 'esik'], [60, 'kirik'], [30, 'catlak'], [0, 'sadik']],
    bagBolen: 5,             // liderle bağın güveni / 5 kadar kırılmayı bastırır (en çok 15)
    bagTavan: 15,
    ihanetEsigi: 70,         // pencerede etkin kırılma bunun üstündeyse ihanet eder
    baslangic: { mete: 30 }, // sağlamlaştırma 4d: Mete Uzun Kış'ın açlığıyla büyüdü (simülasyonla: rastgele oyuncunun ~1/3'ü 3. perdede ihanet eder)
    ciftAjanEsigi: 50,       // çift ajan: altındaysa oyuncunun lehine, üstündeyse gerçekten taraf değiştirir
    dertCozumu: -45,         // arkadaşın derdini çözmek
    donusBagTavani: 20,      // dönen arkadaşın liderle güveni bu tavanın üstüne çıkamaz (kalıcı)
    sustuguSure: 900,        // esikteki arkadaş telsize cevap vermez; kırık banttaki geç cevap (kare)
    gecCevap: 90,
  },
  /* kırılma dengesi (sağlamlaştırma 4d; test/kirilma_sim.js): 3. perdenin Mete'ye baskıları ve simülasyonun varsayımları.
     perde3: penceresi açılmadan önce yaşanan sahnelerin kırılmaya etkisi (Tarikat sofrası, Gece'nin sisi köyü yutmuş). */
  kirilmaSim: { rastgeleAclik: 0.6, rastgeleDoyurma: 0.2, perde3: [['tarikat_sofrasi', 14], ['sis_koyu_yuttu', 12]] },
  /* grup itibarı (-100..100) ve etkileri (WORLD > 3.1, GDD > 10) */
  itibar: {
    gruplar: ['saray', 'tarikat', 'bekciler', 'meclis', 'iyeler'],
    dukkanKapali: -30,       // bunun altında grubun satıcısı satmaz
    kapiAcik: 15,            // grup kapısı itibarla açılır
    muttefik: 40,            // boss dövüşünde müttefik, son hesabında ittifak
    dusman: -40,             // nöbetçiler saldırır, yol zorlaşır
    fiyatAdim: 0.004,        // itibar başına fiyat değişimi (100 itibar → ×0,6; -100 → ×1,4)
    rusvet: 25,              // grup kapısında rüşvet (akçe)
  },
  /* ekonomi (GDD > 10; NARRATIVE > 3.4). Akçe para birimi; fener yağı para DEĞİL (şişe olarak taşınır, verilir, yakılır). */
  ekonomi: {
    baslangicAkce: 12,
    yagSiseTaban: 14,        // bir şişe fener yağının taban fiyatı (akçe)
    yagSiseYakit: 45,        // bir şişe fenere boşaltılınca (yakıt 0..100)
    yagGucCarpani: 0.35,     // Saray'ın gücü (0..4 parça + etkiler) başına yağ fiyatı artışı
    yagStokTaban: 4,         // Saray güçlendikçe satıcıların yağ stoğu azalır
    barutTaban: 5,
    iliskiIndirim: 0.003,    // satıcıyla güven başına indirim (100 güven → ×0,7)
    borcIndirim: 0.004,      // satıcının sana borcu başına indirim
    kanitYakma: 1,           // kanıt için uzun yakma: bir şişe
  },
  /* telsiz */
  telsiz: { bosluk: 2400 },
};
