'use strict';
/* Yıldız Taşı: oyunun bayrak düzeyindeki omurgası (NARRATIVE > 3.5-3.7; WORLD > 4). Yalnız Fısıltı Ormanı oynanabilir; diğer perdeler
   burada soyut olarak durur (kapılar, araçlar, pencereler, baskılar) ki ihanet sistemi ve simülasyonu bütün oyun için sınanabilsin (ROADMAP 4.10b).
   Phase 5 her bölgeyi yazarken buradaki soyut kapıları gerçek odalara bağlar. */
const OMURGA = {
  perdeler: [null,
    { no: 1, bolge: 'Fısıltı Ormanı' }, { no: 2, bolge: 'Yankı Mağaraları' }, { no: 3, bolge: 'Fener Burnu' },
    { no: 4, bolge: 'Bulut Köprüleri' }, { no: 5, bolge: 'Sis Kulesi' }, { no: 6, bolge: 'Yıldız Çukuru' }],
  kahraman: ['goko', 'eftu', 'mete', 'esref'],
  /* her arkadaşın kendi ihanet penceresi (perde); herkes için 6. perde son penceredir */
  pencere: { goko: 2, mete: 3, eftu: 4, esref: 5 },
  sonPencere: 6,
  /* sebep: anlaşılır bir dert. grup: ihanet edince geçtiği grup. dert: bu olay yaşanırsa derdi çözülmüştür (kırılma büyük ölçüde düşer, dönüş mümkün) */
  sebep: {
    goko: { ad: 'intikam', grup: 'bekciler', dert: 'goko_adalet', derdi: 'babası Doğan\'ı düşüren Duman ve emri veren Kont' },
    eftu: { ad: 'kardeşi', grup: 'saray', dert: 'ece_kurtarildi', derdi: 'Sarayda borç karşılığı tutulan küçük kardeşi Ece' },
    mete: { ad: 'köy ve korku', grup: 'tarikat', dert: 'koy_doydu', derdi: 'aç köy ve geri gelen Uzun Kış' },
    esref: { ad: 'tanınma hırsı', grup: 'saray', dert: 'esref_tanindi', derdi: 'unutulan sıradan bir dahi olmak' },
  },
  /* grubun çekimi: pencere anında etkin kırılmaya eklenir (bir seçim arkadaşı bir gruba yaklaştırdıysa) */
  cekim: {
    mete: [['secim:mete_soz=al', 12], ['secim:ninni=teslim', 6], ['olay:mete_soz_tutuldu', -8]],
    eftu: [['olay:sir_satildi_paket_itiraf', 10], ['secim:eftu_sandik=yuzles', -6]],
    esref: [],
    goko: [['tempt:goko_intikam', 10]],
  },
  /* perde başında kırılma baskısı (koşullu). Derdi çözmek ayrıca −45 (HIKAYE_AYAR.kirilma.dertCozumu). */
  baski: [
    { perde: 2, kim: 'goko', n: 20, neden: 'Duman\'ın itirafı' },
    { perde: 3, kim: 'mete', n: 18, kosul: ['koy:yag<3'], neden: 'köyde ilk açlık ölümü' },
    { perde: 3, kim: 'eftu', n: 10, neden: 'paketin ambalajı Gece\'nin kulübesinde' },
    { perde: 4, kim: 'eftu', n: 18, neden: 'kardeşinin yeri öğrenilir' },
    { perde: 5, kim: 'esref', n: 22, neden: 'makine sırrı açığa çıkar' },
  ],
  /* araçların kazanıldığı perde (WORLD > 4.2; prototipte ilk dördü Orman'da) */
  arac: { fener: 1, zincir: 1, kuburluk: 1, testi: 1, yanki_cani: 2, dalgic_feneri: 3, ruzgar_tuyu: 4, kule_anahtari: 5 },
  /* soyut kapılar. Yollar: lider (bu kahraman lider ise), arkadas (ekipteyse), miras (öldüyse ve mirası alındıysa), arac (o perdeye kadar kazanıldıysa),
     grup (itibar eşiği), zor (her zaman: bedelli ama açık). 4.10c: her kapı hiçbir arkadaş olmadan da geçilebilmeli. */
  kapilar: [
    { id: 'orman_catlak_duvar', perde: 1, tur: 'catlak', yollar: [{ arkadas: 'mete' }, { lider: 'mete' }, { arac: 'testi' }, { arac: 'fener' }, { miras: 'mete' }] },
    { id: 'orman_mum_kapisi', perde: 1, tur: 'grup', yollar: [{ grup: 'tarikat' }, { zor: 'rüşvet, gölge ya da zorla' }] },
    { id: 'magara_garnizon', perde: 2, tur: 'grup', yollar: [{ grup: 'saray' }, { zor: 'baskın' }] },
    { id: 'magara_ucurum', perde: 2, tur: 'bosluk', yollar: [{ lider: 'eftu' }, { arkadas: 'eftu' }, { arac: 'zincir' }, { miras: 'eftu' }] },
    { id: 'magara_kristal', perde: 2, tur: 'kristal', yollar: [{ arac: 'yanki_cani' }, { lider: 'mete' }] },
    { id: 'fener_iskele', perde: 3, tur: 'grup', yollar: [{ grup: 'bekciler' }, { zor: 'gece yüzerek' }] },
    { id: 'fener_yuksek_kaya', perde: 3, tur: 'yuksek', yollar: [{ lider: 'goko' }, { arkadas: 'goko' }, { arac: 'zincir' }, { miras: 'goko' }] },
    { id: 'fener_su_alti', perde: 3, tur: 'su', yollar: [{ arac: 'dalgic_feneri' }] },
    { id: 'bulut_kirik_kopru', perde: 4, tur: 'bosluk', yollar: [{ lider: 'eftu' }, { arkadas: 'eftu' }, { arac: 'zincir' }, { miras: 'eftu' }] },
    { id: 'bulut_ruzgar_kapisi', perde: 4, tur: 'grup', yollar: [{ grup: 'iyeler' }, { arac: 'ruzgar_tuyu' }] },
    { id: 'kule_makine_salteri', perde: 5, tur: 'uzak', yollar: [{ lider: 'esref' }, { arkadas: 'esref' }, { arac: 'kuburluk' }, { miras: 'esref' }] },
    { id: 'kule_balo', perde: 5, tur: 'grup', yollar: [{ grup: 'saray' }, { arac: 'kule_anahtari' }, { zor: 'hizmetkâr kılığı' }] },
    { id: 'cukur_agzi', perde: 6, tur: 'catlak', yollar: [{ lider: 'mete' }, { arkadas: 'mete' }, { arac: 'testi' }, { miras: 'mete' }] },
  ],
};
