'use strict';
/* Yıldız Taşı: anlatı hafızası ve tepki havuzu (ROADMAP 4.2; GDD > 9; yönerge Bölüm 17-18).
   Yeni dünya çalışma zamanının hikâye çekirdeği. Eski oyunun hafızası (js/memory.js, save.mem) eski kısım sistemine bağlı olduğu için
   burada kullanılmaz; deseni (öncelik, söylenme sayacı, "yalnız yaşanmış olan") aynen taşındı.

   Kayıt: Game.save.hikaye (ayrıca Phase 2'nin fate, fac, rupt, shards alanları):
     { ver, sira, perde, lider, olay: { id: { s: sıra, p: perde, ...veri } }, said: { replik: sayı }, secim: [ { id, deger, ozet, s, p } ],
       iliski: {}, npc: {}, gorev: {}, akce, yagSise, kanit: {}, tempt: {}, ihanet: {}, son }

   KOŞUL DİLİ (replik, görev, NPC, satıcı verilerinin hepsi bunu kullanır). Bir koşul: dize, dize dizisi (hepsi) ya da fonksiyon.
     'olay:x'  ya da 'x'      olay yaşandı mı            'oda:kamp'           oda gezildi mi
     'kapi:sisli_gecit_C'     kapı açık mı               'ad:saadet'          ad Unutulanlar Defteri'nde mi
     'esya:fener'             eşya alındı mı             'gorulen:eftu_kuzey' görülen sahne
     'ekip:mete'              arkadaş ekipte mi          'fate:mete=olu'      akıbet
     'rupt:eftu>=60'          etkin kırılma              'bant:eftu=kirik'    kırılma bandı (sadik/catlak/kirik/esik)
     'fac:tarikat>=15'        grup itibarı               'iliski:tolga.guven>=20'  ilişki boyutu (bağ: 'iliski:bag:eftu-goko.guven')
     'perde>=2' 'akce>=10' 'yagSise>=1' 'kanit>=2'       'kanit:ninni_defter' tek kanıt
     'merhamet:bagisla>=1'    Bitir/Bağışla sayaçları    'koy:pencere>=1'     köy değişiklikleri
     'gorev:ninni=hatirlat'   görevin aşaması            'secim:ninni=teslim' seçim geçmişi
     'npc:ninni=olu'          NPC durumu                 'lider=goko'         'tempt:goko_muhafiz'  ayartma kabul edildi mi
   '!' öneki olumsuzlar. Karşılaştırma: = != >= <= > <. */

const Anlati = {
  get h() { const S = Game.save; if (!S.hikaye || typeof S.hikaye !== 'object') S.hikaye = this.yeni(); return S.hikaye; },
  get w() { return Game.save.world || {}; },
  yeni() {
    return { ver: 1, sira: 0, perde: 1, lider: 'goko', olay: {}, said: {}, secim: [], iliski: {}, npc: {}, gorev: {},
      akce: HIKAYE_AYAR.ekonomi.baslangicAkce, yagSise: 0, kanit: {}, tempt: {}, stok: {},
      ihanet: { olan: [], pencere: {}, sahte: null, ciftAjan: null, miras: {} }, son: null };
  },
  /* eksik/bozuk alanları onar (kayıt yüklemede ve başlatmada). Bilinmeyen alanlar korunur. */
  onar(S) {
    const f = this.yeni(), notlar = [], obj = v => v && typeof v === 'object' && !Array.isArray(v);
    if (!obj(S.hikaye)) { if ('hikaye' in S) notlar.push('hikaye'); S.hikaye = f; return notlar; }
    const h = S.hikaye;
    for (const k of ['olay', 'said', 'iliski', 'npc', 'gorev', 'kanit', 'tempt', 'stok', 'ihanet']) if (!obj(h[k])) { if (k in h) notlar.push(k); h[k] = f[k]; }
    if (!Array.isArray(h.secim)) { if ('secim' in h) notlar.push('secim'); h.secim = []; }
    for (const k of ['sira', 'akce', 'yagSise']) if (typeof h[k] !== 'number' || !isFinite(h[k]) || h[k] < 0) { if (k in h) notlar.push(k); h[k] = f[k]; }
    if (!(h.perde >= 1 && h.perde <= 6)) { if ('perde' in h) notlar.push('perde'); h.perde = 1; }
    if (!['goko', 'eftu', 'mete', 'esref'].includes(h.lider)) h.lider = 'goko';
    const I = h.ihanet;
    if (!Array.isArray(I.olan)) I.olan = [];
    for (const k of ['pencere', 'miras']) if (!obj(I[k])) I[k] = {};
    h.ver = 1;
    return notlar;
  },

  /* ---------------- olaylar ---------------- */
  /* önemli bir olay bir kez kaydedilir; etkileri (HIKAYE_VERI.etki) uygulanır, telsiz tetikleri çalışır */
  olay(id, veri) {
    const h = this.h;
    if (h.olay[id]) return false;
    h.olay[id] = Object.assign({ s: ++h.sira, p: h.perde }, veri || {});
    this.etkiUygula(id);
    if (typeof Iliski === 'object') Iliski.olayaGore(id);
    if (typeof Kisi === 'object') Kisi.olayaGore(id);
    if (typeof Gorev === 'object' && typeof HIKAYE_VERI === 'object' && HIKAYE_VERI.gorev) Gorev.olayaGore(id);
    if (this.dinleyici) this.dinleyici('olay:' + id);
    return true;
  },
  oldu(id) { return !!this.h.olay[id]; },
  /* seçim geçmişi (4.7): her önemli karar; ekranda özetiyle görünür */
  secim(id, deger, ozet) {
    const h = this.h;
    h.secim.push({ id, deger, ozet: ozet || '', s: h.sira + 1, p: h.perde });
    this.olay('secim:' + id, { deger });
    this.olay('secim:' + id + '=' + deger);
    this.olay('secim_' + id + '_' + deger);          // tetik adı (koşul dilinde '=' ayırıcı olduğu için)
  },
  /* olayın veri tablosundaki etkileri: itibar, kırılma, ilişki, NPC durumu, dünya bayrağı */
  etkiUygula(id) {
    const E = HIKAYE_VERI.etki && HIKAYE_VERI.etki[id];
    if (!E) return;
    const S = Game.save, h = this.h;
    if (E.fac) for (const [g, n] of Object.entries(E.fac)) if (S.fac) S.fac[g] = Math.max(-100, Math.min(100, (S.fac[g] || 0) + n));
    if (E.rupt && typeof Kirilma === 'object') for (const [k, n] of Object.entries(E.rupt)) Kirilma.degis(k, n, id);
    if (E.iliski && typeof Iliski === 'object') for (const [k, d] of Object.entries(E.iliski)) Iliski.degis(k, d, id);
    if (E.kir && typeof Iliski === 'object') for (const [k, b, t, o] of E.kir) Iliski.kir(k, b, t, o);
    if (E.npc) for (const [k, d] of Object.entries(E.npc)) Kisi.durum(k, d, id);
    if (E.kanit) h.kanit[E.kanit] = true;
    if (E.akce) h.akce = Math.max(0, h.akce + E.akce);
    if (E.yagSise) h.yagSise = Math.max(0, h.yagSise + E.yagSise);
    if (E.dunya && S.world) for (const [k, v] of Object.entries(E.dunya)) S.world.state[k] = v;
    if (E.koy && S.world) for (const [k, n] of Object.entries(E.koy)) S.world.state.koy[k] = (S.world.state.koy[k] || 0) + n;
    if (E.fn) E.fn(S);
  },

  /* ---------------- koşul dili ---------------- */
  kosul(k) {
    if (k == null) return true;
    if (typeof k === 'function') return !!k(this);
    if (Array.isArray(k)) return k.every(x => this.kosul(x));
    let ters = false;
    if (k[0] === '!') { ters = true; k = k.slice(1); }
    const r = this.kosulHam(k);
    return ters ? !r : r;
  },
  KOSUL_RE: /^([a-zA-Z_][a-zA-Z0-9_]*)(?::([^<>=!]+))?(?:(>=|<=|!=|=|>|<)(.+))?$/,
  deger(tur, ad) {
    const S = Game.save, h = this.h, w = this.w, st = w.state || {};
    switch (tur) {
      case 'olay': return !!h.olay[ad];
      case 'oda': return !!(w.rooms && w.rooms[ad]);
      case 'kapi': return !!(w.gates && w.gates[ad]);
      case 'ad': return ad ? !!(w.adlar && w.adlar.includes(ad)) : (w.adlar || []).length;
      case 'esya': return !!(w.esya && w.esya[ad]) || !!(st.alinan && st.alinan[ad]);
      case 'gorulen': return !!(st.gorulen && st.gorulen[ad]);
      case 'ekip': return Dunya.arkadasVar(ad);
      case 'fate': return (S.fate && S.fate[ad]) || 'ekip';
      case 'rupt': return Kirilma.etkin(ad);
      case 'bant': return Kirilma.bant(ad);
      case 'fac': return (S.fac && S.fac[ad]) || 0;
      case 'iliski': { const i = ad.lastIndexOf('.'); return Iliski.al(ad.slice(0, i))[ad.slice(i + 1)] || 0; }
      case 'perde': return h.perde;
      case 'akce': return h.akce;
      case 'yagSise': return h.yagSise;
      case 'kanit': return ad ? !!h.kanit[ad] : Object.keys(h.kanit).length;
      case 'merhamet': return (st.merhamet && st.merhamet[ad]) || 0;
      case 'koy': return (st.koy && st.koy[ad]) || 0;
      case 'gorev': { const G = h.gorev[ad]; return G ? G.asama : null; }
      case 'secim': { const L = h.secim.filter(x => x.id === ad); return L.length ? L[L.length - 1].deger : null; }   // son karar
      case 'npc': return Kisi.durumu(ad);
      case 'lider': return h.lider;
      case 'tempt': return !!h.tempt[ad];
      case 'ihanet': return ad ? h.ihanet.olan.includes(ad) : h.ihanet.olan.length;
      case 'dunya': return st[ad];
    }
    throw new Error('Bilinmeyen koşul türü: ' + tur);
  },
  kosulHam(k) {
    const m = this.KOSUL_RE.exec(k);
    if (!m) throw new Error('Koşul okunamadı: ' + k);
    let [, tur, ad, op, hedef] = m;
    if (!['olay', 'oda', 'kapi', 'ad', 'esya', 'gorulen', 'ekip', 'fate', 'rupt', 'bant', 'fac', 'iliski', 'perde', 'akce', 'yagSise', 'kanit', 'merhamet',
      'koy', 'gorev', 'secim', 'npc', 'lider', 'tempt', 'ihanet', 'dunya'].includes(tur)) { ad = tur; tur = 'olay'; if (op) throw new Error('Koşul okunamadı: ' + k); }
    const v = this.deger(tur, ad);
    if (!op) return !!v;
    const sayi = hedef !== '' && !isNaN(+hedef);
    if (op === '=') return sayi && typeof v === 'number' ? v === +hedef : String(v) === hedef;
    if (op === '!=') return sayi && typeof v === 'number' ? v !== +hedef : String(v) !== hedef;
    const a = +v, b = +hedef;
    return op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : a < b;
  },
};

/* ---------------- tepki havuzu (4.2) ----------------
   Replik kaydı (HIKAYE_VERI.tepki):
     { id, kanal: 'telsiz' | 'kamp' | 'npc', kim (kampta bekleyen / konuşan NPC), oda (kamp ve npc için),
       tetik: 'oda:x' | 'olay:x'   (verilirse yalnız o olay anında çalar; yoksa rastgele/sıradan),
       gerek: [koşullar]  yaşanmış olması GEREKEN olaylar (gönderme taraması bunu denetler),
       kosul: [koşullar]  ek koşullar (ilişki, kırılma, itibar...),
       oncelik: sayı (büyük önce), tekrar: kaç kez söylenebilir (varsayılan 1), lider: 'goko' (varsayılan),
       satirlar: [[konuşan, metin], ...], alt: { kirik: [...], esik: [...] } kırılma bandına göre başka satırlar,
       sor / sonra: kamp sahnesinde seçim ya da olay (js/dunya/sahne.js) }
   Kural: replik, gerek listesindeki her şey yaşanmadıkça seçilmez; içinde ekipte olmayan (ölmüş, ayrılmış) bir arkadaş konuşuyorsa seçilmez. */
const Tepki = {
  KAHRAMAN: ['goko', 'eftu', 'mete', 'esref'],
  havuz() { return HIKAYE_VERI.tepki; },
  bul(id) { return this.havuz().find(R => R.id === id); },
  /* repliğin bütün konuşanları (alt satırlar dahil değil: alt satırlar yalnız aynı kişinin başka hâli) */
  konusanlar(R) { const K = new Set(); for (const s of R.satirlar || []) K.add(s[0]); return [...K]; },
  /* gerek: verideki gerek + tetik (tetiklenen olay zaten yaşanmıştır) */
  gerek(R) { return R.tetik ? [...(R.gerek || []), R.tetik] : (R.gerek || []); },
  /* konuşanlar mevcut mu: lider olmayan kahramanlar ekipte olmalı */
  mevcut(R) {
    const lider = Anlati.h.lider;
    const var_ = k => Dunya.arkadasVar(k) || (R.rakip && Game.save.fate && Game.save.fate[k] === 'rakip');   // rakip yalnız rakip repliğinde konuşur
    for (const k of this.konusanlar(R)) if (this.KAHRAMAN.includes(k) && k !== lider && !var_(k)) return false;
    if (R.kim && this.KAHRAMAN.includes(R.kim) && R.kim !== lider && !Dunya.arkadasVar(R.kim)) return false;
    return true;
  },
  uygun(R, kanal, opt = {}) {
    const h = Anlati.h;
    if (R.kanal !== kanal) return false;
    if ((R.lider || 'goko') !== h.lider) return false;
    if ((h.said[R.id] || 0) >= (R.tekrar || 1)) return false;
    if (R.grup && h.said['grup:' + R.grup]) return false;                   // aynı olayın başka hâli zaten söylendi
    if (opt.tetik !== undefined ? R.tetik !== opt.tetik : !!R.tetik) return false;
    if (opt.oda !== undefined && R.oda && R.oda !== opt.oda) return false;
    if (opt.kim !== undefined && R.kim !== opt.kim) return false;
    if (!this.mevcut(R)) return false;
    if (!Anlati.kosul(this.gerek(R))) return false;
    if (R.kosul && !Anlati.kosul(R.kosul)) return false;
    return true;
  },
  adaylar(kanal, opt) { return this.havuz().filter(R => this.uygun(R, kanal, opt)); },
  /* en öncelikli uygun replik (eşitlikte verideki sıra) */
  sec(kanal, opt) {
    let en = null;
    for (const R of this.adaylar(kanal, opt)) if (!en || (R.oncelik || 0) > (en.oncelik || 0)) en = R;
    return en;
  },
  isaretle(R) { const h = Anlati.h; h.said[R.id] = (h.said[R.id] || 0) + 1; if (R.grup) h.said['grup:' + R.grup] = 1; if (R.olay) Anlati.olay(R.olay); },   // R.olay: söylenince yaşanan olay (görev başlangıcı)
};

/* ---------------- ilişkiler (4.3): Güven, Korku, Borç ----------------
   Anahtar: NPC kimliği ('tolga') lider ile o NPC arasındaki ilişkidir; 'bag:a-b' iki kahraman arasındaki bağdır (sıralı ad).
   Kalıcı bozulma: kir(anahtar, boyut, tavan, onaranOlay) o boyutu tavana kilitler. onaranOlay verilmişse o olay yaşanınca kilit kalkar
   (anlamlı bir eylemle onarılır); verilmemişse kilit kalıcıdır. */
const Iliski = {
  anahtar(a, b) { return b === undefined ? a : 'bag:' + [a, b].sort().join('-'); },
  bag(a, b) { return this.al(this.anahtar(a, b)); },
  baslangic(k) {
    const A = HIKAYE_AYAR.iliski, R = { guven: 0, korku: 0, borc: 0, kilit: {} };
    const V = k.startsWith('bag:') ? HIKAYE_VERI.bag[k.slice(4)] : (typeof KISI_VERI === 'object' && KISI_VERI[k] && KISI_VERI[k].iliski);
    if (V) for (const b of A.boyutlar) if (typeof V[b] === 'number') R[b] = V[b];
    return R;
  },
  al(k) {
    const h = Anlati.h;
    let R = h.iliski[k];
    if (!R || typeof R !== 'object') R = h.iliski[k] = this.baslangic(k);
    if (!R.kilit || typeof R.kilit !== 'object') R.kilit = {};
    return R;
  },
  sinirla(R, b) {
    const A = HIKAYE_AYAR.iliski, K = R.kilit[b];
    R[b] = Math.max(A.min, Math.min(A.max, typeof R[b] === 'number' && isFinite(R[b]) ? R[b] : 0));
    if (K) R[b] = Math.min(R[b], K.t);
  },
  degis(k, d, neden) {
    const R = this.al(k);
    for (const b of HIKAYE_AYAR.iliski.boyutlar) if (d[b]) { R[b] = (R[b] || 0) + d[b]; this.sinirla(R, b); }
    return R;
  },
  kir(k, b, tavan, onaran) {
    const R = this.al(k), E = R.kilit[b];
    // var olan kilit gevşetilmez: daha düşük tavan kalır; kalıcı kilit (o: null) kaldırılabilir olana yenilmez
    if (E) R.kilit[b] = { t: Math.min(E.t, tavan), o: E.o === null || !onaran ? null : onaran };
    else R.kilit[b] = { t: tavan, o: onaran || null };
    this.sinirla(R, b);
  },
  kilitli(k, b) { return !!this.al(k).kilit[b]; },
  /* bir olay yaşanınca onu bekleyen kilitler kalkar */
  olayaGore(id) {
    for (const R of Object.values(Anlati.h.iliski)) if (R && R.kilit) for (const b of Object.keys(R.kilit)) if (R.kilit[b].o === id) delete R.kilit[b];
  },
  /* tavır: diyalog setini, fiyatı ve yardımı seçer. Öncelik: düşman > korkar > dost > borçlu > mesafeli */
  tavir(k) {
    const A = HIKAYE_AYAR.iliski, R = this.al(k);
    if (R.guven <= A.dusman) return 'dusman';
    if (R.korku >= A.korkar) return 'korkar';
    if (R.guven >= A.dost) return 'dost';
    if (R.borc >= A.borclu) return 'borclu';
    return 'mesafeli';
  },
};
