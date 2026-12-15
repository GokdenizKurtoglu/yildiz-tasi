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
