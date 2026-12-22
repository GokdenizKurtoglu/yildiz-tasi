'use strict';
/* Yıldız Taşı: derinlik turu 5b. Yan görevler, görev nesneleri ve mevcut görevlerin derinleşmesi (veri + küçük mantık).
   Her görevde: derdi olan bir kişi (kisi), en az üç aşama, bir dönüş (gizli aşama), en az iki çözüm (sonucSecim), dünyada görünen sonuç, ödül (odul/odulSonuc).
   Yeni harita karosu 'Ö' (görev nesnesi): GOREV_NESNE[oda] listesinden sırayla; istem ve etkileşim GorevEk'te.
   Kırılma düşüşleri HIKAYE_AYAR.kisiselGorev'de (anlatı sayıları). Yüklenme: kisi_veri.js'ten sonra (ORMAN, HIKAYE_VERI, KISI_VERI hazır). */
HIKAYE_AYAR.kisiselGorev = {
  eftu: { ver: -25, yak: -15, sakla: 6 },          // Ece'nin senedi
  mete: { koye: -25, anlat: -20, sus: 8 },         // Boş Ambar
  esref: { sakla: -20, meclis: -25, sat: 12 },     // Üç Ölçüm
  bag: 8,                                          // kişisel görevi çözülen arkadaşla bağda güven artışı
};
const ORMANA = (id, satir, sutun, ch) => { const H = ORMAN.odalar[id].harita, r = H[satir]; H[satir] = r.slice(0, sutun) + ch + r.slice(sutun + 1); };

/* ---------------- Doğan'ın Son Konağı (Sisli Koru'nun üçüncü odası; Koru Derinliği'nin doğusu) ---------------- */
ORMAN.odalar.dogan_konak = {
  ad: "Doğan'ın Konağı", x: 176, y: -34, w: 26, h: 16, karanlik: 0.5, malzeme: 'odun', sis: 0.35, ic: true, giris: [2, 13], cikmaz: true,
  harita: [
    '##########################',
    '##########################',
    '######..............######',
    '####..................####',
    '###....................###',
    '##......................##',
    '##.......====...........##',
    '##......................##',
    '##...............====...##',
    '##......................##',
    '##......................##',
    '........................##',
    '........................##',
    '...1......Ö..2...3...S..##',
    '##########################',
    '##########################',
  ],
  dekor: [["kokler", 6, 13], ["ates", 8, 13], ["mum", 20, 13]],
  notlar: {
    1: "Söndürülmüş bir ateş, yanında bir çift deri eldiven. Biri burada uzun süre beklemiş; küllerin altında on iki kış.",
    2: "Günlük, Doğan'ın el yazısıyla: \"Kanat bezini yamadım. G. gelmedi. Devriye iki kez geçti. Göko dün gece planörü çizdi; kanadı fazla uzun.\"",
    3: "Günlüğün son sayfası: \"Defterin kopyasını Posta Ustası Kâmil'e verdim. Dağın öbür yanına yürüyecek. Ben uçarsam onlar beni izler; o yürür, kimse bakmaz.\"",
  },
  ilk: [["goko", "Bir kovuk. Biri burayı ev yapmış."]],
};
for (const r of [11, 12, 13]) ORMANA('koru_derin', r, 31, '.');                     // Koru Derinliği'nin doğu duvarında geçit

/* ---------------- görev nesneleri ('Ö') ---------------- */
ORMANA('koru_derin', 13, 25, 'Ö');          // Eftu: Saray kâtibinin çantası
ORMANA('kamp_depo', 8, 3, 'Ö');             // Mete: mühürlü un çuvalları
ORMANA('kayin_dibi', 10, 20, 'Ö');          // Eşref: ölçüm noktası 1
ORMANA('sisli_gecit', 16, 21, 'Ö');         // Eşref: ölçüm noktası 2
ORMANA('sisli_koru', 17, 32, 'Ö');          // Eşref: ölçüm noktası 3
const GOREV_NESNE = {
  dogan_konak: ['dogan_karar'], koru_derin: ['eftu_senet'], kamp_depo: ['mete_un'],
  kayin_dibi: ['olcum_1'], sisli_gecit: ['olcum_2'], sisli_koru: ['olcum_3'],
};

/* ---------------- görevler ---------------- */
Object.assign(HIKAYE_VERI.gorev, {
  dogan: { ad: 'Doğan\'ın Son Konağı', kisi: 'Göko (babası Doğan)', tur: 'cok_asamali', baslat: ['olay:dogan_enkaz'], bitis: 'karar', sonucSecim: 'dogan_notlar',
    asamalar: [
      { id: 'iz', metin: 'Enkazın doğusunda, Koru Derinliği\'nden geçen eski ayak izleri. On iki yıllık.', tamam: ['olay:dogan_enkaz'] },
      { id: 'konak', metin: 'Koru Derinliği\'nin doğu duvarının ardında bir kovuk: babanın son konağı.', tamam: ['oda:dogan_konak'] },
      { id: 'gunluk', metin: 'Doğan\'ın günlüğünü oku.', tamam: ['olay:not_dogan_konak_2'] },
      { id: 'kopya', gizli: true, metin: 'Doğan defterin kopyasını Posta Ustası Kâmil\'e vermiş: Pıtırcık\'ın ustasına. "Dağın öbür yanına."', tamam: ['olay:not_dogan_konak_3'] },
      { id: 'karar', metin: 'Babanın günlüğüyle ne yapacaksın?', tamam: ['olay:secim:dogan_notlar'] },
    ],
    odul: { catalHak: 'pala' },
    odulSonuc: { al: { kanit: 'dogan_gunlugu', kanitAd: 'Doğan\'ın günlüğü' }, anlat: { yardim: 'ekip_dogan', yardimAd: 'arkadaşların gerçeği biliyor (Duman\'ın yargısında yanında)' }, yak: { olay: 'dogan_gunlugu_yandi' } },
    sonucMetin: { al: 'Günlüğü aldın. Kimseye söylemedin. Duman\'ın karşısına kanıtla çıkacaksın.', anlat: 'Telsizle üçüne de okudun. Mete uzun süre sustu, sonra "Biliyordum" dedi.',
      yak: 'Günlüğü ateşe attın. Kanıt değil, intikam istiyorsun. Kimse bilmeyecek.' } },
  mektuplar: { ad: 'Teslim Edilmemiş Mektuplar', kisi: 'Pıtırcık', tur: 'getirme', baslat: ['olay:mektuplar_alindi'], bitis: 'hepsi', sonucSecim: 'mektuplar',
    asamalar: [
      { id: 'canta', metin: 'Pıtırcık\'ın çantasında üç mektup var: Kova Nine\'ye, Tolga Hoca\'ya, Melisa\'ya. Zarflarda Saray\'ın "Tutuldu" mührü: Pıtırcık onları posta odasından kaçırmış. Okumak ya da okumamak senin elinde.', tamam: ['olay:mektuplar_alindi'] },
      { id: 'kova', metin: 'Kova Nine\'nin mektubu.', tamam: ['olay:mektup_kova_bitti'] },
      { id: 'tolga', metin: 'Tolga Hoca\'nın mektubu.', tamam: ['olay:mektup_tolga_bitti'] },
      { id: 'tolga_sir', gizli: true, metin: 'Tolga\'nın mektubu bir makbuz: Doğan\'ın uçuş gününü Saray\'a o satmış. Pıtırcık\'ın yolunu da.', tamam: ['olay:mektup_tolga_okundu'] },
      { id: 'melisa', metin: 'Melisa\'nın mektubu.', tamam: ['olay:mektup_melisa_bitti'] },
      { id: 'hepsi', metin: 'Pıtırcık\'ın son işi bitti.', tamam: ['olay:secim:mektuplar'] },
    ],
    odulSonuc: { okumadin: { aracYuk: 'duduk', ad: 'Pıtırcık\'ın posta çantası' }, okudun: { kanit: 'mektup_sirlari', kanitAd: 'üç mektubun sırları' }, karisik: { akce: 10 } },
    sonucMetin: { okumadin: 'Üç mektubu da mühürlü teslim ettin. Pıtırcık gibi.', okudun: 'Üçünü de okudun. Artık üç evin sırrını biliyorsun.', karisik: 'Bazılarını okudun, bazılarını okumadın.' } },
  eftu_senet: { ad: 'Ece\'nin Senedi', kisi: 'Eftu', tur: 'kisisel', baslat: [a => a.kosul('olay:eftu_senet_istek') || a.kosul('olay:senet_bulundu')], bitis: 'karar', sonucSecim: 'eftu_senet',
    asamalar: [
      { id: 'istek', metin: 'Eftu: Saray kâtibi ormanda bir çanta taşıyor; içinde kardeşi Ece\'nin borç senedi.', tamam: [a => a.kosul('olay:eftu_senet_istek') || a.kosul('olay:senet_bulundu')] },
      { id: 'bul', metin: 'Kâtibin çantasını bul (Koru Derinliği).', tamam: ['olay:senet_bulundu'] },
      { id: 'odenmis', gizli: true, metin: 'Senet on iki yıl önce ödenmiş. Ödeyen: Doğan. Saray Ece\'yi yine de bırakmamış.', tamam: ['olay:senet_okundu'] },
      { id: 'karar', metin: 'Senetle ne yapacaksın?', tamam: ['olay:secim:eftu_senet'] },
    ],
    odulSonuc: { ver: { yardim: 'eftu', yardimAd: 'Eftu (2. perdede bir kez yanında)' }, yak: { olay: 'senet_yandi' }, sakla: { kanit: 'ece_seneti', kanitAd: 'Ece\'nin ödenmiş senedi' } },
    sonucMetin: { ver: 'Senedi Eftu\'ya götürdün. Kimin ödediğini okuyunca bir süre konuşmadı.', yak: 'Senedi yaktın. Saray\'ın elinde Ece\'ye dair bir kâğıt eksildi; Eftu bilmiyor.',
      sakla: 'Senedi kanıt diye sakladın. Eftu sormadı. Sana bakışı değişti.' } },
  mete_ambar: { ad: 'Boş Ambar', kisi: 'Mete', tur: 'kisisel', baslat: [a => a.kosul('olay:mete_ambar_istek') || a.kosul('olay:un_bulundu')], bitis: 'karar', sonucSecim: 'mete_ambar',
    asamalar: [
      { id: 'istek', metin: 'Mete: köyün ambarı boş. Saray un çuvallarını oduncu kampına çekmiş.', tamam: [a => a.kosul('olay:mete_ambar_istek') || a.kosul('olay:un_bulundu')] },
      { id: 'cuval', metin: 'Çuvalları bul (Kütük Deposu).', tamam: ['olay:un_bulundu'] },
      { id: 'muhur', gizli: true, metin: 'Çuvallarda Tarikat\'ın mührü. Altta kâtip notu: "Tarikat\'a teslim. Bağış diye dağıtılacak." Mete\'nin oturduğu sofra bu un.', tamam: ['olay:un_muhur'] },
      { id: 'karar', metin: 'Unla ve öğrendiğinle ne yapacaksın?', tamam: ['olay:secim:mete_ambar'] },
    ],
    odulSonuc: { koye: { satici: 'firin', saticiAd: 'köy fırını', olay: 'ambar_koye' }, anlat: { kanit: 'tarikat_un_muhuru', kanitAd: 'Tarikat\'ın un mührü' }, sus: { akce: 12 } },
    sonucMetin: { koye: 'Çuvalların yerini Meclis\'e bildirdin. Gece araba gitti. Köy fırını yeniden yandı.', anlat: 'Mete\'ye mührü anlattın. Bir şey demedi; o akşam sofraya gitmedi.',
      sus: 'Sustun. Tarikat unu "bağış" diye dağıtmaya devam etti. Mete sofrada.' } },
  esref_olcum: { ad: 'Üç Ölçüm', kisi: 'Eşref', tur: 'kisisel', baslat: ['olay:esref_olcum_istek'], bitis: 'karar', sonucSecim: 'esref_olcum',
    asamalar: [
      { id: 'istek', metin: 'Eşref: sisin nereden geldiğini ölçmek istiyor. Fener yanarken üç noktada ölçü al.', tamam: ['olay:esref_olcum_istek'] },
      { id: 'o1', metin: 'Kayın Dibi\'ndeki ölçüm.', tamam: ['olay:olcum_1'] },
      { id: 'o2', metin: 'Sisli Geçit\'teki ölçüm.', tamam: ['olay:olcum_2'] },
      { id: 'o3', metin: 'Sisli Koru\'daki ölçüm.', tamam: ['olay:olcum_3'] },
      { id: 'iz', gizli: true, metin: 'Üç ölçüm aynı yönü gösteriyor: Sis Kulesi. Sinyalin içinde Eşref\'in kendi ayar deseni var.', tamam: ['olay:olcum_tamam'] },
      { id: 'karar', metin: 'Ölçümlerle ne yapacaksın?', tamam: ['olay:secim:esref_olcum'] },
    ],
    odulSonuc: { sakla: { yardim: 'esref', yardimAd: 'Eşref (Duman\'ın karanlığında bir işaret fişeği)' }, meclis: { kanit: 'isik_olcumleri', kanitAd: 'Eşref\'in ışık ölçümleri' }, sat: { akce: 25 } },
    sonucMetin: { sakla: 'Ölçümleri Eşref\'e verdin, kimseye söylemedin. "Hesabı bende kalsın" dedi.', meclis: 'Ölçümleri Eşref\'in adıyla Meclis\'e gönderdin. Adı ilk kez bir tutanakta.',
      sat: 'Ölçümleri Tolga\'ya sattın. Kimin alacağını sormadın.' } },
});
/* mevcut dört görevin derinleşmesi: sonuca göre ödül, kişi; Kova'ya gizli dönüş (Ninni: defter, Kuzenler: Pıtırcık, Saadet: ad zaten vardı) */
Object.assign(HIKAYE_VERI.gorev.ninni, { kisi: 'Ninni Ana (Gülsüm)', odulSonuc: {
  uyut: { yardim: 'ninni', yardimAd: 'Ninni Ana\'nın ninnisi (Mağara\'da yarasaları uyutur)' }, hatirlat: { kanit: 'gulsum_taniklik', kanitAd: 'Gülsüm\'ün tanıklığı' },
  teslim: { akce: 15, satici: 'mumcu_ucuz', saticiAd: 'Mumcu Hasan yarı fiyatına' }, bitir: { aracYuk: 'zincir', ad: 'Ninni Ana\'nın beşik zinciri' } } });
Object.assign(HIKAYE_VERI.gorev.kuzenler, { kisi: 'Pıtırcık', odulSonuc: { kurtuldu: { yardim: 'kuzenler', yardimAd: 'kuzenler (Mağara girişinde kütük köprüsü kuracaklar)', akce: 6 }, kayboldu: { barut: 4, testi: 2 } } });
Object.assign(HIKAYE_VERI.gorev.kova, { kisi: 'Kova Nine', odul: { merhemEk: 1, ad: 'Kova Nine\'nin ardıç merhemi' } });
HIKAYE_VERI.gorev.kova.asamalar.splice(2, 0, { id: 'onikinci', gizli: true, metin: 'On ikinci ev Doğan\'ın evi. Kova Nine on iki yıldır onun lambasını kendi yağından yakıyor.', tamam: ['koy:yag>=2'] });
Object.assign(HIKAYE_VERI.gorev.saadet, { kisi: 'Saadet ve Sisten Dönen', odul: { akce: 8, kanit: 'saadet_adi', kanitAd: 'Saadet\'in adı (Tarikat istemiş)' } });

/* ---------------- etkiler (kırılma, itibar, ilişki) ---------------- */
{ const K = HIKAYE_AYAR.kisiselGorev, E = HIKAYE_VERI.etki;
  Object.assign(E, {
    'secim:eftu_senet=ver': { rupt: { eftu: K.eftu.ver }, iliski: { 'bag:eftu-goko': { guven: K.bag } }, fac: { saray: -5 } },
    'secim:eftu_senet=yak': { rupt: { eftu: K.eftu.yak }, fac: { saray: -8 } },
    'secim:eftu_senet=sakla': { rupt: { eftu: K.eftu.sakla } },
    'secim:mete_ambar=koye': { rupt: { mete: K.mete.koye }, iliski: { 'bag:goko-mete': { guven: K.bag } }, fac: { meclis: 10, saray: -5, tarikat: -5 }, koy: { pencere: 1 } },
    'secim:mete_ambar=anlat': { rupt: { mete: K.mete.anlat }, fac: { tarikat: -10 } },
    'secim:mete_ambar=sus': { rupt: { mete: K.mete.sus }, fac: { tarikat: 5 } },
    'secim:esref_olcum=sakla': { rupt: { esref: K.esref.sakla }, iliski: { 'bag:esref-goko': { guven: K.bag } } },
    'secim:esref_olcum=meclis': { rupt: { esref: K.esref.meclis }, fac: { meclis: 8 } },
    'secim:esref_olcum=sat': { rupt: { esref: K.esref.sat }, fac: { saray: 5 } },
    'secim:dogan_notlar=anlat': { iliski: { 'bag:goko-mete': { guven: 10 }, 'bag:eftu-goko': { guven: 6 }, 'bag:esref-goko': { guven: 6 } }, rupt: { mete: -10 } },
    'secim:dogan_notlar=yak': { fac: { bekciler: 5 } },
    mektup_kova_muhurlu: { iliski: { kova: { guven: 12 } }, koy: { pencere: 1 } },
    mektup_kova_acik: { iliski: { kova: { guven: -10 } } },
    mektup_tolga_yuzles: { iliski: { tolga: { korku: 30, borc: 40 } } },
    mektup_tolga_meclis: { fac: { meclis: 10 }, npc: { tolga: 'surgun' } },
    mektup_melisa_muhurlu: { iliski: { melisa: { guven: 10 } } },
    mektup_melisa_acik: { iliski: { melisa: { guven: -6 } } },
  }); }

/* ---------------- NPC: mektup eylemleri, köydeki Kova Nine, sürgün Tolga, köy fırını ---------------- */
KISI_VERI.kova.gecis.push({ olay: 'dilim_bitti', durum: 'koyde', yer: { oda: 'koy_sokak', tx: 6, ty: 10 } });
KISI_VERI.kova.durumlar.koyde = {};
KISI_VERI.kova.diyalog.koyde = { genel: [['kova', 'Çocuğu gömdük. Adını taşa ben kazıdım; harfleri biliyordum.'], ['kova', 'Ev sayıyorum hâlâ. Bir eksik.']] };
KISI_VERI.tolga.durumlar.surgun = { gizli: true, iz: 'Tolga\'nın tezgâhının izleri. Meclis onu vadiden çıkardı.' };
for (const [kim] of [['kova'], ['tolga'], ['melisa']]) {
  KISI_VERI[kim].eylemler = KISI_VERI[kim].eylemler || [];
  KISI_VERI[kim].eylemler.unshift({ metin: 'Pıtırcık\'ın mektubunu ver.', kosul: [() => GorevEk.mektup(kim) === 'elde'], fn: () => GorevEk.mektupVer(kim) });
}
KISI_VERI.kova.eylemler.push({ metin: 'Fırına bak.', kosul: ['olay:satici_firin'], dukkan: 'firin' });
HIKAYE_VERI.satici.firin = { ad: 'Köy fırını', npc: 'kova', grup: 'meclis', stok: [{ esya: 'ekmek', taban: 2, adet: 8 }], kapali: [['kova', 'Fırın soğuk.']] };

/* ---------------- tepki: kişisel görevlerin başlangıcı (kamp ve telsiz); 'olay' söylenince yaşanır ---------------- */
HIKAYE_VERI.tepki.push(
  { id: 'kamp_eftu_senet', kanal: 'kamp', kim: 'eftu', oda: 'kenar', oncelik: 1, gerek: ['olay:secim:eftu_sandik'], olay: 'eftu_senet_istek',
    satirlar: [['eftu', 'Bir şey isteyeceğim. Bir kez.'], ['eftu', 'Saray\'ın kâtibi ormanda bir çanta taşıyor. Borç senetleri. Biri Ece\'nin.'],
      ['eftu', 'Kâtip Koru Derinliği\'nde nöbetçilerin yanında konaklıyor. Ben oraya giremem; beni tanırlar.'], ['goko', 'Bulursam ne yapayım?'], ['eftu', 'Getir. Ya da... bilmiyorum. Getir.']] },
  { id: 'mete_ambar', kanal: 'telsiz', tetik: 'oda:kamp_depo', oncelik: 1, olay: 'mete_ambar_istek',
    satirlar: [['mete', 'Kanka, köyden haber geldi. Ambar boş. Saray un çuvallarını oduncu kampına çekmiş.'], ['mete', 'Kütük deposundaysan bir bak. Ben buradan çıkamıyorum.']] },
  { id: 'kamp_esref_olcum', kanal: 'kamp', kim: 'esref', oda: 'kayin_dal', oncelik: 0, gerek: ['esya:fener'], olay: 'esref_olcum_istek',
    satirlar: [['esref', 'Fenerin ışığı sisi yarıyor. Ölçülebilir bir şey bu.'], ['esref', 'Üç yerde ölç: Kayın Dibi, Sisli Geçit, Sisli Koru. Fener yanarken, ölçeri işaretin üstüne koy.'],
      ['esref', 'Sisin nereden geldiğini bilmek istiyorum. Teorik olarak bir kaynağı olmalı.']] },
  { id: 'eftu_senet_okundu', kanal: 'telsiz', tetik: 'olay:senet_okundu', kosul: ['ekip:eftu'],
    satirlar: [['eftu', 'Göko? Kâtibin çantasını mı buldun? Bir şey oldu, belli.'], ['goko', 'Buldum. Sonra konuşalım.']] },
  { id: 'esref_olcum_tamam', kanal: 'telsiz', tetik: 'olay:olcum_tamam', kosul: ['ekip:esref'],
    satirlar: [['esref', 'Üç ölçüm de geldi. Kule\'yi gösteriyor.'], ['esref', '...Desenin bir kısmını tanıyorum. Ben kurmuştum onu. Fuardan önce.'], ['goko', 'Ne demek bu?'], ['esref', 'Bir şey demek değil. Henüz.']] },
);

/* ---------------- mantık ---------------- */
const GorevEk = {
  tanim(o, n) { const L = GOREV_NESNE[o.id] || [], i = o.nesneler.filter(m => m.tip === 'Ö').indexOf(n); return L[i] || null; },
  /* ↑ istemi: null = gösterme */
  istem(D, o, n) {
    const id = this.tanim(o, n); if (!id) return null;
    if (this.EK && this.EK[id]) return this.EK[id].istem(D, o, n);              // başka bölgelerin görev nesneleri (Mağara: js/dunya/magara.js)
    if (id === 'dogan_karar') return Anlati.oldu('secim:dogan_notlar') ? null : Anlati.oldu('not_dogan_konak_2') && Anlati.oldu('not_dogan_konak_3') ? 'günlüğü al' : 'küllerin başı';
    if (id === 'eftu_senet') return Anlati.oldu('senet_bulundu') ? null : 'kâtibin çantası';
    if (id === 'mete_un') return Anlati.oldu('un_bulundu') ? null : 'çuvallar';
    if (id.startsWith('olcum_')) return !Anlati.oldu('esref_olcum_istek') || Anlati.oldu(id) ? null : D.fenerYanik ? 'ölç' : 'işaret (fener gerekir)';
    return null;
  },
  etkiles(D, o, n) {
    const id = this.tanim(o, n); if (!id) return false;
    if (this.EK && this.EK[id]) return this.EK[id].etkiles(D, o, n);
    if (id === 'dogan_karar') return this.doganKarar(D);
    if (id === 'eftu_senet') return this.senet(D);
    if (id === 'mete_un') return this.un(D);
    if (id.startsWith('olcum_')) return this.olcum(D, id);
    return false;
  },
  doganKarar(D) {
    if (!(Anlati.oldu('not_dogan_konak_2') && Anlati.oldu('not_dogan_konak_3'))) { D.soyle([['not', 'Küllerin başında bir sandık; içinde bir günlük. Önce duvardaki sayfalara bak.']]); return true; }
    Secenek.ac({ soru: ['goko', 'Babamın günlüğü. Saray\'ın onu nasıl düşürdüğü, gün gün.'], secenekler: [
      { metin: 'Al. Duman\'ın karşısına bununla çıkacağım.', secim: ['dogan_notlar', 'al', 'Babanın günlüğünü kanıt diye aldın; kimseye söylemedin.'], satirlar: [['goko', 'Kimse bilmeyecek. Şimdilik.']] },
      { metin: 'Telsizi aç. Üçüne de oku.', secim: ['dogan_notlar', 'anlat', 'Babanın öldürüldüğünü arkadaşlarına anlattın.'],
        satirlar: [['goko', 'Telsizi açtım. Dinleyin. Bir şey okuyacağım.'], ['mete', '...'], ['mete', 'Biliyordum. Fısıltılardan biri onun adını söylüyordu. Sana söyleyemedim.'], ['eftu', 'Yanındayız. Ne yaparsan.'], ['esref', 'Bunu bir yere yazmalıyız. Unutulmasın diye.']] },
      { metin: 'Yak. Kanıt değil; onu istiyorum.', secim: ['dogan_notlar', 'yak', 'Babanın günlüğünü yaktın. İntikam kanıt istemez.'], satirlar: [['not', 'Sayfalar kıvrıldı. Babanın el yazısı bir an kehribar parladı, sonra kül.'], ['goko', 'Duman. Adını biliyorum. Bu yeter.']] },
    ] });
    return true;
  },
  senet(D) {
    Anlati.olay('senet_bulundu');
    D.soyle([['not', 'Saray kâtibinin çantası: borç senetleri, mühürler, bir yemek listesi. Biri tanıdık bir adla: Ece, on dört yaşında, Saray mutfağı.'],
      ['not', 'Senedin altında, solmuş bir mürekkeple: "Borç ödendi. Ödeyen: Doğan, planörcü. On iki yıl önce." Üstüne yeni bir mühür: "Hizmet sürer."']], () => {
      Anlati.olay('senet_okundu');
      Secenek.ac({ soru: ['goko', 'Babam ödemiş. Saray yine de bırakmamış.'], secenekler: [
        { metin: 'Eftu\'ya götür.', secim: ['eftu_senet', 'ver', 'Ece\'nin senedini Eftu\'ya verdin; kimin ödediğini öğrendi.'], satirlar: [['goko', 'Eftu. Senedi buldum. Bir de okuman gereken bir ad var.'], ['eftu', '...Doğan mı? Senin baban mı?'], ['eftu', 'Saray parayı almış, kızı da tutmuş. Hesap tutmuyor, Göko. Hiç tutmadı.']] },
        { metin: 'Yak. Saray\'ın elinde bir kâğıt eksik olsun.', secim: ['eftu_senet', 'yak', 'Ece\'nin senedini yaktın; Eftu\'ya söylemedin.'], satirlar: [['not', 'Mühür eriyip damla damla aktı. Saray\'ın defterinde bir satır boş kalacak.']] },
        { metin: 'Sakla. Bu bir kanıt.', secim: ['eftu_senet', 'sakla', 'Ece\'nin ödenmiş senedini kanıt diye sakladın.'], satirlar: [['goko', 'Saray bir borcu iki kez tahsil etmiş. Bunu bir gün herkes görecek.']] },
      ] }); });
    D.kaydet(); return true;
  },
  un(D) {
    Anlati.olay('un_bulundu');
    D.soyle([['not', 'Yirmi çuval un, üstleri Saray mührüyle. Biri yırtık; altındaki mühür başka: mumlu bir yıldız. Tarikat.'],
      ['not', 'Çuvala iğnelenmiş kâtip notu: "Tarikat\'a teslim. Köylere bağış diye dağıtılacak. Saray\'ın adı geçmeyecek."']], () => {
      Anlati.olay('un_muhur');
      Secenek.ac({ soru: ['goko', 'Mete\'nin oturduğu sofranın ekmeği bu.'], secenekler: [
        { metin: 'Yerini Meclis\'e bildir. Un köye gitsin.', secim: ['mete_ambar', 'koye', 'Un çuvallarının yerini Meclis\'e bildirdin; köy fırını yandı.'], satirlar: [['mete', 'Kanka... fırın yanmış diyorlar. Sen mi yaptın?'], ['goko', 'Çuvalları buldum. Gerisini köy yaptı.'], ['mete', 'Bir daha kimse aç yatmasın. Bir gece bile.']] },
        { metin: 'Mete\'ye mührü anlat.', secim: ['mete_ambar', 'anlat', 'Mete\'ye Tarikat\'ın ununun Saray\'dan geldiğini anlattın.'], satirlar: [['goko', 'Mete. Tarikat\'ın dağıttığı un Saray\'ın unu. Mühür altında.'], ['mete', '...Bir tas çorba vermişlerdi. Hiçbir şey sormadan.'], ['mete', 'Sormadan vermek de bir şey satmakmış demek.']] },
        { metin: 'Sus. Köy tok olsun da kimin unu olursa olsun.', secim: ['mete_ambar', 'sus', 'Unun kaynağına sustun; Tarikat dağıtmaya devam etti.'], satirlar: [['goko', 'Aç insan mühre bakmaz.']] },
      ] }); });
    D.kaydet(); return true;
  },
  olcum(D, id) {
    if (!D.fenerYanik) { D.soyle([['not', 'Taşa kazınmış küçük bir işaret: Eşref\'in. Ölçüm için fener yanmalı (A basılı).']]); return true; }
    Anlati.olay(id); Sound.sfx('secret');
    const n = ['olcum_1', 'olcum_2', 'olcum_3'].filter(x => Anlati.oldu(x)).length;
    D.soyle([['not', `Ölçer titredi; ibre doğuyu, yukarıyı gösterdi. Ölçüm ${n}/3.`]]);
    if (n === 3) { Anlati.olay('olcum_tamam'); D.soyle([['not', 'Üç ölçüm de aynı yönü gösteriyor: Sis Kulesi.']], () => Secenek.ac({ soru: ['esref', 'Ölçümleri bana getir. Ya da... sen bilirsin.'], secenekler: [
      { metin: 'Eşref\'e ver. Kimseye söyleme.', secim: ['esref_olcum', 'sakla', 'Eşref\'in ölçümlerini ona verdin; sırrını kimseye söylemedin.'], satirlar: [['esref', 'Hesabı bende kalsın. Teşekkür ederim, Göko. Ciddiyim.']] },
      { metin: 'Eşref\'in adıyla Meclis\'e gönder.', secim: ['esref_olcum', 'meclis', 'Ölçümleri Eşref\'in adıyla Meclis\'e gönderdin.'], satirlar: [['esref', 'Adım... tutanakta mı? İlk kez.'], ['esref', 'Kule de okur tutanakları. Bunu da biliyorum.']] },
      { metin: 'Tolga\'ya sat.', secim: ['esref_olcum', 'sat', 'Eşref\'in ölçümlerini Tolga\'ya sattın.'], satirlar: [['not', 'Tolga ölçümlere bakmadı bile. "Alıcısı var" dedi.']] },
    ] })); }
    D.kaydet(); return true;
  },
  /* ---------------- Pıtırcık'ın mektupları ---------------- */
  MEKTUP: {
    kova: { ad: 'Kova Nine\'ye', metin: '"Anne. Duman bizi yarın aşağı, mağaralara indiriyor. Babamın otuz yıl önce Fener\'de yaptığını bana da yaptıracaklar. Affet. Halil."',
      muhurlu: [['kova', 'Halil\'in yazısı bu. Mühürlü getirdin; sağ ol.'], ['not', 'Kova Nine mektubu okumadan göğsüne bastırdı. O gece köyde bir pencere daha yandı.']],
      acik: [['kova', 'Mühür kırık.'], ['kova', 'Okudun demek. Babasını da biliyorsun artık. Bunu otuz yıl bir ben biliyordum.'], ['kova', 'Halil mağarada. Görürsen öldürme. Bu kadar.']] },
    tolga: { ad: 'Tolga Hoca\'ya', metin: 'Saray kâtibinin makbuzu: "Planörcünün uçuş gününü bildirdiğin için: kırk akçe. Yeni iş: posta çırağının yolu, tören gecesi. Aynı fiyat."',
      muhurlu: [['tolga', 'Bana mı? Çocuktan mı?'], ['not', 'Tolga mektubu açtı, okudu, katladı ve kandilin alevine tuttu. Elleri titremedi.'], ['tolga', 'Eski bir borç. Kapandı. Zahmetin için al.']] },
    melisa: { ad: 'Melisa\'ya', metin: '"Melisa. Yaşıyorum. Duman bizi Kör Ocak\'a indirdi; yukarı çıkan olmayacak, öyle dediler. Adımı aldılar, seni almadılar. Çocuk doğarsa adını sen koy. Bana anlatacağını kuyuya anlat. Kenan." Zarfta Saray mührü: "Tutuldu." Dokuz yıl önce.',
      muhurlu: [['melisa', 'Bu el yazısını... dokuz yıldır görmedim.'], ['melisa', 'Merve her ay kuyuya bir çizim atar. Babasına, der. Ona ben öğrettim; neden öğrettiğimi unutmuşum.'], ['not', 'Melisa o gece kuyunun başına bir fener astı. Söndürmedi.']],
      acik: [['melisa', 'Açılmış.'], ['melisa', 'Okudun. O zaman sen de biliyorsun: Merve\'nin babası aşağıda. Dokuz yıl önce yaşıyordu.'], ['melisa', 'Merve\'ye bir şey söyleme. Ben söyleyeceğim. Belki.']] },
  },
  mektup(kim) { const M = Anlati.h.mektup; return M ? M[kim] : null; },
  mektupAl() { if (Anlati.h.mektup) return false; Anlati.h.mektup = { kova: 'elde', tolga: 'elde', melisa: 'elde' }; Anlati.olay('mektuplar_alindi'); return true; },
  mektupBitir(kim, okundu, olaylar) {
    Anlati.h.mektup[kim] = okundu ? 'okundu' : 'muhurlu';
    for (const o of olaylar || []) Anlati.olay(o);
    Anlati.olay('mektup_' + kim + '_bitti'); this.mektupKontrol(); Dunya.kaydet();
  },
  mektupVer(kim) {
    const M = this.MEKTUP[kim];
    Secenek.ac({ soru: ['not', `Mektup: ${M.ad}. Mühür sağlam.`], secenekler: [
      { metin: 'Mühürlü ver.', fn: () => {
        if (kim === 'tolga') { Anlati.h.akce += 10; this.mektupBitir(kim, false, ['tolga_yakti']); }
        else { this.mektupBitir(kim, false, ['mektup_' + kim + '_muhurlu', ...(kim === 'melisa' ? ['melisa_kuyu_feneri'] : [])]); if (kim === 'kova') Odul.ver(Dunya, { yagSise: 1 }, 'mektup:kova'); }
        Sahne.baslat([{ soyle: M.muhurlu }]); } },
      { metin: 'Önce oku.', fn: () => {
        if (kim === 'tolga') Anlati.olay('mektup_tolga_okundu');
        Sahne.baslat([{ soyle: [['not', M.metin]] }, { fn: () => this.okuduktanSonra(kim) }]); } },
      { metin: 'Şimdi değil.' },
    ] });
  },
  okuduktanSonra(kim) {
    const M = this.MEKTUP[kim];
    if (kim === 'tolga') return Secenek.ac({ soru: ['goko', 'Babamın uçuş gününü o satmış. Pıtırcık\'ın yolunu da.'], secenekler: [
      { metin: 'Yüzleş. Bildiğini söyle.', fn: () => { this.mektupBitir(kim, true, ['mektup_tolga_yuzles', 'cizmeli_adi']); Sahne.baslat([{ soyle: [['goko', 'Kırk akçe. Babamın fiyatı buymuş.'],
        ['tolga', '...Ben satmasam başkası satardı. Bu vadide herkes bir şey satar.'], ['tolga', 'Çocuğu ben öldürmedim. Yolunu söyledim. Çizmeli olanın adı Kerim; Duman\'ın yaveri. Mağaraya indi.'],
        ['tolga', 'Tezgâhım senin. Ne istersen. Yeter ki Meclis duymasın.']] }]); } },
      { metin: 'Makbuzu Meclis\'e götür.', fn: () => { this.mektupBitir(kim, true, ['mektup_tolga_meclis', 'cizmeli_adi']); Sahne.baslat([{ soyle: [['not', 'Meclis makbuzu okudu. Tolga\'nın tezgâhı o gece söküldü; kendisi sabahı beklemeden vadiden çıktı.'],
        ['not', 'Gitmeden kapıya bir not bırakmış: "Çizmelinin adı Kerim. Duman\'ın yaveri. Mağarada."']] }]); } },
    ] });
    Secenek.ac({ soru: ['goko', 'Okudum. Şimdi ne olacak?'], secenekler: [
      { metin: 'Yine de ver.', fn: () => { this.mektupBitir(kim, true, ['mektup_' + kim + '_acik', ...(kim === 'melisa' ? ['melisa_kuyu_feneri'] : [])]); Sahne.baslat([{ soyle: M.acik }]); } },
      { metin: 'Verme. Bende kalsın.', fn: () => { this.mektupBitir(kim, true, ['mektup_' + kim + '_saklandi']); Sahne.baslat([{ soyle: [['not', kim === 'kova' ? 'Mektubu cebine koydun. Kova Nine Halil\'in mağarada olduğunu bilmeyecek.' : 'Mektubu cebine koydun. Melisa kuyuya bakmayacak.']] }]); } },
    ] });
  },
  mektupKontrol() {
    const M = Anlati.h.mektup; if (!M || Object.values(M).some(v => v === 'elde') || Anlati.oldu('secim:mektuplar')) return;
    const ok = Object.values(M).filter(v => v === 'okundu').length, v = ok === 0 ? 'okumadin' : ok === 3 ? 'okudun' : 'karisik';
    Anlati.secim('mektuplar', v, { okumadin: 'Pıtırcık\'ın üç mektubunu mühürlü teslim ettin.', okudun: 'Pıtırcık\'ın üç mektubunu da okudun.', karisik: 'Pıtırcık\'ın mektuplarının bazılarını okudun.' }[v]);
  },
  /* koşullu dekor: kuyu feneri (Melisa), köy fırını (Mete), konaktaki kül (günlük yandı) */
  dekorCiz(D, g, tip, x, y, a) {
    if (tip === 'kosulFener') { if (!Anlati.oldu(a)) return true; g.fillStyle = PAL.tas[0]; g.fillRect(x - 3, y - 26, 7, 1); g.fillRect(x - 3, y - 26, 1, 8); g.fillRect(x + 3, y - 26, 1, 8); g.fillRect(x - 3, y - 18, 7, 1);
      g.fillStyle = PAL.kehribar[D.t % 20 < 10 ? 4 : 3]; g.fillRect(x - 1, y - 23, 3, 3); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y - 32, 1, 6); return true; }
    if (tip === 'firin') { if (!Anlati.oldu(a)) return true; g.fillStyle = PAL.tas[0]; g.fillRect(x - 10, y - 14, 20, 14); g.fillStyle = PAL.gece[0]; g.fillRect(x - 4, y - 8, 8, 8); g.fillStyle = PAL.kehribar[D.t % 16 < 8 ? 3 : 2]; g.fillRect(x - 3, y - 6, 6, 6);
      for (let i = 0; i < 4; i++) { g.fillStyle = PAL.sis[2]; g.globalAlpha = 0.5; g.fillRect(x + 4 + Math.round(Math.sin((D.t + i * 20) / 30) * 2), y - 20 - i * 5 - ((D.t >> 3) % 5), 3, 2); g.globalAlpha = 1; } return true; }
    if (tip === 'kul') { if (!Anlati.oldu(a)) return true; g.fillStyle = PAL.tas[1]; for (let i = 0; i < 6; i++) g.fillRect(x - 6 + i * 2, y - 1 - (i % 2), 2, 1); return true; }
    return false;
  },
};
/* koşullu dekorlar */
ORMAN.odalar.koy_bahce.dekor.push(['kosulFener', 9, 10, 'melisa_kuyu_feneri']);
ORMAN.odalar.koy_meydan.dekor.push(['firin', 11, 10, 'ambar_koye']);
ORMAN.odalar.dogan_konak.dekor.push(['kul', 10, 13, 'dogan_gunlugu_yandi']);
