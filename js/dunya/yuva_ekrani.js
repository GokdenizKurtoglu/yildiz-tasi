'use strict';
/* Yıldız Taşı: kayıt ekranı (8 yuva; liste kayar) ve ortak onay kutusu. Saklama işleri js/kayit.js'te (Kayit.sil / bastan / kopyala / geriAl).
   Boş yuvada Enter yeni yolculuk başlatır; dolu yuvada menü açar. Sil ve Baştan başla onay sorar (imleç Vazgeç'te) ve önce yedek alır.
   Klavye: ↑ ↓ (dokunmatik düğmelerde ◀ ▶ da olur), Enter/Z, Esc. Fare ve dokunma: satıra, menüye, kenardaki oklara; tekerlek listeyi kaydırır. */
const YuvaMetin = {
  sure(o) {
    const f = s => s < 60 ? '1 dk\'dan az' : (s >= 3600 ? Math.floor(s / 3600) + ' sa ' : '') + Math.floor(s % 3600 / 60) + ' dk';
    return o.sure == null ? 'bilinmiyor' : o.sureEksik ? 'bilinmiyor' + (o.sure >= 60 ? ' (+' + f(o.sure) + ')' : '') : f(o.sure);
  },
  yer(o) { const R = Dunya.odalar[o.oda] || Dunya.odalar[ORMAN.baslangic]; return `${Dunya.bolgeAdi(R)}, ${R.ad}`; },
  yanindakiler(o) { const L = ['eftu', 'mete', 'esref'].filter(k => !o.fate || !o.fate[k] || o.fate[k] === 'ekip').map(k => Dunya.AD[k]); return L.length ? L.join(', ') : 'kimse'; },
  /* tek satırlık ad: onay sorusunda ve geri alma satırında */
  kisa(o) { return o.bos ? 'boş' : o.bozuk ? 'okunamayan kayıt' : o.gelecek ? 'daha yeni bir sürümün kaydı' : !o.dunya ? 'yalnız eski oyunun kaydı' : `${o.perde}. perde · ${this.yer(o)}`; },
};

/* onay kutusu: { baslik, satirlar, evet, fn }. İmleç hep Vazgeç'te başlar; fn yoksa yalnız bilgi verir */
const OnayKutusu = {
  yap(K, dy = 0) { return { ...K, dy, sec: 0, t: 0 }; },
  dugmeler(K) { const y = 214 + K.dy; return [['Vazgeç', y], ...(K.fn ? [[K.evet, y + 40]] : [])].map(([ad, yy]) => ({ ad: K.fn ? ad : 'Tamam', x: 200, y: yy, w: 240, h: 28 })); },
  /* null: açık kalır · 'vazgec' · 'evet' */
  update(K) {
    const D = this.dugmeler(K); K.t++;
    if (D.length > 1 && Input.tap('up', 'down', 'left', 'right')) { K.sec = 1 - K.sec; Sound.sfx('select'); }
    if (Input.click && K.t > 15) { const i = D.findIndex(b => inBox(Input.click, b.x, b.y, b.w, b.h)); if (i >= 0) { K.sec = i; Sound.sfx('ok'); return i ? 'evet' : 'vazgec'; } }      // ilk 15 kare: çift tıklama onay sayılmaz
    if (Input.tap('back', 'pause')) { Sound.sfx('ok'); return 'vazgec'; }
    if (Input.tap('ok')) { Sound.sfx('ok'); return K.sec ? 'evet' : 'vazgec'; }
    return null;
  },
  draw(c, K) {
    c.fillStyle = 'rgba(7,8,12,0.72)'; c.fillRect(0, 0, 640, 360); const y0 = 78 + K.dy, h = K.fn ? 218 : 178;
    kutuCiz(c, 100, y0, 440, h); text(c, K.baslik, 320, y0 + 32, 19, PAL.kehribar[3], 'center', 700);
    K.satirlar.flatMap(s => wrap(c, s, 400, 13)).forEach((s, i) => text(c, s, 320, y0 + 58 + i * 18, 13, PAL.kemik[0], 'center'));
    this.dugmeler(K).forEach((b, i) => satirCiz(c, b, i === K.sec, i === 1));
  },
};
function kutuCiz(c, x, y, w, h) { c.fillStyle = PAL.gece[0]; c.fillRect(x, y, w, h); c.fillStyle = PAL.kehribar[1]; c.fillRect(x, y, w, 1); c.fillRect(x, y + h - 1, w, 1); }
function satirCiz(c, b, on, tehlike) {
  c.fillStyle = on ? 'rgba(138,74,28,0.55)' : 'rgba(43,61,69,0.3)'; c.fillRect(b.x, b.y, b.w, b.h); if (on) { c.fillStyle = tehlike ? PAL.tehlike[2] : PAL.kehribar[2]; c.fillRect(b.x, b.y, 2, b.h); }
  text(c, b.ad, b.x + b.w / 2, b.y + 19, 15, on ? PAL.kehribar[4] : PAL.kemik[0], 'center', 700);
}

const YuvaEkrani = {
  GORUNEN: 4, SATIR: 58, UST: 44, GERI: { x: 60, y: 282, w: 490, h: 24 },
  sec: 0, ust: 0, menu: null, onay: null, mesaj: null, ozet: [], silinen: null,
  ac() { this.sec = Kayit.yuva - 1; this.menu = this.onay = this.mesaj = null; this.ust = 0; this.yenile(); this.kaydir(); Game.scene = 'yuva'; Game.t = 0; Sound.sfx('select'); },
  /* özetler yalnız açılışta ve her işlemden sonra okunur */
  yenile() { this.ozet = Array.from({ length: Kayit.YUVA_SAYISI }, (_, i) => Kayit.ozet(i + 1)); this.silinen = Kayit.sonSilinen(); if (this.sec >= this.sayi) this.sec = this.sayi - 1; },
  get sayi() { return Kayit.YUVA_SAYISI + (this.silinen ? 1 : 0); },
  kaydir() { if (this.sec < Kayit.YUVA_SAYISI) this.ust = Math.max(Math.min(this.ust, this.sec), this.sec - this.GORUNEN + 1); this.ust = Math.max(0, Math.min(Kayit.YUVA_SAYISI - this.GORUNEN, this.ust)); },
  gez(yon) { this.sec = (this.sec + yon + this.sayi) % this.sayi; this.mesaj = null; this.kaydir(); Sound.sfx('select'); },
  soyle(metin, hata) { this.mesaj = { metin, hata: !!hata }; },
  MENU: ['Devam et', 'Kopyala', 'Baştan başla', 'Sil', 'Vazgeç'],
  menuKutu(i) { return { ad: this.MENU[i], x: 210, y: 134 + i * 28, w: 220, h: 27 }; },
  update() {
    const C = Input.click;
    if (this.onay) { const r = OnayKutusu.update(this.onay); if (r) { const f = this.onay.fn; this.onay = null; if (r === 'evet') { this.menu = null; f(); } } return; }
    if (this.menu) {
      const M = this.menu, n = this.MENU.length;
      if (Input.tap('up', 'left')) { M.sec = (M.sec + n - 1) % n; Sound.sfx('select'); } if (Input.tap('down', 'right')) { M.sec = (M.sec + 1) % n; Sound.sfx('select'); }
      if (Input.tap('back', 'pause')) { this.menu = null; Sound.sfx('ok'); return; }
      let tik = false; if (C) { for (let i = 0; i < n; i++) { const b = this.menuKutu(i); if (inBox(C, b.x, b.y, b.w, b.h)) { M.sec = i; tik = true; } } if (!tik && !inBox(C, 180, 78, 280, 206)) { this.menu = null; return; } }
      if (tik || Input.tap('ok')) { Sound.sfx('ok'); this.islem(this.MENU[M.sec], this.sec + 1); }
      return;
    }
    if (Input.tap('up', 'left')) this.gez(-1);
    if (Input.tap('down', 'right')) this.gez(1);
    if (Input.tap('back', 'pause')) { Sound.sfx('ok'); Game.toTitle(); return; }
    let ok = Input.tap('ok');
    if (C) {
      const alt = this.UST + this.GORUNEN * this.SATIR, G = this.GERI;
      if (inBox(C, 566, this.UST, 50, 60)) this.gez(-1); else if (inBox(C, 566, alt - 64, 50, 60)) this.gez(1);
      else if (this.silinen && inBox(C, G.x, G.y, G.w, G.h)) { this.sec = Kayit.YUVA_SAYISI; ok = true; }
      else for (let k = 0; k < this.GORUNEN; k++) if (inBox(C, 60, this.UST + k * this.SATIR, 490, this.SATIR - 4)) { this.sec = this.ust + k; ok = true; }
    }
    if (!ok) return;
    Sound.sfx('ok');
    if (this.sec >= Kayit.YUVA_SAYISI) return this.geriAl();
    this.mesaj = null; if (this.ozet[this.sec].bos) this.basla(this.sec + 1); else this.menu = { sec: 0 };
  },
  islem(ad, n) {
    if (ad === 'Vazgeç') this.menu = null;
    else if (ad === 'Devam et') { this.menu = null; this.basla(n); }
    else if (ad === 'Kopyala') { this.menu = null; const r = Kayit.kopyala(n); this.bitti(r, r.ok && `${n}. yuva ${r.yuva}. yuvaya kopyalandı.`, r.yuva); }
    else this.onay = OnayKutusu.yap(ad === 'Sil' ? this.soru(n, 'silinsin mi?', 'Sil', () => { const r = Kayit.sil(n); this.bitti(r, `${n}. yuva silindi. İstersen "Son silineni geri al".`); })
      : this.soru(n, 'baştan başlasın mı?', 'Baştan başla', () => { const r = Kayit.bastan(n); if (r.ok) this.basla(n); else this.bitti(r); }));
  },
  /* hangi yuva, hangi kayıt: onay metni (durdur menüsü de kullanır) */
  soru(n, soru, evet, fn, o = Kayit.ozet(n)) {
    return { baslik: `${n}. yuva ${soru}`, evet, fn, satirlar: [YuvaMetin.kisa(o) + (o.zaman ? ' · ' + o.zaman : ''), 'Yedeği alınır; kayıt ekranından geri alabilirsin.'] };
  },
  geriAl() { const r = Kayit.geriAl(); this.bitti(r, r.ok && (r.yuva === r.eski ? `Kayıt ${r.yuva}. yuvaya geri döndü.` : `${r.eski}. yuva dolu; kayıt ${r.yuva}. yuvaya döndü.`), r.yuva); },
  /* işlemden sonra: bellekteki kayıt da yuvayla aynı olmalı (yoksa ses ayarı gibi küçük bir yazma eskisini geri yazardı) */
  bitti(r, metin, git) { Kayit.bellegiTazele(); this.yenile(); if (r.ok && git) this.sec = git - 1; this.kaydir(); this.soyle(r.ok ? metin : r.hata, !r.ok); },
  basla(n) {
    const once = Kayit.yuva, m = Game.save.muted; Game.save = Kayit.yuvaSec(n); Game.save.muted = m;
    if (Kayit.kilit && !Kayit.son.karantina) { Game.save = Kayit.yuvaSec(once); Game.save.muted = m; this.yenile(); this.soyle('Depolama dolu: okunamayan kaydın yedeği alınamadı, o yüzden açılmadı.', true); return; }
    Dunya.baslat();
  },
  draw(c) {
    c.fillStyle = PAL.gece[0]; c.fillRect(0, 0, 640, 360);
    text(c, 'Kayıt yuvası', 60, 31, 22, PAL.kehribar[3], 'left', 700); text(c, 'Her yuva ayrı bir yolculuk', 550, 30, 12, PAL.sis[3], 'right');
    for (let k = 0; k < this.GORUNEN; k++) this.yuvaCiz(c, this.ust + k, this.UST + k * this.SATIR);
    // kaydırma: oklar ve çubuk
    const son = Kayit.YUVA_SAYISI - this.GORUNEN, alt = this.UST + this.GORUNEN * this.SATIR - 4, boy = alt - this.UST - 72, th = Math.round(boy * this.GORUNEN / Kayit.YUVA_SAYISI);
    text(c, '▲', 591, this.UST + 24, 18, this.ust > 0 ? PAL.kehribar[3] : PAL.sis[1], 'center'); text(c, '▼', 591, alt - 10, 18, this.ust < son ? PAL.kehribar[3] : PAL.sis[1], 'center');
    c.fillStyle = PAL.gece[2]; c.fillRect(590, this.UST + 36, 2, boy); c.fillStyle = PAL.kehribar[2]; c.fillRect(589, this.UST + 36 + Math.round((boy - th) * this.ust / son), 4, th);
    const G = this.GERI, on = this.sec === Kayit.YUVA_SAYISI; if (on) { c.fillStyle = 'rgba(138,74,28,0.4)'; c.fillRect(G.x, G.y, G.w, G.h); c.fillStyle = PAL.kehribar[2]; c.fillRect(G.x, G.y, 2, G.h); }
    this.sigdir(c, this.silinen ? `Son silineni geri al: ${this.silinen.yuva}. yuva · ${YuvaMetin.kisa(this.silinen.ozet)}` : 'Son silineni geri al: silinen kayıt yok', G.x + 14, G.y + 17, 13, on ? PAL.kehribar[4] : this.silinen ? PAL.kemik[0] : PAL.sis[2], G.w - 24);
    if (this.mesaj) text(c, this.mesaj.metin, 320, 326, 12, this.mesaj.hata ? PAL.tehlike[2] : PAL.kehribar[4], 'center');
    const y = this.sec < Kayit.YUVA_SAYISI && this.ozet[this.sec];
    text(c, this.menu || this.onay ? '↑ ↓ seç · Enter ya da dokun: onayla · Esc vazgeç' : `↑ ↓ seç · Enter ya da dokun: ${!y ? 'geri al' : y.bos ? 'yeni yolculuk' : 'devam et, kopyala, sil…'} · Esc ana menü`, 320, 347, 12, PAL.sis[3], 'center');
    if (this.menu && !this.onay) {
      c.fillStyle = 'rgba(7,8,12,0.72)'; c.fillRect(0, 0, 640, 332); kutuCiz(c, 180, 78, 280, 206);
      text(c, `${this.sec + 1}. yuva`, 320, 102, 17, PAL.kehribar[3], 'center', 700); this.sigdir(c, YuvaMetin.kisa(this.ozet[this.sec]), 320, 121, 11, PAL.sis[4], 264, 'center');
      this.MENU.forEach((_, i) => satirCiz(c, this.menuKutu(i), i === this.menu.sec, i === 3));
    }
    if (this.onay) OnayKutusu.draw(c, this.onay);
  },
  /* uzun metni önce küçült, sonra kısalt: taşmaz */
  sigdir(c, s, x, y, size, col, w, hiza = 'left', kalin = 600) { const olc = () => { c.font = `${kalin} ${size}px ${FONT}`; return c.measureText(s).width; }; while (olc() > w && size > 10) size--; while (olc() > w && s.length > 4) s = s.replace(/.…?$/, '…'); text(c, s, x, y, size, col, hiza, kalin); },
  yuvaCiz(c, i, y) {
    const o = this.ozet[i], on = i === this.sec, n = i + 1, kul = n === Kayit.yuva && !o.bos;
    c.fillStyle = on ? 'rgba(138,74,28,0.4)' : 'rgba(43,61,69,0.25)'; c.fillRect(60, y, 490, this.SATIR - 4); c.fillStyle = on ? PAL.kehribar[2] : PAL.sis[1]; c.fillRect(60, y, 2, this.SATIR - 4);
    text(c, `${n}. yuva` + (kul ? '  ·  son kullanılan' : ''), 74, y + 17, 14, on ? PAL.kehribar[4] : o.bos ? PAL.sis[3] : PAL.kemik[0], 'left', 700);
    if (o.zaman) text(c, o.zaman, 540, y + 17, 11, PAL.sis[4], 'right');
    const [a, b] = o.bos ? ['Boş: yeni yolculuk', ''] : o.bozuk ? ['Bu kayıt okunamıyor', 'Devam et: ham hâli saklanır, yuva temiz başlar'] : o.gelecek ? ['Daha yeni bir sürümün kaydı', 'Devam et: ham hâli saklanır, yuva temiz başlar']
      : !o.dunya ? ['Yalnız eski oyunun kaydı', 'Devam et: yeni yolculuk başlar, eski oyunun ilerlemesi kalır'] : [YuvaMetin.kisa(o), `Süre: ${YuvaMetin.sure(o)} · Yanında: ${YuvaMetin.yanindakiler(o)}`];
    this.sigdir(c, a, 74, y + 33, 12, PAL.kemik[0], 466); if (b) this.sigdir(c, b, 74, y + 47, 11, PAL.sis[4], 466);
  },
};
cv.addEventListener('wheel', e => { if (Game.scene !== 'yuva' || YuvaEkrani.menu || YuvaEkrani.onay) return; e.preventDefault(); YuvaEkrani.gez(e.deltaY > 0 ? 1 : -1); }, { passive: false });
Game.u_yuva = function () { Dunya.kur(); YuvaEkrani.update(); };
Game.d_yuva = function () { Dunya.kur(); YuvaEkrani.draw(ctx); };
