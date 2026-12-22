'use strict';
/* Yıldız Taşı: görev sistemi (ROADMAP 4.6; yönerge Bölüm 20). Veri: HIKAYE_VERI.gorev.
   Görev: { ad, tur, baslat: koşul, asamalar: [ { id, metin, tamam: koşul, gizli } ], bitis: aşama kimliği }
   - Çok aşamalı: aşamalar herhangi bir sırayla tamamlanabilir (oyuncu bilgiyi farklı sırayla bulabilir); etkin aşama ilk tamamlanmamış görünür aşamadır.
   - Gizli hedef: gizli aşama tamamlanana kadar defterde görünmez; tamamlanınca "bulundu" olarak belirir.
   - İkilem: son aşama bir seçimdir (Anlati.secim); sonucu kalıcıdır (olay etkileri, NPC geçişleri, güç dengesi).
   Kayıt: save.hikaye.gorev[id] = { asama, tamam: { aşama: sıra }, bitti, sonuc }. Koşul dili: 'gorev:ninni=karar' etkin aşamaya bakar. */
const Gorev = {
  veri() { return HIKAYE_VERI.gorev; },
  durum(id) { return Anlati.h.gorev[id] || null; },
  /* her olaydan sonra (Anlati.olay çağırır): başlat, aşamaları tamamla */
  olayaGore() {
    if (this._mesgul) { this._kirli = true; return; }           // geçiş sırasında doğan olaylar: döngü yeniden döner
    this._mesgul = true;
    try { for (let tur = 0; tur < 4; tur++) { this._kirli = false; this.gecis(); if (!this._kirli) break; } }
    finally { this._mesgul = false; }
  },
  gecis() {
    {
      const h = Anlati.h;
      for (const [id, G] of Object.entries(this.veri())) {
        let D = h.gorev[id];
        if (!D) { if (!Anlati.kosul(G.baslat)) continue; D = h.gorev[id] = { asama: null, tamam: {}, bitti: false, sonuc: null }; Anlati.olay('gorev_' + id + '_basladi'); }
        if (D.bitti) continue;
        for (const A of G.asamalar) if (!D.tamam[A.id] && Anlati.kosul(A.tamam)) { D.tamam[A.id] = h.sira; Anlati.olay('gorev_' + id + '_' + A.id); }
        const etkin = G.asamalar.find(A => !D.tamam[A.id] && !A.gizli);
        D.asama = etkin ? etkin.id : 'bitti';
        if (D.tamam[G.bitis]) {
          D.bitti = true; D.asama = 'bitti';
          const s = G.sonucSecim && h.olay['secim:' + G.sonucSecim]; D.sonuc = s ? s.deger : true;
          this.odulVer(id, G, D);
          Anlati.olay('gorev_' + id + '_bitti');
        }
      }
    }
  },
  /* ödül (derinlik turu 5a): G.odul her sonuçta, G.odulSonuc[sonuç] sonuca göre. Ekranda afiş, Defter'de satır. Çözüm yolu ödülü değiştirir. */
  odulVer(id, G, D) {
    const O = { ...(G.odul || {}), ...((G.odulSonuc && G.odulSonuc[D.sonuc]) || {}) };
    if (!Object.keys(O).length || typeof Odul !== 'object' || typeof Dunya !== 'object' || !Game.save.world || !Dunya.d) return;
    D.odul = Odul.ver(Dunya, O, 'gorev:' + id);
    if (D.odul.length) Dunya.afis = { ust: 'Görev bitti', ad: G.ad, alt: 'Ödül: ' + D.odul.join(' · '), t: 150 };
  },
  /* defter için: görünür aşamalar (gizli olanlar yalnız tamamlanınca) */
  liste() {
    const h = Anlati.h, L = [];
    for (const [id, G] of Object.entries(this.veri())) {
      const D = h.gorev[id]; if (!D) continue;
      L.push({ id, ad: G.ad, bitti: D.bitti, sonuc: D.sonuc, sonucMetin: D.bitti && G.sonucMetin ? G.sonucMetin[D.sonuc] : null, odul: D.odul || null, kisi: G.kisi || null,
        asamalar: G.asamalar.filter(A => !A.gizli || D.tamam[A.id]).map(A => ({ metin: A.metin, tamam: !!D.tamam[A.id], gizli: !!A.gizli })) });
    }
    return L;
  },
  /* Ninni ikilemi: Ninni Ana'nın yanında verilen karar */
  ninni(yol) {
    if (Anlati.oldu('secim:ninni')) return false;
    const T = HIKAYE_VERI.ninniKarar[yol];
    Anlati.secim('ninni', yol, T.ozet);
    if (T.ad && !Game.save.world.adlar.includes(T.ad)) Game.save.world.adlar.push(T.ad);
    Sahne.baslat([{ soyle: T.satirlar }]);
    Dunya.kaydet();
    return true;
  },
};
