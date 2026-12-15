// 4.10 kırılma ve ihanet sistemi (birim testleri) ve 4.10b ihanet simülasyonu.
window.ihanetTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, telsizBitir, yeni }) => {
    const sahneBitir = (sec = []) => { for (let i = 0; i < 4000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) {
      if (Secenek.aktif) { const s = sec.length ? sec.shift() : 0; Secenek.sec(typeof s === 'string' ? Secenek.aktif.L.findIndex(x => x.metin.startsWith(s)) : s); } else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    const kur = (rupt = {}) => { yeni('kenar'); Object.assign(Game.save.rupt, { eftu: 0, mete: 0, esref: 0 }, rupt); for (const k of ['eftu', 'mete', 'esref']) Iliski.bag('goko', k).guven = 0; };
    // pencere yalnız kendi perdesinde ya da 6'da; eşiğin altında ihanet yok
    kur({ eftu: 90, mete: 40 });
    R.pencere_kendi_perdesi = Ihanet.pencere('eftu', 3) === null && Ihanet.pencere('mete', 3) === false && Game.save.fate.mete === 'ekip';
    const P0 = { ...Game.save.shards }; Game.save.fac.bekciler = 50;
    R.pencere_esik_ustu_ihanet = Ihanet.pencere('eftu', 4) === true && Game.save.fate.eftu === 'ayrildi' && Ihanet.I.olan.includes('eftu') && Anlati.oldu('ihanet_eftu');
    R.ihanet_hedef_ittifak = Ihanet.I.kayit.eftu.hedef === 'grup:bekciler' && Itibar.al('bekciler') === 30 && Game.save.shards.p3 === 'saray' && P0.p3 === 'bekciler';
    R.ihanet_bag_kirilir = Iliski.bag('goko', 'eftu').guven <= 0 && Iliski.kilitli('bag:eftu-goko', 'guven') && Iliski.bag('mete', 'eftu').guven < HIKAYE_VERI.bag['eftu-mete'].guven;
    R.ihanet_iki_kez_olmaz = Ihanet.pencere('eftu', 6) === null && Ihanet.I.olan.filter(k => k === 'eftu').length === 1;
    Game.save.rupt.mete = 90;
    R.birden_cok_ihanet = Ihanet.pencere('mete', 6) === true && Ihanet.I.olan.length === 2 && Anlati.h.secim.filter(x => /ihanet etti/.test(x.ozet)).length === 2;
    // grubun çekimi eşiği aşar
    kur({ mete: 62 }); Anlati.secim('mete_soz', 'al', 'x');
    R.cekim_esigi_asar = Kirilma.etkin('mete') < HIKAYE_AYAR.kirilma.ihanetEsigi && Ihanet.pencere('mete', 3) === true;
    // ayrılan arkadaş telsizden, kamptan, çağrı noktasından, ara sahneden çıkar
    kur({ mete: 90 }); Ihanet.pencere('mete', 3);
    R.ayrilan_telsizde_yok = !Tepki.havuz().some(x => Tepki.uygun(x, 'telsiz') && Tepki.konusanlar(x).includes('mete'));
    Anlati.olay('mete_duvar'); R.ayrilan_kampta_yok = !Tepki.adaylar('kamp', { oda: 'kenar' }).some(x => x.kim === 'mete');
    Dunya.testBaslat('sisli_gecit'); const M = Dunya.aktif.nesneler.find(n => n.tip === 'M');
    Object.assign(Dunya.p, { x: M.x - 5, y: M.y - 30, vx: 0 }); kare(1, { yukari: true }); kare(1);
    R.ayrilan_cagri_noktasinda_yok = Dunya.yazi && /Mete. Mete/.test(Dunya.yazi.metin) && !Sahne.aktif; yaziBitir();
    Sahne.baslat([{ aktor: { kim: 'mete', gx: 10, gy: 10 } }, { soyle: [['mete', 'Ben buradayım.'], ['goko', 'Değilsin.']] }]); Sahne.update(Dunya);
    R.ayrilan_ara_sahnede_yok = !Sahne.aktor('mete') && Dunya.yazi && Dunya.yazi.kim === 'goko'; sahneBitir();
    // dönüş: dert çözülmeden olmaz; çözülünce döner, güven kalıcı olarak düşük
    R.donus_dertsiz_olmaz = !Ihanet.donus('mete');
    Ihanet.dertCoz('mete');
    R.donus_dertle = Ihanet.donus('mete') && Game.save.fate.mete === 'ekip' && Dunya.arkadasVar('mete');
    Iliski.degis('bag:goko-mete', { guven: 100 });
    R.donus_guven_kalici_dusuk = Iliski.bag('goko', 'mete').guven === HIKAYE_AYAR.kirilma.donusBagTavani;
    // rakip
    kur({ eftu: 95 }); Ihanet.pencere('eftu', 4); Ihanet.rakip('eftu');
    R.rakip_telsizi = Game.save.fate.eftu === 'rakip' && Tepki.adaylar('telsiz').some(x => x.id === 'eftu_rakip') && !Tepki.adaylar('telsiz').some(x => !x.rakip && Tepki.konusanlar(x).includes('eftu'));
    // perde baskıları ve dert
    kur(); Ihanet.perdeBasla(3); const m3 = Kirilma.ham('mete');
    kur(); Game.save.world.state.koy.yag = 3; Ihanet.perdeBasla(3);
    R.perde_baskisi_kosullu = m3 === 18 && Kirilma.ham('mete') === 0 && Kirilma.ham('eftu') === 10;
    kur({ eftu: 80 }); Ihanet.dertCoz('eftu'); R.dert_cozumu = Kirilma.ham('eftu') === 35 && Anlati.oldu('ece_kurtarildi');
    // sahte ihanet: hiç ihanet yoksa kurulur; kanıtla çözülür ya da masum suçlanır
    kur({ eftu: 50, mete: 20, esref: 30 });
    const T = Ihanet.sahteKontrol();
    R.sahte_kurulur = T && T.kurban === 'mete' && Anlati.oldu('sahte_ihanet');
    Game.save.fate.esref = 'olu';
    R.sahte_kanitsiz_cozulmez = Ihanet.sahteCoz('kanit') === false;
    Anlati.h.kanit = { a: true, b: true };
    R.sahte_kanitla_cozulur = Ihanet.sahteCoz('kanit') && Game.save.fate.mete === 'ekip';
    kur({ eftu: 50, mete: 20, esref: 30 }); Ihanet.sahteKontrol(); Ihanet.sahteCoz('sucla');
    R.sahte_suclama_oyuncu_hain = Game.save.fate.mete === 'ayrildi' && Anlati.oldu('oyuncu_hain') && !Ihanet.I.olan.includes('mete');
    kur({ eftu: 90 }); Ihanet.pencere('eftu', 4); R.sahte_ihanet_varsa_kurulmaz = !Ihanet.sahteKontrol();
    // çift ajan
    kur({ esref: 10 }); const s0 = Game.save.shards.p2;
    R.cift_ajan_sadik = Ihanet.ciftAjan('esref', 'saray') === true && s0 === 'saray' && Game.save.shards.p2 === 'oyuncu' && Game.save.fate.esref === 'ekip';
    kur({ esref: 80 });
    R.cift_ajan_doner = Ihanet.ciftAjan('esref', 'saray') === false && Game.save.fate.esref === 'ayrildi' && Ihanet.I.olan.includes('esref');
    // ayartma (lider Göko): teslim olmuş muhafızı konuştur, sonra "babamın hesabı"
    yeni('kamp', { dusman: true }); Dunya.varliklar = [];
    const e = new Dusman('muhafiz', 'kamp', 17, 10, 'ay1'); e.durumAyarla('teslim'); e.face = -1; Dunya.varliklar.push(e);
    Object.assign(Dunya.p, { x: 15 * TS, y: 11 * TS - 30, face: 1, vx: 0 }); kare(3); kare(1, { yukari: true }); kare(1);
    const secenekler = Secenek.aktif ? Secenek.aktif.L.map(x => x.metin) : [];
    sahneBitir(['Konuştur', 'Babamın']);
    R.ayartma_kabul = secenekler.length === 2 && Anlati.h.tempt.goko_intikam === true && Anlati.oldu('muhafiz_infaz') && Anlati.h.secim.some(x => x.id === 'ayartma_goko_intikam');
    R.ayartma_bedel = Itibar.al('bekciler') >= 6 && Iliski.bag('goko', 'mete').korku >= 8;
    // hikâye masası: açılır, perde ilerler, hata yok
    yeni('kenar'); Game.save.rupt.mete = 95; Iliski.bag('goko', 'mete').guven = 0;
    HikayeMasasi.ac(); R.masa_acilir = !!Secenek.aktif; Secenek.sifirla();
    HikayeMasasi.ilerlet(); HikayeMasasi.ilerlet(); yaziBitir();
    R.masa_ilerletir = Anlati.h.perde === 3 && Game.save.fate.mete === 'ayrildi' && (Telsiz.kuyruk.length > 0 || !!Telsiz.aktif);
    telsizBitir();
  });
};
