'use strict';
/* Yıldız Taşı: HİS ayarları (Phase 3 + HİS TURU 1). Oynanışın bütün sayıları burada: hareket, kahramanlar, vuruşlar, araçlar,
   düşmanlar, can ve iyileşme. Sistem kodu (dunya.js, savas.js, dusman.js) bunları okur, kendi sayısını tutmaz.
   Ölçü birimi kare (60 kare = 1 sn) ve piksel (karo 16 px; lider gövdesi 10x30). Değişikliklerin gerekçesi: docs/PROGRESS.md > HİS TURU 1.
   Anlatı sayıları ayrı dosyada (js/dunya/hikaye_ayar.js); efsunlar js/dunya/efsun.js > EFSUN; fener yağı dunya.js > YAG_MAX, YAG_HIZ. */

const HIS_AYAR = {
  /* hareket (her kahraman için taban; kahraman tablosu üstüne yazar) */
  hareket: { yer: 1.75, hava: 1.9, ziplama: 5.8, cift: 5.0, ivme: 0.3, havaIvme: 0.22, fren: 0.35, havaFren: 0.1, suzus: 0.75, suzusSure: 100,
    kacHiz: 4.4, kacSure: 16, kacDokunulmaz: 10, kacBekleme: 24, kacYercekimsiz: 10, inisYuksek: 44, inisAgir: 10, inisHafif: 4, inisCarpan: 0.3,
    tutunTolerans: 4, tirmanSure: 18, saldirTampon: 8, can: 6 },
  /* kahramanlar: hareket farkları, can, C yeteneği (yetenek) ve imza silahı (silah) */
  kahraman: {
    goko:  { ciftZipla: true, suzulme: true, yetenek: 'kac', silah: 'pala', can: 6 },
    eftu:  { ciftZipla: false, suzulme: false, yetenek: 'golgeAdim', silah: 'hancer', yer: 2.25, hava: 2.3, ziplama: 5.5,
             kacHiz: 5.6, kacSure: 16, kacDokunulmaz: 16, kacBekleme: 8, can: 4 },
    mete:  { ciftZipla: false, suzulme: false, yetenek: 'cakil', silah: 'balyoz', yer: 1.45, hava: 1.55, ziplama: 5.1,
             kacHiz: 3.6, kacSure: 18, kacDokunulmaz: 0, kacBekleme: 40, can: 8 },
    esref: { ciftZipla: false, suzulme: false, yetenek: 'icat', silah: 'arbalet', yer: 1.7, hava: 1.8, ziplama: 5.5, can: 5 },
  },
  /* kahraman yetenekleri (GDD > 3.1 oyun tarzları) */
  goko: {
    komboPencere: 14,          // bir kesik bittikten sonra bu kadar kare içinde X: sonraki kesik (3'lü dizi)
    atilmaKesik: true,         // kaçışın içinde X: atılma kesiği
  },
  eftu: {
    kritikCarpan: 3,           // arkadan ya da sersemlemiş/sabitlenmiş düşmana
    suikastBoss: 12,           // suikast boss'u indirmez: bu kadar hasar
    golgeSure: 75,             // Gölge Adımı (C): atılma + görünmezlik (kare)
    golgeBekleme: 120,         // Gölge Adımı yeniden kullanma
    sessizGorus: 0.7,          // düşmanın Eftu'yu görme menzili çarpanı
    sessizGurultu: 0.4,        // Eftu'nun çıkardığı seslerin yarıçap çarpanı
  },
  mete: {
    dalgaR: 52,                // balyoz yere inince şok dalgası yarıçapı (yatay, px)
    dalgaHasar: 1, dalgaDenge: 2, dalgaItme: 2.6,
    hucumDenge: 3, hucumItme: 4.2, hucumHasar: 1,   // yerde C: omuz hücumu (zırhlı: vurulsa da durmaz)
    cakilR: 56, cakilHasar: 3, cakilDenge: 6,       // havada C: yere çakılma, çevreyi sersemletir
    zirh: true,                // balyoz sallarken ve hücumda vurulursa geri tepmez, saldırısı bölünmez
  },
  esref: {
    sarjSure: 30,              // X basılı: delici cıvata
    kapanMax: 2, kapanBekleme: 50, kapanSure: 150, kapanUzak: 30,  // yerde C: kapanı 30 px öne atar; düşmanı sabitler (kare)
    zayifCarpan: 2,            // cıvata sabitlenmiş/sersemlemiş düşmana iki kat
    platformSure: 240,         // havada C ya da ↑+C: geçici platform
    icatBekleme: 150,
  },
  /* can ve iyileşme: fener tam doldurur; merhem sınırlı ama fenerde yenilenir; düşmandan ara sıra ardıç tanesi düşer */
  iyilesme: {
    merhemMax: 3, merhemCan: 2, merhemSure: 40,   // ↓ basılı tut (yerde, dururken): merhem sür
    taneCan: 1, taneSans: 0.3, taneGaranti: 3, taneOmur: 1200,   // öldürülen düşman: %30, üç öldürmede bir kez garanti
    bagislaTane: true,                             // bağışlanan köylü ardıç tanesi bırakır (merhametin küçük karşılığı)
    hasarDokunulmaz: 70,
  },
};

/* vuruşlar: haz(ırlık) / akt (etkin) / top(arlanma) kare; kutu [geri x0, ileri x1, üst y0, alt y1] gövde ortası ve tepesine göre (px).
   HİS TURU 1: bütün menziller ~%40 uzun, kutular daha yüksek; duraklama ve sarsıntı değişmedi (tokluk). */
const SALDIRI = {
  //            poz         haz akt top hasar denge durak  kutu                     itme  adım
  yan:      { poz: 'saldir',    haz: 4, akt: 4, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-4, 42, -10, 28], itme: 1.8, adim: 1.0, ses: 'pala', sars: 2 },
  yan2:     { poz: 'saldir',    haz: 3, akt: 4, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-4, 42, -10, 28], itme: 1.8, adim: 1.2, ses: 'pala', sars: 2, ters: true },
  yan3:     { poz: 'agir',      haz: 5, akt: 5, top: 16, hasar: 2, denge: 3, durak: 5, kutu: [-6, 48, -14, 30], itme: 3.4, adim: 2.0, ses: 'agir', sars: 5, gardKir: 2 },
  atilma:   { poz: 'saldir',    haz: 1, akt: 6, top: 12, hasar: 1, denge: 2, durak: 3, kutu: [-6, 44, -8, 28], itme: 2.6, adim: 3.4, ses: 'pala', sars: 3 },
  yukari:   { poz: 'saldirY',   haz: 3, akt: 5, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-16, 24, -40, 6], itme: 1.2, adim: 0, ses: 'pala', sars: 2 },
  hava:     { poz: 'havaKesik', haz: 2, akt: 8, top: 6, hasar: 1, denge: 1, durak: 3, kutu: [-26, 34, -18, 34], itme: 1.6, adim: 0, ses: 'pala', sars: 2, hava: true },
  pike:     { poz: 'pike',      haz: 4, akt: 40, top: 6, hasar: 1, denge: 2, durak: 3, kutu: [-9, 15, 20, 46], itme: 0.8, adim: 0, ses: 'pala', sars: 3, hava: true, pike: true },
  agir:     { poz: 'agir',      haz: 3, akt: 6, top: 18, hasar: 3, denge: 5, durak: 6, kutu: [-6, 56, -16, 30], itme: 3.6, adim: 2.2, ses: 'agir', sars: 8, gardKir: 9 },
  balta:    { poz: 'agir',      haz: 9, akt: 5, top: 16, hasar: 3, denge: 4, durak: 5, kutu: [-4, 40, -10, 28], itme: 2.8, adim: 1.4, ses: 'agir', sars: 6, silah: 'balta', gardKir: 2 },
  // kısa bölüm kahramanları
  hancer:   { poz: 'saldir',    haz: 2, akt: 3, top: 5, hasar: 1, denge: 1, durak: 2, kutu: [-4, 30, -6, 26], itme: 1.0, adim: 0.8, ses: 'hancer', sars: 1 },
  balyoz:   { poz: 'agir',      haz: 12, akt: 6, top: 20, hasar: 5, denge: 6, durak: 6, kutu: [-6, 48, -14, 32], itme: 4.0, adim: 1.0, ses: 'agir', sars: 9, kalkanKir: true, dalga: true },
  hucum:    { poz: 'kac',       haz: 2, akt: 14, top: 14, hasar: 1, denge: 3, durak: 3, kutu: [-2, 22, -2, 30], itme: 4.2, adim: 3.6, ses: 'agir', sars: 4, gardKir: 3 },
  arbalet:  { poz: 'atis',      haz: 6, akt: 2, top: 14, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'arbalet', sars: 0, mermi: 'civata' },
  delici:   { poz: 'atis',      haz: 4, akt: 2, top: 20, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'arbalet', sars: 3, mermi: 'delici' },
};
const SARJ_SURE = 34;
/* mermiler: hasar, denge, hız; delici kalkanı söker ve iki düşmanı deler */
const MERMI = {
  civata: { hasar: 2, denge: 3, hiz: 6.5, omur: 90, itme: 2 },
  delici: { hasar: 4, denge: 5, hiz: 8, omur: 90, itme: 3, kalkanKir: true, deler: 2 },
};

const ARAC = {
  fener:    { ad: 'Bekçi Feneri', kisa: 'Fener', tur: 'basili' },
  zincir:   { ad: 'Çeki Zinciri', kisa: 'Zincir', tur: 'bas', bekleme: 40 },
  kuburluk: { ad: 'Kuburluk', kisa: 'Kuburluk', tur: 'bas', dolum: 75, sayac: 'barut', hasar: 4, denge: 8 },
  testi:    { ad: 'Barut Testisi', kisa: 'Testi', tur: 'bas', bekleme: 30, sayac: 'testi', hasar: 4, denge: 8 },
};

/* düşmanlar. Saray Muhafızı (HİS TURU 1): kalkanı önden tutar ama "imkânsız duvar" değil:
   - gard: önden tutulan her vuruş gardı düşürür (pala 1, üçlü kesiğin sonu 2, şarjlı yarma hepsini); gard bitince gardı açılır (sendeler).
   - saldırıdan sonra toparlanırken kalkanı iner (açık).
   - ağır zırhla yavaş döner: arkasına geçen (kaçış, Gölge Adımı) birkaç vuruşluk zaman kazanır.
   - barut (kuburluk, testi), balyoz ve delici cıvata kalkanı söker; zincir kalkanı çeker; yukarıdan (pike) kalkan tutmaz. */
const DUSMAN = {
  oduncu: { ad: 'Sisli Oduncu', aile: 'sisli', w: 12, h: 30, can: 6, denge: 4, hiz: 0.45, kovala: 0.75, gorus: 110, alarmR: 0, figur: 'oduncu',
    saldiri: { menzil: 30, uyari: 24, akt: 6, top: 30, kutu: [0, 30, -6, 30], hasar: 1, itme: 2.8 }, bagislanir: true, kapma: 'balta' },
  pusucu: { ad: 'Yaprak Pusucu', aile: 'yaban', w: 14, h: 12, can: 3, denge: 2, hiz: 0.9, kovala: 1.25, gorus: 60, her: true, alarmR: 0, gizli: true,
    saldiri: { menzil: 70, uyari: 18, akt: 16, top: 28, kutu: [-2, 16, 0, 12], hasar: 1, itme: 2.2, sicra: true } },
  muhafiz: { ad: 'Saray Muhafızı', aile: 'muhafiz', w: 12, h: 30, can: 7, denge: 6, hiz: 0.5, kovala: 0.85, gorus: 140, alarmR: 240, figur: 'muhafiz', kalkan: true,
    gard: 4, gardAcik: 75, donus: 30, toparlanAcik: true,
    saldiri: { menzil: 38, uyari: 22, akt: 8, top: 40, kutu: [2, 40, 10, 18], hasar: 1, itme: 3.2 }, teslim: true },
  /* Phase 5.1: Ninni Ana (Orman boss'u; js/dunya/dilim.js > NinniBoss). Canı bitince ölmez, yıkılır (son karar oyuncunun).
     Uyarılar en az 26 kare; saldırıdan sonra toparlanırken açık (vuruş dengeyi bir fazla düşürür). Yarı canın altında hızlanır. */
  ninni: { ad: 'Ninni Ana', aile: 'sisli', w: 22, h: 50, can: 30, denge: 9, hiz: 0.5, kovala: 0.8, gorus: 400, her: true, boss: true, alarmR: 0, figur: 'ninni',
    saldiri: { menzil: 50, uyari: 26, akt: 9, top: 46, kutu: [0, 50, -10, 30], hasar: 1, itme: 3.4 },
    saldirilar: { ara: 70, faz2Hiz: 1.3, toparlan: 46, sendele: 100, kol: { uyari: 28, akt: 9, menzil: 50 }, dalga: { uyari: 34, hiz: 2.1, boy: 14 }, besik: { uyari: 46 } } },
};
/* sabitlenme ve sersemleme gibi "açık" durumlar: bu durumlarda kalkan tutmaz, Eftu kritik vurur, Eşref'in cıvatası iki kat işler */
const ACIK_DURUM = new Set(['sendele', 'sersem', 'tuzak', 'teslim']);
