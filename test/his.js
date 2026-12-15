// HİS TURU 1 testleri: menzil, Göko'nun dizisi, kalkanlı muhafızın yolları, can ve iyileşme, dört kahramanın oyun tarzı, kahraman denemeleri.
// Yayına girmez. Sahte kayıt deposu; gerçek localStorage'a dokunmaz.
window.hisTests = function () {
  const R = {}, asilStore = Kayit.store, asilSave = Game.save, asilRandom = Math.random;
  const m = new Map(); Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  const bos = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false };
  const kare = (n, g = {}) => { for (let i = 0; i < n; i++) Dunya.t++, Dunya.adim({ ...bos, ...(typeof g === 'function' ? g(i) : g) }); };
  const zemin = (o, tx) => { for (let ty = 1; ty < o.h; ty++) if (o.tile(tx, ty) === '#' && o.tile(tx, ty - 1) !== '#') return ty; return o.h; };
  const koy = (id, tx, kim = 'goko', face = 1) => {
    const o = Dunya.testBaslat(id, { sifirla: true });
    if (kim !== 'goko') Dunya.p = Object.assign(new Lider(0, 0, kim), { safe: Dunya.p.safe });
    Object.assign(Dunya.p, { x: tx * TS + 3, y: zemin(o, tx) * TS - 30, vx: 0, vy: 0, face }); kare(3); return o;
  };
  const dusman = (tur, oda, tx, face = -1, donuk = true) => { const o = Dunya.odalar[oda], e = new Dusman(tur, oda, tx, zemin(o, tx) - 1, 'his_' + tur + tx); e.donuk = donuk; e.face = face; Dunya.varliklar.push(e); return e; };
  const bekle = (n = 200) => { for (let i = 0; i < n && (Savas.s || Savas.donma); i++) kare(1); };
  const vur = (g = {}) => { kare(1, { vur: true, ...g }); bekle(); };
  const pgx = () => Dunya.aktif.x * TS + Dunya.p.x + Dunya.p.w / 2;
  try {
    Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur();

    // 1) menzil: pala 36 px ötedeki düşmana değer (eskiden 30 px'ten kısaydı); duraklama aynı (tokluk)
    koy('kamp', 14); let e = dusman('oduncu', 'kamp', 17); e.x = Math.round(pgx() - Dunya.aktif.x * TS + 34 - e.w / 2);
    vur(); R.menzil_pala_uzun = e.can === DUSMAN.oduncu.can - 1 && SALDIRI.yan.kutu[1] >= 42 && SALDIRI.yan.durak === 3;

    // 2) Göko: üçlü kesik (yan → yan2 → yan3), üçüncüsü ağır; kaçışın içinde X atılma kesiği
    koy('kamp', 14); e = dusman('oduncu', 'kamp', 16); e.can = 99; e.T = { ...e.T, bagislanir: false };
    const dizi = []; for (let i = 0; i < 60 && dizi.length < 3; i++) { const once = Savas.s && Savas.s.ad; kare(1, { vur: i % 4 === 0 }); const s = Savas.s && Savas.s.ad; if (s && s !== once) dizi.push(s); }
    R.goko_uclu_kesik = dizi.join() === 'yan,yan2,yan3';
    bekle(); koy('kamp', 12); kare(1, { kac: true }); kare(2); kare(1, { vur: true });
    R.goko_atilma_kesigi = !!Savas.s && Savas.s.ad === 'atilma' && Math.abs(Dunya.p.vx) > 2;

    // 3) kalkanlı muhafız: "imkânsız duvar" değil
    // 3a) önden pala: gard sayısı kadar blok, sonra gard açılır (sendeler) ve vurulur
    koy('kamp', 15); e = dusman('muhafiz', 'kamp', 17); e.T = { ...e.T, teslim: false };
    const yaklas = () => { Object.assign(Dunya.p, { x: e.x - 26, vx: 0 }); kare(1); };      // blok oyuncuyu geri iter: her vuruştan önce yaklaş
    let blok = 0; for (let i = 0; i < DUSMAN.muhafiz.gard + 2 && e.durum !== 'sendele'; i++) { const c = e.can; yaklas(); vur(); if (e.can === c && e.durum !== 'sendele') blok++; kare(15); }
    const gardAcildi = e.durum === 'sendele', can0 = e.can; yaklas(); vur();
    R.muhafiz_gard_acilir = blok === DUSMAN.muhafiz.gard - 1 && gardAcildi && e.can < can0;
    // 3b) şarjlı yarma gardı tek vuruşta açar
    koy('kamp', 15); e = dusman('muhafiz', 'kamp', 17); kare(40, { vurBasili: true }); kare(1); bekle();
    R.muhafiz_sarjli_gard_kirar = e.durum === 'sendele';
    // 3c) saldırısından sonra toparlanırken açık
    koy('kamp', 15); e = dusman('muhafiz', 'kamp', 17); e.fark = 2; e.durumAyarla('toparlan'); vur();
    R.muhafiz_toparlanirken_acik = e.can === DUSMAN.muhafiz.can - 1;
    // 3d) yavaş döner: arkasına geçince birkaç vuruşluk zaman
    koy('kamp', 20, 'goko', -1); e = dusman('muhafiz', 'kamp', 17, -1, false); e.fark = 2; e.durumAyarla('kovala');
    kare(10); const hala = e.face === -1; kare(DUSMAN.muhafiz.donus + 4); R.muhafiz_yavas_doner = hala && e.face === 1;
    // 3e) barut kalkanı söker (kalıcı); zincir çeker
    koy('kamp', 13); e = dusman('muhafiz', 'kamp', 19); Object.assign(Dunya.d, { yuvalar: ['kuburluk', null], barut: 2 }); Dunya.d.esya.kuburluk = true; kare(1, { arac1: true });
    R.muhafiz_barut_kalkan_soker = e.kalkan === false && e.can === DUSMAN.muhafiz.can - ARAC.kuburluk.hasar;
    // 3f) Göko havadan pike: kalkan yukarıyı tutmaz
    koy('kamp', 16); e = dusman('muhafiz', 'kamp', 17); Object.assign(Dunya.p, { x: 17 * TS + 1, y: 5 * TS, vy: 0, onGround: false }); kare(1, { asagi: true, vur: true });
    for (let i = 0; i < 60 && e.can === DUSMAN.muhafiz.can; i++) kare(1, { asagi: true }); R.muhafiz_pike_ustten = e.can < DUSMAN.muhafiz.can;

    // 4) Eftu: suikast, kritik, Gölge Adımı
    koy('kamp', 14, 'eftu'); e = dusman('muhafiz', 'kamp', 16, 1); e.fark = 0;     // sırtı dönük, fark etmemiş
    vur(); R.eftu_suikast_insan = !e.canli;
    koy('kamp', 14, 'eftu'); e = dusman('oduncu', 'kamp', 16, 1); e.fark = 0; vur();
    R.eftu_suikast_sisli_sersem = e.durum === 'sersem' && e.canli;                     // sisli: Bitir / Bağışla seçimi korunur
    koy('kamp', 14, 'eftu'); e = dusman('oduncu', 'kamp', 16, 1); e.fark = 2; e.can = 99; vur();
    R.eftu_kritik_arkadan = e.can === 99 - SALDIRI.hancer.hasar * HIS_AYAR.eftu.kritikCarpan;
    koy('kamp', 14, 'eftu'); e = dusman('oduncu', 'kamp', 16, -1); e.fark = 2; e.can = 99; e.T = { ...e.T, bagislanir: false }; vur();
    R.eftu_onden_sradan = e.can === 99 - SALDIRI.hancer.hasar;
    // Gölge Adımı: önündeki uyanık muhafızın içinden geçer, görünmez; muhafız dönmez; arkadan vuruş suikast
    koy('kamp', 13, 'eftu'); e = dusman('muhafiz', 'kamp', 16, -1, false); e.fark = 2; e.durumAyarla('kovala');
    kare(1, { kac: true, sag: true }); const gorunmez = Dunya.golge > 0; kare(14, { sag: true }); kare(6);
    const arkada = pgx() > e.merkez().gx + 6, donmedi = e.face === -1;
    Dunya.p.face = -1; kare(1); vur(); R.eftu_golge_adimi_arkaya_suikast = gorunmez && arkada && donmedi && !e.canli;
    R.eftu_sessiz = HIS_AYAR.eftu.sessizGorus < 1;

    // 5) Mete: balyoz kalkanı söker, şok dalgası arkadakini sarsar, zırh, hücum, çakılma alanı
    koy('kamp', 15, 'mete'); e = dusman('muhafiz', 'kamp', 17); const arka = dusman('oduncu', 'kamp', 13); arka.can = 99;
    vur(); R.mete_balyoz_kalkan_soker = e.kalkan === false && e.can < DUSMAN.muhafiz.can;
    R.mete_sok_dalgasi = arka.can < 99;
    koy('kamp', 15, 'mete'); kare(1, { vur: true }); kare(4); Dunya.p.dokunulmazT = 0; Dunya.oyuncuVur(1, pgx() + 20);
    R.mete_zirhli_sallar = !!Savas.s && Savas.s.ad === 'balyoz' && Dunya.p.durum === 'saldir' && Dunya.p.can === Dunya.p.canMax - 1; bekle();
    koy('kamp', 12, 'mete'); e = dusman('oduncu', 'kamp', 15); e.can = 99; const x0 = Dunya.p.x; kare(1, { kac: true }); bekle(80);
    R.mete_hucum = Dunya.p.x - x0 > 20 && e.can < 99;
    koy('kamp', 15, 'mete'); e = dusman('oduncu', 'kamp', 18); e.can = 99; Object.assign(Dunya.p, { y: Dunya.p.y - 40, onGround: false, vy: 0 }); kare(1, { kac: true });
    for (let i = 0; i < 60 && Dunya.p.durum === 'cakil'; i++) kare(1); R.mete_cakilma_alani = e.can < 99;

    // 6) Eşref: cıvata, delici (kalkan söker, iki düşman deler), kapan, zayıf nokta ×2, platformlar
    koy('kamp', 12, 'esref'); e = dusman('muhafiz', 'kamp', 17); const e2 = dusman('oduncu', 'kamp', 20); e2.can = 99;
    kare(SALDIRI.delici ? HIS_AYAR.esref.sarjSure + 4 : 0, { vurBasili: true }); kare(1); for (let i = 0; i < 60; i++) kare(1);
    R.esref_delici_kalkan_soker = e.kalkan === false && e.can < DUSMAN.muhafiz.can;
    R.esref_delici_deler = e2.can < 99 || (window.__hisNot = { e2y: e2.kutu(Dunya), ey: e.kutu(Dunya) }, false);
    koy('kamp', 12, 'esref'); e = dusman('oduncu', 'kamp', 14, -1, false); e.can = 99; e.fark = 2; e.durumAyarla('kovala');
    kare(1, { kac: true }); const kapanVar = Dunya.varliklar.some(v => v instanceof Kapan);
    let tuz = false; for (let i = 0; i < 200 && !tuz; i++) { kare(1); tuz = e.durum === 'tuzak'; }
    R.esref_kapan_sabitler = kapanVar && tuz;
    e.donuk = true; const c0 = e.can; Dunya.p.face = 1; Object.assign(Dunya.p, { x: e.x - 40 }); kare(1, { vur: true }); for (let i = 0; i < 40; i++) kare(1);
    R.esref_zayif_nokta_cift = c0 - e.can === MERMI.civata.hasar * HIS_AYAR.esref.zayifCarpan;
    koy('kamp', 18, 'esref'); Dunya.p.vy = -3; Dunya.p.onGround = false; Dunya.p.y -= 20; kare(1, { kac: true }); R.esref_havada_platform = Dunya.gecici.size > 0;

    // 7) can ve iyileşme
    koy('kenar', 6); R.can_arttirildi = Dunya.p.canMax === HIS_AYAR.kahraman.goko.can && HIS_AYAR.kahraman.goko.can >= 6;
    Dunya.d.merhem = 2; Dunya.p.can = 2; kare(HIS_AYAR.iyilesme.merhemSure + 2, { asagi: true });
    R.merhem_iyilestirir = Dunya.p.can === 2 + HIS_AYAR.iyilesme.merhemCan && Dunya.d.merhem === 1;
    Dunya.p.can = 2; kare(10, { asagi: true }); kare(1); kare(HIS_AYAR.iyilesme.merhemSure - 5, { asagi: true, sag: true }); R.merhem_yururken_olmaz = Dunya.p.can === 2;
    const S = Dunya.aktif.nesneler.find(n => n.tip === 'S'); Object.assign(Dunya.p, { x: S.x - 5, y: S.y - 30 }); kare(2); kare(1, { yukari: true }); Dunya.yazi = null; Dunya.kuyruk = [];
    R.fener_doldurur = Dunya.p.can === Dunya.p.canMax && Dunya.d.merhem === HIS_AYAR.iyilesme.merhemMax;
    // ardıç tanesi: bağışlanan bırakır; öldürmede şans + garanti
    koy('kamp', 16); e = dusman('oduncu', 'kamp', 18); Dunya.d.esya.fener = true; Dunya.d.yag = 100; e.can = 99;
    for (let i = 0; i < 8 && e.durum !== 'sersem'; i++) vur(); kare(100, { fener: true });
    R.bagislanan_tane_birakir = e.durum === 'bagislandi' && Dunya.varliklar.some(v => v instanceof YerEsya && v.tur === 'tane');
    const tane = Dunya.varliklar.find(v => v instanceof YerEsya && v.tur === 'tane'); Dunya.p.can = 1; Dunya.yazi = null; Dunya.kuyruk = [];
    const Rt = Dunya.odalar[tane.oda]; Object.assign(Dunya.p, { x: Rt.x * TS + tane.x - Dunya.aktif.x * TS, y: Rt.y * TS + tane.y - Dunya.aktif.y * TS - 24 }); kare(30);
    R.tane_iyilestirir = Dunya.p.can === 1 + HIS_AYAR.iyilesme.taneCan && tane.sil;
    Math.random = () => 0.99; Dunya.taneSay = 0; let dustu = 0;
    for (let i = 0; i < HIS_AYAR.iyilesme.taneGaranti; i++) { const n0 = Dunya.varliklar.filter(v => v.tur === 'tane').length; const d = dusman('pusucu', 'kamp', 20); d.ol(Dunya, 'bitir'); if (Dunya.varliklar.filter(v => v.tur === 'tane').length > n0) dustu = i + 1; }
    Math.random = asilRandom; R.tane_garanti = dustu === HIS_AYAR.iyilesme.taneGaranti;
    // kayıt: merhem yazılır; eski kayıtta yoksa dolu başlar
    const yk = Kayit.yukle(); R.merhem_kayitta = typeof yk.world.merhem === 'number';
    const eski = Dunya.yeniDurum(); delete eski.merhem; R.merhem_eski_kayit_onarilir = Dunya.durumOnar(eski).d.merhem === HIS_AYAR.iyilesme.merhemMax;

    // 8) kahraman denemeleri: menüden açılır, doğru kahraman, hikâyeye yazılmaz, çıkışta Göko'ya dönülür
    for (const [id] of Dunya.DENEMELER) {
      const B = ORMAN.kisaBolumler[id];
      Dunya.testBaslat('kamp', { sifirla: true }); const olay0 = JSON.stringify(Anlati.h.olay || {}), mer0 = JSON.stringify(Dunya.d.state.merhamet);
      Dunya.durdu = false; Dunya.denemeMenu(); const L = Secenek.aktif && Secenek.aktif.L; Secenek.sec(Dunya.DENEMELER.findIndex(x => x[0] === id));
      for (let i = 0; i < 2500 && (Sahne.aktif || !Telsiz.bos()); i++) kare(1);
      const acildi = L && L.length === 4 && Dunya.p.kim === B.kim && Dunya.aktif.id === B.oda && Dunya.kisa && Dunya.kisa.deneme;
      // bir düşman öldür: deneme dünyaya yazılmaz
      const d = Dunya.varliklar.find(v => v instanceof Dusman && v.oda === B.oda); if (d) d.ol(Dunya, 'bitir');
      const Xn = Dunya.aktif.nesneler.find(n => n.tip === 'X'); Object.assign(Dunya.p, { x: Xn.x - 5, y: Xn.y - 30 }); kare(2); kare(1, { yukari: true });
      for (let i = 0; i < 20 && Dunya.yazi; i++) Dunya.sonrakiYazi(); kare(2);
      R['deneme_' + id] = acildi && Dunya.p.kim === 'goko' && Dunya.aktif.id === 'kamp' && !Dunya.kisa
        && JSON.stringify(Dunya.d.state.merhamet) === mer0 && JSON.stringify(Anlati.h.olay || {}) === olay0;
    }
    // Mete denemesi: çatlak duvar yere çakılmayla açılır (her denemede baştan kapalı)
    let o = Dunya.testBaslat('mete_degirmen', { sifirla: true }); Dunya.kisa = { id: 'mete_deneme', kim: 'mete', deneme: true, merhem: 3, donus: { oda: 'kamp', x: 40, y: 100, can: 6 } };
    Dunya.p = Object.assign(new Lider(28 * TS, 5 * TS, 'mete'), { safe: Dunya.p.safe }); kare(2); kare(1, { kac: true }); for (let i = 0; i < 80 && Dunya.p.durum === 'cakil'; i++) kare(1);
    R.deneme_mete_duvar_cakilmayla = Dunya.kapiAcik('mete_degirmen_C');
    // Eşref denemesi: yüksek set ↑+C platformla çıkılır (platformsuz çıkılmaz)
    o = Dunya.testBaslat('esref_depo', { sifirla: true }); Dunya.kisa = { id: 'esref_deneme', kim: 'esref', deneme: true, merhem: 3, donus: { oda: 'kamp', x: 40, y: 100, can: 6 } };
    const set = (plat) => { Dunya.gecici.clear(); Dunya.p = Object.assign(new Lider(33 * TS, 11 * TS - 30, 'esref'), { safe: Dunya.p.safe }); kare(3);
      if (plat) kare(1, { kac: true, yukariBasili: true });
      let ust = false; for (let i = 0; i < 160 && !ust; i++) { const p = Dunya.p; kare(1, { sag: true, zipla: p.onGround && i % 20 === 0, ziplaBasili: true }); ust = p.onGround && p.y + p.h <= 7 * TS + 1; }
      return ust; };
    R.deneme_esref_set_platformsuz_cikilmaz = !set(false);
    R.deneme_esref_set_platformla_cikilir = set(true);
    // Eşref denemesi: dikenli çukur havada platformla geçilir (kenarda zıpla, düşmeye başlayınca C, platformdan yeniden zıpla)
    { Dunya.gecici.clear(); Dunya.p = Object.assign(new Lider(15 * TS, 11 * TS - 30, 'esref'), { safe: Dunya.p.safe }); kare(3);
      let kurdu = false, can0 = Dunya.p.can, gecti = false;
      for (let i = 0; i < 400 && !gecti; i++) { const p = Dunya.p, kenar = p.onGround && p.x + p.w > 19 * TS + 8 && p.x < 27 * TS;
        const c = !p.onGround && p.vy > 0.5 && !kurdu; if (c) kurdu = true;
        kare(1, { sag: true, zipla: kenar, ziplaBasili: true, kac: c }); gecti = Dunya.p.onGround && Dunya.p.x > 27 * TS; }
      R.deneme_esref_cukur_platformla_gecilir = gecti && Dunya.p.can === can0 && kurdu; }
  } catch (err) { R.istisna = String(err && err.stack || err).slice(0, 400); }
  finally { Math.random = asilRandom; Kayit.store = asilStore; Game.save = asilSave; Dunya.kisa = null; Secenek.sifirla(); Sahne.sifirla(); Telsiz.sifirla(); }
  return R;
};
