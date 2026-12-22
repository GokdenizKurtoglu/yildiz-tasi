'use strict';
/* Yıldız Taşı: Boğulmuş Muhtar (Phase 5.3 > 5d; GDD > 8). 3. perdenin boss'u, Batık Köy > Muhtarın Evi.
   Su yükselir, ev iki yandan çöker: arena 44 → 28 → 18 karo. Suya düşen boğulmuşların ellerine düşer (yüzüp çıkılır).
     1) Kayıt: asayla ikili vuruş · mühür (yere vurur, iki yana su dalgası: zıpla) · yoklama (döşemeden eller çıkar; yerleri köpürür).
     2) Baskın: + akıntı (suyla birlikte yarar geçer; içinden kaç).
     3) Son satır: çift mühür, üçlü yoklama.
   Adını sorar. Gerçek adını veren unutmaya başlar: adından harf eksildikçe canının tavanı düşer (dövüş boyunca), ama Muhtar onu tanır ve daha zayıf başlar.
   Öldürmeden çözüm: deftere sahte ad olarak onun kendi adını yazmak (İlyas; adı Batık Meydan'daki tahtanın altında). Sayılar DUSMAN.muhtar. */
DUSMAN.muhtar = { ad: 'Boğulmuş Muhtar', aile: 'yaban', kutle: 3, yuzey: 'beden', w: 16, h: 34, can: 50, denge: 14, hiz: 0.6, kovala: 1.05, gorus: 500, her: true, alarmR: 0, boss: true, figur: 'bogulmus',
  saldiri: { menzil: 50, uyari: 30, akt: 8, top: 30, kutu: [0, 52, -4, 32], hasar: 1, itme: 3.6 }, ikili: { uyari2: 18 },
  zirh: { carpan: 0.15, denge: 0.2, sabir: 3, pencere: 80, kontraUyari: 14, enCok: 0.25, acikSinir: 0.07 }, karsila: { acik: 22, carpan: 1 },
  evre: { esik2: 0.7, esik3: 0.38, yikil: 0.12, gecis: 140, ara: 80 },
  muhur: { uyari: 34, hiz: 2.3, boy: 12, top: 34, ara: 30 }, yoklama: { uyari: 48, akt: 8, r: 12, boy: 24, aralik: 66, top: 44 }, akinti: { uyari: 34, hiz: 4.3, sure: 40, top: 40 },
  arena: { zemin: 13, sinir: [[1, 43], [9, 36], [14, 31]], su: [15.4, 13.7, 13.2], suHiz: 0.012, elBekle: 100 },
  unutma: { harf: 1380, can: 1, zayif: 0.85 } };
ORMAN.konusmaci.muhtar = ['Muhtar', '#6f97a6'];
FENER_ODALAR.batik_meydan.notlar[1] += ' En altta mührüyle bir imza: "Muhtar İlyas."';

class MuhtarBoss extends Dusman {
  constructor(...a) { super(...a); Object.assign(this, { durum: 'bekle', evreNo: 0, face: 1, sira: 0, dalgalar: [], eller: [] }); }
  get E() { return this.T.evre; }
  get sure() { const T = this.T; return { uyari: T.saldiri.uyari, uyari2: T.ikili.uyari2, muhur_uyari: T.muhur.uyari, muhur2_uyari: T.muhur.ara, yoklama_uyari: T.yoklama.uyari, akinti_uyari: T.akinti.uyari }[this.durum]; }
  uyariKalan() { return this.sure == null ? -1 : Math.max(0, this.sure - this.dt); }
  uyariToplam() { return this.sure || 1; }
  tehlikeR() { return this.durum === 'akinti_uyari' ? 400 : ['muhur_uyari', 'muhur2_uyari', 'yoklama_uyari'].includes(this.durum) ? 0 : this.T.saldiri.menzil + 28; }
  kacisYonu() { return this.durum === 'akinti_uyari' ? 1 : -1; }
  tehlikeler() { const r = this.T.yoklama.r; return [...this.dalgalar.map(w => ({ tur: 'dalga', x: w.x, vx: w.vx })), ...this.eller.filter(e => e.t < this.T.yoklama.uyari + this.T.yoklama.akt).map(e => ({ tur: 'alan', x0: e.x - r, x1: e.x + r, kalan: Math.max(0, this.T.yoklama.uyari - e.t) }))]; }
  acikMi() { return ['toparlan', 'sendele'].includes(this.durum) || this.karsiT > 0; }
  kontraHazir() { return this.canli && this.evreNo >= 1 && this.durum === 'kovala'; }
  kontra(D) { this.face = Math.sign(Savas.oyuncuMerkez(D).gx - this.merkez().gx) || this.face; this.durumAyarla('uyari'); this.dt = Math.max(0, this.T.saldiri.uyari - this.T.zirh.kontraUyari); D.ses('uyari'); }
  /* sağlam döşemenin sınırları (oda karosu) */
  sinir() { return this.T.arena.sinir[Math.max(0, this.evreNo - 1)]; }
  update(D) {
    if (this.donuk) return; const T = this.T, E = this.E, R = this.R;
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--;
    this.dalgaAdim(D); this.elAdim(D);
    let vx = 0; const m = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - m.gx, ad = Math.abs(dx), oran = this.can / T.can;
    if (this.evreNo > 0 && this.canli) {
      if (this.evreNo === 1 && oran <= E.esik2 || this.evreNo === 2 && oran <= E.esik3) { if (this.durum !== 'gecis') this.gecis(D); }
      if (this.evreNo === 3 && oran <= E.yikil && !['yikildi', 'karar', 'gecis'].includes(this.durum)) { MuhtarSon.yikil(D, this); return; }
      switch (this.durum) {
        case 'gecis': if (this.dt === 60) MuhtarSon.cok(D, this.R, this.evreNo - 1); if (this.dt > E.gecis) this.durumAyarla('kovala'); break;
        case 'kovala': this.yonel(Math.sign(dx)); if (ad > 34) vx = this.face * T.kovala * (this.evreNo === 3 ? 1.2 : 1); if (this.dt > E.ara / (this.evreNo === 3 ? 1.25 : 1)) this.saldiriSec(D, ad); break;
        case 'uyari': if (this.dt >= T.saldiri.uyari) this.vur(D, 'saldiri'); break;
        case 'saldiri': if (this.dt <= T.saldiri.akt) this.saldiriKontrol(D); else if (this.vurdu !== 'karsilandi') { this.yonel(Math.sign(dx)); this.durumAyarla('uyari2'); D.ses('uyari'); } break;
        case 'uyari2': if (this.dt >= T.ikili.uyari2) this.vur(D, 'saldiri2'); break;
        case 'saldiri2': if (this.dt <= T.saldiri.akt) this.saldiriKontrol(D); else this.toparlan(T.saldiri.top); break;
        case 'muhur_uyari': if (this.dt >= T.muhur.uyari) { this.muhurVur(D); if (this.evreNo === 3) this.durumAyarla('muhur2_uyari'); else this.toparlan(T.muhur.top); } break;
        case 'muhur2_uyari': if (this.dt >= T.muhur.ara) { this.muhurVur(D); this.toparlan(T.muhur.top + 8); } break;
        case 'yoklama_uyari': if (this.dt >= T.yoklama.uyari) this.toparlan(T.yoklama.top); break;
        case 'akinti_uyari': this.yonel(Math.sign(dx)); if (this.dt % 5 === 0) D.toz({ x: this.x + 8, y: this.y, w: 1, h: this.h }, 2); if (this.dt >= T.akinti.uyari) { this.durumAyarla('atilim'); this.vurdu = false; D.ses('stomp'); } break;
        case 'atilim': { vx = this.face * T.akinti.hiz; const ao = D.aktif, p = D.p, B = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h };
          if (D.t % 2 === 0) D.patla(m.gx - this.face * 8, m.gy + 14, 2, [PAL.deniz[4], PAL.tuz[1]], 1.2);
          if (!this.vurdu && Savas.kutuKes(this.kutu(D), B)) this.vurdu = D.oyuncuVur(1, m.gx, 4, this);
          if (this.kenarda || this.dt > T.akinti.sure) this.toparlan(T.akinti.top); break; }
        case 'toparlan': if (this.dt > (this.topSure || T.saldiri.top)) { this.topSure = 0; this.durumAyarla('kovala'); } break;
        case 'sendele': if (this.dt > 60) { this.denge = T.denge; this.durumAyarla('kovala'); } break;
      }
    }
    this.vx = this.itme ? this.itme * 0.4 : vx; if (this.itme) { this.itme *= 0.7; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, R, false);
    const [a, b] = this.sinir(), x0 = a * TS + 1, x1 = (b + 1) * TS - this.w - 1; this.kenarda = this.x <= x0 || this.x >= x1; this.x = Math.max(x0, Math.min(x1, this.x));      // suya düşmez: döşemenin kenarında durur
    if (this.y > T.arena.zemin * TS - this.h) { this.y = T.arena.zemin * TS - this.h; this.vy = 0; this.onGround = true; }
  }
  toparlan(n) { this.durumAyarla('toparlan'); this.topSure = n; }
  vur(D, d) { this.durumAyarla(d); this.vurdu = false; D.ses('agir'); }
  gecis(D) { this.evreNo++; this.durumAyarla('gecis'); this.dalgalar = []; this.eller = []; D.ses('can'); D.ses('patlama', 0.5); D.sarsinti = Math.max(D.sarsinti, 10); Anlati.olay('muhtar_evre_' + this.evreNo);
    Telsiz.soyle(this.evreNo === 2 ? [['muhtar', 'Kapıları kapattılar. Sonra su geldi. Yazıyordum. Yazmaya devam ettim.']] : [['muhtar', 'Bir satır kaldı. Bir satır. Kimin?']]); }
  saldiriSec(D, ad) {
    const L = [0, ['ikili', 'muhur', 'ikili', 'yoklama'], ['akinti', 'ikili', 'yoklama', 'muhur'], ['ikili', 'muhur', 'akinti', 'yoklama']][this.evreNo]; let s = L[this.sira++ % L.length];
    if (s === 'ikili' && ad > 76) { if (this.evreNo === 1) { this.durumAyarla('kovala'); this.dt = 30; this.sira--; return; } s = 'akinti'; }
    if (s === 'yoklama') { const [a, b] = this.sinir(), x0 = (this.R.x + a) * TS + 14, x1 = (this.R.x + b + 1) * TS - 14, o = Savas.oyuncuMerkez(D), A = this.T.yoklama.aralik, L2 = this.evreNo === 3 ? [0, -1, 1, -2, 2] : [0, -1, 1];
      this.eller = [...new Set(L2.map(k => Math.max(x0, Math.min(x1, o.gx + k * A))))].map(x => ({ x, t: 0 })); if (this.t % 2) Telsiz.soyle([['muhtar', ['Hatice. Burada mı?', 'Dursun. Burada mı?', 'Zehra. Burada mı?'][this.sira % 3]]]); }
    this.durumAyarla(s === 'ikili' ? 'uyari' : s + '_uyari'); D.ses('uyari');
  }
  muhurVur(D) { const m = this.merkez(), y = this.R.y * TS + this.y + this.h, v = this.T.muhur.hiz; D.ses('agir'); D.ses('stomp'); D.sarsinti = Math.max(D.sarsinti, 8); this.dalgalar.push({ x: m.gx - 14, y, vx: -v, t: 0 }, { x: m.gx + 14, y, vx: v, t: 0 }); D.patla(m.gx, y, 10, [PAL.deniz[4], PAL.tuz[1]], 2); }
  oyuncuKutu(D) { const p = D.p, ao = D.aktif; return { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h }; }
  dalgaAdim(D) { if (!this.dalgalar.length) return; const [a, b] = this.sinir(), x0 = (this.R.x + a) * TS, x1 = (this.R.x + b + 1) * TS, pb = this.oyuncuKutu(D), boy = this.T.muhur.boy;
    for (const w of this.dalgalar) { w.x += w.vx; w.t++; if (!w.vurdu && Savas.kutuKes({ x0: w.x - 6, x1: w.x + 6, y0: w.y - boy, y1: w.y }, pb)) w.vurdu = D.oyuncuVur(1, w.x, 2.8, w); }
    this.dalgalar = this.dalgalar.filter(w => w.x > x0 && w.x < x1); }
  elAdim(D) { if (!this.eller.length) return; const K = this.T.yoklama, y = (this.R.y + this.T.arena.zemin) * TS, pb = this.oyuncuKutu(D);
    for (const e of this.eller) { e.t++; if (e.t === K.uyari) { D.ses('stomp', 0.5); D.patla(e.x, y, 6, [PAL.deniz[4], PAL.tuz[1]], 1.6); }
      if (e.t >= K.uyari && e.t < K.uyari + K.akt && !e.vurdu && Savas.kutuKes({ x0: e.x - K.r, x1: e.x + K.r, y0: y - K.boy, y1: y }, pb)) e.vurdu = D.oyuncuVur(1, e.x, 1.8, e); }
    this.eller = this.eller.filter(e => e.t < K.uyari + K.akt + 14); }
  vurul(h, o) {
    if (this.evreNo === 0 || ['yikildi', 'karar', 'bekle', 'gecis'].includes(this.durum)) return 'blok';
    const alt = this.T.can * (this.evreNo === 3 ? this.E.yikil : this.evreNo === 2 ? this.E.esik3 : this.E.esik2) - 0.01, r = super.vurul(h, o); if (this.canli && this.can < alt) this.can = alt; return r;                 // evre atlanmaz; ölmez, yıkılır
  }
  ol(D) { this.can = this.T.can * this.E.yikil - 0.01; this.canli = true; if (this.evreNo < 3) this.evreNo = 3; MuhtarSon.yikil(D, this); }
  karsilandi(D) { this.vurdu = 'karsilandi'; this.karsiT = this.T.karsila.acik; this.durumAyarla('sendele'); this.dt = 60 - this.T.karsila.acik; D.ses('denge'); }
  draw(g, D, kx, ky) {
    const T = this.T, R = this.R, d = this.durum, Z = PAL.deniz, TZ = PAL.tuz, K = PAL.kehribar, zy = Math.round((R.y + T.arena.zemin) * TS - ky), uy = this.uyariKalan(), M = this.merkez();
    for (const w of this.dalgalar) { const X = Math.round(w.x - kx), yon = Math.sign(w.vx); for (let k = 0; k < T.muhur.boy; k++) { g.fillStyle = k < 2 ? TZ[1] : k < 6 ? Z[4] : Z[3]; const gen = 2 + Math.round(k * 0.6); g.fillRect(X - gen + yon * Math.round((T.muhur.boy - k) * 0.4), zy - T.muhur.boy + k, gen * 2, 1); } }
    for (const e of this.eller) { const X = Math.round(e.x - kx), r = T.yoklama.r, u = Math.min(1, e.t / T.yoklama.uyari);
      if (e.t < T.yoklama.uyari) { g.globalAlpha = 0.35 + 0.45 * u; g.fillStyle = PAL.tehlike[1]; g.fillRect(X - Math.round(r * u), zy - 1, Math.round(r * 2 * u), 2); g.globalAlpha = 1; g.fillStyle = Z[4]; for (let i = 0; i < 4; i++) g.fillRect(X - 9 + i * 6, zy - 2 - ((e.t + i * 7) % 12 >> 1), 2, 2); }
      else { const h = Math.round(T.yoklama.boy * Math.min(1, (e.t - T.yoklama.uyari + 2) / 5) * (e.t > T.yoklama.uyari + T.yoklama.akt ? 0.4 : 1)); for (const [q, s] of [[-9, 0.8], [-1, 1], [7, 0.7]]) { const H = Math.round(h * s); g.fillStyle = Z[3]; g.fillRect(X + q, zy - H, 4, H); g.fillStyle = Z[4]; g.fillRect(X + q, zy - H, 1, H); g.fillRect(X + q - 1, zy - H - 3, 1, 4); g.fillRect(X + q + 1, zy - H - 4, 1, 4); g.fillRect(X + q + 3, zy - H - 3, 1, 4); } } }
    if (d === 'gecis' && this.dt < 60) { const [a, b] = this.sinir(), [a0, b0] = T.arena.sinir[this.evreNo - 2] || [a, b]; g.fillStyle = PAL.tehlike[1]; g.globalAlpha = 0.3 + 0.4 * ((this.dt >> 2) % 2); g.fillRect(Math.round((R.x + a0) * TS - kx), zy - 1, (a - a0) * TS, 3); g.fillRect(Math.round((R.x + b + 1) * TS - kx), zy - 1, (b0 - b) * TS, 3); g.globalAlpha = 1; }
    const yik = d === 'yikildi' || d === 'karar', yur = Math.abs(this.vx) > 0.2 ? (this.anim >> 3) % 2 : 0, kalk = uy >= 0 ? 1 : 0, ind = d === 'saldiri' || d === 'saldiri2' || d === 'toparlan' || d === 'muhur2_uyari' && this.dt < 6;
    FenerDusman.tuvalCiz(this, g, D, kx, ky, P => { const y = yik ? 9 : d === 'sendele' ? 2 : (this.anim >> 5) % 2;
      P(3, 24 + y, 4, 10 - y, Z[0]); P(9 + yur, 24 + y, 4, 10 - y, Z[0]);                                                             // çizmeler
      P(0, 9 + y, 16, 19, Z[1]); P(1, 9 + y, 5, 18, Z[2]); P(6, 11 + y, 2, 17, PAL.gece[0]); P(-1, 24 + y, 18, 5, Z[1]);              // uzun kaftan
      for (let i = 0; i < 5; i++) P(i * 4 - 1, 29 + y, 2, 2 + (i * 3 + (this.anim >> 4)) % 3, Z[2]);
      P(-2, 9 + y, 20, 4, PAL.kabuk[1]); P(-2, 9 + y, 20, 1, PAL.kabuk[2]); P(4, 12 + y, 9, 1, K[2]); P(8, 13 + y, 3, 3, K[3]);       // kürk yaka, muhtarlık zinciri ve mührü
      P(3, 1 + y, 10, 9, Z[3]); P(4, 2 + y, 5, 7, Z[4]); P(8, 4 + y, 4, 2, PAL.gece[0]); P(10, 4 + y, 1, 1, K[4]); P(5, 8 + y, 8, 4, TZ[0]); P(6, 11 + y, 5, 3, TZ[0]);   // yüz, ak sakal
      P(2, -3 + y, 12, 4, PAL.gece[1]); P(4, -5 + y, 8, 3, PAL.gece[1]); P(2, y, 12, 1, PAL.yaprak[1]); P(1, y, 1, 6, PAL.yaprak[2]); // kalpak, yosun
      P(-3, 16 + y, 7, 8, PAL.kabuk[2]); P(-2, 17 + y, 5, 6, TZ[0]); P(-1, 18 + y, 3, 1, Z[1]); P(-1, 20 + y, 3, 1, Z[1]);            // koltuğundaki defter
      if (yik) P(14, 30, 26, 2, PAL.kabuk[2]);
      else if (ind) { P(12, 18 + y, 38, 3, PAL.kabuk[3]); P(44, 13 + y, 7, 13, PAL.tas[1]); P(45, 14 + y, 5, 3, K[2]); P(12, 17 + y, 4, 5, Z[4]); }
      else if (kalk) { P(12, -14 + y, 3, 34, PAL.kabuk[3]); P(8, -20 + y, 11, 8, PAL.tas[1]); P(9, -19 + y, 9, 2, K[2]); P(11, 12 + y, 4, 5, Z[4]); }
      else { P(17, -2 + y, 3, 36 - y, PAL.kabuk[3]); P(14, -7 + y, 9, 7, PAL.tas[1]); P(15, -6 + y, 7, 2, K[2]); P(14, 15 + y, 5, 4, Z[4]); } });      // mühürlü asa
    for (let i = 0; i < 4; i++) { const k = (this.anim * 0.7 + i * 11) % 34; g.fillStyle = Z[4]; g.fillRect(Math.round(M.gx - kx) - 6 + i * 4, Math.round(M.gy - ky) - 16 + Math.round(k), 1, 2); }
    if (uy >= 0) this.parilti(g, D, M.gx - kx + this.face * 8, M.gy - ky - 30);
  }
}
DUSMAN_SINIF.muhtar = MuhtarBoss;

const MuhtarSon = {
  suz(L) { return L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0])); },
  get B() { return Dunya.varliklar.find(v => v instanceof MuhtarBoss && !v.sil); },
  kilitli(id) { const B = id === 'batik_muhtar' && this.B; return !!(B && B.evreNo > 0 && B.durum !== 'karar' && !B.donuk && !Dunya.p.olu); },
  /* döşeme: evre 0-1 sağlam, 2 ve 3'te iki yandan çöker */
  dose(R, evre) { const A = DUSMAN.muhtar.arena, [a, b] = A.sinir[evre]; for (let x = 1; x < R.w - 2; x++) R.grid[A.zemin][x] = x >= a && x <= b ? '#' : '.'; R.tuval = null; this.no = (this.no || 0) + 1; },
  cok(D, R, evre) { const A = DUSMAN.muhtar.arena, [a, b] = A.sinir[evre], y = (R.y + A.zemin) * TS; for (let x = 1; x < R.w - 2; x++) if (R.grid[A.zemin][x] === '#' && (x < a || x > b)) D.patla((R.x + x) * TS + 8, y, 4, [PAL.kabuk[2], PAL.kabuk[3], PAL.deniz[4]], 2); this.dose(R, evre); D.ses('kirildi'); D.sarsinti = Math.max(D.sarsinti, 12); },
  odayaGir(D, oda) {
    this.unut = null; if (oda.id !== 'batik_muhtar') return; const A = DUSMAN.muhtar.arena;
    if (Anlati.oldu('muhtar_bitti')) { this.dose(oda, 2); Fener.ozel.batik_muhtar = A.su[2]; return; }
    this.dose(oda, 0); Fener.ozel.batik_muhtar = 16.6; D.varliklar = D.varliklar.filter(v => !(v instanceof MuhtarBoss)); this.bossKur(D, oda); this.sahneBekle = true;
  },
  bossKur(D, oda) { let B = this.B; if (B) return B; B = new MuhtarBoss('muhtar', oda.id, 22, 12, 'muhtar'); B.fark = 2; D.varliklar.push(B); return B; },
  adim(D) {
    if (D.aktif.id !== 'batik_muhtar') return; const B = this.B, A = DUSMAN.muhtar.arena, p = D.p;
    if (B && B.evreNo > 0) { const h = A.su[B.evreNo - 1], s = Fener.ozel.batik_muhtar; if (s > h) Fener.ozel.batik_muhtar = Math.max(h, s - A.suHiz); }
    if (this.sahneBekle && p.kim === 'goko' && p.onGround && !p.olu && !Sahne.aktif && !Secenek.aktif && !D.yazi && p.x < 38 * TS) { this.sahneBekle = false; this.karsilasma(D, D.aktif); return; }
    if (!B || !(B.evreNo > 0) || p.olu || Sahne.aktif || D.yazi) return;
    if ((p.suda || p.durum === 'tutun') && this.elT != null) { if (++this.elT >= A.elBekle) { this.elT = 0; D.ses('sersem'); Anlati.olay('muhtar_eller'); D.oyuncuVur(1, D.aktif.x * TS + p.x + 5, 1); } } else if (p.onGround) this.elT = 0;                             // suda kalanı eller tutar
    const U = this.unut; if (U && U.harf > 0 && ++U.t >= DUSMAN.muhtar.unutma.harf) { U.t = 0; U.harf--; p.canMax = Math.max(2, p.canMax - DUSMAN.muhtar.unutma.can); p.can = Math.min(p.can, p.canMax); D.ses('sondur'); D.sarsinti = 5;
      Telsiz.soyle([U.harf ? ['not', 'Defterde adından bir harf daha silindi.'] : ['goko', 'Ben... Adım neydi?']]); }
  },
  /* ---------------- karşılaşma ---------------- */
  karsilasma(D, o) {
    const B = this.bossKur(D, o), ilk = !Anlati.oldu('muhtar_tanisti'); Anlati.olay('muhtar_tanisti'); D.p.vx = 0; D.afis = { ust: 'Muhtarın Evi', ad: 'Boğulmuş Muhtar', t: 150 }; if (typeof Ses === 'object' && Ses.tema) Ses.tema('duman');
    const L = ilk ? [['not', 'Masanın başında biri yazıyor. Kalemi suya batırıyor; mürekkep yerine su yazıyor.'], ['muhtar', 'Kapıyı kapat. Su girer.'], ['goko', 'Su otuz yıl önce girmiş.'], ['muhtar', 'Yüz on dört kişi. Hepsini yazdım. Çizdim. Bir satır boş kaldı. Her gece sayıyorum, bir satır boş.'],
      ['not', 'Göğsünde, zincirin ucunda mühür değil bir taş parçası asılı.'], ['muhtar', 'Sen kimsin? Adını söyle. Yazayım, bitsin.']] : [['muhtar', 'Yine boş. Satır yine boş. Adını söyle.']];
    Sahne.baslat([{ soyle: L }, { sor: { soru: ['muhtar', 'Adın?'], secenekler: [
      { metin: 'İlyas. Muhtar İlyas.', kosul: ['olay:not_batik_meydan_1'], fn: () => this.adiyla(D, B) },
      { metin: 'Göko. Doğan\'ın oğlu.', satirlar: [['muhtar', 'Doğan. O bize yağ indirirdi, geceleri. İyi çocuktu.'], ['not', 'Yazdı. G. Ö. K. O. Kalem kalkınca mürekkep akmaya başladı; sende bir şey de onunla.'], ['muhtar', 'Yazdığım unutur. Üzülme. Unutunca acımıyor.']], fn: () => { this.adVer = true; }, adimlar: [{ fn: () => this.basla(D, B, 'gercek') }] },
      { metin: 'Söylemem. Boynundaki parçayı ver.', satirlar: [['muhtar', 'Onlar da adlarını söylemedi. Kapıyı kapatanlar.'], ['muhtar', 'O zaman çizerek bulurum.']], adimlar: [{ fn: () => this.basla(D, B, 'sus') }] },
    ] } }]);
  },
  basla(D, B, yol) {
    if (B.evreNo) return; B.evreNo = 1; B.durumAyarla('kovala'); Anlati.olay('muhtar_dovus'); this.elT = 0; D.ses('can');
    if (yol === 'gercek') { B.can = B.T.can * B.T.unutma.zayif; this.unut = { harf: 4, t: 0 }; Anlati.olay('ad_deftere_yazildi'); }
  },
  /* sahte ad: kendi adı */
  adiyla(D, B) {
    B.durumAyarla('karar'); Anlati.olay('muhtar_adiyla');
    Sahne.baslat([{ soyle: [['not', 'Yazmaya başladı. İ. L. Kalem ikinci harfte durdu.'], ['muhtar', 'Bu ad... Bu adı ben her sayfanın altına yazıyordum.'], ['not', 'Defterin başına döndü. Yüz on dört satır, yüz on dört çizgi. Kendi adını hiç yazmamış.'],
      ['muhtar', 'Yüz on beş. Boş satır benimmiş.'], ['muhtar', 'Otuz yıldır kendimi arıyormuşum. Başkalarının adıyla.'], ['not', 'Adını yazdı. Üstünü sen çizdin. Zincirdeki parçayı avucuna bıraktı.'], ['muhtar', 'Defteri yukarı çıkar. Kuru bir yerde okunsun.']] }, { fn: () => { Anlati.secim('muhtar', 'ad', 'Muhtar\'ın defterindeki boş satıra kendi adını yazdırdın.'); this.bitir(D, B, 'ad'); } }]);
  },
  yikil(D, B) {
    if (['yikildi', 'karar'].includes(B.durum)) return; B.durumAyarla('yikildi'); B.vx = 0; B.dalgalar = []; B.eller = []; D.sarsinti = 12; D.ses('denge'); D.p.canMax = Lider.KAHRAMAN.goko.can + (D.d.canKabi || 0) + ParcaKarar.canEk();
    const U = this.unut; this.unut = null;
    Sahne.baslat([{ soyle: [['not', 'Asa kırıldı. Muhtar dizlerinin üstüne çöktü; defteri göğsüne bastırdı, ıslanmasın diye.'], ...(U ? [['not', 'Sayfadaki "Göko" yarım kalmış. Kalanını sen silmedin; o durdu.']] : []), ['muhtar', 'Mühürlü tahılı sordum. Sordum, o kadar. Ertesi gece bendi açtılar.'], ['muhtar', 'Kaydı olmayan ölmemiş sayılır dediler. Ben de kaydettim.']] },
      { sor: { soru: ['muhtar', 'Bitti mi? Sayayım mı bir daha?'], secenekler: [
        { metin: 'Kapat defteri. Hepsi burada.', secim: ['muhtar', 'sustur', 'Muhtar\'ın defterini kapattın; saymayı bıraktı.'], satirlar: [['muhtar', 'Hepsi burada.'], ['not', 'Kapağı kapattı. Eli üstünde kaldı. Su bir daha kıpırdamadı.']], adimlar: [{ fn: () => this.bitir(D, B, 'sustur') }] },
        { metin: 'Defteri yukarı çıkaracağım.', secim: ['muhtar', 'defter', 'Muhtar\'ın defterini yukarı, köye götürmeye söz verdin.'], satirlar: [['muhtar', 'Islatma. Yüz on dört kişi. Sayfaları sırayla çevir, karışmasınlar.'], ['not', 'Defteri iki eliyle uzattı. Bırakması uzun sürdü.']], adimlar: [{ fn: () => this.bitir(D, B, 'defter') }] },
      ] } }]);
  },
  bitir(D, B, yol) {
    B.durumAyarla('karar'); B.canli = false; B.sil = true; const m = B.merkez(); D.patla(m.gx, m.gy, 26, [PAL.deniz[4], PAL.tuz[1], PAL.deniz[3]], 2); D.ses('can');
    if (Game.save.shards) Game.save.shards.p3 = 'oyuncu'; Anlati.olay('muhtar_bitti'); this.dose(D.aktif, 2); if (Fener.ozel.batik_muhtar > DUSMAN.muhtar.arena.su[2]) Fener.ozel.batik_muhtar = DUSMAN.muhtar.arena.su[2];
    D.p.canMax = Lider.KAHRAMAN.goko.can + (D.d.canKabi || 0) + ParcaKarar.canEk(); D.p.can = D.p.canMax; if (typeof Ses === 'object' && Ses.tema) Ses.tema(null);
    D.kaydet();
    D.soyle(this.suz([['not', '*Fener parçası.* Avucunda atıyor. Yukarıda, suyun çok üstünde bir şey ona cevap verdi.'], ['esref', 'Göko. Huzme durdu. Dokuz saniyede bir dönüyordu; durdu.'], ['esref', 'Köyün üstünde duruyor. Tam senin üstünde.'], ['eftu', 'Çık oradan. Kıyıdan git. Ve koş.']]));
  },
  hud(c, D) { const U = this.unut; if (!U || D.aktif.id !== 'batik_muhtar') return; const A = ['G', 'Ö', 'K', 'O'], x = c.canvas ? 320 : 320;
    text(c, 'defterde adın', x, 40, 10, PAL.sis[4], 'center'); for (let i = 0; i < 4; i++) text(c, i < U.harf ? A[i] : '·', x - 27 + i * 18, 58, 16, i < U.harf ? (i === U.harf - 1 && U.t > DUSMAN.muhtar.unutma.harf - 240 && (D.t >> 3) % 2 ? PAL.tehlike[2] : PAL.tuz[1]) : PAL.sis[3], 'center'); },
};
Object.assign(HIKAYE_VERI.etki, {
  'secim:muhtar=ad': { fac: { bekciler: 12, meclis: 6 }, kanit: 'batik_defter' }, 'secim:muhtar=sustur': { fac: { bekciler: 8 } }, 'secim:muhtar=defter': { fac: { meclis: 8, bekciler: 3, saray: -6 }, kanit: 'batik_defter' },
});
Object.assign(KARAR_SONUC, {
  'secim:muhtar=ad': { perde: { bayrak: 'muhtar_dindi', sonuc: 'Batık Köy\'ün defteri kuru bir yerde. Yüz on beş ad; sonuncusu Muhtar\'ın.' } },
  'secim:muhtar=sustur': { perde: { bayrak: 'muhtar_dindi', sonuc: 'Batık Köy\'ün defteri suyun altında kapalı kaldı.' } },
  'secim:muhtar=defter': { perde: { bayrak: 'muhtar_defteri', sonuc: 'Batık Köy\'ün defteri köye çıktı: yüz on dört ad.' } },
});
