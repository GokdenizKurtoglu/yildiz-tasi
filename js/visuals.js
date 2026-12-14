'use strict';
/* Yıldız Taşı: görsel cilalar (Geliştirme Aşaması 1).
   Ölüm ve yeniden doğma animasyonu, sahne geçişleri, temaya özel ortam parçacıkları,
   boss sinema efektleri (çubuklar, yakınlaştırma, isim kartı, ağır çekim), ana menü ve karakter seçimi cilası.
   Mevcut sistemleri sarar; hiçbirini silmez. Testlerde anında geçiş için Game.instant = true yapılabilir. */

/* ---- yeni ses efektleri ---- */
{
  const sf = Sound.sfx;
  Sound.sfx = function (n) {
    if (n === 'respawn') this.seq([523, 784, 1047, 1568], 0.05, 'triangle', 0.05);
    else if (n === 'wipe') this.tone(300, 0.25, 'sine', 0.025, -200);
    else if (n === 'cine') { this.seq([110, 0, 147, 0, 131], 0.1, 'sawtooth', 0.05); }
    else sf.call(this, n);
  };
}

/* ---- kahraman: ölüm ve yeniden doğma ---- */
const AMB = {
  bahce: { n: 14, kind: 'leaf', cols: ['#8ee06a', '#ff8fae', '#ffffff'] },
  orman: { n: 16, kind: 'leaf', cols: ['#6cc08a', '#a6f0b0', '#ffe066'] },
  koru: { n: 18, kind: 'fly', cols: ['#d9ff8a', '#fff6b0'] },
  magara: { n: 20, kind: 'mote', cols: ['#9ff0ff', '#d9b3ff'] },
  bulut: { n: 14, kind: 'spark', cols: ['#ffffff', '#fff6c0', '#ffd0e8'] },
  kule: { n: 16, kind: 'ember', cols: ['#ffb627', '#ff8a5a', '#ffe066'] },
};
Object.assign(Play.prototype, {
  drawDeath(g, p, cx, cy) {
    const img = SPR.chars[p.id].hurt[0], x = p.x + 5 - cx, y = p.y + 4 - cy;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(p.dead * 0.22 * (p.face || 1)); g.drawImage(img, -10, -11); g.restore();
    for (let i = 0; i < 3; i++) {
      const an = this.t * 0.15 + i * 2.1;
      g.fillStyle = '#ffe066'; g.fillRect(Math.round(x + Math.cos(an) * 9), Math.round(y - 13 + Math.sin(an) * 3), 2, 2);
    }
  },
  drawSpawn(g, p, cx, cy) {
    const k = 1 - p.spawn / 32, img = SPR.chars[p.id].idle[0], x = p.x + 5 - cx, w = 14 * (1 - k) + 2;
    g.fillStyle = `rgba(255,246,176,${0.55 * (1 - k)})`; g.fillRect(Math.round(x - w / 2), 0, Math.round(w), Math.round(p.y + p.h - cy));
    g.globalAlpha = 0.3 + 0.7 * k; blitSq(g, img, p.x - 5 - cx, p.y - 6 - cy, p.face < 0, 0.25 + 0.75 * k); g.globalAlpha = 1;
  },
  updateFx() {
    const p = this.p;
    if (p.spawn > 0) {
      p.spawn--;
      if (p.spawn % 3 === 0) this.parts.push({ x: p.x + Math.random() * 10, y: p.y + Math.random() * 16, vx: 0, vy: -0.6, life: 18, col: '#fff6b0', sz: 1 });
    }
    if (p.dead === 70) { this.burst(p.x + 5, p.y + 6, '#ffffff', 16, 2); Sound.sfx('pop'); }
    if (this.flashT > 0) this.flashT--;
    this.updateAmbient();
    this.checkCine();
    if (this.cine && ++this.cine.t > 150) this.cine = null;
  },

  /* ---- ortam parçacıkları ---- */
  newAmb(A, init) {
    const k = A.kind;
    const a = { x: Math.random() * VW, y: init ? Math.random() * VH : (k === 'ember' ? VH + 4 : k === 'leaf' ? -6 : Math.random() * VH),
      z: 0.4 + Math.random() * 0.6, t: 0, ph: Math.random() * 6, life: 600 + Math.random() * 600, col: A.cols[(Math.random() * A.cols.length) | 0], vx: 0, vy: 0 };
    if (k === 'leaf') { a.vx = -0.2 - Math.random() * 0.3; a.vy = 0.3 + Math.random() * 0.3; }
    else if (k === 'ember') a.vy = -0.3 - Math.random() * 0.4;
    else if (k === 'spark') { a.vx = -0.1; a.vy = -0.05; }
    return a;
  },
  updateAmbient() {
    const A = AMB[this.lv.theme];
    if (!A) return;
    if (!this.amb) { this.amb = []; this.lastCam = { x: this.cam.x, y: this.cam.y }; for (let i = 0; i < A.n; i++) this.amb.push(this.newAmb(A, true)); }
    const dx = this.cam.x - this.lastCam.x, dy = this.cam.y - this.lastCam.y;
    this.lastCam = { x: this.cam.x, y: this.cam.y };
    for (const a of this.amb) {
      a.t++; a.x += a.vx - dx * a.z; a.y += a.vy - dy * a.z;
      if (A.kind === 'leaf') a.x += Math.sin(a.t * 0.05 + a.ph) * 0.4;
      if (A.kind === 'fly' || A.kind === 'mote') { a.x += Math.sin(a.t * 0.03 + a.ph) * 0.3; a.y += Math.cos(a.t * 0.025 + a.ph) * 0.25; }
      if (a.x < -10) a.x += VW + 20; else if (a.x > VW + 10) a.x -= VW + 20;
      if (a.y > VH + 10 || a.y < -12 || a.t > a.life) Object.assign(a, this.newAmb(A, false));
    }
  },
  drawAmbient(g) {
    const A = AMB[this.lv.theme];
    if (!A || !this.amb) return;
    for (const a of this.amb) {
      const x = Math.round(a.x), y = Math.round(a.y);
      if (A.kind === 'leaf') { g.fillStyle = a.col; g.fillRect(x, y, 2, 1); g.fillRect(x + ((a.t >> 4) % 2), y + 1, 1, 1); }
      else if (A.kind === 'fly') {
        const on = Math.sin(a.t * 0.08 + a.ph) > 0;
        if (on) { g.fillStyle = 'rgba(217,255,138,0.22)'; g.fillRect(x - 1, y - 1, 3, 3); }
        g.fillStyle = on ? a.col : 'rgba(217,255,138,0.25)'; g.fillRect(x, y, 1, 1);
      } else if (A.kind === 'spark') {
        if (((a.t + a.ph * 10) | 0) % 40 < 20) { g.fillStyle = a.col; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      } else { g.globalAlpha = 0.65; g.fillStyle = a.col; g.fillRect(x, y, 1, A.kind === 'ember' && a.t % 20 < 10 ? 2 : 1); g.globalAlpha = 1; }
    }
  },

  /* ---- boss sinema efektleri ---- */
  checkCine() {
    this.cineSeen = this.cineSeen || {};
    const list = [];
    if (this.bossRef) list.push(['duman', [this.bossRef], 'Çavuş Duman', 'Kont Pus\'un en sadık ve en gürültülü askeri']);
    if (this.windBosses && this.windBosses.length) list.push(['ruzgar', this.windBosses, 'Rüzgâr Kardeşler', 'Esinti ve Bora. Kavga etmedikleri tek an: şimdi']);
    if (this.pusBoss) list.push(['pus', [this.pusBoss], 'Kont Pus', 'Sis Kulesi\'nin efendisi. Gece lambalarını sever']);
    for (const [k, bs, name, sub] of list) {
      if (!this.cineSeen[k] && bs.some(b => b.state !== 'wait')) { this.cineSeen[k] = 1; this.cine = { t: 0, name, sub, b: bs[0] }; Sound.sfx('cine'); }
      if (!this.cineSeen[k + '!'] && bs.every(b => b.state === 'defeat' || b.state === 'dead')) { this.cineSeen[k + '!'] = 1; this.slowmo = 80; this.flashT = 14; }
    }
  },
  camZoom() {
    const C = this.cine;
    if (!C) return null;
    const k = C.t < 20 ? C.t / 20 : C.t > 120 ? Math.max(0, (150 - C.t) / 30) : 1, b = C.b;
    return { z: 1 + 0.18 * k, fx: b.x + b.w / 2 - this.cam.x, fy: b.y + b.h / 2 - this.cam.y };
  },
  drawCine(c) {
    if (this.flashT > 0) { c.fillStyle = `rgba(255,255,255,${this.flashT / 14 * 0.7})`; c.fillRect(0, 0, 640, 360); }
    const C = this.cine;
    if (!C) return;
    const k = C.t < 20 ? C.t / 20 : C.t > 120 ? Math.max(0, (150 - C.t) / 30) : 1, bh = Math.round(34 * k);
    c.fillStyle = '#0c0818'; c.fillRect(0, 0, 640, bh); c.fillRect(0, 360 - bh, 640, bh);
    if (C.t > 16 && C.t < 140) {
      const a = Math.min(1, (C.t - 16) / 12, (140 - C.t) / 12), sx = (1 - a) * 40;
      c.globalAlpha = a;
      c.fillStyle = 'rgba(12,8,24,0.7)'; c.fillRect(0, 196, 640, 52);
      text(c, C.name.toUpperCase(), 320 + sx, 228, 30, '#ffd23f', 'center', 700);
      text(c, C.sub, 320 - sx, 244, 13, '#e6ddff', 'center');
      c.globalAlpha = 1;
    }
  },
});
{
  const upd = Play.prototype.update, lose = Play.prototype.loseLife, haz = Play.prototype.hazard, draw = Play.prototype.draw;
  Play.prototype.loseLife = function () { lose.call(this); if (!this.over) { this.p.spawn = 32; Sound.sfx('respawn'); } };
  Play.prototype.hazard = function () {
    const was = this.p.dead; haz.call(this);
    if (!this.p.dead && !was) { this.p.spawn = 22; Sound.sfx('respawn'); }
  };
  Play.prototype.update = function () {
    if (this.slowmo > 0) { this.slowmo--; if (this.slowmo % 2) { this.updateFx(); return; } }
    upd.call(this);
    this.updateFx();
  };
  Play.prototype.draw = function (g) { draw.call(this, g); this.drawAmbient(g); };
}

/* ---- sahne geçişleri: daire şeklinde kapanıp açılır ---- */
{
  const G = Game, rs = G.runStep, sl = G.startLevel, ld = G.levelDone, tt = G.toTitle, upd = G.update, drw = G.draw, st = G.start;
  G.start = function () { st.call(this); this.started = true; this.trans = { t: 0, phase: 'open', fn: null }; };
  if (G.save && G.t !== undefined && G.scene) G.started = true;   // oyun bu dosyadan önce başladıysa
  G.wipe = function (fn) {
    if (this.instant || !this.started) { if (this.instant) this.trans = null; fn.call(this); return; }
    if (this.trans && this.trans.phase === 'close') { this.trans.fn = fn; return; }
    this.trans = { t: 0, phase: 'close', fn }; Sound.sfx('wipe');
  };
  G.runStep = function () { this.wipe(() => rs.call(this)); };
  G.startLevel = function () { this.wipe(() => sl.call(this)); };
  G.levelDone = function (r) { if (this.trans && this.trans.phase === 'close') return; this.wipe(() => ld.call(this, r)); };
  G.toTitle = function () { if (this.scene === 'title') { tt.call(this); return; } this.wipe(() => tt.call(this)); };
  G.update = function () {
    const T = this.trans;
    if (T) {
      T.t++;
      if (T.phase === 'close') {
        if (T.t >= 16) { T.phase = 'open'; T.t = 0; Input.clear(); if (T.fn) T.fn.call(this); }
        Input.endFrame(); return;
      }
      if (T.t >= 18) this.trans = null;
    }
    upd.call(this);
  };
  G.draw = function () {
    drw.call(this);
    const T = this.trans;
    if (!T) return;
    const k = T.phase === 'close' ? T.t / 16 : 1 - T.t / 18, R = Math.max(0, 390 * (1 - k));
    let cx = 320, cy = 180;
    if (this.scene === 'play' && this.play) { const p = this.play.p; cx = (p.x + 5 - this.play.cam.x) * 2; cy = (p.y + 6 - this.play.cam.y) * 2; }
    ctx.fillStyle = '#0c0818'; ctx.beginPath(); ctx.rect(0, 0, 640, 360); ctx.arc(cx, cy, R, 0, Math.PI * 2, true); ctx.fill('evenodd');
    if (R > 2) { ctx.strokeStyle = 'rgba(255,210,63,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); }
  };
}

/* ---- karakter seçimi: seçili kahraman hareketlerini sırayla gösterir ---- */
function selPreview(id, t) {
  const S = SPR.chars[id], k = t % 200;
  if (k < 70) return S.run6[(t / 5 | 0) % 6];
  if (k < 95) return S.jump[0];
  if (k < 110) return S.fall[(t >> 3) % 2];
  if (k < 140) return S.attack[k < 118 ? 0 : 1];
  const skill = { goko: S.jump[0], eftu: S.dash[(t >> 2) % 2], mete: S.pound[0], esref: S.throw[0] }[id];
  return k < 185 ? skill : S.idle[0];
}

/* ---- ana menü: temalar arasında yumuşak geçiş, dalgalanan başlık ---- */
{
  const TITLE_THEMES = ['bahce', 'orman', 'bulut', 'kule', 'koru'];
  Game.d_title = function () {
    const t = this.t, per = 540, i = Math.floor(t / per) % TITLE_THEMES.length, k = (t % per) / per;
    const scene = th => {
      drawScenery(th, t, t * 0.6);
      CHARS.forEach((c, n) => blit(bg, SPR.chars[c.id].run6[((t / 5 | 0) + n * 2) % 6], 214 + n * 24, 127 - (n % 2), false));
      blit(bg, SPR.merve[2 + ((t >> 4) % 2)], 22, 128, false);
      blit(bg, SPR.chars.melisa.idle[(t >> 5) % 2], 42, 126, false);
      blit(bg, SPR.chars.mert.idle[((t >> 5) + 1) % 2], 62, 126, false);
      const kx = ((t * 0.5) % 520) - 100;
      blit(bg, SPR.kont[(t % 120) < 6 ? 1 : 0], kx, 30 + Math.sin(t * 0.05) * 8, false);
    };
    scene(TITLE_THEMES[i]); ctx.drawImage(buf, 0, 0, 640, 360);
    if (k > 0.9) { scene(TITLE_THEMES[(i + 1) % TITLE_THEMES.length]); ctx.globalAlpha = (k - 0.9) / 0.1; ctx.drawImage(buf, 0, 0, 640, 360); ctx.globalAlpha = 1; }
    ctx.fillStyle = 'rgba(29,22,56,0.3)'; ctx.fillRect(0, 0, 640, 360);
    const by = Math.sin(t * 0.05) * 4;
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(320, 50 + by, 30 + Math.sin(t * 0.1) * 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    for (let s = 0; s < 6; s++) {
      const a = t * 0.03 + s * 1.05, r = 34 + Math.sin(t * 0.07 + s) * 4;
      ctx.fillStyle = s % 2 ? '#fff6b0' : '#ffd23f'; ctx.fillRect(Math.round(320 + Math.cos(a) * r), Math.round(50 + by + Math.sin(a) * r * 0.6), 3, 3);
    }
    bigSprite(ctx, SPR.shard, 296, 26 + by, 3);
    const title = 'Yıldız Taşı';
    ctx.font = `700 58px ${FONT}`;
    let x = 320 - ctx.measureText(title).width / 2;
    for (let n = 0; n < title.length; n++) {
      const ch = title[n], w = ctx.measureText(ch).width, y = 130 + Math.sin(t * 0.08 - n * 0.5) * 4;
      text(ctx, ch, x, y, 58, n % 2 ? '#ffe066' : '#ffd23f', 'left', 700); x += w;
    }
    text(ctx, 'Dört dostun büyük macerası', 320, 162, 20, '#ffffff', 'center');
    this.titleItems().forEach((it, n) => {
      const on = n === this.menu, y = 196 + n * 38, pulse = on ? Math.sin(t * 0.15) * 3 : 0;
      if (on) panel(ctx, 220 - pulse, y, 200 + pulse * 2, 34, 'rgba(255,210,63,0.95)', '#fff6b0');
      text(ctx, (on ? '▶ ' : '') + it.label, 320, y + 24, 19, on ? '#2a1b33' : '#ffffff', 'center', 700);
    });
    if (this.save.avo) { ctx.drawImage(SPR.avo, 22, 18, 15, 20); text(ctx, `${this.save.avo}`, 42, 35, 17, '#d8f7a6', 'left', 700); }
    const shards = FLOW.slice(0, this.save.step).filter(f => f.story && /^son/.test(f.story)).length;
    for (let s = 0; s < 4; s++) { ctx.globalAlpha = s < shards ? 1 : 0.25; ctx.drawImage(SPR.shard, 560 + s * 18, 18, 16, 16); }
    ctx.globalAlpha = 1;
    vignette(ctx);
  };
}
