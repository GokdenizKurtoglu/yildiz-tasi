'use strict';
/* Yıldız Taşı: kayıt sürümleme, göç zinciri, onarım ve eski kaydın arşivi (ROADMAP 2.2, GDD > 11).
   Kurallar:
   - Yeni anahtar `yildiz-tasi-v3`; her kayıtta `ver` alanı.
   - Eski oyunun kaydı (`yildiz-tasi-v2`) HİÇ değiştirilmez ve silinmez; ilk açılışta birebir kopyası arşiv anahtarına yazılır.
     Yeni oyun temiz başlar (kullanıcı kararı: "Arşivle").
   - Okunamayan (bozuk) ya da bu koddan yeni sürümlü kayıt atılmaz: ham metni karantina anahtarına kopyalanır, sonra temiz kayıtla devam edilir.
   - Göçten önce ham kayıt `<anahtar>-yedek-v<eski sürüm>` anahtarına yedeklenir.
   - Bilinmeyen alanlar korunur (başka modüllerin alanları: mem, npc, rel, flags...). Bilinen alanların türü bozuksa varsayılana döner.
   - 8 kayıt yuvası (GDD > 11): 1. yuva `yildiz-tasi-v3` (eski anahtar, geriye uyumlu), 2-8. yuva `yildiz-tasi-v3-yuva<n>`.
     Seçili yuva `yildiz-tasi-yuva` anahtarında. Bütün kayıt (eski oyun + dünya) yuvaya aittir.
   - Silinen ya da baştan başlatılan kaydın ham metni önce `yildiz-tasi-v3-silinen` anahtarına yazılır (son 5); yazılamazsa silinmez.
   Göç eklemek: SAVE_VER'i bir artır, `Kayit.GOC[eski]` = (kayıt) => yeni kayıt yaz, test/kayit.js'e durum ekle. */
const SAVE_KEY = 'yildiz-tasi-v3', SAVE_VER = 2;
const Kayit = {
  VER: SAVE_VER, YUVA_SAYISI: 8, SILINEN: 'yildiz-tasi-v3-silinen', SILINEN_MAX: 5, kilit: null, YUVA_ANAHTAR: 'yildiz-tasi-yuva', yuva: 1,
  anahtar(n) { return n === 1 ? SAVE_KEY : SAVE_KEY + '-yuva' + n; },
  get KEY() { return this.anahtar(this.yuva); },
  ESKI: 'yildiz-tasi-v2',
  ARSIV: 'yildiz-tasi-arsiv-v2',
  KARANTINA: 'yildiz-tasi-karantina-',
  son: null,                                     // son yüklemenin raporu: { kaynak, onarim: [], karantina, arsiv, goc }
  store: {                                       // testler sahte depo takabilir
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (_) { return false; } },
    del(k) { try { localStorage.removeItem(k); return true; } catch (_) { return false; } },
    keys() { try { return Object.keys(localStorage); } catch (_) { return []; } },
  },
  /* sürüm n → n+1 dönüşümleri. 0: sürüm alanı olmayan v3 kaydı (geliştirme sırasında yazılmış olabilir). */
  GOC: {
    0: s => s,
    1: s => {                                    // dünya prototipi: save.dunya → save.world (ROADMAP 2.5); içerik Dunya.durumOnar'da onarılır
      if (s.dunya && !s.world) s.world = s.dunya;
      delete s.dunya;
      return s;
    },
  },
  zaman() { return new Date().toISOString().replace(/[:.]/g, '-'); },
  karantinaya(neden, ham) {
    const var_ = this.store.keys().find(k => k.startsWith(this.KARANTINA + neden) && this.store.get(k) === ham); if (var_) return var_;      // aynı metin zaten saklı
    const k = this.KARANTINA + neden + '-' + this.zaman();
    return this.store.set(k, ham) ? k : null;
  },
  /* Eski oyunun kaydını arşivle (bir kez). Eski anahtara yazılmaz. */
  arsivle() {
    const ham = this.store.get(this.ESKI);
    if (ham === null) return null;
    const var_ = this.store.keys().filter(k => k === this.ARSIV || k.startsWith(this.ARSIV + '-'));
    if (var_.some(k => this.store.get(k) === ham)) return this.ARSIV;            // bu içerik zaten arşivde
    const k = var_.length ? this.ARSIV + '-' + this.zaman() : this.ARSIV;     // eski kayıt sonradan değiştiyse ikinci kopya
    return this.store.set(k, ham) ? k : null;
  },
  /* göç zinciri: s.ver'den hedefe sırayla */
  goc(s, hedef = this.VER, GOC = this.GOC) {
    let v = typeof s.ver === 'number' ? s.ver : 0;
    const yol = [];
    while (v < hedef) {
      const f = GOC[v];
      if (typeof f !== 'function') throw new Error('göç yok: v' + v);
      s = f(s) || s; yol.push(v + '→' + (v + 1)); v++; s.ver = v;
    }
    return { s, yol };
  },
  /* bilinen alanların türünü onar; bilinmeyen alanlara dokunma */
  onar(s) {
    const f = typeof freshSave === 'function' ? freshSave() : {}, notlar = [];
    const tur = v => v === null ? 'null' : Array.isArray(v) ? 'dizi' : typeof v;
    for (const k of Object.keys(f)) {
      const beklenen = tur(f[k]);
      if (!(k in s)) { s[k] = f[k]; notlar.push(k + ': eksik'); continue; }
      if (beklenen === 'null') continue;
      if (tur(s[k]) !== beklenen) { notlar.push(`${k}: ${tur(s[k])} yerine ${beklenen}`); s[k] = f[k]; continue; }
      if (beklenen === 'object') for (const a of Object.keys(f[k])) {
        if (!(a in s[k])) { s[k][a] = f[k][a]; notlar.push(`${k}.${a}: eksik`); }
        else if (f[k][a] !== null && tur(s[k][a]) !== tur(f[k][a])) { notlar.push(`${k}.${a}: tür`); s[k][a] = f[k][a]; }
      }
    }
    if (typeof s.step === 'number') {
      const max = typeof FLOW !== 'undefined' ? FLOW.length - 1 : Infinity;
      const d = Math.max(0, Math.min(max, Math.floor(s.step) || 0));
      if (d !== s.step) { notlar.push('step: sınır dışı'); s.step = d; }
    }
    if (typeof s.lives === 'number' && !(s.lives >= 1)) { s.lives = 1; notlar.push('lives: sınır dışı'); }
    if (Array.isArray(s.weapons)) {
      if (!s.weapons.length) { s.weapons = f.weapons ? [...f.weapons] : []; notlar.push('weapons: boş'); }
      if (typeof s.wsel === 'number' && (s.wsel < 0 || s.wsel >= s.weapons.length)) { s.wsel = 0; notlar.push('wsel: sınır dışı'); }
    }
    s.ver = this.VER;
    return notlar;
  },
  temiz() { const s = typeof freshSave === 'function' ? freshSave() : {}; s.ver = this.VER; return s; },
  /* ana giriş: her durumda kullanılabilir bir kayıt döndürür */
  yukle() {
    const R = this.son = { kaynak: 'yok', onarim: [], karantina: null, arsiv: null, goc: [] };
    R.arsiv = this.arsivle();
    const ham = this.store.get(this.KEY);
    let s = null;
    if (ham !== null) {
      try { s = JSON.parse(ham); } catch (_) { s = undefined; }
      if (!s || typeof s !== 'object' || Array.isArray(s)) { R.karantina = this.karantinaya('bozuk', ham); R.kaynak = 'bozuk'; s = null; }
      else if (typeof s.ver === 'number' && s.ver > this.VER) { R.karantina = this.karantinaya('gelecek-v' + s.ver, ham); R.kaynak = 'gelecek'; s = null; }
      else {
        R.kaynak = 'v3';
        if ((s.ver || 0) < this.VER) {
          this.store.set(this.KEY + '-yedek-v' + (s.ver || 0), ham);
          try { const g = this.goc(s); s = g.s; R.goc = g.yol; }
          catch (e) { R.karantina = this.karantinaya('goc', ham); R.kaynak = 'goc-hatasi'; s = null; }
        }
      }
    }
    this.kilit = ham !== null && !s ? this.KEY : null;                           // okunamayan kaydın üstüne küçük bir ayar yazması binmesin (yaz)
    if (!s) {
      s = this.temiz();
      if (R.arsiv) s.eskiKayit = { arsiv: R.arsiv, goruldu: false };
      if (R.karantina) s.kurtarma = { anahtar: R.karantina, neden: R.kaynak };
      return s;
    }
    R.onarim = this.onar(s);
    if (R.arsiv && !s.eskiKayit) s.eskiKayit = { arsiv: R.arsiv, goruldu: false };
    return s;
  },
  yaz(s) {
    s.ver = this.VER;
    if (this.kilit === this.KEY) { if (this.bosMu(s) || !(this.son && this.son.karantina)) return false; this.kilit = null; }
    return this.store.set(this.KEY, JSON.stringify(s));
  },
  /* içinde yolculuk da eski oyun ilerlemesi de yok (yalnız ses ayarı ya da görülen not yazılmış): boş yuva sayılır */
  bosMu(s) {
    if (s.world || s.dunya) return false; const f = this.temiz(), ayar = ['ver', 'muted', 'lastChar', 'eskiKayit', 'kurtarma'], ic = v => v && typeof v === 'object' ? Object.keys(v).length > 0 : !!v;
    return Object.keys(s).every(k => ayar.includes(k) || (k in f ? JSON.stringify(s[k]) === JSON.stringify(f[k]) : !ic(s[k])));
  },
  /* yuvalar */
  yuvaOku() { const n = parseInt(this.store.get(this.YUVA_ANAHTAR), 10); return n >= 1 && n <= this.YUVA_SAYISI ? n : 1; },
  yuvaSec(n) { this.yuva = Math.max(1, Math.min(this.YUVA_SAYISI, n | 0)); this.store.set(this.YUVA_ANAHTAR, String(this.yuva)); return this.yukle(); },
  /* yuva özeti: ham kaydı okur, hiçbir şey yazmaz, göç etmez */
  ozet(n) { return this.ozetHam(this.store.get(this.anahtar(n))); },
  ozetHam(ham) {
    if (ham === null) return { bos: true };
    let s; try { s = JSON.parse(ham); } catch (_) { return { bozuk: true }; }
    const nesne = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
    if (!nesne(s)) return { bozuk: true };
    if (typeof s.ver === 'number' && s.ver > this.VER) return { gelecek: true };
    if (this.bosMu(s)) return { bos: true };
    const w = nesne(s.world) || nesne(s.dunya), h = nesne(s.hikaye), sure = w && typeof w.sure === 'number' && w.sure >= 0 ? w.sure : null;
    return { bos: false, dunya: !!w, oda: w && nesne(w.kayit) ? w.kayit.oda : null, odaSayisi: w ? Object.keys(w.rooms || w.gezilen || {}).length : 0,
      adlar: w && Array.isArray(w.adlar) ? w.adlar.length : 0, zaman: w && typeof w.zaman === 'string' ? w.zaman : null, adim: typeof s.step === 'number' ? s.step : 0,
      perde: h && typeof h.perde === 'number' ? h.perde : 1, sure, sureEksik: !!(w && w.sureEksik), fate: nesne(s.fate) };
  },
  /* ---------------- sil, baştan başla, kopyala, geri al: hepsi { ok, hata, yuva } döndürür; ham metin birebir taşınır ---------------- */
  YER_YOK: 'Depolama dolu: yedek yazılamadı, hiçbir şey silinmedi.',
  silinenler() { try { const L = JSON.parse(this.store.get(this.SILINEN) || '[]'); return Array.isArray(L) ? L.filter(x => x && typeof x.ham === 'string' && x.yuva >= 1 && x.yuva <= this.YUVA_SAYISI) : []; } catch (_) { return []; } },
  sonSilinen() { const L = this.silinenler(), x = L[L.length - 1]; return x ? { yuva: x.yuva, ozet: this.ozetHam(x.ham) } : null; },
  yedekle(n, ham) {
    const yeni = { yuva: n, ham, zaman: this.zaman() }, dene = L => { const m = JSON.stringify(L); return this.store.set(this.SILINEN, m) && this.store.get(this.SILINEN) === m; };
    return dene([...this.silinenler(), yeni].slice(-this.SILINEN_MAX)) || dene([yeni]);          // yer yoksa daha eski silinenlerden vazgeçilir
  },
  bosYuva() { for (let n = 1; n <= this.YUVA_SAYISI; n++) if (this.ozet(n).bos) return n; return 0; },
  sil(n) {
    const k = this.anahtar(n), ham = this.store.get(k); if (ham === null) return { ok: false, hata: 'Bu yuva zaten boş.' };
    if (!this.yedekle(n, ham)) return { ok: false, hata: this.YER_YOK };
    this.store.del(k); return this.store.get(k) === null ? { ok: true, yuva: n } : { ok: false, hata: 'Kayıt silinemedi.' };
  },
  /* yolculuk sıfırlanır; aynı yuvadaki eski oyun ilerlemesi kalır (okunamıyorsa yuva tümden boşalır) */
  bastan(n, simdiki) {
    const k = this.anahtar(n), ham = simdiki || this.store.get(k); if (ham === null) return { ok: true, yuva: n };
    if (!this.yedekle(n, ham)) return { ok: false, hata: this.YER_YOK };
    const o = this.ozetHam(ham); if (o.bozuk || o.gelecek || o.bos) { this.store.del(k); return { ok: true, yuva: n }; }
    const s = JSON.parse(ham); for (const a of ['world', 'dunya', 'fate', 'fac', 'rupt', 'shards', 'hikaye']) delete s[a];
    return this.store.set(k, JSON.stringify(s)) ? { ok: true, yuva: n } : { ok: false, hata: 'Yuva yazılamadı; eski kayıt duruyor.' };
  },
  kopyala(n) {
    const ham = this.store.get(this.anahtar(n)), m = this.bosYuva(); if (ham === null) return { ok: false, hata: 'Bu yuva boş.' };
    if (!m) return { ok: false, hata: 'Boş yuva yok. Kopyalamak için önce bir yuvayı sil.' };
    return this.store.set(this.anahtar(m), ham) ? { ok: true, yuva: m } : { ok: false, hata: 'Depolama dolu: kopya yazılamadı.' };
  },
  geriAl() {
    const L = this.silinenler(), x = L.pop(); if (!x) return { ok: false, hata: 'Silinen kayıt yok.' };
    const m = this.ozet(x.yuva).bos ? x.yuva : this.bosYuva(); if (!m) return { ok: false, hata: 'Boş yuva yok. Silinen kayıt yedekte duruyor; önce bir yuva boşalt.' };
    if (!this.store.set(this.anahtar(m), x.ham)) return { ok: false, hata: 'Depolama dolu: geri yazılamadı. Silinen kayıt yedekte duruyor.' };
    if (L.length) this.store.set(this.SILINEN, JSON.stringify(L)); else this.store.del(this.SILINEN);
    return { ok: true, yuva: m, eski: x.yuva };
  },
  bellegiTazele() { if (typeof Game === 'object') { const m = Game.save.muted; Game.save = this.yukle(); Game.save.muted = m; } },
};
Kayit.yuva = Kayit.yuvaOku();
