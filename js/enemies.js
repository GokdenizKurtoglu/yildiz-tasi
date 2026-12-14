'use strict';
/* Yıldız Taşı: yeni düşmanlar (Oturum 4).
   h  Sisli Kirpi   : yürür; seni görünce top olup yuvarlanır. Yuvarlanırken üstüne basılmaz (Mete hariç). Duvara çarpınca sersemler.
   t  Boynuzlu Toynak: seni görünce titrer (uyarı), sonra hücum eder. Duvara toslarsa uzun süre sersemler, sersemken iki kat hasar alır.
   c  Sis Kargası   : havada süzülür; altına girersen kısa bir uyarıdan sonra çapraz pike yapar, sonra yerine döner.
   w  Sis Hayaleti  : görünür ve kaybolur. Görünmezken ona hiçbir şey değmez; Işık Feneri onu açığa çıkarır ve yavaşlatır. */

/* ---- çizimler (sağa bakar) ---- */
function kirpiSprite(f, dizzy) {
  const k = f % 2, sp = '#5a3a2a', tip = '#d8b48a', bd = '#8a5a3a', face = '#f2d0a8';
  return paint(18, 12, [
    [tip, 3, 0, 1, 2], [tip, 6, 0, 1, 1], [tip, 9, 0, 1, 2], [tip, 12, 1, 1, 1], [tip, 1, 3, 1, 1], [tip, 1, 6, 1, 1],
    [sp, 4, 1, 7, 1], [sp, 3, 2, 9, 1], [sp, 2, 3, 11, 6], [bd, 4, 4, 7, 3], [tip, 5, 3, 1, 1], [tip, 8, 3, 1, 1],
    [face, 12, 4, 4, 5], [face, 16, 6, 1, 2], [OL, 17, 6, 1, 1],
    dizzy ? [OL, 13, 5, 2, 1] : [OL, 13, 5, 1, 2], ['#ff9aae', 13, 7, 1, 1],
    ['#3b2a2a', 4 + k, 9, 2, 2], ['#3b2a2a', 10 - k, 9, 2, 2]]);
}
function kirpiBall(f) {
  const sp = '#5a3a2a', tip = '#d8b48a', bd = '#8a5a3a';
  const tips = [[[6, 0], [12, 4], [10, 11], [1, 8]], [[10, 1], [12, 9], [4, 12], [0, 3]]][f % 2];
  return paint(14, 13, [[sp, 3, 1, 8, 11], [sp, 1, 3, 12, 7], [sp, 2, 2, 10, 9],
    [bd, 4, 4, 6, 5], [tip, 5, 5, 2, 1], [tip, 7, 7, 2, 1], ...tips.map(([x, y]) => [tip, x, y, 2, 1])]);
}
function toynakSprite(f) {
  const k = f % 2, mad = f >= 2, body = '#5e5a7a', dark = '#46425f', horn = '#f4ead8';
  const hy = mad ? 1 : 0;           // hücumda baş aşağı iner
  return paint(21, 15, [
    ['#d6d0f0', 2, 4, 3, 2], ['#d6d0f0', 6, 2, 4, 1], ['#d6d0f0', 1, 7, 2, 1],
    [body, 3, 4, 12, 8], [body, 4, 3, 10, 1], ['#7d7a9e', 5, 4, 8, 1], [dark, 3, 10, 12, 2],
    [dark, 14, 5 + hy, 5, 6], [body, 15, 5 + hy, 3, 2],
    [horn, 17, 2 + hy, 1, 3], [horn, 18, 1 + hy, 2, 1], [horn, 13, 3 + hy, 1, 2],
    [mad ? '#ff5c8a' : '#ffd23f', 16, 7 + hy, 2, 1], ['#2a1b33', 19, 9 + hy, 1, 1],
    ['#3a3652', 4 + k, 12, 2, 3], ['#3a3652', 8 - k, 12, 2, 3], ['#3a3652', 12 + k, 12, 2, 3]]);
}
function kargaSprite(f) {
  const body = '#2e2a44', wing = '#4a4570', dive = f === 2;
  const w = dive ? [[wing, 4, 4, 7, 2]] : f ? [[wing, 5, 8, 6, 2], [wing, 4, 10, 3, 1]] : [[wing, 3, 0, 2, 1], [wing, 4, 1, 4, 1], [wing, 5, 2, 5, 2]];
  return paint(17, 12, [[body, 1, 5, 3, 2], [body, 4, 4, 8, 5], [body, 10, 2, 4, 4], ...w,
    ['#ffb627', 14, 4, 3, 1], ['#ff5c8a', 12, 3, 1, 1], ['#6a6494', 6, 5, 3, 1],
    dive ? null : ['#ffb627', 7, 9, 1, 2], dive ? null : ['#ffb627', 9, 9, 1, 2]]);
}
function hayaletSprite(f) {
  const c = '#e6e1fa', s = '#b8b0e0', k = f % 2;
  return paint(14, 16, [[c, 4, 1, 6, 1], [c, 2, 2, 10, 2], [c, 1, 4, 12, 8], [s, 1, 9, 12, 3],
    [c, 1, 12, 3, 2 + k], [c, 5, 12, 4, 3 - k], [c, 10, 12, 3, 2 + k],
    [OL, 4, 5, 2, 3], [OL, 8, 5, 2, 3], ['#9ef0ff', 4, 5, 1, 1], ['#9ef0ff', 8, 5, 1, 1], [OL, 6, 10, 2, 1]]);
}
SPR.kirpi = [kirpiSprite(0), kirpiSprite(1)]; SPR.kirpiDizzy = kirpiSprite(0, true); SPR.kirpiBall = [kirpiBall(0), kirpiBall(1)];
SPR.toynak = [0, 1, 2, 3].map(toynakSprite); SPR.karga = [0, 1, 2].map(kargaSprite); SPR.hayalet = [0, 1].map(hayaletSprite);
const EX_ART = {
  h: (e) => e.st === 'roll' || e.st === 'curl' ? SPR.kirpiBall[e.st === 'roll' ? (e.t >> 2) % 2 : 0] : e.stun > 0 ? SPR.kirpiDizzy : SPR.kirpi[(e.t >> 4) % 2],
  t: (e) => SPR.toynak[(e.st === 'charge' || e.st === 'aim' ? 2 : 0) + ((e.t >> (e.st === 'charge' ? 2 : 4)) % 2)],
  c: (e) => SPR.karga[e.st === 'dive' ? 2 : (e.t >> 3) % 2],
  w: (e) => SPR.hayalet[(e.t >> 4) % 2],
};
Object.assign(ENEMY_HP, { h: 2, t: 4, c: 2, w: 3 });
const NEW_FOES = new Set(Object.keys(EX_ART));

/* ---- davranışlar ---- */
function walkStep(e, L, spd) {
  e.vx = e.dir * spd + e.kx; e.vy = Math.min(e.vy + GRAV, MAXFALL);
  moveBody(e, L);
  if (e.hitWall) { e.dir *= -1; return 'wall'; }
  if (e.onGround) {
    const fx = Math.floor((e.dir > 0 ? e.x + e.w + 1 : e.x - 1) / TS), below = Math.floor((e.y + e.h + 4) / TS), mid = Math.floor((e.y + e.h - 2) / TS), t = L.tile(fx, below);
    if ((!L.solid(fx, below) && t !== '=' && t !== 'K') || L.tile(fx, mid) === '^') { e.dir *= -1; return 'edge'; }
  }
  return null;
}
const sees = (e, p, rx, ry) => !p.dead && Math.abs(p.x - e.x) < rx && Math.abs(p.y + p.h - e.y - e.h) < ry && Math.sign(p.x - e.x) === e.dir;

Enemy.prototype.cave = (function (orig) {
  return function (L, P, dx, dy) {
    if (!NEW_FOES.has(this.type) || this.stun > 0 || this.bubbled > 0) return orig.call(this, L, P, dx, dy);
    const p = P.p;
    if (this.cool > 0) this.cool--; else this.cool = 0;
    if (this.type === 'h') {                                    // Sisli Kirpi
      this.st = this.st || 'walk';
      if (this.st === 'walk') { walkStep(this, L, 0.5); if (!this.cool && sees(this, p, 110, 20)) { this.st = 'curl'; this.sT = 22; Sound.sfx('curl'); } }
      else if (this.st === 'curl') { this.vx = 0; this.vy = Math.min(this.vy + GRAV, MAXFALL); moveBody(this, L); if (--this.sT <= 0) { this.st = 'roll'; this.sT = 160; } }
      else if (this.st === 'roll') {
        const hit = walkStep(this, L, 2.7);
        if (this.t % 5 === 0) P.parts.push({ x: this.x + this.w / 2, y: this.y + this.h, vx: -this.dir * 0.6, vy: -0.4, life: 12, col: '#c9b08a', sz: 1 });
        if (hit === 'wall') { this.st = 'walk'; this.stun = 100; this.cool = 140; P.shake = Math.max(P.shake, 3); Sound.sfx('bonk'); P.burst(this.x + this.w / 2, this.y + 4, '#ffffff', 6, 1.2); }
        else if (--this.sT <= 0) { this.st = 'walk'; this.stun = 50; this.cool = 120; }
      }
    } else if (this.type === 't') {                             // Boynuzlu Toynak
      this.st = this.st || 'walk';
      if (this.st === 'walk') { walkStep(this, L, 0.35); if (!this.cool && sees(this, p, 130, 22)) { this.st = 'aim'; this.sT = 40; Sound.sfx('snort'); P.pow('!', this.x + 5, this.y - 10, '#ff5c8a'); } }
      else if (this.st === 'aim') {
        this.vx = 0; this.vy = Math.min(this.vy + GRAV, MAXFALL); moveBody(this, L);
        this.x += (this.sT >> 1) % 2 ? 0.6 : -0.6;
        if (this.sT % 6 === 0) P.parts.push({ x: this.x + (this.dir > 0 ? 2 : this.w - 2), y: this.y + this.h - 1, vx: -this.dir * 0.8, vy: -0.6, life: 14, col: '#a79fd0', sz: 2 });
        if (--this.sT <= 0) { this.st = 'charge'; this.sT = 110; Sound.sfx('charge'); }
      } else if (this.st === 'charge') {
        const hit = walkStep(this, L, 3.3);
        if (this.t % 3 === 0) P.parts.push({ x: this.x + this.w / 2, y: this.y + this.h, vx: -this.dir, vy: -0.5, life: 14, col: '#c9c3d9', sz: 2 });
        if (hit === 'wall') { this.st = 'walk'; this.stun = 130; this.cool = 150; P.shake = Math.max(P.shake, 6); Sound.sfx('bonk'); P.pow('TOS!', this.x, this.y - 8, '#ffd23f'); P.burst(this.x + this.w / 2, this.y + 4, '#ffffff', 10, 1.6); }
        else if (hit === 'edge' || --this.sT <= 0) { this.st = 'walk'; this.stun = 40; this.cool = 110; }
      }
    } else if (this.type === 'c') {                             // Sis Kargası
      this.st = this.st || 'hover';
      if (this.st === 'hover') {
        this.hT = (this.hT || 0) + 1;
        this.x = this.hx + Math.sin(this.hT * 0.025) * 28; this.y = this.hy + Math.sin(this.hT * 0.08) * 3;
        this.dir = dx > 0 ? 1 : -1;
        if (!this.cool && !p.dead && dy > 14 && dy < 130 && Math.abs(dx) < 120) { this.st = 'aim'; this.sT = 28; Sound.sfx('caw'); this.flash = 10; }
      } else if (this.st === 'aim') {
        this.y -= 0.3; if (--this.sT <= 0) {
          const tx = p.x + p.w / 2, ty = p.y + p.h / 2, ex = this.x + this.w / 2, ey = this.y + this.h / 2, d = Math.hypot(tx - ex, ty - ey) || 1;
          this.st = 'dive'; this.sT = 70; this.vx = (tx - ex) / d * 3.3; this.vy = (ty - ey) / d * 3.3; this.dir = this.vx > 0 ? 1 : -1; this.ty = ty;
        }
      } else if (this.st === 'dive') {
        this.x += this.vx; this.y += this.vy;
        if (this.t % 3 === 0) P.parts.push({ x: this.x + this.w / 2, y: this.y + 4, vx: 0, vy: 0, life: 10, col: '#6a6494', sz: 2 });
        if (--this.sT <= 0 || this.y + this.h / 2 >= this.ty + 10 || this.y > L.h * TS - 20) { this.st = 'rise'; this.ox = this.x; }
      } else if (this.st === 'rise') {
        const ax = clamp(this.hx - this.x, -1.2, 1.2), ay = clamp(this.hy - this.y, -1.5, 1.5);
        this.x += ax; this.y += ay; this.dir = ax >= 0 ? 1 : -1;
        if (Math.abs(this.hy - this.y) < 2 && Math.abs(this.hx - this.x) < 2) { this.st = 'hover'; this.cool = 140; this.hT = 0; }
      }
    } else if (this.type === 'w') {                             // Sis Hayaleti
      if (this.vis === undefined) { this.vis = 0; this.cyc = (this.x * 3) % 300; this.lit = 0; }
      this.cyc = (this.cyc + 1) % 300;
      if (this.lit > 0) this.lit--;
      const want = this.lit > 0 || this.cyc < 150 ? 1 : 0;
      this.vis += (want - this.vis) * 0.06;
      this.ghost = this.vis < 0.5;
      this.alpha = 0.1 + this.vis * 0.9;
      const spd = this.lit > 0 ? 0.15 : this.ghost ? 0.25 : 0.45;
      const home = Math.hypot(this.hx - this.x, this.hy - this.y), near = Math.abs(dx) < 150 && Math.abs(dy) < 100 && !p.dead;
      const gx = near && home < 140 ? p.x : this.hx, gy = near && home < 140 ? p.y - 2 : this.hy;
      const d = Math.hypot(gx - this.x, gy - this.y) || 1;
      if (d > 2) { this.x += (gx - this.x) / d * spd; this.y += (gy - this.y) / d * spd + Math.sin(this.t * 0.07) * 0.2; }
      this.dir = dx > 0 ? 1 : -1;
      if (this.ghost && this.cyc === 150) Sound.sfx('ghost');
    }
    if (this.y > L.h * TS + 40) this.alive = false;
    return true;
  };
})(Enemy.prototype.cave);
{
  const st = Enemy.prototype.stompable;
  Enemy.prototype.stompable = function (p) {
    if (this.type === 'h' && (this.st === 'roll' || this.st === 'curl')) return p.id === 'mete';
    if (this.type === 'w') return !this.ghost;
    return st.call(this, p);
  };
}
{
  const hitE = Play.prototype.hitEnemy;
  Play.prototype.hitEnemy = function (e, dmg, dir, wid) {
    if (e.type === 'w' && e.alive) {
      if (wid === 'fener') { e.lit = 150; e.vis = Math.max(e.vis, 0.8); e.ghost = false; dmg *= 2; }
      else if (e.ghost) return false;                      // görünmezken vuruş içinden geçer
    }
    if (e.type === 't' && e.stun > 0) dmg *= 2;
    if (e.type === 'h' && e.st === 'roll' && wid === 'terlik') { e.st = 'walk'; e.stun = 60; e.cool = 120; }
    return hitE.call(this, e, dmg, dir, wid);
  };
}

/* ---- bölümlere yerleşim [harf, sütun, satır] ---- */
{
  const PLACE = {
    '1-1': [['h', 41, 8], ['c', 70, 3], ['h', 117, 8]],
    '1-2': [['c', 62, 2]],
    '1-3': [['h', 62, 8], ['h', 93, 8]],
    '2-1': [['w', 58, 4], ['w', 97, 6]],
    '2-2': [['t', 23, 8], ['t', 48, 8], ['w', 86, 4]],
    '3-1': [['c', 29, 4], ['h', 99, 8]],
    '3-2': [['t', 44, 8], ['c', 69, 4], ['c', 103, 4], ['h', 110, 8]],
    '4-1': [['w', 38, 5], ['c', 104, 2], ['w', 110, 5]],
    '4-2': [['c', 44, 4], ['t', 59, 8], ['w', 100, 5]],
  };
  for (const id in PLACE) { const D = LEVELS[id]; D.extra = (D.extra || []).concat(PLACE[id]); }
}

/* ---- ilk karşılaşma telsizleri (bir kez) ---- */
const FOE_INTRO = {
  h: [['esref', 'Kirpi! Sis onu da sarmış, gözleri bulanık. Top olup yuvarlanınca üstüne basmayın; duvara çarpıp sersemleyince fırsat.'],
      ['mete', 'Kirpi kardeş, biz iyi insanlarız... Tamam, şu an bunu ispatlayamam.']],
  t: [['eftu', 'Şu boynuzlu şey bana bakıyor. Neden bana bakıyor?!'],
      ['esref', 'Hücumdan önce titriyor, bu bir uyarı. Kenara çekil, duvara toslasın. Sersemken iki kat hasar alır.']],
  c: [['goko', 'Tepede bir karga var. Altında durursak pike yapar.'],
      ['esref', 'Yukarı saldır: {tus:yukari} + {tus:saldir}. Ya da pikeden yana kaç, yerine dönerken vur.']],
  w: [['mete', 'Az önce orada bir şey vardı... Şimdi yok. Bu hiç komik değil.'],
      ['esref', 'Sis hayaleti. Görünmezken ona hiçbir şey değmez, ama ışıktan saklanamaz.'],
      ['goko', 'Bu sis doğal değil. Biri bunu bilerek yapıyor.']],
};
{
  const upd = Play.prototype.update;
  Play.prototype.update = function () {
    upd.call(this);
    if (this.t % 15 || this.done || this.over) return;
    const S = this.g.save, M = S.memo || (S.memo = {}), seen = M.seen || (M.seen = {}), p = this.p;
    for (const e of this.lv.enemies) if (e.alive && NEW_FOES.has(e.type) && !seen[e.type] && Math.abs(e.x - p.x) < 150 && Math.abs(e.y - p.y) < 100 && (e.type !== 'w' || !e.ghost)) {
      seen[e.type] = 1; writeSave(S); this.queue(FOE_INTRO[e.type]); break;
    }
  };
}
{
  const sf = Sound.sfx;
  Sound.sfx = function (n) {
    if (n === 'curl') { this.tone(520, 0.06, 'square', 0.04, 200); this.tone(780, 0.06, 'square', 0.03, 0, 0.05); }
    else if (n === 'snort') { this.tone(110, 0.18, 'sawtooth', 0.06, -40); this.tone(90, 0.2, 'sawtooth', 0.05, -30, 0.12); }
    else if (n === 'charge') { this.tone(70, 0.4, 'sawtooth', 0.07, 60); }
    else if (n === 'bonk') { this.tone(140, 0.12, 'square', 0.09, -90); this.tone(900, 0.05, 'square', 0.04, 0, 0.04); }
    else if (n === 'caw') { this.tone(620, 0.12, 'sawtooth', 0.05, -260); this.tone(560, 0.14, 'sawtooth', 0.04, -240, 0.16); }
    else if (n === 'ghost') { this.tone(300, 0.5, 'sine', 0.03, 120); }
    else sf.call(this, n);
  };
}
