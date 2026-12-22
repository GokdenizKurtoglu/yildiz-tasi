'use strict';
/* Yıldız Taşı: motor. Girdi, ses ve müzik, fizik, bölüm, oyuncu ve düşmanlar. */
const TS = 16, VW = 320, VH = 180, GRAV = 0.3, MAXFALL = 6.5;

/* ---------------- Girdi ---------------- */
/* Tuş haritası: tek kaynak burası (js/kontrol.js bunu artık yeniden yazmaz). Bir tuş birden çok eylem basar:
   eski oyun (arşiv) left/right/up/down/jump/attack/skill/swap okur; Fısıltı Ormanı vur/kac/arac1/arac2/efsun/harita okur.
   Yeni düzen: Z zıpla · X vur · C (ya da Shift) kaç · V karşıla · A/S araçlar · Q efsun · Tab harita · ↑ incele · Esc menü.
   Dünyada A ve S araç tuşudur (yürüme/aşağı sayılmaz; js/dunya/dunya.js > girdiOku). Alternatif: J vur · K zıpla · L kaç · H karşıla · U/I araçlar · O efsun.
   Eski oyunun iki düzeni (js/kontrol.js): A) oklar + Z X C V, B) WASD + J K L U. 1-5 diyalog seçimi js/dialog.js'te eklenir. */
const KEYMAP = {
  ArrowLeft: ['left'], ArrowRight: ['right'], ArrowUp: ['up'], ArrowDown: ['down'],
  KeyZ: ['jump', 'ok'], KeyX: ['attack', 'vur'], KeyC: ['skill', 'kac'], KeyV: ['swap', 'karsila'],
  KeyA: ['left', 'arac1'], KeyD: ['right'], KeyW: ['up'], KeyS: ['down', 'arac2'],
  KeyK: ['jump', 'ok'], KeyJ: ['attack', 'vur'], KeyL: ['skill', 'kac'], KeyU: ['swap', 'arac1'], KeyI: ['swap', 'arac2'], KeyO: ['efsun'], KeyH: ['karsila'],
  KeyQ: ['swap', 'efsun'], ShiftLeft: ['kac'], ShiftRight: ['kac'],
  Space: ['jump', 'ok'], Enter: ['ok'], NumpadEnter: ['ok'], Tab: ['swap', 'harita'],
  KeyP: ['pause'], Escape: ['pause', 'back'], Backspace: ['back'], KeyM: ['mute'],
};
const Input = {
  down: new Map(), hit: new Set(), codes: new Set(), click: null,
  press(a) { const n = this.down.get(a) || 0; if (!n) this.hit.add(a); this.down.set(a, n + 1); },
  release(a) { const n = (this.down.get(a) || 0) - 1; if (n <= 0) this.down.delete(a); else this.down.set(a, n); },
  held(a) { return this.down.has(a); },
  tap(...as) { return as.some(a => this.hit.has(a)); },
  endFrame() { this.hit.clear(); this.click = null; },
  clear() { this.down.clear(); this.hit.clear(); this.codes.clear(); },
};
addEventListener('keydown', e => {
  const acts = KEYMAP[e.code];
  if (!acts) return;
  e.preventDefault(); Sound.unlock();
  if (Input.codes.has(e.code)) return;
  Input.codes.add(e.code); acts.forEach(a => Input.press(a));
});
addEventListener('keyup', e => {
  const acts = KEYMAP[e.code];
  if (!acts || !Input.codes.has(e.code)) return;
  Input.codes.delete(e.code); acts.forEach(a => Input.release(a));
});
addEventListener('blur', () => Input.clear());

function bindTouch(root) {
  for (const b of root.querySelectorAll('button[data-a]')) {
    const acts = { jump: ['jump', 'ok'], aimup: ['up', 'attack'] }[b.dataset.a] || [b.dataset.a];
    let held = false;
    const up = () => { if (held) { held = false; b.classList.remove('on'); acts.forEach(a => Input.release(a)); } };
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); Sound.unlock();
      try { b.setPointerCapture(e.pointerId); } catch (_) { }
      if (!held) { held = true; b.classList.add('on'); acts.forEach(a => Input.press(a)); }
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
}

/* ---------------- Ses efektleri ---------------- */
const Sound = {
  ctx: null, muted: false,
  unlock() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; } }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { });
  },
  at(f, t, d, type = 'square', vol = 0.06, slide = 0) {
    const c = this.ctx;
    if (!c || this.muted || c.state !== 'running') return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.03);
  },
  tone(f, d, type, vol, slide = 0, delay = 0) { if (this.ctx) this.at(f, this.ctx.currentTime + delay, d, type, vol, slide); },
  seq(notes, step, type = 'square', vol = 0.05) { notes.forEach((f, i) => f && this.tone(f, step * 1.4, type, vol, 0, i * step)); },
  sfx(n) {
    switch (n) {
      case 'jump': this.tone(380, 0.13, 'square', 0.04, 320); break;
      case 'jump2': this.tone(560, 0.14, 'square', 0.04, 500); break;
      case 'avo': this.seq([880, 1175], 0.05, 'square', 0.04); break;
      case 'big': this.seq([523, 659, 784, 1047, 784, 1047], 0.07, 'triangle', 0.08); break;
      case 'stomp': this.tone(260, 0.14, 'triangle', 0.12, -160); break;
      case 'combo': this.seq([784, 988, 1319], 0.05, 'square', 0.04); break;
      case 'hurt': this.tone(320, 0.28, 'sawtooth', 0.05, -220); break;
      case 'shield': this.seq([1319, 988, 659], 0.06, 'triangle', 0.08); break;
      case 'dash': this.tone(160, 0.18, 'sawtooth', 0.035, 520); break;
      case 'pound': this.tone(110, 0.3, 'triangle', 0.16, -60); break;
      case 'break': this.tone(90, 0.22, 'square', 0.07, -40); break;
      case 'box': this.seq([523, 784, 1047], 0.05, 'square', 0.045); break;
      case 'bump': this.tone(180, 0.08, 'square', 0.05, -60); break;
      case 'secret': this.seq([659, 831, 988, 1319], 0.07, 'triangle', 0.07); break;
      case 'crumble': this.tone(140, 0.25, 'sawtooth', 0.03, -80); break;
      case 'shoot': this.tone(760, 0.09, 'triangle', 0.06, -380); break;
      case 'fog': this.tone(220, 0.2, 'sine', 0.06, -90); break;
      case 'spring': this.tone(260, 0.32, 'square', 0.04, 760); break;
      case 'lantern': this.seq([523, 659, 784], 0.08, 'triangle', 0.07); break;
      case 'heart': this.seq([659, 880, 1047], 0.07, 'triangle', 0.07); break;
      case 'select': this.tone(660, 0.06, 'square', 0.035); break;
      case 'ok': this.seq([523, 784], 0.07); break;
      case 'buy': this.seq([784, 988, 1175, 1568], 0.06, 'square', 0.045); break;
      case 'nope': this.seq([220, 196], 0.1, 'square', 0.04); break;
      case 'talk': this.tone(480 + Math.random() * 140, 0.03, 'square', 0.018); break;
      case 'shard': this.seq([523, 659, 784, 1047, 1319, 1568], 0.1, 'triangle', 0.08); break;
      case 'win': this.seq([392, 523, 659, 784, 0, 659, 784], 0.11); break;
      case 'die': this.seq([392, 330, 262, 196], 0.13, 'triangle', 0.08); break;
      case 'swing': this.tone(900, 0.07, 'sawtooth', 0.025, -600); break;
      case 'hit': this.tone(180, 0.09, 'square', 0.08, -90); this.tone(90, 0.06, 'triangle', 0.1); break;
      case 'water': this.tone(1400 + Math.random() * 300, 0.04, 'sine', 0.025, -800); break;
      case 'splash': this.tone(600, 0.06, 'sine', 0.04, -300); break;
      case 'whoosh': this.tone(300, 0.08, 'triangle', 0.02, 200); break;
      case 'beam': this.tone(1200, 0.1, 'sine', 0.015, 60); break;
      case 'swap': this.seq([660, 880], 0.04, 'square', 0.035); break;
      case 'radio': this.seq([1568, 0, 1568], 0.03, 'square', 0.012); break;
      case 'tin': this.seq([1760, 1320], 0.05, 'triangle', 0.06); break;
      case 'weapon': this.seq([523, 659, 784, 1047, 784, 1047, 1319], 0.08, 'square', 0.05); break;
      case 'click': this.tone(1000, 0.04, 'square', 0.05); break;
      case 'gate': this.tone(120, 0.3, 'sawtooth', 0.04, 40); break;
      case 'tick': this.tone(1800, 0.02, 'square', 0.02); break;
      case 'boss': this.seq([110, 0, 110, 0, 98, 0, 87], 0.12, 'sawtooth', 0.06); break;
      case 'bubble': this.tone(500, 0.12, 'sine', 0.05, 400); break;
      case 'pop': this.tone(900, 0.06, 'square', 0.05, -500); break;
      case 'zap': this.tone(1800, 0.2, 'sawtooth', 0.05, -1500); this.tone(60, 0.3, 'square', 0.06); break;
      case 'charge': this.tone(200, 0.6, 'sine', 0.03, 600); break;
      case 'wind': this.tone(140 + Math.random() * 60, 0.4, 'triangle', 0.02, 80); break;
      case 'boing': this.tone(220, 0.25, 'sine', 0.08, 500); break;
    }
  },
};

/* ---------------- Müzik: küçük bir çiptün çalar ---------------- */
const SONGS = {
  menu: { bpm: 118, lead: [72, 76, 79, 76, 77, 81, 79, 0, 76, 79, 84, 83, 81, 79, 76, 0, 74, 77, 81, 77, 76, 79, 83, 79, 77, 76, 74, 71, 72, 0, 0, 0],
    bass: [48, 0, 55, 0, 53, 0, 60, 0, 48, 0, 55, 0, 57, 0, 52, 0, 50, 0, 57, 0, 55, 0, 59, 0, 53, 0, 55, 0, 48, 0, 0, 0] },
  hikaye: { bpm: 92, lead: [77, 0, 81, 0, 84, 0, 81, 0, 82, 0, 79, 0, 77, 0, 0, 0, 76, 0, 79, 0, 82, 0, 79, 0, 77, 0, 74, 0, 77, 0, 0, 0],
    bass: [41, 0, 48, 0, 46, 0, 50, 0, 43, 0, 48, 0, 41, 0, 48, 0, 36, 0, 43, 0, 46, 0, 43, 0, 41, 0, 36, 0, 41, 0, 0, 0] },
  bahce: { bpm: 132, lead: [79, 0, 83, 86, 84, 83, 81, 79, 76, 79, 81, 0, 79, 76, 74, 0, 79, 0, 83, 86, 88, 86, 84, 83, 81, 83, 79, 76, 79, 0, 0, 0],
    bass: [43, 0, 50, 0, 48, 0, 55, 0, 45, 0, 52, 0, 50, 0, 54, 0, 43, 0, 50, 0, 48, 0, 55, 0, 50, 0, 54, 0, 43, 0, 50, 0] },
  orman: { bpm: 126, lead: [74, 77, 81, 77, 79, 77, 76, 74, 72, 76, 79, 76, 77, 76, 74, 72, 74, 77, 81, 84, 83, 81, 79, 77, 76, 77, 79, 81, 74, 0, 0, 0],
    bass: [38, 0, 45, 0, 43, 0, 50, 0, 36, 0, 43, 0, 41, 0, 48, 0, 38, 0, 45, 0, 43, 0, 50, 0, 45, 0, 40, 0, 38, 0, 45, 0] },
  koru: { bpm: 100, lead: [69, 0, 72, 0, 76, 0, 75, 76, 74, 0, 72, 0, 71, 0, 0, 0, 69, 0, 72, 0, 77, 0, 76, 74, 72, 71, 69, 68, 69, 0, 0, 0],
    bass: [45, 0, 0, 45, 41, 0, 0, 41, 43, 0, 0, 43, 40, 0, 0, 40, 45, 0, 0, 45, 41, 0, 0, 41, 38, 0, 0, 40, 45, 0, 0, 0] },
};
const Music = {
  cur: null, step: 0, next: 0, timer: null,
  play(name) {
    if (this.cur === name) return;
    this.cur = name; this.step = 0; this.next = 0;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 50);
  },
  tick() {
    const c = Sound.ctx, S = SONGS[this.cur];
    if (!c || !S || c.state !== 'running') return;
    const dt = 30 / S.bpm, mf = m => 440 * Math.pow(2, (m - 69) / 12);
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.2) {
      const i = this.step % S.lead.length;
      if (S.lead[i]) Sound.at(mf(S.lead[i]), this.next, dt * 0.9, 'square', 0.022);
      if (S.bass[i]) Sound.at(mf(S.bass[i]), this.next, dt * 1.6, 'triangle', 0.05);
      this.next += dt; this.step++;
    }
  },
};

/* ---------------- Fizik ---------------- */
const SOLID = new Set(['#', 'X', 'C', '?', '!', 'U', '|', 'Y', 'O']);
function moveBody(b, L, dropping = false) {
  b.hitWall = 0; b.bonk = null;
  if (b.vx) {
    b.x += b.vx;
    const dir = b.vx > 0 ? 1 : -1, tx = Math.floor((dir > 0 ? b.x + b.w - 0.01 : b.x) / TS);
    const y0 = Math.floor(b.y / TS), y1 = Math.floor((b.y + b.h - 0.01) / TS);
    for (let ty = y0; ty <= y1; ty++) if (L.solid(tx, ty)) {
      b.x = dir > 0 ? tx * TS - b.w : (tx + 1) * TS; b.vx = 0; b.hitWall = dir; break;
    }
  }
  const prevBottom = b.y + b.h;
  b.y += b.vy; b.onGround = false; b.onPlat = false;
  const x0 = Math.floor(b.x / TS), x1 = Math.floor((b.x + b.w - 0.01) / TS);
  if (b.vy > 0) {
    const ty = Math.floor((b.y + b.h - 0.01) / TS);
    for (let tx = x0; tx <= x1; tx++) {
      const t = L.tile(tx, ty), plat = (t === '=' || t === 'K') && !dropping && prevBottom <= ty * TS + 0.5;
      if (L.solid(tx, ty) || plat) { b.y = ty * TS - b.h; b.vy = 0; b.onGround = true; b.onPlat = plat; break; }
    }
  } else if (b.vy < 0) {
    const ty = Math.floor(b.y / TS), cx = Math.floor((b.x + b.w / 2) / TS);
    let hit = -1;
    for (let tx = x0; tx <= x1; tx++) if (L.solid(tx, ty) || (b.reveal && L.tile(tx, ty) === 'I')) { if (hit < 0 || tx === cx) hit = tx; }
    if (hit >= 0) { b.y = (ty + 1) * TS; b.vy = 0; b.bonk = [hit, ty]; }
  }
}
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/* ---------------- Bölüm ---------------- */
class Level {
  constructor(id) {
    const D = LEVELS[id];
    this.id = id; this.D = D; this.theme = D.theme;
    const rows = Array(12).fill('');
    for (const ch of D.chunks) {
      const w = Math.max(...ch.map(r => r.length));
      for (let i = 0; i < 12; i++) {
        const r = ch[i] || '', last = r[r.length - 1];
        rows[i] += r.padEnd(w, last === '#' || last === 'X' ? last : '.');
      }
    }
    this.h = 12; this.w = Math.max(...rows.map(r => r.length));
    this.grid = rows.map(r => r.padEnd(this.w, '.').split(''));
    const args = {};
    for (const [ch, col, row, arg] of D.extra || []) if (row >= 0 && row < this.h && col >= 0 && col < this.w) { this.grid[row][col] = ch; if (arg) args[col + ',' + row] = arg; }
    this.start = { x: 2 * TS, y: 8 * TS };
    Object.assign(this, { avos: [], bigs: [], hearts: [], bags: [], enemies: [], springs: [], lanterns: [], signs: [], movers: [], deco: [], goal: null,
      pickups: [], switches: [], crates: [], keys: [], lights: [], npcs: [], bossAt: null });
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.grid[y][x], px = x * TS, py = y * TS;
      if ('#XC=K^?!I.|Y:O'.includes(c)) continue;
      this.grid[y][x] = '.';
      if (c === 'P') this.start = { x: px + 3, y: py + 1 };
      else if (c === 'W') this.pickups.push({ x: px, y: py, w: 16, h: 14, id: args[x + ',' + y] || 'su', got: false });
      else if (c === '/') this.switches.push({ tx: x, ty: y, x: px, y: py + 10, w: 16, h: 6, on: false, t: 0 });
      else if (c === 'Z') this.crates.push({ x: px, y: py, w: 16, h: 16, vx: 0, vy: 0 });
      else if (c === 'k') this.keys.push({ x: px + 3, y: py + 2, w: 11, h: 12, got: false });
      else if (c === 'B') this.bossAt = { x: px, y: py };
      else if (c === 'E' || c === 'A') (this.windBossAt = this.windBossAt || []).push({ x: px, y: py, k: c });
      else if (c === 'e' || c === 'r' || c === 'n') this.enemies.push(new Enemy(c, px, py));
      else if (c === 'Q') this.pusAt = { x: px, y: py };
      else if (c === 'J') this.lights.push({ x: px, y: py });
      else if (c === '@') { const id = args[x + ',' + y] || 'yanki'; this.npcs.push({ x: px, y: py, id, fly: id === 'yanki' || id === 'duman' }); }
      else if ('uyvhtcw'.includes(c)) this.enemies.push(new Enemy(c, px, py));
      else if (c === 'o') this.avos.push({ x: px + 3, y: py + 2, w: 10, h: 12, got: false });
      else if (c === 'D') this.bigs.push({ x: px, y: py - 4, w: 16, h: 20, got: false, i: this.bigs.length });
      else if (c === 'H') this.hearts.push({ x: px + 2, y: py + 3, w: 11, h: 10, got: false });
      else if (c === 'S') this.bags.push({ x: px + 2, y: py + 3, w: 13, h: 13, got: false });
      else if ('gdbfs'.includes(c)) this.enemies.push(new Enemy(c, px, py));
      else if (c === 'T') this.springs.push({ x: px + 2, y: py + 6, w: 12, h: 10, t: 0 });
      else if (c === 'L') this.lanterns.push({ x: px, y: py, w: 16, h: 16, lit: false });
      else if (c === 'M' || c === 'N' || c === 'V') this.movers.push({ x: px, y: py, ox: px, oy: py, w: 48, h: 8, dx: 0, dy: 0, axis: c === 'V' ? 'y' : 'x', range: c === 'N' ? 128 : c === 'V' ? 80 : 96, t: 0 });
      else if (c === 'F') this.goal = { type: 'flag', x: px, y: py - 18, w: 16, h: 34 };
      else if (c === '*') this.goal = { type: 'shard', x: px, y: py, w: 16, h: 16 };
      else if (c === 'R') this.goal = { type: 'merve', x: px - 1, y: py - 4, w: 18, h: 20 };
      else if (c >= '1' && c <= '9') this.signs.push({ x: px, y: py, w: 16, h: 16, text: D.signs[c] || '' });
    }
    this.totalAvos = this.avos.length;
    this.cave = [];
    for (let y = 1; y < this.h - 1; y++) for (let x = 0; x < this.w; x++)
      if (this.grid[y][x] === '.' && this.solid(x, y - 1) && this.solid(x, y + 1)) this.cave.push([x, y]);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let x = 0; x < this.w; x++) for (let y = 1; y < this.h; y++) {
      if (this.grid[y][x] !== '#' || this.grid[y - 1][x] !== '.') continue;
      const r = rnd();
      if (r < 0.42) this.deco.push({ x: x * TS + (rnd() * 9 | 0), y: y * TS, k: r < 0.08 ? 'flower1' : r < 0.15 ? 'flower2' : r < 0.19 ? 'mush' : 'tuft' });
    }
  }
  tile(tx, ty) { if (tx < 0 || tx >= this.w) return 'X'; if (ty < 0 || ty >= this.h) return '.'; return this.grid[ty][tx]; }
  solid(tx, ty) { return SOLID.has(this.tile(tx, ty)); }
}

/* ---------------- Kahraman ---------------- */
class Player {
  constructor(cid, x, y, bonus = {}) {
    this.c = CHARS.find(c => c.id === cid); this.id = cid;
    this.w = 10; this.h = 15; this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.face = 1;
    this.maxhp = this.c.hp + (bonus.hp || 0); this.hp = this.maxhp;
    this.ammo = this.c.ammo ? this.c.ammo + (bonus.ammo || 0) : 0; this.maxAmmo = this.ammo ? this.ammo + 3 : 0;
    this.shield = !!bonus.shield; this.reveal = true;
    this.inv = 0; this.anim = 0; this.stepT = 0; this.pose = 'idle'; this.frame = 0; this.sq = 1;
    this.coyote = 0; this.jbuf = 0; this.canDouble = true; this.bounced = false; this.combo = 0;
    this.dash = 0; this.dashCD = 0; this.dashUsed = false; this.pound = 0; this.throwT = 0; this.drop = 0;
    this.onGround = false; this.onPlat = false; this.ride = null; this.dead = 0; this.safe = { x, y };
    this.atkCD = 0; this.atkPose = 0; this.beam = false;
  }
  skill(P) {
    if (this.id === 'goko') { if (!this.onGround && this.coyote <= 0 && this.canDouble) this.doubleJump(P); }
    else if (this.id === 'eftu') {
      if (!this.dash && !this.dashUsed && this.dashCD <= 0) { this.dash = 13; this.dashUsed = true; this.dashCD = 30; this.vy = 0; Sound.sfx('dash'); }
    } else if (this.id === 'mete') {
      if (!this.onGround && !this.pound) { this.pound = 1; Sound.sfx('dash'); }
    } else if (this.id === 'esref') {
      if (this.throwT > 0) return;
      if (this.ammo <= 0) { Sound.sfx('nope'); P.say('Taş bitti!', this.x, this.y - 8, '#ffb3c6'); this.throwT = 20; return; }
      this.ammo--;
      const A = P.aimDir ? P.aimDir(this, true) : { kind: 'side' }, v = { side: [4.8, -1.1], diag: [3.6, -3.8], up: [0.3, -5.4] }[A.kind];
      this.aimKind = A.kind;
      P.pebbles.push({ x: this.x + this.w / 2 + (A.kind === 'up' ? 0 : this.face * 6) - 3, y: this.y + (A.kind === 'side' ? 3 : -2), w: 6, h: 6, vx: this.face * v[0] + this.vx * 0.3, vy: v[1], t: 70 });
      this.throwT = 16; Sound.sfx('shoot');
    }
  }
  doubleJump(P) {
    this.vy = -this.c.jump * 0.92; this.canDouble = false; this.jbuf = 0; this.bounced = false; this.sq = 1.25;
    Sound.sfx('jump2'); P.burst(this.x + this.w / 2, this.y + this.h, '#9ef0ff', 10, 1.2);
  }
  bounce(v) { this.vy = -v; this.bounced = true; this.canDouble = true; this.dashUsed = false; this.pound = 0; this.sq = 1.2; }
  hurt(P, force) {
    if (!force && (this.inv > 0 || this.dead || this.dash)) return false;
    if (this.shield) { this.shield = false; this.inv = 70; Sound.sfx('shield'); P.burst(this.x + 5, this.y + 7, '#9ef0ff', 18, 2); P.say('Kalkan!', this.x, this.y - 8, '#9ef0ff'); this.vy = -3; return false; }
    this.hp--; this.inv = 100; this.vy = -3.5; this.vx = -this.face * 2; this.pound = 0; this.dash = 0;
    P.shake = 8; Sound.sfx('hurt');
    if (this.hp === 1) P.event('lowhp', 1, 1); else if (this.hp > 1) P.event('hurt', 0.45, 3);
    if (this.hp <= 0) this.die();
    return true;
  }
  die() { this.dead = 1; this.vy = -5; this.vx = 0; this.dash = 0; this.pound = 0; Sound.sfx('die'); }

  land(P) {
    const L = P.lv, ty = Math.floor((this.y + this.h + 1) / TS);
    const x0 = Math.floor(this.x / TS), x1 = Math.floor((this.x + this.w - 0.01) / TS);
    let broke = false;
    for (let tx = x0; tx <= x1; tx++) {
      const t = L.tile(tx, ty);
      if (t === 'C') { L.grid[ty][tx] = '.'; broke = true; P.burst(tx * TS + 8, ty * TS + 8, '#9a94b8', 12, 2.5); }
      else if (t === '?' || t === '!') P.hitBlock(tx, ty, true);
    }
    if (broke) { Sound.sfx('break'); P.shake = 6; this.onGround = false; this.pound = 8; return; }
    this.pound = 0; P.shake = 7; Sound.sfx('pound'); this.sq = 0.6;
    P.burst(this.x + this.w / 2, this.y + this.h, '#e8dcc8', 14, 2);
    P.shockwave(this.x + this.w / 2, this.y + this.h);
  }

  update(P) {
    const c = this.c, L = P.lv;
    this.anim++;
    this.sq += (1 - this.sq) * 0.25;
    if (this.dead) {
      this.dead++; this.vy += 0.22; this.y += this.vy; this.pose = 'hurt'; this.frame = 0;
      if (this.dead > 100) P.loseLife();
      return;
    }
    if (this.inv > 0) this.inv--;
    if (this.throwT > 0) this.throwT--;
    if (this.drop > 0) this.drop--;
    if (this.dashCD > 0) this.dashCD--;
    if (Input.tap('jump')) this.jbuf = 7; else if (this.jbuf > 0) this.jbuf--;
    if (Input.tap('skill')) this.skill(P);
    P.combatInput(this);
    const dir = (Input.held('right') ? 1 : 0) - (Input.held('left') ? 1 : 0);

    if (this.ride) { this.x += this.ride.dx; this.y = this.ride.y - this.h; }
    if (this.dash > 0) {
      this.dash--; this.vx = this.face * 5; this.vy = 0;
      if (this.anim % 2 === 0) P.burst(this.x + this.w / 2 - this.face * 6, this.y + 9, '#ffffff', 1, 0.5);
      if (!this.dash) this.vx = this.face * c.speed;
    } else if (this.pound > 0) {
      this.pound++; this.vx = 0; this.vy = this.pound < 8 ? -0.4 : 7.5;
    } else {
      if (dir) this.face = dir;
      const top = this.onGround ? c.speed : c.air, target = dir * top;
      const acc = this.onGround ? 0.32 : 0.24, dec = this.onGround ? c.slide : 0.1;
      if (this.vx < target) this.vx = Math.min(target, this.vx + (dir > 0 ? acc : dec));
      else if (this.vx > target) this.vx = Math.max(target, this.vx - (dir < 0 ? acc : dec));
      if (this.jbuf && Input.held('down') && this.onGround && this.onPlat) { this.drop = 12; this.jbuf = 0; }
      else if (this.jbuf && this.coyote > 0) {
        this.vy = -c.jump; this.jbuf = 0; this.coyote = 0; this.bounced = false; this.ride = null; this.sq = 1.3; Sound.sfx('jump');
        P.burst(this.x + this.w / 2, this.y + this.h, '#ffffff', 4, 0.8);
      } else if (this.jbuf && this.id === 'goko' && this.canDouble && !this.onGround && this.coyote <= 0) this.doubleJump(P);
      const apex = Input.held('jump') && Math.abs(this.vy) < 0.9;      // zıplamanın tepesinde kısa askı
      this.vy += (apex ? GRAV * 0.55 : GRAV) + (!Input.held('jump') && this.vy < 0 && !this.bounced ? 0.38 : 0);
      if (this.vy > MAXFALL) this.vy = MAXFALL;
      // Göko: çift zıplamadan sonra zıplamayı basılı tutarsa kısa süre süzülür
      this.gliding = false;
      if (this.id === 'goko' && !this.onGround && this.vy > 0.6 && Input.held('jump') && !this.canDouble && (this.glideT || 0) < 100) {
        this.vy = Math.min(this.vy, 0.75); this.glideT = (this.glideT || 0) + 1; this.gliding = true;
        if (this.glideT === 1) Sound.sfx('whoosh');
        if (this.anim % 5 === 0) P.parts.push({ x: this.x + 5 - this.face * 7, y: this.y + 10, vx: -this.face * 0.5, vy: 0.3, life: 20, col: '#d9f6ff', sz: 1 });
      }
    }

    const wasGround = this.onGround, prevBottom = this.y + this.h;
    this.airT = wasGround ? 0 : (this.airT || 0) + 1;
    moveBody(this, L, this.drop > 0);
    this.ride = null;
    if (!this.onGround && this.vy >= 0 && this.drop <= 0) P.landMovers(this, prevBottom);
    if (this.bonk) { P.hitBlock(this.bonk[0], this.bonk[1]); this.bonk = null; }
    if (this.onGround) {
      this.coyote = 6; this.canDouble = true; this.dashUsed = false; this.bounced = false; this.combo = 0; this.glideT = 0;
      if (this.pound) this.land(P);
      else if (!wasGround) {
        this.sq = 0.72; P.burst(this.x + this.w / 2, this.y + this.h, '#ffffff', 3, 0.6);
        if (Math.abs(this.vx) < 1 && this.airT > 20) this.landT = 6;
      }
      if (!this.ride && !this.onPlat) this.trackSafe(L);
    } else if (this.coyote > 0) this.coyote--;
    if (this.vy > 0) this.bounced = false;

    const x0 = Math.floor((this.x + 2) / TS), x1 = Math.floor((this.x + this.w - 3) / TS), ty = Math.floor((this.y + this.h - 2) / TS);
    for (let tx = x0; tx <= x1; tx++) if (L.tile(tx, ty) === '^' && this.y + this.h > ty * TS + 9) { P.hazard(); return; }
    if (this.y > L.h * TS + 30) { P.hazard(); return; }

    if (this.dash) { this.pose = 'dash'; this.frame = (this.anim >> 2) % 2; }
    else if (this.pound) { this.pose = 'pound'; this.frame = 0; }
    else if (this.throwT > 6 && this.id === 'esref') { this.pose = 'throw'; this.frame = 0; }
    else if (this.atkPose > 0 || this.beam) {
      const up = this.aimKind === 'up' || this.aimKind === 'diag';
      this.pose = up ? 'atkup' : 'attack'; this.frame = up ? 0 : this.beam || this.atkPose <= 7 ? 1 : 0;
    }
    else if (this.gliding) { this.pose = 'glide'; this.frame = 0; }
    else if (!this.onGround) { this.pose = this.vy < 0 ? 'jump' : 'fall'; this.frame = this.vy < 0 ? 0 : (this.anim >> 3) % 2; }
    else if (this.landT > 0) { this.pose = 'land'; this.frame = 0; }
    else if (Math.abs(this.vx) > 0.25) {
      const prev = this.frame;
      this.pose = 'run6'; this.stepT += Math.abs(this.vx) * 0.16; this.frame = (this.stepT | 0) % 6;
      if (prev !== this.frame && (this.frame === 0 || this.frame === 3)) P.burst(this.x + this.w / 2 - this.face * 4, this.y + this.h, '#ffffff', 2, 0.45);
    } else { this.pose = this.anim % 220 < 7 ? 'blink' : 'idle'; this.frame = this.pose === 'blink' ? 0 : (this.anim / 32 | 0) % 2; }
    if (this.landT > 0) this.landT--;
  }
  trackSafe(L) {
    const ty = Math.floor((this.y + this.h + 1) / TS), x0 = Math.floor(this.x / TS), x1 = Math.floor((this.x + this.w - 0.01) / TS);
    const fy = Math.floor((this.y + this.h - 2) / TS);
    for (let tx = x0 - 1; tx <= x1 + 1; tx++) if (L.tile(tx, fy) === '^') return;
    if (L.solid(x0, ty) && L.solid(x1, ty) && L.tile(x0, ty) !== 'C') this.safe = { x: this.x, y: this.y };
  }
}

/* ---------------- Düşmanlar ---------------- */
class Enemy {
  constructor(type, px, py) {
    this.type = type; this.w = 'nt'.includes(type) ? 16 : 12; this.h = { d: 9, s: 18, f: 10, u: 13, y: 9, v: 14, e: 12, r: 12, n: 15, h: 10, t: 13, c: 10, w: 14 }[type] || 11;
    this.x = px + 2; this.y = 'byvercw'.includes(type) ? py + 1 : py + TS - this.h;
    this.hx = this.x; this.hy = this.y; this.fire = 0;
    this.vx = 0; this.vy = 0; this.dir = -1; this.alive = true; this.dying = 0; this.t = (px * 7) % 100;
    this.hp = ENEMY_HP[type] || 1; this.flash = 0; this.iframe = 0; this.kx = 0;
  }
  stompable(p) { return (this.type !== 'd' || p.id === 'mete') && !'uvn'.includes(this.type); }
  kill(dir) { if (!this.alive) return; this.alive = false; this.dying = 60; this.vy = -3; this.vx = dir * 1.2; }
  update(L, P) {
    this.t++;
    if (!this.alive) { this.dying--; this.vy += 0.25; this.y += this.vy; this.x += this.vx; return; }
    const p = P.p, dx = p.x - this.x, dy = p.y - this.y;
    if (this.flash > 0) this.flash--;
    if (this.iframe > 0) this.iframe--;
    const kx = this.kx; this.kx *= 0.8; if (Math.abs(this.kx) < 0.1) this.kx = 0;
    if (this.cave && this.cave(L, P, dx, dy)) return;
    if (this.type === 'b') {
      this.x = this.hx + Math.sin(this.t * 0.02) * 48;
      this.y = this.hy + Math.sin(this.t * 0.065) * 16;
      this.dir = Math.cos(this.t * 0.02) >= 0 ? 1 : -1;
      return;
    }
    if (this.type === 's') {
      this.dir = dx > 0 ? 1 : -1;
      if (this.fire > 0) this.fire--;
      if (this.t % 140 === 0 && Math.abs(dx) < 170 && Math.abs(dy) < 90 && !p.dead) {
        const vx = clamp(dx / 52, -2.6, 2.6);
        P.shots.push({ x: this.x + 2, y: this.y + 2, w: 8, h: 8, vx, vy: -3.2, t: 160 });
        this.fire = 24; Sound.sfx('fog');
      }
      return;
    }
    if (this.type === 'f') {
      this.vy = Math.min(this.vy + GRAV, MAXFALL);
      if (this.onGround) {
        this.vx = 0;
        if (this.t % 80 === 0) {
          const home = this.hx - this.x;
          if (Math.abs(home) > 80) this.dir = home > 0 ? 1 : -1;
          else if (Math.abs(dx) < 140) this.dir = dx > 0 ? 1 : -1;
          else this.dir = -this.dir;
          this.vy = -4.6; this.vx = this.dir * 1.3;
        }
      }
      const fvx = this.vx; this.vx += kx;
      moveBody(this, L);
      if (!this.hitWall) this.vx = fvx;
      if (this.hitWall) this.dir *= -1;
      if (this.y > L.h * TS + 40) this.alive = false;
      return;
    }
    this.vx = this.dir * ({ d: 0.42, u: 0.45, n: 0.32 }[this.type] || 0.6) + kx;
    this.vy = Math.min(this.vy + GRAV, MAXFALL);
    moveBody(this, L);
    const fx = Math.floor((this.dir > 0 ? this.x + this.w + 1 : this.x - 1) / TS);
    if (this.hitWall) this.dir *= -1;
    else if (this.onGround) {
      const below = Math.floor((this.y + this.h + 4) / TS), mid = Math.floor((this.y + this.h - 2) / TS), t = L.tile(fx, below);
      if ((!L.solid(fx, below) && t !== '=' && t !== 'K') || L.tile(fx, mid) === '^') this.dir *= -1;
    }
    if (this.y > L.h * TS + 40) this.alive = false;
  }
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
