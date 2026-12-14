// NPC ilişki sistemi testleri (yayına girmez). Önizleme kaydı test sonunda geri yazılır.
window.relTests = function () {
  const KEY = 'yildiz-tasi-v2', keep = localStorage.getItem(KEY), R = {};
  Sound.muted = true; Game.instant = true; Game.trans = null;
  const level = (id, lead = 0) => { Game.levelId = id; Game.sel = lead; Game.startLevel(); const P = Game.play; P.lv.enemies.forEach(e => { if (!e.boss) e.alive = false; }); return P; };
  // konuş: plan = seçilecek seçeneklerin etiket/metin parçaları sırayla; bitince "Hoşça kal"
  const talk = (P, id, plan = []) => {
    const n = P.npc2.find(x => x.d.id === id); if (!n) return null;
    P.p.x = n.x + 2; P.p.y = n.y + n.h - P.p.h - 1; P.p.vy = 0; P.p.onGround = false; n.cd = 0;
    for (let i = 0; i < 40 && !P.p.onGround; i++) Game.update();
    Input.hit.add('up'); Game.update(); if (!P.talk) return null;
    const out = { lines: [], menus: [] }; let g = 0, k = 0;
    while (P.talk && g++ < 300) {
      const st = P.talk;
      if (st.choice) {
        const o = st.choice.opts; out.menus.push(o.map(x => (x.tag ? `[${x.tag}] ` : '') + x.t));
        const want = plan[k]; let pick = want ? o.find(x => (x.tag && x.tag === want) || x.t.includes(want)) : null;
        if (want && pick) k++; if (!pick) pick = o.find(x => x.end) || o[0];
        st.choice.sel = o.indexOf(pick); Input.hit.add('ok'); Game.update(); continue;
      }
      if (st.cur) out.lines.push(st.cur[0] + ': ' + st.cur[1]);
      st.shown = 1e9; Input.hit.add('ok'); Game.update();
    }
    return out;
  };
  try {
    // 9) kahramana göre başlangıç: Kova Nine (Mete +10, Eftu -5)
    for (const [ci, want] of [[2, 35], [1, 20], [0, 25]]) {
      Game.save = freshSave(); Game.save.step = 2; const P = level('1-1', ci); talk(P, 'kova_nine');
      R[`baslangic_${CHARS[ci].id}`] = REL.score('kova_nine') === want + ILISKI_KURAL.olay.gorev_kabul;   // ilk konuşmada görev kabul edildi (+5)
    }
    // 1) artış ve azalış; aynı ziyarette tekrar sayılmaz; hediye avokado harcar
    Game.save = freshSave(); Game.save.step = 2; Game.save.avo = 20;
    let P = level('1-1', 0); talk(P, 'boyaci');                   // ilk tanışma (15)
    const s0 = REL.score('boyaci');
    let T = talk(P, 'boyaci', ['Anlat', 'HEDİYE', 'TAKIL']);         // sohbet +3, hediye +8, takılma (sevmez) -6
    R['menu_var'] = T.menus.length > 0 && T.menus[0].some(m => m.includes('HEDİYE')) && T.menus[0].some(m => m.includes('TERS'));
    R['artis_azalis'] = REL.score('boyaci') === s0 + 3 + 8 - 6 && Game.save.avo === 15;
    const s1 = REL.score('boyaci'); T = talk(P, 'boyaci', ['Anlat']);
    R['ayni_ziyaret_tekrar_yok'] = REL.score('boyaci') === s1 && !T.menus[0].some(m => m.includes('HEDİYE'));
    T = talk(P, 'boyaci', ['TERS']); R['kabalik_dusurur'] = REL.score('boyaci') === s1 - 10 && REL.get('boyaci').son.startsWith('Ona ters');
    // sohbet sınırı: sohbetle en çok 18 puan
    for (let v = 0; v < 12; v++) { P = level('1-1', 0); talk(P, 'boyaci', ['Anlat']); }
    R['sohbet_siniri'] = REL.get('boyaci').s === ILISKI_KURAL.sohbetSiniri;
    // 2) seviyeye göre yeni konu: Kova Nine 40 puanda "Nine'nin gençliği"
    Game.save = freshSave(); Game.save.step = 2; Game.save.avo = 0;
    P = level('1-1', 0); talk(P, 'kova_nine'); REL.get('kova_nine').p = 39;
    T = talk(P, 'kova_nine'); R['konu_once_yok'] = !T.menus.flat().some(m => m.includes('gençliği'));
    REL.get('kova_nine').p = 41; P = level('1-1', 0);
    T = talk(P, 'kova_nine', ['ÖZEL']);
    R['konu_acildi'] = T.lines.some(l => l.includes('Yeni sohbet konusu')) && T.lines.some(l => l.includes('Kont Pus\'u ıslattım'));
    // 3) anahtar ve zula; 7) ödüller bir kez
    REL.get('kova_nine').p = 85; P = level('1-1', 0); const avoA = Game.save.avo;
    T = talk(P, 'kova_nine');
    R['anahtar_verildi'] = Game.save.flags.anahtar_bahce_kulubesi === 1 && Game.save.avo === avoA + 15 && REL.granted('kova_nine').length === 4;
    const avoB = Game.save.avo; talk(P, 'kova_nine'); R['odul_bir_kez'] = Game.save.avo === avoB;
    P = level('1-1', 0); const z = P.zulas[0]; R['zula_cikti'] = !!z;
    if (z) { P.p.x = z.x; P.p.y = z.y; Game.update(); }
    R['zula_acildi'] = Game.save.avo === avoB + 25 && Game.save.flags.zula_bahce_kulubesi === 1;
    R['zula_bir_kez'] = level('1-1', 0).zulas.length === 0;
    // kurtarma (gizli ödül): Bahçe Yolu'nda bir kez can kaybettirmez
    P = level('1-1', 0); const hp0 = P.p.hp; P.hazard(); const hp1 = P.p.hp; P.p.inv = 0; P.hazard();
    R['kurtarir_bir_kez'] = hp1 === hp0 && P.p.hp === hp0 - 1;
    // 4) indirim değeri (marketler bir sonraki aşamada kullanacak)
    Game.save.step = 10; P = level('2-1', 3); talk(P, 'madenci'); REL.get('madenci').p = 90; talk(P, 'madenci');
    R['indirim_degeri'] = REL.discount('madenci') === 20 && Game.save.flags.anahtar_maden_sandigi === 1;
    // görev: kabul +5, tamamlama +20 (bir kez); söz tutmama -12 (bir kez), sonra bitirince telafi
    Game.save = freshSave(); Game.save.step = 2;
    P = level('1-3', 0); talk(P, 'tirmanici', ['Kabul']); const g0 = REL.score('tirmanici');
    R['gorev_kabul'] = g0 === Math.round(ILISKI_NPC.tirmanici.baslangic + ILISKI_NPC.tirmanici.pov.goko) + Math.max(1, Math.round(5 * 0.6));
    Game.save.step = 10; level('2-1', 0); const g1 = REL.score('tirmanici'); level('2-2', 0);
    R['soz_tutmadi_bir_kez'] = g1 === Math.max(0, g0 - 12) && REL.score('tirmanici') === g1;
    Game.save.flags.qu_tirmanis = 1; P = level('1-3', 0); talk(P, 'tirmanici'); const g2 = REL.score('tirmanici');
    R['telafi'] = g2 === g1 + Math.round(20 * 0.6); P = level('1-3', 0); talk(P, 'tirmanici'); R['tamam_bir_kez'] = REL.score('tirmanici') <= g2 + 2;
    // 8) kayıt ve yükleme; bozuk kayıt çökmez
    writeSave(Game.save); const S2 = loadSave();
    R['kayit_korunur'] = JSON.stringify(S2.rel) === JSON.stringify(Game.save.rel);
    Game.save = freshSave(); Game.save.rel = 'bozuk'; R['bozuk_kayit_1'] = REL.score('kova_nine') === 0 && typeof REL.all() === 'object';
    Game.save.rel = { kova_nine: { p: 'x' } }; R['bozuk_kayit_2'] = REL.score('kova_nine') === 0 && Array.isArray(REL.get('kova_nine').k);
    Game.save = freshSave(); Game.save.step = 2; P = level('1-1', 2); talk(P, 'kova_nine'); T = talk(P, 'kova_nine', ['TAKIL']);
    R['takil_kahramana_gore'] = T.menus[0].some(m => ILISKI_TAKIL.mete.some(s => m.includes(s)));
  } catch (e) { R.hata = e.message + ' @ ' + e.stack.split('\n').slice(1, 3).join(' | '); }
  Input.clear(); Game.instant = false; Game.trans = null;
  if (keep === null) localStorage.setItem(KEY, JSON.stringify(freshSave())); else localStorage.setItem(KEY, keep);
  Game.save = loadSave(); Game.toTitle();
  return R;
};
