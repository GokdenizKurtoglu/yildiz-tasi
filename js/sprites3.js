'use strict';
/* Yıldız Taşı: 2. Bölüm çizimleri. Mağara teması, bulmaca parçaları, mağara düşmanları, yeni karakterler ve boss. */

THEMES.magara = {
  sky: ['#120d24', '#2a2148'], light: 'none', cave: 1, far: '#2a2350', far2: '#352c62', mid: '#3d336c', mid2: '#2e2656', trunk: '#2a2148',
  tree: 'none', near: '#1c1634', cloud: '#2a2350', grass: '#5f8f7a', grassHi: '#9fd9b8', grassD: '#3f6a5a',
  dirt: '#4a3f6a', dirt2: '#362d52', dirtD: '#3f3560', pebble: '#6a5f8a', stone: '#5a5080', stone2: '#40386a', stoneHi: '#7a70a0',
  fog: 0.06, dark: 0,
};

function makeCaveBG(th) {
  const T = THEMES[th], W = 320, H = 180;
  const sky = mk(W, H), g0 = sky.getContext('2d');
  const a = hexRGB(T.sky[0]), b = hexRGB(T.sky[1]);
  for (let y = 0; y < H; y += 5) { const k = y / H; g0.fillStyle = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`; g0.fillRect(0, y, W, 5); }
  for (let i = 0; i < 30; i++) { g0.fillStyle = i % 3 ? 'rgba(127,240,255,0.35)' : 'rgba(201,166,255,0.4)'; g0.fillRect((i * 97) % W, 30 + (i * 53) % 120, 1, 1); }
  const clouds = mk(W, 90);
  const far = mk(W, H), g1 = far.getContext('2d');
  for (let i = 0; i < 16; i++) for (const dx of [0, -W, W]) {      // sarkıtlar ve dikitler
    const x = i * 20 + dx + (i * 7) % 11, h = 20 + (i * 37) % 46, w = 6 + (i * 5) % 7;
    g1.fillStyle = T.far2;
    for (let y = 0; y < h; y++) { const ww = Math.max(1, Math.round(w * (1 - y / h))); g1.fillRect(x - ww, y, ww * 2, 1); }
    const h2 = 16 + (i * 29) % 40;
    g1.fillStyle = T.far;
    for (let y = 0; y < h2; y++) { const ww = Math.max(1, Math.round((w + 2) * (y / h2))); g1.fillRect(x + 8 - ww, H - h2 + y, ww * 2, 1); }
  }
  const mid = mk(W, H), g2 = mid.getContext('2d');
  g2.fillStyle = T.mid2; g2.fillRect(0, H - 36, W, 36);
  for (let i = 0; i < 7; i++) for (const dx of [0, -W, W]) {
    const x = i * 46 + 10 + dx, y = H - 40 - (i * 11) % 22, c = i % 2 ? ['#7ff0ff', '#3fb6d9'] : ['#d9b3ff', '#9a6ad9'];
    g2.fillStyle = T.mid; g2.fillRect(x - 10, y + 6, 22, H - y);
    for (const [ox, h, w] of [[0, 16, 3], [5, 11, 2], [-5, 9, 2]]) {
      g2.fillStyle = c[1]; g2.fillRect(x + ox - w, y - h + 8, w * 2, h);
      g2.fillStyle = c[0]; g2.fillRect(x + ox - w, y - h + 8, w, h); g2.fillRect(x + ox - w + 1, y - h + 6, Math.max(1, w * 2 - 2), 2);
    }
    g2.fillStyle = 'rgba(127,240,255,0.08)'; circ(g2, x, y, 18, 'rgba(160,240,255,0.07)');
  }
  const near = mk(W, H), g3 = near.getContext('2d');
  for (let i = 0; i < 12; i++) for (const dx of [0, -W, W]) { const x = i * 28 + dx, r = 8 + (i * 5) % 7; circ(g3, x, H - 16, r, T.near); }
  g3.fillStyle = T.near; g3.fillRect(0, H - 16, W, 16);
  return { sky, clouds, far, mid, near };
}
/* Tema çizimini mağara için genişlet */
themeArt = function (th) {
  if (!SPR.tiles[th]) { SPR.tiles[th] = makeTiles(th); SPR.bg[th] = THEMES[th].cave ? makeCaveBG(th) : makeBG(th); }
  return { tiles: SPR.tiles[th], bg: SPR.bg[th], T: THEMES[th] };
};

/* ---- bulmaca parçaları ---- */
const PZ = {
  sw: [paint(16, 8, [['#5a5a7a', 1, 5, 14, 3], ['#8a8aa8', 1, 5, 14, 1], ['#e8584f', 4, 2, 8, 3], ['#ff8a7a', 5, 2, 3, 1]]),
       paint(16, 8, [['#5a5a7a', 1, 5, 14, 3], ['#8a8aa8', 1, 5, 14, 1], ['#5cc26a', 4, 4, 8, 1]])],
  crate: (() => {
    const c = mk(16, 16), g = c.getContext('2d');
    g.fillStyle = '#5a3a26'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#c58a4f'; g.fillRect(1, 1, 14, 14);
    g.fillStyle = '#e8b170'; g.fillRect(1, 1, 14, 1); g.fillRect(1, 1, 1, 14);
    g.fillStyle = '#8a5a3a'; for (let i = 0; i < 12; i++) { g.fillRect(2 + i, 2 + i, 2, 1); g.fillRect(12 - i, 2 + i, 2, 1); }
    g.fillStyle = '#5fae3c'; g.fillRect(6, 6, 4, 4); g.fillStyle = '#8a5a3a'; g.fillRect(7, 7, 2, 2);
    return c;
  })(),
  key: paint(13, 13, [['#ffd23f', 1, 1, 5, 5], ['#fff6b0', 2, 1, 2, 1], ['#2a1b33', 3, 3, 1, 1], ['#ffd23f', 5, 3, 7, 2], ['#ffd23f', 9, 5, 2, 3], ['#ffd23f', 11, 5, 1, 2]]),
  crystal: paint(13, 16, [['#3fb6d9', 5, 1, 4, 14], ['#7ff0ff', 5, 1, 2, 14], ['#3fb6d9', 1, 6, 3, 9], ['#7ff0ff', 1, 6, 1, 9], ['#9a6ad9', 9, 4, 3, 11], ['#d9b3ff', 9, 4, 1, 11], ['#fff', 5, 2, 1, 2]]),
};
function gateTile(open) {
  const c = mk(16, 16), g = c.getContext('2d');
  if (open) { g.fillStyle = 'rgba(154,163,181,0.35)'; for (const x of [2, 7, 12]) g.fillRect(x, 0, 2, 2); return c; }
  g.fillStyle = '#2a1b33'; g.fillRect(0, 0, 16, 16);
  g.fillStyle = '#6f7890'; g.fillRect(0, 0, 16, 2); g.fillRect(0, 14, 16, 2);
  for (const x of [1, 6, 11]) { g.fillStyle = '#9aa3b5'; g.fillRect(x, 2, 4, 12); g.fillStyle = '#d7dbe8'; g.fillRect(x, 2, 1, 12); }
  return c;
}
function doorTile() {
  const c = mk(16, 16), g = c.getContext('2d');
  g.fillStyle = '#2a1b33'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#8a5a3a'; g.fillRect(1, 0, 14, 16);
  g.fillStyle = '#a8703f'; g.fillRect(1, 0, 4, 16); g.fillRect(9, 0, 3, 16);
  g.fillStyle = '#ffd23f'; g.fillRect(6, 6, 4, 4); g.fillStyle = '#2a1b33'; g.fillRect(7, 7, 2, 3);
  return c;
}
PZ.gate = [gateTile(0), gateTile(1)]; PZ.door = doorTile();

/* ---- mağara düşmanları ---- */
function batSprite(f) {      // f0: tavanda uyuyor, f1-2: uçuyor
  const b = '#6a5a9a', w = '#4a3a7a';
  if (f === 0) return paint(14, 14, [[w, 3, 2, 8, 10], [b, 4, 3, 6, 7], ['#2a1b33', 5, 8, 1, 1], ['#2a1b33', 8, 8, 1, 1], [b, 6, 0, 2, 2], ['#fff', 6, 10, 1, 1]]);
  const up = f === 1;
  return paint(20, 12, [[w, 0, up ? 1 : 5, 6, 4], [w, 14, up ? 1 : 5, 6, 4], [w, 4, 4, 3, 3], [w, 13, 4, 3, 3],
    [b, 6, 3, 8, 7], [b, 6, 1, 2, 2], [b, 12, 1, 2, 2], ['#ffd23f', 7, 5, 2, 2], ['#ffd23f', 11, 5, 2, 2], [OL, 8, 5, 1, 1], [OL, 12, 5, 1, 1], ['#fff', 9, 8, 1, 2], ['#fff', 11, 8, 1, 2]]);
}
function stalSprite(f) {
  const s = '#7a70a0', d = '#5a5080';
  return paint(14, 18, [[s, 1, 0, 12, 4], [s, 2, 4, 10, 4], [s, 3, 8, 8, 3], [s, 4, 11, 6, 3], [s, 5, 14, 4, 2], [s, 6, 16, 2, 1],
    [d, 9, 0, 4, 11], ['#9a90c0', 3, 1, 2, 8], f ? ['#ff8fae', 6, 6, 1, 1] : null]);
}
Object.assign(SPR, { bat: [1, 2].map(batSprite), batSleep: batSprite(0), stal: [stalSprite(0), stalSprite(1)] });

/* ---- yeni karakterler ---- */
function tosunSprite(f) {       // Tosun Dede: iki yüz yaşındaki bilge kaplumbağa
  const sh = '#4f9a5a', sh2 = '#3a7a48', sk = '#b8e09a', talk = f % 2;
  return paint(28, 22, [
    ['#8a5a3a', 24, 6, 2, 15], ['#c58a4f', 22, 5, 4, 2],
    [sh, 3, 6, 16, 10], [sh, 5, 4, 12, 2], [sh2, 3, 14, 16, 2], ['#8fd08f', 7, 6, 3, 2], ['#8fd08f', 12, 8, 3, 2], ['#8fd08f', 7, 10, 3, 2],
    [sk, 4, 16, 4, 4], [sk, 14, 16, 4, 4], [sk, 17, 4, 7, 8], [sk, 19, 3, 5, 1],
    ['#fff', 18, 10, 6, 3], ['#fff', 19, 13, 4, 2],
    [OL, 20, 6, 1, 1], [OL, 22, 6, 1, 1], ['#e8f7ff', 19, 5, 3, 3], ['#e8f7ff', 22, 5, 2, 3], [OL, 20, 6, 1, 1], [OL, 22, 6, 1, 1],
    ['#fff', 19, 4, 2, 1], ['#fff', 22, 4, 2, 1], talk ? [OL, 20, 9, 3, 2] : [OL, 20, 9, 3, 1]]);
}
function yankiSprite(f) {       // Yankı: herkesin son sözünü tekrar eden arkadaş canlısı yarasa
  const b = '#a678ff', w = '#7f55dd', up = f % 2;
  return paint(22, 16, [[w, 0, up ? 2 : 6, 6, 5], [w, 16, up ? 2 : 6, 6, 5], [w, 4, 5, 3, 4], [w, 15, 5, 3, 4],
    [b, 6, 4, 10, 9], [b, 6, 0, 3, 4], [b, 13, 0, 3, 4], ['#ffb3d9', 7, 1, 1, 2], ['#ffb3d9', 14, 1, 1, 2],
    ['#fff', 8, 6, 2, 2], ['#fff', 12, 6, 2, 2], [OL, 9, 6, 1, 2], [OL, 13, 6, 1, 2], [BLUSH, 7, 9, 1, 1], [BLUSH, 14, 9, 1, 1],
    up ? [OL, 9, 10, 4, 2] : [OL, 10, 10, 2, 1], ['#fff', 10, 11, 1, 1]]);
}
function dumanSmall(f) {        // dağıldıktan sonraki küçük, tatlı Duman bulutu
  const c = '#e6e1fa', talk = f % 2;
  return paint(22, 18, [[c, 3, 7, 16, 9], [c, 1, 10, 20, 5], [c, 6, 4, 6, 4], [c, 11, 3, 6, 5], ['#b9b3d6', 2, 14, 18, 1],
    ['#5a7a4a', 6, 1, 10, 4], ['#7a9a5a', 7, 1, 4, 1], ['#ffd23f', 10, 2, 2, 2],
    [OL, 8, 9, 2, 2], [OL, 13, 9, 2, 2], ['#4a4066', 8, 12, 7, 1], ['#4a4066', 7, 13, 2, 1], ['#4a4066', 14, 13, 2, 1],
    talk ? [OL, 10, 13, 3, 2] : null, [BLUSH, 6, 12, 1, 1], [BLUSH, 16, 12, 1, 1]]);
}
function dumanBig(f) {          // boss: Çavuş Duman. f0 normal, f1 bağırıyor, f2 sersem
  const c = '#d6d0f0', s = '#a79fd0', hi = '#f4f1ff', mode = f;
  return paint(44, 40, [
    [c, 6, 14, 32, 20], [c, 3, 18, 38, 13], [c, 10, 9, 10, 8], [c, 20, 8, 12, 9], [c, 30, 12, 8, 6], [s, 3, 30, 38, 2], [hi, 11, 10, 4, 2], [hi, 22, 9, 5, 1],
    ['#5a7a4a', 10, 2, 24, 9], ['#4a6a3a', 8, 9, 28, 3], ['#7a9a5a', 12, 3, 8, 2], ['#ffd23f', 20, 4, 4, 4], ['#fff6b0', 21, 5, 1, 1],
    mode === 2 ? [OL, 14, 16, 4, 1] : [OL, 14, 15, 4, 4], mode === 2 ? [OL, 26, 16, 4, 1] : [OL, 26, 15, 4, 4],
    mode === 2 ? null : ['#fff', 14, 15, 2, 2], mode === 2 ? null : ['#fff', 26, 15, 2, 2],
    [OL, 12, 13, 7, 2], [OL, 25, 13, 7, 2],
    ['#4a4066', 12, 22, 20, 3], ['#4a4066', 9, 24, 5, 2], ['#4a4066', 30, 24, 5, 2],
    mode === 1 ? [OL, 18, 25, 8, 5] : [OL, 19, 26, 6, 1], mode === 1 ? ['#ff8fae', 20, 28, 4, 2] : null,
    [s, 0, 22, 4, 6], [s, 40, 22, 4, 6], [s, 10, 33, 6, 5], [s, 28, 33, 6, 5]]);
}
SPR.npc = { tosun: [0, 1].map(tosunSprite), yanki: [0, 1].map(yankiSprite), duman: [0, 1].map(dumanSmall) };
SPR.duman = [0, 1, 2].map(dumanBig);
