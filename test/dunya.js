// Oda tabanlı dünya prototipi testleri (ROADMAP 2.4-2.8'in kaba hâli). Yayına girmez.
// Sahte kayıt deposu kullanır; gerçek localStorage'a dokunmaz.
//
// Erişilebilirlik araması (dunyaErisim): liderin GERÇEK hareket kodundan (Lider) boş bir odada ölçülen zıplama yörüngeleri kaydedilir
// (koşarak/durarak, tek/çift zıplama, süzülme, kenardan düşme; iki yön). Sonra dünyadaki her basılabilir karodan her yörünge
// karo karo yürütülür: gövde bir katı karoya ya da dikene değerse yol kapalı; bir zemine inerse yeni düğüm. Engelli yerde duvara
// sürtünerek ilerleme gibi incelikler hesaba katılmaz (tutucu yaklaşım: "ulaşılır" dediği yer gerçekten ulaşılır, "ulaşılmaz"
// dediği yer bazı ince hareketlerle ulaşılabilir olabilir). Kapıların gerçek kapı olduğunu ayrıca fiziksel ölçülerle doğrularız.
window.dunyaYorungeler = function () {
  if (window.__yorunge) return window.__yorunge;
  const zemin = 40, kenarTx = 60;
  const odaYap = (kenarli) => ({ tile: (tx, ty) => ty >= zemin && (!kenarli || tx <= kenarTx) ? '#' : '.', solid(tx, ty) { return this.tile(tx, ty) === '#'; } });
  const out = [], H = Lider.HIZ;
  const kos = (kenarli, opt) => {
    const oda = odaYap(kenarli), D = { aktif: oda, ses() { }, toz() { } };
    const x0 = kenarli ? kenarTx * TS + 16 - 10 - 0.5 : 100 * TS + 3, y0 = zemin * TS - 30;
    const p = new Lider(x0, y0); p.onGround = true; p.coyote = 6; p.vx = opt.vx0; p.face = 1;
    const yol = [], tut = opt.tut ?? (opt.cift !== null && !opt.suz ? opt.cift + 10 : 999);
    let havada = false;
    for (let f = 0; f < 240; f++) {
      const g = { sag: opt.sag && f < (opt.sagSure ?? 999), sol: false, asagi: false, zipla: false, ziplaBasili: false };
      if (!kenarli && f === 0) g.zipla = true;
      if (opt.cift !== null && f === opt.cift) g.zipla = true;
      g.ziplaBasili = f < tut;
      if (kenarli && opt.cift === null) g.ziplaBasili = false;
      const by = p.y;
      p.update(D, g);
      yol.push([p.x - x0, p.y - y0]);
      if (!p.onGround) havada = true;
      if (p.onGround && havada) break;
      if (p.y - y0 > 1100) break;
    }
    out.push({ ad: JSON.stringify(opt) + (kenarli ? 'k' : ''), kenar: kenarli, yol });
  };
  for (const vx0 of [0, H.yer]) for (const sag of [true, false]) {
    for (const cift of [null, 6, 12, 18, 24]) for (const suz of cift === null ? [true] : [true, false]) kos(false, { vx0, sag, cift, suz });
    for (const tut of [5, 9, 13]) kos(false, { vx0, sag, cift: null, tut });
    for (const tut of [9, 13]) kos(false, { vx0, sag, cift: tut + 4, suz: true, tut: tut + 14 });
  }
  for (const cift of [null, 6, 14, 22]) for (const suz of cift === null ? [false] : [true, false]) kos(true, { vx0: H.yer, sag: true, cift, suz });
  for (const sagSure of [4, 10]) { kos(true, { vx0: H.yer, sag: true, cift: null, suz: false, sagSure }); kos(false, { vx0: H.yer, sag: true, cift: null, suz: true, sagSure }); kos(false, { vx0: H.yer, sag: true, cift: 12, suz: true, sagSure }); }
  // ölçüler
  const tek = out.find(t => t.ad.startsWith('{"vx0":0,"sag":false,"cift":null')), maxYuk = t => -Math.min(0, ...t.yol.map(q => q[1]));
  const ciftler = out.filter(t => !t.kenar && t.ad.includes('"vx0":0') && t.ad.includes('"sag":false') && !t.ad.includes('"cift":null'));
  window.__dunyaOlcu = { tekYukseklikKaro: +(maxYuk(tek) / TS).toFixed(2), ciftYukseklikKaro: +(Math.max(...ciftler.map(maxYuk)) / TS).toFixed(2), yorunge: out.length * 2 };
  return (window.__yorunge = out);
};

/* zıplama yörüngesini karoya göre denetim listesine çevirir (yurut ile aynı kural): başlangıç her zaman karonun aynı yerinde olduğundan
   bakılacak karolar da hep aynı göreli yerdedir; ondalık hesap bir kez yapılır. Ardışık adımlarda aynı karo bir kez sorulur. */
window.yorungeDerle = function (yol, yon, sx, sy) {
  const L = []; let py = sy, onceki = new Set(), dikenO = new Set();
  for (const [dx, dy] of yol) {
    const nx = sx + dx * yon, ny = sy + dy, ayakOnce = py + 30, ayak = ny + 30, c0 = Math.floor((nx + 0.01) / TS), c1 = Math.floor((nx + 10 - 0.01) / TS);
    if (ayak > ayakOnce) for (let ty = Math.floor((ayakOnce - 0.01) / TS) + 1; ty * TS <= ayak; ty++) if (ayakOnce <= ty * TS + 0.5) L.push(0, ty, c0, c1, Math.floor((nx + 5) / TS));
    const simdi = new Set(), diken = new Set();
    for (let ty = Math.floor(ny / TS); ty <= Math.floor((ny + 30 - 0.01) / TS); ty++) for (let tx = c0; tx <= c1; tx++) { const k = tx * 1000 + ty; simdi.add(k); if (!onceki.has(k)) L.push(1, tx, ty, 0, 0); if (ny + 30 > ty * TS + 7) { diken.add(k); if (!dikenO.has(k)) L.push(2, tx, ty, 0, 0); } }
    onceki = simdi; dikenO = diken; py = ny;
  }
  return Int16Array.from(L);
};
window.dunyaErisim = function (durum = {}) {
  Dunya.kur();
  if (!Game.save.world) Game.save.world = Dunya.yeniDurum();
  const O = Object.values(Dunya.odalar), d = Game.save.world;
  const eskiF = Dunya.fenerYanik, eskiK = { ...d.gates };
  Dunya.fenerYanik = !!durum.fener;
  d.gates = { ...(durum.kapilar || {}) };
  // küresel ızgara önbelleği
  const X0 = Math.min(...O.map(r => r.x)) - 2, Y0 = Math.min(...O.map(r => r.y)) - 4, X1 = Math.max(...O.map(r => r.x + r.w)) + 2, Y1 = Math.max(...O.map(r => r.y + r.h)) + 4;
  const GW = X1 - X0, GH = Y1 - Y0, G = new Array(GW * GH).fill('#'), varMi = new Uint8Array(GW * GH);
  for (const r of O) for (let ty = 0; ty < r.h; ty++) for (let tx = 0; tx < r.w; tx++) { const i = (r.y + ty - Y0) * GW + (r.x + tx - X0); G[i] = r.fizik(r.grid[ty][tx]); varMi[i] = 1; }
  // Phase 5.3: su (durum.su: 0 alçak, 1 yüksek gelgit). Yüzme yaklaşık: yüzey ve altındaki her üçüncü satır geçici '=' (yüzeyde durup zıplanır, su altında yukarı yüzülür)
  if (durum.su != null && typeof Fener === 'object') for (const r of O) if (r.su) {
    const s = r.su[0] + (r.su[1] - r.su[0]) * durum.su, x0 = r.su[2] != null ? r.su[2] : 0, x1 = r.su[3] != null ? r.su[3] : r.w;
    for (let ty = Math.max(0, Math.ceil(s)); ty < r.h; ty += 3) for (let tx = x0; tx < Math.min(r.w, x1); tx++) { const i = (r.y + ty - Y0) * GW + (r.x + tx - X0); if (G[i] === '.') G[i] = '='; }
  }
  // oda olmayan yer: odanın altıysa boşluk (uçurum), değilse duvar
  for (let x = 0; x < GW; x++) { let alt = false; for (let y = 0; y < GH; y++) { const i = y * GW + x; if (varMi[i]) alt = true; else if (alt) G[i] = '.'; } }
  const K = (gx, gy) => { const x = gx - X0, y = gy - Y0; return x < 0 || y < 0 || x >= GW || y >= GH ? (y >= GH ? '.' : '#') : G[y * GW + x]; };
  const basilir = (gx, gy) => { const t = K(gx, gy); return (t === '#' || t === '=') && K(gx, gy - 1) !== '#' && K(gx, gy - 2) !== '#' && K(gx, gy - 1) !== '^' && K(gx, gy - 2) !== '^'; };
  const Y = dunyaYorungeler();
  // hız: karolar sayı dizisinde (0 boş, 1 #, 2 =, 3 ^), arama aynı; aynı dünya ve başlangıç için sonuç önbellekten
  const GK = new Uint8Array(GW * GH); for (let i = 0; i < GK.length; i++) GK[i] = G[i] === '#' ? 1 : G[i] === '=' ? 2 : G[i] === '^' ? 3 : 0;
  const KN = (gx, gy) => { const x = gx - X0, y = gy - Y0; return x < 0 || y < 0 || x >= GW || y >= GH ? (y >= GH ? 0 : 1) : GK[y * GW + x]; };
  const anahtar = (gx, gy) => gx + ',' + gy, gorulen = new Map(), kuyruk = [];
  const ekle = (gx, gy, from) => { const k = anahtar(gx, gy); if (gorulen.has(k)) return; gorulen.set(k, from); kuyruk.push([gx, gy]); };
  const yurut = (sx, sy, yol, yon) => {            // sx, sy: gövde sol üst (px)
    let px = sx, py = sy;
    for (const [dx, dy] of yol) {
      const nx = sx + dx * yon, ny = sy + dy, ayakOnce = py + 30, ayak = ny + 30;
      const c0 = Math.floor((nx + 0.01) / TS), c1 = Math.floor((nx + 10 - 0.01) / TS);
      if (ayak > ayakOnce) {                           // iniş
        for (let ty = Math.floor((ayakOnce - 0.01) / TS) + 1; ty * TS <= ayak; ty++) {
          for (let tx = c0; tx <= c1; tx++) { const t = KN(tx, ty); if ((t === 1 || t === 2) && ayakOnce <= ty * TS + 0.5) {
            const orta = Math.floor((nx + 5) / TS); return basilir(orta, ty) ? [orta, ty] : basilir(tx, ty) ? [tx, ty] : null; } }
        }
      }
      const r0 = Math.floor(ny / TS), r1 = Math.floor((ny + 30 - 0.01) / TS);
      for (let ty = r0; ty <= r1; ty++) for (let tx = c0; tx <= c1; tx++) { const t = KN(tx, ty); if (t === 1 || (t === 3 && ny + 30 > ty * TS + 7)) return null; }
      px = nx; py = ny;
    }
    return null;
  };
  if (durum.baslar) for (const [x, y] of durum.baslar) ekle(x, y, null);
  else { const [bx, by] = durum.bas || (() => { const o = Dunya.odalar[ORMAN.baslangic], b = o.baslangic; return [o.x + b[0], o.y + b[1] + 1]; })(); ekle(bx, by, null); }
  const kos = (gx, gy, L) => {
    for (let i = 0; i < L.length; i += 5) {
      if (L[i] === 0) { const ty = gy + L[i + 1]; for (let tx = gx + L[i + 2]; tx <= gx + L[i + 3]; tx++) { const t = KN(tx, ty); if (t === 1 || t === 2) { const orta = gx + L[i + 4]; return basilir(orta, ty) ? [orta, ty] : basilir(tx, ty) ? [tx, ty] : null; } } }
      else if (KN(gx + L[i + 1], gy + L[i + 2]) === (L[i] === 1 ? 1 : 3)) return null;
    }
    return null;
  };
  const DY = window.__derliY && window.__derliY.Y === Y ? window.__derliY.L : (window.__derliY = { Y, L: Y.map(T => [1, -1].map(yon => yorungeDerle(T.yol, yon, T.kenar ? (yon > 0 ? 16 - 10 - 0.5 : 0.5) : 3, -30))) }).L;
  let islem = 0;
  const bellek = window.__erisimBellek || (window.__erisimBellek = new Map()), bk = GK.join('') + '|' + X0 + ',' + Y0 + '|' + kuyruk.join(';'), eski = bellek.get(bk);
  if (eski) { for (const [k, v] of eski) gorulen.set(k, v); kuyruk.length = 0; }
  while (kuyruk.length) {
    const [gx, gy] = kuyruk.shift();
    for (const dir of [-1, 1]) {                     // yürüme
      if (basilir(gx + dir, gy)) ekle(gx + dir, gy, [gx, gy]);
      for (const dy of [-1, 1]) if (basilir(gx + dir, gy + dy) && K(gx + dir, gy + dy - 2) !== '#' && K(gx, gy - 3) !== '#') { /* tek basamak: zıplamayla zaten bulunur */ }
    }
    if (K(gx, gy) === '=') { const r = yurut(gx * TS + 3, gy * TS - 30 + 2, [[0, 3], [0, 8], [0, 14], [0, 22], [0, 32], [0, 44], [0, 58], [0, 74], [0, 92], [0, 112], [0, 134], [0, 160], [0, 190], [0, 230], [0, 280], [0, 340], [0, 420], [0, 520], [0, 640]], 1); if (r) ekle(r[0], r[1], [gx, gy]); }
    for (let q = 0; q < Y.length; q++) for (let w = 0; w < 2; w++) {
      islem++; if (Y[q].kenar && basilir(gx + (w ? -1 : 1), gy)) continue;
      const r = kos(gx, gy, DY[q][w]);
      if (r) ekle(r[0], r[1], [gx, gy]);
    }
  }
  if (!eski) { if (bellek.size > 24) bellek.clear(); bellek.set(bk, [...gorulen]); }
  Dunya.fenerYanik = eskiF; d.gates = eskiK;
  const dugum = [...gorulen.keys()].map(k => k.split(',').map(Number));
  const odaDugum = {}; for (const [x, y] of dugum) { const r = Dunya.odaBul(x, y - 1) || Dunya.odaBul(x, y); if (r) odaDugum[r.id] = (odaDugum[r.id] || 0) + 1; }
  // nesneye erişim: bir düğümde durunca etkileşim yarıçapına giriyor mu
  const ulasir = (r, n) => dugum.some(([x, y]) => {
    const cx = x * TS + 8, cy = y * TS - 15, gx = r.x * TS + n.x, gy = r.y * TS + n.y - 12, rr = Dunya.yaricap(n);
    return Math.abs(gx - cx) < rr + 3 && Math.abs(gy - cy) < Math.max(24, rr * 0.8);
  });
  return { dugum, odaDugum, ulasir, islem, basilir, K, yurut, Y };
};

window.dunyaTests = function () {
  const R = {}, asilStore = Kayit.store, asilSave = Game.save, gercekOnce = JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
  const m = new Map(); Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  const kare = (n, g = {}) => { for (let i = 0; i < n; i++) Dunya.adim({ sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, ...(typeof g === 'function' ? g(i) : g) }); };
  try {
    Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null;
    Dunya.kur();
    const O = Object.values(Dunya.odalar).filter(r => !r.gizli);       // kısa bölüm odaları (gizli) dünya ızgarasına bağlı değil
    // 1) veri
    R.veri_boyutlar = O.every(r => ORMAN.odalar[r.id].harita.length === r.h && ORMAN.odalar[r.id].harita.every(s => s.length === r.w));
    R.veri_cakisma_yok = O.every((a, i) => O.every((b, j) => j <= i || !(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h)));
    R.oda_sayisi_dilim = O.length >= 56 && O.length <= 80;                       // Phase 5.1-5.3: köy, orman (27), Yankı Mağaraları (20), Fener Burnu + Batık Köy (16)
    R.ekrandan_kucuk_oda_yok = O.every(r => r.w * TS >= VW && r.h * TS >= VH);
    R.her_odada_anlati_nesnesi = O.every(r => Object.keys(r.notlar).length > 0);              // Phase 5.1: boş geçiş odası yok (WORLD > 5)
    R.tekil_nesneler_tekrarsiz = O.every(r => ['P', 'F', 'L', 'M', 'A', 'H', 'K', 'J', 'I'].every(t => t === 'A' && ORMAN.odalar[r.id].adlar ? r.nesneler.filter(n => n.tip === t).length === ORMAN.odalar[r.id].adlar.length : r.nesneler.filter(n => n.tip === t).length <= 1));
    // 2) sınır tutarlılığı: yandaki açıklık bir odaya açılmalı; odalar birbirine bağlı
    const yanAcik = [], bag = {};
    for (const r of O) for (let ty = 0; ty < r.h; ty++) for (const [tx, dx] of [[0, -1], [r.w - 1, 1]]) {
      if (r.fizik(r.grid[ty][tx]) === '#' && !'RCQTÜĞ'.includes(r.grid[ty][tx])) continue;      // kapılı açıklıklar (kök perdesi, çatlak duvar, kristal duvar, grup kapısı, perde kapısı) de bağlantıdır
      const n = Dunya.odaBul(r.x + tx + dx, r.y + ty);
      if (!n) yanAcik.push(r.id + '@' + tx + ',' + ty); else (bag[r.id] = bag[r.id] || new Set()).add(n.id);
    }
    for (const r of O) for (let tx = 0; tx < r.w; tx++) for (const [ty, dy] of [[0, -1], [r.h - 1, 1]]) {
      if (r.fizik(r.grid[ty][tx]) === '#' && !'DĞÜ'.includes(r.grid[ty][tx])) continue;
      const n = Dunya.odaBul(r.x + tx, r.y + ty + dy); if (n) { (bag[r.id] = bag[r.id] || new Set()).add(n.id); (bag[n.id] = bag[n.id] || new Set()).add(r.id); }
    }
    R.yan_aciklik_bosluga_acilmaz = yanAcik.length === 0;
    const bagli = new Set([ORMAN.baslangic]), q = [ORMAN.baslangic];
    if (bag.koy_meydan && Dunya.odalar.fener_yol) { bag.koy_meydan.add('fener_yol'); (bag.fener_yol = bag.fener_yol || new Set()).add('koy_meydan'); }   // Phase 5.3: Mert'in kamyoneti
    while (q.length) for (const n of bag[q.shift()] || []) if (!bagli.has(n)) { bagli.add(n); q.push(n); }
    R.butun_odalar_bagli = bagli.size === O.length;
    R.her_oda_en_az_iki_baglanti_ya_da_cikmaz = O.every(r => (bag[r.id] || new Set()).size >= 2 || ORMAN.odalar[r.id].cikmaz || (R['cikmaz_isaretsiz_' + r.id] = true, false));   // bilinçli çıkmazlar veride 'cikmaz: true'

    // 3) zıplama ölçüleri (tasarım varsayımı: tek ~3 karo, çift ~6 karo)
    dunyaYorungeler(); const OL = window.__dunyaOlcu;
    R.olcu_tek_zipla_3_4_karo = OL.tekYukseklikKaro >= 3 && OL.tekYukseklikKaro < 4;
    R.olcu_cift_zipla_5_7_karo = OL.ciftYukseklikKaro >= 5 && OL.ciftYukseklikKaro < 7;

    // 4) erişilebilirlik (fenersiz, bütün kapılar kapalı). Fener Burnu kamyonetle ve suyla gezilir: ayrı ölçülür (test/saglam.js > 5a)
    const OB = O; { const K = O.filter(r => !r.fener); O.length = 0; O.push(...K); }
    const S0 = dunyaErisim({});
    // grup kapısının ardındaki odalar (4.9: Mum Sofrası) kapı açılınca erişilir; kapı her zaman zor yoldan da açılabilir (test/grup.js)
    const kapiArkasi = r => ORMAN.odalar[r.id].kapiArkasi, butunKapilar = { sisli_gecit_C: true, mum_sofrasi_T: true };
    for (const r of O) if (kapiArkasi(r)) butunKapilar[kapiArkasi(r)] = true;
    const S3 = dunyaErisim({ kapilar: butunKapilar });
    R.erisim_butun_odalar = O.every(r => kapiArkasi(r) ? S3.odaDugum[r.id] > 0 : S0.odaDugum[r.id] > 0);
    const nes = (tipler, S) => O.flatMap(r => r.nesneler.filter(n => tipler.includes(n.tip)).map(n => [r, n])).every(([r, n]) => (kapiArkasi(r) ? S3 : S).ulasir(r, n) || (R['erisemez_' + r.id + '_' + n.tip + n.tx] = true, false));
    R.erisim_kayit_fenerleri = nes(['S'], S0);
    // geri dönülemeyen yer yok (Phase 5.1 tamamlama): bütün kapılar açık ve fenerle, her odanın bir düğümünden başlangıç odasına dönülür.
    // Bilinçli tek yönlüler (Kovuk'un kapağı, Ninni'nin eşiğine iniş) de sonunda kestirmeyle döner.
    { const hepsi = { ...butunKapilar, kenar_tepe_C: true, kamp_V: true, ninni_yuva_R: true, kok_yolu_D: true, dusus_D: true };
      const SA = dunyaErisim({ kapilar: hepsi, fener: true }), donmez = [];
      for (const r of O) { const L = SA.dugum.filter(([x, y]) => Dunya.odaBul(x, y - 1) === r); if (!L.length) continue; const n = L.reduce((a, b) => b[1] > a[1] ? b : a);   // odanın en dibi
        const SB = dunyaErisim({ bas: n, kapilar: hepsi, fener: true }); if (!(SB.odaDugum[ORMAN.baslangic] > 0)) donmez.push(r.id); }
      R.her_odadan_donulur = donmez.length === 0 || (R['donulmez_' + donmez.join('_')] = true, false); }
    R.erisim_bekci_feneri = nes(['F'], S0);
    R.erisim_kol_ve_yardim = nes(['L', 'M'], S0);
    const sis = Dunya.odalar.sisli_gecit, A = sis.nesneler.find(n => n.tip === 'A');
    R.kapi_kapali_ad_ulasilmaz = !S0.ulasir(sis, A);
    // iki yol: yardım (duvar yıkık) ya da fener (platformlar)
    const S1 = dunyaErisim({ kapilar: { sisli_gecit_C: true } }), S2 = dunyaErisim({ fener: true });
    R.kapi_yardimla_gecilir = S1.ulasir(sis, A);
    R.erisim_butun_izler = nes(['1', '2', '3', '4', '5', '6', '7', '8', '9', 'H', 'Z', 'U'], S3);   // duvar yardımla, grup kapısı herhangi bir yoldan açılır
    R.kapi_fenerle_gecilir = S2.ulasir(sis, A);
    // fenerle görünen platformlar fener sönükken gerçekten yok
    R.fener_sonukken_platform_yok = sis.fizik('G') === '.' && (Dunya.fenerYanik = true, sis.fizik('G') === '=') && !(Dunya.fenerYanik = false);
    window.__dunyaOlcu.erisim = { dugum: S0.dugum.length, islem: S0.islem, odaDugum: S0.odaDugum };

    // 5) yatay geçiş: Orman Kenarı → Oduncu Kampı (sağa yürü, dikenlerden zıpla)
    Dunya.testBaslat('kenar', { sifirla: true });
    let gecti = false, k = 0;
    for (; k < 1500 && !gecti; k++) {
      const p = Dunya.p, o = Dunya.aktif, front = p.x + p.w, tx = Math.floor((front + 6) / TS), ty = Math.floor((p.y + p.h + 4) / TS);
      const engel = o.tile(tx, ty - 1) === '#' || o.tile(tx, ty) !== '#' || o.tile(tx + 1, ty - 1) === '^' || o.tile(tx + 2, ty - 1) === '^';
      Dunya.adim({ sag: true, zipla: engel && p.onGround, ziplaBasili: true });
      gecti = Dunya.aktif.id === 'kamp';
    }
    R.gecis_yatay = gecti && Dunya.d.rooms.kamp === true;
    R.gecis_konum_surekli = gecti && Dunya.p.x >= -Dunya.p.w && Dunya.p.x < 3 * TS;     // merkez sınırı geçince geçilir: yeni odada x ≈ -w/2

    // 6) dikey geçiş yukarı: Kayın Gövdesi tepesinden Fener Kulübesi'ne
    let o = Dunya.testBaslat('kayin_govde');
    Object.assign(Dunya.p, { x: 15 * TS, y: 1 * TS, vx: 0, vy: -7 });     // açıklığın altında, yukarı doğru (zıplama yetisi erişim aramasında ayrıca ölçülür)
    kare(40, { ziplaBasili: true });
    R.gecis_dikey_yukari = Dunya.aktif.id === 'kayin_dal';
    kare(30);
    R.gecis_yukari_sonra_durur = Dunya.aktif.id === 'kayin_dal' && Dunya.p.onGround;
    // 7) dikey geçiş aşağı + kestirme: Fener Kulübesi'nden Kovuk'a düş, kapakta dur, kolu çek, kampa in
    Dunya.testBaslat('kayin_dal');
    Object.assign(Dunya.p, { x: 6 * TS, y: 11 * TS - 30 + 8, vx: 0, vy: 0 });
    kare(220);
    R.gecis_dikey_asagi = Dunya.aktif.id === 'dusus' && Dunya.p.onGround;
    const kol = Dunya.aktif.nesneler.find(n => n.tip === 'L');
    Object.assign(Dunya.p, { x: kol.x - 5, vx: 0 }); kare(2);
    kare(1, { yukari: true });
    R.kestirme_kol_acar = Dunya.kapiAcik('dusus_D');
    let kampa = false; for (let i = 0; i < 40 && Dunya.yazi; i++) Dunya.sonrakiYazi();
    for (let i = 0; i < 200 && !kampa; i++) { kare(1); kampa = Dunya.aktif.id === 'kamp' && Dunya.p.onGround; }
    R.kestirme_kampa_iner = kampa;
    // tek yön: kamptan yukarı çıkılamaz
    o = Dunya.testBaslat('kamp');
    Object.assign(Dunya.p, { x: 18 * TS, y: 11 * TS - 30, vx: 0, vy: 0 });
    let enYuksek = Infinity; for (let i = 0; i < 240; i++) { kare(1, { zipla: i % 30 === 0 || i % 30 === 12, ziplaBasili: true }); enYuksek = Math.min(enYuksek, Dunya.aktif.y * TS + Dunya.p.y); }
    R.kestirme_tek_yonlu = Dunya.aktif.id === 'kamp' && enYuksek > -TS;

    // 8) kamera sınırları: her odada dört köşe
    let kamOk = true;
    for (const r of O) {
      Dunya.testBaslat(r.id);
      for (const [fx, fy] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]]) {
        Object.assign(Dunya.p, { x: fx * (r.w * TS - 10), y: fy * (r.h * TS - 30) }); Dunya.kameraAni();
        const c = Dunya.cam; if (c.x < 0 || c.y < 0 || c.x > r.w * TS - VW + 0.01 || c.y > r.h * TS - VH + 0.01) kamOk = false;
      }
    }
    R.kamera_oda_sinirinda = kamOk;
    // dikeyde izler: şaftın altı ve üstü farklı kamera
    Dunya.testBaslat('kayin_govde');
    Object.assign(Dunya.p, { y: 33 * TS }); Dunya.kameraAni(); const a1 = Dunya.cam.y;
    Object.assign(Dunya.p, { y: 2 * TS }); Dunya.kameraAni(); const a2 = Dunya.cam.y;
    R.kamera_dikey_izler = a1 - a2 > 300;

    // 9) fener: yağ azalır, kayıt feneri doldurur; fenersiz yanmaz
    Dunya.testBaslat('kenar', { sifirla: true });
    kare(10, { fener: true });
    R.fener_yokken_yanmaz = !Dunya.fenerYanik;
    Dunya.d.esya.fener = true; const y0 = Dunya.d.yag;
    kare(100, { fener: true });
    R.fener_yag_harcar = Dunya.fenerYanik && Dunya.d.yag < y0 - 0.5 && Dunya.d.yag > y0 - 2;      // sağlamlaştırma 3a: dolu fener ~2,5 dk (100 karede ~1,1)
    kare(1);
    R.fener_birakinca_soner = !Dunya.fenerYanik;
    const S = Dunya.aktif.nesneler.find(n => n.tip === 'S');
    Object.assign(Dunya.p, { x: S.x - 5, y: S.y - 30, vx: 0 }); kare(1, { yukari: true });
    R.kayit_feneri_doldurur_ve_kaydeder = Dunya.d.yag === YAG_MAX && Dunya.d.kayit && Dunya.d.kayit.oda === 'kenar';
    // fener alma (Bekçi Feneri)
    Dunya.testBaslat('kayin_dal', { sifirla: true });
    const F = Dunya.aktif.nesneler.find(n => n.tip === 'F');
    Object.assign(Dunya.p, { x: F.x - 5, y: F.y - 30, vx: 0 }); kare(2);
    R.bekci_feneri_alinir = Dunya.d.esya.fener === true && !!Dunya.yazi;

    // 10) çağrı noktası: Mete yanında değil; telsizle çağrılır, duvarı öbür yandan yıkar, kendi yoluna gider
    Dunya.testBaslat('sisli_gecit', { sifirla: true });
    const M = Dunya.aktif.nesneler.find(n => n.tip === 'M');
    Object.assign(Dunya.p, { x: M.x - 5, y: M.y - 30, vx: 0 }); kare(2);
    R.cagri_istemi = Dunya.yakinNesne && Dunya.yakinNesne.n === M && /telsiz/.test(Dunya.yakinNesne.ist);
    R.cagri_oncesi_mete_yok = !Sahne.aktor('mete');
    kare(1, { yukari: true });
    R.cagri_sahnesi_basladi = !!Sahne.aktif && Dunya.p.kilit;
    let metGoruldu = false; for (let i = 0; i < 3000 && (Sahne.aktif || Dunya.yazi); i++) { if (Sahne.aktor('mete')) metGoruldu = true; if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); }
    R.cagri_mete_ara_sahnede_gorundu = metGoruldu;
    R.yardim_duvar_yikildi = Dunya.kapiAcik('sisli_gecit_C') && Dunya.aktif.tile(18, 14) === '.' && !Dunya.p.kilit;
    kare(200);
    R.cagri_sonrasi_mete_gitti = !Sahne.aktor('mete');
    // Mete ekipte değilse (ayrılmış/ölmüş) çağrıya cevap gelmez; duvar kapalı kalır, fener yolu açık (erişilebilirlik bölüm 4)
    Dunya.testBaslat('sisli_gecit', { sifirla: true }); Game.save.fate = { mete: 'ayrildi' };
    Object.assign(Dunya.p, { x: M.x - 5, y: M.y - 30, vx: 0 }); kare(1, { yukari: true }); Dunya.testSahneBitir();
    R.cagri_mete_yoksa_cevap_yok = !Dunya.kapiAcik('sisli_gecit_C') && !Sahne.aktif;
    delete Game.save.fate;
    Dunya.testBaslat('sisli_gecit', { sifirla: true }); Object.assign(Dunya.p, { x: M.x - 5, y: M.y - 30, vx: 0 }); kare(1, { yukari: true }); Dunya.testSahneBitir();
    // duvar yıkıldıktan sonra sağa yürünür
    for (let i = 0; i < 20 && Dunya.yazi; i++) Dunya.sonrakiYazi();
    kare(70, { sag: true });
    R.yardim_sonrasi_gecilir = Dunya.p.x > 20 * TS;
    // unutulmuş ad yalnız fenerle
    const Ad = Dunya.aktif.nesneler.find(n => n.tip === 'A');
    Object.assign(Dunya.p, { x: Ad.x - 5, y: Ad.y - 30, vx: 0 }); kare(1, { yukari: true });
    R.ad_fenersiz_gorunmez = !Dunya.d.adlar.includes('saadet');
    Dunya.d.esya.fener = true; kare(1, { fener: true }); kare(1, { fener: true, yukari: true });
    R.ad_fenerle_ogrenilir = Dunya.d.adlar.includes('saadet');

    // 11) diken: ölüm ve güvenli yere dönüş
    Dunya.testBaslat('kenar', { sifirla: true });
    Object.assign(Dunya.p, { x: 38 * TS + 3, y: 10 * TS - 30 - 20, vx: 0, vy: 1 });
    kare(20);
    const oldu = Dunya.p.olu > 0 || Dunya.sarsinti > 0;
    kare(60);
    R.diken_oldurur_ve_geri_getirir = oldu && Dunya.p.olu === 0 && Dunya.aktif.tile(Math.floor((Dunya.p.x + 5) / TS), Math.floor((Dunya.p.y + 31) / TS)) === '#';
    // uçurum yok: odaların altında oda olmayan açıklıkta düşen geri gelir (Kovuk kapağı açıkken kamp var; burada yapay düşüş)
    Object.assign(Dunya.p, { x: 22 * TS + 3, y: 13 * TS + 40, vx: 0, vy: 2 }); kare(80);
    R.dusus_geri_getirir = Dunya.p.y < 12 * TS;

    // 12) dünya kaydı: yaz, yeniden aç, aynı durum; bozuk durum onarılır
    Game.save.world.gates.sisli_gecit_C = true; Game.save.world.adlar = ['saadet']; Game.save.world.rooms.kamp = true; Dunya.kaydet();
    const yuk = Kayit.yukle();
    R.dunya_kaydi_korunur = yuk.world && yuk.world.gates.sisli_gecit_C === true && yuk.world.adlar[0] === 'saadet' && yuk.world.rooms.kamp === true;
    const bozuk = Dunya.durumOnar({ rooms: [], gates: null, adlar: 'x', yag: -5, kayit: { oda: 'yok', x: 1 }, esya: 3 });
    R.dunya_bozuk_onarilir = Array.isArray(bozuk.d.adlar) && bozuk.d.yag === YAG_MAX && bozuk.d.kayit === null && typeof bozuk.d.rooms === 'object' && !Array.isArray(bozuk.d.rooms) && bozuk.notlar.length >= 5;
    R.dunya_yok_onarilir = Dunya.durumOnar(undefined).d.ver === 4;
    // gece prototipinin (sürüm 1) kaydı yeni adlara taşınır
    const v1 = Dunya.durumOnar({ ver: 1, gezilen: { kamp: true }, kapilar: { sisli_gecit_C: true }, gorulen: { x: 1 }, adlar: [], esya: {}, yag: 50, kayit: null }).d;
    R.dunya_v1_tasinir = v1.rooms.kamp === true && v1.gates.sisli_gecit_C === true && v1.state.gorulen.x === 1 && !('gezilen' in v1) && v1.ver === 4 && v1.silahlar.join() === 'pala';
    // kayıttan devam: kayıt fenerinde başlar
    Game.save.world.kayit = { oda: 'kayin_dal', x: 400, y: 100 }; Dunya.baslat();
    R.kayittan_devam = Dunya.aktif.id === 'kayin_dal' && Dunya.p.x === 400;

    // 12b) hikâye durumu (ROADMAP 2.5): fate, fac, rupt, shards ve world.state kayda yazılır, yeniden açılınca korunur
    Dunya.hikayeOnar(Game.save);
    Object.assign(Game.save, { fate: { ...Game.save.fate, mete: 'ayrildi' } }); Game.save.fac.saray = -40; Game.save.rupt.eftu = 55; Game.save.shards.p1 = 'oyuncu';
    Game.save.world.state.koy = { pencere: 2 }; Dunya.kaydet();
    const yh = Kayit.yukle(); Dunya.hikayeOnar(yh);
    R.hikaye_alanlari_korunur = yh.fate.mete === 'ayrildi' && yh.fate.goko === 'ekip' && yh.fac.saray === -40 && yh.rupt.eftu === 55 && yh.shards.p1 === 'oyuncu' && yh.shards.p2 === 'saray' && yh.world.state.koy.pencere === 2 && !!yh.world.zaman;
    const bh = { fate: { mete: 'uzayli' }, fac: [], rupt: { eftu: 500, mete: 'x' }, shards: { p1: 'kimse' } }, bn = Dunya.hikayeOnar(bh);
    R.hikaye_bozuk_onarilir = bh.fate.mete === 'ekip' && bh.fac.tarikat === 0 && bh.rupt.eftu === 100 && bh.rupt.mete === ((HIKAYE_AYAR.kirilma.baslangic || {}).mete || 0) && bh.shards.p1 === 'tarikat' && bn.length >= 4;
    R.hikaye_yoksa_kurulur = (() => { const x = {}; Dunya.hikayeOnar(x); return Object.keys(x.fate).length === 4 && Object.keys(x.fac).length === 5 && Object.keys(x.shards).length === 4; })();
    delete Game.save.fate;

    // 12c) büyük oda performansı (ROADMAP 2.9): yalnız etkin oda + komşular güncellenir; 3 ekranlık odada kare süresi bütçede
    Dunya.testBaslat('kayin_govde', { sifirla: true });
    const sayac = {}; Dunya.varliklar = [];
    for (const r of O) for (let i = 0; i < 12; i++) Dunya.varliklar.push({ oda: r.id, x: (r.x + 2 + i) * TS, y: (r.y + 2) * TS,
      update() { sayac[this.oda] = (sayac[this.oda] || 0) + 1; this.x += Math.sin(Dunya.t / 9); },
      draw(g, D, kx, ky) { const x = this.x - kx, y = this.y - ky; if (x < -20 || y < -20 || x > VW + 20 || y > VH + 20) return; g.fillStyle = PAL.tehlike[1]; g.fillRect(x, y, 10, 20); } });
    kare(10);
    const K = Dunya.komsular(Dunya.aktif);
    R.komsu_guncellemesi = O.every(r => K.has(r.id) ? sayac[r.id] === 120 : !sayac[r.id]) && K.size >= 2 && K.size < O.length;
    const olc = []; for (let i = 0; i < 180; i++) { const t0 = performance.now(); Dunya.adim({ sag: i % 60 < 30, sol: i % 60 >= 30, zipla: i % 40 === 0, ziplaBasili: true }); Game.draw(); olc.push(performance.now() - t0); }
    olc.sort((a, b) => a - b); window.__dunyaOlcu.buyukOda = { ort: +(olc.reduce((a, b) => a + b, 0) / olc.length).toFixed(2), p95: +olc[Math.floor(olc.length * 0.95)].toFixed(2), varlik: Dunya.varliklar.length };
    R.buyuk_oda_60fps = window.__dunyaOlcu.buyukOda.p95 < 16.7 && Dunya.aktif.h * TS >= VH * 3;
    Dunya.varliklar = [];

    // 13) harita: yalnız gezilen odalar
    Game.save.world.rooms = { kenar: true, kamp: true };
    Dunya.harita = true; let hataYok = true; try { Game.draw(); } catch (e) { hataYok = false; }
    Dunya.harita = false;
    R.harita_cizilir = hataYok;
    const gez = Object.keys(Game.save.world.rooms);
    R.harita_gezilmeyen_bos = gez.length === 2 && !Game.save.world.rooms.sisli_gecit;
    // 14) tek kahraman: arkadaşlar yanında yürümez; açılış ara sahnesi, telsiz, kamp
    // Phase 5.1: yeni yolculuk köyde (önsöz) başlar; Orman Kenarı'nın açılışı törenden sonra kenara ilk girişte
    Game.save.world = Dunya.yeniDurum(); delete Game.save.hikaye; Dunya.baslat(); kare(1);
    R.onsoz_koyde_baslar = Dunya.aktif.id === 'koy_meydan' && !!Sahne.aktif && Dunya.p.kilit && Sahne.aktorler.length === 3;
    Dunya.d.state.gorulen.toren = true; Dunya.d.state.gorulen.onsoz = true; Sahne.sifirla(); Dunya.yazi = null; Dunya.kuyruk = []; Secenek.sifirla();
    Dunya.yerlestir(Dunya.odalar.kenar, 4 * TS, 11 * TS - 30); Dunya.odayaGir(Dunya.odalar.kenar); kare(1);
    R.acilis_sahnesi_baslar = !!Sahne.aktif && Dunya.p.kilit && Sahne.aktorler.length === 3;
    Dunya.testSahneBitir(); kare(260);
    R.acilis_sonrasi_yalniz_lider = !Sahne.aktif && !Dunya.p.kilit && Sahne.aktorler.length === 0 && Dunya.d.state.gorulen.acilis === true;
    R.takipci_yok = !('takim' in Dunya) && !('takipKonum' in Dunya);
    Dunya.odayaGir(Dunya.odalar.kenar); R.acilis_bir_kez = !Sahne.aktif;
    // telsiz oyunu durdurmaz: telsiz konuşurken lider yürür
    Dunya.testBaslat('kenar'); Telsiz.soyle([['eftu', 'Deneme satırı, telsizden.']]); const x0 = Dunya.p.x; kare(30, { sag: true });
    R.telsiz_oyunu_durdurmaz = !!Telsiz.aktif && Dunya.p.x > x0 + 20 && !Dunya.yazi;
    // rastgele telsiz: koşul sağlanınca bir kez, tekrar etmez
    Telsiz.sifirla(); Dunya.d.rooms.kamp = true; Dunya.d.state.telsiz = {}; Anlati.h.said = {};
    for (let i = 0; i < 400 && !Telsiz.aktif; i++) { Telsiz.t = Telsiz.BOSLUK + 60 * i - 1; Telsiz.sonT = 0; Telsiz.update(Dunya); }
    R.telsiz_kosullu_calar = Dunya.d.state.telsiz.eftu_saray === true;
    Telsiz.sifirla(); Object.assign(Dunya.d.rooms, { kayin_dibi: true, kayin_govde: true }); Dunya.d.state.telsiz = {}; Anlati.h.said = {};
    const caldi = [], asilSoyle = Telsiz.soyle; Telsiz.soyle = function (sat) { caldi.push(sat[0][1]); };
    for (let i = 0; i < 60; i++) { Telsiz.t = 60 * (i + 2) * 40 - 1; Telsiz.sonT = 0; Telsiz.update(Dunya); Telsiz.aktif = null; Telsiz.kuyruk = []; }
    Telsiz.soyle = asilSoyle;
    R.telsiz_tekrar_etmez = caldi.length >= 3 && new Set(caldi).size === caldi.length;
    R.telsiz_yasanmamisa_gondermez = !Dunya.d.state.telsiz.mete_ad;          // duvar açılmadıkça Mete'nin "ad" konuşması çalmaz
    // kamp: Fener Kulübesi'nin kayıt fenerinde Eşref bekler, ↑ ile konuşulur, sonra gider
    Dunya.testBaslat('kayin_dal', { sifirla: true });
    const Kn = Dunya.aktif.nesneler.find(n => n.tip === 'K');
    R.kamp_arkadas_bekler = !!Sahne.aktor('esref');
    Object.assign(Dunya.p, { x: Kn.x - 20, y: Kn.y - 30, vx: 0 }); kare(2);
    R.kamp_istemi = Dunya.yakinNesne && Dunya.yakinNesne.n === Kn && /Eşref/.test(Dunya.yakinNesne.ist);
    kare(1, { yukari: true }); kare(1); R.kamp_konusma_basladi = !!Dunya.yazi && Dunya.yazi.kim === 'esref';
    Dunya.testSahneBitir(); kare(300);
    R.kamp_sonrasi_gitti = !Sahne.aktor('esref') && Dunya.d.state.gorulen.kamp_esref === true;
    Dunya.odayaGir(Dunya.aktif); R.kamp_bir_kez = !Sahne.aktor('esref');
    // yüz yüze konuşma yalnız ara sahnede ve kampta: oda girişleri ve olay metinlerinde arkadaş konuşmaz
    const arkadas = ['eftu', 'mete', 'esref'];
    const yuzYuze = [...O.flatMap(r => r.ilk), ...Object.entries(ORMAN.metin).filter(([k]) => !/Telsiz$/.test(k)).flatMap(([, v]) => v)];
    R.yuz_yuze_yalniz_sahnede = yuzYuze.every(s => !arkadas.includes(s[0]));
    // erişilebilirlik: her kapı arkadaşsız geçilebilir (fener yolu); bkz. bölüm 4 kapi_fenerle_gecilir
    R.her_kapi_arkadassiz = R.kapi_fenerle_gecilir === true;
    // 14b) sprite (ROADMAP 3.1): her kahramanın her pozu, ART > 5'teki kare sayısıyla, boş olmayan kare üretir; palet dışı renk yok
    const palet = new Set(Object.values(PAL).flat().map(h => h.toLowerCase()));
    let pozOk = true, paletOk = true, pozSay = 0;
    for (const tip of Object.keys(Figur.TIP)) for (const [poz, n] of Object.entries(Figur.KARE)) for (let k = 0; k < n; k++) {
      const c = Figur.al(tip, poz, k), D = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let dolu = 0; pozSay++;
      for (let i = 0; i < D.length; i += 4) if (D[i + 3]) { dolu++; if (i % 64 === 0 && !palet.has('#' + [D[i], D[i + 1], D[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''))) paletOk = false; }
      if (dolu < 120) pozOk = false;
    }
    R.sprite_butun_pozlar = pozOk && pozSay >= 4 * 50;
    R.sprite_palet_ici = paletOk;
    R.sprite_kare_sayilari_art5 = Figur.KARE.dur === 4 && Figur.KARE.kos === 8 && Figur.KARE.kac === 4 && Figur.KARE.hasar === 2 && Figur.KARE.saldir >= 3 && Figur.KARE.saldir <= 5;
    // 14c) hareket (ROADMAP 3.2): kaçış, kenara tutunma + tırmanma, iniş toparlanması, saldırı arabelleği; ölçüler belgeye
    const zemin = (id, tx) => { const o = Dunya.odalar[id]; let ty = 0; while (o.tile(tx, ty) !== '#') ty++; return ty; };
    Dunya.testBaslat('kamp', { sifirla: true }); let ty0 = zemin('kamp', 20);
    Object.assign(Dunya.p, { x: 18 * TS, y: ty0 * TS - 30, vx: 0, vy: 0, face: 1 }); kare(10);
    const kx0 = Dunya.p.x; kare(1, { kac: true }); const dokunulmazBas = Dunya.p.dokunulmaz;
    kare(Lider.HIZ.kacSure + 2); const kacMesafe = Dunya.p.x - kx0;
    kare(1, { kac: true }); const bekleme = Dunya.p.durum !== 'kac';
    R.kacis_mesafe_ve_dokunulmazlik = kacMesafe > 40 && kacMesafe < 90 && dokunulmazBas && !Dunya.p.dokunulmaz;
    R.kacis_bekleme = bekleme;
    // havada yalnız bir kaçış
    kare(30); Dunya.p.vy = -5; kare(4); kare(1, { kac: true }); const hk1 = Dunya.p.durum === 'kac';
    R.kacis_havada_bir_kez = hk1 && Dunya.p.havaKac === false;
    // kenara tutunma: Fener Kulübesi'nin Kovuk'a açılan zemin deliğinde (x 3-10) düşerken sağa basılı; köşe (11, 12)
    Dunya.testBaslat('kayin_dal', { sifirla: true });
    Object.assign(Dunya.p, { x: 11 * TS - 10 - 0.5, y: 12 * TS + 8 - 6, vx: 0, vy: 1, face: 1, onGround: false });
    let tutundu = false; for (let i = 0; i < 20 && !tutundu; i++) { kare(1, { sag: true }); tutundu = Dunya.p.durum === 'tutun'; }
    R.kenara_tutunur = tutundu && Math.abs(Dunya.p.y - (12 * TS + 8)) < 0.01;
    kare(1, { yukariBasili: true }); kare(Lider.HIZ.tirmanSure + 4);
    R.tutunup_tirmanir = Dunya.p.durum === 'normal' && Math.abs(Dunya.p.y + 30 - 12 * TS) < 1.5 && Dunya.p.x >= 11 * TS;
    // tutunup aşağı bırakma
    Object.assign(Dunya.p, { x: 11 * TS - 10 - 0.5, y: 12 * TS + 8 - 6, vx: 0, vy: 1, face: 1, onGround: false, durum: 'normal' });
    for (let i = 0; i < 20 && Dunya.p.durum !== 'tutun'; i++) kare(1, { sag: true });
    kare(1, { asagi: true }); kare(3, { sag: true });
    R.tutunmadan_birakir = Dunya.p.durum === 'normal' && Dunya.p.tutunKilit > 0;
    // iniş toparlanması: Kayın Gövdesi'nde yüksekten düşüş
    Dunya.testBaslat('kayin_govde', { sifirla: true });
    Object.assign(Dunya.p, { x: 20 * TS, y: 2 * TS, vx: 0, vy: 0, onGround: false });
    let indi = false; for (let i = 0; i < 300 && !indi; i++) { kare(1); indi = Dunya.p.onGround; }
    const agir = Dunya.p.agirInis && Dunya.p.landT > 0; const vx0 = Dunya.p.x; kare(3, { sag: true }); const yavasMesafe = Dunya.p.x - vx0;
    R.agir_inis_toparlanma = agir && yavasMesafe < Lider.HIZ.yer * 3 * 0.6;
    kare(1, { kac: true }); R.inis_kacisla_iptal = Dunya.p.durum === 'kac' && Dunya.p.landT === 0;
    // HİS TURU 1: kaçışın içinde X atılma kesiği başlatır; saldırı arabelleği vuruş duraklamasında basılanı saklar
    kare(1, { vur: true }); R.kacista_atilma_kesigi = Savas.s && Savas.s.ad === 'atilma';
    Savas.s = null; Dunya.p.durum = 'normal'; Savas.donma = 4; kare(1, { vur: true }); R.saldiri_arabellegi = Dunya.p.saldirTampon >= Lider.HIZ.saldirTampon - 1; kare(10);
    window.__dunyaOlcu.hareket = { kacisMesafePx: +kacMesafe.toFixed(1), kacisKare: Lider.HIZ.kacSure, dokunulmazKare: Lider.HIZ.kacDokunulmaz, kacisBekleme: Lider.HIZ.kacBekleme,
      tutunTolerans: Lider.HIZ.tutunTolerans, tirmanKare: Lider.HIZ.tirmanSure, agirInisKare: Lider.HIZ.inisAgir, agirInisEsik: Lider.HIZ.inisYuksek, saldiriTampon: Lider.HIZ.saldirTampon };
    // diğer kahramanlar (3.8): Mete çakılma duvar kırar, Eşref platform kurar, Eftu uzun dokunulmaz atılma
    Dunya.testBaslat('sisli_gecit', { sifirla: true }); Dunya.p = Object.assign(new Lider(17 * TS - 12, 10 * TS, 'mete'), { safe: Dunya.p.safe });
    kare(2); kare(1, { kac: true }); for (let i = 0; i < 80 && Dunya.p.durum === 'cakil'; i++) kare(1);
    R.mete_cakilma_duvar_kirar = Dunya.kapiAcik('sisli_gecit_C');
    Dunya.testBaslat('kamp', { sifirla: true }); Dunya.p = new Lider(18 * TS, zemin('kamp', 18) * TS - 30, 'esref'); kare(3);
    kare(1, { kac: true, yukariBasili: true }); R.esref_icat_platform = Dunya.gecici.size === 3; kare(HIS_AYAR.esref.platformSure + 10); R.esref_platform_soner = Dunya.gecici.size === 0;
    Dunya.p = new Lider(18 * TS, zemin('kamp', 18) * TS - 30, 'eftu'); kare(3); kare(1, { kac: true }); kare(4);
    R.eftu_dokunulmaz_golge_adimi = Dunya.p.durum === 'kac' && Dunya.p.dokunulmaz && Dunya.golge > 0 && Dunya.p.canMax === Lider.KAHRAMAN.eftu.can;
    // 15) her odada çizim hatasız
    let cizimOk = true; for (const r of O) { Dunya.testBaslat(r.id); try { Game.draw(); } catch (e) { cizimOk = false; R['cizim_hata_' + r.id] = e.message; } }
    R.butun_odalar_cizilir = cizimOk;
  } catch (e) {
    R.istisna = e.message + ' @ ' + (e.stack || '').split('\n')[1];
  } finally {
    Kayit.store = asilStore; Game.save = asilSave; Dunya.fenerYanik = false; Sahne.sifirla(); Telsiz.sifirla();
  }
  const simdi = JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
  R.gercek_depo_dokunulmadi = simdi === gercekOnce;
  return R;
};
