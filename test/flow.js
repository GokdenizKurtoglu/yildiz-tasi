// Tüm akış testi: prolog'dan sona kadar her adımı hızlıca geçer. Yayına girmez.
// Kayıt korunur: testten önce oyuncunun kaydı kopyalanır, test bitince aynen geri yazılır.
// strat: 'first' | 'last' | 'random' (seçim noktalarında hangi seçeneğin seçileceği). Seçimler ve satır sorunları R'ye yazılır.
window.fullFlow = function (ci, strat = 'random') {
  const KEY = 'yildiz-tasi-v2', keep = localStorage.getItem(KEY), errs = [], log = [];
  const R = window.__flowR = { choices: 0, lines: 0, bad: [], picked: [] };
  Sound.muted = true; Game.instant = true; Game.trans = null;
  Game.save = freshSave(); Game.newGame(); Game.sel = ci;
  let guard = 0;
  try {
    while (Game.scene !== 'end' && guard++ < 400) {
      const sc = Game.scene;
      if (sc === 'pov') { Game.draw(); Game.povSel = ci; Input.hit.add('ok'); Game.update(); continue; }
      if (sc === 'story') {            // satır satır ilerle, seçimlerde stratejiye göre seç (zincirli sahneler de böyle geçer)
        let g = 0;
        while (Game.scene === 'story' && g++ < 3000) {
          const st = Game.story; DLG.prep(st);
          if (st.choice) {
            const o = st.choice.opts, k = strat === 'first' ? 0 : strat === 'last' ? o.length - 1 : (Math.random() * o.length) | 0;
            R.choices++; R.picked.push(st.id + ':' + o[k].t.slice(0, 24)); Game.draw(); DLG.pick(st, o[k]); continue;
          }
          if (st.cur) {
            R.lines++;
            if (!SPEAKERS[st.cur[0]]) R.bad.push('konuşan yok: ' + st.cur[0]);
            if (st.cur[1].length > 150) R.bad.push('uzun: ' + st.cur[1].slice(0, 40));
            if (/\{|\}/.test(st.cur[1])) R.bad.push('yer tutucu: ' + st.cur[1].slice(0, 40));
          }
          st.shown = 1e9; Game.draw(); Input.hit.add('ok'); Game.update();
        }
        continue;
      }
      if (sc === 'shop' || sc === 'clear') { if (sc === 'shop') Game.draw(); Game.advance(); continue; }
      if (sc === 'select') { Game.sel = ci; Game.startLevel(); continue; }
      if (sc === 'play') {
        const P = Game.play, L = P.lv; let f = 0;
        while (Game.scene === 'play' && f++ < 8000) {
          const p = P.p;
          for (const e of L.enemies) if (e.alive && e.boss) {
            if (e.state === 'wait' && f === 20) { p.x = e.x - 70; p.y = e.y + e.h - p.h - 2; p.vx = 0; p.vy = 0; }
            if (f % 20 === 0) { e.iframe = 0; P.hitEnemy(e, 6, 1, 'terlik'); }
          }
          if (!L.goal && f > 25) p.inv = 99;
          if (L.goal && !P.done && f > 30) { p.x = L.goal.x; p.y = L.goal.y; p.vx = 0; p.vy = 0; p.inv = 99; }
          if (f % 30 === 0) Input.hit.add('attack');
          Game.update(); if (f % 10 === 0) Game.draw();
        }
        log.push(P.levelId + (Game.scene === 'play' ? ':TAKILDI' : ''));
        if (Game.scene === 'play') break;
        continue;
      }
      if (sc === 'title') { errs.push('başlığa düştü, adım ' + Game.save.step); break; }
      Game.update(); Game.draw();
    }
  } catch (e) { errs.push(e.message + ' @ ' + e.stack.split('\n').slice(1, 3).join(' | ')); }
  Input.clear();
  const res = { scene: Game.scene, step: Game.save.step, levels: log.join(' '), errs, weapons: Game.save.weapons.join(',') };
  if (keep === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, keep);   // oyuncu kaydını geri koy
  Game.save = loadSave(); Game.instant = false; Game.trans = null; Game.toTitle();
  return res;
};
window.loadTests = () => Promise.all(['test/bot.js', 'test/feasible.js'].map(src => new Promise(r => { const s = document.createElement('script'); s.src = src + '?' + Date.now(); s.onload = r; document.head.appendChild(s); })));
