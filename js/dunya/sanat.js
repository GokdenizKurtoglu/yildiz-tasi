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
  // Phase 5.2 Yankı Mağaraları bölge renkleri (ART > 2.2 taslağından kesinleşti): camgöbeği kristal ve pas; kömür gece ve taş rampalarından
  kristal: ['#0f2a2f', '#1d4a52', '#2f7c80', '#4fb3b0', '#7fe0d8'],
  pas: ['#2a1712', '#4b2a1c', '#7a4428'],
};
const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const RGB = {};
for (const k in PAL) for (const h of PAL[k]) RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

const Sanat = {
  /* iki rengi karıştır (k: 0 → a, 1 → b); vuruş parlaması çizimi örtmesin diye (sağlamlaştırma 2a). Önbellekli. */
  _karis: new Map(),
  karis(a, b, k) {
    if (!(k > 0)) return a; if (k >= 1) return b;
    const q = Math.round(k * 8) / 8, key = a + b + q; let r = this._karis.get(key); if (r) return r;
    const h = c => /^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : null, A = h(a), B = h(b);
    r = A && B ? '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join('') : b;
    this._karis.set(key, r); return r;
  },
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
    const W = oda.w * TS, H = oda.h * TS, P = this.tampon(W, H), odun = oda.malzeme === 'odun', kaya = oda.malzeme === 'kaya', kiyi = oda.malzeme === 'kiyi';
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
      if (ch === 'Q' && katiMi(tx, ty) === '#') {                    // kristal duvar (Yankı Çanı ya da kazma kırar): camgöbeği yüzeyler
        for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) { const gx = GX + px, gy = GY + py, f = ((gx * 2 + gy) % 9 < 4) ? 1 : 0, n = this.gurultu(gx / 4, gy / 4, 31);
          P.set(X0 + px, Y0 + py, n > 0.72 ? PAL.kristal[4] : n > 0.5 ? PAL.kristal[3] : f ? PAL.kristal[2] : PAL.kristal[1]); }
        continue;
      }
      if (ch === '#' || ((ch === 'C' || ch === 'Ğ' || ch === 'Ü') && katiMi(tx, ty) === '#')) {
        const ust = !toprak(tx, ty - 1) && oda.ham(tx, ty - 1) !== 'C', alt = !toprak(tx, ty + 1), sol = !toprak(tx - 1, ty), sag = !toprak(tx + 1, ty);
        for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) {
          const x = X0 + px, y = Y0 + py, gx = GX + px, gy = GY + py;
          let col;
          if (ch === 'C') {                                         // çatlak duvar: harçlı taş, çatlaklar
            const sira = (py >> 3), kay = sira & 1 ? 4 : 0, derz = py % 8 === 7 || (px + kay + (tx & 1) * 8) % 8 === 7;
            col = derz ? G[1] : (py % 8 === 0 || (px + kay) % 8 === 0) ? PAL.tas[1] : PAL.tas[0];
            const cr = Math.abs(((gy * 3 + Math.floor(this.gurultu(gx / 5, gy / 9, 3) * 9)) % 23) - (gx % 23));
            if (cr < 1) col = G[0];
          } else if (kaya) {                                        // mağara kayası: kömür grisi, pas lekeleri, ince kristal damarı
            const n = this.gurultu(gx / 7, gy / 6, 41) * 0.7 + this.gurultu(gx / 2.5, gy / 2.5, 42) * 0.3, v = 2.0 + n * 1.5 - der[ty][tx] * 0.45;     // sağlamlaştırma 3b: yüzeye yakın kaya bir ton açık (karanlıkta biçim seçilsin)
            col = this.ton([G[0], G[1], G[2], PAL.tas[0], PAL.tas[1]], v, x, y);
            const pas = this.gurultu(gx / 14, gy / 30, 43); if (pas > 0.7 && der[ty][tx] < 3 && (gy + gx) % 3 === 0) col = PAL.pas[pas > 0.82 ? 2 : 1];
            const dam = Math.abs(((gx * 0.7 + gy * 1.3 + this.gurultu(gx / 9, gy / 9, 44) * 30) % 61) - 30); if (dam < 0.8 && der[ty][tx] < 4) col = this.hash(gx, gy, 45) > 0.6 ? PAL.kristal[3] : PAL.kristal[1];
          } else if (kiyi) {                                        // Phase 5.3 kıyı kayası: arduvaz, tuz kabuğu, ıslak koyu dip
            const n = this.gurultu(gx / 8, gy / 5, 46) * 0.7 + this.gurultu(gx / 2.5, gy / 3, 47) * 0.3, v = 2.3 + n * 1.5 - der[ty][tx] * 0.55;
            col = this.ton([G[1], PAL.deniz[0], PAL.deniz[1], PAL.deniz[2], PAL.deniz[3]], v, x, y);
            const kat = Math.abs(((gy + Math.floor(this.gurultu(gx / 20, 0, 48) * 6)) % 7) - 3); if (kat < 0.5 && der[ty][tx] < 4) col = PAL.deniz[0];   // katmanlı kaya
          } else if (odun) {                                        // ağaç içi: dikey lif, halkalar
            const lif = this.gurultu(gx / 2.2, gy / 18, 5), v = 1.2 + lif * 1.6 - der[ty][tx] * 0.35;
            col = this.ton([KAB[0], KAB[1], KAB[2], KAB[3]], v, x, y);
            if ((gx + Math.floor(this.gurultu(gx / 9, gy / 40, 8) * 6)) % 11 === 0) col = KAB[1];
          } else {                                                  // toprak ve kök
            const n = this.gurultu(gx / 9, gy / 7, 1) * 0.75 + this.gurultu(gx / 3, gy / 2.5, 2) * 0.25, v = 1.85 + n * 1.15 - der[ty][tx] * 0.3;
            col = this.ton([G[1], KAB[0], KAB[1], KAB[2], KAB[3]], v, x, y);
            if (this.hash(tx + oda.x, ty + oda.y, 19) > 0.9 && der[ty][tx] < 4) {     // gömülü taş: üstü aydınlık
              const sx = X0 + 3 + Math.floor(this.hash(tx, ty, 20) * 9), sy = Y0 + 4 + Math.floor(this.hash(tx, ty, 22) * 8), rx = 1.6 + this.hash(tx, ty, 23) * 2.8, ry = 1.2 + this.hash(tx, ty, 24) * 1.4, e = ((x - sx) / rx) ** 2 + ((y - sy) / ry) ** 2;
              if (e < 1) col = y < sy - ry * 0.5 && x < sx ? PAL.tas[1] : PAL.tas[0]; else if (e < 1.6 && y > sy) col = G[1];
            }
          }
          if (ust && ch === '#') {                                  // yüzey: yosun ya da kabuk (mağarada açık taş kenar: karanlıkta da seçilir)
            if (kiyi) { if (py === 0) col = PAL.tuz[this.hash(gx, gy, 2) > 0.4 ? 1 : 0]; else if (py === 1) col = this.hash(gx, gy, 3) > 0.5 ? PAL.tuz[0] : PAL.deniz[3]; else if (py === 2 && this.hash(gx, 0, 9) > 0.7) col = PAL.deniz[3]; }
            else if (kaya) { if (py === 0) col = PAL.tas[1]; else if (py === 1) col = this.hash(gx, gy, 2) > 0.6 ? PAL.tas[1] : PAL.tas[0]; else if (py === 2 && this.hash(gx, 0, 9) > 0.8) col = PAL.pas[2]; }
            else if (odun) { if (py === 0) col = KAB[3]; else if (py === 1) col = this.hash(gx, gy, 2) > 0.7 ? KAB[4] : KAB[3]; else if (py < 4) col = this.ton([KAB[1], KAB[2]], 1.4 - py * 0.3, x, y); }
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
        if (ust && ch === '#' && !odun && !kaya && !kiyi) for (let px = 0; px < TS; px++) {      // çimen ve ot sapları üst karoya taşar
          const gx = GX + px, r = this.hash(gx, GY, 7);
          if (r > 0.72) { const h = 1 + Math.floor(this.hash(gx, GY, 8) * (r > 0.93 ? 5 : 3)); for (let k = 1; k <= h; k++) P.set(X0 + px, Y0 - k, k === h ? YAP[4] : YAP[3]); }
        }
        if (alt) for (let px = 2; px < TS - 2; px++) {              // sarkan kökler
          const gx = GX + px, r = this.hash(gx, GY, 11);
          if (r > 0.86) { const h = 2 + Math.floor(this.hash(gx, GY, 12) * 6); for (let k = 0; k < h; k++) P.set(X0 + px + (k > 3 ? 1 : 0), Y0 + TS + k, kaya ? (k === h - 1 ? PAL.kristal[2] : G[2]) : odun ? KAB[2] : KAB[1]); }
        }
      } else if (ch === '=' || (ch === 'Ç' && katiMi(tx, ty) === '=')) {      // dal: ağır, yaşlı, uçları incelen (Ç: kuzenlerin köprü tahtası)
        const solU = oda.ham(tx - 1, ty) !== '=', sagU = oda.ham(tx + 1, ty) !== '=';
        for (let px = 0; px < TS; px++) {
          const gx = GX + px, kal = (solU && px < 3) || (sagU && px > TS - 4);
          for (let py = 0; py < 6; py++) {
            if (kal && (py === 0 || py >= 4)) continue;
            let col = py === 0 ? (this.hash(gx, 1, 3) > 0.45 ? KAB[4] : PAL.kemik[0]) : py === 1 ? KAB[4] : py < 3 ? KAB[3] : py < 4 ? KAB[2] : py === 4 ? KAB[1] : G[0];
            if (kiyi && py < 2) col = py === 0 ? PAL.tuz[1] : this.hash(gx, 3, 3) > 0.4 ? PAL.tuz[0] : KAB[4];      // tuz kabuğu: açık havada da iç mekânda da kenar seçilir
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

  /* ---------------- arka planlar (bölge başına bir kez) ----------------
     Phase 5.1: onaylı örnek sahnenin (docs/sanat/ornek_sahne.png) yöntemi. Gökyüzü gece rampasından sise iner; uzak ağaçlar gökyüzünden
     AÇIK (sis rampası) okunur silüetler; karakter boyunda yoğun, dithering'li bir sis bandı karakterleri arkadan ayırır (koyu figür + açık sis). */
  _arka: null,
  arka() {
    if (this._arka) return this._arka;
    const A = {}, S = PAL.sis, G = PAL.gece, K = PAL.kabuk, Y = PAL.yaprak;
    // gökyüzü
    { const P = this.tampon(VW, VH), R = [G[0], G[1], G[2], S[0], S[1], S[2]];
      for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) P.set(x, y, this.ton(R, 0.75 + 2.9 * Math.pow(y / VH, 1.35), x, y));
      for (let i = 0; i < 46; i++) { const x = this.hash(i, 1, 21) * VW | 0, y = this.hash(i, 2, 21) * 70 | 0; P.set(x, y, this.hash(i, 3, 21) > 0.85 ? PAL.kemik[0] : S[2]); }
      const mx = 252, my = 30;
      for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) {
        const d = Math.hypot(x, y);
        if (d <= 7.5) P.set(mx + x, my + y, x + y > 4 ? S[4] : (x - y > 7 ? S[3] : PAL.kemik[0]));
        else if (d <= 15 && (BAYER4[(my + y) & 3][(mx + x) & 3] / 16) > (d - 7.5) / 7.5 + 0.3) P.set(mx + x, my + y, d < 11 ? S[2] : S[1]);
      }
      A.gok = P.bitir(); }
    // ağaç silüet şeritleri (yatay döşenir): gövde + gürültülü taç kümeleri; tacın üstü açık (ay ışığı), altı koyu
    const orman = (w, h, s, n, R, b0, tepe0, tepe1, r0, r1, g0, g1) => {
      const V = new Float32Array(w * h).fill(-9), koy = (x, y, v) => { x = ((x % w) + w) % w; if (y >= 0 && y < h) V[y * w + x] = v; };
      for (let i = 0; i < n; i++) {
        const tx = Math.floor(this.hash(i, s, 31) * w), tw = Math.round(g0 + this.hash(i, s, 32) * (g1 - g0)), top = Math.round(tepe0 + this.hash(i, s, 33) * (tepe1 - tepe0));
        for (let y = top; y < h; y++) for (let k = 0; k < tw; k++) koy(tx + k, y, b0 - 0.15 + 0.4 * (k / tw) + (this.gurultu((tx + k) * 0.9, y / 16, s) - 0.5) * 0.3);
        for (let j = 0; j < 5; j++) {
          const cx = tx + tw / 2 + (this.hash(i * 5 + j, s, 34) - 0.5) * 30, cy = top - 4 + this.hash(i * 5 + j, s, 35) * 30, rr = r0 + this.hash(i * 5 + j, s, 36) * (r1 - r0);
          for (let y = Math.floor(cy - rr - 3); y <= cy + rr + 3; y++) for (let x = Math.floor(cx - rr - 3); x <= cx + rr + 3; x++)
            if (Math.hypot(x - cx, (y - cy) * 1.3) < rr * (0.74 + 0.32 * this.gurultu(x / 4, y / 4, s + j))) koy(x, y, b0 - 0.25 + 0.6 * (1 - (y - cy + rr) / (2 * rr)));
        }
      }
      for (let y = h - 14; y < h; y++) for (let x = 0; x < w; x++) V[y * w + x] = Math.max(V[y * w + x], b0 - 0.2);
      const P = this.tampon(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (V[y * w + x] > -9) P.set(x, y, this.ton(R, V[y * w + x], x, y));
      return P.bitir();
    };
    A.uzak = orman(640, 170, 1, 17, [S[0], S[1], S[2]], 1.25, 22, 60, 15, 30, 5, 10);
    A.orta = orman(640, 260, 2, 6, [G[0], G[1], G[2]], 1.1, 0, 14, 14, 24, 6, 10);
    // sis bandı: karakter boyunda (örnekteki 70-150 bandı); dithering'li, merkezi yoğun
    { const w = 640, h = 112, P = this.tampon(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let k = 1 - Math.abs(y - 64) / 50; k *= 0.62 + 0.38 * this.gurultu(x / 22, y / 16, 3); k = Math.max(0, Math.min(1, (k - 0.25) * 3.4));
        // ART 1.6: düz sis yüzeyi düz renk; dithering yalnız kenar geçişinin ortasında (k 0.3-0.5)
        const var_ = k >= 0.5 || (k > 0.3 && (k - 0.3) / 0.2 > (BAYER4[y & 3][x & 3] + 0.5) / 16);
        if (var_) P.set(x, y, k > 0.82 ? S[3] : S[2]);
      }
      A.bant = P.bitir(); }
    // ince sis şeritleri (önde ve arkada sürüklenen)
    const sis = (s, renk, esik) => {
      const P = this.tampon(320, 56);
      for (let y = 0; y < 56; y++) for (let x = 0; x < 320; x++) {
        const n = this.gurultu(x / 26, y / 9, s) * 0.7 + this.gurultu(x / 9, y / 5, s + 1) * 0.3, kenar = 1 - Math.abs(y - 28) / 28;
        if (n * kenar > esik + (BAYER4[y & 3][x & 3] / 16) * 0.22) P.set(x, y, renk);
      }
      return P.bitir();
    };
    A.sis1 = sis(41, S[3], 0.36); A.sis2 = sis(43, S[2], 0.3);
    // Fısıltı Kayını: işaret yapısı (her açık odadan görünür); uzak ağaçlardan bir ton koyu, tacı geniş
    { const w = 170, h = 440, P = this.tampon(w, h), cx = 85;
      for (let y = 0; y < h; y++) {
        const yar = y < 120 ? 0 : 24 + Math.max(0, (y - 340) * 0.4);
        for (let x = 0; x < w; x++) {
          const dx = Math.abs(x - cx);
          if (y >= 120 && dx <= yar) P.set(x, y, this.ton([G[2], S[0], S[1]], 0.5 + this.gurultu(x / 3, y / 30, 51) * 0.8 + (x - cx) / yar * 0.35, x, y));
          const tac = Math.hypot((x - cx) / 82, (y - 84) / 76) - this.gurultu(x / 11, y / 11, 52) * 0.32;
          if (y < 175 && tac < 0.78) P.set(x, y, this.ton([G[2], S[0], S[1]], 0.4 + (1 - y / 175) * 1.1 - Math.max(0, tac - 0.6) * 2, x, y));
        }
      }
      for (let k = -5; k <= 5; k++) { P.set(cx + k, 230, S[3]); P.set(cx, 230 + k, S[3]); }
      for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) P.set(cx - 3 + k * 2, 240 + j, G[1]);
      A.kayin = P.bitir(); }
    // ağaç içi duvarı: dikey lif, gövdedeki yarıklardan sızan soğuk ışık
    { const P = this.tampon(VW, VH);
      for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
        const n = this.gurultu(x / 3, y / 40, 61), kenar = Math.min(x, VW - x) / 90, yarik = Math.max(0, 1 - Math.abs(((x + y * 0.18) % 97) - 48) / 3.5) * (0.5 + 0.5 * this.gurultu(x / 7, y / 20, 62));
        let col = this.ton([G[0], K[0], K[1], K[2]], 0.35 + n * 1.35 + Math.min(1, kenar) * 0.55, x, y);
        if (yarik > 0.35 && (BAYER4[y & 3][x & 3] / 16) < yarik * 0.6) col = yarik > 0.8 ? S[2] : S[1];
        P.set(x, y, col);
      }
      A.ic = P.bitir(); }
    // ön plan yaprak silüetleri (köşelerde; oyun alanını kapatmaz)
    const on = (s, w, h, sol) => {
      const P = this.tampon(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const ux = sol ? x / w : 1 - x / w, d = Math.hypot(ux * 1.05, (h - y) / h) - 0.18 * this.gurultu(x / 5, y / 5, s);
        if (d < 0.86) P.set(x, y, d > 0.78 ? ((BAYER4[y & 3][x & 3] / 16) < 0.5 ? Y[1] : null) : Y[0]);
        else if (d < 0.95 && this.hash(x, y, s) > 0.93) P.set(x, y, Y[1]);
      }
      for (let i = 0; i < 9; i++) { const bx = Math.floor(this.hash(i, s, 3) * w * 0.8), by = Math.floor(h * (0.25 + this.hash(i, s, 4) * 0.5)), l = 6 + this.hash(i, s, 5) * 14;
        for (let k = 0; k < l; k++) P.set(bx + (sol ? k : -k) * 0.4 | 0, by - k, Y[0]); }
      return P.bitir();
    };
    A.onSol = on(71, 110, 46, true); A.onSag = on(72, 96, 54, false);
    // vinyet (ışık haritasına eklenir): 160x90 kat
    A.vinyet = new Float32Array(160 * 90);
    for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) A.vinyet[y * 160 + x] = 0.24 * Math.pow(Math.hypot((x - 80) / 80, (y - 45) / 45), 2.2);
    return (this._arka = A);
  },
  /* ---------------- oda kimliği (derinlik turu 1b) ----------------
     Her açık orman odasının kendi göğü (ay), uzak silüeti, ışık tonu ve işaret nesnesi; veride kimlik: { ay, uzak, ton, isaret, ix }.
     Hepsi bir kez üretilir, önbellekte durur (kare süresi: yalnız birkaç drawImage). */
  _kim: {},
  kimlik(tur, ad) { const k = tur + ':' + ad; return this._kim[k] || (this._kim[k] = this['kim_' + tur](ad)); },
  kim_gok(ay) {
    const S = PAL.sis, G = PAL.gece, P = this.tampon(VW, VH), R = [G[0], G[1], G[2], S[0], S[1], S[2]];
    const kapali = ay === 'yok' || ay === 'bulut';
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) P.set(x, y, this.ton(R, (kapali ? 1.05 : 0.75) + 2.9 * Math.pow(y / VH, kapali ? 1.1 : 1.35), x, y));
    const yildiz = ay === 'yok' ? 0 : ay === 'bulut' ? 10 : 46;
    for (let i = 0; i < yildiz; i++) { const x = this.hash(i, 1, 21 + ay.length) * VW | 0, y = this.hash(i, 2, 21) * 70 | 0; P.set(x, y, this.hash(i, 3, 21) > 0.85 ? PAL.kemik[0] : S[2]); }
    const AY = { dolunay: [252, 30, 7.5, 0, 15], buyuk: [232, 58, 12, 0, 24], hilal: [64, 24, 6.5, 1, 12], soluk: [168, 20, 6, 0, 30], bulut: [210, 36, 7, 0, 12] }[ay];
    if (AY) {
      const [mx, my, r, hilal, hale] = AY, ic = ay === 'soluk' ? S[3] : ay === 'bulut' ? S[2] : PAL.kemik[0];
      for (let y = -hale; y <= hale; y++) for (let x = -hale; x <= hale; x++) {
        const d = Math.hypot(x, y);
        if (d <= r) { if (hilal && Math.hypot(x + 3.2, y + 1.6) <= r - 0.5) continue; P.set(mx + x, my + y, x + y > r * 0.55 ? S[4] : (x - y > r ? S[3] : ic)); }
        else if (d <= hale && (BAYER4[(my + y) & 3][(mx + x) & 3] / 16) > (d - r) / (hale - r) + 0.3) P.set(mx + x, my + y, d < r + (hale - r) * 0.45 ? S[2] : S[1]);
      }
    }
    if (kapali) for (let y = 4; y < 96; y++) for (let x = 0; x < VW; x++) {         // bulut kuşakları: düz renk, kenarda dithering
      const n = this.gurultu(x / 38, y / 9, 91) * 0.75 + this.gurultu(x / 11, y / 5, 92) * 0.25, k = n - 0.42 - Math.abs(y - (ay === 'bulut' ? 40 : 30)) / 120;
      if (k > 0.08 || (k > 0 && (BAYER4[y & 3][x & 3] / 16) < k / 0.08)) P.set(x, y, k > 0.2 ? S[1] : (ay === 'bulut' ? S[0] : G[2]));
    }
    return P.bitir();
  },
  /* uzak silüet (640x170, yatay döşenir; arka() içindeki A.uzak ile aynı yerde çizilir) */
  kim_uzak(tur) {
    const S = PAL.sis, w = 640, h = 170, P = this.tampon(w, h), R = [S[0], S[1], S[2]];
    const kut = (x0, y0, ww, hh, v) => { for (let y = Math.max(0, y0); y < Math.min(h, y0 + hh); y++) for (let x = x0; x < x0 + ww; x++) P.set(((x % w) + w) % w, y, this.ton(R, v + (this.gurultu(x * 0.8, y / 14, 7) - 0.5) * 0.3 + 0.35 * ((x - x0) / ww), x, y)); };
    const cizgi = (x0, y0, x1, y1, k, v) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) kut(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), k, 1, v); };
    if (tur === 'kesik') {                       // kesilmiş orman: düz kesik tepeli kütükler, birkaç sağ ağaç
      for (let i = 0; i < 34; i++) { const x = this.hash(i, 1, 81) * w | 0, ww = 5 + (this.hash(i, 2, 81) * 9 | 0), top = 30 + (this.hash(i, 3, 81) * 50 | 0); kut(x, top, ww, h - top, 1.1); kut(x - 1, top, ww + 2, 2, 1.6); }
      for (let i = 0; i < 4; i++) { const x = this.hash(i, 4, 81) * w | 0; kut(x, 30, 6, h - 30, 1.0); for (let j = 0; j < 30; j++) kut(x - 14 + (this.hash(i, j, 82) * 34 | 0), 24 + (this.hash(i, j, 83) * 40 | 0), 6, 4, 1.25); }
    } else if (tur === 'olu') {                  // ölü orman: çatallanan çıplak dallar
      const dal = (x, y, a, l, k, d) => { if (d > 5 || l < 4) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; cizgi(x, y, x1, y1, k, 1.15); dal(x1, y1, a - 0.45 - this.hash(x, d, 84) * 0.3, l * 0.68, Math.max(1, k - 1), d + 1); dal(x1, y1, a + 0.4 + this.hash(y, d, 85) * 0.3, l * 0.62, Math.max(1, k - 1), d + 1); };
      for (let i = 0; i < 13; i++) { const x = this.hash(i, 1, 86) * w | 0, top = 34 + (this.hash(i, 2, 86) * 36 | 0); kut(x, top, 4, h - top, 1.05); dal(x + 2, top, -Math.PI / 2 + (this.hash(i, 3, 86) - 0.5) * 0.5, 24, 3, 0); }
    } else if (tur === 'tepe') {                 // manzara: iki sırt, uzakta vadi; sırtta seyrek çamlar
      for (let x = 0; x < w; x++) {
        const y1 = 30 + Math.round(Math.sin(x / 90) * 12 + this.gurultu(x / 30, 1, 87) * 16), y2 = 56 + Math.round(Math.sin(x / 61 + 2) * 10 + this.gurultu(x / 20, 2, 87) * 14);
        for (let y = y1; y < h; y++) P.set(x, y, y < y2 ? (y - y1 < 2 ? S[2] : S[1]) : (y - y2 < 2 ? S[1] : S[0]));
        if (this.hash(x, 5, 88) > 0.93) for (let k = 0; k < 9; k++) for (let j = -Math.floor(k / 3); j <= Math.floor(k / 3); j++) P.set(x + j, y2 - 9 + k, S[0]);
      }
    } else if (tur === 'kayalik') {              // kayalık: sivri kaya iğneleri
      for (let i = 0; i < 16; i++) { const cx = this.hash(i, 1, 89) * w, top = 18 + this.hash(i, 2, 89) * 50, gen = 10 + this.hash(i, 3, 89) * 22;
        for (let y = Math.floor(top); y < h; y++) { const yar = (y - top) / (h - top) * gen + 2; kut(Math.round(cx - yar), y, Math.round(yar * 2), 1, 0.9 + (this.hash(i, 4, 89) * 0.4)); } }
    } else if (tur === 'taclar') {               // ağaç taçlarına yukarıdan bakış: alt yarıda yoğun tepe kümeleri
      for (let i = 0; i < 60; i++) { const cx = this.hash(i, 1, 90) * w, cy = 56 + this.hash(i, 2, 90) * 50, r = 10 + this.hash(i, 3, 90) * 16;
        for (let y = Math.floor(cy - r); y < h; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, (y - cy) * 1.4) < r * (0.75 + 0.3 * this.gurultu(x / 4, y / 4, 93))) P.set(((x % w) + w) % w, y, this.ton(R, 0.9 + 0.7 * (1 - (y - cy + r) / (2 * r)), x, y)); }
    } else if (tur === 'sik') {                  // sık gövdeler: gök neredeyse görünmez
      for (let i = 0; i < 46; i++) { const x = this.hash(i, 1, 94) * w | 0, ww = 3 + (this.hash(i, 2, 94) * 11 | 0); kut(x, 0, ww, h, 0.7 + this.hash(i, 3, 94) * 0.5); }
    } else if (tur === 'yigin') {                // kütük yığınları: üst üste kesik uçlar
      for (let i = 0; i < 9; i++) { const x0 = this.hash(i, 1, 95) * w | 0, n = 3 + (this.hash(i, 2, 95) * 3 | 0);
        for (let r = 0; r < n; r++) for (let k = 0; k < n - r; k++) { const cx = x0 + k * 11 + r * 5, cy = 86 - r * 10; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y); if (d <= 5) P.set(((cx + x) % w + w) % w, cy + y, d > 4 ? S[0] : d > 2.5 ? S[1] : S[2]); } } }
      kut(0, 90, w, h - 90, 0.8);
      for (let i = 0; i < 6; i++) { const x = this.hash(i, 3, 95) * w | 0; kut(x, 20, 5, h - 20, 1.0); for (let j = 0; j < 26; j++) kut(x - 12 + (this.hash(i, j, 96) * 28 | 0), 14 + (this.hash(i, j, 97) * 34 | 0), 6, 4, 1.25); }
    }
    return P.bitir();
  },
  /* işaret nesnesi: odayı tanıtan uzak bir yapı (koyu silüet + küçük sıcak ışık). Dönen: { c, w, h, isik: [[x, y], ...] } */
  kim_isaret(tur) {
    const G = PAL.gece, S = PAL.sis, K = PAL.kehribar, T = { koy: [150, 70], saray: [140, 110], ocak: [60, 110], oluk: [150, 90], vinc: [90, 100], teleferik: [220, 90],
      taslar: [130, 40], planor: [110, 100], nobet: [50, 100], sinama: [60, 80], mumlar: [180, 50], kok: [170, 90] }[tur] || [40, 40];
    const [w, h] = T, P = this.tampon(w, h), isik = [];
    const r = (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) P.set(Math.round(x + i), Math.round(y + j), c); };
    const cizgi = (x0, y0, x1, y1, c, k = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, k, k, c); };
    const C = G[2], C2 = S[0];
    if (tur === 'koy') {                          // köyün çatıları ve şenlik kulesi (ormandan geriye bakış)
      for (let i = 0; i < 6; i++) { const x = 8 + i * 22, eh = 12 + (i * 7 % 6), y = h - eh; r(x, y, 18, eh, C); for (let k = 0; k < 7; k++) r(x - 2 + k, y - k, 22 - k * 2, 1, C); if (i % 2) { r(x + 6, y + 4, 2, 2, K[3]); isik.push([x + 7, y + 5]); } }
      r(118, 8, 6, h - 8, C); r(114, 6, 14, 3, C); cizgi(121, 0, 121, 6, C);
      for (let k = 0; k < 5; k++) { r(116 + k * 2, 12 + k * 9, 1, 1, K[2]); }
    } else if (tur === 'saray') {                 // uzak dağ ve Saray'ın gözcü kulesi
      for (let y = 30; y < h; y++) { const yar = (y - 30) * 0.9; r(70 - yar, y, yar * 2, 1, y < 44 ? S[1] : C2); }
      r(64, 14, 10, 24, C); r(62, 10, 14, 4, C); for (let k = 0; k < 4; k++) r(62 + k * 4, 7, 2, 3, C); r(68, 20, 2, 3, K[3]); isik.push([69, 21]);
    } else if (tur === 'ocak') {                  // kömür ocağı: kubbe ve duman sütunu
      for (let y = 0; y < 22; y++) { const yar = Math.sqrt(Math.max(0, 22 * 22 - (22 - y) * (22 - y))) * 0.9; r(30 - yar, h - 22 + y, yar * 2, 1, C); }
      r(26, h - 9, 7, 6, K[1]); isik.push([29, h - 6]);
      for (let y = 0; y < h - 24; y++) { const x = 30 + Math.sin(y / 9) * 4 + (h - 24 - y) * 0.12, yar = 2 + y * 0.06; if (this.hash(y, 1, 98) > 0.15) r(x - yar, y, yar * 2, 1, y < 30 ? S[1] : S[2]); }
    } else if (tur === 'oluk') {                  // kütük kaydırma oluğu: eğik tahta yol ve ayaklar
      cizgi(0, 10, w - 1, h - 6, C, 3); for (let i = 1; i < 6; i++) { const x = i * 25, y = 10 + (h - 16) * x / w; cizgi(x, y + 2, x - 3, h, C, 2); }
      r(w - 30, h - 10, 14, 6, C); r(w - 28, h - 12, 10, 2, C2);
    } else if (tur === 'vinc') {                  // tahta vinç, sarkan halat ve asılı kütük
      cizgi(20, h, 30, 10, C, 3); cizgi(30, 10, 80, 18, C, 2); cizgi(40, h, 30, 40, C, 2); cizgi(70, 18, 70, 58, S[1]); r(58, 58, 24, 7, C); r(58, 58, 24, 1, C2);
    } else if (tur === 'teleferik') {             // teleferik direği ve sarkan, kopuk halat
      cizgi(40, h, 48, 14, C, 3); cizgi(56, h, 48, 14, C, 3); r(38, 12, 22, 3, C); for (let y = 20; y < h; y += 12) cizgi(42, y, 54, y + 8, C);
      for (let x = 48; x < w; x++) { const u = (x - 48) / (w - 48); if (x > 170 && x < 180) continue; r(x, 14 + Math.round(Math.sin(u * Math.PI) * 26) + (x > 180 ? Math.round((x - 180) * 0.9) : 0), 1, 1, S[1]); }
    } else if (tur === 'taslar') {                // dikili taş sırası
      for (let i = 0; i < 7; i++) { const x = 6 + i * 18, th = 14 + (i * 5 % 9), egik = (i % 3) - 1; for (let y = 0; y < th; y++) r(x + Math.round(egik * y / th * 2), h - th + y, 7 - (y < 2 ? 2 : 0), 1, C); }
    } else if (tur === 'planor') {                // ölü ağaca takılmış planör kuyruğu ve kanat
      cizgi(50, h, 52, 20, C, 4); cizgi(52, 40, 24, 22, C, 2); cizgi(52, 34, 80, 18, C, 2);
      cizgi(20, 44, 96, 30, S[1], 2); r(64, 24, 3, 16, S[1]); cizgi(64, 24, 72, 38, S[1]); r(22, 44, 3, 3, C2);
    } else if (tur === 'nobet') {                 // Saray nöbet kulesi, mangal ışığı
      cizgi(12, h, 20, 26, C, 2); cizgi(38, h, 30, 26, C, 2); cizgi(14, 70, 36, 50, C); cizgi(36, 70, 14, 50, C); r(10, 20, 30, 6, C); r(14, 12, 22, 8, C);
      r(22, 14, 6, 3, K[3]); r(23, 11, 4, 2, K[2]); isik.push([25, 15]);
    } else if (tur === 'sinama') {                // Sınama Taşı: dört köşeli yıldız oyulmuş dikili taş
      for (let y = 6; y < h; y++) { const yar = 12 + (y - 6) * 0.12; r(30 - yar, y, yar * 2, 1, C); }
      for (let k = -6; k <= 6; k++) { r(30 + k, 30, 1, 1, S[2]); r(30, 30 + k, 1, 1, S[2]); }
    } else if (tur === 'mumlar') {                // tepede dizili mumlar (Tarikat yolcuları)
      for (let x = 0; x < w; x++) { const y = 26 + Math.round(Math.sin(x / 40) * 8); r(x, y, 1, h - y, C); if (x % 13 === 5) { r(x, y - 4, 1, 4, S[2]); r(x, y - 6, 1, 2, K[3]); isik.push([x, y - 5]); } }
    } else if (tur === 'kok') {                   // dev kök kemerleri
      for (let i = 0; i < 3; i++) { const cx = 30 + i * 55, rr = 24 + i * 4; for (let a = 0; a < Math.PI; a += 0.02) r(cx + Math.cos(a) * rr, h - Math.sin(a) * rr * 1.6, 5, 5, C); }
    }
    return { c: P.bitir(), w, h, isik };
  },
  /* ışık tonu: ufka doğru artan, düz renk kuşaklar (dithering'siz; kafes görüntüsü olmasın) */
  tonCiz(g, ton) {
    const c = { kehribar: PAL.kehribar[1], soguk: PAL.gece[2], yesil: PAL.yaprak[2], kul: PAL.tas[0], sis: PAL.sis[3] }[ton]; if (!c) return;
    g.fillStyle = c; for (let i = 0; i < 6; i++) { g.globalAlpha = 0.05 + i * 0.04; g.fillRect(0, 40 + i * 16, VW, 16); } g.globalAlpha = 0.26; g.fillRect(0, 136, VW, VH - 136); g.globalAlpha = 1;
  },
  /* dokulu ağaç gövdesi (önbellekli): yakin = sıcak kabuk rampası, aydınlık (örnekteki dev gövde); değilse orta plan, koyu ve soğuk */
  _govde: {},
  govde(w, s, yakin, yildiz) {
    const key = w + '_' + s + '_' + (yakin ? 1 : 0) + (yildiz ? 'y' : '');
    if (this._govde[key]) return this._govde[key];
    const h = 340, fl = Math.round(w * (yakin ? 0.7 : 0.45)), W2 = w + fl * 2, P = this.tampon(W2, h), K = PAL.kabuk, Y = PAL.yaprak;
    const R = yakin ? [K[0], K[1], K[2], K[3], K[4]] : [PAL.gece[1], PAL.gece[2], K[1], K[2]], b0 = yakin ? 0.7 : 0.35, kaz = yakin ? 2.0 : 1.2;
    for (let y = 0; y < h; y++) {
      const f = fl * Math.pow(Math.max(0, (y - (h - 34)) / 34), 2.4), x0 = Math.round(fl - f + 2 * (this.gurultu(y * 0.1, 0, s) - 0.5)), x1 = Math.round(fl + w + f + 2 * (this.gurultu(y * 0.1, 3, s) - 0.5));
      for (let x = x0; x < x1; x++) {
        const u = (x - x0) / Math.max(1, x1 - x0);
        let v = b0 + kaz * (1 - Math.abs(u - 0.62) * 1.6) + 0.9 * (this.gurultu(x * 0.9, y / 18, s + 5) - 0.5);
        if (x === x0) v = 0;
        P.set(x, y, this.ton(R, v, x, y));
        if (yakin && (y % 7 === 0) && x < x0 + 3 + this.hash(y, s, 2) * 10 && this.hash(x, y, s) > 0.4) P.set(x, y, Y[3]);
      }
    }
    if (yildiz) {
      const cx = fl + Math.round(w * 0.5), cy = h - 120;
      for (let k = -3; k <= 3; k++) { P.set(cx + k, cy, PAL.kemik[0]); P.set(cx, cy + k, PAL.kemik[0]); }
      P.set(cx - 1, cy - 1, PAL.kemik[0]); P.set(cx + 1, cy + 1, PAL.kemik[0]); P.set(cx + 1, cy - 1, PAL.kemik[0]); P.set(cx - 1, cy + 1, PAL.kemik[0]);
      for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) P.set(cx - 3 + k * 2, cy + 9 + j, K[0]);
    }
    return (this._govde[key] = { c: P.bitir(), fl });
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
    const L = this._isik, D = L.img.data, KR = RGB[PAL.gece[0]], V = this._arka && this._arka.vinyet;
    const ls = isiklar.filter(l => l.x + l.r > 0 && l.x - l.r < VW && l.y + l.r > 0 && l.y - l.r < VH).map(l => ({ x: l.x, y: l.y, r: l.r, r2: l.r * l.r, g: l.g ?? 1, c: RGB[l.renk || PAL.kehribar[2]], sic: l.sic ?? 0.16, acik: l.acik ?? 0.85 }));   // acik: karanlığın ne kadarını kaldırır (fener ~0,97: renkler gerçek)
    for (let y = 0; y < 90; y++) { const sat = ls.filter(l => Math.abs(y * 2 + 1 - l.y) < l.r); for (let x = 0; x < 160; x++) {      // satıra değmeyen ışık hesaba girmez
      const px = x * 2 + 1, py = y * 2 + 1;
      let I = 0, L0 = null;
      for (const l of sat) { const dx = px - l.x, dy = py - l.y, d2 = dx * dx + dy * dy; if (d2 < l.r2) { const v = (1 - Math.sqrt(d2) / l.r) * l.g; if (v > I) { I = v; L0 = l; } } }
      // ışık seviyeleri bantlı; dithering yalnız iki bandın geçişinin orta %30'unda (kafes görünmesin)
      const v = Math.min(4, I * 4.6), vi = Math.floor(v), vf = v - vi, vf2 = vf < 0.35 ? 0 : vf > 0.65 ? 1 : (vf - 0.35) / 0.3;
      const q = Math.min(4, vi + (vf2 > (BAYER4[y & 3][x & 3] + 0.5) / 16 ? 1 : 0)) / 4;
      const kar = (karanlik + (V ? V[y * 160 + x] : 0)) * (1 - q * (L0 ? L0.acik : 0.85)), sic = L0 ? L0.sic * q : 0, a = kar + sic, i = (y * 160 + x) * 4;
      if (a <= 0.003) { D[i + 3] = 0; continue; }
      const c = L0 ? L0.c : KR;
      D[i] = (KR[0] * kar + c[0] * sic) / a; D[i + 1] = (KR[1] * kar + c[1] * sic) / a; D[i + 2] = (KR[2] * kar + c[2] * sic) / a; D[i + 3] = Math.min(255, a * 255);
    } }
    L.g.putImageData(L.img, 0, 0);
    g.drawImage(L.c, 0, 0, 320, 180);
  },
};
