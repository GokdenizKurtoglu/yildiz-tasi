'use strict';
/* Yıldız Taşı: Phase 5.3 Fener Burnu + Batık Köy, mantık (veri js/dunya/fener_veri.js; üreteç tools/fener_oda.py). WORLD > 3 (bölge 3), NARRATIVE > 3.6 (3. perde).
   - Giriş: 2. perde bitince Mert'in kamyoneti (köy meydanı) seni Tuz Yolu'na indirir; dönüş aynı kamyonetle. İlk girişte 3. perde başlar (perde başı baskıları).
   - Gelgit: su seviyesi yolları açar ve kapar. Alçakken kumsal ve iskelenin altı yürünür; yüksekken su seni yüksek çıkıntılara taşır, alçak yollar su altında kalır.
     Döngü dünya durumunda (state.gelgit, kare); yalnız bölgedeyken ilerler. Gelgit dönerken uzakta bir çan. Gelgit Tablosu (bilgi aracı) dönüşe kalan süreyi gösterir.
   - Su: içinde yüzersin (Z kulaç, Z basılı yükselir); başın su altındayken nefes azalır, biterse boğulma (1 can, son güvenli yer).
     Dalgıç Feneri nefesi uzatır ve suyun altını aydınlatır (WORLD > 4.2: su altı geçitleri).
   - Fırtına: yağmur, şimşek (bir an her şey görünür), uzakta fenerin dönen huzmesi (işaret yapısı).
   Sayılar FENER_AYAR'da (bölgeye özgü oynanış). */
const FENER_AYAR = {
  gelgit: { alcak: 1080, yukselis: 240, yuksek: 1080, inis: 240 }, carkSure: 5400,
  nefes: 240, dalgicNefes: 900, bogulmaAra: 50,
  yuzme: { kaldirma: 0.27, batma: 0.7, cikis: -2.4, kulac: 2.3, yuksel: 0.16, surtunme: 0.9, yatay: 0.72, yuzeyPay: 6, ziplaCik: 0.92 },
  simsek: { ara: [420, 900], sure: 14 },
  karanlikSu: 0.1,
};
Object.assign(PAL, { deniz: ['#0b131c', '#142230', '#1f3447', '#35556b', '#6f97a6'], tuz: ['#9fa9a2', '#d9dccf'] });
for (const k of ['deniz', 'tuz']) for (const h of PAL[k]) RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
ARAC.dalgic = { ad: 'Dalgıç Feneri', kisa: 'Dalgıç', tur: 'pasif' };

/* köy meydanında kamyonetin yanına yolculuk noktası (2. perde bitince) */
{ const H = ORMAN.odalar.koy_meydan.harita; H[10] = H[10].slice(0, 37) + 'y' + H[10].slice(38); }

const Fener = {
  /* ---------------- gelgit ---------------- */
  periyot() { const G = FENER_AYAR.gelgit; return G.alcak + G.yukselis + G.yuksek + G.inis; },
  gelgitK(D) {
    const G = FENER_AYAR.gelgit, t = ((D.d.state.gelgit || 0) % this.periyot());
    if (t < G.alcak) return 0;
    if (t < G.alcak + G.yukselis) { const k = (t - G.alcak) / G.yukselis; return k * k * (3 - 2 * k); }
    if (t < G.alcak + G.yukselis + G.yuksek) return 1;
    const k = (t - G.alcak - G.yukselis - G.yuksek) / G.inis; return 1 - k * k * (3 - 2 * k);
  },
  /* dönüşe kalan kare ve şimdiki yön ('alcak' | 'yukseliyor' | 'yuksek' | 'iniyor') */
  gelgitDurum(D) {
    const G = FENER_AYAR.gelgit, t = ((D.d.state.gelgit || 0) % this.periyot()), s = [G.alcak, G.yukselis, G.yuksek, G.inis], ad = ['alcak', 'yukseliyor', 'yuksek', 'iniyor'];
    let a = 0; for (let i = 0; i < 4; i++) { if (t < a + s[i]) return { ad: ad[i], kalan: a + s[i] - t + (i % 2 ? 0 : D.d.state.gelgitTut || 0) }; a += s[i]; }
    return { ad: 'alcak', kalan: 0 };
  },
  /* Gelgit Kulesi'nin çarkı: suyu hemen öbür yöne çevirir, sonra 'carkSure' kare o yükseklikte tutar (S-30). Su dönerken çark direnir. */
  carkCevir(D) {
    const G = FENER_AYAR.gelgit, ad = this.gelgitDurum(D).ad, st = D.d.state; if (ad === 'yukseliyor' || ad === 'iniyor') return false;
    st.gelgit = ad === 'alcak' ? G.alcak : G.alcak + G.yukselis + G.yuksek; st.gelgitTut = FENER_AYAR.carkSure; D.sarsinti = Math.max(D.sarsinti || 0, 6); D.ses('tok'); D.ses('can', 0.4); Anlati.olay('gelgit_cark'); D.kaydet(); return true;
  },
  /* odanın su yüzeyi (oda içi piksel; su yoksa null). ozel: boss gibi kendi seviyesini yöneten odalar */
  ozel: {},
  yuzey(D, R) {
    if (!R.su) return null;
    if (this.ozel[R.id] != null) return this.ozel[R.id] * TS;
    const k = this.gelgitK(D); return (R.su[0] + (R.su[1] - R.su[0]) * k) * TS;
  },
  suIcinde(D, R, x, y) { const s = this.yuzey(D, R); if (s == null || y < s) return false; return !R.su[2] && R.su[2] !== 0 ? true : x >= R.su[2] * TS && x < R.su[3] * TS; },

  /* ---------------- yüzme (Lider.update içinden; true: bu kare suda hareket etti) ---------------- */
  yuz(D, p, R, g, dir) {
    const A = FENER_AYAR.yuzme, s = this.yuzey(D, R), mx = p.x + p.w / 2, govde = p.y + p.h * 0.55;
    if (s == null || !this.suIcinde(D, R, mx, govde)) { p.suda = false; return false; }
    if (!p.suda) { p.suda = true; D.ses && D.ses('stomp', 0.35); D.patla && D.patla(R.x * TS + mx, R.y * TS + s, 8, [PAL.deniz[4], PAL.tuz[1]], 1.3); }
    if (dir) p.face = dir;
    const hedef = dir * p.H.yer * A.yatay; p.vx += (hedef - p.vx) * 0.12;
    const yuzeyde = govde - s < A.yuzeyPay + 8;
    if (p.jbuf) { p.jbuf = 0; if (yuzeyde) { p.vy = -p.H.ziplama * A.ziplaCik; D.ses && D.ses('jump'); } else { p.vy = Math.max(-3, p.vy - A.kulac); D.ses && D.ses('kac', 0.4); } }
    p.vy += GRAV - A.kaldirma * (yuzeyde ? 1.6 : 1) - (g.ziplaBasili ? A.yuksel : 0) + (g.asagi ? 0.12 : 0);
    if (yuzeyde && !g.asagi && p.vy > 0) p.vy *= 0.6;                   // yüzeyde süzülür
    p.vy = Math.max(-3.4, Math.min(A.batma, p.vy)) * A.surtunme + (p.vy > 0 ? 0.03 : 0);
    p.canDouble = true; p.havaKac = true; p.glideT = 0; p.coyote = yuzeyde ? 4 : 0;
    moveBody(p, R, false);
    if (p.onGround) p.guvenli && 0;
    if (p.durum === 'normal') { p.poz = 'zipla'; p.kare = (p.anim >> 4) % 2; }
    return true;
  },
  basSuda(D) { const p = D.p, R = D.aktif; return this.suIcinde(D, R, p.x + p.w / 2, p.y + 4); },
  nefesMax(D) { return D.d.esya.dalgic ? FENER_AYAR.dalgicNefes : FENER_AYAR.nefes; },

  /* ---------------- her kare ---------------- */
  adim(D, G) {
    const o = D.aktif, p = D.p;
    if (typeof EftuKulube === 'object') EftuKulube.adim(D);
    if (typeof FenerHikaye === 'object') FenerHikaye.adim(D, G);
    if (typeof MeteIhanet === 'object') MeteIhanet.adim(D);
    if (typeof FenerGorev === 'object') FenerGorev.adim(D);
    if (typeof MuhtarSon === 'object') MuhtarSon.adim(D);
    if (typeof Kovala === 'object') Kovala.adim(D);
    if (typeof Aclik === 'object') Aclik.adim(D);
    if (!o.fener) { p.suda = false; return; }
    this.magaraSuyu(D);
    const st = D.d.state, once = this.gelgitDurum(D).ad;
    if (st.gelgitTut > 0 && ['alcak', 'yuksek'].includes(once)) st.gelgitTut--; else st.gelgit = (st.gelgit || 0) + 1;       // Gelgit Kulesi'nin çarkı suyu bir süre tutar
    const simdi = this.gelgitDurum(D).ad;
    if (once !== simdi && (simdi === 'yukseliyor' || simdi === 'iniyor')) { D.ses('can', 0.25); Anlati.olay('gelgit_dondu'); if (D.d.esya.gelgit && !Sahne.aktif) D.ipucu && D.ipucu(simdi === 'yukseliyor' ? 'Gelgit yükseliyor.' : 'Gelgit çekiliyor.'); }
    // nefes
    if (p.olu) { p.nefes = this.nefesMax(D); return; }
    if (this.basSuda(D)) {
      p.nefes = (p.nefes == null ? this.nefesMax(D) : p.nefes) - 1;
      if (p.nefes <= 0) { p.nefes = this.nefesMax(D); Anlati.olay('bogulma'); D.olum('tuzak'); }
    } else if (p.nefes != null) p.nefes = Math.min(this.nefesMax(D), p.nefes + 4);
    // şimşek
    if (o.firtina) { this.simsekT = (this.simsekT || 0) - 1; if (this.simsekT <= 0) { const [a, b] = FENER_AYAR.simsek.ara; this.simsekT = a + Math.floor(Math.random() * (b - a)); this.parlak = FENER_AYAR.simsek.sure; this.simsekX = Math.random(); this.gokGurle = 20 + Math.floor(Math.random() * 30); }
      if (this.parlak > 0) this.parlak--; if (this.gokGurle > 0 && --this.gokGurle === 0) D.ses('patlama', 0.35); }
    else this.parlak = 0;
  },
  /* Deniz Mağarası: Gelgit Yengeci yaşadıkça ağzı tıkalıdır, su bilekte kalır (dövüş karada olur; yarı canda biraz yükselir). Ölünce deniz içeri döner, gelgit raftaki dalgıca ulaştırır */
  kilitli(id) { return typeof MuhtarSon === 'object' && MuhtarSon.kilitli(id) || id === 'fener_magara' && Dunya.varliklar.some(v => v.tur === 'yengec' && v.canli && v.fark === 2 && !v.donuk) && !Dunya.p.olu; },
  magaraSuyu(D) {
    const Y = D.varliklar.find(v => v.tur === 'yengec' && v.canli); if (D.aktif.id !== 'fener_magara' && !Y) return;
    if (Y) this.ozel.fener_magara = Y.suYuksel ? Math.max(12.15, (this.ozel.fener_magara || 12.4) - 0.004) : 12.4;
    else if (this.ozel.fener_magara != null) { const hedef = 12.4 + (4.2 - 12.4) * this.gelgitK(D), s = this.ozel.fener_magara; if (Math.abs(hedef - s) < 0.05) delete this.ozel.fener_magara; else this.ozel.fener_magara = s + Math.sign(hedef - s) * 0.03; }
  },
  /* 3. perde: bölgeye ilk giriş */
  odayaGir(D, oda) {
    if (typeof MuhtarSon === 'object') MuhtarSon.odayaGir(D, oda);
    if (!oda.fener) return;
    const h = Anlati.h;
    if (!Anlati.oldu('perde3_basladi')) {
      Anlati.olay('perde3_basladi'); h.perde = Math.max(h.perde, 3);
      if (typeof Ihanet === 'object' && !Anlati.oldu('perde_3')) Ihanet.perdeBasla(3);
      D.afis = { ust: 'Üçüncü Perde', ad: 'Fener Burnu', t: 150 }; D.kaydet();
    }
    if (typeof FenerKanca === 'object') FenerKanca.odayaGir(D, oda);
    if (oda.bolgeAdi === 'Batık Köy' && !Anlati.oldu('batik_goruldu')) { Anlati.olay('batik_goruldu'); D.afis = { ust: 'Fener Burnu', ad: 'Batık Köy', t: 120 }; }
  },
  /* ---------------- yolculuk (kamyonet) ---------------- */
  yolculukAcik() { return Anlati.oldu('perde2_koy') || Anlati.oldu('perde3_basladi'); },
  sur(D, hedef) {
    const R = D.odalar[hedef === 'fener' ? 'fener_yol' : 'koy_meydan'], [tx, ty] = hedef === 'fener' ? [38, 12] : [34, 10];
    D.solma = 40; D.yerlestir(R, tx * TS, ty * TS + TS - D.p.h); D.odayaGir(R); D.ses('kac');
    if (hedef !== 'fener' && Anlati.oldu('perde3_donus') && !Anlati.oldu('perde3_koy')) return;                          // 3. perdenin sonu: köye dönüş sahnesi (js/dunya/aclik.js)
    D.soyle([['not', hedef === 'fener' ? 'Mert\'in kamyoneti tuzlu yolda öksürerek durdu. Mert motoru kapatmadı: "Gelgite dikkat. Burada su yalan söylemez ama acele de etmez."' : 'Kamyonet köyün meydanına girdi. Kimse karşılamaya çıkmadı.']]);
  },
  istem(D, o, n) {
    if (n.tip === 'y') return !this.yolculukAcik() ? null : o.fener ? 'kamyonet: köye dön' : 'kamyonet: Fener Burnu\'na';
    if (n.tip === 'n') return Arena.kilitli('fener_burun') || Anlati.oldu('secim:son_nobet') ? null : Arena.bitti('fener_burun') ? 'taşların arkasını oku' : 'nöbet fenerini yak';
    if (n.tip === 'g') return D.d.esya.gelgit ? null : 'gelgit tablosunu al';
    if (n.tip === 'c') { const a = this.gelgitDurum(D).ad; return a === 'alcak' ? 'çarkı çevir: suyu yükselt' : a === 'yuksek' ? 'çarkı çevir: suyu indir' : 'çark dönüyor'; }
    if (n.tip === 'd') return D.d.esya.dalgic ? null : 'Dalgıç Feneri\'ni al';
    if (n.tip === 'k') return EftuKulube.istem();
    if (n.tip === 'f') return typeof FenerHikaye === 'object' ? FenerHikaye.istem(D, o, n) : null;
    return undefined;
  },
  etkiles(D, o, n) {
    if (n.tip === 'y') { if (!this.yolculukAcik()) return true; this.sur(D, o.fener ? 'koy' : 'fener'); return true; }
    if (n.tip === 'g' && !D.d.esya.gelgit) { D.d.esya.gelgit = true; Anlati.olay('gelgit_tablosu'); Sound.sfx('secret'); D.kaydet();
      D.soyle([['not', '*Gelgit Tablosu.* Bekçilerin el yazısıyla, yılın her günü için suyun saati. Gelgitin dönmesine kalan süreyi artık biliyorsun.'], ['not', 'Su yükselince yüksek çıkıntılara yüzerek çık; çekilince kumsalın ve batık evlerin yolu açılır.']]); return true; }
    if (n.tip === 'n') { if (Arena.bitti(o.id) && !Anlati.oldu('secim:son_nobet')) { Anlati.olay('not_fener_burun_1'); FenerGorev.sonNobet(D); return true; } if (Arena.bitti(o.id) || Arena.kilitli(o.id)) return true; Anlati.olay('not_fener_burun_1'); Arena.istendi = o.id; Anlati.olay('son_nobet_yakildi'); D.ses('dolum'); return true; }
    if (n.tip === 'c') { const ilk = !Anlati.oldu('gelgit_cark'), yuk = this.gelgitDurum(D).ad === 'alcak'; if (!this.carkCevir(D)) return true;
      if (ilk) D.soyle([['not', 'Çark önce direndi, sonra bütün kule inledi. Aşağıda deniz, birinin sözünü hatırlamış gibi yön değiştirdi.'], ['not', 'Kapaklar suyu bir buçuk dakika tutar. Sonra deniz yine kendi saatine döner.']]); else D.ipucu && D.ipucu(yuk ? 'Kapaklar açıldı: su yükseliyor.' : 'Kapaklar kapandı: su çekiliyor.'); return true; }
    if (n.tip === 'd' && !D.d.esya.dalgic) { D.d.esya.dalgic = true; Anlati.olay('dalgic_feneri'); Sound.sfx('secret'); D.kaydet(); D.patla(o.x * TS + n.x, o.y * TS + n.y - 8, 16, [PAL.kehribar[3], PAL.deniz[4]], 1.2);
      D.soyle([['not', 'Kemik parmakların arasında pirinç bir fener; camı hâlâ sağlam. Kayışında bir ad: HARUN, BEKÇİ DALGICI.'], ['not', '*Dalgıç Feneri.* Suyun altında daha uzun kalırsın ve önünü görürsün. Batık yollar artık açık.']]); return true; }
    if (n.tip === 'k') { EftuKulube.yuzlesme(D); return true; }
    if (n.tip === 'f' && typeof FenerHikaye === 'object') return FenerHikaye.etkiles(D, o, n);
    return false;
  },

  /* ---------------- çizim ---------------- */
  /* gök, deniz, uzak kule ve iç mekân arka planları: js/dunya/fener_kimlik.js */
  arkaCiz(g, D, kx, ky) { const o = D.aktif; if (o.ic) FenerKimlik.icCiz(g, D, kx, ky, o); else FenerKimlik.acikCiz(g, D, kx, ky, o); },
  fenerYanar() { return !Anlati.oldu('fener_sondu'); },
  /* su ve yağmur: varlıklardan sonra, ışıktan önce */
  onCiz(g, D, kx, ky) {
    for (const id of D.komsular(D.aktif)) { const R = D.odalar[id]; if (!R.su) continue;
      const s = this.yuzey(D, R); if (s == null || s >= R.h * TS) continue;
      const rx = R.x * TS - kx, ry = R.y * TS - ky, x0 = Math.max(0, Math.round(rx + (R.su[2] != null ? R.su[2] * TS : 0))), x1 = Math.min(VW, Math.round(rx + (R.su[3] != null ? R.su[3] * TS : R.w * TS))), y0 = Math.round(ry + s), y1 = Math.min(VH, Math.round(ry + R.h * TS));
      if (x1 <= x0 || y1 <= 0 || y0 >= VH) continue;
      g.globalAlpha = R.ic ? 0.26 : 0.34; g.fillStyle = PAL.deniz[2]; g.fillRect(x0, Math.max(0, y0), x1 - x0, y1 - Math.max(0, y0));
      g.globalAlpha = 0.25; g.fillStyle = PAL.deniz[3];                  // ışık kırılması (dithering)
      for (let y = Math.max(0, y0 + 3); y < y1; y += 3) for (let x = x0 + ((y + (D.t >> 3)) % 6); x < x1; x += 6) if (Sanat.hash(x + Math.floor(kx), y + Math.floor(ky), (D.t >> 4) % 4) > 0.6) g.fillRect(x, y, 2, 1);
      g.globalAlpha = 1;
      if (R.su[0] !== R.su[1] && this.ozel[R.id] == null) { const uy = Math.round(ry + Math.min(R.su[0], R.su[1]) * TS), G = this.gelgitDurum(D), acele = G.ad === 'alcak' && G.kalan < 300;      // yüksek su izi: suyun nereye çıkacağı önceden belli; dönüşe yakın parlar
        if (uy < y0 - 6) { g.globalAlpha = acele ? 0.4 + 0.4 * ((D.t >> 3) % 2) : 0.28; g.fillStyle = PAL.tuz[1]; for (let x = x0 - ((x0 + kx) % 10 + 10) % 10; x < x1; x += 10) g.fillRect(x, uy, 5, 1); g.globalAlpha = 1; } }
      const sat = Math.floor(s / TS + 0.2), kati = {}; for (let x = x0; x < x1; x++) { const gx = x + kx, kx2 = Math.floor((x - rx) / TS); if (kati[kx2] ?? (kati[kx2] = R.solid(kx2, sat))) continue; const dy = Math.round(Math.sin(gx / 9 + D.t / 14) * 1.2 + Math.sin(gx / 3.7 - D.t / 9) * 0.6); g.fillStyle = PAL.deniz[4]; g.fillRect(x, y0 + dy, 1, 1); if ((gx + (D.t >> 2)) % 7 === 0) { g.fillStyle = PAL.tuz[1]; g.fillRect(x, y0 + dy - 1, 1, 1); } }
    }
    const o = D.aktif;
    if (!o.ic) FenerKimlik.yagmur(g, D, kx, ky, o, 1);
    const p = D.p;                                                       // nefes kabarcıkları
    if (p.nefes != null && p.nefes < this.nefesMax(D) && o.fener) {
      const n = Math.ceil(p.nefes / this.nefesMax(D) * 6), x = Math.round(o.x * TS + p.x + p.w / 2 - kx) - 9, y = Math.round(o.y * TS + p.y - ky) - 8;
      for (let i = 0; i < 6; i++) { g.fillStyle = i < n ? (n <= 2 ? PAL.tehlike[2] : PAL.tuz[1]) : PAL.deniz[2]; g.fillRect(x + i * 3, y, 2, 2); }
    }
  },
  karanlik(D, o) {
    let k = (o.ic ? 0.06 + o.karanlik * 0.36 : 0.05 + o.karanlik * 0.4);
    if (this.parlak > 0 && !o.ic) k *= 1 - this.parlak / FENER_AYAR.simsek.sure * 0.7;
    if (this.basSuda(D) && !D.d.esya.dalgic) k = Math.min(0.6, k + FENER_AYAR.karanlikSu);
    return k;
  },
  isiklar(D, L, R, rx, ry) {
    if (!R.fener) return;
    FenerKimlik.isiklar(D, L, R, rx, ry);
    for (const [tip, tx, ty] of R.dekor) { const x = rx + tx * TS, y = ry + (ty + 1) * TS;
      if (tip === 'lamba') L.push({ x: x + 4, y: y - 4, r: 60 + (D.t % 17 < 8 ? 2 : 0), g: 0.9, sic: 0.18 });
      else if (tip === 'fenerLamba' && this.fenerYanar()) L.push({ x: x + 8, y: y - 34, r: 150, g: 1, sic: 0.22 });
      else if (tip === 'dalgic' && !D.d.esya.dalgic) L.push({ x: x + 8, y: y - 6, r: 28, g: 0.6, sic: 0.2 });
      else if (tip === 'pencere' && this.parlak > 0) L.push({ x: x + 8, y: y - 8, r: 50, g: 0.6, renk: PAL.deniz[4], sic: 0.05 });
    }
    for (const n of R.nesneler) if (n.tip === 'n' && (Arena.kilitli(R.id) || Arena.bitti(R.id) && !Anlati.kosul('secim:son_nobet=sondur'))) L.push({ x: rx + n.x, y: ry + n.y - 11, r: 110, g: 1, sic: 0.2 });
    for (const [tip, tx, ty, a] of R.dekor) if (tip === 'p3lamba' && Anlati.kosul(a)) L.push({ x: rx + tx * TS + 4, y: ry + (ty + 1) * TS - 6, r: 46, g: 0.8, sic: 0.18 });
    for (const n of R.nesneler) if (n.tip === 'y') L.push({ x: rx + n.x, y: ry + n.y - 10, r: 30, g: 0.5, sic: 0.2 });
    if (D.aktif === R && D.d.esya.dalgic && this.basSuda(D)) { const p = D.p; L.push({ x: rx + p.x + p.w / 2 + p.face * 10, y: ry + p.y + 10, r: 90, g: 0.9, renk: PAL.deniz[4], sic: 0.05, acik: 0.9 }); }
  },
  hud(c, D) {
    const o = D.aktif; if (!o.fener) return;
    FenerKimlik.gosterge(c, D);
    if (typeof MuhtarSon === 'object') MuhtarSon.hud(c, D);
    if (typeof Kovala === 'object') Kovala.hud(c, D);
    let y = (D.hudAlt || 70) + 4;
    if (D.d.esya.gelgit) { const G = this.gelgitDurum(D), ad = { alcak: 'gelgit alçak', yukseliyor: 'su yükseliyor', yuksek: 'gelgit yüksek', iniyor: 'su çekiliyor' }[G.ad];
      text(c, `${ad} · ${Math.ceil(G.kalan / 60)} sn` + (D.d.state.gelgitTut > 0 ? ' (çark tutuyor)' : ''), 20, y + 8, 10, G.ad === 'yukseliyor' ? PAL.deniz[4] : PAL.sis[4], 'left'); }
  },
  /* ---------------- dekor ---------------- */
  dekorCiz(D, g, tip, x, y, a, b, R, e) {
    if (tip === 'sofra' && R.koy && typeof Aclik === 'object' && Aclik.hal) return true;                                   // şenlik sofrası kalktı
    if (typeof Kovala === 'object' && Kovala.dekorCiz(D, g, tip, x, y, a)) return true;
    if (tip.startsWith('p3')) return typeof FenerGorev === 'object' && FenerGorev.izCiz(D, g, tip, x, y, a) || typeof Aclik === 'object' && Aclik.dekorCiz(D, g, tip, x, y, a) || typeof MeteIhanet === 'object' && MeteIhanet.dekorCiz(D, g, tip, x, y);
    if (!R.fener && tip !== 'kamyonet') return false;
    if (FenerKimlik.dekorCiz(D, g, tip, x, y, a, R) || typeof MeteIhanet === 'object' && MeteIhanet.dekorCiz(D, g, tip, x, y)) return true;
    const t = D.t, G = PAL.gece, K = PAL.kabuk, DZ = PAL.deniz, TZ = PAL.tuz;
    switch (tip) {
      case 'tuzCit': { const w = a * TS; for (let i = 0; i < w; i += 9) { const h = 13 - (i * 7 % 4); g.fillStyle = K[1]; g.fillRect(x + i, y - h, 2, h); g.fillStyle = TZ[0]; g.fillRect(x + i, y - h, 2, 1); }
        g.fillStyle = K[2]; g.fillRect(x, y - 9, w, 1); g.fillStyle = TZ[0]; for (let i = 0; i < w; i += 5) g.fillRect(x + i, y - 9, 1, 1); return true; }
      case 'isaretTasi': { g.fillStyle = PAL.tas[0]; g.fillRect(x + 2, y - 18, 10, 18); g.fillStyle = PAL.tas[1]; g.fillRect(x + 2, y - 18, 10, 1); g.fillRect(x + 2, y - 18, 1, 18);
        g.fillStyle = G[1]; g.fillRect(x + 6, y - 13, 1, 5); g.fillRect(x + 4, y - 11, 5, 1); g.fillRect(x + 8, y - 16, 1, 14); return true; }
      case 'kemikAg': { g.fillStyle = PAL.sis[2]; for (let i = 0; i < 6; i++) { g.fillRect(x + i * 4, y - 10 + (i % 2), 1, 10); g.fillRect(x, y - 9 + i * 2, 22, 1); } g.fillStyle = PAL.kemik[0]; g.fillRect(x + 6, y - 3, 5, 1); g.fillRect(x + 13, y - 2, 3, 1); return true; }
      case 'isaretDirek': { g.fillStyle = K[1]; g.fillRect(x + 6, y - 60, 3, 60); g.fillStyle = K[3]; g.fillRect(x + 6, y - 60, 1, 60);
        const s = Math.sin(t / 11) * 2; g.fillStyle = PAL.tehlike[0]; g.fillRect(x + 9, y - 58, 10 + Math.round(s), 3); g.fillRect(x + 9, y - 55, 7 + Math.round(s * 1.5), 2); return true; }
      case 'kargaTunek': { g.fillStyle = G[1]; g.fillRect(x + 6, y - 34, 3, 34); g.fillRect(x, y - 30, 8, 2); g.fillRect(x + 8, y - 24, 9, 2); g.fillRect(x + 15, y - 28, 2, 4); g.fillStyle = K[2]; g.fillRect(x + 6, y - 34, 1, 34); return true; }
      case 'masa': { g.fillStyle = K[2]; g.fillRect(x - 6, y - 12, 26, 2); g.fillStyle = K[1]; g.fillRect(x - 5, y - 10, 2, 10); g.fillRect(x + 17, y - 10, 2, 10); g.fillStyle = K[3]; g.fillRect(x - 6, y - 12, 26, 1);
        g.fillStyle = PAL.kemik[0]; g.fillRect(x + 2, y - 13, 6, 1); g.fillRect(x + 10, y - 14, 3, 2); return true; }
      case 'lamba': { g.fillStyle = G[1]; g.fillRect(x + 3, y - 14, 3, 2); g.fillStyle = PAL.kehribar[t % 23 < 3 ? 3 : 4]; g.fillRect(x + 3, y - 12, 3, 4); g.fillStyle = PAL.tas[1]; g.fillRect(x + 2, y - 8, 5, 1); return true; }
      case 'raf': { g.fillStyle = K[2]; g.fillRect(x - 4, y - 2, 30, 2); g.fillRect(x - 4, y - 14, 30, 2); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? DZ[2] : K[1]; g.fillRect(x - 2 + i * 6, y - 8, 4, 6); g.fillStyle = DZ[3]; g.fillRect(x - 1 + i * 6, y - 6, 2, 1); } return true; }
      case 'pencere': { g.fillStyle = G[0]; g.fillRect(x, y - 22, 16, 16); const f = this.parlak > 0; g.fillStyle = f ? DZ[4] : DZ[1]; g.fillRect(x + 2, y - 20, 12, 12); g.fillStyle = G[0]; g.fillRect(x + 7, y - 20, 1, 12); g.fillRect(x + 2, y - 15, 12, 1);
        if (!f) { g.fillStyle = DZ[3]; for (let i = 0; i < 4; i++) g.fillRect(x + 3 + ((i * 3 + (t >> 2)) % 10), y - 19 + ((i * 5 + t) % 10), 1, 2); } return true; }
      case 'kayik': { g.fillStyle = K[1]; g.fillRect(x - 12, y - 6, 34, 4); g.fillRect(x - 9, y - 2, 28, 2); g.fillStyle = K[3]; g.fillRect(x - 12, y - 6, 34, 1); g.fillStyle = G[1]; g.fillRect(x + 2, y - 7, 2, 1); g.fillRect(x + 12, y - 7, 2, 1);
        g.fillStyle = K[2]; g.fillRect(x + 20, y - 20, 1, 14); return true; }
      case 'dalgaKiran': { for (let i = 0; i < 4; i++) { g.fillStyle = PAL.tas[0]; g.fillRect(x + i * 9, y - 7 - (i % 2) * 3, 9, 7 + (i % 2) * 3); g.fillStyle = TZ[0]; g.fillRect(x + i * 9, y - 7 - (i % 2) * 3, 9, 1); } return true; }
      case 'carh': { const a2 = t / 40; g.fillStyle = K[2]; for (let k = 0; k < 4; k++) { const c = Math.cos(a2 + k * Math.PI / 4), s = Math.sin(a2 + k * Math.PI / 4); for (let r = -9; r <= 9; r++) g.fillRect(x + 4 + Math.round(c * r), y - 12 + Math.round(s * r), 1, 1); }
        g.fillStyle = PAL.tas[1]; g.fillRect(x + 3, y - 13, 3, 3); return true; }
      case 'iskeleDirek': { g.fillStyle = K[1]; g.fillRect(x + 6, y - 10, 4, 40); g.fillStyle = K[3]; g.fillRect(x + 6, y - 10, 1, 40); g.fillStyle = TZ[0]; g.fillRect(x + 6, y - 10, 4, 1); g.fillStyle = DZ[2]; g.fillRect(x + 6, y + 6, 4, 2); return true; }
      case 'fici': { g.fillStyle = K[2]; g.fillRect(x + 2, y - 13, 11, 13); g.fillStyle = K[3]; g.fillRect(x + 3, y - 13, 2, 13); g.fillStyle = PAL.tas[0]; g.fillRect(x + 2, y - 11, 11, 1); g.fillRect(x + 2, y - 3, 11, 1); g.fillStyle = G[0]; g.fillRect(x + 6, y - 8, 3, 1); return true; }
      case 'fenerLamba': { const yan = this.fenerYanar(); g.fillStyle = PAL.tas[0]; g.fillRect(x - 6, y - 14, 28, 14); g.fillStyle = PAL.tas[1]; g.fillRect(x - 6, y - 14, 28, 1);
        g.fillStyle = G[0]; g.fillRect(x - 2, y - 46, 20, 32); g.fillStyle = yan ? PAL.kehribar[3] : DZ[1]; g.fillRect(x, y - 44, 16, 28); if (yan) { g.fillStyle = PAL.kehribar[4]; g.fillRect(x + 5, y - 38, 6, 14); }
        g.fillStyle = G[0]; for (let i = 0; i < 4; i++) g.fillRect(x + i * 5, y - 44, 1, 28); return true; }
      case 'korkuluk': { const w = b * TS; g.fillStyle = G[1]; g.fillRect(x, y - 30, w, 2); for (let i = 0; i < w; i += 6) g.fillRect(x + i, y - 30, 1, 30); g.fillStyle = PAL.tas[0]; g.fillRect(x, y - 30, w, 1); return true; }
      case 'mezarYildiz': { g.fillStyle = PAL.tas[0]; g.fillRect(x + 3, y - 14, 9, 14); g.fillRect(x + 4, y - 15, 7, 1); g.fillStyle = PAL.tas[1]; g.fillRect(x + 3, y - 14, 1, 14);
        g.fillStyle = G[1]; g.fillRect(x + 7, y - 12, 1, 7); g.fillRect(x + 4, y - 9, 7, 1); g.fillRect(x + 6, y - 10, 3, 3); g.fillStyle = TZ[0]; g.fillRect(x + 5, y - 3, 5, 1); return true; }
      case 'dalgic': { if (D.d.esya.dalgic) { g.fillStyle = PAL.kemik[0]; g.fillRect(x - 4, y - 3, 12, 3); return true; }
        g.fillStyle = PAL.kemik[0]; g.fillRect(x - 6, y - 4, 14, 4); g.fillRect(x - 8, y - 8, 6, 5); g.fillStyle = G[0]; g.fillRect(x - 7, y - 7, 2, 2);
        g.fillStyle = PAL.pas[2]; g.fillRect(x + 6, y - 9, 6, 8); g.fillStyle = PAL.kehribar[(t >> 4) % 2 ? 3 : 4]; g.fillRect(x + 8, y - 7, 2, 4); return true; }
      case 'batikEv': { const w = a * TS; if (w <= 0) { g.fillStyle = DZ[1]; g.fillRect(x, y - 140, 20, 140); return true; }
        g.fillStyle = DZ[1]; g.fillRect(x - 4, y - 104, w + 8, 4); g.fillStyle = DZ[2]; g.fillRect(x - 2, y - 100, w + 4, 2);
        for (let i = 0; i < 3; i++) { g.fillStyle = G[0]; g.fillRect(x + 6 + i * Math.floor(w / 3), y - 92, 9, 11); g.fillStyle = DZ[2]; g.fillRect(x + 6 + i * Math.floor(w / 3), y - 92, 9, 1); }
        g.fillStyle = PAL.sis[1]; for (let i = 0; i < w; i += 3) if (Sanat.hash(x + i, 0, 68) > 0.6) g.fillRect(x + i, y - 100 + Math.floor(Sanat.hash(i, 1, 69) * 6), 1, 4 + Math.floor(Sanat.hash(i, 2, 70) * 8)); return true; }
      case 'yosunlar': { for (let i = 0; i < 6; i++) { const h = 14 + (i * 7) % 12; for (let k = 0; k < h; k++) { g.fillStyle = k % 4 ? PAL.yaprak[2] : PAL.yaprak[3]; g.fillRect(x + i * 5 + Math.round(Math.sin(k / 3 + t / 25 + i) * 1.5), y - k, 1, 1); } } return true; }
      case 'cinar': { g.fillStyle = G[1]; g.fillRect(x + 4, y - 60, 6, 60); g.fillRect(x - 10, y - 52, 14, 2); g.fillRect(x + 10, y - 44, 16, 2); g.fillRect(x - 6, y - 40, 2, 10); g.fillRect(x + 22, y - 50, 2, 8);
        g.fillStyle = DZ[2]; g.fillRect(x + 4, y - 60, 1, 60); return true; }
      case 'kuyuBatik': { g.fillStyle = PAL.tas[0]; g.fillRect(x - 4, y - 10, 24, 10); g.fillStyle = TZ[0]; g.fillRect(x - 4, y - 10, 24, 1); g.fillStyle = PAL.tehlike[1]; g.fillRect(x + 14, y - 9, 3, 4); return true; }
      case 'kup': { g.fillStyle = PAL.pas[1]; g.fillRect(x + 3, y - 15, 10, 15); g.fillRect(x + 5, y - 17, 6, 2); g.fillStyle = PAL.pas[2]; g.fillRect(x + 4, y - 14, 2, 12); g.fillStyle = PAL.tehlike[0]; g.fillRect(x + 6, y - 18, 4, 2); return true; }
      default: return false;
    }
  },
  /* kulenin taş tabanı: karoların üstüne örme taş (karo çiziminden sonra) */
  dinamikCiz(D, g, R, rx, ry) {
    if (!R.fener) return;
    for (const n of R.nesneler) if (n.tip === 'n') { const x = Math.round(rx + n.x), y = Math.round(ry + n.y), yan = Arena.kilitli(R.id) || Arena.bitti(R.id) && !Anlati.kosul('secim:son_nobet=sondur'); g.fillStyle = PAL.tas[0]; g.fillRect(x - 5, y - 6, 11, 6); g.fillStyle = PAL.tas[1]; g.fillRect(x - 5, y - 6, 11, 1); g.fillStyle = PAL.pas[2]; g.fillRect(x - 3, y - 17, 7, 1); g.fillRect(x - 3, y - 17, 1, 11); g.fillRect(x + 3, y - 17, 1, 11); g.fillStyle = yan ? PAL.kehribar[D.t % 11 < 6 ? 4 : 3] : PAL.gece[1]; g.fillRect(x - 1, y - 14, 3, 6); }
    for (const [tip, tx, ty, a] of R.dekor) if (tip === 'fenerTaban') {
      const w = a * TS, h = (ty + 1) * TS;
      if (!R._taban) { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d');
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (x >= 8 * TS && x < 12 * TS || y >= h - 3 * TS && x > 2 && x < w - 3) continue;   // iç merdiven ve zemin katı (geçit) boş
          const sira = Math.floor(y / 8), derz = y % 8 === 7 || (x + (sira % 2) * 8) % 16 === 15, k = Sanat.hash(Math.floor((x + (sira % 2) * 8) / 16), sira, 71);
          const kus = Math.floor(y / 48) % 2 === 1; q.fillStyle = derz ? (kus ? PAL.gece[2] : PAL.tas[0]) : x < 3 || x > w - 4 ? PAL.gece[1] : kus ? (k > 0.5 ? PAL.pas[1] : PAL.tehlike[0]) : k > 0.6 ? PAL.badana[1] : PAL.badana[0]; q.fillRect(x, y, 1, 1); }
        q.fillStyle = PAL.gece[0]; q.fillRect(8 * TS - 2, 0, 2, h - 3 * TS); q.fillRect(12 * TS, 0, 2, h - 3 * TS); q.fillRect(0, h - 3 * TS, w, 2);
        q.fillStyle = PAL.tuz[0]; for (let x = 0; x < w; x += 3) if (Sanat.hash(x, 5, 72) > 0.5) q.fillRect(x, 0, 2, 1);
        R._taban = c; }
      g.drawImage(R._taban, Math.round(rx + tx * TS), Math.round(ry + (ty + 1) * TS - h));
    }
  },
};
