// 4.4 NPC veritabanı testleri (npcTests'in yeni dünya sürümü): veri bütünlüğü, görünme, durum değişimi, taşınma, ölüm, iz, konuşma, kayıt.
window.kisiTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, yeni }) => {
    const ids = Object.keys(KISI_VERI);
    R.kisi_veri_alanlari = ids.every(id => { const V = KISI_VERI[id]; return V.ad && V.gorunus && V.kisilik && Figur.TIP[V.figur] && ['konus', 'satici', 'gorev'].includes(V.tur) && ORMAN.konusmaci[V.konusmaci || id]; });
    R.kisi_yerler_gecerli = ids.every(id => { const V = KISI_VERI[id], yerler = [V.yer, ...(V.gecis || []).map(g => g.yer).filter(Boolean)];
      return yerler.every(y => ORMAN.odalar[y.oda] && y.tx >= 0 && y.tx < ORMAN.odalar[y.oda].w && ORMAN.odalar[y.oda].harita[y.ty][y.tx] !== '#' && '#D'.includes(ORMAN.odalar[y.oda].harita[y.ty + 1][y.tx])); });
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
    R.kisi_olum = Kisi.durumu('ninni') === 'olu' && !Kisi.gorunur('ninni') && Kisi.izler('dusus').some(n => n.id === 'ninni');
    R.kisi_olum_baska_npc = Kisi.durumu('donen') === 'olu' && Kisi.izler('kenar').some(n => n.id === 'donen' && /Tarikat mumu/.test(n.metin));
    R.kisi_tasinma = Kisi.yer('tolga').oda === 'mum_sofrasi' && Kisi.odadakiler('mum_sofrasi').some(n => n.id === 'tolga') && !Kisi.odadakiler('kenar').some(n => n.id === 'tolga');
    R.kisi_tasinan_iz_birakmaz = !Kisi.izler('kenar').some(n => n.id === 'tolga');
    R.kisi_tasinan_yeni_satir = /Tezgâh nereye/.test(Kisi.satirlar('tolga').satirlar[0][1]);
    R.kisi_olu_konusmaz = !Tepki.adaylar('npc', { kim: 'ninni' }).length || !Kisi.gorunur('ninni');
    R.kisi_gecis_bir_kez = (() => { Kisi.kayit('tolga').yer = { oda: 'kenar', tx: 19, ty: 10 }; Kisi.olayaGore('secim:ninni=teslim'); return Kisi.yer('tolga').oda === 'kenar'; })();
    // öbür yol: hatırlatma → Ninni insan olur (görünüş değişir), Mum Bacı kaybolur (iz)
    yeni('dusus');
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
