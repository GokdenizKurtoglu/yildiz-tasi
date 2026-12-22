'use strict';
/* Yıldız Taşı: ihanet sistemi (ROADMAP 4.10; NARRATIVE > 3.5 V2 "Açık Kut"), akıbet (4.5) ve kapı geçilebilirliği (4.10c).
   Kırılmanın kendisi js/dunya/kirilma.js'te (gizli değer, bant). Burada:
   - Pencere: arkadaşın kendi perdesinde (OMURGA.pencere) ve 6. perdede (son pencere). Etkin kırılma + grubun çekimi eşiğin üstündeyse ihanet eder.
     Aynı arkadaş iki kez ihanet etmez; aynı oyunda birden çok arkadaş ihanet edebilir.
   - Hedef: liderin en çok yaslandığı şey (ittifak kurduğu grup; yoksa doğrudan lider). Hain parçalardan birini kendi grubuna taşır.
   - Sonrası: dönüş (derdi çözüldüyse; liderle güven kalıcı olarak düşük), rakip (sonraki perdede mini boss), ölüm (dövüş, grubunun eli ya da senin kararın).
   - Sahte ihanet: 5. perdenin sonunda hiç ihanet olmadıysa Kontes masum bir arkadaşı suçlayan sahte kanıt kurar. Kanıtla çözülmezse ve oyuncu suçlarsa
     masum arkadaş sürülür ve ihaneti yapan oyuncunun kendisi olur.
   - Çift ajan: oyuncu bir arkadaşı bir gruba "satılmış" gibi gönderir; kırılması düşükse grubun bir parçası oyuncuya geçer, yüksekse gerçekten taraf değiştirir.
   - Ayartma: lidere gelen teklif (liderin kendi sebebi). Kabul: kalıcı güç, bağ ve itibar bedeli. */
const Ihanet = {
  get I() { return Anlati.h.ihanet; },
  lider() { return Anlati.h.lider; },
  arkadaslar() { return OMURGA.kahraman.filter(k => k !== this.lider()); },
  cekim(kim) { let n = 0; for (const [k, v] of OMURGA.cekim[kim] || []) if (Anlati.kosul(k)) n += v; return n; },
  deger(kim) { return Kirilma.etkin(kim) + this.cekim(kim); },
  /* perde başı baskıları ve dert çözümü */
  perdeBasla(p) {
    const h = Anlati.h; h.perde = p;
    for (const B of OMURGA.baski) if (B.perde === p && B.kim !== this.lider() && (!B.kosul || Anlati.kosul(B.kosul))) Kirilma.degis(B.kim, B.n, B.neden);
    Anlati.olay('perde_' + p);
  },
  dertCoz(kim) {
    const S = OMURGA.sebep[kim]; if (!S) return false;
    if (Anlati.olay(S.dert)) Kirilma.degis(kim, HIKAYE_AYAR.kirilma.dertCozumu, 'dert');
    return true;
  },
  /* pencere: kim bu perdede ihanet eder mi? */
  pencere(kim, p) {
    const I = this.I, F = Game.save.fate;
    if (kim === this.lider() || F[kim] !== 'ekip' || I.olan.includes(kim)) return null;
    if (p !== OMURGA.pencere[kim] && p !== OMURGA.sonPencere) return null;
    const v = this.deger(kim), ihanet = v >= HIKAYE_AYAR.kirilma.ihanetEsigi;
    I.pencere[kim + '_' + p] = { deger: Math.round(v), ihanet };
    Anlati.olay('pencere_' + kim + '_' + p);
    if (ihanet) this.ihanetEt(kim, p);
    return ihanet;
  },
  /* perdenin pencerelerini çalıştır (6. perdede hepsi) */
  pencereler(p) { const L = []; for (const k of this.arkadaslar()) if (this.pencere(k, p)) L.push(k); return L; },
  hedef(kim) {
    const g = Itibar.ittifak(), grup = OMURGA.sebep[kim].grup;
    return g && g !== grup ? 'grup:' + g : 'lider';
  },
  ihanetEt(kim, p, neden = 'pencere') {
    const I = this.I, S = Game.save, grup = OMURGA.sebep[kim].grup, hedef = this.hedef(kim);
    S.fate[kim] = 'ayrildi'; I.olan.push(kim);
    // hain bir parçayı kendi grubuna taşır: önce oyuncunun, sonra ittifakın, sonra kendi grubunda olmayan herhangi biri
    const P = S.shards, ittifak = hedef.startsWith('grup:') ? hedef.slice(5) : null;
    // gerçek oyunda henüz ortaya çıkmamış parça verilemez (3. perdede fener parçası suyun dibinde, bulut parçası iyelerde)
    const ortada = k => !Anlati.oldu('perde3_basladi') || neden !== 'pencere' || p !== 3 || k === 'p1' || k === 'p2', PK = Object.keys(P).filter(ortada);
    const al = PK.find(k => P[k] === 'oyuncu') || (ittifak && PK.find(k => P[k] === ittifak)) || PK.find(k => P[k] && P[k] !== grup);
    if (al) P[al] = grup;
    if (ittifak) Itibar.degis(ittifak, -20);
    Itibar.degis(grup, 10);
    Iliski.kir(Iliski.anahtar(this.lider(), kim), 'guven', 0, 'donus_' + kim);
    for (const k of this.arkadaslar()) if (k !== kim) Iliski.degis(Iliski.anahtar(k, kim), { guven: -30 });
    I.kayit = I.kayit || {}; I.kayit[kim] = { perde: p, hedef, parca: al || null, neden };
    Anlati.olay('ihanet_' + kim, { perde: p, hedef });
    Anlati.secim('ihanet_' + kim, 'oldu', `${HikayeMasasi.AD[kim]} ${p}. perdede ihanet etti (${OMURGA.sebep[kim].ad}).`);
    return true;
  },
  /* ihanetten sonra akıbet */
  donebilir(kim) { return this.I.olan.includes(kim) && Anlati.oldu(OMURGA.sebep[kim].dert) && ['ayrildi', 'rakip'].includes(Game.save.fate[kim]); },
  donus(kim) {
    if (!this.donebilir(kim)) return false;
    Game.save.fate[kim] = 'ekip';
    Anlati.olay('donus_' + kim);                                 // ihanetin sıfır kilidi kalkar; yerine kalıcı düşük tavan gelir
    Iliski.kir(Iliski.anahtar(this.lider(), kim), 'guven', HIKAYE_AYAR.kirilma.donusBagTavani, null);
    return true;
  },
  rakip(kim) { if (Game.save.fate[kim] !== 'ayrildi') return false; Game.save.fate[kim] = 'rakip'; Anlati.olay('rakip_' + kim); return true; },
  /* sahte ihanet güvencesi: 5. perdenin sonunda */
  sahteKontrol() {
    const I = this.I;
    if (I.olan.length || I.sahte) return I.sahte;
    const aday = this.arkadaslar().filter(k => Game.save.fate[k] === 'ekip').sort((a, b) => Kirilma.etkin(a) - Kirilma.etkin(b))[0] || null;
    I.sahte = { kurban: aday, cozuldu: false, suclandi: false };
    Anlati.olay('sahte_ihanet', { kurban: aday });
    return I.sahte;
  },
  /* oyuncunun çözümü: 'kanit' (en az iki kanıt ya da Eşref ekipteyse Işık Ölçer kaydı) ya da 'sucla' (masumu suçla) */
  sahteCoz(yol) {
    const I = this.I, T = I.sahte; if (!T || T.cozuldu || T.suclandi) return false;
    if (yol === 'kanit' && (Anlati.kosul('kanit>=2') || Dunya.arkadasVar('esref') && this.lider() !== 'esref')) { T.cozuldu = true; Anlati.olay('sahte_cozuldu'); return true; }
    if (yol === 'sucla' && T.kurban && Game.save.fate[T.kurban] === 'ekip') {
      T.suclandi = true; Game.save.fate[T.kurban] = 'ayrildi';
      Iliski.kir(Iliski.anahtar(this.lider(), T.kurban), 'guven', -20, null);
      Anlati.olay('sahte_suclama', { kurban: T.kurban }); Anlati.olay('oyuncu_hain');
      return true;
    }
    return false;
  },
  /* çift ajan: oyuncu kimi hangi gruba gönderir; sonuç kırılmaya bağlı */
  ciftAjan(kim, grup) {
    const I = this.I; if (I.ciftAjan || Game.save.fate[kim] !== 'ekip') return null;
    const sadik = this.deger(kim) < HIKAYE_AYAR.kirilma.ciftAjanEsigi;
    I.ciftAjan = { kim, grup, sadik };
    Anlati.olay('cift_ajan', { kim, grup });
    if (sadik) { const P = Game.save.shards, k = Object.keys(P).find(x => P[x] === grup); if (k) P[k] = 'oyuncu'; Itibar.degis(grup, -20); Anlati.olay('cift_ajan_basarili'); }
    else { I.olan.includes(kim) || this.ihanetEt(kim, Anlati.h.perde, 'cift_ajan'); Anlati.olay('cift_ajan_dondu'); }
    return sadik;
  },
  /* liderin ayartması (veri: HIKAYE_VERI.ayartma) */
  ayart(id, kabul) {
    const A = HIKAYE_VERI.ayartma[id]; if (!A || Anlati.oldu('secim:ayartma_' + id)) return false;
    Anlati.secim('ayartma_' + id, kabul ? 'kabul' : 'ret', kabul ? A.kabulOzet : A.retOzet);
    if (kabul) { Anlati.h.tempt[id] = true; Anlati.etkiUygula('ayartma_' + id + '_kabul'); }
    return true;
  },
};

/* ---------------- akıbet (4.5) ----------------
   Akıbetler: ekip / ayrildi / rakip / olu / kayip. Çocuklar (Merve, Ece) asla ölmez: istek reddedilir ve 'kayip' bile değil, 'korunur' kalır
   (Ece için tek karanlık ihtimal Demir Taht'ta vadiden götürülmesi: 'kayip'). Ölen kahramanın yeteneği miras eşyasıyla lidere geçer. */
const Akibet = {
  COCUK: ['merve', 'ece'],
  ata(kim, durum, neden) {
    const S = Game.save;
    if (this.COCUK.includes(kim) && durum === 'olu') return false;
    if (kim === Anlati.h.lider && durum !== 'ekip') return false;
    if (S.fate[kim] === durum) return false;                     // aynı akıbet iki kez işlenmez
    if (S.fate[kim] === 'olu') return false;                      // ölen dönmez
    S.fate[kim] = durum;
    Anlati.olay(durum + '_' + kim, { neden });
    if (durum === 'olu' && HIKAYE_VERI.miras[kim]) {
      Anlati.h.ihanet.miras[kim] = true; Anlati.olay('miras_' + kim);
      Anlati.secim('olum_' + kim, neden || 'olu', `${HikayeMasasi.AD[kim]} öldü. Geriye ${HIKAYE_VERI.miras[kim].ad} kaldı.`);
      if (Game.scene === 'dunya' && typeof Dunya === 'object' && Dunya.p) Dunya.soyle([['not', `*${HIKAYE_VERI.miras[kim].ad}.* ${HIKAYE_VERI.miras[kim].metin}`]]);
    }
    return true;
  },
  ol(kim, neden) { return this.ata(kim, 'olu', neden); },
  miras(kim) { return !!Anlati.h.ihanet.miras[kim]; },
};

/* ---------------- kapı geçilebilirliği (4.10c) ---------------- */
const Kapi = {
  aracVar(a, p) { return (OMURGA.arac[a] || 99) <= p; },
  yolAcik(Y, p) {
    if (Y.zor) return true;
    if (Y.lider) return Anlati.h.lider === Y.lider;
    if (Y.arkadas) return Y.arkadas !== Anlati.h.lider && Dunya.arkadasVar(Y.arkadas) && Kirilma.bant(Y.arkadas) !== 'esik';
    if (Y.miras) return Akibet.miras(Y.miras);
    if (Y.arac) return this.aracVar(Y.arac, p);
    if (Y.grup) return Itibar.al(Y.grup) >= HIKAYE_AYAR.itibar.kapiAcik;
    return false;
  },
  gecilir(K) { return K.yollar.some(Y => this.yolAcik(Y, K.perde)); },
  /* arkadaşsız: arkadaş yolları hiç sayılmaz */
  arkadassizGecilir(K) { return K.yollar.some(Y => !Y.arkadas && !Y.grup && this.yolAcik(Y, K.perde)); },
};

/* ---------------- hikâye masası (yalnız prototip) ----------------
   Duraklatma menüsünden. Orman yalnız 1. perde olduğu için ihanet pencerelerini, dönüşü, rakibi, ölümü, sahte ihaneti, çift ajanı ve sonu
   oynamadan denemeye yarar. Son oyunda yok. Sayılar yalnız burada görünür. */
const HikayeMasasi = {
  AD: { goko: 'Göko', eftu: 'Eftu', mete: 'Mete', esref: 'Eşref' },
  ac() {
    const h = Anlati.h, p = h.perde, ark = Ihanet.arkadaslar();
    const L = [
      { metin: `Perdeyi ilerlet (${p} → ${Math.min(6, p + 1)}): baskılar ve ihanet pencereleri`, kosul: [() => p < 6], fn: () => this.ilerlet() },
      { metin: 'Bir arkadaşın kırılmasını ayarla', fn: () => this.kimSec('Kırılma', k => this.bantSec(k)) },
      { metin: 'Bir arkadaşın derdini çöz (dönüşü açar)', fn: () => this.kimSec('Dert', k => { Ihanet.dertCoz(k); if (Ihanet.donus(k)) Telsiz.soyle(HIKAYE_VERI.donusSahne[k]); this.ac(); }) },
      { metin: 'Ayrılan arkadaşı rakip yap', kosul: [() => ark.some(k => Game.save.fate[k] === 'ayrildi')], fn: () => this.kimSec('Rakip', k => { Ihanet.rakip(k); this.ac(); }, k => Game.save.fate[k] === 'ayrildi') },
      { metin: 'Bir arkadaş ölsün (bedel: miras eşyası kalır)', fn: () => this.kimSec('Ölüm', k => { Akibet.ol(k, 'masa'); this.ac(); }, k => Game.save.fate[k] !== 'olu') },
      { metin: 'Çift ajan: bir arkadaşı Saray\'a "satılmış" gibi gönder', kosul: [() => !Ihanet.I.ciftAjan], fn: () => this.kimSec('Çift ajan', k => { const r = Ihanet.ciftAjan(k, 'saray'); Dunya.soyle([['not', r ? `${this.AD[k]} sadık kaldı: Saray'ın parçası sende.` : `${this.AD[k]} gerçekten taraf değiştirdi.`]]); if (!r) Telsiz.soyle(HIKAYE_VERI.ihanetSahne[k]); }, k => Game.save.fate[k] === 'ekip') },
      { metin: 'Sahte ihanet: kanıtla çöz', kosul: [() => Ihanet.I.sahte && !Ihanet.I.sahte.cozuldu && !Ihanet.I.sahte.suclandi], fn: () => { Dunya.soyle([['not', Ihanet.sahteCoz('kanit') ? 'Kontes\'in mektubu sahteydi. Mürekkep yeni, mühür eski.' : 'Kanıtın yetmiyor (en az iki kanıt ya da Eşref).']]); } },
      { metin: 'Sahte ihanet: suçla', kosul: [() => Ihanet.I.sahte && !Ihanet.I.sahte.cozuldu && !Ihanet.I.sahte.suclandi], fn: () => { const k = Ihanet.I.sahte.kurban; Ihanet.sahteCoz('sucla'); Dunya.soyle([['not', `${this.AD[k] || 'Kimse'} suçlandı ve gitti. Mektup sahteydi. İhaneti yapan sendin.`]]); } },
      { metin: 'Sonu hesapla', fn: () => { const r = Son.hesapla(), T = (r.tur === 'tuhaf' ? HIKAYE_VERI.tuhafSonlar : HIKAYE_VERI.sonlar)[r.id]; Dunya.soyle([['not', `Son: *${T.ad}.* ${T.ozet}`]]); } },
      { metin: 'Kahraman denemesi (Eftu, Mete, Eşref)', fn: () => Dunya.denemeMenu() },
      { metin: 'Durum', fn: () => Dunya.soyle([['not', this.durum()]]) },
      { metin: 'Kapat.' },
    ];
    Secenek.ac({ soru: ['not', `Hikâye masası (prototip) · ${p}. perde · ${OMURGA.perdeler[p].bolge}`], secenekler: L });
  },
  kimSec(baslik, fn, suz = () => true) {
    const L = Ihanet.arkadaslar().filter(suz).map(k => ({ metin: this.AD[k] + ` (${Game.save.fate[k]}, ${Kirilma.bant(k)})`, fn: () => fn(k) }));
    Secenek.ac({ soru: ['not', baslik], secenekler: [...L, { metin: 'Geri.', fn: () => this.ac() }] });
  },
  bantSec(k) {
    const B = [['sadık', 10], ['çatlak', 45], ['kırık', 72], ['eşik', 95]];
    Secenek.ac({ soru: ['not', `${this.AD[k]} · şimdi ${Math.round(Kirilma.etkin(k))} (${Kirilma.bant(k)})`], secenekler: B.map(([ad, v]) => ({ metin: ad, fn: () => { Game.save.rupt[k] = v + Kirilma.bagKatki(k); this.ac(); } })) });
  },
  ilerlet() {
    const p = Anlati.h.perde;
    if (p === 5) Ihanet.sahteKontrol();
    Ihanet.perdeBasla(p + 1);
    const hain = Ihanet.pencereler(p + 1);
    for (const k of hain) Telsiz.soyle(HIKAYE_VERI.ihanetSahne[k]);
    const T = Ihanet.I.sahte;
    Dunya.soyle([['not', `${p + 1}. perde: ${OMURGA.perdeler[p + 1].bolge}. ` + (hain.length ? `İhanet: ${hain.map(k => this.AD[k]).join(', ')}.` : 'Pencerelerde ihanet yok.')
      + (p === 5 && T && T.kurban ? ` Kontes ${this.AD[T.kurban]}'yu suçlayan bir mektup kurdu.` : '')]]);
    Dunya.kaydet();
  },
  durum() {
    const S = Game.save, h = Anlati.h;
    const f = Ihanet.arkadaslar().map(k => `${this.AD[k]}: ${S.fate[k]}, kırılma ${Math.round(Kirilma.etkin(k))} (${Kirilma.bant(k)})`).join(' · ');
    const pr = Object.entries(S.shards).map(([k, v]) => `${k}:${v || 'yok'}`).join(' ');
    return `${h.perde}. perde · ${f} · parçalar ${pr} · itibar ${Object.entries(S.fac).map(([g, v]) => g + ' ' + v).join(', ')} · kanıt ${Object.keys(h.kanit).length} · akçe ${h.akce}`;
  },
};
