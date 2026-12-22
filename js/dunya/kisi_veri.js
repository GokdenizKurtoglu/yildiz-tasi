'use strict';
/* Yıldız Taşı: NPC veritabanı (ROADMAP 4.4; yönerge Bölüm 19). Merkezi ve düzenlenebilir: adlar geçicidir, kullanıcı yeniden adlandırıp yazacak.
   Alanlar:
     ad, figur (js/dunya/figur.js > Figur.TIP), gorunus, kisilik, grup (itibar bağı), konusmaci (ORMAN.konusmaci anahtarı)
     yer: { oda, tx, ty }  (ty: ayağın bastığı satırın üstü, düşmanlar gibi)
     tur: 'konus' | 'satici' | 'gorev'      etkileşim türü (satıcı: js/dunya/ekonomi.js)
     iliski: { guven, korku, borc }          liderle başlangıç ilişkisi (js/dunya/anlati.js > Iliski)
     gorun: koşul                            görünme koşulu (koşul dili)
     durumlar: { durum: { figur, yer, iz, gizli } }   durum değişince görünüş/yer değişir; iz: ölünce/kaybolunca yerinde kalan not
     gecis: [ { olay, durum, yer } ]         bir olay yaşanınca durum değişimi (taşınma, ölüm, kayıp); bir kez
     diyalog: { genel: [...], dost: [...], mesafeli: [...], dusman: [...], korkar: [...], borclu: [...] } ya da durum adına göre aynı yapı
              tekrar edilebilir genel satırlar (sırayla); olaya bağlı tek seferlik satırlar tepki havuzunda (kanal 'npc', kim: id)
     eylemler: [ { metin, kosul, ... } ]     konuşmanın sonunda seçenekler (Secenek); işleyiciler js/dunya/kisi.js > Kisi.EYLEM */
const KISI_VERI = {
  tolga: {
    ad: 'Tolga Hoca', figur: 'tolga', konusmaci: 'tolga', grup: null, tur: 'satici', satici: 'tolga',
    gorunus: 'Ellilerinde, uzun kahverengi palto, kehribar şeritli yaka, yuvarlak gözlük; sırtında katlanır tezgâh.',
    kisilik: 'Sıradan bir tüccar. Her gruba mal ve bilgi satar; kimseye bağlı değil. Fiyatla konuşur, sesini hiç yükseltmez.',
    yer: { oda: 'kenar', tx: 19, ty: 10 }, iliski: { guven: 0, korku: 0, borc: 0 },
    gecis: [
      { olay: 'secim:ninni=teslim', durum: 'tasindi', yer: { oda: 'mum_sofrasi', tx: 5, ty: 16 } },   // Tarikat ormanı tutunca onların sofrasına taşınır
    ],
    durumlar: { tasindi: {} },
    diyalog: {
      mesafeli: [['tolga', 'Akçe, yağ, barut. Sırayla değil; hangisi varsa.'], ['tolga', 'Sis tezgâhı sevmez. Ben de sisi sevmem. Anlaşıyoruz.'],
        ['tolga', 'Bilgi de satarım. Kime sattığımı sorma; o da bilgidir.']],
      dost: [['tolga', 'Sana bir şey söyleyeyim, bedava: bugün kimseye bedava bir şey söyleme.'], ['tolga', 'İyi müşteri, iyi hatırlanır. Bu vadide az şey hatırlanıyor.']],
      borclu: [['tolga', 'Sana borcum var, unutmadım. Unutmak bu vadide pahalı.']],
      korkar: [['tolga', 'Fiyatlar uygun. Herkese. Özellikle sana.']],
      dusman: [['tolga', 'Bugün kapalıyım. Sana.']],
      tasindi: { genel: [['tolga', 'Tezgâh nereye, para oraya. Tarikat ekmek dağıtıyor; ekmeği alanın cebinde para kalıyor.']] },
    },
    eylemler: [{ metin: 'Tezgâha bak.', dukkan: 'tolga' }],
  },
  mumcu: {
    ad: 'Mumcu Hasan', figur: 'mumbaci', konusmaci: 'mumcu', grup: 'tarikat', tur: 'satici', satici: 'mumcu',
    gorunus: 'Sakallı, iri; cübbesinin kolları sıvalı. Ellerinde balmumu ve yağ lekesi.',
    kisilik: 'Tarikat\'ın mum ve yağ ustası. Satar ama pazarlık etmez; Tarikat\'ın dostuna ucuz, düşmanına hiç.',
    yer: { oda: 'mum_sofrasi', tx: 15, ty: 16 }, iliski: { guven: 0, korku: 0, borc: 0 },
    diyalog: {
      mesafeli: [['mumcu', 'Mum, yağ, ekmek. Işık parasızdır; mumu değil.'], ['mumcu', 'Sofraya oturmak istersen otur. Kalkmak istersen o da olur. Çoğu kalkmaz.']],
      dost: [['mumcu', 'Sana yağı yarı fiyatına bile veririm. Ama verdiğimi kimseye söyleme; Nur Ana kıskanç değildir, ben kıskancım.']],
      dusman: [['mumcu', 'Sana satacak bir şeyim yok. Mumları devirenler kendi ışığını bulsun.']],
    },
    eylemler: [{ metin: 'Mallara bak.', dukkan: 'mumcu' }],
  },
  kova: {
    ad: 'Kova Nine', figur: 'kova', konusmaci: 'kova', grup: 'meclis', tur: 'konus',
    gorunus: 'Altmışlarının sonunda, koyu şal, kırmızı başörtüsü; sırtında boş yağ şişeleri bağlı bir sepet.',
    kisilik: 'Köy Meclisi adına yağ topluyor. Ev sayar, insan saymaz. Bekçileri hatırlayan ama susan kuşaktan.',
    yer: { oda: 'kenar', tx: 33, ty: 10 }, iliski: { guven: 5, korku: 0, borc: 0 },
    gecis: [{ olay: 'kova_koye_dondu', durum: 'tasindi', yer: null }],
    durumlar: { tasindi: { iz: 'Kova Nine\'nin sepeti burada değil. Yerde, köyün yönünü gösteren kireçle çizilmiş bir ok.' } },
    diyalog: {
      genel: [['kova', 'On iki ev. Dünkü sayı on üçtü.'], ['kova', 'Yağ yağdır. Kimin elinden geldiği sonra konuşulur.'],
        ['kova', 'Feneri olan siste yaşar. Olmayan sisli olur. Otuz yıl önce de böyleydi; kimse hatırlamıyor.']],
      dost: [['kova', 'Sen iyi çocuksun. Bunu kimseye söyleme; iyi çocukları ilk onlar alıyor.']],
    },
    eylemler: [{ metin: 'Bir şişe fener yağı ver.', kosul: ['yagSise>=1'], yagVer: true }],
  },
  mumbaci: {
    ad: 'Mum Bacı', figur: 'mumbaci', konusmaci: 'mumbaci', grup: 'tarikat', tur: 'gorev',
    gorunus: 'Otuzlarında, soluk cübbe, kehribar şerit; elinde hiç sönmeyen kısa bir mum.',
    kisilik: 'Işık Tarikatı\'nın öncüsü. Yumuşak konuşur, hiç tehdit etmez; istediğini hep "merhamet" diye söyler.',
    yer: { oda: 'sisli_gecit', tx: 6, ty: 16 }, iliski: { guven: 0, korku: 0, borc: 0 },
    gecis: [
      { olay: 'secim:ninni=hatirlat', durum: 'kayip' },                                   // Tarikat ormandan çekilir; mumu yerinde kalır
    ],
    durumlar: { kayip: { iz: 'Mum Bacı\'nın mumu taşın üstünde, hâlâ yanıyor. Kendisi yok. Mumun dibine bir şey kazınmış: "Unutmak merhamettir."' } },
    diyalog: {
      mesafeli: [['mumbaci', 'Unutmak bir merhamettir. Bunu herkes geç öğrenir.'], ['mumbaci', 'Sisliler acı çekiyor. Biz acıyı dindiriyoruz. Gerisi ayrıntı.']],
      dost: [['mumbaci', 'Sofra açık. Işık seninle.']],
      dusman: [['mumbaci', 'Işığını boşa yakıyorsun, yolcu. Yağ pahalı.']],
    },
  },
  ninni: {
    ad: 'Ninni Ana', figur: 'ninni', konusmaci: 'ninni', grup: null, tur: 'gorev',
    gorunus: 'Uzun, yırtık bir örtü; yüzü yok. Kovuğun dibinde, kucağında hiçbir şey olmayan bir beşiği sallıyor.',
    kisilik: 'Saray baskınında çocuğunu kaybetmiş, bunu unutturulmuş bir anne. Sis onu kayıp çocukları toplayan bir şeye çevirdi.',
    yer: { oda: 'ninni_yuva', tx: 21, ty: 12 }, iliski: { guven: 0, korku: 0, borc: 0 },
    gorun: [() => typeof Dilim !== 'object' || !Dilim.savasta()],                   // dövüşte konuşulmaz (Phase 5.1: boss)
    gecis: [
      { olay: 'secim:ninni=teslim', durum: 'olu' },
      { olay: 'secim:ninni=hatirlat', durum: 'hatirladi' },
      { olay: 'secim:ninni=uyut', durum: 'uyudu' },
      { olay: 'secim:ninni=bitir', durum: 'olduruldu' },
    ],
    durumlar: {
      olu: { iz: 'Yuvanın dibinde sönmüş bir Tarikat mumu ve boş bir beşik. Ninni sesi kesilmiş. Kimse sallamıyor.' },
      olduruldu: { gizli: true, iz: 'Kökten bir beşik, ikiye ayrılmış. Yanında yırtık bir örtü; sis gibi, ama dağılmıyor.' },
      hatirladi: { figur: 'ninni_insan' },
      uyudu: {},
    },
    diyalog: {
      genel: [['ninni', 'Şşş. Uyuyorlar. Bir tanesi eksik. Hep bir tanesi eksik.'], ['ninni', 'Saydım. Yine saydım. Kaç taneydiler?']],
      hatirladi: { genel: [['ninni', 'Ayaz. Oğlumun adı Ayaz\'dı. Otuz yıl bir ninninin içinde saklandım.'], ['ninni', 'Saray onu mutfağa aldı. Saray her şeyi mutfağa alır.']] },
      uyudu: { genel: [['not', 'Ninni Ana uyuyor. Dudakları kıpırdıyor: dördüncü dize, durmadan.'], ['not', 'Uykusunda bir şey sayıyor. Bu sefer sayı tutuyor.']] },
    },
    eylemler: [
      { metin: 'Ninniyi söyle.', kosul: [() => typeof Dilim === 'object' && Dilim.dizeSay() >= 4, 'npc:ninni=normal'], fn: () => Gorev.ninni('uyut') },
      { metin: 'Merve\'yi geri ver.', kosul: ['npc:ninni=normal', () => typeof Dilim === 'object' && !!Dilim.boss && !Dilim.boss.sil], fn: () => Dilim.savasBaslat() },
      { metin: 'Tarikat\'ın mumunu yak.', kosul: ['olay:mumbaci_teklif', 'npc:ninni=normal'], fn: () => Gorev.ninni('teslim') },
      { metin: '"Ayaz."', kosul: ['kanit:ninni_defter', 'npc:ninni=normal'], fn: () => Gorev.ninni('hatirlat') },
    ],
  },
  /* ---------------- Phase 5.1: önsöz ve orman ---------------- */
  melisa: {
    ad: 'Melisa', figur: 'melisa', konusmaci: 'melisa', grup: 'meclis', tur: 'konus',
    gorunus: 'Kırklarında; koyu yün ceket, kahverengi atkı, topuz. Elleri hep bir işle meşgul.',
    kisilik: 'Köyün muhtarı, Merve\'nin annesi. Kalabalığı yatıştırır, kendi korkusunu kimseye göstermez.',
    yer: { oda: 'koy_meydan', tx: 18, ty: 10 }, iliski: { guven: 30, korku: 0, borc: 0 },
    gecis: [{ olay: 'toren', durum: 'ariyor' }, { olay: 'merve_bulundu', durum: 'evde', yer: { oda: 'koy_bahce', tx: 11, ty: 10 } }],
    durumlar: { ariyor: {}, evde: {} },
    diyalog: {
      genel: [['melisa', 'Merve bütün gün kuleye çıkıp indi. Bir şey görmüş, söylemiyor.'], ['melisa', 'Kont her yıl geç gelir. Işık onu bekler; biz de.']],
      ariyor: { genel: [['melisa', 'Bahçeye koştu. Ormana. Göko, ormana.'], ['melisa', 'Kova Nine kapıları sayıyor. Ben bir kapıyı sayıyorum.']] },
      evde: { genel: [['melisa', 'Kapım açık. Ne zaman istersen.'], ['melisa', 'Merve geceleri çiziyor. Ben izin veriyorum artık.']] },
    },
  },
  merve: {
    ad: 'Merve', figur: 'merve', konusmaci: 'merve', grup: 'meclis', tur: 'konus', cocuk: true,
    gorunus: 'Sekiz yaşında; büyük bir ceket, açık renk atkı. Cepleri tebeşir dolu.',
    kisilik: 'Haritalar çizer. Başkalarının görmediğini görür; sislilerle konuşabilen tek kişi. Asla ölmez.',
    yer: { oda: 'koy_meydan', tx: 20, ty: 10 }, iliski: { guven: 40, korku: 0, borc: 0 },
    gecis: [{ olay: 'toren', durum: 'kayip' }, { olay: 'merve_bulundu', durum: 'evde', yer: { oda: 'koy_bahce', tx: 15, ty: 10 } }],
    durumlar: { evde: {} },
    diyalog: {
      genel: [['merve', 'Haritamda dört kişi var. Siz. Ortada da bir yıldız.'], ['merve', 'Sis kokusu geliyor. Kimse duymuyor.']],
      evde: { genel: [['merve', 'Ormanı çizdim. Sen buradasın, Kayın burada. Kadın da burada; uyuyor ya da uyumuyor.'], ['merve', 'Kökler bana yolu gösterdi. Sana da gösterir mi?']] },
    },
  },
  pitircik: {
    ad: 'Pıtırcık', figur: 'pitircik', konusmaci: 'pitircik', grup: 'meclis', tur: 'gorev',
    gorunus: 'On yedi yaşında; koyu ceket, omzunda kehribar kayışlı posta çantası, kızıl saç.',
    kisilik: 'Köyün posta çırağı; şenlik günü ilk iş günüydü. Yedi kuzeni oduncu kampında çalışıyordu. Dileği: dağın öbür yanına mektup götürmek. Korkusu: emanet edilen mektubun yanlış ele geçmesi. Saray onu G.\'nin mektubu yüzünden öldürtür (Phase 5.1 tamamlama; her oynayışta).',
    yer: { oda: 'kamp', tx: 3, ty: 10 }, iliski: { guven: 0, korku: 0, borc: 0 },
    gecis: [{ olay: 'secim:kuzenler=kurtuldu', durum: 'evde', yer: { oda: 'koy_sokak', tx: 11, ty: 10 } }, { olay: 'secim:kuzenler=kayboldu', durum: 'yalniz' },
      { olay: 'pitircik_oldu_kavusur', durum: 'olu_kavusur', yer: { oda: 'koy_sokak', tx: 11, ty: 10 } },
      { olay: 'pitircik_oldu_yalniz', durum: 'olu_yalniz', yer: { oda: 'koy_sokak', tx: 11, ty: 10 } },
      { olay: 'pitircik_oldu_yarim', durum: 'olu_yarim', yer: { oda: 'koy_sokak', tx: 11, ty: 10 } }],
    durumlar: {
      evde: {}, yalniz: {},
      olu_kavusur: { gizli: true, iz: 'Pıtırcık\'ın posta çantası kuzenlerinin kapısına asılı. İçinde dağıtılmamış mektuplar; birinin üstünde senin adın yazılı, mühürlü.' },
      olu_yalniz: { gizli: true, iz: 'Pıtırcık\'ın posta çantası yolun ortasında; kapağı kesik. Mektuplar saçılmış; birinin üstünde senin adın yazılı, mühürlü.' },
      olu_yarim: { gizli: true, iz: 'Pıtırcık\'ın posta çantası Melisa\'nın kapısına on adım kala. Mektuplar sırayla dizilmiş; birinin üstünde senin adın yazılı, mühürlü.' },
    },
    diyalog: {
      genel: [['pitircik', 'Kaç tanesini gördün? Sayıyorum. Sayıyorum.'], ['pitircik', 'Mektupları dağıtamadım. Adresler değişmedi ama insanlar değişti.']],
      evde: { genel: [['pitircik', 'Dördü eve döndü. Adlarını hatırlamıyorlar ama kapıyı biliyorlar.'], ['pitircik', 'Melisa\'nın mektubu hâlâ bende. Beraber götürecektik, unutmadın değil mi?']] },
      yalniz: { genel: [['pitircik', 'Saydım. Dördü öldü. Ötekiler gelmeyecek.'], ['pitircik', 'Melisa\'ya bir mektup götürmem lazım. Yalnız gitmek istemiyorum.']] },
    },
  },
  oncu: {
    ad: 'Öncü Selim', figur: 'oncu', konusmaci: 'oncu', grup: 'tarikat', tur: 'gorev',
    gorunus: 'Otuzlarında; soluk cübbe, başlık, kehribar şerit. Kucağında mumlarla çevrili, örtülü bir şey.',
    kisilik: 'Işık Tarikatı\'nın orman öncüsü. Kayın\'ın köküne düşen parçayı bulan o. Kibar konuşur; istediğini merhamet diye sunar.',
    yer: { oda: 'kayin_dibi', tx: 14, ty: 10 }, iliski: { guven: 0, korku: 0, borc: 0 },
    gecis: [{ olay: 'parca_zorla', durum: 'gitti', yer: null }],
    durumlar: { gitti: {} },
    eylemler: [
      { metin: 'Parça sizde kalsın.', kosul: ['!olay:parca_karar'], olay: 'parca_karar', fn: () => { Anlati.secim('orman_parcasi', 'birak', 'Taşın orman parçasını Tarikat\'a bıraktın.'); Itibar.degis('tarikat', 10); },
        satirlar: [['oncu', 'Işık seninle. Nur Ana adını duyacak.'], ['oncu', 'Bir gün bir şeyi unutmak istersen, kapımız açık.']] },
      { metin: 'Parçayı bana ver. Şimdi.', kosul: ['!olay:parca_karar'], olay: 'parca_karar', fn: () => { Parca.al('p1', 'calma'); Anlati.secim('orman_parcasi', 'zorla', 'Taşın orman parçasını Tarikat\'tan zorla aldın.'); Anlati.olay('parca_zorla'); },
        satirlar: [['oncu', 'Al. Işık zorla alınmaz ama sen alırsın. Bunu Nur Ana\'ya da söyleyeceğim.'], ['not', 'Parça elinde sıcak; nabız gibi atıyor. Öncü mumlarını söndürüp gitti.']] },
      { metin: 'Bir şişe fener yağı karşılığı.', kosul: ['!olay:parca_karar', 'yagSise>=1'], olay: 'parca_karar', fn: () => { Anlati.h.yagSise--; Parca.al('p1', 'pazarlik'); Anlati.secim('orman_parcasi', 'pazarlik', 'Taşın orman parçasını bir şişe yağla aldın.'); },
        satirlar: [['oncu', 'Yağ ışıktır. Işık ışıkla takas edilir. Al.']] },
      { metin: 'Ninni Ana\'yı size bırakırım. Parça bende kalsın.', kosul: ['!olay:parca_karar', '!olay:secim:ninni'], olay: 'parca_karar', fn: () => { Parca.al('p1', 'pazarlik'); Anlati.secim('orman_parcasi', 'soz', 'Parça karşılığında Ninni Ana\'yı Tarikat\'a söz verdin.'); Anlati.olay('ninni_soz'); },
        satirlar: [['oncu', 'Söz ışıktır. Tutulmayan söz gölge. Mumu Mum Bacı verir; yakmak sana kalır.']] },
    ],
    diyalog: {
      genel: [['oncu', 'Işık seninle. Kayın dinliyor; biz de.'], ['oncu', 'Acı unutulunca biter. Bunu herkes geç öğrenir.']],
      gitti: { genel: [] },
    },
  },
  donen: {
    ad: 'Sisten Dönen', figur: 'koylu', konusmaci: 'donen', grup: 'meclis', tur: 'konus',
    gorunus: 'Kırklarında bir oduncu; ceketi hâlâ ıslak, elleri titriyor.',
    kisilik: 'Bağışlanan ilk sisli. Adını hatırlamıyor; köyün yolunu da. Ormanın kenarından öteye geçemiyor.',
    yer: { oda: 'kenar', tx: 25, ty: 10 }, gorun: ['merhamet:bagisla>=1'], iliski: { guven: 10, korku: 0, borc: 20 },
    gecis: [{ olay: 'secim:ninni=teslim', durum: 'olu' }],                                   // Tarikat ormanı "huzura" kavuşturur
    durumlar: { olu: { iz: 'Ateşin yanında taze kazılmış toprak. Üstünde yakılmış bir Tarikat mumu. Sisten dönen adam burada oturuyordu.' } },
    eylemler: [{ metin: 'Teşekkürünü kabul et.', kosul: ['iliski:donen.borc>=20', '!olay:donen_hediye'], fn: () => Sahne.baslat([{ soyle: [['donen', 'Cebimde bir şişe yağ vardı. Neden taşıdığımı bilmiyorum. Senin olsun.']] }, { olay: 'donen_hediye' }]) }],
    diyalog: {
      genel: [['donen', 'Ormanın kenarından ötesine gidemiyorum. Köyün yolunu hatırlamıyorum. Adımı da.'],
        ['donen', 'Kütükte balta sallıyordum. Neden? Kış için mi? Kimin kışı için?']],
    },
  },
};
