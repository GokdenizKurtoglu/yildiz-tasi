'use strict';
/* Yıldız Taşı: Fısıltı Ormanı'nın yeni düşmanları (derinlik turu 4; GDD > 7). Sayılar his_ayar.js > DUSMAN; çekirdek js/dunya/dusman.js.
   - Aç Tilki (sürü): sürü halinde dolanır (yan rolü), sırayla sıçrar; canı azalınca kaçar, iki tilki kaçınca sürü dağılır.
     Sersemlemiş bir sisliyi görürse onu avlar (karar vermekte gecikirsen köylüyü sen değil tilkiler kaybettirir). Ayının kükremesinden kaçar; ağa takılır.
   - Ağ Örümceği (kontrol): tavandan ipiyle sarkar, ağ atar (tutulan oyuncu bir süre yavaşlar ve zıplayamaz; X ya da C ile silkinir).
     Yere düşen ağ yama olur: oyuncuyu ve tilkileri tutar. Vurulunca ipinden düşer, yerde ısırır. Meşale ve Kor ağını ve kendisini yakar.
   - Mantar Ana (destek): kımıldamaz; spor bulutu salar: içindeki düşmanları iyileştirir, oyuncuyu yakar. Fener ışığında spor tutmaz.
   - Sisli Ayı (mini boss; bağışlanabilir): pençe, duvara kadar hücum (duvara çarpınca uzun süre açık), kükreme (iter, tilkileri dağıtır). Yarı canda hızlanır. */
class Tilki extends Dusman {
  update(D) {
    if (this.donuk || !this.canli) return super.update(D);
    if (this.durum === 'av') return this.avAdim(D);
    super.update(D);
    if (this.canli && (this.durum === 'devriye' || this.durum === 'kovala' || this.durum === 'supheli') && !(this.vurulduT > 0)) {
      const h = this.avBul(D); if (h) { this.avHedef = h; this.avT = 0; this.durumAyarla('av'); }
    }
    if (this.vurulduT > 0) this.vurulduT--;
  }
  avBul(D) { const m = this.merkez(); let en = null, eu = this.T.av.r; for (const v of D.varliklar) if (v instanceof Dusman && v !== this && v.canli && v.oda === this.oda && v.durum === 'sersem' && v.T.aile === 'sisli') { const u = Math.abs(v.merkez().gx - m.gx); if (u < eu) { eu = u; en = v; } } return en; }
  avAdim(D) {
    const h = this.avHedef, R = this.R; this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--;
    if (!h || !h.canli || h.durum !== 'sersem') { this.avHedef = null; this.durumAyarla('kovala'); return; }
    const dx = h.merkez().gx - this.merkez().gx; this.face = Math.sign(dx) || this.face;
    if (Math.abs(dx) > 14) { this.vx = this.face * this.T.kovala; this.avT = 0; }
    else { this.vx = 0; if (++this.avT % 20 === 1) { D.ses('vurus2', 0.6); h.parla = 3; } if (this.avT >= this.T.av.sure) { h.avlandi = true; h.ol(D, 'av'); this.avHedef = null; this.durumAyarla('kovala'); if (typeof Anlati === 'object') Anlati.olay('tilki_av'); } }
    this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, R, false);
  }
  vurul(h, o) {
    this.vurulduT = 120; if (this.durum === 'av') this.durumAyarla('kovala');
    const r = super.vurul(h, o);
    if (this.canli && this.can <= this.T.kacCan) this.kac(Dunya);
    return r;
  }
  kac(D) {
    if (this.durum === 'kac' || !this.canli) return;
    this.canli = false; this.kacti = true; this.durumAyarla('kac'); D.ses('hisirti');
    const kacan = D.varliklar.filter(v => v instanceof Tilki && v.oda === this.oda && v.kacti).length;
    if (kacan >= this.T.sizinti) for (const v of D.varliklar) if (v instanceof Tilki && v.oda === this.oda && v.canli) v.kac(D);     // sürü dağılır
  }
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), f = this.face, beyaz = this.parlaK(D);
    if (x < -30 || x > VW + 30) return;
    if (this.durum === 'olu') g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    if (this.durum === 'kac' && this.dt > 90) g.globalAlpha = Math.max(0, 1 - (this.dt - 90) / 60);
    const P = (px, py, c) => { g.fillStyle = beyaz ? Sanat.karis(c, PAL.kemik[0], beyaz) : c; g.fillRect(x + (f > 0 ? px : this.w - 1 - px), y + py, 1, 1); };
    const kos = Math.abs(this.vx) > 0.2 ? (this.anim >> 2) % 2 : 0, cok = this.durum === 'uyari' || this.durum === 'av' && this.avT > 0;
    const C = { G: PAL.gece[0], k: PAL.kabuk[2], K: PAL.kabuk[3], d: PAL.kabuk[1], W: PAL.kemik[0], E: PAL.kehribar[4], N: PAL.gece[0] };
    const M = cok ? ['................', '..........G.G...', 'WW.......GkGkG..', 'WkG....GGKKKKEKN', 'GkkGGGGKKKKKKKG.', '.GkKKKKKKKKWG...', '..GkkkkkkkkWG...']
                  : ['..........G.G...', '.........GkGk...', 'WW......GkKKKG..', 'WkG....GKKKEKKKN', 'GkkGGGGkKKKKKGG.', '.GkKKKKKKKKWG...', '..GkkkkkkkkWG...'];
    M.forEach((r, py) => { for (let px = 0; px < r.length; px++) if (r[px] !== '.') P(px - 1, py, C[r[px]]); });
    const L = kos ? [[2, 1], [5, 0], [9, 1], [12, 0]] : [[2, 0], [5, 0], [9, 0], [12, 0]];
    for (const [lx, u] of L) { P(lx, 7, PAL.kabuk[1]); P(lx, 8, PAL.gece[1]); if (!u) P(lx, 9, PAL.gece[0]); else P(lx + 1, 9, PAL.gece[0]); }
    if (this.durum === 'uyari' && (this.dt >> 1) % 2) P(14, 4, PAL.tehlike[2]);
    g.globalAlpha = 1;
  }
}
class Orumcek extends Dusman {
  constructor(...a) { super(...a); const R = this.R, tx = Math.floor((this.x + 7) / TS); let ty = Math.floor(this.y / TS); while (ty > 0 && !R.solid(tx, ty - 1)) ty--; this.ipY = ty * TS; this.asY = this.y; this.durum = 'asili'; this.agBekle = 30; }
  update(D) {
    if (this.donuk || this.dustu || !this.canli) return super.update(D);
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.agBekle > 0) this.agBekle--;
    const A = this.T.ag, m = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - m.gx, dy = o.gy + 15 - m.gy;
    this.y = this.asY + Math.sin(this.t / 40) * 3; this.face = Math.sign(dx) || this.face;
    const gor = Math.abs(dx) < A.menzil && dy > -20 && Math.hypot(dx, dy) < A.menzil * 1.3 && !D.p.olu && !(D.golge > 0) && Savas.gorusVar(D, m.gx, m.gy + 6, o.gx, o.gy + 10);
    if (this.durum === 'asili' && gor && this.agBekle <= 0) { this.fark = 2; this.durumAyarla('ag_uyari'); D.ses('uyari'); }
    else if (this.durum === 'ag_uyari' && this.dt >= A.uyari) {
      const u = Math.hypot(dx, dy) || 1; D.varliklar.push(new AgMermi(this.oda, m.gx, m.gy + 4, dx / u * A.hiz, dy / u * A.hiz, this)); D.ses('firlat');
      this.agBekle = A.ara; this.durumAyarla('asili');
    }
  }
  vurul(h, o) {
    if (o && (o.tur === 'mesale' || o.tur === 'kor')) h *= this.T.yanar;
    const asili = !this.dustu, r = super.vurul(h, o);
    if (asili && this.canli && r !== 'yok') { this.dustu = true; this.vy = 0.5; this.durumAyarla('havada'); }
    return r;
  }
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), beyaz = this.parlaK(D), uy = this.durum === 'ag_uyari';
    if (x < -30 || x > VW + 30) return;
    if (this.durum === 'olu') g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    if (!this.dustu && this.canli) { g.fillStyle = PAL.kemik[0]; g.globalAlpha = 0.55; g.fillRect(x + 7, Math.round(R.y * TS + this.ipY - ky), 1, Math.max(0, y - Math.round(R.y * TS + this.ipY - ky))); g.globalAlpha = 1; }
    const k = col => beyaz ? Sanat.karis(col, PAL.kemik[0], beyaz) : col, c = null, ad = (this.anim >> 3) % 2;
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { g.fillStyle = k(PAL.gece[0]); const lx = x + 7 + s * (3 + i), ly = y + 3 + i;            // sekiz bacak: kırık açılı
      g.fillRect(lx, ly - 2 + ((i + ad) % 2), 1, 3); g.fillRect(lx + s, ly + 1, 1, 2); }
    g.fillStyle = k(PAL.gece[1]); g.fillRect(x + 4, y + 2, 7, 6); g.fillStyle = k(PAL.kabuk[1]); g.fillRect(x + 5, y + 3, 5, 4);
    g.fillStyle = PAL.kemik[0]; g.fillRect(x + 6, y + 4, 1, 1); g.fillRect(x + 8, y + 4, 1, 1); g.fillRect(x + 7, y + 6, 1, 1);         // soluk desen: dört nokta
    if (uy) { g.fillStyle = (this.dt >> 1) % 2 ? PAL.tehlike[2] : PAL.kehribar[4]; g.fillRect(x + 6, y + 8, 3, 2); }
    g.globalAlpha = 1;
  }
}
/* ağ: uçar; oyuncuya değerse tutar, tilkiye değerse sabitler, zemine değerse yama olur */
class AgMermi {
  constructor(oda, gx, gy, vx, vy, sahip) { Object.assign(this, { oda, gx, gy, vx, vy, t: 0, sahip }); }
  update(D) {
    this.t++; this.gx += this.vx; this.gy += this.vy;
    const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS));
    if (!R || this.t > 160) { this.sil = true; return; }
    if (R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y)) { this.sil = true; D.varliklar.push(new AgYama(R.id, this.gx - R.x * TS, (Math.floor(this.gy / TS) - R.y) * TS)); return; }
    const o = Savas.oyuncuMerkez(D);
    if (Math.abs(o.gx - this.gx) < 8 && this.gy > o.gy && this.gy < o.gy + 30) { this.sil = true; if (D.oyuncuVur(0, this.gx, 0.6, this) !== 'karsilandi') D.agla(this.sahip ? this.sahip.T.ag.tutma : 80); return; }
    for (const v of D.varliklar) if (v instanceof Tilki && v.canli && v.oda === R.id) { const k = v.kutu(D); if (this.gx > k.x0 && this.gx < k.x1 && this.gy > k.y0 && this.gy < k.y1) { this.sil = true; v.tuzaga(D, 140); return; } }
  }
  draw(g, D, kx, ky) { const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky); g.fillStyle = PAL.kemik[0]; g.globalAlpha = 0.85; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 1, y - 1, 3, 3); g.globalAlpha = 1; }
}
/* yerdeki ağ yaması: üstünden geçen oyuncuyu yavaşlatır, tilkiyi tutar; yanar (meşale, Kor, patlama) */
class AgYama {
  constructor(oda, x, y) { Object.assign(this, { oda, x, y, t: 0, w: 22, canli: true, T: { yuzey: 'ahsap' } }); }
  get R() { return Dunya.odalar[this.oda]; }
  kutu() { const R = this.R; return { x0: R.x * TS + this.x - 11, x1: R.x * TS + this.x + 11, y0: R.y * TS + this.y - 6, y1: R.y * TS + this.y + 2 }; }
  merkez() { const k = this.kutu(); return { gx: (k.x0 + k.x1) / 2, gy: k.y0 }; }
  uzaklik(D) { const m = this.merkez(), o = Savas.oyuncuMerkez(D); return Math.hypot(m.gx - o.gx, m.gy - o.gy - 15); }
  yakin(D, r) { return this.uzaklik(D) < r; }
  vurul(h, o) { if (o && (o.tur === 'mesale' || o.tur === 'kor' || o.tur === 'cevre' || o.tur === 'testi')) { this.sil = true; this.canli = false; Dunya.patla(this.merkez().gx, this.merkez().gy, 10, [PAL.kehribar[4], PAL.kehribar[2]], 1.2); return 'kirdi'; } return 'yok'; }
  update(D) {
    this.t++; if (this.t > (DUSMAN.orumcek.ag.yama)) { this.sil = true; return; }
    const k = this.kutu(), o = Savas.oyuncuMerkez(D);
    if (o.gx > k.x0 && o.gx < k.x1 && o.gy + 30 > k.y0 && o.gy + 26 < k.y1 + 4 && D.p.onGround) D.agla(12, true);
    for (const v of D.varliklar) if (v instanceof Tilki && v.canli && v.durum !== 'tuzak' && v.oda === this.oda) { const b = v.kutu(D); if (b.x1 > k.x0 && b.x0 < k.x1 && b.y1 > k.y0 && b.y1 < k.y1 + 4) v.tuzaga(D, 120); }
  }
  draw(g, D, kx, ky) { const k = this.kutu(), x = Math.round(k.x0 - kx), y = Math.round(k.y1 - ky); g.globalAlpha = 0.6; g.fillStyle = PAL.kemik[0];
    for (let i = 0; i < 22; i += 3) g.fillRect(x + i, y - 1 - (i % 2), 2, 1); for (let i = 0; i < 5; i++) g.fillRect(x + 3 + i * 4, y - 4 + (i % 2), 1, 3); g.globalAlpha = 1; }
}
class MantarAna extends Dusman {
  constructor(...a) { super(...a); this.durum = 'bekle'; this.sporT = 60; }
  update(D) {
    if (this.donuk || !this.canli) return super.update(D);
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--;
    const A = this.T.spor, m = this.merkez(), o = Savas.oyuncuMerkez(D);
    this.vy = Math.min(MAXFALL, this.vy + GRAV); this.vx = 0; moveBody(this, this.R, false);
    if (this.durum === 'sendele') { if (this.dt > 50) { this.denge = this.T.denge; this.durumAyarla('bekle'); } return; }
    if (this.durum === 'bekle') { if (Math.hypot(o.gx - m.gx, o.gy - m.gy) < this.T.gorus && --this.sporT <= 0) { this.durumAyarla('spor_uyari'); D.ses('uyari'); } }
    else if (this.durum === 'spor_uyari' && this.dt >= A.uyari) {
      const isikta = D.fenerYanik && Math.abs(o.gx - m.gx) < 100 && Math.sign(m.gx - o.gx) === D.p.face;
      if (isikta) { this.can -= 1; this.parla = 6; D.ses('hisirti'); D.patla(m.gx, m.gy - 8, 10, [PAL.kehribar[3], PAL.kemik[0]], 1); if (typeof Anlati === 'object') Anlati.olay('mantar_isikta'); if (this.can <= 0) { this.ol(D, 'bitir'); return; } }
      else D.varliklar.push(new SporBulut(this.oda, m.gx, m.gy - 4, A));
      this.sporT = A.ara; this.durumAyarla('bekle');
    }
  }
  vurul(h, o) { if (o && (o.tur === 'mesale' || o.tur === 'kor')) h *= this.T.yanar; const r = super.vurul(h, o); this.itme = 0; this.vy = 0; if (this.durum === 'havada') this.durumAyarla('sendele'); return r; }
  tepki() {}
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), beyaz = this.parlaK(D), uy = this.durum === 'spor_uyari';
    if (x < -40 || x > VW + 40) return;
    if (this.durum === 'olu') g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    const sis = uy ? Math.min(3, this.dt >> 3) : 0, c = col => beyaz ? Sanat.karis(col, PAL.kemik[0], beyaz) : col;
    g.fillStyle = c(PAL.kemik[0]); g.fillRect(x + 8, y + 10, 6, 10); g.fillStyle = c(PAL.tas[1]); g.fillRect(x + 8, y + 10, 2, 10);              // sap
    for (let py = 0; py < 11; py++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((py - 7) / 8, 2))) * (11 + sis)); g.fillStyle = c(py < 3 ? PAL.kabuk[3] : py < 8 ? PAL.kabuk[2] : PAL.kabuk[1]); g.fillRect(x + 11 - w, y + py - sis, w * 2, 1); }
    g.fillStyle = c(PAL.gece[1]); for (let i = -9; i <= 9; i += 2) g.fillRect(x + 11 + i, y + 10, 1, 1);                                     // solungaçlar
    g.fillStyle = c(PAL.kemik[0]); for (const [px, py] of [[5, 3], [14, 2], [9, 5], [17, 5]]) g.fillRect(x + px, y + py - sis, 1, 1);
    if (uy && (this.dt >> 1) % 2) { g.fillStyle = PAL.tehlike[2]; g.fillRect(x + 10, y - 2 - sis, 2, 2); }
    if ((this.anim >> 4) % 3 === 0) { g.fillStyle = PAL.yaprak[4]; g.fillRect(x + 4 + (this.anim >> 2) % 14, y - 2 - (this.anim >> 3) % 6, 1, 1); }
    g.globalAlpha = 1;
  }
}
class SporBulut {
  constructor(oda, gx, gy, A) { Object.assign(this, { oda, gx, gy, A, t: 0, iyiles: new Set(), yakti: false }); }
  update(D) {
    this.t++; const A = this.A, r = A.r * Math.min(1, this.t / 30);
    if (this.t > A.sure) { this.sil = true; return; }
    if (D.fenerYanik) { const o = Savas.oyuncuMerkez(D); if (Math.abs(o.gx - this.gx) < 100 && Math.sign(this.gx - o.gx) === D.p.face) { this.t = Math.max(this.t, A.sure - 12); } }     // ışık sporu yakar
    for (const v of D.varliklar) if (v instanceof Dusman && v.canli && v.oda === this.oda && !(v instanceof MantarAna) && !this.iyiles.has(v)) { const m = v.merkez(); if (Math.hypot(m.gx - this.gx, m.gy - this.gy) < r) { this.iyiles.add(v); v.can = Math.min(v.T.can, v.can + A.iyiles); v.denge = v.T.denge; v.parla = 2; } }
    if (!this.yakti && this.t > A.gecik && this.t < A.sure - 12) { const o = Savas.oyuncuMerkez(D); if (Math.hypot(o.gx - this.gx, o.gy + 15 - this.gy) < r * 0.85) { this.yakti = true; D.oyuncuVur(A.hasar, this.gx, 1.2); } }
  }
  draw(g, D, kx, ky) {
    const A = this.A, k = this.t / A.sure, r = A.r * Math.min(1, this.t / 30), x = this.gx - kx, y = this.gy - ky;
    g.globalAlpha = 0.5 * (1 - k * 0.7);
    for (let i = 0; i < 70; i++) { const a = Sanat.hash(i, 1, 99) * 6.28 + this.t / 60, d = Math.sqrt(Sanat.hash(i, 2, 99)) * r; g.fillStyle = i % 3 ? PAL.yaprak[4] : PAL.kemik[0]; g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * 0.6), 1, 1); }
    if (this.t > A.gecik - 10 && this.t < A.gecik) { g.globalAlpha = 0.3; g.strokeStyle = PAL.tehlike[2]; g.beginPath(); g.arc(Math.round(x), Math.round(y), r * 0.85, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
  }
}
class SisliAyi extends Dusman {
  /* Sisli Ayı (mini boss; sağlamlaştırma 2b): beş saldırı. pençe · hücum (duvara kadar; çarparsa uzun açık) · kükreme (iter, tilkileri dağıtır)
     · yarı canda: ikili pençe (ikinci vuruşun kısa uyarısı) ve sıçrayış (oyuncunun yerine; iniş yeri işaretli, şok dalgası).
     Açık anları: pençe/kükreme sonrası toparlanma, duvara çarpma, sıçrayış inişi, karşılanma. Zırh ve Bitir eşiği DUSMAN.ayi'de. */
  constructor(...a) { super(...a); this.ozelT = 120; this.sira = 0; this.faz = 1; this.isaret = null; this.dolanSay = 0; }
  uyariKalan() {
    const T = this.T, hiz = this.faz === 2 ? T.faz2Hiz : 1, d = this.durum;
    const U = { uyari: Math.max(18, T.saldiri.uyari / hiz), hucum_uyari: Math.max(20, T.hucum.uyari / hiz), kukreme_uyari: Math.max(20, T.kukreme.uyari / hiz), uyari2: T.cift.uyari, sicra_uyari: T.sicra.uyari }[d];
    return U == null ? (d === 'sicra' ? Math.max(0, T.sicra.sure - this.dt) : -1) : Math.max(0, U - this.dt);
  }
  uyariToplam() { const T = this.T; return { uyari: T.saldiri.uyari, hucum_uyari: T.hucum.uyari, kukreme_uyari: T.kukreme.uyari, uyari2: T.cift.uyari, sicra_uyari: T.sicra.uyari, sicra: T.sicra.sure }[this.durum] || 1; }
  tehlikeR() { const d = this.durum; return d === 'hucum_uyari' || d === 'hucum' ? 400 : d === 'kukreme_uyari' ? 60 : d.startsWith('sicra') ? 0 : this.T.saldiri.menzil + 28; }
  kacisYonu() { return this.durum === 'hucum_uyari' ? 1 : -1; }           // hücumdan içinden geçerek (kıl payı) kaçılır
  tehlikeler() { return this.isaret ? [{ tur: 'alan', x0: this.isaret - this.T.sicra.r, x1: this.isaret + this.T.sicra.r, kalan: this.durum === 'sicra' ? Math.max(0, this.T.sicra.sure - this.dt) : 99 }] : []; }
  kontra(D) { this.yonel(Math.sign(Savas.oyuncuMerkez(D).gx - this.merkez().gx));
    if (Math.abs(Savas.oyuncuMerkez(D).gx - this.merkez().gx) > this.T.saldiri.menzil + 4) { this.durumAyarla('hucum_uyari'); this.dt = Math.max(0, this.T.hucum.uyari - 20); D.ses('uyari'); return; }   // menzil dışından dürten (mızrak): üstüne hücum
    this.durumAyarla('uyari'); this.dt = Math.max(0, Math.max(18, this.T.saldiri.uyari) - this.T.zirh.kontraUyari); D.ses('uyari'); }
  update(D) {
    if (this.donuk || !this.canli || ['sersem', 'teslim', 'tuzak', 'havada', 'olu', 'bagislandi', 'devriye', 'supheli', 'tepki'].includes(this.durum)) {
      const once = this.fark; super.update(D); if (once < 2 && this.fark === 2 && !this.tanitti) { this.tanitti = true; D.afis = { ad: this.T.ad, t: 150 }; } return; }
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--;
    const T = this.T, H = T.hucum, K = T.kukreme, m = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - m.gx, hiz = this.faz === 2 ? T.faz2Hiz : 1;
    if (this.faz === 1 && this.can <= T.can * T.faz2Esik) { this.faz = 2; D.ses('fark'); D.sarsinti = Math.max(D.sarsinti, 10); this.ozelT = 30;
      if (typeof Telsiz === 'object' && D.p.kim === 'goko') D.afis = { ust: 'Sisli Ayı', ad: 'öfkelendi', t: 90 }; }
    let hedefVx = 0;
    switch (this.durum) {
      case 'kovala': {
        this.yonel(Math.sign(dx)); this.ozelT -= hiz;
        if (this.ozelT <= 0) { this.ozelT = 150; const L = this.faz === 2 ? ['sicra', 'kukreme', 'hucum'] : ['kukreme', 'hucum'], s = L[this.sira++ % L.length];   // özel saldırılar sırayla
          if (s === 'sicra') { this.durumAyarla('sicra_uyari'); this.isaret = o.gx; D.ses('uyari'); break; }
          if (s === 'kukreme' || Math.abs(dx) <= H.menzil) { this.durumAyarla('kukreme_uyari'); D.ses('uyari'); break; }
          this.durumAyarla('hucum_uyari'); D.ses('uyari'); break; }
        if (Math.abs(dx) < T.saldiri.menzil && Math.abs(o.gy + 15 - m.gy) < 34) { this.durumAyarla('uyari'); D.ses('uyari'); break; }
        hedefVx = this.face * T.kovala * hiz; break;
      }
      case 'uyari': { if (this.dt >= Math.max(18, T.saldiri.uyari / hiz)) { this.durumAyarla('saldiri'); this.vurdu = false; D.ses('agir'); } break; }
      case 'saldiri': case 'saldiri2': {
        if (this.dt <= T.saldiri.akt) this.saldiriKontrol(D);
        if (this.dt > T.saldiri.akt) {
          if (this.durum === 'saldiri' && this.faz === 2 && this.vurdu !== 'karsilandi') { this.yonel(Math.sign(dx)); this.durumAyarla('uyari2'); D.ses('uyari'); }   // ikili pençe
          else { this.durumAyarla('toparlan'); this.topSure = this.vurdu === true ? T.toparlan * 0.5 : T.toparlan; } }       // isabet ettiyse çabuk toparlanır
        break;
      }
      case 'uyari2': { if (this.dt >= T.cift.uyari) { this.durumAyarla('saldiri2'); this.vurdu = false; D.ses('agir'); } break; }
      case 'hucum_uyari': { this.yonel(Math.sign(dx)); if (this.dt >= Math.max(20, H.uyari / hiz)) { this.durumAyarla('hucum'); this.vurdu = false; D.ses('agir'); } break; }
      case 'hucum': {
        hedefVx = this.face * H.hiz * hiz; this.vx = hedefVx;
        const k = this.kutu(D), p = D.p, ao = D.aktif, B = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h };
        if (!this.vurdu && Savas.kutuKes(k, B)) this.vurdu = D.oyuncuVur(T.hucumHasar || 1, m.gx, 4.2, this);
        if (this.durum === 'hucum' && this.dt > 120) this.durumAyarla('toparlan');
        if (D.t % 4 === 0) D.toz({ x: this.x + this.w / 2, y: this.y, w: 1, h: this.h }, 2);
        break;
      }
      case 'kukreme_uyari': { if (this.dt >= Math.max(20, K.uyari / hiz)) this.kukre(D); break; }
      case 'kukreme': { if (this.dt > 30) this.durumAyarla('toparlan'); break; }
      case 'sicra_uyari': { this.yonel(Math.sign(this.isaret - m.gx)); if (this.dt >= T.sicra.uyari) { this.durumAyarla('sicra'); D.ses('agir'); this.vy = -5.2; this.onGround = false; this.sx0 = m.gx; } break; }
      case 'sicra': { const u = Math.min(1, this.dt / T.sicra.sure); this.vx = (this.isaret - this.sx0) / T.sicra.sure; if (this.dt > 6 && this.onGround) this.indi(D); break; }
      case 'inis': { if (this.dt > T.sicra.toparlan) this.durumAyarla('kovala'); break; }
      case 'toparlan': { if (this.dt > (this.topSure || T.toparlan) / hiz) { this.topSure = 0; this.durumAyarla(++this.dolanSay % 2 ? 'dolan' : 'kovala'); } break; }
      case 'dolan': {                                                     // geri çekilip dolanır (açık değil), uzaktan hücum ya da sıçrayış seçer
        const ad = Math.abs(dx); this.face = Math.sign(dx) || this.face;
        if (ad < T.dolan.mesafe && this.dt < T.dolan.sure) hedefVx = -Math.sign(dx || 1) * T.kovala * 0.8 * hiz;
        else if (this.dt > T.dolan.bekle) { this.durumAyarla(ad > H.menzil && this.dolanSay % 4 === 1 ? 'hucum_uyari' : 'kovala'); if (this.durum !== 'kovala') D.ses('uyari'); }
        break;
      }
      case 'sendele': { if (this.dt > 60) { this.denge = T.denge; this.durumAyarla('kovala'); } break; }
    }
    if (this.durum !== 'hucum' && this.durum !== 'sicra') this.vx += (hedefVx - this.vx) * 0.2;
    if (this.itme) { this.vx = this.itme * 0.5; this.itme *= 0.75; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    this.vy = Math.min(MAXFALL, this.vy + GRAV); const vx0 = this.vx; moveBody(this, this.R, false);
    if (this.durum === 'hucum' && this.hitWall && Math.abs(vx0) > 2) {                                  // duvara çarptı: uzun süre açık
      D.sarsinti = Math.max(D.sarsinti, 12); D.ses('tok'); D.ses('denge'); D.patla(m.gx + this.face * 14, m.gy, 16, [PAL.tas[1], PAL.kemik[0]], 2.2);
      this.can = Math.max(this.can - 2, 0.5); this.parla = 6; this.denge = Math.max(0, this.denge - 4); this.durumAyarla('sendele'); this.dt = 60 - H.sersem; if (typeof Anlati === 'object') Anlati.olay('ayi_duvar');
    }
  }
  /* sıçrayış inişi: şok dalgası (yerdeysen), sonra uzun açık */
  indi(D) {
    const m = this.merkez(), o = Savas.oyuncuMerkez(D), r = this.T.sicra.r; this.isaret = null; this.durumAyarla('inis'); this.vx = 0;
    D.ses('stomp'); D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 12); Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy + 10, r, t: 16, t0: 16 }); D.toz({ x: this.x + this.w / 2, y: this.y, w: 1, h: this.h }, 10);
    if (Math.abs(o.gx - m.gx) < r && Math.abs(o.gy + 15 - m.gy) < 34 && D.p.onGround) D.oyuncuVur(this.T.sicra.hasar || 1, m.gx, 3.6, this);
  }
  acikMi() { return super.acikMi() || this.durum === 'inis' || this.durum === 'kukreme'; }
  kukre(D) {
    const K = this.T.kukreme, m = this.merkez(), o = Savas.oyuncuMerkez(D);
    this.durumAyarla('kukreme'); D.ses('borazan'); D.sarsinti = Math.max(D.sarsinti, 9); Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy, r: K.r, t: 18, t0: 18 });
    if (Math.hypot(o.gx - m.gx, o.gy + 15 - m.gy) < K.r && !D.p.dokunulmaz) { D.p.vx = Math.sign(o.gx - m.gx || 1) * K.itme; D.p.vy = -2.2; D.p.onGround = false; }
    for (const v of D.varliklar) if (v instanceof Tilki && v.canli && v.oda === this.oda) v.kac(D);                          // tilkiler dağılır
  }
  karsilandi(D) { const A = this.T.karsila; this.vurdu = 'karsilandi'; this.karsiT = A.acik; this.denge = Math.max(1, this.denge - 4); this.durumAyarla('sendele'); this.dt = 60 - A.acik; D.ses('denge'); }
  draw(g, D, kx, ky) {
    const R = this.R, sars = this.sarsT > 0 && this.canli ? [0, 1, 1, 1, 2, 2, 2, 1, 1, 1, 0][this.sarsT] || 0 : 0, x = Math.round(R.x * TS + this.x - kx) + sars * (this.sarsYon || 0), y = Math.round(R.y * TS + this.y - ky), f = this.face, beyaz = this.parlaK(D);
    if (x < -50 || x > VW + 50) return;
    if (this.durum === 'olu') g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    if (this.durum === 'bagislandi') g.globalAlpha = Math.max(0, 1 - this.dt / 160);
    const P = (px, py, w, h, c) => { g.fillStyle = beyaz ? Sanat.karis(c, PAL.kemik[0], beyaz) : c; g.fillRect(x + (f > 0 ? px : this.w - px - w), y + py, w, h); };
    const uy = this.durum === 'uyari' || this.durum === 'hucum_uyari' || this.durum === 'kukreme_uyari', alc = this.durum === 'hucum' || this.durum === 'hucum_uyari' || this.durum === 'sicra_uyari' ? 3 : 0, ad = Math.abs(this.vx) > 0.2 ? (this.anim >> 3) % 2 : 0;
    for (let py = 0; py < 20; py++) for (let px = 0; px < 26; px++) {                                   // kambur gövde: arkası yüksek elips
      const ry = 8 + (1 - px / 26) * 3, d = Math.pow((px - 13) / 13, 2) + Math.pow((py - 12 - alc + (1 - px / 26) * 2) / ry, 2); if (d > 1) continue;
      P(px + 1, py + 2, 1, 1, d > 0.82 ? PAL.gece[0] : py + alc < 9 ? PAL.tas[1] : py > 15 ? PAL.gece[2] : PAL.tas[0]); }
    for (let i = 0; i < 8; i++) P(4 + i * 2, 3 + alc + Math.round(Math.abs(i - 3) * 0.6), 1, 2, PAL.kemik[0]);                  // sırtta sis tüyleri
    for (let py = 0; py < 9; py++) for (let px = 0; px < 9; px++) { const d = Math.hypot(px - 4, py - 4); if (d > 4.4) continue; P(19 + px, 8 + alc * 2 + py, 1, 1, d > 3.6 ? PAL.gece[0] : PAL.tas[0]); }   // baş
    P(27, 12 + alc * 2, 3, 3, PAL.tas[1]); P(29, 12 + alc * 2, 1, 1, PAL.gece[0]); P(21, 7 + alc * 2, 2, 2, PAL.tas[0]); P(24, 11 + alc * 2, 2, 1, PAL.gece[0]);   // burun, kulak, boş göz
    for (const [lx, k] of [[4, 0], [9, 1], [17, 0], [22, 1]]) { P(lx, 19, 4, 7 - ((k + ad) % 2), PAL.gece[1]); P(lx, 19, 1, 6, PAL.gece[2]); }      // bacaklar
    P(24, 24, 5, 2, PAL.kemik[0]);                                                                                                    // pençe
    if (uy || this.durum === 'uyari2' || this.durum === 'sicra_uyari') { const k = this.uyariKalan(), r = 1 + Math.round(Math.min(1, 1 - k / Math.max(1, this.uyariToplam())) * 3); g.fillStyle = PAL.tehlike[2];
      const gx = x + (f > 0 ? 30 : this.w - 30), gy = y + 23; g.fillRect(gx - r, gy, r * 2 + 1, 1); g.fillRect(gx, gy - r, 1, r * 2 + 1); g.fillStyle = PAL.kehribar[4]; g.fillRect(gx, gy, 1, 1); }   // pençe ucunda parıltı
    if (this.isaret != null) { const ix = Math.round(this.isaret - kx), iy = Math.round(R.y * TS + this.y + this.h - ky), r = this.T.sicra.r, u = this.durum === 'sicra_uyari' ? Math.min(1, this.dt / this.T.sicra.uyari) : 1;
      g.globalAlpha = 0.35 + 0.4 * u; g.fillStyle = PAL.tehlike[1]; g.fillRect(ix - Math.round(r * u), iy - 1, Math.round(r * u) * 2, 2); g.fillStyle = PAL.tehlike[2]; g.fillRect(ix - 1, iy - 4, 3, 4); g.globalAlpha = 1; }   // iniş yeri
    if (this.canli) for (let i = 0; i < 8; i++) { const px = Math.round(x + 2 + Sanat.hash(i, this.anim >> 3, 7) * this.w), py = Math.round(y + this.h - 2 - Sanat.hash(i, this.anim >> 3, 8) * 6); g.fillStyle = i % 2 ? PAL.kemik[0] : PAL.tas[1]; g.globalAlpha = 0.5; g.fillRect(px, py, 1, 1); g.globalAlpha = 1; }
    if (this.durum === 'sersem') { const mx = x + this.w / 2, my = y - 6; for (let i = 0; i < 3; i++) { const a = D.t / 12 + i * 2.1; g.fillStyle = PAL.kemik[0]; g.fillRect(mx + Math.round(Math.cos(a) * 8), my + Math.round(Math.sin(a) * 2), 1, 1); } }
    g.globalAlpha = 1;
  }
}
const DUSMAN_SINIF = { tilki: Tilki, orumcek: Orumcek, mantar: MantarAna, ayi: SisliAyi };
