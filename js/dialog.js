'use strict';
/* Yıldız Taşı: diyalog seçim motoru (Oturum 5).
   Hikâye sahnelerinin `lines` dizisi artık şu öğeleri de alabilir:
   - ['konuşan', 'metin', koşul?]     koşul tutmazsa satır atlanır.
       konuşan '@'  = bakış açısı karakteri (oyunun başında seçilen kahraman)
       konuşan '~x' = x konuşur, ama x bakış açısı karakteriyse satır atlanır (kendi kendine cevap vermesin diye)
       konuşan 'ic' = bakış açısı karakterinin iç sesi (Göko: HAVALILIK, Eftu: KRONOMETRE, Mete: MİDE, Eşref: TEORİ)
   - { if: koşul, then: [...], else: [...] }   dallanma
   - { set: { bayrak: değer } }                bayrak koy
   - { choice: [seçenekler], voice: { goko: '...', ... }, hub: true }
       voice: seçimden önce iç sesin söylediği satır (bakış açısına göre)
       hub: seçilen seçenek listeden düşer ve liste yeniden gelir; `end: true` olan seçenek çıkış yapar
   Seçenek: { t: 'metin', pov: 'mete' (yalnızca o karakterle görünür), req: koşul, tag: 'etiket', say: false (metni söyleme),
              then: [...], set: {...}, bond: { eftu: 1, mete: -1 }, end: true }
   Koşul: { pov, npov, f: bayrak(lar), nf: bayrak(lar), bond: { id: en az }, any: [koşullar] }
   Bayraklar ve arkadaş onayları kayda yazılır (save.flags, save.bond). */

const VOICE = {
  goko: { name: 'HAVALILIK', color: '#7fc8ff', desc: 'Göko her cümleye havalı bir giriş arar. İç sesi ona hep "daha havalı ol" diye fısıldar. Gökyüzüne, yıldızlara ve liderliğe dair özel seçenekleri var.' },
  eftu: { name: 'KRONOMETRE', color: '#ffd23f', desc: 'Eftu beklemekten nefret eder. İç sesi saniyeleri sayar, lafı uzatanlara sinirlenir. Kestirip atan, aceleci ama dürüst seçenekleri var.' },
  mete: { name: 'MİDE', color: '#8ee06a', desc: 'Mete\'nin midesi konuşur, hem de çok. Korkularıyla yüzleşen, herkesi yemekle barıştıran, en yumuşak kalpli seçenekler onda.' },
  esref: { name: 'TEORİ', color: '#c9a6ff', desc: 'Eşref her şeyi hesaplar. İç sesi kanıt ister. İpuçlarını birleştiren, icatlarını savunan, bazen fazla bilimsel seçenekleri var.' },
};
for (const id in VOICE) SPEAKERS['ic_' + id] = { name: 'İç ses · ' + VOICE[id].name, color: VOICE[id].color };
for (let i = 1; i <= 5; i++) KEYMAP['Digit' + i] = ['c' + i];

freshSave = (function (orig) {
  return () => ({ ...orig(), pov: null, flags: {}, bond: { goko: 0, eftu: 0, mete: 0, esref: 0 } });
})(freshSave);

speakerSprite = (function (orig) {
  return (who, t) => {
    if (who && who.startsWith('ic_')) { const S = SPR.chars[who.slice(3)]; return (S.blink || S.idle)[0]; }
    return orig(who, t);
  };
})(speakerSprite);

const DLG = {
  pov() { const S = Game.save; if (!S.pov) S.pov = CHARS[S.lastChar || 0].id; return S.pov; },
  flags() { const S = Game.save; return S.flags || (S.flags = {}); },
  bond() { const S = Game.save; return S.bond || (S.bond = { goko: 0, eftu: 0, mete: 0, esref: 0 }); },
  ok(c) {
    if (!c) return true;
    const pov = this.pov(), F = this.flags(), B = this.bond(), arr = (v) => Array.isArray(v) ? v : [v];
    if (c.pov && !arr(c.pov).includes(pov)) return false;
    if (c.npov && arr(c.npov).includes(pov)) return false;
    if (c.f && !arr(c.f).every(k => F[k])) return false;
    if (c.nf && arr(c.nf).some(k => F[k])) return false;
    if (c.bond) for (const k in c.bond) if ((B[k] || 0) < c.bond[k]) return false;
    if (c.any && !c.any.some(x => this.ok(x))) return false;
    if (c.maxbond !== undefined && this.bestBond() < c.maxbond) return false;
    if (c.lowbond !== undefined && this.bestBond() >= c.lowbond) return false;
    return true;
  },
  bestFriend() { const pov = this.pov(), B = this.bond(); return CHARS.filter(c => c.id !== pov).sort((a, b) => (B[b.id] || 0) - (B[a.id] || 0))[0].id; },
  bestBond() { return this.bond()[this.bestFriend()] || 0; },
  fill(s) {
    const pov = this.pov(), me = CHARS.find(c => c.id === pov), B = this.bond();
    const best = CHARS.filter(c => c.id !== pov).sort((a, b) => (B[b.id] || 0) - (B[a.id] || 0))[0];
    return s.replace(/\{ad\}/g, me.name).replace(/\{dost\}/g, best.name);
  },
  /* sıradaki gösterilecek öğeye ilerle: satır ya da seçim */
  settle(st) {
    st.cur = null; st.choice = null;
    for (let guard = 0; guard < 400; guard++) {
      const it = st.q[st.i];
      if (it === undefined) return;
      if (Array.isArray(it)) {
        let who = it[0];
        if (who === '@') who = this.pov();
        else if (who === 'ic') who = 'ic_' + this.pov();
        else if (who === '$dost') who = this.bestFriend();
        else if (who[0] === '~') { who = who.slice(1); if (who === this.pov()) { st.i++; continue; } }
        if (!this.ok(it[2])) { st.i++; continue; }
        st.cur = [who, this.fill(it[1])]; return;
      }
      if (it.if !== undefined) { st.q.splice(st.i, 1, ...((this.ok(it.if) ? it.then : it.else) || [])); continue; }
      if (it.set) { Object.assign(this.flags(), it.set); writeSave(Game.save); st.i++; continue; }
      if (it.cast) { st.cast = it.cast; st.i++; continue; }
      if (it.memo) { st.q.splice(st.i, 1, ...((typeof MEM === 'object' && MEM.storyLines(it.memo)) || [])); continue; }   // hafıza düğümü (memory.js)
      if (it.npc) { st.q.splice(st.i, 1, ...((typeof NPC === 'object' && NPC.lines(it.npc)) || [])); continue; }        // NPC düğümü (npc.js)
      if (it.choice) {
        const v = it.voice && it.voice[this.pov()];
        if (v && !st.voiced.has(it)) { st.voiced.add(it); st.q.splice(st.i, 0, ['ic', v]); continue; }
        const used = st.used.get(it) || new Set();
        const opts = it.choice.filter((o, k) => !used.has(k) && (!o.pov || o.pov === this.pov()) && this.ok(o.req));
        if (!opts.length) { st.i++; continue; }
        st.choice = { node: it, opts, sel: 0 }; return;
      }
      st.i++;
    }
  },
  pick(st, o) {
    const node = st.choice.node, F = this.flags(), B = this.bond(), pov = this.pov();
    if (o.set) Object.assign(F, o.set);
    if (o.bond) for (const k in o.bond) if (k !== pov) {
      const d = o.bond[k]; B[k] = clamp((B[k] || 0) + d, -10, 10);
      const C = CHARS.find(c => c.id === k);
      st.notes.push({ text: d > 0 ? `${C.name} bunu beğendi.` : `${C.name} bunu beğenmedi.`, col: d > 0 ? '#8ee06a' : '#ff8fae', t: 150 });
    }
    writeSave(Game.save);
    const lines = (o.say === false ? [] : [['@', o.t]]).concat(o.then || []);
    if (node.hub && !o.end) {
      const used = st.used.get(node) || new Set(); used.add(node.choice.indexOf(o)); st.used.set(node, used);
      st.q.splice(st.i, 0, ...lines);               // seçim düğümü cevapların ardında yeniden gelir
    } else st.q.splice(st.i, 1, ...lines);
    st.shown = 0; Sound.sfx('ok');
    this.settle(st);
  },
  prep(st) {
    if (st.q) return;
    st.q = st.D.lines.slice(); st.voiced = new WeakSet(); st.used = new WeakMap(); st.notes = []; st.i = 0; st.shown = 0;
    this.settle(st);
  },
};

/* ---- hikâye sahnesi: güncelleme ---- */
Game.u_story = function () {
  const st = this.story; DLG.prep(st);
  for (const n of st.notes) n.t--;
  st.notes = st.notes.filter(n => n.t > 0);
  const finish = () => {
    if (st.D.next && STORY[st.D.next]) { const id = st.D.next; this.story = { id, i: 0, shown: 0, D: STORY[id] }; this.t = 0; Sound.sfx('select'); DLG.prep(this.story); }
    else this.advance();
  };
  if (!st.cur && !st.choice) { finish(); return; }
  if (st.choice) {
    const C = st.choice, n = C.opts.length;
    if (Input.tap('up')) { C.sel = (C.sel + n - 1) % n; Sound.sfx('select'); }
    if (Input.tap('down')) { C.sel = (C.sel + 1) % n; Sound.sfx('select'); }
    for (let k = 0; k < n; k++) if (Input.tap('c' + (k + 1))) { C.sel = k; Input.hit.add('ok'); }
    if (C.boxes) C.boxes.forEach((b, k) => { if (inBox(Input.click, b.x, b.y, b.w, b.h)) { C.sel = k; Input.hit.add('ok'); } });
    if (Input.tap('ok', 'skill')) DLG.pick(st, C.opts[C.sel]);
    return;
  }
  DLG.layoutLine(st);
  st.lineT = (st.lineT || 0) + 1;
  const pg = st.pages[st.page], full = UI.count(pg);
  UI.type(st, pg, st.cur[0], Input.held('attack'));        // saldırı tuşu basılı: hızlı
  if (Input.tap('back')) {                      // sıradaki seçime ya da sahne sonuna atla
    for (let g = 0; g < 400 && st.cur; g++) { st.i++; DLG.settle(st); }
    st.shown = 0; if (!st.cur && !st.choice) finish();
    return;
  }
  if (Input.tap('ok', 'skill') || Input.click) {
    if (st.shown < full) st.shown = full;
    else if (st.page < st.pages.length - 1) { st.page++; st.shown = 0; st.wait = 0; Sound.sfx('select'); }
    else { st.i++; st.shown = 0; Sound.sfx('select'); DLG.settle(st); }
  }
};
/* satırı kutuya göre sayfalara böl (en çok 3 satır); satır değişince bir kez hesaplanır */
DLG.layoutLine = function (st) {
  if (!st.cur || st.layFor === st.cur) return;
  const w = st.cur[0], base = w.startsWith('ic_') ? '#e6ddff' : w === 'mektup' ? '#f4ead8' : '#ffffff';
  st.layFor = st.cur; st.pages = UI.pages(st.cur[1], 452, 18, 3, base); st.page = 0; st.shown = 0; st.wait = 0; st.lineT = 0;
};

/* ---- hikâye sahnesi: çizim ---- */
Game.d_story = function () {
  const st = this.story; DLG.prep(st);
  const t = this.t, pov = DLG.pov(), cur = st.cur || st.last || ['anlatici', ''];
  if (st.cur) st.last = st.cur;
  const who = st.choice ? pov : cur[0];
  drawScenery(st.D.theme, t, 0, 112);
  CHARS.forEach((c, i) => {
    const talk = c.id === who, hop = talk ? -Math.abs(Math.sin(t * 0.18)) * 5 : 0;
    blit(bg, SPR.chars[c.id][talk ? 'talk' : 'idle'][(t / (talk ? 12 : 30) + i | 0) % 2], 40 + i * 30, 90 + hop, false);
    if (c.id === pov) { bg.fillStyle = VOICE[pov].color; bg.fillRect(40 + i * 30 + 8, 86 + hop + (Math.sin(t * 0.1) * 1 | 0), 3, 2); }   // bakış açısı işareti
  });
  const cast = st.cast || st.D.cast || [], step = cast.length > 4 ? 24 : 32;
  cast.forEach((id, i) => {
    const img = castSprite(id, t + i * 17, id === who), hop = id === who ? -Math.abs(Math.sin(t * 0.18)) * 5 : 0;
    const fly = ['yanki', 'duman', 'esinti', 'bora', 'pus'].includes(id) ? -16 + Math.sin(t * 0.08 + i) * 3 : 0;
    blit(bg, img, Math.min(196 + i * step, VW - img.width - 2), 112 - img.height + hop + fly, true);
  });
  const pusSpoke = st.q.slice(0, st.i + 1).some(l => Array.isArray(l) && l[0] === 'pus');
  if (pusSpoke && !cast.includes('pus')) blit(bg, SPR.kont[(t % 150) < 6 ? 1 : 0], cast.length ? 140 : 230, 14 + Math.sin(t * 0.05) * 5, true);
  if (who === 'anlatici') { bg.globalAlpha = 0.3; circ(bg, 160, 44 + Math.sin(t * 0.07) * 3 | 0, 16, '#ffe066'); bg.globalAlpha = 1; blit(bg, SPR.star, 151, 35 + Math.sin(t * 0.07) * 3, false); }
  if (who.startsWith && who.startsWith('ic_')) { bg.fillStyle = 'rgba(20,12,40,0.35)'; bg.fillRect(0, 0, VW, VH); }
  ctx.drawImage(buf, 0, 0, 640, 360);
  vignette(ctx);
  text(ctx, st.D.title, 20, 32, 18, '#ffd23f', 'left', 700);
  text(ctx, st.choice ? '↑ ↓ seç · Enter ya da 1-5 ile söyle' : 'Enter: göster / ilerle · {tus:saldir} basılı: hızlı · Esc: sonraki seçime', 620, 32, 13, '#e6ddff', 'right');
  st.notes.forEach((n, k) => { ctx.globalAlpha = Math.min(1, n.t / 30); text(ctx, n.text, 620, 56 + k * 18, 15, n.col, 'right', 700); ctx.globalAlpha = 1; });

  if (st.choice) {
    const C = st.choice, V = VOICE[pov];
    const rowsAt = (fs) => C.opts.map((o, k) => {
      const tag = o.tag || (o.pov ? V.name : o.req && (o.req.f || o.req.bond) ? 'HATIRLA' : '');
      const toks = (tag ? [{ t: `[${tag}] `, col: tag === 'HATIRLA' ? '#9ef0ff' : V.color }] : []).concat(UI.tokens(DLG.fill(o.t), k === C.sel ? '#ffffff' : '#cfc5ef'));
      return { lines: UI.layout(toks, 450, fs) };
    });
    let fs = 15, rows = rowsAt(fs), total = rows.reduce((s, r) => s + r.lines.length, 0);
    if (total > 6) { fs = 13; rows = rowsAt(fs); total = rows.reduce((s, r) => s + r.lines.length, 0); }
    const lh = Math.round(fs * 1.35), h = Math.max(112, 40 + total * lh + rows.length * 6), y0 = 348 - h;
    panel(ctx, 16, y0, 608, h, 'rgba(36,27,70,0.96)', V.color);
    UI.portrait(ctx, SPR.chars[pov].talk[(t >> 4) % 2], 28, y0 + 12, 88, V.color, t, false);
    UI.plate(ctx, 128, y0 - 10, `${CHARS.find(c => c.id === pov).name} ne diyecek?`, V.color);
    let y = y0 + 22 + fs; C.boxes = [];
    rows.forEach((r, k) => {
      const on = k === C.sel, bh = r.lines.length * lh + 4;
      if (on) { ctx.fillStyle = 'rgba(255,210,63,0.16)'; ctx.beginPath(); UI.pxPath(ctx, 130, y - fs - 2, 482, bh, 0); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.fillRect(130, y - fs - 1, 2, bh - 2); }
      text(ctx, `${k + 1}.`, 138, y, fs, on ? '#ffd23f' : '#8a78d6', 'left', 700);
      UI.draw(ctx, r.lines, 158, y, fs, lh);
      C.boxes.push({ x: 130, y: y - fs - 2, w: 482, h: bh });
      y += r.lines.length * lh + 6;
    });
    return;
  }
  DLG.layoutLine(st);
  const sp = SPEAKERS[cur[0]] || SPEAKERS.anlatici, inner = cur[0].startsWith('ic_');
  const loud = /!/.test(cur[1]) && /[A-ZÇĞİÖŞÜ]{3,}/.test(cur[1]) && (st.lineT || 0) < 26, radio = /\(telsizden\)/.test(cur[1]);
  const pg = st.pages ? st.pages[st.page] : [], done = st.shown >= UI.count(pg);
  ctx.save(); if (loud) ctx.translate(Math.round(Math.sin(t * 1.9) * 1.5), 0);
  panel(ctx, 16, 236, 608, 112, inner ? 'rgba(26,16,54,0.96)' : cur[0] === 'mektup' ? 'rgba(52,40,30,0.96)' : 'rgba(36,27,70,0.95)', sp.color);
  UI.portrait(ctx, speakerSprite(cur[0], t), 28, 248, 88, sp.color, t, !done, { ghost: inner, radio, shake: loud });
  UI.plate(ctx, 128, 226, sp.name, sp.color);
  UI.draw(ctx, pg, 136, 276, 18, 25, st.shown);
  if (st.pages && st.pages.length > 1) text(ctx, `${st.page + 1}/${st.pages.length}`, 600, 254, 12, '#a99cd6', 'right');
  if (done && (t >> 4) % 2) text(ctx, st.page < st.pages.length - 1 ? '▼ devamı' : '▼', 606, 342, 14, '#ffd23f', 'right');
  ctx.restore();
};

/* ---- var olan sahnelere seçim eklemek için yardımcılar (metnin bir parçasıyla satır bulunur) ---- */
const SECIM_HATA = [];
const SAHNE = {
  find(id, frag) {
    const L = STORY[id] && STORY[id].lines, i = L ? L.findIndex(l => Array.isArray(l) && l[1].includes(frag)) : -1;
    if (i < 0) SECIM_HATA.push(`${id}: "${frag}"`);
    return i;
  },
  after(id, frag, ...nodes) { const i = this.find(id, frag); if (i >= 0) STORY[id].lines.splice(i + 1, 0, ...nodes); },
  before(id, frag, ...nodes) { const i = this.find(id, frag); if (i >= 0) STORY[id].lines.splice(i, 0, ...nodes); },
  replace(id, frag, ...nodes) { const i = this.find(id, frag); if (i >= 0) STORY[id].lines.splice(i, 1, ...nodes); },
  cond(id, frag, c) { const i = this.find(id, frag); if (i >= 0) { const l = STORY[id].lines[i]; STORY[id].lines[i] = [l[0], l[1], c]; } },
};

/* ---- yeni oyun: hikâyeyi kimin gözünden yaşayacaksın? ---- */
Game.newGame = function () {
  const keep = { muted: this.save.muted, best: this.save.best, eskiKayit: this.save.eskiKayit, world: this.save.world, fate: this.save.fate, fac: this.save.fac, rupt: this.save.rupt, shards: this.save.shards };
  this.save = { ...freshSave(), ...keep }; writeSave(this.save);
  this.scene = 'pov'; this.povSel = this.sel || 0; this.t = 0;
};
Game.u_pov = function () {
  if (Input.tap('left')) { this.povSel = (this.povSel + 3) % 4; Sound.sfx('select'); }
  if (Input.tap('right')) { this.povSel = (this.povSel + 1) % 4; Sound.sfx('select'); }
  for (let i = 0; i < 4; i++) if (inBox(Input.click, 24 + i * 152, 70, 136, 150)) { if (this.povSel === i) Input.hit.add('ok'); else { this.povSel = i; Sound.sfx('select'); } }
  if (Input.tap('back')) { this.toTitle(); return; }
  if (Input.tap('ok')) {
    const C = CHARS[this.povSel]; this.save.pov = C.id; this.save.lastChar = this.povSel; this.sel = this.povSel;
    writeSave(this.save); Sound.sfx('ok'); this.runStep();
  }
};
Game.d_pov = function () {
  const t = this.t, C = CHARS[this.povSel], V = VOICE[C.id];
  drawScenery('bahce', t, t * 0.15);
  ctx.drawImage(buf, 0, 0, 640, 360);
  ctx.fillStyle = 'rgba(29,22,56,0.62)'; ctx.fillRect(0, 0, 640, 360);
  text(ctx, 'Bu hikâyeyi kimin gözünden yaşayacaksın?', 320, 36, 24, '#ffffff', 'center', 700);
  text(ctx, 'Seçtiğin kahraman hikâyedeki seçimleri yapar. Her birinin kendine özel iç sesi, cevapları ve sonu var.', 320, 58, 13, '#ffd23f', 'center');
  CHARS.forEach((c, i) => {
    const on = i === this.povSel, x = 24 + i * 152, y = on ? 70 : 78;
    panel(ctx, x, y, 136, 140, on ? 'rgba(255,255,255,0.18)' : 'rgba(43,33,82,0.9)', on ? VOICE[c.id].color : '#5a4a99');
    bigSprite(ctx, (on ? SPR.chars[c.id].talk : SPR.chars[c.id].idle)[(t / (on ? 12 : 30) + i | 0) % 2], x + 68 - 40, y + 4, 4);
    text(ctx, c.name, x + 68, y + 108, 19, on ? c.color : '#ffffff', 'center', 700);
    text(ctx, 'İç ses: ' + VOICE[c.id].name, x + 68, y + 128, 12, VOICE[c.id].color, 'center', 700);
  });
  panel(ctx, 24, 230, 592, 118);
  text(ctx, `${C.name} · İç ses: ${V.name}`, 42, 256, 18, V.color, 'left', 700);
  wrap(ctx, V.desc, 556, 15).slice(0, 3).forEach((l, i) => text(ctx, l, 42, 282 + i * 20, 15, '#ffffff'));
  text(ctx, '← → seç · Enter başla · Esc geri', 598, 338, 13, '#cfc5ef', 'right');
};
