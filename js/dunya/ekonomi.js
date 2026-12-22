'use strict';
/* Yıldız Taşı: ekonomi (ROADMAP 4.8; GDD > 10; NARRATIVE > 3.4). Ayarlar: HIKAYE_AYAR.ekonomi. Veri: HIKAYE_VERI.satici, .sirlar.
   - Akçe para birimidir (save.hikaye.akce). Fener yağı para DEĞİLDİR: şişe olarak taşınır (save.hikaye.yagSise) ve üç yerde harcanır:
       kendin için (fener boşalınca yedek şişe kendiliğinden boşaltılır) · köye (Kova Nine: bir şişe, bir ev) · kanıt için (Z noktasında uzun yakma).
   - Satıcı fiyatı = taban × grup itibarı çarpanı × satıcıyla ilişki çarpanı × (yağsa) güç dengesi çarpanı. Stok sınırlı; yağ stoğu Saray'ın gücüyle azalır.
   - Güç dengesi: bir grubun elindeki parça sayısı + dünyadaki etkileri (HIKAYE_VERI.gucEtki). Saray güçlüyse yağ pahalı ve kıt; Tarikat'ın gücü kendi presini ucuzlatır.
   - Barut: Saray depoları ve Tolga; Saray'la düşmansan Tolga'nın barutu yok. */
const Ekonomi = {
  get A() { return HIKAYE_AYAR.ekonomi; },
  ESYA: {
    yagSise: { ad: 'Fener yağı şişesi', ver: h => { h.yagSise++; } },
    barut: { ad: 'Barut (4 mermi)', ver: () => { Game.save.world.barut += 4; } },
    testi: { ad: 'Barut Testisi', ver: () => { Game.save.world.testi += 1; } },
    ekmek: { ad: 'Somun ekmek', ver: h => { h.ekmek = (h.ekmek || 0) + 1; } },
    // derinlik turu 5a: biriktirmeye değer eşyalar (her biri bir kez; oynanışı değiştirir)
    merhemKabi: { ad: 'Ardıç merhemi kabı (+1 merhem)', ver: () => Odul.ver(Dunya, { merhemEk: 1 }, 'dukkan') },
    fenerCami: { ad: 'Bekçi fener camı (yağ daha az yanar)', ver: () => Odul.ver(Dunya, { aracYuk: 'fener' }, 'dukkan') },
    zincirHalka: { ad: 'Dövme zincir halkası (zincir daha uzağa)', ver: () => Odul.ver(Dunya, { aracYuk: 'zincir' }, 'dukkan') },
    kuburlukNamlu: { ad: 'Kuburluk namlusu (daha çabuk dolum)', ver: () => Odul.ver(Dunya, { aracYuk: 'kuburluk' }, 'dukkan') },
    haritaOrman: { ad: 'Merve\'nin orman haritası (gezmediğin yerlerin kaba hatları)', ver: () => { Game.save.world.haritaParca.orman = true; } },
  },
  /* grubun gücü: parça sayısı + dünyadaki olayların etkisi */
  guc(g) {
    const S = Game.save; let n = 0;
    for (const v of Object.values(S.shards || {})) if (v === g) n++;
    for (const [olay, E] of Object.entries(HIKAYE_VERI.gucEtki || {})) if (Anlati.kosul(olay) && E[g]) n += E[g];
    return Math.max(0, n);
  },
  iliskiCarpani(npc) {
    if (!npc) return 1;
    const R = Iliski.al(npc), A = this.A;
    return Math.max(0.5, 1 - Math.max(0, R.guven) * A.iliskiIndirim - Math.max(0, R.borc) * A.borcIndirim + Math.max(0, -R.guven) * A.iliskiIndirim);
  },
  /* yağın güç çarpanı: Saray'ın gücü pahalılaştırır; satıcının grubunun gücü Saray'ınkinden fazlaysa kendi presi ucuzlatır */
  yagCarpani(grup) {
    const A = this.A, saray = this.guc('saray'), kendi = grup && grup !== 'saray' ? this.guc(grup) : 0;
    return Math.max(0.6, 1 + A.yagGucCarpani * saray - (kendi > saray ? A.yagGucCarpani * (kendi - saray) : 0));
  },
  fiyat(satici, esya) {
    const S = HIKAYE_VERI.satici[satici], M = S.stok.find(m => m.esya === esya);
    let f = M.taban * Itibar.fiyatCarpani(S.grup) * this.iliskiCarpani(S.npc);
    if (esya === 'yagSise') f *= this.yagCarpani(S.grup);
    if (Anlati.oldu('satici_' + satici + '_ucuz')) f *= 0.5;                       // görev ödülü: yarı fiyat (Ninni'nin teslimi, Kenan'ın dönüşü)
    return Math.max(1, Math.round(f));
  },
  /* kalan stok: kayıtta harcanan sayı; yağ stoğu Saray'ın gücüyle, barut Saray'ın düşmanlığıyla azalır */
  stok(satici, esya) {
    const S = HIKAYE_VERI.satici[satici], M = S.stok.find(m => m.esya === esya), h = Anlati.h;
    let tavan = M.adet;
    if (esya === 'yagSise' && S.grup !== 'tarikat') tavan = Math.min(tavan, Math.max(0, this.A.yagStokTaban - this.guc('saray')));
    if (esya === 'barut' && Itibar.al('saray') <= HIKAYE_AYAR.itibar.dusman) tavan = 0;
    if (M.kosul && !Anlati.kosul(M.kosul)) tavan = 0;
    const alinan = (h.stok[satici] && h.stok[satici][esya]) || 0;
    return Math.max(0, tavan - alinan);
  },
  al(satici, esya) {
    const h = Anlati.h, f = this.fiyat(satici, esya);
    if (h.akce < f || this.stok(satici, esya) <= 0) return false;
    h.akce -= f; this.ESYA[esya].ver(h);
    (h.stok[satici] || (h.stok[satici] = {}))[esya] = ((h.stok[satici] || {})[esya] || 0) + 1;
    Anlati.olay('ilk_alisveris_' + satici);
    if (typeof Dunya === 'object' && Game.save.world) Dunya.kaydet();
    return true;
  },
  /* dükkân: Secenek üzerinden; her alımdan sonra yeniden açılır */
  dukkanAc(satici) {
    const S = HIKAYE_VERI.satici[satici], h = Anlati.h;
    if (!Itibar.dukkanAcik(S.grup)) { Sahne.baslat([{ soyle: S.kapali }]); return; }
    const L = S.stok.filter(m => !m.kosul || Anlati.kosul(m.kosul)).map(m => {
      const f = this.fiyat(satici, m.esya), n = this.stok(satici, m.esya);
      return { metin: `${this.ESYA[m.esya].ad} · ${f} akçe` + (n ? ` · ${n} kaldı` : ' · tükendi'), kosul: [() => n > 0 && h.akce >= f],
        fn: () => { this.al(satici, m.esya); Sound.sfx('buy'); this.dukkanAc(satici); } };
    });
    for (const e of (S.ek || [])) if (!e.kosul || Anlati.kosul(e.kosul)) L.push({ metin: e.metin, fn: () => this[e.fn](satici) });
    L.push({ metin: 'Tezgâhtan ayrıl.' });
    Secenek.ac({ soru: ['not', `${S.ad} · akçe: ${h.akce} · yağ şişesi: ${h.yagSise}`], secenekler: L });
  },

  /* ---------------- fener yağı: üç kullanım ---------------- */
  /* 1) kendin için: fener boşalınca yedek şişe kendiliğinden boşaltılır (Dunya.adim çağırır) */
  yedekKullan(d) {
    const h = Anlati.h;
    if (h.yagSise <= 0 || d.yag > 0) return false;
    h.yagSise--; d.yag = Math.min(YAG_MAX, d.yag + this.A.yagSiseYakit);
    Anlati.olay('yag_kendine'); Anlati.h.yagKendine = (Anlati.h.yagKendine || 0) + 1;
    return true;
  },
  /* 2) köye: Kova Nine'ye bir şişe = siste ayakta kalan bir ev */
  yagVer(npc) {
    const h = Anlati.h, w = Game.save.world;
    if (h.yagSise <= 0) return false;
    h.yagSise--; w.state.koy.yag = (w.state.koy.yag || 0) + 1;
    Itibar.degis('meclis', 4); Iliski.degis(npc, { guven: 6, borc: 5 });
    Anlati.olay('yag_koye');
    if (Anlati.kosul('secim:mete_soz=soz')) Anlati.olay('mete_soz_tutuldu');
    const n = w.state.koy.yag, satir = HIKAYE_VERI.yagKoye[Math.min(n, HIKAYE_VERI.yagKoye.length) - 1];
    Sahne.baslat([{ soyle: satir }, ...(n >= 3 ? [{ olay: 'kova_koye_dondu' }] : [])]);
    Dunya.kaydet();
    return true;
  },
  /* 3) kanıt için: Z noktasında fener yanarken bir şişe yakılır; unutulan iz tam okunur (kanıt, bazen bir ad) */
  kanitYak(odaId) {
    const h = Anlati.h, K = HIKAYE_VERI.kanitYeri[odaId], w = Game.save.world;
    if (!K || h.kanit[K.kanit] || h.yagSise < this.A.kanitYakma) return false;
    h.yagSise -= this.A.kanitYakma; h.kanit[K.kanit] = true;
    if (K.ad && !w.adlar.includes(K.ad)) w.adlar.push(K.ad);
    Anlati.olay('kanit_' + K.kanit);
    Sahne.baslat([{ soyle: K.satirlar }]);
    Dunya.kaydet();
    return true;
  },
  /* sır satmak (Tolga): akçe karşılığı bilgi; sonucu veride (kime ulaştığı, kimin kırıldığı) */
  sirSat(satici) {
    const h = Anlati.h, L = Object.entries(HIKAYE_VERI.sirlar).filter(([k, S]) => h.kanit[k] && !Anlati.oldu('sir_satildi_' + k));
    Secenek.ac({ soru: ['tolga', 'Ne biliyorsun? Fiyatı ben söylerim.'], secenekler: [
      ...L.map(([k, S]) => ({ metin: `${S.ad} · ${S.akce} akçe`, fn: () => { h.akce += S.akce; Anlati.olay('sir_satildi_' + k); Dunya.kaydet(); }, satirlar: S.satirlar })),
      { metin: 'Vazgeç.' }] });
  },
};
