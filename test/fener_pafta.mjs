// Fener Burnu paftası (Phase 5.3): her oda iki kez (solda gelgit alçak, sağda yüksek; fener yanık), düşmanlar yerinde, oyuncu odanın ortasında.
// Kullanım: node test/fener_pafta.mjs [çıktı.png] [oda1,oda2,...]   (varsayılan: bütün Fener Burnu ve Batık Köy odaları → test/cikti/pafta_fener.png)
import { spawnSync } from 'node:child_process';
const out = process.argv[2] || 'test/cikti/pafta_fener.png', liste = process.argv[3] ? JSON.stringify(process.argv[3].split(',')) : 'Dunya.testOdalari().filter(id => Dunya.odalar[id].fener)';
const ifade = `(() => { Game.instant = true; Game.trans = null; const m = new Map(); Kayit.store = { get: k => m.get(k) ?? null, set: (k, v) => (m.set(k, String(v)), true), keys: () => [...m.keys()] };
  Game.save = Kayit.temiz(); const L = ${liste}, W = 640, H = 360, c = document.createElement('canvas'); c.width = 2 * W + 8; c.height = L.length * (H + 18);
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); const kay = document.getElementById('game');
  L.forEach((id, i) => { [false, true].forEach((fener, j) => {
    const o = Dunya.testBaslat(id, { sifirla: true, dusman: true }); Anlati.olay('dilim_bitti'); Dunya.d.esya.fener = true; Dunya.yuvayaKoy && Dunya.yuvayaKoy('fener'); Dunya.d.yag = 100; Anlati.olay('perde3_basladi'); Dunya.d.state.gelgit = fener ? FENER_AYAR.gelgit.alcak + FENER_AYAR.gelgit.yukselis + 5 : 5;
    let tx = Math.floor(o.w / 2), ty = -1; for (let d = 0; d < o.w / 2 && ty < 0; d++) for (const c of [tx + d, tx - d]) { for (let y = 2; y < o.h - 1; y++) if (o.tile(c, y) !== '.' && o.tile(c, y - 1) === '.' && o.tile(c, y - 2) !== '#') { tx = c; ty = y; break; } if (ty >= 0) break; } if (ty < 0) ty = o.h - 2;
    Dunya.yerlestir(o, tx * TS + 3, ty * TS - 30); Sahne.sifirla(); Secenek.sifirla(); Dunya.yazi = null; Dunya.kuyruk = [];
    for (let k = 0; k < 40; k++) { Dunya.adim({ sag: false, sol: false, asagi: false, zipla: false, ziplaBasili: false, fener: k === 0, yukari: false, yukariBasili: false, vur: false, vurBasili: false, kac: false, arac1: false, arac1Basili: false, arac2: false, arac2Basili: false, efsun: false, karsila: false }); Dunya.yazi = null; Sahne.sifirla(); }
    Dunya.afis.t = 0; Game.d_dunya(); const x = j * (W + 8), y = i * (H + 18);
    g.imageSmoothingEnabled = false; g.drawImage(kay, x, y + 18, W, H); g.fillStyle = '#faeab8'; g.font = '14px monospace'; g.fillText(id + (fener ? ' · gelgit yüksek' : ' · gelgit alçak'), x + 6, y + 14); }); });
  return c.toDataURL('image/png'); })()`;
const r = spawnSync(process.execPath, ['test/run.mjs', '--ifade', ifade, '--png', out], { stdio: 'inherit' });
process.exit(r.status);
