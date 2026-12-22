'use strict';
/* Yıldız Taşı: Yankı Mağaraları'nın insanları, görevleri ve 1. perdenin buradaki sonuçları (Phase 5.2, adım 8b).
   Kişiler: Madenci Usta (kamp; araç yükseltmesi), Yankı (kamp; sesi alınmış çocuk), Tosun Dede (eşik; ölür), Halil (garnizon; Kova Nine'nin oğlu),
   Sabri (garnizon hücresi; yalnız intikam yolunda), Kenan (Kör Ocak; mini boss), Kerim (Sümüklü Dehliz; adlı düşman).
   Görevler (her biri: kişi, ≥3 aşama, dönüş, iki çözüm, dünyada sonuç, ödül): Kardeşim Kenan · Yankı'nın Adı · Unutulan Otuz ·
   Kova'nın Oğlu · Sabri'yi Kurtar (intikam) ya da Yalnız İnen (sessiz) · Mektubun Öbür Yarısı (yarım mektup). */
Object.assign(ORMAN.konusmaci, { usta: ['Madenci Usta', '#a8703f'], yanki: ['Yankı', '#7fe0d8'], tosun: ['Tosun Dede', '#c9c2a8'], halil: ['Halil', '#8c6440'],
  sabri: ['Demirci Sabri', '#c9a06a'], kenan: ['Kenan', '#a9c4bc'], kerim: ['Kerim', '#8e2420'], rifat: ['Rıfat', '#c9c2a8'], kamil: ['Posta Ustası Kâmil', '#c9c2a8'] });

/* ---------------- düşman ve çevre yerleşimi ---------------- */
Object.assign(MAGARA_ODALAR.magara_ray, { dusman: [['madenci', 14, 11], ['madenci', 33, 11], ['yarasa', 22, 3], ['yarasa', 26, 3]] });
Object.assign(MAGARA_ODALAR.magara_damla, { dusman: [['sarkit', 9, 3], ['sarkit', 23, 3], ['yarasa', 16, 3]] });
Object.assign(MAGARA_ODALAR.magara_kristal, { dusman: [['kemirgen', 12, 15], ['kemirgen', 22, 15], ['sarkit', 17, 3]] });
Object.assign(MAGARA_ODALAR.magara_galeri, { dusman: [['kemirgen', 14, 8], ['sarkit', 20, 3], ['sarkit', 9, 3]] });
Object.assign(MAGARA_ODALAR.magara_gol, { dusman: [['yarasa', 12, 3], ['yarasa', 16, 3], ['yarasa', 27, 3], ['madenci', 24, 13]] });
Object.assign(MAGARA_ODALAR.magara_ocak, { dusman: [['kenan', 18, 13], ['madenci', 8, 13], ['madenci', 29, 13]] });
Object.assign(MAGARA_ODALAR.magara_can, { dusman: [['kemirgen', 13, 15], ['yarasa', 9, 3]] });
Object.assign(MAGARA_ODALAR.magara_sarkit, { dusman: [['sarkit', 6, 3], ['sarkit', 12, 10], ['sarkit', 9, 18], ['yarasa', 10, 24]] });
Object.assign(MAGARA_ODALAR.magara_sumuk, { dusman: [['sumuklu', 8, 13], ['sumuklu', 19, 13], ['kerim', 14, 13]] });
Object.assign(MAGARA_ODALAR.magara_kopru, { dusman: [['yarasa', 18, 3], ['yarasa', 22, 3], ['muhafiz', 33, 13]] });
Object.assign(MAGARA_ODALAR.magara_garnizon_kapi, { dusman: [['muhafiz', 10, 13], ['muhafiz', 17, 13]] });
Object.assign(MAGARA_ODALAR.magara_garnizon, { dusman: [['muhafiz', 12, 13]] });
Object.assign(MAGARA_ODALAR.magara_barut, { dusman: [['muhafiz', 14, 13]], cevre: [['fici', 7, 13], ['fici', 11, 13]] });
Object.assign(MAGARA_ODALAR.magara_avlu, { dusman: [['muhafiz', 16, 13], ['muhafiz', 26, 13]] });
MAGARA_ODALAR.magara_barut.dekor = MAGARA_ODALAR.magara_barut.dekor.filter(e => e[0] !== 'fici');
for (const id of Object.keys(MAGARA_ODALAR)) ORMAN.odalar[id] = MAGARA_ODALAR[id];

/* ---------------- sandıklar ---------------- */
Object.assign(SANDIK, {
  magara_barut_s0: { ad: 'Saray silah sandığı', silah: 'cifte', barut: 6, not: 'Yağlı beze sarılı, kırma, iki namlulu bir çifte. Dipçiğine kazınmış: "Garnizon malı. Kaybeden ödesin."' },
  magara_galeri_s0: { ad: 'Kristal sandık', canKabi: 1, catalHak: 'kazma', not: 'Bir madencinin son kazancı: kristal bir can kabı ve kazmanın iki yolunu anlatan bir not.' },
});

/* ---------------- kişiler ---------------- */
Object.assign(KISI_VERI, {
  usta: { ad: 'Madenci Usta', figur: 'usta', konusmaci: 'usta', grup: 'meclis', tur: 'satici', satici: 'usta',
    gorunus: 'Ellilerinin sonunda; paslı kask, nasırlı eller, bir gözü kristal tozundan bulanık.', kisilik: 'Otuz yıldır mağarada. Aletleri onarır, insanları onarmaz. Kardeşini arıyor.',
    yer: { oda: 'magara_kamp', tx: 20, ty: 11 }, iliski: { guven: 5, korku: 0, borc: 0 },
    diyalog: { genel: [['usta', 'Aletin bozuksa getir. Yüreğin bozuksa yukarıda bir muhtar var.'], ['usta', 'Kazmanın sesi bu mağarada bir dildir. Kardeşim o dili iyi konuşurdu.']] },
    eylemler: [{ metin: 'Aletlere bak.', dukkan: 'usta', kosul: ['!olay:usta_kapali'] }] },
  yanki: { ad: 'Yankı', figur: 'yanki', konusmaci: 'yanki', grup: 'bekciler', tur: 'konus',
    gorunus: 'On yaşlarında; boynunda camgöbeği bir atkı. Gözleri açık, konuşmuyor; söylenen son sözü tekrar ediyor.', kisilik: 'Madenci Usta\'nın yanında büyümüş. Adını mağara almış.',
    yer: { oda: 'magara_kamp', tx: 26, ty: 10 }, iliski: { guven: 0, korku: 0, borc: 0 },
    diyalog: { genel: [['yanki', '...konuşmuyor...'], ['yanki', '...yürü...']] } },
  tosun: { ad: 'Tosun Dede', figur: 'tosun', konusmaci: 'tosun', grup: 'bekciler', tur: 'konus',
    gorunus: 'Doksanını geçmiş; ateşin başında, yeşil bir atkı. Mete\'nin atkısının aynısı.', kisilik: 'Fener baskınını gören son kişi. Otuz yıldır her gece otuz çentiği sayar.',
    yer: { oda: 'magara_tosun', tx: 18, ty: 15 }, iliski: { guven: 10, korku: 0, borc: 0 },
    gecis: [{ olay: 'tosun_oldu', durum: 'olu', yer: null }], durumlar: { olu: { gizli: true, iz: 'Tosun Dede\'nin ateşi sönmüş. Yanında otuz çentikli bir taş ve yeşil bir atkı.' } },
    diyalog: { genel: [['tosun', 'Otuz. Her gece sayarım. Biri eksik çıkarsa unutmaya başlamışım demektir.']] } },
  halil: { ad: 'Halil', figur: 'muhafiz', konusmaci: 'halil', grup: 'saray', tur: 'konus',
    gorunus: 'Yirmilerinin sonunda bir Saray muhafızı; miğferi koltuğunun altında. Elleri titriyor.', kisilik: 'Kova Nine\'nin oğlu. Babasının yaptığını yapmamak için bir sebep arıyor.',
    yer: { oda: 'magara_garnizon', tx: 8, ty: 13 }, iliski: { guven: 0, korku: 10, borc: 0 },
    gecis: [{ olay: 'halil_kacti', durum: 'kacti', yer: null }], durumlar: { kacti: { gizli: true, iz: 'Halil\'in miğferi, yere bırakılmış.' } },
    diyalog: { genel: [['halil', 'Nöbetteyim. Bir şey görmedim. Sen de bir şey görmedin.']] } },
  sabri: { ad: 'Demirci Sabri', figur: 'koylu', konusmaci: 'sabri', grup: 'meclis', tur: 'konus', gorun: ['olay:sabri_goturuldu', '!olay:sabri_kurtuldu'],
    gorunus: 'Kırklarında; demirci önlüğü, bağlı bilekler.', kisilik: 'Köyün demircisi. Üç çocuğu var. Bir yeminin bedelini ödüyor.',
    yer: { oda: 'magara_garnizon', tx: 22, ty: 13 }, iliski: { guven: -10, korku: 0, borc: 0 },
    diyalog: { genel: [['sabri', 'Senin yeminin yüzünden buradayım, Göko. Kapıyı aç, sonra konuşuruz.']] } },
});
HIKAYE_VERI.satici.usta = { ad: 'Madenci Usta\'nın tezgâhı', npc: 'usta', grup: 'meclis',
  stok: [{ esya: 'zincirHalka', taban: 26, adet: 1, kosul: ['esya:zincir'] }, { esya: 'testiFitili', taban: 24, adet: 1, kosul: ['esya:testi'] }, { esya: 'fenerCami', taban: 36, adet: 1, kosul: ['esya:fener'] },
    { esya: 'canYuk', taban: 30, adet: 1, kosul: ['esya:can'] }, { esya: 'merhemKabi', taban: 30, adet: 1 }, { esya: 'haritaMagara', taban: 14, adet: 1 }],
  kapali: [['usta', 'Kardeşimi öldürene alet onarmam.']] };
Object.assign(Ekonomi.ESYA, {
  testiFitili: { ad: 'Testi fitili (daha geniş patlama)', ver: () => Odul.ver(Dunya, { aracYuk: 'testi' }, 'dukkan') },
  canYuk: { ad: 'Çan dili (çan daha çabuk susar, daha uzağa çınlar)', ver: () => Odul.ver(Dunya, { aracYuk: 'can' }, 'dukkan') },
  haritaMagara: { ad: 'Madencilerin haritası (mağaranın kaba hatları)', ver: () => { Game.save.world.haritaParca.magara = true; } },
});
ARAC_YUK.can = { ad: 'Çan dili', bekleme: 150, r: 190 };
KISI_VERI.yanki.eylemler = [{ metin: 'Adını söyle.', kosul: ['olay:yanki_adi_bulundu', '!olay:secim:yanki_ad'], fn: () => MagaraKisi.yankiKarar() }];
KISI_VERI.tosun.eylemler = [{ metin: 'Otuz yıl önce ne oldu?', kosul: ['!olay:tosun_anlatti'], fn: () => MagaraKisi.tosunAnlat() }];
KISI_VERI.halil.eylemler = [{ metin: 'Annen seni bekliyor.', kosul: [a => a.kosul('olay:mektup_kova_bitti') || a.kosul('olay:mektup_kova_saklandi'), '!olay:secim:halil'], fn: () => MagaraKisi.halilKarar() }];
KISI_VERI.sabri.eylemler = [{ metin: 'Hücrenin kilidini kır.', kosul: ['!olay:sabri_kurtuldu'], fn: () => MagaraKisi.sabriKurtar() }];

/* ---------------- görevler ---------------- */
Object.assign(HIKAYE_VERI.gorev, {
  kenan: { ad: 'Kardeşim Kenan', kisi: 'Madenci Usta', tur: 'kurtarma', baslat: ['olay:usta_gordu'], bitis: 'akibet', sonucSecim: 'kenan',
    asamalar: [
      { id: 'istek', metin: 'Madenci Usta\'nın kardeşi Kenan, Kör Ocak\'ta sise yakalanmış madencilerle kaybolmuş.', tamam: ['olay:usta_gordu'] },
      { id: 'ocak', metin: 'Kör Ocak\'a in.', tamam: ['oda:magara_ocak'] },
      { id: 'merve', gizli: true, metin: 'Kenan\'ın cebinde Merve\'nin kuyuya attığı bir çizim: bir kadın, bir kız, kasklı bir adam. Kenan, Merve\'nin babası; kızını hiç görmedi.', tamam: ['olay:kenan_cizim'] },
      { id: 'akibet', metin: 'Kenan\'ın akıbeti.', tamam: ['olay:secim:kenan'] },
    ],
    odulSonuc: { bagisla: { silah: 'kazma', satici: 'usta_ucuz', saticiAd: 'Madenci Usta yarı fiyatına' }, bitir: { silah: 'kazma', olay: 'usta_kapali' } },
    sonucMetin: { bagisla: 'Kenan sisten döndü. Usta kazmasını sana verdi. "Kardeşimin kazması seninle yürüsün."', bitir: 'Kenan\'ı öldürdün. Usta kazmayı önüne attı ve tezgâhını kapattı.' } },
  yanki_ad: { ad: 'Yankı\'nın Adı', kisi: 'Yankı', tur: 'sorusturma', baslat: ['olay:yanki_gordu'], bitis: 'karar', sonucSecim: 'yanki_ad',
    asamalar: [
      { id: 'tanis', metin: 'Yankı konuşmuyor; yalnız son sözü tekrar ediyor. Usta: "Adını mağara aldı."', tamam: ['olay:yanki_gordu'] },
      { id: 'tosun', metin: 'Tosun Dede: "Adını ninesinin ve annesinin arasına kazıdım. Çukurda."', tamam: ['olay:tosun_anlatti'] },
      { id: 'ad', metin: 'Toplu mezarda, Bekçi Nazlı\'nın taşının dibinde küçük bir ad: Elif.', tamam: ['olay:yanki_adi_bulundu'] },
      { id: 'bekci', gizli: true, metin: 'Yankı bir Bekçi torunu. Adını yüksek sesle söylersen garnizon duyabilir.', tamam: ['olay:yanki_adi_bulundu'] },
      { id: 'karar', metin: 'Adını ona söyleyecek misin?', tamam: ['olay:secim:yanki_ad'] },
    ],
    odulSonuc: { soyle: { aracYuk: 'can', ad: 'Yankı\'nın çanı (dili)' }, sakla: { kestirme: 'magara_ocak_D', olay: 'yanki_kestirme' } },
    sonucMetin: { soyle: 'Adını söyledin: Elif. İlk kez kendi sözünü söyledi. Garnizon o gece kampı aradı.', sakla: 'Adını sakladın. Yankı sana Kör Ocak\'tan garnizona inen kapağı gösterdi.' } },
  otuz: { ad: 'Unutulan Otuz', kisi: 'Tosun Dede', tur: 'kesif', baslat: ['olay:tosun_anlatti'], bitis: 'kanit',
    asamalar: [
      { id: 'anlat', metin: 'Tosun Dede: Fener baskınında otuz Bekçi öldü. Gömüldükleri yeri yalnız o biliyor.', tamam: ['olay:tosun_anlatti'] },
      { id: 'mezar', metin: 'Eşiğin batısındaki kristal duvarın ardındaki çukuru bul.', tamam: ['oda:magara_mezar'] },
      { id: 'adlar', metin: 'Fenerle üç adı dinle.', tamam: [a => ['bekci_rasim', 'bekci_nazli', 'bekci_omer'].every(x => a.kosul('ad:' + x))] },
      { id: 'duman', gizli: true, metin: 'Tutanakta Çavuş Duman\'ın mührü: "Otuz Bekçi. Gömüldü. Unutulsun."', tamam: ['olay:not_magara_mezar_2'] },
      { id: 'kanit', metin: 'Çukuru fenerle uzun yak: kanıt.', tamam: ['kanit:toplu_mezar'] },
    ],
    odul: { yardim: 'tosun', yardimAd: 'Tosun Dede\'nin otuz çentiği (Duman\'ın yargısında okunur)', akce: 10 } },
  halil: { ad: 'Kova\'nın Oğlu', kisi: 'Kova Nine', tur: 'ikna', baslat: [a => a.kosul('oda:magara_garnizon') && (a.kosul('olay:mektup_kova_bitti') || a.kosul('olay:mektup_kova_saklandi'))], bitis: 'karar', sonucSecim: 'halil',
    asamalar: [
      { id: 'bul', metin: 'Garnizonda Halil: Kova Nine\'nin oğlu, Duman\'ın askeri.', tamam: ['oda:magara_garnizon'] },
      { id: 'konus', metin: 'Halil\'le konuş.', tamam: ['olay:halil_gordu'] },
      { id: 'baba', gizli: true, metin: 'Halil\'in babası da Fener baskınındaymış. Halil aynısını yapmamak için bir sebep arıyor.', tamam: ['olay:halil_gordu'] },
      { id: 'karar', metin: 'Halil kalacak mı, kaçacak mı?', tamam: ['olay:secim:halil'] },
    ],
    odulSonuc: { kac: { yardim: 'halil', yardimAd: 'Halil (Duman\'ın askerlerinin yerini söyledi)', olay: 'halil_kacti' }, kal: { kanit: 'garnizon_cizelgesi', kanitAd: 'garnizonun nöbet çizelgesi' } },
    sonucMetin: { kac: 'Halil miğferini bırakıp yukarı çıktı. Köyde Kova Nine\'nin penceresinde iki gölge.', kal: 'Halil kaldı. Sana nöbet çizelgesini verdi; "Annem sormasın" dedi.' } },
  sabri: { ad: 'Sabri\'yi Kurtar', kisi: 'Demirci Sabri', tur: 'kurtarma', baslat: ['olay:sabri_goturuldu', 'oda:magara_garnizon'], bitis: 'kurtar',
    asamalar: [
      { id: 'goturuldu', metin: 'Saray, Göko\'nun yemini yüzünden Demirci Sabri\'yi garnizona götürdü.', tamam: ['olay:sabri_goturuldu'] },
      { id: 'hucre', metin: 'Garnizonun hücresini bul.', tamam: ['oda:magara_garnizon'] },
      { id: 'kurtar', metin: 'Sabri\'yi çıkar.', tamam: ['olay:sabri_kurtuldu'] },
    ],
    odul: { catalHak: 'cifte', ad: 'Sabri\'nin demirciliği' } },
  yalniz: { ad: 'Yalnız İnen', kisi: 'Pıtırcık\'ın yakınları', tur: 'kurtarma', baslat: ['olay:yalniz_intikam'], bitis: 'son',
    asamalar: [
      { id: 'indi', metin: 'Sen sustun; biri Kerim\'in peşine tek başına mağaraya indi.', tamam: ['olay:yalniz_intikam'] },
      { id: 'iz', metin: 'İzini Sümüklü Dehliz\'e kadar sür.', tamam: ['oda:magara_sumuk'] },
      { id: 'son', metin: 'Kerim\'le hesaplaş.', tamam: ['olay:secim:kerim'] },
    ],
    odul: { olay: 'yalniz_bulundu' } },
  yarim: { ad: 'Mektubun Öbür Yarısı', kisi: 'Pıtırcık', tur: 'getirme', baslat: ['olay:pitircik_oldu_yarim', 'olay:perde2_basladi'], bitis: 'bulundu',
    asamalar: [
      { id: 'soz', metin: 'Pıtırcık\'a söz verdin: mektubun öbür yarısını bulacaksın.', tamam: ['olay:pitircik_oldu_yarim'] },
      { id: 'kerim', metin: 'Kerim\'in dolabında posta çantasının kopuk kayışı vardı. Yarım zarf onda olmalı.', tamam: ['olay:not_magara_garnizon_2'] },
      { id: 'bulundu', metin: 'Mektubun öbür yarısı.', tamam: ['olay:mektup_yarisi_bulundu'] },
    ],
    odul: { kanit: 'g_mektubu', kanitAd: 'G.\'nin mektubu (tam)' } },
});
Object.assign(HIKAYE_VERI.etki, {
  'secim:kenan=bagisla': { fac: { meclis: 6 }, iliski: { melisa: { guven: 15 }, usta: { guven: 30 } } },
  'secim:kenan=bitir': { iliski: { usta: { guven: -60 }, melisa: { guven: -15 } }, npc: {} },
  not_magara_mezar_1: { fn: () => { if (Anlati.oldu('tosun_anlatti')) Anlati.olay('yanki_adi_bulundu'); } },
  'secim:yanki_ad=soyle': { fac: { bekciler: 6, saray: -3 } },
  'secim:halil=kac': { fac: { saray: -6, meclis: 4 }, iliski: { kova: { guven: 20 } } },
  'secim:kerim=oldur': { fac: { bekciler: 6, saray: -10 }, rupt: { mete: 6 } },
  'secim:kerim=birak': { fac: { saray: 4 }, rupt: { eftu: 4 } },
  'secim:kerim=duman': { fac: { meclis: 6 } },
  sabri_kurtuldu: { fac: { meclis: 8, saray: -8 } },
});

/* ---------------- 1. perdenin sonuçları burada (karar kancaları) ---------------- */
const MAGARA_KANCA = {
  magara_kuyu: ['secim:orman_parcasi=birak', 'secim:orman_parcasi=zorla', 'secim:ninni=teslim'],
  magara_kamp: ['secim:ninni=bitir', 'secim:eftu_sandik=yuzles', 'secim:eftu_sandik=inan'],
  magara_gol: ['secim:ninni=uyut'],
  magara_garnizon_kapi: ['silah_mizrak', 'silah_kapandi_mizrak', 'ninni_soz_bozuldu'],
  magara_sumuk: ['secim:pitircik_hesap=sessiz'],
  magara_garnizon: ['secim:pitircik_hesap=intikam'],
  magara_avlu: ['secim:ninni=hatirlat'],
};
const MAGARA_KANCA_SATIR = {
  'secim:orman_parcasi=birak': [['not', 'Kuyunun dibinde mum isi. Tarikat\'ın öncüleri parçayı aşağı da getirmiş; mumcular mağarayı yokluyor.']],
  'secim:orman_parcasi=zorla': [['not', 'Kayaya taze kazınmış: "Işığı çalan karanlıkta kalır." Tarikat burada da seni biliyor.']],
  'secim:ninni=teslim': [['not', 'Tarikat\'ın ekmeği madencilere kadar inmiş. Kampta mumlar yanıyor; kimse kimin mumu olduğunu sormuyor.']],
  'secim:ninni=bitir': [['usta', 'Yukarıdaki kız, Merve... Haritasına mağarayı çizmemiş. "Orada kötü biri var" demiş. Sen misin?']],
  'secim:eftu_sandik=yuzles': [['eftu', 'Göko. Garnizonun mührünü tanıyorum: paketin ambalajında da bu vardı. Söylüyorum, çünkü sana söyleyebiliyorum.']],
  'secim:eftu_sandik=inan': [['eftu', 'Garnizon... Hiçbir şey. Bir şey hatırlatmadı.'], ['not', 'Telsizde uzun bir cızırtı.']],
  'secim:ninni=uyut': [['not', 'Göl kıyısında bir yarasa sürüsü. Ninnini hatırlıyorsun; dudakların kendiliğinden kıpırdıyor.']],
  'silah_mizrak': [['not', 'Garnizon kapısında tanıdık bir yüz: Koru Derinliği\'nde bıraktığın muhafız. Başını çevirdi, kapının sürgüsünü açık bıraktı.']],
  'silah_kapandi_mizrak': [['muhafiz', 'Pervane palalı. Teslim olanı da kesen. Kapı sana kapalı.']],
  'ninni_soz_bozuldu': [['not', 'Garnizon kapısına bir Tarikat mumu dikilmiş. Yanında: "Söz vermiştin."']],
  'secim:pitircik_hesap=sessiz': [['not', 'Taze çizme izlerinin yanında başka izler: biri yalnız gelmiş, Kerim\'in peşinden.']],
  'secim:pitircik_hesap=intikam': [['sabri', 'Göko! Buradayım. Senin yeminin beni buraya getirdi.']],
  'secim:ninni=hatirlat': [['not', 'Avlunun yemin taşında bir ad, yeni kazınmış: Ayaz. Gülsüm buraya kadar gelmiş.']],
};
const MagaraKisi = {
  odayaGir(D, oda) {
    for (const k of MAGARA_KANCA[oda.id] || []) if (Anlati.oldu(k) && Karar.perde(k)) { const L = MAGARA_KANCA_SATIR[k]; if (L) D.soyle(L.filter(s => s[0] === 'not' || !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0]))); }
    if (oda.id === 'magara_kopru' && Anlati.oldu('yardim_kuzenler') && !Anlati.oldu('kopru_kuruldu')) { Anlati.olay('kopru_kuruldu'); oda.tuval = null; D.soyle([['not', 'Kuzenler buraya kadar inmiş: kopuk köprünün üstüne kütükler çakılmış. "Pıtırcık için" yazıyor.']]); }
    if (oda.id === 'magara_ocak' && Anlati.oldu('yardim_riza') && !D.kapiAcik('magara_ocak_D')) { D.d.gates.magara_ocak_D = true; oda.tuval = null; D.soyle([['not', 'Ayıcı Rıza\'nın çanı Kör Ocak\'ın tabanındaki kapağın üstünde asılı. Kapak açık: aşağıya, garnizona kestirme.']]); }
    if (oda.id === 'magara_tosun' && Anlati.oldu('mezar_goruldu') && Anlati.oldu('tosun_anlatti') && !Anlati.oldu('tosun_oldu')) this.tosunOlum(D);
    if (oda.id === 'magara_mezar') Anlati.olay('mezar_goruldu');
  },
  /* Tosun Dede: anlatır; mezar görüldükten sonra eşiğe dönünce ölmüş bulunur (Mete güveni yüksekse yetişir) */
  tosunAnlat() {
    Anlati.olay('tosun_anlatti');
    Sahne.baslat([{ soyle: [['tosun', 'Otuz yıl önce Fener\'e geldiler. Kont\'un adamları, başlarında genç bir çavuş: Duman.'],
      ['tosun', 'Otuz Bekçi. Bir gecede. Sonra bir taş "Unutun" dedi; herkes unuttu. Ben aşağıdaydım, kazmanın sesindeydim; duymadım. Unutmadım.'],
      ['tosun', 'Gömdükleri yer eşiğin batısında, kristalin ardında. Ninesi orada yatar; annesini de yıllar sonra ben yanına koydum. Aralarına küçük bir ad kazıdım; bir kızın adı. Kız şimdi yukarıda, Usta\'nın yanında.'],
      ['tosun', 'Senin arkadaşın... atkılı olan. O da duyuyor değil mi? Ölüleri. Benim soyumdan.']] }]);
  },
  tosunOlum(D) {
    Anlati.olay('tosun_oldu'); const yetisti = Dunya.arkadasVar('mete') && Anlati.kosul('iliski:bag:goko-mete.guven>=60');
    if (yetisti) Anlati.olay('mete_tosun_yetisti');
    D.soyle([['not', 'Tosun Dede ateşin başında. Ateş sönmüş; eli otuz çentikli taşın üstünde.'],
      ...(yetisti ? [['mete', 'Göko... Buradayım. Telsizden geldim, duvarın öbür yanından. Dede?'], ['not', 'Mete yaşlı adamın elini tuttu. Tosun Dede gözünü açmadı ama dudakları kıpırdadı: bir ad. Mete\'nin adı.'],
        ['mete', 'Beni tanıdı. Hiç görmemişti, tanıdı.']] : [['not', 'Telsizde Mete\'nin sesi, geç: "Göko? Eşikte miydin? Bir şey hissettim. Biri adımı söyledi, sonra sustu."']]),
      ['not', 'Zaman ona yetişti. Otuz yıl, bir gecede.']]);
    if (yetisti) Iliski.degis('bag:goko-mete', { guven: 8 }); Kirilma.degis('mete', yetisti ? -10 : 4, 'tosun_oldu');
  },
  yankiKarar() {
    Secenek.ac({ soru: ['not', 'Yankı sana bakıyor. Adını taşıdığını biliyor gibi.'], secenekler: [
      { metin: 'Elif.', secim: ['yanki_ad', 'soyle', 'Yankı\'ya adını söyledin: Elif.'], satirlar: [['yanki', '...Elif.'], ['yanki', 'Elif. Benim. Benim adım.'], ['usta', 'Sus, kızım, sus... Garnizon duvarların içinden dinler.']] },
      { metin: 'Söyleme. Şimdilik sakla.', secim: ['yanki_ad', 'sakla', 'Yankı\'nın adını onu korumak için sakladın.'], satirlar: [['not', 'Yankı başını eğdi. Sonra elini tuttu ve seni Kör Ocak\'ın tabanındaki gizli kapağa götürdü.']] },
    ] });
  },
  halilKarar() {
    Anlati.olay('halil_gordu');
    Sahne.baslat([{ soyle: [['halil', 'Annem mi? Ne biliyorsun annemden?'], ['goko', 'Mektubunu. Babanı.'], ['halil', 'Babam Fener\'deydi. Bana hiç anlatmadı; annem anlattı, bir kez.'],
      ['halil', 'Duman yarın bizi aşağı indiriyor. Bir köyü daha "unutturacağız" diyor.']] },
      { sor: { soru: ['halil', 'Ne yapayım?'], secenekler: [
        { metin: 'Miğferini bırak, yukarı çık. Annene.', secim: ['halil', 'kac', 'Halil\'i garnizondan kaçmaya ikna ettin.'], satirlar: [['halil', 'Kaçan askerin köyü ödenir.'], ['goko', 'O zaman köy de bilsin neden kaçtığını.'], ['halil', 'Duman\'ın askerleri avluda dizilecek. İkisi borazan çalar, gerisi bekler. Bunu bil.']] },
        { metin: 'Kal. İçeride biri lazım.', secim: ['halil', 'kal', 'Halil\'i garnizonda içeriden göz olmaya ikna ettin.'], satirlar: [['halil', 'Kalırım. Al: nöbet çizelgesi. Annem sormasın.']] },
      ] } }]);
  },
  sabriKurtar() {
    const D = Dunya, can = D.d.esya.can, testi = D.d.testi > 0, halil = Anlati.oldu('secim:halil=kal');
    if (!can && !testi && !halil) { D.soyle([['not', 'Kilit paslı ama sağlam. Bir patlama ya da güçlü bir çınlama işe yarardı. Ya da içeriden biri.']]); return; }
    if (!halil && !can && testi) D.d.testi--;
    Anlati.olay('sabri_kurtuldu'); D.ses('kirildi');
    D.soyle([['not', halil ? 'Halil anahtarı kilide sokup başını çevirdi.' : can ? 'Çanı kilidin dibinde çaldın; paslı demir çınlayıp çatladı.' : 'Testiyi kilidin dibine koydun; kapı menteşesinden koptu.'],
      ['sabri', 'Yeminin beni buraya getirdi, çıkaran da sen oldun. Ödeştik demeyeceğim. Yukarıda demirhanem var; gel.']]);
    D.kaydet();
  },
  /* Kerim teslim olunca: öldür / bırak / Duman'a götür */
  kerimKarar(D, e) {
    const yalniz = Anlati.oldu('yalniz_intikam'), kim = Anlati.oldu('pitircik_oldu_kavusur') ? 'Rıfat' : 'Posta Ustası Kâmil';
    const L = [['kerim', 'Yeter. Teslim. Çocuğu ben öldürmedim, emri ben vermedim. Emir yukarıdan geldi.'], ['kerim', 'Çantanın yarısı dolabımda. Öbür yarısını çocuk bırakmadı.']];
    if (yalniz) L.unshift(['not', `Dehlizin köşesinde ${kim}: bağlı, ama sağ. Kerim onu yem diye tutuyormuş.`]);
    Anlati.olay('kerim_teslim');
    Sahne.baslat([{ soyle: L }, { sor: { soru: ['goko', 'Pıtırcık\'ı öldüren adam.'], sure: HIKAYE_AYAR.karar.sure, sus: { secim: ['kerim', 'birak', 'Kerim\'in karşısında sustun; kaçıp gitti.'], fn: () => e.birak(Dunya), satirlar: [['not', 'Bir şey demedin. Kerim geri geri yürüdü, karanlığa karıştı.']] },
      secenekler: [
        { metin: 'Öldür.', secim: ['kerim', 'oldur', 'Pıtırcık\'ı öldüren Kerim\'i öldürdün.'], fn: () => e.bitir(Dunya), satirlar: [['not', 'Kerim\'in miğferi yere düştü. Altındaki yüz genç; Pıtırcık\'tan birkaç yaş büyük.'], ['goko', 'Bir.']] },
        { metin: 'Bırak. Git ve anlat: Pıtırcık\'ın adını.', secim: ['kerim', 'birak', 'Kerim\'i bıraktın; Pıtırcık\'ın adını taşıyacak.'], fn: () => e.birak(Dunya), satirlar: [['kerim', '...Pıtırcık. Adını bilmiyordum.']] },
        { metin: 'Bağla. Duman\'ın karşısına seninle çıkacağım.', secim: ['kerim', 'duman', 'Kerim\'i bağladın; Duman\'ın yargısında tanık olacak.'], fn: () => { e.canli = false; e.durumAyarla('kac'); e.sil = true; Anlati.h.kanit.kerim_tanik = true; }, satirlar: [['kerim', 'Duman beni de öldürür. Seninle ya da sensiz.']] },
      ] } }, { fn: () => { if (Anlati.oldu('pitircik_oldu_yarim')) { Anlati.olay('mektup_yarisi_bulundu'); D.soyle([['not', 'Kerim\'in kemerinde yarım bir zarf: adların listesi. Pıtırcık\'a verdiğin söz tutuldu.']]); }
        if (yalniz) D.soyle([['not', `${kim} ayağa kalktı. "Çantayı ben taşıyayım bundan sonra" dedi.`]]); } }]);
  },
  /* Kenan: bağışlanınca ya da öldürülünce */
  dusmanOldu(D, e, nasil) {
    if (e.tur !== 'kenan') return;
    Anlati.olay('kenan_cizim');
    if (nasil === 'bagisla') { Anlati.secim('kenan', 'bagisla', 'Kör Ocak\'ta Kenan\'ı sisten döndürdün.');
      D.soyle([['not', 'Kask düştü. Altında kırklarında bir adam. Cebinde ıslak, katlanmış bir kâğıt: tebeşirle bir kadın, bir kız ve kasklı bir adam. Altında büyük harflerle: MERVE.'], ['kenan', 'Kuyudan kâğıtlar düşerdi. Ayda bir. Kimin attığını bilmiyordum.'], ['kenan', 'Melisa... Kaç yıl oldu?'], ['goko', 'Dokuz. Merve sekiz yaşında. Her ay kuyuya bir çizim atıyor.']]); }
    else { Anlati.secim('kenan', 'bitir', 'Kör Ocak\'ta Kenan\'ı öldürdün.'); D.soyle([['not', 'Kenan yere çöktü. Cebinden ıslak, katlanmış bir kâğıt düştü: tebeşirle bir kadın, bir kız ve kasklı bir adam. Altında büyük harflerle: MERVE.']]); }
  },
};

/* ---------------- görev nesneleri (Ö) ---------------- */
GOREV_NESNE.magara_garnizon = ['emir_defteri'];
GOREV_NESNE.magara_sumuk = ['yalniz_iz'];
Object.assign(GorevEk.EK, {
  emir_defteri: {                                                                // Duman'ın emir defteri: Meclis yargısı için kanıt
    istem: () => Anlati.h.kanit.emir_defteri ? null : 'emir defteri',
    etkiles: D => { if (Anlati.h.kanit.emir_defteri) return true; Anlati.h.kanit.emir_defteri = true; Anlati.olay('emir_defteri'); Sound.sfx('secret');
      D.soyle([['not', 'Masada mühürlü bir defter. Her sayfada bir köy adı, bir tarih ve aynı söz: "Unutturuldu."'], ['not', 'İlk sayfa otuz yıl önce: Fener. Son sayfa boş; başlığı yazılmış: Kayın Köyü.'], ['not', '*Kanıt: Duman\'ın emir defteri.*']]);
      D.kaydet(); return true; } },
  yalniz_iz: {                                                                   // Sümüklü Dehliz: yalnız inenin izi (intikamdan susulduysa) ya da ölü bir madencinin lambası
    istem: () => Anlati.oldu('yalniz_iz') ? null : Anlati.oldu('yalniz_intikam') ? 'yırtık bir şal' : 'sönük lamba',
    etkiles: D => { if (Anlati.oldu('yalniz_iz')) return true; Anlati.olay('yalniz_iz');
      if (Anlati.oldu('yalniz_intikam')) { const kim = Anlati.oldu('pitircik_oldu_kavusur') ? 'Rıfat' : 'Posta Ustası Kâmil';
        D.soyle([['not', `Bir şal parçası, dikene takılmış. ${kim}'in. Kan yok; sürüklenmiş.`], ['not', 'İzler dehlizin dibine, çizme izlerinin olduğu yere gidiyor.']]); }
      else { D.d.yag = Math.min(YAG_MAX, D.d.yag + 20); D.ses('dolum'); D.soyle([['not', 'Ölü bir madencinin lambası. İçinde biraz yağ kalmış; fenerine boşalttın.']]); }
      D.kaydet(); return true; } },
});
/* Garnizon Kapısı'nın verisi (Phase 5.3 > 6: gerçek tuş testinde kapının istemi hiç çıkmıyordu; oda Galeri tarafından dolaşılarak bulunuyordu). WORLD > 3.1: en az iki yol */
HIKAYE_VERI.grupKapi.magara_garnizon_kapi_T = { grup: 'saray', ad: 'Garnizon Kapısı', oda: 'magara_garnizon_kapi', bas: 'magara_garnizon_kapi',
  metin: [['not', 'Demir kuşaklı bir kapı, üstünde Saray\'ın mührü. Gözetleme deliğinin arkasında bir göz.'], ['muhafiz', 'Parola.']],
  yollar: { itibar: 'Saray\'ın işi. Aç.', rusvet: 'Parola niyetine akçe uzat', golge: 'Gölge Efsunu\'yla kapının altından süzül', zorla: 'Menteşeleri kır' },
  itibarSatir: [['muhafiz', '...Geç. Yüzünü görmedim.']], rusvetSatir: [['muhafiz', 'Parola doğru. Bu ayki maaştan da fazla.']],
  golgeSatir: [['not', 'Kapının altındaki aralık bir gölgeye yetti. Göz seni aramayı sürdürdü.']], zorlaSatir: [['not', 'Kapı içeri devrildi. Bütün garnizon bu sesi duydu.']],
  ek: [{ metin: 'Koru\'da bıraktığın muhafıza bak.', kosul: ['olay:silah_mizrak'], yol: 'mizrak', satirlar: [['not', 'Muhafız başını çevirdi. Sürgü içeriden, sessizce çekildi.']] }] };
