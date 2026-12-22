'use strict';
/* Yıldız Taşı: 3. perdenin omurgası (Phase 5.3 > 5c-2; NARRATIVE > 3.2, 3.6). Kişiler: Gece (son Bekçi), Kayıkçı.
   - Gece'yle karşılaşma (Fener Odası): gerçek tarih; Ömer Gece'nin kardeşiydi, o gece lambayı Gece tutacaktı. Sisi bilerek saldı. Duman'ın akıbeti konuşmayı açar.
     Göko'nun yargısı (haklı değil ama doğru da değil / suçla / hak ver) ve Göko'nun ayartması: Kör Fitil (Kont'u öldürmenin yolu): vuruş kalıcı güçlenir, fener kalıcı küçülür.
   - Fener parçası Gece'de değil: suya attı, Batık Köy'ün Boğulmuş Muhtar'ı buldu.
   - Deniz Kapısı (iskele): Bekçi işareti, deniz kokan anahtar, Kayıkçı'nın kayığı ya da kapının altından yüzerek; istersen zorla.
   - Kayıkçı'nın ücreti: bir arkadaşınla yaşadığın gerçek bir anı (ANILAR). Defter'den silinir, Göko hatırlamaz; arkadaşı hatırlar ve sorar. Karşılığı: geçiş ve Bekçi Zıpkını.
   - Yağ Deposu: kırk fıçı kime gidecek. Mete'nin penceresinden önce verilir ve onu değiştirir.
   Sayılar HIKAYE_AYAR.fener. */
HIKAYE_AYAR.fener = {
  korFitil: { vurus: 1.25, yagTavan: 60, bag: -8, bekciler: 10 },
  ani: { guven: -10, rupt: 4, anlat: 8, rolYap: -6, itiraf: -2 },
  gece: { gri: { bekciler: 3 }, sucla: { bekciler: -10 }, hakver: { bekciler: 10 } },
  depo: {
    koy: { yag: 6, fac: { meclis: 15, bekciler: -10 }, rupt: {} },                       // koy_doydu olayı Mete'nin derdini çözer (-45)
    bekciler: { yag: 0, fac: { bekciler: 20, meclis: -6 }, rupt: { mete: 14 } },
    kendi: { yag: 0, sise: 8, fac: { meclis: -12, bekciler: -12 }, rupt: { mete: 12, eftu: 4, esref: 4 }, bag: { mete: -10, eftu: -5, esref: -5 } },
    pazarlik: { yag: 1, akce: 30, fac: { saray: 18, bekciler: -15, meclis: -8 }, rupt: { eftu: -16, mete: 9, esref: 3 } },
    yari: { yag: 3, fac: { meclis: 8, bekciler: 8 }, rupt: { mete: -16 } },
  },
};
Object.assign(ORMAN.konusmaci, { gece: ['Gece', '#a4b4b5'], kayikci: ['Kayıkçı', '#6d8591'], mert: ORMAN.konusmaci.mert || ['Mert', '#cf7d2e'], nurana: ['Nur Ana', '#faeab8'] });
Object.assign(Figur.TIP, {
  gece: { ad: 'Gece', silah: null, gen: 0, boy: -1, ceket: [PAL.gece[1], PAL.gece[2], PAL.arduvaz[1]], astar: PAL.kehribar[0], etek: 'uzun', atki: [PAL.arduvaz[1], PAL.arduvaz[2], PAL.arduvaz[3]],
    pant: [PAL.gece[0], PAL.gece[1]], bot: [PAL.gece[0], PAL.gece[1]], sac: [PAL.gece[2], PAL.tas[0], PAL.tas[1]], baslik: true, el: PAL.ten[1] },
  kayikci: { ad: 'Kayıkçı', silah: null, gen: 1, boy: 1, ceket: [PAL.deniz[1], PAL.arduvaz[1], PAL.arduvaz[2]], astar: PAL.kabuk[1], etek: 'orta', atki: [PAL.tuz[0], PAL.tuz[1], PAL.tuz[1]],
    pant: [PAL.gece[1], PAL.kabuk[1]], bot: [PAL.kabuk[0], PAL.kabuk[1]], sac: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], el: PAL.ten[0] },
  nurana: { ad: 'Nur Ana', silah: null, gen: 0, boy: -1, ceket: [PAL.kemik[0], PAL.tuz[1], PAL.tuz[1]], astar: PAL.kehribar[2], etek: 'uzun', atki: [PAL.kehribar[1], PAL.kehribar[2], PAL.kehribar[3]], serit: PAL.kehribar[3],
    pant: [PAL.tas[0], PAL.tas[1]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], baslik: true, el: PAL.ten[2] },
});
Object.assign(KISI_VERI, {
  gece: { ad: 'Gece', figur: 'gece', konusmaci: 'gece', grup: 'bekciler', tur: 'konus',
    gorunus: 'Kırklarının sonunda; koyu pelerin, tuzdan ağarmış kaşlar. Ellerinde eski yanık izleri. Konuşurken hep fenere bakar.', kisilik: 'Son Bekçi. Otuz yıldır aynı saatte aynı lambayı yakar. Haklı olduğunu bilir; bunun yetmediğini de.',
    yer: { oda: 'fener_tepe', tx: 10, ty: 10 }, iliski: { guven: 0, korku: 0, borc: 0 },
    gecis: [{ olay: 'gece_gitti', durum: 'gitti', yer: null }, { olay: 'gece_esir', durum: 'esir', yer: null }],
    durumlar: { gitti: { iz: 'Gece\'nin pelerini korkuluğa asılı. Lambanın yanında açık bir defter; son satır: "Bu gece ben söndürdüm."' }, esir: { iz: 'Yerde kırık bir lamba camı ve mum damlaları. Pelerin yok, adam yok.' } },
    diyalog: { genel: [['gece', 'Fitil her gece aynı uzunlukta kesilir. Kısa kesersen erken söner. Uzun kesersen is yapar.'], ['gece', 'Muhtar dipte. Defteri açık bekliyor. Sana adını soracak; düşünmeden cevap verme.'], ['gece', 'Ömer sağ olsa kırk dört yaşında olurdu. Ben onu hep on dört hatırlıyorum.']] } },
  kayikci: { ad: 'Kayıkçı', figur: 'kayikci', konusmaci: 'kayikci', grup: null, tur: 'konus',
    gorunus: 'Yetmişinde; omuzları çökük, avuçları kürek yarası. Kayığının burnunda bir zıpkın asılı.', kisilik: 'Akçe almaz, anı alır. Kendi anılarını kimseye anlatmaz. Birini hiç kimse satın almak istemedi.',
    yer: { oda: 'fener_iskele', tx: 28, ty: 9 }, iliski: { guven: 0, korku: 0, borc: 0 },
    diyalog: { genel: [['kayikci', 'Akçe suda batar. Bana batmayan bir şey ver.'], ['kayikci', 'Buradan karşıya otuz kürek. Otuzu da sayılı.'], ['kayikci', 'Unutmak isteyenden alırım. Hatırlamak isteyene satmam; onlar zaten bende arar.']],
      dost: [['kayikci', 'Bugün hafifim. Kayık da öyle. Geç otur.']] } },
});
KISI_VERI.kayikci.eylemler = [
  { metin: 'Beni karşıya geçir.', kosul: ['!olay:kayikci_bitti'], fn: D => FenerHikaye.kayikciUcret(D) },
];

/* ---------------- anılar: gerçekten yaşanmış olmalı; 'defter' satırı silinir ---------------- */
const ANILAR = {
  eftu_kulube: { kim: 'eftu', kosul: ['olay:secim:eftu_yuzles'], secim: 'eftu_yuzles', ad: 'Eftu\'nun kulübede paketi anlattığı an', gun: 'Kulübede. Lambanın yanında. Bize paketi anlattığım gün.' },
  eftu_kuzey: { kim: 'eftu', kosul: ['gorulen:eftu_kuzey'], ad: 'Kuzey Yolu gecesi: Eftu karanlıkta tek başına gitti, sen telsizde bekledin', gun: 'Kuzey Yolu. Ben karanlıktaydım, sen telsizi hiç kapatmadın.' },
  mete_tosun: { kim: 'mete', kosul: ['olay:mete_tosun_yetisti'], ad: 'Mete\'nin Tosun Dede\'nin elini tuttuğu gece', gun: 'Dedemin elini tuttuğum gece. Yanımda sen vardın. Başka kimse yoktu.' },
  mete_duvar: { kim: 'mete', kosul: ['olay:mete_duvar'], ad: 'Sisli Geçit: Mete duvarı öbür yandan yıktı', gun: 'Sisli Geçit. Duvarı yıktım, sen öbür yandaydın. İlk kez güldün o gece.' },
  esref_fisek: { kim: 'esref', kosul: ['olay:esref_fisek_duman'], ad: 'Duman\'ın mahzeninde Eşref\'in attığı fişek', gun: 'Mahzen. Fişeği ben attım. "Gördüm" dedin. Tek kelime.' },
  esref_kulube: { kim: 'esref', kosul: ['gorulen:kamp_esref'], ad: 'Fener Kulübesi\'nde Eşref\'le oturduğun gece', gun: 'Fener Kulübesi. İlk gece. Sana Eftu\'yu sordum, sonra vazgeçtim.' },
  eftu_centik: { kim: 'eftu', kosul: [], ad: 'Şenlik direğine ilk çentiği Eftu\'yla attığın gün (on bir yıl önce)', gun: 'Direk. İlk çentik. Boyun yetmemişti; seni ben kaldırmıştım.' },
  mete_centik: { kim: 'mete', kosul: [], ad: 'Kova Nine\'nin sofrasında Mete\'nin ekmeğini seninle böldüğü ilk gün', gun: 'Kova Nine\'nin sofrası. Arkadaş olduğumuz ilk kış. Ekmeği ikiye bölmüştüm.' },
  esref_centik: { kim: 'esref', kosul: [], ad: 'Eşref\'le babanın planörünün kanadını çizdiğin öğleden sonra', gun: 'Kanat hesabı. Sen çizdin, ben ölçtüm. Bana ilk kez "biliyor" diyen sendin.' },
};
const Ani = {
  get h() { const h = Anlati.h; if (!h.ani || typeof h.ani !== 'object' || !Array.isArray(h.ani.verilen)) h.ani = { verilen: [] }; return h.ani; },
  verildi(id) { return this.h.verilen.includes(id); },
  /* arkadaş başına en özel iki anı; hepsi yaşanmış ve o arkadaş ekipte */
  liste() { const L = []; for (const k of ['eftu', 'mete', 'esref']) { if (!Dunya.arkadasVar(k)) continue; L.push(...Object.entries(ANILAR).filter(([id, A]) => A.kim === k && !this.verildi(id) && Anlati.kosul(A.kosul)).slice(0, 1).map(([id, A]) => ({ id, ...A }))); } return L; },
  hepsi() { return Object.entries(ANILAR).filter(([id, A]) => (Dunya.arkadasVar(A.kim) || this.verildi(id)) && Anlati.kosul(A.kosul)); },
  ver(id) {
    const A = ANILAR[id], S = HIKAYE_AYAR.fener.ani; if (!A || this.verildi(id)) return false;
    this.h.verilen.push(id); this.h.son = id;
    if (A.secim) for (const s of Anlati.h.secim) if (s.id === A.secim) { s.ozet = ''; s.silik = true; }                     // Defter'deki satır da gider
    Iliski.degis(Iliski.anahtar('goko', A.kim), { guven: S.guven }); Kirilma.degis(A.kim, S.rupt, 'ani_satildi');
    Anlati.olay('ani_satildi', { id, kim: A.kim }); Anlati.olay('ani_satildi_' + A.kim); return true;
  },
};
/* Defter > Seçimler: anılar (verilenin yerinde boş satır) */
{ const eski = Karar.defterSatirlari; Karar.defterSatirlari = function () {
    const L = eski.call(this); if (!Anlati.oldu('perde3_basladi')) return L; const A = Ani.hepsi(), B = [['Anılar', 'baslik']];
    for (const [id, a] of A) B.push(Ani.verildi(id) ? ['· (Burada bir satır vardı. Kâğıt temiz; bastırılmış kalem izi duruyor.)', 'soluk'] : ['· ' + a.ad, 'normal']);
    return [...B, ...L]; }; }

/* ---------------- Deniz Kapısı ---------------- */
HIKAYE_VERI.grupKapi.fener_iskele_T = { grup: 'bekciler', ad: 'Deniz Kapısı', oda: 'fener_iskele', bas: 'fener_iskele',
  metin: [['not', 'Demir bir kapı, denize inen parmaklıklarla. Ortasında dört köşeli yıldız; yıldızın içinde bir el yuvası.'], ['not', 'Kapının altından su geçiyor. Bir insan da geçebilir; nefesi yeterse.']],
  yollar: { itibar: 'Elini yıldızın içine koy.', golge: 'Gölge Efsunu\'yla parmaklıkların arasından geç', zorla: 'Menteşeleri kır' },
  itibarSatir: [['not', 'Yıldız döndü. Kapının ardında birinin otuz yıldır yağladığı bir mekanizma çalıştı.']], golgeSatir: [['not', 'Demir bir an su gibi oldu. Öbür yandaydın.']],
  zorlaSatir: [['not', 'Menteşe koptu, demir denize devrildi. Kulenin tepesinde ışık bir kez söndü, bir kez yandı. Seni gördü.']],
  ek: [{ metin: 'Deniz kokan anahtarı kullan.', kosul: ['olay:bekci_iskele_acik'], yol: 'anahtar', satirlar: [['not', 'Kuyudan gelen anahtar kilide oturdu. Bekçiler sözünü tutmuş.']] }] };
{ const eski = Itibar.kapiSecenekleri; Itibar.kapiSecenekleri = function (id) { const L = eski.call(this, id), K = HIKAYE_VERI.grupKapi[id];
    for (const e of K.ek || []) L.unshift({ metin: e.metin, kosul: e.kosul, satirlar: e.satirlar, fn: () => { Game.save.world.gates[id] = true; const o = Dunya.odalar[K.oda]; if (o) o.tuval = null; Anlati.olay('kapi_' + id + '_' + e.yol); Dunya.kaydet(); } }); return L; }; }

const FenerHikaye = {
  var_(k) { return Dunya.arkadasVar(k); },
  suz(L) { return L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || this.var_(s[0])); },
  adim(D) {
    const st = D.d.state; if (st.korFitil && D.d.yag > HIKAYE_AYAR.fener.korFitil.yagTavan) D.d.yag = HIKAYE_AYAR.fener.korFitil.yagTavan;
    if (D.kisa || D.p.kim !== 'goko' || Sahne.aktif || Secenek.aktif || D.yazi || !D.p.onGround || D.p.olu) return;
    if (D.aktif.id === 'fener_tepe' && !Anlati.oldu('gece_tanisti') && Kisi.gorunur('gece')) this.geceTanis(D);
  },
  istem(D, o, n) { return o.id === 'fener_depo' ? (Anlati.oldu('secim:yag_deposu') ? null : 'kırk fıçı yağ') : Anlati.oldu('hazne_goruldu') ? null : 'fenerin yağ haznesi'; },
  etkiles(D, o, n) {
    if (o.id === 'fener_depo') { if (!Anlati.oldu('secim:yag_deposu')) this.depo(D); return true; }
    if (Anlati.oldu('hazne_goruldu')) return true; Anlati.olay('hazne_goruldu');
    D.soyle([['not', Anlati.kosul('secim:yag_deposu=bekciler') || Anlati.kosul('secim:yag_deposu=yari') ? 'Hazne ağzına kadar dolu. Fitil kalın ve sakin yanıyor.' : 'Haznenin dibinde bir parmak yağ. Yanında çizgiler: her gece bir çizgi, her çizgi biraz daha aşağıda.']]); D.kaydet(); return true;
  },

  /* ---------------- Gece ---------------- */
  geceTanis(D) {
    Anlati.olay('gece_tanisti'); D.p.vx = 0; const k = x => Anlati.kosul(x), o = D.aktif, yon = o.x * TS + 10 * TS > o.x * TS + D.p.x ? 1 : -1; D.p.face = yon; D.afis = { ust: 'Fener Odası', ad: 'Gece', t: 150 };
    const omer = D.d.adlar.includes('bekci_omer');
    const giris = k('secim:duman_karar=oldur') ? [['gece', 'Duman\'ın öldüğünü bana deniz söyledi. Eli titreyen bir çocuk gelecek sandım. Titremiyor.'], ['gece', 'O sıra benimdi. Otuz yıl bekledim. Kızgın değilim. Yorgunum.']]
      : k('secim:duman_karar=meclis') ? [['gece', 'Duman\'ı köyün önüne çıkardın. Otuz yılda aklıma gelmeyen tek şey buydu.'], ...(k('secim:p2_mete_otuz=yaz') && this.var_('mete') ? [['mete', 'Adları ben okudum. Otuzunu da. Atlamadan.'], ['not', 'Gece elini korkuluğa koydu. Bir süre bir şey söylemedi.']] : [['gece', 'Adları okundu mu? Sesli?'], ['goko', 'Bir kısmı. Gerisi tutanakta.']])]
        : [['gece', 'Duman yaşıyor. Onu görünce ne yapacağımı otuz yıl düşündüm. Sen düşünmeden bağışladın.'], ['goko', 'Düşünmeden değil.'], ['gece', 'Hayır. Değil. Yüzünden belli.']];
    Sahne.baslat([
      { soyle: [['not', 'Pelerinli adam sırtı dönük, fitili kesiyor. Arkasını dönmeden konuştu.'], ['gece', 'Merdivende üç kez durdun. Doğan da öyle yapardı.'], ...giris] },
      { soyle: [['goko', 'G. sensin.'], ['gece', 'Gece. Asıl adımı bilen herkes o çukurda yatıyor.'],
        ['gece', 'Burası vadinin lambasıydı. Uzun Kış\'ta bir şişe yağ bir can demekti. Eşit böldük. Kimse bizi yönetici sanmadı.'],
        ['gece', 'Sonra gökten o taş düştü. Fenere getirdik, "ışık herkesin" dedik. Kont ailesi bir gece geldi. Başlarında Duman.'],
        ['gece', 'Otuz kişi. Taşın ilk emri tek kelimeydi: Unutun. Vadi unuttu. Ben kayalıktaydım; dalga kelimeyi örttü.'],
        ['gece', 'O gece lambayı ben tutacaktım. On yedi yaşındaydım. Balığa çıktım, nöbeti kardeşime bıraktım.'],
        ...(omer ? [['goko', 'Ömer.'], ['goko', '"Daha ilk gecemdi" diyordu. Çukurda duydum.'], ['not', 'Makas Gece\'nin elinden düştü. Eğilip almadı.']] : [['gece', 'On dört yaşındaydı. Adını sana söylemeyeceğim. Bul onu; bulursan bana sen söyle.']])] },
      { soyle: [['goko', 'Taşı sen kırdırdın.'], ['gece', 'Evet. Zıpzıp\'ın makinesi, bir kızın taşıdığı keski, benim hesabım.'], ['goko', 'Sis insanları yutuyor.'],
        ['gece', 'Biliyordum. Taş otuz yıldır neyi unutturduysa hepsi geri dönecekti. Sis o. Bilerek saldım.'], ['gece', 'Kaç kişi olacağını da hesapladım. Bir yerden sonra hesaplamayı bıraktım.'],
        ...this.suz([['eftu', 'Beni seçerken de hesapladın mı?'], ['gece', 'Seni seçerken hesaplamadım. O yüzden seni seçtim.']])] },
      { sor: { soru: ['gece', 'Söyle. Ne düşünüyorsun?'], secenekler: [
        { metin: 'Haklıydın. Ama bu doğru olduğu anlamına gelmiyor.', secim: ['gece_yargi', 'gri', 'Gece\'ye haklı olduğunu ama yaptığının doğru olmadığını söyledin.'], satirlar: [['gece', 'Doğan da böyle konuşurdu. O da bir işe yaramadı.'], ['gece', '...Hayır. Yaradı. Sen buradasın.']] },
        { metin: 'O mektubu Pıtırcık\'ın eline sen verdin.', secim: ['gece_yargi', 'sucla', 'Gece\'yi Pıtırcık\'ın ölümüyle suçladın.'], satirlar: [['gece', 'Hızlı bir çocuktu. Yetişir sandım.'], ['goko', 'On yedi yaşındaydı.'], ['gece', 'Ben de on yedi yaşındaydım. Bunu özür diye söylemiyorum.']] },
        { metin: 'Başka çare yoktu.', secim: ['gece_yargi', 'hakver', 'Gece\'ye başka çaresi olmadığını söyledin.'], satirlar: this.suz([['gece', 'Bunu duymak için otuz yıl bekledim. Duyunca bir şey olmuyormuş.'], ['mete', 'Vardır, Göko. Çare hep vardır. Köydekilere bunu söyleyebilir misin?']]) },
      ] } },
      { soyle: [['gece', 'Taşın bir parçası bana düştü. Kıramadım. Fenerde yakmadım; ışık onu besliyor.'], ['gece', 'Denize attım. Dipte bir köy var: Bekçilerin aileleri. Muhtarları onu buldu. Bırakmıyor.'], ['gece', 'Sana adını soracak. Defterine yazdığı herkes unutur. Bunu bil de git.']] },
      { bekle: 20 },
      { soyle: [['gece', 'Bir şey daha. Yalnız sana.'], ['not', 'Gece raftan küçük, kara bir kutu indirdi. İçinde bir fitil; ışığı içine çekiyor gibi.'], ['gece', 'Kör Fitil. Kont\'un yarasını taş kapatıyor, o yüzden ölmüyor. Bununla açılan yara kapanmaz.'], ['gece', 'Bedeli var. Bu fitili yakan fener bir daha tam dolmaz.']] },
      { sor: { soru: ['gece', 'Emri o verdi. Babanı düşüren kurşunun sahibi o.'], secenekler: [
        { metin: 'Ver.', fn: () => this.korFitil(D), satirlar: this.suz([['not', 'Fitili fenerine taktın. Alev bir an karardı; palanın ağzında aynı karanlık gezindi.'], ['gece', 'Artık ona yetişebilirsin.'], ['esref', 'Işık Ölçer... Göko, fenerin yarısı yok. Ne yaktın?'], ['mete', 'Ne aldıysan geri ver.'], ['not', '*Kör Fitil.* Her vuruşun ağır. Fenerin bir daha tam dolmayacak.']]) },
        { metin: 'Beni de bir kurşun gibi kullanma.', fn: () => Ihanet.ayart('goko_kont', false), satirlar: [['gece', 'Doğan\'a da teklif etmiştim. Aynı şeyi söyledi.'], ['not', 'Kutuyu rafa geri koydu. Rafta tozun içinde bir kare daha vardı; kutu on iki yıl önce de oradan alınmış.']] },
      ] } },
      { fn: () => { Anlati.olay('gece_anlatti'); Anlati.h.kanit.gece_tarihi = true; D.kaydet(); } },
    ]);
  },
  korFitil(D) {
    const A = HIKAYE_AYAR.fener.korFitil; if (!Ihanet.ayart('goko_kont', true)) return; D.d.state.korFitil = true; Anlati.olay('kor_fitil');
    for (const k of ['eftu', 'mete', 'esref']) if (this.var_(k)) Iliski.degis(Iliski.anahtar('goko', k), { guven: A.bag }); Itibar.degis('bekciler', A.bekciler); D.d.yag = Math.min(D.d.yag, A.yagTavan); D.ses('dolum'); D.sarsinti = 8;
  },
  vurusKat() { return Dunya.d && Dunya.d.state && Dunya.d.state.korFitil ? HIKAYE_AYAR.fener.korFitil.vurus : 1; },

  /* ---------------- Kayıkçı ---------------- */
  kayikciUcret(D) {
    const L = Ani.liste();
    if (!L.length) { D.soyle([['kayikci', 'Yanında kimse kalmamış. Paylaşılmamış anı benim işime yaramaz.'], ['kayikci', 'Bin. Bu seferlik kürek benden.']]); this.gecir(D, false); return; }
    Sahne.baslat([{ soyle: [['kayikci', 'Karşıya geçerim. Kapının altından, kimse görmeden.'], ['kayikci', 'Akçe istemem. Bir anı isterim. Biriyle paylaştığın, gerçek bir an. Tek başına olanlar ağırlık yapmıyor.'], ['kayikci', 'Verdiğin sende kalmaz. Onda kalır.']] },
      { sor: { soru: ['kayikci', 'Hangisi?'], secenekler: [...L.map(A => ({ metin: A.ad + '.', secim: ['kayikci', A.id, 'Kayıkçı\'ya bir anını verdin. Hangisi olduğunu bilmiyorsun.'], fn: () => { Ani.ver(A.id); },
          satirlar: [['goko', 'Peki. O gün...'], ['not', 'Kayıkçı elini suya soktu, çıkardı. Avucunda bir şey yoktu; ama kapattı.'], ['goko', 'Ne diyordum?'], ['kayikci', 'Söyledin. Aldım. Bin.']], adimlar: [{ fn: () => this.gecir(D, true) }] })),
        { metin: 'Hiçbirini.', satirlar: [['kayikci', 'İyi. O zaman kapıyla konuş. Ya da benimle, işin yokken.']] }] } }]);
  },
  gecir(D, zipkin) {
    Anlati.olay('kayikci_bitti'); D.d.gates.fener_iskele_T = true; const o = D.odalar.fener_iskele; o.tuval = null; D.solma = 40;
    const R = D.odalar.fener_kule_dip; D.yerlestir(R, 31 * TS, 13 * TS - 30); D.odayaGir(R); D.ses('stomp', 0.5);
    D.soyle([['not', 'Otuz kürek. Kayıkçı hepsini saydı. Karşı kıyıda kapının sürgüsünü içeriden çekti: artık iki yandan da açık.'], ...(zipkin ? [['kayikci', 'Bu da senin. Burnumda yıllardır asılı; ben artık bir şey çekmiyorum.']] : [])]);
    if (zipkin) Silah.ver(D, 'zipkin', 'kayikci'); D.kaydet();
  },

  /* ---------------- Yağ Deposu ---------------- */
  depo(D) {
    Anlati.olay('depo_goruldu'); const k = x => Anlati.kosul(x), gece = Anlati.oldu('gece_anlatti');
    const L = this.suz([['not', 'Kırk fıçı. Vadinin bütün kışı bu duvarın ardında bekliyor.'], ['mete', 'Köye, Göko. Bunu sormamız bile ayıp.'], ['esref', 'Fenerin haznesi boşalıyor. Bu fener sönerse sis kıyıdan başlayarak her yeri alır. Ölçtüm.'],
      ['eftu', 'Saray bu fıçılar için Ece\'yi kapıya kadar getirir. Söylüyorum. Yapalım demiyorum.'], ['mert', 'Kamyonete on fıçı sığıyor. Dört sefer. Kime götüreceğimi söyle, yeter.']]);
    const S = (metin, yol, ozet, satirlar, kosul) => ({ metin, kosul, secim: ['yag_deposu', yol, ozet], fn: () => this.depoUygula(D, yol), satirlar: this.suz(satirlar) });
    Sahne.baslat([{ soyle: L }, { sor: { soru: ['goko', 'Kırk fıçı yağ.'], secenekler: [
      S('Hepsi köye.', 'koy', 'Yağ Deposu\'nun kırk fıçısını köye yolladın.', [['mert', 'Dört sefer. Farları kapatır giderim.'], ['mete', 'Ambarın kapısını ben açacağım. Kimseye söz ettirmeden.'], ['not', gece ? 'Yukarıda fenerin ışığı bir an kısıldı. Gece duymuş olmalı.' : 'Yukarıda fenerin ışığı bir an kısıldı. Biri sizi dinliyor.']]),
      S('Fenere. Işık sönmesin.', 'bekciler', 'Yağı fenere bıraktın; kıyı aydınlık, köy aç.', [['esref', 'Doğru karar. Teorik olarak.'], ['mete', 'Teorik olarak kimse aç kalmaz zaten.'], ['not', 'Mete telsizi kapattı. Işık bütün gece kıyıyı taradı.']]),
      S('Yarısı köye, yarısı fenere.', 'yari', 'Yağı köyle fener arasında böldün.', [['mert', 'İki sefer. Köy bir ay dayanır.'], ['mete', 'Bir ay. Bir ay da bir şeydir.'], ['esref', 'Fener de bir ay. Sonra yine buradayız.']], ['kanit>=4']),
      S('Benim fenerime. Yolun sonunu ben göreceğim.', 'kendi', 'Yağı kendin için sakladın.', [['not', 'Sekiz şişe doldurdun; gerisini duvarın arkasına sakladın. Kimse yardım etmedi.'], ['mete', 'Kont da böyle başladı. Biliyorsun, değil mi?']]),
      S('Saray\'a. Karşılığında Ece\'den haber.', 'pazarlik', 'Yağı Saray\'a sattın; karşılığında akçe ve Ece\'den bir mektup aldın.', [['not', 'Saray\'ın adamı fıçıları saydı, kesik bir kâğıt uzattı. Çocuk yazısı: "Mutfakta sıcak. Seni saat gibi düşünüyorum. E."'], ['eftu', '...Onun yazısı. Yazmayı öğretmişler.'], ['mete', 'Köyün kışını bir kâğıda sattık.']]),
    ] } }]);
  },
  depoUygula(D, yol) {
    const A = HIKAYE_AYAR.fener.depo[yol], st = D.d.state; st.koy.yag = (st.koy.yag || 0) + (A.yag || 0); if (A.sise) Anlati.h.yagSise += A.sise; if (A.akce) Anlati.h.akce += A.akce;
    for (const [g, n] of Object.entries(A.fac || {})) Itibar.degis(g, n); for (const [k, n] of Object.entries(A.rupt || {})) if (this.var_(k)) Kirilma.degis(k, n, 'yag_deposu');
    for (const [k, n] of Object.entries(A.bag || {})) if (this.var_(k)) Iliski.degis(Iliski.anahtar('goko', k), { guven: n });
    if (yol === 'koy') { Ihanet.dertCoz('mete'); if (Anlati.kosul('secim:mete_soz=soz')) Anlati.olay('mete_soz_tutuldu'); if (Anlati.kosul('secim:p2_mete_ekmek=soz')) Anlati.olay('mete_ekmek_soz_tutuldu'); }
    if (yol === 'pazarlik') Anlati.olay('ece_mektup'); Anlati.olay('depo_bitti'); D.kaydet();
  },
};
Object.assign(HIKAYE_VERI.ayartma, { goko_kont: { kabulOzet: 'Gece\'nin Kör Fitil\'ini aldın: Kont\'u öldürebilecek bir vuruş, yarısı sönmüş bir fener.', retOzet: 'Gece\'nin Kör Fitil\'ini geri çevirdin.' } });
Object.assign(HIKAYE_VERI.etki, {
  'secim:gece_yargi=gri': { fac: HIKAYE_AYAR.fener.gece.gri }, 'secim:gece_yargi=sucla': { fac: HIKAYE_AYAR.fener.gece.sucla, iliski: { 'bag:goko-mete': { guven: 4 } } }, 'secim:gece_yargi=hakver': { fac: HIKAYE_AYAR.fener.gece.hakver, iliski: { 'bag:goko-mete': { guven: -6 } }, rupt: { mete: 5 } },
});
SOZLER.mete_ekmek = { ad: 'Mete\'ye: köyün yağını ve ekmeğini biz bulacağız.', verildi: 'secim:p2_mete_ekmek=soz', tutuldu: 'mete_ekmek_soz_tutuldu' };
