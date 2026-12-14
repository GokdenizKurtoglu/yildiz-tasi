'use strict';
/* Yıldız Taşı: kontrol düzenleri (Oturum 10).
   İki düzen aynı anda çalışır; ekrandaki tuş adları son kullanılan düzene göre değişir:
     A) Ok tuşları + Z X C V : sağ el hareket, sol el tek sırada  Z zıpla · X saldır · C yetenek · V silah değiştir
     B) WASD + J K L U       : sol el hareket, sağ el              K zıpla · J saldır · L yetenek · U (ya da I) silah değiştir
   Ortak: Boşluk zıpla, Enter onay, Esc ya da P duraklat, M ses, Tab silah/İlişkiler, 1-5 diyalog seçimi.
   Metinlerde tuş adı yazmak yerine {tus:zipla}, {tus:saldir}, {tus:yetenek}, {tus:silah}, {tus:yukari}, {tus:asagi},
   {tus:sol}, {tus:sag} yazılır; oyun bunu o anki düzenin tuşuyla değiştirir (ileride fare ve dokunmatik için de). */

const KONTROL = {
  duzen: {
    A: { ad: 'Ok tuşları + Z X C V', zipla: 'Z', saldir: 'X', yetenek: 'C', silah: 'V', yukari: '↑', asagi: '↓', sol: '←', sag: '→' },
    B: { ad: 'WASD + J K L U', zipla: 'K', saldir: 'J', yetenek: 'L', silah: 'U', yukari: 'W', asagi: 'S', sol: 'A', sag: 'D' },
  },
  son: 'A',
  label(k) { return (this.duzen[this.son] || this.duzen.A)[k] || k; },
  metin(s) { return typeof s === 'string' && s.includes('{tus:') ? s.replace(/\{tus:(\w+)\}/g, (_, k) => this.label(k)) : s; },
};
{
  const keepDigits = {}; for (let i = 1; i <= 5; i++) keepDigits['Digit' + i] = ['c' + i];
  for (const k of Object.keys(KEYMAP)) delete KEYMAP[k];
  Object.assign(KEYMAP, keepDigits, {
    ArrowLeft: ['left'], ArrowRight: ['right'], ArrowUp: ['up'], ArrowDown: ['down'],
    KeyZ: ['jump', 'ok'], KeyX: ['attack'], KeyC: ['skill'], KeyV: ['swap'],
    KeyA: ['left'], KeyD: ['right'], KeyW: ['up'], KeyS: ['down'],
    KeyK: ['jump', 'ok'], KeyJ: ['attack'], KeyL: ['skill'], KeyU: ['swap'], KeyI: ['swap'],
    Space: ['jump', 'ok'], Enter: ['ok'], NumpadEnter: ['ok'], Tab: ['swap'],
    KeyP: ['pause'], Escape: ['pause', 'back'], Backspace: ['back'], KeyM: ['mute'],
  });
  const B = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI']), A = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX', 'KeyC', 'KeyV']);
  addEventListener('keydown', e => { if (B.has(e.code)) KONTROL.son = 'B'; else if (A.has(e.code)) KONTROL.son = 'A'; }, true);
  // metinlerdeki {tus:...} yer tutucuları: zengin metinde sarı vurguyla, düz metinde harf olarak
  const tk = UI.tokens.bind(UI);
  UI.tokens = function (s, base) { if (typeof s === 'string' && s.includes('{tus:')) s = s.replace(/\{tus:(\w+)\}/g, (_, k) => `*${KONTROL.label(k)}*`); return tk(s, base); };
  const t0 = text;
  text = function (c, s, ...rest) { return t0(c, KONTROL.metin(s), ...rest); };
}

/* ---- Kontroller ekranı (ana menüden) ---- */
{
  const ti = Game.titleItems;
  Game.titleItems = function () {
    const it = ti.call(this);
    if (!it.some(i => i.label === 'Kontroller')) it.splice(Math.max(0, it.length - 1), 0, { label: 'Kontroller', go: () => { this.scene = 'kontrol'; this.t = 0; Sound.sfx('select'); } });
    if (this.menu >= it.length) this.menu = 0;
    return it;
  };
  Game.u_kontrol = function () { if (Input.tap('back') || Input.tap('ok') || Input.click) { Sound.sfx('ok'); this.toTitle(); } };
  const cap = (c, x, y, s, on) => {          // tuş kapağı
    c.font = UI.font(15, true); const w = Math.max(22, Math.ceil(c.measureText(s).width) + 12);
    c.beginPath(); UI.pxPath(c, x, y, w, 22); c.fillStyle = '#120c26'; c.fill();
    c.beginPath(); UI.pxPath(c, x + 1, y + 1, w - 2, 19); c.fillStyle = on ? '#fff6e0' : '#cfc5ef'; c.fill();
    c.fillStyle = on ? '#e8dcc0' : '#a99cd6'; c.fillRect(x + 2, y + 17, w - 4, 2);
    c.textAlign = 'center'; c.fillStyle = '#2a1b33'; c.fillText(s, x + w / 2, y + 16);
    return w;
  };
  const ROWS = [
    ['Yürü', D => [D.sol, D.sag]], ['Zıpla (basılı tut: daha yükseğe)', D => [D.zipla, 'Boşluk']], ['Saldır', D => [D.saldir]],
    ['Yukarı saldır (yönle çapraz)', D => [D.yukari, '+', D.saldir]], ['Havada aşağı vur (terlik)', D => [D.asagi, '+', D.saldir]],
    ['Karakter yeteneği', D => [D.yetenek]], ['Silah değiştir', D => [D.silah]], ['Platformdan aşağı in', D => [D.asagi, '+', D.zipla]],
    ['NPC ile konuş', D => [D.yukari]],
  ];
  Game.d_kontrol = function () {
    const t = this.t;
    drawScenery('bahce', t, t * 0.15); ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(20,14,42,0.7)'; ctx.fillRect(0, 0, 640, 360);
    text(ctx, 'Kontroller', 320, 36, 26, '#ffd23f', 'center', 700);
    text(ctx, 'İki düzen aynı anda çalışır. Hangisini kullanırsan ekrandaki tuş adları ona göre değişir.', 320, 56, 12, '#e6ddff', 'center');
    ['A', 'B'].forEach((k, col) => {
      const D = KONTROL.duzen[k], on = KONTROL.son === k, x0 = 20 + col * 306;
      panel(ctx, x0, 68, 294, 232, on ? 'rgba(60,46,110,0.96)' : 'rgba(36,27,70,0.9)', on ? '#ffd23f' : '#5a4a99');
      UI.plate(ctx, x0 + 12, 60, (on ? '▶ ' : '') + D.ad, on ? '#ffd23f' : '#a99cd6');
      ROWS.forEach(([ad, keys], i) => {
        const y = 86 + i * 23; text(ctx, ad, x0 + 12, y + 15, 12, '#ffffff', 'left', 600);
        let x = x0 + 282; const ks = keys(D).slice().reverse();
        for (const s of ks) { if (s === '+') { x -= 12; text(ctx, '+', x + 6, y + 15, 12, '#cfc5ef', 'center'); continue; } ctx.font = UI.font(15, true); const w = Math.max(22, Math.ceil(ctx.measureText(s).width) + 12); x -= w + 3; cap(ctx, x, y, s, on); }
      });
    });
    panel(ctx, 20, 306, 600, 44, 'rgba(36,27,70,0.9)', '#5a4a99');
    let x = 34; const common = [['Enter', 'onay'], ['Esc / P', 'duraklat'], ['M', 'ses'], ['Tab', 'İlişkiler (duraklatınca)'], ['1-5', 'seçenek']];
    for (const [k, ad] of common) { x += cap(ctx, x, 317, k, true) + 5; text(ctx, ad, x, 332, 12, '#e6ddff'); ctx.font = UI.font(12); x += ctx.measureText(ad).width + 16; }
    text(ctx, 'Enter ya da Esc: geri', 620, 22, 11, '#a99cd6', 'right');
  };
}
