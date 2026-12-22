'use strict';
/* Yıldız Taşı: Fener Burnu'nun düşmanları (Phase 5.3 > 5b; GDD > 7). Ortak tema: su, fener ışığı ve birbirleri.
   - Boğulmuş (sisli, bağışlanabilir): suyun altında bekler, kıyıya yaklaşanı bileğinden tutar ve suya çeker (X/C ile silkin). Karada ağır, suda hızlı. Su çekilince
     kumda kalan kurur: yavaşlar, dengesi yarıya iner. Yanan fenere döner. Küreğini düşürür (kapma).
   - Fener Pervanesi (sürü): yanan fenere koşar, konunca feneri söndürür ve yağ içer. Fener sönükse seni umursamaz. Meşale, kor ve çifte onları dağıtır.
   - Leş Kargası: direkte tüner, döner, işaretli yere pike yapar; ıskalarsa kuma saplanır (açık). Ölene ve pervaneye gider: o sırada seni bırakır. Patlama ürkütür.
   - Tuzlu Kabuklu: önden geçilmez. Hücumunu kıl payı geçersen, karşılarsan, alttan (↑) vurursan ya da zıpkınla çekersen ters döner: yumuşak karnı iki kat açık.
     Kazma ve balta kabuğu çatlatır. Suda kabuğu yumuşar (vuruş yarı yarıya işler).
   - Gelgit Yengeci (mini boss, Deniz Mağarası): kıskaç · yan hücum (duvara çarparsa açık) · gelgit dalgası (iki yana, zıpla) · kuma gömülüp altından çıkma (yeri işaretli)
     · yarı canda ikili kıskaç. Sırtına kakılı bir Bekçi feneri hâlâ yanıyor.
   Etkileşim: karga pervane yer · karga leşe gider · Boğulmuş ve kabuklu ışığa döner · yengeç dalgası küçükleri savurur · su seviyesi hepsini değiştirir. */
Object.assign(DUSMAN, {
  bogulmus: { ad: 'Boğulmuş', aile: 'sisli', kutle: 1.1, yuzey: 'sis', w: 12, h: 30, can: 7, denge: 5, hiz: 0.4, kovala: 0.7, gorus: 120, her: true, alarmR: 0, figur: 'bogulmus',
    saldiri: { menzil: 40, uyari: 26, akt: 7, top: 34, kutu: [0, 44, -6, 30], hasar: 1, itme: 3.4 }, bagislanir: true, kapma: 'kurek',
    kavra: { menzil: 46, uyari: 24, akt: 8, tutma: 70, cekis: 1.1, bekle: 200 }, sudaHiz: 1.7, kuruT: 240 },
  pervane: { ad: 'Fener Pervanesi', aile: 'yaban', kutle: 0.2, yuzey: 'beden', w: 10, h: 8, can: 1, denge: 1, hiz: 0.6, kovala: 1.5, gorus: 200, her: true, alarmR: 0, ucan: true,
    saldiri: { menzil: 0, uyari: 20, akt: 0, top: 0, kutu: [0, 0, 0, 0], hasar: 0, itme: 0 }, yagIcer: 5, sondur: 80, kon: 26 },
  karga: { ad: 'Leş Kargası', aile: 'yaban', kutle: 0.5, yuzey: 'beden', w: 14, h: 10, can: 3, denge: 2, hiz: 1.0, kovala: 1.6, gorus: 190, her: true, alarmR: 150, ucan: true,
    saldiri: { menzil: 0, uyari: 26, akt: 40, top: 50, kutu: [0, 0, 0, 0], hasar: 1, itme: 2.4 }, pike: 3.6, donus: 90, les: 110 },
  kabuklu: { ad: 'Tuzlu Kabuklu', aile: 'yaban', kutle: 1.7, yuzey: 'kabuk', w: 22, h: 14, can: 7, denge: 6, hiz: 0.3, kovala: 0.6, gorus: 130, her: true, alarmR: 0, kabuk: true,
    saldiri: { menzil: 74, uyari: 26, akt: 26, top: 36, kutu: [-2, 22, 0, 14], hasar: 1, itme: 3.6 }, hucumHiz: 2.7, ters: 130, tersCarpan: 2, catlak: 4 },
  yengec: { ad: 'Gelgit Yengeci', aile: 'yaban', kutle: 3, yuzey: 'kabuk', w: 34, h: 24, can: 21, denge: 16, hiz: 0.5, kovala: 0.95, gorus: 240, her: true, alarmR: 0, mini: true, figur: 'ayi',
    saldiri: { menzil: 44, uyari: 30, akt: 8, top: 40, kutu: [0, 46, -6, 24], hasar: 1, itme: 3.6 },
    hucum: { menzil: 90, uyari: 34, hiz: 3.8, sersem: 78 }, kukreme: { uyari: 36, r: 60, itme: 3.4 }, faz2Hiz: 1.05, dalga: { hiz: 2.1, boy: 13 },
    zirh: { carpan: 0.15, denge: 0.2, sabir: 3, pencere: 80, kontraUyari: 14, enCok: 0.15, acikSinir: 0.13 }, sendele: 44, faz2Esik: 0.5,
    cift: { uyari: 26 }, sicra: { uyari: 44, sure: 30, r: 40, toparlan: 42, hasar: 1 }, toparlan: 22, hucumHasar: 1, dolan: { mesafe: 100, sure: 60, bekle: 40 }, karsila: { acik: 26, carpan: 1 } },
});
Object.assign(Figur.TIP, {
  bogulmus: { ad: 'Boğulmuş', silah: 'kurek', gen: 1, boy: 0, sisli: true, ceket: [PAL.deniz[1], PAL.deniz[2], PAL.deniz[4]], astar: PAL.gece[1], etek: 'uzun', atki: [PAL.yaprak[1], PAL.yaprak[2], PAL.yaprak[3]],
    pant: [PAL.gece[1], PAL.deniz[1]], bot: [PAL.gece[0], PAL.gece[1]], sac: [PAL.deniz[1], PAL.deniz[2], PAL.deniz[3]], yuz: 'bos', el: PAL.deniz[4] },
});
const FenerDusman = {
  suda(D, v) { const R = v.R; if (!R.su) return false; const s = Fener.yuzey(D, R); return s != null && v.y + v.h * 0.6 > s && Fener.suIcinde(D, R, v.x + v.w / 2, v.y + v.h - 2); },
  tuvalCiz(v, g, D, kx, ky, ciz) { const R = v.R, sars = v.sarsT > 0 && v.canli ? [0, 1, 1, 1, 2, 2, 2, 1, 1, 1, 0][v.sarsT] || 0 : 0, x = Math.round(R.x * TS + v.x - kx) + sars * (v.sarsYon || 0), y = Math.round(R.y * TS + v.y - ky); if (x < -60 || x > VW + 60 || y < -60 || y > VH + 60) return;
    const b = v.parlaK(D), f = v.face; if (!v.canli) g.globalAlpha = Math.max(0, 1 - v.dt / 46);
    ciz((px, py, w, h, c) => { g.fillStyle = b ? Sanat.karis(c, PAL.kemik[0], b) : c; g.fillRect(x + (f > 0 ? px : v.w - px - w), y + py, w, h); }, x, y); g.globalAlpha = 1; },
  /* ölüm: leş yeri (karga gelir) */
  lesler: [],
  dusmanOldu(D, e, nasil) { if (!e.R || !e.R.fener || nasil === 'bagisla' || nasil === 'birak') return; const m = e.merkez(); this.lesler.push({ gx: m.gx, gy: m.gy + e.h / 2, t: D.t }); if (this.lesler.length > 6) this.lesler.shift(); },
};
class Bogulmus extends Dusman {
  constructor(...a) { super(...a); this.kavT = 0; this.kuru = 0; }
  update(D) {
    if (this.donuk || !this.canli) return super.update(D);
    const T = this.T, K = T.kavra, su = FenerDusman.suda(D, this), p = D.p, o = Savas.oyuncuMerkez(D), m = this.merkez(), dx = o.gx - m.gx, dy = Math.abs(o.gy + 15 - m.gy); if (this.kavT > 0) this.kavT--;
    this.su = su; this.kuru = su ? 0 : this.kuru + 1;                                     // kumda kalan kurur
    if (this.kuru === T.kuruT && this.denge > T.denge / 2) { this.denge = T.denge / 2; }
    if (this.durum === 'kavra_uyari' || this.durum === 'kavra') {
      this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; this.vx *= 0.7;
      if (this.durum === 'kavra_uyari' && this.dt >= K.uyari) { this.durumAyarla('kavra'); this.vurdu = false; D.ses('stomp', 0.6); }
      else if (this.durum === 'kavra') { if (this.dt <= K.akt && !this.vurdu && Math.sign(dx) === this.face && Math.abs(dx) < K.menzil && dy < 30) { this.vurdu = true; if (!p.dokunulmaz && !(p.dokunulmazT > 0) && !(Savas.kars && Savas.karsilaPencere())) { p.agT = Math.max(p.agT || 0, K.tutma); this.tutuyor = K.tutma; D.ses('sersem'); Anlati.olay('bogulmus_kavradi'); } else if (Savas.kars && Savas.karsilaPencere()) Savas.karsiladi(D, this, m.gx); }
        if (this.tutuyor > 0) { this.tutuyor--; const yon = this.suYonu(D); if (p.agT > 0 && !p.olu) { const ao = D.aktif, on = Math.floor((p.x + (yon > 0 ? p.w + 1 : -1)) / TS); if (!ao.solid(on, Math.floor((p.y + 4) / TS)) && !ao.solid(on, Math.floor((p.y + p.h - 2) / TS))) { p.x += yon * K.cekis; this.x += yon * K.cekis * (this.R.solid(Math.floor((this.x + (yon > 0 ? this.w + 1 : -1)) / TS), Math.floor((this.y + this.h - 2) / TS)) ? 0 : 1); } } else this.tutuyor = 0; }     // en yakın suya doğru çeker; ağ gibi silkinilir
        if (this.dt > K.akt && !(this.tutuyor > 0)) { this.kavT = K.bekle; this.durumAyarla('toparlan'); } }
      this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); return;
    }
    if (this.durum === 'kovala' && !(this.kavT > 0) && Math.abs(dx) < K.menzil && dy < 30 && Math.sign(dx) === this.face && this.biletVar(D) && (su || this.suYakin(D))) { this.durumAyarla('kavra_uyari'); D.ses('uyari'); return; }
    if (this.fark < 2 && D.fenerYanik && Math.abs(dx) < 170 && dy < 60) this.farkEt(D);                 // ışığa döner
    super.update(D);
    if (this.durum === 'kovala') { const hiz = su ? T.sudaHiz : this.kuru > T.kuruT ? 0.55 : 1; this.vx *= Math.min(1.12, 0.9 + hiz * 0.12) * (hiz < 1 ? 0.8 : 1); if (su) this.x += Math.sign(this.vx) * 0.45 * (this.R.solid(Math.floor((this.x + (this.vx > 0 ? this.w + 2 : -2)) / TS), Math.floor((this.y + 10) / TS)) ? 0 : 1); }
  }
  suYakin(D) { const R = this.R; if (!R.su) return false; const s = Fener.yuzey(D, R); for (let d = 1; d < 6; d++) for (const y of [-1, 1]) { const tx = Math.floor(this.x / TS) + d * y; if (tx < 0 || tx >= R.w) continue; if (Fener.suIcinde(D, R, tx * TS + 8, s + 6) && !R.solid(tx, Math.floor((s + 6) / TS)) && s < this.y + this.h + 48) return true; } return false; }
  suYonu(D) { const R = this.R, s = Fener.yuzey(D, R), px = (D.aktif.x - R.x) * TS + D.p.x; if (s == null) return -this.face; for (let d = 1; d < 9; d++) for (const y of [this.face * -1, this.face]) { const tx = Math.floor(px / TS) + d * y; if (tx > 0 && tx < R.w && !R.solid(tx, Math.floor((s + 6) / TS)) && Fener.suIcinde(D, R, tx * TS + 8, s + 6)) return y; } return -this.face; }
  uyariKalan() { return this.durum === 'kavra_uyari' ? Math.max(0, this.T.kavra.uyari - this.dt) : super.uyariKalan(); }
  uyariToplam() { return this.durum === 'kavra_uyari' ? this.T.kavra.uyari : super.uyariToplam(); }
  karsilandi(D) { this.tutuyor = 0; super.karsilandi(D); }
  vurul(h, o) { this.tutuyor = 0; if (this.kuru > this.T.kuruT) h *= 1.25; return super.vurul(h, o); }
  draw(g, D, kx, ky) { super.draw(g, D, kx, ky); if (!this.canli) return; const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky);
    for (let i = 0; i < 3; i++) { const k = (this.anim * 0.6 + i * 13) % 30; g.fillStyle = PAL.deniz[4]; g.fillRect(x + 2 + i * 4, y + 6 + Math.round(k * 0.8), 1, 2); }                                     // üstünden süzülen su
    if (this.kuru > this.T.kuruT) { g.fillStyle = PAL.tuz[1]; for (let i = 0; i < 5; i++) g.fillRect(x + (i * 5) % 12, y + 8 + (i * 7) % 20, 1, 1); } }                                                      // kuruyunca tuz lekeleri
}
class Pervane extends Dusman {
  constructor(...a) { super(...a); this.durum = 'uc'; this.evX = this.x; this.evY = this.y = Math.max(8, this.y - 34); this.faz = this.id.length * 1.7 + this.evX; }
  update(D) {
    if (this.donuk || !this.canli) { this.t++; this.dt++; if (!this.canli) { this.vy = Math.min(2, this.vy + 0.1); moveBody(this, this.R, false); if (this.dt > 46) this.sil = true; } return; }
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--;
    const T = this.T, R = this.R, m = this.merkez(), o = Savas.oyuncuMerkez(D), fx = o.gx + D.p.face * 8, fy = o.gy + 16; let hx = R.x * TS + this.evX + Math.sin(this.t / 50 + this.faz) * 30, hy = R.y * TS + this.evY + Math.cos(this.t / 37 + this.faz) * 12, hiz = T.hiz;
    if (this.durum === 'tuzak') { if (this.dt > this.tuzakT) this.durumAyarla('uc'); return; }
    if (this.durum === 'sendele') { if (this.dt > 60) this.durumAyarla('uc'); return; }
    if (this.kacT > 0) { this.kacT--; hx = m.gx - (o.gx - m.gx); hy = m.gy - 40; hiz = T.kovala * 1.3; }
    else if (D.fenerYanik && Math.hypot(fx - m.gx, fy - m.gy) < T.gorus) { hx = fx + Math.sin(this.t / 6 + this.faz) * 7; hy = fy + Math.cos(this.t / 7 + this.faz) * 6; hiz = T.kovala; this.fark = 2;
      if (Math.hypot(fx - m.gx, fy - m.gy) < 12) { if (++this.konT > T.kon) { this.konT = 0; D.d.yag = Math.max(0, D.d.yag - T.yagIcer); D.fenerKapaliT = Math.max(D.fenerKapaliT || 0, T.sondur); this.kacT = 80; D.ses('hisirti'); D.patla(m.gx, m.gy, 6, [PAL.kehribar[3], PAL.tuz[0]], 1); Anlati.olay('pervane_sondurdu'); } } else this.konT = 0; }
    this.vx += (Math.sign(hx - m.gx) * Math.min(hiz, Math.abs(hx - m.gx) / 6) - this.vx) * 0.12; this.vy += (Math.sign(hy - m.gy) * Math.min(hiz, Math.abs(hy - m.gy) / 6) - this.vy) * 0.14; this.face = Math.sign(this.vx) || this.face;
    if (this.itme) { this.vx = this.itme; this.itme *= 0.8; if (Math.abs(this.itme) < 0.2) this.itme = 0; } moveBody(this, R, false);
  }
  tepki(o) { this.itme = o.yon * 2.4; this.vy = -1; }
  uyariKalan() { return this.konT > 0 ? Math.max(0, this.T.kon - this.konT) : -1; }
  tehlikeR() { return 0; }
  draw(g, D, kx, ky) { FenerDusman.tuvalCiz(this, g, D, kx, ky, P => { const k = (this.anim >> 1) % 2 ? 0 : 3; P(4, 2, 3, 5, PAL.kabuk[3]); P(4, 1, 2, 1, PAL.kemik[0]); P(0, 1 + k, 4, 3, PAL.tuz[0]); P(7, 1 + k, 4, 3, PAL.badana[2]); P(1, 2 + k, 1, 1, PAL.kehribar[2]); P(9, 2 + k, 1, 1, PAL.kehribar[2]); }); }
}
class Karga extends Dusman {
  constructor(...a) { super(...a); this.durum = 'tunek'; this.evX = this.x; this.evY = this.y; this.sira = 0; }
  uyariKalan() { return this.durum === 'uyari' ? Math.max(0, this.T.saldiri.uyari - this.dt) : -1; }
  tehlikeR() { return 400; } kacisYonu() { return -1; }
  farkEt(D, alarmdan) { if (this.fark === 2) return; this.fark = 2; this.durumAyarla('uc'); D.ses('fark'); if (!alarmdan) for (const v of D.varliklar) if (v instanceof Karga && v !== this && v.canli && v.oda === this.oda) { v.fark = 2; v.durumAyarla('uc'); } }
  update(D) {
    if (this.donuk || !this.canli) { this.t++; this.dt++; if (!this.canli) { this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); if (this.dt > 46) this.sil = true; } return; }
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--;
    const T = this.T, m = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - m.gx, dy = o.gy + 8 - m.gy, p = D.p, R = this.R; let g = 0;
    for (const s of D.sesler) if (s.n > this.sonSes) { this.sonSes = s.n; if (s.r > 150 && Math.hypot(s.gx - m.gx, s.gy - m.gy) < s.r) { this.durumAyarla('kac2'); return; } }                                  // patlama ve çan ürkütür
    const git = (hx, hy, hiz) => { const u = Math.hypot(hx - m.gx, hy - m.gy) || 1; this.vx += ((hx - m.gx) / u * hiz - this.vx) * 0.08; this.vy += ((hy - m.gy) / u * hiz - this.vy) * 0.08; this.face = Math.sign(this.vx) || this.face; return u; };
    switch (this.durum) {
      case 'tunek': { this.vx = 0; this.vy = 0; if (this.gorur(D) && Math.hypot(dx, dy) < T.gorus) this.farkEt(D); return; }
      case 'uc': { const av = this.avBul(D); if (av) { this.av = av; this.durumAyarla('les'); break; } git(o.gx + Math.cos(this.t / 40 + this.evX) * 70, o.gy - 62, T.kovala); if (this.dt > T.donus && !p.olu && Math.abs(dx) < 120 && this.biletVar(D)) { this.durumAyarla('uyari'); D.ses('uyari'); } break; }
      case 'uyari': { this.vx *= 0.86; this.vy *= 0.86; this.face = Math.sign(dx) || this.face; if (this.dt >= T.saldiri.uyari) { const u = Math.hypot(dx, dy + 10) || 1; this.vx = dx / u * T.pike; this.vy = Math.max(1.6, (dy + 10) / u * T.pike); this.vurdu = false; this.durumAyarla('pike'); D.ses('kac'); } break; }
      case 'pike': { const k = this.kutu(D), ao = D.aktif, B = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h }; if (!this.vurdu && Savas.kutuKes(k, B)) this.vurdu = D.oyuncuVur(1, m.gx, T.saldiri.itme, this);
        if (this.durum !== 'pike') break; if (this.onGround || this.hitWall) { this.durumAyarla(this.vurdu === true ? 'uc' : 'toparlan'); D.toz({ x: this.x + 7, y: this.y, w: 1, h: this.h }, 4); if (this.vurdu !== true) D.ses('tok'); } else if (this.dt > T.saldiri.akt) this.durumAyarla('uc'); break; }
      case 'toparlan': { this.vx = 0; g = 1; if (this.dt > T.saldiri.top) { this.durumAyarla('uc'); this.vy = -2; } break; }                                                 // ıskaladı: kuma saplandı, açık
      case 'les': { const a = this.av; if (!a || a.v && !a.v.canli || D.t - (a.t || D.t) > 900) { this.durumAyarla('uc'); break; } const q = a.v ? a.v.merkez() : a, u = git(q.gx, q.gy - (a.v ? 0 : 6), T.kovala); if (u < 12) { this.vx *= 0.5; this.vy *= 0.5; if (a.v) { a.v.canli = false; a.v.sil = true; D.patla(q.gx, q.gy, 6, [PAL.tuz[0], PAL.kabuk[3]], 1); D.ses('hisirti'); Anlati.olay('karga_pervane'); this.av = null; this.durumAyarla('doydu'); } else if ((this.yeT = (this.yeT || 0) + 1) > T.les) { this.yeT = 0; FenerDusman.lesler = FenerDusman.lesler.filter(l => l !== a); this.av = null; this.durumAyarla('uc'); } } break; }
      case 'doydu': { git(R.x * TS + this.evX, R.y * TS + this.evY, T.hiz); if (this.dt > 90) this.durumAyarla('uc'); break; }
      case 'kac2': { git(m.gx - dx * 2, m.gy - 80, T.kovala * 1.4); if (this.dt > 150) this.durumAyarla('uc'); break; }
      case 'sendele': case 'tuzak': { g = 1; this.vx *= 0.9; if (this.dt > (this.durum === 'tuzak' ? this.tuzakT : 60)) { this.denge = T.denge; this.durumAyarla('uc'); } break; }
      case 'havada': { g = 1; if (this.onGround || this.dt > 40) this.durumAyarla('sendele'); break; }
      default: this.durumAyarla('uc');
    }
    if (g) this.vy = Math.min(MAXFALL, this.vy + GRAV); if (this.itme) { this.vx = this.itme; this.itme *= 0.8; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    moveBody(this, R, false);
  }
  /* yakındaki pervane ya da taze leş (kendi öldürdüğün düşman): karga seni bırakır */
  avBul(D) { const m = this.merkez(); for (const v of D.varliklar) if (v instanceof Pervane && v.canli && v.oda === this.oda && Math.hypot(v.merkez().gx - m.gx, v.merkez().gy - m.gy) < 90) return { v }; const l = FenerDusman.lesler.find(l => D.t - l.t < 600 && D.t - l.t >= 0 && Math.hypot(l.gx - m.gx, l.gy - m.gy) < 180); return l || null; }
  acikMi() { return ACIK_DURUM.has(this.durum) || this.durum === 'toparlan' || this.durum === 'les' || this.karsiT > 0; }
  draw(g, D, kx, ky) {
    const yer = ['tunek', 'toparlan', 'sendele', 'tuzak', 'les'].includes(this.durum) && Math.abs(this.vy) < 0.6, uy = this.durum === 'uyari', N = PAL.gece;
    // gövde kara; sırtı, kanat ucu ve gagası açık: gri denizin ve göğün önünde biçimi seçilir
    FenerDusman.tuvalCiz(this, g, D, kx, ky, P => { const A = PAL.arduvaz; P(-3, 5, 6, 2, N[0]); P(-4, 6, 4, 1, A[3]); P(2, 2, 10, 6, N[0]); P(3, 2, 8, 1, A[4]); P(10, -1, 5, 5, N[0]); P(11, -1, 3, 1, A[4]); P(15, 1, 3, 2, PAL.kehribar[3]); P(13, 1, 1, 1, uy ? PAL.tehlike[2] : PAL.kemik[0]);
      if (yer) { P(5, 8, 1, 2, PAL.kehribar[1]); P(8, 8, 1, 2, PAL.kehribar[1]); P(3, 4, 6, 3, N[1]); P(3, 6, 6, 1, A[3]); } else if (this.durum === 'pike') { P(-2, 0, 11, 3, N[0]); P(-4, -1, 8, 1, A[4]); } else { const k = (this.anim >> 2) % 4, dy = [-8, -2, 5, -2][k]; for (let i = 0; i < 10; i++) { const wy = 3 + Math.round(dy * i / 9); P(8 - i, wy, 2, 3, N[0]); P(8 - i, wy, 2, 1, i > 5 ? A[4] : A[2]); } } });
    if (uy) { const m = this.merkez(); this.parilti(g, D, m.gx - kx + this.face * 9, m.gy - ky - 1); }
  }
}
class Kabuklu extends Dusman {
  constructor(...a) { super(...a); this.catlakSay = 0; }
  gorur(D) { return super.gorur(D) || D.fenerYanik && this.uzaklik(D) < 170 && Math.abs(Savas.oyuncuMerkez(D).gy + 15 - this.merkez().gy) < 50; }
  update(D) {
    if (this.durum === 'ters') { this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; this.vx *= 0.9; if (this.itme) { this.vx = this.itme; this.itme *= 0.8; if (Math.abs(this.itme) < 0.2) this.itme = 0; } this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); if (this.dt > this.T.ters) { this.denge = this.T.denge; this.durumAyarla('kovala'); } return; }
    if (this.canli && !this.donuk && this.durum === 'saldiri') {                                       // hücum: düz gider; oyuncu içinden kıl payı geçerse ya da duvara çarparsa ters döner
      this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; this.vx = this.face * this.T.hucumHiz; this.vy = Math.min(MAXFALL, this.vy + GRAV); this.saldiriKontrol(D); if (this.durum !== 'saldiri') return; if (this.vurdu === 'kacildi') { this.tersDon(D); return; } moveBody(this, this.R, false);
      if (this.hitWall && this.dt > 3) { D.ses('tok'); D.sarsinti = Math.max(D.sarsinti, 4); this.tersDon(D); return; } if (this.dt > this.T.saldiri.akt) this.durumAyarla('toparlan'); return; }
    super.update(D);
  }
  tersDon(D) { this.vurdu = 'ters'; this.vy = -2.6; this.onGround = false; this.durumAyarla('ters'); D.ses('denge'); const m = this.merkez(); D.patla(m.gx, m.gy, 10, [PAL.tuz[1], PAL.pas[2]], 1.8); Anlati.olay('kabuklu_ters'); }
  karsilandi(D) { this.tersDon(D); }
  tuzaga(D, s) { if (this.durum === 'ters') return; super.tuzaga(D, s); }
  vurul(h, o) {
    if (!this.canli) return 'yok'; const D = Dunya, m = this.merkez();
    if (this.durum === 'ters') { h *= this.T.tersCarpan / (SILAH_ETKI[Silah.id(D.p)] && SILAH_ETKI[Silah.id(D.p)].kabuk || 1); return super.vurul(h, o); }        // karnı kabuk değil: silahın kabuk cezası işlemez
    if (o.agirlik === 'kaldir' || o.kalkanKir || o.tur === 'cevre' || o.tur === 'testi') { this.can -= h * 0.5; this.parla = 6; if (this.can <= 0) { this.ol(D, 'bitir'); return 'kirdi'; } this.tersDon(D); return 'kirdi'; }
    if (FenerDusman.suda(D, this)) { h *= 0.5; return super.vurul(h, { ...o, denge: (o.denge || 0) * 0.5 }); }          // suda kabuğu yumuşar
    const w = Silah.id(D.p); if (w === 'kazma' || w === 'balta' || o.tur === 'kapmaKazma') { this.catlakSay += w === 'balta' ? 2 : 1; if (this.catlakSay >= this.T.catlak) { this.catlakSay = 0; D.ses('kirildi'); this.tersDon(D); return 'kirdi'; } }
    if (o.arka && !o.yukaridan) return super.vurul(h * 0.5, o);
    this.fark = 2; if (this.durum === 'devriye') this.durumAyarla('kovala'); D.patla(m.gx - (o.yon || 0) * 10, m.gy, 4, [PAL.tuz[1], PAL.kemik[0]], 1.2); return 'blok';
  }
  tepki(o) { this.itme = o.yon * 0.8; }
  acikMi() { return this.durum === 'ters' || ACIK_DURUM.has(this.durum); }
  draw(g, D, kx, ky) {
    const ters = this.durum === 'ters', uy = this.durum === 'uyari', yur = Math.abs(this.vx) > 0.1 ? (this.anim >> 3) % 2 : 0, S = PAL.pas, TZ = PAL.tuz;
    FenerDusman.tuvalCiz(this, g, D, kx, ky, P => {
      if (ters) { for (let i = 0; i < 20; i++) { const h2 = Math.round(Math.sin((i + 1) / 21 * 3.14) * 7); P(1 + i, 13 - h2 + 1, 1, h2, S[1]); P(1 + i, 13, 1, 1, S[2]); } P(3, 6, 16, 3, PAL.ten[1]); P(5, 6, 12, 1, PAL.ten[2]); for (let i = 0; i < 5; i++) P(3 + i * 4, 1 + ((this.anim >> 2) + i) % 3, 1, 5, S[2]); return; }
      for (let i = 0; i < 22; i++) { const h2 = Math.round(Math.sin((i + 1) / 23 * 3.14) * 11); P(i, 12 - h2, 1, h2, i % 5 === 0 ? S[0] : S[1]); P(i, 12 - h2, 1, 2, i % 3 ? TZ[1] : TZ[0]); } for (let i = 0; i < this.catlakSay; i++) { P(8 + i * 3, 4 + (i % 2) * 2, 1, 5, PAL.gece[0]); }
      for (let i = 0; i < 4; i++) P(3 + i * 5, 12 + ((i + yur) % 2), 2, 2, S[2]); P(20, 8, 5, 3, S[2]); P(24, 6 + (uy ? -3 : 0), 2, 4, S[2]); P(19, 5, 1, 1, PAL.kemik[0]); });
    if (uy) { const m = this.merkez(); this.parilti(g, D, m.gx - kx + this.face * 14, m.gy - ky - 3); }
    if (this.canli && ['supheli', 'tepki'].includes(this.durum)) { const m = this.merkez(); text(g, this.durum === 'supheli' ? '?' : '!', Math.round(m.gx - kx), Math.round(m.gy - ky - 16), 8, this.durum === 'supheli' ? PAL.kemik[0] : PAL.tehlike[2], 'center', 700); }
  }
}
/* Gelgit Yengeci: Sisli Ayı'nın dövüş iskeleti (zırh, evre, sıralı özel saldırılar), kendi saldırıları ve çizimiyle: kükreme yerine gelgit dalgası, sıçrayış yerine kuma gömülme */
class GelgitYengeci extends SisliAyi {
  constructor(...a) { super(...a); this.dalgalar = []; }
  update(D) {
    this.dalgaAdim(D); if (this.canli && this.fark === 2 && !this.tanitti) { this.tanitti = true; D.afis = { ust: 'Deniz Mağarası', ad: 'Gelgit Yengeci', t: 150 }; }
    if (this.canli && this.durum === 'sicra') {                                                          // gömüldü: işaretli yere kumun altından gider, altından çıkar
      this.t++; this.dt++; this.anim++; const T = this.T.sicra, R = this.R; this.x = this.sx0 - R.x * TS - this.w / 2 + (this.isaret - this.sx0) * Math.min(1, this.dt / T.sure); this.x = Math.max(TS + 2, Math.min((R.w - 1) * TS - this.w - 2, this.x)); this.vx = this.vy = 0; this.onGround = true;
      if (D.t % 4 === 0) D.toz({ x: this.x + this.w / 2, y: this.y, w: 1, h: this.h }, 2); if (this.dt >= T.sure) this.indi(D); return; }
    const once = this.durum, faz = this.faz; super.update(D);
    if (once === 'sicra_uyari' && this.durum === 'sicra') { this.vy = 0; this.onGround = true; }
    if (faz === 1 && this.faz === 2) { D.afis = { ust: 'Gelgit Yengeci', ad: 'suyu çağırıyor', t: 90 }; this.suYuksel = true; }
  }
  vurul(h, o) { if (this.durum === 'sicra') return 'yok'; return super.vurul(h, o); }
  ol(D, nasil) { super.ol(D, nasil); Anlati.olay('yengec_oldu'); D.soyle([['not', 'Yengeç yan yattı. Sırtındaki fener bir kez daha yandı, sonra söndü. Kabuğunun açtığı yarıktan deniz içeri dolmaya başladı.']]); }
  /* gelgit dalgası: iki yana yerden giden su; zıplanır. Küçükleri savurur */
  kukre(D) {
    const m = this.merkez(); this.durumAyarla('kukreme'); D.ses('stomp'); D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 9); const y = this.R.y * TS + this.y + this.h, v = this.T.dalga.hiz * (this.faz === 2 ? 1.15 : 1);
    this.dalgalar.push({ x: m.gx - 16, y, vx: -v, t: 0 }, { x: m.gx + 16, y, vx: v, t: 0 });
    for (const e of D.varliklar) if (e instanceof Dusman && e !== this && e.canli && e.oda === this.oda && !e.T.boss && e.uzaklik && Math.hypot(e.merkez().gx - m.gx, e.merkez().gy - m.gy) < 90) { e.itme = Math.sign(e.merkez().gx - m.gx) * 4; if (e.tersDon && e.durum !== 'ters') e.tersDon(D); }
  }
  dalgaAdim(D) {
    if (!this.dalgalar.length) return; const R = this.R, p = D.p, ao = D.aktif, pb = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h }, boy = this.T.dalga.boy;
    for (const w of this.dalgalar) { w.x += w.vx; w.t++; if (!w.vurdu && Savas.kutuKes({ x0: w.x - 6, x1: w.x + 6, y0: w.y - boy, y1: w.y }, pb)) w.vurdu = D.oyuncuVur(1, w.x, 2.8, w); }
    this.dalgalar = this.dalgalar.filter(w => w.t < 200 && !R.solid(Math.floor(w.x / TS) - R.x, Math.floor((w.y - 4) / TS) - R.y));
  }
  tehlikeler() { return [...super.tehlikeler(), ...this.dalgalar.map(w => ({ tur: 'dalga', x: w.x, vx: w.vx }))]; }
  tehlikeR() { return this.durum === 'kukreme_uyari' ? 0 : super.tehlikeR(); }
  draw(g, D, kx, ky) {
    const f = this.face, S = PAL.pas, TZ = PAL.tuz, K = PAL.kehribar, d = this.durum, gom = d === 'sicra' ? 20 : d === 'sicra_uyari' ? Math.round(12 * Math.min(1, this.dt / this.T.sicra.uyari)) : 0, uy = this.uyariKalan() >= 0 && d !== 'sicra', yur = Math.abs(this.vx) > 0.2 ? (this.anim >> 2) % 2 : 0, R = this.R;
    for (const w of this.dalgalar) { const X = Math.round(w.x - kx), Y = Math.round(w.y - ky), h = this.T.dalga.boy, yon = Math.sign(w.vx); for (let k = 0; k < h; k++) { g.fillStyle = k < 2 ? TZ[1] : k < 6 ? PAL.deniz[4] : PAL.deniz[3]; const gen = 2 + Math.round(k * 0.6); g.fillRect(X - gen + yon * Math.max(0, 5 - k), Y - h + k, gen * 2, 1); } }
    FenerDusman.tuvalCiz(this, g, D, kx, ky, P => { const y0 = gom; if (gom >= 20) { P(4, 20, 26, 4, PAL.tuz[0]); return; }
      for (let i = 0; i < 4; i++) { const k = ((i + yur) % 2) * 2; P(2 + i * 8, 18 + k + y0 * 0.2, 3, 6 - k, S[1]); P(1 + i * 8, 16 + y0 * 0.4, 3, 3, S[2]); }
      for (let i = 0; i < 34; i++) { const h2 = Math.round(Math.sin((i + 1) / 35 * 3.14) * 17); P(i, 18 - h2 + y0, 1, Math.min(h2, 24 - (18 - h2 + y0)), i % 7 === 0 ? S[0] : S[1]); P(i, 18 - h2 + y0, 1, 2, i % 4 ? S[2] : TZ[0]); } for (let i = 0; i < 9; i++) P(4 + (i * 11) % 27, 6 + (i * 5) % 9 + y0, 2, 1, TZ[1]);
      P(8, -4 + y0, 7, 8, PAL.tas[0]); P(9, -3 + y0, 5, 6, K[this.anim % 13 < 7 ? 3 : 4]); P(7, -5 + y0, 9, 1, PAL.tas[1]);                                                                                 // sırtına kakılı fener
      const kk = d === 'saldiri' || d === 'saldiri2' ? 12 : uy && d.startsWith('uyari') ? -5 : 2; P(30 + kk, 6 + y0, 9, 4, S[2]); P(36 + kk, 2 + y0, 4, 5, S[2]); P(36 + kk, 10 + y0, 4, 4, S[1]); P(39 + kk, 3 + y0, 2, 2, TZ[1]); P(26, 7 + y0, 6 + Math.max(0, kk), 3, S[1]); P(27, 3 + y0, 1, 3, S[2]); P(30, 3 + y0, 1, 3, S[2]); P(27, 2 + y0, 1, 1, uy ? PAL.tehlike[2] : PAL.kemik[0]); P(30, 2 + y0, 1, 1, uy ? PAL.tehlike[2] : PAL.kemik[0]); });
    if (uy) { const m = this.merkez(); this.parilti(g, D, m.gx - kx + f * 28, m.gy - ky - 8); if (d === 'kukreme_uyari') { g.fillStyle = PAL.tehlike[2]; g.globalAlpha = 0.6; const w = Math.round(30 * Math.min(1, this.dt / this.T.kukreme.uyari)); g.fillRect(Math.round(m.gx - kx) - w, Math.round(R.y * TS + this.y + this.h - ky) - 1, w * 2, 1); g.globalAlpha = 1; } }
    if (this.isaret != null) { const ix = Math.round(this.isaret - kx), iy = Math.round(R.y * TS + this.y + this.h - ky), r = this.T.sicra.r, u = d === 'sicra_uyari' ? Math.min(1, this.dt / this.T.sicra.uyari) : 1; g.globalAlpha = 0.35 + 0.4 * u; g.fillStyle = PAL.tehlike[1]; g.fillRect(ix - Math.round(r * u), iy - 1, Math.round(r * u) * 2, 2); g.fillStyle = PAL.tehlike[2]; g.fillRect(ix - 1, iy - 5, 3, 5); g.globalAlpha = 1; }
  }
}
Object.assign(DUSMAN_SINIF, { bogulmus: Bogulmus, pervane: Pervane, karga: Karga, kabuklu: Kabuklu, yengec: GelgitYengeci });
