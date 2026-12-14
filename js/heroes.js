'use strict';
/* Yıldız Taşı: kahraman ve insan karakter çizimleri, 2. sürüm (Oturum 7).
   Aynı 20x22 ölçü ve aynı poz adları korunur, böylece oyunun geri kalanı değişmeden yeni çizimleri kullanır.
   Yenilikler: sol üstten ışık alan gölgelendirme (ten, gömlek, pantolon, ayakkabı), yüz ifadeleri (kaş ve ağız),
   koşuda geriden gelen saç, arkadaki kol, karaktere özel ayrıntılar ve yeni pozlar:
   üç kareli savuruş (hazırlık, vuruş, takip), nişan alma (atışlı silahlar), iki kareli fırlatma, iki kareli hasar, sevinme. */

const OLD_CHAR_SPRITE = charSprite;           // karşılaştırma için eski çizici saklanır
const NO_HAIR_LIFT = new Set(['esref', 'tolga']);   // gözlükler göz hizasında kalmalı
const DETAIL = {
  goko: (o, S) => [['#c8723a', 8, 12 + o, 5, 1], ['#e0915a', 8, 12 + o, 2, 1], [S.dk, 10, 13 + o, 1, 3]],               // pilot ceketi yakası, fermuar
  eftu: (o, S) => [['#ffffff', 8, 14 + o, 4, 1]],                                                                     // forma şeridi
  mete: (o, S) => [['#f4ead8', 12, 14 + o, 3, 1], ['#8ee06a', 12, 15 + o, 3, 1], ['#c08a5a', 12, 13 + o, 3, 1]],       // cepten sarkan sandviç
  esref: (o, S) => [['#e8f7ff', 8, 13 + o, 2, 2], ['#ffd23f', 8, 12 + o, 1, 1], ['#4fd1c5', 9, 12 + o, 1, 1], [S.dk, 10, 16 + o, 3, 1]],   // kalemli cep, alet kemeri
  tolga: (o, S) => [['#5fae3c', 8, 13 + o, 2, 2], ['#cdee7e', 8, 13 + o, 1, 1]],
  gece: (o, S) => [['#ffd23f', 9, 13 + o, 1, 1], ['#ffd23f', 9, 15 + o, 1, 1]],                                      // pirinç düğmeler
};

/* Renkli dış çizgi (selective outline): kenar pikseli komşu rengin koyusu olur; ışık sol üstten geldiği için
   alt ve sağ kenarlar daha koyu. Düz siyah çizgiden daha yumuşak ve profesyonel görünür. */
function selOut(c) {
  const W = c.width, H = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, W, H), a = d.data, out = new Uint8ClampedArray(a);
  const ol = hexRGB(OL), N = [[0, 1, 0.7], [-1, 0, 0.72], [1, 0, 0.84], [0, -1, 0.9]];    // [dx, dy, koyuluk]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (a[i + 3]) continue;
    for (const [dx, dy, k] of N) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = (ny * W + nx) * 4;
      if (!a[j + 3]) continue;
      for (let c2 = 0; c2 < 3; c2++) out[i + c2] = Math.round(a[j + c2] * (1 - k) + ol[c2] * k);
      out[i + 3] = 255; break;
    }
  }
  d.data.set(out); g.putImageData(d, 0, 0);
  return c;
}

/* poz tablosu: bacaklar [x, y, uzunluk], ön kol, arka kol, gövde inişi (o), yüz, saç gecikmesi */
function heroPose(pose, f) {
  const P = { legs: [[8, 17, 3], [11, 17, 3]], front: [12, 12], back: [7, 12], o: 0, face: 'normal', hl: 0 };
  if (pose === 'idle') { P.o = f % 2; }
  else if (pose === 'run' || pose === 'run6') {
    const F6 = [
      [[6, 16, 3], [13, 17, 3], [9, 12], [12, 12], 0], [[7, 17, 3], [12, 16, 3], [10, 12], [11, 12], 1], [[9, 17, 3], [10, 15, 3], [12, 12], [9, 12], 1],
      [[13, 16, 3], [6, 17, 3], [13, 11], [7, 12], 0], [[12, 17, 3], [7, 16, 3], [12, 12], [8, 12], 1], [[10, 15, 3], [9, 17, 3], [10, 12], [10, 12], 1]];
    const F = pose === 'run' ? F6[[0, 2, 3, 5][f % 4]] : F6[f % 6], prev = (pose === 'run' ? F6[[5, 0, 2, 3][f % 4]] : F6[(f + 5) % 6])[4];
    P.legs = [F[0], F[1]]; P.front = F[2]; P.back = F[3]; P.o = F[4]; P.hl = prev - F[4]; P.face = 'focus';
  }
  else if (pose === 'jump') { P.legs = [[7, 16, 3], [12, 15, 3]]; P.front = [15, 8]; P.back = [5, 10]; P.hl = 1; P.face = 'focus'; }
  else if (pose === 'fall') { P.legs = f % 2 ? [[7, 16, 3], [12, 17, 3]] : [[8, 17, 3], [11, 16, 3]]; P.front = f % 2 ? [15, 7] : [15, 9]; P.back = f % 2 ? [4, 9] : [4, 8]; P.hl = -1; P.face = 'wow'; }
  else if (pose === 'land') { P.o = 2; P.legs = [[6, 18, 2], [13, 18, 2]]; P.front = [13, 13]; P.back = [6, 13]; P.hl = 1; }
  else if (pose === 'blink') { P.face = 'blink'; }
  else if (pose === 'windup') { P.front = [4, 9]; P.back = [12, 13]; P.legs = [[7, 17, 3], [12, 17, 3]]; P.face = 'focus'; }
  else if (pose === 'attack') {
    if (f === 0) { P.front = [4, 9]; P.back = [12, 13]; P.legs = [[7, 17, 3], [12, 17, 3]]; P.face = 'focus'; }
    else if (f === 1) { P.front = 'ext'; P.back = [6, 12]; P.legs = [[6, 17, 3], [12, 17, 3]]; P.face = 'shout'; P.o = 1; }
    else { P.front = 'follow'; P.back = [6, 12]; P.legs = [[6, 17, 3], [12, 17, 3]]; P.face = 'focus'; P.o = 1; }
  }
  else if (pose === 'atkup') { P.front = 'up'; P.back = [6, 12]; P.legs = [[7, 17, 3], [12, 17, 3]]; P.face = 'shout'; }
  else if (pose === 'shoot') { P.front = 'aim'; P.back = 'aim2'; P.legs = [[6, 17, 3], [12, 17, 3]]; P.face = 'focus'; P.recoil = f % 2; }
  else if (pose === 'throw') {
    if (f === 0) { P.front = 'over'; P.back = [12, 13]; P.face = 'focus'; P.legs = [[6, 17, 3], [12, 17, 3]]; }
    else { P.front = 'release'; P.back = [6, 12]; P.face = 'shout'; P.o = 1; P.legs = [[6, 17, 3], [12, 17, 3]]; }
  }
  else if (pose === 'glide') { P.front = 'wing'; P.back = null; P.legs = [[5, 16, 3], [13, 16, 3]]; P.face = 'happy'; P.hl = -1; }
  else if (pose === 'dash') { P.legs = [[5, 16, 3], [13, 16, 3]]; P.front = [5, 12]; P.back = [4, 13]; P.o = 1; P.face = 'focus'; P.hl = 1; }
  else if (pose === 'pound') { P.legs = [[8, 15, 3], [11, 15, 3]]; P.front = [15, 7]; P.back = [4, 7]; P.face = 'shout'; P.hl = -1; }
  else if (pose === 'hurt') { P.legs = f % 2 ? [[7, 16, 3], [12, 17, 3]] : [[8, 17, 3], [12, 16, 3]]; P.front = f % 2 ? [15, 8] : [14, 9]; P.back = [4, 8]; P.face = 'hurt'; P.hl = f % 2 ? -1 : 0; }
  else if (pose === 'talk') { P.o = f % 2; P.front = f % 2 ? [15, 9] : [12, 12]; P.face = f % 2 ? 'talk' : 'normal'; }
  else if (pose === 'cheer') { P.front = 'cheer'; P.back = 'cheer2'; P.face = 'happy'; P.o = f % 2 ? 0 : 1; P.hl = f % 2 ? 1 : -1; }
  return P;
}

charSprite = function (id, pose, f = 0) {
  const A = ART[id], B = A.big ? 1 : 0, R = [], P = heroPose(pose, f), o = P.o;
  const S = { base: A.shirt, lt: shade(A.shirt, 0.3), dk: shade(A.shirt, -0.22), dk2: shade(A.shirt, -0.42) };
  const PA = { base: A.pants, dk: shade(A.pants, -0.3) }, SHO = { base: A.shoe, dk: shade(A.shoe, -0.35), lt: shade(A.shoe, 0.35) };
  const SK = { base: SKIN, dk: SKIN2, dk2: '#dc9f80' }, HD = shade(A.hair, -0.35);
  const arm = (a, col, hand) => {            // dirsekten bileğe: [x, y] = omuzdan aşağı 3 piksel kol, altında el
    if (!a) return;
    if (a === 'ext') R.push([col, 12, 12 + o, 5, 2], [hand, 17, 12 + o, 2, 2]);
    else if (a === 'follow') R.push([col, 12, 13 + o, 4, 2], [hand, 16, 14 + o, 2, 2]);
    else if (a === 'up') R.push([col, 15, 5 + o, 2 + B, 6], [hand, 15, 3 + o, 2 + B, 2]);
    else if (a === 'aim') R.push([col, 12, 12 + o, 4 - P.recoil, 2], [hand, 16 - P.recoil, 12 + o, 2, 2]);
    else if (a === 'aim2') R.push([col, 11, 13 + o, 4 - P.recoil, 2], [hand, 15 - P.recoil, 13 + o, 1, 2]);
    else if (a === 'over') R.push([col, 6, 7 + o, 2, 5], [hand, 6, 5 + o, 2, 2]);
    else if (a === 'release') R.push([col, 12, 11 + o, 4, 2], [hand, 16, 12 + o, 2, 2]);
    else if (a === 'wing') R.push([col, 14, 11 + o, 5, 2], [hand, 19, 11 + o, 1, 2], [S.dk2, 1, 11 + o, 6, 2], [SK.dk, 0, 11 + o, 1, 2]);
    else if (a === 'cheer') R.push([col, 14, 6 + o, 2, 6], [hand, 14, 4 + o, 2, 2]);
    else if (a === 'cheer2') R.push([col, 4, 6 + o, 2, 6], [hand, 4, 4 + o, 2, 2]);
    else R.push([col, a[0], a[1] + o, 2 + B, 3], [hand, a[0], a[1] + o + 3, 2 + B, 1]);
  };
  if (id === 'eftu') R.push(['#ff4d6d', 1, 12 + o + (f % 2), 6, 2], ['#ff8fa3', 1, 12 + o + (f % 2), 6, 1], ['#d93a5a', 1, 13 + o + (f % 2), 2, 1]);
  arm(P.back, S.dk2, SK.dk2);                              // arkadaki kol, gövdenin arkasında ve daha koyu
  for (const [x, y, n] of P.legs) R.push([PA.base, x, y, 2, n], [PA.dk, x + 1, y, 1, n], [SHO.base, x, y + n, 3, 1], [SHO.lt, x + 2, y + n, 1, 1]);
  if (A.dress) R.push([S.base, 5, 12 + o, 10, 6], [S.dk, 5, 17 + o, 10, 1], [S.lt, 6, 13 + o, 1, 4], [S.dk, 14, 12 + o, 1, 5]);
  else R.push([S.base, 7 - B, 12 + o, 7 + 2 * B, 4], [S.lt, 8 - B, 13 + o, 1, 2], [S.dk, 13 + B, 12 + o, 1, 4], [S.dk, 7 - B, 15 + o, 7 + 2 * B, 1],
    [PA.base, 7 - B, 16 + o, 7 + 2 * B, 1], [PA.dk, 12 + B, 16 + o, 2, 1]);
  if (A.apron) R.push(['#fff6e0', 8, 13 + o, 5, 4], ['#e8dcc0', 12, 13 + o, 1, 4], ['#5fae3c', 10, 14 + o, 2, 2], ['#cdee7e', 10, 14 + o, 1, 1]);
  if (DETAIL[id]) R.push(...DETAIL[id](o, S));
  // baş: ten, sağ yan ve çene gölgesi, uzak kulak
  R.push([SK.base, 6, 3 + o, 8, 9], [SK.base, 5, 4 + o, 10, 7], [SK.dk, 14, 5 + o, 1, 5], [SK.dk, 6, 11 + o, 8, 1], [SK.dk, 13, 10 + o, 1, 1], [SK.dk2, 5, 7 + o, 1, 2]);
  R.push(...HAIR[id](A, o + (NO_HAIR_LIFT.has(id) ? 0 : clamp(P.hl, -1, 1)), shade(A.hair, 0.28)));
  // yüz ifadesi
  const ey = 6 + o, my = (A.beard ? 10 : 9) + o, M = MOUTH, MD = '#7a2a3a';
  const eyes = {
    normal: [[OL, 10, ey, 1, 2], [OL, 13, ey, 1, 2]],
    focus: [[OL, 10, ey, 1, 2], [OL, 13, ey, 1, 2], [HD, 9, ey - 1, 2, 1], [HD, 12, ey - 1, 2, 1], [HD, 13, ey - 2, 1, 1]],
    shout: [[OL, 10, ey, 1, 2], [OL, 13, ey, 1, 2], [HD, 9, ey - 1, 2, 1], [HD, 12, ey - 1, 2, 1]],
    blink: [[OL, 9, ey + 1, 2, 1], [OL, 12, ey + 1, 2, 1]],
    hurt: [[OL, 9, ey, 1, 1], [OL, 10, ey + 1, 1, 1], [OL, 13, ey + 1, 1, 1], [OL, 14, ey, 1, 1], [HD, 9, ey - 2, 1, 1], [HD, 13, ey - 2, 1, 1]],
    happy: [[OL, 9, ey + 1, 1, 1], [OL, 10, ey, 1, 1], [OL, 13, ey, 1, 1], [OL, 14, ey + 1, 1, 1]],
    wow: [[OL, 10, ey - 1, 1, 3], [OL, 13, ey - 1, 1, 3]],
    talk: [[OL, 10, ey, 1, 2], [OL, 13, ey, 1, 2]],
  }[P.face] || [];
  const mouth = {
    normal: [[M, 11, my, 2, 1]], focus: [[M, 11, my, 2, 1], [SK.dk, 11, my + 1, 2, 1]],
    shout: [[MD, 10, my, 3, 2], ['#ff9aae', 11, my + 1, 1, 1]], blink: [[M, 11, my, 2, 1]],
    hurt: [[M, 10, my + 1, 1, 1], [M, 11, my, 1, 1], [M, 12, my + 1, 1, 1]],
    happy: [[M, 10, my, 1, 1], [M, 11, my + 1, 2, 1], [M, 13, my, 1, 1]],
    wow: [[MD, 11, my, 2, 2]], talk: [[MD, 11, my, 2, 2], ['#ff9aae', 11, my + 1, 1, 1]],
  }[P.face] || [];
  R.push(...eyes, [BLUSH, 9, 9 + o, 1, 1], [BLUSH, 14, 9 + o, 1, 1], ...mouth);
  if (id === 'eftu') R.push(['#ff4d6d', 7, 11 + o, 7, 2], ['#ff8fa3', 7, 11 + o, 7, 1]);
  arm(P.front, S.dk, SK.base);                            // öndeki kol en üstte
  return charSprite.selOut ? selOut(paint(20, 22, R, null)) : paint(20, 22, R);
};
charSprite.selOut = true;

/* bütün insan karakterlerin önbelleğini yeni çizimle yeniden kur */
for (const id of Object.keys(ART)) {
  const fr = (pose, n) => Array.from({ length: n }, (_, f) => charSprite(id, pose, f));
  SPR.chars[id] = {
    idle: fr('idle', 2), run: fr('run', 4), run6: fr('run6', 6), jump: fr('jump', 1), fall: fr('fall', 2), land: fr('land', 1),
    blink: fr('blink', 1), dash: fr('dash', 2), pound: fr('pound', 1), throw: fr('throw', 2), hurt: fr('hurt', 2), talk: fr('talk', 2),
    attack: fr('attack', 3), atkup: fr('atkup', 1), glide: fr('glide', 1), shoot: fr('shoot', 2), cheer: fr('cheer', 2),
  };
}

/* Merve de aynı renkli dış çizgiyle (ayrı çizicisi var; çizgisiz çizip sonra çizgi eklenir) */
{
  const p0 = paint;
  paint = (w, h, rects) => selOut(p0(w, h, rects, null));
  try { SPR.merve = [merveSprite(0, 0), merveSprite(1, 0), merveSprite(0, 1), merveSprite(1, 1)]; } finally { paint = p0; }
}

/* poz seçimini incelt: silah türüne göre saldırı, hasar alınca hasar pozu, bölüm sonunda sevinme */
{
  const hurt = Player.prototype.hurt;
  Player.prototype.hurt = function (P, force) { const hp = this.hp; hurt.call(this, P, force); if (this.hp < hp) this.hurtT = 26; };
  const upd = Play.prototype.update;
  Play.prototype.update = function () {
    upd.call(this);
    const p = this.p, W = this.curW && this.curW();
    if (!p || p.dead) return;
    if (this.done) { if (p.onGround) { p.pose = 'cheer'; p.frame = (p.anim >> 4) % 2; } return; }
    if (p.hurtT > 0) { p.hurtT--; if (!p.dash && !p.pound) { p.pose = 'hurt'; p.frame = (p.hurtT >> 2) % 2; } return; }
    if (p.pose === 'attack' && W) {
      if (W.type === 'shot' || W.type === 'beam') { p.pose = 'shoot'; p.frame = W.type === 'shot' && p.atkPose > 7 ? 1 : 0; }
      else if (W.type === 'throw' || W.type === 'bubble' || W.type === 'boomerang') { p.pose = 'throw'; p.frame = p.atkPose > 7 ? 0 : 1; }
      else p.frame = p.atkPose > 8 ? 0 : p.atkPose > 4 ? 1 : 2;
    }
    else if (p.pose === 'throw') p.frame = p.throwT > 9 ? 0 : 1;
  };
}
