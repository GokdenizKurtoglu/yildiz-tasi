'use strict';
/* Yıldız Taşı: bulmacalar (şalter-kapı, sandık, anahtar-kapı), mağara ışığı, bölümdeki yan karakterler ve mağara düşmanları. */

Object.assign(Play.prototype, {
  initPuzzles() {
    const L = this.lv, times = L.D.switchTimes || {};
    this.keysHeld = 0;
    this.crateHome = L.crates.map(c => ({ x: c.x, y: c.y }));
    for (const s of L.switches) { s.gates = []; s.time = times[s.tx] ?? 300; }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.grid[y][x] === '|') {
      let best = null;
      for (const s of L.switches) if (s.tx <= x && (!best || s.tx > best.tx)) best = s;
      if (best || L.switches[0]) (best || L.switches[0]).gates.push([x, y]);
    }
  },
  onRespawn() {
    this.lv.crates.forEach((c, i) => { c.x = this.crateHome[i].x; c.y = this.crateHome[i].y; c.vx = 0; c.vy = 0; });
  },
  pressSwitch(s, hold) {
    if (!s.on) {
      s.on = true; Sound.sfx('click'); Sound.sfx('gate');
      for (const [x, y] of s.gates) { this.lv.grid[y][x] = ':'; this.burst(x * TS + 8, y * TS + 8, '#d7dbe8', 4, 1); }
      this.burst(s.x + 8, s.y, '#5cc26a', 8, 1.2);
      this.event('gate', 1, 1);
    }
    s.t = hold === 'crate' ? Math.max(s.t, 30) : s.time;
  },
  hitThings(box, wid) {
    let hit = false;
    for (const s of this.lv.switches) if (overlap(box, { x: s.x, y: s.y - 6, w: 16, h: 12 })) { this.pressSwitch(s); hit = true; }
    if (wid === 'terlik' || wid === 'kepce' || wid === 'cekirdek')
      for (const c of this.lv.crates) if (overlap(box, c)) { c.vx = (this.p.x < c.x ? 1 : -1) * 2.4; hit = true; }
    return hit;
  },
  landMovers(p, prevBottom) {
    for (const m of this.lv.movers) {
      if (p.x + p.w > m.x + 1 && p.x < m.x + m.w - 1 && prevBottom <= m.y + 2 + Math.max(0, m.dy) && p.y + p.h >= m.y) {
        p.y = m.y - p.h; p.vy = 0; p.onGround = true; p.ride = m; return;
      }
    }
    for (const c of this.lv.crates) {
      if (p.x + p.w > c.x + 1 && p.x < c.x + c.w - 1 && prevBottom <= c.y + 2 && p.y + p.h >= c.y) {
        p.y = c.y - p.h; p.vy = 0; p.onGround = true; return;
      }
    }
  },
  crateFree(c, dir) {
    const L = this.lv, tx = Math.floor((dir > 0 ? c.x + c.w - 0.01 : c.x) / TS);
    for (let ty = Math.floor(c.y / TS); ty <= Math.floor((c.y + c.h - 0.01) / TS); ty++) if (L.solid(tx, ty)) return false;
    return !this.lv.crates.some(o => o !== c && overlap(c, o));
  },
  updatePuzzles() {
    const L = this.lv, p = this.p;
    L.crates.forEach((c, i) => {
      c.vy = Math.min(c.vy + GRAV, MAXFALL);
      const falling = c.vy > 2;
      moveBody(c, L);
      if (c.onGround) c.vx *= 0.75;
      if (Math.abs(c.vx) < 0.05) c.vx = 0;
      if (falling) for (const e of L.enemies) if (e.alive && !e.boss && overlap(c, e)) { this.defeat(e, 1); this.pow('ÇAT!', e.x, e.y - 4, '#e8b170'); }
      if (c.y > L.h * TS + 20) { c.x = this.crateHome[i].x; c.y = this.crateHome[i].y; c.vx = 0; c.vy = 0; this.burst(c.x + 8, c.y + 8, '#e8b170', 10, 1.5); }
    });
    if (!p.dead) for (const c of L.crates) {
      if (p.y + p.h <= c.y + 3 || p.y >= c.y + c.h || !overlap(p, c)) continue;
      const fromLeft = p.x + p.w / 2 < c.x + c.w / 2, dir = fromLeft ? 1 : -1;
      const pushing = (dir > 0 && Input.held('right')) || (dir < 0 && Input.held('left'));
      if (pushing && p.onGround) {
        const sp = p.id === 'mete' ? 1.3 : 0.65;
        c.x += dir * sp;
        if (!this.crateFree(c, dir)) c.x -= dir * sp;
        else if (this.t % 10 === 0) this.burst(c.x + (dir > 0 ? 0 : 16), c.y + 15, '#e8dcc8', 2, 0.5);
      }
      p.x = fromLeft ? c.x - p.w : c.x + c.w;
      if (Math.sign(p.vx) === dir) p.vx = 0;
    }
    for (const s of L.switches) {
      const box = { x: s.x + 2, y: s.y - 4, w: 12, h: 8 };
      if (L.crates.some(c => overlap(c, box))) this.pressSwitch(s, 'crate');
      else if (!p.dead && p.onGround && overlap(p, box)) this.pressSwitch(s, 'step');
      if (!s.on) continue;
      if (s.t < 120 && s.t % 20 === 0) Sound.sfx('tick');
      if (--s.t <= 0) {
        const blocked = s.gates.some(([x, y]) => { const g = { x: x * TS, y: y * TS, w: TS, h: TS }; return overlap(p, g) || L.crates.some(c => overlap(c, g)); });
        if (blocked) s.t = 1;
        else { s.on = false; for (const [x, y] of s.gates) L.grid[y][x] = '|'; Sound.sfx('gate'); }
      }
    }
    for (const k of L.keys) if (!k.got && overlap(p, k)) {
      k.got = true; this.keysHeld++; Sound.sfx('secret'); this.pow('ANAHTAR!', k.x - 6, k.y - 6, '#ffd23f'); this.burst(k.x + 6, k.y + 6, '#ffd23f', 12, 1.6);
      this.event('key', 1, 1);
    }
    if (this.keysHeld > 0 && !p.dead) {
      const fx = Math.floor((p.face > 0 ? p.x + p.w + 2 : p.x - 2) / TS);
      for (let ty = Math.floor(p.y / TS); ty <= Math.floor((p.y + p.h - 1) / TS); ty++) if (L.tile(fx, ty) === 'Y') {
        this.keysHeld--;
        for (let y = 0; y < L.h; y++) if (L.grid[y][fx] === 'Y') { L.grid[y][fx] = '.'; this.burst(fx * TS + 8, y * TS + 8, '#c58a4f', 8, 1.6); }
        Sound.sfx('box'); this.pow('AÇILDI!', fx * TS - 8, ty * TS - 10, '#ffd23f');
        break;
      }
    }
  },

  /* ---- çizim ---- */
  drawPuzzles(g, cx, cy) {
    const L = this.lv, t = this.t;
    const tx0 = Math.max(0, Math.floor(cx / TS)), tx1 = Math.min(L.w - 1, Math.floor((cx + VW) / TS));
    for (let ty = 0; ty < L.h; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const c = L.grid[ty][tx];
      if (c === '|' || c === ':') g.drawImage(PZ.gate[c === ':' ? 1 : 0], tx * TS - cx, ty * TS - cy);
      else if (c === 'Y') g.drawImage(PZ.door, tx * TS - cx, ty * TS - cy);
    }
    for (const l of L.lights) {
      g.fillStyle = 'rgba(127,240,255,0.16)'; g.beginPath(); g.arc(l.x + 8 - cx, l.y + 8 - cy, 13 + Math.sin(t * 0.07 + l.x) * 2, 0, 7); g.fill();
      g.drawImage(PZ.crystal, l.x + 2 - cx, l.y - cy);
    }
    for (const s of L.switches) {
      g.drawImage(PZ.sw[s.on ? 1 : 0], s.x - cx, s.y - 2 - cy);
      if (s.on && s.t < 400 && s.t > 30) { g.fillStyle = '#5cc26a'; g.fillRect(s.x + 2 - cx, s.y - 6 - cy, Math.round(12 * Math.min(1, s.t / s.time)), 2); }
    }
    for (const c of L.crates) g.drawImage(PZ.crate, Math.round(c.x - cx), Math.round(c.y - cy));
    for (const k of L.keys) if (!k.got) {
      g.fillStyle = 'rgba(255,224,102,0.22)'; g.beginPath(); g.arc(k.x + 6 - cx, k.y + 6 - cy, 10, 0, 7); g.fill();
      g.drawImage(PZ.key, k.x - cx, Math.round(k.y - cy + Math.sin(t * 0.1) * 2));
    }
    for (const n of L.npcs) {
      const talking = this.quip && this.quip.who === n.id, img = castSprite(n.id, t, talking);
      blit(g, img, n.x + 8 - img.width / 2 - cx, n.y + 16 - img.height - cy + (n.fly ? Math.sin(t * 0.08) * 3 : 0), this.p.x < n.x);
      if (Math.abs(this.p.x - n.x) < 60 && !talking) { g.fillStyle = '#ffd23f'; g.fillRect(n.x + 7 - cx, n.y + 6 - img.height - cy + Math.sin(t * 0.2) * 2, 2, 5); }
    }
  },
  drawLighting(g, cx, cy) {
    if (!this.lightC) this.lightC = mk(VW, VH);
    const l = this.lightC.getContext('2d'), L = this.lv, p = this.p, t = this.t;
    l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, VW, VH);
    l.fillStyle = 'rgba(10,6,24,0.88)'; l.fillRect(0, 0, VW, VH);
    l.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1) => {
      if (x < -r || x > VW + r || y < -r || y > VH + r) return;
      const gr = l.createRadialGradient(x, y, r * 0.15, x, y, r);
      gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      l.fillStyle = gr; l.beginPath(); l.arc(x, y, r, 0, 7); l.fill();
    };
    hole(p.x + 5 - cx, p.y + 6 - cy, 64 + Math.sin(t * 0.1) * 2);
    for (const n of L.lanterns) hole(n.x + 9 - cx, n.y + 8 - cy, n.lit ? 72 : 22, n.lit ? 1 : 0.5);
    for (const n of L.lights) hole(n.x + 8 - cx, n.y + 8 - cy, 46 + Math.sin(t * 0.07 + n.x) * 3, 0.9);
    for (const n of L.signs) hole(n.x + 8 - cx, n.y + 8 - cy, 20, 0.5);
    for (const n of L.pickups) if (!n.got) hole(n.x + 8 - cx, n.y + 8 - cy, 30, 0.8);
    for (const n of L.bigs) if (!n.got) hole(n.x + 8 - cx, n.y + 10 - cy, 26, 0.7);
    for (const n of L.keys) if (!n.got) hole(n.x + 6 - cx, n.y + 6 - cy, 24, 0.8);
    for (const s of this.shots) hole(s.x + 4 - cx, s.y + 4 - cy, 14, 0.5);
    for (const e of L.enemies) if (e.boss && e.alive) hole(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy, 60, 0.7);
    if (L.goal) hole(L.goal.x + 8 - cx, L.goal.y + 8 - cy, 60, 1);
    if (p.beam) {
      const [[x0, y0], [x1, y1], [x2, y2]] = this.beamPoly(p, cx, cy, 115);
      l.fillStyle = 'rgba(0,0,0,0.95)'; l.beginPath(); l.moveTo(x0, y0); l.lineTo(x1, y1); l.lineTo(x2, y2); l.closePath(); l.fill();
      hole(x0 + ((x1 + x2) / 2 - x0) * 0.55, y0 + ((y1 + y2) / 2 - y0) * 0.55, 50, 0.6);
    }
    l.globalCompositeOperation = 'source-over';
    g.drawImage(this.lightC, 0, 0);
  },
  drawPuzzleUI(c) {
    if (this.keysHeld > 0) { c.drawImage(PZ.key, 404, 14, 22, 22); text(c, `x${this.keysHeld}`, 430, 34, 15, '#ffd23f', 'left', 700); }
  },
});

/* Mağara düşmanları: yarasa (y) ve sarkıt (v) */
Enemy.prototype.cave = function (L, P, dx, dy) {
  if (this.type === 'y') {
    this.st = this.st || 'hang';
    if (this.st === 'hang') {
      this.y = this.hy;
      if (Math.abs(dx) < 72 && dy > 0 && dy < 130 && !P.p.dead) { this.st = 'dive'; this.dt = 0; this.dir = dx > 0 ? 1 : -1; this.depth = Math.min(dy + 4, 110); }
    } else if (this.st === 'dive') {
      this.dt++; this.x += this.dir * 1.7 + this.kx;
      this.y = this.hy + Math.sin(this.dt / 56 * Math.PI) * this.depth;
      if (L.solid(Math.floor((this.x + (this.dir > 0 ? this.w : 0)) / TS), Math.floor((this.y + this.h / 2) / TS))) this.dir *= -1;
      if (this.dt >= 56) { this.st = 'rest'; this.dt = 0; this.y = this.hy; }
    } else if (++this.dt > 70) this.st = 'hang';
    return true;
  }
  if (this.type === 'v') {
    this.st = this.st || 'hang';
    if (this.st === 'hang') {
      if (Math.abs(dx - 1) < 22 && dy > 0 && dy < 160 && !P.p.dead) { this.st = 'shake'; this.dt = 0; Sound.sfx('crumble'); }
    } else if (this.st === 'shake') {
      this.x = this.hx + (this.dt % 4 < 2 ? 1 : -1);
      if (++this.dt > 22) { this.st = 'fall'; this.x = this.hx; this.vy = 0; }
    } else {
      this.vy = Math.min(this.vy + 0.45, 8); this.y += this.vy;
      if (L.solid(Math.floor((this.x + 6) / TS), Math.floor((this.y + this.h) / TS)) || this.y > L.h * TS) {
        this.alive = false; this.dying = 0; P.burst(this.x + 6, this.y + this.h, '#9a90c0', 12, 2); Sound.sfx('break'); P.shake = 4;
      }
    }
    return true;
  }
  return false;
};
