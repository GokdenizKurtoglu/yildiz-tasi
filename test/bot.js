// Otomatik test oyuncusu: bölümlerin her karakterle bitirilebildiğini kontrol eder. Yayına girmez.
window.standable = (L, tx, ty) => { const t = L.tile(tx, ty), u = L.tile(tx, ty - 1); return (L.solid(tx, ty) || t === '=' || t === 'K') && !L.solid(tx, ty - 1) && u !== '^' && t !== '^'; };
window.landingAhead = (L, p, maxD) => { const front = p.x + p.w, feet = p.y + p.h; for (let d = 1; d <= maxD; d++) { const tx = Math.floor((front + d * 16 - 8) / TS); for (let ty = Math.floor((feet - 40) / TS); ty <= Math.floor((feet + 60) / TS); ty++) if (standable(L, tx, ty)) return d; } return 0; };
window.sim = function (levelId, ci, maxF = 60 * 150) {
  Sound.muted = true; Input.clear();
  Game.save.lives = 3; Game.levelId = levelId; Game.sel = ci; Game.startLevel();
  let jh = 0, f = 0, maxX = 0, log = [], lastHp = Game.play.p.hp;
  for (; f < maxF && Game.scene === 'play'; f++) {
    const P = Game.play, p = P.p, L = P.lv;
    if (P.over) break;
    let right = true, jump = false;
    if (!P.done && !p.dead) {
      const front = p.x + p.w, feet = p.y + p.h, fx = Math.floor((front + 4) / TS), by = Math.floor((feet + 4) / TS);
      if (p.ride) {
        const m = p.ride; right = front < m.x + m.w - 3;
        const d = landingAhead(L, p, 3), still = Math.abs(m.dx) < 0.25 || m.axis === 'y';
        if (d && (front > m.x + m.w - 6 || d === 1) && (still || d <= 2)) { jump = true; right = true; }
      } else if (p.onGround) {
        const edge = !standable(L, fx, by) && !standable(L, fx, by + 1);
        if (edge) {
          const d = landingAhead(L, p, 3);
          if (d) jump = true;
          else {
            const m = L.movers.find(m => (m.axis === 'x' ? m.x <= front + 24 && m.dx <= 0.3 : m.x <= front + 30) && m.x + m.w > front + 6 && m.y > feet - 36 && m.y < feet + 20);
            if (m) jump = true; else right = false;
          }
        }
        const wall = L.solid(Math.floor((front + 6) / TS), Math.floor((feet - 4) / TS));
        const sp = [10, 22].some(d => L.tile(Math.floor((front + d) / TS), Math.floor((feet - 2) / TS)) === '^');
        const en = L.enemies.some(e => e.alive && e.x - front < 30 && e.x + e.w > p.x - 4 && Math.abs(e.y - p.y) < 30);
        if (wall || sp || en) jump = true;
      } else if (ci === 0 && p.vy > 1 && p.canDouble && !landingAhead(L, p, 2)) Input.hit.add('jump');
    }
    if (right) Input.down.set('right', 1); else Input.down.delete('right');
    if (!right && !p.ride && p.vx > 0.15) Input.down.set('left', 1); else Input.down.delete('left');
    if (jump && jh <= 0) { Input.hit.add('jump'); jh = 18; }
    if (jh > 0) { Input.down.set('jump', 1); jh--; } else Input.down.delete('jump');
    Game.update();
    if (Game.play) {
      const q = Game.play.p;
      maxX = Math.max(maxX, q.x);
      if (q.hp < lastHp && log.length < 6) log.push(`${(q.x / 16) | 0},${(q.y / 16) | 0}`);
      lastHp = q.hp;
    }
  }
  Input.clear();
  const P = Game.play;
  return `${levelId} ${CHARS[ci].id}: ${Game.scene === 'clear' ? 'BİTTİ' : 'kaldı'} ölüm ${P ? P.deaths : '?'} x ${(maxX / 16) | 0}/${P ? P.lv.w : ''} hasar: ${log.join(' ')}`;
};
window.simAll = () => { const out = []; for (const lv of Object.keys(LEVELS)) for (let c = 0; c < 4; c++) out.push(sim(lv, c)); Game.toTitle(); return out; };
