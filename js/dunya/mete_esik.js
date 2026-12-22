'use strict';
/* Yıldız Taşı: Mete'yle oynanan kısa bölüm "Ölülerin Eşiği" (sağlamlaştırma 4b; NARRATIVE > 4: Mete'nin kişisel katmanı "Tosun Dede'nin Eşiği").
   Tosun Dede Göko'ya "arkadaşın da duyuyor; benim soyumdan" dedikten sonra, Tosun'un Eşiği'ne bir sonraki girişte Mete telsizle ayrılır ve bölüm başlar.
   Mete eşiğin altındaki eski Bekçi geçidinde yürür; karanlıkta ölülerin sesleri ona adlarıyla seslenir. Mete ilk kez yüksek sesle kabul eder: "Duyuyorum."
   Sonunda bir Tarikat mumcusu bekler: "Nur Ana sesleri susturur. Bir parça getirirsen köy de doyar." Mete'nin kararı (oyuncu Mete olarak verir):
   dinle (sesler unutulmasın; Tarikat'tan uzaklaşır) · sustur (mumu alır; Tarikat'a yaklaşır, kırılma artar) · Göko'ya sor (güvene bağlı).
   Göko bunu bilmez: sonra sezer (mum kokusu, susan telsiz, Mete'nin bir sözü). Sayılar HIKAYE_AYAR.meteEsik. */
HIKAYE_AYAR.meteEsik = { dinle: { rupt: -12, tarikat: -6 }, sustur: { rupt: 15, tarikat: 10 }, sorGuven: 50, sorRupt: -5, sorRuptDusuk: 6 };
ORMAN.odalar.magara_mete_esik = {
  ad: 'Ölülerin Eşiği', bolgeAdi: 'Yankı Mağaraları', magara: true, x: 220, y: 110, w: 44, h: 16, karanlik: 0.78, malzeme: 'kaya', sis: 0.2, ic: true, giris: [3, 12], gizli: true,
  kimlik: { magara: 'esik' },
  harita: [
    '############################################',
    '#..##.###..##..###.##..###..###.##..###.##.#',
    '#.......#.....##.......#........#..........#',
    '#..........................................#',
    '#..........................................#',
    '#..........................................#',
    '#........................=====.............#',
    '#.....................................====.#',
    '#..............====........................#',
    '#..........................................#',
    '#..........................................#',
    '#.........................#................#',
    '#..P.....1..........2....##.......3......X.#',
    '##########......########################..##',
    '##########^^^^^^##########################.#',
    '############################################',
  ],
  dekor: [['olu', 8, 12], ['olu', 13, 7], ['olu', 19, 12], ['olu', 29, 5], ['olu', 35, 12], ['kandil', 22, 3], ['ay', 33, 1, 11], ['kor', 5, 12]],
  notlar: {
    1: 'Duvarda otuz çentik, biri yarım. Biri saymayı bırakmış ya da saymaya yetişememiş.',
    2: 'Bir kadının sesi Mete\'nin adını söylüyor. Anneannesinin sesi değil; ama o atkıyı tanıyor.',
    3: 'Geçidin sonunda bir mum yanıyor. Mumun yanında soluk cübbeli biri, bekliyor.',
  },
  dusman: [['madenci', 16, 12], ['yarasa', 22, 3], ['madenci', 31, 12], ['yarasa', 27, 3]],
  ilk: [['mete', 'Sesler buradan geliyor. Hep buradan geliyormuş.']],
};
Object.assign(ORMAN.kisaBolumler, {
  mete_esik: { kim: 'mete', oda: 'magara_mete_esik', ad: 'Mete · Ölülerin Eşiği',
    giris: [['mete', 'Göko. Tosun Dede\'nin eşiğinin altında bir geçit var. Beni çağırıyorlar.'], ['goko', 'Kim çağırıyor?'], ['mete', 'Bilmiyorum dersem yalan olur. Biraz sende kal.']],
    cikis: [['mete', 'Geçidin sonuna kadar gittim. Kimse yoktu.'], ['not', 'Mete\'nin sesi telsizde kısa ve düz. Bir şeyi anlatmıyor.']] },
});
ORMAN.konusmaci.mumcu = ORMAN.konusmaci.mumcu || ['Mumcu', '#e8c890'];
/* ölülerin sesleri: Mete geçidi yürüdükçe (telsiz kanalı değil; yalnız Mete duyar) */
HIKAYE_VERI.tepki.push(
  { id: 'esik_ses_1', kanal: 'telsiz', tetik: 'olay:esik_ses_1', kosul: [], satirlar: [['ad', 'Mete. Saymayı biz bıraktık. Sen sürdür.']] },
  { id: 'esik_ses_2', kanal: 'telsiz', tetik: 'olay:esik_ses_2', kosul: [], satirlar: [['ad', 'Atkın dedenin. Deden bizi gömdü. Adımız Nazlı.'], ['mete', 'Duyuyorum. Duyuyorum, tamam.']] },
);
const MeteEsik = {
  /* bölümün başlaması: Tosun anlattıktan sonra eşiğe girişte (Mete ekipteyse, bir kez) */
  basla(D) {
    if (D.aktif.id !== 'magara_tosun' || D.kisa || !D.d || D.d.state.gorulen.mete_esik || Sahne.aktif || Secenek.aktif || D.yazi) return;
    if (!Anlati.oldu('tosun_anlatti') || !Dunya.arkadasVar('mete') || Anlati.oldu('mete_esik_cagri')) return;
    Anlati.olay('mete_esik_cagri'); D.kisaBasla('mete_esik');
  },
  /* geçidin sonunda Tarikat'ın teklifi; karar Mete'nin */
  adim(D) {
    this.basla(D);
    const K = D.kisa; if (!K || K.id !== 'mete_esik' || Anlati.oldu('mete_esik_karar') || Sahne.aktif || Secenek.aktif || D.yazi) return;
    if (D.aktif.id !== 'magara_mete_esik') return;
    if (D.p.x > 9 * TS) Anlati.olay('esik_ses_1'); if (D.p.x > 19 * TS) Anlati.olay('esik_ses_2');            // sesler yürüdükçe
    if (D.p.x < 33 * TS) return;
    Anlati.olay('mete_esik_karar');
    const A = HIKAYE_AYAR.meteEsik, guven = Anlati.kosul(`iliski:bag:goko-mete.guven>=${A.sorGuven}`);
    Sahne.baslat([{ soyle: [['mumcu', 'Mete. Seni bekliyorduk. Sesleri biz de duyuyoruz; seni rahatsız ediyorlar.'], ['mete', 'Rahatsız etmiyorlar. Adlarını söylüyorlar.'],
        ['mumcu', 'Nur Ana onları susturur. Sen de uyursun, köy de doyar. Yalnız bir parça getirmen yeter. Sırası gelince.'], ['mete', '...Duyuyorum onları. Bunu ilk kez yüksek sesle söylüyorum.']] },
      { sor: { soru: ['mumcu', 'Mumu alacak mısın?'], secenekler: [
        { metin: 'Hayır. Onları duymak istiyorum. Unutulmasınlar.', secim: ['mete_esik', 'dinle', 'Mete Tarikat\'ın mumunu almadı; sesleri dinlemeyi seçti.'],
          satirlar: [['mete', 'Otuz kişi. Adlarını ben taşırım.'], ['mumcu', 'Taşıyamazsın. Göreceksin.'], ['not', 'Mumcu mumu üfledi ve karanlığa çekildi.']] },
        { metin: 'Sustur onları. Ne istiyorsan.', secim: ['mete_esik', 'sustur', 'Mete Tarikat\'ın mumunu aldı.'],
          satirlar: [['not', 'Mete mumu avucuna aldı. Sesler bir anda kısıldı; geriye uzak bir uğultu kaldı.'], ['mete', 'Sessizlik. Böyle mi oluyormuş.'], ['mumcu', 'Sırası gelince seni bulacağız.']] },
        { metin: 'Göko\'ya sormam lazım.', secim: ['mete_esik', 'sor', 'Mete karar vermeden önce Göko\'ya sormak istedi.'],
          satirlar: guven ? [['mete', 'Göko sorardı. Ben de soracağım.'], ['mumcu', 'Arkadaşın sana sesleri susturmayı öğretebilir mi?'], ['mete', 'Hayır. Ama yanımda durur.']]
            : [['mete', 'Göko... Göko şimdi başka şeylerle meşgul.'], ['mumcu', 'Bekleriz. Biz hep bekleriz.'], ['not', 'Mumcu mumu Mete\'nin çantasına bıraktı. Mete itmedi.']] },
      ] } }]);
  },
};
Object.assign(HIKAYE_VERI.etki, {
  'secim:mete_esik=dinle': { rupt: { mete: HIKAYE_AYAR.meteEsik.dinle.rupt }, fac: { tarikat: HIKAYE_AYAR.meteEsik.dinle.tarikat, meclis: 3 } },
  'secim:mete_esik=sustur': { rupt: { mete: HIKAYE_AYAR.meteEsik.sustur.rupt }, fac: { tarikat: HIKAYE_AYAR.meteEsik.sustur.tarikat } },
  'secim:mete_esik=sor': { rupt: { mete: HIKAYE_AYAR.meteEsik.sorRupt } },
});
/* Göko sonra sezer: kamp ve telsiz (Göko'nun bilmediği bir karar; yalnız işaretler) */
HIKAYE_VERI.tepki.push(
  { id: 'p2_mete_mum', kanal: 'kamp', kim: 'mete', oda: 'magara_avlu', oncelik: 7, gerek: ['secim:mete_esik=sustur'], kosul: ['ekip:mete'], grup: 'p2_mete_esik_iz',
    satirlar: [['not', 'Mete\'nin atkısında mum kokusu var. Mağarada mum yanmıyor.'], ['goko', 'Mete. Eşiğin altında ne oldu?'], ['mete', 'Hiç. Sessizdi.'], ['mete', 'İlk kez sessizdi, Göko.']] },
  { id: 'p2_mete_dinle', kanal: 'kamp', kim: 'mete', oda: 'magara_avlu', oncelik: 7, gerek: ['secim:mete_esik=dinle'], kosul: ['ekip:mete'], grup: 'p2_mete_esik_iz',
    satirlar: [['mete', 'Eşiğin altında birileri bana mum uzattı. Almadım.'], ['goko', 'Kimdi?'], ['mete', 'Önemi yok. Önemli olan, almadım.']] },
  { id: 'p2_mete_sor', kanal: 'kamp', kim: 'mete', oda: 'magara_avlu', oncelik: 7, gerek: ['secim:mete_esik=sor'], kosul: ['ekip:mete'], grup: 'p2_mete_esik_iz',
    satirlar: [['mete', 'Sana bir şey soracaktım, Göko. Sesleri susturmak isteseydim... yanlış mı olurdu?'], ['goko', 'Neden soruyorsun?'], ['mete', 'Biri teklif etti. Henüz cevap vermedim.']] },
);
