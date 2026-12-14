'use strict';
/* Yıldız Taşı: NPC ilişki motoru (Oturum 9). Veriler ve metinler `iliski_data.js`'te.
   Kayıt: save.rel[npc] = { p: puan, son: son değişiklik nedeni, k: [kullanılmış olay anahtarları], o: [verilen ödüller], s: sohbetten kazanılan }
   Kurallar: aynı olay anahtarı bir kez sayılır, sohbetle kazanılan puan sınırlıdır, ödüller bir kez verilir,
   eksik ya da bozuk kayıtta alanlar sessizce onarılır. */

const REL = {
  toasts: [],
  all() { const S = Game.save; if (!S.rel || typeof S.rel !== 'object' || Array.isArray(S.rel)) S.rel = {}; return S.rel; },
  get(id) {
    const e = this.all()[id]; if (!e) return null;
    if (typeof e.p !== 'number' || isNaN(e.p)) e.p = 0; e.p = clamp(e.p, 0, 100);
    if (!Array.isArray(e.k)) e.k = []; if (!Array.isArray(e.o)) e.o = []; if (typeof e.s !== 'number') e.s = 0;
    return e;
  },
  has(id) { return !!this.all()[id]; },
  cfg(id) { return Object.assign({}, ILISKI_KURAL.varsayilan, ILISKI_NPC[id] || {}); },
  score(id) { const e = this.get(id); return e ? e.p : 0; },
  lvl(p) { let k = 0; ILISKI_KURAL.seviyeler.forEach((s, i) => { if (p >= s[0]) k = i; }); return k; },
  lvlName(p) { return ILISKI_KURAL.seviyeler[this.lvl(p)][1]; },
  lvlCol(p) { return ILISKI_KURAL.seviyeler[this.lvl(p)][2]; },
  name(id) { return (SPEAKERS[id] && SPEAKERS[id].name) || id; },
  meet(id, lead) {
    if (this.has(id)) { this.get(id); return false; }
    const c = this.cfg(id), p = clamp((c.baslangic || 0) + ((c.pov || {})[lead] || 0), 0, 100);
    this.all()[id] = { p, son: 'İlk tanışma', k: [], o: [], s: 0 };
    this.toast(`Tanıştın: ${this.name(id)} · ${this.lvlName(p)}`, '#cfc5ef'); writeSave(Game.save);
    return true;
  },
  /* ilişki değişimi: key verilirse aynı olay bir daha sayılmaz */
  change(id, d, neden, key, opts = {}) {
    if (!d) return false;
    if (!this.has(id)) this.meet(id, DLG.pov());
    const e = this.get(id), c = this.cfg(id);
    if (key) { if (e.k.includes(key)) return false; e.k.push(key); if (e.k.length > 60) e.k.shift(); }
    let dd = d > 0 ? Math.max(1, Math.round(d * (c.carpan || 1))) : d;
    if (opts.sohbet) { dd = Math.min(dd, Math.max(0, ILISKI_KURAL.sohbetSiniri - e.s)); e.s += dd; }
    const before = e.p; e.p = clamp(e.p + dd, 0, 100); const real = e.p - before;
    if (!real) { writeSave(Game.save); return false; }
    e.son = `${neden} (${real > 0 ? '+' : ''}${real})`;
    const up = this.lvl(e.p) > this.lvl(before), down = this.lvl(e.p) < this.lvl(before);
    this.toast(`${this.name(id)} ${real > 0 ? '♥ +' : '♡ '}${real}${up || down ? ' · ' + this.lvlName(e.p) : ''}`, real > 0 ? '#ff8fae' : '#a99cd6', up ? 'rel_level' : real > 0 ? 'rel_up' : 'rel_down');
    writeSave(Game.save);
    return true;
  },
  toast(text, col, sfx) { this.toasts.push({ text, col, t: 170 }); if (this.toasts.length > 4) this.toasts.shift(); if (sfx) Sound.sfx(sfx); },
  rewards(id) { return (this.cfg(id).odul || []).map((r, i) => ({ ...r, i })); },
  granted(id, tur) { const e = this.get(id); return e ? this.rewards(id).filter(r => e.o.includes(r.i) && (!tur || r.tur === tur)) : []; },
  discount(id) { return this.granted(id, 'indirim').reduce((m, r) => Math.max(m, r.yuzde || 0), 0); },
  /* eşiği geçilmiş ama henüz verilmemiş ödülleri ver; NPC'nin söyleyeceği satırları döndür */
  rewardLines(id, P) {
    const e = this.get(id); if (!e) return [];
    const out = [], S = Game.save; S.flags = S.flags || {};
    for (const r of this.rewards(id)) {
      if (e.o.includes(r.i) || e.p < r.puan) continue;
      e.o.push(r.i);
      if (r.satir) out.push(...r.satir);
      if (r.tur === 'avokado') { S.avo += r.miktar || 0; out.push(['anlatici', `(${r.miktar} avokado aldın.)`]); }
      else if (r.tur === 'anahtar') { S.flags['anahtar_' + r.anahtar] = 1; out.push(['anlatici', `(Anahtar: ${r.ad}.)`]); }
      else if (r.tur === 'bayrak') S.flags[r.bayrak] = 1;
      else if (r.tur === 'kalp') { S.shop.kalp = Math.min(3, (S.shop.kalp || 0) + 1); out.push(['anlatici', '(Kalıcı olarak +1 can kazandın.)']); }
      else if (r.tur === 'konu') out.push(['anlatici', `(Yeni sohbet konusu açıldı: ${r.ad}.)`]);
      else if (r.tur === 'indirim') out.push(['anlatici', `(${r.ad}.)`]);
      this.toast(`Yeni ilişki ödülü: ${r.ad}`, '#ffd23f', 'secret');
      MEM.ep('iliski_' + id + '_' + r.i, Game.levelId || '');
    }
    if (out.length) writeSave(S);
    return out;
  },
  greet(id) { const c = this.cfg(id), L = this.lvl(this.score(id)); return (c.selam || ILISKI_GENEL.selam)[L] || ILISKI_GENEL.selam[L]; },
  bye(id) { const c = this.cfg(id), L = this.lvl(this.score(id)); return (c.veda || ILISKI_GENEL.veda)[L] || ILISKI_GENEL.veda[L]; },
  pick(arr) { return arr[(Math.random() * arr.length) | 0]; },
  /* tekrar konuşmalarda sohbet menüsü */
  menu(id, lead, P, chat) {
    const e = this.get(id), c = this.cfg(id), O = ILISKI_KURAL.olay, visit = P ? (P._visit = P._visit || Math.random().toString(36).slice(2, 8)) : 'hikaye';
    const used = (k) => e.k.includes(k), opts = [];
    opts.push({ t: { goko: 'Anlat bakalım, neler oluyor?', eftu: 'Kısaca anlat, ne var ne yok?', mete: 'Sohbet edelim mi? Varsa bir şeyler atıştırarak.', esref: 'Biraz sohbet: veri toplamak için ideal.' }[lead] || 'Sohbet edelim.',
      then: chat, rel: { id, d: O.sohbet, neden: 'Sohbet ettiniz', key: 'sohbet:' + visit, sohbet: true } });
    if (!used('hediye:' + visit)) opts.push({ t: `(${ILISKI_KURAL.hediyeBedel} avokado hediye et)`, say: false, tag: 'HEDİYE', cost: ILISKI_KURAL.hediyeBedel,
      then: [[id, this.pick((c.hediye) || ILISKI_GENEL.hediye)]], rel: { id, d: O.hediye, neden: 'Hediye verdin', key: 'hediye:' + visit } });
    if (!used('takil:' + visit)) {
      const m = c.mizah || 0, k = m > 0 ? 'sever' : m < 0 ? 'sevmez' : 'notr', resp = (c.takil && c.takil[k]) || ILISKI_GENEL.takil[k];
      opts.push({ t: this.pick(ILISKI_TAKIL[lead] || ILISKI_TAKIL.goko), tag: 'TAKIL', then: [[id, this.pick(resp)]],
        rel: { id, d: m > 0 ? O.takil_sever : m < 0 ? O.takil_sevmez : O.takil_notr, neden: m < 0 ? 'Takılman hoşuna gitmedi' : 'Takılman hoşuna gitti', key: 'takil:' + visit } });
    }
    if (!used('ters:' + visit)) opts.push({ t: this.pick(ILISKI_TERS[lead] || ILISKI_TERS.goko), tag: 'TERS', then: [[id, this.pick((c.ters) || ILISKI_GENEL.ters)]], rel: { id, d: O.ters, neden: 'Ona ters davrandın', key: 'ters:' + visit } });
    for (const r of this.granted(id, 'konu')) opts.push({ t: r.ad + '?', tag: 'ÖZEL', then: r.satirlar });
    opts.push({ t: 'Hoşça kal.', end: true, then: [[id, this.bye(id)]] });
    return { hub: true, choice: opts };
  },
  /* bu kısımda kahramanı bir kez kurtaracak NPC var mı? */
  savior(lv) { for (const id in this.all()) if (this.granted(id, 'kurtarir').some(r => r.kisim === lv)) return id; return null; },
};

/* ---------- diyalog seçimlerinin ilişki etkileri ---------- */
{
  const pick = DLG.pick;
  DLG.pick = function (st, o) {
    let opt = o;
    if (o.cost) {
      if (Game.save.avo < o.cost) opt = { ...o, then: [['anlatici', '(Yeterli avokadon yok.)']], rel: null, cost: 0 };
      else { Game.save.avo -= o.cost; Sound.sfx('buy'); }
    }
    const r = opt.rel;
    if (r) REL.change(r.id, r.d, r.neden, r.key, { sohbet: r.sohbet });
    if (o.set) for (const k in o.set) if (k.startsWith('q_') && o.set[k] === 1) {
      const giver = NPC_DATA.find(d => d.gorev && 'q_' + d.gorev.id === k);
      if (giver) REL.change(giver.id, ILISKI_KURAL.olay.gorev_kabul, 'Görevini kabul ettin', 'kabul:' + giver.gorev.id);
    }
    return pick.call(this, st, opt);
  };
  // var olan NPC seçeneklerine ilişki etkisi ekle (iliski_data.js > ILISKI_SECENEK)
  const walk = (arr, fn) => { for (const it of arr || []) if (it && !Array.isArray(it)) { if (it.choice) for (const o of it.choice) { fn(o); walk(o.then, fn); } walk(it.then, fn); walk(it.else, fn); } };
  for (const [id, frag, d, neden] of ILISKI_SECENEK) {
    const N = NPC.byId[id]; if (!N) continue; let found = false;
    for (const k in N.diyalog || {}) { const v = N.diyalog[k]; if (Array.isArray(v)) walk(v, o => { if (o.t.includes(frag)) { o.rel = { id, d, neden, key: 'secim:' + frag }; found = true; } }); }
    if (!found) SECIM_HATA.push(`ilişki seçeneği: ${id} "${frag}"`);
  }
}

/* ---------- NPC konuşmasına ilişki katmanı ---------- */
{
  const nl = NPC.lines;
  NPC.lines = function (id, P) {
    const d = this.byId[id]; if (!d) return [];
    const lead = P ? P.p.id : DLG.pov(), first = REL.meet(id, lead), nBefore = this.st(id).n, q = d.gorev ? this.q(d.gorev.id) : null;
    this._teslim = false;
    const base = nl.call(this, id, P), rw = REL.rewardLines(id, P);
    if (this._teslim) { REL.change(id, 10, 'Mektubunu getirdin', 'teslim:' + id); return rw.concat(base); }
    if (first || nBefore === 0 || q === 'yok') return rw.concat(base);
    const greet = [[id, REL.greet(id)]];
    if (!d.gorev) return rw.concat(greet, [REL.menu(id, lead, P, base)]);
    const D = d.diyalog || {}, chat = D.tekrar && D.tekrar.length ? (Array.isArray(D.tekrar[0][0]) ? D.tekrar[nBefore % D.tekrar.length] : D.tekrar) : [[id, REL.greet(id)]];
    return rw.concat(base, [REL.menu(id, lead, P, chat)]);
  };
  const rw = NPC.reward;
  NPC.reward = function (g, P) {
    rw.call(this, g, P);
    const giver = NPC_DATA.find(d => d.gorev === g);
    if (giver) REL.change(giver.id, g.iliski || ILISKI_KURAL.olay.gorev_tamam, 'Görevini tamamladın: ' + g.ad, 'tamam:' + g.id);
  };
}

/* ---------- kısımda: söz tutmama, anahtar zulaları, kurtarma ---------- */
{
  const P0 = Play.prototype, ic = P0.initCombat;
  P0.initCombat = function () {
    ic.call(this);
    const ch = Number(this.levelId[0]), F = (Game.save.flags = Game.save.flags || {});
    for (const d of NPC_DATA) {                        // görev kabul edilip bölüm geçildiyse: söz tutulmadı (sonradan bitirmek hâlâ mümkün)
      if (!d.gorev || NPC.q(d.gorev.id) !== 'aktif' || !REL.has(d.id)) continue;
      const gch = Number(((d.yer || [])[0] || {}).kisim ? d.yer[0].kisim[0] : 0);
      if (gch && ch > gch) REL.change(d.id, ILISKI_KURAL.olay.soz_tutmadi, 'Sözünü tutmadın: ' + d.gorev.ad, 'soz:' + d.gorev.id);
    }
    this.zulas = [];
    for (const z of ILISKI_ZULA) {
      if (z.kisim !== this.levelId || !F['anahtar_' + z.id] || F['zula_' + z.id]) continue;
      const g = NPC.groundAt(this.lv, z.sutun); if (g) this.zulas.push({ z, x: g.c * TS, y: g.r * TS + 2, w: 16, h: 14 });
    }
  };
  const upd = P0.update;
  P0.update = function () {
    upd.call(this);
    if (this.talk || !this.p) return;
    for (const c of this.zulas || []) if (!c.open && overlap(this.p, c)) {
      c.open = true; const F = Game.save.flags; F['zula_' + c.z.id] = 1;
      const a = (c.z.odul || {}).avokado || 0; Game.save.avo += a;
      this.burst(c.x + 8, c.y + 4, '#ffd23f', 30, 2.2); Sound.sfx('big');
      this.say(`${c.z.ad} açıldı! +${a} avokado`, c.x - 40, c.y - 14, '#ffd23f');
      MEM.ep('zula_' + c.z.id, this.levelId); writeSave(Game.save);
    }
  };
  const hz = P0.hazard;
  P0.hazard = function () {
    const p = this.p;
    if (p && !p.dead && !p.shield && !this._kurtarildi) {
      const id = REL.savior(this.levelId);
      if (id) { this._kurtarildi = true; p.hp++; hz.call(this); REL.toast(`${REL.name(id)} seni yakaladı!`, '#8ee06a', 'heart'); return; }
    }
    hz.call(this);
  };
  const dp = P0.drawPuzzles;
  P0.drawPuzzles = function (g, cx, cy) {
    dp.call(this, g, cx, cy);
    for (const c of this.zulas || []) {
      const x = Math.round(c.x - cx), y = Math.round(c.y - cy);
      g.fillStyle = OL; g.fillRect(x + 1, y + 1, 14, 13); g.fillStyle = c.open ? '#5a3a2a' : '#9a6a44'; g.fillRect(x + 2, y + 2, 12, 11);
      g.fillStyle = '#ffd23f'; g.fillRect(x + 2, y + 6, 12, 1); g.fillRect(x + 7, y + 5, 2, 3);
      if (!c.open && (this.t >> 3) % 4 === 0) { g.fillStyle = '#fff6b0'; g.fillRect(x + 12, y, 1, 1); g.fillRect(x + 3, y + 3, 1, 1); }
    }
  };
}

/* ---------- bildirimler (her ekranda en üstte) ve sesler ---------- */
{
  const gd = Game.draw, gu = Game.update;
  Game.update = function () { gu.call(this); for (const t of REL.toasts) t.t--; REL.toasts = REL.toasts.filter(t => t.t > 0); };
  Game.draw = function () {
    gd.call(this);
    REL.toasts.forEach((t, i) => {
      const a = Math.min(1, t.t / 25, (170 - t.t) / 8 + 0.3), y = 96 + i * 30;
      ctx.globalAlpha = a; ctx.font = UI.font(14, false, true);
      const w = ctx.measureText(t.text).width + 30;
      panel(ctx, 320 - w / 2, y - 18, w, 26, 'rgba(36,27,70,0.94)', t.col);
      text(ctx, t.text, 320, y, 14, t.col, 'center', 600); ctx.globalAlpha = 1;
    });
  };
  const sf = Sound.sfx;
  Sound.sfx = function (n) {
    if (n === 'rel_up') this.seq([659, 880], 0.06, 'triangle', 0.05);
    else if (n === 'rel_down') this.seq([440, 330], 0.08, 'triangle', 0.05);
    else if (n === 'rel_level') this.seq([523, 659, 784, 1047, 1319], 0.07, 'triangle', 0.07);
    else sf.call(this, n);
  };
}

/* ---------- İlişkiler ekranı (ana menüden ya da duraklatınca Tab) ---------- */
{
  const ti = Game.titleItems;
  Game.titleItems = function () {
    const it = ti.call(this);
    if (Object.keys(REL.all()).length && !it.some(i => i.label === 'İlişkiler')) it.splice(Math.max(0, it.length - 2), 0, { label: 'İlişkiler', go: () => this.openRel('title') });
    if (this.menu >= it.length) this.menu = 0;
    return it;
  };
  Game.openRel = function (from) { this.relFrom = from; this.relSel = 0; this.relTop = 0; this.relPrev = this.scene; this.scene = 'iliski'; Sound.sfx('select'); };
  const up = Game.u_play;
  Game.u_play = function () { if (this.paused && Input.tap('swap')) { this.openRel('play'); return; } up.call(this); };
  const dp = Game.d_play;
  Game.d_play = function () { dp.call(this); if (this.paused) text(ctx, 'Tab: İlişkiler', 320, 300, 14, '#ffd23f', 'center', 600); };
  Game.u_iliski = function () {
    const ids = REL.list(), n = ids.length;
    if (Input.tap('back') || Input.tap('swap') || (!n && Input.tap('ok'))) { Sound.sfx('ok'); if (this.relFrom === 'play') this.scene = 'play'; else this.toTitle(); return; }
    if (!n) return;
    if (Input.tap('up')) { this.relSel = (this.relSel + n - 1) % n; Sound.sfx('select'); }
    if (Input.tap('down')) { this.relSel = (this.relSel + 1) % n; Sound.sfx('select'); }
    for (let i = 0; i < 8; i++) if (inBox(Input.click, 20, 64 + i * 34, 236, 32) && this.relTop + i < n) this.relSel = this.relTop + i;
    if (this.relSel < this.relTop) this.relTop = this.relSel; if (this.relSel >= this.relTop + 8) this.relTop = this.relSel - 7;
  };
  REL.list = () => Object.keys(REL.all()).filter(id => SPEAKERS[id]).sort((a, b) => REL.score(b) - REL.score(a));
  Game.d_iliski = function () {
    const t = this.t, ids = REL.list();
    drawScenery('koru', t, t * 0.1); ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(18,12,38,0.72)'; ctx.fillRect(0, 0, 640, 360);
    text(ctx, 'İlişkiler', 320, 38, 26, '#ffd23f', 'center', 700);
    text(ctx, '↑ ↓ seç · Esc geri', 620, 38, 12, '#cfc5ef', 'right');
    if (!ids.length) { text(ctx, 'Henüz kimseyle tanışmadın. Kısımlarda NPC\'lerin yanında ↑ ile konuş.', 320, 180, 15, '#ffffff', 'center'); return; }
    ids.slice(this.relTop, this.relTop + 8).forEach((id, k) => {
      const i = this.relTop + k, on = i === this.relSel, y = 64 + k * 34, e = REL.get(id), col = REL.lvlCol(e.p);
      panel(ctx, 20, y, 236, 32, on ? 'rgba(255,210,63,0.22)' : 'rgba(36,27,70,0.9)', on ? '#ffd23f' : '#5a4a99');
      const img = speakerSprite(id, t), s = Math.min(1.2, 24 / Math.max(img.width, img.height));
      ctx.drawImage(img, 30, y + 16 - img.height * s / 2, img.width * s, img.height * s);
      text(ctx, REL.name(id), 60, y + 15, 13, '#ffffff', 'left', 700);
      text(ctx, REL.lvlName(e.p), 60, y + 27, 11, col, 'left', 600);
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(170, y + 13, 76, 6); ctx.fillStyle = col; ctx.fillRect(170, y + 13, 76 * e.p / 100, 6);
    });
    if (ids.length > 8) text(ctx, `${this.relTop + 1}-${Math.min(ids.length, this.relTop + 8)} / ${ids.length}`, 138, 346, 11, '#a99cd6', 'center');
    const id = ids[this.relSel], e = REL.get(id), sp = SPEAKERS[id], col = REL.lvlCol(e.p);
    panel(ctx, 268, 64, 352, 284, 'rgba(36,27,70,0.95)', sp.color);
    UI.portrait(ctx, speakerSprite(id, t), 282, 78, 76, sp.color, t, false);
    UI.plate(ctx, 370, 70, REL.name(id), sp.color);
    text(ctx, `${REL.lvlName(e.p)} · ${e.p}/100`, 372, 112, 16, col, 'left', 700);
    ILISKI_KURAL.seviyeler.forEach((L, i) => { ctx.fillStyle = e.p >= L[0] ? L[2] : 'rgba(255,255,255,0.12)'; ctx.fillRect(372 + i * 46, 120, 42, 8); });
    const kisilik = (NPC.byId[id] || {}).kisilik;
    if (kisilik) UI.draw(ctx, UI.layout(kisilik, 232, 12, '#cfc5ef'), 372, 146, 12, 15);
    let y = 182;
    text(ctx, 'Son değişiklik', 284, y, 13, '#ffd23f', 'left', 700); y += 17;
    UI.draw(ctx, UI.layout(e.son || '-', 322, 13), 284, y, 13, 16); y += 26;
    const got = REL.granted(id), rest = REL.rewards(id).filter(r => !e.o.includes(r.i));
    text(ctx, 'Açılanlar', 284, y, 13, '#ffd23f', 'left', 700); y += 17;
    if (!got.length) { text(ctx, 'Henüz yok.', 284, y, 13, '#a99cd6'); y += 17; }
    for (const r of got.slice(0, 4)) { text(ctx, '✓ ' + r.ad, 284, y, 13, '#8ee06a'); y += 17; }
    y += 6; text(ctx, 'İpucu', 284, y, 13, '#ffd23f', 'left', 700); y += 17;
    const nx = rest.find(r => !r.gizli);
    const hint = nx ? `${nx.ipucu || nx.ad} (${nx.puan} puan)` : rest.length ? 'Bu ilişkide hâlâ sürprizler olabilir...' : 'Bu ilişkinin bütün ödüllerini açtın.';
    UI.draw(ctx, UI.layout(hint, 322, 13, '#e6ddff'), 284, y, 13, 16);
    text(ctx, 'Sohbet, hediye ve görevler yakınlaştırır; kabalık uzaklaştırır.', 444, 340, 11, '#a99cd6', 'center');
  };
}
