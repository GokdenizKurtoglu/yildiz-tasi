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
  kenan: { ad: 'Kenan', aile: 'sisli', kutle: 2.2, yuzey: 'sis', w: 14, h: 32, can: 20, denge: 14, hiz: 0.5, kovala: 0.85, gorus: 26, her: true, alarmR: 0, figur: 'kenan', kor: true, mini: true,
    saldiri: { menzil: 34, uyari: 24, akt: 8, top: 24, kutu: [0, 38, -10, 32], hasar: 1, itme: 3.6 }, bagislanir: true, yerVur: { uyari: 32, r: 70, top: 22 },
    // sağlamlaştırma 2b: zırh, Bitir eşiği; sese dalış (duvara saplanırsa uzun açık); can azalınca tavan çöküşü ve ikili savuruş
    zirh: { carpan: 0.15, denge: 0.2, sabir: 3, pencere: 80, kontraUyari: 14, enCok: 0.25, acikSinir: 0.12 }, bitirEsik: 0.3, sendele: 36, karsila: { acik: 26, carpan: 1 },
    dalis: { uyari: 26, hiz: 3.4, sure: 46, saplan: 60, top: 20, esik: 70, bekle: 260 }, sesDonus: { r: 56, uyari: 16 }, tas: { uyari: 22, hiz: 3.2, yuk: 3.4, top: 26, esik: 64, bekle: 150, hasar: 1 }, cokus: { uyari: 44, sayi: 3, r: 14, hasar: 1 }, faz2Esik: 0.45 },
  kerim: { ad: 'Kerim', aile: 'muhafiz', kutle: 1.5, yuzey: 'beden', w: 12, h: 30, can: 18, denge: 10, hiz: 0.6, kovala: 1.2, gorus: 160, alarmR: 0, figur: 'kerim', kalkan: true,
    gard: 9, basamak: true, gardDirenc: 4, gardAcik: 34, donus: 14, toparlanAcik: true, saldiri: { menzil: 40, uyari: 20, akt: 8, top: 12, kutu: [2, 42, 10, 18], hasar: 1, itme: 3.4 }, teslim: true, adli: true,
    // sağlamlaştırma 2b: beş saldırı (dürtüş · üçlü dürtüş · kalkan hamlesi · kalkansızken çizme tekmesi ve uzun hamle); can %40'ın altında kalkanını atar, hızlanır
    zirh: { carpan: 0.2, denge: 0.25, sabir: 3, pencere: 90, kontraUyari: 14, enCok: 0.25, acikSinir: 0.1 }, bitirEsik: 0.3, sendele: 44, karsila: { acik: 26, carpan: 1 },
    uclu: { uyari: 26, ara: 11, akt: 6, adim: 0.5, top: 28 }, bash: { uyari: 22, hiz: 3.0, sure: 22, sersem: 70, hasar: 2, top: 30 }, tekme: { uyari: 14, akt: 6, menzil: 26 }, hamle: { uyari: 24, hiz: 3.8, sure: 18 }, kalkanAt: 0.4, siper: 20 },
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
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--;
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
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parlaK(D);
    if (x < -20 || x > VW + 20) return; if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    const c = col => b ? Sanat.karis(col, PAL.kemik[0], b) : col, uyku = this.durum === 'uyku', kanat = uyku ? 0 : ((this.anim >> 2) % 2 ? -2 : 2);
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
  /* Kenan (mini boss; sağlamlaştırma 2b): kör, sesle bulur. Dört saldırı: kazma savuruşu · yer vuruşu (her üçüncü savuruş; zıpla) ·
     sese dalış (uzakta bir ses duyunca o yere koşar; duvara saplanırsa uzun açık) · can azalınca tavan çöküşü (düşen taşların yeri işaretli)
     ve ikili savuruş. Seni duymadığı an açıktır: ↓ ile sessiz yaklaşıp vurabilirsin. */
  constructor(...a) { super(...a); this.vurusSay = 0; this.faz = 1; this.taslar = []; this.ozelSay = 0; }
  uyariKalan() { const T = this.T, U = { uyari: T.saldiri.uyari, yer_uyari: T.yerVur.uyari, dalis_uyari: T.dalis.uyari, cokus_uyari: T.cokus.uyari, uyari2: 18, tas_uyari: T.tas.uyari }[this.durum]; return U == null ? -1 : Math.max(0, U - this.dt); }
  uyariToplam() { const T = this.T; return { uyari: T.saldiri.uyari, yer_uyari: T.yerVur.uyari, dalis_uyari: T.dalis.uyari, cokus_uyari: T.cokus.uyari, uyari2: 18, tas_uyari: T.tas.uyari }[this.durum] || 1; }
  tehlikeR() { const d = this.durum; return d === 'yer_uyari' ? 0 : d === 'dalis_uyari' ? 400 : d === 'cokus_uyari' || d === 'tas_uyari' ? 0 : this.T.saldiri.menzil + 28; }
  kacisYonu() { return this.durum === 'dalis_uyari' ? 1 : -1; }
  tehlikeler() { const L = this.taslar.filter(t => !t.yerde).map(t => ({ tur: 'alan', x0: t.x - this.T.cokus.r, x1: t.x + this.T.cokus.r, kalan: t.dusuyor ? 3 : 99 })); if (this.durum === 'yer_uyari') L.push({ tur: 'zipla', kalan: this.uyariKalan() }); return L; }
  acikMi() { return super.acikMi() || this.durum === 'saplandi'; }
  update(D) {
    if (this.canli && this.fark === 2 && !this.tanitti) { this.tanitti = true; D.afis = { ust: 'Kör Ocak', ad: 'Kenan', t: 150 }; }
    this.taslarAdim(D);
    if (this.faz === 1 && this.canli && this.can <= this.T.can * this.T.faz2Esik) { this.faz = 2; D.ses('fark'); D.sarsinti = Math.max(D.sarsinti, 8); }
    const T = this.T, ozel = { yer_uyari: 1, dalis_uyari: 1, atilim: 1, saplandi: 1, cokus_uyari: 1, uyari2: 1, saldiri2: 1, tas_uyari: 1, tas_at: 1 };
    if (this.canli && ozel[this.durum]) {
      this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--;
      const m = this.merkez(); let vx = 0;
      if (this.durum === 'yer_uyari' && this.dt >= T.yerVur.uyari) this.yerVur(D);
      else if (this.durum === 'dalis_uyari') { this.face = Math.sign(this.dalisX - m.gx) || this.face; if (this.dt >= T.dalis.uyari) { this.durumAyarla('atilim'); this.vurdu = false; D.ses('agir'); } }
      else if (this.durum === 'atilim') {
        vx = this.face * T.dalis.hiz;
        const k = this.kutu(D), p = D.p, ao = D.aktif, B = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h };
        if (!this.vurdu && Savas.kutuKes(k, B)) this.vurdu = D.oyuncuVur(1, m.gx, 3.8, this);
        if (D.t % 5 === 0) D.toz({ x: this.x + this.w / 2, y: this.y, w: 1, h: this.h }, 2);
        if (this.hitWall && this.dt > 4) { this.durumAyarla('saplandi'); D.ses('kazma'); D.ses('tok'); D.sarsinti = Math.max(D.sarsinti, 7); D.patla(m.gx + this.face * 8, m.gy, 12, [PAL.tas[1], PAL.kemik[0]], 2); }
        else if (this.dt > T.dalis.sure || Math.abs(this.dalisX - m.gx) < 6) { this.durumAyarla('toparlan'); this.dt = -T.dalis.top; }   // boşa daldı: kazmasını toplar (açık)
      }
      else if (this.durum === 'saplandi' && this.dt > T.dalis.saplan) { this.durumAyarla('kovala'); }
      else if (this.durum === 'cokus_uyari' && this.dt >= T.cokus.uyari) this.cokus(D);
      else if (this.durum === 'tas_uyari') { this.face = Math.sign(this.tasX - m.gx) || this.face; if (this.dt >= T.tas.uyari) { this.durumAyarla('tas_at'); D.ses('firlat');
        const dx = this.tasX - m.gx, sure = Math.max(24, Math.abs(dx) / T.tas.hiz); D.varliklar.push(new KenanTasi(this.oda, m.gx + this.face * 6, m.gy - 10, dx / sure, -T.tas.yuk)); } }
      else if (this.durum === 'tas_at') { if (this.dt > T.tas.top) this.durumAyarla('kovala'); }
      else if (this.durum === 'uyari2' && this.dt >= 18) { this.durumAyarla('saldiri2'); this.vurdu = false; D.ses('agir'); }
      else if (this.durum === 'saldiri2') { if (this.dt <= T.saldiri.akt) this.saldiriKontrol(D); else this.durumAyarla('toparlan'); }
      this.vx = vx; this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); return;
    }
    if (this.durum === 'saldiri' && this.dt === 1) {
      if (++this.vurusSay % 3 === 0) { this.durumAyarla('yer_uyari'); D.ses('uyari'); return; }
      if (this.faz === 2 && ++this.ozelSay % 3 === 0) { this.durumAyarla('cokus_uyari'); D.ses('uyari'); this.taslar = this.cokusYerleri(D); return; }
    }
    if (this.durum === 'saldiri' && this.dt === T.saldiri.akt && (this.faz === 2 || this.vurusSay % 3 === 1) && this.vurdu !== 'karsilandi') { super.update(D); this.yonel(Math.sign(Savas.oyuncuMerkez(D).gx - this.merkez().gx)); this.durumAyarla('uyari2'); D.ses('uyari'); return; }   // ikili savuruş (her ikinci; can azalınca hep)
    const topOnce = this.durum === 'toparlan' && this.dt > 8 && !this.sesDondu;
    super.update(D);
    if (this.durum === 'toparlan' && this.dt === 1) { this.sesDondu = false; if (this.vurdu === true) this.dt = Math.round(T.saldiri.top * 0.4); }   // isabet ettiyse çabuk toparlanır
    // kör ama sesi bilir: toparlanırken dibinde bir vuruş sesi duyarsa sesin yönüne hemen savurur (yüksek sesli silahla açığı kısalır)
    if (topOnce && this.durum === 'toparlan' && this.sonSesNesne && !this.sonSesNesne.donuldu && this.t - (this.sonSesNesne.t0 || this.t) < 2) {
      const s = this.sonSesNesne, m = this.merkez(); s.donuldu = true;
      if (Math.abs(s.gx - m.gx) < T.sesDonus.r) { this.sesDondu = true; this.face = Math.sign(s.gx - m.gx) || this.face; this.durumAyarla('uyari'); this.dt = Math.max(0, T.saldiri.uyari - T.sesDonus.uyari); D.ses('uyari'); } }
  }
  /* sese dalış: kovalarken uzaktan gelen ses (koşu, vuruş, araç) */
  yerVurAdim(D) {
    const s = this.sonSesNesne, m = this.merkez(); if (!s || s.islendi) return; s.islendi = true;
    if (this.t - (this.dalisT || -999) > this.T.dalis.bekle && Math.abs(s.gx - m.gx) > this.T.dalis.esik && Math.abs(s.gy - m.gy) < 60) { this.dalisT = this.t; this.dalisX = s.gx; this.durumAyarla('dalis_uyari'); D.ses('uyari'); }
    else if (this.t - (this.tasT || -999) > this.T.tas.bekle && Math.abs(s.gx - m.gx) > this.T.tas.esik) { this.tasT = this.t; this.tasX = s.gx; this.durumAyarla('tas_uyari'); D.ses('uyari'); }   // dalış beklerken: sesin geldiği yere taş
  }
  duyar(D) { const s = super.duyar(D); if (s) { this.sonSesNesne = s; if (s.t0 == null) s.t0 = this.t; } return s; }
  yerVur(D) {
    const A = this.T.yerVur, m = this.merkez(); this.durumAyarla('toparlan'); this.dt = Math.max(0, this.T.saldiri.top - A.top); D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 10);
    Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy + 14, r: A.r, t: 16, t0: 16 }); D.gurultu({ gx: m.gx, gy: m.gy }, 200);
    const o = Savas.oyuncuMerkez(D); if (Math.abs(o.gx - m.gx) < A.r && Math.abs(o.gy + 15 - m.gy) < 30 && D.p.onGround) D.oyuncuVur(1, m.gx, 3, this);
    for (const v of D.varliklar) if (v instanceof Yarasa && v.oda === this.oda && v.durum === 'uyku') v.uyanir(D);
  }
  /* tavan çöküşü: oyuncunun yeri ve iki yanı; gölgeleri önceden görünür */
  cokusYerleri(D) { const o = Savas.oyuncuMerkez(D), R = this.R, sol = (R.x + 2) * TS, sag = (R.x + R.w - 2) * TS; return [o.gx, o.gx - 52, o.gx + 52].map(x => ({ x: Math.max(sol, Math.min(sag, x)), y: (R.y + 1) * TS, vy: 0, yerde: 0 })); }
  cokus(D) { this.durumAyarla('toparlan'); D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 8); for (const t of this.taslar) t.dusuyor = true; }
  taslarAdim(D) {
    if (!this.taslar.length) return; const R = this.R, o = Savas.oyuncuMerkez(D), r = this.T.cokus.r;
    for (const t of this.taslar) { if (!t.dusuyor || t.yerde) continue; t.vy += 0.3; t.y += t.vy;
      const ty = Math.floor(t.y / TS) - R.y, tx = Math.floor(t.x / TS) - R.x; if (R.solid(tx, ty)) { t.yerde = 1; D.ses('tok'); D.patla(t.x, t.y, 8, [PAL.tas[1], PAL.tas[0]], 1.4); }
      else if (!t.vurdu && Math.abs(o.gx - t.x) < r && t.y > o.gy && t.y < o.gy + 30) { t.vurdu = D.oyuncuVur(this.T.cokus.hasar, t.x, 1.6); t.yerde = 1; } }
    if (this.taslar.every(t => t.yerde)) this.taslar = [];
  }
  draw(g, D, kx, ky) {
    super.draw(g, D, kx, ky); const R = this.R;
    if (this.durum === 'yer_uyari') { const u = Math.min(1, this.dt / this.T.yerVur.uyari), w = Math.round(this.T.yerVur.r * u); g.globalAlpha = 0.4 + 0.4 * u; g.fillStyle = PAL.tehlike[2];
      g.fillRect(Math.round(R.x * TS + this.x + this.w / 2 - kx) - w, Math.round(R.y * TS + this.y - ky) + this.h - 1, w * 2, 1); g.globalAlpha = 1; }   // yere vuracağı alan
    for (const t of this.taslar) {
      const x = Math.round(t.x - kx);
      if (!t.dusuyor) { const zy = this.zeminY(t.x); g.globalAlpha = 0.3 + 0.4 * Math.min(1, this.dt / this.T.cokus.uyari); g.fillStyle = PAL.tehlike[1]; g.fillRect(x - this.T.cokus.r, Math.round(zy - ky) - 1, this.T.cokus.r * 2, 2); g.globalAlpha = 1;
        if ((D.t >> 3) % 2) { g.fillStyle = PAL.tas[1]; g.fillRect(x - 1, Math.round(t.y - ky) + 2, 2, 1); } }                                  // tavandan dökülen toz
      else if (!t.yerde) { g.fillStyle = PAL.tas[1]; g.fillRect(x - 4, Math.round(t.y - ky) - 6, 8, 6); g.fillStyle = PAL.tas[0]; g.fillRect(x - 3, Math.round(t.y - ky) - 2, 6, 2); }
    }
  }
  zeminY(gx) { const R = this.R, tx = Math.floor(gx / TS) - R.x; for (let ty = 1; ty < R.h; ty++) if (R.solid(tx, ty)) return (R.y + ty) * TS; return (R.y + R.h) * TS; }
}
/* Kenan'ın attığı taş: yay çizer, oyuncuya ya da zemine değince kırılır (uçarken görünür; zıplayarak ya da kaçarak geçilir) */
class KenanTasi {
  constructor(oda, gx, gy, vx, vy) { Object.assign(this, { oda, gx, gy, vx, vy, t: 0 }); }
  update(D) {
    this.t++; this.vy += 0.16; this.gx += this.vx; this.gy += this.vy;
    const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS));
    if (!R || this.t > 200 || R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y)) { this.sil = true; D.ses('tok'); D.patla(this.gx, this.gy, 6, [PAL.tas[1], PAL.tas[0]], 1.2); return; }
    const p = D.p, o = D.aktif; if (this.gx > o.x * TS + p.x - 2 && this.gx < o.x * TS + p.x + p.w + 2 && this.gy > o.y * TS + p.y && this.gy < o.y * TS + p.y + p.h) {
      this.sil = true; D.oyuncuVur(DUSMAN.kenan.tas.hasar, this.gx - Math.sign(this.vx) * 6, 2.4, this); D.patla(this.gx, this.gy, 6, [PAL.tas[1], PAL.tas[0]], 1.2); }
  }
  draw(g, D, kx, ky) { const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky); g.fillStyle = PAL.tas[0]; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = PAL.tas[1]; g.fillRect(x - 1, y - 2, 2, 1); }
}
class SarkitAvcisi extends Dusman {
  constructor(...a) { super(...a); const R = this.R, tx = Math.floor((this.x + 6) / TS); let ty = Math.floor(this.y / TS); while (ty > 0 && !R.solid(tx, ty - 1)) ty--; this.y = ty * TS; this.durum = 'tavan'; }
  update(D) {
    if (this.donuk || this.durum !== 'tavan' && this.durum !== 'titre') return super.update(D);
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--;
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
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parlaK(D);
    if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    g.fillStyle = b ? Sanat.karis(PAL.gece[2], PAL.kemik[0], b) : PAL.gece[2]; g.fillRect(x + 1, y + 4, 10, 6); g.fillStyle = b ? Sanat.karis(PAL.kristal[2], PAL.kemik[0], b) : PAL.kristal[2]; for (let i = 0; i < 5; i++) g.fillRect(x + 1 + i * 2, y + 2 + (i % 2), 1, 3);
    g.fillStyle = PAL.gece[0]; for (let i = 0; i < 4; i++) g.fillRect(x + 2 + i * 3, y + 10, 1, 2);
    g.fillStyle = this.durum === 'uyari' ? PAL.tehlike[2] : PAL.kristal[4]; g.fillRect(x + (this.face > 0 ? 9 : 2), y + 5, 1, 1); g.globalAlpha = 1;
  }
}
class KristalKemirgen extends Dusman {
  update(D) {
    if (this.donuk || !this.canli) return super.update(D);
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--;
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
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parlaK(D), f = this.face;
    if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    g.fillStyle = b ? Sanat.karis(PAL.tas[0], PAL.kemik[0], b) : PAL.tas[0]; g.fillRect(x + 1, y + 3, 8, 4); g.fillStyle = b ? Sanat.karis(PAL.kristal[3], PAL.kemik[0], b) : PAL.kristal[3]; g.fillRect(x + 2, y + 1, 2, 2); g.fillRect(x + 5, y, 2, 3);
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
    const R = this.R, x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky), b = this.parlaK(D);
    if (!this.canli) g.globalAlpha = Math.max(0, 1 - this.dt / 46);
    for (let px = 0; px < 18; px++) { const hh = 4 + Math.round(Math.sin((px + this.anim / 8) / 3) * 2 + 3 * Math.sin(px / 18 * Math.PI)); g.fillStyle = b ? Sanat.karis(PAL.gece[0], PAL.kemik[0], b) : PAL.gece[0]; g.fillRect(x + px, y + 10 - hh, 1, hh); g.fillStyle = (px + (this.anim >> 3)) % 5 ? PAL.sis[3] : PAL.kristal[3]; g.fillRect(x + px, y + 10 - hh, 1, 1); if (px % 3 === 1) { g.fillStyle = PAL.sis[2]; g.fillRect(x + px, y + 11 - hh, 1, 1); } }   // ıslak parıltı: karanlıkta biçimi seçilir
    g.fillStyle = PAL.yaprak[1]; for (let i = 0; i < 4; i++) g.fillRect(x + 3 + i * 4, y + 5 + (i % 2), 1, 1); g.globalAlpha = 1;
  }
}
class Kerim extends Dusman {
  /* Kerim (adlı düşman, mini boss; sağlamlaştırma 2b): kalkan önden tutar (gard). Saldırılar: dürtüş · üçlü dürtüş (her dürtüşün kendi parıltısı) ·
     kalkan hamlesi (iter; duvara çarparsa sendeler) · canı %40'ın altında kalkanını atar: daha hızlı, çizme tekmesi ve uzun hamle. Teslim yalnız canı azalınca. */
  constructor(...a) { super(...a); this.sira = 0; this.kalkansiz = false; }
  uyariKalan() { const T = this.T, d = this.durum, U = { uyari: T.saldiri.uyari, uclu_uyari: T.uclu.uyari, bash_uyari: T.bash.uyari, tekme_uyari: T.tekme.uyari, hamle_uyari: T.hamle.uyari }[d];
    if (d === 'uclu') { const k = this.dt % T.uclu.ara; return this.dt < T.uclu.ara * 2 ? Math.max(0, T.uclu.ara - k) : -1; }
    return U == null ? -1 : Math.max(0, U - this.dt); }
  uyariToplam() { const T = this.T; return { uyari: T.saldiri.uyari, uclu_uyari: T.uclu.uyari, bash_uyari: T.bash.uyari, tekme_uyari: T.tekme.uyari, hamle_uyari: T.hamle.uyari, uclu: T.uclu.ara }[this.durum] || 1; }
  tehlikeR() { const d = this.durum; return d === 'bash_uyari' || d === 'hamle_uyari' ? 400 : d === 'tekme_uyari' ? this.T.tekme.menzil + 24 : this.T.saldiri.menzil + 28; }
  kacisYonu() { return this.durum === 'bash_uyari' || this.durum === 'hamle_uyari' ? 1 : -1; }
  acikMi() { return super.acikMi() || this.durum === 'sendele'; }
  basamakAtla(vy) { const R = this.R, onX = Math.floor((this.x + (this.face > 0 ? this.w + 4 : -4)) / TS), ayak = Math.floor((this.y + this.h + 2) / TS); if (this.onGround && R.solid(onX, ayak - 1) && !R.solid(onX, ayak - 2) && !R.solid(onX, ayak - 3)) { this.vy = vy; this.onGround = false; } }
  /* kalkanla tutulan vuruşlar da sabrını taşırır: üç vuruş üst üste tutarsa kalkanla iter (kısa uyarı). Vuran sabit kaldıkça yaklaşır: menzil dışında durup kalkana vurmak döngü olmaz (S-26) */
  vurul(h, o) { const r = super.vurul(h, o); if (r === 'blok' && this.canli) { const Z = this.T.zirh; this.ofke = (this.ofke || []).filter(t => this.t - t < Z.pencere); this.ofke.push(this.t);
      if (this.ofke.length >= Z.sabir && this.kontraHazir()) { this.ofke = []; this.kontra(Dunya); } } return r; }
  kontra(D) { this.yonel(Math.sign(Savas.oyuncuMerkez(D).gx - this.merkez().gx)); this.durumAyarla(this.kalkansiz ? 'tekme_uyari' : 'bash_uyari'); this.dt = Math.max(0, (this.kalkansiz ? this.T.tekme.uyari : this.T.bash.uyari) - 14); D.ses('uyari'); }
  update(D) {
    if (this.canli && this.fark === 2 && !this.tanitti) { this.tanitti = true; D.afis = { ust: 'Duman\'ın yaveri', ad: 'Kerim', t: 150 }; D.soyle([['kerim', 'Posta çırağının dostu mu? Çanta ağırdı; çocuk bırakmadı.'], ['kerim', 'Sen de bırakmayacak mısın?']]); }
    const T = this.T, m = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - m.gx;
    if (this.canli && !this.kalkansiz && this.can <= T.can * T.kalkanAt && !['teslim', 'olu'].includes(this.durum)) {      // kalkanını atar: hızlanır, yeni saldırılar
      this.kalkansiz = true; this.kalkan = false; D.ses('kirildi'); D.varliklar.push(new YerEsya('mizrak', this.oda, this.x + this.face * -10, this.y + 14));
      D.patla(m.gx - this.face * 8, m.gy, 10, [PAL.tas[0], PAL.kehribar[1]], 1.6); Telsiz.soyle([['kerim', 'Kalkan seni korumuyor. Beni de korumadı.']]); }
    const ozel = { uclu_uyari: 1, uclu: 1, bash_uyari: 1, bash: 1, tekme_uyari: 1, tekme: 1, hamle_uyari: 1, hamle: 1 };
    if (this.canli && ozel[this.durum]) {
      this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--;
      let vx = 0; const d = this.durum;
      if (d.endsWith('_uyari')) { this.yonel(Math.sign(dx)); const U = { uclu_uyari: T.uclu.uyari, bash_uyari: T.bash.uyari, tekme_uyari: T.tekme.uyari, hamle_uyari: T.hamle.uyari }[d];
        if (this.dt >= U) { this.durumAyarla(d.replace('_uyari', '')); this.vurdu = false; D.ses(d === 'bash_uyari' ? 'agir' : 'vurus2'); } }
      else if (d === 'uclu') { const k = this.dt % T.uclu.ara; vx = this.face * T.uclu.adim; if (k === 0) { this.vurdu = false; D.ses('vurus2'); } if (k <= T.uclu.akt) this.saldiriKontrol(D); if (this.dt >= T.uclu.ara * 3) { this.durumAyarla('toparlan'); this.dt = T.saldiri.top - T.uclu.top; } }   // her dürtüşte bir adım öne
      else if (d === 'bash' || d === 'hamle') {
        const H = d === 'bash' ? T.bash : T.hamle; vx = this.face * H.hiz;
        this.basamakAtla(-4.4);                                                          // alçak basamağa çarpıp sendelemez, üstünden geçer
        const k = this.kutu(D), p = D.p, ao = D.aktif, B = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h };
        if (!this.vurdu && Savas.kutuKes(k, B)) { this.vurdu = D.oyuncuVur(d === 'bash' ? H.hasar : 1, m.gx, d === 'bash' ? 5 : 3.6, this); if (this.vurdu === true && d === 'bash') { D.p.vy = -2.5; D.p.onGround = false; } }
        if (this.hitWall && !this.R.solid(Math.floor((this.x + (this.face > 0 ? this.w + 4 : -4)) / TS), Math.floor((this.y + 6) / TS))) { this.vy = Math.min(this.vy, -3.2); this.onGround = false; }   // önündeki yalnız basamak: tırmanır, sendelemez
        else if (this.hitWall && this.dt > 3 && this.vurdu !== true) { this.durumAyarla('sendele'); this.dt = 60 - T.bash.sersem; D.ses('tok'); D.sarsinti = Math.max(D.sarsinti, 6); }   // boşa çarptı: sendeler
        else if (this.hitWall && this.dt > 3) this.durumAyarla('toparlan');
        else if (this.dt > H.sure) { this.durumAyarla('toparlan'); if (H.top && this.vurdu !== true) this.dt = T.saldiri.top - H.top; }   // boşa giden hamle uzun toparlanır
      }
      else if (d === 'tekme') { if (this.dt <= T.tekme.akt) { const f = this.face, K = { x0: f > 0 ? m.gx : m.gx - T.tekme.menzil, x1: f > 0 ? m.gx + T.tekme.menzil : m.gx, y0: m.gy, y1: m.gy + 16 }, p = D.p, ao = D.aktif;
          if (!this.vurdu && Savas.kutuKes(K, { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h })) this.vurdu = D.oyuncuVur(1, m.gx, 4.4, this); }
        else this.durumAyarla('toparlan'); }
      this.vx = vx; this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); return;
    }
    // saldırı seçimi: menzildeyken olağan dürtüş yerine sırayla özel saldırılar
    if (this.canli && this.durum === 'uyari' && this.dt === 1) {
      const L = this.kalkansiz ? ['tekme', 'uclu', null, 'hamle'] : ['uclu', null, 'bash', 'uclu'], s = L[this.sira++ % L.length];
      if (s) { this.durumAyarla(s + '_uyari'); D.ses('uyari'); return; }
    }
    if (this.canli && this.durum === 'kovala' && Math.abs(dx) > 90 && this.t - (this.hamleT || -999) > 200 && this.fark === 2) { this.hamleT = this.t; this.durumAyarla(this.kalkansiz ? 'hamle_uyari' : 'bash_uyari'); D.ses('uyari'); return; }
    const once = this.durum;
    super.update(D);
    if (once === 'toparlan' && this.durum === 'kovala' && !this.kalkansiz) this.siperT = T.siper;          // saldırıdan sonra kalkanın arkasına çekilir (açık değil)
    if (this.siperT > 0 && this.canli) { this.siperT--; if (this.durum === 'uyari' && this.dt <= 1) this.durumAyarla('kovala'); if (this.durum === 'kovala') this.vx *= 0.25; }
    if (this.kalkansiz && this.durum === 'kovala') this.vx *= 1.25;
    if (this.durum === 'teslim' && !this.soruldu && !Sahne.aktif && !D.yazi) { this.soruldu = true; MagaraKisi.kerimKarar(D, this); }
  }
}
const DUSMAN_SINIF3 = { yarasa: Yarasa, madenci: KorMadenci, sarkit: SarkitAvcisi, kemirgen: KristalKemirgen, sumuklu: GolgeSumuklu, kenan: Kenan, kerim: Kerim };
Object.assign(DUSMAN_SINIF, DUSMAN_SINIF3);
