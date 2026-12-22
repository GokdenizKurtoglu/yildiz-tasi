'use strict';
/* Yıldız Taşı: menüler, karakter seçimi, hikâye, Tolga Hoca'nın Tezgâhı, akış, kayıt ve ana döngü. */
const FONT = '"Pixelify Sans", system-ui, sans-serif';
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const buf = mk(VW, VH), bg = buf.getContext('2d');
ctx.imageSmoothingEnabled = false; bg.imageSmoothingEnabled = false;

/* ---------------- Yazı ve panel yardımcıları ---------------- */
function text(c, s, x, y, size, col, align = 'left', weight = 600) {
  c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'alphabetic';
  c.fillStyle = 'rgba(7,8,12,0.9)'; c.fillText(s, x + 2, y + 2);
  c.fillStyle = col; c.fillText(s, x, y);
}
function wrap(c, s, maxW, size) {
  c.font = `600 ${size}px ${FONT}`;
  const out = []; let line = '';
  for (const w of s.split(' ')) {
    const t = line ? line + ' ' + w : w;
    if (c.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line);
  return out;
}
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, fill = 'rgba(43,33,82,0.94)', stroke = '#8a78d6') {
  rrect(c, x, y, w, h, 10); c.fillStyle = fill; c.fill(); c.lineWidth = 3; c.strokeStyle = '#120c26'; c.stroke();
  rrect(c, x + 4, y + 4, w - 8, h - 8, 7); c.lineWidth = 2; c.strokeStyle = stroke; c.stroke();
}
function panelText(c, s, x, y, w) {
  const lines = wrap(c, s, w - 32, 17), h = lines.length * 24 + 22;
  panel(c, x, y, w, h);
  lines.forEach((l, i) => text(c, l, x + 16, y + 32 + i * 24, 17, '#fff'));
}
function bigSprite(c, img, x, y, s, flip) {
  if (!flip) { c.drawImage(img, x, y, img.width * s, img.height * s); return; }
  c.save(); c.translate(x + img.width * s, y); c.scale(-1, 1); c.drawImage(img, 0, 0, img.width * s, img.height * s); c.restore();
}
const inBox = (p, x, y, w, h) => p && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
function vignette(c) {
  const g = c.createRadialGradient(320, 180, 200, 320, 180, 420);
  g.addColorStop(0, 'rgba(16,8,32,0)'); g.addColorStop(1, 'rgba(16,8,32,0.45)');
  c.fillStyle = g; c.fillRect(0, 0, 640, 360);
}

/* Sahne arka planı: tema katmanları + çimen şeridi (gy: çimenin yüksekliği) */
function drawScenery(theme, t, scroll = 0, gy = 148) {
  const { tiles: T, bg: B, T: TH } = themeArt(theme), sx = scroll, lift = 148 - gy;
  bg.drawImage(B.sky, 0, 0);
  const cl = -((sx * 0.05 + t * 0.06) % VW); bg.drawImage(B.clouds, cl, 2); bg.drawImage(B.clouds, cl + VW, 2);
  const layer = (img, k, y) => { const x = -((sx * k) % VW); bg.drawImage(img, x, y); bg.drawImage(img, x + VW, y); };
  layer(B.far, 0.12, 14 - lift * 0.5); layer(B.mid, 0.3, 18 - lift); layer(B.near, 0.5, 24 - lift);
  bg.fillStyle = `rgba(244,240,255,${TH.fog})`;
  for (let x = 0; x < VW; x += 4) { const h = 14 + 7 * Math.sin((x + sx * 0.45 + t * 0.25) / 26); bg.fillRect(x, 118 - lift - h, 4, h + 90); }
  const gx = -(sx % TS);
  for (let x = gx; x < VW; x += TS) for (let r = 0; r * TS < VH - gy; r++) bg.drawImage(r ? T['#' + ((x / TS | 0) & 3)] : T['g' + ((x / TS | 0) & 3) + '0'], x, gy + r * TS);
  if (TH.dark) { bg.fillStyle = `rgba(24,12,48,${TH.dark})`; bg.fillRect(0, 0, VW, VH); }
}

/* ---------------- Kayıt ---------------- */
// Anahtar, sürüm, göç, onarım ve eski kaydın arşivi js/kayit.js'te (SAVE_KEY = 'yildiz-tasi-v3').
function freshSave() { return { step: 0, best: {}, muted: false, lastChar: 0, avo: 0, lives: 3, shop: { kalp: 0, torba: 0, kalkan: 0 }, weapons: ['terlik'], wsel: 0 }; }
const shopCount = (S, it) => it.id === 'hayat' ? S.lives : it.weapon ? (S.weapons.includes(it.id) ? 1 : 0) : (S.shop[it.id] || 0);
function loadSave() { return Kayit.yukle(); }
function writeSave(s) { Kayit.yaz(s); }

/* ---------------- Oyun ---------------- */
const Game = {
  scene: 'title', t: 0, save: loadSave(), menu: 0, play: null, paused: false, pauseSel: 0,
  story: null, sel: 0, result: null, shopSel: 0, shopMsg: null, talk: 0,

  start() { Sound.muted = !!this.save.muted; this.sel = this.save.lastChar || 0; this.toTitle(); },
  toTitle() { this.scene = 'title'; this.menu = 0; this.t = 0; this.replay = false; Music.play('menu'); },
  canContinue() { const s = FLOW[this.save.step]; return this.save.step > 0 && s && !s.end; },
  newGame() { const keep = { muted: this.save.muted, best: this.save.best, eskiKayit: this.save.eskiKayit, world: this.save.world, fate: this.save.fate, fac: this.save.fac, rupt: this.save.rupt, shards: this.save.shards, hikaye: this.save.hikaye }; this.save = { ...freshSave(), ...keep }; writeSave(this.save); this.runStep(); },
  runStep() {
    const s = FLOW[this.save.step] || { end: true };
    this.t = 0;
    if (s.story) { this.scene = 'story'; this.story = { id: s.story, i: 0, shown: 0, D: STORY[s.story] }; Music.play('hikaye'); }
    else if (s.level) { this.scene = 'select'; this.levelId = s.level; Music.play('menu'); }
    else if (s.shop) { this.scene = 'shop'; this.shopSel = 0; this.shopMsg = null; this.talk = 0; Music.play('menu'); }
    else { this.scene = 'end'; Music.play('hikaye'); }
  },
  advance() {
    const cur = FLOW[this.save.step];
    if (cur && cur.give && !this.save.weapons.includes(cur.give)) this.save.weapons.push(cur.give);
    this.save.step = Math.min(this.save.step + 1, FLOW.length - 1); writeSave(this.save); this.runStep();
  },
  startLevel() {
    const S = this.save;
    S.lastChar = this.sel;
    const bonus = { hp: S.shop.kalp, ammo: S.shop.torba ? 4 : 0, shield: S.shop.kalkan > 0 };
    S.shop.kalkan = 0; writeSave(S);
    this.play = new Play(this, this.levelId, CHARS[this.sel].id, { lives: S.lives, bonus });
    this.paused = false; this.scene = 'play'; Music.play(LEVELS[this.levelId].theme);
  },
  levelDone(r) {
    const S = this.save, b = S.best[r.level] || { avos: 0, bigs: [] };
    S.best[r.level] = { avos: Math.max(b.avos, r.avos), bigs: r.bigs.map((g, i) => g || !!b.bigs[i]) };
    S.avo += r.avos; S.lives = Math.max(r.lives, 1);
    writeSave(S);
    this.result = r; this.scene = 'clear'; this.t = 0; Input.clear(); Music.play('menu');
  },
  pause() { this.paused = true; this.pauseSel = 0; Sound.sfx('select'); },
  toggleMute() { Sound.muted = !Sound.muted; this.save.muted = Sound.muted; writeSave(this.save); if (!Sound.muted) Sound.sfx('ok'); },
  buy(i) {
    const it = SHOP[i], S = this.save, n = shopCount(S, it);
    if (n >= it.max) { Sound.sfx('nope'); this.shopMsg = ['tolga', it.weapon ? 'O sende zaten var evladım. İki tane mi taşıyacaksın, ahtapot musun?' : 'Bundan fazlasını taşıyamazsın. Kitabımda yazıyor.']; return; }
    if (S.avo < it.price) { Sound.sfx('nope'); this.shopMsg = ['merve', `${it.price - S.avo} avokado daha lazım! Kutulara alttan vurmayı dene.`]; return; }
    S.avo -= it.price;
    if (it.id === 'hayat') S.lives++; else if (it.weapon) S.weapons.push(it.id); else S.shop[it.id] = n + 1;
    writeSave(S); Sound.sfx('buy');
    this.shopMsg = it.weapon ? ['tolga', `${it.name} senin. Oyunda {tus:silah} ile seç, {tus:saldir} ile at. Kimseye doğrultma, sis yaratıkları hariç.`] : ['tolga', `${it.name} senin. Defterime not ettim, afiyetle kullan.`];
  },

  /* ---- güncelleme ---- */
  update() {
    this.t++;
    if (Input.tap('mute')) this.toggleMute();
    const S = this['u_' + this.scene];
    if (S) S.call(this);
    Input.endFrame();
  },
  titleItems() {
    const it = [];
    if (this.canContinue()) it.push({ label: 'Devam Et', go: () => this.runStep() });
    if (Object.keys(this.save.best).length) it.push({ label: 'Kısımlar', go: () => { this.scene = 'levels'; this.lvSel = 0; this.t = 0; } });
    it.push({ label: this.canContinue() ? 'Baştan Başla' : 'Maceraya Başla', go: () => this.newGame() });
    it.push({ label: Sound.muted ? 'Ses: Kapalı' : 'Ses: Açık', go: () => this.toggleMute() });
    if (this.menu >= it.length) this.menu = 0;
    return it;
  },
  u_title() {
    const items = this.titleItems();
    if (Input.tap('up')) { this.menu = (this.menu + items.length - 1) % items.length; Sound.sfx('select'); }
    if (Input.tap('down')) { this.menu = (this.menu + 1) % items.length; Sound.sfx('select'); }
    items.forEach((it, i) => { if (inBox(Input.click, 220, 196 + i * 38, 200, 34)) { this.menu = i; Input.hit.add('ok'); } });
    if (Input.tap('ok')) {
      Sound.unlock(); Sound.sfx('ok');
      const E = this.save.eskiKayit; if (E && !E.goruldu) { E.goruldu = true; writeSave(this.save); }
      items[this.menu].go();
    }
  },
  u_story() {
    const st = this.story, line = st.D.lines[st.i];
    if (!line) { this.advance(); return; }
    const full = line[1].length;
    if (st.shown < full) { st.shown = Math.min(full, st.shown + 0.9); if ((st.shown | 0) % 3 === 0 && st.shown < full) Sound.sfx('talk'); }
    if (Input.tap('back')) { this.advance(); return; }
    if (Input.tap('ok', 'skill') || Input.click) {
      if (st.shown < full) st.shown = full;
      else { st.i++; st.shown = 0; Sound.sfx('select'); }
    }
  },
  u_select() {
    if (Input.tap('left')) { this.sel = (this.sel + 3) % 4; Sound.sfx('select'); }
    if (Input.tap('right')) { this.sel = (this.sel + 1) % 4; Sound.sfx('select'); }
    for (let i = 0; i < 4; i++) if (inBox(Input.click, 24 + i * 152, 66, 136, 120)) {
      if (this.sel === i) Input.hit.add('ok'); else { this.sel = i; Sound.sfx('select'); }
    }
    if (Input.tap('back')) { this.toTitle(); return; }
    if (Input.tap('ok')) { Sound.sfx('ok'); this.startLevel(); }
  },
  u_shop() {
    const n = SHOP.length + 1;
    if (this.t % 300 === 0) this.talk = (this.talk + 1) % SHOP_TALK.length;
    if (Input.tap('up')) { this.shopSel = (this.shopSel + n - 1) % n; Sound.sfx('select'); }
    if (Input.tap('down')) { this.shopSel = (this.shopSel + 1) % n; Sound.sfx('select'); }
    for (let i = 0; i < n; i++) if (inBox(Input.click, 16, 58 + i * 46, 330, 42)) { this.shopSel = i; Input.hit.add('ok'); }
    if (Input.tap('back')) { Sound.sfx('ok'); this.advance(); return; }
    if (Input.tap('ok')) { if (this.shopSel === SHOP.length) { Sound.sfx('ok'); this.advance(); } else this.buy(this.shopSel); }
  },
  u_play() {
    const P = this.play;
    if (P.over) {
      P.update();
      if (P.over > 50 && (Input.tap('ok') || Input.click)) { Sound.sfx('ok'); this.save.lives = 3; writeSave(this.save); this.startLevel(); }
      return;
    }
    if (this.paused) {
      const n = 3;
      if (Input.tap('up')) { this.pauseSel = (this.pauseSel + n - 1) % n; Sound.sfx('select'); }
      if (Input.tap('down')) { this.pauseSel = (this.pauseSel + 1) % n; Sound.sfx('select'); }
      for (let i = 0; i < n; i++) if (inBox(Input.click, 200, 150 + i * 44, 240, 38)) { this.pauseSel = i; Input.hit.add('ok'); }
      if (Input.tap('pause')) { this.paused = false; return; }
      if (Input.tap('ok')) {
        Sound.sfx('ok');
        if (this.pauseSel === 0) this.paused = false;
        else if (this.pauseSel === 1) { this.save.lives = Math.max(1, P.lives); this.startLevel(); }
        else { this.save.lives = Math.max(1, P.lives); writeSave(this.save); this.play = null; this.toTitle(); }
      }
      return;
    }
    if (Input.tap('pause') && !P.done) { this.pause(); return; }
    P.update();
  },
  u_clear() {
    if (this.t > 30 && (Input.tap('ok') || Input.click)) {
      Sound.sfx('ok'); this.play = null;
      if (this.replay) { this.replay = false; this.scene = 'levels'; Music.play('menu'); } else this.advance();
    }
  },
  doneLevels() { return Object.keys(LEVELS).filter(id => this.save.best[id]); },
  u_levels() {
    const ids = this.doneLevels(), n = ids.length;
    if (!n) { this.toTitle(); return; }
    if (Input.tap('up')) { this.lvSel = (this.lvSel + n - 1) % n; Sound.sfx('select'); }
    if (Input.tap('down')) { this.lvSel = (this.lvSel + 1) % n; Sound.sfx('select'); }
    ids.forEach((id, i) => { if (inBox(Input.click, 120, 64 + i * 40, 400, 36)) { this.lvSel = i; Input.hit.add('ok'); } });
    if (Input.tap('back')) { this.toTitle(); return; }
    if (Input.tap('ok')) { Sound.sfx('ok'); this.levelId = ids[this.lvSel]; this.replay = true; this.scene = 'select'; this.t = 0; }
  },
  d_levels() {
    const t = this.t, ids = this.doneLevels();
    drawScenery('orman', t, t * 0.3);
    ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(29,22,56,0.6)'; ctx.fillRect(0, 0, 640, 360);
    text(ctx, 'Kısımlar', 320, 40, 28, '#ffd23f', 'center', 700);
    ids.forEach((id, i) => {
      const L = LEVELS[id], b = this.save.best[id], on = i === this.lvSel, y = 64 + i * 40;
      panel(ctx, 120, y, 400, 36, on ? 'rgba(255,210,63,0.95)' : 'rgba(43,33,82,0.92)', on ? '#fff6b0' : '#5a4a99');
      text(ctx, `${L.sub.replace('Bölüm ', '').replace(' · Kısım ', '-')}  ${L.name}`, 136, y + 24, 16, on ? '#2a1b33' : '#fff', 'left', 700);
      b.bigs.forEach((g, k) => { ctx.globalAlpha = g ? 1 : 0.25; ctx.drawImage(SPR.bigAvo, 440 + k * 22, y + 7, 16, 21); });
      ctx.globalAlpha = 1;
    });
    text(ctx, '↑ ↓ seç · Enter oyna · Esc geri. Tekrar oynayınca avokadolar cüzdana eklenir!', 320, 346, 13, '#e6ddff', 'center');
  },
  u_end() { if (this.t > 60 && (Input.tap('ok') || Input.click)) { Sound.sfx('ok'); this.toTitle(); } },

  /* ---- çizim ---- */
  draw() {
    const k = typeof UI_SCALE === 'number' ? UI_SCALE : 1;          // ui.js tuvali iki kat çözünürlüğe çıkarır
    ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = false;
    const D = this['d_' + this.scene];
    if (D) D.call(this);
    const E = this.save.eskiKayit;                                  // eski kayıt arşivlendiyse başlıkta bir kez not (js/kayit.js)
    if (this.scene === 'title' && E && !E.goruldu) {
      ctx.fillStyle = 'rgba(7,8,12,0.78)'; ctx.fillRect(0, 336, 640, 24);
      text(ctx, 'Eski yolculuğun arşivlendi; silinmedi. Bu yol baştan başlıyor.', 320, 353, 13, '#c9c2a8', 'center');
    }
  },
  d_title() {
    const t = this.t;
    drawScenery('bahce', t, t * 0.6);
    CHARS.forEach((c, i) => blit(bg, SPR.chars[c.id].run[((t / 7 | 0) + i) % 4], 214 + i * 24, 127 - (i % 2), false));
    blit(bg, SPR.merve[2 + ((t >> 4) % 2)], 22, 128, false);
    blit(bg, SPR.chars.melisa.idle[(t >> 5) % 2], 42, 126, false);
    blit(bg, SPR.chars.mert.idle[((t >> 5) + 1) % 2], 62, 126, false);
    blit(bg, SPR.owl[(t >> 3) % 2], 250 + Math.sin(t * 0.03) * 14, 40 + Math.sin(t * 0.07) * 6, false);
    ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(29,22,56,0.3)'; ctx.fillRect(0, 0, 640, 360);
    const by = Math.sin(t * 0.05) * 4;
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(320, 50 + by, 30 + Math.sin(t * 0.1) * 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    bigSprite(ctx, SPR.shard, 296, 26 + by, 3);
    text(ctx, 'Yıldız Taşı', 320, 130, 58, '#ffd23f', 'center', 700);
    text(ctx, 'Dört dostun büyük macerası', 320, 162, 20, '#ffffff', 'center');
    this.titleItems().forEach((it, i) => {
      const on = i === this.menu, y = 196 + i * 38;
      if (on) panel(ctx, 220, y, 200, 34, 'rgba(255,210,63,0.95)', '#fff6b0');
      text(ctx, it.label, 320, y + 24, 19, on ? '#2a1b33' : '#ffffff', 'center', 700);
    });
    if (this.save.avo) { ctx.drawImage(SPR.avo, 22, 18, 15, 20); text(ctx, `${this.save.avo}`, 42, 35, 17, '#d8f7a6', 'left', 700); }
    vignette(ctx);
  },
  d_story() {
    const st = this.story, t = this.t, line = st.D.lines[st.i] || st.D.lines[st.D.lines.length - 1];
    const who = line[0], sp = SPEAKERS[who];
    drawScenery(st.D.theme, t, 0, 112);
    CHARS.forEach((c, i) => {
      const hop = c.id === who ? -Math.abs(Math.sin(t * 0.18)) * 5 : 0;
      blit(bg, SPR.chars[c.id][c.id === who ? 'talk' : 'idle'][(t / (c.id === who ? 12 : 30) + i | 0) % 2], 40 + i * 30, 90 + hop, false);
    });
    const cast = st.D.cast || [], step = cast.length > 4 ? 24 : 32;
    cast.forEach((id, i) => {
      const img = castSprite(id, t + i * 17, id === who), hop = id === who ? -Math.abs(Math.sin(t * 0.18)) * 5 : 0;
      const fly = ['yanki', 'duman', 'esinti', 'bora', 'pus'].includes(id) ? -16 + Math.sin(t * 0.08 + i) * 3 : 0;
      blit(bg, img, Math.min(196 + i * step, VW - img.width - 2), 112 - img.height + hop + fly, true);
    });
    const pusIn = st.D.lines.findIndex(l => l[0] === 'pus');
    if (pusIn >= 0 && st.i >= pusIn && !cast.includes('pus')) blit(bg, SPR.kont[(t % 150) < 6 ? 1 : 0], st.D.cast.length ? 140 : 230, 14 + Math.sin(t * 0.05) * 5, true);
    if (who === 'anlatici') { bg.globalAlpha = 0.3; circ(bg, 160, 44 + Math.sin(t * 0.07) * 3 | 0, 16, '#ffe066'); bg.globalAlpha = 1; blit(bg, SPR.star, 151, 35 + Math.sin(t * 0.07) * 3, false); }
    ctx.drawImage(buf, 0, 0, 640, 360);
    vignette(ctx);
    text(ctx, st.D.title, 20, 32, 18, '#ffd23f', 'left', 700);
    text(ctx, 'Esc: sahneyi geç', 620, 32, 14, '#ffffff', 'right');
    panel(ctx, 16, 236, 608, 112);
    panel(ctx, 28, 246, 92, 92, 'rgba(255,255,255,0.12)', sp.color);
    const img = speakerSprite(who, t), s = Math.min(3.4, 84 / Math.max(img.width, img.height));
    bigSprite(ctx, img, 74 - img.width * s / 2, 292 - img.height * s / 2, s);
    text(ctx, sp.name, 136, 268, 20, sp.color, 'left', 700);
    const shown = line[1].slice(0, st.shown | 0);
    wrap(ctx, shown, 460, 18).forEach((l, i) => text(ctx, l, 136, 296 + i * 24, 18, '#ffffff'));
    if (st.shown >= line[1].length && (t >> 4) % 2) text(ctx, '▼', 604, 340, 16, '#ffd23f', 'right');
  },
  d_select() {
    const t = this.t, L = LEVELS[this.levelId], C = CHARS[this.sel], best = this.save.best[this.levelId];
    drawScenery(L.theme, t, t * 0.2);
    ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(29,22,56,0.55)'; ctx.fillRect(0, 0, 640, 360);
    text(ctx, 'Kim öne geçsin?', 320, 32, 26, '#ffffff', 'center', 700);
    text(ctx, `${L.sub} · ${L.name}`, 320, 54, 15, '#ffd23f', 'center');
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = best && best.bigs[i] ? 1 : 0.25; ctx.drawImage(SPR.bigAvo, 560 + i * 22, 14, 16, 21); }
    ctx.globalAlpha = 1;
    CHARS.forEach((c, i) => {
      const on = i === this.sel, x = 24 + i * 152, y = on ? 64 : 70;
      panel(ctx, x, y, 136, 118, on ? 'rgba(255,255,255,0.18)' : 'rgba(43,33,82,0.9)', on ? c.color : '#5a4a99');
      const img = on ? (window.selPreview ? selPreview(c.id, t) : SPR.chars[c.id].run[(t / 6 | 0) % 4]) : SPR.chars[c.id].idle[(t / 30 + i | 0) % 2];
      bigSprite(ctx, img, x + 68 - 40, y + 2, 4);
      text(ctx, c.name, x + 68, y + 106, 19, on ? c.color : '#ffffff', 'center', 700);
    });
    panel(ctx, 24, 190, 592, 164);
    text(ctx, `${C.name} · ${C.tag}`, 42, 216, 18, C.color, 'left', 700);
    let y = 238;
    wrap(ctx, C.desc, 320, 14).slice(0, 2).forEach(l => { text(ctx, l, 42, y, 14, '#ffffff'); y += 18; });
    y += 6; text(ctx, `Yetenek: ${C.skill}`, 42, y, 15, '#ffd23f', 'left', 700); y += 18;
    wrap(ctx, C.skillDesc, 320, 13).slice(0, 2).forEach(l => { text(ctx, l, 42, y, 13, '#e6ddff'); y += 16; });
    STAT_NAMES.forEach((n, i) => {
      const x = 42 + i * 108;
      text(ctx, n, x, 340, 13, '#ffffff');
      for (let k = 0; k < 5; k++) { ctx.fillStyle = k < C.stats[i] ? C.color : 'rgba(255,255,255,0.15)'; ctx.fillRect(x + (i === 1 ? 52 : 30) + k * 9, 330, 7, 11); }
    });
    y = 216;
    text(ctx, 'Artıları', 384, y, 15, '#8ee06a', 'left', 700); y += 19;
    for (const s of C.pros) for (const l of wrap(ctx, s, 200, 13)) { text(ctx, (l === wrap(ctx, s, 200, 13)[0] ? '+ ' : '   ') + l, 384, y, 13, '#e6ffd6'); y += 16; }
    y += 6; text(ctx, 'Eksileri', 384, y, 15, '#ff8fae', 'left', 700); y += 19;
    for (const s of C.cons) for (const l of wrap(ctx, s, 200, 13)) { text(ctx, (l === wrap(ctx, s, 200, 13)[0] ? '− ' : '   ') + l, 384, y, 13, '#ffe0e8'); y += 16; }
    const hp = C.hp + this.save.shop.kalp;
    for (let k = 0; k < hp; k++) ctx.drawImage(SPR.heart, 352 - (hp - k) * 16, 205, 14, 13);
  },
  d_shop() {
    const t = this.t, S = this.save;
    drawScenery('bahce', t, 0, 120);
    const stx = 184;
    bg.fillStyle = '#8a5a3a'; bg.fillRect(stx + 11, 62, 3, 40); bg.fillRect(stx + 80, 62, 3, 40);
    blit(bg, (SPR.chars.tolga || SPR.chars.mert).talk[(t >> 4) % 2], stx + 50, 80, true);
    blit(bg, SPR.chars.melisa.idle[(t >> 5) % 2], stx + 92, 98, true);
    blit(bg, SPR.merve[(t >> 4) % 2 + (t % 200 < 60 ? 2 : 0)], stx + 112, 100 - Math.abs(Math.sin(t * 0.12)) * 3, true);
    bg.fillStyle = '#2a1b33'; bg.fillRect(stx + 8, 99, 78, 22);
    bg.fillStyle = '#c58a4f'; bg.fillRect(stx + 9, 100, 76, 20); bg.fillStyle = '#e8b170'; bg.fillRect(stx + 9, 100, 76, 2);
    bg.fillStyle = '#8a5a3a'; bg.fillRect(stx + 9, 108, 76, 1);
    for (let i = 0; i < 4; i++) bg.drawImage(SPR.avo, stx + 12 + i * 9, 87 + (i % 2) * 2);
    bg.fillStyle = '#2a1b33'; bg.fillRect(stx + 6, 55, 82, 9);
    bg.fillStyle = '#e8584f'; bg.fillRect(stx + 7, 56, 80, 7); bg.fillStyle = '#fff6e0';
    for (let i = 0; i < 6; i++) bg.fillRect(stx + 7 + i * 14, 56, 7, 7);
    ctx.drawImage(buf, 0, 0, 640, 360);
    vignette(ctx);
    text(ctx, 'Tolga Hoca\'nın Tezgâhı', 24, 40, 26, '#ffd23f', 'left', 700);
    ctx.drawImage(SPR.avo, 520, 18, 18, 23); text(ctx, `${S.avo}`, 546, 38, 22, '#d8f7a6', 'left', 700);
    text(ctx, `Hayat x${S.lives}`, 616, 62, 15, '#fff', 'right');
    SHOP.forEach((it, i) => {
      const on = i === this.shopSel, y = 58 + i * 46, n = shopCount(S, it), full = n >= it.max;
      panel(ctx, 16, y, 330, 42, on ? 'rgba(255,210,63,0.95)' : 'rgba(43,33,82,0.92)', on ? '#fff6b0' : '#5a4a99');
      if (it.weapon) ctx.drawImage(WSPR[it.id], 26, y + 10, WSPR[it.id].width * 1.3, WSPR[it.id].height * 1.3);
      const tx = it.weapon ? 52 : 30;
      text(ctx, it.name, tx, y + 20, 16, on ? '#2a1b33' : '#fff', 'left', 700);
      wrap(ctx, it.desc, 250, 12).slice(0, 1).forEach(l => text(ctx, l, tx, y + 35, 12, on ? '#4a3a5a' : '#cfc5ef'));
      text(ctx, full ? (it.weapon ? 'Sende' : 'Dolu') : `${it.price}`, 330, y + 26, 16, on ? '#2a1b33' : (S.avo >= it.price && !full ? '#d8f7a6' : '#ff8fae'), 'right', 700);
      if (!full) ctx.drawImage(SPR.avo, 298 - String(it.price).length * 9, y + 12, 10, 13);
    });
    const leaveY = 58 + SHOP.length * 46, onL = this.shopSel === SHOP.length;
    panel(ctx, 16, leaveY, 330, 40, onL ? 'rgba(142,224,106,0.95)' : 'rgba(43,33,82,0.92)', onL ? '#e6ffd6' : '#5a4a99');
    text(ctx, 'Yola devam et →', 181, leaveY + 26, 17, onL ? '#1d3a14' : '#fff', 'center', 700);
    const m = this.shopMsg || SHOP_TALK[this.talk], sp = SPEAKERS[m[0]];
    if (typeof UI === 'object') {               // ortak kutu: ad plakası, sığdırılan zengin metin
      const F = UI.fit(m[1], 236, 6, 15, 12), lh = Math.round(F.size * 1.35), h = Math.max(72, F.lines.length * lh + 26);
      panel(ctx, 360, 350 - h, 264, h, 'rgba(36,27,70,0.95)', sp.color);
      UI.plate(ctx, 372, 340 - h, sp.name, sp.color);
      UI.draw(ctx, F.lines, 376, 350 - h + 18 + F.size, F.size, lh);
    } else {
      panel(ctx, 360, 262, 264, 88);
      text(ctx, sp.name, 376, 288, 15, sp.color, 'left', 700);
      wrap(ctx, m[1], 232, 14).slice(0, 3).forEach((l, i) => text(ctx, l, 376, 308 + i * 17, 14, '#fff'));
    }
  },
  d_play() {
    this.play.draw(bg);
    const Z = this.play.camZoom && this.play.camZoom();
    if (Z && Z.z > 1.001) {
      const w = VW / Z.z, h = VH / Z.z;
      ctx.drawImage(buf, clamp(Z.fx - w / 2, 0, VW - w), clamp(Z.fy - h / 2, 0, VH - h), w, h, 0, 0, 640, 360);
    } else ctx.drawImage(buf, 0, 0, 640, 360);
    vignette(ctx);
    this.play.drawUI(ctx);
    if (this.play.drawCine) this.play.drawCine(ctx);
    if (this.paused) {
      ctx.fillStyle = 'rgba(16,10,32,0.65)'; ctx.fillRect(0, 0, 640, 360);
      text(ctx, 'Duraklatıldı', 320, 120, 34, '#ffd23f', 'center', 700);
      ['Devam et', 'Kısmı yeniden başlat', 'Ana menü'].forEach((l, i) => {
        const on = i === this.pauseSel, y = 150 + i * 44;
        if (on) panel(ctx, 200, y, 240, 38, 'rgba(255,210,63,0.95)', '#fff6b0');
        text(ctx, l, 320, y + 26, 19, on ? '#2a1b33' : '#ffffff', 'center', 700);
      });
    }
  },
  d_clear() {
    const r = this.result, t = this.t, C = CHARS.find(c => c.id === r.char), L = LEVELS[r.level];
    drawScenery(L.theme, t, t * 0.3);
    ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(29,22,56,0.55)'; ctx.fillRect(0, 0, 640, 360);
    panel(ctx, 110, 36, 420, 288);
    const title = { flag: 'Kısım tamamlandı!', shard: 'Yıldız Parçası bulundu!', merve: 'Merve bulundu!' }[r.goal];
    text(ctx, title, 320, 76, 28, '#ffd23f', 'center', 700);
    text(ctx, `${L.sub} · ${L.name}`, 320, 100, 15, '#e6ddff', 'center');
    bigSprite(ctx, SPR.chars[C.id].jump[0], 140, 130 - Math.abs(Math.sin(t * 0.1)) * 10, 4);
    const sec = Math.round(r.time / 60);
    const rows = [
      ['Toplanan avokado', `${r.avos}`],
      ['Süre', `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`],
      ['Önde giden', C.name],
      ['Kalan hayat', `${r.lives}`],
      ['Cüzdan', `${this.save.avo} avokado`],
    ];
    rows.forEach(([a, b], i) => { text(ctx, a, 250, 140 + i * 28, 16, '#e6ddff'); text(ctx, b, 500, 140 + i * 28, 17, '#ffffff', 'right', 700); });
    text(ctx, 'Dev avokadolar', 250, 290, 16, '#e6ddff');
    r.bigs.forEach((g, i) => { ctx.globalAlpha = g ? 1 : 0.22; ctx.drawImage(SPR.bigAvo, 430 + i * 24, 274, 18, 23); });
    ctx.globalAlpha = 1;
    if (r.bigs.some(g => !g)) text(ctx, 'İpucu: bazı dev avokadolara yalnızca belli bir kahraman ulaşabilir!', 320, 316, 13, '#ffd23f', 'center');
    if (t > 30 && (t >> 4) % 2) text(ctx, 'Enter / dokun: devam', 320, 348, 16, '#ffffff', 'center');
  },
  d_end() {
    const t = this.t;
    drawScenery('bahce', t, t * 0.4);
    CHARS.forEach((c, i) => blit(bg, SPR.chars[c.id][(t / 20 + i | 0) % 2 ? 'jump' : 'idle'][0], 110 + i * 26, 127 - ((t / 20 + i | 0) % 2 ? 6 : 0), false));
    blit(bg, SPR.merve[2 + ((t >> 4) % 2)], 220, 128, true);
    blit(bg, SPR.chars.melisa.talk[(t >> 4) % 2], 240, 126, true);
    blit(bg, SPR.chars.mert.talk[((t >> 4) + 1) % 2], 262, 126, true);
    ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(29,22,56,0.5)'; ctx.fillRect(0, 0, 640, 360);
    const shards = FLOW.slice(0, this.save.step).filter(f => f.story && /^son/.test(f.story)).length;
    if (shards >= 4) {
      const by = Math.sin(t * 0.05) * 4;
      ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(320, 70 + by, 40 + Math.sin(t * 0.1) * 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      bigSprite(ctx, SPR.shard, 288, 38 + by, 4);
      text(ctx, 'Macera tamamlandı!', 320, 150, 40, '#ffd23f', 'center', 700);
      text(ctx, 'Yıldız Taşı yeniden bütün. Vadi kurtuldu, Kont Pus da artık bir arkadaş!', 320, 180, 16, '#ffffff', 'center');
      const bigs = Object.values(this.save.best).reduce((n, b) => n + b.bigs.filter(Boolean).length, 0);
      text(ctx, `Dev avokadolar: ${bigs} / ${Object.keys(LEVELS).length * 3} · Cüzdan: ${this.save.avo} avokado`, 320, 214, 16, '#d8f7a6', 'center');
      text(ctx, 'Teşekkürler Göko, Eftu, Mete ve Eşref! Ve terliğe de.', 320, 244, 16, '#e6ddff', 'center');
      text(ctx, '"Kısımlar"dan eski kısımları tekrar oynayıp bütün dev avokadoları topla!', 320, 268, 14, '#e6ddff', 'center');
      if (t % 20 === 0) for (let i = 0; i < 4; i++) this.confetti = (this.confetti || []).concat([{ x: Math.random() * 640, y: -10, vy: 1 + Math.random() * 2, c: ['#ffd23f', '#ff8fae', '#9ef0ff', '#8ee06a'][i] }]);
      for (const p of this.confetti || []) { p.y += p.vy; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 4, 6); }
      this.confetti = (this.confetti || []).filter(p => p.y < 370);
      if (t > 60 && (t >> 4) % 2) text(ctx, 'Enter / dokun: ana menü', 320, 346, 16, '#ffffff', 'center');
      vignette(ctx);
      return;
    }
    text(ctx, 'Devam edecek...', 320, 84, 44, '#ffd23f', 'center', 700);
    for (let i = 0; i < 4; i++) { ctx.globalAlpha = i < shards ? 1 : 0.25; bigSprite(ctx, SPR.shard, 236 + i * 44, 104, 2); }
    ctx.globalAlpha = 1;
    const bigs = Object.values(this.save.best).reduce((n, b) => n + b.bigs.filter(Boolean).length, 0);
    text(ctx, `Yıldız parçaları: ${shards} / 4`, 320, 162, 18, '#ffffff', 'center');
    text(ctx, `Dev avokadolar: ${bigs} / ${Object.keys(LEVELS).length * 3} · Cüzdan: ${this.save.avo}`, 320, 188, 16, '#d8f7a6', 'center');
    text(ctx, ['Sıradaki: Yankı Mağaraları', 'Sıradaki: Bulut Köprüleri', 'Sıradaki: Sis Kulesi', 'Son!'][Math.max(0, shards - 1)] || '', 320, 214, 18, '#e6ddff', 'center');
    text(ctx, 'Ana menüdeki "Kısımlar"dan eski kısımları tekrar oynayıp dev avokadoları toplayabilirsin.', 320, 240, 14, '#e6ddff', 'center');
    if (t > 60 && (t >> 4) % 2) text(ctx, 'Enter / dokun: ana menü', 320, 346, 16, '#ffffff', 'center');
    vignette(ctx);
  },
};

/* ---------------- Başlat ---------------- */
bindTouch(document.getElementById('touch'));
cv.addEventListener('pointerdown', e => {
  Sound.unlock(); cv.focus();
  const r = cv.getBoundingClientRect();
  Input.click = { x: (e.clientX - r.left) * 640 / r.width, y: (e.clientY - r.top) * 360 / r.height };
});

{
  let last = performance.now(), acc = 0;
  const STEP = 1000 / 60;
  const loop = now => {
    acc += Math.min(100, now - last); last = now;
    requestAnimationFrame(loop);                     // önce sıraya gir: bir karedeki hata oyunu sonsuza dek dondurmasın
    try { while (acc >= STEP) { acc -= STEP; Game.update(); } Game.draw(); }
    catch (e) { const ad = String(e && e.message || e); acc = 0; Input.endFrame(); if (Game.sonHata !== ad) { Game.sonHata = ad; console.error(e && e.stack || ad); } Game.hataT = 600; }
    if (Game.hataT > 0) { Game.hataT--; ctx.fillStyle = 'rgba(7,8,12,0.9)'; ctx.fillRect(0, 344, 640, 16); text(ctx, ('Beklenmeyen hata (oyun sürüyor): ' + Game.sonHata).slice(0, 110), 8, 356, 10, '#d86a5a', 'left'); }
  };
  const go = () => { Game.start(); requestAnimationFrame(t => { last = t; loop(t); }); };
  const fonts = document.fonts ? Promise.race([document.fonts.load(`600 16px ${FONT}`, 'ŞşĞğİıÇçÖöÜü'), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
  ctx.fillStyle = '#1d1638'; ctx.fillRect(0, 0, 640, 360);
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Yükleniyor…', 320, 180);
  const ready = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r));   // bütün dosyalar yüklensin
  Promise.all([fonts.catch(() => { }), ready]).then(go, go);
}
