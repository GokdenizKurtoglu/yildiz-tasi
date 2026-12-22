'use strict';
/* Yıldız Taşı: kararların ağırlığı (derinlik turu 6). Her önemli seçim üç yerde karşılık bulur:
     1) hemen sahnede (seçeneğin kendi satırları; mevcut),
     2) aynı bölgede: seçimden sonra belirli bir odaya ilk girişte dünya değişmiş olur (satırlar + olay + Defter'e "sonuç"),
     3) sonraki perdede: bayrak kaydedilir; 2. perde (Yankı Mağaraları) içeriği Karar.perde(anahtar) ile yaşatır ve Defter'e yazar.
   Anahtarlar olay adlarıdır ('secim:id=deger' de bir olaydır). Doğru cevap yok: her sonuç bir şey kazandırır, bir şey kaybettirir.
   Süreli karar: Secenek.ac({ sure, sus }) — süre dolarsa 'sus' uygulanır (susmak da bir cevap). Ayarlar > Süreli kararlar kapalıysa süre yok.
   Sözler: verilen sözler Defter > Seçimler'in başında (açık / tutuldu / bozuldu); tutulan ve bozulan söz de bir sonuç olarak karşına çıkar.
   Sayılar HIKAYE_AYAR.karar'da. */
HIKAYE_AYAR.karar = { sure: 600, sureKisa: 420, eftuAyniGece: 45, merveGuvenBitir: -20 };

const KARAR_SONUC = {
  /* Pıtırcık'ın ölümü: Göko'nun kararı (T-4: etkiler ağırlaştı) */
  'secim:pitircik_hesap=intikam': {
    bolge: { oda: 'koy_meydan', olay: 'saray_cezasi', sonuc: 'Saray köyü cezalandırdı: Demirci Sabri Mağara garnizonuna götürüldü. Bekçiler katilin izini verdi: Kerim, Duman\'ın yaveri.',
      satirlar: [['not', 'Meydanda Saray\'ın atları. Muhafızlar Demirci Sabri\'nin ellerini bağlayıp arabaya bindiriyor.'],
        ['muhafiz', 'Kont\'un adamlarına yemin eden köyün bedeli ödenir. Biri yemin etmiş; bedeli bu.'],
        ['melisa', 'Mağara garnizonuna götürüyorlar. Sabri\'nin üç çocuğu var, Göko.'],
        ['not', 'Kalabalığın içinden bir el sana katlanmış bir kâğıt uzattı. Dört köşeli yıldız: "Çizmelinin adı Kerim. Duman\'ın yaveri. İzi kuyunun dibine iniyor. G."']],
      ek: ['cizmeli_adi', 'sabri_goturuldu'] },
    perde: { bayrak: 'intikam_yemini', sonuc: 'Duman yargısında yeminini yüzüne vurdu: "Sen de benim gibi yemin ettin."' } },
  'secim:pitircik_hesap=sessiz': {
    bolge: { oda: 'koy_meydan', olay: 'kerim_serbest', sonuc: 'Sustun; köy korundu ama katil serbest. Biri onun peşine yalnız indi.',
      satirlar: () => [['not', 'Köy sessiz. Saray\'dan kimse gelmedi; meydanda yalnız Pıtırcık\'ın taşı için toplanan çakıllar.'],
        ['kova', 'Susmak köyü bu gece korudu. Ama o çizmeli bir gün yine gelir.'],
        Anlati.oldu('pitircik_oldu_kavusur') ? ['not', 'Kuzenlerden Rıfat çantayı omzundan indirmedi. Sabah yoktu; kuyunun kapağı aralıktı.']
          : ['not', 'Posta Ustası Kâmil\'in kapısı sabah açıktı. Yaşlı adam bastonunu alıp kuyuya inmiş.']],
      ek: ['yalniz_intikam'] },
    perde: { bayrak: 'yalniz_intikam_bulundu', sonuc: 'Yalnız inen, mağarada Kerim\'in önünde buldu kendini.' } },
  /* orman parçası (Öncü Selim) */
  'secim:orman_parcasi=birak': { bolge: { oda: 'kayin_dibi', sonuc: 'Tarikat orman parçasını kuzeye götürdü; Kayın Dibi\'nde mumları yanıyor.',
    satirlar: [['not', 'Öncü Selim gitmiş. Yerinde on iki mum; biri senin için yakılmış, yanına adın kazınmış.']] }, perde: { bayrak: 'tarikat_parca', sonuc: 'Tarikat\'ın parçası Mağara\'da Nur Ana\'nın mumcularıyla geldi.' } },
  'secim:orman_parcasi=zorla': { bolge: { oda: 'kayin_dibi', sonuc: 'Parçayı zorla aldın; Tarikat öncülerinin yolu sana kapandı.', olay: 'tarikat_kin',
    satirlar: [['not', 'Kayın Dibi\'nin mumları devrilmiş. Köklere kazınmış tek söz: "Işığı çalan karanlıkta kalır."']] }, perde: { bayrak: 'tarikat_dusman', sonuc: 'Mağara\'daki mumcular seni tanıdı.' } },
  /* Ninni Ana */
  'secim:ninni=bitir': { bolge: { oda: 'koy_bahce', olay: 'merve_ninni_gordu', sonuc: 'Merve Ninni Ana\'nın nasıl öldüğünü gördü. Sana bakmıyor.',
    satirlar: [['not', 'Merve bahçede bir şey çiziyor: beşiğin yanında yatan, yüzü olmayan bir kadın. Kâğıdı sana göstermeden katladı.'], ['melisa', 'Geceleri uyanıyor. Neden diye sorma.']] },
    perde: { bayrak: 'merve_kirgin', sonuc: 'Merve\'nin haritasında Mağara\'nın bir köşesi boş kaldı.' } },
  'secim:ninni=uyut': { bolge: { oda: 'koy_bahce', sonuc: 'Merve ninniyi öğrendi; geceleri sisliler kapıya kadar gelip dinliyor.',
    satirlar: [['merve', 'Ninniyi sen de biliyorsun. Ben de biliyorum artık.'], ['not', 'Merve dördüncü dizeyi mırıldanıyor. Hiç duymamış olması gerek.']] },
    perde: { bayrak: 'ninni_yardim', sonuc: 'Ninni, Mağara\'nın yarasalarını bir kez uyuttu.' } },
  'secim:ninni=hatirlat': { bolge: { oda: 'koy_sokak', sonuc: 'Gülsüm köyün kapısında bekliyor; Saray\'ın adını ağzına almadan.',
    satirlar: [['not', 'Köy Yolu\'nun başında yaşlı bir kadın: Gülsüm. İçeri girmiyor. Seni görünce başını eğdi, bir şey söylemedi.']] },
    perde: { bayrak: 'gulsum_tanik', sonuc: 'Gülsüm Duman\'ın yargısında tanık oldu.' } },
  'secim:ninni=teslim': { bolge: { oda: 'koy_meydan', sonuc: 'Tarikat\'ın ekmek arabası her sabah meydanda; köylülerin yarısı mum taşıyor.',
    satirlar: [['not', 'Meydanda Tarikat\'ın ekmek arabası. Kuyruktakilerin elinde birer mum. Kimse kimin mumu olduğunu sormuyor.']] },
    perde: { bayrak: 'tarikat_guclu', sonuc: 'Tarikat Mağara\'nın girişini de tuttu.' } },
  /* Eftu'nun sandığı */
  'secim:eftu_sandik=yuzles': { bolge: { oda: 'sisli_koru', sonuc: 'Eftu yüzleştikten sonra telsizde bir daha paketten söz etmedi.',
    satirlar: [['eftu', 'Göko. O paket... Sana söylediğimden fazlası yok. Şimdilik.']] }, perde: { bayrak: 'eftu_yuzlesti', sonuc: 'Eftu Mağara\'da paketin ambalajını tanıdı ve sana söyledi.' } },
  'secim:eftu_sandik=inan': { bolge: { oda: 'sisli_koru', sonuc: 'Eftu\'ya inandın. Eftu telsizde daha sık konuşuyor; paketten hiç söz etmiyor.',
    satirlar: [['eftu', 'Göko. Teşekkür ederim. Dün için.']] }, perde: { bayrak: 'eftu_inanildi', sonuc: 'Eftu Mağara\'da paketin ambalajını tanıdı ve sustu.' } },
  'secim:eftu_sandik=sustun': { bolge: { oda: 'sisli_koru', sonuc: 'Eftu\'ya bir şey sormadın. Sormaman da bir cevaptı.',
    satirlar: [['eftu', 'Sormadın. Bunu unutmayacağım. Hangi yöne olduğunu bilmiyorum daha.']] } },
  /* merhamet ve acımasızlık */
  'silah_mizrak': { bolge: { oda: 'koru_derin', sonuc: 'Bıraktığın muhafız nöbet ateşini söndürüp gitmiş; Koru Derinliği bu gece karanlık.',
    satirlar: [['not', 'Nöbet ateşi söndürülmüş. Yanına bir not bırakılmış: "Kâtibe söylemedim. Sen de söyleme."']] }, perde: { bayrak: 'muhafiz_borcu', sonuc: 'Bıraktığın muhafız Mağara garnizonunda sana bir kapı açtı.' } },
  'silah_kapandi_mizrak': { bolge: { oda: 'koru_derin', sonuc: 'Teslim olan muhafızı öldürdün. Saray kâtibinin defterine adın yazıldı.',
    satirlar: [['not', 'Muhafızın kayıt defterine yeni bir satır eklenmiş, taze mürekkeple: "Pervane palalı bir genç. Teslim olanı da kesti."']] }, perde: { bayrak: 'saray_aranan', sonuc: 'Mağara garnizonunda yüzün tanındı.' } },
  'ayi_bagislandi': { bolge: { oda: 'koy_sokak', sonuc: 'Ayıcı Rıza köye döndü; boş bir evin penceresi yandı.',
    satirlar: [['not', 'Köy Yolu\'nda yıllardır boş duran evin penceresi yanıyor. Kapının önünde paslı bir çan.']] } },
  'ayi_olduruldu': { bolge: { oda: 'kamp', sonuc: 'Oduncular ayının çanını kampa asmış; Rıza\'yı kimse hatırlamıyor.',
    satirlar: [['not', 'Kampın direğine paslı bir çan asılmış. Rüzgârda çalıyor. Kimin olduğunu soran yok.']] } },
  /* sözler: tutulan ve bozulan da karşına çıkar */
  'ninni_soz_bozuldu': { bolge: { oda: 'kayin_dibi', sonuc: 'Tarikat\'a verdiğin sözü bozdun; Kayın Dibi\'nde hatırlatıyorlar.',
    satirlar: [['not', 'Köklere bir mum dikilmiş, yanında kazınmış iki kelime: "Söz vermiştin."']] }, perde: { bayrak: 'soz_bozan', sonuc: 'Nur Ana sözünü bozanı unutmadı.' } },
  'mete_soz_tutuldu': { bolge: { oda: 'koy_meydan', sonuc: 'Mete\'ye verdiğin yağ sözünü tuttun; köyde Mete\'nin anneannesinin penceresi yanıyor.',
    satirlar: [['not', 'Meydanın köşesindeki evin penceresinde bir kandil. Kapıda Mete\'nin anneannesinin atkısı asılı.']] } },
  'pitircik_oldu': { bolge: { oda: 'koy_bahce', sonuc: 'Pıtırcık\'a "Beraber" demiştin. Melisa hatırlatıyor.', kosul: ['olay:pitircik_soz'],
    satirlar: [['melisa', 'Kapıma beraber geleceğinizi söylemiş. Kuzenlerine öyle anlatmış.'], ['goko', 'Geç kaldım.'], ['melisa', 'Söz verdiğin herkese geç kalma, Göko.']] } },
};
/* sözler: verildi → açık; tutuldu ya da bozuldu olayıyla kapanır */
const SOZLER = {
  pitircik_beraber: { ad: 'Pıtırcık\'a: "Melisa\'nın kapısına beraber."', verildi: 'pitircik_soz', bozuldu: 'pitircik_oldu' },
  pitircik_yarim: { ad: 'Pıtırcık\'a: mektubun öbür yarısını bulacağım.', verildi: 'pitircik_oldu_yarim', tutuldu: 'mektup_yarisi_bulundu' },
  ninni_tarikat: { ad: 'Öncü Selim\'e: "Ninni Ana\'yı size bırakırım."', verildi: 'ninni_soz', tutuldu: 'secim:ninni=teslim', bozuldu: 'ninni_soz_bozuldu' },
  mete_yag: { ad: 'Mete\'ye: köye yağ götüreceğim.', verildi: 'secim:mete_soz=soz', tutuldu: 'mete_soz_tutuldu' },
  goko_susan: { ad: 'Arkadaşlarına: "Susan olursa gelip bulurum."', verildi: 'goko_susan_soz', tutuldu: 'susan_bulundu' },
};
const Karar = {
  /* odaya girişte: yaşanmış bir kararın bölgedeki sonucu (bir kez) */
  odaGir(D, oda) {
    if (D.kisa || Sahne.aktif) return;
    for (const [k, K] of Object.entries(KARAR_SONUC)) {
      const B = K.bolge; if (!B || B.oda !== oda.id || !Anlati.oldu(k) || Anlati.oldu('sonuc_bolge_' + k)) continue;
      if (B.kosul && !Anlati.kosul(B.kosul)) continue;
      Anlati.olay('sonuc_bolge_' + k);
      if (B.olay) Anlati.olay(B.olay); for (const o of B.ek || []) Anlati.olay(o);
      this.sonucEkle(k, B.sonuc, 'bolge');
      const L = typeof B.satirlar === 'function' ? B.satirlar() : B.satirlar;
      if (L && L.length) D.soyle(L);
      D.kaydet(); return;                                          // odaya bir sonuç yeter; öbürü bir sonraki girişte
    }
  },
  /* sonraki perde: Mağara içeriği çağırır */
  perde(k) { const K = KARAR_SONUC[k]; if (!K || !K.perde || !Anlati.oldu(k) || Anlati.oldu('sonuc_perde_' + k)) return false; Anlati.olay('sonuc_perde_' + k); Anlati.olay(K.perde.bayrak); this.sonucEkle(k, K.perde.sonuc, 'perde'); return true; },
  sonucEkle(k, metin, tur) { const h = Anlati.h; h.sonuclar = h.sonuclar || []; if (metin) h.sonuclar.push({ k, metin, tur, p: h.perde, s: h.sira }); },
  /* Defter > Seçimler: sözler, sonra her seçim ve altında yaşanan sonuçları */
  defterSatirlari() {
    const h = Anlati.h, L = [], S = Object.values(SOZLER).filter(z => Anlati.oldu(z.verildi));
    if (S.length) { L.push(['Sözler', 'baslik']); for (const z of S) { const d = z.tutuldu && Anlati.oldu(z.tutuldu) ? 'tutuldu' : z.bozuldu && Anlati.oldu(z.bozuldu) ? 'bozuldu' : 'açık';
      L.push([`${d === 'tutuldu' ? '✓' : d === 'bozuldu' ? '✗' : '·'} ${z.ad} · ${d}`, d === 'tutuldu' ? 'tamam' : d === 'bozuldu' ? 'vurgu' : 'normal']); } L.push(['Kararlar', 'baslik']); }
    const sonuclar = h.sonuclar || [];
    for (const s of [...h.secim].reverse()) { if (!s.ozet) continue; L.push([`${s.p}. perde · ${s.ozet}`, 'normal']);
      for (const x of sonuclar.filter(x => x.k === 'secim:' + s.id + '=' + s.deger)) L.push([`   → ${x.metin}`, 'soluk']); }
    const secimsiz = sonuclar.filter(x => !x.k.startsWith('secim:'));
    if (secimsiz.length) { L.push(['Yaptıklarının izi', 'baslik']); for (const x of secimsiz) L.push([`→ ${x.metin}`, 'soluk']); }
    return L;
  },
};

/* süreli kararlar ve T-5 (Eftu'nun "Aynı gece."i güvene bağlı) */
{
  const O = ORMAN.dilim.olum.karar;
  O.sure = HIKAYE_AYAR.karar.sure;
  O.sus = { secim: ['pitircik_hesap', 'sessiz', 'Pıtırcık\'ın ölümüne sustun; yasını tuttun.'], satirlar: [['not', 'Bir şey söylemedin. Melisa elini tuttu.'], ['melisa', 'Onu kuzenlerinin yanına gömeriz. Adını taşa yazarız.']] };
  const E = HIKAYE_VERI.tepki.find(x => x.id === 'kamp_eftu');
  if (E && E.sor) { E.sor.sure = HIKAYE_AYAR.karar.sureKisa; E.sor.sus = { secim: ['eftu_sandik', 'sustun', 'Eftu\'ya bir şey sormadın.'], satirlar: [['eftu', 'Sormuyorsun.'], ['eftu', 'Peki.']] }; }
  const T = HIKAYE_VERI.tepki.find(x => x.id === 'pitircik_eftu');
  if (T) {
    T.grup = 'pitircik_eftu'; T.kosul = [...(T.kosul || []), 'iliski:bag:eftu-goko.guven>=' + HIKAYE_AYAR.karar.eftuAyniGece];
    HIKAYE_VERI.tepki.push({ id: 'pitircik_eftu_sus', kanal: 'telsiz', tetik: T.tetik, gerek: T.gerek, kosul: ['ekip:eftu', 'iliski:bag:eftu-goko.guven<' + HIKAYE_AYAR.karar.eftuAyniGece], oncelik: 2, grup: 'pitircik_eftu',
      satirlar: [['eftu', 'Mete söyledi. Posta çırağı.'], ['eftu', 'Zarfı kim vermiş ona?'], ['goko', 'Pelerinli biri. Şenlikten önceki gece.'], ['not', 'Telsizde uzun bir cızırtı. Eftu bir şey söylemedi.']] });
  }
  HIKAYE_VERI.etki['secim:eftu_sandik=sustun'] = { rupt: { eftu: 3 } };
  HIKAYE_VERI.etki['secim:ninni=bitir'] = Object.assign(HIKAYE_VERI.etki['secim:ninni=bitir'] || {}, { iliski: Object.assign((HIKAYE_VERI.etki['secim:ninni=bitir'] || {}).iliski || {}, { merve: { guven: HIKAYE_AYAR.karar.merveGuvenBitir } }) });
}
