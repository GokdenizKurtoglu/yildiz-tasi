'use strict';
/* Yıldız Taşı: arkadaşlarla iletişim (oyuncu geri bildirimi, 2026-12-15: "dört karakterle aynı anda oynamak istemiyorum").
   Oyunda yalnız lider oynanır; diğer üç kahraman yanında yürümez. Onlarla üç yoldan konuşulur:
   - Telsiz: oyunu durdurmaz. Üst köşede kısa satırlar, cızırtı. Olaya bağlı konuşmalar hemen; rastgele konuşmalar arasında en az
     BOSLUK kare. Her konuşma bir kez (dünya durumunda işaretlenir). Koşullar dünya durumuna bakar (yaşanmamış olaya gönderme yok).
     Eski telsiz sisteminden (banter.js) kalan: bekleme süresi, tekrar etmeme, koşullu satır. Kalkan: lakaplar, şakalar, avokado.
   - Ara sahne: kısa, hikâye anında. Lider kilitlenir; aktörler (arkadaşlar) yürür, konuşur, çekilip gider.
   - Kamp: kayıt fenerinin yanında bir arkadaş bekler; ↑ ile konuşulur, konuşma bitince yoluna gider.
   Yüz yüze konuşma yalnız ara sahnede ve kampta olur; testi: test/dunya.js > "yuz_yuze_yalniz_sahnede". */

const Telsiz = {
  get BOSLUK() { return HIKAYE_AYAR.telsiz.bosluk; },   // rastgele konuşmalar arası en az ~40 sn
  kuyruk: [], aktif: null, sonT: -1e9, t: 0,
  sifirla() { this.kuyruk = []; this.aktif = null; this.sonT = -1e9; this.t = 0; },
  /* satırlar: [[kim, metin], ...]. Olay konuşmaları beklemeden kuyruğa girer. */
  soyle(satirlar) { for (const s of satirlar) this.kuyruk.push({ kim: s[0], metin: s[1] }); },
  sure(s) { return 70 + Math.round(s.metin.length * 2.6); },
  bos() { return !this.aktif && !this.kuyruk.length; },
  update(D) {
    this.t++;
    if (this.aktif) {
      this.aktif.t++;
      if (this.aktif.t > this.sure(this.aktif)) { this.aktif = null; this.sonT = this.t; }
      return;
    }
    if (this.kuyruk.length) {
      this.aktif = { ...this.kuyruk.shift(), t: 0 };
      if (this.aktif.kim !== 'goko') D.ses('telsiz');
      return;
    }
    // rastgele (koşullu, tek seferlik) konuşma: tepki havuzundan (js/dunya/anlati.js)
    if (this.t - this.sonT < this.BOSLUK || this.t % 60) return;
    const R = Tepki.sec('telsiz');
    if (R) { this.cal(R); D.kaydet(); }
  },
  /* bir olay anında (oda girişi, olay kaydı) havuzdan uygun telsiz konuşmasını çal */
  tetikle(t) { const R = Tepki.sec('telsiz', { tetik: t }); if (R) { this.cal(R); if (typeof Dunya === 'object' && Game.save.world) Dunya.kaydet(); return true; } return false; },
  cal(R) { Tepki.isaretle(R); const d = Game.save.world; if (d) (d.state.telsiz || (d.state.telsiz = {}))[R.id] = true; this.soyle(R.satirlar); },
  /* arayüz: sol üstte, fener çubuğunun altında */
  draw(c, D) {
    const a = this.aktif;
    if (!a) return;
    const K = ORMAN.konusmaci[a.kim] || ['', PAL.kemik[0]], gos = Math.min(a.metin.length, Math.floor(a.t * 1.6));
    const x = 16, y = 46, w = 330, F = UI.fit(a.metin, w - 24, 2, 13, 11, '#d6d0bc');
    const h = 26 + F.lines.length * Math.round(F.size * 1.35);
    const sonma = Math.min(1, (this.sure(a) - a.t) / 12);
    c.globalAlpha = Math.max(0, sonma);
    c.fillStyle = 'rgba(7,8,12,0.84)'; c.fillRect(x, y, w, h);
    c.fillStyle = PAL.sis[2]; c.fillRect(x, y, 2, h);
    // cızırtı: adın yanında kısa, titrek çizgiler
    for (let i = 0; i < 14; i++) if (Sanat.hash(i, D.t >> 2, 91) > 0.45) { c.fillStyle = PAL.sis[1 + (i % 3)]; c.fillRect(x + w - 70 + i * 4, y + 9 + ((Sanat.hash(i, D.t, 92) * 6) | 0), 2, 1); }
    text(c, (K[0] || '') + (a.kim === 'goko' ? '' : ' · telsiz'), x + 12, y + 16, 12, K[1], 'left', 700);
    UI.draw(c, F.lines, x + 12, y + 32, F.size, Math.round(F.size * 1.35), gos);
    c.globalAlpha = 1;
  },
};

const Sahne = {
  aktif: null,             // { adimlar, i, bekle, bitince }
  aktorler: [],            // { kim, gx, gy, face, poz, kare, a (saydamlık), hedef, hiz, sil }
  sifirla() { this.aktif = null; this.aktorler = []; },
  baslat(adimlar, bitince) {
    this.aktif = { adimlar, i: 0, bekle: 0, bitince };
    if (Dunya.p) { Dunya.p.kilit = true; Dunya.p.vx = 0; }
  },
  aktor(kim) { return this.aktorler.find(a => a.kim === kim); },
  update(D) {
    // aktörlerin yürüyüşü (sahne bitse de yürüyüp kaybolabilirler)
    for (const a of this.aktorler) {
      if (a.hedef != null) {
        const dx = a.hedef - a.gx;
        if (Math.abs(dx) <= a.hiz) { a.gx = a.hedef; a.hedef = null; a.poz = 'dur'; a.kare = 0; }
        else { a.gx += Math.sign(dx) * a.hiz; a.face = Math.sign(dx); a.poz = 'kos'; a.adim = (a.adim || 0) + a.hiz * 0.12; a.kare = Math.floor(a.adim) % 8; }
      } else if (a.poz === 'dur') a.kare = (D.t >> 5) % 4;
      if (a.sil) a.a = Math.max(0, a.a - 0.025);
    }
    this.aktorler = this.aktorler.filter(a => a.a > 0);
    const S = this.aktif;
    if (!S || D.yazi) return;
    if (S.bekle > 0) { S.bekle--; return; }
    if (S.telsizBekle) { if (!Telsiz.bos()) return; S.telsizBekle = false; }
    if (S.yuruyen && this.aktorler.some(a => a.kim === S.yuruyen && a.hedef != null)) return;
    S.yuruyen = null;
    while (S.i < S.adimlar.length) {
      const A = S.adimlar[S.i++];
      if (A.aktor) { const a = A.aktor; this.aktorler.push({ kim: a.kim, gx: a.gx, gy: a.gy, face: a.face || 1, poz: 'dur', kare: 0, a: 1, hiz: 1.4 }); continue; }
      if (A.soyle) { D.soyle(A.soyle); return; }                         // satırlar bitince Dunya.update sahneye döner
      if (A.telsiz) { Telsiz.soyle(A.telsiz); S.telsizBekle = true; return; }
      if (A.yuru) { const a = this.aktor(A.yuru); if (a) { a.hedef = A.gx === 'sag' ? a.gx + 420 : A.gx === 'sol' ? a.gx - 420 : A.gx; a.hiz = A.hiz || 1.4; if (A.sil) a.sil = true; if (A.bekle !== false) { S.yuruyen = A.yuru; return; } } continue; }
      if (A.bak) { const a = this.aktor(A.bak); if (a) a.face = A.face; continue; }
      if (A.sil) { const a = this.aktor(A.sil); if (a) a.sil = true; continue; }
      if (A.bekle) { S.bekle = A.bekle; return; }
      if (A.fn) { A.fn(D); continue; }
    }
    this.aktif = null;
    if (D.p) D.p.kilit = false;
    if (S.bitince) S.bitince(D);
  },
  draw(g, D, kx, ky) {
    for (const a of this.aktorler) {
      g.globalAlpha = a.a;
      D.figurCiz(g, a.kim, a.poz, a.kare, a.gx - kx, a.gy - ky, a.face);
      g.globalAlpha = 1;
    }
  },
};
