'use strict';
/* Yıldız Taşı: Fener Burnu'nun silahları (Phase 5.3 > 5b). Sayılar his_ayar.js > SALDIRI, SILAH_ETKI, KAPMA.
   - Bekçi Zıpkını (çeken): düz dürtüş, geri çeken kanca, ağır savuruş. Şarjlı: ipli atış. Hafif düşmanı ayağına çeker (açık kalır), ağır düşmana ve boss'a seni çeker,
     kalkanı söker, Tuzlu Kabuklu'yu ters çevirir, kanca halkasına da takılır (Çeki Zinciri'nin kapıları).
   - Nöbet Zinciri (iki yanı süpüren): zincirin ucunda kurşun fener kabı; önünü ve arkanı birlikte vurur. İki yandan saran kalabalığa karşı; zırhta ve kabukta kayar, uçanlara geç kalır.
   - Kürek (kapma; Boğulmuş düşürür): az hasar, çok itme. Düşmanı suya, dikene, boşluğa yollar. */
Object.assign(SILAH, {
  zipkin: { ad: 'Bekçi Zıpkını', tur: 'ceken', figur: 'zipkin', dizi: ['zipkin1', 'zipkin2', 'zipkin3'], sarj: 'zipkinAt', hava: 'zipkinHava', yukari: 'zipkinYukari', asagi: 'zipkinHava', atilma: 'zipkin1',
    bitir: 'bitir_zipkin', iz: 'cizgi', ustun: 'kaçanlar, uçanlar ve kalkanlılar (şarjlı atış ayağına çeker)', zayif: 'kalabalık: her atıştan sonra ipi toplar',
    nereden: 'Kayıkçı\'nın teknesinde; bir anının karşılığı.', mekan: 'fener',
    catal: { makara: { ad: 'Makara', metin: 'Çektiğin düşman ayağının dibine çarpar; çarpma çevresindekileri de sarsar.' },
             capa: { ad: 'Çapa', metin: 'Saplanan zıpkın düşmanı iki saniye yere bağlar: yürüyemez, vuramaz, uçamaz.' } } },
  nobet: { ad: 'Nöbet Zinciri', tur: 'cevre', figur: 'nobet', dizi: ['nobet1', 'nobet2', 'nobet3'], sarj: 'nobetSarj', hava: 'nobetHava', yukari: 'nobetYukari', asagi: 'nobetHava', atilma: 'nobet2',
    bitir: 'bitir_nobet', iz: 'genis', ustun: 'iki yandan saran kalabalık (önünü ve arkanı birlikte vurur, dengeyi çabuk kırar)', zayif: 'uçanlar, zırh ve kabuk',
    nereden: 'Burun Ucu\'nda Son Nöbet\'i tutana mezarlar bırakır.', mekan: 'fener',
    catal: { kor: { ad: 'Kor', metin: 'Zincirin ucundaki kapta yağ yanar: vuruşların yakar ve yolunu aydınlatır. Her üçüncü vuruş biraz yağ yer.' },
             dolama: { ad: 'Dolama', metin: 'Şarjlı savuruş ayaklara dolanır: boss olmayan herkesi bir süre yere bağlar.' } } },
});
for (const id of ['zipkin', 'nobet']) if (!Silah.SIRA.includes(id)) Silah.SIRA.push(id);

const FenerSilah = {
  zipkinAt(D) { const p = D.p, { gx, gy } = Savas.oyuncuMerkez(D); D.varliklar = D.varliklar.filter(v => !(v instanceof ZipkinMermi)); D.varliklar.push(new ZipkinMermi(D.aktif.id, gx + p.face * 10, gy + 11, p.face, Silah.catal('zipkin'))); D.ses('firlat'); },
  /* Nöbet Zinciri'nin vuruş sonrası çatal etkisi (savas.js > vurusKontrol çağırır) */
  nobetVurdu(D, S, h, r, hk) {
    const cat = Silah.catal('nobet'), gx = (hk.x0 + hk.x1) / 2, gy = (hk.y0 + hk.y1) / 2; if (r === 'yok' || r === 'blok') return;
    if (cat === 'kor') { if (++this.korSay % 3 === 0) D.d.yag = Math.max(0, D.d.yag - 1); if (D.d.yag > 0) { D.gecIsik.push({ gx, gy, r: 56, t: 70 }); D.patla(gx, gy, 8, [PAL.kehribar[4], PAL.kehribar[3], PAL.tehlike[1]], 1.8); } }
    if (cat === 'dolama' && S.ad === 'nobetSarj' && h.canli && h.tuzaga && h.T && !h.T.boss && !h.T.mini) h.tuzaga(D, 90);
  },
  korSay: 0,
};
/* ipli zıpkın: ileri gider; düşmana, kanca halkasına ya da duvara değince karar verir */
class ZipkinMermi {
  constructor(oda, gx, gy, face, catal) { Object.assign(this, { oda, gx, gy, gx0: gx, face, catal, t: 0, durum: 'git', hedef: null }); }
  update(D) {
    this.t++; const { gx: px, gy: py } = Savas.oyuncuMerkez(D), p = D.p, A = SALDIRI.zipkinAt.atis2; this.ox = px + p.face * 6; this.oy = py + 13;
    if (this.durum === 'git') {
      for (let k = 0; k < 2; k++) {
        this.gx += this.face * A.hiz / 2; const R = D.odaBul(Math.floor(this.gx / TS), Math.floor(this.gy / TS));
        for (const o of Object.values(D.odalar)) for (const n of o.nesneler) if (n.tip === 'H') { const hx = o.x * TS + n.x, hy = o.y * TS + n.y - 7; if (Math.abs(hx - this.gx) < 11 && Math.abs(hy - this.gy) < 26) { this.bagla(D, hx, hy); return; } }
        for (const h of Savas.hedefler(D)) { const b = h.kutu(D); if (this.gx >= b.x0 - 2 && this.gx <= b.x1 + 2 && this.gy >= b.y0 - 12 && this.gy <= b.y1 + 2) { this.saplan(D, h); return; } }
        if (!R || R.solid(Math.floor(this.gx / TS) - R.x, Math.floor(this.gy / TS) - R.y)) { D.ses('blok'); D.patla(this.gx, this.gy, 4, [PAL.kemik[0], PAL.tas[1]], 1); this.durum = 'don'; return; }
      }
      if (Math.abs(this.gx - this.gx0) > A.menzil) this.durum = 'don';
    } else if (this.durum === 'cek') {                                   // hafif düşman ayağının dibine
      const h = this.hedef; if (!h.canli || p.olu || this.t > 60) { this.durum = 'don'; return; }
      const m = h.merkez(), dx = this.ox + this.face * 14 - m.gx, dy = (h.T.ucan ? this.oy - m.gy : 0); this.gx = m.gx; this.gy = m.gy;
      if (Math.abs(dx) < 8) { this.vardi(D, h); return; }
      h.vx = Math.sign(dx) * Math.min(6, Math.abs(dx)); h.vy = h.T.ucan ? dy * 0.2 : Math.min(h.vy || 0, -0.4); h.itme = 0; h.durumAyarla('tuzak'); h.tuzakT = 30; const x0 = h.x; moveBody(h, h.R, false); if (Math.abs(h.x - x0) < 0.5) { const R = h.R, on = Math.floor((h.x + (dx > 0 ? h.w + 2 : -2)) / TS), bas = Math.floor((h.y - 14) / TS); if (!R.solid(on, bas) && (this.kaldir = (this.kaldir || 0) + 1) < 3) { h.y -= TS; h.vy = 0; } else this.vardi(D, h); }     // basamağa takılırsa ip üstünden aşırır
    } else { const dx = this.ox - this.gx, dy = this.oy - this.gy, u = Math.hypot(dx, dy); if (u < 12) { this.sil = true; return; } this.gx += dx / u * 9; this.gy += dy / u * 9; }
  }
  saplan(D, h) {
    const M = SALDIRI.zipkinAt.atis2, e = Savas.silahEtki('zipkin', h), agir = h.T && (h.T.boss || h.T.mini || (h.T.kutle || 1) > 1.7), kabuk = !!(h.T && h.T.kabuk && h.tersDon && h.durum !== 'ters');
    if (kabuk) { h.tersDon(D); Savas.vurusSonucu(D, 'kirdi', { durak: 5, sars: 5, agirlik: 'orta' }, this.gx, this.gy, this.face, null, h); this.durum = 'don'; return; }      // Tuzlu Kabuklu: ip kabuğun altına girer, ters çevirir
    const r = h.vurul(M.hasar * e, { denge: M.denge, yon: this.face, itme: 0.1, tur: 'zipkinAt', arka: h.face === this.face, kalkanCek: !agir, agirlik: 'hafif' });
    Savas.vurusSonucu(D, r === 'blok' ? 'vurdu' : r, { durak: 4, sars: 3, agirlik: 'orta' }, this.gx, this.gy, this.face, null, h); D.ses('kanca');
    if (!h.canli || r === 'yok') { this.durum = 'don'; return; }
    if (!agir && h.kalkan) { h.kalkan = false; D.ses('kirildi'); }
    if (agir) { const m = h.merkez(); this.bagla(D, m.gx - this.face * (h.w / 2 + 20), Savas.oyuncuMerkez(D).gy + 6, true); return; }
    if (this.catal === 'capa' && h.tuzaga) { h.tuzaga(D, 120); this.durum = 'don'; return; }
    if (!h.tuzaga || ['sersem', 'teslim'].includes(h.durum)) { this.durum = 'don'; return; }
    this.hedef = h; this.durum = 'cek'; this.t = 0;
  }
  vardi(D, h) {
    h.vx = 0; h.tuzakT = 0; h.durumAyarla('sendele'); h.dt = 60 - SALDIRI.zipkinAt.atis2.acik; D.ses('tok'); const m = h.merkez();
    if (this.catal === 'makara') { D.sarsinti = Math.max(D.sarsinti, 7); Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy + 10, r: 48, t: 14, t0: 14 }); for (const v of Savas.hedefler(D)) if (v !== h && v.canli && v.merkez && Math.hypot(v.merkez().gx - m.gx, v.merkez().gy - m.gy) < 54) v.vurul(1, { denge: 3, yon: Math.sign(v.merkez().gx - m.gx) || 1, itme: 2.6, tur: 'dalga', arka: true, yukaridan: true, agirlik: 'orta' }); }
    this.durum = 'don';
  }
  /* seni çeker: kanca halkasına ya da ağır düşmanın önüne */
  bagla(D, gx, gy, dusman) { const p = D.p, z = new Zincir(this.oda, gx, gy, this.face, false); z.durum = 'cek'; z.gx = gx; z.gy = gy; z.t = dusman ? 60 : 0; p.durum = 'normal'; p.zincirCek = z; Savas.s = null; D.ses('kanca'); D.varliklar.push(z); this.sil = true; }
  draw(g, D, kx, ky) {
    const n = Math.ceil(Math.hypot(this.gx - this.ox, this.gy - this.oy) / 3) || 0; g.fillStyle = PAL.kabuk[4]; for (let i = 0; i <= n; i++) { const u = i / Math.max(1, n); g.fillRect(Math.round(this.ox + (this.gx - this.ox) * u - kx), Math.round(this.oy + (this.gy - this.oy) * u + Math.sin(u * 3.14) * 3 - ky), 2, 1); }
    const x = Math.round(this.gx - kx), y = Math.round(this.gy - ky), f = this.face; g.fillStyle = PAL.tas[1]; g.fillRect(f > 0 ? x - 9 : x, y, 9, 1); g.fillStyle = PAL.kemik[0]; g.fillRect(x + f * 2, y, 2, 1); g.fillRect(x - f, y - 2, 1, 2); g.fillRect(x - f, y + 1, 1, 2);
  }
}
