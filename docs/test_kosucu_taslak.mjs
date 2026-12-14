// Başsız Edge'de oyunu açar, test/ betiklerini yükler, testleri çalıştırır. Proje dosyalarına yazmaz.
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
// Kullanım: node <bu dosya> flow mem npc rel sim feas   (proje kökünden; geçici dosyalar işletim sisteminin temp klasörüne)
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..').replace(/\\/g, '/'), TMP = (process.env.YT_TMP || tmpdir() + '/yildiz-tasi-test').replace(/\\/g, '/');
const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const port = 9333;
mkdirSync(TMP + '/edge', { recursive: true });
const br = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${TMP}/edge`, '--no-first-run',
  '--autoplay-policy=no-user-gesture-required', '--window-size=1400,900', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let tabs; for (let i = 0; i < 50; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (tabs.find(t => t.type === 'page')) break; } catch { } await sleep(200); }
const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pend = new Map(), errors = [], logs = [];
ws.onmessage = e => { const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled') { const t = m.params.type, s = m.params.args.map(a => a.value ?? a.description).join(' '); (t === 'error' ? errors : logs).push(s); }
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push('LOG: ' + m.params.entry.text + ' ' + (m.params.entry.url || '')); };
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr, timeout = 600000) => { const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout });
  if (r.result?.exceptionDetails) return { ERR: r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text }; return r.result?.result?.value; };
await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable');
await cmd('Page.navigate', { url: 'file:///' + ROOT + '/index.html' });
await sleep(4000);
const shot = async name => { const r = await cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${TMP}/${name}.png`, Buffer.from(r.result.data, 'base64')); };
const out = {};
out.boot = await ev(`({scene: Game.scene, scripts: document.scripts.length, levels: Object.keys(LEVELS), flow: FLOW.length, story: Object.keys(STORY).length, npcs: NPC_DATA.length, chars: CHARS.map(c=>c.id), weapons: WEAPONS.map(w=>w.id)})`);
await shot('title');
for (const f of ['bot', 'feasible', 'flow', 'memory', 'npc', 'iliski']) out['load_' + f] = await ev(readFileSync(`${ROOT}/test/${f}.js`, 'utf8') + ';"ok"');
const which = process.argv.slice(2);
const T = {
  flow: `[0,1,2,3].map(c => { const r = fullFlow(c, ['random','first','last','random'][c]); return {c, r: JSON.stringify(r).slice(0,300), R: {choices: __flowR.choices, lines: __flowR.lines, bad: __flowR.bad.slice(0,5)}}; })`,
  mem: `JSON.stringify(memTests()).slice(0, 4000)`,
  npc: `JSON.stringify(npcTests()).slice(0, 4000)`,
  rel: `JSON.stringify(relTests()).slice(0, 4000)`,
  sim: `simAll()`,
  feas: `[['1-1',81,97],['1-2',60,79],['1-3',40,61],['2-1',41,60],['3-1',41,60],['3-2',21,39],['4-1',61,80],['4-2',21,39]].map(([l,a,b]) => l+' '+a+'-'+b+': '+feasible(l,a,b))`,
};
await ev(`Sound.muted=true; Game.instant=true; Game.trans=null; 1`);
for (const k of which) { const t0 = Date.now(); out[k] = await ev(T[k]); out[k + '_ms'] = Date.now() - t0; }
// oyun ekranından bir görüntü: ilk kısmı başlat
out.play = await ev(`(Game.instant=true, Game.trans=null, Game.save.lives=3, Game.levelId='1-1', Game.sel=0, Game.startLevel(), Game.instant=true, 'ok')`);
await sleep(1500); await shot('play11');
out.cave = await ev(`(Game.levelId='2-2', Game.startLevel(), 'ok')`); await sleep(1500); await shot('play22');
out.errors = errors; out.logs = logs.slice(0, 30);
writeFileSync(`${TMP}/result.json`, JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 12000));
ws.close(); br.kill();
process.exit(0);
