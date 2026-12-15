'use strict';
/* Yıldız Taşı: efsunlar (ROADMAP 3.5c; GDD > 5.3, en basit hâli). Tek yuva (Q), bekleme süresi; mana ve yükseltme yok.
   Hangi efsunun alınacağı hangi grupla yakın olduğuna bağlı (prototipte üç sunak; sonuncusu yuvada kalır):
   - Yel (Yel İyeleri): önündeki düşmanları savuran rüzgâr dalgası; hasar yok, denge kırar.
   - Kor (Işık Tarikatı): çevrene kısa alev patlaması; hasar verir, kalın sarmaşığı yakar.
   - Gölge (Fener Bekçileri): 2 sn görünmezlik; düşmanlar seni görmez (yalnız dibindeyken), arkadan vuruş iki kat; vurunca biter. */
const EFSUN = {
  yel:   { ad: 'Yel Efsunu', kisa: 'Yel', bekleme: 240, renk: PAL.kemik[0] },
  kor:   { ad: 'Kor Efsunu', kisa: 'Kor', bekleme: 300, renk: PAL.kehribar[3] },
  golge: { ad: 'Gölge Efsunu', kisa: 'Gölge', bekleme: 480, renk: PAL.tas[1] },
};
const Efsun = {
  bekleme: 0,
  sifirla() { this.bekleme = 0; if (typeof Dunya === 'object') Dunya.golge = 0; },
  update(D, G) {
    if (this.bekleme > 0) this.bekleme--;
    if (D.golge > 0) D.golge--;
    const d = D.d, p = D.p, ad = d.efsun;
    if (!G.efsun || !ad || this.bekleme > 0 || p.olu || p.kilit || p.durum === 'hasar') return;
    this.bekleme = EFSUN[ad].bekleme;
    const { gx, gy } = Savas.oyuncuMerkez(D), cy = gy + 15;
    if (ad === 'yel') {
      D.ses('efsun_yel');
      for (const h of Savas.hedefler(D)) { const m = h.merkez(), dx = m.gx - gx; if (Math.sign(dx) === p.face && Math.abs(dx) < 96 && Math.abs(m.gy - cy) < 44) h.vurul(0, { denge: 3, yon: p.face, itme: 6, tur: 'yel', arka: true }); }
      for (let i = 0; i < 26; i++) D.parca.push({ x: gx + p.face * (4 + Math.random() * 10), y: cy - 16 + Math.random() * 32, vx: p.face * (2.5 + Math.random() * 2.5), vy: (Math.random() - 0.5) * 0.3, life: 22 + Math.random() * 12 | 0, c: i % 3 ? PAL.sis[4] : PAL.kemik[0], g: 0, yap: true });
    } else if (ad === 'kor') {
      D.ses('efsun_kor'); D.sarsinti = Math.max(D.sarsinti, 5);
      for (const h of Savas.hedefler(D)) { const m = h.merkez(); if (Math.hypot(m.gx - gx, m.gy - cy) < 42) h.vurul(2, { denge: 3, yon: Math.sign(m.gx - gx) || p.face, itme: 2.2, tur: 'kor', arka: true }); }
      D.sarmasikKes({ x0: gx - 36, x1: gx + 36, y0: cy - 30, y1: cy + 20 });
      D.patla(gx, cy, 30, [PAL.kehribar[4], PAL.kehribar[3], PAL.kehribar[2], PAL.tehlike[2]], 2.6);
      Savas.efekt.push({ tur: 'halka', gx, gy: cy, r: 36, t: 12, t0: 12 });
    } else if (ad === 'golge') {
      D.ses('efsun_golge'); D.golge = 120;
      for (const v of D.varliklar) if (v instanceof Dusman && v.fark === 2 && v.durum === 'kovala') v.gormeT = 170;
      for (let i = 0; i < 16; i++) D.parca.push({ x: gx + (Math.random() - 0.5) * 12, y: cy + (Math.random() - 0.5) * 28, vx: (Math.random() - 0.5) * 0.3, vy: -0.3, life: 30, c: PAL.gece[2], g: 0 });
    }
  },
};
