'use strict';
/* Yıldız Taşı: düşman davranış çekirdeği ve Fısıltı Ormanı'nın üç düşmanı (ROADMAP 3.6; GDD > 7).
   Çekirdek (her düşman):
   - Algı: görüş (önüne bakan koni, menzil, karo görüş çizgisi; fener yanıyorsa menzil ×1,4, Gölge efsunundaysan görmez) ve
     ses (Dunya.sesler: kaçış, ağır iniş, vuruş, silah; yarıçap içindeyse şüphelenir).
   - Fark etme: önce "?" (şüphe: sese döner, yerine yürür), sonra "!" (24 kare tepki), sonra kovalama. 3 sn göremezse geri döner.
   - Uyarı karesi: her saldırıdan önce en az 18 kare okunur hazırlık + tehlike kırmızısı parıltı + ses (GDD > 5.1).
   - Sarsılma (denge): vuruşlar dengeyi düşürür; sıfırlanınca sendeler (sisli: sersemler, Bitir/Bağışla açılır), sonra denge dolar.
   - Alarm: fark eden, alarm yarıçapındaki diğer düşmanları uyarır (Saray Muhafızı borazan çalar: geniş yarıçap).
   Türler:
   - Sisli Oduncu (sisli; bağışlanabilir): kütükte balta sallar (rutini), bozulunca yavaş ve ağır gelir; tepeden balta (uyarı 24).
     Dengesi ilk kırıldığında baltası elinden düşer (kapma silahı, 3.9). Fener yaklaşınca yüzü görünür (unutulmuş bir köylü).
   - Yaprak Pusucu (yaban): yaprak yığını gibi yatar; yaklaşınca açılır, sıçrar (uyarı 18). Az can, hızlı.
   - Saray Muhafızı (insan): kalkanı önden gelen vuruşu tutar (arkadan, yukarıdan, zincirle kalkanını çekince, kuburluk ya da testiyle kırılır).
     Görünce borazan çalar (alarm 240 px), mızrakla dürter (uyarı 22). Canı azalıp dengesi kırılınca teslim olur: Bitir ya da bırak (↑).
     HİS TURU 1: gard (önden tutulan vuruşlar gardı düşürür, bitince gardı açılır), saldırıdan sonra toparlanırken açık, ağır zırhla yavaş döner;
     balyoz ve delici cıvata da kalkanı söker. Kapan (Eşref) düşmanı sabitler. Görmediği oyuncuya dönmez, son gördüğü yere yürür (Gölge Adımı). */

/* DUSMAN tablosu js/dunya/his_ayar.js'te (tek ayar yeri). */

const SARJLI = new Set(['agir', 'mizrakSarj', 'baltaSarj', 'kazmaSarj', 'cifteSarj', 'balyoz', 'kuburluk', 'testi', 'baltaFirlat', 'cevre']);
class Dusman {
  constructor(tur, oda, tx, ty, id) {
    const T = this.T = DUSMAN[tur];
    Object.assign(this, { tur, oda, id, w: T.w, h: T.h, x: tx * TS + 8 - T.w / 2, y: (ty + 1) * TS - T.h, vx: 0, vy: 0, face: -1, onGround: false,
      can: T.can, denge: T.denge, durum: T.gizli ? 'gizli' : 'devriye', t: 0, dt: 0, fark: 0, gormeT: 0, parla: 0, kalkan: !!T.kalkan, baltaVar: !!T.kapma,
      ev: tx * TS + 8, isT: 0, sonSes: Dunya.sesNo || 0, kare: 0, anim: 0, hedef: null, canli: true, alarmVerdi: false, gard: T.gard || 0, donT: 0, sonGx: null, tuzakT: 0 });
  }
  get R() { return Dunya.odalar[this.oda]; }
  /* vuruş parlaması (sağlamlaştırma 2a): 0 ya da karışım oranı; birkaç kare sürer, çizimi örtmez (renkler kemik beyazına doğru açılır) */
  parlaK(D) { if (!(this.parla > 0) || !(D.parlaKat() > 0)) return 0; return Math.min(1, this.parla / 6) * (D.parlaKat() === 1 ? 0.55 : 0.3); }
  /* uyarının kalan karesi (saldırı vurana dek); uyarıda değilse -1. Boss'lar kendi saldırılarını ekler. Parıltı ve test botu kullanır */
  uyariKalan() { return this.durum === 'uyari' ? Math.max(0, this.T.saldiri.uyari - this.dt) : -1; }
  uyariToplam() { return this.durum === 'uyari' ? this.T.saldiri.uyari : 1; }
  kutu(D) { const R = this.R; return { x0: R.x * TS + this.x, x1: R.x * TS + this.x + this.w, y0: R.y * TS + this.y, y1: R.y * TS + this.y + this.h }; }
  merkez() { const R = this.R; return { gx: R.x * TS + this.x + this.w / 2, gy: R.y * TS + this.y + this.h / 2 }; }
  uzaklik(D) { const { gx, gy } = this.merkez(), o = Savas.oyuncuMerkez(D); return Math.hypot(gx - o.gx, gy - (o.gy + 15)); }
  yakin(D, r) { return this.uzaklik(D) < r; }
  fenerde(D) { const { gx, gy } = this.merkez(), o = Savas.oyuncuMerkez(D), dx = gx - o.gx; return D.fenerYanik && Math.sign(dx) !== -D.p.face && Math.abs(dx) < 90 && Math.abs(gy - o.gy - 15) < 40; }
  durumAyarla(d) { this.durum = d; this.dt = 0; }
  /* yöne dön: ağır zırhlı (T.donus) geç döner; arkasına geçene zaman kalır */
  yonel(s) { if (!s || s === this.face) { this.donT = 0; return; } if (this.T.donus && ++this.donT < this.T.donus) return; this.face = s; this.donT = 0; }
  /* Eşref'in kapanı: sabitlenir; o sırada kalkanı tutmaz, saldırmaz */
  tuzaga(D, sure) { if (!this.canli || this.durum === 'olu') return; this.fark = 2; this.tuzakT = sure; this.vx = 0; this.itme = 0; this.durumAyarla('tuzak'); D.ses('sersem'); }

  /* ---------------- algı ---------------- */
  gorur(D) {
    if (typeof Itibar === 'object' && Itibar.barisci(this)) return false;     // grubu sana yakın: görür ama saldırmaz (4.9)
    const p = D.p; if (p.olu || D.golge > 0 && this.uzaklik(D) > 16) return false;
    const { gx, gy } = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - gx, dy = o.gy + 15 - gy;
    const menzil = this.T.gorus * (D.fenerYanik ? 1.4 : 1) * (p.kim === 'eftu' ? HIS_AYAR.eftu.sessizGorus : 1);
    if (Math.abs(dx) > menzil || Math.abs(dy) > 56) return false;
    if (!this.T.her && Math.sign(dx) === -this.face && Math.abs(dx) > 18) return false;
    const n = Math.ceil(Math.hypot(dx, dy) / 8);
    for (let i = 1; i < n; i++) { const x = gx + dx * i / n, y = gy - 6 + dy * i / n, R = D.odaBul(Math.floor(x / TS), Math.floor(y / TS)); if (!R || R.solid(Math.floor(x / TS) - R.x, Math.floor(y / TS) - R.y)) return false; }
    return true;
  }
  duyar(D) {
    const { gx, gy } = this.merkez();
    for (const s of D.sesler) if (s.n > this.sonSes && Math.hypot(s.gx - gx, s.gy - gy) < s.r) { this.sonSes = s.n; return s; }
    return null;
  }
  farkEt(D, alarmdan) {
    if (this.fark === 2 || !this.canli) return;
    this.fark = 2; this.gormeT = 0;
    if (this.durum === 'gizli') { this.durumAyarla('acil'); D.ses('hisirti'); return; }
    this.durumAyarla('tepki'); D.ses('fark');
    if (!alarmdan && this.T.alarmR && !this.alarmVerdi) { this.alarmVerdi = true; this.durumAyarla('borazan'); }
    else if (!alarmdan) this.alarmla(D, 120);
  }
  alarmla(D, r) {
    const { gx, gy } = this.merkez();
    for (const v of D.varliklar) if (v instanceof Dusman && v !== this && v.canli) { const m = v.merkez(); if (Math.hypot(m.gx - gx, m.gy - gy) < r) v.farkEt(D, true); }
  }

  /* ---------------- güncelleme ---------------- */
  update(D) {
    if (this.donuk) { if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--; return; }          // testler: yapay zekâ dondurulmuş hedef
    if (!this.canli && this.durum !== 'olu' && this.durum !== 'bagislandi' && this.durum !== 'kac') return;
    this.t++; this.dt++; this.anim++;
    if (this.parla > 0) this.parla--; if (this.sarsT > 0) this.sarsT--;
    if (this.karsiT > 0) this.karsiT--;
    if (this.saplaT > 0) { this.saplaT--; if (this.saplaT === 29 && this.R.solid(Math.floor((this.x + (this.itme > 0 ? this.w + 2 : -2)) / TS), Math.floor((this.y + 10) / TS))) this.duvaraCarp(D); }
    const T = this.T, S = T.saldiri, p = D.p, { gx } = this.merkez(), o = Savas.oyuncuMerkez(D), dx = o.gx - gx, R = this.R;
    let hedefVx = 0;
    switch (this.durum) {
      case 'gizli': {                                   // pusucu: yaprak yığını
        if (this.gorur(D) && Math.abs(dx) < 64) this.farkEt(D);
        break;
      }
      case 'acil': { if (this.dt > 16) { this.face = Math.sign(dx) || this.face; this.durumAyarla('kovala'); } break; }
      case 'devriye': {
        if (this.tur === 'oduncu') {                    // kütükte balta: tok ses, rutin
          if (this.dt % 90 === 60) { D.ses('tok', 0.6); }
        } else if (this.tur === 'muhafiz') {            // iki nokta arası devriye
          const m = this.x - this.ev; if (Math.abs(m) > 40) this.face = -Math.sign(m); hedefVx = this.face * T.hiz * (this.dt % 200 < 150 ? 1 : 0);
        }
        if (this.gorur(D)) this.farkEt(D);
        else { const s = this.duyar(D); if (s) { this.hedef = s.gx; this.durumAyarla('supheli'); } }
        break;
      }
      case 'supheli': {                                 // "?": sese döner, yerine yürür
        if (this.dt < 30) this.face = Math.sign(this.hedef - gx) || this.face;
        else if (Math.abs(this.hedef - gx) > 6 && this.dt < 200) hedefVx = Math.sign(this.hedef - gx) * T.hiz;
        if (this.gorur(D)) this.farkEt(D);
        else if (this.dt > 240) { this.fark = 0; this.durumAyarla('devriye'); }
        break;
      }
      case 'borazan': { if (this.dt === 6) { D.ses('borazan'); if (typeof Anlati === 'object') Anlati.olay('borazan'); D.gurultu({ gx, gy: this.merkez().gy }, T.alarmR); this.alarmla(D, T.alarmR); } if (this.dt > 40) this.durumAyarla('kovala'); break; }
      case 'tepki': { this.yonel(Math.sign(dx)); if (this.dt > 24) this.durumAyarla('kovala'); break; }
      case 'kovala': {
        const gor = this.gorur(D);
        if (gor) { this.gormeT = 0; this.sonGx = o.gx; } else if (++this.gormeT > 180) { this.fark = 0; this.durumAyarla(T.gizli ? 'gizli' : 'devriye'); break; }
        const hx = gor || this.sonGx == null ? o.gx : this.sonGx;      // görmüyorsa son gördüğü yere (Gölge Adımı ile arkasına geçilir)
        this.yonel(Math.sign(hx - gx));
        const dy = Math.abs(o.gy + 15 - this.merkez().gy);
        if (this.emirli > 0) this.emirli--;
        const bilet = this.emirli > 0 || this.biletVar(D);                // "Sıra!" emrindeki asker bilet beklemez
        if (gor && bilet && Math.abs(dx) < S.menzil && dy < 30 && !p.olu && Math.sign(dx) === this.face) { this.durumAyarla('uyari'); D.ses('uyari'); break; }
        hedefVx = !gor && Math.abs(hx - gx) < 8 ? 0 : this.face * T.kovala;
        this.bekliyor = gor && !bilet;
        if (this.bekliyor) {                                            // kalabalık: bileti yoksa rolüne göre bir yer tutar
          const K = KALABALIK, rol = this.T.rol || K.rol[this.tur] || 'saldiran', yan = Math.sign(gx - o.gx) || 1;
          const tx = rol === 'yan' ? o.gx - p.face * K.yanMesafe : o.gx + yan * (rol === 'kalkan' ? K.kalkanMesafe : K.mesafe);
          hedefVx = Math.abs(tx - gx) > 6 ? Math.sign(tx - gx) * T.kovala * K.bekleHiz : 0; this.yonel(Math.sign(dx));
        }
        // uçurum ve duvar kontrolü
        const onX = Math.floor((this.x + (this.face > 0 ? this.w + 2 : -2)) / TS), ayak = Math.floor((this.y + this.h + 2) / TS);
        if (T.basamak && gor && this.onGround && hedefVx && R.solid(onX, ayak - 1) && !R.solid(onX, ayak - 3) && !R.solid(onX, ayak - 4)) { this.vy = -4.9; this.onGround = false; this.vx = this.face * 1.6; }   // en çok iki karoluk basamağı atlar
        if (T.basamak && !this.onGround) { this.vx = this.face * 1.6; hedefVx = this.vx; break; }
        const z0 = R.tile(onX, ayak), z1 = R.tile(onX, ayak + 1);                // uçurum, dikenli çukur ve duvar önünde durur (kendi isteğiyle dikene girmez)
        if (z0 === '^' || z0 === '.' && (z1 === '.' || z1 === '^') || R.tile(onX, ayak - 1) === '^' || R.solid(onX, ayak - 1) && R.solid(onX, ayak - 2)) hedefVx = 0;
        break;
      }
      case 'uyari': {                                   // okunur hazırlık: en az 18 kare, kırmızı parıltı
        if (this.dt >= S.uyari) { this.durumAyarla('saldiri'); D.ses(this.tur === 'oduncu' ? 'agir' : 'vurus2'); if (S.sicra) { this.vx = this.face * 3.2; this.vy = -3.2; this.onGround = false; } }
        break;
      }
      case 'saldiri': {
        if (S.sicra) hedefVx = this.vx;
        if (this.dt <= S.akt) this.saldiriKontrol(D);
        if (this.dt > S.akt && (!S.sicra || this.onGround)) this.durumAyarla('toparlan');
        break;
      }
      case 'toparlan': { if (this.dt > S.top) this.durumAyarla('kovala'); break; }
      case 'havada': { if (this.onGround && this.dt > 6) { this.savrulT = 0; this.durumAyarla(this.T.bagislanir && this.denge <= 0 ? 'sersem' : 'kovala'); } break; }
      case 'sendele': { if (this.dt > 60) { this.denge = T.denge; this.gard = T.gard || 0; this.durumAyarla('kovala'); } break; }
      case 'tuzak': { if (this.dt > this.tuzakT) { this.denge = T.denge; this.durumAyarla('kovala'); } break; }
      case 'sersem': {                                  // sisli: Bitir ya da Bağışla bekler
        if (this.dt > 220) { this.denge = T.denge; this.durumAyarla('kovala'); }
        break;
      }
      case 'teslim': { this.face = Math.sign(dx) || this.face; break; }
      case 'kac': { hedefVx = -Math.sign(dx || 1) * 1.6; this.face = Math.sign(hedefVx); if (this.dt > 150) this.sil = true; break; }
      case 'olu': { if (this.dt > 46) this.sil = true; break; }
      case 'bagislandi': { if (this.dt > 70 && this.dt < 300) hedefVx = -0.7; this.face = -1; if (this.dt > 300) this.sil = true; break; }
    }
    // fizik
    if (this.durum === 'saldiri' && S.sicra) this.vx = hedefVx;
    else if (this.durum === 'tuzak') { this.vx = 0; }
    else this.vx += (hedefVx - this.vx) * 0.25;
    if (this.itme) { this.vx = this.itme; this.itme *= 0.8; if (Math.abs(this.itme) < 0.2) this.itme = 0; }
    this.vy = Math.min(MAXFALL, this.vy + GRAV * (this.durum === 'havada' ? TEPKI.havaKombo.yercekimi : 1));
    const vx0 = this.vx;
    moveBody(this, R, false);
    if (this.savrulT > 0) { this.savrulT--; if (this.hitWall && Math.abs(vx0) > TEPKI.duvar.hiz && this.canli) this.duvaraCarp(D); }
    if (this.dikenT > 0) this.dikenT--;
    else if (this.canli && R.tile(Math.floor((this.x + this.w / 2) / TS), Math.floor((this.y + this.h - 2) / TS)) === '^') this.dikeneDus(D);
    if (this.y > R.h * TS + 40) { if (this.canli) { this.bosluk = true; this.ol(D, 'bitir'); } this.sil = true; this.canli = false; }
    // gövde teması (pusucu ve sıçrayan): az hasar
    if (this.canli && this.durum !== 'gizli' && !ACIK_DURUM.has(this.durum) && this.temas(D)) D.oyuncuVur(1, gx);
  }
  /* kalabalık bileti: aynı odada saldıran (uyarı/saldırı) düşman sayısı sınırın altındaysa */
  biletVar(D) {
    let n = 0; for (const v of D.varliklar) if (v !== this && v instanceof Dusman && v.canli && v.oda === this.oda && (v.durum === 'uyari' || v.durum === 'saldiri')) n++;
    return n < (this.dumanAskeri ? 1 : KALABALIK.bilet);                    // Duman'ın askerleri sırayla saldırır (birlikte yalnız "Sıra!" emrinde)
  }
  temas(D) { const a = this.kutu(D), p = D.p, o = D.aktif, b = { x0: o.x * TS + p.x + 1, x1: o.x * TS + p.x + p.w - 1, y0: o.y * TS + p.y + 2, y1: o.y * TS + p.y + p.h }; return this.tur === 'pusucu' && Savas.kutuKes(a, b); }
  saldiriKontrol(D) {
    const S = this.T.saldiri, R = this.R, k = S.kutu, f = this.face, gx = R.x * TS + this.x + this.w / 2, gy = R.y * TS + this.y;
    const K = { x0: f > 0 ? gx + k[0] : gx - k[1], x1: f > 0 ? gx + k[1] : gx - k[0], y0: gy + k[2], y1: gy + k[3] };
    const p = D.p, o = D.aktif, B = { x0: o.x * TS + p.x, x1: o.x * TS + p.x + p.w, y0: o.y * TS + p.y, y1: o.y * TS + p.y + p.h };
    if (!this.vurdu && Savas.kutuKes(K, B)) { this.vurdu = D.oyuncuVur(S.hasar, gx, S.itme, this); }
    if (this.dt === 1) this.vurdu = false;
  }

  /* karşılandı (derinlik turu 2a): vuruşu savuşturuldu; dengesi sıfırlanır, 'acik' kare sendeler, o sırada aldığı hasar artar */
  karsilandi(D) {
    const A = HIS_AYAR.karsila;
    const K = this.T.karsila; if (K) { this.vurdu = 'karsilandi'; this.karsiT = K.acik; this.denge = Math.max(1, this.denge - 4); this.durumAyarla('sendele'); this.dt = 60 - K.acik; this.itme = -this.face * 1.6; return; }   // boss/mini boss: kısa açık
    this.vurdu = 'karsilandi'; this.karsiT = A.acik; this.denge = 0; this.durumAyarla('sendele'); this.dt = 60 - A.acik; this.itme = -this.face * 2.4;
  }
  /* tepki (2b): vuruşun ağırlığına ve kütleye göre itilme, savrulma, havaya kalkma; havadaki düşmana hava vuruşu onu asılı tutar */
  tepki(o) {
    if (this.T.boss) return;
    const T = TEPKI[o.agirlik] || TEPKI.hafif, k = this.T.kutle || 1;
    this.itme = o.yon * (o.itme || 1) * T.itme / k * (this.tur === 'pusucu' ? 1.5 : 1);
    if (this.durum === 'sersem' || this.durum === 'teslim' || this.durum === 'tuzak') return;
    if (this.durum === 'havada') { if (o.hava || T.kalk) { this.vy = -TEPKI.havaKombo.yukari / Math.sqrt(k); this.dt = 0; this.savrulT = Math.max(this.savrulT || 0, 10); } return; }
    let kalk = T.kalk / k;
    if (this.kalkan && o.agirlik !== 'agir' && !ACIK_DURUM.has(this.durum)) kalk = 0;          // kalkanlı muhafız önden ancak ağır vuruşla kalkar
    if (T.savrul) this.savrulT = T.savrul;
    if (kalk > 1.1) { this.vy = -kalk; this.onGround = false; if (T.havada || kalk > 2.4) this.durumAyarla('havada'); }
  }
  duvaraCarp(D) {
    const A = TEPKI.duvar, m = this.merkez(); this.savrulT = 0; this.itme = 0; this.can -= A.hasar; this.parla = 6;
    D.ses('tok'); D.ses('denge'); D.sarsinti = Math.max(D.sarsinti, 6); D.patla(m.gx + this.face * -6, m.gy, 12, [PAL.tas[1], PAL.kemik[0], PAL.kabuk[3]], 2);
    if (this.can <= 0 && this.sonaKadar()) { this.can = 0.5; this.durumAyarla(this.T.teslim ? 'teslim' : 'sersem'); return; }
    if (this.can <= 0) { this.ol(D, 'bitir'); return; }
    if (this.saplaT > 0) { this.saplaT = 0; this.tuzaga(D, 170); D.ses('kirildi'); return; }        // Mızrak/Saplama: duvara çivilenir
    this.durumAyarla('sendele'); this.dt = 60 - A.sersem;
  }
  dikeneDus(D) {
    const A = TEPKI.diken, m = this.merkez(); this.dikenT = A.bekle; this.can -= A.hasar; this.parla = 6; this.vy = -A.sicra; this.onGround = false;
    D.ses('kirildi'); D.patla(m.gx, m.gy + this.h / 2, 10, [PAL.tehlike[2], PAL.kemik[0]], 1.8);
    if (this.can <= 0 && this.sonaKadar()) { this.can = 0.5; this.durumAyarla(this.T.teslim ? 'teslim' : 'sersem'); return; }
    if (this.can <= 0) this.ol(D, 'bitir');
  }
  /* ---------------- vurulma ---------------- */
  vurul(h, o) {
    this.saldirildi = true;
    if (!this.canli || this.durum === 'olu') return 'yok';
    const D = Dunya;
    // Eftu'nun suikastı: fark edilmeden arkadan. Boss'u indirmez (büyük hasar); sisliyi sersemletir (Bitir / Bağışla seçimi korunur)
    if (o.suikast) {
      this.fark = 2; this.parla = 6; this.itme = o.yon * 1.5;
      if (this.T.boss) { this.can -= HIS_AYAR.eftu.suikastBoss; if (this.can <= 0) { this.ol(D, 'bitir'); } else if (this.durum !== 'acil') this.durumAyarla('kovala'); return 'suikast'; }
      if (this.T.bagislanir) { this.denge = 0; if (this.baltaVar) { this.baltaVar = false; D.varliklar.push(new YerEsya(this.T.kapma || 'balta', this.oda, this.x, this.y + 14)); } this.durumAyarla('sersem'); D.ses('sersem'); return 'suikast'; }
      this.can = 0; this.ol(D, 'bitir'); return 'suikast';
    }
    if (this.durum === 'gizli') { this.farkEt(D); }
    if (this.fark < 2 && !ACIK_DURUM.has(this.durum)) { this.fark = 2; if (this.durum !== 'acil') this.durumAyarla('kovala'); }
    // kalkan: önden gelen vuruşu tutar (açıkken, toparlanırken, yukarıdan ve arkadan tutmaz)
    if (this.kalkan && !o.arka && !o.yukaridan && !ACIK_DURUM.has(this.durum) && !(this.T.toparlanAcik && this.durum === 'toparlan')) {
      const m = this.merkez();
      if (o.kalkanCek) { this.kalkan = false; this.durumAyarla('sendele'); this.dt = 20; D.ses('kirildi'); D.patla(m.gx, m.gy, 10, [PAL.tas[0], PAL.kehribar[1]], 2); return 'kirdi'; }
      if (o.kalkanKir) { this.kalkan = false; this.denge = 0; D.ses('kirildi'); D.patla(m.gx, m.gy, 14, [PAL.tas[0], PAL.tas[1], PAL.kehribar[1]], 2.4); }    // kalkan parçalanır
      else {
        const dik = this.T.gardDirenc && (o.gardKir || 1) < this.T.gardDirenc;           // Kerim: hafif ve orta vuruş kalkanını açmaz, geriletmez (şarjlı vuruş, barut, karşı vuruş açar)
        if (!dik) this.gard -= o.gardKir || 1; this.itme = o.yon * (dik ? 0 : 1.2);
        if (this.gard <= 0) {                     // gard açıldı: sendeler, o sırada kalkan tutmaz
          this.gard = this.T.gard || 0; this.durumAyarla('sendele'); this.dt = 60 - (this.T.gardAcik || 60);
          D.ses('denge'); D.patla(m.gx, m.gy, 10, [PAL.kemik[0], PAL.kehribar[4]], 2); return 'kirdi';
        }
        return 'blok';
      }
    }
    if (this.karsiT > 0) h *= this.T.karsila ? this.T.karsila.carpan : HIS_AYAR.karsila.hasarCarpan;   // karşılanmış düşman açıkta (boss'ta daha az)
    const Z = this.T.zirh;                                                  // boss/mini boss (sağlamlaştırma 2b): açık değilken vuruş az işler, sabrı taşarsa karşı saldırır
    const acikken = Z ? this.acikMi() : false;
    if (Z && !acikken) {                                                     // kapalı zırh: hasar az; denge yalnız şarjlı vuruşla kırılır (ezbere vuran boss'u sendeletemez)
      const ham = h; h = Math.min(h * Z.carpan, Z.enCok || 0.3); o = { ...o, denge: SARJLI.has(o.tur) ? (o.denge || 0) * 0.6 : Math.min((o.denge || 0) * Z.denge, Math.max(0, this.denge - 1)), itme: (o.itme || 1) * 0.3 }; this.zirhVurus(D, o, ham); }
    else if (Z && Z.acikCarpan) { o = { ...o, denge: (o.denge || 0) * Z.acikCarpan }; }
    if (Z && o.yukaridan) this.tepedenAt(D);                                 // tepesinde sekiyor: ikinci sekişte silker
    if (Z && acikken && this.fark === 2) { const s = this.acikSinirVurus(D, h); if (s) { h = s.h; o = { ...o, denge: s.bitti ? 0 : o.denge }; } }
    this.can -= h; this.denge -= o.denge; this.parla = 6; this.sarsT = 10; this.sarsYon = o.yon;            // ilk vuruştan itibaren görünür sarsılma (2a)
    this.itme = o.yon * Math.max(this.T.boss || this.T.mini ? 0.5 : 0.9, (o.itme || 1) * (this.tur === 'pusucu' ? 1.5 : 1));
    const havadaydi = this.durum === 'havada';
    if (this.durum === 'teslim') { this.can = 0; }
    if (this.can <= 0 && this.sonaKadar()) { this.can = 0.5; this.denge = 0; }
    if (this.can <= 0) { this.ol(D, 'bitir'); return 'kirdi'; }
    if (this.denge <= 0) {
      if (this.baltaVar) { this.baltaVar = false; D.varliklar.push(new YerEsya(this.T.kapma || 'balta', this.oda, this.x, this.y + 14)); }
      if (this.T.bitirEsik && this.can > this.T.can * this.T.bitirEsik) {     // denge kırıldı ama can yüksek: uzun açık (sendeler), Bitir/Bağışla yok
        if (this.durum === 'sendele') { this.denge = 1; this.tepki(o); return 'vurdu'; }          // sendelerken açık uzamaz
        this.denge = this.T.denge; this.durumAyarla('sendele'); this.dt = 60 - (this.T.sendele || 90); this.ofke = []; D.ses('denge');
        const m = this.merkez(); D.patla(m.gx, m.gy - 6, 12, [PAL.kemik[0], PAL.kehribar[4]], 2); return 'kirdi'; }
      if (this.T.bagislanir) {                                                 // sisli sersemler; ağır vuruş önce havaya kaldırır (yere inince sersem)
        const T = TEPKI[o.agirlik] || TEPKI.hafif; if (T.kalk / (this.T.kutle || 1) > 2.4) { this.tepki(o); D.ses('sersem'); return 'kirdi'; }
        this.durumAyarla('sersem'); D.ses('sersem'); return 'kirdi'; }
      if (this.T.teslim && this.can <= (this.T.bitirEsik ? this.T.can * this.T.bitirEsik : 3)) { this.durumAyarla('teslim'); D.ses('sersem'); if (this.T.kapma2) D.varliklar.push(new YerEsya(this.T.kapma2, this.oda, this.x + this.face * -8, this.y + 14)); return 'kirdi'; }
      if (this.T.zirh && this.durum === 'sendele') { this.denge = 1; this.tepki(o); return 'vurdu'; }      // zırhlı: sendelerken açık uzamaz
      if (!havadaydi) this.durumAyarla('sendele'); this.tepki(o); return 'kirdi';
    }
    if (this.durum === 'uyari' && o.denge >= 3 && !this.T.zirh) this.durumAyarla('toparlan');      // ağır vuruş hazırlığı böler (boss ve mini boss hazırlıkta sarsılmaz)
    this.tepki(o);
    return 'vurdu';
  }
  ol(D, nasil) {
    if (this.durum === 'teslim') this.teslimdi = true;          // teslim olmuşken hangi yoldan öldürülürse öldürülsün: infaz
    this.canli = false; this.durumAyarla('olu');
    D.ses('dusman_olum'); const m = this.merkez();
    D.patla(m.gx, m.gy, 18, this.T.aile === 'sisli' ? [PAL.kemik[0], PAL.tas[1], PAL.gece[2]] : this.tur === 'pusucu' ? [PAL.yaprak[3], PAL.yaprak[4], PAL.kabuk[3]] : [PAL.kabuk[2], PAL.tas[0], PAL.tehlike[1]], 2);
    D.dusmanOldu(this, nasil);
  }
  /* Bitir (sisli ya da teslim olmuş muhafız) */
  bitir(D) { if (this.durum === 'teslim') this.teslimdi = true; this.ol(D, 'bitir'); }
  /* Bağışla: sisli, köylüye döner; yüzünü ve adını hatırlar, gider. Köyde bir pencere yanar (dünya durumu). */
  bagisla(D) {
    this.canli = false; this.durumAyarla('bagislandi');
    D.ses('bagislandi'); const m = this.merkez();
    for (let i = 0; i < 30; i++) D.parca.push({ x: m.gx + (Math.random() - 0.5) * 16, y: m.gy + (Math.random() - 0.5) * 28, vx: (Math.random() - 0.5) * 0.4, vy: -0.4 - Math.random() * 0.5, life: 60 + Math.random() * 40 | 0, c: i % 2 ? PAL.kemik[0] : PAL.kehribar[3], g: -0.01 });
    D.dusmanOldu(this, 'bagisla');
  }
  /* teslim olan muhafızı bırak: kaçar */
  birak(D) { this.canli = false; this.durumAyarla('kac'); D.dusmanOldu(this, 'birak'); }

  /* ---------------- çizim ---------------- */
  draw(g, D, kx, ky) {
    const R = this.R, x = R.x * TS + this.x - kx, y = R.y * TS + this.y - ky;
    if (x < -50 || x > VW + 50 || y < -60 || y > VH + 40) return;
    const beyaz = this.parlaK(D), uyari = this.uyariKalan() >= 0;
    const sars = this.sarsT > 0 && this.canli ? [0, 1, 1, 2, 2, 3, 3, 2, 2, 1, 1][this.sarsT] || 0 : 0;     // geri esneme: vuruş yönünde 1-3 px
    const ox = sars * (this.sarsYon || 0);
    if (this.tur === 'pusucu') this.pusucuCiz(g, D, x + ox, y, beyaz);
    else {
      let poz = 'dur', kare = (this.anim >> 4) % 4, silah = this.T.kapma && !this.baltaVar ? 'yok' : undefined, tip = this.T.figur;   // kapma silahı düşmüşse elinde silah yok
      const hiz = Math.abs(this.vx);
      if (this.durum === 'uclu') { poz = 'saldir'; kare = this.dt % this.T.uclu.ara < this.T.uclu.akt ? 1 : 0; }
      else if (this.durum === 'bash' || this.durum === 'hamle') { poz = 'kos'; kare = (this.anim >> 2) % 8; }
      else if (this.durum === 'tekme') { poz = 'saldir'; kare = 2; }
      else if (uyari) { poz = 'saldir'; kare = 0; }
      else if (this.durum === 'saldiri' || this.durum === 'saldiri2') { poz = 'saldir'; kare = this.dt < this.T.saldiri.akt / 2 ? 1 : 2; }
      else if (this.durum === 'saplandi') { poz = 'saldir'; kare = 2; }
      else if (this.durum === 'atilim') { poz = 'kos'; kare = (this.anim >> 2) % 8; }
      else if (this.durum === 'toparlan') { poz = 'saldir'; kare = 3; }
      else if (this.durum === 'havada') { poz = 'hasar'; kare = this.vy < 0 ? 0 : 1; }
      else if (this.durum === 'sendele' || this.durum === 'sersem' || this.durum === 'tuzak') { poz = 'sendele'; kare = this.durum === 'tuzak' ? 0 : (this.anim >> 4) % 2; }
      else if (this.durum === 'teslim') { poz = 'in'; kare = 0; }
      else if (this.durum === 'olu') { poz = 'olum'; kare = Math.min(3, this.dt >> 3); }
      else if (this.durum === 'bagislandi') { tip = this.dt > 40 ? 'koylu' : tip; poz = hiz > 0.2 ? 'kos' : 'dur'; kare = hiz > 0.2 ? (this.anim >> 3) % 8 : 0; silah = undefined; }
      else if (this.durum === 'devriye' && this.tur === 'oduncu') { const f = this.dt % 90; poz = f > 40 && f < 62 ? 'saldir' : 'dur'; kare = f < 50 ? 0 : f < 58 ? 1 : f < 62 ? 2 : 0; }
      else if (hiz > 0.15) { poz = 'kos'; kare = (this.anim >> 3) % 8; }
      if (this.sarsT > 3 && this.canli && !uyari && this.durum !== 'saldiri' && ['dur', 'kos'].includes(poz)) { poz = 'hasar'; kare = 0; }   // irkilme pozu
      if (this.tur === 'muhafiz' && !this.kalkan) silah = 'kalkansiz';
      if (this.durum === 'olu' && this.dt > 30) g.globalAlpha = Math.max(0, 1 - (this.dt - 30) / 16);
      if (this.durum === 'bagislandi' && this.dt > 200) g.globalAlpha = Math.max(0, 1 - (this.dt - 200) / 100);
      // sisli: fener yakındaysa yüzü görünür (köylü yüzü bir anlığına)
      if (tip === 'oduncu' && this.fenerde(D) && (D.t >> 3) % 3 === 0 && this.durum !== 'olu') tip = 'koylu';
      Dunya.figurCiz(g, tip, poz, kare, x + ox + (this.w - 10) / 2, y, this.face, silah, { parla: beyaz, kenar: uyari ? PAL.tehlike[2] : null, kenarA: uyari ? this.kenarSiddet() : 0 });
      g.globalAlpha = 1;
      // sisli ayak sisi
      if (this.T.aile === 'sisli' && this.canli) for (let i = 0; i < 6; i++) { const px = Math.round(x + 2 + Sanat.hash(i, this.anim >> 3, 7) * (this.w)), py = Math.round(y + this.h - 2 - Sanat.hash(i, this.anim >> 3, 8) * 5); g.fillStyle = i % 2 ? PAL.kemik[0] : PAL.tas[1]; g.globalAlpha = 0.6; g.fillRect(px, py, 1, 1); g.globalAlpha = 1; }
    }
    // uyarı: silah ucunda büyüyen parıltı (yıldız)
    if (uyari) { const u = this.tur === 'pusucu' ? [6, 2] : Dusman.uc(this.T.figur); this.parilti(g, D, x + ox + this.w / 2 + this.face * u[0], y + u[1]); }
    // fark işaretleri
    if (this.canli && (this.durum === 'supheli' || this.durum === 'tepki' || this.durum === 'acil' || this.durum === 'borazan')) {
      const mx = Math.round(x + this.w / 2), my = Math.round(y - (this.tur === 'pusucu' ? 10 : 16));
      text(g, this.durum === 'supheli' ? '?' : '!', mx, my, 8, this.durum === 'supheli' ? PAL.kemik[0] : PAL.tehlike[2], 'center', 700);
    }
    // Eşref zayıf noktayı görür: kalkan kayışı (kehribar kıvılcım) ve açıktaki düşmanın üstünde nişan
    if (D.p && D.p.kim === 'esref' && this.canli && this.tur !== 'pusucu') {
      const mx = Math.round(x + this.w / 2), my = Math.round(y + 12);
      if (this.kalkan && (D.t >> 3) % 3) { g.fillStyle = PAL.kehribar[4]; g.fillRect(mx + this.face * 7, my, 1, 2); }
      if (ACIK_DURUM.has(this.durum)) { g.fillStyle = PAL.kehribar[3]; for (const [ax, ay] of [[-7, -4], [6, -4], [-7, 4], [6, 4]]) g.fillRect(mx + ax, my + ay, 2, 1); }
    }
    if (this.durum === 'tuzak') { const mx = Math.round(x + this.w / 2), my = Math.round(y + this.h); g.fillStyle = PAL.tas[1]; g.fillRect(mx - 5, my - 3, 11, 2); g.fillStyle = PAL.kemik[0]; for (let i = -4; i <= 4; i += 2) g.fillRect(mx + i, my - 5, 1, 2); }
    if (this.durum === 'sersem' || this.durum === 'teslim') { const mx = Math.round(x + this.w / 2), my = Math.round(y - 8); for (let i = 0; i < 3; i++) { const a = D.t / 12 + i * 2.1; g.fillStyle = PAL.kemik[0]; g.fillRect(mx + Math.round(Math.cos(a) * 6), my + Math.round(Math.sin(a) * 2), 1, 1); } }
  }
  /* ---------------- boss ve mini boss ortak (sağlamlaştırma 2b-2d) ----------------
     açık: sendeler, sersem, toparlanır, karşılanmış, ya da seni henüz fark etmemiş (arkadan sessiz yaklaşma tam işler).
     Zırh (T.zirh): açık değilken vuruş 'carpan' kadar işler; 'pencere' kare içinde 'sabir' vuruş yerse hemen karşı saldırır (kısa uyarılı).
     Böylece ezbere X'e basan oyuncu boss'u eritemez; uyarıyı okuyup açığı bekleyen oyuncu vurur. */
  acikMi() { return ACIK_DURUM.has(this.durum) || this.durum === 'toparlan' || this.karsiT > 0 || this.fark < 2 || !!(this.T.acik && this.T.acik.includes(this.durum)); }
  zirhVurus(D, o, ham = 1) {
    const Z = this.T.zirh, m = this.merkez(); D.patla(m.gx - (o.yon || 0) * 6, m.gy - 4, 5, [PAL.kehribar[4], PAL.kemik[0]], 1.2);
    this.ofke = (this.ofke || []).filter(t => this.t - t < Z.pencere); this.ofke.push(this.t); if (ham >= 2.5) this.ofke.push(this.t);   // ağır silah zırhta iki kat öfkelendirir: iki vuruşta karşılık
    if (this.ofke.length >= Z.sabir && this.kontraHazir()) { this.ofke = []; this.kontra(D); }
  }
  /* ağır silaha cevap (S-26): tek açıkta alınabilecek can sınırlı (T.zirh.acikSinir × can). Sınıra gelince boss silkinir: sendelemeyi keser,
     kısa bir süre kapanır (T.zirh.silkin) ve oyuncu hâlâ dibindeyse karşı saldırır. Hafif silah sınıra nadiren gelir; balta iki-üç vuruşta gelir. */
  acikSinirVurus(D, h) {
    const Z = this.T.zirh; if (!Z.acikSinir) return null;
    if (this.acikDurum !== this.acikNo) { this.acikDurum = this.acikNo; this.acikAlinan = 0; }
    const kalan = Math.max(0, Z.acikSinir * this.T.can - (this.acikAlinan || 0)); this.acikAlinan = (this.acikAlinan || 0) + h;
    if (h < kalan) return null;
    this.silkinT = 1; return { h: Math.max(kalan, 0.1), bitti: true };
  }
  /* boss'un tepesinde sekerek (pike) vurmak sonsuz güvenli yer olmasın: 90 kare içinde ikinci sekişte üstündekini yana silker ve karşı saldırır */
  tepedenAt(D) {
    this.tepe = (this.tepe || []).filter(t => this.t - t < 90); this.tepe.push(this.t); if (this.tepe.length < (this.durum === 'hucum' ? 1 : 2) || ['sersem', 'teslim'].includes(this.durum)) return;
    this.tepe = []; this.tepeAt = 2;
  }
  silkin(D) {
    if (this.tepeAt > 0 && --this.tepeAt === 0 && this.canli) {
      const p = D.p, m = this.merkez(), R = this.R, sag = m.gx < (R.x + R.w / 2) * TS ? 1 : -1; p.vx = sag * 5; p.vy = -2.6; p.onGround = false; p.canDouble = false; p.savrulT = 26; D.ses('denge'); D.sarsinti = Math.max(D.sarsinti, 5);
      D.patla(m.gx, m.gy - this.h / 2, 10, [PAL.kemik[0], PAL.tas[1]], 2); }
    this.silkinAcik(D);
  }
  silkinAcik(D) {                                                                // her kare (Dunya.adim > varlık güncellemesinden önce)
    if (!this.T.zirh || !this.canli) return; const acik = this.acikMi();
    if (acik && !this.acikOnce) this.acikNo = (this.acikNo || 0) + 1; this.acikOnce = acik;
    if (this.silkinT > 0 && --this.silkinT === 0 && acik && !['sersem', 'teslim', 'olu', 'yikildi', 'karar', 'gecis', 'bekle'].includes(this.durum)) {
      const m = this.merkez(), o = Savas.oyuncuMerkez(D); this.denge = this.T.denge; this.karsiT = 0; this.ofke = [];
      D.ses('denge'); D.sarsinti = Math.max(D.sarsinti, 5); Savas.efekt.push({ tur: 'halka', gx: m.gx, gy: m.gy, r: 34, t: 12, t0: 12 });
      if (Math.hypot(o.gx - m.gx, o.gy + 15 - m.gy) < 90) this.kontra(D); else this.durumAyarla(this.durumSerbest || 'kovala'); }
  }
  sonaKadar() { return !!(this.T.bitirEsik && (this.T.bagislanir || this.T.teslim) && this.durum !== 'teslim' && this.durum !== 'sersem'); }     // mini boss: Bitir/Bağışla/teslim görmeden ölmez
  kontraHazir() { return this.canli && ['kovala', 'yuz', 'devriye', 'supheli', 'tepki', 'bekle'].includes(this.durum); }
  /* varsayılan karşı saldırı: olağan saldırısı, kısaltılmış uyarıyla (en az 12 kare) */
  kontra(D) { this.durumAyarla('uyari'); this.dt = Math.max(0, this.T.saldiri.uyari - Math.max(12, this.T.zirh.kontraUyari || 14)); D.ses('uyari'); this.face = Math.sign(Savas.oyuncuMerkez(D).gx - this.merkez().gx) || this.face; }
  tehlikeR() { return (this.T.saldiri && this.T.saldiri.menzil ? this.T.saldiri.menzil : 40) + 26; }
  tehlikeler() { return []; }
  /* hazırlık pozunda (saldir, kare 0) silahın ucu: figürün iskeletinden; [ileri, aşağı] gövde ortasına ve tepeye göre */
  static uc(tip) {
    const C = Dusman._uc || (Dusman._uc = {}); if (C[tip]) return C[tip];
    const T = Figur.TIP[tip]; if (!T) return (C[tip] = [12, 4]);
    const S = Figur.iskelet('saldir', 0, T), el = S.kol.o[1], a = (S.silah ? S.silah.a : 0) * Math.PI / 180, L = { mizrak: 20, balta: 13, kazma: 12, pala: 13 }[T.silah] || 10;
    return (C[tip] = [Math.round(el[0] + Math.cos(a) * L - 9), Math.round(el[1] + Math.sin(a) * L - 5)]);
  }
  /* uyarı kenar ışığının şiddeti: vuruş yaklaştıkça artar, son karelerde nabız gibi atar */
  kenarSiddet() { const k = this.uyariKalan(), T = Math.max(1, this.uyariToplam()), u = 1 - k / T; return k <= 6 ? ((this.dt >> 1) % 2 ? 1 : 0.7) : 0.35 + 0.5 * u; }
  /* silah ucundaki parıltı: dört kollu yıldız; vuruşa yaklaştıkça büyür (uyarı ilk karede küçük, vuruş anında en büyük) */
  parilti(g, D, gx, gy) {
    const k = this.uyariKalan(), T = Math.max(1, this.uyariToplam()), u = Math.min(1, 1 - k / T), r = 1 + Math.round(u * 4), x = Math.round(gx), y = Math.round(gy);
    g.fillStyle = PAL.tehlike[2]; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1);
    if (r >= 3) { g.fillStyle = PAL.tehlike[1]; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x - 1, y + 1, 1, 1); g.fillRect(x + 1, y + 1, 1, 1); }
    g.fillStyle = k <= 6 && (this.dt >> 1) % 2 ? PAL.kemik[0] : PAL.kehribar[4]; g.fillRect(x, y, 1, 1);
  }
  /* Yaprak Pusucu: gizliyken yaprak yığını; açılınca dalları diken diken, iki soluk göz */
  pusucuCiz(g, D, x, y, beyaz) {
    const gizli = this.durum === 'gizli', f = this.face, t = this.anim;
    const P = (px, py, c) => { if (beyaz) c = Sanat.karis(c, PAL.kemik[0], beyaz); g.fillStyle = c; g.fillRect(Math.round(x + (f > 0 ? px : this.w - 1 - px)), Math.round(y + py), 1, 1); };
    if (this.durum === 'olu') { g.globalAlpha = Math.max(0, 1 - this.dt / 46); }
    if (gizli) {
      for (let i = 0; i < 40; i++) { const px = Math.floor(Sanat.hash(i, 1, 5) * 16) - 1, h = 4 + Math.round(Math.sin((px + 1) / 16 * Math.PI) * 4), py = 12 - Math.floor(Sanat.hash(i, 2, 5) * h); P(px, py, [PAL.yaprak[2], PAL.yaprak[3], PAL.yaprak[4], PAL.kabuk[2]][i % 4]); }
      if (t % 200 < 6) { P(9, 7, PAL.kemik[0]); P(11, 7, PAL.kemik[0]); }
    } else {
      const kalk = this.durum === 'uyari' ? 2 : this.durum === 'saldiri' ? -1 : 0, ad = (t >> 3) % 2;
      for (let i = 0; i < 4; i++) { const lx = 2 + i * 3; P(lx, 10 + (i + ad) % 2, PAL.kabuk[3]); P(lx + (i < 2 ? -1 : 1), 11, PAL.kabuk[3]); }       // ince bacaklar
      for (let px = 0; px < 14; px++) for (let py = 2 - kalk; py < 11; py++) { const d = Math.abs(px - 7) / 6.5 + Math.abs(py - 6) / 4.2; if (d < 1.15) P(px, py, d > 0.95 ? PAL.gece[0] : py < 5 - kalk ? PAL.kabuk[4] : d < 0.55 ? PAL.kabuk[3] : PAL.kabuk[2]); }
      for (let i = 0; i < 10; i++) { const px = 1 + i * 1.2, py = 2 - kalk - (i % 3); P(px, py, i % 2 ? PAL.yaprak[4] : PAL.kemik[0]); P(px, py - 1, PAL.yaprak[3]); }        // sırttaki diken yapraklar
      P(10, 5 - kalk, PAL.gece[0]); P(11, 5 - kalk, PAL.kemik[0]); P(12, 5 - kalk, PAL.kemik[0]); P(12, 6 - kalk, PAL.kemik[0]); P(13, 8, PAL.kemik[0]); P(13, 7, PAL.gece[0]);   // gözler, diş
      if (this.durum === 'uyari') P(13, 5, PAL.tehlike[2]);
    }
    g.globalAlpha = 1;
  }
}
