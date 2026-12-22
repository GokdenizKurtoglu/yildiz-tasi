'use strict';
/* Yıldız Taşı: 2. perdede arkadaşlar (sağlamlaştırma 4a). Her arkadaşla en az iki kamp konuşması (mağaranın kayıt fenerlerinde) ve olaylara bağlı telsiz.
   Önceki cevaplar ve kararlar konuşmayı değiştirir (gerek alanı); seçimler güveni ve kırılmayı oynatır (etki). Ton: kısa, ciddi, şaka yok.
   Kamp odaları: Kuyu Dibi, Madenci Kampı, Tosun'un Eşiği, Paslı Köprü, Duman'ın Avlusu. Aynı odada sırayla (öncelik), söylenen bir daha söylenmez. */
{
  const T = HIKAYE_VERI.tepki, E = HIKAYE_VERI.etki, ust = (k, v) => `iliski:bag:${k}.guven>=${v}`, alt = (k, v) => `iliski:bag:${k}.guven<${v}`;
  const kamp = (id, kim, oda, oncelik, gerek, satirlar, sor, grup) => T.push({ id, kanal: 'kamp', kim, oda, oncelik, gerek: ['olay:perde2_basladi', ...gerek], kosul: ['ekip:' + kim], satirlar, sor, grup });
  const telsiz = (id, tetik, kim, satirlar, ek = {}) => T.push({ id, kanal: 'telsiz', tetik, kosul: ['ekip:' + kim, ...(ek.kosul || [])], gerek: ek.gerek || [], oncelik: ek.oncelik || 4, grup: ek.grup, satirlar });

  /* ---------------- EFTU ---------------- */
  // E1 (Madenci Kampı): Ece. Paketi itiraf ettiyse dürüst; inanıldıysa kaçamak
  kamp('p2_eftu_ece', 'eftu', 'magara_kamp', 5, ['secim:eftu_sandik=yuzles'],
    [['eftu', 'Raylarda bir Saray arabası gördüm. Mutfak erzakı. Aşağı iniyor, yukarı çıkmıyor.'], ['eftu', 'Ece de bir gün böyle bir arabaya bindi. İki yaşındaydı. Ağlamadı, diyorlar.'], ['goko', 'Şimdi on dört.'], ['eftu', 'On dört. Saymayı bırakmadım.']],
    { soru: ['eftu', 'Bir yol bulursam... gelir misin, Göko?'], secenekler: [
      { metin: 'Gelirim. Ece\'yi birlikte çıkarırız.', secim: ['p2_eftu_ece', 'soz', 'Eftu\'ya Ece\'yi birlikte kurtaracağınıza söz verdin.'], satirlar: [['eftu', 'Söz verme. Tutman gerekir.'], ['eftu', '...Tut ama.']] },
      { metin: 'Önce bu iş. Sonra Ece.', secim: ['p2_eftu_ece', 'sonra', 'Eftu\'ya önce bu işin biteceğini söyledin.'], satirlar: [['eftu', 'Hep "sonra". Saray da öyle diyor.']] },
      { metin: 'Paketi veren adam, Eftu. Adını söyle.', secim: ['p2_eftu_ece', 'adam', 'Eftu\'yu paketi veren adam için sıkıştırdın.'], satirlar: [['eftu', 'Adını vermedi. Mührü vardı: dört köşeli bir yıldız.'], ['eftu', 'Mağaranın her yerinde o yıldız var. Bunu ben de gördüm.']] },
    ] }, 'p2_eftu_1');
  kamp('p2_eftu_ece_inan', 'eftu', 'magara_kamp', 5, ['!secim:eftu_sandik=yuzles'],
    [['eftu', 'Raylarda bir Saray arabası gördüm. Mutfak erzakı.'], ['eftu', 'Mutfakta tanıdığım biri var. Önemli değil.'], ['goko', 'Kim?'], ['eftu', 'Önemli değil dedim.']],
    { soru: ['goko', '...'], secenekler: [
      { metin: 'Sustuğunda daha çok şey söylüyorsun.', secim: ['p2_eftu_ece', 'zorla', 'Eftu\'nun suskunluğunu yüzüne vurdun.'], kosul: [ust('eftu-goko', 45)], satirlar: [['eftu', 'Kardeşim. Ece. Saray\'ın mutfağında.'], ['eftu', 'Şimdi biliyorsun. Bir şey değişti mi?']] },
      { metin: 'Peki. Hazır olunca.', secim: ['p2_eftu_ece', 'bekle', 'Eftu\'yu zorlamadın.'], satirlar: [['eftu', 'Hazır olmayacağım.']] },
    ] }, 'p2_eftu_1');
  // E2 (Paslı Köprü ya da Avlu): Kontes'in ulağının mektubu. İlk ayartma.
  kamp('p2_eftu_mektup', 'eftu', 'magara_kopru', 4, ['oda:magara_garnizon_kapi'],
    [['eftu', 'Garnizonun kapısında bir ulak beni tanıdı. Adımı biliyordu.'], ['not', 'Eftu mühürlü bir kâğıdı avucunda evirip çeviriyor. Mührün üstünde ince bir peçe işlenmiş.'], ['eftu', '"Kardeşin için bir kapı var. Bir şey getirirsen açılır." Bu kadar yazıyor.']],
    { soru: ['eftu', 'Ne yapayım bununla?'], secenekler: [
      { metin: 'Yak onu. Bizi böyle satın alıyorlar.', secim: ['p2_eftu_mektup', 'yak', 'Eftu\'ya Kontes\'in mektubunu yakmasını söyledin.'], satirlar: [['not', 'Eftu kâğıdı kandilin alevine tuttu. Peçe deseni en son yandı.'], ['eftu', 'Kapı da yandı mı, Göko? Bilmiyorum.']] },
      { metin: 'Sakla. Belki işe yarar.', secim: ['p2_eftu_mektup', 'sakla', 'Eftu Kontes\'in mektubunu sakladı.'], satirlar: [['eftu', 'Saklarım. Sen de unutma: sakladığımı biliyorsun.']] },
      { metin: 'Bana ver. Ben taşırım.', secim: ['p2_eftu_mektup', 'al', 'Kontes\'in mektubunu sen aldın.'], kosul: [ust('eftu-goko', 50)], satirlar: [['eftu', 'Al. Elimden çıksın.'], ['not', 'Mektup sende. Peçe mührü soğuk.']] },
    ] }, 'p2_eftu_2');
  Object.assign(E, {
    'secim:p2_eftu_ece=soz': { iliski: { 'bag:eftu-goko': { guven: 8 } }, rupt: { eftu: -6 } },
    'secim:p2_eftu_ece=sonra': { iliski: { 'bag:eftu-goko': { guven: -4 } }, rupt: { eftu: 5 } },
    'secim:p2_eftu_ece=adam': { iliski: { 'bag:eftu-goko': { guven: 2 } }, rupt: { eftu: 2 } },
    'secim:p2_eftu_ece=zorla': { iliski: { 'bag:eftu-goko': { guven: 4 } }, rupt: { eftu: -2 } },
    'secim:p2_eftu_ece=bekle': { rupt: { eftu: 3 } },
    'secim:p2_eftu_mektup=yak': { iliski: { 'bag:eftu-goko': { guven: 3 } }, rupt: { eftu: 4 }, fac: { saray: -3 } },
    'secim:p2_eftu_mektup=sakla': { rupt: { eftu: 8 } },
    'secim:p2_eftu_mektup=al': { iliski: { 'bag:eftu-goko': { guven: 6 } }, rupt: { eftu: -4 } },
  });

  /* ---------------- METE ---------------- */
  // M1 (Kuyu Dibi): açlık; Tarikat'ın ekmeği. Pıtırcık kararı ve fısıltı cevabı değiştirir
  kamp('p2_mete_ekmek', 'mete', 'magara_kuyu', 5, [],
    [['mete', 'Kuyudan inerken köyün bacalarını saydım. Yarısı tütmüyor.'], ['mete', 'Tarikat meydanda ekmek dağıtıyormuş. Karşılığında bir söz istiyorlar: unutmak.']],
    { soru: ['mete', 'Aç bir çocuğa "unutma" diyebilir misin, kanka?'], secenekler: [
      { metin: 'Yağı ve ekmeği biz bulacağız. Söz.', secim: ['p2_mete_ekmek', 'soz', 'Mete\'ye köyün yağını ve ekmeğini bulacağına söz verdin.'], satirlar: [['mete', 'Sözü ben tutarım. Sen de tut.']] },
      { metin: 'Bir ekmek için unutursa, unutmayı seçmiştir.', secim: ['p2_mete_ekmek', 'sert', 'Mete\'ye açların seçtiğini söyledin.'], satirlar: [['mete', 'Aç değilsin, Göko. O yüzden böyle diyorsun.']] },
      { metin: 'Bilmiyorum, Mete.', secim: ['p2_mete_ekmek', 'bilmem', 'Mete\'ye cevap veremedin.'], satirlar: [['mete', 'Ben de bilmiyorum. İyi ki sen de bilmiyorsun.']] },
    ] }, 'p2_mete_1');
  // M2 (Duman'ın Avlusu): otuz ad. Fısıltılara ne dediysen ona göre
  kamp('p2_mete_otuz_sor', 'mete', 'magara_avlu', 5, ['olay:mezar_goruldu', 'secim:mete_fisilti=sor'],
    [['mete', 'Mezardan beri susmuyorlar. Otuz kişi, otuz ses.'], ['mete', 'Sen sormuştun ya, kimin adını söylüyorlar diye. Şimdi biliyorum: hepsinin.']],
    { soru: ['mete', 'Ne yapayım bu adlarla?'], secenekler: [
      { metin: 'Yaz. Meclis\'in önünde okuruz.', secim: ['p2_mete_otuz', 'yaz', 'Mete otuz adı yazmaya karar verdi.'], satirlar: [['mete', 'Yazarım. Elim titrese de yazarım.']] },
      { metin: 'Sende kalsın. Bu yükü kimse taşımasın.', secim: ['p2_mete_otuz', 'sakla', 'Mete adları kendine sakladı.'], satirlar: [['mete', 'Taşırım. Hep taşıdım.']] },
      { metin: 'Tarikat bu sesleri susturabilir mi?', secim: ['p2_mete_otuz', 'tarikat', 'Mete\'ye Tarikat\'ın sesleri susturup susturamayacağını sordun.'], satirlar: [['mete', 'Nur Ana öyle diyor. Susturur, diyor. Huzur verir.'], ['mete', 'Bir an... istedim, Göko. Bunu bil.']] },
    ] }, 'p2_mete_2');
  kamp('p2_mete_otuz', 'mete', 'magara_avlu', 4, ['olay:mezar_goruldu', '!secim:mete_fisilti=sor'],
    [['mete', 'Mezarı gördün. Ben görmeden duydum.'], ['mete', 'Sana söylememiştim. Karanlıkta adlar duyuyorum. Küçüklükten beri.']],
    { soru: ['mete', 'İnanıyor musun bana?'], secenekler: [
      { metin: 'İnanıyorum. Hep yanındayım.', secim: ['p2_mete_otuz', 'inan', 'Mete\'nin duyduklarına inandın.'], satirlar: [['mete', 'Bunu ilk kez yüksek sesle söyledim. Ve deli olmadım.']] },
      { metin: 'Bu mağara herkesi bir şey duyduruyor.', secim: ['p2_mete_otuz', 'inkar', 'Mete\'nin duyduklarını mağaraya verdin.'], satirlar: [['mete', 'Olabilir.'], ['not', 'Mete atkısını boynuna doladı ve sustu.']] },
    ] }, 'p2_mete_2');
  Object.assign(E, {
    'secim:p2_mete_ekmek=soz': { iliski: { 'bag:goko-mete': { guven: 6 } }, rupt: { mete: -5 } },
    'secim:p2_mete_ekmek=sert': { iliski: { 'bag:goko-mete': { guven: -8 } }, rupt: { mete: 8 } },
    'secim:p2_mete_ekmek=bilmem': { iliski: { 'bag:goko-mete': { guven: 2 } } },
    'secim:p2_mete_otuz=yaz': { iliski: { 'bag:goko-mete': { guven: 5 } }, rupt: { mete: -6 }, fac: { meclis: 3 } },
    'secim:p2_mete_otuz=sakla': { iliski: { 'bag:goko-mete': { guven: 3 } }, rupt: { mete: 2 } },
    'secim:p2_mete_otuz=tarikat': { rupt: { mete: 9 }, fac: { tarikat: 3 } },
    'secim:p2_mete_otuz=inan': { iliski: { 'bag:goko-mete': { guven: 8 } }, rupt: { mete: -5 } },
    'secim:p2_mete_otuz=inkar': { iliski: { 'bag:goko-mete': { guven: -8 } }, rupt: { mete: 7 } },
  });

  /* ---------------- EŞREF ---------------- */
  // Ş1 (Madenci Kampı): ölçümler sisin kaynağını gösteriyor; Eşref bir şeyi saklıyor
  kamp('p2_esref_olcum', 'esref', 'magara_kamp', 4, [],
    [['esref', 'Kristaller sisi tutuyor; ölçtüm. Kule\'ye bakan yüzlerinde iki kat.'], ['esref', 'Sis bir yerden basılıyor, Göko. Bir makineden.'], ['goko', 'Hangi makine?'], ['esref', 'Fuar gecesi... boş ver. Önemsiz bir ayrıntı.']],
    { soru: ['goko', '...'], secenekler: [
      { metin: 'Önemsiz değil. Fuar gecesi ne oldu?', secim: ['p2_esref_olcum', 'sor', 'Eşref\'e fuar gecesini sordun.'], kosul: [ust('esref-goko', 50)], satirlar: [['esref', 'Zıpzıp\'ın makinesinin kapağını açtım. Kıskandım. Bir ayarı değiştirdim.'], ['esref', 'Sonra sis geldi. Tesadüf olabilir. Değil, biliyorum.']] },
      { metin: 'Ölçümleri bana ver. Kanıt olur.', secim: ['p2_esref_olcum', 'al', 'Eşref\'in kristal ölçümlerini aldın.'], satirlar: [['esref', 'Al. Adımı da yaz kenara. Lütfen.']] },
      { metin: 'Sonra konuşuruz.', secim: ['p2_esref_olcum', 'sonra', 'Eşref\'in sakladığını sonraya bıraktın.'], satirlar: [['esref', 'Sonra. Teorik olarak.']] },
    ] }, 'p2_esref_1');
  // Ş2 (Avlu): Duman'ın yargısı için kanıt. Saray'ın unvan teklifi ilk kez
  kamp('p2_esref_yargi', 'esref', 'magara_avlu', 3, ['oda:magara_garnizon'],
    [['esref', 'Garnizonun duvarında bir ilan: "Saray Mucidi aranıyor. Kule kütüphanesine kabul."'], ['esref', 'Yırttım. Sonra cebime koydum. İkisini de yaptım, Göko.']],
    { soru: ['esref', 'Duman\'ın karşısına ne götüreceğiz? Kâğıt mı, kılıç mı?'], secenekler: [
      { metin: 'Kâğıt. Kanıt olmadan intikam olur.', secim: ['p2_esref_yargi', 'kanit', 'Eşref\'e Duman\'ı kanıtla yargılayacağını söyledin.'], satirlar: [['esref', 'O zaman ölçümlerim işe yarar. Bunu düşünmek iyi geliyor.']] },
      { metin: 'Önce ne diyeceğini dinleyeceğim.', secim: ['p2_esref_yargi', 'dinle', 'Eşref\'e Duman\'ı önce dinleyeceğini söyledin.'], satirlar: [['esref', 'Makul. Ölçmeden karar vermemek.']] },
      { metin: 'Babamı düşüren adam. Kılıç.', secim: ['p2_esref_yargi', 'kilic', 'Eşref\'e Duman\'ı kılıçla bekleyeceğini söyledin.'], satirlar: [['esref', 'O zaman benim kâğıtlarım bir işe yaramaz.'], ['esref', 'Kule\'deki ilan yaramaya başlar.']] },
    ] }, 'p2_esref_2');
  Object.assign(E, {
    'secim:p2_esref_olcum=sor': { iliski: { 'bag:esref-goko': { guven: 8 } }, rupt: { esref: -6 } },
    'secim:p2_esref_olcum=al': { iliski: { 'bag:esref-goko': { guven: 3 } }, rupt: { esref: -2 } },
    'secim:p2_esref_olcum=sonra': { rupt: { esref: 3 } },
    'secim:p2_esref_yargi=kanit': { iliski: { 'bag:esref-goko': { guven: 5 } }, rupt: { esref: -5 } },
    'secim:p2_esref_yargi=dinle': { iliski: { 'bag:esref-goko': { guven: 2 } } },
    'secim:p2_esref_yargi=kilic': { rupt: { esref: 7, goko: 4 } },
  });

  /* ---------------- olaylara bağlı telsiz ---------------- */
  telsiz('p2t_kuyu_mete', 'oda:magara_kuyu', 'mete', [['mete', 'Aşağısı... burada çok ses var, Göko. Kulağını tıka, yine de duyuyorsun.']], { gerek: ['olay:perde2_basladi'] });
  telsiz('p2t_kuyu_esref', 'oda:magara_asansor', 'esref', [['esref', 'Asansörün halatı sağlam görünüyor. Takoz bilerek sıkıştırılmış: biri inen olmasın istemiş.']]);
  telsiz('p2t_kenan_eftu', 'olay:kenan_cizim', 'eftu', [['eftu', 'Bir baba, kızının çizimini cebinde taşımış. Dokuz yıl. Ece\'nin çizimi yok bende.']]);
  telsiz('p2t_mezar_mete', 'olay:mezar_otuz', 'mete', [['mete', 'Otuz. Sonunda hepsini saydın. Benim saydığım da otuzdu.']]);
  telsiz('p2t_mezar_esref', 'olay:mezar_otuz', 'esref', [['esref', 'Otuz ad, otuz eşya. Saray\'ın defteri "otuz" diyordu. Sayı tutuyor; bu bir kanıt.']], { oncelik: 3 });
  telsiz('p2t_tosun_esref', 'olay:tosun_oldu', 'esref', [['esref', 'Tosun Dede\'nin çentiklerini kopyaladım. Otuz. Hiçbiri eksik değil.']]);
  telsiz('p2t_alarm_eftu', 'olay:garnizon_alarm', 'eftu', [['eftu', 'Borazan! Kışladan iniyorlar. Kapıyı tut ya da kaç; ikisinin ortası yok.']], { gerek: ['olay:borazan'] });
  telsiz('p2t_vagon_esref', 'olay:barikat_kirildi', 'esref', [['esref', 'Vagon barikatı yıktı. Ses Garnizon\'a kadar gitti; dikkat et.']]);
  telsiz('p2t_kristal_esref', 'olay:isik_kristalleri', 'esref', [['esref', 'Kristaller ışığı birbirine geçiriyor. Bekçiler bunu fener için kurmuş olmalı. Işık bir yol.']]);
  telsiz('p2t_sabri_mete', 'olay:sabri_kurtuldu', 'mete', [['mete', 'Sabri\'nin üç çocuğu var. Biri benim sınıfımdaydı. Teşekkür ederim, Göko.']]);
  telsiz('p2t_kerim_oldur_eftu', 'olay:secim:kerim', 'eftu', [['eftu', 'Kerim\'i öldürdün. Pıtırcık geri gelmedi. Biliyordun, değil mi?']], { gerek: ['secim:kerim=oldur'] });
  telsiz('p2t_kerim_birak_mete', 'olay:secim:kerim', 'mete', [['mete', 'Bıraktın. Pıtırcık\'ın adını taşıyacak. Ağır bir yük, ama taşıyacak.']], { gerek: ['secim:kerim=birak'] });
  telsiz('p2t_kerim_duman_esref', 'olay:secim:kerim', 'esref', [['esref', 'Kerim tanık olacak. Bir tanık, iki kâğıt. Meclis için yeter.']], { gerek: ['secim:kerim=duman'] });
  // kırılmanın küçük işaretleri (4d): bant yükseldikçe yalan konum, saklanan eşya, susma
  telsiz('p2t_mete_yalan', 'oda:magara_gol', 'mete', [['mete', 'Kampa döndüm. Usta\'nın yanındayım, merak etme.'], ['not', 'Madenci Kampı\'ndan geçerken kimse Mete\'yi görmemişti.']], { kosul: ['rupt:mete>=50'], oncelik: 6 });
  telsiz('p2t_mete_mum_ucu', 'oda:magara_avlu', 'mete', [['not', 'Telsizde Mete\'nin nefesi; arkada bir ilahinin son hecesi.'], ['mete', 'Bir şey yok. Yürüyorum.']], { kosul: ['rupt:mete>=40'], oncelik: 5 });
  telsiz('p2t_eftu_yalan', 'oda:magara_barut', 'eftu', [['eftu', 'Garnizonun önündeyim. Temiz.'], ['not', 'Garnizonun önünde iki nöbetçi vardı. Eftu orada değildi.']], { kosul: ['rupt:eftu>=50'], oncelik: 6 });
  telsiz('p2t_esref_sakla', 'olay:kanit:toplu_mezar', 'esref', [['esref', 'Ölçümleri yolladım. Bir kısmını... sonra yollarım.']], { kosul: ['rupt:esref>=45'], oncelik: 5 });
  // kırılmanın küçük işaretleri: düşük güvende geç ve kısa cevap
  telsiz('p2t_eftu_sus', 'oda:magara_garnizon', 'eftu', [['eftu', '...'], ['eftu', 'Buradayım. Bir yere gitmedim.']], { kosul: [alt('eftu-goko', 30)], oncelik: 5 });
  telsiz('p2t_mete_sus', 'oda:magara_sumuk', 'mete', [['not', 'Mete\'nin kanalında uzun bir cızırtı.'], ['mete', 'Pardon. Uyumuşum. Dehlizin girişindeyim.'], ['not', 'Arkasından ilahi gibi bir ses geldi. Dehlizde ilahi söyleyen yok.']], { kosul: [alt('goko-mete', 30)], oncelik: 5 });
}
