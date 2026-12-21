'use strict';
/* Yıldız Taşı: NPC çalışma zamanı (ROADMAP 4.4). Veri: KISI_VERI (js/dunya/kisi_veri.js). Durum kayıtta: save.hikaye.npc[id] = { durum, yer, gecis, konustu }.
   - Durum değişimi: olay yaşanınca veri.gecis'teki geçiş bir kez uygulanır (taşınma, ölüm, kayıp, başka bir hâl). Etki tablosu da durum atayabilir.
   - Görünme: durum 'olu' / 'kayip' ya da yeri boş (vadinin başka yerine taşındı) değilse ve gorun koşulu tutuyorsa.
   - Ölen ya da kaybolan NPC'nin yerinde iz kalır (incelenebilir not).
   - Konuşma: önce tepki havuzundan bu NPC'ye ait tek seferlik, olaya bağlı satır; yoksa duruma ve tavra (ilişki) göre tekrar edilebilir genel satır.
     Sonra eylemler (alışveriş, yağ verme, görev seçenekleri). */
const Kisi = {
  veri(id) { return KISI_VERI[id]; },
  kayit(id) { const h = Anlati.h; return h.npc[id] || (h.npc[id] = { durum: 'normal' }); },
  durumu(id) { const n = Anlati.h.npc[id]; return n ? n.durum : 'normal'; },
  durum(id, d, neden) {
    const V = this.veri(id); if (V && V.cocuk && (d === 'olu' || d && d.durum === 'olu')) return this.kayit(id);   // çocuklar ölmez (Merve, Ece)
    const K = this.kayit(id);
    if (typeof d === 'string') K.durum = d; else Object.assign(K, d);
    K.neden = neden || K.neden;
    return K;
  },
  /* şu anki yer: kayıttaki yer (taşınma) > durumun yeri > verideki yer. null: vadinin başka bir yerinde (haritada değil) */
  yer(id) {
    const V = this.veri(id), K = Anlati.h.npc[id], D = K && V.durumlar && V.durumlar[K.durum];
    if (K && 'yer' in K) return K.yer;
    if (D && 'yer' in D) return D.yer;
    return V.yer;
  },
  figur(id) { const V = this.veri(id), D = V.durumlar && V.durumlar[this.durumu(id)]; return (D && D.figur) || V.figur; },
  gorunur(id) {
    const V = this.veri(id), d = this.durumu(id), y = this.yer(id);
    if (d === 'olu' || d === 'kayip' || !y) return false;
    const D = V.durumlar && V.durumlar[d]; if (D && D.gizli) return false;            // durum görünmez (ör. öldürüldü: yalnız izi kalır)
    return !V.gorun || Anlati.kosul(V.gorun);
  },
  /* odadaki görünür NPC'ler ve izler (ölü/kayıp/taşınmış NPC'nin eski yerinde) */
  odadakiler(oda) {
    const L = [];
    for (const id of Object.keys(KISI_VERI)) {
      const y = this.yer(id);
      if (this.gorunur(id) && y.oda === oda) L.push({ id, tip: 'npc', x: y.tx * TS + 8, y: (y.ty + 1) * TS });
    }
    return L;
  },
  izler(oda) {
    const L = [];
    for (const [id, V] of Object.entries(KISI_VERI)) {
      const d = this.durumu(id), D = V.durumlar && V.durumlar[d];
      if (!D || !D.iz) continue;
      if (V.gorun && !Anlati.kosul(V.gorun)) continue;              // hiç görünmemiş birinin izi olmaz
      const K = Anlati.h.npc[id], y = (K && K.eskiYer) || V.yer;
      if (y && y.oda === oda && !(this.gorunur(id) && this.yer(id).oda === oda)) L.push({ id, tip: 'iz', metin: D.iz, x: y.tx * TS + 8, y: (y.ty + 1) * TS });
    }
    return L;
  },
  /* olay → durum geçişleri */
  olayaGore(olayId) {
    for (const [id, V] of Object.entries(KISI_VERI)) for (const [i, g] of (V.gecis || []).entries()) {
      if (g.olay !== olayId) continue;
      const K = this.kayit(id); K.gecis = K.gecis || {};
      if (K.gecis[i]) continue;
      K.gecis[i] = true;
      if (V.cocuk && g.durum === 'olu') continue;
      if (!K.eskiYer) K.eskiYer = this.yer(id);
      K.durum = g.durum;
      if ('yer' in g) K.yer = g.yer;
    }
  },
  /* konuşma satırları: tek seferlik tepki > durum/tavır genel satırı */
  satirlar(id) {
    const V = this.veri(id), K = this.kayit(id), R = Tepki.sec('npc', { kim: id });
    if (R) { Tepki.isaretle(R); Anlati.olay('npc:' + R.id); if (R.sonra) Anlati.olay(R.sonra); return { satirlar: R.satirlar, sor: R.sor, R }; }
    const D = V.diyalog || {}, ds = D[K.durum] && !Array.isArray(D[K.durum]) ? D[K.durum] : D;
    const tavir = Iliski.tavir(id), L = (Array.isArray(ds[tavir]) && ds[tavir].length ? ds[tavir] : null) || ds.genel || ds.mesafeli || D.genel || D.mesafeli || [];
    if (!L.length) return { satirlar: [] };
    K.konustu = (K.konustu || 0) + 1;
    return { satirlar: [L[(K.konustu - 1) % L.length]] };
  },
  /* ↑ ile konuşma: satırlar, varsa tepkinin seçimi, sonra eylem menüsü */
  konus(id, D) {
    const V = this.veri(id), S = this.satirlar(id);
    Anlati.olay(id + '_gordu');
    const eylem = (V.eylemler || []).filter(e => !e.kosul || Anlati.kosul(e.kosul));
    const adim = [];
    if (S.satirlar.length) adim.push({ soyle: S.satirlar });
    if (S.sor) adim.push({ sor: S.sor });
    if (eylem.length && !S.sor) adim.push({ sor: { secenekler: [...eylem.map(e => ({ metin: e.metin, fn: () => this.eylem(id, e) })), { metin: 'Yoluna devam et.' }] } });
    if (adim.length) Sahne.baslat(adim);
    D.kaydet();
  },
  /* eylem işleyicileri (veri alanına göre) */
  eylem(id, e) {
    if (e.dukkan && typeof Ekonomi === 'object') return Ekonomi.dukkanAc(e.dukkan);
    if (e.yagVer && typeof Ekonomi === 'object') return Ekonomi.yagVer(id);
    if (e.fn) return e.fn(Dunya);
  },
};
