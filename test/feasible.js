// Zor bölümler için "geçilebilir bir zamanlama var mı?" testi (düşmansız). Yayına girmez.
window.trySeg = function (levelId, ci, fromCol, toCol, wait) {
  Sound.muted = true; Input.clear();
  Game.save.lives = 3; Game.levelId = levelId; Game.sel = ci; Game.startLevel();
  const P = Game.play, L = P.lv;
  L.enemies.forEach(e => e.alive = false);
  let gy = 0; while (gy < 11 && !standable(L, fromCol, gy + 1)) gy++;
  P.p.x = fromCol * 16 + 3; P.p.y = (gy + 1) * 16 - P.p.h; P.p.safe = { x: P.p.x, y: P.p.y };
  let jh = 0, waited = 0, boarded = false;
  for (let f = 0; f < 1500; f++) {
    const p = P.p;
    if (p.hp < p.maxhp || p.dead) return false;
    if (p.x > toCol * 16 && p.onGround && !p.ride) return true;
    const front = p.x + p.w, feet = p.y + p.h, fx = Math.floor((front + 4) / TS), by = Math.floor((feet + 4) / TS);
    let right = true, jump = false;
    if (p.ride) {
      boarded = true; const m = p.ride; right = front < m.x + m.w - 3;
      const d = landingAhead(L, p, 3), still = Math.abs(m.dx) < 0.25 || m.axis === 'y';
      if (d && (front > m.x + m.w - 6 || d === 1) && (still || d <= 2)) { jump = true; right = true; }
    } else if (p.onGround) {
      const edge = !standable(L, fx, by) && !standable(L, fx, by + 1);
      if (p.vx > p.c.speed * 0.7 && !standable(L, Math.floor((front + 14) / TS), by) && L.tile(fx, by) === 'K') { right = false; Input.down.set('left', 1); }
      if (edge) {
        if (landingAhead(L, p, 3)) jump = true;
        else if (waited < wait) { right = false; waited++; }
        else jump = true;
      }
      if (L.solid(Math.floor((front + 6) / TS), Math.floor((feet - 4) / TS))) jump = true;
    } else {          // havada: altında basılacak yer varsa yavaşla (gerçek oyuncu gibi)
      const cx = Math.floor((p.x + p.w / 2) / TS);
      for (let ty = Math.floor(feet / TS); ty <= Math.floor((feet + 40) / TS); ty++) if (standable(L, cx, ty) && (p.vy > 0 || p.vx > 1.6)) right = false;
    }
    if (right) Input.down.set('right', 1); else Input.down.delete('right');
    if (!right && p.vx > 0.1) Input.down.set('left', 1); else Input.down.delete('left');
    if (jump && jh <= 0) { Input.hit.add('jump'); jh = 18; }
    if (jh > 0) { Input.down.set('jump', 1); jh--; } else Input.down.delete('jump');
    Game.update();
  }
  return false;
};
window.feasible = function (levelId, fromCol, toCol) {
  return CHARS.map((c, ci) => {
    for (let w = 0; w <= 360; w += 6) if (trySeg(levelId, ci, fromCol, toCol, w)) { Input.clear(); return `${c.id}:✓(${w})`; }
    Input.clear(); return `${c.id}:✗`;
  }).join(' ');
};
