# Ölçümler (sağlamlaştırma turu)

Otomatik ölçümler; her biri bir test takımından. Sayılar 60 kare/sn simülasyon saniyesi.

## Boss ve mini boss (test `boss`, araç `test/bossbot.js`; 2026-12-22)

| Dövüş | Hedef (dikkatli) | Ezberci | Dikkatli (pala) | Dikkatli can kaybı |
|---|---|---|---|---|
| Sisli Ayı (mini) | 25-60 sn, yener, can kaybeder | 14,9 sn'de ölür | 49,9 sn yener | 3 |
| Kenan (mini) | 25-60 sn | 14,3 sn'de ölür | 42,3 sn yener | 1 |
| Kerim (mini) | 25-60 sn | 13,9 sn'de ölür | 47,2 sn yener | 3 |
| Ninni Ana (boss) | 75-180 sn | 13,6 sn'de ölür | 89,6 sn yener | 4 |
| Çavuş Duman (boss) | 75-180 sn | 23,9 sn'de ölür | 135,2 sn yener | 4 |

Önce (bu turdan önce): ezberci Kenan'ı 4,9 sn'de, Kerim'i 12 sn'de, Ninni'yi 13,9 sn'de yeniyordu; Duman'a karşı iki bot da 12 sn'de ölüyordu (askerler).

## Silah × düşman (test `silah`, bilgi)

Sıradan düşmanlar: ezberci oyuncu, tek düşman, öldürme süresi (sn) / can kaybı. Mini boss ve boss: dikkatli bot. x = bitiremedi (60 sn).

| Düşman | Pala | Mızrak | Balta | Kazma | Çifte |
|---|---|---|---|---|---|
| Sisli Oduncu | 2,1 | 2,2 | 1,4 | 2,8 | 2,7 |
| Yaprak Pusucu | 3,2 | 2,1 | 1,4 | 6,3 | 2,6 |
| Saray Muhafızı | 3,4 | 26,2 | 2,8 | 9,4 | 2,9 |
| Aç Tilki | 0,6 | 0,6 | 0,8 | 1,3 | 0,1 |
| Ağ Örümceği | 10,7 | 23,1 | 10,5 | 19,7 | x |
| Mantar Ana | 8,7 / 1 | 9,6 | 8,2 / 1 | 15,8 / 3 | x |
| Kör Madenci | 2,4 | 2,2 | 2,1 | 2,8 | 2,7 |
| Sarkıt Avcısı | 3,2 | 4,5 | 4,2 | 3,4 | 1,6 |
| Kristal Kemirgen | 6,6 | 21,2 | 6,8 | 10,4 | x |
| Gölge Sümüklü | 3,3 | 4,4 | 2,9 | 4,0 | 1,4 |
| Yankı Yarasası | 3,3 / 1 | 3,6 / 1 | 3,5 / 1 | 3,2 / 1 | 3,5 / 1 |
| Sisli Ayı | 49,9 / 3 | 33,2 / 1 | 14,3 / 0 | 33,2 / 2 | 33,8 / 0 |
| Kenan | 42,3 / 1 | 31,9 / 2 | 29,4 / 1 | 138,1 / 1 | 23,9 / 0 |
| Kerim | 47,2 / 3 | 39,1 / 3 | 50,5 / 3 | 96,9 / 5 | 22,6 / 3 |
| Ninni Ana | 89,6 / 4 | 83,2 / 3 | 43,3 / 3 | 120,2 / 5 | 69,7 / 3 |
| Çavuş Duman | 135,2 / 4 | 106,3 / 5 | 59,0 / 4 | 101,0 / 4 | 141,3 / 3 |

Her silahın en iyi / en kötü olduğu yer (süre ÷ o düşmandaki ortanca):
- **Pala:** en iyi Ağ Örümceği, Kristal Kemirgen (hava ve yukarı kesik) · en kötü Sisli Ayı, Kenan.
- **Mızrak:** en iyi Yaprak Pusucu, Kerim (menzil) · en kötü Saray Muhafızı (kalkanı açamaz), Kristal Kemirgen (dibini vurmaz).
- **Balta:** en iyi Sisli Ayı, Ninni Ana (büyük açıkları cezalandırır) · en kötü Sarkıt Avcısı, Aç Tilki (yavaş).
- **Kazma:** en iyi Yankı Yarasası, Çavuş Duman (zırhı deler) · en kötü Saray Muhafızı, Kenan (sis).
- **Çifte:** en iyi Aç Tilki, Gölge Sümüklü · en kötü Mantar Ana, Ağ Örümceği (tavandaki ve sabit hedefe koni yetmez), sisliler.
