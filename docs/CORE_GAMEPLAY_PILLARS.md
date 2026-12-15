# Yıldız Taşı: Temel Oynanış Sütunları (Phase 1)

Her yeni özellik, içerik ya da kesinti kararı bu sütunlarla ölçülür. **En az bir sütuna açıkça hizmet etmeyen özellik eklenmez.**
İki sütun çatışırsa sıralama önceliği gösterir (1 en yüksek).

## Tek cümle

> **Kut kırıldı; dört grup onu istiyor, dört arkadaşın her birinin bir bedeli var. Kime güveneceğine, neyi hatırlatacağına ve kutun kime geçeceğine sen karar verirsin.**

(Öncül "Kırık Kut", V2 "Açık Kut"; onaylı.)

## Sütunlar

| # | Sütun | Ne demek | Ölçüt (her bölge için kontrol) | Ne değildir |
|---|---|---|---|---|
| 1 | **Keşif: dünya bir bilmece** | Bağlantılı bölgeler; önceden görülen ama girilemeyen yerler; kestirmeler; işaret yapıları | Bölgede en az 3 "sonra dönerim" noktası, merkeze 1 kestirme, uzaktan görülen 1 işaret yapısı; boş koridor yok (her odada en az bir şey olur) | Büyük boş harita, sayı için toplanabilir |
| 2 | **Savaş: tok ve okunabilir** | Her vuruş hissedilir; her düşman saldırısı önceden okunur; silahlar farklı oynar | Her düşman türünün uyarı karesi var; her imza silahının üstün olduğu bir durum var; hiçbir silah boss'u tek başına kolaylaştırmıyor | Can şişirme, tuş ezme |
| 3 | **Karar: bedelli seçimler ve ihanet** | Seçimler dünyada görünür, bazıları geri alınamaz; doğru cevabı olmayan sorular; grup dengesi ve arkadaşların sadakati kararlara bağlı | Bölgede en az 1 orta seviye seçim (görünür sonuç), oyunda en az 4 büyük seçim (bölge, NPC hayatı ya da son değişir) | İyi/kötü düğmesi, sadece diyalogda kalan sonuç |
| 4 | **Dünyanın tepkisi** | NPC'ler, düşmanlar, köy ve boss'lar ne yaptığını hatırlar | Bölge bitince köyde en az 1 değişiklik; her boss önceki karşılaşmayı ya da seçimi anar; yaşanmamış olaya gönderme sıfır (otomatik test) | Her şeyi kaydetmek; sürekli "biliyorum ne yaptın" |
| 5 | **Atmosfer: karanlık ama korku değil** | Sınırlı karanlık palet, ışık-gölge, sessizlik; gizem, macera, ihanet. Mizah kuru ve karakterden gelir | Ekran görüntüsü testi: platform ve düşman her zaman seçilebilir; ekranda pastel ve "sevimli" öğe yok; bölgenin kendi paleti ve ortam sesi var | Korku oyunu, sürekli şaka, karanlık filtre |
| 6 | **Karakterler: dört kişi, dört sır** | Dörtlü hikâyenin merkezinde; her birinin arzusu, sırrı, kırılma anı var; lider seçimi hikâyeyi başka gözden gösterir | Her bölgede dörtlüden en az birinin kişisel anı; ekip konuşmaları önceki olaylara bağlı | Dört ayrı oyun, NPC'lerin ödül makinesi olması |
| 7 | **Tekrar oynanış: ikinci oyun başka şey söyler** | Başka lider, başka seçim, gizli yollar; ilk oyunda gizli kalan şey ikincide açığa çıkar | Her lider için en az 3 özel sahne; en az 1 sır yalnızca başka liderin yolunda açılır; tuhaf sonlar | Aynı içerik + daha çok düşman canı |

## Karar kuralları

- **Yeni mekanik önce öğretilir, sonra birleştirilir, sonra bükülür** (güvenli oda → zor oda → başka mekanikle birlikte).
- **Her kapı için geri dönüş yolu**: hiçbir seçim ya da kayıp oyuncuyu ilerleyemez hâle getirmez (otomatik erişilebilirlik testi, GDD > 14).
- **Bir ekran kuralı**: önemli her bilgi (düşman uyarısı, kapı türü, seçimin sonucu) ekranda görünür; menüye bakmayı gerektirmez.
- **Kesinti kuralı**: zaman daraldığında önce "nice-to-have", sonra yeni bölge değil, **mevcut bölgenin oda sayısı** kesilir; yoğunluk korunur.
- **Ton kuralı**: bir sahneye şaka eklemeden önce sor: "Bunu karakter mi söylüyor, yoksa oyun mu göz kırpıyor?" İkincisiyse çıkar.
