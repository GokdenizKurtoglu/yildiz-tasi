'use strict';
/* Yıldız Taşı: temaya özel süslemeler (Oturum 4).
   - Zemine dağılan küçük nesneler: avokado fidanı, çit, eğrelti, kütük, ışıklı mantar, kristal, dikit, bulut pofuduğu, mum, varil...
   - Işıklı nesneler karanlıkta parlar (mağara kristalleri, koru mantarları, kule mumları).
   - Ekranın altında, kameradan hızlı kayan ön plan siluetleri (derinlik hissi).
   - Açık hava bölümlerinde ağaçların arasından süzülen ışık huzmeleri. */

const PROP_ART = {
  fidan: () => paint(11, 16, [['#7a5236', 5, 7, 2, 9], ['#4f9e6e', 2, 1, 7, 6], ['#4f9e6e', 1, 3, 9, 3], ['#6cc08a', 3, 1, 3, 2], ['#3f7a55', 2, 6, 7, 1],
    ['#5fae3c', 7, 4, 2, 3], ['#cdee7e', 7, 4, 1, 1], ['#8a5a3a', 3, 15, 6, 1]]),
  cit: () => paint(18, 11, [['#c58a4f', 1, 1, 2, 10], ['#c58a4f', 8, 0, 2, 11], ['#c58a4f', 15, 1, 2, 10], ['#e8b170', 0, 3, 18, 2], ['#e8b170', 0, 7, 18, 2], ['#a8703a', 0, 4, 18, 1], ['#a8703a', 0, 8, 18, 1]]),
  kova: () => paint(9, 8, [['#8a9ab5', 1, 1, 7, 7], ['#b9c6e6', 1, 1, 7, 1], ['#6fd3ff', 2, 2, 5, 1], ['#5a6a85', 0, 0, 9, 1]]),
  egrelti: (c = '#4f9e6e', h = '#6cc08a') => paint(15, 10, [[c, 7, 0, 1, 10], [c, 3, 2, 4, 1], [c, 1, 3, 3, 1], [c, 8, 2, 4, 1], [c, 11, 3, 3, 1], [c, 4, 5, 3, 1], [c, 2, 6, 2, 1],
    [c, 8, 5, 3, 1], [c, 11, 6, 2, 1], [h, 5, 2, 1, 1], [h, 9, 2, 1, 1], [c, 5, 8, 2, 1], [c, 8, 8, 2, 1]]),
  kutuk: () => paint(20, 8, [['#7a5236', 0, 1, 18, 7], ['#9a6a44', 0, 1, 18, 2], ['#c08a5a', 16, 1, 4, 7], ['#e8b170', 17, 3, 2, 3], ['#8a5a3a', 17, 4, 1, 1], ['#5fae3c', 4, 0, 4, 1], ['#5fae3c', 10, 0, 2, 1]]),
  kok: () => paint(13, 9, [['#7a5236', 2, 2, 9, 7], ['#c08a5a', 2, 1, 9, 2], ['#e8b170', 4, 1, 5, 1], ['#7a5236', 0, 7, 3, 2], ['#7a5236', 10, 7, 3, 2], ['#ff8fae', 9, 0, 2, 1]]),
  isimantar: () => paint(12, 10, [['#f4ead8', 2, 5, 2, 5], ['#f4ead8', 8, 6, 2, 4], ['#9ef0ff', 0, 2, 6, 3], ['#d9f6ff', 1, 2, 2, 1], ['#9ef0ff', 6, 4, 6, 2], ['#ffffff', 7, 4, 1, 1], ['#6fc8e0', 0, 4, 6, 1]]),
  kristal: (a = '#9ef0ff', b = '#c9a6ff') => paint(11, 13, [[a, 4, 0, 3, 13], [a, 3, 2, 5, 11], ['#ffffff', 4, 1, 1, 6], [b, 0, 6, 3, 7], [b, 1, 4, 1, 2], [b, 8, 7, 3, 6], [b, 9, 5, 1, 2], ['#e6ddff', 8, 7, 1, 3]]),
  dikit: () => paint(9, 13, [['#6a6090', 3, 0, 3, 13], ['#6a6090', 2, 4, 5, 9], ['#6a6090', 1, 8, 7, 5], ['#8a80b0', 3, 1, 1, 8], ['#4a4070', 6, 8, 1, 5]]),
  puf: () => paint(16, 8, [['#ffffff', 2, 3, 12, 5], ['#ffffff', 4, 1, 5, 3], ['#ffffff', 8, 2, 5, 2], ['#ffd0e8', 3, 6, 10, 2], ['#f4f1ff', 5, 1, 2, 1]], '#c9b6e6'),
  kurdele: () => paint(10, 16, [['#d7dbe8', 1, 0, 2, 16], ['#ff8fae', 3, 1, 6, 2], ['#9ef0ff', 3, 4, 5, 2], ['#ffd23f', 3, 7, 4, 2], ['#a79fd0', 0, 15, 4, 1]]),
  mum: () => paint(10, 12, [['#f4ead8', 1, 4, 3, 8], ['#f4ead8', 5, 2, 3, 10], ['#d8ccb0', 1, 11, 7, 1], ['#ffd23f', 2, 2, 1, 2], ['#ffd23f', 6, 0, 1, 2], ['#ff9a3d', 2, 3, 1, 1], ['#ff9a3d', 6, 1, 1, 1], ['#4a3a5a', 0, 11, 9, 1]]),
  varil: () => paint(12, 12, [['#7a4a3a', 1, 1, 10, 11], ['#9a6a4a', 2, 1, 3, 11], ['#4a3a5a', 1, 3, 10, 1], ['#4a3a5a', 1, 8, 10, 1], ['#5a3a2a', 1, 0, 10, 1]]),
  bayrak: () => paint(10, 18, [['#4a3a5a', 1, 0, 2, 18], ['#5a2a6a', 3, 1, 7, 9], ['#7a3a8a', 3, 1, 7, 1], ['#ffd23f', 5, 4, 3, 3], ['#5a2a6a', 3, 10, 2, 1], ['#5a2a6a', 8, 10, 2, 1], ['#4a3a5a', 0, 17, 4, 1]]),
};
/* her tema: [nesne, sıklık ağırlığı, parıltı rengi] */
const PROPS = {
  bahce: [['fidan', 3], ['cit', 2], ['kova', 1]],
  orman: [['egrelti', 3], ['kutuk', 2], ['kok', 2]],
  koru: [['isimantar', 3, '#9ef0ff'], ['egrelti_k', 2], ['kok', 1]],
  magara: [['kristal', 3, '#9ef0ff'], ['kristal_m', 2, '#c9a6ff'], ['dikit', 3]],
  bulut: [['puf', 4], ['kurdele', 1]],
  kule: [['mum', 3, '#ffd23f'], ['varil', 2], ['bayrak', 1]],
};
const PROP_IMG = {};
function propImg(k) {
  if (!PROP_IMG[k]) PROP_IMG[k] = k === 'egrelti_k' ? PROP_ART.egrelti('#3a6a5a', '#5a9a7a') : k === 'kristal_m' ? PROP_ART.kristal('#c9a6ff', '#9ef0ff') : PROP_ART[k]();
  return PROP_IMG[k];
}

/* Ön plan şeridi: ekranın altında, kameradan hızlı kayan koyu siluetler */
function makeFore(th) {
  const W = 480, H = 30, c = mk(W, H), g = c.getContext('2d');
  let seed = th.length * 977;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const col = { bahce: '#1f3a2a', orman: '#17301f', koru: '#141f26', magara: '#120e1c', bulut: 'rgba(255,255,255,0.55)', kule: '#120a20' }[th] || '#1a1428';
  g.fillStyle = col;
  for (let k = 0; k < 4; k++) {
    const x0 = 30 + k * 120 + rnd() * 50 | 0;
    if (th === 'bulut') { for (let i = 0; i < 6; i++) { const r = 6 + rnd() * 7; g.beginPath(); g.arc(x0 + i * 9, H - 2 - rnd() * 3, r, 0, 7); g.fill(); } continue; }
    if (th === 'magara') {          // dikit siluetleri
      for (let i = 0; i < 3; i++) { const x = x0 + i * 11 + rnd() * 6 | 0, h = 12 + rnd() * 16 | 0; for (let y = 0; y < h; y++) { const w = Math.max(1, ((h - y) * 9 / h) | 0); g.fillRect(x - (w >> 1), H - y, w, 1); } }
      g.fillRect(x0 - 6, H - 4, 40, 4); continue;
    }
    if (th === 'kule') { g.fillRect(x0, H - 22, 3, 22); g.fillRect(x0 + 30, H - 22, 3, 22); g.fillRect(x0, H - 20, 33, 2); for (let i = 1; i < 5; i++) g.fillRect(x0 + i * 6, H - 18, 1, 18); continue; }
    for (let i = 0; i < 14; i++) {     // ot ve yaprak kümeleri
      const x = x0 + i * 3 + (rnd() * 3 | 0), h = 8 + rnd() * 18 | 0, lean = rnd() < 0.5 ? -1 : 1;
      for (let y = 0; y < h; y++) g.fillRect(x + Math.round(lean * y * y / (h * 6)), H - y, y < h - 3 ? 2 : 1, 1);
    }
  }
  return c;
}
const FORE = {};

{
  const ic = Play.prototype.initCombat;
  Play.prototype.initCombat = function () {
    ic.call(this);
    const L = this.lv, P = PROPS[L.theme];
    if (!P || L.propsDone) return;
    L.propsDone = true;
    let seed = 1234 + L.w * 31;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, total = P.reduce((s, p) => s + p[1], 0);
    const busy = new Set();
    for (const list of [L.enemies, L.avos, L.lanterns, L.signs, L.springs, L.pickups, L.switches, L.crates, L.keys]) for (const o of list || []) busy.add(Math.floor((o.x + 4) / TS));
    if (L.goal) busy.add(Math.floor(L.goal.x / TS));
    L.props = [];
    for (let x = 3; x < L.w - 2; x++) {
      if (rnd() > 0.16 || busy.has(x)) continue;
      for (let y = 2; y < L.h; y++) {
        if (L.grid[y][x] !== '#' && L.grid[y][x] !== 'X') continue;
        if (L.grid[y - 1][x] !== '.' || L.grid[y - 2][x] !== '.') break;
        let r = rnd() * total, pick = P[0];
        for (const p of P) { if ((r -= p[1]) <= 0) { pick = p; break; } }
        const img = propImg(pick[0]);
        L.props.push({ x: x * TS + (rnd() * (TS - Math.min(TS, img.width) + 1) | 0), y: y * TS, img, glow: pick[2], ph: rnd() * 6 });
        x += 2; break;
      }
    }
  };
  const draw = Play.prototype.draw;
  Play.prototype.draw = function (g) {
    const L = this.lv, cx = Math.round(this.cam.x), cy = Math.round(this.cam.y), t = this.t, th = L.theme, TH = this.art.T;
    // nesneleri dünya çiziminden önce çizmek için deco listesine bir kez ekle (karo ve kahramanın arasında kalsınlar)
    if (L.props && !L.propsInDeco) {
      L.propsInDeco = true;
      L.props.forEach((pr, i) => { const k = 'prop_' + L.id + '_' + i; this.art.tiles[k] = pr.img; L.deco.push({ x: pr.x, y: pr.y, k }); });
    }
    draw.call(this, g);
    if (L.props) for (const pr of L.props) if (pr.glow && pr.x > cx - 20 && pr.x < cx + VW + 20) {       // parıltı
      const a = 0.16 + Math.sin(t * 0.05 + pr.ph) * 0.06, x = pr.x + pr.img.width / 2 - cx, y = pr.y - pr.img.height / 2 - cy;
      const rgb = hexRGB(pr.glow).join(), gr = g.createRadialGradient(x, y, 0, x, y, 18);
      gr.addColorStop(0, `rgba(${rgb},${a * 2})`); gr.addColorStop(0.4, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - 18, y - 18, 36, 36); g.restore();
    }
    if (!TH.cave && !TH.kule && th !== 'bulut') {             // ışık huzmeleri
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const x = ((i * 140 + 60 - cx * 0.3 + Math.sin(t * 0.004 + i) * 20) % 420 + 420) % 420 - 50, a = (th === 'koru' ? 0.035 : 0.05) + Math.sin(t * 0.01 + i * 2) * 0.02;
        g.globalAlpha = Math.max(0, a); g.fillStyle = th === 'koru' ? '#cfe8ff' : '#fff2c0';
        g.beginPath(); g.moveTo(x, -4); g.lineTo(x + 22, -4); g.lineTo(x + 92, VH); g.lineTo(x + 52, VH); g.closePath(); g.fill();
      }
      g.restore();
    }
    const F = FORE[th] || (FORE[th] = makeFore(th)), fx = -((cx * 1.35) % F.width), fy = VH - F.height + Math.max(0, (L.h * TS - VH) - cy) * 1.3;
    if (fy < VH) { g.drawImage(F, Math.round(fx), Math.round(fy)); g.drawImage(F, Math.round(fx + F.width), Math.round(fy)); }
  };
}
