'use strict';
/* Yıldız Taşı: Phase 5.2 Yankı Mağaraları, mantık (veri js/dunya/magara_veri.js). WORLD > 3 (bölge 2), NARRATIVE > 3.6 (2. perde).
   - Giriş: Kök Yolu'nun tabanındaki perde kapısı (Ğ) 1. perde bitince açılır. İlk girişte 2. perde başlar.
   - Gerçek karanlık: oyuncunun ışığı küçük, fener şart. Seçilirlik: platform kenarları, oyuncunun silüeti ve düşman gözleri karanlığın üstüne soluk çizilir.
   - Ses: koşmak (tam hız) ve vurmak duyulur (yarıçap ×1,6); ↓ basılı yürüyüş yavaş ve sessiz. Kör düşmanlar yalnız sesle bulur.
   - Işık yakıtı: yağ sızıntıları (Ş) feneri doldurur, kayıt fenerinde yenilenir. Kristaller soğuk ışık verir; Kristal Kemirgen onları söndürür.
   - Yankı Çanı (araç): sersemletir, kristal duvarı (Q) kırar, yankı haritası (bütün kenarlar bir an parlar); ama bütün düşmanları uyandırır.
   Sayılar MAGARA_AYAR'da (anlatı değil, oynanış; his_ayar'a dokunmadan bu bölgeye özgü). */
const MAGARA_AYAR = { isik: 58, karanlikTaban: 0.12, karanlikKat: 0.5, sesCarpan: 1.6, kosuSes: 80, kosuAra: 18, sinsiHiz: 0.45, sizinti: 45, yankiSure: 150, kenarAlfa: 0.5, oyuncuAlfa: 0.85, dusmanAlfa: 0.4 };
ARAC.can = { ad: 'Yankı Çanı', kisa: 'Çan', tur: 'bas', bekleme: 240, r: 150, sersem: 70 };
if (!ARAC_SIRA.includes('can')) ARAC_SIRA.push('can');

/* Kök Yolu'nun tabanında perde kapısı */
{ const H = ORMAN.odalar.kok_yolu.harita; for (const r of [9, 10, 11]) H[r] = H[r].slice(0, 6) + 'ĞĞĞ' + H[r].slice(9); }

const Magara = {
  fizik(oda, c) {
    if (c === 'Q') return Dunya.kapiAcik(oda.id + '_Q') ? '.' : '#';
    if (c === 'Ğ') return Dunya.kapiAcik(oda.id + '_Ğ') || (typeof Anlati === 'object' && Game.save && Game.save.hikaye && Anlati.oldu('dilim_bitti')) ? '.' : '#';
    if (c === 'Ç') return typeof Anlati === 'object' && Game.save && Game.save.hikaye && Anlati.oldu('yardim_kuzenler') ? '=' : '.';
    return null;
  },
  odayaGir(D, oda) {
    if (typeof MagaraMekanik === 'object') MagaraMekanik.odayaGir(D, oda);
    if (!oda.magara) return;
    const h = Anlati.h;
    if (!Anlati.oldu('perde2_basladi')) { Anlati.olay('perde2_basladi'); h.perde = Math.max(h.perde, 2); if (typeof Ihanet === 'object' && !Anlati.oldu('perde_2')) Ihanet.perdeBasla(2); D.afis = { ust: 'İkinci Perde', ad: 'Yankı Mağaraları', t: 150 }; D.kaydet(); }
  },
  /* her kare: koşu sesi (Dunya.adim, lider güncellendikten sonra) */
  adim(D, G) {
    const o = D.aktif, p = D.p; if (!o.magara || p.olu) return;
    if (p.onGround && Math.abs(p.vx) > p.H.yer * 0.8 && !G.asagi) { this.kosuT = (this.kosuT || 0) + 1; if (this.kosuT % MAGARA_AYAR.kosuAra === 0) D.gurultu(p, MAGARA_AYAR.kosuSes / MAGARA_AYAR.sesCarpan); }
    else this.kosuT = 0;
    if (D.yankiT > 0) D.yankiT--;
    if (typeof MagaraMekanik === 'object') MagaraMekanik.adim(D, G);
    if (typeof MeteEsik === 'object') MeteEsik.adim(D);
  },
  sinsi(D, g, dir, p) { return D.aktif && D.aktif.magara && g.asagi && dir && p.onGround; },
  /* Yankı Çanı */
  canCal(D) {
    const Y = D.aracYuk('can') && typeof ARAC_YUK === 'object' && ARAC_YUK.can, A = Y ? { ...ARAC.can, ...Y } : ARAC.can, { gx, gy } = Savas.oyuncuMerkez(D); Savas.bekleme.can = A.bekleme;
    D.ses('can'); D.gurultu({ gx, gy }, 340 / (D.aktif.magara ? MAGARA_AYAR.sesCarpan : 1)); D.sarsinti = Math.max(D.sarsinti, 6);
    Savas.efekt.push({ tur: 'halka', gx, gy: gy + 12, r: A.r, t: 24, t0: 24 }); Savas.aracAnim = { poz: 'atis', kare: 3, hiz: 7, t: 0, silah: 'yok' };
    for (const h of Savas.hedefler(D)) if (h instanceof Dusman && !h.T.boss && h.canli) { const m = h.merkez(); if (Math.hypot(m.gx - gx, m.gy - gy - 15) < A.r) { if (h.uyanir) h.uyanir(D); h.durumAyarla('sendele'); h.dt = 60 - A.sersem; h.fark = 2; } }
    for (const id of D.komsular(D.aktif)) { const R = D.odalar[id]; if (D.kapiAcik(R.id + '_Q')) continue;
      for (let ty = 0; ty < R.h; ty++) for (let tx = 0; tx < R.w; tx++) if (R.grid[ty][tx] === 'Q' && Math.hypot((R.x + tx) * TS + 8 - gx, (R.y + ty) * TS + 8 - gy - 15) < A.r + 20) { D.d.gates[R.id + '_Q'] = true; R.tuval = null; D.ses('kirildi'); D.patla((R.x + tx) * TS + 8, (R.y + ty) * TS + 8, 14, [PAL.kristal[4], PAL.kristal[3], PAL.kemik[0]], 2); Anlati.olay('kristal_kirildi'); } }
    D.yankiT = MAGARA_AYAR.yankiSure; Anlati.olay('can_caldi');
  },
  /* kazmanın kristal kıran vuruşu da duvarı açar */
  kristalVur(D, K) {
    for (const id of D.komsular(D.aktif)) { const R = D.odalar[id]; if (D.kapiAcik(R.id + '_Q')) continue;
      for (let ty = 0; ty < R.h; ty++) for (let tx = 0; tx < R.w; tx++) if (R.grid[ty][tx] === 'Q') { const x = (R.x + tx) * TS, y = (R.y + ty) * TS;
        if (K.x0 < x + TS && x < K.x1 && K.y0 < y + TS && y < K.y1) { D.d.gates[R.id + '_Q'] = true; R.tuval = null; D.ses('kirildi'); D.patla(x + 8, y + 8, 14, [PAL.kristal[4], PAL.kristal[3]], 2); Anlati.olay('kristal_kirildi'); return true; } } }
    return false;
  },
  /* yağ sızıntısı (Ş) */
  istem(D, o, n) { if (n.tip === 'Ş') return D.d.state.sizinti && D.d.state.sizinti[o.id + '_' + n.tx] ? null : D.d.esya.fener ? 'yağı doldur' : 'kara yağ'; return undefined; },
  etkiles(D, o, n) {
    if (n.tip !== 'Ş') return false;
    const st = D.d.state; st.sizinti = st.sizinti || {};
    if (!D.d.esya.fener) { D.soyle([['not', o.notlar['Ş'] || 'Kayadan sızan kara yağ.']]); return true; }
    st.sizinti[o.id + '_' + n.tx] = true; D.d.yag = Math.min(YAG_MAX, D.d.yag + MAGARA_AYAR.sizinti); D.ses('dolum'); Anlati.olay('sizinti_ilk');
    D.soyle([['not', (o.notlar['Ş'] ? o.notlar['Ş'] + ' ' : '') + 'Fenere doldurdun.']]); D.kaydet(); return true;
  },
  /* çizim: arka plan */
  _arka: null,
  arka() {
    if (this._arka) return this._arka;
    const S = Sanat, G = PAL.gece, P = S.tampon(VW, VH);
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
      const n = S.gurultu(x / 26, y / 9, 61) * 0.6 + S.gurultu(x / 7, y / 5, 62) * 0.4, kat = Math.abs(((y + n * 18) % 34) - 17) < 1.2;
      let c = S.ton([G[0], G[1], G[2]], 0.4 + n * 1.3, x, y); if (kat) c = G[2];
      if (S.hash(x, y, 63) > 0.9975) c = PAL.kristal[S.hash(x, y, 64) > 0.5 ? 3 : 2];
      if (S.gurultu(x / 3, y / 40, 65) > 0.86 && n > 0.5) c = PAL.pas[0];
      P.set(x, y, c);
    }
    const Q = S.tampon(640, 120);                                    // uzak sarkıtlar (parallaks)
    for (let i = 0; i < 40; i++) { const cx = S.hash(i, 1, 66) * 640 | 0, uz = 10 + S.hash(i, 2, 66) * 70, gen = 2 + S.hash(i, 3, 66) * 7;
      for (let y = 0; y < uz; y++) { const yar = gen * (1 - y / uz); for (let x = -Math.ceil(yar); x <= yar; x++) Q.set(((cx + x) % 640 + 640) % 640, y, y > uz - 3 && S.hash(i, 4, 66) > 0.6 ? PAL.kristal[1] : G[2]); } }
    return (this._arka = { gok: P.bitir(), sarkit: Q.bitir() });
  },
  arkaCiz(g, D, kx, ky) {
    if (typeof MagaraKimlik === 'object' && MagaraKimlik.arkaCiz(g, D, kx, ky, D.aktif)) return;      // oda kimliği (sağlamlaştırma 3c)
    const A = this.arka(); g.drawImage(A.gok, 0, 0);
    const w = 640, x = -(((kx * 0.25) % w) + w) % w; for (let xx = x; xx < VW; xx += w) g.drawImage(A.sarkit, xx, Math.round(-ky * 0.1 % 40) - 10);
  },
  /* seçilirlik: karanlığın üstüne platform kenarları, oyuncu silüeti, düşman gözleri; çan sonrası yankı haritası */
  kenar(R) {
    if (R.kenarTuval) return R.kenarTuval;
    const P = Sanat.tampon(R.w * TS, R.h * TS), kati = (tx, ty) => { const t = R.tile(tx, ty); return t === '#' || t === '='; };
    for (let ty = 0; ty < R.h; ty++) for (let tx = 0; tx < R.w; tx++) {
      if (!kati(tx, ty)) continue; const ust = !kati(tx, ty - 1), sol = !kati(tx - 1, ty), sag = !kati(tx + 1, ty);
      if (ust) for (let px = 0; px < TS; px++) { P.set(tx * TS + px, ty * TS, PAL.sis[3]); P.set(tx * TS + px, ty * TS + 1, PAL.sis[2]); }   // iki piksellik kenar: zemin karanlıkta da seçilir
      if (ust && sol) for (let py = 0; py < 4; py++) P.set(tx * TS, ty * TS + py, PAL.sis[3]);
      if (ust && sag) for (let py = 0; py < 4; py++) P.set(tx * TS + TS - 1, ty * TS + py, PAL.sis[3]);
    }
    return (R.kenarTuval = P.bitir());
  },
  secilirlik(g, D, kx, ky) {
    const o = D.aktif; if (!o.magara && !(o.fener && (o.ic || o.su))) return;               // Phase 5.3: Fener Burnu'nun iç mekânları ve suyu da aynı seçilirlikle
    const A = MAGARA_AYAR, dis = o.fener && !o.ic, yanki = D.yankiT > 0 ? D.yankiT / A.yankiSure : 0;
    for (const id of D.komsular(o)) { const R = D.odalar[id]; if (!R.magara && !R.fener || dis) continue; if (!R.tuval) R.kenarTuval = null;
      g.globalAlpha = Math.max(Math.min(0.85, A.kenarAlfa + Math.max(0, R.karanlik - 0.7)), yanki * 0.9); g.drawImage(this.kenar(R), R.x * TS - kx, R.y * TS - ky); }   // karanlık odada kenar daha belirgin
    g.globalAlpha = 1;
    if (yanki) { g.globalAlpha = yanki * 0.5; g.fillStyle = PAL.kristal[4]; for (const id of D.komsular(o)) { const R = D.odalar[id]; for (const e of R.dekor) if (e[0] === 'kristal' || e[0] === 'kristalDev') g.fillRect((R.x + e[1]) * TS - kx + 6, (R.y + e[2] + 1) * TS - ky - 10, 4, 8); } g.globalAlpha = 1; }
    // oyuncu: karanlığın üstüne kendi çizimi ve renkleriyle bir kez daha (S-29); fener yanıyorsa zaten ışıkta. Karanlık arttıkça daha belirgin
    const p = D.p, suda = o.fener && typeof Fener === 'object' && Fener.basSuda(D), kar = suda ? 0.75 : D.fenerYanik ? 0 : Math.min(A.oyuncuAlfa, 0.35 + o.karanlik * 0.6);
    if (!p.olu && kar > 0 && !(p.dokunulmazT > 0 && (p.dokunulmazT >> 2) % 2) && !(D.golge > 0)) { g.globalAlpha = kar; D.figurCiz(g, p.kim, p.poz, p.kare, o.x * TS + p.x - kx, o.y * TS + p.y - ky, p.face, p.silah || undefined); }
    g.globalAlpha = 1;
    // sağlamlaştırma 3b: düşmanlar karanlıkta da seçilir (soluk bir kopya karanlığın üstüne), gözleri parlar
    for (const v of D.varliklar) if (v instanceof Dusman && v.canli && v.durum !== 'gizli' && D.komsular(o).has(v.oda) && !(typeof DumanBoss === 'function' && v instanceof DumanBoss && !v.gorunur(D))) {
      const m = v.merkez(); if (m.gx - kx < -60 || m.gx - kx > VW + 60) continue; g.globalAlpha = A.dusmanAlfa; D.kopyaCiz = true; v.draw(g, D, kx, ky); D.kopyaCiz = false; g.globalAlpha = 1; }
    for (const v of D.varliklar) if (v instanceof Dusman && v.canli && D.komsular(o).has(v.oda)) {              // düşman gözleri
      const m = v.merkez(), ex = Math.round(m.gx - kx + v.face * (v.w / 3)), ey = Math.round(v.kutu(D).y0 - ky + Math.min(8, v.h / 4));
      if (ex < -4 || ex > VW + 4) continue; g.fillStyle = v.uyariKalan && v.uyariKalan() >= 0 ? PAL.tehlike[2] : v.T.aile === 'sisli' ? PAL.kemik[0] : PAL.kristal[4];
      g.fillRect(ex, ey, 1, 1); g.fillRect(ex + v.face * 2, ey, 1, 1);
    }
  },
  /* dekor */
  yendi(R, e) { return Anlati.oldu('kristal_yendi_' + R.id + '_' + e[1]); },
  dekorCiz(D, g, tip, x, y, a, b, R, e) {
    if (typeof MagaraKimlik === 'object' && MagaraKimlik.dekorCiz(D, g, tip, x, y, a)) return true;
    const t = D.t, K = PAL.kristal, G = PAL.gece;
    if (tip === 'kristal' || tip === 'kristalDev') { const s = tip === 'kristalDev' ? 2 : 1, sol = e && this.yendi(R, e) ? 1 : 0;
      for (let i = 0; i < 3; i++) { const hh = (8 + i * 3 - (i === 1 ? 0 : 3)) * s, xx = x - 4 * s + i * 4 * s; g.fillStyle = sol ? G[2] : K[1]; g.fillRect(xx, y - hh, 3 * s, hh); g.fillStyle = sol ? G[1] : K[3]; g.fillRect(xx, y - hh, s, hh); if (!sol) { g.fillStyle = K[4]; g.fillRect(xx + s, y - hh, s, 2 * s); } }
      return true; }
    if (tip === 'ray') { const w = a * TS; g.fillStyle = PAL.pas[1]; g.fillRect(x, y - 2, w, 1); g.fillStyle = PAL.pas[2]; g.fillRect(x, y - 3, w, 1); g.fillStyle = PAL.kabuk[1]; for (let i = 0; i < w; i += 6) g.fillRect(x + i, y - 1, 3, 1); return true; }
    if (tip === 'vagon') { g.fillStyle = PAL.pas[1]; g.fillRect(x - 12, y - 14, 24, 10); g.fillStyle = PAL.pas[2]; g.fillRect(x - 12, y - 14, 24, 1); g.fillStyle = G[0]; for (const dx of [-8, 6]) g.fillRect(x + dx, y - 4, 4, 4); g.fillStyle = PAL.kemik[0]; g.fillRect(x - 6, y - 16, 2, 2); g.fillRect(x + 1, y - 17, 3, 1); return true; }
    if (tip === 'asansor') { g.fillStyle = PAL.pas[1]; g.fillRect(x - 14, y - 40, 28, 2); g.fillRect(x - 14, y - 40, 2, 26); g.fillRect(x + 12, y - 40, 2, 26); for (let i = 0; i < 28; i += 4) g.fillRect(x - 14 + i, y - 40, 1, 26);
      g.fillStyle = PAL.tas[0]; g.fillRect(x - 1, y - 140, 2, 100); g.fillStyle = PAL.pas[2]; g.fillRect(x - 14, y - 15, 28, 1); return true; }
    if (tip === 'damla') { const k = (t + x * 7) % 120; g.fillStyle = K[3]; if (k < 60) g.fillRect(x, y - TS + k * 2.4 | 0, 1, 2); return true; }
    if (tip === 'cadir') { for (let i = 0; i < 18; i++) { g.fillStyle = i < 2 ? PAL.kabuk[3] : PAL.kabuk[1]; g.fillRect(x - 18 + i, y - i, 36 - i * 2, 1); } g.fillStyle = G[0]; g.fillRect(x - 3, y - 10, 6, 10); return true; }
    if (tip === 'gol') { const w = a * TS; for (let i = 0; i < w; i++) { g.fillStyle = (i + (t >> 3)) % 11 === 0 ? K[2] : G[1]; g.fillRect(x + i, y - 3, 1, 3); } g.fillStyle = K[1]; g.fillRect(x, y - 4, w, 1); return true; }
    if (tip === 'sumuk') { const w = a * TS; g.fillStyle = G[0]; for (let i = 0; i < w; i++) { const hh = 2 + Math.round(Math.sin((i + t / 20) / 3) * 2 + 2); g.fillRect(x + i, y - hh, 1, hh); } g.fillStyle = PAL.yaprak[0]; for (let i = 0; i < w; i += 5) g.fillRect(x + i, y - 3, 2, 1); return true; }
    if (tip === 'kemik') { g.fillStyle = PAL.kemik[0]; g.fillRect(x - 6, y - 2, 12, 2); g.fillRect(x - 7, y - 3, 2, 3); g.fillRect(x + 5, y - 3, 2, 3); g.fillStyle = PAL.tas[1]; g.fillRect(x - 2, y - 6, 5, 4); g.fillStyle = G[0]; g.fillRect(x - 1, y - 5, 1, 1); g.fillRect(x + 1, y - 5, 1, 1); return true; }
    if (tip === 'mezar') { g.fillStyle = PAL.tas[0]; g.fillRect(x - 4, y - 12, 9, 12); g.fillStyle = PAL.tas[1]; g.fillRect(x - 4, y - 12, 9, 1); g.fillStyle = G[1]; for (let k = -2; k <= 2; k++) { g.fillRect(x + k, y - 8, 1, 1); g.fillRect(x, y - 8 + k, 1, 1); } return true; }
    if (tip === 'mangal') { g.fillStyle = PAL.tas[0]; g.fillRect(x - 5, y - 8, 10, 3); g.fillRect(x - 4, y - 5, 2, 5); g.fillRect(x + 2, y - 5, 2, 5); g.fillStyle = PAL.kehribar[t % 14 < 7 ? 3 : 2]; g.fillRect(x - 3, y - 11, 6, 3); return true; }
    if (tip === 'bayrak') { g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y - 40, 2, 40); g.fillStyle = PAL.kehribar[0]; g.fillRect(x + 2, y - 40, 12, 9); g.fillStyle = PAL.kehribar[2]; g.fillRect(x + 6, y - 37, 3, 3); return true; }
    if (tip === 'hucre') { g.fillStyle = PAL.pas[1]; for (let i = 0; i <= 32; i += 4) g.fillRect(x - 16 + i, y - 30, 1, 30); g.fillRect(x - 16, y - 30, 33, 2); const S = Anlati.oldu('sabri_goturuldu') && !Anlati.oldu('sabri_kurtuldu');
      if (S) { g.fillStyle = PAL.kabuk[1]; g.fillRect(x - 3, y - 22, 6, 22); g.fillStyle = PAL.ten[1]; g.fillRect(x - 2, y - 27, 4, 5); } return true; }
    if (tip === 'fici') { g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 6, y - 13, 12, 13); g.fillStyle = PAL.tas[0]; g.fillRect(x - 6, y - 10, 12, 1); g.fillRect(x - 6, y - 3, 12, 1); g.fillStyle = PAL.tehlike[0]; g.fillRect(x - 1, y - 8, 3, 3); return true; }
    if (tip === 'canAsili') { g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y - 60, 1, 40); if (!(D.d.esya && D.d.esya.can)) { g.fillStyle = PAL.pas[2]; g.fillRect(x - 5, y - 22, 11, 9); g.fillStyle = PAL.pas[1]; g.fillRect(x - 6, y - 14, 13, 2); } return true; }
    if (tip === 'fenerEski') { g.fillStyle = PAL.tas[0]; g.fillRect(x - 10, y - 34, 20, 34); g.fillStyle = G[0]; g.fillRect(x - 7, y - 30, 14, 14); g.fillStyle = PAL.kehribar[1]; g.fillRect(x - 3, y - 26, 6, 6); g.fillStyle = PAL.kemik[0]; g.fillRect(x - 7, y - 30, 3, 1); return true; }
    return false;
  },
  isiklar(D, L, R, rx, ry) {
    if (!R.magara) return;
    if (typeof DumanSon === 'object') DumanSon.isik(D, L, R, rx, ry);
    if (typeof MagaraKimlik === 'object') MagaraKimlik.isiklar(D, L, R, rx, ry);
    for (const e of R.dekor) { const x = rx + e[1] * TS + 8, y = ry + (e[2] + 1) * TS;
      if ((e[0] === 'kristal' || e[0] === 'kristalDev') && !this.yendi(R, e))
        L.push({ x, y: y - 10, r: e[0] === 'kristalDev' ? 74 : 46, g: 0.8, renk: PAL.kristal[4], sic: 0.12 });
      else if (e[0] === 'mangal') L.push({ x, y: y - 10, r: 60, g: 0.9, sic: 0.22 });
    }
  },
};

/* ---------------- veri ekleri: toplu mezarın adları ve kanıtı, Yankı Çanı'nın yeri ---------------- */
Object.assign(HIKAYE_VERI.adlar, {
  bekci_rasim: { ad: 'Rasim', not: 'Toplu mezar. Fener Bekçisi; baskın gecesi lambayı söndürmeyen.', fisilti: 'Rasim. Lambayı söndürmedim. Söndürseydim belki görmezlerdi.' },
  bekci_nazli: { ad: 'Nazlı', not: 'Toplu mezar. Bekçilerin yağ defterini tutan kadın.', fisilti: 'Nazlı. Defterde her şişe yazılıydı. Benim adım da yazılıydı; sildiler.' },
  bekci_omer: { ad: 'Ömer', not: 'Toplu mezar. On dört yaşında; Bekçilerin en küçüğü.', fisilti: 'Ömer. Dedem bana feneri öğretecekti. Daha ilk gecemdi.' },
});
HIKAYE_VERI.kanitYeri.magara_mezar = { kanit: 'toplu_mezar', ad: 'bekci_omer', satirlar: [
  ['not', 'Yağ cızırdayarak yandı. Kirecin altından otuz kemer, otuz toka; her tokada dört köşeli bir yıldız.'],
  ['not', 'Çukurun kenarına bir asker bıçakla bir sayı kazımış: 30. Altında küçük bir harf: D.'],
  ['goko', 'Otuz kişi. Bir gecede. Kimse hatırlamıyor.'],
] };
GOREV_NESNE.magara_can = ['yanki_can'];
GorevEk.EK = GorevEk.EK || {};
GorevEk.EK.yanki_can = {
  istem: D => D.d.esya.can ? null : 'çanın yuvası',
  etkiles: D => { if (D.d.esya.can) return true; D.d.esya.can = true; D.yuvayaKoy('can'); Sound.sfx('secret'); Anlati.olay('can_alindi');
    D.soyle([['not', 'Kayanın oyuğunda bir çan, bez sarılı. Bezin üstüne çocuk eliyle: "Sesini ver, yolunu göster."'], ['not', '*Yankı Çanı.* Çalınca (araç tuşu) yakındakiler sersemler, kristal duvar kırılır, karanlıkta bir an her kenar görünür. Ama bütün mağara duyar.']]);
    D.kaydet(); return true; },
};
