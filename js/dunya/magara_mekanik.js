'use strict';
/* Yıldız Taşı: Yankı Mağaraları'nın kendi mekanikleri (sağlamlaştırma 3d). Oda içleri tools/magara_oda.py ile düzenlendi.
   - % çöken zemin: üstünde durursan çatırdar (24 kare), çöker; 4 sn sonra yerine gelir (Damla Mağarası, Paslı Köprü).
   - Sürülen vagon (Raylı Tünel): vurunca ray boyunca yuvarlanır; yolundaki düşmanı biçer, barikatı (C) kırar. Durduğu yer kayıtta kalır.
   - Işık kristalleri (ı, Kristal Yarık): fener yanarken yanına gelince yanar ve yanık kalır; üçü yanınca kristal duvar (Q) açılır (çansız, kazmasız yol).
   - Asansör (ü, Paslı Asansör): takozu çek, sonra kafese bin: odanın tavanındaki rafa çıkar, oradan iner.
   - Sessiz Göl'ün sarkıtları: tavandaki çatlak sarkıtlar sese düşer (koşu, vuruş, kaçış); ↓ basılı yürüyen sessiz geçer. Düşecek yer gölgelenir.
   - Garnizon alarmı: bir muhafız borazan çalarsa kışladan iki asker iner (her ziyarette bir kez). Kimseye görünmeden geçersen garnizon sessiz kalır.
   - Barut Deposu: çifte sandığının önündeki çatlak duvar fıçının patlamasıyla (ya da testiyle) açılır. */
const MEKANIK_AYAR = { cokme: { sure: 24, geri: 240 }, vagon: { hiz: 3.4, hasar: 3 }, isikKristal: { r: 46 }, asansor: { hiz: 1.6 },
  sarkitTuzak: { r: 30, gecik: 18, hasar: 1 }, garnizonTakviye: 2 };

/* düşman ve zemin dekorlarının yüksekliği yeni zemine göre (oda içleri değişti) */
{ const ZEMIN_DEKOR = new Set(['kristal', 'kristalDev', 'mangal', 'ates', 'cadir', 'hucre', 'bayrak', 'fici', 'sandik', 'kemik', 'mezar', 'kor', 'fenerEski', 'asansor']);
  const TAVAN = new Set(['yarasa', 'sarkit']);
  const zemin = (O, tx) => { const H = O.harita, n = H.length; let y = n - 1; while (y >= 0 && H[y][tx] === '#') y--; for (let yy = 1; yy <= y; yy++) if (H[yy][tx] === '#' && H[yy - 1][tx] !== '#' && yy > y - 4) return yy; return y + 1; };
  for (const [id, O] of Object.entries(MAGARA_ODALAR)) {
    if (!O._s3d) continue;
    for (const e of O.dusman || []) if (!TAVAN.has(e[0])) { const z = zemin(O, e[1]); if (z - 1 < e[2]) e[2] = z - 1; }
    for (const e of O.dekor || []) if (ZEMIN_DEKOR.has(e[0])) { const z = zemin(O, e[1]); if (z - 1 < e[2]) e[2] = z - 1; }
    for (const e of O.cevre || []) { const z = zemin(O, e[1]); if (z - 1 < e[2]) e[2] = z - 1; }
  }
  if (MAGARA_ODALAR.magara_barut.cevre) MAGARA_ODALAR.magara_barut.cevre = [['fici', 7, 13], ['fici', 18, 13]];          // biri duvarın dibinde
  MAGARA_ODALAR.magara_ray.dekor = (MAGARA_ODALAR.magara_ray.dekor || []).filter(e => e[0] !== 'vagon');                  // vagon artık bir varlık
  MAGARA_ODALAR.magara_gol.dekor.push(['sarkitTuzak', 11, 1], ['sarkitTuzak', 16, 1], ['sarkitTuzak', 21, 1], ['sarkitTuzak', 26, 1], ['sarkitTuzak', 31, 1]);
  Object.assign(MAGARA_ODALAR.magara_asansor, { asansor: { tx: 14, ust: 4 } });
  Object.assign(MAGARA_ODALAR.magara_asansor.notlar, {}); }

class Vagon {
  constructor(oda, gx, gy) { Object.assign(this, { oda, x: gx, y: gy, w: 22, h: 12, vx: 0, canli: true, vurulan: new Set(), id: 'vagon_' + oda }); }
  get R() { return Dunya.odalar[this.oda]; }
  kutu() { return { x0: this.x - this.w / 2, x1: this.x + this.w / 2, y0: this.y - this.h, y1: this.y }; }
  merkez() { return { gx: this.x, gy: this.y - this.h / 2 }; }
  uzaklik(D) { const o = Savas.oyuncuMerkez(D); return Math.hypot(this.x - o.gx, this.y - 6 - o.gy - 15); }
  vurul(h, o) { if (this.vx) return 'yok'; this.vx = (o.yon || 1) * MEKANIK_AYAR.vagon.hiz; this.vurulan.clear(); Dunya.ses('agir'); Dunya.sarsinti = Math.max(Dunya.sarsinti, 4); Anlati.olay('vagon_itildi'); return 'vurdu'; }
  update(D) {
    if (!this.vx) return; const R = this.R, nx = this.x + this.vx, ux = nx + Math.sign(this.vx) * this.w / 2, tx = Math.floor(ux / TS) - R.x, ty = Math.floor((this.y - 6) / TS) - R.y;
    if (R.ham(tx, ty) === 'C' && R.tile(tx, ty) === '#') { D.duvarOda = R; D.d.gates[R.id + '_C'] = true; R.tuval = null; D.ses('kirildi'); D.ses('break'); D.sarsinti = 14;
      for (let y = 0; y < R.h; y++) if (R.ham(tx, y) === 'C') D.patla((R.x + tx) * TS + 8, (R.y + y) * TS + 8, 8, [PAL.kabuk[3], PAL.kabuk[2], PAL.tas[1]], 2.4);
      Anlati.olay('barikat_kirildi'); D.duvarOda = null; this.dur(D); return; }
    if (R.solid(tx, ty) || tx <= 1 || tx >= R.w - 2) { this.dur(D); D.ses('tok'); return; }
    this.x = nx; if (D.t % 4 === 0) D.ses('tok', 0.25);
    const k = this.kutu(); for (const h of Savas.hedefler(D)) { if (h === this || this.vurulan.has(h)) continue; if (Savas.kutuKes(k, h.kutu(D))) { this.vurulan.add(h); const r = h.vurul(MEKANIK_AYAR.vagon.hasar, { denge: 8, yon: Math.sign(this.vx), itme: 4, tur: 'cevre', agirlik: 'agir', kalkanKir: true }); if (h instanceof Dusman) Savas.vurusSonucu(D, r, { durak: 4, sars: 6, agirlik: 'agir' }, h.merkez().gx, h.merkez().gy, Math.sign(this.vx), null, h); } }
    const o = Savas.oyuncuMerkez(D); if (Math.abs(o.gx - this.x) < this.w / 2 && Math.abs(o.gy + 24 - this.y) < 12) D.oyuncuVur(1, this.x - Math.sign(this.vx) * 20, 3);
  }
  dur(D) { this.vx = 0; const st = D.d.state; st.vagon = st.vagon || {}; st.vagon[this.oda] = this.x - this.R.x * TS; D.kaydet(); }
  draw(g, D, kx, ky) { const x = Math.round(this.x - kx), y = Math.round(this.y - ky);
    g.fillStyle = PAL.pas[1]; g.fillRect(x - 11, y - 12, 22, 9); g.fillStyle = PAL.pas[2]; g.fillRect(x - 11, y - 12, 22, 1); g.fillStyle = PAL.pas[0]; g.fillRect(x - 11, y - 4, 22, 1);
    g.fillStyle = PAL.kemik[0]; g.fillRect(x - 6, y - 14, 3, 2); g.fillRect(x + 2, y - 15, 4, 3); g.fillStyle = PAL.gece[0]; const d = (this.x >> 2) % 2;
    for (const dx of [-8, 5]) { g.fillRect(x + dx, y - 3, 4, 3); g.fillStyle = PAL.tas[1]; g.fillRect(x + dx + 1 + d, y - 2, 1, 1); g.fillStyle = PAL.gece[0]; } }
}

const MagaraMekanik = {
  coken: {},                                                       // "oda,tx,ty" → { t, durum: 'catla' | 'cokuk' }
  tile(oda, tx, ty) { const k = this.coken[oda.id + ',' + tx + ',' + ty]; return k && k.durum === 'cokuk' ? '.' : '#'; },
  odayaGir(D, o) {
    this.sarkitlar = null; this.alarm = null;
    if (o.id === 'magara_ray' && !D.varliklar.some(v => v instanceof Vagon)) { const st = D.d.state.vagon || {}, x = st[o.id] != null ? st[o.id] : 10 * TS; D.varliklar.push(new Vagon(o.id, o.x * TS + x, (o.y + 12) * TS)); }
    if (o.id === 'magara_gol') this.sarkitlar = o.dekor.filter(e => e[0] === 'sarkitTuzak').map(e => ({ x: (o.x + e[1]) * TS + 8, y: (o.y + e[2] + 1) * TS, dur: 'tavan', t: 0, vy: 0 }));
    if (/^magara_garnizon/.test(o.id)) this.alarm = { oda: o.id, caldi: false, takviye: false, t: 0 };
  },
  adim(D, G) {
    const o = D.aktif, p = D.p; if (!o.magara || p.olu) return;
    MagaraMezar.adim(D);
    // çöken zemin
    if (p.onGround) { const tx = Math.floor((p.x + p.w / 2) / TS), ty = Math.floor((p.y + p.h + 1) / TS); if (o.ham(tx, ty) === '%') for (const dx of [-1, 0, 1]) if (o.ham(tx + dx, ty) === '%') { const k = o.id + ',' + (tx + dx) + ',' + ty; if (!this.coken[k]) { this.coken[k] = { t: 0, durum: 'catla' }; if (dx === 0) D.ses('tok', 0.6); } } }
    for (const [k, v] of Object.entries(this.coken)) { v.t++;
      if (v.durum === 'catla' && v.t > MEKANIK_AYAR.cokme.sure) { v.durum = 'cokuk'; v.t = 0; const [id, tx, ty] = k.split(','), R = D.odalar[id]; R.tuval = null; D.ses('kirildi'); D.patla((R.x + +tx) * TS + 8, (R.y + +ty) * TS + 4, 6, [PAL.kabuk[2], PAL.tas[0]], 1.6); }
      else if (v.durum === 'cokuk' && v.t > MEKANIK_AYAR.cokme.geri) { const [id] = k.split(','); delete this.coken[k]; D.odalar[id].tuval = null; } }
    // ışık kristalleri
    if (D.fenerYanik) for (const n of o.nesneler) if (n.tip === 'ı') { const id = o.id + '_ı' + n.tx + '_' + n.ty, st = D.d.state; st.isikKristal = st.isikKristal || {};
      if (st.isikKristal[id]) continue; const gx = o.x * TS + n.x, gy = o.y * TS + n.y - 8, m = Savas.oyuncuMerkez(D);
      if (Math.hypot(gx - m.gx, gy - m.gy - 15) < MEKANIK_AYAR.isikKristal.r) { st.isikKristal[id] = true; D.ses('secret'); D.patla(gx, gy, 12, [PAL.kristal[4], PAL.kristal[3]], 1.6);
        const hepsi = o.nesneler.filter(x => x.tip === 'ı').every(x => st.isikKristal[o.id + '_ı' + x.tx + '_' + x.ty]);
        if (hepsi && !D.kapiAcik(o.id + '_Q')) { D.d.gates[o.id + '_Q'] = true; o.tuval = null; D.ses('gate'); Anlati.olay('isik_kristalleri'); D.soyle([['not', 'Üç kristal aynı anda parladı; ışık duvardaki kristale geçti. Duvar, bir çan çalınmış gibi çatlayıp açıldı.']]); } D.kaydet(); } }
    // asansör
    if (this.binis) { const B = this.binis; p.kilit = true; p.vx = 0; p.vy = 0; const hedef = B.hedef - p.h; p.y += Math.sign(hedef - p.y) * Math.min(MEKANIK_AYAR.asansor.hiz, Math.abs(hedef - p.y)); p.onGround = true; if (D.t % 8 === 0) D.ses('tok', 0.3);
      if (Math.abs(p.y - hedef) < 0.5) { p.y = hedef; p.kilit = false; this.binis = null; D.ses('kanca'); } }
    // sessiz göl
    if (this.sarkitlar) { const S = MEKANIK_AYAR.sarkitTuzak;
      for (const s of D.sesler) if (!s.golBakti) { s.golBakti = true; for (const k of this.sarkitlar) if (k.dur === 'tavan' && Math.abs(k.x - s.gx) < S.r + s.r * 0.25) { k.dur = 'titre'; k.t = 0; } }
      const m = Savas.oyuncuMerkez(D);
      for (const k of this.sarkitlar) { k.t++;
        if (k.dur === 'titre' && k.t > S.gecik) { k.dur = 'dus'; k.vy = 0; D.ses('kirildi', 0.5); }
        else if (k.dur === 'dus') { k.vy += 0.35; k.y += k.vy; if (!k.vurdu && Math.abs(m.gx - k.x) < 9 && k.y > m.gy && k.y < m.gy + 32) { k.vurdu = D.oyuncuVur(S.hasar, k.x, 1.4); }
          const R = o; if (R.solid(Math.floor(k.x / TS) - R.x, Math.floor(k.y / TS) - R.y) || k.y > (R.y + R.h) * TS) { k.dur = 'kirik'; D.patla(k.x, k.y, 8, [PAL.kristal[2], PAL.tas[1]], 1.4); D.ses('tok'); Anlati.olay('sarkit_dustu'); } } } }
    // garnizon alarmı: borazan çalınırsa kışladan takviye
    const A = this.alarm; if (A && A.oda === o.id) { A.t++;
      if (!A.caldi && D.varliklar.some(v => v instanceof Dusman && v.oda === o.id && v.durum === 'borazan')) A.caldi = A.t;
      if (A.caldi && !A.takviye && A.t - A.caldi > 70) { A.takviye = true; const sag = Savas.oyuncuMerkez(D).gx < (o.x + o.w / 2) * TS, tx = sag ? o.w - 4 : 3;
        for (let i = 0; i < MEKANIK_AYAR.garnizonTakviye; i++) { const e = new Dusman('muhafiz', o.id, tx + (sag ? -i * 2 : i * 2), o.h - 3, o.id + '_takviye' + i); e.fark = 2; e.durumAyarla('kovala'); D.varliklar.push(e); }
        D.ses('borazan'); Telsiz.soyle([['muhafiz', 'Kışla! Herkes aşağı!']]); Anlati.olay('garnizon_alarm'); } }
  },
  istem(D, o, n) {
    if (n.tip === 'ü') return D.d.state.asansorAcik ? 'kafese bin' : 'takozu çek';
    if (n.tip === 'ı') { const st = D.d.state.isikKristal || {}; return st[o.id + '_ı' + n.tx + '_' + n.ty] ? null : D.fenerYanik ? null : 'sönük kristal'; }
    return undefined;
  },
  etkiles(D, o, n) {
    if (n.tip === 'ı') { D.soyle([['not', 'Sönük bir kristal. İçinde ince bir damar: ışık bekliyor gibi.']]); return true; }
    if (n.tip !== 'J') return false;
    const st = D.d.state;
    if (!st.asansorAcik) { st.asansorAcik = true; D.ses('kirildi'); D.sarsinti = 6; Anlati.olay('asansor_acildi'); D.soyle([['not', 'Takozu çark dişlerinin arasından söktün. Halat gerildi; kafes inleyerek yerine oturdu.']]); D.kaydet(); return true; }
    const A = o.asansor || { ust: 4 }, p = D.p, ustY = A.ust * TS, altY = (n.ty + 1) * TS, asagi = p.y + p.h > ustY + TS * 2;
    p.x = n.x - p.w / 2; this.binis = { hedef: asagi ? ustY : altY }; D.ses('tok'); return true;
  },
  /* çizim: çatırdayan zemin, ışık kristalleri, asansör kafesi, sessiz gölün sarkıtları */
  dinamikCiz(D, g, R, rx, ry) {
    if (!R.magara) return; const t = D.t; MagaraMezar.ciz(D, g, R, rx, ry);
    for (const [k, v] of Object.entries(this.coken)) { const [id, tx, ty] = k.split(','); if (id !== R.id || v.durum !== 'catla') continue; const x = rx + tx * TS, y = ry + ty * TS, s = (t >> 1) % 2;
      g.fillStyle = PAL.gece[0]; g.fillRect(x + 3 + s, y + 1, 1, 6); g.fillRect(x + 9 - s, y + 2, 1, 5); }
    for (let ty = 0; ty < R.h; ty++) for (let tx = 0; tx < R.w; tx++) if (R.ham(tx, ty) === '%' && R.tile(tx, ty) === '#') { const x = rx + tx * TS, y = ry + ty * TS; g.fillStyle = PAL.kabuk[2]; g.fillRect(x, y, TS, 3); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y, TS, 1); g.fillStyle = PAL.gece[0]; g.fillRect(x + 7, y, 1, 3); }
    const st = D.d.state.isikKristal || {};
    for (const n of R.nesneler) if (n.tip === 'ı') { const x = rx + n.x, y = ry + n.y, yan = st[R.id + '_ı' + n.tx + '_' + n.ty];
      for (let i = 0; i < 3; i++) { const h = 7 + i * 3 - (i === 1 ? 0 : 3); g.fillStyle = yan ? PAL.kristal[3] : PAL.kristal[0]; g.fillRect(x - 5 + i * 4, y - h, 3, h); g.fillStyle = yan ? PAL.kristal[4] : PAL.kristal[1]; g.fillRect(x - 5 + i * 4, y - h, 1, h); } }
    if (R.asansor) { const A = R.asansor, x = rx + A.tx * TS + 8, p = D.p, bin = this.binis && D.aktif === R, cy = bin ? ry + p.y + p.h : ry + (D.d.state.asansorAcik ? (R.h - 2) * TS : (A.ust + 5) * TS);
      g.fillStyle = PAL.tas[0]; g.fillRect(x - 1, ry, 2, cy - ry - 30); g.fillStyle = PAL.pas[1]; g.fillRect(x - 13, cy - 32, 26, 2); g.fillRect(x - 13, cy - 32, 2, 32); g.fillRect(x + 11, cy - 32, 2, 32);
      for (let i = 0; i < 26; i += 5) g.fillRect(x - 13 + i, cy - 32, 1, 32); g.fillStyle = PAL.pas[2]; g.fillRect(x - 13, cy, 26, 2);
      if (!D.d.state.asansorAcik) { g.fillStyle = PAL.kabuk[3]; g.fillRect(x + 2, cy - 44, 4, 6); } }
    if (this.sarkitlar && D.aktif === R) for (const k of this.sarkitlar) { if (k.dur === 'kirik') continue; const x = Math.round(k.x - (R.x * TS - rx)), y = Math.round(k.y - (R.y * TS - ry)), s = k.dur === 'titre' ? ((t >> 1) % 2) : 0;
      g.fillStyle = PAL.tas[1]; for (let i = 0; i < 12; i++) g.fillRect(x - Math.max(0, 3 - (i >> 2)) + s, y + i - 1, Math.max(1, 7 - i / 2) | 0, 1); g.fillStyle = PAL.kristal[2]; g.fillRect(x + s, y + 10, 1, 2);
      if (k.dur === 'titre') { const zy = (R.y + R.h - 2) * TS - (R.y * TS - ry); g.globalAlpha = 0.5; g.fillStyle = PAL.tehlike[1]; g.fillRect(x - 8, zy - 1, 16, 2); g.globalAlpha = 1; } }
  },
};

/* ---------------- Unutulanların Çukuru: otuz kişi (sağlamlaştırma 3e) ----------------
   Fener ilerledikçe otuz kişinin geride kalan eşyası ve adı görünür; odada müzik susar. Kemik ya da kan yok: eşyalar, adlar, bir sayı.
   Otuzu da görülünce kanıt (toplu_mezar) ve kısa bir sahne. Rasim, Nazlı ve Ömer'in adları da Defter'e geçer (Duman'ın "adlarını sordun mu?" çözümü). */
const MEZAR_OTUZ = [
  ['Rasim', 'söndürülmemiş lamba', 'bekci_rasim'], ['Nazlı', 'yağ defteri', 'bekci_nazli'], ['Ömer', 'çocuk eldiveni', 'bekci_omer'], ['Hatice', 'örgü şişleri'], ['Yusuf', 'kaval'],
  ['Zehra', 'bakır kova'], ['Kadir', 'fitil makası'], ['Sevim', 'kırık ayna'], ['İlyas', 'çakmak taşı'], ['Gönül', 'saç tokası'], ['Musa', 'ip yumağı'], ['Feride', 'mektup, açılmamış'],
  ['Cemal', 'pusula'], ['Halime', 'tahta kaşık'], ['Bekir', 'çekiç'], ['Saliha', 'şal'], ['Recep', 'dürbün camı'], ['Emine', 'yüksük'], ['Arif', 'harita parçası'], ['Naciye', 'tespih'],
  ['Hasan', 'kemer tokası, dört köşeli yıldız'], ['Dilber', 'beşik çıngırağı'], ['Selim', 'kalem'], ['Şükran', 'mendil'], ['İsmail', 'nöbet düdüğü'], ['Firuze', 'yağ şişesi, boş'],
  ['Kerem', 'kuşak'], ['Nermin', 'yüzük; Elif\'in ninesi'], ['Nuri', 'gözlük'], ['Ayten', 'tuz kesesi'],
];
const MagaraMezar = {
  yerler(R) {
    if (R._mezarYer) return R._mezarYer; const L = [];
    for (let i = 0; i < 26; i++) L.push({ x: 1.4 + i * 0.8, ty: 13 });
    for (let i = 0; i < 4; i++) L.push({ x: 5 + i * 0.9, ty: 9 });
    return (R._mezarYer = L.map((p, i) => ({ ...p, i, gx: (R.x + p.x) * TS + 8, gy: (R.y + p.ty + 1) * TS })));
  },
  adim(D) {
    const o = D.aktif; if (o.id !== 'magara_mezar') return;
    if (D.t % 50 === 0 && typeof Ses === 'object' && Ses.sus) Ses.sus(1.2);                    // müzik ve ortam susar
    const st = D.d.state; st.mezar = st.mezar || {};
    if (!D.fenerYanik) return;
    this.saat = (this.saat || 0) + 1; if (this.saat - (this.sonT || -99) < 16) return;                                                     // adlar tek tek belirir (acele edilmez)
    const p = D.p, m = Savas.oyuncuMerkez(D), fx = m.gx + p.face * 10;
    for (const y of this.yerler(o)) { if (st.mezar[y.i] != null) continue; const dx = y.gx - fx;
      if (Math.abs(dx) < 40 && dx * p.face > -14 && Math.abs(y.gy - (m.gy + 30)) < 70) {
        st.mezar[y.i] = D.t; this.sonT = this.saat; const K = MEZAR_OTUZ[y.i]; this.goster = { i: y.i, t: 200 };
        if (K[2] && !D.d.adlar.includes(K[2])) D.d.adlar.push(K[2]);
        if (typeof Ses === 'object') D.ses('secret', 0.35);
        const n = Object.keys(st.mezar).length;
        if (n === 1) Telsiz.soyle([['not', 'Fenerin ışığında kirecin altından bir eşya belirdi. Yanında, taşa kazınmış bir ad.']]);
        if (n === MEZAR_OTUZ.length) this.tamam(D);
        D.kaydet(); return; } }
  },
  tamam(D) {
    Anlati.olay('mezar_otuz'); if (!Anlati.h.kanit.toplu_mezar) { Anlati.h.kanit.toplu_mezar = true; Anlati.olay('kanit:toplu_mezar'); }
    D.soyle([['not', 'Otuz eşya, otuz ad. Bir lamba, bir defter, bir çocuk eldiveni. Hiçbiri silah değil.'], ['not', 'Kirecin kenarında bir askerin kazıdığı sayı: 30. Altında tek harf: D.'],
      ['goko', 'Otuz kişi. Bir gecede. Hepsinin adı burada; kimse sormamış.'], ['not', '*Kanıt: toplu mezar. Otuz adın hepsi Defter\'de.*']]);
  },
  sayi(D) { const st = D.d.state.mezar; return st ? Object.keys(st).length : 0; },
  ciz(D, g, R, rx, ry) {
    if (R.id !== 'magara_mezar') return; const st = D.d.state.mezar || {}, ox = R.x * TS - rx, oy = R.y * TS - ry;
    for (const y of this.yerler(R)) { const t0 = st[y.i]; if (t0 == null) continue; const x = Math.round(y.gx - ox), yy = Math.round(y.gy - oy), K = MEZAR_OTUZ[y.i], tip = y.i % 6;
      g.fillStyle = PAL.tas[1]; g.fillRect(x - 3, yy - 1, 7, 1);                                   // eşyanın durduğu taş
      g.fillStyle = tip === 0 ? PAL.kehribar[2] : tip === 1 ? PAL.kemik[0] : tip === 2 ? PAL.kabuk[3] : tip === 3 ? PAL.sis[4] : tip === 4 ? PAL.pas[2] : PAL.kristal[2];
      if (tip === 0) { g.fillRect(x - 1, yy - 5, 3, 4); g.fillRect(x, yy - 6, 1, 1); } else if (tip === 1) g.fillRect(x - 2, yy - 3, 5, 2); else if (tip === 2) { g.fillRect(x - 2, yy - 2, 4, 1); g.fillRect(x + 1, yy - 4, 1, 3); }
      else if (tip === 3) { g.fillRect(x - 2, yy - 2, 5, 1); g.fillRect(x - 1, yy - 3, 3, 1); } else if (tip === 4) { g.fillRect(x - 1, yy - 4, 3, 3); } else { g.fillRect(x, yy - 4, 1, 3); g.fillRect(x - 1, yy - 2, 3, 1); }
      const yas = D.t - t0, a = this.goster && this.goster.i === y.i ? 1 : Math.max(0.25, 1 - yas / 400);
      g.globalAlpha = a; text(g, K[0], x, yy - 9 - (y.i % 2) * 8, 7, PAL.kemik[0], 'center', 600); g.globalAlpha = 1; }
    if (this.goster && this.goster.t > 0 && D.aktif === R) { this.goster.t--; const K = MEZAR_OTUZ[this.goster.i]; g.globalAlpha = Math.min(1, this.goster.t / 40); text(g, `${K[0]} · ${K[1]}`, VW / 2, 74, 8, PAL.kehribar[4], 'center', 700); g.globalAlpha = 1; }
    if (D.aktif === R) text(g, `${this.sayi(D)} / ${MEZAR_OTUZ.length} ad`, VW / 2, 86, 7, PAL.sis[4], 'center', 600);
  },
};
