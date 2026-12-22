'use strict';
/* Yıldız Taşı: 2. perdenin sonu (Phase 5.2, adım 8c). Boss Çavuş Duman (Eski Fener Mahzeni) ve Göko'nun büyük seçimi. GDD > 8, NARRATIVE > 3.5, 3.6, 5.
   Evreler: 1) yankılardan emir: Duman geride, iki asker dizilir (Halil kaçtıysa biri eksik) · 2) duman karanlığı: oda kararır, Duman görünmez;
   her emrinde sesi bir halka gibi yerini gösterir; çan ve Eşref'in fişeği onu açığa çıkarır · 3) hatırlama: yıkılır, itiraf eder.
   Öldürmeden çözüm: G.'nin mektubunu göstermek ya da "Adını sordun mu?" (toplu mezarın adları). İki yol da dövüşü erken bitirir.
   Büyük seçim: öldür (intikam) · bağışla (tanık) · Meclis'e götür (adalet; en az iki kanıt ister). Üç arkadaş ayrı tepki verir; sonuçlar sonraki perdelere bayrak.
   Sonra köye dönüş: köy değişmiş (Duman'ın akıbeti, Sabri, Halil, Kenan, Saray'ın nöbetçileri) ve "İkinci perdenin sonu". Sayılar DUSMAN.duman (his_ayar'a eklenir). */
DUSMAN.duman = { ad: 'Çavuş Duman', aile: 'muhafiz', kutle: 3, yuzey: 'zirh', w: 14, h: 32, can: 30, denge: 12, hiz: 0.6, kovala: 1.0, gorus: 400, her: true, alarmR: 0, boss: true, figur: 'duman',
  saldiri: { menzil: 44, uyari: 26, akt: 8, top: 40, kutu: [0, 46, -6, 30], hasar: 1, itme: 3.6 },
  evre: { askerSay: 2, dumanEsik: 0.66, hatirlaEsik: 0.25, emirAra: 150, sesR: 26, dumanKarar: 0.22, gorunme: 50 } };
Figur.TIP.duman = { ad: 'Çavuş Duman', silah: 'pala', gen: 2, boy: -1, ceket: [PAL.gece[1], PAL.tas[0], PAL.kehribar[1]], astar: PAL.kehribar[0], etek: 'uzun', atki: null, serit: PAL.kehribar[3],
  pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.gece[0], PAL.gece[0]], sac: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], migfer: false, el: PAL.ten[1] };
ORMAN.konusmaci.duman = ['Çavuş Duman', '#cf7d2e'];

class DumanBoss extends Dusman {
  constructor(...a) { super(...a); this.durum = 'bekle'; this.evreNo = 0; this.emirT = 0; this.face = -1; }
  update(D) {
    if (this.donuk) return;
    if (!this.canli && this.durum !== 'olu') return;
    if (this.evreNo === 0 || this.durum === 'yikildi' || this.durum === 'karar') { this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; this.vy = Math.min(MAXFALL, this.vy + GRAV); this.vx *= 0.8; moveBody(this, this.R, false); return; }
    const E = this.T.evre, oran = this.can / this.T.can;
    if (this.evreNo === 1) {                                            // askerler: Duman emir verir, kendisi geride
      this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--;
      if (++this.emirT % E.emirAra === 0) DumanSon.emir(D, this);
      const kalan = D.varliklar.filter(v => v.dumanAskeri && v.canli).length;
      if (!kalan) { this.evreNo = 2; DumanSon.dumanEvresi(D, this); }
      this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false); return;
    }
    if (this.evreNo === 2 && oran <= E.hatirlaEsik) { DumanSon.yikil(D, this); return; }
    if (this.evreNo === 2 && ++this.emirT % E.emirAra === 0) { DumanSon.emir(D, this); this.sesT = E.gorunme; }
    if (this.sesT > 0) this.sesT--;
    super.update(D);
  }
  vurul(h, o) { if (this.evreNo === 2) h = Math.min(h, Math.max(0, this.can - 1));          // ölmez: çeyrekte yıkılır (yargı oyuncunun)
    if (this.evreNo === 1 || this.durum === 'yikildi' || this.durum === 'karar' || this.durum === 'bekle') return 'blok'; this.sesT = this.T.evre.gorunme; return super.vurul(h, o); }
  karsilandi(D) { this.vurdu = 'karsilandi'; this.durumAyarla('sendele'); this.dt = 10; this.sesT = 90; D.ses('denge'); }
  gorunur(D) { return this.evreNo !== 2 || this.sesT > 0 || D.yankiT > 0 || (DumanSon.fisekT > 0); }
  draw(g, D, kx, ky) { if (!this.gorunur(D)) { const R = this.R; if ((D.t >> 3) % 9 === 0) { g.fillStyle = PAL.kehribar[3]; g.fillRect(Math.round(R.x * TS + this.x - kx + this.w / 2), Math.round(R.y * TS + this.y - ky + 6), 1, 1); } return; } super.draw(g, D, kx, ky); }
}
DUSMAN_SINIF.duman = DumanBoss;
MAGARA_ODALAR.magara_duman.dusman = [];                                    // boss sahne ile kurulur

const DumanSon = {
  fisekT: 0,
  /* mahzene ilk giriş: karşılaşma, (varsa) erken çözümler, dövüş başlar */
  odayaGir(D, oda) {
    if (oda.id !== 'magara_duman') { if (D.dumanT) D.dumanT = 0; return; }
    if (Anlati.oldu('duman_karar_verildi')) return;
    const B = this.bossKur(D, oda); if (Anlati.oldu('duman_tanisti')) { if (B.evreNo === 0 && !Sahne.aktif && !Secenek.aktif) this.basla(D, B); return; }
    Anlati.olay('duman_tanisti'); D.afis = { ust: 'Eski Fener Mahzeni', ad: 'Çavuş Duman', t: 150 }; if (typeof Ses === 'object' && Ses.tema) Ses.tema('duman');
    const L = [['duman', 'Doğan\'ın oğlu. Yüzü aynı. Planörden düşerken de bu yüzle bakıyordu.'], ['duman', 'Fenere ben girdim. Otuz kişi. Emir Kont\'tan geldi; elim benimdi.']];
    if (Karar.perde('secim:pitircik_hesap=intikam')) L.push(['duman', 'Bir çocuk için yemin etmişsin. Ben de bir kez yemin ettim. Bak ne oldum.']);
    if (Anlati.h.kanit.kerim_tanik) L.push(['kerim', 'Çavuşum. Çocuğu sizin emrinizle... Söyleyeceğim. Her şeyi.']);
    const S = [{ metin: 'Kılıcını çek.', fn: () => this.basla(D, this.bossKur(D, oda)) }];
    if (Anlati.h.kanit.g_mektubu) S.unshift({ metin: 'G.\'nin mektubunu göster.', fn: () => this.erkenCozum(D, this.bossKur(D, oda), 'mektup') });
    if (Anlati.h.kanit.toplu_mezar || ['bekci_rasim', 'bekci_nazli', 'bekci_omer'].every(a => D.d.adlar.includes(a))) S.unshift({ metin: 'Adlarını sordun mu? Rasim. Nazlı. Ömer.', fn: () => this.erkenCozum(D, this.bossKur(D, oda), 'adlar') });
    Sahne.baslat([{ soyle: L }, { sor: { soru: ['duman', 'Ne istiyorsun?'], secenekler: S } }]);
  },
  bossKur(D, oda) {
    let B = D.varliklar.find(v => v instanceof DumanBoss && !v.sil); if (B) return B;
    B = new DumanBoss('duman', oda.id, 26, 13, 'duman'); B.fark = 2; D.varliklar.push(B); return B;
  },
  basla(D, B) {
    if (B.evreNo) return; B.evreNo = 1; Anlati.olay('duman_dovus'); D.varliklar = D.varliklar.filter(v => !v.dumanAskeri);
    const n = Math.max(1, B.T.evre.askerSay - (Anlati.oldu('halil_kacti') ? 1 : 0));
    for (let i = 0; i < n; i++) { const e = new Dusman('muhafiz', B.oda, 14 + i * 5, 13, 'duman_asker_' + i); e.dumanAskeri = true; e.fark = 2; e.durumAyarla('kovala'); e.face = -1; D.varliklar.push(e); }
    if (Anlati.oldu('yardim_halil')) D.soyle([['not', 'Halil\'in söylediği gibi: ikisi borazanı çalacaktı. Biri eksik.']]);
  },
  emir(D, B) {
    const m = B.merkez(); Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy, r: B.T.evre.sesR, t: 18, t0: 18 }); D.ses('borazan');
    const E = ['Sıra! Omuz omuza!', 'Feneri söndür!', 'Unutun. Bu bir emirdir.', 'Sol kanat, kapat!'];
    Telsiz.soyle([['duman', E[(B.emirT / B.T.evre.emirAra | 0) % E.length]]]);
  },
  dumanEvresi(D, B) {
    D.dumanT = 99999; D.sarsinti = Math.max(D.sarsinti, 8); D.ses('patlama'); Anlati.olay('duman_karanlik');
    D.soyle([['not', 'Duman, mangalı devirdi. Mahzen kara bir bulutla doldu. Yalnız sesi kaldı.']]);
    if (Anlati.oldu('yardim_esref') || Dunya.arkadasVar('esref') && Anlati.kosul(`iliski:bag:esref-goko.guven>=${HIKAYE_AYAR.iliskiEk.yardim}`)) { this.fisekT = 600; Telsiz.soyle([['esref', 'Tavandaki baca açık. Fişek atıyorum; bir süre onu göreceksin.']]); Anlati.olay('esref_fisek_duman'); }
    if (Anlati.oldu('yardim_eftu') && Dunya.arkadasVar('eftu')) { B.durumAyarla('sendele'); B.can -= 3; Telsiz.soyle([['eftu', 'Arkasındayım. Şimdi!']]); Anlati.olay('eftu_yardim_duman'); }
    B.durumAyarla('kovala');
  },
  erkenCozum(D, B, yol) {
    Anlati.olay('duman_erken_' + yol);
    D.soyle(yol === 'mektup' ? [['not', 'Zarfı açtın. Kont\'un mührü, "UNUTUN" ve altında otuz ad.'], ['duman', '...Kendi mührümü tanıyorum. Bu listeyi ben yazdım. Sonra unuttum.']]
      : [['goko', 'Rasim. Nazlı. Ömer. On dört yaşındaydı.'], ['duman', 'Ömer... Lambayı tutan çocuk. Adını hiç sormadım.'], ['duman', 'Otuz yıl. Bir kez de adını sormadım.']], () => this.yikil(D, B, true));
  },
  yikil(D, B, erken) {
    B.durumAyarla('yikildi'); B.evreNo = 3; D.dumanT = 0; for (const v of D.varliklar) if (v.dumanAskeri && v.canli) { v.canli = false; v.durumAyarla('kac'); }
    if (typeof Ses === 'object' && Ses.tema) Ses.tema(null);
    const L = [['not', erken ? 'Duman kılıcını yere bıraktı ve dizlerinin üstüne çöktü.' : 'Duman yere çöktü. Duman dağıldı; mahzende ikiniz kaldınız.'],
      ['duman', 'Planörü ben düşürdüm. Kurşun benimdi. Doğan son anda kanadı köyden çevirdi; düştüğü yer boştu. Onu da ben unuttum.'],
      ['duman', 'Parça burada. Kont istiyordu. Al. Ya da beni öldür, sonra al. İkisi de aynı ağırlıkta.']];
    if (Anlati.oldu('yardim_tosun')) L.push(['not', 'Cebindeki taşa dokundun: Tosun Dede\'nin otuz çentiği. Duman taşı görünce gözlerini kapadı.']);
    if (Anlati.oldu('yardim_ekip_dogan')) L.push(['mete', 'Göko. Buradayız. Ne yaparsan yanındayız; ama sen karar ver.']);
    Sahne.baslat([{ soyle: L }, { fn: () => this.buyukSecim(D, B) }]);
  },
  /* Göko'nun büyük seçimi (süre yok: ağır karar) */
  buyukSecim(D, B) {
    B.durumAyarla('karar'); const kanitSay = Object.keys(Anlati.h.kanit).length;
    Secenek.ac({ soru: ['goko', 'Babamı düşüren adam.'], secenekler: [
      { metin: 'Öldür.', secim: ['duman_karar', 'oldur', 'Çavuş Duman\'ı öldürdün. Babanın intikamını aldın.'], fn: () => this.sonuc(D, B, 'oldur') },
      { metin: 'Bağışla. Yaşa ve hatırla.', secim: ['duman_karar', 'bagisla', 'Çavuş Duman\'ı bağışladın; Bekçilere tanık olacak.'], fn: () => this.sonuc(D, B, 'bagisla') },
      { metin: 'Kalk. Köye, Meclis\'in önüne.', kosul: [() => kanitSay >= 2], secim: ['duman_karar', 'meclis', 'Çavuş Duman\'ı yargılanmak üzere Meclis\'e götürdün.'], fn: () => this.sonuc(D, B, 'meclis') },
    ] });
  },
  sonuc(D, B, yol) {
    Anlati.olay('duman_karar_verildi'); const S = Game.save; if (S.shards) S.shards.p2 = 'oyuncu';
    const tepki = {
      oldur: [['not', 'Paları kaldırdın. Duman bakmadı; gözünü mahzenin kırık fenerine dikti.'], ['not', 'Bitti. Babanın adı bu taşa yazılmadı; Duman\'ınki de yazılmayacak.'],
        ['eftu', '...Bir kişi daha. Hesap tuttu mu, Göko?'], ['mete', 'Karanlıkta yeni bir ad. Onunki. Fısıltılar onu da sayıyor şimdi.'], ['esref', 'Tanık öldü. Kanıt artık yalnız kâğıt.']],
      bagisla: [['duman', 'Neden?'], ['goko', 'Çünkü ölürsen unutulursun. Yaşarsan anlatırsın.'],
        ['eftu', 'Saray onu geri ister. Bunu bil.'], ['mete', 'İyi. İyi yaptın, kanka. Fısıltılar sustu bir an.'], ['esref', 'Yaşayan bir tanık. Teorik olarak en güçlü kanıt bu.']],
      meclis: [['duman', 'Köyün önünde mi? Çocukların önünde mi?'], ['goko', 'Unutturduğun herkesin önünde.'],
        ['eftu', 'Meclis onu asar, Göko. Ya da Saray köyü yakar. İkisini de gördüm.'], ['mete', 'Köy bilsin. Bilsin ki bir daha sormadan ekmek almasın.'], ['esref', 'Tutanak tutulacak. İlk kez.']],
    }[yol].filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0]));
    Sahne.baslat([{ soyle: tepki }, { fn: () => {
      if (yol === 'oldur') { B.can = 0; B.ol(D, 'bitir'); } else { B.canli = false; B.sil = true; }
      Anlati.olay('perde2_bitti'); D.kaydet();
      D.soyle([['not', 'Mahzenin dibinde Saray\'ın eski asansörü. Halatı sağlam; yukarı, kuyunun dibine çıkıyor.']], () => this.koyeDonus(D, yol));
    } }]);
  },
  /* köye dönüş: köy değişmiş */
  koyeDonus(D, yol) {
    const M = D.odalar.koy_meydan; D.yerlestir(M, 14 * TS, 11 * TS - 30); D.solma = 40; D.odayaGir(M);
    const L = [['not', 'Kuyunun kapağını iterek çıktın. Köy uyanık; meydanda herkes.']];
    L.push(['not', { oldur: 'Duman\'ın palasını şenlik direğine sapladın. Kimse çıkarmaya yanaşmıyor.', bagisla: 'Duman arkanda, elleri çözük. Köylüler yolu açtı; kimse bir şey demedi.', meclis: 'Duman\'ı meydanın ortasına, kürsünün önüne getirdin. Melisa Meclis\'i topladı.' }[yol]]);
    if (yol !== 'oldur') L.push(['not', 'Gece yarısı Saray\'ın atlıları köyün çevresinde dolaştı. Sabah meydanın iki köşesinde nöbetçi vardı.']);
    if (Anlati.oldu('sabri_kurtuldu')) L.push(['not', 'Demirhanenin bacası yeniden tütüyor. Sabri örsün başında; sana bakıp başını salladı.']);
    if (Anlati.oldu('halil_kacti')) L.push(['kova', 'Halil eve döndü. Babasının yapmadığını yaptı: bir emri dinlemedi.']);
    if (Anlati.kosul('secim:kenan=bagisla')) L.push(['melisa', 'Kenan... On yıl. Merve onu ilk gördüğünde tanımadı. Sonra kaskını tanıdı.']);
    else if (Anlati.kosul('secim:kenan=bitir')) L.push(['melisa', 'Usta yukarı geldi. Bir kask getirdi. Merve\'ye vermemi istedi; veremedim.']);
    if (Anlati.oldu('tosun_oldu')) L.push(['mete', 'Tosun Dede\'nin atkısı bende. Köyde kimse onu hatırlamıyor. Ben hatırlıyorum.']);
    Sahne.baslat([{ soyle: L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0])) }], D2 => { Anlati.olay('perde2_koy'); D2.afis = { ust: 'İkinci perdenin sonu', ad: 'Hatırlayanlar', t: 220 }; D2.kaydet(); });
  },
  adim(D) { if (this.fisekT > 0) this.fisekT--; },
  /* 2. perdeden sonra köy: şenlik süsleri indirilmiş; Duman'ın akıbeti meydanda görünür (pala direkte / Saray nöbetçileri / kürsüde Duman) */
  dekorCiz(D, g, tip, x, y, a, b, R) {
    if (!R.koy || !Anlati.oldu('perde2_koy')) return tip.startsWith('p2');
    if (tip === 'flama' || tip === 'kandil') return true;
    if (!tip.startsWith('p2')) return false;
    if (a && !Anlati.kosul(a)) return true;
    if (tip === 'p2pala') { g.fillStyle = PAL.tas[1]; g.fillRect(x + 2, y - 34, 2, 16); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 2, y - 34, 1, 14); g.fillStyle = PAL.kabuk[1]; g.fillRect(x + 1, y - 18, 4, 2); g.fillRect(x + 2, y - 16, 2, 4); return true; }
    if (tip === 'p2nobet') { D.figurCiz(g, 'muhafiz', 'dur', (D.t >> 5) % 4, x - 6, y - 30, b || 1); return true; }
    if (tip === 'p2duman') { D.figurCiz(g, 'duman', 'otur', 0, x - 6, y - 30, -1); return true; }
    return true;
  },
  /* Duman bağırınca (ses halkası) ya da fişek/çan anında kehribar bir ışıkla görünür; mangal devrilene dek mahzen loş */
  isik(D, L, R, rx, ry) {
    if (R.id !== 'magara_duman') return; const B = D.varliklar.find(v => v instanceof DumanBoss && !v.sil); if (!B) return;
    const m = B.merkez(), ox = rx - R.x * TS, oy = ry - R.y * TS;
    if (B.evreNo < 2) L.push({ x: ox + m.gx, y: oy + m.gy, r: 60, g: 0.7, renk: PAL.kehribar[3], sic: 0.2 });
    else if (B.gorunur(D)) L.push({ x: ox + m.gx, y: oy + m.gy, r: this.fisekT > 0 ? 90 : 52, g: 0.8, renk: PAL.kehribar[3], sic: 0.25 });
  },
};
/* sonraki perdelere bayraklar (karar sonuçları) */
Object.assign(KARAR_SONUC, {
  'secim:duman_karar=oldur': { bolge: { oda: 'koy_meydan', sonuc: 'Duman\'ın palası şenlik direğinde. Bekçiler bir müttefik, Saray bir düşman kazandı.', satirlar: [['not', 'Direğe saplı pala paslanmaya başlamış. Çocuklar yanından geçmiyor.']] },
    perde: { bayrak: 'duman_olu', sonuc: 'Duman\'ın ölümü Fener Burnu\'na senden önce ulaştı.' } },
  'secim:duman_karar=bagisla': { bolge: { oda: 'koy_meydan', sonuc: 'Duman köyde yaşıyor; Saray onu geri istiyor.', satirlar: [['not', 'Meydanın köşesinde Saray nöbetçisi. Duman\'ın evinin kapısına bakıyor.']] },
    perde: { bayrak: 'duman_tanik', sonuc: 'Duman, Gece\'nin karşısında tanıklık etti.' } },
  'secim:duman_karar=meclis': { bolge: { oda: 'koy_meydan', sonuc: 'Duman Meclis\'in önünde yargılanıyor; Saray köyü kuşattı.', satirlar: [['not', 'Kürsünün önünde Meclis toplanmış. Köyün dört yanında Saray\'ın meşaleleri.']] },
    perde: { bayrak: 'duman_yargi', sonuc: 'Yargının tutanağı vadinin bütün köylerine okundu.' } },
});
Object.assign(HIKAYE_VERI.etki, {
  'secim:duman_karar=oldur': { fac: { bekciler: 10, saray: -20, meclis: -5 }, rupt: { eftu: 8, mete: 10, esref: 5 } },
  'secim:duman_karar=bagisla': { fac: { bekciler: 5, meclis: 5, saray: -5 }, rupt: { mete: -10, esref: -5 }, kanit: 'duman_tanik' },
  'secim:duman_karar=meclis': { fac: { meclis: 15, saray: -10 }, rupt: { mete: -6, esref: -8, eftu: 4 }, kanit: 'duman_yargi' },
});
HIKAYE_VERI.gorev.duman = { ad: 'Çavuş Duman', kisi: 'Göko', tur: 'ikilem', baslat: ['olay:duman_tanisti'], bitis: 'karar', sonucSecim: 'duman_karar',
  asamalar: [
    { id: 'tanis', metin: 'Eski Fener Mahzeni\'nde Çavuş Duman: feneri basan, Doğan\'ı düşüren.', tamam: ['olay:duman_tanisti'] },
    { id: 'itiraf', gizli: true, metin: 'Duman itiraf etti: kurşun onundu; Doğan son anda kanadı köyden çevirmiş.', tamam: [a => a.kosul('olay:duman_karar_verildi') || a.kosul('olay:perde2_bitti') || Anlati.h.secim.some(s => s.id === 'duman_karar')] },
    { id: 'karar', metin: 'Duman\'ın akıbeti.', tamam: ['olay:secim:duman_karar'] },
  ],
  odulSonuc: { oldur: { olay: 'yardim_bekciler' }, bagisla: { kanit: 'duman_tanik', kanitAd: 'Duman\'ın tanıklığı' }, meclis: { kanit: 'duman_yargi', kanitAd: 'yargı tutanağı' } },
  sonucMetin: { oldur: 'Duman\'ı öldürdün.', bagisla: 'Duman\'ı bağışladın; tanık olacak.', meclis: 'Duman\'ı Meclis\'e götürdün.' } };
ORMAN.odalar.koy_meydan.dekor.push(['p2pala', 14, 10, 'secim:duman_karar=oldur'], ['p2nobet', 3, 10, '!secim:duman_karar=oldur', 1], ['p2nobet', 38, 10, '!secim:duman_karar=oldur', -1],
  ['p2duman', 25, 10, 'secim:duman_karar=meclis'], ['p2duman', 33, 10, 'secim:duman_karar=bagisla']);
