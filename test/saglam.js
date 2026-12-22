// Sağlamlaştırma turu testleri (2. perdeyi sağlamlaştırma + 5.3). Yayına girmez. Sahte kayıt deposu; gerçek localStorage'a dokunmaz.
// Bölüm 1 (hatalar): kesik izi, seri sayacı, harita açıklaması, index.html tonu, zaman çizelgesi.
window.saglamTests = function () {
  const R = {}, asilStore = Kayit.store, asilSave = Game.save;
  const m = new Map(); Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  try {
    Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur();

    /* ---- 1a: kesik izi vuruş anında en güçlü, sonra söner; silaha özgü ---- */
    const tuval = document.createElement('canvas'); tuval.width = 160; tuval.height = 120; const g = tuval.getContext('2d');
    const kaplama = (ad, yas) => {                       // izin o yaştaki toplam opaklığı (piksel × alfa)
      const T = SALDIRI[ad], akt = Math.max(2, Math.min(10, T.akt || 4)), t0 = akt + 9;
      const e = { tur: 'yay', ad, t: t0 - yas, t0, akt, face: 1, kombo: 0, gx: 60, gy: 40 };
      g.clearRect(0, 0, 160, 120); Savas.yayCiz(g, e, 0, 0, null);
      const d = g.getImageData(0, 0, 160, 120).data; let s = 0; for (let i = 3; i < d.length; i += 4) s += d[i]; return s / 255;
    };
    const ilk = kaplama('yan', 0), orta = kaplama('yan', 4), gec = kaplama('yan', 12), son = kaplama('yan', 16);
    R.iz_vurus_aninda_gorunur = ilk > 20;
    R.iz_sonra_soner = orta >= gec && gec > son && son < ilk;
    R.iz_en_guclu_etkin_karelerde = Math.max(ilk, orta) > gec * 1.3;
    R.iz_balta_kazmadan_dolgun = kaplama('balta1', 3) > kaplama('kazma1', 2) * 1.5;
    R.iz_mizrak_duz_serit = kaplama('mizrak1', 1) > 15;
    R.iz_her_silahta_var = ['yan', 'balta1', 'kazma1', 'mizrak1', 'dipcik', 'mesale', 'hava', 'hancer', 'balyoz'].every(a => kaplama(a, 1) > 5);
    // oyuncuyla birlikte yürür
    { const o = Dunya.testBaslat('kamp', { sifirla: true }); Savas.izEkle(Dunya, 'yan', 1, 0); const e = Savas.efekt[Savas.efekt.length - 1], gx0 = e.gx;
      Dunya.p.x += 12; Savas.yayCiz(g, e, 0, 0, Dunya); R.iz_oyuncuyu_izler = Math.abs(e.gx - gx0 - 12) < 0.01; Savas.efekt = []; }

    /* ---- 1b: seri sayacı ---- */
    Dunya.testBaslat('kamp', { sifirla: true }); Savas.seri = 5; Savas.seriT = Dunya.t; Dunya.baslat(false, true);
    R.seri_baslatta_sifirlanir = Savas.seri === 0 && Savas.seriT == null;
    Savas.seri = 4; Savas.seriT = Dunya.t; Sahne.baslat([{ bekle: 50 }]); R.seri_ara_sahnede_cizilmez = Savas.sessizAn(Dunya) === true; Sahne.sifirla();
    Dunya.yazi = { metin: 'a', gos: 1, kim: 'not' }; R.seri_konusmada_cizilmez = Savas.sessizAn(Dunya) === true; Dunya.yazi = null;
    R.seri_oyunda_cizilir = Savas.sessizAn(Dunya) === false; Savas.seri = 0;

    /* ---- 1c: harita açıklaması ekrana sığar ---- */
    { const c = document.createElement('canvas').getContext('2d'); c.canvas.width = 640; c.canvas.height = 360; Dunya.testHarita(); Dunya.haritaCiz(c); Dunya.harita = false;
      const L = Dunya.haritaSatir || []; c.font = `600 12px ${FONT}`;
      R.harita_aciklamasi_sigar = L.length >= 1 && L.every(s => c.measureText(s).width <= 620); }

    /* ---- 1d: index.html yeni tonda ---- */
    { const meta = document.querySelector('meta[name="claude:search"]').content, tus = document.querySelector('.keys').textContent, css = [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join(' '); } catch { return ''; } }).join(' ');
      R.index_komik_yok = !/komik|avokado|terlik|su tabancası|tatlı/i.test(meta);
      R.index_v_tusu_var = /V karşıla/.test(tus);
      R.index_eski_renk_yok = !/#1d1638|#4b3a86|#ff8fae|#ffd23f|#e8584f|#4fb3ff|rgb\(75, 58, 134\)|rgb\(255, 143, 174\)/i.test(css);
      R.kayit_ekrani_prototip_yok = !/prototip/.test(YuvaEkrani.draw.toString()); }

    /* ---- 1e: zaman çizelgesi (docs/ZAMAN_CIZELGESI.md) ---- */
    { const topla = (o, out = [], gor = new Set()) => { if (typeof o === 'string') { out.push(o); return out; } if (typeof o === 'function') { out.push(o.toString()); return out; }
        if (!o || typeof o !== 'object' || gor.has(o)) return out; gor.add(o); for (const v of Object.values(o)) topla(v, out, gor); return out; };
      const metin = topla([ORMAN, HIKAYE_VERI, KISI_VERI, typeof MagaraKisi === 'object' ? MagaraKisi : null, typeof DumanSon === 'object' ? DumanSon : null, typeof GorevEk === 'object' ? GorevEk : null,
        typeof MAGARA_VERI === 'object' ? MAGARA_VERI : null, typeof Magara === 'object' ? Magara : null, typeof Dilim === 'object' ? Dilim : null]).join('\n');
      R.zaman_metin_taranir = metin.length > 50000;
      R.zaman_kenan_on_yil_yok = !/Kenan[^\n]{0,160}\bon yıl|\bon yıl[^\n]{0,80}Kenan|On yıl\. Yukarıda/i.test(metin);
      R.zaman_merve_kenani_tanimaz = !/Merve onu ilk gördüğünde tanımadı/.test(metin) && /Merve onu hiç görmemişti/.test(metin);
      R.zaman_kenan_cizimi_kuyudan = /Kuyudan kâğıtlar düşerdi/.test(metin) && !/dört çöp adam ve kasklı bir baba/.test(metin);
      R.zaman_melisa_mektubu_dokuz_yil = /dokuz yıldır görmedim/.test(metin) && /Tutuldu/.test(metin);
      R.zaman_elif_annesi_sonradan = !/Adını annesinin yanına kazıdım/.test(metin);
      R.zaman_cocuk_yaslari = /Sekiz yaşında/.test(metin) && /Ece, on dört yaşında/.test(metin); }

    /* ---- 2a: sarsılma, vuruş parlaması ve uyarı çizimi örtmez ---- */
    { Dunya.testBaslat('kamp', { sifirla: true }); const e = new Dusman('oduncu', 'kamp', 18, 10, 'sars'); e.fark = 2; e.durumAyarla('kovala'); Dunya.varliklar.push(e);
      const x0 = e.x, r = e.vurul(1, { denge: 1, yon: 1, itme: 1, agirlik: 'hafif' });
      R.ilk_vurusta_sarsilir = r === 'vurdu' && e.sarsT > 0 && Math.abs(e.itme) >= 0.9;
      const renkSay = (hazirla) => { const c = document.createElement('canvas'); c.width = 60; c.height = 60; const g = c.getContext('2d'); hazirla(); const R0 = e.R; e.x = 20 - R0.x * TS; e.y = 14 - R0.y * TS; e.draw(g, Dunya, 0, 0);
        const d = g.getImageData(0, 0, 60, 60).data, S = new Set(); let kirmizi = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { S.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); if (d[i] > 180 && d[i + 1] < 110) kirmizi++; } return { n: S.size, kirmizi }; };
      const normal = renkSay(() => { e.durumAyarla('kovala'); e.parla = 0; e.sarsT = 0; });
      const vurus = renkSay(() => { e.parla = 6; e.sarsT = 9; });
      const uyari = renkSay(() => { e.parla = 0; e.sarsT = 0; e.durumAyarla('uyari'); e.dt = e.T.saldiri.uyari - 3; });
      R.vurus_parlamasi_cizimi_ortmez = vurus.n >= Math.min(6, normal.n - 1);
      R.uyari_kenar_isigi_cizim_gorunur = uyari.kirmizi > 20 && uyari.n >= normal.n;
      R.uyari_parilti_buyur = (() => { e.durumAyarla('uyari'); e.dt = 1; const k1 = e.kenarSiddet(); e.dt = e.T.saldiri.uyari - 8; return e.kenarSiddet() > k1 && e.uyariKalan() === 8; })(); }

    /* ---- 3a: fener bir bas yanar, bir daha bas söner; dolu fener 2-3 dk ---- */
    { Dunya.testBaslat('kamp', { sifirla: true }); Dunya.d.esya.fener = true; Dunya.d.yuvalar = ['fener', null]; Dunya.d.yag = YAG_MAX;
      const B = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
      Dunya.adim({ ...B, arac1: true, arac1Basili: true }); for (let i = 0; i < 30; i++) Dunya.adim({ ...B }); const yandi = Dunya.fenerYanik;
      Dunya.adim({ ...B, arac1: true, arac1Basili: true }); Dunya.adim({ ...B });
      R.fener_bas_yanar_bas_soner = yandi && !Dunya.fenerYanik;
      R.fener_dolu_2_3_dk = YAG_MAX / YAG_HIZ / 3600 >= 2 && YAG_MAX / YAG_HIZ / 3600 <= 3; }

    /* ---- 3d: mağaranın mekanikleri ve odaları ---- */
    { const B = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
      const kare = (n, g = {}) => { for (let i = 0; i < n; i++) { Dunya.adim({ ...B, ...g }); Dunya.yazi = null; Dunya.kuyruk = []; } };
      const git = (id, tx, ty) => { const o = Dunya.testBaslat(id, { sifirla: true }); Anlati.olay('dilim_bitti'); Dunya.yerlestir(o, tx * TS + 3, ty * TS - 30); Sahne.sifirla(); Dunya.yazi = null; return o; };
      // çöken zemin
      { const o = git('magara_damla', 16, 14); kare(4); const once = o.tile(16, 14); kare(40); R.coken_zemin_coker = once === '#' && o.tile(16, 14) === '.'; }
      // vagon barikatı kırar
      { const o = git('magara_ray', 6, 12); kare(2); const V = Dunya.varliklar.find(v => v instanceof Vagon); const kapali = o.tile(37, 11) === '#';
        if (V) { V.vurul(1, { yon: 1 }); kare(200); } R.vagon_barikati_kirar = !!V && kapali && o.tile(37, 11) === '.'; }
      // ışık kristalleri kristal duvarı açar
      { const o = git('magara_kristal', 4, 16); Dunya.d.esya.fener = true; Dunya.d.yag = 100; const K = o.nesneler.filter(n => n.tip === 'ı');
        for (const n of K) { Dunya.yerlestir(o, n.x - 5, n.y - 30); kare(3, { fener: true }); } R.isik_kristalleri_duvari_acar = K.length === 3 && Dunya.kapiAcik('magara_kristal_Q'); }
      // asansör: takoz, sonra yukarı
      { const o = git('magara_asansor', 14, 14); const n = o.nesneler.find(x => x.tip === 'ü'); MagaraMekanik.etkiles(Dunya, o, n); const y0 = Dunya.p.y; MagaraMekanik.etkiles(Dunya, o, n); kare(200);
        R.asansor_calisir = !!n && Dunya.d.state.asansorAcik && Dunya.p.y < y0 - 100 && !Dunya.p.kilit; }
      // sessiz göl: ses sarkıtı düşürür; sessiz yürüyüş düşürmez
      { const o = git('magara_gol', 11, 14); kare(2); const S = MagaraMekanik.sarkitlar; kare(60, { sag: true, asagi: true }); const sessiz = S && S.every(k => k.dur === 'tavan');
        Dunya.gurultu({ gx: S[2].x, gy: S[2].y + 100 }, 80); kare(60); R.sessiz_gol_sese_duser = sessiz && S[2].dur !== 'tavan'; }
      // garnizon alarmı takviye getirir
      { const o = git('magara_garnizon', 8, 13); Dunya.testDusmansiz = false; Dunya.dusmanKur(o); const M = Dunya.varliklar.find(v => v instanceof Dusman && v.tur === 'muhafiz'); const n0 = Dunya.varliklar.filter(v => v instanceof Dusman).length;
        if (M) { M.fark = 0; M.farkEt(Dunya); } kare(160); R.garnizon_alarmi_takviye = !!M && Dunya.varliklar.filter(v => v instanceof Dusman).length >= n0 + 2; }
      // hiçbir ana oda düz zeminli kutu değil: zemin yüksekliği en az iki farklı değer
      { const duz = Object.values(Dunya.odalar).filter(r => r.magara && r.id !== 'magara_mezar').filter(r => { const Z = new Set(); for (let tx = 3; tx < r.w - 3; tx++) { for (let y = Math.max(1, r.h - 8); y < r.h; y++) if (r.ham(tx, y) === '#' || r.ham(tx, y) === '^') { Z.add(y); break; } } return Z.size < 2; }).map(r => r.id);
        R.magara_duz_oda_yok = duz.length === 0 || (R['duz_' + duz.join('_')] = true, false); } }
  } catch (x) { R.hata = x.message + ' ' + (x.stack || '').split('\n')[1]; }
  finally { Kayit.store = asilStore; Game.save = asilSave; Sahne.sifirla(); Dunya.yazi = null; }
  return R;
};
