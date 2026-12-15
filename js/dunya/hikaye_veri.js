'use strict';
/* Yıldız Taşı: Phase 4 hikâye verisi (Fısıltı Ormanı örnek içeriği). Kod değil veri: metinler ve koşullar burada değişir.
   Koşul dili: js/dunya/anlati.js başındaki tablo. Ton: NARRATIVE > 1 ve 7 (kuru mizah, karakterden; şaka yok; küfür karaktere göre).
   Telsiz satırı ~80 harf, sahne satırı ~130 harf. */
const HIKAYE_VERI = {
  /* ---------------- tepki havuzu (4.2) ---------------- */
  tepki: [
    /* oda girişi telsizleri (tetik: oda) */
    { id: 'kayin_dibi_uc', kanal: 'telsiz', tetik: 'oda:kayin_dibi', grup: 'kayin_dibi', oncelik: 2,
      satirlar: [['esref', 'Kayının dibindeyim. Gövdesi oyuk, içinden yukarı çıkılıyor. Önden gidiyorum.'], ['eftu', 'Doğuda sisli bir geçit var. Mete orada olmalı. Ses vermiyor.'], ['mete', 'Buradayım. Cızırtıdan duymadım.']] },
    { id: 'kayin_dibi_iki', kanal: 'telsiz', tetik: 'oda:kayin_dibi', grup: 'kayin_dibi', oncelik: 1,
      satirlar: [['esref', 'Kayının dibindeyim. Gövdesi oyuk, içinden yukarı çıkılıyor. Önden gidiyorum.'], ['goko', 'Diğerleri?'], ['esref', 'Telsiz sessiz. Teorik olarak menzil dışındalar.']] },
    { id: 'gecit_mete', kanal: 'telsiz', tetik: 'oda:sisli_gecit', grup: 'gecit', oncelik: 2,
      satirlar: [['mete', 'Göko, o ışık sen misin? Duvarın öbür yanındayım. Su sesi var. Ya da bir şeyin nefesi.'], ['goko', 'Duvar örülmüş. Geçemiyorum.'], ['mete', 'İşaretin yanında dur, beni çağır. Buradan yıkarım.']],
      alt: { kirik: [['mete', '...Göko? Duvarın öbür yanındayım.'], ['goko', 'Duvar örülmüş.'], ['mete', 'Biliyorum. Çağırırsan gelirim. Belki.']] } },
    { id: 'gecit_yalniz', kanal: 'telsiz', tetik: 'oda:sisli_gecit', grup: 'gecit', oncelik: 1, kosul: ['!ekip:mete'],
      satirlar: [['goko', 'Duvar örülmüş. Mete burada olmalıydı. Bu sefer kendim açacağım.']] },
    /* olay telsizleri (tetik: olay) */
    { id: 'fener_eftu', kanal: 'telsiz', tetik: 'olay:fener',
      satirlar: [['eftu', 'Göko, ışık mı yaktın? Sisin üstünden görünüyor.'], ['goko', 'Bir fener buldum.'], ['eftu', 'Az yak. Karanlıkta bir şey ışıkları sayıyor.']] },
    { id: 'saadet_esref', kanal: 'telsiz', tetik: 'olay:ad_saadet',
      satirlar: [['esref', 'Göko, sesin bir an gitti. Kiminle konuşuyordun?'], ['goko', 'Kimseyle.']] },
    { id: 'kuzey_donus', kanal: 'telsiz', tetik: 'olay:eftu_kuzey_bitti',
      satirlar: [['eftu', 'Kuzey yolu temiz. Dönüyorum.'], ['goko', 'Sandıklarda ne vardı?'], ['eftu', 'Şenlik malları. Bir şey yok.']],
      alt: { kirik: [['eftu', 'Kuzey yolu temiz.'], ['goko', 'Sandıklarda ne vardı?'], ['eftu', 'Hiçbir şey.']] } },
    { id: 'mete_ilk_olum', kanal: 'telsiz', tetik: 'olay:ilk_bitir',
      satirlar: [['mete', 'Göko. Az önce biri bir ad söyledi, sonra sustu.'], ['mete', 'Senin tarafta biri öldü mü?'], ['goko', 'Sisli biriydi.'], ['mete', 'Hı. Sisliydi.']] },
    { id: 'mete_ilk_bagis', kanal: 'telsiz', tetik: 'olay:ilk_bagisla',
      satirlar: [['mete', 'Fısıltılardan biri sustu. Ölmek gibi değil ama.'], ['mete', 'Uyanmak gibi. Ne yaptın?'], ['goko', 'Fenerle baktım. Hepsi bu.']] },
    { id: 'eftu_asker', kanal: 'telsiz', tetik: 'olay:ilk_birak',
      satirlar: [['eftu', 'Kuzeyde bir asker kaçıyor. Silahsız, tek başına. Senin işin mi?'], ['goko', 'Bıraktım.'], ['eftu', 'Kont onu bırakmaz. Bunu bil.']] },
    { id: 'borazan_esref', kanal: 'telsiz', tetik: 'olay:borazan',
      satirlar: [['esref', 'Bir borazan duydum. Saray borazanı. Teorik olarak ormanda Saray yok.'], ['goko', 'Teorik olarak.']] },
    { id: 'mete_infaz', kanal: 'telsiz', tetik: 'olay:muhafiz_infaz',
      satirlar: [['mete', 'Biri yalvardı. Adını söyledi. Sonra sustu.'], ['mete', 'Göko... o sen miydin?'], ['goko', 'Asker mızrağını bırakmamıştı, arkamı dönsem saplayacaktı, başka yolu yoktu.'], ['mete', 'Hı.']] },
    /* rastgele telsizler (tetik yok; en az HIKAYE_AYAR.telsiz.bosluk arayla; öncelik sırası) */
    { id: 'eftu_saray', kanal: 'telsiz', gerek: ['oda:kamp'],
      satirlar: [['eftu', 'Kuzey yolunda Saray askerleri var. Mühürlü sandık taşıyorlar. Şenlik sandığı gibi.'], ['goko', 'Kaç kişi?'], ['eftu', 'Altı. Dördü uyanık.']] },
    { id: 'esref_sis', kanal: 'telsiz', gerek: ['oda:kayin_dibi'],
      satirlar: [['esref', 'Ölçüme göre sis her saat biraz daha yukarı çıkıyor.'], ['esref', 'Ölçümüme güvenmiyorum. Bu da yeni.']] },
    { id: 'eftu_saat', kanal: 'telsiz', kosul: [a => a.kosul('oda:kayin_govde') || a.kosul('oda:dusus')],
      satirlar: [['eftu', 'Saatim durdu. Kaç saattir yürüyoruz?'], ['goko', 'Bilmiyorum.'], ['eftu', 'Saat durmaz. Bu saat hiç durmadı.']] },
    { id: 'mete_ad', kanal: 'telsiz', gerek: ['kapi:sisli_gecit_C'],
      satirlar: [['mete', 'Göko. Burada biri bir ad söylüyor. Durmadan.'], ['goko', 'Seninki mi?'], ['mete', 'Değil. Keşke olsaydı.']] },
    { id: 'eftu_donus_soru', kanal: 'telsiz', kosul: ['ad>=1'],
      satirlar: [['eftu', 'Göko... Merve\'yi bulunca hemen köye mi dönüyoruz?'], ['goko', 'Neden?'], ['eftu', 'Sordum sadece.']] },
    { id: 'mete_mesafe', kanal: 'telsiz', gerek: ['olay:muhafiz_infaz'], kosul: ['iliski:bag:goko-mete.korku>=15'],
      satirlar: [['mete', 'Telsizi açık tutuyorum. Ama konuşmak istemiyorum, Göko. Bir süre.']] },
    { id: 'mete_yakin', kanal: 'telsiz', gerek: ['olay:ilk_bagisla'], kosul: ['iliski:bag:goko-mete.guven>=60'],
      satirlar: [['mete', 'Göko. Sana bir şey diyeceğim. Telsizde değil.'], ['goko', 'Ne?'], ['mete', 'Sonra. Yüz yüze.']] },
    /* kamp konuşmaları (kayıt fenerinin başında; kim: bekleyen arkadaş, oda: hangi fener) */
    { id: 'kamp_esref', kanal: 'kamp', kim: 'esref', oda: 'kayin_dal', oncelik: 1,
      satirlar: [
        ['esref', 'Geldin. Kulübenin kapısı dışarıdan çivilenmiş. Biri içeridekini kilitlemiş, kaçmasın diye.'],
        ['goko', 'İçeride ne var?'],
        ['esref', 'Yarım bir mektup. Bir de fener. İkisine de dokunmadım; senin baban için yazılmış gibi.'],
        ['esref', 'Işık Ölçer burada saçmalıyor. Ya ölçer bozuk ya da bu ormanda bir şey ışığı yiyor.'],
        ['goko', 'Merve?'],
        ['esref', 'Kayının tepesinde küçük ayak izleri vardı. Sonra yoktu. Kovuktan aşağı inmiş olabilir.'],
        ['esref', 'Eftu telsizde sana bir şey sordu mu? Bir paket hakkında... Boş ver. Teorik olarak hiçbir şey.'],
        ['goko', 'Yalnız kalma.'],
        ['esref', 'Teorik olarak hepimiz yalnızız şu an, Göko. Ben Kule\'nin ışığını izleyeceğim.'],
      ] },
    /* Eftu, Kuzey Yolu'ndan sonra Orman Kenarı'nın fenerinde. Göko kamptaki el izini gördüyse yüzleşebilir. */
    { id: 'kamp_eftu', kanal: 'kamp', kim: 'eftu', oda: 'kenar', oncelik: 2, gerek: ['olay:eftu_kuzey_bitti'],
      satirlar: [
        ['eftu', 'Kuzey yolundan döndüm. Ayaklarım ıslak, kafam kuru. Ne soracaksan sor.'],
        ['goko', 'Sandıklar. Şenlik malı dedin.'],
        ['eftu', 'Dedim.'],
      ],
      sor: { soru: ['goko', '...'], secenekler: [
        { metin: 'Sana inanıyorum.', secim: ['eftu_sandik', 'inan', 'Eftu\'nun "şenlik malı" sözüne inandın.'],
          satirlar: [['eftu', 'İnanma. Ama sağ ol.']] },
        { metin: 'Baltanın sapında kehribar bir el izi gördüm. Sandıkta da var mıydı?', kosul: ['olay:not_kamp_1'],
          secim: ['eftu_sandik', 'yuzles', 'Eftu\'yu el iziyle sıkıştırdın; bir paket taşıdığını itiraf etti.'],
          satirlar: [
            ['eftu', 'Gördün demek.'],
            ['eftu', 'Şenlikten bir gün önce bir paket taşıdım. Pelerinli biri için. Para kardeşimin borcuna gitti.'],
            ['goko', 'İçinde ne vardı?'],
            ['eftu', 'Bilmiyorum. Bilmek istemedim. Aynı eldiven sandıkta da vardı. Bu kadar.'],
            ['goko', 'Neden şimdi söylüyorsun?'],
            ['eftu', 'Sen sordun. Kimse sormuyordu.'],
          ] },
        { metin: 'Sonra konuşuruz. Önce Merve.', secim: ['eftu_sandik', 'ertele', 'Eftu\'nun sandık hikâyesini sonraya bıraktın.'],
          satirlar: [['eftu', 'Sonra. Tamam.']] },
      ] } },
    /* Mete, duvarı yıktıktan sonra Orman Kenarı'nın fenerinde: köy aç, Tarikat ekmek dağıtıyor. Söz, uyarı ya da izin. */
    { id: 'kamp_mete', kanal: 'kamp', kim: 'mete', oda: 'kenar', oncelik: 1, gerek: ['olay:mete_duvar'],
      satirlar: [
        ['mete', 'Köyün yoluna baktım. Kova Nine ormanın ağzında yağ topluyor. Kimsenin şişesi dolu değil.'],
        ['mete', 'Tarikat\'ın adamları ormanda ekmek dağıtıyormuş. Karşılığında bir şey istemiyorlarmış.'],
        ['goko', 'Tarikat hiçbir şeyi karşılıksız vermez.'],
        ['mete', 'Aç olan sormaz, kanka. Dedem Uzun Kış\'ta sormamış. Sorsaydı ben burada olmazdım.'],
      ],
      sor: { soru: ['goko', '...'], secenekler: [
        { metin: 'Köye yağ bulacağım. Söz.', secim: ['mete_soz', 'soz', 'Mete\'ye köye yağ bulacağına söz verdin.'],
          satirlar: [['mete', 'Söz dedin. Ben sözleri sayarım, biliyorsun.']] },
        { metin: 'Tarikat\'tan uzak dur.', secim: ['mete_soz', 'uzak', 'Mete\'yi Tarikat\'tan uzak durması için uyardın.'],
          satirlar: [['mete', 'Sen de Gece gibi konuşmaya başladın. Karnı tok olanın öğüdü.'], ['goko', 'Mete.'], ['mete', 'Tamam. Uzak dururum. Şimdilik.']] },
        { metin: 'Ekmek ekmektir. Al.', secim: ['mete_soz', 'al', 'Mete\'ye Tarikat\'ın ekmeğini almasını söyledin.'],
          satirlar: [['mete', 'Sağ ol. Bunu senden duymak lazımdı.'], ['mete', 'Yarın sofralarına giderim. Sadece ekmek için.']] },
      ] } },
    /* NPC'lere ait tek seferlik, olaya bağlı satırlar (kanal npc, kim: NPC) */
    { id: 'tolga_ilk', kanal: 'npc', kim: 'tolga', oncelik: 3,
      satirlar: [['tolga', 'Göko... Kimin oğluydun sen? Neyse. Akçen varsa adın önemli değil.'], ['goko', 'Doğan\'ın oğluyum.'], ['tolga', 'Doğan. Doğan... Yok. Çıkaramadım. Akçen var mı?']] },
    { id: 'tolga_infaz', kanal: 'npc', kim: 'tolga', oncelik: 2, gerek: ['olay:muhafiz_infaz'],
      satirlar: [['tolga', 'Teslim olmuş bir askeri kesmişsin. Saray\'da duyulur. Bende duyulmaz; o da bir fiyat.']] },
    { id: 'tolga_baskin', kanal: 'npc', kim: 'tolga', oncelik: 2, gerek: ['secim:ninni=hatirlat'],
      satirlar: [['tolga', 'Saray baskınını mı kurcaladın? O defteri almak isteyen üç kişi tanıyorum. Biri sensin.']] },
    { id: 'kova_ilk', kanal: 'npc', kim: 'kova', oncelik: 3,
      satirlar: [['kova', 'Kova derler. Köyde on iki ev var. Sis, ışığı olmayan evi yutuyor.'], ['kova', 'Kaç şişe yağın var? Sayıyı söyle, gerisini sorma.']] },
    { id: 'kova_tarikat', kanal: 'npc', kim: 'kova', oncelik: 2, gerek: ['secim:ninni=teslim', 'merhamet:bagisla>=1'],
      satirlar: [['kova', 'Tarikat dün gece ekmek getirdi. Sisten dönen adamı da götürdüler.'], ['kova', '"Huzur" dediler. Ekmeği yine de aldım. Sen de alırdın.']] },
    { id: 'donen_saadet', kanal: 'npc', kim: 'donen', oncelik: 2, gerek: ['ad:saadet'],
      satirlar: [['donen', 'Saadet... Bu adı biliyorum. Kampa ekmek getirirdi.'], ['donen', 'Karım mıydı? Söyle. Karım mıydı?'], ['goko', 'Bilmiyorum.']] },
    { id: 'mumbaci_ilk', kanal: 'npc', kim: 'mumbaci', oncelik: 3,
      satirlar: [['mumbaci', 'Işık seninle, yolcu. Bu geçitte çok ses var. Biz onları susturmaya geldik. Kibarca.']] },
    { id: 'mumbaci_mete', kanal: 'npc', kim: 'mumbaci', oncelik: 2, gerek: ['secim:mete_soz=al'],
      satirlar: [['mumbaci', 'Arkadaşın Mete sofraya geldi. İki ekmek aldı, birini cebine koydu. Köy için.'], ['mumbaci', 'İyi çocuk. Işık iyi çocukları sever.']] },
    { id: 'ninni_ilk', kanal: 'npc', kim: 'ninni', oncelik: 3, kosul: ['npc:ninni=normal'],
      satirlar: [['ninni', 'Şşş. Uyuyorlar. Hepsi benim. Hepsi benimdi.']] },
    { id: 'eftu_ertele', kanal: 'telsiz', gerek: ['secim:eftu_sandik=ertele'], kosul: ['ekip:eftu'],
      satirlar: [['eftu', 'Sonra konuşuruz demiştin.'], ['goko', 'Evet.'], ['eftu', 'Sonra ne zaman, Göko? Saat durdu.']] },
    { id: 'eftu_yuzles_sonra', kanal: 'telsiz', gerek: ['secim:eftu_sandik=yuzles'],
      satirlar: [['eftu', 'Başkasına söyleme. Eşref zaten biliyor sanırım. Mete bilmesin.'], ['goko', 'Neden Mete?'], ['eftu', 'Mete affeder. Dayanamam.']] },
  ],

  /* ---------------- gönderme anahtarları (4.2 testi) ----------------
     Bir replikte bu sözcükler geçiyorsa replik o olayın yaşanmış olmasını GEREKTİRMELİ (gerek/kosul/tetik listesinde olmalı).
     Böylece yaşanmamış olaya gönderme yazım hatası olarak yakalanır. Yeni olaylı içerik eklenince buraya da anahtar eklenir. */
  anahtar: [
    { re: /Saadet/, gerek: ['ad:saadet', 'olay:ad_saadet'] },
    { re: /ışık mı yaktın|fener buldum/i, gerek: ['esya:fener', 'olay:fener'] },
    { re: /Kuzey yolu temiz|Sandıklarda ne vardı/i, gerek: ['olay:eftu_kuzey_bitti', 'gorulen:eftu_kuzey'] },
    { re: /biri öldü mü|sisliydi/i, gerek: ['olay:ilk_bitir', 'merhamet:bitir>=1'] },
    { re: /Uyanmak gibi|Fenerle baktım/i, gerek: ['olay:ilk_bagisla', 'merhamet:bagisla>=1'] },
    { re: /Bıraktım|asker kaçıyor/i, gerek: ['olay:ilk_birak', 'merhamet:birak>=1'] },
    { re: /borazan/i, gerek: ['olay:borazan'] },
    { re: /Burada biri bir ad söylüyor/i, gerek: ['kapi:sisli_gecit_C'] },
    { re: /Merve'yi bulunca/i, gerek: ['ad>=1'] },
    { re: /yalvardı|o sen miydin|konuşmak istemiyorum/i, gerek: ['olay:muhafiz_infaz'] },
    { re: /Telsizde değil/i, gerek: ['olay:ilk_bagisla'] },
    { re: /el izi|eldiven/i, gerek: ['olay:not_kamp_1', 'olay:eftu_kuzey_bitti'] },
    { re: /Sonra konuşuruz demiştin/i, gerek: ['secim:eftu_sandik=ertele'] },
    { re: /Başkasına söyleme/i, gerek: ['secim:eftu_sandik=yuzles'] },
    { re: /Teslim olmuş bir askeri/i, gerek: ['olay:muhafiz_infaz'] },
    { re: /baskınını mı kurcaladın/i, gerek: ['secim:ninni=hatirlat'] },
    { re: /Sisten dönen adamı/i, gerek: ['secim:ninni=teslim'] },
    { re: /Mete sofraya geldi/i, gerek: ['secim:mete_soz=al'] },
  ],

  /* ---------------- kahramanlar arası bağ: başlangıç (4.3) ---------------- */
  bag: {
    'eftu-goko': { guven: 40, korku: 0, borc: 10 },     // Göko, Eftu'nun borcunu bir kez ödemiş
    'goko-mete': { guven: 55, korku: 0, borc: 0 },
    'esref-goko': { guven: 35, korku: 0, borc: 0 },
    'eftu-mete': { guven: 35, korku: 0, borc: 0 },
    'eftu-esref': { guven: 10, korku: 0, borc: 0 },     // Eşref, Eftu'nun paketini fark etti ve susuyor
    'esref-mete': { guven: 30, korku: 0, borc: 0 },
  },

  /* ---------------- grup kapıları (4.9): itibarla ya da zor yoldan (rüşvet, gizlilik, zorla) ---------------- */
  grupKapi: {
    mum_sofrasi_T: { grup: 'tarikat', ad: 'Mum kapısı', oda: 'mum_sofrasi', bas: 'sisli_gecit',
      metin: [['not', 'Geçidin ucunu boydan boya mumlar kapatıyor. Arkasında bir sofra kurulmuş. Mumların başında genç bir çömez nöbet tutuyor.'],
        ['not', 'Çömez: "Sofra Işık\'ın dostlarına açık. Dostluk da bir ışıktır; ya vardır ya yoktur."']],
      yollar: { itibar: 'Tarikat\'ın dostuyum. Aç.', rusvet: 'Mum parası ver', golge: 'Gölge Efsunu\'yla mumların arasından geç', zorla: 'Mumları devir, geç' },
      itibarSatir: [['not', 'Çömez başını eğip iki mumu kenara çekti. "Işık seninle."']],
      rusvetSatir: [['not', 'Çömez akçeleri saymadan cebine attı. "Mumlar pahalı. Işık değil; mumlar."']],
      golgeSatir: [['not', 'Gölgenin içinde mumların alevi bile kıpırdamadı. Çömez seni hiç görmedi.']],
      zorlaSatir: [['not', 'Mumlar devrildi, sofra örtüsünün ucu tutuştu. Çömez bağırarak geçidin derinine koştu. Tarikat bunu unutmayacak.']] },
  },

  /* ---------------- olay etkileri ----------------
     fac: itibar · rupt: kırılma · iliski: { anahtar: { guven, korku, borc } } · kir: [[anahtar, boyut, tavan, onaranOlay]]
     npc: { id: durum } · kanit · akce · yagSise · dunya: world.state bayrağı · koy: köy sayaçları */
  etki: {
    ilk_bagisla: { iliski: { 'bag:goko-mete': { guven: 5 } } },
    ilk_bitir: { iliski: { 'bag:goko-mete': { korku: 5 } } },
    ilk_birak: { iliski: { 'bag:eftu-goko': { guven: 4 } }, fac: { saray: 3 } },
    /* teslim olmuş askeri öldürmek: Mete adını duyar. Göko'yla bağında güven kalıcı olarak 45'e kilitlenir (onaran yok). */
    muhafiz_infaz: { iliski: { 'bag:goko-mete': { korku: 15, guven: -10 } }, kir: [['bag:goko-mete', 'guven', 45, null]], fac: { saray: -10, bekciler: 3 }, rupt: { mete: 8 } },
    /* Eftu el izini bulup yalan söyledi: suçluluk kırılmasını büyütür */
    eftu_kuzey_bitti: { rupt: { eftu: 8 } },
    borazan: {},
    /* kamp seçimleri */
    'secim:eftu_sandik=inan': { iliski: { 'bag:eftu-goko': { guven: 6 } } },
    'secim:eftu_sandik=yuzles': { iliski: { 'bag:eftu-goko': { guven: -4, borc: 5 } }, rupt: { eftu: -12 }, kanit: 'paket_itiraf' },
    'secim:eftu_sandik=ertele': { rupt: { eftu: 3 } },
    'secim:mete_soz=soz': { rupt: { mete: -8 }, iliski: { 'bag:goko-mete': { guven: 4, borc: -10 } } },
    'secim:mete_soz=uzak': { rupt: { mete: 6 }, fac: { tarikat: -3 }, iliski: { 'bag:goko-mete': { guven: -3 } } },
    'secim:mete_soz=al': { rupt: { mete: -3 }, fac: { tarikat: 5 } },
  },
};
