'use strict';
/* Yıldız Taşı: piksel çizimler.
   Her şey kodla çiziliyor: renkli dikdörtgenler + otomatik koyu dış çizgi.
   Bir dikdörtgen: [renk, x, y, genişlik, yükseklik] */

const OL = '#2a1b33';
const SKIN = '#ffd9b8', SKIN2 = '#f2bf98', BLUSH = '#ff9aae', MOUTH = '#c0605a';

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function shade(h, k) {   // k>0 açar, k<0 koyulaştırır
  return '#' + hexRGB(h).map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).map(v => v.toString(16).padStart(2, '0')).join('');
}

function outline(c, col = OL) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const d = g.getImageData(0, 0, w, h), a = d.data, rgb = hexRGB(col), list = [];
  const on = i => a[i * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (on(i)) continue;
    if ((x > 0 && on(i - 1)) || (x < w - 1 && on(i + 1)) || (y > 0 && on(i - w)) || (y < h - 1 && on(i + w))) list.push(i);
  }
  for (const i of list) { a[i * 4] = rgb[0]; a[i * 4 + 1] = rgb[1]; a[i * 4 + 2] = rgb[2]; a[i * 4 + 3] = 255; }
  g.putImageData(d, 0, 0);
  return c;
}
function paint(w, h, rects, ol = OL) {
  const c = mk(w, h), g = c.getContext('2d');
  for (const r of rects) { if (!r) continue; g.fillStyle = r[0]; g.fillRect(r[1], r[2], r[3], r[4]); }
  return ol ? outline(c, ol) : c;
}
function circ(g, cx, cy, r, col) {
  g.fillStyle = col;
  for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(cx - w, cy + y, w * 2, 1); }
}

/* ---------------- Kahramanlar ve yan karakterler ---------------- */
const ART = {
  goko:   { hair: '#7a4a2b', shirt: '#4fb3ff', pants: '#34416b', shoe: '#ff6b5e' },
  eftu:   { hair: '#ff7a3d', shirt: '#ffd23f', pants: '#3d3a6b', shoe: '#ffffff' },
  mete:   { hair: '#2e2a35', shirt: '#5cc26a', pants: '#6a5240', shoe: '#8a5a3a', big: 1 },
  esref:  { hair: '#4a3366', shirt: '#a678ff', pants: '#2f3650', shoe: '#4fd1c5' },
  melisa: { hair: '#8a3b2a', shirt: '#6cc25a', pants: '#6cc25a', shoe: '#7a4a2b', dress: 1, apron: 1 },
  mert:   { hair: '#4a2e22', shirt: '#ff9a3d', pants: '#3d4a6b', shoe: '#5a3a26', apron: 1, beard: 1, big: 1 },
};

const HAIR = {
  goko: (A, o, H) => [
    [A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 2], [A.hair, 4, 4 + o, 3, 5], [A.hair, 12, 4 + o, 3, 1],
    [A.hair, 6, 0 + o, 2, 1], [A.hair, 10, 0 + o, 2, 1], [H, 6, 1 + o, 3, 1],
    ['#6b4a3a', 4, 3 + o, 11, 1], ['#9ef0ff', 8, 2 + o, 3, 2], ['#9ef0ff', 11, 2 + o, 3, 2],
    ['#ffffff', 8, 2 + o, 1, 1], ['#ffffff', 11, 2 + o, 1, 1]],
  eftu: (A, o, H) => [
    [A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 2], [A.hair, 4, 4 + o, 3, 6],
    [A.hair, 2, 3 + o, 2, 2], [A.hair, 1, 5 + o, 3, 2], [A.hair, 2, 7 + o, 2, 1],
    [A.hair, 11, 4 + o, 2, 1], [A.hair, 14, 4 + o, 1, 2], [H, 7, 1 + o, 4, 1], ['#ffffff', 4, 3 + o, 11, 1]],
  mete: (A, o, H) => [
    [A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 2], [A.hair, 4, 4 + o, 2, 4], [H, 6, 1 + o, 3, 1],
    ['#e8584f', 4, 3 + o, 11, 2], ['#ff8a7a', 4, 3 + o, 11, 1], ['#e8584f', 2, 4 + o, 2, 2], ['#e8584f', 1, 6 + o, 2, 1]],
  esref: (A, o, H) => [
    [A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 3], [A.hair, 4, 5 + o, 3, 4],
    [A.hair, 8, 0 + o, 2, 1], [A.hair, 11, 0 + o, 1, 1], [A.hair, 11, 4 + o, 4, 1], [H, 6, 1 + o, 3, 1],
    ['#e8f7ff', 9, 6 + o, 3, 2], ['#e8f7ff', 12, 6 + o, 3, 2], ['#4a3a6a', 9, 5 + o, 6, 1]],
  melisa: (A, o, H) => [
    [A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 3], [A.hair, 3, 4 + o, 4, 10], [A.hair, 12, 4 + o, 3, 1],
    [H, 6, 1 + o, 4, 1], [H, 4, 6 + o, 1, 6], ['#ffd23f', 12, 2 + o, 2, 2], ['#ff8fae', 13, 1 + o, 1, 1]],
  mert: (A, o, H) => [
    ['#e8584f', 4, 0 + o, 11, 4], ['#ff8a7a', 5, 0 + o, 6, 1], ['#e8584f', 12, 3 + o, 5, 1],
    [A.hair, 4, 4 + o, 3, 4], [A.hair, 8, 9 + o, 7, 3], [A.hair, 13, 8 + o, 2, 1], [H, 9, 9 + o, 2, 1]],
};

function charSprite(id, pose, f = 0) {
  const A = ART[id], B = A.big ? 1 : 0, R = [];
  const S2 = shade(A.shirt, -0.22), SH = shade(A.shirt, 0.3), P2 = shade(A.pants, -0.25), HH = shade(A.hair, 0.28);
  let o = 0, L = [[8, 17, 3], [11, 17, 3]], arm = [12, 12], eyes = 1;
  if (pose === 'idle') o = f % 2;
  else if (pose === 'run') {
    const F = [
      [[6, 16, 3], [12, 17, 3], [9, 12], 0],
      [[9, 17, 3], [10, 16, 3], [11, 12], 1],
      [[6, 17, 3], [12, 16, 3], [13, 11], 0],
      [[9, 16, 3], [10, 17, 3], [11, 12], 1]][f % 4];
    L = [F[0], F[1]]; arm = F[2]; o = F[3];
  }
  else if (pose === 'run6') {      // 6 karelik akıcı koşu: [arka bacak, ön bacak, kol, gövde inişi]
    const F = [
      [[6, 16, 3], [13, 17, 3], [9, 12], 0],
      [[7, 17, 3], [12, 16, 3], [10, 12], 1],
      [[9, 17, 3], [10, 15, 3], [12, 12], 1],
      [[13, 16, 3], [6, 17, 3], [13, 11], 0],
      [[12, 17, 3], [7, 16, 3], [12, 12], 1],
      [[10, 15, 3], [9, 17, 3], [10, 12], 1]][f % 6];
    L = [F[0], F[1]]; arm = F[2]; o = F[3];
  }
  else if (pose === 'jump') { L = [[7, 16, 3], [12, 15, 3]]; arm = [15, 8]; }
  else if (pose === 'fall') { L = f % 2 ? [[7, 16, 3], [12, 17, 3]] : [[8, 17, 3], [11, 16, 3]]; arm = f % 2 ? [15, 7] : [15, 9]; }
  else if (pose === 'land') { o = 2; L = [[6, 18, 2], [13, 18, 2]]; arm = [13, 13]; }
  else if (pose === 'blink') { eyes = 0; }
  else if (pose === 'windup') { arm = [4, 9]; L = [[7, 17, 3], [12, 17, 3]]; }
  else if (pose === 'atkup') { arm = 'up'; L = [[7, 17, 3], [12, 17, 3]]; }
  else if (pose === 'glide') { arm = 'wing'; L = [[5, 16, 3], [13, 16, 3]]; }
  else if (pose === 'dash') { L = [[5, 16, 3], [13, 16, 3]]; arm = [5, 12]; o = 1; }
  else if (pose === 'pound') { L = [[8, 15, 3], [11, 15, 3]]; arm = [15, 7]; }
  else if (pose === 'throw') arm = null;
  else if (pose === 'attack') { arm = 'ext'; L = [[6, 17, 3], [12, 17, 3]]; }
  else if (pose === 'hurt') { L = [[7, 16, 3], [12, 16, 3]]; arm = [15, 8]; eyes = 0; }
  else if (pose === 'talk') { o = f % 2; arm = f % 2 ? [15, 9] : [12, 12]; }

  if (id === 'eftu') R.push(['#ff4d6d', 1, 12 + o + (f % 2), 6, 2], ['#ff8fa3', 1, 12 + o + (f % 2), 6, 1]);
  for (const [x, y, n] of L) R.push([A.pants, x, y, 2, n], [P2, x + 1, y, 1, n], [A.shoe, x, y + n, 3, 1]);
  if (A.dress) R.push([A.shirt, 5, 12 + o, 10, 6], [S2, 5, 17 + o, 10, 1], [SH, 6, 13 + o, 1, 4]);
  else R.push([A.shirt, 7 - B, 12 + o, 7 + 2 * B, 4], [S2, 7 - B, 12 + o, 7 + 2 * B, 1], [S2, 7 - B, 15 + o, 7 + 2 * B, 1],
    [SH, 8 - B, 13 + o, 1, 2], [A.pants, 7 - B, 16 + o, 7 + 2 * B, 1]);
  if (A.apron) R.push(['#fff6e0', 8, 13 + o, 5, 4], ['#5fae3c', 10, 14 + o, 2, 2], ['#cdee7e', 10, 14 + o, 1, 1]);
  R.push([SKIN, 6, 3 + o, 8, 9], [SKIN, 5, 4 + o, 10, 7], [SKIN2, 13, 10 + o, 2, 1]);
  R.push(...HAIR[id](A, o, HH));
  if (eyes) R.push([OL, 10, 6 + o, 1, 2], [OL, 13, 6 + o, 1, 2]);
  else R.push([OL, 9, 7 + o, 2, 1], [OL, 12, 7 + o, 2, 1]);
  R.push([BLUSH, 9, 9 + o, 1, 1], [BLUSH, 14, 9 + o, 1, 1]);
  if (!A.beard) R.push([MOUTH, 11, 9 + o, 2, 1]);
  else R.push([MOUTH, 11, 10 + o, 2, 1]);
  if (id === 'eftu') R.push(['#ff4d6d', 7, 11 + o, 7, 2], ['#ff8fa3', 7, 11 + o, 7, 1]);
  if (arm === 'ext') R.push([S2, 12, 12 + o, 5, 2], [SKIN, 17, 12 + o, 2, 2]);
  else if (arm === 'up') R.push([S2, 15, 5 + o, 2 + B, 6], [SKIN, 15, 3 + o, 2 + B, 2]);
  else if (arm === 'wing') R.push([S2, 14, 11 + o, 5, 2], [SKIN, 19, 11 + o, 1, 2], [S2, 1, 11 + o, 6, 2], [SKIN, 0, 11 + o, 1, 2]);
  else if (arm) R.push([S2, arm[0], arm[1] + o, 2 + B, 3], [SKIN, arm[0], arm[1] + o + 3, 2 + B, 1]);
  else R.push([S2, 12, 13 + o, 4, 2], [SKIN, 16, 13 + o, 1, 2],
    ['#8a5a3a', 17, 12 + o, 1, 4], ['#8a5a3a', 16, 11 + o, 1, 1], ['#8a5a3a', 18, 11 + o, 1, 1]);
  return paint(20, 22, R);
}

function merveSprite(f, wave) {   // Merve: sarı yağmurluklu küçük kaşif
  const h = '#6b3a2a', y = '#ffd23f', y2 = '#e8a91b', b = f % 2;
  return paint(18, 20, [
    [h, 2, 5, 2, 4], [h, 14, 5, 2, 4],
    [y, 5, 11, 8, 5], [y2, 5, 15, 8, 1], ['#fff', 9, 12, 1, 1], ['#fff', 9, 14, 1, 1],
    [y, 4, 12, 1, 3], wave ? [y, 13, 7 + b, 1, 5] : [y, 13, 12, 1, 3], wave ? [SKIN, 13, 6 + b, 1, 1] : null,
    ['#4a5a9a', 6, 16, 2, 2], ['#4a5a9a', 10, 16, 2, 2], ['#ff4d6d', 5, 18, 3, 1], ['#ff4d6d', 10, 18, 3, 1],
    [SKIN, 5, 3, 8, 8], [SKIN, 4, 4, 10, 6],
    [h, 4, 1, 10, 3], [h, 3, 2, 12, 2], [h, 3, 4, 2, 4], [h, 13, 4, 2, 4], [h, 6, 4, 2, 1], [shade(h, 0.3), 6, 1, 3, 1],
    ['#ff4d6d', 11, 0, 3, 2], ['#ff4d6d', 14, 1, 2, 1], ['#ff8fa3', 11, 0, 1, 1],
    [OL, 7, 6, 1, 2], [OL, 10, 6, 1, 2], ['#fff', 7, 6, 1, 1], ['#fff', 10, 6, 1, 1],
    [BLUSH, 6, 8, 1, 1], [BLUSH, 11, 8, 1, 1], [MOUTH, 8, 9, 2, 1]]);
}

/* ---------------- Kötüler ---------------- */
function pusSprite(f) {
  const c = '#d6d0f0', s = '#a79fd0', hi = '#f4f1ff';
  return paint(16, 15, [
    [c, 3, 4, 10, 8], [c, 2, 6, 12, 5], [c, 5, 2, 3, 3], [c, 8, 1, 4, 4], [s, 2, 10, 12, 1], [hi, 5, 3, 2, 1], [hi, 9, 2, 2, 1],
    ['#fff', 6, 5, 2, 3], ['#fff', 10, 5, 2, 3], [OL, 7, 6, 1, 2], [OL, 11, 6, 1, 2], [OL, 8, 9, 3, 1], ['#fff', 9, 9, 1, 1],
    f % 2 ? [s, 3, 12, 3, 1] : [s, 4, 12, 3, 1], f % 2 ? [s, 10, 12, 3, 1] : [s, 9, 12, 3, 1]]);
}
function dikenSprite(f) {
  const k = f % 2;
  return paint(17, 13, [
    ['#ffe066', 4, 1, 1, 3], ['#ffe066', 7, 0, 1, 4], ['#ffe066', 10, 1, 1, 3], ['#fff6b0', 7, 0, 1, 1],
    ['#7b4fd6', 2, 4, 11, 5], ['#7b4fd6', 3, 3, 9, 1], ['#a678ff', 4, 4, 4, 1], ['#5a35a8', 3, 8, 9, 1],
    ['#3b2a55', 12, 5, 3, 4], ['#fff', 13, 6, 1, 1],
    ['#3b2a55', 3 + k, 9, 1, 2], ['#3b2a55', 7 - k, 9, 1, 2], ['#3b2a55', 10 + k, 9, 1, 2]]);
}
function owlSprite(f) {
  const w = f % 2 ? [[1, 2, 3, 4], [12, 2, 3, 4]] : [[1, 5, 3, 5], [12, 5, 3, 5]];
  return paint(16, 15, [
    ['#7a6dab', ...w[0]], ['#7a6dab', ...w[1]],
    ['#9a8cc4', 4, 3, 8, 9], ['#9a8cc4', 4, 1, 2, 2], ['#9a8cc4', 10, 1, 2, 2], ['#ddd5f5', 6, 8, 4, 3],
    ['#ffd23f', 5, 4, 3, 3], ['#ffd23f', 8, 4, 3, 3], [OL, 7, 5, 1, 1], [OL, 10, 5, 1, 1],
    ['#ff9a3d', 7, 7, 2, 2], ['#ff9a3d', 6, 12, 1, 1], ['#ff9a3d', 9, 12, 1, 1]]);
}
function hoppusSprite(f) {   // zıplayan sis kurbağası
  const c = '#cfe0f0', s = '#9fb5d0', up = f % 2;
  return paint(16, 15, [
    [c, 2, 6 - up, 12, 6], [c, 4, 4 - up, 8, 2], [c, 3, 2 - up, 4, 4], [c, 9, 2 - up, 4, 4],
    ['#fff', 4, 3 - up, 2, 2], ['#fff', 10, 3 - up, 2, 2], [OL, 5, 3 - up, 1, 2], [OL, 11, 3 - up, 1, 2],
    [OL, 6, 8 - up, 4, 1], [BLUSH, 4, 8 - up, 1, 1], [BLUSH, 11, 8 - up, 1, 1], [s, 2, 11 - up, 12, 1],
    up ? [s, 2, 12, 2, 2] : [s, 1, 11, 3, 2], up ? [s, 12, 12, 2, 2] : [s, 12, 11, 3, 2]]);
}
function flowerSprite(f) {   // sis çiçeği (top atar)
  const p = '#9a8cc4', p2 = '#7a6dab', open = f % 2;
  return paint(16, 21, [
    ['#5a8a5a', 7, 12, 2, 8], ['#6fa86f', 3, 14, 4, 2], ['#6fa86f', 9, 16, 4, 2], ['#8fd08f', 3, 14, 2, 1],
    [p, 5, 1, 6, 1], [p, 3, 2, 10, 8], [p, 5, 10, 6, 1], [p2, 3, 8, 10, 2], [p, 1, 4, 2, 4], [p, 13, 4, 2, 4],
    ['#e6ddff', 5, 3, 6, 6], [OL, 5, 3, 2, 1], [OL, 9, 3, 2, 1], [OL, 6, 4, 1, 2], [OL, 9, 4, 1, 2],
    open ? [OL, 6, 6, 4, 3] : [OL, 7, 7, 2, 1], open ? ['#b9b3d6', 7, 7, 2, 1] : null]);
}
function fogBallSprite() {
  return paint(9, 9, [['#e6e1fa', 1, 2, 7, 5], ['#e6e1fa', 2, 1, 5, 7], ['#b9b3d6', 2, 6, 5, 1], ['#fff', 2, 2, 2, 1], [OL, 3, 4, 1, 1], [OL, 6, 4, 1, 1]]);
}
function kontSprite(blink) {
  const b = '#8a7fb5';
  return paint(28, 30, [
    ['#6e6399', 2, 14, 4, 10], ['#6e6399', 22, 14, 4, 10],
    [b, 5, 8, 18, 18], [b, 4, 10, 20, 14], ['#d6cdef', 9, 16, 10, 9], ['#a99fd0', 6, 10, 3, 6],
    ['#2d2640', 9, 0, 10, 7], ['#2d2640', 5, 6, 18, 2], ['#e8584f', 9, 4, 10, 2], ['#4a4066', 10, 1, 2, 3],
    blink ? [OL, 7, 12, 5, 1] : ['#fff', 7, 10, 5, 5], blink ? [OL, 15, 12, 5, 1] : ['#fff', 15, 10, 5, 5],
    blink ? null : [OL, 9, 12, 2, 2], blink ? null : [OL, 17, 12, 2, 2],
    [OL, 6, 9, 5, 1], [OL, 16, 9, 5, 1],
    ['#ffd23f', 14, 9, 7, 1], ['#ffd23f', 14, 15, 7, 1], ['#ffd23f', 14, 9, 1, 7], ['#ffd23f', 20, 9, 1, 7], ['#ffd23f', 20, 16, 1, 5],
    ['#ff9a3d', 12, 16, 4, 3], ['#ff9a3d', 9, 26, 3, 2], ['#ff9a3d', 16, 26, 3, 2]]);
}
function starFace() {
  const y = '#ffd23f';
  return paint(18, 18, [
    [y, 7, 1, 4, 16], [y, 1, 6, 16, 5], [y, 4, 4, 10, 10], [y, 2, 13, 4, 3], [y, 12, 13, 4, 3],
    ['#fff6b0', 6, 5, 2, 2], [OL, 6, 8, 1, 2], [OL, 11, 8, 1, 2], [BLUSH, 5, 11, 1, 1], [BLUSH, 12, 11, 1, 1], [MOUTH, 8, 11, 2, 1]]);
}

/* ---------------- Eşyalar ---------------- */
function avoSprite() {
  const s = '#5fae3c', fl = '#cdee7e', sd = '#8a5a3a';
  return paint(10, 13, [
    [s, 3, 0, 4, 2], [s, 2, 2, 6, 3], [s, 1, 5, 8, 6], [s, 2, 11, 6, 1],
    [fl, 3, 2, 4, 3], [fl, 2, 5, 6, 5], [fl, 3, 10, 4, 1], ['#f0fbc0', 3, 2, 2, 2],
    [sd, 3, 6, 4, 4], ['#c08a5a', 3, 6, 2, 1], ['#6a4028', 6, 8, 1, 2]]);
}
function bigAvoSprite() {
  const m = '#5fae3c', l = '#8ed65e', d = '#3e8a2c';
  return paint(16, 21, [
    ['#6a4028', 7, 0, 1, 3], ['#8ee06a', 8, 1, 4, 2], ['#5aa83c', 8, 2, 3, 1],
    [m, 6, 3, 4, 2], [m, 5, 5, 6, 3], [m, 3, 8, 10, 8], [m, 2, 10, 12, 6], [m, 3, 16, 10, 2], [m, 5, 18, 6, 1],
    [l, 4, 9, 2, 6], [l, 6, 5, 1, 2], [d, 12, 11, 1, 5], [d, 10, 16, 3, 1],
    [OL, 6, 11, 1, 2], [OL, 9, 11, 1, 2], ['#fff', 6, 11, 1, 1], ['#fff', 9, 11, 1, 1],
    [BLUSH, 5, 13, 1, 1], [BLUSH, 10, 13, 1, 1], [OL, 7, 14, 2, 1]]);
}
function heartSprite() {
  const p = '#ff5c8a';
  return paint(11, 10, [[p, 2, 1, 3, 1], [p, 6, 1, 3, 1], [p, 1, 2, 9, 3], [p, 2, 5, 7, 1], [p, 3, 6, 5, 1], [p, 4, 7, 3, 1], [p, 5, 8, 1, 1], ['#fff', 2, 2, 1, 1], ['#d63a6a', 6, 5, 3, 1]]);
}
function shardSprite() {
  const y = '#ffe066', w = '#fffbe0';
  return paint(16, 16, [[y, 7, 1, 2, 14], [y, 1, 7, 14, 2], [y, 5, 4, 6, 8], [y, 4, 5, 8, 6], [w, 7, 4, 2, 8], [w, 4, 7, 8, 2], ['#fff', 7, 7, 2, 2]]);
}
function springSprite(down) {
  return paint(16, 16, down
    ? [['#ffd23f', 2, 10, 12, 2], ['#fff6b0', 3, 10, 10, 1], ['#9aa3b5', 4, 12, 8, 1], ['#e8584f', 2, 13, 12, 3]]
    : [['#ffd23f', 2, 6, 12, 2], ['#fff6b0', 3, 6, 10, 1], ['#9aa3b5', 4, 8, 8, 1], ['#9aa3b5', 5, 10, 6, 1], ['#9aa3b5', 4, 12, 8, 1], ['#e8584f', 2, 13, 12, 3]]);
}
function signSprite() {
  return paint(16, 16, [['#8a5a3a', 7, 9, 2, 7], ['#c58a4f', 1, 2, 14, 7], ['#e8b170', 1, 2, 14, 1], ['#8a5a3a', 3, 4, 10, 1], ['#8a5a3a', 3, 6, 7, 1]]);
}
function lanternSprite(lit) {
  return paint(16, 16, [['#5a4636', 3, 2, 2, 14], ['#5a4636', 3, 2, 8, 1], ['#5a4636', 9, 3, 1, 2],
    [lit ? '#ffd23f' : '#6b6b80', 7, 5, 5, 6], [lit ? '#fff6b0' : '#8a8aa0', 8, 6, 2, 3], [OL, 7, 4, 5, 1], [OL, 8, 11, 3, 1]]);
}
function flagSprite(f) {
  const k = f % 2;
  return paint(18, 34, [['#e8e1f0', 3, 2, 2, 31], ['#ffd23f', 2, 0, 4, 2], ['#ff5c8a', 5, 3, 11, 7 + k], ['#ff8fae', 5, 3, 11, 2], ['#fff', 9, 5, 3, 3], ['#8a5a3a', 1, 31, 6, 3]]);
}
function pebbleSprite() { return paint(6, 6, [['#c9c3d9', 1, 1, 4, 4], ['#fff', 1, 1, 1, 1]]); }
function bagSprite() {
  return paint(13, 13, [['#c9c3d9', 4, 1, 2, 2], ['#aaa3c0', 7, 1, 2, 2], ['#b88a5a', 3, 4, 8, 7], ['#b88a5a', 4, 3, 6, 1],
    ['#d9aa78', 4, 5, 2, 4], ['#6a4028', 4, 3, 6, 1], ['#8a6040', 3, 10, 8, 1]]);
}
function boxSprite(kind) {
  const c = mk(16, 16), g = c.getContext('2d');
  const base = { '?': '#f2a93b', '!': '#ff8fae', U: '#b8977a' }[kind], dark = { '?': '#8a4f1e', '!': '#a63a5c', U: '#5a4030' }[kind];
  g.fillStyle = dark; g.fillRect(0, 0, 16, 16);
  g.fillStyle = base; g.fillRect(1, 1, 14, 14);
  g.fillStyle = shade(base, 0.35); g.fillRect(1, 1, 14, 1); g.fillRect(1, 1, 1, 14);
  g.fillStyle = shade(base, -0.2); g.fillRect(1, 14, 14, 1); g.fillRect(14, 1, 1, 14);
  g.fillStyle = dark; for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) g.fillRect(x, y, 1, 1);
  const glyph = kind === '?' ? [[6, 3, 4, 1], [5, 4, 1, 2], [10, 4, 1, 2], [9, 6, 1, 1], [8, 7, 1, 2], [8, 11, 1, 2]]
    : kind === '!' ? [[4, 5, 3, 1], [9, 5, 3, 1], [4, 6, 8, 2], [5, 8, 6, 1], [6, 9, 4, 1], [7, 10, 2, 1]] : [];
  for (const [x, y, w, h] of glyph) { g.fillStyle = dark; g.fillRect(x + 1, y + 1, w, h); }
  for (const [x, y, w, h] of glyph) { g.fillStyle = '#ffffff'; g.fillRect(x, y, w, h); }
  return c;
}
function hiddenSprite() {
  const c = mk(16, 16), g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 16; i += 4) { g.fillRect(i, 0, 2, 1); g.fillRect(i, 15, 2, 1); g.fillRect(0, i, 1, 2); g.fillRect(15, i, 1, 2); }
  g.fillRect(7, 6, 2, 4);
  return c;
}
function moverSprite() {
  const c = mk(48, 10), g = c.getContext('2d');
  g.fillStyle = OL; g.fillRect(0, 2, 48, 7);
  g.fillStyle = '#c58a4f'; g.fillRect(1, 3, 46, 5);
  g.fillStyle = '#e8b170'; g.fillRect(1, 3, 46, 1);
  g.fillStyle = '#8a5a3a'; g.fillRect(16, 4, 1, 4); g.fillRect(32, 4, 1, 4); g.fillRect(1, 7, 46, 1);
  for (const x of [0, 40]) { g.fillStyle = '#3e8a2c'; g.fillRect(x, 0, 8, 4); g.fillStyle = '#8ee06a'; g.fillRect(x + 1, 0, 5, 2); }
  return c;
}

/* ---------------- Temalar ---------------- */
const THEMES = {
  bahce: {
    sky: ['#79c6ff', '#eaf8ff'], light: 'sun', far: '#b4c4f2', far2: '#cdd6f7', mid: '#7cc96a', mid2: '#5aa84c', trunk: '#7a5236',
    tree: 'avo', near: '#4a9443', cloud: '#ffffff', grass: '#6cd66a', grassHi: '#b2f7a0', grassD: '#3f9a45',
    dirt: '#b9744a', dirt2: '#94583a', dirtD: '#9e623e', pebble: '#d2c2b0', stone: '#a8a2c4', stone2: '#7f79a3', stoneHi: '#d2cdea',
    fog: 0.14, dark: 0,
  },
  orman: {
    sky: ['#6aaee6', '#d7f0e4'], light: 'sun', far: '#9fb6d9', far2: '#b9cbe0', mid: '#4f9e6e', mid2: '#3a7d57', trunk: '#5e3f2a',
    tree: 'pine', near: '#2f6b4a', cloud: '#f4fbff', grass: '#5ccc72', grassHi: '#a6f0b0', grassD: '#338a55',
    dirt: '#a9683f', dirt2: '#87502f', dirtD: '#925a36', pebble: '#c9b8a6', stone: '#9a94b8', stone2: '#77719a', stoneHi: '#c3bedc',
    fog: 0.22, dark: 0.04,
  },
  koru: {
    sky: ['#4e3f7e', '#c49fcf'], light: 'moon', far: '#6d5f9a', far2: '#8676b0', mid: '#4a6a78', mid2: '#344f5c', trunk: '#3d2e3a',
    tree: 'twist', near: '#243842', cloud: '#a493c6', grass: '#4fae7a', grassHi: '#8fe0b0', grassD: '#2f7a56',
    dirt: '#7e5a5a', dirt2: '#604248', dirtD: '#6a4a4e', pebble: '#9a8aa8', stone: '#8a84a8', stone2: '#66608a', stoneHi: '#b0aacb',
    fog: 0.34, dark: 0.16,
  },
};

/* ---------------- Karolar ---------------- */
function makeTiles(th) {
  const T = THEMES[th], t = {};
  const dirt = (g, v, deep) => {
    g.fillStyle = deep ? T.dirtD : T.dirt; g.fillRect(0, 0, 16, 16);
    g.fillStyle = T.dirt2;
    for (const [x, y] of [[3, 5], [10, 3], [6, 11], [13, 12], [1, 14], [9, 8]]) g.fillRect((x + v * 5) % 15, (y + v * 3) % 15, 2, 1);
    if (v === 1) { g.fillStyle = T.pebble; g.fillRect(4, 9, 4, 3); g.fillStyle = shade(T.pebble, 0.4); g.fillRect(4, 9, 2, 1); g.fillStyle = T.dirt2; g.fillRect(4, 12, 4, 1); }
    if (v === 3) { g.fillStyle = T.dirt2; g.fillRect(10, 2, 1, 5); g.fillRect(11, 6, 2, 1); g.fillRect(9, 6, 1, 3); }
  };
  for (let v = 0; v < 4; v++) {
    let c = mk(16, 16); dirt(c.getContext('2d'), v); t['#' + v] = c;
    c = mk(16, 16); dirt(c.getContext('2d'), v, 1); t['d' + v] = c;
    for (let e = 0; e < 4; e++) {
      c = mk(16, 16); const g = c.getContext('2d'); dirt(g, v);
      g.fillStyle = T.grassD; g.fillRect(0, 3, 16, 2);
      g.fillStyle = T.grass; g.fillRect(0, 0, 16, 4);
      for (const [x, w, h] of [[1, 2, 1], [6, 3, 2], [12, 2, 1]]) { g.fillStyle = T.grassD; g.fillRect((x + v * 4) % 14, 4, w, h + 1); g.fillStyle = T.grass; g.fillRect((x + v * 4) % 14, 4, w, h); }
      g.fillStyle = T.grassHi; g.fillRect(0, 0, 16, 1); g.fillRect((3 + v * 5) % 14, 1, 2, 1); g.fillRect((9 + v * 3) % 14, 1, 1, 1);
      if (e & 1) { g.clearRect(0, 0, 1, 2); g.clearRect(1, 0, 1, 1); g.fillStyle = T.grassD; g.fillRect(0, 2, 1, 3); g.fillStyle = T.dirt2; g.fillRect(0, 5, 1, 11); }
      if (e & 2) { g.clearRect(15, 0, 1, 2); g.clearRect(14, 0, 1, 1); g.fillStyle = T.grassD; g.fillRect(15, 2, 1, 3); g.fillStyle = T.dirt2; g.fillRect(15, 5, 1, 11); }
      t['g' + v + e] = c;
    }
  }
  const stone = g => {
    g.fillStyle = T.stone; g.fillRect(0, 0, 16, 16); g.fillStyle = T.stone2;
    g.fillRect(0, 7, 16, 1); g.fillRect(0, 15, 16, 1); g.fillRect(7, 0, 1, 7); g.fillRect(3, 8, 1, 7); g.fillRect(12, 8, 1, 7);
    g.fillStyle = T.stoneHi; g.fillRect(0, 0, 7, 1); g.fillRect(8, 0, 8, 1); g.fillRect(0, 8, 3, 1); g.fillRect(4, 8, 8, 1); g.fillRect(13, 8, 3, 1);
    g.fillStyle = '#6fbf5a'; g.fillRect(1, 0, 3, 1); g.fillRect(10, 0, 2, 1);
  };
  let c = mk(16, 16); stone(c.getContext('2d')); t.X = c;
  c = mk(16, 16); let g = c.getContext('2d'); stone(g); g.fillStyle = '#3d3654';
  for (const r of [[5, 2, 1, 3], [6, 5, 2, 1], [8, 6, 1, 4], [9, 10, 2, 1], [11, 11, 1, 3], [3, 9, 2, 1]]) g.fillRect(...r);
  g.fillStyle = '#ffe066'; g.fillRect(7, 12, 1, 1);
  t.C = c;
  c = mk(16, 16); g = c.getContext('2d');
  g.fillStyle = OL; g.fillRect(0, 0, 16, 7);
  g.fillStyle = '#c58a4f'; g.fillRect(0, 0, 16, 6); g.fillStyle = '#e8b170'; g.fillRect(0, 0, 16, 1);
  g.fillStyle = '#8a5a3a'; g.fillRect(0, 5, 16, 1); g.fillRect(8, 1, 1, 4); g.fillStyle = '#5a3a26'; g.fillRect(2, 2, 1, 1); g.fillRect(13, 2, 1, 1);
  t['='] = c;
  c = mk(16, 16); g = c.getContext('2d');
  g.fillStyle = OL; g.fillRect(0, 0, 16, 8);
  g.fillStyle = '#d9b98c'; g.fillRect(0, 0, 16, 7); g.fillStyle = '#f2dcb4'; g.fillRect(0, 0, 16, 1);
  g.fillStyle = '#8a6a4a'; g.fillRect(4, 1, 1, 3); g.fillRect(5, 3, 2, 1); g.fillRect(11, 2, 1, 4); g.fillRect(9, 5, 2, 1); g.fillRect(0, 6, 16, 1);
  t.K = c;
  c = mk(16, 16); g = c.getContext('2d');
  for (let i = 0; i < 4; i++) {
    const x = i * 4;
    g.fillStyle = OL; g.fillRect(x + 1, 8, 2, 8); g.fillRect(x, 12, 4, 4);
    g.fillStyle = '#e6e9f2'; g.fillRect(x + 1, 9, 2, 7); g.fillRect(x, 13, 4, 3);
    g.fillStyle = '#aab1c4'; g.fillRect(x + 2, 10, 1, 6); g.fillRect(x + 3, 13, 1, 3);
    g.fillStyle = '#fff'; g.fillRect(x + 1, 9, 1, 1);
  }
  t['^'] = c;
  c = mk(16, 16); g = c.getContext('2d'); dirt(g, 0, 1); g.fillStyle = 'rgba(42,27,51,0.55)'; g.fillRect(0, 0, 16, 16);
  t.cave = c;
  t['?'] = boxSprite('?'); t['!'] = boxSprite('!'); t.U = boxSprite('U'); t.I = hiddenSprite();
  t.tuft = paint(8, 5, [[T.grass, 1, 2, 1, 3], [T.grass, 3, 0, 1, 5], [T.grass, 5, 1, 1, 4], [T.grassHi, 3, 0, 1, 1]], null);
  t.flower1 = paint(7, 7, [[T.grassD, 3, 3, 1, 4], ['#ff8fae', 2, 0, 3, 3], ['#fff6b0', 3, 1, 1, 1]], null);
  t.flower2 = paint(7, 7, [[T.grassD, 3, 3, 1, 4], ['#fff', 2, 0, 3, 3], ['#ffd23f', 3, 1, 1, 1]], null);
  t.mush = paint(8, 8, [['#f4ead8', 3, 4, 2, 4], ['#e8584f', 1, 1, 6, 3], ['#fff', 2, 1, 1, 1], ['#fff', 5, 2, 1, 1]]);
  return t;
}

/* ---------------- Arka plan ---------------- */
function makeBG(th) {
  const T = THEMES[th], W = 320, H = 180, TAU = Math.PI * 2;
  const sky = mk(W, H), g0 = sky.getContext('2d');
  const a = hexRGB(T.sky[0]), b = hexRGB(T.sky[1]);
  for (let y = 0; y < H; y += 5) {
    const k = y / H;
    g0.fillStyle = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
    g0.fillRect(0, y, W, 5);
  }
  if (T.light === 'sun') {
    g0.globalAlpha = 0.18; circ(g0, 262, 34, 30, '#fff6c0'); g0.globalAlpha = 0.3; circ(g0, 262, 34, 20, '#fff6c0'); g0.globalAlpha = 1;
    circ(g0, 262, 34, 13, '#fff2a0'); circ(g0, 260, 32, 9, '#fffbe0');
    g0.fillStyle = 'rgba(255,250,220,0.10)';
    for (const [x, w] of [[180, 18], [215, 10], [120, 26], [60, 12]]) {
      g0.beginPath(); g0.moveTo(x + 80, 0); g0.lineTo(x + 80 + w, 0); g0.lineTo(x + w - 20, H); g0.lineTo(x - 20, H); g0.fill();
    }
  } else {
    for (let i = 0; i < 40; i++) { g0.fillStyle = i % 5 ? 'rgba(255,255,255,0.6)' : '#fff6c0'; g0.fillRect((i * 73) % W, (i * 37) % 90, 1, 1); }
    g0.globalAlpha = 0.25; circ(g0, 70, 36, 22, '#f4eaff'); g0.globalAlpha = 1;
    circ(g0, 70, 36, 12, '#f4eaff'); circ(g0, 75, 32, 10, T.sky[0]);
  }
  const clouds = mk(W, 90), gc = clouds.getContext('2d');
  for (const [x, y, s] of [[30, 22, 1], [140, 42, 0.7], [230, 14, 1.2], [300, 58, 0.6]]) {
    for (const dx of [0, -W, W]) {
      const X = x + dx;
      circ(gc, X, y, 9 * s | 0, T.cloud); circ(gc, X + (12 * s | 0), y - 4, 11 * s | 0, T.cloud);
      circ(gc, X + (26 * s | 0), y, 8 * s | 0, T.cloud); gc.fillStyle = T.cloud; gc.fillRect(X - 6, y, 38 * s | 0, 7);
      gc.fillStyle = 'rgba(120,110,170,0.18)'; gc.fillRect(X - 6, y + 5, 38 * s | 0, 2);
    }
  }
  const far = mk(W, H), g1 = far.getContext('2d');
  for (let x = 0; x < W; x++) {
    const h = 74 + 22 * Math.sin(x * TAU / W * 2) + 9 * Math.sin(x * TAU / W * 5 + 1);
    g1.fillStyle = T.far; g1.fillRect(x, H - h | 0, 1, h | 0);
    if (h > 90) { g1.fillStyle = shade(T.far, 0.35); g1.fillRect(x, H - h | 0, 1, 2); }
    const h2 = 48 + 12 * Math.sin(x * TAU / W * 3 + 2);
    g1.fillStyle = T.far2; g1.fillRect(x, H - h2 | 0, 1, h2 | 0);
  }
  const mid = mk(W, H), g2 = mid.getContext('2d');
  g2.fillStyle = T.mid2; g2.fillRect(0, H - 40, W, 40);
  for (let i = 0; i < 9; i++) {
    const cx = i * 36 + 8, r = 13 + (i * 7) % 8, cy = H - 54 - (i * 13) % 18;
    for (const dx of [0, -W, W]) drawTree(g2, T, cx + dx, cy, r, H, i);
  }
  const near = mk(W, H), g3 = near.getContext('2d');
  for (let i = 0; i < 14; i++) for (const dx of [0, -W, W]) {
    const x = i * 24 + dx + (i * 11) % 9, r = 9 + (i * 5) % 6;
    circ(g3, x, H - 20, r, T.near); circ(g3, x - 3, H - 22, r - 4, shade(T.near, 0.15));
  }
  g3.fillStyle = T.near; g3.fillRect(0, H - 20, W, 20);
  return { sky, clouds, far, mid, near };
}
function drawTree(g, T, cx, cy, r, H, i) {
  g.fillStyle = T.trunk; g.fillRect(cx - 2, cy, 5, H - cy); g.fillStyle = shade(T.trunk, 0.2); g.fillRect(cx - 2, cy, 1, H - cy);
  if (T.tree === 'pine') {
    for (let k = 0; k < 3; k++) {
      const top = cy - r - 6 + k * 9, hh = 14 + k * 2;
      for (let y = 0; y < hh; y++) {
        const w = 2 + Math.round(y * (0.7 + k * 0.12));
        g.fillStyle = y < 2 ? T.mid : T.mid2; g.fillRect(cx - w, top + y, w * 2, 1);
        g.fillStyle = T.mid; g.fillRect(cx - w, top + y, Math.max(1, w - 2), 1);
      }
    }
    return;
  }
  if (T.tree === 'twist') {
    g.fillStyle = T.trunk; g.fillRect(cx - 9, cy - 4, 8, 2); g.fillRect(cx + 3, cy - 8, 8, 2); g.fillRect(cx - 10, cy - 8, 2, 4);
    circ(g, cx, cy - 6, r - 2, T.mid2); circ(g, cx - 4, cy - 9, r - 6, T.mid);
    return;
  }
  circ(g, cx, cy, r, T.mid2); circ(g, cx - 3, cy - 3, r - 4, T.mid);
  g.fillStyle = shade(T.mid, 0.3); g.fillRect(cx - 7, cy - r + 4, 4, 2);
  for (let k = 0; k < 4; k++) {          // dallarda avokadolar
    const ax = cx - r + 6 + ((k * 7 + i * 5) % (r * 2 - 10)), ay = cy - 2 + ((k * 5 + i) % 8);
    g.fillStyle = '#2f6a20'; g.fillRect(ax, ay, 3, 4); g.fillStyle = '#4f9a30'; g.fillRect(ax, ay, 1, 2);
  }
}

/* ---------------- Önbellek ---------------- */
const SPR = {
  chars: {}, merve: [merveSprite(0, 0), merveSprite(1, 0), merveSprite(0, 1), merveSprite(1, 1)],
  pus: [0, 1].map(pusSprite), diken: [0, 1].map(dikenSprite), owl: [0, 1].map(owlSprite),
  hop: [0, 1].map(hoppusSprite), flower: [0, 1].map(flowerSprite), fogball: fogBallSprite(),
  kont: [kontSprite(0), kontSprite(1)], star: starFace(),
  avo: avoSprite(), bigAvo: bigAvoSprite(), heart: heartSprite(), shard: shardSprite(), bag: bagSprite(),
  spring: [springSprite(0), springSprite(1)], sign: signSprite(), lantern: [lanternSprite(0), lanternSprite(1)],
  flag: [0, 1].map(flagSprite), pebble: pebbleSprite(), mover: moverSprite(), tiles: {}, bg: {},
};
for (const id of Object.keys(ART)) {
  SPR.chars[id] = {
    idle: [0, 1].map(f => charSprite(id, 'idle', f)), run: [0, 1, 2, 3].map(f => charSprite(id, 'run', f)),
    jump: [charSprite(id, 'jump')], fall: [charSprite(id, 'fall', 0), charSprite(id, 'fall', 1)], dash: [0, 1].map(f => charSprite(id, 'dash', f)),
    pound: [charSprite(id, 'pound')], throw: [charSprite(id, 'throw')], hurt: [charSprite(id, 'hurt')],
    talk: [0, 1].map(f => charSprite(id, 'talk', f)), attack: [charSprite(id, 'windup'), charSprite(id, 'attack')],
    run6: [0, 1, 2, 3, 4, 5].map(f => charSprite(id, 'run6', f)), land: [charSprite(id, 'land')], blink: [charSprite(id, 'blink')],
    atkup: [charSprite(id, 'atkup')], glide: [charSprite(id, 'glide')],
  };
}
function themeArt(th) {
  if (!SPR.tiles[th]) { SPR.tiles[th] = makeTiles(th); SPR.bg[th] = makeBG(th); }
  return { tiles: SPR.tiles[th], bg: SPR.bg[th], T: THEMES[th] };
}
