'use strict';
/* Yıldız Taşı: NPC İLİŞKİ VERİLERİ (Oturum 9). >>> İlişki kurallarını ve ödüllerini buradan düzenleyin. <<<
   Her NPC ile ayrı bir ilişki puanı (0-100) vardır. Puan oyuncunun ekibiyle o NPC arasındadır; ilk tanışmada öndeki kahramana göre
   başlangıç farkı uygulanır. Bütün metinler geçicidir.
   ILISKI_NPC[id] alanları (hepsi isteğe bağlı):
     baslangic: 0-100           ilk tanışma puanı (yoksa varsayılan)
     pov: { mete: 10 }          öndeki kahramana göre başlangıç farkı
     carpan: 1                  olumlu değişimlerin çarpanı (0.5 zor ikna olur, 1.5 kolay arkadaş olur)
     mizah: 1 | 0 | -1          takılmayı sever / önemsemez / sevmez
     selam: [5 metin]           seviyeye göre karşılama (Yabancı → Yakın Dost)
     takil / ters / hediye / veda: NPC'ye özel tepki metinleri
     odul: [{ puan, tur, ad, satir: [[konuşan, metin]], ipucu, gizli, ... }]
       tur: 'konu' (sohbet menüsüne özel konu: satirlar), 'avokado' (miktar), 'anahtar' (anahtar: zula id),
            'bayrak' (bayrak: ad, gizli NPC ya da görev açar), 'kalp' (kalıcı +1 can), 'indirim' (yuzde: marketlerde),
            'kurtarir' (kisim: o kısımda bir kez çukurdan/dikenden canını kurtarır)
       gizli: true ise İlişkiler ekranında ipucu bile gösterilmez (sürpriz). */

const ILISKI_KURAL = {
  seviyeler: [[0, 'Yabancı', '#a99cd6'], [20, 'Tanıdık', '#cfc5ef'], [40, 'Dostça', '#8ee06a'], [60, 'Güvenilir', '#9ef0ff'], [80, 'Yakın Dost', '#ffd23f']],
  varsayilan: { baslangic: 15, carpan: 1, mizah: 0 },
  olay: { sohbet: 3, hediye: 8, takil_sever: 6, takil_notr: 1, takil_sevmez: -6, ters: -10, gorev_kabul: 5, gorev_ret: -2, gorev_tamam: 20, soz_tutmadi: -12 },
  hediyeBedel: 5,       // avokado
  sohbetSiniri: 18,     // yalnız sohbet ederek kazanılabilecek en çok puan (sohbetle şişirilemesin)
};

/* öndeki kahramanın sohbet menüsündeki kendi cümleleri (kişiliğe göre) */
const ILISKI_TAKIL = {
  goko: ['Bu arada, bugün havalı görünüyor muyum? Evet, görünüyorum.', 'Benimle konuşmak bir ayrıcalık, biliyorsun değil mi?'],
  eftu: ['Hızlı bir soru: neden herkes bu kadar yavaş konuşuyor?', 'Yarışalım mı? ...Ben kazandım. Yarış bitti.'],
  mete: ['Cebinde atıştırmalık var mı? Sormak için soruyorum. Ciddi soruyorum.', 'Sana bir avokado şakası anlatayım: Avokado. ...Bitti. Gülebilirsin.'],
  esref: ['Yürüyüşünün sürtünme katsayısını hesapladım. İstersen söylerim.', 'İlginç bir gerçek: bu konuşma yüzde seksen yedi verimli geçiyor.'],
};
const ILISKI_TERS = {
  goko: ['Benim önemli işlerim var, kısa kes.', 'Sen kim oluyorsun ki? Ben Göko\'yum.'],
  eftu: ['Çok yavaşsın. Gerçekten çok yavaş.', 'Bu konuşma çok uzun sürdü. Gidiyorum.'],
  mete: ['Açım ve sinirliyim. Konuşmak istemiyorum.', 'Avokadon yoksa konuşacak bir şeyimiz yok.'],
  esref: ['Söylediklerin bilimsel olarak anlamsız.', 'Anlatmama gerek yok, anlamazsın.'],
};
const ILISKI_GENEL = {
  selam: ['Hı? Ne istiyorsun?', 'Ah, sen misin. Merhaba.', 'Hoş geldin! Yine görüştük.', 'Seni gördüğüme sevindim.', 'Dostum! Gel, gel!'],
  veda: ['Hı. Güle güle.', 'Görüşürüz.', 'Yine uğra!', 'Kendine dikkat et.', 'Yolun açık olsun, dostum. Gerçekten.'],
  takil: { sever: ['Ha! Bu iyiydi.', 'Komiksin, biliyor musun?'], notr: ['Hmm. Peki.', 'İlginç bir cümleydi.'], sevmez: ['Hıh. Hiç komik değil.', 'Şaka yapacak havada değilim.'] },
  ters: ['Bu... kırıcıydı.', 'Peki. Ben de sana bir şey söylemiyorum o zaman.'],
  hediye: ['Avokado mu? Benim için mi? Teşekkür ederim!', 'Ne güzel bir jest. Unutmam.'],
};

const ILISKI_NPC = {
  kova_nine: { baslangic: 25, pov: { mete: 10, eftu: -5 }, mizah: 1,
    selam: ['Kimsin sen? Kovamı mı aldın?', 'Ah, kova avcısı!', 'Gel bakalım evlat, otur.', 'Benim akıllı torunum geldi!', 'Canım evladım! Kurabiye yaptım, ama yine yaktım.'],
    odul: [
      { puan: 40, tur: 'konu', ad: 'Nine\'nin gençliği', ipucu: 'Nine biraz daha ısınırsa eski günleri anlatabilir.',
        satirlar: [['kova_nine', 'Gençken vadinin en hızlı kova taşıyıcısıydım. Bir keresinde Kont Pus\'u ıslattım. Yanlışlıkla. Üç kere.'], ['~eftu', 'Üç kere yanlışlıkla mı?'], ['kova_nine', 'Yaşlanınca hafıza kayıyor evladım.']] },
      { puan: 60, tur: 'avokado', miktar: 15, ad: '15 avokado', ipucu: 'Nine güvendiği birine bahçesinden bir şeyler verir.', satir: [['kova_nine', 'Al bunları. Bahçemin en güzelleri. Mete\'ye verme, hepsini yer.']] },
      { puan: 80, tur: 'anahtar', anahtar: 'bahce_kulubesi', ad: 'Bahçe kulübesi anahtarı', ipucu: 'Nine yakın dostuna bir sır verebilir.', satir: [['kova_nine', 'Bu anahtar yolun ortasındaki eski kulübemin. Kimseye vermemiştim. İçinde ne var, git kendin bak.']] },
      { puan: 80, tur: 'kurtarir', kisim: '1-1', ad: 'Bahçe Yolu\'nda çukura düşünce Nine yakalar', gizli: true, satir: [['kova_nine', 'Bahçe Yolu\'nda çukura düşersen gözüm üstünde. Bir kere tutarım, söz.']] },
    ] },
  boyaci: { baslangic: 15, mizah: -1, pov: { goko: 5 },
    takil: { sevmez: ['Şaka yapma! Fırçam titriyor.'] },
    odul: [{ puan: 50, tur: 'konu', ad: 'Çitin gerçek rengi', ipucu: 'Usta biraz yumuşarsa çitin hikâyesini anlatır.', satirlar: [['boyaci', 'Bu çiti Melisa\'nın düğünü için boyamıştım. Yeşil, sarı, bir de avokado rengi. Sis gidince yine boyayacağım.']] },
      { puan: 70, tur: 'avokado', miktar: 10, ad: '10 avokado', ipucu: 'Usta güvendiklerine boya parası değil, avokado verir.', satir: [['boyaci', 'Al. Boya alamadım, avokado aldım. Bu bana daha iyi geldi zaten.']] }] },
  mantarci: { baslangic: 20, carpan: 1.2, mizah: 0, pov: { esref: 8 },
    odul: [{ puan: 45, tur: 'konu', ad: 'Işıklı mantarlar', ipucu: 'Ece güvendiği birine mantar sırlarını anlatır.', satirlar: [['mantarci', 'Mavi mantarlar karanlıkta yanar, çünkü korkarlar. Işık Kurbağası da öyle. Bence ikisi akraba.']] },
      { puan: 70, tur: 'kalp', ad: 'Kalıcı +1 can (mantar çorbası)', ipucu: 'Ece yakın arkadaşına çok özel bir tarif verir.', satir: [['mantarci', 'Bu çorba şifalı. Bir kere içen bir kalp fazladan atar. Şaka değil, mantar bilimi.']] }] },
  gozcu_sincap: { baslangic: 10, carpan: 0.7, mizah: 1,
    odul: [{ puan: 40, tur: 'avokado', miktar: 8, ad: '8 avokado', ipucu: 'Sincap kış zulasından paylaşabilir.', satir: [['gozcu_sincap', 'Kış zulamdan. Kimseye söyleme, yoksa herkes ister.']] }] },
  tirmanici: { baslangic: 5, carpan: 0.6, mizah: 1, pov: { goko: -5, mete: 10 },
    selam: ['Ne bakıyorsun? Yarışacak mıyız?', 'Yine mi sen?', 'Hah, rakibim geldi.', 'Sana saygı duyuyorum. Biraz.', 'En iyi rakibim! Ve arkadaşım. Ama önce rakibim.'],
    odul: [{ puan: 60, tur: 'bayrak', bayrak: 'tavsan_sirri', ad: 'Tavşanın gizli patikası', ipucu: 'Tavşan güvendiğine en sevdiği patikayı gösterir.', satir: [['tirmanici', 'Koru\'nun tepesinde gizli bir patika var. Kimseye söylemedim. Sana söylüyorum çünkü... beni bir kere yendin.']] }] },
  gizli_bilge: { baslangic: 40, carpan: 1, mizah: 0,
    odul: [{ puan: 60, tur: 'konu', ad: 'Fener Bekçisi hakkında', ipucu: 'Bilge, güvendiği birine eski bir dostunu anlatır.', satirlar: [['gizli_bilge', 'Vadinin ucundaki feneri bilir misin? Bekçisi eski dostumdu. Bir gün yalnız kaldı ve kimse fark etmedi. Ben de etmedim.']] }] },
  madenci: { baslangic: 10, carpan: 0.8, mizah: -1, pov: { mete: 5 },
    takil: { sevmez: ['Madende şaka olmaz. Tavan dinler.'] },
    odul: [{ puan: 50, tur: 'konu', ad: 'Madenin derinlikleri', ipucu: 'Usta güvendiği birine madenin eski hikâyelerini anlatır.', satirlar: [['madenci', 'Bu madenin en derininde bir kristal var, Tosun Dede ondan önce buradaymış. Kristal mi yaşlı, dede mi, kimse bilmiyor.']] },
      { puan: 65, tur: 'anahtar', anahtar: 'maden_sandigi', ad: 'Eski maden sandığının anahtarı', ipucu: 'Usta tam güvendiği birine eski bir anahtar verebilir.', satir: [['madenci', 'Bu anahtar mağaranın ilerisindeki eski sandığımı açar. Babamdan kaldı. Sende dursun.']] },
      { puan: 85, tur: 'indirim', yuzde: 20, ad: 'Mağara dükkânında %20 indirim', gizli: true, satir: [['madenci', 'Kardeşimin dükkânı açılınca adımı ver. İndirim yapar. Yapmazsa ben yaparım.']] }] },
  kristalci: { baslangic: 35, carpan: 1.3, mizah: 1,
    odul: [{ puan: 60, tur: 'avokado', miktar: 12, ad: '12 avokado', ipucu: 'Kristalci dostlarına parlayan şeyler verir.', satir: [['kristalci', 'Bu avokadolar kristalin yanında büyüdü. Bu yüzden biraz parlıyorlar. Yenir. Bence.']] }] },
  isik_kurbagasi: { baslangic: 30, carpan: 1.5, mizah: 1,
    odul: [{ puan: 55, tur: 'konu', ad: 'Kurbağa şarkısı', ipucu: 'Kurbağa dostlarına şarkısının sözlerini söyler.', satirlar: [['isik_kurbagasi', 'Vrak vrak, karanlık uzun, vrak vrak, ama ben parlarım... İkinci kıtayı unuttum. Hep unuturum.']] }] },
  ucurtmaci: { baslangic: 25, carpan: 1.2, mizah: 1, pov: { goko: 10 },
    odul: [{ puan: 60, tur: 'konu', ad: 'Rüzgârın sırrı', ipucu: 'Uçurtmacı güvendiği birine rüzgârı anlatır.', satirlar: [['ucurtmaci', 'Rüzgâr Kardeşler aslında birbirini çok sever. Esinti hızlı, Bora yavaş, ama ikisi birlikte esince uçurtmam en yükseğe çıkar.']] }] },
  sisci: { baslangic: 20, carpan: 1.2, mizah: 0, pov: { mete: 10 } },
  guvercin: { baslangic: 20, mizah: 1 },
  bulut_bekcisi: { baslangic: 20, mizah: 0,
    odul: [{ puan: 50, tur: 'avokado', miktar: 10, ad: '10 avokado', ipucu: 'Bekçi saydığı bulutların arasından bir şey bulmuş olabilir.', satir: [['bulut_bekcisi', 'Bulutları sayarken bunları buldum. Avokado bulutu diye bir şey var mı? Artık var.']] }] },
  kule_gorevlisi: { baslangic: 5, carpan: 0.7, mizah: -1, pov: { eftu: -5, mete: 5 },
    odul: [{ puan: 45, tur: 'konu', ad: 'Kulenin gizli çayı', ipucu: 'Görevli güvendiği birine Kont Pus\'un alışkanlıklarını anlatır.', satirlar: [['kule_gorevlisi', 'Kont Pus her gece çayını iki kere ısıtır. Bir kere içmek için, bir kere de ellerini ısıtmak için. Kimse bilmez.']] }] },
  cirak_sovalye: { baslangic: 15, carpan: 1, mizah: 0, pov: { goko: 8 } },
};

/* anahtarla açılan gizli zulalar */
const ILISKI_ZULA = [
  { id: 'bahce_kulubesi', ad: 'Bahçe kulübesi', kisim: '1-1', sutun: 76, odul: { avokado: 25 } },
  { id: 'maden_sandigi', ad: 'Eski maden sandığı', kisim: '2-1', sutun: 88, odul: { avokado: 20 } },
];

/* var olan NPC seçeneklerine ilişki etkisi: [npc id, seçenek metninden parça, puan, neden] */
const ILISKI_SECENEK = [
  ['kova_nine', 'Şu an Merve\'yi arıyoruz', -2, 'Kovayı sonraya bıraktın'],
  ['tirmanici', 'Yarışacak vaktimiz yok', -3, 'Yarışı reddettin'],
  ['madenci', 'Yarasalar bizden korkuyor', -4, 'Ustayı ciddiye almadın'],
  ['ucurtmaci', 'Rüzgâr Kardeşler\'e sor', -3, 'Yardım etmedin'],
  ['guvercin', 'Kendi mektuplarımız yetiyor', -3, 'Mektubu taşımadın'],
  ['cirak_sovalye', 'Belki sen de bizimle', 4, 'Ona arkadaşlık teklif ettin'],
];
