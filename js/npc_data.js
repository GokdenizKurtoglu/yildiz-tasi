'use strict';
/* Yıldız Taşı: NPC KAYIT DOSYASI (Oturum 8).
   >>> NPC'leri buradan düzenleyin. Bütün adlar, görünüşler, yerler ve diyaloglar GEÇİCİDİR. <<<
   Kurallar:
   - `id` değişmez anahtardır: kayıtlar, görevler ve koşullar ona bağlıdır. Adı değiştirmek için yalnızca `ad`ı değiştirin.
   - NPC silmek: girişi silin ya da `kapali: true` yazın. Başka bir NPC'nin koşulunda adı geçiyorsa o koşulu da güncelleyin.
   - `yer`: [{ kisim: '1-1', sutun: 30, kosul?: {...} }] Satır otomatik bulunur (sütuna en yakın zemin). Birden çok yer
     yazılırsa koşulu tutan İLK yer kullanılır (NPC seçime ya da ilerlemeye göre yer değiştirebilir).
   - `gorunme` / `kosul`: { f: bayrak, nf: bayrak, pov, npov, bond, any:[...], adimMin, adimMax, bitti: '2-1', q: {görev: 'aktif'|'bitti'|'yok'},
     gizliBulundu: '1-1', konustu: 'npcId' }   (bayrak = hikâye seçimleri ve görevlerin koyduğu işaretler)
   - Diyalog satırı: [konuşan, metin, koşul?]. Konuşan: NPC'nin kendi id'si, '@' öndeki kahraman, '~goko' gibi kahraman
     (öndeki o ise atlanır), 'ic' iç ses. Metinde *vurgu*, %ipucu%, ^uyarı^ kullanılabilir. Seçim düğümleri hikâyedekiyle aynı.
   - `diyalog`: ilk (ilk konuşma), tekrar (sonraki konuşmalar sırayla döner), pov (öndeki kahramana özel ilk satırlar),
     gorevOnce (görev teklifi ve kabul seçimi), gorevSirasinda, gorevTamam (ödül anı), gorevSonra (sonraki konuşmalar).
   - `gorev`: { id, ad, tur: 'bul' | 'yen' | 'ulas' | 'ilet', hedef, odul: { avokado, bayrak, bond } }
       bul:  hedef { esya, yerler: [[kısım, sütun], ...] }  (eşyalar görev kabul edilince görünür)
       yen:  hedef { kisim, dusman: 'y', sayi: 3 }
       ulas: hedef { kisim, sutun, yukari: true }  (o sütundaki en yüksek basamağa çık)
       ilet: hedef { npc: 'teslim edilecek npc id' }
   - `balon`: oyuncu yaklaşınca başının üstünde beliren kısa sözler (etkileşimsiz atmosfer).
   - `gorunum`: insan { tur:'insan', sac, gomlek, pantolon, ayakkabi, stil: kisa|uzun|topuz|kel|sapka|kask, sakal, etek, sapka }
                hayvan { tur:'hayvan', hayvan: tavsan|kurbaga|kus|sincap|sis|kirpi, renk, renk2 }
   - `hareket`: sabit | gezer | ucar.  `ses`: [perde, dalga] konuşma sesi. */

const NPC_DATA = [
  /* ---------------- 1. Bölüm ---------------- */
  { id: 'kova_nine', ad: 'Kova Nine', renk: '#e8c07a', kisilik: 'Unutkan ama keskin dilli yaşlı bahçıvan.',
    gorunum: { tur: 'insan', sac: '#e6e1ee', gomlek: '#8a5aa8', pantolon: '#5a4a6a', ayakkabi: '#4a3a2a', stil: 'topuz', etek: 1 },
    yer: [{ kisim: '1-1', sutun: 14 }], hareket: 'sabit', tur: 'gorev', ses: [460, 'triangle'],
    gorev: { id: 'kova', ad: 'Kayıp Kova', tur: 'bul', hedef: { esya: 'kova', yerler: [['1-1', 96]] }, odul: { avokado: 8, bayrak: 'kova_bulundu' } },
    diyalog: {
      gorevOnce: [['kova_nine', 'Evlatlar! Sulama kovamı sis kaptı. Yolun ilerisinde bir yerde olmalı. Bulursanız avokado var.'],
        { choice: [
          { t: 'Bulurum nine, merak etme.', set: { q_kova: 1 }, then: [['kova_nine', 'Aferin. Kovanın kulpu kırık, öyle tanırsın. Bir de içinde kurbağa olabilir. Olmayabilir de.']] },
          { t: 'Şu an Merve\'yi arıyoruz, sonra bakarız.', then: [['kova_nine', 'Merve mi? Tabii, tabii. Önce çocuk. Kova bekler. Kovalar sabırlıdır.']] },
        ] }],
      gorevSirasinda: [['kova_nine', 'Kova hâlâ yok mu? Sis onu yemiş olmasın. Kovalar sisi sevmez.']],
      gorevTamam: [['kova_nine', 'KOVAM! Kulpu kırık, evet, bu o! Al bakalım, söz söz.'], ['~mete', 'Nine, içinde kurbağa yoktu. Kontrol ettim.']],
      gorevSonra: [['kova_nine', 'Kovam yerinde, çiçeklerim sulu. Siz de kendinize iyi bakın.'], ['kova_nine', 'Kont Pus mu? Gençken ona da su dökmüştüm. Yanlışlıkla. Belki.']],
      pov: { mete: [['kova_nine', 'Sen o hep acıkan çocuk musun? Cebimde kuru incir var. Görevden sonra.']], eftu: [['kova_nine', 'Koşma koşma! Önce dinle, sonra koş.']] },
    } },
  { id: 'boyaci', ad: 'Boyacı Usta', renk: '#7ab8e8', kisilik: 'Sis yüzünden çiti boyayamayan, sürekli söylenen usta.',
    gorunum: { tur: 'insan', sac: '#5a3a2a', gomlek: '#f4ead8', pantolon: '#4a6a9a', ayakkabi: '#3a2a2a', stil: 'sapka', sapka: '#e8584f', sakal: 1 },
    yer: [{ kisim: '1-1', sutun: 60 }], hareket: 'gezer', tur: 'atmosfer', ses: [300, 'square'],
    balon: ['Sis boyayı sulandırıyor!', 'Üçüncü kat... yine gri oldu.', 'Bu çit eskiden yeşildi.'],
    diyalog: { ilk: [['boyaci', 'Çiti üç kere boyadım, sis üç kere griye çevirdi. Taşı bulun da şu çit yeşil kalsın.']],
      tekrar: [[['boyaci', 'Hâlâ gri. Ama umudum yeşil.']], [['boyaci', 'Mert\'in kamyoneti geçti, bana boya getireceğini söyledi. Avokado getirdi.']]] } },
  { id: 'mantarci', ad: 'Mantarcı Ece', renk: '#d88ae8', kisilik: 'Ormanı avucunun içi gibi bilen, temkinli mantar toplayıcı.',
    gorunum: { tur: 'insan', sac: '#3a2a4a', gomlek: '#6cc08a', pantolon: '#5a4a3a', ayakkabi: '#4a3a2a', stil: 'uzun' },
    yer: [{ kisim: '1-2', sutun: 20, kosul: { adimMax: 12 } }, { kisim: '2-1', sutun: 10, kosul: { adimMin: 13 } }], hareket: 'sabit', tur: 'bilgi', ses: [640, 'triangle'],
    diyalog: {
      ilk: [['mantarci', 'Dikkat! Kirpiler sise yakalandı. Top olup yuvarlanıyorlar. Üstlerine basmayın, duvara çarpınca durulur, o zaman vurun.']],
      pov: { esref: [['mantarci', 'Gözlüklü olan sen misin? Mantarların lümenini ölçebilir misin? Hep merak ederim.'], ['esref', 'Ölçerim. Ama önce sis.']] },
      tekrar: [[['mantarci', 'Kırmızı benekliler yenmez. Mete, sana söylüyorum.'], ['~mete', 'Hiç bakmıyordum bile.']], [['mantarci', 'Sis ormanın sesini de kısmış. Kuşlar bile fısıldıyor.']]],
      hatirla: [['mantarci', 'Mağaraya taşındım. Sis ormanı yuttu ama burada mantarlar ışık veriyor. Siz de buradasınız demek!', { adimMin: 13 }]] } },
  { id: 'gozcu_sincap', ad: 'Gözcü Sincap', renk: '#e8a060', kisilik: 'Her şeyi gören, her şeyi fısıldayan sincap.',
    gorunum: { tur: 'hayvan', hayvan: 'sincap', renk: '#c87a3a', renk2: '#f4d8b0' },
    yer: [{ kisim: '1-2', sutun: 70 }], hareket: 'gezer', tur: 'bilgi', ses: [1100, 'square'],
    diyalog: { ilk: [['gozcu_sincap', 'Psst! Bu ormanda bir duvar var ki aslında duvar değil. Alttan vurursanız avokado yağar. Nerede mi? Biraz ileride, yükseklerde.']],
      tekrar: [[['gozcu_sincap', 'Fısıltı Ağacı benim komşum. O dedikodu yapar, ben bilgi veririm. Fark büyük.']]] } },
  { id: 'tirmanici', ad: 'Tırmanıcı Tavşan', renk: '#f0e8e0', kisilik: 'Herkese yükseklik yarışı teklif eden kendini beğenmiş tavşan.',
    gorunum: { tur: 'hayvan', hayvan: 'tavsan', renk: '#f0e8e0', renk2: '#ff9aae' },
    yer: [{ kisim: '1-3', sutun: 16 }], hareket: 'gezer', tur: 'gorev', ses: [900, 'sine'],
    gorev: { id: 'tirmanis', ad: 'Yükseklik Yarışı', tur: 'ulas', hedef: { kisim: '1-3', sutun: 40, yukari: true }, odul: { avokado: 10, bayrak: 'tavsan_yenildi' } },
    diyalog: {
      gorevOnce: [['tirmanici', 'Ben bu korudaki en yükseğe çıkan tavşanım. İleride, en yüksek basamağa çıkabilir misin? Bahse girerim çıkamazsın.'],
        { choice: [{ t: 'Kabul! Göreceksin.', set: { q_tirmanis: 1 } }, { t: 'Yarışacak vaktimiz yok.', then: [['tirmanici', 'Korktun. Biliyordum. Herkes korkar.']] }] }],
      gorevSirasinda: [['tirmanici', 'Hâlâ aşağıdasın. Yukarısı çok güzel, bilmezsin tabii.']],
      gorevTamam: [['tirmanici', 'Çıktın mı?! Nasıl?! ...Tamam. Bu avokadolar senin. Kimseye söyleme.'], ['~goko', 'Yükseklik benim alanım. Ben de çıkardım bu arada.']],
      gorevSonra: [['tirmanici', 'Bir daha yarışırsak ben kazanırım. Ayağım kaymıştı.']],
      pov: { goko: [['tirmanici', 'Sen o gözlüklü uçan çocuk musun? Haksızlık! Sen çift zıplıyorsun!']], mete: [['tirmanici', 'Sen mi çıkacaksın? Hıh! ...Pardon, kaba oldum.']] } } },
  { id: 'gizli_bilge', ad: 'Kovuk Bilgesi', renk: '#b8f58a', kisilik: 'Gizli kutuların yerini bilen, yalnızca onları bulanlara görünen yaşlı baykuşçuk.',
    gorunum: { tur: 'hayvan', hayvan: 'kus', renk: '#9a8cc4', renk2: '#ffd23f' },
    yer: [{ kisim: '1-1', sutun: 104 }], gorunme: { gizliBulundu: '1-1' }, hareket: 'ucar', tur: 'gizli', ses: [520, 'sine'],
    gorev: null,
    diyalog: { ilk: [['gizli_bilge', 'Gizli kutuyu buldun. O halde beni de görebilirsin. Ben de bir sırrım.'], ['gizli_bilge', 'Her bölümde böyle kutular var. Duvarlara alttan vur, Eşref\'in gözlüklerine güven. Bir de... ben Kont Pus\'un uzak akrabasıyım. Kimseye söyleme.'],
      ['~esref', 'Baykuşlar akraba çıkıyor. Bu vadi küçük bir yer.']],
      tekrar: [[['gizli_bilge', 'Sırlar paylaşınca azalmaz. Ama ben yine de az paylaşırım.']]] } },

  /* ---------------- 2. Bölüm ---------------- */
  { id: 'madenci', ad: 'Madenci Usta', renk: '#ffd23f', kisilik: 'Yarasalardan bıkmış, kasklı, sert ama adil madenci.',
    gorunum: { tur: 'insan', sac: '#4a3a2a', gomlek: '#8a6a4a', pantolon: '#3a4a6a', ayakkabi: '#3a2a2a', stil: 'kask', sakal: 1 },
    yer: [{ kisim: '2-1', sutun: 22 }], hareket: 'sabit', tur: 'gorev', ses: [240, 'square'],
    gorev: { id: 'yarasa', ad: 'Yarasa Temizliği', tur: 'yen', hedef: { kisim: '2-1', dusman: 'y', sayi: 2 }, odul: { avokado: 12, bayrak: 'madenci_dost' } },
    diyalog: {
      gorevOnce: [['madenci', 'Yarasalar kafama konuyor. Sis onları da delirtmiş. İki tanesini sakinleştirin, size borçlu kalırım.'],
        { choice: [{ t: 'Hallederiz usta.', set: { q_yarasa: 1 }, then: [['madenci', 'Fenerle aydınlatın, uyanır inerler. İnince vurun.']] }, { t: 'Yarasalar bizden korkuyor zaten.', then: [['madenci', 'Benden korkmuyorlar ama. Neyse.']] }] }],
      gorevSirasinda: [['madenci', 'Daha var. Kafamda hâlâ kanat sesi var.']],
      gorevTamam: [['madenci', 'Sessizlik! Ah, ne güzel. Al bunları. Bir de kardeşime haber vereceğim: Kristal Galeri\'de çalışıyor, size yardım eder.']],
      gorevSonra: [['madenci', 'Kardeşim Kristal Galeri\'de. Ona benim selamımı söyleyin.']],
      pov: { mete: [['madenci', 'Karanlıktan korkan çocuk sen misin? Al, kaskımın ışığına bak. Korkacak bir şey yok.']] } } },
  { id: 'kristalci', ad: 'Kristalci Usta', renk: '#9ef0ff', kisilik: 'Madenci Usta\'nın kardeşi; kristallere isim koyan hayalperest.',
    gorunum: { tur: 'insan', sac: '#4a3a2a', gomlek: '#4a8aa8', pantolon: '#3a4a6a', ayakkabi: '#3a2a2a', stil: 'kask' },
    yer: [{ kisim: '2-2', sutun: 12 }], gorunme: { f: 'madenci_dost' }, hareket: 'sabit', tur: 'odul', ses: [700, 'triangle'], ilkOdul: { avokado: 10 },
    diyalog: { ilk: [['kristalci', 'Ağabeyim sizden bahsetti! Al, bu avokadolar Kristal Galeri\'nin en parlaklarından.'], { set: { kristalci_odul: 1 } },
      ['kristalci', 'Bir ipucu: şalterin üstüne sandık koyarsanız kapı açık kalır. Ama sandığı uçuruma itmeyin. Geçen biri itti, hâlâ arıyorum.']],
      tekrar: [[['kristalci', 'Bu kristalin adı Mehmet. Bu da Mehmet. Hepsine Mehmet dedim, karışmasın.']]] } },
  { id: 'isik_kurbagasi', ad: 'Işık Kurbağası', renk: '#9ef0ff', kisilik: 'Karanlıkta parlayan, hep şarkı mırıldanan kurbağa.',
    gorunum: { tur: 'hayvan', hayvan: 'kurbaga', renk: '#6fd3ff', renk2: '#e6faff' },
    yer: [{ kisim: '2-1', sutun: 60 }], hareket: 'sabit', tur: 'atmosfer', ses: [380, 'sine'],
    balon: ['Vrak... la la...', 'Karanlıkta parlamak zor iş.', 'Yankı benim şarkımı çalıyor.'],
    diyalog: { ilk: [['isik_kurbagasi', 'Vrak! Ben parlıyorum çünkü korkuyorum. Korkunca parlıyorum. Şu an çok parlıyorum.']],
      tekrar: [[['isik_kurbagasi', 'Zıpzıp benim kuzenim. O bilim yapar, ben parlarım.']]] } },

  /* ---------------- 3. Bölüm ---------------- */
  { id: 'ucurtmaci', ad: 'Uçurtmacı Kuş', renk: '#ff8fae', kisilik: 'Uçurtmasının kuyruğunu rüzgâra kaptırmış telaşlı kuş.',
    gorunum: { tur: 'hayvan', hayvan: 'kus', renk: '#ff8fae', renk2: '#ffd23f' },
    yer: [{ kisim: '3-1', sutun: 12 }], hareket: 'ucar', tur: 'gorev', ses: [1300, 'square'],
    gorev: { id: 'kuyruk', ad: 'Uçurtma Kuyruğu', tur: 'bul', hedef: { esya: 'kurdele', yerler: [['3-1', 50], ['3-1', 90]] }, odul: { avokado: 14, bayrak: 'kuyruk_bulundu' } },
    diyalog: {
      gorevOnce: [['ucurtmaci', 'Uçurtmamın kuyruğu iki parça oldu, rüzgâr uçurdu! Bu bulutların bir yerinde. Bulursanız sonsuza kadar minnettarım. Ve avokado.'],
        { choice: [{ t: 'İkisini de buluruz.', set: { q_kuyruk: 1 } }, { t: 'Rüzgâr Kardeşler\'e sor, onlar uçurmuştur.', then: [['ucurtmaci', 'Onlara bir şey sorulmaz! Hep "HOOP" derler.']] }] }],
      gorevSirasinda: [['ucurtmaci', 'Parçaları bulabildiniz mi? Biri pembe, biri sarı.']],
      gorevTamam: [['ucurtmaci', 'Kuyruğum! İkisi de! Uçurtmam yine uçacak!'], ['~eftu', 'Uçurtma uçunca benimle yarışabilir mi?']],
      gorevSonra: [['ucurtmaci', 'Uçurtmam uçuyor! Ne güzel bir gün.'], ['ucurtmaci', 'Rüzgâr Kardeşler de bir uçurtma istiyormuş. Duydunuz mu?', { nf: 'ucurtma_soz' }],
        ['ucurtmaci', 'Esinti\'ye uçurtma yapacakmışsınız! Yardım ederim, kuyruğu ben bağlarım.', { f: 'ucurtma_soz' }]] } },
  { id: 'sisci', ad: 'Sisçik', renk: '#d6d0f0', kisilik: 'Duman\'ın eski bölüğünden, artık ne yapacağını bilmeyen küçük sis askeri.',
    gorunum: { tur: 'hayvan', hayvan: 'sis', renk: '#d6d0f0', renk2: '#a79fd0' },
    yer: [{ kisim: '3-2', sutun: 20 }], gorunme: { any: [{ f: 'duman_dost' }, { f: 'duman_sert' }] }, hareket: 'ucar', tur: 'konusur', ses: [420, 'square'],
    diyalog: { ilk: [['sisci', 'Siz Çavuş Duman\'ı yenenler misiniz?'],
      ['sisci', 'Çavuş bize sizden bahsetti. Ona ezme vermişsiniz. O günden beri herkese ezme veriyor. Bölük tombullaştı.', { f: 'duman_dost' }],
      ['sisci', 'Çavuşa sert davranmışsınız. Bir gece ağladı. Sonra da sizi izlemeye karar verdi. Ben de izliyorum. Şu an da.', { nf: 'duman_dost' }],
      ['sisci', 'Ben artık sis yapmıyorum. Ne yapacağımı da bilmiyorum. Belki bulut olurum.']],
      tekrar: [[['sisci', 'Bulut olmak için ne gerekiyor biliyor musunuz? Ben de bilmiyorum.']], [['sisci', 'Kont Pus\'un kulesinde çok askeri var. Hepsi yorgun. Belki onlar da ezme ister.']]] } },
  { id: 'guvercin', ad: 'Posta Güvercini', renk: '#c9c3d9', kisilik: 'Pıtırcık\'ın gökyüzündeki meslektaşı; hep geç kalır.',
    gorunum: { tur: 'hayvan', hayvan: 'kus', renk: '#c9c3d9', renk2: '#6f7890' },
    yer: [{ kisim: '3-2', sutun: 50 }], hareket: 'ucar', tur: 'gorev', ses: [980, 'triangle'],
    gorev: { id: 'mektup', ad: 'Geç Kalan Mektup', tur: 'ilet', hedef: { npc: 'bulut_bekcisi' }, odul: { avokado: 10, bayrak: 'mektup_iletildi' } },
    diyalog: {
      gorevOnce: [['guvercin', 'Bu mektubu Bulut Bekçisi\'ne götürmem lazım ama kanadım tutuldu. İleride, köprünün sonunda. Siz götürür müsünüz?'],
        { choice: [{ t: 'Ver, götürürüz.', set: { q_mektup: 1 }, then: [['guvercin', 'Pıtırcık\'a selam söyleyin. O hep zamanında gelir. Ben hep geç.']] }, { t: 'Kendi mektuplarımız yetiyor.', then: [['guvercin', 'Anlıyorum. "G." imzalı mektuplar... Onları da biz taşımıyoruz, merak etmeyin.']] }] }],
      gorevSirasinda: [['guvercin', 'Bekçi köprünün sonunda. Uzun bir köprü. Benim için çok uzun.']],
      gorevSonra: [['guvercin', 'Mektup ulaştı mı? Harika! Hayatımda ilk kez bir mektup zamanında gitti.']] } },
  { id: 'bulut_bekcisi', ad: 'Bulut Bekçisi', renk: '#ffffff', kisilik: 'Bulutları sayan, sayıyı hep şaşıran bekçi.',
    gorunum: { tur: 'insan', sac: '#f4f1ff', gomlek: '#9ab8e8', pantolon: '#e6e1fa', ayakkabi: '#c9c3d9', stil: 'sapka', sapka: '#4a6a9a' },
    yer: [{ kisim: '3-2', sutun: 118 }], hareket: 'sabit', tur: 'konusur', ses: [560, 'sine'],
    diyalog: { ilk: [['bulut_bekcisi', 'Bin iki yüz on bir, bin iki yüz on iki... Ay! Saydığım bulutu unuttum. Baştan.']],
      teslim: [['bulut_bekcisi', 'Bana mektup mu? Kimden? ...Annemden! Kırk yıldır bekliyordum. Teşekkür ederim.'], ['~mete', 'Kırk yıl mı? Güvercin gerçekten geç kalmış.']],
      tekrar: [[['bulut_bekcisi', 'Bulutları saymak zor, çünkü biri hep ötekine karışıyor. Tıpkı sizin gibi, dört kişisiniz ama hep tek kişi gibisiniz.']]] } },

  /* ---------------- 4. Bölüm ---------------- */
  { id: 'kule_gorevlisi', ad: 'Kule Görevlisi', renk: '#c3b6f2', kisilik: 'Kont Pus\'a yıllardır çay taşıyan, kimsenin fark etmediği yorgun görevli.',
    gorunum: { tur: 'insan', sac: '#2a2a3a', gomlek: '#3a2a5a', pantolon: '#2a2040', ayakkabi: '#1a1428', stil: 'kisa' },
    yer: [{ kisim: '4-1', sutun: 30 }], hareket: 'gezer', tur: 'bilgi', ses: [330, 'triangle'],
    diyalog: { ilk: [['kule_gorevlisi', 'Şşş. Ben burada yokum. Kont Pus\'un çayını taşıyorum, yirmi yıldır. Bana kimse bakmaz.'],
      ['kule_gorevlisi', 'Şövalyeler önden vurulmaz, bilirsiniz. Ama sırtları hep pencereye dönük. Pencere tarafından gelin.']],
      pov: { eftu: [['kule_gorevlisi', 'Sen koşan çocuksun. Kulede koşmak yasak. Ama sen yine de koş.']], esref: [['kule_gorevlisi', 'Makineyi sen mi kapatacaksın? Uğultudan uyuyamıyorum. Lütfen.']] },
      tekrar: [[['kule_gorevlisi', 'Kont Pus aslında çayını şekersiz içer. Kimse bilmez. Ben bilirim.']], [['kule_gorevlisi', 'Pelerinli biri gece geliyor. Çayını ben taşıyorum. Hep ıhlamur ister.', { adimMax: 34 }]]] } },
  { id: 'cirak_sovalye', ad: 'Çırak Şövalye', renk: '#d7dbe8', kisilik: 'Kalkanı çok ağır olan, savaşmak istemeyen genç şövalye.',
    gorunum: { tur: 'hayvan', hayvan: 'sis', renk: '#d7dbe8', renk2: '#9aa3b5' },
    yer: [{ kisim: '4-2', sutun: 14 }], hareket: 'sabit', tur: 'gorev', ses: [500, 'square'],
    gorev: { id: 'sovalye', ad: 'Ağabeyleri Sakinleştir', tur: 'yen', hedef: { kisim: '4-2', dusman: 'n', sayi: 2 }, odul: { avokado: 15, bayrak: 'cirak_dost' } },
    diyalog: {
      gorevOnce: [['cirak_sovalye', 'Ben savaşmak istemiyorum. Ama ağabeylerim beni zorluyor. İkisini sakinleştirirseniz kaçabilirim.'],
        { choice: [{ t: 'Sakinleştiririz. Arkalarından.', set: { q_sovalye: 1 } }, { t: 'Belki sen de bizimle gelirsin?', then: [['cirak_sovalye', 'Kalkanım çok ağır. Bir adım atınca nefesim kesiliyor. Önce onlar.']] }] }],
      gorevSirasinda: [['cirak_sovalye', 'Daha sakinleşmediler. Kalkanlarının arkasından vurun, öyle anlıyorlar.']],
      gorevTamam: [['cirak_sovalye', 'Sakinler! Sonunda! Kalkanımı bırakıyorum. Al bunları, kulenin hazinesinden. Kont Pus saymaz zaten.']],
      gorevSonra: [['cirak_sovalye', 'Kalkansız hafifim. Şimdi ne yapacağım? Belki uçurtma yaparım.']] } },
];
