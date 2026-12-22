'use strict';
/* Yıldız Taşı: Fener Burnu'nun görevleri, sandıkları ve önceki kararların buradaki izleri (Phase 5.3 > 5c-4).
   Ana görev: Fenerin Işığı. Yan görevler (kişi · ≥3 aşama · gizli dönüş · ≥2 çözüm · dünyada iz · oynanışı değiştiren ödül):
     Son Nöbet (Göko; Bekçilerin mezarları) · Kayıkçı'nın Yükü (Kayıkçı) · Ömer'in Lambası (Gece) · Mühürlü Küpler (Mete) · Ece'nin Çıngırağı (Eftu) · Fuarın Ölçüsü (Eşref).
   Ödüllerin oynanıştaki karşılığı: Nöbet Zinciri + çatalı, zıpkın + çatalı, daha az yağ yakan fener ya da can kabı, fazladan merhem ya da kanıt, daha çabuk kaçış
   ya da kovalamacada Eftu'nun yardımı, kovalamacada Eşref'in huzmeyi kesmesi ya da kanıt. Sayılar HIKAYE_AYAR.gorev3. */
HIKAYE_AYAR.gorev3 = { bagcikBekleme: 13, kuplerYag: 1, mete: { ver: -20, sakla: 6, tarikat: 4 }, eftu: { hepsi: -10, yalniz: 5 }, esref: { yaz: -18, isimsiz: 3, sat: 10 }, bag: 6 };

Object.assign(FENER_ODALAR.fener_depo, { esya: ['yagSise'] }); Object.assign(FENER_ODALAR.batik_ambar, { esya: ['can', 'akce'] });
Object.assign(SANDIK, {
  fener_kayalik_s0: { ad: 'Bekçi haberci sandığı', merhemEk: 1, akce: 6, not: 'Işık kodu tablosu: iki kısa, bir uzun, "yardım gelmiyor". Altında tuzlu bir kavanoz merhem.' },
  batik_giris_s0: { ad: 'Batık evin sandığı', canKabi: 1, not: 'Bir çocuğun kış giysileri, tek tek katlanmış. En altta bir muska: dört köşeli yıldız. Boynuna taktın; nefesin genişledi.' },
});

/* ---------------- görevler ---------------- */
Object.assign(HIKAYE_VERI.gorev, {
  fener: { ad: 'Fenerin Işığı', kisi: 'Göko', tur: 'ana', baslat: ['olay:perde3_basladi'], bitis: 'karar', sonucSecim: 'parca_p3_karar',
    asamalar: [
      { id: 'yol', metin: 'Burnun ucunda her gece aynı saatte bir fener yanıyor. G.\'yi bul.', tamam: ['olay:gece_anlatti'] },
      { id: 'kulube', metin: 'Kargalı Yamaç\'ın üstündeki kulübe. Biri orada yaşıyor.', tamam: [a => a.kosul('olay:paket_ambalaj')] },
      { id: 'paket', gizli: true, metin: 'Taşı çatlatan keskiyi Eftu taşımış.', tamam: ['olay:paket_ambalaj'] },
      { id: 'dalgic', metin: 'Batık Köy\'e inmek için: Deniz Mağarası\'ndaki dalgıcın feneri.', tamam: ['esya:dalgic'] },
      { id: 'muhtar', metin: 'Fener parçası Boğulmuş Muhtar\'da. Sana adını soracak.', tamam: ['olay:muhtar_bitti'] },
      { id: 'kacis', metin: 'Fırtınada kıyıya, kamyonete dön.', tamam: ['olay:kovalama_bitti'] },
      { id: 'karar', metin: 'Fener parçası kimde kalacak?', tamam: ['olay:secim:parca_p3_karar'] },
    ] },
  son_nobet: { ad: 'Son Nöbet', kisi: 'Göko (Bekçilerin mezarları)', tur: 'meydan', baslat: ['olay:not_fener_burun_1'], bitis: 'karar', sonucSecim: 'son_nobet',
    asamalar: [
      { id: 'taslar', metin: 'Burun Ucu\'nda dört köşeli yıldızlı taşlar. Birinin başında hiç yanmamış bir nöbet feneri.', tamam: ['olay:not_fener_burun_1'] },
      { id: 'yak', metin: 'Nöbet fenerini yak ve sabaha kadar tut.', tamam: ['olay:arena_fener_burun_bitti'] },
      { id: 'dogan', gizli: true, metin: 'Taşlardan birinin arkasında Doğan\'ın adı var; altında on iki yıl önceki tarih. Onu buraya Gece yazmış.', tamam: ['olay:arena_fener_burun_bitti'] },
      { id: 'karar', metin: 'Fenerin başında ne yapacaksın?', tamam: ['olay:secim:son_nobet'] },
    ],
    odulSonuc: { oku: { catalHak: 'nobet', ad: 'Bekçilerin nöbeti' }, sondur: { canKabi: 1 } },
    sonucMetin: { oku: 'Adları tek tek okudun. Fener artık her gece kendiliğinden yanıyor.', sondur: 'Feneri söndürdün. Otuz yıldır ilk kez kimse onlardan bir şey istemiyor.' } },
  kayikci: { ad: 'Kayıkçı\'nın Yükü', kisi: 'Kayıkçı', tur: 'sorusturma', baslat: ['olay:kayikci_gordu'], bitis: 'karar', sonucSecim: 'kayikci_yuk',
    asamalar: [
      { id: 'tanis', metin: 'Kayıkçı her geçişte otuz kürek sayıyor. "Otuzu da sayılı."', tamam: ['olay:kayikci_gordu'] },
      { id: 'dalgic', metin: 'Dalgıç Feneri\'nin kayışında bir ad: Harun. Kayıkçı\'nın kayığında da aynı düğüm var.', tamam: ['olay:dalgic_feneri'] },
      { id: 'ip', metin: 'Batık Köy Girişi\'nde, evlerden birinin damında bir dalgıç ipi bağlı.', tamam: ['olay:harun_ipi'] },
      { id: 'otuz', gizli: true, metin: 'Baskın gecesi Duman\'ın askerlerini fenere Kayıkçı taşımış: otuz akçeye, otuz kürek. Oğlu Harun aileleri kurtarmak için dalmış, çıkmamış.', tamam: ['olay:harun_ipi'] },
      { id: 'karar', metin: 'Kayıkçı\'ya ne söyleyeceksin?', tamam: ['olay:secim:kayikci_yuk'] },
    ],
    odulSonuc: { soyle: { silah: 'zipkin', catalHak: 'zipkin', ad: 'Harun\'un zıpkını' }, sakla: { olay: 'kayikci_yolculuk', merhemEk: 1 } },
    sonucMetin: { soyle: 'Harun\'un ipe attığı on dört düğümü söyledin: on dört kişi. Kayıkçı o gece kürekleri kırdı, zıpkını sana verdi.', sakla: 'Bir şey bulamadığını söyledin. Kayıkçı seni istediğin yere götürüyor; hâlâ otuz sayıyor.' } },
  omer: { ad: 'Ömer\'in Lambası', kisi: 'Gece', tur: 'getirme', baslat: ['olay:gece_anlatti'], bitis: 'karar', sonucSecim: 'omer_lamba',
    asamalar: [
      { id: 'anlat', metin: 'Gece o gece nöbeti kardeşine bırakmış: on dört yaşında bir çocuk.', tamam: ['olay:gece_anlatti'] },
      { id: 'boy', metin: 'Kulenin duvarında bir çocuğun boy çizgileri. Altında gevşek bir taş var.', tamam: ['olay:omer_lambasi'] },
      { id: 'yazi', gizli: true, metin: 'Lambanın dibine çakıyla kazınmış: "Yusuf gelene kadar." Gece\'nin asıl adı Yusuf.', tamam: ['olay:omer_lambasi'] },
      { id: 'karar', metin: 'Lamba kimde kalacak?', tamam: ['olay:secim:omer_lamba'] },
    ],
    odulSonuc: { gece: { kanit: 'omer_lambasi', kanitAd: 'Gece\'nin tanıklığı (yazılı)', olay: 'yardim_gece' }, mezar: { canKabi: 1 }, kendi: { aracYuk: 'fener', ad: 'Ömer\'in lambası' } },
    sonucMetin: { gece: 'Lambayı Gece\'ye verdin. Adını söylediğinde otuz yıl sonra ilk kez başını kaldırdı.', mezar: 'Lambayı burnun ucuna, boş taşın önüne bıraktın. Rüzgâr söndüremedi.', kendi: 'Lambanın camını kendi fenerine taktın. Yağı daha az yakıyor.' } },
  kupler: { ad: 'Mühürlü Küpler', kisi: 'Mete', tur: 'kisisel', baslat: [a => a.kosul('olay:kup_istek') || a.kosul('olay:kup_bulundu')], bitis: 'karar', sonucSecim: 'kupler',
    asamalar: [
      { id: 'istek', metin: 'Mete\'nin sokağında üç ocak tütmüyor. Su Altı Ambarı\'nda mühürlü küpler varmış; mühür tuttuysa içi kurudur.', tamam: [a => a.kosul('olay:kup_istek') || a.kosul('olay:kup_bulundu')] },
      { id: 'bul', metin: 'Su Altı Ambarı\'ndaki küpleri bul.', tamam: ['olay:kup_bulundu'] },
      { id: 'muhur', gizli: true, metin: 'Küpler Uzun Kış\'tan kalma. Saray tahılı o kış burada saklamış; yukarıda insanlar açlıktan ölürken.', tamam: ['olay:kup_bulundu'] },
      { id: 'karar', metin: 'Otuz yıllık tahılı ne yapacaksın?', tamam: ['olay:secim:kupler'] },
    ],
    odulSonuc: { ver: { merhemEk: 1, ad: 'Mete\'nin sokağının azığı' }, sakla: { kanit: 'uzun_kis_muhru', kanitAd: 'Uzun Kış\'ın mühürlü tahılı' }, tarikat: { akce: 20 } },
    sonucMetin: { ver: 'Tahıl üç ocağa gitti. O sokakta kimse kimin gönderdiğini sormadı; ekmeğin üstünde dört çentik vardı.', sakla: 'Küpü mühürüyle sakladın. Saray\'ın yalanı artık elle tutuluyor; üç ocak hâlâ soğuk.', tarikat: 'Tahılı Tarikat\'ın sofrasına sattın. Ekmek köye gitti; adı onların oldu.' } },
  cingirak: { ad: 'Ece\'nin Çıngırağı', kisi: 'Eftu', tur: 'kisisel', baslat: [a => a.kosul('olay:cingirak_istek') || a.kosul('olay:cingirak_bulundu')], bitis: 'karar', sonucSecim: 'cingirak',
    asamalar: [
      { id: 'istek', metin: 'Eftu: "Gelgit Kulesi\'nde bir Saray çantası var. Ece\'nin adını gördüm; açamadım."', tamam: [a => a.kosul('olay:cingirak_istek') || a.kosul('olay:cingirak_bulundu')] },
      { id: 'bul', metin: 'Gelgit Kulesi\'ndeki çantayı bul.', tamam: ['olay:cingirak_bulundu'] },
      { id: 'liste', gizli: true, metin: 'Listeye göre Ece artık mutfakta değil. Kontes onu yanına almış: geceleri ona kitap okuyor.', tamam: ['olay:cingirak_bulundu'] },
      { id: 'karar', metin: 'Eftu\'ya ne vereceksin?', tamam: ['olay:secim:cingirak'] },
    ],
    odulSonuc: { hepsi: { yardim: 'eftu_kovala', yardimAd: 'Eftu (fırtınada yolu açacak)' }, yalniz: { olay: 'bagcik', ad: 'Eftu\'nun bağcığı' } },
    sonucMetin: { hepsi: 'Listeyi de çıngırağı da verdin. Eftu listeyi okurken çıngırağı hiç bırakmadı.', yalniz: 'Çıngırağı verdin, listeyi sakladın. Eftu ayakkabısının bağcığını çözüp sana bağladı: "Hızlı ol. Sonra anlatırsın."' } },
  fuar: { ad: 'Fuarın Ölçüsü', kisi: 'Eşref', tur: 'kisisel', baslat: ['olay:fuar_istek'], bitis: 'karar', sonucSecim: 'fuar',
    asamalar: [
      { id: 'istek', metin: 'Eşref üç yerde ölçüm istiyor: Fener Odası, Burun Ucu, Batık Meydan. Fener neden sisi tutuyor?', tamam: ['olay:fuar_istek'] },
      { id: 'tepe', metin: 'Fener Odası\'nda ölç.', tamam: ['olay:fuar_1'] },
      { id: 'burun', metin: 'Burun Ucu\'nda ölç.', tamam: ['olay:fuar_2'] },
      { id: 'meydan', metin: 'Batık Meydan\'da ölç.', tamam: ['olay:fuar_3'] },
      { id: 'ayar', gizli: true, metin: 'Sis, Zıpzıp\'ın makinesinden tek bir ayarla basılıyor. O ayar fuar gecesi değişmiş. Eşref\'in el yazısıyla.', tamam: ['olay:fuar_tamam'] },
      { id: 'karar', metin: 'Ölçümün altına kimin adı yazılacak?', tamam: ['olay:secim:fuar'] },
    ],
    odulSonuc: { yaz: { kanit: 'fuar_olcumu', kanitAd: 'fuar gecesinin ölçümü (Eşref imzalı)' }, isimsiz: { yardim: 'esref_kovala', yardimAd: 'Eşref (fırtınada huzmeyi bir kez kesecek)' }, sat: { akce: 35 } },
    sonucMetin: { yaz: 'Eşref ölçümün altına kendi adını yazdı. Suçunun da altına.', isimsiz: 'Ölçüm isimsiz kaldı. Eşref teşekkür etti; gözüne bakmadan.', sat: 'Ölçümü Saray\'ın kâtibine sattın. Kule artık makinenin kimin yüzünden bozulduğunu biliyor.' } },
});

/* ---------------- görev nesneleri ---------------- */
Object.assign(GOREV_NESNE, { fener_gelgit: ['saray_cantasi'], fener_kule: ['gevsek_tas'], batik_giris: ['harun_ipi'], batik_ambar: ['kupler'], fener_tepe: ['fuar_1'], fener_burun: ['fuar_2'], batik_meydan: ['fuar_3'] });
const FenerGorev = {
  var_: k => Dunya.arkadasVar(k), suz: L => L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0])),
  bag(k, n) { if (this.var_(k)) Iliski.degis(Iliski.anahtar('goko', k), { guven: n }); }, rupt(k, n, neden) { if (this.var_(k)) Kirilma.degis(k, n, neden); },
  omer(D) {
    Anlati.olay('omer_lambasi'); const gece = Kisi.gorunur('gece');
    Sahne.baslat([{ soyle: [['not', 'Boy çizgilerinin altındaki taş oynuyor. Arkasında küçük, çocuk eline göre yapılmış bir lamba.'], ['not', 'Dibine çakıyla kazınmış: "Yusuf gelene kadar."'], ['goko', 'Yusuf. Demek adın buydu.'], ...(gece ? [] : [['not', 'Yukarıda kimse yok artık. Lambayı verecek kimse de.']])] },
      { sor: { soru: ['goko', 'Ömer\'in lambası.'], secenekler: [
        { metin: 'Gece\'ye götüreceğim. Adıyla.', kosul: [() => gece], secim: ['omer_lamba', 'gece', 'Ömer\'in lambasını Gece\'ye verdin.'], satirlar: [['goko', 'Ömer. On dört yaşında. Sen gelene kadar tutmuş.'], ['not', 'Gece lambayı iki eliyle aldı. Uzun süre konuşmadı.'], ['gece', 'Yusuf diye seslenen son kişi oydu. İkinci sen oldun.'], ['gece', 'Yazacağım. Hepsini. Benim yaptığımı da. Bir Meclis\'in önünde okunsun.']] },
        { metin: 'Burnun ucuna, taşının önüne koyacağım.', secim: ['omer_lamba', 'mezar', 'Ömer\'in lambasını mezarına bıraktın.'], satirlar: [['not', 'Lambayı pelerininin altında taşıdın. Boş taşın önünde rüzgâr dindi, bir solukluk.']] },
        { metin: 'Camı benimkinden iyi. Fenerime takacağım.', secim: ['omer_lamba', 'kendi', 'Ömer\'in lambasının camını kendi fenerine taktın.'], satirlar: [['goko', 'O kızmazdı. Sanırım.'], ['not', 'Cam fenere tam oturdu. Işık bir an çocuk boyunda bir gölge düşürdü.']] },
      ] } }]);
  },
  harun(D) { Anlati.olay('harun_ipi'); D.soyle([['not', 'Damın direğine bağlı bir dalgıç ipi; on dört düğüm atılmış. Her düğümde küçük bir şey: bir toka, bir ayakkabı bağı, bir çocuk eldiveni.'], ['not', 'Son düğümün yanında deri bir kese: otuz akçe, bir de kâğıt. "Baba, bunu geri ver. On dördünü çıkardım. Bir daha iniyorum. Harun."'], ['goko', 'Otuz akçe. Otuz kürek.']]); D.kaydet(); },
  kayikciKarar(D) {
    Sahne.baslat([{ soyle: [['goko', 'Kayıkçı. Harun\'u tanıyor muydun?'], ['not', 'Kürek suda durdu. Kayık kendi kendine döndü.'], ['kayikci', 'O adı kimseden satın almadım. Nereden buldun?']] }, { sor: { soru: ['kayikci', 'Söyle.'], secenekler: [
      { metin: 'On dört kişi çıkarmış. Akçeyi geri göndermiş.', secim: ['kayikci_yuk', 'soyle', 'Kayıkçı\'ya oğlunun son dalışını anlattın.'], satirlar: [['kayikci', 'Otuz asker taşıdım o gece. Otuz akçe. Balık parası sandım, soracak oldum, sormadım.'], ['kayikci', 'On dört mü? Say bir daha.'], ['goko', 'On dört.'], ['not', 'Kayıkçı küreği dizinde kırdı. Sonra ikincisini. Sonra oturup ağladı; sesi yoktu.'], ['kayikci', 'Zıpkın onundu. Al. Ben artık kimseden bir şey almıyorum.']] },
      { metin: 'Bir ad duydum, o kadar. Bir şey bulamadım.', secim: ['kayikci_yuk', 'sakla', 'Kayıkçı\'dan Harun\'un ipini sakladın.'], satirlar: [['kayikci', '...Bulamazsın zaten. Deniz büyük.'], ['kayikci', 'İyi bir çocuksun. Bin kayığa; nereye istersen, ne zaman istersen.'], ['not', 'Yalanı anladı. Teşekkür etti yine de.']] },
    ] } }]);
  },
  kupler(D) {
    Anlati.olay('kup_bulundu'); const mete = this.var_('mete');
    Sahne.baslat([{ soyle: this.suz([['not', 'Küplerin mumu tutmuş. Birini açtın: buğday. Kuru, sarı, otuz yıllık.'], ['not', 'Mührün altında bir tarih: Uzun Kış. Saray tahılı o kış denizin dibine saklamış. Yukarıda insanlar kemer kaynatırken.'], ['mete', 'Dedem o kış iki kardeşini gömdü, Göko. Buğday buradaymış.'], ['mete', 'Şerefsizler. ...Buradaymış.']]) },
      { sor: { soru: ['goko', 'Üç küp sağlam. Taşıyabilirim.'], secenekler: [
        { metin: mete ? 'Senin sokağına, Mete. Üç ocağa.' : 'Mete\'nin sokağına. Üç ocağa.', secim: ['kupler', 'ver', 'Batık ambardaki tahılı Mete\'nin sokağına yolladın.'], fn: () => { D.d.state.koy.yag = (D.d.state.koy.yag || 0) + HIKAYE_AYAR.gorev3.kuplerYag; D.d.state.koy.ekmek = (D.d.state.koy.ekmek || 0) + 3; this.rupt('mete', HIKAYE_AYAR.gorev3.mete.ver, 'kupler'); this.bag('mete', HIKAYE_AYAR.gorev3.bag); }, satirlar: this.suz([['mete', 'Kimin gönderdiğini söylemeyeceğim. Sadece... teşekkür ederim, kanka.'], ...(mete ? [] : [['not', 'Kimse cevap vermedi. Küpleri kamyonete yükledin. Adresi biliyordun.']])]) },
        { metin: 'Mührüyle kalsın. Bütün vadi görsün bunu.', secim: ['kupler', 'sakla', 'Uzun Kış\'ın mühürlü tahılını kanıt diye sakladın.'], fn: () => this.rupt('mete', HIKAYE_AYAR.gorev3.mete.sakla, 'kupler'), satirlar: this.suz([['mete', 'Görsünler. Ama bu gece üç çocuk daha aç yatacak. Onu da yaz kenara.'], ['esref', 'Tarihli, mühürlü, bozulmamış. Bundan iyi kanıt olmaz.']]) },
        { metin: 'Tarikat iyi fiyat verir.', secim: ['kupler', 'tarikat', 'Uzun Kış\'ın tahılını Tarikat\'a sattın.'], fn: () => { D.d.state.koy.ekmek = (D.d.state.koy.ekmek || 0) + 1; Itibar.degis('tarikat', 8); this.rupt('mete', HIKAYE_AYAR.gorev3.mete.tarikat, 'kupler'); }, satirlar: this.suz([['not', 'Mumcu küpleri saydı, yirmi akçe bıraktı. "Işık bu ekmeği kutsar."'], ['mete', 'Dedemin buğdayını onların sofrasında yiyeceğiz yani.']]) },
      ] } }]);
  },
  cingirak(D) {
    Anlati.olay('cingirak_bulundu'); const L = [['not', 'Saray çantası. İçinde bir hizmetkâr listesi ve küçük, teneke bir çıngırak; sapına bir bebeğin dişleri geçmiş.'], ['not', 'Listede: "Ece, 14. Mutfaktan alındı. Kontes Hazretleri\'nin okuyucusu. Geceleri."']];
    if (!this.var_('eftu')) { Anlati.secim('cingirak', 'hepsi', 'Ece\'nin çıngırağını buldun; verecek kimse yoktu.'); D.soyle([...L, ['not', 'Çıngırağı cebine koydun. Yürüdükçe ses çıkarıyor.']]); return; }
    Sahne.baslat([{ soyle: [...L, ['eftu', 'Göko? Buldun mu? Sesin... Sallama onu. Ne olur sallama.'], ['eftu', '...Sallasana bir kez.'], ['not', 'Salladın. Telsizin öbür ucunda hiç ses yok.']] }, { sor: { soru: ['goko', 'Kontes Ece\'yi yanına almış. Eftu bunu bilmiyor.'], secenekler: [
      { metin: 'Hepsini söyle. Listeyi de.', secim: ['cingirak', 'hepsi', 'Eftu\'ya Ece\'nin Kontes\'in yanında olduğunu söyledin.'], fn: () => { this.rupt('eftu', HIKAYE_AYAR.gorev3.eftu.hepsi, 'cingirak'); this.bag('eftu', HIKAYE_AYAR.gorev3.bag); Anlati.olay('ece_kontes_bilir'); }, satirlar: [['eftu', 'Kitap mı okuyor? Okumayı kim öğretmiş?'], ['eftu', 'Mutfakta olsa kaçırırdım. Kontes\'in odasından kaçırılmaz.'], ['eftu', '...İyi ki söyledin. Yanlış kapıyı kırmayacağım.']] },
      { metin: 'Yalnız çıngırağı ver. Gerisi onu yakar.', secim: ['cingirak', 'yalniz', 'Eftu\'dan Ece\'nin yerini sakladın.'], fn: () => { this.rupt('eftu', HIKAYE_AYAR.gorev3.eftu.yalniz, 'cingirak'); Dunya.d.state.bagcik = true; }, satirlar: [['eftu', 'Başka bir şey var mıydı?'], ['goko', 'Yok.'], ['eftu', 'Göko. Sen yalan söylerken uzun konuşursun. Bu kısaydı. İnanayım mı?']] },
    ] } }]);
  },
  fuar(D, id) {
    if (!D.fenerYanik) { D.soyle([['not', 'Eşref\'in kurşun kalemle çizdiği küçük bir artı. Ölçüm için fener yanmalı (A).']]); return true; }
    Anlati.olay(id); Sound.sfx('secret'); const n = ['fuar_1', 'fuar_2', 'fuar_3'].filter(x => Anlati.oldu(x)).length;
    D.soyle([['not', `İbre titredi, sonra hiç oynamadı. Aynı sayı. Hep aynı sayı. Ölçüm ${n}/3.`]], () => { if (n === 3 && !Anlati.oldu('fuar_tamam')) this.fuarKarar(D); }); D.kaydet(); return true;
  },
  fuarKarar(D) {
    Anlati.olay('fuar_tamam'); const k = Anlati.kosul('secim:p2_esref_olcum=sor');
    Sahne.baslat([{ telsiz: this.suz([['esref', 'Üçü de aynı mı? Virgülden sonrası da mı?'], ['goko', 'Aynı.'], ['esref', 'Sis tek bir ayardan basılıyor. Makinenin ayarından. Fuar gecesi değiştirilen ayar.'], ...(k ? [['esref', 'Sana mağarada söylemiştim. Şimdi elimde sayısı var. Sayı insanı daha çok utandırıyormuş.']] : [['esref', 'Göko... O gece kapağı ben açtım. Kıskandım. Bir diş çevirdim. Bir diş.']])]) },
      { sor: { soru: ['esref', 'Tutanağa bir ad gerekiyor. Ölçümü yapan, ayarı değiştiren. Ne yazayım?'], secenekler: [
        { metin: 'Kendi adını. İkisinin de altına.', secim: ['fuar', 'yaz', 'Eşref\'e ölçümün ve suçunun altına kendi adını yazdırdın.'], fn: () => { this.rupt('esref', HIKAYE_AYAR.gorev3.esref.yaz, 'fuar'); this.bag('esref', HIKAYE_AYAR.gorev3.bag); }, satirlar: this.suz([['esref', '...Eşref. Tek "ş" ile.'], ['esref', 'Adımın bir yerde yazılmasını hep istemiştim. Böyle değil. Ama olsun. Doğrusu bu.']]) },
        { metin: 'İsim yazma. Sayılar yeter.', secim: ['fuar', 'isimsiz', 'Eşref\'in adını ölçümden sakladın.'], fn: () => this.rupt('esref', HIKAYE_AYAR.gorev3.esref.isimsiz, 'fuar'), satirlar: this.suz([['esref', 'Teorik olarak eksik bir tutanak. Teşekkür ederim.'], ['esref', 'Bir şey yapacağım senin için. Huzmenin merceğini biliyorum. Gerekince söyle.']]) },
        { metin: 'Saray\'ın kâtibi bu sayıya iyi öder.', secim: ['fuar', 'sat', 'Fuar ölçümünü Saray\'ın kâtibine sattın.'], fn: () => { this.rupt('esref', HIKAYE_AYAR.gorev3.esref.sat, 'fuar'); this.bag('esref', -10); Itibar.degis('saray', 6); Anlati.olay('esref_ele_verildi'); }, satirlar: this.suz([['esref', 'Ödesinler. Ben de bir gün Kule\'ye gidersem kapıda adımı bilirler.'], ['not', 'Eşref bunu gülmeden söyledi.']]) },
      ] } }]);
  },
  sonNobet(D) {
    Sahne.baslat([{ soyle: [['not', 'Taşların arkasını tek tek okudun. Yirmi dokuzuncusu yeni: DOĞAN. On iki yıl önceki tarih. Harfler küçük ve düzgün; Gece\'nin eli.'], ['goko', 'Seni de onlardan saymış, baba.']] }, { sor: { soru: ['goko', 'Fener hâlâ yanıyor.'], secenekler: [
      { metin: 'Adlarını oku. Hepsini.', secim: ['son_nobet', 'oku', 'Burun Ucu\'nda Bekçilerin adlarını okudun.'], fn: () => Itibar.degis('bekciler', 8), satirlar: [['not', 'Okudun. Her adda alev bir parmak yükseldi. Sonuncusunda sesin çatladı: Doğan.'], ['not', 'Deniz cevap vermedi. Ama geri de çekilmedi.']] },
      { metin: 'Söndür. Nöbet bitti, uyusunlar.', secim: ['son_nobet', 'sondur', 'Burun Ucu\'ndaki nöbet fenerini söndürdün.'], fn: () => Itibar.degis('meclis', 4), satirlar: [['not', 'Fitili parmağınla kıstın. Karanlık bir battaniye gibi indi taşların üstüne.'], ['goko', 'Sabah oldu. Gidebilirsiniz.']] },
    ] } }]);
  },
  /* görev sonuçlarının dünyadaki izi (dekor: [tür, x, y, koşul]) */
  izCiz(D, g, tip, x, y, a) {
    if (!['p3lamba', 'p3kurek', 'p3baca', 'p3cingirak', 'p3tutanak', 'p3kup', 'p3defter'].includes(tip)) return false; if (a && !Anlati.kosul(a)) return true; const t = D.t;
    if (tip === 'p3lamba') { g.fillStyle = PAL.pas[2]; g.fillRect(x, y - 2, 7, 2); g.fillRect(x + 1, y - 9, 5, 1); g.fillStyle = PAL.kehribar[t % 13 < 7 ? 4 : 3]; g.fillRect(x + 2, y - 8, 3, 6); }                    // Ömer'in lambası
    else if (tip === 'p3kurek') { g.fillStyle = PAL.kabuk[4]; g.fillRect(x - 8, y - 2, 12, 1); g.fillRect(x + 6, y - 3, 9, 1); g.fillStyle = PAL.kabuk[3]; g.fillRect(x + 13, y - 5, 6, 4); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 4, y - 3, 1, 2); }     // kırılmış kürekler
    else if (tip === 'p3baca') { g.fillStyle = PAL.tas[0]; g.fillRect(x, y - 78, 6, 10); g.fillStyle = PAL.sis[3]; for (let i = 0; i < 9; i++) { const k = (t * 0.3 + i * 7) % 60; g.globalAlpha = 0.5 * (1 - k / 60); g.fillRect(Math.round(x + 2 + Math.sin(k / 9 + i) * 3), Math.round(y - 80 - k), 3, 2); } g.globalAlpha = 1; }   // tüten baca
    else if (tip === 'p3cingirak') { const s = Math.round(Math.sin(t / 26) * 2); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 3, y - 24, 1, 8); g.fillStyle = PAL.tas[1]; g.fillRect(x + 1 + s, y - 16, 5, 5); g.fillStyle = PAL.kehribar[3]; g.fillRect(x + 3 + s, y - 12, 1, 2); }
    else if (tip === 'p3tutanak') { g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 2, y - 30, 20, 18); g.fillRect(x + 7, y - 12, 2, 12); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 1, y - 27, 9, 12); g.fillStyle = PAL.tas[0]; for (let i = 0; i < 4; i++) g.fillRect(x + 2, y - 25 + i * 2, 7, 1); g.fillStyle = PAL.tehlike[1]; g.fillRect(x + 2, y - 17, 5, 1); }
    else if (tip === 'p3kup') { g.fillStyle = PAL.pas[1]; g.fillRect(x + 1, y - 13, 9, 13); g.fillRect(x + 3, y - 15, 5, 2); g.fillStyle = PAL.pas[2]; g.fillRect(x + 2, y - 12, 2, 10); }
    return true;
  },
  adim(D) {
    if (D.d.state.bagcik && D.p.kim === 'goko' && D.p.kacBekle > HIKAYE_AYAR.gorev3.bagcikBekleme) D.p.kacBekle = HIKAYE_AYAR.gorev3.bagcikBekleme;       // Eftu'nun bağcığı: kaçış daha çabuk hazır
  },
};
const ek3 = (id, olay, istem, fn, kosul) => { GorevEk.EK[id] = { istem: D => Anlati.oldu(olay) || kosul && !kosul(D) ? null : typeof istem === 'function' ? istem(D) : istem, etkiles: D => { if (Anlati.oldu(olay) || kosul && !kosul(D)) return true; const r = fn(D); D.kaydet(); return r !== false; } }; };
ek3('saray_cantasi', 'cingirak_bulundu', 'Saray çantası', D => FenerGorev.cingirak(D)); ek3('gevsek_tas', 'omer_lambasi', 'gevşek taş', D => FenerGorev.omer(D), () => Anlati.oldu('gece_anlatti'));
ek3('harun_ipi', 'harun_ipi', 'dalgıç ipi', D => FenerGorev.harun(D)); ek3('kupler', 'kup_bulundu', 'mühürlü küpler', D => FenerGorev.kupler(D));
for (const i of [1, 2, 3]) ek3('fuar_' + i, 'fuar_' + i, D => D.fenerYanik ? 'ölç' : 'işaret (fener gerekir)', D => FenerGorev.fuar(D, 'fuar_' + i), () => Anlati.oldu('fuar_istek'));
KISI_VERI.kayikci.eylemler.push({ metin: 'Harun\'u soracağım.', kosul: ['olay:harun_ipi', '!olay:secim:kayikci_yuk'], fn: D => FenerGorev.kayikciKarar(D) },
  { metin: 'Beni Burun Ucu\'na götür.', kosul: ['olay:kayikci_yolculuk'], fn: D => { const R = D.odalar.fener_burun; D.solma = 40; D.yerlestir(R, 30 * TS, 13 * TS - 30); D.odayaGir(R); D.soyle([['kayikci', 'Yirmi sekiz, yirmi dokuz, otuz. Geldik.']]); } });

/* dünyadaki izler */
ORMAN.odalar.fener_burun.dekor.push(['p3lamba', 11, 12, 'secim:omer_lamba=mezar']); ORMAN.odalar.fener_tepe.dekor.push(['p3lamba', 8, 10, 'secim:omer_lamba=gece']);
ORMAN.odalar.fener_iskele.dekor.push(['p3kurek', 31, 9, 'secim:kayikci_yuk=soyle'], ['p3cingirak', 13, 12, 'secim:cingirak=hepsi']);
ORMAN.odalar.koy_sokak.dekor.push(['p3baca', 9, 10, 'secim:kupler=ver'], ['p3baca', 20, 10, 'secim:kupler=ver'], ['p3baca', 31, 10, 'secim:kupler=ver']);
ORMAN.odalar.koy_meydan.dekor.push(['p3tutanak', 29, 10, 'secim:fuar=yaz'], ['p3kup', 21, 10, 'secim:kupler=sakla']);
/* ---------------- önceki kararların buradaki izleri: odaya ilk girişte, yaşandıysa (oda başına sırayla biri) ---------------- */
const FENER_KANCA = [
  { oda: 'fener_yol', kosul: ['secim:kerim=birak'], satirlar: [['not', 'Yol taşına bir çizme teki bırakılmış, yanına bıçakla kazınmış bir ad: PITIRCIK. Altında: "Söyledim. Herkese. K."']], sonuc: 'Bıraktığın Kerim Pıtırcık\'ın adını yol boyunca taşlara kazımış.' },
  { oda: 'fener_yol', kosul: ['secim:kerim=oldur'], satirlar: [['not', 'Yol taşının dibinde boş bir miğfer. İçine birisi yağmur suyu için bir kap koymuş. Kerim\'in miğferi; köyden buraya kadar gelmiş.']], sonuc: 'Kerim\'in miğferi yol taşının dibinde.' },
  { oda: 'fener_yol', kosul: ['secim:kerim=duman'], satirlar: [['mert', 'Kerim denen adam Meclis\'te konuştu. Yarım saat. Sonra kustu. Kamyonetle getirirken anlattılar.']], sonuc: 'Kerim Meclis\'in önünde tanıklık etti.' },
  { oda: 'fener_kayalik', kosul: ['secim:halil=kac'], satirlar: [['not', 'Direğe bağlı bir bez, Saray kumaşından: "Yamaçta nöbet yok. Ben kaldırttım, son işim buydu. Halil."']], sonuc: 'Kaçan Halil, Saray\'ın yamaç nöbetini son emriyle kaldırtmış.', olay: 'halil_yamac' },
  { oda: 'fener_kayalik', kosul: ['secim:halil=kal'], satirlar: [['not', 'Direğin dibinde katlanmış bir çizelge, garnizon mührüyle: "Kulübeye iki iz sürücü yollandı. Kızı arıyorlar, seni değil. H."']], sonuc: 'Garnizonda kalan Halil, iz sürücüleri haber verdi.', olay: 'halil_uyari' },
  { oda: 'fener_iskele', kosul: ['olay:sabri_kurtuldu'], satirlar: [['not', 'Kapının menteşesinde taze bir perçin; tanıdık bir çekicin izi. Sabri buraya kadar gelmiş. Yanına bir şişe yağ bırakmış: "Ödeştik demiyorum."']], fn: () => { Anlati.h.yagSise++; }, sonuc: 'Kurtardığın Sabri iskeleye bir şişe yağ bıraktı.' },
  { oda: 'fener_iskele', kosul: ['olay:yalniz_bulundu'], satirlar: () => [['not', `Kayığın kıçında bir posta torbası. ${Anlati.oldu('pitircik_oldu_kavusur') ? 'Rıfat' : 'Kâmil Usta'} yazmış: "Kerim'den sonra yürüyebiliyorum. Mektup taşıyorum yine. Sana bir şey yok bu hafta; iyi bir şey bu."`]], sonuc: 'Dehlizden çıkardığın adam yeniden mektup taşıyor.' },
  { oda: 'fener_kule_dip', kosul: ['kanit:g_mektubu'], satirlar: [['not', 'Kulenin kapısına bir mandalla tutturulmuş boş bir zarf: Pıtırcık\'ın çantasındaki zarfın eşi. Birisi mektubun yerine ulaştığını biliyor.']], sonuc: 'Gece, mektubunun sana ulaştığını biliyordu.' },
  { oda: 'fener_kule_dip', kosul: ['secim:parca_p2_karar=bekciler'], satirlar: [['not', 'Eşikte ıslak bir kutu: kuyudan yolladığın kutu. Boş. İçine bir çizgi çizilmiş; "aldım" demek.']], sonuc: 'Bekçilere yolladığın parça kuleye ulaştı.' },
  { oda: 'fener_kule_dip', kosul: ['secim:parca_p2_karar=saray'], satirlar: [['not', 'Kulenin duvarına kömürle yazılmış: "Birini onlara verdin. Işığın kısaldığını buradan gördüm."']], sonuc: 'Saray\'a verdiğin parça fenerin ışığını kısalttı.' },
  { oda: 'fener_kule_dip', kosul: ['secim:parca_p2_karar=tut'], satirlar: [['not', 'Göğsündeki yıldız kulenin yanında hızlandı. Yukarıdaki huzme bir an durdu, sana döndü, sonra yoluna devam etti.']], sonuc: 'Taşıdığın parça fenerin huzmesini kendine çekti.' },
  { oda: 'fener_burun', kosul: ['olay:mezar_otuz'], satirlar: [['not', 'Mağaradaki çukurda otuz eşya, burada otuz taş. Taşların altı boş. Şimdi ikisini de gören tek kişi sensin.']], sonuc: 'Toplu mezarla burundaki boş taşları birleştirdin.' },
  { oda: 'batik_giris', kosul: ['secim:kenan=bagisla'], satirlar: [['not', 'Suya mumlu kâğıda sarılı bir çizim inmiş, akıntıyla: kasklı bir adam, bir kadın, bir kız. Bu kez üçü de gülüyor. Merve artık kuyuya atmıyor; denize atıyor.']], sonuc: 'Merve\'nin çizimleri artık denize gidiyor: üçü yan yana.' },
];
const FenerKanca = {
  odayaGir(D, oda) {
    if (!oda.fener || D.kisa || Sahne.aktif) return;
    for (const [i, K] of FENER_KANCA.entries()) { if (K.oda !== oda.id || Anlati.oldu('kanca3_' + i) || !Anlati.kosul(K.kosul)) continue;
      Anlati.olay('kanca3_' + i); if (K.olay) Anlati.olay(K.olay); if (K.fn) K.fn(); if (K.sonuc) Karar.sonucEkle('kanca3_' + i, K.sonuc, 'perde'); D.soyle(typeof K.satirlar === 'function' ? K.satirlar() : K.satirlar); D.kaydet(); return; }
  },
};
