// NPC sistemi testleri (yayına girmez). Önizleme kaydı test sonunda geri yazılır.
window.npcTests = function () {
  const KEY = 'yildiz-tasi-v2', keep = localStorage.getItem(KEY), R = {};
  Sound.muted = true; Game.instant = true; Game.trans = null;
  const level = (id, lead = 0) => { Game.levelId = id; Game.sel = lead; Game.startLevel(); const P = Game.play; P.lv.enemies.forEach(e => { if (!e.boss) e.alive = false; }); return P; };
  // NPC'ye git, ↑ ile konuş, seçimlerde pick ile seç; söylenen satırları döndür
  const talk = (P, id, pick) => {
    const n = P.npc2.find(x => x.d.id === id); if (!n) return null;
    P.p.x = n.x + 2; P.p.y = n.y + n.h - P.p.h - 1; P.p.vy = 0; P.p.onGround = false; n.cd = 0;
    for (let i = 0; i < 40 && !P.p.onGround; i++) Game.update();
    if (!P.p.onGround) return null;
    Input.hit.add('up'); Game.update();
    if (!P.talk) return null;
    const out = []; let g = 0;
    while (P.talk && g++ < 200) {
      const st = P.talk;
      if (st.choice) { const o = (pick && pick(st.choice.opts)) || (st.choice.node.hub && st.choice.opts.find(x => x.end)) || st.choice.opts[0]; st.choice.sel = st.choice.opts.indexOf(o); Input.hit.add('ok'); Game.update(); continue; }
      if (st.cur) out.push(st.cur[0] + ': ' + st.cur[1]);
      st.shown = 1e9; Input.hit.add('ok'); Game.update();
    }
    return out;
  };
  try {
    Game.save = freshSave(); Game.save.step = 2; Game.save.avo = 0;
    // 1) bul görevi: Kova Nine
    let P = level('1-1', 2);
    let L = talk(P, 'kova_nine');
    R['bul_teklif_ve_pov'] = !!L && L.some(l => l.includes('kurbağa olabilir')) && L.some(l => l.includes('acıkan çocuk'));   // Mete öndeyken özel satır
    R['bul_kabul'] = NPC.q('kova') === 'aktif';
    P = level('1-1', 2);
    R['bul_esya_cikti'] = P.qItems.length === 1;
    const it = P.qItems[0]; P.p.x = it.x; P.p.y = it.y; Game.update();
    R['bul_esya_alindi'] = NPC.done(NPC.byId.kova_nine.gorev);
    const avo0 = Game.save.avo; L = talk(P, 'kova_nine');
    const relAvo = REL.granted('kova_nine', 'avokado').reduce((a, r) => a + r.miktar, 0);   // görev ilişkiyi yükseltip ilişki ödülü de verebilir
    R['bul_odul'] = NPC.q('kova') === 'bitti' && Game.save.avo === avo0 + 8 + relAvo && L.some(l => l.includes('KOVAM'));
    L = talk(P, 'kova_nine'); R['bul_sonrasi_farkli'] = L.some(l => l.includes('Kovam yerinde'));
    // 2) gizli alana bağlı NPC: gizli kutu bulunmadan yok, bulununca var
    R['gizli_once_yok'] = !level('1-1').npc2.some(n => n.d.id === 'gizli_bilge');
    MEM.lv('1-1').gizli = 1;
    R['gizli_sonra_var'] = level('1-1').npc2.some(n => n.d.id === 'gizli_bilge');
    // 3) ulaş görevi: Tırmanıcı Tavşan
    P = level('1-3', 0); talk(P, 'tirmanici', o => o.find(x => x.t.includes('Kabul')));
    P = level('1-3', 0);
    const goal = P.qGoals[0]; R['ulas_hedef_var'] = !!goal;
    if (goal) { P.p.x = goal.x + 2; P.p.y = goal.y + 4; Game.update(); }
    L = talk(P, 'tirmanici'); R['ulas_odul'] = NPC.q('tirmanis') === 'bitti' && L.some(l => l.includes('Çıktın mı'));
    // 4) yen görevi: Madenci Usta → kardeşi Kristalci ancak bundan sonra görünür
    Game.save.step = 10;
    R['kristalci_once_yok'] = !level('2-2').npc2.some(n => n.d.id === 'kristalci');
    P = level('2-1', 3); talk(P, 'madenci', o => o.find(x => x.t.includes('Hallederiz')));
    const bats = new Level('2-1').enemies.filter(e => e.type === 'y').slice(0, 2);
    for (const b of bats) { const e = new Enemy('y', b.x, b.y); P.lv.enemies.push(e); P.defeat(e, 1); }
    L = talk(P, 'madenci'); R['yen_odul'] = NPC.q('yarasa') === 'bitti' && Game.save.flags.madenci_dost === 1;
    P = level('2-2', 3); R['kristalci_sonra_var'] = P.npc2.some(n => n.d.id === 'kristalci');
    const a1 = Game.save.avo; L = talk(P, 'kristalci'); R['ilk_konusma_odulu'] = Game.save.avo === a1 + 10;
    const a2 = Game.save.avo; talk(P, 'kristalci'); R['odul_bir_kez'] = Game.save.avo === a2;
    // 5) ilet görevi: Posta Güvercini → Bulut Bekçisi
    Game.save.step = 22;
    P = level('3-2', 1); talk(P, 'guvercin', o => o.find(x => x.t.includes('götürürüz')));
    L = talk(P, 'bulut_bekcisi'); R['ilet_teslim'] = NPC.q('mektup') === 'bitti' && L.some(l => l.includes('Annemden'));
    L = talk(P, 'guvercin'); R['ilet_sonrasi'] = L.some(l => l.includes('ulaştı mı'));
    // 6) seçime bağlı NPC: Sisçik yalnız Duman bayraklarından biri varsa ve cümlesi seçime göre
    R['sisci_secimsiz_yok'] = !P.npc2.some(n => n.d.id === 'sisci');
    Game.save.flags.duman_sert = 1; P = level('3-2', 1);
    L = talk(P, 'sisci'); R['sisci_sert'] = !!L && L.some(l => l.includes('sert davranmışsınız')) && !L.some(l => l.includes('ezme vermişsiniz'));
    // 7) ilerlemeye göre yer değiştiren NPC: Mantarcı
    Game.save.step = 5; R['mantarci_once_ormanda'] = level('1-2').npc2.some(n => n.d.id === 'mantarci') && !level('2-1').npc2.some(n => n.d.id === 'mantarci');
    Game.save.step = 14; P = level('2-1'); R['mantarci_sonra_magarada'] = P.npc2.some(n => n.d.id === 'mantarci') && !level('1-2').npc2.some(n => n.d.id === 'mantarci');
    P = level('2-1'); L = talk(P, 'mantarci'); R['mantarci_hatirlar'] = L.some(l => l.includes('Mağaraya taşındım'));
    // 8) ad değişince bozulmaz: kayıtlar yalnız id'ye bağlı; kayıt/yükleme korunur
    writeSave(Game.save); const S2 = loadSave();
    R['kayit_korunur'] = S2.flags.q_kova === 2 && S2.npc.kova_nine.n >= 2 && S2.flags.madenci_dost === 1;
    R['ad_kayitta_yok'] = !JSON.stringify(S2).includes('Kova Nine') && !JSON.stringify(S2).includes('Madenci Usta');
    const d = NPC.byId.kova_nine, old = d.ad; d.ad = 'Deneme Adı'; SPEAKERS.kova_nine.name = d.ad;
    R['ad_degisince_gorev_ayni'] = NPC.q('kova') === 'bitti'; d.ad = old; SPEAKERS.kova_nine.name = old;
  } catch (e) { R.hata = e.message + ' @ ' + e.stack.split('\n').slice(1, 3).join(' | '); }
  Input.clear(); Game.instant = false; Game.trans = null;
  if (keep === null) localStorage.setItem(KEY, JSON.stringify(freshSave())); else localStorage.setItem(KEY, keep);
  Game.save = loadSave(); Game.toTitle();
  return R;
};
