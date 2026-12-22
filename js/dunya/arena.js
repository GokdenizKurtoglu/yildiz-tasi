'use strict';
/* Yıldız Taşı: isteğe bağlı dövüş odaları (derinlik turu 4). Odaya girince geçit (harita karosu 'Ü') kapanır, düşmanlar dalga dalga gelir;
   hepsi bitince geçit açılır, ödül sandığı açılabilir olur. Ölürsen oda sıfırlanır (bir sonraki girişte baştan). Ödül tek seferlik.
   Ayı İni: Kenar Meşesi'nin tepesindeki delikten girilir. Üç dalga: tilki sürüsü → örümcek + Mantar Ana + tilki → Sisli Ayı.
   Ayının akıbeti ödülü değiştirir: bağışlanırsa Ayıcı Rıza köye döner ve Mağara'da bir kestirmeyi gösterir (yardım); öldürülürse ayı pençesi (+1 can kabı). */
const ARENA = {
  ayi_ini: {
    ad: 'Ayı İni', baslaY: 15,                                    // oyuncu bu karo satırının üstüne çıkınca başlar
    dalgalar: [
      [['tilki', 4, 14], ['tilki', 7, 14], ['tilki', 19, 14]],
      [['orumcek', 10, 3], ['mantar', 19, 14], ['tilki', 4, 14], ['tilki', 6, 14]],
      [['ayi', 9, 14]],
    ],
    giris: [['not', 'Kemirilmiş kütükler, taze izler. Arkandaki delikten sis yükseliyor; geri dönüş yok.']],
    bitis: [['not', 'İn sustu. Köşedeki sandığın kilidini biri çoktan kırmış; kapağı yalnız ağır.']],
  },
  /* Son Nöbet (Phase 5.3, Burun Ucu): mezarların başındaki nöbet fenerini yakan nöbeti devralır; dört dalga. Ödül: Nöbet Zinciri */
  fener_burun: {
    ad: 'Son Nöbet', tetik: 'son_nobet_yakildi',
    dalgalar: [
      [['karga', 10, 6], ['karga', 26, 6], ['pervane', 18, 8], ['pervane', 20, 8]],
      [['bogulmus', 8, 12], ['bogulmus', 30, 12], ['karga', 18, 5]],
      [['kabuklu', 8, 12], ['bogulmus', 30, 12], ['karga', 12, 5], ['karga', 24, 5]],
      [['kabuklu', 7, 12], ['kabuklu', 31, 12], ['bogulmus', 12, 12], ['bogulmus', 28, 12], ['karga', 18, 4]],
    ],
    giris: [['not', 'Fitil tutuştu. Denizin sesi kesildi; sonra kumda ayak sesleri. Nöbet başladı.']],
    bitis: [['not', 'Fener hâlâ yanıyor. Otuz yıl sonra bu burunda bir nöbet sonuna kadar tutuldu.']],
    odul: { silah: 'nobet' },
  },
};
const Arena = {
  aktif: null,                                                   // { id, dalga, bekle, ids }
  kilitli(odaId) { return !!(this.aktif && this.aktif.id === odaId); },
  bitti(id) { return typeof Anlati === 'object' && Anlati.oldu('arena_' + id + '_bitti'); },
  adim(D) {
    const o = D.aktif, A = ARENA[o.id];
    if (this.aktif && (this.aktif.id !== o.id || D.p.olu)) { this.sifirla(D); return; }
    if (!A || D.kisa || this.bitti(o.id)) return;
    if (!this.aktif) {
      if (A.tetik ? Anlati.oldu(A.tetik) && this.istendi === o.id : D.p.y + D.p.h <= A.baslaY * TS && D.p.onGround) { this.istendi = null; this.aktif = { id: o.id, dalga: -1, bekle: 30, ids: [] }; o.tuval = null; D.ses('kirildi'); D.sarsinti = 8; D.soyle(A.giris); Anlati.olay('arena_' + o.id + '_basladi'); }
      return;
    }
    const S = this.aktif;
    const kalan = S.ids.filter(id => D.varliklar.some(v => v.id === id && v.canli)).length;
    if (kalan > 0) return;
    if (S.bekle > 0) { S.bekle--; return; }
    S.dalga++;
    if (S.dalga >= A.dalgalar.length) { this.bitir(D, o, A); return; }
    S.ids = []; S.bekle = 60;
    A.dalgalar[S.dalga].forEach(([tur, tx, ty], i) => { const id = o.id + '_a' + S.dalga + '_' + i, C = (typeof DUSMAN_SINIF === 'object' && DUSMAN_SINIF[tur]) || Dusman, e = new C(tur, o.id, tx, ty, id);
      e.fark = 2; if (e.durum === 'devriye') e.durumAyarla('kovala'); D.varliklar.push(e); S.ids.push(id); D.patla((o.x + tx) * TS + 8, (o.y + ty + 1) * TS - 8, 10, [PAL.kemik[0], PAL.tas[1]], 1.4); });
  },
  bitir(D, o, A) { this.aktif = null; o.tuval = null; Anlati.olay('arena_' + o.id + '_bitti'); D.ses('gate'); D.soyle(A.bitis);
    if (A.odul) { const L = Odul.ver(D, { ...A.odul, ad: A.ad }, 'arena:' + o.id); if (L.length) D.soyle([['not', 'Aldın: ' + L.join(' · ')]]); } D.kaydet(); },
  sifirla(D) { const S = this.aktif; this.aktif = null; if (S && D.odalar[S.id]) D.odalar[S.id].tuval = null; if (S) D.varliklar = D.varliklar.filter(v => !(v.id && String(v.id).startsWith(S.id + '_a'))); },
  /* ayının akıbeti: merhamet ve acımasızlık farklı kazandırır */
  dusmanOldu(D, e, nasil) {
    if (e.tur !== 'ayi') return;
    if (nasil === 'bagisla') { Anlati.olay('ayi_bagislandi'); const L = Odul.ver(D, { yardim: 'riza', yardimAd: 'Ayıcı Rıza (Mağara\'da bir kestirme gösterecek)', olay: 'riza_dondu' }, 'arena:ayi');
      D.soyle([['not', 'Sis çekildi. Ayının yerinde, boynunda paslı bir çan olan yaşlı bir adam: Ayıcı Rıza. "Kardeşim ormanda kaldı sanıyordum. Kardeşim bendim."'], ['not', 'Aldın: ' + L.join(' · ')]]); }
    else { Anlati.olay('ayi_olduruldu'); const L = Odul.ver(D, { canKabi: 1, ad: 'Ayı pençesi' }, 'arena:ayi'); D.soyle([['not', 'Ayının boynundaki paslı çan yere düştü. Pençesini aldın; ağır, hâlâ sıcak.'], ['not', 'Aldın: ' + L.join(' · ')]]); }
  },
};
