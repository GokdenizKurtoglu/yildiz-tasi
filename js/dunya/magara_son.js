'use strict';
/* Yıldız Taşı: 2. perdenin sonu (Phase 5.2, adım 8c). Boss Çavuş Duman (Eski Fener Mahzeni) ve Göko'nun büyük seçimi. GDD > 8, NARRATIVE > 3.5, 3.6, 5.
   Evreler: 1) yankılardan emir: Duman geride, iki asker dizilir (Halil kaçtıysa biri eksik) · 2) duman karanlığı: oda kararır, Duman görünmez;
   her emrinde sesi bir halka gibi yerini gösterir; çan ve Eşref'in fişeği onu açığa çıkarır · 3) hatırlama: yıkılır, itiraf eder.
   Öldürmeden çözüm: G.'nin mektubunu göstermek ya da "Adını sordun mu?" (toplu mezarın adları). İki yol da dövüşü erken bitirir.
   Büyük seçim: öldür (intikam) · bağışla (tanık) · Meclis'e götür (adalet; en az iki kanıt ister). Üç arkadaş ayrı tepki verir; sonuçlar sonraki perdelere bayrak.
   Sonra köye dönüş: köy değişmiş (Duman'ın akıbeti, Sabri, Halil, Kenan, Saray'ın nöbetçileri) ve "İkinci perdenin sonu". Sayılar DUSMAN.duman (his_ayar'a eklenir). */
DUSMAN.duman = { ad: 'Çavuş Duman', aile: 'muhafiz', kutle: 3, yuzey: 'zirh', w: 14, h: 32, can: 30, denge: 14, hiz: 0.6, kovala: 1.0, gorus: 400, her: true, alarmR: 0, boss: true, figur: 'duman',
  saldiri: { menzil: 44, uyari: 24, akt: 8, top: 22, kutu: [0, 46, -6, 30], hasar: 1, itme: 3.6 },
  // sağlamlaştırma 2c: üç evrede üç ayrı dövüş, dokuz saldırı. Zırh: açık değilken vuruş %15 işler; üç vuruş üst üste yerse karşı kesik.
  zirh: { carpan: 0.15, denge: 0.2, sabir: 3, pencere: 80, kontraUyari: 14, enCok: 0.25, acikSinir: 0.12 }, karsila: { acik: 20, carpan: 1 },
  evre: { askerSay: 2, takviye: 2, takviyeAra: 420, dumanEsik: 0.7, hatirlaEsik: 0.35, yikilEsik: 0.15, sesR: 26, gorunme: 50, gecis: 120, ara: 70 },
  ikili: { uyari2: 16 }, emir: { uyari: 30, bekle: 50 }, mangal: { uyari: 30, hiz: 2.4, boy: 10 }, atilim: { uyari: 32, hiz: 4.4, sure: 34, top: 34 },
  yanki: { uyari: 44 }, kivilcim: { uyari: 30, hiz: 2.6, boy: 8 }, sonEmir: { uyari: 22, ara: 16, agirUyari: 30, agirHasar: 2, r: 60, top: 44 }, yemin: { uyari: 46, r: 14 } };
Figur.TIP.duman = { ad: 'Çavuş Duman', silah: 'pala', gen: 2, boy: -1, ceket: [PAL.gece[1], PAL.tas[0], PAL.kehribar[1]], astar: PAL.kehribar[0], etek: 'uzun', atki: null, serit: PAL.kehribar[3],
  pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.gece[0], PAL.gece[0]], sac: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], migfer: false, el: PAL.ten[1] };
ORMAN.konusmaci.duman = ['Çavuş Duman', '#cf7d2e'];

class DumanBoss extends Dusman {
  /* Çavuş Duman (2. perdenin boss'u; sağlamlaştırma 2c). Üç evre, üç ayrı dövüş:
     1) Sıra (can %70'e dek): askerleriyle birlikte. İkili kesik · "Sıra!" (askerler aynı anda dürter, Duman geri çekilir) · mangal tekmesi (yerde yuvarlanan
        korlar: zıpla). Askerler düşerse borazanla takviye çağırır (en çok iki).
     2) Duman (%70 → %35): mangalı devirir, mahzen kararır; görünmez ama okunur: çizme sesi halkaları, kılıcının ucundaki parıltı, kıvılcımlar.
        Dumandan atılım (içinden geçerek kaç) · sahte yankılar (yalnız gerçeğinin kılıcı parlar) · kıvılcım izi (kılıcı yerde sürür: zıpla).
     3) Hatırlama (%35 → %15): duman incelir, Duman çözülür. Son emir (üç vuruşluk dizi, sonuncusu ağır ve şok dalgalı) · yemin taşı (tavandan taş;
        düşecek yerler işaretli). %15'te yıkılır: yargı oyuncunun (DumanSon.yikil). Arena: iki mangal (tekmelenir, ışık verir), devrilen orta mangal, tavan. */
  constructor(...a) { super(...a); Object.assign(this, { durum: 'bekle', evreNo: 0, emirT: 0, face: -1, sira: 0, dalgalar: [], taslar: [], yankilar: [], takviyeSay: 0, takviyeT: 0, sesT: 0 }); }
  get E() { return this.T.evre; }
  uyariKalan() { const T = this.T, d = this.durum, U = { uyari: T.saldiri.uyari, uyari2: T.ikili.uyari2, mangal_uyari: T.mangal.uyari, atilim_uyari: T.atilim.uyari, yanki_uyari: T.yanki.uyari,
      kivilcim_uyari: T.kivilcim.uyari, son_uyari: T.sonEmir.uyari, son2_uyari: T.sonEmir.ara, son3_uyari: T.sonEmir.agirUyari, yemin_uyari: T.yemin.uyari, emir_uyari: T.emir.uyari }[d];
    return U == null ? -1 : Math.max(0, U - this.dt); }
  uyariToplam() { const T = this.T; return { uyari: T.saldiri.uyari, uyari2: T.ikili.uyari2, mangal_uyari: T.mangal.uyari, atilim_uyari: T.atilim.uyari, yanki_uyari: T.yanki.uyari, kivilcim_uyari: T.kivilcim.uyari,
      son_uyari: T.sonEmir.uyari, son2_uyari: T.sonEmir.ara, son3_uyari: T.sonEmir.agirUyari, yemin_uyari: T.yemin.uyari, emir_uyari: T.emir.uyari }[this.durum] || 1; }
  tehlikeR() { const d = this.durum; return d === 'atilim_uyari' || d === 'yanki_uyari' ? 400 : ['mangal_uyari', 'kivilcim_uyari', 'yemin_uyari', 'emir_uyari', 'son3_uyari'].includes(d) ? 0 : this.T.saldiri.menzil + 28; }
  kacisYonu() { return this.durum === 'atilim_uyari' || this.durum === 'yanki_uyari' ? 1 : -1; }
  tehlikeler() { const L = this.dalgalar.map(w => ({ tur: 'dalga', x: w.x, vx: w.vx })); for (const t of this.taslar) if (!t.yerde) L.push({ tur: 'alan', x0: t.x - this.T.yemin.r, x1: t.x + this.T.yemin.r, kalan: t.dusuyor ? 2 : 99 });
    if (this.durum === 'son3_uyari') L.push({ tur: 'zipla', kalan: this.uyariKalan() }); return L; }
  acikMi() { return ['toparlan', 'sendele'].includes(this.durum) || this.karsiT > 0; }
  kontraHazir() { return this.canli && this.evreNo >= 1 && this.durum === 'kovala'; }
  kontra(D) { this.face = Math.sign(Savas.oyuncuMerkez(D).gx - this.merkez().gx) || this.face; this.durumAyarla('uyari'); this.dt = Math.max(0, this.T.saldiri.uyari - this.T.zirh.kontraUyari); D.ses('uyari'); }
  gorunur(D) { return this.evreNo !== 2 || this.sesT > 0 || D.yankiT > 0 || DumanSon.fisekT > 0 || ['toparlan', 'sendele', 'gecis'].includes(this.durum); }
  update(D) {
    if (this.donuk) return;
    if (!this.canli && this.durum !== 'olu') return;
    this.dalgaAdim(D); this.taslarAdim(D);
    if (this.evreNo === 0 || this.durum === 'yikildi' || this.durum === 'karar') { this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; this.vy = Math.min(MAXFALL, this.vy + GRAV); this.vx *= 0.8; moveBody(this, this.R, false); return; }
    this.t++; this.dt++; this.anim++; if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; if (this.karsiT > 0) this.karsiT--; if (this.sesT > 0) this.sesT--;
    const T = this.T, E = this.E, m = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - m.gx, oran = this.can / T.can; let vx = 0;
    // evre geçişleri
    if (this.evreNo === 1 && oran <= E.dumanEsik && this.durum !== 'gecis') { this.evreNo = 2; this.durumAyarla('gecis'); DumanSon.dumanEvresi(D, this); }
    if (this.evreNo === 2 && oran <= E.hatirlaEsik && this.durum !== 'gecis') { this.evreNo = 3; this.durumAyarla('gecis'); DumanSon.hatirlaEvresi(D, this); }
    if (this.evreNo === 3 && oran <= E.yikilEsik) { DumanSon.yikil(D, this); return; }
    if (this.evreNo === 1) this.takviyeAdim(D);
    const d = this.durum;
    switch (d) {
      case 'gecis': if (this.dt > E.gecis) this.durumAyarla('kovala'); break;
      case 'kovala': {
        this.yonel(Math.sign(dx)); const ad = Math.abs(dx);
        if (this.evreNo === 1 && D.varliklar.some(v => v.dumanAskeri && v.canli) && ad < 70) vx = -this.face * 0.5;      // askerleri varken geride durur
        else if (ad > 30) vx = this.face * T.kovala * (this.evreNo === 3 ? 1.2 : 1);
        if (this.dt > E.ara / (this.evreNo === 3 ? 1.3 : 1)) this.saldiriSec(D, ad);
        break;
      }
      case 'uyari': if (this.dt >= T.saldiri.uyari) { this.durumAyarla('saldiri'); this.vurdu = false; D.ses('pala'); this.kivilcimSac(D, 4); } break;
      case 'saldiri': if (this.dt <= T.saldiri.akt) this.saldiriKontrol(D); else if (this.vurdu !== 'karsilandi') { this.yonel(Math.sign(dx)); this.durumAyarla('uyari2'); D.ses('uyari'); } break;
      case 'uyari2': if (this.dt >= T.ikili.uyari2) { this.durumAyarla('saldiri2'); this.vurdu = false; D.ses('pala'); this.kivilcimSac(D, 4); } break;
      case 'saldiri2': if (this.dt <= T.saldiri.akt) this.saldiriKontrol(D); else this.durumAyarla('toparlan'); break;
      case 'toparlan': if (this.dt > (this.topSure || T.saldiri.top)) { this.topSure = 0; this.durumAyarla('kovala'); } break;
      case 'sendele': if (this.dt > 60) { this.denge = T.denge; this.durumAyarla('kovala'); } break;
      case 'emir_uyari': vx = -this.face * 0.6; if (this.dt >= T.emir.uyari) this.emirVer(D); break;
      case 'emir': vx = -this.face * 0.4; if (this.dt > T.emir.bekle) this.durumAyarla('kovala'); break;
      case 'mangal_uyari': if (this.dt >= T.mangal.uyari) this.mangalTekme(D); break;
      case 'atilim_uyari': this.yonel(Math.sign(dx)); if (this.dt % 10 === 1) this.cizme(D, m.gx); if (this.dt >= T.atilim.uyari) { this.durumAyarla('atilim'); this.vurdu = false; D.ses('pala'); } break;
      case 'yanki_uyari': if (this.dt % 12 === 1) for (const y of this.yankilar) Savas.efekt.push({ tur: 'halka', gx: y, gy: m.gy, r: T.evre.sesR, t: 18, t0: 18 });
        if (this.dt >= T.yanki.uyari) { this.yankilar = []; this.durumAyarla('atilim'); this.vurdu = false; D.ses('pala'); } break;
      case 'atilim': {
        vx = this.face * T.atilim.hiz; if (D.t % 3 === 0) this.kivilcimSac(D, 1);
        const k = this.kutu(D), p = D.p, ao = D.aktif, B = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h };
        if (!this.vurdu && Savas.kutuKes(k, B)) this.vurdu = D.oyuncuVur(1, m.gx, 4, this);
        if (this.hitWall && this.dt > 3 || this.dt > T.atilim.sure) { this.durumAyarla('toparlan'); this.topSure = T.atilim.top; this.sesT = T.atilim.top; }
        break;
      }
      case 'kivilcim_uyari': if (this.dt % 6 === 0) this.kivilcimSac(D, 2); if (this.dt >= T.kivilcim.uyari) { this.dalgaYolla(D, 'kivilcim'); this.durumAyarla('toparlan'); this.topSure = 30; this.sesT = 30; D.ses('kazma'); } break;
      case 'son_uyari': this.yonel(Math.sign(dx)); if (this.dt >= T.sonEmir.uyari) this.sonVur(D, 'son2_uyari'); break;
      case 'son2_uyari': this.yonel(Math.sign(dx)); if (this.dt >= T.sonEmir.ara) this.sonVur(D, 'son3_uyari'); break;
      case 'son3_uyari': this.yonel(Math.sign(dx)); if (this.dt >= T.sonEmir.agirUyari) this.agirVur(D); break;
      case 'son_vur': if (this.dt <= T.saldiri.akt) this.saldiriKontrol(D); else this.durumAyarla(this.sonrakiDurum || 'toparlan'); break;
      case 'yemin_uyari': if (this.dt >= T.yemin.uyari) { for (const t of this.taslar) t.dusuyor = true; D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 9); this.durumAyarla('toparlan'); this.topSure = 36; } break;
    }
    this.vx = this.itme ? this.itme * 0.4 : vx; if (this.itme) { this.itme *= 0.7; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    this.vy = Math.min(MAXFALL, this.vy + GRAV); moveBody(this, this.R, false);
  }
  saldiriSec(D, ad) {
    const L = this.evreNo === 1 ? ['ikili', 'emir', 'ikili', 'mangal'] : this.evreNo === 2 ? ['atilim', 'kivilcim', 'yanki', 'atilim'] : ['son', 'yemin', 'ikili', 'son'];
    let s = L[this.sira++ % L.length]; const askerVar = D.varliklar.some(v => v.dumanAskeri && v.canli);
    if (s === 'emir' && !askerVar) s = 'mangal';
    if ((s === 'ikili' || s === 'son') && ad > 70) { if (this.evreNo === 3) s = 'yemin'; else { this.durumAyarla('kovala'); return; } }
    const R = this.R, o = Savas.oyuncuMerkez(D);
    if (s === 'ikili') this.durumAyarla('uyari');
    else if (s === 'son') this.durumAyarla('son_uyari');
    else if (s === 'yemin') { this.durumAyarla('yemin_uyari'); const sol = (R.x + 2) * TS, sag = (R.x + R.w - 2) * TS; this.taslar = [o.gx, o.gx - 48, o.gx + 48].map(x => ({ x: Math.max(sol, Math.min(sag, x)), y: (R.y + 1) * TS, vy: 0, yerde: 0 })); D.ses('borazan'); Telsiz.soyle([['duman', 'Bu taşa el bastık. Hepimiz.']]); }
    else if (s === 'yanki') { this.durumAyarla('yanki_uyari'); const m = this.merkez(); this.yankilar = [m.gx + 70, m.gx - 70].map(x => Math.max(R.x * TS + 30, Math.min((R.x + R.w) * TS - 30, x))); Telsiz.soyle([['duman', ['Sol kanat!', 'Arkanda!', 'Burada!'][this.sira % 3]]]); }
    else this.durumAyarla(s + '_uyari');
    D.ses('uyari');
  }
  /* "Sıra!": yakındaki askerler aynı anda dürter */
  emirVer(D) { this.durumAyarla('emir'); D.ses('borazan'); const m = this.merkez(); Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy, r: this.E.sesR, t: 18, t0: 18 }); Telsiz.soyle([['duman', 'Sıra! Omuz omuza!']]);
    const o = Savas.oyuncuMerkez(D); for (const v of D.varliklar) if (v.dumanAskeri && v.canli && Math.abs(v.merkez().gx - o.gx) < 150) { v.fark = 2; v.face = Math.sign(o.gx - v.merkez().gx) || v.face; v.durumAyarla('kovala'); v.emirli = 60; } }
  takviyeAdim(D) {
    if (D.varliklar.some(v => v.dumanAskeri && v.canli)) { this.takviyeT = 0; return; }
    if (this.takviyeSay >= this.E.takviye || ++this.takviyeT < this.E.takviyeAra) return;
    this.takviyeT = 0; this.takviyeSay++; const R = this.R, sol = Savas.oyuncuMerkez(D).gx > (R.x + R.w / 2) * TS, tx = sol ? 3 : R.w - 4;
    const e = new Dusman('muhafiz', this.oda, tx, 13, 'duman_takviye_' + this.takviyeSay); e.dumanAskeri = true; e.fark = 2; e.durumAyarla('kovala'); D.varliklar.push(e);
    D.ses('borazan'); Telsiz.soyle([['duman', 'Borazan! Aşağı inin!']]); D.patla((R.x + tx) * TS + 8, (R.y + 13) * TS, 10, [PAL.kemik[0], PAL.tas[1]], 1.4);
  }
  /* mangal tekmesi: en yakın mangalı oyuncuya doğru tekmeler; korlar yerde yuvarlanır */
  mangalTekme(D) { this.durumAyarla('toparlan'); this.topSure = 26; D.ses('tok'); D.ses('efsun_kor'); this.dalgaYolla(D, 'kor'); Telsiz.soyle([['duman', 'Yan!']]); }
  dalgaYolla(D, tur) { const m = this.merkez(), o = Savas.oyuncuMerkez(D), y = this.R.y * TS + this.y + this.h, v = tur === 'kor' ? this.T.mangal.hiz : this.T.kivilcim.hiz, yon = Math.sign(o.gx - m.gx) || this.face;
    this.dalgalar.push({ x: m.gx + yon * 10, y, vx: yon * v, t: 0, tur }); if (tur === 'kivilcim') this.dalgalar.push({ x: m.gx - yon * 10, y, vx: -yon * v * 0.8, t: 0, tur }); }
  dalgaAdim(D) {
    if (!this.dalgalar.length) return; const R = this.R, p = D.p, ao = D.aktif, pb = { x0: ao.x * TS + p.x, x1: ao.x * TS + p.x + p.w, y0: ao.y * TS + p.y, y1: ao.y * TS + p.y + p.h };
    for (const w of this.dalgalar) { w.x += w.vx; w.t++; const boy = w.tur === 'kor' ? this.T.mangal.boy : this.T.kivilcim.boy;
      if (!w.vurdu && Savas.kutuKes({ x0: w.x - 5, x1: w.x + 5, y0: w.y - boy, y1: w.y }, pb)) w.vurdu = D.oyuncuVur(1, w.x, 2.6, w);
      if (D.t % 2 === 0) D.parca.push({ x: w.x, y: w.y - 2, vx: (Math.random() - 0.5) * 0.6, vy: -0.6 - Math.random() * 0.6, life: 14, c: w.tur === 'kor' ? PAL.kehribar[3] : PAL.kemik[0], g: 0.04 }); }
    this.dalgalar = this.dalgalar.filter(w => w.t < 220 && w.x > R.x * TS + 8 && w.x < (R.x + R.w) * TS - 8);
  }
  taslarAdim(D) {
    if (!this.taslar.length) return; const R = this.R, o = Savas.oyuncuMerkez(D), r = this.T.yemin.r;
    for (const t of this.taslar) { if (!t.dusuyor || t.yerde) continue; t.vy += 0.3; t.y += t.vy;
      if (R.solid(Math.floor(t.x / TS) - R.x, Math.floor(t.y / TS) - R.y)) { t.yerde = 1; D.ses('tok'); D.patla(t.x, t.y, 8, [PAL.tas[1], PAL.tas[0]], 1.4); }
      else if (!t.vurdu && Math.abs(o.gx - t.x) < r && t.y > o.gy && t.y < o.gy + 30) { t.vurdu = D.oyuncuVur(1, t.x, 1.6); t.yerde = 1; } }
    if (this.taslar.every(t => t.yerde)) this.taslar = [];
  }
  /* son emir: iki hızlı kesik, sonra ağır tepeden vuruş (şok dalgası, 2 hasar), sonra uzun açık */
  sonVur(D, sonraki) { this.durumAyarla('son_vur'); this.sonrakiDurum = sonraki; this.vurdu = false; D.ses('pala'); this.kivilcimSac(D, 3); }
  agirVur(D) { const T = this.T.sonEmir, m = this.merkez(), o = Savas.oyuncuMerkez(D); this.durumAyarla('toparlan'); this.topSure = T.top; D.ses('agir'); D.sarsinti = Math.max(D.sarsinti, 12);
    Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy + 14, r: T.r, t: 16, t0: 16 }); this.kivilcimSac(D, 10);
    if (Math.abs(o.gx - m.gx) < T.r && Math.abs(o.gy + 15 - m.gy) < 30 && D.p.onGround) D.oyuncuVur(T.agirHasar, m.gx, 4, this); }
  cizme(D, gx) { const m = this.merkez(); Savas.efekt.push({ tur: 'halka', gx, gy: m.gy + 14, r: 10, t: 12, t0: 12 }); D.ses('tok', 0.4); }
  kivilcimSac(D, n) { const m = this.merkez(); for (let i = 0; i < n; i++) D.parca.push({ x: m.gx + this.face * (10 + Math.random() * 12), y: m.gy + 8 + Math.random() * 8, vx: this.face * (0.5 + Math.random()), vy: -1 - Math.random(), life: 16, c: i % 2 ? PAL.kehribar[4] : PAL.kemik[0], g: 0.08 }); }
  vurul(h, o) {
    if (this.evreNo === 0 || ['yikildi', 'karar', 'bekle', 'gecis'].includes(this.durum)) return 'blok';
    const r = super.vurul(h, o); if (this.canli && this.can < this.T.can * this.E.yikilEsik) this.can = this.T.can * this.E.yikilEsik;        // ölmez: %15'te yıkılır (yargı oyuncunun)
    this.sesT = Math.max(this.sesT, this.E.gorunme); return r;
  }
  karsilandi(D) { this.vurdu = 'karsilandi'; this.karsiT = this.T.karsila.acik; this.durumAyarla('sendele'); this.dt = 60 - this.T.karsila.acik; this.sesT = 60; D.ses('denge'); }
  draw(g, D, kx, ky) {
    const R = this.R, x0 = R.x * TS - kx, y0 = R.y * TS - ky;
    // arena: iki yan mangal (sağlam ya da tekmelenmiş), korlar ve kıvılcım izleri, düşecek taşların gölgesi, sahte yankılar
    for (const w of this.dalgalar) { const x = Math.round(w.x - kx), y = Math.round(w.y - ky); g.fillStyle = w.tur === 'kor' ? PAL.kehribar[3] : PAL.kemik[0]; g.fillRect(x - 3, y - 3, 6, 3); g.fillStyle = PAL.kehribar[4]; g.fillRect(x - 1, y - 5, 2, 2); }
    for (const t of this.taslar) { const x = Math.round(t.x - kx); if (!t.dusuyor) { g.globalAlpha = 0.35 + 0.4 * Math.min(1, this.dt / this.T.yemin.uyari); g.fillStyle = PAL.tehlike[1]; g.fillRect(x - this.T.yemin.r, Math.round(y0 + 14 * TS) - 1, this.T.yemin.r * 2, 2); g.globalAlpha = 1; }
      else if (!t.yerde) { g.fillStyle = PAL.tas[1]; g.fillRect(x - 4, Math.round(t.y - ky) - 6, 8, 6); } }
    if (!this.gorunur(D)) {                                                                    // dumanda: yalnız kılıcın parıltısı ve çizme sesi
      const k = this.uyariKalan(); if (k >= 0) { const m = this.merkez(); this.parilti(g, D, m.gx - kx + this.face * 10, m.gy - ky - 10); }
      for (const y of this.yankilar) { g.globalAlpha = 0.5; g.fillStyle = PAL.kehribar[2]; g.fillRect(Math.round(y - kx) - 1, Math.round(this.merkez().gy - ky) - 10, 2, 2); g.globalAlpha = 1; }
      return; }
    super.draw(g, D, kx, ky);
  }
}
DUSMAN_SINIF.duman = DumanBoss;
MAGARA_ODALAR.magara_duman.dusman = [];                                    // boss sahne ile kurulur

const DumanSon = {
  fisekT: 0,
  /* mahzene ilk giriş: karşılaşma, (varsa) erken çözümler, dövüş başlar */
  odayaGir(D, oda) {
    if (oda.id !== 'magara_duman') { if (D.dumanT) D.dumanT = 0; return; }
    if (Anlati.oldu('duman_karar_verildi')) return;
    const B = this.bossKur(D, oda); if (Anlati.oldu('duman_tanisti')) { if (B.evreNo === 0 && !Sahne.aktif && !Secenek.aktif) this.basla(D, B); return; }
    Anlati.olay('duman_tanisti'); D.afis = { ust: 'Eski Fener Mahzeni', ad: 'Çavuş Duman', t: 150 }; if (typeof Ses === 'object' && Ses.tema) Ses.tema('duman');
    const L = [['duman', 'Doğan\'ın oğlu. Yüzü aynı. Planörden düşerken de bu yüzle bakıyordu.'], ['duman', 'Fenere ben girdim. Otuz kişi. Emir Kont\'tan geldi; elim benimdi.']];
    if (Karar.perde('secim:pitircik_hesap=intikam')) L.push(['duman', 'Bir çocuk için yemin etmişsin. Ben de bir kez yemin ettim. Bak ne oldum.']);
    if (Anlati.h.kanit.kerim_tanik) L.push(['kerim', 'Çavuşum. Çocuğu sizin emrinizle... Söyleyeceğim. Her şeyi.']);
    const S = [{ metin: 'Kılıcını çek.', fn: () => this.basla(D, this.bossKur(D, oda)) }];
    if (Anlati.h.kanit.g_mektubu) S.unshift({ metin: 'G.\'nin mektubunu göster.', fn: () => this.erkenCozum(D, this.bossKur(D, oda), 'mektup') });
    if (Anlati.h.kanit.toplu_mezar || ['bekci_rasim', 'bekci_nazli', 'bekci_omer'].every(a => D.d.adlar.includes(a))) S.unshift({ metin: 'Adlarını sordun mu? Rasim. Nazlı. Ömer.', fn: () => this.erkenCozum(D, this.bossKur(D, oda), 'adlar') });
    Sahne.baslat([{ soyle: L }, { sor: { soru: ['duman', 'Ne istiyorsun?'], secenekler: S } }]);
  },
  bossKur(D, oda) {
    let B = D.varliklar.find(v => v instanceof DumanBoss && !v.sil); if (B) return B;
    B = new DumanBoss('duman', oda.id, 26, 13, 'duman'); B.fark = 2; D.varliklar.push(B); return B;
  },
  basla(D, B) {
    if (B.evreNo) return; B.evreNo = 1; B.durumAyarla('kovala'); Anlati.olay('duman_dovus'); D.varliklar = D.varliklar.filter(v => !v.dumanAskeri);
    const n = Math.max(1, B.T.evre.askerSay - (Anlati.oldu('halil_kacti') ? 1 : 0));
    for (let i = 0; i < n; i++) { const e = new Dusman('muhafiz', B.oda, 14 + i * 5, 13, 'duman_asker_' + i); e.dumanAskeri = true; e.fark = 2; e.durumAyarla('kovala'); e.face = -1; D.varliklar.push(e); }
    if (Anlati.oldu('yardim_halil')) D.soyle([['not', 'Halil\'in söylediği gibi: ikisi borazanı çalacaktı. Biri eksik.']]);
  },
  dumanEvresi(D, B) {
    D.dumanT = 99999; D.sarsinti = Math.max(D.sarsinti, 8); D.ses('patlama'); Anlati.olay('duman_karanlik');
    for (const v of D.varliklar) if (v.dumanAskeri && v.canli) { v.canli = false; v.durumAyarla('kac'); }                          // askerler dumanda dağılır
    Telsiz.soyle([['duman', 'Fenerde de böyleydi. Karanlıkta herkes aynı görünür.']]);
    if (Anlati.oldu('yardim_esref') || Dunya.arkadasVar('esref') && Anlati.kosul(`iliski:bag:esref-goko.guven>=${HIKAYE_AYAR.iliskiEk.yardim}`)) { this.fisekT = 600; Telsiz.soyle([['esref', 'Tavandaki baca açık. Fişek atıyorum; bir süre onu göreceksin.']]); Anlati.olay('esref_fisek_duman'); }
    if (Anlati.oldu('yardim_eftu') && Dunya.arkadasVar('eftu')) { B.can -= 3; B.sesT = 60; Telsiz.soyle([['eftu', 'Arkasındayım. Şimdi!']]); Anlati.olay('eftu_yardim_duman'); }
  },
  hatirlaEvresi(D, B) {
    D.dumanT = 0; D.sarsinti = Math.max(D.sarsinti, 6); Anlati.olay('duman_hatirla');
    Telsiz.soyle([['duman', 'Bir çocuk lamba tutuyordu. Neden şimdi hatırlıyorum?'], ['duman', 'Son emir! ...Kime veriyorum? Kimse kalmadı.']]);
  },
  erkenCozum(D, B, yol) {
    Anlati.olay('duman_erken_' + yol);
    D.soyle(yol === 'mektup' ? [['not', 'Zarfı açtın. Kont\'un mührü, "UNUTUN" ve altında otuz ad.'], ['duman', '...Kendi mührümü tanıyorum. Bu listeyi ben yazdım. Sonra unuttum.']]
      : [['goko', 'Rasim. Nazlı. Ömer. On dört yaşındaydı.'], ['duman', 'Ömer... Lambayı tutan çocuk. Adını hiç sormadım.'], ['duman', 'Otuz yıl. Bir kez de adını sormadım.']], () => this.yikil(D, B, true));
  },
  yikil(D, B, erken) {
    B.durumAyarla('yikildi'); B.evreNo = 3; D.dumanT = 0; for (const v of D.varliklar) if (v.dumanAskeri && v.canli) { v.canli = false; v.durumAyarla('kac'); }
    if (typeof Ses === 'object' && Ses.tema) Ses.tema(null);
    const L = [['not', erken ? 'Duman kılıcını yere bıraktı ve dizlerinin üstüne çöktü.' : 'Duman yere çöktü. Duman dağıldı; mahzende ikiniz kaldınız.'],
      ['duman', 'Planörü ben düşürdüm. Kurşun benimdi. Doğan son anda kanadı köyden çevirdi; düştüğü yer boştu. Onu da ben unuttum.'],
      ['duman', 'Parça burada. Kont istiyordu. Al. Ya da beni öldür, sonra al. İkisi de aynı ağırlıkta.']];
    if (Anlati.oldu('yardim_tosun')) L.push(['not', 'Cebindeki taşa dokundun: Tosun Dede\'nin otuz çentiği. Duman taşı görünce gözlerini kapadı.']);
    if (Anlati.oldu('yardim_ekip_dogan')) L.push(['mete', 'Göko. Buradayız. Ne yaparsan yanındayız; ama sen karar ver.']);
    Sahne.baslat([{ soyle: L }, { fn: () => this.buyukSecim(D, B) }]);
  },
  /* Göko'nun büyük seçimi (süre yok: ağır karar) */
  buyukSecim(D, B) {
    B.durumAyarla('karar'); const kanitSay = Object.keys(Anlati.h.kanit).length;
    Secenek.ac({ soru: ['goko', 'Babamı düşüren adam.'], secenekler: [
      { metin: 'Öldür.', secim: ['duman_karar', 'oldur', 'Çavuş Duman\'ı öldürdün. Babanın intikamını aldın.'], fn: () => this.sonuc(D, B, 'oldur') },
      { metin: 'Bağışla. Yaşa ve hatırla.', secim: ['duman_karar', 'bagisla', 'Çavuş Duman\'ı bağışladın; Bekçilere tanık olacak.'], fn: () => this.sonuc(D, B, 'bagisla') },
      { metin: 'Kalk. Köye, Meclis\'in önüne.', kosul: [() => kanitSay >= 2], secim: ['duman_karar', 'meclis', 'Çavuş Duman\'ı yargılanmak üzere Meclis\'e götürdün.'], fn: () => this.sonuc(D, B, 'meclis') },
    ] });
  },
  sonuc(D, B, yol) {
    Anlati.olay('duman_karar_verildi'); const S = Game.save; if (S.shards) S.shards.p2 = 'oyuncu';
    // sağlamlaştırma 4c: Göko'nun penceresi (lider olarak ayartma): öldürmek intikamı seçmek; Meclis'e götürmek derdi (adalet) çözer
    if (typeof Ihanet === 'object') { Ihanet.ayart('goko_duman', yol === 'oldur'); if (yol === 'meclis') Ihanet.dertCoz('goko'); }
    const tepki = {
      oldur: [['not', 'Paları kaldırdın. Duman bakmadı; gözünü mahzenin kırık fenerine dikti.'], ['not', 'Bitti. Babanın adı bu taşa yazılmadı; Duman\'ınki de yazılmayacak.'],
        ['eftu', '...Bir kişi daha. Hesap tuttu mu, Göko?'], ['mete', 'Karanlıkta yeni bir ad. Onunki. Fısıltılar onu da sayıyor şimdi.'], ['esref', 'Tanık öldü. Kanıt artık yalnız kâğıt.']],
      bagisla: [['duman', 'Neden?'], ['goko', 'Çünkü ölürsen unutulursun. Yaşarsan anlatırsın.'],
        ['eftu', 'Saray onu geri ister. Bunu bil.'], ['mete', 'İyi yaptın, Göko. Fısıltılar bir an sustu.'], ['esref', 'Yaşayan bir tanık. Kâğıttan ağır.']],
      meclis: [['duman', 'Köyün önünde mi? Çocukların önünde mi?'], ['goko', 'Unutturduğun herkesin önünde.'],
        ['eftu', 'Meclis onu asar, Göko. Ya da Saray köyü yakar. İkisini de gördüm.'], ['mete', 'Köy bilsin. Bilsin ki bir daha sormadan ekmek almasın.'], ['esref', 'Tutanak tutulacak. İlk kez.']],
    }[yol].filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0]));
    Sahne.baslat([{ soyle: tepki }, { fn: () => {
      if (yol === 'oldur') { B.can = 0; B.ol(D, 'bitir'); } else { B.canli = false; B.sil = true; }
      Anlati.olay('perde2_bitti'); D.kaydet();
      D.soyle([['not', 'Mahzenin dibinde Saray\'ın eski asansörü. Halatı sağlam; yukarı, kuyunun dibine çıkıyor.']], () => this.koyeDonus(D, yol));
    } }]);
  },
  /* köye dönüş: köy değişmiş */
  koyeDonus(D, yol) {
    const M = D.odalar.koy_meydan; D.yerlestir(M, 14 * TS, 11 * TS - 30); D.solma = 40; D.odayaGir(M);
    const L = [['not', 'Kuyunun kapağını iterek çıktın. Köy uyanık; meydanda herkes.']];
    L.push(['not', { oldur: 'Duman\'ın palasını şenlik direğine sapladın. Kimse çıkarmaya yanaşmıyor.', bagisla: 'Duman arkanda, elleri çözük. Köylüler yolu açtı; kimse bir şey demedi.', meclis: 'Duman\'ı meydanın ortasına, kürsünün önüne getirdin. Melisa Meclis\'i topladı.' }[yol]]);
    if (yol !== 'oldur') L.push(['not', 'Gece yarısı Saray\'ın atlıları köyün çevresinde dolaştı. Sabah meydanın iki köşesinde nöbetçi vardı.']);
    if (Anlati.oldu('sabri_kurtuldu')) L.push(['not', 'Demirhanenin bacası yeniden tütüyor. Sabri örsün başında; sana bakıp başını salladı.']);
    if (Anlati.oldu('halil_kacti')) L.push(['kova', 'Halil eve döndü. Babasının yapmadığını yaptı: bir emri dinlemedi.']);
    if (Anlati.kosul('secim:kenan=bagisla')) L.push(['melisa', 'Kenan... Dokuz yıl. Merve onu hiç görmemişti. Kaskını tanıdı: her çiziminde o kask var.']);
    else if (Anlati.kosul('secim:kenan=bitir')) L.push(['melisa', 'Usta yukarı geldi. Bir kask getirdi. Merve\'ye vermemi istedi; veremedim.']);
    if (Anlati.oldu('tosun_oldu')) L.push(['mete', 'Tosun Dede\'nin atkısı bende. Köyde kimse onu hatırlamıyor. Ben hatırlıyorum.']);
    Sahne.baslat([{ soyle: L.filter(s => !['eftu', 'mete', 'esref'].includes(s[0]) || Dunya.arkadasVar(s[0])) }], D2 => { Anlati.olay('perde2_koy'); D2.kaydet(); const son = D3 => { D3.afis = { ust: 'İkinci perdenin sonu', ad: 'Hatırlayanlar', t: 220 }; D3.kaydet(); };
      if (typeof ParcaKarar === 'object') ParcaKarar.ac(D2, 'p2', D3 => ParcaKarar.ac(D3, 'p1', son)); else son(D2); });   // sağlamlaştırma 4e: parçanın kimde kalacağı
  },
  adim(D) { if (this.fisekT > 0) this.fisekT--; },
  /* 2. perdeden sonra köy: şenlik süsleri indirilmiş; Duman'ın akıbeti meydanda görünür (pala direkte / Saray nöbetçileri / kürsüde Duman) */
  dekorCiz(D, g, tip, x, y, a, b, R) {
    if (!R.koy || !Anlati.oldu('perde2_koy')) return tip.startsWith('p2');
    if (tip === 'flama' || tip === 'kandil') return true;
    if (!tip.startsWith('p2')) return false;
    if (a && !Anlati.kosul(a)) return true;
    if (tip === 'p2pala') { g.fillStyle = PAL.tas[1]; g.fillRect(x + 2, y - 34, 2, 16); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 2, y - 34, 1, 14); g.fillStyle = PAL.kabuk[1]; g.fillRect(x + 1, y - 18, 4, 2); g.fillRect(x + 2, y - 16, 2, 4); return true; }
    if (tip === 'p2nobet') { D.figurCiz(g, 'muhafiz', 'dur', (D.t >> 5) % 4, x - 6, y - 30, b || 1); return true; }
    if (tip === 'p2duman') { D.figurCiz(g, 'duman', 'otur', 0, x - 6, y - 30, -1); return true; }
    return true;
  },
  /* Duman bağırınca (ses halkası) ya da fişek/çan anında kehribar bir ışıkla görünür; mangal devrilene dek mahzen loş */
  isik(D, L, R, rx, ry) {
    if (R.id !== 'magara_duman') return; const B = D.varliklar.find(v => v instanceof DumanBoss && !v.sil); if (!B) return;
    const m = B.merkez(), ox = rx - R.x * TS, oy = ry - R.y * TS;
    if (B.evreNo < 2) L.push({ x: ox + m.gx, y: oy + m.gy, r: 60, g: 0.7, renk: PAL.kehribar[3], sic: 0.2 });
    else if (B.gorunur(D)) L.push({ x: ox + m.gx, y: oy + m.gy, r: this.fisekT > 0 ? 90 : 52, g: 0.8, renk: PAL.kehribar[3], sic: 0.25 });
  },
};
/* sonraki perdelere bayraklar (karar sonuçları) */
Object.assign(KARAR_SONUC, {
  'secim:duman_karar=oldur': { bolge: { oda: 'koy_meydan', sonuc: 'Duman\'ın palası şenlik direğinde. Bekçiler bir müttefik, Saray bir düşman kazandı.', satirlar: [['not', 'Direğe saplı pala paslanmaya başlamış. Çocuklar yanından geçmiyor.']] },
    perde: { bayrak: 'duman_olu', sonuc: 'Duman\'ın ölümü Fener Burnu\'na senden önce ulaştı.' } },
  'secim:duman_karar=bagisla': { bolge: { oda: 'koy_meydan', sonuc: 'Duman köyde yaşıyor; Saray onu geri istiyor.', satirlar: [['not', 'Meydanın köşesinde Saray nöbetçisi. Duman\'ın evinin kapısına bakıyor.']] },
    perde: { bayrak: 'duman_tanik', sonuc: 'Duman, Gece\'nin karşısında tanıklık etti.' } },
  'secim:duman_karar=meclis': { bolge: { oda: 'koy_meydan', sonuc: 'Duman Meclis\'in önünde yargılanıyor; Saray köyü kuşattı.', satirlar: [['not', 'Kürsünün önünde Meclis toplanmış. Köyün dört yanında Saray\'ın meşaleleri.']] },
    perde: { bayrak: 'duman_yargi', sonuc: 'Yargının tutanağı vadinin bütün köylerine okundu.' } },
});
Object.assign(HIKAYE_VERI.etki, {
  'secim:duman_karar=oldur': { fac: { bekciler: 10, saray: -20, meclis: -5 }, rupt: { eftu: 8, mete: 10, esref: 5 } },
  'secim:duman_karar=bagisla': { fac: { bekciler: 5, meclis: 5, saray: -5 }, rupt: { mete: -10, esref: -5 }, kanit: 'duman_tanik' },
  'secim:duman_karar=meclis': { fac: { meclis: 15, saray: -10 }, rupt: { mete: -6, esref: -8, eftu: 4 }, kanit: 'duman_yargi' },
});
HIKAYE_VERI.gorev.duman = { ad: 'Çavuş Duman', kisi: 'Göko', tur: 'ikilem', baslat: ['olay:duman_tanisti'], bitis: 'karar', sonucSecim: 'duman_karar',
  asamalar: [
    { id: 'tanis', metin: 'Eski Fener Mahzeni\'nde Çavuş Duman: feneri basan, Doğan\'ı düşüren.', tamam: ['olay:duman_tanisti'] },
    { id: 'itiraf', gizli: true, metin: 'Duman itiraf etti: kurşun onundu; Doğan son anda kanadı köyden çevirmiş.', tamam: [a => a.kosul('olay:duman_karar_verildi') || a.kosul('olay:perde2_bitti') || Anlati.h.secim.some(s => s.id === 'duman_karar')] },
    { id: 'karar', metin: 'Duman\'ın akıbeti.', tamam: ['olay:secim:duman_karar'] },
  ],
  odulSonuc: { oldur: { olay: 'yardim_bekciler' }, bagisla: { kanit: 'duman_tanik', kanitAd: 'Duman\'ın tanıklığı' }, meclis: { kanit: 'duman_yargi', kanitAd: 'yargı tutanağı' } },
  sonucMetin: { oldur: 'Duman\'ı öldürdün.', bagisla: 'Duman\'ı bağışladın; tanık olacak.', meclis: 'Duman\'ı Meclis\'e götürdün.' } };
ORMAN.odalar.koy_meydan.dekor.push(['p2pala', 14, 10, 'secim:duman_karar=oldur'], ['p2nobet', 3, 10, '!secim:duman_karar=oldur', 1], ['p2nobet', 38, 10, '!secim:duman_karar=oldur', -1],
  ['p2duman', 25, 10, 'secim:duman_karar=meclis'], ['p2duman', 33, 10, 'secim:duman_karar=bagisla']);
