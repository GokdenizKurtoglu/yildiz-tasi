'use strict';
/* Yıldız Taşı: yeni dünyanın ses efektleri (ART > 10). Yalnız Web Audio: osilatör + gürültü + süzgeç. Eski Sound altyapısını kullanır
   (aynı AudioContext, aynı sessize alma). Silah başına ayrı ses: pala ince metal ıslığı, ağır yarma gümbürtü, kuburluk kuru tok patlama +
   uzun kuyruk, testi fitil + gümbürtü, kalkan çınlaması. Vuruş sesi vuruş duraklamasıyla aynı karede çalar. */
const Ses = {
  _gur: null,
  gurultuTampon(c) {
    if (this._gur) return this._gur;
    const n = c.sampleRate * 1.5, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return (this._gur = b);
  },
  /* gürültü patlaması: süre, ses, süzgeç türü ve frekansı (başlangıç → bitiş), gecikme */
  gur(d, vol, tip = 'bandpass', f0 = 1200, f1 = f0, q = 1, gecik = 0) {
    const c = Sound.ctx; if (!c || Sound.muted || c.state !== 'running') return;
    const t = c.currentTime + gecik, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.gurultuTampon(c); F.type = tip; F.Q.value = q;
    F.frequency.setValueAtTime(f0, t); F.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(F); F.connect(g); g.connect(c.destination); s.start(t, Math.random()); s.stop(t + d + 0.05);
  },
  ton(f, d, tip, vol, kay = 0, gecik = 0) { Sound.tone(f, d, tip, vol, kay, gecik); },
  /* katmanlı vuruş (derinlik turu 2c): yüzey katmanı (zırh: metal çınlaması · ahşap: tok kuru ses · beden: boğuk darbe · sis: hışırtılı soluk)
     + ağırlık katmanı (orta: alçak gövde · ağır: derin gümbürtü ve kuyruk). Döner: çaldıysa true. */
  vurus(yuzey, agirlik, r) {
    const c = Sound.ctx; if (!c || Sound.muted || c.state !== 'running') return false;
    const kir = r === 'kirdi', blok = r === 'blok';
    if (yuzey === 'zirh') { this.ton(1240 + Math.random() * 120, blok ? 0.22 : 0.14, 'triangle', 0.06, -70); this.ton(1860, 0.1, 'sine', 0.03, -40); this.gur(0.05, 0.12, 'highpass', 4200, 3000, 1); }
    else if (yuzey === 'ahsap') { this.gur(0.07, 0.16, 'bandpass', 820, 520, 3); this.ton(210, 0.08, 'triangle', 0.06, -90); }
    else if (yuzey === 'sis') { this.gur(0.22, 0.1, 'highpass', 2200, 700, 0.8); this.ton(120, 0.12, 'sine', 0.06, -50); }
    else { this.gur(0.09, 0.2, 'lowpass', 900, 200, 1); this.ton(90, 0.12, 'sine', 0.14, -40); }
    if (agirlik === 'orta' || kir) this.ton(78, 0.18, 'sine', 0.12, -25);
    if (agirlik === 'agir') { this.ton(48, 0.42, 'sine', 0.26, -18); this.gur(0.5, 0.16, 'lowpass', 700, 60, 0.7); this.gur(0.9, 0.04, 'lowpass', 400, 80, 0.7, 0.08); }
    if (kir) this.gur(0.18, 0.12, 'bandpass', 420, 180, 3, 0.03);
    return true;
  },
  cal(n) {
    switch (n) {
      case 'pala': this.gur(0.11, 0.09, 'bandpass', 3800, 1400, 2.5); this.ton(1700, 0.05, 'triangle', 0.012, -700); return true;
      case 'hancer': this.gur(0.06, 0.07, 'bandpass', 5200, 2600, 3); this.gur(0.05, 0.05, 'bandpass', 4800, 2400, 3, 0.06); return true;
      case 'borazan': this.ton(233, 0.5, 'sawtooth', 0.025, 0); this.ton(349, 0.35, 'sawtooth', 0.018, 0); return true;
      case 'agir': this.gur(0.22, 0.12, 'lowpass', 1600, 300, 1); this.ton(110, 0.2, 'triangle', 0.08, -50); return true;
      case 'arbalet': this.ton(900, 0.04, 'square', 0.03, -300); this.gur(0.12, 0.06, 'bandpass', 2000, 800, 4, 0.02); return true;
      case 'vurus': this.gur(0.09, 0.22, 'lowpass', 900, 200, 1); this.ton(90, 0.12, 'sine', 0.16, -40); this.gur(0.04, 0.08, 'highpass', 3000, 2000, 1); return true;
      case 'vurus2': this.gur(0.08, 0.12, 'bandpass', 2600, 1200, 2); return true;
      case 'denge': this.gur(0.25, 0.25, 'lowpass', 1200, 150, 1); this.ton(70, 0.3, 'sine', 0.18, -30); this.gur(0.12, 0.1, 'bandpass', 400, 200, 3, 0.05); return true;
      case 'blok': this.ton(1250, 0.18, 'triangle', 0.06, -60); this.ton(1880, 0.12, 'sine', 0.03, -40); this.gur(0.05, 0.1, 'highpass', 4000, 3000, 1); return true;
      case 'kuburluk': this.gur(0.08, 0.35, 'lowpass', 3000, 600, 0.8); this.ton(60, 0.35, 'sine', 0.25, -25); this.gur(1.1, 0.06, 'lowpass', 700, 120, 0.7, 0.06); return true;
      case 'dolum': this.ton(1400, 0.03, 'square', 0.03); this.ton(900, 0.03, 'square', 0.03, 0, 0.09); return true;
      case 'patlama': this.gur(0.6, 0.4, 'lowpass', 1800, 90, 0.8); this.ton(48, 0.6, 'sine', 0.28, -20); this.gur(1.4, 0.06, 'lowpass', 500, 90, 0.7, 0.1); return true;
      case 'firlat': this.gur(0.18, 0.05, 'bandpass', 900, 400, 2); this.gur(0.5, 0.02, 'highpass', 6000, 5000, 1, 0.05); return true;
      case 'zincir': for (let i = 0; i < 5; i++) this.ton(1800 + Math.random() * 600, 0.03, 'square', 0.012, 0, i * 0.035); return true;
      case 'kanca': this.ton(1100, 0.12, 'triangle', 0.05, -200); this.gur(0.06, 0.08, 'highpass', 3000, 2000, 1); return true;
      case 'telsiz': this.gur(0.22, 0.05, 'bandpass', 2400, 1800, 0.7); this.ton(1568, 0.03, 'square', 0.01, 0, 0.18); return true;
      case 'uyari': this.ton(196, 0.22, 'sawtooth', 0.03, 40); this.gur(0.18, 0.03, 'bandpass', 600, 900, 4); return true;
      case 'fark': this.ton(330, 0.08, 'square', 0.025); this.ton(440, 0.1, 'square', 0.02, 0, 0.07); return true;
      case 'borazan': this.ton(233, 0.6, 'sawtooth', 0.04, 0); this.ton(311, 0.5, 'sawtooth', 0.03, 0, 0.25); return true;
      case 'tok': this.gur(0.07, 0.12, 'bandpass', 700, 400, 3); this.ton(180, 0.06, 'triangle', 0.04, -60); return true;
      case 'hisirti': this.gur(0.35, 0.08, 'highpass', 2500, 4000, 1); return true;
      case 'sersem': this.ton(520, 0.3, 'sine', 0.04, -300); this.ton(390, 0.3, 'sine', 0.03, -200, 0.08); return true;
      case 'bagisla': this.ton(392 + Math.random() * 20, 0.25, 'sine', 0.025); return true;
      case 'bagislandi': [523, 659, 784, 1047].forEach((f, i) => this.ton(f, 0.5, 'sine', 0.04, 0, i * 0.11)); this.gur(0.8, 0.03, 'highpass', 5000, 7000, 1); return true;
      case 'dusman_olum': this.gur(0.4, 0.12, 'lowpass', 900, 120, 1); this.ton(140, 0.35, 'triangle', 0.06, -90); return true;
      case 'kirildi': this.gur(0.2, 0.18, 'bandpass', 1500, 500, 1.5); this.ton(240, 0.15, 'square', 0.04, -120); return true;
      case 'sarj': this.ton(330, 0.12, 'triangle', 0.04, 330); this.ton(880, 0.1, 'sine', 0.03, 0, 0.1); return true;
      case 'oyuncu_hasar': this.gur(0.18, 0.2, 'lowpass', 1400, 200, 1); this.ton(150, 0.25, 'sawtooth', 0.05, -80); return true;
      case 'olum_oyuncu': this.ton(196, 0.9, 'triangle', 0.06, -120); this.gur(1.2, 0.05, 'lowpass', 600, 80, 1, 0.2); return true;
      case 'can': this.ton(196, 2.2, 'sine', 0.08, -2); this.ton(294, 1.8, 'sine', 0.05, -2, 0.01); this.ton(466, 1.2, 'triangle', 0.02, -4, 0.02); this.gur(0.08, 0.1, 'bandpass', 2200, 1800, 4); return true;
      case 'duduk': this.ton(1568, 0.22, 'square', 0.025, 0); this.ton(1318, 0.3, 'square', 0.022, 0, 0.24); this.ton(1568, 0.18, 'sine', 0.02, 0, 0.56); return true;
      case 'kac': this.gur(0.14, 0.07, 'bandpass', 1200, 2600, 1.5); return true;
      case 'mizrak': this.gur(0.09, 0.08, 'bandpass', 2600, 4200, 3); this.ton(420, 0.05, 'triangle', 0.02, 200); return true;
      case 'balta': this.gur(0.26, 0.12, 'bandpass', 700, 260, 1.4); this.ton(95, 0.24, 'triangle', 0.08, -40); return true;
      case 'kazma': this.ton(2300 + Math.random() * 300, 0.05, 'square', 0.02, -600); this.gur(0.04, 0.06, 'highpass', 5000, 3500, 2); return true;
      case 'zipkin': this.gur(0.1, 0.09, 'bandpass', 1900, 3400, 2.4); this.ton(610, 0.07, 'triangle', 0.025, 260); this.gur(0.05, 0.05, 'highpass', 4200, 3000, 1, 0.05); return true;
      case 'nobet': this.gur(0.3, 0.1, 'bandpass', 420, 900, 1.6); for (let i = 0; i < 4; i++) this.ton(1500 + i * 170, 0.04, 'square', 0.012, -200, i * 0.045); this.ton(82, 0.2, 'triangle', 0.06, -20, 0.08); return true;
      case 'cifte': this.gur(0.12, 0.42, 'lowpass', 2600, 400, 0.8); this.ton(52, 0.4, 'sine', 0.28, -20); this.gur(0.25, 0.12, 'highpass', 3000, 1200, 0.6, 0.02); this.gur(1.2, 0.05, 'lowpass', 600, 100, 0.7, 0.08); return true;
      case 'karsila_hazir': this.gur(0.08, 0.05, 'bandpass', 2400, 3600, 2); return true;
      case 'karsila': this.ton(1480, 0.5, 'triangle', 0.07, -30); this.ton(2220, 0.35, 'sine', 0.04, -20); this.gur(0.06, 0.2, 'highpass', 5000, 3000, 1); this.ton(70, 0.25, 'sine', 0.12, -20); return true;
      case 'kilpayi': this.gur(0.5, 0.08, 'bandpass', 3000, 400, 1.2); this.ton(220, 0.5, 'sine', 0.05, -120); return true;
      case 'karsi': this.gur(0.3, 0.3, 'lowpass', 1400, 120, 1); this.ton(55, 0.4, 'sine', 0.22, -20); this.ton(1100, 0.12, 'triangle', 0.04, -400); return true;
      case 'efsun_yel': this.gur(0.6, 0.12, 'bandpass', 500, 2400, 1.2); return true;
      case 'efsun_kor': this.gur(0.5, 0.18, 'lowpass', 2400, 300, 0.8); this.ton(90, 0.3, 'sawtooth', 0.04, -30); return true;
      case 'efsun_golge': this.ton(220, 0.6, 'sine', 0.04, -110); this.ton(233, 0.6, 'sine', 0.03, -110); return true;
    }
    return false;
  },

  /* ---------------- ortam sesi ve temalar (Phase 5.1; ART > 10) ----------------
     Katmanlı döngüler (gürültü + süzgeç + yavaş dalgalanma) ve seyrek olaylar (baykuş, dal kırılması, gıcırtı). Müzik az ve yerinde:
     köyde müzik kutusu (şenlik motifi; tören sonrası akordu bozuk), Ninni Ana'da ninni ezgisi ve dron. Önemli anlarda sessizlik.
     Her kare Ses.tick(D) çağrılır; zamanlama AudioContext saatine göre 0,2 sn ileriden yapılır. */
  ortamTip: null, katman: [], temaAd: null, sonraki: 0, olayT: 0, adimT: 0, adim: 0, sessizT: 0,
  ORTAM: {
    orman: { ruzgar: [480, 0.018], yaprak: [3200, 0.005], olay: ['baykus', 'dal', 'gicirti'], ara: [14, 30] },
    sisli: { ruzgar: [360, 0.022], yaprak: [2400, 0.004], olay: ['fisilti', 'dal', 'baykus'], ara: [10, 22] },
    ic: { ruzgar: [180, 0.02], yaprak: [900, 0.002], dron: [55, 0.006], olay: ['gicirti', 'damla'], ara: [8, 18] },
    yuva: { ruzgar: [150, 0.018], dron: [49, 0.008], yaprak: [1800, 0.003], olay: ['fisilti', 'gicirti'], ara: [7, 14], kutu: 'ninni' },
    senlik: { ruzgar: [600, 0.008], yaprak: [700, 0.006], olay: ['kalabalik'], ara: [5, 10], kutu: 'senlik' },
    magara: { ruzgar: [120, 0.014], dron: [41, 0.007], yaprak: [600, 0.002], olay: ['damla', 'gicirti', 'damla'], ara: [4, 10] },    // Phase 5.2: damla, uzak yankı, maden gıcırtısı
    karanlik: { ruzgar: [320, 0.026], yaprak: [2600, 0.004], olay: ['baykus', 'gicirti', 'kutuBozuk'], ara: [9, 20] },
  },
  /* motifler (MIDI): şenlik melodisi müzik kutusunda; ninni dört dizenin ezgisi (aynı motifin minör ve yavaş biçimi) */
  MOTIF: {
    senlik: { bpm: 96, nota: [76, 79, 83, 81, 79, 76, 74, 76, 79, 0, 76, 74, 72, 74, 76, 0], dalga: 'sine', ses: 0.018 },
    ninni: { bpm: 54, nota: [69, 72, 76, 74, 72, 69, 67, 69, 72, 0, 69, 67, 65, 67, 69, 0], dalga: 'triangle', ses: 0.02 },
  },
  ortamSec(D) {
    const o = D.aktif; if (!o) return null;
    if (o.id === 'ninni_yuva' && !(typeof Dilim === 'object' && Dilim.g('ninni_cozuldu'))) return 'yuva';
    if (o.koy) return typeof Dilim === 'object' && Dilim.g('toren') ? 'karanlik' : 'senlik';
    if (o.magara) return 'magara';
    if (o.ic) return 'ic';
    return o.sis >= 0.9 ? 'sisli' : 'orman';
  },
  dongu(c, tip, f, vol, q) {
    const s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    s.buffer = this.gurultuTampon(c); s.loop = true; F.type = tip; F.frequency.value = f; F.Q.value = q;
    g.gain.value = 0; g.gain.setTargetAtTime(vol, c.currentTime, 1.2);
    lfo.frequency.value = 0.05 + Math.random() * 0.1; lg.gain.value = vol * 0.6; lfo.connect(lg); lg.connect(g.gain);
    s.connect(F); F.connect(g); g.connect(c.destination); s.start(0, Math.random()); lfo.start();
    return { g, kapat: () => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.6); setTimeout(() => { try { s.stop(); lfo.stop(); } catch (_) { } }, 3000); } };
  },
  dronKur(c, f, vol) {
    const o = c.createOscillator(), o2 = c.createOscillator(), F = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 1.5 + 0.4; F.type = 'lowpass'; F.frequency.value = f * 4;
    g.gain.value = 0; g.gain.setTargetAtTime(vol, c.currentTime, 2);
    o.connect(F); o2.connect(F); F.connect(g); g.connect(c.destination); o.start(); o2.start();
    return { g, kapat: () => { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.8); setTimeout(() => { try { o.stop(); o2.stop(); } catch (_) { } }, 4000); } };
  },
  ortam(tip) {
    if (tip === this.ortamTip) return;
    const c = Sound.ctx; this.ortamTip = tip;
    for (const k of this.katman) k.kapat(); this.katman = [];
    if (!c || c.state !== 'running' || Sound.muted || !tip) return;
    const O = this.ORTAM[tip];
    if (O.ruzgar) this.katman.push(this.dongu(c, 'lowpass', O.ruzgar[0], O.ruzgar[1], 0.7));
    if (O.yaprak) this.katman.push(this.dongu(c, 'bandpass', O.yaprak[0], O.yaprak[1], 0.9));
    if (O.dron) this.katman.push(this.dronKur(c, O.dron[0], O.dron[1]));
    this.olayT = c.currentTime + 3 + Math.random() * 4; this.adim = 0; this.adimT = c.currentTime + 1;
  },
  /* boss teması: ad ya da null (bitir). Tema çalarken ortamın müzik kutusu susar. */
  tema(ad) {
    const c = Sound.ctx; if (this._tema) { this._tema.kapat(); this._tema = null; }
    this.temaAd = ad || null; this.adim = 0;
    if (!ad || !c || c.state !== 'running' || Sound.muted) return;
    this._tema = this.dronKur(c, 41.2, 0.022); this.adimT = c.currentTime + 0.2;
  },
  /* önemli an: kısa sessizlik (tören: taş kırılınca) */
  sus(sn) { const c = Sound.ctx; if (!c) return; this.sessizT = c.currentTime + sn; for (const k of this.katman) k.g.gain.setTargetAtTime(0, c.currentTime, 0.15); },
  tick(D) {
    const c = Sound.ctx; if (!c || c.state !== 'running' || Sound.muted) { if (Sound.muted && this.ortamTip) this.ortam(null); return; }
    if (D) this.ortam(this.ortamSec(D));
    const O = this.ORTAM[this.ortamTip], t = c.currentTime;
    if (this.sessizT) { if (t < this.sessizT) return; this.sessizT = 0; const T0 = this.ortamTip; this.ortamTip = null; this.ortam(T0); }
    if (!O) return;
    // seyrek olaylar
    if (t > this.olayT) { const L = O.olay; this.olay(L[Math.floor(Math.random() * L.length)]); this.olayT = t + O.ara[0] + Math.random() * (O.ara[1] - O.ara[0]); }
    // müzik: boss teması > ortamın kutusu
    const M = this.temaAd ? this.MOTIF.ninni : O.kutu ? this.MOTIF[O.kutu] : null;
    if (!M) return;
    const dt = 60 / M.bpm / (this.temaAd ? 1 : 2), mf = m => 440 * Math.pow(2, (m - 69) / 12);
    if (this.adimT < t) this.adimT = t + 0.05;
    while (this.adimT < t + 0.2) {
      const n = M.nota[this.adim % M.nota.length];
      if (n) {
        if (this.temaAd) { Sound.at(mf(n), this.adimT, dt * 1.6, 'triangle', 0.03); if (this.adim % 4 === 0) Sound.at(mf(n - 24), this.adimT, dt * 3, 'sine', 0.05); }
        else Sound.at(mf(n + (this.ortamTip === 'yuva' ? 0 : 12)), this.adimT, dt * 2.2, M.dalga, M.ses);
      }
      if (this.temaAd && this.adim % 8 === 0) this.gur(0.25, 0.08, 'lowpass', 160, 60, 1, this.adimT - t);
      this.adimT += dt; this.adim++;
    }
  },
  olay(n) {
    switch (n) {
      case 'baykus': { const f = 360 + Math.random() * 40; this.ton(f, 0.28, 'sine', 0.018, -20); this.ton(f - 30, 0.42, 'sine', 0.016, -25, 0.38); break; }
      case 'dal': this.gur(0.05, 0.05, 'highpass', 2800, 2200, 1); this.gur(0.08, 0.03, 'bandpass', 1200, 600, 2, 0.06); break;
      case 'gicirti': this.ton(140 + Math.random() * 60, 0.9, 'sawtooth', 0.006, 40); break;
      case 'damla': this.ton(1400 + Math.random() * 500, 0.12, 'sine', 0.02, -600); break;
      case 'fisilti': this.gur(1.2, 0.02, 'bandpass', 1800 + Math.random() * 800, 1400, 6); this.gur(0.9, 0.015, 'bandpass', 2400, 2000, 7, 0.5); break;
      case 'kalabalik': for (let i = 0; i < 3; i++) this.gur(0.5 + Math.random() * 0.5, 0.01, 'bandpass', 500 + Math.random() * 500, 400, 3, i * 0.3); break;
      case 'kutuBozuk': { const N = this.MOTIF.senlik.nota; for (let i = 0; i < 5; i++) { const m = N[i]; if (m) this.ton(440 * Math.pow(2, (m + 12 - 69) / 12) * (1 + (Math.random() - 0.5) * 0.06), 0.5, 'sine', 0.01, -8, i * 0.42); } break; }
    }
  },
  /* bölge geçişi (köy ↔ orman ↔ kök): yumuşak bir hışırtı */
  gecis() { this.gur(0.7, 0.03, 'bandpass', 600, 2200, 0.8); },
};
