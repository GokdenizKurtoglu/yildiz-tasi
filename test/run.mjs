// Yıldız Taşı başsız test koşucusu (ROADMAP 2.1).
// Başsız Edge'i açar, oyunu yükler, test/*.js betiklerini enjekte eder, testleri çalıştırır, ölçüt koyar,
// ekran görüntüsü ve kare süresi ölçer, raporu test/cikti/ altına yazar. Oyun dosyalarına ve oyuncunun gerçek kaydına dokunmaz
// (tarayıcı her koşuda geçici, boş bir profille açılır).
//
// Kullanım (proje kökünden):
//   node test/run.mjs                 varsayılan takım: flow mem npc rel feas kayit dunya savas ... statik klavye fps shots
//                                     (takımlar aynı anda, ayrı tarayıcılarda koşar; sirali: tek tarayıcıda sırayla)
//   node test/run.mjs flow mem        yalnız seçilen takımlar
//   node test/run.mjs hepsi           varsayılan + sim (bilgi amaçlı bot, yavaş)
//   node test/run.mjs --ifade "<js>"  ayıklama: test betikleri yüklenir, ifadenin sonucu yazılır (--png <dosya>: PNG veri adresi dönerse dosyaya)
// Ortam değişkenleri: EDGE (tarayıcı yolu), YT_OUT (çıktı klasörü), YT_PORT (hata ayıklama portu), YT_ILERLEME=1 (her takım bitince stderr'e yaz)
// Çıkış kodu: 0 bütün ölçütler geçti, 1 en az bir ölçüt kaldı ya da konsol hatası var, 2 koşucu hatası.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/');
const OUT = (process.env.YT_OUT || ROOT + '/test/cikti').replace(/\\/g, '/');
const PROFILE = (tmpdir() + '/yildiz-tasi-edge-' + process.pid).replace(/\\/g, '/');
const EDGE = process.env.EDGE || [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(p => existsSync(p));
const PORT = +(process.env.YT_PORT || 9300 + (process.pid % 500));
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------- Takımlar ----------------
   run: sayfada değerlendirilen ifade (Promise olabilir). check(sonuç) → { ok, note }. info: true ise ölçüt yok, yalnız bilgi. */
const allTrue = r => {
  if (!r || typeof r !== 'object') return { ok: false, note: 'sonuç yok: ' + JSON.stringify(r).slice(0, 200) };
  const bad = Object.entries(r).filter(([, v]) => v !== true).map(([k]) => k);
  return { ok: bad.length === 0, note: `${Object.keys(r).length - bad.length}/${Object.keys(r).length}` + (bad.length ? ' · kalan: ' + bad.join(', ') : '') };
};
const SUITES = {
  flow: {
    ad: 'Tam akış (4 karakter, prologdan finale)',
    run: `[0,1,2,3].map(c => { Game.instant = true; Game.trans = null; const r = fullFlow(c, ['random','first','last','random'][c]);
           return { c, scene: r.scene, step: r.step, errs: r.errs, levels: r.levels, choices: __flowR.choices, lines: __flowR.lines, bad: __flowR.bad.slice(0, 5) }; })`,
    check: r => {
      if (!Array.isArray(r)) return { ok: false, note: JSON.stringify(r).slice(0, 300) };
      const bad = r.filter(x => x.scene !== 'end' || x.errs.length || x.bad.length);
      return { ok: !bad.length, note: r.map(x => `${x.c}:${x.scene} adım ${x.step} seçim ${x.choices} satır ${x.lines}${x.errs.length ? ' HATA ' + x.errs[0] : ''}${x.bad.length ? ' KÖTÜ ' + x.bad[0] : ''}`).join(' | ') };
    },
  },
  mem: { ad: 'Hafıza senaryoları', run: `memTests()`, check: allTrue },
  npc: { ad: 'NPC ve görevler', run: `npcTests()`, check: allTrue },
  rel: { ad: 'İlişki sistemi', run: `relTests()`, check: allTrue },
  feas: {
    ad: 'Zor bölümlerin düşmansız geçilebilirliği',
    run: `[['1-1',81,97],['1-2',60,79],['1-3',40,61],['2-1',41,60],['3-1',41,60],['3-2',21,39],['4-1',61,80],['4-2',21,39]]
           .map(([l,a,b]) => { Game.instant = true; Game.trans = null; return l+' '+a+'-'+b+': '+feasible(l,a,b); })`,
    check: r => Array.isArray(r) ? { ok: r.every(s => !s.includes('✗')), note: r.filter(s => s.includes('✗')).join(' | ') || `${r.length} kesit × 4 karakter geçti` } : { ok: false, note: JSON.stringify(r) },
  },
  kayit: { ad: 'Kayıt sürümleme ve göç', file: 'kayit', run: `kayitTests()`, check: allTrue },
  dunya: { ad: 'Oda tabanlı dünya prototipi', file: 'dunya', run: `dunyaTests()`, check: allTrue },
  savas: { ad: 'Savaş, düşman, merhamet (Phase 3)', file: 'savas', run: `savasTests()`, check: allTrue },
  grup: { ad: 'Grup itibarı, kapılar, ekonomi (Phase 4.8-4.9)', file: 'grup', run: `Object.assign(grupTests(), ekonomiTests())`, check: allTrue },
  ihanet: { ad: 'Kırılma ve ihanet (Phase 4.10)', file: 'ihanet', run: `Object.assign(ihanetTests(), kapiTests(), akibetTests(), sonTests())`, check: allTrue },
  ihsim: {
    ad: 'İhanet simülasyonu (Phase 4.10b: lider × hainler × zaman × akıbet × ittifak)', file: 'ihanet', run: `ihanetSim()`,
    check: r => r && !r.istisna && r.durum > 6000 ? { ok: r.kalan === 0, note: `${r.durum} durum, ${r.gecen} geçti, ${r.kalan} kaldı · ölçüt hataları ${JSON.stringify(r.olcut)} · sonlar ${JSON.stringify(r.sonlar)} · ihanet sayısı ${JSON.stringify(r.ihanetSayisi)} · ${r.sure_ms} ms` + (r.ilkHata ? ' · İLK HATA ' + JSON.stringify(r.ilkHata).slice(0, 600) : '') }
      : { ok: false, note: JSON.stringify(r).slice(0, 400) },
  },
  metin: { ad: 'Metin taraması: yeni oyunda eski şakacı metin yok (Phase 4.1)', file: 'metin', run: `Object.assign(metinTests(), dokunmatikTests())`, check: allTrue },
  statik: { ad: 'Kaynak taraması (eski metin globalleri, his değerlerine yazma, yasak sözcük)', node: () => statikTarama(), check: allTrue },
  kisi: { ad: 'NPC veritabanı (Phase 4.4)', file: 'kisi', run: `Object.assign(kisiTests(), gorevTests(), defterTests())`, check: allTrue },
  anlati: { ad: 'Tepki havuzu, ilişki, telsiz (Phase 4)', file: 'anlati', run: `Object.assign(anlatiTests(), iliskiTests(), sahneTests())`, check: allTrue },
  dilim: { ad: 'Phase 5.1 dikey dilim (önsöz, kuzenler, dizeler, Ninni Ana, kestirme, dönüş)', file: 'dilim', run: `dilimTests()`, check: allTrue },
  saglam: { ad: 'Sağlamlaştırma turu: kesik izi, seri sayacı, harita, index, zaman çizelgesi, dövüş, mağara, ihanet', file: 'saglam', run: `saglamTests()`, check: allTrue },
  boss: { ad: 'Boss ve mini boss botları (ezberci / dikkatli; süre ve can ölçütleri)', file: 'bossbot', run: `(() => { const R = bossBotTests(); return { R, T: window.__bossTablo }; })()`,
    check: r => { if (!r || !r.R) return { ok: false, note: JSON.stringify(r).slice(0, 300) }; const a = allTrue(r.R);
const ozet = Object.entries(r.T || {}).map(([k, v]) => k + ': ' + Object.entries(v).map(([w, x]) => `${w} ezberci ${x.ezK}/${x.n}${x.ezDon ? ' (' + x.ezDon + ' bitmedi)' : ''} dikkatli ${x.diK}/${x.n} ~${x.sure}sn −${x.can}`).join(', ')).join(' | ');
      return { ok: a.ok, note: a.note + ' · ' + ozet }; } },
  sdenge: { ad: 'Silah dengesi (7 silah × 19 durum: hiçbiri her yerde en iyi değil)', file: 'bossbot', run: `(() => { const R = silahDengeTests(); return { R, S: window.__silahTablo }; })()`,
    check: r => { if (!r || !r.R) return { ok: false, note: JSON.stringify(r).slice(0, 300) }; const a = allTrue(r.R); return { ok: a.ok, note: a.note + ' · birinci olduğu durum: ' + JSON.stringify(r.S.ilk) + ' · son iki: ' + JSON.stringify(r.S.son2) }; } },
  silah: { ad: 'Silah × düşman tablosu (bilgi; yavaş)', file: 'bossbot', info: true, run: `JSON.stringify(silahTablosu())`, check: r => ({ ok: true, note: String(r).slice(0, 4000) }) },
  kirsim: { ad: 'Kırılma dengesi simülasyonu (Mete, 3. perde; rastgele ~1/3, ihmal ≥%70, emek ≤%10)', file: 'kirilma_sim', run: `kirilmaSim(20000)`,
    check: r => ({ ok: !!r && r.rastgele >= 0.25 && r.rastgele <= 0.42 && r.ihmal >= 0.7 && r.emek <= 0.1, note: JSON.stringify(r) }) },
  derin: { ad: 'Derinlik turu: karşılama, kıl payı, tepkiler, silahlar, düşmanlar, görevler, kararlar, ilişkiler', file: 'derinlik', run: `derinlikTests()`, check: allTrue },
  his: { ad: 'HİS TURU 1: menzil, muhafız, can ve iyileşme, kahraman tarzları, denemeler', file: 'his', run: `hisTests()`, check: allTrue },
  fsilah: { ad: 'Phase 5.3: yeni silahlar (zıpkın, nöbet zinciri, kürek)', file: 'fener', run: `fenerSilahTests()`, check: allTrue },
  fdusman: { ad: 'Phase 5.3: düşmanlar ve etkileşimleri, Gelgit Yengeci, Son Nöbet', file: 'fener', run: `fenerDusmanTests()`, check: allTrue },
  feftu: { ad: 'Phase 5.3: Eftu\'nun bölümü (Kulübenin Altı) ve paketin yüzleşmesi', file: 'fener', run: `fenerEftuTests()`, check: allTrue },
  fhikaye: { ad: 'Phase 5.3: Gece, Kör Fitil, Kayıkçı ve anılar, Yağ Deposu, Deniz Kapısı', file: 'fener', run: `fenerHikayeTests()`, check: allTrue },
  fmete: { ad: 'Phase 5.3: Mete\'nin penceresi (oynanan ihanet, parçaya göre bedel, sadakat nedeni, yokluğu)', file: 'fener', run: `fenerMeteTests()`, check: allTrue },
  fgorev: { ad: 'Phase 5.3: altı yan görev (iki yoldan), kamp, telsiz, satılan anı, önceki kararların izleri', file: 'fener', run: `fenerGorevTests()`, check: allTrue },
  fmuhtar: { ad: 'Phase 5.3: Boğulmuş Muhtar (üç yol, unutma, yükselen su) ve Gece kovalamacası (huzme, kayıp, yardımlar)', file: 'fener', run: `fenerMuhtarTests()`, check: allTrue },
  faclik: { ad: 'Phase 5.3: köye dönüş ve açlık (dört hâl, kim yaşar, dükkânlar, fener parçasının kararı, kapanış)', file: 'fener', run: `fenerAclikTests()`, check: allTrue },
  yuva: { ad: 'Kayıt ekranı: sil, geri al, kopyala, baştan başla, yeni oyun (gerçek tuş, fare, dokunma, sayfa yenileme)', cdp: () => yuvaTesti(), check: allTrue },
  klavye: { ad: 'Gerçek klavye olayları (CDP keydown/keyup → KEYMAP → eylem → oyun)', cdp: () => klavyeTesti(), check: allTrue },
  oynanis1: { ad: 'Oynanış 1. perde: önsöz, kule, tören (gerçek tuşla konuşma, seçim, dövüş, etkileşim; geçişler erişim aramasıyla doğrulanır)', cdp: () => oynanisTesti(1), check: allTrue },
  oynanis1b: { ad: 'Oynanış 1. perde: bahçeden Fener Kulübesi\'ne (ara kayıttan)', cdp: () => oynanisTesti(1.5), check: allTrue },
  oynanis2: { ad: 'Oynanış 1. perde, ikinci parça: Sisli Koru\'dan Ninni Ana\'ya (ara kayıttan)', cdp: () => oynanisTesti(2), check: allTrue },
  oynanis4: { ad: 'Oynanış 2. perde, birinci parça: kuyudan Kör Ocak\'a (gerçek tuş; ara kayıttan)', cdp: () => oynanisTesti(4), check: allTrue },
  oynanis4b: { ad: 'Oynanış 2. perde, ikinci parça: Ölülerin Eşiği, Duman, köye dönüş (gerçek tuş; ara kayıttan)', cdp: () => oynanisTesti(4.5), check: allTrue },
  oynanis5: { ad: 'Oynanış 3. perde, birinci parça, Mete kalıyor: kulübe, depo, Deniz Kapısı, Gece, kule dibi (gerçek tuş)', cdp: () => oynanisTesti(5), check: allTrue },
  oynanis5h: { ad: 'Oynanış 3. perde, birinci parça, Mete ihanet ediyor: Kayıkçı, Mumların Ardında, yüzleşme (gerçek tuş)', cdp: () => oynanisTesti(5.1), check: allTrue },
  oynanis6: { ad: 'Oynanış 3. perde, ikinci parça, Mete kaldı: yengeç, Batık Köy, Muhtar (sahte ad), kovalamaca, köy (gerçek tuş)', cdp: () => oynanisTesti(6), check: allTrue },
  oynanis6h: { ad: 'Oynanış 3. perde, ikinci parça, Mete gitti: Muhtar dövüşü, Tarikat\'ın huzmesi, unutan köy (gerçek tuş)', cdp: () => oynanisTesti(6.1), check: allTrue },
  oynanis3: { ad: 'Oynanış 1. perde, üçüncü parça: kestirmeden perde sonuna (ara kayıttan)', cdp: () => oynanisTesti(3), check: allTrue },
  sim: {
    ad: 'Bot (bilgi amaçlı; bulmaca ve boss çözmez)', info: true,
    run: `(Game.instant = true, Game.trans = null, simAll())`,
    check: r => ({ ok: true, note: Array.isArray(r) ? `${r.filter(s => s.includes('BİTTİ')).length}/${r.length} bitti` : String(r) }),
  },
  ...Object.fromEntries([1, 2].map(y => ['fps' + y, {
    ad: 'Kare süresi (update + draw, ms), odaların ' + y + '. yarısı', info: true,
    run: `(() => { const YARI = ${y};
      const ms = (n, step) => { const a = []; for (let i = 0; i < n; i++) { const t = performance.now(); step(); a.push(performance.now() - t); }
        a.sort((x, y) => x - y); const avg = a.reduce((s, v) => s + v, 0) / a.length; return { ort: +avg.toFixed(2), p95: +a[Math.floor(a.length * 0.95)].toFixed(2), en: +a[a.length - 1].toFixed(2) }; };
      const out = {};
      Game.instant = true; Game.trans = null;
      for (const id of ['1-1', '2-2', '4-3']) { Game.save.lives = 3; Game.levelId = id; Game.sel = 0; Game.startLevel();
        Input.down.set('right', 1); out['kisim_' + id] = ms(160, () => { Game.update(); Game.draw(); }); Input.clear(); }
      if (typeof Dunya === 'object' && Dunya.testBaslat) { for (const [i, oda] of Dunya.testOdalari().entries()) { if (i % 2 !== YARI - 1) continue; Dunya.testBaslat(oda); Input.down.set('right', 1);
        out['oda_' + oda] = ms(160, () => { Game.update(); Game.draw(); }); Input.clear(); } }
      Game.toTitle(); return out; })()`,
    check: r => {
      if (!r || typeof r !== 'object') return { ok: false, note: String(r) };
      const worst = Math.max(...Object.values(r).map(v => v.p95));
      return { ok: worst < 16.7, note: Object.entries(r).map(([k, v]) => `${k} ort ${v.ort} p95 ${v.p95}`).join(' · ') + ` (bütçe 16.7; en kötü p95 ${worst})` };
    },
  }])),
};
/* Gerçek klavye: tarayıcıya CDP ile gerçek keydown/keyup gönderilir (Input.dispatchKeyEvent); sayfadaki dinleyiciler,
   KEYMAP ve oyunun girdi okuması baştan sona sınanır. Girdiyi doğrudan veren testlerin göremediği hatalar için
   (ör. bir dosyanın KEYMAP'i sonradan yeniden yazması). */
const TUS = {
  KeyZ: ['z', 90], KeyX: ['x', 88], KeyC: ['c', 67], KeyV: ['v', 86], KeyA: ['a', 65], KeyS: ['s', 83], KeyD: ['d', 68], KeyW: ['w', 87],
  KeyQ: ['q', 81], KeyJ: ['j', 74], KeyK: ['k', 75], KeyL: ['l', 76], KeyU: ['u', 85], KeyI: ['i', 73], KeyO: ['o', 79], KeyP: ['p', 80], KeyH: ['h', 72], KeyM: ['m', 77],
  Tab: ['Tab', 9], Escape: ['Escape', 27], Enter: ['Enter', 13], Space: [' ', 32], ShiftLeft: ['Shift', 16, 1],
  ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40], ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39], Digit1: ['1', 49],
};
const tus = (type, code) => { const [key, vk, location = 0] = TUS[code];
  return cmd('Input.dispatchKeyEvent', { type, code, key, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, location }); };
const bas = code => tus('rawKeyDown', code), birak = code => tus('keyUp', code);
/* Baştan sona oynanış (Phase 5.1 tamamlama, Adım 4). Oyun döngüsü canlı çalışır; Node tarafı gerçek tuş olayları gönderir.
   - Konuşmalar Enter ile ilerler, seçimler ↑/↓ + Enter ile yapılır, etkileşimler ↑, dövüş X, bağışlama ↑ basılı, fener A basılı.
   - Odalar arası geçiş: önce erişim araması (test/dunya.js > dunyaErisim; liderin gerçek zıplama yörüngeleri) o anki kapılar ve eşyalarla
     hedefe yol olduğunu doğrular, sonra lider oraya konur. Düz yollar (meydan, bahçe → kenar, bahçe → sokak) gerçek ok tuşlarıyla yürünür.
   - Can her karede dolu tutulur (bu test akışı sınar; dövüş dengesi his/savaş takımlarında). */
/* Bağımsız parçalar, aynı anda koşar: 1 = önsöz..tören, 1.5 (oynanis1b) = orman..Fener Kulübesi (adım 1-6), 2 = Sisli Koru..Ninni Ana (7-9), 3 = kestirme..perde sonu (10-12).
   Her parça bir öncekinin bitirdiği kayıttan başlar (test/veri/oynanis_N.json); N. parça kendi bitirdiği kaydın o dosyayla aynı olduğunu denetler
   (bayat ara kayıt testi geçiremez). Yenilemek için sırayla: YT_ARA_YAZ=1 node test/run.mjs oynanis1 (sonra oynanis1b, oynanis2) */
const ARA = n => ROOT + `/test/veri/oynanis_${n}.json`;
const araOzet = d => { const w = d.save.world, h = d.save.hikaye; return JSON.stringify({ oda: d.oda, esya: Object.keys(w.esya).filter(k => w.esya[k]).sort(), gates: Object.keys(w.gates).filter(k => w.gates[k]).sort(), gorulen: Object.keys(w.state.gorulen || {}).filter(k => !k.startsWith('ip_')).sort(),
  secim: Object.keys(h.olay).filter(k => k.startsWith('secim:')).sort().map(k => k + '=' + h.olay[k].deger), dize: ['pitircik_gordu', 'pitircik_soz'].map(k => !!h.olay[k]) }); };
async function oynanisTesti(yari) {
  const sure = {}, t00 = Date.now(), R = new Proxy({}, { set(o, k, v) { sure[k] = +((Date.now() - t00) / 1000).toFixed(1); o[k] = v; return true; } }), yollar = [];     // sure: her ölçütün bittiği saniye (günlüğe)
  const tusla = async (code, ms = 45) => { await bas(code); await sleep(ms); await birak(code); await sleep(35); };
  await cmd('Page.bringToFront'); await ev(`(window.focus(), Input.clear(), 1)`);
  await ev(`(() => { Game.instant = false; Game.trans = null; Game.save.world = Dunya.yeniDurum(); delete Game.save.hikaye; for (const k of ['fate', 'fac', 'rupt', 'shards']) delete Game.save[k];
    Dunya.baslat(); window.__canTut = setInterval(() => { if (Dunya.p && !Dunya.p.olu) Dunya.p.can = Dunya.p.canMax; }, 30); return 1; })()`);
  const durum = () => ev(`({ y: !!Dunya.yazi, m: Dunya.yazi ? Dunya.yazi.metin : Sahne.aktif ? JSON.stringify(Sahne.aktif).slice(0, 90) : '', s: Secenek.aktif ? Secenek.aktif.L.map(x => x.metin) : null, sec: Secenek.aktif ? Secenek.aktif.sec : -1, a: !!Sahne.aktif, t: !!(Sahne.aktif && Sahne.aktif.telsizBekle && Telsiz.aktif), oda: Dunya.aktif.id })`);
  let telsizTus = 0;
  // konuşmayı ilerlet; seçimde 'sec' (metin başı listesi, sırayla) ya da ilk seçenek
  const ilerle = async (sec = [], sinir = 400) => {
    for (let i = 0; i < sinir; i++) {
      const d = await durum(); if (process.env.YT_IZ) yollar.push(`\n${((Date.now() - t00) / 1000).toFixed(1)} ${JSON.stringify(d).slice(0, 160)}`);
      if (d.s) { const hedef = sec.length ? sec.shift() : null; let j = hedef ? d.s.findIndex(m => m.startsWith(hedef)) : 0; if (j < 0) j = 0;
        for (let k = d.sec; k < j; k++) await tusla('ArrowDown'); for (let k = d.sec; k > j; k--) await tusla('ArrowUp'); await sleep(200); await tusla('Enter'); continue; }
      if (d.y) { await tusla('Enter'); continue; }
      if (d.a) { if (d.t) { await tusla('Enter'); telsizTus++; } else await sleep(120); continue; }
      return true;
    }
    return false;
  };
  // erişim araması ile geçiş: o anki konumdan hedefe yol var mı (o anki kapılar ve fener)
  const git = async (oda, tx, ty, sec = []) => {
    const r = await ev(`(() => { dunyaYorungeler(); const p = Dunya.p, o = Dunya.aktif, d = Game.save.world;
      const bas = [o.x + Math.floor((p.x + 5) / TS), o.y + Math.floor((p.y + p.h + 1) / TS)], R = Dunya.odalar[${JSON.stringify(oda)}], hx = R.x + ${tx}, hy = R.y + ${ty} + 1;
      const k = {}; for (const g in d.gates) if (d.gates[g]) k[g] = true;
      let S = dunyaErisim({ bas, kapilar: k, fener: !!d.esya.fener, su: o.fener ? 0 : undefined }); const var__ = () => S.dugum.some(([x, y]) => Math.abs(x - hx) <= 1 && y === hy);
      for (let i = 1; o.fener && i < 4 && !var__(); i++) S = dunyaErisim({ baslar: S.dugum, kapilar: k, fener: !!d.esya.fener, su: i % 2 });       // Fener Burnu: gelgit alçalıp yükselerek
      const var_ = var__();
      if (var_) { Dunya.yerlestir(R, ${tx} * TS + 3, (${ty} + 1) * TS - 30); Dunya.odayaGir(R); }
      return var_; })()`);
    yollar.push(oda + ':' + r); if (r) { await sleep(350); await ilerle(sec); } return r;     // oda girişinin yazısı ↑'yu yutmasın
  };
  const yuru = async (code, kosul, ms = 6000) => { await bas(code); const t0 = Date.now(); let ok = false; while (Date.now() - t0 < ms) { if (await ev(kosul)) { ok = true; break; } await sleep(60); } await birak(code); return ok; };
  // yakındaki saldırgan düşmanla gerçek tuşla dövüş (yönel, yaklaş, X); sersemleyen sisli saldırmaz, bırakılır
  const dovus = async () => {
    let son = null, bos = 0;                                    // 12 tur boyunca ne yaklaşan ne canı azalan düşman (tavandaki örümcek gibi) bırakılır
    for (let i = 0; i < 80; i++) {
      const h = await ev(`(() => { const o = Dunya.aktif, m = Savas.oyuncuMerkez(Dunya); let en = null, eu = 160;
        for (const v of Dunya.varliklar) if (v instanceof Dusman && v.canli && v.R === o && !['sersem', 'teslim', 'gizli', 'bekle'].includes(v.durum)) { const u = v.uzaklik(Dunya); if (u < eu) { eu = u; en = v; } }
        return en ? { dx: en.merkez().gx - m.gx, u: eu, id: en.id, can: en.can } : null; })()`);
      if (!h) return true;
      if (son && son.id === h.id && h.can >= son.can && h.u > son.u - 4) { if (++bos >= 12) return false; } else { bos = 0; son = { id: h.id, can: h.can, u: son && son.id === h.id ? Math.min(son.u, h.u) : h.u }; }
      const yon = h.dx > 0 ? 'ArrowRight' : 'ArrowLeft';
      if (Math.abs(h.dx) > 30) { await bas(yon); await sleep(90); await birak(yon); } else { await tusla(yon, 20); await tusla('KeyX', 40); await sleep(80); }
      await ilerle();
    }
    return false;
  };
  const yakinda = async () => { await dovus(); await sleep(120); return ev(`Dunya.yakinNesne ? Dunya.yakinNesne.ist : ''`); };
  // etkileşim: hedefe git (yol doğrulanır), çevreyi temizle, yeniden yerine geç, istemi doğrula, ↑ bas, konuşmayı ilerlet
  const etkiles = async (oda, tx, ty, re, sec = [], once) => {
    for (let k = 0; k < 4; k++) {
      if (!(await git(oda, tx, ty))) return false;
      await dovus(); if (!(await git(oda, tx, ty))) return false;
      if (once) await once();
      await sleep(150); const ist = await ev(`Dunya.yakinNesne ? Dunya.yakinNesne.ist : ''`);
      if (re.test(ist)) { await tusla('ArrowUp'); for (let i = 0; i < 12 && !(await ev(`!!(Dunya.yazi || Sahne.aktif || Secenek.aktif)`)); i++) await sleep(50); await ilerle(sec); return true; }      // yük altında sahne birkaç kare geç açılabilir
      yollar.push(`\nistem ${oda} ${tx},${ty}: '${ist}'`);
    }
    return false;
  };
  try {
    const araBitir = async n => {
      const son1 = JSON.parse(await ev(`JSON.stringify({ oda: Dunya.aktif.id, x: Dunya.p.x, y: Dunya.p.y, save: Game.save })`));
      if (process.env.YT_ARA_YAZ) { mkdirSync(dirname(ARA(n)), { recursive: true }); writeFileSync(ARA(n), JSON.stringify(son1)); }
      const yeni = araOzet(son1), eski = existsSync(ARA(n)) ? araOzet(JSON.parse(readFileSync(ARA(n), 'utf8'))) : '';
      R.ara_kayit_guncel = yeni === eski; if (yeni !== eski) yollar.push(`\nARA KAYIT FARKI\n yeni ${yeni}\n eski ${eski}\n`);
    };
    const ONCEKI = { 1.5: 0, 2: 1, 3: 2, 4: 3, 4.5: 4, 5: 5, 5.1: 5, 6: 6, 6.1: 7 };
    if (ONCEKI[yari] != null) {
      const ara = JSON.parse(readFileSync(ARA(ONCEKI[yari]), 'utf8'));
      await ev(`(() => { const A = ${JSON.stringify(ara)}; Object.assign(Game.save, A.save); Dunya.baslat(); Sahne.sifirla(); Secenek.sifirla(); Dunya.yazi = null; Dunya.kuyruk = [];
        const o = Dunya.odalar[A.oda]; Dunya.yerlestir(o, A.x, A.y); Dunya.odayaGir(o); return 1; })()`); await sleep(400); await ilerle();
      R.ara_kayit_acildi = await ev(`Dunya.aktif.id === ${JSON.stringify(ara.oda)} && (${yari} < 2 || Game.save.world.esya.fener === true)`);
    }
    if (yari === 1) {
    // 1) önsöz: lider seçimi (kilitli seçenekler atlanır), kule, tören
    R.onsoz = await ilerle(['Göko.']) && await ev(`Anlati.kosul('secim:lider=goko') && Dunya.d.state.gorulen.onsoz === true`);
    R.kule = await git('koy_kule', 18, 32) && await git('koy_kule', 9, 5) && (await sleep(300), await ilerle()) && await ev(`Dunya.d.state.gorulen.kule === true`);
    R.toren = await git('koy_meydan', 10, 10) && await yuru('ArrowRight', `!!Sahne.aktif`) && await ilerle() && await ev(`Dunya.d.state.gorulen.toren === true && Kisi.durumu('merve') === 'kayip'`);
    await araBitir(0);
    }
    if (yari === 1.5) {
    // 2) bahçeden ormana gerçek tuşla; açılış
    R.ormana_yuru = await git('koy_bahce', 10, 10) && await yuru('ArrowRight', `Dunya.aktif.id === 'kenar'`) && await ilerle() && await ev(`Dunya.d.state.gorulen.acilis === true`);
    // 3) ilk sisli: X ile sersemlet, kayıt fenerinin ışığında ↑ basılı bağışla
    await ev(`(() => { const e = Dunya.varliklar.find(v => v.id === 'kenar_1'); Object.assign(Dunya.p, { x: e.x - 24, y: e.y, vx: 0, face: 1 }); return 1; })()`);
    for (let i = 0; i < 40 && !(await ev(`(Dunya.varliklar.find(v => v.id === 'kenar_1') || {}).durum === 'sersem'`)); i++) {
      const dx = await ev(`(() => { const e = Dunya.varliklar.find(v => v.id === 'kenar_1'); return e ? e.merkez().gx - Savas.oyuncuMerkez(Dunya).gx : 0; })()`);      // itilen düşmana yaklaş, yönünü dön, sonra vur
      if (Math.abs(dx) > 30) { await tusla(dx > 0 ? 'ArrowRight' : 'ArrowLeft', 110); continue; }
      await tusla(dx > 0 ? 'ArrowRight' : 'ArrowLeft', 20); await tusla('KeyX', 40); await sleep(120); await ilerle(); }
    R.sisli_sersem = await ev(`(Dunya.varliklar.find(v => v.id === 'kenar_1') || {}).durum === 'sersem'`);
    await yuru('ArrowRight', `(() => { const e = Dunya.varliklar.find(v => v.id === 'kenar_1'); return !!e && e.uzaklik(Dunya) < 34; })()`, 2500);
    await bas('ArrowUp'); await sleep(2200); await birak('ArrowUp'); await ilerle();
    R.sisli_isikta_bagislandi = await ev(`Dunya.d.state.dusman.kenar_1 === 'bagisla'`);
    // 4) kamp: Pıtırcık (emanet), yamaç (söz)
    R.pitircik = await etkiles('kamp', 4, 10, /Pıtırcık/) && await ev(`Anlati.oldu('pitircik_gordu') && Dunya.d.state.pitircikDudugu`);
    R.yamac = await git('kamp_yamac', 14, 11) && (await sleep(300), await ilerle()) && await ev(`Anlati.oldu('pitircik_soz')`);
    // 5) Kayın Dibi: öncü ve parça; Kayın Gövdesi: dize
    R.oncu = await etkiles('kayin_dibi', 13, 10, /Öncü/, ['Parça sizde']) && await ev(`Anlati.kosul('secim:orman_parcasi=birak')`);
    R.dize1 = await etkiles('kayin_govde', 14, 11, /kazıntı/) && await ev(`!!Dilim.dize()[1]`);
    // 6) Fener Kulübesi: Bekçi Feneri, fenerle görünen dize
    R.fener = await git('kayin_dal', 20, 11) && (await sleep(200), await ilerle()) && await ev(`Game.save.world.esya.fener === true`);
    if (R.fener) { await git('kayin_dal', 40, 11); await bas('KeyA'); await sleep(300); await tusla('ArrowUp'); await birak('KeyA'); await ilerle(); }
    R.dize2_fenerle = await ev(`!!Dilim.dize()[2]`);
    await araBitir(1);
    }
    if (yari === 2) {
    // 7) Sisli Koru: dize ve Doğan'ın enkazı
    R.dize3 = await etkiles('sisli_koru', 37, 10, /kazıntı/) && await ev(`!!Dilim.dize()[3]`);
    R.enkaz = await git('sisli_koru', 39, 10) && (await sleep(300), await ilerle()) && await ev(`Anlati.oldu('dogan_enkaz')`);
    // 8) Sisli Geçit: Mete'nin duvarı (telsizle çağrı)
    R.mete_duvar = await etkiles('sisli_gecit', 15, 16, /Mete/) && await ev(`Dunya.kapiAcik('sisli_gecit_C')`);
    // 9) Ninni: eşik (dize, kayıt), yuva (ninniyi söyle)
    R.esik = await etkiles('ninni_esik', 12, 12, /kazıntı/) && await ev(`Dilim.dizeSay() === 4`);
    R.ninni = await etkiles('ninni_yuva', 20, 12, /Ninni/, ['Ninniyi söyle.']) && (await sleep(1500), await ilerle())
      && await ev(`Anlati.kosul('secim:ninni=uyut') && Anlati.oldu('merve_bulundu') && Dunya.kapiAcik('ninni_yuva_R')`);
    R.sahne_telsizi_tusla_ilerler = telsizTus > 0 && sure.mete_duvar - sure.enkaz < 30;      // S-27: ara sahnedeki telsiz oyuncuyu bekletmez
    await araBitir(2);
    }
    if (yari === 3) {
    // 10) kestirme: Kök Yolu, kuyunun kolu, köy
    R.kestirme = await etkiles('kok_yolu', 9, 2, /kolu/) && await ev(`Dunya.kapiAcik('kok_yolu_D')`) && await git('koy_bahce', 4, 10) && await ilerle()
      && await ev(`Dunya.d.state.gorulen.donus === true`);
    // 11) bahçeden sokağa gerçek tuşla: Pıtırcık'ın ölümü, Göko'nun kararı, perde sonu
    R.pitircik_olum = await yuru('ArrowLeft', `Dunya.aktif.id === 'koy_sokak'`, 9000) && await ilerle(['Bunu yapanı']) && await ev(`Anlati.oldu('pitircik_oldu') && Anlati.oldu('dilim_bitti') && Anlati.kosul('secim:pitircik_hesap=intikam')`);
    // 12) takılma yok: sondan bütün odalar (gizli kısa bölümler hariç) ulaşılır; kapılı olanlar açılmış kapılarla
    await araBitir(3);
    R.sonda_her_yer_erisilir = await ev(`(() => { const p = Dunya.p, o = Dunya.aktif, d = Game.save.world, k = { kenar_tepe_C: true, kamp_V: true, mum_sofrasi_T: true }; for (const g in d.gates) if (d.gates[g]) k[g] = true;
      const S = dunyaErisim({ bas: [o.x + Math.floor((p.x + 5) / TS), o.y + Math.floor((p.y + p.h + 1) / TS)], kapilar: k, fener: true });
      const yok = Object.values(Dunya.odalar).filter(r => !r.gizli && !r.magara && !r.fener && !(S.odaDugum[r.id] > 0)).map(r => r.id); return yok.length ? yok.join() : true; })()`) === true;
    }
    if (yari >= 4) await perde23(yari, { R, tusla, durum, ilerle, git, yuru, dovus, etkiles, araBitir, yollar });
  } catch (e) { R.istisna = e.message; }
  const son = await ev(`JSON.stringify({ oda: Dunya.aktif.id, x: Dunya.p.x | 0, y: Dunya.p.y | 0, yazi: Dunya.yazi && Dunya.yazi.metin, sahne: !!Sahne.aktif, sec: Secenek.aktif && Secenek.aktif.L.map(x => x.metin), kenar1: Dunya.d.state.dusman.kenar_1, merhamet: Dunya.merhametIstem && Dunya.merhametIstem.id })`);
  writeFileSync(OUT + `/oynanis${yari}_gunluk.txt`, 'Geçişler: ' + yollar.join(' ') + '\nSon durum: ' + son + '\n' + JSON.stringify(R, null, 1) + '\nSüre (sn): ' + JSON.stringify(sure));
  await ev(`(clearInterval(window.__canTut), Input.clear(), 1)`);
  R.gecisler_dogrulandi = yollar.filter(x => !x.startsWith('\n')).every(x => x.endsWith(':true')) || (R['yol_yok_' + yollar.filter(x => !x.startsWith('\n') && !x.endsWith(':true')).join('_')] = true, false);
  return R;
}
/* 2. ve 3. perde (talimat 6). Konuşma, seçim, dövüş, etkileşim, kısa bölümler ve kovalamaca gerçek tuşla; odalar arası geçişler erişim aramasıyla doğrulanır.
   Uzun dövüşler boss botunda baştan sona ölçüldüğü için burada boss'un canı 'azalt' ile indirilir; can sabit tutulur (__canTut). */
async function perde23(yari, { R, tusla, durum, ilerle, git, yuru, dovus, etkiles, araBitir, yollar }) {
  const oldu = k => ev(`Anlati.oldu(${JSON.stringify(k)})`), kos = k => ev(`!!Anlati.kosul(${JSON.stringify(k)})`);
  /* bir yöne koş: engelde ve çukurda zıpla, önündekine vur; koşul sağlanınca ya da konuşma açılınca dur (konuşmayı ilerletip sürdür) */
  const kosu = async (yon, kosul, ms = 30000, sec = []) => {
    const t0 = Date.now(), K = yon > 0 ? 'ArrowRight' : 'ArrowLeft'; let bas_ = false, durN = 0; const birak_ = async () => { if (bas_) { await birak(K); bas_ = false; } };
    while (Date.now() - t0 < ms) {
      const d = await ev(`(() => { const p = Dunya.p, o = Dunya.aktif, on = Math.floor((${yon} > 0 ? p.x + p.w + 7 : p.x - 7) / TS), ay = Math.floor((p.y + p.h + 2) / TS), m = Savas.oyuncuMerkez(Dunya);
        const e = Dunya.varliklar.find(v => v instanceof Dusman && v.canli && v.R === o && !['gizli'].includes(v.durum) && Math.sign(v.merkez().gx - m.gx) === ${yon} && Math.abs(v.merkez().gx - m.gx) < 34 && Math.abs(v.merkez().gy - m.gy - 15) < 34);
        return { b: !!(${kosul}), k: !!(Dunya.yazi || Sahne.aktif || Secenek.aktif), z: p.onGround && (o.solid(on, ay - 1) || !o.solid(on, ay) && o.tile(on, ay) !== '=') || p.suda || !p.onGround && p.vy > 1 && (o.solid(on, Math.floor((p.y + 10) / TS)) || !o.solid(on, 13)), e: !!e, yer: p.onGround, cuk: p.onGround && !o.solid(on, ay), dur: Math.abs(p.vx) < 0.1, t: p.durum === 'tutun' }; })()`);
      if (d.b) { await birak_(); return true; }
      if (d.k) { await birak_(); await ilerle(sec); continue; }
      if (d.t) { await tusla('ArrowUp'); continue; }
      durN = bas_ && d.dur ? durN + 1 : 0; if (durN >= 4) { await birak_(); durN = 0; }                                  // sahne açılınca oyun tuşları temizler: yeniden bas
      if (!bas_) { await bas(K); bas_ = true; }
      if (d.e) await tusla('KeyX', 30); else if (d.z) await tusla('KeyZ', d.cuk ? 480 : 220); else await sleep(d.yer ? 16 : 40);
    }
    await birak_(); yollar.push('\nKOŞU bitmedi ' + await ev(`JSON.stringify([Dunya.aktif.id, Dunya.p.x / 16, Dunya.p.y / 16, Dunya.p.durum, Dunya.p.kim, Dunya.p.vx, !!Dunya.yazi, !!Sahne.aktif, Input.held && Object.keys(Input.held).length])`)); return false;
  };
  /* kısa bölümde nesneye yanaş (küçük dokunuşlarla), ↑ bas, bitti koşulunu bekle; yük altında kaçan basış yeniden denenir */
  const dokun = async (tx, kosul, sec = []) => { for (let i = 0; i < 40; i++) { if (await ev(`!!(${kosul})`)) return true; const d = await durum(); if (d.y || d.a || d.s) { await ilerle(sec); continue; }
    const dx = await ev(`${tx} * TS + 8 - Dunya.p.x - 5`); if (Math.abs(dx) > 14) { await tusla(dx > 0 ? 'ArrowRight' : 'ArrowLeft', Math.min(260, 40 + Math.abs(dx) * 4)); continue; } await tusla('ArrowUp', 60); await sleep(250); } return false; };
  /* bir olay olana dek bekle (konuşma ve seçimleri ilerleterek) */
  const olana = async (kosul, sec = [], ms = 5000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { await ilerle(sec); if (await ev(`!!(${kosul}) && !Sahne.aktif && !Dunya.yazi && !Secenek.aktif`)) return true; await sleep(100); } return false; };
  const azalt = (tur, can) => ev(`(() => { const e = Dunya.varliklar.find(v => v.tur === ${JSON.stringify(tur)}); if (e) { e.can = Math.min(e.can, ${can}); e.fark = 2; } return !!e; })()`);
  /* boss'la dövüş: gerçek tuşla yaklaş ve vur; bitti koşulu ya da seçim çıkana dek */
  const boss = async (tur, bitti, sec = [], ms = 75000) => { const t0 = Date.now();
    while (Date.now() - t0 < ms) { const d = await durum(); if (d.y || d.a || d.s) { await ilerle(sec); }
      const h = await ev(`(() => { const e = Dunya.varliklar.find(v => v.tur === ${JSON.stringify(tur)}), m = Savas.oyuncuMerkez(Dunya); return { b: !!(${bitti}), dx: e ? e.merkez().gx - m.gx : 0, d: e ? e.durum : 'yok', z: (() => { const p = Dunya.p, o = Dunya.aktif, yy = e && e.merkez().gx > m.gx ? 1 : -1, on = Math.floor((yy > 0 ? p.x + p.w + 7 : p.x - 7) / TS); return o.solid(on, Math.floor((p.y + p.h - 4) / TS)); })(), suda: !!Dunya.p.suda, t: Dunya.p.durum === 'tutun' }; })()`);
      if (h.b) return true; const yon = h.dx > 0 ? 'ArrowRight' : 'ArrowLeft';
      if (h.t) { await tusla('ArrowUp'); continue; } if (h.suda || h.z && Math.abs(h.dx) > 30) { await bas(yon); await tusla('KeyZ', 160); await birak(yon); continue; }
      if (Math.abs(h.dx) > 30) { await bas(yon); await sleep(90); await birak(yon); } else { await tusla(yon, 20); await tusla('KeyX', 40); await sleep(60); } }
    yollar.push('\nBOSS ' + tur + ' bitmedi ' + await ev(`JSON.stringify(Dunya.varliklar.filter(v => v.tur === ${JSON.stringify(tur)}).map(e => [e.durum, e.can, e.canli]))`)); return false; };
  { const asil = R; R = new Proxy(asil, { set(o, k, v) { o[k] = v; if (v !== true && k !== 'garnizon_kapisi') throw new Error('durdu: ' + k); return true; } }); }      // ilk tıkanmada dur
  const hain = yari === 5.1 || yari === 6.1;
  if (yari === 5 || yari === 5.1) {
    R.kamyonet = await etkiles('koy_meydan', 37, 10, /kamyonet/) && await oldu('perde3_basladi') && await ev(`Dunya.aktif.id === 'fener_yol'`);
    // Eftu'nun bölümü: iki muhafız, üç iz, karar, çıkış
    R.eftu_bolumu = await git('fener_kulube', 4, 12) && await ev(`!!Dunya.kisa && Dunya.p.kim === 'eftu'`);
    R.eftu_defter = await kosu(1, `Dunya.p.x > 38.6 * TS`, 45000) && await dokun(40, `Anlati.oldu('secim:eftu_paket') && !Sahne.aktif && !Dunya.yazi`, [hain ? 'Yırt.' : 'Masada']);
    R.eftu_cikis = await kosu(1, `Dunya.p.x > 44.6 * TS || !Dunya.kisa`, 15000) && await dokun(46, `!Dunya.kisa`) && await olana(`!Dunya.kisa && Dunya.p.kim === 'goko'`);
    R.yuzlesme = await etkiles('fener_kulube', 20, 12, /ambalaj/, [hain ? 'Sormadın.' : 'Bilmiyordun.']) && await oldu('secim:eftu_yuzles');
    R.sofra = await git('fener_kiyi', 30, 12) && await git('fener_iskele', 28, 9) && await olana(`Anlati.oldu('secim:mete_sofra')`, [hain ? 'Bir sofraya' : 'Doydun']);
    R.depo = await etkiles('fener_depo', 24, 9, /fıçı/, [hain ? 'Benim' : 'Hepsi köye.']) && await oldu('secim:yag_deposu');
    if (hain) R.kayikci = await etkiles('fener_iskele', 28, 9, /Kayıkçı/, ['Karşıya', null]) && await ev(`Ani.h.verilen.length > 0 && Dunya.d.silahlar.includes('zipkin') && Dunya.aktif.id === 'fener_kule_dip'`);
    else R.deniz_kapisi = await etkiles('fener_iskele', 3, 12, /deniz kapısı/, ['Menteşeleri']) && await ev(`Dunya.kapiAcik('fener_iskele_T')`);
    R.gece = await git('fener_tepe', 17, 10) && await olana(`Anlati.oldu('gece_anlatti')`, ['Haklıydın', 'Beni de']);
    if (hain) await ev(`(Game.save.rupt.mete = Math.max(Game.save.rupt.mete || 0, 88), 1)`);                                    // önceki perdelerin seçimlerini temsil eder; eşik hesabı 'ihsim'de ölçülür
    R.alay = await git('fener_kule', 7, 37) && await olana(`Anlati.oldu('alay_goruldu')`) && await ev(`!!Dunya.kisa === ${hain}`);
    if (hain) R.mete_bolumu = await kosu(1, `Anlati.oldu('secim:mete_alay') && !Sahne.aktif && !Dunya.yazi`, 45000, ['Önce arabalar']) && await kosu(1, `Dunya.p.x > 58 * TS || !Dunya.kisa`, 12000) && (await tusla('ArrowUp'), await sleep(600), await ilerle()) && await ev(`!Dunya.kisa && Dunya.p.kim === 'goko'`);
    R.kule_dibi = await git('fener_kule_dip', 20, 12) && await olana(`Anlati.oldu('mete_yuzyuze')`, ['Dört çentik'], 9000) && await oldu(hain ? 'ihanet_mete' : 'mete_kaldi') && await ev(`Dunya.arkadasVar('mete') === ${!hain}`);
    await araBitir(hain ? 7 : 6);
  }
  if (yari === 6 || yari === 6.1) {
    R.yengec = await git('fener_magara', 8, 12) && await azalt('yengec', 3) && await boss('yengec', `Anlati.oldu('yengec_oldu')`);
    R.dalgic = await etkiles('fener_magara', 33, 3, /Dalgıç/) && await ev(`!!Dunya.d.esya.dalgic`);
    R.tahta = await etkiles('batik_meydan', 9, 6, /incele/) && await oldu('not_batik_meydan_1');
    R.muhtar = await git('batik_muhtar', 34, 12, [hain ? 'Söylemem.' : 'İlyas.']) && (await olana(hain ? `Anlati.oldu('muhtar_dovus')` : `Anlati.oldu('muhtar_bitti')`, [hain ? 'Söylemem.' : 'İlyas.'])) && (!hain || await azalt('muhtar', 7) && await boss('muhtar', `Anlati.oldu('muhtar_bitti')`, ['Defteri'], 60000)) && await oldu('muhtar_bitti');
    await ilerle(); R.kovalama_baslar = await git('fener_kiyi', 40, 12) && await olana(`Dunya.aktif.id === 'fener_kovala'`);
    R.kovalama = await kosu(1, `Anlati.oldu('kovalama_bitti')`, 75000) && await olana(`Dunya.aktif.id === 'fener_yol' && !!Anlati.h.kanit.gece_hesap`, [], 9000);
    R.koye_donus = await etkiles('fener_yol', 41, 12, /köye dön/) && await olana(`Anlati.oldu('perde3_koy')`, [hain ? 'Fenerde' : 'Meclis'], 12000);
    R.koyun_hali = await ev(`Aclik.hal === ${JSON.stringify(hain ? 'tarikat' : 'tok')}`);
    // kilitlenme yok: sondan köyün, ormanın ve Fener Burnu'nun odaları gezilir; kamyonet yeniden götürür
    R.sonra_gezilir = await git('koy_sokak', 10, 10) && await git('koy_bahce', 5, 10) && await etkiles('koy_meydan', 37, 10, /kamyonet/) && await ev(`Dunya.aktif.id === 'fener_yol'`);
  }
  if (yari === 4.5) {
    // Tosun Dede anlatır; Mete'nin kısa bölümü (gerçek tuşla baştan sona) ve kararı
    R.tosun = await etkiles('magara_tosun', 18, 15, /Tosun/) && await oldu('tosun_anlatti');
    R.mete_esik = await kosu(1, `Anlati.oldu('secim:mete_esik') && !Sahne.aktif && !Dunya.yazi && !Secenek.aktif`, 40000, ['Hayır.']) && await kos('secim:mete_esik=dinle');
    R.esik_cikis = await kosu(1, `Dunya.p.x > 40 * TS || !Dunya.kisa`, 15000) && await dokun(41, `!Dunya.kisa`) && await olana(`!Dunya.kisa && Dunya.p.kim === 'goko'`);
    // Yankı Çanı alınır, eşiğin batısındaki kristal duvar onunla kırılır
    R.can_alindi = await etkiles('magara_can', 17, 5, /./) && await ev(`!!Dunya.d.esya.can`);
    R.kristal_duvar = await git('magara_tosun', 2, 15) && await (async () => { const y = await ev(`Dunya.d.yuvalar.indexOf('can')`); if (y < 0) await ev(`(Dunya.d.yuvalar[1] = 'can', 1)`); await tusla('ArrowLeft', 30); await tusla(y === 0 ? 'KeyA' : 'KeyS', 80); await sleep(700); await ilerle(); return ev(`Dunya.kapiAcik('magara_tosun_Q')`); })();
    R.mezar = await git('magara_mezar', 15, 13) && await oldu('mezar_goruldu');
    // Duman: gerçek dövüş (canı indirilmiş), yıkılınca büyük seçim, köye dönüş, iki parçanın kararı
    R.duman_tanisti = await git('magara_duman', 8, 13, ['Kılıcını çek.']) && await oldu('duman_tanisti'); await azalt('duman', 12);
    R.duman = await boss('duman', `Anlati.oldu('perde2_koy')`, ['Bağışla.', 'Meclis', 'Meclis'], 80000) && await kos('secim:duman_karar=bagisla'); await ilerle(['Meclis', 'Meclis']);
    R.perde2_sonu = await ev(`Dunya.aktif.id === 'koy_meydan'`) && await kos('secim:parca_p2_karar=meclis');
    await araBitir(5);
  }
  if (yari === 4) {
    R.perde2_baslar = await git('magara_kuyu', 12, 17) && await oldu('perde2_basladi');
    R.usta = await etkiles('magara_kamp', 20, 11, /Usta/) && await oldu('usta_gordu');
    R.garnizon_kapisi = await etkiles('magara_garnizon_kapi', 24, 13, /kapı/, ['Menteşe']) && await ev(`Dunya.kapiAcik('magara_garnizon_kapi_T')`);
    R.halil = await etkiles('magara_garnizon', 8, 13, /Halil/, ['Miğferini']) ;
    R.emir_defteri = await etkiles('magara_garnizon', 26, 13, /defter/) && await ev(`!!Anlati.h.kanit.emir_defteri`);
    R.kerim = await git('magara_sumuk', 12, 13) && await azalt('kerim', 4) && await boss('kerim', `Anlati.oldu('secim:kerim')`, ['Bağla.']) && await kos('secim:kerim=duman');
    R.kenan = await git('magara_ocak', 4, 13) && await azalt('kenan', 3) && await boss('kenan', `Dunya.varliklar.some(v => v.tur === 'kenan' && v.durum === 'sersem') || Anlati.oldu('kenan_cizim')`);
    await araBitir(4);
  }
}
/* Kayıt ekranı. Tarayıcının kendi localStorage'ı kullanılır (test profili; oyuncunun kayıtlarına dokunmaz); sonunda eski hâline döner. */
async function yuvaTesti() {
  const t0y = Date.now(), R = new Proxy({}, { set(o, k, v) { o[k] = v; if (process.env.YT_IZ) console.error(((Date.now() - t0y) / 1000).toFixed(1), k, v); return true; } }), ara = n => JSON.parse(readFileSync(ARA(n), 'utf8')).save, V3 = 'yildiz-tasi-v3', K = n => n === 1 ? V3 : V3 + '-yuva' + n, tus_ = async (code, n = 1) => { for (let i = 0; i < n; i++) { await bas(code); await sleep(45); await birak(code); await sleep(45); } };
  const J = JSON.stringify, ham = n => ev(`localStorage.getItem(${J(K(n))})`), hepsi = () => ev(`JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])))`).then(JSON.parse);
  const ac = async () => { await cmd('Page.navigate', { url: 'about:blank' }); await sleep(100); const e0 = errors.length; await cmd('Page.navigate', { url: 'file:///' + ROOT + '/index.html' }); for (let i = 0; i < 60; i++) { await sleep(150); if (await ev(`typeof Game === 'object' && Game.t > 5`) === true) break; } await ev(`(Sound.muted = true, window.focus(), Input.clear(), 1)`); return errors.length === e0 && await ev(`Game.scene === 'title'`); };
  const kur = async o => { await ev(`(() => { localStorage.clear(); const o = ${J(o)}; for (const k in o) localStorage.setItem(k, o[k]); window.onbeforeunload = null; return 1; })()`); return ac(); };
  const ekran = async () => { await tus_('Enter'); await sleep(80); return ev(`Game.scene === 'yuva'`); }, git = async n => { for (let i = 0; i < 12 && await ev(`YuvaEkrani.sec`) !== n - 1; i++) await tus_('ArrowDown'); return ev(`YuvaEkrani.sec === ${n - 1}`); };
  const sahne = () => ev(`Game.scene`), S = () => ev(`({ menu: YuvaEkrani.menu && YuvaEkrani.menu.sec, onay: YuvaEkrani.onay && { sec: YuvaEkrani.onay.sec, b: YuvaEkrani.onay.baslik, s: YuvaEkrani.onay.satirlar }, mesaj: YuvaEkrani.mesaj && YuvaEkrani.mesaj.metin })`);
  const ayni = (a, b, haric = []) => Object.keys({ ...a, ...b }).filter(k => (k === V3 || k.startsWith(V3 + '-yuva') || k.startsWith('yildiz-tasi-arsiv') || k === 'yildiz-tasi-v2') && !k.includes('yedek') && !haric.includes(k)).every(k => a[k] === b[k]);
  const baslikta = async () => { for (let i = 0; i < 40; i++) { if (await ev(`Game.scene === 'title' && !Game.trans`)) return true; await sleep(60); } return false; };      // geçiş animasyonu bitsin
  const iz = async a => { if (process.env.YT_IZ) console.error(a, await ev(`JSON.stringify([Game.scene, Dunya.durdu, Dunya.dsec, !!Dunya.yazi, !!Sahne.aktif, !!Secenek.aktif, Dunya.harita])`)); };
  const menude = async () => { await iz('menude'); await tus_('Escape'); await iz('esc'); await tus_('ArrowUp'); await tus_('Enter'); return baslikta(); };     // Esc, en alttaki 'Ana menüye dön'
  const kutu = await ev(`(() => { const r = document.getElementById('game').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()`), P = (x, y) => ({ x: kutu[0] + x * kutu[2] / 640, y: kutu[1] + y * kutu[3] / 360 });
  const fare = async (x, y) => { const p = { ...P(x, y), button: 'left', clickCount: 1 }; await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', ...p }); await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p }); };
  const dokunus = async (x, y) => { await cmd('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [P(x, y)] }); await sleep(40); await cmd('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(90); };
  const goruntu = async ad => { await sleep(120); await canvasShot('yuva_' + ad); };
  const v2 = J({ step: 12, avo: 77, best: { '1-1': { avos: 30 } }, lives: 2 }), koru = { 'yildiz-tasi-v2': v2, 'yildiz-tasi-arsiv-v2': v2 }, asil = await hepsi();
  const zamanli = (n, z) => { const s = ara(n); s.world.zaman = z; delete s.world.sure; s.world.ver = 3; s.eskiKayit = { arsiv: 'yildiz-tasi-arsiv-v2', goruldu: true }; return J(s); }, A = zamanli(5, '2026-12-20 21:14'), B = zamanli(3, '2026-12-21 09:02'), C = zamanli(7, '2026-12-22 18:40'), uc = { [K(1)]: A, [K(2)]: B, [K(3)]: C, 'yildiz-tasi-yuva': '2', ...koru };
  try {
    R.acilis = await kur(uc) && await ekran() && await ev(`YuvaEkrani.sec === 1 && YuvaEkrani.ozet.length === 8`);
    R.eski_uc_kayit_dokunulmadi = ayni(uc, await hepsi()); await goruntu('1_liste');
    // tuşlar: menü 'Devam et'te açılır; onay 'Vazgeç'te durur; art arda Enter silmez
    await tus_('Enter'); R.menu_devamda = (await S()).menu === 0; await goruntu('2_menu'); await tus_('ArrowDown', 3); await tus_('Enter'); const o1 = (await S()).onay;
    R.onay_vazgecte = !!o1 && o1.sec === 0 && /2\. yuva/.test(o1.b) && /1\. perde/.test(o1.s[0]) && /2026-12-21/.test(o1.s[0]); await goruntu('3_onay');
    await tus_('Enter', 9); R.art_arda_enter_silmez = ayni(uc, await hepsi()) && (await sahne()) === 'yuva';
    if (!(await S()).onay) await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); let h = await hepsi(); R.sil = h[K(2)] === undefined && ayni(uc, h, [K(2)]) && /silindi/.test((await S()).mesaj); await goruntu('4_silindi');
    // geri al: en alttaki satır (birinciden yukarı)
    await git(1); await tus_('ArrowUp'); await tus_('Enter'); R.geri_al = ayni(uc, await hepsi()) && /2\. yuvaya geri/.test((await S()).mesaj);
    await git(1); await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); h = await hepsi(); R.kopyala = h[K(4)] === A && ayni(uc, h, [K(4)]) && await ev(`YuvaEkrani.sec === 3`); await goruntu('5_kopya');
    // baştan başla: onayda Enter'lar silmez, sonra sıfırlanır ve oyun açılır
    await git(3); await tus_('Enter'); await tus_('ArrowDown', 2); await tus_('Enter'); await tus_('Enter', 4); R.bastan_enter_silmez = (await ham(3)) === C; if (!(await S()).onay) await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); await sleep(300);
    h = await hepsi(); R.bastan = (await sahne()) === 'dunya' && await ev(`Kayit.yuva === 3 && Anlati.h.perde === 1 && !Dunya.d.esya.fener && Dunya.d.sureEksik === false`) && ayni({ ...uc, [K(4)]: A }, h, [K(3)]) && h[K(3)] !== C;
    await sleep(1300); R.sure_sayar = await ev(`Dunya.d.sure >= 1`);
    await ev(`(Sahne.sifirla(), Secenek.sifirla(), Dunya.yazi = null, Dunya.kuyruk = [], 1)`); R.menuye_doner = await menude(); const c2 = await ham(3);
    await ekran(); await git(1); await tus_('ArrowUp'); await tus_('Enter'); h = await hepsi(); R.dolu_yuvadan_geri_al = h[K(5)] === C && h[K(3)] === c2 && ayni({ ...uc, [K(4)]: A }, h, [K(3), K(5)]); await goruntu('6_dolu_geri_al');
    // boş yuvada Enter: yeni yolculuk
    await git(6); await tus_('Enter'); await sleep(300); const once6 = h; h = await hepsi(); R.yeni_yolculuk = (await sahne()) === 'dunya' && await ev(`Kayit.yuva === 6`) && !!h[K(6)] && ayni(once6, h, [K(6)]);
    // durdur menüsü: aynı onay, yedek
    await ev(`(Sahne.sifirla(), Secenek.sifirla(), Dunya.yazi = null, Dunya.kuyruk = [], Anlati.h.akce = 77, 1)`); await tus_('Escape'); await goruntu('7_durdur'); await tus_('ArrowUp', 2); await tus_('Enter'); R.durdur_onay = await ev(`!!Dunya.onay && Dunya.onay.sec === 0 && /6\\. yuva/.test(Dunya.onay.baslik)`); await goruntu('8_durdur_onay');
    await tus_('Enter', 4); R.durdur_enter_silmez = await ev(`Anlati.h.akce === 77 && Dunya.durdu`); if (!(await ev(`!!Dunya.onay`))) await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); await sleep(250);
    R.durdur_bastan = await ev(`Anlati.h.akce !== 77 && !Dunya.durdu && Kayit.yuva === 6 && JSON.parse(Kayit.silinenler().pop().ham).hikaye.akce === 77`) && ayni(once6, await hepsi(), [K(6)]);
    R.menu_prototipsiz = await ev(`Dunya.DURDUR.every(x => !/prototip/i.test(x)) && Dunya.DURDUR.includes('Yolculuğu baştan başlat')`);
    // eski kayda devam: süre 'bilinmiyor', göçle eklenir; sonra son kullanılan yuva silinir, sayfa yenilenir
    await ev(`(Sahne.sifirla(), Secenek.sifirla(), Dunya.yazi = null, Dunya.kuyruk = [], 1)`); await menude(); await ekran(); R.sure_bilinmiyor = await ev(`YuvaMetin.sure(Kayit.ozet(1)) === 'bilinmiyor' && YuvaMetin.sure(Kayit.ozet(6)) !== 'bilinmiyor'`); R.yanindakiler = await ev(`YuvaMetin.yanindakiler(Kayit.ozet(5)) === 'Eftu, Eşref' && YuvaMetin.yanindakiler(Kayit.ozet(1)) === 'Eftu, Mete, Eşref'`);
    await git(1); await tus_('Enter', 2); await sleep(300); R.devam = (await sahne()) === 'dunya' && await ev(`Kayit.yuva === 1 && Dunya.d.sureEksik === true && Anlati.h.perde >= 2`);
    await ev(`(Sahne.sifirla(), Secenek.sifirla(), Dunya.yazi = null, Dunya.kuyruk = [], 1)`); await menude(); await ekran(); await git(1); await tus_('Enter'); await tus_('ArrowDown', 3); await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); R.son_kullanilan_silinir = (await ham(1)) === null;
    await tus_('Escape'); await baslikta(); await tus_('KeyM'); R.ses_silineni_geri_yazmaz = await ev(`Kayit.ozet(1).bos && !JSON.parse(Kayit.store.get(SAVE_KEY) || '{}').world`); R.silinince_acilir = await ac() && await ekran() && await ev(`Kayit.ozet(1).bos`); await tus_('Enter'); await sleep(250); R.silinen_yuvada_yeni = (await sahne()) === 'dunya';
    // bozuk, yalnız eski oyun, eski sürüm, yeni sürüm: silinir, geri alınır, açılır
    const bozuk = '{"ver":2,"world":{', eski = J({ ver: 2, step: 9, avo: 40, best: { '1-1': { avos: 3 } } }), v1 = J({ ver: 1, step: 0, dunya: { ver: 1, gezilen: { kamp: true }, kapilar: {}, adlar: [] } }), yeni = J({ ver: 9, world: { x: 1 } }), T = { [K(1)]: bozuk, [K(2)]: eski, [K(3)]: v1, [K(4)]: yeni, [K(5)]: '[1,2]', 'yildiz-tasi-yuva': '1', ...koru };
    R.bozukla_acilir = await kur(T) && ayni(T, await hepsi()); await ekran(); await goruntu('9_bozuk');
    for (const n of [1, 2, 3, 4, 5]) { await git(n); await tus_('Enter'); await tus_('ArrowDown', 3); await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); const s = (await ham(n)) === null && ayni(T, await hepsi(), [K(n)]); await git(1); await tus_('ArrowUp'); await tus_('Enter'); R['ozel_sil_geri_' + n] = s && ayni(T, await hepsi()); }
    for (const n of [1, 2, 3, 4, 5]) { if ((await sahne()) !== 'yuva') await ekran(); await git(n); await tus_('Enter', 2); await sleep(250); h = await hepsi();
      R['ozel_acilir_' + n] = (await sahne()) === 'dunya' && await ev(`Kayit.yuva === ${n}`) && (![1, 4, 5].includes(n) || Object.keys(h).some(k => k.startsWith('yildiz-tasi-karantina') && h[k] === T[K(n)])) && (n !== 2 || JSON.parse(h[K(2)]).step === 9);
      await ev(`(Sahne.sifirla(), Secenek.sifirla(), Dunya.yazi = null, Dunya.kuyruk = [], 1)`); await menude(); }
    R.arsiv_dokunulmadi = (h = await hepsi(), h['yildiz-tasi-v2'] === v2 && h['yildiz-tasi-arsiv-v2'] === v2 && Object.keys(h).filter(k => k.startsWith('yildiz-tasi-arsiv')).length === 1);
    // depolama dolu: gerçekten doldur; silinmez, söylenir. Boş yuva yokken kopya ve geri alma
    await kur(uc); await ekran(); await ev(`(() => { let b = 1 << 20; while (b >= 1) { try { localStorage.setItem('dolgu', (localStorage.getItem('dolgu') || '') + 'x'.repeat(b)); } catch (_) { b >>= 1; } } return 1; })()`);
    await git(2); await tus_('Enter'); await tus_('ArrowDown', 3); await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); R.dolu_depoda_silmez = ayni(uc, await hepsi()) && /Depolama dolu/.test((await S()).mesaj); await goruntu('10_depo_dolu');
    await git(1); await tus_('Enter'); await tus_('ArrowDown', 2); await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); R.dolu_depoda_bastan_baslamaz = ayni(uc, await hepsi()) && (await sahne()) === 'yuva';
    await git(1); await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); R.dolu_depoda_kopya_yok = ayni(uc, await hepsi()) && /Depolama dolu/.test((await S()).mesaj);
    const sekiz = { ...koru, 'yildiz-tasi-yuva': '8' }; for (let n = 1; n <= 8; n++) sekiz[K(n)] = [A, B, C][n % 3]; sekiz[V3 + '-silinen'] = J([{ yuva: 2, ham: B, zaman: 'z' }]); await kur(sekiz); await ekran();
    R.sekizinci_gorunur = await ev(`YuvaEkrani.sec === 7 && YuvaEkrani.ust === 4`); await tus_('Enter'); await tus_('ArrowDown'); await tus_('Enter'); R.bos_yoksa_soyler = /Boş yuva yok/.test((await S()).mesaj) && ayni(sekiz, await hepsi()); await goruntu('11_sekiz_dolu');
    await tus_('ArrowDown'); await tus_('Enter'); R.geri_alacak_yer_yok = /Boş yuva yok/.test((await S()).mesaj) && ayni(sekiz, await hepsi()) && await ev(`Kayit.silinenler().length === 1`);
    // fare: ok kaydırır, satır menü açar, 'Sil'e çift tıklama silmez, sonra onaylanınca siler; dokunma ve tekerlek
    await kur(uc); await fare(320, 210); await sleep(90); R.fare_menuden = (await sahne()) === 'yuva'; await fare(591, 260); await sleep(80); R.fare_ok = await ev(`YuvaEkrani.sec === 2`);
    await fare(300, 130); await sleep(90); R.fare_satir = (await S()).menu === 0; await fare(320, 231); await sleep(30); await fare(320, 231); await fare(320, 268); await sleep(120); R.cift_tik_silmez = ayni(uc, await hepsi()) && !!(await S()).onay;
    await sleep(300); await fare(320, 268); await sleep(100); R.fare_siler = (await ham(2)) === null && ayni(uc, await hepsi(), [K(2)]);
    await dokunus(300, 294); R.dokunma_geri_alir = ayni(uc, await hepsi()); await dokunus(300, 70); R.dokunma_menu = (await S()).menu === 0; await dokunus(320, 259); R.dokunma_vazgec = (await S()).menu === null && ayni(uc, await hepsi());
    await cmd('Input.dispatchMouseEvent', { type: 'mouseWheel', ...P(300, 150), deltaX: 0, deltaY: 100 }); await sleep(120); R.tekerlek = await ev(`YuvaEkrani.sec === 1`);
    // yalnız fareyle: yeni yolculuk, önsözün konuşmaları ve ilk seçim (kilitli isim açıklama verir, Göko seçilir); sonra oyuncu serbest
    await fare(300, 240); await sleep(400); const secKutu = i => ev(`(() => { const k = Secenek.aktif && Secenek.aktif.kutu; return k ? [k[${i}][0] + 60, k[${i}][1] + 12] : null; })()`);
    for (let i = 0; i < 80 && !(await ev(`!!Secenek.aktif`)); i++) { await fare(320, 300); await sleep(70); } await sleep(300);
    await fare(...((await secKutu(1)) || [0, 0])); await sleep(90); R.kilitli_secenek_aciklar = await ev(`!!Secenek.aktif && Secenek.aktif.uyariT > 0`); await goruntu('12_lider_secimi');
    await fare(...((await secKutu(0)) || [0, 0])); await sleep(120); R.fareyle_secim = await ev(`Anlati.kosul('secim:lider=goko') && !Secenek.aktif`);
    for (let i = 0; i < 40 && await ev(`!!(Dunya.yazi || Sahne.aktif)`); i++) { await fare(320, 300); await sleep(70); } const px = await ev(`Dunya.p.x`); await bas('ArrowRight'); await sleep(400); await birak('ArrowRight'); R.fareyle_onsoz_biter = await ev(`Dunya.p.x > ${px} + 10`);
    // bir karede hata çıkarsa oyun donmaz, ekranda yazar
    { const e0 = errors.length; await ev(`(() => { const a = Dunya.adim; Dunya.adim = function () { Dunya.adim = a; throw new Error('deneme hatası'); }; return 1; })()`); await sleep(200); const t1 = await ev(`Dunya.t`); await sleep(200); R.hata_dondurmaz = await ev(`Dunya.t > ${t1} && Game.sonHata === 'deneme hatası' && Game.hataT > 0`) && errors.length === e0 + 1; errors.length = e0; }
    await ev(`(Kayit.kilit = null, YuvaEkrani.yenile(), 1)`);
    // yazılar tuvalden taşmaz: en uzun yer adlarıyla her satır ve kutu
    R.yazi_tasmaz = await ev(`(() => { const L = [], as = window.text; window.text = (c, s, x, y, size, col, al = 'left', w = 600) => { c.font = w + ' ' + size + 'px ' + FONT; const g = c.measureText(s).width, a = al === 'center' ? x - g / 2 : al === 'right' ? x - g : x; if (a < 4 || a + g > 636 || y > 356) L.push(s); };
      const oz = YuvaEkrani.ozet; try { for (const id in Dunya.odalar) { const o = { bos: false, dunya: true, oda: id, perde: 3, zaman: '2026-12-22 18:40', sure: 359940, sureEksik: true, fate: null }; YuvaEkrani.ozet = Array(8).fill(o); YuvaEkrani.silinen = { yuva: 8, ozet: o }; YuvaEkrani.draw(ctx); YuvaEkrani.onay = OnayKutusu.yap(YuvaEkrani.soru(8, 'baştan başlasın mı?', 'Baştan başla', () => 1, o)); YuvaEkrani.draw(ctx); YuvaEkrani.onay = null; } } finally { window.text = as; YuvaEkrani.yenile(); } window.__tasan = L; return L.length === 0; })()`);
    if (R.yazi_tasmaz !== true) R['tasan_' + await ev(`(window.__tasan || []).slice(0, 3).join(' | ')`)] = false;
  } catch (e) { R.istisna = e.message; }
  await kur(asil); for (const f of files) await ev(readFileSync(`${ROOT}/test/${f}.js`, 'utf8') + ';"ok"');
  return R;
}
async function klavyeTesti() {
  const R = {};
  await cmd('Page.bringToFront'); await ev(`(window.focus(), Input.clear(), 1)`);
  // 1) Fısıltı Ormanı: her tuş, dünya donukken (girdi tüketilmesin) girdiOku'da doğru alanı açar, bırakınca kapanır
  await ev(`(Game.instant = true, Game.trans = null, Dunya.testBaslat(Dunya.testOdalari()[0], { sifirla: true }), Dunya.testDondur = true, Game.instant = false, 1)`);
  const DUNYA = [
    ['KeyZ', 'g.ziplaBasili'], ['Space', 'g.ziplaBasili'], ['KeyX', 'g.vurBasili'], ['KeyC', "Input.held('kac')"], ['ShiftLeft', "Input.held('kac')"],
    ['KeyA', 'g.arac1Basili && !g.sol'], ['KeyS', 'g.arac2Basili && !g.asagi'], ['KeyQ', "Input.held('efsun')"], ['Tab', "Input.held('harita')"],
    ['ArrowUp', 'g.yukariBasili'], ['ArrowDown', 'g.asagi'], ['ArrowLeft', 'g.sol'], ['ArrowRight', 'g.sag'], ['Escape', "Input.held('pause')"], ['KeyP', "Input.held('pause')"],
    ['KeyV', "Input.held('karsila')"], ['KeyH', "Input.held('karsila')"], ['KeyJ', 'g.vurBasili'], ['KeyK', 'g.ziplaBasili'], ['KeyL', "Input.held('kac')"], ['KeyU', 'g.arac1Basili && !g.sol'], ['KeyI', 'g.arac2Basili'], ['KeyO', "Input.held('efsun')"],
  ];
  for (const [code, kosul] of DUNYA) {
    await bas(code);
    const acik = await ev(`(() => { const g = Dunya.girdiOku(); return !!(${kosul}); })()`);
    await birak(code);
    const kapali = await ev(`Input.down.size === 0`);
    R['dunya_' + code] = acik === true && kapali === true;
  }
  // 2) çalışan oyun döngüsü: tuşa basınca dünyanın kendi karesi o girdiyi alır (Dunya.adim'e gelen girdi kaydedilir)
  await ev(`(Dunya.testDondur = false, window.__iz = new Set(), window.__adim = Dunya.adim, Dunya.adim = function (g) { const G = g || this.girdiOku();
    for (const k in G) if (G[k] === true) __iz.add(k); return __adim.call(this, G); }, 1)`);
  for (const [code, alan] of [['KeyZ', 'zipla'], ['KeyX', 'vur'], ['KeyC', 'kac'], ['KeyV', 'karsila'], ['KeyA', 'arac1'], ['KeyS', 'arac2'], ['KeyQ', 'efsun'], ['ArrowUp', 'yukari'], ['ArrowRight', 'sag']]) {
    await ev(`(Input.clear(), __iz.clear(), Dunya.harita = Dunya.durdu = Dunya.tuslar = false, Dunya.yazi = null, Dunya.kuyruk = [], 1)`);   // donuk kısımdan kalan tek basışlar (hit) da silinsin
    await bas(code); await sleep(150); await birak(code); await sleep(50);
    R['dongu_' + code + '_' + alan] = await ev(`__iz.has(${JSON.stringify(alan)})`);
  }
  await ev(`(Dunya.adim = __adim, Input.clear(), Dunya.harita = Dunya.durdu = Dunya.tuslar = false, Dunya.yazi = null, Dunya.kuyruk = [], 1)`);
  const durum = async (code, ifade) => { await bas(code); await sleep(120); await birak(code); await sleep(60); return ev(ifade); };
  R.dongu_Tab_harita_acar = await durum('Tab', `Dunya.harita === true`);
  R.dongu_Tab_harita_kapar = await durum('Tab', `Dunya.harita === false`);
  R.dongu_Esc_menu_acar = await durum('Escape', `Dunya.durdu === true`);
  R.dongu_Esc_menu_kapar = await durum('Escape', `Dunya.durdu === false`);
  // 2b) HİS TURU 1 eylemleri gerçek tuşla: ↓ basılı merhem, C içinde X atılma kesiği, Eşref X basılı delici, menüden kahraman denemesi
  await ev(`(Input.clear(), Dunya.testBaslat(Dunya.testOdalari()[0], { sifirla: true }), Dunya.p.can = 1, Dunya.d.merhem = 1, Dunya.yazi = null, Dunya.kuyruk = [],
    window.__sald = [], window.__baslat = Savas.baslat, Savas.baslat = function (D, ad) { __sald.push(ad); return __baslat.call(this, D, ad); }, 1)`);
  await bas('ArrowDown'); await sleep(1100); await birak('ArrowDown'); await sleep(60);
  R.his_asagi_basili_merhem = await ev(`Dunya.p.can === 1 + HIS_AYAR.iyilesme.merhemCan && Dunya.d.merhem === 0`);
  for (let i = 0; i < 3 && !(await ev(`__sald.includes('atilma')`)); i++) { await bas('KeyC'); await sleep(50); await bas('KeyX'); await sleep(40); await birak('KeyX'); await birak('KeyC'); await sleep(600); }      // kaçış 16 kare sürer: yük altında kaçan basış yeniden denenir
  R.his_kacista_x_atilma = await ev(`__sald.includes('atilma')`);
  await ev(`(Dunya.p = Object.assign(new Lider(Dunya.p.x, Dunya.p.y, 'esref'), { safe: Dunya.p.safe }), __sald.length = 0, 1)`); await sleep(100);
  await bas('KeyX'); await sleep(1400); await birak('KeyX'); await sleep(100);   // ilk basış atar, basılı kalınca dolar
  R.his_esref_basili_x_delici = await ev(`__sald.includes('delici')`);
  await ev(`(Savas.baslat = __baslat, Input.clear(), Dunya.testBaslat(Dunya.testOdalari()[0], { sifirla: true }), Dunya.yazi = null, Dunya.kuyruk = [], 1)`);
  await durum('Escape', `Dunya.durdu`);
  const sira = await ev(`Dunya.DURDUR.indexOf('Kahraman denemesi')`);
  for (let i = 0; i < sira; i++) { await bas('ArrowDown'); await sleep(50); await birak('ArrowDown'); await sleep(50); }
  await bas('Enter'); await sleep(60); await birak('Enter'); await sleep(400);
  R.his_menuden_deneme_secimi = await ev(`!!Secenek.aktif && Secenek.aktif.L.length === 4`);
  await bas('ArrowDown'); await sleep(60); await birak('ArrowDown'); await sleep(60);                 // ikinci: Mete
  await bas('Enter'); await sleep(60); await birak('Enter');
  let mete = false; for (let i = 0; i < 40 && !mete; i++) { await sleep(150); mete = await ev(`Dunya.p.kim === 'mete' && !!Dunya.kisa && Dunya.kisa.deneme`); }
  R.his_menuden_mete_denemesi = mete;
  await ev(`(Dunya.kisa = null, Sahne.sifirla(), Telsiz.sifirla(), Input.clear(), 1)`);
  // 3) eski oyun (arşiv): A düzeni ve B düzeni eski eylemleri basar; ok tuşu oyuncuyu gerçekten yürütür
  await ev(`(Input.clear(), Game.instant = true, Game.trans = null, Game.save.lives = 3, Game.levelId = '1-1', Game.sel = 0, Game.startLevel(), Game.instant = false, 1)`);
  const ESKI = [['KeyZ', 'jump'], ['KeyX', 'attack'], ['KeyC', 'skill'], ['KeyV', 'swap'], ['KeyK', 'jump'], ['KeyJ', 'attack'], ['KeyL', 'skill'], ['KeyU', 'swap'],
    ['KeyA', 'left'], ['KeyD', 'right'], ['KeyW', 'up'], ['KeyS', 'down'], ['Tab', 'swap'], ['Enter', 'ok'], ['Digit1', 'c1']];
  for (const [code, a] of ESKI) { await bas(code); R[`eski_${code}_${a}`] = await ev(`Input.held(${JSON.stringify(a)})`); await birak(code); }
  const x0 = await ev(`Game.scene === 'play' && Game.play ? Game.play.p.x : null`);
  await bas('ArrowRight'); await sleep(400); await birak('ArrowRight');
  const x1 = await ev(`Game.play ? Game.play.p.x : null`);
  R.eski_sag_ok_yurutur = typeof x0 === 'number' && x1 > x0 + 4;
  R.son_temiz = await ev(`Input.down.size === 0`);
  await ev(`(Input.clear(), Game.instant = true, Game.trans = null, Game.play = null, Game.toTitle(), Game.instant = false, 1)`);
  return R;
}

/* statik kaynak taraması (tarayıcısız): yeni dünya dosyaları eski oyunun metin tablolarını kullanmaz; Phase 4 dosyaları Phase 3'ün his tablolarına yazmaz;
   kod (yorumlar hariç) yasak sözcük içermez. */
function statikTarama() {
  const R = {}, dir = ROOT + '/js/dunya/', dosyalar = readdirSync(dir).filter(f => f.endsWith('.js'));
  const kod = f => readFileSync(dir + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const FAZ4 = ['hikaye_ayar.js', 'hikaye_veri.js', 'anlati.js', 'kirilma.js', 'kisi.js', 'kisi_veri.js', 'itibar.js', 'ekonomi.js', 'omurga.js', 'ihanet.js', 'son.js', 'gorev.js', 'defter.js'];
  const eskiGlobal = /\b(QUIPS|LAKAP|BANTER|WIND_LINES|SHOP_TALK|STORY|DLG|MEM_PAST|MEM_FINAL|NPC_DATA|ILISKI_[A-Z]+|REL|MEM)\b/;
  R.yeni_dunya_eski_metin_kullanmaz = dosyalar.every(f => !eskiGlobal.test(kod(f)) || (R['eski_' + f] = (kod(f).match(eskiGlobal) || [])[0], false));
  const yazma = /\b(Lider\.HIZ|Lider\.KAHRAMAN|SALDIRI|ARAC|DUSMAN|EFSUN|KEYMAP)(\.[\w$]+|\[[^\]]+\])+\s*(=[^=]|\+=|-=)|\b(YAG_MAX|YAG_HIZ|SARJ_SURE)\s*=[^=]/;
  R.faz4_his_degerlerine_yazmaz = FAZ4.every(f => existsSync(dir + f) && !yazma.test(kod(f)));
  R.faz4_dosyalari_var = FAZ4.every(f => existsSync(dir + f));
  const yasak = /avokado|ponçik|tatlış|şapşal|hihi|haha|kıkır/i;
  R.kodda_yasak_sozcuk_yok = dosyalar.every(f => !yasak.test(kod(f)));
  return R;
}
const DEFAULT = ['flow', 'mem', 'npc', 'rel', 'feas', 'kayit', 'dunya', 'savas', 'anlati', 'kisi', 'grup', 'ihanet', 'ihsim', 'metin', 'statik', 'his', 'dilim', 'derin', 'saglam', 'boss', 'sdenge', 'kirsim', 'fsilah', 'fdusman', 'feftu', 'fhikaye', 'fmete', 'fgorev', 'fmuhtar', 'faclik', 'klavye', 'yuva', 'oynanis1', 'oynanis1b', 'oynanis2', 'oynanis3', 'oynanis4', 'oynanis4b', 'oynanis5', 'oynanis5h', 'oynanis6', 'oynanis6h', 'fps1', 'fps2', 'shots1', 'shots2'];       // shots1: başlık ve odaların ilk yarısı; shots2: öbür yarısı ve sahneler (shots: ikisi)
/* argümansız koşu: birbirinden bağımsız takımlar ayrı süreç, ayrı tarayıcı, ayrı port ve çıktı klasöründe aynı anda koşar; sonuç tek raporda birleşir.
   Bütün takımlar aynen koşar. Tek süreçte sırayla koşmak için: node test/run.mjs sirali */
/* en çok ES grup aynı anda (gerçek tuşlu oyunlar gerçek zamanlıdır: işlemci boğulursa yanlış kalır); uzunlar önce başlar */
const ES = Math.max(4, Math.min(9, Math.floor(cpus().length * 0.6)));
const GRUPLAR = [['oynanis5h'], ['oynanis6h'], ['oynanis1'], ['oynanis6'], ['oynanis4b'], ['oynanis2'], ['oynanis1b'], ['oynanis5'], ['oynanis3', 'klavye'], ['yuva'], ['oynanis4'], ['fps1'], ['fps2'], ['dunya'], ['boss', 'derin', 'sdenge'], ['saglam'], ['shots1'], ['shots2']]; GRUPLAR.push(DEFAULT.filter(k => !GRUPLAR.flat().includes(k)));
if (process.argv.length <= 2) {
  const t0 = Date.now(); mkdirSync(OUT, { recursive: true });
  // kare süresi ölçümü öbür takımlarla işlemciyi paylaşırsa yanlış çıkar: ikinci aşamada koşar (dunya'nın içinde de bir süre ölçütü var)
  const kos = async (G, en = ES) => { const sonuc = [], sira = G.map((g, i) => [g, i]), isci = async () => { while (sira.length) { const [g, i] = sira.shift(); sonuc[i] = await tek(g, i); } }; await Promise.all(Array.from({ length: Math.min(en, G.length) }, isci)); return sonuc; };
  const tek = (g, i) => new Promise(coz => {
    const out = g[0].startsWith('shots') ? OUT : `${OUT}/grup_${g[0]}`, c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...g], { env: { ...process.env, YT_OUT: out, YT_PORT: String(PORT + 500 + i) } });
    let s = ''; c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d); c.on('close', kod => coz({ g, kod, s, out })); });
  const fpsMi = g => g[0].startsWith('fps') || g[0] === 'dunya', tusMu = g => g[0].startsWith('oynanis') || g[0] === 'yuva',
    // gerçek zamanlı tuş testleri kendi aşamasında: işlemciyi dolduran takımlarla (boss botu, erişim araması, görüntüler) birlikte koşunca basışlar kaçıyordu
    L = [...await kos(GRUPLAR.filter(tusMu), Math.max(3, Math.min(7, Math.floor(cpus().length * 0.45)))), ...await kos(GRUPLAR.filter(g => !tusMu(g) && !fpsMi(g))), ...await kos(GRUPLAR.filter(fpsMi))];
  const eksik = DEFAULT.filter(k => !GRUPLAR.some(g => g.includes(k))), gecti = !eksik.length && L.every(x => x.kod === 0);
  const govde = L.map(x => x.s.trim()).join('\n') + (eksik.length ? `\n✗ koşulmayan takım: ${eksik}` : ''), sure = ((Date.now() - t0) / 1000).toFixed(1);
  writeFileSync(OUT + '/rapor.md', `# Test raporu\n\nTarih: ${new Date().toISOString()} · süre ${sure} sn · sonuç: **${gecti ? 'GEÇTİ' : 'KALDI'}**\n\n` + govde.split('\n').map(s => '- ' + s).join('\n') + '\n');
  console.log(govde + `\nTOPLAM: ${sure} sn · Sonuç: ${gecti ? 'GEÇTİ' : 'KALDI'}`); process.exit(gecti ? 0 : 1);
}
const ifadeI = process.argv.indexOf('--ifade'), IFADE = ifadeI >= 0 ? process.argv[ifadeI + 1] : null;   // ayıklama: tek ifade değerlendir, sonucu yaz
let which = IFADE ? ['-'] : process.argv.slice(2);
if (!which.length || which[0] === 'sirali') which = DEFAULT;
else if (which.includes('hepsi')) which = [...DEFAULT, 'sim'];

/* ---------------- Tarayıcı ---------------- */
if (!EDGE) { console.error('Edge/Chrome bulunamadı. EDGE ortam değişkeniyle yolu ver.'); process.exit(2); }
mkdirSync(OUT, { recursive: true }); mkdirSync(PROFILE, { recursive: true });
const br = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check',
  '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--window-size=1400,900', 'about:blank'], { stdio: 'ignore' });
let ws;
const finish = code => {
  try { ws && ws.close(); } catch { }
  try { br.kill(); } catch { }
  setTimeout(() => { try { rmSync(PROFILE, { recursive: true, force: true }); } catch { } process.exit(code); }, 600);
};
process.on('uncaughtException', e => { console.error('Koşucu hatası:', e); finish(2); });

let tabs;
for (let i = 0; i < 75; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (tabs.find(t => t.type === 'page')) break; } catch { } await sleep(200); }
if (!tabs) { console.error('Tarayıcıya bağlanılamadı (port ' + PORT + ').'); finish(2); await sleep(5000); }
ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errors = [], logs = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled') { const t = m.params.type, s = m.params.args.map(a => a.value ?? a.description).join(' '); (t === 'error' ? errors : logs).push(s); }
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.params.entry.url || '')) errors.push('LOG: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
};
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr, timeout = 900000) => {
  const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout });
  if (r.result?.exceptionDetails) return { HATA: r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text };
  return r.result?.result?.value;
};
const shot = async name => { const r = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1400, height: 900, scale: 1 } }); writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, 'base64')); return name + '.png'; };
const canvasShot = async name => {      // yalnız oyun tuvali, 640x360 (ekran ölçeğinden bağımsız)
  const data = await ev(`document.getElementById('game').toDataURL('image/png')`);
  if (typeof data !== 'string') return null;
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data.split(',')[1], 'base64')); return name + '.png';
};

await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable');
await cmd('Page.navigate', { url: 'file:///' + ROOT + '/index.html' + (process.env.YT_HASH || '') });
let booted = false;
for (let i = 0; i < 60 && !booted; i++) { await sleep(250); booted = await ev(`typeof Game === 'object' && Game.t > 2`) === true; }

const rapor = { tarih: new Date().toISOString(), takimlar: which, boot: null, sonuc: {}, sureler: {}, goruntuler: [], hatalar: [], loglar: [] };
const t0 = Date.now();
rapor.boot = await ev(`({ scene: Game.scene, scripts: document.scripts.length, levels: Object.keys(LEVELS).length, flow: FLOW.length,
  story: Object.keys(STORY).length, npcs: NPC_DATA.length, saveKey: SAVE_KEY, saveVer: typeof SAVE_VER === 'number' ? SAVE_VER : null,
  dunya: typeof Dunya === 'object' })`);
if (!booted || !rapor.boot || rapor.boot.HATA) { console.error('Oyun açılmadı:', JSON.stringify(rapor.boot), errors); finish(2); await sleep(5000); }

// test betiklerini yükle (varsa)
const files = ['bot', 'feasible', 'flow', 'memory', 'npc', 'iliski', 'kayit', 'dunya', 'savas', 'anlati', 'kisi', 'grup', 'ihanet', 'metin', 'his', 'dilim', 'derinlik', 'saglam', 'bossbot', 'kirilma_sim', 'fener'].filter(f => existsSync(`${ROOT}/test/${f}.js`));
for (const f of files) { const r = await ev(readFileSync(`${ROOT}/test/${f}.js`, 'utf8') + ';"ok"'); if (r !== 'ok') rapor.hatalar.push(`test/${f}.js yüklenemedi: ${JSON.stringify(r)}`); }
await ev(`Sound.muted = true; 1`);

const pngI = process.argv.indexOf('--png'), PNG = pngI >= 0 ? process.argv[pngI + 1] : null;   // ifade bir PNG veri adresi döndürürse bu dosyaya yaz
if (IFADE) { const r = await ev(IFADE); if (PNG && typeof r === 'string' && r.startsWith('data:image/png')) { writeFileSync(PNG, Buffer.from(r.split(',')[1], 'base64')); console.log('yazıldı: ' + PNG); } else console.log(JSON.stringify(r, null, 1).slice(0, 20000)); if (errors.length) console.log('Konsol:', errors); finish(0); await sleep(5000); }
let fail = 0;
const satir = [];
if (process.env.YT_ILERLEME) { const ps = satir.push.bind(satir); satir.push = (...a) => { for (const x of a) process.stderr.write('[ilerleme] ' + x.slice(0, 160) + '\n'); return ps(...a); }; }   // ayıklama: takım bitince hemen yaz
for (const k of which) {
  if (k.startsWith('shots')) continue;
  const S = SUITES[k];
  if (!S) { satir.push(`?  ${k}: bilinmeyen takım`); fail++; continue; }
  if (S.file && !files.includes(S.file)) { satir.push(`-  ${k}: test/${S.file}.js yok, atlandı`); continue; }
  if (S.node) { const ts = Date.now(); let r; try { r = S.node(); } catch (e) { r = { istisna: e.message }; } const c = S.check(r); rapor.sonuc[k] = { ad: S.ad, gecti: c.ok, not: c.note, ham: r }; rapor.sureler[k] = Date.now() - ts;
    if (!c.ok) fail++; satir.push(`${c.ok ? '✓ ' : '✗ '} ${k.padEnd(6)} ${S.ad} (${rapor.sureler[k]} ms): ${c.note}`); continue; }
  const e0 = errors.length, ts = Date.now();
  if (S.cdp) {                                  // tarayıcıya gerçek olay gönderen takım (Node tarafında koşar)
    let r; try { r = await S.cdp(); } catch (e) { r = { istisna: e.message }; }
    rapor.sureler[k] = Date.now() - ts;
    let c = S.check(r);
    if (errors.length > e0) c = { ok: false, note: c.note + ` · konsol hatası: ${errors.slice(e0).join(' / ').slice(0, 300)}` };
    rapor.sonuc[k] = { ad: S.ad, gecti: c.ok, not: c.note, ham: r }; if (!c.ok) fail++;
    satir.push(`${c.ok ? '✓ ' : '✗ '} ${k.padEnd(6)} ${S.ad} (${rapor.sureler[k]} ms): ${c.note}`); continue;
  }
  await ev(`Game.instant = true; Game.trans = null; Input.clear(); 1`);
  // takım bittiği anda (aynı değerlendirmede) oyunu başlığa döndür: gerçek oyun döngüsü test sonrası yarım kalmış bir sahneyi oynatmasın
  const r = await ev(`(() => { try { return (${S.run}); } finally { Input.clear(); Game.play = null; Game.save = loadSave(); Game.instant = true; Game.trans = null; Game.toTitle(); Game.instant = false; } })()`);
  rapor.sureler[k] = Date.now() - ts;
  let c = r && r.HATA ? { ok: false, note: 'istisna: ' + r.HATA.split('\n')[0] } : S.check(r);
  if (errors.length > e0) c = { ok: S.info ? c.ok : false, note: c.note + ` · konsol hatası: ${errors.slice(e0).join(' / ').slice(0, 300)}` };
  rapor.sonuc[k] = { ad: S.ad, gecti: c.ok, bilgi: !!S.info, not: c.note, ham: r };
  if (!c.ok) fail++;
  satir.push(`${S.info ? 'i ' : c.ok ? '✓ ' : '✗ '} ${k.padEnd(6)} ${S.ad} (${rapor.sureler[k]} ms): ${c.note}`);
}

const SH1 = which.includes('shots') || which.includes('shots1'), SH2 = which.includes('shots') || which.includes('shots2');
if (SH1 || SH2) {
  const sh = async (name, expr, wait = 700) => { const r = await ev(expr); if (r && r.HATA) { rapor.hatalar.push(`${name}: ${r.HATA.split('\n')[0]}`); return; } await sleep(wait); const f = await canvasShot(name); if (f) rapor.goruntuler.push(f); };
  if (SH1) {
  await sh('01_baslik', `(Game.instant = false, Game.trans = null, Game.toTitle(), 1)`);
  await sh('01b_baslik_eski_kayit_notu', `(Game.save.eskiKayit = { arsiv: 'test', goruldu: false }, 1)`, 300);
  await ev(`(delete Game.save.eskiKayit, 1)`);
  await sh('02_kisim_1-1', `(Game.instant = true, Game.trans = null, Game.save.lives = 3, Game.levelId = '1-1', Game.sel = 0, Game.startLevel(), Game.instant = false, 1)`, 1200);
  await sh('03_kisim_2-2', `(Game.instant = true, Game.trans = null, Game.levelId = '2-2', Game.startLevel(), Game.instant = false, 1)`, 1200);
  }
  const odalar = await ev(`typeof Dunya === 'object' ? Dunya.testOdalari() : []`);
  if (Array.isArray(odalar)) for (const [i, oda] of odalar.entries()) if (i < odalar.length / 2 ? SH1 : SH2) await sh(`1${i}_oda_${oda}`, `(Game.instant = true, Game.trans = null, Dunya.testBaslat(${JSON.stringify(oda)}), 1)`, 400);
  if (SH2 && Array.isArray(odalar) && odalar.length) await sh('20_harita', `(Dunya.testHarita ? Dunya.testHarita() : 0, 1)`, 500);
  if (SH2 && Array.isArray(odalar) && odalar.length) {
    await ev(`(Dunya.harita = false, 1)`);
    await sh('21_fener_sisli_gecit', `(Dunya.testBaslat('sisli_gecit', { fener: true }), Object.assign(Dunya.p, { x: 8 * TS, y: 14 * TS - 30 }), Dunya.p.face = 1, Dunya.kameraAni(), Input.down.set('skill', 1), 1)`, 900);
    await ev(`(Input.clear(), 1)`);
    await sh('22_diyalog', `(Dunya.testBaslat('kayin_dal'), Dunya.soyle(ORMAN.metin.fener), 1)`, 1500);
    await ev(`(Dunya.yazi = null, Dunya.kuyruk = [], 1)`);
    await sh('23_acilis_sahnesi', `(Game.save.world = Dunya.yeniDurum(), Dunya.baslat(), Dunya.adim(), 1)`, 1400);
    await ev(`(Dunya.testSahneBitir(), Sahne.sifirla(), 1)`);
    await sh('24_telsiz', `(Dunya.testBaslat('kayin_dibi'), Telsiz.soyle(Tepki.bul('kayin_dibi_uc').satirlar), 1)`, 1200);
    await sh('25_kamp_esref', `(Telsiz.sifirla(), Dunya.testBaslat('kayin_dal', { sifirla: true }), Object.assign(Dunya.p, { x: 27 * TS, y: 12 * TS - 30 }), Dunya.kameraAni(), 1)`, 900);
    await ev(`(Sahne.sifirla(), Telsiz.sifirla(), 1)`);
    await sh('26_kayit_yuvasi', `(YuvaEkrani.ac(), 1)`, 600);
    await sh('27_secim_kamp', `(Dunya.testBaslat('kenar', { sifirla: true }), Anlati.olay('eftu_kuzey_bitti'), Anlati.olay('not_kamp_1'), Dunya.odayaGir(Dunya.aktif), Telsiz.sifirla(),
      Object.assign(Dunya.p, { x: 22 * TS, y: 11 * TS - 30 }), Dunya.kameraAni(), Sahne.aktorler.forEach(a => a.face = 1), Secenek.ac(Tepki.bul('kamp_eftu').sor), 1)`, 700);
    await ev(`(Secenek.sifirla(), Sahne.sifirla(), 1)`);
    await sh('28_defter_gorevler', `(Dunya.testBaslat('kenar', { sifirla: true }), Anlati.olay('ninni_gordu'), Anlati.olay('mumbaci_teklif'), Anlati.secim('eftu_sandik', 'yuzles', "Eftu'yu el iziyle sıkıştırdın; bir paket taşıdığını itiraf etti."), Game.save.world.adlar.push('saadet'), Defter.ac(), 1)`, 500);
    await sh('29_defter_secimler', `(Defter.sayfa = 1, 1)`, 300);
    await sh('29b_defter_sonlar', `(Defter.sayfa = 4, 1)`, 300);
    await ev(`(Defter.acik = false, 1)`);
    await sh('44_durdur_menu', `(Dunya.durdu = true, Dunya.dsec = 2, 1)`, 300);
    await ev(`(Dunya.durdu = false, 1)`);
    // Phase 5.1 dikey dilim: önsöz, tören (taş kırılır), Ninni Ana, sonrasında köy
    if (await ev(`typeof Dilim === 'object'`)) {
      await sh('50_onsoz', `(Game.save.world = Dunya.yeniDurum(), delete Game.save.hikaye, Dunya.baslat(), Dunya.adim(), 1)`, 1200);
      await ev(`(Dunya.testSahneBitir(), Sahne.sifirla(), Secenek.sifirla(), Dunya.yazi = null, Dunya.kuyruk = [], 1)`);
      await sh('51_toren_tas_kirilir', `(() => { const st = Dunya.d.state.gorulen; st.onsoz = st.kule = true; Dilim.dostlarDur(Dunya);
        Sahne.aktorler.push({ kim: 'kont', gx: -90 * TS + 28 * TS + 3, gy: 9 * TS - 30, face: -1, poz: 'dur', kare: 0, a: 1, hiz: 1 });
        Object.assign(Dunya.p, { x: 20 * TS, y: 11 * TS - 30 }); Dunya.kameraAni(); Dilim.tasKir(Dunya); Dilim.flas = 0; return 1; })()`, 350);
      await ev(`(Sahne.sifirla(), 1)`);
      await sh('52_ninni_boss', `(() => { Dunya.testBaslat('ninni_yuva', { sifirla: true, dusman: true }); Object.assign(Dunya.p, { x: 30 * TS, y: 13 * TS - 30, face: -1 }); Dunya.kameraAni();
        Dilim.savasBaslat(); Dunya.yazi = null; Dunya.kuyruk = []; const B = Dilim.boss; B.durumAyarla('besik_uyari'); B.besikIsaretle(Dunya); B.dalgaYolla(Dunya); B.dalgalar.forEach(w => w.x += w.vx * 30); Dunya.testDondur = true; return 1; })()`, 500);
      await ev(`(Dunya.testDondur = false, 1)`);
      await sh('54_pitircik_olum', `(() => { Dunya.testBaslat('koy_bahce', { sifirla: true }); Object.assign(Dunya.d.state.gorulen, { onsoz: true, kule: true, toren: true, acilis: true, ninni_cozuldu: true, donus: true });
        Anlati.secim('kuzenler', 'kurtuldu', 'x'); Dilim.durumUygula(Dunya); const R = Dunya.odalar.koy_sokak; Dunya.yerlestir(R, 24 * TS, 11 * TS - 30); Dunya.odayaGir(R);
        for (let i = 0; i < 40; i++) Dunya.adim({}); for (let i = 0; i < 3; i++) Dunya.sonrakiYazi(); return 1; })()`, 700);
      await ev(`(Sahne.sifirla(), Dunya.yazi = null, Dunya.kuyruk = [], 1)`);
      await sh('53_koy_sonra', `(() => { Dunya.testBaslat('koy_sokak', { sifirla: true }); const st = Dunya.d.state; Object.assign(st.gorulen, { onsoz: true, kule: true, toren: true, acilis: true, ninni_cozuldu: true, donus: true });
        st.koy.pencere = 3; st.koy.mezar = 2; Dilim.durumUygula(Dunya); Dunya.odalar.koy_sokak.tuval = null; return 1; })()`, 700);
    }
    // savaş görüntüleri: düşmanlar yerinde (donuk), arayüz dolu
    const kur = `const o = Dunya.testBaslat('kamp', { sifirla: true }); Object.assign(Dunya.d, { yuvalar: ['fener', 'kuburluk'], barut: 5, efsun: 'kor' }); Dunya.d.esya.fener = Dunya.d.esya.kuburluk = true;
      Object.assign(Dunya.p, { x: 15 * TS + 3, y: 11 * TS - 30, face: 1 }); Dunya.kameraAni();`;
    await sh('40_savas_dusmanlar', `(() => { ${kur} const a = new Dusman('oduncu', 'kamp', 18, 10, 'g1'), b = new Dusman('muhafiz', 'kamp', 22, 10, 'g2'), c = new Dusman('pusucu', 'kamp', 12, 10, 'g3');
      a.durumAyarla('uyari'); a.dt = 5; a.face = -1; b.face = -1; b.durumAyarla('tepki'); c.durumAyarla('kovala'); for (const e of [a, b, c]) { e.donuk = true; Dunya.varliklar.push(e); } Dunya.p.poz = 'dur'; Dunya.testDondur = true; return 1; })()`, 500);
    await ev(`(Dunya.testDondur = false, 1)`);
    await sh('41_savas_kesik', `(() => { ${kur} const a = new Dusman('oduncu', 'kamp', 17, 10, 'g1'); a.donuk = true; a.face = -1; Dunya.varliklar.push(a);
      const G = { vur: true }; Dunya.adim(G); for (let i = 0; i < 6; i++) Dunya.adim({}); Savas.donma = 0; Dunya.testDondur = true; return 1; })()`, 300);
    await ev(`(Dunya.testDondur = false, 1)`);
    await sh('42_savas_bagisla', `(() => { ${kur} Dunya.d.yag = 80; const a = new Dusman('oduncu', 'kamp', 17, 10, 'g1'); a.donuk = true; a.face = -1; a.durumAyarla('sersem'); Dunya.varliklar.push(a);
      for (let i = 0; i < 40; i++) Dunya.adim({ fener: true }); Dunya.testDondur = true; return 1; })()`, 300);
    await ev(`(Dunya.testDondur = false, 1)`);
    await sh('43_savas_sisli_gecit', `(() => { Dunya.testBaslat('sisli_gecit', { sifirla: true, dusman: true }); Object.assign(Dunya.p, { x: 6 * TS, y: 17 * TS - 30, face: 1 }); Dunya.kameraAni(); return 1; })()`, 900);
    await ev(`(Dunya.varliklar = [], Savas.sifirla(), 1)`);
    for (const [i, tip] of ['goko', 'eftu', 'mete', 'esref'].entries()) {
      const f = await ev(`(() => { const S = Figur.sayfa('${tip}'), c = document.createElement('canvas'); c.width = S.c.width * 3; c.height = S.c.height * 3;
        const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(S.c, 0, 0, c.width, c.height);
        g.font = 'bold 22px monospace'; g.fillStyle = '${'#faeab8'}'; S.pozlar.forEach((p, k) => g.fillText(p, 6, k * 138 + 70)); return c.toDataURL('image/png'); })()`);
      if (typeof f === 'string') { const ad = `3${i}_figur_${tip}.png`; writeFileSync(`${OUT}/${ad}`, Buffer.from(f.split(',')[1], 'base64')); rapor.goruntuler.push(ad); }
    }
  }
  await ev(`(Game.play = null, Game.toTitle(), 1)`);
}

rapor.hatalar.push(...errors); rapor.loglar = logs.slice(0, 50);
rapor.sure_ms = Date.now() - t0; rapor.gecti = fail === 0 && errors.length === 0;
const EK = SH1 !== SH2 ? '_' + which[0] : '';
writeFileSync(`${OUT}/rapor${EK}.json`, JSON.stringify(rapor, null, 1));
const md = [`# Test raporu`, ``, `Tarih: ${rapor.tarih} · süre ${(rapor.sure_ms / 1000).toFixed(1)} sn · sonuç: **${rapor.gecti ? 'GEÇTİ' : 'KALDI'}**`, ``,
  `Açılış: ${JSON.stringify(rapor.boot)}`, ``, ...satir.map(s => '- ' + s), ``,
  `Konsol hataları: ${errors.length ? '\n' + errors.map(e => '  - ' + e.split('\n')[0]).join('\n') : 'yok'}`, ``,
  `Ekran görüntüleri: ${rapor.goruntuler.join(', ') || 'yok'}`, ``].join('\n');
writeFileSync(`${OUT}/rapor${EK}.md`, md);
console.log(satir.join('\n'));
console.log(`Konsol hatası: ${errors.length}${errors.length ? '\n  ' + errors.slice(0, 5).map(e => e.split('\n')[0]).join('\n  ') : ''}`);
if (rapor.hatalar.length > errors.length) console.log('Koşucu notları:\n  ' + rapor.hatalar.slice(0, rapor.hatalar.length - errors.length).join('\n  '));
console.log(`Görüntüler: ${rapor.goruntuler.length} · Rapor: ${OUT}/rapor${EK}.md · Sonuç: ${rapor.gecti ? 'GEÇTİ' : 'KALDI'}`);
finish(rapor.gecti ? 0 : 1);
