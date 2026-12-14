'use strict';
/* Yıldız Taşı: NPC motoru (Oturum 8). Veriler `npc_data.js`'te; bu dosyada metin yok.
   - NPC'leri koşullarına göre kısımlara yerleştirir (satır otomatik), görünüşlerini veriden çizer.
   - ↑ ile konuşma: oyun durur, hikâyedeki diyalog motoru (seçimler, koşullar, bayraklar) kullanılır.
   - Görevler: bul / yen / ulaş / ilet. Durumlar kayıtta: save.flags['q_<görev>'] = 1 aktif, 2 bitti; save.npc[id].n konuşma sayısı. */

const NPC = {
  byId: {},
  st(id) { const S = Game.save; S.npc = S.npc || {}; return S.npc[id] || (S.npc[id] = { n: 0 }); },
  q(id) { const v = (Game.save.flags || {})['q_' + id]; return v === 2 ? 'bitti' : v === 1 ? 'aktif' : 'yok'; },
  flags() { const S = Game.save; return S.flags || (S.flags = {}); },
  ok(c) {
    if (!c) return true;
    const S = Game.save, rest = {};
    for (const k in c) {
      const v = c[k];
      if (k === 'adimMin') { if (S.step < v) return false; }
      else if (k === 'adimMax') { if (S.step > v) return false; }
      else if (k === 'bitti') { if (!S.best || !S.best[v]) return false; }
      else if (k === 'q') { for (const id in v) if (this.q(id) !== v[id]) return false; }
      else if (k === 'gizliBulundu') { if (!(MEM.get().lv[v] && MEM.get().lv[v].gizli > 0)) return false; }
      else if (k === 'konustu') { if (!this.st(v).n) return false; }
      else if (k === 'any') { if (!v.some(x => this.ok(x))) return false; }
      else rest[k] = v;
    }
    return DLG.ok(rest);
  },
  place(d) { if (d.kapali || !this.ok(d.gorunme)) return null; return (d.yer || []).find(y => this.ok(y.kosul)) || null; },
  done(g) {
    const F = this.flags(), H = g.hedef;
    if (g.tur === 'bul') return H.yerler.every((_, i) => F[`qi_${g.id}_${i}`]);
    if (g.tur === 'yen') return (F['qk_' + g.id] || 0) >= H.sayi;
    if (g.tur === 'ulas') return !!F['qu_' + g.id];
    if (g.tur === 'ilet') return !!F['qd_' + g.id];
    return false;
  },
  reward(g, P) {
    const S = Game.save, O = g.odul || {};
    S.flags['q_' + g.id] = 2;
    if (O.avokado) { S.avo += O.avokado; if (P) P.say(`+${O.avokado} avokado`, P.p.x - 16, P.p.y - 20, '#d8f7a6'); }
    if (O.bayrak) S.flags[O.bayrak] = 1;
    if (O.bond) for (const k in O.bond) S.bond[k] = clamp((S.bond[k] || 0) + O.bond[k], -10, 10);
    MEM.ep('gorev_' + g.id, Game.levelId); Sound.sfx('secret'); writeSave(S);
  },
  /* konuşmanın satırlarını duruma göre kur */
  lines(id, P) {
    const d = this.byId[id]; if (!d) return [];
    const D = d.diyalog || {}, s = this.st(id), g = d.gorev, lead = P ? P.p.id : DLG.pov(), out = [];
    const rot = (arr) => arr && arr.length ? (Array.isArray(arr[0][0]) ? arr[(s.n) % arr.length] : arr) : null;
    for (const h of D.hatirla || []) if (this.ok(h[2])) out.push([h[0], h[1]]);
    // başka bir NPC'nin "ilet" görevinin hedefi miyim?
    for (const o of NPC_DATA) if (o.gorev && o.gorev.tur === 'ilet' && o.gorev.hedef.npc === id && this.q(o.gorev.id) === 'aktif') {
      this.flags()['qd_' + o.gorev.id] = 1; this.reward(o.gorev, P); this._teslim = true;
      return out.concat(D.teslim || [[id, 'Bana mı? Teşekkürler!']]);
    }
    if (s.n === 0 && D.pov && D.pov[lead]) out.push(...D.pov[lead]);
    if (g) {
      const q = this.q(g.id);
      if (q === 'yok') out.push(...(D.gorevOnce || []));
      else if (q === 'aktif' && this.done(g)) { this.reward(g, P); out.push(...(D.gorevTamam || [])); }
      else if (q === 'aktif') out.push(...(D.gorevSirasinda || []));
      else out.push(...(rot(D.gorevSonra) || rot(D.tekrar) || []));
    } else if (s.n === 0) out.push(...(D.ilk || []));
    else out.push(...(rot(D.tekrar) || D.ilk || []));
    if (s.n === 0 && d.ilkOdul) { const O = d.ilkOdul; if (O.avokado) { Game.save.avo += O.avokado; if (P) P.say(`+${O.avokado} avokado`, P.p.x - 16, P.p.y - 20, '#d8f7a6'); Sound.sfx('buy'); } }
    s.n++; writeSave(Game.save);
    return out.length ? out : [[id, '...']];
  },
  groundAt(L, col, highest) {
    let best = null;
    for (let d = 0; d <= 14; d++) for (const c of d ? [col + d, col - d] : [col]) {
      if (c < 1 || c >= L.w - 1) continue;
      for (let r = 1; r < L.h - 1; r++) {
        if (L.solid(c, r + 1) && !L.solid(c, r) && !L.solid(c, r - 1) && L.tile(c, r) !== '^' && !'KO'.includes(L.tile(c, r + 1))) {   // çürük ve zıplatan zemine konmaz
          if (highest) { if (!best || r < best.r) best = { c, r }; }
          else if (!best || (d < best.d) || (d === best.d && r > best.r)) best = { c, r, d };
        }
      }
      if (!highest && best && best.d <= d) return best;
      if (highest && d >= 3) return best;
    }
    return best;
  },
};

/* ---------- çizimler: insanlar kahraman çizicisiyle, hayvanlar şablonla ---------- */
const NPC_HAIR = {
  kisa: g => (A, o, H) => [[A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 2], [A.hair, 4, 4 + o, 2, 3], [A.hair, 13, 3 + o, 2, 2], [H, 6, 1 + o, 3, 1]],
  uzun: g => (A, o, H) => [[A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 2], [A.hair, 3, 4 + o, 3, 10], [A.hair, 13, 4 + o, 2, 7], [H, 6, 1 + o, 4, 1]],
  topuz: g => (A, o, H) => [[A.hair, 8, 0 + o, 4, 2], [A.hair, 5, 1 + o, 9, 3], [A.hair, 4, 2 + o, 11, 2], [A.hair, 4, 4 + o, 2, 4], [H, 9, 0 + o, 2, 1], [H, 6, 2 + o, 3, 1]],
  kel: g => (A, o, H) => [[A.hair, 4, 5 + o, 2, 3], [A.hair, 13, 5 + o, 2, 2]],
  sapka: g => (A, o, H) => [[g.sapka || '#8a5a3a', 5, 0 + o, 9, 3], [shade(g.sapka || '#8a5a3a', -0.3), 3, 3 + o, 13, 1], [shade(g.sapka || '#8a5a3a', 0.3), 6, 0 + o, 3, 1], [A.hair, 4, 4 + o, 2, 3], [A.hair, 13, 4 + o, 2, 2]],
  kask: g => (A, o, H) => [['#ffd23f', 5, 0 + o, 9, 3], ['#e8a91b', 3, 3 + o, 13, 1], ['#fff6b0', 9, 1 + o, 3, 2], ['#ffffff', 10, 1 + o, 1, 1], [A.hair, 4, 4 + o, 2, 3], [A.hair, 13, 4 + o, 2, 2]],
};
const NPC_ANIMAL = {
  tavsan: (c, c2, f) => [[c, 3, 8, 10, 7], [c, 9, 4, 6, 6], [c, 10, 0 + f, 2, 5 - f], [c, 13, 0, 2, 5], [c2, 10, 1 + f, 1, 3 - f], [c2, 13, 1, 1, 3], [OL, 13, 6, 1, 1], [c2, 15, 7, 1, 1],
    ['#ffffff', 2, 9, 2, 2], [shade(c, -0.25), 4, 14, 3, 1], [shade(c, -0.25), 10, 14, 3, 1], [shade(c, -0.12), 4, 12, 6, 2]],
  kurbaga: (c, c2, f) => [[c, 2, 4, 12, 7], [c, 3, 1, 4, 4], [c, 9, 1, 4, 4], ['#ffffff', 4, 2, 2, 2], ['#ffffff', 10, 2, 2, 2], [OL, 5, 2, 1, 2], [OL, 11, 2, 1, 2],
    [c2, 4, 7, 8, 3], [OL, 5, 6, 6, f ? 2 : 1], [shade(c, -0.25), 1, 10, 4, 1], [shade(c, -0.25), 11, 10, 4, 1]],
  kus: (c, c2, f) => [[c, 3, 4, 8, 6], [c, 8, 1, 5, 5], [c2, 13, 3, 1, 2], [OL, 10, 2, 1, 1], f ? [shade(c, -0.22), 4, 2, 5, 2] : [shade(c, -0.22), 3, 5, 5, 3], [c, 0, 6, 3, 2], [c2, 6, 10, 1, 2], [c2, 8, 10, 1, 2]],
  sincap: (c, c2, f) => [[c, 0, 2 + f, 6, 10], [c2, 1, 3 + f, 3, 7], [c, 6, 7, 6, 7], [c, 9, 3, 6, 5], [c, 10, 1, 2, 2], [OL, 13, 5, 1, 1], [OL, 15, 6, 1, 1], [c2, 9, 9, 3, 4], [shade(c, -0.25), 7, 14, 2, 1], [shade(c, -0.25), 11, 14, 2, 1]],
  sis: (c, c2, f) => [[c, 3, 4, 10, 8], [c, 2, 6, 12, 5], [c, 5, 2, 3, 3], [c, 8, 1, 4, 4], [c2, 2, 10, 12, 1], ['#ffffff', 6, 5, 2, 3], ['#ffffff', 10, 5, 2, 3], [OL, 7, 6, 1, 2], [OL, 11, 6, 1, 2], [OL, 8, 9, 3, f ? 2 : 1], [c2, 4 + f, 12, 3, 1], [c2, 9 - f, 12, 3, 1]],
};
function npcSprites(d) {
  const g = d.gorunum || { tur: 'hayvan', hayvan: 'sis', renk: '#d6d0f0' };
  if (g.tur === 'insan') {
    const k = 'n_' + d.id;
    ART[k] = { hair: g.sac || '#5a3a2a', shirt: g.gomlek || '#8a8aa8', pants: g.pantolon || '#3a3a50', shoe: g.ayakkabi || '#3a2a2a', dress: g.etek ? 1 : 0, beard: g.sakal ? 1 : 0 };
    const base = (NPC_HAIR[g.stil] || NPC_HAIR.kisa)(g);
    HAIR[k] = g.sakal ? (A, o, H) => base(A, o, H).concat([[A.hair, 8, 9 + o, 7, 3], [A.hair, 7, 8 + o, 1, 2], [A.hair, 14, 8 + o, 1, 2]]) : base;
    return { idle: [charSprite(k, 'idle', 0), charSprite(k, 'talk', 1)], walk: [0, 1, 2, 3, 4, 5].map(f => charSprite(k, 'run6', f)) };
  }
  const T = NPC_ANIMAL[g.hayvan] || NPC_ANIMAL.sis, c = g.renk || '#d6d0f0', c2 = g.renk2 || shade(c, 0.35);
  const fr = f => selOut(paint(16, 16, T(c, c2, f), null));
  return { idle: [fr(0), fr(1)], walk: [fr(0), fr(1)] };
}
const NPC_ITEM = {
  kova: paint(12, 11, [['#8a9ab5', 2, 2, 8, 8], ['#b9c6e6', 2, 2, 8, 1], ['#6fd3ff', 3, 3, 6, 1], ['#5a6a85', 1, 1, 10, 1], ['#5a6a85', 1, 0, 1, 2], ['#5a6a85', 10, 0, 1, 2]]),
  kurdele: paint(12, 12, [['#ff8fae', 1, 2, 4, 2], ['#ffd23f', 4, 4, 4, 2], ['#ff8fae', 7, 6, 4, 2], ['#ffd23f', 9, 8, 2, 3]]),
};
for (const d of NPC_DATA) {
  if (d.kapali) continue;
  NPC.byId[d.id] = d;
  SPEAKERS[d.id] = { name: d.ad, color: d.renk || '#ffffff' };
  if (d.ses) UI.VOX[d.id] = d.ses;
  d._spr = npcSprites(d);
  SPR.npc[d.id] = d._spr.idle;                 // hikâye ve portre çizimleri için (castSprite / speakerSprite)
}

/* ---------- kısma yerleştirme ---------- */
{
  const ic = Play.prototype.initCombat;
  Play.prototype.initCombat = function () {
    ic.call(this);
    const L = this.lv, id = this.levelId, F = NPC.flags();
    this.npc2 = []; this.qItems = []; this.qGoals = []; this.talk = null;
    for (const d of NPC_DATA) {
      const y = NPC.place(d);
      if (!y || y.kisim !== id) continue;
      const g = NPC.groundAt(L, y.sutun); if (!g) continue;
      const S = d._spr.idle[0];
      this.npc2.push({ d, x: g.c * TS + 8 - S.width / 2, y: (g.r + 1) * TS - S.height + (d.hareket === 'ucar' ? -10 : 0), hx: g.c * TS + 8 - S.width / 2, w: S.width, h: S.height, t: (g.c * 13) % 200, face: -1, cd: 0, bal: 0 });
    }
    for (const d of NPC_DATA) {
      const G = d.gorev; if (!G || d.kapali || NPC.q(G.id) !== 'aktif') continue;
      if (G.tur === 'bul') G.hedef.yerler.forEach(([k, c], i) => {
        if (k !== id || F[`qi_${G.id}_${i}`]) return;
        const g = NPC.groundAt(L, c); if (g) this.qItems.push({ g: G, i, esya: G.hedef.esya, x: g.c * TS + 2, y: g.r * TS + 2, w: 12, h: 12 });
      });
      if (G.tur === 'ulas' && G.hedef.kisim === id && !F['qu_' + G.id]) { const g = NPC.groundAt(L, G.hedef.sutun, true); if (g) this.qGoals.push({ g: G, x: g.c * TS, y: g.r * TS - 8, w: 16, h: 24 }); }
    }
  };
}

/* ---------- güncelleme: konuşma sırasında oyun durur ---------- */
{
  const upd = Play.prototype.update;
  Play.prototype.update = function () {
    if (this.talk) { if (this.fade > 0) this.fade--; NPC.updateTalk(this); return; }      // konuşurken oyun durur, ekran kararması yine biter
    upd.call(this);
    const p = this.p; if (!p || !this.npc2) return;
    this.nearNpc = null;
    for (const n of this.npc2) {
      n.t++; if (n.cd > 0) n.cd--;
      const dx = p.x + p.w / 2 - (n.x + n.w / 2), dist = Math.abs(dx) + Math.abs(p.y - n.y) * 0.5;
      if (n.d.hareket === 'gezer' && dist > 50) { n.walk = Math.sin(n.t * 0.012) > 0.3 ? Math.sign(Math.sin(n.t * 0.006)) : 0; n.x = clamp(n.x + n.walk * 0.3, n.hx - 24, n.hx + 24); if (n.walk) n.face = n.walk; }
      else { n.walk = 0; if (Math.abs(dx) > 4) n.face = dx > 0 ? 1 : -1; }
      if (n.d.balon && dist < 100 && n.t % 260 === 0) n.bal = 200;
      if (n.bal > 0) n.bal--;
      if (dist < 26 && !p.dead && !this.done) {
        this.nearNpc = n;
        if (Input.tap('up') && !Input.held('attack') && n.cd <= 0 && p.onGround) NPC.startTalk(this, n);
      }
    }
    for (const it of this.qItems) if (!it.got && overlap(p, it)) {
      it.got = true; NPC.flags()[`qi_${it.g.id}_${it.i}`] = 1; writeSave(this.g.save); Sound.sfx('weapon'); this.burst(it.x + 6, it.y + 6, '#ffd23f', 16, 1.6);
      this.say(NPC.done(it.g) ? `${it.g.ad}: tamam! Sahibine dön.` : `${it.g.ad}: bir parça bulundu`, it.x - 30, it.y - 12, '#ffd23f');
    }
    for (const q of this.qGoals) if (!q.got && overlap(p, q)) {
      q.got = true; NPC.flags()['qu_' + q.g.id] = 1; writeSave(this.g.save); Sound.sfx('shard'); this.say(`${q.g.ad}: ulaştın! Görevi verene dön.`, q.x - 40, q.y - 12, '#ffd23f');
    }
  };
  const def = Play.prototype.defeat;
  Play.prototype.defeat = function (e, dir, stomp) {
    const was = e.alive; def.call(this, e, dir, stomp);
    if (!was || e.alive) return;
    for (const d of NPC_DATA) { const G = d.gorev; if (G && G.tur === 'yen' && G.hedef.kisim === this.levelId && G.hedef.dusman === e.type && NPC.q(G.id) === 'aktif') { const F = NPC.flags(); F['qk_' + G.id] = (F['qk_' + G.id] || 0) + 1; if (F['qk_' + G.id] === G.hedef.sayi) this.say(`${G.ad}: tamam! Görevi verene dön.`, e.x - 30, e.y - 14, '#ffd23f'); writeSave(this.g.save); } }
  };
}
NPC.startTalk = function (P, n) {
  const L = this.lines(n.d.id, P);
  P.talk = { id: 'npc:' + n.d.id, npc: n, D: { lines: L, title: n.d.ad, theme: P.lv.theme }, i: 0, shown: 0 };
  P.quip = null; P.quips = []; Sound.sfx('radio'); DLG.prep(P.talk);
};
NPC.updateTalk = function (P) {
  const st = P.talk, end = () => { st.npc.cd = 40; P.talk = null; Input.clear(); };
  if (st.choice) {
    const C = st.choice, n = C.opts.length;
    if (Input.tap('up')) { C.sel = (C.sel + n - 1) % n; Sound.sfx('select'); }
    if (Input.tap('down')) { C.sel = (C.sel + 1) % n; Sound.sfx('select'); }
    for (let k = 0; k < n; k++) if (Input.tap('c' + (k + 1))) { C.sel = k; Input.hit.add('ok'); }
    if (C.boxes) C.boxes.forEach((b, k) => { if (inBox(Input.click, b.x, b.y, b.w, b.h)) { C.sel = k; Input.hit.add('ok'); } });
    if (Input.tap('ok', 'skill', 'attack')) DLG.pick(st, C.opts[C.sel]);
    return;
  }
  if (!st.cur) { end(); return; }
  DLG.layoutLine(st);
  const pg = st.pages[st.page], full = UI.count(pg);
  UI.type(st, pg, st.cur[0], Input.held('attack'));
  if (Input.tap('back')) { end(); return; }
  if (Input.tap('ok', 'skill', 'up') || Input.click) {
    if (st.shown < full) st.shown = full;
    else if (st.page < st.pages.length - 1) { st.page++; st.shown = 0; }
    else { st.i++; st.shown = 0; DLG.settle(st); if (!st.cur && !st.choice) end(); }
  }
};

/* ---------- çizim: NPC'ler dünyada, düşmanlardan önce ---------- */
{
  const dp = Play.prototype.drawPuzzles;
  Play.prototype.drawPuzzles = function (g, cx, cy) {
    if (dp) dp.call(this, g, cx, cy);
    const t = this.t;
    for (const n of this.npc2 || []) {
      if (n.x < cx - 30 || n.x > cx + VW + 30) continue;
      const talking = this.talk && this.talk.npc === n && this.talk.cur && this.talk.cur[0] === n.d.id;
      const img = n.walk ? n.d._spr.walk[(t >> 3) % n.d._spr.walk.length] : n.d._spr.idle[talking ? (t >> 3) % 2 : 0];
      const bob = n.d.hareket === 'ucar' ? Math.round(Math.sin(t * 0.08) * 2) : 0;
      blit(g, img, n.x - cx, n.y - cy + bob, n.face < 0);
      if (n.d.gorev && NPC.q(n.d.gorev.id) !== 'bitti') {              // görev işareti: ! (yeni) ya da ? (sürüyor)
        const q = NPC.q(n.d.gorev.id), c = q === 'aktif' && NPC.done(n.d.gorev) ? '#8ee06a' : '#ffd23f';
        g.fillStyle = OL; g.fillRect(Math.round(n.x + n.w / 2 - cx) - 2, Math.round(n.y - cy) - 12 + bob + Math.round(Math.sin(t * 0.15)), 4, 9);
        g.fillStyle = c; g.fillRect(Math.round(n.x + n.w / 2 - cx) - 1, Math.round(n.y - cy) - 11 + bob + Math.round(Math.sin(t * 0.15)), 2, q === 'aktif' ? 3 : 5);
        g.fillRect(Math.round(n.x + n.w / 2 - cx) - 1, Math.round(n.y - cy) - (q === 'aktif' ? 6 : 5) + bob + Math.round(Math.sin(t * 0.15)), 2, 2);
      }
    }
    for (const it of this.qItems || []) if (!it.got) {
      const img = NPC_ITEM[it.esya] || NPC_ITEM.kova, by = Math.round(Math.sin(t * 0.1) * 2);
      g.fillStyle = 'rgba(255,230,120,0.25)'; g.beginPath(); g.arc(it.x + 6 - cx, it.y + 6 - cy + by, 10, 0, 7); g.fill();
      g.drawImage(img, Math.round(it.x - cx), Math.round(it.y - cy + by));
    }
    for (const q of this.qGoals || []) if (!q.got) { g.fillStyle = `rgba(255,210,63,${0.25 + Math.sin(t * 0.1) * 0.15})`; g.fillRect(Math.round(q.x - cx) + 6, Math.round(q.y - cy), 4, 16); g.fillRect(Math.round(q.x - cx) + 2, Math.round(q.y - cy), 12, 3); }
  };
}

/* ---------- arayüz: konuş işareti, atmosfer balonları, görev listesi, konuşma kutusu ---------- */
{
  const ui = Play.prototype.drawCombatUI;
  Play.prototype.drawCombatUI = function (c) {
    ui.call(this, c);
    const cx = this.cam.x, cy = this.cam.y, t = this.t;
    for (const n of this.npc2 || []) {
      const sx = (n.x + n.w / 2 - cx) * 2, sy = (n.y - cy) * 2;
      if (n.bal > 0 && n.d.balon && !this.talk) {
        const s = n.d.balon[((n.t / 260) | 0) % n.d.balon.length], F = UI.fit(s, 150, 2, 12, 11);
        const w = Math.max(...F.lines.map(l => l.reduce((a, p) => a + p.w, 0))) + 16, h = F.lines.length * 15 + 10;
        c.globalAlpha = Math.min(1, n.bal / 20, (200 - n.bal) / 10 + 0.2);
        panel(c, sx - w / 2, sy - h - 22, w, h, 'rgba(255,250,240,0.95)', n.d.renk || '#fff');
        UI.draw(c, F.lines.map(l => l.map(p => ({ ...p, col: p.col === '#ffffff' ? '#2a1b33' : p.col }))), sx, sy - h - 22 + 18, F.size, 15, Infinity, 'center');
        c.globalAlpha = 1;
      }
    }
    const n = this.nearNpc;
    if (n && !this.talk) { const sx = (n.x + n.w / 2 - cx) * 2, sy = (n.y - cy) * 2; panel(c, sx - 34, sy - 52, 68, 22, 'rgba(36,27,70,0.92)', n.d.renk || '#fff'); text(c, '↑ Konuş', sx, sy - 36, 13, '#ffffff', 'center', 700); }
    const lv = this.levelId, rel = d => { const H = d.gorev.hedef; return (d.yer || []).some(y => y.kisim === lv) || H.kisim === lv || (H.yerler || []).some(y => y[0] === lv) || (H.npc && (NPC.byId[H.npc].yer || []).some(y => y.kisim === lv)); };
    const act = NPC_DATA.filter(d => d.gorev && !d.kapali && NPC.q(d.gorev.id) === 'aktif' && rel(d)).slice(0, 3);   // bu kısımla ilgili görevler
    act.forEach((d, i) => {
      const G = d.gorev, F = NPC.flags(), H = G.hedef;
      const prog = G.tur === 'bul' ? `${H.yerler.filter((_, k) => F[`qi_${G.id}_${k}`]).length}/${H.yerler.length}` : G.tur === 'yen' ? `${Math.min(H.sayi, F['qk_' + G.id] || 0)}/${H.sayi}` : NPC.done(G) ? 'tamam' : '...';
      text(c, `◆ ${G.ad} ${prog}${NPC.done(G) ? ' → ' + d.ad : ''}`, 14, 74 + i * 16, 12, NPC.done(G) ? '#8ee06a' : '#ffe9a8', 'left', 600);
    });
    if (this.talk) NPC.drawTalk(c, this.talk, t, this.p.id);
  };
}
NPC.drawTalk = function (c, st, t, lead) {
  c.fillStyle = 'rgba(12,8,24,0.35)'; c.fillRect(0, 0, 640, 360);
  if (st.choice) {
    const C = st.choice, V = SPEAKERS[lead];
    const TAGC = { 'HEDİYE': '#8ee06a', 'TAKIL': '#ffd23f', 'TERS': '#ff8fae', 'ÖZEL': '#9ef0ff', 'HATIRLA': '#9ef0ff' };
    const rows = C.opts.map((o, k) => {
      const tag = o.tag || (o.pov ? VOICE[lead].name : o.req && (o.req.f || o.req.bond) ? 'HATIRLA' : '');
      const toks = (tag ? [{ t: `[${tag}] `, col: TAGC[tag] || VOICE[lead].color }] : []).concat(UI.tokens(DLG.fill(o.t), k === C.sel ? '#ffffff' : '#cfc5ef'));
      return UI.layout(toks, 450, 15);
    });
    const total = rows.reduce((s, r) => s + r.length, 0), lh = 20, h = Math.max(100, 40 + total * lh + rows.length * 6), y0 = 348 - h;
    panel(c, 16, y0, 608, h, 'rgba(36,27,70,0.96)', V.color);
    UI.portrait(c, SPR.chars[lead].talk[(t >> 4) % 2], 28, y0 + 12, 80, V.color, t, false);
    UI.plate(c, 128, y0 - 10, `${V.name} ne diyecek?`, V.color);
    let y = y0 + 37; C.boxes = [];
    rows.forEach((r, k) => {
      const on = k === C.sel, bh = r.length * lh + 4;
      if (on) { c.fillStyle = 'rgba(255,210,63,0.16)'; c.fillRect(130, y - 17, 482, bh); c.fillStyle = '#ffd23f'; c.fillRect(130, y - 16, 2, bh - 2); }
      text(c, `${k + 1}.`, 138, y, 15, on ? '#ffd23f' : '#8a78d6', 'left', 700); UI.draw(c, r, 158, y, 15, lh);
      C.boxes.push({ x: 130, y: y - 17, w: 482, h: bh }); y += r.length * lh + 6;
    });
    return;
  }
  const cur = st.cur || st.last; if (!cur) return; st.last = cur;
  DLG.layoutLine(st);
  const sp = SPEAKERS[cur[0]] || SPEAKERS.anlatici, pg = st.pages[st.page], done = st.shown >= UI.count(pg);
  panel(c, 16, 236, 608, 112, 'rgba(36,27,70,0.96)', sp.color);
  UI.portrait(c, speakerSprite(cur[0], t), 28, 248, 88, sp.color, t, !done, { ghost: cur[0].startsWith('ic_') });
  UI.plate(c, 128, 226, sp.name, sp.color);
  UI.draw(c, pg, 136, 276, 18, 25, st.shown);
  text(c, 'Enter: ilerle · Esc: kapat', 606, 254, 11, '#a99cd6', 'right');
  if (done && (t >> 4) % 2) text(c, '▼', 606, 342, 14, '#ffd23f', 'right');
};
