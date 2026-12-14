'use strict';
/* Yıldız Taşı: 1. ve 2. bölümün seçimli diyalogları (Oturum 5).
   Her seçim düğümünde: bakış açısı karakterinin iç sesi, herkese açık seçenekler ve yalnızca o karaktere özel seçenekler.
   Bazı seçimler bayrak koyar ve sonraki sahnelerde başka diyaloglar açar. [HATIRLA] seçenekleri daha önce bulunan ipuçlarına bağlıdır.
   Halk edebiyatından uyarlamalar (kamu malı): Nasreddin Hoca'nın "Kazan doğurdu" fıkrası, atasözleri. */

/* ---------------- Önsöz ---------------- */
SAHNE.after('prolog', 'Ben iki milyonda yaparım.', {
  voice: {
    goko: 'Konu yıldızlar. Senin konun. Havalı bir şey söyle. Rüzgâr esmiyor ama esiyormuş gibi söyle.',
    eftu: 'Dört milyon yıl. Kronometre bunu kaldırmaz. Bu konuşma şimdiden 38 saniye sürdü.',
    mete: 'Guruldadım. Dört milyon yıllık yolculuk fikri seni acıktırdı. Bu bir yorum değil, bir uyarı.',
    esref: 'Eftu\'nun hesabı yanlış. Düzeltmezsen bu gece uyuyamazsın. Biliyorsun.',
  },
  choice: [
    { t: 'Yıldıza kim önce varırsa ötekilere avokado ısmarlar. Anlaştık mı?', bond: { eftu: 1, mete: 1 },
      then: [['~eftu', 'Anlaştık! Avokadoları şimdiden saymaya başla.'], ['~mete', 'Ben kaybetmeye razıyım. Yeter ki ısmarlanan tarafta olayım.']] },
    { t: 'Bence yıldızlar uzakta kalsın. Bu ağaç ve siz... bana yetiyor.', bond: { goko: 1, esref: 1 },
      then: [['~goko', '...Bunu hiç beklemiyordum. Biraz duygulandım. Havalı bir şekilde.'], ['~esref', 'Duygusal ama istatistiksel olarak doğru. Bu ağaçta mutluluk oranı çok yüksek.']] },
    { pov: 'goko', t: 'Bir gün o yıldıza uçacağım ve dönüşte hepinizi de alacağım. Liderler böyle yapar.', bond: { mete: 1 },
      then: [['eftu', 'Lider mi? Kim seçti seni?'], ['goko', 'Yıldızlar.'], ['mete', 'Yıldızlar oy mu kullanıyor? Kullanıyorsa ben de aday olayım.']] },
    { pov: 'eftu', t: 'Dört milyon yıl mı? Durun, ayakkabımı bağlayayım. Tamam. Hadi.', bond: { goko: 1 },
      then: [['esref', 'Eftu, bu bir mecaz.'], ['eftu', 'Mecazlar yavaş. Ben gerçekten gidiyorum.'], ['goko', 'Önce ezmeyi bekle.']] },
    { pov: 'mete', t: 'Yolda acıkırız diye cebime üç sandviç koydum. Biri sizin. İkisi acil durum için.', bond: { esref: 1, eftu: 1 },
      then: [['eftu', 'Acil durum ne?'], ['mete', 'Benim acıkmam.'], ['esref', 'Mantıklı. Çok mantıklı. Korkutucu derecede mantıklı.']] },
    { pov: 'esref', t: 'Düzeltme: Eftu iki milyonda yapamaz. Işık hızında bile yıllar sürer. Grafikle göstereyim mi?', bond: { goko: 1 },
      then: [['eftu', 'Grafik istemiyorum!'], ['goko', 'Ben istiyorum. Ama yarın.'], ['mete', 'Grafik yenir mi?']] },
  ],
});
SAHNE.after('prolog', 'Üç düğmem, bir kaşığım', {
  voice: {
    goko: 'Kötü adam sahneye çıktı. Bu senin anın. Kısa, sert ve havalı bir cümle.',
    eftu: 'Konuşmayı bırak, harekete geç. Üç saniyen var. İki.',
    mete: 'Kalbin hızlandı. Midene de bir şey oldu. Korkudan mı açlıktan mı, ikisi de olabilir.',
    esref: 'Baykuşun gözbebekleri kocaman. Gece görüşü iyi. O zaman karanlıktan neden bu kadar kaçıyor?',
  },
  choice: [
    { t: '(Melisa\'nın terliğini Kont Pus\'a fırlat)', say: false, set: { terlik_pus: 1 }, bond: { eftu: 1, goko: 1, esref: -1 },
      then: [['anlatici', 'Terlik havada iki tur attı ve Kont Pus\'un peruğuna PAT diye kondu.'], ['pus', 'HU-HUU?! Bu bir terlik mi?! Bunu asla unutmayacağım!'],
        ['~eftu', 'Atış efsaneydi! Ama taş hâlâ onda.'], ['melisa', 'Şampiyon terlik görevini yaptı. Gurur duydum.']] },
    { t: 'Kont Pus, o taş bütün vadinin. Koleksiyona konmaz. Bırak onu.', bond: { esref: 1, mete: 1 },
      then: [['pus', 'Bütün vadinin mi? O zaman benim de! Ben de vadide yaşıyorum! Hu-huu!'], ['~esref', 'Mantığı sinir bozucu derecede tutarlı.']] },
    { t: '(Merve\'yi kolundan tutup arkana çek)', say: false, set: { merve_koru: 1 }, bond: { mete: 2 },
      then: [['anlatici', 'Merve\'yi arkana çektin. Merve hemen yanından kafasını uzattı.'], ['merve', 'Ben de görmek istiyorum! Baykuş ne kadar büyük!'],
        ['~mete', 'Merve, lütfen biraz daha arkada dur. Benim arkamda. Ben de Göko\'nun arkasındayım.']] },
    { pov: 'goko', t: 'Hey baykuş! Gökyüzü benim alanım. Kanatların olabilir ama kuralları ben koyarım.', bond: { eftu: 1 },
      then: [['pus', 'Senin kanadın yok ki!'], ['goko', '...Detaylara takılma.']] },
    { pov: 'eftu', t: '(Tek kelime etmeden Kont Pus\'a doğru koş)', say: false, bond: { mete: 1, goko: -1 },
      then: [['anlatici', 'Eftu gövdeden aşağı kayıp Kont Pus\'a doğru fırladı. Ama tam o anda taş çatırdamaya başladı.'], ['goko', 'Eftu! Dur, bir şeyler oluyor!']] },
    { pov: 'mete', t: 'Kont Pus... acıktın mı? Ezme var. Taşı bırakırsan sana iki kaşık.', set: { pus_ezme: 1 }, bond: { esref: 1, eftu: -1 },
      then: [['pus', 'Ezme mi? ...Hayır! Beni ezmeyle kandıramazsın! ...Ne kadar ezme?'], ['~esref', 'Bir an düşündü. Bunu kaydediyorum.']] },
    { pov: 'esref', t: 'Dur! O taş kristal yapılı. Sert tutarsan çatlar! Bu bir uyarıdır!', set: { esref_uyari: 1 }, bond: { goko: 1 },
      then: [['pus', 'Sen kimsin de bana taş öğretiyorsun?! Eşarp!'], ['esref', 'EŞREF! Ve haklı olduğumu birazdan göreceksin.']] },
  ],
});
SAHNE.after('prolog', 'taş çatırdadı ve dört parçaya bölündü',
  ['esref', 'Söylemiştim. Söylemiştim! ...Haklı çıkmak hiç bu kadar kötü hissettirmemişti.', { f: 'esref_uyari' }]);
SAHNE.before('prolog', 'Kimse fark etmedi ama bahçe çitinin', {
  voice: {
    goko: 'Takım sana bakıyor. Bir konuşma yap. Kısa ama tarihî olsun.',
    eftu: 'Herkes hazır mı diye sorma. Hazırlar. Sorarsan bir dakika daha gider.',
    mete: 'Orman karanlık. Ama Merve senden küçük ve orada yalnız. Bu düşünce korkunu biraz susturdu.',
    esref: 'Plan lazım. Plansız ormana girenlerin yüzde 73\'ü kaybolur. Bu rakamı şimdi uydurdun ama doğru gibi.',
  },
  choice: [
    { t: 'Birbirimizden ayrılmak yok. Biri düşerse hepimiz dururuz.', bond: { goko: 1, mete: 1 },
      then: [['~goko', 'Anlaştık. Dört kişiyiz, tek takımız.'], ['~eftu', 'Dururuz... ama kısa dururuz, değil mi?']] },
    { t: 'Önce Merve. Sonra parçalar. Kont Pus en son.', set: { merve_once: 1 }, bond: { mete: 1, esref: 1 },
      then: [['melisa', '(gözleri dolarak) Teşekkür ederim çocuklar.'], ['~esref', 'Öncelik sıralaması mantıklı. Onaylıyorum.']] },
    { pov: 'goko', t: 'Herkes yanımda kalsın. Gökyüzüne en yakın olan benim, yolu ben görürüm.', bond: { eftu: -1, mete: 1 },
      then: [['eftu', 'Ağaçlar gökyüzünü kapatıyor ama Göko.'], ['goko', 'O zaman ağaçların üstünden görürüm.']] },
    { pov: 'eftu', t: 'Konuşmayı yolda yaparız. Herkes koşsun!', bond: { goko: 1, mete: -1 },
      then: [['mete', 'Koşarken konuşursam nefesim kesilir.'], ['eftu', 'O zaman sadece koş.']] },
    { pov: 'mete', t: 'Ben... korkuyorum. Ama yine de geliyorum. Bunu bilmenizi istedim.', set: { mete_itiraf: 1 }, bond: { goko: 2, esref: 1, eftu: 1 },
      then: [['goko', 'Korkup gelmek, korkmadan gelmekten daha cesurca Mete.'], ['esref', 'Bilimsel olarak da doğru. Cesaret, korkuya rağmen yapılan şeydir.']] },
    { pov: 'esref', t: 'Telsizler açık, Işık Ölçer çalışıyor, yedek pil cebimde. Hazırız. Yüzde 87.', bond: { eftu: 1 },
      then: [['eftu', 'Kalan yüzde 13?'], ['esref', 'Mete\'nin acıkma ihtimali.'], ['mete', 'Bence o yüzde yüz.']] },
  ],
});

/* ---------------- Tolga Hoca ve ilk mektup ---------------- */
SAHNE.after('tolga1', 'Kim yazdıysa el yazısı', {
  hub: true,
  voice: {
    goko: 'Gizemli bir mektup. Gizemli mektuplara havalı cevap verilir. Ama kime?',
    eftu: 'Mektup on dört kelime. Okuması dört saniye. Sorgulaması dört dakika. Kısa tut.',
    mete: 'Kâğıt fener yağı kokuyor. Yenmez. Kontrol ettim. Yani kokladım.',
    esref: 'El yazısı titrek. Yaşlı biri yazmış. Ya da soğukta yazılmış. İkisi birden de olabilir.',
  },
  choice: [
    { t: 'Pıtırcık, mektubu veren kişi nasıl yürüyordu?', set: { ipucu_topal: 1 },
      then: [['pitircik', 'Yavaş. Sol ayağını biraz sürüyordu. Bir de hep gökyüzüne bakıyordu, sanki bir şey arıyormuş gibi.'], ['~esref', 'Topallayan, gökyüzüne bakan biri. Not aldım.']] },
    { t: 'Pıtırcık, kaç yıldır postacısın?', bond: { mete: 1 },
      then: [['pitircik', 'Bugün ilk günüm! Ama dedem de postacıydı, dedemin dedesi de. Bizim ailede dikenler bile pul gibi dizilir.'],
        ['~mete', 'Çok tatlı. Dikenlerine dokunabilir miyim? ...Ah. Dokunmamalıymışım.']] },
    { t: 'Hocam, "G" harfiyle başlayan birini tanıyor musunuz?', set: { ipucu_gece_isim: 1 },
      then: [['tolga', 'Gürkan, Gülbahar, Gazanfer... Bir de eskiden vadide Gece diye biri vardı. Ama yıllardır kimse onu görmedi.'],
        ['tolga', 'Atalarımız ne demiş: "Sakla samanı, gelir zamanı." Bu ismi de bir kenara yazın.']] },
    { pov: 'esref', t: 'Kâğıdı ışığa tutayım... Su damgası var! Bir fener resmi!', set: { ipucu_damga: 1 },
      then: [['tolga', 'Fener mi? Vadide fener kalmadı ki.'], ['esref', 'Kalmadıysa biri hâlâ eski fener kâğıdı kullanıyor demektir. Bu bir ipucu.']] },
    { pov: 'mete', t: 'Pıtırcık, acıktın mı? Mektup taşımak yorucudur. Al, yarım sandviç.', set: { ipucu_jeton: 1 },
      then: [['pitircik', 'Gerçekten mi? Bugün kimse bana bir şey vermemişti... Teşekkür ederim!'],
        ['pitircik', 'Bir sır vereyim: pelerinli de bana bir jeton verdi. Üstünde bir fener resmi var.']] },
    { pov: 'goko', t: 'Mektubu yazan her kimse yazısı çok havalı. Rakip olarak saygı duyuyorum.', bond: { mete: 1 },
      then: [['eftu', 'Göko, mektup bizi tehdit ediyor.'], ['goko', 'Havalı bir şekilde tehdit ediyor.']] },
    { pov: 'eftu', t: 'Mektup "toplamayın" diyor. Biz toplayacağız. Konu kapandı.',
      then: [['tolga', 'Acele işe şeytan karışır evladım.'], ['eftu', 'Şeytan bize yetişemez Hocam. Çok hızlıyız.']] },
    { t: '(Mektup hakkında karar ver)', say: false, end: true, then: [] },
  ],
}, {
  choice: [
    { t: 'Sır yok. Bu mektubu hep birlikte çözeceğiz.', set: { mektup_ortak: 1 }, bond: { goko: 1, esref: 1 },
      then: [['~goko', 'Böyle iyi. Aramızda sır olmasın.']] },
    { t: '(Mektubu cebine koy. Melisa ile Merve telaşlanmasın, onlara söyleme.)', say: false, set: { mektup_sakla: 1 }, bond: { esref: -1, mete: 1 },
      then: [['~esref', 'Yetişkinlerden bilgi saklamak riskli. Ama Merve korkarsa ormana yine tek başına gidebilir. Anlıyorum.'],
        ['tolga', 'Ben bir şey görmedim. Defterime de yazmadım. ...Yazdım aslında, ama üstünü çizdim.']] },
    { t: 'Mektubu yırtıp at. Bizi korkutamaz.', set: { mektup_yirt: 1 }, bond: { eftu: 1, esref: -2 },
      then: [['~mete', 'Yırtma! ...Tamam, yırttın. Parçaları topladım ama. Ne olur ne olmaz.'], ['~esref', 'Bir ipucunu yırtmak... Bilimsel olarak acı verici.']] },
  ],
});
SAHNE.replace('tolga1', 'Mektubu defterime not ediyorum',
  ['tolga', 'Mektubu defterime not ediyorum. "G" harfiyle başlayan bir avokado türü yok. Demek ki bunu bir insan yazdı.', { nf: 'mektup_yirt' }],
  ['tolga', 'Mektubu yırttınız ama ben aklımda tuttum. "G" harfiyle başlayan bir avokado türü yok. Demek ki bunu bir insan yazdı.', { f: 'mektup_yirt' }]);

/* ---------------- Dedikoducu ağaç ---------------- */
SAHNE.after('ara2', 'Her neyse! Hu-huu-huu!',
  ['pus', 'Bir de sen! Bana terlik atan sen! Peruğumda hâlâ terlik izi var! HU-HUU!', { f: 'terlik_pus' }]);
SAHNE.after('ara2', 'Bu bilgi ya çok değerli ya da hiç değil', {
  hub: true,
  voice: {
    goko: 'Konuşan bir ağaç. Ağaçların yanında havalı görünmek zor, hepsi senden uzun.',
    eftu: 'Ağaç dedikodu yapıyor. Dedikodu, iletişimin en yavaş türü. Hızlandır.',
    mete: 'Ağacın meyvesi var mı? Sorma. Sorma. ...Soracaksın, biliyorum.',
    esref: 'Ağaç vadide olan her şeyi duyuyor. Bu bir bilgi bankası. Doğru soruyu sor.',
  },
  choice: [
    { t: 'Kont Pus geceleri ne yapar?', set: { ipucu_fener: 1 },
      then: [['agac', 'Gece lambasıyla konuşur. Bir de son zamanlarda kuleye biri geliyormuş. Elinde sönük bir fenerle. Ben söylemedim ama.'], ['~esref', 'Sönük fener. Not aldım.']] },
    { t: 'Merve\'yi gördün mü? İyi mi?', bond: { mete: 1 },
      then: [['agac', 'Gördüm! Kurabiyesini benimle paylaştı. Ben ağacım, yiyemedim ama jest çok güzeldi.'], ['~mete', 'Merve iyi ve paylaşıyor. Gözlerim doldu.']] },
    { t: 'Bizim hakkımızda ne dedikodu var?', bond: { eftu: -1, goko: 1 },
      then: [['agac', 'Mete\'nin gece yarısı buzdolabıyla konuştuğu söyleniyor. Ben söylemedim ama.'], ['~mete', 'Buzdolabı da cevap veriyor ama! Vınnn diye.'],
        ['agac', 'Bir de Eftu\'nun aynadaki yansımasıyla yarıştığı söyleniyor.'], ['~eftu', 'O bir antrenmandı!']] },
    { pov: 'mete', t: 'Ağaç amca... sen hiç meyve verdin mi?', bond: { goko: 1, esref: 1 },
      then: [['agac', 'Bir kere. Bir elma. Yüz yıl önce. Hâlâ gurur duyuyorum.'], ['mete', 'Bence çok güzel bir elmaydı.'], ['agac', 'Öyleydi evlat. Öyleydi.']] },
    { pov: 'esref', t: 'Kökleriniz vadinin her yerine uzanıyor mu? Titreşimleri duyuyor musunuz?', set: { ipucu_makine: 1 },
      then: [['agac', 'Duyarım! Kulenin altında bir şey homurdanıyor. Makine gibi. Ben söylemedim ama.'], ['esref', 'Makine. Kulenin altında. Bunu unutma Eşref. Unutma.']] },
    { pov: 'goko', t: 'Tepende yuva var mı? Oradan vadi görünüyor mu?', set: { ipucu_fener: 1 },
      then: [['agac', 'Tepemde bir saksağan oturur. Diyor ki vadinin ucundaki eski fener otuz yıldır yanmıyormuş.'], ['goko', 'Eski fener... Oraya hiç gitmedim.']] },
    { pov: 'eftu', t: 'Kısaca: Kont Pus nerede, Merve nerede, en kısa yol hangisi?',
      then: [['agac', 'Kont Pus kulede, Merve koruda, en kısa yol dümdüz. Ama ben söylemedim.'], ['eftu', 'İşte buna konuşma derim. Teşekkürler ağaç.']] },
    { t: 'Teşekkürler. Gitmemiz lazım.', end: true, then: [['agac', 'Gidin gidin. Dönüşte uğrayın, yeni dedikodularım olur.']] },
  ],
});

/* ---------------- İlk parça ---------------- */
SAHNE.after('son1', 'korkarken de cesur olunabilirmiş', {
  voice: {
    goko: 'Merve çok cesurdu. Belki senden bile. Bunu kabul etmek havalı olur mu? Olur. Olgun havalılık.',
    eftu: 'Merve tek başına bir ormanı geçti. Süresini sormak istiyorsun. Sorma.',
    mete: 'Merve korktuğunu söyledi. Sen de korkmuştun. Bunu ona söylemek istiyorsun.',
    esref: 'Merve\'nin kovuk stratejisi kusursuzdu. Söylemezsen bilimsel bir haksızlık olur.',
  },
  choice: [
    { t: 'Merve, sen bizden cesursun. Ciddiyim.', bond: { mete: 1, goko: 1 },
      then: [['merve', 'Biliyorum. Ama siz de fena değildiniz.'], ['~goko', 'Fena değil mi? ...Kabul ediyorum.']] },
    { t: 'Bir dahaki macerada seni de takıma alalım mı?', set: { merve_harita: 1 }, bond: { eftu: 1 },
      then: [['merve', 'EVET! Haritacı olurum! Bütün haritaları ben çizerim!'], ['melisa', 'Önce on yaşına gel, sonra konuşuruz.'], ['merve', 'On yaşına geldim sayılır. Dokuz buçuk.']] },
    { pov: 'mete', t: 'Ben de çok korktum Merve. Mağarayı düşündükçe hâlâ korkuyorum.', bond: { goko: 1, eftu: 1, esref: 1 },
      then: [['merve', 'O zaman sana kurabiye kırıntısı bırakırım. Kaybolursan izini sürersin.'], ['mete', 'Bu dünyanın en güzel teklifi.']] },
    { pov: 'eftu', t: 'Ormanı kaç dakikada geçtin? ...Pardon. Sormayacaktım.', bond: { mete: 1 },
      then: [['merve', 'Bilmiyorum, saymadım.'], ['eftu', 'SAYMADIN MI?! ...Tamam. Sakinim. Bir dahakine sana kronometre veririm.']] },
    { pov: 'goko', t: 'Kahramanlar birbirini tanır Merve. Sen de onlardansın.', bond: { esref: 1 },
      then: [['merve', 'O zaman bana da gözlük lazım. Seninki gibi.'], ['goko', 'Bu gözlük benim imzam. ...Ama sana bir yedeğini veririm.']] },
    { pov: 'esref', t: 'Kovuk stratejin kusursuzdu. Dar giriş, tek yön, su tabancasıyla savunma. Bilimsel.', bond: { goko: 1 },
      then: [['merve', 'Bilimsel mi? Ben sadece saklandım.'], ['esref', 'En bilimsel şeyler bazen sadece saklanmaktır.']] },
  ],
});

/* ---------------- Profesör Zıpzıp ---------------- */
SAHNE.after('zipzip1', 'Pelerinli bir müşteri sipariş etti', {
  hub: true,
  voice: {
    goko: 'Rakibinin rakibiyle karşılaştın. Taraf tutma. Havalı tarafsızlık.',
    eftu: 'Bu kurbağa çok konuşuyor. Ama önemli şeyler söylüyor. Sinir bozucu bir karışım.',
    mete: 'Kurbağa, mağara, karanlık. Üçü birden. Midem buna "hayır" diyor.',
    esref: 'Zıpzıp yalan söylerken gözünü kırpar. Şu an kırpmıyor. Demek doğru söylüyor. Ne yazık.',
  },
  choice: [
    { t: 'Müşteri neye benziyordu?', set: { ipucu_yasli: 1 },
      then: [['zipzip', 'Pelerinli, yaşlı, yorgun. Çayını fincandan değil, eski bir fenerin camından içiyordu. Garipti.'],
        ['~eftu', 'Yüzünü gördün mü?'], ['zipzip', 'Görmedim. Ama sesi çok kalındı. VRAAK gibi.']] },
    { t: 'Fener jetonunu görebilir miyim?', set: { ipucu_jeton: 1 },
      then: [['zipzip', 'Al bak. Üstünde "Fener Burnu, 30. yıl" yazıyor.'], ['~esref', 'Fener Burnu. Vadinin en ucu. Oraya kimse gitmez artık.']] },
    { t: 'Makine tam olarak ne yapıyor?', set: { ipucu_hayvan: 1 },
      then: [['zipzip', 'Su buharını alır, bulut yapar. Ayarı bozulursa bulut yerine sis yapar. Bir de... sise giren hayvanların kafası karışır. Bunu sonradan fark ettim.'],
        ['~mete', 'Kafası karışan hayvanlar... Pıtırcık\'ın kuzenleri!']] },
    { pov: 'esref', t: 'Zıpzıp, Nasreddin Hoca\'nın "kazan doğurdu" fıkrasını bilir misin?', bond: { goko: 1 },
      then: [['zipzip', 'Bilirim. Kazanın doğurduğuna inanan, öldüğüne de inanmalı. Neden?'],
        ['esref', 'Çünkü makinenin bulut yaptığıyla övünüyorsun. O zaman sis yaptığını da kabul etmelisin.'], ['zipzip', '...VRAAK. Kızgınım ama etkilendim.']] },
    { pov: 'mete', t: 'Zıpzıp, sen ne yersin? Sinek mi? Yani... kibarca soruyorum.', bond: { eftu: 1 },
      then: [['zipzip', 'Ben vejetaryenim. Avokado severim.'], ['mete', 'Bu mağarada bir dost buldum.']] },
    { pov: 'goko', t: 'Rakibimizin rakibi bizim arkadaşımızdır. Takıma katılmak ister misin? Geçici olarak.', set: { zipzip_takim: 1 },
      then: [['zipzip', 'Eşref\'in takımına mı?! ...Düşüneceğim. Kesinlikle hayır. Belki.'], ['esref', 'Göko, onu alırsan ben Eftu\'yla yer değiştiririm.'], ['eftu', 'Ben kimseyle yer değiştirmem.']] },
    { pov: 'eftu', t: 'Kısa cevap: makine şu an nerede?', set: { ipucu_makine: 1 },
      then: [['zipzip', 'Bilmiyorum! Ama yerin altından bir uğultu duyarsanız ona doğru gidin.'], ['eftu', 'Uğultu. Tamam. Bu kadarı yeter.']] },
    { t: '(Mağaraya devam et)', say: false, end: true, then: [['zipzip', 'Gidin bakalım. VRAAK! ...Bu "iyi şanslar" demek.']] },
  ],
});

/* ---------------- Tosun Dede ---------------- */
SAHNE.after('ara3', 'Yan...kı... sus...', {
  hub: true,
  voice: {
    goko: 'İki yüz yaşında biri. Ona havalı görünmek imkânsız. Saygı göster, o da bir tür havalılık.',
    eftu: 'Her hecesi bir saniye. Bir soru sorarsan cevap bir dakika. Yine de... merak ediyorsun.',
    mete: 'Dede yüz yıl önce yemeğe başlamış. Bu adam efsane.',
    esref: 'İki yüz yıllık bir hafıza. Vadinin canlı arşivi. Doğru soruyu sorarsan çok şey öğrenirsin.',
  },
  choice: [
    { t: 'Tosun Dede, vadideki eski feneri hatırlıyor musunuz?', tag: 'HATIRLA', req: { any: [{ f: 'ipucu_fener' }, { f: 'ipucu_jeton' }, { f: 'ipucu_damga' }] }, set: { ipucu_bekci: 1 },
      then: [['tosun', 'Ha...tır...lı...yo...rum... Ge...ce... bek...çi... Her... ge...ce... ya...kar...dı...'],
        ['tosun', 'Taş... ge...lin...ce... kim...se... u...ğra...ma...dı... Çok... üz...gün...dü...'], ['~esref', 'Gece. Fener bekçisi. Bunu "G." ile birleştirmek istiyorum ama kanıt az.']] },
    { t: 'Dede, bize bir öğüt verir misiniz?', bond: { mete: 1 },
      then: [['tosun', 'Ya...vaş... gi...den... yol... a...lır...'], ['~eftu', 'Bu öğüt bana kişisel saldırı gibi geldi.'], ['tosun', 'Öy...le...ydi...']] },
    { pov: 'mete', t: 'Dede, iki yüz yıl yaşamanın sırrı ne? Yemekle ilgili mi?', bond: { esref: 1 },
      then: [['tosun', 'Her... lok...ma...yı... yüz... ke...re... çiğ...ne...'], ['mete', 'Yüz kere mi? O zaman bir sandviç iki gün sürer. ...Aslında harika bir fikir.']] },
    { pov: 'eftu', t: 'Dede, lütfen bir cümleyi tek seferde söyleyin. Yalvarıyorum.', bond: { goko: 1 },
      then: [['tosun', 'Peki evladım: kristal kapıları açık tutmak için sandığı şaltere koyun.'], ['eftu', '...Az önce normal konuştunuz.'], ['tosun', 'Sa...de...ce... bir... ke...re...']] },
    { pov: 'goko', t: 'Dede, mağarada iki yüz yıl... Hiç gökyüzünü özlemediniz mi?', bond: { mete: 1, esref: 1 },
      then: [['tosun', 'Öz...le...dim... Ama... yıl...dız...lar... in...sa...nı... bek...ler...'], ['goko', '...Bunu hiç unutmayacağım.']] },
    { pov: 'esref', t: 'Dede, kristaller ışığı nasıl tutuyor? Yapısını merak ediyorum.', bond: { goko: 1 },
      then: [['tosun', 'Kris...tal... ı...şı...ğı... sev...dik...le...ri... i...çin... sak...lar...'], ['esref', 'Bu bilimsel değil. Ama çok güzel.']] },
    { t: '(Kristal Galeri\'ye geç)', say: false, end: true, then: [] },
  ],
});

/* ---------------- Çavuş Duman ---------------- */
SAHNE.after('ara4', 'YANKI! Seni duyuyorum!', {
  voice: {
    goko: 'Bir çavuş. Askerî disiplin. Havalılığı ciddiyetle dengele.',
    eftu: 'Dövüşten önce en fazla yirmi saniye konuşma. Daha fazla değil.',
    mete: 'Duman çok bağırıyor ama sesi titriyor. Bu, korkmuş birinin sesi.',
    esref: 'Duman emir alıyor ama sorgulamıyor. Doğru soruyla kafası karışabilir.',
  },
  choice: [
    { t: 'Duman, Kont Pus sana hiç teşekkür etti mi?', set: { duman_soru: 1 }, bond: { mete: 1 },
      then: [['duman', 'Teşekkür mü? ...Bir kere "Duman, fena değil" dedi. Altı yıl önce.'], ['duman', '...BU BİR TUZAK SORU! HÜCUM!']] },
    { t: 'Yolumuzdan çekil, yoksa terlik konuşur.', bond: { eftu: 1, mete: -1 },
      then: [['duman', 'Terlik mi konuşur? Terlikler konuşmaz! ...Konuşur mu?'], ['~eftu', 'Birazdan duyacaksın.']] },
    { pov: 'mete', t: 'Duman... korkuyor musun? Çünkü ben korkuyorum. Belki birlikte daha az korkarız.', set: { duman_soru: 1 }, bond: { goko: 1, esref: 1 },
      then: [['duman', 'Askerler korkmaz! ...Biraz. Sadece karanlıkta. HAYIR! HÜCUM!'], ['~goko', 'Mete, bu konuşma neredeyse işe yarıyordu.']] },
    { pov: 'eftu', t: 'Hücum edeceksen et. Yoksa ben ederim. Üç, iki...', bond: { goko: 1 },
      then: [['duman', 'Dur! Saymak benim işim! BİR, İKİ...'], ['eftu', 'ÜÇ.']] },
    { pov: 'goko', t: 'Bir asker için en havalı şey ne biliyor musun? Doğru tarafı seçmek.', set: { duman_soru: 1 },
      then: [['duman', 'Doğru taraf komutanımın tarafı!'], ['goko', 'Emin misin?'], ['duman', '...Bu soru bana yasak. HÜCUM!']] },
    { pov: 'esref', t: 'Duman, sis yoğunluğun yüzde kırk düştü. Kaygı belirtisi. Gerçekten savaşmak istiyor musun?', set: { duman_soru: 1 },
      then: [['duman', 'Yüzde kırk mı?! Kim ölçtü bunu?!'], ['esref', 'Ben. Az önce.'], ['duman', 'ÖLÇMEK YASAK! HÜCUM!']] },
  ],
});

/* ---------------- İkinci parça: Duman'a ne olacak? ---------------- */
SAHNE.replace('son2', 'Herkesin kötü bir günü olur. Avokado ezmesi', {
  voice: {
    goko: 'Yenilmiş bir rakip. En havalı hareket elini uzatmak. Ya da gözlüğünü düzeltip arkanı dönmek. Seçim senin.',
    eftu: 'Kazandık. Şimdi ne olacağına sen karar ver. Ama hızlı.',
    mete: 'Cebinde ezme var. Duman\'ın gözünde yaş var. Bu iki bilgi birbirini çekiyor.',
    esref: 'Duman emir zincirinin bir halkası. Onu kazanırsak Kont Pus hakkında bilgi kazanırız. Ayrıca... ağlıyor.',
  },
  choice: [
    { t: 'Üzülme Çavuş. Herkesin kötü bir günü olur. Avokado ezmesi ister misin?', set: { duman_dost: 1, ezme_teklif: 1 }, bond: { mete: 1 }, then: [] },
    { t: 'Kont Pus\'a git ve söyle: dört arkadaş geliyor.', set: { duman_sert: 1 }, bond: { eftu: 1, mete: -1 },
      then: [['duman', '...Peki. Söylerim. Ama sesim titrerse kusura bakmayın.'], ['~mete', 'Bekle Duman. ...Al şu ezmeyi. Yolda yersin.'],
        ['duman', 'Ezme mi? Kimse bana daha önce ezme vermemişti... Hıçk!']] },
    { pov: 'mete', t: 'Duman, gel otur. Ezme benden, dert senden. Anlat bakalım.', set: { duman_dost: 1, duman_dert: 1 }, bond: { goko: 1, esref: 1, eftu: 1 },
      then: [['duman', 'Dert mi? ...Yirmi yıldır sis yapıyorum. Kimse bana sisin güzel olduğunu söylemedi.'], ['mete', 'Sisin güzel. Sadece yanlış yerdesin.'],
        ['duman', 'Ezme de mi var? Kimse bana daha önce ezme vermemişti... Hıçk!']] },
    { pov: 'esref', t: 'Duman, sana bir teklifim var: bilimsel gözlem asistanlığı. Maaşın ezme.', set: { duman_dost: 1, duman_asistan: 1, ezme_teklif: 1 }, bond: { goko: 1 },
      then: [['duman', 'Asistan mı? Bir unvan mı?! Kimse bana unvan vermemişti!']] },
    { pov: 'goko', t: '(Duman\'a elini uzat) Kalk asker. Savaş bitti.', say: true, set: { duman_dost: 1 }, bond: { mete: 1, eftu: 1 },
      then: [['anlatici', 'Göko elini uzattı. Duman bir an baktı, sonra puslu eliyle tuttu.'], ['duman', 'Komutanım hiç elimi tutmamıştı...']] },
    { pov: 'eftu', t: 'Tamam, kazandık. Duman, bizimle gel. Hızlıca. Ezme yolda.', set: { duman_dost: 1, ezme_teklif: 1 }, bond: { mete: 1 },
      then: [['duman', 'Hızlıca mı? Sisler hızlı olmaz ki...'], ['eftu', 'Öğrenirsin.']] },
  ],
});
SAHNE.cond('son2', 'Kimse bana daha önce ezme vermemişti', { f: 'ezme_teklif' });
SAHNE.after('son2', 'Ben de gelebilir miyim? Bulutum artık', {
  choice: [
    { t: 'Tabii ki gel. Ezme getirmeyi unutma.', set: { duman_yol: 1 }, bond: { mete: 1 }, then: [['duman', 'Unutmam! Bulutlar hiçbir şeyi unutmaz. Yağmur hariç.']] },
    { t: 'Bilmiyorum Duman... Daha dün bize saldırıyordun.', set: { duman_guvensiz: 1 }, bond: { mete: -1, esref: 1 },
      then: [['duman', 'Haklısın. ...Ama yine de arkanızdan uçarım. Uzaktan. Belki bir gün güvenirsiniz.'], ['~mete', 'Bence şimdiden güvenebiliriz.']] },
    { pov: 'eftu', t: 'Gel. Ama yetişemezsen beklemem.', set: { duman_yol: 1 }, bond: { goko: 1 },
      then: [['duman', 'Rüzgâr arkamdaysa yetişirim!'], ['eftu', 'Rüzgâr hep benim arkamda.']] },
    { pov: 'mete', t: 'Gel Duman. Bir bulut arkadaşım hiç olmamıştı.', set: { duman_yol: 1 }, bond: { goko: 1, esref: 1 },
      then: [['duman', 'Benim de bir insan arkadaşım hiç olmamıştı. ...Bu çok güzel bir gün.']] },
  ],
});

/* ---------------- İkinci mektup ---------------- */
SAHNE.after('mektup2', 'Rüzgârlara sorun', {
  if: { f: 'mektup_sakla' },
  then: [
    ['merve', '(telsizden) Bir dakika... İlk mektubu bana neden göstermediniz? Tolga Hoca söyledi!'],
    { choice: [
      { t: 'Seni korkutmak istemedik Merve.', set: { merve_soz: 1 },
        then: [['merve', 'Ben korkmam! ...Tamam, biraz korkarım. Ama bilmek isterim. Bir dahakine söyleyin.']] },
      { t: 'Haklısın. Özür dilerim. Bundan sonra her şeyi birlikte konuşacağız.', set: { merve_soz: 1 }, bond: { goko: 1, esref: 1, mete: 1 },
        then: [['merve', 'Söz mü?'], ['@', 'Söz.']] },
    ] },
  ],
}, ['~mete', 'İlk mektubun parçalarını saklamıştım, hatırlıyor musunuz? Yan yana koyunca yazı aynı. Aynı kişi.', { f: 'mektup_yirt' }]);
SAHNE.after('mektup2', 'Biri fenerlerle fazla ilgili.', {
  voice: {
    goko: 'Herkes bir isim bekliyor. Bir lider tahmin yürütür.',
    eftu: 'Tahmin et. Yanlışsa da olur. Hız, kesinlikten iyidir. Bazen.',
    mete: 'Sen dedektif değilsin, Mete\'sin. Ama Mete de bazı şeyleri fark eder.',
    esref: 'İpuçlarını birleştir. Fener, jeton, topallama, gökyüzüne bakmak... Bir desen var.',
  },
  choice: [
    { t: 'Bence Kont Pus\'un gizli bir yardımcısı var.', then: [['~goko', 'Olabilir. Kont Pus bu kadar planı tek başına yapamaz.']] },
    { t: 'Jetonda "Fener Burnu" yazıyordu. Bu kişi eski fenerle bağlantılı.', req: { f: 'ipucu_jeton' }, set: { tahmin_fener: 1 }, bond: { esref: 1 },
      then: [['~esref', 'Kesinlikle. Bir gün Fener Burnu\'na gitmeliyiz.']] },
    { t: 'Tosun Dede bir fener bekçisinden bahsetti: Gece. "G." Gece olabilir mi?', req: { f: 'ipucu_bekci' }, set: { tahmin_gece: 1 }, bond: { esref: 2, eftu: 1 },
      then: [['~esref', 'Gece... G. Bu bir hipotez. Güçlü bir hipotez.'], ['~eftu', 'Hipotez değil, isim bu! Gece!']] },
    { pov: 'mete', t: 'Kim olursa olsun, çok yalnız biri gibi. Mektupların hepsi biraz üzgün.', set: { mete_yalniz: 1 }, bond: { goko: 1, esref: 1 },
      then: [['~goko', 'Bunu hiç düşünmemiştim.'], ['~esref', 'Duygusal bir analiz... Ama doğru olabilir.']] },
    { pov: 'esref', t: 'Topallayan, yaşlı, fener yağı kokan biri. Kanıtlar tek bir kişiyi gösteriyor. Ama henüz isim yok.', set: { tahmin_fener: 1 }, bond: { goko: 1 },
      then: [['~eftu', 'İsim yoksa tahmin de yok mu? Of.'], ['esref', 'Bilim sabırlıdır Eftu.']] },
    { t: 'Bilmiyorum. Ama öğreneceğiz.', then: [] },
  ],
});
