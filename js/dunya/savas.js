'use strict';
/* Yıldız Taşı: savaş (ROADMAP 3.3 vuruş hissi, 3.4-3.5 imza silahı + 2 araç yuvası, 3.5b barutlu araçlar, 3.7 Bitir/Bağışla, 3.9 kapma).
   GDD > 5. Ölçüler (60 kare/sn):
   - Vuruş duraklaması (hitstop): hafif 2, orta 3, ağır 5-6 kare; o sırada dünya donar, yalnız parçacıklar ve sarsıntı oynar.
   - Saldırı: hazırlık → etkin → toparlanma. Hazırlıkta ve etkinde iptal yok; toparlanmada kaçış ve zıplama iptal eder (pala hafif-orta silah).
   - Şarjlı vuruş: X'i 34 kare basılı tut, bırak → ağır yarma (hasar 3, denge 5, duraklama 6, büyük sarsıntı).
   - Denge (poise): her vuruş düşmanın dengesini düşürür; sıfırlanınca sendeler (sisli: sersemler → Bitir / Bağışla).
   - Araçlar iki yuvada (A, S); kayıt fenerinde değiştirilir. Fener: basılı; zincir: kanca/çekme; kuburluk: tek atım, uzun dolum; testi: alan patlaması.
   Kan yok: hasarda kırmızı kıvılcım (ART > 8). */

const SALDIRI = {
  //            poz         haz akt top hasar denge durak  kutu [ileri x0, x1, üst y0, y1] (gövde ortasına göre)  itme  adım
  yan:      { poz: 'saldir',    haz: 4, akt: 4, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-2, 30, -6, 24], itme: 1.8, adim: 1.0, ses: 'pala', sars: 2 },
  yukari:   { poz: 'saldirY',   haz: 3, akt: 5, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-12, 18, -30, 6], itme: 1.2, adim: 0, ses: 'pala', sars: 2 },
  hava:     { poz: 'havaKesik', haz: 2, akt: 8, top: 6, hasar: 1, denge: 1, durak: 3, kutu: [-20, 26, -14, 28], itme: 1.6, adim: 0, ses: 'pala', sars: 2, hava: true },
  pike:     { poz: 'pike',      haz: 4, akt: 40, top: 6, hasar: 1, denge: 2, durak: 3, kutu: [-6, 12, 22, 42], itme: 0.8, adim: 0, ses: 'pala', sars: 3, hava: true, pike: true },
  agir:     { poz: 'agir',      haz: 3, akt: 6, top: 18, hasar: 3, denge: 5, durak: 6, kutu: [-4, 40, -12, 28], itme: 3.6, adim: 2.2, ses: 'agir', sars: 8 },
  balta:    { poz: 'agir',      haz: 9, akt: 5, top: 16, hasar: 3, denge: 4, durak: 5, kutu: [-2, 28, -8, 26], itme: 2.8, adim: 1.4, ses: 'agir', sars: 6, silah: 'balta' },
  // kısa bölüm kahramanları (3.8)
  hancer:   { poz: 'saldir',    haz: 2, akt: 3, top: 5, hasar: 1, denge: 1, durak: 2, kutu: [-2, 20, -4, 22], itme: 1.0, adim: 0.6, ses: 'hancer', sars: 1 },
  balyoz:   { poz: 'agir',      haz: 12, akt: 6, top: 20, hasar: 4, denge: 6, durak: 6, kutu: [-4, 34, -10, 30], itme: 4.0, adim: 1.0, ses: 'agir', sars: 9 },
  arbalet:  { poz: 'atis',      haz: 6, akt: 2, top: 14, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'arbalet', sars: 0, mermi: 'cıvata' },
};
const SARJ_SURE = 34;

const ARAC = {
  fener:    { ad: 'Bekçi Feneri', kisa: 'Fener', tur: 'basili' },
  zincir:   { ad: 'Çeki Zinciri', kisa: 'Zincir', tur: 'bas', bekleme: 40 },
  kuburluk: { ad: 'Kuburluk', kisa: 'Kuburluk', tur: 'bas', dolum: 75, sayac: 'barut' },
  testi:    { ad: 'Barut Testisi', kisa: 'Testi', tur: 'bas', bekleme: 30, sayac: 'testi' },
};

const Savas = {
  s: null,              // etkin saldırı { tanim, t, vurulan: Set, sonuc }
  sarj: 0,              // X basılı kare
  donma: 0,             // vuruş duraklaması
  efekt: [],            // kesik yayları, namlu alevi, patlama halkası
  bekleme: { zincir: 0, testi: 0 }, dolum: 0, aracAnim: null,
  bagislaT: 0, bagislaHedef: null, sonVurus: null,
  sifirla() { this.s = null; this.sarj = 0; this.donma = 0; this.efekt = []; this.bekleme = { zincir: 0, testi: 0 }; this.dolum = 0; this.aracAnim = null; this.bagislaT = 0; this.bagislaHedef = null; },

  /* -------- hedefler: düşmanlar (Dusman) ve test hedefleri; hepsi Dunya.varliklar'da, vurul(h, o) yöntemiyle -------- */
  hedefler(D) { const K = D.komsular(D.aktif); return D.varliklar.filter(v => v.vurul && !v.sil && K.has(v.oda) && v.canli !== false); },
  kutuKes(a, b) { return a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1; },
  oyuncuMerkez(D) { const p = D.p, o = D.aktif; return { gx: o.x * TS + p.x + p.w / 2, gy: o.y * TS + p.y }; },
  dunyaKutusu(D, k) {
    const p = D.p, { gx, gy } = this.oyuncuMerkez(D), f = p.face;
    const x0 = f > 0 ? gx + k[0] : gx - k[1], x1 = f > 0 ? gx + k[1] : gx - k[0];
    return { x0, x1, y0: gy + k[2], y1: gy + k[3] };
  },

  /* -------- her kare (Dunya.adim içinde, lider güncellendikten sonra) -------- */
  update(D, G) {
    const p = D.p;
    for (const k in this.bekleme) if (this.bekleme[k] > 0) this.bekleme[k]--;
    if (this.dolum > 0) { this.dolum--; if (this.dolum === 0) D.ses('dolum'); }
    this.efekt = this.efekt.filter(e => --e.t > 0);
    if (p.olu || p.kilit || p.durum === 'hasar' || p.durum === 'tirman') { this.s = null; this.sarj = 0; this.bagislaT = 0; if (p.durum === 'saldir') p.durum = 'normal'; return; }
    this.araclar(D, G);
    if (this.aracAnim) { const A = this.aracAnim; A.t++; p.poz = A.poz; p.kare = Math.min(A.kare - 1, Math.floor(A.t / A.hiz)); p.silah = A.silah; if (A.t >= A.kare * A.hiz) this.aracAnim = null; else if (p.onGround) p.vx *= 0.7; }
    if (this.s) this.saldiriAdim(D, G);
    else if (!this.aracAnim) this.saldiriBasla(D, G);
    if (!this.s && !this.aracAnim) p.silah = p.kapma ? p.kapma.tur : null;
  },
  saldiriBasla(D, G) {
    const p = D.p, kim = p.kim;
    // şarj: tuş basılıyken say; bırakınca dolmuşsa ağır yarma
    if (G.vurBasili && p.onGround && kim === 'goko' && !p.kapma) { this.sarj++; if (this.sarj === SARJ_SURE) { D.ses('sarj'); D.patla(this.oyuncuMerkez(D).gx, this.oyuncuMerkez(D).gy + 14, 6, [PAL.kehribar[3], PAL.kehribar[4]], 0.8); } }
    else if (this.sarj >= SARJ_SURE && !G.vurBasili) { this.sarj = 0; return this.baslat(D, 'agir'); }
    else if (!G.vurBasili) this.sarj = 0;
    if (this.sarj > 10 && p.onGround) { p.poz = 'sarj'; p.kare = this.sarj >= SARJ_SURE ? (D.t >> 2) % 2 : 0; p.vx *= 0.6; p.silah = null; }
    if (!(p.saldirTampon > 0) || p.durum === 'kac' || p.durum === 'tutun' || p.durum === 'cakil') return;
    if (this.sarj > 0 && this.sarj < SARJ_SURE && G.vurBasili && !G.vur && p.saldirTampon < Lider.HIZ.saldirTampon - 1) return;
    p.saldirTampon = 0;
    if (kim === 'eftu') return this.baslat(D, 'hancer');
    if (kim === 'mete') return this.baslat(D, 'balyoz');
    if (kim === 'esref') return this.baslat(D, 'arbalet');
    if (p.kapma) return this.baslat(D, 'balta');
    if (!p.onGround && G.asagi) return this.baslat(D, 'pike');
    if (G.yukariBasili) return this.baslat(D, 'yukari');
    return this.baslat(D, p.onGround ? 'yan' : 'hava');
  },
  baslat(D, ad) {
    const p = D.p, T = SALDIRI[ad];
    this.s = { ad, T, t: 0, vurulan: new Set(), sonuc: null, kombo: this.sonVurus && D.t - this.sonVurus < 30 ? 1 : 0 };
    p.durum = 'saldir'; this.sarj = 0;
    if (T.adim && p.onGround) p.vx = p.face * T.adim;
  },
  saldiriAdim(D, G) {
    const p = D.p, S = this.s, T = S.T, toplam = T.haz + T.akt + T.top;
    S.t++;
    const faz = S.t <= T.haz ? 'haz' : S.t <= T.haz + T.akt ? 'akt' : 'top';
    // poz karesi: hazırlık 0, etkin 1-2, toparlanma 3 (3 kareli pozlarda son kare)
    const n = Figur.KARE[T.poz] || 4;
    p.poz = T.poz; p.silah = T.silah || null;
    if (T.pike) p.kare = faz === 'haz' ? 0 : 1;
    else if (n >= 4) p.kare = faz === 'haz' ? 0 : faz === 'akt' ? (S.t - T.haz <= T.akt / 2 ? 1 : 2) : 3;
    else p.kare = faz === 'haz' ? 0 : faz === 'akt' ? 1 : 2;
    if (T.poz === 'havaKesik' && faz !== 'haz') p.kare = Math.min(3, Math.floor((S.t - T.haz) / 2));
    if (faz === 'akt' && S.t === T.haz + 1) {
      D.ses(T.ses); D.gurultu(p, 60);
      if (T.mermi) this.mermiAt(D, 'civata');
      else this.efekt.push({ tur: 'yay', ad: S.ad, t: 9, face: p.face, gx: this.oyuncuMerkez(D).gx, gy: this.oyuncuMerkez(D).gy, kombo: S.kombo });
    }
    if (T.pike && faz === 'akt') { p.vy = 6.5; p.vx *= 0.9; }
    if (T.hava && faz !== 'haz' && p.onGround && !T.pike) { /* yere değince havadaki kesik biter */ S.t = Math.max(S.t, T.haz + T.akt); }
    if (faz === 'akt' && T.kutu) this.vurusKontrol(D, S);
    if (T.pike && faz === 'akt' && p.onGround) { S.t = T.haz + T.akt; D.ses('stomp'); D.toz(p, 6); }
    // toparlanmada kaçış ve zıplama iptal eder (Lider.update kaçışı başlatır)
    if (faz === 'top' && (G.kac || (G.zipla && p.onGround))) { this.bitir(D); return; }
    if (faz === 'top' && S.ad !== 'agir' && S.ad !== 'balta' && S.ad !== 'balyoz' && p.saldirTampon > 0 && S.t > T.haz + T.akt + 3) { this.bitir(D); return; }   // zincirleme
    if (S.t >= toplam) this.bitir(D);
  },
  bitir(D) { this.s = null; if (D.p.durum === 'saldir') D.p.durum = 'normal'; },
  vurusKontrol(D, S) {
    const T = S.T, K = this.dunyaKutusu(D, T.kutu), p = D.p;
    let vurdu = false;
    for (const h of this.hedefler(D)) {
      if (S.vurulan.has(h)) continue;
      const hk = h.kutu(D);
      if (!this.kutuKes(K, hk)) continue;
      S.vurulan.add(h);
      const yon = Math.sign((hk.x0 + hk.x1) / 2 - (K.x0 + K.x1) / 2) || p.face;
      const golge = D.golge > 0 && h.face === yon;                // Gölge efsunu: arkadan vuruş iki kat, vurunca görünürsün
      const r = h.vurul(T.hasar * (p.kim === 'mete' ? 2 : 1) * (golge ? 2 : 1), { denge: T.denge * (golge ? 2 : 1), yon, itme: T.itme, tur: S.ad, arka: h.face === yon, yukaridan: S.ad === 'pike' });
      if (D.golge > 0) D.golge = 0;
      this.vurusSonucu(D, r, T, (Math.max(K.x0, hk.x0) + Math.min(K.x1, hk.x1)) / 2, (Math.max(K.y0, hk.y0) + Math.min(K.y1, hk.y1)) / 2, yon);
      if (r !== 'yok') vurdu = true;
    }
    // kalın sarmaşık: yalnız balta (ve Kor efsunu) keser
    if (S.ad === 'balta' && !S.sarmasik) { if (D.sarmasikKes(K)) { S.sarmasik = true; vurdu = true; this.kapmaKullan(D); } }
    if (vurdu && T.pike) { p.vy = -5.4; p.canDouble = true; p.havaKac = true; p.glideT = 0; this.bitir(D); D.ses('jump2'); }
    if (vurdu) this.sonVurus = D.t;
  },
  vurusSonucu(D, r, T, gx, gy, yon) {
    if (r === 'vurdu' || r === 'kirdi') {
      this.donma = Math.max(this.donma, T.durak + (r === 'kirdi' ? 2 : 0)); D.sarsinti = Math.max(D.sarsinti, T.sars + (r === 'kirdi' ? 3 : 0));
      D.ses(r === 'kirdi' ? 'denge' : 'vurus'); D.patla(gx, gy, r === 'kirdi' ? 14 : 8, [PAL.tehlike[2], PAL.kehribar[3], PAL.kemik[0]], 2.2);
      this.efekt.push({ tur: 'parla', gx, gy, t: 4 });
      if (this.s && this.s.ad === 'balta') this.kapmaKullan(D);
    } else if (r === 'blok') {
      this.donma = Math.max(this.donma, 2); D.sarsinti = Math.max(D.sarsinti, 2); D.ses('blok');
      D.patla(gx, gy, 6, [PAL.kemik[0], PAL.kehribar[4]], 1.8); D.p.vx = -yon * 2.4;
    }
  },

  /* -------- kapma silahı (3.9) -------- */
  kapmaKullan(D) {
    const p = D.p; if (!p.kapma) return;
    p.kapma.kalan--;
    if (p.kapma.kalan <= 0) {
      const { gx, gy } = this.oyuncuMerkez(D);
      D.ses('kirildi'); D.patla(gx + p.face * 12, gy + 14, 12, [PAL.kabuk[3], PAL.tas[1], PAL.kemik[0]], 2);
      p.kapma = null; D.soyle([['not', 'Balta kırıldı.']]);
    }
  },

  /* -------- araçlar (yuva 1: A, yuva 2: S) -------- */
  araclar(D, G) {
    const d = D.d, p = D.p, Y = d.yuvalar || [];
    D.fenerIster = false;
    for (let i = 0; i < 2; i++) {
      const ad = Y[i]; if (!ad || !d.esya[ad]) continue;
      const bas = i === 0 ? G.arac1 : G.arac2, basili = i === 0 ? G.arac1Basili : G.arac2Basili;
      if (ad === 'fener') { if (basili) D.fenerIster = true; continue; }
      if (!bas || this.s || this.aracAnim || p.durum === 'kac' || p.durum === 'tutun') continue;
      if (ad === 'zincir' && !this.bekleme.zincir) this.zincirAt(D, G);
      else if (ad === 'kuburluk') this.kuburlukAt(D);
      else if (ad === 'testi' && !this.bekleme.testi) this.testiAt(D);
    }
  },
  mermiAt(D, tur) {
    const p = D.p, { gx, gy } = this.oyuncuMerkez(D);
    D.varliklar.push(new Mermi(tur, D.aktif.id, gx + p.face * 10, gy + 14, p.face * 5.5, 0));
  },
  zincirAt(D, G) {
    const p = D.p, { gx, gy } = this.oyuncuMerkez(D), yukari = G.yukariBasili;
    this.bekleme.zincir = ARAC.zincir.bekleme;
    D.varliklar.push(new Zincir(D.aktif.id, gx, gy + 12, p.face, yukari));
    D.ses('zincir'); this.aracAnim = { poz: 'atis', kare: 3, hiz: 4, t: 0, silah: 'yok' };
  },
  kuburlukAt(D) {
    const d = D.d, p = D.p;
    if (this.dolum > 0) return;
    if (!(d.barut > 0)) { D.ses('nope'); return; }
    d.barut--; this.dolum = ARAC.kuburluk.dolum;
    this.aracAnim = { poz: 'atis', kare: 3, hiz: 6, t: 0, silah: 'kuburluk' };
    const { gx, gy } = this.oyuncuMerkez(D), y = gy + 13;
    // anlık atış: 220 px'e kadar ilk engel ya da hedef
    let x = gx + p.face * 8, vurulan = null;
    const H = this.hedefler(D);
    for (let i = 0; i < 220 && !vurulan; i += 2) {
      x += p.face * 2;
      const R = D.odaBul(Math.floor(x / TS), Math.floor(y / TS));
      if (!R || R.solid(Math.floor(x / TS) - R.x, Math.floor(y / TS) - R.y)) break;
      for (const h of H) { const k = h.kutu(D); if (x >= k.x0 && x <= k.x1 && y >= k.y0 && y <= k.y1) { vurulan = h; break; } }
    }
    this.efekt.push({ tur: 'atis', gx: gx + p.face * 14, gy: y, x1: x, t: 6 });
    D.ses('kuburluk'); D.gurultu(p, 240); D.sarsinti = Math.max(D.sarsinti, 6); p.vx = -p.face * 1.6;
    D.patla(gx + p.face * 16, y, 8, [PAL.kehribar[4], PAL.kehribar[3], PAL.tas[1]], 1.5);
    for (let i = 0; i < 6; i++) D.parca.push({ x: gx + p.face * 16, y: y - 2, vx: p.face * (0.3 + Math.random() * 0.5), vy: -0.2 - Math.random() * 0.3, life: 50 + Math.random() * 30 | 0, c: PAL.tas[i % 2], g: -0.005 });
    if (vurulan) { const r = vurulan.vurul(4, { denge: 8, yon: p.face, itme: 3.2, tur: 'kuburluk', arka: vurulan.face === p.face, kalkanKir: true }); this.vurusSonucu(D, r, { durak: 6, sars: 6 }, x, y, p.face); }
  },
  testiAt(D) {
    const d = D.d, p = D.p;
    if (!(d.testi > 0)) { D.ses('nope'); return; }
    d.testi--; this.bekleme.testi = ARAC.testi.bekleme;
    const { gx, gy } = this.oyuncuMerkez(D);
    D.varliklar.push(new Testi(D.aktif.id, gx + p.face * 6, gy + 6, p.face * 2.6 + p.vx * 0.4, -3.4));
    this.aracAnim = { poz: 'firlat', kare: 3, hiz: 5, t: 0, silah: 'yok' }; D.ses('firlat');
  },

  /* -------- Bitir / Bağışla (3.7; GDD > 6) --------
     Sisli sersemleyince: X = Bitir (hızlı, güvenli) · fener ışığını 1,5 sn üstünde tut = Bağışla (yağ harcar, o sırada açıksın). */
  merhamet(D, G) {
    const p = D.p, hedef = this.sersemHedef(D);
    D.merhametIstem = hedef ? hedef : null;
    if (!hedef) { this.bagislaT = 0; return; }
    if (D.fenerYanik && hedef.fenerde(D)) {
      this.bagislaT++; this.bagislaHedef = hedef; D.d.yag = Math.max(0, D.d.yag - 0.12);
      if (this.bagislaT % 12 === 1) D.ses('bagisla');
      if (this.bagislaT >= 90) { this.bagislaT = 0; hedef.bagisla(D); }
    } else this.bagislaT = Math.max(0, this.bagislaT - 2);
    if (p.durum !== 'normal' || p.kilit) return;                              // Bitir yalnız serbestken (tutunma, kaçış, hasar, sahne bozulmasın)
    if (G.vur && !this.s && hedef.yakin(D, 46) && hedef.durum === 'sersem' || G.vur && !this.s && hedef.durum === 'teslim' && hedef.yakin(D, 46)) { p.saldirTampon = 0; this.baslat(D, 'agir'); this.s.bitir = hedef; hedef.bitir(D); }
  },
  sersemHedef(D) { let en = null, eu = 1e9; for (const h of this.hedefler(D)) if (h.durum === 'sersem' || h.durum === 'teslim') { const u = h.uzaklik(D); if (u < 70 && u < eu) { en = h; eu = u; } } return en; },

  /* -------- çizim -------- */
  draw(g, D, kx, ky) {
    for (const e of this.efekt) {
      if (e.tur === 'yay') this.yayCiz(g, e, kx, ky);
      else if (e.tur === 'parla') { g.fillStyle = PAL.kemik[0]; g.globalAlpha = e.t / 4; g.fillRect(Math.round(e.gx - kx) - 3, Math.round(e.gy - ky) - 3, 7, 7); g.globalAlpha = 1; }
      else if (e.tur === 'atis') {
        const y = Math.round(e.gy - ky); g.globalAlpha = e.t / 6;
        g.fillStyle = PAL.kehribar[4]; g.fillRect(Math.round(Math.min(e.gx, e.x1) - kx), y, Math.round(Math.abs(e.x1 - e.gx)), 1);
        g.fillStyle = PAL.kehribar[3]; g.fillRect(Math.round(e.gx - kx) - 3, y - 3, 7, 7); g.globalAlpha = 1;
      } else if (e.tur === 'halka') {
        const k = 1 - e.t / e.t0, r = e.r * (0.3 + k * 0.7); g.strokeStyle = k < 0.5 ? PAL.kehribar[4] : PAL.kehribar[2]; g.globalAlpha = 1 - k; g.lineWidth = 2;
        g.beginPath(); g.arc(Math.round(e.gx - kx), Math.round(e.gy - ky), r, 0, 7); g.stroke(); g.globalAlpha = 1;
      }
    }
    // şarj parıltısı
    const p = D.p;
    if (this.sarj > 10 && !this.s) { const { gx, gy } = this.oyuncuMerkez(D), dolu = this.sarj >= SARJ_SURE; if (dolu ? (D.t >> 1) % 2 : (D.t >> 3) % 2) { g.fillStyle = dolu ? PAL.kehribar[4] : PAL.kehribar[2]; g.fillRect(Math.round(gx - kx - p.face * 9), Math.round(gy - ky + 20), 2, 2); } }
  },
  /* kesik yayı: kemik beyazı çekirdek, kehribar kenar; dithering ile söner */
  yayCiz(g, e, kx, ky) {
    const k = 1 - e.t / 9, f = e.face, cx = e.gx - kx, cy = e.gy - ky;
    const Y = { yan: [10, 22, -70, 70, 12], yukari: [2, -2, -170, -10, 15], hava: [4, 14, 0, 360, 17], agir: [12, 18, -90, 80, 22], balta: [10, 18, -80, 70, 17], hancer: [8, 16, -40, 40, 10], balyoz: [12, 18, -100, 60, 20], pike: [0, 34, 60, 120, 8] }[e.ad];
    if (!Y) return;
    const [ox, oy, a0, a1, R] = Y, yon = e.kombo ? -1 : 1;
    for (let i = 0; i <= 24; i++) {
      const u = i / 24; if (u > 0.35 + k * 0.9 || u < k * 0.9 - 0.2) continue;
      const a = (yon > 0 ? a0 + (a1 - a0) * u : a1 - (a1 - a0) * u) * Math.PI / 180;
      for (let w = 0; w < 3; w++) {
        const rr = R - w * 1.5, x = Math.round(cx + f * (ox + Math.cos(a) * rr)), y = Math.round(cy + oy + Math.sin(a) * rr);
        if ((BAYER4[y & 3][x & 3] / 16) > 1 - (1 - k) * (w === 0 ? 1.2 : 0.8)) continue;
        g.fillStyle = w === 0 ? PAL.kemik[0] : w === 1 ? PAL.kehribar[3] : PAL.kehribar[1]; g.fillRect(x, y, 1, 1);
      }
    }
  },
};

/* ---------------- mermiler ve atılanlar (varlık) ---------------- */
class Mermi {
  constructor(tur, oda, gx, gy, vx, vy) { Object.assign(this, { tur, oda, gx, gy, vx, vy, t: 0 }); }
  update(D) {
    this.t++; this.gx += this.vx; this.gy += this.vy;
    const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS));
    if (!R || this.t > 90 || R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y)) { this.sil = true; D.patla(this.gx, this.gy, 4, [PAL.kabuk[3], PAL.tas[1]], 1); return; }
    for (const h of Savas.hedefler(D)) { const k = h.kutu(D); if (this.gx >= k.x0 && this.gx <= k.x1 && this.gy >= k.y0 && this.gy <= k.y1) {
      const r = h.vurul(2, { denge: 3, yon: Math.sign(this.vx), itme: 2, tur: 'civata', arka: h.face === Math.sign(this.vx) }); Savas.vurusSonucu(D, r, { durak: 3, sars: 2 }, this.gx, this.gy, Math.sign(this.vx)); this.sil = true; return; } }
  }
  draw(g, D, kx, ky) { const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky); g.fillStyle = PAL.kabuk[4]; g.fillRect(x - 4, y, 7, 1); g.fillStyle = PAL.kemik[0]; g.fillRect(x + (this.vx > 0 ? 3 : -4), y, 1, 1); }
}
/* Çeki Zinciri: ileri (ya da ↑ basılıysa çapraz yukarı) fırlar. Kanca halkasına (H) takılırsa lideri çeker; düşmana değerse vurur,
   kalkanlıyı kalkanından eder. Duvara değerse geri döner. */
class Zincir {
  constructor(oda, gx, gy, face, yukari) { Object.assign(this, { oda, x0: gx, y0: gy, gx, gy, face, vx: face * (yukari ? 5 : 7), vy: yukari ? -5 : 0, t: 0, durum: 'git', menzil: 120 }); }
  update(D) {
    this.t++;
    const p = D.p, { gx: px, gy: py } = Savas.oyuncuMerkez(D);
    this.x0 = px; this.y0 = py + 12;
    if (this.durum === 'git') {
      this.gx += this.vx; this.gy += this.vy;
      if (Math.hypot(this.gx - this.x0, this.gy - this.y0) > this.menzil) this.durum = 'don';
      const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS));
      if (!R || R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y)) { this.durum = 'don'; D.ses('blok'); D.patla(this.gx, this.gy, 3, [PAL.kemik[0]], 1); }
      // kanca halkası
      for (const r of Object.values(D.odalar)) for (const n of r.nesneler) if (n.tip === 'H') {
        const hx = r.x * TS + n.x, hy = r.y * TS + n.y - 7;
        if (Math.abs(hx - this.gx) < 9 && Math.abs(hy - this.gy) < 9) { this.durum = 'cek'; this.gx = hx; this.gy = hy; D.ses('kanca'); p.durum = 'normal'; p.zincirCek = this; }
      }
      for (const h of Savas.hedefler(D)) { const k = h.kutu(D); if (this.gx >= k.x0 && this.gx <= k.x1 && this.gy >= k.y0 && this.gy <= k.y1) {
        const r = h.vurul(1, { denge: 2, yon: this.face, itme: -2.4, tur: 'zincir', kalkanCek: true, arka: false }); Savas.vurusSonucu(D, r === 'blok' ? 'vurdu' : r, { durak: 3, sars: 2 }, this.gx, this.gy, this.face); this.durum = 'don'; break; } }
    } else if (this.durum === 'cek') {
      if (p.zincirCek !== this || p.olu) { this.sil = true; return; }          // hasar ya da ölüm çekişi keser
      // lideri kancaya doğru çek; varınca kancanın altında asılı bırak (zıplayarak bırakılır)
      const dx = this.gx - px, dy = (this.gy + 6) - py, u = Math.hypot(dx, dy);
      if (u < 8 || this.t > 90) { this.sil = true; p.zincirCek = null; p.vx = Math.sign(dx) * 1.5; p.vy = -3.2; p.canDouble = true; p.havaKac = true; return; }
      p.vx = dx / u * 6; p.vy = dy / u * 6; p.onGround = false;
    } else {
      const dx = this.x0 - this.gx, dy = this.y0 - this.gy, u = Math.hypot(dx, dy);
      if (u < 10) { this.sil = true; return; }
      this.gx += dx / u * 8; this.gy += dy / u * 8;
    }
  }
  draw(g, D, kx, ky) {
    const n = Math.ceil(Math.hypot(this.gx - this.x0, this.gy - this.y0) / 3);
    for (let i = 0; i <= n; i++) { const u = i / Math.max(1, n), x = Math.round(this.x0 + (this.gx - this.x0) * u - kx), y = Math.round(this.y0 + (this.gy - this.y0) * u - ky); g.fillStyle = i % 2 ? PAL.tas[0] : PAL.tas[1]; g.fillRect(x, y, 2, 1); }
    g.fillStyle = PAL.kemik[0]; g.fillRect(Math.round(this.gx - kx) - 1, Math.round(this.gy - ky) - 1, 3, 3);
  }
}
/* Barut Testisi: yay çizer, fitil 55 karede ya da düşmana değince patlar. Alan hasarı; çatlak duvarı kırar (araç yolu). */
class Testi {
  constructor(oda, gx, gy, vx, vy) { Object.assign(this, { oda, gx, gy, vx, vy, t: 0 }); }
  update(D) {
    this.t++; this.vy = Math.min(6, this.vy + 0.22); this.gx += this.vx; this.gy += this.vy;
    const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS)), ic = R && R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y);
    if (ic) { this.gx -= this.vx; this.gy -= this.vy; if (Math.abs(this.vy) > 1) this.vy *= -0.3; else this.vy = 0; this.vx *= 0.5; }
    if (this.t % 6 === 0) D.parca.push({ x: this.gx, y: this.gy - 3, vx: 0, vy: -0.3, life: 12, c: PAL.kehribar[4], g: 0 });
    let temas = false; for (const h of Savas.hedefler(D)) { const k = h.kutu(D); if (this.gx >= k.x0 - 2 && this.gx <= k.x1 + 2 && this.gy >= k.y0 && this.gy <= k.y1) temas = true; }
    if (this.t >= 55 || temas) this.patla(D);
  }
  patla(D) {
    this.sil = true; const r = 38;
    D.ses('patlama'); D.gurultu({ gx: this.gx, gy: this.gy }, 220); D.sarsinti = Math.max(D.sarsinti, 12); Savas.donma = Math.max(Savas.donma, 4);
    Savas.efekt.push({ tur: 'halka', gx: this.gx, gy: this.gy, r, t: 14, t0: 14 });
    D.patla(this.gx, this.gy, 26, [PAL.kehribar[4], PAL.kehribar[3], PAL.kehribar[2], PAL.tas[0]], 3);
    for (let i = 0; i < 10; i++) D.parca.push({ x: this.gx + (Math.random() - 0.5) * 20, y: this.gy - Math.random() * 10, vx: (Math.random() - 0.5) * 0.6, vy: -0.3 - Math.random() * 0.4, life: 60 + Math.random() * 40 | 0, c: PAL.tas[i % 2], g: -0.004 });
    for (const h of Savas.hedefler(D)) { const k = h.kutu(D), hx = (k.x0 + k.x1) / 2, hy = (k.y0 + k.y1) / 2; if (Math.hypot(hx - this.gx, hy - this.gy) < r + 10) h.vurul(4, { denge: 8, yon: Math.sign(hx - this.gx) || 1, itme: 3.4, tur: 'testi', kalkanKir: true, arka: true }); }
    // oyuncu da yanar (yakınsa)
    const { gx, gy } = Savas.oyuncuMerkez(D);
    if (Math.hypot(gx - this.gx, gy + 15 - this.gy) < r - 8) D.oyuncuVur(1, this.gx);
    D.duvarPatlat(this.gx, this.gy, r);
  }
  draw(g, D, kx, ky) {
    const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky);
    g.fillStyle = PAL.gece[0]; g.fillRect(x - 3, y - 4, 7, 7); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 2, y - 3, 5, 5); g.fillStyle = PAL.kabuk[4]; g.fillRect(x - 2, y - 3, 2, 1);
    g.fillStyle = (this.t >> 2) % 2 ? PAL.kehribar[4] : PAL.tehlike[2]; g.fillRect(x, y - 6, 1, 2);
  }
}
/* yerdeki eşya: kapma silahı (balta) */
class YerEsya {
  constructor(tur, oda, x, y) { Object.assign(this, { tur, oda, x, y, vy: -2, w: 10, h: 6, t: 0, onGround: false, vx: 0 }); }
  update(D) { this.t++; if (!this.onGround) { this.vy = Math.min(5, this.vy + GRAV); moveBody(this, D.odalar[this.oda], false); } if (this.t > 60 * 60) this.sil = true; }
  yakin(D) { const R = D.odalar[this.oda], p = D.p, o = D.aktif; return Math.abs(R.x * TS + this.x + 5 - (o.x * TS + p.x + 5)) < 18 && Math.abs(R.y * TS + this.y - (o.y * TS + p.y + 24)) < 20; }
  draw(g, D, kx, ky) {
    const R = D.odalar[this.oda], x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky);
    if (this.tur === 'balta') { g.fillStyle = PAL.gece[0]; g.fillRect(x - 1, y + 2, 13, 4); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y + 3, 11, 1); g.fillStyle = PAL.tas[1]; g.fillRect(x + 8, y, 3, 5); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 10, y, 1, 5); }
    if ((D.t >> 4) % 2) { g.fillStyle = PAL.kehribar[3]; g.fillRect(x + 5, y - 4, 1, 1); }
  }
}
