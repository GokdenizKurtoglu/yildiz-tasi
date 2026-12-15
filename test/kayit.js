// Kayıt sürümleme, göç, onarım ve eski kaydın arşivi testleri (ROADMAP 2.2). Yayına girmez.
// Sahte bir depo kullanır; gerçek localStorage'a dokunmaz (son durum bunu da denetler).
window.kayitTests = function () {
  const R = {}, gercekOnce = JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
  const asil = Kayit.store, asilVer = Kayit.VER, asilGoc = Kayit.GOC;
  const depo = (ilk = {}) => {
    const m = new Map(Object.entries(ilk));
    return { m, get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  };
  const eskiHam = JSON.stringify({ step: 12, best: { '1-1': { avos: 30, bigs: [true, false, true] } }, avo: 77, lives: 2, weapons: ['terlik', 'su'], wsel: 1, mem: { ep: ['x'] } });
  try {
    // 1) boş tarayıcı: temiz kayıt, sürümlü, eski kayıt notu yok
    let D = Kayit.store = depo(), s = Kayit.yukle();
    R.bos_temiz = s.step === 0 && s.ver === SAVE_VER && !s.eskiKayit && Kayit.son.kaynak === 'yok' && D.m.size === 0;

    // 2) eski kayıt arşivlenir, hiç değişmez, yeni oyun temiz başlar
    D = Kayit.store = depo({ 'yildiz-tasi-v2': eskiHam });
    s = Kayit.yukle();
    R.eski_degismedi = D.get('yildiz-tasi-v2') === eskiHam;
    R.eski_arsivde_birebir = D.get(Kayit.ARSIV) === eskiHam;
    R.yeni_oyun_temiz = s.step === 0 && s.avo === 0 && !s.mem && s.ver === SAVE_VER;
    R.eski_not_var = !!(s.eskiKayit && s.eskiKayit.goruldu === false && s.eskiKayit.arsiv === Kayit.ARSIV);
    R.yeni_anahtar_yazilmadi = D.get(SAVE_KEY) === null;          // yüklemek kaydı yazmaz; oyuncu bir şey yapınca yazılır
    // 3) ikinci açılış: ikinci arşiv kopyası yok, not görüldüyse tekrar çıkmaz
    s.eskiKayit.goruldu = true; Kayit.yaz(s);
    const s2 = Kayit.yukle();
    R.arsiv_tek_kopya = D.keys().filter(k => k.startsWith(Kayit.ARSIV)).length === 1;
    R.not_bir_kez = s2.eskiKayit && s2.eskiKayit.goruldu === true;
    R.eski_hala_degismedi = D.get('yildiz-tasi-v2') === eskiHam;
    // 3b) eski kayıt sonradan değişirse (eski sürüm yeniden oynandı) ikinci kopya alınır, ilki ezilmez
    D.set('yildiz-tasi-v2', eskiHam.replace('"avo":77', '"avo":80'));
    Kayit.yukle();
    const arsivler = D.keys().filter(k => k.startsWith(Kayit.ARSIV));
    R.eski_degisince_ikinci_kopya = arsivler.length === 2 && D.get(Kayit.ARSIV) === eskiHam;

    // 4) yeni kayıt yazılıp okunur; bilinmeyen alanlar korunur
    D = Kayit.store = depo();
    s = Kayit.yukle(); s.step = 5; s.avo = 9; s.mem = { ep: ['a', 'b'] }; s.npc = { q: { x: 'aktif' } }; Kayit.yaz(s);
    let o = Kayit.yukle();
    R.yeni_kayit_okunur = o.step === 5 && o.avo === 9 && JSON.stringify(o.mem) === '{"ep":["a","b"]}' && o.npc.q.x === 'aktif' && Kayit.son.kaynak === 'v3';
    R.yazilan_surumlu = JSON.parse(D.get(SAVE_KEY)).ver === SAVE_VER;
    R.temiz_kayitta_onarim_yok = Kayit.son.onarim.length === 0;

    // 5) sürümsüz v3 kaydı: göç + göç öncesi yedek
    const surumsuz = JSON.stringify({ step: 3, avo: 4, best: {}, lives: 3, weapons: ['terlik'], wsel: 0, shop: { kalp: 1, torba: 0, kalkan: 0 }, muted: false, lastChar: 2 });
    D = Kayit.store = depo({ [SAVE_KEY]: surumsuz });
    o = Kayit.yukle();
    R.surumsuz_goc = o.ver === SAVE_VER && o.step === 3 && o.shop.kalp === 1 && Kayit.son.goc.length === SAVE_VER;
    R.goc_oncesi_yedek = D.get(SAVE_KEY + '-yedek-v0') === surumsuz;

    // 6) göç zinciri sırayla çalışır (sahte v1→v2→v3)
    const sira = [];
    const g = Kayit.goc({ ver: 1, a: 1 }, 3, { 1: x => (sira.push(1), { ...x, b: 2 }), 2: x => (sira.push(2), { ...x, c: x.b + 1 }) });
    R.goc_zinciri_sirali = sira.join() === '1,2' && g.s.ver === 3 && g.s.c === 3 && g.yol.join() === '1→2,2→3';
    // eksik göç adımı varsa kayıt atılmaz, karantinaya gider
    Kayit.VER = 3; Kayit.GOC = { 0: x => x };
    D = Kayit.store = depo({ [SAVE_KEY]: JSON.stringify({ ver: 1, step: 2 }) });
    o = Kayit.yukle();
    R.goc_eksikse_karantina = Kayit.son.kaynak === 'goc-hatasi' && D.keys().some(k => k.startsWith(Kayit.KARANTINA + 'goc') && D.get(k).includes('"step":2')) && o.step === 0;
    Kayit.VER = asilVer; Kayit.GOC = asilGoc;

    // 7) bozuk JSON: ham metin karantinada, oyun temiz kayıtla açılır
    D = Kayit.store = depo({ [SAVE_KEY]: '{"step":4,"avo":' });
    o = Kayit.yukle();
    const kk = D.keys().find(k => k.startsWith(Kayit.KARANTINA + 'bozuk'));
    R.bozuk_json_karantina = !!kk && D.get(kk) === '{"step":4,"avo":' && o.step === 0 && o.kurtarma && o.kurtarma.anahtar === kk;
    // dizi ya da düz değer de bozuk sayılır
    D = Kayit.store = depo({ [SAVE_KEY]: '[1,2,3]' }); o = Kayit.yukle();
    R.dizi_bozuk_sayilir = Kayit.son.kaynak === 'bozuk' && !Array.isArray(o);
    D = Kayit.store = depo({ [SAVE_KEY]: 'null' }); o = Kayit.yukle();
    R.null_bozuk_sayilir = Kayit.son.kaynak === 'bozuk' && typeof o.step === 'number';

    // 8) bozuk alanlar onarılır, sağlam alanlar kalır
    D = Kayit.store = depo({ [SAVE_KEY]: JSON.stringify({ ver: SAVE_VER, step: 'abc', avo: 12, shop: null, weapons: 'terlik', wsel: 9, lives: -2, best: [], mem: { ok: 1 } }) });
    o = Kayit.yukle();
    R.bozuk_alan_onarildi = o.step === 0 && o.shop && o.shop.kalp === 0 && Array.isArray(o.weapons) && o.wsel === 0 && o.lives === 1 && !Array.isArray(o.best);
    R.saglam_alan_kaldi = o.avo === 12 && o.mem.ok === 1;
    R.onarim_raporu = Kayit.son.onarim.length >= 5;
    // eksik iç alan tamamlanır
    D = Kayit.store = depo({ [SAVE_KEY]: JSON.stringify({ ver: SAVE_VER, step: 1, shop: { kalp: 2 } }) });
    o = Kayit.yukle();
    R.eksik_ic_alan = o.shop.kalp === 2 && o.shop.torba === 0 && o.shop.kalkan === 0;
    // sınır dışı adım
    D = Kayit.store = depo({ [SAVE_KEY]: JSON.stringify({ ver: SAVE_VER, step: 9999 }) });
    o = Kayit.yukle();
    R.adim_sinirda = o.step === FLOW.length - 1;

    // 9) gelecekteki sürüm: atılmaz, karantinaya kopyalanır
    const gelecek = JSON.stringify({ ver: SAVE_VER + 5, step: 2, yeniAlan: { x: 1 } });
    D = Kayit.store = depo({ [SAVE_KEY]: gelecek });
    o = Kayit.yukle();
    R.gelecek_surum_korunur = D.keys().some(k => k.startsWith(Kayit.KARANTINA + 'gelecek') && D.get(k) === gelecek) && o.ver === SAVE_VER && o.step === 0;

    // 10) yazılamayan depo (dolu / gizli mod): oyun çökmez
    Kayit.store = { get: () => null, set: () => false, keys: () => [] };
    o = Kayit.yukle(); let ok = true; try { writeSave(o); } catch (_) { ok = false; }
    R.yazilamayan_depo_cokmez = ok && o.step === 0;

    // 11) oyunun kendi akışı: newGame eski kayıt notunu korur
    D = Kayit.store = depo({ 'yildiz-tasi-v2': eskiHam });
    const keepSave = Game.save;
    Game.save = Kayit.yukle(); Game.instant = true; Game.trans = null;
    Game.newGame();
    R.yeni_oyun_notu_korur = !!(Game.save.eskiKayit && Game.save.eskiKayit.arsiv) && D.get('yildiz-tasi-v2') === eskiHam && JSON.parse(D.get(SAVE_KEY)).ver === SAVE_VER;
    Game.save = keepSave;
  } catch (e) {
    R.istisna = e.message + ' @ ' + (e.stack || '').split('\n')[1];
  } finally {
    Kayit.store = asil; Kayit.VER = asilVer; Kayit.GOC = asilGoc;
  }
  // gerçek depo hiç değişmedi (ayar anahtarı hariç)
  const simdi = JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
  R.gercek_depo_dokunulmadi = simdi === gercekOnce;
  return R;
};
