'use strict';
/* Yıldız Taşı: silahlar, mermiler, yeni düşmanlar ve yan karakterlerin çizimleri. */

const WSPR = {
  terlik: paint(16, 11, [['#ff8fae', 1, 4, 14, 4], ['#ff8fae', 2, 3, 12, 1], ['#ff8fae', 2, 8, 12, 1], ['#d9607e', 1, 7, 14, 2],
    ['#ff4d6d', 8, 1, 5, 5], ['#ff8fa3', 9, 1, 2, 1], ['#fff', 3, 4, 2, 1]]),
  su: paint(17, 13, [['#6fd3ff', 2, 4, 11, 4], ['#3fa8e0', 2, 7, 11, 1], ['#bff0ff', 3, 4, 4, 1], ['#ffd23f', 4, 1, 5, 3], ['#fff6b0', 5, 1, 2, 1],
    ['#4fb3ff', 8, 8, 3, 4], ['#ff8fae', 13, 5, 3, 2]]),
  cekirdek: paint(12, 12, [['#8a5a3a', 2, 2, 8, 8], ['#8a5a3a', 3, 1, 6, 10], ['#8a5a3a', 1, 3, 10, 6], ['#c08a5a', 3, 3, 3, 2], ['#5a3a26', 7, 7, 2, 2]]),
  kepce: paint(18, 10, [['#c58a4f', 0, 4, 10, 2], ['#e8b170', 0, 4, 10, 1], ['#e8b170', 9, 1, 7, 7], ['#8a5a3a', 10, 2, 5, 4], ['#5a3a26', 11, 3, 3, 2]]),
  fener: paint(17, 11, [['#5a5a7a', 1, 3, 9, 5], ['#8a8aa8', 1, 3, 9, 1], ['#ffd23f', 10, 1, 4, 9], ['#fff6b0', 14, 2, 2, 7], ['#e8584f', 4, 1, 2, 2]]),
};
const PSPR = {
  su: paint(7, 6, [['#bff0ff', 1, 1, 5, 4], ['#6fd3ff', 2, 3, 4, 2], ['#fff', 2, 1, 1, 1]], '#2b6f9a'),
  tohum: paint(9, 9, [['#8a5a3a', 1, 1, 7, 7], ['#c08a5a', 2, 2, 3, 2], ['#5a3a26', 5, 5, 2, 2]]),
};

function kaskSprite(f) {        // kafasına tencere geçirmiş sis
  const c = '#d6d0f0', s = '#a79fd0', m = '#9aa3b5';
  return paint(18, 16, [
    [c, 4, 5, 10, 8], [c, 3, 7, 12, 5], [s, 3, 11, 12, 1],
    [m, 3, 1, 12, 5], [m, 1, 3, 2, 1], [m, 15, 3, 2, 1], ['#d7dbe8', 4, 1, 4, 1], ['#6f7890', 3, 5, 12, 1],
    ['#fff', 6, 7, 2, 2], ['#fff', 10, 7, 2, 2], [OL, 7, 7, 1, 2], [OL, 11, 7, 1, 2], [OL, 6, 6, 2, 1], [OL, 10, 6, 2, 1],
    [OL, 8, 10, 3, 1], f % 2 ? [s, 4, 13, 3, 1] : [s, 5, 13, 3, 1], f % 2 ? [s, 11, 13, 3, 1] : [s, 10, 13, 3, 1]]);
}
function agacSprite(f) {        // dedikoducu Fısıltı Ağacı
  const g = '#4f9e6e', l = '#6cc08a', t = '#7a5236', blink = f === 2, talk = f === 1;
  return paint(26, 32, [
    [g, 5, 0, 16, 4], [g, 2, 3, 22, 9], [g, 4, 12, 18, 2], [l, 5, 2, 9, 4], [l, 3, 5, 6, 4], ['#a6e8a0', 7, 2, 3, 1],
    ['#ff8fae', 17, 5, 2, 2], ['#ffd23f', 9, 9, 2, 2],
    [t, 8, 13, 10, 16], ['#9a6a44', 9, 13, 2, 15], [t, 5, 28, 5, 2], [t, 16, 28, 5, 2], [t, 4, 16, 4, 2], [t, 18, 18, 4, 2],
    blink ? [OL, 10, 17, 2, 1] : [OL, 10, 16, 2, 2], blink ? [OL, 14, 17, 2, 1] : [OL, 14, 16, 2, 2],
    blink ? null : ['#fff', 10, 16, 1, 1], blink ? null : ['#fff', 14, 16, 1, 1],
    [BLUSH, 9, 19, 1, 1], [BLUSH, 16, 19, 1, 1], talk ? [OL, 11, 20, 4, 2] : [OL, 11, 21, 4, 1]]);
}

Object.assign(SPR, {
  kask: [0, 1].map(kaskSprite),
  agac: [agacSprite(0), agacSprite(1), agacSprite(2)],
});

/* Yan karakterlerin sahne ve portre görüntüsü */
function castSprite(id, t = 0, talking = false) {
  if (id === 'merve') return SPR.merve[(talking ? 2 : 0) + ((t >> 4) % 2)];
  if (id === 'agac') return SPR.agac[talking && (t >> 3) % 2 ? 1 : (t % 160 < 6 ? 2 : 0)];
  if (SPR.npc && SPR.npc[id]) return SPR.npc[id][talking ? (t >> 3) % 2 : 0];
  if (SPR.chars[id]) return SPR.chars[id][talking ? 'talk' : 'idle'][(t / (talking ? 12 : 30) | 0) % 2];
  return SPR.star;
}
function speakerSprite(who, t = 0) {
  if (who === 'pus') return SPR.kont[(t % 150) < 6 ? 1 : 0];
  if (who === 'anlatici') return SPR.star;
  return castSprite(who, t, true);
}
