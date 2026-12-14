'use strict';
/* Yıldız Taşı: dövüş ve telsiz sistemi. Play sınıfına yöntem olarak eklenir.
   C: saldır, Q: silah değiştir. Silah verileri data.js'te (WEAPONS). */
const ENEMY_HP = { g: 2, d: 3, b: 1, f: 2, s: 3, u: 4, y: 1, v: 1 };
const flashCache = new Map();
function flashOf(img) {
  let c = flashCache.get(img);
  if (!c) {
    c = mk(img.width, img.height); const g = c.getContext('2d');
    g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    flashCache.set(img, c);
  }
  return c;
}

Object.assign(Play.prototype, {
  initCombat() {
    const S = this.g.save;
    this.proj = []; this.swing = null; this.hitStop = 0; this.kills = 0; this.wflash = 0;
    this.weapons = WEAPONS.filter(w => (S.weapons || ['terlik']).includes(w.id));
    this.wsel = clamp(S.wsel || 0, 0, this.weapons.length - 1);
    this.charge = {}; for (const w of WEAPONS) this.charge[w.id] = w.max;
    this.quips = []; this.quip = null; this.evCount = {}; this.idleT = 0;
    this.lvQuips = (this.lv.D.quips || []).map(([col, lines]) => ({ x: col * TS, lines, done: false }));
  },
  curW() { return this.weapons[this.wsel]; },
  addWeapon(id) {
    const S = this.g.save;
    if (!S.weapons.includes(id)) S.weapons.push(id);
    this.weapons = WEAPONS.filter(w => S.weapons.includes(w.id));
    this.wsel = this.weapons.findIndex(w => w.id === id); S.wsel = this.wsel; writeSave(S);
    this.wflash = 90;
  },

  /* ---- saldırı girdisi (kahraman her karede çağırır) ---- */
  combatInput(p) {
    if (p.atkCD > 0) p.atkCD--;
    if (p.atkPose > 0) p.atkPose--;
    if (Input.tap('swap') && this.weapons.length > 1) {
      this.wsel = (this.wsel + 1) % this.weapons.length; this.g.save.wsel = this.wsel; this.wflash = 40;
      const W = this.curW(); Sound.sfx('swap'); this.say(W.name, p.x - 12, p.y - 14, W.color);
    }
    const W = this.curW();
    if (!W) return;
    if (W.type === 'beam') {
      p.beam = Input.held('attack') && this.charge.fener >= 1 && !p.dash;
      if (p.beam) { this.charge.fener -= W.cost; p.atkPose = 4; const A = this.aimDir(p, true); p.beamAim = A; p.aimKind = A.kind; }
      else if (Input.tap('attack')) { Sound.sfx('nope'); this.event('empty', 1, 1); }
      return;
    }
    p.beam = false;
    const want = Input.tap('attack') || (W.auto && Input.held('attack'));
    if (!want || p.atkCD > 0 || p.dash || p.pound) return;
    if (W.type === 'boomerang' && this.proj.some(q => q.k === 'kepce')) return;
    if (W.cost && this.charge[W.id] < W.cost) { if (Input.tap('attack')) { Sound.sfx('nope'); this.event('empty', 1, 1); } return; }
    this.charge[W.id] -= W.cost; p.atkCD = Math.round(W.cd * (p.c.quick ? 0.7 : 1)); p.atkPose = 10;
    const d = p.face, pw = p.c.power, M = this.aimDir(p, W.type !== 'melee'), A = M;   // A: nişan yönü
    p.aimKind = A.kind;
    const hx = p.x + p.w / 2 + (A.kind === 'up' ? 0 : d * 9), hy = p.y + (A.kind === 'up' ? -4 : A.kind === 'diag' ? 0 : A.kind === 'down' ? 14 : 6);
    if (W.type === 'melee') { this.swing = { t: 12, hit: new Set(), dmg: W.dmg * pw, kind: A.kind === 'diag' ? 'up' : A.kind }; Sound.sfx('swing'); }
    else if (W.type === 'shot') { this.proj.push({ k: 'su', x: hx - 3, y: hy - 1, w: 6, h: 5, vx: A.x * 5.4 + p.vx * 0.3, vy: A.y * 5.4 + (Math.random() - 0.5) * 0.5, t: 36, dmg: W.dmg, g: A.kind === 'side' ? 0.04 : 0.02 }); Sound.sfx('water'); }
    else if (W.type === 'throw') {
      const v = { side: [3.6, -1.6], diag: [2.8, -4.2], up: [0.8, -5.4] }[A.kind];
      this.proj.push({ k: 'tohum', x: hx - 4, y: hy - 4, w: 8, h: 8, vx: d * v[0] + p.vx * 0.4, vy: v[1], t: 160, dmg: W.dmg, g: 0.22, hits: 2, bounce: 4, hit: new Set() }); Sound.sfx('shoot');
    }
    else if (W.type === 'bubble') { this.proj.push({ k: 'balon', x: hx - 5, y: hy - 6, w: 11, h: 11, vx: A.x * 2.6 + p.vx * 0.3, vy: A.y * 2.6 - 0.25, t: 120, dmg: W.dmg }); Sound.sfx('bubble'); }
    else if (W.type === 'boomerang') { this.proj.push({ k: 'kepce', x: hx - 7, y: hy - 4, w: 14, h: 12, vx: A.x * 5.6, vy: A.y * 5.6, ax: A.x, ay: A.y, d, t: 0, dmg: W.dmg * pw, hit: new Set(), back: false, rot: 0 }); Sound.sfx('dash'); }
  },
  /* Nişan: ↑ yukarı, ↑ + yön çapraz, havadayken ↓ aşağı (yalnız yakın dövüşte; diğer silahlarda yana sayılır) */
  aimDir(p, noDown) {
    const up = Input.held('up'), side = Input.held('left') || Input.held('right');
    if (up) return side ? { x: p.face * 0.71, y: -0.71, kind: 'diag' } : { x: 0, y: -1, kind: 'up' };
    if (!noDown && Input.held('down') && !p.onGround) return { x: 0, y: 1, kind: 'down' };
    return { x: p.face, y: 0, kind: 'side' };
  },
  /* Işık Feneri ışığının köşeleri (nişana göre döner) */
  beamPoly(p, cx, cy, len = 74) {
    const A = p.beamAim || { x: p.face, y: 0 }, ang = Math.atan2(A.y, A.x || (A.y ? 0 : p.face));
    const x0 = p.x + p.w / 2 + A.x * 9 - cx, y0 = p.y + 6 + A.y * 10 - cy, spread = 0.26;
    return [[x0, y0], [x0 + Math.cos(ang - spread) * len, y0 + Math.sin(ang - spread) * len], [x0 + Math.cos(ang + spread) * len, y0 + Math.sin(ang + spread) * len]];
  },
  hitThings() { return false; },   // bulmacalar (şalterler) bunu genişletir

  /* ---- silahların her kare güncellenmesi ---- */
  updateCombat() {
    const p = this.p, L = this.lv, tink = p.c.tinker ? 1.5 : 1;
    for (const w of WEAPONS) if (w.max && !(w.type === 'beam' && p.beam)) this.charge[w.id] = Math.min(w.max, this.charge[w.id] + w.regen * tink);
    if (this.wflash > 0) this.wflash--;
    const hitBox = (box, dmg, dir, wid, set) => {
      let any = false;
      for (const e of L.enemies) if (e.alive && (!set || !set.has(e)) && overlap(box, e)) { if (set) set.add(e); if (this.hitEnemy(e, dmg, dir, wid)) any = true; }
      return any;
    };
    if (this.swing) {
      const s = this.swing; s.t--;
      if (s.t <= 10 && s.t >= 3 && !p.dead) {
        const box = s.kind === 'up' ? { x: p.x - 7, y: p.y - 24, w: 24, h: 26 }
          : s.kind === 'down' ? { x: p.x - 7, y: p.y + p.h - 6, w: 24, h: 22 }
          : { x: p.face > 0 ? p.x + p.w - 2 : p.x - 20, y: p.y - 6, w: 22, h: 22 };
        if (hitBox(box, s.dmg, p.face, 'terlik', s.hit) && s.kind === 'down' && !s.pogo) {
          s.pogo = true; p.vy = -5.4; p.bounced = true; p.canDouble = true; p.dashUsed = false; p.sq = 1.25;
          this.pow('ZIP!', p.x - 4, p.y + p.h, '#ff8fae'); this.event('pogo', 1, 1);
        }
        for (const sh of this.shots) if (!sh.friendly && overlap(box, sh)) {
          sh.friendly = true; sh.vx = s.kind === 'side' ? p.face * 3.6 : (sh.x > p.x ? 1.2 : -1.2); sh.vy = s.kind === 'down' ? 3 : -2.6 - (s.kind === 'up' ? 1.6 : 0); sh.t = 140;
          this.pow('GERİ!', sh.x, sh.y - 6, '#9ef0ff'); Sound.sfx('bump'); this.event('reflect', 1, 1);
        }
        this.hitThings(box, 'terlik');
      }
      if (s.t <= 0) this.swing = null;
    }
    if (p.beam && !p.dead) {
      const BA = p.beamAim || { kind: 'side' };
      const box = BA.kind === 'up' ? { x: p.x + p.w / 2 - 16, y: p.y - 72, w: 32, h: 72 }
        : BA.kind === 'diag' ? { x: p.face > 0 ? p.x + p.w - 2 : p.x - 56, y: p.y - 56, w: 58, h: 58 }
        : { x: p.face > 0 ? p.x + p.w : p.x - 70, y: p.y - 8, w: 70, h: 30 };
      if (this.t % 6 === 0) hitBox(box, WEAPONS.find(w => w.id === 'fener').dmg, p.face, 'fener');
      for (const sh of this.shots) if (!sh.friendly && overlap(box, sh)) { sh.t = 0; this.burst(sh.x + 4, sh.y + 4, '#fff6b0', 6, 1); }
      if (this.t % 2 === 0) this.parts.push({ x: box.x + Math.random() * box.w, y: box.y + Math.random() * box.h, vx: p.face * 0.6, vy: -0.2, life: 14, col: '#fff6b0', sz: 1 });
      if (this.t % 10 === 0) Sound.sfx('beam');
      this.hitThings(box, 'fener');
    }
    for (const q of this.proj) {
      if (q.k === 'su') {
        q.t--; q.vy += q.g; q.x += q.vx; q.y += q.vy;
        if (L.solid(Math.floor((q.x + 3) / TS), Math.floor((q.y + 3) / TS))) { q.t = 0; this.burst(q.x + 3, q.y + 3, '#9be3ff', 4, 1); }
        else if (hitBox(q, q.dmg, Math.sign(q.vx), 'su')) q.t = 0;
        for (const sh of this.shots) if (q.t > 0 && !sh.friendly && overlap(q, sh)) { sh.t = 0; q.t = 0; this.pow('FIŞŞ!', sh.x, sh.y - 4, '#9be3ff'); }
        if (q.t > 0 && this.hitThings(q, 'su')) q.t = 0;
      } else if (q.k === 'tohum') {
        q.t--; q.vy = Math.min(q.vy + q.g, 6);
        q.x += q.vx;
        if (L.solid(Math.floor((q.x + (q.vx > 0 ? 8 : 0)) / TS), Math.floor((q.y + 4) / TS))) { q.x -= q.vx; q.vx = -q.vx * 0.6; Sound.sfx('bump'); }
        q.y += q.vy;
        if (L.solid(Math.floor((q.x + 4) / TS), Math.floor((q.y + (q.vy > 0 ? 8 : 0)) / TS))) {
          q.y -= q.vy; q.vy = -q.vy * 0.55; q.vx *= 0.85; if (--q.bounce < 0) q.t = Math.min(q.t, 20);
        }
        for (const e of L.enemies) if (e.alive && !q.hit.has(e) && overlap(q, e)) {
          q.hit.add(e); this.hitEnemy(e, q.dmg, Math.sign(q.vx) || 1, 'cekirdek'); q.vy = -2.5; q.vx = -q.vx * 0.5; if (--q.hits <= 0) q.t = 0;
        }
        if (q.t > 0 && this.hitThings(q, 'cekirdek')) q.t = Math.min(q.t, 10);
      } else if (q.k === 'balon') {
        q.t--; q.vy -= 0.008; q.vx *= 0.985; q.x += q.vx; q.y += q.vy + Math.sin(this.t * 0.15) * 0.3;
        if (L.solid(Math.floor((q.x + 5) / TS), Math.floor((q.y + 5) / TS))) { q.t = 0; this.burst(q.x + 5, q.y + 5, '#d9f6ff', 6, 1); Sound.sfx('pop'); }
        for (const e of L.enemies) if (q.t > 0 && e.alive && !(e.bubbled > 0) && overlap(q, e)) {
          q.t = 0;
          if (e.onHit) e.onHit(this, q.dmg, Math.sign(q.vx) || 1, 'balon');
          else { e.bubbled = 220; e.flash = 4; this.pow('BLOP!', e.x + 6, e.y - 4, '#9fe8ff'); Sound.sfx('bubble'); }
        }
        if (q.t > 0 && this.hitThings(q, 'balon')) q.t = 0;
        if (q.t === 0) Sound.sfx('pop');
      } else if (q.k === 'kepce') {
        q.t++; q.rot += 0.45;
        if (!q.back) {
          const ax = q.ax ?? q.d, ay = q.ay ?? 0;
          q.vx -= ax * 0.22; q.vy -= ay * 0.22;
          if (q.vx * ax + q.vy * ay <= 0 || q.t > 40) { q.back = true; q.hit.clear(); }
        }
        else {
          const tx = p.x + p.w / 2 - (q.x + q.w / 2), ty = p.y + 6 - (q.y + q.h / 2), dl = Math.hypot(tx, ty) || 1;
          q.vx += tx / dl * 0.6; q.vy += ty / dl * 0.6;
          const sp = Math.hypot(q.vx, q.vy); if (sp > 6) { q.vx *= 6 / sp; q.vy *= 6 / sp; }
          if (dl < 12 || q.t > 150) q.t = 999;
        }
        q.x += q.vx; q.y += q.vy;
        hitBox(q, q.dmg, Math.sign(q.vx) || 1, 'kepce', q.hit);
        for (const sh of this.shots) if (!sh.friendly && overlap(q, sh)) { sh.t = 0; this.burst(sh.x + 4, sh.y + 4, '#fff', 6, 1.2); }
        this.hitThings(q, 'kepce');
        if (this.t % 8 === 0) Sound.sfx('whoosh');
      }
    }
    this.proj = this.proj.filter(q => q.k === 'kepce' ? q.t < 999 : q.t > 0);
  },

  hitEnemy(e, dmg, dir, wid) {
    if (!e.alive || e.iframe > 0) return false;
    if (e.onHit) return e.onHit(this, dmg, dir, wid);
    e.hp -= dmg; e.flash = 8; e.iframe = wid === 'su' ? 3 : 7;
    if (e.type !== 'b' && e.type !== 's') e.kx = dir * (wid === 'su' ? 0.8 : 2.4);
    const W = WEAPONS.find(w => w.id === wid);
    if (wid !== 'su' || Math.random() < 0.35) this.pow(W ? W.words[(Math.random() * W.words.length) | 0] : 'PAT!', e.x + e.w / 2, e.y - 2, W ? W.color : '#e6ddff');
    Sound.sfx(wid === 'su' ? 'splash' : 'hit');
    this.burst(e.x + e.w / 2, e.y + e.h / 2, wid === 'su' ? '#9be3ff' : '#ffffff', 5, 1.3);
    if (e.hp <= 0) this.defeat(e, dir); else if (wid !== 'su') this.hitStop = Math.max(this.hitStop, 2);
    return true;
  },
  pow(text, x, y, col) { this.texts.push({ text, x: x - 10, y, col, t: 36, pow: 1, rot: (Math.random() - 0.5) * 0.5 }); },

  /* ---- telsiz sohbetleri ---- */
  queue(lines) { for (const l of lines) this.quips.push(l); },
  event(name, chance = 1, limit = 2) {
    const n = this.evCount[name] || 0, pool = QUIPS[name];
    if (!pool || n >= limit || Math.random() > chance || this.quips.length > 1) return;
    this.evCount[name] = n + 1;
    this.queue([pool[(Math.random() * pool.length) | 0]]);
  },
  updateQuips() {
    const p = this.p;
    for (const q of this.lvQuips) if (!q.done && p.x > q.x) { q.done = true; this.queue(q.lines); }
    if (this.quip && --this.quip.t <= 0) this.quip = null;
    if (!this.quip && this.quips.length) {
      let [who, text] = this.quips.shift();
      const me = CHARS.find(c => c.id === p.id), friends = CHARS.filter(c => c.id !== p.id);
      if (who === '*') who = friends[(Math.random() * friends.length) | 0].id;
      if (who === '@') who = p.id;
      text = text.replace(/\{ad\}/g, me.name);
      this.quip = { who, text, t: 110 + text.length * 2.4 | 0 };
      Sound.sfx('radio');
    }
    if (p.onGround && Math.abs(p.vx) < 0.05 && !this.done) this.idleT++; else this.idleT = 0;
    if (this.idleT === 420) this.event('idle', 1, 3);
    if (this.t === 230) this.event('start', 1, 1);
  },

  /* ---- çizim ---- */
  drawCombat(g, cx, cy) {
    const p = this.p;
    for (const q of this.proj) {
      if (q.k === 'su') g.drawImage(PSPR.su, Math.round(q.x - cx), Math.round(q.y - cy));
      else if (q.k === 'tohum') g.drawImage(PSPR.tohum, Math.round(q.x - cx), Math.round(q.y - cy));
      else if (q.k === 'balon') {
        const x = q.x + 5.5 - cx, y = q.y + 5.5 - cy;
        g.fillStyle = 'rgba(159,232,255,0.35)'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
        g.strokeStyle = '#d9f6ff'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#fff'; g.fillRect(Math.round(x - 3), Math.round(y - 3), 2, 2);
      }
      else { g.save(); g.translate(Math.round(q.x + q.w / 2 - cx), Math.round(q.y + q.h / 2 - cy)); g.rotate(q.rot * q.d); g.drawImage(WSPR.kepce, -9, -5); g.restore(); }
    }
    if (this.swing && !p.dead) {
      const s = this.swing, k = (12 - s.t) / 12, f = p.face;
      const [a0, a1, hx, hy] = s.kind === 'up' ? [-3.0, -0.2, p.x + p.w / 2, p.y + 2]
        : s.kind === 'down' ? [0.3, 2.9, p.x + p.w / 2, p.y + p.h - 3] : [-1.9, 1.0, p.x + p.w / 2 + f * 5, p.y + 7];
      const a = a0 + k * (a1 - a0);
      g.save(); g.translate(Math.round(hx - cx), Math.round(hy - cy)); g.scale(f, 1);
      g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 14, a0, a); g.stroke();
      g.translate(Math.cos(a) * 12, Math.sin(a) * 12); g.rotate(a + 1.57); g.drawImage(WSPR.terlik, -8, -5);
      g.restore();
    }
    if (p.beam && !p.dead) {
      const [[x0, y0], [x1, y1], [x2, y2]] = this.beamPoly(p, cx, cy), gr = g.createLinearGradient(x0, y0, (x1 + x2) / 2, (y1 + y2) / 2);
      gr.addColorStop(0, 'rgba(255,246,176,0.75)'); gr.addColorStop(1, 'rgba(255,246,176,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.closePath(); g.fill();
      const A = p.beamAim || { x: p.face, y: 0 };
      g.save(); g.translate(Math.round(x0), Math.round(y0)); g.rotate(Math.atan2(A.y, Math.abs(A.x) || (A.y ? 0 : 1)) * p.face); g.scale(p.face, 1);
      g.drawImage(WSPR.fener, -10, -4, 12, 8); g.restore();
    } else if (p.atkPose > 0 && !this.swing && this.curW()) {
      const W = this.curW(), img = WSPR[W.id], f = p.face, up = p.aimKind === 'up', dg = p.aimKind === 'diag';
      if (W.type !== 'boomerang' || !this.proj.some(q => q.k === 'kepce')) {
        g.save(); g.translate(Math.round(p.x + p.w / 2 + (up ? 4 : f * 11) - cx), Math.round(p.y + (up ? -8 : dg ? -3 : 3) - cy)); g.scale(f, 1);
        if (up || dg) g.rotate(up ? -1.57 : -0.78);
        g.drawImage(img, -4, 0, img.width * 0.7, img.height * 0.7); g.restore();
      }
    }
  },
  drawCombatUI(c) {
    const W = this.curW();
    if (W) {
      const hl = this.wflash > 0 && (this.wflash >> 3) % 2;
      panel(c, 246, 6, 150, 46, hl ? 'rgba(255,210,63,0.9)' : 'rgba(29,22,56,0.72)', W.color);
      const img = WSPR[W.id]; c.drawImage(img, 258, 16, img.width * 1.6, img.height * 1.6);
      text(c, W.name, 292, 28, 14, hl ? '#2a1b33' : '#fff', 'left', 700);
      if (W.max) {
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(292, 35, 66, 7);
        c.fillStyle = W.color; c.fillRect(292, 35, 66 * this.charge[W.id] / W.max, 7);
      } else text(c, 'sınırsız', 292, 44, 11, hl ? '#4a3a5a' : '#cfc5ef');
      if (this.weapons.length > 1) text(c, `{tus:silah} ${this.wsel + 1}/${this.weapons.length}`, 386, 44, 11, hl ? '#4a3a5a' : '#e6ddff', 'right');
    }
    if (this.quip) {
      const q = this.quip, sp = SPEAKERS[q.who] || SPEAKERS.anlatici, a = Math.min(1, q.t / 12);
      c.globalAlpha = a;
      panel(c, 12, 284, 470, 68, 'rgba(29,22,56,0.9)', sp.color);
      const img = speakerSprite(q.who, this.t), s = Math.min(2.4, 50 / img.height);
      c.drawImage(img, 44 - img.width * s / 2, 318 - img.height * s / 2, img.width * s, img.height * s);
      text(c, sp.name + ' · telsiz', 78, 304, 13, sp.color, 'left', 700);
      wrap(c, q.text, 390, 14).slice(0, 2).forEach((l, i) => text(c, l, 78, 322 + i * 18, 14, '#fff'));
      c.globalAlpha = 1;
    }
  },
});
