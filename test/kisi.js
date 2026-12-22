// 4.4 NPC veritabanı testleri (npcTests'in yeni dünya sürümü): veri bütünlüğü, görünme, durum değişimi, taşınma, ölüm, iz, konuşma, kayıt.
window.kisiTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, yeni }) => {
    const ids = Object.keys(KISI_VERI);
    R.kisi_veri_alanlari = ids.every(id => { const V = KISI_VERI[id]; return V.ad && V.gorunus && V.kisilik && Figur.TIP[V.figur] && ['konus', 'satici', 'gorev'].includes(V.tur) && ORMAN.konusmaci[V.konusmaci || id]; });
    R.kisi_yerler_gecerli = ids.every(id => { const V = KISI_VERI[id], yerler = [V.yer, ...(V.gecis || []).map(g => g.yer).filter(Boolean)];
      return yerler.every(y => ORMAN.odalar[y.oda] && y.tx >= 0 && y.tx < ORMAN.odalar[y.oda].w && ORMAN.odalar[y.oda].harita[y.ty][y.tx] !== '#' && '#D='.includes(ORMAN.odalar[y.oda].harita[y.ty + 1][y.tx])); });
    R.kisi_durum_figurleri = ids.every(id => Object.values(KISI_VERI[id].durumlar || {}).every(D => !D.figur || Figur.TIP[D.figur]));
    R.kisi_en_az_bes = ids.length >= 5;
    yeni('kenar');
    // görünme koşulu: Sisten Dönen ancak bir sisli bağışlanınca
    R.kisi_gorunme_kosulu = !Kisi.gorunur('donen') && (Game.save.world.state.merhamet.bagisla = 1, Kisi.gorunur('donen'));
    R.kisi_odada = Kisi.odadakiler('kenar').map(n => n.id).sort().join() === 'donen,kova,tolga';
    // konuşma: ilk tanışma tek seferlik, sonra tavra göre genel satır
    const T = Kisi.odadakiler('kenar').find(n => n.id === 'tolga');
    Object.assign(Dunya.p, { x: T.x - 20, y: T.y - 30, vx: 0 }); kare(2);
    R.kisi_istem = Dunya.yakinNesne && /Tolga Hoca ile konuş/.test(Dunya.yakinNesne.ist);
    kare(1, { yukari: true }); kare(1);
    R.kisi_ilk_tanisma = Dunya.yazi && /Kimin oğluydun/.test(Dunya.yazi.metin) && Anlati.oldu('tolga_gordu');
    yaziBitir(); Secenek.sifirla(); Sahne.sifirla();
    const s1 = Kisi.satirlar('tolga').satirlar[0][1];
    Iliski.al('tolga').guven = 60; const s2 = Kisi.satirlar('tolga').satirlar[0][1];
    Iliski.al('tolga').guven = -60; const s3 = Kisi.satirlar('tolga').satirlar[0][1];
    R.kisi_tavra_gore_satir = KISI_VERI.tolga.diyalog.mesafeli.some(x => x[1] === s1) && KISI_VERI.tolga.diyalog.dost.some(x => x[1] === s2) && s3 === 'Bugün kapalıyım. Sana.';
    Iliski.al('tolga').guven = 0;
    // durum değişimi: Ninni'nin Tarikat'a teslimi → Ninni ölür (iz kalır), Sisten Dönen ölür, Tolga taşınır, Mum Bacı yerinde
    Anlati.secim('ninni', 'teslim', 'deneme');
    R.kisi_olum = Kisi.durumu('ninni') === 'olu' && !Kisi.gorunur('ninni') && Kisi.izler('ninni_yuva').some(n => n.id === 'ninni');
    R.kisi_olum_baska_npc = Kisi.durumu('donen') === 'olu' && Kisi.izler('kenar').some(n => n.id === 'donen' && /Tarikat mumu/.test(n.metin));
    R.kisi_tasinma = Kisi.yer('tolga').oda === 'mum_sofrasi' && Kisi.odadakiler('mum_sofrasi').some(n => n.id === 'tolga') && !Kisi.odadakiler('kenar').some(n => n.id === 'tolga');
    R.kisi_tasinan_iz_birakmaz = !Kisi.izler('kenar').some(n => n.id === 'tolga');
    R.kisi_tasinan_yeni_satir = /Tezgâh nereye/.test(Kisi.satirlar('tolga').satirlar[0][1]);
    R.kisi_olu_konusmaz = !Tepki.adaylar('npc', { kim: 'ninni' }).length || !Kisi.gorunur('ninni');
    R.kisi_gecis_bir_kez = (() => { Kisi.kayit('tolga').yer = { oda: 'kenar', tx: 19, ty: 10 }; Kisi.olayaGore('secim:ninni=teslim'); return Kisi.yer('tolga').oda === 'kenar'; })();
    // öbür yol: hatırlatma → Ninni insan olur (görünüş değişir), Mum Bacı kaybolur (iz)
    yeni('ninni_yuva');
    Anlati.secim('ninni', 'hatirlat', 'deneme');
    R.kisi_hal_degisimi = Kisi.durumu('ninni') === 'hatirladi' && Kisi.figur('ninni') === 'ninni_insan' && Kisi.gorunur('ninni') && /Ayaz/.test(Kisi.satirlar('ninni').satirlar[0][1]);
    R.kisi_kayip = Kisi.durumu('mumbaci') === 'kayip' && Kisi.izler('sisli_gecit').some(n => n.id === 'mumbaci');
    // iz incelenir
    yeni('sisli_gecit'); Anlati.secim('ninni', 'hatirlat', 'deneme');
    const iz = Kisi.izler('sisli_gecit')[0];
    Object.assign(Dunya.p, { x: iz.x - 5, y: iz.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true });
    R.kisi_iz_incelenir = Dunya.yazi && /Mum Bacı/.test(Dunya.yazi.metin) && Anlati.oldu('iz_mumbaci');
    yaziBitir();
    // kayıtta korunur
    Dunya.kaydet(); const g = Kayit.yukle();
    R.kisi_kayitta = g.hikaye.npc.ninni.durum === 'hatirladi' && g.hikaye.npc.mumbaci.durum === 'kayip';
    // bütün odalar NPC'lerle çizilir
    let ok = true; for (const id of Object.keys(ORMAN.odalar)) { Dunya.testBaslat(id); Game.save.world.state.merhamet.bagisla = 1; try { Game.draw(); } catch (e) { ok = false; R['cizim_' + id] = e.message; } }
    R.kisi_cizim_hatasiz = ok;
  });
};

/* 4.6 görev sistemi: çok aşamalı, gizli hedef, ikilem; Ninni ikileminin iki sonucu da kalıcı */
window.gorevTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, telsizBitir, yeni }) => {
    const sahneBitir = (sec = []) => { for (let i = 0; i < 4000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif); i++) {
      if (Secenek.aktif) { const s = sec.length ? sec.shift() : Secenek.aktif.L.length - 1; Secenek.sec(typeof s === 'string' ? Secenek.aktif.L.findIndex(x => x.metin.startsWith(s)) : s); } else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    const konus = (oda, id, sec) => { if (Dunya.aktif.id !== oda) Dunya.testBaslat(oda); const N = Kisi.odadakiler(oda).find(n => n.id === id);
      Object.assign(Dunya.p, { x: N.x - 18, y: N.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir(sec); };
    R.gorev_veri = Object.values(HIKAYE_VERI.gorev).every(G => G.ad && G.asamalar.length >= 3 && G.asamalar.some(A => A.id === G.bitis)) && Object.keys(HIKAYE_VERI.gorev).length >= 3;
    // ikilem yolu A: teslim
    yeni('ninni_yuva');
    R.gorev_baslamadan_yok = !Gorev.durum('ninni');
    konus('ninni_yuva', 'ninni');
    const D = Gorev.durum('ninni');
    R.gorev_baslar = D && D.tamam.buldu && D.asama === 'tarikat';
    R.gorev_ninni_karar_secenegi_yok = Anlati.h.gorev.ninni && !Anlati.oldu('secim:ninni');
    konus('sisli_gecit', 'mumbaci');
    R.gorev_ikinci_asama = Gorev.durum('ninni').tamam.tarikat && Gorev.durum('ninni').asama === 'karar';
    R.gorev_gizli_hedef_gizli = !Gorev.liste().find(g => g.id === 'ninni').asamalar.some(A => /baskın defteri/.test(A.metin));
    Game.save.world.state.merhamet.bagisla = 1;
    konus('ninni_yuva', 'ninni', ['Tarikat']);
    const fa = { ...Game.save.fac };
    R.ikilem_teslim_kalici = Anlati.kosul('secim:ninni=teslim') && Kisi.durumu('ninni') === 'olu' && Kisi.durumu('donen') === 'olu' && Kisi.yer('tolga').oda === 'mum_sofrasi'
      && fa.tarikat === 20 && Game.save.world.state.ormanTarikatin === true && Game.save.world.state.koy.ekmek === 1 && Ekonomi.guc('tarikat') === 2;
    R.ikilem_teslim_gorev_biter = Gorev.durum('ninni').bitti && Gorev.durum('ninni').sonuc === 'teslim' && /Tarikat/.test(Gorev.liste().find(g => g.id === 'ninni').sonucMetin);
    telsizBitir(); R.ikilem_teslim_telsiz = Anlati.h.said.mete_ninni === 1;
    R.ikilem_teslim_ad_kaybolur = !Game.save.world.adlar.includes('gulsum') && !Kisi.gorunur('ninni');
    R.ikilem_tek_kez = Gorev.ninni('hatirlat') === false;
    // ikilem yolu B: hatırlat (gizli hedef: kamptaki baskın defteri, bir şişe yağla)
    yeni('kamp'); Game.save.world.esya.fener = true; Anlati.h.yagSise = 1;
    const Z = Dunya.aktif.nesneler.find(n => n.tip === 'Z'); Object.assign(Dunya.p, { x: Z.x - 5, y: Z.y - 30, vx: 0 }); kare(2, { fener: true }); kare(1, { yukari: true, fener: true }); sahneBitir([0]);
    konus('ninni_yuva', 'ninni');
    R.gizli_hedef_bulununca_gorunur = Gorev.liste().find(g => g.id === 'ninni').asamalar.some(A => A.gizli && A.tamam && /Ayaz/.test(A.metin));
    konus('ninni_yuva', 'ninni', ['"Ayaz."']);
    R.ikilem_hatirlat_kalici = Anlati.kosul('secim:ninni=hatirlat') && Kisi.durumu('ninni') === 'hatirladi' && Kisi.figur('ninni') === 'ninni_insan' && Kisi.durumu('mumbaci') === 'kayip'
      && Game.save.world.adlar.includes('gulsum') && Anlati.h.kanit.baskin_tanigi && Itibar.al('saray') === -10 && Itibar.al('bekciler') === 10 && Game.save.world.state.ninniUyanik;
    telsizBitir(); R.ikilem_hatirlat_eftu_baglantisi = Anlati.h.said.eftu_mutfak === 1;
    R.ikilem_hatirlat_tolga_yerinde = Kisi.yer('tolga').oda === 'kenar' && Kisi.durumu('donen') !== 'olu';
    // iki sonuç farklı kalıcı izler bırakır ve kayıtta durur
    Dunya.kaydet(); const g = Kayit.yukle();
    R.ikilem_kayitta = g.hikaye.gorev.ninni.sonuc === 'hatirlat' && g.hikaye.npc.ninni.durum === 'hatirladi' && g.world.adlar.includes('gulsum');
    // diğer görevler: getirme (Kova) ve soruşturma (Saadet)
    yeni('kenar'); Anlati.h.yagSise = 3; for (let i = 0; i < 3; i++) konus('kenar', 'kova', ['Bir şişe']);
    R.gorev_getirme = Gorev.durum('kova').bitti;
    yeni('kenar'); Game.save.world.adlar.push('saadet'); Game.save.world.state.merhamet.bagisla = 1; konus('kenar', 'donen');
    R.gorev_sorusturma = Gorev.durum('saadet').bitti;
  });
};

/* 4.7 Defter: seçim geçmişi, Unutulanlar Defteri, sonlar ekranı (kayıttan doğru doluyor) */
window.defterTests = function () {
  return hikayeKorumali((R, { kare, yeni }) => {
    yeni('kenar');
    const S = id => Defter.satirlar(id).map(x => x[0]).join(' | ');
    R.defter_bos_hali = /Henüz bir iş yok/.test(S('gorev')) && /Henüz bir karar/.test(S('secim')) && /0 \/ 30/.test(S('ad'));
    Anlati.secim('eftu_sandik', 'inan', 'Eftu\'ya inandın.'); Anlati.h.perde = 2; Anlati.secim('x', 'y', 'İkinci karar.');
    R.defter_secim_gecmisi_yeniden_eskiye = /^2\. perde · İkinci karar\. \| 1\. perde · Eftu'ya inandın\./.test(S('secim'));
    Game.save.world.adlar.push('saadet', 'gulsum');
    R.defter_unutulanlar = /2 \/ 30/.test(S('ad')) && /Saadet · Sisli Geçit/.test(S('ad')) && /Gülsüm/.test(S('ad'));
    Anlati.olay('ninni_gordu');
    R.defter_gorevler = /Ninni/.test(S('gorev')) && /✓ Geçidin altında/.test(S('gorev')) && !/baskın defteri/.test(S('gorev'));
    Game.save.fac.saray = -60;
    R.defter_gruplar_tavirla = /Kont'un Sarayı · düşman/.test(S('grup')) && /borazan/.test(S('grup')) && !/-60/.test(S('grup')) && /\?\?\?/.test(S('grup'));
    Defter.sayiGoster = true; R.defter_grup_sayi_secenegi = /\(-60\)/.test(S('grup')); Defter.sayiGoster = false;
    Anlati.olay('iyeler_bilinir'); R.defter_gizli_grup_ogrenilince = /Yel İyeleri/.test(S('grup'));
    Son.kaydet({ id: 'mum_isigi', tur: 'ana' });
    R.defter_sonlar = /1 \/ 14/.test(S('son')) && /Mum Işığı · Tarikat yönetiyor/.test(S('son')) && (S('son').match(/\?\?\?/g) || []).length === 13;
    // menüden açılır, sayfalar dolaşılır, çizim hatasız
    Dunya.durdu = true; Dunya.dsec = Dunya.DURDUR.indexOf('Defter'); Input.hit.add('ok'); Dunya.update(); Input.clear();
    R.defter_menuden_acilir = Defter.acik;
    let ok = true; for (let i = 0; i < Defter.SAYFA.length; i++) { Defter.sayfa = i; try { Dunya.drawUI(ctx); } catch (e) { ok = false; R.cizim = e.message; } }
    R.defter_cizilir = ok; Defter.acik = false;
  });
};
