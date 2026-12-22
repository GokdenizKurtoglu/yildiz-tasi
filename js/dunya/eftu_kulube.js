'use strict';
/* Yıldız Taşı: Eftu'yla oynanan kısa bölüm "Kulübenin Altı" ve paketin dördünün önünde açığa çıkması (Phase 5.3 > 5c-1; NARRATIVE > 4: Eftu'nun kırılma anı).
   Göko Gece'nin Kulübesi'ne ilk varınca Eftu telsizde "bana bir dakika ver" der ve kulübenin altındaki depoya önden girer. Kendi taşıdığı paketin izini sürer:
     1) boş mavi kutular ve mühür · 2) kendi bağcık düğümüyle bağlı ambalaj · 3) Gece'nin defteri: "Kız sormadı. Sormadığı için onu seçtim."
   Eftu'nun kararı (oyuncu Eftu olarak verir): Göko'ya söyle / defterin yaprağını yırt, sakla.
   Sonra kulübede yüzleşme (ambalajın başında, 'k'): Eftu'nun kararı × 1. perdedeki sandık cevabı × 2. perde seçimleri. Göko'nun cevabı güveni ve kırılmayı oynatır.
   Eftu ekipte değilse Göko ambalajı tek başına bulur. Sayılar HIKAYE_AYAR.eftuPaket. */
HIKAYE_AYAR.eftuPaket = { soyle: -12, sakla: 10, sure: 720,
  cevap: { bagisla: { rupt: { eftu: -18, mete: 5 }, bag: { eftu: 10, mete: -6 } }, yargila: { rupt: { eftu: 12, mete: -3 }, bag: { eftu: -12, mete: 5 } }, ustlen: { rupt: { eftu: -14, mete: 3, esref: 3 }, bag: { eftu: 12, mete: -4, esref: -4 } },
    senet: { rupt: { eftu: 8, mete: 4 }, bag: { eftu: -20, mete: -4 } }, sus: { rupt: { eftu: 6, mete: 2 }, bag: { eftu: -4 } } },
  bildigi: { mete: -6, esref: -4 } };                                   // Göko biliyordu ve söylemedi
ORMAN.odalar.fener_eftu = {
  ad: 'Kulübenin Altı', bolgeAdi: 'Fener Burnu', fener: true, x: 270, y: 110, w: 50, h: 16, karanlik: 0.34, malzeme: 'odun', sis: 0.05, ic: true, giris: [3, 12], gizli: true, su: null,
  kimlik: { fener: 'kulube' },
  harita: [
    '##################################################',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#................................................#',
    '#..............=====.............=====...........#',
    '#................................................#',
    '#........................====....................#',
    '#.......====.........................====........#',
    '#.............##.............##..................#',
    '#.............##.............##..................#',
    '#..P.....1....##......2......##.........3.....X..#',
    '##################################################',
    '##################################################',
    '##################################################',
  ],
  dekor: [['kandil', 6, 8], ['kandil', 17, 5], ['kandil', 27, 7], ['kandil', 39, 8], ['raf', 9, 8], ['raf', 34, 5], ['fici', 12, 12], ['fici', 32, 12], ['masa', 39, 12], ['ocakTas', 44, 12]],
  notlar: {
    1: 'Boş mavi kutular, hepsi aynı boyda. Mühür dört köşeli bir yıldız. Eftu bu mührü bir kez avucunda taşımıştı.',
    2: 'Bir ambalaj, katlanıp saklanmış. İpi denizci düğümü değil: iki kez dolanmış bir bağcık düğümü. Eftu\'nun düğümü.',
    3: 'Bir defter. Şenlikten bir gün önce: "Kız hızlı. Kardeşi Saray\'da, borcu var. Pakette ne olduğunu sormadı. Sormadığı için onu seçtim."',
  },
  dusman: [['muhafiz', 18, 12, -1], ['muhafiz', 34, 12, -1]],
  ilk: [['eftu', 'Saray\'ın adamları benden önce gelmiş. İki kişi. Onlar da onu arıyor.']],
};
Object.assign(ORMAN.kisaBolumler, {
  eftu_kulube: { kim: 'eftu', oda: 'fener_eftu', ad: 'Eftu · Kulübenin Altı',
    giris: [['eftu', 'Göko, dur. İçeri girme. Bana on dakika ver.'], ['goko', 'Neden?'], ['eftu', 'Çünkü bu kulübenin kokusunu tanıyorum.']],
    cikis: [['eftu', 'Kapı açık. Gelin. Hepiniz.']] },
});
Object.assign(ORMAN.konusmaci, { eftu_ic: ['Eftu', '#c9a06a'] });

const EftuKulube = {
  /* Göko'nun kulübeye ilk girişi: Eftu ekipteyse bölüm başlar (bir kez) */
  basla(D) {
    if (D.aktif.id !== 'fener_kulube' || D.kisa || D.p.kim !== 'goko' || Sahne.aktif || Secenek.aktif || D.yazi || Anlati.oldu('eftu_kulube_cagri') || !D.p.onGround) return;
    Anlati.olay('eftu_kulube_cagri');
    if (Dunya.arkadasVar('eftu')) D.kisaBasla('eftu_kulube');
  },
  /* defter okununca Eftu'nun kararı */
  adim(D) {
    this.basla(D);
    const K = D.kisa; if (!K || K.id !== 'eftu_kulube' || Anlati.oldu('eftu_paket_karar') || Sahne.aktif || Secenek.aktif || D.yazi || !Anlati.oldu('not_fener_eftu_3')) return;
    Anlati.olay('eftu_paket_karar');
    const ece = Anlati.kosul('secim:p2_eftu_ece=soz') ? ['eftu', 'Göko söz vermişti. "Birlikte çıkarırız." Bunu okuyunca da der mi?'] : ['eftu', 'Ece için dedim. Hep Ece için dedim.'];
    Sahne.baslat([{ soyle: [['eftu', '"Sormadığı için." Demek hepsi bu.'], ['eftu', 'On dört akçe. Bir gece. Sabahına taş kırıldı.'], ece, ['not', 'Yukarıda ayak sesleri. Üç kişi. Üçünü de yürüyüşünden tanıyor.']] },
      { sor: { soru: ['eftu', 'Bu sayfayla ne yapacağım?'], secenekler: [
        { metin: 'Masada bırak. Onlara ben söyleyeceğim.', secim: ['eftu_paket', 'soyle', 'Eftu paketi kendi ağzıyla anlatmaya karar verdi.'], satirlar: [['eftu', 'Koşmayacağım. Bir kez olsun.'], ['not', 'Eftu defteri açık bıraktı ve lambayı yanına çekti.']] },
        { metin: 'Yırt. Yalnız adamın adını söylerim.', secim: ['eftu_paket', 'sakla', 'Eftu defterin yaprağını yırtıp sakladı.'], satirlar: [['not', 'Yaprak sessizce yırtıldı. Eftu onu katladı, katladı; sonunda avucunda hiçbir şey yokmuş gibi oldu.'], ['eftu', 'Sonra söylerim. Ece çıkınca.']] },
      ] } }]);
  },
  /* ambalajın istemi ve yüzleşme */
  istem() { return Anlati.oldu('secim:eftu_yuzles') || Anlati.oldu('paket_yalniz') ? null : 'mavi ambalaj'; },
  yuzlesme(D) {
    if (Anlati.oldu('secim:eftu_yuzles') || Anlati.oldu('paket_yalniz')) return;
    Anlati.h.kanit.gece_defteri = true; Anlati.olay('paket_ambalaj');
    const var_ = k => Dunya.arkadasVar(k), kos = k => Anlati.kosul(k);
    if (!var_('eftu')) {                                                        // Eftu yok: gerçek yine bulunur, kimse cevap vermez
      Anlati.olay('paket_yalniz');
      D.soyle([['not', 'Masada mavi bir ambalaj. Düğümünü tanıyorsun: Eftu\'nun bağcık düğümü.'], ['not', 'Yanında Gece\'nin defteri: "Kız sormadı. Sormadığı için onu seçtim."'], ['goko', 'Eftu. Bunu bana neden söylemedin?'], ['not', 'Telsizde cızırtı. Bu soruya cevap verecek kimse yok.']]); D.kaydet(); return;
    }
    const soyledi = kos('secim:eftu_paket=soyle'), o = D.aktif, gx = t => o.x * TS + t * TS + 3, gy = (o.y + 13) * TS - 30, S = [];
    const kim = [['eftu', 17, 1], ['mete', 13, 1], ['esref', 11.5, 1]].filter(([k]) => var_(k));
    for (const [k, t, f] of kim) S.push({ aktor: { kim: k, gx: gx(t), gy, face: f } });
    S.push({ fn: () => { D.p.x = 19 * TS; D.p.face = -1; if (typeof Ses === 'object' && Ses.tema) Ses.tema('duman'); } }, { bekle: 30 });
    // 1) nasıl açığa çıktı
    S.push({ soyle: soyledi
      ? [['not', 'Masada mavi bir ambalaj, yanında açık bir defter. Lamba ikisinin üstüne çekilmiş.'], ['eftu', 'Elleme. Ben anlatacağım. Sözümü kesmeyin.'], ['eftu', 'Şenlikten bir gün önce. Pelerinli bir adam. On dört akçe ve bir söz: "Kardeşinin borcu kapanır."'],
        ['eftu', 'Ağırdı. İçinde ne var diye sormadım. Şimdi biliyorum. Taşı çatlatan keski.']]
      : [['not', 'Masada mavi bir ambalaj. Yanında bir defter; bir yaprağı yeni yırtılmış, kenarı hâlâ beyaz.'], ['goko', 'Bu düğümü tanıyorum. Ayakkabını on bir yıldır böyle bağlıyorsun.'], ['eftu', '...Bir sürü insan böyle bağlar.'],
        ...(var_('esref') ? [['esref', 'Yaprağın koparıldığı yerde mürekkep ıslak değil ama toz da yok. Az önce, Eftu.']] : []), ['goko', 'Avucunu aç.'], ['not', 'Eftu avucunu açtı. Kâğıt o kadar küçük katlanmıştı ki açılması uzun sürdü.'],
        ['eftu', '"Kız sormadı. Sormadığı için onu seçtim." Kız benim. Taşı çatlatan keskiyi ben taşıdım.']] });
    // 2) 1. perdedeki sandık konuşması
    const eski = kos('secim:eftu_sandik=yuzles') ? [['mete', 'Göko. Şaşırmadın.'], ['goko', 'Ormanda söylemişti. Bir paket taşıdığını. İçini ikimiz de bilmiyorduk.'], ['mete', 'Günlerdir biliyordun. Bize söylemedin.'], ['esref', 'Sustuğun şey de bir cevaptı. Yanlış olan bizdik; soruyu sormadık.']]
      : kos('secim:eftu_sandik=inan') ? [['goko', 'Sandıkların başında sordum sana. İnandım.'], ['eftu', 'İnandın. O yüzden söyleyemedim. Şüphelensen kolaydı.']]
        : kos('secim:eftu_sandik=sustun') ? [['eftu', 'Ormanda baktın bana. Bir şey bildiğini anladım. Sormadın.'], ['goko', 'Cevabından korktum.'], ['eftu', 'Ben de sormandan.']]
          : [['goko', 'Neden şimdiye kadar söylemedin?'], ['eftu', 'Kimse sormadı. Bu bir bahane. Biliyorum.']];
    S.push({ soyle: eski.filter(s => s[0] === 'goko' || s[0] === 'not' || var_(s[0])) });
    // 3) bedel: sis kimi aldı; Ece; senet
    const L = [];
    if (var_('mete')) L.push(['mete', 'Merve o siste kayboldu. Pıtırcık o gecenin bedelini ödedi. Köyde insanlar pencere açamıyor, lanet olsun!'], ['mete', '...On dört akçe, Eftu.'], ['eftu', 'Saydım, Mete. Her gece sayıyorum.']);
    if (kos('secim:eftu_senet=ver')) L.push(['eftu', 'En kötüsü ne, biliyor musunuz? Borç on iki yıl önce ödenmişti. Doğan ödemişti. Ben ödenmiş bir borç için taşıdım onu.']);
    else L.push(['eftu', 'Ece iki yaşındaydı aldıklarında. Bir sesi vardı, artık hatırlamıyorum. O ses için taşıdım.']);
    if (kos('secim:p2_eftu_mektup=al')) L.push(['not', 'Kontes\'in mührü cebinde soğuk duruyor. Eftu\'ya uzanan ikinci el de sende.']);
    if (var_('esref')) { L.push(['esref', 'Keski tek başına yetmezdi. Taşın direnci çok yüksekti. Bir şey önce onu zayıflatmış olmalı.'], ['esref', 'Yani... tek suçlu sen değilsin.']);
      if (kos('secim:p2_esref_olcum=sor')) L.push(['not', 'Eşref eldivenlerine baktı. Neyi kastettiğini bu odada bir tek sen biliyorsun.']); }
    if (kos('secim:eftu_senet=sakla')) L.push(['not', 'Çantanda Ece\'nin senedi var. Borç on iki yıl önce ödenmiş. Eftu bunu bilmiyor. Sen biliyorsun.']);
    S.push({ soyle: L });
    const A = HIKAYE_AYAR.eftuPaket, bag = L2 => L2.filter(s => ['goko', 'not', 'eftu'].includes(s[0]) || var_(s[0]));
    S.push({ sor: { soru: ['eftu', 'Söyleyin işte. Ne diyecekseniz.'], sure: A.sure, sus: { secim: ['eftu_yuzles', 'sus', 'Eftu\'nun itirafına bir şey demedin.'], satirlar: bag([['not', 'Kimse konuşmadı. Yağmur çatıya vuruyor.'], ['eftu', 'Tamam. Bu da bir cevap.'], ['mete', 'Dışarıdayım.']]) },
      secenekler: [
        { metin: 'Bilmiyordun. Seni kullandı.', secim: ['eftu_yuzles', 'bagisla', 'Eftu\'ya paketi bilmeden taşıdığını söyledin.'], satirlar: bag([['eftu', 'Bilmek istemedim, Göko. İkisi aynı şey değil.'], ['goko', 'Değil. Ama bugün söyledin.'], ['mete', 'Pıtırcık\'a da söylesin o zaman.'], ['not', 'Mete kapıya yürüdü. Çıkmadı; eşikte, yağmura bakarak durdu.']]) },
        { metin: 'Sormadın. Çünkü cevabını biliyordun.', secim: ['eftu_yuzles', 'yargila', 'Eftu\'yu bilerek sormamakla suçladın.'], satirlar: bag([['eftu', '...Evet.'], ['mete', 'Göko, yeter.'], ['eftu', 'Yetmez. Doğru söylüyor. Biri söylemeliydi.'], ['not', 'Eftu ambalajı aldı, ocağa attı. Mavi kâğıt yeşil yandı.']]) },
        { metin: 'Ben de sakladım. Bu sır ikimizin.', kosul: ['secim:eftu_sandik=yuzles'], secim: ['eftu_yuzles', 'ustlen', 'Eftu\'nun sırrını bildiğini ve sakladığını üstlendin.'], satirlar: bag([['goko', 'Ormanda bana söyledi. Size söylemesi gereken bendim. Kızacaksanız ikimize.'], ['eftu', 'Bunu yapmak zorunda değildin.'], ['mete', 'İkinize de kızgınım. Yarın da kızgın olacağım. Sonra bakarız.'], ['esref', 'Bundan sonra kim ne biliyorsa söylesin. Rica ediyorum.']]) },
        { metin: 'Borç ödenmişti, Eftu. Senet bende.', kosul: ['secim:eftu_senet=sakla'], secim: ['eftu_yuzles', 'senet', 'Ece\'nin ödenmiş senedini sakladığını Eftu\'ya söyledin.'], satirlar: bag([['not', 'Senedi masaya koydun. Eftu iki kez okudu. Üçüncüde sesi çıkmadı.'], ['eftu', 'Ne zamandır sende?'], ['goko', 'Ormandan beri.'], ['eftu', 'Ormandan beri. Ben sana her gece "borç" derken.'], ['eftu', 'Beni kullanan bir kişi sanıyordum. İki kişiymiş.']]) },
      ] } });
    S.push({ fn: () => this.sonuc(D) });
    Sahne.baslat(S, D2 => { if (typeof Ses === 'object' && Ses.tema) Ses.tema(null); Sahne.aktorler = []; D2.kaydet(); });
  },
  sonuc(D) {
    const c = (Anlati.h.secim.filter(s => s.id === 'eftu_yuzles').pop() || {}).deger, C = HIKAYE_AYAR.eftuPaket.cevap[c]; if (!C || Anlati.oldu('paket_sonuc')) return; Anlati.olay('paket_sonuc');
    for (const [k, n] of Object.entries(C.rupt)) if (Dunya.arkadasVar(k)) Kirilma.degis(k, n, 'eftu_yuzles');
    for (const [k, n] of Object.entries(C.bag)) if (Dunya.arkadasVar(k)) Iliski.degis(Iliski.anahtar('goko', k), { guven: n });
    if (Anlati.kosul('secim:eftu_sandik=yuzles') && c !== 'ustlen') for (const [k, n] of Object.entries(HIKAYE_AYAR.eftuPaket.bildigi)) if (Dunya.arkadasVar(k)) Iliski.degis(Iliski.anahtar('goko', k), { guven: n });      // biliyordun ve söylemedin
    if (c === 'senet') { delete Anlati.h.kanit.ece_seneti; Anlati.olay('ece_borcu_bilir'); }
    if (Dunya.arkadasVar('eftu') && Dunya.arkadasVar('mete')) Iliski.degis('bag:eftu-mete', { guven: c === 'bagisla' || c === 'ustlen' ? -8 : -14 });
  },
};
Object.assign(HIKAYE_VERI.etki, {
  'secim:eftu_paket=soyle': { rupt: { eftu: HIKAYE_AYAR.eftuPaket.soyle }, iliski: { 'bag:eftu-goko': { guven: 5 } } },
  'secim:eftu_paket=sakla': { rupt: { eftu: HIKAYE_AYAR.eftuPaket.sakla } },
});
/* bölgede ve sonraki perdede yankısı */
Object.assign(KARAR_SONUC, {
  'secim:eftu_yuzles=bagisla': { bolge: { oda: 'fener_iskele', sonuc: 'Eftu\'yu savundun; Mete seninle telsizde kısa konuşuyor.', kosul: ['ekip:eftu'], satirlar: [['not', 'İskelenin direğine bir bağcık bağlanmış, iki kez dolanmış. Eftu buradan geçmiş; bu kez iz bırakmış.']] }, perde: { bayrak: 'eftu_savunuldu', sonuc: 'Eftu Kontes\'in ikinci mektubunu sana açmadan getirdi.' } },
  'secim:eftu_yuzles=yargila': { bolge: { oda: 'fener_iskele', sonuc: 'Eftu\'yu yargıladın; artık hep bir adım önde ve yalnız yürüyor.', kosul: ['ekip:eftu'], satirlar: [['not', 'Islak tahtada tek sıra ayak izi. Eftu sizi beklememiş.']] }, perde: { bayrak: 'eftu_yargilandi', sonuc: 'Eftu Kontes\'in ikinci mektubunu kimseye söylemedi.' } },
  'secim:eftu_yuzles=ustlen': { bolge: { oda: 'fener_iskele', sonuc: 'Eftu\'nun suçunu paylaştın. Dördünüz arasında bir kural kondu: kim ne biliyorsa söyler.', kosul: ['ekip:eftu'], satirlar: [['not', 'İskelenin korkuluğuna dört çentik atılmış. Biri ötekilerden taze, biri ötekilerden derin.']] }, perde: { bayrak: 'acik_soz', sonuc: 'Kural tuttu: Eftu Kontes\'in ikinci mektubunu dördünün önünde açtı.' } },
  'secim:eftu_yuzles=senet': { bolge: { oda: 'fener_iskele', sonuc: 'Senedi sakladığını söyledin. Eftu bir daha "borç" demedi; senden de bir şey istemedi.', kosul: ['ekip:eftu'], satirlar: [['not', 'Tahtaların arasına sıkışmış bir kâğıt parçası: Ece\'nin senedinin köşesi. Gerisini Eftu almış.']] }, perde: { bayrak: 'eftu_senet_kirgin', sonuc: 'Eftu Kontes\'e senedi gösterdi; pazarlık artık onun elinde.' } },
  'secim:eftu_yuzles=sus': { bolge: { oda: 'fener_iskele', sonuc: 'Eftu\'nun itirafına sustun. Cevabı kendisi verdi.', kosul: ['ekip:eftu'], satirlar: [['eftu', 'Bir şey demedin, Göko. Ben senin yerine düşündüm. İyi şeyler değildi.']] } },
});
