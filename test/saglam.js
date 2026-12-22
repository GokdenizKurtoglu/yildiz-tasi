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

    /* ---- 3e: toplu mezar: fener ilerledikçe otuz eşya ve ad ---- */
    { const o = Dunya.testBaslat('magara_mezar', { sifirla: true }); Anlati.olay('dilim_bitti'); Dunya.d.esya.fener = true; Dunya.d.yag = 100;
      const B = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: true, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
      Dunya.yerlestir(o, 1 * TS + 3, 13 * TS - 30); let ara = 0;
      for (let i = 0; i < 2600; i++) { Dunya.adim({ ...B, sag: i < 1500 && i % 60 < 16, sol: i >= 1600 && i % 60 < 16, zipla: i % 90 === 0, ziplaBasili: i % 90 < 20 }); Dunya.yazi = null; Sahne.sifirla(); if (i === 300) ara = MagaraMezar.sayi(Dunya); }
      R.mezar_isikla_belirir = ara > 3 && ara < 30;
      R.mezar_otuz_ad_kanit = MagaraMezar.sayi(Dunya) === 30 && !!Anlati.h.kanit.toplu_mezar && ['bekci_rasim', 'bekci_nazli', 'bekci_omer'].every(a => Dunya.d.adlar.includes(a));
      R.mezar_vahset_yok = !Dunya.odalar.magara_mezar.dekor.some(e => e[0] === 'kemik'); }

    /* ---- 3f: seçilirlik ölçütü: fenersiz ekranda oyuncu, düşmanlar ve zemin arka plandan ayrılır (parlaklık farkı) ---- */
    { const B = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
      const c = document.getElementById('game'), g = c.getContext('2d', { willReadFrequently: true }), kotu = [];
      const lum = (x, y, r = 2) => { x = Math.round(x); y = Math.round(y); if (x < r || y < r || x >= 640 - r || y >= 360 - r) return null; const d = g.getImageData(x - r, y - r, r * 2 + 1, r * 2 + 1).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; return s / (d.length / 4); };
      // [oda, gelgit (0 alçak, 1 yüksek), oyuncu suyun altında mı]; Fener Burnu'nda (5a) her oda iki gelgitle ve su altında da ölçülür
      const HAL = Object.keys(Dunya.odalar).filter(k => Dunya.odalar[k].magara && k !== 'magara_duman').map(k => [k, 0, false]);
      for (const k of Object.keys(Dunya.odalar)) { const q = Dunya.odalar[k]; if (!q.fener || q.gizli) continue; HAL.push([k, 0, false], [k, 1, false]); if (q.su) HAL.push([k, 1, true]); }
      const renksiz = [], disKaranlik = [], imza = {}, rupt0 = { ...(Game.save.rupt || {}) };
      for (const [id, gel, sualti] of HAL) {
        const o = Dunya.testBaslat(id, { sifirla: true, dusman: true }); Anlati.olay('dilim_bitti');
        if (o.fener) { Anlati.olay('perde3_basladi'); Dunya.d.esya.dalgic = true; Dunya.d.state.gelgit = gel ? FENER_AYAR.gelgit.alcak + FENER_AYAR.gelgit.yukselis + 5 : 5; Dunya.d.state.gelgitTut = 9999; Fener.parlak = 0; Fener.simsekT = 9999; }
        let tx = Math.floor(o.w / 2), ty = -1; for (let d = 0; d < o.w / 2 && ty < 0; d++) for (const cx of [tx + d, tx - d]) { for (let y = 2; y < o.h - 1; y++) if ((o.tile(cx, y) === '#' || o.fener && o.tile(cx, y) === '=') && o.tile(cx, y - 1) === '.' && o.tile(cx, y - 2) === '.') { tx = cx; ty = y; break; } if (ty >= 0) break; }
        if (sualti) { const yz = Fener.yuzey(Dunya, o) / TS; let b = -1; for (let y = o.h - 2; y > yz + 3 && b < 0; y--) for (let d = 0; d < o.w / 2 && b < 0; d++) for (const cx of [Math.floor(o.w / 2) + d, Math.floor(o.w / 2) - d]) if (o.tile(cx, y) === '#' && o.tile(cx, y - 1) === '.' && o.tile(cx, y - 2) === '.' && Fener.suIcinde(Dunya, o, cx * TS + 8, (y - 3) * TS)) { tx = cx; ty = y; b = y; break; } if (b < 0) continue; }
        Dunya.yerlestir(o, tx * TS + 3, ty * TS - 30); Sahne.sifirla(); for (let k = 0; k < 30; k++) { Dunya.adim({ ...B }); Dunya.yazi = null; Sahne.sifirla(); } Dunya.yazi = null; Dunya.afis.t = 0; Game.d_dunya();
        const kx = Dunya.kgx, ky = Dunya.kgy, S = (gx, gy) => [(gx - kx) * 2, (gy - ky) * 2], m = Savas.oyuncuMerkez(Dunya);
        // tuval iç çözünürlüğü 640x360'ın katı olabilir (getImageData dönüşümü yok sayar)
        const sc = c.width / 640, kutu = (x, y, w, h) => { if (x < 0 || y < 0 || x + w > 640 || y + h > 360) return null; const d = g.getImageData(Math.round(x * sc), Math.round(y * sc), Math.round(w * sc), Math.round(h * sc)).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; return s / (d.length / 4); };
        const fark = (a, b) => a == null || b == null ? 99 : Math.abs(a - b);
        const al = (x, y, w, h) => { if (x < 0 || y < 0 || x + w > 640 || y + h > 360) return null; return g.getImageData(Math.round(x * sc), Math.round(y * sc), Math.round(w * sc), Math.round(h * sc)).data; };
        const etki = (x, y, w, h, gizle, goster) => { const a = al(x, y, w, h); gizle(); Game.d_dunya(); const b = al(x, y, w, h); goster(); Game.d_dunya(); if (!a || !b) return 99;   // varlık çizilince bölge ne kadar değişiyor
          let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4) / 3; };
        { const [x, y] = S(m.gx - 6, m.gy); const v = etki(x, y, 24, 60, () => { Dunya.p.olu = 4; }, () => { Dunya.p.olu = 0; }); if (v < 8) kotu.push(id + (sualti ? ':su' : '') + ':oyuncu' + Math.round(v));
          // Göko kendi renkleriyle görünür (S-29): tek renk silüet değil; ten ve kehribar sıcak pikselleri ve en az 8 ayrı renk
          const p1 = al(x, y, 24, 60); if (p1) { const renk = new Set(); let sicak = 0; for (let i = 0; i < p1.length; i += 4) { renk.add((p1[i] >> 4) + ',' + (p1[i + 1] >> 4) + ',' + (p1[i + 2] >> 4)); if (p1[i] - p1[i + 2] > 18) sicak++; } if (renk.size < 8 || sicak / (p1.length / 4) < 0.04) renksiz.push(id + (sualti ? ':su' : '') + renk.size + '/' + (sicak / (p1.length / 4)).toFixed(2)); } }
        if (o.fener && !sualti && gel === 0) { const hepsi = al(0, 100, 640, 250); let L = 0, mavi = 0; const kucuk = []; for (let i = 0; i < hepsi.length; i += 4) { const l = 0.3 * hepsi[i] + 0.59 * hepsi[i + 1] + 0.11 * hepsi[i + 2]; L += l; mavi += hepsi[i + 2] - hepsi[i]; } const n = hepsi.length / 4;
          for (let q = 0; q < 64; q++) { const i = (Math.floor((q >> 3) * 31 + 12) * Math.round(640 * sc) + Math.floor((q & 7) * 80 + 30)) * 4; kucuk.push(hepsi[i] || 0, hepsi[i + 1] || 0, hepsi[i + 2] || 0); } imza[id] = kucuk;
          if (!o.ic && (L / n < 42 || id !== 'fener_kule_dip' && mavi / n < 6)) disKaranlik.push(id + ':' + Math.round(L / n) + '/' + Math.round(mavi / n)); }
        if (!sualti && !o.nesneler.some(n => n.tip === '^') && o.ham(tx, ty - 1) !== '^') { const [x, y] = S(m.gx - 20, (o.y + ty) * TS); const a = kutu(x, y, 80, 4), b = kutu(x, y - 24, 80, 4); if (fark(a, b) < 3) kotu.push(id + (gel ? ':yuksek' : '') + ':zemin' + Math.round(fark(a, b))); }
        for (const e of Dunya.varliklar.slice()) { if (!(e instanceof Dusman) || !e.canli || e.oda !== id || ['gizli', 'uyku', 'tavan'].includes(e.durum)) continue; const k = e.kutu(Dunya), [x, y] = S(k.x0, k.y0), w = (k.x1 - k.x0) * 2, h = (k.y1 - k.y0) * 2;
          if (x < 10 || x + w > 630 || y < 10 || y + h > 350 || x < 170 && y < 100 || x > 470 && y < 120) continue; const v = etki(x, y, w, h, () => { Dunya.varliklar = Dunya.varliklar.filter(q => q !== e); }, () => { Dunya.varliklar.push(e); }); if (v < 8) kotu.push(id + ':' + e.tur + Math.round(v)); } }
      Object.assign(Game.save.rupt || {}, rupt0);                              // odalara girmek perde başı baskılarını biriktirdi: sonraki testleri etkilemesin
      const kM = kotu.filter(k => !/^(fener|batik)_/.test(k)), kF = kotu.filter(k => /^(fener|batik)_/.test(k));
      R.magara_secilirlik = kM.length === 0 || (R['secilmez_' + kM.slice(0, 6).join('_')] = true, false);
      R.fener_secilirlik = kF.length === 0 || (R['secilmez_' + kF.slice(0, 8).join('_')] = true, false);
      R.goko_kendi_renkleriyle = renksiz.length === 0 || (R['renksiz_' + renksiz.slice(0, 8).join('_')] = true, false);
      R.fener_acik_hava_aydinlik_mavi = disKaranlik.length === 0 || (R['karanlik_' + disKaranlik.join('_')] = true, false);
      // odalar birbirinden ayrılır: her oda çiftinin örneklenmiş görüntüsü yeterince farklı; her iç mekânın kendi arka planı ve en az bir ışığı var
      const I = Object.keys(imza), ayni = []; for (let i = 0; i < I.length; i++) for (let j = i + 1; j < I.length; j++) { const a = imza[I[i]], b = imza[I[j]]; let t = 0; for (let k = 0; k < a.length; k++) t += Math.abs(a[k] - b[k]); if (t / a.length < 8) ayni.push(I[i] + '=' + I[j] + Math.round(t / a.length)); }
      R.fener_odalar_ayrilir = I.length >= 14 && ayni.length === 0 || (R['ayni_' + ayni.slice(0, 5).join('_')] = true, false);
      const icler = Object.values(Dunya.odalar).filter(q => q.fener && !q.gizli && q.ic); R.fener_ic_kimlik_tek = new Set(icler.map(q => q.kimlik && q.kimlik.fener)).size === icler.length && icler.every(q => q.dekor.some(e => ['kandil', 'mesale', 'bio', 'ocakTas', 'isikSutun', 'ay', 'lamba'].includes(e[0]))); }

    /* ---- 4a: 2. perdede her arkadaşla en az iki kamp konuşması ve olaya bağlı telsiz; önceki cevaba göre değişen ---- */
    { const H = HIKAYE_VERI.tepki, p2 = x => (x.gerek || []).includes('olay:perde2_basladi') || /^p2t?_/.test(x.id);
      const kamp = k => new Set(H.filter(x => x.kanal === 'kamp' && x.kim === k && p2(x)).map(x => x.grup || x.id)).size;
      R.p2_kamp_her_arkadas_iki = ['eftu', 'mete', 'esref'].every(k => kamp(k) >= 2);
      R.p2_telsiz_olaya_bagli = H.filter(x => x.kanal === 'telsiz' && /^p2t_/.test(x.id) && /^(olay|oda):/.test(x.tetik)).length >= 10;
      R.p2_onceki_cevap_degistirir = H.some(x => x.id === 'p2_mete_otuz_sor' && x.gerek.includes('secim:mete_fisilti=sor')) && H.some(x => x.id === 'p2_eftu_ece' && x.gerek.includes('secim:eftu_sandik=yuzles'));
      R.p2_satir_sayisi = H.filter(x => p2(x) && ['eftu', 'mete', 'esref'].includes(x.kim || (x.satirlar[0] || [])[0])).reduce((n, x) => n + x.satirlar.length + (x.sor ? x.sor.secenekler.reduce((m, s) => m + (s.satirlar || []).length, 0) : 0), 0) >= 60; }

    { const o = Dunya.testBaslat('magara_kamp', { sifirla: true }); Anlati.olay('dilim_bitti'); Anlati.olay('perde2_basladi'); const k = Dunya.kamp(o);
      R.p2_kamp_oyunda_cikar = !!k && /^p2_/.test(k.K.id); }

    /* ---- 4b: Mete'nin kısa bölümü (Ölülerin Eşiği) ---- */
    { const bos = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
      const kare = (n, g = {}) => { for (let i = 0; i < n; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); Dunya.adim({ ...bos, ...g }); } };
      const o = Dunya.testBaslat('magara_tosun', { sifirla: true }); Anlati.olay('dilim_bitti'); Anlati.olay('perde2_basladi'); Anlati.olay('tosun_anlatti');
      const r0 = Game.save.rupt.mete || 0; for (let i = 0; i < 1500 && !Dunya.kisa; i++) kare(1); kare(60); const basladi = Dunya.kisa && Dunya.kisa.id === 'mete_esik' && Dunya.p.kim === 'mete' && Dunya.aktif.id === 'magara_mete_esik';
      Dunya.yerlestir(Dunya.aktif, 34 * TS, 12 * TS - 30); Dunya.p.kim = 'mete'; kare(120); const soru = !!Secenek.aktif;
      if (soru) { const i = Secenek.aktif.L.findIndex(x => /^Sustur/.test(x.metin)); Secenek.sec(i); } kare(300);
      R.mete_esik_baslar = !!basladi;
      R.mete_esik_karar_tarikata_yaklastirir = soru && Anlati.kosul('secim:mete_esik=sustur') && (Game.save.rupt.mete || 0) >= r0 + 10; if (!R.mete_esik_karar_tarikata_yaklastirir) R['mete_ayrinti_' + [soru, r0, Game.save.rupt.mete, Dunya.kisa && Dunya.kisa.id, Dunya.p.x | 0, !!Dunya.yazi, !!Sahne.aktif].join('_')] = true;
      const X = Dunya.aktif.nesneler.find(n => n.tip === 'X'); if (X) { Dunya.kisaBitir(); kare(200); }
      R.mete_esik_gokoya_doner = !Dunya.kisa && Dunya.p.kim === 'goko' && Dunya.d.state.gorulen.mete_esik === true;
      R.mete_esik_goko_sezer = HIKAYE_VERI.tepki.some(x => x.id === 'p2_mete_mum' && x.gerek.includes('secim:mete_esik=sustur')); }

    /* ---- 4c: ihanet sistemi gerçek oyunda: 2. perde başında baskı, Duman kararı Göko'nun penceresi ---- */
    { Dunya.testBaslat('kok_yolu', { sifirla: true }); Anlati.olay('dilim_bitti'); const o = Dunya.odalar.magara_kuyu; Dunya.yerlestir(o, 10 * TS, 10 * TS); Dunya.odayaGir(o); Sahne.sifirla(); Dunya.yazi = null;
      R.perde2_baski_islenir = Anlati.oldu('perde_2') && Anlati.h.perde === 2;
      Dunya.testBaslat('magara_duman', { sifirla: true }); Anlati.olay('duman_tanisti'); const B = DumanSon.bossKur(Dunya, Dunya.aktif); Anlati.h.kanit.a = true; Anlati.h.kanit.b = true;
      DumanSon.sonuc(Dunya, B, 'meclis'); Sahne.sifirla(); Dunya.yazi = null;
      R.duman_karari_pencere = Anlati.kosul('secim:ayartma_goko_duman=ret') && Anlati.oldu('goko_adalet'); }

    /* ---- 4e-4f: parçanın kimde kalacağı gerçek bir seçim; taşımanın ağırlığı ---- */
    { const bos = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
      const bekle = () => { for (let i = 0; i < 2500 && !Secenek.aktif; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); Dunya.adim({ ...bos }); } return Secenek.aktif; };
      const dene = (yol, p1) => { Dunya.testBaslat('magara_duman', { sifirla: true }); Anlati.olay('dilim_bitti'); Anlati.olay('duman_tanisti'); if (p1) Game.save.shards.p1 = 'oyuncu';
        const B = DumanSon.bossKur(Dunya, Dunya.aktif); DumanSon.sonuc(Dunya, B, 'bagisla'); const S = bekle(); const L = S ? S.L.map(x => x.metin) : [];
        const i = S ? S.L.findIndex(x => x.secim && x.secim[1] === yol) : -1; window.__g0 = Iliski.bag('goko', 'mete').guven; if (i >= 0) Secenek.sec(i); for (let k = 0; k < 400; k++) { if (Dunya.yazi) Dunya.sonrakiYazi(); Dunya.adim({ ...bos }); } return L; };
      const g0 = 40; const L = dene('tut');
      R.parca_karari_alti_yol = L.length === 6;
      R.parca_tut_agirlik = Game.save.shards.p2 === 'oyuncu' && ParcaKarar.canEk() === 1 && Anlati.oldu('parca_tasiyor') && Iliski.bag('goko', 'mete').guven < window.__g0;
      dene('saray'); R.parca_saraya = Game.save.shards.p2 === 'saray' && Itibar.al('saray') > 0;
      dene('yok'); R.parca_yok_et = Game.save.shards.p2 === null && Anlati.oldu('parca_p2_yok');
      dene('meclis', true); const S2 = bekle(); R.orman_parcasi_da_karar = !!S2 && /orman/i.test(S2.soru ? S2.soru[1] : ''); }

    /* ---- 5a: Fener Burnu + Batık Köy iskeleti: oda sayısı, erişim (iki gelgitle), gelgitin yolu değiştirmesi, yüzme, nefes, kamyonet, 3. perde ---- */
    { const bos = { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false };
      const F = Object.values(Dunya.odalar).filter(r => r.fener && !r.gizli);
      R.fener_oda_sayisi = F.length >= 14 && F.length <= 18 && F.filter(r => r.bolgeAdi === 'Batık Köy').length >= 3 && F.every(r => Object.keys(r.notlar).length > 0 && r.dekor.length > 0);
      Dunya.testBaslat('fener_yol', { sifirla: true }); Game.save.world.esya.dalgic = true;
      const Y = Dunya.odalar.fener_yol, bas = [[Y.x + 38, Y.y + 13]], erisim = (k, baslar) => dunyaErisim({ fener: true, su: k, baslar });
      const tek0 = erisim(0, bas), tek1 = erisim(1, bas);
      let dugum = bas, oda = {}; for (let i = 0; i < 4; i++) { const S = erisim(i % 2, dugum); dugum = S.dugum; Object.assign(oda, S.odaDugum); }
      R.fener_hepsi_erisilir = F.every(r => oda[r.id] > 0);
      R.gelgit_yolu_acar = !(tek0.odaDugum.fener_gelgit > 0) && tek1.odaDugum.fener_gelgit > 0;            // yüksek su Gelgit Kulesi'nin çıkıntısına taşır
      // gerçek fizik: derin suda Z basılı yükselir, bırakınca batar; yüzeyden zıplayınca sudan çıkar
      { const o = Dunya.testBaslat('batik_meydan', { sifirla: true }); Anlati.olay('perde3_basladi'); Dunya.d.state.gelgit = 5; Sahne.sifirla(); Dunya.yazi = null;
        Dunya.yerlestir(o, 15 * TS, 11 * TS); const p = Dunya.p, y0 = p.y;
        for (let i = 0; i < 90; i++) Dunya.adim({ ...bos, ziplaBasili: true, zipla: i % 20 === 0 }); const yuk = y0 - p.y;
        const s = Fener.yuzey(Dunya, o); let cikti = false; for (let i = 0; i < 60; i++) { Dunya.adim({ ...bos, zipla: i === 5, ziplaBasili: i < 20 }); if (p.y + p.h < s - 4) cikti = true; }
        R.yuzme_yukselir_cikar = yuk > 3 * TS && cikti; }
      // nefes: Dalgıç Feneri olmadan su altında boğulursun; onunla aynı süre güvende
      { const dene = dalgic => { const o = Dunya.testBaslat('batik_ambar', { sifirla: true }); Anlati.olay('perde3_basladi'); Dunya.d.esya.dalgic = dalgic; Sahne.sifirla(); Dunya.yazi = null;
          Dunya.yerlestir(o, 30 * TS, 2 * TS); Dunya.p.nefes = null; const c0 = Dunya.p.can; for (let i = 0; i < FENER_AYAR.nefes + 60; i++) Dunya.adim({ ...bos }); return Anlati.oldu('bogulma') || Dunya.p.can < c0 || !!Dunya.p.olu; };
        R.nefes_biter_bogulur = dene(false); R.dalgic_nefesi_uzatir = !dene(true); }
      // kamyonet: 2. perde bitmeden yok; bitince Fener Burnu'na götürür, 3. perde başlar (perde başı baskıları), geri getirir
      { const o = Dunya.testBaslat('koy_meydan', { sifirla: true }); Sahne.sifirla(); Dunya.yazi = null; const n = o.nesneler.find(q => q.tip === 'y');
        const once = Dunya.istem(n); Anlati.olay('perde2_koy'); const sonra = Dunya.istem(n); const r0 = Kirilma.ham('mete'); Fener.etkiles(Dunya, o, n);
        const vardi = Dunya.aktif.id === 'fener_yol' && Anlati.oldu('perde3_basladi') && Anlati.h.perde === 3 && Anlati.oldu('perde_3');
        Dunya.yazi = null; Dunya.kuyruk = []; const n2 = Dunya.aktif.nesneler.find(q => q.tip === 'y'); Fener.etkiles(Dunya, Dunya.aktif, n2);
        R.kamyonet_yolculuk = !once && !!sonra && n && vardi && Dunya.aktif.id === 'koy_meydan'; }
      // gelgit döngüsü ve tablosu
      { const o = Dunya.testBaslat('fener_kiyi', { sifirla: true }); Anlati.olay('perde3_basladi'); Sahne.sifirla(); Dunya.yazi = null; Dunya.d.state.gelgit = 0; const s0 = Fener.yuzey(Dunya, o);
        Dunya.d.state.gelgit = FENER_AYAR.gelgit.alcak + FENER_AYAR.gelgit.yukselis + 1; const s1 = Fener.yuzey(Dunya, o);
        const G = Dunya.odalar.fener_gelgit, n = G.nesneler.find(q => q.tip === 'g'); Fener.etkiles(Dunya, G, n);
        R.gelgit_dongusu_tablo = s1 < s0 - 3 * TS && Dunya.d.esya.gelgit && Fener.periyot() / 60 <= 60; }
      // bekleme kısa, dönüş önceden görünür, çark suyu iki yöne de çevirir ve tutar; oyuncu hiçbir hâlde 24 saniyeden uzun beklemez
      { const o = Dunya.testBaslat('fener_gelgit', { sifirla: true }); Anlati.olay('perde3_basladi'); Sahne.sifirla(); Dunya.yazi = null; const n = o.nesneler.find(q => q.tip === 'c'); let enUzun = 0;
        for (let t = 0; t < Fener.periyot(); t += 20) { Dunya.d.state.gelgit = t; const G = Fener.gelgitDurum(Dunya); enUzun = Math.max(enUzun, G.kalan); } R.gelgit_bekleme_kisa = enUzun / 60 <= 24;
        Dunya.d.state.gelgit = 0; const k0 = Fener.gelgitK(Dunya); Fener.etkiles(Dunya, o, n); Dunya.yazi = null; Dunya.kuyruk = []; for (let i = 0; i < 400; i++) { Dunya.adim({ ...bos }); Dunya.yazi = null; } const k1 = Fener.gelgitK(Dunya), tut = Dunya.d.state.gelgitTut > 4000;
        for (let i = 0; i < 1500; i++) { Dunya.adim({ ...bos }); Dunya.yazi = null; } const k2 = Fener.gelgitK(Dunya); Fener.etkiles(Dunya, o, n); Dunya.yazi = null; Dunya.kuyruk = []; for (let i = 0; i < 300; i++) { Dunya.adim({ ...bos }); Dunya.yazi = null; }
        R.gelgit_carki = !!n && k0 === 0 && k1 === 1 && tut && k2 === 1 && Fener.gelgitK(Dunya) === 0; }
    }
  } catch (x) { R.hata = x.message + ' ' + (x.stack || '').split('\n')[1]; }
  finally { Kayit.store = asilStore; Game.save = asilSave; Sahne.sifirla(); Dunya.yazi = null; }
  return R;
};
