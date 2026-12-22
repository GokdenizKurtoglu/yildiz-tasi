'use strict';
/* Yıldız Taşı: Phase 5.1 dikey dilimin mantığı (önsöz + Fısıltı Ormanı). Veri js/dunya/koy.js'te (ORMAN.dilim, yeni odalar).
   Dunya'ya kancalarla bağlanır (Dunya.baslat, odayaGir, adim, istem, etkilesim, dekorCiz, dinamikCiz, isiklar, dusmanOldu); kancalar yoksa
   oyun Phase 4'teki gibi çalışır.
   - Önsöz: şenlik, lider seçimi, Göko'nun kule sahnesi, tören (taş kırılır, ışık söner, Merve kaybolur), ormana çıkış. Durum: world.state.gorulen.
   - Orman Kenarı: ilk sisli; kayıt fenerinin ışığında ↑ basılı tutarak bağışlanır (fener henüz yokken Bağışla öğretimi).
   - Yedi kuzen (Pıtırcık): oduncu sislileri; dördü bağışlanırsa Pıtırcık köye döner, dördü öldürülürse sise yürür.
   - Ninni Ana: NPC olarak konuşulur (öldürmeden çözümler: dört dize, "Ayaz", Tarikat'ın mumu) ya da dövüşülür (boss). Hangi yoldan olursa olsun
     Merve uyanır, kök perdesi açılır: Kök Yolu köye kestirmedir.
   - Köye dönüş: seçimlerin sonucu köyde (pencereler, mezarlar, Pıtırcık, Ninni, parça).
   - Dört dize (bilgi kapısı), Fısıltı Ağacı (sır karşılığı dize), unutulmuş adlar, "sonra dönerim" noktaları, Doğan'ın enkazı. */
const KUZENLER = ['kenar_1', 'kamp_0', 'kamp_2', 'sisli_gecit_0', 'sisli_koru_0', 'sisli_koru_1', 'ninni_esik_0'];

const Dilim = {
  boss: null, parcaKir: [], bariyerT: 0,
  get d() { return Game.save.world; },
  g(k) { return !!(this.d && this.d.state.gorulen[k]); },
  isaret(k) { this.d.state.gorulen[k] = true; },
  dize() { const s = this.d.state; if (!s.dize || typeof s.dize !== 'object') s.dize = {}; return s.dize; },
  dizeSay() { return Object.keys(this.dize()).length; },
  kuzenSay(nasil) { const st = this.d.state.dusman; return KUZENLER.filter(id => st[id] === nasil).length; },
  cozuldu() { return Anlati.oldu('secim:ninni'); },

  /* ---------------- kancalar ---------------- */
  baslat(D, oda, k) {
    if (!D.varliklar.includes(this.boss)) this.boss = null;
    this.parcaKir = [];
    // Phase 5.1 öncesi kayıtlar (ormanda başlamış yolculuk): önsöz yaşanmış sayılır. Bir kez bakılır.
    const st = this.d.state;
    if (!st.onsozSurum) { if (this.g('acilis')) for (const x of ['onsoz', 'kule', 'toren']) this.isaret(x); st.onsozSurum = 1; }
    this.durumUygula(D);
    if (!k && oda.id === 'koy_meydan' && !this.g('onsoz')) {
      D.afis.t = 0;
      Sahne.baslat([...ORMAN.dilim.onsoz, { sor: ORMAN.dilim.liderSor }, { soyle: ORMAN.dilim.onsozSon }], D2 => { this.isaret('onsoz'); D2.kaydet(); D2.afis = { ad: oda.ad, t: 150 }; });
    } else if (this.g('onsoz') && !this.g('toren')) this.dostlarDur(D);
    return true;
  },
  /* önsözde (tören öncesi) dörtlü meydanda bekler */
  dostlarDur(D) {
    const y = 10 * TS + TS - 30, x0 = -90 * TS;
    for (const [kim, tx] of [['mete', 11], ['eftu', 13], ['esref', 15]]) if (!Sahne.aktor(kim)) Sahne.aktorler.push({ kim, gx: x0 + tx * TS, gy: y, face: -1, poz: 'dur', kare: 0, a: 1, hiz: 1.4 });
  },
  durumUygula(D) {
    const kar = this.g('toren');
    for (const id of ['koy_kule', 'koy_meydan', 'koy_sokak', 'koy_bahce']) {
      const R = D.odalar[id], V = ORMAN.odalar[id]; if (!R) continue;
      R.karanlik = kar ? Math.min(0.85, V.karanlik + 0.34) : V.karanlik; R.sis = kar ? 1.0 : V.sis;
    }
    const B = D.odalar.koy_bahce;
    if (B) B.notlar = { ...ORMAN.odalar.koy_bahce.notlar, 1: !kar ? ORMAN.odalar.koy_bahce.notlar[1] : this.g('donus') ? 'Merve tebeşirle yeni bir resim çizmiş: bir kadın, bir beşik, dört çöp adam. Kadının yüzü yok ama gülümsüyor gibi.' : 'Tebeşirle çizilmiş bir ok, ormanı gösteriyor. Çizgi titrek: koşarken çizilmiş. Ucunda dört nokta.' };
    for (const id of ['ninni_yuva', 'kok_yolu']) if (D.odalar[id]) D.odalar[id].tuval = null;
  },
  /* kişisel sahne koşulları: yamaçtaki sahne yalnız Pıtırcık'la tanışılmışsa ve o hâlâ kamptaysa */
  SAHNE_KOSUL: { yamac: () => Anlati.oldu('pitircik_gordu') && ['normal', 'yalniz'].includes(Kisi.durumu('pitircik')) && !Anlati.oldu('pitircik_oldu') },
  bolge(o) { return o.koy ? 'koy' : o.ic ? 'ic' : 'orman'; },
  odayaGir(D, oda, yeni) {
    const b = this.bolge(oda); if (this._bolge && this._bolge !== b && typeof Ses === 'object') Ses.gecis(); this._bolge = b;
    if (oda.id === 'kenar' && this.g('toren') && !this.g('acilis') && !Sahne.aktif) {
      D.afis.t = 0;
      Sahne.baslat(ORMAN.sahneler.acilis, D2 => { D2.d.state.gorulen.acilis = true; D2.kaydet(); D2.afis = { ad: oda.ad, t: 150 }; });
    }
    if (oda.id === 'ninni_yuva') this.bossKur(D);
    if (oda.id === 'koy_bahce' && this.g('ninni_cozuldu') && !this.g('donus') && !Sahne.aktif) this.donus(D);
    if (oda.id === 'koy_sokak' && this.g('donus') && !Anlati.oldu('pitircik_oldu') && !Sahne.aktif) this.pitircikOlum(D);
  },
  /* her oyun karesi (Dunya.adim sonunda) */
  adim(D, G) {
    const p = D.p, o = D.aktif;
    if (this.bariyerT > 0) this.bariyerT--;
    for (const q of this.parcaKir) { q.x += q.vx; q.y += q.vy; q.vy += 0.03; q.t++; }
    if (typeof Ses === 'object' && Ses.temaAd && !this.savasta()) Ses.tema(null);       // ölüp fenerde uyanınca ya da çözülünce tema susar
    this.parcaKir = this.parcaKir.filter(q => q.t < 160);
    // tören bitmeden ormana gidilmez (yazı ekranı açıkken de tutar)
    if (!this.g('toren') && o.id === 'koy_bahce' && p.x > 14 * TS) { p.x = 14 * TS; p.vx = Math.min(0, p.vx); if (this.bariyerT <= 0 && !D.yazi) { D.soyle(ORMAN.dilim.bariyer); this.bariyerT = 400; } }
    if (Sahne.aktif || D.yazi || Secenek.aktif) return;
    this.ipuclari(D);
    // kişisel sahne noktaları (J): yaklaşınca bir kez
    const J = o.nesneler.find(n => n.tip === 'J');
    if (J && o.sahne && !this.g(o.sahne) && (!this.SAHNE_KOSUL[o.sahne] || this.SAHNE_KOSUL[o.sahne]()) && D.yakin(J) !== false) {
      this.isaret(o.sahne);
      const S = ORMAN.dilim[o.sahne];
      Sahne.baslat(S, D2 => { if (o.sahne === 'kule') Anlati.olay('kule'); D2.kaydet(); });
      return;
    }
    if (o.id === 'koy_meydan' && this.g('onsoz') && !this.g('toren')) {
      if (!this.g('kule') && p.x > 22 * TS && !this.g('kule_ipucu')) { this.isaret('kule_ipucu'); D.soyle(ORMAN.dilim.kuleIpucu); }
      else if (this.g('kule') && p.x > 15 * TS) Sahne.baslat(ORMAN.dilim.toren, D2 => D2.kaydet());
    }
  },
  /* ---------------- öğretici ipuçları: ilk kez gerektiğinde, bir kez, oyunu durdurmadan (telsiz kutusunda) ---------------- */
  ipucu(id, metin) { if (this.g('ip_' + id) || !Telsiz.bos()) return false; this.isaret('ip_' + id); Telsiz.soyle([['not', metin]]); return true; },
  ipuclari(D) {
    const p = D.p, o = D.aktif, d = D.d;
    if (p.olu || D.kisa) return;
    const yn = D.yakinNesne && D.yakinNesne.n;
    if (yn && yn.tip === 'S') this.ipucu('kayit', '↑ kayıt feneri: yolculuğu kaydeder; can, merhem ve fener yağı dolar. Ölürsen son yaktığın fenerde uyanırsın.');
    const tehdit = D.varliklar.some(v => v instanceof Dusman && v.canli && v.fark === 2 && v.R === o && v.uzaklik(D) < 150);
    if (tehdit) this.ipucu('savas', 'X vur (üçlü zincir) · basılı tut: ağır yarma. Kırmızı parıltı: saldırı geliyor. C ile kaç ya da geri çekil.');
    if (this.g('ip_savas') && D.varliklar.some(v => v instanceof Dusman && v.durum === 'uyari' && v.R === o && v.uzaklik(D) < 70)) this.ipucu('karsila', 'V: karşıla. Vuruş sana değerken bas; savuşturursan düşman açılır. Iskalarsan bir an savunmasızsın.');
    if (Anlati.oldu('kilpayi_ilk')) this.ipucu('kilpayi', 'Kıl payı. Ağır çekim bitmeden X: karşı vuruş iki kat işler.');
    if (D.merhametIstem && D.merhametIstem.durum === 'sersem') this.ipucu('sersem', 'Sersemleyen sisli bir köylü. X ile bitirirsin; ışıkta tutarsan sisten döner. Karar kalıcı.');
    if (!tehdit && p.can <= p.canMax - 2 && D.merhem > 0) this.ipucu('merhem', '↓ basılı tut (dururken): merhem, +2 can. Kayıt fenerinde yeniden dolar.');
    if (Object.keys(d.rooms).length >= 4) this.ipucu('harita', 'Tab: harita. Gezdiğin yerler kendiliğinden çizilir.');
    if (d.esya.fener && o.ic) this.ipucu('fener', 'A: fener yanar, bir daha bas söner. Işığı unutulanı gösterir: yazılar, adlar, platformlar. Yanarken yağ azalır.');
  },
  /* ---------------- önsöz: taş kırılır ---------------- */
  tasKir(D) {
    const gx = -90 * TS + 28 * TS + 8, gy = 9 * TS - 40;
    D.sarsinti = 34; D.solma = 0; Sound.sfx('break'); Sound.sfx('pound'); D.ses('kirildi'); if (typeof Ses === 'object') Ses.sus(5);
    D.patla(gx, gy, 40, [PAL.kehribar[4], PAL.kehribar[3], PAL.kemik[0]], 3.2);
    for (const [vx, vy] of [[-3.2, -2.6], [3.0, -3.0], [-1.4, -3.8], [1.8, -3.4]]) this.parcaKir.push({ x: gx, y: gy, vx, vy, t: 0 });
    this.flas = 18;
  },
  karanlikOl(D) {
    this.isaret('toren'); Anlati.olay('toren'); this.durumUygula(D);
    for (const id of ['koy_meydan', 'koy_kule', 'koy_sokak', 'koy_bahce']) D.odalar[id].tuval = null;
    D.ses('fark'); D.kaydet();
  },
  kalabalikDagil(D) {
    for (const a of Sahne.aktorler) if (a.kim === 'koylu') { a.hedef = a.gx + (a.face > 0 ? -300 : 300); a.hiz = 2; a.sil = true; }
  },
  /* ---------------- Orman Kenarı: kayıt fenerinin ışığında bağışlama (fener yokken) ---------------- */
  kayitIsigi(D, hedef) {
    if (!hedef || hedef.T.aile !== 'sisli') return false;
    const m = hedef.merkez();
    for (const id of D.komsular(D.aktif)) { const R = D.odalar[id]; for (const n of R.nesneler) if (n.tip === 'S' && Math.abs(R.x * TS + n.x - m.gx) < 120 && Math.abs(R.y * TS + n.y - 20 - m.gy) < 64) return true; }   // fenerin ışık havuzu (r≈96) + sendeleme payı
    return false;
  },
  /* ---------------- kuzenler ---------------- */
  dusmanOldu(D, e, nasil) {
    if (!KUZENLER.includes(e.id) || D.kisa) return;
    Anlati.olay('kuzen_' + e.id + '_' + nasil);
    if (Anlati.oldu('secim:kuzenler')) return;
    if (this.kuzenSay('bagisla') >= 4) { Anlati.secim('kuzenler', 'kurtuldu', 'Pıtırcık\'ın kuzenlerinden dördünü sisten döndürdün.'); D.kaydet(); }
    else if (this.kuzenSay('bitir') >= 4) { Anlati.secim('kuzenler', 'kayboldu', 'Pıtırcık\'ın kuzenlerinden dördünü öldürdün. Pıtırcık sise yürüdü.'); D.kaydet(); }
  },
  /* ---------------- Ninni Ana ---------------- */
  bossKur(D) {
    if (this.cozuldu() || this.boss && !this.boss.sil && D.varliklar.includes(this.boss)) return;
    const B = ORMAN.odalar.ninni_yuva.boss;
    this.boss = new NinniBoss('ninni_yuva', B.tx, B.ty);
    D.varliklar.push(this.boss);
  },
  savasBaslat() { if (this.boss) this.boss.savasBaslat(Dunya); },
  savasta() { return !!(this.boss && !this.boss.sil && this.boss.savasta && Dunya.varliklar.includes(this.boss)); },
  /* yıkılınca: öldürmeden çözümler hâlâ açık; ya da Bitir */
  ninniSecenek(D) {
    const L = [
      { metin: 'Ninniyi söyle.', kosul: [() => this.dizeSay() >= 4], fn: () => Gorev.ninni('uyut') },
      { metin: '"Ayaz."', kosul: ['kanit:ninni_defter'], fn: () => Gorev.ninni('hatirlat') },
      { metin: 'Tarikat\'ın mumunu yak.', kosul: ['olay:mumbaci_teklif'], fn: () => Gorev.ninni('teslim') },
      { metin: 'Bitir.', fn: () => Gorev.ninni('bitir') },
    ];
    Sahne.baslat([{ sor: { soru: ['not', 'Ninni Ana yerde. Merve beşikte uyuyor.'], secenekler: L } }]);
  },
  /* her çözüm yolundan sonra: Merve uyanır, kök perdesi açılır, söz tutuldu mu */
  ninniCozuldu(D) {
    if (this.g('ninni_cozuldu')) return;
    this.isaret('ninni_cozuldu');
    D.d.gates.ninni_yuva_R = true;
    for (const id of ['ninni_yuva', 'kok_yolu']) if (D.odalar[id]) D.odalar[id].tuval = null;
    const yol = Anlati.h.olay['secim:ninni'] && Anlati.h.olay['secim:ninni'].deger;
    if (Anlati.oldu('ninni_soz') && yol !== 'teslim') Anlati.olay('ninni_soz_bozuldu');
    Anlati.olay('merve_bulundu');
    const R = D.odalar.ninni_yuva, mx = R.x * TS + 8 * TS, my = R.y * TS + 13 * TS - 30;
    Sahne.baslat([{ aktor: { kim: 'merve', gx: mx, gy: my, face: 1 } }, { bekle: 30 }, { soyle: ORMAN.dilim.merveUyanir },
      { yuru: 'merve', gx: R.x * TS - 40, hiz: 1.2, sil: true, bekle: false }, { bekle: 30 }], D2 => D2.kaydet());
    Sound.sfx('gate'); D.sarsinti = 14; D.kaydet();
  },
  /* ---------------- köye dönüş ---------------- */
  donus(D) {
    this.isaret('donus'); this.durumUygula(D);
    const st = D.d.state, L = [...ORMAN.dilim.donus], yol = Anlati.h.olay['secim:ninni'] && Anlati.h.olay['secim:ninni'].deger;
    const pen = st.koy.pencere + (st.koy.yagVerildi || 0), mez = st.koy.mezar;
    L.push(['not', `Köyde ${pen} pencere yanıyor${mez ? `; mezarlıkta ${mez} yeni taş var` : ''}.`]);
    L.push(['not', {
      uyut: 'Gece köyde uzaktan bir ninni duyuldu. Kimse korkmadı.',
      hatirlat: 'Gülsüm adında bir kadın köyün kapısına kadar geldi; içeri girmedi. Saray\'ın adını ağzına almadan gitti.',
      teslim: 'Tarikat\'ın ekmeği köye geldi. Meydanda mumlar yanıyor; kimse kimin mumu olduğunu sormuyor.',
      bitir: 'Melisa, Merve\'yi tutan kadının kim olduğunu sormadı. Sen de söylemedin.',
    }[yol] || 'Köy susuyor.']);
    const p1 = Game.save.shards && Game.save.shards.p1;
    L.push(['not', p1 === 'oyuncu' ? 'Taşın orman parçası cebinde. Sıcak; nabız gibi atıyor.' : p1 === 'tarikat' ? 'Taşın orman parçası Tarikat\'ta. Nur Ana\'nın tapınağına gidiyor.' : 'Taşın orman parçası kimde, bilmiyorsun.']);
    L.push(['melisa', 'Merve sizi ormanda çizmiş. Dördünüzü. Haritası senin olsun; yolun uzun.']);
    L.push(['not', 'Batıdan, Köy Yolu\'ndan bir ses: "Göko!" Sonra hiçbir şey.']);
    Sahne.baslat([{ soyle: L }], D2 => D2.kaydet());
  },
  /* ---------------- Pıtırcık'ın ölümü: her oynayışta; kuzenlere göre üç sürüm ----------------
     kavusur: dört kuzen döndü → onlara kavuşur, mektubu sana verir (tam kanıt) · yalniz: dört kuzen öldü → yalnız ölür, mektup Saray'da
     yarim: ikisi de değil → mektubun yarısı kalır, öbür yarısı sonraki perdelerde aranır. */
  pitircikSonu() { const K = Anlati.h.olay['secim:kuzenler']; return K && K.deger === 'kurtuldu' ? 'kavusur' : K && K.deger === 'kayboldu' ? 'yalniz' : 'yarim'; },
  pitircikOlum(D) {
    if (Anlati.oldu('pitircik_oldu')) return;
    const son = this.pitircikSonu(), O = ORMAN.dilim.olum, R = D.odalar.koy_sokak, x0 = R.x * TS, y0 = (R.y + 11) * TS - 30;
    D.afis.t = 0;                                                    // sahne sırasında oda başlığı çıkmaz
    const px = x0 + 11 * TS, p = D.p, pgx = D.aktif.x * TS + p.x, yon = pgx >= px ? 1 : -1;
    if (Math.abs(pgx - px) < 3 * TS || Math.abs(pgx - px) > 9 * TS) { p.x = px + yon * 5 * TS - D.aktif.x * TS; p.vx = 0; }
    p.face = -yon;                                                   // Göko ona döner
    const adim = [{ aktor: { kim: 'pitircik', gx: px, gy: y0, face: yon } }, { fn: () => { const a = Sahne.aktor('pitircik'); if (a) { a.poz = 'otur'; a.kare = 0; } } }];
    if (son === 'kavusur') {                                         // kuzenler: ikisi çitin ardında, biri yanında diz çökmüş (Göko'yla arası açık kalır)
      for (const tx of [7, 8.2, 12.4]) adim.push({ aktor: { kim: 'koylu', gx: x0 + tx * TS, gy: y0, face: tx < 11 ? yon : -yon } });
      adim.push({ fn: () => { const L = Sahne.aktorler.filter(a => a.kim === 'koylu'); if (L[2]) { L[2].poz = 'in'; L[2].kare = 0; } } });
    }
    if (Sound.ctx && typeof Ses === 'object') Ses.sus(8);
    adim.push({ soyle: [...O.giris, ...O[son]] }, { fn: () => { const a = Sahne.aktor('pitircik'); if (a) { a.poz = 'otur'; a.kare = 1; } } }, { bekle: 60 });
    adim.push({ fn: D2 => this.pitircikSonrasi(D2, son) });
    adim.push({ soyle: son === 'kavusur' ? O.mektupTam : son === 'yarim' ? O.mektupYarim : [['not', 'Melisa\'nın mektubu yok. Saray onu aldı.']] });
    if (Game.save.world.state.pitircikDudugu) adim.push({ soyle: O.dudukYok });
    adim.push({ sor: O.karar }, { soyle: O.son });
    Sahne.baslat(adim, D2 => { for (const a of Sahne.aktorler) a.sil = true; for (const k of [1, 2, 3]) Anlati.olay('pitircik_yas_' + k); Anlati.olay('dilim_bitti'); D2.afis = { ust: 'Birinci perdenin sonu', ad: 'Unutmayanlar', t: 220 }; D2.kaydet(); });
  },
  pitircikSonrasi(D, son) {
    const K = Kisi.kayit('pitircik'); K.eskiYer = { oda: 'koy_sokak', tx: 11, ty: 10 };          // izi (çantası) ölüm yerinde kalır
    K.gecis = K.gecis || {}; K.gecis[0] = K.gecis[1] = true;                                          // ölümden sonra kuzen sonucu onu "eve döndürmez"
    Anlati.olay('pitircik_oldu', { sonuc: son }); Anlati.olay('pitircik_oldu_' + son);
    if (son === 'kavusur') Anlati.h.kanit.g_mektubu = true;
    else if (son === 'yarim') { Anlati.h.kanit.g_mektubu_yarim = true; Anlati.olay('mektup_eksik'); }
    else Anlati.olay('mektup_saray');
    if (Game.save.world.state.pitircikDudugu) Game.save.world.state.dudukMiras = true;                // emanet → miras: Pıtırcık'ın düdüğü
    D.kaydet();
  },
  /* ---------------- nesneler: N (dize), W (sonra), J (sahne), I (Fısıltı Ağacı), A (adlar listesi olan odalarda) ---------------- */
  dizeTanim(o, n) { const L = ORMAN.odalar[o.id].dize || [], i = o.nesneler.filter(m => m.tip === 'N').indexOf(n); return L[i] || [1, false]; },
  adTanim(o, n) { const L = ORMAN.odalar[o.id].adlar; if (!L) return null; return L[o.nesneler.filter(m => m.tip === 'A').indexOf(n)] || null; },
  istem(D, n) {
    const o = D.aktif;
    if (n.tip === 'N') { const [no, fener] = this.dizeTanim(o, n); if (fener && !D.fenerYanik) return null; return this.dize()[no] ? 'dizeyi oku' : 'kazıntıya bak'; }
    if (n.tip === 'W') return 'incele';
    if (n.tip === 'J') return null;
    if (n.tip === 'I') return 'Fısıltı Ağacı\'na fısılda';
    if (n.tip === 'A') { const ad = this.adTanim(o, n); if (!ad) return undefined; return D.fenerYanik && !D.d.adlar.includes(ad) ? 'dinle' : null; }
    return undefined;
  },
  etkilesim(D, n) {
    const o = D.aktif;
    if (n.tip === 'N') {
      const [no] = this.dizeTanim(o, n), yeni = !this.dize()[no];
      this.dize()[no] = true; if (yeni) { Sound.sfx('secret'); Anlati.olay('dize_' + no); }
      D.soyle([['not', `Bir dize kazınmış: "${ORMAN.dilim.dizeler[no]}"`], ['not', `Ninni: ${this.dizeSay()}/4 dize.` + (this.dizeSay() >= 4 ? ' Ninninin tamamını biliyorsun.' : '')]]);
      D.kaydet(); return true;
    }
    if (n.tip === 'W') { const S = ORMAN.dilim.sonra[o.sonra || ORMAN.odalar[o.id].sonra]; D.soyle([['not', S.metin]]); Anlati.olay('sonra_' + (o.sonra || ORMAN.odalar[o.id].sonra)); D.kaydet(); return true; }
    if (n.tip === 'I') { this.agac(D); return true; }
    if (n.tip === 'A') {
      const ad = this.adTanim(o, n); if (!ad) return false;
      const V = HIKAYE_VERI.adlar[ad];
      D.d.adlar.push(ad); Sound.sfx('secret'); D.kaydet();
      D.soyle([['ad', V.fisilti || V.not], ['not', `*${V.ad}.* Adını Unutulanlar Defteri'ne yazdın.`]], () => { Anlati.olay('ad_' + ad); D.kaydet(); });
      return true;
    }
    return false;
  },
  /* Fısıltı Ağacı: bildiğin bir sırrı ver, unuttuğun bir dizeyi al. Sır kökten köke yayılır (Tolga'ya satmakla aynı sonuç). */
  agac(D) {
    const A = ORMAN.dilim.agac, h = Anlati.h;
    Anlati.olay('agac_gordu');
    const eksik = [1, 2, 3, 4].filter(i => !this.dize()[i]);
    if (!eksik.length) { D.soyle(A.hepsi); return; }
    const L = Object.entries(HIKAYE_VERI.sirlar).filter(([k]) => h.kanit[k] && !Anlati.oldu('sir_satildi_' + k));
    if (!L.length) { D.soyle(A.bos); return; }
    Secenek.ac({ soru: A.soru, secenekler: [
      ...L.map(([k, S]) => ({ metin: S.ad, fn: () => {
        const no = eksik[0]; this.dize()[no] = true;
        Anlati.olay('sir_satildi_' + k); Anlati.olay('agac_' + k); Anlati.olay('dize_' + no);
        Sahne.baslat([{ soyle: [...A.verdi, ['fisilti', ORMAN.dilim.dizeler[no]], ['not', `Ninni: ${this.dizeSay()}/4 dize.`]] }]); D.kaydet();
      } })),
      { metin: 'Vazgeç.' }] });
  },
  /* Pıtırcık'ın çantası: son mektup (tuhaf son "Teslim Edilemedi") */
  izEk(D, n) {
    if (n.id !== 'pitircik') return;
    if (typeof GorevEk === 'object' && GorevEk.mektupAl()) {                  // derinlik turu 5b: çantadaki üç mektup (teslim edilmemiş)
      D.soyle([['not', 'Çantada dört mektup. Üçünün üstünde köyden adlar: Kova Nine, Tolga Hoca, Melisa. Mühürleri sağlam.'], ['goko', 'İlk iş günüydü. Bitireyim.']]); D.kaydet(); }
    if (Anlati.oldu('tuhaf_mektup')) return;
    D.soyle([], () => Secenek.ac({ soru: ['not', 'Mühürlü mektubun üstünde senin adın.'], secenekler: [
      { metin: 'Mektubu aç.', olay: 'tuhaf_mektup', satirlar: [['not', 'İçinde tek satır, tanıdık bir el yazısıyla: "Feneri yakma, Göko. Yaktığın an seni de görürler." İmza: D.'], ['goko', 'Bu benim için değildi. Ya da on iki yıl geç geldi.']] },
      { metin: 'Dokunma.' }] }));
  },

  /* ---------------- çizim ---------------- */
  dekorCiz(D, g, tip, x, y, a, b, R, e) {
    const t = D.t, karanlik = this.g('toren') && R.koy;
    if (tip === 'kandil') {                          // şenlik kandilleri: ip boyunca; tören sonrası sönük
      const w = a * TS, sark = b;
      for (let i = 0; i <= w; i++) { const yy = y - TS + Math.round(Math.sin(i / w * Math.PI) * sark); g.fillStyle = PAL.kabuk[2]; g.fillRect(x + i, yy, 1, 1);
        if (i % 24 === 12) { g.fillStyle = PAL.tas[0]; g.fillRect(x + i - 1, yy + 1, 3, 4); g.fillStyle = karanlik ? PAL.gece[2] : (t + i) % 23 < 12 ? PAL.kehribar[4] : PAL.kehribar[3]; g.fillRect(x + i, yy + 2, 1, 2); } }
      return true;
    }
    if (tip === 'iskele') {                          // kule iskelesi: iki dikme, her katta kiriş ve kalın X destek (arkada)
      const w = a * TS, h = b * TS, kat = 48;
      for (let k = 0; k + kat <= h; k += kat) {
        const y0 = y - k - kat;
        g.fillStyle = PAL.kabuk[1];
        for (let i = 4; i < w - 4; i++) { const f = (i - 4) / (w - 8), d1 = Math.round(f * (kat - 4)), d2 = Math.round((1 - f) * (kat - 4)); g.fillRect(x + i, y0 + 2 + d1, 1, 2); g.fillRect(x + i, y0 + 2 + d2, 1, 2); }
        g.fillStyle = PAL.kabuk[2]; g.fillRect(x, y0, w, 3); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y0, w, 1);
      }
      for (const dx of [0, w - 5]) { g.fillStyle = PAL.kabuk[2]; g.fillRect(x + dx, y - h, 5, h); g.fillStyle = PAL.kabuk[3]; g.fillRect(x + dx, y - h, 1, h); g.fillStyle = PAL.gece[0]; g.fillRect(x + dx + 4, y - h, 1, h); }
      return true;
    }
    if (tip === 'kursu') {                           // kürsü: tahta, kehribar örtü (tören sonrası yırtık)
      g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 2, y - 34, 100, 2);
      g.fillStyle = karanlik ? PAL.kabuk[1] : PAL.kehribar[1]; for (let i = 0; i < 96; i += 2) g.fillRect(x + i, y - 32, 2, karanlik ? 3 + (i * 7 % 5) : 7);
      if (!karanlik) { g.fillStyle = PAL.kehribar[3]; for (let k = -3; k <= 3; k++) { g.fillRect(x + 48 + k, y - 29, 1, 1); g.fillRect(x + 48, y - 29 + k, 1, 1); } }
      return true;
    }
    if (tip === 'direk') {                           // şenlik direği, dört çentikli
      g.fillStyle = PAL.kabuk[2]; g.fillRect(x + 6, y - 52, 4, 52); g.fillStyle = PAL.kabuk[3]; g.fillRect(x + 6, y - 52, 1, 52);
      g.fillStyle = PAL.gece[1]; for (let k = 0; k < 11; k++) for (let j = 0; j < 4; j++) g.fillRect(x + 7 + (j % 2), y - 48 + k * 4 + (j >> 1), 1, 1);
      g.fillStyle = karanlik ? PAL.kabuk[1] : PAL.tehlike[1]; g.fillRect(x + 10, y - 50, 6, 4);
      return true;
    }
    if (tip === 'kamyonet') {                        // Mert'in kamyoneti
      g.fillStyle = PAL.gece[2]; g.fillRect(x - 20, y - 18, 44, 12); g.fillStyle = PAL.tas[0]; g.fillRect(x + 10, y - 26, 14, 9); g.fillStyle = PAL.sis[1]; g.fillRect(x + 13, y - 24, 8, 5);
      g.fillStyle = PAL.kabuk[2]; for (let k = 0; k < 3; k++) g.fillRect(x - 17 + k * 9, y - 24, 7, 6);
      g.fillStyle = PAL.gece[0]; for (const dx of [-14, 16]) g.fillRect(x + dx, y - 6, 7, 6); g.fillStyle = PAL.tas[1]; for (const dx of [-12, 18]) g.fillRect(x + dx, y - 4, 2, 2);
      return true;
    }
    if (tip === 'ev') {                              // köy evi: dolu çatı, saçak, baca, kapı; pencereler köyün sayacıyla yanar
      const w = a * TS, n = b, h = 58, st = this.d.state.koy, acP = typeof Aclik === 'object' ? Aclik.pencere() : null, yanik = acP != null ? Math.max(0, acP - ((e && e[5]) || 0)) : this.g('toren') ? Math.max(0, st.pencere + (st.yagVerildi || 0) - ((e && e[5]) || 0)) : 99;
      this.evCiz(g, x, y, w, h, n, yanik, t, 1);
      return true;
    }
    if (tip === 'cit') {                             // tahta çit: dikmeler ve iki kuşak (a: karo genişliği)
      const w = a * TS;
      g.fillStyle = PAL.gece[0]; g.fillRect(x, y - 1, w, 1);
      for (let i = 0; i <= w; i += 7) { const h = 15 + (i * 5 % 3); g.fillStyle = PAL.kabuk[1]; g.fillRect(x + i, y - h, 3, h); g.fillStyle = PAL.kabuk[3]; g.fillRect(x + i, y - h, 1, h); g.fillStyle = PAL.gece[1]; g.fillRect(x + i + 2, y - h, 1, h); }
      for (const ry of [11, 5]) { g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 1, y - ry, w + 3, 2); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 1, y - ry, w + 3, 1); }
      g.fillStyle = PAL.kabuk[1]; g.fillRect(x + w - 6, y - 9, 6, 1);        // kırık kuşak ucu
      return true;
    }
    if (tip === 'evArka') {                          // meydanın arkasındaki evler: koyu silüet, birkaç pencere (3. perdeden sonra köyün hâli: js/dunya/aclik.js)
      const acH = typeof Aclik === 'object' && Aclik.pencere() != null ? Aclik.hal : null;
      const kar = this.g('toren');
      for (let i = 0; i < a; i++) { const ex = x + i * 74 + (i * 37 % 19), ew = 50 + (i * 13 % 18), eh = 38 + (i * 7 % 14);
        this.evCiz(g, ex, y - 10, ew, eh, 2, acH ? { tok: 2, tarikat: 2, kit: i % 3 === 0 ? 1 : 0, ac: 0 }[acH] : kar ? (i % 3 === 0 ? 1 : 0) : 2, t + i * 17, 0);
        g.fillStyle = PAL.gece[1]; g.fillRect(ex - 1, y - 10, ew + 2, 10);                     // taş temel: ev zemine oturur
        g.fillStyle = PAL.tas[0]; for (let k = 0; k < ew; k += 6) g.fillRect(ex + k + (k % 12 ? 0 : 2), y - 7 + (k % 12 ? 0 : 3), 4, 2); }
      g.fillStyle = PAL.gece[1]; for (let k = 0; k < a * 74; k += 5) g.fillRect(x + k, y - 6 - (k % 3), 2, 6 + (k % 3));   // evlerin önünde alçak çit
      g.fillStyle = PAL.gece[2]; g.fillRect(x, y - 4, a * 74, 1);
      return true;
    }
    if (tip === 'tezgah') {                          // şenlik tezgâhı: tente, tahta; tören sonrası devrik
      const kar = this.g('toren'), cols = [PAL.tehlike[1], PAL.kehribar[1], PAL.sis[2]];
      for (let i = 0; i < a; i++) { const tx0 = x + i * 58;
        if (kar) { g.fillStyle = PAL.kabuk[1]; g.fillRect(tx0, y - 6, 36, 4); g.fillRect(tx0 + 4, y - 12, 3, 8); g.fillStyle = cols[i % 3]; for (let k = 0; k < 30; k += 3) g.fillRect(tx0 + 2 + k, y - 3 + (k % 2), 2, 2); continue; }
        g.fillStyle = PAL.kabuk[1]; g.fillRect(tx0, y - 30, 2, 30); g.fillRect(tx0 + 34, y - 30, 2, 30);
        g.fillStyle = PAL.kabuk[2]; g.fillRect(tx0 - 2, y - 14, 40, 3); g.fillStyle = PAL.kabuk[3]; g.fillRect(tx0 - 2, y - 14, 40, 1);
        for (let k = 0; k < 40; k++) { g.fillStyle = (k >> 2) % 2 ? cols[i % 3] : PAL.kemik[0]; g.fillRect(tx0 - 2 + k, y - 34 + Math.abs((k % 8) - 4) / 2, 1, 4); }
        g.fillStyle = PAL.kehribar[2]; for (let k = 0; k < 4; k++) g.fillRect(tx0 + 4 + k * 8, y - 18, 4, 4); }
      return true;
    }
    if (tip === 'kalabalik') {                       // şenlik kalabalığı silüeti (tören öncesi); sonra yalnız bırakılmış bir şal, bir fener
      if (this.g('toren')) { g.fillStyle = PAL.kabuk[2]; g.fillRect(x + 40, y - 2, 12, 2); g.fillStyle = PAL.tas[0]; g.fillRect(x + 90, y - 5, 4, 5); return true; }
      for (let i = 0; i < a; i++) { const px = x + i * 11 + (i * 7 % 5), hb = 20 + (i * 5 % 7), sal = (t >> 5) + i;
        g.fillStyle = PAL.gece[2]; g.fillRect(px, y - hb, 8, hb); g.fillRect(px + 1, y - hb - 6 + (sal % 9 === 0 ? 1 : 0), 6, 6);
        g.fillStyle = PAL.sis[0]; g.fillRect(px + 1, y - hb - 6, 6, 1); if (i % 4 === 1) { g.fillStyle = PAL.kehribar[(t >> 3) % 2 ? 3 : 2]; g.fillRect(px + 7, y - hb + 2, 2, 3); } }
      return true;
    }
    if (tip === 'mezarlik') {                        // eski taşlar + öldürülen her sisli için yeni bir taş
      const yeni = this.g('toren') ? this.d.state.koy.mezar : 0, P = Anlati.h.olay.pitircik_oldu;
      if (P) {                                       // Pıtırcık'ın mezarı: kavuştuysa yedi taş ve asılı çanta; yalnızsa adsız; yarımsa yarım kazınmış ad
        const px = x - 34; g.fillStyle = PAL.tas[1]; g.fillRect(px, y - 13, 8, 13); g.fillRect(px + 1, y - 14, 6, 1); g.fillStyle = PAL.gece[1];
        if (P.sonuc !== 'yalniz') for (let k = 0; k < (P.sonuc === 'kavusur' ? 5 : 2); k++) g.fillRect(px + 2 + k, y - 10, 1, 1);
        if (P.sonuc === 'kavusur') { g.fillStyle = PAL.tas[0]; for (let k = 0; k < 7; k++) g.fillRect(px - 8 + k * 3, y - 2, 2, 2); g.fillStyle = PAL.kabuk[2]; g.fillRect(px + 8, y - 12, 5, 6); g.fillStyle = PAL.kehribar[2]; g.fillRect(px + 7, y - 13, 1, 4); }
        if (P.sonuc === 'yarim') { g.fillStyle = PAL.kemik[0]; g.fillRect(px + 2, y - 6, 1, 1); }
      }
      for (let i = 0; i < 4 + yeni; i++) { const px = x - 20 + (i % 8) * 10, py = y - (i >= 8 ? 3 : 0), yen = i >= 4;
        g.fillStyle = yen ? PAL.tas[1] : PAL.tas[0]; g.fillRect(px, py - 9, 6, 9); g.fillRect(px + 1, py - 10, 4, 1); if (yen) { g.fillStyle = PAL.kemik[0]; g.fillRect(px + 2, py - 7, 2, 1); } }
      return true;
    }
    if (tip === 'tebesir') {                         // Merve'nin tebeşir çizimi
      g.fillStyle = PAL.kemik[0];
      for (let k = 0; k < 4; k++) { const px = x - 12 + k * 7; g.fillRect(px, y - 1, 1, 1); g.fillRect(px - 1, y - 2, 3, 1); g.fillRect(px, y - 4, 1, 2); }
      if (this.g('toren') && !this.g('donus')) for (let k = 0; k < 30; k++) g.fillRect(x + 14 + k * 3, y - 1 - (k % 2), 2, 1);
      return true;
    }
    if (tip === 'kuyu') {                            // kök kuyusunun ağzı: taş halka
      g.fillStyle = PAL.tas[0]; g.fillRect(x - 3, y - 4, 3, 4); g.fillRect(x + 32, y - 4, 3, 4); g.fillStyle = PAL.tas[1]; g.fillRect(x - 3, y - 5, 3, 1); g.fillRect(x + 32, y - 5, 3, 1);
      return true;
    }
    if (tip === 'besikler') {                        // köklerden sarkan boş beşikler (sallanır)
      const n = Math.floor(a / 3);
      for (let i = 0; i < n; i++) { const px = x + i * 48 + 10, sal = Math.round(Math.sin(t / 50 + i * 1.7) * 3), uz = 26 + (i * 13) % 30;
        g.fillStyle = PAL.tas[1]; g.fillRect(px + sal, y - TS, 1, uz);
        g.fillStyle = PAL.kabuk[4]; g.fillRect(px - 6 + sal, y - TS + uz, 13, 2); g.fillRect(px - 6 + sal, y - TS + uz - 4, 1, 4); g.fillRect(px + 6 + sal, y - TS + uz - 4, 1, 4);
        g.fillStyle = PAL.kemik[0]; g.fillRect(px - 6 + sal, y - TS + uz, 13, 1);
        g.fillStyle = PAL.gece[0]; g.fillRect(px - 5 + sal, y - TS + uz - 2, 11, 2); }
      return true;
    }
    if (tip === 'merveBesik') {                      // Merve'nin beşiği: kökten örülmüş; içinde Merve uyur
      g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 12, y - 8, 26, 8); g.fillStyle = PAL.kabuk[4]; for (let k = 0; k < 26; k += 3) g.fillRect(x - 12 + k, y - 10 - (k % 2), 1, 10);
      g.fillStyle = PAL.kemik[0]; g.fillRect(x - 13, y - 9, 28, 1); g.fillStyle = PAL.gece[0]; g.fillRect(x - 14, y - 1, 30, 1);
      if (!Anlati.oldu('merve_bulundu')) { g.fillStyle = PAL.sis[3]; g.fillRect(x - 6, y - 12, 14, 4); g.fillStyle = PAL.sis[4]; g.fillRect(x - 6, y - 12, 14, 1); g.fillStyle = PAL.ten[2]; g.fillRect(x - 10, y - 13, 4, 4); g.fillStyle = PAL.gece[1]; g.fillRect(x - 11, y - 14, 5, 2);
        if ((t >> 5) % 2) { g.fillStyle = PAL.sis[4]; g.fillRect(x - 12, y - 18 - ((t >> 3) % 4), 1, 1); } }
      return true;
    }
    if (tip === 'planor') {                          // Doğan'ın planörü: kırık kanat, kuyruk, kurşun deliği
      g.fillStyle = PAL.kemik[0]; for (let k = 0; k < 44; k++) g.fillRect(x - 30 + k, y - 20 + Math.round(k * 0.28), 1, 2);
      g.fillStyle = PAL.tas[1]; for (let k = 0; k < 44; k += 6) g.fillRect(x - 30 + k, y - 19 + Math.round(k * 0.28), 1, 3);
      g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 8, y - 12, 22, 8); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 8, y - 12, 22, 1);
      g.fillStyle = PAL.kemik[0]; g.fillRect(x + 14, y - 22, 3, 12); g.fillStyle = PAL.kehribar[2]; g.fillRect(x + 14, y - 20, 3, 2);
      g.fillStyle = PAL.gece[0]; g.fillRect(x + 2, y - 10, 2, 2);
      g.fillStyle = PAL.yaprak[3]; for (let k = 0; k < 9; k++) g.fillRect(x - 6 + k * 3, y - 4 - (k % 2), 2, 1);
      return true;
    }
    return false;
  },
  /* ev: duvar tahtaları, dolu üçgen çatı + saçak, baca (dumanı tören öncesi), kapı, pencereler. on: 1 ön plan, 0 arka silüet */
  evCiz(g, x, y, w, h, n, yanik, t, on) {
    const duvar = on ? PAL.gece[1] : PAL.gece[2], tahta = on ? PAL.kabuk[1] : PAL.sis[0], cati = on ? PAL.kabuk[1] : PAL.gece[1], catiK = on ? PAL.kabuk[2] : PAL.sis[0];
    g.fillStyle = duvar; g.fillRect(x, y - h, w, h);
    g.fillStyle = tahta; for (let k = 3; k < w; k += 5) g.fillRect(x + k, y - h, 1, h);
    const ch = Math.round((w + 12) * 0.32);
    for (let r = 0; r < ch; r++) { const yar = Math.round((w / 2 + 6) * (r + 1) / ch), y0 = y - h - ch + r; g.fillStyle = r === ch - 1 ? PAL.gece[0] : cati; g.fillRect(x + w / 2 - yar, y0, yar * 2, 1);
      if (r % 4 === 2 && r < ch - 1) { g.fillStyle = catiK; for (let k = (r >> 2) % 2 ? 3 : 0; k < yar * 2 - 2; k += 6) g.fillRect(x + w / 2 - yar + k, y0, 3, 1); } }        // kiremit sıraları
    g.fillStyle = on ? PAL.kabuk[3] : PAL.sis[1]; for (let r = 0; r < ch; r++) { const yar = Math.round((w / 2 + 6) * (r + 1) / ch); g.fillRect(x + w / 2 - yar, y - h - ch + r, 1, 1); g.fillRect(x + w / 2 + yar - 1, y - h - ch + r, 1, 1); }
    g.fillStyle = PAL.gece[0]; g.fillRect(x - 6, y - h, w + 12, 1);                                       // saçak gölgesi
    const bx = x + Math.round(w * 0.72); g.fillStyle = on ? PAL.tas[0] : PAL.gece[2]; g.fillRect(bx, y - h - ch + 2, 5, Math.round(ch * 0.6)); g.fillStyle = on ? PAL.tas[1] : PAL.sis[0]; g.fillRect(bx - 1, y - h - ch + 1, 7, 1);
    if (on && !this.g('toren')) { g.fillStyle = PAL.sis[2]; for (let k = 0; k < 4; k++) g.fillRect(bx + 2 + Math.round(Math.sin(t / 30 + k) * 2), y - h - ch - 3 - k * 4 - (t >> 3) % 4, 2, 2); }
    if (on) { g.fillStyle = PAL.kabuk[0]; g.fillRect(x + w - 18, y - 24, 11, 24); g.fillStyle = PAL.kabuk[2]; g.fillRect(x + w - 18, y - 24, 11, 1); g.fillRect(x + w - 18, y - 24, 1, 24); g.fillStyle = PAL.kehribar[1]; g.fillRect(x + w - 10, y - 13, 1, 2); }
    for (let i = 0; i < n; i++) { const px = x + 8 + i * Math.floor((w - 30) / Math.max(1, n - 1)), py = y - h + 16, yan = i < yanik, pw = on ? 7 : 5, ph = on ? 9 : 6;
      g.fillStyle = PAL.gece[0]; g.fillRect(px - 1, py - 1, pw + 2, ph + 2); g.fillStyle = yan ? ((t + i * 11) % 60 < 56 ? PAL.kehribar[3] : PAL.kehribar[2]) : PAL.gece[2]; g.fillRect(px, py, pw, ph);
      if (on) { g.fillStyle = PAL.kabuk[1]; g.fillRect(px + 3, py, 1, ph); g.fillRect(px, py + 4, pw, 1); } }
  },
  /* Merve: ayrı çocuk figürü, diğerleriyle aynı piksel ölçeğinde (12x24). Pozlar: dur (nefes), kos (2 kare). */
  MERVE: {
    dur: ['...oooo.....', '..ohhhho....', '.ohhHhhhoo..', '.ohhhhhhhho.', '.ohsssshhhoo', '.osesssdhoho', '.osssssdo.o.', '..osddso....',
      '..offFfo....', '.offFFffo...', '.occfffcco..', 'ocCccccckco.', 'ocCccccckco.', 'osCccccckso.', 'o.cCcccckco.', '..cCcccckc..',
      '..ockkkkko..', '..opp.ppo...', '..opp.ppo...', '..opp.ppo...', '..opp.ppo...', '.obbo.obbo..', '.obbo.obbo..', '.oooo.oooo..'],
    kosA: ['.opp..ppo...', '.opp...ppo..', 'opp....ppo..', 'opp.....ppo.', 'obbo....obbo', 'oooo....oooo'],
    kosB: ['..opppo.....', '..oppppo....', '..opp.ppo...', '...op.ppo...', '..obbobbo...', '..oooooooo..'],
  },
  merveKare(poz, kare) {
    const key = poz + kare; this._mk = this._mk || {}; if (this._mk[key]) return this._mk[key];
    const C = { o: PAL.gece[0], h: PAL.gece[2], H: PAL.tas[0], s: PAL.ten[2], d: PAL.ten[1], e: PAL.gece[0], c: PAL.kabuk[3], C: PAL.kabuk[4], k: PAL.kabuk[2], f: PAL.sis[3], F: PAL.sis[4], p: PAL.gece[1], b: PAL.kabuk[1] };
    let L = this.MERVE.dur.slice();
    if (poz === 'kos') L = [...L.slice(0, 18), ...(kare % 2 ? this.MERVE.kosA : this.MERVE.kosB)];
    if (poz === 'dur' && kare % 4 === 2) L = ['............', ...L.slice(0, 17), ...L.slice(18)];          // nefes: bir piksel çöker
    const P = Sanat.tampon(12, 24);
    L.forEach((r, y) => [...r].forEach((ch, x) => { if (C[ch]) P.set(x, y, C[ch]); }));
    return (this._mk[key] = P.bitir());
  },
  nesneCiz(D, g, n, x, y, R) {
    const t = D.t;
    if (n.tip === 'N') {                             // dize kazıntısı: ince çizgiler; fener gerekiyorsa yalnız ışıkta
      const [no, fener] = this.dizeTanim(R, n); if (fener && !D.fenerYanik) return true;
      const bil = this.dize()[no];
      g.fillStyle = bil ? PAL.sis[2] : PAL.sis[4]; for (let k = 0; k < 3; k++) g.fillRect(x - 5, y - 18 + k * 3, 11 - k * 2, 1);
      if (!bil && (t >> 4) % 3 === 0) { g.fillStyle = PAL.kemik[0]; g.fillRect(x, y - 22, 1, 1); }
      return true;
    }
    if (n.tip === 'W') {
      const tip = R.sonra || ORMAN.odalar[R.id].sonra;
      if (tip === 'kristal') { for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#1d4a52' : '#7fe0d8'; g.fillRect(x - 6 + k * 2, y - 8 - (k * 5 % 9), 2, 8 + (k * 5 % 9)); } }
      else if (tip === 'demir') { g.fillStyle = PAL.gece[0]; g.fillRect(x - 10, y - 30, 22, 30); g.fillStyle = PAL.tas[0]; for (let k = 0; k < 22; k += 4) g.fillRect(x - 10 + k, y - 30, 2, 30); g.fillStyle = PAL.kehribar[1]; g.fillRect(x, y - 18, 3, 3); }
      else if (tip === 'ruzgar') { g.fillStyle = PAL.tas[1]; for (let k = 0; k < 40; k++) g.fillRect(x + Math.round(Math.sin(k / 6) * 2), y - 4 - k * 3, 1, 2);
        g.fillStyle = PAL.sis[3]; for (let k = 0; k < 5; k++) g.fillRect(x - 8 + k * 4, y - 10 - ((t + k * 23) % 90), 1, 4); }
      return true;
    }
    if (n.tip === 'J') return true;
    if (n.tip === 'I') {                             // Fısıltı Ağacı: duvardaki ağız gibi bir oyuk, içinde soluk ışık
      g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 9, y - 26, 19, 2); g.fillRect(x - 10, y - 24, 2, 18); g.fillRect(x + 9, y - 24, 2, 18);
      g.fillStyle = PAL.gece[0]; g.fillRect(x - 8, y - 24, 17, 18);
      g.fillStyle = (t >> 4) % 2 ? PAL.sis[3] : PAL.sis[2]; for (let k = 0; k < 4; k++) g.fillRect(x - 5 + k * 3, y - 14 + Math.round(Math.sin(t / 20 + k) * 2), 1, 1);
      return true;
    }
    return false;
  },
  karoCiz(D, g, c, R, tx, ty, x, y) {
    if (c !== 'R') return false;
    if (D.kapiAcik(R.id + '_R')) { if (ty % 3 === 0) { g.fillStyle = PAL.kabuk[1]; g.fillRect(x + 2, y + 12, 6, 2); } return true; }
    for (let i = 0; i < 5; i++) { const sx = x + 1 + i * 3, dal = Math.round(Math.sin((ty * 3 + i) * 1.3) * 1.5); g.fillStyle = i % 2 ? PAL.kabuk[2] : PAL.kabuk[3]; g.fillRect(sx + dal, y, 2, TS); }
    g.fillStyle = PAL.sis[2]; if ((D.t + ty * 7) % 80 < 40) g.fillRect(x + 7, y + (D.t >> 2) % TS, 1, 1);
    return true;
  },
  isiklar(D, L, R, rx, ry) {
    const kar = this.g('toren');
    for (const [tip, tx, ty, a, b] of R.dekor) {
      const x = rx + tx * TS, y = ry + (ty + 1) * TS;
      if (tip === 'kandil' && !(kar && R.koy)) for (let i = 12; i <= a * TS; i += 48) L.push({ x: x + i, y: y - TS + Math.round(Math.sin(i / (a * TS) * Math.PI) * b) + 3, r: 34, g: 0.8, sic: 0.2 });
      else if (tip === 'ev' && kar) { const st = this.d.state.koy; if (st.pencere + (st.yagVerildi || 0) > 0) L.push({ x: x + 14, y: y - 36, r: 30, g: 0.6, sic: 0.18 }); }
      else if (tip === 'ev') L.push({ x: x + 14, y: y - 36, r: 30, g: 0.6, sic: 0.18 });
    }
    for (const n of R.nesneler) {
      const x = rx + n.x, y = ry + n.y;
      if (n.tip === 'I') L.push({ x, y: y - 16, r: 30, g: 0.6, renk: PAL.sis[4], sic: 0.06 });
      else if (n.tip === 'N' && !this.dize()[this.dizeTanim(R, n)[0]] && (!this.dizeTanim(R, n)[1] || D.fenerYanik)) L.push({ x, y: y - 16, r: 18, g: 0.5, renk: PAL.sis[4], sic: 0.05 });
    }
    if (this.boss && !this.boss.sil && this.boss.R === R) { const m = this.boss.merkez(); L.push({ x: m.gx - (D.kgx), y: m.gy - D.kgy - 10, r: 70, g: 0.7, renk: PAL.sis[4], sic: 0.08 }); }
  },
  ustCiz(D, g, kx, ky) {                            // kırılan taşın dört parçası (tören)
    for (const q of this.parcaKir) { const x = Math.round(q.x - kx), y = Math.round(q.y - ky); g.fillStyle = PAL.kehribar[4]; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PAL.kehribar[3]; g.fillRect(x - Math.round(q.vx), y - Math.round(q.vy), 1, 1); }
    if (this.flas > 0) { g.fillStyle = PAL.kehribar[4]; g.globalAlpha = this.flas / 22; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; this.flas--; }
  },
};

/* ---------------- Ninni Ana (boss) ----------------
   Bekler (beşiği sallar; konuşulabilir) → kışkırtılınca dövüş. Üç saldırı, hepsinin okunur uyarısı var (en az 24 kare + kırmızı işaret + ses):
   - kol: uzun kolunu önüne savurur (geniş, yakın).            kaçış: geri çekil ya da zıpla
   - dalga: yerden iki yana sis dalgası yayar.                  kaçış: üstünden zıpla
   - beşik: tavandan üç beşik düşer; yerleri önceden kırmızı.   kaçış: işaretlerden uzak dur
   Saldırılardan sonra toparlanırken açıktır. Yarı canın altında hızlanır, dalgayı iki kez yollar. Canı bitince yıkılır: öldürmeden çözümler hâlâ açık. */
class NinniBoss extends Dusman {
  constructor(oda, tx, ty) {
    super('ninni', oda, tx, ty, 'ninni_boss');
    Object.assign(this, { durum: 'bekle', savasta: false, sira: 0, faz: 1, dalgalar: [], dusenler: [], isaretler: [], face: -1, son: false });
  }
  get A() { return this.T.saldirilar; }
  savasBaslat(D) {
    if (this.savasta || Dilim.cozuldu()) return;
    this.savasta = true; this.fark = 2; this.durumAyarla('uyan'); D.ses('fark'); D.sarsinti = 10;
    Anlati.olay('ninni_savas'); D.soyle(ORMAN.dilim.ninniSavas);
    if (typeof Ses === 'object' && Ses.tema) Ses.tema('ninni');
  }
  update(D) {
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--;
    const A = this.A, { gx, gy } = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - gx, R = this.R;
    // çözüldüyse (konuşarak ya da yıkılınca): yok olur ya da ölür; Merve uyanır
    if (Dilim.cozuldu() && this.durum !== 'olu' && !this.cozumGordu) {
      this.cozumGordu = true; this.dalgalar = []; this.dusenler = []; this.isaretler = [];
      const yol = Anlati.h.olay['secim:ninni'].deger;
      if (typeof Ses === 'object' && Ses.tema) Ses.tema(null);
      if (yol === 'bitir') { this.canli = false; this.durumAyarla('olu'); D.ses('dusman_olum'); D.patla(gx, gy, 30, [PAL.sis[4], PAL.sis[3], PAL.kemik[0]], 2.4); D.d.state.koy.mezar++; }
      else this.durumAyarla('cozuldu');
    }
    if (this.cozumGordu && !this.merveTamam && !Sahne.aktif && !D.yazi && !Secenek.aktif) { this.merveTamam = true; Dilim.ninniCozuldu(D); }
    if (this.durum === 'olu' && this.dt > 80) this.sil = true;
    if (this.durum === 'cozuldu' && this.dt > 60) this.sil = true;
    // mermiler
    for (const w of this.dalgalar) { w.x += w.vx; w.t++; }
    this.dalgalar = this.dalgalar.filter(w => w.t < 200 && w.x > R.x * TS && w.x < (R.x + R.w) * TS);
    for (const b of this.dusenler) { b.vy += 0.25; b.y += b.vy; if (b.y >= b.zem) { b.y = b.zem; b.yerde = (b.yerde || 0) + 1; if (b.yerde === 1) { D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 5); D.patla(b.x, b.y, 6, [PAL.kabuk[3], PAL.kabuk[2]], 1.4); } } }
    this.dusenler = this.dusenler.filter(b => (b.yerde || 0) < 30);
    if (this.isaretler.length && this.durum !== 'besik_uyari') this.isaretler = [];
    if (!this.savasta || !this.canli || ['yikildi', 'olu', 'cozuldu'].includes(this.durum)) { this.fizik(D, 0); return; }
    if (typeof IliskiEk === 'object') IliskiEk.bossAdim(D, this);              // derinlik turu 7: güven yüksekse Eşref'in fişeği
    // vuruşlar
    const pb = this.oyuncuKutu(D);
    for (const w of this.dalgalar) if (!w.vurdu && Savas.kutuKes({ x0: w.x - 6, x1: w.x + 6, y0: w.y - A.dalga.boy, y1: w.y }, pb)) w.vurdu = D.oyuncuVur(1, w.x, 2.6, w);
    for (const b of this.dusenler) if (!b.vurdu && !b.yerde && Savas.kutuKes({ x0: b.x - 7, x1: b.x + 7, y0: b.y - 10, y1: b.y }, pb)) b.vurdu = D.oyuncuVur(1, b.x, 1.6);
    if (this.faz === 1 && this.can <= this.T.can * this.T.faz2Esik) { this.faz = 2; this.gecis(D, '...Beşikler. Hepsi boş. Hepsi benim.'); }
    if (this.faz === 2 && this.can <= this.T.can * this.T.faz3Esik) { this.faz = 3; this.gecis(D, 'Ayaz! Ayaz, neredesin?'); }
    const hiz = this.faz === 3 ? A.faz3Hiz : this.faz === 2 ? A.faz2Hiz : 1;
    if (this.halka) { this.halka.t++; const r = A.ninni.r * Math.min(1, this.halka.t / A.ninni.sure), o2 = Savas.oyuncuMerkez(D), du = Math.hypot(o2.gx - gx, o2.gy + 15 - gy);
      if (Math.abs(du - r) < 10 && !this.halka.tuttu && !D.p.dokunulmaz && D.p.onGround) { this.halka.tuttu = true; D.p.agT = Math.max(D.p.agT || 0, A.ninni.tutma); D.ses('sersem'); }   // ninniye kapıldın: yavaşlarsın, zıplayamazsın
      if (this.halka.t > A.ninni.sure) this.halka = null; }
    let hedefVx = 0;
    switch (this.durum) {
      case 'gecis': { hedefVx = Math.sign(this.merkezX - gx) * 0.6; if (this.dt > A.gecis) this.durumAyarla('yuz'); break; }   // evre geçişi: odanın ortasına süzülür, söylenir (vurulmaz)
      case 'uyan': { this.face = Math.sign(dx) || -1; if (this.dt > 60) this.durumAyarla('yuz'); break; }
      case 'yuz': {
        this.face = Math.sign(dx) || this.face;
        if (Math.abs(dx) > 46) hedefVx = this.face * this.T.kovala * hiz;
        if (this.dt > A.ara / hiz) { const L = this.faz === 1 ? ['kol', 'dalga', 'ninni', 'kol'] : this.faz === 2 ? ['kol', 'besik', 'dalga', 'kol', 'ninni'] : ['kol', 'aglayis', 'kol', 'besik'];
          const s = L[this.sira++ % L.length]; this.durumAyarla(s + '_uyari'); D.ses('uyari'); if (s === 'besik') this.besikIsaretle(D); }
        break;
      }
      case 'kol_uyari': { this.face = Math.sign(dx) || this.face; if (this.dt >= Math.max(24, A.kol.uyari / hiz)) { this.durumAyarla('kol'); D.ses('agir'); } break; }
      case 'kol': {
        if (this.dt <= A.kol.akt) { const K = { x0: this.face > 0 ? gx : gx - A.kol.menzil, x1: this.face > 0 ? gx + A.kol.menzil : gx, y0: gy - 22, y1: gy + 26 };
          if (!this.vurdu && Savas.kutuKes(K, pb)) this.vurdu = D.oyuncuVur(1, gx, 3.4, this); }
        if (this.dt === 1) this.vurdu = false;
        if (this.durum === 'kol' && this.dt > A.kol.akt) this.durumAyarla('toparlan');      // karşılanırsa sendele'de kalır
        break;
      }
      case 'dalga_uyari': { if (this.dt >= Math.max(24, A.dalga.uyari / hiz)) { this.dalgaYolla(D); this.durumAyarla('dalga'); } break; }
      case 'dalga': { if (this.faz === 2 && this.dt === 34) this.dalgaYolla(D); if (this.dt > (this.faz === 2 ? 60 : 30)) this.durumAyarla('toparlan'); break; }
      case 'besik_uyari': { if (this.dt >= Math.max(24, A.besik.uyari / hiz)) { this.besikDusur(D); this.durumAyarla('besik'); } break; }
      case 'besik': { if (this.dt > 50) this.durumAyarla('toparlan'); break; }
      case 'ninni_uyari': { if (this.dt >= A.ninni.uyari / hiz) { this.durumAyarla('ninni'); this.halka = { t: 0 }; D.ses('wind'); } break; }
      case 'ninni': { if (this.dt > A.ninni.sure * 0.6) { this.durumAyarla('kol_uyari'); this.dt = Math.max(0, A.kol.uyari - 18); D.ses('uyari'); } break; }      // ninniden sonra kol: kısa ama okunur (18 kare)      // ninniden sonra kol (yavaşlayanı yakalar)
      case 'aglayis_uyari': { if (this.dt >= A.aglayis.uyari / hiz) { this.durumAyarla('aglayis'); D.ses('wind'); } break; }
      case 'aglayis': { if (this.dt % A.aglayis.ara === 1 && this.dt < A.aglayis.ara * A.aglayis.sayi) this.dalgaYolla(D); if (this.dt > A.aglayis.ara * A.aglayis.sayi + 20) this.durumAyarla('toparlan'); break; }
      case 'toparlan': { if (this.dt > A.toparlan) this.durumAyarla('yuz'); break; }
      case 'sendele': { if (this.dt > A.sendele) { this.denge = this.T.denge; this.durumAyarla('yuz'); } break; }
    }
    this.fizik(D, hedefVx);
    // gövde teması
    if (!['sendele', 'toparlan', 'uyan'].includes(this.durum) && Savas.kutuKes(this.kutu(D), pb)) D.oyuncuVur(1, gx, 2.8);
  }
  gecis(D, satir) { this.durumAyarla('gecis'); this.dalgalar = []; this.isaretler = []; this.halka = null; D.ses('fark'); D.sarsinti = 12; Telsiz.soyle([['ninni', satir]]);
    const R = this.R; this.merkezX = (R.x + R.w / 2) * TS; }
  /* uyarı ve tehlikeler (parıltı, kenar ışığı ve test botu) */
  uyariKalan() { const A = this.A, hiz = this.faz === 3 ? A.faz3Hiz : this.faz === 2 ? A.faz2Hiz : 1, U = { kol_uyari: Math.max(24, A.kol.uyari / hiz), dalga_uyari: Math.max(24, A.dalga.uyari / hiz), besik_uyari: Math.max(24, A.besik.uyari / hiz), ninni_uyari: A.ninni.uyari / hiz, aglayis_uyari: A.aglayis.uyari / hiz }[this.durum]; return U == null ? -1 : Math.max(0, Math.round(U - this.dt)); }
  uyariToplam() { const A = this.A; return { kol_uyari: A.kol.uyari, dalga_uyari: A.dalga.uyari, besik_uyari: A.besik.uyari, ninni_uyari: A.ninni.uyari, aglayis_uyari: A.aglayis.uyari }[this.durum] || 1; }
  tehlikeR() { return this.durum === 'kol_uyari' ? this.A.kol.menzil + 30 : 0; }
  tehlikeler() { const L = this.dalgalar.map(w => ({ tur: 'dalga', x: w.x, vx: w.vx })); for (const x of this.isaretler) L.push({ tur: 'alan', x0: x - 10, x1: x + 10, kalan: 99 }); for (const b of this.dusenler) if (!b.yerde) L.push({ tur: 'alan', x0: b.x - 10, x1: b.x + 10, kalan: 2 }); return L; }
  kontra(D) { const dx = Savas.oyuncuMerkez(D).gx - this.merkez().gx; this.face = Math.sign(dx) || this.face;
    if (Math.abs(dx) > this.A.kol.menzil) { this.durumAyarla('dalga_uyari'); this.dt = Math.max(0, this.A.dalga.uyari - 22); D.ses('uyari'); return; }   // kolunun yetişmediği yerden dürtene (mızrak) dalga
    this.durumAyarla('kol_uyari'); this.dt = Math.max(0, this.A.kol.uyari - 14); D.ses('uyari'); }
  kontraHazir() { return this.canli && this.savasta && this.durum === 'yuz'; }
  acikMi() { return ['toparlan', 'sendele', 'besik', 'aglayis'].includes(this.durum) && !(this.durum === 'aglayis' && this.dt < 70) || this.karsiT > 0; }
  /* karşılandı: kol savuruşu savuşturuldu; kısa süre sendeler (açık) */
  karsilandi(D) { this.vurdu = 'karsilandi'; this.karsiT = this.T.karsila.acik; this.durumAyarla('sendele'); this.dt = this.T.saldirilar.sendele - this.T.karsila.acik; D.ses('denge'); }
  fizik(D, hedefVx) {
    this.vx += (hedefVx - this.vx) * 0.2;
    if (this.itme) { this.vx = this.itme * 0.4; this.itme *= 0.7; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false);
  }
  oyuncuKutu(D) { const p = D.p, o = D.aktif; return { x0: o.x * TS + p.x, x1: o.x * TS + p.x + p.w, y0: o.y * TS + p.y, y1: o.y * TS + p.y + p.h }; }
  dalgaYolla(D) {
    const { gx } = this.merkez(), y = (this.R.y) * TS + this.y + this.h, v = this.A.dalga.hiz * (this.faz === 2 ? 1.2 : 1);
    this.dalgalar.push({ x: gx - 10, y, vx: -v, t: 0 }, { x: gx + 10, y, vx: v, t: 0 }); D.ses('wind');
  }
  besikIsaretle(D) {
    const o = Savas.oyuncuMerkez(D), R = this.R, sol = R.x * TS + 5 * TS, sag = (R.x + R.w - 2) * TS;
    this.isaretler = [o.gx, o.gx - 56, o.gx + 56].map(x => Math.max(sol, Math.min(sag, x)));
  }
  besikDusur(D) {
    const R = this.R, zem = (R.y + 13) * TS;
    for (const x of this.isaretler) this.dusenler.push({ x, y: (R.y + 2) * TS, vy: 0, zem });
    this.isaretler = [];
  }
  vurul(h, o) {
    if (['yikildi', 'olu', 'cozuldu', 'uyan'].includes(this.durum) || Dilim.cozuldu()) return 'yok';
    if (this.durum === 'gecis') return 'blok';
    if (!this.savasta) { this.savasBaslat(Dunya); return 'yok'; }
    if (this.durum === 'toparlan') o = { ...o, denge: (o.denge || 1) + 1 };           // toparlanırken açık: denge daha çok düşer
    return super.vurul(h, o);
  }
  /* canı bitince ölmez, yıkılır: son karar oyuncunun */
  ol(D) {
    if (this.durum === 'yikildi') return;
    this.can = 0; this.durumAyarla('yikildi'); this.dalgalar = []; this.dusenler = []; this.isaretler = [];
    D.ses('sersem'); D.sarsinti = 16;
    D.soyle(ORMAN.dilim.ninniYikildi, () => Dilim.ninniSecenek(D));
  }
  /* ---------------- çizim: uzun, yırtık örtülü, yüzsüz bir anne (kodla, 40x60) ---------------- */
  static kare(poz, f) {
    const key = poz + f; NinniBoss._k = NinniBoss._k || {};
    if (NinniBoss._k[key]) return NinniBoss._k[key];
    const W = 48, H = 64, P = Sanat.tampon(W, H), S = PAL.sis, cx = 22;
    const kol = poz === 'kol' ? 1 : poz === 'uyari' ? 0.5 : 0, cok = poz === 'yikildi' ? 18 : 0, sal = Math.round(Math.sin(f * 0.8) * 1.5);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const yy = y - cok;
      // başlık
      const bas = Math.hypot((x - cx - sal) / 7.5, (yy - 9) / 8.5);
      if (bas < 1) { P.set(x, y, bas < 0.62 && yy > 6 ? PAL.gece[0] : this.prototype.tonS(S, 3.2 - (yy / 18) - Math.max(0, x - cx) * 0.06, x, y)); continue; }
      // örtü: omuzdan eteğe genişler, yırtık etek (dithering)
      if (yy >= 14) { const yar = 8 + (yy - 14) * 0.34, kenar = Math.abs(x - cx - sal * (1 - yy / H)) / yar;
        if (kenar < 1) { const etek = yy > H - 14 ? (yy - (H - 14)) / 14 : 0, yirt = Sanat.hash(x, f, 9) * 0.6 + Sanat.hash(x >> 1, 3, 9) * 0.4;
          if (etek > 0 && (BAYER4[y & 3][x & 3] / 16) < etek * 0.9 + (yirt > 0.7 ? 0.3 : 0)) continue;
          const kat = Math.sin((x - cx) * 0.9 + yy * 0.05) > 0.6 ? -0.5 : 0;
          P.set(x, y, this.prototype.tonS(S, 2.6 - kenar * 1.4 + kat - yy * 0.012, x, y)); } }
    }
    // kollar: uzun, ince; saldırıda öne uzanır
    const kolU = 14 + kol * 18;
    for (let k = 0; k < kolU; k++) { const x = cx + 6 + k, y = 20 + Math.round(k * (0.9 - kol * 0.8)) + cok; P.set(x, y, S[3]); P.set(x, y + 1, S[2]); }
    if (kol) for (let k = 0; k < 4; k++) P.set(cx + 6 + kolU + (k & 1), 18 + Math.round(kolU * (0.9 - kol * 0.8)) + k - 1 + cok, PAL.kemik[0]);
    // kucakta beşik (beklerken)
    if (poz === 'bekle') { for (let k = 0; k < 12; k++) { P.set(cx - 9 + k, 30, PAL.kabuk[3]); P.set(cx - 9 + k, 31, PAL.kabuk[2]); } P.set(cx - 9, 29, PAL.kabuk[3]); P.set(cx + 2, 29, PAL.kabuk[3]); }
    return (NinniBoss._k[key] = P.bitir());
  }
  tonS(S, v, x, y) { return Sanat.ton(S, v, x, y); }
  draw(g, D, kx, ky) {
    const R = this.R; let x = R.x * TS + this.x - kx; const y = R.y * TS + this.y - ky;
    if (x < -80 || x > VW + 80) return;
    const poz = this.durum === 'bekle' ? 'bekle' : this.durum === 'kol' ? 'kol' : this.durum === 'kol_uyari' ? 'uyari' : this.durum === 'yikildi' ? 'yikildi' : 'dur';
    const img = NinniBoss.kare(poz, (this.anim >> 4) % 4), pk = this.parlaK(D), uy = this.durum.endsWith('_uyari');
    const sars = this.sarsT > 0 ? [0, 1, 1, 1, 2, 2, 2, 1, 1, 1, 0][this.sarsT] || 0 : 0; x += sars * (this.sarsYon || 0);
    if (this.durum === 'olu' || this.durum === 'cozuldu') g.globalAlpha = Math.max(0, 1 - this.dt / (this.durum === 'olu' ? 80 : 60));
    const sx = Math.round(x + this.w / 2 - 22), sy = Math.round(y + this.h - 64 + Math.sin(this.anim / 30) * 1.5);
    const ciz = (im, dx = 0, dy = 0) => { if (this.face >= 0) g.drawImage(im, sx + dx, sy + dy); else { g.save(); g.translate(sx + 48 - dx, sy + dy); g.scale(-1, 1); g.drawImage(im, 4, 0); g.restore(); } };
    const a0 = g.globalAlpha;
    if (uy) { const kn = Figur.beyaz(img, PAL.tehlike[2]); g.globalAlpha = (this.dt >> 2) % 2 ? a0 : a0 * 0.6; ciz(kn, -1, 0); ciz(kn, 1, 0); ciz(kn, 0, -1); g.globalAlpha = a0; }   // uyarı: kenar ışığı
    ciz(img);
    if (pk > 0) { g.globalAlpha = a0 * pk; ciz(Figur.beyaz(img, PAL.kemik[0])); g.globalAlpha = a0; }                                       // vuruş: yarı saydam örtü
    if (this.halka) { const r = this.A.ninni.r * Math.min(1, this.halka.t / this.A.ninni.sure), cx = Math.round(x + this.w / 2), cy = Math.round(y + this.h / 2);   // ninni: genişleyen soluk halka, üstünde notalar
      g.globalAlpha = 0.55 * (1 - this.halka.t / this.A.ninni.sure * 0.6); g.strokeStyle = PAL.sis[4]; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
      g.fillStyle = PAL.kemik[0]; for (let i = 0; i < 8; i++) { const a = i * 0.785 + this.halka.t * 0.02; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r) - 2, 1, 3); g.fillRect(Math.round(cx + Math.cos(a) * r) - 1, Math.round(cy + Math.sin(a) * r) + 1, 2, 1); } g.globalAlpha = 1; }
    g.globalAlpha = 1;
    // ayak sisi
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? PAL.sis[4] : PAL.sis[3]; g.globalAlpha = 0.5; g.fillRect(Math.round(x + Sanat.hash(i, this.anim >> 3, 7) * this.w), Math.round(y + this.h - 1 - Sanat.hash(i, this.anim >> 3, 8) * 6), 1, 1); }
    g.globalAlpha = 1;
    // uyarılar: beşik düşecek yerler, dalga hazırlığı, kol
    if (this.durum === 'besik_uyari') for (const bx of this.isaretler) { const X = Math.round(bx - kx), Y = Math.round((R.y + 13) * TS - ky); g.fillStyle = (this.dt >> 2) % 2 ? PAL.tehlike[2] : PAL.tehlike[1]; g.fillRect(X - 7, Y - 2, 14, 2); g.fillRect(X - 1, Y - 8, 2, 4); }
    if (this.durum === 'dalga_uyari') { g.fillStyle = (this.dt >> 2) % 2 ? PAL.tehlike[2] : PAL.kehribar[4]; g.fillRect(Math.round(x + this.w / 2 - 12), Math.round(y + this.h - 2), 24, 2); }
    if (this.durum === 'kol_uyari') { g.fillStyle = (this.dt >> 1) % 2 ? PAL.tehlike[2] : PAL.kehribar[4]; g.fillRect(Math.round(x + this.w / 2 + this.face * 34) - 1, Math.round(y + 18), 3, 3); }
    for (const w of this.dalgalar) { const X = Math.round(w.x - kx), Y = Math.round(w.y - ky), h = this.A.dalga.boy;
      for (let k = 0; k < h; k++) { g.fillStyle = k < 3 ? PAL.sis[4] : k < 8 ? PAL.sis[3] : PAL.sis[2]; const gen = 1 + Math.round(k * 0.55), yon = Math.sign(w.vx); g.fillRect(X - gen + Math.round(Math.sin((D.t + k) / 3)) - yon * Math.max(0, 4 - k), Y - h + k, gen * 2, 1); } }
    for (const b of this.dusenler) { const X = Math.round(b.x - kx), Y = Math.round(b.y - ky); g.fillStyle = PAL.kabuk[3]; g.fillRect(X - 7, Y - 3, 14, 3); g.fillRect(X - 7, Y - 8, 1, 5); g.fillRect(X + 6, Y - 8, 1, 5); g.fillStyle = PAL.kabuk[2]; g.fillRect(X - 6, Y - 6, 12, 3); }
    // can çubuğu (dövüşte)
    if (this.savasta && !['olu', 'cozuldu'].includes(this.durum)) { const w = 120, X = VW / 2 - w / 2; g.fillStyle = PAL.gece[0]; g.fillRect(X - 1, VH - 13, w + 2, 5); g.fillStyle = PAL.sis[1]; g.fillRect(X, VH - 12, w, 3); g.fillStyle = PAL.sis[4]; g.fillRect(X, VH - 12, Math.round(w * Math.max(0, this.can) / this.T.can), 3); }
  }
}

/* menüye dönünce ortam sesi ve tema susar */
if (typeof Game === 'object' && Game.toTitle && !Game.__dilimTitle) {
  const eski = Game.toTitle; Game.__dilimTitle = true;
  Game.toTitle = function (...a) { if (typeof Ses === 'object' && Ses.ortam) { Ses.ortam(null); Ses.tema(null); } return eski.apply(this, a); };
}
