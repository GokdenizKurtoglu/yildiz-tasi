# Yıldız Taşı: NPC Listesi

> **Bu listedeki bütün adlar, görünüşler, kişilikler ve diyaloglar GEÇİCİDİR.** Nihai hikâye değildir; istediğiniz gibi değiştirin.

## Nasıl düzenlenir?
- Bütün NPC'ler tek dosyada: **`js/npc_data.js`** (`NPC_DATA` dizisi). Motor `js/npc.js`'te ve içinde hiç metin yok.
- Her NPC'nin **`id`**'si değişmez anahtardır: kayıtlar, görev durumları ve koşullar ona bağlıdır.
  - **Adı değiştirmek:** yalnızca `ad` alanını değiştirin. Kayıtlar ve görevler etkilenmez (testle doğrulandı).
  - **Silmek:** girişi silin ya da `kapali: true` yazın. Başka bir NPC'nin koşulunda id'si geçiyorsa o koşulu da güncelleyin.
  - **Eklemek:** bir girişi kopyalayıp yeni bir `id` verin.
  - **Bir kısımda açıp kapatmak:** `yer` listesindeki girişi silin ya da ona `kosul` ekleyin.
  - **Görünme koşulunu değiştirmek:** `gorunme` alanı (NPC hiç görünmez) ya da `yer[].kosul` (NPC başka yere geçer).
  - **Görev değiştirmek:** `gorev` alanı (tür, hedef, ödül). Görev durumları kayıtta `q_<görev id>` bayrağıyla tutulur.
- Ayrıntılı alan açıklamaları `js/npc_data.js` dosyasının başında.
- Koşul anahtarları: `f` / `nf` (bayrak var/yok), `pov` / `npov` (öndeki ya da bakış açısı kahramanı), `bond` (onay), `any`,
  `adimMin` / `adimMax` (hikâye adımı), `bitti` (kısım bitirildi), `q` (görev durumu), `gizliBulundu` (o kısımda gizli kutu
  bulundu), `konustu` (başka bir NPC ile konuşuldu).
- Konuşma: kahraman NPC'nin yanında **↑** tuşuna basar; oyun durur, hikâyedeki diyalog motoru kullanılır (seçimler, koşullar, bayraklar).
- Görev türleri: **bul** (görev kabul edilince eşya belirir), **yen** (belirli türden düşman), **ulaş** (bir noktaya çık), **ilet**
  (başka bir NPC'ye götür). Görev verenin başında sarı **!** (yeni), **?** (sürüyor), yeşil **?** (tamamlandı, dön) görünür.
  Kısımla ilgili aktif görevler ekranın solunda listelenir.

## NPC'ler

| Geçici ad (`id`) | Bölüm, kısım | Konum | İşlev | Görünme koşulu | Not |
|---|---|---|---|---|---|
| Kova Nine (`kova_nine`) | 1, Bahçe Yolu (1-1) | sütun 14 | **Görev (bul):** Kayıp Kova, sütun 96'da; ödül 8 avokado | her zaman | Mete ve Eftu öndeyken özel ilk satır |
| Boyacı Usta (`boyaci`) | 1, Bahçe Yolu (1-1) | sütun 60, gezer | **Atmosfer:** baş üstü balonları, kısa sohbet | her zaman | Mert'e gönderme |
| Mantarcı Ece (`mantarci`) | 1, Fısıltı Ormanı (1-2) → 2, Mağara Ağzı (2-1) | 1-2 sütun 20, sonra 2-1 sütun 10 | **Bilgi:** Sisli Kirpi uyarısı | 1-2'de adım ≤ 12; 2-1'de adım ≥ 13 (**ilerledikçe yer değiştirir**, mağarada taşındığını söyler) | Eşref öndeyken özel satır |
| Gözcü Sincap (`gozcu_sincap`) | 1, Fısıltı Ormanı (1-2) | sütun 70, gezer | **Bilgi:** gizli kutu ipucu | her zaman | Fısıltı Ağacı'nın komşusu |
| Tırmanıcı Tavşan (`tirmanici`) | 1, Sisli Koru (1-3) | sütun 16, gezer | **Görev (ulaş):** sütun 40 civarındaki en yüksek basamağa çık; ödül 10 avokado | her zaman | Göko ve Mete'ye özel tepki. Hedef her kahramanla erişilebilir olmayabilir (yan görev) |
| Kovuk Bilgesi (`gizli_bilge`) | 1, Bahçe Yolu (1-1) | sütun 104, uçar | **Gizli:** yalnız gizli kutuyu bulana görünür, sır verir | `gizliBulundu: '1-1'` | Kont Pus'un "uzak akrabası" (geçici) |
| Madenci Usta (`madenci`) | 2, Mağara Ağzı (2-1) | sütun 22 | **Görev (yen):** 2 yarasa; ödül 12 avokado ve `madenci_dost` bayrağı | her zaman | Mete'ye özel satır. Görev bitince kardeşi Kristalci açılır |
| Kristalci Usta (`kristalci`) | 2, Kristal Galeri (2-2) | sütun 12 | **Ödül:** ilk konuşmada 10 avokado, bulmaca ipucu | `madenci_dost` (**görevle açılan NPC**) | Kristallere hep aynı adı verir |
| Işık Kurbağası (`isik_kurbagasi`) | 2, Mağara Ağzı (2-1) | sütun 60 | **Atmosfer:** balonlar | her zaman | Zıpzıp'ın kuzeni |
| Uçurtmacı Kuş (`ucurtmaci`) | 3, Bulut Basamakları (3-1) | sütun 12, uçar | **Görev (bul):** iki kuyruk parçası (sütun 50 ve 90); ödül 14 avokado | her zaman | Görev sonrası, uçurtma sözü verildiyse (`ucurtma_soz`) farklı satır |
| Sisçik (`sisci`) | 3, Gökkuşağı Köprüsü (3-2) | sütun 20, uçar | **Konuşur:** Duman'ın eski askeri | `duman_dost` ya da `duman_sert` (**seçime bağlı**); cümleleri hangisi seçildiyse ona göre | |
| Posta Güvercini (`guvercin`) | 3, Gökkuşağı Köprüsü (3-2) | sütun 50, uçar | **Görev (ilet):** mektubu Bulut Bekçisi'ne götür; ödül 10 avokado | her zaman | Pıtırcık'ın meslektaşı |
| Bulut Bekçisi (`bulut_bekcisi`) | 3, Gökkuşağı Köprüsü (3-2) | sütun 118 | **Konuşur**, mektup teslim noktası | her zaman | |
| Kule Görevlisi (`kule_gorevlisi`) | 4, Kule Kapısı (4-1) | sütun 30, gezer | **Bilgi:** şövalye ipucu, Gölge'ye gönderme | her zaman; Gölge satırı adım ≤ 34 | Eftu ve Eşref'e özel satır |
| Çırak Şövalye (`cirak_sovalye`) | 4, Sarmal Merdiven (4-2) | sütun 14 | **Görev (yen):** 2 Sis Şövalyesi; ödül 15 avokado ve `cirak_dost` | her zaman | |

Diyalogların hepsi `js/npc_data.js` içinde, ilgili NPC'nin `diyalog` alanında. Kısım adları oyundaki adlardır.

## Düzenlenmesi gereken alanlar (her NPC için)
`ad`, `renk`, `kisilik`, `gorunum` (insan: saç, gömlek, pantolon, ayakkabı, saç stili, sakal, etek, şapka; hayvan: tür ve iki renk),
`yer` (kısım, sütun, koşul), `hareket`, `ses`, `gorunme`, `diyalog` (ilk, tekrar, pov, gorevOnce, gorevSirasinda, gorevTamam,
gorevSonra, teslim, hatirla), `balon`, `gorev` (ad, tür, hedef, ödül), `ilkOdul`.

## İlişki sistemi nasıl düzenlenir? (`js/iliski_data.js`)
- Her NPC ile ayrı bir puan (0-100) ve seviye: **Yabancı** (0), **Tanıdık** (20), **Dostça** (40), **Güvenilir** (60), **Yakın Dost** (80).
  Eşikler, adlar ve renkler `ILISKI_KURAL.seviyeler`'de.
- **Olay puanları** `ILISKI_KURAL.olay`'da: sohbet +3, hediye +8 (5 avokado), takılma (NPC severse +6, sevmezse -6), ters cevap -10,
  görev kabul +5, görev reddi -2, görev tamamlama +20 (görevde `iliski` alanıyla değiştirilebilir), söz tutmama -12 (görev kabul
  edilip bölüm geçilirse; görev sonradan yine bitirilebilir, ilişki böyle düzelir). Sohbetle en çok 18 puan kazanılır.
- Aynı olay bir kez sayılır (aynı ziyarette ikinci hediye ya da ikinci sohbet puan getirmez; menüde gizlenir).
- **NPC'ye özel** (`ILISKI_NPC[id]`): `baslangic`, `pov` (öndeki kahramana göre başlangıç farkı), `carpan` (zor ya da kolay ikna),
  `mizah` (takılmayı sever 1 / önemsemez 0 / sevmez -1), `selam` ve `veda` (5 seviye için), `takil`, `ters`, `hediye` tepkileri, `odul`.
- **Ödül türleri:** `konu` (sohbet menüsüne özel konu), `avokado`, `anahtar` (gizli zulayı açar: `ILISKI_ZULA`), `bayrak` (gizli
  NPC ya da görev açmak için), `kalp` (kalıcı +1 can), `indirim` (yüzde; marketler bir sonraki aşamada kullanacak),
  `kurtarir` (o kısımda bir kez çukur ya da diken hasarını önler). `gizli: true` olan ödülün ipucu İlişkiler ekranında görünmez.
- **Var olan seçeneklere ilişki etkisi:** `ILISKI_SECENEK` listesi (NPC, seçenek metninden bir parça, puan, neden).
- **Tekrar konuşmalarda menü:** öndeki kahramanın kendi cümleleriyle sohbet, hediye, takılma, ters cevap, açılan özel konular, veda.
  Kahramanların cümleleri `ILISKI_TAKIL` ve `ILISKI_TERS`'te.
- **İlişkiler ekranı:** ana menüde "İlişkiler" (biriyle tanışınca belirir) ya da oyun içinde duraklatıp **Tab**.

| NPC | Başlangıç (kahramana göre) | İkna | Mizah | İlişki ödülleri (puan) |
|---|---|---|---|---|
| Kova Nine | 25 (Mete 35, Eftu 20) | normal | sever | konu (40), 15 avokado (60), kulübe anahtarı + zula 25 avokado (80), Bahçe Yolu'nda kurtarma (80, gizli) |
| Boyacı Usta | 15 (Göko 20) | normal | sevmez | konu (50), 10 avokado (70) |
| Mantarcı Ece | 20 (Eşref 28) | kolay | nötr | konu (45), kalıcı +1 can (70) |
| Gözcü Sincap | 10 | zor | sever | 8 avokado (40) |
| Tırmanıcı Tavşan | 5 (Göko 0, Mete 15) | çok zor | sever | gizli patika bayrağı (60) |
| Kovuk Bilgesi | 40 | normal | nötr | Fener Bekçisi konusu (60) |
| Madenci Usta | 10 (Mete 15) | zor | sevmez | konu (50), maden sandığı anahtarı + zula 20 avokado (65), mağara dükkânında %20 indirim (85, gizli) |
| Kristalci Usta | 35 | kolay | sever | 12 avokado (60) |
| Işık Kurbağası | 30 | çok kolay | sever | şarkı konusu (55) |
| Uçurtmacı Kuş | 25 (Göko 35) | kolay | sever | rüzgâr konusu (60) |
| Bulut Bekçisi | 20 | normal | nötr | 10 avokado (50) |
| Kule Görevlisi | 5 (Eftu 0, Mete 10) | zor | sevmez | Kont Pus'un çayı konusu (45) |
| Sisçik, Posta Güvercini, Çırak Şövalye | 15-20 | normal | - | henüz ödül yok (eklenecek) |

## Bilinen sınırlar
- Satır otomatik seçilir (sütuna en yakın zemin; çürük ve zıplatan zemine konmaz). Belirli bir platforma koymak için sütunu ayarlayın.
- "Ulaş" görevlerinin hedefi bazı kahramanlarla zor ya da imkânsız olabilir; ana ilerlemeyi etkilemez.
- NPC'ler şimdilik yalnızca kısımlarda; hikâye sahnelerinde göstermek için sahneye `{ npc: 'id' }` düğümü eklenebilir (altyapı hazır).
