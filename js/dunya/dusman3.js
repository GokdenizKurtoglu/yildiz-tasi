'use strict';
/* Yıldız Taşı: Yankı Mağaraları'nın düşmanları (Phase 5.2; GDD > 7). Sayılar his_ayar.js > DUSMAN (MAGARA_DUSMAN burada eklenir; savaş sayısı
   olarak his_ayar'a ait, bölge dosyası yüklenince tabloya katılır). Ortak tema: karanlık ve ses.
   - Yankı Yarasası: tavanda uyur; ses (koşu, vuruş, çan) ya da çok yakın geçiş uyandırır; havada döner, kırmızı çığlıkla dalar (karşılanabilir).
     Ninni Ana'yı uyutmuşsan (ninni yardımı) ilk uyanan sürü bir kez yeniden uyur.
   - Kör Madenci (sisli, bağışlanabilir): görmez, yalnız duyar; son sesin yerine yürür, dibine gelince ağır kazma. Sessiz yürüyen yanından geçer.
   - Sarkıt Avcısı: tavanda sarkıt kılığında; altından geçen olursa titrer ve düşer, sonra yerde sıçrar.
   - Kristal Kemirgen: kristallerin ışığını yer (kristal söner); fener yanarsa ışığa koşar, dokununca yağ çalar ve kaçar. Kazma iki kat işler.
   - Gölge Sümüklü (çevresel): yavaş; dokunduğu oyuncunun feneri bir süre yanmaz. Meşale ve Kor üç kat yakar.
   - Kenan (mini boss; Kör Ocak): Madenci Usta'nın kardeşi; kör, sesle bulur; kazma savuruşu ve yere vuruş (şok dalgası); bağışlanabilir.
   - Kerim (adlı düşman; Sümüklü Dehliz): Duman'ın yaveri, Pıtırcık'ı öldüren çizmeli. Teslim olunca karar senin. */
Object.assign(DUSMAN, {
  yarasa: { ad: 'Yankı Yarasası', aile: 'yaban', kutle: 0.4, yuzey: 'beden', w: 12, h: 8, can: 2, denge: 1, hiz: 1.2, kovala: 1.6, gorus: 0, her: true, alarmR: 0,
    saldiri: { menzil: 0, uyari: 20, akt: 30, top: 40, kutu: [0, 12, 0, 8], hasar: 1, itme: 2 }, uyanma: 170, dalis: 3.4 },
  madenci: { ad: 'Kör Madenci', aile: 'sisli', kutle: 1.2, yuzey: 'sis', w: 12, h: 30, can: 7, denge: 5, hiz: 0.4, kovala: 0.7, gorus: 22, her: true, alarmR: 0, figur: 'madenci', kor: true,
    saldiri: { menzil: 28, uyari: 26, akt: 7, top: 36, kutu: [0, 32, -8, 30], hasar: 1, itme: 3.2 }, bagislanir: true, kapma: 'kazma' },
  sarkit: { ad: 'Sarkıt Avcısı', aile: 'yaban', kutle: 0.6, yuzey: 'kristal', w: 12, h: 12, can: 3, denge: 2, hiz: 0.8, kovala: 1.2, gorus: 70, her: true, alarmR: 0,
    saldiri: { menzil: 60, uyari: 18, akt: 16, top: 28, kutu: [-2, 14, 0, 12], hasar: 1, itme: 2.2, sicra: true }, tavan: true },
  kemirgen: { ad: 'Kristal Kemirgen', aile: 'yaban', kutle: 0.4, yuzey: 'kristal', w: 10, h: 8, can: 2, denge: 1, hiz: 0.9, kovala: 1.8, gorus: 160, her: true, alarmR: 0,
    saldiri: { menzil: 0, uyari: 20, akt: 0, top: 0, kutu: [0, 0, 0, 0], hasar: 0, itme: 0 }, yagCal: 14, yeme: 120 },
  sumuklu: { ad: 'Gölge Sümüklü', aile: 'yaban', kutle: 2, yuzey: 'beden', w: 18, h: 10, can: 5, denge: 6, hiz: 0.15, kovala: 0.25, gorus: 90, her: true, alarmR: 0,
    saldiri: { menzil: 0, uyari: 20, akt: 0, top: 0, kutu: [0, 0, 0, 0], hasar: 1, itme: 1.2 }, sondur: 150, yanar: 3 },
  kenan: { ad: 'Kenan', aile: 'sisli', kutle: 2.2, yuzey: 'sis', w: 14, h: 32, can: 20, denge: 11, hiz: 0.5, kovala: 0.85, gorus: 26, her: true, alarmR: 0, figur: 'kenan', kor: true, mini: true,
    saldiri: { menzil: 34, uyari: 24, akt: 8, top: 34, kutu: [0, 38, -10, 32], hasar: 1, itme: 3.6 }, bagislanir: true, yerVur: { uyari: 32, r: 70 } },
  kerim: { ad: 'Kerim', aile: 'muhafiz', kutle: 1.5, yuzey: 'beden', w: 12, h: 30, can: 11, denge: 8, hiz: 0.6, kovala: 1.0, gorus: 160, alarmR: 0, figur: 'kerim', kalkan: true,
    gard: 6, gardAcik: 70, donus: 18, toparlanAcik: true, saldiri: { menzil: 40, uyari: 20, akt: 8, top: 34, kutu: [2, 42, 10, 18], hasar: 1, itme: 3.4 }, teslim: true, adli: true },
});
Object.assign(Figur.TIP, {
  madenci: { ad: 'Kör Madenci', silah: 'kazma', gen: 1, boy: 0, sisli: true, ceket: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], astar: PAL.gece[2], etek: 'orta', atki: null,
    pant: [PAL.gece[2], PAL.tas[0]], bot: [PAL.gece[1], PAL.gece[2]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], migfer: true, yuz: 'bos', el: PAL.kemik[0] },
  kenan: { ad: 'Kenan', silah: 'kazma', gen: 2, boy: -1, sisli: true, ceket: [PAL.pas[0], PAL.pas[1], PAL.kemik[0]], astar: PAL.gece[2], etek: 'uzun', atki: [PAL.sis[1], PAL.sis[2], PAL.sis[3]],
    pant: [PAL.gece[2], PAL.tas[0]], bot: [PAL.gece[1], PAL.gece[2]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], migfer: true, yuz: 'bos', el: PAL.kemik[0] },
  kenan_insan: { ad: 'Kenan', silah: null, gen: 2, boy: -1, ceket: [PAL.pas[0], PAL.pas[1], PAL.pas[2]], astar: PAL.gece[2], etek: 'uzun', atki: [PAL.sis[1], PAL.sis[2], PAL.sis[3]],
    pant: [PAL.gece[2], PAL.tas[0]], bot: [PAL.gece[1], PAL.gece[2]], sac: [PAL.gece[1], PAL.gece[2], PAL.tas[0]], el: PAL.ten[1] },
  kerim: { ad: 'Kerim', silah: 'mizrak', gen: 1, boy: 0, ceket: [PAL.gece[1], PAL.kabuk[1], PAL.kabuk[2]], astar: PAL.kehribar[0], etek: 'orta', atki: null, serit: PAL.kehribar[2],
    pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.gece[0], PAL.gece[0]], sac: [PAL.gece[0], PAL.gece[1], PAL.tas[0]], migfer: true, kalkan: true, el: PAL.kabuk[0] },
  usta: { ad: 'Madenci Usta', silah: null, gen: 2, boy: 0, ceket: [PAL.pas[0], PAL.pas[1], PAL.pas[2]], astar: PAL.kabuk[1], etek: 'orta', atki: null,
    pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], migfer: true, canta: true, el: PAL.ten[1] },
  yanki: { ad: 'Yankı', silah: null, gen: -1, boy: 2, ceket: [PAL.sis[0], PAL.sis[1], PAL.sis[2]], astar: PAL.gece[1], etek: 'kisa', atki: [PAL.kristal[1], PAL.kristal[2], PAL.kristal[3]],
    pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.gece[1], PAL.gece[2], PAL.tas[0]], at: true, el: PAL.ten[2] },
  tosun: { ad: 'Tosun Dede', silah: null, gen: 1, boy: 1, ceket: [PAL.kabuk[1], PAL.kabuk[2], PAL.kabuk[3]], astar: PAL.gece[1], etek: 'uzun', atki: [PAL.yaprak[1], PAL.yaprak[2], PAL.yaprak[3]],
    pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[0], PAL.kabuk[1]], sac: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], el: PAL.ten[1] },
});
class Yarasa extends Dusman {
  constructor(...a) { super(...a); this.durum = 'uyku'; this.evX = this.x; this.evY = this.y = Math.max(2, this.y - 2 * TS); }
  update(D) {
    if (this.donuk || !this.canli) { if (!this.canli) { this.t++; this.dt++; this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); if (this.durum === 'olu' && this.dt > 46) this.sil = true; } return; }
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.karsiT > 0) this.karsiT--;
    const T = this.T, m = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - m.gx, dy = o.gy + 6 - m.gy;
    switch (this.durum) {
      case 'uyku': { for (const s of D.sesler) if (s.n > this.sonSes) { this.sonSes = s.n; if (Math.hypot(s.gx - m.gx, s.gy - m.gy) < s.r + T.uyanma * 0.4) { this.uyanir(D); return; } } if (Math.hypot(dx, dy) < 30) this.uyanir(D); return; }   // keskin kulak: sesin yarıçapından biraz uzağı da duyar
      case 'uyan': { if (this.dt > 14) this.durumAyarla('uc'); this.y -= 0.3; return; }
      case 'uc': { const hx = o.gx + Math.cos(this.t / 30) * 50, hy = o.gy - 34; this.vx += (Math.sign(hx - m.gx) * T.kovala - this.vx) * 0.06; this.vy += (Math.sign(hy - m.gy) * 1.0 - this.vy) * 0.08;
        if (this.dt > 70 + (this.id.length * 13 % 40)) { this.durumAyarla('uyari'); D.ses('fark'); } break; }
      case 'uyari': { this.vx *= 0.85; this.vy *= 0.85; this.face = Math.sign(dx) || this.face; if (this.dt >= T.saldiri.uyari) { const u = Math.hypot(dx, dy) || 1; this.vx = dx / u * T.dalis; this.vy = dy / u * T.dalis; this.vurdu = false; this.durumAyarla('dalis'); } break; }
      case 'dalis': { const k = this.kutu(D), p = D.p, ao = D.aktif, B = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h };
        if (!this.vurdu && Savas.kutuKes(k, B)) this.vurdu = D.oyuncuVur(1, m.gx, 2, this); if (this.dt > T.saldiri.akt || this.hitWall || this.bonk) this.durumAyarla('geri'); break; }
      case 'geri': { this.vy = -1.2; this.vx *= 0.9; if (this.dt > 40) this.durumAyarla('uc'); break; }
      case 'sendele': { this.vy = Math.min(2, this.vy + 0.15); if (this.dt > 60) { this.denge = T.denge; this.durumAyarla('uc'); } break; }
      default: this.durumAyarla('uc');
    }
    if (this.itme) { this.vx = this.itme; this.itme *= 0.8; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    moveBody(this, this.R, false);
  }
  uyanir(D) {
    if (this.durum !== 'uyku') return;
    if (Anlati.oldu('yardim_ninni') && !Anlati.oldu('ninni_yarasa')) {                // Ninni Ana'nın ninnisi: ilk uyanan sürü yeniden uyur (bir kez)
      Anlati.olay('ninni_yarasa'); D.soyle([['not', 'Ağzından ninni döküldü; nereden bildiğini bilmeden. Uyu yavrum, sis kapıda...'], ['not', 'Yarasalar kanatlarını kapadı.']]); return; }
    this.fark = 2; this.durumAyarla('uyan'); D.ses('hisirti');
    for (const v of D.varliklar) if (v !== this && v instanceof Yarasa && v.oda === this.oda && v.durum === 'uyku' && Math.hypot(v.merkez().gx - this.merkez().gx, v.merkez().gy - this.merkez().gy) < 90) { v.fark = 2; v.durumAyarla('uyan'); }
  }
  tepki(o) { this.itme = o.yon * 2.4; this.vy = -1; }
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parla > 0 && D.parlaKat() > 0;
    if (x < -20 || x > VW + 20) return; if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    const c = col => b ? PAL.kemik[0] : col, uyku = this.durum === 'uyku', kanat = uyku ? 0 : ((this.anim >> 2) % 2 ? -2 : 2);
    g.fillStyle = c(PAL.gece[0]); g.fillRect(x + 4, y + 2, 5, 5);
    if (uyku) { g.fillRect(x + 3, y + 1, 7, 7); g.fillStyle = c(PAL.gece[1]); g.fillRect(x + 5, y, 3, 2); }
    else { g.fillStyle = c(PAL.gece[1]); for (let i = 0; i < 5; i++) { g.fillRect(x + 3 - i, y + 3 + Math.round(kanat * i / 4), 1, 2); g.fillRect(x + 9 + i, y + 3 + Math.round(kanat * i / 4), 1, 2); }
      g.fillStyle = this.durum === 'uyari' && (this.dt >> 1) % 2 ? PAL.tehlike[2] : PAL.kristal[4]; g.fillRect(x + 5, y + 3, 1, 1); g.fillRect(x + 7, y + 3, 1, 1); }
    g.globalAlpha = 1;
  }
}
class KorMadenci extends Dusman {
  /* kör: yalnız dibindekini "görür"; kovalarken yeni sesler hedefi tazeler */
  gorur(D) { if (D.p.olu) return false; return this.uzaklik(D) < this.T.gorus; }
  update(D) {
    if (this.canli && this.fark === 2 && !this.donuk) { const s = this.duyar(D); if (s) { this.sonGx = s.gx; this.gormeT = 0; } }
    super.update(D);
    if (this.canli && this.durum === 'kovala' && this.T.yerVur) this.yerVurAdim(D);
  }
  yerVurAdim(D) {}
}
class Kenan extends KorMadenci {
  constructor(...a) { super(...a); this.vurusSay = 0; }
  update(D) {
    if (this.canli && this.fark === 2 && !this.tanitti) { this.tanitti = true; D.afis = { ust: 'Kör Ocak', ad: 'Kenan', t: 150 }; }
    if (this.durum === 'yer_uyari') { this.t++; this.dt++; this.anim++; if (this.dt >= this.T.yerVur.uyari) this.yerVur(D); this.vx = 0; this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); return; }
    if (this.durum === 'saldiri' && this.dt === 1 && ++this.vurusSay % 3 === 0) { this.durumAyarla('yer_uyari'); D.ses('uyari'); return; }
    super.update(D);
  }
  yerVur(D) {
    const A = this.T.yerVur, m = this.merkez(); this.durumAyarla('toparlan'); D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 10);
    Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy + 14, r: A.r, t: 16, t0: 16 }); D.gurultu({ gx: m.gx, gy: m.gy }, 200);
    const o = Savas.oyuncuMerkez(D); if (Math.abs(o.gx - m.gx) < A.r && Math.abs(o.gy + 15 - m.gy) < 30 && D.p.onGround) D.oyuncuVur(1, m.gx, 3);
    for (const v of D.varliklar) if (v instanceof Yarasa && v.oda === this.oda && v.durum === 'uyku') v.uyanir(D);
  }
  draw(g, D, kx, ky) { super.draw(g, D, kx, ky); if (this.durum === 'yer_uyari' && (this.dt >> 1) % 2) { const R = this.R; g.fillStyle = PAL.tehlike[2]; g.fillRect(Math.round(R.x * TS + this.x - kx) + 2, Math.round(R.y * TS + this.y - ky) + this.h - 2, this.w, 2); } }
}
class SarkitAvcisi extends Dusman {
  constructor(...a) { super(...a); const R = this.R, tx = Math.floor((this.x + 6) / TS); let ty = Math.floor(this.y / TS); while (ty > 0 && !R.solid(tx, ty - 1)) ty--; this.y = ty * TS; this.durum = 'tavan'; }
  update(D) {
    if (this.donuk || this.durum !== 'tavan' && this.durum !== 'titre') return super.update(D);
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--;
    const m = this.merkez(), o = Savas.oyuncuMerkez(D);
    if (this.durum === 'tavan' && Math.abs(o.gx - m.gx) < 18 && o.gy > m.gy && o.gy - m.gy < 220) { this.durumAyarla('titre'); D.ses('kirildi'); }
    if (this.durum === 'titre' && this.dt > 16) { this.fark = 2; this.durumAyarla('havada'); this.vy = 1; }
  }
  vurul(h, o) { if (this.durum === 'tavan' || this.durum === 'titre') { this.fark = 2; this.durumAyarla('havada'); } return super.vurul(h, o); }
  draw(g, D, kx, ky) {
    if (this.durum !== 'tavan' && this.durum !== 'titre') return this.sicrayanCiz(g, D, kx, ky);
    const R = this.R, x = Math.round(R.x * TS + this.x - kx + (this.durum === 'titre' ? (this.dt % 2) : 0)), y = Math.round(R.y * TS + this.y - ky);
    for (let i = 0; i < 12; i++) { const yar = Math.max(0, 5 - Math.floor(i / 2.4)); g.fillStyle = i > 9 ? PAL.kristal[2] : PAL.gece[2]; g.fillRect(x + 6 - yar, y + i, yar * 2 + 1, 1); }
    if (this.durum === 'titre') { g.fillStyle = PAL.tehlike[2]; g.fillRect(x + 6, y + 11, 1, 2); }
  }
  sicrayanCiz(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parla > 0 && D.parlaKat() > 0;
    if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    g.fillStyle = b ? PAL.kemik[0] : PAL.gece[2]; g.fillRect(x + 1, y + 4, 10, 6); g.fillStyle = b ? PAL.kemik[0] : PAL.kristal[2]; for (let i = 0; i < 5; i++) g.fillRect(x + 1 + i * 2, y + 2 + (i % 2), 1, 3);
    g.fillStyle = PAL.gece[0]; for (let i = 0; i < 4; i++) g.fillRect(x + 2 + i * 3, y + 10, 1, 2);
    g.fillStyle = this.durum === 'uyari' ? PAL.tehlike[2] : PAL.kristal[4]; g.fillRect(x + (this.face > 0 ? 9 : 2), y + 5, 1, 1); g.globalAlpha = 1;
  }
}
class KristalKemirgen extends Dusman {
  update(D) {
    if (this.donuk || !this.canli) return super.update(D);
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--;
    const T = this.T, m = this.merkez(), o = Savas.oyuncuMerkez(D), R = this.R; let hedef = null;
    if (this.kacT > 0) { this.kacT--; this.vx = -Math.sign(o.gx - m.gx || 1) * T.kovala; }
    else if (D.fenerYanik && Math.hypot(o.gx - m.gx, o.gy + 15 - m.gy) < T.gorus) { hedef = o.gx; this.fark = 2;
      if (Math.abs(o.gx - m.gx) < 10 && Math.abs(o.gy + 24 - m.gy) < 16) { D.d.yag = Math.max(0, D.d.yag - T.yagCal); this.kacT = 90; D.ses('hisirti'); D.patla(m.gx, m.gy, 6, [PAL.kehribar[3], PAL.kristal[3]], 1); Anlati.olay('kemirgen_yag'); } }
    else { const K = R.dekor.find(e => (e[0] === 'kristal' || e[0] === 'kristalDev') && !Magara.yendi(R, e)); if (K) { hedef = R.x * TS + K[1] * TS + 8;
        if (Math.abs(hedef - m.gx) < 8) { this.yeT = (this.yeT || 0) + 1; hedef = null; if (this.yeT > T.yeme) { Anlati.olay('kristal_yendi_' + R.id + '_' + K[1]); this.yeT = 0; D.ses('kirildi'); } } } }
    if (hedef != null) { this.face = Math.sign(hedef - m.gx) || this.face; this.vx = this.face * (this.fark === 2 ? T.kovala : T.hiz); } else if (!(this.kacT > 0)) this.vx *= 0.7;
    if (this.itme) { this.vx = this.itme; this.itme *= 0.8; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, R, false);
  }
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parla > 0 && D.parlaKat() > 0, f = this.face;
    if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    g.fillStyle = b ? PAL.kemik[0] : PAL.tas[0]; g.fillRect(x + 1, y + 3, 8, 4); g.fillStyle = b ? PAL.kemik[0] : PAL.kristal[3]; g.fillRect(x + 2, y + 1, 2, 2); g.fillRect(x + 5, y, 2, 3);
    g.fillStyle = PAL.kristal[4]; g.fillRect(x + (f > 0 ? 8 : 1), y + 4, 1, 1); g.fillStyle = PAL.gece[0]; g.fillRect(x + 2, y + 7, 1, 1); g.fillRect(x + 7, y + 7, 1, 1);
    if (this.yeT > 0 && (this.anim >> 2) % 2) { g.fillStyle = PAL.kristal[4]; g.fillRect(x + (f > 0 ? 10 : -1), y + 3, 1, 1); } g.globalAlpha = 1;
  }
}
class GolgeSumuklu extends Dusman {
  update(D) {
    super.update(D);
    if (!this.canli || this.donuk) return;
    const k = this.kutu(D), p = D.p, o = D.aktif, B = { x0: o.x * TS + p.x, x1: o.x * TS + p.x + p.w, y0: o.y * TS + p.y, y1: o.y * TS + p.y + p.h };
    if (Savas.kutuKes(k, B) && !(p.dokunulmazT > 0)) { D.fenerKapaliT = this.T.sondur; D.oyuncuVur(this.T.saldiri.hasar, this.merkez().gx, this.T.saldiri.itme); Anlati.olay('sumuk_sondurdu'); }
  }
  gorur(D) { return this.uzaklik(D) < this.T.gorus; }
  vurul(h, o) { if (o && (o.tur === 'mesale' || o.tur === 'kor')) h *= this.T.yanar; return super.vurul(h, o); }
  tepki(o) { this.itme = o.yon * 0.6; }
  draw(g, D, kx, ky) {
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parla > 0 && D.parlaKat() > 0;
    if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    for (let px = 0; px < 18; px++) { const hh = 4 + Math.round(Math.sin((px + this.anim / 8) / 3) * 2 + 3 * Math.sin(px / 18 * Math.PI)); g.fillStyle = b ? PAL.kemik[0] : PAL.gece[0]; g.fillRect(x + px, y + 10 - hh, 1, hh); }
    g.fillStyle = PAL.yaprak[1]; for (let i = 0; i < 4; i++) g.fillRect(x + 3 + i * 4, y + 5 + (i % 2), 1, 1); g.globalAlpha = 1;
  }
}
class Kerim extends Dusman {
  update(D) {
    if (this.canli && this.fark === 2 && !this.tanitti) { this.tanitti = true; D.afis = { ust: 'Duman\'ın yaveri', ad: 'Kerim', t: 150 }; D.soyle([['kerim', 'Posta çırağının dostu mu? Çanta ağırdı; çocuk bırakmadı.'], ['kerim', 'Sen de bırakmayacak mısın?']]); }
    super.update(D);
    if (this.durum === 'teslim' && !this.soruldu && !Sahne.aktif && !D.yazi) { this.soruldu = true; MagaraKisi.kerimKarar(D, this); }
  }
}
const DUSMAN_SINIF3 = { yarasa: Yarasa, madenci: KorMadenci, sarkit: SarkitAvcisi, kemirgen: KristalKemirgen, sumuklu: GolgeSumuklu, kenan: Kenan, kerim: Kerim };
Object.assign(DUSMAN_SINIF, DUSMAN_SINIF3);
