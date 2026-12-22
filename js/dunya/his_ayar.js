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
  /* karşılama (V; derinlik turu 2a): düşmanın vuruşu sana değmeden önceki 'pencere' karede basılı başlamış olmalısın (önden gelen vuruş).
     Başarı: vuruş savuşur, düşman 'acik' kare sendeler ve o sırada aldığı hasar 'hasarCarpan' kat. Iska: 'toparlan' kare kaçamaz, vuramazsın (risk). */
  karsila: { pencere: 10, toparlan: 26, basariToparlan: 6, bekleme: 14, acik: 90, hasarCarpan: 2, durak: 9, sars: 7 },
  /* kıl payı kaçış: kaçışın dokunulmaz karelerinde bir saldırının içinden geçersen: kısa ağır çekim ve 'pencere' kare içinde güçlenmiş karşı vuruş */
  kilPayi: { yavas: 34, yavasOran: 3, pencere: 50, hasarCarpan: 2, dengeCarpan: 2, durak: 8 },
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
  yan:      { poz: 'saldir',    haz: 4, akt: 4, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-4, 42, -10, 28], itme: 1.8, adim: 1.0, ses: 'pala', sars: 2, agirlik: 'hafif' },
  yan2:     { poz: 'saldir',    haz: 3, akt: 4, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-4, 42, -10, 28], itme: 1.8, adim: 1.2, ses: 'pala', sars: 2, ters: true, agirlik: 'hafif' },
  yan3:     { poz: 'agir',      haz: 5, akt: 5, top: 16, hasar: 2, denge: 3, durak: 5, kutu: [-6, 48, -14, 30], itme: 3.4, adim: 2.0, ses: 'agir', sars: 5, gardKir: 2, agirlik: 'orta' },
  atilma:   { poz: 'saldir',    haz: 1, akt: 6, top: 12, hasar: 1, denge: 2, durak: 3, kutu: [-6, 44, -8, 28], itme: 2.6, adim: 3.4, ses: 'pala', sars: 3, agirlik: 'hafif' },
  yukari:   { poz: 'saldirY',   haz: 3, akt: 5, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [-16, 24, -40, 6], itme: 1.2, adim: 0, ses: 'pala', sars: 2, agirlik: 'kaldir' },
  hava:     { poz: 'havaKesik', haz: 2, akt: 8, top: 6, hasar: 1, denge: 1, durak: 3, kutu: [-26, 34, -18, 34], itme: 1.6, adim: 0, ses: 'pala', sars: 2, hava: true, agirlik: 'hafif' },
  pike:     { poz: 'pike',      haz: 4, akt: 40, top: 6, hasar: 1, denge: 2, durak: 3, kutu: [-9, 15, 20, 46], itme: 0.8, adim: 0, ses: 'pala', sars: 3, hava: true, pike: true, agirlik: 'orta' },
  agir:     { poz: 'agir',      haz: 3, akt: 6, top: 18, hasar: 3, denge: 5, durak: 6, kutu: [-6, 56, -16, 30], itme: 3.6, adim: 2.2, ses: 'agir', sars: 8, gardKir: 9, agirlik: 'agir' },
  balta:    { poz: 'agir',      haz: 9, akt: 5, top: 16, hasar: 3, denge: 4, durak: 5, kutu: [-4, 40, -10, 28], itme: 2.8, adim: 1.4, ses: 'agir', sars: 6, silah: 'balta', gardKir: 2, kapma: true, sarmasik: true, agirlik: 'orta' },
  // Göko'nun ana silahları (derinlik turu 3; tanımlar js/dunya/silah.js). Mızrak: uzun ve ince, ucu yakını vurmaz (kutu 14 px'ten başlar).
  mizrak1:     { poz: 'durt',      haz: 5, akt: 4, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [14, 66, 4, 14], itme: 1.6, adim: 0.6, ses: 'mizrak', sars: 2, agirlik: 'hafif', silah: 'mizrak' },
  mizrak2:     { poz: 'durt',      haz: 3, akt: 4, top: 10, hasar: 1, denge: 1, durak: 3, kutu: [14, 66, 4, 14], itme: 1.6, adim: 0.8, ses: 'mizrak', sars: 2, agirlik: 'hafif', silah: 'mizrak' },
  mizrak3:     { poz: 'saldir',    haz: 7, akt: 6, top: 16, hasar: 2, denge: 3, durak: 5, kutu: [-4, 56, -16, 30], itme: 3.0, adim: 1.4, ses: 'mizrak', sars: 5, agirlik: 'orta', silah: 'mizrak', gardKir: 2 },
  mizrakSarj:  { poz: 'durt',      haz: 4, akt: 10, top: 18, hasar: 3, denge: 5, durak: 6, kutu: [4, 62, 2, 16], itme: 3.4, adim: 4.2, ses: 'mizrak', sars: 6, agirlik: 'orta', silah: 'mizrak', gardKir: 4 },
  mizrakHava:  { poz: 'durtA',     haz: 3, akt: 7, top: 8, hasar: 1, denge: 2, durak: 3, kutu: [6, 52, 4, 40], itme: 1.8, adim: 0, ses: 'mizrak', sars: 2, agirlik: 'orta', silah: 'mizrak', hava: true, capraz: true },
  mizrakYukari:{ poz: 'saldirY',   haz: 4, akt: 5, top: 10, hasar: 1, denge: 2, durak: 3, kutu: [-8, 16, -66, 0], itme: 1.0, adim: 0, ses: 'mizrak', sars: 2, agirlik: 'kaldir', silah: 'mizrak' },
  // Balta: ağır ve yavaş; gardı ve kalkanı söker, kalın sarmaşığı keser
  balta1:      { poz: 'agir',      haz: 9, akt: 5, top: 16, hasar: 3, denge: 4, durak: 5, kutu: [-4, 44, -12, 30], itme: 2.8, adim: 1.4, ses: 'balta', sars: 6, agirlik: 'orta', silah: 'balta', gardKir: 2, sarmasik: true },
  balta2:      { poz: 'agir',      haz: 7, akt: 5, top: 18, hasar: 3, denge: 4, durak: 5, kutu: [-4, 44, -12, 30], itme: 3.4, adim: 1.6, ses: 'balta', sars: 7, agirlik: 'agir', silah: 'balta', gardKir: 3, sarmasik: true, ters: true },
  baltaSarj:   { poz: 'agir',      haz: 6, akt: 6, top: 22, hasar: 5, denge: 8, durak: 8, kutu: [-6, 50, -20, 32], itme: 3.8, adim: 1.8, ses: 'balta', sars: 10, agirlik: 'agir', silah: 'balta', kalkanKir: true, sarmasik: true, dalga: true },
  baltaHava:   { poz: 'pike',      haz: 6, akt: 40, top: 8, hasar: 3, denge: 5, durak: 6, kutu: [-10, 18, 16, 46], itme: 1.2, adim: 0, ses: 'balta', sars: 6, agirlik: 'agir', silah: 'balta', hava: true, pike: true },
  baltaYukari: { poz: 'saldirY',   haz: 7, akt: 5, top: 14, hasar: 2, denge: 3, durak: 4, kutu: [-14, 26, -42, 6], itme: 1.0, adim: 0, ses: 'balta', sars: 4, agirlik: 'kaldir', silah: 'balta' },
  baltaFirlat: { poz: 'firlat',    haz: 8, akt: 2, top: 12, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'firlat', sars: 2, silah: 'yok', mermi: 'balta' },
  // Kazma: hızlı ve kısa, dört vuruşluk dizi; dördüncüsü kristali kırar
  kazma1:      { poz: 'saldir',    haz: 2, akt: 3, top: 6, hasar: 1, denge: 1, durak: 2, kutu: [-2, 32, -6, 24], itme: 1.0, adim: 0.8, ses: 'kazma', sars: 1, agirlik: 'hafif', silah: 'kazma' },
  kazma2:      { poz: 'saldir',    haz: 2, akt: 3, top: 6, hasar: 1, denge: 1, durak: 2, kutu: [-2, 32, -6, 24], itme: 1.0, adim: 0.8, ses: 'kazma', sars: 1, agirlik: 'hafif', silah: 'kazma', ters: true },
  kazma3:      { poz: 'saldir',    haz: 2, akt: 3, top: 6, hasar: 1, denge: 1, durak: 2, kutu: [-2, 32, -6, 24], itme: 1.0, adim: 0.8, ses: 'kazma', sars: 1, agirlik: 'hafif', silah: 'kazma' },
  kazma4:      { poz: 'agir',      haz: 3, akt: 4, top: 12, hasar: 2, denge: 2, durak: 4, kutu: [-4, 36, -8, 28], itme: 2.4, adim: 1.4, ses: 'kazma', sars: 3, agirlik: 'orta', silah: 'kazma', kristalKir: true },
  kazmaSarj:   { poz: 'saldir',    haz: 3, akt: 18, top: 12, hasar: 1, denge: 2, durak: 2, kutu: [-2, 32, -8, 26], itme: 0.8, adim: 0.4, ses: 'kazma', sars: 2, agirlik: 'hafif', silah: 'kazma', coklu: 6, kristalKir: true },
  kazmaHava:   { poz: 'havaKesik', haz: 1, akt: 6, top: 4, hasar: 1, denge: 1, durak: 2, kutu: [-20, 28, -14, 30], itme: 1.2, adim: 0, ses: 'kazma', sars: 1, agirlik: 'hafif', silah: 'kazma', hava: true },
  kazmaYukari: { poz: 'saldirY',   haz: 2, akt: 4, top: 6, hasar: 1, denge: 1, durak: 2, kutu: [-12, 20, -36, 4], itme: 0.8, adim: 0, ses: 'kazma', sars: 1, agirlik: 'kaldir', silah: 'kazma' },
  // Çifte: iki atım, sonra dolum (dolumda X: dipçik). Atış anlık saçma konisidir (savas.js > cifteAt)
  cifte1:      { poz: 'atis',      haz: 4, akt: 2, top: 12, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'cifte', sars: 6, silah: 'cifte', atis: { menzil: 92, koni: 0.32, hasar: 2, denge: 4, itme: 3.0 } },
  cifte2:      { poz: 'atis',      haz: 3, akt: 2, top: 14, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'cifte', sars: 6, silah: 'cifte', atis: { menzil: 92, koni: 0.32, hasar: 2, denge: 4, itme: 3.0 } },
  cifteSarj:   { poz: 'atis',      haz: 6, akt: 2, top: 22, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'cifte', sars: 12, silah: 'cifte', atis: { menzil: 76, koni: 0.45, hasar: 5, denge: 9, itme: 4.4, kalkanKir: true, iki: true } },
  cifteHava:   { poz: 'atis',      haz: 2, akt: 2, top: 10, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'cifte', sars: 6, silah: 'cifte', hava: true, atis: { menzil: 70, koni: 0.4, hasar: 2, denge: 4, itme: 3.0, asagi: true } },
  cifteYukari: { poz: 'atis',      haz: 4, akt: 2, top: 12, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'cifte', sars: 6, silah: 'cifte', atis: { menzil: 84, koni: 0.32, hasar: 2, denge: 4, itme: 2.0, yukari: true } },
  dipcik:      { poz: 'saldir',    haz: 4, akt: 4, top: 12, hasar: 1, denge: 2, durak: 3, kutu: [-2, 28, -8, 24], itme: 2.2, adim: 0.8, ses: 'kazma', sars: 2, agirlik: 'orta', silah: 'cifte' },
  // Bekçi Zıpkını (Phase 5.3): ikinci vuruşu düşmanı kendine çeker (itme eksi); şarjlısı ipli atış (atis2: js/dunya/fener_silah.js > ZipkinMermi)
  zipkin1:     { poz: 'durt',      haz: 4, akt: 4, top: 11, hasar: 1, denge: 1, durak: 3, kutu: [6, 56, 4, 15], itme: 1.0, adim: 0.8, ses: 'zipkin', sars: 2, agirlik: 'hafif', silah: 'zipkin' },
  zipkin2:     { poz: 'saldir',    haz: 4, akt: 4, top: 11, hasar: 1, denge: 2, durak: 3, kutu: [-4, 50, -10, 28], itme: -2.2, adim: 0.4, ses: 'zipkin', sars: 2, agirlik: 'hafif', silah: 'zipkin' },
  zipkin3:     { poz: 'agir',      haz: 6, akt: 5, top: 16, hasar: 2, denge: 3, durak: 5, kutu: [-6, 48, -14, 30], itme: 3.0, adim: 1.6, ses: 'agir', sars: 5, agirlik: 'orta', silah: 'zipkin', gardKir: 2 },
  zipkinAt:    { poz: 'firlat',    haz: 5, akt: 2, top: 16, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'firlat', sars: 2, silah: 'yok', mermi: 'zipkin', atis2: { hiz: 8, menzil: 156, hasar: 2, denge: 3, acik: 44 } },
  zipkinHava:  { poz: 'durtA',     haz: 3, akt: 7, top: 8, hasar: 1, denge: 2, durak: 3, kutu: [2, 46, 4, 42], itme: 0.6, adim: 0, ses: 'zipkin', sars: 2, agirlik: 'orta', silah: 'zipkin', hava: true, capraz: true },
  zipkinYukari:{ poz: 'saldirY',   haz: 4, akt: 5, top: 10, hasar: 1, denge: 2, durak: 3, kutu: [-10, 20, -58, 2], itme: 0.6, adim: 0, ses: 'zipkin', sars: 2, agirlik: 'kaldir', silah: 'zipkin' },
  // Nöbet Zinciri: kutusu iki yana açık; ilk savuruş geç gelir
  nobet1:      { poz: 'havaKesik', haz: 5, akt: 8, top: 10, hasar: 1.5, denge: 4, durak: 3, kutu: [-40, 44, -46, 30], itme: 1.6, adim: 0.4, ses: 'nobet', sars: 3, agirlik: 'orta', silah: 'nobet' },
  nobet2:      { poz: 'havaKesik', haz: 5, akt: 8, top: 10, hasar: 1.5, denge: 4, durak: 3, kutu: [-40, 44, -46, 30], itme: 1.6, adim: 0.6, ses: 'nobet', sars: 3, agirlik: 'orta', silah: 'nobet', ters: true },
  nobet3:      { poz: 'havaKesik', haz: 6, akt: 9, top: 20, hasar: 3, denge: 5, durak: 5, kutu: [-46, 50, -52, 32], itme: 2.8, adim: 1.0, ses: 'nobet', sars: 6, agirlik: 'agir', silah: 'nobet', gardKir: 2 },
  nobetSarj:   { poz: 'havaKesik', haz: 6, akt: 30, top: 20, hasar: 1, denge: 2, durak: 2, kutu: [-58, 62, -24, 34], itme: 1.2, adim: 0.3, ses: 'nobet', sars: 4, agirlik: 'orta', silah: 'nobet', coklu: 10 },
  nobetHava:   { poz: 'havaKesik', haz: 4, akt: 10, top: 8, hasar: 1.5, denge: 1, durak: 3, kutu: [-36, 40, -26, 38], itme: 1.8, adim: 0, ses: 'nobet', sars: 3, agirlik: 'hafif', silah: 'nobet', hava: true },
  nobetYukari: { poz: 'saldirY',   haz: 5, akt: 8, top: 12, hasar: 1, denge: 2, durak: 3, kutu: [-30, 34, -56, 2], itme: 1.0, adim: 0, ses: 'nobet', sars: 3, agirlik: 'kaldir', silah: 'nobet' },
  bitir_zipkin:{ poz: 'durt',  haz: 9, akt: 4, top: 20, hasar: 0, denge: 0, durak: 11, kutu: null, itme: 0, adim: 1.6, ses: 'mizrak', sars: 6, silah: 'zipkin', bitirHareket: 'yatay' },
  bitir_nobet: { poz: 'agir',  haz: 12, akt: 4, top: 22, hasar: 0, denge: 0, durak: 12, kutu: null, itme: 0, adim: 0.8, ses: 'agir', sars: 9, silah: 'nobet', bitirHareket: 'tepe' },
  kurek:       { poz: 'agir',   haz: 8, akt: 6, top: 14, hasar: 1.5, denge: 3, durak: 5, kutu: [-6, 50, -10, 30], itme: 5.4, adim: 1.0, ses: 'balta', sars: 5, agirlik: 'agir', silah: 'kurek', kapma: true, gardKir: 2 },
  // çatallı yükseltmelerin açtığı hamleler
  girdap:      { poz: 'havaKesik', haz: 3, akt: 30, top: 8, hasar: 1, denge: 2, durak: 2, kutu: [-34, 40, -24, 40], itme: -1.2, adim: 0, ses: 'pala', sars: 3, agirlik: 'hafif', hava: true, coklu: 10 },
  siper:       { poz: 'karsila',   haz: 2, akt: 999, top: 8, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'mizrak', sars: 0, silah: 'mizrak', siper: true },
  // kapma silahları (geçici; KAPMA tablosu): muhafızın mızrağı, Tarikat meşalesi, madencinin kazması
  kapmaMizrak: { poz: 'durt',   haz: 4, akt: 4, top: 10, hasar: 2, denge: 2, durak: 3, kutu: [12, 60, 4, 14], itme: 2.0, adim: 0.8, ses: 'mizrak', sars: 2, agirlik: 'orta', silah: 'mizrak', kapma: true },
  mesale:      { poz: 'saldir', haz: 5, akt: 5, top: 12, hasar: 1, denge: 2, durak: 3, kutu: [-4, 34, -10, 26], itme: 1.6, adim: 1.0, ses: 'efsun_kor', sars: 2, agirlik: 'hafif', silah: 'mesale', kapma: true, yak: true },
  kapmaKazma:  { poz: 'saldir', haz: 3, akt: 3, top: 8, hasar: 2, denge: 1, durak: 2, kutu: [-2, 32, -6, 24], itme: 1.2, adim: 0.8, ses: 'kazma', sars: 1, agirlik: 'hafif', silah: 'kazma', kapma: true, kristalKir: true },
  // Bitir hareketleri (derinlik turu 2c): her silahın kısa, vahşetsiz bitirişi; düşman etkin karenin başında düşer (savas.js > merhamet)
  bitir_pala:   { poz: 'agir',   haz: 10, akt: 4, top: 22, hasar: 0, denge: 0, durak: 12, kutu: null, itme: 0, adim: 1.6, ses: 'pala', sars: 6, bitirHareket: 'yatay' },
  bitir_balta:  { poz: 'agir',   haz: 14, akt: 4, top: 22, hasar: 0, denge: 0, durak: 12, kutu: null, itme: 0, adim: 0.6, ses: 'agir', sars: 9, silah: 'balta', bitirHareket: 'tepe' },
  bitir_hancer: { poz: 'saldir', haz: 6, akt: 6, top: 16, hasar: 0, denge: 0, durak: 9, kutu: null, itme: 0, adim: 2.4, ses: 'hancer', sars: 4, bitirHareket: 'cift' },
  bitir_balyoz: { poz: 'agir',   haz: 18, akt: 4, top: 26, hasar: 0, denge: 0, durak: 14, kutu: null, itme: 0, adim: 0.4, ses: 'agir', sars: 12, bitirHareket: 'tepe' },
  bitir_mizrak: { poz: 'durt',  haz: 8, akt: 4, top: 20, hasar: 0, denge: 0, durak: 11, kutu: null, itme: 0, adim: 2.2, ses: 'mizrak', sars: 6, silah: 'mizrak', bitirHareket: 'yatay' },
  bitir_kazma:  { poz: 'agir',  haz: 6, akt: 4, top: 16, hasar: 0, denge: 0, durak: 9, kutu: null, itme: 0, adim: 0.8, ses: 'kazma', sars: 5, silah: 'kazma', bitirHareket: 'cift' },
  bitir_cifte:  { poz: 'atis',  haz: 10, akt: 2, top: 22, hasar: 0, denge: 0, durak: 12, kutu: null, itme: 0, adim: 0, ses: 'cifte', sars: 10, silah: 'cifte', bitirHareket: 'nisan' },
  bitir_arbalet:{ poz: 'atis',   haz: 12, akt: 2, top: 20, hasar: 0, denge: 0, durak: 10, kutu: null, itme: 0, adim: 0, ses: 'arbalet', sars: 5, bitirHareket: 'nisan' },
  // kısa bölüm kahramanları
  hancer:   { poz: 'saldir',    haz: 2, akt: 3, top: 5, hasar: 1, denge: 1, durak: 2, kutu: [-4, 30, -6, 26], itme: 1.0, adim: 0.8, ses: 'hancer', sars: 1, agirlik: 'hafif' },
  balyoz:   { poz: 'agir',      haz: 12, akt: 6, top: 20, hasar: 5, denge: 6, durak: 6, kutu: [-6, 48, -14, 32], itme: 4.0, adim: 1.0, ses: 'agir', sars: 9, kalkanKir: true, dalga: true, agirlik: 'agir' },
  hucum:    { poz: 'kac',       haz: 2, akt: 14, top: 14, hasar: 1, denge: 3, durak: 3, kutu: [-2, 22, -2, 30], itme: 4.2, adim: 3.6, ses: 'agir', sars: 4, gardKir: 3, agirlik: 'agir' },
  arbalet:  { poz: 'atis',      haz: 6, akt: 2, top: 14, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'arbalet', sars: 0, mermi: 'civata' },
  delici:   { poz: 'atis',      haz: 4, akt: 2, top: 20, hasar: 0, denge: 0, durak: 0, kutu: null, itme: 0, adim: 0, ses: 'arbalet', sars: 3, mermi: 'delici' },
};
const SARJ_SURE = 34;
/* silah × yüzey (sağlamlaştırma 2d): her ana silahın üstün ve zayıf olduğu düşman. Çarpan vuruşun hasarına uygulanır (denge de aynı).
   Yüzeyler DUSMAN > yuzey: sis (sisliler, Ayı, Kenan, Ninni) · ahsap (pusucu, örümcek, Mantar Ana) · beden (insan ve hayvan) · kristal · zirh (Duman).
   pala: ahşabı biçer, zırhta kayar · mızrak: kristalde kayar (menzili ve dürtüşü sürülere ve tavandakilere üstün) · balta: ahşap ve zırhı yarar (yavaş: hızlılara geç kalır)
   kazma: kristali ve zırhı deler, sisin içinde boşa iner · çifte: saçma etten ve kemikten durdurur, sisin içinden geçer, zırhta seker
   Phase 5.3: kabuk (Tuzlu Kabuklu, Gelgit Yengeci: kazma ve balta kırar, zincir ve pala kayar) · zıpkın: ete saplanır · nöbet zinciri: sisi dağıtır, zırhta ve kabukta kayar */
const SILAH_ETKI = {
  pala:   { ahsap: 1.3, zirh: 0.75, kabuk: 0.8 },
  mizrak: { kristal: 0.6, beden: 1.2, kabuk: 0.85 },
  balta:  { ahsap: 1.2, sis: 0.8, beden: 0.85, zirh: 1.1, kristal: 0.75, kabuk: 1.1 },
  kazma:  { kristal: 2, zirh: 1.5, ahsap: 0.75, kabuk: 1.3 },
  cifte:  { sis: 0.45, beden: 1.25, zirh: 0.45, kabuk: 0.8 },
  zipkin: { beden: 1.35, sis: 0.9, zirh: 0.9, kabuk: 0.8 },
  nobet:  { ahsap: 1.2, zirh: 0.85, kabuk: 0.75, kristal: 0.8 },
};
/* kapma silahları (GDD > 5.4; derinlik turu 3b): düşmandan ya da yerden kapılır, 'kalan' isabette kırılır, imza silahının yerine geçer.
   balta: Sisli Oduncu · mizrak: teslim olan ya da kalkanı kırılan Saray Muhafızı · mesale: Tarikat mumlarının yanında (ağ ve sarmaşık yakar, ışık verir) · kazma: Kör Madenci (Mağara) */
const KAPMA = {
  balta:  { ad: 'Balta', saldiri: 'balta', kalan: 8 },
  mizrak: { ad: 'Muhafız mızrağı', saldiri: 'kapmaMizrak', kalan: 6 },
  mesale: { ad: 'Meşale', saldiri: 'mesale', kalan: 10, isik: 40 },
  kazma:  { ad: 'Paslı kazma', saldiri: 'kapmaKazma', kalan: 10 },
  kurek:  { ad: 'Kürek', saldiri: 'kurek', kalan: 7 },
};
/* silahın dizi penceresi (kare): kazma hızlı, balta ağır (Göko'nun komboPencere'si palanın değeri) */
const DIZI_PENCERE = { pala: 14, mizrak: 14, balta: 18, kazma: 10, cifte: 12, zipkin: 14, nobet: 16 };
/* mermiler: hasar, denge, hız; delici kalkanı söker ve iki düşmanı deler */
const MERMI = {
  civata: { hasar: 2, denge: 3, hiz: 6.5, omur: 90, itme: 2, agirlik: 'hafif' },
  delici: { hasar: 4, denge: 5, hiz: 8, omur: 90, itme: 3, kalkanKir: true, deler: 2, agirlik: 'orta' },
};

const ARAC = {
  fener:    { ad: 'Bekçi Feneri', kisa: 'Fener', tur: 'basili' },
  zincir:   { ad: 'Çeki Zinciri', kisa: 'Zincir', tur: 'bas', bekleme: 40 },
  kuburluk: { ad: 'Kuburluk', kisa: 'Kuburluk', tur: 'bas', dolum: 75, sayac: 'barut', hasar: 4, denge: 8 },
  testi:    { ad: 'Barut Testisi', kisa: 'Testi', tur: 'bas', bekleme: 30, sayac: 'testi', hasar: 4, denge: 8 },
  duduk:    { ad: 'Posta Düdüğü', kisa: 'Düdük', tur: 'bas', bekleme: 360, r: 170, dinle: 130 },   // Pıtırcık'ın emaneti: sisliler sesi tanır, durup dinler (sersemler); ses düşman da çeker
};
/* araç yükseltmeleri (dükkân, görev): fener yağı daha az yanar · zincir daha uzağa · kuburluk daha çabuk dolar · testi daha geniş patlar */
const ARAC_YUK = {
  fener: { ad: 'Bekçi fener camı', yagCarpan: 0.7 },
  zincir: { ad: 'Dövme zincir halkası', menzil: 170 },
  kuburluk: { ad: 'Kuburluk namlusu', dolum: 48 },
  testi: { ad: 'Testi fitili', r: 50 },
};

/* düşmanlar. Saray Muhafızı (HİS TURU 1): kalkanı önden tutar ama "imkânsız duvar" değil:
   - gard: önden tutulan her vuruş gardı düşürür (pala 1, üçlü kesiğin sonu 2, şarjlı yarma hepsini); gard bitince gardı açılır (sendeler).
   - saldırıdan sonra toparlanırken kalkanı iner (açık).
   - ağır zırhla yavaş döner: arkasına geçen (kaçış, Gölge Adımı) birkaç vuruşluk zaman kazanır.
   - barut (kuburluk, testi), balyoz ve delici cıvata kalkanı söker; zincir kalkanı çeker; yukarıdan (pike) kalkan tutmaz. */
const DUSMAN = {
  oduncu: { ad: 'Sisli Oduncu', aile: 'sisli', kutle: 1, yuzey: 'sis', w: 12, h: 30, can: 6, denge: 4, hiz: 0.45, kovala: 0.75, gorus: 110, alarmR: 0, figur: 'oduncu',
    saldiri: { menzil: 30, uyari: 24, akt: 6, top: 30, kutu: [0, 30, -6, 30], hasar: 1, itme: 2.8 }, bagislanir: true, kapma: 'balta' },
  pusucu: { ad: 'Yaprak Pusucu', aile: 'yaban', kutle: 0.6, yuzey: 'ahsap', w: 14, h: 12, can: 3, denge: 2, hiz: 0.9, kovala: 1.25, gorus: 60, her: true, alarmR: 0, gizli: true,
    saldiri: { menzil: 70, uyari: 18, akt: 16, top: 28, kutu: [-2, 16, 0, 12], hasar: 1, itme: 2.2, sicra: true } },
  muhafiz: { ad: 'Saray Muhafızı', aile: 'muhafiz', kutle: 1.5, yuzey: 'beden', w: 12, h: 30, can: 7, denge: 6, hiz: 0.5, kovala: 0.85, gorus: 140, alarmR: 240, figur: 'muhafiz', kalkan: true,
    gard: 4, gardAcik: 75, donus: 30, toparlanAcik: true, kapma2: 'mizrak',
    saldiri: { menzil: 38, uyari: 22, akt: 8, top: 40, kutu: [2, 40, 10, 18], hasar: 1, itme: 3.2 }, teslim: true },
  /* derinlik turu 4: Orman'ın yeni türleri (davranış js/dunya/dusman2.js). Zorluk can değil davranış: sürü, kontrol, destek, mini boss. */
  tilki: { ad: 'Aç Tilki', aile: 'yaban', kutle: 0.5, yuzey: 'beden', w: 14, h: 10, can: 3, denge: 2, hiz: 1.0, kovala: 1.55, gorus: 140, her: true, alarmR: 110,
    saldiri: { menzil: 48, uyari: 18, akt: 12, top: 26, kutu: [-2, 14, 0, 10], hasar: 1, itme: 2.0, sicra: true }, rol: 'yan',
    av: { r: 130, sure: 90 }, kacCan: 1, sizinti: 2 },          // av: sersemlemiş sisliyi yer; kacCan: canı buna inince kaçar; sizinti: iki kaçan olunca sürü dağılır
  orumcek: { ad: 'Ağ Örümceği', aile: 'yaban', kutle: 0.7, yuzey: 'ahsap', w: 14, h: 10, can: 4, denge: 3, hiz: 0.5, kovala: 0.9, gorus: 160, her: true, alarmR: 0,
    saldiri: { menzil: 30, uyari: 22, akt: 10, top: 30, kutu: [-2, 14, 0, 10], hasar: 1, itme: 1.6, sicra: true },
    ag: { menzil: 150, uyari: 26, hiz: 2.6, tutma: 80, yama: 600, ara: 80 }, yanar: 2 },   // ag: ağ atışı (tutma: oyuncu kare boyunca yavaş), yanar: meşale/kor çarpanı
  mantar: { ad: 'Mantar Ana', aile: 'yaban', kutle: 9, yuzey: 'ahsap', w: 22, h: 20, can: 9, denge: 6, hiz: 0, kovala: 0, gorus: 170, her: true, alarmR: 0, sabit: true,
    saldiri: { menzil: 0, uyari: 30, akt: 0, top: 0, kutu: [0, 0, 0, 0], hasar: 0, itme: 0 },
    spor: { r: 78, uyari: 34, ara: 210, sure: 110, iyiles: 1, hasar: 1, gecik: 30 }, yanar: 2 },   // spor bulutu: içindeki düşmanları iyileştirir, oyuncuyu yakar; fener ışığında spor tutmaz
  ayi: { ad: 'Sisli Ayı', aile: 'sisli', kutle: 3, yuzey: 'sis', w: 30, h: 26, can: 24, denge: 16, hiz: 0.5, kovala: 0.95, gorus: 220, her: true, alarmR: 0, mini: true, figur: 'ayi',
    saldiri: { menzil: 42, uyari: 26, akt: 8, top: 40, kutu: [0, 42, -4, 26], hasar: 1, itme: 3.6 }, bagislanir: true,
    hucum: { menzil: 90, uyari: 34, hiz: 4.0, sersem: 80 }, kukreme: { uyari: 30, r: 130, itme: 4.4 }, faz2Hiz: 1.25,
    // sağlamlaştırma 2b: zırh (açık değilken vuruş %25 işler; 50 karede 3 vuruş yerse hemen pençe), can çeyreğin altına inmeden Bitir/Bağışla yok,
    // yarı canda: ikili pençe ve sıçrayış (indiği yer önceden işaretli; şok dalgası)
    zirh: { carpan: 0.15, denge: 0.2, sabir: 3, pencere: 80, kontraUyari: 14, enCok: 0.25, acikSinir: 0.12 }, bitirEsik: 0.25, sendele: 44, faz2Esik: 0.5,
    cift: { uyari: 20 }, sicra: { uyari: 36, sure: 34, r: 44, toparlan: 40, hasar: 1 }, toparlan: 14, hucumHasar: 1, dolan: { mesafe: 110, sure: 60, bekle: 40 }, karsila: { acik: 26, carpan: 1 } },
  /* Phase 5.1: Ninni Ana (Orman boss'u; js/dunya/dilim.js > NinniBoss). Canı bitince ölmez, yıkılır (son karar oyuncunun).
     Uyarılar en az 26 kare; saldırıdan sonra toparlanırken açık (vuruş dengeyi bir fazla düşürür). Yarı canın altında hızlanır. */
  ninni: { ad: 'Ninni Ana', aile: 'sisli', yuzey: 'sis', w: 22, h: 50, can: 30, denge: 9, hiz: 0.5, kovala: 0.8, gorus: 400, her: true, boss: true, alarmR: 0, figur: 'ninni',
    saldiri: { menzil: 50, uyari: 26, akt: 9, top: 46, kutu: [0, 50, -10, 30], hasar: 1, itme: 3.4 },
    saldirilar: { ara: 104, faz2Hiz: 1.2, faz3Hiz: 1.35, toparlan: 20, sendele: 60, gecis: 110, kol: { uyari: 28, akt: 9, menzil: 50 }, dalga: { uyari: 34, hiz: 2.1, boy: 14 }, besik: { uyari: 46 },
      ninni: { uyari: 30, sure: 70, r: 150, tutma: 70 }, aglayis: { uyari: 34, ara: 26, sayi: 3 } },
    // sağlamlaştırma 2d: üç evre (ninni ve kol · düşen beşikler · ağlayış), zırh (açık değilken %15), denge kırılınca uzun açık; can bitince yıkılır
    zirh: { carpan: 0.15, denge: 0.2, sabir: 3, pencere: 80, kontraUyari: 14, enCok: 0.25, acikSinir: 0.1 }, karsila: { acik: 18, carpan: 1 }, faz2Esik: 0.66, faz3Esik: 0.33 },
};
/* sabitlenme ve sersemleme gibi "açık" durumlar: bu durumlarda kalkan tutmaz, Eftu kritik vurur, Eşref'in cıvatası iki kat işler */
/* kalabalık (derinlik turu 2d): aynı odada aynı anda en çok 'bilet' düşman saldırır (uyarı + saldırı). Bileti olmayan rolüne göre bekler:
   saldiran (oduncu): oyuncunun önünde 'mesafe' uzakta kuşatır · yan (pusucu): arkasına dolanır · kalkan (muhafız): önde, yakın durur, yolu keser.
   Zorluk can artırmakla değil, sıra ve konumla gelir. */
const KALABALIK = { bilet: 2, mesafe: 62, yanMesafe: 40, kalkanMesafe: 44, bekleHiz: 0.6, rol: { oduncu: 'saldiran', pusucu: 'yan', muhafiz: 'kalkan' } };
const ACIK_DURUM = new Set(['sendele', 'sersem', 'tuzak', 'teslim', 'havada']);
/* düşman tepkileri (derinlik turu 2b): vuruşun ağırlığı (SALDIRI/MERMI > agirlik) ve düşmanın kütlesi (DUSMAN > kutle) belirler.
   hafif: irkilme · orta: savrulma · agir: havaya kalkma + savrulma · kaldir (↑+X): havaya kaldırma (havada kombo).
   Savrulurken duvara hızla çarpan sersemler ve can kaybeder; dikene itilen yanar; boşluğa düşen ölür. Kalkanlı muhafız önden yalnız ağır vuruşla kalkar. */
const TEPKI = {
  hafif:  { itme: 1, kalk: 0, savrul: 0 },
  orta:   { itme: 1.5, kalk: 1.4, savrul: 14 },
  agir:   { itme: 2.2, kalk: 3.2, savrul: 26 },
  kaldir: { itme: 0.3, kalk: 5.2, savrul: 30, havada: true },
  havaKombo: { yukari: 2.4, oyuncu: 1.8, yercekimi: 0.5, seriPencere: 50 },
  duvar: { hiz: 2.2, hasar: 1, sersem: 50 },
  diken: { hasar: 2, sicra: 3.2, bekle: 40 },
};
