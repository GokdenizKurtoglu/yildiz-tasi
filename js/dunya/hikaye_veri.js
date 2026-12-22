'use strict';
/* Yıldız Taşı: Phase 4 hikâye verisi (Fısıltı Ormanı örnek içeriği). Kod değil veri: metinler ve koşullar burada değişir.
   Koşul dili: js/dunya/anlati.js başındaki tablo. Ton: NARRATIVE > 1 ve 7 (karanlık, ciddi; komedi ve şaka yok; küfür karaktere göre).
   Telsiz satırı ~80 harf, sahne satırı ~130 harf. */
const HIKAYE_VERI = {
  /* ---------------- tepki havuzu (4.2) ---------------- */
  tepki: [
    /* oda girişi telsizleri (tetik: oda) */
    { id: 'kayin_dibi_uc', kanal: 'telsiz', tetik: 'oda:kayin_dibi', grup: 'kayin_dibi', oncelik: 2,
      satirlar: [['esref', 'Kayının dibindeyim. Gövdesi oyuk, içinden yukarı çıkılıyor. Önden gidiyorum.'], ['eftu', 'Doğuda sisli bir geçit var. Mete orada olmalı. Ses vermiyor.'], ['mete', 'Buradayım. Cızırtıdan duymadım.']] },
    { id: 'kayin_dibi_iki', kanal: 'telsiz', tetik: 'oda:kayin_dibi', grup: 'kayin_dibi', oncelik: 1,
      satirlar: [['esref', 'Kayının dibindeyim. Gövdesi oyuk, içinden yukarı çıkılıyor. Önden gidiyorum.'], ['goko', 'Diğerleri?'], ['esref', 'Telsiz sessiz. Menzil dışındalar. Ya da cevap vermiyorlar.']] },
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
      satirlar: [['esref', 'Bir borazan duydum. Saray borazanı. Ormanda Saray olmamalı.'], ['goko', 'Olmamalı. Ama var.']] },
    { id: 'mete_infaz', kanal: 'telsiz', tetik: 'olay:muhafiz_infaz',
      satirlar: [['mete', 'Biri yalvardı. Adını söyledi. Sonra sustu.'], ['mete', 'Göko... o sen miydin?'], ['goko', 'Asker mızrağını bırakmamıştı, arkamı dönsem saplayacaktı, başka yolu yoktu.'], ['mete', 'Hı.']] },
    /* ölüm (4.5): ekipte kalanların yası. Ölen telsizden çıkar; kanalı boş kalır. */
    { id: 'yas_mete_eftu', kanal: 'telsiz', tetik: 'olay:olu_mete', grup: 'yas_mete', oncelik: 2,
      satirlar: [['eftu', 'Mete\'nin kanalı hâlâ açık. Kapatamadım.'], ['goko', 'Kapatma.']] },
    { id: 'yas_mete_esref', kanal: 'telsiz', tetik: 'olay:olu_mete', grup: 'yas_mete', oncelik: 1,
      satirlar: [['esref', 'Mete için ölçecek bir şey yok, Göko. Bunu ilk kez söylüyorum.']] },
    { id: 'yas_eftu_mete', kanal: 'telsiz', tetik: 'olay:olu_eftu', grup: 'yas_eftu', oncelik: 2,
      satirlar: [['mete', 'Eftu hiç durmazdı. Şimdi duruyor.'], ['mete', 'Kardeşine kim söyleyecek, kanka?'], ['goko', 'Ben.']] },
    { id: 'yas_eftu_esref', kanal: 'telsiz', tetik: 'olay:olu_eftu', grup: 'yas_eftu', oncelik: 1,
      satirlar: [['esref', 'Eftu\'nun saati durmuş. Saat durmaz, derdi.']] },
    { id: 'yas_esref_mete', kanal: 'telsiz', tetik: 'olay:olu_esref', grup: 'yas_esref', oncelik: 2,
      satirlar: [['mete', 'Eşref\'in defteri bende. Okuyamıyorum. Hepsi sayı.']] },
    { id: 'yas_esref_eftu', kanal: 'telsiz', tetik: 'olay:olu_esref', grup: 'yas_esref', oncelik: 1,
      satirlar: [['eftu', 'Eşref biliyordu. Paketi. Hiç söylemedi. Şimdi söyleyemez.']] },
    /* rakip: ihanet edip ayrılan arkadaş bazen telsize çıkar (kanalı açık bırakmıştır) */
    { id: 'eftu_rakip', kanal: 'telsiz', rakip: true, kosul: ['fate:eftu=rakip'],
      satirlar: [['eftu', 'Telsizini kapatmadın.'], ['eftu', 'Kontes\'in askerleri senin kampını sayıyor. Ben saydırdım.'], ['goko', 'Eftu.'], ['eftu', 'Kapat şunu.']] },
    { id: 'mete_rakip', kanal: 'telsiz', rakip: true, kosul: ['fate:mete=rakip'],
      satirlar: [['mete', 'Sofrada yerin hazır, Göko. Hâlâ.'], ['mete', 'Gelmezsen gelip bulurum. Senin lafındı.']] },
    { id: 'esref_rakip', kanal: 'telsiz', rakip: true, kosul: ['fate:esref=rakip'],
      satirlar: [['esref', 'Telsiz frekansını ben değiştirmiştim, hatırlıyor musun? Hâlâ dinleyebiliyorum.']] },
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
        ['esref', 'Eftu telsizde sana bir şey sordu mu? Bir paket hakkında... Boş ver. Hiçbir şey.'],
        ['goko', 'Yalnız kalma.'],
        ['esref', 'Şu an hepimiz yalnızız, Göko. Ben Kule\'nin ışığını izleyeceğim.'],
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
    { id: 'mumbaci_mete', kanal: 'npc', kim: 'mumbaci', oncelik: 2, gerek: ['secim:mete_soz=al'],
      satirlar: [['mumbaci', 'Arkadaşın Mete sofraya geldi. İki ekmek aldı, birini cebine koydu. Köy için.'], ['mumbaci', 'İyi çocuk. Işık iyi çocukları sever.']] },
    { id: 'mumbaci_teklif', kanal: 'npc', kim: 'mumbaci', oncelik: 2,
      satirlar: [['mumbaci', 'Işık seninle, yolcu. Bu geçitte çok ses var. Biz onları susturmaya geldik. Kibarca.'], ['mumbaci', 'Geçidin dibinde, köklerin altında bir kadın var. Ninni söylüyor, kayıp çocukları topluyor. Otuz yıldır acı çekiyor.'],
        ['mumbaci', 'Bu mumu onun yanında yak. Gerisini Işık yapar. Köye de ekmek göndeririz; bizim sofradan.'], ['goko', 'Kim o kadın?'],
        ['mumbaci', 'Bilmek acıyı uzatır, yolcu. Mumu al.']], sonra: 'mumbaci_teklif' },
    { id: 'eftu_mutfak', kanal: 'telsiz', tetik: 'olay:secim_ninni_hatirlat',
      satirlar: [['eftu', 'Göko. Telsiz açıktı, duydum. Saray\'ın mutfağı mı dedin?'], ['goko', 'Otuz yıl önce bir çocuk.'], ['eftu', 'Mutfakta otuz yıllık çocuk olmaz. Yeni çocuklar olur.'], ['eftu', '...Sonra.']] },
    { id: 'mete_ninni', kanal: 'telsiz', tetik: 'olay:secim_ninni_teslim',
      satirlar: [['mete', 'Göko, bir ninni vardı. Hep vardı. Şimdi yok.'], ['mete', 'Tarikat köye ekmek yolluyormuş. İyi. İyi mi?']] },
    { id: 'ninni_ilk', kanal: 'npc', kim: 'ninni', oncelik: 3, kosul: ['npc:ninni=normal'],
      satirlar: [['not', 'Köklerden örülmüş bir beşik. İçinde Merve uyuyor; nefesi düzgün.'], ['ninni', 'Şşş. Uyandırma. Bu sefer kimse almayacak.'],
        ['goko', 'O köyün çocuğu. Annesi bekliyor.'], ['ninni', 'Annesi. Ben de anneydim. Kapıya geldiler, aldılar. Bir daha kimse almayacak.']] },
    /* Phase 5.1: Pıtırcık, Tarikat öncüsü, Merve, Doğan'ın enkazı */
    { id: 'pitircik_ilk', kanal: 'npc', kim: 'pitircik', oncelik: 3, kosul: ['!olay:pitircik_oldu'],
      satirlar: [['pitircik', 'Postacı çırağıyım. Bugün ilk iş günümdü. Kampa mektup getiriyordum.'],
        ['pitircik', 'Yedi kuzenim burada çalışıyordu. Yedisi de. Şimdi baltaları ellerinde, yüzleri yok.'],
        ['pitircik', 'Öldürme onları. Işık varsa ışığında tut; annem öyle derdi: sisliyi ışık uyandırır.'],
        ['goko', 'Dördünü bulurum.'], ['pitircik', 'Dördü yeter. Dördü dönerse ötekileri onlar bulur.'],
        ['pitircik', 'Bir gün dağın öbür yanına mektup götüreceğim. Otuz yıldır oradan kimse mektup almadı. Kimse göndermedi.'],
        ['pitircik', 'Karanlıktan korkmuyorum. Bana verilen mektubun yanlış ele geçmesinden korkuyorum.'],
        ['pitircik', 'Bunu al. Postacı düdüğü. Bulduğunda çal; nerede olursam duyarım.'], ['not', '*Pıtırcık\'ın düdüğü.* Bir emanet.']] },
    { id: 'oncu_ilk', kanal: 'npc', kim: 'oncu', oncelik: 3, sonra: 'oncu_teklif',
      satirlar: [['oncu', 'Işık seninle. Kayın\'ın köküne bir parça düştü; biz bulduk. Taşın bir parçası.'],
        ['oncu', 'Nur Ana bunun bir işaret olduğunu söylüyor: kut artık tek elde değil. Onu tapınağa götüreceğiz. Herkes huzurla unutsun diye.'],
        ['goko', 'Unutmak mı?'], ['oncu', 'Acı unutulunca biter. Sen de bir şey unutmak istemez misin, Doğan\'ın oğlu?']] },
    { id: 'mete_sofra', kanal: 'telsiz', tetik: 'olay:oncu_gordu', kosul: ['ekip:mete'],
      satirlar: [['mete', 'Göko. Tarikat\'ın öncüleri kayının dibinde ateş yakmış. Bana bir tas çorba verdiler.'], ['mete', 'Bir şey sormadılar. Köyde soran çok, veren yok.']] },
    { id: 'goko_enkaz', kanal: 'telsiz', tetik: 'olay:dogan_enkaz', kosul: ['ekip:mete'],
      satirlar: [['mete', 'Göko. Sesin değişti. Ne buldun?'], ['goko', 'Hiçbir şey. Eski bir enkaz.'], ['mete', '...Peki.']] },
    /* Phase 5.1 tamamlama: Pıtırcık'ın ölümünden sonra (her biri bir kez; ekipte olmayan konuşmaz) */
    { id: 'pitircik_eftu', kanal: 'telsiz', tetik: 'olay:pitircik_yas_1', gerek: ['olay:pitircik_oldu'], kosul: ['ekip:eftu'], oncelik: 3,
      satirlar: [['eftu', 'Mete söyledi. Posta çırağı.'], ['eftu', 'Zarfı kim vermiş ona? Pelerinli biri mi?'], ['goko', 'Öyle demiş. Şenlikten önceki gece.'], ['not', 'Telsizde uzun bir cızırtı.'], ['eftu', 'Aynı gece.'], ['goko', 'Ne?'], ['eftu', 'Hiçbir şey. Telsiz cızırdıyor.']] },
    { id: 'pitircik_mete', kanal: 'telsiz', tetik: 'olay:pitircik_yas_2', gerek: ['olay:pitircik_oldu'], kosul: ['ekip:mete'], oncelik: 2,
      satirlar: [['mete', 'Bir mektup için mi? On yedi yaşındaydı.'], ['mete', 'Saray ekmeği de böyle dağıtıyor demek. Kime düşerse.']] },
    { id: 'pitircik_esref', kanal: 'telsiz', tetik: 'olay:pitircik_yas_3', gerek: ['olay:pitircik_oldu'], kosul: ['ekip:esref'], oncelik: 1,
      satirlar: [['esref', 'Boş zarfın mührü Saray kâtibinin. Kâtipler mühür sayar; eksik mühür sorulur.'], ['esref', 'Biri bu işin hesabını tutuyor, Göko. Sadece Saray değil.']] },
    { id: 'kamp_pitircik_eftu', kanal: 'kamp', kim: 'eftu', oda: 'koy_meydan', oncelik: 3, gerek: ['olay:pitircik_oldu'], kosul: ['ekip:eftu'],
      satirlar: [['eftu', 'Ben de onun gibi taşıdım bir kez. Ne taşıdığımı sormadan.'], ['goko', 'Ne taşıdın?'], ['eftu', 'Benimkini kimse öldürmedi. Henüz.'], ['eftu', 'Sabah konuşuruz.']] },
    { id: 'kamp_pitircik_mete', kanal: 'kamp', kim: 'mete', oda: 'koy_meydan', oncelik: 2, gerek: ['olay:pitircik_oldu'], kosul: ['ekip:mete'],
      satirlar: [['mete', 'Kuzenlerinden biri bana ekmek getirdi. Pıtırcık\'ın payıymış. Yiyemedim.'], ['mete', 'Karanlıkta adını söylüyorlar, Göko. Yeni bir ad. Onunki.']] },
    { id: 'kamp_pitircik_esref', kanal: 'kamp', kim: 'esref', oda: 'koy_meydan', oncelik: 1, gerek: ['olay:pitircik_oldu'], kosul: ['ekip:esref'],
      satirlar: [['esref', 'Kenar Meşesi\'nde bir dürbün sehpası vardı. Kampı görüyordu. Günlerdir izliyorlarmış.'], ['esref', 'Görmüştüm. Ölçtüm, yazdım. Kimseye söylemedim.']] },
    { id: 'merve_bulundu_telsiz', kanal: 'telsiz', tetik: 'olay:merve_bulundu',
      satirlar: [['mete', 'Göko? Buldun mu? Söyle bana buldun.'], ['goko', 'Buldum. Uyuyor.'], ['eftu', 'Kaç dakika? Kaç dakikada buldun?'], ['goko', 'Bilmiyorum, Eftu. Uzun.'], ['esref', 'Köye dönün. Ben parçanın peşindeyim.']] },
    { id: 'eftu_satildi', kanal: 'telsiz', tetik: 'olay:sir_satildi_paket_itiraf', oncelik: 3,
      satirlar: [['eftu', 'Tolga\'yla konuşmuşsun.'], ['goko', 'Eftu...'], ['eftu', 'Kaç akçe? Merak ettim sadece. Kaça gittiğimi.']] },
    { id: 'mete_soz_tutuldu', kanal: 'telsiz', tetik: 'olay:mete_soz_tutuldu',
      satirlar: [['mete', 'Kova Nine telsize çıktı. Bir ev yanıyormuş.'], ['mete', 'Sözü saydım, Göko.']] },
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
    { re: /Tolga'yla konuşmuşsun|Kaça gittiğimi/i, gerek: ['olay:sir_satildi_paket_itiraf'] },
    { re: /Sözü saydım/i, gerek: ['olay:mete_soz_tutuldu'] },
    { re: /kanalı hâlâ açık|ölçecek bir şey yok|Eftu hiç durmazdı|saati durmuş|defteri bende|Eşref biliyordu/i, gerek: ['olay:olu_mete', 'olay:olu_eftu', 'olay:olu_esref'] },
    { re: /mutfağı mı dedin/i, gerek: ['secim:ninni=hatirlat', 'olay:secim_ninni_hatirlat'] },
    { re: /bir ninni vardı/i, gerek: ['secim:ninni=teslim', 'olay:secim_ninni_teslim'] },
    { re: /çorba verdiler/i, gerek: ['olay:oncu_gordu'] },
    { re: /Posta çırağı|On yedi yaşındaydı|Boş zarfın mührü|Pıtırcık'ın payı/i, gerek: ['olay:pitircik_oldu'] },
    { re: /Sesin değişti/i, gerek: ['olay:dogan_enkaz'] },
    { re: /Buldun mu\? Söyle bana/i, gerek: ['olay:merve_bulundu'] },
    { re: /Telsizini kapatmadın|Sofrada yerin hazır|frekansını ben değiştirmiştim/i, gerek: ['fate:eftu=rakip', 'fate:mete=rakip', 'fate:esref=rakip'] },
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

  /* ---------------- ekonomi (4.8) ---------------- */
  satici: {
    tolga: { ad: 'Tolga\'nın Tezgâhı', npc: 'tolga', grup: null,
      stok: [{ esya: 'yagSise', taban: 14, adet: 3 }, { esya: 'barut', taban: 6, adet: 3 }, { esya: 'testi', taban: 11, adet: 1 },
        { esya: 'merhemKabi', taban: 34, adet: 1 }, { esya: 'fenerCami', taban: 40, adet: 1, kosul: ['esya:fener'] }, { esya: 'zincirHalka', taban: 30, adet: 1, kosul: ['esya:zincir'] },
        { esya: 'kuburlukNamlu', taban: 30, adet: 1, kosul: ['esya:kuburluk'] }, { esya: 'haritaOrman', taban: 16, adet: 1 }],
      ek: [{ metin: 'Bir sır sat.', kosul: ['kanit>=1'], fn: 'sirSat' }],
      kapali: [['tolga', 'Bugün kapalıyım. Sana.']] },
    mumcu: { ad: 'Mumcu Hasan\'ın sofrası', npc: 'mumcu', grup: 'tarikat',
      stok: [{ esya: 'yagSise', taban: 12, adet: 4 }, { esya: 'ekmek', taban: 2, adet: 6 }],
      kapali: [['mumcu', 'Sana satacak bir şeyim yok. Mumları devirenler kendi ışığını bulsun.']] },
  },
  /* güç dengesi: bu olay yaşandıysa gruba ek güç (parça sayısına eklenir) */
  gucEtki: {
    'secim:ninni=teslim': { tarikat: 1 },          // Tarikat ormanı tuttu
    'secim:ninni=hatirlat': { saray: 0, bekciler: 1 },
    'kapi_mum_sofrasi_T_zorla': { tarikat: -1 },
  },
  /* Kova Nine'ye verilen her şişe (köy siste ayakta kalır) */
  yagKoye: [
    [['kova', 'Değirmencinin evi. Sabaha kadar yanar.'], ['not', 'Köyde bir ev siste ayakta kalacak.']],
    [['kova', 'Ebe Hatice\'nin evi. Onun ışığı yanarsa doğum olur; doğum olursa köy yaşar.']],
    [['kova', 'Üç. Bu gecelik yeter. Köye dönüyorum; sayıyı Melisa\'ya ben söyleyeceğim.'], ['kova', 'Adını da söyleyeceğim. Söylememi istemezsen şimdi söyle.'], ['goko', 'Söyle.']],
  ],
  /* kanıt yerleri (Z): fener yanarken bir şişe yağ yakılınca tam okunur */
  kanitYeri: {
    mum_sofrasi: { kanit: 'tarikat_huzur', ad: 'bekir', satirlar: [
      ['not', 'Yağ cızırdayarak yandı. Toprağın altında on bir başlık, on bir küçük taş. Tarikat sislileri "huzura kavuşturup" buraya gömmüş.'],
      ['not', 'Taşlara adlar kazınmış, sonra kazınıp silinmiş. Biri hâlâ okunuyor: *Bekir.* Adını Unutulanlar Defteri\'ne yazdın.'],
      ['goko', 'Merhamet buymuş.']] },
    kamp: { kanit: 'ninni_defter', satirlar: [
      ['not', 'Yağ, sandığın dibindeki yağlı kâğıtları okunur kıldı: Saray mühürlü bir kayıt defteri, otuz yıl öncesinden.'],
      ['not', '"Fener evlerinden alınanlar: ... *Ayaz, iki yaşında, annesi ağlayıcı. Saray mutfağına.*" Altında bir imza: Çavuş Duman.'],
      ['goko', 'Duman.']] },
  },
  /* satılabilir sırlar (Tolga): kanıtın kendisi kalır, ama bilgi yayılır */
  sirlar: {
    paket_itiraf: { ad: 'Eftu\'nun paketi', akce: 20, satirlar: [['tolga', 'Arkadaşının paketi, ha. Bunu alacak biri var. Kim olduğunu bilmek istemezsin.']] },
    ninni_defter: { ad: 'Saray\'ın baskın defteri', akce: 15, satirlar: [['tolga', 'Duman\'ın imzası. Saray bunun dolaştığını duyunca sevinmez. Ben de söylemem. Sattığım kişi söyler.']] },
    tarikat_huzur: { ad: 'Tarikat\'ın gömdükleri', akce: 15, satirlar: [['tolga', 'Huzur çukuru. Köyde duyulursa Tarikat\'ın ekmeği boğaza dizilir.']] },
    g_mektubu: { ad: 'G.\'nin mektubu (Saray\'ın "Unutun" yaprağı)', akce: 40, satirlar: [['tolga', 'Bunu almak için bir çocuk öldü, değil mi? Fiyatı ondan yüksek. Saray bunu geri almak için çok öder.']] },
  },

  /* ---------------- ihanet (4.10) ---------------- */
  /* ihanet anı: telsizde son konuşma (kısa satırlar, sessizlik). Sonra arkadaş telsizden, kamplardan, çağrı noktalarından çıkar. */
  ihanetSahne: {
    eftu: [['eftu', 'Göko. Telsizi kapatıyorum.'], { bekle: 60 }, ['eftu', 'Kardeşim Saray\'ın mutfağında. On dört yaşında.'], ['eftu', 'Sen olsan ne yapardın? Cevap verme.'], ['not', 'Telsiz sustu. Eftu\'nun kanalı boş.']],
    mete: [['mete', 'Tarikat\'ın sofrası kalabalık, Göko. Köy doyacak.'], { bekle: 60 }, ['mete', 'Gece\'nin yerini söyledim. Bir de parçanın.'], ['mete', 'Affetme. Ben de etmiyorum.'], ['not', 'Mete\'nin telsizi kapandı. Sonra kendi kendine bir kez daha açıldı; kimse konuşmadı.']],
    esref: [['esref', 'Kontes bana bir unvan verdi. Saray Mucidi.'], { bekle: 60 }, ['esref', 'Kimse bana ne yaptığımı sormadı. Yalnız nasıl yaptığımı.'], ['esref', 'Hesaplarım doğruydu, Göko. Herkes gördü sonunda.'], ['not', 'Eşref\'in kanalında yalnız bir ölçer sesi kaldı. Sonra o da gitti.']],
    goko: [['goko', 'Duman\'ı buldum. Ateşkes bitti.'], { bekle: 60 }, ['goko', 'Bunu benden bekliyordun. Hepiniz bekliyordunuz.'], ['not', 'Göko\'nun telsizi sustu.']],
  },
  donusSahne: {
    eftu: [['eftu', 'Ece çıktı. Sen çıkardın.'], ['eftu', 'Telsizi açıyorum. Bana güvenme. Ama açıyorum.']],
    mete: [['mete', 'Köyün fırını yanıyor. Tarikat\'ın değil, bizim.'], ['mete', 'Geri dönebilir miyim, kanka? Sorma. Geliyorum.']],
    esref: [['esref', 'Defterime adımı değil, ölçümleri yazdım bu sefer.'], ['esref', 'Geri dönmemin hesabı tutmuyor. Dönüyorum.']],
    goko: [['goko', 'Kanıt yetti. Duman konuştu, ben susmadım.'], ['goko', 'Geliyorum.']],
  },
  /* miras eşyası (4.5): ölen kahramanın yeteneği lidere geçer; o kahramanın kapı türünü açar */
  miras: {
    mete: { ad: 'Değirmen Balyozu\'nun başı', kapi: 'catlak', metin: 'Mete\'nin balyozunun demir başı. Sapı kırılmış; sen de onunla vuruyorsun artık. Çatlak duvarı yıkar.' },
    eftu: { ad: 'Eftu\'nun durmuş saati', kapi: 'bosluk', metin: 'Eftu\'nun saati. Durmuş. Kurunca bir an zaman seninle koşuyor: uzun boşluk geçilir.' },
    esref: { ad: 'Işık Ölçer', kapi: 'uzak', metin: 'Eşref\'in ölçeri. İğnesi hâlâ titriyor. Uzak şalterin yerini ve gizli nesneleri gösterir.' },
    goko: { ad: 'Pervane Palası', kapi: 'yuksek', metin: 'Göko\'nun palası. Babasının pervanesinden. Yüksek çıkıntıya kanca gibi takılır.' },
  },
  /* liderin ayartmaları (lider Göko: intikam). Kabul: kalıcı güç, bağ ve itibar bedeli. */
  ayartma: {
    goko_duman: { kabulOzet: 'Çavuş Duman\'ı öldürdün: intikamı seçtin.', retOzet: 'Çavuş Duman\'ı öldürmedin.' },
    goko_intikam: { kabulOzet: 'Teslim olmuş askeri, Duman\'ın adını söyledikten sonra öldürdün: babanın hesabı.', retOzet: 'Duman\'ın adını öğrendin ve askeri bıraktın.' },
  },
  /* ---------------- sonlar (4.11, 4.7) ---------------- */
  sonlar: {
    yeni_kont: { ad: 'Yeni Kont', ozet: 'Kutu sen aldın. Arkadaşların senden korkuyor; son dövüş bir arkadaşınla.', ipucu: 'Teklifleri reddetme. Parçaları kendine sakla.' },
    ortak_ates: { ad: 'Ortak Ateş', ozet: 'Kut vadinin bütün fenerlerine bölündü. Kimse tek başına yönetmiyor; vadi hatırlıyor ama ayakta.', ipucu: 'Köy, kanıt, adlar, yağ ve yanında kalanlar.' },
    hainin_zaferi: { ad: 'Hainin Zaferi', ozet: 'Bir ihanet karşılıksız kaldı. Hainin grubu kazandı; hain onun başında.', ipucu: 'Gideni geri getirmezsen o seni geri getirmez.' },
    demir_taht: { ad: 'Demir Taht', ozet: 'Saray yönetiyor. Vadi korkuyla unutmaya devam ediyor.', ipucu: 'Parçalar kimin elinde?' },
    mum_isigi: { ad: 'Mum Işığı', ozet: 'Tarikat yönetiyor. Vadi acısını ve iradesini unuttu; huzur var, hafıza yok.', ipucu: 'Merhamet bir mumdur.' },
    uzun_gece: { ad: 'Uzun Gece', ozet: 'Kimse yönetmiyor. Herkes her şeyi hatırlıyor. Hesaplaşma kanlı, özgürlük düzensiz.', ipucu: 'Taş kırılırsa ne olur?' },
  },
  tuhafSonlar: {
    evde_kal: { ad: 'Evde Kal', kosul: ['olay:tuhaf_evde_kal'], ozet: 'Gitmedin. Sabah sis kapını çaldı; sen de açmadın.', ipucu: 'Önsözde kapıdan çıkma.' },
    son_lokma: { ad: 'Son Lokma', kosul: ['olay:tuhaf_son_lokma'], ozet: 'Mete ilk parçayı yedi. Dişi kırıldı, kut karnında. Vadi bir hafta tok uyudu.', ipucu: 'Mete aç.' },
    peruk: { ad: 'Peruk', kosul: ['olay:tuhaf_peruk'], ozet: 'Baloda Kont\'un peruğu düştü. Altındaki yanığı herkes gördü. Kimse gülmedi; kimse unutmadı.', ipucu: 'Baloda Kont\'un başına bak.' },
    dedikodu: { ad: 'Dedikodu', kosul: ['olay:tuhaf_dedikodu'], ozet: 'Bütün sırlar aynı gece söylendi. Vadi isyan etti; kimin haklı olduğunu kimse hatırlamadı.', ipucu: 'Fısıltı Ağacı her sırrı alır.' },
    defter: { ad: 'Defter', kosul: ['olay:tuhaf_defter_yak'], ozet: 'Doğan\'ın defterini yaktın. Kanıt yok. Ertesi sabah kimse hiçbir şeyi hatırlamadı; sen de.', ipucu: 'Bir defter fazla ağır gelirse.' },
    teslim_edilemedi: { ad: 'Teslim Edilemedi', kosul: ['olay:tuhaf_mektup'], ozet: 'Pıtırcık\'ın çantasındaki son mektubu açtın. Senin içindi; on iki yıl gecikmişti. Okumamalıydın.', ipucu: 'Ölünün çantası.' },
    fazla_hizli: { ad: 'Fazla Hızlı', kosul: ['olay:tuhaf_fazla_hizli'], ozet: 'Eftu vadiden çıktı. Hikâye olmadı; olmayan hikâyeyi kimse yazmadı.', ipucu: 'Eftu\'yla hiç durma.' },
    herkese_bir_parca: { ad: 'Herkese Bir Parça', kosul: ['olay:tuhaf_dort_taht'], ozet: 'Dört parça, dört grup, dört taht. İç savaş sabah başladı.', ipucu: 'Herkes bir parça istiyor.' },
  },

  /* ---------------- görevler (4.6) ---------------- */
  gorev: {
    ninni: { ad: 'Ninni', tur: 'ikilem', baslat: [a => a.kosul('olay:ninni_gordu') || a.kosul('olay:mumbaci_teklif')], bitis: 'karar', sonucSecim: 'ninni',
      asamalar: [
        { id: 'buldu', metin: 'Geçidin altında, köklerden bir yuvada Merve\'yi beşikte tutan, yüzü olmayan bir kadın: Ninni Ana.', tamam: ['olay:ninni_gordu'] },
        { id: 'tarikat', metin: 'Mum Bacı, Kovuktaki kadını Tarikat mumuyla "huzura kavuşturmak" istiyor.', tamam: ['olay:mumbaci_teklif'] },
        { id: 'defter', gizli: true, metin: 'Saray\'ın baskın defteri: "Ayaz, iki yaşında, annesi ağlayıcı. Saray mutfağına." İmza: Çavuş Duman.', tamam: ['kanit:ninni_defter'] },
        { id: 'karar', metin: 'Ninni Ana\'ya ne olacağına karar ver.', tamam: ['olay:secim:ninni'] },
      ],
      sonucMetin: { teslim: 'Tarikat\'ın mumunu yaktın. Ninni Ana sustu. Tarikat ormanı tutuyor; köye ekmek gidiyor.', hatirlat: 'Ninni Ana\'ya oğlunun adını söyledin. Adı Gülsüm. Saray\'ın suçunun tanığı oldu.',
        uyut: 'Ninninin dört dizesini söyledin. Ninni Ana uyudu; Merve\'yi bıraktı. Sis yuvadan çekildi.', bitir: 'Ninni Ana\'yı öldürdün. Merve\'yi aldın. Kim olduğunu bilmeden.' } },
    kuzenler: { ad: 'Yedi Kuzen', tur: 'kurtarma', baslat: ['olay:pitircik_gordu'], bitis: 'sonuc', sonucSecim: 'kuzenler',
      asamalar: [
        { id: 'tanis', metin: 'Pıtırcık\'ın yedi kuzeni oduncu kampında çalışıyordu; hepsi sisli oldu. Dördü sisten dönerse ona kavuşurlar.', tamam: ['olay:pitircik_gordu'] },
        { id: 'dort', metin: 'Dört kuzeni bağışla (fenerin ışığında).', tamam: [a => typeof Dilim === 'object' && Dilim.kuzenSay('bagisla') >= 4] },
        { id: 'sonuc', metin: 'Kuzenlerin akıbeti.', tamam: ['olay:secim:kuzenler'] },
      ],
      sonucMetin: { kurtuldu: 'Dört kuzen sisten döndü ve kapılarını buldu.', kayboldu: 'Dört kuzen öldü. Pıtırcık ötekileri saymayı bıraktı.' } },
    kova: { ad: 'On İki Ev', tur: 'getirme', baslat: ['olay:kova_gordu'], bitis: 'uc',
      asamalar: [
        { id: 'tanis', metin: 'Kova Nine köy için yağ topluyor. Sis, ışığı olmayan evi yutuyor.', tamam: ['olay:kova_gordu'] },
        { id: 'bir', metin: 'Bir şişe fener yağı ver.', tamam: ['koy:yag>=1'] },
        { id: 'uc', metin: 'Üç ev bu gece için yeter.', tamam: ['koy:yag>=3'] },
      ] },
    saadet: { ad: 'Adı Verilen Kadın', tur: 'soruşturma', baslat: [a => a.kosul('ad:saadet') || a.kosul('olay:donen_gordu')], bitis: 'soru',
      asamalar: [
        { id: 'ad', metin: 'Sisli Geçit\'te fenerin gösterdiği bir kadın: Saadet. "Biri adımı istedi; ben de verdim."', tamam: ['ad:saadet'] },
        { id: 'donen', metin: 'Sisten dönen bir oduncu, adını hatırlamıyor.', tamam: ['olay:donen_gordu'] },
        { id: 'soru', metin: 'Saadet\'in adını Sisten Dönen\'e söyle.', tamam: ['olay:npc:donen_saadet'] },
      ] },
  },
  /* Ninni ikilemi: iki sonuç da kalıcı (etkiler: etki['secim:ninni=…'] ve NPC geçişleri) */
  ninniKarar: {
    uyut: { ozet: 'Ninni Ana\'ya ninninin dört dizesini söyledin. Uyudu; Merve\'yi bıraktı.', satirlar: [
      ['goko', 'Uyu yavrum, sis kapıda; ışığı ben tutarım.'], ['goko', 'Saydım, saydım, biri eksik; eksik olan da uyusun.'],
      ['ninni', 'Kapıya demir geldi... adını alıp götürdü.'], ['goko', 'Adını bana bırak yavrum.'], ['ninni', 'Ben unutmam. Ben unutmam.'],
      ['not', 'Ninni Ana beşiğin yanına çöktü. Örtüsünün altından bir nefes; uzun, düzgün. Otuz yıl sonra ilk kez uyuyor.']] },
    bitir: { ozet: 'Ninni Ana\'yı öldürdün. Merve\'yi geri aldın.', satirlar: [
      ['not', 'Paları örtüye indirdin. Altında sis vardı, sonra hiçbir şey.'], ['ninni', 'Saydım... kaç...'],
      ['not', 'Kökler bir an sustu. Beşiklerin hepsi aynı anda durdu.'], ['goko', 'Bitti.']] },
    teslim: { ozet: 'Ninni Ana\'yı Tarikat\'ın mumuyla "huzura kavuşturdun".', satirlar: [
      ['not', 'Mum Bacı\'nın verdiği mumu beşiğin yanında yaktın. Alev hiç titremedi.'],
      ['ninni', 'Sıcak... Kimin mumu bu? Uyusunlar. Uyusunlar artık.'],
      ['not', 'Ninni sustu. Beşik bir kez daha sallandı, sonra durdu. Örtünün altında kimse yoktu.'],
      ['goko', 'Merhamet buymuş.']] },
    hatirlat: { ozet: 'Ninni Ana\'ya Saray defterindeki adı söyledin: Ayaz. Kendini hatırladı.', ad: 'gulsum', satirlar: [
      ['goko', 'Ayaz.'],
      ['ninni', '...Ayaz. Ayaz iki yaşındaydı. Ağlardı; ben ninni söylerdim. Sonra kapıya Saray geldi.'],
      ['not', 'Örtünün altında bir yüz belirdi: yaşlı, yorgun, uyanık.'],
      ['ninni', 'Adım Gülsüm\'dü. Hatırladım. Kimseye vermeyeceğim bir daha.'],
      ['goko', 'Ayaz yaşıyor olabilir. Saray\'ın mutfağında.'],
      ['ninni', 'O zaman bekleyeceğim. Ama bu sefer uyanık bekleyeceğim.'],
      ['not', '*Gülsüm.* Adını Unutulanlar Defteri\'ne yazdın.']] },
  },

  /* ---------------- Defter (4.7) ---------------- */
  adlar: {
    saadet: { ad: 'Saadet', not: 'Sisli Geçit. Oduncu kampına ekmek getirirdi. Adını birine verdi.' },
    bekir: { ad: 'Bekir', not: 'Mum Sofrası\'nın toprağı altında, on bir taşın birinde. Tarikat "huzura kavuşturdu".' },
    gulsum: { ad: 'Gülsüm', not: 'Ninni Ana. Oğlu Ayaz, otuz yıl önce Saray mutfağına alındı.' },
    hamdi: { ad: 'Hamdi', not: 'Sisli Koru. Bekçilerin fener yağını taşıyan katırcı.', fisilti: 'Adım Hamdi. Yağı yokuştan çıkarırdım, katırla. Katırın adını hatırlıyorum; benimkini değil.' },
    necla: { ad: 'Necla', not: 'Sisli Koru. Fener Burnu\'nun yolunu bilen ebe.', fisilti: 'Necla. Köyün çocuklarının yarısını ben doğurttum. Sonra kimse beni çağırmadı.' },
    ilyas: { ad: 'İlyas', not: 'Sisli Koru, planörün yanında. Doğan\'ın planörünü yamayan marangoz.', fisilti: 'İlyas. Kanadı ben yamadım. Uçmasın diye değil; dönsün diye.' },
  },
  /* grubun tavrı: Defter'de sayı yerine görünen tek cümle */
  grupTavir: {
    saray: { dusman: 'Muhafızlar seni görünce borazan çalıyor.', soguk: 'Saray mühürleri sana kapalı.', notr: 'Saray seni henüz saymıyor.', yakin: 'Muhafızlar seni görüp başını çeviriyor.', muttefik: 'Kontes adını biliyor. Bu iyi bir şey değil.' },
    tarikat: { dusman: 'Mumlar sana söndürülüyor.', soguk: 'Çömezler selam vermiyor.', notr: 'Işık seni bekliyor, diyorlar.', yakin: 'Sofraya çağrılıyorsun.', muttefik: 'Nur Ana senin için dua ediyor. Ürkütücü.' },
    bekciler: { dusman: 'Taşlardaki yıldızlar senin için kazınmış.', soguk: 'Bekçi işaretleri sana bir şey söylemiyor.', notr: 'Biri seni uzaktan izliyor.', yakin: 'G. imzalı bir not daha bırakılmış.', muttefik: 'Gece seni "ulak" diye anıyor.' },
    meclis: { dusman: 'Köyde kapılar yüzüne kapanıyor.', soguk: 'Köylüler fısıldaşıyor.', notr: 'Köy seni tanıyor, o kadar.', yakin: 'Pencerelerden biri senin için yanıyor.', muttefik: 'Melisa adını Meclis\'te söyledi.' },
    iyeler: { dusman: 'Rüzgâr yüzüne vuruyor.', soguk: 'Tüyler sana dönmüyor.', notr: 'Rüzgâr seni fark etti.', yakin: 'Rüzgâr arkandan esiyor.', muttefik: 'Yel Ana bir tüyünü bıraktı.' },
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
    /* ekonomi */
    mete_soz_tutuldu: { rupt: { mete: -10 }, iliski: { 'bag:goko-mete': { guven: 6, borc: 10 } } },
    yag_koye: { koy: { yagVerildi: 1 } },
    kanit_tarikat_huzur: { fac: { tarikat: -5 } },
    kanit_ninni_defter: { iliski: { 'bag:goko-mete': { guven: 2 } } },
    sir_satildi_paket_itiraf: { rupt: { eftu: 20 }, kir: [['bag:eftu-goko', 'guven', 15, null]], fac: { saray: 5 } },
    sir_satildi_ninni_defter: { fac: { saray: -5 } },
    sir_satildi_tarikat_huzur: { fac: { tarikat: -10, meclis: 5 } },
    donen_hediye: { yagSise: 1, iliski: { donen: { borc: -20, guven: 5 } } },
    /* ayartma ve dertler */
    ayartma_goko_duman_kabul: { fac: { bekciler: 4 }, iliski: { 'bag:goko-mete': { korku: 6 }, 'bag:eftu-goko': { korku: 4 } } },
    ayartma_goko_intikam_kabul: { fac: { bekciler: 6, saray: -10 }, iliski: { 'bag:goko-mete': { guven: -6, korku: 8 }, 'bag:eftu-goko': { korku: 5 } } },
    ece_kurtarildi: { fac: { saray: -25 }, iliski: { 'bag:eftu-goko': { guven: 15, borc: 30 } } },
    koy_doydu: { fac: { meclis: 15 } },
    esref_tanindi: { iliski: { 'bag:esref-goko': { guven: 10 } } },
    goko_adalet: {},
    /* Ninni ikilemi: iki kalıcı sonuç */
    'secim:ninni=teslim': { fac: { tarikat: 20, meclis: 5, bekciler: -5 }, koy: { ekmek: 1 }, dunya: { ormanTarikatin: true }, rupt: { mete: -4 } },
    'secim:ninni=uyut': { fac: { bekciler: 5, meclis: 5 }, dunya: { ninniUyudu: true }, rupt: { mete: -4 }, iliski: { 'bag:goko-mete': { guven: 4 } } },
    'secim:ninni=bitir': { fac: { tarikat: 5 }, rupt: { mete: 8 }, iliski: { 'bag:goko-mete': { korku: 6 } } },
    /* Phase 5.1: Tarikat sofrası (Mete'nin kırılma tohumu), parça, söz */
    oncu_gordu: { rupt: { mete: 3 } },
    /* Pıtırcık (Phase 5.1 tamamlama): emanet, ölüm, Göko'nun kararı, mektubun satılması */
    pitircik_gordu: { dunya: { pitircikDudugu: true } },
    pitircik_oldu: { rupt: { eftu: 10, mete: 4, esref: 2 }, iliski: { 'bag:goko-mete': { guven: 2 } } },
    mektup_saray: { fac: { saray: 5 } },
    'secim:pitircik_hesap=intikam': { fac: { saray: -15, bekciler: 5 }, rupt: { mete: 3 }, dunya: { pitircikIntikam: true }, iliski: { 'bag:goko-mete': { korku: 4 } } },
    'secim:pitircik_hesap=sessiz': { fac: { meclis: 5 }, dunya: { pitircikSessiz: true }, iliski: { 'bag:eftu-goko': { guven: 3 } } },
    sir_satildi_g_mektubu: { fac: { saray: 10, meclis: -15, bekciler: -10 }, rupt: { mete: 6, eftu: 4 } },
    ninni_soz_bozuldu: { fac: { tarikat: -25 } },
    'secim:kuzenler=kurtuldu': { fac: { meclis: 10 }, iliski: { 'bag:goko-mete': { guven: 3 } } },
    'secim:kuzenler=kayboldu': { fac: { meclis: -10 }, rupt: { mete: 4 } },
    'secim:ninni=hatirlat': { fac: { tarikat: -10, saray: -10, bekciler: 10 }, kanit: 'baskin_tanigi', dunya: { ninniUyanik: true }, rupt: { mete: 6 },
      iliski: { 'bag:eftu-goko': { guven: 5 } } },
    /* kamp seçimleri */
    'secim:eftu_sandik=inan': { iliski: { 'bag:eftu-goko': { guven: 6 } } },
    'secim:eftu_sandik=yuzles': { iliski: { 'bag:eftu-goko': { guven: -4, borc: 5 } }, rupt: { eftu: -12 }, kanit: 'paket_itiraf' },
    'secim:eftu_sandik=ertele': { rupt: { eftu: 3 } },
    'secim:mete_soz=soz': { rupt: { mete: -8 }, iliski: { 'bag:goko-mete': { guven: 4, borc: -10 } } },
    'secim:mete_soz=uzak': { rupt: { mete: 6 }, fac: { tarikat: -3 }, iliski: { 'bag:goko-mete': { guven: -3 } } },
    'secim:mete_soz=al': { rupt: { mete: -3 }, fac: { tarikat: 5 } },
  },
};
