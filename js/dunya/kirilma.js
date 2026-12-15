'use strict';
/* Yıldız Taşı: kırılma (NARRATIVE > 3.5; ROADMAP 4.10). Her lider olmayan arkadaşın gizli kırılma değeri (0..100, save.rupt).
   Bar yok: davranıştan okunur (telsizde geç/kesik cevap, susma; kampta boş yatak; küçük yalanlar).
   Etkin kırılma = kırılma − liderle bağın güveninden gelen bastırma (HIKAYE_AYAR.kirilma.bagBolen, bagTavan). */
const Kirilma = {
  ham(k) { const r = Game.save.rupt; return (r && typeof r[k] === 'number') ? r[k] : 0; },
  bagKatki(k) {
    const A = HIKAYE_AYAR.kirilma, lider = Anlati.h.lider;
    if (k === lider) return 0;
    return Math.max(0, Math.min(A.bagTavan, Iliski.bag(lider, k).guven / A.bagBolen));
  },
  etkin(k) { return Math.max(0, this.ham(k) - this.bagKatki(k)); },
  bant(k) { const e = this.etkin(k); for (const [s, ad] of HIKAYE_AYAR.kirilma.bantlar) if (e >= s) return ad; return 'sadik'; },
  degis(k, n, neden) {
    const S = Game.save; if (!S.rupt) S.rupt = {};
    S.rupt[k] = Math.max(0, Math.min(100, this.ham(k) + n));
    return S.rupt[k];
  },
};
