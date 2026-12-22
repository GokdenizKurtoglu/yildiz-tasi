// Phase 5.1 dikey dilim testleri: önsöz, kayıt ışığında bağışlama, yedi kuzen, dört dize, Fısıltı Ağacı, Ninni Ana (dört çözüm + dövüş),
// kestirme, köye dönüş, "sonra dönerim" noktaları, erişim. Yayına girmez. Sahte kayıt deposu kullanır (hikayeKorumali, test/anlati.js).
window.dilimTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, telsizBitir, yeni }) => {
    const sahneBitir = (sec = []) => { for (let i = 0; i < 6000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) {
      if (Secenek.aktif) { const s = sec.length ? sec.shift() : Secenek.aktif.L.length - 1; Secenek.sec(typeof s === 'string' ? Math.max(0, Secenek.aktif.L.findIndex(x => x.metin.startsWith(s))) : s); }
      else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    const git = (oda, tx, ty) => { const o = Dunya.odalar[oda]; if (Dunya.aktif !== o) { Dunya.yerlestir(o, tx * TS + 3, (ty + 1) * TS - 30); Dunya.odayaGir(o); } else Object.assign(Dunya.p, { x: tx * TS + 3, y: (ty + 1) * TS - 30, vx: 0, vy: 0 }); Dunya.kameraAni(); };
    const g = k => !!Game.save.world.state.gorulen[k];

    // ---------- 1) önsöz: yeni yolculuk köyde başlar; lider seçimi; tören kule sahnesinden sonra ----------
    Game.save = Kayit.temiz(); Game.save.world = Dunya.yeniDurum(); Dunya.baslat(); kare(1);
    R.onsoz_baslar = Dunya.aktif.id === 'koy_meydan' && !!Sahne.aktif && Sahne.aktorler.length === 3;
    sahneBitir(['Göko.']);
    R.onsoz_lider_kilitli = (() => { Game.save = Kayit.temiz(); Game.save.world = Dunya.yeniDurum(); Dunya.baslat(); for (let i = 0; i < 600 && !Secenek.aktif; i++) { if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); }
      const L = Secenek.aktif ? Secenek.aktif.L : []; const red = Secenek.sec(1) === false && !!Secenek.aktif; Secenek.sec(0); sahneBitir(); return L.length === 4 && L.slice(1).every(x => x.kilitli) && red; })();
    R.onsoz_lider_secildi = g('onsoz') && Anlati.kosul('secim:lider=goko') && !Dunya.p.kilit;
    R.onsoz_dortlu_meydanda = ['mete', 'eftu', 'esref'].every(k => !!Sahne.aktor(k));
    R.onsoz_koy_npc = Kisi.odadakiler('koy_meydan').map(n => n.id).sort().join() === 'melisa,merve';
    // tören bitmeden ormana gidilmez
    git('koy_bahce', 12, 10); kare(60, { sag: true });
    R.bariyer_ormani_kapatir = Dunya.aktif.id === 'koy_bahce' && Dunya.p.x <= 14 * TS + 1; yaziBitir();
    // kule sahnesi görülmeden tören başlamaz (ipucu)
    git('koy_meydan', 23, 10); kare(2);
    R.toren_kuleden_once_baslamaz = !Sahne.aktif && !g('toren') && g('kule_ipucu'); yaziBitir();
    // kule: tepedeki noktaya yaklaşınca Göko'nun kişisel açılışı (Merve'nin çizimi)
    git('koy_kule', 9, 5); kare(2);
    R.kule_sahnesi = !!Sahne.aktif && g('kule');
    sahneBitir();
    R.kule_olayi = Anlati.oldu('kule');
    // tören: taş kırılır, ışık söner, Merve kaybolur
    git('koy_meydan', 16, 10); kare(2);
    R.toren_baslar = !!Sahne.aktif && !!Sahne.aktor('kont');
    sahneBitir();
    R.toren_karanlik = g('toren') && Anlati.oldu('toren') && Dunya.odalar.koy_meydan.karanlik > ORMAN.odalar.koy_meydan.karanlik && Dunya.odalar.koy_meydan.sis === 1;
    R.toren_merve_kayip = Kisi.durumu('merve') === 'kayip' && !Kisi.gorunur('merve') && Kisi.durumu('melisa') === 'ariyor';
    kare(200);
    R.toren_sonrasi_dortlu_gitti = Sahne.aktorler.length === 0;
    // bariyer kalkar, Orman Kenarı'na ilk girişte açılış (dörtlü ayrılır)
    git('koy_bahce', 18, 10); for (let i = 0; i < 200 && Dunya.aktif.id === 'koy_bahce'; i++) kare(1, { sag: true });
    R.ormana_gecilir = Dunya.aktif.id === 'kenar'; kare(1);
    R.kenar_acilisi = !!Sahne.aktif && Sahne.aktorler.length === 3;
    sahneBitir(); kare(260);
    R.kenar_acilisi_bitti = g('acilis') && !Sahne.aktif;

    // ---------- 2) Orman Kenarı: ilk sisli kayıt fenerinin ışığında, fener yokken ↑ basılı tutarak bağışlanır ----------
    yeni('kenar', { dusman: true });
    const sis = Dunya.varliklar.find(v => v.id === 'kenar_1');
    R.ilk_sisli_var = !!sis && sis.T.aile === 'sisli';
    sis.durumAyarla('sersem'); sis.denge = 0;
    Object.assign(Dunya.p, { x: sis.x - 26, y: sis.y, vx: 0 }); kare(2);
    R.kayit_isigi_algilanir = Dilim.kayitIsigi(Dunya, sis) && !Game.save.world.esya.fener;
    const kayitOnce = JSON.stringify(Game.save.world.kayit);
    kare(100, i => ({ yukariBasili: true, yukari: i === 0 }));          // bir kez basılır, sonra basılı tutulur
    R.isikta_bagislanir = sis.durum === 'bagislandi' && Game.save.world.state.dusman.kenar_1 === 'bagisla' && Game.save.world.state.koy.pencere === 1;
    R.isikta_yukari_kayit_degil = JSON.stringify(Game.save.world.kayit) === kayitOnce;
    R.isikta_yag_harcanmaz = Game.save.world.yag === YAG_MAX;
    yaziBitir();

    // ---------- 3) yedi kuzen (Pıtırcık) ----------
    yeni('kamp');
    R.pitircik_kampta = Kisi.odadakiler('kamp').some(n => n.id === 'pitircik');
    const P = Kisi.odadakiler('kamp').find(n => n.id === 'pitircik');
    Object.assign(Dunya.p, { x: P.x - 18, y: P.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir();
    R.kuzen_gorevi_baslar = !!Gorev.durum('kuzenler') && Gorev.durum('kuzenler').asama === 'dort';
    const kuzen = (id, nasil) => { const e = new Dusman('oduncu', id.replace(/_\d+$/, ''), 2, 10, id); Dunya.dusmanOldu(e, nasil); yaziBitir(); };
    kuzen('kenar_1', 'bagisla'); kuzen('kamp_0', 'bagisla'); kuzen('kamp_2', 'bitir'); kuzen('sisli_gecit_0', 'bagisla');
    R.kuzen_uc_karar_yok = !Anlati.oldu('secim:kuzenler') && Dilim.kuzenSay('bagisla') === 3 && Dilim.kuzenSay('bitir') === 1;
    kuzen('sisli_koru_0', 'bagisla');
    R.kuzen_dort_kurtulur = Anlati.kosul('secim:kuzenler=kurtuldu') && Kisi.yer('pitircik').oda === 'koy_sokak' && Gorev.durum('kuzenler').bitti;
    yeni('kamp');
    for (const id of ['kenar_1', 'kamp_0', 'kamp_2', 'sisli_gecit_0']) kuzen(id, 'bitir');
    R.kuzen_dort_olurse_yalniz = Anlati.kosul('secim:kuzenler=kayboldu') && Kisi.durumu('pitircik') === 'yalniz' && Kisi.gorunur('pitircik') && Kisi.yer('pitircik').oda === 'kamp';
    // emanet: tanışınca düdük
    yeni('kamp'); const P2 = Kisi.odadakiler('kamp').find(n => n.id === 'pitircik');
    Object.assign(Dunya.p, { x: P2.x - 18, y: P2.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir();
    R.pitircik_emanet = Game.save.world.state.pitircikDudugu === true;
    // ikinci sahne (Oduncu Yamacı): mektup ve söz; sırtta bir gölge
    git('kamp_yamac', 14, 11); yaziBitir(); kare(2);
    R.yamac_sahnesi = !!Sahne.aktif && g('yamac'); sahneBitir(); kare(80);
    R.yamac_soz = Anlati.oldu('pitircik_soz');

    // ---------- 3b) Pıtırcık'ın ölümü: üç sürüm (kuzenlere göre); her oynayışta ölür ----------
    const olumKur = (kuzenSonuc) => { yeni('koy_bahce'); Object.assign(Game.save.world.state.gorulen, { onsoz: true, kule: true, toren: true, acilis: true, ninni_cozuldu: true, donus: true });
      Anlati.olay('pitircik_gordu'); if (kuzenSonuc) Anlati.secim('kuzenler', kuzenSonuc, 'deneme'); Dilim.durumUygula(Dunya); git('koy_sokak', 27, 10); kare(2);
      const basladi = !!Sahne.aktif; let s = ''; for (let i = 0; i < 6000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) {
        if (Secenek.aktif) { if (Dunya.yazi) Dunya.sonrakiYazi(); else Secenek.sec(0); } else if (Dunya.yazi) { s += Dunya.yazi.metin + '\n'; Dunya.sonrakiYazi(); } else kare(1); }
      kare(60); telsizBitir(); return { basladi, s }; };
    let o = olumKur('kurtuldu');
    R.olum_kavusur = o.basladi && /dördü geldi/.test(o.s) && Anlati.h.kanit.g_mektubu === true && Anlati.h.olay.pitircik_oldu.sonuc === 'kavusur';
    R.olum_npc_kaydi = Kisi.durumu('pitircik') === 'olu_kavusur' && !Kisi.gorunur('pitircik') && Kisi.izler('koy_sokak').some(n => n.id === 'pitircik');
    R.olum_karar_intikam = Anlati.kosul('secim:pitircik_hesap=intikam') && Itibar.al('saray') <= -15;
    R.olum_telsiz_uclu = (Anlati.h.said.pitircik_eftu === 1 || Anlati.h.said.pitircik_eftu_sus === 1) && ['pitircik_mete', 'pitircik_esref'].every(k => Anlati.h.said[k] === 1) && Game.save.rupt.eftu >= 10;   // derinlik turu 6 (T-5): Eftu güvene göre söyler ya da susar
    R.olum_perde_sonu = Anlati.oldu('dilim_bitti') && Game.save.world.state.dudukMiras === true;
    // ölümden sonra kuzenler bitse de geri gelmez; kimse onunla yaşıyormuş gibi konuşmaz
    Anlati.secim('kuzenler', 'kurtuldu', 'sonradan'); Kisi.olayaGore('secim:kuzenler=kurtuldu');
    R.olum_kalici = !Kisi.gorunur('pitircik') && !Tepki.adaylar('npc', { kim: 'pitircik' }).length;
    // son mektup (tuhaf son "Teslim Edilemedi"): çantası köyde
    const iz = Kisi.izler('koy_sokak').find(n => n.id === 'pitircik');
    Object.assign(Dunya.p, { x: iz.x - 5, y: iz.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir(['Mektubu aç.']);
    R.mektup_tuhaf_son = Anlati.oldu('tuhaf_mektup');
    o = olumKur('kayboldu');
    R.olum_yalniz = o.basladi && /Geç kaldın/.test(o.s) && !Anlati.h.kanit.g_mektubu && Anlati.oldu('mektup_saray') && Kisi.durumu('pitircik') === 'olu_yalniz';
    o = olumKur(null);
    R.olum_yarim = o.basladi && /Yarısını/.test(o.s) && Anlati.h.kanit.g_mektubu_yarim === true && Anlati.oldu('mektup_eksik') && Kisi.durumu('pitircik') === 'olu_yarim';
    R.olum_karar_sessiz = (() => { Anlati.h.olay = {}; Anlati.h.secim = []; Game.save.world.state.gorulen.donus = true; git('koy_bahce', 4, 10); git('koy_sokak', 27, 10); kare(2);
      for (let i = 0; i < 6000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) { if (Secenek.aktif) Secenek.sec(Secenek.aktif.L.length - 1); else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); }
      return Anlati.kosul('secim:pitircik_hesap=sessiz'); })();
    R.olum_kilitlemez = (() => { const S = dunyaErisim({ kapilar: { sisli_gecit_C: true, ninni_yuva_R: true } }); return S.odaDugum.kamp > 0 && S.odaDugum.koy_meydan > 0 && S.odaDugum.ninni_yuva > 0; })();

    // ---------- 4) dört dize (bilgi kapısı) ve Fısıltı Ağacı ----------
    yeni('kayin_govde');
    const N1 = Dunya.aktif.nesneler.find(n => n.tip === 'N');
    Object.assign(Dunya.p, { x: N1.x - 5, y: N1.y - 30, vx: 0 }); kare(2);
    R.dize_istem = Dunya.yakinNesne && /kazıntı/.test(Dunya.yakinNesne.ist);
    kare(1, { yukari: true }); yaziBitir();
    R.dize_bir = !!Dilim.dize()[1] && Dilim.dizeSay() === 1;
    git('kayin_dal', 40, 11); kare(2);
    R.dize_fenersiz_gorunmez = !Dunya.yakinNesne || !/kazıntı/.test(Dunya.yakinNesne.ist);
    Game.save.world.esya.fener = true; kare(2, { fener: true }); kare(1, { fener: true, yukari: true }); yaziBitir();
    R.dize_fenerle_okunur = !!Dilim.dize()[2];
    // Fısıltı Ağacı: sır yoksa satmaz; sır varsa bir dize verir (sır yayılır)
    git('kayin_govde', 8, 14); kare(2);
    R.agac_istem = Dunya.yakinNesne && /Fısıltı Ağacı/.test(Dunya.yakinNesne.ist);
    kare(1, { yukari: true }); R.agac_sirsiz_bos = /Senin henüz sırrın yok/.test(Dunya.yazi && Dunya.yazi.metin); yaziBitir();
    Anlati.h.kanit.ninni_defter = true;
    kare(1); kare(1, { yukari: true }); sahneBitir([0]);
    R.agac_sir_karsiligi_dize = Dilim.dizeSay() === 3 && Anlati.oldu('sir_satildi_ninni_defter') && Itibar.al('saray') === -5;
    // Sisli Koru: Doğan'ın enkazı (Göko'nun kişisel sahnesi), üç unutulmuş ad, kristal damar
    git('sisli_koru', 38, 10); yaziBitir(); kare(2);
    R.enkaz_sahnesi = !!Sahne.aktif && g('enkaz'); sahneBitir();
    R.enkaz_olayi = Anlati.oldu('dogan_enkaz');
    telsizBitir(); R.enkaz_mete_susar = Anlati.h.said.goko_enkaz === 1;
    const A = Dunya.aktif.nesneler.filter(n => n.tip === 'A');
    for (const n of A) { Object.assign(Dunya.p, { x: n.x - 5, y: n.y - 30, vx: 0 }); kare(2, { fener: true }); kare(1, { fener: true, yukari: true }); yaziBitir(); }
    R.koru_uc_ad = ['hamdi', 'necla', 'ilyas'].every(a => Game.save.world.adlar.includes(a));
    const W = Dunya.aktif.nesneler.find(n => n.tip === 'W');
    Object.assign(Dunya.p, { x: W.x - 5, y: W.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true });
    R.sonra_donerim_kristal = /Yankı Çanı/.test(Dunya.yazi && Dunya.yazi.metin) && Anlati.oldu('sonra_kristal'); yaziBitir();
    R.sonra_donerim_uc_nokta = Object.values(ORMAN.odalar).filter(o => o.sonra && o.harita.some(s => s.includes('W'))).length >= 3;

    // ---------- 5) Ninni Ana: öldürmeden (dört dize) ----------
    yeni('ninni_yuva', { dusman: true });
    R.boss_bekler = !!Dilim.boss && Dilim.boss.durum === 'bekle' && Dunya.varliklar.includes(Dilim.boss);
    for (const i of [1, 2, 3, 4]) Dilim.dize()[i] = true;
    const NN = Kisi.odadakiler('ninni_yuva').find(n => n.id === 'ninni');
    Object.assign(Dunya.p, { x: NN.x - 18, y: NN.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir(['Ninniyi söyle.']);
    kare(120); sahneBitir(); kare(60);
    R.ninni_uyur = Anlati.kosul('secim:ninni=uyut') && Kisi.durumu('ninni') === 'uyudu' && Gorev.durum('ninni').sonuc === 'uyut';
    R.merve_bulunur = Anlati.oldu('merve_bulundu') && Kisi.yer('merve').oda === 'koy_bahce' && Kisi.durumu('melisa') === 'evde';
    R.kestirme_acilir = Dunya.kapiAcik('ninni_yuva_R') && Dunya.odalar.ninni_yuva.fizik('R') === '.' && g('ninni_cozuldu');
    R.boss_cozulunce_gider = !Dunya.varliklar.some(v => v instanceof NinniBoss);
    // kestirme: Kök Yolu'nun kuyusu, kol aşağıdan açar
    git('kok_yolu', 9, 2); kare(2);
    const L = Dunya.aktif.nesneler.find(n => n.tip === 'L'); Object.assign(Dunya.p, { x: L.x - 5, y: L.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); yaziBitir();
    R.kuyu_kapagi_acilir = Dunya.kapiAcik('kok_yolu_D');
    // köye dönüş: seçimlerin sonucu
    git('koy_bahce', 4, 10); kare(2);
    R.donus_sahnesi = !!Sahne.aktif && g('donus');
    let satir = ''; for (let i = 0; i < 4000 && (Sahne.aktif || Dunya.yazi); i++) { if (Dunya.yazi) { satir += Dunya.yazi.metin + '\n'; Dunya.sonrakiYazi(); } else kare(1); }
    R.donus_sonuclari = /pencere yanıyor/.test(satir) && /uzaktan bir ninni/.test(satir) && /Köy Yolu/.test(satir) && !/Pıtırcık/.test(satir);
    R.donus_merve_evde = Kisi.odadakiler('koy_bahce').some(n => n.id === 'merve') && Kisi.odadakiler('koy_bahce').some(n => n.id === 'melisa');

    // ---------- 6) Ninni Ana: dövüş (boss) ve Bitir ----------
    yeni('ninni_yuva', { dusman: true });
    const B = Dilim.boss;
    Object.assign(Dunya.p, { x: 30 * TS, y: 13 * TS - 30, vx: 0 }); kare(2);
    KISI_VERI.ninni.eylemler.find(e => /Merve'yi geri ver/.test(e.metin)).fn(); yaziBitir();
    R.boss_savas_baslar = B.savasta && !Kisi.gorunur('ninni');
    // saldırıların hepsinin okunur uyarısı var (kol, dalga, beşik): en az 26 kare
    const goruldu = {}; let enAzUyari = 999, uyariT = 0, onceki = '';
    Dunya.p.dokunulmazT = 99999;
    for (let i = 0; i < 1400; i++) { kare(1); if (Dunya.p.can < Dunya.p.canMax) Dunya.p.can = Dunya.p.canMax; Dunya.p.dokunulmazT = 99999; yaziBitir();
      const d = B.durum; if (d.endsWith('_uyari')) { if (d !== onceki) uyariT = 0; uyariT++; } else if (onceki.endsWith('_uyari')) { enAzUyari = Math.min(enAzUyari, uyariT); goruldu[onceki] = true; }
      onceki = d; }
    R.boss_uc_saldiri = goruldu.kol_uyari && goruldu.dalga_uyari && goruldu.besik_uyari;
    R.boss_uyari_okunur = enAzUyari >= 18;                         // sağlamlaştırma: ninniden sonraki kol 18 kare (GDD: en az 18); diğerleri ≥ 24
    // vuruşlar canını düşürür; toparlanırken dengesi daha çok düşer; yarı canda hızlanır; can bitince yıkılır, ölmez
    B.can = B.T.can; B.durumAyarla('toparlan'); const d0 = B.denge; B.vurul(1, { yon: 1, denge: 1, itme: 1 });
    R.boss_toparlanirken_acik = B.denge === d0 - 2;
    B.can = B.T.can / 2 - 1; B.durumAyarla('yuz'); kare(1); R.boss_faz_iki = B.faz === 2;
    B.can = 1; B.durumAyarla('toparlan'); B.vurul(3, { yon: 1, denge: 1, itme: 1 }); yaziBitir();     // açıkken (zırh dışı)
    R.boss_yikilir_olmez = B.durum === 'yikildi' && !Anlati.oldu('secim:ninni');
    kare(2); R.boss_yikilinca_secenek = !!Secenek.aktif && Secenek.aktif.L.some(x => x.metin === 'Bitir.');
    sahneBitir(['Bitir.']); kare(120); sahneBitir(); kare(100);
    R.boss_bitir = Anlati.kosul('secim:ninni=bitir') && Kisi.durumu('ninni') === 'olduruldu' && Kisi.izler('ninni_yuva').some(n => n.id === 'ninni') && Game.save.world.state.koy.mezar >= 1;
    R.boss_bitir_merve = Anlati.oldu('merve_bulundu') && Dunya.kapiAcik('ninni_yuva_R');

    // ---------- 7) Tarikat öncüsü: orman parçası (dört yol) ve Mete'nin sofrası ----------
    yeni('kayin_dibi');
    const O = Kisi.odadakiler('kayin_dibi').find(n => n.id === 'oncu');
    Object.assign(Dunya.p, { x: O.x - 18, y: O.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir(['Ninni Ana']);
    R.parca_soz = Game.save.shards.p1 === 'oyuncu' && Anlati.oldu('ninni_soz') && Anlati.kosul('secim:orman_parcasi=soz');
    telsizBitir(); R.mete_sofrasi = Anlati.h.said.mete_sofra === 1 && Game.save.rupt.mete >= 3;
    Anlati.secim('ninni', 'hatirlat', 'deneme'); Dilim.ninniCozuldu(Dunya); sahneBitir();
    R.soz_bozulunca_tarikat = Anlati.oldu('ninni_soz_bozuldu') && Itibar.al('tarikat') <= -25;
    yeni('kayin_dibi'); const O2 = Kisi.odadakiler('kayin_dibi').find(n => n.id === 'oncu');
    Object.assign(Dunya.p, { x: O2.x - 18, y: O2.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir(['Parçayı bana']);
    R.parca_zorla = Game.save.shards.p1 === 'oyuncu' && !Kisi.gorunur('oncu') && Itibar.al('tarikat') === -30;

    // ---------- 8b) ses ve ipuçları: ortam seçimi bölgeye ve duruma göre; ipucu bir kez ----------
    yeni('koy_meydan'); const sec = id => { Dunya.aktif = Dunya.odalar[id]; return Ses.ortamSec(Dunya); };
    const once = [sec('koy_meydan'), sec('kenar'), sec('sisli_gecit'), sec('kayin_govde'), sec('ninni_yuva')].join();
    Game.save.world.state.gorulen.toren = true; const sonra = sec('koy_sokak');
    R.ses_ortam_secimi = once === 'senlik,orman,sisli,ic,yuva' && sonra === 'karanlik';
    let sesHata = false; try { Ses.tick(Dunya); Ses.tema('ninni'); Ses.tema(null); Ses.sus(1); Ses.ortam(null); } catch (e) { sesHata = true; }
    R.ses_baglamsiz_hatasiz = !sesHata;
    yeni('kenar'); Telsiz.sifirla();
    R.ipucu_bir_kez = Dilim.ipucu('deneme', 'x') === true && (Telsiz.sifirla(), Dilim.ipucu('deneme', 'x')) === false;
    Telsiz.sifirla(); Object.assign(Dunya.p, { x: 7 * TS - 10 }); kare(3);
    R.ipucu_kayit_feneri = Game.save.world.state.gorulen.ip_kayit === true;
    Telsiz.sifirla();

    // ---------- 8) erişim: yeni nesneler (dize, sonra, ağaç, sahne, adlar) ulaşılabilir ----------
    const kapilar = { sisli_gecit_C: true, mum_sofrasi_T: true, ninni_yuva_R: true };
    const S = dunyaErisim({ kapilar, fener: true });
    const Ol = Object.values(Dunya.odalar).filter(r => !r.gizli && !r.magara);
    R.erisim_dilim_nesneleri = Ol.every(r => r.nesneler.filter(n => 'NWIJA'.includes(n.tip)).every(n => S.ulasir(r, n) || (R['erisemez_' + r.id + '_' + n.tip + n.tx] = true, false)));
    // köyden ormana, ormandan Ninni'ye (fenersiz, Mete'nin duvarı yıkık), kestirmeden köye: tek parça dünya
    const S0 = dunyaErisim({ kapilar: { sisli_gecit_C: true } });
    R.erisim_koyden_ninniye = S0.odaDugum.ninni_yuva > 0 && S0.odaDugum.kenar > 0 && S0.odaDugum.koy_kule > 0;
  });
};
