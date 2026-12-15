'use strict';
/* Yıldız Taşı: NPC çalışma zamanı (ROADMAP 4.4). Veri: KISI_VERI (js/dunya/kisi_veri.js). Durum kayıtta: save.hikaye.npc[id] = { durum, oda, ... }. */
const Kisi = {
  kayit(id) { const h = Anlati.h; return h.npc[id] || (h.npc[id] = { durum: 'normal' }); },
  durumu(id) { const n = Anlati.h.npc[id]; return n ? n.durum : 'normal'; },
  durum(id, d, neden) {
    const K = this.kayit(id);
    if (typeof d === 'string') K.durum = d; else Object.assign(K, d);
    K.neden = neden || K.neden;
    return K;
  },
};
