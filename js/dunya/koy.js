'use strict';
/* Yıldız Taşı: Phase 5.1 dikey dilim verisi (önsöz + Fısıltı Ormanı'nın yeni odaları). Kod değil veri; mantık js/dunya/dilim.js'te.
   ORMAN'a eklenir (js/dunya/orman.js'ten sonra yüklenir). Harita karoları orman.js başındaki tabloda; ek olarak:
     R  kök perdesi (Ninni Ana'nın yuvasındaki kestirme; çözülünce açılır: kapı 'ninni_yuva_R')
     N  ninni dizesi (odanın dize listesinden sırayla: [dize no, fener gerekir mi])
     W  "sonra dönerim" noktası (odanın sonra alanı: kristal / demir / ruzgar; o an geçilemez, sonraki perdelerin aracı gerekir)
     J  kişisel sahne noktası (odanın sahne alanı: kule / enkaz; yaklaşınca bir kez)
     I  Fısıltı Ağacı (sır pazarı)
   Dünya ızgarası: köy Orman Kenarı'nın batısında (x < 0); Kök Yolu köyün ve ormanın altında (y 14-26); Ninni'nin odaları Sisli Geçit'in altında;
   Sisli Koru Kayın Gövdesi'nin doğusunda (Gövde'nin sağ duvarındaki yarıktan). */
Object.assign(ORMAN.konusmaci, {
  melisa: ['Melisa', '#d8a886'], merve: ['Merve', '#f0b85a'], pitircik: ['Pıtırcık', '#cf7d2e'], kont: ['Kont Pus', '#8a4a1c'],
  oncu: ['Öncü Selim', '#e8d8a8'], fisilti: ['Fısıltı Ağacı', '#6b8582'], kalabalik: ['Kalabalık', '#c9c2a8'],
});
ORMAN.baslangic = 'koy_meydan';

Object.assign(ORMAN.odalar, {
  /* ---------------- ÖNSÖZ: Pırıltı Köyü ---------------- */
  koy_kule: {
    ad: "Şenlik Kulesi", cikmaz: true, x: -112, y: -22, w: 22, h: 36, karanlik: 0.3, malzeme: 'toprak', sis: 0.35, giris: [18, 32], koy: true, govdeYok: true,
    harita: [
      '#....................#',
      '#....................#',
      '#....................#',
      '#....................#',
      '#....................#',
      '#.........J..........#',
      '#..================..#',
      '#....................#',
      '#....................#',
      '#...=====............#',
      '#....................#',
      '#....................#',
      '#...........=====....#',
      '#....................#',
      '#....................#',
      '#...=====............#',
      '#....................#',
      '#....................#',
      '#...........=====....#',
      '#....................#',
      '#....................#',
      '#...=====............#',
      '#.....................',
      '#.....................',
      '#...........=====.....',
      '#.....................',
      '#.....................',
      '#...=====.............',
      '#.....................',
      '#.....................',
      '#...........=====.....',
      '#.....................',
      '#.....1...............',
      '######################',
      '######################',
      '######################',
    ],
    dekor: [["iskele", 2, 32, 18, 27], ["flama", 3, 7, 15, 4], ["kandil", 2, 20, 18, 3]],
    sahne: 'kule',
    notlar: {
      1: "Kulenin alt kirişi: her şenlikte bir çentik. Saydın: otuz. On iki yıl önceki çentiğin yanına biri küçük bir planör kazımış. Kimin kazıdığını kimse hatırlamıyor.",
    },
    ilk: [],
  },
  koy_meydan: {
    ad: "Şenlik Meydanı", x: -90, y: 0, w: 40, h: 14, karanlik: 0.25, malzeme: 'toprak', sis: 0.3, giris: [8, 10], koy: true, govdeYok: true,
    harita: [
      '........................................',
      '........................................',
      '........................................',
      '........................................',
      '........................................',
      '........................................',
      '........................................',
      '........................................',
      '.............................2..........',
      '..........................######........',
      '....S...P.....1...........######...3....',
      '########################################',
      '########################################',
      '########################################',
    ],
    dekor: [["evArka", 0, 10, 9], ["kalabalik", 21, 10, 14], ["tezgah", 2, 10, 2], ["kandil", 1, 4, 38, 5], ["flama", 22, 6, 14, 4], ["kursu", 26, 10], ["sofra", 17, 10], ["kamyonet", 36, 10], ["direk", 14, 10]],
    notlar: {
      1: "Şenlik direği. Dördünüzün çentikleri: her yıl dört tane, on bir yıldır. Bu yılınkileri henüz atmadınız.",
      2: "Kürsü. Kont'un taşı burada yükselecek. Tahtaya otuz yıldır aynı söz kazınır: \"Işık bizimle.\"",
      3: "Mert'in kamyoneti. Kasasında şenlik için taşınmış fıçılar. Mert yok; anahtar kontakta.",
    },
    ilk: [],
  },
  koy_sokak: {
    ad: "Köy Yolu", x: -50, y: 0, w: 30, h: 14, karanlik: 0.3, malzeme: 'toprak', sis: 0.35, giris: [2, 10], koy: true, devGovde: false,
    harita: [
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '...E.....1...####.......2.....',
      '##############################',
      '##############################',
      '##############################',
    ],
    dekor: [["ev", 1, 10, 7, 3, 0], ["ev", 17, 10, 6, 2, 3], ["cit", 9, 10, 2], ["kandil", 0, 5, 30, 4], ["mezarlik", 24, 10]],
    esya: ['akce'],
    notlar: {
      1: "On iki ev, on iki kapı. Her kapının üstünde bir fener kancası. Yarısında fener yok.",
      2: "Köyün mezarlığı. Taşların çoğu adsız; adları otuz yıl önce kazınmış.",
    },
    ilk: [],
  },
  koy_bahce: {
    ad: "Melisa'nın Bahçesi", x: -20, y: 0, w: 20, h: 14, karanlik: 0.3, malzeme: 'toprak', sis: 0.45, giris: [2, 10], koy: true, devGovde: false,
    harita: [
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....................',
      '....1........2......',
      '########..##########',
      '########==##########',
      '########..##########',
    ],
    dekor: [["kandil", 0, 4, 12, 3], ["tebesir", 5, 10], ["kuyu", 8, 10]],
    notlar: {
      1: "Merve'nin tebeşir çizimleri: dört çöp adam, ortalarında bir yıldız. Birinin elinde bir fener.",
      2: "Eski bir kök kuyusu. Dipte bir kapak var; aşağıdan sürgülü. Melisa çocukken bile açılmadığını söylüyor.",
    },
    ilk: [],
  },

  /* ---------------- DÖNÜŞ: Kök Yolu (Ninni çözülünce açılan kestirme) ---------------- */
  kok_yolu: {
    ad: "Kök Yolu", kapiArkasi: 'ninni_yuva_R', x: -20, y: 14, w: 84, h: 12, karanlik: 0.7, malzeme: 'odun', sis: 0.2, ic: true, giris: [80, 8],
    harita: [
      '########DD##########################################################################',
      '######......########################################################################',
      '######...L..########################################################################',
      '#.......====........................................................................',
      '#...................................................................................',
      '#...................................................................................',
      '#.....===...........................................................................',
      '#...........................................####....................................',
      '#...................###.......1.........S...####..........2.....###.......3.........',
      '####################################################################################',
      '####################################################################################',
      '####################################################################################',
    ],
    dekor: [["kokler", 14, 8], ["kokler", 52, 8], ["mantar", 26, 8], ["mantar", 70, 8], ["mum", 36, 8]],
    dusman: [['pusucu', 25, 8], ['pusucu', 55, 8]],
    notlar: {
      1: "Köklerin arasına gömülmüş taşlar; her birinde dört köşeli bir yıldız. Bekçiler bu yolu biliyormuş. Saray kazıtmış ama derin kazımışlar.",
      2: "Kökün içine oyulmuş bir oyuk: on iki küçük ayakkabı, sıra sıra. Ninni Ana topladıklarını burada saklamış. Hiçbiri yeni değil.",
      3: "Kök perdesinin ardı: yuvanın soğuğu hâlâ burada.",
      L: "Kuyunun kapağı. Sürgü paslı ama dönüyor.",
    },
    ilk: [["goko", "Kökler çekildi. Batıya bir yol. Köyün altından geçiyor olmalı."]],
  },

  /* ---------------- NİNNİ ANA ---------------- */
  ninni_esik: {
    ad: "Ninninin Eşiği", kapiArkasi: 'sisli_gecit_C', x: 104, y: 14, w: 30, h: 16, karanlik: 0.62, malzeme: 'odun', sis: 0.5, ic: true, giris: [20, 12],
    harita: [
      '####################..########',
      '####################..########',
      '####################..########',
      '####################..########',
      '#............................#',
      '.............................#',
      '.............................#',
      '.............................#',
      '.............................#',
      '.........====................#',
      '.............................#',
      '.............................#',
      '............N....1......S....#',
      '##############################',
      '##############################',
      '##############################',
    ],
    dekor: [["besikler", 3, 3, 24], ["mantar", 27, 12], ["kokler", 6, 12]],
    dize: [[4, false]],
    dusman: [['oduncu', 7, 12]],
    notlar: {
      1: "Köklerden sarkan beşikler: on iki. Hepsi boş, hepsi sallanıyor. Rüzgâr yok.",
    },
    ilk: [["goko", "Buradan dönüş yok. Aşağıda biri şarkı söylüyor."]],
  },
  ninni_yuva: {
    ad: "Ninni Ana'nın Yuvası", kapiArkasi: 'sisli_gecit_C', x: 64, y: 14, w: 40, h: 16, karanlik: 0.6, malzeme: 'odun', sis: 0.6, ic: true, giris: [37, 12],
    harita: [
      '########################################',
      '########################################',
      '##.....................................#',
      'RR.....................................#',
      'RR.....................................#',
      'RR......................................',
      'RR......................................',
      'RR..........====..........====..........',
      'RR......................................',
      '####....................................',
      '####.===................................',
      '####....................................',
      '####.............................1......',
      '########################################',
      '########################################',
      '########################################',
    ],
    dekor: [["besikler", 6, 2, 30], ["merveBesik", 8, 12]],
    boss: { tur: 'ninni', tx: 21, ty: 12 },
    notlar: {
      1: "Kökten örülmüş bir yuva. Duvarlarda tırnak izleri, sayı sayar gibi: dörderli, dörderli. Sonu yok.",
    },
    ilk: [],
  },

  /* ---------------- İSTEĞE BAĞLI: Sisli Koru ---------------- */
  sisli_koru: {
    ad: "Sisli Koru", x: 100, y: -34, w: 44, h: 22, karanlik: 0.66, malzeme: 'toprak', sis: 1.0, giris: [2, 6],
    harita: [
      '########################....################',
      '########################....################',
      '#........................===...............#',
      '#...........................................',
      '............................................',
      '.........................====...............',
      '............................................',
      '######......................................',
      '######......................................',
      '#......==.............====..................',
      '#....................................N.J.A.#',
      '#...................................########',
      '#......==...........................########',
      '#...................==..............########',
      '#...............................==..########',
      '#........==....==........==.........########',
      '#............GGGGGGGGGGGGGGGGGG.....########',
      '#.W.A...1....^^^^^^^^^^^^^^^^^^...A.########',
      '############################################',
      '############################################',
      '############################################',
      '############################################',
    ],
    dekor: [["mantar", 10, 17], ["kokler", 33, 17], ["planor", 38, 10]],
    dize: [[3, false]], adlar: ['hamdi', 'necla', 'ilyas'], sonra: 'kristal', sahne: 'enkaz', devGovde: [7],
    dusman: [['oduncu', 9, 17], ['oduncu', 33, 17], ['pusucu', 22, 12], ['mantar', 5, 17], ['tilki', 29, 17], ['tilki', 31, 17]],   // 4: tilkiler sersemleyen oduncuyu avlar
    notlar: {
      1: "Ağaçlar burada sık ve eğri; hepsi aynı yöne, Kayın'a doğru eğilmiş. Aradaki toprak dikenli. Işık olmadan geçilmez; ışıkla da zor.",
    },
    ilk: [["goko", "Sis burada yoğun. Biri bu koruyu saklamak istemiş."]],
  },
});

/* ---------------- Phase 5.1 tamamlama: eksik odalar (WORLD > 8) ---------------- */
Object.assign(ORMAN.odalar, {
  /* Orman Kenarı +2: ağaç tepesine tırmanış ve manzara (Saray gözcüsünün izi) · gizli Bekçi zulası (çatlak duvar: barut testisi) */
  kenar_tepe: {
    ad: "Kenar Meşesi", x: 2, y: -14, w: 22, h: 14, karanlik: 0.4, malzeme: 'toprak', sis: 0.45, giris: [12, 11], devGovde: [10],
    harita: [
      '#....................#',
      '#....................#',
      '#...............1....#',
      '#.............=====...',
      '#.....................',
      '#.....................',
      '#.......=====.........',
      '#.....................',
      'C...2.................',
      'C..====...............',
      'C.....................',
      'C................E...#',
      '#########.......######',
      '#########.=====.######',
    ],
    dekor: [["flama", 2, 1, 18, 3]],
    esya: ['akce'],
    dusman: [['pusucu', 10, 5], ['pusucu', 17, 2], ['tilki', 3, 11], ['tilki', 6, 11]],      // derinlik turu 4: tilki sürüsü
    notlar: {
      1: "Dalların arasından bütün köy görünüyor. Meydanın kürsüsü kararmış; kulenin fenerleri sönük. Kuzeyde, Sis Kulesi'nin tepesinde tek bir ışık yanıyor.",
      2: "Dala çakılmış yepyeni bir dürbün sehpası. Çivileri parlak; Saray demircisinin işi. Dürbün kampı görüyor, köyü değil. Biri burada birini bekliyormuş.",
    },
    ilk: [["goko", "Yukarıdan bütün yol görünüyor. Köyden kampa, kamptan Kayın'a."]],
  },
  zula: {
    ad: "Bekçi Zulası", cikmaz: true, kapiArkasi: 'kenar_tepe_C', x: -18, y: -14, w: 20, h: 14, karanlik: 0.55, malzeme: 'odun', ic: true, sis: 0.2, giris: [16, 11], govdeYok: true,
    harita: [
      '####################',
      '####################',
      '####################',
      '##.................#',
      '##.................#',
      '##.................#',
      '##.................#',
      '##....E............#',
      '##...====...........',
      '##..................',
      '##..................',
      '##..........1...S...',
      '####################',
      '####################',
    ],
    dekor: [["mum", 4, 11], ["sandik", 9, 11]],
    esya: ['can'],
    notlar: {
      1: "Duvara oyulmuş dört köşeli bir yıldız; altında dört çentik ve bir liste: köyün on iki evinden yağ alan Bekçiler. Son satırın tarihi otuz yıl önce. Ondan sonra kimse yazmamış.",
    },
    ilk: [["goko", "Duvarın arkası boşmuş. Birileri burayı otuz yıl saklamış."]],
  },
  /* Oduncu Kampı +2: yamaçta savaş ve Pıtırcık'ın ikinci sahnesi (Saray izi) · kütük deposunda ödüllü meydan okuma */
  kamp_yamac: {
    ad: "Oduncu Yamacı", x: 24, y: -14, w: 29, h: 14, karanlik: 0.5, malzeme: 'toprak', sis: 0.55, giris: [24, 11], devGovde: false, sahne: 'yamac',
    harita: [
      '###....######################',
      '#...........................#',
      '#...........................#',
      '..====......................#',
      '............................#',
      '............................#',
      '......====..................#',
      '............................#',
      '................====........#',
      '............................#',
      '.........#####..............#',
      '#...1....#####.J.....3.....2#',
      '######################....###',
      '######################....###',
    ],
    dekor: [["kutuk", 7, 11], ["kutuk", 20, 11], ["sandik", 26, 11], ["ates", 17, 11]],
    dusman: [['muhafiz', 19, 11], ['pusucu', 6, 5]],
    cevre: [['halat', 16, 1, 11, 8.6, 10, -0.6]],                     // 2d: dikmeye bağlı halat, sarkan kütüğü tutar; kesilince devriye yolunu süpürür
    notlar: {
      1: "Ağaç kesim çizelgesi: yedi ad, yedi balta. Her adın yanında bir tik. Son günün satırı boş.",
      2: "Saray mühürlü bir sandık; kilidi sağlam. Yanında çizme izleri: biri burada uzun süre beklemiş, ateş yakmadan.",
      3: "Kütüklerin arasında açılmış bir zarf. Saray kâtibinin mührü kırık, içi boş. Kâtipler mühürsüz zarf taşımaz; bunu biri bir şeyle değiştirmek için getirmiş.",
    },
    ilk: [["goko", "Kampın üstü. Kütükler sıra sıra; biri saymış, sonra bırakmış."]],
  },
  kamp_depo: {
    ad: "Kütük Deposu", cikmaz: true, x: 24, y: -30, w: 29, h: 16, karanlik: 0.6, malzeme: 'toprak', sis: 0.4, giris: [3, 12], devGovde: false, govdeYok: true,
    harita: [
      '#############################',
      '#############################',
      '#...........................#',
      '#...........................#',
      '#...........................#',
      '#...........................#',
      '#...........................#',
      '#...........................#',
      '#.............==............#',
      '#.===...................E.E.#',
      '#........==.......==..#######',
      '#.....................#######',
      '#.1...................#######',
      '###....#^^^^^^^^^^^^^########',
      '###....######################',
      '###====######################',
    ],
    dekor: [["kutuk", 5, 12], ["sandik", 25, 9]],
    esya: ['yagSise', 'barut'],
    dusman: [['pusucu', 14, 7], ['oduncu', 24, 9], ['orumcek', 12, 3]],
    cevre: [['kutuk', 23, 4, 3]],                                    // 2d: tavana asılı kütük; halatına vurulunca düşer
    notlar: {
      1: "Kütüklerin arasına sürülmüş kazıklar: kampa gelen yabanı durdurmak için. Şimdi yolu kapatıyor. Öbür uçta oduncuların kış zulası.",
    },
    ilk: [],
  },
  /* Sisli Koru +2 (üçüncüsü dolgu olacağı için yapılmadı; gerekçe PROGRESS): pusu ve ödüllü Sınama Taşı */
  koru_derin: {
    ad: "Koru Derinliği", cikmaz: true, x: 144, y: -34, w: 32, h: 22, karanlik: 0.7, malzeme: 'toprak', sis: 1.0, giris: [2, 9], devGovde: false,
    harita: [
      '################################',
      '################################',
      '#..............................#',
      '...............................#',
      '...............................#',
      '...............................#',
      '...............................#',
      '.........................E.....#',
      '.......................=====...#',
      '...............................#',
      '#######........=====...........#',
      '#######.====...................#',
      '#######........................#',
      '#######.............1..........#',
      '#######...######################',
      '#######...######################',
      '#######...######################',
      '#######^^^######################',
      '################################',
      '################################',
      '################################',
      '################################',
    ],
    dekor: [["mantar", 12, 13], ["kokler", 24, 13], ["sandik", 23, 7]],
    esya: ['yagSise'],
    dusman: [['pusucu', 12, 13], ['pusucu', 16, 13], ['pusucu', 26, 13], ['muhafiz', 22, 13], ['mantar', 10, 13]],   // Mantar Ana pusucuları iyileştirir
    cevre: [['fici', 19, 13]],                                       // 2d: pusu sürüsünün ortasında Saray'ın barut fıçısı
    notlar: {
      1: "Bir Saray muhafızının pelerini, dala asılı. Altında soğumuş bir ateş. Kayıt defterinde tek satır: \"Ulak kampta. Mühürlü zarf. Emir bekleniyor.\"",
    },
    ilk: [["goko", "Yaprak yığınları. Fazla düzgün."]],
  },
  koru_sinama: {
    ad: "Sınama Taşı", cikmaz: true, x: 104, y: -54, w: 40, h: 20, karanlik: 0.62, malzeme: 'toprak', sis: 0.9, giris: [21, 16], govdeYok: true,
    harita: [
      '########################################',
      '########################################',
      '#......................................#',
      '#......................................#',
      '#...................................1..#',
      '#..E..............................####.#',
      '#.#####.GGGGGGGGGGGGGGGGGGGGGGG........#',
      '#.##...................................#',
      '#.##...===....................===......#',
      '#.##...................................#',
      '#.##...................................#',
      '#.##......===...................===....#',
      '#.##...................................#',
      '#.##...................................#',
      '#.##..........===..........===.........#',
      '#.##...................................#',
      '#.##.................S.................#',
      '#^^^^^^^^^^^^^^^^^##====##^^^^^^^^^^^^^#',
      '####################....################',
      '####################====################',
    ],
    dekor: [["mum", 22, 16]],
    esya: ['can'],
    dusman: [['pusucu', 10, 11], ['oduncu', 28, 13]],
    notlar: {
      1: "Taşa kazınmış: \"Işık neyi gösterirse onu sen taşırsın.\" Aynı söz Bekçi Feneri'nin camında da vardı.",
    },
    ilk: [["goko", "Taşın çevresi dikenli. Bekçiler burada birini sınamış."]],
  },
});

/* ---------------- sahne ve metin verisi ---------------- */
ORMAN.dilim = {
  /* ninni: dört dize (bilgi kapısı: dördünü bilen Ninni Ana'yı öldürmeden uyutur) */
  dizeler: {
    1: 'Uyu yavrum, sis kapıda; ışığı ben tutarım.',
    2: 'Saydım, saydım, biri eksik; eksik olan da uyusun.',
    3: 'Kapıya demir geldi, adını alıp götürdü.',
    4: 'Adını bana bırak yavrum; ben unutmam, ben unutmam.',
  },
  dizeYer: { 1: 'Kayın Gövdesi', 2: 'Fener Kulübesi (fenerle)', 3: 'Sisli Koru', 4: 'Ninninin Eşiği' },
  /* "sonra dönerim" noktaları: o an geçilmez; sonraki perdelerin aracı gerekir */
  sonra: {
    kristal: { ad: 'Kristal damar', metin: 'Taşın içinde camgöbeği bir damar; vurunca uğulduyor ama kırılmıyor. Bir çan sesiyle çatlayacak gibi. (Yankı Çanı: Yankı Mağaraları)' },
    demir: { ad: 'Demir kapı', metin: 'Kayın\'ın kökleri arasında Saray mühürlü bir demir kapı. Aşağıdan maden kokusu geliyor. Garnizon izni ya da baskın gerek. (Yankı Mağaraları)' },
    ruzgar: { ad: 'Kopmuş halat', metin: 'Kulübenin direğine bağlı, gökyüzüne uzanan kopmuş bir teleferik halatı. Yukarıdan sürekli bir rüzgâr iniyor. (Rüzgâr Tüyü: Bulut Köprüleri)' },
  },
  /* önsöz: lider seçimi ve dörtlü (dostluk burada gerçek hissettirmeli ki ihanet sonra acıtsın) */
  onsoz: [
    { aktor: { kim: 'mete', gx: -90 * 16 + 11 * 16, gy: 10 * 16 + 16 - 30, face: -1 } },
    { aktor: { kim: 'eftu', gx: -90 * 16 + 13 * 16, gy: 10 * 16 + 16 - 30, face: -1 } },
    { aktor: { kim: 'esref', gx: -90 * 16 + 15 * 16, gy: 10 * 16 + 16 - 30, face: -1 } },
    { bekle: 30 },
    { soyle: [
      ['not', 'Yıldız Şenliği. Pırıltı Köyü\'nün bütün fenerleri yanıyor; yılda bir gece.'],
      ['mete', 'Kova Nine sofraya dört kişilik yer ayırmış. On bir yıldır aynı yer. Hâlâ sığıyoruz.'],
      ['eftu', 'Tören ne zaman? Bir saattir aynı yerde duruyoruz.'],
      ['esref', 'Kont taşı kaldırınca ölçerim kıpırdamalı. Bu gece ilk kez ölçeceğim. İzin almadım.'],
      ['mete', 'Alma. Sorarlarsa ben aldım derim.'],
      ['goko', 'Direğe çentiklerimizi atalım. Ondan sonra tören.'],
      ['eftu', 'Göko. Bu yıl ben atayım; senin elin titriyor.'],
      ['goko', 'Titremiyor. Soğuk.'],
      ['melisa', 'Dördünüz. Kont taşı kaldırırken çocukları kürsüden uzak tutun; kalabalık sıkışır.'],
    ] },
  ],
  liderSor: { soru: ['melisa', 'Kim başınızda bu gece?'], secenekler: [
    { metin: 'Göko.', secim: ['lider', 'goko', 'Şenlik gecesi dörtlünün başına Göko geçti.'] },
    { metin: 'Eftu. (yolu henüz yazılmadı)', kilitli: true },
    { metin: 'Mete. (yolu henüz yazılmadı)', kilitli: true },
    { metin: 'Eşref. (yolu henüz yazılmadı)', kilitli: true },
  ] },
  onsozSon: [
    ['goko', 'Ben öndeyim. Her zamanki gibi.'],
    ['melisa', 'İyi. Merve kuleye çıktı, seni arıyordu. Bir resim çizmiş.'],
    ['not', '*Şenlik Kulesi* meydanın batısında. Tören, Kont gelince başlar.'],
  ],
  /* Göko'nun kişisel açılışı: kulenin tepesinde, babasının planörünün son görüldüğü gökyüzü */
  kule: [
    { soyle: [
      ['not', 'Kulenin tepesinden bütün vadi görünüyor: Fısıltı Kayını, ötesinde Sis Kulesi\'nin ışığı.'],
      ['goko', 'On iki yıl önce babamın planörü şuradan, Kayın\'ın üstünden geçti. Sonra hiç.'],
      ['not', 'Doğan bir sabah uçtu. Bir hafta sonra köyde onun adını anan kalmadı. Göko dışında.'],
      ['goko', 'Herkes "gitti" diyor. Kimse nereye diye sormuyor.'],
    ] },
    { aktor: { kim: 'merve', gx: -112 * 16 + 4 * 16, gy: -22 * 16 + 6 * 16 - 30, face: 1 } },
    { yuru: 'merve', gx: -112 * 16 + 8 * 16, hiz: 0.9 },
    { soyle: [
      ['merve', 'Göko. Bunu senin için çizdim.'],
      ['not', 'Bir kâğıt: kanatlı bir gölge, Kayın\'ın üstünde. Altında çocuk yazısıyla: DOĞAN AMCA.'],
      ['goko', 'Bu adı nereden biliyorsun, Merve?'],
      ['merve', 'Gökte bir iz var. Herkes görmüyor. Sen görüyorsun, ben görüyorum.'],
      ['merve', 'Annem çağırıyor. Tören başlıyor.'],
    ] },
    { yuru: 'merve', gx: -112 * 16 - 60, hiz: 1.1, sil: true, bekle: false },
    { bekle: 30 },
  ],
  /* tören: taş kırılır, ışık söner, Merve kaybolur */
  toren: [
    { aktor: { kim: 'kont', gx: -90 * 16 + 28 * 16 + 3, gy: 9 * 16 - 30, face: -1 } },
    { aktor: { kim: 'koylu', gx: -90 * 16 + 20 * 16, gy: 10 * 16 + 16 - 30, face: 1 } },
    { aktor: { kim: 'koylu', gx: -90 * 16 + 23 * 16, gy: 10 * 16 + 16 - 30, face: 1 } },
    { aktor: { kim: 'koylu', gx: -90 * 16 + 34 * 16, gy: 10 * 16 + 16 - 30, face: -1 } },
    { bekle: 20 },
    { soyle: [
      ['not', 'Kalabalık sustu. Kont Pus kürsüye çıktı; elinde Yıldız Taşı, kehribar bir kalp gibi atıyor.'],
      ['kont', 'Otuz yıldır bu taş vadiyi kışlardan korudu. Bu gece de koruyacak.'],
      ['kont', 'Işık bizimle.'],
      ['kalabalik', 'Işık bizimle.'],
      ['esref', 'Ölçer kıpırdamıyor. Ters dönüyor. Bu olmaz.'],
      ['eftu', 'Göko. Kürsüden uzaklaşalım.'],
      ['goko', 'Neden?'],
      ['eftu', 'Bilmiyorum. Uzaklaşalım.'],
      ['not', 'Kont taşı başının üstüne kaldırdı. Bir çıt. Sonra bir tane daha.'],
    ] },
    { fn: D => Dilim.tasKir(D) },
    { bekle: 70 },
    { fn: D => Dilim.karanlikOl(D) },
    { bekle: 30 },
    { soyle: [
      ['not', 'Taş dört parçaya bölündü. Işık söndü: bütün fenerler aynı anda.'],
      ['mete', 'Duydunuz mu? Biri adımı söyledi. Karanlıkta.'],
      ['esref', 'Dört parça. Dört yöne uçtu. Birini Kayın\'a doğru gördüm.'],
      ['not', 'Sis yerden yükseldi: dizlere, bellere, yüzlere.'],
      ['melisa', 'Merve? Merve!'],
      ['melisa', 'Biraz önce buradaydı. Elini tutuyordum. Bıraktım. Bir an bıraktım.'],
    ] },
    { sil: 'kont' },
    { fn: D => Dilim.kalabalikDagil(D) },
    { bekle: 20 },
    { soyle: [
      ['eftu', 'Bahçeye doğru koşan bir çocuk gördüm. Ormana.'],
      ['goko', 'Melisa, burada kal. Kova Nine\'yle kal. Biz buluruz.'],
      ['melisa', 'Bulun. Göko, onu bulun.'],
      ['not', 'Merve\'nin izi bahçeden ormana gidiyor. *Melisa\'nın Bahçesi* köyün doğusunda.'],
    ] },
    { yuru: 'eftu', gx: -20 * 16 + 300, hiz: 2.4, sil: true, bekle: false },
    { yuru: 'mete', gx: -20 * 16 + 300, hiz: 1.6, sil: true, bekle: false },
    { yuru: 'esref', gx: -20 * 16 + 300, hiz: 1.8, sil: true, bekle: false },
    { bekle: 40 },
  ],
  bariyer: [['goko', 'Önce tören. Melisa\'ya söz verdim; çocuklar kürsüden uzak duracak.']],
  kuleIpucu: [['melisa', 'Kont daha gelmedi. Merve kuleye çıktı, seni arıyordu. Meydanın batısında.']],
  /* Göko'nun kişisel sahnesi: Doğan'ın enkazı (Sisli Koru). Sır: kurşun deliği; arkadaşlarından saklar. */
  enkaz: [
    { soyle: [
      ['not', 'Ağaçların arasına saplanmış bir planör kanadı. Kumaşı çürümüş, gövdesi yosun tutmuş.'],
      ['goko', 'Kuyruğundaki işaret. Babamın kuşu.'],
      ['not', 'Gövdenin yanında, tahtada düzgün, yuvarlak bir delik. Kenarları içe kıvrılmış.'],
      ['goko', 'Dallar böyle delik açmaz.'],
      ['not', 'Kokpitin altında yağlı bezle sarılmış bir defter kabı. İçi boş. Kapağın iç yüzünde tek harf: D.'],
      ['goko', 'Düşmedi. Düşürdüler.'],
    ] },
    { olay: 'dogan_enkaz' },
  ],
  /* Ninni Ana'nın yuvası */
  ninniGiris: [
    { soyle: [
      ['not', 'Köklerden örülmüş bir beşik. İçinde Merve uyuyor; nefesi düzgün.'],
      ['ninni', 'Şşş. Uyandırma. Bu sefer kimse almayacak.'],
      ['goko', 'O köyün çocuğu. Annesi bekliyor.'],
      ['ninni', 'Annesi. Ben de anneydim. Kapıya geldiler, aldılar. Bir daha kimse almayacak.'],
    ] },
    { olay: 'ninni_gordu' },
  ],
  ninniSavas: [['goko', 'Merve\'yi geri ver.'], ['ninni', 'Hayır. Hayır. Saydım. Hepsi burada. HEPSİ BURADA.']],
  ninniYikildi: [['not', 'Ninni Ana yere çöktü. Örtüsü sis gibi dağılıyor; beşiğe uzanan eli titriyor.'], ['ninni', 'Saydım... kaç taneydiler...']],
  merveUyanir: [
    ['merve', 'Göko? Rüyamda bir kadın şarkı söylüyordu. Sonunu hep unutuyordu.'],
    ['goko', 'Eve gidiyoruz.'],
    ['merve', 'Yolu biliyorum. Kökler gösterdi.'],
    ['not', 'Yuvanın batısında kökler çekildi: köyün altına inen bir yol. *Kestirme açıldı.*'],
  ],
  /* köye dönüş: seçimlerin sonucu köyde */
  donus: [
    ['melisa', 'Merve!'],
    ['merve', 'Anne. Bir kadın şarkı söyledi. Sonra Göko geldi.'],
    ['melisa', 'Borcumu nasıl öderim bilmiyorum.'],
    ['goko', 'Ödeme. Kapını açık tut, yeter.'],
  ],
  /* Pıtırcık'ın ikinci sahnesi (Oduncu Yamacı): mektup, söz; sırtta bir gölge */
  yamac: [
    { aktor: { kim: 'pitircik', gx: 24 * 16 + 15 * 16 - 2, gy: -14 * 16 + 12 * 16 - 30, face: -1 } },
    { fn: () => { const a = Sahne.aktor('pitircik'); if (a) a.poz = 'in'; } },
    { soyle: [
      ['not', 'Pıtırcık soğuk ateşin başında oturuyor; çantası kucağında, iki eli kayışta.'],
      ['pitircik', 'Kuzenlerimi sayıyordum. Sonra bunu saymaya başladım.'],
      ['not', 'Mühürsüz, ağır bir zarf. Üstünde yalnız bir ad: Melisa.'],
      ['pitircik', 'Şenlikten önceki gece pelerinli biri verdi. "Törenden sonra, muhtara. Kimseye gösterme" dedi.'],
      ['pitircik', 'Sana gösterdim.'],
      ['goko', 'Çantanın kayışı kesilmiş gibi.'],
      ['pitircik', 'Uyuyakaldım bir ara. Uyandığımda zarf yerindeydi. Yerindeydi, değil mi?'],
      ['pitircik', 'Köye dönünce Melisa\'nın kapısına beraber gidelim mi? Yalnız gitmek istemiyorum.'],
      ['goko', 'Beraber.'],
    ] },
    { olay: 'pitircik_soz' },
    { aktor: { kim: 'muhafiz', gx: 24 * 16 + 26 * 16, gy: -14 * 16 + 1 * 16 - 30, face: -1 } },
    { fn: () => { const a = Sahne.aktor('muhafiz'); if (a) a.a = 0.35; } },
    { bekle: 40 },
    { yuru: 'muhafiz', gx: 24 * 16 + 40 * 16, hiz: 1.2, sil: true, bekle: false },
    { soyle: [['pitircik', 'Biri mi vardı orada?'], ['goko', 'Rüzgâr.']] },
    { fn: () => { const a = Sahne.aktor('pitircik'); if (a) a.poz = 'dur'; } },
    { yuru: 'pitircik', gx: 24 * 16 + 23 * 16, hiz: 1, sil: true, bekle: false },
    { bekle: 30 },
  ],
  /* Pıtırcık'ın ölümü (Köy Yolu; Merve bulunduktan hemen sonra). Ortak giriş + kuzenlere göre üç sürüm. Kan yok; ağırlık yarım kalan sözde. */
  olum: {
    giris: [['not', 'Köy Yolu\'nun ortasında, Melisa\'nın kapısına on adım kala, Pıtırcık yere oturmuş. Çantası kucağında. Sırtı bir çite dayalı.']],
    kavusur: [
      ['pitircik', 'Göko. Geldin. Kuzenlerim... dördü geldi. Adlarını bilmiyorlar ama kapıyı bildiler.'],
      ['pitircik', 'Yolda biri vardı. Saray\'ın çizmesi. Zarfı istedi. Kuzenlerim gelince kaçtı. Ama önce...'],
      ['pitircik', 'Bunu al. Melisa\'ya beraber götürecektik. Sen götür.'],
      ['not', 'Mühürsüz, ağır zarf. Pıtırcık\'ın parmakları zarftan bir süre çekilmedi.'],
      ['pitircik', 'İlk iş günüm. Bitmedi mi daha? Bir mektup daha vardı; dağın öbür...'],
      ['not', 'Cümlenin sonu gelmedi.'],
      ['not', 'Kuzenlerinden biri çantayı aldı, omzuna astı. Kimse ağlamadı. Sonra hepsi aynı anda ağladı.'],
    ],
    yalniz: [
      ['not', 'Yanında kimse yok. Çantanın kapağı kesilmiş.'],
      ['pitircik', 'Göko? Geç kaldın. Ben de geç kaldım.'],
      ['pitircik', 'Kuzenlerim gelmedi. Saydım. Hep saydım.'],
      ['pitircik', 'Çizmeli bir adam. Zarfı aldı. Düdüğü çalmadım. Çalsaydım gelir miydin?'],
      ['not', 'Cevap vermeye vakit kalmadı.'],
      ['not', 'Çantada mektuplar duruyor. Mühürsüz zarf yok. Yerinde, Saray kâtibinin mührüyle kapatılmış boş bir zarf.'],
    ],
    yarim: [
      ['not', 'Pıtırcık\'ın elinde yırtık bir zarf; yarısı.'],
      ['pitircik', 'Göko. Çekiştirdi. Bıraktım sandı. Bırakmadım. Yarısını.'],
      ['pitircik', 'Melisa\'ya götür. Öbür yarısını bul. Söz?'],
      ['goko', 'Söz.'],
      ['pitircik', 'İlk iş günüm...'],
      ['not', 'Bitiremedi.'],
    ],
    mektupTam: [['not', '*G.\'nin mektubu.* İçinde Saray\'ın baskın defterinden koparılmış bir yaprak: otuz yıl önce Fener\'de öldürülenlerin adları, altında Kont\'un mührüyle tek kelime: UNUTUN. Kenarda başka bir el: "Taş kırılınca bu adlar geri gelecek. Hatırlayan, kanıtı da tutsun. G."']],
    mektupYarim: [['not', '*G.\'nin mektubunun yarısı.* Kont\'un mührü ve "UNUTUN" kelimesi duruyor; adların listesi yırtılıp gitmiş. Öbür yarısı Saray\'da bir yerde.']],
    dudukYok: [['not', 'Cebinde Pıtırcık\'ın düdüğü. Hiç çalmadın.']],
    karar: { soru: ['not', 'Melisa kapıyı açtı. Sana baktı, sonra yola.'], secenekler: [
      { metin: 'Bunu yapanı bulacağım.', secim: ['pitircik_hesap', 'intikam', 'Pıtırcık\'ı öldüreni bulacağına yemin ettin.'], satirlar: [['goko', 'Bunu yapanı bulacağım. Saray\'da hangi kapının ardında saklanırsa saklansın.'], ['melisa', 'Bulduğunda ne yapacaksın, Göko? Onu da düşün.']] },
      { metin: 'Sus. Melisa\'nın elini tut.', secim: ['pitircik_hesap', 'sessiz', 'Pıtırcık\'ın ölümüne sessiz kaldın; yasını tuttun.'], satirlar: [['melisa', 'Onu kuzenlerinin yanına gömeriz. Adını taşa yazarız. Biri yazmazsa unutulur.']] },
    ] },
    son: [
      ['not', 'Pıtırcık\'ı ertesi sabah gömdüler. Kova Nine dört kişilik sofrasına beşinci bir tabak koydu; kimse kaldırmadı.'],
      ['not', 'Merve mezarın başına bir çizim bıraktı: dört çöp adam, bir de omzunda çanta olan küçük biri.'],
      ['not', 'Gece kuyunun dibinden bir ses geldi: taşa vurulan bir kazma, sonra uzun bir yankı. Melisa kapağı kapattı, sürgüyü çekmedi.'],
      ['goko', 'Ormanın unuttuğunu öğrendik. Aşağıda unutulan daha çok.'],
    ],
  },
  /* Fısıltı Ağacı: sır karşılığı fısıltı (bir dize) */
  agac: {
    bos: [['fisilti', 'Sır ver, fısıltı al. Senin henüz sırrın yok. Gel, bir gün olur.']],
    soru: ['fisilti', 'Bir sır ver. Karşılığında unuttuğun bir şeyi fısıldarım.'],
    verdi: [['fisilti', 'Sır kökten köke gider. Yarın bütün orman bilecek.']],
    hepsi: [['fisilti', 'Bildiğim her dizeyi sana fısıldadım. Başka sır getirme; yer kalmadı.']],
  },
};

/* Derinlik turu 4: isteğe bağlı dövüş odası (js/dunya/arena.js). Kenar Meşesi'nin tepesindeki delikten (Ü: dövüş sürerken kapanan geçit) girilir. */
ORMAN.odalar.ayi_ini = {
  ad: "Ayı İni", x: 2, y: -30, w: 22, h: 16, karanlik: 0.62, malzeme: 'odun', sis: 0.3, ic: true, giris: [12, 14], cikmaz: true,
  harita: [
    '######################',
    '######################',
    '##..................##',
    '#....................#',
    '#...====.............#',
    '#....................#',
    '#............====....#',
    '#....................#',
    '#..====..............#',
    '#...........==.......#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#.......1........2...#',
    '#....................#',
    '##############ÜÜÜ#####',
  ],
  dekor: [["kokler", 3, 14], ["kutuk", 9, 14], ["sandik", 19, 14]],
  notlar: {
    1: "Kemirilmiş kütükler, taze pençe izleri. Bir köşede kurumuş bal peteği ve bir çocuk ayakkabısı. Ayakkabı eski; ayı yeni.",
    2: "Duvara bir zincir çakılmış, ucunda kırık bir tasma. Biri bu ayıyı bağlamış, sonra unutmuş.",
  },
  ilk: [["goko", "Bir kovuk. Hırıltı geliyor."]],
};
/* Derinlik turu 1b: orman odalarının kimliği. Her açık odanın kendi göğü (ay: dolunay / buyuk / hilal / soluk / bulut / yok), uzak silüeti
   (kesik, olu, tepe, kayalik, taclar, sik, yigin; yoksa sık orman), ışık tonu ve uzakta bir işaret nesnesi (ix: odada hangi karo sütununa bağlı).
   Çizim: Sanat.kimlik ve Dunya.draw. Bir oda bu listeden çıkarılırsa eski ortak görünüşe döner. */
const ODA_KIMLIK = {
  kenar:       { ay: 'dolunay', isaret: 'koy', ix: 6 },                                    // ormandan köye geriye bakış: çatılar, kule
  kenar_tepe:  { ay: 'buyuk', uzak: 'tepe', isaret: 'saray', ortaYok: true },                              // manzara: vadi, uzakta Saray'ın gözcü kulesi
  kamp:        { ay: 'bulut', uzak: 'kesik', ton: 'kul', isaret: 'ocak', ix: 22 },          // kesilmiş orman, kömür ocağının dumanı
  kamp_yamac:  { ay: 'hilal', uzak: 'kesik', isaret: 'oluk' },                             // kütük kaydırma oluğu
  kamp_depo:   { ay: 'yok', uzak: 'yigin', ton: 'kul', isaret: 'vinc' },                    // kütük yığınları, tahta vinç
  kayin_dibi:  { ay: 'hilal', ton: 'yesil', isaret: 'kok' },                                // Kayın'ın kök kemerleri
  kayin_dal:   { ay: 'buyuk', uzak: 'taclar', isaret: 'teleferik' },                        // taçların üstü, kopuk teleferik
  mum_sofrasi: { ay: 'dolunay', ton: 'kehribar', isaret: 'mumlar' },                        // tepede dizili mumlar
  sisli_gecit: { ay: 'yok', uzak: 'olu', ton: 'sis', isaret: 'taslar' },                    // ölü ağaçlar, dikili taşlar
  sisli_koru:  { ay: 'soluk', uzak: 'olu', ton: 'soguk', isaret: 'planor', ix: 12, ortaYok: true },        // ölü ağaca takılmış planör kuyruğu
  koru_derin:  { ay: 'yok', uzak: 'sik', ton: 'soguk', isaret: 'nobet', kayinYok: true },   // sık gövdeler, Saray nöbet ateşi
  koru_sinama: { ay: 'hilal', uzak: 'kayalik', isaret: 'sinama' },                          // kayalık, dikili Sınama Taşı
};
for (const [id, K] of Object.entries(ODA_KIMLIK)) if (ORMAN.odalar[id]) ORMAN.odalar[id].kimlik = K;
