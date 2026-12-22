'use strict';
/* Yıldız Taşı: çevreyle savaş (derinlik turu 2d). Oda verisinde cevre: [[tür, karo x, karo y, ...], ...]. Düşmanlar gibi odaya girince kurulur,
   kullanılınca kayıt feneri/ölüm sıfırlamasına kadar kullanılmış kalır (Dunya.olenler). Hepsi Savas'ın hedefidir (vurul, kutu):
   - fici: Barut fıçısı. Vurulunca fitil tutuşur (CEVRE.fici.fitil kare), sonra patlar: alan hasarı (düşman ve oyuncu), çatlak duvar, zincirleme fıçı.
   - kutuk: Asılı kütük (iki halatla tavana bağlı). Halata vurulunca düşer; altındakileri ağır vuruşla ezer, yerde engel olarak kalır.
   - halat: Kopan halat. Bir dikmeye bağlı halat, tavandan sarkan ağır bir kütüğü yana çekilmiş tutar; halat kesilince kütük sarkaç gibi salınır,
     yolundakileri savurur. Birkaç salınımdan sonra durur.
   Sayılar: CEVRE (his_ayar.js'te değil, burada: yalnız bu dosya okur; savaş sayısı sayılmaz, çevre nesnesi). */
const CEVRE = {
  fici: { fitil: 42, r: 46, hasar: 4, denge: 9, oyuncuHasar: 1 },
  kutuk: { hasar: 5, denge: 9, genis: 3 },
  halat: { boy: 10, aci: -1.25, hasar: 4, denge: 8, sonum: 0.995, durma: 0.08 },
};
class CevreNesne {
  constructor(tur, oda, tx, ty, id, ek) { Object.assign(this, { tur, oda, id, tx, ty, ek: ek || [], t: 0, canli: true, durum: 'hazir', T: { yuzey: 'ahsap', ad: tur } }); }
  get R() { return Dunya.odalar[this.oda]; }
  merkez() { const k = this.kutu(); return { gx: (k.x0 + k.x1) / 2, gy: (k.y0 + k.y1) / 2 }; }
  uzaklik(D) { const m = this.merkez(), o = Savas.oyuncuMerkez(D); return Math.hypot(m.gx - o.gx, m.gy - (o.gy + 15)); }
  yakin(D, r) { return this.uzaklik(D) < r; }
}
class Fici extends CevreNesne {
  constructor(...a) { super(...a); const R = this.R; this.x = this.tx * TS + 2; this.y = (this.ty + 1) * TS - 14; this.vx = 0; this.vy = 0; this.w = 12; this.h = 14; }
  kutu() { const R = this.R; return { x0: R.x * TS + this.x, x1: R.x * TS + this.x + this.w, y0: R.y * TS + this.y, y1: R.y * TS + this.y + this.h }; }
  vurul(h, o) {
    if (this.durum !== 'hazir') return 'yok';
    this.durum = 'fitil'; this.t = 0; this.vx = (o.yon || 0) * Math.min(3, (o.itme || 1) * 0.8); Dunya.ses('dolum');
    if (o.tur === 'testi' || o.tur === 'kuburluk' || o.tur === 'cevre') this.t = CEVRE.fici.fitil - 4;        // patlamaya yakın: zincirleme
    return 'vurdu';
  }
  update(D) {
    const R = this.R; this.t++;
    if (this.durum === 'fitil') {
      this.vy = Math.min(MAXFALL, this.vy + GRAV); this.vx *= 0.9; moveBody(this, R, false);
      if (this.t % 5 === 0) D.parca.push({ x: R.x * TS + this.x + 6, y: R.y * TS + this.y - 2, vx: 0, vy: -0.4, life: 14, c: PAL.kehribar[4], g: 0 });
      if (this.t >= CEVRE.fici.fitil) this.patla(D);
    }
  }
  patla(D) {
    const A = CEVRE.fici, { gx, gy } = this.merkez();
    this.sil = true; this.canli = false; D.olenler.add(this.id);
    D.ses('patlama'); D.gurultu({ gx, gy }, 240); D.sarsinti = Math.max(D.sarsinti, 14); Savas.donma = Math.max(Savas.donma, 5);
    Savas.efekt.push({ tur: 'halka', gx, gy, r: A.r, t: 16, t0: 16 });
    D.patla(gx, gy, 30, [PAL.kehribar[4], PAL.kehribar[3], PAL.kehribar[2], PAL.tas[0]], 3.2);
    for (let i = 0; i < 12; i++) D.parca.push({ x: gx + (Math.random() - 0.5) * 24, y: gy - Math.random() * 10, vx: (Math.random() - 0.5) * 0.7, vy: -0.3 - Math.random() * 0.5, life: 70 + Math.random() * 40 | 0, c: PAL.tas[i % 2], g: -0.004 });
    for (const h of Savas.hedefler(D)) { if (h === this) continue; const k = h.kutu(D), hx = (k.x0 + k.x1) / 2, hy = (k.y0 + k.y1) / 2;
      if (Math.hypot(hx - gx, hy - gy) < A.r + 10) { const r = h.vurul(A.hasar, { denge: A.denge, yon: Math.sign(hx - gx) || 1, itme: 3.6, tur: 'cevre', kalkanKir: true, arka: false, agirlik: 'agir' }); if (h instanceof Dusman) Savas.vurusSonucu(D, r, { durak: 4, sars: 6, agirlik: 'agir' }, hx, hy, Math.sign(hx - gx) || 1, null, h); } }
    const o = Savas.oyuncuMerkez(D); if (Math.hypot(o.gx - gx, o.gy + 15 - gy) < A.r - 6) D.oyuncuVur(A.oyuncuHasar, gx);
    D.duvarPatlat(gx, gy, A.r);
    if (typeof Anlati === 'object') Anlati.olay('cevre_fici');
  }
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), fit = this.durum === 'fitil';
    g.fillStyle = PAL.gece[0]; g.fillRect(x - 1, y, 14, 14);
    g.fillStyle = PAL.kabuk[2]; g.fillRect(x, y + 1, 12, 12); g.fillStyle = PAL.kabuk[3]; g.fillRect(x + 1, y + 1, 3, 12);
    g.fillStyle = PAL.tas[0]; g.fillRect(x, y + 3, 12, 1); g.fillRect(x, y + 10, 12, 1);
    g.fillStyle = PAL.tehlike[1]; g.fillRect(x + 5, y + 5, 3, 3);                                 // kırmızı mühür: barut (renk + biçim: çarpı)
    g.fillStyle = PAL.kemik[0]; g.fillRect(x + 5, y + 5, 1, 1); g.fillRect(x + 7, y + 7, 1, 1);
    g.fillStyle = PAL.kabuk[1]; g.fillRect(x + 6, y - 3, 1, 3);                                   // fitil
    if (fit && (this.t >> 1) % 2) { g.fillStyle = this.t > CEVRE.fici.fitil - 14 ? PAL.tehlike[2] : PAL.kehribar[4]; g.fillRect(x + 5, y - 5, 3, 2); }
  }
}
class AsiliKutuk extends CevreNesne {
  constructor(...a) { super(...a); const n = this.ek[0] || CEVRE.kutuk.genis; this.w = n * TS; this.h = 10; this.x = this.tx * TS; this.y = this.ty * TS; this.vy = 0;
    let t = this.ty; while (t > 0 && !this.R.solid(this.tx, t - 1)) t--; this.tavan = t * TS; }
  kutu() { const R = this.R; return this.durum === 'hazir' ? { x0: R.x * TS + this.x - 4, x1: R.x * TS + this.x + this.w + 4, y0: R.y * TS + this.tavan, y1: R.y * TS + this.y + this.h }
    : { x0: 0, x1: 0, y0: 0, y1: 0 }; }
  vurul(h, o) { if (this.durum !== 'hazir') return 'yok'; this.durum = 'dus'; this.vy = 0.5; Dunya.ses('kirildi'); return 'vurdu'; }
  update(D) {
    if (this.durum !== 'dus') return;
    const R = this.R; this.vy = Math.min(8, this.vy + 0.35); this.y += this.vy;
    const gx = R.x * TS + this.x, gy = R.y * TS + this.y, A = CEVRE.kutuk;
    for (const h of Savas.hedefler(D)) { if (h === this || h.ezildi === this) continue; const k = h.kutu(D);
      if (k.x1 > gx && k.x0 < gx + this.w && k.y0 < gy + this.h && k.y1 > gy) { h.ezildi = this; const r = h.vurul(A.hasar, { denge: A.denge, yon: Math.sign((k.x0 + k.x1) / 2 - (gx + this.w / 2)) || 1, itme: 1.5, tur: 'cevre', yukaridan: true, kalkanKir: true, arka: true, agirlik: 'agir' });
        if (h instanceof Dusman) Savas.vurusSonucu(D, r, { durak: 5, sars: 8, agirlik: 'agir' }, (k.x0 + k.x1) / 2, k.y0, 1, null, h); } }
    const pk = Savas.oyuncuMerkez(D); if (pk.gx > gx && pk.gx < gx + this.w && pk.gy + 4 < gy + this.h && pk.gy + 30 > gy && !this.oyuncuyaDegdi) { this.oyuncuyaDegdi = true; D.oyuncuVur(1, gx + this.w / 2); }
    const ty = Math.floor((this.y + this.h) / TS); let yere = false; for (let tx = Math.floor(this.x / TS); tx < Math.ceil((this.x + this.w) / TS); tx++) if (R.solid(tx, ty) || R.tile(tx, ty) === '=') yere = true;
    if (yere || this.y > R.h * TS) { this.y = ty * TS - this.h; this.durum = 'yerde'; this.canli = false; D.olenler.add(this.id); D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 10); D.toz({ x: this.x + this.w / 2, y: this.y - 20, w: 1, h: 30 }, 12); D.patla(gx + this.w / 2, gy + this.h, 14, [PAL.kabuk[3], PAL.tas[1]], 1.8);
      if (typeof Anlati === 'object') Anlati.olay('cevre_kutuk'); }
  }
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky);
    if (this.durum === 'hazir') { g.fillStyle = PAL.kabuk[3]; for (const dx of [6, this.w - 7]) g.fillRect(x + dx, Math.round(R.y * TS + this.tavan - ky), 1, y - Math.round(R.y * TS + this.tavan - ky) + 2); }
    g.fillStyle = PAL.gece[0]; g.fillRect(x - 1, y - 1, this.w + 2, this.h + 2);
    g.fillStyle = PAL.kabuk[2]; g.fillRect(x, y, this.w, this.h); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y + 1, this.w, 2); g.fillStyle = PAL.kabuk[1]; g.fillRect(x, y + this.h - 2, this.w, 2);
    g.fillStyle = PAL.kabuk[4]; for (const ex of [0, this.w - 3]) { g.fillRect(x + ex, y + 2, 3, 6); } g.fillStyle = PAL.kabuk[2]; g.fillRect(x + 1, y + 4, 1, 2); g.fillRect(x + this.w - 2, y + 4, 1, 2);
  }
}
class Halat extends CevreNesne {
  /* ek: [bağ x, bağ y] (dikme, karo). Sarkacın tepesi tx, ty (tavan); kütük boy karo aşağıda. */
  constructor(...a) { super(...a); const A = CEVRE.halat; this.L = (this.ek[2] || A.boy) * TS; this.a = this.ek[3] != null ? this.ek[3] : A.aci; this.w0 = 0; this.ax = this.tx * TS + 8; this.ay = this.ty * TS;
    this.bx = (this.ek[0] != null ? this.ek[0] : this.tx - 6) * TS + 8; this.by = (this.ek[1] != null ? this.ek[1] : this.ty + 6) * TS + 8; this.vurdu = new Set(); }
  ucNokta() { const R = this.R; return { x: R.x * TS + this.ax + Math.sin(this.a) * this.L, y: R.y * TS + this.ay + Math.cos(this.a) * this.L }; }
  kutu() { const R = this.R; if (this.durum !== 'hazir') return { x0: 0, x1: 0, y0: 0, y1: 0 }; const u = this.ucNokta(), bx = R.x * TS + this.bx, by = R.y * TS + this.by;
    const mx = (u.x + bx) / 2, my = (u.y + by) / 2; return { x0: Math.min(bx, mx) - 6, x1: Math.max(bx, mx) + 6, y0: Math.min(by, my) - 8, y1: Math.max(by, my) + 8 }; }
  vurul(h, o) { if (this.durum !== 'hazir') return 'yok'; this.durum = 'salin'; this.canli = false; Dunya.olenler.add(this.id); Dunya.ses('kirildi'); if (typeof Anlati === 'object') Anlati.olay('cevre_halat'); return 'vurdu'; }
  update(D) {
    if (this.durum !== 'salin') return;
    const A = CEVRE.halat; this.w0 += -GRAV / this.L * 9 * Math.sin(this.a); this.w0 *= A.sonum; this.a += this.w0;
    if (Math.abs(this.w0) < 0.004 && Math.abs(this.a) < A.durma) { this.durum = 'durdu'; return; }
    const u = this.ucNokta(), hiz = Math.abs(this.w0) * this.L;
    if (hiz < 1.2) { this.vurdu.clear(); return; }
    for (const h of Savas.hedefler(D)) { if (h === this || this.vurdu.has(h)) continue; const k = h.kutu(D);
      if (u.x + 9 > k.x0 && u.x - 9 < k.x1 && u.y + 6 > k.y0 && u.y - 6 < k.y1) { this.vurdu.add(h); const yon = Math.sign(this.w0) || 1;
        const r = h.vurul(A.hasar, { denge: A.denge, yon, itme: 4, tur: 'cevre', kalkanKir: true, arka: true, agirlik: 'agir' }); if (h instanceof Dusman) Savas.vurusSonucu(D, r, { durak: 6, sars: 9, agirlik: 'agir' }, u.x, u.y, yon, null, h); } }
    const o = Savas.oyuncuMerkez(D); if (!this.oyuncuT && Math.abs(o.gx - u.x) < 10 && Math.abs(o.gy + 15 - u.y) < 18) { this.oyuncuT = true; D.oyuncuVur(1, u.x); }
  }
  draw(g, D, kx, ky) {
    const R = this.R, u = this.ucNokta(), ax = Math.round(R.x * TS + this.ax - kx), ay = Math.round(R.y * TS + this.ay - ky), ux = Math.round(u.x - kx), uy = Math.round(u.y - ky);
    const cizgi = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };
    g.fillStyle = PAL.tas[0]; g.fillRect(ax - 3, ay, 7, 3);                                         // tavan halkası
    cizgi(ax, ay + 2, ux, uy - 5, PAL.kabuk[3]);
    if (this.durum === 'hazir') { const bx = Math.round(R.x * TS + this.bx - kx), by = Math.round(R.y * TS + this.by - ky); cizgi(ux, uy, bx, by, PAL.kabuk[4]);
      g.fillStyle = PAL.kabuk[1]; g.fillRect(bx - 2, by - 2, 4, 16 + 6); g.fillStyle = PAL.kabuk[3]; g.fillRect(bx - 2, by - 2, 1, 22); if ((D.t >> 4) % 3 === 0) { g.fillStyle = PAL.kehribar[3]; g.fillRect(bx, by - 4, 1, 1); } }
    g.fillStyle = PAL.gece[0]; g.fillRect(ux - 10, uy - 6, 20, 12); g.fillStyle = PAL.kabuk[2]; g.fillRect(ux - 9, uy - 5, 18, 10); g.fillStyle = PAL.kabuk[3]; g.fillRect(ux - 9, uy - 5, 18, 2);
    g.fillStyle = PAL.tas[1]; g.fillRect(ux - 10, uy - 1, 2, 2); g.fillRect(ux + 8, uy - 1, 2, 2);
  }
}
const Cevre = {
  SINIF: { fici: Fici, kutuk: AsiliKutuk, halat: Halat },
  kur(D, oda) {
    const L = ORMAN.odalar[oda.id] && ORMAN.odalar[oda.id].cevre || [];
    L.forEach(([tur, tx, ty, ...ek], i) => { const id = oda.id + '_c' + i, S = this.SINIF[tur];
      if (!S || D.olenler.has(id) || D.varliklar.some(v => v.id === id)) return; D.varliklar.push(new S(tur, oda.id, tx, ty, id, ek)); });
  },
};
