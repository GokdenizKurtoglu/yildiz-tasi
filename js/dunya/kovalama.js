'use strict';
/* Yıldız Taşı: Gece kovalamacası (Phase 5.3 > 5d; GDD > 8). Muhtar'dan parçayı aldıktan sonra açık havaya ilk çıkışta başlar: fırtınada, kıyı boyunca kamyonete.
   Fenerin huzmesi parçayı arar. Döngü okunur: karanlık (koş) → işaret (batıda ufuk ağarır, çan, siperlerin kenarı parlar, sayaç) → tarama (ışık soldan sağa geçer).
   Taramada siperde olmayan yakalanır: bir şey kaybeder (merhem, yağ şişesi, akçe ya da bir can; asla son canı değil) ve kaldığı yerden sürer.
   Feneri kim döndürüyor: Mete ihanet ettiyse Tarikat, etmediyse Gece (parçayı Saray'dan önce yakmak istiyor). Yardımlar: Mete'nin ipi (kaldıysa),
   Eftu'nun açtığı geçit (çıngırak görevi), Eşref'in huzmeyi bir kez kesmesi (fuar görevi). Sayılar FENER_AYAR.huzme. */
FENER_AYAR.huzme = { karanlik: 150, isaret: 78, tara: 84, yakala: 9, muaf: 170, genis: 78, yag: 12 };
{
  const W = 156, H = 16, G = Array.from({ length: H }, (_, y) => Array.from({ length: W }, () => y >= 13 ? '#' : '.'));
  const dol = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x] = c; };
  for (const [a, b] of [[24, 27], [47, 50], [80, 82], [99, 107], [128, 131]]) dol(a, 13, b, 14, '.');         // su çukurları
  dol(36, 11, 38, 12, '#'); dol(63, 11, 64, 12, '#'); dol(65, 9, 67, 12, '#'); dol(118, 11, 121, 12, '#');     // kayalar; 65-67 yıkık duvar (Eftu açar)
  dol(0, 0, 0, 12, '#'); dol(W - 1, 0, W - 1, 8, '#');
  ORMAN.odalar.fener_kovala = { ad: 'Fırtına Kıyısı', bolgeAdi: 'Fener Burnu', fener: true, gizli: true, x: 400, y: 110, w: W, h: H, karanlik: 0.62, malzeme: 'kiyi', sis: 0.3, ic: false, giris: [4, 12], su: [13.6, 13.6], firtina: 1,
    kimlik: { uzakF: 'kayalar' }, harita: G.map(r => r.join('')), notlar: {}, ilk: [],
    dekor: [['siper', 15, 12, 'tekne'], ['siper', 31, 12, 'kaya'], ['siper', 43, 12, 'tekne'], ['siper', 57, 12, 'duvar'], ['siper', 74, 12, 'kaya'], ['siper', 91, 12, 'tekne'], ['siper', 112, 12, 'duvar'], ['siper', 125, 12, 'kaya'], ['siper', 141, 12, 'tekne'], ['p3ip', 99, 12, 'olay:yardim_mete']],
    dusman: [['kabuklu', 53, 12], ['karga', 70, 6], ['bogulmus', 87, 12], ['karga', 116, 6], ['kabuklu', 136, 12]] };
}
const Kovala = {
  SIPER: 3,                                                               // siperin yarı genişliği (karo)
  suz(L) { return L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0])); },
  icinde(D) { return D.aktif.id === 'fener_kovala'; },
  tarikat() { return Anlati.oldu('fener_tarikatta'); },
  siperler(R) { return R.dekor.filter(e => e[0] === 'siper').map(e => ({ x0: (e[1] - this.SIPER) * TS, x1: (e[1] + this.SIPER + 1) * TS, tx: e[1], tur: e[3] })); },
  siperde(D) { const p = D.p, x = p.x + p.w / 2; return p.y + p.h > 8 * TS && this.siperler(D.aktif).some(s => x > s.x0 && x < s.x1); },
  faz() { const A = FENER_AYAR.huzme, t = this.t || 0; return t < A.karanlik ? ['karanlik', t, A.karanlik] : t < A.karanlik + A.isaret ? ['isaret', t - A.karanlik, A.isaret] : ['tara', t - A.karanlik - A.isaret, A.tara]; },
  /* huzmenin ekrandaki ortası (oyun pikseli) */
  huzmeX() { const [f, t, n] = this.faz(); return f === 'tara' ? -50 + (VW + 100) * t / n : null; },
  hazir(D) { return Anlati.oldu('muhtar_bitti') && !Anlati.oldu('kovalama_bitti') && D.aktif.fener && !D.aktif.ic && !D.aktif.gizli; },
  adim(D) {
    const p = D.p; if (D.kisa || p.kim !== 'goko') return;
    if (!this.icinde(D)) { if (this.hazir(D) && (p.onGround || p.suda) && !p.olu && !Sahne.aktif && !Secenek.aktif && !D.yazi) this.basla(D); return; }
    if (Sahne.aktif || Secenek.aktif || D.yazi || p.olu) { if (p.olu) this.isik = 0; return; }
    if (this.muaf > 0) this.muaf--;
    const A = FENER_AYAR.huzme; this.t = ((this.t || 0) + 1) % (A.karanlik + A.isaret + A.tara); const [f, t] = this.faz();
    if (f === 'isaret' && t === 0) { D.ses('can', 0.8); D.ses('uyari'); this.isik = 0; } if (f === 'tara' && t === 0) D.ses('dolum', 0.7);
    if (f === 'tara' && !(this.muaf > 0)) { const sx = p.x + p.w / 2 - D.cam.x; if (Math.abs(sx - this.huzmeX()) < A.genis / 2 && !this.siperde(D)) { if (++this.isik >= A.yakala) this.yakalandi(D); } }
    if (p.x > (D.aktif.w - 6) * TS) this.son(D);
  },
  basla(D) {
    const R = D.odalar.fener_kovala, ilk = !Anlati.oldu('kovalama_basladi'), T = this.tarikat(); D.p.vx = 0;
    const L = !ilk ? [['not', 'Huzme hâlâ kıyıda, seni arıyor.']] : T ? [['not', 'Işık döndü ve sende durdu. Otuz yıldır gemilere bakan ışık, ilk kez karaya bakıyor.'], ['nurana', 'Göko. Korkma, oğlum. Işık seni sadece bulmak istiyor.'], ['not', 'Sesi fenerden geliyor; denizin üstünden, her yerden. Arkasında kırk kişi mırıldanıyor.']]
      : [['not', 'Işık döndü ve sende durdu. Göğsündeki parça ısındı.'], ['gece', 'Onu bırak, Göko. Taşın önüne koy, uzaklaş. Bu ışık onu yakar.'], ['goko', 'Beni de yakar.'], ['gece', 'Hesapladım. Kaçarsan yakmaz. O yüzden kaç; ama onu bırak.'], ['goko', 'Yine hesap.']];
    if (ilk) L.push(...this.suz([['esref', 'Karanlıkta koş. Ufuk ağarınca bir şeyin arkasına gir. Huzme soldan sağa geçiyor.'], ...(Anlati.oldu('yardim_esref_kovala') ? [['esref', 'Merceğin zayıf yerini biliyorum. Bir kez keserim. Bir kez, Göko.']] : []), ...(Anlati.oldu('yardim_eftu_kovala') ? [['eftu', 'Yıkık duvarda bir geçit açtım. Durma orada.']] : []), ...(Anlati.oldu('yardim_mete') ? [['mete', 'İpi gerdim, büyük yarığın üstüne. Tutar, kanka. Denedim.']] : [])]));
    Sahne.baslat([{ soyle: L }], D2 => { Anlati.olay('kovalama_basladi'); this.kur(D2, R); D2.solma = 40; D2.yerlestir(R, 4 * TS, 13 * TS - 30); D2.odayaGir(R); if (typeof Ses === 'object' && Ses.tema) Ses.tema('duman'); });
  },
  /* yardımlar zemini değiştirir */
  kur(D, R) {
    this.t = 0; this.isik = 0; this.muaf = 60; this.kez = 0;
    if (Anlati.oldu('yardim_eftu_kovala')) for (let y = 9; y <= 12; y++) for (let x = 63; x <= 67; x++) R.grid[y][x] = '.';
    if (Anlati.oldu('yardim_mete')) for (let x = 99; x <= 107; x++) R.grid[13][x] = '=';
    R.tuval = null;
  },
  yakalandi(D) {
    this.isik = 0; const h = Anlati.h, p = D.p, o = D.aktif, A = FENER_AYAR.huzme; this.muaf = A.muaf;
    if (Anlati.oldu('yardim_esref_kovala') && !Anlati.oldu('esref_huzme')) { Anlati.olay('esref_huzme'); this.t = 0; D.ses('sondur'); Telsiz.soyle([['esref', 'Kestim! Mercek döndü. Koş, bir daha yapamam.']]); return; }
    this.kez = (this.kez || 0) + 1; Anlati.olay('huzme_yakaladi'); D.ses('oyuncu_hasar'); D.sarsinti = 8; D.patla(o.x * TS + p.x + 5, o.y * TS + p.y + 12, 16, [PAL.tuz[1], PAL.kehribar[4]], 1.8);
    let ne; if (D.merhem > 0) { D.merhem--; ne = 'Bir merhem buhar oldu.'; } else if (h.yagSise > 0) { h.yagSise--; ne = 'Bir yağ şişesi çatladı.'; } else if (h.akce >= 5) { h.akce -= 5; ne = 'Beş akçe eriyip aktı.'; } else if (p.can > 1) { p.can--; ne = 'Işık canını yaktı.'; } else ne = 'Işık üstünden geçti. Alacak bir şey bulamadı.';
    D.d.yag = Math.max(0, D.d.yag - A.yag); if (D.ipucu) D.ipucu('Huzme seni buldu. ' + ne);
    this.sonKayip = ne;
  },
  /* kıyının sonu: ışık durur */
  son(D) {
    Anlati.olay('kovalama_bitti'); const o = D.aktif, gy = 13 * TS - 30 + o.y * TS, T = this.tarikat(), temiz = !this.kez, cok = this.kez >= 3; D.p.vx = 0; if (typeof Ses === 'object' && Ses.tema) Ses.tema(null);
    const bitir = D2 => { const R = D2.odalar.fener_yol; Sahne.aktorler = []; D2.solma = 40; D2.yerlestir(R, 36 * TS, 13 * TS - 30); D2.odayaGir(R); Anlati.h.kanit.gece_hesap = true; Anlati.olay('perde3_donus'); D2.kaydet(); };
    if (T) return Sahne.baslat([{ soyle: this.suz([['not', 'Kıyının sonunda huzme sana yetişti. Durdu. Gözünü kapattın.'], ['not', 'Bir şey olmadı. Işık yavaşça denize döndü, orada kaldı.'], ['esref', 'Biri merceği elle çevirdi. İçeriden biri.'], ['not', 'Telsizin dördüncü kanalında bir tık. Sonra yine ilahi.'], ['goko', '...Sağ ol, kanka.'],
      ['mert', 'Pelerinli adam bana bir defter verdi. Alıp götürmelerinden önce. "Doğan\'ın oğluna" dedi. Okumadım.'], ['not', '*Gece\'nin hesap defteri.* Kaç kişinin yutulacağını hesapladığı sayfa yırtılmış. Yerine adlar yazılmış; her biri başka bir gece, başka bir kalemle.']]) }], bitir);
    Sahne.baslat([{ aktor: { kim: 'gece', gx: (o.x + o.w - 3) * TS, gy, face: -1 } }, { bekle: 30 },
      { soyle: [['not', 'Kıyının sonunda Gece duruyor. Yukarıda fener kendi kendine dönüyor; ışığı artık kimseyi aramıyor.'], ['gece', temiz ? 'Bir kez bile yakalanmadın. Doğan bile üç kez yakalanırdı.' : cok ? 'Her seferinde kalktın. Işık bir şeyini aldı, yine kalktın.' : 'Yakalandın, durmadın.'],
        ['gece', 'Bir gün o parçayı sen de fenere tutacaksın. Ya da Kont\'un masasına koyacaksın. Üçüncü bir yol bulamadım ben.'], ['goko', 'Orada ben değil Ömer olsaydı yine ışığı tutar mıydın?'], ['gece', '...Tuttum. Bir kez. Yanında değildim.'],
        ['not', Anlati.kosul('secim:omer_lamba=gece') ? 'Elinde Ömer\'in lambası var. Yanıyor.' : 'Ellerine baktı. Otuz yılın kurumu, tırnaklarının altında.'], ['gece', 'Hesap defterim. Kulübedeki değil, bu. İçinde hepsi var. Kaç kişi yutulacağını hesapladığım sayfa da. Onu yırtmadım. Okusunlar.'], ['gece', 'Ben gidiyorum. Kaçıyorum. Adını doğru koyalım.']] },
      { yuru: 'gece', gx: 'sag', hiz: 1.4, sil: true, bekle: false }, { bekle: 70 }, { soyle: [['not', '*Gece\'nin hesap defteri.* Son sayfada tek satır, mürekkebi yaş: "Taşı kırmak ışığı geri getirmez. Yusuf."']] }, { fn: () => { Anlati.olay('gece_gitti'); } }], bitir, ['gece']);
  },
  /* ---------------- çizim ---------------- */
  /* siper: karanlık, büyük gövde (oyuncunun arkasında); işarette kenarı parlar */
  siperCiz(D, g, x, y, tur) {
    const [f, t] = this.faz(), par = f !== 'karanlik' && this.icinde(D), w = (this.SIPER * 2 + 1) * TS, X = x - this.SIPER * TS, A = PAL.gece, K = PAL.kabuk, kenar = par ? PAL.tuz[f === 'isaret' && (t >> 3) % 2 ? 1 : 0] : PAL.arduvaz[2];
    const profil = i => { const u = i / w; return tur === 'tekne' ? Math.round(44 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** 0.55) : tur === 'kaya' ? Math.round(30 + 22 * Math.sin(u * 3.14) + 5 * Math.sin(u * 17) - (u < 0.06 || u > 0.94 ? 20 : 0)) : 50 + (Math.floor(i / 9) % 2) * 5 - (u > 0.7 ? Math.round((u - 0.7) * 60) : 0); };
    for (let i = 0; i < w; i++) { const h = Math.max(4, profil(i)); g.fillStyle = tur === 'tekne' ? K[1] : A[1]; g.fillRect(X + i, y - h, 1, h); g.fillStyle = kenar; g.fillRect(X + i, y - h, 1, par ? 2 : 1); if (tur === 'tekne') { g.fillStyle = K[0]; for (let q = 10; q < h; q += 9) g.fillRect(X + i, y - q, 1, 1); } }
    if (tur === 'tekne') { g.fillStyle = K[2]; g.fillRect(X + 4, y - 3, w - 8, 3); for (let i = 14; i < w - 8; i += 22) { g.fillStyle = K[0]; g.fillRect(X + i, y - 26, 2, 26); } }
    else if (tur === 'duvar') { g.fillStyle = A[0]; for (let r = 0; r < 5; r++) for (let i = (r % 2) * 7 + 3; i < w - 6; i += 14) g.fillRect(X + i, y - 8 - r * 9, 10, 1); g.fillRect(X + 44, y - 34, 12, 14); }
    else { g.fillStyle = A[2]; for (let i = 0; i < 26; i++) g.fillRect(X + 6 + (i * 37) % (w - 14), y - 4 - (i * 13) % 34, 3, 1); }
    return true;
  },
  dekorCiz(D, g, tip, x, y, a) {
    if (tip === 'siper') return this.siperCiz(D, g, x, y, a);
    if (tip === 'p3ip') { if (Anlati.kosul(a)) { g.fillStyle = PAL.kabuk[3]; for (let i = 0; i < 9 * TS; i++) g.fillRect(x + i, y - 16 + Math.round(6 * Math.sin(i / (9 * TS) * 3.14)), 1, 1); g.fillStyle = PAL.kabuk[1]; g.fillRect(x - 3, y - 24, 3, 24); g.fillRect(x + 9 * TS, y - 24, 3, 24); } return true; }
    return false;
  },
  /* huzme: karanlıktan sonra çizilir (HUD katmanı; ölçek 2) */
  hud(c, D) {
    if (!this.icinde(D)) return; const [f, t, n] = this.faz(), A = FENER_AYAR.huzme, Y = VH * 2, X = VW * 2;
    if (Sahne.aktif) return;
    if (f === 'isaret') { const k = t / n; for (let i = 0; i < 24; i++) { c.globalAlpha = 0.012 + 0.022 * k; c.fillStyle = PAL.tuz[1]; c.fillRect(0, 0, Math.round((24 - i) * 6 * (0.4 + k)), Y); } c.globalAlpha = 1; }
    if (f === 'tara') { const hx = this.huzmeX() * 2, S = this.siperler(D.aktif), ox = -D.cam.x, zy = (13 * TS - D.cam.y) * 2;
      for (const [w, al] of [[A.genis * 2 + 50, 0.1], [A.genis * 2, 0.22], [A.genis, 0.2]]) { c.fillStyle = PAL.tuz[1]; for (let x = Math.max(0, Math.round(hx - w / 2)); x < Math.min(X, hx + w / 2); x += 4) { const s = S.find(q => (ox + q.x0) * 2 <= x && (ox + q.x1) * 2 > x); c.globalAlpha = al; c.fillRect(x, 0, 4, s ? Math.max(0, zy - 84) : zy + 8); } }        // siperin içine ışık girmez
      c.globalAlpha = 1; }
    const met = f === 'karanlik' ? `karanlık · ${Math.ceil((A.karanlik + A.isaret - t) / 60)} sn` : f === 'isaret' ? 'ışık geliyor: sipere gir' : this.siperde(D) ? 'siperdesin' : 'ışık!'; text(c, met, 320, 44, 12, f === 'karanlik' ? PAL.sis[4] : f === 'tara' && !this.siperde(D) ? PAL.tehlike[2] : PAL.tuz[1], 'center');
  },
};
