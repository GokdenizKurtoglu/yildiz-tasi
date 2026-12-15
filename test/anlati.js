// Phase 4 anlatı testleri: tepki havuzu (4.2), ilişkiler (4.3), telsiz/kamp/ara sahne. Yayına girmez.
// Sahte kayıt deposu kullanır; gerçek localStorage'a dokunmaz.

/* korumalı alan: sahte depo + temiz kayıt; fn(R, yardımcılar) çalışır, sonra her şey geri konur (diğer Phase 4 testleri de kullanır) */
window.hikayeKorumali = function (fn) {
  const R = {}, asilStore = Kayit.store, asilSave = Game.save, gercekOnce = JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)]));
  const m = new Map(); Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  const kare = (n, g = {}) => { for (let i = 0; i < n; i++) Dunya.adim({ sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, ...(typeof g === 'function' ? g(i) : g) }); };
  const yaziBitir = () => { for (let i = 0; i < 400 && (Dunya.yazi || Dunya.kuyruk.length); i++) Dunya.sonrakiYazi(); };
  const telsizBitir = () => { for (let i = 0; i < 6000 && !Telsiz.bos(); i++) Telsiz.update(Dunya); };
  const yeni = (oda = 'kenar', opt = {}) => { Game.save = Kayit.temiz(); const o = Dunya.testBaslat(oda, { sifirla: true, ...opt }); return o; };
  try {
    Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur();
    fn(R, { kare, yaziBitir, telsizBitir, yeni });
  } catch (e) {
    R.istisna = e.message + ' @ ' + (e.stack || '').split('\n')[1];
  } finally {
    Kayit.store = asilStore; Game.save = asilSave; Dunya.fenerYanik = false; Sahne.sifirla(); Telsiz.sifirla(); if (typeof Secenek === 'object') Secenek.sifirla();
    Dunya.yazi = null; Dunya.kuyruk = []; Dunya.varliklar = [];
  }
  R.gercek_depo_dokunulmadi = JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])) === gercekOnce;
  return R;
};

/* rastgele bir hikâye durumu kur (gönderme ve mevcudiyet testleri için) */
window.hikayeRastgele = function (tohum) {
  let x = tohum * 9301 + 49297; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const w = Game.save.world, h = Anlati.h, odalar = Object.keys(ORMAN.odalar);
  w.rooms = {}; for (const o of odalar) if (r() < 0.5) w.rooms[o] = true;
  w.gates = {}; for (const g of ['sisli_gecit_C', 'dusus_D', 'kamp_V', 'sisli_gecit_T']) if (r() < 0.4) w.gates[g] = true;
  w.adlar = r() < 0.4 ? ['saadet'] : [];
  w.esya = r() < 0.5 ? { fener: true } : {};
  w.state.merhamet = { bitir: r() < 0.4 ? 1 : 0, bagisla: r() < 0.4 ? 1 : 0, birak: r() < 0.3 ? 1 : 0 };
  w.state.gorulen = r() < 0.4 ? { eftu_kuzey: true } : {};
  h.olay = {}; h.said = {};
  const olaylar = ['fener', 'ad_saadet', 'eftu_kuzey_bitti', 'ilk_bitir', 'ilk_bagisla', 'ilk_birak', 'borazan', 'mete_duvar', 'ninni_gordu', 'mum_baci_gordu', 'tolga_gordu',
    'kova_gordu', 'ninni_defter', 'secim:ninni=teslim', 'secim:ninni=hatirlat', 'mete_soz', 'gece_mektup'];
  for (const o of olaylar) if (r() < 0.3) h.olay[o] = { s: 1, p: 1 };
  Game.save.fate = {}; for (const k of ['eftu', 'mete', 'esref']) Game.save.fate[k] = r() < 0.3 ? ['ayrildi', 'olu', 'rakip', 'kayip'][Math.floor(r() * 4)] : 'ekip';
  Game.save.fate.goko = 'ekip';
  Game.save.rupt = { eftu: Math.floor(r() * 100), mete: Math.floor(r() * 100), esref: Math.floor(r() * 100), goko: 0 };
  return r;
};

window.anlatiTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, telsizBitir, yeni }) => {
    const V = HIKAYE_VERI, havuz = Tepki.havuz();
    // ---- veri bütünlüğü ----
    R.replik_kimlikleri_tekil = new Set(havuz.map(x => x.id)).size === havuz.length;
    R.replik_kanallari_gecerli = havuz.every(x => ['telsiz', 'kamp', 'npc'].includes(x.kanal) && Array.isArray(x.satirlar) && x.satirlar.length > 0);
    R.konusmacilar_tanimli = havuz.every(x => x.satirlar.concat(...Object.values(x.alt || {})).every(s => ORMAN.konusmaci[s[0]]));
    R.telsiz_satiri_kisa = havuz.filter(x => x.kanal === 'telsiz').every(x => x.satirlar.every(s => s[1].length <= 100));
    yeni('kenar');
    // bütün koşullar okunabilir (yazım hatası istisna atar)
    let okunur = true;
    for (const x of havuz) for (const k of [...Tepki.gerek(x), ...(Array.isArray(x.kosul) ? x.kosul : [])]) { try { Anlati.kosul(k); } catch (e) { okunur = false; R['kosul_okunamadi_' + x.id] = String(k); } }
    R.butun_kosullar_okunur = okunur;

    // ---- koşul dili ----
    const w = Game.save.world;
    w.rooms.kamp = true; Game.save.rupt.eftu = 90; Game.save.fac.tarikat = 20; Anlati.secim('deneme', 'iki', 'deneme');
    R.kosul_dili = Anlati.kosul('oda:kamp') && !Anlati.kosul('!oda:kamp') && !Anlati.kosul('oda:dusus') && Anlati.kosul('rupt:eftu>=60') && Anlati.kosul('fac:tarikat>=15')
      && !Anlati.kosul('fac:tarikat>20') && Anlati.kosul('perde>=1') && Anlati.kosul('secim:deneme=iki') && !Anlati.kosul('secim:deneme=bir') && Anlati.kosul('deneme')
      === false && Anlati.kosul('olay:secim:deneme') && Anlati.kosul(['oda:kamp', 'perde=1']) && !Anlati.kosul(['oda:kamp', 'perde=2']) && Anlati.kosul(a => a.kosul('oda:kamp'))
      && Anlati.kosul('fate:mete=ekip') && Anlati.kosul('bant:eftu=esik');
    R.kosul_hatasi_yakalanir = (() => { try { Anlati.kosul('bilinmeyen:x=1'); return false; } catch (e) { return true; } })();
    R.secim_gecmisi_yazilir = Anlati.h.secim.length === 1 && Anlati.h.secim[0].ozet === 'deneme' && Anlati.h.secim[0].p === 1;
    R.olay_bir_kez = Anlati.olay('x_deneme') === true && Anlati.olay('x_deneme') === false && Anlati.oldu('x_deneme');

    // ---- gönderme taraması (statik): metinde bir olayın anahtarı geçiyorsa o olay gerek/tetik/kosul listesinde ----
    const kosulMetni = x => [...Tepki.gerek(x), ...(Array.isArray(x.kosul) ? x.kosul.filter(k => typeof k === 'string') : [])];
    const ihlal = [];
    for (const x of havuz) {
      const metin = x.satirlar.concat(...Object.values(x.alt || {})).map(s => s[1]).join(' '), K = kosulMetni(x);
      for (const A of V.anahtar) if (A.re.test(metin) && !A.gerek.some(g => K.includes(g))) ihlal.push(x.id + '↔' + A.re);
    }
    R.gonderme_taramasi = ihlal.length === 0; if (ihlal.length) R.gonderme_ihlal = ihlal.slice(0, 5).join(' | ');

    // ---- yaşanmamış olaya gönderme yok (çalışma anı): 400 rastgele durumda seçilen her replik koşullarını ve anahtar gereklerini sağlar ----
    let hata = 0, secilen = 0, ekipHata = 0;
    for (let t = 1; t <= 400; t++) {
      hikayeRastgele(t);
      for (const kanal of ['telsiz', 'kamp', 'npc']) for (const opt of [{}, ...Object.keys(ORMAN.odalar).map(o => ({ tetik: 'oda:' + o })), { tetik: 'olay:fener' }, { tetik: 'olay:ilk_bitir' }]) {
        for (const x of Tepki.adaylar(kanal, kanal === 'telsiz' ? opt : {})) {
          secilen++;
          const metin = x.satirlar.map(s => s[1]).join(' ');
          for (const A of V.anahtar) if (A.re.test(metin) && !A.gerek.some(g => Anlati.kosul(g))) hata++;
          for (const s of x.satirlar) if (['eftu', 'mete', 'esref'].includes(s[0]) && Game.save.fate[s[0]] !== 'ekip' && !(x.rakip && Game.save.fate[s[0]] === 'rakip')) ekipHata++;
        }
      }
    }
    R.yasanmamis_olaya_gonderme_yok = hata === 0 && secilen > 50; window.__gondermeOlcum = `${secilen} seçim, ${hata} hata`;
    R.ekipte_olmayan_konusmaz = ekipHata === 0;

    // ---- seçim kuralları: öncelik, grup, tek seferlik ----
    yeni('kenar'); Game.save.world.rooms.kayin_dibi = true;
    const a = Tepki.sec('telsiz', { tetik: 'oda:kayin_dibi' });
    R.oncelik_yuksek_secilir = a && a.id === 'kayin_dibi_uc';
    Game.save.fate.mete = 'ayrildi';
    const b = Tepki.sec('telsiz', { tetik: 'oda:kayin_dibi' });
    R.eksik_ekipte_yedek_replik = b && b.id === 'kayin_dibi_iki';
    Tepki.isaretle(b);
    R.grup_bir_kez = !Tepki.sec('telsiz', { tetik: 'oda:kayin_dibi' });
    Game.save.fate.mete = 'ekip';
    Game.save.world.rooms.kamp = true;
    const c = Tepki.sec('telsiz'); Tepki.isaretle(c);
    R.tek_seferlik = c && c.id === 'eftu_saray' && (!Tepki.sec('telsiz') || Tepki.sec('telsiz').id !== 'eftu_saray');

    // ---- tetik: oda girişi telsizi çalar; olay telsizi çalar ----
    yeni('kayin_dibi'); telsizBitir();
    R.oda_girisi_telsizi = Anlati.h.said.kayin_dibi_uc === 1;
    yeni('kenar');
    Dunya.dusmanOldu({ T: { aile: 'sisli' }, id: 'kamp_0' }, 'bitir');
    R.ilk_bitir_olayi_mete_telsizi = Anlati.oldu('ilk_bitir') && Anlati.h.said.mete_ilk_olum === 1;
    Game.save.fate.mete = 'olu';
    Dunya.dusmanOldu({ T: { aile: 'sisli' }, id: 'kamp_1' }, 'bagisla'); yaziBitir();
    R.olu_arkadas_olay_telsizinde_konusmaz = Anlati.oldu('ilk_bagisla') && !Anlati.h.said.mete_ilk_bagis;
    Game.save.fate.mete = 'ekip';

    // ---- kamp konuşması havuzdan; bir kez ----
    yeni('kayin_dal');
    R.kamp_havuzdan = !!Sahne.aktor('esref') && Dunya.kamp(Dunya.aktif).K.id === 'kamp_esref';
    Tepki.isaretle(Tepki.bul('kamp_esref'));
    R.kamp_bir_kez = !Dunya.kamp(Dunya.aktif);
    yeni('kayin_dal'); Game.save.fate.esref = 'ayrildi';
    R.kamp_ayrilan_beklemez = !Dunya.kamp(Dunya.aktif);

    // ---- kayıt: hikâye alanı yazılır, yeniden açılınca korunur, bozuksa onarılır ----
    yeni('kenar'); Anlati.olay('kalici_deneme', { not: 1 }); Dunya.kaydet();
    const geri = Kayit.yukle ? Kayit.yukle() : loadSave();
    R.hikaye_kayitta = !!(geri.hikaye && geri.hikaye.olay.kalici_deneme && geri.hikaye.olay.kalici_deneme.not === 1);
    const bozuk = { hikaye: { olay: [], said: 5, secim: {}, akce: -3, perde: 9, bilinmeyen: 'kalsin' } }, n = Anlati.onar(bozuk);
    R.hikaye_bozuk_onarilir = Array.isArray(bozuk.hikaye.secim) && typeof bozuk.hikaye.olay === 'object' && !Array.isArray(bozuk.hikaye.olay) && bozuk.hikaye.akce >= 0
      && bozuk.hikaye.perde === 1 && bozuk.hikaye.bilinmeyen === 'kalsin' && n.length >= 4;
  });
};

/* 4.3 ilişki boyutları (relTests'in yeni dünya sürümü) */
window.iliskiTests = function () {
  return hikayeKorumali((R, { yeni, telsizBitir }) => {
    yeni('kenar');
    const A = HIKAYE_AYAR.iliski;
    R.iliski_bag_simetrik = Iliski.anahtar('goko', 'mete') === Iliski.anahtar('mete', 'goko') && Iliski.bag('mete', 'goko').guven === HIKAYE_VERI.bag['goko-mete'].guven;
    R.iliski_uc_boyut = ['guven', 'korku', 'borc'].every(b => typeof Iliski.bag('eftu', 'goko')[b] === 'number') && Iliski.bag('eftu', 'goko').borc === 10;
    Iliski.degis('deneme', { guven: 500, korku: -500 });
    R.iliski_sinirlanir = Iliski.al('deneme').guven === A.max && Iliski.al('deneme').korku === A.min;
    // kalıcı bozulma ve onarım
    Iliski.kir('deneme', 'guven', 20, null); Iliski.degis('deneme', { guven: 50 });
    R.iliski_kalici_kilit = Iliski.al('deneme').guven === 20 && Iliski.kilitli('deneme', 'guven');
    Anlati.olay('baska_bir_sey');
    R.iliski_kalici_kilit_baska_olayla_kalkmaz = Iliski.kilitli('deneme', 'guven');
    Iliski.kir('onarilir', 'guven', -10, 'ozur_diledi'); Iliski.degis('onarilir', { guven: 40 });
    const once = Iliski.al('onarilir').guven; Anlati.olay('ozur_diledi'); Iliski.degis('onarilir', { guven: 40 });
    R.iliski_anlamli_eylemle_onarilir = once === -10 && !Iliski.kilitli('onarilir', 'guven') && Iliski.al('onarilir').guven > 0;
    // tavır
    const tv = (d) => { Iliski.al('t').guven = d.g || 0; Iliski.al('t').korku = d.k || 0; Iliski.al('t').borc = d.b || 0; return Iliski.tavir('t'); };
    R.iliski_tavir = tv({ g: 50 }) === 'dost' && tv({ g: -50 }) === 'dusman' && tv({ k: 50, g: 50 }) === 'korkar' && tv({ b: 40 }) === 'borclu' && tv({}) === 'mesafeli';
    // bağ kırılmayı bastırır; kilit bastırmayı da sınırlar
    Game.save.rupt.mete = 50;
    const e1 = Kirilma.etkin('mete'); Iliski.bag('goko', 'mete').guven = 0; const e2 = Kirilma.etkin('mete');
    R.bag_kirilmayi_bastirir = e1 < e2 && e2 === 50 && e1 >= 50 - HIKAYE_AYAR.kirilma.bagTavan;
    // olay: teslim olmuş askeri öldürmek → Mete bağında kalıcı kilit, Saray itibarı düşer, Mete'nin telsizi
    yeni('kenar');
    const fac0 = Game.save.fac.saray, r0 = Kirilma.ham('mete');
    Dunya.dusmanOldu({ T: { aile: 'muhafiz' }, id: 'kamp_1', teslimdi: true }, 'bitir'); telsizBitir();
    const B = Iliski.bag('goko', 'mete');
    R.infaz_kalici_iz = Anlati.oldu('muhafiz_infaz') && B.kilit.guven && B.kilit.guven.o === null && B.guven <= 45 && B.korku >= 15;
    R.infaz_itibar_ve_kirilma = Game.save.fac.saray === fac0 - 10 && Kirilma.ham('mete') === r0 + 8;
    R.infaz_mete_telsizi = Anlati.h.said.mete_infaz === 1;
    Iliski.degis(Iliski.anahtar('goko', 'mete'), { guven: 100 });
    R.infaz_sonrasi_guven_tavanda = Iliski.bag('goko', 'mete').guven === 45;
    // ilişkiye bağlı telsiz: korku yüksekse mesafe repliği uygun, yakınlık repliği değil
    R.iliskiye_gore_telsiz = Tepki.adaylar('telsiz').some(x => x.id === 'mete_mesafe') && !Tepki.adaylar('telsiz').some(x => x.id === 'mete_yakin');
    // kayıtta korunur
    Dunya.kaydet(); const geri = Kayit.yukle();
    R.iliski_kayitta = geri.hikaye.iliski['bag:goko-mete'].kilit.guven.t === 45;
  });
};

/* ara sahne, seçim, telsizde kırılma işaretleri, kamp */
window.sahneTests = function () {
  return hikayeKorumali((R, { kare, yaziBitir, telsizBitir, yeni }) => {
    const sahneBitir = (secimler = []) => { for (let i = 0; i < 4000 && (Sahne.aktif || Dunya.yazi || Secenek.aktif || Sahne.aktorler.some(a => a.sil)); i++) {
      if (Secenek.aktif) Secenek.sec(secimler.length ? secimler.shift() : 0); else if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); } };
    // seçim arayüzü: koşulu tutmayan seçenek görünmez; seçim kayda ve geçmişe yazılır; etkisi uygulanır
    yeni('kenar');
    let bitti = null;
    Secenek.ac({ secenekler: [{ metin: 'a', secim: ['t', 'a', 'A seçildi'] }, { metin: 'b', kosul: ['oda:dusus'] }, { metin: 'c', olay: 'c_olayi' }] }, ek => { bitti = ek; });
    R.secim_kosullu_secenek = Secenek.aktif && Secenek.aktif.L.length === 2;
    Secenek.sec(1);
    R.secim_olay_ve_bitince = Anlati.oldu('c_olayi') && Array.isArray(bitti) && !Secenek.aktif;
    // ara sahnede seçim: seçilen dalın satırları sahneye eklenir
    Sahne.baslat([{ sor: { secenekler: [{ metin: 'x', satirlar: [['goko', 'X dalı.']] }, { metin: 'y', satirlar: [['goko', 'Y dalı.']] }] } }, { olay: 'sahne_sonu' }]);
    Sahne.update(Dunya); Secenek.sec(1); Sahne.update(Dunya);
    R.sahne_secim_dali = Dunya.yazi && Dunya.yazi.metin === 'Y dalı.';
    sahneBitir(); R.sahne_olay_adimi = Anlati.oldu('sahne_sonu');
    Sahne.baslat([{ eger: { kosul: 'olay:sahne_sonu', evet: [{ olay: 'evet_dali' }], hayir: [{ olay: 'hayir_dali' }] } }]); sahneBitir();
    R.sahne_kosul_dali = Anlati.oldu('evet_dali') && !Anlati.oldu('hayir_dali');

    // telsizde kırılma: catlak değişmez · kirik geç cevap ya da kesik/yalan satırlar · esik susar
    yeni('kenar'); Game.save.world.state.gorulen = {}; Anlati.h.olay.fener = { s: 1 }; Game.save.world.esya.fener = true;
    const fe = Tepki.bul('fener_eftu');
    Game.save.rupt.eftu = 40; const s1 = Telsiz.hazirla(fe);
    Game.save.rupt.eftu = 75; Iliski.bag('eftu', 'goko').guven = 0; const s2 = Telsiz.hazirla(fe);
    Game.save.rupt.eftu = 95; const s3 = Telsiz.hazirla(fe);
    R.telsiz_catlak_degismez = s1 === fe.satirlar;
    R.telsiz_kirik_gec_cevap = s2.some(x => x.bekle) && s2.filter(x => !x.bekle).length === fe.satirlar.length;
    R.telsiz_esik_susar = s3 === null && Anlati.oldu('sustu_eftu');
    const kd = Tepki.bul('kuzey_donus');
    Game.save.rupt.eftu = 75; R.telsiz_kirik_kesik_cevap = Telsiz.hazirla(kd) === kd.alt.kirik;
    // lider başlattıysa ve arkadaş eşikteyse: cevap yerine cızırtı
    Game.save.rupt.mete = 95; Iliski.bag('goko', 'mete').guven = 0;
    const lb = Telsiz.hazirla({ id: 'x', kanal: 'telsiz', satirlar: [['goko', 'Mete?'], ['mete', 'Buradayım.']] });
    R.telsiz_esik_cizirti = lb && lb.length === 2 && lb[1][0] === 'not' && !lb.some(x => x[0] === 'mete');
    // susan arkadaşın konuşması işaretlenmez (sonra yeniden denenebilir), başka uygun konuşma çalar
    Telsiz.sifirla(); Anlati.h.said = {}; Game.save.world.rooms.kamp = true; Game.save.rupt.eftu = 95; Game.save.rupt.mete = 0;
    for (let i = 0; i < 400 && !Telsiz.aktif; i++) { Telsiz.t = Telsiz.BOSLUK + 60 * i - 1; Telsiz.sonT = 0; Telsiz.update(Dunya); }
    R.susan_konusma_isaretlenmez = !Anlati.h.said.eftu_saray;
    // Mete eşikte: çağrı noktasında telsiz açık, cevap yok; duvar kapalı kalır
    yeni('sisli_gecit'); Game.save.rupt.mete = 95; Iliski.bag('goko', 'mete').guven = 0;
    const M = Dunya.aktif.nesneler.find(n => n.tip === 'M');
    Object.assign(Dunya.p, { x: M.x - 5, y: M.y - 30, vx: 0 }); kare(1, { yukari: true }); yaziBitir();
    R.cagri_esik_cevapsiz = !Dunya.kapiAcik('sisli_gecit_C') && !Sahne.aktif && Anlati.oldu('sustu_mete');

    // kamp: Eftu Kuzey Yolu'ndan sonra Orman Kenarı'nın fenerinde; el izini gördüysen yüzleşme seçeneği
    yeni('kenar'); Anlati.olay('eftu_kuzey_bitti'); Dunya.odayaGir(Dunya.aktif); telsizBitir();
    const k = Dunya.kamp(Dunya.aktif);
    R.kamp_fener_yaninda = !!k && k.K.id === 'kamp_eftu' && k.n.kampFener && !!Sahne.aktor('eftu');
    Object.assign(Dunya.p, { x: k.n.x - 5, y: k.n.y - 30, vx: 0 }); kare(2);
    R.kamp_istemi = Dunya.yakinNesne && /Eftu ile konuş/.test(Dunya.yakinNesne.ist);
    kare(1, { yukari: true });
    let secenekSayisi = 0;
    for (let i = 0; i < 3000 && (Sahne.aktif || Dunya.yazi); i++) { if (Secenek.aktif) { secenekSayisi = Secenek.aktif.L.length; break; } if (Dunya.yazi) Dunya.sonrakiYazi(); else kare(1); }
    R.kamp_el_izi_gorulmeden_iki_secenek = secenekSayisi === 2;
    Secenek.sifirla(); Sahne.sifirla();
    yeni('kenar'); Anlati.olay('eftu_kuzey_bitti'); Anlati.olay('not_kamp_1'); Dunya.odayaGir(Dunya.aktif); telsizBitir();
    const r0 = Kirilma.ham('eftu'), g0 = Iliski.bag('eftu', 'goko').guven;
    Object.assign(Dunya.p, { x: Dunya.kamp(Dunya.aktif).n.x - 5, y: Dunya.kamp(Dunya.aktif).n.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true });
    sahneBitir([1]);
    R.kamp_yuzlesme_kalici_sonuc = Anlati.kosul('secim:eftu_sandik=yuzles') && Kirilma.ham('eftu') === Math.max(0, r0 - 12) && Iliski.bag('eftu', 'goko').guven === g0 - 4
      && Anlati.h.kanit.paket_itiraf === true && Anlati.h.secim.some(x => x.id === 'eftu_sandik' && /itiraf/.test(x.ozet));
    R.kamp_sonrasi_arkadas_gider = !Sahne.aktor('eftu') && !Dunya.kamp(Dunya.aktif) || (Dunya.kamp(Dunya.aktif) && Dunya.kamp(Dunya.aktif).K.id !== 'kamp_eftu');
    telsizBitir(); for (let i = 0; i < 400; i++) { Telsiz.t = Telsiz.BOSLUK * 2 + 60 * i - 1; Telsiz.sonT = 0; Telsiz.update(Dunya); telsizBitir(); }
    R.secime_bagli_telsiz = Anlati.h.said.eftu_yuzles_sonra === 1 && !Anlati.h.said.eftu_ertele;
    // kırılması eşikte olan arkadaş kampta yok: boş yatak, bir kez
    yeni('kenar'); Anlati.olay('eftu_kuzey_bitti'); Game.save.rupt.eftu = 95; Iliski.bag('eftu', 'goko').guven = 0; Dunya.odayaGir(Dunya.aktif);
    const kb = Dunya.kamp(Dunya.aktif);
    R.kamp_esik_bos_yatak = kb && kb.bos && !Sahne.aktor('eftu');
    Object.assign(Dunya.p, { x: kb.n.x - 5, y: kb.n.y - 30, vx: 0 }); kare(2); R.kamp_bos_istem = Dunya.yakinNesne && Dunya.yakinNesne.ist === 'boş yatak';
    kare(1, { yukari: true }); yaziBitir();
    R.kamp_bos_bir_kez = Anlati.oldu('kamp_bos_eftu') && !Anlati.h.said.kamp_eftu && (!Dunya.kamp(Dunya.aktif) || !Dunya.kamp(Dunya.aktif).bos);
    // Mete'nin kampı: söz seçimi kırılmayı düşürür
    yeni('kenar'); Anlati.olay('mete_duvar'); Dunya.odayaGir(Dunya.aktif); telsizBitir();
    const km = Dunya.kamp(Dunya.aktif), rm = Kirilma.ham('mete');
    Object.assign(Dunya.p, { x: km.n.x - 5, y: km.n.y - 30, vx: 0 }); kare(2); kare(1, { yukari: true }); sahneBitir([0]);
    R.kamp_mete_soz = km.K.id === 'kamp_mete' && Anlati.kosul('secim:mete_soz=soz') && Kirilma.ham('mete') === Math.max(0, rm - 8);
  });
};
