// 4.9 grup itibarı ve grup kapıları; 4.8 ekonomi (aynı dosyada: itibar fiyatı ve dükkânı belirler).
window.grupTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, yeni }) => {
    const sahneBitir = (sec = []) => { for (let i = 0; i < 4000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) {
      if (Secenek.aktif) { const s = sec.length ? sec.shift() : 0; Secenek.sec(typeof s === 'string' ? Secenek.aktif.L.findIndex(x => x.metin.startsWith(s)) : s); } else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    yeni('kenar');
    // tavır, gizli grup
    const tv = v => { Game.save.fac.saray = v; return Itibar.tavir('saray'); };
    R.itibar_tavir = tv(-60) === 'dusman' && tv(-5) === 'soguk' && tv(5) === 'notr' && tv(20) === 'yakin' && tv(60) === 'muttefik';
    Game.save.fac.saray = 0;
    R.itibar_iyeler_gizli = !Itibar.bilinir('iyeler') && Itibar.bilinir('saray') && (Anlati.olay('iyeler_bilinir'), Itibar.bilinir('iyeler'));
    R.itibar_sinir = Itibar.degis('meclis', 500) === 100 && Itibar.degis('meclis', -500) === -100; Game.save.fac.meclis = 0;
    R.itibar_fiyat = Itibar.fiyatCarpani('tarikat') === 1 && (Game.save.fac.tarikat = 50, Itibar.fiyatCarpani('tarikat') < 1) && (Game.save.fac.tarikat = -50, Itibar.fiyatCarpani('tarikat') > 1);
    R.itibar_dukkan = !Itibar.dukkanAcik('tarikat') === (Itibar.al('tarikat') <= HIKAYE_AYAR.itibar.dukkanKapali) && (Game.save.fac.tarikat = 0, Itibar.dukkanAcik('tarikat'));
    Game.save.fac.tarikat = 50; Game.save.fac.bekciler = 45;
    R.itibar_muttefik_ve_ittifak = Itibar.muttefikler().join() === 'tarikat,bekciler' && Itibar.ittifak() === 'tarikat';
    Game.save.fac.tarikat = 0; Game.save.fac.bekciler = 0;

    // grup kapısı: yollar koşula göre; her yol açar ve kendi bedelini öder
    const yollar = () => Itibar.kapiSecenekleri('mum_sofrasi_T').filter(x => !x.kosul || Anlati.kosul(x.kosul)).map(x => x.metin.split(' ')[0]);
    R.kapi_varsayilan_zor_yol_hep_acik = yollar().join() === 'Mumları,Şimdilik';
    Game.save.fac.tarikat = 20; Anlati.h.akce = 30; Game.save.world.efsun = 'golge';
    R.kapi_dort_yol = yollar().length === 5;
    const dene = (bas, kur) => { yeni('sisli_gecit'); Game.save.world.gates.sisli_gecit_C = true; kur(); const U = Dunya.aktif.nesneler.find(n => n.tip === 'U');
      Object.assign(Dunya.p, { x: U.x - 5, y: U.y - 30, vx: 0 }); kare(2); const ist = Dunya.yakinNesne && Dunya.yakinNesne.ist; kare(1, { yukari: true }); sahneBitir([bas]); return ist; };
    const ist = dene('Tarikat', () => { Game.save.fac.tarikat = 20; });
    R.kapi_istemi = ist === 'mum kapısı';
    R.kapi_itibarla = Dunya.kapiAcik('mum_sofrasi_T') && Itibar.al('tarikat') === 20 && Anlati.oldu('kapi_mum_sofrasi_T_itibar');
    dene('Mum parası', () => { Anlati.h.akce = 30; });
    R.kapi_rusvetle = Dunya.kapiAcik('mum_sofrasi_T') && Anlati.h.akce === 5 && Itibar.al('tarikat') === -3;
    dene('Gölge', () => { Game.save.world.efsun = 'golge'; });
    R.kapi_golgeyle = Dunya.kapiAcik('mum_sofrasi_T') && Itibar.al('tarikat') === 0;
    dene('Mumları', () => { });
    R.kapi_zorla = Dunya.kapiAcik('mum_sofrasi_T') && Itibar.al('tarikat') === -15 && Anlati.oldu('kapi_mum_sofrasi_T_zorla');
    // açılan kapıdan yürüyerek Mum Sofrası'na geçilir
    for (let i = 0; i < 200 && Dunya.aktif.id !== 'mum_sofrasi'; i++) kare(1, { sag: true });
    R.kapidan_gecilir = Dunya.aktif.id === 'mum_sofrasi';
    // kapı kapalıyken geçilmez
    yeni('sisli_gecit'); Game.save.world.gates.sisli_gecit_C = true; Object.assign(Dunya.p, { x: 37 * TS, y: 17 * TS - 30, vx: 0 });
    for (let i = 0; i < 200; i++) kare(1, { sag: true });
    R.kapi_kapaliyken_gecilmez = Dunya.aktif.id === 'sisli_gecit';

    // nöbetçi davranışı: Saray'a yakınsan muhafız seni görse de saldırmaz; vurursan biter
    yeni('kamp', { dusman: true }); Game.save.fac.saray = 20;
    Dunya.varliklar = []; const m = new Dusman('muhafiz', 'kamp', 20, 10, 'tm'); m.face = -1; Dunya.varliklar.push(m);
    Object.assign(Dunya.p, { x: 15 * TS, y: 11 * TS - 30, face: 1 }); kare(60);
    R.nobetci_barisci = m.fark < 2 && !m.alarmVerdi;
    m.vurul(1, { arka: true }); kare(10);
    R.nobetci_vurulunca_saldirir = m.saldirildi && !Itibar.barisci(m);
    yeni('kamp', { dusman: true }); Game.save.fac.saray = 0; const m2 = new Dusman('muhafiz', 'kamp', 20, 10, 'tm2'); m2.face = -1; Dunya.varliklar = [m2];
    Object.assign(Dunya.p, { x: 15 * TS, y: 11 * TS - 30, face: 1 }); kare(60);
    R.nobetci_notrde_gorur = m2.fark >= 1;

    // efsun sunağı: grubu düşmansa sönük; alınca grubun küçük hediyesi (bir kez); Yel İyeleri'ni tanıtır
    yeni('sisli_gecit'); Game.save.fac.tarikat = -60;
    const Y = Dunya.aktif.nesneler.find(n => n.tip === 'Y');
    Object.assign(Dunya.p, { x: Y.x - 5, y: Y.y - 30, vx: 0 }); kare(2);
    R.sunak_sonuk_istem = Dunya.yakinNesne && Dunya.yakinNesne.ist === 'sönük sunak';
    kare(1, { yukari: true }); yaziBitir();
    R.sunak_sonuk_alinmaz = Game.save.world.efsun !== 'kor';
    Game.save.fac.tarikat = 0; kare(1, { yukari: true }); yaziBitir();
    R.sunak_alinir_hediye = Game.save.world.efsun === 'kor' && Itibar.al('tarikat') === 3;
    Game.save.world.efsun = null; kare(1, { yukari: true }); yaziBitir();
    R.sunak_hediye_bir_kez = Itibar.al('tarikat') === 3;
    yeni('kayin_govde'); const Yy = Dunya.aktif.nesneler.find(n => n.tip === 'Y');
    Object.assign(Dunya.p, { x: Yy.x - 5, y: Yy.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); yaziBitir();
    R.sunak_yel_iyeleri_tanitir = Anlati.oldu('iyeler_bilinir') && Itibar.al('iyeler') === 3;
    // Mum Sofrası çizilir
    Dunya.testBaslat('mum_sofrasi'); let ok = true; try { Game.draw(); } catch (e) { ok = false; R.cizim = e.message; } R.mum_sofrasi_cizilir = ok;
  });
};

window.ekonomiTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, telsizBitir, yeni }) => {
    const sahneBitir = (sec = []) => { for (let i = 0; i < 4000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) {
      if (Secenek.aktif) { const s = sec.length ? sec.shift() : Secenek.aktif.L.length - 1; Secenek.sec(typeof s === 'string' ? Secenek.aktif.L.findIndex(x => x.metin.startsWith(s)) : s); } else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    yeni('kenar');
    const h = Anlati.h, F = (s, e) => Ekonomi.fiyat(s, e);
    R.eko_baslangic_akce = h.akce === HIKAYE_AYAR.ekonomi.baslangicAkce && h.yagSise === 0;
    // fiyat: ilişki ve borç indirir, itibar (grup satıcısında) indirir/artırır
    const t0 = F('tolga', 'barut'); Iliski.al('tolga').guven = 80; const t1 = F('tolga', 'barut'); Iliski.al('tolga').guven = -80; const t2 = F('tolga', 'barut'); Iliski.al('tolga').guven = 0;
    R.eko_iliski_fiyat = t1 < t0 && t2 > t0;
    const m0 = F('mumcu', 'ekmek') , y0 = F('mumcu', 'yagSise'); Game.save.fac.tarikat = 60; const y1 = F('mumcu', 'yagSise'); Game.save.fac.tarikat = 0;
    R.eko_itibar_fiyat = y1 < y0 && F('tolga', 'barut') === t0;
    // güç dengesi: Saray'ın parça sayısı yağı pahalılaştırır ve kıtlaştırır
    const S = Game.save.shards, yagT = () => [F('tolga', 'yagSise'), Ekonomi.stok('tolga', 'yagSise')];
    S.p2 = null; const [f0, s0] = yagT(); S.p2 = 'saray'; const [f1, s1] = yagT(); S.p1 = S.p3 = 'saray'; const [f3, s3] = yagT();
    R.eko_yag_guc_dengesi = f0 < f1 && f1 < f3 && s0 >= s1 && s1 > s3 && Ekonomi.guc('saray') === 3;
    R.eko_tarikat_presi = (() => { S.p1 = 'tarikat'; S.p2 = S.p3 = null; const a = F('mumcu', 'yagSise'); S.p2 = 'saray'; S.p3 = 'saray'; S.p4 = 'saray'; const b = F('mumcu', 'yagSise'); return a < b; })();
    Object.assign(S, { p1: 'tarikat', p2: 'saray', p3: 'bekciler', p4: 'iyeler' });
    // barut: Saray düşmansa Tolga'da yok
    R.eko_barut_saraya_bagli = Ekonomi.stok('tolga', 'barut') === 3 && (Game.save.fac.saray = -50, Ekonomi.stok('tolga', 'barut') === 0); Game.save.fac.saray = 0;
    // satın alma: akçe düşer, eşya gelir, stok azalır; parası yetmezse seçenek kapalı
    h.akce = 40; const f = F('tolga', 'yagSise'), st = Ekonomi.stok('tolga', 'yagSise');
    R.eko_satin_alma = Ekonomi.al('tolga', 'yagSise') && h.akce === 40 - f && h.yagSise === 1 && Ekonomi.stok('tolga', 'yagSise') === st - 1;
    h.akce = 0; R.eko_parasiz_almaz = !Ekonomi.al('tolga', 'barut') && Game.save.world.barut === 0;
    // Tolga'nın Tezgâhı: konuşma → "Tezgâha bak." → dükkân
    yeni('kenar'); Anlati.h.akce = 50; Anlati.h.said.tolga_ilk = 1;
    const T = Kisi.odadakiler('kenar').find(n => n.id === 'tolga'); Object.assign(Dunya.p, { x: T.x - 20, y: T.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true });
    let dukkan = false; for (let i = 0; i < 400 && !dukkan; i++) { if (Secenek.aktif) { if (/Tolga'nın Tezgâhı/.test((Secenek.aktif.soru || [])[1] || '')) dukkan = true; else Secenek.sec(0); } else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); }
    R.eko_tolga_tezgahi = dukkan && Secenek.aktif.L.length >= 4;
    Secenek.sec(0); R.eko_tezgahta_alinir = Anlati.h.yagSise === 1 && Secenek.aktif && /Tezgâh/.test(Secenek.aktif.soru[1]);
    Secenek.sifirla(); Sahne.sifirla();
    // dükkân kapalı: Tarikat düşmansa Mumcu satmaz
    yeni('mum_sofrasi'); Game.save.fac.tarikat = -50; Ekonomi.dukkanAc('mumcu'); kare(1);
    R.eko_dukkan_kapali = !Secenek.aktif && Dunya.yazi && /satacak bir şeyim yok/.test(Dunya.yazi.metin);
    yaziBitir(); Sahne.sifirla(); Game.save.fac.tarikat = 0;

    // yağın üç kullanımı
    // 1) kendin için: fener boşalınca yedek şişe boşaltılır
    yeni('kenar'); Game.save.world.esya.fener = true; Anlati.h.yagSise = 1; Game.save.world.yag = 0.02;
    kare(3, { fener: true });
    R.yag_kendine = Anlati.h.yagSise === 0 && Game.save.world.yag > 40 && Anlati.oldu('yag_kendine');
    // 2) köye: Kova Nine; söz verildiyse tutulmuş sayılır; üç şişede köye döner (taşınma + iz)
    yeni('kenar'); Anlati.secim('mete_soz', 'soz', 'deneme'); Anlati.h.yagSise = 3; const rm = Kirilma.ham('mete'), mec = Itibar.al('meclis');
    const kv = () => { const K = Kisi.odadakiler('kenar').find(n => n.id === 'kova'); Object.assign(Dunya.p, { x: K.x - 20, y: K.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir(['Bir şişe']); };
    kv();
    R.yag_koye = Game.save.world.state.koy.yag === 1 && Itibar.al('meclis') === mec + 4 && Anlati.oldu('mete_soz_tutuldu') && Kirilma.ham('mete') === Math.max(0, rm - 10);
    telsizBitir(); R.yag_koye_mete_telsizi = Anlati.h.said.mete_soz_tutuldu === 1;
    kv(); kv();
    R.yag_koye_uc_sise_kova_doner = Game.save.world.state.koy.yag === 3 && Kisi.durumu('kova') === 'tasindi' && !Kisi.gorunur('kova') && Kisi.izler('kenar').some(n => n.id === 'kova');
    // 3) kanıt için: Z noktası fener yanarken, bir şişe → kanıt (ve bir ad)
    yeni('mum_sofrasi'); Game.save.world.esya.fener = true; Anlati.h.yagSise = 1;
    const Z = Dunya.aktif.nesneler.find(n => n.tip === 'Z');
    Object.assign(Dunya.p, { x: Z.x - 5, y: Z.y - 30, vx: 0 }); kare(2, { fener: true });
    R.kanit_istem_fenerle = Dunya.yakinNesne && Dunya.yakinNesne.ist === 'uzun yak';
    kare(1, { yukari: true, fener: true }); sahneBitir([0]);
    R.kanit_yakilir = Anlati.h.kanit.tarikat_huzur && Anlati.h.yagSise === 0 && Game.save.world.adlar.includes('bekir') && Itibar.al('tarikat') === -5;
    yeni('kamp'); Game.save.world.esya.fener = true; Anlati.h.yagSise = 0;
    const Zk = Dunya.aktif.nesneler.find(n => n.tip === 'Z'); Object.assign(Dunya.p, { x: Zk.x - 5, y: Zk.y - 30, vx: 0 }); kare(2, { fener: true });
    R.kanit_sisesiz_okunmaz = Dunya.yakinNesne.ist === 'incele' && (kare(1, { yukari: true, fener: true }), yaziBitir(), !Anlati.h.kanit.ninni_defter);
    Anlati.h.yagSise = 1; kare(2, { fener: true }); kare(1, { yukari: true, fener: true }); sahneBitir([1]);
    R.kanit_yagi_saklamak_secilebilir = !Anlati.h.kanit.ninni_defter && Anlati.h.yagSise === 1;

    // sır satmak: Eftu'nun paketi → akçe, Eftu duyar (kırılma +20, güven kalıcı 15 tavan)
    yeni('kenar'); Anlati.h.kanit.paket_itiraf = true; Anlati.h.akce = 0; const re = Kirilma.ham('eftu');
    Ekonomi.sirSat('tolga'); Secenek.sec(0); telsizBitir();
    R.sir_satma = Anlati.h.akce === 20 && Kirilma.ham('eftu') === re + 20 && Iliski.bag('eftu', 'goko').guven <= 15 && Iliski.kilitli('bag:eftu-goko', 'guven') && Anlati.h.said.eftu_satildi === 1;
    // Sisten Dönen'in borcu: teşekkür olarak yağ şişesi (Borç boyutu)
    yeni('kenar'); Game.save.world.state.merhamet.bagisla = 1; Anlati.h.yagSise = 0;
    const D = Kisi.odadakiler('kenar').find(n => n.id === 'donen'); Object.assign(Dunya.p, { x: D.x - 20, y: D.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir(['Teşekkür']);
    R.borc_odenir = Anlati.h.yagSise === 1 && Iliski.al('donen').borc === 0;
    // yeni eşyalar odalarda: akçe keseleri ve yağ şişeleri
    const esyalar = Object.values(ORMAN.odalar).flatMap(o => o.esya || []);
    R.eko_kaynaklar_odalarda = esyalar.filter(e => e === 'akce').length >= 2 && esyalar.filter(e => e === 'yagSise').length >= 2;
  });
};
