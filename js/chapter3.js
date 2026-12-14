'use strict';
/* Yıldız Taşı: 3. Bölüm, Bulut Köprüleri.
   Gökyüzü teması, rüzgâr alanları, zıplatan bulutlar (O), yıldırım bulutu (e), rüzgâr ruhu (r),
   Baloncuk Üfleyici silahı ve Rüzgâr Kardeşler boss savaşı (E: Esinti, A: Bora). */

THEMES.bulut = {
  sky: ['#8fd0ff', '#ffe2ef'], light: 'sun', far: '#ffffff', far2: '#f4f8ff', mid: '#ffffff', mid2: '#e6eeff', trunk: '#fff',
  tree: 'none', near: '#ffffff', cloud: '#ffffff', grass: '#ffffff', grassHi: '#ffffff', grassD: '#d6e4ff',
  dirt: '#cfe0ff', dirt2: '#b4c8f0', dirtD: '#c2d6f8', pebble: '#eef4ff', stone: '#f2d38a', stone2: '#d4ad5a', stoneHi: '#fff0c0',
  fog: 0.05, dark: 0, sky3: 1,
};
SONGS.bulut = {
  bpm: 124, lead: [76, 79, 84, 79, 81, 84, 88, 84, 83, 79, 76, 79, 81, 0, 79, 0, 76, 79, 84, 86, 88, 86, 84, 81, 79, 81, 83, 84, 79, 0, 0, 0],
  bass: [48, 0, 55, 0, 53, 0, 57, 0, 52, 0, 55, 0, 50, 0, 55, 0, 48, 0, 55, 0, 53, 0, 57, 0, 55, 0, 50, 0, 48, 0, 55, 0],
};
SONGS.ruzgar = {
  bpm: 160, lead: [74, 77, 81, 77, 74, 77, 81, 84, 83, 79, 76, 79, 83, 79, 76, 72, 74, 77, 81, 77, 74, 77, 81, 86, 84, 81, 79, 76, 74, 0, 74, 0],
  bass: [38, 0, 38, 45, 38, 0, 38, 45, 43, 0, 43, 47, 40, 0, 40, 47, 38, 0, 38, 45, 38, 0, 38, 45, 36, 0, 40, 0, 38, 38, 38, 0],
};

/* ---- gökyüzü arka planı ---- */
function makeSkyBG(th) {
  const T = THEMES[th], W = 320, H = 180, base = makeBG('bahce');
  const sky = mk(W, H), g0 = sky.getContext('2d'), a = hexRGB(T.sky[0]), b = hexRGB(T.sky[1]);
  for (let y = 0; y < H; y += 5) { const k = y / H; g0.fillStyle = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`; g0.fillRect(0, y, W, 5); }
  circ(g0, 60, 34, 14, '#fff6c0'); g0.globalAlpha = 0.25; circ(g0, 60, 34, 26, '#fff6c0'); g0.globalAlpha = 1;
  ['#ff8fae', '#ffb627', '#ffe066', '#8ee06a', '#6fd3ff', '#a678ff'].forEach((c, i) => {   // gökkuşağı
    g0.strokeStyle = c; g0.globalAlpha = 0.35; g0.lineWidth = 3; g0.beginPath(); g0.arc(230, 150, 100 - i * 3, Math.PI * 1.05, Math.PI * 1.95); g0.stroke();
  });
  g0.globalAlpha = 1;
  const far = mk(W, H), g1 = far.getContext('2d');
  for (let i = 0; i < 10; i++) for (const dx of [0, -W, W]) {
    const x = i * 34 + dx, y = H - 30 - (i * 17) % 40, r = 16 + (i * 7) % 12;
    circ(g1, x, y, r, '#f4f8ff'); circ(g1, x + r, y + 6, r - 4, '#f4f8ff'); g1.fillStyle = '#f4f8ff'; g1.fillRect(x - r, y + 4, r * 3, H);
    circ(g1, x - 3, y - 3, r - 6, '#ffffff');
  }
  const mid = mk(W, H), g2 = mid.getContext('2d');
  for (let i = 0; i < 5; i++) for (const dx of [0, -W, W]) {          // uzak uçan adacıklar
    const x = i * 66 + 20 + dx, y = 70 + (i * 23) % 50;
    g2.fillStyle = '#e6eeff'; g2.fillRect(x - 14, y, 28, 5); circ(g2, x, y, 9, '#ffffff'); circ(g2, x + 10, y + 2, 7, '#ffffff');
    g2.fillStyle = '#d4ad5a'; g2.fillRect(x - 3, y - 14, 6, 10); g2.fillStyle = '#f2d38a'; g2.fillRect(x - 3, y - 14, 3, 10);
  }
  return { sky, clouds: base.clouds, far, mid, near: mk(W, H) };
}
function cloudPuff(w, h, col = '#ffffff', shade = '#d6e4ff') {
  const c = mk(w, h), g = c.getContext('2d');
  g.fillStyle = shade; g.fillRect(1, h - 3, w - 2, 2);
  g.fillStyle = col; g.fillRect(2, 2, w - 4, h - 4); g.fillRect(0, 3, w, h - 6); g.fillRect(4, 0, w - 8, h - 2);
  g.fillStyle = shade; g.fillRect(2, h - 3, w - 4, 1);
  return outline(c, '#9fb4e0');
}
themeArt = (function (orig) {
  return function (th) {
    if (!SPR.tiles[th] && THEMES[th].sky3) {
      const t = makeTiles(th);
      t.K = cloudPuff(16, 8); t.mover = cloudPuff(48, 10);
      const o = mk(16, 16), g = o.getContext('2d');
      g.drawImage(cloudPuff(16, 16, '#ffd0e8', '#f0a8c8'), 0, 0);
      g.fillStyle = OL; g.fillRect(5, 6, 1, 2); g.fillRect(10, 6, 1, 2); g.fillStyle = '#ff8fae'; g.fillRect(4, 9, 1, 1); g.fillRect(11, 9, 1, 1);
      g.fillStyle = MOUTH; g.fillRect(7, 9, 2, 1);
      t.O = o;
      SPR.tiles[th] = t; SPR.bg[th] = makeSkyBG(th);
    }
    return orig(th);
  };
})(themeArt);

/* ---- yeni çizimler ---- */
function stormSprite(f) {         // yıldırım bulutu: f1 yükleniyor
  const c = f ? '#8a86b0' : '#7a7a9a', d = '#5a5a7a';
  return paint(22, 15, [[c, 3, 4, 16, 8], [c, 1, 6, 20, 5], [c, 5, 2, 6, 4], [c, 11, 1, 7, 5], [d, 2, 10, 18, 1],
    ['#fff', 6, 6, 3, 2], ['#fff', 13, 6, 3, 2], [OL, 7, 6, 2, 2], [OL, 14, 6, 2, 2], [OL, 6, 5, 3, 1], [OL, 13, 5, 3, 1], [OL, 9, 9, 4, 1],
    f ? ['#ffe066', 4, 12, 2, 2] : null, f ? ['#ffe066', 15, 12, 2, 2] : null, f ? ['#ffe066', 10, 0, 2, 1] : null]);
}
function gustSprite(f) {          // rüzgâr ruhu
  const c = '#d9f6ff', s = '#9fd9ff';
  return paint(18, 14, [[s, 0, 6 + f, 4, 2], [s, 14, 4 - f, 4, 2], [c, 3, 3, 12, 8], [c, 5, 1, 8, 12], ['#fff', 6, 3, 3, 1],
    [OL, 6, 5, 1, 2], [OL, 11, 5, 1, 2], [OL, 8, 9, 2, 1], [BLUSH, 5, 8, 1, 1], [BLUSH, 12, 8, 1, 1]]);
}
function esintiSprite(f) {        // Esinti: küçük, hızlı, şımarık rüzgâr kardeş
  const c = '#9ff0e0', s = '#5fd0c0', blow = f === 1, hurt = f === 2;
  return paint(24, 20, [[s, 0, 12, 6, 3], [s, 2, 15, 5, 2], [c, 5, 4, 14, 12], [c, 7, 2, 10, 16], [c, 17, 6, 4, 6], ['#e6fffa', 8, 4, 4, 2],
    ['#ff8fae', 9, 0, 6, 3], ['#ffd23f', 11, 0, 2, 1],
    hurt ? [OL, 9, 8, 3, 1] : [OL, 10, 7, 2, 3], hurt ? [OL, 14, 8, 3, 1] : [OL, 15, 7, 2, 3], hurt ? null : ['#fff', 10, 7, 1, 1], hurt ? null : ['#fff', 15, 7, 1, 1],
    [BLUSH, 8, 11, 2, 1], [BLUSH, 16, 11, 2, 1], blow ? [OL, 12, 12, 3, 3] : [OL, 11, 12, 4, 1]]);
}
function boraSprite(f) {          // Bora: koca, ağır, yanakları şişkin rüzgâr kardeş
  const c = '#b9c6e6', s = '#8a9ac0', blow = f === 1, hurt = f === 2;
  return paint(40, 34, [[c, 6, 8, 28, 20], [c, 3, 12, 34, 13], [c, 9, 4, 10, 6], [c, 19, 3, 12, 7], [s, 4, 26, 32, 2], ['#e6eeff', 10, 5, 5, 2],
    ['#5a6a9a', 12, 0, 16, 4], ['#7a8ac0', 14, 0, 5, 1],
    hurt ? [OL, 12, 13, 5, 1] : [OL, 13, 12, 4, 4], hurt ? [OL, 23, 13, 5, 1] : [OL, 23, 12, 4, 4], hurt ? null : ['#fff', 13, 12, 2, 2], hurt ? null : ['#fff', 23, 12, 2, 2],
    [OL, 11, 10, 6, 1], [OL, 23, 10, 6, 1],
    blow ? [c, 0, 16, 6, 8] : null, blow ? [c, 34, 16, 6, 8] : null, blow ? ['#ffb3c6', 8, 18, 5, 4] : [BLUSH, 9, 19, 3, 2], blow ? ['#ffb3c6', 27, 18, 5, 4] : [BLUSH, 28, 19, 3, 2],
    blow ? [OL, 18, 19, 4, 4] : [OL, 17, 21, 6, 1]]);
}
Object.assign(SPR, { storm: [stormSprite(0), stormSprite(1)], gust: [gustSprite(0), gustSprite(1)], esinti: [0, 1, 2].map(esintiSprite), bora: [0, 1, 2].map(boraSprite) });
SPR.npc.esinti = [esintiSprite(0), esintiSprite(1)];
SPR.npc.bora = [boraSprite(0), boraSprite(1)];
WSPR.balon = paint(17, 12, [['#ff8fae', 1, 4, 9, 5], ['#ffb3c6', 2, 4, 3, 1], ['#6fd3ff', 9, 3, 3, 7], ['#ffd23f', 4, 8, 3, 3], ['#d9f6ff', 12, 1, 4, 4], ['#fff', 13, 1, 1, 1]]);
WEAPONS.push({ id: 'balon', name: 'Baloncuk', color: '#9fe8ff', type: 'bubble', dmg: 1, cd: 18, cost: 1, max: 4, regen: 0.02,
  desc: 'Düşmanı baloncuğa hapseder, baloncuk havaya uçar. Dokununca POP!', words: ['BLOP!', 'BLUP!'] });
Object.assign(SPEAKERS, { esinti: { name: 'Esinti', color: '#9ff0e0' }, bora: { name: 'Bora', color: '#b9c6e6' } });
ENEMY_HP.e = 3; ENEMY_HP.r = 2;

/* ---- gökyüzü düşmanları ve baloncuk ---- */
Enemy.prototype.cave = (function (orig) {
  return function (L, P, dx, dy) {
    if (this.bubbled > 0) {
      this.bubbled--; this.y -= 0.4; this.x += Math.sin(this.t * 0.1) * 0.3;
      if (this.bubbled === 0) { this.vy = 0; P.burst(this.x + 6, this.y + 6, '#d9f6ff', 10, 1.4); Sound.sfx('pop'); }
      if (this.y < -30) { this.alive = false; this.dying = 0; }
      return true;
    }
    if (this.type === 'e') {
      this.x = this.hx + Math.sin(this.t * 0.013) * 28; this.y = this.hy + Math.sin(this.t * 0.04) * 3;
      if (this.zap > 0) {
        this.zap--;
        const box = { x: this.x + 3, y: this.y + this.h, w: 8, h: this.boltH || 120 };
        if (!P.p.dead && overlap(P.p, box)) P.p.hurt(P);
      } else if (this.charge > 0) {
        if (--this.charge === 0) {
          this.zap = 22; Sound.sfx('zap'); P.shake = 3;
          let ty = Math.floor((this.y + this.h) / TS); while (ty < L.h && !L.solid(Math.floor((this.x + 7) / TS), ty)) ty++;
          this.boltH = ty * TS - (this.y + this.h);
        }
      } else if (this.t % 160 === 0 && Math.abs(dx) < 130) { this.charge = 45; Sound.sfx('charge'); }
      return true;
    }
    if (this.type === 'r') {
      this.x = this.hx + Math.sin(this.t * 0.02) * 52; this.y = this.hy + Math.sin(this.t * 0.05) * 10;
      this.dir = dx > 0 ? 1 : -1;
      this.blow = Math.abs(dx) < 120 && Math.abs(dy) < 44 && (this.t % 220) < 90 && !P.p.dead;
      if (this.blow) {
        P.windShift(P.p, this.dir * 0.9);
        if (this.t % 3 === 0) P.parts.push({ x: this.x + 6 + this.dir * 8, y: this.y + 4 + Math.random() * 8, vx: this.dir * 2.5, vy: 0, life: 22, col: '#ffffff', sz: 1 });
        if (this.t % 30 === 0) Sound.sfx('wind');
      }
      return true;
    }
    return orig.call(this, L, P, dx, dy);
  };
})(Enemy.prototype.cave);

/* ---- Rüzgâr Kardeşler ---- */
const WIND_LINES = {
  start: [['esinti', 'Hey hey hey! Bunlar Kont Pus\'un bahsettiği çocuklar mı? Ben daha büyüklerini beklerdim!'],
          ['bora', 'Esinti... sus. Ben... konuşacağım.'], ['esinti', 'Hep sen konuşuyorsun! Bu sefer ben!'],
          ['bora', 'ÜFF!'], ['eftu', 'Kendi aralarında kavga ediyorlar. Belki biz gidip başka bir gün gelsek?']],
  esintiDash: [['esinti', 'Yakala beni, yakalayabilirsen! Yakalayamazsın!'], ['esinti', 'Vınnn! Ben rüzgârın en hızlısıyım! Eftu\'dan bile!'], ['eftu', 'O kadar da değil!']],
  boraBlow: [['bora', 'ÜÜÜÜFFF!'], ['bora', 'Uçun... küçük... yapraklar...'], ['mete', 'Rüzgâr çok güçlü! Ama ben daha ağırım! Avokado sayesinde!']],
  esintiDown: [['esinti', 'Aaaa! Abi! Bana vurdular!'], ['bora', 'ESİNTİ! Şimdi... gerçekten... kızdım!']],
  boraDown: [['bora', 'Ben... yoruldum... uyuyacağım...'], ['esinti', 'Abi uyuma! Şimdi tek başıma mı kaldım?!']],
  win: [['esinti', 'Tamam tamam! Pes ettik! Parça sizin!'], ['bora', 'Zaten... sıkılmıştık...']],
};
class WindBoss {
  constructor(P, x, y, kind) {
    this.boss = true; this.kind = kind; this.type = kind === 'esinti' ? 'E' : 'A';
    const big = kind === 'bora';
    this.w = big ? 30 : 18; this.h = big ? 26 : 16; this.x = x; this.y = y - (big ? 40 : 20); this.hx = this.x; this.hy = this.y;
    this.maxhp = big ? 30 : 22; this.hp = this.maxhp; this.alive = true; this.dying = 0; this.t = (x * 3) % 50;
    this.state = 'wait'; this.st = 0; this.flash = 0; this.iframe = 0; this.dir = -1; this.face = 0; this.rage = 1; this.next = big ? 140 : 90;
  }
  update(L, P) {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (this.iframe > 0) this.iframe--;
    if (this.state === 'wait' || this.state === 'dead') return;
    const p = P.p, dx = p.x + p.w / 2 - (this.x + this.w / 2), dy = p.y - this.y, A = P.windArena;
    if (this.state === 'defeat') {
      this.st++; this.face = 2; this.y += 0.6;
      if (this.st % 6 === 0) P.burst(this.x + Math.random() * this.w, this.y + Math.random() * this.h, '#ffffff', 6, 1.6);
      if (this.st > 90) { this.state = 'dead'; this.alive = false; this.dying = 0; P.checkWindWin(); }
      return;
    }
    this.dir = dx > 0 ? 1 : -1; this.face = 0;
    if (this.kind === 'esinti') {
      if (this.state === 'fly') {
        this.x = clamp(this.hx + Math.sin(this.t * 0.03 * this.rage) * 90, A.x0 + 4, A.x1 - this.w - 4);
        this.y = this.hy + Math.sin(this.t * 0.06 * this.rage) * 26;
        if (--this.next <= 0) { this.state = 'aim'; this.st = 0; if (Math.random() < 0.5) P.chatter([WIND_LINES.esintiDash[(Math.random() * 3) | 0]]); }
      } else if (this.state === 'aim') {
        this.st++; this.flash = this.st % 8 < 4 ? 2 : 0; this.y += (p.y - 2 - this.y) * 0.08;
        if (this.st > 34) { this.state = 'dash'; this.st = 0; this.vx = this.dir * 4.4 * this.rage; Sound.sfx('dash'); }
      } else if (this.state === 'dash') {
        this.st++; this.x += this.vx; this.face = 1;
        if (this.st % 2 === 0) P.parts.push({ x: this.x + this.w / 2, y: this.y + this.h / 2, vx: -this.vx * 0.2, vy: 0, life: 16, col: '#9ff0e0', sz: 2 });
        if (this.x < A.x0 + 4 || this.x + this.w > A.x1 - 4) { this.x = clamp(this.x, A.x0 + 4, A.x1 - this.w - 4); this.state = 'fly'; this.hx = this.x; this.next = (110 + Math.random() * 60) / this.rage; }
      }
    } else {
      this.x += ((this.dir > 0 ? A.x0 + 30 : A.x1 - 60) - this.x) * 0.01;
      this.y = this.hy + Math.sin(this.t * 0.04) * 8;
      if (this.state === 'float' && --this.next <= 0) { this.state = 'blow'; this.st = 0; P.chatter([WIND_LINES.boraBlow[(Math.random() * 3) | 0]]); }
      else if (this.state === 'blow') {
        this.st++; this.face = 1;
        if (!p.dead) P.windShift(p, this.dir * 1.05 * this.rage);
        if (this.st % 3 === 0) P.parts.push({ x: this.x + this.w / 2 + this.dir * 18, y: this.y + 8 + Math.random() * 14, vx: this.dir * 3, vy: 0, life: 40, col: '#ffffff', sz: 1 });
        if (this.st % 30 === 0) Sound.sfx('wind');
        if (this.st === 60 || this.st === 100) for (const k of [-1, 1]) P.shots.push({ x: this.x + this.w / 2 - 4, y: this.y + 6, w: 8, h: 8, vx: this.dir * 1.8 + k * 0.6, vy: -2.6, t: 180 });
        if (this.st > 130) { this.state = 'float'; this.next = (170 + Math.random() * 80) / this.rage; }
      }
    }
  }
  touch(P, p) {
    if (this.state === 'wait' || this.state === 'defeat' || this.state === 'dead') return;
    if (p.dash || p.pound) { this.onHit(P, 2, p.face, 'terlik'); p.bounce(5); return; }
    if (p.vy > 0 && p.y + p.h - p.vy <= this.y + 8) { this.onHit(P, 2, p.face, 'stomp'); p.bounce(Input.held('jump') ? 7 : 5.5); return; }
    p.hurt(P);
  }
  onHit(P, dmg, dir, wid) {
    if (!this.alive || this.iframe > 0 || ['wait', 'defeat', 'dead'].includes(this.state)) return false;
    this.hp -= dmg; this.flash = 8; this.iframe = wid === 'su' ? 4 : 12;
    const W = WEAPONS.find(w => w.id === wid);
    P.pow(wid === 'stomp' ? 'PUF!' : W ? W.words[(Math.random() * W.words.length) | 0] : 'PAT!', this.x + this.w / 2, this.y - 4, W ? W.color : '#fff');
    Sound.sfx('hit'); P.burst(this.x + this.w / 2, this.y + this.h / 2, '#ffffff', 8, 1.8); P.hitStop = 3;
    if (this.hp <= 0) {
      this.hp = 0; this.state = 'defeat'; this.st = 0; Sound.sfx('boss');
      P.queue(this.kind === 'esinti' ? WIND_LINES.esintiDown : WIND_LINES.boraDown);
      for (const o of P.windBosses) if (o !== this && o.alive) o.rage = 1.45;
    }
    return true;
  }
  draw(P, g, cx, cy) {
    if (this.state === 'dead') return;
    const img = SPR[this.kind][this.face], x = this.x + this.w / 2 - img.width / 2 - cx, y = this.y + this.h - img.height + 2 - cy;
    blit(g, img, x, y, this.dir < 0);
    if (this.flash > 0 && (this.flash >> 1) % 2) blit(g, flashOf(img), x, y, this.dir < 0);
  }
}

/* ---- Play'e gökyüzü desteği ---- */
{
  const initP = Play.prototype.initPuzzles, updP = Play.prototype.updatePuzzles, drawP = Play.prototype.drawPuzzles, uiP = Play.prototype.drawPuzzleUI, respP = Play.prototype.onRespawn;
  Object.assign(Play.prototype, {
    windShift(b, dx) {
      const L = this.lv; b.x += dx;
      const dir = dx > 0 ? 1 : -1, tx = Math.floor((dir > 0 ? b.x + b.w - 0.01 : b.x) / TS);
      for (let ty = Math.floor(b.y / TS); ty <= Math.floor((b.y + b.h - 0.01) / TS); ty++) if (L.solid(tx, ty)) { b.x = dir > 0 ? tx * TS - b.w : (tx + 1) * TS; break; }
    },
    initPuzzles() {
      initP.call(this);
      const L = this.lv;
      this.winds = (L.D.winds || []).map(([x0, x1, y0, y1, fx, fy]) => ({ x: x0 * TS, y: y0 * TS, w: (x1 - x0 + 1) * TS, h: (y1 - y0 + 1) * TS, fx, fy }));
      this.windBosses = [];
      for (const b of L.windBossAt || []) { const o = new WindBoss(this, b.x, b.y, b.k === 'E' ? 'esinti' : 'bora'); this.windBosses.push(o); L.enemies.push(o); }
      if (this.windBosses.length) { const lc = L.D.lockCol; this.windArena = { lock: lc, x0: (lc + 1) * TS, x1: (lc + (L.D.arenaW || 24)) * TS }; }
    },
    checkWindWin() {
      if (this.windBosses.some(b => b.alive)) return;
      const A = this.windArena, L = this.lv;
      L.goal = { type: 'shard', x: Math.round((A.x0 + A.x1) / 2 / TS) * TS, y: 8 * TS, w: 16, h: 16 };
      this.setLock(false); this.queue(WIND_LINES.win); Music.play('bulut'); this.shake = 10;
      L.npcs.push({ x: A.x0 + 40, y: 8 * TS, id: 'esinti', fly: true }, { x: A.x1 - 60, y: 8 * TS, id: 'bora', fly: true });
    },
    setLock(closed) {
      const L = this.lv, c = this.windArena.lock;
      for (let y = 0; y < L.h; y++) if (L.grid[y][c] === ':' || L.grid[y][c] === '|') L.grid[y][c] = closed ? '|' : ':';
      Sound.sfx('gate');
    },
    updatePuzzles() {
      updP.call(this);
      const p = this.p, L = this.lv;
      if (!p.dead) for (const w of this.winds) if (overlap(p, w)) {
        if (w.fx) this.windShift(p, w.fx);
        if (w.fy) { p.vy = Math.max(-3.4, p.vy - w.fy); p.onGround = false; p.bounced = true; }
      }
      if (this.t % 4 === 0) for (const w of this.winds) {
        const cxw = this.cam.x;
        if (w.x + w.w < cxw || w.x > cxw + VW) continue;
        this.parts.push({ x: w.x + Math.random() * w.w, y: w.y + Math.random() * w.h, vx: (w.fx || 0) * 3, vy: -(w.fy || 0) * 6, life: 24, col: 'rgba(255,255,255,0.8)', sz: 1 });
      }
      if (p.onGround && !p.dead) {
        const ty = Math.floor((p.y + p.h + 1) / TS);
        for (let tx = Math.floor(p.x / TS); tx <= Math.floor((p.x + p.w - 0.01) / TS); tx++) if (L.tile(tx, ty) === 'O') {
          p.bounce(Input.held('jump') ? 8.4 : 7.2); p.sq = 1.35; Sound.sfx('boing'); this.burst(p.x + 5, p.y + p.h, '#ffd0e8', 8, 1.2);
          this.bumps.set(tx + ',' + ty, 8); break;
        }
      }
      if (this.windArena && this.windBosses.some(b => b.state === 'wait') && p.x > this.windArena.x0 + 24 && !p.dead) {
        for (const b of this.windBosses) { b.state = b.kind === 'esinti' ? 'fly' : 'float'; }
        this.setLock(true); Music.play('ruzgar'); Sound.sfx('boss'); this.queue(WIND_LINES.start); this.shake = 6;
      }
    },
    onRespawn() {
      respP.call(this);
      if (this.windArena && this.windBosses.some(b => b.alive && b.state !== 'wait')) {
        for (const b of this.windBosses) if (b.alive) { b.state = 'wait'; b.x = b.hx; b.y = b.hy; }
        this.setLock(false); Music.play(this.lv.theme);
        this.queue([['esinti', 'Hah! Kaçtılar! Abi, kaçtılar!'], ['bora', 'Geri... gelirler...']]);
      }
    },
    drawPuzzles(g, cx, cy) {
      drawP.call(this, g, cx, cy);
      for (const e of this.lv.enemies) if (e.type === 'e' && e.alive && (e.zap > 0 || e.charge > 0)) {
        const x = Math.round(e.x + 7 - cx), y0 = Math.round(e.y + e.h - cy);
        if (e.charge > 0) { g.fillStyle = `rgba(255,224,102,${0.2 + (e.charge % 8 < 4 ? 0.3 : 0)})`; g.fillRect(x - 2, y0, 4, 120); continue; }
        g.strokeStyle = '#fff6b0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0);
        for (let y = 8; y < (e.boltH || 120); y += 8) g.lineTo(x + (((y / 8) % 2) ? 4 : -4), y0 + y);
        g.stroke(); g.strokeStyle = '#ffe066'; g.lineWidth = 1; g.stroke();
      }
    },
    drawPuzzleUI(c) {
      uiP.call(this, c);
      const active = (this.windBosses || []).filter(b => b.state !== 'wait' && b.state !== 'dead');
      if (!active.length) return;
      panel(c, 150, 74, 340, 26 + this.windBosses.length * 18, 'rgba(29,22,56,0.85)', '#9ff0e0');
      this.windBosses.forEach((b, i) => {
        const y = 92 + i * 18;
        text(c, SPEAKERS[b.kind].name, 166, y, 13, SPEAKERS[b.kind].color, 'left', 700);
        c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(230, y - 9, 244, 8);
        c.fillStyle = b.kind === 'esinti' ? '#9ff0e0' : '#b9c6e6'; c.fillRect(230, y - 9, 244 * b.hp / b.maxhp, 8);
      });
    },
  });
}
