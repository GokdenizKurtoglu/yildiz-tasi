// Boss ve mini boss botları (sağlamlaştırma 2e). Yayına girmez. Sahte kayıt deposu; gerçek localStorage'a dokunmaz.
// İki oyuncu tipi gerçek girdiyle (Dunya.adim'a verilen tuş durumu) oynar:
//   ezberci: hiç kaçmaz, düşmana yürür, sürekli X'e basar.
//   dikkatli: uyarıyı (kenar ışığı/parıltı: Dusman.uyariKalan) görünce son karelerde kaçar (C, içinden geçerek) ya da karşılar (V); kaçışı hazır
//             değilse geri çekilir; yerden gelen dalgayı zıplar, işaretli düşüş yerlerinden çekilir; düşman açıkken (sendeler, toparlanır,
//             karşılanmış, fark etmemiş) ve insan tepki süresi (12 kare) geçince vurur; uzun süre saldırmayanı bir kez dürter.
//             İnsan zamanlaması: her uyarıda kaçış anı -4..+5 kare sapar (yaklaşık onda bir geç kalır); dövüş odasından çıkmaz; canı 2'ye inince güvenli anda merhem sürer.
// Ölçüt (talimat 2.7): ezberci hiçbir boss'u ve mini boss'u yenemez; dikkatli yener ama can kaybeder; dikkatliyle mini boss 25-60 sn, boss 75-180 sn.
window.BossBot = {
  TEPKI: 12,                                                       // dikkatli oyuncunun açığı görüp vurmaya başlama süresi (kare; ~200 ms)
  BOS: { sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: false, yukari: false, yukariBasili: false, vur: false, vurBasili: false,
    kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false },
  zemin(o, tx) { for (let ty = 1; ty < o.h; ty++) if (o.tile(tx, ty) === '#' && o.tile(tx, ty - 1) !== '#') return ty; return o.h; },
  /* dövüş kurulumları: { B, kazandi(), oda } */
  KUR: {
    ayi() { const o = Dunya.testBaslat('ayi_ini', { sifirla: true });
      const B = new SisliAyi('ayi', o.id, 9, 14, 'bot_ayi'); B.fark = 2; B.durumAyarla('kovala'); Dunya.varliklar.push(B);
      Arena.aktif = { id: o.id, dalga: 2, bekle: 0, ids: [B.id] }; o.tuval = null;                     // Ayı İni'nin geçidi kapalı (üçüncü dalga)
      BossBot.oyuncuKoy(o, 4); return { B, kazandi: () => !B.canli || ['sersem', 'teslim'].includes(B.durum) }; },
    kenan() { const o = Dunya.testBaslat('magara_ocak', { sifirla: true, dusman: true }); const B = Dunya.varliklar.find(v => v.tur === 'kenan');
      Dunya.varliklar = Dunya.varliklar.filter(v => !(v instanceof Dusman) || v === B); B.fark = 2; B.durumAyarla('kovala');
      BossBot.oyuncuKoy(o, Math.max(3, Math.round(B.x / TS) - 9)); return { B, kazandi: () => !B.canli || ['sersem', 'teslim'].includes(B.durum) }; },
    kerim() { const o = Dunya.testBaslat('magara_sumuk', { sifirla: true, dusman: true }); const B = Dunya.varliklar.find(v => v.tur === 'kerim');
      Dunya.varliklar = Dunya.varliklar.filter(v => !(v instanceof Dusman) || v === B); B.fark = 2; B.tanitti = true; B.durumAyarla('kovala');
      BossBot.oyuncuKoy(o, Math.max(3, Math.round(B.x / TS) - 9)); return { B, kazandi: () => !B.canli || B.durum === 'teslim' }; },
    yengec() { const o = Dunya.testBaslat('fener_magara', { sifirla: true, dusman: true }); Anlati.olay('perde3_basladi'); const B = Dunya.varliklar.find(v => v.tur === 'yengec');
      Dunya.varliklar = Dunya.varliklar.filter(v => !(v instanceof Dusman) || v === B); B.fark = 2; B.durumAyarla('kovala'); BossBot.oyuncuKoy(o, 7); Dunya.p.y = 13 * TS - 30; return { B, kazandi: () => !B.canli }; },
    ninni() { const o = Dunya.testBaslat('ninni_yuva', { sifirla: true, dusman: true }); const B = Dunya.varliklar.find(v => v instanceof NinniBoss);
      Dunya.varliklar = Dunya.varliklar.filter(v => !(v instanceof Dusman) || v === B); BossBot.oyuncuKoy(o, Math.max(3, Math.round(B.x / TS) - 10)); B.savasBaslat(Dunya);
      return { B, kazandi: () => ['yikildi', 'olu', 'cozuldu'].includes(B.durum) }; },
    muhtar() { const o = Dunya.testBaslat('batik_muhtar', { sifirla: true }); Anlati.olay('perde3_basladi'); MuhtarSon.odayaGir(Dunya, o); MuhtarSon.sahneBekle = false; const B = MuhtarSon.B;
      BossBot.oyuncuKoy(o, 33); Dunya.p.y = 13 * TS - 30; Dunya.p.face = -1; MuhtarSon.basla(Dunya, B, 'sus'); return { B, kazandi: () => ['yikildi', 'karar'].includes(B.durum) || !B.canli }; },
    duman() { const o = Dunya.testBaslat('magara_duman', { sifirla: true }); Anlati.olay('duman_tanisti'); const B = DumanSon.bossKur(Dunya, o);
      BossBot.oyuncuKoy(o, 7); DumanSon.basla(Dunya, B); return { B, kazandi: () => ['yikildi', 'karar'].includes(B.durum) || !B.canli }; },
  },
  oyuncuKoy(o, tx) { Dunya.yerlestir(o, tx * TS + 3, this.zemin(o, tx) * TS - 30); Object.assign(Dunya.p, { vx: 0, vy: 0, face: 1 }); Sahne.sifirla(); Secenek.sifirla(); Dunya.yazi = null; Dunya.kuyruk = []; },
  /* düşmanın "açık" olduğu an: vurmak için güvenli pencere */
  acik(e) { if (!e || !e.canli) return false; if (typeof e.acikMi === 'function') return e.acikMi(); return ACIK_DURUM.has(e.durum) || e.durum === 'toparlan' || e.karsiT > 0; },
  tehlikeR(e) { return typeof e.tehlikeR === 'function' ? e.tehlikeR() : (e.T.saldiri && e.T.saldiri.menzil ? e.T.saldiri.menzil + 26 : 70); },
  /* bir karelik girdi */
  girdi(tip, B, t, hafiza) {
    const D = Dunya, p = D.p, o = Savas.oyuncuMerkez(D), G = { ...this.BOS };
    const uzak = e => { const m = e.merkez(); return { dx: m.gx - o.gx, dy: m.gy - (o.gy + 15), d: Math.hypot(m.gx - o.gx, m.gy - (o.gy + 15)) }; };
    const dusmanlar = D.varliklar.filter(v => v instanceof Dusman && v.canli && uzak(v).d < 400);
    const oda = this.oda || D.aktif, sn = B.sinir ? B.sinir() : null, sol = sn ? (oda.x + sn[0]) * TS + 14 : oda.x * TS + 26, sag = sn ? (oda.x + sn[1] + 1) * TS - 14 : (oda.x + oda.w) * TS - 26;   // dövüş odasından çıkma (komşu odaların düşmanları uyanır)
    const yonel = dx => { if (dx > 0 && o.gx < sag) G.sag = true; else if (dx < 0 && o.gx > sol) G.sol = true; };
    const askerler = dusmanlar.filter(e => e !== B), hedef = askerler.length ? askerler.reduce((a, e) => uzak(e).d < uzak(a).d ? e : a) : B;
    if (!hedef) return G;
    const H = uzak(hedef);
    if (tip === 'ezberci') {                                    // yürü, bas, hiç kaçma
      if (p.durum === 'tutun') { G.asagi = true; return G; }
      if (Math.abs(H.dx) > 22) yonel(H.dx); else if (Math.sign(H.dx) !== p.face) yonel(H.dx);
      G.vur = (t + (hafiza.faz || 0)) % (hafiza.ritim || 4) === 0; return G;
    }
    if (p.durum === 'tutun' && sn) { G.yukari = G.yukariBasili = true; return G; }
    if (sn && p.suda || sn && (o.gx < sol - 16 || o.gx > sag + 16)) { if (o.gx < (sol + sag) / 2) G.sag = true; else G.sol = true; G.ziplaBasili = true; G.zipla = p.suda ? t % 14 === 0 : p.vy > 0 && t % 3 === 0; return G; }      // döşemenin dışında, suda: yüz, zıpla, çık
    if (p.durum === 'tutun') { G.asagi = true; return G; }      // kenara tutunduysa bırak (dövüşte duvar kenarında takılma)
    // dikkatli: önce tehlike
    if (hafiza.kacti > 0) hafiza.kacti--; if (hafiza.kars > 0) hafiza.kars--;
    for (const e of dusmanlar) {                                // koşarak gelen saldırı (hücum, atılım): yaklaşınca içinden geçerek kaç
      if (!['hucum', 'atilim', 'bash', 'hamle'].includes(e.durum)) continue; const U = uzak(e);
      if (U.d < 32 && Math.sign(e.vx) === Math.sign(-U.dx) && !hafiza.kacti && (p.kacBekle || 0) <= 0) { hafiza.kacti = 6; G.kac = true; yonel(U.dx); return G; }
    }
    for (const e of dusmanlar) {
      const k = e.uyariKalan ? e.uyariKalan() : -1; if (k < 0) continue;
      const U = uzak(e), R = this.tehlikeR(e), ic = e.kacisYonu && e.kacisYonu() > 0;
      if (U.d > R || ic) continue;
      const kb = p.kacBekle || 0;
      if (kb > Math.max(0, k - 3) || p.durum === 'kac') {     // kaçış yetişmeyecek: hemen geri çekil, son anda yüzü dönükse karşıla
        if (k <= 2 && Math.sign(U.dx) === p.face && !Savas.karsBekle && !hafiza.kars && e.karsilanir !== false) { hafiza.kars = 30; G.karsila = true; return G; }
        yonel(-U.dx); return G; }
      if (hafiza.uyariE !== e || hafiza.uyariD !== e.durum) { hafiza.uyariE = e; hafiza.uyariD = e.durum; hafiza.r = ((hafiza.r || 7) * 1103515245 + 12345) & 0x7fffffff; hafiza.sapma = (hafiza.r >> 8) % 9 - 4; }   // insan zamanlaması: her uyarıda -4..+4 kare sapma (-4: geç kalır, ~%11)
      const an = 3 + (hafiza.sapma || 0);
      if (k <= an && !hafiza.kacti && kb <= 0) {  // son karelerde: karşıla (yüzü dönükse, yarı yarıya) ya da içinden geçerek kaç (kıl payı)
        const zar = (hafiza.r = ((hafiza.r || 7) * 1103515245 + 12345) & 0x7fffffff) % 100;
        if (e.karsilanir !== false && Math.sign(U.dx) === p.face && zar < 50 && !Savas.karsBekle && !hafiza.kars) { hafiza.kars = 30; G.karsila = true; return G; }
        hafiza.kacti = 6; G.kac = true; yonel(U.d < 28 ? (U.dx || p.face) : -U.dx); return G; }   // yakınsa içinden geçer (kıl payı), uzaksa menzilden çıkar
      if (k <= 2) { yonel(-U.dx); return G; }                    // kaçış hazır değil: geri çekil
      if (k > 2) { if (U.d < 30) yonel(-U.dx); return G; }      // uyarı erken: çok yakınsa biraz aç, sonra bekle
    }
    // dikkatli oyuncu canı azalınca, yakında tehlike yokken merhem sürer (↓ basılı, dururken)
    const guvenli = dusmanlar.every(e => uzak(e).d > 110 || (e.durum === 'sendele' && e.dt < 15) || (e.durum === 'dolan' && uzak(e).d > 70) || e.durum === 'saplandi' || e.durum === 'inis' && e.dt < 6 ||
      uzak(e).d > 64 && (e.uyariKalan ? e.uyariKalan() < 0 : true) && ['yuz', 'kovala', 'toparlan', 'dolan'].includes(e.durum) && (!e.tehlikeler || !e.tehlikeler(D).length));
    if ((hafiza.merhem || p.can <= 3) && D.merhem > 0 && p.onGround && guvenli && p.can < (p.canMax || 6)) { hafiza.merhem = true; G.asagi = true; return G; }   // güvenli anda merhem sür (40 kare)
    hafiza.merhem = false;
    // yerden gelen dalgalar, düşen beşikler, işaretli yerler (Ninni Ana); boss'un tehlike listesi
    const T = typeof B.tehlikeler === 'function' ? B.tehlikeler(Dunya) : [];
    for (const z of T) {
      const pk = { x0: o.gx - 6, x1: o.gx + 6 };
      if (z.tur === 'zipla' && z.kalan <= 3 + ((hafiza.r >> 4) % 4) && p.onGround) { G.zipla = G.ziplaBasili = true; return G; }
      if (z.tur === 'dalga' && Math.abs(z.x - o.gx) < 34 && Math.sign(z.vx) === Math.sign(o.gx - z.x) && p.onGround) { G.zipla = G.ziplaBasili = true; return G; }
      if (z.tur === 'alan' && pk.x1 > z.x0 - 8 && pk.x0 < z.x1 + 8) {
        if (z.kalan != null && z.kalan <= 4 && !hafiza.kacti && (p.kacBekle || 0) <= 0) { hafiza.kacti = 6; G.kac = true; yonel(o.gx < (z.x0 + z.x1) / 2 ? -1 : 1); return G; }   // inişte kaçışın dokunulmaz kareleri
        yonel(o.gx < (z.x0 + z.x1) / 2 ? -1 : 1); return G; }
    }
    if (H.dy > 26 && Math.abs(H.dx) < 60 && p.onGround) {       // hedef aşağıda (çıkıntıdayız): in
      if (t % 30 < 2) { G.asagi = true; G.zipla = G.ziplaBasili = true; return G; }
      yonel((oda.x + oda.w / 2) * TS - o.gx); return G; }
    hafiza.acikT = this.acik(hedef) ? (hafiza.acikT || 0) + 1 : 0;
    if (!this.acik(hedef) || hafiza.acikT < this.TEPKI) {   // açık değil (ya da açığı yeni gördü: insan tepki süresi): yanaş, bekle
      const ad = Math.abs(H.dx);
      if (hedef.uyariKalan && hedef.uyariKalan() >= 0 || ['saldiri', 'saldiri2', 'hucum', 'atilim', 'kukreme'].includes(hedef.durum)) hafiza.sakin = t;
      if (ad > 40) yonel(H.dx); else if (ad < 22) yonel(-H.dx || ((oda.x + oda.w / 2) * TS - o.gx)); else if (Math.sign(H.dx) !== p.face) yonel(H.dx);
      if (ad <= 36 && t - (hafiza.sakin || 0) > 240 && t % 20 === 0) G.vur = true;     // uzun süre saldırmıyorsa bir dürt (kışkırt)
      return G;
    }
    // açık: dibine gir, vur (ama yakında bir vuruş 16 kareden az kaldıysa saldırıya başlama: kaçışı saldırıya çevirir)
    if (dusmanlar.some(e => { const k = e.uyariKalan ? e.uyariKalan() : -1; return k >= 0 && k < 16 && uzak(e).d < this.tehlikeR(e) + 20; })) { if (Math.sign(H.dx) !== p.face) yonel(H.dx); return G; }
    if (Math.abs(H.dx) > 26) yonel(H.dx); else if (Math.sign(H.dx) !== p.face) yonel(H.dx);
    G.vur = t % 4 === 0; return G;
  },
  /* bir dövüş: { kazandi, sure (sn), canKaybi, oldu, son } */
  kos(ad, tip, opt = {}) {
    const asilStore = Kayit.store, asilSave = Game.save, m = new Map();
    Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
    try {
      let tohum = (opt.tohum || 1) * 2654435761 >>> 0; const asilRnd = Math.random; Math.random = () => ((tohum = (tohum * 1664525 + 1013904223) >>> 0) / 4294967296); this.asilRnd = asilRnd;
      Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur();
      const K = this.KUR[ad](); const D = Dunya; this.oda = D.aktif;
      if (opt.silah) { D.d.silahlar = [...new Set([...D.d.silahlar, opt.silah])]; D.d.silah = opt.silah; Savas.cifteFisek = SILAH[opt.silah].fisek || 0; }
      const p = D.p, can0 = p.can, sinir = (opt.sn || 300) * 60, th = opt.tohum || 1, hafiza = { r: (7 + th * 7919) & 0x7fffffff, ritim: 3 + th % 4, faz: th % 3 };   // tohum: zamanlama sapması, basış ritmi (3-6 kare) ve başlangıç yeri değişir
      p.x += (th * 13) % 40 - 16;
      let t = 0, kazandi = false, oldu = false, enAz = can0;
      for (; t < sinir; t++) {
        if (D.yazi) { if (t % 6 === 0) D.sonrakiYazi(); D.adim({ ...this.BOS }); continue; }
        if (Secenek.aktif) break;
        const G = this.girdi(tip, K.B, t, hafiza), bc = K.B.can, bd = K.B.durum + (K.B.karsiT > 0 ? '+k' : ''); D.adim(G);
        if (opt.stat && K.B.can < bc) opt.stat[bd] = Math.round(((opt.stat[bd] || 0) + bc - K.B.can) * 10) / 10;
        if (opt.kare && t >= opt.kare[0] && t <= opt.kare[1]) opt.kareL.push(t + ':' + K.B.durum + '/' + K.B.dt + ' p:' + p.durum + ' kT' + p.kacT + ' tmp' + p.saldirTampon + ' s:' + (Savas.s ? Savas.s.ad + Savas.s.t : '-') + ' dz' + p.dokunulmaz + ' can' + p.can + ' G:' + Object.keys(G).filter(k => G[k]).join(''));
        if (opt.iz) { const B = K.B, s = B.durum + ' ' + Math.round(B.can * 10) / 10 + ' p' + p.can; if (s !== opt.iz.son) { opt.iz.son = s; opt.iz.L.push(t + ':' + s + ' d' + Math.round(B.merkez().gx - Savas.oyuncuMerkez(D).gx) + ',' + Math.round(B.merkez().gy - Savas.oyuncuMerkez(D).gy - 15) + ' ' + p.durum + (p.onGround ? '' : '^') + ' ' + Object.keys(G).filter(k => G[k]).join('')); if (opt.iz.L.length > 400) opt.iz.L.shift(); } }
        if (opt.vurul && p.can < enAz) opt.vurul.push(t + ':' + K.B.durum + '/' + K.B.dt + ' d' + Math.round(K.B.merkez().gx - Savas.oyuncuMerkez(D).gx) + ' ' + p.durum + ' kb' + (p.kacBekle || 0));
        enAz = Math.min(enAz, p.can);
        if (p.olu || p.can <= 0) { oldu = true; break; }
        if (K.kazandi()) { kazandi = true; break; }
      }
      return { kazandi, oldu, sure: Math.round(t / 6) / 10, canKaybi: can0 - enAz, son: K.B.durum, bossCan: Math.round(K.B.can * 10) / 10 + '/' + K.B.T.can };
    } catch (x) { return { hata: x.message + ' ' + (x.stack || '').split('\n')[1] }; }
    finally { if (this.asilRnd) Math.random = this.asilRnd; Kayit.store = asilStore; Game.save = asilSave; Sahne.sifirla(); Secenek.sifirla(); if (typeof Arena === 'object') Arena.aktif = null; Dunya.yazi = null; Dunya.kuyruk = []; }
  },
};
/* sıradan düşman: düz bir odada tek düşman, ezberci oyuncu (sıradan düşmana karşı doğal oyun): öldürme süresi ve can kaybı */
BossBot.normal = function (tur, silah, grup) {
  const asilStore = Kayit.store, asilSave = Game.save, m = new Map();
  Kayit.store = { get: k => m.has(k) ? m.get(k) : null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  try {
    Game.save = Kayit.temiz(); Game.instant = true; Game.trans = null; Dunya.kur();
    const o = Dunya.testBaslat('mete_degirmen', { sifirla: true }), D = Dunya; this.oda = o;
    D.d.silahlar = [...new Set([...D.d.silahlar, silah])]; D.d.silah = silah; Savas.cifteFisek = SILAH[silah].fisek || 0;
    let tx0 = 6; for (let tx = 4; tx < o.w - 20; tx++) { let ok = true; const z = this.zemin(o, tx); for (let k = 0; k < 14; k++) if (this.zemin(o, tx + k) !== z) ok = false; if (ok) { tx0 = tx; break; } }
    this.oyuncuKoy(o, tx0); const C = (typeof DUSMAN_SINIF === 'object' && DUSMAN_SINIF[tur]) || Dusman, z = this.zemin(o, tx0 + 7);
    const e = new C(tur, o.id, tx0 + 7, z - 1, 'tablo_' + tur); e.fark = 2; if (e.durum === 'devriye' || e.durum === 'gizli') e.durumAyarla('kovala'); if (e.T.tavan) e.durumAyarla('kovala'); D.varliklar.push(e);
    // grup: [[tür, oyuncuya göre karo], ...] ek düşmanlar (iki yandan kuşatma, sürü)
    const ekL = (grup || []).map(([t, d], i) => { const C2 = DUSMAN_SINIF[t] || Dusman, tx = Math.max(1, tx0 + d), q = new C2(t, o.id, tx, this.zemin(o, tx) - 1, 'tablo_ek' + i); q.fark = 2; if (['devriye', 'gizli', 'tunek'].includes(q.durum)) q.durumAyarla(q.T.ucan ? 'uc' : 'kovala'); D.varliklar.push(q); return q; }), bitti = q => !q.canli || ['sersem', 'teslim', 'kac'].includes(q.durum);
    const p = D.p, can0 = p.can, h = {}; let t = 0;
    for (; t < 60 * 60; t++) { if (D.yazi) { D.sonrakiYazi(); D.adim({ ...this.BOS }); continue; } if (Secenek.aktif) break; D.adim(this.girdi('ezberci', e, t, h));
      if (p.olu || p.can <= 0 || bitti(e) && ekL.every(bitti)) break; }
    return { sure: Math.round(t / 6) / 10, can: can0 - Math.max(0, p.can), olu: p.olu || p.can <= 0, bitti: bitti(e) && ekL.every(bitti) };
  } catch (x) { return { hata: x.message }; }
  finally { Kayit.store = asilStore; Game.save = asilSave; Sahne.sifirla(); Secenek.sifirla(); Dunya.yazi = null; Dunya.kuyruk = []; }
};
/* silah × düşman tablosu (bilgi): sıradan düşmanlar ezberciyle, mini boss ve boss'lar dikkatli botla; her silahın en iyi ve en kötü olduğu düşman */
window.silahTablosu = function () {
  const S = Silah.SIRA, N = ['oduncu', 'pusucu', 'muhafiz', 'tilki', 'orumcek', 'mantar', 'madenci', 'sarkit', 'kemirgen', 'sumuklu', 'yarasa', 'bogulmus', 'karga', 'kabuklu', 'pervane'], B = ['ayi', 'kenan', 'kerim', 'yengec', 'ninni', 'duman', 'muhtar'], T = {};
  for (const n of N) T[n] = Object.fromEntries(S.map(w => [w, BossBot.normal(n, w)]));
  for (const b of B) T[b] = Object.fromEntries(S.map(w => [w, BossBot.kos(b, 'dikkatli', { silah: w })]));
  return T;
};
/* Ölçüt (S-26): her boss × her ana silah × 6 farklı dövüş (tohum: zamanlama sapması, basış ritmi, başlangıç yeri).
     ezberci hiçbirinde kazanamaz (ne yener ne de sonsuza dek ayakta kalır: 300 sn dolması da kalma sayılır) · dikkatli her silahla dövüşlerin en az 2/3'ünü kazanır
     palayla ortanca süre mini boss 25-60, boss 75-180 sn; öbür silahlarda pay var (×0,55 .. ×1,6) */
BossBot.MINI = ['ayi', 'kenan', 'kerim', 'yengec']; BossBot.BOSS = ['ninni', 'duman', 'muhtar']; BossBot.TOHUM = [1, 2, 3, 4, 5, 6];
window.bossBotTests = function () {
  const R = {}, tablo = {}, orta = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
  for (const ad of [...BossBot.MINI, ...BossBot.BOSS]) {
    const mini = BossBot.MINI.includes(ad), [a, b] = mini ? [25, 60] : [75, 180]; tablo[ad] = {};
    for (const w of Silah.SIRA) {
      const ez = BossBot.TOHUM.map(tohum => BossBot.kos(ad, 'ezberci', { silah: w, tohum })), di = BossBot.TOHUM.map(tohum => BossBot.kos(ad, 'dikkatli', { silah: w, tohum }));
      const yenen = di.filter(x => x.kazandi), sure = yenen.length ? orta(yenen.map(x => x.sure)) : 0, pay = w === 'pala' ? [1, 1] : [0.55, 1.6];
      tablo[ad][w] = { ezK: ez.filter(x => x.kazandi).length, ezDon: ez.filter(x => !x.kazandi && !x.oldu).length, diK: yenen.length, n: di.length, sure, can: orta(di.map(x => x.canKaybi)) };
      R[`${ad}_${w}_ezberci_kazanamaz`] = ez.every(x => !x.hata && !x.kazandi && x.oldu);
      R[`${ad}_${w}_dikkatli_yener`] = di.every(x => !x.hata) && yenen.length >= Math.ceil(di.length * 2 / 3);
      R[`${ad}_${w}_sure`] = sure >= a * pay[0] && sure <= b * pay[1];
      if (w === 'pala') R[`${ad}_dikkatli_can_kaybeder`] = di.some(x => x.canKaybi > 0);
    }
  }
  window.__bossTablo = tablo;
  return R;
};
/* silah × durum tablosu ölçütü (5b): hiçbir silah her yerde en iyi değil; her silahın öne çıktığı ve geride kaldığı bir durum var.
   Puan: bitirme süresi + yenen her can için 2 sn; bitmeyen ya da ölen dövüş 60. */
BossBot.DURUM = { oduncu: [], pusucu: [], muhafiz: [], tilki: [], orumcek: [], mantar: [], madenci: [], sarkit: [], kemirgen: [], sumuklu: [], bogulmus: [], karga: [], kabuklu: [], pervane: [],
  'oduncu+iki_yan': [['oduncu', -4], ['oduncu', 9]], 'tilki+suru': [['tilki', -4], ['tilki', 8], ['tilki', 10]], 'pervane+suru': [['pervane', -3], ['pervane', 5], ['pervane', 9]], 'bogulmus+iki_yan': [['bogulmus', -4]], 'madenci+iki_yan': [['madenci', -4], ['madenci', 4]] };
window.silahDengeTests = function () {
  const R = {}, ilk = {}, ilk2 = {}, son2 = {}, T = {}, W = Silah.SIRA, D = Object.keys(BossBot.DURUM);
  for (const d of D) { const p = W.map(w => { const r = BossBot.normal(d.split('+')[0], w, BossBot.DURUM[d]); return [w, r.hata ? 99 : r.bitti && !r.olu ? r.sure + r.can * 2 : 60]; }).sort((a, b) => a[1] - b[1]); T[d] = p.map(x => x[0] + ' ' + Math.round(x[1] * 10) / 10).join(', ');
    ilk[p[0][0]] = (ilk[p[0][0]] || 0) + 1; for (const x of p.slice(0, 2)) ilk2[x[0]] = (ilk2[x[0]] || 0) + 1; for (const x of p.slice(-2)) son2[x[0]] = (son2[x[0]] || 0) + 1; }
  R.hicbiri_her_yerde_en_iyi_degil = Math.max(...Object.values(ilk)) <= D.length * 0.4; R.her_silah_bir_yerde_one_cikar = W.every(w => ilk2[w] >= 2); R.her_silah_bir_yerde_geride = W.every(w => son2[w] >= 2);
  window.__silahTablo = { T, ilk, ilk2, son2 }; return R;
};
