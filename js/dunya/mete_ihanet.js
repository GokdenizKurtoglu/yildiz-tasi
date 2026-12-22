'use strict';
/* Yıldız Taşı: Mete'nin penceresi (Phase 5.3 > 5c-3; NARRATIVE > 3.5). Fener Odası'nda Gece'yle konuştuktan sonra kuleden inerken kıyıda bir mum alayı görülür.
   Önce iki baskı sahnesi: sis köyün batı yakasını yuttu (Gelgit Kıyısı), Tarikat Mete'yi sofraya oturttu (İskele; Göko'nun cevabı kırılmayı oynatır).
   Kırılması eşiğin üstündeyse ihanet eder: oyuncu "Mumların Ardında" bölümünde Mete'yi oynar (aç bir ev, boş tencere, Göko'nun cevapsız kalan telsizi, Nur Ana'nın sofrası).
   İhanet eder mi sorusu oyuncunun geçmiş seçimleriyle verilmiştir; bu bölümde nasıl ettiğini oyuncu seçer: Gece sağ kalsın / önce ekmek köye insin.
   Sonra kule dibinde Göko'yla yüz yüze gelir. Verdiği parça o an kimdeyse bedeli ona göre değişir: Göko'nun koynu, Meclis'in kasası, Bekçiler, Saray; hiç parça yoksa yalnız Gece.
   Etmezse kule dibinde mumu Göko'nun önünde söndürür ve neden etmediğini söyler (neden, geçmiş seçimlerden gelir). Sayılar HIKAYE_AYAR.mete3. */
HIKAYE_AYAR.mete3 = { sis: 12, sofra: 14, kalk: -5, doydun: -2, susSofra: 5, sure: 600, ekmekYag: 2,
  bedel: { oyuncu: {}, meclis: { meclis: -15 }, bekciler: { bekciler: -15 }, saray: { saray: -8, meclis: -6 }, yok: { bekciler: -8 } } };
ORMAN.odalar.fener_mete_alay = {
  ad: 'Mumların Ardında', bolgeAdi: 'Fener Burnu', fener: true, x: 330, y: 110, w: 64, h: 16, karanlik: 0.26, malzeme: 'kiyi', sis: 0.35, ic: false, giris: [3, 12], gizli: true, su: null, firtina: 0.4,
  kimlik: { uzakF: 'kayalar' },
  harita: [
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '.............................====...............................',
    '................................................................',
    '#................####.....................###..................#',
    '#................####.....................###..................#',
    '#..P...1....2....####........3............###.............X....#',
    '################################################################',
    '################################################################',
    '################################################################',
  ],
  dekor: [['p3kapi', 7, 12], ['mum', 11, 12], ['mum', 23, 12], ['mum', 26, 12], ['mum', 34, 12], ['mum', 38, 12], ['mum', 47, 12], ['mum', 50, 12], ['mum', 53, 12], ['mum', 55, 12], ['kandil', 19, 8], ['tuzCit', 22, 12, 6], ['p3sofra', 51, 12]],
  notlar: {
    1: 'Kapıda siyah bez. Sakine Teyze. Dün gece. Ocağı soğuk; dolabında bir kaşık, bir de yıkanıp ters çevrilmiş boş bir un çuvalı.',
    2: 'Anneannenin tenceresi. İçinde su ve tuz. "Kokusu olsun" demiş; "ev tütsün."',
    3: 'Bir çocuk mumların arasında ekmek yiyor. İki eliyle. Kimse elinden alacak diye bakmıyor. İlk kez.',
  },
  dusman: [['bogulmus', 25, 12, -1], ['bogulmus', 37, 12, -1]],
  ilk: [['mete', 'Bir adım. Sonra bir adım daha. Böyle yürünüyormuş.']],
};
Object.assign(ORMAN.kisaBolumler, {
  mete_alay: { kim: 'mete', oda: 'fener_mete_alay', ad: 'Mete · Mumların Ardında',
    giris: [['not', 'Aynı gece. Birkaç saat önce. Köy Yolu\'nun batısı.'], ['mete', 'Göko\'ya haber vermeliyim.'], ['not', 'Mete telsizi eline aldı. Düğmesine basmadı.']],
    cikis: [['mete', 'Kule orada. Merdiven yüz on iki basamak. Doğan saymış, Göko anlatmıştı.'], ['not', 'Mumlar kulenin dibine dizildi.']] },
});
HIKAYE_VERI.tepki.push(
  { id: 'alay_goko_1', kanal: 'telsiz', tetik: 'olay:alay_goko_1', kosul: [], satirlar: [['goko', 'Mete? Neredesin? Cevap ver.'], ['not', 'Mete telsizin sesini kıstı. Kapatmadı.']] },
  { id: 'alay_goko_2', kanal: 'telsiz', tetik: 'olay:alay_goko_2', kosul: [], satirlar: [['goko', 'Mete. Susan olursa gelip bulurum demiştim. Söyle, geleyim.'], ['not', 'Mete\'nin dudakları kıpırdadı. "Gelme, kanka." Düğmeye basmadan.']] },
);
const MeteIhanet = {
  suz(L) { return L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0])); },
  adim(D) {
    const K = D.kisa;
    if (K && K.id === 'mete_alay') {
      if (Sahne.aktif || Secenek.aktif || D.yazi || D.aktif.id !== 'fener_mete_alay') return;
      if (D.p.x > 21 * TS) Anlati.olay('alay_goko_1'); if (D.p.x > 40 * TS) Anlati.olay('alay_goko_2');
      if (D.p.x > 48 * TS && D.p.onGround && !Anlati.oldu('mete_alay_sofra')) this.sofra(D);
      return;
    }
    if (K || D.p.kim !== 'goko' || Sahne.aktif || Secenek.aktif || D.yazi || D.p.olu || !D.p.onGround || !Anlati.oldu('perde3_basladi')) return;
    const id = D.aktif.id;
    if (id === 'fener_kiyi' && !Anlati.oldu('sis_koyu_yuttu')) this.sisSahnesi(D);
    else if (id === 'fener_iskele' && !Anlati.oldu('tarikat_sofrasi') && Dunya.arkadasVar('mete')) this.sofraTelsizi(D);
    else if (id === 'fener_kule' && Anlati.oldu('gece_anlatti') && !Anlati.oldu('alay_goruldu')) this.alayGoruldu(D);
    else if (id === 'fener_kule_dip' && Anlati.oldu('alay_goruldu') && !Anlati.oldu('mete_yuzyuze')) this.yuzYuze(D);
  },
  /* ---------------- baskılar ---------------- */
  sisSahnesi(D) {
    Anlati.olay('sis_koyu_yuttu'); if (Dunya.arkadasVar('mete') && !Anlati.oldu('koy_doydu')) Kirilma.degis('mete', HIKAYE_AYAR.mete3.sis, 'sis_koyu_yuttu');
    D.soyle(this.suz([['not', 'Telsizde Mete. Arkada köpekler; sonra köpekler sustu.'], ['mete', 'Sis köyün batı yakasına indi, Göko. Dokuz ev. Pencereleri tek tek kararıyor.'], ['mete', 'Kova Nine kapı kapı sayıyor. Dokuzuncuda durdu.'],
      ...(Dunya.arkadasVar('mete') ? [] : [['not', 'Telsizde kimse yok. Ufukta, köyün olduğu yerde ışıklar tek tek kararıyor.']])]));
  },
  sofraTelsizi(D) {
    Anlati.olay('tarikat_sofrasi'); const A = HIKAYE_AYAR.mete3, doydu = Anlati.oldu('koy_doydu'); if (!doydu) Kirilma.degis('mete', A.sofra, 'tarikat_sofrasi');
    if (doydu) { D.soyle([['mete', 'Tarikat meydana sofra kurdu bugün. Kimse oturmadı, Göko. Ambar açık.'], ['mete', 'Nur Ana boş sıralara baktı. Bana baktı. Bir şey demedi.']]); return; }
    Sahne.baslat([{ telsiz: [['mete', 'Göko. Sana söylemem lazım. Nur Ana beni sofrasına çağırdı.'], ['mete', 'Oturdum. Ekmek sıcaktı. Üç gündür ilk kez midem ağrımıyor.']] },
      { sor: { soru: ['mete', 'Kötü bir şey yapmışım gibi hissediyorum.'], sure: A.sure, sus: { secim: ['mete_sofra', 'sus', 'Mete Tarikat\'ın sofrasına oturduğunu söyledi; cevap vermedin.'], satirlar: [['mete', '...Peki.']] }, secenekler: [
        { metin: 'Kalk o sofradan, Mete. Bedeli sonra gelir.', secim: ['mete_sofra', 'kalk', 'Mete\'ye Tarikat\'ın sofrasından kalkmasını söyledin.'], satirlar: [['mete', 'Kalktım zaten. Ayaktayım. Ama ekmek cebimde.']] },
        { metin: 'Doydun mu?', secim: ['mete_sofra', 'doydun', 'Mete\'ye doyup doymadığını sordun.'], satirlar: [['mete', '...Doydum.'], ['mete', 'Bunu soran bir tek sensin. Nur Ana bile sormadı.']] },
        { metin: 'Bir sofraya bizi satma.', secim: ['mete_sofra', 'satma', 'Mete\'yi bir sofraya satılmakla suçladın.'], satirlar: [['mete', 'Satmak mı? Sen hiç aç kaldın mı lan?'], ['mete', '...Kusura bakma. Kusura bakma, yoruldum.']] },
      ] } }]);
  },
  /* ---------------- pencere ---------------- */
  alayGoruldu(D) {
    Anlati.olay('alay_goruldu'); if (!Anlati.oldu('sis_koyu_yuttu')) { Anlati.olay('sis_koyu_yuttu'); if (!Anlati.oldu('koy_doydu')) Kirilma.degis('mete', HIKAYE_AYAR.mete3.sis, 'sis'); } if (!Anlati.oldu('tarikat_sofrasi') && !Anlati.oldu('koy_doydu')) { Anlati.olay('tarikat_sofrasi'); Kirilma.degis('mete', HIKAYE_AYAR.mete3.sofra, 'sofra'); }
    const L = [['not', 'Merdiven penceresinden kıyı görünüyor. Karanlıkta bir ışık sırası: mumlar. Tek sıra, acele etmeden, kuleye geliyorlar.']];
    if (!Dunya.arkadasVar('mete')) { D.soyle([...L, ...this.suz([['esref', 'Kırk mum. Tarikat. Yolu bilen birini bulmuşlar.']])]); Anlati.olay('mete_yuzyuze'); Anlati.olay('alay_metesiz'); return; }
    const once = { ...Game.save.shards }, hain = Ihanet.pencere('mete', 3);
    if (hain) { const p = Ihanet.I.kayit.mete.parca, kimde = p ? once[p] : 'yok'; Object.assign(Ihanet.I.kayit.mete, { kimde }); for (const [g, n] of Object.entries(HIKAYE_AYAR.mete3.bedel[kimde] || HIKAYE_AYAR.mete3.bedel.yok)) Itibar.degis(g, n);
      if (kimde === 'oyuncu') { D.p.canMax = Lider.KAHRAMAN.goko.can + (D.d.canKabi || 0) + ParcaKarar.canEk(); D.p.can = Math.min(D.p.can, D.p.canMax); }
      D.soyle(this.suz([...L, ['eftu', 'En öndekini tanıyorum. O yürüyüşü tanıyorum.'], ['esref', 'Hayır. Olamaz. Mesafeden yanılıyoruzdur.'], ['goko', 'Mete?'], ['not', 'Telsizde Mete\'nin kanalı açık. Nefesi duyuluyor. Cevap yok.']]), () => { if (!D.kisa) D.kisaBasla('mete_alay'); }); }
    else D.soyle(this.suz([...L, ['mete', 'Göko. Aşağıdayım, kulenin dibinde. Yalnızım.'], ['mete', 'Onlar arkamda. Gelip görmen gereken bir şey var.']]));
  },
  /* Mete'nin bölümü: Nur Ana'nın sofrası */
  sofra(D) {
    Anlati.olay('mete_alay_sofra'); const k = Ihanet.I.kayit && Ihanet.I.kayit.mete || {}, o = D.aktif, gy = (o.y + 13) * TS - 30, gx = t => o.x * TS + t * TS + 3;
    const parca = { oyuncu: [['mete', 'Göko uyurken aldım. Uyanmadı. Uyansaydı vermezdim; galiba uyansın istedim.']], meclis: [['mete', 'Melisa\'nın anahtarı. Bana sormadan verdi. "Sen alırsan yerine koyarsın" dedi.']],
      bekciler: [['mete', 'Bekçilerin kutusu kulede. Yerini Göko\'nun yanında öğrendim.']], saray: [['mete', 'Kâtibin kutusu. Kilidi yoktu. Saray çalınacağını düşünmüyor; kimse cesaret etmez sanıyor.']], yok: [['mete', 'Parçam yok. Size Gece\'yi verebilirim. Yerini.'], ['nurana', 'Bir parça, bir adam. Terazi için fark etmez.']] }[k.kimde || 'yok'] || [];
    Sahne.baslat([{ aktor: { kim: 'nurana', gx: gx(54), gy, face: -1 } }, { aktor: { kim: 'mumbaci', gx: gx(56), gy, face: -1 } }, { aktor: { kim: 'mumbaci', gx: gx(52), gy, face: 1 } }, { bekle: 30 },
      { soyle: [['nurana', 'Mete. Üşümüşsün. Otur.'], ['mete', 'Oturmayacağım. Sakine Teyze dün gece öldü.'], ['nurana', 'Biliyorum. Son tasını ben yıkadım.'], ['nurana', 'Kırk araba un, kırk araba yağ. Bu gece yola çıkar. Kışın sonuna kadar kimse acıkmaz. Kimse karanlıkta ses duymaz.'],
        ['nurana', 'Ben tahıl satmıyorum, oğlum. Bir kapıyı açacaksın. O kadar.'], ...parca] },
      { sor: { soru: ['mete', 'Kapıyı açacağım. Ama bir şartım var.'], secenekler: [
        { metin: 'Gece\'ye dokunmayacaksınız. Yaşayacak.', secim: ['mete_alay', 'soz', 'Mete, Gece\'nin yaşaması şartıyla kapıyı açtı.'], satirlar: [['nurana', 'Yaşayacak. Unutarak. Bu da bir merhamettir.'], ['mete', 'Göko beni affetmez.'], ['nurana', 'Affetmesi gerekmeyecek. Hatırlamayacak.'], ['not', 'Mete bir adım geri attı. Sonra o adımı geri aldı.']] },
        { metin: 'Önce arabalar köye girecek. Gözümle göreceğim.', secim: ['mete_alay', 'ekmek', 'Mete, ekmek arabaları köye girmeden kapıyı açmadı.'], fn: () => { D.d.state.koy.yag = (D.d.state.koy.yag || 0) + HIKAYE_AYAR.mete3.ekmekYag; }, satirlar: [['nurana', 'Pazarlık yapmayı kimden öğrendin?'], ['mete', 'Aç kalmaktan.'], ['not', 'Uzakta tekerlek sesleri. Kırk araba, tek tek. Mete kırkını da saydı.']] },
      ] } },
      { soyle: [['not', 'Nur Ana avucuna bir mum koydu. Sesler sustu. Nazlı, Rasim, dedesi. Hepsi.'], ['mete', 'Sessizlik... Bunun için de geldim. Onu da söyleyeyim. Kendime.']] }], D2 => { Sahne.aktorler = []; D2.kaydet(); });
  },
  /* ---------------- kule dibinde yüz yüze ---------------- */
  yuzYuze(D) {
    Anlati.olay('mete_yuzyuze'); const o = D.aktif, gy = (o.y + 13) * TS - 30, gx = t => o.x * TS + t * TS + 3; D.p.vx = 0;
    if (Anlati.oldu('ihanet_mete')) return this.ihanetSahnesi(D, o, gx, gy);
    if (Dunya.arkadasVar('mete')) return this.sadakatSahnesi(D, o, gx, gy);
  },
  ihanetSahnesi(D, o, gx, gy) {
    const I = Ihanet.I.kayit.mete, k = x => Anlati.kosul(x), kimde = I.kimde || 'yok', yaz = k('secim:mete_alay=soz');
    const bedel = { oyuncu: [['not', 'Göğsündeki ikinci atış yok. Elini koydun: cebin boş. Ne zaman aldığını bilmiyorsun.'], ['mete', 'Dün gece. Uyuyordun. Bir emir verir gibi konuşuyordun uykunda.']],
      meclis: [['not', 'Mete\'nin boynunda bir anahtar: Meclis kasasının. Melisa\'nınki.'], ['mete', 'Kasayı Melisa bana güvendiği için açtı. Bunu ona ben söyleyeceğim. Sen söyleme.']],
      bekciler: [['not', 'Kulenin kasası açık, kilidi zorlanmamış. Yerini bilen biri açmış.'], ['mete', 'Burayı bana sen anlattın. Yolda. Telsizde. Her gece.']],
      saray: [['mete', 'Saray\'daki parçayı da aldık. Bu sabah köyü suçlayacaklar. Onu hesaplamadım. Nur Ana hesaplamış.']],
      yok: [['mete', 'Verecek parçam yoktu. Onlara bir adam verdim. Bir adam, bir köy.']] }[kimde] || [];
    const neden = k('secim:mete_sofra=satma') ? [['mete', '"Bir sofraya bizi satma" demiştin. O gün satmamıştım.']] : k('secim:p2_mete_ekmek=soz') && !Anlati.oldu('koy_doydu') ? [['mete', 'Söz vermiştin. "Yağı ve ekmeği biz bulacağız." Bekledim, Göko. Sakine Teyze de bekledi.']]
      : k('secim:p2_mete_ekmek=sert') ? [['mete', '"Unutmayı seçmiştir" demiştin. Aç birine. Sakine Teyze seçmedi. Öldü.']] : k('secim:yag_deposu=bekciler') || k('secim:yag_deposu=kendi') || k('secim:yag_deposu=pazarlik') ? [['mete', 'Kırk fıçı vardı. Kırk. Ben oradaydım, sen seçerken.']] : [['mete', 'Sana kızgın değilim. Keşke olsam. Kolay olurdu.']];
    Sahne.baslat([{ aktor: { kim: 'mete', gx: gx(9), gy, face: 1 } }, { aktor: { kim: 'nurana', gx: gx(6), gy, face: 1 } }, { aktor: { kim: 'mumbaci', gx: gx(4), gy, face: 1 } }, { aktor: { kim: 'mumbaci', gx: gx(11.5), gy, face: -1 } }, { fn: () => { D.p.x = 15 * TS; D.p.face = -1; D.kameraAni && D.kameraAni(); if (typeof Ses === 'object' && Ses.tema) Ses.tema('duman'); } }, { bekle: 40 },
      { soyle: [['not', 'Kulenin dibi mum ışığında. Ortada Mete. Atkısı yok; boynunda beyaz bir şerit.'], ['goko', 'Mete.'], ['mete', 'Merdiveni saydın mı? Yüz on iki.'], ...bedel] },
      { soyle: [['goko', 'Neden?'], ['mete', 'Sakine Teyze öldü. Açlıktan. Bizim sokakta, Göko. Yirmi adım ötemde.'], ...neden, ['mete', 'Dedem Uzun Kış\'ı anlatırdı. En kötüsü açlık değilmiş. En kötüsü, doğru bildiğini yaparken yanında birinin ölmesiymiş.']] },
      { soyle: this.suz([['eftu', 'Mete. Ben de böyle başladım. Bir iyi sebep, bir küçük paket.'], ['mete', 'Biliyorum. O yüzden senden utanmıyorum. İlk kez anlıyorum seni.'], ['esref', 'Nur Ana\'nın "merhamet" dediği şeyi ölçtüm ben. İnsanların yarısı gidiyor, Mete. Yarısı.']]) },
      { sor: { soru: ['mete', 'Bir şey söyleyeceksen şimdi söyle.'], sure: HIKAYE_AYAR.mete3.sure, sus: { secim: ['mete_ayrilik', 'sus', 'Mete giderken bir şey söylemedin.'], satirlar: [['mete', 'Tamam.'], ['mete', 'Ben olsam ben de bulamazdım.']] }, secenekler: [
        { metin: 'Git. Köy doysun.', secim: ['mete_ayrilik', 'birak', 'Mete\'ye gitmesini söyledin.'], satirlar: [['mete', 'Kızsan daha iyiydi, lanet olsun.'], ['not', 'Mete elini uzattı. Yarı yolda indirdi.']] },
        { metin: 'Bir daha karşıma çıkma.', secim: ['mete_ayrilik', 'kov', 'Mete\'ye bir daha karşına çıkmamasını söyledin.'], satirlar: [['mete', 'Çıkarım. Çıkmak zorunda kalırım. İkimiz de biliyoruz.']] },
        { metin: 'Dört çentik, Mete. Dördü de bizim.', secim: ['mete_ayrilik', 'centik', 'Mete\'ye dört çentiği hatırlattın.'], satirlar: [['mete', 'Benimkini silme. Dönmezsem de silme.'], ['not', 'Mete bir an sana doğru yürüyecek gibi oldu. Nur Ana elini omzuna koydu. Durdu.']] },
      ] } },
      { soyle: yaz ? [['not', 'Yukarıda bir cam kırıldı. Gece\'yi merdivenden indirdiler: ayakta, elleri bağlı. Mete\'ye baktı, bir şey demedi.'], ['gece', 'Doğan\'ın oğlu. Muhtar\'a sen in. Ben sana fazlasını söyledim zaten.']]
        : [['not', 'Yukarıda bir cam kırıldı. Gece\'yi merdivenden sürüklediler. Pelerininin altında kan yok; ama yürüyemiyor.'], ['gece', 'Muhtar... Dipte. Adını verme.'], ['mete', 'Dokunmayacaktınız ona.'], ['nurana', 'Şartın ekmekti, oğlum. Ekmek köyde.']] },
      { yuru: 'mete', gx: 'sol', hiz: 1.1, sil: true, bekle: false }, { bekle: 50 }, { yuru: 'nurana', gx: 'sol', hiz: 1.1, sil: true, bekle: false }, { yuru: 'mumbaci', gx: 'sol', hiz: 1.1, sil: true, bekle: false }, { bekle: 70 },
      { soyle: this.suz([['not', 'Mumlar tek sıra uzaklaştı. Taşların arasında bir atkı kaldı: yeşil. Tosun Dede\'nin dokuduğu.'], ['eftu', 'Onu ben alayım mı?'], ['goko', 'Kalsın. Dönerse yolu bilsin.'], ['esref', 'Telsizin dördüncü kanalı açık hâlâ. Kapatmamış.']]) },
      { fn: () => { Sahne.aktorler = []; Anlati.olay('gece_esir'); Anlati.olay('fener_tarikatta'); if (!yaz) Anlati.olay('gece_yarali'); if (typeof Ses === 'object' && Ses.tema) Ses.tema(null); D.kaydet(); } }], null, ['mete']);
  },
  /* etmediyse: neden etmediği (geçmiş seçimlerden en güçlüsü) */
  nedenKaldi() {
    const k = x => Anlati.kosul(x);
    if (Anlati.oldu('koy_doydu')) return ['doydu', [['mete', 'Ambarın kapısını dün ben açtım. Kova Nine saymadı bile; herkese doldurdu.'], ['mete', 'Karnı tok olunca insan doğruyu daha kolay seçiyormuş. Övünecek bir şey değil. Ama böyle.']]];
    if (k('secim:mete_esik=dinle')) return ['adlar', [['mete', 'Sesleri susturacaklardı. Otuzunu. Bir kez "ben taşırım" dedim.'], ['mete', 'Mumu tuttum avucumda. Nazlı sustu. Sonra anladım: onu ikinci kez gömüyorum.']]];
    if (k('secim:p2_mete_otuz=yaz') || k('secim:p2_mete_otuz=inan')) return ['inandi', [['mete', 'Sana ölüleri duyduğumu söylediğimde gülmedin. İnandın.'], ['mete', 'Nur Ana da inanıyor. Ama o susturmak için inanıyor. Fark buymuş.']]];
    if (k('secim:p2_mete_ekmek=soz')) return ['soz', [['mete', 'Söz vermiştin: yağı ve ekmeği biz bulacağız. Henüz bulmadın.'], ['mete', 'Bekleyeceğim. Bir sözün bekleneceği biri olman yetti bu gece.']]];
    if (k('secim:mete_sofra=doydun')) return ['sordu', [['mete', '"Doydun mu?" diye sormuştun. Kızmadan önce onu sordun.'], ['mete', 'Kırk araba un verdiler. Kimse onu sormadı.']]];
    return ['bilmiyor', [['mete', 'Neden gitmediğimi bilmiyorum, Göko. Ayağım gitmedi.'], ['mete', 'Yarın sorarsan başka bir şey söylerim. Bu gece böyle.']]];
  },
  sadakatSahnesi(D, o, gx, gy) {
    const [tur, L] = this.nedenKaldi(); Anlati.olay('mete_kaldi', { neden: tur });
    Sahne.baslat([{ aktor: { kim: 'mete', gx: gx(9), gy, face: 1 } }, { aktor: { kim: 'nurana', gx: gx(2), gy, face: 1 } }, { fn: () => { D.p.x = 15 * TS; D.p.face = -1; } }, { bekle: 40 },
      { soyle: [['not', 'Kulenin dibinde Mete. Elinde yanan bir mum. Yirmi adım ötede, karanlıkta, kırk mum daha; durmuş bekliyorlar.'], ['mete', 'Kapıyı açmam için geldiler. Gece\'nin yerini, bir de parçayı istediler. Karşılığında kırk araba un.'], ['goko', 'Ne dedin?'],
        ['mete', 'Düşüneyim dedim. Düşündüm. Buraya kadar mumla yürüdüm.']] },
      { soyle: L }, { fn: () => { const a = Sahne.aktor('mete'); if (a) a.face = -1; D.ses('sondur'); D.patla(gx(9), gy + 10, 8, [PAL.kehribar[3], PAL.tas[1]], 1); } }, { bekle: 20 },
      { soyle: this.suz([['not', 'Mete mumu parmaklarıyla söndürdü. Yandı; elini çekmedi.'], ['nurana', 'Yarın da aç olacaksınız, oğlum.'], ['mete', 'Olacağız. Yarın yine gel, yine hayır derim.'], ['nurana', 'Hayır. Yarın sen gelirsin.'], ['eftu', 'Ben o mumu alırdım, Mete. Bunu bil.'], ['mete', 'Biliyorum. O yüzden sana söylüyorum: zor değilmiş. Zor olan yürümekmiş.']]) },
      { yuru: 'nurana', gx: 'sol', hiz: 1.1, sil: true, bekle: false }, { bekle: 50 }, { soyle: [['mete', 'Fırtına geliyor. Kıyıda kalacağım; ip gerersem dönüşün kolay olur.']] }, { yuru: 'mete', gx: 'sag', hiz: 1.3, sil: true, bekle: false }, { bekle: 20 },
      { fn: () => { Sahne.aktorler = []; Anlati.olay('yardim_mete'); Iliski.degis('bag:goko-mete', { guven: 10 }); Kirilma.degis('mete', -15, 'mete_kaldi'); Itibar.degis('tarikat', -8); D.kaydet(); } }]);
  },
  /* ---------------- dekor: siyah bezli kapı, sofra, kalan atkı ---------------- */
  dekorCiz(D, g, tip, x, y) {
    if (tip === 'p3kapi') { g.fillStyle = PAL.kabuk[1]; g.fillRect(x - 24, y - 52, 44, 52); g.fillStyle = PAL.kabuk[2]; for (let i = 0; i < 30; i++) g.fillRect(x - 28 + i, y - 52 - (i >> 1), 52 - i * 1.7, 1); g.fillStyle = PAL.gece[0]; g.fillRect(x - 6, y - 30, 14, 30); g.fillStyle = PAL.gece[1]; g.fillRect(x - 5, y - 28, 12, 18); g.fillStyle = PAL.tehlike[0]; g.fillRect(x - 5, y - 28, 12, 1); g.fillStyle = PAL.gece[0]; g.fillRect(x - 19, y - 36, 9, 10); return true; }
    if (tip === 'p3sofra') { g.fillStyle = PAL.badana[1]; g.fillRect(x - 6, y - 12, 60, 3); g.fillStyle = PAL.badana[0]; g.fillRect(x - 6, y - 9, 60, 2); g.fillStyle = PAL.kabuk[2]; for (const d of [-3, 24, 49]) g.fillRect(x + d, y - 7, 3, 7); g.fillStyle = PAL.kabuk[4]; for (let i = 0; i < 6; i++) { g.fillRect(x + i * 9, y - 15, 6, 3); g.fillStyle = i % 2 ? PAL.kabuk[4] : PAL.kehribar[2]; } return true; }
    if (tip === 'p3atki') { if (Anlati.oldu('ihanet_mete') && Anlati.oldu('mete_yuzyuze')) { g.fillStyle = PAL.yaprak[2]; g.fillRect(x - 5, y - 2, 12, 2); g.fillStyle = PAL.yaprak[3]; g.fillRect(x - 5, y - 2, 12, 1); g.fillRect(x + 6, y - 3, 3, 1); } return true; }
    return false;
  },
};
/* ---------------- yokluğu: telsiz, köylüler, boş yer ---------------- */
{
  const T = HIKAYE_VERI.tepki, ih = ['olay:ihanet_mete', 'olay:mete_yuzyuze'];
  const t = (id, oda, satirlar, kosul = []) => T.push({ id, kanal: 'telsiz', tetik: 'oda:' + oda, oncelik: 8, gerek: ih, kosul, satirlar });
  t('yok_mete_iskele', 'fener_iskele', [['not', 'Dördüncü kanal açık. Nefes yok; yalnız uzak bir ilahi.']]);
  t('yok_mete_kayalik', 'fener_kayalik', [['eftu', 'Burada "bana yaslan" derdi. Kaya kaygan ya.'], ['eftu', 'Kaya hâlâ kaygan.']], ['ekip:eftu']);
  t('yok_mete_batik', 'batik_giris', [['esref', 'Onun için de hava hesapladım. Alışkanlık. Dört kişilik.']], ['ekip:esref']);
  t('yok_mete_meydan', 'batik_meydan', [['goko', 'Mete, burada bir... '], ['not', 'Telsizi indirdin. Kimse sormadı.']]);
  t('yok_mete_koy', 'koy_meydan', [['not', 'Mete\'nin anneannesi kapıda. "Kırk araba geldi" dedi. "Benim oğlan hangisindeydi?"']]);
  T.push({ id: 'yok_mete_kova', kanal: 'npc', kim: 'kova', oncelik: 9, gerek: [...ih, '!olay:koy_tarikat'], satirlar: [['kova', 'Dört kişilik koydum sofrayı. Elim alışmış.'], ['kova', 'Tabağını kaldırmadım. Ekmeğini ona onlar veriyor; tabağını ben tutarım.']] },
    { id: 'yok_mete_melisa', kanal: 'npc', kim: 'melisa', oncelik: 9, gerek: [...ih, '!olay:koy_tarikat'], satirlar: [['melisa', 'Mete çocuklarımızı doyurdu. Sonra gidip bizi sattı. İkisi de doğru, Göko. İkisini de söylüyorum.']] },
    { id: 'kaldi_mete_kova', kanal: 'npc', kim: 'kova', oncelik: 8, gerek: ['olay:mete_kaldi'], satirlar: [['kova', 'Mete\'nin parmakları su toplamış. Mum yanığı. Nasıl oldu diye sordum; "düşerken tutundum" dedi.']] });
}
Object.assign(HIKAYE_VERI.etki, {
  'secim:mete_sofra=kalk': { rupt: { mete: HIKAYE_AYAR.mete3.kalk } }, 'secim:mete_sofra=doydun': { rupt: { mete: HIKAYE_AYAR.mete3.doydun - 4 }, iliski: { 'bag:goko-mete': { guven: 8 } } },
  'secim:mete_sofra=satma': { rupt: { mete: 9 }, iliski: { 'bag:goko-mete': { guven: -10 } } }, 'secim:mete_sofra=sus': { rupt: { mete: HIKAYE_AYAR.mete3.susSofra } },
  'secim:mete_ayrilik=centik': { rupt: { mete: -10 } }, 'secim:mete_ayrilik=kov': { rupt: { eftu: 4 } }, 'secim:mete_ayrilik=birak': { iliski: { 'bag:eftu-goko': { guven: 3 } } },
});
Object.assign(KARAR_SONUC, {
  ihanet_mete: { bolge: { oda: 'koy_sokak', sonuc: 'Mete Tarikat\'la gitti. Köy doydu; evinin penceresinde beyaz bir mum yanıyor.', satirlar: [['not', 'Mete\'nin evinin penceresinde beyaz bir mum. Kapısında Tarikat\'ın işareti; altında çakıyla kazınmış küçük bir çentik.']] }, perde: { bayrak: 'mete_rakip_yolu', sonuc: 'Mete Bulut Köprüleri\'nde Tarikat\'ın önünde yürüyordu.' } },
  mete_kaldi: { bolge: { oda: 'koy_sokak', sonuc: 'Mete Tarikat\'ı geri çevirdi. Eli hâlâ sargılı.', satirlar: [['not', 'Mete\'nin evinin eşiğinde sönmüş bir mum, ters çevrilmiş. Nur Ana onu almaya gelmemiş.']] } },
});
