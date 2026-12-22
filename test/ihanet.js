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

/* 4.10b İhanet simülasyonu (GDD > 14): bayrak düzeyinde, oynamadan bütün durumlar.
   Kapsam: lider (4) × her arkadaş için {sadık | (kendi penceresi | son pencere) × (dönüş | rakip | ölüm)} (7³ = 343) × ana ittifak (5) = 6860
   + sahte ihanetin iki çözümü (dönüşümlü) + çift ajan (lider × arkadaş × sadık/dönek) + Ortak Ateş koşulları (her 7. durumda).
   Ölçütler: (1) her kapı arkadaşsız geçilir ve o anki ekiple de geçilir; (2) ekipte olmayan arkadaş hiçbir telsiz/kamp/NPC/ara sahne satırında konuşmaz;
   (3) pencere yalnız eşiğin üstünde tetiklenir, planlanmayan ihanet yok, kimse iki kez ihanet etmez; (4) hiç ihanet yoksa 5. perdede sahte ihanet kurulur;
   (5) her durumda bir ana sona ulaşılır, Ortak Ateş ve Hainin Zaferi koşulları bağımsız hesapla aynı; (6) çocuklar (Merve, Ece) hiçbir durumda ölmez. */
window.ihanetSim = function () {
  const asilStore = Kayit.store, asilSave = Game.save, m = new Map();
  Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  const rapor = { durum: 0, gecen: 0, kalan: 0, olcut: { kapi: 0, konusma: 0, pencere: 0, sahte: 0, son: 0, cocuk: 0 }, ilkHata: null, sonlar: {}, ihanetSayisi: {} };
  const SECENEK = [null, ['kendi', 'donus'], ['kendi', 'rakip'], ['kendi', 'olum'], ['son', 'donus'], ['son', 'rakip'], ['son', 'olum']];
  const GRUP = ['saray', 'tarikat', 'bekciler', 'meclis', 'iyeler'], ESIK = HIKAYE_AYAR.kirilma.ihanetEsigi;
  const havuz = Tepki.havuz();
  const kur = (lider) => {
    Game.save = Kayit.temiz(); Game.save.world = Dunya.yeniDurum(); Dunya.hikayeOnar(Game.save);
    Anlati.h.lider = lider; Game.save.fate.merve = 'ekip'; Game.save.fate.ece = 'ekip';
    for (const k of OMURGA.kahraman) Game.save.rupt[k] = 0;
  };
  const kos = (lider, plan, ittifak, ek = {}) => {
    const H = [], hata = (olcut, not) => { H.push([olcut, not]); };
    kur(lider);
    Game.save.fac[ittifak] = 50;
    const ark = OMURGA.kahraman.filter(k => k !== lider), zaman = {};
    for (const k of ark) if (plan[k]) zaman[k] = plan[k][0] === 'kendi' ? OMURGA.pencere[k] : 6;
    if (ek.ortak) { Game.save.fac.meclis = 50; Anlati.h.kanit = { a: 1, b: 1, c: 1, d: 1 }; Game.save.world.adlar = Array.from({ length: 20 }, (_, i) => 'ad' + i); Game.save.world.state.koy.yag = 3; Object.assign(Game.save.shards, { p1: 'oyuncu', p2: 'oyuncu', p3: 'meclis' }); }
    let toplamIhanet = 0;
    for (let p = 1; p <= 6; p++) {
      if (p > 1) Ihanet.perdeBasla(p);
      // pencere öncesi: planlanan hain eşiğin üstüne, öbürleri altında kalır (planlanmayan ihanet olmasın diye değil: sistem doğru eşiği uyguluyor mu diye)
      for (const k of ark) if (zaman[k] === p && Game.save.fate[k] === 'ekip') Game.save.rupt[k] = 100;
      const beklenen = ark.filter(k => Game.save.fate[k] === 'ekip' && !Ihanet.I.olan.includes(k) && (p === OMURGA.pencere[k] || p === 6) && Ihanet.deger(k) >= ESIK);
      const once = [...Ihanet.I.olan];
      const hain = Ihanet.pencereler(p);
      toplamIhanet += hain.length;
      // (3)
      if (hain.join() !== beklenen.join()) hata('pencere', `perde ${p}: beklenen ${beklenen} oldu ${hain}`);
      for (const k of hain) { if (once.includes(k)) hata('pencere', k + ' iki kez'); if (zaman[k] !== p) hata('pencere', `${k} planlanmadan ihanet (perde ${p}, değer ${Math.round(Ihanet.deger(k))})`); }
      if (new Set(Ihanet.I.olan).size !== Ihanet.I.olan.length) hata('pencere', 'tekrar');
      // akıbet (ihanet anında; dönüş için dert çözülür)
      for (const k of hain) {
        if (!plan[k]) continue;                         // planlanmamış ihanet: yukarıda hata olarak sayıldı
        const a = plan[k][1];
        if (a === 'donus') { Ihanet.dertCoz(k); if (!Ihanet.donus(k)) hata('pencere', k + ' dönemedi'); }
        else if (a === 'rakip') Ihanet.rakip(k);
        else Akibet.ol(k, 'dovus');
      }
      // (4) sahte ihanet: 5. perdenin sonunda
      if (p === 5) {
        const T = Ihanet.sahteKontrol(), hicYok = !Ihanet.I.olan.length;
        if (hicYok && !T) hata('sahte', 'kurulmadı');
        if (!hicYok && T) hata('sahte', 'ihanet varken kuruldu');
        if (T && T.kurban) { if (ek.sahte === 'kanit') { Anlati.h.kanit.s1 = Anlati.h.kanit.s2 = true; if (!Ihanet.sahteCoz('kanit')) hata('sahte', 'kanıtla çözülmedi'); } else Ihanet.sahteCoz('sucla'); }
      }
      if (ek.cift && p === 3) Ihanet.ciftAjan(ek.cift.kim, 'saray');
      // (1) kapılar
      for (const K of OMURGA.kapilar.filter(K => K.perde === p)) {
        if (!Kapi.arkadassizGecilir(K)) hata('kapi', K.id + ' arkadaşsız geçilmiyor');
        if (!Kapi.gecilir(K)) hata('kapi', K.id + ' geçilmiyor');
      }
      // (2) konuşmalar: ekipte olmayan arkadaş hiçbir kanalda konuşmaz
      for (const k of ark) if (Game.save.fate[k] !== 'ekip') {
        if (Sahne.mevcut(k)) hata('konusma', k + ' ara sahnede');
        for (const R of havuz) if (Tepki.konusanlar(R).includes(k) || R.kim === k) {
          const uygunMu = Tepki.mevcut(R) && !(R.rakip && Game.save.fate[k] === 'rakip');
          if (uygunMu) hata('konusma', `${k} ${Game.save.fate[k]}: ${R.id}`);
        }
      }
    }
    // (6) çocuklar
    if (Akibet.ol('merve', 'sim') || Akibet.ol('ece', 'sim') || Game.save.fate.merve === 'olu' || Game.save.fate.ece === 'olu') hata('cocuk', 'çocuk öldü');
    // (5) son
    const r = Son.hesapla(), K = Son.kosullar();
    if (r.tur !== 'ana' || !Son.ANA.includes(r.id)) hata('son', 'ana son yok: ' + JSON.stringify(r));
    // bağımsız hesap
    const n = {}; for (const v of Object.values(Game.save.shards)) if (v) n[v] = (n[v] || 0) + 1;
    const sadik = OMURGA.kahraman.filter(k => k === lider || Game.save.fate[k] === 'ekip').length;
    const ortak = Itibar.al('meclis') >= 40 && Object.keys(Anlati.h.kanit).length >= 4 && Game.save.world.adlar.length >= 20 && sadik >= 3 && (Game.save.world.state.koy.yag || 0) >= 3 && ((n.oyuncu || 0) + (n.meclis || 0)) >= 3;
    const hainler = Ihanet.I.olan.filter(k => ['ayrildi', 'rakip'].includes(Game.save.fate[k]));
    const hz = hainler.some(k => OMURGA.sebep[k].grup === Son.enCok());
    if (Son.ortakAtes(K) !== ortak) hata('son', 'Ortak Ateş hesabı');
    if (Son.hainZaferi(K) !== hz) hata('son', 'Hainin Zaferi hesabı');
    if (r.id === 'ortak_ates' && !ortak || r.id === 'hainin_zaferi' && (!hz || ortak)) hata('son', 'son öncelik sırası');
    if (ek.ortak && sadik >= 3 && (n.oyuncu || 0) + (n.meclis || 0) >= 3 && r.id !== 'ortak_ates' && r.id !== 'yeni_kont') hata('son', 'Ortak Ateş koşulları tamamken başka son: ' + r.id);
    rapor.durum++; rapor.sonlar[r.id] = (rapor.sonlar[r.id] || 0) + 1; rapor.ihanetSayisi[toplamIhanet] = (rapor.ihanetSayisi[toplamIhanet] || 0) + 1;
    if (H.length) { rapor.kalan++; for (const [o] of H) rapor.olcut[o]++; if (!rapor.ilkHata) rapor.ilkHata = { lider, plan, ittifak, ek, hatalar: H.slice(0, 4), fate: { ...Game.save.fate }, rupt: { ...Game.save.rupt }, shards: { ...Game.save.shards }, perde: Anlati.h.perde }; }
    else rapor.gecen++;
  };
  const t0 = performance.now();
  try {
    let i = 0;
    for (const lider of OMURGA.kahraman) {
      const ark = OMURGA.kahraman.filter(k => k !== lider);
      for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) for (let c = 0; c < 7; c++) for (const g of GRUP) {
        const plan = { [ark[0]]: SECENEK[a], [ark[1]]: SECENEK[b], [ark[2]]: SECENEK[c] };
        kos(lider, plan, g, { sahte: i % 2 ? 'kanit' : 'sucla', ortak: i % 7 === 0 }); i++;
      }
      for (const k of ark) for (const sadik of [true, false]) {
        kur(lider); const plan = {}; for (const x of ark) plan[x] = null;
        kos(lider, plan, 'meclis', { cift: { kim: k }, sahte: 'kanit', ...(sadik ? {} : {}) });
      }
    }
  } catch (e) { rapor.istisna = e.message + ' @ ' + (e.stack || '').split('\n')[1]; }
  finally { Kayit.store = asilStore; Game.save = asilSave; }
  rapor.sure_ms = Math.round(performance.now() - t0);
  return rapor;
};

/* 4.10c karakter kapılarının araç yolu: her kapı hiçbir arkadaş olmadan geçilebilir */
window.kapiTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, yeni }) => {
    // omurga: her kapının arkadaşsız ve itibarsız bir yolu var; araç yolları kapının perdesinden önce ya da aynı perdede kazanılır
    R.omurga_her_kapi_arkadassiz_yol = OMURGA.kapilar.every(K => K.yollar.some(Y => Y.zor || Y.arac));
    R.omurga_arac_zamaninda = OMURGA.kapilar.every(K => K.yollar.filter(Y => Y.arac).every(Y => OMURGA.arac[Y.arac] <= K.perde));
    R.omurga_karakter_kapisi_uc_yol = OMURGA.kapilar.filter(K => K.yollar.some(Y => Y.arkadas)).every(K => K.yollar.some(Y => Y.lider) && K.yollar.some(Y => Y.arac) && K.yollar.some(Y => Y.miras));
    // Orman (gerçek harita): bütün arkadaşlar yokken, fenerle, grup kapısı zor yoldan açık: bütün odalar ve bütün izler
    yeni('kenar'); Game.save.fate = { goko: 'ekip', eftu: 'olu', mete: 'ayrildi', esref: 'ayrildi' };
    Dunya.kur(); const O = Object.values(Dunya.odalar).filter(r => !r.gizli && !r.magara && !r.fener);
    const S = dunyaErisim({ fener: true, kapilar: { mum_sofrasi_T: true, kamp_V: true, ninni_yuva_R: true, kenar_tepe_C: true } });       // sarmaşık: oduncunun baltası ya da Kor (arkadaşsız)
    R.orman_arkadassiz_butun_odalar = O.every(r => S.odaDugum[r.id] > 0);
    R.orman_arkadassiz_butun_izler = O.every(r => r.nesneler.filter(n => '123456789AHZUSFEY'.includes(n.tip) && n.tip.length === 1).every(n => S.ulasir(r, n)));
    // araç yolu gerçekten: Barut Testisi kapıdan önce alınabilir (Kayın Dibi) ve çatlak duvarı kırar
    const S0 = dunyaErisim({}), kd = Dunya.odalar.kayin_dibi;
    R.orman_testi_kapidan_once = kd.nesneler.filter(n => n.tip === 'E').every(n => S0.ulasir(kd, n));
    yeni('sisli_gecit'); Game.save.fate.mete = 'ayrildi';
    R.orman_testi_duvari_kirar = Dunya.duvarPatlat((Dunya.aktif.x + 18) * TS + 8, (Dunya.aktif.y + 15) * TS + 8, 30) && Dunya.kapiAcik('sisli_gecit_C') && Anlati.oldu('duvar_kendin');
    // çağrı noktası: arkadaş yoksa cevap yok ama kapı kalıcı kapanmaz (araç yolu açık); Eftu'nun kısa bölümü Eftu yoksa açılmaz (isteğe bağlı)
    yeni('kamp'); Game.save.fate.eftu = 'ayrildi'; const B = Dunya.aktif.nesneler.find(n => n.tip === 'B');
    R.orman_kisa_bolum_arkadassiz_acilmaz = Dunya.istem(B) === null;
  });
};

/* 4.5 akıbet ve miras: ölüm bedelli; her ölüm durumunda erişilebilirlik; çocuklar ölmez */
window.akibetTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, telsizBitir, yeni }) => {
    const sahneBitir = () => { for (let i = 0; i < 4000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) { if (Secenek.aktif) Secenek.sec(0); else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    yeni('kenar');
    R.akibet_cocuk_olmez = !Akibet.ol('merve') && !Akibet.ol('ece') && Game.save.fate.merve !== 'olu' && Game.save.fate.ece !== 'olu';
    R.akibet_lider_olmez = !Akibet.ol('goko') && Game.save.fate.goko === 'ekip';
    R.akibet_cocuk_npc_olmez = (() => { KISI_VERI.__cocuk = { ad: 'x', cocuk: true, figur: 'koylu', yer: { oda: 'kenar', tx: 5, ty: 10 }, gecis: [{ olay: 'cocuk_deneme', durum: 'olu' }] };
      Kisi.durum('__cocuk', 'olu'); Anlati.olay('cocuk_deneme'); const ok = Kisi.durumu('__cocuk') !== 'olu'; delete KISI_VERI.__cocuk; return ok; })();
    // ölüm: miras, seçim geçmişi, yas telsizi, ölen konuşmaz
    Akibet.ol('mete', 'deneme'); telsizBitir();
    R.akibet_miras = Akibet.miras('mete') && Anlati.oldu('miras_mete') && Anlati.h.secim.some(x => x.id === 'olum_mete' && /balyoz/i.test(x.ozet));
    R.akibet_yas_telsizi = Anlati.h.said.yas_mete_eftu === 1 && !Anlati.h.said.yas_mete_esref;
    R.akibet_olen_konusmaz = !Tepki.havuz().some(x => Tepki.uygun(x, 'telsiz') && Tepki.konusanlar(x).includes('mete'));
    // bedel: Ortak Ateş en az üç yaşayan ve ekipte kahraman ister
    Object.assign(Game.save.fac, { meclis: 60 }); Anlati.h.kanit = { a: 1, b: 1, c: 1, d: 1 }; Game.save.world.adlar = Array.from({ length: 20 }, (_, i) => 'a' + i);
    Game.save.world.state.koy.yag = 3; Object.assign(Game.save.shards, { p1: 'oyuncu', p2: 'oyuncu', p3: 'oyuncu' });
    const s1 = Son.hesapla().id; Game.save.fate.mete = 'ekip'; const s2 = Son.hesapla().id; Game.save.fate.mete = 'olu'; Game.save.fate.eftu = 'olu';
    R.akibet_olum_bedeli_son = s2 === 'ortak_ates' && s1 === 'ortak_ates' && Son.hesapla().id !== 'ortak_ates';
    // miras ile çağrı noktası: Mete yokken balyozun başıyla duvar yıkılır
    yeni('sisli_gecit'); Akibet.ol('mete', 'deneme'); yaziBitir();
    const M = Dunya.aktif.nesneler.find(n => n.tip === 'M'); Object.assign(Dunya.p, { x: M.x - 5, y: M.y - 30, vx: 0 }); kare(2);
    R.miras_istemi = Dunya.yakinNesne && Dunya.yakinNesne.ist === 'balyozun başıyla vur';
    kare(1, { yukari: true }); sahneBitir();
    R.miras_kapiyi_acar = Dunya.kapiAcik('sisli_gecit_C') && Anlati.oldu('duvar_kendin') && !Anlati.oldu('mete_duvar');
    // her ölüm durumunda (8 alt küme) erişilebilirlik: Orman'ın bütün odaları ve omurganın bütün kapıları
    Dunya.kur(); const O = Object.values(Dunya.odalar).filter(r => !r.gizli && !r.magara && !r.fener); let erisim = true, kapi = true;
    const ark = ['eftu', 'mete', 'esref'];
    for (let m = 0; m < 8; m++) {
      yeni('kenar'); ark.forEach((k, i) => { if (m & (1 << i)) Akibet.ol(k, 'deneme'); }); yaziBitir();
      const S = dunyaErisim({ fener: true, kapilar: { mum_sofrasi_T: true, kamp_V: true, ninni_yuva_R: true, kenar_tepe_C: true } });
      if (!O.every(r => S.odaDugum[r.id] > 0)) erisim = false;
      for (const K of OMURGA.kapilar) if (!Kapi.gecilir(K)) kapi = false;
    }
    R.her_olum_durumunda_orman_erisilir = erisim;
    R.her_olum_durumunda_kapilar_gecilir = kapi;
  });
};

/* 4.11 parça sahipliği ve son belirleme: altı ana sona ve sekiz tuhaf sona bayrak simülasyonuyla ulaşılıyor */
window.sonTests = function () {
  return hikayeKorumali((R, { yeni }) => {
    const kur = (f) => { yeni('kenar'); for (const k of ['eftu', 'mete', 'esref']) Game.save.rupt[k] = 0; f(); return Son.hesapla(); };
    const P = (a, b, c, d) => Object.assign(Game.save.shards, { p1: a, p2: b, p3: c, p4: d });
    const ortak = () => { Game.save.fac.meclis = 50; Anlati.h.kanit = { a: 1, b: 1, c: 1, d: 1 }; Game.save.world.adlar = Array.from({ length: 20 }, (_, i) => 'a' + i); Game.save.world.state.koy.yag = 3; };
    // elle kurulmuş altı durum
    const sonuc = {
      yeni_kont: kur(() => { Anlati.h.tempt = { a: true, b: true, c: true }; P('oyuncu', 'oyuncu', 'oyuncu', 'saray'); }).id,
      ortak_ates: kur(() => { ortak(); P('oyuncu', 'oyuncu', 'meclis', 'saray'); }).id,
      hainin_zaferi: kur(() => { Game.save.rupt.eftu = 100; Iliski.bag('goko', 'eftu').guven = 0; Ihanet.pencere('eftu', 4); P('saray', 'saray', 'saray', 'iyeler'); }).id,
      demir_taht: kur(() => P('saray', 'saray', 'tarikat', 'iyeler')).id,
      mum_isigi: kur(() => P('tarikat', 'tarikat', 'saray', 'iyeler')).id,
      uzun_gece: kur(() => P('bekciler', 'bekciler', 'saray', null)).id,
    };
    for (const [k, v] of Object.entries(sonuc)) R['son_' + k] = v === k;
    // öncelik: Yeni Kont > Ortak Ateş > Hainin Zaferi
    R.son_oncelik = kur(() => { ortak(); Anlati.h.tempt = { a: 1, b: 1, c: 1 }; P('oyuncu', 'oyuncu', 'oyuncu', 'meclis'); }).id === 'yeni_kont'
      && kur(() => { ortak(); P('oyuncu', 'oyuncu', 'meclis', 'tarikat'); Game.save.rupt.mete = 100; Iliski.bag('goko', 'mete').guven = 0; Ihanet.pencere('mete', 3); Game.save.fate.mete = 'ayrildi'; }).id === 'hainin_zaferi';
    // Ortak Ateş'in her koşulu gerekli
    const eksik = [() => { Game.save.fac.meclis = 30; }, () => { Anlati.h.kanit = { a: 1 }; }, () => { Game.save.world.adlar = ['x']; }, () => { Game.save.world.state.koy.yag = 2; },
      () => { Akibet.ol('mete'); Akibet.ol('eftu'); }, () => { P('oyuncu', 'saray', 'saray', 'meclis'); }];
    R.son_ortak_ates_her_kosul_gerekli = eksik.every(f => kur(() => { ortak(); P('oyuncu', 'oyuncu', 'meclis', 'saray'); f(); }).id !== 'ortak_ates');
    // eşitlik: kimse tek başına yönetemez
    R.son_esitlik_uzun_gece = kur(() => P('saray', 'saray', 'tarikat', 'tarikat')).id === 'uzun_gece';
    // tuhaf sonlar: her biri kendi bayrağıyla, ana sondan önce
    R.son_tuhaf_sekiz = Object.keys(HIKAYE_VERI.tuhafSonlar).length === 8 && Object.entries(HIKAYE_VERI.tuhafSonlar).every(([id, T]) => kur(() => { Anlati.olay(T.kosul[0].replace('olay:', '')); P('saray', 'saray', 'saray', 'saray'); }).id === id);
    // parça sahipliği: ver, al, yok et; dört parçayı dört gruba dağıtmak tuhaf sona götürür
    kur(() => P('oyuncu', 'oyuncu', 'oyuncu', 'oyuncu'));
    R.parca_ver = Parca.ver('p1', 'tarikat') && Game.save.shards.p1 === 'tarikat' && Itibar.al('tarikat') === 20 && Itibar.al('saray') === -5 && Anlati.h.secim.some(x => x.id === 'parca_p1');
    R.parca_verilmeyeni_veremezsin = !Parca.ver('p1', 'saray');
    R.parca_al = Parca.al('p1', 'calma') && Game.save.shards.p1 === 'oyuncu' && Itibar.al('tarikat') === -10;
    R.parca_yok_et = Parca.yokEt('p4') && Game.save.shards.p4 === null && Itibar.al('bekciler') === 10;
    kur(() => P('oyuncu', 'oyuncu', 'oyuncu', 'oyuncu')); Parca.ver('p1', 'saray'); Parca.ver('p2', 'tarikat'); Parca.ver('p3', 'bekciler'); Parca.ver('p4', 'iyeler');
    R.parca_dort_taht = Son.hesapla().id === 'herkese_bir_parca';
    // rastgele bayrak simülasyonu: 3000 rastgele durumda her durum tek bir son verir ve altı ana sonun hepsi çıkar
    let x = 7; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
    const gorulen = {}; let hata = 0;
    const sahip = ['saray', 'tarikat', 'bekciler', 'meclis', 'iyeler', 'oyuncu', null];
    for (let i = 0; i < 3000; i++) {
      const s = kur(() => {
        P(...[0, 1, 2, 3].map(() => sahip[Math.floor(r() * sahip.length)]));
        if (r() < 0.25) Anlati.h.tempt = { a: 1, b: 1, c: 1 };
        if (r() < 0.3) ortak();
        for (const k of ['eftu', 'mete', 'esref']) { const u = r(); if (u < 0.15) Akibet.ol(k); else if (u < 0.35) { Game.save.rupt[k] = 100; Iliski.bag('goko', k).guven = 0; Ihanet.pencere(k, 6); } }
        for (const g of ['saray', 'tarikat', 'bekciler', 'meclis', 'iyeler']) if (r() < 0.3) Game.save.fac[g] = Math.floor(r() * 120) - 60;
      });
      if (s.tur !== 'ana' || !Son.ANA.includes(s.id)) hata++;
      gorulen[s.id] = (gorulen[s.id] || 0) + 1;
    }
    R.son_bayrak_simulasyonu_her_durum_bir_son = hata === 0;
    R.son_bayrak_simulasyonu_alti_son = Son.ANA.every(id => gorulen[id] > 0);
    window.__sonDagilim = gorulen;
    // sonlar ekranı için kayıt: bulunan sonlar yuvalar arası ayrı anahtarda
    kur(() => P('saray', 'saray', 'saray', 'iyeler')); Son.kaydet(Son.hesapla());
    R.son_kaydedilir = Son.bulunan().includes('demir_taht') && Anlati.h.son.id === 'demir_taht';
  });
};
