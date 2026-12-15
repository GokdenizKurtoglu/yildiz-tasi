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
  cal(n) {
    switch (n) {
      case 'pala': this.gur(0.11, 0.09, 'bandpass', 3800, 1400, 2.5); this.ton(1700, 0.05, 'triangle', 0.012, -700); return true;
      case 'hancer': this.gur(0.06, 0.07, 'bandpass', 5200, 2600, 3); this.gur(0.05, 0.05, 'bandpass', 4800, 2400, 3, 0.06); return true;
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
      case 'kac': this.gur(0.14, 0.07, 'bandpass', 1200, 2600, 1.5); return true;
      case 'efsun_yel': this.gur(0.6, 0.12, 'bandpass', 500, 2400, 1.2); return true;
      case 'efsun_kor': this.gur(0.5, 0.18, 'lowpass', 2400, 300, 0.8); this.ton(90, 0.3, 'sawtooth', 0.04, -30); return true;
      case 'efsun_golge': this.ton(220, 0.6, 'sine', 0.04, -110); this.ton(233, 0.6, 'sine', 0.03, -110); return true;
    }
    return false;
  },
};
