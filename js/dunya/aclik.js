'use strict';
/* Yıldız Taşı: köye dönüş ve açlık (Phase 5.3 > 5e). 3. perdenin sonu. Kovalamacadan sonra köye ilk dönüşte:
   dağıtılan ya da saklanan yağ ve ekmek (bütün perdelerin toplamı) kimin yaşadığını belirler; köy, dükkânlar ve insanlar buna göre değişir.
     ekmek: Sakine Teyze, Mete'nin anneannesi · yağ (ışık): Ebe Hatice'nin evi (sis alır) · ikisi de yoksa Kova Nine: fener parçasının kime verildiği onu kurtarabilir.
   Dört hâl: tok · kit · ac · tarikat (Mete'nin açtığı kapının karşılığı: herkes doydu, kimse kimin öldüğünü hatırlamıyor). Çocuklar hiçbir hâlde ölmez.
   Sonra fener parçasının kararı ve ağır kapanış. Sayılar HIKAYE_AYAR.aclik. */
HIKAYE_AYAR.aclik = { ekmekTok: 4, ekmekKit: 2, yagTok: 3, doydu: 4, yari: 2, ambar: 2, sofra: 2, araba: 6, fiyat: { tok: 0.8, kit: 1.8, ac: 3, tarikat: 0.5 }, pencere: { tok: 99, kit: 4, ac: 1, tarikat: 99 }, anneanneRupt: 20, anneanneBag: -10 };
const Aclik = {
  var_: k => Dunya.arkadasVar(k), suz: L => L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0])),
  ekmek() { const A = HIKAYE_AYAR.aclik, k = x => Anlati.kosul(x), K = Dunya.d.state.koy; return (K.ekmek || 0) + (k('olay:koy_doydu') ? A.doydu : 0) + (k('secim:yag_deposu=yari') ? A.yari : 0) + (k('olay:ambar_koye') ? A.ambar : 0) + (k('secim:parca_p1_karar=tarikat') || k('secim:parca_p2_karar=tarikat') ? A.sofra : 0) + (k('olay:ihanet_mete') ? A.araba : 0); },
  yag() { return Dunya.d.state.koy.yag || 0; },
  hesap() { const A = HIKAYE_AYAR.aclik, e = this.ekmek(), y = this.yag(); return Anlati.oldu('ihanet_mete') ? 'tarikat' : e >= A.ekmekTok && y >= A.yagTok ? 'tok' : e < A.ekmekKit && y < A.yagTok ? 'ac' : 'kit'; },
  get hal() { return ['tok', 'kit', 'ac', 'tarikat'].find(h => Anlati.oldu('koy_' + h)) || null; },
  adim(D) { if (D.kisa || D.p.kim !== 'goko' || !D.aktif.koy || !Anlati.oldu('perde3_donus') || Anlati.oldu('perde3_koy') || Sahne.aktif || Secenek.aktif || D.yazi || D.p.olu || !D.p.onGround) return; this.donus(D); },
  /* kimin yaşadığı: bir kez hesaplanır */
  belirle() {
    if (this.hal) return this.hal; const A = HIKAYE_AYAR.aclik, h = this.hesap(), e = this.ekmek(), y = this.yag();
    if (h === 'tarikat' || e < A.ekmekTok) Anlati.olay('sakine_oldu'); if (e < A.ekmekKit) Anlati.olay('anneanne_oldu'); if (h !== 'tarikat' && y < A.yagTok) Anlati.olay('hatice_yitti');
    Anlati.olay('koy_' + h); if (h === 'kit' || h === 'ac') Anlati.olay('koy_aclik'); if (h !== 'ac') Anlati.olay('kova_koyde');
    if (Anlati.oldu('anneanne_oldu') && this.var_('mete')) { Kirilma.degis('mete', A.anneanneRupt, 'anneanne'); Iliski.degis(Iliski.anahtar('goko', 'mete'), { guven: A.anneanneBag }); } return h;
  },
  /* yağa ne yaptığın: köyün gözünden */
  yagSozu() { const k = x => Anlati.kosul(x);
    return k('secim:yag_deposu=koy') ? [['melisa', 'Kırk fıçı geldi. Mert saymamı istedi. Saydım, sonra oturup ağladım; onu yazma.']] : k('secim:yag_deposu=yari') ? [['melisa', 'Yirmi fıçı. Yirmisi nerede diye sormadım. Işık yanıyor kıyıda; cevabı o.']]
      : k('secim:yag_deposu=bekciler') ? [['melisa', 'Kıyıda fener bütün gece yandı. Buradan görünüyordu. Güzeldi.'], ['melisa', 'Isıtmıyordu.']] : k('secim:yag_deposu=kendi') ? [['not', 'Sırtındaki şişeler birbirine değdikçe çınlıyor. Kapılarda duranların gözü sesin geldiği yerde.'], ['melisa', 'Sekiz şişe. Duydum. Kaç gecelik, sana?']]
        : k('secim:yag_deposu=pazarlik') ? [['melisa', 'Saray\'ın arabaları kırk fıçıyla köyün önünden geçti. Durmadılar. Fıçılarda Bekçi mührü vardı.']] : [['melisa', 'Kıyıda bir depo varmış, dediler. Kırk fıçı. Doğru mu?'], ['not', 'Cevap vermedin.']]; },
  donus(D) {
    const h = this.belirle(), ol = x => Anlati.oldu(x), M = D.odalar.koy_meydan; if (D.aktif !== M) { D.yerlestir(M, 32 * TS, 11 * TS - 30); D.odayaGir(M); } D.p.vx = 0; D.p.face = -1; D.solma = 40; if (typeof Ses === 'object' && Ses.tema) Ses.tema(null);
    const gx = t => (M.x + t) * TS + 3, gy = (M.y + 11) * TS - 30, L = [], ad = ol('ad_deftere_yazildi') ? [['melisa', 'Sen...'], ['not', 'Durdu. Adın dilinin ucundaydı; ikiniz de gördünüz.'], ['melisa', 'Göko. Göko. Yorgunum, bağışla.']] : [['melisa', 'Göko. Geldin.']];
    if (h === 'tarikat') L.push(['not', 'Meydanda uzun, beyaz bir sofra. Bütün köy oturmuş. Ekmek buharı yükseliyor. Kimse konuşmuyor.'], ...ad, ['melisa', 'Otur. Herkese yetiyor artık.'], ['goko', 'Sakine Teyze\'nin yeri neresi?'], ['melisa', 'Kimin?'],
      ['not', 'Kapısındaki siyah bezi biri indirmiş, katlamış, masa örtüsü yapmış.'], ['mumbaci', 'Acısı alındı. Doymak da unutmak da aynı sofradan.']);
    else {
      L.push(['not', { tok: 'Bacaların hepsi tütüyor. Çocuklar meydanda koşuyor; koşacak kadar yemişler.', kit: 'On iki bacanın dördü tütüyor. Kapılarda insanlar kâseleriyle duruyor; sıra var, kavga yok. Kavga için güç gerekiyor.', ac: 'Köy sessiz. Köpek yok. Tavuk yok. Şenlik direğinin kabuğu bir insan boyuna kadar soyulmuş.' }[h]], ...ad, ...this.yagSozu());
      if (ol('hatice_yitti')) L.push(['melisa', 'Ebe Hatice\'nin feneri üç gece önce söndü. Sabah kapısı açıktı. İçeride yalnız sis vardı.']);
      if (ol('sakine_oldu')) L.push(['melisa', 'Sakine Teyze öldü. Ekmeğini komşunun çocuğuna veriyormuş. Bize "yedim" diyordu.']);
      if (ol('anneanne_oldu')) L.push(['melisa', 'Bir de Mete\'nin anneannesi.'], ...(this.var_('mete') ? [['mete', '...Ne zaman?'], ['melisa', 'Dün gece. Seni bekledi. "Benimki geç gelir" dedi.'], ['mete', 'Geç geldim. Haklıymış. Lanet olsun. Haklıymış.'], ['not', 'Mete eve girmedi. Kapının önünde durdu, elini kancaya, fenerin asılı olması gereken yere koydu.']] : []));
      if (h === 'tok') L.push(['melisa', 'Kimse ölmedi. Bu kış. Bunu yüksek sesle söylemeye korkuyorum.'], ...this.suz([['mete', 'Anneannem ekmek yakmış. Yanmış ekmek kokuyor her yer. En güzel koku lan bu.']]));
      if (h === 'ac') L.push(['melisa', 'Kova Nine yatıyor. Payını üç haftadır dağıtıyormuş. "Ben evleri sayarım, kendimi saymam" diyor.'], ['melisa', 'Bu geceyi çıkaracak bir şey yok elimizde. Ne un ne yağ.']);
    }
    const son = D2 => { if (Game.save.shards.p3 === 'oyuncu' && !Anlati.oldu('secim:parca_p3_karar')) ParcaKarar.ac(D2, 'p3', D3 => this.sabah(D3)); else this.sabah(D2); };
    Sahne.baslat([{ aktor: { kim: h === 'tarikat' ? 'mumbaci' : 'koylu', gx: gx(22), gy, face: 1 } }, { aktor: { kim: 'melisa', gx: gx(28), gy, face: 1 } }, { bekle: 40 }, { soyle: L }], son, ['melisa']);
  },
  /* karar gecesinin sabahı: Kova Nine, sonra kapanış */
  sabah(D) {
    const h = this.hal, k = x => Anlati.kosul(x), kurtar = k('secim:parca_p3_karar=tarikat') || k('secim:parca_p3_karar=saray'), M = D.aktif, gx = t => (M.x + t) * TS + 3, gy = (M.y + 11) * TS - 30; D.solma = 60; Sahne.aktorler = []; D.p.x = 22 * TS; D.p.face = -1; const L = [];
    if (h === 'ac') { if (kurtar) { Anlati.olay('kova_koyde'); Anlati.olay('kova_kurtuldu'); L.push(['not', k('secim:parca_p3_karar=tarikat') ? 'Gece yarısı arabalar geldi. İlk ekmeği Melisa ıslatıp Kova Nine\'ye yedirdi. Sabah gözünü açtı.' : 'Saray\'ın nöbetçileri iki çuval un bıraktı, fatura kesip gittiler. Sabah Kova Nine gözünü açtı.'], ['kova', 'Kaç ev kaldı?'], ['melisa', 'Dokuz.'], ['kova', 'Parçayı verdin, değil mi? Benim için verdiysen kızarım. Kızacak gücüm olunca.']); }
      else { Anlati.olay('kova_oldu'); Anlati.h.npc.kova = { ...(Anlati.h.npc.kova || {}), durum: 'olu' }; L.push(['not', 'Sabah Kova Nine uyanmadı. Yastığının altında bir kireç parçası, bir de liste: on iki ev, hepsinin yanında bir çizgi. En altta, küçük: "Dört çocuk. Tabakları dolapta."'], ...this.suz([['eftu', 'Dört.'], ['esref', 'Biz artık çocuk değiliz. Ona hiç söylemedik.']]), ['goko', 'Fener parçası bir gecelik ekmekti. Biliyordum.']); } }
    else if (h === 'tarikat') L.push(['not', 'Akşam Kova Nine sofrayı kurdu. Dört tabak koydu. Sonra dördüne de baktı, uzun uzun.'], ['kova', 'Neden dört koydum ben?'], ['goko', 'Biz dört kişiydik, nine.'], ['kova', 'Öyle miydi? Güzelmiş.'], ...this.suz([['eftu', 'Mete kapıyı bunun için açtı. Doysunlar diye. Doydular.'], ['esref', 'Adını sordum. Mete\'nin. Kimse bilmedi.']]));
    else if (h === 'kit') L.push(['not', 'Akşam Kova Nine bir ekmeği on iki parçaya böldü. Sonra her parçayı ikiye. Kendi elinde bir şey kalmadı; kimse görmesin diye elini kapattı.'], ['kova', 'Böyle bölünce kışa çıkılıyor. Hepimiz değil. Kış çıkılıyor.'], ...this.suz([['mete', 'Benimkini de böl, nine.'], ['kova', 'Senin tabağın dolu dursun. Dört tabak. Âdet bozulmaz.']]));
    else L.push(['not', 'Akşam Kova Nine dört tabak doldurdu. Dördü de boşaldı.'], ['kova', 'Oh. Şimdi otuz yıl önceki gibi bir gece daha görmeden ölebilirim. Yarın değil. Yarın çamaşır var.']);
    const isik = Anlati.oldu('fener_tarikatta') ? [['not', 'Ufukta fener yanıyor. Artık gemilere değil, köye bakıyor. Beyaz, sıcak, kıpırtısız.'], ['not', 'Ona bakınca bir şey unuttuğunu biliyorsun. Ne olduğunu bilmiyorsun.']]
      : k('secim:yag_deposu=koy') || k('secim:yag_deposu=pazarlik') || k('secim:yag_deposu=kendi') ? [['not', 'Gece yarısı ufka baktın. Otuz yıldır ilk kez orada ışık yok. Gece gitti, haznede yağ kalmadı.'], ['not', 'Karanlığın içinden sisin kıyıya vurduğu duyuluyor. Dalga gibi. Ama yaklaşıyor.']]
        : [['not', 'Ufukta fener dönüyor. Başında kimse yok; yağı bitene kadar kendi kendine dönecek.'], ['not', 'Her dokuz saniyede bir köyün camlarında soluk bir çizgi. Sonra yine karanlık. Bir şişe, bir can.']];
    if (!Anlati.oldu('fener_tarikatta') && (k('secim:yag_deposu=koy') || k('secim:yag_deposu=pazarlik') || k('secim:yag_deposu=kendi'))) Anlati.olay('fener_sondu');      // ufuktaki fener artık çizilmez
    const son = [['not', 'Direğe bu yılın çentiklerini attın. ' + (this.var_('mete') ? 'Dört tane. Bıçağı en son Mete tuttu.' : 'Dördüncüyü de attın. Elin titredi, çizgi eğri oldu. Silmedin.')]];
    Sahne.baslat([...(Anlati.oldu('kova_oldu') ? [] : [{ aktor: { kim: 'kova', gx: gx(18), gy, face: 1 } }]), { bekle: 50 }, { soyle: L }, { bekle: 30 }, { fn: () => { D.p.x = 15 * TS; D.p.face = -1; Sahne.aktorler = []; } }, { bekle: 40 }, { soyle: [...isik, ...son] }], D2 => {
      Anlati.olay('perde3_koy'); Anlati.olay('perde3_bitti'); D2.afis = { ust: 'Üçüncü perdenin sonu', ad: { tok: 'Işıksız Kıyı', kit: 'On İkiye Bölünen Ekmek', ac: Anlati.oldu('kova_oldu') ? 'Dört Boş Tabak' : 'Ekmeğin Bedeli', tarikat: 'Doymak' }[h], t: 260 }; if (h === 'tok' && !k('secim:yag_deposu=koy')) D2.afis.ad = 'Sönmeyen Ocaklar'; D2.kaydet(); }, ['kova', 'melisa']);
  },
  /* pencereler: köyün hâli */
  pencere() { const h = this.hal; return h && Anlati.oldu('perde3_koy') ? HIKAYE_AYAR.aclik.pencere[h] : null; },
  dekorCiz(D, g, tip, x, y, a) {
    if (!['p3kuyruk', 'p3kazan', 'p3beyazsofra', 'p3fici', 'p3mezar', 'p3bez', 'p3soyuk'].includes(tip)) return false; if (a && !Anlati.kosul(a)) return true; const t = D.t, G = PAL.gece, K = PAL.kabuk;
    if (tip === 'p3kuyruk') { for (let i = 0; i < 6; i++) D.figurCiz(g, i % 3 === 1 ? 'kova' : 'koylu', 'dur', ((t >> 5) + i) % 4, x + i * 15, y - 30, -1); }
    else if (tip === 'p3kazan') { g.fillStyle = PAL.tas[0]; g.fillRect(x - 6, y - 14, 20, 12); g.fillRect(x - 8, y - 15, 24, 2); g.fillStyle = G[0]; g.fillRect(x - 5, y - 13, 18, 2); g.fillStyle = K[1]; g.fillRect(x - 4, y - 2, 3, 2); g.fillRect(x + 9, y - 2, 3, 2); g.fillStyle = PAL.tas[1]; g.fillRect(x + 16, y - 2, 9, 1); g.fillRect(x + 23, y - 3, 4, 2); }      // boş kazan, yerde kepçe
    else if (tip === 'p3beyazsofra') { g.fillStyle = PAL.badana[2]; g.fillRect(x, y - 13, 190, 3); g.fillStyle = PAL.badana[1]; g.fillRect(x, y - 10, 190, 4); g.fillStyle = K[1]; for (let i = 4; i < 190; i += 45) g.fillRect(x + i, y - 6, 3, 6);
      for (let i = 0; i < 9; i++) { D.figurCiz(g, 'koylu', 'otur', 0, x + 6 + i * 20, y - 34, i % 2 ? 1 : -1); } for (let i = 0; i < 7; i++) { const X = x + 14 + i * 27; g.fillStyle = PAL.tuz[1]; g.fillRect(X, y - 19, 2, 6); g.fillStyle = PAL.kehribar[(t + i * 5) % 14 < 8 ? 4 : 3]; g.fillRect(X, y - 21, 2, 2); g.fillStyle = K[4]; g.fillRect(X + 7, y - 16, 8, 3); } }
    else if (tip === 'p3fici') { for (const [dx, dy] of [[0, 0], [13, 0], [26, 0], [6, 13], [19, 13]]) { g.fillStyle = K[2]; g.fillRect(x + dx, y - 13 - dy, 11, 13); g.fillStyle = K[3]; g.fillRect(x + dx + 1, y - 12 - dy, 3, 11); g.fillStyle = PAL.tas[0]; g.fillRect(x + dx, y - 10 - dy, 11, 1); g.fillRect(x + dx, y - 4 - dy, 11, 1); g.fillStyle = PAL.kehribar[3]; g.fillRect(x + dx + 5, y - 8 - dy, 2, 2); } }
    else if (tip === 'p3mezar') { g.fillStyle = K[1]; g.fillRect(x - 3, y - 2, 14, 2); g.fillStyle = PAL.tas[1]; g.fillRect(x, y - 12, 8, 12); g.fillRect(x + 1, y - 13, 6, 1); g.fillStyle = G[1]; g.fillRect(x + 2, y - 9, 4, 1); g.fillRect(x + 2, y - 7, 3, 1); }
    else if (tip === 'p3bez') { g.fillStyle = G[0]; g.fillRect(x, y - 27, 12, 15); g.fillStyle = G[1]; for (let i = 0; i < 12; i += 3) g.fillRect(x + i, y - 26, 1, 13 + (i + (t >> 5)) % 2); }
    else { g.fillStyle = K[4]; g.fillRect(x + 1, y - 26, 3, 24); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 1, y - 22, 1, 14); }
    return true;
  },
};
{
  const M = ORMAN.odalar.koy_meydan.dekor, Y = ORMAN.odalar.koy_sokak.dekor;
  M.push(['p3kuyruk', 17, 10, 'olay:koy_kit'], ['p3kazan', 18, 10, 'olay:koy_ac'], ['p3soyuk', 14, 10, 'olay:koy_ac'], ['p3beyazsofra', 15, 10, 'olay:koy_tarikat'], ['p3fici', 21, 10, 'secim:yag_deposu=koy']);
  Y.push(['p3mezar', 26, 10, 'olay:sakine_oldu'], ['p3mezar', 27, 10, 'olay:anneanne_oldu'], ['p3mezar', 28, 10, 'olay:kova_oldu'], ['p3bez', 19, 10, 'olay:hatice_yitti']);
}
/* ---------------- fener parçasının kararı ---------------- */
Object.assign(HIKAYE_VERI.ayartma, { parca_p3: { kabulOzet: 'Fener parçasını kendinde tuttun; kut sana fısıldıyor.', retOzet: 'Fener parçasını tutmadın.' } });
ParcaKarar.ozel = { p3: {
  giris() { const h = Aclik.hal, T = h === 'tarikat', ac = h === 'ac';
    return [['not', 'Parçayı çıkardın. Işığı meydandaki yüzlere vurdu; hepsi aynı anda geri çekildi, sonra aynı anda yaklaştı.'],
      ['melisa', T ? 'Güzel şeymiş. Kasaya koyalım mı? Kasa... bir kasamız vardı.' : 'Kasada dursun. Yenmez, yakılmaz; ama bizim olur. Elimizde bizim olan bir şey kalsın.'],
      ['mumbaci', T ? 'Nur Ana öbürünün yanına koyacak. İkisi yan yana durunca kimse üşümüyor.' : ac ? 'Nur Ana arabaları köprüde bekletiyor. Bu gece buradalar, Göko. Sen "evet" dersen. O kadın sabaha çıkar.' : 'Nur Ana kışın sonuna kadar ekmek veriyor. Karşılığı avucunda.'],
      ['katip', ac ? 'Kont\'un ambarı dolu. Bir taş parçası, iki araba un, iki araba yağ. Fatura düzenlenir. İmza gerekir.' : 'Üçüncü parça. Kont sabırlıdır; sayar. Verirseniz kapı açılır, vermezseniz yol kapanır.'],
      ['not', Anlati.oldu('fener_tarikatta') ? 'Gece\'nin defterinde, sayfanın kenarında: "Üçüncüyü de yakmayı düşündüm. Elim gitmedi."' : 'Gece\'nin defterinde, sayfanın kenarında: "Fenerin kasası boş. Dönersen, anahtar taşın altında."']]; },
  fikir: { eftu: () => ['eftu', Anlati.oldu('ece_kontes_bilir') ? 'Saray\'a verirsen Ece\'nin kapısına bir adım. Yine de söylüyorum: bana sorma. Bu sefer bana sorma.' : 'Aklımdan ne geçtiğini biliyorsun. Söyledim say.'], mete: () => ['mete', Aclik.hal === 'ac' ? 'Kova Nine bizi doyurdu, Göko. On bir yıl. Bir taş için mi düşünüyoruz?' : 'Köy ne derse o. Bu sefer köye sor.'],
    esref: () => ['esref', 'Üç parça bir araya gelirse deseni okuyabilirim. Dağılırsa bir daha okuyamam. Bunu bilerek seç.'] },
  secenek: yol => yol === 'bekciler' ? [() => !Anlati.oldu('fener_tarikatta')] : undefined, ad: { tarikat: 'Tarikat\'a. Bu gece ekmek gelsin.', saray: 'Saray\'a. Un ve yağ karşılığında.', bekciler: 'Fenerin kasasına götüreceğim.' },
  soz: { tarikat: ['mumbaci', 'Işık seninle. Arabalar köprüyü geçti bile.'], saray: ['katip', 'Şurayı imzalayın. Adınızla.'], meclis: ['melisa', 'Kasa üç kilitli artık. Anahtarın birini Merve istedi; vermedim. Sonra düşündüm.'] },
  bekciSoz: [['not', 'Gece yarısı Mert\'in kamyonetiyle fenere gittin. Anahtar taşın altındaydı. Kasanın dibinde, tozun içinde küçük bir el izi vardı.']],
} };
/* ---------------- dükkânlar ve insanlar ---------------- */
{ const f0 = Ekonomi.fiyat, d0 = Ekonomi.dukkanAc;
  Ekonomi.fiyat = function (s, e) { const h = Aclik.hal, f = f0.call(this, s, e); return h && ['ekmek', 'yagSise'].includes(e) ? Math.max(1, Math.round(f * HIKAYE_AYAR.aclik.fiyat[h])) : f; };
  Ekonomi.dukkanAc = function (s) { if (s === 'firin' && Aclik.hal === 'ac') { Sahne.baslat([{ soyle: [['not', 'Fırının ağzı soğuk. İçinde bir kedi yatıyormuş; o da gitmiş.']] }]); return; } return d0.call(this, s); }; }
HIKAYE_VERI.satici.tolga.stok.push({ esya: 'ekmek', taban: 3, adet: 5, kosul: ['olay:koy_aclik'] });
KISI_VERI.tolga.gecis.push({ olay: 'koy_aclik', durum: 'koyde', yer: { oda: 'koy_meydan', tx: 5, ty: 10 } }); KISI_VERI.tolga.durumlar.koyde = {};
KISI_VERI.tolga.diyalog.koyde = { genel: [['tolga', 'Ekmek var. Fiyatını ben koymadım; kış koydu.'], ['tolga', 'Bana öyle bakma. Pahalı ekmek, olmayan ekmekten iyidir. Bunu iki kez açlık görmüş biri söylüyor.']] };
KISI_VERI.mumcu.gecis = [...(KISI_VERI.mumcu.gecis || []), { olay: 'koy_tarikat', durum: 'koyde', yer: { oda: 'koy_meydan', tx: 11, ty: 10 } }]; KISI_VERI.mumcu.durumlar = { ...(KISI_VERI.mumcu.durumlar || {}), koyde: {} };
KISI_VERI.mumcu.diyalog.koyde = { genel: [['mumcu', 'Köyün mumunu artık ben döküyorum. Kimse eski kandilleri sormadı.'], ['mumcu', 'Bir kadın geldi, "birini unuttum galiba" dedi. Mum verdim. Geçti.']] };
KISI_VERI.kova.gecis.push({ olay: 'kova_koyde', durum: 'koyde', yer: { oda: 'koy_sokak', tx: 11, ty: 10 } }); KISI_VERI.kova.durumlar.koyde = {};
KISI_VERI.kova.diyalog.koyde = { genel: [['kova', 'Evleri sayıyorum. Sayı değişmedi bugün. Bugün iyi gün.'], ['kova', 'Dört tabak dolapta duruyor. Tozunu alıyorum.']] };
{
  const T = HIKAYE_VERI.tepki, n = (id, kim, gerek, satirlar) => T.push({ id, kanal: 'npc', kim, oncelik: 8, gerek: ['olay:perde3_koy', ...gerek], satirlar });
  n('p3k_kova_tarikat', 'kova', ['olay:koy_tarikat'], [['kova', 'Bir listem vardı. Evler. Yanlarında çizgiler. Ne çizgisiydi onlar?'], ['goko', 'Ölenler, nine.'], ['kova', 'Yok canım. Kimse ölmedi ki.']]);
  n('p3k_kova_kurtuldu', 'kova', ['olay:kova_kurtuldu'], [['kova', 'Ekmeğin tadı yoktu. Bedelini düşününce hiçbir şeyin tadı olmuyor.'], ['kova', 'Yine de yedim. Sana da söylüyorum: yaşamak ayıp değil.']]);
  n('p3k_melisa_tok', 'melisa', ['olay:koy_tok'], [['melisa', 'Ambarın önünde kimse beklemiyor. Bekleyecek bir şey yok, herkes aldı.'], ['melisa', 'Kıyıda ışık görünmüyormuş. Onu da biliyorum. Teşekkür etmeyi de biliyorum. İkisi bir arada zor.']]);
  n('p3k_melisa_kit', 'melisa', ['olay:koy_kit'], [['melisa', 'Pay defteri tutuyorum. Kim ne aldı. Kendi payımı da yazıyorum ki kimse sormasın.'], ['melisa', 'Merve payının yarısını yemiyor. "Yoldakilere" diyormuş. Sizsiniz o.']]);
  n('p3k_melisa_ac', 'melisa', ['olay:koy_ac'], [['melisa', 'Sana kızmak istiyorum. Yarın kızacağım. Bugün mezar kazılacak.']]);
  n('p3k_melisa_tarikat', 'melisa', ['olay:koy_tarikat'], [['melisa', 'Geceleri çok iyi uyuyorum. Bir şey mi oldu? Yüzün...'], ['melisa', 'Merve sofraya oturmuyor. Ekmeği cebine koyuyor, yemiyor. Neden acaba?']]);
  n('p3k_merve_tarikat', 'merve', ['olay:koy_tarikat'], [['merve', 'Ekmeği yiyince haritamdaki yazılar siliniyor. O yüzden yemiyorum.'], ['merve', 'Mete\'yi çizdim. Annem "bu kim" dedi. Sen unutma, olur mu?']]);
  n('p3k_merve', 'merve', ['!olay:koy_tarikat'], [['merve', 'Denizi çizdim. Hiç görmedim ama. Işıklı bir kule, altında bir köy. Köy ters duruyor.'], ['goko', 'Doğru çizmişsin.']]);
  T.push({ id: 'p3k_tolga_kova', kanal: 'npc', kim: 'tolga', oncelik: 8, gerek: ['olay:kova_oldu'], satirlar: [['tolga', 'Kova Hanım bana her hafta aynı fiyatı sorardı. Hiç almazdı. Dün kapısına bir ekmek astım.'], ['tolga', 'Geç kaldım. Bunu kimseye söyleme; fiyatım düşer.']] });
}
HIKAYE_VERI.gorev.fener.asamalar.splice(6, 0, { id: 'koy', metin: 'Mert\'in kamyonetiyle köye dön.', tamam: [a => a.kosul('olay:secim:parca_p3_karar') || !!Aclik.hal] });
Object.assign(HIKAYE_VERI.gorev.fener, { sonucMetin: { tut: 'Fener parçası göğsünde; öbürünün yanında.', meclis: 'Fener parçası Meclis\'in kasasında.', tarikat: 'Fener parçasını ekmek karşılığında Tarikat\'a verdin.', saray: 'Fener parçasını un ve yağ karşılığında Saray\'a verdin.', bekciler: 'Fener parçası, boş fenerin kasasında.', yok: 'Fener parçasını yaktın.' } });
Object.assign(KARAR_SONUC, {
  'olay:kova_oldu': { perde: { bayrak: 'kova_yok', sonuc: 'Kova Nine\'nin evleri saydığı kireç artık Melisa\'nın cebinde.' } },
  'secim:yag_deposu=koy': { perde: { bayrak: 'fener_yagsiz', sonuc: 'Fener söndü; sis kıyıdan içeri yürüyor. Köy tok.' } }, 'secim:yag_deposu=bekciler': { perde: { bayrak: 'fener_yanik', sonuc: 'Fener yanıyor; köy kışa ekmeksiz girdi.' } },
});
