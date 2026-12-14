'use strict';
/* Yıldız Taşı: 4. Bölüm, Sis Kulesi. Kule teması, Sis Şövalyesi (n), final boss Kont Pus (Q). */

THEMES.kule = {
  sky: ['#160d2a', '#3a2452'], light: 'moon', far: '#2a1a40', far2: '#34224e', mid: '#3a2a58', mid2: '#2c2048', trunk: '#2a1a40', tree: 'none',
  near: '#22183a', cloud: '#4a3a6a', grass: '#8a5aa8', grassHi: '#b88ad8', grassD: '#5a3a78', dirt: '#4a3a5a', dirt2: '#3a2a48', dirtD: '#40304f',
  pebble: '#6a5a7a', stone: '#6a6090', stone2: '#4a4070', stoneHi: '#8a80b0', fog: 0.16, dark: 0.06, kule: 1,
};
SONGS.kule = {
  bpm: 108, lead: [69, 0, 72, 76, 75, 0, 72, 0, 71, 0, 74, 77, 76, 0, 72, 0, 69, 0, 72, 76, 79, 77, 76, 74, 72, 71, 69, 0, 68, 0, 69, 0],
  bass: [45, 0, 45, 0, 44, 0, 44, 0, 43, 0, 43, 0, 42, 0, 42, 0, 41, 0, 41, 0, 40, 0, 40, 0, 38, 0, 40, 0, 45, 0, 45, 0],
};
SONGS.final = {
  bpm: 168, lead: [81, 0, 81, 84, 83, 81, 79, 76, 77, 0, 77, 81, 79, 77, 76, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 86, 84, 83, 81, 0, 81, 0],
  bass: [45, 45, 57, 45, 45, 45, 57, 45, 41, 41, 53, 41, 43, 43, 55, 43, 38, 38, 50, 38, 40, 40, 52, 40, 45, 45, 57, 45, 45, 0, 45, 0],
};
SONGS.senlik = {
  bpm: 126, lead: [72, 76, 79, 84, 83, 79, 76, 79, 77, 81, 84, 81, 79, 76, 72, 76, 74, 77, 81, 77, 76, 79, 84, 79, 77, 74, 71, 74, 72, 0, 0, 0],
  bass: [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 48, 0, 55, 0, 50, 0, 57, 0, 48, 0, 55, 0, 43, 0, 50, 0, 48, 0, 48, 0],
};

function makeTowerBG(th) {
  const T = THEMES[th], W = 320, H = 180;
  const sky = mk(W, H), g0 = sky.getContext('2d'), a = hexRGB(T.sky[0]), b = hexRGB(T.sky[1]);
  for (let y = 0; y < H; y += 5) { const k = y / H; g0.fillStyle = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`; g0.fillRect(0, y, W, 5); }
  const far = mk(W, H), g1 = far.getContext('2d');
  g1.fillStyle = T.far; g1.fillRect(0, 0, W, H);
  g1.fillStyle = T.far2;
  for (let y = 0; y < H; y += 10) for (let x = (y / 10) % 2 ? 0 : 12; x < W; x += 24) g1.fillRect(x, y, 22, 8);
  for (let i = 0; i < 4; i++) {                       // kemerli pencereler: ay ve yıldızlar
    const x = 20 + i * 80, y = 40;
    g1.fillStyle = '#120a22'; g1.fillRect(x - 2, y - 2, 30, 54); circ(g1, x + 13, y, 15, '#120a22');
    g1.fillStyle = '#2a3a7a'; g1.fillRect(x, y, 26, 50); circ(g1, x + 13, y, 13, '#2a3a7a');
    for (let s = 0; s < 6; s++) { g1.fillStyle = '#fff6c0'; g1.fillRect(x + 3 + (s * 7) % 21, y - 6 + (s * 11) % 46, 1, 1); }
    if (i === 1) { circ(g1, x + 13, y + 6, 6, '#f4eaff'); circ(g1, x + 16, y + 4, 5, '#2a3a7a'); }
    g1.fillStyle = '#120a22'; g1.fillRect(x + 12, y - 12, 2, 62); g1.fillRect(x, y + 20, 26, 2);
  }
  const mid = mk(W, H), g2 = mid.getContext('2d');
  for (let i = 0; i < 4; i++) {                       // baykuş armalı flamalar
    const x = 60 + i * 80;
    g2.fillStyle = '#5a2a6a'; g2.fillRect(x, 20, 18, 46); g2.fillRect(x + 3, 66, 12, 6); g2.fillStyle = '#7a3a8a'; g2.fillRect(x, 20, 18, 3);
    g2.fillStyle = '#ffd23f'; g2.fillRect(x + 5, 34, 8, 8); g2.fillStyle = '#5a2a6a'; g2.fillRect(x + 7, 36, 1, 1); g2.fillRect(x + 10, 36, 1, 1);
  }
  for (let i = 0; i < 6; i++) {                       // mumlar
    const x = 30 + i * 52, y = 128;
    g2.fillStyle = '#4a3a5a'; g2.fillRect(x - 4, y + 10, 10, 3); g2.fillStyle = '#f4ead8'; g2.fillRect(x - 1, y, 4, 10);
    g2.fillStyle = '#ffd23f'; g2.fillRect(x, y - 4, 2, 3); g2.fillStyle = 'rgba(255,210,63,0.18)'; circ(g2, x + 1, y - 3, 7, 'rgba(255,210,63,0.15)');
  }
  return { sky, clouds: mk(W, 90), far, mid, near: mk(W, H) };
}
themeArt = (function (orig) {
  return function (th) {
    if (!SPR.tiles[th] && THEMES[th].kule) { SPR.tiles[th] = makeTiles(th); SPR.bg[th] = makeTowerBG(th); }
    return orig(th);
  };
})(themeArt);

/* ---- Sis Şövalyesi: kalkanı önden gelen vuruşları sektirir ---- */
function knightSprite(f) {
  const c = '#d6d0f0', s = '#a79fd0', m = '#7a84a8', k = f % 2;
  return paint(20, 18, [[c, 3, 6, 11, 9], [c, 2, 8, 13, 6], [s, 2, 13, 13, 1],
    [m, 3, 1, 11, 6], ['#9aa3b5', 4, 1, 4, 1], [OL, 5, 4, 8, 1], ['#ff5c8a', 7, 0, 3, 1],
    ['#fff', 9, 8, 2, 2], [OL, 10, 8, 1, 2],
    ['#9aa3b5', 14, 4, 5, 11], ['#d7dbe8', 14, 4, 1, 11], ['#ffd23f', 15, 8, 3, 3], ['#6f7890', 14, 14, 5, 1],
    [s, 4 + k, 15, 3, 1], [s, 9 - k, 15, 3, 1]]);
}
SPR.knight = [0, 1].map(knightSprite);
ENEMY_HP.n = 5;
function scale2(img) { const c = mk(img.width * 2, img.height * 2), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, c.width, c.height); return c; }
SPR.kontBig = [scale2(kontSprite(0)), scale2(kontSprite(1))];
SPR.npc.pus = [kontSprite(0), kontSprite(1)];

Enemy.prototype.cave = (function (orig) {
  return function (L, P, dx, dy) {
    if (this.type === 'n' && !(this.bubbled > 0)) {
      if (this.t % 90 === 0 && Math.abs(dx) < 140) { this.dir = dx > 0 ? 1 : -1; this.flash = Math.max(this.flash, 2); }
      return false;   // gerisini yürüyen düşman kuralları yapar
    }
    return orig.call(this, L, P, dx, dy);
  };
})(Enemy.prototype.cave);
{
  const hitE = Play.prototype.hitEnemy;
  Play.prototype.hitEnemy = function (e, dmg, dir, wid) {
    if (e.type === 'n' && e.alive && !(e.bubbled > 0) && e.iframe <= 0 && wid !== 'fener' && wid !== 'balon' && dir === -e.dir) {
      e.iframe = 8; this.pow('TINK!', e.x + 4, e.y - 4, '#d7dbe8'); Sound.sfx('tin'); this.burst(e.x + (e.dir > 0 ? 14 : 0), e.y + 6, '#ffffff', 5, 1.2);
      this.event('shield', 1, 1);
      return true;
    }
    return hitE.call(this, e, dmg, dir, wid);
  };
}
QUIPS.shield = [['esref', 'Kalkan önden vuruşu sektiriyor! Arkasına geç, ışık tut ya da baloncuğa hapset!'],
  ['mete', 'TINK mi dedi? Terliğime TINK diyen ilk kişi!']];

/* ---- Final boss: Kont Pus ---- */
const PUS_LINES = {
  start: [['pus', 'HU-HUU! Son parça benim! Gece lambam olacak!'], ['pus', 'Sizi sisimle kaplayacağım! Ve... sonra hepimiz karanlıkta kalacağız! ...Bir dakika, bu iyi bir plan değil.']],
  drop: [['pus', 'Sis bombası! Hu-huu!'], ['pus', 'Yukarıdan bakınca çok küçüksünüz! Sevimlisiniz bile! HAYIR, sevimli değilsiniz!']],
  swoop: [['pus', 'PİKE!'], ['pus', 'Baykuş saldırısı! Kanatlarıma bakın, çok parlak değil mi?']],
  p2: [['pus', 'Askerlerim! Gelin! ...Duman? DUMAN NEREDE?!'], ['duman', '(uzaktan) Ezme yiyorum komutanım!']],
  p3: [['pus', 'YETER! IŞIKLARI KAPATIYORUM! Hu-huu-huu!'], ['pus', '...'], ['pus', 'KARANLIK! Kim kapattı ışıkları?! ...Ah. Ben kapattım.'],
       ['esref', 'Şimdi! Işık Feneri iki kat etkili! Ve Kont Pus panik halinde!'], ['mete', 'Korkma Kont Pus! Biz de korkuyoruz! ...Ama yine de terlik geliyor!']],
  hurt: [['pus', 'AH! Peruğum!'], ['pus', 'Terlik mi?! Bu bir baykuşa yapılır mı?!'], ['pus', 'Islandım! Tüylerim kabardı!'], ['pus', 'Bu adil değil! Dört kişisiniz!']],
  win: [['pus', 'Hayır... parçalar... ışığım...'], ['goko', 'Bitti! Son parça!']],
};
class PusBoss {
  constructor(P, x, y) {
    this.boss = true; this.type = 'Q'; this.w = 36; this.h = 40; this.x = x - 10; this.y = 24; this.vx = 0; this.vy = 0;
    this.maxhp = 90; this.hp = 90; this.alive = true; this.dying = 0; this.t = 0; this.dir = -1; this.phase = 1;
    this.state = 'wait'; this.st = 0; this.next = 80; this.cycles = 0; this.flash = 0; this.iframe = 0; this.waves = []; this.said = {};
    const lc = P.lv.D.lockCol; this.lock = lc; this.x0 = (lc + 1) * TS; this.x1 = (lc + (P.lv.D.arenaW || 27)) * TS; this.floor = 9 * TS;
  }
  say(P, k) { const pool = PUS_LINES[k]; P.queue([pool[(Math.random() * pool.length) | 0]]); }
  lockGate(P, closed) {
    const L = P.lv; for (let y = 0; y < L.h; y++) if (L.grid[y][this.lock] === ':' || L.grid[y][this.lock] === '|') L.grid[y][this.lock] = closed ? '|' : ':';
    Sound.sfx('gate');
  }
  update(L, P) {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (this.iframe > 0) this.iframe--;
    const p = P.p, mid = (this.x0 + this.x1) / 2, half = (this.x1 - this.x0) / 2;
    for (const w of this.waves) {
      w.x += w.dir * 2.4; w.t--;
      if (w.t % 4 === 0) P.parts.push({ x: w.x, y: w.y - 2, vx: 0, vy: -0.8, life: 14, col: '#c3b6f2', sz: 2 });
      if (!p.dead && p.onGround && Math.abs(p.x + p.w / 2 - w.x) < 8 && Math.abs(p.y + p.h - w.y) < 6) p.hurt(P);
      if (w.x < this.x0 || w.x > this.x1) w.t = 0;
    }
    this.waves = this.waves.filter(w => w.t > 0);
    if (this.state === 'dead') return;
    if (this.state === 'wait') {
      if (p.x > this.x0 + 40 && !p.dead) { this.state = 'hover'; this.lockGate(P, true); Music.play('final'); Sound.sfx('boss'); P.queue(PUS_LINES.start); P.shake = 8; }
      return;
    }
    if (this.state === 'defeat') {
      this.st++; this.y = Math.min(this.y + 0.8, this.floor - this.h);
      if (this.st % 5 === 0) { P.burst(this.x + Math.random() * this.w, this.y + Math.random() * this.h, '#c3b6f2', 8, 2); Sound.sfx('stomp'); }
      if (this.st === 160) {
        this.state = 'dead'; this.alive = false; this.dying = 0; P.blackout = false; P.shake = 12;
        L.goal = { type: 'shard', x: Math.round(mid / TS) * TS, y: 8 * TS, w: 16, h: 16 };
        L.npcs.push({ x: this.x + 10, y: 8 * TS, id: 'pus' });
        this.lockGate(P, false); Music.play('kule'); P.burst(mid, 100, '#ffe066', 40, 3);
      }
      return;
    }
    const newPhase = this.hp > this.maxhp * 0.66 ? 1 : this.hp > this.maxhp * 0.33 ? 2 : 3;
    if (newPhase !== this.phase) {
      this.phase = newPhase;
      if (newPhase === 2 && !this.said.p2) { this.said.p2 = 1; P.queue(PUS_LINES.p2); }
      if (newPhase === 3 && !this.said.p3) { this.said.p3 = 1; P.queue(PUS_LINES.p3); P.blackout = true; Sound.sfx('gate'); }
    }
    const spd = 1 + (this.phase - 1) * 0.25, panic = this.phase === 3;
    const dx = p.x + p.w / 2 - (this.x + this.w / 2);
    if (this.state === 'hover') {
      const tx = mid + Math.sin(this.t * 0.011 * spd) * half * 0.75 - this.w / 2 + (panic ? Math.sin(this.t * 0.3) * 10 : 0);
      const ty = 22 + Math.sin(this.t * 0.05) * 10;
      this.x += (tx - this.x) * 0.04; this.y += (ty - this.y) * 0.06; this.dir = dx > 0 ? 1 : -1;
      if (--this.next <= 0) {
        this.cycles++; this.next = Math.round(80 / spd);
        for (const k of [-0.7, 0.7]) P.shots.push({ x: this.x + this.w / 2 - 4, y: this.y + this.h - 6, w: 8, h: 8, vx: clamp(dx / 70, -2, 2) + k, vy: -1.5, t: 180 });
        Sound.sfx('fog'); if (Math.random() < 0.25) this.say(P, 'drop');
        if (this.cycles >= (panic ? 2 : 3)) { this.cycles = 0; this.state = 'dive'; this.tx = clamp(p.x - this.w / 2, this.x0 + 4, this.x1 - this.w - 4); this.say(P, 'swoop'); Sound.sfx('dash'); }
      }
    } else if (this.state === 'dive') {
      const ty = this.floor - this.h, ddx = this.tx - this.x, ddy = ty - this.y, d = Math.hypot(ddx, ddy) || 1, sp = 3.4 * spd;
      this.dir = ddx > 0 ? 1 : -1;
      if (d < sp) {
        this.x = this.tx; this.y = ty; this.state = 'slide'; this.st = 0; this.vx = (dx > 0 ? 1 : -1) * 1.6 * spd; P.shake = 6; Sound.sfx('pound');
        if (this.phase >= 2) {
          this.waves.push({ x: this.x, y: this.floor, dir: -1, t: 150 }, { x: this.x + this.w, y: this.floor, dir: 1, t: 150 });
          if (P.lv.enemies.filter(e => e.alive && !e.boss).length < 3) for (const s of [-1, 1]) {
            const ex = clamp(this.x + this.w / 2 + s * 60, this.x0 + 8, this.x1 - 24), e = new Enemy(this.phase === 3 ? 'g' : 'u', ex, 8 * TS);
            e.dir = s; P.lv.enemies.push(e); P.burst(ex + 6, 8 * TS + 8, '#c3b6f2', 12, 1.8);
          }
        }
      } else { this.x += ddx / d * sp; this.y += ddy / d * sp; }
    } else if (this.state === 'slide') {
      this.st++; this.x += this.vx; this.vx *= 0.985; this.dir = this.vx > 0 ? 1 : -1;
      if (this.x < this.x0 + 2 || this.x + this.w > this.x1 - 2) { this.vx = -this.vx; this.x = clamp(this.x, this.x0 + 2, this.x1 - this.w - 2); }
      if (this.st > (panic ? 70 : 55)) { this.state = 'rise'; }
    } else if (this.state === 'rise') {
      this.y -= 2.4; if (this.y <= 26) { this.state = 'hover'; this.next = 50; }
    }
  }
  touch(P, p) {
    if (['wait', 'defeat', 'dead'].includes(this.state)) return;
    if (p.vy > 0 && p.y + p.h - p.vy <= this.y + 12) { this.onHit(P, 3, p.face, 'stomp'); p.bounce(Input.held('jump') ? 7.4 : 6); return; }
    if (p.dash || p.pound) { this.onHit(P, 3, p.face, 'terlik'); p.bounce(5); return; }
    p.hurt(P);
  }
  onHit(P, dmg, dir, wid) {
    if (!this.alive || this.iframe > 0 || ['wait', 'defeat', 'dead'].includes(this.state)) return false;
    if (wid === 'fener' && this.phase === 3) dmg *= 2;
    if (this.state === 'slide') dmg *= 1.5;
    this.hp -= dmg; this.flash = 8; this.iframe = wid === 'su' ? 4 : 10;
    const W = WEAPONS.find(w => w.id === wid);
    P.pow(wid === 'stomp' ? 'HU-UF!' : W ? W.words[(Math.random() * W.words.length) | 0] : 'PAT!', this.x + this.w / 2, this.y - 4, W ? W.color : '#fff');
    Sound.sfx('hit'); P.burst(this.x + this.w / 2, this.y + this.h / 2, '#c3b6f2', 8, 1.8); P.hitStop = 3;
    if (Math.random() < 0.1) this.say(P, 'hurt');
    if (this.hp <= 0) {
      this.hp = 0; this.state = 'defeat'; this.st = 0; this.waves = []; P.queue(PUS_LINES.win); Sound.sfx('boss');
      for (const e of P.lv.enemies) if (!e.boss && e.alive) P.defeat(e, 1);
      P.shots = [];
    }
    return true;
  }
  draw(P, g, cx, cy) {
    if (this.state === 'dead') return;
    const img = SPR.kontBig[(this.t % 140) < 6 || this.state === 'defeat' ? 1 : 0];
    const x = this.x + this.w / 2 - img.width / 2 - cx, y = this.y + this.h - img.height + 4 - cy + (this.state === 'hover' ? Math.sin(this.t * 0.1) * 2 : 0);
    if (this.state !== 'defeat' && this.y < this.floor - this.h - 8) { g.fillStyle = 'rgba(16,8,32,0.35)'; g.fillRect(Math.round(this.x + 4 - cx), this.floor - 3 - cy, this.w - 8, 3); }
    blit(g, img, x, y, this.dir > 0);
    if (this.flash > 0 && (this.flash >> 1) % 2) blit(g, flashOf(img), x, y, this.dir > 0);
    if (this.phase === 3 && this.state !== 'defeat' && (this.t >> 3) % 2) { g.fillStyle = '#9ef0ff'; g.fillRect(Math.round(x + 8), Math.round(y + 14), 2, 3); g.fillRect(Math.round(x + img.width - 10), Math.round(y + 10), 2, 3); }
    for (const w of this.waves) { g.fillStyle = 'rgba(195,182,242,0.85)'; g.fillRect(Math.round(w.x - 5 - cx), Math.round(w.y - 6 - cy), 10, 6); }
  }
}
{
  const initP = Play.prototype.initPuzzles, uiP = Play.prototype.drawPuzzleUI, respP = Play.prototype.onRespawn;
  Play.prototype.initPuzzles = function () {
    initP.call(this);
    const L = this.lv; this.blackout = false;
    if (L.pusAt) { this.pusBoss = new PusBoss(this, L.pusAt.x, L.pusAt.y); L.enemies.push(this.pusBoss); }
  };
  Play.prototype.onRespawn = function () {
    respP.call(this);
    const B = this.pusBoss;
    if (B && !['dead', 'defeat', 'wait'].includes(B.state)) {
      B.state = 'wait'; B.waves = []; B.y = 24; this.blackout = false; B.lockGate(this, false); Music.play(this.lv.theme);
      for (const e of this.lv.enemies) if (!e.boss && e.alive && e.x > B.x0) e.alive = false;
      this.queue([['pus', 'Hu-huu! Kaçtınız! Ben de... biraz dinleneyim. Gelin bakalım yine!']]);
    }
  };
  Play.prototype.drawPuzzleUI = function (c) {
    uiP.call(this, c);
    const B = this.pusBoss;
    if (!B || B.state === 'wait' || B.state === 'dead') return;
    panel(c, 150, 74, 340, 42, 'rgba(29,22,56,0.85)', '#c3b6f2');
    text(c, 'Kont Pus', 166, 93, 14, '#e6e1fa', 'left', 700);
    text(c, ['', 'Kibirli', 'Sinirli', 'Panik!'][B.phase], 476, 93, 12, B.phase === 3 ? '#ff8fae' : '#cfc5ef', 'right');
    c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(166, 99, 308, 8);
    c.fillStyle = ['', '#c3b6f2', '#ff8fae', '#ff5c5c'][B.phase]; c.fillRect(166, 99, 308 * B.hp / B.maxhp, 8);
  };
}

/* ---- 4. Bölüm haritaları ---- */
const X = n => 'X'.repeat(n);
Object.assign(LEVELS, {
  '4-1': {
    name: 'Kule Kapısı', sub: 'Bölüm 4 · Kısım 1', theme: 'kule',
    signs: {
      1: 'Sis Şövalyeleri\'nin kalkanı önden vuruşu sektirir! Arkasına geç, ışık tut ya da baloncuğa hapset. Tepesine basılmaz!',
      2: 'Kule kapısı çabuk kapanıyor. Sandığı şaltere it!',
      3: 'Yüksekteki rafa ancak iki kez zıplayan biri çıkar...',
    },
    chunks: [
      C(20, { 0: X(20), 1: X(20), 5: '.....?...?..........', 8: '..P..1.........n....', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 2: '...............X....', 3: '...............X....', 4: '...............X....', 5: '...............X....',
        6: '...............|....', 7: '...............|....', 8: '..2..Z....../..|....', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 5: '....o...o...o.......', 7: '...KK..KK..KK.......', 8: '..^^^^^^^^^^^^^.s...', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 3: '..........D.........', 7: '...N................', 8: '.L................n.', 9: '###...........######', 10: '###...........######', 11: '###...........######' }),
      C(20, { 0: X(20), 1: X(20), 5: '....I.....?.........', 8: '...n.......n.....u..', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 2: '..........oDo.......', 3: '.........XXXXX......', 7: '.....===............', 8: '..3...............s.',
        9: 'XXXXXCCXXXXXXXXXXXXX', 10: 'XXXXXDoXXXXXXXXXXXXX', 11: X(20) }),
      C(16, { 0: X(16), 1: X(16), 8: '..n.....u...F...', 9: X(16), 10: X(16), 11: X(16) }),
    ],
    switchTimes: { 32: 50 },
    extra: [['J', 6, 8], ['J', 48, 4], ['J', 86, 8], ['@', 13, 6, 'duman']],
    quips: [
      [4, [['duman', 'Kule Kapısı! Eskiden burada nöbet tutardım. Çok sıkıcıydı. Bütün gün "Kim var orada?" diye bağırırdım. Kimse yoktu.']]],
      [14, [['mete', 'Şu kalkanlı şövalye bana bakıyor. Ben de ona bakıyorum. Bu bir bakışma yarışması.'], ['eftu', 'Kalkanına vurma, arkasına geç!']]],
      [61, [['esinti', '(telsizden) Bulut asansörü yerine tahta asansör mü? Ne zevksiz bir kule!'], ['bora', '(telsizden) Kesinlikle...']]],
      [101, [['goko', 'Yukarıda bir dev avokado! Rafın üstünde!'], ['mete', 'Kont Pus avokadoları rafta mı saklıyor? Ne kadar düzenli.']]],
    ],
  },
  '4-2': {
    name: 'Sarmal Merdiven', sub: 'Bölüm 4 · Kısım 2', theme: 'kule',
    signs: {
      1: 'Kulenin bacasından sıcak hava yükseliyor! İçine gir, seni duvarın üstünden taşısın.',
      2: 'Anahtar yukarıda! Yay seni oraya fırlatır.',
      3: 'Çürük basamaklar! Hızlı tırman!',
    },
    chunks: [
      C(20, { 0: X(20), 1: X(20), 5: '...?..?.............', 8: '..P..1.....u........', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: 'XXXXXXXXXXXX......XX', 1: 'XXXXXXXXXXXX......XX', 3: '...............X....', 4: '...............X....', 5: '...............X....',
        6: '...............X....', 7: '...............X....', 8: '.1.n...........X....', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 2: '....kD..........X...', 3: '...===..........X...', 4: '................X...', 5: '................X...',
        6: '................Y...', 7: '................Y...', 8: '..2.T.....n.....Y...', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 5: '.....o...o...o......', 7: '...N................', 8: '.L.^^^^^^^^^^^^^...s', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 2: '.................X..', 3: '.................X..', 4: '.................X..', 5: '.................X..',
        6: '.................|..', 7: '.................|..', 8: '.Z...n..../..n...|..', 9: X(20), 10: X(20), 11: X(20) }),
      C(20, { 0: X(20), 1: X(20), 2: '..............D.....', 3: '..........KKXXXXX...', 5: '.......KK...........', 7: '....KK..............', 8: '..3...........n.....', 9: X(20), 10: X(20), 11: X(20) }),
      C(16, { 0: X(16), 1: X(16), 8: '..u...n.....F...', 9: 'XXXCCXXXXXXXXXXX', 10: 'XXXDoXXXXXXXXXXX', 11: X(16) }),
    ],
    signs2: null,
    switchTimes: { 90: 40 },
    winds: [[31, 34, 0, 8, 0, 0.55]],
    extra: [['J', 9, 8], ['J', 47, 5], ['J', 78, 8], ['J', 112, 8], ['@', 26, 6, 'duman']],
    quips: [
      [4, [['mete', 'Sarmal merdiven mi? Merdiven nerede? Ben sadece duvar görüyorum.'], ['esref', 'Merdiven mecaz Mete. Sıcak hava bacası var.'],
           ['mete', 'Bacadan mı çıkacağız? Noel Baba gibi mi?'], ['eftu', 'Tersine Noel Baba.']]],
      [42, [['goko', 'Kilitli kapı! Anahtar yukarıda, yayın hemen üstünde.']]],
      [82, [['esref', 'Şövalyeler, sandık, şalter, kapı... Bu kule bütün bulmacaların finali gibi.'], ['eftu', 'Kont Pus bulmaca kitabı mı okuyor?'],
            ['agac', '(saksıdan) Psst! Okuyor! Hem de çocuk bulmaca kitabı! Ben söylemedim ama.']]],
      [101, [['mete', 'Çürük basamaklar... Ben ağırım, en son ben çıkayım. ...Ya da ilk ben. Hangisi daha az korkutucu?']]],
    ],
  },
  '4-3': {
    name: 'Kont Pus\'un Tepesi', sub: 'Bölüm 4 · Kısım 3', theme: 'kule',
    signs: { 1: 'Kont Pus! Uçarken sis bombası atar, sonra pike yapıp yerde kayar: o an tepesine bas ya da vur! Son evrede Işık Feneri çok etkili.' },
    chunks: [
      C(20, { 0: X(20), 1: X(20), 5: '.....!....?.........', 8: '..P..1.....L.....J..', 9: X(20), 10: X(20), 11: X(20) }),
      C(28, { 0: X(28), 1: 'X..........................X', 2: 'X..........................X', 3: 'X..........................X', 4: 'X..........................X',
        5: 'X.....J.............J......X', 6: ':..........................X', 7: ':...====............====...X', 8: ':.............Q............X',
        9: X(28), 10: X(28), 11: X(28) }),
    ],
    lockCol: 20, arenaW: 27,
    extra: [['@', 14, 6, 'duman']],
    quips: [
      [4, [['goko', 'İşte son kapı. Hazır mısınız?'], ['eftu', 'Hazırım.'], ['esref', 'Hesapladım: hazırız. Yüzde 100. Gerçekten.'],
           ['mete', 'Ben hazır değilim ama yine de geliyorum. Çünkü siz geliyorsunuz.']]],
    ],
  },
});
delete LEVELS['4-2'].signs2;

/* ---- 4. Bölüm hikâyesi ---- */
Object.assign(STORY, {
  kule: {
    title: '4. Bölüm: Sis Kulesi', theme: 'kule', cast: ['duman', 'esinti', 'bora'],
    lines: [
      ['anlatici', 'Sis Kulesi vadinin tam ortasında yükseliyordu. Tepesinde küçük, titrek bir ışık yanıp sönüyordu.'],
      ['esref', 'Işık Ölçer çıldırıyor! Son parça tam tepede.'],
      ['duman', 'Kuleyi iyi bilirim. Şövalyelere önden vurulmaz, kalkanları var. Arkalarından dolanın.'],
      ['esinti', 'Ya da baloncuğa hapsedin! Ben öyle yapardım! Yani yapmazdım ama yapardım!'],
      ['bora', 'Işık... da... işe... yarar...'],
      ['mete', 'Bu kule çok uzun. Merdiven var mı? Asansör? Pembe bulut? Herhangi bir şey?'],
      ['goko', 'Hepimiz beraber çıkarız. Dört kişi bir kuleyi kolayca yener.'],
      ['eftu', 'Bir kule yenilir mi?'],
      ['goko', 'Mecazen.'],
      ['melisa', '(telsizden) Çocuklar, dikkatli olun. Mert size bol bol ezme hazırladı.'],
      ['mert', '(telsizden) Bir de yeni şaka! Kule neden hiç üşümez? Çünkü hep kat kat giyinir! ...Telsiz bozuldu galiba.'],
      ['eftu', 'Keşke bozulsaydı.'],
      ['anlatici', 'Ve dört arkadaş, yanlarında bir bulut, bir esinti ve bir bora ile kulenin kapısından içeri girdi...'],
    ],
  },
  ara7: {
    title: 'Saksıdaki dedikoducu', theme: 'kule', cast: ['agac'],
    lines: [
      ['agac', 'Psst! Psst! Ben Fısıltı Ağacı\'nın kuzeni, Fısıltı Fidanı. Kont Pus beni saksıya koyup buraya getirdi. Dedikodularım için.'],
      ['mete', 'Kont Pus dedikodu mu dinliyor?'],
      ['agac', 'Her akşam! Ama ona kimse dedikodu getirmiyor, çünkü hiç arkadaşı yok. Ben söylemedim ama.'],
      ['goko', 'Hiç arkadaşı yok mu?'],
      ['agac', 'Sadece bir gece lambası var. Onunla konuşuyor. Lamba cevap vermiyor tabii. Ben söylemedim ama.'],
      ['esref', 'Bir dakika... Karanlıktan korkuyor, parlak şeyler topluyor, hiç arkadaşı yok... Yıldız Taşı\'nı neden istediğini anladım.'],
      ['eftu', 'Neden?'],
      ['esref', 'Vadideki en parlak gece lambası o! Kont Pus karanlıkta yalnız kalmamak için taşı almak istedi!'],
      ['mete', 'Bu çok üzücü. Hâlâ ona kızgınım ama biraz da üzüldüm.'],
      ['agac', 'Bir de peruk takıyor. Ben söylemedim ama.'],
      ['eftu', 'Bunu her bölümde söylüyorsunuz.'],
      ['agac', 'Çünkü çok önemli bir bilgi.'],
    ],
  },
  ara8: {
    title: 'Kulenin tepesi', theme: 'kule', cast: ['pus'],
    lines: [
      ['pus', 'HU-HUU! Demek buraya kadar geldiniz, Gökhan, Efruz, Mehmet ve Eşarp!'],
      ['goko', 'Göko.'], ['eftu', 'Eftu.'], ['mete', 'Mete.'], ['esref', 'EŞREF!'],
      ['pus', 'Her neyse! Son parça benim! Dördü bir araya gelince hiç sönmeyen bir ışık olacak!'],
      ['mete', 'Kont Pus... Bunu karanlıktan korktuğun için mi yapıyorsun?'],
      ['pus', 'NE?! Kim söyledi?! Fidan mı söyledi?! O fidan çok konuşuyor!'],
      ['agac', '(uzaktan) Ben söylemedim ama!'],
      ['pus', 'Korkmuyorum! Sadece karanlık çok... karanlık! Tamam mı?! HU-HUU! Size gösteririm!'],
      ['esref', 'Hazır olun. Bu son savaş.'],
      ['eftu', 'Son savaşlarda hep hızlı koşulur. Hazırım.'],
    ],
  },
  son4: {
    title: 'Son parça', theme: 'kule', cast: ['pus', 'duman', 'esinti', 'bora'],
    lines: [
      ['pus', 'Hayır... hayır... parçalar... ışığım...'],
      ['anlatici', 'Kont Pus yere çöktü. Son parçayı bir gece lambası gibi sımsıkı tutuyordu.'],
      ['pus', 'Lütfen almayın... Karanlıkta... çok yalnızım...'],
      ['mete', 'Kont Pus... Biz de karanlıktan korkarız bazen. Ben çok korkarım.'],
      ['pus', 'Sen mi? Koca Mehmet mi?'],
      ['mete', 'Mete. Ama arkadaşlarım yanımdayken korkmuyorum. Korkarken de cesur olunabiliyor.'],
      ['esref', 'Ayrıca sana bir şey yaptım. Taş yerine bunu dene: Mini Yıldız Lambası! Sıfır sis, yüzde yüz ışık. Pili de var.'],
      ['pus', 'Bu... bana mı? Kimse bana hediye vermemişti...'],
      ['duman', 'Komutanım, ezme de var!'],
      ['pus', 'Duman?! Sen... iyi görünüyorsun. Pofuduk olmuşsun.'],
      ['duman', 'Ezme sayesinde komutanım.'],
      ['pus', 'Tamam... Tamam! Parçayı alın. Ama... şenliğe ben de gelebilir miyim? Bir kere... Lütfen?'],
      ['goko', 'Tabii ki! Yıldız Şenliği herkesin şenliği.'],
      ['esinti', 'Uçurtmamızı hâlâ borçlusun ama!'],
      ['bora', 'Uçurtma... boşver...'],
      ['anlatici', 'Dört parça Göko\'nun avuçlarında yan yana geldi... ve tam o anda merdivenlerden ağır ayak sesleri duyuldu.'],
    ],
  },
  final: {
    title: 'Final: Büyük Yıldız Şenliği', theme: 'bahce', cast: ['melisa', 'mert', 'merve', 'pus', 'tolga', 'gece'],
    lines: [
      ['anlatici', 'O gece Avokado Bahçesi\'nde vadinin gördüğü en büyük Yıldız Şenliği yapıldı.'],
      ['mert', 'Herkese avokado ezmesi! Bir de yeni şakam var! Kont Pus şenliğe neden geldi? Çünkü...'],
      ['melisa', 'Mert. Lütfen.'],
      ['mert', '...çünkü arkadaşları onu çağırdı. Bu şaka değildi. Duygusal oldum.'],
      ['merve', 'Bütün haritalarımı topladım ve bir kitap yaptım! Adı: Dört Kahraman ve Avokado Şeklindeki Her Şey.'],
      ['tosun', 'Ben... de... gel...dim...'],
      ['eftu', 'Tosun Dede! Mağaradan buraya nasıl geldiniz?'],
      ['tosun', 'Üç... gün...dür... yü...rü...yo...rum...'],
      ['yanki', '...yürüyorum! ...rum!'],
      ['pus', 'Herkes çok gürültülü. Ve neşeli. Ve ışıklı. Bunu... sevdim. Hu-huu!'],
      ['melisa', 'Göko, terliğimi geri verecek misin?'],
      ['goko', 'Melisa... bu terlik artık bir efsane. Bizde kalsa?'],
      ['melisa', 'Peki. Ama sadece iyi işler için.'],
      ['esref', 'Bilimsel olarak bu terlik vadinin kurtarılmasında yüzde 61 oranında rol oynadı.'],
      ['mete', 'Kalan yüzde 39 da ezme.'],
      ['goko', 'Biliyor musunuz... Yıldızlara uçmak istiyordum. Ama yıldızlar buraya, bize geldi.'],
      ['eftu', 'Bu çok güzeldi Göko. Neredeyse ağlayacaktım. Hızlıca.'],
      ['anlatici', 'Ve dört yakın arkadaş, Göko, Eftu, Mete ve Eşref, yine en yüksek ağaca tırmanıp yıldızları seyretti. Bu sefer yanlarında yeni dostlarla.'],
      ['anlatici', 'SON. ...Ya da yeni bir maceranın başlangıcı?'],
    ],
  },
});

/* Akış: 3. Bölüm sonundan sonra 4. Bölüm ve final */
{
  const i = FLOW.findIndex(f => f.story === 'son3');
  FLOW.splice(i + 1, FLOW.length - i - 1,
    { shop: true }, { story: 'kule' }, { level: '4-1' }, { story: 'ara7' }, { shop: true }, { level: '4-2' }, { story: 'ara8' },
    { level: '4-3' }, { story: 'son4' }, { story: 'final' }, { end: true });
}
