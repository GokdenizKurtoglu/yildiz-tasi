'use strict';
/* Yıldız Taşı: parçanın kimde kalacağı (sağlamlaştırma 4e-4f; NARRATIVE > 3.1: "Dörtlü her parçayı ele geçirmeye, bir gruba vermeye ya da yok etmeye karar verir").
   2. perdenin sonunda Duman parçayı verir; köye dönüşte gruplar ister, teklif ve tehdit eder, arkadaşlar ayrı düşünür. Oyuncu elindeki her parça için
   (orman parçası p1 elindeyse o da) karar verir: kendinde tut · Meclis · Tarikat · Saray · Bekçiler · yok et.
   Her yol bir kapı açar, bir kapı kapar (bayrak; sonraki perdeler okur) ve itibarı oynatır.
   Taşımanın ağırlığı: parça taşıyan Göko'nun göğsünde soluk bir yıldız atar; kut fısıldar (ayartma); bir can fazla (kalıcı güç);
   arkadaşların güveni düşer ve kuşkuları telsize yansır (bedel). Sayılar HIKAYE_AYAR.parca. */
HIKAYE_AYAR.parca = { tutGuven: -6, tutRupt: 4, tutCan: 1, fisiltiAra: 2400,
  yol: { meclis: { fac: { meclis: 20, saray: -10 }, rupt: { mete: -8 } }, tarikat: { fac: { tarikat: 20, bekciler: -15 }, rupt: { mete: -6, esref: 4 } },
    saray: { fac: { saray: 25, bekciler: -20, meclis: -10 }, rupt: { eftu: -8, mete: 6, esref: -4 } }, bekciler: { fac: { bekciler: 20, saray: -15 }, rupt: { eftu: 3 } },
    yok: { fac: { bekciler: 12, saray: -12, tarikat: -8 }, rupt: { esref: 6 } } } };
const PARCA_AD = { p1: 'orman parçası', p2: 'mağara parçası', p3: 'fener parçası', p4: 'bulut parçası' };
const ParcaKarar = {
  elde() { const S = Game.save.shards || {}; return Object.keys(S).filter(k => S[k] === 'oyuncu'); },
  /* köye dönüşte: grupların sözleri, arkadaşların görüşü, sonra karar */
  ac(D, p, bitince) {
    if (Game.save.shards[p] !== 'oyuncu' || Anlati.oldu('parca_karar_' + p)) { if (bitince) bitince(D); return; }
    Anlati.olay('parca_karar_' + p);
    const duman = Anlati.kosul('secim:duman_karar=oldur') ? 'oldur' : Anlati.kosul('secim:duman_karar=meclis') ? 'meclis' : 'bagisla';
    const Z = this.ozel && this.ozel[p], L = Z ? Z.giris() : [['not', `Meydanda herkes ${PARCA_AD[p]}na bakıyor. Avucunda soğuk, ağır; ışığı içine çekiyor.`],
      ['melisa', 'Meclis\'in kasasında dursun. Köyün malı olsun; kimse tek başına tutmasın.'],
      ['mumbaci', 'Tapınağa ver. Nur Ana onunla sesleri susturur, ambarları doldurur. Kış geliyor.'],
      ['not', 'Çizmeli bir Saray kâtibi kalabalığın kenarında, mührünü gösteriyor.'],
      ['katip', duman === 'meclis' ? 'Duman\'ı yargılıyorsunuz. Parçayı da verin; yoksa yargıyı biz yaparız.' : 'Kont\'un malı. Geri verin; köy cezadan kurtulur. Vermezseniz bu meydanı yakarız.'],
      ['not', 'Kuyunun dibinden bırakılmış bir not: "Kırın onu. Kimse tutmasın. G."']];
    const fikir = { eftu: ['eftu', 'Saray bir kapı açar, Göko. Ece için. Bunu düşün; sonra yap ne yapacaksan.'], mete: ['mete', 'Köy aç. Kim doyuracaksa ona. Ama Tarikat\'ın ekmeği bedava değil.'],
      esref: ['esref', 'Yakma. Önce anlamam lazım; bende kalsın demiyorum, sende kalsın.'] };
    for (const k of ['eftu', 'mete', 'esref']) if (Dunya.arkadasVar(k)) L.push(Z ? Z.fikir[k]() : fikir[k]);
    const S = (metin, yol) => ({ metin: Z && Z.ad[yol] || metin, kosul: Z ? Z.secenek(yol) : undefined, secim: ['parca_' + p + '_karar', yol, this.ozet(p, yol)], fn: () => this.uygula(D, p, yol) });
    Sahne.baslat([{ soyle: L }, { sor: { soru: ['goko', `${PARCA_AD[p][0].toUpperCase() + PARCA_AD[p].slice(1)}. Kimde kalacak?`], secenekler: [
      S('Bende kalsın.', 'tut'), S('Meclis\'e. Köyün kasasına.', 'meclis'), S('Tarikat\'a. Köy doysun.', 'tarikat'), S('Saray\'a. Köy yanmasın.', 'saray'),
      S('Bekçilere götüreceğim.', 'bekciler'), S('Fenerde yakacağım.', 'yok'),
    ] } }], bitince);
  },
  ozet(p, yol) { const a = PARCA_AD[p]; return { tut: `${a}nı kendinde tuttun.`, meclis: `${a}nı Köy Meclisi'ne verdin.`, tarikat: `${a}nı Işık Tarikatı'na verdin.`, saray: `${a}nı Saray'a verdin.`, bekciler: `${a}nı Bekçilere götürmeye karar verdin.`, yok: `${a}nı fenerde yaktın.` }[yol]; },
  uygula(D, p, yol) {
    const A = HIKAYE_AYAR.parca, Y = A.yol[yol], S = Game.save;
    if (yol === 'tut') {
      for (const k of ['eftu', 'mete', 'esref']) { Iliski.degis(Iliski.anahtar('goko', k), { guven: A.tutGuven }); Kirilma.degis(k, A.tutRupt, 'parca_tut'); }
      Anlati.olay('parca_tasiyor'); Ihanet.ayart('parca_' + p, true);
      D.soyle([['not', 'Parçayı göğsüne, gömleğinin altına koydun. Kalbinin yanında ikinci, daha yavaş bir atış.'], ['not', '*Kut\'un ağırlığı:* bir can fazla. Fısıltılar. Arkadaşların sana farklı bakıyor.']]);
    } else if (yol === 'yok') { Parca.yokEt(p); D.patla(D.aktif.x * TS + D.p.x + 5, D.aktif.y * TS + D.p.y + 10, 24, [PAL.kemik[0], PAL.kehribar[4], PAL.kristal[3]], 2.6); D.ses('kirildi'); D.sarsinti = 10;
      D.soyle([['not', 'Fenerin camını açtın, parçayı aleve tuttun. Önce sustu; sonra bütün meydanın fenerleri bir an söndü ve yeniden yandı.']]); }
    else if (yol === 'bekciler' && this.ozel && this.ozel[p]) { S.shards[p] = 'bekciler'; Anlati.secim('parca_' + p, 'bekciler', 'Bir parçayı fenerin kasasına kilitledin.'); D.soyle(this.ozel[p].bekciSoz); }
    else if (yol === 'bekciler') { S.shards[p] = 'bekciler'; Anlati.secim('parca_' + p, 'bekciler', 'Bir parçayı Bekçilere verdin.'); Anlati.olay('bekci_iskele_acik');
      D.soyle([['not', 'Parçayı Bekçi işaretli bir kutuya koydun. Kutuyu sabaha kadar biri kuyudan aldı. Geride bir anahtar: deniz kokuyor.']]); }
    else { Parca.ver(p, yol); D.soyle([this.ozel && this.ozel[p] ? this.ozel[p].soz[yol] : { meclis: ['melisa', 'Kasada. Anahtarı bende, biri sende. Köy bunu unutmayacak.'], tarikat: ['mumbaci', 'Işık seninle. Yarın ambarlar dolacak. Bedeli sonra konuşuruz.'], saray: ['katip', 'Akıllıca. Nöbetçiler bu gece çekilir. Kont teşekkür etmez; hatırlar.'] }[yol]]); }
    if (Y) { for (const [g, n] of Object.entries(Y.fac || {})) Itibar.degis(g, n); for (const [k, n] of Object.entries(Y.rupt || {})) Kirilma.degis(k, n, 'parca_' + yol); }
    Anlati.olay('parca_' + p + '_' + yol); D.kaydet();
  },
  /* taşımanın ağırlığı: can, fısıltı, görünüş */
  canEk() { return this.elde().length ? HIKAYE_AYAR.parca.tutCan : 0; },
  adim(D) {
    if (!this.elde().length || D.p.kim !== 'goko' || Sahne.aktif || D.yazi) return;
    this.fisT = (this.fisT || 0) + 1; if (this.fisT < HIKAYE_AYAR.parca.fisiltiAra) return; this.fisT = 0;
    const F = ['Daha güçlüsün. Biliyorsun.', 'Onlar seni anlamaz. Ben anlarım.', 'Kont da böyle başladı. Bir parça, bir söz.', 'Hatırlamak istediğini seç. Gerisini ben unuttururum.'];
    Telsiz.soyle([['kut', F[(this.say = (this.say || 0) + 1) % F.length]]]);
  },
  ciz(D, g, x, y) { if (!this.elde().length || D.p.kim !== 'goko') return; const k = 0.4 + Math.sin(D.t / 12) * 0.3; g.globalAlpha = k; g.fillStyle = PAL.kristal[3];
    const cx = Math.round(x), cy = Math.round(y); g.fillRect(cx - 2, cy, 5, 1); g.fillRect(cx, cy - 2, 1, 5); g.fillStyle = PAL.kemik[0]; g.fillRect(cx, cy, 1, 1); g.globalAlpha = 1; },
};
ORMAN.konusmaci.kut = ['Kut', '#7fe0d8']; ORMAN.konusmaci.katip = ORMAN.konusmaci.katip || ['Saray kâtibi', '#8c6440'];
Object.assign(HIKAYE_VERI.ayartma, {
  parca_p1: { kabulOzet: 'Orman parçasını kendinde tuttun; kut sana fısıldıyor.', retOzet: 'Orman parçasını tutmadın.' },
  parca_p2: { kabulOzet: 'Mağara parçasını kendinde tuttun; kut sana fısıldıyor.', retOzet: 'Mağara parçasını tutmadın.' },
});
/* arkadaşların kuşkusu: parça sende kaldıkça telsizde */
HIKAYE_VERI.tepki.push(
  { id: 'parca_kusku_eftu', kanal: 'telsiz', tetik: 'olay:parca_tasiyor', kosul: ['ekip:eftu'], oncelik: 5, satirlar: [['eftu', 'Parça sende. Kont da "korumak için" diyordu. İzliyorum, Göko.']] },
  { id: 'parca_kusku_mete', kanal: 'telsiz', tetik: 'oda:koy_sokak', gerek: ['olay:parca_tasiyor'], kosul: ['ekip:mete'], oncelik: 4, satirlar: [['mete', 'Gece uykunda bir şey söyledin. Bir ad değil; bir emir gibiydi.']] },
  { id: 'parca_kusku_esref', kanal: 'telsiz', tetik: 'oda:koy_bahce', gerek: ['olay:parca_tasiyor'], kosul: ['ekip:esref'], oncelik: 4, satirlar: [['esref', 'Işık Ölçer senin yanında sapıyor. Parça bir şey yayıyor. Ölçtüğüm şey sensin artık.']] },
);
