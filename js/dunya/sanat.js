'use strict';
/* Yıldız Taşı: dünya prototipinin kodla çizimi (Phase 2). ART_DIRECTION'a göre:
   - Palet: 16 ortak çekirdek + 16 orman rengi (32). Yeni renk eklenmez.
   - Ton geçişleri 4x4 Bayer dithering ile; düz yüzeylerde dithering yok.
   - Işık: düşük çözünürlüklü (160x90) ışık haritası, dithering'le nicelenir, 2 kat büyütülür. Işık hem aydınlatır hem ısıtır.
   - Karakterler js/dunya/figur.js'te (iskelet tabanlı üretici).
   Statik katmanlar (oda karoları, arka planlar, karakter kareleri) bir kez çizilip önbelleğe alınır. */
const PAL = {
  gece: ['#07080c', '#0c1118', '#121b24'],
  tas: ['#393b40', '#6c685b'],
  kehribar: ['#4a2414', '#8a4a1c', '#cf7d2e', '#f0b85a', '#faeab8'],
  ten: ['#4a2e26', '#9a6a50', '#d8a886'],
  tehlike: ['#4a1016', '#8e2420', '#d9513a'],
  sis: ['#1c2a33', '#2b3d45', '#44595c', '#6b8582', '#a9c4bc'],
  yaprak: ['#0b120f', '#13201a', '#1f3024', '#34432b', '#5e5a32'],
  kabuk: ['#120e10', '#241a1b', '#3b2a25', '#5e4231', '#8c6440'],
  kemik: ['#c9c2a8'],
};
const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const RGB = {};
for (const k in PAL) for (const h of PAL[k]) RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

const Sanat = {
  hash(x, y, s = 0) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  },
  gurultu(x, y, s = 0) {          // yumuşak değer gürültüsü 0..1
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = this.hash(xi, yi, s), b = this.hash(xi + 1, yi, s), c = this.hash(xi, yi + 1, s), d = this.hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  },
  tuval(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; },
  /* piksel tamponu: ImageData üstüne palet rengiyle yaz */
  tampon(w, h) {
    const T = this.tuval(w, h), img = T.g.createImageData(w, h), D = img.data;
    return {
      w, h, c: T.c,
      set(x, y, hex, a = 255) { if (x < 0 || y < 0 || x >= w || y >= h || !hex) return; const r = RGB[hex], i = (y * w + x) * 4; D[i] = r[0]; D[i + 1] = r[1]; D[i + 2] = r[2]; D[i + 3] = a; },
      get(x, y) { if (x < 0 || y < 0 || x >= w || y >= h) return 0; return D[(y * w + x) * 4 + 3]; },
      rect(x, y, rw, rh, hex) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) this.set(x + i, y + j, hex); },
      bitir() { T.g.putImageData(img, 0, 0); return T.c; },
      img, D,
    };
  },
  /* rampada kesirli ton → dithering'li renk. Geçişin yalnız orta %30'unda dithering (bantlama). */
  ton(ramp, v, x, y) {
    const n = ramp.length - 1; v = Math.max(0, Math.min(n, v));
    const i = Math.floor(v), f = v - i;
    if (i >= n) return ramp[n];
    const t = (BAYER4[y & 3][x & 3] + 0.5) / 16, f2 = f < 0.35 ? 0 : f > 0.65 ? 1 : (f - 0.35) / 0.3;
    return f2 > t ? ramp[i + 1] : ramp[i];
  },

  /* ---------------- oda karoları ---------------- */
  odaKarolari(oda, katiMi) {
    const W = oda.w * TS, H = oda.h * TS, P = this.tampon(W, H), odun = oda.malzeme === 'odun';
    const toprak = (tx, ty) => katiMi(tx, ty) === '#';
    // yüzeye uzaklık (karo): derin iç kısımlar koyulaşır
    const der = [];
    for (let ty = 0; ty < oda.h; ty++) { der.push([]); for (let tx = 0; tx < oda.w; tx++) {
      let d = 9; for (let r = 1; r <= 3 && d === 9; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!toprak(tx + i, ty + j)) d = Math.min(d, r);
      der[ty].push(d === 9 ? 4 : d);
    } }
    const KAB = PAL.kabuk, YAP = PAL.yaprak, G = PAL.gece;
    for (let ty = 0; ty < oda.h; ty++) for (let tx = 0; tx < oda.w; tx++) {
      const ch = oda.ham(tx, ty), X0 = tx * TS, Y0 = ty * TS, GX = (oda.x + tx) * TS, GY = (oda.y + ty) * TS;
      if (ch === '#' || (ch === 'C' && katiMi(tx, ty) === '#')) {
        const ust = !toprak(tx, ty - 1) && oda.ham(tx, ty - 1) !== 'C', alt = !toprak(tx, ty + 1), sol = !toprak(tx - 1, ty), sag = !toprak(tx + 1, ty);
        for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) {
          const x = X0 + px, y = Y0 + py, gx = GX + px, gy = GY + py;
          let col;
          if (ch === 'C') {                                         // çatlak duvar: harçlı taş, çatlaklar
            const sira = (py >> 3), kay = sira & 1 ? 4 : 0, derz = py % 8 === 7 || (px + kay + (tx & 1) * 8) % 8 === 7;
            col = derz ? G[1] : (py % 8 === 0 || (px + kay) % 8 === 0) ? PAL.tas[1] : PAL.tas[0];
            const cr = Math.abs(((gy * 3 + Math.floor(this.gurultu(gx / 5, gy / 9, 3) * 9)) % 23) - (gx % 23));
            if (cr < 1) col = G[0];
          } else if (odun) {                                        // ağaç içi: dikey lif, halkalar
            const lif = this.gurultu(gx / 2.2, gy / 18, 5), v = 1.2 + lif * 1.6 - der[ty][tx] * 0.35;
            col = this.ton([KAB[0], KAB[1], KAB[2], KAB[3]], v, x, y);
            if ((gx + Math.floor(this.gurultu(gx / 9, gy / 40, 8) * 6)) % 11 === 0) col = KAB[1];
          } else {                                                  // toprak ve kök
            const n = this.gurultu(gx / 9, gy / 7, 1), v = 1.25 + n * 0.9 - der[ty][tx] * 0.3;
            col = this.ton([G[1], KAB[0], KAB[1], KAB[2]], v, x, y);
            if (this.hash(gx >> 2, gy >> 1, 9) > 0.995) { col = PAL.tas[0]; }
          }
          if (ust && ch === '#') {                                  // yüzey: yosun ya da kabuk
            if (odun) { if (py === 0) col = KAB[3]; else if (py === 1) col = this.hash(gx, gy, 2) > 0.7 ? KAB[4] : KAB[3]; else if (py < 4) col = this.ton([KAB[1], KAB[2]], 1.4 - py * 0.3, x, y); }
            else {
              const yos = 3 + Math.floor(this.gurultu(gx / 5, 0, 4) * 3);
              if (py === 0) col = this.hash(gx, gy, 3) > 0.55 ? YAP[4] : YAP[3];
              else if (py < yos) col = this.ton([YAP[1], YAP[2], YAP[3]], 2.2 - py * 0.45, x, y);
              else if (py === yos) col = this.hash(gx, 0, 6) > 0.5 ? YAP[1] : col;
            }
          }
          if (sol && px === 0 || sag && px === TS - 1) col = G[0];
          else if (sol && px === 1 || sag && px === TS - 2) col = odun ? KAB[1] : G[1];
          if (alt && py === TS - 1) col = G[0];
          P.set(x, y, col);
        }
        if (ust && ch === '#' && !odun) for (let px = 0; px < TS; px++) {      // çimen ve ot sapları üst karoya taşar
          const gx = GX + px, r = this.hash(gx, GY, 7);
          if (r > 0.72) { const h = 1 + Math.floor(this.hash(gx, GY, 8) * (r > 0.93 ? 5 : 3)); for (let k = 1; k <= h; k++) P.set(X0 + px, Y0 - k, k === h ? YAP[4] : YAP[3]); }
        }
        if (alt) for (let px = 2; px < TS - 2; px++) {              // sarkan kökler
          const gx = GX + px, r = this.hash(gx, GY, 11);
          if (r > 0.86) { const h = 2 + Math.floor(this.hash(gx, GY, 12) * 6); for (let k = 0; k < h; k++) P.set(X0 + px + (k > 3 ? 1 : 0), Y0 + TS + k, odun ? KAB[2] : KAB[1]); }
        }
      } else if (ch === '=') {                                      // dal: ağır, yaşlı, uçları incelen
        const solU = oda.ham(tx - 1, ty) !== '=', sagU = oda.ham(tx + 1, ty) !== '=';
        for (let px = 0; px < TS; px++) {
          const gx = GX + px, kal = (solU && px < 3) || (sagU && px > TS - 4);
          for (let py = 0; py < 6; py++) {
            if (kal && (py === 0 || py >= 4)) continue;
            let col = py === 0 ? (this.hash(gx, 1, 3) > 0.6 ? KAB[4] : KAB[3]) : py < 3 ? KAB[3] : py < 4 ? KAB[2] : py === 4 ? KAB[1] : G[0];
            if (py > 0 && py < 4 && this.hash(gx >> 1, py, 5) > 0.9) col = KAB[1];
            P.set(X0 + px, Y0 + py, col);
          }
          if (this.hash(gx, GY, 13) > 0.8) { P.set(X0 + px, Y0 - 1, YAP[3]); if (this.hash(gx, GY, 14) > 0.5) P.set(X0 + px, Y0 - 2, YAP[2]); }
        }
      } else if (ch === '^') {                                      // diken: koyu sap, kemik uçlar
        for (let px = 0; px < TS; px++) {
          const gx = GX + px, k = (gx % 5), uz = 6 + Math.floor(this.hash(gx >> 2, GY, 15) * 4);
          for (let py = TS - 1; py >= TS - uz; py--) {
            const tep = TS - uz, gen = Math.max(0, 2 - Math.floor((py - tep) / 2));
            if (Math.abs(k - 2) > 2 - gen && py < TS - 3) continue;
            P.set(X0 + px, Y0 + py, py <= tep + 1 && k === 2 ? PAL.kemik[0] : py < tep + 4 ? PAL.tas[1] : YAP[1]);
          }
        }
      }
    }
    return P.bitir();
  },

  /* ---------------- arka planlar (bölge başına bir kez) ---------------- */
  _arka: null,
  arka() {
    if (this._arka) return this._arka;
    const A = {};
    // gökyüzü: gece rampası sise iner; ay ve az yıldız
    { const P = this.tampon(VW, VH), R = [PAL.gece[0], PAL.gece[1], PAL.gece[2], PAL.sis[0], PAL.sis[1]];
      for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) P.set(x, y, this.ton(R, Math.pow(y / VH, 1.4) * 4.2, x, y));
      for (let i = 0; i < 70; i++) { const x = this.hash(i, 1, 21) * VW | 0, y = this.hash(i, 2, 21) * 90 | 0; P.set(x, y, this.hash(i, 3, 21) > 0.8 ? PAL.kemik[0] : PAL.sis[2]); }
      const mx = 246, my = 34;
      for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
        const d = Math.hypot(x, y);
        if (d <= 8.5) P.set(mx + x, my + y, x + y > 4 ? PAL.sis[4] : (x - y > 8 ? PAL.sis[3] : PAL.kemik[0]));
        else if (d <= 13 && (BAYER4[(my + y) & 3][(mx + x) & 3] / 16) > (d - 8.5) / 4.5 + 0.35) P.set(mx + x, my + y, PAL.sis[1]);
      }
      A.gok = P.bitir(); }
    // orman silüet şeritleri (yatay döşenir): gövde + yuvarlak, gürültülü taç; üst kenarda bir ton açık sınır
    const serit = (w, h, s, renk, n, rmin, rmax, ust) => {
      const dolu = new Uint8Array(w * h), isle = (x, y) => { x = ((x % w) + w) % w; if (y >= 0 && y < h) dolu[y * w + x] = 1; };
      for (let i = 0; i < n; i++) {
        const x = Math.floor(this.hash(i, s, 31) * w), r = rmin + this.hash(i, s, 32) * (rmax - rmin), cy = ust + this.hash(i, s, 33) * h * 0.35, tw = Math.max(2, Math.round(r / 5));
        for (let y = Math.floor(cy); y < h; y++) for (let k = 0; k < tw; k++) isle(x + k - (tw >> 1), y);
        for (let j = 0; j < 4; j++) {
          const cx2 = x + (j - 1.5) * r * 0.45, cy2 = cy - this.hash(i * 4 + j, s, 34) * r * 0.5, rr = r * (0.55 + this.hash(i * 4 + j, s, 35) * 0.4);
          for (let y = Math.floor(cy2 - rr - 2); y <= cy2 + rr + 2; y++) for (let xx = Math.floor(cx2 - rr - 2); xx <= cx2 + rr + 2; xx++)
            if (Math.hypot(xx - cx2, (y - cy2) * 1.15) < rr * (0.82 + this.gurultu(xx / 5, y / 5, s + 7) * 0.35)) isle(xx, y);
        }
      }
      for (let y = h - 18; y < h; y++) for (let x = 0; x < w; x++) isle(x, y);
      const P = this.tampon(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (dolu[y * w + x]) P.set(x, y, y > 0 && !dolu[(y - 1) * w + x] ? renk[1] : renk[0]);
      return P.bitir();
    };
    A.uzak = serit(640, 150, 1, [PAL.gece[2], PAL.sis[0]], 34, 14, 26, 24);
    A.orta = serit(640, 170, 2, [PAL.gece[1], PAL.gece[2]], 16, 22, 38, 34);
    // sis şeritleri: dithering'li bulut kümeleri (saydam arka)
    const sis = (s, renk, esik) => {
      const P = this.tampon(320, 56);
      for (let y = 0; y < 56; y++) for (let x = 0; x < 320; x++) {
        const n = this.gurultu(x / 26, y / 9, s) * 0.7 + this.gurultu(x / 9, y / 5, s + 1) * 0.3, kenar = 1 - Math.abs(y - 28) / 28;
        if (n * kenar > esik + (BAYER4[y & 3][x & 3] / 16) * 0.22) P.set(x, y, renk);
      }
      return P.bitir();
    };
    A.sis1 = sis(41, PAL.sis[3], 0.36); A.sis2 = sis(43, PAL.sis[2], 0.3);
    // Fısıltı Kayını: işaret yapısı (her odadan görünür)
    { const w = 150, h = 420, P = this.tampon(w, h), cx = 75;
      for (let y = 0; y < h; y++) {
        const yar = y < 110 ? 0 : 26 + Math.max(0, (y - 330) * 0.35);
        for (let x = 0; x < w; x++) {
          const dx = Math.abs(x - cx);
          if (y >= 110 && dx <= yar) P.set(x, y, this.ton([PAL.gece[2], PAL.sis[0]], 0.6 + this.gurultu(x / 3, y / 30, 51) * 0.9 - dx / yar * 0.5, x, y));
          const tac = Math.hypot((x - cx) / 74, (y - 78) / 70) - this.gurultu(x / 11, y / 11, 52) * 0.3;
          if (y < 160 && tac < 0.78) P.set(x, y, tac > 0.7 && (BAYER4[y & 3][x & 3] / 16) < 0.5 ? PAL.sis[0] : PAL.gece[2]);
        }
      }
      // gövdede dört köşeli yıldız: sönük
      for (let k = -4; k <= 4; k++) { P.set(cx + k, 220, PAL.sis[2]); P.set(cx, 220 + k, PAL.sis[2]); }
      A.kayin = P.bitir(); }
    // ağaç içi duvarı
    { const P = this.tampon(VW, VH);
      for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
        const n = this.gurultu(x / 3, y / 40, 61), kenar = Math.min(x, VW - x) / 90;
        P.set(x, y, this.ton([PAL.gece[0], PAL.kabuk[0], PAL.kabuk[1]], n * 1.2 + Math.min(1, kenar) * 0.35, x, y));
      }
      A.ic = P.bitir(); }
    return (this._arka = A);
  },

  /* karakterler: js/dunya/figur.js (Figur) */
  /* unutulmuş: yüzsüz, sisten bir silüet */
  _hayalet: null,
  hayalet() {
    if (this._hayalet) return this._hayalet;
    const P = this.tampon(16, 36);
    for (let y = 0; y < 36; y++) for (let x = 0; x < 16; x++) {
      const bas = Math.hypot(x - 8, y - 5) < 4.2, govde = y > 8 && Math.abs(x - 8) < 3 + Math.min(4, (y - 8) / 5);
      if ((bas || govde) && (BAYER4[y & 3][x & 3] / 16) < 0.62 - (y > 28 ? (y - 28) / 14 : 0)) P.set(x, y, y < 10 ? PAL.sis[4] : PAL.sis[3]);
    }
    return (this._hayalet = P.bitir());
  },

  /* ---------------- ışık haritası ---------------- */
  _isik: null,
  isikCiz(g, isiklar, karanlik) {
    if (!this._isik) { const T = this.tuval(160, 90); this._isik = { ...T, img: T.g.createImageData(160, 90) }; }
    const L = this._isik, D = L.img.data, KR = RGB[PAL.gece[0]];
    const ls = isiklar.map(l => ({ x: l.x, y: l.y, r: l.r, r2: l.r * l.r, g: l.g ?? 1, c: RGB[l.renk || PAL.kehribar[2]], sic: l.sic ?? 0.16 }));
    for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) {
      const px = x * 2 + 1, py = y * 2 + 1;
      let I = 0, L0 = null;
      for (const l of ls) { const dx = px - l.x, dy = py - l.y, d2 = dx * dx + dy * dy; if (d2 < l.r2) { const v = (1 - Math.sqrt(d2) / l.r) * l.g; if (v > I) { I = v; L0 = l; } } }
      const q = Math.min(4, Math.floor(I * 4.6 + BAYER4[y & 3][x & 3] / 16)) / 4;
      const kar = karanlik * (1 - q), sic = L0 ? L0.sic * q : 0, a = kar + sic, i = (y * 160 + x) * 4;
      if (a <= 0.003) { D[i + 3] = 0; continue; }
      const c = L0 ? L0.c : KR;
      D[i] = (KR[0] * kar + c[0] * sic) / a; D[i + 1] = (KR[1] * kar + c[1] * sic) / a; D[i + 2] = (KR[2] * kar + c[2] * sic) / a; D[i + 3] = Math.min(255, a * 255);
    }
    L.g.putImageData(L.img, 0, 0);
    g.drawImage(L.c, 0, 0, 320, 180);
  },
};
