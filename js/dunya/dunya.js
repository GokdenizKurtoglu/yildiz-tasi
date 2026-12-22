'use strict';
/* Yıldız Taşı: oda tabanlı dünya prototipi (Phase 2, ROADMAP 2.4-2.7'nin kaba hâli). Eski kısım sisteminden (Play/Level) bağımsızdır;
   yalnız motorun çarpışmasını (moveBody), girdiyi (Input) ve sesi (Sound) kullanır.
   - Oda: dünya ızgarasında konumlu, değişken boyutlu karo haritası (js/dunya/orman.js). Odadan çıkan karo sorgusu komşu odaya düşer:
     sınırda çarpışma kesintisiz, geçiş için ayrı kapı listesi yok.
   - Geçiş: liderin merkezi odadan çıkınca, o noktayı içeren odaya geçilir (yatay ve dikey). Kısa kararma.
   - Kamera oda sınırlarına kilitli; dikeyde de izler.
   - Dünya durumu kayıtta: Game.save.world (rooms: gezilen odalar, gates: açılan kapılar, state: dünya bayrakları; adlar, eşyalar, fener yağı, kayıt noktası).
   - Yalnız lider oynanır; arkadaşlar yanında yürümez. Onlarla telsiz, ara sahne ve kamp konuşması (js/dunya/sahne.js).
   - Kapılar: çatlak duvar (Mete'nin çağrı noktası: telsizle çağrılır, duvarı öbür yandan yıkar; ya da fener yolu) · fenerle görünen platformlar
     · kestirme kapağı (yalnız yukarıdan açılır).
   Sahne: Game.scene = 'dunya'. Giriş: ana menüde "Fısıltı Ormanı (prototip)" ya da adres sonuna #orman. */

const YAG_MAX = 100, YAG_HIZ = 0.0111, ARAC_SIRA = ['fener', 'zincir', 'kuburluk', 'testi', 'duduk'];

class Oda {
  constructor(id, D) {
    Object.assign(this, { id, ad: D.ad, x: D.x, y: D.y, w: D.w, h: D.h, karanlik: D.karanlik, malzeme: D.malzeme, ic: !!D.ic, sis: D.sis,
      giris: D.giris, gizli: !!D.gizli, dekor: D.dekor || [], notlar: D.notlar || {}, ilk: D.ilk || [], esyalar: D.esya || [], efsun: D.efsun || null,
      koy: !!D.koy, sahne: D.sahne || null, sonra: D.sonra || null, bolgeAdi: D.bolgeAdi || null, kimlik: D.kimlik || null, magara: !!D.magara, fener: !!D.fener, su: D.su || null, firtina: D.firtina || 0 });
    this.grid = D.harita.map(r => r.split(''));
    this.nesneler = [];
    for (let ty = 0; ty < this.h; ty++) for (let tx = 0; tx < this.w; tx++) {
      const c = this.grid[ty][tx];
      if ('#.=^CDGVTRÜQĞÇ%'.includes(c)) continue;          // %: çöken zemin (mağara, sağlamlaştırma 3d)
      this.grid[ty][tx] = '.';
      if (c === 'P') this.baslangic = [tx, ty];
      else this.nesneler.push({ tip: c, tx, ty, x: tx * TS + 8, y: ty * TS + TS });   // x: karo ortası, y: ayak hizası
    }
    let si = 0;                                      // derinlik turu: açılabilir sandıklar (dekordaki 'sandik'; içi js/dunya/odul.js > SANDIK)
    for (const e of this.dekor) if (e[0] === 'sandik') { const sid = id + '_s' + si++; e.sid = sid; if (typeof SANDIK === 'object' && SANDIK[sid]) this.nesneler.push({ tip: 'O', sid, tx: e[1], ty: e[2], x: e[1] * TS + 8, y: (e[2] + 1) * TS }); }
    this.tuval = null;
    this.govdeler = [];                              // açık havada orta plan gövdeleri (çarpışmasız)
    const zeminBul = tx => { let ty = this.h - 1; while (ty >= 0 && this.grid[ty][tx] === '#') ty--; return ty < 0 || ty === this.h - 1 ? this.h : ty + 1; };   // en alttaki açık alanın zemini
    if (!this.ic && !D.govdeYok && !D.fener) {
      for (let tx = 2; tx < this.w - 1; tx += 5) {
        if (Sanat.hash(this.x + tx, this.y, 71) < 0.4) continue;
        const zemin = zeminBul(tx); if (zemin < 3) continue;
        this.govdeler.push({ x: tx * TS + Math.floor(Sanat.hash(tx, 1, 72) * 12), alt: zemin * TS, gen: 7 + Math.floor(Sanat.hash(tx, 2, 73) * 7), s: (tx * 7 + this.x) % 13 });
      }
      // bir dev, dokulu gövde (örnekteki gibi): odanın bir kenarında, sıcak kabuk rampası
      const sol = D.devGovde ? D.devGovde[0] : (Sanat.hash(this.x, this.y, 74) < 0.5 ? 3 : this.w - 6), zemin = zeminBul(Math.max(0, Math.min(this.w - 1, sol + 1)));
      if (zemin >= 4 && D.devGovde !== false) this.govdeler.push({ x: sol * TS - 8, alt: zemin * TS, gen: 34 + Math.floor(Sanat.hash(this.x, 3, 75) * 12), s: this.x % 17, yakin: true, yildiz: !!D.yildizGovde });
    }
  }
  ham(tx, ty) { return tx >= 0 && ty >= 0 && tx < this.w && ty < this.h ? this.grid[ty][tx] : null; }
  fizik(c) {
    if ((c === 'Q' || c === 'Ğ' || c === 'Ç') && typeof Magara === 'object') return Magara.fizik(this, c);   // Phase 5.2: kristal duvar, perde kapısı, köprü tahtası
    if (c === 'C') return Dunya.kapiAcik(this.id + '_C') ? '.' : '#';
    if (c === 'D') return Dunya.kapiAcik(this.id + '_D') ? '.' : '#';
    if (c === 'G') return Dunya.fenerYanik ? '=' : '.';
    if (c === 'V') return Dunya.kapiAcik(this.id + '_V') ? '.' : '#';
    if (c === 'T') return Dunya.kapiAcik(this.id + '_T') ? '.' : '#';
    if (c === 'R') return Dunya.kapiAcik(this.id + '_R') ? '.' : '#';             // kök perdesi (Phase 5.1: Ninni çözülünce)
    if (c === 'Ü') return typeof Arena === 'object' && (Arena.kilitli(this.id) || typeof Fener === 'object' && Fener.kilitli(this.id)) ? '#' : '.';   // dövüş odasının geçidi: dövüş sürerken kapalı
    return c === '#' || c === '=' || c === '^' ? c : '.';
  }
  tile(tx, ty) {
    if (Dunya.gecici.size && Dunya.gecici.has((this.x + tx) + ',' + (this.y + ty))) return '=';
    const c = this.ham(tx, ty); if (c === '%') return typeof MagaraMekanik === 'object' ? MagaraMekanik.tile(this, tx, ty) : '#';
    return c !== null ? this.fizik(c) : Dunya.globalKaro(this.x + tx, this.y + ty, this);
  }
  solid(tx, ty) { return this.tile(tx, ty) === '#'; }
  icerir(gx, gy) { return gx >= this.x && gy >= this.y && gx < this.x + this.w && gy < this.y + this.h; }
}

/* Lider: yeni ölçek (gövde 10x30, çizim 18x36; js/dunya/figur.js). Eski Player'dan bağımsız.
   Hareket (ROADMAP 3.2; ölçülen değerler docs/GAME_DESIGN_DOCUMENT.md > 4.1):
   - zıplama arabelleği 7 kare, coyote 6 kare, değişken yükseklik; Göko'da çift zıplama ve süzülme.
   - kaçış (C/Shift): kısa alçak atılma, baştaki kareler dokunulmaz; havada bir kez; saldırının toparlanmasını iptal eder.
   - kenara tutunma: düşerken duvara doğru basılıysa köşeyi yakalar (4 px tolerans); ↑/Z tırman, ↓ bırak, ters yön + Z duvardan sıçra.
   - iniş toparlanması: yüksekten düşünce kısa yavaşlama (kaçışla iptal).
   - saldırı arabelleği: kilitliyken basılan saldırı 8 kare saklanır (js/dunya/savas.js tüketir).
   Kahramanlar (3.8, HİS TURU 1): her biri kendi değerleri ve C yeteneğiyle (GDD > 3.1). Göko: kaçış, çift zıplama, süzülme.
   Eftu: Gölge Adımı (atılma + kısa görünmezlik). Mete: yerde zırhlı omuz hücumu, havada yere çakılma (taş kırar, çevreyi sersemletir).
   Eşref: yerde kapan, ↑ ile ya da havada geçici platform. */
class Lider {
  constructor(x, y, kim = 'goko') {
    Object.assign(this, { kim, w: 10, h: 30, x, y, vx: 0, vy: 0, face: 1, onGround: false, onPlat: false, coyote: 0, jbuf: 0, canDouble: true,
      glideT: 0, gliding: false, airT: 0, landT: 0, agirInis: false, drop: 0, anim: 0, poz: 'dur', kare: 0, adim: 0, olu: 0, safe: null, kilit: false,
      durum: 'normal', kacT: 0, kacBekle: 0, havaKac: true, tutunKose: null, tirmanT: 0, tutunKilit: 0, saldirTampon: 0, icatBekle: 0, kapanBekle: 0, golgeBekle: 0, merhemT: 0 });
    const K = Lider.KAHRAMAN[kim] || Lider.KAHRAMAN.goko;
    this.H = { ...Lider.HIZ, ...K };
    this.canMax = this.H.can; this.can = this.canMax;
  }
  static HIZ = HIS_AYAR.hareket;              // sayılar js/dunya/his_ayar.js'te
  static KAHRAMAN = HIS_AYAR.kahraman;
  get dokunulmaz() { return this.durum === 'kac' && this.kacT > this.H.kacSure - this.H.kacDokunulmaz; }
  get kirmizi() { return this.dokunulmazT > 0; }
  update(D, girdi) {
    const H = this.H, oda = D.aktif;
    this.anim++;
    if (this.drop > 0) this.drop--;
    if (this.kacBekle > 0) this.kacBekle--;
    if (this.tutunKilit > 0) this.tutunKilit--;
    if (this.icatBekle > 0) this.icatBekle--;
    if (this.kapanBekle > 0) this.kapanBekle--;
    if (this.golgeBekle > 0) this.golgeBekle--;
    if (this.saldirTampon > 0) this.saldirTampon--;
    const g = girdi || D.girdiOku();
    if (this.kilit) { g.sag = g.sol = g.zipla = g.ziplaBasili = g.kac = g.asagi = false; }
    if (g.vur) this.saldirTampon = H.saldirTampon;
    if (g.zipla) this.jbuf = 7; else if (this.jbuf > 0) this.jbuf--;
    const dir = (g.sag ? 1 : 0) - (g.sol ? 1 : 0);
    // hasar: kısa geri tepme, kontrol yok
    if (this.durum === 'hasar') {
      this.hasarT--; this.vy = Math.min(MAXFALL, this.vy + GRAV); this.vx *= 0.92; moveBody(this, oda, false);
      this.poz = 'hasar'; this.kare = this.hasarT > 8 ? 0 : 1;
      if (this.hasarT <= 0) this.durum = 'normal';
      return;
    }
    // Kazma/Tırmanış: duvara saplanmış; Z ile duvardan ters yöne zıplar, 120 karede ya da ↓ ile bırakır
    if (this.durum === 'saplan') {
      this.saplanT++; this.vx = 0; this.vy = 0; this.poz = 'tutun'; this.kare = 0; this.silah = 'kazma'; this.canDouble = true; this.havaKac = true;
      if (this.jbuf) { this.jbuf = 0; this.face = -this.face; this.vx = this.face * 2.6; this.vy = -this.H.ziplama * 0.95; this.durum = 'normal'; D.ses && D.ses('jump'); }
      else if (this.saplanT > 120 || g.asagi) this.durum = 'normal';
      return;
    }
    // karşılama (Savas.karsilaAdim pozu verir): yerinde, kaçış ve yürüyüş yok
    if (this.durum === 'karsila') { this.vy = Math.min(MAXFALL, this.vy + GRAV); this.vx *= 0.75; moveBody(this, oda, false); if (this.onGround) { this.coyote = 6; this.havaKac = true; } return; }
    // Çeki Zinciri çekerken hız zincirden gelir
    if (this.zincirCek) { moveBody(this, oda, false); this.poz = 'zipla'; this.kare = 1; if (this.onGround && this.vy >= 0) { this.coyote = 6; } return; }
    // tutunma ve tırmanma kendi hareketini yapar
    if (this.durum === 'tutun') return this.uTutun(D, g, dir);
    if (this.durum === 'tirman') return this.uTirman(D);
    if (this.durum === 'cakil') return this.uCakil(D);
    if (oda.su && typeof Fener === 'object' && Fener.yuz(D, this, oda, g, dir)) return;        // Phase 5.3: suda yüzme
    // kaçış / yetenek
    if (this.agT > 0) { this.agT--; if (g.vur || g.kac) this.agT = Math.max(0, this.agT - 14); g.kac = false; this.jbuf = 0; }       // ağda: yavaş, zıplayamaz, kaçamaz; X/C ile silkin
    if (g.kac && !this.kilit && D.kacabilir && !D.kacabilir(this)) g.kac = false;
    if (g.kac && this.durum !== 'kac') {
      if (H.yetenek === 'cakil' && !this.onGround) { this.durum = 'cakil'; this.vx = 0; this.vy = 7.5; D.ses && D.ses('dash'); return this.uCakil(D); }
      if (H.yetenek === 'cakil') { if (this.kacBekle <= 0 && D.hucum && D.hucum(this)) this.kacBekle = H.kacBekleme; }      // Mete: zırhlı omuz hücumu
      else if (H.yetenek === 'icat') {                         // Eşref: yerde kapan; ↑ basılıyken ya da havada geçici platform
        const A = HIS_AYAR.esref;
        if (this.onGround && !g.yukariBasili) { if (this.kapanBekle <= 0 && D.kapanKur) { D.kapanKur(this); this.kapanBekle = A.kapanBekleme; } }
        else if (this.icatBekle <= 0 && D.icat) { D.icat(this); this.icatBekle = A.icatBekleme; }
      }
      else if (this.kacBekle <= 0 && (this.onGround || this.havaKac)) {
        if (H.yetenek === 'golgeAdim' && this.golgeBekle <= 0 && D.golgeAdim) { D.golgeAdim(this); this.golgeBekle = HIS_AYAR.eftu.golgeBekleme; }
        this.durum = 'kac'; this.kacT = H.kacSure; if (dir) this.face = dir;
        if (!this.onGround) this.havaKac = false;
        this.vx = this.face * H.kacHiz; this.vy = Math.min(this.vy, 0) * 0.2; this.landT = 0;
        D.ses && D.ses('kac'); D.toz && D.toz(this, 5); D.gurultu && D.gurultu(this, 40);
      }
    }
    if (this.durum === 'kac') {
      this.kacT--;
      const k = this.kacT / H.kacSure;                       // 1 → 0
      this.vx = this.face * (H.hava + (H.kacHiz - H.hava) * Math.min(1, k * 1.4));
      if (H.kacSure - this.kacT <= H.kacYercekimsiz && !this.onGround) this.vy = Math.min(this.vy, 0.2);
      else this.vy = Math.min(MAXFALL, this.vy + GRAV);
      moveBody(this, oda, false);
      if (this.onGround) { this.coyote = 6; this.canDouble = true; this.havaKac = true; this.glideT = 0; }
      if (this.kacT <= 0) { this.durum = 'normal'; this.kacBekle = H.kacBekleme; }
      else if (this.jbuf && this.onGround) { this.durum = 'normal'; this.kacBekle = H.kacBekleme; }      // kaçıştan zıplamaya
      this.poz = 'kac'; this.kare = Math.min(3, Math.floor((H.kacSure - this.kacT) / (H.kacSure / 4)));
      if (this.durum === 'kac') return;
    }
    const yavas = (this.landT > 0 && this.agirInis ? H.inisCarpan : 1) * (this.agT > 0 ? 0.35 : 1) * (typeof Magara === 'object' && Magara.sinsi(D, g, dir, this) ? MAGARA_AYAR.sinsiHiz : 1);   // mağarada ↓ basılı: sessiz yürüyüş
    const kilitli = this.durum === 'saldir' && this.onGround;  // yerde saldırırken yürüyüş durur (savas.js küçük bir adım verir)
    if (dir && !kilitli && this.durum !== 'saldir') this.face = dir;
    const top = (this.onGround ? H.yer : H.hava) * yavas, hedef = kilitli ? 0 : dir * top, acc = this.onGround ? H.ivme : H.havaIvme, dec = this.onGround ? H.fren : H.havaFren;
    if (this.vx < hedef) this.vx = Math.min(hedef, this.vx + (dir > 0 ? acc : dec));
    else if (this.vx > hedef) this.vx = Math.max(hedef, this.vx - (dir < 0 ? acc : dec));
    const ziplayabilir = this.durum === 'normal' || this.durum === 'saldir' && !this.onGround;
    if (ziplayabilir && this.jbuf && g.asagi && this.onGround && this.onPlat) { this.drop = 12; this.jbuf = 0; }
    else if (ziplayabilir && this.jbuf && this.coyote > 0) { this.vy = -H.ziplama; this.jbuf = 0; this.coyote = 0; this.landT = 0; D.ses && D.ses('jump'); D.toz && D.toz(this, 4); }
    else if (ziplayabilir && this.jbuf && H.ciftZipla && this.canDouble && !this.onGround && this.coyote <= 0) { this.vy = -H.cift; this.canDouble = false; this.jbuf = 0; D.ses && D.ses('jump2'); D.toz && D.toz(this, 6, PAL.sis[4]); }
    const apex = g.ziplaBasili && Math.abs(this.vy) < 0.9;
    this.vy += (apex ? GRAV * 0.55 : GRAV) + (!g.ziplaBasili && this.vy < 0 ? 0.38 : 0);
    if (this.vy > MAXFALL) this.vy = MAXFALL;
    this.gliding = false;
    if (H.suzulme && !this.onGround && this.vy > 0.6 && g.ziplaBasili && !this.canDouble && this.glideT < H.suzusSure && this.durum === 'normal') {
      this.vy = Math.min(this.vy, H.suzus); this.glideT++; this.gliding = true;
    }
    const wasGround = this.onGround;
    this.airT = wasGround ? 0 : this.airT + 1;
    const once = this.airT;
    moveBody(this, oda, this.drop > 0);
    if (this.onGround) {
      this.coyote = 6; this.canDouble = true; this.glideT = 0; this.havaKac = true;
      if (!wasGround && once > 18) {
        this.agirInis = once > H.inisYuksek && !this.gliding;
        this.landT = this.agirInis ? H.inisAgir : H.inisHafif; D.toz && D.toz(this, this.agirInis ? 8 : 4); D.ses && D.ses('stomp', 0.5);
        if (this.agirInis) D.gurultu && D.gurultu(this, 70);
      }
      this.guvenli(oda);
    } else if (this.coyote > 0) this.coyote--;
    // kenara tutunma
    if (!this.onGround && this.vy >= 0 && dir && dir === this.face && !this.tutunKilit && this.durum === 'normal' && !this.kilit) this.tutunDene(oda);
    if (this.durum !== 'normal') return;
    // poz
    if (!this.onGround) { this.poz = this.gliding ? 'suz' : this.vy < -1.2 ? 'zipla' : this.vy < 0.8 ? 'zipla' : 'dus'; this.kare = this.poz === 'zipla' ? (this.vy < -1.2 ? 0 : 1) : this.poz === 'suz' ? (this.anim >> 3) % 2 : (this.anim >> 3) % 2; }
    else if (this.landT > 0) { this.landT--; this.poz = 'in'; this.kare = this.landT > (this.agirInis ? 5 : 2) ? 0 : 1; }
    else if (Math.abs(this.vx) > 0.3) { this.poz = 'kos'; this.adim += Math.abs(this.vx) * 0.12; this.kare = Math.floor(this.adim) % 8; }
    else { this.poz = 'dur'; this.kare = (this.anim >> 4) % 4; }
  }
  /* köşe yakalama: önündeki sütunda, gövdenin üst bölgesinde katı karo ve üstü boş */
  tutunDene(oda) {
    const H = this.H, tx = this.face > 0 ? Math.floor((this.x + this.w + 1) / TS) : Math.floor((this.x - 1) / TS);
    for (const ty of [Math.floor((this.y - 2) / TS), Math.floor((this.y + 6) / TS)]) {
      if (oda.tile(tx, ty) !== '#' || oda.tile(tx, ty - 1) === '#' || oda.tile(tx, ty - 2) === '#') continue;
      const kose = ty * TS, hedefY = kose + 8;                   // eller köşede (figur: eller gövde üstünün 8 px yukarısında)
      if (Math.abs(this.y - hedefY) > H.tutunTolerans + this.vy) continue;
      const ustX = Math.floor((this.x + this.w / 2) / TS);
      if (oda.tile(ustX, Math.floor((kose - 1) / TS)) === '#') continue;
      this.durum = 'tutun'; this.tutunKose = { tx, ty }; this.vx = 0; this.vy = 0; this.y = hedefY;
      this.x = this.face > 0 ? tx * TS - this.w : (tx + 1) * TS;
      this.canDouble = true; this.havaKac = true; this.glideT = 0; this.poz = 'tutun'; this.kare = 0;
      return true;
    }
    return false;
  }
  uTutun(D, g, dir) {
    this.poz = 'tutun'; this.kare = (this.anim >> 5) % 2;
    if (this.kilit) return;
    if (g.asagi) { this.durum = 'normal'; this.tutunKilit = 14; this.vy = 0.5; return; }
    if (this.jbuf && dir === -this.face) { this.durum = 'normal'; this.tutunKilit = 12; this.jbuf = 0; this.vy = -this.H.ziplama * 0.85; this.vx = -this.face * this.H.hava; this.face = -this.face; D.ses && D.ses('jump'); return; }
    if (this.jbuf || g.yukariBasili) {
      const k = this.tutunKose, ustY = k.ty * TS - this.h, ustX = this.face > 0 ? k.tx * TS + 1 : (k.tx + 1) * TS - this.w - 1;
      this.durum = 'tirman'; this.tirmanT = 0; this.jbuf = 0; this.tirman0 = { x: this.x, y: this.y, x1: ustX, y1: ustY };
      D.ses && D.ses('bump');
    }
  }
  uTirman(D) {
    const H = this.H, T = this.tirman0; this.tirmanT++;
    const k = Math.min(1, this.tirmanT / H.tirmanSure), ky = Math.min(1, k * 1.6), kx = Math.max(0, (k - 0.45) / 0.55);
    this.x = T.x + (T.x1 - T.x) * kx; this.y = T.y + (T.y1 - T.y) * ky;
    this.poz = 'tirman'; this.kare = Math.min(2, Math.floor(k * 3));
    if (k >= 1) { this.durum = 'normal'; this.vy = 0; this.vx = 0; this.onGround = true; this.landT = 0; }
  }
  uCakil(D) {                                               // Mete: yere çakılma
    this.vy = 7.5; this.vx = 0; moveBody(this, D.aktif, false);
    this.poz = 'pike'; this.kare = (this.anim >> 2) % 2;
    if (this.onGround) { this.durum = 'normal'; this.landT = 8; this.agirInis = true; D.cakilma && D.cakilma(this); }
  }
  guvenli(oda) {
    const ty = Math.floor((this.y + this.h + 1) / TS), x0 = Math.floor(this.x / TS), x1 = Math.floor((this.x + this.w - 0.01) / TS);
    if (oda.tile(x0, ty) === '#' && oda.tile(x1, ty) === '#' && oda.tile(x0 - 1, ty - 1) !== '^' && oda.tile(x1 + 1, ty - 1) !== '^')
      this.safe = { oda: oda.id, x: this.x, y: this.y };
  }
}

const HARITA_ACIKLAMA = 'Gezilmeyen yerler boş · kesik çizgi: harita parçası · kırmızı: kapalı geçit · halka: kanca noktası · kehribar: kayıt feneri · küçük kutu: açılmamış sandık';
const Dunya = {
  odalar: {}, aktif: null, p: null, cam: { x: 0, y: 0 }, t: 0, fenerYanik: false,
  yazi: null, kuyruk: [], harita: false, durdu: false, dsec: 0, solma: 0, afis: null, parca: [], sarsinti: 0,
  AD: { goko: 'Göko', eftu: 'Eftu', mete: 'Mete', esref: 'Eşref' },
  gecici: new Map(),       // Eşref'in geçici platformları: "gx,gy" → kalan kare
  gecIsik: [],             // geçici ışıklar (kazma kıvılcımı): { gx, gy, r, t }
  sesler: [],              // gürültü olayları (düşmanlar duyar): { gx, gy, r, t }

  /* klavye/dokunmatik → eylemler. Dünyada A ve S araç tuşudur: yürüme/aşağı sayılmaz. */
  girdiOku() {
    const say = (a, kod) => (Input.down.get(a) || 0) - (Input.codes.has(kod) ? 1 : 0) > 0;
    return { sag: Input.held('right'), sol: say('left', 'KeyA'), asagi: say('down', 'KeyS'), yukari: Input.tap('up'), yukariBasili: Input.held('up'),
      zipla: Input.tap('jump'), ziplaBasili: Input.held('jump'), vur: Input.tap('vur'), vurBasili: Input.held('vur'), kac: Input.tap('kac'),
      arac1: Input.tap('arac1'), arac1Basili: Input.held('arac1'), arac2: Input.tap('arac2'), arac2Basili: Input.held('arac2'), efsun: Input.tap('efsun'), karsila: Input.tap('karsila'),
      fener: false };                              // fener yalnız araç yuvasından (A/S); 'fener' alanını yalnız testler verir
  },
  /* gürültü: kaçış, ağır iniş, vuruş, silah sesi. Düşmanlar yarıçap içindeyse şüphelenir (js/dunya/dusman.js). */
  gurultu(kaynak, r) {
    if (kaynak === this.p && this.p.kim === 'eftu') r *= HIS_AYAR.eftu.sessizGurultu;        // Eftu sessiz
    if (this.aktif && this.aktif.magara && typeof MAGARA_AYAR === 'object') r *= MAGARA_AYAR.sesCarpan;   // mağarada ses uzağa gider
    const o = this.aktif, gx = kaynak.gx != null ? kaynak.gx : o.x * TS + kaynak.x + (kaynak.w || 0) / 2, gy = kaynak.gy != null ? kaynak.gy : o.y * TS + kaynak.y + (kaynak.h || 0) / 2;
    this.sesNo = (this.sesNo || 0) + 1; this.sesler.push({ gx, gy, r, t: this.t, n: this.sesNo });
    if (this.sesler.length > 20) this.sesler.shift();
  },
  /* Eşref: geçici platform. Havada ayağının altına, yerde (↑+C) önüne ve iki karo yukarıya; HIS_AYAR.esref.platformSure. */
  icat(p) {
    const o = this.aktif, cx = Math.floor((p.x + p.w / 2) / TS), ayak = Math.floor((p.y + p.h + 1) / TS);
    const ty = p.onGround ? ayak - 2 : Math.ceil((p.y + p.h) / TS), x0 = p.onGround ? cx + p.face * 2 - 1 : cx - 1;   // havada: ayağın hemen altındaki ilk satır (tek yönlü dal üstten tutar)
    let kondu = 0;
    for (let i = 0; i < 3; i++) if (o.tile(x0 + i, ty) === '.') { this.gecici.set((o.x + x0 + i) + ',' + (o.y + ty), HIS_AYAR.esref.platformSure); kondu++; }
    if (kondu) { Sound.sfx('click'); Sound.sfx('box'); this.patla((o.x + x0 + 1) * TS + 8, (o.y + ty) * TS + 2, 8, [PAL.kehribar[2], PAL.tas[1]], 1); }
  },
  /* Mete: yere çakılma. Yakındaki çatlak duvarları kırar (araç yolu ve kısa bölüm için). */
  cakilma(p) {
    const o = this.aktif, cx = p.x + p.w / 2, cy = p.y + p.h, A = HIS_AYAR.mete;
    this.sarsinti = 14; Sound.sfx('pound'); this.toz(p, 12); this.gurultu(p, 120);
    // çevredeki düşmanlar sarsılır (yukarıdan sayılır: kalkan tutmaz)
    const { gx, gy } = Savas.oyuncuMerkez(this);
    Savas.efekt.push({ tur: 'halka', gx, gy: gy + 28, r: A.cakilR, t: 14, t0: 14 });
    for (const h of Savas.hedefler(this)) { const k = h.kutu(this), hx = (k.x0 + k.x1) / 2; if (Math.abs(hx - gx) < A.cakilR && Math.abs(k.y1 - (gy + 30)) < 30) {
      const yon = Math.sign(hx - gx) || p.face, r = h.vurul(A.cakilHasar, { denge: A.cakilDenge, yon, itme: 3, tur: 'cakil', arka: true, yukaridan: true }); Savas.vurusSonucu(this, r, { agirlik: 'agir', durak: 5, sars: 6 }, hx, k.y1 - 8, yon); } }
    for (let ty = 0; ty < o.h; ty++) for (let tx = 0; tx < o.w; tx++) if (o.grid[ty][tx] === 'C' && !this.kapiAcik(o.id + '_C') && Math.abs(tx * TS + 8 - cx) < 40 && Math.abs(ty * TS + 8 - cy) < 40) {
      this.duvarOda = o; this.duvarYik('lider'); return;
    }
  },

  /* Mete: yerde C, omuz hücumu (savas.js > SALDIRI.hucum). Zırhlı: vurulsa da durmaz. */
  hucum(p) { if (Savas.s || Savas.aracAnim) return false; Savas.baslat(this, 'hucum'); this.ses('dash'); this.toz(p, 6); this.gurultu(p, 80); return true; },
  /* Eftu: Gölge Adımı. Atılmanın başında görünmez olur (Gölge efsunuyla aynı bayrak); kovalayanlar izini kaybeder, son gördükleri yere bakar. */
  golgeAdim(p) {
    this.golge = Math.max(this.golge || 0, HIS_AYAR.eftu.golgeSure); this.ses('efsun_golge');
    for (const v of this.varliklar) if (v instanceof Dusman && v.fark === 2 && v.durum === 'kovala') v.gormeT = Math.max(v.gormeT, 120);
    const { gx, gy } = Savas.oyuncuMerkez(this);
    for (let i = 0; i < 12; i++) this.parca.push({ x: gx + (Math.random() - 0.5) * 10, y: gy + 4 + Math.random() * 24, vx: -p.face * Math.random() * 0.6, vy: -0.2, life: 26, c: i % 2 ? PAL.gece[2] : PAL.tas[0], g: 0 });
  },
  /* Eşref: kapan, ayağının dibine (en çok HIS_AYAR.esref.kapanMax; fazlası en eskisini söker) */
  kapanKur(p) {
    const o = this.aktif, L = this.varliklar.filter(v => v instanceof Kapan && !v.sil);
    if (L.length >= HIS_AYAR.esref.kapanMax) L[0].sil = true;
    this.varliklar.push(new Kapan(o.id, o.x * TS + p.x + p.w / 2 + p.face * HIS_AYAR.esref.kapanUzak, o.y * TS + p.y + p.h));
    Savas.aracAnim = { poz: 'firlat', kare: 3, hiz: 4, t: 0, silah: 'yok' }; Sound.sfx('click');
  },
  /* iyileşme: kayıt feneri (tam), merhem (↓ basılı; sınırlı, fenerde dolar), ardıç tanesi (düşmandan) */
  iyiles(n, kaynak) {
    const p = this.p; if (p.olu) return;
    p.can = Math.min(p.canMax, p.can + n); this.ses('secret');
    const { gx, gy } = Savas.oyuncuMerkez(this);
    for (let i = 0; i < 10; i++) this.parca.push({ x: gx + (Math.random() - 0.5) * 12, y: gy + 26 - Math.random() * 8, vx: (Math.random() - 0.5) * 0.3, vy: -0.5 - Math.random() * 0.5, life: 30 + Math.random() * 20 | 0, c: i % 3 ? PAL.kehribar[3] : PAL.yaprak[4], g: -0.01 });
  },
  get merhem() { return this.kisa ? this.kisa.merhem : (this.d.merhem ?? 0); },
  set merhem(v) { if (this.kisa) this.kisa.merhem = v; else this.d.merhem = v; },
  merhemAdim(G) {
    const p = this.p, A = HIS_AYAR.iyilesme;
    const ekmek = !(this.merhem > 0) && !this.kisa && (Anlati.h.ekmek || 0) > 0;      // merhem bitince ↓ basılı: somun ekmek (+1 can)
    const olur = G.asagi && !G.sag && !G.sol && p.onGround && p.durum === 'normal' && !Savas.s && !Savas.aracAnim && !p.kilit && Math.abs(p.vx) < 0.4 && p.can < p.canMax && (this.merhem > 0 || ekmek);
    if (!olur) { p.merhemT = 0; return; }
    p.merhemT++; p.vx *= 0.5; p.poz = 'in'; p.kare = 0;
    if (p.merhemT % 8 === 1) { const { gx, gy } = Savas.oyuncuMerkez(this); this.parca.push({ x: gx + (Math.random() - 0.5) * 8, y: gy + 20, vx: 0, vy: -0.4, life: 20, c: PAL.yaprak[4], g: 0 }); }
    if (p.merhemT >= A.merhemSure) { p.merhemT = 0; if (ekmek) { Anlati.h.ekmek--; this.iyiles(1, 'ekmek'); } else { this.merhem = this.merhem - 1; this.iyiles(A.merhemCan, 'merhem'); } if (!this.kisa) this.kaydet(); }
  },

  kur() {
    if (Object.keys(this.odalar).length) return;
    for (const [id, D] of Object.entries(ORMAN.odalar)) this.odalar[id] = new Oda(id, D);
  },
  odaBul(gx, gy) { for (const id in this.odalar) { const R = this.odalar[id]; if (R.icerir(gx, gy)) return R; } return null; },
  globalKaro(gx, gy, kaynak) {
    const R = this.odaBul(gx, gy);
    if (R) return R.fizik(R.grid[gy - R.y][gx - R.x]);
    return gy >= kaynak.y + kaynak.h ? '.' : '#';           // altta oda yoksa uçurum; yanlarda ve üstte görünmez duvar
  },

  /* ---------------- dünya durumu (kayıtta) ---------------- */
  yeniDurum() { return { ver: 3, rooms: {}, gates: {}, state: { gorulen: {}, telsiz: {}, merhamet: { bitir: 0, bagisla: 0, birak: 0 }, koy: { pencere: 0, mezar: 0 }, dusman: {}, alinan: {}, sandik: {} },
    adlar: [], esya: {}, yuvalar: [null, null], efsun: null, barut: 0, testi: 0, canKabi: 0, merhem: HIS_AYAR.iyilesme.merhemMax, yag: YAG_MAX, kayit: null,
    silahlar: ['pala'], silah: 'pala', catal: {}, catalHak: {} }; },
  durumOnar(d) {
    const f = this.yeniDurum(), notlar = [];
    if (!d || typeof d !== 'object' || Array.isArray(d)) return { d: f, notlar: ['dunya: yok ya da bozuk'] };
    // sürüm 1 (gece prototipi): gezilen → rooms, kapilar → gates, gorulen → state.gorulen
    const tasi = (eski, yeni) => { if (d[eski] && typeof d[eski] === 'object' && !d[yeni]) d[yeni] = d[eski]; delete d[eski]; };
    tasi('gezilen', 'rooms'); tasi('kapilar', 'gates');
    if (d.gorulen && typeof d.gorulen === 'object') { d.state = d.state && typeof d.state === 'object' ? d.state : {}; d.state.gorulen = d.state.gorulen || d.gorulen; } delete d.gorulen;
    for (const k of ['rooms', 'gates', 'esya', 'state']) if (!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) { d[k] = {}; notlar.push(k); }
    for (const k of ['gorulen', 'telsiz', 'merhamet', 'koy', 'dusman', 'alinan', 'sandik']) if (!d.state[k] || typeof d.state[k] !== 'object' || Array.isArray(d.state[k])) d.state[k] = { ...(f.state[k] || {}) };
    for (const k of ['bitir', 'bagisla', 'birak']) if (typeof d.state.merhamet[k] !== 'number') d.state.merhamet[k] = 0;
    for (const k of ['pencere', 'mezar']) if (typeof d.state.koy[k] !== 'number') d.state.koy[k] = 0;
    if (!Array.isArray(d.yuvalar) || d.yuvalar.length !== 2) { d.yuvalar = [null, null]; notlar.push('yuvalar'); }
    d.yuvalar = d.yuvalar.map(a => typeof a === 'string' && ARAC[a] && d.esya[a] ? a : null);
    for (const k of ['barut', 'testi', 'canKabi']) if (typeof d[k] !== 'number' || !(d[k] >= 0)) d[k] = 0;
    if (typeof d.merhem !== 'number' || !(d.merhem >= 0)) d.merhem = HIS_AYAR.iyilesme.merhemMax;      // HİS TURU 1 öncesi kayıtlar: dolu başlar
    if (typeof d.merhemEk !== 'number' || !(d.merhemEk >= 0)) d.merhemEk = 0;
    for (const k of ['aracYuk', 'haritaParca']) if (!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) d[k] = {};
    if (!Array.isArray(d.oduller)) d.oduller = [];
    d.merhem = Math.min(HIS_AYAR.iyilesme.merhemMax + d.merhemEk, Math.floor(d.merhem));
    if (d.efsun && !EFSUN[d.efsun]) d.efsun = null;
    if (!Array.isArray(d.adlar)) { d.adlar = []; notlar.push('adlar'); }
    d.adlar = d.adlar.filter(a => typeof a === 'string');
    if (typeof d.yag !== 'number' || !(d.yag >= 0)) { d.yag = YAG_MAX; notlar.push('yag'); }
    d.yag = Math.min(YAG_MAX, d.yag);
    const k = d.kayit;
    if (k && !(k && this.odalar[k.oda] && typeof k.x === 'number' && typeof k.y === 'number')) { d.kayit = null; notlar.push('kayit'); }
    for (const id of Object.keys(d.rooms)) if (!this.odalar[id]) delete d.rooms[id];
    // sürüm 3 (derinlik turu): ana silahlar ve çatallı yükseltme; eski kayıtta yalnız Pervane Palası
    if (d.ver < 3 || !Array.isArray(d.silahlar)) notlar.push('silahlar (göç: v3)');
    if (typeof Silah === 'object') Silah.onar(d); else { d.silahlar = d.silahlar || ['pala']; d.silah = d.silah || 'pala'; d.catal = d.catal || {}; d.catalHak = d.catalHak || {}; }
    d.ver = 3;
    return { d, notlar };
  },
  /* hikâye durumu (ROADMAP 2.5; GDD > 9): kayıtta üst düzey alanlar. fate: akıbet, fac: grup itibarı (-100..100),
     rupt: kırılma (0..100, gizli), shards: dört parçanın sahibi (grup kimliği, 'oyuncu' ya da null). Başlangıç sahipleri NARRATIVE > 3.6. */
  HIKAYE: {
    kahraman: ['goko', 'eftu', 'mete', 'esref'], akibet: ['ekip', 'ayrildi', 'rakip', 'olu', 'kayip'],
    grup: ['saray', 'tarikat', 'bekciler', 'meclis', 'iyeler'], parca: { p1: 'tarikat', p2: 'saray', p3: 'bekciler', p4: 'iyeler' },
  },
  hikayeOnar(s) {
    const H = this.HIKAYE, notlar = [], obj = v => v && typeof v === 'object' && !Array.isArray(v), sayi = (v, a, b, v0) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : v0;
    for (const k of ['fate', 'fac', 'rupt', 'shards']) if (!obj(s[k])) { if (k in s) notlar.push(k); s[k] = {}; }
    for (const k of H.kahraman) if (!H.akibet.includes(s.fate[k])) { if (k in s.fate) notlar.push('fate.' + k); s.fate[k] = 'ekip'; }
    for (const k of H.grup) { const v = sayi(s.fac[k], -100, 100, 0); if (v !== s.fac[k] && k in s.fac) notlar.push('fac.' + k); s.fac[k] = v; }
    for (const k of H.kahraman) { const v = sayi(s.rupt[k], 0, 100, (HIKAYE_AYAR.kirilma.baslangic || {})[k] || 0); if (v !== s.rupt[k] && k in s.rupt) notlar.push('rupt.' + k); s.rupt[k] = v; }
    const sahip = [...H.grup, 'oyuncu', null];
    for (const [k, v0] of Object.entries(H.parca)) if (!(k in s.shards) || !sahip.includes(s.shards[k])) { if (k in s.shards) notlar.push('shards.' + k); s.shards[k] = v0; }
    notlar.push(...Anlati.onar(s));
    return notlar;
  },
  get d() { return Game.save.world; },
  kapiAcik(id) { const d = Game.save && Game.save.world; return !!(d && d.gates && d.gates[id]); },
  /* arkadaş ekipte mi (ölmemiş, ayrılmamış)? Akıbet alanı yoksa herkes ekipte. */
  /* uzak şalter: Çifte/Tek Kurşun ile kol (L) vurulur (görüş çizgisinde, menzilde) */
  uzakSalter(gx, gy, face, menzil) {
    const o = this.aktif; if (this.kapiAcik(o.id + '_D')) return false;
    for (const n of o.nesneler) if (n.tip === 'L') { const nx = o.x * TS + n.x, ny = o.y * TS + n.y - 8;
      if (Math.sign(nx - gx) === face && Math.abs(nx - gx) < menzil && Math.abs(ny - gy) < 14 && Savas.gorusVar(this, gx, gy, nx - face * 6, ny)) {
        this.d.gates[o.id + '_D'] = true; o.tuval = null; Sound.sfx('gate'); this.sarsinti = 12; this.soyle(ORMAN.metin.kolAc); this.kaydet(); return true; } }
    return false;
  },
  /* oda başlığının üstündeki bölge adı: odanın bolgeAdi'si, köy odalarında Pırıltı Köyü, yoksa Fısıltı Ormanı */
  /* ağ (Ağ Örümceği): oyuncu 'n' kare yavaş ve zıplayamaz; X ya da C ile silkinir. Meşale tutan ağa takılmaz. */
  agla(n, yama) { const p = this.p; if (p.kapma && p.kapma.tur === 'mesale') return; if (!yama && !(p.agT > 0)) { this.ses('hisirti'); if (typeof Anlati === 'object') Anlati.olay('aga_takildi'); } p.agT = Math.max(p.agT || 0, n); },
  aracYuk(a) { return !!(this.d && this.d.aracYuk && this.d.aracYuk[a]); },
  merhemMax() { return HIS_AYAR.iyilesme.merhemMax + ((this.d && this.d.merhemEk) || 0); },
  /* erişilebilirlik (Ayarlar): sarsıntı ve parlama katsayısı 0 / 0,5 / 1 */
  sarsKat() { return [0, 0.5, 1][UI.opts.sarsinti ?? 2]; },
  parlaKat() { return [0, 0.5, 1][UI.opts.parlama ?? 2]; },
  bolgeAdi(o) { return o && (o.bolgeAdi || (o.koy ? 'Pırıltı Köyü' : null)) || ORMAN.ad; },
  arkadasVar(kim) { const f = Game.save && Game.save.fate; return !f || !f[kim] || f[kim] === 'ekip'; },
  telsizSoyle(satirlar) { if (satirlar.every(s => s[0] === 'goko' || s[0] === 'not' || this.arkadasVar(s[0]))) Telsiz.soyle(satirlar); },
  kaydet() { if (Game.save.world) { const z = new Date(), i = n => String(n).padStart(2, '0'); Game.save.world.zaman = `${z.getFullYear()}-${i(z.getMonth() + 1)}-${i(z.getDate())} ${i(z.getHours())}:${i(z.getMinutes())}`; } writeSave(Game.save); },

  /* ---------------- varlıklar (düşman, mermi, eşya): yalnız etkin oda ve komşuları güncellenir (ROADMAP 2.9) ---------------- */
  varliklar: [],
  _komsu: {},
  komsular(oda) {
    if (this._komsu[oda.id]) return this._komsu[oda.id];
    const K = new Set([oda.id]);
    for (const R of Object.values(this.odalar)) if (R !== oda && R.x <= oda.x + oda.w && oda.x <= R.x + R.w && R.y <= oda.y + oda.h && oda.y <= R.y + R.h) K.add(R.id);
    return (this._komsu[oda.id] = K);
  },
  varlikGuncelle() {
    const K = this.komsular(this.aktif); let n = 0;
    for (const v of this.varliklar) if (K.has(v.oda) && !v.sil) { if (v.silkin) v.silkin(this); v.update(this); n++; }
    this.varliklar = this.varliklar.filter(v => !v.sil);
    this.sonGuncellenen = n;
  },
  varlikCiz(g, kx, ky) { for (const v of this.varliklar) if (v.draw) v.draw(g, this, kx, ky); },

  /* ---------------- başlat ---------------- */
  baslat(sifirla, dusmansiz) {
    this.kur(); this.testDusmansiz = !!dusmansiz; this.kisa = null;
    if (sifirla || !Game.save.world) Game.save.world = this.yeniDurum();
    Game.save.world = this.durumOnar(Game.save.world).d;
    if (sifirla) for (const k of ['fate', 'fac', 'rupt', 'shards', 'hikaye']) delete Game.save[k];
    this.hikayeOnar(Game.save);
    Anlati.dinleyici = t => Telsiz.tetikle(t);
    for (const R of Object.values(this.odalar)) R.tuval = null;     // kapı durumları değişmiş olabilir
    const d = this.d, k = d.kayit;
    const oda = this.odalar[k ? k.oda : ORMAN.baslangic], bas = oda.baslangic || oda.giris;
    this.yerlestir(oda, k ? k.x : bas[0] * TS + 3, k ? k.y : (bas[1] + 1) * TS - 30);
    this.yazi = null; this.kuyruk = []; this.harita = false; this.durdu = false; this.parca = []; this.t = 0;
    Telsiz.sifirla(); Sahne.sifirla(); Secenek.sifirla(); Savas.sifirla(); Defter.acik = false; this.yavas = 0; this.yavasSay = 0; this.fenerAcik = false; Efsun.sifirla(); this.gecici.clear(); this.sesler = []; this.varliklar = []; this.olenler = new Set(); this.aracMenu = null;   // ağır çekim yeni başlangıca taşınmaz
    this.komsuKur(oda);
    Game.scene = 'dunya'; Game.play = null; Game.paused = false;
    Music.play('sessiz');
    this.ipucuT = 600;
    this.odayaGir(oda, true);
    if (typeof Dilim === 'object') Dilim.baslat(this, oda, k);       // Phase 5.1: önsöz; Orman Kenarı'nın açılışı Dilim.odayaGir'de
    else if (!k && oda.id === ORMAN.baslangic && !d.state.gorulen.acilis) {
      this.afis.t = 0;
      Sahne.baslat(ORMAN.sahneler.acilis, D => { D.d.state.gorulen.acilis = true; D.kaydet(); D.afis = { ad: oda.ad, t: 150 }; });
    }
  },
  yerlestir(oda, x, y) {
    this.aktif = oda; this.p = new Lider(x, y, this.kisa ? this.kisa.kim : 'goko'); this.p.safe = { oda: oda.id, x, y };
    if (this.d && this.p.kim === 'goko') { this.p.canMax = Lider.KAHRAMAN.goko.can + (this.d.canKabi || 0) + (typeof ParcaKarar === 'object' ? ParcaKarar.canEk() : 0); this.p.can = this.p.canMax; }
    this.kameraAni();
  },
  odayaGir(oda, ilk) {
    const d = this.d, yeni = !d.rooms[oda.id];
    d.rooms[oda.id] = true;
    this.afis = { ad: oda.ad, t: yeni || ilk ? 150 : 0 };
    if (yeni) { if (oda.ilk.length) this.soyle(oda.ilk); Telsiz.tetikle('oda:' + oda.id); this.kaydet(); }
    this.kampAktoru(oda);
    this.komsuKur(oda);
    this.solma = ilk ? 24 : 10;
    if (typeof Dilim === 'object') Dilim.odayaGir(this, oda, yeni);
    if (d.state.pitircikDudugu && !d.esya.duduk) { d.esya.duduk = true; this.yuvayaKoy('duduk'); }      // Pıtırcık'ın emaneti: Posta Düdüğü (araç)
    if (typeof Magara === 'object') Magara.odayaGir(this, oda);
    if (typeof Fener === 'object') Fener.odayaGir(this, oda);
    if (typeof MagaraKisi === 'object') MagaraKisi.odayaGir(this, oda);
    if (typeof DumanSon === 'object') DumanSon.odayaGir(this, oda);
    if (typeof Karar === 'object') Karar.odaGir(this, oda);                                              // kararların bölgedeki sonucu
    if (typeof IliskiEk === 'object') IliskiEk.odaGir(this, oda);                                        // arkadaşlar arası anlar (taraf tutma)
  },
  /* kayıt feneri başında bekleyen arkadaş (oda haritasında 'K') */
  /* kamp (NARRATIVE > 3.10): kayıt fenerinin başında bir arkadaş bekleyebilir (haritada 'K' ya da fenerin yanı). Konuşma tepki havuzundan.
     Kırılması eşikte olan arkadaş kampta yoktur: yatağı boştur ("geceleri kaybolur"); bir kez görülür, konuşma sonraya kalır. */
  kamp(oda) {
    const K = oda.nesneler.find(n => n.tip === 'K'), S = oda.nesneler.find(n => n.tip === 'S'), n = K || (S && { tip: 'K', tx: S.tx + 1, ty: S.ty, x: S.x + 16, y: S.y, kampFener: true });
    const L = n ? Tepki.adaylar('kamp', { oda: oda.id }).filter(x => !Anlati.h.said['bos:' + x.id]).sort((a, b) => (b.oncelik || 0) - (a.oncelik || 0)) : [];
    const R = L[0];
    if (!R) return null;
    if (Kirilma.bant(R.kim) === 'esik') return Anlati.h.said['bos:' + R.id] ? null : { K: R, n, bos: true };
    return { K: R, n };
  },
  kampAktoru(oda) {
    const k = this.kamp(oda);
    if (!k || k.bos || Sahne.aktor(k.K.kim)) return;
    Sahne.aktorler.push({ kim: k.K.kim, gx: oda.x * TS + k.n.x - 5, gy: oda.y * TS + k.n.y - 30, face: -1, poz: 'dur', kare: 0, a: 1, hiz: 1.4 });
  },

  /* ---------------- yardımcılar ---------------- */
  ses(n, k = 1) { if (k < 1 && Math.random() >= k) return; if (!Ses.cal(n)) Sound.sfx(n); },
  toz(p, n, col = PAL.sis[3]) {
    const o = this.aktif;
    for (let i = 0; i < n; i++) this.parca.push({ x: o.x * TS + p.x + p.w / 2 + (Math.random() - 0.5) * 8, y: o.y * TS + p.y + p.h, vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 0.8, life: 18 + Math.random() * 14 | 0, c: col });
  },
  patla(gx, gy, n, cols, hiz = 2) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = hiz * (0.3 + Math.random()); this.parca.push({ x: gx, y: gy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 30 + Math.random() * 30 | 0, c: cols[i % cols.length], g: 0.12 }); }
  },
  soyle(satirlar, sonra) { for (const s of satirlar) this.kuyruk.push(s); if (sonra) this.kuyruk.push({ fn: sonra }); if (!this.yazi) this.sonrakiYazi(); },
  sonrakiYazi() {
    while (this.kuyruk.length && this.kuyruk[0].fn) { const f = this.kuyruk.shift().fn; f(); }
    const s = this.kuyruk.shift();
    this.yazi = s ? { kim: s[0], metin: s[1], gos: 0 } : null;
  },
  kameraAni() { this.kameraHedef(); this.cam.x = this.hx; this.cam.y = this.hy; },
  kameraHedef() {
    const p = this.p, o = this.aktif, W = o.w * TS, H = o.h * TS;
    let x = p.x + p.w / 2 - VW / 2 + p.face * 22, y = p.y + p.h / 2 - VH * 0.56;
    this.hx = W <= VW ? (W - VW) / 2 : clamp(x, 0, W - VW);
    this.hy = H <= VH ? (H - VH) / 2 : clamp(y, 0, H - VH);
  },
  get kgx() { return this.aktif.x * TS + Math.round(this.cam.x); },
  get kgy() { return this.aktif.y * TS + Math.round(this.cam.y); },

  /* ---------------- güncelleme ---------------- */
  update() {
    if (this.testDondur) return;                     // ekran görüntüsü testleri: kare olduğu gibi kalsın
    this.t++;
    if (this.solma > 0) this.solma--;
    if (this.afis && this.afis.t > 0) this.afis.t--;
    if (this.ipucuT > 0) this.ipucuT--;
    if (this.yazi) {
      const y = this.yazi; y.gos += UI ? UI.rate(Input.held('ok')) : 1;
      if (Input.tap('ok', 'jump', 'up', 'attack') || Input.click) { if (y.gos < y.metin.length) y.gos = y.metin.length; else this.sonrakiYazi(); }
      this.parcalar(); return;
    }
    if (Defter.acik) { Defter.update(); return; }
    if (Secenek.aktif) { Secenek.update(this); this.parcalar(); return; }
    if (this.harita) { if (Input.tap('harita', 'pause', 'back', 'ok')) { this.harita = false; Sound.sfx('select'); } return; }
    if (this.aracMenu) { this.uAracMenu(); return; }
    if (this.durdu) { this.uDurdu(); return; }
    if (Input.tap('pause')) { this.durdu = true; this.dsec = 0; Sound.sfx('select'); return; }
    if (Input.tap('harita')) { this.harita = true; Sound.sfx('select'); return; }
    if (this.yavas > 0) {                            // kıl payı ağır çekimi: dünya her 'yavasOran' karede bir ilerler (Ayarlar > Ağır çekim)
      this.yavas--; this.yavasSay = ((this.yavasSay || 0) + 1) % (UI.opts.agirCekim === 1 ? 2 : HIS_AYAR.kilPayi.yavasOran);
      if (this.yavasSay) { this.parcalar(); if (Input.tap('vur')) this.p.saldirTampon = this.p.H.saldirTampon; return; }
    }
    if (Sahne.aktif && Sahne.aktif.telsizBekle && Input.tap('ok', 'jump', 'attack')) Telsiz.gec();      // ara sahnede telsiz de konuşma gibi ilerletilir
    this.adim();
    if (typeof Ses === 'object' && Ses.tick) Ses.tick(this);           // ortam sesi ve temalar (Phase 5.1)
  },
  /* tek oyun karesi (testler girdisiz ya da yapay girdiyle çağırır) */
  adim(girdi) {
    const p = this.p, d = this.d, G = girdi || this.girdiOku();
    // vuruş duraklaması: dünya donar, yalnız sarsıntı ve parçacıklar
    if (Savas.donma > 0) {                          // basılan saldırı ve zıplama kaybolmasın: arabelleğe yaz
      Savas.donma--; if (this.sarsinti > 0) this.sarsinti--; this.parcalar();
      if (G.vur) p.saldirTampon = p.H.saldirTampon; if (G.zipla) p.jbuf = 7;
      return;
    }
    if (this.gecIsik.length) this.gecIsik = this.gecIsik.filter(l => --l.t > 0);
    if (this.gecici.size) for (const [k, v] of this.gecici) { if (v <= 1) { this.gecici.delete(k); } else this.gecici.set(k, v - 1); }
    Telsiz.update(this);
    if (Sahne.aktif || Sahne.aktorler.length) Sahne.update(this);
    if (p.dokunulmazT > 0) p.dokunulmazT--;
    if (p.olu > 0) { if (typeof Arena === 'object' && Arena.aktif) Arena.sifirla(this); this.olumAdim(); this.varlikGuncelle(); this.parcalar(); return; }
    p.update(this, G);
    this.merhemAdim(G);
    if (typeof Magara === 'object') Magara.adim(this, G);
    if (typeof Fener === 'object') Fener.adim(this, G);
    if (typeof ParcaKarar === 'object') ParcaKarar.adim(this);
    if (typeof DumanSon === 'object') DumanSon.adim(this);
    Savas.merhamet(this, G);                     // Bitir istemi normal saldırıdan önce
    Savas.update(this, G);
    Efsun.update(this, G);
    // fener: araç tuşuna bir bas yanar, bir daha bas söner (Savas.araclar > fenerAcik); testler girdi.fener ile de yakar
    const ister = d.esya.fener && (this.fenerIster || G.fener) && !p.olu;
    const once = this.fenerYanik;
    if (this.fenerKapaliT > 0) this.fenerKapaliT--;                                  // Gölge Sümüklü feneri söndürdü
    this.fenerYanik = !!(ister && d.yag > 0 && !(this.fenerKapaliT > 0));
    if (this.fenerYanik) {
      d.yag = Math.max(0, d.yag - YAG_HIZ * (this.aracYuk('fener') ? ARAC_YUK.fener.yagCarpan : 1)); if (!once) Sound.sfx('lantern');
      if (d.yag === 0) { if (Ekonomi.yedekKullan(d)) { Telsiz.soyle([['not', 'Yedek şişeyi fenere boşalttın.']]); this.kaydet(); } else { this.fenerAcik = false; if (!this.yagUyari) { this.yagUyari = true; this.soyle(ORMAN.metin.yagBitti); } } }
    }
    this.varlikGuncelle();
    this.tehlike();
    this.gecis();
    this.etkilesim(G);
    if (typeof Dilim === 'object') Dilim.adim(this, G);
    if (typeof Arena === 'object') Arena.adim(this);
    this.kameraHedef();
    const k = p.vy > 4 ? 0.3 : 0.13;
    this.cam.x += (this.hx - this.cam.x) * 0.12; this.cam.y += (this.hy - this.cam.y) * k;
    if (this.sarsinti > 0) this.sarsinti--;
    this.parcalar();
    this.ortam();
  },
  tehlike() {
    const p = this.p, o = this.aktif;
    const x0 = Math.floor((p.x + 2) / TS), x1 = Math.floor((p.x + p.w - 3) / TS), y0 = Math.floor((p.y + p.h * 0.5) / TS), y1 = Math.floor((p.y + p.h - 2) / TS);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (o.tile(tx, ty) === '^' && p.y + p.h > ty * TS + 7) { this.olum('tuzak'); return; }
  },
  /* lider hasar alır. Dokunulmazken (kaçışın başı, hasardan sonraki 70 kare, ara sahne) etkisiz. */
  /* kaynak: vuran düşman ya da mermi (karşılama ve kıl payı için; çevre hasarında yok) */
  oyuncuVur(h, kaynakGx, itme = 2.4, kaynak) {
    const p = this.p, o = this.aktif;
    if (p.olu || Sahne.aktif || this.yazi) return false;
    if (kaynak && !(p.dokunulmazT > 0)) {
      const pgx = o.x * TS + p.x + p.w / 2, onde = Math.abs(kaynakGx - pgx) < 8 || Math.sign(kaynakGx - pgx) === p.face;
      if (onde && Savas.karsilaPencere()) { Savas.karsiladi(this, kaynak, kaynakGx); return 'karsilandi'; }
      if (p.dokunulmaz) { Savas.kilPayi(this, kaynak, kaynakGx); return 'kacildi'; }
    }
    if (p.dokunulmaz || p.dokunulmazT > 0) return false;
    p.can -= h; Savas.donma = Math.max(Savas.donma, 5); this.sarsinti = Math.max(this.sarsinti, 9); this.ses('oyuncu_hasar');
    const yon = Math.sign(o.x * TS + p.x + 5 - kaynakGx) || -p.face;
    this.patla(o.x * TS + p.x + 5, o.y * TS + p.y + 12, 10, [PAL.tehlike[2], PAL.tehlike[1], PAL.kemik[0]], 1.8);
    if (p.can <= 0) { Savas.s = null; Savas.sarj = 0; this.olum('can'); return true; }
    // Mete'nin zırhı: balyoz sallarken ve hücumda vurulursa geri tepmez, saldırısı bölünmez (hasarı yine alır)
    const S = Savas.s;
    if (p.kim === 'mete' && HIS_AYAR.mete.zirh && S && (S.ad === 'balyoz' || S.ad === 'hucum') && S.t <= S.T.haz + S.T.akt) { p.dokunulmazT = HIS_AYAR.iyilesme.hasarDokunulmaz; return true; }
    Savas.s = null; Savas.sarj = 0;
    Object.assign(p, { durum: 'hasar', hasarT: 16, vx: yon * itme, vy: -2.6, onGround: false, dokunulmazT: HIS_AYAR.iyilesme.hasarDokunulmaz, tutunKose: null, zincirCek: null, merhemT: 0 });
    return true;
  },
  /* tuzak (diken, uçurum): 1 can, son güvenli yere dönüş. Can biterse ölüm: son kayıt fenerinde uyanış. */
  olum(tur = 'tuzak') {
    const p = this.p, o = this.aktif;
    if (p.olu) return;
    if (tur === 'tuzak') { p.can -= 1; if (p.can <= 0) tur = 'can'; }
    p.olumTur = tur; p.olu = tur === 'can' ? 110 : 36; p.vx = 0; p.vy = tur === 'can' ? -1.5 : 0; p.durum = 'olum'; p.zincirCek = null;
    this.sarsinti = 10; this.ses(tur === 'can' ? 'olum_oyuncu' : 'oyuncu_hasar'); Savas.s = null; Savas.sarj = 0; Savas.aracAnim = null;
    this.patla(o.x * TS + p.x + 5, o.y * TS + p.y + 15, 14, [PAL.tehlike[2], PAL.tehlike[1], PAL.kemik[0]], 1.8);
  },
  olumAdim() {
    const p = this.p;
    p.olu--;
    if (p.olumTur === 'can') { p.vy = Math.min(MAXFALL, p.vy + GRAV); if (p.y < this.aktif.h * TS) moveBody(p, this.aktif, false); p.poz = 'olum'; p.kare = Math.min(3, Math.floor((110 - p.olu) / 8)); }
    if (p.olu <= 0) this.dirilt(p.olumTur);
  },
  dirilt(tur) {
    const p = this.p;
    if (tur === 'can' && this.kisa) {               // kısa bölümde ölüm: bölümün başından
      const B = ORMAN.kisaBolumler[this.kisa.id], R = this.odalar[B.oda], g = R.giris;
      this.yerlestir(R, g[0] * TS + 3, (g[1] + 1) * TS - 30); this.kisa.merhem = HIS_AYAR.iyilesme.merhemMax; this.dusmanSifirla(); this.solma = 40; return;
    }
    if (tur === 'can') {                           // son kayıt fenerinde (yoksa başlangıçta) uyan; düşmanlar yerine döner
      const d = this.d, k = d.kayit, oda = this.odalar[k ? k.oda : ORMAN.baslangic], bas = oda.baslangic || oda.giris;
      this.yerlestir(oda, k ? k.x : bas[0] * TS + 3, k ? k.y : (bas[1] + 1) * TS - 30);
      d.yag = Math.max(d.yag, 40); this.yagUyari = false; Savas.sifirla(); d.merhem = Math.max(d.merhem || 0, this.merhemMax());
      this.dusmanSifirla(); this.solma = 40; this.odayaGir(oda); this.afis.t = 0; this.olumSay = (this.olumSay || 0) + 1;
      return;
    }
    const s = p.safe || { oda: this.aktif.id, x: p.x, y: p.y }, oda = this.odalar[s.oda];
    if (oda !== this.aktif) { this.aktif = oda; }
    Object.assign(p, { x: s.x, y: s.y, vx: 0, vy: 0, olu: 0, durum: 'normal', dokunulmazT: 50 });
    this.kameraAni(); this.solma = 12;
  },
  /* ---------------- düşmanlar ---------------- */
  olenler: new Set(),
  dusmanKur(oda) {
    const L = ORMAN.odalar[oda.id].dusman || [], st = this.d.state.dusman;
    L.forEach(([tur, tx, ty, face], i) => {
      const id = oda.id + '_' + i;
      if (st[id] || this.olenler.has(id) || this.varliklar.some(v => v.id === id)) return;
      const S = typeof DUSMAN_SINIF === 'object' && DUSMAN_SINIF[tur] || Dusman, e = new S(tur, oda.id, tx, ty, id); if (face) e.face = face;
      this.varliklar.push(e);
    });
    if (typeof Cevre === 'object') Cevre.kur(this, oda);                // çevre nesneleri (barut fıçısı, asılı kütük, halat)
    (ORMAN.odalar[oda.id].yerEsya || []).forEach(([tur, tx, ty], i) => {   // yerde bekleyen kapma silahları (meşale...), fenerde yerine döner
      const id = oda.id + '_y' + i; if (this.olenler.has(id) || this.varliklar.some(v => v.id === id)) return;
      const v = new YerEsya(tur, oda.id, tx * TS + 3, (ty + 1) * TS - 6); v.id = id; v.vy = 0; v.kalici = true; this.varliklar.push(v); });
  },
  komsuKur(oda) { if (!this.d || this.testDusmansiz) return; for (const id of this.komsular(oda)) this.dusmanKur(this.odalar[id]); },
  dusmanSifirla() { this.varliklar = this.varliklar.filter(v => !(v instanceof Dusman) && !(v instanceof Mermi) && !(v instanceof Zincir) && !(v instanceof Testi) && !(v instanceof BaltaMermi) && !(typeof AgMermi === 'function' && (v instanceof AgMermi || v instanceof AgYama || v instanceof SporBulut)) && !(v instanceof YerEsya && v.kalici) && !(typeof CevreNesne === 'function' && v instanceof CevreNesne)); Savas.baltaUcuyor = false; this.olenler.clear(); this.komsuKur(this.aktif); },
  /* ölüm, bağışlama ve bırakma sayılır (GDD > 6: sayaçlar; köy dünya durumunda değişir: pencere ya da mezar) */
  dusmanOldu(e, nasil) {
    this.taneDusur(e, nasil);
    if (this.kisa && this.kisa.deneme) { this.olenler.add(e.id); return; }     // kahraman denemesi: dünya durumuna ve hikâyeye yazılmaz
    const st = this.d.state;
    st.merhamet[nasil] = (st.merhamet[nasil] || 0) + 1;
    if (e.T.aile === 'sisli') { st.dusman[e.id] = nasil; if (nasil === 'bagisla') st.koy.pencere++; else st.koy.mezar++; }
    else if (nasil === 'birak') st.dusman[e.id] = 'birak';
    else this.olenler.add(e.id);
    const ilk = { bitir: 'ilk_bitir', bagisla: 'ilk_bagisla', birak: 'ilk_birak' }[nasil];
    if (nasil === 'bagisla') { const S = ORMAN.metin.bagislandi; this.soyle(S[st.merhamet.bagisla % S.length], () => Anlati.olay(ilk)); }
    else if (nasil === 'birak') this.soyle(ORMAN.metin.birakildi, () => Anlati.olay(ilk));
    else if (e.T.aile === 'sisli') Anlati.olay(ilk);
    else if (e.teslimdi) Anlati.olay('muhafiz_infaz', { id: e.id });          // teslim olmuş bir askeri öldürmek (kalıcı iz bırakır)
    if (typeof Dilim === 'object') Dilim.dusmanOldu(this, e, nasil);
    if (typeof Silah === 'object') Silah.dusmanOldu(this, e, nasil);
    if (typeof Arena === 'object') Arena.dusmanOldu(this, e, nasil);
    if (typeof FenerDusman === 'object') FenerDusman.dusmanOldu(this, e, nasil);
    if (typeof MagaraKisi === 'object') MagaraKisi.dusmanOldu(this, e, nasil);
    this.kaydet();
  },
  /* ardıç tanesi: bağışlanan köylü bırakır; öldürülenden ara sıra (şans + üç öldürmede bir garanti) */
  taneDusur(e, nasil) {
    const A = HIS_AYAR.iyilesme;
    let dus = false;
    if (nasil === 'bagisla') dus = A.bagislaTane;
    else if (nasil === 'bitir') { this.taneSay = (this.taneSay || 0) + 1; dus = Math.random() < A.taneSans || this.taneSay >= A.taneGaranti; }
    if (!dus) return;
    if (nasil === 'bitir') this.taneSay = 0;
    this.varliklar.push(new YerEsya('tane', e.oda, e.x + e.w / 2 - 5, e.y + e.h - 8));
  },
  /* testi patlaması ve sarmaşık kesme: çatlak duvar / kalın sarmaşık */
  duvarPatlat(gx, gy, r) {
    for (const id of this.komsular(this.aktif)) { const o = this.odalar[id]; if (this.kapiAcik(o.id + '_C')) continue;
      for (const [tx, ty] of this.duvarKaroları(o)) if (Math.hypot((o.x + tx) * TS + 8 - gx, (o.y + ty) * TS + 8 - gy) < r + 8) { this.duvarOda = o; this.duvarYik('testi'); return true; } }
    return false;
  },
  sarmasikKes(K) {
    for (const id of this.komsular(this.aktif)) { const o = this.odalar[id]; if (this.kapiAcik(o.id + '_V')) continue;
      for (let ty = 0; ty < o.h; ty++) for (let tx = 0; tx < o.w; tx++) if (o.grid[ty][tx] === 'V') {
        const gx = (o.x + tx) * TS, gy = (o.y + ty) * TS;
        if (K.x0 < gx + TS && gx < K.x1 && K.y0 < gy + TS && gy < K.y1) {
          this.d.gates[o.id + '_V'] = true; o.tuval = null; this.kaydet(); this.ses('kirildi');
          for (let y2 = 0; y2 < o.h; y2++) for (let x2 = 0; x2 < o.w; x2++) if (o.grid[y2][x2] === 'V') this.patla((o.x + x2) * TS + 8, (o.y + y2) * TS + 8, 6, [PAL.yaprak[3], PAL.yaprak[2], PAL.kabuk[3]], 1.6);
          return true;
        } } }
    return false;
  },
  gecis() {
    const p = this.p, o = this.aktif, cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    if (cx >= 0 && cy >= 0 && cx < o.w * TS && cy < o.h * TS) return;
    const gx = Math.floor((o.x * TS + cx) / TS), gy = Math.floor((o.y * TS + cy) / TS), R = this.odaBul(gx, gy);
    if (R) {
      p.x += (o.x - R.x) * TS; p.y += (o.y - R.y) * TS;
      this.cam.x += (o.x - R.x) * TS; this.cam.y += (o.y - R.y) * TS;     // kamera dünyada yerinde kalsın, sonra yeni odaya kaysın
      this.aktif = R; this.gecisSay = (this.gecisSay || 0) + 1;
      this.odayaGir(R);
      return;
    }
    if (cy >= o.h * TS) { if (p.y > o.h * TS + 24) this.olum('tuzak'); return; }
    p.x = clamp(p.x, 0, o.w * TS - p.w); p.y = Math.max(p.y, 0);
  },
  yaricap(n) { return { H: 150, A: 44, S: 26, M: 22, K: 30, E: 18, Y: 22, B: 26, X: 26, npc: 24, iz: 20 }[n.tip] || 20; },
  /* ---------------- kısa bölüm (3.8): lider geçici olarak değişir, bitince Göko'ya dönülür ---------------- */
  kisaBasla(id, deneme = !!ORMAN.kisaBolumler[id].deneme) {
    const B = ORMAN.kisaBolumler[id], p = this.p, o = this.aktif;
    if (this.kisa) return;
    Sahne.baslat([{ telsiz: B.giris }, { bekle: 20 }, { fn: D => {
      D.kisa = { id, kim: B.kim, deneme, merhem: HIS_AYAR.iyilesme.merhemMax, donus: { oda: o.id, x: p.x, y: p.y, can: p.can } };
      const R = D.odalar[B.oda], g = R.giris;
      if (deneme) { delete D.d.gates[R.id + '_C']; R.tuval = null; for (const v of D.varliklar) if (v.oda === R.id) v.sil = true; D.olenler.clear(); }   // deneme her seferinde baştan
      D.yerlestir(R, g[0] * TS + 3, (g[1] + 1) * TS - 30);
      D.solma = 40; D.komsuKur(R); D.odayaGir(R, true); D.afis = { ad: B.ad, t: 150 }; D.ses('swap');
    } }], null, [B.kim]);
  },
  kisaBitir() {
    const K = this.kisa; if (!K) return;
    const B = ORMAN.kisaBolumler[K.id];
    this.soyle(B.cikis, () => {
      this.kisa = null; if (!K.deneme) this.d.state.gorulen[K.id] = true;
      for (const v of this.varliklar) if (v.oda === B.oda) v.sil = true;
      const R = this.odalar[K.donus.oda]; this.yerlestir(R, K.donus.x, K.donus.y); this.p.can = Math.max(1, K.donus.can);
      this.solma = 40; this.odayaGir(R); this.afis.t = 0;
      if (!K.deneme) Anlati.olay(K.id + '_bitti'); this.kaydet();
    });
  },
  yakin(n) {        // yakınsa 0..1 arası oransal uzaklık, değilse false
    const p = this.p, dx = n.x - (p.x + p.w / 2), dy = (n.y - 12) - (p.y + p.h / 2), r = this.yaricap(n), ry = Math.max(24, r * 0.8);
    return Math.abs(dx) < r && Math.abs(dy) < ry ? Math.max(Math.abs(dx) / r, Math.abs(dy) / ry) : false;
  },
  istem(n) {
    const d = this.d;
    if (typeof Dilim === 'object') { const di = Dilim.istem(this, n); if (di !== undefined) return di; }
    if (n.tip === 'S') return 'kaydet';
    if (n.tip === 'L') return this.kapiAcik(this.aktif.id + '_D') ? null : 'kolu çek';
    if (n.tip === 'M') return this.kapiAcik(this.aktif.id + '_C') ? null : !this.arkadasVar('mete') && Akibet.miras('mete') ? 'balyozun başıyla vur' : 'telsizle Mete\'yi çağır';
    if (n.tip === 'K') { const k = this.kamp(this.aktif); return k ? (k.bos ? 'boş yatak' : this.AD[k.K.kim] + ' ile konuş') : null; }
    if (n.tip === 'A') return this.fenerYanik ? (d.adlar.includes('saadet') ? null : 'dinle') : null;
    if (n.tip === 'F') return null;
    if (n.tip === 'E') { const E = this.esyaTanim(this.aktif, n); return d.state.alinan[E.id] ? null : 'al'; }
    if (n.tip === 'Ö') return typeof GorevEk === 'object' ? GorevEk.istem(this, this.aktif, n) : null;
    if (n.tip === 'Ş') return typeof Magara === 'object' ? Magara.istem(this, this.aktif, n) : null;
    if ((n.tip === 'ü' || n.tip === 'ı') && typeof MagaraMekanik === 'object') return MagaraMekanik.istem(this, this.aktif, n);
    if (n.tip === 'O') return d.state.sandik[n.sid] || !Anlati.kosul(SANDIK[n.sid].kosul) ? null : 'sandığı aç';
    if (n.tip === 'B') return d.state.gorulen.eftu_kuzey || !this.arkadasVar('eftu') || this.kisa ? null : 'Eftu\'nun telsizi';
    if (n.tip === 'X') return this.kisa ? 'telsizi aç: dön' : null;
    if (n.tip === 'Y') return d.efsun === this.aktif.efsun ? null : Itibar.sunakAcik(this.aktif.efsun) ? 'sunağa dokun' : 'sönük sunak';
    if (n.tip === 'Z') { const K = HIKAYE_VERI.kanitYeri[this.aktif.id]; return K && !Anlati.h.kanit[K.kanit] && this.fenerYanik && Anlati.h.yagSise >= 1 ? 'uzun yak' : 'incele'; }
    if (n.tip === 'U') { const id = this.grupKapisi(this.aktif); return !id || this.kapiAcik(id) ? null : HIKAYE_VERI.grupKapi[id].ad.toLocaleLowerCase('tr'); }
    if (typeof Fener === 'object') { const f = Fener.istem(this, this.aktif, n); if (f !== undefined) return f; }
    return 'incele';
  },
  etkilesim(G) {
    const o = this.aktif, d = this.d, yukari = G.yukari;
    this.yakinNesne = null;
    if (Sahne.aktif || this.p.olu) return;
    // kayıt fenerinin ışığında sersem bir sisli: ↑ bağışlamak içindir, fenere kayıt değil (Phase 5.1)
    if (this.merhametIstem && this.merhametIstem.durum === 'sersem' && typeof Dilim === 'object' && Dilim.kayitIsigi(this, this.merhametIstem) && !this.fenerYanik) return;
    let en = null, enU = Infinity;
    for (const n of o.nesneler) {
      const u = this.yakin(n);
      if (u === false) continue;
      if (n.tip === 'F' && !d.esya.fener) { d.esya.fener = true; this.yuvayaKoy('fener'); d.yag = YAG_MAX; this.kaydet(); Sound.sfx('secret'); this.patla(o.x * TS + n.x, o.y * TS + n.y - 8, 16, [PAL.kehribar[3], PAL.kehribar[4]], 1.2); this.soyle(ORMAN.metin.fener, () => Anlati.olay('fener')); return; }
      const ist = this.istem(n);
      if (ist && u < enU) { en = { n, ist }; enU = u; }      // en yakın etkileşim (yarıçapa göre oransal)
    }
    // NPC'ler ve ölen/kaybolan NPC'lerin izleri (4.4)
    for (const n of [...Kisi.odadakiler(o.id), ...Kisi.izler(o.id)]) { const u = this.yakin(n); if (u !== false && u < enU) { en = { n, ist: n.tip === 'npc' ? KISI_VERI[n.id].ad + ' ile konuş' : 'incele' }; enU = u; } }
    // kayıt fenerinin yanındaki kamp (haritada K yoksa)
    { const k = this.kamp(o); if (k && k.n.kampFener) { const u = this.yakin(k.n); if (u !== false && u < enU) { en = { n: k.n, ist: k.bos ? 'boş yatak' : this.AD[k.K.kim] + ' ile konuş' }; enU = u; } } }
    // yerdeki kapma silahı ve teslim olmuş muhafız
    for (const v of this.varliklar) if (v instanceof YerEsya && KAPMA[v.tur] && v.yakin(this) && !this.p.kapma) { en = { v, ist: KAPMA[v.tur].ad.toLocaleLowerCase('tr') + ' al' }; break; }
    if (this.merhametIstem && this.merhametIstem.durum === 'teslim') en = { teslim: this.merhametIstem, ist: 'bırak, gitsin' };
    if (!en) return;
    this.yakinNesne = en;
    if (!yukari) return;
    if (en.v) { this.p.kapma = { tur: en.v.tur, kalan: KAPMA[en.v.tur].kalan }; en.v.sil = true; this.ses('kanca'); this.soyle(en.v.tur === 'balta' ? ORMAN.metin.balta : [['not', { mizrak: 'Muhafızın mızrağı. Uzun; birkaç dürtüşte çatlar.', mesale: 'Yağlı bez, titrek alev. Ağı ve sarmaşığı yakar; yolunu aydınlatır.', kazma: 'Paslı bir kazma. Kristali kırar, çok dayanmaz.' }[en.v.tur]]]); Anlati.olay('kapma_' + en.v.tur); return; }
    if (en.teslim) {                                // teslim olan muhafız: bırak ya da konuştur (lider Göko'nun ayartması: intikam)
      const M = en.teslim;
      Sahne.baslat([{ sor: { secenekler: [
        { metin: 'Bırak, gitsin.', fn: D => M.birak(D) },
        { metin: 'Konuştur.', kosul: ['lider=goko', '!olay:muhafiz_konustu'], olay: 'muhafiz_konustu', satirlar: ORMAN.metin.muhafizKonusur,
          adimlar: [{ sor: { secenekler: [
            { metin: 'Bırak, gitsin.', fn: D => { Ihanet.ayart('goko_intikam', false); M.birak(D); } },
            { metin: 'Babamın hesabı.', fn: D => { Ihanet.ayart('goko_intikam', true); M.bitir(D); } }] } }] }] } }]);
      return;
    }
    const n = en.n;
    if (typeof Dilim === 'object' && n.tip !== 'npc' && n.tip !== 'iz' && Dilim.etkilesim(this, n)) return;
    if (n.tip === 'S') {
      d.kayit = { oda: o.id, x: n.x - 5, y: n.y - 30 }; d.yag = YAG_MAX; d.state.sizinti = {}; this.yagUyari = false; this.p.can = this.p.canMax; d.merhem = this.merhemMax(); this.dusmanSifirla(); this.kaydet(); Sound.sfx('lantern');
      this.soyle(ORMAN.metin.kayit, () => { if (this.fenerMenuGerek()) this.aracMenu = { sec: 0 }; });
    }
    else if (n.tip === 'E') {
      const E = this.esyaTanim(o, n); d.state.alinan[E.id] = true; Sound.sfx('secret');
      this.patla(o.x * TS + n.x, o.y * TS + n.y - 8, 14, [PAL.kehribar[3], PAL.kehribar[4]], 1.2);
      if (ARAC[E.ad]) { d.esya[E.ad] = true; this.yuvayaKoy(E.ad); }
      if (E.ad === 'kuburluk') d.barut += 6; else if (E.ad === 'testi') d.testi += 3; else if (E.ad === 'barut') d.barut += 4;
      else if (E.ad === 'can') { d.canKabi++; this.p.canMax++; this.p.can = this.p.canMax; }
      else if (E.ad === 'akce') Anlati.h.akce += 8;
      else if (E.ad === 'yagSise') Anlati.h.yagSise++;
      this.kaydet(); this.soyle(ORMAN.metin.esya[E.ad] || [['not', E.ad]]);
    }
    else if (n.tip === 'O') Odul.sandikAc(this, o, n.sid);
    else if (n.tip === 'Ö') GorevEk.etkiles(this, o, n);
    else if (n.tip === 'Ş') Magara.etkiles(this, o, n);
    else if ('ygdkfcn'.includes(n.tip) && typeof Fener === 'object') Fener.etkiles(this, o, n);
    else if ((n.tip === 'ü' || n.tip === 'ı') && typeof MagaraMekanik === 'object') MagaraMekanik.etkiles(this, o, n);
    else if (n.tip === 'npc') Kisi.konus(n.id, this);
    else if (n.tip === 'iz') { this.soyle([['not', n.metin]]); Anlati.olay('iz_' + n.id); this.kaydet(); if (typeof Dilim === 'object') Dilim.izEk(this, n); }
    else if (n.tip === 'B') this.kisaBasla('eftu_kuzey');
    else if (n.tip === 'X') this.kisaBitir();
    else if (n.tip === 'Y') {
      const ad = o.efsun;
      if (!Itibar.sunakAcik(ad)) { this.soyle([['not', ORMAN.metin.sonukSunak[ad]]]); return; }
      d.efsun = ad; Efsun.bekleme = 0; Sound.sfx('secret');
      const ilk = Anlati.olay('efsun_' + ad); if (ilk) Itibar.degis(Itibar.SUNAK[ad], 3);        // grubun hediyesi: küçük bir bağ
      if (ad === 'yel') Anlati.olay('iyeler_bilinir');
      this.kaydet(); this.soyle(ORMAN.metin.efsun[ad]);
    }
    else if (n.tip === 'U') Itibar.kapiAc(this.grupKapisi(o));
    else if (n.tip === 'Z') {                       // kanıt yeri: fener yanarken bir şişe yağı yakmak (4.8: yağın üçüncü kullanımı)
      const K = HIKAYE_VERI.kanitYeri[o.id];
      if (K && Anlati.h.kanit[K.kanit]) this.soyle([K.satirlar[1] || K.satirlar[0]]);
      else if (K && this.fenerYanik && Anlati.h.yagSise >= 1) Sahne.baslat([{ soyle: [['not', o.notlar.Z]] }, { sor: { soru: ['not', `Yağ şişesi: ${Anlati.h.yagSise}`], secenekler: [
        { metin: 'Bir şişe yağı yak; izi sonuna kadar oku.', fn: () => Ekonomi.kanitYak(o.id) }, { metin: 'Yağı sakla.' }] } }]);
      else this.soyle([['not', o.notlar.Z + (K ? ' (Fener yanarken, bir şişe yağla.)' : '')]]);
    }
    else if (n.tip === 'L') { d.gates[o.id + '_D'] = true; o.tuval = null; this.kaydet(); Sound.sfx('gate'); this.sarsinti = 12; this.soyle(ORMAN.metin.kolAc); }
    else if (n.tip === 'M') {
      if (!this.arkadasVar('mete') && Akibet.miras('mete')) {         // miras: Mete'nin balyozunun başıyla lider kendisi yıkar (4.5)
        this.duvarOda = o; Sahne.baslat([{ soyle: ORMAN.metin.mirasDuvar }, { fn: D => D.duvarVur(1) }, { bekle: 30 }, { fn: D => D.duvarVur(3) }, { bekle: 30 }, { fn: D => D.duvarYik('miras') }]);
      }
      else if (!this.arkadasVar('mete')) this.soyle(ORMAN.metin.cevapYok);
      else if (Kirilma.bant('mete') === 'esik') { Anlati.olay('sustu_mete'); this.soyle(ORMAN.metin.meteSusuyor); }   // kırılma işareti: telsiz açık, cevap yok
      else { this.duvarOda = o; Sahne.baslat(ORMAN.sahneler.meteDuvar); }
    }
    else if (n.tip === 'K') {
      const k = this.kamp(o), R = k.K;
      if (k.bos) { Anlati.h.said['bos:' + R.id] = 1; Anlati.olay('kamp_bos_' + R.kim); this.kaydet(); this.soyle([['not', ORMAN.metin.bosYatak[R.kim] || 'Yatak boş.']]); return; }
      Tepki.isaretle(R); d.state.gorulen[R.id] = true; this.kaydet();
      const a = Sahne.aktor(R.kim); if (a) a.face = this.p.x + o.x * TS < a.gx ? -1 : 1;
      Sahne.baslat([{ soyle: R.satirlar }, ...(R.sor ? [{ sor: R.sor }] : []), ...(R.adimlar || []), { yuru: R.kim, gx: 'sag', hiz: 1.2, sil: true, bekle: false }, { bekle: 20 }]);
    }
    else if (n.tip === 'A') { d.adlar.push('saadet'); this.kaydet(); Sound.sfx('secret'); this.soyle(ORMAN.metin.ad, () => { Anlati.olay('ad_saadet'); this.kaydet(); }); }
    else { const m = o.notlar[n.tip]; if (m) { this.soyle([['not', m]]); Anlati.olay('not_' + o.id + '_' + n.tip); this.kaydet(); } }
  },
  /* odadaki 'U' noktasının açtığı grup kapısı (HIKAYE_VERI.grupKapi[id].bas === oda) */
  grupKapisi(o) { return Object.keys(HIKAYE_VERI.grupKapi).find(k => HIKAYE_VERI.grupKapi[k].bas === o.id); },
  /* oda eşyası ('E'): sırayla odanın esya listesinden */
  esyaTanim(o, n) { const L = o.esyalar || [], i = o.nesneler.filter(m => m.tip === 'E').indexOf(n); return { ad: L[i], id: o.id + '_E' + i }; },
  /* yeni araç boş yuvaya girer; iki yuva doluysa kayıt fenerinde değiştirilir */
  yuvayaKoy(ad) { const Y = this.d.yuvalar; if (Y.includes(ad)) return; if (ad === 'fener' && Y[0]) { if (!Y[1]) Y[1] = Y[0]; Y[0] = 'fener'; return; } const i = Y.indexOf(null); if (i >= 0) Y[i] = ad; },   // fener hep A yuvasına (öteki fenerde seçilir)
  /* ---------------- araç menüsü (kayıt fenerinde, ikiden fazla araç varsa) ---------------- */
  /* kayıt feneri menüsü (derinlik turu 3): ana silah (X: eline al · ↑ yükseltme hakkı varsa çatal seçimi) ve araç yuvaları (A/S) */
  fenerMenuGerek() { const d = this.d; return ARAC_SIRA.filter(a => d.esya[a]).length > 2 || (this.p.kim === 'goko' && (d.silahlar.length > 1 || Object.keys(d.catalHak).length > 0)); },
  fenerSatirlar() { const d = this.d, S = this.p.kim === 'goko' ? d.silahlar.map(s => ['silah', s]) : []; return [...S, ...ARAC_SIRA.filter(a => d.esya[a]).map(a => ['arac', a])]; },
  uAracMenu() {
    const d = this.d, L = this.fenerSatirlar(), M = this.aracMenu, n = Math.max(1, L.length);
    if (Input.tap('up')) { M.sec = (M.sec + n - 1) % n; Sound.sfx('select'); }
    if (Input.tap('down') && !Input.codes.has('KeyS')) { M.sec = (M.sec + 1) % n; Sound.sfx('select'); }      // S yuva tuşu, aşağı sayılmaz
    const [tur, ad] = L[M.sec] || [];
    if (tur === 'arac') { const koy = i => { const Y = d.yuvalar, j = Y.indexOf(ad); if (j >= 0) Y[j] = Y[i]; Y[i] = ad; Sound.sfx('swap'); this.kaydet(); };
      if (Input.tap('arac1')) koy(0); if (Input.tap('arac2')) koy(1); }
    if (tur === 'silah' && Input.tap('vur')) { if (Silah.sec(this, ad)) Sound.sfx('swap'); }
    if (tur === 'silah' && Input.tap('karsila') && d.catalHak[ad]) {                 // V: çatallı yükseltme seçimi (biri seçilince öbürü kapanır)
      const W = SILAH[ad]; this.aracMenu = null;
      Secenek.ac({ soru: ['not', `${W.ad}: iki yol var. Biri seçilince öbürü bu yolculukta kapanır.`], secenekler: [
        ...Object.entries(W.catal).map(([k, C]) => ({ metin: `${C.ad}: ${C.metin}`, fn: () => Silah.catalSec(this, ad, k) })), { metin: 'Sonra karar ver.' }] });
      return;
    }
    if (Input.tap('pause', 'back', 'ok')) { this.aracMenu = null; Sound.sfx('ok'); }
  },
  /* çatlak duvar: öbür yandan vuruş (çağrı sahnesi) ve yıkılma. Yıkan Mete ise öbür yanda belirir. */
  duvarKaroları(o) { const L = []; for (let ty = 0; ty < o.h; ty++) for (let tx = 0; tx < o.w; tx++) if (o.grid[ty][tx] === 'C') L.push([tx, ty]); return L; },
  duvarVur(n) {
    const o = this.duvarOda || this.aktif, L = this.duvarKaroları(o);
    Sound.sfx('pound'); this.sarsinti = 6 + n * 3;
    for (const [tx, ty] of L) if (Math.random() < 0.35) this.patla((o.x + tx) * TS + 2, (o.y + ty) * TS + 8, 2, [PAL.tas[0], PAL.gece[1]], 1);
  },
  duvarYik(yikan = 'mete') {
    const o = this.duvarOda || this.aktif, d = this.d, L = this.duvarKaroları(o);
    d.gates[o.id + '_C'] = true; o.tuval = null; if (!(this.kisa && this.kisa.deneme)) Anlati.olay(yikan === 'mete' ? 'mete_duvar' : 'duvar_kendin', { yikan }); this.kaydet();
    Sound.sfx('break'); Sound.sfx('pound'); this.sarsinti = 18;
    for (const [tx, ty] of L) this.patla((o.x + tx) * TS + 8, (o.y + ty) * TS + 8, 5, [PAL.tas[0], PAL.tas[1], PAL.gece[1]], 2.4);
    if (yikan === 'mete' && L.length) {
      const sagX = Math.max(...L.map(k => k[0])) + 1, altY = Math.max(...L.map(k => k[1])) + 1;
      Sahne.aktorler.push({ kim: 'mete', gx: (o.x + sagX) * TS + 2, gy: (o.y + altY) * TS - 30, face: -1, poz: 'dur', kare: 0, a: 1, hiz: 1.3 });
    }
  },
  parcalar() {
    for (const q of this.parca) { q.x += q.vx; q.y += q.vy; q.vy += q.g || 0.04; q.vx *= 0.97; q.life--; }
    this.parca = this.parca.filter(q => q.life > 0);
  },
  ortam() {          // düşen yapraklar, sporlar; seyrek rüzgâr
    const o = this.aktif;
    if (!o.ic && this.t % 9 === 0) this.parca.push({ x: this.kgx + Math.random() * VW, y: this.kgy - 4, vx: -0.2 - Math.random() * 0.3, vy: 0.35 + Math.random() * 0.2, life: 400, c: Math.random() < 0.5 ? PAL.yaprak[3] : PAL.yaprak[4], g: 0.0, yap: true });
    if (o.sis > 0.8 && this.t % 5 === 0) this.parca.push({ x: this.kgx + Math.random() * VW, y: this.kgy + VH * (0.3 + Math.random() * 0.7), vx: 0.15, vy: -0.08, life: 160, c: PAL.sis[4], g: 0 });
    if (!o.ic && this.t % 400 === 120) Sound.sfx('wind');
  },
  uDurdu() {
    if (this.tuslar) { if (Input.tap('pause', 'back', 'ok')) { this.tuslar = false; Sound.sfx('ok'); } return; }
    const S = Dunya.DURDUR;
    if (Input.tap('up')) { this.dsec = (this.dsec + S.length - 1) % S.length; Sound.sfx('select'); }
    if (Input.tap('down')) { this.dsec = (this.dsec + 1) % S.length; Sound.sfx('select'); }
    if (Input.tap('pause', 'back')) { this.durdu = false; return; }
    if (Input.tap('ok')) {
      Sound.sfx('ok'); this.durdu = false;
      const sec = S[this.dsec];
      if (sec === 'Haritayı aç') this.harita = true;
      else if (sec === 'Defter') Defter.ac();
      else if (sec === 'Tuşlar') { this.durdu = true; this.tuslar = true; }
      else if (sec === 'Kahraman denemesi') this.denemeMenu();
      else if (sec === 'Kahraman dene (prototip)') this.kahramanDene();
      else if (sec === 'Hikâye masası (prototip)') HikayeMasasi.ac();
      else if (sec === 'Prototipi baştan başlat') this.baslat(true);
      else if (sec === 'Ana menüye dön') { this.kaydet(); Game.toTitle(); }
    }
  },

  /* ---------------- çizim ---------------- */
  draw() {
    const g = bg, o = this.aktif, A = Sanat.arka(), kx = this.kgx + (this.sarsinti ? (Math.random() - 0.5) * this.sarsinti * 0.4 * this.sarsKat() | 0 : 0), ky = this.kgy;
    // arka plan
    if (o.magara && typeof Magara === 'object') Magara.arkaCiz(g, this, kx, ky);
    else if (o.fener && typeof Fener === 'object') Fener.arkaCiz(g, this, kx, ky);
    else if (o.ic) g.drawImage(A.ic, 0, 0);
    else {
      const KM = o.kimlik || {};                                    // oda kimliği (derinlik turu 1b): gök, uzak silüet, ton, işaret nesnesi
      g.drawImage(KM.ay ? Sanat.kimlik('gok', KM.ay) : A.gok, 0, 0);
      if (KM.ton) Sanat.tonCiz(g, KM.ton);
      const kat = (img, k, ky0, kyk) => { const w = img.width, x = -(((kx * k) % w) + w) % w, y = Math.round(ky0 - ky * kyk); for (let xx = x; xx < VW; xx += w) g.drawImage(img, xx, y); };
      // Kayın işaret yapısı: dünyada sabit, derinlikte
      const KX = 89 * TS, kk = 0.55, sx = Math.round(VW / 2 + (KX - (kx + VW / 2)) * kk - A.kayin.width / 2), sy = Math.round(-230 - ky * 0.3);
      kat(KM.uzak ? Sanat.kimlik('uzak', KM.uzak) : A.uzak, 0.15, 14, 0.12);
      if (!KM.kayinYok) g.drawImage(A.kayin, sx, sy);
      const zem = (o.y + (o.giris ? o.giris[1] + 1 : o.h - 3)) * TS - ky;
      if (KM.isaret) {                                              // işaret nesnesi: odaya bağlı, uzak (parallaks 0.3); tabanı sis bandının üst kenarında
        const I = Sanat.kimlik('isaret', KM.isaret), ix = (o.x + (KM.ix != null ? KM.ix : o.w / 2)) * TS, ox = Math.round(VW / 2 + (ix - (kx + VW / 2)) * 0.3 - I.w / 2);
        const oy = Math.round(0.3 * zem + 34 + (KM.iy || 0) - I.h);
        g.drawImage(I.c, ox, oy); this._isaretIsik = I.isik.length ? { I, ox, oy } : null;
      } else this._isaretIsik = null;
      if (!KM.ortaYok) kat(A.orta, 0.35, -46, 0.3);
      // sis bandı karakter boyunda: odanın zemin hizasına bağlı (koyu figür + açık sis = okunur silüet)
      g.globalAlpha = 0.55 + 0.45 * Math.min(1, o.sis * 1.4); kat(A.bant, 0.42, Math.round(zem - 92 + Math.sin(this.t / 220) * 2), 0); g.globalAlpha = 1;
      g.globalAlpha = 0.3 * o.sis; kat(A.sis2, 0.5, zem - 70 + Math.sin(this.t / 200) * 4, 0); g.globalAlpha = 1;
    }
    // odalar (görünen her oda; komşular da görünür)
    for (const R of Object.values(this.odalar)) {
      const rx = R.x * TS - kx, ry = R.y * TS - ky;
      if (rx > VW || ry > VH || rx + R.w * TS < 0 || ry + R.h * TS < 0) continue;
      if (!R.tuval) R.tuval = Sanat.odaKarolari(R, (tx, ty) => R.tile(tx, ty));
      this.govdeCiz(g, R, rx, ry);
      this.dekorCiz(g, R, rx, ry);
      g.drawImage(R.tuval, rx, ry);
      this.dinamikCiz(g, R, rx, ry);
    }
    // arkadaşlar yalnız ara sahnede ve kampta görünür; sonra lider
    Sahne.draw(g, this, kx, ky);
    this.kisiCiz(g, kx, ky);
    this.varlikCiz(g, kx, ky);
    const p = this.p;
    const gorun = p.olu ? p.olumTur === 'can' || (p.olu >> 2) % 2 === 0 : !(p.dokunulmazT > 0 && (p.dokunulmazT >> 2) % 2);
    if (gorun) {
      if (this.golge > 0) g.globalAlpha = 0.4 + ((this.t >> 2) % 2) * 0.1;
      this.figurCiz(g, p.kim, p.poz, p.kare, o.x * TS + p.x - kx, o.y * TS + p.y - ky, p.face, p.silah || undefined, Savas.donma > 0 && p.durum === 'hasar');
      g.globalAlpha = 1;
      if (p.agT > 0) { const ax = Math.round(o.x * TS + p.x - kx), ay = Math.round(o.y * TS + p.y - ky); g.globalAlpha = 0.7; g.fillStyle = PAL.kemik[0];      // ağa takılmış
        for (let i = 0; i < 5; i++) g.fillRect(ax - 2 + i * 3, ay + 6 + (i * 7) % 20, 1, 8); for (let i = 0; i < 4; i++) g.fillRect(ax - 3, ay + 8 + i * 6, 16, 1); g.globalAlpha = 1; }
      if (typeof ParcaKarar === 'object') ParcaKarar.ciz(this, g, o.x * TS + p.x + p.w / 2 - kx, o.y * TS + p.y + 13 - ky);
      if (this.d.esya.fener && p.kim === 'goko' && !(p.olu && p.olumTur === 'can')) this.fenerCiz(g, o.x * TS + p.x - kx + p.w / 2 - p.face * 4, o.y * TS + p.y - ky + 20);
    }
    Savas.draw(g, this, kx, ky);
    if (typeof Dilim === 'object') Dilim.ustCiz(this, g, kx, ky);
    if (typeof Fener === 'object') Fener.onCiz(g, this, kx, ky);                       // su, yağmur, nefes
    // parçacıklar
    for (const q of this.parca) { const x = Math.round(q.x - kx), y = Math.round(q.y - ky); if (x < -2 || y < -2 || x > VW || y > VH) continue; g.fillStyle = q.c; g.fillRect(x, y, q.yap ? 2 : 1, 1); }
    this.ortamCiz(g, o, kx, ky);
    // ön sis
    if (!o.ic) { g.globalAlpha = 0.16 * o.sis; const w = A.sis1.width, x = -(((kx * 1.2 + this.t * 0.25) % w) + w) % w; for (let xx = x; xx < VW; xx += w) g.drawImage(A.sis1, xx, VH - 70 + Math.sin(this.t / 140) * 6); g.globalAlpha = 1; }
    if (!o.ic && !o.fener) this.onPlanCiz(g, o, kx, ky);
    // ışık: oda karanlığı örnek sahnedeki ortam ışığına göre hafifletildi (Phase 5.1); vinyet Sanat'ta
    Sanat.isikCiz(g, this.isiklar(kx, ky), o.magara && typeof MAGARA_AYAR === 'object' ? Math.min(0.96, MAGARA_AYAR.karanlikTaban + o.karanlik * MAGARA_AYAR.karanlikKat + (this.dumanT > 0 ? 0.2 : 0)) : o.fener && typeof Fener === 'object' ? Fener.karanlik(this, o) : o.ic ? 0.06 + o.karanlik * 0.36 : 0.05 + o.karanlik * 0.4);
    if (typeof Magara === 'object') Magara.secilirlik(g, this, kx, ky);                 // gerçek karanlıkta: kenarlar, oyuncu silüeti, düşman gözleri
    if (this.solma > 0) { g.fillStyle = PAL.gece[0]; g.globalAlpha = Math.min(1, this.solma / 10); g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; }
  },
  /* NPC'ler (etkin oda ve komşular) ve izleri */
  kisiCiz(g, kx, ky) {
    const p = this.p, pgx = this.aktif.x * TS + p.x + p.w / 2;
    for (const id of this.komsular(this.aktif)) {
      const R = this.odalar[id];
      for (const n of Kisi.odadakiler(id)) {
        if (Sahne.aktorler.some(a => a.kim === n.id)) continue;                  // ara sahnede aynı kişi aktör olarak çiziliyor
        if (n.id === 'ninni' && typeof Dilim === 'object' && Dilim.boss && !Dilim.boss.sil && this.varliklar.includes(Dilim.boss)) continue;      // Ninni'yi boss çizer
        const gx = R.x * TS + n.x, gy = R.y * TS + n.y;
        if (gx - kx < -30 || gx - kx > VW + 30) continue;
        this.figurCiz(g, Kisi.figur(n.id), 'dur', (this.t >> 5) % 4, gx - 5 - kx, gy - 30 - ky, pgx < gx ? -1 : 1);
      }
      for (const n of Kisi.izler(id)) {
        const x = Math.round(R.x * TS + n.x - kx), y = Math.round(R.y * TS + n.y - ky);
        g.fillStyle = PAL.kabuk[1]; g.fillRect(x - 6, y - 2, 13, 2); g.fillStyle = PAL.kemik[0]; g.fillRect(x - 1, y - 6, 2, 4);
        g.fillStyle = this.t % 9 < 5 ? PAL.kehribar[4] : PAL.kehribar[3]; g.fillRect(x - 1 + (this.t % 13 < 6 ? 0 : 1), y - 8, 1, 2);
      }
    }
  },
  /* kahraman çizimi: x, y gövdenin (10x30) sol üstü. beyaz: vuruş parlaması */
  /* beyaz: true (oyuncu vurulunca: açık bir örtü) · renk (eski: kenar ışığı) · { parla: 0..1 örtü oranı, renk, kenar: renk, kenarA: 0..1 }.
     Sağlamlaştırma 2a: vuruş ve uyarı çizimi düz bir lekeye çevirmez; örtü yarı saydam, uyarı yalnız silüetin kenarında. */
  figurCiz(g, tip, poz, kare, x, y, face, silah, beyaz) {
    let img = Figur.al(tip, poz, kare, silah), ust = null, kenar = null;
    if (beyaz === true) ust = [Figur.beyaz(img, PAL.kemik[0]), 0.6];
    else if (typeof beyaz === 'string') kenar = [Figur.beyaz(img, beyaz), 1];
    else if (beyaz && typeof beyaz === 'object') { if (beyaz.parla > 0) ust = [Figur.beyaz(img, beyaz.renk || PAL.kemik[0]), beyaz.parla]; if (beyaz.kenar && beyaz.kenarA > 0) kenar = [Figur.beyaz(img, beyaz.kenar), beyaz.kenarA]; }
    const T = Figur.TIP[tip];
    if (T && T.cocuk && typeof Dilim === 'object') {  // çocuk (Merve): ayrı, aynı piksel ölçeğinde çizim (12x24); ayak hizası gövdeyle aynı
      const im = Dilim.merveKare(poz === 'kos' ? 'kos' : 'dur', kare), ax = Math.round(x + 5 - 6), ay = Math.round(y + 30 - 24);
      if (face >= 0) g.drawImage(im, ax, ay); else { g.save(); g.translate(ax + 12, ay); g.scale(-1, 1); g.drawImage(im, 0, 0); g.restore(); }
      return;
    }
    const sx = Math.round(x + 5 - (Figur.OX + 9)), sy = Math.round(y + 29 - (Figur.OY + 34));
    const ciz = (im, dx = 0, dy = 0) => { if (face >= 0) g.drawImage(im, sx + dx, sy + dy); else { g.save(); g.translate(sx + Figur.W - dx, sy + dy); g.scale(-1, 1); g.drawImage(im, 0, 0); g.restore(); } };
    if (kenar && !this.kopyaCiz) { const a = g.globalAlpha; g.globalAlpha = a * kenar[1]; ciz(kenar[0], -1, 0); ciz(kenar[0], 1, 0); ciz(kenar[0], 0, -1); ciz(kenar[0], 0, 1); g.globalAlpha = a; }
    ciz(img);
    if (ust) { const a = g.globalAlpha; g.globalAlpha = a * ust[1]; ciz(ust[0]); g.globalAlpha = a; }
  },
  fenerCiz(g, x, y) {
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = PAL.gece[0]; g.fillRect(x - 2, y - 1, 5, 6);
    g.fillStyle = PAL.tas[0]; g.fillRect(x - 1, y - 2, 3, 1); g.fillRect(x - 2, y, 1, 4); g.fillRect(x + 2, y, 1, 4);
    const yan = this.fenerYanik;
    g.fillStyle = yan ? (this.t % 7 < 4 ? PAL.kehribar[4] : PAL.kehribar[3]) : PAL.kehribar[0]; g.fillRect(x - 1, y, 3, 4);
  },
  govdeCiz(g, R, rx, ry) {
    for (const G of R.govdeler) {
      const x = rx + G.x, alt = ry + G.alt, T = Sanat.govde(G.gen, G.s || 0, G.yakin, G.yildiz);
      if (x + G.gen + T.fl < 0 || x - T.fl > VW || alt < 0 || alt - T.c.height > VH) continue;
      g.drawImage(T.c, x - T.fl, alt - T.c.height + 3);
    }
  },
  /* ortam parçacıkları (durumsuz: zamanın ve sıranın fonksiyonu): süzülen toz/sis zerreleri, düşen yapraklar, fenerlerin çevresinde kıvılcım */
  ortamCiz(g, o, kx, ky) {
    const t = this.t, H = (i, k) => Sanat.hash(i, k, 81), md = (v, m) => ((v % m) + m) % m;
    const n = o.ic ? 22 : 36;
    for (let i = 0; i < n; i++) {
      const x = md(H(i, 1) * 900 + t * (0.04 + H(i, 2) * 0.12) - kx * (0.7 + H(i, 5) * 0.4), VW + 40) - 20, y = md(H(i, 3) * 400 + Math.sin(t / 70 + i) * 6 - ky * 0.8 - t * 0.02, VH + 20) - 10;
      if ((t + i * 37) % 160 > 120) continue;
      g.fillStyle = o.ic ? (i % 3 ? PAL.kehribar[1] : PAL.sis[2]) : (i % 4 ? PAL.sis[3] : PAL.sis[4]); g.fillRect(x | 0, y | 0, 1, 1);
    }
    if (!o.ic) for (let i = 0; i < 7; i++) {
      const y = md(H(i, 7) * 300 + t * (0.25 + H(i, 8) * 0.2) - ky, VH + 30) - 15, x = md(H(i, 9) * 700 + Math.sin(t / 37 + i * 2) * 12 + t * 0.15 - kx, VW + 30) - 15;
      g.fillStyle = i % 2 ? PAL.yaprak[3] : PAL.yaprak[4]; g.fillRect(x | 0, y | 0, (t / 9 + i) % 4 < 2 ? 2 : 1, 1);
    }
    for (const id of this.komsular(o)) for (const N of this.odalar[id].nesneler) { const R = this.odalar[id];
      if (N.tip !== 'S') continue;
      const cx = R.x * TS + N.x - kx, cy = R.y * TS + N.y - 34 - ky;
      if (cx < -60 || cx > VW + 60 || cy < -60 || cy > VH + 60) continue;
      for (let k = 0; k < 10; k++) {
        const a = t / (40 + k * 3) + k * 2.1, d = 7 + (k * 7) % 28, yy = cy - Math.abs(Math.sin(a * 0.7 + k)) * d * 0.9 + 6;
        if ((t + k * 13) % 50 < 34) { g.fillStyle = k % 3 ? PAL.kehribar[3] : PAL.kehribar[4]; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(yy), 1, 1); }
      }
    }
  },
  /* ön plan silüeti: koyu yaprak kümeleri, ekranın alt köşelerinde, kameradan hızlı kayar */
  onPlanCiz(g, o, kx, ky) {
    const A = Sanat.arka(), alt = (o.y + o.h) * TS - ky, W = o.w * TS;
    for (let i = 0; i * 300 < W + 300; i++) {
      const img = i % 2 ? A.onSag : A.onSol, wx = o.x * TS + i * 300 + Sanat.hash(i, o.x, 76) * 90;
      const sx = Math.round(VW / 2 + (wx - kx - VW / 2) * 1.3), sy = Math.round(alt * 1.12 - VH * 0.12 - img.height + 12);
      if (sx > VW || sx + img.width < 0 || sy > VH) continue;
      g.drawImage(img, sx, sy);
    }
  },
  dekorCiz(g, R, rx, ry) {
    const t = this.t;
    for (const e of R.dekor) {
      const [tip, tx, ty, a, b] = e, x = rx + tx * TS, y = ry + (ty + 1) * TS;
      if (x < -200 || x > VW + 200 || y < -120 || y > VH + 160) continue;
      if (typeof DumanSon === 'object' && DumanSon.dekorCiz(this, g, tip, x, y, a, b, R)) continue;
      if (typeof Dilim === 'object' && Dilim.dekorCiz(this, g, tip, x, y, a, b, R, e)) continue;
      if (typeof GorevEk === 'object' && GorevEk.dekorCiz(this, g, tip, x, y, a, b, R)) continue;
      if (typeof Magara === 'object' && Magara.dekorCiz(this, g, tip, x, y, a, b, R, e)) continue;
      if (typeof Fener === 'object' && Fener.dekorCiz(this, g, tip, x, y, a, b, R, e)) continue;
      if (tip === 'flama') {                       // iki dal arası yırtık bayraklar
        const w = a * TS, sark = b;
        for (let i = 0; i <= w; i++) { const yy = y - TS * 2 + Math.round(Math.sin(i / w * Math.PI) * sark); g.fillStyle = PAL.kabuk[3]; g.fillRect(x + i, yy, 1, 1);
          if (i % 7 === 3) { const yirtik = Sanat.hash(i, tx, 3) > 0.6, cols = [PAL.tehlike[1], PAL.sis[3], PAL.tehlike[0]], c = cols[(i / 7 | 0) % 3], uz = yirtik ? 2 : 5;
            if (Sanat.hash(i, tx, 4) > 0.2) for (let k = 0; k < uz; k++) { g.fillStyle = c; g.fillRect(x + i - 2 + Math.ceil(k / 2), yy + 1 + k, Math.max(1, 5 - k), 1); } } }
      } else if (tip === 'araba') {
        g.fillStyle = PAL.kabuk[1]; g.fillRect(x - 10, y - 12, 26, 9); g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 10, y - 12, 26, 2);
        g.fillStyle = PAL.gece[0]; g.fillRect(x - 10, y - 4, 26, 1);
        g.fillStyle = PAL.tas[0]; for (let k = 0; k < 8; k++) g.fillRect(x + 8 + Math.round(Math.cos(k) * 4), y - 9 + Math.round(Math.sin(k) * 4), 1, 1);
        g.fillStyle = PAL.kemik[0]; for (let k = 0; k < 5; k++) g.fillRect(x - 7 + k * 3, y - 14 - (k % 2), 1, 3);
      } else if (tip === 'kutuk') {
        g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 6, y - 9, 13, 9); g.fillStyle = PAL.kabuk[4]; g.fillRect(x - 6, y - 10, 13, 2); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 4, y - 10, 9, 1);
        g.fillStyle = PAL.kabuk[4]; for (let k = 0; k < 9; k++) g.fillRect(x + 2 + k, y - 12 - k, 1, 1);
        g.fillStyle = PAL.tas[1]; g.fillRect(x - 1, y - 13, 5, 3); g.fillStyle = PAL.kemik[0]; g.fillRect(x - 1, y - 11, 5, 1);
      } else if (tip === 'sandik') {
        if (e.sid && this.d.state.sandik && this.d.state.sandik[e.sid]) {                    // açılmış: kapak arkaya devrik, içi karanlık
          g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 7, y - 9, 14, 9); g.fillStyle = PAL.gece[0]; g.fillRect(x - 6, y - 9, 12, 2); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 8, y - 15, 2, 7); g.fillRect(x - 8, y - 15, 14, 1); continue; }
        if (e.sid && typeof SANDIK === 'object' && SANDIK[e.sid] && (this.t >> 4) % 4 === 0) { g.fillStyle = PAL.kehribar[4]; g.fillRect(x + 3, y - 14, 1, 1); }      // açılabilir sandık: seyrek parıltı
        g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 7, y - 11, 14, 11); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 7, y - 11, 14, 1); g.fillRect(x - 7, y - 6, 14, 1);
        g.fillStyle = PAL.gece[0]; g.fillRect(x - 7, y - 1, 14, 1); g.fillStyle = PAL.kehribar[2]; g.fillRect(x - 1, y - 9, 2, 2);
      } else if (tip === 'cizim') {
        g.fillStyle = PAL.kemik[0]; g.fillRect(x - 4, y - 14, 9, 11); g.fillStyle = PAL.gece[2];
        for (let k = 0; k < 4; k++) { g.fillRect(x - 3 + k * 2, y - 9, 1, 4); g.fillRect(x - 3 + k * 2, y - 10, 1, 1); }
        g.fillRect(x, y - 13, 1, 1); g.fillStyle = PAL.kabuk[2]; g.fillRect(x + 1, y - 10, 1, 1);
      } else if (tip === 'ates') {
        g.fillStyle = PAL.tas[0]; for (let k = 0; k < 6; k++) g.fillRect(x - 8 + k * 3, y - 2 - (k % 2), 2, 2); g.fillStyle = PAL.sis[2]; g.fillRect(x - 5, y - 3, 10, 1);
      } else if (tip === 'kokler') {
        g.fillStyle = PAL.kabuk[1]; for (let k = 0; k < 28; k++) { const yy = y - Math.round(Math.abs(Math.sin(k / 6)) * 5); g.fillRect(x - 14 + k, yy - 1, 1, 2); }
      } else if (tip === 'mantar') {
        for (let k = 0; k < 3; k++) { const mx = x - 3 + k * 4, my = y - 3 - (k % 2) * 2; g.fillStyle = PAL.kemik[0]; g.fillRect(mx, my, 1, 3); g.fillStyle = k === 1 ? PAL.sis[4] : PAL.sis[3]; g.fillRect(mx - 1, my - 1, 3, 1); }
      } else if (tip === 'yatak') {
        g.fillStyle = PAL.yaprak[3]; for (let k = 0; k < 18; k++) g.fillRect(x - 9 + k, y - 1 - (Sanat.hash(k, 1, 5) > 0.5 ? 1 : 0), 1, 1);
      } else if (tip === 'mum') {
        g.fillStyle = PAL.kemik[0]; g.fillRect(x - 1, y - 5, 2, 5); g.fillStyle = t % 9 < 5 ? PAL.kehribar[4] : PAL.kehribar[3]; g.fillRect(x - 1 + (t % 13 < 6 ? 0 : 1), y - 7, 1, 2);
      } else if (tip === 'sofra') {                  // Tarikat sofrası: uzun masa, dilimlenmiş ekmek, on iki tabak
        g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 40, y - 12, 96, 3); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 40, y - 12, 96, 1);
        g.fillStyle = PAL.kabuk[1]; for (const k of [-38, 0, 52]) g.fillRect(x + k, y - 9, 2, 9);
        g.fillStyle = PAL.kemik[0]; for (let k = 0; k < 12; k++) g.fillRect(x - 36 + k * 8, y - 13, 5, 1);
        g.fillStyle = PAL.kehribar[2]; for (let k = 0; k < 4; k++) g.fillRect(x - 20 + k * 18, y - 15, 4, 2);
      } else if (tip === 'kulube') {                 // fener kulübesi: dallara çakılmış tahta kulübe, kapısı dışarıdan çivili
        const w = 12 * TS, h = 5 * TS, x0 = x - TS;
        g.fillStyle = PAL.kabuk[1]; g.fillRect(x0, y - h, w, h);
        for (let k = 0; k < w; k += 6) { g.fillStyle = k % 12 ? PAL.kabuk[2] : PAL.kabuk[1]; g.fillRect(x0 + k, y - h, 1, h); }
        g.fillStyle = PAL.kabuk[3]; for (let k = 0; k < w + 12; k++) g.fillRect(x0 - 6 + k, y - h - 1 - Math.round(Math.min(k, w + 12 - k) * 0.25), 1, 2);
        g.fillStyle = PAL.gece[0]; g.fillRect(x0 + w - 44, y - 34, 14, 34); g.fillStyle = PAL.kabuk[3]; g.fillRect(x0 + w - 46, y - 26, 18, 2); g.fillRect(x0 + w - 46, y - 14, 18, 2);
        g.fillStyle = PAL.gece[1]; g.fillRect(x0 + 18, y - 52, 12, 10); g.fillStyle = PAL.sis[1]; g.fillRect(x0 + 19, y - 51, 1, 1);
      }
    }
  },
  dinamikCiz(g, R, rx, ry) {
    const t = this.t, d = this.d;
    if (typeof MagaraMekanik === 'object') MagaraMekanik.dinamikCiz(this, g, R, rx, ry);
    if (typeof Fener === 'object') Fener.dinamikCiz(this, g, R, rx, ry);
    // kapak, fenerle görünen platformlar
    for (let ty = 0; ty < R.h; ty++) for (let tx = 0; tx < R.w; tx++) {
      const c = R.grid[ty][tx]; if (c !== 'D' && c !== 'G' && c !== 'V' && c !== 'T' && c !== 'R') continue;
      const x = rx + tx * TS, y = ry + ty * TS;
      if (x < -TS || y < -TS || x > VW || y > VH) continue;
      if (c === 'R') { if (typeof Dilim === 'object') Dilim.karoCiz(this, g, c, R, tx, ty, x, y); continue; }
      if (c === 'T' && R.fener) { FenerKimlik.kapiCiz(g, x, y, ty, this.kapiAcik(R.id + '_T')); continue; }          // Deniz Kapısı: demir parmaklık
      if (c === 'T') {                               // grup kapısı: boydan boya mumlar ve kumaş; açılınca devrik mumlar
        const acik = this.kapiAcik(R.id + '_T');
        if (!acik) { g.fillStyle = PAL.kabuk[2]; g.fillRect(x + 2, y, 3, TS); g.fillStyle = PAL.tas[1]; g.fillRect(x + 6, y, 6, TS); g.fillStyle = PAL.kemik[0]; g.fillRect(x + 7, y + 2, 1, TS - 4);
          if (ty % 2 === 0) { g.fillStyle = PAL.kemik[0]; g.fillRect(x + 12, y + 6, 2, 9); g.fillStyle = (t + ty * 3) % 9 < 5 ? PAL.kehribar[4] : PAL.kehribar[3]; g.fillRect(x + 12, y + 4, 1, 2); } }
        else if (R.grid[ty + 1] && R.grid[ty + 1][tx] !== 'T') { g.fillStyle = PAL.kemik[0]; g.fillRect(x + 1, y + 13, 7, 2); g.fillRect(x + 9, y + 14, 6, 2); }
        continue;
      }
      if (c === 'V') {                               // kalın sarmaşık: yalnız balta ya da Kor efsunu keser
        if (this.kapiAcik(R.id + '_V')) continue;
        for (let i = 0; i < 6; i++) { const sx = x + 1 + i * 2.6, dal = Math.round(Math.sin((ty * 3 + i) * 1.7) * 1.5); g.fillStyle = i % 2 ? PAL.yaprak[2] : PAL.kabuk[2]; g.fillRect(Math.round(sx) + dal, y, 2, TS); }
        for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? PAL.yaprak[3] : PAL.yaprak[4]; g.fillRect(x + ((k * 7 + ty * 5) % 14), y + ((k * 5) % 15), 2, 1); }
        continue;
      }
      if (c === 'D') {
        if (this.kapiAcik(R.id + '_D')) { g.fillStyle = PAL.kabuk[2]; if (tx % 4 === 0) g.fillRect(x + 1, y, 3, 12); continue; }
        g.fillStyle = PAL.kabuk[2]; g.fillRect(x, y, TS, 6); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y, TS, 1);
        g.fillStyle = PAL.gece[0]; g.fillRect(x + (tx % 2 ? 0 : 15), y, 1, 6); g.fillRect(x, y + 6, TS, 1);
        g.fillStyle = PAL.tas[0]; g.fillRect(x + 4, y + 2, 8, 2);
      } else if (this.fenerYanik) {
        const titre = (t + tx * 5) % 30 < 2;
        for (let i = 0; i < TS; i++) for (let k = 0; k < 4; k++) if ((BAYER4[k][(x + i) & 3] / 16) < (k === 0 ? 0.9 : 0.45)) { g.fillStyle = k === 0 ? (titre ? PAL.kemik[0] : PAL.sis[4]) : PAL.sis[3]; g.fillRect(x + i, y + k, 1, 1); }
      }
    }
    // Eşref'in geçici platformları: tahta + pirinç perçin; sönerken titrer
    for (const [k, v] of this.gecici) {
      const [gx, gy] = k.split(',').map(Number); if (!R.icerir(gx, gy) || (v < 50 && (t >> 2) % 2)) continue;
      const x = rx + (gx - R.x) * TS, y = ry + (gy - R.y) * TS;
      g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y, TS, 4); g.fillStyle = PAL.kabuk[4]; g.fillRect(x, y, TS, 1); g.fillStyle = PAL.gece[0]; g.fillRect(x, y + 4, TS, 1);
      g.fillStyle = PAL.kehribar[2]; g.fillRect(x + 3, y + 2, 1, 1); g.fillRect(x + 12, y + 2, 1, 1);
    }
    // nesneler
    for (const n of R.nesneler) {
      const x = rx + n.x, y = ry + n.y;
      if (x < -30 || x > VW + 30 || y < -60 || y > VH + 40) continue;
      if (typeof Dilim === 'object' && Dilim.nesneCiz(this, g, n, x, y, R)) continue;
      if (n.tip === 'S') {
        g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 1, y - 30, 2, 30); g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 1, y - 30, 1, 30);
        g.fillStyle = PAL.tas[0]; g.fillRect(x - 3, y - 36, 7, 1); g.fillRect(x - 3, y - 36, 1, 7); g.fillRect(x + 3, y - 36, 1, 7); g.fillRect(x - 3, y - 30, 7, 1);
        g.fillStyle = t % 11 < 6 ? PAL.kehribar[4] : PAL.kehribar[3]; g.fillRect(x - 1, y - 34, 3, 3);
      } else if (n.tip === 'F' && !d.esya.fener) {
        this.fenerCizBos(g, x, y - 6 + Math.round(Math.sin(t / 30)));
      } else if (n.tip === 'L') {
        const acik = this.kapiAcik(R.id + '_D');
        g.fillStyle = PAL.tas[0]; g.fillRect(x - 3, y - 3, 7, 3);
        g.fillStyle = PAL.tas[1]; for (let k = 0; k < 9; k++) g.fillRect(x + (acik ? k * 0.7 : -k * 0.3) | 0, y - 3 - (acik ? k * 0.4 : k) | 0, 1, 1);
      } else if (n.tip === 'M') {
        if (this.kapiAcik(R.id + '_C')) continue;
        g.fillStyle = PAL.tas[0]; g.fillRect(x - 4, y - 4, 9, 4); g.fillRect(x - 2, y - 7, 5, 3); g.fillStyle = PAL.tas[1]; g.fillRect(x - 1, y - 9, 3, 2);
        g.fillStyle = PAL.kemik[0]; g.fillRect(x - 3, y - 3, 7, 1);                   // Mete'nin işareti: kemik rengi bant (telsizle çağrı noktası)
        if ((t >> 5) % 3 === 0) { g.fillStyle = PAL.sis[3]; g.fillRect(x + 4, y - 11, 1, 1); g.fillRect(x + 6, y - 13, 1, 1); }
      } else if (n.tip === 'H') {
        g.fillStyle = PAL.kabuk[3]; g.fillRect(x - 2, y - 9, 5, 1); g.fillRect(x - 2, y - 5, 5, 1); g.fillRect(x - 3, y - 8, 1, 3); g.fillRect(x + 3, y - 8, 1, 3);
        g.fillStyle = PAL.tas[1]; g.fillRect(x - 1, y - 9, 3, 1);
      } else if (n.tip === 'A') {
        if (!this.fenerYanik) continue;
        const p = this.p, o = this.aktif, dx = (R.x * TS + n.x) - (o.x * TS + p.x), uz = Math.abs(dx);
        if (uz > 120) continue;
        g.globalAlpha = Math.max(0, Math.min(0.85, (120 - uz) / 70)) * (0.8 + Math.sin(t / 20) * 0.2);
        g.drawImage(Sanat.hayalet(), Math.round(x - 8), Math.round(y - 36)); g.globalAlpha = 1;
      } else if (n.tip === 'E') {
        const E = this.esyaTanim(R, n); if (d.state.alinan[E.id]) continue;
        const yy = y - 8 + Math.round(Math.sin(t / 25) * 1.5);
        g.fillStyle = PAL.gece[0]; g.fillRect(x - 5, yy - 5, 11, 9); g.fillStyle = PAL.kabuk[2]; g.fillRect(x - 4, yy - 4, 9, 7); g.fillStyle = PAL.kehribar[(t >> 3) % 2 ? 3 : 2]; g.fillRect(x - 1, yy - 2, 3, 3);
      } else if (n.tip === 'B') {                     // ateş başında bırakılmış telsiz
        if (d.state.gorulen.eftu_kuzey || this.kisa) continue;
        g.fillStyle = PAL.gece[0]; g.fillRect(x - 4, y - 7, 8, 7); g.fillStyle = PAL.tas[0]; g.fillRect(x - 3, y - 6, 6, 5); g.fillStyle = (t >> 3) % 2 ? PAL.kehribar[3] : PAL.kehribar[1]; g.fillRect(x + 1, y - 5, 1, 1); g.fillStyle = PAL.tas[1]; g.fillRect(x - 2, y - 11, 1, 4);
      } else if (n.tip === 'X') {
        if (!this.kisa) continue;
        g.fillStyle = PAL.kehribar[(t >> 4) % 2 ? 3 : 2]; g.fillRect(x - 1, y - 14, 3, 3); g.fillStyle = PAL.kabuk[3]; g.fillRect(x, y - 11, 1, 11);
      } else if (n.tip === 'Y') {                     // efsun sunağı: taş, üstünde grubun işareti
        g.fillStyle = PAL.tas[0]; g.fillRect(x - 5, y - 10, 11, 10); g.fillStyle = PAL.tas[1]; g.fillRect(x - 5, y - 10, 11, 1);
        const E = EFSUN[R.efsun]; if (E) { g.fillStyle = d.efsun === R.efsun ? PAL.tas[1] : (t >> 4) % 2 ? E.renk : PAL.kehribar[2]; g.fillRect(x - 1, y - 8, 3, 5); g.fillRect(x - 2, y - 6, 5, 1); }
      } else if (n.tip >= '1' && n.tip <= '9') {
        if ((t + n.tx * 7) % 90 < 50) { g.fillStyle = PAL.kemik[0]; g.fillRect(x, y - 4 - ((t >> 4) % 2), 1, 1); }
      }
    }
  },
  fenerCizBos(g, x, y) {
    g.fillStyle = PAL.tas[0]; g.fillRect(x - 3, y - 7, 7, 1); g.fillRect(x - 3, y - 7, 1, 8); g.fillRect(x + 3, y - 7, 1, 8); g.fillRect(x - 3, y, 7, 1);
    g.fillStyle = PAL.kehribar[this.t % 20 < 10 ? 2 : 1]; g.fillRect(x - 1, y - 4, 3, 3); g.fillStyle = PAL.tas[1]; g.fillRect(x - 1, y - 9, 3, 2);
  },
  isiklar(kx, ky) {
    const L = [], p = this.p, o = this.aktif, px = o.x * TS + p.x + p.w / 2 - kx, py = o.y * TS + p.y + 12 - ky;
    L.push({ x: px, y: py, r: o.magara ? MAGARA_AYAR.isik : o.ic ? 64 : 46, g: o.magara ? 0.75 : o.ic ? 0.7 : 0.55, renk: PAL.sis[4], sic: 0.04, acik: 0.9 });                          // gözün alıştığı yakın çevre
    if (this.fenerYanik) { const z = this.d.yag < 15 ? 0.75 + Math.sin(this.t / 5) * 0.08 + Math.random() * 0.1 : 1; L.push({ x: px + p.face * 8, y: py + 4, r: (o.magara ? 134 : 116) * z, g: 1, sic: 0.03, acik: 0.97 }); }   // fener ışığında renkler gerçek; yağ azalınca titrer ama kör etmez
    else if (this.d.esya.fener) L.push({ x: px + p.face * 8, y: py + 4, r: 14, g: 0.5, sic: 0.1 });
    for (const R of Object.values(this.odalar)) {
      const rx = R.x * TS - kx, ry = R.y * TS - ky;
      if (rx > VW + 120 || ry > VH + 120 || rx + R.w * TS < -120 || ry + R.h * TS < -120) continue;
      for (const n of R.nesneler) {
        const x = rx + n.x, y = ry + n.y;
        if (n.tip === 'S') L.push({ x, y: y - 33, r: 96 + Math.sin(this.t / 9) * 2, g: 1, sic: 0.26 });
        else if (n.tip === 'F' && !this.d.esya.fener) L.push({ x, y: y - 9, r: 34, g: 0.8 });
        else if (n.tip === 'E' && !this.d.state.alinan[this.esyaTanim(R, n).id]) L.push({ x, y: y - 8, r: 24, g: 0.6 });
        else if (n.tip === 'Y') L.push({ x, y: y - 8, r: 30, g: 0.6, renk: PAL.sis[4], sic: 0.06 });
      }
      for (const [tip, tx, ty] of R.dekor) {
        const x = rx + tx * TS, y = ry + (ty + 1) * TS;
        if (tip === 'mantar') L.push({ x, y: y - 4, r: 38, g: 0.7, renk: PAL.sis[4], sic: 0.1 });
        else if (tip === 'mum') L.push({ x, y: y - 7, r: 44 + (this.t % 13 < 6 ? 2 : 0), g: 0.85, sic: 0.16 });
      }
      if (typeof Dilim === 'object') Dilim.isiklar(this, L, R, rx, ry);
      if (typeof Magara === 'object') Magara.isiklar(this, L, R, rx, ry);
      if (typeof Fener === 'object') Fener.isiklar(this, L, R, rx, ry);
    }
    for (const l of this.gecIsik) L.push({ x: l.gx - kx, y: l.gy - ky, r: l.r * Math.min(1, l.t / 30), g: 0.8, sic: 0.22 });
    if (p.kapma && KAPMA[p.kapma.tur] && KAPMA[p.kapma.tur].isik) L.push({ x: px + p.face * 6, y: py - 2, r: 70, g: 0.9, sic: 0.24 });      // meşale
    if (this._isaretIsik) { const { I, ox, oy } = this._isaretIsik; for (const [x, y] of I.isik) L.push({ x: ox + x, y: oy + y, r: 9, g: 0.5, sic: 0.2 }); }
    return L;
  },
  /* arayüz (640x360 koordinat, keskin yazı) */
  drawUI(c) {
    const d = this.d, o = this.aktif;
    this.hudCiz(c);
    if (typeof Fener === 'object') Fener.hud(c, this);
    Telsiz.draw(c, this);
    if (d.adlar.length) text(c, `Unutulanlar Defteri: ${d.adlar.length}`, 624, 60, 12, PAL.sis[4], 'right');
    if (this.afis && this.afis.t > 0) {
      const a = Math.min(1, this.afis.t / 30, (150 - this.afis.t) / 20);
      c.globalAlpha = Math.max(0, a);
      text(c, (this.afis.ust || this.bolgeAdi(o)).toLocaleUpperCase('tr'), 320, 64, 13, PAL.kehribar[3], 'center', 700);
      text(c, this.afis.ad, 320, 92, 26, PAL.kemik[0], 'center', 700);
      c.fillStyle = PAL.kehribar[1]; c.fillRect(250, 100, 140, 1);
      if (this.afis.alt) text(c, this.afis.alt, 320, 118, 13, PAL.kehribar[4], 'center', 700);
      c.globalAlpha = 1;
    }
    if (this.yakinNesne && !this.yazi) {
      const p = this.p, sx = (o.x * TS + p.x + p.w / 2 - this.kgx) * 2, sy = (o.y * TS + p.y - this.kgy) * 2 - 18;
      text(c, '↑ ' + this.yakinNesne.ist, sx, sy, 14, PAL.kemik[0], 'center', 700);
    }
    if (this.ipucuT > 0 && !this.yazi) {
      c.globalAlpha = Math.min(1, this.ipucuT / 60);
      c.fillStyle = 'rgba(7,8,12,0.6)'; c.fillRect(60, 322, 520, 34);
      text(c, '← → yürü · Z zıpla (havada tekrar: çift, basılı: süzül) · X vur (basılı: şarj)', 320, 336, 11, PAL.sis[4], 'center');
      text(c, 'C kaç · A/S araçlar · Q efsun · ↑ etkileşim · Tab harita · Esc menü', 320, 351, 11, PAL.sis[4], 'center');
      c.globalAlpha = 1;
    }
    if (this.yazi) this.yaziCiz(c);
    else Secenek.draw(c);
    if (this.aracMenu) this.aracMenuCiz(c);
    if (this.harita) this.haritaCiz(c);
    if (Defter.acik) Defter.draw(c);
    if (this.durdu) {
      c.fillStyle = 'rgba(7,8,12,0.78)'; c.fillRect(0, 0, 640, 360);
      text(c, 'Durduruldu', 320, 74, 28, PAL.kehribar[3], 'center', 700);
      if (this.tuslar) { this.tuslarCiz(c); return; }
      this.DURDUR.forEach((l, i) => {
        const on = i === this.dsec, y = 96 + i * 30;
        if (on) { c.fillStyle = 'rgba(138,74,28,0.55)'; c.fillRect(180, y, 280, 28); c.fillStyle = PAL.kehribar[2]; c.fillRect(180, y, 2, 28); }
        text(c, l, 320, y + 20, 17, on ? PAL.kehribar[4] : PAL.kemik[0], 'center', 700);
      });
    }
  },
  DURDUR: ['Devam et', 'Haritayı aç', 'Defter', 'Tuşlar', 'Kahraman denemesi', 'Kahraman dene (prototip)', 'Hikâye masası (prototip)', 'Prototipi baştan başlat', 'Ana menüye dön'],
  /* kahraman denemeleri (HİS TURU 1): her kahramanın kısa bölümü; hikâyeye yazılmaz, istendiği kadar tekrarlanır */
  DENEMELER: [['eftu_kuzey', 'Eftu · Kuzey Yolu (suikast, kritik, Gölge Adımı)'], ['mete_deneme', 'Mete · Değirmen Yolu (balyoz, şok dalgası, hücum, çakılma)'], ['esref_deneme', 'Eşref · Saray Deposu (cıvata, delici, kapan, platform)']],
  denemeMenu() {
    if (this.kisa) { this.soyle([['not', 'Önce bu bölümü bitir (sondaki telsiz).']]); return; }
    Secenek.ac({ soru: ['not', 'Kahraman denemesi: bölüm bitince Göko\'ya dönersin. Hikâyeye yazılmaz.'], secenekler: [
      ...this.DENEMELER.map(([id, ad]) => ({ metin: ad, fn: () => this.kisaBasla(id, true) })), { metin: 'Vazgeç.' }] });
  },
  /* prototip: hareket setlerini denemek için lideri yerinde değiştir (kısa bölümlerin kahramanları) */
  kahramanDene() {
    const S = ['goko', 'eftu', 'mete', 'esref'], p = this.p, kim = S[(S.indexOf(p.kim) + 1) % 4];
    const yeni = new Lider(p.x, p.y, kim); yeni.safe = p.safe; yeni.face = p.face; this.p = yeni; Savas.sifirla();
    this.soyle([['not', `Deneme: *${this.AD[kim]}* (${{ goko: 'çift zıplama, süzülme, Pervane Palası', eftu: 'uzun dokunulmaz atılma, hançer, 2 can', mete: 'havada C: yere çakılma, balyoz, 4 can', esref: 'C: geçici platform, arbalet' }[kim]}). Duraklatma menüsünden yeniden değiştirilir.`]]);
  },
  TUSLAR: [['← →', 'yürü'], ['Z', 'zıpla · havada tekrar: çift zıplama · basılı: süzül'], ['X', 'vur (üçlü kesik) · ↑+X yukarı · havada ↓+X pike · basılı: şarjlı yarma'],
    ['C / Shift', 'kaç (dokunulmaz; içinde X: atılma kesiği; son anda: kıl payı)'], ['V', 'karşıla (vuruş değerken bas; ıskalarsan açıksın)'], ['A', '1. araç (fener: bas yanar, bas söner)'], ['S', '2. araç'], ['Q', 'efsun'],
    ['↓ basılı', 'merhem sür (dururken; fenerde dolar)'], ['↑', 'incele · konuş · tutunurken tırman'], ['↓ + Z', 'tek yönlü daldan in'], ['Tab', 'harita'], ['Esc / P', 'menü (durdur)']],
  /* kahramanların farkı (kısa bölümler): Tuşlar ekranında ve deneme bölümünün başında */
  TARZ: {
    eftu: 'Eftu: X hançer (arkadan ya da sersemişe kritik; fark edilmeden arkadan: suikast) · C Gölge Adımı (görünmez atılma)',
    mete: 'Mete: X balyoz (kalkan söker, şok dalgası; sallarken sendelemez) · C hücum · havada C yere çakılma',
    esref: 'Eşref: X cıvata · X basılı: delici (kalkan söker) · C kapan · ↑+C ya da havada C: platform',
  },
  tuslarCiz(c) {
    c.fillStyle = 'rgba(7,8,12,0.94)'; c.fillRect(0, 0, 640, 360);
    text(c, 'Tuşlar', 320, 40, 22, PAL.kehribar[3], 'center', 700);
    this.TUSLAR.forEach(([k, a], i) => { const y = 66 + i * 20; text(c, k, 190, y, 14, PAL.kehribar[4], 'right', 700); text(c, a, 206, y, 13, PAL.kemik[0], 'left'); });
    const kim = this.p && this.p.kim !== 'goko' ? this.p.kim : null;
    text(c, kim ? this.TARZ[kim] : 'Alternatif: J vur · K zıpla · L kaç · H karşıla · U/I araçlar · O efsun', 320, 340, kim ? 11 : 12, kim ? PAL.kehribar[4] : PAL.sis[4], 'center');
    text(c, 'Bitir: sersemlemiş sisliye X · Bağışla: fener ışığını üstünde tut · teslim olan muhafız: ↑ bırak', 320, 354, 11, PAL.sis[3], 'center');
  },
  /* can (küçük kehribar fenerler), yağ, araç yuvaları, efsun, kapma silahı, Bitir/Bağışla istemi */
  hudCiz(c) {
    const d = this.d, p = this.p;
    c.fillStyle = 'rgba(7,8,12,0.72)'; c.fillRect(12, 12, 150, (d.esya.fener ? 58 : 44) + (this.kisa ? 14 : 0));     // akçe satırı da kutunun içinde
    for (let i = 0; i < p.canMax; i++) {
      const x = 20 + i * 14, y = 17, dolu = i < p.can;
      c.fillStyle = PAL.tas[0]; c.fillRect(x, y, 8, 2); c.fillRect(x, y + 12, 8, 2); c.fillRect(x, y + 2, 1, 10); c.fillRect(x + 7, y + 2, 1, 10);
      c.fillStyle = dolu ? (p.can === 1 && (this.t >> 4) % 2 ? PAL.tehlike[2] : PAL.kehribar[3]) : PAL.gece[2]; c.fillRect(x + 2, y + 3, 4, 8);
      if (dolu) { c.fillStyle = PAL.kehribar[4]; c.fillRect(x + 3, y + 4, 1, 3); }
    }
    { const h = Anlati.h, y = d.esya.fener ? 64 : 50; this.hudAlt = y + (this.kisa ? 22 : 10); text(c, (this.kisa ? '' : `akçe ${h.akce} · `) + `merhem ${this.merhem}` + (h.yagSise && !this.kisa ? ` · yağ şişesi ${h.yagSise}` : ''), 20, y, 11, PAL.sis[4], 'left');
      if (p.merhemT > 0) { c.fillStyle = PAL.gece[2]; c.fillRect(20, y + 4, 60, 3); c.fillStyle = PAL.yaprak[4]; c.fillRect(20, y + 4, Math.round(60 * p.merhemT / HIS_AYAR.iyilesme.merhemSure), 3); }
      if (this.kisa) { const H = p.H, hazir = p.kim === 'eftu' ? p.golgeBekle <= 0 : p.kim === 'esref' ? p.kapanBekle <= 0 : p.kacBekle <= 0;
        text(c, { eftu: 'C Gölge Adımı', mete: 'C hücum · havada çakıl', esref: 'C kapan · ↑+C platform' }[p.kim] + (hazir ? '' : ' · bekle'), 20, y + 14, 10, hazir ? PAL.kehribar[3] : PAL.sis[3], 'left'); } }
    if (d.esya.fener) { c.fillStyle = PAL.gece[2]; c.fillRect(20, 38, 134, 5); c.fillStyle = d.yag < 20 ? PAL.tehlike[2] : this.fenerYanik ? PAL.kehribar[3] : PAL.kehribar[2]; c.fillRect(20, 38, Math.round(134 * d.yag / YAG_MAX), 5); }
    // araç yuvaları: sağ üst
    const kutu = (x, harf, ad, alt, dolum) => {
      c.fillStyle = 'rgba(7,8,12,0.72)'; c.fillRect(x, 12, 74, 30); c.fillStyle = ad ? PAL.kehribar[1] : PAL.gece[2]; c.fillRect(x, 12, 74, 1);
      text(c, harf, x + 8, 32, 14, PAL.kehribar[3], 'left', 700);
      text(c, ad || '—', x + 24, 26, 11, ad ? PAL.kemik[0] : PAL.sis[2], 'left', 700);
      if (alt) text(c, alt, x + 24, 38, 10, PAL.sis[4], 'left');
      if (dolum) { c.fillStyle = PAL.kehribar[2]; c.fillRect(x + 24, 40, Math.round(46 * dolum), 1); }
    };
    const Y = d.yuvalar || [null, null], alt = a => a === 'kuburluk' ? `mermi ${d.barut}` + (Savas.dolum ? ' · dolum' : '') : a === 'testi' ? `${d.testi} testi` : a === 'zincir' && Savas.bekleme.zincir ? 'bekle' : a === 'duduk' && Savas.bekleme.duduk ? 'bekle' : a === 'fener' ? (this.fenerAcik ? 'yanıyor' : 'bas: yak') : '';
    const dol = a => a === 'kuburluk' && Savas.dolum ? 1 - Savas.dolum / ARAC.kuburluk.dolum : 0;
    let sx = 480;
    if (d.efsun) { const E = EFSUN[d.efsun]; kutu(sx - 80, 'Q', E.kisa, Efsun.bekleme ? 'bekle' : 'hazır', Efsun.bekleme ? 1 - Efsun.bekleme / E.bekleme : 0); }
    for (let i = 0; i < 2; i++) { const a = Y[i]; if (!a && !ARAC_SIRA.some(x => d.esya[x])) continue; kutu(sx + i * 80 - (d.efsun ? 0 : 0), i ? 'S' : 'A', a ? ARAC[a].kisa : null, a ? alt(a) : '', a ? dol(a) : 0); }
    if (p.kapma) text(c, `${(KAPMA[p.kapma.tur] || KAPMA.balta).ad}: ${p.kapma.kalan}`, 170, 30, 12, PAL.kemik[0], 'left', 700);
    else if (p.kim === 'goko' && d.silahlar && (d.silahlar.length > 1 || d.silah !== 'pala')) {     // ana silah (birden çok varsa)
      const W = SILAH[d.silah] || SILAH.pala, cat = d.catal && d.catal[d.silah];
      text(c, W.ad + (cat ? ' · ' + W.catal[cat].ad : ''), 170, 26, 11, PAL.kemik[0], 'left', 700);
      if (d.silah === 'cifte') { for (let i = 0; i < SILAH.cifte.fisek; i++) { c.fillStyle = i < Savas.cifteFisek ? PAL.kehribar[3] : PAL.gece[2]; c.fillRect(172 + i * 7, 32, 4, 7); }
        if (Savas.cifteDolum) text(c, 'dolum', 188, 39, 10, PAL.sis[4], 'left'); } }
    // Bitir / Bağışla
    const M = this.merhametIstem;
    if (M && !this.yazi) {
      const m = M.merkez(), sx2 = (m.gx - this.kgx) * 2, sy2 = (m.gy - this.kgy) * 2 - 56;
      const isik = M.durum === 'sersem' && !this.fenerYanik && typeof Dilim === 'object' && Dilim.kayitIsigi(this, M);
      const s1 = M.durum === 'teslim' ? 'X Bitir · ↑ bırak' : isik ? 'X Bitir · ↑ basılı: Bağışla (fenerin ışığında)' : this.d.esya.fener ? 'X Bitir · fenerin ışığında tut: Bağışla' : 'X Bitir · ya da bırak, toparlanır';
      text(c, s1, sx2, sy2, 13, PAL.kemik[0], 'center', 700);
      if (Savas.bagislaT > 0 && Savas.bagislaHedef === M) { c.fillStyle = PAL.gece[2]; c.fillRect(sx2 - 40, sy2 + 6, 80, 4); c.fillStyle = PAL.kehribar[3]; c.fillRect(sx2 - 40, sy2 + 6, Math.round(80 * Savas.bagislaT / 90), 4); }
    }
  },
  aracMenuCiz(c) {
    const d = this.d, L = this.fenerSatirlar(), M = this.aracMenu, h = 26, y0 = Math.max(40, 120 - L.length * 8);
    c.fillStyle = 'rgba(7,8,12,0.9)'; c.fillRect(140, y0 - 30, 360, 74 + L.length * h);
    text(c, 'Kayıt feneri · silah ve araçlar', 320, y0 - 6, 16, PAL.kehribar[3], 'center', 700);
    L.forEach(([tur, a], i) => { const y = y0 + 24 + i * h, on = i === M.sec;
      if (on) { c.fillStyle = 'rgba(138,74,28,0.45)'; c.fillRect(156, y - 16, 328, 22); }
      if (tur === 'silah') { const W = SILAH[a], cat = d.catal[a];
        text(c, W.ad + (cat ? ' · ' + W.catal[cat].ad : ''), 170, y, 14, on ? PAL.kehribar[4] : PAL.kemik[0], 'left', 700);
        text(c, d.silah === a ? 'elinde' : d.catalHak[a] ? 'V: yükselt' : '', 470, y, 12, d.catalHak[a] ? PAL.kehribar[3] : PAL.sis[4], 'right');
        if (on) text(c, 'Öne çıktığı yer: ' + W.ustun, 320, y0 + 34 + L.length * h, 10, PAL.sis[4], 'center'); }
      else { const j = d.yuvalar.indexOf(a); text(c, ARAC[a].ad, 170, y, 14, on ? PAL.kehribar[4] : PAL.kemik[0], 'left', 700); text(c, j < 0 ? '' : j ? 'S yuvası' : 'A yuvası', 470, y, 12, PAL.sis[4], 'right'); } });
    text(c, '↑ ↓ seç · X: silahı al · V: yükselt · A/S: araç yuvası · Enter kapat', 320, y0 + 18 + L.length * h + 30, 11, PAL.sis[3], 'center');
  },
  yaziCiz(c) {
    const y = this.yazi, K = ORMAN.konusmaci[y.kim] || ['', PAL.kemik[0]];
    c.fillStyle = 'rgba(7,8,12,0.9)'; c.fillRect(40, 262, 560, 84);
    c.fillStyle = PAL.kehribar[1]; c.fillRect(40, 262, 560, 1); c.fillRect(40, 345, 560, 1);
    c.fillStyle = PAL.kehribar[2]; c.fillRect(40, 262, 6, 1); c.fillRect(594, 262, 6, 1);
    let tx = 58;
    if (K[0]) { text(c, K[0], 58, 284, 15, K[1], 'left', 700); }
    const F = UI.fit(y.metin, 520, 3, 15, 12, y.kim === 'not' ? PAL.kemik[0] : '#e8e2d0'), lh = Math.round(F.size * 1.4);
    UI.draw(c, F.lines, tx, K[0] ? 306 : 290, F.size, lh, Math.floor(y.gos));
    if (y.gos >= y.metin.length && (this.t >> 4) % 2) text(c, '▼', 586, 340, 12, PAL.kehribar[3], 'right');
  },
  haritaCiz(c) {
    const R = Object.values(this.odalar).filter(r => !r.gizli), d = this.d;
    const x0 = Math.min(...R.map(r => r.x)), y0 = Math.min(...R.map(r => r.y)), x1 = Math.max(...R.map(r => r.x + r.w)), y1 = Math.max(...R.map(r => r.y + r.h));
    const s = Math.min(560 / (x1 - x0), 250 / (y1 - y0)), ox = 320 - (x1 - x0) * s / 2, oy = 70;
    c.fillStyle = 'rgba(7,8,12,0.94)'; c.fillRect(0, 0, 640, 360);
    text(c, 'Harita · ' + this.bolgeAdi(this.aktif), 320, 40, 22, PAL.kehribar[3], 'center', 700);
    const X = gx => ox + (gx - x0) * s, Y = gy => oy + (gy - y0) * s;
    for (const r of R) {
      if (!d.rooms[r.id]) { if (d.haritaParca && d.haritaParca[r.bolgeAdi ? 'magara' : r.koy ? 'koy' : 'orman']) { c.globalAlpha = 0.35; c.strokeStyle = PAL.sis[3]; c.lineWidth = 1; c.setLineDash([3, 3]); c.strokeRect(X(r.x) + 0.5, Y(r.y) + 0.5, r.w * s - 1, r.h * s - 1); c.setLineDash([]); c.globalAlpha = 1; } continue; }
      const on = r === this.aktif;
      c.fillStyle = on ? 'rgba(138,74,28,0.35)' : 'rgba(43,61,69,0.35)'; c.fillRect(X(r.x), Y(r.y), r.w * s, r.h * s);
      c.strokeStyle = PAL.kemik[0]; c.lineWidth = 1.5; c.globalAlpha = 0.85; c.strokeRect(X(r.x) + 0.5, Y(r.y) + 0.5, r.w * s - 1, r.h * s - 1);
      c.globalAlpha = 0.35; c.strokeRect(X(r.x) + 1.5, Y(r.y) - 0.5, r.w * s - 2, r.h * s); c.globalAlpha = 1;
      for (const n of r.nesneler) {
        const nx = X(r.x) + n.x / TS * s, ny = Y(r.y) + n.y / TS * s - 4;
        if (n.tip === 'S') { c.fillStyle = PAL.kehribar[3]; c.fillRect(nx - 2, ny - 3, 4, 5); }
        else if (n.tip === 'M' && !this.kapiAcik(r.id + '_C')) { c.fillStyle = PAL.tehlike[2]; c.fillRect(nx + 8, ny - 6, 2, 10); }
        else if (n.tip === 'H') { c.strokeStyle = PAL.sis[4]; c.beginPath(); c.arc(nx, ny, 3, 0, 7); c.stroke(); }
        else if (n.tip === 'L' && !this.kapiAcik(r.id + '_D')) { c.fillStyle = PAL.kabuk[4]; c.fillRect(nx - 6, ny + 6, 12, 2); }
        else if (n.tip === 'O' && !d.state.sandik[n.sid]) { c.fillStyle = PAL.kehribar[2]; c.fillRect(nx - 2, ny - 1, 4, 3); }
      }
      if (r.ad && r.w * s > 70) text(c, r.ad, X(r.x) + r.w * s / 2, Y(r.y) + r.h * s / 2 + 4, 11, PAL.sis[4], 'center');
    }
    const p = this.p, o = this.aktif;
    if ((this.t >> 3) % 2) { c.fillStyle = PAL.kehribar[4]; c.fillRect(X(o.x + (p.x + 5) / TS) - 2, Y(o.y + (p.y + 15) / TS) - 2, 5, 5); }
    // açıklama: ekrana sığacak biçimde satırlara bölünür (en çok 600 px; sağlamlaştırma 1c)
    const A = wrap(c, HARITA_ACIKLAMA, 600, 12); this.haritaSatir = A;
    A.forEach((L, i) => text(c, L, 320, 352 - (A.length - i) * 15, 12, PAL.sis[3], 'center'));
    text(c, 'Tab / Esc: kapat', 320, 352, 12, PAL.sis[3], 'center');
  },

  /* ---------------- testler ve koşucu için ---------------- */
  testOdalari() { this.kur(); return Object.keys(this.odalar); },
  testBaslat(id, opt = {}) {
    this.kur();
    if (!Game.save.world || opt.sifirla) { Game.save.world = this.yeniDurum(); delete Game.save.hikaye; }
    this.baslat(false, !opt.dusman);
    const o = this.odalar[id], g = o.giris;
    this.yerlestir(o, g[0] * TS + 3, (g[1] + 1) * TS - 30);
    Sahne.sifirla(); Telsiz.sifirla(); if (o.id === ORMAN.baslangic) this.d.state.gorulen.acilis = true;
    this.odayaGir(o); this.yazi = null; this.kuyruk = []; this.solma = 0; this.afis.t = 0; this.ipucuT = 0;
    if (opt.fener) { this.d.esya.fener = true; }
    if (!opt.dusman) this.varliklar = this.varliklar.filter(v => !(v instanceof Dusman));
    return o;
  },
  testHarita() { for (const id in this.odalar) this.d.rooms[id] = true; this.harita = true; },
  /* testler için: sahneyi ve diyaloğu sonuna kadar oynat (en çok n kare) */
  testSahneBitir(n = 3000) { for (let i = 0; i < n && (Sahne.aktif || this.yazi || Sahne.aktorler.some(a => a.sil)); i++) { if (this.yazi) this.sonrakiYazi(); else this.adim(); } return !Sahne.aktif && !this.yazi; },
};

/* ---------------- kayıt yuvası seçimi (GDD > 11: 3 yuva) ---------------- */
const YuvaEkrani = {
  sec: 0,
  ac() { this.sec = Kayit.yuva - 1; Game.scene = 'yuva'; Game.t = 0; Sound.sfx('select'); },
  update() {
    if (Input.tap('up')) { this.sec = (this.sec + 2) % 3; Sound.sfx('select'); }
    if (Input.tap('down')) { this.sec = (this.sec + 1) % 3; Sound.sfx('select'); }
    if (Input.tap('back', 'pause')) { Sound.sfx('ok'); Game.toTitle(); return; }
    if (Input.tap('ok')) { Sound.sfx('ok'); const m = Game.save.muted; Game.save = Kayit.yuvaSec(this.sec + 1); Game.save.muted = m; Dunya.baslat(); }
  },
  draw(c) {
    c.fillStyle = PAL.gece[0]; c.fillRect(0, 0, 640, 360);
    text(c, 'Kayıt yuvası', 320, 70, 26, PAL.kehribar[3], 'center', 700);
    text(c, 'Her yuva ayrı bir yolculuk', 320, 96, 13, PAL.sis[3], 'center');
    for (let i = 0; i < 3; i++) {
      const o = Kayit.ozet(i + 1), on = i === this.sec, y = 122 + i * 62;
      c.fillStyle = on ? 'rgba(138,74,28,0.4)' : 'rgba(43,61,69,0.25)'; c.fillRect(150, y, 340, 52);
      c.fillStyle = on ? PAL.kehribar[2] : PAL.sis[1]; c.fillRect(150, y, 2, 52);
      text(c, (i + 1) + '. yuva' + (i + 1 === Kayit.yuva ? '  ·  son kullanılan' : ''), 166, y + 20, 15, on ? PAL.kehribar[4] : PAL.kemik[0], 'left', 700);
      const R = o.oda && Dunya.odalar[o.oda];
      const alt = o.bozuk ? 'okunamadı (açılırsa karantinaya alınır, silinmez)' : o.bos ? 'boş: yeni yolculuk' : !o.dunya ? 'yalnız eski oyun kaydı var' :
        `${R ? R.ad : 'başlangıç'} · ${o.odaSayisi} yer gezildi · ${o.adlar} ad${o.zaman ? ' · ' + o.zaman : ''}`;
      text(c, alt, 166, y + 40, 12, PAL.sis[4], 'left');
    }
    text(c, '↑ ↓ seç · Enter başla · Esc geri', 320, 340, 12, PAL.sis[3], 'center');
  },
};

/* ---------------- oyuna bağlama ---------------- */
Game.u_dunya = function () { Dunya.update(); };
/* dokunmatik: dünyada yeni eylem düğmeleri (Z zıpla, X vur, C kaç, A/S araçlar, Q efsun, ↑ etkileşim, ▼, harita); başka sahnelerde eski düğmeler.
   Yalnız teknik bağlama; düğme boyutu ve yerleşim his turunda (kullanıcı notlarıyla) ayarlanacak. */
Dunya.dokunmatikMod = function (scene) {
  const T = typeof document === 'object' && document.getElementById('touch'), m = scene === 'dunya' ? 'dunya' : 'eski';
  if (T && T.dataset.mod !== m) T.dataset.mod = m;
};
{ const gu = Game.update; Game.update = function () { gu.call(this); Dunya.dokunmatikMod(this.scene); }; }
Game.u_yuva = function () { Dunya.kur(); YuvaEkrani.update(); };
Game.d_yuva = function () { Dunya.kur(); YuvaEkrani.draw(ctx); };
Game.d_dunya = function () { Dunya.draw(); ctx.drawImage(buf, 0, 0, 640, 360); Dunya.drawUI(ctx); };
{
  /* ana menü (ROADMAP 4.1): yeni oyun önde; eski oyun (şakacı metinleri ve eski sahneleriyle) yalnız "Eski oyun (arşiv)" altında.
     Eski Play kodu eski testler için yerinde duruyor; yeni oyun ona hiç dokunmuyor (docs/ESKI_OYUN_EMEKLILIK.md). */
  const ti = Game.titleItems;
  Game.eskiMenu = false;
  Game.titleItems = function () {
    let it;
    if (this.eskiMenu) { it = ti.call(this); it.push({ label: 'Geri', go: () => { this.eskiMenu = false; this.menu = 0; Sound.sfx('ok'); } }); }
    else it = [
      { label: 'Yolculuk', dunya: true, go: () => YuvaEkrani.ac() },
      { label: 'Kontroller', go: () => { this.scene = 'kontrol'; this.t = 0; this.kontrolSayfa = 1; Sound.sfx('select'); } },
      { label: Sound.muted ? 'Ses: Kapalı' : 'Ses: Açık', go: () => this.toggleMute() },
      { label: 'Eski oyun (arşiv)', go: () => { this.eskiMenu = true; this.menu = 0; Sound.sfx('select'); } },
    ];
    if (this.menu >= it.length) this.menu = 0;
    return it;
  };
  /* yeni başlık: Fısıltı Ormanı'nın gecesi, kodla çizilmiş; eski menüde eski başlık */
  const dt = Game.d_title;
  Game.d_title = function () {
    if (this.eskiMenu) { dt.call(this); text(ctx, 'Eski oyun · arşiv (yeni yolculukla bağı yok)', 320, 18, 11, '#c9c2a8', 'center'); return; }
    const t = this.t, A = Sanat.arka(), g = bg;
    g.drawImage(A.gok, 0, 0);
    const kat = (img, k, y) => { const w = img.width, x = -(((t * k) % w) + w) % w; for (let xx = x; xx < VW; xx += w) g.drawImage(img, xx, y); };
    kat(A.uzak, 0.05, 58); g.drawImage(A.kayin, Math.round(VW / 2 - A.kayin.width / 2 + 60), -150); kat(A.orta, 0.12, 82);
    g.globalAlpha = 0.25; kat(A.sis2, 0.3, 96 + Math.sin(t / 200) * 4); kat(A.sis1, 0.45, 118); g.globalAlpha = 1;
    ctx.drawImage(buf, 0, 0, 640, 360);
    ctx.fillStyle = 'rgba(7,8,12,0.35)'; ctx.fillRect(0, 0, 640, 360);
    text(ctx, 'Yıldız Taşı', 320, 120, 52, PAL.kehribar[3], 'center', 700);
    text(ctx, 'Vadi otuz yıldır bir şeyi unutuyor.', 320, 152, 15, PAL.sis[4], 'center');
    this.titleItems().forEach((it, i) => {
      const on = i === this.menu, y = 196 + i * 38;
      if (on) { ctx.fillStyle = 'rgba(138,74,28,0.55)'; ctx.fillRect(220, y, 200, 34); ctx.fillStyle = PAL.kehribar[2]; ctx.fillRect(220, y, 2, 34); }
      text(ctx, it.label, 320, y + 23, 18, on ? PAL.kehribar[4] : PAL.kemik[0], 'center', 700);
    });
  };
  // Kontroller ekranı: ← → ile ikinci sayfa (Fısıltı Ormanı tuşları)
  const uk = Game.u_kontrol, dk = Game.d_kontrol;
  Game.u_kontrol = function () { if (Input.tap('left', 'right')) { this.kontrolSayfa = this.kontrolSayfa ? 0 : 1; Sound.sfx('select'); return; } uk.call(this); };
  Game.d_kontrol = function () {
    if (this.kontrolSayfa) { Dunya.tuslarCiz(ctx); text(ctx, '← → sayfa: eski oyun / Fısıltı Ormanı · Enter geri', 320, 18, 11, PAL.sis[3], 'center'); return; }
    dk.call(this); text(ctx, '→ Fısıltı Ormanı tuşları', 20, 22, 11, '#a99cd6', 'left');
  };
  const st = Game.start;
  Game.start = function () { st.call(this); if (/orman/.test(location.hash)) { Sound.muted = this.save.muted; Dunya.baslat(); } };
}
