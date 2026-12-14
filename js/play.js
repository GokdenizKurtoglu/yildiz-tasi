'use strict';
/* Yıldız Taşı: oynanış sahnesi. Etkileşimler, kamera, dünya çizimi ve ekran göstergeleri. */

function blit(g, img, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  if (!flip) { g.drawImage(img, x, y); return; }
  g.save(); g.translate(x + img.width, y); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore();
}
function blitSq(g, img, x, y, flip, sq) {        // ayak hizasından ezilip uzayarak çiz
  if (Math.abs(sq - 1) < 0.04) { blit(g, img, x, y, flip); return; }
  const w = Math.round(img.width * (2 - sq)), h = Math.round(img.height * sq);
  const X = Math.round(x + (img.width - w) / 2), Y = Math.round(y + img.height - h);
  g.save(); g.translate(flip ? X + w : X, Y); g.scale(flip ? -1 : 1, 1); g.drawImage(img, 0, 0, w, h); g.restore();
}

class Play {
  constructor(game, levelId, charId, opts = {}) {
    this.g = game; this.levelId = levelId; this.charId = charId; this.bonus = opts.bonus || {};
    this.lv = new Level(levelId); this.art = themeArt(this.lv.theme);
    this.p = new Player(charId, this.lv.start.x, this.lv.start.y, this.bonus);
    this.check = { ...this.lv.start }; this.lives = opts.lives ?? 3;
    this.pebbles = []; this.shots = []; this.parts = []; this.pops = []; this.texts = []; this.debris = [];
    this.crumbles = new Map(); this.bumps = new Map();
    this.shake = 0; this.t = 0; this.avos = 0; this.deaths = 0; this.over = 0;
    this.cam = { x: 0, y: 0 }; this.snapCam();
    this.sign = null; this.done = 0; this.banner = 170; this.fade = 24;
    this.initCombat();
    if (this.initPuzzles) this.initPuzzles();
  }
  snapCam() {
    const p = this.p, L = this.lv;
    this.cam.x = clamp(p.x - VW / 2, 0, L.w * TS - VW); this.cam.y = clamp(p.y - VH * 0.5, 0, L.h * TS - VH);
  }

  /* ---- efektler ve ödüller ---- */
  burst(x, y, col, n, spd = 1.5) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = spd * (0.4 + Math.random() * 0.8);
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * 0.3, life: 20 + Math.random() * 18 | 0, col, sz: Math.random() < 0.4 ? 2 : 1 });
    }
  }
  say(text, x, y, col = '#fff') { this.texts.push({ text, x, y, col, t: 70 }); }
  popAvo(x, y, delay = 0) { this.avos++; this.pops.push({ x, y, vy: -3.4, t: 34 + delay, d: delay }); Sound.sfx('avo'); }
  defeat(e, dir, stomp) {
    if (!e.alive) return;
    e.kill(dir || 1); Sound.sfx('stomp'); this.kills++;
    this.burst(e.x + e.w / 2, e.y + e.h / 2, e.type === 'd' ? '#a678ff' : '#e6e1fa', 14, 1.9);
    if (this.kills === 3) this.event('kill', 1, 1);
    if (!stomp) return;
    const p = this.p; p.combo++;
    if (p.combo >= 3) this.event('combo', 1, 1);
    if (p.combo >= 2) {
      const n = Math.min(p.combo - 1, 5);
      for (let i = 0; i < n; i++) this.popAvo(e.x + 2, e.y - 6, i * 4);
      this.say(`Kombo x${p.combo}!`, e.x - 6, e.y - 14, '#ffe066'); Sound.sfx('combo');
    }
  }
  shockwave(x, y) {
    for (const e of this.lv.enemies) if (e.alive && Math.abs(e.x + e.w / 2 - x) < 46 && Math.abs(e.y + e.h - y) < 22) this.defeat(e, Math.sign(e.x - x));
    for (let i = -1; i <= 1; i += 2) for (let k = 0; k < 6; k++) this.parts.push({ x, y: y - 2, vx: i * (1 + k * 0.5), vy: -0.3 * k, life: 18, col: '#ffffff', sz: 2 });
  }
  hitBlock(tx, ty) {
    const L = this.lv, t = L.tile(tx, ty), cx = tx * TS, cy = ty * TS;
    this.bumps.set(tx + ',' + ty, 8);
    if (t === '?') { L.grid[ty][tx] = 'U'; for (let i = 0; i < 3; i++) this.popAvo(cx + 3, cy - 10, i * 6); Sound.sfx('box'); }
    else if (t === '!') { L.grid[ty][tx] = 'U'; L.hearts.push({ x: cx + 2, y: cy - 12, w: 11, h: 10, got: false }); Sound.sfx('box'); this.burst(cx + 8, cy, '#ff8fae', 8, 1.2); }
    else if (t === 'I') { L.grid[ty][tx] = 'U'; for (let i = 0; i < 5; i++) this.popAvo(cx + 3, cy - 10, i * 5); Sound.sfx('secret'); this.say('Gizli kutu!', cx - 10, cy - 18, '#9ef0ff'); }
    else Sound.sfx('bump');
    for (const e of L.enemies) if (e.alive && e.x + e.w > cx && e.x < cx + TS && Math.abs(e.y + e.h - cy) < 3) this.defeat(e, 1);
  }
  landMovers(p, prevBottom) {
    for (const m of this.lv.movers) {
      if (p.x + p.w > m.x + 1 && p.x < m.x + m.w - 1 && prevBottom <= m.y + 2 + Math.max(0, m.dy) && p.y + p.h >= m.y) {
        p.y = m.y - p.h; p.vy = 0; p.onGround = true; p.ride = m; return;
      }
    }
  }
  hazard() {
    const p = this.p;
    if (p.dead) return;
    this.shake = 8;
    if (p.shield) { p.shield = false; Sound.sfx('shield'); this.say('Kalkan!', p.x, p.y - 10, '#9ef0ff'); }
    else { p.hp--; Sound.sfx('hurt'); if (p.hp <= 0) { p.y = Math.min(p.y, this.lv.h * TS); p.die(); return; } this.event('pit', 0.6, 2); }
    p.x = p.safe.x; p.y = p.safe.y; p.vx = 0; p.vy = 0; p.inv = 90; p.dash = 0; p.pound = 0; p.ride = null;
    this.fade = 14; this.snapCam();
  }
  loseLife() {
    this.lives--; this.deaths++;
    if (this.lives < 0) { this.lives = 0; this.over = 1; Sound.sfx('die'); return; }
    const old = this.p;
    this.p = new Player(this.charId, this.check.x, this.check.y, { hp: this.bonus.hp, ammo: this.bonus.ammo });
    this.p.ammo = Math.max(old.ammo, this.p.ammo); this.p.inv = 90;
    this.pebbles = []; this.shots = []; this.proj = []; this.swing = null; this.fade = 24; this.snapCam();
    this.event('death', 1, 2);
    if (this.onRespawn) this.onRespawn();
  }

  /* ---- güncelleme ---- */
  update() {
    if (this.hitStop > 0) { this.hitStop--; return; }
    this.t++;
    if (this.fade > 0) this.fade--;
    if (this.banner > 0) this.banner--;
    const L = this.lv;
    for (const m of L.movers) {
      m.t++;
      const k = (1 - Math.cos(m.t * (m.axis === 'x' ? 0.018 : 0.022))) / 2, ox = m.x, oy = m.y;
      if (m.axis === 'x') m.x = m.ox + k * m.range; else m.y = m.oy - k * m.range;
      m.dx = m.x - ox; m.dy = m.y - oy;
    }
    if (this.over) { this.over++; this.updateParts(); return; }
    const p = this.p;
    if (this.done) {
      this.done++; p.anim++; p.sq += (1 - p.sq) * 0.2; p.vx *= 0.85; p.vy = Math.min(p.vy + GRAV, MAXFALL); moveBody(p, L);
      if (p.onGround && this.done % 40 === 10) { p.vy = -4; p.sq = 1.3; }
      p.pose = p.onGround ? 'idle' : 'jump'; p.frame = p.onGround ? (p.anim / 20 | 0) % 2 : 0;
      if (this.done % 6 === 0) this.burst(p.x + 5 + (Math.random() - 0.5) * 70, p.y - 10 - Math.random() * 30, ['#ffd23f', '#ff8fae', '#9ef0ff', '#8ee06a'][this.done / 6 % 4], 6, 1.4);
      this.updateParts();
      if (this.done > 190) this.g.levelDone(this.result());
      return;
    }
    p.update(this);
    const P = this.p;    // ölüp yeniden doğduysa yeni kahraman
    for (const e of L.enemies) e.update(L, this);
    this.updateCombat(); this.updateQuips();
    if (this.updatePuzzles) this.updatePuzzles();

    if (!P.dead) {
      for (const e of L.enemies) {
        if (!e.alive || e.ghost || !overlap(P, e)) continue;
        if (e.boss) { e.touch(this, P); continue; }
        if (e.bubbled > 0) { this.defeat(e, P.face); this.pow('POP!', e.x + 6, e.y - 4, '#9fe8ff'); Sound.sfx('pop'); for (let i = 0; i < 2; i++) this.popAvo(e.x + 2, e.y - 4, i * 5); continue; }
        if (P.dash || P.pound) { if (P.pound && 'un'.includes(e.type)) { e.iframe = 0; e.hp = 0; this.defeat(e, P.face); } else this.defeat(e, P.face); continue; }
        const fromAbove = P.vy > 0 && P.y + P.h - P.vy <= e.y + 6;
        if (fromAbove && e.stompable(P)) { this.defeat(e, P.face, true); P.bounce(Input.held('jump') ? 6.4 : 4.4); }
        else if (fromAbove && 'un'.includes(e.type)) { P.bounce(4.6); P.y = e.y - P.h; this.pow('TIN!', e.x + 6, e.y - 4, '#d7dbe8'); Sound.sfx('tin'); e.flash = 6; }
        else P.hurt(this);
      }
      for (const w of L.pickups) if (!w.got && overlap(P, w)) {
        w.got = true; Sound.sfx('weapon'); this.burst(w.x + 8, w.y + 7, '#ffffff', 20, 2);
        const W = WEAPONS.find(x => x.id === w.id);
        if (this.g.save.weapons.includes(w.id)) { for (let i = 0; i < 5; i++) this.popAvo(w.x + 3, w.y - 6, i * 4); }
        else { this.addWeapon(w.id); this.pow(W.name + '!', w.x - 10, w.y - 8, W.color); this.queue(QUIPS['w_' + w.id] || []); }
      }
      for (const s of L.springs) {
        if (s.t > 0) s.t--;
        if (P.vy > 0 && overlap(P, s) && P.y + P.h - P.vy <= s.y + 7) {
          P.y = s.y - P.h; P.bounce(P.pound ? 10.5 : 9.3); s.t = 14; Sound.sfx('spring'); this.burst(s.x + 6, s.y, '#ffd23f', 6, 1.2);
        }
      }
      for (const a of L.avos) if (!a.got && overlap(P, a)) { a.got = true; this.avos++; Sound.sfx('avo'); this.burst(a.x + 5, a.y + 6, '#cdee7e', 6, 1.2); }
      for (const b of L.bigs) if (!b.got && overlap(P, b)) {
        b.got = true; this.avos += 10; Sound.sfx('big'); this.burst(b.x + 8, b.y + 10, '#8ee06a', 24, 2.2);
        this.say('Dev Avokado! +10', b.x - 18, b.y - 10, '#b8f58a'); this.event('big', 1, 1);
      }
      for (const h of L.hearts) if (!h.got && overlap(P, h)) {
        h.got = true; Sound.sfx('heart'); this.burst(h.x + 5, h.y + 5, '#ff8fae', 10, 1.4);
        if (P.hp < P.maxhp) P.hp++; else { for (let i = 0; i < 3; i++) this.popAvo(h.x, h.y - 6, i * 5); }
      }
      for (const b of L.bags) if (!b.got && overlap(P, b)) {
        b.got = true; this.burst(b.x + 6, b.y + 6, '#c9c3d9', 8, 1.2);
        if (P.id === 'esref') { P.ammo = Math.min(P.maxAmmo, P.ammo + 5); Sound.sfx('heart'); this.say('+5 taş', b.x - 6, b.y - 10, '#e6ddff'); }
        else for (let i = 0; i < 3; i++) this.popAvo(b.x, b.y - 6, i * 5);
      }
      for (const l of L.lanterns) if (!l.lit && overlap(P, l)) {
        l.lit = true; this.check = { x: l.x + 3, y: l.y + 1 }; Sound.sfx('lantern'); this.burst(l.x + 9, l.y + 7, '#ffd23f', 16, 1.6);
        if (P.hp < P.maxhp) P.hp++;
        this.say('Kayıt noktası', l.x - 14, l.y - 12, '#ffe9a8');
      }
      this.sign = null;
      for (const s of L.signs) if (overlap(P, s)) this.sign = s.text;
      if (P.onGround && !P.ride) {
        const ty = Math.floor((P.y + P.h + 1) / TS);
        for (let tx = Math.floor(P.x / TS); tx <= Math.floor((P.x + P.w - 0.01) / TS); tx++) {
          const k = tx + ',' + ty;
          if (L.tile(tx, ty) === 'K' && !this.crumbles.has(k)) { this.crumbles.set(k, { tx, ty, t: P.id === 'mete' ? 20 : 34, back: 0 }); Sound.sfx('crumble'); }
        }
      }
      const G = L.goal;
      if (G && overlap(P, G)) {
        this.done = 1; this.sign = null; P.dash = 0; P.pound = 0; P.vx = 0;
        Sound.sfx(G.type === 'flag' ? 'win' : 'shard'); this.burst(G.x + 8, G.y + 8, '#ffe066', 30, 2.4);
      }
    }

    for (const [k, c] of this.crumbles) {
      if (c.back) { if (--c.back === 0) { if (!overlap(P, { x: c.tx * TS, y: c.ty * TS, w: TS, h: TS })) { L.grid[c.ty][c.tx] = 'K'; this.crumbles.delete(k); } else c.back = 1; } continue; }
      if (--c.t <= 0) { L.grid[c.ty][c.tx] = '.'; c.back = 220; this.debris.push({ x: c.tx * TS, y: c.ty * TS, vy: 0, t: 60 }); }
    }
    for (const d of this.debris) { d.vy += 0.25; d.y += d.vy; d.t--; }
    this.debris = this.debris.filter(d => d.t > 0);
    for (const [k, v] of this.bumps) { if (v <= 1) this.bumps.delete(k); else this.bumps.set(k, v - 1); }

    for (const b of this.pebbles) {
      b.t--; b.vy += 0.12; b.x += b.vx; b.y += b.vy;
      if (L.solid(Math.floor((b.x + 3) / TS), Math.floor((b.y + 3) / TS))) { b.t = 0; this.burst(b.x + 3, b.y + 3, '#c9c3d9', 4, 1); }
      for (const e of L.enemies) if (b.t > 0 && e.alive && overlap(b, e)) { this.hitEnemy(e, 2, Math.sign(b.vx), 'sapan'); b.t = 0; }
      if (b.t > 0 && this.hitThings(b, 'sapan')) b.t = 0;
      for (const s of this.shots) if (b.t > 0 && s.t > 0 && overlap(b, s)) { s.t = 0; b.t = 0; this.burst(s.x + 4, s.y + 4, '#e6e1fa', 10, 1.5); Sound.sfx('stomp'); }
    }
    this.pebbles = this.pebbles.filter(b => b.t > 0);
    for (const s of this.shots) {
      s.t--; s.vy = Math.min(s.vy + 0.12, 4); s.x += s.vx; s.y += s.vy;
      if (this.t % 3 === 0) this.parts.push({ x: s.x + 4, y: s.y + 4, vx: 0, vy: -0.2, life: 14, col: '#d6d0f0', sz: 2 });
      if (L.solid(Math.floor((s.x + 4) / TS), Math.floor((s.y + 4) / TS))) { s.t = 0; this.burst(s.x + 4, s.y + 4, '#d6d0f0', 8, 1); }
      else if (s.friendly) { for (const e of L.enemies) if (s.t > 0 && e.alive && overlap(s, e)) { this.hitEnemy(e, 3, Math.sign(s.vx), 'terlik'); s.t = 0; } }
      else if (!P.dead && overlap(s, P)) { if (P.dash) { s.t = 0; this.burst(s.x + 4, s.y + 4, '#fff', 8, 1.5); } else if (P.hurt(this) !== undefined) s.t = 0; }
    }
    this.shots = this.shots.filter(s => s.t > 0);
    this.updateParts();

    const tx = clamp(P.x + P.w / 2 - VW / 2 + P.face * 26, 0, L.w * TS - VW);
    const ty = clamp(P.y - VH * 0.5 + (P.vy > 3 ? 28 : 0), 0, L.h * TS - VH);
    this.cam.x += (tx - this.cam.x) * 0.08; this.cam.y += (ty - this.cam.y) * 0.12;
    if (this.shake > 0) this.shake--;
  }
  updateParts() {
    for (const q of this.parts) { q.life--; q.x += q.vx; q.y += q.vy; q.vy += 0.06; q.vx *= 0.96; }
    this.parts = this.parts.filter(q => q.life > 0);
    for (const o of this.pops) { if (o.d > 0) { o.d--; continue; } o.t--; o.y += o.vy; o.vy += 0.18; }
    this.pops = this.pops.filter(o => o.t > 0);
    for (const s of this.texts) { s.t--; s.y -= 0.4; }
    this.texts = this.texts.filter(s => s.t > 0);
  }
  result() {
    return { level: this.levelId, char: this.charId, avos: this.avos, total: this.lv.totalAvos, time: this.t, deaths: this.deaths,
      bigs: this.lv.bigs.map(b => b.got), goal: this.lv.goal ? this.lv.goal.type : 'flag', lives: this.lives };
  }

  /* ---- dünya çizimi (320x180 tampon) ---- */
  draw(g) {
    const L = this.lv, A = this.art, T = A.tiles, B = A.bg, TH = A.T, t = this.t;
    const sh = this.shake ? () => Math.random() * 4 - 2 : () => 0;
    const cx = Math.round(this.cam.x + sh()), cy = Math.round(this.cam.y + sh());
    g.drawImage(B.sky, 0, 0);
    const cl = -((cx * 0.04 + t * 0.06) % VW);
    g.drawImage(B.clouds, cl, 2); g.drawImage(B.clouds, cl + VW, 2);
    const layer = (img, k, y) => { const x = -((cx * k) % VW); g.drawImage(img, x, y); g.drawImage(img, x + VW, y); };
    layer(B.far, 0.1, 14 - cy * 0.1); layer(B.mid, 0.25, 22 - cy * 0.25); layer(B.near, 0.45, 30 - cy * 0.45);
    g.fillStyle = `rgba(244,240,255,${TH.fog})`;
    for (let x = 0; x < VW; x += 4) {
      const h = 14 + 7 * Math.sin((x + cx * 0.5 + t * 0.25) / 26) + 4 * Math.sin((x - t * 0.4) / 11);
      g.fillRect(x, 120 - h - cy * 0.5, 4, h + 90);
    }

    const tx0 = Math.max(0, Math.floor(cx / TS)), tx1 = Math.min(L.w - 1, Math.floor((cx + VW) / TS));
    for (const [x, y] of L.cave) if (x >= tx0 && x <= tx1) g.drawImage(T.cave, x * TS - cx, y * TS - cy);
    const sol = (x, y) => L.solid(x, y);
    for (let ty = 0; ty < L.h; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const c = L.grid[ty][tx];
      if (c === '.') continue;
      let img, X = tx * TS - cx, Y = ty * TS - cy;
      const v = (tx * 7 + ty * 3) % 4;
      if (c === '#') {
        const up = L.tile(tx, ty - 1);
        if (!SOLID.has(up)) img = T['g' + v + ((sol(tx - 1, ty) ? 0 : 1) | (sol(tx + 1, ty) ? 0 : 2))];
        else img = L.tile(tx, ty - 2) === '#' && up === '#' ? T['d' + v] : T['#' + v];
      } else if (c === 'I') { if (this.p.id !== 'esref') continue; g.globalAlpha = 0.5 + Math.sin(t * 0.1) * 0.25; g.drawImage(T.I, X, Y); g.globalAlpha = 1; continue; }
      else img = T[c];
      const bump = this.bumps.get(tx + ',' + ty); if (bump) Y -= Math.round(Math.sin(bump / 8 * Math.PI) * 4);
      if (c === 'K') { const cr = this.crumbles.get(tx + ',' + ty); if (cr && !cr.back) X += (t % 4 < 2 ? 1 : -1); }
      if (img) g.drawImage(img, X, Y);
      if (c === '#' && SOLID.has(L.tile(tx, ty - 1))) {
        g.fillStyle = TH.dirt2;
        if (!sol(tx - 1, ty)) g.fillRect(X, Y, 1, 16);
        if (!sol(tx + 1, ty)) g.fillRect(X + 15, Y, 1, 16);
      }
    }
    for (const d of this.debris) { g.globalAlpha = d.t / 60; g.drawImage(T.K, d.x - cx, Math.round(d.y - cy)); g.globalAlpha = 1; }
    for (const d of L.deco) {
      if (d.x < cx - 10 || d.x > cx + VW + 10 || L.grid[Math.floor(d.y / TS) - 1][Math.floor(d.x / TS)] !== '.') continue;
      const img = T[d.k]; g.drawImage(img, d.x - cx, d.y - cy - img.height + 1);
    }
    for (const m of L.movers) g.drawImage(T.mover || SPR.mover, Math.round(m.x - cx), Math.round(m.y - cy) - 2);
    for (const s of L.signs) g.drawImage(SPR.sign, s.x - cx, s.y - cy);
    for (const l of L.lanterns) {
      if (l.lit) { g.fillStyle = 'rgba(255,224,102,0.18)'; g.beginPath(); g.arc(l.x + 9 - cx, l.y + 8 - cy, 15 + Math.sin(t * 0.1) * 2, 0, 7); g.fill(); }
      g.drawImage(SPR.lantern[l.lit ? 1 : 0], l.x - cx, l.y - cy);
    }
    for (const s of L.springs) g.drawImage(SPR.spring[s.t > 0 ? 1 : 0], s.x - 2 - cx, s.y - 6 - cy);
    const G = L.goal;
    if (G) {
      if (G.type === 'flag') g.drawImage(SPR.flag[(t >> 4) % 2], G.x - cx - 1, G.y - cy);
      else {
        const sx = G.type === 'merve' ? G.x + 1 : G.x, sy = G.type === 'merve' ? G.y - 22 : G.y;
        const by = Math.sin(t * 0.06) * 3, r = 15 + Math.sin(t * 0.12) * 3;
        g.fillStyle = 'rgba(255,230,102,0.25)'; g.beginPath(); g.arc(sx + 8 - cx, sy + 8 - cy + by, r, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,220,0.35)'; g.beginPath(); g.arc(sx + 8 - cx, sy + 8 - cy + by, r * 0.55, 0, 7); g.fill();
        g.drawImage(SPR.shard, sx - cx, Math.round(sy - cy + by));
        if (G.type === 'merve') blit(g, SPR.merve[(this.done ? 2 : 0) + ((t >> 4) % 2)], G.x - cx, G.y - cy, this.p.x < G.x);
      }
    }
    L.avos.forEach((a, i) => { if (!a.got) g.drawImage(SPR.avo, a.x - cx, Math.round(a.y - cy + Math.sin(t * 0.08 + i) * 1.5)); });
    for (const b of L.bigs) if (!b.got) {
      const by = Math.sin(t * 0.07) * 2;
      g.fillStyle = 'rgba(184,245,138,0.25)'; g.beginPath(); g.arc(b.x + 8 - cx, b.y + 11 - cy + by, 13 + Math.sin(t * 0.15) * 2, 0, 7); g.fill();
      g.drawImage(SPR.bigAvo, b.x - cx, Math.round(b.y - cy + by));
      if (t % 20 === 0) this.parts.push({ x: b.x + Math.random() * 16, y: b.y + Math.random() * 18, vx: 0, vy: -0.4, life: 22, col: '#ffffff', sz: 1 });
    }
    for (const h of L.hearts) if (!h.got) g.drawImage(SPR.heart, h.x - cx, Math.round(h.y - cy + Math.sin(t * 0.1) * 2));
    for (const b of L.bags) if (!b.got) g.drawImage(SPR.bag, b.x - cx, Math.round(b.y - cy + Math.sin(t * 0.09) * 1.5));
    for (const w of L.pickups) if (!w.got) {
      const by = Math.sin(t * 0.08) * 2, img = WSPR[w.id];
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.arc(w.x + 8 - cx, w.y + 6 - cy + by, 12 + Math.sin(t * 0.15) * 2, 0, 7); g.fill();
      g.drawImage(img, Math.round(w.x + 8 - img.width / 2 - cx), Math.round(w.y + 6 - img.height / 2 - cy + by));
    }
    if (this.drawPuzzles) this.drawPuzzles(g, cx, cy);

    for (const e of L.enemies) {
      if (!e.alive && e.dying <= 0) continue;
      if (e.x < cx - 40 || e.x > cx + VW + 40) continue;
      if (e.boss) { e.draw(this, g, cx, cy); continue; }
      const f = e.type === 'f' ? (e.onGround ? 0 : 1) : e.type === 's' ? (e.fire > 0 ? 1 : 0) : e.type === 'e' ? (e.charge > 0 || e.zap > 0 ? 1 : 0) : (e.t >> (e.type === 'b' || e.type === 'y' ? 3 : 4)) % 2;
      const art = { g: SPR.pus, d: SPR.diken, b: SPR.owl, f: SPR.hop, s: SPR.flower, u: SPR.kask, y: SPR.bat, v: SPR.stal, e: SPR.storm, r: SPR.gust, n: SPR.knight }[e.type] || SPR.pus;
      const X = typeof EX_ART !== 'undefined' && EX_ART[e.type];
      const img = X ? X(e) : e.type === 'y' && e.st !== 'dive' ? SPR.batSleep : e.type === 'v' ? art[e.st === 'shake' ? 1 : 0] : art[f % art.length];
      const ox = e.x + e.w / 2 - img.width / 2 - cx, oy = e.y + e.h - img.height + (e.type === 'b' ? 2 : 1) - cy;
      if (!e.alive) {
        g.save(); g.globalAlpha = Math.max(0, e.dying / 60); g.translate(Math.round(ox), Math.round(oy + img.height)); g.scale(1, -1); g.drawImage(img, 0, 0); g.restore();
        continue;
      }
      const sy = e.type === 's' ? Math.round(Math.sin(e.t * 0.08)) : 0;
      if (e.alpha !== undefined && e.alpha < 1) g.globalAlpha = e.alpha;
      blit(g, img, ox, oy + sy, e.dir < 0);
      if (e.flash > 0 && (e.flash >> 1) % 2) blit(g, flashOf(img), ox, oy + sy, e.dir < 0);
      g.globalAlpha = 1;
      if (e.bubbled > 0) {
        const bx = e.x + e.w / 2 - cx, by = e.y + e.h / 2 - cy, r = 11 + Math.sin(t * 0.2) * 1;
        g.fillStyle = 'rgba(159,232,255,0.3)'; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill();
        g.strokeStyle = e.bubbled < 50 && (t >> 2) % 2 ? '#ff8fae' : '#d9f6ff'; g.lineWidth = 1; g.stroke();
        g.fillStyle = '#fff'; g.fillRect(Math.round(bx - 6), Math.round(by - 6), 2, 2);
      }
    }
    for (const s of this.shots) g.drawImage(SPR.fogball, Math.round(s.x - cx), Math.round(s.y - cy));
    for (const b of this.pebbles) g.drawImage(SPR.pebble, Math.round(b.x - cx), Math.round(b.y - cy));

    const p = this.p;
    if (p.spawn > 0 && this.drawSpawn) this.drawSpawn(g, p, cx, cy);
    else if (p.dead && this.drawDeath) this.drawDeath(g, p, cx, cy);
    else if (!(p.inv > 0 && p.inv < 88 && !p.dead && (p.inv >> 2) % 2)) {
      const img = SPR.chars[p.id][p.pose][p.frame] || SPR.chars[p.id].idle[0];
      if (p.inv >= 88 && !p.dead) { blitSq(g, img, p.x - 5 - cx, p.y - 6 - cy, p.face < 0, p.sq); blit(g, flashOf(img), p.x - 5 - cx, p.y - 6 - cy, p.face < 0); }
      else {
      if (p.dash) { g.globalAlpha = 0.35; blit(g, img, p.x - 5 - p.face * 9 - cx, p.y - 6 - cy, p.face < 0); g.globalAlpha = 1; }
      if (p.shield) { g.strokeStyle = `rgba(158,240,255,${0.5 + Math.sin(t * 0.2) * 0.2})`; g.lineWidth = 1; g.beginPath(); g.arc(Math.round(p.x + 5 - cx) + 0.5, Math.round(p.y + 6 - cy) + 0.5, 13, 0, 7); g.stroke(); }
      blitSq(g, img, p.x - 5 - cx, p.y - 6 - cy, p.face < 0, p.sq);
      }
    }
    this.drawCombat(g, cx, cy);
    for (const o of this.pops) if (o.d <= 0) { g.globalAlpha = Math.min(1, o.t / 10); g.drawImage(SPR.avo, Math.round(o.x - cx), Math.round(o.y - cy)); g.globalAlpha = 1; }
    for (const q of this.parts) { g.fillStyle = q.col; g.fillRect(Math.round(q.x - cx), Math.round(q.y - cy), q.sz, q.sz); }

    g.fillStyle = `rgba(244,240,255,${TH.fog * 0.45})`;
    for (let x = 0; x < VW; x += 4) {
      const h = 8 + 6 * Math.sin((x + cx * 1.2 + t * 0.5) / 30);
      g.fillRect(x, VH - h - 4, 4, h + 4);
    }
    if (TH.cave || this.blackout) this.drawLighting(g, cx, cy);
    else if (TH.dark > 0) {
      const px = p.x + 5 - cx, py = p.y + 6 - cy, gr = g.createRadialGradient(px, py, 24, px, py, 170);
      gr.addColorStop(0, 'rgba(24,12,48,0)'); gr.addColorStop(1, `rgba(24,12,48,${TH.dark * 3})`);
      g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    }
  }

  /* ---- ekran göstergeleri (640x360 ana tuval) ---- */
  drawUI(c) {
    const p = this.p, L = this.lv, cx = this.cam.x, cy = this.cam.y;
    for (const s of this.texts) {
      c.globalAlpha = Math.min(1, s.t / 12);
      if (s.pow) {
        const k = Math.max(0, s.t - 28) / 8, size = 20 + k * 12;
        c.save(); c.translate((s.x - cx) * 2 + 10, (s.y - cy) * 2); c.rotate(s.rot);
        c.font = `700 ${size}px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#2a1b33'; c.strokeText(s.text, 0, 0);
        c.fillStyle = s.col; c.fillText(s.text, 0, 0); c.restore();
      } else text(c, s.text, (s.x - cx) * 2, (s.y - cy) * 2, 16, s.col, 'left', 700);
    }
    c.globalAlpha = 1;
    this.drawCombatUI(c);
    if (this.drawPuzzleUI) this.drawPuzzleUI(c);
    panel(c, 8, 6, 210 + p.maxhp * 4, 62, 'rgba(29,22,56,0.72)', '#5a4a99');
    c.drawImage(SPR.chars[p.id].idle[0], 0, 0, 20, 13, 16, 12, 40, 26);
    for (let i = 0; i < p.maxhp; i++) { c.globalAlpha = i < p.hp ? 1 : 0.25; c.drawImage(SPR.heart, 62 + i * 24, 13, 22, 20); }
    c.globalAlpha = 1;
    if (p.shield) { c.strokeStyle = '#9ef0ff'; c.lineWidth = 2; c.beginPath(); c.arc(70 + p.maxhp * 24, 23, 9, 0, 7); c.stroke(); }
    text(c, `x${this.lives}`, 22, 58, 15, '#fff', 'left', 700);
    c.drawImage(SPR.avo, 62, 40, 15, 20);
    text(c, `${this.avos}`, 82, 58, 17, '#d8f7a6', 'left', 700);
    L.bigs.forEach((b, i) => { c.globalAlpha = b.got ? 1 : 0.22; c.drawImage(SPR.bigAvo, 124 + i * 20, 38, 14, 18); });
    c.globalAlpha = 1;
    if (p.id === 'esref') { c.drawImage(SPR.pebble, 190, 44, 12, 12); text(c, `${p.ammo}`, 206, 57, 16, p.ammo ? '#e6ddff' : '#ff8fae', 'left', 700); }
    text(c, L.D.name, 630, 28, 18, '#fff', 'right', 700);
    text(c, CHARS.find(x => x.id === p.id).skill + ' · {tus:yetenek}', 630, 50, 14, '#ffe9a8', 'right');
    if (this.sign) panelText(c, this.sign, 120, 80, 400);
    if (this.banner > 0) {
      const a = Math.min(1, this.banner / 30, (170 - this.banner) / 15);
      c.globalAlpha = a; c.fillStyle = 'rgba(29,22,56,0.78)'; c.fillRect(0, 128, 640, 92);
      text(c, L.D.sub, 320, 160, 18, '#ffd23f', 'center');
      text(c, L.D.name, 320, 202, 38, '#fff', 'center', 700);
      c.globalAlpha = 1;
    }
    if (this.done > 20) {
      const msg = { flag: 'Kısım tamamlandı!', shard: 'Yıldız Parçası bulundu!', merve: 'Merve bulundu!' }[L.goal ? L.goal.type : 'flag'];
      c.fillStyle = 'rgba(29,22,56,0.6)'; c.fillRect(0, 140, 640, 70);
      text(c, msg, 320, 186, 34, '#ffd23f', 'center', 700);
    }
    if (this.fade > 0) { c.fillStyle = `rgba(16,10,32,${Math.min(1, this.fade / 20)})`; c.fillRect(0, 0, 640, 360); }
    if (this.over) {
      c.fillStyle = `rgba(16,10,32,${Math.min(0.85, this.over / 40)})`; c.fillRect(0, 0, 640, 360);
      if (this.over > 30) {
        text(c, 'Hayatların bitti!', 320, 150, 38, '#ff8fae', 'center', 700);
        text(c, 'Sis bu sefer kazandı... ama pes etmek yok.', 320, 186, 17, '#fff', 'center');
        if ((this.over >> 4) % 2) text(c, 'Enter / dokun: kısmı baştan dene', 320, 240, 17, '#ffd23f', 'center');
      }
    }
  }
}
