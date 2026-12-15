'use strict';
/* Yıldız Taşı: grup itibarı (ROADMAP 4.9; NARRATIVE > 3.3; WORLD > 3.1; GDD > 10).
   Beş grup: Saray, Işık Tarikatı, Fener Bekçileri, Köy Meclisi, (gizli) Yel İyeleri. Değer -100..100, kayıtta save.fac.
   İtibar sayı olarak gösterilmez: grubun tavrıyla görünür (nöbetçi davranışı, fiyat, kapı, selam). Defter'de yalnız tavır sözcüğü.
   Etkileri: dükkân erişimi ve fiyat (js/dunya/ekonomi.js), grup kapıları (iki ya da daha çok yol), nöbetçi davranışı (Saray dostsa muhafız saldırmaz),
   efsun sunakları (grubu düşmansa sunak söner), müttefikler ve son (js/dunya/son.js). Eşikler: HIKAYE_AYAR.itibar. */
const Itibar = {
  AD: { saray: 'Kont\'un Sarayı', tarikat: 'Işık Tarikatı', bekciler: 'Fener Bekçileri', meclis: 'Köy Meclisi', iyeler: 'Yel İyeleri' },
  get A() { return HIKAYE_AYAR.itibar; },
  al(g) { const f = Game.save.fac; return f && typeof f[g] === 'number' ? f[g] : 0; },
  degis(g, n) { const S = Game.save; if (!S.fac) S.fac = {}; S.fac[g] = Math.max(-100, Math.min(100, this.al(g) + n)); return S.fac[g]; },
  tavir(g) {
    const v = this.al(g), A = this.A;
    return v <= A.dusman ? 'dusman' : v < 0 ? 'soguk' : v < A.kapiAcik ? 'notr' : v < A.muttefik ? 'yakin' : 'muttefik';
  },
  TAVIR_AD: { dusman: 'düşman', soguk: 'soğuk', notr: 'mesafeli', yakin: 'yakın', muttefik: 'müttefik' },
  /* Yel İyeleri gizli grup: varlıkları öğrenilene kadar Defter'de görünmez */
  bilinir(g) { return g !== 'iyeler' || Anlati.oldu('iyeler_bilinir'); },
  fiyatCarpani(g) { return g ? Math.max(0.5, 1 - this.al(g) * this.A.fiyatAdim) : 1; },
  dukkanAcik(g) { return !g || this.al(g) > this.A.dukkanKapali; },
  muttefikler() { return HIKAYE_AYAR.itibar.gruplar.filter(g => this.al(g) >= this.A.muttefik); },
  /* liderin en çok yaslandığı grup (ihanet hedefi ve son hesabı): en yüksek pozitif itibar */
  ittifak() { let en = null; for (const g of this.A.gruplar) if (this.al(g) > 0 && (!en || this.al(g) > this.al(en))) en = g; return en; },
  /* nöbetçi davranışı: grubu sana yakınsa o grubun insanları seni görünce saldırmaz (saldırırsan biter) */
  ESKER: { muhafiz: 'saray' },
  barisci(e) { const g = this.ESKER[e.tur]; return !!g && !e.saldirildi && this.al(g) >= this.A.kapiAcik; },
  /* efsun sunağı: grubu düşmansa sönük */
  SUNAK: { yel: 'iyeler', kor: 'tarikat', golge: 'bekciler' },
  sunakAcik(ef) { const g = this.SUNAK[ef]; return !g || this.al(g) > this.A.dusman; },

  /* ---------------- grup kapıları (WORLD > 3.1: en az iki yol) ----------------
     Veri: HIKAYE_VERI.grupKapi[kapıId] = { grup, ad, metin, yollar: { itibar, rusvet, golge, zorla } }. Kapı açılınca world.gates[kapıId]. */
  kapiSecenekleri(id) {
    const K = HIKAYE_VERI.grupKapi[id], A = this.A, g = K.grup, Y = K.yollar, L = [];
    const ac = (yol, etki) => () => { Game.save.world.gates[id] = true; const o = Dunya.odalar[K.oda]; if (o) o.tuval = null; Anlati.olay('kapi_' + id + '_' + yol); if (etki) etki(); Dunya.kaydet(); };
    if (Y.itibar) L.push({ metin: Y.itibar, kosul: ['fac:' + g + '>=' + A.kapiAcik], fn: ac('itibar'), satirlar: K.itibarSatir });
    if (Y.rusvet) L.push({ metin: Y.rusvet + ` (${A.rusvet} akçe)`, kosul: ['akce>=' + A.rusvet], fn: ac('rusvet', () => { Anlati.h.akce -= A.rusvet; this.degis(g, -3); }), satirlar: K.rusvetSatir });
    if (Y.golge) L.push({ metin: Y.golge, kosul: [() => Game.save.world.efsun === 'golge'], fn: ac('golge'), satirlar: K.golgeSatir });
    if (Y.zorla) L.push({ metin: Y.zorla, fn: ac('zorla', () => { this.degis(g, -15); this.degis('bekciler', 2); }), satirlar: K.zorlaSatir });
    L.push({ metin: 'Şimdilik bırak.' });
    return L;
  },
  kapiAc(id) { const K = HIKAYE_VERI.grupKapi[id]; Sahne.baslat([{ soyle: K.metin }, { sor: { secenekler: this.kapiSecenekleri(id) } }]); },
};
