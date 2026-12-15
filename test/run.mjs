// Yıldız Taşı başsız test koşucusu (ROADMAP 2.1).
// Başsız Edge'i açar, oyunu yükler, test/*.js betiklerini enjekte eder, testleri çalıştırır, ölçüt koyar,
// ekran görüntüsü ve kare süresi ölçer, raporu test/cikti/ altına yazar. Oyun dosyalarına ve oyuncunun gerçek kaydına dokunmaz
// (tarayıcı her koşuda geçici, boş bir profille açılır).
//
// Kullanım (proje kökünden):
//   node test/run.mjs                 varsayılan takım: flow mem npc rel feas kayit dunya savas fps shots
//   node test/run.mjs flow mem        yalnız seçilen takımlar
//   node test/run.mjs hepsi           varsayılan + sim (bilgi amaçlı bot, yavaş)
//   node test/run.mjs --ifade "<js>"  ayıklama: test betikleri yüklenir, ifadenin sonucu yazılır (--png <dosya>: PNG veri adresi dönerse dosyaya)
// Ortam değişkenleri: EDGE (tarayıcı yolu), YT_OUT (çıktı klasörü), YT_PORT (hata ayıklama portu)
// Çıkış kodu: 0 bütün ölçütler geçti, 1 en az bir ölçüt kaldı ya da konsol hatası var, 2 koşucu hatası.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
  sim: {
    ad: 'Bot (bilgi amaçlı; bulmaca ve boss çözmez)', info: true,
    run: `(Game.instant = true, Game.trans = null, simAll())`,
    check: r => ({ ok: true, note: Array.isArray(r) ? `${r.filter(s => s.includes('BİTTİ')).length}/${r.length} bitti` : String(r) }),
  },
  fps: {
    ad: 'Kare süresi (update + draw, ms)', info: true,
    run: `(() => {
      const ms = (n, step) => { const a = []; for (let i = 0; i < n; i++) { const t = performance.now(); step(); a.push(performance.now() - t); }
        a.sort((x, y) => x - y); const avg = a.reduce((s, v) => s + v, 0) / a.length; return { ort: +avg.toFixed(2), p95: +a[Math.floor(a.length * 0.95)].toFixed(2), en: +a[a.length - 1].toFixed(2) }; };
      const out = {};
      Game.instant = true; Game.trans = null;
      for (const id of ['1-1', '2-2', '4-3']) { Game.save.lives = 3; Game.levelId = id; Game.sel = 0; Game.startLevel();
        Input.down.set('right', 1); out['kisim_' + id] = ms(240, () => { Game.update(); Game.draw(); }); Input.clear(); }
      if (typeof Dunya === 'object' && Dunya.testBaslat) { for (const oda of Dunya.testOdalari()) { Dunya.testBaslat(oda); Input.down.set('right', 1);
        out['oda_' + oda] = ms(240, () => { Game.update(); Game.draw(); }); Input.clear(); } }
      Game.toTitle(); return out; })()`,
    check: r => {
      if (!r || typeof r !== 'object') return { ok: false, note: String(r) };
      const worst = Math.max(...Object.values(r).map(v => v.p95));
      return { ok: true, note: Object.entries(r).map(([k, v]) => `${k} ort ${v.ort} p95 ${v.p95}`).join(' · ') + ` (bütçe 16.7; en kötü p95 ${worst})` };
    },
  },
};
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
const DEFAULT = ['flow', 'mem', 'npc', 'rel', 'feas', 'kayit', 'dunya', 'savas', 'anlati', 'kisi', 'grup', 'ihanet', 'ihsim', 'metin', 'statik', 'fps', 'shots'];
const ifadeI = process.argv.indexOf('--ifade'), IFADE = ifadeI >= 0 ? process.argv[ifadeI + 1] : null;   // ayıklama: tek ifade değerlendir, sonucu yaz
let which = IFADE ? ['-'] : process.argv.slice(2);
if (!which.length) which = DEFAULT;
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
const files = ['bot', 'feasible', 'flow', 'memory', 'npc', 'iliski', 'kayit', 'dunya', 'savas', 'anlati', 'kisi', 'grup', 'ihanet', 'metin'].filter(f => existsSync(`${ROOT}/test/${f}.js`));
for (const f of files) { const r = await ev(readFileSync(`${ROOT}/test/${f}.js`, 'utf8') + ';"ok"'); if (r !== 'ok') rapor.hatalar.push(`test/${f}.js yüklenemedi: ${JSON.stringify(r)}`); }
await ev(`Sound.muted = true; 1`);

const pngI = process.argv.indexOf('--png'), PNG = pngI >= 0 ? process.argv[pngI + 1] : null;   // ifade bir PNG veri adresi döndürürse bu dosyaya yaz
if (IFADE) { const r = await ev(IFADE); if (PNG && typeof r === 'string' && r.startsWith('data:image/png')) { writeFileSync(PNG, Buffer.from(r.split(',')[1], 'base64')); console.log('yazıldı: ' + PNG); } else console.log(JSON.stringify(r, null, 1).slice(0, 20000)); if (errors.length) console.log('Konsol:', errors); finish(0); await sleep(5000); }
let fail = 0;
const satir = [];
for (const k of which) {
  if (k === 'shots') continue;
  const S = SUITES[k];
  if (!S) { satir.push(`?  ${k}: bilinmeyen takım`); fail++; continue; }
  if (S.file && !files.includes(S.file)) { satir.push(`-  ${k}: test/${S.file}.js yok, atlandı`); continue; }
  if (S.node) { const ts = Date.now(); let r; try { r = S.node(); } catch (e) { r = { istisna: e.message }; } const c = S.check(r); rapor.sonuc[k] = { ad: S.ad, gecti: c.ok, not: c.note, ham: r }; rapor.sureler[k] = Date.now() - ts;
    if (!c.ok) fail++; satir.push(`${c.ok ? '✓ ' : '✗ '} ${k.padEnd(6)} ${S.ad} (${rapor.sureler[k]} ms): ${c.note}`); continue; }
  const e0 = errors.length, ts = Date.now();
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

if (which.includes('shots')) {
  const sh = async (name, expr, wait = 700) => { const r = await ev(expr); if (r && r.HATA) { rapor.hatalar.push(`${name}: ${r.HATA.split('\n')[0]}`); return; } await sleep(wait); const f = await canvasShot(name); if (f) rapor.goruntuler.push(f); };
  await sh('01_baslik', `(Game.instant = false, Game.trans = null, Game.toTitle(), 1)`);
  await sh('01b_baslik_eski_kayit_notu', `(Game.save.eskiKayit = { arsiv: 'test', goruldu: false }, 1)`, 300);
  await ev(`(delete Game.save.eskiKayit, 1)`);
  await sh('02_kisim_1-1', `(Game.instant = true, Game.trans = null, Game.save.lives = 3, Game.levelId = '1-1', Game.sel = 0, Game.startLevel(), Game.instant = false, 1)`, 1200);
  await sh('03_kisim_2-2', `(Game.instant = true, Game.trans = null, Game.levelId = '2-2', Game.startLevel(), Game.instant = false, 1)`, 1200);
  const odalar = await ev(`typeof Dunya === 'object' ? Dunya.testOdalari() : []`);
  if (Array.isArray(odalar)) for (const [i, oda] of odalar.entries()) await sh(`1${i}_oda_${oda}`, `(Game.instant = true, Game.trans = null, Dunya.testBaslat(${JSON.stringify(oda)}), 1)`, 900);
  if (Array.isArray(odalar) && odalar.length) await sh('20_harita', `(Dunya.testHarita ? Dunya.testHarita() : 0, 1)`, 500);
  if (Array.isArray(odalar) && odalar.length) {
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
writeFileSync(`${OUT}/rapor.json`, JSON.stringify(rapor, null, 1));
const md = [`# Test raporu`, ``, `Tarih: ${rapor.tarih} · süre ${(rapor.sure_ms / 1000).toFixed(1)} sn · sonuç: **${rapor.gecti ? 'GEÇTİ' : 'KALDI'}**`, ``,
  `Açılış: ${JSON.stringify(rapor.boot)}`, ``, ...satir.map(s => '- ' + s), ``,
  `Konsol hataları: ${errors.length ? '\n' + errors.map(e => '  - ' + e.split('\n')[0]).join('\n') : 'yok'}`, ``,
  `Ekran görüntüleri: ${rapor.goruntuler.join(', ') || 'yok'}`, ``].join('\n');
writeFileSync(`${OUT}/rapor.md`, md);
console.log(satir.join('\n'));
console.log(`Konsol hatası: ${errors.length}${errors.length ? '\n  ' + errors.slice(0, 5).map(e => e.split('\n')[0]).join('\n  ') : ''}`);
if (rapor.hatalar.length > errors.length) console.log('Koşucu notları:\n  ' + rapor.hatalar.slice(0, rapor.hatalar.length - errors.length).join('\n  '));
console.log(`Görüntüler: ${rapor.goruntuler.length} · Rapor: ${OUT}/rapor.md · Sonuç: ${rapor.gecti ? 'GEÇTİ' : 'KALDI'}`);
finish(rapor.gecti ? 0 : 1);
