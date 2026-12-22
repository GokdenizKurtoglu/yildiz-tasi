// Derinlik turu testleri (aksiyon, silah, düşman, görev, karar, ilişki). Yayına girmez. Sahte kayıt deposu; gerçek localStorage'a dokunmaz.
window.derinlikTests = function () {
  const R = {}, asilStore = Kayit.store, asilSave = Game.save, asilOpts = { ...UI.opts };
  const m = new Map(); Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  const bos = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
  const kare = (n, g = {}) => { for (let i = 0; i < n; i++) Dunya.adim({ ...bos, ...(typeof g === 'function' ? g(i) : g) }); };
  const zemin = (o, tx) => { for (let ty = 1; ty < o.h; ty++) if (o.tile(tx, ty) === '#' && o.tile(tx, ty - 1) !== '#') return ty; return o.h; };
  const koy = (id, tx, face = 1) => { const o = Dunya.testBaslat(id, { sifirla: true }); Object.assign(Dunya.p, { x: tx * TS + 3, y: zemin(o, tx) * TS - 30, vx: 0, vy: 0, face }); kare(3); return o; };
  const dusman = (tur, oda, tx, donuk = true) => { const o = Dunya.odalar[oda], e = new Dusman(tur, oda, tx, zemin(o, tx) - 1, 'test_' + tur + tx); e.donuk = donuk; Dunya.varliklar.push(e); return e; };
  const saldirtana = (e, n = 400) => { for (let i = 0; i < n && e.durum !== 'uyari'; i++) kare(1); };     // düşman uyarı pozuna gelene kadar
  try {
    Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur(); Object.assign(UI.opts, { sarsinti: 2, parlama: 2, agirCekim: 2, sureli: 1 });

    /* ---- 2a: karşılama ---- */
    koy('kamp', 16); let e = dusman('oduncu', 'kamp', 18, false); e.fark = 2; e.durumAyarla('kovala'); e.face = -1;
    saldirtana(e); const S = e.T.saldiri; let can0 = Dunya.p.can;
    for (let i = 0; i < 80 && e.durum === 'uyari'; i++) kare(1, { karsila: e.dt === S.uyari - 4 });
    for (let i = 0; i < 20 && e.durum === 'saldiri'; i++) kare(1);
    R.karsila_vurusu_savusturur = Dunya.p.can === can0 && e.vurdu === 'karsilandi';
    R.karsila_dusmani_acar = e.durum === 'sendele' && e.karsiT > 0 && e.denge === 0;
    { const c = e.can; e.donuk = true; for (let i = 0; i < 40 && !Savas.kars && Savas.s; i++) kare(1); kare(12); kare(1, { vur: true }); for (let i = 0; i < 30; i++) kare(1);
      R.karsilanan_cift_hasar_alir = c - e.can === SALDIRI.yan.hasar * HIS_AYAR.karsila.hasarCarpan; }
    // ıska: düşman yokken V → toparlanmada kaçış ve vuruş yok (risk)
    koy('kamp', 16); kare(1, { karsila: true }); kare(HIS_AYAR.karsila.pencere + 2);
    const x0 = Dunya.p.x; kare(1, { kac: true }); kare(1, { vur: true });
    R.karsila_iska_savunmasiz = Dunya.p.durum === 'karsila' && !Savas.s && Math.abs(Dunya.p.x - x0) < 3;
    kare(HIS_AYAR.karsila.toparlan + HIS_AYAR.karsila.bekleme + 2); R.karsila_iska_sonra_biter = Dunya.p.durum === 'normal' && !Savas.kars;
    // arkadan gelen vuruş karşılanmaz
    koy('kamp', 16, -1); e = dusman('oduncu', 'kamp', 18, false); e.fark = 2; e.durumAyarla('kovala'); e.face = -1;
    saldirtana(e); can0 = Dunya.p.can;
    for (let i = 0; i < 80 && e.durum === 'uyari'; i++) kare(1, { karsila: e.dt === S.uyari - 4 });
    for (let i = 0; i < 20; i++) kare(1);
    R.karsila_arkadan_olmaz = Dunya.p.can < can0;

    /* ---- 2a: kıl payı kaçış ---- */
    koy('kamp', 16); e = dusman('oduncu', 'kamp', 18, false); e.fark = 2; e.durumAyarla('kovala'); e.face = -1;
    saldirtana(e); can0 = Dunya.p.can;
    for (let i = 0; i < 80 && e.durum === 'uyari'; i++) kare(1, { kac: e.dt === S.uyari - 1 });
    let yavas = 0; for (let i = 0; i < 12; i++) { kare(1); yavas = Math.max(yavas, Dunya.yavas || 0); }
    R.kilpayi_hasar_yok = Dunya.p.can === can0;
    R.kilpayi_agir_cekim = yavas > 0 && Savas.karsiT > 0;
    { e.donuk = true; e.durumAyarla('kovala'); Object.assign(Dunya.p, { x: e.x - 20, face: 1 }); Dunya.p.durum = 'normal'; const c = e.can; kare(1, { vur: true }); for (let i = 0; i < 30; i++) kare(1);
      R.kilpayi_karsi_vurus_iki_kat = c - e.can === SALDIRI.yan.hasar * HIS_AYAR.kilPayi.hasarCarpan && Savas.karsiT === 0; }
    // ayarlar: ağır çekim kapalıysa yavaşlama yok, ama karşı vuruş penceresi var
    UI.opts.agirCekim = 0; Savas.karsiT = 0; Dunya.yavas = 0; Savas.kilPayi(Dunya, null, 0);
    R.ayar_agir_cekim_kapali = Dunya.yavas === 0 && Savas.karsiT > 0; UI.opts.agirCekim = 2;
    UI.opts.sarsinti = 0; R.ayar_sarsinti_kapali = Dunya.sarsKat() === 0; UI.opts.sarsinti = 1; R.ayar_sarsinti_az = Dunya.sarsKat() === 0.5; UI.opts.sarsinti = 2;
    UI.opts.parlama = 0; R.ayar_parlama_kapali = Dunya.parlaKat() === 0; UI.opts.parlama = 2;
    R.ayar_satirlari = ['Ekran sarsıntısı', 'Parlama', 'Ağır çekim', 'Süreli kararlar'].every(a => AYAR.some(r => r.name === a));
    R.tuslar_karsila = Dunya.TUSLAR.some(([k]) => k === 'V') && KEYMAP.KeyV.includes('karsila') && KEYMAP.KeyH.includes('karsila');
    // boss da karşılanır: Ninni Ana'nın kol savuruşu
    { Dunya.testBaslat('ninni_yuva', { sifirla: true, dusman: true }); Object.assign(Dunya.p, { x: 30 * TS, y: 13 * TS - 30, face: -1 }); Dunya.kameraAni();
      Dilim.savasBaslat(); Dunya.yazi = null; Dunya.kuyruk = []; const B = Dilim.boss; Object.assign(B, { x: Dunya.p.x - 30 + (Dunya.aktif.x - B.R.x) * TS, face: 1 }); B.durumAyarla('kol_uyari'); can0 = Dunya.p.can;
      for (let i = 0; i < 60 && B.durum === 'kol_uyari'; i++) kare(1, { karsila: B.dt === 22 });
      for (let i = 0; i < 12; i++) kare(1);
      R.karsila_boss_kolu = Dunya.p.can === can0 && B.durum === 'sendele'; }

    /* ---- 2b: ağırlığa göre tepkiler, havada kombo, duvar, diken, boşluk ---- */
    const vurdur = (e, ad, ek = {}) => e.vurul(SALDIRI[ad].hasar, { denge: SALDIRI[ad].denge, yon: 1, itme: SALDIRI[ad].itme, tur: ad, agirlik: SALDIRI[ad].agirlik, hava: !!SALDIRI[ad].hava, ...ek });
    koy('kamp', 14); e = dusman('oduncu', 'kamp', 18, false); e.fark = 2; e.durumAyarla('kovala'); vurdur(e, 'yan');
    R.tepki_hafif_kalkmaz = e.durum !== 'havada' && !(e.vy < -1);
    e = dusman('oduncu', 'kamp', 20, false); e.fark = 2; e.durumAyarla('kovala'); vurdur(e, 'agir');
    R.tepki_agir_havaya_kalkar = e.durum === 'havada' && e.vy < -2 && e.savrulT > 0;
    e = dusman('muhafiz', 'kamp', 22, false); e.fark = 2; e.durumAyarla('kovala'); e.face = 1; vurdur(e, 'yan3', { arka: true });
    R.tepki_muhafiz_orta_vurusla_kalkmaz = e.durum !== 'havada';
    { const p2 = dusman('pusucu', 'kamp', 24, false); p2.durumAyarla('kovala'); vurdur(p2, 'yan3'); R.tepki_hafif_dusman_daha_cok_ucar = p2.vy < -1.5 && Math.abs(p2.itme) > 3; }
    // havada kombo: ↑+X kaldırır, havadaki her hava vuruşu düşmanı yeniden kaldırır; düşmeden en az üç vuruş
    koy('kamp', 14); e = dusman('oduncu', 'kamp', 15, false); e.fark = 2; e.durumAyarla('kovala'); e.T = { ...e.T, can: 40 }; e.can = 40; e.face = -1;
    Object.assign(Dunya.p, { x: e.x - 14, face: 1 });
    kare(1, { yukariBasili: true, vur: true }); let kalkti = false; for (let i = 0; i < 20; i++) { kare(1, { yukariBasili: true }); kalkti = kalkti || e.durum === 'havada'; }
    let havaVurus = 0; const c1 = e.can;
    for (let i = 0; i < 160 && e.durum === 'havada'; i++) {
      const p = Dunya.p, dx = e.x + (e.R.x - Dunya.aktif.x) * TS - p.x;
      kare(1, { zipla: p.onGround, ziplaBasili: true, sag: dx > 12, sol: dx < -12, vur: !p.onGround && i % 9 === 0 });
    }
    havaVurus = c1 - e.can;
    R.havada_kombo_kaldirir = kalkti;
    R.havada_kombo_uc_vurus = havaVurus >= 3;
    R.havada_seri_sayaci = (Savas.seri || 0) >= 2;
    // duvar: savrulan düşman duvara çarpınca sersemler, can kaybeder
    { koy('kamp', 15, -1); e = dusman('muhafiz', 'kamp', 13, false); e.fark = 2; e.durumAyarla('kovala'); e.x = 12 * TS + 1; e.kalkan = false; const c = e.can;
      e.vurul(3, { denge: 0, yon: -1, itme: 3.6, tur: 'agir', agirlik: 'agir' }); for (let i = 0; i < 30; i++) kare(1);
      R.duvar_carpinca_sersemler = c - e.can >= 3 + TEPKI.duvar.hasar && e.durum === 'sendele'; }
    // diken: itilen düşman dikenli çukura düşerse yanar
    { koy('kenar', 17); e = dusman('oduncu', 'kenar', 20, false); e.fark = 2; e.durumAyarla('kovala'); e.T = { ...e.T, can: 20 }; e.can = 20; e.x = 20 * TS + 6;
      e.vurul(1, { denge: 0, yon: 1, itme: 3.0, tur: 'yan3', agirlik: 'orta' }); let dik = false; for (let i = 0; i < 60 && !dik; i++) { kare(1); dik = e.dikenT > 0; }
      R.diken_itilen_yanar = dik && e.can <= 20 - 1 - TEPKI.diken.hasar; }
    // boşluk: odanın dibinden düşen düşman ölür (kayıtta sayılır)
    { koy('kamp', 14); e = dusman('oduncu', 'kamp', 18, false); const b0 = Dunya.d.state.merhamet.bitir || 0; e.y = e.R.h * TS + 60; kare(1);
      R.bosluga_dusen_olur = !e.canli && (Dunya.d.state.merhamet.bitir || 0) === b0 + 1; }

    /* ---- 2c: katmanlı ses ve silah başına Bitir ---- */
    { const asil = Ses.vurus, L = []; Ses.vurus = (y, a, r) => (L.push([y, a, r]), true);
      koy('kamp', 16); e = dusman('muhafiz', 'kamp', 18); e.face = -1; kare(1, { vur: true }); for (let i = 0; i < 20; i++) kare(1);
      e = dusman('oduncu', 'kamp', 19); e.T = { ...e.T, bagislanir: false }; e.face = -1; Object.assign(Dunya.p, { x: 17 * TS + 3 }); kare(14); kare(1, { vur: true }); for (let i = 0; i < 20; i++) kare(1);
      { const pu = dusman('pusucu', 'kamp', 21); pu.durumAyarla('kovala'); Object.assign(Dunya.p, { x: 19 * TS + 3 }); kare(14); kare(1, { vur: true }); for (let i = 0; i < 20; i++) kare(1); }
      koy('kamp', 16); e = dusman('oduncu', 'kamp', 18); e.T = { ...e.T, can: 40, bagislanir: false }; e.can = 40; e.face = -1; kare(40, { vurBasili: true }); kare(1); for (let i = 0; i < 30; i++) kare(1);
      Ses.vurus = asil;
      R.ses_zirh_kalkanda = L.some(x => x[0] === 'zirh' && x[2] === 'blok');
      R.ses_sis_sislide = L.some(x => x[0] === 'sis');
      R.ses_ahsap_pusucuda = L.some(x => x[0] === 'ahsap');
      R.ses_agir_vurusta_agir = L.some(x => x[1] === 'agir'); }
    // Bitir: hareket başlar, düşman hareketin etkin karesinde düşer (hemen değil); silaha göre farklı hareket
    const bitirDene = (kim, kapma) => {
      koy('kamp', 16); if (kim !== 'goko') Dunya.p = Object.assign(new Lider(Dunya.p.x, Dunya.p.y, kim), { safe: Dunya.p.safe }); if (kapma) Dunya.p.kapma = { tur: 'balta', kalan: 8 };
      kare(2); const h = dusman('oduncu', 'kamp', 18); h.face = -1; h.durumAyarla('sersem'); kare(1, { vur: true });
      const ad = Savas.s && Savas.s.ad, hemen = !h.canli; let olu = false; for (let i = 0; i < 40 && !olu; i++) { kare(1); olu = !h.canli; }
      return { ad, hemen, olu, efekt: Savas.efekt.some(x => x.tur === 'bitir') };
    };
    { const P = bitirDene('goko'), B = bitirDene('goko', true), E = bitirDene('eftu'), M = bitirDene('mete');
      R.bitir_pala_hareketi = P.ad === 'bitir_pala' && !P.hemen && P.olu;
      R.bitir_balta_hareketi = B.ad === 'bitir_balta' && B.olu;
      R.bitir_hancer_hareketi = E.ad === 'bitir_hancer' && E.olu;
      R.bitir_balyoz_hareketi = M.ad === 'bitir_balyoz' && M.olu;
      R.bitir_efekti = P.efekt && M.efekt; }

    /* ---- 2d: çevreyle savaş ---- */
    { const o = koy('kamp', 16); Dunya.olenler.clear(); Cevre.kur(Dunya, o); const F = Dunya.varliklar.find(v => v instanceof Fici);
      e = dusman('muhafiz', 'kamp', 22); e.face = -1; const c0 = e.can; Object.assign(Dunya.p, { x: 19 * TS + 3, face: 1 }); kare(2);
      kare(1, { vur: true }); let pat = false; for (let i = 0; i < 90 && !pat; i++) { kare(1); pat = !!F && F.sil; }
      R.cevre_fici_vurulunca_patlar = pat && e.can < c0 && !e.kalkan;
      R.cevre_fici_bir_kez = Dunya.olenler.has(F.id) && (Cevre.kur(Dunya, o), !Dunya.varliklar.some(v => v instanceof Fici && !v.sil)); }
    { const o = koy('kamp_depo', 20); Dunya.olenler.clear(); Cevre.kur(Dunya, o); const K = Dunya.varliklar.find(v => v instanceof AsiliKutuk);
      e = dusman('oduncu', 'kamp_depo', 24); e.T = { ...e.T, bagislanir: false, can: 9 }; e.can = 9; const c0 = e.can;
      K.vurul(1, { yon: 1 }); for (let i = 0; i < 90 && K.durum !== 'yerde'; i++) kare(1);
      R.cevre_kutuk_duser_ezer = K.durum === 'yerde' && e.can <= c0 - CEVRE.kutuk.hasar; }
    { const o = koy('kamp_yamac', 13); Dunya.olenler.clear(); Cevre.kur(Dunya, o); const H = Dunya.varliklar.find(v => v instanceof Halat);
      e = dusman('muhafiz', 'kamp_yamac', 19); e.face = -1; const c0 = e.can;
      H.vurul(1, { yon: 1 }); let vurdu = false; for (let i = 0; i < 200 && !vurdu; i++) { kare(1); vurdu = e.can < c0; }
      R.cevre_halat_salinir_vurur = vurdu && H.durum === 'salin';
      for (let i = 0; i < 3000 && H.durum === 'salin'; i++) H.update(Dunya); R.cevre_halat_durur = H.durum === 'durdu'; }
    R.cevre_uc_tur_yerlesik = ['kamp', 'kamp_depo', 'kamp_yamac', 'koru_derin'].every(id => (ORMAN.odalar[id].cevre || []).length > 0)
      && new Set(Object.values(ORMAN.odalar).flatMap(o => (o.cevre || []).map(c => c[0]))).size >= 3;

    /* ---- 2d: kalabalık: aynı anda en çok iki saldıran; bekleyenler rolüne göre yer tutar ---- */
    { koy('kamp', 16); const L = [13, 14.5, 19, 20.5, 22].map(tx => { const x = dusman('oduncu', 'kamp', Math.floor(tx), false); x.T = { ...x.T, can: 99, bagislanir: false }; x.can = 99; x.fark = 2; x.durumAyarla('kovala'); return x; });
      const pu = dusman('pusucu', 'kamp', 24, false); pu.fark = 2; pu.durumAyarla('kovala'); L.push(pu);
      let enCok = 0, bekleyen = 0; for (let i = 0; i < 400; i++) { kare(1); Dunya.p.can = Dunya.p.canMax; Dunya.p.dokunulmazT = 0;
        const n = L.filter(x => x.durum === 'uyari' || x.durum === 'saldiri').length; enCok = Math.max(enCok, n); if (L.some(x => x.bekliyor)) bekleyen++; }
      R.kalabalik_en_cok_iki_saldiran = enCok <= KALABALIK.bilet && enCok >= 1;
      R.kalabalik_bekleyen_var = bekleyen > 20; }

    /* ---- 3a: ana silahlar ---- */
    const silahli = (id, tx = 16) => { const o = koy('kamp', tx); Object.assign(Dunya.d, { silahlar: Silah.SIRA.slice(), silah: id, catal: {}, catalHak: {} }); Savas.sifirla(); kare(2); return o; };
    let kareSay = 0;
    const sira = (n) => { const L = []; let onceki = null; kareSay = 0;          // her halkanın vuruşu bitince (toparlanmada) yeniden X: zincir
      for (let i = 0; i < n; i++) { kare(1, { vur: true }); kareSay++; let s = null;
        for (let j = 0; j < 90; j++) { if (Savas.s && Savas.s !== onceki) { s = Savas.s; break; } kare(1); kareSay++; }
        if (!s) break; onceki = s; L.push(s.ad); for (let j = 0; j < 60 && Savas.s === s && s.t <= s.T.haz + s.T.akt + 3; j++) { kare(1); kareSay++; } }
      return L; };
    for (const id of Silah.SIRA) { silahli(id); const L = sira(SILAH[id].dizi.length); R['silah_' + id + '_dizi'] = id === 'cifte' ? L[0] === 'cifte1' && L[1] === 'cifte2' : L.join() === SILAH[id].dizi.join(); }
    { const Z = {}; for (const id of Silah.SIRA) { silahli(id); kare(40, { vurBasili: true }); kare(1); Z[id] = Savas.s && Savas.s.ad; }
      R.silah_sarjlar_farkli = Silah.SIRA.every(id => Z[id] === SILAH[id].sarj) && new Set(Object.values(Z)).size === Silah.SIRA.length; }
    { const H = {}; for (const id of Silah.SIRA) { silahli(id); Dunya.p.y -= 30; Dunya.p.onGround = false; kare(1, { vur: true }); H[id] = Savas.s && Savas.s.ad; }
      R.silah_hava_vuruslari_farkli = new Set(Object.values(H)).size === Silah.SIRA.length; }
    R.silah_sesleri_farkli = new Set(Silah.SIRA.map(id => SALDIRI[SILAH[id].dizi[0]].ses)).size === Silah.SIRA.length;
    R.silah_bitirleri_farkli = new Set(Silah.SIRA.map(id => SILAH[id].bitir)).size === Silah.SIRA.length && Silah.SIRA.every(id => SALDIRI[SILAH[id].bitir]);
    R.silah_turleri = ['hizli', 'uzun', 'agir', 'barut'].every(t => Silah.SIRA.some(id => SILAH[id].tur === t));
    // mızrak: uzak düşmanı vurur (pala yetişmez), dibindekini vurmaz
    const tekVur = (id, dx) => { silahli(id); const h = dusman('oduncu', 'kamp', 18); h.T = { ...h.T, bagislanir: false }; h.x = Dunya.p.x + dx; const c = h.can; kare(1, { vur: true }); for (let i = 0; i < 30; i++) kare(1); return c - h.can; };
    R.mizrak_uzaga_yetisir = tekVur('mizrak', 50) > 0 && tekVur('pala', 50) === 0;
    R.mizrak_dibini_vurmaz = tekVur('mizrak', 6) === 0 && tekVur('pala', 6) > 0;
    // balta: kalkanlı muhafıza karşı öne çıkar (şarjlı yarma kalkanı söker; pala şarjı gardı açar ama kalkan kalır)
    { silahli('balta'); e = dusman('muhafiz', 'kamp', 18); e.face = -1; kare(40, { vurBasili: true }); kare(1); for (let i = 0; i < 40; i++) kare(1); R.balta_kalkani_soker = !e.kalkan; }
    // kazma: hızlı; dört vuruş balta ile iki vuruştan kısa sürede
    { const sure = id => { silahli(id); sira(2); return kareSay; };
      const kz = sure('kazma'), bt = sure('balta'); R.kazma_hizli = kz * 1.5 < bt; if (!R.kazma_hizli) R.dbg_kazma = kz + '/' + bt; }
    // çifte: iki atım, sonra dipçik; dolumdan sonra yeniden iki fişek; koni iki düşmanı birden vurur; havada aşağı ateş kaldırır
    { silahli('cifte'); const a1 = dusman('oduncu', 'kamp', 19), a2 = dusman('oduncu', 'kamp', 20); for (const h of [a1, a2]) { h.T = { ...h.T, bagislanir: false, can: 20 }; h.can = 20; }
      kare(1, { vur: true }); for (let i = 0; i < 20; i++) kare(1); R.cifte_koni_iki_dusman = a1.can < 20 && a2.can < 20;
      kare(1, { vur: true }); for (let i = 0; i < 20; i++) kare(1); const bos = Savas.cifteFisek === 0;
      kare(1, { vur: true }); let dip = false; for (let i = 0; i < SILAH.cifte.dolum + 30; i++) { kare(1); dip = dip || !!(Savas.s && Savas.s.ad === 'dipcik'); }
      R.cifte_iki_atim_dolum_dipcik = bos && dip && Savas.cifteFisek === SILAH.cifte.fisek; if (!R.cifte_iki_atim_dolum_dipcik) R.dbg_cifte = [bos, dip, Savas.cifteFisek, Savas.cifteDolum].join();
      Dunya.p.y -= 40; Dunya.p.onGround = false; Dunya.p.vy = 1; kare(1, { asagi: true, vur: true }); let yuksel = false; for (let i = 0; i < 8; i++) { kare(1, { asagi: true }); yuksel = yuksel || Dunya.p.vy < -2; } R.cifte_hava_asagi_kaldirir = yuksel; }
    // kayıt göçü: eski dünya kaydında yalnız pala
    { const eski = Dunya.yeniDurum(); delete eski.silahlar; delete eski.silah; delete eski.catal; delete eski.catalHak; eski.ver = 2; const r = Dunya.durumOnar(eski).d;
      R.kayit_goc_silah = r.ver === 3 && r.silahlar.join() === 'pala' && r.silah === 'pala' && typeof r.catal === 'object'; }
    // fener menüsü: silah değiştirilir; çatal hakkı olmadan seçilmez, seçilince öbürü kapanır
    { silahli('pala'); Dunya.d.silahlar = ['pala', 'mizrak']; Silah.sec(Dunya, 'mizrak'); R.fener_silah_degisir = Dunya.d.silah === 'mizrak' && Dunya.fenerMenuGerek();
      R.catal_haksiz_secilmez = !Silah.catalSec(Dunya, 'pala', 'girdap'); Silah.hakVer(Dunya, 'pala', 'test'); const ok = Silah.catalSec(Dunya, 'pala', 'girdap');
      R.catal_secilince_obur_kapanir = ok && Dunya.d.catal.pala === 'girdap' && !Silah.catalSec(Dunya, 'pala', 'kartal') && !Silah.hakVer(Dunya, 'pala', 'tekrar'); Dunya.yazi = null; Dunya.kuyruk = []; }
    // çatal hamleleri
    { silahli('pala'); Dunya.d.catal.pala = 'girdap'; Dunya.p.y -= 100; Dunya.p.onGround = false; let g = false; for (let i = 0; i < 30 && !g; i++) { kare(1, { vurBasili: true }); g = Savas.s && Savas.s.ad === 'girdap'; } R.catal_pala_girdap = g; }
    { silahli('pala'); Dunya.d.catal.pala = 'kartal'; const h = dusman('oduncu', 'kamp', 18); h.T = { ...h.T, bagislanir: false }; Object.assign(Dunya.p, { x: 15 * TS }); Dunya.p.y -= 60; Dunya.p.onGround = false; const c = h.can;
      kare(1, { asagi: true, vur: true }); for (let i = 0; i < 60 && !Dunya.p.onGround; i++) kare(1, { asagi: true }); for (let i = 0; i < 4; i++) kare(1); R.catal_pala_kartal_sok = c > h.can || Savas.efekt.some(x => x.tur === 'halka'); }
    { silahli('mizrak'); Dunya.d.catal.mizrak = 'siper'; e = dusman('oduncu', 'kamp', 18, false); e.fark = 2; e.durumAyarla('kovala'); e.face = -1; const c0 = Dunya.p.can; let sav = 0;
      for (let i = 0; i < 240; i++) { kare(1, { asagi: true, vurBasili: true }); if (e.vurdu === 'karsilandi') sav++; } R.catal_mizrak_siper = Dunya.p.can === c0 && sav > 0; }
    { silahli('mizrak', 20); Dunya.d.catal.mizrak = 'saplama'; Dunya.p.face = -1; e = dusman('oduncu', 'kamp', 13, false); e.T = { ...e.T, bagislanir: false, can: 30 }; e.can = 30; e.x = 12 * TS + 1;
      Object.assign(Dunya.p, { x: 14 * TS + 6 }); kare(40, { vurBasili: true }); kare(1); for (let i = 0; i < 40; i++) kare(1); R.catal_mizrak_saplama = e.durum === 'tuzak'; }
    { silahli('balta'); Dunya.d.catal.balta = 'firlat'; e = dusman('oduncu', 'kamp', 21); e.T = { ...e.T, bagislanir: false, can: 30 }; e.can = 30; const c = e.can;
      kare(1, { yukariBasili: true, vur: true }); let ucti = false; for (let i = 0; i < 200 && (Savas.baltaUcuyor || !ucti); i++) { kare(1); ucti = ucti || Savas.baltaUcuyor; } R.catal_balta_firlat_doner = ucti && !Savas.baltaUcuyor && e.can < c; }
    { silahli('kazma'); Dunya.d.catal.kazma = 'kivilcim'; const h = dusman('oduncu', 'kamp', 18); h.T = { ...h.T, bagislanir: false, can: 30 }; h.can = 30; sira(4); R.catal_kazma_kivilcim = Dunya.gecIsik.length > 0; }
    { const o = koy('kamp', 12, 1); Object.assign(Dunya.d, { silahlar: Silah.SIRA.slice(), silah: 'kazma', catal: { kazma: 'tirmanis' } }); Object.assign(Dunya.p, { x: 10 * TS + 4, y: 10 * TS - 30, vy: 0, face: 1, onGround: false });
      kare(1, { vur: true }); const s1 = Dunya.p.durum === 'saplan'; kare(10); const tut = Dunya.p.durum === 'saplan' && Math.abs(Dunya.p.vy) < 0.01; kare(1, { zipla: true }); kare(2);
      R.catal_kazma_tirmanis = s1 && tut && Dunya.p.vy < -2 && Dunya.p.face === -1; }
    { silahli('cifte'); Dunya.d.catal.cifte = 'tekkursun'; const L = [22, 24, 26].map(tx => { const h = dusman('oduncu', 'kamp', tx); h.T = { ...h.T, bagislanir: false, can: 20 }; h.can = 20; return h; });
      kare(1, { vur: true }); for (let i = 0; i < 20; i++) kare(1); R.catal_cifte_tekkursun_deler = L.every(h => h.can < 20); }
    // kapma silahları: mızrak ve meşale
    R.kapma_turleri = Object.keys(KAPMA).length >= 4 && Object.values(KAPMA).every(k => SALDIRI[k.saldiri]);
    { koy('kamp', 16); Dunya.p.kapma = { tur: 'mizrak', kalan: 6 }; kare(1, { vur: true }); R.kapma_mizrak_durter = Savas.s && Savas.s.ad === 'kapmaMizrak'; }

    /* ---- 3b: silahların dünyadaki yeri, sandıklar, kapma ---- */
    { const o = koy('kamp_depo', 23); const n = o.nesneler.find(x => x.tip === 'O'); R.sandik_nesne_var = !!n && Dunya.istem(n) === 'sandığı aç';
      Odul.sandikAc(Dunya, o, n.sid); R.sandik_balta_verir = Dunya.d.silahlar.includes('balta') && Dunya.d.state.sandik[n.sid] && Dunya.istem(n) === null;
      R.sandik_ikinci_kez_acilmaz = !Odul.sandikAc(Dunya, o, n.sid); Dunya.yazi = null; Dunya.kuyruk = []; }
    { const o = koy('kamp', 22); const m0 = Dunya.merhemMax(), L = o.nesneler.filter(x => x.tip === 'O'); for (const n of L) Odul.sandikAc(Dunya, o, n.sid);
      R.sandik_merhem_kabi = Dunya.merhemMax() === m0 + 1 && Dunya.d.merhem === m0 + 1;
      R.sandik_kanit = !!Anlati.h.kanit.sevkiyat_pusulasi; Dunya.yazi = null; Dunya.kuyruk = []; }
    R.sandiklar_elle = Object.keys(SANDIK).length >= 6 && Object.keys(SANDIK).every(sid => Object.values(Dunya.odalar).some(R2 => R2.nesneler.some(n => n.sid === sid)));
    // mızrak: Koru Derinliği muhafızı bırakılırsa verir; teslimken öldürülürse kapanır
    { koy('koru_derin', 20); e = dusman('muhafiz', 'koru_derin', 22); e.id = 'koru_derin_3'; e.durumAyarla('teslim'); e.birak(Dunya);
      R.mizrak_birakinca_verilir = Dunya.d.silahlar.includes('mizrak'); Dunya.yazi = null; Dunya.kuyruk = [];
      koy('koru_derin', 20); e = dusman('muhafiz', 'koru_derin', 22); e.id = 'koru_derin_3'; e.durumAyarla('teslim'); e.bitir(Dunya);
      R.mizrak_infazda_kapanir = !Dunya.d.silahlar.includes('mizrak') && Anlati.oldu('silah_kapandi_mizrak'); Dunya.yazi = null; Dunya.kuyruk = []; }
    // kapma: teslim olan muhafız mızrağını düşürür; meşale sarmaşığı yakar
    { koy('kamp', 16); e = dusman('muhafiz', 'kamp', 18); e.can = 3; e.denge = 0; e.kalkan = false; e.vurul(0, { denge: 1, yon: 1, itme: 1, tur: 'yan', arka: true });
      R.kapma_mizrak_duser = e.durum === 'teslim' && Dunya.varliklar.some(v => v instanceof YerEsya && v.tur === 'mizrak'); }
    { const o = koy('kamp', 10, -1); Dunya.p.kapma = { tur: 'mesale', kalan: 10 }; Object.assign(Dunya.p, { x: 10 * TS + 2, y: 11 * TS - 30, face: -1 }); kare(2); kare(1, { vur: true }); for (let i = 0; i < 30; i++) kare(1);
      R.kapma_mesale_sarmasik_yakar = Dunya.kapiAcik('kamp_V'); }
    R.yerde_mesale = (ORMAN.odalar.kayin_dibi.yerEsya || []).some(y => y[0] === 'mesale');

    /* ---- 4: yeni düşmanlar, türler arası etkileşim, dövüş odası ---- */
    const yeni = (tur, oda, tx, ty) => { const C = DUSMAN_SINIF[tur], o = Dunya.odalar[oda], x = new C(tur, oda, tx, ty != null ? ty : zemin(o, tx) - 1, 'test_' + tur + tx); Dunya.varliklar.push(x); return x; };
    R.yeni_turler = ['tilki', 'orumcek', 'mantar', 'ayi'].every(t => DUSMAN[t] && DUSMAN_SINIF[t]);
    // tilki: sersem sisliyi avlar (köylü tilkiye gider)
    { koy('kamp', 10); const s0 = dusman('oduncu', 'kamp', 16, false); s0.durumAyarla('sersem'); s0.dt = -400; const t1 = yeni('tilki', 'kamp', 20); t1.fark = 0;
      const m0 = Dunya.d.state.merhamet.av || 0; for (let i = 0; i < 400 && s0.canli; i++) { kare(1); if (s0.durum !== 'sersem') s0.durumAyarla('sersem'); s0.dt = Math.min(s0.dt, 0); }
      R.tilki_sersem_sisliyi_avlar = !s0.canli && (Dunya.d.state.merhamet.av || 0) === m0 + 1; Dunya.yazi = null; Dunya.kuyruk = []; }
    // tilki: canı azalınca kaçar; iki kaçan olunca sürü dağılır
    { koy('kamp', 10); const L = [18, 20, 22].map(tx => yeni('tilki', 'kamp', tx)); L[0].vurul(2, { denge: 0, yon: 1, itme: 1, tur: 'yan' }); L[1].vurul(2, { denge: 0, yon: 1, itme: 1, tur: 'yan' });
      R.tilki_kacar_suru_dagilir = L.every(t => t.durum === 'kac'); }
    // örümcek: ağ atar, tutar; vurulunca düşer
    { koy('kamp', 14); const o = yeni('orumcek', 'kamp', 20, 3); let agli = false; for (let i = 0; i < 300 && !agli; i++) { kare(1); Dunya.p.can = Dunya.p.canMax; agli = Dunya.p.agT > 0; }
      R.orumcek_ag_tutar = agli; const x0 = Dunya.p.x; kare(6, { sag: true }); R.ag_yavaslatir = Math.abs(Dunya.p.x - x0) < 6 * HIS_AYAR.hareket.yer * 0.6;
      o.vurul(1, { denge: 1, yon: 1, itme: 1, tur: 'yan' }); R.orumcek_vurulunca_duser = o.dustu === true; }
    { koy('kamp', 14); Dunya.p.kapma = { tur: 'mesale', kalan: 10 }; Dunya.agla(80); R.mesale_aga_takilmaz = !(Dunya.p.agT > 0); }
    // mantar ana: spor bulutu yakındaki düşmanı iyileştirir; fener ışığında spor tutmaz
    { koy('kamp', 12); const m = yeni('mantar', 'kamp', 18); const t = dusman('oduncu', 'kamp', 19); t.can = 2; m.sporT = 1; for (let i = 0; i < 80; i++) { kare(1); Dunya.p.can = Dunya.p.canMax; }
      R.mantar_iyilestirir = t.can > 2;
      koy('kamp', 15); Dunya.d.esya.fener = true; Dunya.d.yag = 100; Object.assign(Dunya.d, { yuvalar: ['fener', null] }); const m2 = yeni('mantar', 'kamp', 18); m2.sporT = 1; const c2 = m2.can;
      kare(1, { arac1: true, arac1Basili: true }); for (let i = 0; i < 60; i++) kare(1); R.mantar_isikta_spor_tutmaz = m2.can < c2 && !Dunya.varliklar.some(v => v instanceof SporBulut); }
    // sisli ayı: duvara hücum edince sersemler; kükreme tilkileri dağıtır; bağışlanabilir
    { koy('kamp', 15, -1); const a = yeni('ayi', 'kamp', 13); a.fark = 2; a.durumAyarla('hucum'); a.face = -1; a.x = 12 * TS + 2; const c = a.can; for (let i = 0; i < 40 && a.durum === 'hucum'; i++) kare(1);
      R.ayi_duvara_carpinca_acik = a.durum === 'sendele' && a.can < c;
      const L = [17, 19].map(tx => yeni('tilki', 'kamp', tx)); a.kukre(Dunya); R.ayi_kukreme_tilkileri_dagitir = L.every(t => t.durum === 'kac');
      R.ayi_bagislanir = !!DUSMAN.ayi.bagislanir && DUSMAN.ayi.aile === 'sisli'; }
    // dövüş odası: girince geçit kapanır, dalgalar biter, geçit açılır, sandık açılır
    { const o = koy('ayi_ini', 12); Dunya.d.silahlar = Silah.SIRA.slice(); Arena.aktif = null; kare(3);
      R.arena_baslar_gecit_kapanir = !!Arena.aktif && o.solid(15, 15);
      let tur = 0; for (; tur < 3000 && !Arena.bitti('ayi_ini'); tur++) { kare(1); Dunya.p.can = Dunya.p.canMax; Dunya.p.dokunulmazT = 5; Dunya.yazi = null; Dunya.kuyruk = [];
        for (const v of Dunya.varliklar) if (v instanceof Dusman && v.canli && v.oda === 'ayi_ini') { if (v.tur === 'ayi') { v.durumAyarla('sersem'); v.bagisla(Dunya); } else v.ol(Dunya, 'bitir'); } }
      R.arena_dalgalar_biter = Arena.bitti('ayi_ini') && !o.solid(15, 15);
      R.arena_ayi_bagislaninca_riza = Anlati.oldu('ayi_bagislandi') && Anlati.oldu('yardim_riza');
      const n = o.nesneler.find(x => x.tip === 'O'), ac = Odul.sandikAc(Dunya, o, n.sid); R.arena_sandik_acilir = ac && !!Dunya.d.catalHak.balta; if (!R.arena_sandik_acilir) window.__dbgArena = JSON.stringify({ ac, s: Dunya.d.state.sandik, hak: Dunya.d.catalHak, c: Dunya.d.catal }); Dunya.yazi = null; Dunya.kuyruk = []; }
    { const o = koy('ayi_ini', 12); Arena.aktif = null; kare(3); for (let i = 0; i < 5; i++) kare(1); Dunya.p.can = 0; Dunya.olum('can'); kare(3); R.arena_olumde_sifirlanir = !Arena.aktif; Arena.aktif = null; }

    /* ---- 5a: ödül altyapısı, dükkân, araç yükseltmeleri, düdük ---- */
    { koy('kamp', 14); Anlati.h.akce = 200; const n0 = HIKAYE_VERI.satici.tolga.stok.length;
      R.dukkan_biriktirmelik = ['merhemKabi', 'fenerCami', 'zincirHalka', 'kuburlukNamlu', 'haritaOrman'].every(e => Ekonomi.ESYA[e] && HIKAYE_VERI.satici.tolga.stok.some(m => m.esya === e));
      const m0 = Dunya.merhemMax(); Ekonomi.al('tolga', 'merhemKabi'); R.dukkan_merhem_kabi = Dunya.merhemMax() === m0 + 1 && Ekonomi.stok('tolga', 'merhemKabi') === 0;
      Dunya.d.esya.fener = true; Ekonomi.al('tolga', 'fenerCami'); Object.assign(Dunya.d, { yuvalar: ['fener', null], yag: 100 }); kare(60, { arac1Basili: true }); const harcanan = 100 - Dunya.d.yag;
      R.yukseltme_fener_az_yakar = Dunya.aracYuk('fener') && harcanan < 60 * YAG_HIZ * 0.8;
      Ekonomi.al('tolga', 'haritaOrman'); R.dukkan_harita = !!Dunya.d.haritaParca.orman; }
    // görev ödülü: bitince ekranda ve Defter'de
    { koy('kamp', 14); HIKAYE_VERI.gorev.__test = { ad: 'Deneme işi', baslat: ['olay:__t0'], bitis: 'b', odul: { akce: 3 }, odulSonuc: { iyi: { merhemEk: 1 } }, sonucSecim: '__ts',
        asamalar: [{ id: 'a', metin: 'a', tamam: ['olay:__t0'] }, { id: 'b', metin: 'b', tamam: ['olay:secim:__ts'] }] };
      const a0 = Anlati.h.akce; Anlati.olay('__t0'); Anlati.secim('__ts', 'iyi', 'deneme');
      const g = Anlati.h.gorev.__test; R.gorev_odul_verilir = g && g.bitti && Anlati.h.akce === a0 + 3 && Dunya.merhemMax() === HIS_AYAR.iyilesme.merhemMax + 1 && Dunya.afis && /Ödül/.test(Dunya.afis.alt || '');
      R.gorev_odul_defterde = Defter.satirlar('gorev').some(([m]) => m.startsWith('Ödül:'));
      delete HIKAYE_VERI.gorev.__test; delete Anlati.h.gorev.__test; }
    // düdük: emanet alınınca araç olur; yakındaki sisliyi durdurur (sersem); ses düşman çeker
    { koy('kamp', 14); Dunya.d.state.pitircikDudugu = true; Dunya.odayaGir(Dunya.aktif); R.duduk_arac = !!Dunya.d.esya.duduk && Dunya.d.yuvalar.includes('duduk');
      const sis = dusman('oduncu', 'kamp', 17, false); sis.fark = 2; sis.durumAyarla('kovala'); Dunya.d.yuvalar = ['duduk', null]; kare(1, { arac1: true }); kare(2);
      R.duduk_sisli_dinler = sis.durum === 'sersem' && Savas.bekleme.duduk > 0; }

    /* ---- 5b: yan görevler ---- */
    const yazBitir = () => { for (let i = 0; i < 80 && (Dunya.yazi || Dunya.kuyruk.length || Sahne.aktif); i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    const nesne = (oda, id) => { const o = Dunya.odalar[oda]; return o.nesneler.find(n => n.tip === 'Ö' && GorevEk.tanim(o, n) === id); };
    R.gorev_sayisi = Object.keys(HIKAYE_VERI.gorev).length >= 9;
    R.gorev_yapisi = ['dogan', 'mektuplar', 'eftu_senet', 'mete_ambar', 'esref_olcum'].every(id => { const G = HIKAYE_VERI.gorev[id]; return G.kisi && G.asamalar.length >= 3 && G.asamalar.some(A => A.gizli) && G.sonucSecim && (G.odul || G.odulSonuc); })
      && ['ninni', 'kuzenler', 'kova', 'saadet'].every(id => { const G = HIKAYE_VERI.gorev[id]; return G.kisi && (G.odul || G.odulSonuc); });
    // Doğan: enkaz → konak → iki not → karar; ödül pala çatal hakkı (+ sonuca göre)
    { koy('dogan_konak', 3); Anlati.olay('dogan_enkaz'); Dunya.odayaGir(Dunya.aktif); const o = Dunya.aktif, n = nesne('dogan_konak', 'dogan_karar');
      R.dogan_konak_erisilir = !!dunyaErisim().dugum.some(([x, y]) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
      R.dogan_once_notlar = Dunya.istem(n) === 'küllerin başı'; Anlati.olay('not_dogan_konak_2'); Anlati.olay('not_dogan_konak_3');
      GorevEk.etkiles(Dunya, o, n); Secenek.sec(1); yazBitir();
      const G = Anlati.h.gorev.dogan; R.dogan_bitti_odul = !!(G && G.bitti && Dunya.d.catalHak.pala && Anlati.oldu('yardim_ekip_dogan')); if (!R.dogan_bitti_odul) window.__dbgDogan = JSON.stringify({ G, hak: Dunya.d.catalHak, y: Anlati.oldu('yardim_ekip_dogan'), s: Anlati.oldu('secim:dogan_notlar'), sec: !!Secenek.aktif }); }
    // mektuplar: çanta → üç mektup; Tolga'nınki okunursa sır ve çizmelinin adı; sonuç okuma sayısına göre
    { koy('koy_sokak', 10); Anlati.olay('pitircik_oldu'); GorevEk.mektupAl(); R.mektup_gorev_basladi = Anlati.h.gorev.mektuplar && !Anlati.h.gorev.mektuplar.bitti;
      GorevEk.mektupVer('kova'); Secenek.sec(0); yazBitir(); GorevEk.mektupVer('melisa'); Secenek.sec(0); yazBitir();
      GorevEk.mektupVer('tolga'); Secenek.sec(1); yazBitir(); if (Secenek.aktif) Secenek.sec(0); yazBitir();
      R.mektup_tolga_sir = Anlati.oldu('mektup_tolga_okundu') && Anlati.oldu('cizmeli_adi');
      R.mektup_sonuc_karisik = Anlati.kosul('secim:mektuplar=karisik') && Anlati.h.gorev.mektuplar.bitti;
      R.mektup_dunyada = Anlati.oldu('melisa_kuyu_feneri') && Dunya.d.state.koy.pencere >= 1; }
    { koy('koy_sokak', 10); GorevEk.mektupAl(); for (const k of ['kova', 'tolga', 'melisa']) { GorevEk.mektupVer(k); Secenek.sec(0); yazBitir(); }
      R.mektup_muhurlu_odul = Anlati.kosul('secim:mektuplar=okumadin') && Dunya.aracYuk('duduk') && Anlati.oldu('tolga_yakti') && !Anlati.oldu('cizmeli_adi'); }
    // Eftu: senet → dönüş (Doğan ödemiş) → karar; kırılma düşer
    const kisisel = (oda, id, sec) => { koy(oda, 4); Game.save.rupt = { eftu: 40, mete: 40, esref: 40 }; const n = nesne(oda, id); GorevEk.etkiles(Dunya, Dunya.odalar[oda], n); yazBitir(); if (Secenek.aktif) Secenek.sec(sec); yazBitir(); };
    kisisel('koru_derin', 'eftu_senet', 0);
    R.eftu_senet_doner = Anlati.oldu('senet_okundu') && Anlati.h.gorev.eftu_senet.bitti && Anlati.kosul('secim:eftu_senet=ver');
    R.eftu_kirilma_duser = Game.save.rupt.eftu === 40 + HIKAYE_AYAR.kisiselGorev.eftu.ver && Anlati.oldu('yardim_eftu');
    kisisel('koru_derin', 'eftu_senet', 2); R.eftu_sakla_kanit = Anlati.h.kanit.ece_seneti && Game.save.rupt.eftu > 40;
    // Mete: un → Tarikat mührü → köye; fırın açılır
    kisisel('kamp_depo', 'mete_un', 0);
    R.mete_ambar_koye = Anlati.oldu('un_muhur') && Game.save.rupt.mete === 40 + HIKAYE_AYAR.kisiselGorev.mete.koye && Anlati.oldu('satici_firin') && Anlati.oldu('ambar_koye');
    kisisel('kamp_depo', 'mete_un', 1); R.mete_ambar_anlat = !!Anlati.h.kanit.tarikat_un_muhuru && Game.save.rupt.mete < 40;
    // Eşref: fener yanarken üç ölçüm → dönüş → karar
    { koy('kayin_dibi', 4); Game.save.rupt = { eftu: 40, mete: 40, esref: 40 }; Anlati.olay('esref_olcum_istek'); Dunya.fenerYanik = false;
      const o1 = nesne('kayin_dibi', 'olcum_1'); R.olcum_fenersiz_olmaz = (GorevEk.etkiles(Dunya, Dunya.odalar.kayin_dibi, o1), !Anlati.oldu('olcum_1')); yazBitir();
      for (const [oda, id] of [['kayin_dibi', 'olcum_1'], ['sisli_gecit', 'olcum_2'], ['sisli_koru', 'olcum_3']]) { Dunya.fenerYanik = true; GorevEk.etkiles(Dunya, Dunya.odalar[oda], nesne(oda, id)); yazBitir(); }
      if (Secenek.aktif) Secenek.sec(1); yazBitir(); Dunya.fenerYanik = false;
      R.esref_olcum_meclis = Anlati.oldu('olcum_tamam') && Anlati.h.gorev.esref_olcum.bitti && Game.save.rupt.esref === 40 + HIKAYE_AYAR.kisiselGorev.esref.meclis && Anlati.h.kanit.isik_olcumleri; }
    // mevcut görevler: sonuca göre ödül (Ninni bitir: beşik zinciri; uyut: ninni yardımı)
    { koy('kamp', 4); Anlati.olay('ninni_gordu'); Anlati.secim('ninni', 'bitir', 'x'); R.ninni_bitir_odulu = Dunya.aracYuk('zincir');
      koy('kamp', 4); Anlati.olay('ninni_gordu'); Anlati.secim('ninni', 'uyut', 'x'); R.ninni_uyut_odulu = Anlati.oldu('yardim_ninni') && !Dunya.aracYuk('zincir'); }
    // ekmek: merhem bitince ↓ ile yenir
    { koy('kamp', 14); Dunya.d.merhem = 0; Anlati.h.ekmek = 1; Dunya.p.can = 2; kare(HIS_AYAR.iyilesme.merhemSure + 2, { asagi: true }); R.ekmek_yenir = Dunya.p.can === 3 && Anlati.h.ekmek === 0; }

    /* ---- 6: kararların ağırlığı ---- */
    // Pıtırcık kararı: intikam → köy meydanında Saray'ın cezası + Kerim'in izi (bölge), perde bayrağı bekliyor; Defter'de sonuç
    { koy('koy_sokak', 10); Anlati.secim('pitircik_hesap', 'intikam', 'yemin'); const M = Dunya.odalar.koy_meydan; Dunya.yerlestir(M, 10 * TS, 11 * TS - 30); Dunya.odayaGir(M); yazBitir();
      R.karar_bolge_sonucu = Anlati.oldu('saray_cezasi') && Anlati.oldu('cizmeli_adi') && Anlati.oldu('sabri_goturuldu');
      R.karar_defterde_sonuc = Defter.satirlar('secim').some(([m]) => m.includes('Demirci Sabri'));
      R.karar_perde_kancasi = Karar.perde('secim:pitircik_hesap=intikam') && Anlati.oldu('intikam_yemini') && !Karar.perde('secim:pitircik_hesap=intikam'); }
    { koy('koy_sokak', 10); Anlati.olay('pitircik_oldu_kavusur'); Anlati.secim('pitircik_hesap', 'sessiz', 'sus'); const M = Dunya.odalar.koy_meydan; Dunya.yerlestir(M, 10 * TS, 11 * TS - 30); Dunya.odayaGir(M); yazBitir();
      R.karar_sessiz_katil_serbest = Anlati.oldu('kerim_serbest') && Anlati.oldu('yalniz_intikam') && !Anlati.oldu('saray_cezasi'); }
    R.karar_uc_asama_kapsami = Object.keys(KARAR_SONUC).length >= 15 && Object.values(KARAR_SONUC).filter(K => K.perde).length >= 10;
    // süreli karar: süre dolunca susma seçilir; ayardan kapanır
    { koy('koy_sokak', 10); Secenek.ac(ORMAN.dilim.olum.karar); const sure = Secenek.aktif.sure; for (let i = 0; i < sure + 2 && Secenek.aktif; i++) Secenek.update(Dunya);
      R.sureli_karar_susar = sure > 0 && !Secenek.aktif && Anlati.kosul('secim:pitircik_hesap=sessiz') && Anlati.oldu('sureli_sustun'); yazBitir();
      UI.opts.sureli = 0; Secenek.ac(ORMAN.dilim.olum.karar); R.sureli_karar_ayardan_kapanir = Secenek.aktif.sure === 0; Secenek.sifirla(); UI.opts.sureli = 1; }
    // sözler: verilen, tutulan, bozulan Defter'de
    { koy('kamp', 10); Anlati.olay('goko_susan_soz'); Anlati.olay('ninni_soz'); Anlati.olay('ninni_soz_bozuldu'); const L = Defter.satirlar('secim').map(x => x[0]).join('|');
      R.sozler_defterde = L.includes('Susan olursa') && L.includes('· açık') && L.includes('bozuldu'); }
    // T-5: "Aynı gece." güvene bağlı
    { const T = HIKAYE_VERI.tepki, a = T.find(x => x.id === 'pitircik_eftu'), b = T.find(x => x.id === 'pitircik_eftu_sus');
      R.t5_guvene_bagli = a && b && a.satirlar.some(s => s[1] === 'Aynı gece.') && !b.satirlar.some(s => s[1] === 'Aynı gece.') && a.grup === b.grup; }

    /* ---- 7: ilişkiler ---- */
    { const kamplar = k => HIKAYE_VERI.tepki.filter(t => t.kanal === 'kamp' && t.kim === k).map(t => t.grup || t.id);
      R.kamp_her_arkadasa_iki = ['eftu', 'mete', 'esref'].every(k => new Set(kamplar(k)).size >= 2);
      R.kamp_cevap_sonrakini_degistirir = ['kamp_pitircik_mete_inkar', 'kamp_pitircik_eftu_yuzles', 'kamp_pitircik_esref_sat'].every(id => { const t = HIKAYE_VERI.tepki.find(x => x.id === id); return t && t.gerek.some(g => g.startsWith('secim:')); }); }
    // yüksek güven: Mete gizli yolu açar; düşük güven: Eftu yalan söyler
    { koy('kenar', 4); Iliski.degis('bag:goko-mete', { guven: 40 }); Telsiz.sifirla(); Dunya.d.rooms.kenar_tepe = true; Telsiz.tetikle('oda:kenar_tepe'); for (let i = 0; i < 400 && !Anlati.oldu('mete_gizli_yol'); i++) Telsiz.update(Dunya);
      R.guven_yuksek_gizli_yol = Anlati.oldu('mete_gizli_yol') && Dunya.kapiAcik('kenar_tepe_C'); }
    { koy('kenar', 4); Iliski.degis('bag:eftu-goko', { guven: -30 }); Telsiz.sifirla(); Dunya.d.rooms.koru_derin = true; Telsiz.tetikle('oda:koru_derin'); for (let i = 0; i < 400 && !Anlati.oldu('eftu_yalan'); i++) Telsiz.update(Dunya);
      R.guven_dusuk_yalan = Anlati.oldu('eftu_yalan') && !Anlati.oldu('eftu_uyardi'); }
    { koy('kenar', 4); Iliski.degis('bag:eftu-goko', { guven: 20 }); Telsiz.sifirla(); Dunya.d.rooms.koru_derin = true; Telsiz.tetikle('oda:koru_derin'); for (let i = 0; i < 400 && !Anlati.oldu('eftu_uyardi'); i++) Telsiz.update(Dunya);
      R.guven_yuksek_uyari = Anlati.oldu('eftu_uyardi'); }
    // dövüş yardımı: Eşref'in fişeği Ninni Ana'yı sendeletir (güven yüksekse)
    { Dunya.testBaslat('ninni_yuva', { sifirla: true, dusman: true }); Object.assign(Dunya.p, { x: 30 * TS, y: 13 * TS - 30 }); Iliski.degis('bag:esref-goko', { guven: 30 });
      Dilim.savasBaslat(); Dunya.yazi = null; Dunya.kuyruk = []; const B = Dilim.boss; let sen = false; for (let i = 0; i < 400 && !Anlati.oldu('yardim_fisek'); i++) { kare(1); Dunya.p.can = Dunya.p.canMax; Dunya.p.dokunulmazT = 5; }
      R.guven_dovus_yardimi = Anlati.oldu('yardim_fisek'); }
    // taraf tutma: tartışma odaya girişte açılır; seçim bağları değiştirir
    { koy('sisli_gecit', 4); Anlati.olay('mete_sofra_dinlendi'); const b0 = Iliski.al('bag:goko-mete').guven, e0 = Iliski.al('bag:eftu-mete').guven; Dunya.odayaGir(Dunya.aktif);
      let acildi = false; for (let i = 0; i < 2500 && !acildi; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); Telsiz.update(Dunya); acildi = !!Secenek.aktif; }
      if (Secenek.aktif) Secenek.sec(0); yazBitir();
      R.taraf_tutma_acilir = acildi && Anlati.kosul('secim:tartisma_ekmek=mete');
      R.taraf_tutma_baglari_degistirir = Iliski.al('bag:goko-mete').guven > b0 && Iliski.al('bag:eftu-mete').guven < e0; }
    // köylüler değişir
    R.koylu_tepkileri = ['melisa', 'merve', 'kova', 'tolga'].every(k => HIKAYE_VERI.tepki.some(t => t.kanal === 'npc' && t.kim === k && (t.gerek || []).length)) && !!KISI_VERI.rifat;

    /* ---- 8a: Yankı Mağaraları iskeleti ---- */
    { const M = Object.values(Dunya.odalar).filter(r => r.magara && !r.gizli);   // kısa bölüm odaları (gizli) ızgaraya bağlı değil
      R.magara_oda_sayisi = M.length >= 18 && M.length <= 24 && M.every(r => Object.keys(r.notlar).length > 0);
      koy('kok_yolu', 10); const K = Dunya.odalar.kok_yolu; R.perde_kapisi_kapali = K.solid(7, 10); Anlati.olay('dilim_bitti'); K.tuval = null; R.perde_kapisi_acilir = !K.solid(7, 10);
      const S = dunyaErisim({ fener: true, kapilar: { kok_yolu_Ğ: true, magara_tosun_Q: true, magara_kristal_Q: true, ninni_yuva_R: true } }); R.magara_hepsi_erisilir = M.every(r => S.odaDugum[r.id] > 0); }
    { const o = koy('magara_kuyu', 12); R.perde2_baslar = Anlati.h.perde === 2 && Anlati.oldu('perde2_basladi');
      Dunya.sesler = []; kare(40, { sag: true }); const kosu = Dunya.sesler.length; Dunya.sesler = []; koy('magara_kuyu', 12); Dunya.sesler = []; const x0 = Dunya.p.x; kare(40, { sag: true, asagi: true }); 
      R.ses_kosu_duyulur = kosu > 0; R.ses_sinsi_sessiz = Dunya.sesler.length === 0 && Dunya.p.x - x0 > 10 && Dunya.p.x - x0 < 40 * HIS_AYAR.hareket.yer * 0.6; }
    { const o = koy('magara_kuyu', 6); Dunya.d.esya.fener = true; Dunya.d.yag = 10; const n = o.nesneler.find(x => x.tip === 'Ş'); Magara.etkiles(Dunya, o, n); yazBitir();
      R.sizinti_yag = Dunya.d.yag === 10 + MAGARA_AYAR.sizinti && Dunya.istem(n) === null; }
    { const o = koy('magara_kristal', 26); Object.assign(Dunya.d, { yuvalar: ['can', null] }); Dunya.d.esya.can = true; Dunya.p.x = 26 * TS; const e2 = dusman('oduncu', 'magara_kristal', 22, false); e2.fark = 2; e2.durumAyarla('kovala');
      kare(1, { arac1: true }); kare(2); R.can_kristal_kirar = Dunya.kapiAcik('magara_kristal_Q') && !o.solid(29, 13); R.can_sersemletir = e2.durum === 'sendele'; R.can_yanki_haritasi = Dunya.yankiT > 0; }
    { const o = koy('magara_tosun', 4, -1); Object.assign(Dunya.d, { silahlar: Silah.SIRA.slice(), silah: 'kazma' }); Dunya.p.x = 1 * TS + 2; Dunya.p.face = -1; Dunya.p.y = 16 * TS - 30; sira(4);
      R.kazma_kristal_duvar = Dunya.kapiAcik('magara_tosun_Q'); }
    R.magara_karanlik = Object.values(Dunya.odalar).filter(r => r.magara).every(r => { const k = MAGARA_AYAR.karanlikTaban + r.karanlik * MAGARA_AYAR.karanlikKat, g = r.kimlik && r.kimlik.magara === 'garnizon'; return k <= 0.7 && (g ? k < 0.45 : k >= 0.4); });   // garnizon aydınlık   // sağlamlaştırma 3b: karanlık ama görülür

    /* ---- 8b: mağara düşmanları, kişiler, görevler, 1. perde kancaları ---- */
    const yeni3 = (tur, oda, tx, ty) => { const C = DUSMAN_SINIF[tur], o = Dunya.odalar[oda], x = new C(tur, oda, tx, ty != null ? ty : zemin(o, tx) - 1, 'test3_' + tur + tx); Dunya.varliklar.push(x); return x; };
    R.magara_turleri = ['yarasa', 'madenci', 'sarkit', 'kemirgen', 'sumuklu', 'kenan', 'kerim'].every(t => DUSMAN[t] && DUSMAN_SINIF[t]);
    { koy('magara_ray', 6); const y = yeni3('yarasa', 'magara_ray', 11, 6); kare(5); const uyuyor = y.durum === 'uyku'; kare(40, { sag: true }); kare(30);
      R.yarasa_sese_uyanir = uyuyor && y.durum !== 'uyku'; }
    { koy('magara_ray', 6); const m = yeni3('madenci', 'magara_ray', 14); kare(60, { sag: true, asagi: true }); R.kor_madenci_sinsiyi_duymaz = m.fark < 2;
      koy('magara_ray', 6); const m2 = yeni3('madenci', 'magara_ray', 14); kare(40, { sag: true }); R.kor_madenci_kosuyu_duyar = m2.fark === 2 || m2.durum === 'supheli'; }
    { koy('magara_damla', 12); const sv = yeni3('sarkit', 'magara_damla', 12, 10); const tavan = sv.durum === 'tavan'; kare(1); kare(40); R.sarkit_duser = tavan && sv.durum !== 'tavan' && sv.durum !== 'titre'; }
    { koy('magara_kristal', 4); Dunya.d.esya.fener = true; Dunya.d.yag = 80; Dunya.d.yuvalar = ['fener', null]; const k = yeni3('kemirgen', 'magara_kristal', 7); let cal = false;
      kare(1, { arac1: true, arac1Basili: true }); for (let i = 0; i < 200 && !cal; i++) { kare(1); cal = Dunya.d.yag < 70; } R.kemirgen_yag_calar = cal; }
    { koy('magara_sumuk', 4); Dunya.d.esya.fener = true; Dunya.d.yag = 80; Dunya.d.yuvalar = ['fener', null]; const s2 = yeni3('sumuklu', 'magara_sumuk', 5); s2.x = Dunya.p.x + 2;
      kare(12, { arac1Basili: true }); R.sumuklu_feneri_sondurur = Dunya.fenerKapaliT > 0 && !Dunya.fenerYanik; }
    // Kenan: bağışlanırsa Madenci Usta kazmayı verir (görev); Merve'nin babası
    { koy('magara_ocak', 4); Anlati.olay('usta_gordu'); const K = yeni3('kenan', 'magara_ocak', 18); K.durumAyarla('sersem'); K.bagisla(Dunya); yazBitir();
      R.kenan_bagisla_kazma = Anlati.kosul('secim:kenan=bagisla') && Dunya.d.silahlar.includes('kazma') && Anlati.h.gorev.kenan.bitti && Anlati.oldu('kenan_cizim'); }
    // Kerim: teslim → üç seçenek; Duman'a götürmek kanıt; yarım mektup tamamlanır
    { koy('magara_sumuk', 24, -1); Anlati.olay('pitircik_oldu_yarim'); const k = yeni3('kerim', 'magara_sumuk', 21); k.fark = 2; k.can = 3; k.denge = 0; k.kalkan = false; k.vurul(0, { denge: 1, yon: -1, itme: 0, tur: 'yan', arka: true });
      let sor = false; for (let i = 0; i < 400 && !sor; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); sor = !!Secenek.aktif; }
      R.kerim_teslim_karar = sor && Secenek.aktif.L.length === 3; if (Secenek.aktif) Secenek.sec(2); yazBitir();
      R.kerim_duman_tanik = Anlati.kosul('secim:kerim=duman') && Anlati.h.kanit.kerim_tanik && Anlati.oldu('mektup_yarisi_bulundu'); }
    // Tosun Dede anlatır, mezardan sonra ölür; Unutulan Otuz kanıtla biter
    { koy('magara_tosun', 4); MagaraKisi.tosunAnlat(); yazBitir(); R.tosun_anlatir = Anlati.oldu('tosun_anlatti') && !!Anlati.h.gorev.otuz;
      Anlati.olay('mezar_goruldu'); const T2 = Dunya.odalar.magara_tosun; Dunya.odayaGir(T2); yazBitir(); R.tosun_olur = Anlati.oldu('tosun_oldu') && Kisi.kayit('tosun').durum === 'olu';
      for (const a of ['bekci_rasim', 'bekci_nazli', 'bekci_omer']) Dunya.d.adlar.push(a); Anlati.olay('ad_bekci_rasim'); Anlati.h.yagSise = 2; Ekonomi.kanitYak('magara_mezar'); yazBitir();
      R.otuz_kanit_biter = Anlati.h.gorev.otuz.bitti && Anlati.h.kanit.toplu_mezar && Anlati.oldu('yardim_tosun'); }
    // Halil (mektup okunduysa ya da verildiyse), Sabri (intikam yolunda), Çifte sandıkta
    { koy('magara_garnizon', 4); Anlati.olay('mektup_kova_bitti'); Dunya.odayaGir(Dunya.aktif); MagaraKisi.halilKarar(); let s3 = false; for (let i = 0; i < 300 && !s3; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); s3 = !!Secenek.aktif; } if (Secenek.aktif) Secenek.sec(0); yazBitir();
      R.halil_kacar = Anlati.kosul('secim:halil=kac') && Anlati.oldu('yardim_halil') && Kisi.kayit('halil').durum === 'kacti';
      Anlati.olay('sabri_goturuldu'); Dunya.d.testi = 1; MagaraKisi.sabriKurtar(); yazBitir(); R.sabri_kurtulur = Anlati.oldu('sabri_kurtuldu') && Dunya.d.testi === 0; }
    { const o = koy('magara_barut', 20); const n = o.nesneler.find(x => x.tip === 'O'); Odul.sandikAc(Dunya, o, n.sid); yazBitir(); R.cifte_barut_deposunda = Dunya.d.silahlar.includes('cifte'); }
    // 1. perdenin sonuçları mağarada: kuzen köprüsü, Rıza kestirmesi, karar kancası
    { koy('magara_kopru', 4); Anlati.olay('yardim_kuzenler'); Dunya.odayaGir(Dunya.aktif); yazBitir(); R.kuzen_koprusu = Anlati.oldu('kopru_kuruldu') && Dunya.odalar.magara_kopru.tile(18, 14) === '=';
      koy('magara_ocak', 4); Anlati.olay('yardim_riza'); Dunya.odayaGir(Dunya.aktif); yazBitir(); R.riza_kestirmesi = Dunya.kapiAcik('magara_ocak_D');
      koy('magara_kuyu', 12); Anlati.secim('orman_parcasi', 'zorla', 'x'); Dunya.odayaGir(Dunya.aktif); yazBitir(); R.perde_kancasi_yasanir = Anlati.oldu('sonuc_perde_secim:orman_parcasi=zorla') && Anlati.oldu('tarikat_dusman'); }
    /* ---- 8c: Çavuş Duman, büyük seçim, köye dönüş ---- */
    const secBekle = () => { let s = false; for (let i = 0; i < 400 && !s; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); s = !!Secenek.aktif; } return s; };
    const metinSec = m => { const i = Secenek.aktif.L.findIndex(x => x.metin.startsWith(m)); if (i >= 0) Secenek.sec(i); return i >= 0; };
    { koy('magara_duman', 6); Dunya.odayaGir(Dunya.aktif); const s = secBekle(); const B = Dunya.varliklar.find(v => v instanceof DumanBoss);
      R.duman_karsilasir = s && !!B && Anlati.oldu('duman_tanisti'); metinSec('Kılıcını'); yazBitir(); kare(2);
      const askerler = Dunya.varliklar.filter(v => v.dumanAskeri); { const c0 = B.can; B.durumAyarla('kovala'); B.vurul(5, { yon: 1, denge: 1, itme: 0 });
        R.duman_evre1_askerler = B.evreNo === 1 && askerler.length === 2 && c0 - B.can <= 5 * B.T.zirh.carpan + 0.01 && c0 - B.can > 0; }      // sağlamlaştırma: evre 1'de vurulur ama zırhlı
      for (const a of askerler) { a.can = 0; a.canli = false; a.durumAyarla('olu'); } B.can = B.T.can * 0.69; kare(2); yazBitir(); kare(B.T.evre.gecis + 4); B.sesT = 0; Dunya.yankiT = 0; DumanSon.fisekT = 0;
      R.duman_evre2_karanlik = B.evreNo === 2 && Dunya.dumanT > 0 && (B.durum === 'kovala' || B.durum.endsWith('_uyari') ? !B.gorunur(Dunya) : true);
      for (let i = 0; i < 60 && B.evreNo === 2; i++) { B.durumAyarla('toparlan'); B.vurul(4, { yon: 1, denge: 0, itme: 0, tur: 'yan' }); kare(1); }
      const e3 = B.evreNo === 3 && Dunya.dumanT === 0;
      for (let i = 0; i < 400 && B.durum !== 'yikildi' && B.durum !== 'karar'; i++) { if (B.durum !== 'gecis') B.durumAyarla('toparlan'); B.vurul(4, { yon: 1, denge: 0, itme: 0, tur: 'yan' }); kare(1); }
      R.duman_olmez_yikilir = e3 && B.can > 0 && ['yikildi', 'karar'].includes(B.durum); const s2 = secBekle();
      R.buyuk_secim_kanitsiz_iki = s2 && Secenek.aktif.L.length === 2; metinSec('Bağışla'); yazBitir(); for (let i = 0; i < 200 && (Dunya.yazi || Sahne.aktif || Dunya.kuyruk.length); i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); }
      for (let k = 0; k < 3 && Secenek.aktif; k++) { const j = Secenek.aktif.L.findIndex(x => x.secim && x.secim[1] === 'meclis'); Secenek.sec(Math.max(0, j)); for (let i = 0; i < 300 && (Dunya.yazi || Sahne.aktif || Dunya.kuyruk.length) && !Secenek.aktif; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); } }   // sağlamlaştırma 4e: parça kararı
      R.koye_donus_perde_sonu = Anlati.kosul('secim:duman_karar=bagisla') && Anlati.oldu('perde2_koy') && Dunya.aktif.id === 'koy_meydan' && Dunya.afis && Dunya.afis.ust === 'İkinci perdenin sonu';
      R.duman_tanik_kanit = !!Anlati.h.kanit.duman_tanik && Anlati.h.gorev.duman && Anlati.h.gorev.duman.bitti;
      R.sonraki_perde_bayragi = Karar.perde('secim:duman_karar=bagisla') && Anlati.oldu('duman_tanik'); }
    // erken çözüm (adlar) ve Meclis seçeneği iki kanıtla
    { koy('magara_duman', 6); Anlati.h.kanit.toplu_mezar = true; Anlati.h.kanit.garnizon_cizelgesi = true; delete Anlati.h.olay.duman_tanisti; Sahne.sifirla(); Secenek.aktif = null; Dunya.yazi = null; Dunya.kuyruk = [];
      Dunya.varliklar = Dunya.varliklar.filter(v => !(v instanceof DumanBoss)); Dunya.odayaGir(Dunya.aktif); secBekle(); const var_ = metinSec('Adlarını'); yazBitir();
      const s = secBekle(); R.duman_erken_adlar = var_ && Anlati.oldu('duman_erken_adlar') && s; R.meclis_secenegi_kanitla = s && Secenek.aktif.L.length === 3;
      metinSec('Öldür'); for (let i = 0; i < 200 && (Dunya.yazi || Sahne.aktif || Dunya.kuyruk.length); i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); }
      R.oldur_sonucu = Anlati.kosul('secim:duman_karar=oldur') && Anlati.oldu('perde2_koy'); }
    // iki perde bir arada: 1. perde biter → Kök Yolu'nun tabanındaki kapı açılır → gerçek fizikle mağaraya düş → 2. perde → Duman → köy
    { const o = koy('kok_yolu', 7); Anlati.olay('dilim_bitti'); o.tuval = null; Object.assign(Dunya.p, { x: 7 * TS + 3, y: 9 * TS - 30, vx: 0, vy: 0 }); let indi = false;
      for (let i = 0; i < 240 && !indi; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); indi = Dunya.aktif.id === 'magara_kuyu'; }
      const perde2 = indi && Anlati.oldu('perde2_basladi') && Anlati.h.perde >= 2;
      koy('magara_duman', 6); Anlati.olay('dilim_bitti'); Anlati.olay('perde2_basladi'); Anlati.h.perde = 2; secBekle(); metinSec('Kılıcını'); yazBitir(); kare(2);
      for (const v of Dunya.varliklar) if (v.dumanAskeri) { v.can = 0; v.canli = false; v.durumAyarla('olu'); } kare(2); yazBitir(); const B = Dunya.varliklar.find(v => v instanceof DumanBoss);
      for (let i = 0; i < 900 && !['yikildi', 'karar'].includes(B.durum); i++) { if (B.durum !== 'gecis') B.durumAyarla('toparlan'); B.vurul(4, { yon: 1, denge: 0, itme: 0, tur: 'yan' }); if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); } secBekle(); metinSec('Bağışla');   // üç evreyi geç, yıkılana dek
      for (let i = 0; i < 300 && (Dunya.yazi || Sahne.aktif || Dunya.kuyruk.length); i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); }
      for (let k = 0; k < 3 && Secenek.aktif; k++) { Secenek.sec(0); for (let i = 0; i < 300 && (Dunya.yazi || Sahne.aktif || Dunya.kuyruk.length) && !Secenek.aktif; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); kare(1); } }
      R.iki_perde_akisi = perde2 && Anlati.oldu('perde2_koy') && Dunya.aktif.id === 'koy_meydan'; }
    // üç arkadaş ayrı tepki verir (her yol için üç farklı satır)
    R.uc_arkadas_tepki = ['oldur', 'bagisla', 'meclis'].every(y => { const f = DumanSon.sonuc.toString(); return f.includes(y + ':'); }) && ['eftu', 'mete', 'esref'].every(k => (DumanSon.sonuc.toString().match(new RegExp("\\['" + k + "'", 'g')) || []).length >= 3);
    { const o = koy('magara_garnizon', 20); const n = o.nesneler.find(x => x.tip === 'Ö'); const ist = GorevEk.istem(Dunya, o, n); GorevEk.etkiles(Dunya, o, n); yazBitir();
      R.emir_defteri_kanit = ist === 'emir defteri' && !!Anlati.h.kanit.emir_defteri && GorevEk.istem(Dunya, o, n) === null; }
    R.magara_gorev_sayisi = ['kenan', 'yanki_ad', 'otuz', 'halil', 'sabri', 'yalniz', 'yarim'].filter(id => HIKAYE_VERI.gorev[id]).length >= 7;
  } catch (err) { R.istisna = String(err && err.stack || err).slice(0, 500); }
  finally { Kayit.store = asilStore; Game.save = asilSave; Object.assign(UI.opts, asilOpts); Savas.sifirla(); Dunya.yavas = 0; Secenek.sifirla(); Sahne.sifirla(); Telsiz.sifirla(); }
  return R;
};
