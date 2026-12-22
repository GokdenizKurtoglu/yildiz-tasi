'use strict';
/* Yıldız Taşı: Yankı Mağaraları'nın oda kimlikleri ve ışık kaynakları (sağlamlaştırma 3b-3c).
   Her oda kendi arka planını (tür), ışık kaynaklarını ve karanlık düzeyini taşır; ormandaki ODA_KIMLIK gibi.
   Arka plan türleri (kodla, önbellekli, 320x180): kuyu (ay ışığı sızan kuyu ağzı) · maden (direkler, kirişler, raylar) · kristal (parlayan kümeler)
   · gol (durgun su, sarkıtlar) · baca (dikey kuyu, merdiven) · ocak (fırın kemerleri, kor) · dehliz (ıslak kara duvar) · garnizon (taş örme, sancak, meşale; aydınlık)
   · mezar (kireç beyazı oyuklar) · mahzen (tuğla kemerler, kırık fener camı) · esik (Tosun'un çentikleri).
   Işık dekorları: kandil (asılı yağ lambası) · kor (köz yığını) · ay (tavandaki yarıktan sızan soluk ışık) · mesale (duvar meşalesi). Var olanlar: kristal, mangal, ates. */
const MAGARA_KIMLIK = {
  magara_kuyu:          { arka: 'kuyu', karanlik: 0.78, dekor: [['ay', 13, 1, 17], ['kandil', 4, 9]] },
  magara_asansor:       { arka: 'baca', karanlik: 0.8, dekor: [['kandil', 6, 4], ['kandil', 18, 6]] },
  magara_kamp:          { arka: 'maden', karanlik: 0.62, dekor: [['kandil', 7, 3], ['kandil', 21, 3], ['kandil', 31, 3], ['kor', 13, 11]] },
  magara_ray:           { arka: 'maden', karanlik: 0.78, dekor: [['kandil', 8, 2], ['kandil', 26, 2], ['ay', 40, 1, 10]] },
  magara_damla:         { arka: 'gol', karanlik: 0.8, dekor: [['ay', 16, 1, 13], ['kandil', 3, 4]] },
  magara_kristal:       { arka: 'kristal', karanlik: 0.76, dekor: [] },
  magara_galeri:        { arka: 'kristal', karanlik: 0.78, dekor: [['kandil', 4, 5], ['kandil', 30, 5]] },
  magara_tosun:         { arka: 'esik', karanlik: 0.74, dekor: [['kor', 18, 15], ['kandil', 10, 6]] },
  magara_mezar:         { arka: 'mezar', karanlik: 0.84, dekor: [['ay', 11, 1, 12]] },
  magara_gol:           { arka: 'gol', karanlik: 0.8, dekor: [['ay', 20, 1, 12], ['kandil', 36, 5]] },
  magara_ocak:          { arka: 'ocak', karanlik: 0.74, dekor: [['kor', 6, 13], ['kor', 28, 13], ['kandil', 17, 3]] },
  magara_can:           { arka: 'kristal', karanlik: 0.76, dekor: [['ay', 11, 1, 15]] },
  magara_sarkit:        { arka: 'baca', karanlik: 0.8, dekor: [['kandil', 4, 8], ['kandil', 15, 18], ['ay', 10, 1, 31]] },
  magara_sumuk:         { arka: 'dehliz', karanlik: 0.82, dekor: [['kandil', 26, 4]] },
  magara_kopru:         { arka: 'baca', karanlik: 0.78, dekor: [['kandil', 5, 6], ['kandil', 34, 6], ['ay', 20, 1, 13]] },
  magara_garnizon_kapi: { arka: 'garnizon', karanlik: 0.42, dekor: [['mesale', 5, 10], ['mesale', 20, 10]] },
  magara_garnizon:      { arka: 'garnizon', karanlik: 0.36, dekor: [['mesale', 6, 9], ['mesale', 16, 9], ['mesale', 26, 9], ['kandil', 12, 3]] },
  magara_barut:         { arka: 'garnizon', karanlik: 0.5, dekor: [['mesale', 14, 10]] },
  magara_avlu:          { arka: 'garnizon', karanlik: 0.48, dekor: [['mesale', 6, 10], ['mesale', 30, 10]] },
  magara_duman:         { arka: 'mahzen', karanlik: 0.62, dekor: [['mesale', 4, 10], ['mesale', 30, 10]] },
};
for (const [id, K] of Object.entries(MAGARA_KIMLIK)) { const O = ORMAN.odalar[id]; if (!O) continue; O.kimlik = Object.assign(O.kimlik || {}, { magara: K.arka }); O.karanlik = K.karanlik; O.dekor = [...(O.dekor || []), ...K.dekor]; }

const MagaraKimlik = {
  _arka: {},
  /* arka plan: odanın türüne göre (kaya dokusu koyu, yapılar orta tonda; ön plandaki kayadan ayrılsın diye bir kat koyu) */
  arka(tur) {
    if (this._arka[tur]) return this._arka[tur];
    const S = Sanat, G = PAL.gece, P = S.tampon(VW, VH), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < VW && y < VH) P.set(x, y, c); };
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
      const n = S.gurultu(x / 22, y / 10, 71) * 0.6 + S.gurultu(x / 6, y / 5, 72) * 0.4;
      set(x, y, S.ton([G[0], G[1], G[2]], 0.2 + n * (tur === 'garnizon' ? 1.6 : 1.2), x, y));
    }
    const kutu = (x0, y0, w, h, c) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, c); };
    const daire = (cx, cy, r, c, ic) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r) set(cx + x, cy + y, ic && d < r - 1 ? ic : c); } };
    const sarkitlar = (n, renk) => { for (let i = 0; i < n; i++) { const cx = S.hash(i, 1, 73) * VW | 0, uz = 8 + S.hash(i, 2, 73) * 40, gen = 1 + S.hash(i, 3, 73) * 4;
      for (let y = 0; y < uz; y++) { const yar = gen * (1 - y / uz); for (let x = -Math.ceil(yar); x <= yar; x++) set(cx + x, y, renk); } } };
    if (tur === 'kuyu') {                                                  // kuyu ağzı: yukarıda dairesel ağız, ay ışığı, sarkan ip
      for (let y = 0; y < 70; y++) { const yar = 26 + y * 0.35; for (let x = -yar; x <= yar; x++) set(160 + Math.round(x), y, S.ton([G[1], G[2], PAL.tas[0]], 1.4 - y / 70, x, y)); }
      daire(160, 6, 16, PAL.sis[2], PAL.sis[1]); daire(160, 6, 9, PAL.sis[3], PAL.sis[4]);
      for (let y = 0; y < 120; y++) set(166, y, y % 7 ? PAL.kabuk[2] : PAL.kabuk[3]);
      for (let y = 60; y < VH; y++) for (let x = -3; x <= 3; x++) if (S.hash(x, y, 74) > 0.6) set(160 + x * 9 + Math.round(Math.sin(y / 9) * 2), y, PAL.tas[0]);
    } else if (tur === 'maden') {                                          // direkler, kirişler, asılı lamba silüetleri
      for (let k = 0; k < 5; k++) { const x0 = 18 + k * 72; kutu(x0, 34, 5, 146, PAL.kabuk[1]); kutu(x0 + 1, 34, 1, 146, PAL.kabuk[2]); kutu(x0 + 40, 34, 5, 146, PAL.kabuk[1]); kutu(x0 - 4, 30, 54, 5, PAL.kabuk[1]); kutu(x0 - 4, 30, 54, 1, PAL.kabuk[2]);
        for (let i = 0; i < 12; i++) set(x0 + 6 + i * 3, 35 + i * 2, PAL.kabuk[0]); }
      sarkitlar(14, G[2]); kutu(0, 168, VW, 2, PAL.pas[1]);
    } else if (tur === 'kristal') {                                        // derinde parlayan kristal kümeleri
      sarkitlar(10, G[2]);
      for (let i = 0; i < 9; i++) { const cx = 20 + S.hash(i, 5, 75) * 280 | 0, by = 120 + S.hash(i, 6, 75) * 50 | 0, h = 18 + S.hash(i, 7, 75) * 34 | 0;
        for (let j = -2; j <= 2; j++) { const hh = h - Math.abs(j) * 7; for (let y = 0; y < hh; y++) { const w = Math.max(1, 3 - y / hh * 3) | 0; for (let x = -w; x <= w; x++) set(cx + j * 6 + x, by - y, x === -w ? PAL.kristal[3] : y > hh - 3 ? PAL.kristal[4] : PAL.kristal[1 + (j & 1)]); } } }
    } else if (tur === 'gol') {                                            // durgun su: yansıyan sarkıtlar, ince ışık çizgileri
      sarkitlar(18, G[2]);
      for (let y = 128; y < VH; y++) for (let x = 0; x < VW; x++) set(x, y, (y * 3 + (x >> 2)) % 23 === 0 ? PAL.kristal[1] : S.gurultu(x / 30, (y - 128) / 3, 81) > 0.6 ? G[1] : G[0]);
      kutu(0, 127, VW, 1, PAL.kristal[2]);
    } else if (tur === 'baca') {                                           // dikey kuyu: karşı duvarda merdiven, halat
      kutu(120, 0, 80, VH, G[0]); for (let y = 6; y < VH; y += 9) kutu(140, y, 22, 2, PAL.kabuk[1]); kutu(140, 0, 2, VH, PAL.kabuk[2]); kutu(160, 0, 2, VH, PAL.kabuk[2]);
      for (let y = 0; y < VH; y++) set(185 + Math.round(Math.sin(y / 14) * 2), y, PAL.kabuk[2]);
    } else if (tur === 'ocak') {                                           // fırın kemerleri, içlerinde kor
      for (let k = 0; k < 4; k++) { const cx = 40 + k * 80; for (let y = 0; y < 50; y++) { const yar = Math.sqrt(Math.max(0, 900 - (y - 50) * (y - 50) * 0.36)); for (let x = -yar; x <= yar; x++) set(cx + Math.round(x), 100 + y, Math.abs(x) > yar - 3 ? PAL.tas[0] : y > 40 ? (S.hash(x | 0, y, 76) > 0.5 ? PAL.tehlike[0] : PAL.kehribar[0]) : G[0]); } }
      sarkitlar(10, G[2]);
    } else if (tur === 'dehliz') {                                         // ıslak, kara, parıldayan damlalar
      for (let i = 0; i < 40; i++) { const x = S.hash(i, 8, 77) * VW | 0, uz = 20 + S.hash(i, 9, 77) * 90; for (let y = 0; y < uz; y++) set(x, y, y % 11 === 0 ? PAL.kristal[1] : PAL.yaprak[0]); }
    } else if (tur === 'garnizon') {                                       // taş örme duvar, sancaklar, silah askıları (aydınlık)
      for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) { const sira = (y / 10) | 0, kay = sira & 1 ? 9 : 0, derz = y % 10 === 9 || (x + kay) % 18 === 17;
        set(x, y, derz ? G[1] : S.ton([G[2], PAL.tas[0], PAL.tas[1]], 1.4 + S.gurultu(x / 8, y / 8, 78) * 0.8 - Math.max(0, y - 90) / 90 * 1.3, x, y)); }   // duvarın dibi gölgede (zemin seçilsin)
      for (let k = 0; k < 3; k++) { const x0 = 40 + k * 110; kutu(x0, 20, 24, 56, PAL.tehlike[0]); kutu(x0 + 2, 20, 20, 52, PAL.tehlike[1]); for (let i = 0; i < 6; i++) kutu(x0 + 2 + i * 3, 72 + (i & 1) * 3, 2, 4, PAL.tehlike[1]);
        daire(x0 + 12, 40, 6, PAL.kehribar[2], PAL.kehribar[1]); kutu(x0 - 2, 18, 28, 3, PAL.kabuk[2]); }
      for (let k = 0; k < 6; k++) { const x0 = 20 + k * 52; kutu(x0, 104, 2, 40, PAL.kabuk[2]); kutu(x0 - 2, 102, 6, 3, PAL.tas[1]); }
    } else if (tur === 'mezar') {                                          // kireç beyazı, oyuklar
      for (let y = 20; y < VH; y++) for (let x = 0; x < VW; x++) { const n = S.gurultu(x / 9, y / 7, 79), cat = Math.abs(((x * 0.6 + y + S.gurultu(x / 6, y / 6, 80) * 20) % 37) - 18) < 0.7;
        set(x, y, cat ? G[1] : S.ton([G[2], PAL.tas[0], PAL.tas[1]], 0.9 + n * 1.1 - Math.max(0, 60 - y) / 60, x, y)); }               // kireçle sıvanmış, çatlak duvar
      for (let k = 0; k < 6; k++) { const x0 = 22 + k * 50, y0 = 70 + (k & 1) * 18; kutu(x0, y0, 18, 24, G[0]); kutu(x0, y0, 18, 1, G[1]); kutu(x0 + 6, y0 + 8, 6, 1, PAL.kemik[0]); }   // oyuklar (dört çentik)
    } else if (tur === 'mahzen') {                                         // tuğla kemerler, kırık fener camı
      for (let k = 0; k < 3; k++) { const cx = 55 + k * 105; for (let y = 0; y < 120; y++) for (let x = -44; x <= 44; x++) { const r = Math.hypot(x, Math.max(0, 60 - y)); if (r > 44 || r < 36 && y < 60 || Math.abs(x) < 36 && y >= 60) continue; set(cx + x, 30 + y, ((x + 44) >> 2) % 2 ? PAL.pas[0] : PAL.pas[1]); } }
      daire(160, 70, 22, PAL.kehribar[1], G[1]); for (let i = 0; i < 30; i++) set(150 + i, 56 + ((i * 7) % 26), PAL.kemik[0]);
    } else if (tur === 'esik') {                                           // çentikli kaya: otuz çentik
      for (let i = 0; i < 30; i++) kutu(60 + i * 7, 60 + (i % 5 === 4 ? -3 : 0), 1, i % 5 === 4 ? 16 : 10, PAL.kemik[0]);
      sarkitlar(10, G[2]);
    }
    return (this._arka[tur] = P.bitir());
  },
  arkaCiz(g, D, kx, ky, R) {
    const tur = R.kimlik && R.kimlik.magara; if (!tur) return false;
    const img = this.arka(tur), ox = -Math.round(((kx * 0.18) % VW + VW) % VW);
    g.drawImage(img, ox, 0); g.drawImage(img, ox + VW, 0); return true;
  },
  /* ışık dekorları */
  dekorCiz(D, g, tip, x, y, a) {
    const t = D.t, K = PAL.kehribar;
    if (tip === 'kandil') { g.fillStyle = PAL.tas[0]; g.fillRect(x, y - 14, 1, 10); g.fillStyle = PAL.tas[1]; g.fillRect(x - 2, y - 4, 5, 1); g.fillRect(x - 2, y + 2, 5, 1);
      g.fillStyle = K[(t >> 3) % 5 ? 3 : 4]; g.fillRect(x - 1, y - 3, 3, 5); g.fillStyle = K[4]; g.fillRect(x, y - 2, 1, 2); return true; }
    if (tip === 'kor') { for (let i = 0; i < 9; i++) { const k = (i * 37 + (t >> 2)) % 11; g.fillStyle = k < 2 ? K[4] : k < 6 ? K[2] : PAL.tehlike[1]; g.fillRect(x - 6 + i + (i & 1), y - 2 - (i % 3 === 0 ? 1 : 0), 2, 2); }
      g.fillStyle = PAL.tas[0]; g.fillRect(x - 7, y, 15, 1); if ((t >> 4) % 3 === 0) { g.fillStyle = K[3]; g.fillRect(x + ((t >> 2) % 7) - 3, y - 6 - ((t >> 2) % 5), 1, 1); } return true; }
    if (tip === 'mesale') { g.fillStyle = PAL.kabuk[2]; g.fillRect(x, y - 6, 2, 10); g.fillStyle = PAL.tas[1]; g.fillRect(x - 1, y - 6, 4, 1);
      const f = (t >> 2) % 3; g.fillStyle = PAL.tehlike[1]; g.fillRect(x - 1, y - 11, 4, 5); g.fillStyle = K[3]; g.fillRect(x, y - 12 - f, 2, 5); g.fillStyle = K[4]; g.fillRect(x, y - 9, 2, 2); return true; }
    if (tip === 'ay') { const boy = (a || 10) * TS; g.globalAlpha = 0.12 + Math.sin(t / 70) * 0.02; g.fillStyle = PAL.sis[4];
      for (let i = 0; i < boy; i += 2) { const w = 6 + i * 0.12; g.fillRect(Math.round(x - w / 2), y + i - TS, Math.round(w), 2); } g.globalAlpha = 1;
      g.fillStyle = PAL.sis[3]; g.fillRect(x - 3, y - TS, 7, 1); return true; }                         // tavandaki yarıktan sızan ay ışığı
    if (tip === 'olu') { const k = Math.sin(t / 40 + x) * 0.05; g.globalAlpha = 0.16 + k; g.fillStyle = PAL.sis[4];          // unutulmuş: soluk, kımıldamayan bir gölge
      g.fillRect(x - 3, y - 28, 7, 6); g.fillRect(x - 4, y - 22, 9, 14); g.fillRect(x - 3, y - 8, 3, 8); g.fillRect(x + 1, y - 8, 3, 8); g.globalAlpha = 1; return true; }
    return false;
  },
  isiklar(D, L, R, rx, ry) {
    for (const e of R.dekor) { const x = rx + e[1] * TS + 8, y = ry + (e[2] + 1) * TS;
      if (e[0] === 'kandil') L.push({ x, y: y - TS + 2, r: 62, g: 0.85, sic: 0.12, acik: 0.9 });
      else if (e[0] === 'kor') L.push({ x, y: y - 6, r: 50, g: 0.8, renk: PAL.kehribar[1], sic: 0.16, acik: 0.85 });
      else if (e[0] === 'mesale') L.push({ x, y: y - 26, r: 86, g: 0.95, sic: 0.1, acik: 0.92 });
      else if (e[0] === 'ay') { const boy = (e[3] || 10) * TS; for (let i = 0; i <= boy; i += 48) L.push({ x, y: y - TS + i, r: 40 + i * 0.12, g: 0.55, renk: PAL.sis[4], sic: 0.05, acik: 0.8 }); }
      else if (e[0] === 'ates') L.push({ x, y: y - 8, r: 70, g: 0.9, sic: 0.14, acik: 0.9 });
    }
  },
};
