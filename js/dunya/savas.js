'use strict';
/* Yıldız Taşı: savaş (ROADMAP 3.3 vuruş hissi, 3.4-3.5 imza silahı + 2 araç yuvası, 3.5b barutlu araçlar, 3.7 Bitir/Bağışla, 3.9 kapma).
   GDD > 5. Ölçüler (60 kare/sn):
   - Vuruş duraklaması (hitstop): hafif 2, orta 3, ağır 5-6 kare; o sırada dünya donar, yalnız parçacıklar ve sarsıntı oynar.
   - Saldırı: hazırlık → etkin → toparlanma. Hazırlıkta ve etkinde iptal yok; toparlanmada kaçış ve zıplama iptal eder (pala hafif-orta silah).
   - Şarjlı vuruş: X'i 34 kare basılı tut, bırak → ağır yarma (hasar 3, denge 5, duraklama 6, büyük sarsıntı).
   - Denge (poise): her vuruş düşmanın dengesini düşürür; sıfırlanınca sendeler (sisli: sersemler → Bitir / Bağışla).
   - Araçlar iki yuvada (A, S); kayıt fenerinde değiştirilir. Fener: basılı; zincir: kanca/çekme; kuburluk: tek atım, uzun dolum; testi: alan patlaması.
   Kahramanların oyun tarzları (HİS TURU 1; GDD > 3.1): Göko üçlü kesik + atılma kesiği + şarjlı yarma; Eftu arkadan kritik, fark edilmeden suikast,
   Gölge Adımı; Mete balyoz şok dalgası, kalkan söker, zırhlı hücum, çakılma; Eşref cıvata, şarjlı delici cıvata, kapan, geçici platform.
   Kan yok: hasarda kırmızı kıvılcım (ART > 8). */

/* SALDIRI, SARJ_SURE, MERMI, ARAC ve kahraman yetenek sayıları js/dunya/his_ayar.js'te (tek ayar yeri). */
const AGIR_SALDIRI = new Set(['agir', 'balta', 'balyoz', 'yan3', 'hucum', 'delici', 'bitir_pala', 'bitir_balta', 'bitir_hancer', 'bitir_balyoz', 'bitir_arbalet']);   // zincirlenmez, toparlanması uzun

/* kesik izi biçimleri: [merkez x, merkez y, başlangıç açısı, bitiş açısı, yarıçap] (derece; 0 = ileri, 90 = aşağı) */
const IZ_YAY = { yan: [10, 20, -80, 70, 22], yan2: [10, 20, -80, 70, 22], yan3: [12, 18, -100, 85, 28], atilma: [10, 20, -45, 40, 27], yukari: [2, -2, -170, -10, 22], hava: [4, 14, -180, 180, 22],
  agir: [14, 16, -100, 85, 31], balta: [12, 18, -85, 70, 22], hancer: [8, 16, -50, 45, 16], balyoz: [14, 18, -110, 65, 27], pike: [0, 34, 55, 125, 11],
  mizrak3: [12, 18, -85, 80, 31], mizrakYukari: [2, -2, -115, -65, 34], balta1: [12, 18, -95, 70, 25], balta2: [12, 18, -95, 70, 25], baltaSarj: [14, 16, -115, 80, 33], baltaHava: [0, 34, 50, 130, 13],
  baltaYukari: [2, -2, -170, -10, 25], kazma1: [8, 16, -55, 50, 17], kazma2: [8, 16, -55, 50, 17], kazma3: [8, 16, -55, 50, 17], kazma4: [10, 18, -85, 60, 21],
  kazmaSarj: [8, 16, -45, 45, 17], kazmaHava: [4, 14, -180, 180, 18], kazmaYukari: [2, -2, -150, -30, 17], dipcik: [8, 16, -45, 40, 15], mesale: [10, 16, -75, 60, 19], girdap: [4, 14, -180, 180, 30],
  nobet1: [2, 16, -180, 180, 42], nobet2: [2, 16, -180, 180, 44], nobet3: [2, 14, -180, 180, 50], nobetSarj: [2, 14, -180, 180, 54], nobetHava: [2, 12, -180, 180, 34], nobetYukari: [2, -4, -175, -5, 40], bitir_nobet: [10, 8, -110, 60, 32],
  zipkin2: [10, 18, 70, -70, 30], zipkin3: [12, 18, -95, 80, 30], zipkinYukari: [2, -2, -130, -50, 32], bitir_zipkin: [10, 18, -60, 60, 28], kurek: [12, 18, -90, 75, 28],
  kapmaKazma: [8, 16, -55, 50, 17], bitir_pala: [10, 18, -60, 60, 28], bitir_balta: [8, 8, -100, 60, 26], bitir_hancer: [8, 16, -50, 45, 18], bitir_balyoz: [10, 8, -110, 60, 28], bitir_kazma: [8, 16, -55, 50, 18] };
/* silaha özgü iz: kalınlık (px), kuyruk boyu (yayın oranı), renkler [dış kenar, çekirdek, iç kenar], uç parçacığı */
const IZ_STIL = {
  pala:   { kalin: 7, boy: 0.8, renk: [PAL.kemik[0], PAL.kehribar[3], PAL.kehribar[1]] },
  mizrak: { kalin: 4, boy: 1, renk: [PAL.kemik[0], PAL.kehribar[2], PAL.kehribar[0]] },
  balta:  { kalin: 10, boy: 0.6, renk: [PAL.kemik[0], PAL.tas[1], PAL.kabuk[2]] },
  kazma:  { kalin: 4, boy: 0.55, renk: [PAL.kehribar[4], PAL.tas[1], PAL.tas[0]], uc: PAL.kehribar[4] },
  cifte:  { kalin: 5, boy: 0.6, renk: [PAL.kemik[0], PAL.kabuk[4], PAL.kabuk[2]] },
  zipkin: { kalin: 4, boy: 0.8, renk: [PAL.kemik[0], PAL.sis[4], PAL.sis[2]] },
  nobet:  { kalin: 6, boy: 0.45, renk: [PAL.kemik[0], PAL.tas[1], PAL.tas[0]], uc: PAL.kehribar[3] },
  kurek:  { kalin: 9, boy: 0.6, renk: [PAL.kemik[0], PAL.kabuk[4], PAL.kabuk[2]] },
  mesale: { kalin: 7, boy: 0.9, renk: [PAL.kehribar[4], PAL.kehribar[3], PAL.tehlike[1]], uc: PAL.kehribar[4] },
  hancer: { kalin: 3, boy: 0.7, renk: [PAL.kemik[0], PAL.sis[4], PAL.sis[2]] },
  balyoz: { kalin: 12, boy: 0.65, renk: [PAL.kemik[0], PAL.tas[1], PAL.tas[0]], uc: PAL.kemik[1] || PAL.kemik[0] },
};

const Savas = {
  s: null,              // etkin saldırı { tanim, t, vurulan: Set, sonuc }
  sarj: 0,              // X basılı kare
  donma: 0,             // vuruş duraklaması
  efekt: [],            // kesik yayları, namlu alevi, patlama halkası
  bekleme: { zincir: 0, testi: 0, duduk: 0, can: 0 }, dolum: 0, aracAnim: null,
  bagislaT: 0, bagislaHedef: null, sonVurus: null, komboSon: null,
  kars: null, karsBekle: 0, karsiT: 0,      // karşılama durumu, yeniden kullanma beklemesi, kıl payından sonraki karşı vuruş penceresi
  cifteFisek: 2, cifteDolum: 0, baltaUcuyor: false, havaSarj: 0,
  sifirla() { this.seri = 0; this.seriT = null; this.cifteFisek = SILAH.cifte.fisek; this.cifteDolum = 0; this.baltaUcuyor = false; this.havaSarj = 0; this.kars = null; this.karsBekle = 0; this.karsiT = 0; this.komboSon = null; this.s = null; this.sarj = 0; this.donma = 0; this.efekt = []; this.bekleme = { zincir: 0, testi: 0, duduk: 0, can: 0 }; this.dolum = 0; this.aracAnim = null; this.bagislaT = 0; this.bagislaHedef = null; },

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
    if (this.karsBekle > 0) this.karsBekle--;
    if (this.karsiT > 0) this.karsiT--;
    if (this.cifteDolum > 0 && --this.cifteDolum === 0) { this.cifteFisek = SILAH.cifte.fisek; if (Silah.id(p) === 'cifte') D.ses('dolum'); }
    if (p.olu || p.kilit || p.durum === 'hasar' || p.durum === 'tirman') { if (this.kars) { this.kars = null; if (p.durum === 'karsila') p.durum = 'normal'; } this.s = null; this.sarj = 0; this.bagislaT = 0; if (p.durum === 'saldir') p.durum = 'normal'; return; }
    if (G.karsila && !this.kars) this.karsilaBasla(D);
    if (this.kars) { this.karsilaAdim(D, G); return; }
    this.araclar(D, G);
    if (this.aracAnim) { const A = this.aracAnim; A.t++; p.poz = A.poz; p.kare = Math.min(A.kare - 1, Math.floor(A.t / A.hiz)); p.silah = A.silah; if (A.t >= A.kare * A.hiz) this.aracAnim = null; else if (p.onGround) p.vx *= 0.7; }
    if (this.s) this.saldiriAdim(D, G);
    else if (!this.aracAnim) this.saldiriBasla(D, G);
    if (!this.s && !this.aracAnim && !this.kars) { const W = Silah.etkin(p); p.silah = p.kapma ? p.kapma.tur : this.baltaUcuyor ? 'yok' : W && W.figur !== 'pala' ? W.figur : null; }
  },
  /* -------- karşılama (V) ve kıl payı kaçış (derinlik turu 2a) --------
     Karşılama: basınca 'pencere' kare boyunca önden gelen vuruş savuşur (Dunya.oyuncuVur sorar). Iska: 'toparlan' kare savunmasız (kaçamaz, vuramaz).
     Kıl payı: kaçışın dokunulmaz karelerinde bir saldırının içinden geçersen kısa ağır çekim; 'pencere' kare içinde vuruşun güçlenir. */
  karsilaBasla(D) {
    const p = D.p;
    if (this.karsBekle > 0 || this.s || this.aracAnim || p.durum !== 'normal' && p.durum !== 'saldir') return;
    if (p.durum === 'saldir') return;                                             // saldırı iptal edilmez (taahhüt)
    this.kars = { t: 0, basari: false }; p.durum = 'karsila'; this.sarj = 0; D.ses('karsila_hazir');
  },
  karsilaAdim(D, G) {
    const p = D.p, K = this.kars, A = HIS_AYAR.karsila;
    K.t++;
    if (K.siper) {                                                       // Mızrak/Siper: ↓ + X basılı kaldıkça önden gelen her vuruş karşılanır
      p.poz = 'karsila'; p.kare = 0; p.silah = 'mizrak';
      if (!G || !(G.asagi && G.vurBasili)) { this.kars = null; if (p.durum === 'karsila') p.durum = 'normal'; }
      return;
    } p.poz = 'karsila'; p.kare = K.basari && K.t > A.pencere ? 1 : 0; p.silah = null;
    if (K.t >= (K.basari ? K.bitis : A.pencere + A.toparlan)) { this.kars = null; if (p.durum === 'karsila') p.durum = 'normal'; this.karsBekle = A.bekleme; }
  },
  karsilaPencere() { const K = this.kars; return !!K && (K.siper || K.basari || K.t <= HIS_AYAR.karsila.pencere); },
  karsiladi(D, kaynak, kaynakGx) {
    const A = HIS_AYAR.karsila, K = this.kars, p = D.p, { gx, gy } = this.oyuncuMerkez(D);
    if (!K.basari && !K.siper) { K.basari = true; K.bitis = K.t + A.basariToparlan; }
    if (kaynak && kaynak.karsilandi) kaynak.karsilandi(D); else if (kaynak) kaynak.vurdu = 'karsilandi';
    this.donma = Math.max(this.donma, A.durak); D.sarsinti = Math.max(D.sarsinti, A.sars); D.ses('karsila'); p.vx = -p.face * 1.6;
    const x = gx + p.face * 10;
    D.patla(x, gy + 10, 18, [PAL.kemik[0], PAL.kehribar[4], PAL.kehribar[3]], 2.6);
    this.efekt.push({ tur: 'karsila', gx: x, gy: gy + 10, t: 16, t0: 16 });
    if (typeof Anlati === 'object') Anlati.olay('karsila_ilk');
  },
  kilPayi(D, kaynak, kaynakGx) {
    if (kaynak && typeof kaynak === 'object') kaynak.vurdu = 'kacildi';
    if (this.karsiT > 0) return;
    const A = HIS_AYAR.kilPayi, { gx, gy } = this.oyuncuMerkez(D);
    this.karsiT = A.pencere; D.yavas = UI.opts.agirCekim === 0 ? 0 : A.yavas; D.ses('kilpayi');
    this.efekt.push({ tur: 'kilpayi', gx, gy, face: D.p.face, t: 20, t0: 20 });
    if (typeof Anlati === 'object') Anlati.olay('kilpayi_ilk');
  },
  sarjSure(kim) { return kim === 'esref' ? HIS_AYAR.esref.sarjSure : SARJ_SURE; },
  saldiriBasla(D, G) {
    const p = D.p, kim = p.kim, SS = this.sarjSure(kim), sarjli = kim === 'goko' && !p.kapma || kim === 'esref';
    const W = Silah.etkin(p), wid = Silah.id(p), catal = wid && Silah.catal(wid);
    if (this.baltaUcuyor) return;                                                    // Balta fırlatıldı: eline dönene kadar vuramazsın
    // çatal hamleleri: Mızrak/Siper (yerde ↓ + X basılı), Pala/Girdap (havada X basılı)
    if (wid === 'mizrak' && catal === 'siper' && p.onGround && G.asagi && G.vurBasili && p.durum === 'normal' && !this.kars) { this.sarj = 0; this.kars = { t: 0, basari: false, siper: true }; p.durum = 'karsila'; D.ses('karsila_hazir'); return; }
    if (wid === 'pala' && catal === 'girdap' && !p.onGround && G.vurBasili && p.durum !== 'kac') { if (++this.havaSarj === 18) return this.baslat(D, 'girdap'); } else this.havaSarj = 0;
    // şarj: tuş basılıyken say; bırakınca dolmuşsa silahın şarjlı vuruşu (Göko) ya da delici cıvata (Eşref)
    if (G.vurBasili && p.onGround && sarjli && p.durum !== 'kac') { this.sarj++; if (this.sarj === SS) { D.ses('sarj'); D.patla(this.oyuncuMerkez(D).gx, this.oyuncuMerkez(D).gy + 14, 6, [PAL.kehribar[3], PAL.kehribar[4]], 0.8); } }
    else if (this.sarj >= SS && !G.vurBasili) { this.sarj = 0; p.saldirTampon = 0; return this.baslat(D, kim === 'esref' ? 'delici' : this.silahAd(D, W, W ? W.sarj : 'agir')); }
    else if (!G.vurBasili) this.sarj = 0;
    if (this.sarj > 10 && p.onGround) { p.poz = kim === 'esref' ? 'atis' : 'sarj'; p.kare = kim === 'esref' ? 0 : this.sarj >= SS ? (D.t >> 2) % 2 : 0; p.vx *= 0.6; p.silah = null; }
    // Göko: kaçışın içinde X → atılma kesiği (kaçışın hızıyla ileri)
    if (p.saldirTampon > 0 && p.durum === 'kac' && kim === 'goko' && !p.kapma && HIS_AYAR.goko.atilmaKesik) { p.saldirTampon = 0; p.durum = 'normal'; p.kacBekle = p.H.kacBekleme; return this.baslat(D, this.silahAd(D, W, W ? W.atilma : 'atilma')); }
    // Kazma/Tırmanış: havada duvara karşı X → kazmayı saplayıp tutunur
    if (p.saldirTampon > 0 && wid === 'kazma' && catal === 'tirmanis' && !p.onGround && p.durum === 'normal' && this.duvarYaninda(D)) { p.saldirTampon = 0; p.durum = 'saplan'; p.saplanT = 0; p.vx = 0; p.vy = 0; D.ses('kazma'); return; }
    if (!(p.saldirTampon > 0) || p.durum === 'kac' || p.durum === 'tutun' || p.durum === 'cakil' || p.durum === 'saplan') return;
    if (this.sarj > 0 && this.sarj < SS && G.vurBasili && !G.vur && p.saldirTampon < Lider.HIZ.saldirTampon - 1) return;
    p.saldirTampon = 0;
    if (kim === 'eftu') return this.baslat(D, 'hancer');
    if (kim === 'mete') return this.baslat(D, 'balyoz');
    if (kim === 'esref') return this.baslat(D, 'arbalet');
    if (p.kapma) return this.baslat(D, (KAPMA[p.kapma.tur] || KAPMA.balta).saldiri);
    const S = W || SILAH.pala;
    if (!p.onGround && G.asagi) return this.baslat(D, this.silahAd(D, W, S.asagi));
    if (G.yukariBasili) return this.baslat(D, wid === 'balta' && catal === 'firlat' ? 'baltaFirlat' : this.silahAd(D, W, S.yukari));
    if (!p.onGround) return this.baslat(D, this.silahAd(D, W, S.hava));
    // dizi: önceki halka az önce bittiyse sıradaki (pala üçlü kesik, mızrak iki dürtme + süpürme, balta iki savuruş, kazma dört vuruş, çifte iki atım)
    const K = this.komboSon, onceki = K && D.t - K.t <= (DIZI_PENCERE[wid] || HIS_AYAR.goko.komboPencere) ? K.ad : null, i = S.dizi.indexOf(onceki);
    return this.baslat(D, this.silahAd(D, W, S.dizi[i >= 0 && i < S.dizi.length - 1 ? i + 1 : 0]));
  },
  /* Çifte: atış fişek ister; fişek bitince dolum (dolumda X: dipçik). Diğer silahlarda ad aynen döner. */
  silahAd(D, W, ad) {
    if (!W || W !== SILAH.cifte || !SALDIRI[ad] || !SALDIRI[ad].atis) return ad;
    if (this.cifteDolum > 0 || !(this.cifteFisek > 0)) { if (!(this.cifteDolum > 0)) this.cifteDolum = W.dolum; return 'dipcik'; }
    return ad;
  },
  duvarYaninda(D) { const p = D.p, o = D.aktif, tx = Math.floor((p.face > 0 ? p.x + p.w + 2 : p.x - 3) / TS); return o.solid(tx, Math.floor((p.y + 8) / TS)) && o.solid(tx, Math.floor((p.y + 22) / TS)); },
  baslat(D, ad) {
    const p = D.p, T = SALDIRI[ad];
    this.s = { ad, T, t: 0, vurulan: new Set(), sonuc: null, kombo: T.ters ? 1 : 0 };
    p.durum = 'saldir'; this.sarj = 0; this.komboSon = null;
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
      D.ses(T.ses); D.gurultu(p, T.atis ? 200 : 60);
      if (T.atis) this.cifteAt(D, T);
      else if (T.mermi === 'balta') this.baltaAt(D);
      else if (T.mermi === 'zipkin') FenerSilah.zipkinAt(D);
      else if (T.mermi) this.mermiAt(D, T.mermi);
      else this.izEkle(D, S.ad, p.face, S.kombo);
    }
    if (T.pike && faz === 'akt') { p.vy = 6.5; p.vx *= 0.9; }
    if (T.hava && faz !== 'haz' && p.onGround && !T.pike) { /* yere değince havadaki kesik biter */ S.t = Math.max(S.t, T.haz + T.akt); }
    if (faz === 'akt' && S.bitir) this.bitirVurus(D, S);
    if (T.coklu && faz === 'akt' && (S.t - T.haz) % T.coklu === 0) S.vurulan.clear();            // çok vuruşlu hamle (kazma deşmesi, girdap)
    if (S.ad === 'girdap' && faz === 'akt') { p.vy = Math.min(p.vy, 0.35); if ((S.t & 7) === 0) this.izEkle(D, 'hava', (S.t & 8) ? 1 : -1, 0); }
    if (faz === 'akt' && T.kutu) this.vurusKontrol(D, S);
    if (T.dalga && faz === 'akt' && S.t === T.haz + 1 && p.onGround) this.dalga(D, S);           // Mete: balyoz yere iner, şok dalgası
    if (S.ad === 'hucum' && faz === 'akt') p.vx = p.face * T.adim;                                // Mete: hücum hızını korur
    if (T.pike && faz === 'akt' && p.onGround) { S.t = T.haz + T.akt; D.ses('stomp'); D.toz(p, 6);
      if (S.ad === 'baltaHava' || Silah.id(p) === 'pala' && Silah.catal('pala') === 'kartal') { D.sarsinti = Math.max(D.sarsinti, 7); this.dalga(D, S); } }   // ağır iniş / Kartal: şok dalgası
    // toparlanmada kaçış ve zıplama iptal eder (Lider.update kaçışı başlatır)
    if (faz === 'top' && (G.kac || (G.zipla && p.onGround))) { this.bitir(D); return; }
    if (faz === 'top' && !AGIR_SALDIRI.has(S.ad) && p.saldirTampon > 0 && S.t > T.haz + T.akt + 3) { this.bitir(D); return; }   // zincirleme
    if (S.t >= toplam) this.bitir(D);
  },
  bitir(D) { const S = this.s, W = Silah.etkin(D.p) || SILAH.pala, i = S ? W.dizi.indexOf(S.ad) : -1; this.komboSon = i >= 0 && i < W.dizi.length - 1 ? { ad: S.ad, t: D.t } : null; this.s = null; if (D.p.durum === 'saldir') D.p.durum = 'normal'; },
  /* Mete: balyozun şok dalgası. Ana vuruşun değmediği, yerdeki yakın düşmanları sarsar (iki yana). */
  dalga(D, S) {
    const A = HIS_AYAR.mete, { gx, gy } = this.oyuncuMerkez(D), ay = gy + 30;
    D.sarsinti = Math.max(D.sarsinti, 6); D.toz(D.p, 10);
    this.efekt.push({ tur: 'halka', gx: gx + D.p.face * 20, gy: ay - 2, r: A.dalgaR, t: 12, t0: 12 });
    for (const h of this.hedefler(D)) {
      if (S.vurulan.has(h)) continue;
      const k = h.kutu(D), hx = (k.x0 + k.x1) / 2;
      if (Math.abs(hx - gx) > A.dalgaR + 6 || Math.abs(k.y1 - ay) > 18) continue;
      S.vurulan.add(h);
      const yon = Math.sign(hx - gx) || D.p.face, r = h.vurul(A.dalgaHasar, { denge: A.dalgaDenge, yon, itme: A.dalgaItme, tur: 'dalga', arka: true, yukaridan: true, agirlik: 'orta' });
      this.vurusSonucu(D, r, { durak: 2, sars: 3, agirlik: 'orta' }, hx, k.y1 - 6, yon, null, h);
    }
  },
  vurusKontrol(D, S) {
    const T = S.T, K = this.dunyaKutusu(D, T.kutu), p = D.p;
    let vurdu = false;
    for (const h of this.hedefler(D)) {
      if (S.vurulan.has(h)) continue;
      const hk = h.kutu(D);
      if (!this.kutuKes(K, hk)) continue;
      S.vurulan.add(h);
      const yon = Math.sign((hk.x0 + hk.x1) / 2 - this.oyuncuMerkez(D).gx) || p.face, arka = h.face === yon;
      let hasar = T.hasar, denge = T.denge, ozel = null;
      if (p.kim === 'eftu') {                                     // Eftu: fark edilmeden (ya da görünmezken) arkadan suikast; arkadan ya da açıktayken kritik
        if (arka && h.canli && (h.fark < 2 || D.golge > 0) && !ACIK_DURUM.has(h.durum)) ozel = 'suikast';
        else if (arka || ACIK_DURUM.has(h.durum)) { hasar *= HIS_AYAR.eftu.kritikCarpan; denge *= 2; ozel = 'kritik'; }
      } else if (D.golge > 0 && arka) { hasar *= 2; denge *= 2; }            // Gölge efsunu: arkadan vuruş iki kat, vurunca görünürsün
      const wid = Silah.id(p), cat = wid && Silah.catal(wid);
      if (h.T && h.T.yuzey === 'kristal' && T.kristalKir && wid !== 'kazma') hasar *= 2;                     // kristal kıran vuruş (kapma kazma) kristal kabuğa iki kat
      { const e = this.silahEtki(wid, h); hasar *= e; denge *= e; }                                          // silah × yüzey (SILAH_ETKI)
      if (typeof FenerHikaye === 'object' && p.kim === 'goko') hasar *= FenerHikaye.vurusKat();                // Kör Fitil (Gece'nin teklifi): kalıcı güç
      if (S.ad === 'kazma4' && cat === 'kivilcim') { if (h.T && h.T.aile === 'sisli') hasar += 1; D.gecIsik.push({ gx: (hk.x0 + hk.x1) / 2, gy: hk.y0 + 10, r: 60, t: 90 });
        D.patla((hk.x0 + hk.x1) / 2, hk.y0 + 10, 14, [PAL.kehribar[4], PAL.kehribar[3], PAL.kemik[0]], 2.6); }
      if (S.ad === 'mizrakSarj' && cat === 'saplama') h.saplaT = 30;
      const karsi = this.karsiT > 0 && ozel !== 'suikast';
      if (karsi) { const zr = h.T && h.T.zirh ? 0.5 : 1; hasar *= 1 + (HIS_AYAR.kilPayi.hasarCarpan - 1) * zr; denge *= HIS_AYAR.kilPayi.dengeCarpan; }   // boss/mini boss: karşı vuruş daha az işler
      const r = h.vurul(hasar, { denge, yon, itme: T.itme * (karsi ? 1.6 : 1), tur: S.ad, arka, yukaridan: !!T.pike, gardKir: karsi ? 9 : T.gardKir, kalkanKir: T.kalkanKir || karsi, suikast: ozel === 'suikast',
        agirlik: karsi ? 'agir' : T.agirlik, hava: !!T.hava && !T.pike });
      if (wid === 'nobet') FenerSilah.nobetVurdu(D, S, h, r, hk);
      if (r !== 'yok' && r !== 'blok' && T.hava && !T.pike && !p.onGround && h.durum === 'havada') { p.vy = Math.min(p.vy, -TEPKI.havaKombo.oyuncu); p.canDouble = true; }   // havada kombo: ikisi de asılı kalır
      if (karsi && r !== 'yok') { this.karsiT = 0; this.donma = Math.max(this.donma, HIS_AYAR.kilPayi.durak); D.ses('karsi'); this.efekt.push({ tur: 'kritik', gx: (hk.x0 + hk.x1) / 2, gy: (hk.y0 + hk.y1) / 2, t: 14, t0: 14, yazi: 'karşı' }); }
      if (D.golge > 0) D.golge = 0;
      this.vurusSonucu(D, r, T, (Math.max(K.x0, hk.x0) + Math.min(K.x1, hk.x1)) / 2, (Math.max(K.y0, hk.y0) + Math.min(K.y1, hk.y1)) / 2, yon, r === 'blok' ? null : ozel, h);
      if (r !== 'yok') vurdu = true;
    }
    // kalın sarmaşık: yalnız balta (ve Kor efsunu) keser
    if (T.kristalKir && !S.kristal && typeof Magara === 'object' && Magara.kristalVur(D, K)) { S.kristal = true; vurdu = true; }      // kazma kristal duvarı kırar
    if ((T.sarmasik || T.yak) && !S.sarmasik) { const genis = S.ad === 'baltaSarj' && Silah.catal('balta') === 'koksokucu' ? { x0: K.x0 - 80, x1: K.x1 + 80, y0: K.y0, y1: K.y1 } : K;
      if (D.sarmasikKes(genis)) { S.sarmasik = true; vurdu = true; if (T.kapma) this.kapmaKullan(D); } }
    if (vurdu && T.pike) { p.vy = -5.4; p.canDouble = true; p.havaKac = true; p.glideT = 0; this.bitir(D); D.ses('jump2'); }
    if (vurdu) this.sonVurus = D.t;
  },
  vurusSonucu(D, r, T, gx, gy, yon, ozel, hedef) {
    const yuzey = hedef && hedef.T ? (r === 'blok' ? 'zirh' : hedef.T.yuzey || 'beden') : 'beden', ag = T.agirlik || (T.durak >= 5 ? 'agir' : T.durak >= 3 ? 'orta' : 'hafif');
    if (r !== 'yok' && r !== 'blok') { this.seri = this.seriT != null && D.t - this.seriT <= TEPKI.havaKombo.seriPencere ? (this.seri || 0) + 1 : 1; this.seriT = D.t; }
    if (r === 'suikast' || ozel === 'kritik' && r !== 'yok') {           // Eftu: suikast ve kritik ayrı görünür (beyaz kesik, uzun duraklama)
      const su = r === 'suikast';
      this.donma = Math.max(this.donma, su ? 9 : T.durak + 2); D.sarsinti = Math.max(D.sarsinti, su ? 8 : 4);
      this.sesVurus(D, su ? 'kirdi' : 'vurdu', yuzey, su ? 'agir' : ag); if (su) D.ses('kirildi');
      D.patla(gx, gy, su ? 22 : 12, [PAL.kemik[0], PAL.kehribar[4], PAL.tehlike[2]], su ? 2.8 : 2.2);
      this.efekt.push({ tur: 'kritik', gx, gy, t: su ? 16 : 10, t0: su ? 16 : 10, yazi: su ? 'suikast' : 'kritik' });
      return;
    }
    if (r === 'vurdu' || r === 'kirdi') {
      this.donma = Math.max(this.donma, T.durak + (r === 'kirdi' ? 2 : 0)); D.sarsinti = Math.max(D.sarsinti, T.sars + (r === 'kirdi' ? 3 : 0));
      this.sesVurus(D, r, yuzey, ag); D.patla(gx, gy, r === 'kirdi' ? 14 : 8, [PAL.tehlike[2], PAL.kehribar[3], PAL.kemik[0]], 2.2);
      this.efekt.push({ tur: 'parla', gx, gy, t: 4 });
      if (this.s && this.s.T.kapma) this.kapmaKullan(D);
    } else if (r === 'blok') {
      this.donma = Math.max(this.donma, 2); D.sarsinti = Math.max(D.sarsinti, 2); this.sesVurus(D, 'blok', 'zirh', ag);
      D.patla(gx, gy, 6, [PAL.kemik[0], PAL.kehribar[4]], 1.8); D.p.vx = -yon * 2.4;
    }
  },

  /* -------- Kırma Çifte: anlık saçma konisi (görüş çizgisi), geri tepme; havada aşağı ateş oyuncuyu kaldırır -------- */
  cifteAt(D, T) {
    const p = D.p, A = { ...T.atis }, c = Silah.catal('cifte'), { gx, gy } = this.oyuncuMerkez(D);
    if (c === 'sacma') A.koni *= 1.5;
    if (c === 'tekkursun') { A.koni = 0.07; A.menzil = 220; A.deler = 3; }
    this.cifteFisek = Math.max(0, this.cifteFisek - (A.iki ? 2 : 1)); if (this.cifteFisek === 0) this.cifteDolum = SILAH.cifte.dolum;
    const dy = A.asagi ? 1 : A.yukari ? -1 : 0, dx = dy ? 0 : p.face, ox = gx + p.face * (dy ? 2 : 12), oy = gy + (dy > 0 ? 28 : dy < 0 ? 0 : 13), L = [];
    for (const h of this.hedefler(D)) {
      const k = h.kutu(D), hx = (k.x0 + k.x1) / 2, hy = (k.y0 + k.y1) / 2, vx = hx - ox, vy = hy - oy, u = Math.hypot(vx, vy);
      if (u > A.menzil + 8 || u < 1) continue;
      const aci = Math.acos(Math.max(-1, Math.min(1, (vx * dx + vy * dy) / u))), pay = Math.atan2(Math.max(k.x1 - k.x0, k.y1 - k.y0) / 2, u);
      if (aci > A.koni + pay || !this.gorusVar(D, ox, oy, hx, hy)) continue;
      L.push([u, h, hx, hy]);
    }
    L.sort((a, b) => a[0] - b[0]);
    for (const [u, h, hx, hy] of A.deler ? L.slice(0, A.deler) : L) {
      const yakin = u < A.menzil * 0.45 ? 1.5 : 1, yon = dx || Math.sign(hx - ox) || p.face, ag = A.iki ? 'agir' : 'orta';
      const etki = this.silahEtki('cifte', h), r = h.vurul(Math.round(A.hasar * yakin * etki * 2) / 2, { denge: A.denge * yakin * etki * (c === 'sacma' ? 1.6 : 1), yon, itme: A.itme, tur: A.iki ? 'cifteSarj' : 'cifte', arka: h.face === yon, gardKir: 2, kalkanKir: A.kalkanKir, agirlik: ag });
      this.vurusSonucu(D, r, { durak: A.iki ? 7 : 4, sars: A.iki ? 8 : 4, agirlik: ag }, hx, hy, yon, null, h);
    }
    if (c === 'tekkursun' && !dy) D.uzakSalter(ox, oy, p.face, A.menzil);
    this.efekt.push({ tur: 'sacma', gx: ox, gy: oy, dx, dy, menzil: A.menzil, koni: A.koni, t: 8, t0: 8, tek: c === 'tekkursun' });
    D.patla(ox, oy, A.iki ? 16 : 10, [PAL.kehribar[4], PAL.kehribar[3], PAL.tas[1]], 1.8);
    for (let i = 0; i < (A.iki ? 10 : 6); i++) D.parca.push({ x: ox, y: oy - 1, vx: (dx || (Math.random() - 0.5)) * (0.3 + Math.random() * 0.5), vy: -0.2 - Math.random() * 0.3 + dy * 0.3, life: 50 + Math.random() * 30 | 0, c: PAL.tas[i % 2], g: -0.005 });
    D.sarsinti = Math.max(D.sarsinti, T.sars);
    if (A.asagi && !p.onGround) { p.vy = -4.8; p.canDouble = true; p.havaKac = true; } else if (!dy) p.vx = -p.face * (A.iki ? 3.6 : 1.8);
  },
  gorusVar(D, x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, R = D.odaBul(Math.floor(x / TS), Math.floor(y / TS)); if (!R || R.solid(Math.floor(x / TS) - R.x, Math.floor(y / TS) - R.y)) return false; } return true; },
  /* Balta/Fırlat: dönen balta ileri gider, geri döner; döndüğünde eline gelir */
  baltaAt(D) { const p = D.p, { gx, gy } = this.oyuncuMerkez(D); this.baltaUcuyor = true; D.varliklar.push(new BaltaMermi(D.aktif.id, gx + p.face * 8, gy + 12, p.face)); },

  /* -------- kapma silahı (3.9) -------- */
  kapmaKullan(D) {
    const p = D.p; if (!p.kapma) return;
    p.kapma.kalan--;
    if (p.kapma.kalan <= 0) {
      const { gx, gy } = this.oyuncuMerkez(D);
      D.ses('kirildi'); D.patla(gx + p.face * 12, gy + 14, 12, [PAL.kabuk[3], PAL.tas[1], PAL.kemik[0]], 2);
      D.soyle([['not', `${(KAPMA[p.kapma.tur] || KAPMA.balta).ad} kırıldı.`]]); p.kapma = null;
    }
  },

  /* -------- araçlar (yuva 1: A, yuva 2: S) -------- */
  araclar(D, G) {
    const d = D.d, p = D.p, Y = d.yuvalar || [];
    D.fenerIster = false;
    for (let i = 0; i < 2; i++) {
      const ad = Y[i]; if (!ad || !d.esya[ad]) continue;
      const bas = i === 0 ? G.arac1 : G.arac2, basili = i === 0 ? G.arac1Basili : G.arac2Basili;
      if (ad === 'fener') { if (bas && !p.olu) { D.fenerAcik = !D.fenerAcik && D.d.yag > 0; D.ses(D.fenerAcik ? 'lantern' : 'tok', 0.5); } if (D.fenerAcik) D.fenerIster = true; continue; }   // sağlamlaştırma 3a: bir bas yanar, bir daha bas söner
      if (!bas || this.s || this.aracAnim || p.durum === 'kac' || p.durum === 'tutun') continue;
      if (ad === 'zincir' && !this.bekleme.zincir) this.zincirAt(D, G);
      else if (ad === 'kuburluk') this.kuburlukAt(D);
      else if (ad === 'testi' && !this.bekleme.testi) this.testiAt(D);
      else if (ad === 'duduk' && !this.bekleme.duduk) this.dudukCal(D);
      else if (ad === 'can' && !this.bekleme.can && typeof Magara === 'object') Magara.canCal(D);
    }
  },
  mermiAt(D, tur) {
    const p = D.p, { gx, gy } = this.oyuncuMerkez(D), M = MERMI[tur] || MERMI.civata;
    D.varliklar.push(new Mermi(tur, D.aktif.id, gx + p.face * 10, gy + 14, p.face * M.hiz, 0));
    if (tur === 'delici') { D.sarsinti = Math.max(D.sarsinti, 3); p.vx = -p.face * 1.2; }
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
    d.barut--; this.dolum = D.aracYuk('kuburluk') ? ARAC_YUK.kuburluk.dolum : ARAC.kuburluk.dolum;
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
    if (vurulan) { const r = vurulan.vurul(ARAC.kuburluk.hasar, { denge: ARAC.kuburluk.denge, yon: p.face, itme: 3.2, tur: 'kuburluk', arka: vurulan.face === p.face, kalkanKir: true, agirlik: 'agir' }); this.vurusSonucu(D, r, { durak: 6, sars: 6, agirlik: 'agir' }, x, y, p.face, null, vurulan); }
  },
  /* Posta Düdüğü: yakındaki sisliler sesi tanır, durup dinler (sersem: Bitir ya da Bağışla). Ses yüksek: başka düşmanlar da duyar. */
  dudukCal(D) {
    const A = ARAC.duduk, { gx, gy } = this.oyuncuMerkez(D); this.bekleme.duduk = A.bekleme;
    D.ses('duduk'); D.gurultu({ gx, gy }, 240); this.efekt.push({ tur: 'halka', gx, gy: gy + 10, r: A.r, t: 20, t0: 20 }); this.aracAnim = { poz: 'atis', kare: 3, hiz: 6, t: 0, silah: 'yok' };
    let n = 0; for (const h of this.hedefler(D)) if (h instanceof Dusman && h.T.aile === 'sisli' && h.T.bagislanir && !h.T.boss && !h.T.mini && h.durum !== 'sersem') { const m = h.merkez();
      if (Math.hypot(m.gx - gx, m.gy - gy - 15) < A.r) { h.durumAyarla('sersem'); h.dt = 220 - A.dinle; h.face = Math.sign(gx - m.gx) || h.face; h.denge = 0; n++; } }
    if (n && typeof Anlati === 'object') Anlati.olay('duduk_sisli');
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
    const isik = !D.fenerYanik && G.yukariBasili && hedef.durum === 'sersem' && hedef.yakin(D, 60) && typeof Dilim === 'object' && Dilim.kayitIsigi(D, hedef);   // Phase 5.1: kayıt fenerinin ışığı
    if (D.fenerYanik && hedef.fenerde(D) || isik) {
      this.bagislaT++; this.bagislaHedef = hedef; if (!isik) D.d.yag = Math.max(0, D.d.yag - 0.12);
      if (this.bagislaT % 12 === 1) D.ses('bagisla');
      if (this.bagislaT >= 90) { this.bagislaT = 0; hedef.bagisla(D); }
    } else this.bagislaT = Math.max(0, this.bagislaT - 2);
    if (p.durum !== 'normal' || p.kilit) return;                              // Bitir yalnız serbestken (tutunma, kaçış, hasar, sahne bozulmasın)
    if (G.vur && !this.s && hedef.yakin(D, 46) && hedef.durum === 'sersem' || G.vur && !this.s && hedef.durum === 'teslim' && hedef.yakin(D, 46)) { p.saldirTampon = 0; this.baslat(D, this.bitirAd(p)); this.s.bitir = hedef; hedef.bitirBekle = true; p.face = Math.sign(hedef.merkez().gx - this.oyuncuMerkez(D).gx) || p.face; }
  },
  /* silah başına Bitir hareketi (2c; ana silahlar 3. bölümde kendi hareketini getirir) */
  bitirAd(p) { if (p.kapma) return 'bitir_balta'; const S = typeof Silah === 'object' && Silah.etkin(p); if (S && S.bitir) return S.bitir; return { eftu: 'bitir_hancer', mete: 'bitir_balyoz', esref: 'bitir_arbalet' }[p.kim] || 'bitir_pala'; },
  bitirVurus(D, S) {
    const h = S.bitir, T = S.T; S.bitir = null; if (!h || !h.canli) return;
    const m = h.merkez(); h.bitirBekle = false; h.bitir(D);
    this.donma = Math.max(this.donma, T.durak); D.sarsinti = Math.max(D.sarsinti, T.sars); this.sesVurus(D, 'kirdi', h.T.yuzey || 'beden', 'agir');
    this.efekt.push({ tur: 'bitir', hareket: T.bitirHareket, gx: m.gx, gy: m.gy, face: D.p.face, t: 26, t0: 26 });
    D.patla(m.gx, m.gy, 16, h.T.aile === 'sisli' ? [PAL.kemik[0], PAL.sis[4], PAL.tas[1]] : [PAL.kemik[0], PAL.kehribar[3], PAL.tas[0]], 1.6);
  },
  /* katmanlı vuruş sesi (2c): yüzey (zırh, ahşap, beden, sis) × ağırlık; Ses yoksa eski tek ses */
  sesVurus(D, r, yuzey, agirlik) {
    if (typeof Ses === 'object' && Ses.vurus && Ses.vurus(yuzey, agirlik, r)) { this.sonSes = { yuzey, agirlik, r }; return; }
    D.ses(r === 'kirdi' ? 'denge' : 'vurus');
  },
  sersemHedef(D) { let en = null, eu = 1e9; for (const h of this.hedefler(D)) if (h.durum === 'sersem' || h.durum === 'teslim') { const u = h.uzaklik(D); if (u < 70 && u < eu) { en = h; eu = u; } } return en; },

  silahEtki(wid, h) { const E = wid && SILAH_ETKI[wid], y = h && h.T && h.T.yuzey; return E && y && E[y] || 1; },
  /* ara sahne, konuşma, seçim ve menüde savaş göstergeleri (seri sayacı) çizilmez */
  sessizAn(D) { return !!(D.yazi || (typeof Sahne === 'object' && Sahne.aktif) || (typeof Secenek === 'object' && Secenek.aktif) || D.harita || D.durdu || D.aracMenu || (typeof Defter === 'object' && Defter.acik)); },
  /* -------- çizim -------- */
  draw(g, D, kx, ky) {
    for (const e of this.efekt) {
      if (e.tur === 'yay') this.yayCiz(g, e, kx, ky, D);
      else if (e.tur === 'karsila') {                      // karşılama: iki kesişen parlak çizgi + genişleyen halka
        const k = 1 - e.t / e.t0, x = Math.round(e.gx - kx), y = Math.round(e.gy - ky), r = 3 + k * 16;
        g.globalAlpha = (1 - k) * Math.max(0.35, D.parlaKat()); g.fillStyle = PAL.kemik[0];
        g.fillRect(x - Math.round(r), y, Math.round(r * 2), 1); g.fillRect(x, y - Math.round(r * 0.8), 1, Math.round(r * 1.6));
        g.strokeStyle = PAL.kehribar[4]; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.stroke(); g.globalAlpha = 1;
      } else if (e.tur === 'kilpayi') {                    // kıl payı: geride kalan soluk silüet çizgileri
        const k = 1 - e.t / e.t0, x = Math.round(e.gx - kx), y = Math.round(e.gy - ky);
        g.globalAlpha = (1 - k) * 0.6; g.fillStyle = PAL.sis[4];
        for (let i = 0; i < 5; i++) g.fillRect(x - e.face * (8 + i * 5 + k * 10), y + 4 + i * 5, 6 - i, 1); g.globalAlpha = 1;
      }
      else if (e.tur === 'sacma') {                        // saçma: namludan açılan birkaç ince çizgi, kısa sürede söner
        const k = 1 - e.t / e.t0, n = e.tek ? 1 : 6; g.globalAlpha = (1 - k) * Math.max(0.4, D.parlaKat());
        for (let i = 0; i < n; i++) { const a = (n === 1 ? 0 : (i / (n - 1) - 0.5) * 2 * e.koni), bx = e.dx || 0, by = e.dy || 0, ux = bx * Math.cos(a) - by * Math.sin(a), uy = bx * Math.sin(a) + by * Math.cos(a);
          for (let j = 4; j < e.menzil * (0.5 + 0.5 * k); j += 3) { if ((i + j) % 2) continue; g.fillStyle = j < 20 ? PAL.kehribar[4] : PAL.kemik[0]; g.fillRect(Math.round(e.gx + ux * j - kx), Math.round(e.gy + uy * j - ky), 1, 1); } }
        g.globalAlpha = 1;
      }
      else if (e.tur === 'bitir') {                        // Bitir: harekete göre tek çizgi (yatay, tepeden, çift, nişan) ve yavaşça sönen sis halkası
        const k = 1 - e.t / e.t0, x = Math.round(e.gx - kx), y = Math.round(e.gy - ky), a = (1 - k) * Math.max(0.4, D.parlaKat()), L = 10 + k * 26;
        g.globalAlpha = a; g.fillStyle = PAL.kemik[0];
        if (e.hareket === 'tepe') g.fillRect(x, y - Math.round(L), 1, Math.round(L * 1.6));
        else if (e.hareket === 'cift') { for (let i = -1; i <= 1; i += 2) for (let j = 0; j < L; j++) g.fillRect(x + Math.round(j * e.face * 0.9) - Math.round(L / 2) * e.face, y + i * 3 + Math.round(j * 0.3 * i), 1, 1); }
        else if (e.hareket === 'nisan') { g.fillRect(x - 6, y, 13, 1); g.fillRect(x, y - 6, 1, 13); }
        else g.fillRect(x - Math.round(L), y, Math.round(L * 2), 1);
        g.globalAlpha = a * 0.5; g.strokeStyle = PAL.sis[4]; g.beginPath(); g.arc(x, y, 6 + k * 18, 0, 7); g.stroke(); g.globalAlpha = 1;
      }
      else if (e.tur === 'parla') { if (!D.parlaKat()) continue; g.fillStyle = PAL.kemik[0]; g.globalAlpha = e.t / 4 * D.parlaKat(); g.fillRect(Math.round(e.gx - kx) - 3, Math.round(e.gy - ky) - 3, 7, 7); g.globalAlpha = 1; }
      else if (e.tur === 'atis') {
        const y = Math.round(e.gy - ky); g.globalAlpha = e.t / 6;
        g.fillStyle = PAL.kehribar[4]; g.fillRect(Math.round(Math.min(e.gx, e.x1) - kx), y, Math.round(Math.abs(e.x1 - e.gx)), 1);
        g.fillStyle = PAL.kehribar[3]; g.fillRect(Math.round(e.gx - kx) - 3, y - 3, 7, 7); g.globalAlpha = 1;
      } else if (e.tur === 'kritik') {
        const k = 1 - e.t / e.t0, x = Math.round(e.gx - kx), y = Math.round(e.gy - ky), r = 4 + k * (e.yazi === 'suikast' ? 14 : 9);
        g.globalAlpha = 1 - k; g.fillStyle = PAL.kemik[0];
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.fillRect(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r), i % 2 ? 1 : 2, 1); }
        g.fillRect(x - Math.round(r), y, Math.round(r * 2), 1);
        if (e.yazi === 'suikast') text(g, 'suikast', x, y - 14 - Math.round(k * 6), 8, PAL.kemik[0], 'center', 700);
        g.globalAlpha = 1;
      } else if (e.tur === 'halka') {
        const k = 1 - e.t / e.t0, r = e.r * (0.3 + k * 0.7); g.strokeStyle = k < 0.5 ? PAL.kehribar[4] : PAL.kehribar[2]; g.globalAlpha = 1 - k; g.lineWidth = 2;
        g.beginPath(); g.arc(Math.round(e.gx - kx), Math.round(e.gy - ky), r, 0, 7); g.stroke(); g.globalAlpha = 1;
      }
    }
    // şarj parıltısı
    const p = D.p;
    if (this.seri >= 3 && this.seriT != null && D.t >= this.seriT && D.t - this.seriT < TEPKI.havaKombo.seriPencere && !this.sessizAn(D)) { const { gx, gy } = this.oyuncuMerkez(D); text(g, '×' + this.seri, Math.round(gx - kx), Math.round(gy - ky) - 10, 8, this.seri >= 6 ? PAL.kehribar[4] : PAL.kemik[0], 'center', 700); }   // vuruş serisi
    if (this.karsiT > 0 && (D.t >> 2) % 2) { const { gx, gy } = this.oyuncuMerkez(D); g.fillStyle = PAL.kehribar[4]; g.fillRect(Math.round(gx - kx) - 1, Math.round(gy - ky) - 4, 3, 1); }   // karşı vuruş hazır
    if (this.sarj > 10 && !this.s) { const { gx, gy } = this.oyuncuMerkez(D), dolu = this.sarj >= this.sarjSure(p.kim); if (dolu ? (D.t >> 1) % 2 : (D.t >> 3) % 2) { g.fillStyle = dolu ? PAL.kehribar[4] : PAL.kehribar[2]; g.fillRect(Math.round(gx - kx - p.face * 9), Math.round(gy - ky + 20), 2, 2); } }
  },
  /* kesik izi (sağlamlaştırma 1a + 2.1): silahın yolunu izleyen dolgun hilal. Vuruşun ilk etkin karesinde doğar ve en parlak o andadır;
     ön ucu silahın etkin kareleri boyunca yay boyunca ilerler (silahın hareketi), kuyruğu arkadan kapanır, sonra söner. Oyuncuyla birlikte yürür.
     Silaha özgü: kalınlık, açı, renk ve uçtaki parçacık (kazma kıvılcımı, meşale közü, balyoz tozu). Ölçüler IZ_STIL'de. */
  izEkle(D, ad, face, kombo) {
    const T = SALDIRI[ad] || {}, akt = Math.max(2, Math.min(10, T.akt || 4)), son = 9;
    const { gx, gy } = this.oyuncuMerkez(D);
    this.efekt.push({ tur: 'yay', ad, t: akt + son, t0: akt + son, akt, face, kombo, dx: 0, dy: 0, gx, gy });
  },
  izStil(ad) {
    const T = SALDIRI[ad] || {}, w = T.silah || (ad === 'hancer' || ad.startsWith('bitir_hancer') ? 'hancer' : ad === 'balyoz' || ad === 'hucum' ? 'balyoz' : 'pala');
    return IZ_STIL[w] || IZ_STIL.pala;
  },
  yayCiz(g, e, kx, ky, D) {
    // oyuncuya bağlı: saldırı sürerken izin merkezi oyuncuyla yürür (silahın hareketini izler)
    if (D && D.p && !D.p.olu) { const m = this.oyuncuMerkez(D); if (Math.abs(m.gx - e.gx) < 40 && Math.abs(m.gy - e.gy) < 40) { e.gx = m.gx; e.gy = m.gy; } }
    const yas = e.t0 - e.t, f = e.face, cx = e.gx - kx, cy = e.gy - ky, St = this.izStil(e.ad);
    const parlak = yas <= e.akt ? 1 : Math.max(0, 1 - (yas - e.akt) / (e.t0 - e.akt));   // vuruş anında tam, sonra söner
    if (parlak <= 0.02) return;
    if ((e.ad.startsWith('mizrak') && e.ad !== 'mizrak3' && e.ad !== 'mizrakYukari') || e.ad === 'kapmaMizrak' || e.ad === 'bitir_mizrak' || e.ad === 'zipkin1' || e.ad === 'zipkinHava') {          // mızrak: düz, kalın, uca doğru incelen bir şerit
      const T = SALDIRI[e.ad] || SALDIRI.mizrak1, [a, b, y0, y1] = T.kutu || [14, 60, 4, 14], yy = cy + (y0 + y1) / 2, capraz = T.capraz ? 0.55 : 0;
      const ileri = Math.min(1, (yas + 1) / e.akt), uc = a + (b - a) * (0.55 + 0.45 * ileri), kuyruk = a + (b - a) * Math.min(0.85, Math.max(0, (yas - e.akt) / 6) * 0.85);
      g.globalAlpha = parlak;
      for (let i = Math.round(kuyruk); i < uc; i++) {
        const u = (i - a) / (b - a), x = Math.round(cx + f * i), y = Math.round(yy + (i - a) * capraz), k = u > 0.82 ? 1 : u > 0.5 ? 2 : 3;
        g.fillStyle = St.renk[2]; g.fillRect(x, y - (k > 1 ? 1 : 0), 1, k);
        g.fillStyle = u > 0.82 ? St.renk[0] : St.renk[1]; g.fillRect(x, y, 1, 1);
      }
      g.globalAlpha = 1; return;
    }
    const Y = IZ_YAY[e.ad] || (e.ad.startsWith('bitir_') ? null : IZ_YAY.yan);
    if (!Y) return;
    const [ox, oy, a0, a1, R] = Y, ters = e.kombo ? -1 : 1, aci = (a1 - a0) * Math.PI / 180, bas = a0 * Math.PI / 180;
    const ilerleme = Math.min(1, (yas + 1) / e.akt), ease = 1 - (1 - ilerleme) * (1 - ilerleme);
    const on = ease, kuyruk = Math.max(0, on - St.boy) + (yas > e.akt ? (on - Math.max(0, on - St.boy)) * Math.min(1, (yas - e.akt) / (e.t0 - e.akt)) : 0);
    if (on - kuyruk < 0.01) return;
    const adim = 0.7 / R, K = St.kalin, n = Math.ceil(aci * (on - kuyruk) / adim);
    g.globalAlpha = parlak;
    for (let i = 0; i <= n; i++) {
      const u = kuyruk + (on - kuyruk) * (i / Math.max(1, n)), uu = (u - kuyruk) / Math.max(0.001, on - kuyruk);   // uu: 0 kuyruk → 1 ön uç
      const a = ters > 0 ? bas + aci * u : bas + aci * (1 - u), kal = Math.max(1, Math.round(K * (0.25 + 0.75 * Math.sqrt(uu))));
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let w = 0; w < kal; w++) {
        const rr = R - w, x = Math.round(cx + f * (ox + ca * rr)), y = Math.round(cy + oy + sa * rr);
        g.fillStyle = w === 0 ? St.renk[0] : w < kal * 0.6 ? St.renk[1] : St.renk[2]; g.fillRect(x, y, 1, 1);
      }
    }
    // ön uçta silaha özgü parçacık (kazma kıvılcımı, meşale közü, balyoz tozu)
    if (St.uc && yas <= e.akt + 2) {
      const a = ters > 0 ? bas + aci * on : bas + aci * (1 - on), x = cx + f * (ox + Math.cos(a) * R), y = cy + oy + Math.sin(a) * R;
      g.fillStyle = St.uc; for (let i = 0; i < 3; i++) g.fillRect(Math.round(x + f * (((e.t * 7 + i * 5) % 7) - 3)), Math.round(y + ((e.t * 3 + i * 4) % 6) - 3), 1, 1);
    }
    g.globalAlpha = 1;
  },
};

/* ---------------- mermiler ve atılanlar (varlık) ---------------- */
class Mermi {
  constructor(tur, oda, gx, gy, vx, vy) { Object.assign(this, { tur, oda, gx, gy, vx, vy, t: 0, M: MERMI[tur] || MERMI.civata, vurulan: new Set() }); }
  update(D) {
    const M = this.M;
    this.t++; this.gx += this.vx; this.gy += this.vy;
    const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS));
    if (!R || this.t > M.omur || R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y)) { this.sil = true; D.patla(this.gx, this.gy, 4, [PAL.kabuk[3], PAL.tas[1]], 1); return; }
    for (const h of Savas.hedefler(D)) { const k = h.kutu(D); if (this.vurulan.has(h) || !(this.gx >= k.x0 && this.gx <= k.x1 && this.gy >= k.y0 && this.gy <= k.y1)) continue;
      this.vurulan.add(h);
      const yon = Math.sign(this.vx), zayif = ACIK_DURUM.has(h.durum) ? HIS_AYAR.esref.zayifCarpan : 1;      // Eşref zayıf noktayı görür: açıktaki düşmana iki kat
      const r = h.vurul(M.hasar * zayif, { denge: M.denge * zayif, yon, itme: M.itme, tur: this.tur, arka: h.face === yon, kalkanKir: M.kalkanKir, agirlik: M.agirlik });
      Savas.vurusSonucu(D, r, { durak: this.tur === 'delici' ? 5 : 3, sars: this.tur === 'delici' ? 5 : 2, agirlik: M.agirlik }, this.gx, this.gy, yon, zayif > 1 && r !== 'blok' ? 'kritik' : null, h);
      if (r === 'blok' || this.vurulan.size >= (M.deler || 1)) { this.sil = true; return; }
    }
  }
  draw(g, D, kx, ky) {
    const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky), u = this.tur === 'delici' ? 10 : 7;
    g.fillStyle = this.tur === 'delici' ? PAL.kehribar[3] : PAL.kabuk[4]; g.fillRect(this.vx > 0 ? x - u + 3 : x - 3, y, u, 1);
    g.fillStyle = PAL.kemik[0]; g.fillRect(x + (this.vx > 0 ? 3 : -4), y, 1, 1);
    if (this.tur === 'delici') { g.globalAlpha = 0.5; g.fillRect(this.vx > 0 ? x - 18 : x + 4, y, 14, 1); g.globalAlpha = 1; }
  }
}
/* Balta/Fırlat (çatallı yükseltme): ileri döner, menzil sonunda ya da duvarda geri döner; her yönde her düşmanı bir kez keser, sarmaşığı keser */
class BaltaMermi {
  constructor(oda, gx, gy, face) { Object.assign(this, { oda, gx, gy, face, t: 0, don: false, vurulan: new Set(), gx0: gx }); }
  update(D) {
    this.t++; const { gx: px, gy: py } = Savas.oyuncuMerkez(D);
    if (!this.don) { this.gx += this.face * 6; const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS));
      if (Math.abs(this.gx - this.gx0) > 120 || !R || R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y)) { this.don = true; this.vurulan.clear(); } }
    else { const dx = px - this.gx, dy = py + 12 - this.gy, u = Math.hypot(dx, dy); if (u < 10 || this.t > 200) { this.sil = true; Savas.baltaUcuyor = false; D.ses('kanca'); return; } this.gx += dx / u * 7; this.gy += dy / u * 7; }
    const K = { x0: this.gx - 8, x1: this.gx + 8, y0: this.gy - 8, y1: this.gy + 8 };
    for (const h of Savas.hedefler(D)) { if (this.vurulan.has(h)) continue; const k = h.kutu(D); if (!Savas.kutuKes(K, k)) continue; this.vurulan.add(h);
      const yon = this.don ? -this.face : this.face, r = h.vurul(2, { denge: 3, yon, itme: 2.2, tur: 'baltaFirlat', arka: h.face === yon, gardKir: 2, agirlik: 'orta' });
      Savas.vurusSonucu(D, r, { durak: 3, sars: 3, agirlik: 'orta' }, this.gx, this.gy, yon, null, h); if (r === 'blok') { this.don = true; this.vurulan.clear(); } }
    D.sarmasikKes(K);
    if (this.t % 6 === 0) D.ses('firlat', 0.5);
  }
  draw(g, D, kx, ky) {
    const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky), a = this.t * 0.6, ca = Math.cos(a), sa = Math.sin(a);
    g.fillStyle = PAL.kabuk[3]; for (let i = -5; i <= 5; i++) g.fillRect(x + Math.round(ca * i), y + Math.round(sa * i), 1, 1);
    g.fillStyle = PAL.kemik[0]; for (let j = 0; j < 4; j++) for (let i = 3; i <= 6; i++) g.fillRect(x + Math.round(ca * i - sa * (j - 1)), y + Math.round(sa * i + ca * (j - 1)), 1, 1);
  }
}
/* Eşref'in kapanı (yerde C): üstüne basan düşman sabitlenir (HIS_AYAR.esref.kapanSure); sabitlenen düşman açıktadır (kalkan tutmaz). */
class Kapan {
  constructor(oda, gx, gy) { Object.assign(this, { oda, gx, gy, t: 0 }); }
  update(D) {
    this.t++;
    if (this.t < 20) return;                                          // kurulma
    for (const h of Savas.hedefler(D)) {
      if (!h.tuzaga || h.durum === 'gizli' || !h.onGround) continue;
      const k = h.kutu(D);
      if (this.gx > k.x0 - 6 && this.gx < k.x1 + 6 && Math.abs(k.y1 - this.gy) < 8) { h.tuzaga(D, HIS_AYAR.esref.kapanSure); this.sil = true; D.ses('kirildi'); D.patla(this.gx, this.gy - 3, 8, [PAL.tas[1], PAL.kemik[0]], 1.4); return; }
    }
  }
  draw(g, D, kx, ky) {
    const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky), acik = this.t < 20 ? 1 : 0;
    g.fillStyle = PAL.gece[0]; g.fillRect(x - 5, y - 2, 11, 2);
    g.fillStyle = PAL.tas[1]; for (let i = -4; i <= 4; i += 2) g.fillRect(x + i, y - 3 - acik, 1, 2);
    if ((D.t >> 4) % 3 === 0) { g.fillStyle = PAL.kehribar[3]; g.fillRect(x, y - 4, 1, 1); }
  }
}
/* Çeki Zinciri: ileri (ya da ↑ basılıysa çapraz yukarı) fırlar. Kanca halkasına (H) takılırsa lideri çeker; düşmana değerse vurur,
   kalkanlıyı kalkanından eder. Duvara değerse geri döner. */
class Zincir {
  constructor(oda, gx, gy, face, yukari) { Object.assign(this, { oda, x0: gx, y0: gy, gx, gy, face, vx: face * (yukari ? 5 : 7), vy: yukari ? -5 : 0, t: 0, durum: 'git', menzil: Dunya.aracYuk('zincir') ? ARAC_YUK.zincir.menzil : 120 }); }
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
        const r = h.vurul(1, { denge: 2, yon: this.face, itme: -2.4, tur: 'zincir', kalkanCek: true, arka: false, agirlik: 'hafif' }); Savas.vurusSonucu(D, r === 'blok' ? 'vurdu' : r, { durak: 3, sars: 2, agirlik: 'hafif' }, this.gx, this.gy, this.face, null, h); this.durum = 'don'; break; } }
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
    this.sil = true; const r = D.aracYuk('testi') ? ARAC_YUK.testi.r : 38;
    D.ses('patlama'); D.gurultu({ gx: this.gx, gy: this.gy }, 220); D.sarsinti = Math.max(D.sarsinti, 12); Savas.donma = Math.max(Savas.donma, 4);
    Savas.efekt.push({ tur: 'halka', gx: this.gx, gy: this.gy, r, t: 14, t0: 14 });
    D.patla(this.gx, this.gy, 26, [PAL.kehribar[4], PAL.kehribar[3], PAL.kehribar[2], PAL.tas[0]], 3);
    for (let i = 0; i < 10; i++) D.parca.push({ x: this.gx + (Math.random() - 0.5) * 20, y: this.gy - Math.random() * 10, vx: (Math.random() - 0.5) * 0.6, vy: -0.3 - Math.random() * 0.4, life: 60 + Math.random() * 40 | 0, c: PAL.tas[i % 2], g: -0.004 });
    for (const h of Savas.hedefler(D)) { const k = h.kutu(D), hx = (k.x0 + k.x1) / 2, hy = (k.y0 + k.y1) / 2; if (Math.hypot(hx - this.gx, hy - this.gy) < r + 10) h.vurul(ARAC.testi.hasar, { denge: ARAC.testi.denge, yon: Math.sign(hx - this.gx) || 1, itme: 3.4, tur: 'testi', kalkanKir: true, arka: true, agirlik: 'agir' }); }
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
/* yerdeki eşya: kapma silahı (balta) ↑ ile alınır; ardıç tanesi (iyileşme) değince alınır (can doluysa yerde bekler) */
class YerEsya {
  constructor(tur, oda, x, y) { Object.assign(this, { tur, oda, x, y, vy: -2, w: 10, h: 6, t: 0, onGround: false, vx: 0 }); }
  update(D) {
    this.t++; if (!this.onGround) { this.vy = Math.min(5, this.vy + GRAV); moveBody(this, D.odalar[this.oda], false); }
    if (this.tur === 'tane') { if (this.t > 20 && this.yakin(D) && D.p.can < D.p.canMax && !D.p.olu) { D.iyiles(HIS_AYAR.iyilesme.taneCan, 'tane'); this.sil = true; } if (this.t > HIS_AYAR.iyilesme.taneOmur) this.sil = true; }
    else if (this.t > 60 * 60 && !this.kalici) this.sil = true;
  }
  yakin(D) { const R = D.odalar[this.oda], p = D.p, o = D.aktif; return Math.abs(R.x * TS + this.x + 5 - (o.x * TS + p.x + 5)) < 18 && Math.abs(R.y * TS + this.y - (o.y * TS + p.y + 24)) < 20; }
  draw(g, D, kx, ky) {
    const R = D.odalar[this.oda], x = Math.round(R.x * TS + this.x - kx), y = Math.round(R.y * TS + this.y - ky);
    if (this.tur === 'tane') {                                       // ardıç tanesi: üç koyu mavi-yeşil tane, kehribar parıltı
      if (this.t > HIS_AYAR.iyilesme.taneOmur - 180 && (this.t >> 3) % 2) return;
      g.fillStyle = PAL.gece[0]; g.fillRect(x + 2, y + 2, 7, 4); g.fillStyle = PAL.yaprak[3]; g.fillRect(x + 3, y + 3, 2, 2); g.fillRect(x + 6, y + 3, 2, 2); g.fillRect(x + 4, y + 1, 2, 2);
      g.fillStyle = PAL.kemik[0]; g.fillRect(x + 4, y + 1, 1, 1);
      if ((D.t >> 3) % 4 === 0) { g.fillStyle = PAL.kehribar[4]; g.fillRect(x + 5, y - 3, 1, 1); }
      return;
    }
    if (this.tur === 'mizrak') { g.fillStyle = PAL.gece[0]; g.fillRect(x - 6, y + 3, 24, 3); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 5, y + 4, 19, 1); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 14, y + 3, 4, 2); }
    if (this.tur === 'mesale') { g.fillStyle = PAL.kabuk[2]; g.fillRect(x + 2, y - 2, 2, 9); g.fillStyle = PAL.kabuk[1]; g.fillRect(x + 1, y - 4, 4, 3); g.fillStyle = (D.t >> 2) % 2 ? PAL.kehribar[4] : PAL.kehribar[3]; g.fillRect(x + 2, y - 7, 2, 3); g.fillStyle = PAL.tehlike[2]; g.fillRect(x + 2, y - 8, 1, 1); }
    if (this.tur === 'kazma') { g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y + 3, 11, 1); g.fillStyle = PAL.tas[1]; for (let k = -3; k <= 3; k++) g.fillRect(x + 10 + Math.abs(k) * 0, y + 3 + k, 1, 1); }
    if (this.tur === 'kurek') { g.fillStyle = PAL.gece[0]; g.fillRect(x - 6, y + 3, 24, 3); g.fillStyle = PAL.kabuk[4]; g.fillRect(x - 5, y + 4, 16, 1); g.fillStyle = PAL.kabuk[3]; g.fillRect(x + 10, y + 2, 7, 4); }
    if (this.tur === 'balta') { g.fillStyle = PAL.gece[0]; g.fillRect(x - 1, y + 2, 13, 4); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y + 3, 11, 1); g.fillStyle = PAL.tas[1]; g.fillRect(x + 8, y, 3, 5); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 10, y, 1, 5); }
    if ((D.t >> 4) % 2) { g.fillStyle = PAL.kehribar[3]; g.fillRect(x + 5, y - 4, 1, 1); }
  }
}
