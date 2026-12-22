// Kırılma dengesi simülasyonu (sağlamlaştırma 4d). Yayına girmez. Gerçek seçim verisi (HIKAYE_VERI.etki, OMURGA.cekim, OMURGA.baski,
// HIKAYE_AYAR.kirilma) okunur; on binlerce oyun üç oyuncu tipiyle simüle edilir: rastgele, ihmal eden, emek veren.
// Ölçüt (talimat 4.4): rastgele oyuncuların ~üçte birinde Mete 3. perdede ihanet eder (%25-%42), ihmal edenlerin çoğunda (≥%70), emek verenlerin azında (≤%10).
window.kirilmaSim = function (n = 20000, kim = 'mete') {
  const E = HIKAYE_VERI.etki, A = HIKAYE_AYAR.kirilma, bagAd = { mete: 'bag:goko-mete', eftu: 'bag:eftu-goko', esref: 'bag:esref-goko' }[kim];
  const etki = k => { const v = E[k] || {}; return { r: (v.rupt || {})[kim] || 0, t: ((v.iliski || {})[bagAd] || {}).guven || 0 }; };
  // seçimler: etki tablosundaki 'secim:x=y' satırları; seçeneği hiç etkisi olmayanlar için 'yok' eklenir. İsteğe bağlı olanlar (görev, kamp) atlanabilir.
  const G = {};
  for (const k of Object.keys(E)) { const m = /^secim:([^=]+)=(.+)$/.exec(k); if (!m) continue; (G[m[1]] = G[m[1]] || []).push(m[2]); }
  const ISTEGE = new Set(['mete_ambar', 'dogan_notlar', 'p2_mete_ekmek', 'p2_mete_otuz', 'mete_esik', 'tartisma_ekmek', 'tartisma_olcum', 'mete_soz', 'mete_fisilti', 'kerim']);
  const ilgili = Object.entries(G).filter(([id, L]) => L.some(y => { const e = etki('secim:' + id + '=' + y); return e.r || e.t; }));
  const cekim = (secilen, olay) => { let s = 0; for (const [k, v] of OMURGA.cekim[kim] || []) { const m = /^secim:([^=]+)=(.+)$/.exec(k); if (m && secilen[m[1]] === m[2]) s += v; if (k.startsWith('olay:') && olay[k.slice(5)]) s += v; } return s; };
  const baski3 = OMURGA.baski.filter(b => b.perde === 3 && b.kim === kim);
  const zar = (() => { let s = 12345; return () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); })();
  const oyna = tip => {
    let r = (HIKAYE_AYAR.kirilma.baslangic || {})[kim] || 0, t = 40; const secilen = {}, olay = {};
    const uygula = k => { const e = etki(k); r = Math.max(0, Math.min(100, r + e.r)); t += e.t; };
    for (const k of ['pitircik_oldu', 'oncu_gordu', 'ilk_bagisla']) uygula(k);
    if (tip === 'rastgele' ? zar() < 0.3 : tip === 'ihmal') uygula('muhafiz_infaz');
    for (const [id, L] of ilgili) {
      const sec = L.map(y => ({ y, ...etki('secim:' + id + '=' + y) }));
      if (ISTEGE.has(id)) sec.push({ y: 'yok', r: 0, t: 0 });
      let s;
      if (tip === 'rastgele') s = sec[Math.floor(zar() * sec.length)];
      else if (tip === 'ihmal') s = sec.slice().sort((a, b) => (b.r - b.t / 5) - (a.r - a.t / 5))[0];                // arkadaşını ihmal eden: en kötüsü ya da hiç
      else s = sec.slice().sort((a, b) => (a.r - a.t / 5) - (b.r - b.t / 5))[0];                                      // emek veren: en iyisi
      secilen[id] = s.y; if (s.y !== 'yok') uygula('secim:' + id + '=' + s.y);
    }
    if (secilen.mete_soz === 'soz' && (tip === 'emek' || tip === 'rastgele' && zar() < 0.5)) { olay.mete_soz_tutuldu = true; uygula('mete_soz_tutuldu'); }
    // 3. perde: köy açsa baskı; köyü doyurmak (dert çözümü) emek isteyen bir iş
    const yagYok = tip === 'ihmal' || tip === 'rastgele' && zar() < HIKAYE_AYAR.kirilmaSim.rastgeleAclik;
    for (const B of baski3) if (!B.kosul || yagYok) r = Math.min(100, r + B.n);
    if (tip === 'emek' || tip === 'rastgele' && zar() < HIKAYE_AYAR.kirilmaSim.rastgeleDoyurma) r = Math.max(0, r + A.dertCozumu);
    for (const [k, v] of HIKAYE_AYAR.kirilmaSim.perde3) if (tip !== 'emek' || k !== 'ihmal') r = Math.min(100, r + v);     // 3. perdenin kendi baskıları (Tarikat sofrası...)
    const etkin = Math.max(0, r - Math.max(0, Math.min(A.bagTavan, t / A.bagBolen))) + cekim(secilen, olay);
    return etkin >= A.ihanetEsigi;
  };
  const say = tip => { let k = 0; for (let i = 0; i < n; i++) if (oyna(tip)) k++; return k / n; };
  return { rastgele: say('rastgele'), ihmal: say('ihmal'), emek: say('emek'), secim: ilgili.length };
};
