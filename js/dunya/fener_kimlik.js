'use strict';
/* Yıldız Taşı: Fener Burnu + Batık Köy'ün oda kimlikleri, ışığı ve havası (Phase 5.3 > 5a; mağaradaki magara_kimlik.js'in karşılığı).
   Açık hava mağaranın tersi: arduvaz mavisi gök, tuz beyazı bulut kenarı ve dalga; Göko'nun koyu ceketi açık göğün önünde silüet olur. Uzakta fener kulesi, dönen huzme.
   İç mekânların her birinin kendi arka planı, ışık kaynağı ve işareti var:
     kulube (tahta, ocak, ağlar) · gelgitkule (dişliler, suyun yüksekliğini gösteren cam sütun) · depo (fıçı duvarı, kehribar) · kule (badana, kırmızı kuşak, dönen merdiven)
     · denizmagara (katmanlı kaya, deniz ağzından ışık) · batiksokak (batık ev yüzleri) · batikmeydan (muhtarlık, ışık sütunları) · ambar (raflar, küpler, ışıyan yosun) · muhtarev (defter rafları, kemerli pencere).
   Resimler kodla çizilir, önbellektedir (320x180). */
Object.assign(PAL, { arduvaz: ['#1c2935', '#2d3f4e', '#465d6d', '#6d8591', '#a4b4b5'], badana: ['#4e4f4c', '#6f6f68', '#94938a'] });
for (const k of ['arduvaz', 'badana']) for (const h of PAL[k]) RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

const FENER_KIMLIK = {
  fener_yol:      { uzak: 'yamac', karanlik: 0.22, dekor: [['mesale', 34, 12]] },
  fener_kayalik:  { uzak: 'kayalar', karanlik: 0.24, dekor: [['kandil', 31, 21], ['kandil', 20, 6]] },
  fener_kiyi:     { uzak: 'direkler', karanlik: 0.2, dekor: [] },
  fener_iskele:   { uzak: 'tekneler', karanlik: 0.22, dekor: [['kandil', 15, 8]] },
  fener_kule_dip: { uzak: 'kayalar', karanlik: 0.24, dekor: [['kandil', 17, 2], ['kandil', 17, 8], ['mesale', 6, 12]] },
  fener_burun:    { uzak: 'bos', karanlik: 0.18, dekor: [['mum', 11, 12], ['mum', 17, 12]] },
  fener_tepe:     { uzak: 'yuksek', karanlik: 0.16, dekor: [] },
  fener_kulube:   { arka: 'kulube', karanlik: 0.3, dekor: [['ocakTas', 12, 12], ['kandil', 19, 6]] },
  fener_gelgit:   { arka: 'gelgitkule', karanlik: 0.34, dekor: [['kandil', 4, 24], ['kandil', 15, 20], ['kandil', 4, 16], ['kandil', 15, 12], ['kandil', 5, 7], ['kandil', 17, 3], ['kandil', 11, 27], ['suSutun', 10, 30]] },
  fener_depo:     { arka: 'depo', karanlik: 0.34, dekor: [['kandil', 5, 6], ['kandil', 24, 5], ['mesale', 9, 12]] },
  fener_kule:     { arka: 'kule', karanlik: 0.3, dekor: [['kandil', 10, 34], ['kandil', 4, 26], ['kandil', 16, 22], ['kandil', 4, 14], ['kandil', 16, 6], ['mesale', 17, 37]] },
  fener_magara:   { arka: 'denizmagara', karanlik: 0.42, dekor: [['ay', 9, 1, 12], ['bio', 16, 7], ['bio', 26, 12], ['bio', 5, 12], ['bio', 31, 12], ['kandil', 30, 1]] },
  batik_giris:    { arka: 'batiksokak', karanlik: 0.36, dekor: [['isikSutun', 38, 1, 12], ['bio', 14, 12], ['bio', 27, 12], ['bio', 6, 7], ['isikSutun', 14, 1, 12]] },
  batik_meydan:   { arka: 'batikmeydan', karanlik: 0.34, dekor: [['isikSutun', 15, 1, 12], ['isikSutun', 30, 1, 12], ['bio', 3, 12], ['bio', 28, 12], ['bio', 42, 12]] },
  batik_ambar:    { arka: 'ambar', karanlik: 0.4, dekor: [['isikSutun', 30, 0, 8], ['bio', 3, 11], ['bio', 10, 11], ['bio', 22, 11], ['bio', 31, 11], ['bio', 38, 11], ['bio', 9, 3], ['bio', 20, 3], ['bio', 36, 7]] },
  batik_muhtar:   { arka: 'muhtarev', karanlik: 0.34, dekor: [['kandil', 10, 8], ['kandil', 34, 8], ['kandil', 22, 6], ['kandil', 5, 4], ['kandil', 40, 4], ['bio', 15, 16], ['bio', 33, 16]] },
};
for (const [id, K] of Object.entries(FENER_KIMLIK)) { const O = ORMAN.odalar[id]; if (!O) continue; O.kimlik = { ...(O.kimlik || {}), fener: K.arka || null, uzakF: K.uzak || null }; O.karanlik = K.karanlik; O.dekor = [...(O.dekor || []), ...K.dekor]; }

const FenerKimlik = {
  _o: {},
  tut(ad, uret) { return this._o[ad] || (this._o[ad] = uret()); },
  yeni(W, H) { const P = Sanat.tampon(W, H); return { P, W, H, set: (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) P.set(x, y, c); }, kutu(x0, y0, w, h, c) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) this.set(x0 + x, y0 + y, c); } }; },

  /* ---------------- açık hava ---------------- */
  gok() { return this.tut('gok', () => { const H = VH + 60, T = this.yeni(VW, H), A = PAL.arduvaz;
    for (let y = 0; y < H; y++) for (let x = 0; x < VW; x++) T.set(x, y, Sanat.ton([A[0], A[1], A[1], A[2], A[3]], y / H * 4.2 + (Sanat.gurultu(x / 44, y / 12, 61) - 0.5) * 1.1, x, y));
    return T.P.bitir(); }); },
  /* iki bulut katmanı: arkadaki açık ve yavaş, öndeki koyu; alt kenarı tuz beyazı ışık alır */
  bulut(k) { return this.tut('bulut' + k, () => { const W = 512, H = 96, T = this.yeni(W, H), A = PAL.arduvaz, dal = x => Sanat.gurultu(((x % W) + W) % W / 46, 3 + k, 62);
    for (let x = 0; x < W; x++) { const kar = Math.min(1, Math.min(x, W - x) / 40);                                   // uçlar incelir: döşenince dikiş görünmez
      for (let y = 0; y < H; y++) { const e = Sanat.gurultu(x / 40, y / 10, 62 + k * 7) * 0.62 + Sanat.gurultu(x / 11, y / 5, 63 + k * 7) * 0.38 - Math.abs(y - H * 0.42) / H * 0.9 - (1 - kar) * 0.5;
        if (e < 0.26) continue; T.set(x, y, k ? (e > 0.44 ? A[0] : e > 0.32 ? A[1] : (x + y) % 2 ? A[1] : A[2]) : (e > 0.42 ? A[2] : e > 0.31 ? A[3] : (x + y) % 2 ? A[3] : A[4])); } }
    return T.P.bitir(); }); },
  /* ufuktaki silüet, odaya özgü (480 px, parallaks 0.35) */
  uzak(tur) { return this.tut('uzak_' + tur, () => { const W = 480, H = 80, T = this.yeni(W, H), A = PAL.arduvaz;
    const kaya = (cx, gen, boy, renk) => { for (let x = -gen; x <= gen; x++) { const h = boy * (1 - Math.pow(Math.abs(x) / gen, 2.6)) * (0.5 + Sanat.gurultu((cx + x) / 9, 1, 91) * 0.55 + Sanat.gurultu((cx + x) / 2.5, 5, 91) * 0.2); for (let y = 0; y < h; y++) T.set(cx + x, H - 1 - y, y > h - 2 ? A[3] : y > h * 0.6 ? A[1] : renk); } };
    if (tur === 'yamac') { for (let x = 0; x < W; x++) { const h = 12 + Sanat.gurultu(x / 26, 2, 92) * 20 + Sanat.gurultu(x / 7, 4, 92) * 8 + Sanat.gurultu(x / 2, 6, 92) * 2 - Math.max(0, 40 - Math.min(x, W - x)) * 0.2; for (let y = 0; y < h; y++) T.set(x, H - 1 - y, y > h - 2 ? A[3] : A[1]); }
      for (let i = 0; i < 9; i++) { const x = 30 + i * 50; T.kutu(x, H - 40, 1, 26, A[0]); T.kutu(x - 3, H - 38, 7, 1, A[0]); } }                                         // yol boyunca eski telgraf direkleri
    else if (tur === 'kayalar') { kaya(70, 26, 58, A[1]); kaya(120, 14, 34, A[1]); kaya(250, 34, 70, A[1]); kaya(330, 18, 42, A[1]); kaya(430, 28, 52, A[1]); }
    else if (tur === 'direkler') { for (const [x, y, e] of [[60, 34, 4], [170, 50, -6], [290, 28, 8], [400, 44, -3]]) { for (let k = 0; k < y; k++) T.kutu(x + Math.round(e * k / y), H - k, 2, 1, A[0]); T.kutu(x + e - 9, H - y + 8, 20, 1, A[0]); for (let k = 0; k < 12; k++) T.set(x + e - 8 + k, H - y + 9 + (k % 5), A[1]); } }   // batık teknelerin direkleri
    else if (tur === 'tekneler') { for (const x of [50, 190, 340]) { for (let k = 0; k < 7; k++) T.kutu(x + k, H - 12 + k, 44 - k * 2, 1, k ? A[0] : A[3]); T.kutu(x + 20, H - 44, 1, 32, A[0]); for (let k = 0; k < 16; k++) T.kutu(x + 21, H - 40 + k, Math.max(0, 14 - k), 1, A[1]); } T.kutu(110, H - 16, 60, 2, A[0]); for (let i = 0; i < 6; i++) T.kutu(112 + i * 11, H - 16, 2, 16, A[0]); }
    else if (tur === 'yuksek') { for (let i = 0; i < 5; i++) kaya(40 + i * 100, 10 + i * 2, 12 + (i % 3) * 5, A[1]); }
    return T.P.bitir(); }); },
  acikCiz(g, D, kx, ky, o) {
    const A = PAL.arduvaz, TZ = PAL.tuz, tur = o.kimlik && o.kimlik.uzakF || 'bos', t = D.t, flas = Fener.parlak > 0 ? Fener.parlak / FENER_AYAR.simsek.sure : 0;
    g.drawImage(this.gok(), 0, -Math.round(Math.max(0, Math.min(60, ky * 0.05 + 20))));
    const ufuk = Math.round((8 * TS - ky) * 0.3 + (tur === 'yuksek' ? 26 : 58));
    for (const k of [0, 1]) { const B = this.bulut(k), bx = -(((kx * (0.05 + k * 0.05) + t * (0.18 + k * 0.3)) % B.width) + B.width) % B.width; for (let x = bx; x < VW; x += B.width) g.drawImage(B, Math.round(x), Math.round(ufuk - 128 + k * 26)); }
    this.kuleUzak(g, D, kx, ufuk, o);
    if (tur !== 'bos') { const U = this.uzak(tur), w = U.width, ux = -(((kx * 0.35) % w) + w) % w; for (let x = ux; x < VW; x += w) g.drawImage(U, Math.round(x), ufuk - U.height + 2); }
    // deniz: ufka doğru açık, yakında koyu; köpüklü sıralar yaklaştıkça büyür
    for (let y = Math.max(0, ufuk); y < VH; y++) { const d = y - ufuk; g.fillStyle = d < 1 ? A[4] : d < 5 ? A[3] : d < 22 ? A[2] : d < 60 ? A[1] : A[0]; g.fillRect(0, y, VW, 1); }
    for (let s = 0; s < 9; s++) { const d = 5 + s * s * 1.5 + s * 3, y0 = ufuk + d; if (y0 > VH) break; const gen = 26 + s * 14, hiz = t * (0.12 + s * 0.05) + kx * (0.25 + s * 0.05), boy = 1 + s * 0.45;
      for (let i = -1; i < VW / gen + 2; i++) { const x = i * gen - ((hiz + s * 37) % gen + gen) % gen, kab = Math.sin(t / 34 + i * 1.7 + s), y = Math.round(y0 - kab * boy), uz = Math.round(gen * (0.42 + 0.2 * kab));
        g.fillStyle = kab > 0.55 ? TZ[1] : kab > 0 ? A[4] : A[3]; g.fillRect(Math.round(x), y, uz, 1); if (s > 3 && kab > 0.2) { g.fillStyle = A[3]; g.fillRect(Math.round(x) + 3, y + 1, Math.max(1, uz - 6), 1); } } }
    this.yagmur(g, D, kx, ky, o, 0);
    if (flas) { g.globalAlpha = flas * 0.45; g.fillStyle = TZ[1]; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; if (Fener.parlak > 7) this.simsekCiz(g, ufuk); }   // şimşek yalnız göğü aydınlatır: karakterler silüet kalır, dövüş okunur
  },
  simsekCiz(g, ufuk) { let x = 60 + (Fener.simsekX || 0) * 200, y = 0; g.fillStyle = PAL.tuz[1]; for (let i = 0; y < ufuk; i++) { const dx = (Sanat.hash(i, Math.floor((Fener.simsekX || 0) * 99), 95) - 0.5) * 16; g.fillRect(Math.round(Math.min(x, x + dx)), y, Math.max(1, Math.abs(Math.round(dx))), 1); g.fillRect(Math.round(x + dx), y, 1, 9); x += dx; y += 9; } },
  /* uzaktaki fener kulesi: oda kuleye yaklaştıkça büyür; huzmesi gerçekten döner (yan yana iki koni) */
  kuleUzak(g, D, kx, ufuk, o) {
    if (['fener_kule_dip', 'fener_tepe'].includes(o.id)) return;
    const uzaklik = Math.abs(o.x + o.w / 2 + 403), b = Math.max(0.55, 1.5 - uzaklik / 130), sag = o.x + o.w / 2 < -403, fx = Math.round((sag ? 236 : 84) - ((kx - o.x * TS) - 60) * 0.06), boy = Math.round(58 * b), y0 = ufuk + 1, A = PAL.arduvaz;
    g.fillStyle = A[0]; for (let i = 0; i < 9 * b; i++) g.fillRect(fx - Math.round(22 * b) + i * 2, y0 - i, Math.round(44 * b) - i * 4, 1);
    for (let i = 0; i < boy; i++) { const w = Math.round((7 - 3 * i / boy) * b), kus = Math.floor(i / boy * 5) % 2; g.fillStyle = kus ? PAL.tehlike[0] : PAL.badana[1]; g.fillRect(fx - w, y0 - 8 * b - i, w * 2, 1); g.fillStyle = kus ? PAL.gece[2] : PAL.badana[0]; g.fillRect(fx + 1, y0 - 8 * b - i, w - 1, 1); }
    const ty = Math.round(y0 - 8 * b - boy); g.fillStyle = PAL.gece[1]; g.fillRect(fx - Math.round(6 * b), ty - 1, Math.round(12 * b), 2); g.fillRect(fx - Math.round(3 * b), ty - Math.round(8 * b), Math.round(6 * b), Math.round(7 * b)); g.fillRect(fx - Math.round(4 * b), ty - Math.round(9 * b), Math.round(8 * b), 1);
    if (!Fener.fenerYanar()) return;
    const ly = ty - Math.round(5 * b), a = D.t / 70, yon = Math.cos(a), on = Math.sin(a), uz = 300;
    for (const s of [1, -1]) { const c = yon * s, dx = c * uz, ac = (10 + 26 * Math.abs(on)); g.fillStyle = PAL.kehribar[4]; for (const [k, al] of [[1, 0.10], [0.55, 0.13]]) { g.globalAlpha = al; g.beginPath(); g.moveTo(fx, ly); g.lineTo(fx + dx, ly - ac * k); g.lineTo(fx + dx, ly + ac * k); g.closePath(); g.fill(); } }
    g.globalAlpha = 1; g.fillStyle = PAL.kehribar[on > 0.7 ? 4 : 3]; const r = on > 0.75 ? 4 : 2; g.fillRect(fx - r, ly - r + 1, r * 2, r * 2 - 1);                     // huzme sana dönünce lamba büyür
  },
  /* yağmur: katman 0 arkada (sık), katman 1 önde (seyrek ve soluk; dövüşü örtmez) */
  yagmur(g, D, kx, ky, o, kat) {
    if (!o.firtina) return; const n = Math.round((kat ? 14 : 70) * o.firtina), W = VW + 60; g.fillStyle = kat ? PAL.arduvaz[4] : PAL.arduvaz[3]; g.globalAlpha = kat ? 0.3 : 0.55;
    for (let i = 0; i < n; i++) { const sx = (Sanat.hash(i, 1, 66 + kat) * W - D.t * 2.6 - kx * (0.3 + kat * 0.6)), sy = Sanat.hash(i, 2, 67 + kat) * VH + D.t * (6 + kat * 3) - ky * (0.2 + kat * 0.6), x = Math.round(((sx % W) + W) % W) - 30, y = Math.round(((sy % VH) + VH) % VH);
      g.fillRect(x, y, 1, 4 + kat * 2); g.fillRect(x - 1, y + 4 + kat * 2, 1, 3); }
    g.globalAlpha = 1;
  },

  /* ---------------- iç mekân ---------------- */
  ic(tur) { return this.tut('ic_' + tur, () => { const T = this.yeni(VW, VH), S = Sanat, G = PAL.gece, A = PAL.arduvaz, K = PAL.kabuk, DZ = PAL.deniz, B = PAL.badana, KH = PAL.kehribar, W = VW, H = VH, set = T.set, kutu = T.kutu.bind(T);
    const zemin = (R, e, bx = 24, by = 14) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, S.ton(R, e + (S.gurultu(x / bx, y / by, 101) - 0.5) * 1.3 + (S.gurultu(x / 5, y / 5, 102) - 0.5) * 0.5, x, y)); };
    const cember = (cx, cy, r, c, dis = 0) => { for (let a = 0; a < 6.283; a += 0.7 / r) { set(cx + Math.cos(a) * r, cy + Math.sin(a) * r, c); set(cx + Math.cos(a) * (r - 1), cy + Math.sin(a) * (r - 1), c); } if (dis) for (let i = 0; i < dis; i++) { const a = i / dis * 6.283; kutu(Math.round(cx + Math.cos(a) * (r + 2)) - 1, Math.round(cy + Math.sin(a) * (r + 2)) - 1, 3, 3, c); } };
    const evYuzu = (x0, w, h, c, pen) => { const y0 = H - h; kutu(x0, y0, w, h, c); for (let i = 0; i < w / 2 + 6; i++) kutu(x0 - 5 + i, y0 - Math.floor(i * 0.55) - 1, w + 10 - i * 2, 1, A[0]); kutu(x0 - 5, y0, w + 10, 1, A[3]); for (let i = 0; i < pen; i++) { const px = x0 + 7 + i * ((w - 12) / pen); kutu(px, y0 + 12, 9, 13, DZ[0]); kutu(px, y0 + 12, 9, 1, A[3]); kutu(px + 4, y0 + 12, 1, 13, A[1]); } };
    if (tur === 'kulube') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = S.gurultu(x / 2, y / 24, 103); set(x, y, x % 18 === 0 ? K[0] : x % 18 === 1 ? K[3] : S.ton([K[1], K[2], K[3]], 0.5 + n * 1.3, x, y)); }          // tahta duvar
      for (const y of [22, 120]) { kutu(0, y, W, 6, K[1]); kutu(0, y, W, 1, K[3]); } for (let i = 0; i < 46; i++) for (let j = 0; j < 30; j++) if ((i + j) % 5 === 0 || (i - j + 60) % 5 === 0) set(200 + i, 28 + j + Math.round(Math.sin(i / 46 * 3.1) * 12), PAL.sis[2]);   // asılı ağ
      kutu(60, 56, 34, 40, K[0]); kutu(62, 58, 30, 36, A[1]); kutu(76, 58, 2, 36, K[0]); kutu(62, 75, 30, 2, K[0]); for (let i = 0; i < 5; i++) { kutu(270, 40 + i * 12, 36, 2, K[3]); for (let j = 0; j < 6; j++) kutu(272 + j * 6, 40 + i * 12 - 5 - (j % 3), 4, 5 + (j % 3), [A[1], KH[0], PAL.kabuk[1]][(i + j) % 3]); } }
    else if (tur === 'gelgitkule') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = Math.floor(y / 12), derz = y % 12 === 11 || (x + (s & 1) * 12) % 24 === 23; set(x, y, derz ? G[2] : S.ton([A[0], A[1], A[2]], 0.75 + S.hash(Math.floor((x + (s & 1) * 12) / 24), s, 104) * 0.7 + (S.gurultu(x / 7, y / 7, 105) - 0.5) * 0.6, x, y)); }
      cember(70, 60, 30, PAL.pas[2], 20); cember(70, 60, 10, PAL.pas[2]); for (let i = 0; i < 6; i++) { const a = i * 1.047; for (let r = 10; r < 30; r++) set(70 + Math.cos(a) * r, 60 + Math.sin(a) * r, PAL.pas[2]); } cember(118, 96, 19, KH[1], 14); cember(118, 96, 5, KH[1]); cember(246, 128, 34, PAL.pas[1], 24); cember(246, 128, 8, PAL.pas[2]); cember(262, 40, 14, KH[1], 10); }
    else if (tur === 'depo') { zemin([G[2], PAL.pas[0], PAL.pas[1]], 0.9); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const cx = 18 + i * 36 + (r & 1) * 18, cy = 160 - r * 34; for (let y = -15; y <= 15; y++) for (let x = -16; x <= 16; x++) { const d = Math.hypot(x / 16, y / 15); if (d > 1) continue; set(cx + x, cy + y, d > 0.88 ? PAL.tas[0] : d > 0.8 ? K[1] : (x + 32) % 7 === 0 ? K[1] : S.ton([K[2], K[3], K[3]], 1.3 - y / 15 * 0.8, cx + x, cy + y)); } kutu(cx - 2, cy + 6, 4, 3, KH[1]); set(cx, cy + 10, KH[3]); }
      for (let k = 0; k < 3; k++) { const cx = 54 + k * 106; for (let a = 0; a < 3.15; a += 0.01) for (const r of [50, 51, 52, 53]) set(cx + Math.cos(a) * r, 52 - Math.sin(a) * r, r === 50 ? PAL.pas[2] : PAL.pas[1]); } }
    else if (tur === 'kule') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = Math.floor(y / 10), derz = y % 10 === 9 || (x + (s & 1) * 9) % 18 === 17, egri = Math.abs(x - 160) / 160, kir = S.gurultu(x / 16, y / 26, 106); const R = Math.floor(y / 30) % 3 === 1 ? [PAL.tehlike[0], PAL.pas[1], PAL.pas[2]] : [PAL.tas[0], B[0], B[1]];      // badana, solmuş kırmızı kuşak
          set(x, y, derz ? R[0] : S.ton(R, 1.75 - egri * 1.1 - (kir > 0.62 ? 0.8 : 0), x, y)); }
      for (let x = 0; x < W; x++) { const y = Math.round(((x * 90 / 160) % 180)); for (const k of [0, 90]) { const yy = (y + k) % 180, bas = Math.floor(x / 8) % 1; kutu(x, yy, 1, 5, G[2]); if (x % 8 === 0) kutu(x, yy - 4, 1, 5, G[2]); if (x % 24 === 0) kutu(x, yy - 16, 1, 16, PAL.tas[0]); } } }            // dönen merdiven (180'de döşenir)
    else if (tur === 'denizmagara') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const kat = y + Math.sin(x / W * 12.566) * 14 + S.gurultu(x / 20, y / 20, 107) * 16 * Math.min(1, Math.min(x, W - x) / 24), d = Math.hypot((x - 150) / 74, (y - 60) / 46) + (S.gurultu(x / 9, y / 9, 114) - 0.5) * 0.25; set(x, y, d < 1 ? S.ton([A[2], A[3], A[4]], 2.1 - d * 1.9, x, y) : S.ton([G[2], A[0], A[1], A[2]], 1.0 + ((kat % 26) + 26) % 26 / 26 * 1.0 - Math.min(0.9, (d - 1) * 0.4), x, y)); }
      for (let i = 0; i < 26; i++) kutu(150 - 50 + i * 4, 60 + 26 + (i % 3), 3, 1, PAL.tuz[1]); for (let i = 0; i < 60; i++) { const x = S.hash(i, 1, 108) * W, y = 100 + S.hash(i, 2, 108) * 80; kutu(x, y, 2, 2, A[3]); } }                         // denize açılan ağız, midye kabukları
    else if (tur === 'batiksokak' || tur === 'batikmeydan') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, S.ton([A[2], A[1], DZ[2], DZ[1]], y / H * 2.6 + (S.gurultu(x / 30, y / 12, 109) - 0.5) * 0.7, x, y));
      if (tur === 'batiksokak') { evYuzu(8, 62, 84, DZ[2], 3); evYuzu(92, 50, 112, DZ[2], 2); evYuzu(164, 70, 74, DZ[2], 3); evYuzu(256, 54, 100, DZ[2], 2); for (let i = 0; i < 92; i++) set(70 + i, 78 + Math.sin(i / 92 * 3.14) * 9, A[3]); for (let i = 0; i < 5; i++) kutu(80 + i * 16, 82 + (i % 3) * 2, 6, 8, [A[3], PAL.tehlike[0], A[2]][i % 3]); }   // iki ev arasında hâlâ asılı çamaşır ipi
      else { kutu(96, 74, 128, 106, DZ[2]); for (let i = 0; i < 70; i++) kutu(90 + i, 73 - Math.floor(i * 0.42), 140 - i * 2, 1, A[1]); kutu(90, 73, 140, 2, A[3]); for (let i = 0; i < 5; i++) { kutu(104 + i * 27, 84, 7, 96, A[2]); kutu(104 + i * 27, 84, 2, 96, A[3]); } cember(160, 62, 8, A[4]); kutu(160, 57, 1, 6, A[4]); kutu(160, 62, 4, 1, A[4]);   // muhtarlık: sütunlar, durmuş saat
        for (const [x, h] of [[30, 70], [270, 60]]) { kutu(x, H - h, 6, h, G[2]); for (let i = 0; i < 26; i++) { const a = i * 0.9, r = 8 + (i % 7) * 4; kutu(x + 3 + Math.cos(a) * r, H - h - 6 + Math.sin(a) * r * 0.6, 5, 2, DZ[1]); } } } }
    else if (tur === 'ambar') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, x % 20 === 0 ? DZ[0] : S.ton([DZ[1], DZ[2], A[1]], 0.9 + (S.gurultu(x / 3, y / 20, 110) - 0.5) * 1.2, x, y)); for (let r = 0; r < 4; r++) { const y = 40 + r * 42; kutu(0, y, W, 3, K[2]); kutu(0, y, W, 1, A[3]);
        for (let i = 0; i < 16; i++) { const x = 6 + i * 20, tip = S.hash(i, r, 111); if (tip > 0.72) continue; if (tip > 0.4) { kutu(x + 2, y - 16, 10, 16, PAL.pas[1]); kutu(x + 4, y - 19, 6, 3, PAL.pas[1]); kutu(x + 3, y - 15, 2, 12, PAL.pas[2]); kutu(x + 5, y - 20, 4, 2, PAL.tehlike[1]); } else { kutu(x, y - 11, 14, 11, A[2]); kutu(x + 2, y - 13, 10, 2, A[2]); kutu(x + 1, y - 10, 2, 8, A[3]); } } } }     // dolu raflar: mühürlü küp ve çuval
    else if (tur === 'muhtarev') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, y > 112 ? (x % 24 < 2 ? K[1] : S.ton([K[1], K[2], K[3]], 0.9 + (S.gurultu(x / 3, y / 18, 112) - 0.5), x, y)) : S.ton([A[0], A[1], A[2]], 1.15 + (S.gurultu(x / 18, y / 14, 113) - 0.5) * 1.1 + ((x + y * 2) % 16 === 0 ? 0.4 : 0), x, y)); kutu(0, 110, W, 3, K[3]);
      for (const cx of [90, 230]) { for (let y = 20; y < 96; y++) for (let x = -20; x <= 20; x++) { if (y < 40 && Math.hypot(x, y - 40) > 20) continue; set(cx + x, y, Math.abs(x) > 18 || y > 93 || y < 40 && Math.hypot(x, y - 40) > 18 || x === 0 || y === 62 ? K[3] : S.ton([DZ[3], DZ[2], DZ[1]], (y - 20) / 40, x, y)); } }
      for (let i = 0; i < 4; i++) { kutu(136, 30 + i * 18, 48, 2, K[3]); for (let j = 0; j < 9; j++) kutu(138 + j * 5, 30 + i * 18 - 12 + (j % 3), 4, 12 - (j % 3), [PAL.tehlike[0], K[2], A[2], KH[0]][(i * 3 + j) % 4]); } }                                                    // defter rafları, kemerli pencereler
    return T.P.bitir(); }); },
  icCiz(g, D, kx, ky, o) {
    const img = this.ic(o.kimlik && o.kimlik.fener || 'denizmagara'), dik = o.h > 24, x0 = -Math.round((((kx - o.x * TS) * 0.3) % VW + VW) % VW), y0 = dik ? -Math.round((((ky - o.y * TS) * 0.6) % VH + VH) % VH) : -Math.round(Math.max(0, Math.min(1, 0)));
    for (let y = y0; y < VH; y += VH) for (let x = x0; x < VW; x += VW) g.drawImage(img, x, y);
  },

  kapiCiz(g, x, y, ty, acik) {
    if (acik) { g.fillStyle = PAL.pas[1]; g.fillRect(x + 12, y, 3, TS); return; }                                    // açık: duvara yaslı
    g.fillStyle = PAL.tas[0]; for (let i = 1; i < 16; i += 4) g.fillRect(x + i, y, 2, TS); g.fillStyle = PAL.tas[1]; for (let i = 1; i < 16; i += 4) g.fillRect(x + i, y, 1, TS);
    if (ty % 2 === 0) { g.fillStyle = PAL.pas[2]; g.fillRect(x, y + 6, TS, 2); } else { g.fillStyle = PAL.kehribar[2]; g.fillRect(x + 7, y + 2, 2, 11); g.fillRect(x + 2, y + 7, 12, 2); g.fillRect(x + 5, y + 5, 6, 6); }
  },
  /* ---------------- ışık dekorları ---------------- */
  dekorCiz(D, g, tip, x, y, a, R) {
    const t = D.t, K = PAL.kristal, A = PAL.arduvaz;
    if (tip === 'bio') { for (let i = 0; i < 7; i++) { const h = 5 + (i * 5) % 8; for (let k = 0; k < h; k++) { g.fillStyle = k === h - 1 ? K[4] : k % 3 ? K[2] : K[3]; g.fillRect(x + i * 3 - 4 + Math.round(Math.sin(k / 3 + t / 30 + i) * 1.2), y - 1 - k, 1, 1); } } return true; }     // ışıyan yosun
    if (tip === 'isikSutun') { const boy = (a || 10) * TS; for (const [gen, al] of [[26, 0.07], [14, 0.08]]) { g.globalAlpha = al + Math.sin(t / 60 + x) * 0.015; g.fillStyle = PAL.tuz[1]; g.beginPath(); g.moveTo(x - gen * 0.4, y - TS); g.lineTo(x + gen * 0.4, y - TS); g.lineTo(x + gen + 18, y - TS + boy); g.lineTo(x - gen * 0.4 + 14, y - TS + boy); g.closePath(); g.fill(); } g.globalAlpha = 1; return true; }
    if (tip === 'ocakTas') { g.fillStyle = PAL.tas[0]; g.fillRect(x - 14, y - 30, 34, 30); g.fillStyle = PAL.tas[1]; g.fillRect(x - 16, y - 32, 38, 3); g.fillStyle = PAL.gece[0]; g.fillRect(x - 7, y - 20, 20, 20); for (let i = 0; i < 6; i++) { const h = 5 + ((t >> 2) + i * 5) % 7; g.fillStyle = i % 2 ? PAL.kehribar[3] : PAL.kehribar[2]; g.fillRect(x - 5 + i * 3, y - h, 3, h); } g.fillStyle = PAL.kehribar[4]; g.fillRect(x, y - 4, 5, 3); return true; }
    if (tip === 'suSutun') { const h = 27 * TS, k = Fener.gelgitK(D), dol = Math.round((0.12 + 0.76 * k) * h); g.fillStyle = PAL.pas[2]; g.fillRect(x, y - h, 14, h); g.fillStyle = PAL.gece[1]; g.fillRect(x + 2, y - h + 2, 10, h - 4); g.fillStyle = PAL.deniz[3]; g.fillRect(x + 2, y - 2 - dol, 10, dol); g.fillStyle = PAL.tuz[1]; g.fillRect(x + 2, y - 2 - dol, 10, 1); g.fillStyle = A[4]; g.fillRect(x + 3, y - h + 2, 1, h - 4);
      g.fillStyle = PAL.kehribar[2]; for (let i = 0; i < 27; i += 3) g.fillRect(x - 2, y - i * TS - 2, 18, 2); for (let i = 0; i < 5; i++) { const by = y - 4 - ((t * 0.7 + i * 61) % Math.max(1, dol)); g.fillStyle = PAL.deniz[4]; g.fillRect(x + 4 + (i * 3) % 7, Math.round(by), 1, 1); } return true; }      // cam sütun: dışarıdaki suyun yüksekliği
    return false;
  },
  isiklar(D, L, R, rx, ry) {
    if (typeof MagaraKimlik === 'object') MagaraKimlik.isiklar(D, L, R, rx, ry);
    for (const e of R.dekor) { const x = rx + e[1] * TS + 8, y = ry + (e[2] + 1) * TS;
      if (e[0] === 'bio') L.push({ x, y: y - 6, r: 52, g: 0.75, renk: PAL.kristal[4], sic: 0.06, acik: 0.85 });
      else if (e[0] === 'ocakTas') L.push({ x: x - 4, y: y - 8, r: 104 + (D.t % 11 < 5 ? 3 : 0), g: 0.95, sic: 0.16, acik: 0.92 });
      else if (e[0] === 'suSutun') { const k = Fener.gelgitK(D); for (let i = 0; i < 27; i += 5) L.push({ x, y: y - i * TS - 20, r: 44, g: i / 27 < 0.12 + 0.76 * k ? 0.7 : 0.4, renk: PAL.deniz[4], sic: 0.04, acik: 0.8 }); }
      else if (e[0] === 'isikSutun') { const boy = (e[3] || 10) * TS; for (let i = 0; i <= boy; i += 40) L.push({ x: x + i * 0.1, y: y - TS + i, r: 52, g: 0.6, renk: PAL.arduvaz[4], sic: 0.03, acik: 0.85 }); } }
  },
  /* gelgit göstergesi: tablo olmadan da görünür. Dar bir su borusu (şimdiki yükseklik), yön oku ve dönüşe kalan süreyi gösteren çubuk; tablo saniyeyi yazar */
  gosterge(c, D) {
    const o = D.aktif, G = Fener.gelgitDurum(D), k = Fener.gelgitK(D), x = 604, y = 52, h = 46, acele = G.kalan < 300 && (G.ad === 'alcak' || G.ad === 'yuksek');
    c.fillStyle = 'rgba(7,8,12,0.72)'; c.fillRect(x - 4, y - 4, 28, h + 16); c.fillStyle = PAL.gece[2]; c.fillRect(x, y, 9, h); c.fillStyle = PAL.deniz[4]; const d = Math.round(4 + (h - 8) * k); c.fillRect(x, y + h - d, 9, d); c.fillStyle = PAL.tuz[1]; c.fillRect(x, y + h - d, 9, 1);
    const yuk = G.ad === 'alcak' || G.ad === 'yukseliyor', oy = y + h / 2; if (!acele || (D.t >> 3) % 2) { c.fillStyle = acele ? PAL.kehribar[3] : PAL.sis[4]; for (let i = 0; i < 4; i++) c.fillRect(x + 16 - i, yuk ? oy - 4 + i * 2 : oy + 4 - i * 2, 1 + i * 2, 2); }     // sıradaki yön
    const T = FENER_AYAR.gelgit[{ alcak: 'alcak', yukseliyor: 'yukselis', yuksek: 'yuksek', iniyor: 'inis' }[G.ad]], oran = Math.min(1, G.kalan / T); c.fillStyle = PAL.gece[2]; c.fillRect(x, y + h + 4, 20, 3); c.fillStyle = acele ? PAL.kehribar[3] : PAL.deniz[4]; c.fillRect(x, y + h + 4, Math.round(20 * oran), 3);
  },
};
