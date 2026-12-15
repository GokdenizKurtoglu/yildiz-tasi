# Yıldız Taşı: Oyun Tasarım Belgesi (GDD, Phase 1)

Bu belge **sistemleri** tanımlar. Hikâye: NARRATIVE_DIRECTION · dünya ve kapılar: WORLD_DESIGN · ölçütler: CORE_GAMEPLAY_PILLARS ·
görünüş ve ses: ART_DIRECTION · sıra ve öncelik: ROADMAP. Mevcut sistemlerin durumu: EXISTING_SYSTEMS.
Kullanıcı kararı bekleyen konular **[KARAR]** ile işaretli; özet Bölüm 15'te.

## 1. Özet

| | |
|---|---|
| Tür | 2D piksel sanatlı, bağlantılı dünyada aksiyon-macera (metroidvania esinli), seçimli anlatı |
| Platform | Tarayıcı (HTML5 Canvas, kütüphanesiz); klavye ve dokunmatik |
| Yaş | 16+ (stilize ölüm, kan yok ya da çok az) |
| Süre | İlk oynayış 5-7 saat, %100 10-12 saat |
| Kahramanlar | Göko, Eftu, Mete, Eşref (18-19 yaş); biri lider, üçü ekip |
| Ayırt edici | Seçilen lidere göre değişen bakış açısı; Bitir / Bağışla; unutulanı gösteren Bekçi Feneri (öncül A); bedelli seçimler |

## 2. Oyun döngüleri

- **Dakika:** keşfet → düşmanla karşılaş (oku, kaç, vur) → engel gör → çöz ya da aklına yaz.
- **Saat (bölge):** bölgeye gir → işaret yapısını gör → araç/yetenek kazan → boss (öldür ya da çöz) → köye kestirme → köyde değişikliği gör.
- **Oyun:** perdeler ilerledikçe sırlar açılır; seçimler kimin yaşayacağını ve sonu belirler; oyun bitince başka liderle tekrar.

## 3. Karakter sistemi (yönerge Bölüm 8: gerekçeli öneri ve kullanıcı kararı)

**Değerlendirilen seçenekler:**

| Seçenek | Artı | Eksi |
|---|---|---|
| Anında ekip değişimi (tek tuş) | Esnek, dört hareket seti her an kullanılır | Dört karakter sürekli dengeli olmalı; her kapı dört kişiyle test; hikâye "kim konuşuyor" belirsizleşir |
| **Lider + bağlamsal yardım** (kullanıcı seçti) | Menü yok, softlock yok; hikâye liderin gözünden net; dört hareket setinin hepsi oynanabilir ama hepsi her an değil | Yardım noktaları tasarımda işaretlenmeli; liderler arası denge gene gerekli |
| Yalnız fenerde değişim | Planlama | Geri dönüş artar; yönergenin "sürekli menüye dönme" uyarısına yakın |

**Karar (kullanıcı, 2026-12-15):** lider oyun başında seçilir ve oyun boyu sabittir. Diğer üç kahraman ekipte yürür, işaretli yardım
noktalarında kendiliğinden yardım eder (WORLD > 4.1), hikâyenin merkezindedir ve perde başına en fazla bir kısa bölümde oynanır.
Uygulama aşamalı: ilk tamamlanabilir oyunda yalnız **Göko** seçilebilir; diğer üç liderin kişisel katmanı sonra (ROADMAP Phase 7b).

**Teknik notlar:**
- Mevcut `Player` sınıfı karaktere göre dallanıyor; dört hareket seti zaten var (EXISTING_SYSTEMS > 2). Lider = bir `Player`.
- Ekip: çarpışmasız takipçi varlıklar; liderin son ~1 sn'lik konum geçmişini izler (konum tamponu), ışınlanarak yetişir. Savaşa
  girmezler (hasar almazlar), yalnız **ekip hamlesi** ve yardım animasyonu yapar.
- Kısa oynanabilir bölümler: lider geçici olarak başka `Player` ile değiştirilir; bölüm bitince geri döner.
- Kahramanlar arası bağ (`save.bond`) korunur; ölüm ve gerçek son koşullarında kullanılır.

## 4. Hareket ve keşif yetenekleri

### 4.1 Hareket (yönerge Bölüm 11)

Mevcut his korunur ve ölçülerek iyileştirilir (Phase 3): zıplama arabelleği 7 kare, coyote 6 kare, değişken zıplama, kafa köşesi düzeltmesi.
Eklenecek: **kaçış** (herkeste kısa yuvarlanma, 8-10 kare dokunulmazlık; Eftu'nunki uzun ve saldırıyla iptal edilebilir), **kenara tutunma**
(otomatik, 4 px tolerans), duvarda kayma (yalnız belirli yüzeylerde, keşif kapısı olarak), iniş toparlanması, girdi arabelleği saldırılar için de.
Kural: başarısız atlayışta oyuncu sebebi görebilmeli (kesin karo çarpışması, görünür hitbox kenarları).

| Kahraman | X yeteneği (korunur) | Zıplama | Can | Fark |
|---|---|---|---|---|
| Göko | çift zıplama + süzülme | yüksek | 3 | havada en iyi kontrol |
| Eftu | atılma (dokunulmaz) | orta | 2 | en hızlı |
| Mete | yere çakılma (taş kırar, şok dalgası) | en kısa | 4 | çok dayanıklı, 2 kat hasar |
| Eşref | **icat** (geçici platform / uzak şalter / yem; sapan icat menüsüne geçer) | orta | 3 | gizli nesneleri görür |

### 4.2 Bekçi Feneri (A'ya özel çekirdek araç)

Tuşa basılı tutunca önde bir ışık konisi. Koni içinde **unutulmuş katman** görünür: gizli kapılar ve platformlar, eşyaların sahibinin adı,
sislilerin gerçek yüzü, "Unutulmuşlar" (savaşmayan, adını fısıldayan figürler; adı okunursa Unutulanlar Defteri'ne geçer).
Yakıt: dolan bir çubuk (kayıt noktasında ve bazı kandillerde dolar; para değildir). Yan etki: fener açıkken bazı düşmanlar (pervaneler)
çekilir. Mağarada gerçek karanlık: liderin kendi ışık yarıçapı ~24 px'e iner (şu an 64), fener şarttır (ART > 4).
Başka öncül seçilirse fener sıradan bir ışık aracına dönüşür ve gizli katman kapıları yerini standart gizli geçitlere bırakır.

## 5. Savaş (yönerge Bölüm 12)

### 5.1 Vuruş hissi (her silah için ortak)

- Uyarı karesi: her düşman saldırısından önce okunur bir hazırlık (en az 18 kare normal, 12 kare elit; renk: tehlike kırmızısı parlama).
- Vuruş duraklaması (hitstop): hafif 2, orta 3, ağır 5 kare. Düşman sarsılması (poise): her düşmanın "dayanma" değeri; dolunca sendeler.
- Saldırı taahhüdü: ağır silahta toparlanma kareleri uzun, iptal yok; hafif silahta kaçışla iptal.
- Mevcut korunur: yönlü saldırı (↑, çapraz, havada ↓ ile sekme), kritik, sersemletme. Kombo sayacı kalır ama para ödülü kalkar.
- **Denge ölçütü (Dead Cells'ten uyarlandı):** sıradan düşmanı yakın-riskli silah ~1 sn, orta ~2 sn, uzak-güvenli ~4 sn'de öldürür.

### 5.2 Silah sistemi: neyi koruyoruz (kullanıcı kararı: İmza + Araç)

| Mevcut parça | Öneri | Neden |
|---|---|---|
| Silah türü altyapısı (yakın, seri atış, fırlatma, bumerang, ışın, tuzak) | **Koru** | Araçlar ve imza silahları bunun üstüne kurulur |
| Herkese açık 6 silah, tek tuşla dolaşma | **Değiştir** | Her kahramanın sabit **imza silahı** + **2 araç yuvası** (iki ayrı tuş, dolaşma yok; araçlar fenerde değiştirilir) |
| Depo / dolum | **Koru**, yalnız araçlarda | İmza silahı sınırsız; araçların bedeli var |
| Yönlü saldırı, aşağı vuruş | **Koru** | Platform-dövüş birleşimi |
| Yeni | **Ekip hamlesi** | Tuşla yanındaki bir arkadaş kendi imza silahıyla tek güçlü vuruş yapar (bekleme ~10 sn, sıra döner). Böylece dört imza silahı her oyunda kullanılır |
| Yeni | **Şarjlı vuruş** + **kaçış** | Taahhüt ve okuma derinliği |

Yükseltme: her imza silahında **çatallı yükseltme** (iki yön, biri seçilince öteki o oyunda kapanır); araçlarda tek yükseltme.
Sonradan gelen silah otomatik daha güçlü değildir; her aracın üstün olduğu bir durum vardır.

### 5.3 Silah setleri [KARAR]

Üç set de aynı sistemi kullanır (imza + araç); fark tema, his ve iş yükü. Roller yönergedeki listeye göre (yavaş-ağır, hızlı-kısa, alan,
kalabalık, çevre, yüksek risk, hassas, savunma).

**★ Set 1: "Miras ve Zanaat"** (çelik ve alet, az barut; önerim). İş yükü **1,0x**.

| | Silah | Rol | Artı | Eksi | Çatal |
|---|---|---|---|---|---|
| Göko | **Pervane Palası** (babasının planör pervanesinden dövülmüş kavisli pala) | orta menzil, hava | havada dönen kesik, aşağı pike | yerde sıradan | Pike ↔ Girdap |
| Eftu | **Akrep ve Yelkovan** (ikiz hançer) | çok hızlı, kısa, yüksek risk | dizi, arkadan kritik, kaçışla iptal | kalkanlıya zayıf | Saniye ↔ Gece Yarısı (12. vuruş ağır) |
| Mete | **Değirmen Balyozu** | yavaş, çok ağır | kalkan ve duvar kırar, şok dalgası, basılı tutunca siper | uzun toparlanma | Değirmen (dönen) ↔ Örs (sersemletir) |
| Eşref | **Kurgulu Arbalet** | hassas, uzak | şarjlı delici atış; cıvata türleri (ip cıvatası tırmanma hattı kurar) | yakında zayıf | Keskin ↔ Çoklu |

Araçlar: **Bekçi Feneri** (ışın: gizli katman, sisi yakar) · **Çeki Zinciri** (bumerang altyapısı: fırlat-çek, kanca, kalkan çekme, uzak şalter) ·
**Kuburluk** (tek atımlık çakmaklı tabanca: çok tok, uzun dolum; işaret fişeği atar, karanlığa ışık bırakır) · **Tuz Kesesi** (tuzak: hayaletlerin
geçemediği çizgi) · **Yankı Çanı** (alan: sersemletir, kristal kırar, karanlıkta yankı haritası) · **Kıymık** (lanetli, 5.5).
Neden önerim: halk masalı ve zanaat dokusu tona en uygun olanı; her silah bir karakterin geçmişine bağlı (pervane = Doğan); barut tek araçta
"tok" vurgu olarak kalır.

**Set 2: "Barut ve Demir"** (sert, gürültülü). İş yükü **~1,1x** (mermi ekonomisi, dolum animasyonları, daha çok ses tasarımı).

| | Silah | Rol |
|---|---|---|
| Göko | Süvari kılıcı + tek atımlık tabanca (kılıçla aç, yakından atışla bitir) | orta, ritimli |
| Eftu | Çift namlulu cep tabancası (iki hızlı atış, kısa menzil, hızlı dolum) | hızlı, kısa |
| Mete | Çifte av tüfeği (saçma, büyük geri itme, 2 fişek, uzun dolum) + dipçik | yakın, alan |
| Eşref | Barut topu atar (yay çizen atış, alan hasarı) | uzak, alan |

Araçlar: karbür lambası, kanca tüfeği, dinamit, ayı kapanı, duman bombası. Artı: en tok his. Eksi: western/asker havası halk masalı tonundan
uzaklaşır; dört ateşli silah birbirine benzeyebilir.

**Set 3: "Kıymık Büyüsü"** (büyü). İş yükü **~1,25x** (kodla parçacık efektleri, büyü kaynağı sistemi).

| | Silah | Rol |
|---|---|---|
| Göko | Işık Mızrağı (fırlatılıp geri çağrılır) | orta, hava |
| Eftu | Gölge Adımı (kısa ışınlanma + kesik) | hızlı, yüksek risk |
| Mete | Kut Yumruğu (taş eldiven, yer sarsar) | yakın, alan |
| Eşref | Rün Düzenekleri (yere kurulan tuzak ve kuleler) | alan kontrolü |

Kaynak: düşman yenince dolan "ışık". Artı: görsel olarak en gösterişli. Eksi: "tok" his kodla çizimde en zor olanı; taşın gücünü her yere
yaymak Kıymık'ın tekilliğini ve temayı (taşın bedeli) sulandırır.

### 5.4 Kapma silahları (Cactus McCoy'dan uyarlandı)

Bazı düşmanlar silahını düşürür (oduncu baltası, madenci kazması, muhafız mızrağı, tarikat şamdanı). 6-10 kullanımda kırılır, imza silahının
yerine geçici olarak geçer, çevreyle etkileşebilir (balta kalın sarmaşığı keser). Bölge başına 1-2 tür. Should-have.

### 5.5 Kıymık (lanetli araç; kullanıcı onayladı)

Taş parçasından bıçak. Her şeyi keser, kalkan ve sis duvarı tanımaz. **Bedel:** onunla her öldürmede bir şey unutulur, sırayla: harita
parçaları, NPC adları ("???"), diyalog seçenekleri, sonunda ekip arkadaşlarının adları (isim karışması). Çok kullanım "Yeni Kont" sonuna iter.
Geri alınamaz; ama Unutulanlar Defteri'ndeki adlar bir kısmını geri getirir.

## 6. Bitir / Bağışla (yönerge Bölüm 15, Undertale'den uyarlandı)

Sisli düşman sersemleyince (poise kırılınca) iki seçenek: **Bitir** (tek tuş, hızlı, güvenli) ya da **Bağışla** (fener ışığını 1,5 sn üstünde tut;
yakıt harcar, o sırada açıksın). Bağışlanan sisli köylüye döner: köyde penceresi yanar, bazıları görev ya da dükkân açar. Bitirilenlerin yerinde
köyde mezar olur. Karma çubuğu yok: **dünyanın kendisi gösterir.** Boss'ların çoğunun öldürmeden çözümü var (Bölüm 8).
Sayaçlar `save.mem` içinde; köy, son koşulları ve bazı replikler bunlara bakar. Tarikat ve Muhafız gibi insan düşmanlar bağışlanmaz,
ama bazıları kaçar ya da teslim olur.

## 7. Düşmanlar (yönerge Bölüm 13)

**Davranış çekirdeği (her düşman):** fark etme durumu (önce "?" sonra "!"), görüş ve ses algısı, uyarı karesi, sarsılma, zayıflık, bölgeye
göre davranış, tür içi ve türler arası etkileşim (alarm verme, birbirini avlama). Oturum 8 düşman planı bu çekirdeğe uyarlanır.

**Aileler:** Sisliler (anıda kaybolmuş köylü ve hayvanlar; bağışlanabilir) · Işık Tarikatı (inançlı insanlar) · Kont'un Muhafızları · Yabanlar
(bozulmuş doğa ruhları, iyeler) · Unutulmuşlar (savaşmayan). **Ekosistem:** tilkiler kirpileri avlar, Tarikat sislileri öldürür, sisliler
Tarikat'ın ışığına saldırır, muhafızlar ikisini de kovalar; oyuncu bunu kullanabilir.

| Bölge | Türler (rol) | Elit / mini boss |
|---|---|---|
| Orman | Sisli Oduncu (yakın, rutini bozulunca saldırır) · Yaprak Pusucu (pusucu) · Ağ Örümceği (kontrol) · Aç Tilkiler (sürü) · Pıtırcık'ın kuzenleri (yuvarlanan, bağışlanabilir) · Mantar Ana (destek) | Sisli Ayı (mini boss) |
| Mağara | Yankı Yarasası (sese tepki) · Kör Madenci (yakın, ağır, sese gider) · Sarkıt Avcısı (pusucu) · Kristal Kemirgen (ışığı yer) · Gölge Sümüklü (çevresel) | Madenci Usta'nın kardeşi (bağışlanabilir) |
| Fener Burnu | Boğulmuşlar (suya çeker) · Fener Pervaneleri (feneri söndürür) · Leş Kargaları (pike) · Tuzlu Kabuklu (önden savunma) | Gelgit Yengeci |
| Bulut | Körük Kuşu (iter) · Bulut Yiyen (platform yer) · Şimşek İkizleri (çift) · Kut Hırsızı (bir aracını çalar, kovalarsın) | Karakoncolos (isteğe bağlı, soru sorar) |
| Kule | Sis Şövalyesi (kalkan, arkadan vurulduğunu hatırlar) · Tarikat Mumcusu (destek) · Uşak Kuklalar (makineye bağlı) · Ayna Kalkanlı (mermi yansıtır) · Sis Büyücüsü (sahte platform) · Maskeli Davetliler (balo, sosyal) | Kontes'in Fısıltıcıları |
| Her yer | Solgun Tavşan (nadir; izlersen sırra götürür) · Unutulmuşlar (savaşmayan) · Senin Yankın (öldüğün yerde, seni öldüren anı tekrarlar) | — |

Mevcut 19 türün çizim ve davranış kodu yeni türlere temel olur (ör. Sis Şövalyesi, Sisli Kirpi, Boynuzlu Toynak korunur ve yeniden çizilir).
Kural: zorluk can artırarak değil, davranış ve karışımla yükselir.

## 8. Boss'lar (yönerge Bölüm 14)

| Boss | Bölge | Evreler (kısa) | Öldürmeden çözüm | Sonuç |
|---|---|---|---|---|
| Ninni Ana | Orman | ağ ve ninni (yavaşlatır) → düşen beşikler → ağlayış (ışık azalır) | ormanda bulunan 4 dizelik ninniyi söylemek | Merve geri alınır; öldürülürse Merve görür, güveni düşer |
| Çavuş Duman | Mağara | yankılardan emir, askerler dizilir → duman karanlığı, sesinden bulunur → hatırlama | Gece'nin mektubunu göstermek ya da "Adını sordun mu?" | bağışlanırsa bulut yoldaşı |
| Boğulmuş Muhtar | Batık Köy | gelgit yükseldikçe arena daralır | defterine sahte ad yazmak | gerçek adını verirsen unutma başlar |
| Gece (kovalamaca) | Fener Burnu | fırtınada fener huzmesinden kaç | kovalamacayı bitirmek | Gece kaçar, defterini bırakır |
| Rüzgâr Kardeşler | Bulut | önce yenilen kardeşin gücü öbürüne geçer | Yel Ana'nın tüyü ya da kardeşleri birbirine vurdurmak | hayatta kalanın tüyü farklı yetenek |
| Zıpzıp'ın Makinesi | Kule | buhar, dişliler, alarm | Eşref sabote eder | makine kapanınca kule katları değişir |
| Kont Pus | Kule | o karanlıkta görür; kavanoz kırıp ışık yaparsın → kavanoz yutar, bir arkadaşını taklit eder → ışıklar söner | peruğu düşürmek, ona kendi anısını geri vermek | öl / bağışla / tutukla |
| Kontes Peçe | Kule (balo) | maskeli davetliler arasında yer değiştirir; fener gerçek yüzünü gösterir | planını herkesin önünde ifşa etmek | taht ya da sürgün |
| Işığın Kalbi | Çukur | saldırılarından korunurken toplanan anıları ona geri vermek | (dövüşün kendisi bir hatırlatma) | son seçim |
| Gizli: Senin Yankın, Dip Han | oyun sonrası | oyun tarzını kopyalar / fenerini söndürür | — | gizli son parçası |

Her boss: isim kartı, ilk karşılaşma ve tekrar denemelerinde farklı replik (mevcut boss hafızası), en az bir çevre etkileşimi, karşılaşma sonrası
dünyada kalıcı sonuç.

## 9. NPC, görev, ilişki ve anlatı hafızası (yönerge Bölüm 16-20)

- **NPC veritabanı:** `npc_data.js` deseni korunur ve genişler: geçici ad, görünüş, yer (bölge/oda), kısa kişilik, diyalog setleri, etkileşim türü,
  ilişki verisi, görev bağlantıları, görünme/açılma koşulları, **durum değişimleri** (taşınma, kaybolma, ölüm). Kullanıcı adları ve metinleri sonra yeniden yazacak;
  bu yüzden yan NPC'ler kısa tutulur. Hedef: ~35 NPC (ana kadro hariç).
- **İlişki boyutları:** tek puan yerine **Güven** (mevcut puanın yerine), **Korku**, **Borç**. Bazı olaylar bir boyutu kalıcı kilitler (ör. Kontes'e ihanet).
  Açtıkları: konu, görev, anahtar, indirim, gizli yol, bilgi, yardım. Kahramanlar arası bağ (`save.bond`) ayrı kalır.
- **Görev türleri:** keşif, soruşturma, karakter çatışması, çevre bulmacası, dövüş sınavı, ahlaki ikilem, getirme, pazarlık, gizli hedef, çok aşamalı,
  kuru mizahlı yan iş (ör. Tolga'nın 1001. kaydı, Gözcü Sincap'ın çürük borsa işi). Mevcut 4 tür (bul, yen, ulaş, ilet) korunur.
- **Anlatı hafızası (mevcut `memory.js` + `save.flags` üstüne):**

| Yönergedeki kavram | Kayıtta karşılığı |
|---|---|
| storyFlags, choiceHistory | `flags` (korunur), `mem.ch` (seçim geçmişi, korunur) |
| characterMemories, questHistory, bossHistory | `mem.ep`, `npc`, `mem.boss` (korunur) |
| relationshipValues | `rel` → `rel2` (Güven/Korku/Borç) |
| discoveredLocations, unlockedRoutes | yeni `world.rooms` (gezilen), `world.gates` (açılan kapılar) |
| worldStateChanges | yeni `world.state` (gelgit, makine, köy pencereleri/mezarlar) |
| characterSurvivalStates | yeni `fate` (karakter → yaşıyor / ölü / kayıp / sürgün) |
| (yeni) Bitir/Bağışla sayaçları, unutulan adlar, Kıymık kayıpları | `mem.mercy`, `names`, `kiymik` |

Kural: yaşanmamış olaya gönderme yok (her koşullu replik bir alana bağlı; otomatik test).

## 10. Ekonomi ve ilerleme (yönerge Bölüm 21-22)

**Para birimi [KARAR]** (avokado kaldırıldı):
- ★ **Akçe** (vadinin eski sikkesi): sade, ton nötr, her yerde anlaşılır. Önerim.
- **Kor** (taş kırıntısı): tematik ama tehlikeli bir anlam yükler (para toplamak taşı besler mi?); sistemi karıştırır.
- **Takas** (para yok, eşya değiş tokuşu): en özgün, ama her satıcı için takas tablosu: iş yükü yüksek.

**Satıcılar:** Tolga Hoca'nın Tezgâhı (köy; omurga ihanetinden sonra değişir) · Mantarcı (orman: iyileşme, zehir) · Madenci Usta (mağara: araç yükseltme)
· Kayıkçı (Fener Burnu: anı karşılığı geçiş, nadir eşya) · Uçurtmacı (bulut: harita parçası, rüzgâr eşyaları) · Kule Karaborsası (kule: yasak eşyalar,
Kontes ilişkisine bağlı). Mert artık satıcı değil: yolculuk ve iyileşme (ezme kavanozu: şişe benzeri iyileşme, fenerde dolar).
Fiyatlar ilişki ve seçimlerle değişir; bazı eşyalar yalnız görev ya da ilişkiyle açılır.

**İlerleme (sayı enflasyonu yok):** can kabı (sırlarda) · imza silahı çatallı yükseltmeleri · araçlar ve araç yükseltmeleri · keşif yetenekleri ·
**yankı saldırıları** (bağışlanan boss'lar bekleme süreli özel saldırıya dönüşür: merhametin ödülü) · ilişki ödülleri · koleksiyonlar (hikâye için).
Her yükseltme oyunda bir şeyi değiştirmeli (yeni hamle, yeni yol, yeni çözüm).

## 11. Kayıt (yönerge Bölüm 28)

- Yeni anahtar `yildiz-tasi-v3`, `ver` alanı, sıralı göç fonksiyonları, eksik alan onarımı, 3 kayıt yuvası (lider başına oyun tutmak için).
- **Eski kayıtlar [KARAR]:**
  - ★ **Arşivle:** `yildiz-tasi-v2` hiç değiştirilmez, ayrıca yedek anahtara kopyalanır; yeni oyun temiz başlar. Eski kaydı olan oyuncuya ana menüde
    kısa bir not ve gizli bir mektup (ton uygun, şakasız). İçerik tamamen değiştiği için anlamlı tek yol bu.
  - **Göç et:** eski `step`'e göre yeni oyunda ilerleme vermek. Eski içerik yeni dünyada karşılıksız: önermiyorum.
  - **Sıfırla:** eski kaydı silmek. Yönerge yasaklıyor ("sessizce silme"); yalnız kullanıcı açıkça isterse.

## 12. Tekrar oynanabilirlik ve isteğe bağlı içerik (yönerge Bölüm 25-26)

- Başka lider (kişisel katman, başka kesişen sırlar) · 4 ana son + lider kapanışları + 8 tuhaf son · seçime bağlı ölümler ve dünya durumları
  · gizli bölge (Kök Altı), gizli boss'lar, gizli silahlar (Kont'un Bastonu, Duman'ın Nöbet Kalkanı, Gece'nin Fener Mızrağı).
- **Sonlar ekranı:** bulunan sonlar ve ipuçlu boş kutular (Reventure'dan uyarlandı).
- **Yeni Oyun+** (should-have): gerçeği bilen ikinci oyun; bazı karakterler "bunu daha önce yaşamış gibiyim" der (öncül A'da döngü katmanı).
- Meydan okuma odaları: bölge başına 1; ödülü güçlü ama ana yol için gerekli değil.

## 13. Zorluk, erişilebilirlik, arayüz

- Zorluk: **Masal** (hikâye), **Fener** (normal), **Kara Kış** (zor). Ayrıca: oyun hızı, hasar azaltma, haritada her şeyi gösterme, ipucu.
- Okunabilirlik: platform ve düşman her ışıkta seçilebilir; uyarılar renk + biçim + ses (yalnız renge dayanmaz); yazı ölçeği ayarı.
- Arayüz: mevcut `ui.js` altyapısı korunur (net yazı, sayfalama, Ayarlar); görünüş ART_DIRECTION'a göre. Yeni ekranlar: harita, Unutulanlar Defteri,
  seçim geçmişi, sonlar, araç yuvaları.
- Kontroller: mevcut iki düzen korunur; yeni eylemler (kaçış, araç 1, araç 2, ekip hamlesi, fener) Phase 3'te eşlenir, Kontroller ekranında görünür.

## 14. Doğrulama ve test (yönerge Bölüm 30)

- Başsız Edge test koşucusu projeye alınır (`test/run.mjs`, Phase 2 ilk adım).
- **Erişilebilirlik testi:** her kritik kapı, her lider ve her olası ölüm durumu için çözülebilir mi (softlock taraması).
- **Hafıza testi:** yaşanmamış olaya gönderme yok (`memTests` genişler).
- **Son erişimi:** her son en az bir yol ile ulaşılabilir (bayrak simülasyonu).
- **FPS ölçümü** büyük odalarda.
- Elle oynanış ve ekran görüntüsü kontrolü her bölge için; doğrulanamayan her şey raporda açıkça yazılır.

## 15. Karar özeti (kullanıcıya)

| # | Karar | Seçenekler | Önerim |
|---|---|---|---|
| 1 | Hikâye öncülü | A / B / C (NARRATIVE > 3) | A |
| 2 | Silah seti | 1 Miras ve Zanaat / 2 Barut ve Demir / 3 Kıymık Büyüsü | 1 |
| 3 | Para birimi | Akçe / Kor / Takas | Akçe |
| 4 | Eski kayıtlar | Arşivle / Göç et / Sıfırla | Arşivle |
| 5 | Tolga'nın ihaneti (A'da) | Tolga / Kontes | Tolga |
