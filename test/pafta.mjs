// Pafta: seçilen odaların ekran görüntülerini tek PNG'de toplar (görsel gözden geçirme için).
// Kullanım: node test/pafta.mjs [çıktı.png] [oda1,oda2,...]   (varsayılan: bütün odalar → test/cikti/pafta_odalar.png)
import { spawnSync } from 'node:child_process';
const out = process.argv[2] || 'test/cikti/pafta_odalar.png', liste = process.argv[3] ? JSON.stringify(process.argv[3].split(',')) : 'Dunya.testOdalari()';
const ifade = `(() => { Game.instant = true; Game.trans = null; const L = ${liste}, sut = 3, W = 640, H = 360, c = document.createElement('canvas');
  c.width = sut * W; c.height = Math.ceil(L.length / sut) * (H + 18); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  const kay = document.getElementById('game');
  L.forEach((id, i) => { Dunya.testBaslat(id); if (typeof Cevre === 'object') { Dunya.olenler.clear(); Cevre.kur(Dunya, Dunya.odalar[id]); } const C = ORMAN.odalar[id].cevre; if (C && C[0]) { Object.assign(Dunya.p, { x: C[0][1] * TS - 40 }); Dunya.kameraAni(); } for (let k = 0; k < 30; k++) { Game.update(); } Game.draw(); const x = (i % sut) * W, y = Math.floor(i / sut) * (H + 18);
    g.imageSmoothingEnabled = false; g.drawImage(kay, x, y + 18, W, H); g.fillStyle = '#faeab8'; g.font = '14px monospace'; g.fillText(id, x + 6, y + 14); });
  return c.toDataURL('image/png'); })()`;
const r = spawnSync(process.execPath, ['test/run.mjs', '--ifade', ifade, '--png', out], { stdio: 'inherit' });
process.exit(r.status);
