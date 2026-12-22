// Yıldız Taşı Phase 5.3 testleri (Fener Burnu + Batık Köy). Yayına girmez. Sahte kayıt deposu; gerçek localStorage'a dokunmaz.
window.fenerKorumali = function (govde) {
  const asilStore = Kayit.store, asilSave = Game.save, m = new Map(), R = {};
  Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  const BOS = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
  const Y = { R, BOS,
    kare(n, g = {}) { for (let i = 0; i < n; i++) { if (Dunya.yazi) { Dunya.yazi = null; Dunya.kuyruk = []; } Dunya.adim({ ...BOS, ...(typeof g === 'function' ? g(i) : g) }); } },
    /* odayı temiz kur: tx sütununun zeminine koy */
    koy(id, tx, opt = {}) { const o = Dunya.testBaslat(id, { sifirla: true, dusman: !!opt.dusman }); for (const x of ['dilim_bitti', 'perde2_basladi', 'perde2_koy', 'perde3_basladi']) Anlati.olay(x); Fener.simsekT = 1e9;
      Dunya.d.state.gelgit = opt.yuksek ? FENER_AYAR.gelgit.alcak + FENER_AYAR.gelgit.yukselis + 5 : 5; Dunya.d.state.gelgitTut = 1e6; if (opt.silah) { Dunya.d.silahlar = Silah.SIRA.slice(); Dunya.d.silah = opt.silah; if (opt.catal) Dunya.d.catal = { [opt.silah]: opt.catal }; }
      let ty = o.h - 2; const ust = opt.ust || 1; for (let y = ust; y < o.h; y++) if (o.tile(tx, y) === '#' && o.tile(tx, y - 1) !== '#') { ty = y; break; } Dunya.yerlestir(o, tx * TS + 3, ty * TS - 30); Object.assign(Dunya.p, { vx: 0, vy: 0, face: 1, nefes: null }); Sahne.sifirla(); Secenek.sifirla(); Dunya.yazi = null; Dunya.kuyruk = []; return o; },
    dusman(tur, id, tx, ek = {}) { const o = Dunya.odalar[id]; let ty = o.h - 2; for (let y = ek.ust || 1; y < o.h; y++) if (o.tile(tx, y) === '#' && o.tile(tx, y - 1) !== '#') { ty = y; break; } const C = DUSMAN_SINIF[tur] || Dusman, e = new C(tur, id, tx, ek.ty != null ? ek.ty : ty - 1, 'test_' + tur + tx); Object.assign(e, { fark: 2 }, ek.alan || {}); Dunya.varliklar.push(e); return e; },
    temizle() { Dunya.varliklar = Dunya.varliklar.filter(v => !(v instanceof Dusman)); } };
  try { Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur(); govde(Y, R); }
  catch (x) { R.hata = x.message + ' ' + (x.stack || '').split('\n').slice(1, 3).join(' | '); }
  finally { Kayit.store = asilStore; Game.save = asilSave; Sahne.sifirla(); Secenek.sifirla(); if (typeof Arena === 'object') Arena.aktif = null; Dunya.yazi = null; Dunya.kuyruk = []; }
  return R;
};
window.fenerSilahTests = () => fenerKorumali(({ R, kare, koy, dusman, temizle }) => {
  const at = n => { kare(36, { vurBasili: true }); kare(1, {}); kare(n); };            // şarjlı atış: bas, dolunca bırak
  R.yedi_silah = Silah.SIRA.length === 7 && Silah.SIRA.every(k => SILAH[k].dizi.every(a => SALDIRI[a]) && SALDIRI[SILAH[k].sarj] && SALDIRI[SILAH[k].bitir] && Object.keys(SILAH[k].catal).length === 2 && DIZI_PENCERE[k] && SILAH_ETKI[k]);
  // zıpkın: hafif düşman ayağına gelir ve açık kalır
  { koy('fener_yol', 32, { silah: 'zipkin' }); temizle(); Dunya.p.face = -1; const e = dusman('muhafiz', 'fener_yol', 24), d0 = Math.abs(e.merkez().gx - Savas.oyuncuMerkez(Dunya).gx), can0 = e.can; e.donukSinir = true; at(52); const d1 = Math.abs(e.merkez().gx - Savas.oyuncuMerkez(Dunya).gx);
    R.zipkin_ceker = d0 > 90 && d1 < 40 && e.can < can0 && !e.kalkan; if (!R.zipkin_ceker) R['dbg_' + [d0 | 0, d1 | 0, e.can, e.durum, e.kalkan].join('_')] = true; }
  // ağır düşman gelmez: oyuncu ona gider
  { koy('ayi_ini', 5, { silah: 'zipkin' }); Anlati.olay('arena_ayi_ini_bitti'); temizle(); const e = dusman('ayi', 'ayi_ini', 13); e.donuk = true; const x0 = e.x, p0 = Savas.oyuncuMerkez(Dunya).gx; at(60); R.zipkin_agira_goturur = Math.abs(e.x - x0) < 6 && Savas.oyuncuMerkez(Dunya).gx > p0 + 40; }
  { koy('fener_yol', 32, { silah: 'zipkin', catal: 'capa' }); temizle(); Dunya.p.face = -1; const e = dusman('tilki', 'fener_yol', 25); e.T = { ...e.T, can: 20 }; e.can = 20; e.donuk = true; kare(1); at(34); R.catal_capa_baglar = e.durum === 'tuzak' && e.tuzakT > 60; }
  { koy('fener_yol', 32, { silah: 'zipkin', catal: 'makara' }); temizle(); Dunya.p.face = -1; const e = dusman('muhafiz', 'fener_yol', 24), b = dusman('oduncu', 'fener_yol', 33); b.donuk = true; const c0 = b.can; at(56); R.catal_makara_sarsar = b.can < c0; }
  // nöbet zinciri: tek savuruş iki yandaki düşmanı birden vurur; pala vurmaz
  { const iki = w => { koy('fener_yol', 34, { silah: w }); temizle(); const a = dusman('oduncu', 'fener_yol', 36), b = dusman('oduncu', 'fener_yol', 32); a.donuk = b.donuk = true; const c = a.can; kare(1, { vur: true, vurBasili: true }); kare(24); return [a.can < c, b.can < c]; };
    const n = iki('nobet'), p = iki('pala'); R.nobet_iki_yani_vurur = n[0] && n[1] && p[0] && !p[1]; }
  { koy('fener_yol', 34, { silah: 'nobet', catal: 'dolama' }); temizle(); const e = dusman('oduncu', 'fener_yol', 36); e.can = 30; e.T = { ...e.T, can: 30, denge: 30, bagislanir: false }; e.denge = 30; at(14); R.catal_dolama_baglar = e.durum === 'tuzak'; }
  { koy('fener_yol', 34, { silah: 'nobet', catal: 'kor' }); temizle(); Dunya.d.esya.fener = true; Dunya.d.yag = 50; const e = dusman('oduncu', 'fener_yol', 36); e.donuk = true; e.can = 30; kare(1, { vur: true, vurBasili: true }); kare(14); R.catal_kor_isik = Dunya.gecIsik.length > 0; }
  // kürek (kapma): baltadan çok iter
  { const it = tur => { koy('fener_yol', 34); temizle(); Dunya.p.kapma = { tur, kalan: 7 }; const e = dusman('muhafiz', 'fener_yol', 36); e.kalkan = false; const x0 = e.x; kare(1, { vur: true, vurBasili: true }); kare(40); return e.x - x0; };
    const k = it('kurek'), b = it('balta'); R.kurek_cok_iter = k > b * 1.25 && k > 28; if (!R.kurek_cok_iter) R['dbg_kurek_' + (k | 0) + '_' + (b | 0)] = true; }
  R.zipkin_figur = !!Figur.al('goko', 'saldir', 1, 'zipkin') && !!Figur.al('goko', 'saldir', 1, 'nobet') && !!Figur.al('goko', 'saldir', 1, 'kurek');
});
window.fenerDusmanTests = () => fenerKorumali(({ R, kare, koy, dusman, temizle }) => {
  const dbg = (k, ...v) => { if (R[k] !== true) R['dbg_' + k + '_' + v.map(x => typeof x === 'number' ? Math.round(x * 10) / 10 : x).join('_')] = true; };
  R.turler_kayitli = ['bogulmus', 'pervane', 'karga', 'kabuklu', 'yengec'].every(t => DUSMAN[t] && DUSMAN_SINIF[t]) && Object.values(Dunya.odalar).filter(r => r.fener && (ORMAN.odalar[r.id].dusman || []).length).length >= 11;
  // düşmanlar zeminde başlar (duvarın içinde ya da boşlukta değil)
  { const kotu = []; for (const [id, O] of Object.entries(ORMAN.odalar)) if (O.fener) for (const [tur, tx, ty] of O.dusman || []) { const R2 = Dunya.odalar[id]; if (R2.solid(tx, ty) || !DUSMAN[tur].ucan && !['#', '='].includes(R2.tile(tx, ty + 1))) kotu.push(id + ':' + tur + tx); } R.dusman_yerleri_dogru = !kotu.length || (R['yer_' + kotu.join('_')] = true, false); }
  // Boğulmuş: su kıyısında tutar ve suya çeker; silkinince bırakır
  { koy('fener_kiyi', 31, { yuksek: false }); temizle(); const e = dusman('bogulmus', 'fener_kiyi', 29); e.durumAyarla('kovala'); let tuttu = false, x0 = null, cekti = false; for (let i = 0; i < 260; i++) { kare(1); if (Dunya.p.agT > 0 && e.durum === 'kavra') { if (!tuttu) x0 = Dunya.p.x; tuttu = true; if (Math.abs(Dunya.p.x - x0) > 14) cekti = true; } }
    R.bogulmus_kavrar_ceker = tuttu && cekti; dbg('bogulmus_kavrar_ceker', tuttu, e.durum, e.x, Dunya.p.x); }
  { koy('fener_yol', 36); temizle(); const e = dusman('bogulmus', 'fener_yol', 22); e.fark = 0; e.durumAyarla('devriye'); e.T = { ...e.T, gorus: 0 }; for (let i = 0; i < 250; i++) kare(1); const kuru = e.kuru > e.T.kuruT && e.denge <= e.T.denge / 2; const c = e.can; e.vurul(1, { denge: 0, yon: 1 }); R.bogulmus_kuruyunca_zayif = kuru && c - e.can > 1.1; }
  // Pervane: fener sönükken umursamaz; yanınca gelir, söndürür, yağ içer
  { const dene = yan => { const o = koy('fener_depo', 6); temizle(); Dunya.d.esya.fener = true; Dunya.yuvayaKoy('fener'); Dunya.d.yag = 100; Dunya.d.fenerAcik = false; const e = dusman('pervane', 'fener_depo', 12, { ty: 11 }); if (yan) kare(1, { arac1: true, arac1Basili: true, fener: true }); let sondu = false; const y0 = Dunya.d.yag; for (let i = 0; i < 400; i++) { kare(1, { fener: false }); if (Dunya.fenerKapaliT > 0) sondu = true; } return { sondu, yag: y0 - Dunya.d.yag, d: e.uzaklik(Dunya) }; };
    const a = dene(true), b = dene(false); R.pervane_feneri_sondurur = a.sondu && a.yag >= 5 && !b.sondu; dbg('pervane_feneri_sondurur', a.sondu, a.yag, a.d, b.sondu); }
  // Karga: ıskalarsa saplanır (açık); leş ve pervane dikkatini çeker; patlama ürkütür
  { koy('fener_yol', 33); temizle(); const e = dusman('karga', 'fener_yol', 30, { ty: 6 }); e.durumAyarla('uc'); let pike = false, acik = false; for (let i = 0; i < 600 && !acik; i++) { kare(1, e.uyariKalan() >= 0 && e.uyariKalan() < 3 || e.durum === 'pike' ? { sol: true, kac: e.durum === 'pike' && e.dt === 1 } : { sag: i % 40 < 20, sol: i % 40 >= 20 }); if (e.durum === 'pike') pike = true; if (e.durum === 'toparlan') acik = e.acikMi(); } R.karga_pike_iska_acik = pike && acik; }
  { koy('fener_yol', 33); temizle(); const k = dusman('karga', 'fener_yol', 26, { ty: 7 }), q = dusman('pervane', 'fener_yol', 24, { ty: 9 }); k.durumAyarla('uc'); for (let i = 0; i < 300 && q.canli; i++) kare(1); R.karga_pervane_yer = !q.canli && Anlati.oldu('karga_pervane'); }
  { koy('fener_yol', 33); temizle(); FenerDusman.lesler = []; const o = dusman('oduncu', 'fener_yol', 30), k = dusman('karga', 'fener_yol', 26, { ty: 7 }); k.durumAyarla('uc'); o.ol(Dunya, 'bitir'); let les = false; for (let i = 0; i < 200; i++) { kare(1); if (k.durum === 'les') les = true; } k.durumAyarla('uc'); Dunya.gurultu({ gx: k.merkez().gx, gy: k.merkez().gy }, 220); kare(2); R.karga_lese_gider_patlamadan_kacar = les && k.durum === 'kac2'; }
  // Kabuklu: önden tutar; alttan vuruş ve duvara çarpan hücum ters çevirir; terste karnı açık; kazma çatlatır
  { koy('fener_yol', 34, { silah: 'pala' }); temizle(); const e = dusman('kabuklu', 'fener_yol', 36); e.donuk = false; e.face = -1; e.durumAyarla('toparlan'); const c = e.can, r = e.vurul(1, { denge: 1, yon: 1, arka: false }), once = e.can; e.vurul(1, { denge: 1, yon: 1, agirlik: 'kaldir' }); const ters = e.durum === 'ters', c2 = e.can; e.vurul(1, { denge: 0, yon: 1 });
    R.kabuklu_onden_tutar_ters_acilir = r === 'blok' && once === c && ters && c2 - e.can >= 2; }
  { koy('fener_yol', 34, { silah: 'kazma' }); temizle(); const e = dusman('kabuklu', 'fener_yol', 36); e.face = -1; for (let i = 0; i < 4; i++) e.vurul(1, { denge: 1, yon: 1, arka: false }); R.kabuklu_kazma_catlatir = e.durum === 'ters'; }
  { koy('fener_kiyi', 4); temizle(); const e = dusman('kabuklu', 'fener_kiyi', 8); e.face = 1; e.durumAyarla('saldiri'); e.vurdu = false; for (let i = 0; i < 60 && e.durum !== 'ters'; i++) kare(1); R.kabuklu_duvara_carpar = e.durum === 'ters'; dbg('kabuklu_duvara_carpar', e.durum, e.x); }
  // suda dövüş: yüzerken vurulabilir, düşman da vurur
  { const o = koy('batik_giris', 14, { yuksek: true, ust: 9 }); temizle(); Dunya.d.esya.dalgic = true; const e = dusman('bogulmus', 'batik_giris', 16, { ust: 9 }); e.donuk = true; const c = e.can; let suda = false; for (let i = 0; i < 90; i++) { kare(1, { vur: i % 18 === 0, vurBasili: i % 18 === 0, asagi: true }); if (Dunya.p.suda) suda = true; } R.suda_dovus = suda && e.can < c; dbg('suda_dovus', suda, e.can, Dunya.p.x, e.x, Dunya.p.y, e.y); }
  // Gelgit Yengeci: su bilekte kalır, dört+ saldırı, ölünce su döner
  { const o = koy('fener_magara', 6, { dusman: true, yuksek: true, ust: 6 }); const e = Dunya.varliklar.find(v => v.tur === 'yengec'); e.fark = 2; e.durumAyarla('kovala'); const gor = new Set(); let suUst = 99; for (let i = 0; i < 2400; i++) { Dunya.p.can = Dunya.p.canMax; if (i === 1100) e.can = e.T.can * 0.45; kare(1, i % 200 < 100 ? { sag: Dunya.p.x < 300 } : { sol: Dunya.p.x > 40 }); gor.add(e.durum); if (i > 5) suUst = Math.min(suUst, Fener.yuzey(Dunya, o) / TS); }
    R.yengec_saldiri_cesidi = ['saldiri', 'hucum', 'kukreme', 'sicra', 'saldiri2'].filter(d => gor.has(d)).length >= 4; R.yengec_su_bilekte = suUst > 12; dbg('yengec_saldiri_cesidi', ...gor); e.can = 0.1; e.durumAyarla('toparlan'); e.vurul(5, { denge: 0, yon: 1 }); for (let i = 0; i < 600; i++) { Dunya.p.can = Dunya.p.canMax; Dunya.p.nefes = 200; kare(1, { ziplaBasili: true }); } R.yengec_olunce_su_doner = !e.canli && Fener.yuzey(Dunya, o) / TS < 6; }
  // Son Nöbet: fener yakılınca başlar, dört dalga, ödül Nöbet Zinciri
  { const o = koy('fener_burun', 20), n = o.nesneler.find(q => q.tip === 'n'); temizle(); kare(30); const once = !Arena.aktif; Fener.etkiles(Dunya, o, n); let dalga = 0; for (let i = 0; i < 1500 && !Arena.bitti('fener_burun'); i++) { Dunya.p.can = Dunya.p.canMax; kare(1); if (Arena.aktif) { dalga = Math.max(dalga, Arena.aktif.dalga + 1); if (i % 20 === 0) for (const v of Dunya.varliklar) if (v instanceof Dusman && v.canli) { v.canli = false; v.sil = true; } } } R.son_nobet_dort_dalga = once && dalga === 4 && Dunya.d.silahlar.includes('nobet'); dbg('son_nobet_dort_dalga', once, dalga); }
});
/* sahneyi testte ilerlet: konuşmaları geçer, seçimlerde metni verilen seçeneği (yoksa ilkini) seçer; okunan bütün satırları döndürür */
window.fenerSahne = function (Y, secimler = [], n = 6000) {
  const okunan = [], gor = () => { if (Dunya.yazi && Dunya.yazi !== gor.son) { gor.son = Dunya.yazi; okunan.push(Dunya.yazi.metin); } if (Telsiz.aktif && Telsiz.aktif.metin && Telsiz.aktif !== gor.t) { gor.t = Telsiz.aktif; okunan.push(Telsiz.aktif.metin); } };
  let bos = 0; for (let i = 0; i < n; i++) { gor();
    if (Dunya.yazi) { Dunya.sonrakiYazi(); bos = 0; continue; }
    if (Secenek.aktif) { const s = secimler.length ? secimler.shift() : null, L = Secenek.aktif.L; let j = s == null ? 0 : typeof s === 'number' ? s : L.findIndex(x => x.metin.startsWith(s)); if (j < 0) throw new Error('seçenek yok: ' + s + ' / ' + L.map(x => x.metin).join(' | ')); if (Secenek.aktif.soru) okunan.push(Secenek.aktif.soru[1]); Secenek.sec(j); bos = 0; continue; }
    if (Sahne.aktif || Telsiz.aktif || Telsiz.kuyruk.length || Dunya.kuyruk.length) { if (Telsiz.aktif && Telsiz.aktif.t > 14) Telsiz.gec(); Dunya.adim({ ...Y.BOS }); bos = 0; continue; }
    if (++bos > 8) break; Dunya.adim({ ...Y.BOS }); }
  return okunan;
};
window.fenerEftuTests = () => fenerKorumali((Y) => { const { R, kare, koy } = Y;
  // bölüm: kulübeye girince başlar, Eftu oynanır, üç iz, karar, dönüş
  const bolum = (secim, on = []) => { const o = koy('fener_kulube', 3); Game.save.rupt = { eftu: 30, mete: 30 }; Anlati.h.iliski = {}; for (const [id, d] of on) Anlati.secim(id, d, 'x'); const r0 = Game.save.rupt.eftu;
    fenerSahne(Y, [], 900); const basladi = Dunya.kisa && Dunya.kisa.id === 'eftu_kulube' && Dunya.p.kim === 'eftu'; if (!basladi) return { basladi };
    Dunya.varliklar = Dunya.varliklar.filter(v => !(v instanceof Dusman)); const Q = Dunya.aktif; for (const t of ['1', '2', '3']) { const n = Q.nesneler.find(q => q.tip === t); Dunya.yerlestir(Q, n.x - 5, n.y - 30); Dunya.p.vy = 0; for (let i = 0; i < 4; i++) Dunya.adim({ ...Y.BOS }); Dunya.etkiles ? Dunya.etkiles(n) : 0; if (!Anlati.oldu('not_fener_eftu_' + t)) Anlati.olay('not_fener_eftu_' + t); fenerSahne(Y, t === '3' ? [secim] : [], 900); }
    const karar = Anlati.kosul('secim:eftu_paket=' + (secim.startsWith('Yırt') ? 'sakla' : 'soyle')); Dunya.kisaBitir(); fenerSahne(Y, [], 600); return { basladi, karar, dondu: Dunya.p.kim === 'goko' && Dunya.aktif.id === 'fener_kulube' && Anlati.oldu('eftu_kulube_bitti'), r: Game.save.rupt.eftu - r0 }; };
  const a = bolum('Masada'); R.eftu_bolum_soyle = a.basladi && a.karar && a.dondu && a.r < 0;
  const yuz = sec => { const n = Dunya.aktif.nesneler.find(q => q.tip === 'k'); Fener.etkiles(Dunya, Dunya.aktif, n); return fenerSahne(Y, [sec], 3000).join(' ~ '); };
  const m1 = yuz('Bilmiyordun'); R.yuzlesme_kapanir = Anlati.kosul('secim:eftu_yuzles=bagisla') && !Sahne.aktif && !Secenek.aktif && Fener.istem(Dunya, Dunya.aktif, Dunya.aktif.nesneler.find(q => q.tip === 'k')) === null;
  const b = bolum('Yırt', [['eftu_sandik', 'yuzles'], ['p2_esref_olcum', 'sor']]); R.eftu_bolum_sakla = b.basladi && b.karar && b.r > 0; const m2 = yuz('Ben de sakladım');
  bolum('Yırt', [['eftu_sandik', 'inan'], ['eftu_senet', 'sakla']]); const g0 = Iliski.bag('goko', 'eftu').guven, m3 = yuz('Borç ödenmişti'), g3 = Iliski.bag('goko', 'eftu').guven;
  bolum('Masada', [['eftu_sandik', 'sustun'], ['eftu_senet', 'ver']]); const m4 = yuz('Sormadın');
  R.yuzlesme_secimlere_gore = new Set([m1, m2, m3, m4]).size === 4 && /Günlerdir biliyordun/.test(m2) && /İnandın/.test(m3) && /Cevabından korktum/.test(m4) && /Avucunu aç/.test(m2) && !/Avucunu aç/.test(m1) && /Doğan ödemişti/.test(m4) && /Eşref eldivenlerine/.test(m2) && !/Eşref eldivenlerine/.test(m1);
  R.yuzlesme_senet_agir = g3 <= g0 - 15;
  // susmak da cevap: süre dolunca
  bolum('Masada'); { const n = Dunya.aktif.nesneler.find(q => q.tip === 'k'); Fener.etkiles(Dunya, Dunya.aktif, n); let i = 0; for (; i < 3000 && !Secenek.aktif; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } const sureli = !!Secenek.aktif.sure; Secenek.susSec(); fenerSahne(Y, [], 900); R.yuzlesme_sus = sureli && Anlati.kosul('secim:eftu_yuzles=sus'); }
  // Eftu yoksa kilit yok
  { koy('fener_kulube', 3); Game.save.fate = { goko: 'ekip', eftu: 'olu', mete: 'ekip', esref: 'ekip' }; kare(60); const n = Dunya.aktif.nesneler.find(q => q.tip === 'k'); Fener.etkiles(Dunya, Dunya.aktif, n); const m = fenerSahne(Y, [], 900); R.eftusuz_kilitlenmez = !Dunya.kisa && Anlati.oldu('paket_yalniz') && m.length >= 3 && !Sahne.aktif; Game.save.fate.eftu = 'ekip'; }
});
window.fenerHikayeTests = () => fenerKorumali((Y) => { const { R, kare, koy } = Y;
  const taze = () => { Game.save.fate = { goko: 'ekip', eftu: 'ekip', mete: 'ekip', esref: 'ekip' }; Game.save.fac = { saray: 0, tarikat: 0, bekciler: 0, meclis: 0, iyeler: 0 }; Game.save.rupt = { eftu: 30, mete: 40, esref: 20 }; delete Game.save.hikaye; };
  const kur = (id, tx, sec = [], opt = {}) => { taze(); const o = koy(id, tx, opt); for (const [a, b, c] of sec) Anlati.secim(a, b, c || 'özet ' + a); return o; };
  // Gece: Duman'ın akıbeti konuşmayı açar; tarih, yargı, ayartma
  const gece = (sec, cevap, once) => { kur('fener_tepe', 7, sec); if (once) once(); for (let i = 0; i < 4; i++) Dunya.adim({ ...Y.BOS }); return fenerSahne(Y, cevap, 5000).join(' ~ '); };
  const g1 = gece([['duman_karar', 'oldur']], ['Haklıydın', 'Ver.'], () => { Dunya.d.adlar.push('bekci_omer'); Dunya.d.yag = 100; Dunya.d.esya.fener = true; });
  R.gece_tarihi = Anlati.oldu('gece_anlatti') && /Unutun/.test(g1) && /Bilerek saldım/.test(g1) && /Denize attım/.test(g1) && /Ömer/.test(g1);
  R.kor_fitil_guc_ve_bedel = FenerHikaye.vurusKat() > 1.2 && (kare(3), Dunya.d.yag <= HIKAYE_AYAR.fener.korFitil.yagTavan) && Anlati.kosul('tempt:goko_kont') && Iliski.bag('goko', 'mete').guven < 55;
  { const e = Y.dusman('muhafiz', 'fener_tepe', 9); e.kalkan = false; e.donuk = true; const c = e.can; Dunya.p.face = 1; Dunya.yerlestir(Dunya.aktif, 7 * TS, 11 * TS - 30); kare(1, { vur: true, vurBasili: true }); kare(16); R.kor_fitil_vurusa_islenir = Math.abs((c - e.can) - 1.25) < 0.02; if (!R.kor_fitil_vurusa_islenir) R['dbg_fitil_' + (c - e.can)] = true; }
  const g2 = gece([['duman_karar', 'meclis'], ['p2_mete_otuz', 'yaz']], ['O mektubu', 'Beni de']), red = FenerHikaye.vurusKat() === 1 && Anlati.kosul('secim:ayartma_goko_kont=ret');
  const g3 = gece([['duman_karar', 'bagisla']], ['Başka çare', 'Beni de']); R.gece_dumana_gore = /otuz yıl düşündüm/.test(g3) && /Adları ben okudum/.test(g2) && /yorgunum/i.test(g1) && !/Adları ben okudum/.test(g3) && red;
  // depo: beş yol; köye vermek Mete'nin derdini çözer
  const depo = (metin, once) => { const o = kur('fener_depo', 21); if (once) once(); const n = o.nesneler.find(q => q.tip === 'f'), r0 = Game.save.rupt.mete; Fener.etkiles(Dunya, o, n); fenerSahne(Y, [metin], 2000); return { r: Game.save.rupt.mete - r0, yag: Dunya.d.state.koy.yag, ist: Fener.istem(Dunya, o, n), sise: Anlati.h.yagSise, akce: Anlati.h.akce, eftu: Game.save.rupt.eftu }; };
  const d1 = depo('Hepsi köye'), dert = Anlati.oldu('koy_doydu'), d2 = depo('Fenere'), d3 = depo('Benim'), d4 = depo('Saray'), d5 = depo('Yarısı', () => { for (const k of ['a', 'b', 'c', 'd']) Anlati.h.kanit[k] = true; });
  R.depo_bes_yol = dert && d1.r <= -40 && d1.yag >= 6 && d2.r > 0 && d3.sise >= 8 && d4.akce >= 30 && d4.eftu < 30 && d5.yag === 3 && d5.r < 0 && [d1, d2, d3, d4, d5].every(x => x.ist === null);
  if (!R.depo_bes_yol) R['dbg_depo_' + JSON.stringify([dert, d1, d2, d3, d4, d5]).replace(/"/g, '')] = true;
  // Kayıkçı: gerçek anılar; verilen Defter'den silinir, arkadaş etkilenir; kapı ve zıpkın
  { kur('fener_iskele', 29, [['eftu_yuzles', 'bagisla', 'Eftu\'ya paketi bilmeden taşıdığını söyledin.']]); const L = Ani.liste(); R.ani_yalniz_yasanmis = L.length === 3 && L.find(a => a.kim === 'eftu').id === 'eftu_kulube' && L.find(a => a.kim === 'mete').id === 'mete_centik';
    const once = Defter.satirlar('secim').map(x => x[0]).join('\n'), g0 = Iliski.bag('goko', 'eftu').guven; FenerHikaye.kayikciUcret(Dunya); const m = fenerSahne(Y, ['Eftu\'nun kulübede'], 2500).join(' ~ '), sonra = Defter.satirlar('secim').map(x => x[0]).join('\n');
    R.ani_defterden_silinir = /bilmeden taşıdığını/.test(once) && !/bilmeden taşıdığını/.test(sonra) && !/kulübede paketi anlattığı/.test(sonra) && /Burada bir satır vardı/.test(sonra) && Iliski.bag('goko', 'eftu').guven < g0 && Anlati.kosul('secim:eftu_yuzles=bagisla');
    R.kayikci_gecirir_zipkin = Dunya.aktif.id === 'fener_kule_dip' && Dunya.kapiAcik('fener_iskele_T') && Dunya.d.silahlar.includes('zipkin') && /Ne diyordum/.test(m) && Kisi.veri('kayikci').eylemler[0].kosul.some(k => !Anlati.kosul(k)); }
  // kapının yolları: Bekçi işareti, anahtar, zorla; ve yalnız kalan oyuncu
  { const yol = (once) => { kur('fener_iskele', 5); if (once) once(); return Itibar.kapiSecenekleri('fener_iskele_T').filter(x => !x.kosul || Anlati.kosul(x.kosul)).map(x => x.metin); };
    const a = yol(), b = yol(() => { Game.save.fac.bekciler = 20; }), c = yol(() => Anlati.olay('bekci_iskele_acik')); R.deniz_kapisi_yollari = a.length === 2 && b.length === 3 && c.length === 3 && /anahtar/.test(c[0]); }
  { kur('fener_iskele', 29); Game.save.fate = { goko: 'ekip', eftu: 'olu', mete: 'ayrildi', esref: 'olu' }; FenerHikaye.kayikciUcret(Dunya); fenerSahne(Y, [], 900); R.yalniz_oyuncu_gecer = Dunya.kapiAcik('fener_iskele_T') && Dunya.aktif.id === 'fener_kule_dip'; }
  // eski kayıt: anı alanı yokken Defter ve liste çalışır
  { kur('fener_yol', 34); delete Anlati.h.ani; R.eski_kayit_ani = Array.isArray(Defter.satirlar('secim')) && Ani.h.verilen.length === 0; }
});
window.fenerMeteTests = () => fenerKorumali((Y) => { const { R, kare, koy } = Y;
  const adim = n => { for (let i = 0; i < n && !Sahne.aktif && !Dunya.yazi && !Secenek.aktif; i++) Dunya.adim({ ...Y.BOS }); };
  /* pencereye kadar getir: rupt ham değeri, parçaların sahibi, geçmiş seçimler */
  const basla = (rupt, shards, sec = [], once) => { Game.save.fate = { goko: 'ekip', eftu: 'ekip', mete: 'ekip', esref: 'ekip' }; Game.save.fac = { saray: 0, tarikat: 0, bekciler: 0, meclis: 0, iyeler: 0 }; delete Game.save.hikaye;
    const o = koy('fener_kule', 5); Game.save.rupt = { mete: rupt, eftu: 20, esref: 20 }; Game.save.shards = { p1: 'tarikat', p2: 'tarikat', p3: 'bekciler', p4: 'iyeler', ...shards }; Anlati.olay('gece_tanisti'); Anlati.olay('gece_anlatti'); for (const [a, b] of sec) Anlati.secim(a, b, 'x ' + a); Game.save.rupt.mete = rupt; if (once) once(); };
  const oyna = (alay, son) => { adim(10); const m1 = fenerSahne(Y, [], 2500).join(' ~ '); const bolum = !!Dunya.kisa && Dunya.kisa.id === 'mete_alay' && Dunya.p.kim === 'mete'; let m2 = '';
    if (bolum) { Y.temizle(); const Q = Dunya.aktif; for (const tx of [5, 15, 22, 41, 49]) { Dunya.yerlestir(Q, tx * TS, 13 * TS - 30); adim(6); m2 += fenerSahne(Y, tx === 49 ? [alay] : [], 3000).join(' ~ '); } Dunya.kisaBitir(); fenerSahne(Y, [], 900); }
    const D2 = Dunya.odalar.fener_kule_dip; Dunya.yerlestir(D2, 20 * TS, 13 * TS - 30); Dunya.odayaGir(D2); Y.temizle(); adim(12); const m3 = fenerSahne(Y, son ? [son] : [], 6000).join(' ~ '); return { m1, m2, m3, bolum }; };
  // ihanet: bölüm oynanır, yüz yüze gelinir, Mete ayrılır; parça kimdeyse bedeli ona göre
  const sonuc = {}; for (const [ad, sh] of [['oyuncu', { p2: 'oyuncu' }], ['meclis', { p2: 'meclis' }], ['bekciler', { p2: 'bekciler' }], ['saray', { p2: 'saray' }], ['yok', { p1: 'tarikat', p2: null }]]) { basla(95, sh, [['mete_sofra', 'satma']]); const f0 = { ...Game.save.fac }, r = oyna(ad === 'oyuncu' ? 'Gece' : 'Önce', 'Dört çentik');
    sonuc[ad] = { ...r, kimde: Ihanet.I.kayit.mete && Ihanet.I.kayit.mete.kimde, p2: Game.save.shards.p2, p3: Game.save.shards.p3, fate: Game.save.fate.mete, fac: Game.save.fac, f0, yag: Dunya.d.state.koy.yag || 0, yarali: Anlati.oldu('gece_yarali') }; }
  const S = sonuc; R.ihanet_oynanir_ve_gorulur = Object.values(S).every(x => x.bolum && x.fate === 'ayrildi' && x.m3.length > 600 && /Sakine Teyze/.test(x.m2 + x.m3)); if (!R.ihanet_oynanir_ve_gorulur) R['dbg_ih_' + Object.entries(S).map(([k, x]) => [k, x.bolum, x.fate, x.m2.length, x.m3.length].join(':')).join('_')] = true;
  R.ihanet_parcaya_gore_bedel = Object.entries(S).every(([k, x]) => x.kimde === k) && new Set(Object.values(S).map(x => x.m3)).size === 5 && S.oyuncu.p2 === 'tarikat' && S.meclis.p2 === 'tarikat' && S.meclis.fac.meclis < 0 && Object.values(S).every(x => x.p3 === 'bekciler');
  R.ihanet_nasil_oyuncunun = !S.oyuncu.yarali && S.meclis.yarali && S.meclis.yag >= 2 && S.oyuncu.yag === 0;
  R.ihanet_sebep_gecmisten = /Bir sofraya bizi satma/.test(S.oyuncu.m3); basla(95, {}, [['p2_mete_ekmek', 'soz']]); { const r = oyna('Gece', 'Git'); R.ihanet_sebep_gecmisten = R.ihanet_sebep_gecmisten && /Söz vermiştin/.test(r.m3); }
  // yokluğu: telsiz, köylüler, atkı; Mete bir daha konuşmaz
  { const say = HIKAYE_VERI.tepki.filter(t => (t.gerek || []).includes('olay:ihanet_mete')).length; Telsiz.sifirla(); Game.save.world.rooms.fener_kayalik = true; Telsiz.tetikle('oda:fener_kayalik'); const k1 = Telsiz.kuyruk.length > 0; const kova = Tepki.sec('npc', { kim: 'kova' }); R.yoklugu_hissedilir = say >= 7 && k1 && !!kova && /Dört kişilik/.test(kova.satirlar[0][1]) && !Tepki.adaylar('kamp').some(t => t.kim === 'mete') && ORMAN.odalar.fener_kule_dip.dekor.some(e => e[0] === 'p3atki'); }
  R.gece_esir_alinir = Anlati.oldu('gece_esir') && !Kisi.gorunur('gece') && Kisi.izler('fener_tepe').length === 1;
  // etmezse: nedeni görülür ve geçmişe göre değişir
  const sadik = (sec, once) => { basla(10, { p2: 'oyuncu' }, sec, once); const r = oyna(null, null); return { m: r.m3, fate: Game.save.fate.mete, n: Anlati.h.olay.mete_kaldi && Anlati.h.olay.mete_kaldi.neden, p2: Game.save.shards.p2, bolum: r.bolum }; };
  const a = [sadik([], () => Ihanet.dertCoz('mete')), sadik([['mete_esik', 'dinle']]), sadik([['p2_mete_otuz', 'inan']]), sadik([['p2_mete_ekmek', 'soz']]), sadik([])];
  R.sadakat_nedeni_gorulur = a.every(x => x.fate === 'ekip' && !x.bolum && x.p2 === 'oyuncu' && /mumu parmaklarıyla söndürdü/.test(x.m)) && new Set(a.map(x => x.n)).size === 5; if (!R.sadakat_nedeni_gorulur) R['dbg_sad_' + a.map(x => [x.fate, x.bolum, x.n, x.m.length].join(':')).join('_')] = true;
  // Mete baştan yoksa sahne kilitlemez
  { basla(10, {}, [], () => { Game.save.fate.mete = 'olu'; }); const r = oyna(null, null); R.metesiz_kilitlenmez = Anlati.oldu('alay_metesiz') && !Sahne.aktif && !Dunya.kisa && Game.save.fate.mete === 'olu'; }
  // baskı sahneleri: sofra cevabı kırılmayı oynatır; köy doyduysa baskı yok
  { const sof = c => { basla(30, {}); const o = koy('fener_iskele', 33, { ust: 1 }); Game.save.rupt.mete = 30; adim(30); const r0 = 30; fenerSahne(Y, [c], 2500); return Game.save.rupt.mete - r0; }; const x = sof('Kalk'), y = sof('Bir sofraya'), z = sof('Doydun'); R.sofra_cevabi_oynatir = Anlati.oldu('tarikat_sofrasi') && y > x && y > z && x > 0; if (!R.sofra_cevabi_oynatir) R['dbg_sofra_' + [x, y, z].join('_')] = true; }
});
window.fenerGorevTests = () => fenerKorumali((Y) => { const { R, kare, koy } = Y;
  const YAN = ['son_nobet', 'kayikci', 'omer', 'kupler', 'cingirak', 'fuar'], G = HIKAYE_VERI.gorev;
  R.alti_yan_gorev_yapisi = YAN.every(k => G[k] && G[k].kisi && G[k].asamalar.length >= 3 && G[k].asamalar.some(a => a.gizli) && Object.keys(G[k].odulSonuc).length >= 2 && Object.keys(G[k].sonucMetin).length === Object.keys(G[k].odulSonuc).length);
  const taze = () => { Game.save.fate = { goko: 'ekip', eftu: 'ekip', mete: 'ekip', esref: 'ekip' }; Game.save.fac = { saray: 0, tarikat: 0, bekciler: 0, meclis: 0, iyeler: 0 }; Game.save.rupt = { eftu: 30, mete: 40, esref: 30 }; delete Game.save.hikaye; };
  const nes = (oda, tip = 'Ö', i = 0) => Dunya.odalar[oda].nesneler.filter(n => n.tip === tip)[i];
  /* görevi gerçek nesneyle bitir; dönen: görev durumu + dünya */
  const oyna = (id, sec) => { taze(); const son = () => { const D = Anlati.h.gorev[id]; return { bitti: !!(D && D.bitti), sonuc: D && D.sonuc, odul: (D && D.odul || []).length, d: Dunya.d, kanit: { ...Anlati.h.kanit }, rupt: { ...Game.save.rupt }, gizli: D ? Object.keys(D.tamam).length : 0 }; };
    if (id === 'son_nobet') { const o = koy('fener_burun', 20); Y.temizle(); Anlati.olay('not_fener_burun_1'); Anlati.olay('arena_fener_burun_bitti'); Fener.etkiles(Dunya, o, nes('fener_burun', 'n')); fenerSahne(Y, [sec], 2500); }
    if (id === 'kayikci') { koy('batik_giris', 9); Y.temizle(); Anlati.olay('kayikci_gordu'); Anlati.olay('dalgic_feneri'); GorevEk.etkiles(Dunya, Dunya.odalar.batik_giris, nes('batik_giris')); fenerSahne(Y, [], 900); const e = KISI_VERI.kayikci.eylemler.find(x => /Harun/.test(x.metin)); if (!Anlati.kosul(e.kosul)) return { bitti: false }; e.fn(Dunya); fenerSahne(Y, [sec], 2500); }
    if (id === 'omer') { koy('fener_kule', 18, { ust: 14 }); Y.temizle(); Anlati.olay('gece_tanisti'); Anlati.olay('gece_anlatti'); Anlati.olay('alay_goruldu'); GorevEk.etkiles(Dunya, Dunya.odalar.fener_kule, nes('fener_kule')); fenerSahne(Y, [sec], 2500); }
    if (id === 'kupler') { koy('batik_ambar', 24, { ust: 9 }); Dunya.d.esya.dalgic = true; Y.temizle(); GorevEk.etkiles(Dunya, Dunya.odalar.batik_ambar, nes('batik_ambar')); fenerSahne(Y, [sec], 2500); }
    if (id === 'cingirak') { koy('fener_gelgit', 5, { ust: 16 }); Y.temizle(); GorevEk.etkiles(Dunya, Dunya.odalar.fener_gelgit, nes('fener_gelgit')); fenerSahne(Y, [sec], 2500); }
    if (id === 'fuar') { koy('fener_burun', 3); Y.temizle(); Anlati.olay('fuar_istek'); Dunya.d.esya.fener = true; Dunya.fenerYanik = true; for (const [i, oda] of [['1', 'fener_tepe'], ['2', 'fener_burun'], ['3', 'batik_meydan']]) { Dunya.fenerYanik = true; if (GorevEk.istem(Dunya, Dunya.odalar[oda], nes(oda)) !== 'ölç') return { bitti: false, yer: i }; GorevEk.etkiles(Dunya, Dunya.odalar[oda], nes(oda)); fenerSahne(Y, i === '3' ? [sec] : [], 2500); } }
    return son(); };
  const yollar = { son_nobet: ['Adlarını', 'Söndür'], kayikci: ['On dört', 'Bir ad'], omer: ['Gece', 'Burnun', 'Camı'], kupler: ['Senin', 'Mührüyle', 'Tarikat'], cingirak: ['Hepsini', 'Yalnız'], fuar: ['Kendi', 'İsim', 'Saray'] }, S = {};
  for (const [id, L] of Object.entries(yollar)) S[id] = L.map(s => oyna(id, s));
  const kotu = Object.entries(S).filter(([id, L]) => !L.every(x => x.bitti && x.gizli >= 3 && x.odul > 0) && !(id === 'cingirak' && L.every(x => x.bitti)) || new Set(L.map(x => x.sonuc)).size !== L.length).map(([id, L]) => id + ':' + L.map(x => [x.bitti, x.sonuc, x.odul, x.gizli].join('/')).join(','));
  R.gorevler_iki_yoldan_biter = kotu.length === 0 || (R['dbg_' + kotu.join('_')] = true, false);
  R.odul_oynanisi_degistirir = S.kayikci[0].d.silahlar.includes('zipkin') && !!S.kayikci[0].d.catalHak.zipkin && !!S.son_nobet[0].d.catalHak.nobet && S.omer[2].d.aracYuk.fener && S.cingirak[1].d.state.bagcik && S.kanit === undefined && S.fuar[0].kanit.fuar_olcumu && S.kupler[1].kanit.uzun_kis_muhru;
  R.arkadas_kirilmasi_degisir = S.kupler[0].rupt.mete < S.kupler[1].rupt.mete - 15 && S.cingirak[0].rupt.eftu < S.cingirak[1].rupt.eftu - 10 && S.fuar[0].rupt.esref < S.fuar[1].rupt.esref - 15 && S.fuar[2].rupt.esref > S.fuar[1].rupt.esref;
  // bağcık: kaçış daha çabuk hazır
  { taze(); koy('fener_yol', 34); Y.temizle(); const say = () => { kare(1, { kac: true, sag: true }); let n = 0; for (; n < 90; n++) { kare(1); if (Dunya.p.durum !== 'kac' && !(Dunya.p.kacBekle > 0)) break; } return n; }; const a = say(); Dunya.d.state.bagcik = true; kare(60); const b = say(); R.bagcik_kacis_cabuk = b < a - 5; if (!R.bagcik_kacis_cabuk) R['dbg_bag_' + a + '_' + b] = true; }
  // dünyada iz: her görevin en az bir çözümü odada bir dekorla görünür
  { const D = Object.values(ORMAN.odalar).flatMap(o => (o.dekor || []).filter(e => String(e[0]).startsWith('p3') && e[3]).map(e => e[3])); R.gorev_izi_dunyada = ['omer_lamba', 'kayikci_yuk', 'cingirak', 'kupler', 'fuar'].every(k => D.some(x => x.startsWith('secim:' + k + '='))); }
  // kamp ve telsiz: arkadaş başına en az iki yeni konuşma; önceki cevaba göre değişir; satılan anı geri gelir
  { const T = HIKAYE_VERI.tepki, kamp = k => new Set(T.filter(t => t.kanal === 'kamp' && t.kim === k && /^p3_/.test(t.id) && !/^p3_ani/.test(t.id)).map(t => t.grup || t.id)).size; R.kamp_ikiser = ['eftu', 'mete', 'esref'].every(k => kamp(k) >= 2); R.telsiz_olaya_bagli = T.filter(t => t.kanal === 'telsiz' && /^p3t_/.test(t.id) && t.tetik).length >= 15;
    const hangi = sec => { taze(); const o = koy('fener_yol', 34); for (const [a, b] of sec) Anlati.secim(a, b, 'x'); const k = Dunya.kamp(o); return k && k.K.id; }; R.kamp_onceki_cevaba_gore = hangi([['mete_esik', 'dinle']]) === 'p3_mete_yol_dinle' && hangi([['mete_esik', 'sustur']]) === 'p3_mete_yol_sustur' && hangi([]) === 'p3_mete_yol';
    taze(); { const o = koy('fener_kule_dip', 32); Ani.ver('mete_centik'); const k = Dunya.kamp(o), g0 = Iliski.bag('goko', 'mete').guven; Secenek.ac(k.K.sor); Secenek.sec(0); R.ani_geri_doner = /^p3_ani_mete_centik/.test(k.K.id) && Iliski.bag('goko', 'mete').guven > g0; } }
  // önceki kararların izleri: yaşanmadıysa çıkmaz, yaşandıysa bir kez
  { taze(); const o = koy('fener_yol', 34), n0 = Object.keys(Anlati.h.olay).filter(k => k.startsWith('kanca3_')).length; Anlati.secim('kerim', 'birak', 'x'); FenerKanca.odayaGir(Dunya, o); const m = Dunya.yazi && Dunya.yazi.metin; Dunya.yazi = null; Dunya.kuyruk = []; FenerKanca.odayaGir(Dunya, o); R.kancalar = n0 === 0 && /PITIRCIK/.test(m || '') && !Dunya.yazi && FENER_KANCA.length >= 12; }
});
window.fenerMuhtarTests = () => fenerKorumali((Y) => { const { R, kare, koy } = Y, ad = 'batik_muhtar';
  const dbg = (k, ...v) => { if (R[k] !== true) R['dbg_' + k + '_' + v.join('_')] = true; };
  const gir = (tx = 30) => { const o = koy(ad, tx); Dunya.p.y = 13 * TS - 30; Dunya.p.x = tx * TS; MuhtarSon.odayaGir(Dunya, o); return o; };
  const basla = (yol, tx) => { const o = gir(tx); MuhtarSon.sahneBekle = false; const B = MuhtarSon.B; MuhtarSon.basla(Dunya, B, yol); return [o, B]; };
  // karşılaşma sahnesi: sahte ad yalnız tahta okunduysa; dövüşsüz çözülür, parça ve kanıt verir
  { gir(); for (let i = 0; i < 10; i++) Dunya.adim({ ...Y.BOS }); R.karsilasma_acilir = Sahne.aktif && Anlati.oldu('muhtar_tanisti'); fenerSahne(Y, ['Söylemem'], 2500); const B = MuhtarSon.B; R.susunca_dovus = !!B && B.evreNo === 1 && MuhtarSon.unut === null; }
  { gir(); Anlati.olay('not_batik_meydan_1'); fenerSahne(Y, ['İlyas'], 3500); R.sahte_ad_dovussuz_cozer = Anlati.oldu('muhtar_bitti') && Anlati.kosul('secim:muhtar=ad') && Game.save.shards.p3 === 'oyuncu' && !!Anlati.h.kanit.batik_defter && !Anlati.oldu('muhtar_dovus'); }
  // gerçek ad: dövüş boyunca harf harf unutur (can tavanı iner), sonunda geri gelir; Muhtar zayıf başlar
  { const [o, B] = basla('gercek', 40); B.donuk = true; const c0 = Dunya.p.canMax, U = DUSMAN.muhtar.unutma; R.gercek_ad_zayiflatir = B.can < B.T.can; kare(U.harf * 2 + 30); const orta = Dunya.p.canMax; R.gercek_ad_unutturur = orta === c0 - 2 && MuhtarSon.unut.harf === 2 && Anlati.oldu('ad_deftere_yazildi'); dbg('gercek_ad_unutturur', c0, orta);
    B.donuk = false; B.evreNo = 3; B.can = 1; kare(2); fenerSahne(Y, ['Defteri'], 3000); R.yikilinca_can_doner = Dunya.p.canMax >= c0 && Anlati.oldu('muhtar_bitti') && Anlati.kosul('secim:muhtar=defter'); dbg('yikilinca_can_doner', Dunya.p.canMax, c0, B.durum); }
  // su yükselir, arena daralır, kapı kapanır; ölünce baştan
  { const [o, B] = basla('sus', 24), gen = () => o.grid[13].filter(c => c === '#').length, g1 = gen(), kap = o.solid(44, 11); Dunya.p.canMax = Dunya.p.can = 99; const s1 = Fener.yuzey(Dunya, o); B.can = B.T.can * 0.6; kare(130); const g2 = gen(); B.can = B.T.can * 0.3; kare(130); const g3 = gen(); kare(60); const s3 = Fener.yuzey(Dunya, o);
    R.arena_daralir = g1 > g2 && g2 > g3 && g3 >= 16 && s3 < s1 - 16 && kap; dbg('arena_daralir', g1, g2, g3, s1 | 0, s3 | 0, kap); R.muhtar_suya_dusmez = B.y + B.h <= 13 * TS + 1;
    Dunya.p.x = 5 * TS; Dunya.p.y = 13 * TS; Dunya.p.can = Dunya.p.canMax = 9; Dunya.p.dokunulmazT = 0; B.donuk = true; let dustu = false; for (let i = 0; i < 260; i++) { kare(1, { ziplaBasili: i % 2 }); if (Dunya.p.can < 9) dustu = true; } R.sudaki_eller = dustu; MuhtarSon.odayaGir(Dunya, o); R.yeniden_girince_bastan = gen() === 46 && MuhtarSon.B.evreNo === 0 && MuhtarSon.B.can === MuhtarSon.B.T.can; }
  // kovalamaca: açık havaya çıkınca başlar
  { koy('fener_kiyi', 38); Y.temizle(); Anlati.olay('muhtar_bitti'); Anlati.olay('sis_koyu_yuttu'); for (let i = 0; i < 6; i++) Dunya.adim({ ...Y.BOS }); const s = Sahne.aktif; fenerSahne(Y, [], 2500); R.kovalama_baslar = s && Dunya.aktif.id === 'fener_kovala'; }
  /* gerçek girdiyle koşu: akilli sipere girip bekler; kor hiç durmaz */
  const kos = (tip, yardim = []) => { Game.save.hikaye && delete Game.save.hikaye; const o = koy('fener_kovala', 5); Y.temizle(); for (const y of yardim) Anlati.olay(y); Kovala.kur(Dunya, o); Dunya.merhem = 3; Anlati.h.yagSise = 1; let t = 0, enSol = 0;
    for (; t < 60 * 150 && !Anlati.oldu('kovalama_bitti'); t++) { const p = Dunya.p, [f] = Kovala.faz(), x = p.x + 5; const onde = Kovala.siperler(o).find(s => x < s.x1); let dur = false;
      if (tip === 'akilli') { const ic = Kovala.siperde(Dunya); const kalan = f === 'karanlik' ? FENER_AYAR.huzme.karanlik - Kovala.t : 0; const sonraki = Kovala.siperler(o).find(s => s.x0 > x); dur = ic && onde && x > onde.x1 - 24 && (f !== 'karanlik' || sonraki && (sonraki.x0 - x) / 1.2 > kalan + FENER_AYAR.huzme.isaret); }
      const on = Math.floor((p.x + p.w + 6) / TS), engel = o.solid(on, Math.floor((p.y + p.h - 4) / TS)), cukur = p.onGround && !o.solid(on, 13) && o.tile(on, 13) !== '='; kare(1, dur ? {} : { sag: true, zipla: (engel || cukur) && p.onGround || p.suda && t % 10 === 0 || !p.onGround && p.vy > 1.5 && t % 3 === 0 && (engel || !o.solid(Math.floor((p.x + 5) / TS), 13)), ziplaBasili: p.vy < 0 || !!p.suda }); if (p.olu) break; enSol = Math.max(enSol, p.x); }
    return { bitti: Anlati.oldu('kovalama_bitti'), kez: Kovala.kez, sure: Math.round(t / 6) / 10, merhem: Dunya.merhem, x: Math.round(Dunya.p.x / TS), f: Kovala.faz()[0] }; };
  const a = kos('akilli'), b = kos('kor'), c = kos('kor', ['yardim_esref_kovala', 'yardim_mete', 'yardim_eftu_kovala']); window.__kovala = { a, b, c };
  R.huzmeden_kacilabilir = a.bitti && a.kez === 0; dbg('huzmeden_kacilabilir', JSON.stringify(a)); R.yakalanan_kaybeder_ama_surer = b.bitti && b.kez >= 2 && b.merhem < 3; dbg('yakalanan_kaybeder_ama_surer', JSON.stringify(b)); R.yardimlar_ise_yarar = c.bitti && c.kez < b.kez && c.sure <= b.sure; dbg('yardimlar_ise_yarar', JSON.stringify(c)); R.kovalama_suresi = a.sure >= 35 && a.sure <= 110; dbg('kovalama_suresi', a.sure);
  // son: iki hâl; kamyonete çıkar, defter kanıt olur; Gece gider
  { const o = koy('fener_kovala', 149); Kovala.kur(Dunya, o); Kovala.son(Dunya); fenerSahne(Y, [], 3000); R.gece_kacar_defter_kalir = Anlati.oldu('gece_gitti') && !!Anlati.h.kanit.gece_defteri && Dunya.aktif.id === 'fener_yol'; }
  { const o = koy('fener_kovala', 149); Anlati.olay('fener_tarikatta'); Anlati.olay('gece_esir'); Kovala.kur(Dunya, o); Kovala.son(Dunya); fenerSahne(Y, [], 3000); R.tarikat_hali = !Anlati.oldu('gece_gitti') && !!Anlati.h.kanit.gece_defteri && Dunya.aktif.id === 'fener_yol'; }
});
window.fenerAclikTests = () => fenerKorumali((Y) => { const { R, koy } = Y, SAT = {};
  /* dönüşü oyna: kurulum olayları/seçimleri, köyün yağı ve ekmeği, parça kararı */
  const oyna = (ad, { sec = [], ol = [], yag = 0, ekmek = 0, parca = 'Bende' }) => {
    Game.save.fate = { goko: 'ekip', eftu: 'ekip', mete: ol.includes('ihanet_mete') ? 'rakip' : 'ekip', esref: 'ekip' }; Game.save.fac = { saray: 0, tarikat: 0, bekciler: 0, meclis: 0, iyeler: 0 }; Game.save.rupt = { eftu: 30, mete: 30, esref: 30 }; delete Game.save.hikaye; Game.save.shards = { p1: 'meclis', p2: 'meclis', p3: 'oyuncu', p4: 'yok' };
    koy('fener_yol', 36); Y.temizle(); for (const [a, b] of sec) Anlati.secim(a, b, 'x'); for (const o of ['muhtar_bitti', 'kovalama_bitti', 'perde3_donus', ...ol]) Anlati.olay(o); Object.assign(Dunya.d.state.koy, { yag, ekmek, pencere: 3 });
    const f0 = Ekonomi.fiyat('tolga', 'yagSise'); Fener.sur(Dunya, 'koy'); let L = []; for (let i = 0; i < 4 && !Anlati.oldu('perde3_koy'); i++) { for (let j = 0; j < 20 && !Sahne.aktif; j++) Dunya.adim({ ...Y.BOS }); L = L.concat(fenerSahne(Y, [parca], 9000)); }
    const o = k => Anlati.oldu(k); SAT[ad] = L; return { hal: Aclik.hal, bitti: o('perde3_koy'), sakine: o('sakine_oldu'), anne: o('anneanne_oldu'), hatice: o('hatice_yitti'), kova: o('kova_oldu'), kovaDurum: Kisi.durumu('kova'), pen: Aclik.pencere(), fk: Ekonomi.fiyat('tolga', 'yagSise') / f0, afis: Dunya.afis && Dunya.afis.ad, p3: Game.save.shards.p3, rupt: Game.save.rupt.mete, tolga: (Kisi.yer('tolga') || {}).oda, mumcu: (Kisi.yer('mumcu') || {}).oda, gorev: !!(Anlati.h.gorev.fener && Anlati.h.gorev.fener.bitti), metin: L.join(' ') }; };
  const tok = oyna('tok', { sec: [['yag_deposu', 'koy']], ol: ['koy_doydu'], yag: 6 }), kit = oyna('kit', { sec: [['yag_deposu', 'yari']], yag: 3, ekmek: 0, parca: 'Meclis' }), ac = oyna('ac', { sec: [['yag_deposu', 'kendi']] }), acT = oyna('acT', { sec: [['yag_deposu', 'bekciler']], parca: 'Tarikat' }), acS = oyna('acS', { sec: [['yag_deposu', 'pazarlik']], yag: 1, parca: 'Saray' }), tar = oyna('tar', { sec: [['yag_deposu', 'kendi'], ['mete_alay', 'soz']], ol: ['ihanet_mete', 'mete_yuzyuze', 'fener_tarikatta', 'gece_esir'], parca: 'Fenerde' });
  R.hepsi_biter = [tok, kit, ac, acT, acS, tar].every(x => x.bitti); if (!R.hepsi_biter) R['dbg_' + [tok, kit, ac, acT, acS, tar].map(x => x.hal + x.bitti).join('_')] = true;
  R.dort_hal = tok.hal === 'tok' && kit.hal === 'kit' && ac.hal === 'ac' && tar.hal === 'tarikat';
  R.kim_yasar = !tok.sakine && !tok.anne && !tok.hatice && !tok.kova && kit.sakine && !kit.anne && !kit.kova && ac.sakine && ac.anne && ac.hatice && ac.kova && ac.kovaDurum === 'olu';
  R.parca_kovayi_kurtarir = !acT.kova && !acS.kova && acT.kovaDurum === 'koyde' && acT.p3 === 'tarikat' && acS.p3 === 'saray'; R.parca_karari = tok.p3 === 'oyuncu' && kit.p3 === 'meclis' && tar.p3 !== 'oyuncu' && tok.gorev && kit.gorev && ac.gorev; if (!R.parca_karari) R['dbg_p3_' + [tok, kit, ac, tar].map(x => x.p3 + x.gorev).join('_')] = true;
  R.koy_degisir = ac.pen === 1 && kit.pen === 4 && tok.pen === 99; R.dukkan_degisir = ac.fk > 2 && kit.fk > 1.4 && tok.fk < 1 && ac.tolga === 'koy_meydan' && tar.mumcu === 'koy_meydan'; if (!R.dukkan_degisir) R['dbg_dk_' + [ac.fk, kit.fk, tok.fk, ac.tolga, tar.mumcu].join('_')] = true;
  R.mete_sarsilir = ac.rupt > tok.rupt + 10; R.tarikat_unutturur = /Kimin\?/.test(tar.metin) && !/Mete:/.test(tar.metin); R.kapanislar_ayri = new Set([tok, kit, ac, acT, tar].map(x => x.afis)).size === 5;
  R.cocuklar_yasar = ['merve'].every(k => Kisi.durumu(k) !== 'olu') && !['tok', 'kit', 'ac', 'acT', 'acS', 'tar'].some(k => /(Merve|Ece) (öldü|ölmüş)/.test(SAT[k].join(' ')));
  R.satirlar_kisa = Object.values(SAT).flat().every(s => s.length <= 200); if (!R.satirlar_kisa) R['dbg_uzun_' + Object.values(SAT).flat().filter(s => s.length > 200)[0]] = true; window.__aclikSatir = SAT;
});
