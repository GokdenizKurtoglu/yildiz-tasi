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
  soyle(satirlar) { for (const s of satirlar) this.kuyruk.push(s.bekle ? { bekle: s.bekle } : { kim: s[0], metin: s[1] }); },
  sure(s) { return 70 + Math.round(s.metin.length * 2.6); },
  bos() { return !this.aktif && !this.kuyruk.length; },
  /* sahnede oyuncu beklerken telsiz satırı tuşla ilerler (S-27); en az 'enAz' kare görünür ki art arda basış satır yutmasın. Yürürken çalan telsize dokunulmaz. */
  gec(enAz = 14) { if (!this.aktif || this.aktif.t < enAz) return false; this.aktif = null; this.sonT = this.t; return true; },
  update(D) {
    this.t++;
    if (this.aktif) {
      this.aktif.t++;
      if (this.aktif.t > (this.aktif.bekle || this.sure(this.aktif))) { this.aktif = null; this.sonT = this.t; }
      return;
    }
    if (this.kuyruk.length) {
      this.aktif = { ...this.kuyruk.shift(), t: 0 };
      if (!this.aktif.bekle && this.aktif.kim !== 'goko' && this.aktif.kim !== 'not') D.ses('telsiz');
      return;
    }
    // rastgele (koşullu, tek seferlik) konuşma: tepki havuzundan (js/dunya/anlati.js)
    if (this.t - this.sonT < this.BOSLUK || this.t % 60) return;
    for (const R of Tepki.adaylar('telsiz').sort((a, b) => (b.oncelik || 0) - (a.oncelik || 0))) if (this.cal(R)) { D.kaydet(); return; }
  },
  /* bir olay anında (oda girişi, olay kaydı) havuzdan uygun telsiz konuşmasını çal */
  tetikle(t) {
    for (const R of Tepki.adaylar('telsiz', { tetik: t }).sort((a, b) => (b.oncelik || 0) - (a.oncelik || 0)))
      if (this.cal(R)) { if (typeof Dunya === 'object' && Game.save.world) Dunya.kaydet(); return true; }
    return false;
  },
  cal(R) {
    const sat = this.hazirla(R);
    if (!sat) return false;                      // arkadaş susuyor: konuşma başlamaz (rastgele konuşma sonra yeniden denenir; olay anına bağlı olan kaybolur: bilerek)
    Tepki.isaretle(R); const d = Game.save.world; if (d) (d.state.telsiz || (d.state.telsiz = {}))[R.id] = true;
    this.soyle(sat); return true;
  },
  /* kırılmanın telsizdeki işaretleri (NARRATIVE > 3.10): bar yok, davranış var.
     catlak: değişmez · kirik: alt.kirik satırları varsa onlar (kesik/yalan), yoksa geç cevap (sessizlik payı)
     esik: alt.esik varsa o; yoksa arkadaş başlattıysa konuşma hiç olmaz, lider başlattıysa cevap gelmez (cızırtı) */
  hazirla(R) {
    const lider = Anlati.h.lider, arkadaslar = Tepki.konusanlar(R).filter(k => Tepki.KAHRAMAN.includes(k) && k !== lider);
    let sat = R.satirlar;
    if (R.rakip) return sat;
    for (const k of arkadaslar) {
      const b = Kirilma.bant(k);
      if (R.alt && R.alt[b]) { sat = R.alt[b]; continue; }
      if (b === 'esik') {
        Anlati.olay('sustu_' + k);
        if (sat[0][0] === k) return null;
        const kalan = sat.filter(s => s[0] !== k);
        sat = [...kalan, ['not', 'Cevap yok. Telsizde yalnız cızırtı.']];
      } else if (b === 'kirik') {
        const yeni = [];
        sat.forEach((s, i) => { if (s[0] === k && i > 0 && sat[i - 1][0] !== k) yeni.push({ bekle: HIKAYE_AYAR.kirilma.gecCevap }); yeni.push(s); });
        sat = yeni;
      }
    }
    return sat;
  },
  /* arayüz: sol üstte, fener çubuğunun altında */
  draw(c, D) {
    const a = this.aktif;
    if (!a || a.bekle) return;
    const K = ORMAN.konusmaci[a.kim] || ['', PAL.kemik[0]], gos = Math.min(a.metin.length, Math.floor(a.t * 1.6));
    const x = 16, y = (D.hudAlt || 46) + 6, w = 330, F = UI.fit(a.metin, w - 24, 2, 13, 11, '#d6d0bc');
    const h = 26 + F.lines.length * Math.round(F.size * 1.35);
    const sonma = Math.min(1, (this.sure(a) - a.t) / 12);
    c.globalAlpha = Math.max(0, sonma);
    c.fillStyle = 'rgba(7,8,12,0.84)'; c.fillRect(x, y, w, h);
    c.fillStyle = PAL.sis[2]; c.fillRect(x, y, 2, h);
    // cızırtı: adın yanında kısa, titrek çizgiler
    for (let i = 0; i < 14; i++) if (Sanat.hash(i, D.t >> 2, 91) > 0.45) { c.fillStyle = PAL.sis[1 + (i % 3)]; c.fillRect(x + w - 70 + i * 4, y + 9 + ((Sanat.hash(i, D.t, 92) * 6) | 0), 2, 1); }
    text(c, (K[0] || '') + (a.kim === 'goko' || a.kim === 'not' ? '' : ' · telsiz'), x + 12, y + 16, 12, K[1], 'left', 700);
    UI.draw(c, F.lines, x + 12, y + 32, F.size, Math.round(F.size * 1.35), gos);
    c.globalAlpha = 1;
  },
};

const Sahne = {
  aktif: null,             // { adimlar, i, bekle, bitince }
  aktorler: [],            // { kim, gx, gy, face, poz, kare, a (saydamlık), hedef, hiz, sil }
  sifirla() { this.aktif = null; this.aktorler = []; },
  /* gelen: ekipte olmasa da bu sahnede bulunan arkadaşlar (ihanet yüzleşmesi, dönüş) */
  baslat(adimlar, bitince, gelen) {
    this.aktif = { adimlar, i: 0, bekle: 0, bitince, gelen: gelen || (this.aktif && this.aktif.gelen) || null };
    if (Dunya.p) { Dunya.p.kilit = true; Dunya.p.vx = 0; }
  },
  aktor(kim) { return this.aktorler.find(a => a.kim === kim); },
  /* ara sahnede konuşabilir mi: lider, NPC ve not her zaman; arkadaş yalnız ekipteyse (ihanet, ölüm, kayıp: çıkar) */
  mevcut(kim) { return !['goko', 'eftu', 'mete', 'esref'].includes(kim) || kim === Anlati.h.lider || Dunya.arkadasVar(kim) || !!(this.aktif && this.aktif.gelen && this.aktif.gelen.includes(kim)) || !!(Dunya.kisa && Dunya.kisa.kim === kim); },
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
    if (!S || D.yazi || Secenek.aktif) return;
    if (S.bekle > 0) { S.bekle--; return; }
    if (S.telsizBekle) { if (!Telsiz.bos()) return; S.telsizBekle = false; }
    if (S.yuruyen && this.aktorler.some(a => a.kim === S.yuruyen && a.hedef != null)) return;
    S.yuruyen = null;
    while (S.i < S.adimlar.length) {
      const A = S.adimlar[S.i++];
      if (A.aktor && !Sahne.mevcut(A.aktor.kim)) continue;
      if (A.aktor) { const a = A.aktor; this.aktorler.push({ kim: a.kim, gx: a.gx, gy: a.gy, face: a.face || 1, poz: 'dur', kare: 0, a: 1, hiz: 1.4 }); continue; }
      if (A.soyle) { const L = A.soyle.filter(x => !Array.isArray(x) || Sahne.mevcut(x[0])); if (L.length) { D.soyle(L); return; } continue; }                         // satırlar bitince Dunya.update sahneye döner
      if (A.telsiz) { const L = A.telsiz.filter(x => !Array.isArray(x) || Sahne.mevcut(x[0]) || x[0] === 'not'); Telsiz.soyle(L); S.telsizBekle = true; return; }
      if (A.yuru) { const a = this.aktor(A.yuru); if (a) { a.hedef = A.gx === 'sag' ? a.gx + 420 : A.gx === 'sol' ? a.gx - 420 : A.gx; a.hiz = A.hiz || 1.4; if (A.sil) a.sil = true; if (A.bekle !== false) { S.yuruyen = A.yuru; return; } } continue; }
      if (A.bak) { const a = this.aktor(A.bak); if (a) a.face = A.face; continue; }
      if (A.sil) { const a = this.aktor(A.sil); if (a) a.sil = true; continue; }
      if (A.bekle) { S.bekle = A.bekle; return; }
      if (A.fn) { A.fn(D); continue; }
      if (A.olay) { Anlati.olay(A.olay); continue; }
      if (A.eger) { const E = A.eger, dal = Anlati.kosul(E.kosul) ? E.evet : E.hayir; if (dal) S.adimlar.splice(S.i, 0, ...dal); continue; }
      if (A.sor) { Secenek.ac(A.sor, ek => { if (ek && ek.length) S.adimlar.splice(S.i, 0, ...ek); }); return; }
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

/* Seçim (ikilem, kamp konuşması, satıcı, ayartma). Oyunu durdurur. Seçenek: { metin, kosul, secim: [id, deger, özet], olay, satirlar, adimlar, fn }.
   Doğru seçenek yoktur: metinler kısa, bedelleri sonradan görünür. */
const Secenek = {
  aktif: null,
  sifirla() { this.aktif = null; },
  ac(S, bitince) {
    const L = (S.secenekler || []).filter(x => !x.kosul || Anlati.kosul(x.kosul));
    if (!L.length) { if (bitince) bitince(null); return; }
    const sure = S.sure && !(typeof UI === 'object' && UI.opts.sureli === 0) ? S.sure : 0;     // süreli karar (Ayarlar > Süreli kararlar)
    this.aktif = { soru: S.soru || null, L, sec: 0, bitince, t: 0, sure, kalan: sure, sus: S.sus || null };
  },
  /* testler ve dokunmatik için */
  sec(i) {
    const A = this.aktif; if (!A) return false;
    const x = A.L[Math.max(0, Math.min(A.L.length - 1, i))];
    if (x.kilitli) { Sound.sfx('select'); A.uyariT = 180; return false; }                  // kilitli seçenek görünür ama seçilmez (ör. yolu yazılmamış lider)
    return this.uygula(A, x);
  },
  /* süre doldu: 'sus' uygulanır (susmak da bir cevap) */
  susSec() { const A = this.aktif; if (!A || !A.sus) return false; if (typeof Anlati === 'object') Anlati.olay('sureli_sustun'); return this.uygula(A, A.sus); },
  uygula(A, x) {
    this.aktif = null;
    if (x.secim) Anlati.secim(x.secim[0], x.secim[1], x.secim[2]);
    if (x.olay) Anlati.olay(x.olay);
    if (x.fn) x.fn(Dunya);
    const ek = [...(x.satirlar ? [{ soyle: x.satirlar }] : []), ...(x.adimlar || [])];
    if (A.bitince) A.bitince(ek);
    else if (ek.length) Sahne.baslat(ek);
    if (typeof Dunya === 'object' && Game.save.world) Dunya.kaydet();
    return true;
  },
  update(D) {
    const A = this.aktif; if (!A) return;
    A.t++;
    if (A.sure && A.sus && --A.kalan <= 0) { Sound.sfx('select'); this.susSec(); return; }
    if (Input.tap('up')) { A.sec = (A.sec + A.L.length - 1) % A.L.length; Sound.sfx('select'); }
    if (Input.tap('down') && !Input.codes.has('KeyS')) { A.sec = (A.sec + 1) % A.L.length; Sound.sfx('select'); }
    if (A.uyariT > 0) A.uyariT--;
    // fare ve dokunma: satıra basınca o seçenek seçilir (kutular çizimde yazılır)
    if (Input.click && A.t > 10 && A.kutu) { const i = A.kutu.findIndex(k => inBox(Input.click, k[0], k[1], k[2], k[3])); if (i >= 0) { A.sec = i; Sound.sfx('ok'); this.sec(i); return; } }
    if (A.t > 10 && Input.tap('ok', 'jump')) { Sound.sfx('ok'); this.sec(A.sec); }
  },
  draw(c) {
    const A = this.aktif; if (!A) return;
    const h = 36 + A.L.length * 26 + (A.soru ? 26 : 0), P = typeof Dunya === 'object' && Dunya.p, ayak = P && Dunya.aktif ? (Dunya.aktif.y * TS + P.y + P.h - Dunya.kgy) * 2 : 0;
    const y0 = ayak > 346 - h + 8 && ayak - 64 > 16 + h ? 16 : 346 - h;                  // karakterler ekranın altındaysa kutu üste çıkar: sahnedekiler görünür kalır
    c.fillStyle = 'rgba(7,8,12,0.92)'; c.fillRect(40, y0, 560, h);
    c.fillStyle = PAL.kehribar[1]; c.fillRect(40, y0, 560, 1); c.fillRect(40, y0 + h - 1, 560, 1);
    let y = y0 + 24;
    if (A.soru) { const K = ORMAN.konusmaci[A.soru[0]] || ['', PAL.kemik[0]]; text(c, (K[0] ? K[0] + ': ' : '') + A.soru[1], 58, y, 14, K[0] ? K[1] : PAL.kemik[0], 'left', 700); y += 26; }
    A.kutu = A.L.map((_, i) => [52, y - 17 + i * 26, 536, 25]);
    A.L.forEach((x, i) => {
      const on = i === A.sec;
      if (on) { c.fillStyle = 'rgba(138,74,28,0.45)'; c.fillRect(52, y - 17, 536, 23); c.fillStyle = PAL.kehribar[2]; c.fillRect(52, y - 17, 2, 23); }
      text(c, x.metin + (x.kilitli ? '  · kilitli' : ''), 64, y, 14, x.kilitli ? PAL.tas[1] : on ? PAL.kehribar[4] : PAL.kemik[0], 'left', on ? 700 : 400);
      y += 26;
    });
    if (A.uyariT > 0) text(c, 'Bu yol henüz yazılmadı. Kilitli olmayan bir satırı seç.', 64, y0 + h - 8, 11, PAL.tehlike[2], 'left');
    text(c, '↑ ↓ seç · Enter ya da dokun', 588, y0 + h - 8, 10, PAL.sis[3], 'right');
    if (A.sure && A.sus) { const k = Math.max(0, A.kalan / A.sure); c.fillStyle = PAL.gece[2]; c.fillRect(52, y0 + h - 6, 400, 2); c.fillStyle = k < 0.25 ? PAL.tehlike[2] : PAL.kehribar[2]; c.fillRect(52, y0 + h - 6, Math.round(400 * k), 2);
      text(c, 'süre dolarsa susarsın', 52, y0 + h - 10, 9, PAL.sis[3], 'left'); }
  },
};
