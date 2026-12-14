// Hafıza sistemi senaryo testleri (yayına girmez). Oyuncunun önizleme kaydı test sonunda geri yazılır.
window.memTests = function () {
  const KEY = 'yildiz-tasi-v2', keep = localStorage.getItem(KEY), R = {}, all = (q) => JSON.stringify(q);
  Sound.muted = true; Game.instant = true; Game.trans = null;
  const fresh = (pov = 'goko', step = 5) => { Game.save = freshSave(); Game.save.pov = pov; Game.save.step = step; };
  // bir sahneyi oynat; seçimlerde pick(opts) ile seç; söylenen satırları döndür
  const play = (id, pick) => {
    Game.scene = 'story'; Game.story = { id, i: 0, shown: 0, D: STORY[id] }; DLG.prep(Game.story);
    const out = []; let g = 0;
    while (g++ < 800) {
      const st = Game.story; if (st.id !== id) break;
      if (st.choice) { const o = (pick && pick(st.choice.opts)) || st.choice.opts[st.choice.opts.length - 1]; DLG.pick(st, o); continue; }
      if (!st.cur) break;
      out.push(st.cur[0] + ': ' + st.cur[1]); st.i++; DLG.settle(st);
    }
    return out;
  };
  const byText = (frag) => (opts) => opts.find(o => o.t.includes(frag));
  try {
    // 1) NPC'ye ilgi gösterildi: Pıtırcık sonraki sahnede hatırlar
    fresh('eftu');
    let picked = false;
    play('tolga1', opts => { if (!picked) { const o = opts.find(o => o.t.includes('kaç yıldır')); if (o) { picked = true; return o; } } return opts.find(o => o.end) || opts[0]; });
    let L = play('mektup2');
    R['1_npc_hatirlar'] = L.some(l => l.includes('kaç yıldır postacı olduğumu sormuştunuz'));
    // 2) NPC görmezden gelindi: farklı karşılaşma (Pıtırcık ve Fidan)
    fresh('eftu');
    play('tolga1', opts => opts.find(o => o.end) || opts[opts.length - 1]);
    L = play('mektup2');
    R['2_npc_ihmal_pitircik'] = L.some(l => l.includes('Kimse bir şey sormaz')) && !L.some(l => l.includes('sormuştunuz'));
    play('ara2', opts => opts.find(o => o.end) || opts[0]);
    L = play('ara7');
    R['2_npc_ihmal_fidan'] = L.some(l => l.includes('dinlemeden gittiğinizi')) && !L.some(l => l.includes('sizi çok sevmiş'));
    // 8) yaşanmamış olay söylenmez
    fresh('mete');
    R['8_bos_gecmis'] = MEM.storyLines('gecmis').length === 0;
    R['8_bos_boss'] = MEM.storyLines('boss:duman').length === 0 && MEM.storyLines('final').length === 0;
    // 4) aynı çukura üç kez düşmek: üçüncüde tepki, ilk ikisinde yok
    fresh('goko', 3);
    Game.levelId = '1-1'; Game.sel = 0; Game.startLevel(); let P = Game.play;
    P.p.x = 60 * TS; const pitLines = () => P.quips.concat(P.quip ? [[P.quip.who, P.quip.text]] : []);
    P.quipGap = 0; P.quips = []; P.quip = null; P.event('pit', 0.6, 2); P.quipGap = 0; P.quips = []; P.quip = null; P.event('pit', 0.6, 2);
    const afterTwo = pitLines().some(l => Object.values(MEM_PIT.lines).flat().includes(l[1]));
    P.quips = []; P.quip = null; P.event('pit', 0.6, 2);
    const q3 = pitLines();
    R['4_ayni_cukur'] = !afterTwo && q3.length === 2 && q3.every(l => MEM_PIT.lines[l[0]] && l[0] !== 'goko');
    R['4_kayit'] = MEM.lv('1-1').spot[Math.floor(60 / 5)] === 3 && MEM.get().ep.some(e => e.k === 'ayni_cukur');
    // 5) gizli alan: sonraki kısımda/sahnede gönderme
    fresh('esref', 3);
    Game.levelId = '1-1'; Game.startLevel(); P = Game.play;
    let found = null; for (let y = 0; y < P.lv.h && !found; y++) for (let x = 0; x < P.lv.w; x++) if (P.lv.grid[y][x] === 'I') { found = [x, y]; break; }
    if (found) P.hitBlock(found[0], found[1]);
    R['5_gizli_kayit'] = !!found && MEM.lv('1-1').gizli === 1;
    R['5_ayni_adimda_yok'] = !MEM.past('gizli').length;           // aynı adımda "geçmiş" sayılmaz
    Game.save.step = 6;
    const gl = MEM.storyLines('gecmis');
    R['5_sonra_gonderme'] = gl.length === 2 && gl.every(l => l[1].includes('Bahçe Yolu') && l[0] !== 'esref');
    // 3) boss: kazan, sonra yeniden karşılaşınca tanısın; önünde düşünce özel konuşma
    fresh('goko', 10);
    const bossFight = (die) => {
      Game.levelId = '2-3'; Game.sel = 1; Game.startLevel(); P = Game.play;
      const B = P.lv.enemies.find(e => e.boss); P.p.x = B.x - 70; P.p.y = B.y + B.h - P.p.h - 2; P.p.inv = 999;
      let f = 0; while (B.state === 'wait' && f++ < 60) Game.update();
      const startQ = P.quips.slice();
      let deathQ = [], backQ = [];
      if (die) {
        P.p.inv = 0; P.quips = []; P.quip = null; P.loseLife(); deathQ = P.quips.slice();
        for (let k = 0; k < 10; k++) Game.update();                       // boss savaşı baştan kurar
        P.quips = []; P.quip = null; P.p.x = B.x - 70; P.p.y = B.y + B.h - P.p.h - 2; P.p.inv = 999;
        f = 0; while (B.state === 'wait' && f++ < 60) Game.update();
        backQ = P.quips.slice();
      }
      f = 0; while (B.alive && f++ < 3000) { if (f % 15 === 0) { B.iframe = 0; P.hitEnemy(B, 6, 1, 'terlik'); } P.p.inv = 99; Game.update(); }
      return { startQ, deathQ, backQ };
    };
    const first = bossFight(true);
    R['3_olumden_donunce_tanir'] = first.backQ.some(l => l[0] === 'duman' && l[1].includes('Geçen sefer 1 kere'));
    R['3_ilk_karsilasma_tanimaz'] = !first.startQ.some(l => l[1].includes('TEKRAR') || l[1].includes('Geçen sefer'));
    R['3_boss_onunde_olum'] = first.deathQ.filter(l => MEM_BOSSDEATH.lines[l[0]]).length === 2 && !first.deathQ.some(l => l[0] === 'eftu') && MEM.boss('duman').olum === 1;   // öndeki: Eftu
    R['3_kazandi'] = MEM.boss('duman').yen === 1;
    const second = bossFight(false);
    R['3_ikinci_karsilasma_tanir'] = second.startQ.some(l => l[0] === 'duman' && l[1].includes('TEKRAR MI'));
    const sl = MEM.storyLines('boss:duman');
    R['3_hikayede_boss_hatirlar'] = sl.length === 0 || sl.some(l => l[0] === 'duman');   // 1 ölüm: "çok deneme" eşiği 2, ilk deneme değil
    // 7) öndeki kahramana göre: konuşan hiçbir zaman öndeki kahraman değil
    let ok7 = true;
    for (const lead of ['goko', 'eftu', 'mete', 'esref']) for (let k = 0; k < 20; k++) for (const l of MEM.exchange(MEM_PIT, { n: 3 }, lead)) if (l[0] === lead || !MEM_PIT.lines[l[0]].includes(l[1])) ok7 = false;
    R['7_karaktere_ozel'] = ok7;
    // 6) kayıt ve yükleme: hafıza aynen korunur
    writeSave(Game.save);
    const before = all(Game.save.mem), loaded = loadSave();
    R['6_kayit_yukle'] = all(loaded.mem) === before && loaded.mem.boss.duman.yen === 2 && loaded.mem.boss.duman.gor === 3;
    // eski kayıt uyumu: mem alanı olmayan kayıt
    Game.save = { ...freshSave(), step: 3 }; delete Game.save.mem;
    R['eski_kayit_uyumu'] = MEM.storyLines('gecmis').length === 0 && !!MEM.get().lv;
  } catch (e) { R.hata = e.message + ' @ ' + e.stack.split('\n').slice(1, 3).join(' | '); }
  Input.clear(); Game.instant = false; Game.trans = null;
  if (keep === null) localStorage.setItem(KEY, JSON.stringify(freshSave())); else localStorage.setItem(KEY, keep);
  Game.save = loadSave(); Game.toTitle();
  return R;
};
