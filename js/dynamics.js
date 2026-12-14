'use strict';
/* Yıldız Taşı: oyun hissi ve dövüş dinamikleri (Oturum 3).
   - Kafa köşesi düzeltmesi: zıplarken bir karonun köşesine birkaç pikselle çarpınca kenardan kayıp geçersin.
   - Kamera düşerken aşağıyı önceden gösterir (oynanış koduna bağlı, play.js).
   - Vuruş kombosu: art arda vuruşlar sayılır, kombo bitince avokado ödülü.
   - Kritik vuruş: iki kat hasar (Mete'de daha sık). Ağır vuruşlar düşmanı kısa süre sersemletir.
   - Eftu atılırken terlikle vurursa etrafındaki her şeye çarpan bir dönme saldırısı yapar. */

/* ---- kafa köşesi düzeltmesi (yalnızca kahraman) ---- */
{
  const mb = moveBody;
  moveBody = function (b, L, dropping) {
    if (b.cornerFix && b.vy < 0) {
      const ty = Math.floor((b.y + b.vy) / TS), xl = Math.floor(b.x / TS), xr = Math.floor((b.x + b.w - 0.01) / TS);
      if (xl !== xr) {
        const sl = L.solid(xl, ty), sr = L.solid(xr, ty), y0 = Math.floor(b.y / TS), y1 = Math.floor((b.y + b.h - 0.01) / TS);
        const free = (nx) => { const a = Math.floor(nx / TS), c = Math.floor((nx + b.w - 0.01) / TS); for (let y = Math.min(ty, y0); y <= y1; y++) if (L.solid(a, y) || L.solid(c, y)) return false; return true; };
        if (sl && !sr) { const push = (xl + 1) * TS - b.x; if (push <= 4 && free(b.x + push)) b.x += push; }
        else if (sr && !sl) { const push = b.x + b.w - xr * TS; if (push <= 4 && free(b.x - push)) b.x -= push; }
      }
    }
    return mb(b, L, dropping);
  };
}

/* ---- kritik, sersemletme, vuruş kombosu ---- */
{
  const hitE = Play.prototype.hitEnemy, upd = Play.prototype.update, ui = Play.prototype.drawCombatUI, draw = Play.prototype.draw, ci = Play.prototype.combatInput;
  const HEAVY = new Set(['terlik', 'cekirdek', 'kepce', 'sapan']);
  Play.prototype.hitEnemy = function (e, dmg, dir, wid) {
    if (!e.alive) return false;
    const p = this.p, chance = p.id === 'mete' ? 0.16 : 0.08, crit = !e.boss && e.iframe <= 0 && !(e.bubbled > 0) && wid !== 'su' && wid !== 'fener' && Math.random() < chance;
    const hpBefore = e.hp, ok = hitE.call(this, e, crit ? dmg * 2 : dmg, dir, wid);
    if (!ok) return ok;
    const landed = e.boss ? true : e.hp < hpBefore || !e.alive;
    if (!landed) return ok;
    if (crit) { this.pow('KRİTİK!', e.x + e.w / 2 - 4, e.y - 14, '#ffd23f'); this.hitStop = Math.max(this.hitStop, 5); Sound.sfx('crit'); this.shake = Math.max(this.shake, 4); }
    if (!e.boss && e.alive && HEAVY.has(wid)) { e.stun = Math.max(e.stun || 0, crit ? 70 : 36); }
    const H = this.hc || (this.hc = { n: 0, t: 0, best: 0 });
    H.n++; H.t = 110; H.best = Math.max(H.best, H.n);
    if (H.n === 8) this.event('hitcombo', 1, 1);
    return ok;
  };
  Play.prototype.update = function () {
    upd.call(this);
    this.p.cornerFix = true;
    const H = this.hc;
    if (H && H.t > 0 && --H.t === 0) {
      if (H.n >= 4) {
        const k = Math.min(8, Math.floor(H.n / 3));
        for (let i = 0; i < k; i++) this.popAvo(this.p.x, this.p.y - 10, i * 4);
        this.say(`${H.n} vuruş! +${k}`, this.p.x - 14, this.p.y - 22, '#ffd23f'); Sound.sfx('combo');
      }
      H.n = 0;
    }
  };
  Play.prototype.drawCombatUI = function (c) {
    ui.call(this, c);
    const H = this.hc;
    if (H && H.n >= 2 && H.t > 0) {
      const pulse = 1 + Math.max(0, H.t - 100) / 20;
      c.globalAlpha = Math.min(1, H.t / 30);
      text(c, `${H.n} VURUŞ`, 320, 72 + 0, Math.round(18 * pulse), H.n >= 8 ? '#ff8fae' : H.n >= 4 ? '#ffd23f' : '#ffffff', 'center', 700);
      c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(280, 78, 80, 3); c.fillStyle = '#ffd23f'; c.fillRect(280, 78, 80 * H.t / 110, 3);
      c.globalAlpha = 1;
    }
  };
  Play.prototype.draw = function (g) {
    draw.call(this, g);
    const cx = Math.round(this.cam.x), cy = Math.round(this.cam.y);
    for (const e of this.lv.enemies) if (e.alive && e.stun > 0 && !e.boss) {   // sersem yıldızları
      for (let i = 0; i < 3; i++) {
        const a = this.t * 0.18 + i * 2.1, x = e.x + e.w / 2 + Math.cos(a) * 7 - cx, y = e.y - 4 + Math.sin(a) * 2 - cy;
        g.fillStyle = i % 2 ? '#fff6b0' : '#ffd23f'; g.fillRect(Math.round(x), Math.round(y), 2, 2);
      }
    }
  };
  /* Eftu: atılırken terlik = dönme saldırısı */
  Play.prototype.combatInput = function (p) {
    const W = this.curW();
    if (p.id === 'eftu' && p.dash > 0 && W && W.type === 'melee' && Input.tap('attack') && !this.swing) {
      this.swing = { t: 12, hit: new Set(), dmg: W.dmg * 1.5, kind: 'spin' }; p.atkPose = 10; Sound.sfx('swing'); Sound.sfx('dash');
      this.pow('VIIIN!', p.x - 6, p.y - 12, '#ffb627'); this.event('spin', 1, 1);
      return;
    }
    ci.call(this, p);
  };
}
/* Dönme saldırısının vuruş alanı: kahramanın her yanı */
{
  const uc = Play.prototype.updateCombat;
  Play.prototype.updateCombat = function () {
    const s = this.swing, p = this.p;
    if (s && s.kind === 'spin' && s.t <= 10 && s.t >= 2 && !p.dead) {
      const box = { x: p.x - 16, y: p.y - 10, w: p.w + 32, h: p.h + 16 };
      for (const e of this.lv.enemies) if (e.alive && !s.hit.has(e) && overlap(box, e)) { s.hit.add(e); this.hitEnemy(e, s.dmg, e.x > p.x ? 1 : -1, 'terlik'); }
      for (const sh of this.shots) if (!sh.friendly && overlap(box, sh)) { sh.t = 0; this.burst(sh.x + 4, sh.y + 4, '#ffffff', 6, 1.4); }
    }
    uc.call(this);
  };
}
/* Sersem düşman yerinde sayar */
Enemy.prototype.cave = (function (orig) {
  return function (L, P, dx, dy) {
    if (this.stun > 0) { this.stun--; this.x += this.kx; return true; }
    return orig.call(this, L, P, dx, dy);
  };
})(Enemy.prototype.cave);
{
  const sf = Sound.sfx;
  Sound.sfx = function (n) {
    if (n === 'crit') { this.tone(1200, 0.08, 'square', 0.06, 600); this.tone(160, 0.2, 'triangle', 0.12, -80); }
    else sf.call(this, n);
  };
}
