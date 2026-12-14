'use strict';
/* Yıldız Taşı: 3. bölüm, 4. bölüm ve finalin seçimli diyalogları (Oturum 5).
   Önemli dallar: Duman'a nasıl davrandığın, Rüzgâr Kardeşler'e verdiğin söz, Gölge'ye cevap mektubu,
   Kont Pus'tan parçayı nasıl aldığın ve Gece'yi affedip affetmediğin. Final bunlara ve en yakın dostuna göre değişir.
   Halk edebiyatından uyarlama (kamu malı): Nasreddin Hoca'nın "Ya tutarsa!" fıkrası. */

/* ---------------- Bulut Köprüleri ---------------- */
SAHNE.after('bulut', 'Duman Hava Yolları',
  ['duman', 'Beni pek istemediniz ama bulut köprülerine çıkmanın tek yolu benim. Binin. Kırgın değilim. Biraz kırgınım.', { f: 'duman_guvensiz' }],
  ['duman', 'Mesajınızı Kont Pus\'a ilettim: "Dört arkadaş geliyor." Çok kızdı. Ben de onun yerine sizi izlemeye karar verdim.', { f: 'duman_sert' }],
  ['duman', 'Asistan Duman göreve hazır! Unvanımı kartvizite yazdırdım. Kartvizit sisten olduğu için dağıldı.', { f: 'duman_asistan' }]);
SAHNE.after('bulut', 'Baktım. Bakmamam lazımdı.', {
  voice: {
    goko: 'GÖKYÜZÜ. Hayatının en havalı anı. Öyle bir şey söyle ki tarihe geçsin.',
    eftu: 'Bulut saatte kırk kilometre gidiyor. Yavaş. Çok yavaş. Ama manzara... tamam, manzara iyi.',
    mete: 'Aşağıya bakma. Bakma. Midem zaten aşağıda kaldı.',
    esref: 'Bulutun yoğunluğu bizi taşımamalı. Ama taşıyor. Bilim bazen sadece izler.',
  },
  choice: [
    { t: '(Mete\'nin elini tut)', say: false, req: { npov: 'mete' }, bond: { mete: 2 },
      then: [['anlatici', 'Mete\'nin elini tuttun. Mete gözlerini kapattı ama gülümsedi.'], ['mete', '...Teşekkürler. Bırakma, tamam mı?']] },
    { t: 'Duman, biraz daha alçaktan uçabilir miyiz?', then: [['duman', 'Tabii! ...Ama bulut için alçak, sizin için hâlâ çok yüksek.']] },
    { pov: 'mete', t: 'Arkadaşlar, aşağı bakınca dünya dönüyor. Biri bir şey anlatsın, aklım dağılsın.', bond: { goko: 2 },
      then: [['goko', 'Nasreddin Hoca göle maya çalıyormuş. "Ne yapıyorsun Hoca?" demişler. "Ya tutarsa!" demiş.'],
        ['mete', '...Ya tutarsa. Bu bulut da tutuyor. Tamam. Ben de tutunuyorum.']] },
    { pov: 'goko', t: 'Duman, beni bulutun en ucuna bırak. Rüzgârı yüzümde hissetmeliyim.', bond: { eftu: 1 },
      then: [['duman', 'Uç tehlikeli!'], ['goko', 'Havalılık hep biraz tehlikelidir.'], ['anlatici', 'Göko\'nun gözlüğü uçtu. Eftu havada yakaladı.'], ['eftu', 'Rica ederim.']] },
    { pov: 'eftu', t: 'Duman, gaza bas. Bulutların da gazı vardır, değil mi?',
      then: [['duman', 'Bulutun gazı yağmurdur. Basarsam ıslanırsınız.'], ['eftu', 'Değer.']] },
    { pov: 'esref', t: 'Duman, sis yoğunluğunu ölçebilir miyim? Bilim adına. İki dakika.', bond: { mete: 1 },
      then: [['duman', 'Gıdıklanırım ama... peki.'], ['esref', 'Sonuç: yüzde doksan su, yüzde on duygu.'], ['duman', 'O yüzde on ezme.']] },
  ],
});

/* ---------------- Bulutların üstünde ---------------- */
SAHNE.after('ara5', 'bir avokado çekirdeği kadar', {
  voice: {
    goko: 'Buradan vadi küçük görünüyor. Ama içinde kocaman bir hayat var.',
    eftu: 'Yukarıdan her yer yakın görünüyor. Her yere bir saniyede koşabilirmişsin gibi. Yalan.',
    mete: 'Avokado bahçesi buradan bir çekirdek kadar. O çekirdeği özledin.',
    esref: 'Vadinin ucunda küçük, sönük bir kule görüyorsun. Fener Burnu olabilir.',
  },
  choice: [
    { t: 'Ev buradan küçük görünüyor ama içinde herkes var. O yüzden dönmeliyiz.', bond: { mete: 1, goko: 1 },
      then: [['~mete', 'Dönünce ilk iş sofra kurarız.'], ['~goko', 'Sonra da ağaca çıkarız. Hep beraber.']] },
    { t: 'Şuraya bakın: vadinin ucunda sönük bir fener var. Mektuplar oradan geliyor olabilir.', req: { any: [{ f: 'tahmin_fener' }, { f: 'tahmin_gece' }, { f: 'ipucu_fener' }] }, tag: 'HATIRLA',
      set: { fener_goruldu: 1 }, bond: { esref: 1 },
      then: [['duman', 'Fener Burnu... Komutanım oraya hiç gitmezdi. "Orası yasak" derdi. Neden bilmem.'], ['~esref', 'Yasak bir fener. Not aldım. İki kere.']] },
    { pov: 'goko', t: 'Yıldızlara uçmak istiyordum. Ama şu an en çok buradan sizi görmek hoşuma gidiyor.', bond: { mete: 1, eftu: 1 },
      then: [['eftu', 'Göko yine duygusallaştı.'], ['mete', 'Bırak duygusallaşsın. Ben de oldum.']] },
    { pov: 'eftu', t: 'Buradan bahçeye kaç saniyede koşarım biliyor musunuz? ...Bilmiyorum. İlk defa bilmiyorum.', bond: { goko: 1 },
      then: [['goko', 'Bilmemek de güzel Eftu.'], ['eftu', 'Hayır, korkunç. Ama biraz güzel.']] },
    { pov: 'mete', t: 'Merve\'ye buradan el sallasam görür mü?', bond: { esref: 1, eftu: 1 },
      then: [['merve', '(telsizden) GÖRDÜM! Ben de sallıyorum!'], ['esref', 'Bu mesafeden görmesi imkânsız.'], ['merve', '(telsizden) Gördüm dedim!']] },
    { pov: 'esref', t: 'Bu yükseklikte bir gözlem istasyonu kursam... Hayır. Önce görev.', bond: { goko: 1 },
      then: [['duman', 'Kurarsan ben de çalışırım! Asistan olarak!']] },
  ],
});

/* ---------------- Rüzgâr Sarayı ---------------- */
SAHNE.after('ara6', 'dünyanın en büyük uçurtmasını', {
  voice: {
    goko: 'Esinti hızlı ve kendini beğenmiş. Bu sana birini hatırlatıyor mu? ...Hayır. Kesinlikle hayır.',
    eftu: 'Esinti hızlı. Senden hızlı olabilir. Bu düşünce midende bir kronometre gibi tıkırdıyor.',
    mete: 'Bir uçurtma için yıldız parçası vermek... Çocuk gibiler. Biz de çocuğuz ama.',
    esref: 'Kont Pus uçurtma sevmez, uçurtma parlamaz. O zaman bu sözü kim verdi? Sorgula.',
  },
  choice: [
    { t: 'Kont Pus\'un uçurtma sevdiğini hiç sanmıyorum. Bu sözü size kim verdi?', set: { esinti_soru: 1 },
      then: [['esinti', 'Kont Pus verdi! Yani... onun adına biri geldi... Hatırlamıyorum! Çok hızlı konuştu! Yani ben hızlı dinledim!'], ['~esref', 'Arada biri var. Not aldım.']] },
    { t: 'Size uçurtmayı biz yaparız. Parçayı verin.',
      then: [['bora', 'Siz... uçurtma... yapabilir... misiniz...'], ['~esref', 'Teorik olarak evet. Pratikte Mete ipleri yer.'], ['~mete', 'Bir kere yedim!']] },
    { pov: 'eftu', t: 'Esinti. Sen. Ben. Yarış. Şimdi.', set: { yaris_teklif: 1 }, bond: { goko: 1 },
      then: [['esinti', 'Kısa konuşuyorsun! Sevdim! Yarış kabul!']] },
    { pov: 'goko', t: 'Uçurtma mı? Ben uçurtmadan iyi uçarım. Bakın, süzülüyorum.', bond: { eftu: 1 },
      then: [['bora', 'Bu... düşmek...'], ['goko', 'Kontrollü düşmek. Süzülmenin havalı adı.']] },
    { pov: 'mete', t: 'Esinti, Bora... size ezme getirsek? Uçurtmadan daha güzel.', set: { bora_ezme: 1 }, bond: { goko: 1 },
      then: [['esinti', 'Ezme uçar mı?!'], ['mete', 'Benim elimden uçar. Ağzıma.'], ['bora', 'Ben... ezme... isterim...']] },
    { pov: 'esref', t: 'Size bir uçurtma çizimi vereyim. Aerodinamik, çift kuyruklu. Kendiniz yapın.', set: { ucurtma_cizim: 1 }, bond: { mete: 1 },
      then: [['esinti', 'Çizim mi?! Çizimden uçurtma yapamayız! ...Yapabilir miyiz?'], ['bora', 'Ben... yaparım... yavaşça...']] },
  ],
});
SAHNE.cond('ara6', 'Esinti, seninle yarışalım', { nf: 'yaris_teklif' });

/* ---------------- Üçüncü parça ---------------- */
SAHNE.after('son3', 'Uyuyordum...', {
  voice: {
    goko: 'Kandırılmış iki kardeş. Gülme. Havalı insanlar başkasının hatasına gülmez. Çok.',
    eftu: 'Kandırılmak, kaybetmenin en yavaş hali. Onlara üzüldün mü? Üzüldün.',
    mete: 'Esinti\'nin sesi titredi. Rüzgârlar da ağlar mı?',
    esref: 'Kandıran Kont Pus değil. Desen tekrar ediyor: aracı, pelerin, söz.',
  },
  choice: [
    { t: 'Kandırılmak ayıp değil. Kandırmak ayıp.', bond: { mete: 1, goko: 1 },
      then: [['esinti', '...Bunu bir yere yazacağım. Hızlıca.'], ['bora', 'Ben... de... yazarım... yavaşça...']] },
    { t: 'Size o uçurtmayı biz yapacağız. Söz.', set: { ucurtma_soz: 1 }, bond: { esref: 1, eftu: 1 },
      then: [['esinti', 'GERÇEKTEN Mİ?!'], ['~esref', 'Bu söz kayda geçti. Ben geçirdim.']] },
    { t: 'Ha! Bir uçurtma için kandırıldınız!', set: { esinti_alay: 1 }, bond: { mete: -2, goko: -1, eftu: 1 },
      then: [['esinti', '...Gülme! Sen de kandırılırdın!'], ['~mete', '{ad}, bu biraz kırıcıydı.']] },
    { pov: 'eftu', t: 'Esinti, iyi yarıştın. Gerçekten. Neredeyse kazanıyordun.', set: { esinti_dost: 1 }, bond: { goko: 1, mete: 1 },
      then: [['esinti', 'Neredeyse mi?! ...Teşekkürler. Bir dahakine kazanırım.'], ['eftu', 'Bir dahakine ben daha hızlı olurum.']] },
    { pov: 'mete', t: 'Bora, uyumak da güzel bir şey. Ben de çok uyurum. Kendini kötü hissetme.', bond: { eftu: 1, esref: 1 },
      then: [['bora', 'Sen... iyi... birisin...'], ['bora', '...Zzz.']] },
    { pov: 'goko', t: 'Rüzgâr Kardeşler, gökyüzünü birlikte koruyalım. Benim alanım, sizin eviniz.', set: { esinti_dost: 1 },
      then: [['esinti', 'Bir ittifak mı?! Hızlı bir ittifak mı?!'], ['goko', 'En hızlısı.']] },
    { pov: 'esref', t: 'Size söz vereni tarif edin: boy, ses, kıyafet. Her ayrıntı önemli.', set: { ipucu_topal: 1, ipucu_fener: 1 },
      then: [['esinti', 'Uzun pelerin! Topallıyordu! Sesi kalındı ve... çok yorgundu.'], ['bora', 'Bir de... fener... yağı... kokuyordu...'],
        ['esref', 'Topallama, fener yağı. Pıtırcık\'ın tarifiyle aynı. Aynı kişi.']] },
  ],
});

/* ---------------- Kukuletalı söz: cevap mektubu ---------------- */
SAHNE.after('mektup3', 'O da sadece bir piyon', {
  voice: {
    goko: 'Bir cevap yaz. Havalı olsun. "Sevgiler, Göko" diye bitirme. ...Belki bitir.',
    eftu: 'Cevap yazmak zaman kaybı. Ama Pıtırcık zaten burada. Dönüş yolu bedava.',
    mete: 'Mektuplar hep biraz üzgün. Bu kişiye hiç biri "nasılsın" diye sordu mu?',
    esref: 'Cevap yazmak bir iletişim kanalı açar. Bilgi toplamak için mükemmel. Belki başka şeyler için de.',
  },
  choice: [
    { t: '(Pıtırcık\'a bir cevap ver: "Kim olursan ol, yalnız değilsin.")', say: false, set: { cevap_mektup: 1 }, bond: { mete: 2, goko: 1 },
      then: [['pitircik', 'Bunu götürürüm! Nereye götüreceğimi bilmiyorum ama pelerinli beni hep buluyor zaten.'], ['~mete', 'Güzel bir mektuptu.']] },
    { t: '(Pıtırcık\'a bir cevap ver: "Kuleye çıkacağız. Bizi durduramazsın.")', say: false, set: { cevap_meydan: 1 }, bond: { eftu: 1, mete: -1 },
      then: [['pitircik', 'Tehdit mektubu mu taşıyacağım? İlk haftamda?! Peki...'], ['~eftu', 'Kısa ve net. Beğendim.']] },
    { t: 'Cevap yazmayalım. Kim olduğunu kendimiz bulacağız.', bond: { esref: 1 }, then: [['~esref', 'Gizli kalmak da bir strateji. Kabul.']] },
    { pov: 'esref', t: '(Cevap yaz: "Üç soru: Neden? Neden şimdi? Neden fener?")', say: false, set: { cevap_mektup: 1, cevap_soru: 1 }, bond: { goko: 1 },
      then: [['pitircik', 'Soru mektubu! Cevabını da getireyim mi?'], ['esref', 'Evet. Lütfen. Bilim adına.']] },
    { pov: 'mete', t: '(Cevap yaz: "Bir gün soframa gel. Ezme benden.")', say: false, set: { cevap_mektup: 1, cevap_ezme: 1 }, bond: { goko: 1, eftu: 1, esref: 1 },
      then: [['pitircik', 'Davetiye mi?! Bu taşıdığım en güzel mektup!']] },
    { pov: 'goko', t: '(Cevap yaz: "Gökyüzü herkese yeter. Işık da.")', say: false, set: { cevap_mektup: 1 }, bond: { mete: 1, esref: 1 },
      then: [['pitircik', 'Şiir gibi! Okurken dikenlerim diken diken oldu. Yani daha da.']] },
    { pov: 'eftu', t: '(Cevap yaz: "Sorun neyse yüz yüze söyle. Mektup çok yavaş.")', say: false, set: { cevap_mektup: 1, cevap_yuzyuze: 1 }, bond: { goko: 1 },
      then: [['pitircik', 'Ben de yavaşım ama... götürürüm.'], ['eftu', 'Sen hariç. Sen iyi bir postacısın.']] },
  ],
});

/* ---------------- Kulenin uğultusu ---------------- */
SAHNE.cond('zipzip2', '...Geç kaldınız.', { nf: ['cevap_mektup', 'cevap_meydan'] });
SAHNE.after('zipzip2', '...Geç kaldınız.',
  ['golge', '(yukarıdan, belli belirsiz) ...Mektubunu okudum. Teşekkür ederim. Ama yine de geç kaldınız.', { f: 'cevap_mektup' }],
  ['golge', '(yukarıdan, belli belirsiz) ..."Bizi durduramazsın" demiştiniz. Göreceğiz.', { f: 'cevap_meydan', nf: 'cevap_mektup' }]);
SAHNE.after('zipzip2', 'Lütfen herkes duymuş olsun.', {
  voice: {
    goko: 'Karanlıktan gelen bir ses. Bir lider cevap verir.',
    eftu: 'Ses yukarıdan geldi. Yukarısı hedef. Konuşmak gecikme.',
    mete: 'Kalbin hızlandı. Ama ses... üzgün gibiydi.',
    esref: 'Yaşlı bir ses. Topallayan, fener yağı kokan, yaşlı biri. Desen tamamlanıyor.',
  },
  choice: [
    { t: '(Yukarı seslen) Kimsin? Göster kendini!', say: false,
      then: [['anlatici', 'Sesin taş duvarlarda yankılandı. Cevap gelmedi. Sadece uzakta bir fener camı şıngırdadı.']] },
    { t: '(Yukarı seslen) Gece! Fener Bekçisi sensin, değil mi?', say: false, req: { f: 'tahmin_gece' }, set: { gece_isim: 1 }, bond: { esref: 2 },
      then: [['anlatici', 'Uzun bir sessizlik oldu. Sonra yukarıdan çok kısık bir ses geldi.'], ['golge', '...Uzun zamandır kimse adımı söylememişti.'], ['~esref', 'Bulduk. Hipotez doğrulandı.']] },
    { pov: 'mete', t: '(Yukarı seslen) Yalnızsan bizimle konuşabilirsin. Kızmıyoruz. Yani biraz kızıyoruz ama konuşabilirsin.', say: false, set: { mete_cagri: 1 }, bond: { goko: 1, eftu: 1 },
      then: [['anlatici', 'Bir an merdivenlerde bir fener ışığı titredi. Sonra söndü.'], ['goko', 'Bir şey hissetti. Ben gördüm.']] },
    { pov: 'eftu', t: 'Geç kalmadık. Biz hiçbir şeye geç kalmayız.', bond: { goko: 1 }, then: [['goko', 'Bu kuledeki en havalı cümleydi. Kıskandım.']] },
    { pov: 'goko', t: 'Geç kalmak diye bir şey yok. Yıldızların ışığı bile bize yıllar sonra ulaşıyor.', bond: { esref: 1 },
      then: [['esref', 'Bu... astronomik olarak doğru. Şaşırdım.']] },
    { pov: 'esref', t: 'Zıpzıp, uğultuya göre motor tam üç kat yukarıda. Kapatma anahtarını hazır tutuyorum.', set: { anahtar_hazir: 1 }, bond: { goko: 1 },
      then: [['zipzip', 'Üç kat mı? Kulaklarım o kadar iyi değil! ...Ama haklısın. VRAAK.']] },
  ],
});

/* ---------------- Saksıdaki dedikoducu ---------------- */
SAHNE.after('ara7', 'Kont Pus karanlıkta yalnız kalmamak için', {
  voice: {
    goko: 'Kötü adamın üzgün bir hikâyesi varmış. Havalı insanlar bunu da hesaba katar.',
    eftu: 'Üzgün hikâye savaşı yavaşlatır. Ama... duymak istiyorsun.',
    mete: 'Gece lambasıyla konuşan bir baykuş. Göğsünde bir şey sıkıştı. Açlık değil bu.',
    esref: 'Motivasyon anlaşıldı. Geriye tek soru kalıyor: bu fikri ona kim verdi?',
  },
  choice: [
    { t: 'Kont Pus\'a hâlâ kızgınım. Ama yalnızlığını anlayabiliyorum.', bond: { mete: 1 }, then: [['~mete', 'Ben de.']] },
    { t: 'Yalnız olmak kimseye her şeyi yapma hakkı vermez.', bond: { eftu: 1 }, then: [['~eftu', 'Katılıyorum. Hızlıca katılıyorum.']] },
    { pov: 'mete', t: 'Fidan, Kont Pus en çok neyi sever? Ona bir şey götürmek istiyorum.', set: { pus_iyigece: 1 },
      then: [['agac', 'Sıcak süt. Bal. Bir de birinin ona "iyi geceler" demesi. Ben söylemedim ama.'], ['mete', 'Bunu aklımda tutacağım.']] },
    { pov: 'goko', t: 'Fidan, kulenin tepesinden yıldızlar görünüyor mu?', set: { pus_yildiz: 1 },
      then: [['agac', 'Görünüyor. Ama Kont Pus hiç bakmaz. Gece gökyüzüne bakmaktan korkar. Ben söylemedim ama.'], ['goko', 'O zaman ona yıldızları ben göstereceğim.']] },
    { pov: 'eftu', t: 'Fidan, tepeye en kısa yol hangisi?',
      then: [['agac', 'Merdiven. Başka yolu yok. Ben söylemedim ama herkes biliyor.'], ['eftu', 'Merdivenleri ikişer ikişer çıkarım.']] },
    { pov: 'esref', t: 'Fidan, Kont Pus\'a fener yağı kokan biri geliyor mu?', set: { ipucu_danisman: 1 },
      then: [['agac', 'Geliyor! Her gece. Kont Pus ona "danışmanım" diyor. Ben söylemedim ama.'], ['esref', 'Danışman. Gölge, Kont Pus\'un danışmanı. Desen kesinleşti.']] },
  ],
});

/* ---------------- Kulenin tepesi ---------------- */
SAHNE.after('ara8', 'Sadece karanlık çok... karanlık!', {
  voice: {
    goko: 'Son savaştan önceki konuşma. Tarihî an. Sözlerini dikkatli seç.',
    eftu: 'Konuşma bitti, savaş başlıyor. Son cümleni seç ve koş.',
    mete: 'Kont Pus korkuyor. Sen de korkuyorsun. Bunu söylemek savaşı değiştirmez ama bir şeyi değiştirir.',
    esref: 'Kont Pus\'un korkusu gerçek. Ama ona taşı birinin önerdiğine dair güçlü kanıtlar var. Söyle mi, sakla mı?',
  },
  choice: [
    { t: 'Kont Pus, karanlıktan korkmak normal. Ama taşı çalmak değil.', set: { pus_anla: 1 }, bond: { mete: 1, goko: 1 },
      then: [['pus', '...Normal mi? Kimse bana bunun normal olduğunu söylememişti.'], ['pus', 'HAYIR! Beni yumuşatamazsın! HU-HUU!']] },
    { t: 'Hazır ol Kont Pus. Terlik geliyor.', bond: { eftu: 1 },
      then: [['pus', 'O terlik! Peruğumun baş düşmanı!'], ['~eftu', 'Peruğunu tut, başlıyoruz!']] },
    { t: 'Taşı almanı sana biri önerdi, değil mi? Pelerinli bir danışman.', req: { any: [{ f: 'ipucu_danisman' }, { f: 'esinti_soru' }, { f: 'tahmin_gece' }] }, tag: 'HATIRLA',
      set: { pus_danisman: 1 }, bond: { esref: 2 },
      then: [['pus', 'Nereden... biliyorsun? Danışmanım beni hiç yanıltmadı! ...Yanıltmadı, değil mi?'], ['~esref', 'Şüphe tohumu ekildi.']] },
    { pov: 'mete', t: '(Cebinden bir kavanoz bal çıkar) Bunu sana getirdim. Savaştan sonra yersin.', say: false, set: { pus_bal: 1 }, bond: { goko: 1, eftu: 1 },
      then: [['pus', 'Bal mı?! ...Savaştan sonra mı? Kazanırsam yerim! Kaybedersem... yine yerim!'], ['goko', 'Mete savaşı balla kazanmaya çalışıyor. Ve işe yarıyor gibi.']] },
    { pov: 'goko', t: 'Savaştan sonra seninle yıldızlara bakacağım. Karanlık o kadar korkunç değil, göreceksin.', set: { pus_yildiz: 1 }, bond: { mete: 1, esref: 1 },
      then: [['pus', 'Yıldızlar mı? Onlar karanlığın içinde.'], ['goko', 'Karanlık olmasa görünmezlerdi.'], ['pus', '...HU-HUU! Felsefe yapma! Savaş!']] },
    { pov: 'eftu', t: 'Bu savaşı doksan saniyede bitireceğim.', bond: { goko: 1 },
      then: [['pus', 'Doksan saniye mi?! Ben bu kadar hızlı yenilmem!'], ['eftu', 'Görürüz.']] },
    { pov: 'esref', t: 'Kont Pus, gece lamban kaç lümen? Söyle, sana daha iyisini yapacağım.', set: { esref_lamba: 1 }, bond: { mete: 1 },
      then: [['pus', 'Lümen mi?! ...Kırk. Kırk lümen. Çok az, değil mi?'], ['esref', 'Çok az. Savaştan sonra konuşacağız.']] },
  ],
});

/* ---------------- Son parça: Kont Pus'tan parçayı nasıl alacaksın? ---------------- */
SAHNE.after('son4', 'Karanlıkta... çok yalnızım...', {
  voice: {
    goko: 'Kazandın. Şimdi nasıl kazandığını herkes hatırlayacak.',
    eftu: 'Parça orada. Uzan, al, bitir. ...Ama neden elin gitmiyor?',
    mete: 'Kont Pus\'un sesi Duman\'ın sesine benziyor. O ilk gün Duman da böyle titriyordu.',
    esref: 'Mini Yıldız Lambası cebinde. Bunun için yapmıştın. Şimdi zamanı mı?',
  },
  choice: [
    { t: 'Parçayı zorla almayacağız Kont Pus. Ama vadinin ona ihtiyacı var.', set: { pus_nazik: 1 }, bond: { mete: 1 }, then: [] },
    { t: '(Parçayı Kont Pus\'un kanatlarından çekip al)', say: false, set: { zorla_al: 1 }, bond: { mete: -2, esref: -1, eftu: 1 },
      then: [['anlatici', 'Parçayı kanatlarının arasından çektin. Kont Pus hiç direnmedi. Sadece başını eğdi.'], ['pus', '...Biliyordum. Herkes sonunda alıp gidiyor.'],
        ['~mete', '{ad}... bu çok sertti.'], ['~esref', 'Taş bizde ama bir şey eksik gibi.']] },
    { pov: 'mete', t: '(Kont Pus\'un yanına otur) Biraz böyle oturalım. Acele yok.', say: false, set: { pus_nazik: 1, pus_otur: 1 }, bond: { goko: 1, esref: 1, eftu: -1 },
      then: [['anlatici', 'Mete, Kont Pus\'un yanına oturdu. Bir süre kimse konuşmadı. Sadece kulenin rüzgârı esti.'], ['pus', '...Neden gitmiyorsun?'], ['mete', 'Yalnız kalma diye.']] },
    { pov: 'eftu', t: 'Kont Pus. Parçayı ver. Lütfen. ...Bak, "lütfen" dedim, bu benim için çok yavaş bir kelime.', set: { pus_nazik: 1 }, bond: { goko: 1, mete: 1 },
      then: [['pus', '...Senden "lütfen" duymak, parçayı vermekten daha şaşırtıcı.']] },
  ],
});
SAHNE.after('son4', 'Kimse bana hediye vermemişti',
  ['pus', 'Bir de sen... İlk gün bana ezme teklif etmiştin. Hatırlıyorum. Kimse bana bir şey teklif etmemişti.', { f: 'pus_ezme' }],
  ['pus', 'Danışmanım bu taşın beni kurtaracağını söylemişti. Belki... beni de kandırdı.', { f: 'pus_danisman' }],
  ['goko', 'Kont Pus, söz verdiğim gibi: yukarı bak. Yıldızlar.', { f: 'pus_yildiz' }],
  ['pus', '...Çok güzeller. Hiç bakmamıştım. Karanlıkta bile parlıyorlar.', { f: 'pus_yildiz' }],
  ['pus', 'Balı da şimdi yiyebilir miyim?', { f: 'pus_bal' }], ['mete', 'Hepsi senin.', { f: 'pus_bal' }],
  ['esref', 'Bu arada lamban kırk değil, dört yüz lümen. On kat daha parlak.', { f: 'esref_lamba' }]);
SAHNE.cond('son4', 'Tamam... Tamam! Parçayı alın.', { nf: 'zorla_al' });
SAHNE.after('son4', 'Tamam... Tamam! Parçayı alın.',
  ['pus', 'Lambayı alıyorum. Parçayı zaten aldınız. Ama... şenliğe ben de gelebilir miyim? Bir kere... Lütfen?', { f: 'zorla_al' }]);

/* ---------------- Gölgenin yüzü: Gece ile yüzleşme ---------------- */
delete STORY.gece.castAt;
STORY.gece.cast = ['pus', 'golge'];
SAHNE.after('gece', 'Ama seni değil... beni.', {
  voice: {
    goko: 'Kukuletalı figür. Yüzleşme anı. Doğru cümleyi seç; bu an anlatılacak.',
    eftu: 'Kukuletayı indirmesini mi bekleyeceğiz? Sen indir. Lafla.',
    mete: 'Bu sesi tanıyorsun. Mektuplardaki üzgün ses. Kızmak istiyorsun ama kızamıyorsun.',
    esref: 'Bütün ipuçları masada: topallama, fener yağı, jeton, su damgası, danışman. Söyle.',
  },
  choice: [
    { t: 'Kimsin sen?', then: [] },
    { t: 'Gece. Fener Bekçisi. Kukuletanı indirebilirsin. Seni tanıyoruz.', req: { any: [{ f: 'tahmin_gece' }, { f: 'gece_isim' }, { f: 'ipucu_bekci' }] }, tag: 'HATIRLA',
      set: { gece_bilindi: 1 }, bond: { esref: 2, goko: 1 },
      then: [['golge', '...Nasıl?'], ['~esref', 'Tosun Dede, jeton, fener yağı, topallama. Hepsini birleştirdik.'], ['golge', 'Otuz yıldır kimse beni hatırlamamıştı. Siz ise aradınız.']] },
    { t: '"Yalnız değilsin" diye yazmıştık. Hâlâ geçerli.', req: { f: 'cevap_mektup' }, set: { gece_mektup: 1 }, bond: { mete: 2 },
      then: [['golge', '...Mektubunuzu her gece okudum.'], ['~mete', 'O mektubu ben de imzaladım. Kafamda.']] },
    { pov: 'eftu', t: 'Kukuletanı indir. Saklanmak çok uzun sürüyor.', then: [['golge', '...Haklısın. Çok uzun sürdü.']] },
    { pov: 'mete', t: 'Kim olursan ol... ilk mektubundan beri seni merak ediyordum. Nasılsın?', set: { gece_nasil: 1 }, bond: { goko: 1, eftu: 1, esref: 1 },
      then: [['golge', 'Nasılsın mı? ...Bunu bana en son ne zaman sordular, hatırlamıyorum.']] },
    { pov: 'goko', t: 'Pelerin havalı. Ama yüzünü görmeden konuşamayız. Liderler yüz yüze konuşur.',
      then: [['golge', 'Lider mi? ...Bir zamanlar ben de vadinin yolunu gösterirdim.']] },
  ],
});
SAHNE.before('gece', 'Figür kukuletasını indirdi', { cast: ['pus', 'gece'] });
SAHNE.after('gece', 'Mektupları da sen yazdın.',
  ['gece', 'İlk mektubumu yırttığınızı biliyorum. İyi ettiniz. O mektup yırtılmayı hak ediyordu.', { f: 'mektup_yirt' }],
  ['gece', '"Neden, neden şimdi, neden fener" diye sormuştunuz. Cevap basit: unutulmaktan korktum.', { f: 'cevap_soru' }],
  ['gece', '"Yüz yüze söyle" yazmıştınız. İşte buradayım. Yüz yüze.', { f: 'cevap_yuzyuze' }]);
SAHNE.after('gece', '"selam" çok zor bir kelime', {
  voice: {
    goko: 'Şimdi söyleyeceğin şey, vadinin bu kişiyi nasıl hatırlayacağını belirleyecek. Havalılık değil, doğruluk zamanı.',
    eftu: 'Kızgınsın. Hakkın da var. Ama kızgınlık seni yavaşlatır. Hep yavaşlatır.',
    mete: 'Bu kişi kötü şeyler yaptı. Ama yalnızdı. İkisi de doğru. Hangisini söyleyeceksin?',
    esref: 'Sorumluluk ve affetmek birbirini dışlamaz. Bilimsel olarak ikisi aynı anda mümkün.',
  },
  choice: [
    { t: 'Seni affediyoruz. Feneri birlikte yeniden yakalım.', set: { gece_affet: 1 }, bond: { mete: 2, goko: 1 },
      then: [['gece', 'Affetmek... Bu kadar kolay mı?'], ['~goko', 'Kolay değil. Ama doğru.']] },
    { t: 'Önce hayvanlardan ve vadiden özür dilemelisin. Sonra feneri yakarız.', set: { gece_ozur: 1 }, bond: { esref: 2, eftu: 1 },
      then: [['gece', '...Haklısın. Özür dilerim. Pıtırcık\'tan, kuzenlerinden, Duman\'dan, Rüzgâr Kardeşler\'den. Herkesten.'], ['~esref', 'Sorumluluk almak affedilmenin ilk adımı. Kabul ediyorum.']] },
    { t: 'Kızgınım. Çok kızgınım. Ama yine de sana yardım edeceğiz.', set: { gece_ofke: 1 }, bond: { eftu: 2, mete: -1 },
      then: [['gece', 'Kızgın olmalısın. Ben de kendime kızgınım.'], ['~eftu', 'Dürüst. Beğendim.']] },
    { pov: 'mete', t: 'Bir gün soframa gel. Ezme benden, dert senden. Otuz yılın dertlerini dinlerim.', set: { gece_affet: 1, gece_sofra: 1 }, bond: { goko: 1, eftu: 1, esref: 1 },
      then: [['gece', '...Bu teklif otuz yılda aldığım en güzel şey.']] },
    { pov: 'esref', t: 'Feneri yakmak için bir planım var. Bir şartla: sen de çalışacaksın. Bekçi olarak.', set: { gece_affet: 1, gece_bekci: 1 }, bond: { goko: 1, mete: 1 },
      then: [['gece', 'Bekçi olarak mı? ...Yeniden mi?'], ['esref', 'Yeniden. Mini Yıldız Lambası teknolojisi artı senin otuz yıllık tecrüben.']] },
    { pov: 'goko', t: 'Fenerin ışığı da bir yıldız gibi. Vadinin iki yıldızı olacak: biri gökte, biri burada.', set: { gece_affet: 1, gece_yildiz: 1 }, bond: { mete: 1, esref: 1 },
      then: [['gece', 'İki yıldız... Hiç böyle düşünmemiştim.']] },
    { pov: 'eftu', t: 'Hızlıca: özür dile, feneri yakalım, şenliğe gidelim. Tamam mı?', set: { gece_ozur: 1 }, bond: { goko: 1 },
      then: [['gece', '...Özür dilerim. Hızlıca. Ama içtenlikle.'], ['eftu', 'Kabul edildi.']] },
  ],
});
SAHNE.cond('gece', 'O zaman şöyle yapalım: makineyi kapatırım', { nf: 'gece_bekci' });
SAHNE.cond('gece', 'Taşın ışığı yukarıda, fenerinki aşağıda', { nf: 'gece_bekci' });
SAHNE.cond('gece', 'Biri kızgın kalır, üçü affeder', { nf: 'gece_ofke' });
SAHNE.after('gece', 'Biri kızgın kalır, üçü affeder',
  ['~mete', 'Dört kişiyiz. Hepimiz biraz kızgınız. Ama dördümüz de buradayız. Bu önemli.', { f: 'gece_ofke' }]);

/* ---------------- Final ---------------- */
SAHNE.after('final', 'Bunu... sevdim. Hu-huu!',
  ['pus', 'Bir de... Göko bana yıldızları gösterdi. Artık her gece bakıyorum.', { f: 'pus_yildiz' }],
  ['pus', 'Taşı benden zorla aldığınız gün çok üzüldüm. Ama bu şenlik o günü unutturdu. Neredeyse.', { f: 'zorla_al' }],
  ['duman', 'Ben artık resmî asistanım! Unvanım var! Kartvizitim yine dağıldı!', { f: 'duman_asistan' }],
  ['duman', 'İlk gün bana sert davranmıştınız. Ama sonra arkanızdan uçmama izin verdiniz. Bu da bir tür arkadaşlık.', { any: [{ f: 'duman_sert' }, { f: 'duman_guvensiz' }] }],
  ['esinti', 'Uçurtma! Söz verdiğiniz uçurtma! Gerçekten yaptınız mı?!', { f: 'ucurtma_soz' }],
  ['~esref', 'Yaptık. Çift kuyruklu. Mete ipini sadece bir kere yedi.', { f: 'ucurtma_soz' }],
  ['esinti', '{ad}, bana güldüğün günü unutmadım! ...Ama bugün affettim. Bugün herkes affediliyor.', { f: 'esinti_alay' }],
  ['bora', 'Ezme... çok... güzel...', { f: 'bora_ezme' }],
  ['merve', 'Bir de takımın resmî haritacısı oldum! {ad} söz vermişti!', { f: 'merve_harita' }]);
SAHNE.after('final', 'Bu gece vadide kimse yolunu kaybetmeyecek.',
  ['gece', 'Bana hâlâ biraz kızgın olduğunuzu biliyorum. Hak ediyorum. Ama feneri her gece sizin için de yakacağım.', { f: 'gece_ofke' }],
  ['gece', 'Bu sabah vadideki herkesten tek tek özür diledim. Pıtırcık\'ın kuzenlerinden biri dikenleriyle sarıldı. Acıdı ama güzeldi.', { f: 'gece_ozur' }],
  ['mete', 'Gece, sofrada yerin hazır. Ezme benden.', { f: 'gece_sofra' }], ['gece', 'Otuz yıl sonra ilk kez bir sofradayım.', { f: 'gece_sofra' }],
  ['gece', 'Fener Bekçisi Gece göreve döndü. Asistanım Eşref.', { f: 'gece_bekci' }], ['esref', 'Ortak! Ortak dedik!', { f: 'gece_bekci' }],
  ['gece', 'Göko\'nun dediği gibi: vadinin artık iki yıldızı var.', { f: 'gece_yildiz' }]);
SAHNE.replace('final', 'bu terlik artık bir efsane. Bizde kalsa?', {
  voice: {
    goko: 'Terlik. Efsanevi terlik. Ona veda etmek... Hayır. Edemezsin.',
    eftu: 'Terlik en hızlı silahımızdı. Bırakma.',
    mete: 'Terlik Melisa\'nın. Ama yolculukta bir gece yastığın oldu.',
    esref: 'Terliğin aerodinamiği müzelik. Bilim adına.',
  },
  choice: [
    { t: 'Terlik sende kalsın Melisa. O senin şampiyonun.', set: { terlik_iade: 1 },
      then: [['melisa', 'Teşekkür ederim. Ama gerekirse gelip yine alırsınız.']] },
    { t: 'Melisa... bu terlik artık bir efsane. Bizde kalsa?', then: [['melisa', 'Peki. Ama sadece iyi işler için.']] },
    { pov: 'esref', t: 'Terliği vadi müzesine bağışlayalım. Etiketini ben yazarım: "Vadiyi kurtaran terlik."', set: { terlik_muze: 1 },
      then: [['melisa', 'Müze mi? ...Çok güzel fikir.'], ['esref', 'Bilimsel olarak bu terlik vadinin kurtarılmasında yüzde 61 rol oynadı.']] },
    { pov: 'mete', t: 'Terlik senin ama... bir gece yastığım oldu. Anısı bende kalsın, yeter.',
      then: [['melisa', 'Terlik yastık mı oldu?! ...Peki. Çok tatlı.']] },
  ],
});
SAHNE.replace('final', 'Peki. Ama sadece iyi işler için.');   // cevap artık seçeneklerin içinde
SAHNE.cond('final', 'Bilimsel olarak bu terlik vadinin', { nf: 'terlik_muze' });
SAHNE.before('final', 'Ve dört yakın arkadaş, Göko, Eftu, Mete ve Eşref', {
  if: { maxbond: 4 },
  then: [['$dost', '{ad}... Bu macerada en çok seninle gurur duydum. Her seçimin doğru değildi belki ama hep yanımızdaydın.'],
    ['@', 'Siz de hep benim yanımdaydınız {dost}. Hepiniz.']],
  else: [['$dost', '{ad}, bazı kararlarına hâlâ biraz kızgınım. Ama yine de buradayız. Dört kişi. Bu bize yeter.'],
    ['@', 'Yeter de artar bile.']],
},
['goko', 'Ve bu sefer ağaçtan inmek istemiyorum. Çünkü yıldızlar da, siz de buradasınız.', { pov: 'goko' }],
['ic', 'Bu cümle gerçekten havalıydı. Bu sefer ben bir şey eklemeyeceğim.', { pov: 'goko' }],
['eftu', 'Bütün macera kaç dakika sürdü biliyor musunuz? ...Bilmiyorum. Saymadım. İlk defa saymadım.', { pov: 'eftu' }],
['ic', 'Kronometre durdu. Bazı anlar ölçülmez.', { pov: 'eftu' }],
['mete', 'Karanlıktan hâlâ korkuyorum. Ama artık biliyorum: karanlıkta da sofra kurulabiliyor. Yeter ki herkes gelsin.', { pov: 'mete' }],
['ic', 'Guruldamıyorum. İlk defa tokum. Sadece yemekten değil.', { pov: 'mete' }],
['esref', 'Hipotez: arkadaşlık bilinen en güçlü kuvvettir. Kanıt: bu gece. Sonuç: hipotez doğrulandı.', { pov: 'esref' }],
['ic', 'Bu deney tekrarlanabilir. Her gece. Bu ağaçta.', { pov: 'esref' }]);
