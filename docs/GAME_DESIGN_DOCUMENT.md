# Yıldız Taşı: Oyun Tasarım Belgesi (GDD, Phase 1)

Bu belge **sistemleri** tanımlar. Hikâye: NARRATIVE_DIRECTION · dünya ve kapılar: WORLD_DESIGN · ölçütler: CORE_GAMEPLAY_PILLARS ·
görünüş ve ses: ART_DIRECTION · sıra ve öncelik: ROADMAP. Mevcut sistemlerin durumu: EXISTING_SYSTEMS.
Kararların durumu Bölüm 15'te. Öncül: **Kırık Kut, V2 "Açık Kut"** (NARRATIVE > 3; onaylı). Phase 1 onaylandı (2026-12-15).

## 1. Özet

| | |
|---|---|
| Tür | 2D piksel sanatlı, bağlantılı dünyada aksiyon-macera (metroidvania esinli), seçimli anlatı |
| Platform | Tarayıcı (HTML5 Canvas, kütüphanesiz); klavye ve dokunmatik |
| Yaş | 16+ (stilize ölüm, kan yok ya da çok az) |
| Süre | İlk oynayış 5-7 saat, %100 10-12 saat |
| Kahramanlar | Göko, Eftu, Mete, Eşref (18-19 yaş); biri lider, üçü ekip |
| Ayırt edici | Kut için güç savaşı ve dörtlünün içinden gelen ihanetler; seçilen lidere göre değişen bakış açısı; Bitir / Bağışla; unutulan geçmişi gösteren Bekçi Feneri; bedelli seçimler |

## 2. Oyun döngüleri

- **Dakika:** keşfet → düşmanla karşılaş (oku, kaç, vur) → engel gör → çöz ya da aklına yaz.
- **Saat (bölge):** bölgeye gir → işaret yapısını gör → araç/yetenek kazan → boss (öldür ya da çöz) → köye kestirme → köyde değişikliği gör.
- **Oyun:** perdeler ilerledikçe sırlar açılır; her parça bir gruba verilir, alınır ya da yok edilir; arkadaşların sebepleri ya çözülür ya ihanete döner;
  seçimler kimin yaşayacağını, kutun kime geçeceğini ve sonu belirler; oyun bitince başka liderle tekrar.

## 3. Karakter sistemi (yönerge Bölüm 8: gerekçeli öneri ve kullanıcı kararı)

**Değerlendirilen seçenekler:**

| Seçenek | Artı | Eksi |
|---|---|---|
| Anında ekip değişimi (tek tuş) | Esnek, dört hareket seti her an kullanılır | Dört karakter sürekli dengeli olmalı; her kapı dört kişiyle test; hikâye "kim konuşuyor" belirsizleşir |
| **Lider + bağlamsal yardım** (kullanıcı seçti) | Menü yok, softlock yok; hikâye liderin gözünden net; dört hareket setinin hepsi oynanabilir ama hepsi her an değil | Yardım noktaları tasarımda işaretlenmeli; liderler arası denge gene gerekli |
| Yalnız fenerde değişim | Planlama | Geri dönüş artar; yönergenin "sürekli menüye dönme" uyarısına yakın |

**Karar (kullanıcı, 2026-12-15):** lider oyun başında seçilir ve oyun boyu sabittir.
Uygulama aşamalı: ilk tamamlanabilir oyunda yalnız **Göko** seçilebilir; diğer üç liderin kişisel katmanı sonra (ROADMAP Phase 7b).

**Güncelleme (kullanıcı geri bildirimi, prototipten sonra, 2026-12-15): tek kahraman.** Oyunda **yalnız lider oynanır**; diğer üç kahraman
yanında yürümez (takipçi yok). Hikâyenin merkezinde kalırlar; onlarla iletişim üç yoldan olur (ayrıntı NARRATIVE > 3.10):
- **Ara sahne:** kısa, hikâye anında; lider kilitlenir, arkadaş gelir, konuşur, yoluna gider.
- **Kamp:** kayıt fenerinin başında bir arkadaş bekleyebilir; ↑ ile konuşulur.
- **Telsiz:** oyunu durdurmayan kısa konuşmalar (olaya bağlı ya da rastgele, her biri bir kez, dünya durumuna bağlı).
Arkadaşlarla oynanan kısımlar **seyrek, kısa yan bölümlerdir** (perde başına en fazla bir; lider geçici olarak değişir, bölüm bitince döner).
Dörtlü hikâyede bilerek **ayrılır** (Orman'ın açılış sahnesi: "İz üçe ayrılıyor; telsizler açık"); ayrı yollar, kimin neyi gördüğünü
(ve sakladığını) belirler: ihanet sistemi bundan beslenir.

**Teknik notlar:**
- Mevcut `Player` sınıfı karaktere göre dallanıyor; dört hareket seti zaten var (EXISTING_SYSTEMS > 2). Lider = bir `Player`.
- Ekip takipçisi yok (kaldırıldı). Arkadaşlar yalnız ara sahnede ve kampta **aktör** olarak çizilir (`js/dunya/sahne.js`).
- Kısa oynanabilir bölümler: lider geçici olarak başka kahramanla değiştirilir (`Lider` + kahraman kimliği); bölüm bitince geri döner (ROADMAP 3.8).
  Uygulandı (prototip): Oduncu Kampı'nın ateşinde Eftu'nun telsizi → "Kuzey Yolu" (Eftu: hançer 2/3/5 kare, uzun dokunulmaz atılma, 2 can);
  bölümde ölünce bölümün başından; bitince kampa ve Göko'ya dönülür. Kahraman saldırıları: Eftu hançer (hasar 1, duraklama 2), Mete balyoz
  (hazırlık 12, hasar 4×2, duraklama 6), Eşref arbalet (cıvata, hasar 2).
- Telsiz: eski `banter.js`'in iskeleti (bekleme süresi, tekrar etmeme, koşullu satır) yeni tonda `Telsiz` olarak yaşar; lakap ve şaka yok.
- Kahramanlar arası bağ (`save.bond`) korunur; **kırılma** (ihanet riski, NARRATIVE > 3.5) ve son koşullarında kullanılır.
- Lider seçimi ayrıca hangi arkadaşların ihanet edebileceğini belirler: liderin kendi sebebi oyuncuya **ayartma** olarak sunulur.
- **İhanet ve ayrılık (V2):** bir arkadaş kendi perdesindeki pencerede ihanet edip ekipten ayrılabilir; aynı oyunda birden çok kişi ayrılabilir.
  Ayrılan arkadaş telsize cevap vermez, kamplarda beklemez, çağrı noktalarına gelmez; o kapılar **liderin kendi yolu ya da araç yolu**yla geçilir
  (WORLD > 4.1). Akıbeti `fate` alanında (`ekip` / `ayrildi` / `olu` / `kayip`). Dönen arkadaş yeniden telsizde ve kamplarda görünür.

### 3.1 Oyun tarzları (HİS TURU 1, 2026-12-15)

Her kahramanın tarzı kişiliğine ve derdine bağlı. Sayılar tek yerde: `js/dunya/his_ayar.js` (`HIS_AYAR`, `SALDIRI`, `MERMI`, `DUSMAN`).
Göko ana oyunun lideri: en geniş araç seti. Diğer üçü yan bölümlerde (ve Kahraman denemesi menüsünde) oynanır; her biri kendi başına eksiksiz.

**Göko: uyum sağlayan.** Babasının planör pervanesinden dövülmüş pala; kaybettiği babanın bıraktığı her aleti kullanmayı öğrenmiş biri.
- Tuşlar: X üçlü kesik (yan → ters yan → ağır bitirici; 14 kare pencere) · ↑+X yukarı · havada X dönen kesik · havada ↓+X pike (sekme) ·
  X basılı 34 kare: şarjlı yarma · C kaç (dokunulmaz) · kaçışın içinde X: atılma kesiği · A/S araçlar (fener, zincir, kuburluk, testi) · Q efsun.
- Güçlü: her durum için bir araç; havada en rahat kahraman (çift zıplama, süzülme). Zayıf: hiçbir şeyde en iyi değil; barutu ve efsunu kıt.
- Kalkanlıya karşı: şarjlı yarma gardı tek vuruşta açar · üçlü kesiğin sonu gardı iki düşürür · pike yukarıdan girer · zincir kalkanı çeker ·
  kuburluk ve testi kalkanı söker · kaçışla arkasına geçince yavaş döner.

**Eftu: görünmeden bitiren.** Saray'a paket taşıyan, ne taşıdığını sormamış biri: görünmemeyi öğrenmiş, bunun bedelini de.
- Tuşlar: X ikiz hançer (çok hızlı, kısa) · C Gölge Adımı (atılma + 75 kare görünmezlik; 120 kare bekleme, arada sıradan atılma).
- Kritik: arkadan ya da sersemlemiş/sabitlenmiş/teslim düşmana ×3. Suikast: fark edilmemişken (ya da görünmezken) arkadan tek vuruş:
  insanı ve yabanı indirir; sisliyi sersemletir (Bitir / Bağışla seçimi korunur); boss'a yalnız büyük hasar (12).
- Sessiz: düşmanlar onu %70 menzilden görür, çıkardığı sesler %40. Can 4 (en az).
- Güçlü: hazırlıklı girerse odayı sessizce temizler. Zayıf: önden kalkanlıya ve kalabalığa karşı kırılgan; hata affetmez.
- Kalkanlıya karşı: Gölge Adımıyla içinden geçip arkasına (görmediği için dönmez) → suikast.

**Mete: yıkan.** Değirmenci oğlu; adını unutmak üzere olan bir köyün taşını taşıyan. Yavaş, ağır, durdurulamaz.
- Tuşlar: X balyoz (hazırlık 12, hasar 5, denge 6; yere inince 52 px şok dalgası iki yana) · yerde C omuz hücumu (zırhlı, iter, gard düşürür) ·
  havada C yere çakılma (56 px çevreyi sersemletir, çatlak duvar kırar).
- Zırh: balyoz sallarken ve hücumda vurulursa hasarı alır ama geri tepmez, saldırısı bölünmez. Can 8 (en çok).
- Güçlü: kalabalık, kalkan, duvar. Zayıf: yavaş; uzun toparlanma; kaçışı yok (hücum yerine geçer); zıplaması alçak.
- Kalkanlıya karşı: balyoz kalkanı önden tek vuruşta söker ve sendeletir.

**Eşref: hesaplayan.** Mucit; bir şeyin nasıl kırılacağını önce görür. Uzaktan, hazırlıkla savaşır.
- Tuşlar: X cıvata (hasar 2) · X basılı 30 kare: delici cıvata (hasar 4, kalkanı söker, iki düşman deler) · yerde C kapan (30 px öne; en çok 2;
  basan düşman 150 kare sabitlenir) · ↑+C önüne iki karo yukarı platform · havada C ayağının altına platform (4 sn).
- Zayıf nokta: Eşref kalkan kayışını (kehribar kıvılcım) ve açıktaki düşmanı (nişan) görür; cıvatası açıktaki düşmana iki kat işler.
- Güçlü: menzil, hazırlık, yol açma (platform). Zayıf: yakında zayıf; atış arası uzun; can 5.
- Kalkanlıya karşı: delici cıvata kalkanı söker · kapan sabitler (sabitlenen kalkan tutmaz) · platformla üstünden geçip arkadan.

**Saray Muhafızı (kalkanlı) artık imkânsız duvar değil:** gard 4 (önden tutulan vuruşlar düşürür, bitince 75 kare açık) · saldırısının
toparlanmasında (40 kare) kalkan iner · ağır zırhla 30 kare geç döner · barut, balyoz, delici cıvata kalkanı söker · zincir çeker · yukarıdan tutmaz.

**Can ve iyileşme:** Göko 6 (can kabıyla artar), Eftu 4, Mete 8, Eşref 5. Kayıt feneri canı tam doldurur. **Merhem**: 3 tane, ↓ basılı
40 kare (dururken, saldırı yokken) +2 can; fenerde ve fenerde uyanınca dolar. **Ardıç tanesi**: bağışlanan köylü bırakır; öldürülen düşmandan
%30, üç öldürmede bir kez garanti; değince +1 can. Gerekçe: zor ama haksız değil; iyileşme hem sınırlı hem riskli (merhem sürerken açıksın).

**Kahraman denemeleri:** duraklatma menüsü > Kahraman denemesi (ya da Hikâye masası): Eftu · Kuzey Yolu, Mete · Değirmen Yolu, Eşref · Saray Deposu.
Hikâyeye ve dünya durumuna yazılmaz; her seferinde baştan; ölünce bölümün başından; sondaki telsizle Göko'ya dönülür.

## 4. Hareket ve keşif yetenekleri

### 4.1 Hareket (yönerge Bölüm 11)

Mevcut his korunur ve ölçülerek iyileştirilir (Phase 3): zıplama arabelleği 7 kare, coyote 6 kare, değişken zıplama, kafa köşesi düzeltmesi.
Eklenecek: **kaçış** (herkeste kısa yuvarlanma, 8-10 kare dokunulmazlık; Eftu'nunki uzun ve saldırıyla iptal edilebilir), **kenara tutunma**
(otomatik, 4 px tolerans), duvarda kayma (yalnız belirli yüzeylerde, keşif kapısı olarak), iniş toparlanması, girdi arabelleği saldırılar için de.
Kural: başarısız atlayışta oyuncu sebebi görebilmeli (kesin karo çarpışması, görünür hitbox kenarları).

**Ölçülen değerler (Phase 3.2, `Lider.HIZ`, 60 kare/sn; test/dunya.js ölçer):**

| Değer | Göko | Not |
|---|---|---|
| Koşu / havada en yüksek hız | 1,75 / 1,9 px/kare | |
| Tek zıplama / çift zıplama yüksekliği | 3,37 / 5,83 karo | gerçek koddan ölçüldü |
| Zıplama arabelleği / coyote | 7 / 6 kare | |
| Süzülme | düşüş en çok 0,75 px/kare, 100 kare | |
| **Kaçış** (C ya da Shift) | 16 kare, ~59 px, ilk 10 kare dokunulmaz, ilk 10 kare yerçekimsiz, sonra 24 kare bekleme; havada bir kez | saldırının toparlanmasını iptal eder |
| **Kenara tutunma** | düşerken duvara doğru basılıysa köşe yakalanır, 4 px (+ düşüş hızı) tolerans; ↑/Z 18 karede tırmanır, ↓ bırakır (14 kare yeniden tutunmaz), ters yön + Z duvardan sıçrar | |
| **İniş toparlanması** | 44 kareden uzun düşüşte 10 kare, hız ×0,3; kısa düşüşte 4 kare, yavaşlama yok; kaçışla iptal | süzülerek inişte yok |
| **Saldırı arabelleği** | 8 kare | kilitliyken basılan saldırı saklanır |
| Diğer kahramanlar (kısa bölümler) | Eftu: koşu 2,25, atılma 22 kare tamamı dokunulmaz, bekleme 10, can 2 · Mete: koşu 1,45, havada C = yere çakılma (çatlak duvar kırar), can 4 · Eşref: C = 3 karoluk geçici platform (4 sn, bekleme 5 sn) | |

| Kahraman | X yeteneği (korunur) | Zıplama | Can | Fark |
|---|---|---|---|---|
| Göko | çift zıplama + süzülme | yüksek | 3 | havada en iyi kontrol |
| Eftu | atılma (dokunulmaz) | orta | 2 | en hızlı |
| Mete | yere çakılma (taş kırar, şok dalgası) | en kısa | 4 | çok dayanıklı, 2 kat hasar |
| Eşref | **icat** (geçici platform / uzak şalter / yem; sapan icat menüsüne geçer) | orta | 3 | gizli nesneleri görür |

### 4.2 Bekçi Feneri ve fener yağı

Tuşa basılı tutunca önde bir ışık konisi. Koni içinde **unutulan geçmiş** görünür: gizli kapılar ve platformlar, sislilerin gerçek yüzü,
suçların izleri (kanıt: Saray baskınının izleri, Doğan'ın defter sayfaları) ve "Unutulmuşlar" (savaşmayan, adını fısıldayan figürler; adı okunursa
Unutulanlar Defteri'ne geçer: Ortak Ateş sonu için kanıt).
**Yakıt: fener yağı** (sınırlı kaynak; kandillerden, Bekçi zulalarından, kaçakçıdan, akçeyle sınırlı miktarda). Aynı yağ köylere ve NPC'lere verilebilir
(NARRATIVE > 3.4): fenerini mi yakarsın, köyü mü korursun? Yan etki: fener açıkken bazı düşmanlar (pervaneler) çekilir.
Mağarada gerçek karanlık: liderin kendi ışık yarıçapı ~24 px'e iner (şu an 64), fener şarttır (ART > 4).

## 5. Savaş (yönerge Bölüm 12)

### 5.1 Vuruş hissi (her silah için ortak)

- Uyarı karesi: her düşman saldırısından önce okunur bir hazırlık (en az 18 kare normal, 12 kare elit; renk: tehlike kırmızısı parlama).
- Vuruş duraklaması (hitstop): hafif 2, orta 3, ağır 5 kare. Düşman sarsılması (poise): her düşmanın "dayanma" değeri; dolunca sendeler.
- Saldırı taahhüdü: ağır silahta toparlanma kareleri uzun, iptal yok; hafif silahta kaçışla iptal.
- Mevcut korunur: yönlü saldırı (↑, çapraz, havada ↓ ile sekme), kritik, sersemletme. Kombo sayacı kalır ama para ödülü kalkar.
- **Denge ölçütü (Dead Cells'ten uyarlandı):** sıradan düşmanı yakın-riskli silah ~1 sn, orta ~2 sn, uzak-güvenli ~4 sn'de öldürür.

**Uygulanan değerler (Phase 3.3-3.7, `js/dunya/savas.js` > `SALDIRI`, `js/dunya/dusman.js` > `DUSMAN`; test/savas.js ölçer):**

| Saldırı (Pervane Palası) | Hazırlık / etkin / toparlanma (kare) | Hasar | Denge | Duraklama | Menzil (ileri, px) | Not |
|---|---|---|---|---|---|---|
| Yan kesik (X) → ters yan → bitirici | 4/4/10 → 3/4/10 → 5/5/16 | 1 → 1 → 2 | 1 → 1 → 3 | 3 → 3 → 5 | 42 → 42 → 48 | üçlü kesik; bitirici gardı 2 düşürür |
| Atılma kesiği (kaçışta X) | 1 / 6 / 12 | 1 | 2 | 3 | 44 | kaçışın hızıyla |
| Yukarı kesik (↑+X) | 3 / 5 / 10 | 1 | 1 | 3 | 40 yukarı | |
| Havada dönen kesik | 2 / 8 / 6 | 1 | 1 | 3 | 34 | çevreyi tarar |
| Pike (havada ↓+X) | 4 / yere ya da hedefe kadar / 6 | 1 | 2 | 3 | 46 aşağı | sekme; kalkan yukarıyı tutmaz |
| Ağır yarma (X'i 34 kare tut) | 3 / 6 / 18 | 3 | 5 | 6 | 56 | gardı tek vuruşta açar |
| Balta (kapma, 8 vuruş) | 9 / 5 / 16 | 3 | 4 | 5 | 40 | kalın sarmaşığı keser |

HİS TURU 1: menziller ~%40 uzadı, kutular daha yüksek; duraklama ve sarsıntı aynı kaldı (tokluk). Eski değerler: yan 30, ağır 40 px.
Ölçülen: Sisli Oduncu (can 6) pala ile **90 kare ≈ 1,5 sn** (ölçüt 1-3 sn; orta silah ~2 sn). Düşman uyarıları: oduncu 24, muhafız 20, pusucu 18 kare.
Oyuncu: can 6 (HİS TURU 1; kandil simgeleri, kahramana göre 4-8), vurulunca 16 kare geri tepme + 70 kare dokunulmazlık, 5 kare duraklama. Diken/uçurum 1 can ve son güvenli yer.
Can biterse ölüm: son kayıt fenerinde uyanış, düşmanlar yerine döner (sislilerle ilgili kararlar kalıcı).
Kayıt feneri: can ve yağ dolar, düşmanlar yerine döner; ikiden fazla araç varsa araç menüsü açılır.

### 5.2 Silah sistemi: neyi koruyoruz (kullanıcı kararı: İmza + Araç)

| Mevcut parça | Öneri | Neden |
|---|---|---|
| Silah türü altyapısı (yakın, seri atış, fırlatma, bumerang, ışın, tuzak) | **Koru** | Araçlar ve imza silahları bunun üstüne kurulur |
| Herkese açık 6 silah, tek tuşla dolaşma | **Değiştir** | Her kahramanın sabit **imza silahı** + **2 araç yuvası** (iki ayrı tuş, dolaşma yok; araçlar fenerde değiştirilir) |
| Depo / dolum | **Koru**, yalnız araçlarda | İmza silahı sınırsız; araçların bedeli var |
| Yönlü saldırı, aşağı vuruş | **Koru** | Platform-dövüş birleşimi |
| ~~Yeni: Ekip hamlesi~~ | **Kaldırıldı** (tek kahraman kararı) | Arkadaş yanında olmadığı için tuşla çağrılan vuruşun karşılığı yok. Yerine **hikâye anına bağlı nadir yardım**: bir arkadaş sahnedeyken (boss dövüşü, ara sahne sonrası) senaryolu tek yardım (ör. Mete'nin duvarı yıkması, Eşref'in fişeği). Dört imza silahı kısa bölümlerde ve hain boss'larında oynanır/görülür |
| Yeni | **Şarjlı vuruş** + **kaçış** | Taahhüt ve okuma derinliği |

**Değişiklik (2026-12-22, derinlik turu, D-13; onay bekliyor):** Göko'nun ana silahı artık değiştirilebilir: Pervane Palası (başlangıç), Muhafız Mızrağı, Ustanın Baltası (Orman), Madenci Kazması, Kırma Çifte (Mağara); kayıt fenerinde seçilir. Eftu, Mete, Eşref imza silahında kalır. Ayrıntı: `docs/PROGRESS.md` > D-13…D-18.

Yükseltme: her imza silahında **çatallı yükseltme** (iki yön, biri seçilince öteki o oyunda kapanır); araçlarda tek yükseltme.
Sonradan gelen silah otomatik daha güçlü değildir; her aracın üstün olduğu bir durum vardır.

### 5.3 Silah seti: karma "Miras ve Zanaat" (kullanıcı kararı, 2026-12-15)

Temel Set 1; buna **birkaç barutlu araç** ve **az sayıda basit büyü** eklenir. Dönem karışık olabilir (kullanıcı: belirli bir dönemde geçmesi gerekmiyor):
çelik ve zanaat ana dokudur, barut nadir ve pahalıdır, büyü iyelerden ve gruplardan öğrenilen küçük "efsun"lardır.

**İmza silahları (her kahramanın kendi silahı, hep elde):**

| | Silah | Rol | Artı | Eksi | Çatal |
|---|---|---|---|---|---|
| Göko | **Pervane Palası** (babasının planör pervanesinden dövülmüş kavisli pala) | orta menzil, hava | havada dönen kesik, aşağı pike | yerde sıradan | Pike ↔ Girdap |
| Eftu | **Akrep ve Yelkovan** (ikiz hançer) | çok hızlı, kısa, yüksek risk | dizi, arkadan kritik, kaçışla iptal | kalkanlıya zayıf | Saniye ↔ Gece Yarısı (12. vuruş ağır) |
| Mete | **Değirmen Balyozu** | yavaş, çok ağır | kalkan ve duvar kırar, şok dalgası, basılı tutunca siper | uzun toparlanma | Değirmen (dönen) ↔ Örs (sersemletir) |
| Eşref | **Kurgulu Arbalet** | hassas, uzak | şarjlı delici atış; ip cıvatası tırmanma hattı kurar | yakında zayıf | Keskin ↔ Çoklu |

**Araçlar (2 yuva; dünyada bulunur, fenerde değiştirilir):**

| Araç | Tür (mevcut altyapı) | Ne yapar | Bedel | Rol |
|---|---|---|---|---|
| **Bekçi Feneri** | ışın | unutulan geçmiş, sisi yakar, Bağışla | fener yağı | keşif, merhamet |
| **Çeki Zinciri** | bumerang | kanca, kalkan çekme, uzak şalter | kısa bekleme | çevre, savunma kırma |
| **Kuburluk** (barut) | atış | tek atımlık çakmaklı tabanca: çok tok, sersemletir, işaret fişeği de atar | uzun dolum, barut | hassas, yüksek hasar |
| **Barut Testisi** (barut) | fırlatma | yay çizerek atılan testi bomba: alan hasarı, çatlak duvar kırar | az taşınır, pahalı | alan, çevre |
| **Yankı Çanı** | alan | sersemletir, kristal kırar, karanlıkta yankı haritası | uyuyan düşmanları uyandırır | kalabalık kontrolü |
| **Kıymık** (lanetli) | yakın | her şeyi keser | her öldürmede bir şey unutulur (5.5) | yüksek risk |

Barut: 2 araç, mermi ve testi sayısı sınırlı. Barut Saray depolarında ve kaçakçıda bulunur; Saray'la düşmansan kıt (grup itibarına bağlı).

**Efsunlar (basit büyü; 1 yuva; should-have):**

| Efsun | Kaynak | Etki | Teknik (mevcut kod) |
|---|---|---|---|
| **Yel Efsunu** | Yel İyeleri (hayatta kalan kardeş) | önündeki düşmanları ve mermileri iten rüzgâr dalgası | alan itme |
| **Kor Efsunu** | Işık Tarikatı (itibar) | kısa menzilli alev patlaması; ağları ve sarmaşıkları yakar | ışın / alan hasarı |
| **Gölge Efsunu** | Fener Bekçileri (Gece) | 2 sn görünmezlik; arkadan saldırı kritik | görünürlük bayrağı |

En basit hâliyle: tek tuş, bekleme süresi, mana yok, yükseltme yok. Hangi efsunu alacağın **hangi grupla yakın olduğuna** bağlı: siyaset oynanışa girer.
İş yükü: küçük (~2 oturum; mevcut mermi/alan kodu + kodla parçacık efekti). Zaman daralırsa Phase 7'ye ertelenir.

**İş yükü:** temel Set 1'e göre ~1,08x (barut: dolum animasyonu ve sesi; efsunlar: üç efekt).

### 5.4 Kapma silahları (Cactus McCoy'dan uyarlandı)

Bazı düşmanlar silahını düşürür (oduncu baltası, madenci kazması, muhafız mızrağı, tarikat şamdanı). 6-10 kullanımda kırılır, imza silahının
yerine geçici olarak geçer, çevreyle etkileşebilir (balta kalın sarmaşığı keser). Bölge başına 1-2 tür. Should-have.

### 5.5 Kıymık (lanetli araç; kullanıcı onayladı)

Taş parçasından bıçak. Her şeyi keser, kalkan ve sis duvarı tanımaz. **Bedel:** onunla her öldürmede bir şey unutulur, sırayla: harita
parçaları, NPC adları ("???"), diyalog seçenekleri, sonunda ekip arkadaşlarının adları (isim karışması). Çok kullanım "Yeni Kont" sonuna iter; Kıymık Kontes'in ayartmalarından biridir.
Geri alınamaz; ama Unutulanlar Defteri'ndeki adlar bir kısmını geri getirir.

## 6. Bitir / Bağışla (yönerge Bölüm 15, Undertale'den uyarlandı)

Sisli düşman sersemleyince (poise kırılınca) iki seçenek: **Bitir** (tek tuş, hızlı, güvenli) ya da **Bağışla** (fener ışığını 1,5 sn üstünde tut;
fener yağı harcar, o sırada açıksın). Bağışlanan sisli köylüye döner: köyde penceresi yanar, bazıları görev ya da dükkân açar. Bitirilenlerin yerinde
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
| Boğulmuş Muhtar | Batık Köy | gelgit yükseldikçe arena daralır | defterine sahte ad olarak kendi adını (İlyas) yazdırmak; ad Batık Meydan'da bulunur | gerçek adını verirsen unutma başlar (can tavanı harf harf düşer) |
| Gece (kovalamaca) | Fener Burnu | fırtınada fener huzmesinden kaç | kovalamacayı bitirmek (yakalanan bir şey kaybeder, sürer) | Gece kaçar, hesap defterini bırakır; Mete ihanet ettiyse feneri Tarikat döndürür |
| Rüzgâr Kardeşler | Bulut | önce yenilen kardeşin gücü öbürüne geçer | Yel Ana'nın tüyü ya da kardeşleri birbirine vurdurmak | hayatta kalanın tüyü farklı yetenek |
| Zıpzıp'ın Makinesi | Kule | buhar, dişliler, alarm | Eşref sabote eder | makine kapanınca kule katları değişir |
| Kont Pus | Kule | o karanlıkta görür; kavanoz kırıp ışık yaparsın → kavanoz yutar, bir arkadaşını taklit eder → ışıklar söner | peruğu düşürmek, ona kendi anısını geri vermek | öl / bağışla / tutukla |
| Kontes Peçe | Kule (balo) | maskeli davetliler arasında yer değiştirir; fener gerçek yüzünü gösterir | planını herkesin önünde ifşa etmek | taht ya da sürgün |
| Kırık Kut (birleşen taş) | Çukur | taş, onu en son tutanın arzusuyla şekillenir; evreler parçaların hangi gruplarda olduğuna göre değişir | kanıtları göstermek (Ortak Ateş yolunda dövüş bir yüzleşmeye döner) | son seçim |
| Hain (koşullu, birden çok olabilir) | ihanetten sonraki perde ya da 6. perde | ihanet eden arkadaş, kendi imza silahı + yeni grubunun aracı (ör. Eftu Kontes'in muhafızlarıyla, Mete Tarikat mumcularıyla) | konuşmak (sebebi çözüldüyse) | dönüş / sürgün / ölüm |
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
  küçük ama ağır yan iş (ör. ölmüş bir köylünün borcunu kapatmak, yanlış adrese giden mektup). Komik yan iş yok (2026-12-22). Mevcut 4 tür (bul, yen, ulaş, ilet) korunur.
- **Anlatı hafızası (mevcut `memory.js` + `save.flags` üstüne):**

| Yönergedeki kavram | Kayıtta karşılığı |
|---|---|
| storyFlags, choiceHistory | `flags` (korunur), `mem.ch` (seçim geçmişi, korunur) |
| characterMemories, questHistory, bossHistory | `mem.ep`, `npc`, `mem.boss` (korunur) |
| relationshipValues | `rel` → `rel2` (Güven/Korku/Borç) |
| (yeni) grup itibarı, kırılma, ayartmalar, parça sahipliği | `fac` (Saray, Tarikat, Bekçiler, Meclis, İyeler), `rupt` (arkadaş başına), `tempt`, `shards` |
| discoveredLocations, unlockedRoutes | yeni `world.rooms` (gezilen), `world.gates` (açılan kapılar) |
| worldStateChanges | yeni `world.state` (gelgit, makine, köy pencereleri/mezarlar) |
| characterSurvivalStates | yeni `fate` (karakter → yaşıyor / ölü / kayıp / sürgün) |
| (yeni) Bitir/Bağışla sayaçları, unutulan adlar, Kıymık kayıpları | `mem.mercy`, `names`, `kiymik` |

Kural: yaşanmamış olaya gönderme yok (her koşullu replik bir alana bağlı; otomatik test).

## 10. Ekonomi ve ilerleme (yönerge Bölüm 21-22)

**Para birimi: Akçe** (kullanıcı kararı; avokado kaldırıldı). Vadinin eski sikkesi; sade, her yerde geçer.
**Fener yağı** para değildir: sınırlı bir kaynak (fener yakıtı, köylere ve NPC'lere verilebilir, akçeyle sınırlı miktarda alınır; fiyatı güç dengesine bağlı).
**Barut** da sınırlı: Saray depoları ve kaçakçı.

**Gruplar ve itibar:** her grubun itibarı (-100..100) dükkân erişimini, fiyatları, yolları (grup kapıları), boss dövüşlerindeki müttefikleri,
efsunları ve sonu etkiler. Bir gruba yardım çoğu zaman başka birini kızdırır. İtibar sayı olarak değil, grubun tavrıyla gösterilir (selam, fiyat, nöbetçi davranışı);
Ayarlar'da sayı görünümü açılabilir.

**Satıcılar:** Tolga Hoca'nın Tezgâhı (köy; her gruba bilgi de satar) · Mantarcı (orman: iyileşme, zehir) · Madenci Usta (mağara: araç yükseltme)
· Kayıkçı (Fener Burnu: anı karşılığı geçiş, nadir eşya) · Uçurtmacı (bulut: harita parçası, rüzgâr eşyaları) · Kule Karaborsası (kule: barut, yasak eşyalar,
Saray itibarına bağlı) · Tarikat Mumcusu (Kor Efsunu, iyileşme; Tarikat itibarı) · Bekçi Zulaları (fener yağı; Bekçi itibarı). Mert artık satıcı değil: yolculuk, fener yağı kaçakçılığı ve iyileşme (ezme kavanozu: şişe benzeri iyileşme, fenerde dolar).
Fiyatlar ilişki ve seçimlerle değişir; bazı eşyalar yalnız görev ya da ilişkiyle açılır.

**İlerleme (sayı enflasyonu yok):** can kabı (sırlarda) · imza silahı çatallı yükseltmeleri · araçlar ve araç yükseltmeleri · keşif yetenekleri ·
**yankı saldırıları** (bağışlanan boss'lar bekleme süreli özel saldırıya dönüşür: merhametin ödülü) · ilişki ödülleri · koleksiyonlar (hikâye için).
Her yükseltme oyunda bir şeyi değiştirmeli (yeni hamle, yeni yol, yeni çözüm).

## 11. Kayıt (yönerge Bölüm 28)

- Yeni anahtar `yildiz-tasi-v3`, `ver` alanı, sıralı göç fonksiyonları, eksik alan onarımı, 8 kayıt yuvası (sil, kopyala, baştan başla, geri al) (lider başına oyun tutmak için).
- **Eski kayıtlar: Arşivle** (kullanıcı kararı). `yildiz-tasi-v2` hiç değiştirilmez, ayrıca yedek anahtara kopyalanır; yeni oyun temiz başlar.
  Eski kaydı olan oyuncuya ana menüde kısa bir not ve gizli bir mektup (ton uygun, şakasız).

## 12. Tekrar oynanabilirlik ve isteğe bağlı içerik (yönerge Bölüm 25-26)

- Başka lider (kişisel katman, başka kesişen sırlar) · 4 ana son + lider kapanışları + 8 tuhaf son · seçime bağlı ölümler ve dünya durumları
  · gizli bölge (Kök Altı), gizli boss'lar, gizli silahlar (Kont'un Bastonu, Duman'ın Nöbet Kalkanı, Gece'nin Fener Mızrağı).
- **Sonlar ekranı:** bulunan sonlar ve ipuçlu boş kutular (Reventure'dan uyarlandı).
- **Yeni Oyun+** (should-have): kanıtlar ve Unutulanlar Defteri'nin bir kısmı taşınır; bazı grup liderleri seni "tanır".
- Meydan okuma odaları: bölge başına 1; ödülü güçlü ama ana yol için gerekli değil.

## 13. Zorluk, erişilebilirlik, arayüz

- Zorluk: **Masal** (hikâye), **Fener** (normal), **Kara Kış** (zor). Ayrıca: oyun hızı, hasar azaltma, haritada her şeyi gösterme, ipucu.
- Okunabilirlik: platform ve düşman her ışıkta seçilebilir; uyarılar renk + biçim + ses (yalnız renge dayanmaz); yazı ölçeği ayarı.
- Arayüz: mevcut `ui.js` altyapısı korunur (net yazı, sayfalama, Ayarlar); görünüş ART_DIRECTION'a göre. Yeni ekranlar: harita, Unutulanlar Defteri,
  seçim geçmişi, sonlar, araç yuvaları.
- Kontroller: mevcut iki düzen korunur; yeni eylemler (kaçış, araç 1, araç 2, efsun) Phase 3'te eşlenir, Kontroller ekranında görünür. (Ekip hamlesi kaldırıldı.)

## 14. Doğrulama ve test (yönerge Bölüm 30)

- Başsız Edge test koşucusu projeye alınır (`test/run.mjs`, Phase 2 ilk adım).
- **Erişilebilirlik testi:** her kritik kapı, her lider ve her olası ölüm durumu için çözülebilir mi (softlock taraması).
- **Hafıza testi:** yaşanmamış olaya gönderme yok (`memTests` genişler).
- **Son erişimi:** her son en az bir yol ile ulaşılabilir (bayrak simülasyonu).
- **İhanet simülasyonu (V2, zorunlu):** bayrak düzeyinde (oynamadan) bütün durumları dolaşan otomatik test:
  - Kapsam: her lider × hainlerin her alt kümesi (lider olmayan 3 arkadaş için 8 durum) × ihanet zamanı (kendi penceresi ya da 6. perde son pencere)
    × ihanet sonrası akıbet (dönüş, rakip, ölüm) × ana ittifak (5 grup). Ayrıca sahte ihanet ve çift ajan durumları.
  - Ölçütler: (1) her kapı hiçbir arkadaş olmadan da (liderin yolu ya da araç yolu) geçilebilir (softlock yok); (2) hiçbir diyalog, telsiz ya da kamp konuşması ekipte olmayan,
    ölmüş ya da ayrılmış bir arkadaşı mevcut gibi anmaz; (3) ihanet penceresi yalnız kırılma eşiğin üstündeyken tetiklenir ve aynı arkadaş iki kez ihanet etmez;
    (4) hiç ihanet yoksa 5. perdede sahte ihanet mutlaka kurulur; (5) her durumda en az bir ana sona ulaşılır, Ortak Ateş ve Hainin Zaferi koşulları doğru hesaplanır;
    (6) çocuk karakterler (Merve, Ece) hiçbir durumda ölmez.
  - Rapor: durum sayısı, geçen/kalan, ilk hatalı durumun bayrak dökümü. Dosya: `test/ihanet.js` (Phase 4'te, `test/run.mjs` üstünden).
- **FPS ölçümü** büyük odalarda.
- Elle oynanış ve ekran görüntüsü kontrolü her bölge için; doğrulanamayan her şey raporda açıkça yazılır.

## 15. Karar özeti

| # | Konu | Durum |
|---|---|---|
| 1 | Hikâye öncülü | **Kırık Kut**, V2 "Açık Kut" (onaylı); Eftu'nun kardeşi Ece eklendi |
| 2 | Silah seti | Karma "Miras ve Zanaat" + barut + basit efsun (karar) |
| 3 | Para birimi | Akçe; fener yağı ayrı kaynak (karar) |
| 4 | Eski kayıtlar | Arşivle (karar) |
| 5 | Küfür | serbest, karaktere göre (karar) |
| 6 | Portreler | kodla çizilir; pixellab denemesi yok (karar) |
| 7 | Test koşucusu | `test/run.mjs` (onaylı; Phase 2'nin ilk işi) |

**Phase 1 onaylandı (kullanıcı, 2026-12-15).**
