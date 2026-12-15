// Savaş, düşman ve merhamet testleri (ROADMAP 3.3-3.7, 3.5b, 3.5c, 3.9). Yayına girmez. Sahte kayıt deposu; gerçek localStorage'a dokunmaz.
window.savasTests = function () {
  const R = {}, asilStore = Kayit.store, asilSave = Game.save;
  const m = new Map(); Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  const bos = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false };
  const kare = (n, g = {}) => { for (let i = 0; i < n; i++) Dunya.adim({ ...bos, ...(typeof g === 'function' ? g(i) : g) }); };
  const zemin = (o, tx) => { for (let ty = 1; ty < o.h; ty++) if (o.tile(tx, ty) === '#' && o.tile(tx, ty - 1) !== '#') return ty; return o.h; };
  const koy = (id, tx, face = 1) => { const o = Dunya.testBaslat(id, { sifirla: true }); Object.assign(Dunya.p, { x: tx * TS + 3, y: zemin(o, tx) * TS - 30, vx: 0, vy: 0, face }); kare(3); return o; };
  const dusman = (tur, oda, tx, donuk = true) => { const o = Dunya.odalar[oda], e = new Dusman(tur, oda, tx, zemin(o, tx) - 1, 'test_' + tur + tx); e.donuk = donuk; Dunya.varliklar.push(e); return e; };
  const bekleBitis = (n = 200) => { for (let i = 0; i < n && (Savas.s || Savas.donma); i++) kare(1); };
  try {
    Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur();

    // 1) vuruş ve duraklama (3.3): pala yan kesiği orta duraklama (3 kare), düşman parlar ve itilir
    koy('kamp', 16); let e = dusman('oduncu', 'kamp', 18);
    kare(1, { vur: true }); let donma = 0; for (let i = 0; i < 20 && !donma; i++) { kare(1); donma = Savas.donma; }
    R.vurus_duraklamasi_orta = donma === SALDIRI.yan.durak && e.can === DUSMAN.oduncu.can - 1 && e.parla > 0;
    R.vurus_sarsinti = Dunya.sarsinti > 0;
    bekleBitis();
    // 2) denge ölçütü (GDD > 5.1): sıradan düşman (oduncu, can 6) pala ile ~2 sn (1-3 sn arası)
    koy('kamp', 16); e = dusman('oduncu', 'kamp', 18); e.T = { ...e.T, bagislanir: false }; e.baltaVar = false;
    let k = 0; for (; k < 600 && e.canli; k++) kare(1, { vur: true });
    R.denge_olcutu_orta_2sn = k >= 60 && k <= 180;
    window.__savasOlcu = { oldurmeKare: k };
    // 3) şarjlı vuruş: 34 kare basılı, bırak → ağır yarma (hasar 3, duraklama 6)
    koy('kamp', 16); e = dusman('oduncu', 'kamp', 18);
    kare(1, { vur: true }); bekleBitis(); kare(40, { vurBasili: true }); const sarjDolu = Savas.sarj >= SARJ_SURE; kare(1);
    const agir = Savas.s && Savas.s.ad === 'agir'; donma = 0; for (let i = 0; i < 20 && !donma; i++) { kare(1); donma = Savas.donma; }
    R.sarjli_vurus = sarjDolu && agir && donma >= 5 && e.can === DUSMAN.oduncu.can - 1 - 3;
    // 4) havadan pike: düşmana değince sekme
    koy('kamp', 16); e = dusman('pusucu', 'kamp', 17); e.durum = 'kovala';
    Object.assign(Dunya.p, { x: 17 * TS + 1, y: 4 * TS, vy: 0, onGround: false }); kare(1, { asagi: true, vur: true });
    let sekti = false; for (let i = 0; i < 60 && !sekti; i++) { kare(1, { asagi: true }); sekti = Dunya.p.vy < -3; }
    R.pike_sekme = sekti && e.can < DUSMAN.pusucu.can;
    // 5) kalkan: önden blok, arkadan vurulur
    koy('kamp', 16); e = dusman('muhafiz', 'kamp', 18); e.face = -1;
    kare(1, { vur: true }); bekleBitis(); R.kalkan_onden_tutar = e.can === DUSMAN.muhafiz.can;
    e.face = 1; Object.assign(Dunya.p, { x: 16 * TS + 3, vx: 0 }); e.x = 18 * TS + 2; e.itme = 0; kare(1, { vur: true }); bekleBitis(); R.kalkan_arkadan_vurulur = e.can < DUSMAN.muhafiz.can;
    // 6) zincir: kalkanı çeker (3.5)
    koy('kamp', 16); e = dusman('muhafiz', 'kamp', 20); e.face = -1; Object.assign(Dunya.d, { yuvalar: ['fener', 'zincir'] }); Dunya.d.esya.zincir = Dunya.d.esya.fener = true;
    kare(1, { arac2: true }); kare(30);
    R.zincir_kalkan_ceker = e.kalkan === false;
    // 7) zincir: kanca halkasına çeker (Kayın Gövdesi H)
    const og = koy('kayin_govde', 15); Object.assign(Dunya.d, { yuvalar: ['zincir', null] }); Dunya.d.esya.zincir = true;
    const H = og.nesneler.find(n => n.tip === 'H'); Object.assign(Dunya.p, { x: H.x - 45, y: H.y - 7 + 44 - 12, vx: 0, vy: 0, onGround: false, face: 1 });
    const u0 = Math.hypot(H.x - (Dunya.p.x + 5), H.y - 7 - Dunya.p.y); kare(1, { arac1: true, yukariBasili: true }); let enYakin = u0;
    for (let i = 0; i < 60; i++) { kare(1); enYakin = Math.min(enYakin, Math.hypot(H.x - (Dunya.p.x + 5), H.y - 7 - Dunya.p.y)); }
    R.zincir_kancaya_ceker = enYakin < 14 && u0 > 40;
    // 8) kuburluk (3.5b): sınırlı mermi, tok, uzun dolum; kalkanı tanımaz
    koy('kamp', 14); e = dusman('muhafiz', 'kamp', 20); e.face = -1; Dunya.d.esya.kuburluk = true; Dunya.d.yuvalar = ['kuburluk', null]; Dunya.d.barut = 2;
    kare(1, { arac1: true }); const canSonra = e.can, mermi = Dunya.d.barut, dolum = Savas.dolum; kare(1, { arac1: true });
    R.kuburluk_tok_ve_sinirli = canSonra === DUSMAN.muhafiz.can - 4 && mermi === 1 && dolum > 60 && Dunya.d.barut === 1 && Dunya.sarsinti >= 4;
    kare(ARAC.kuburluk.dolum + 12); Dunya.d.barut = 0; kare(1, { arac1: true }); R.kuburluk_mermisiz_atmaz = Savas.dolum === 0;
    // 9) barut testisi: alan patlaması çatlak duvarı kırar (araç yolu, arkadaşsız)
    koy('sisli_gecit', 14); Dunya.d.esya.testi = true; Dunya.d.yuvalar = ['testi', null]; Dunya.d.testi = 1;
    kare(1, { arac1: true }); kare(90);
    R.testi_duvari_kirar = Dunya.kapiAcik('sisli_gecit_C') && Dunya.d.testi === 0;
    // 10) düşman çekirdeği (3.6): fark etme ve uyarı süresi; her tür
    const uyariSure = {};
    for (const tur of ['oduncu', 'pusucu', 'muhafiz']) {
      koy('kamp', 12); e = dusman(tur, 'kamp', tur === 'pusucu' ? 15 : 17, false); e.face = -1;
      let gecmis = [], once = e.durum;
      for (let i = 0; i < 400 && e.durum !== 'saldiri'; i++) { kare(1); if (e.durum !== once) { gecmis.push(e.durum); once = e.durum; } }
      let u = 0; e.durumAyarla('kovala'); for (let i = 0; i < 300 && e.durum !== 'saldiri'; i++) { kare(1); if (e.durum === 'uyari') u++; }
      uyariSure[tur] = u; R['dusman_fark_eder_' + tur] = gecmis.includes('kovala') && (gecmis.includes('tepki') || gecmis.includes('acil') || gecmis.includes('borazan'));
    }
    R.dusman_uyari_en_az_18 = Object.values(uyariSure).every(u => u >= 18);
    window.__savasOlcu.uyari = uyariSure;
    // ses: arkadan kaçış sesi → şüphe
    koy('kamp', 15); e = dusman('oduncu', 'kamp', 19, false); e.face = 1; kare(2); Dunya.gurultu(Dunya.p, 100); kare(3);
    R.dusman_sesten_suphelenir = e.durum === 'supheli' || e.fark === 2;
    // alarm: muhafız borazan çalar, yakındaki oduncu da fark eder
    koy('kamp', 12); const mh = dusman('muhafiz', 'kamp', 18, false), od = dusman('oduncu', 'kamp', 28, false); mh.face = -1; od.face = 1;
    let borazan = false; for (let i = 0; i < 80; i++) { kare(1); if (mh.durum === 'borazan') borazan = true; }
    R.alarm_borazan_yayilir = borazan && od.fark === 2;
    // gizli pusucu yaklaşınca açılır
    koy('kamp', 10); e = dusman('pusucu', 'kamp', 16, false); const gizliydi = e.durum === 'gizli'; kare(1); for (let i = 0; i < 40; i++) kare(1, { sag: true });
    R.pusucu_gizlenir_ve_acilir = gizliydi && e.durum !== 'gizli';
    // denge kırılınca sendeler (pusucu)
    koy('kamp', 16); e = dusman('pusucu', 'kamp', 18); e.durum = 'kovala'; e.can = 99; for (let i = 0; i < 3; i++) { kare(1, { vur: true }); bekleBitis(); }
    R.denge_kirilinca_sendeler = e.durum === 'sendele';
    // 11) Bitir / Bağışla (3.7)
    koy('kamp', 16); e = dusman('oduncu', 'kamp', 18); e.can = 99;
    for (let i = 0; i < 6 && e.durum !== 'sersem'; i++) { kare(1, { vur: true }); bekleBitis(); }
    const sersemOldu = e.durum === 'sersem', baltaDustu = Dunya.varliklar.some(v => v instanceof YerEsya);
    kare(2); const istem = Dunya.merhametIstem === e; kare(1, { vur: true }); bekleBitis(); kare(60);
    const st = Dunya.d.state;
    R.bitir_calisir = sersemOldu && istem && !e.canli && st.merhamet.bitir === 1 && st.dusman[e.id] === 'bitir' && st.koy.mezar === 1;
    R.kapma_balta_duser = baltaDustu;
    koy('kamp', 16); e = dusman('oduncu', 'kamp', 18); e.can = 99; Dunya.d.esya.fener = true; Dunya.d.yag = 100;
    for (let i = 0; i < 6 && e.durum !== 'sersem'; i++) { kare(1, { vur: true }); bekleBitis(); }
    const yag0 = Dunya.d.yag; kare(100, { fener: true });
    const st2 = Dunya.d.state;
    R.bagisla_calisir = e.durum === 'bagislandi' && st2.merhamet.bagisla === 1 && st2.koy.pencere === 1 && st2.dusman[e.id] === 'bagisla';
    R.bagisla_yag_harcar = yag0 - Dunya.d.yag > 100 * YAG_HIZ + 8;
    const yk = Kayit.yukle(); R.merhamet_kayda_yazilir = yk.world.state.merhamet.bagisla === 1 && yk.world.state.koy.pencere === 1;
    // teslim olan muhafız: ↑ ile seçim, "Bırak, gitsin." 
    koy('kamp', 16); e = dusman('muhafiz', 'kamp', 18); e.face = 1; e.can = 3; e.denge = 1;
    kare(1, { vur: true }); bekleBitis(); kare(2); const teslim = e.durum === 'teslim'; kare(1, { yukari: true }); kare(1);
    if (Secenek.aktif) Secenek.sec(0); kare(5);   // Phase 4: ↑ seçim açar (Bırak / Konuştur); ilk seçenek bırakır
    R.teslim_ve_birak = teslim && e.durum === 'kac' && Dunya.d.state.merhamet.birak === 1;
    // 12) kapma (3.9): balta alınır, ağır vurur, sarmaşığı keser, 8 vuruşta kırılır
    koy('kamp', 6); Dunya.varliklar.push(new YerEsya('balta', 'kamp', 6 * TS, 10 * TS)); kare(30); kare(1, { yukari: true }); Dunya.sonrakiYazi(); Dunya.yazi = null;
    const aldi = Dunya.p.kapma && Dunya.p.kapma.kalan === 8;
    Object.assign(Dunya.p, { x: 8 * TS - 12, face: 1 }); kare(2); kare(1, { vur: true }); bekleBitis(); kare(5);
    R.kapma_balta_alinir = aldi;
    R.balta_sarmasik_keser = Dunya.kapiAcik('kamp_V') && Dunya.p.kapma && Dunya.p.kapma.kalan === 7;
    for (let i = 0; i < 7; i++) { Savas.kapmaKullan(Dunya); } Dunya.yazi = null; Dunya.kuyruk = [];
    R.balta_kirilir = !Dunya.p.kapma;
    // sarmaşığın arkasındaki can kabı
    const Ecan = Dunya.aktif.nesneler.find(n => n.tip === 'E'); Object.assign(Dunya.p, { x: Ecan.x - 5, y: Ecan.y - 30 }); kare(1, { yukari: true }); Dunya.yazi = null; Dunya.kuyruk = [];
    R.sarmasik_ardinda_can = Dunya.p.canMax === Lider.HIZ.can + 1 && Dunya.d.canKabi === 1;
    // 13) oyuncu hasarı ve ölüm: geri tepme, dokunulmazlık, can biterse son kayıt fenerinde uyanır
    koy('kenar', 10); Dunya.d.kayit = { oda: 'kenar', x: 7 * TS + 3, y: 10 * TS - 30 }; e = dusman('oduncu', 'kenar', 12, false); e.face = -1;
    const can0 = Dunya.p.can; let vuruldu = false; for (let i = 0; i < 200 && !vuruldu; i++) { kare(1); vuruldu = Dunya.p.can < can0; }
    R.oyuncu_hasar_ve_dokunulmazlik = vuruldu && Dunya.p.dokunulmazT > 0 && (Dunya.p.durum === 'hasar' || Savas.donma > 0);
    Dunya.p.can = 1; Dunya.p.dokunulmazT = 0; Dunya.oyuncuVur(1, 0); const oldu = Dunya.p.olu > 0; kare(130);
    R.olum_ve_fenerde_uyanis = oldu && !Dunya.p.olu && Dunya.p.can === Dunya.p.canMax && Math.abs(Dunya.p.x - (7 * TS + 3)) < 2;
    // diken: 1 can, güvenli yere dönüş
    koy('kenar', 36); const c1 = Dunya.p.can; Object.assign(Dunya.p, { x: 38 * TS + 3, y: 10 * TS - 30 - 20, vx: 0, vy: 1 }); kare(60);
    R.diken_bir_can = Dunya.p.can === c1 - 1 && !Dunya.p.olu;
    // 14) efsunlar (3.5c)
    koy('kamp', 16); e = dusman('pusucu', 'kamp', 19); e.durum = 'kovala'; Dunya.d.efsun = 'yel'; kare(1, { efsun: true });
    R.efsun_yel_savurur = e.itme > 3 && Efsun.bekleme > 0;
    koy('kamp', 7); Dunya.d.efsun = 'kor'; Efsun.bekleme = 0; Object.assign(Dunya.p, { x: 7 * TS - 4 }); kare(1, { efsun: true }); kare(3);
    R.efsun_kor_sarmasik_yakar = Dunya.kapiAcik('kamp_V');
    koy('kamp', 12); e = dusman('oduncu', 'kamp', 17, false); e.face = -1; Dunya.d.efsun = 'golge'; Efsun.bekleme = 0; kare(1, { efsun: true });
    for (let i = 0; i < 60; i++) kare(1);
    R.efsun_golge_gorunmez = e.fark !== 2;
    // 15b) kısa bölüm (3.8): Oduncu Kampı'nın ateşinde Eftu'nun telsizi → Eftu oynanır → çıkışta Göko'ya dönülür
    const ok = Dunya.testBaslat('kamp', { sifirla: true }); const Bn = ok.nesneler.find(n => n.tip === 'B');
    Object.assign(Dunya.p, { x: Bn.x - 5, y: Bn.y - 30 }); kare(2); const bIstem = Dunya.yakinNesne && Dunya.yakinNesne.n === Bn;
    kare(1, { yukari: true }); for (let i = 0; i < 2000 && (Sahne.aktif || !Telsiz.bos()); i++) kare(1);
    const eftuOynanir = Dunya.p.kim === 'eftu' && Dunya.aktif.id === 'kuzey_yolu' && Dunya.p.canMax === Lider.KAHRAMAN.eftu.can;
    const Xn = Dunya.aktif.nesneler.find(n => n.tip === 'X'); Object.assign(Dunya.p, { x: Xn.x - 5, y: Xn.y - 30 }); kare(2); kare(1, { yukari: true });
    for (let i = 0; i < 20 && Dunya.yazi; i++) Dunya.sonrakiYazi(); kare(2);
    R.kisa_bolum_lider_degisip_doner = bIstem && eftuOynanir && Dunya.p.kim === 'goko' && Dunya.aktif.id === 'kamp' && Dunya.d.state.gorulen.eftu_kuzey === true && !Dunya.kisa;
    R.kisa_bolum_donus_telsizi = Telsiz.kuyruk.length > 0 || !!Telsiz.aktif;
    R.kisa_bolum_haritada_yok = Dunya.odalar.kuzey_yolu.gizli && Dunya.komsular(Dunya.odalar.kuzey_yolu).size === 1;
    // kısa bölüm geçilebilir: Eftu (düşmansız) koşar, boşluk kenarında zıplar, havada atılır
    const kq = Dunya.testBaslat('kuzey_yolu', { sifirla: true }); Dunya.p = Object.assign(new Lider(4 * TS, 11 * TS - 30, 'eftu'), { safe: Dunya.p.safe });
    let atildi = false, hasarsiz = true; const can0e = Dunya.p.can;
    for (let i = 0; i < 1500 && Dunya.p.x < 46 * TS; i++) {
      const p = Dunya.p, on = Math.floor((p.x + p.w + 4) / TS), ay = Math.floor((p.y + p.h + 2) / TS);
      const bosluk = kq.tile(on, ay) !== '#' && p.onGround;
      if (p.onGround) atildi = false;
      const kac = !p.onGround && !atildi && p.vy > -1.5; if (kac) atildi = true;
      kare(1, { sag: true, zipla: bosluk, ziplaBasili: true, kac });
      if (Dunya.p.can < can0e) hasarsiz = false;
    }
    R.kisa_bolum_eftu_ile_gecilir = Dunya.p.x >= 46 * TS && hasarsiz;
    window.__savasOlcu.kisaBolum = { x: Math.round(Dunya.p.x / TS) };
    // kahraman denemesi (duraklatma menüsü): dört hareket seti sırayla
    Dunya.p = Object.assign(new Lider(Dunya.p.x, Dunya.p.y, 'goko'), { safe: Dunya.p.safe });
    const sira = []; for (let i = 0; i < 4; i++) { Dunya.kahramanDene(); Dunya.yazi = null; Dunya.kuyruk = []; sira.push(Dunya.p.kim); }
    R.kahraman_deneme_dongusu = sira.join() === 'eftu,mete,esref,goko';
    // diğer kahramanların saldırıları: Mete balyoz ağır (HİS TURU 1: çarpan yok, değer SALDIRI.balyoz'da), Eşref arbalet mermi
    koy('kamp', 16); e = dusman('oduncu', 'kamp', 18); e.can = 99; Dunya.p = Object.assign(new Lider(Dunya.p.x, Dunya.p.y, 'mete'), { safe: Dunya.p.safe }); kare(2);
    kare(1, { vur: true }); bekleBitis(60); R.mete_balyoz_agir_hasar = e.can === 99 - SALDIRI.balyoz.hasar;
    Dunya.p = Object.assign(new Lider(Dunya.p.x, Dunya.p.y, 'esref'), { safe: Dunya.p.safe }); e.x = 24 * TS; e.can = 99; e.durumAyarla('kovala'); e.denge = DUSMAN.oduncu.denge; kare(2);
    kare(1, { vur: true }); let mermiVar = false; for (let i = 0; i < 30; i++) { kare(1); if (Dunya.varliklar.some(v => v instanceof Mermi)) mermiVar = true; }
    R.esref_arbalet_mermi = mermiVar && e.can === 99 - MERMI.civata.hasar;
    // 15) düşmanlı odada kare süresi (Sisli Geçit, oduncu + muhafız, fener yanık)
    Dunya.testBaslat('sisli_gecit', { sifirla: true, dusman: true, fener: true }); Dunya.d.yag = 100;
    const olc = []; for (let i = 0; i < 240; i++) { const t0 = performance.now(); Dunya.adim({ ...bos, sag: i % 80 < 40, sol: i % 80 >= 40, fener: i % 30 < 20, vur: i % 25 === 0 }); Game.draw(); olc.push(performance.now() - t0); }
    olc.sort((a, b) => a - b); window.__savasOlcu.kare = { ort: +(olc.reduce((a, b) => a + b, 0) / olc.length).toFixed(2), p95: +olc[Math.floor(olc.length * 0.95)].toFixed(2) };
    R.dusmanli_oda_60fps = window.__savasOlcu.kare.p95 < 16.7 && Dunya.varliklar.filter(v => v instanceof Dusman).length >= 2;
  } catch (er) {
    R.istisna = er.message + ' @ ' + (er.stack || '').split('\n')[1];
  } finally {
    Kayit.store = asilStore; Game.save = asilSave; Dunya.fenerYanik = false; Sahne.sifirla(); Telsiz.sifirla(); Savas.sifirla(); Dunya.varliklar = [];
  }
  return R;
};
