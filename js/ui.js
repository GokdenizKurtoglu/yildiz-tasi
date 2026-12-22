'use strict';
/* Yıldız Taşı: metin ve arayüz sistemi (Oturum 6).
   - Tuval iki kat çözünürlükte: dünya yine 320x180 piksel sanatı, yazılar ise keskin çizilir.
   - İki font: başlık ve adlar için Jersey 10, uzun metin için Pixelify Sans (ikisi de Türkçe harflerin tamamını içerir).
   - Zengin metin: *vurgu* sarı, ^uyarı^ pembe, %ipucu% camgöbeği; özel adlar otomatik renklenir; satır başındaki (parantez) soluk.
   - Otomatik satır kırma ve sayfalama: hiçbir kutuda metin taşmaz.
   - Ayarlar ayrı bir anahtarda saklanır (oyun kaydından bağımsız): yazı hızı, yazı akışı, müzik sesi, efekt sesi, konuşma sesleri. */

const UI_SCALE = 2;
const FONT_BODY = '"Pixelify Sans", system-ui, sans-serif';
const FONT_HEAD = '"Jersey 10", "Pixelify Sans", system-ui, sans-serif';
cv.width = 640 * UI_SCALE; cv.height = 360 * UI_SCALE;

const UI = {
  KEY: 'yildiz-tasi-ayar',
  opts: { speed: 1, flow: 0, music: 8, sfx: 8, voices: 1, sarsinti: 2, parlama: 2, agirCekim: 2, sureli: 1 },
  SPEEDS: ['Yavaş', 'Normal', 'Hızlı', 'Anında'], RATE: [0.45, 0.9, 1.8, 999],
  load() { try { Object.assign(this.opts, JSON.parse(localStorage.getItem(this.KEY) || '{}')); } catch (_) { } },
  store() { try { localStorage.setItem(this.KEY, JSON.stringify(this.opts)); } catch (_) { } },
  rate(fast) { return this.RATE[this.opts.speed] * (fast ? 3 : 1); },

  /* ---- zengin metin ---- */
  KEYW: [
    ['#ffd23f', ['Yıldız Taşı', 'Yıldız Parçası', 'Yıldız Parçaları', 'Yıldız Şenliği', 'Dev Avokado', 'Mini Yıldız Lambası']],
    ['#c9b8ff', ['Kont Pus']],
    ['#9ef0ff', ['Fener Burnu', 'Fener Bekçisi', 'Işık Feneri', 'Işık Ölçer']],
    ['#b8f58a', ['Fısıltı Ormanı', 'Sisli Koru', 'Avokado Bahçesi', 'Yankı Mağaraları', 'Kristal Galeri', 'Bulut Köprüleri',
      'Gökkuşağı Köprüsü', 'Rüzgâr Sarayı', 'Sis Kulesi', 'Pırıltı Vadisi', 'Avokado Kamyoneti']],
  ],
  MARK: { '*': '#ffd23f', '^': '#ff8fae', '%': '#9ef0ff' },
  tokens(s, base) {
    if (Array.isArray(s)) return s;
    const out = [];
    const par = s.match(/^\([^)]*\)\s*/);
    if (par) { out.push({ t: par[0], col: '#b4a8dc' }); s = s.slice(par[0].length); }
    if (!this.kwRe) {
      this.kwCol = {}; const all = [];
      for (const [col, list] of this.KEYW) for (const w of list) { this.kwCol[w] = col; all.push(w); }
      all.sort((a, b) => b.length - a.length);
      this.kwRe = new RegExp('(' + all.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')');
    }
    for (const part of s.split(/([*^%][^*^%]+[*^%])/)) {
      if (!part) continue;
      const m = part.length > 2 && this.MARK[part[0]] && part[0] === part[part.length - 1];
      if (m) { out.push({ t: part.slice(1, -1), col: this.MARK[part[0]] }); continue; }
      for (const q of part.split(this.kwRe)) if (q) out.push({ t: q, col: this.kwCol[q] || base });
    }
    return out;
  },
  font(size, head, bold) { return head ? `400 ${Math.round(size * 1.2)}px ${FONT_HEAD}` : `${bold ? 700 : 500} ${size}px ${FONT_BODY}`; },
  /* satırlara böl: her satır [{t, col, w}] parçalarından oluşur; boşluklar ayrı parça */
  layout(s, maxW, size, base = '#ffffff', bold) {
    const c = ctx; c.font = this.font(size, false, bold);
    const words = []; let cur = [];
    for (const tk of this.tokens(s, base)) for (const p of tk.t.split(/( )/)) {
      if (p === ' ') { if (cur.length) words.push(cur); cur = []; }
      else if (p) cur.push({ t: p, col: tk.col });
    }
    if (cur.length) words.push(cur);
    const sp = c.measureText(' ').width, lines = []; let line = [], lw = 0;
    for (const w of words) {
      for (const p of w) p.w = c.measureText(p.t).width;
      const ww = w.reduce((a, p) => a + p.w, 0);
      if (line.length && lw + sp + ww > maxW) { lines.push(line); line = []; lw = 0; }
      if (line.length) { line.push({ t: ' ', w: sp, col: base }); lw += sp; }
      line.push(...w); lw += ww;
    }
    if (line.length) lines.push(line);
    return lines;
  },
  pages(s, maxW, size, maxLines, base, bold) {
    const L = this.layout(s, maxW, size, base, bold), P = [];
    for (let i = 0; i < L.length; i += maxLines) P.push(L.slice(i, i + maxLines));
    return P.length ? P : [[]];
  },
  count(lines) { return lines.reduce((n, l) => n + l.reduce((a, p) => a + p.t.length, 0), 0); },
  /* satırları çiz; shown: görünen harf sayısı (daktilo) */
  draw(c, lines, x, y, size, lh, shown = Infinity, align = 'left', bold) {
    c.font = this.font(size, false, bold); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    let n = 0;
    lines.forEach((l, i) => {
      const W = l.reduce((a, p) => a + p.w, 0);
      let px = align === 'center' ? x - W / 2 : x;
      const py = y + i * lh;
      for (const p of l) {
        if (n >= shown) return;
        const s = p.t.length + n > shown ? p.t.slice(0, shown - n) : p.t;
        if (p.t !== ' ') { c.fillStyle = 'rgba(18,10,36,0.92)'; c.fillText(s, px + 1, py + 1); c.fillStyle = p.col; c.fillText(s, px, py); }
        px += p.w; n += p.t.length;
      }
    });
  },
  /* metni kutuya sığdır: önce yazı küçülür, yine sığmazsa kısaltılır */
  fit(s, maxW, maxLines, size, minSize = 12, base, bold) {
    for (let sz = size; sz >= minSize; sz--) { const L = this.layout(s, maxW, sz, base, bold); if (L.length <= maxLines) return { lines: L, size: sz }; }
    const L = this.layout(s, maxW, minSize, base, bold).slice(0, maxLines), last = L[L.length - 1];
    if (last) last.push({ t: '…', w: 8, col: '#ffd23f' });              // yine sığmadıysa kesildiğini göster
    return { lines: L, size: minSize, cut: true };
  },

  /* ---- kutular ---- */
  pxPath(c, x, y, w, h) {   // köşeleri basamaklı piksel dikdörtgen
    c.moveTo(x + 2, y); c.lineTo(x + w - 2, y); c.lineTo(x + w - 2, y + 1); c.lineTo(x + w - 1, y + 1); c.lineTo(x + w - 1, y + 2);
    c.lineTo(x + w, y + 2); c.lineTo(x + w, y + h - 2); c.lineTo(x + w - 1, y + h - 2); c.lineTo(x + w - 1, y + h - 1); c.lineTo(x + w - 2, y + h - 1);
    c.lineTo(x + w - 2, y + h); c.lineTo(x + 2, y + h); c.lineTo(x + 2, y + h - 1); c.lineTo(x + 1, y + h - 1); c.lineTo(x + 1, y + h - 2);
    c.lineTo(x, y + h - 2); c.lineTo(x, y + 2); c.lineTo(x + 1, y + 2); c.lineTo(x + 1, y + 1); c.lineTo(x + 2, y + 1); c.closePath();
  },
  ring(c, x, y, w, h, t, col) { c.beginPath(); this.pxPath(c, x, y, w, h); this.pxPath(c, x + t, y + t, w - 2 * t, h - 2 * t); c.fillStyle = col; c.fill('evenodd'); },
  plate(c, x, y, name, col) {     // konuşmacı adı plakası
    c.font = this.font(15, true); const w = Math.ceil(c.measureText(name).width) + 18;
    c.beginPath(); this.pxPath(c, x, y, w, 20); c.fillStyle = '#120c26'; c.fill();
    c.beginPath(); this.pxPath(c, x + 2, y + 2, w - 4, 16); c.fillStyle = col; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 4, y + 3, w - 8, 1);
    c.textAlign = 'left'; c.fillStyle = '#1a1030'; c.fillText(name, x + 9, y + 16);
    return w;
  },
  portrait(c, img, x, y, s, col, t, talking, opt = {}) {
    panel(c, x, y, s, s, 'rgba(255,255,255,0.10)', col);
    c.save(); c.beginPath(); c.rect(x + 5, y + 5, s - 10, s - 10); c.clip();
    const k = Math.min(3.4, (s - 12) / Math.max(img.width, img.height)), bob = talking ? Math.round(Math.abs(Math.sin(t * 0.25)) * 2) : 0;
    const sh = opt.shake ? Math.round(Math.sin(t * 1.7) * 1.5) : 0;
    if (opt.ghost) c.globalAlpha = 0.55 + Math.sin(t * 0.1) * 0.2;
    bigSprite(c, img, x + s / 2 - img.width * k / 2 + sh, y + s / 2 - img.height * k / 2 + 2 - bob, k);
    c.globalAlpha = 1;
    if (opt.radio) {               // telsiz: tarama çizgileri ve küçük anten
      c.fillStyle = 'rgba(158,240,255,0.10)'; for (let i = y + 6 + (t % 4); i < y + s - 6; i += 4) c.fillRect(x + 5, i, s - 10, 1);
    }
    c.restore();
    if (opt.radio) { c.fillStyle = '#9ef0ff'; c.fillRect(x + s - 12, y - 6, 2, 9); c.fillRect(x + s - 14, y - 8, 6, 2); if ((t >> 3) % 2) c.fillRect(x + s - 18, y - 10, 2, 2); }
  },

  /* ---- karaktere özgü konuşma sesleri ---- */
  VOX: {
    goko: [620, 'square'], eftu: [780, 'square'], mete: [400, 'triangle'], esref: [540, 'square'], melisa: [700, 'triangle'],
    mert: [330, 'square'], merve: [920, 'square'], pus: [280, 'sawtooth'], tolga: [360, 'triangle'], pitircik: [1040, 'square'],
    zipzip: [470, 'sawtooth'], golge: [190, 'sine'], gece: [240, 'triangle'], duman: [300, 'square'], tosun: [170, 'triangle'],
    yanki: [840, 'sine'], agac: [250, 'triangle'], esinti: [990, 'sine'], bora: [150, 'triangle'], anlatici: [520, 'sine'],
  },
  blip(who) {
    if (!this.opts.voices || who === 'mektup') return;
    const inner = who.startsWith('ic_'), v = this.VOX[inner ? who.slice(3) : who] || [500, 'square'];
    Sound.tone(v[0] * (inner ? 0.5 : 1) * (0.94 + Math.random() * 0.12), 0.035, inner ? 'sine' : v[1], inner ? 0.02 : 0.016);
  },
  /* daktilo: shown'ı ilerlet, noktalamada dur, gerekiyorsa ses çıkar */
  type(st, page, who, fast) {
    const full = this.count(page);
    if (st.shown >= full) return;
    if (this.opts.speed === 3) { st.shown = full; return; }             // "Anında": akış türünden bağımsız
    if (st.wait > 0) { st.wait--; return; }
    const flat = page.map(l => l.map(p => p.t).join('')).join(' '), before = st.shown | 0;
    if (this.opts.flow === 1) {          // kelime kelime
      st.wt = (st.wt || 0) + this.rate(fast);
      if (st.wt >= 3) { st.wt = 0; let k = flat.indexOf(' ', before + 1); st.shown = k < 0 ? full : k + 1; }
    } else st.shown = Math.min(full, st.shown + this.rate(fast));
    const after = st.shown | 0;
    if (after > before) {
      const ch = flat[after - 1];
      if (/[.!?…]/.test(ch) && after < full && flat[after] === ' ') st.wait = fast ? 2 : Math.round(9 / Math.max(0.5, this.RATE[this.opts.speed]));
      else if (/[,;:]/.test(ch) && after < full) st.wait = fast ? 1 : 4;
      if (/\S/.test(ch) && (after % 2 === 0 || this.opts.flow === 1)) this.blip(who);
    }
  },
};
UI.load();

/* ---- eski yardımcıları yeni sisteme bağla ---- */
text = function (c, s, x, y, size, col, align = 'left', weight = 600) {
  const head = weight >= 700 && size >= 15;
  c.font = UI.font(size, head, weight >= 700); c.textAlign = align; c.textBaseline = 'alphabetic';
  c.fillStyle = 'rgba(18,10,36,0.92)'; c.fillText(s, x + 1, y + 1.5);
  c.fillStyle = col; c.fillText(s, x, y);
};
wrap = function (c, s, maxW, size) { return UI.layout(s, maxW, size).map(l => l.map(p => p.t).join('')); };
panel = function (c, x, y, w, h, fill = 'rgba(36,27,70,0.95)', stroke = '#8a78d6') {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  c.beginPath(); UI.pxPath(c, x + 2, y + 2, w - 4, h - 4); c.fillStyle = fill; c.fill();
  UI.ring(c, x, y, w, h, 2, '#120c26');
  UI.ring(c, x + 3, y + 3, w - 6, h - 6, 1, stroke);
  c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(x + 5, y + 5, w - 10, 1);
};
panelText = function (c, s, x, y, w) {          // tabelalar
  const F = UI.fit(s, w - 32, 4, 16, 13), lh = Math.round(F.size * 1.45), h = F.lines.length * lh + 22;
  panel(c, x, y, w, h, 'rgba(48,34,24,0.95)', '#e8b170');
  UI.draw(c, F.lines, x + 16, y + 16 + F.size, F.size, lh);
};

/* ---- telsiz kutusu: adı plakada, yazı daktiloyla, kutu metne göre büyür ---- */
{
  const uq = Play.prototype.updateQuips;
  Play.prototype.updateQuips = function () {          // telsiz daktilosu oyun karesiyle ilerler (ekran hızından bağımsız)
    uq.call(this);
    const q = this.quip;
    if (!q) return;
    if (!q.F) { q.F = UI.fit(q.text, 372, 4, 15, 12); q.shown = 0; }
    q.shown = Math.min(UI.count(q.F.lines), q.shown + UI.rate() * 1.6);
  };
  const ui = Play.prototype.drawCombatUI;
  Play.prototype.drawCombatUI = function (c) {
    const q = this.quip; this.quip = null; ui.call(this, c); this.quip = q;
    if (!q) return;
    const sp = SPEAKERS[q.who] || SPEAKERS.anlatici, a = Math.min(1, q.t / 12);
    if (!q.F) { q.F = UI.fit(q.text, 372, 4, 15, 12); q.shown = 0; }
    const F = q.F, lh = Math.round(F.size * 1.4), h = Math.max(62, F.lines.length * lh + 30), y0 = 352 - h;
    const p = this.p, px = (p.x + p.w / 2 - this.cam.x) * 2, py = (p.y + p.h / 2 - this.cam.y) * 2;
    const behind = px > 0 && px < 494 && py > y0 - 20;            // kahraman kutunun arkasındaysa kutu saydamlaşır
    this.quipFade = clamp((this.quipFade || 1) + (behind ? -0.08 : 0.08), 0.35, 1);
    c.globalAlpha = a * this.quipFade;
    panel(c, 12, y0, 470, h, 'rgba(24,18,48,0.92)', sp.color);
    UI.portrait(c, speakerSprite(q.who, this.t), 20, y0 + 8, Math.min(54, h - 16), sp.color, this.t, q.shown < UI.count(F.lines), { radio: true });
    UI.plate(c, 82, y0 - 10, sp.name + ' · telsiz', sp.color);
    UI.draw(c, F.lines, 86, y0 + 20 + F.size, F.size, lh, q.shown);
    c.globalAlpha = 1;
  };
}

/* ---- ses kanalları: müzik ve efekt ayrı ayrı ayarlanır ---- */
Sound.at = function (f, t, d, type = 'square', vol = 0.06, slide = 0) {
  const c = this.ctx;
  if (!c || this.muted || c.state !== 'running') return;
  if (!this.bus) { this.bus = { sfx: c.createGain(), mus: c.createGain() }; this.bus.sfx.connect(c.destination); this.bus.mus.connect(c.destination); }
  this.bus.sfx.gain.value = UI.opts.sfx / 8; this.bus.mus.gain.value = UI.opts.music / 8;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(this.bus[this._bus || 'sfx']); o.start(t); o.stop(t + d + 0.03);
};
{
  const tick = Music.tick;
  Music.tick = function () { Sound._bus = 'mus'; try { tick.call(this); } finally { Sound._bus = 'sfx'; } };
}

/* ---- Ayarlar ekranı ---- */
{
  const ti = Game.titleItems;
  Game.titleItems = function () {
    const it = ti.call(this);
    if (!it.some(i => i.label === 'Ayarlar')) it.splice(it.length - 1, 0, { label: 'Ayarlar', go: () => { this.scene = 'ayarlar'; this.setSel = 0; this.t = 0; this.demo = { shown: 0 }; } });
    if (this.menu >= it.length) this.menu = 0;
    return it;
  };
}
const AYAR = [
  { name: 'Yazı hızı', get: () => UI.SPEEDS[UI.opts.speed], step: (d, cyc) => { UI.opts.speed = cyc ? (UI.opts.speed + 1) % 4 : clamp(UI.opts.speed + d, 0, 3); } },
  { name: 'Yazı akışı', get: () => ['Harf harf', 'Kelime kelime'][UI.opts.flow], step: () => { UI.opts.flow = 1 - UI.opts.flow; } },
  { name: 'Müzik sesi', get: () => '■'.repeat(UI.opts.music) + '□'.repeat(10 - UI.opts.music), step: (d, cyc) => { UI.opts.music = cyc ? (UI.opts.music + 1) % 11 : clamp(UI.opts.music + d, 0, 10); } },
  { name: 'Efekt sesi', get: () => '■'.repeat(UI.opts.sfx) + '□'.repeat(10 - UI.opts.sfx), step: (d, cyc) => { UI.opts.sfx = cyc ? (UI.opts.sfx + 1) % 11 : clamp(UI.opts.sfx + d, 0, 10); Sound.sfx('avo'); } },
  { name: 'Konuşma sesleri', get: () => UI.opts.voices ? 'Açık' : 'Kapalı', step: () => { UI.opts.voices = UI.opts.voices ? 0 : 1; } },
  // erişilebilirlik (derinlik turu 2a): ekran sarsıntısı, vuruş parlaması, kıl payı ağır çekimi; süreli kararlar (6. bölüm)
  { name: 'Ekran sarsıntısı', get: () => ['Kapalı', 'Az', 'Tam'][UI.opts.sarsinti], step: (d, cyc) => { UI.opts.sarsinti = cyc ? (UI.opts.sarsinti + 1) % 3 : clamp(UI.opts.sarsinti + d, 0, 2); } },
  { name: 'Parlama', get: () => ['Kapalı', 'Az', 'Tam'][UI.opts.parlama], step: (d, cyc) => { UI.opts.parlama = cyc ? (UI.opts.parlama + 1) % 3 : clamp(UI.opts.parlama + d, 0, 2); } },
  { name: 'Ağır çekim', get: () => ['Kapalı', 'Az', 'Tam'][UI.opts.agirCekim], step: (d, cyc) => { UI.opts.agirCekim = cyc ? (UI.opts.agirCekim + 1) % 3 : clamp(UI.opts.agirCekim + d, 0, 2); } },
  { name: 'Süreli kararlar', get: () => UI.opts.sureli ? 'Açık' : 'Kapalı (süre yok)', step: () => { UI.opts.sureli = UI.opts.sureli ? 0 : 1; } },
  { name: 'Geri dön', back: true },
];
Game.u_ayarlar = function () {
  const n = AYAR.length, A = () => AYAR[this.setSel];
  if (Input.tap('up')) { this.setSel = (this.setSel + n - 1) % n; Sound.sfx('select'); }
  if (Input.tap('down')) { this.setSel = (this.setSel + 1) % n; Sound.sfx('select'); }
  AYAR.forEach((r, i) => {
    if (inBox(Input.click, 120, 58 + i * 21, 400, 20)) {
      this.setSel = i;
      if (r.back) Input.hit.add('ok'); else if (Input.click.x > 470) Input.hit.add('right'); else if (Input.click.x > 300 && Input.click.x < 340) Input.hit.add('left'); else Input.hit.add('right');
    }
  });
  const d = Input.tap('right') ? 1 : Input.tap('left') ? -1 : 0;
  if (d && !A().back) { A().step(d); UI.store(); Sound.sfx('select'); this.demo = { shown: 0 }; }
  if (Input.tap('back') || (Input.tap('ok') && A().back)) { UI.store(); Sound.sfx('ok'); this.toTitle(); return; }
  if (Input.tap('ok') && !A().back) { A().step(1, true); UI.store(); Sound.sfx('select'); this.demo = { shown: 0 }; }
  const D = this.demo;
  if (!D.pages) D.pages = UI.pages('(örnek) Mete: Kanka, köyde ekmek yarına yetmez. *Yıldız Taşı*\'nı kim tutuyorsa sofrayı o kuruyor. %Kont Pus% bunu biliyor.', 456, 17, 3);
  UI.type(D, D.pages[0], 'mete', false);
  if ((D.shown | 0) >= UI.count(D.pages[0])) { D.hold = (D.hold || 0) + 1; if (D.hold > 120) this.demo = { shown: 0, pages: D.pages }; }
};
Game.d_ayarlar = function () {
  const t = this.t;
  drawScenery('bahce', t, t * 0.15);
  ctx.drawImage(buf, 0, 0, 640, 360);
  ctx.fillStyle = 'rgba(20,14,42,0.6)'; ctx.fillRect(0, 0, 640, 360);
  text(ctx, 'Ayarlar', 320, 44, 28, '#ffd23f', 'center', 700);
  AYAR.forEach((r, i) => {
    const on = i === this.setSel, y = 58 + i * 21;
    panel(ctx, 120, y, 400, 20, on ? 'rgba(255,210,63,0.92)' : 'rgba(36,27,70,0.9)', on ? '#fff6b0' : '#5a4a99');
    text(ctx, r.name, 136, y + 15, 14, on ? '#2a1b33' : '#ffffff', 'left', 700);
    if (!r.back) {
      text(ctx, '◀', 320, y + 15, 13, on ? '#2a1b33' : '#a99cd6', 'center');
      text(ctx, r.get(), 412, y + 15, 13, on ? '#2a1b33' : '#d8f7a6', 'center', 600);
      text(ctx, '▶', 504, y + 15, 13, on ? '#2a1b33' : '#a99cd6', 'center');
    }
  });
  const D = this.demo, y0 = 284;
  panel(ctx, 24, y0, 592, 70, 'rgba(36,27,70,0.95)', SPEAKERS.mete.color);
  UI.plate(ctx, 96, y0 - 10, 'Örnek konuşma', SPEAKERS.mete.color);
  UI.portrait(ctx, SPR.chars.mete.talk[(t >> 4) % 2], 32, y0 + 8, 54, SPEAKERS.mete.color, t, true);
  if (D.pages) UI.draw(ctx, D.pages[0], 100, y0 + 26, 17, 22, D.shown);
  text(ctx, '↑ ↓ seç · ← → değiştir · Esc geri', 320, 278, 12, "#cfc5ef", "center");
};
