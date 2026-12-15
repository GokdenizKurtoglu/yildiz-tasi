'use strict';
/* Yıldız Taşı: parça sahipliği ve son belirleme (ROADMAP 4.11; NARRATIVE > 3.7). Veri: HIKAYE_VERI.sonlar, .tuhafSonlar.
   Altı ana son (öncelik sırasıyla denetlenir; her durumda biri çıkar):
     1 Yeni Kont     lider kutu kendisi alır: en az 3 ayartma kabul edildi ve oyuncunun elinde en az 3 parça
     2 Ortak Ateş    Meclis güçlü (≥40) · en az 4 kanıt açıklandı · Unutulanlar Defteri'nde en az 20 ad · en az üç kahraman yaşıyor ve ekipte
                     (lider dahil; dönen sayılır) · köylere en az 3 şişe yağ dağıtıldı · parçaların en az 3'ü oyuncuda ya da Meclis'te (fenerlere bölünecek)
     3 Hainin Zaferi karşılıksız kalmış bir ihanet var (hain dönmedi, ölmedi) ve hainin grubu en çok parçayı tutuyor
     4-6 Demir Taht / Mum Işığı / Uzun Gece  en çok parçayı tutan grup Saray / Tarikat / Bekçiler (İyeler, Meclis, oyuncu ya da eşitlikte: Uzun Gece:
                     kimse tek başına yönetemez, kut dağılır)
   Tuhaf sonlar (8 hedef) bayraklarla erken biter ve ana sondan önce gelir. */
const Son = {
  ANA: ['yeni_kont', 'ortak_ates', 'hainin_zaferi', 'demir_taht', 'mum_isigi', 'uzun_gece'],
  sayim() { const n = {}; for (const v of Object.values(Game.save.shards || {})) if (v) n[v] = (n[v] || 0) + 1; return n; },
  /* en çok parçayı tutan (eşitlikte itibarı yüksek olan; ikisi de eşitse null) */
  enCok() {
    const n = this.sayim(), L = Object.entries(n).sort((a, b) => b[1] - a[1] || Itibar.al(b[0]) - Itibar.al(a[0]));
    if (!L.length) return null;
    if (L[1] && L[1][1] === L[0][1] && Itibar.al(L[1][0]) === Itibar.al(L[0][0])) return null;
    return L[0][0];
  },
  yasayanSadik() { return OMURGA.kahraman.filter(k => k === Anlati.h.lider || (Game.save.fate[k] === 'ekip')).length; },
  karsiliksizHain() { const I = Anlati.h.ihanet; return I.olan.filter(k => ['ayrildi', 'rakip'].includes(Game.save.fate[k])); },
  kosullar() {
    const h = Anlati.h, n = this.sayim(), w = Game.save.world || { adlar: [], state: { koy: {} } };
    return {
      ayartma: Object.keys(h.tempt).filter(k => h.tempt[k]).length, oyuncuParca: n.oyuncu || 0, meclis: Itibar.al('meclis'),
      kanit: Object.keys(h.kanit).length, ad: (w.adlar || []).length, sadik: this.yasayanSadik(), yag: (w.state.koy && w.state.koy.yag) || 0,
      ortakParca: (n.oyuncu || 0) + (n.meclis || 0), hainler: this.karsiliksizHain(), enCok: this.enCok(),
    };
  },
  ortakAtes(K) { return K.meclis >= 40 && K.kanit >= 4 && K.ad >= 20 && K.sadik >= 3 && K.yag >= 3 && K.ortakParca >= 3; },
  hainZaferi(K) { return K.hainler.some(k => OMURGA.sebep[k].grup === K.enCok); },
  tuhaf() { for (const [id, T] of Object.entries(HIKAYE_VERI.tuhafSonlar)) if (Anlati.kosul(T.kosul)) return id; return null; },
  /* sonucu hesapla: { tur: 'tuhaf' | 'ana', id, kosullar } */
  hesapla() {
    const t = this.tuhaf();
    if (t) return { tur: 'tuhaf', id: t };
    const K = this.kosullar();
    let id;
    if (K.ayartma >= 3 && K.oyuncuParca >= 3) id = 'yeni_kont';
    else if (this.ortakAtes(K)) id = 'ortak_ates';
    else if (this.hainZaferi(K)) id = 'hainin_zaferi';
    else id = { saray: 'demir_taht', tarikat: 'mum_isigi', bekciler: 'uzun_gece' }[K.enCok] || 'uzun_gece';
    return { tur: 'ana', id, kosullar: K };
  },
  /* sonu kaydet: bu yolculuk + bütün yuvalar için bulunan sonlar (sonlar ekranı, 4.7) */
  ANAHTAR: 'yildiz-tasi-v3-sonlar',
  bulunan() { try { const v = JSON.parse(Kayit.store.get(this.ANAHTAR) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } },
  kaydet(r) {
    Anlati.h.son = { id: r.id, tur: r.tur, perde: Anlati.h.perde };
    const L = this.bulunan(); if (!L.includes(r.id)) { L.push(r.id); Kayit.store.set(this.ANAHTAR, JSON.stringify(L)); }
    return L;
  },
};

/* ---------------- parça sahipliği (4.11) ----------------
   Dört parça (p1..p4); sahibi bir grup, 'oyuncu' ya da null (yok edildi). Oyuncu bir parçayı bir gruba verebilir, gruptan alabilir (çalma/pazarlık),
   ya da yok edebilir (Bekçiler'in istediği). Her el değiştirme itibar ve seçim geçmişine yazılır. */
const Parca = {
  KIMLER: ['p1', 'p2', 'p3', 'p4'],
  sahibi(p) { return Game.save.shards[p]; },
  ver(p, grup) {
    const S = Game.save, once = S.shards[p];
    if (once !== 'oyuncu' || !HIKAYE_AYAR.itibar.gruplar.includes(grup)) return false;
    S.shards[p] = grup; Itibar.degis(grup, 20);
    for (const g of HIKAYE_AYAR.itibar.gruplar) if (g !== grup && g !== 'meclis') Itibar.degis(g, -5);
    Anlati.secim('parca_' + p, grup, `Bir parçayı ${Itibar.AD[grup]}'na verdin.`);
    this.dortTahtDenetle();
    return true;
  },
  al(p, nasil = 'pazarlik') {
    const S = Game.save, once = S.shards[p];
    if (!once || once === 'oyuncu') return false;
    S.shards[p] = 'oyuncu'; Itibar.degis(once, nasil === 'calma' ? -30 : -10);
    Anlati.secim('parca_' + p, 'oyuncu', `${Itibar.AD[once] || once} elindeki parçayı ${nasil === 'calma' ? 'çaldın' : 'pazarlıkla aldın'}.`);
    return true;
  },
  yokEt(p) {
    const S = Game.save;
    if (S.shards[p] !== 'oyuncu') return false;
    S.shards[p] = null; Itibar.degis('bekciler', 15); Itibar.degis('saray', -10);
    Anlati.secim('parca_' + p, 'yok', 'Bir parçayı fenerde yaktın. Kut biraz daha kırıldı.');
    return true;
  },
  /* tuhaf son: oyuncu dört parçayı dört ayrı gruba kendi eliyle dağıttıysa */
  dortTahtDenetle() {
    const son = p => { const L = Anlati.h.secim.filter(x => x.id === 'parca_' + p); return L.length ? L[L.length - 1].deger : null; };   // son el değiştirme
    const verilen = this.KIMLER.map(son).filter(Boolean);
    if (verilen.length === 4 && new Set(verilen).size === 4 && !verilen.includes('oyuncu') && !verilen.includes('yok')) Anlati.olay('tuhaf_dort_taht');
  },
};
