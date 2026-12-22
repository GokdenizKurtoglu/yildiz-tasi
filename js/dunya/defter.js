'use strict';
/* Yıldız Taşı: Defter (ROADMAP 4.7): görevler, seçim geçmişi, Unutulanlar Defteri, grupların tavrı, sonlar. Duraklatma menüsünden açılır.
   Her sayfanın satırları kayıttan hesaplanır (Defter.satirlar: test edilebilir), çizim ayrı. Grup itibarı sayı değil tavırla görünür; S tuşu sayıları açar. */
const Defter = {
  SAYFA: [['gorev', 'Görevler'], ['secim', 'Seçimler'], ['ad', 'Unutulanlar'], ['grup', 'Gruplar'], ['son', 'Sonlar']],
  acik: false, sayfa: 0, kay: 0,
  ac() { this.acik = true; this.sayfa = 0; this.kay = 0; Anlati.olay('defter_acildi'); },
  /* satır: [metin, renk türü] · tür: baslik | normal | tamam | soluk | vurgu */
  satirlar(id) {
    const h = Anlati.h, w = Game.save.world || { adlar: [] }, L = [];
    if (id === 'gorev') {
      const G = Gorev.liste();
      if (!G.length) L.push(['Henüz bir iş yok. Vadi sessiz değil; sen dinlemedin.', 'soluk']);
      for (const g of G) {
        L.push([g.ad + (g.bitti ? ' · bitti' : ''), 'baslik']);
        if (g.kisi) L.push(['Kimin derdi: ' + g.kisi, 'soluk']);
        for (const A of g.asamalar) L.push([(A.tamam ? '✓ ' : '· ') + A.metin + (A.gizli ? ' (bulundu)' : ''), A.tamam ? 'tamam' : 'normal']);
        if (g.sonucMetin) L.push([g.sonucMetin, 'vurgu']);
        if (g.odul && g.odul.length) L.push(['Ödül: ' + g.odul.join(' · '), 'tamam']);
      }
    } else if (id === 'secim') {
      if (!h.secim.length) L.push(['Henüz bir karar vermedin. Bu da bir karar.', 'soluk']);
      if (typeof Karar === 'object') L.push(...Karar.defterSatirlari());
      else for (const s of [...h.secim].reverse()) if (s.ozet) L.push([`${s.p}. perde · ${s.ozet}`, 'normal']);
    } else if (id === 'ad') {
      L.push([`Unutulanlar Defteri · ${w.adlar.length} / 30 ad`, 'baslik']);
      if (!w.adlar.length) L.push(['Fener yanarken bazı yerlerde biri adını fısıldar. Dinle.', 'soluk']);
      for (const a of w.adlar) { const A = HIKAYE_VERI.adlar[a]; L.push([(A ? A.ad : a) + (A ? ' · ' + A.not : ''), 'normal']); }
    } else if (id === 'grup') {
      for (const g of HIKAYE_AYAR.itibar.gruplar) {
        if (!Itibar.bilinir(g)) { L.push(['??? · rüzgârda bir şey var', 'soluk']); continue; }
        const t = Itibar.tavir(g); L.push([`${Itibar.AD[g]} · ${Itibar.TAVIR_AD[t]}` + (this.sayiGoster ? ` (${Itibar.al(g)})` : ''), t === 'dusman' ? 'vurgu' : 'normal']);
        const T = HIKAYE_VERI.grupTavir[g] && HIKAYE_VERI.grupTavir[g][t]; if (T) L.push(['   ' + T, 'soluk']);
      }
      L.push(['S: sayıları ' + (this.sayiGoster ? 'gizle' : 'göster'), 'soluk']);
    } else if (id === 'son') {
      const B = Son.bulunan(), T = { ...HIKAYE_VERI.sonlar, ...HIKAYE_VERI.tuhafSonlar };
      L.push([`Bulunan sonlar · ${B.filter(x => T[x]).length} / ${Object.keys(T).length}`, 'baslik']);
      for (const [k, S] of Object.entries(T)) L.push(B.includes(k) ? [`${S.ad} · ${S.ozet}`, 'tamam'] : [`??? · ${S.ipucu}`, 'soluk']);
    }
    return L;
  },
  update() {
    if (Input.tap('left')) { this.sayfa = (this.sayfa + this.SAYFA.length - 1) % this.SAYFA.length; this.kay = 0; Sound.sfx('select'); }
    if (Input.tap('right')) { this.sayfa = (this.sayfa + 1) % this.SAYFA.length; this.kay = 0; Sound.sfx('select'); }
    if (Input.tap('up')) this.kay = Math.max(0, this.kay - 1);
    if (Input.tap('down') && !Input.codes.has('KeyS')) this.kay++;
    if (Input.tap('arac2') && this.SAYFA[this.sayfa][0] === 'grup') { this.sayiGoster = !this.sayiGoster; Sound.sfx('select'); }
    if (Input.tap('pause', 'back', 'ok')) { this.acik = false; Sound.sfx('ok'); }
  },
  draw(c) {
    c.fillStyle = 'rgba(7,8,12,0.95)'; c.fillRect(0, 0, 640, 360);
    text(c, 'Defter', 320, 34, 22, PAL.kehribar[3], 'center', 700);
    this.SAYFA.forEach(([, ad], i) => { const x = 104 + i * 108, on = i === this.sayfa; if (on) { c.fillStyle = 'rgba(138,74,28,0.45)'; c.fillRect(x - 50, 46, 100, 22); }
      text(c, ad, x, 62, 13, on ? PAL.kehribar[4] : PAL.sis[4], 'center', on ? 700 : 400); });
    const RENK = { baslik: PAL.kehribar[3], normal: PAL.kemik[0], tamam: PAL.sis[4], soluk: PAL.sis[3], vurgu: '#d9a066' };
    const sat = []; for (const [m, t] of this.satirlar(this.SAYFA[this.sayfa][0])) { const F = UI.fit(m, 560, 3, 13, 11, RENK[t]); for (const l of F.lines) sat.push([l, t, F.size]); }
    this.kay = Math.min(this.kay, Math.max(0, sat.length - 13));
    let y = 92;
    for (const [l, t, sz] of sat.slice(this.kay, this.kay + 13)) { UI.draw(c, [l], 40, y, sz, 18, 999); y += 19; }
    text(c, '← → sayfa · ↑ ↓ kaydır · Esc kapat', 320, 350, 11, PAL.sis[3], 'center');
  },
};
