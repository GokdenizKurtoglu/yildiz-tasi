'use strict';
/* Yıldız Taşı: kalıcı hafıza sistemi (Oturum 8).
   Oyunda gerçekten yaşanan önemli olayları kayda yazar ve bunları doğru anda diyaloglarda kullanır.
   Kayıt: save.mem = { v, lv: {kısım: sayaçlar}, boss: {boss: sonuçlar}, ep: [önemli anlar], ch: [seçim geçmişi], alis: {}, said: {} }
   Kurallar: aynı an bir kez kaydedilir, listeler sınırlıdır, eski kayıtlarda eksik alanlar sessizce oluşturulur,
   bir replik yalnızca koşulunu sağlayan gerçek bir kayıt varsa söylenir. */

const MEM = {
  get() {
    const S = Game.save;
    let m = S.mem;
    if (!m || typeof m !== 'object') m = S.mem = {};
    m.v = 1; m.lv = m.lv || {}; m.boss = m.boss || {}; m.ep = Array.isArray(m.ep) ? m.ep : []; m.ch = Array.isArray(m.ch) ? m.ch : [];
    m.alis = m.alis || {}; m.said = m.said || {};
    return m;
  },
  lv(id) { const m = this.get(); return m.lv[id] || (m.lv[id] = { olum: 0, cukur: 0, spot: {}, gizli: 0, dev: 0, sandik: 0, kalkan: 0, sure: 0, bitti: 0 }); },
  boss(k) { const m = this.get(); return m.boss[k] || (m.boss[k] = { gor: 0, yen: 0, olum: 0, ilkte: 0, silah: {} }); },
  /* önemli an: aynı tür ve aynı kısım bir kez; en çok 40 an */
  ep(k, lv, d = 0) {
    const m = this.get();
    if (m.ep.some(e => e.k === k && e.lv === lv)) return false;
    m.ep.push({ k, lv, d, s: Game.save.step }); if (m.ep.length > 40) m.ep.shift();
    return true;
  },
  past(k) { const s = Game.save.step; return this.get().ep.filter(e => e.k === k && e.s < s); },   // yalnız önceki adımlarda yaşanmış olanlar
  said(id) { return this.get().said[id] || 0; },
  mark(id) { const m = this.get(); m.said[id] = (m.said[id] || 0) + 1; const keys = Object.keys(m.said); if (keys.length > 300) delete m.said[keys[0]]; },
  lvName(id) { return (LEVELS[id] && LEVELS[id].name) || id; },
  topWeapon(silah) { let best = null, n = 0; for (const k in silah) if (silah[k] > n) { n = silah[k]; best = k; } const W = WEAPONS.find(w => w.id === best); return W ? W.name : 'terlik'; },
  /* replik seçimi: konuşanın havuzundan en az söyleneni */
  line(id, who, pool, ctx) {
    if (!pool || !pool.length) return null;
    let k = 0, low = 1e9;
    pool.forEach((_, i) => { const n = this.said(`${id}.${who}.${i}`); if (n < low) { low = n; k = i; } });
    this.mark(`${id}.${who}.${k}`);
    return [who, pool[k].replace(/\{(\w+)\}/g, (_, v) => ctx[v] !== undefined ? ctx[v] : '')];
  },
  /* bir olay için iki farklı kahramanın kendi yorumu (öndeki kahraman konuşmaz) */
  exchange(E, ctx, exclude, n = 2) {
    const who = CHARS.map(c => c.id).filter(c => c !== exclude && E.lines[c]).sort(() => Math.random() - 0.5).slice(0, n);
    const me = CHARS.find(c => c.id === exclude);
    ctx = Object.assign({ ad: me ? me.name : '' }, ctx);
    const out = (E.pre ? [E.pre(ctx)].filter(Boolean) : []).concat(who.map(w => this.line(E.id, w, E.lines[w], ctx)).filter(Boolean));
    this.mark(E.id);
    return out;
  },
  /* koşulu sağlayan en öncelikli kayıt */
  pick(list, exclude) {
    const opts = [];
    for (const E of list) { if (this.said(E.id) >= (E.max || 1)) continue; const ctx = E.need(this); if (ctx) opts.push([E, ctx]); }
    if (!opts.length) return null;
    opts.sort((a, b) => (b[0].pri || 0) - (a[0].pri || 0) || this.said(a[0].id) - this.said(b[0].id));
    return opts[0];
  },
};

/* ---------- Önceki kısımlarda yaşananlara gönderme (kısım başı telsizi ve hikâye sahneleri) ---------- */
const lastPast = (k) => { const L = MEM.past(k); return L[L.length - 1]; };
const MEM_PAST = [
  { id: 'sandik', pri: 6, max: 2, need: M => { const e = lastPast('sandik'); return e && { lv: M.lvName(e.lv) }; }, lines: {
    goko: ['Bu sefer sandığı uçurumdan uzak tutmayı deneyelim, ne dersin?', '{lv}\'deki sandığı hatırlıyor musun? Aşağıya giderken bana el salladı sanki.'],
    eftu: ['Ben hâlâ {lv}\'de uçurumdan düşen o sandığı düşünüyorum. Belki aşağıda yeni bir hayat kurmuştur.'],
    mete: ['{lv}\'de düşen sandığın içinde yemek yoktu zaten. Çok da önemli değil. ...Değil mi?'],
    esref: ['{lv}\'deki sandık hesabı: kenara çok hızlı ittin. Kenara yaklaşınca dur, sandık kendi kayar.'] } },
  { id: 'cukur3', pri: 5, max: 2, need: M => { const e = lastPast('ayni_cukur'); return e && { lv: M.lvName(e.lv), n: e.d }; }, lines: {
    goko: ['{lv}\'deki o çukuru hatırlıyor musun? Aynı yere {n} kere. Ben olsam bir kere düşer, ikincide uçardım.'],
    eftu: ['{lv}\'deki çukura düşüşleri saydım: {n}. Bugün sıfır olsun, olur mu?'],
    mete: ['{lv}\'deki çukurun dibinde avokado mu vardı? Bu kadar ısrar ettiysen vardır diye düşündüm.'],
    esref: ['{lv}\'deki çukur: zıplamaya bir kare geç basıyordun. Bugün bir kare erken bas. Bilim böyle ilerler.'] } },
  { id: 'gizli', pri: 4, max: 2, need: M => { const e = lastPast('gizli'); return e && { lv: M.lvName(e.lv) }; }, lines: {
    goko: ['{lv}\'deki gizli kutuyu bulan kahraman burada mı? Evet. Benim takımımda.'],
    eftu: ['{lv}\'deki gizli kutu güzeldi ama bulmak için duvarlara çok kafa attık. Bu sefer hızlı bulalım.'],
    mete: ['{lv}\'deki gizli kutudan avokado çıkmıştı. Burada da duvarlara bakalım, belki tatlı çıkar.'],
    esref: ['Hatırlatma: {lv}\'deki gizli kutuyu gözlüklerim göstermişti. Bu kısımda da her duvara güvenme.'] } },
  { id: 'olumcok', pri: 3, max: 2, need: M => { const lvs = Object.keys(M.get().lv).filter(k => M.get().lv[k].olum >= 3 && k !== Game.levelId); const k = lvs[lvs.length - 1]; return k && { lv: M.lvName(k), n: M.get().lv[k].olum }; }, lines: {
    goko: ['{lv}\'de zorlandık ama geçtik. Bu takım pes etmez. Ben de etmem. Özellikle ben.'],
    eftu: ['{lv}\'de {n} kere fenerden başladık. O rekoru bugün kırmayalım. Yani tersinden kıralım.'],
    mete: ['{lv}\'de çok düştük ama her seferinde kalktık. Bugün de öyle olacak. Bir de sandviç var.'],
    esref: ['{lv} verisi: {n} deneme. Öğrenme eğrisi yükseliyor. Bugün daha az olacak, eminim. Yüzde seksen yedi.'] } },
  { id: 'hizli', pri: 3, max: 1, need: M => { const e = lastPast('hizli'); return e && { lv: M.lvName(e.lv) }; }, lines: {
    goko: ['{lv}\'deki hızımız efsaneydi. Eftu bile takdir etti. Bunu kimse unutmasın.'],
    eftu: ['{lv}\'yi rekor sürede bitirmiştik. O hissi özledim. Tekrar yapalım!'],
    mete: ['{lv}\'yi o kadar hızlı geçtik ki atıştıracak vakit bulamadım. Bu sefer biraz yavaş, lütfen.'] } },
  { id: 'dev', pri: 2, max: 2, need: M => { const L = MEM.past('dev'); return L.length >= 2 && { n: L.length, lv: M.lvName(L[L.length - 1].lv) }; }, lines: {
    goko: ['{n} kısımda dev avokado bulduk. Koleksiyonumuz büyüyor. Benim sayemde demeyeceğim. ...Biraz benim sayemde.'],
    mete: ['Şu ana kadar {n} kısımda dev avokado bulduk. Hepsinin yüzünü hatırlıyorum. {lv}\'deki bana göz kırptı.'],
    esref: ['Dev avokadoların yüzü var. {n} örnek inceledim, hâlâ açıklayamıyorum.'] } },
  { id: 'sekme', pri: 2, max: 1, need: M => lastPast('terlik_sekme') && {}, lines: {
    goko: ['Terlikle havada sekmeyi ilk ben gördüm, söyleyeyim. Sen yaptın ama ben gördüm.'],
    eftu: ['O terlik sekmesi çok hızlıydı. Bir daha yap. Ama bu sefer ben izlerken.'],
    esref: ['Terlik sekmesi: kuvvet aşağı, tepki yukarı. Newton gurur duyardı.'] } },
  { id: 'sektirme', pri: 2, max: 1, need: M => lastPast('geri_sektirme') && {}, lines: {
    goko: ['Sis topunu terlikle geri yollamıştın ya. O an tarihe geçti. Ben şahidim.'],
    mete: ['Sis topunu geri yolladığında alkışlayacaktım. Elimde sandviç vardı, yapamadım.'],
    esref: ['Sis topunu geri sektirmek: açı ve zamanlama. Melisa\'nın terliği bunun için yapılmış.'] } },
  { id: 'tink', pri: 4, max: 2, need: M => { const e = lastPast('kalkan_tink'); return e && { lv: M.lvName(e.lv), n: e.d }; }, lines: {
    goko: ['{lv}\'de şövalyelere önden vurmak cesurcaydı. Ama işe yaramadı. Cesaret de bazen arkadan dolanır.'],
    eftu: ['TINK sesini artık rüyamda duyuyorum. Şövalyelerin arkasından dolanalım lütfen.'],
    esref: ['Hatırlatma: {lv}\'de kalkana önden {n} kere vurduk. Arkadan dolan ya da Işık Feneri kullan.'] } },
  { id: 'bossyen', pri: 5, max: 1, need: M => { const b = Object.entries(M.get().boss).filter(([k, v]) => v.yen && v.olum >= 2 && !BOSS_IN[Game.levelId]); const x = b[b.length - 1]; return x && { boss: BOSS_NAME[x[0]], n: x[1].olum + 1, silah: M.topWeapon(x[1].silah) }; }, lines: {
    goko: ['{boss} için {n} kere denemiştik ama yendik. O günden beri biraz daha havalıyım.'],
    eftu: ['{boss} savaşında {n} kere baştan başladık. Bir daha olmasın, zamanım değerli.'],
    mete: ['{boss} savaşından sonra çok acıkmıştım. Şimdi de acıktım ama bu alakasız.'],
    esref: ['{boss} karşısında en çok {silah} kullandık. Yeni yerlerde de işe yarayabilir.'] } },
];
const BOSS_NAME = { duman: 'Çavuş Duman', ruzgar: 'Rüzgâr Kardeşler', pus: 'Kont Pus' };
const BOSS_IN = { '2-3': 'duman', '3-3': 'ruzgar', '4-3': 'pus' };

/* ---------- Aynı çukura tekrar tekrar düşmek ---------- */
const MEM_PIT = { id: 'cukurtekrar', max: 99, lines: {
  goko: ['Bu çukurla aranızda özel bir bağ mı var? Yine geldin.', 'Bu sefer ben olsam süzülürdüm. Sen biraz daha erken zıpla, yeter.'],
  eftu: ['Aynı çukur. Yine. Ben burada bekliyorum ve beklemek benim en sevmediğim şey.', 'Çukurun önünde dur, nefes al, sonra zıpla. Bir saniye! Fazla değil!'],
  mete: ['Bu çukurun dibinde yemek yok, kontrol ettim. Yani sen kontrol ettin. Birkaç kere.', 'Bir mola verelim mi? Çukura bakarken bir şey atıştırırız, sonra geçeriz.'],
  esref: ['Analiz: kenardan geç zıplıyorsun. Bir adım erken bas, açı tamam olur.', 'Koşarak zıpla. Durup zıplarsan mesafe yetmiyor. Fizik acımasız.'] } };

/* ---------- Boss önünde düşmek ---------- */
const BOSS_TIP = { duman: 'Duman yere vurunca yerde dalga yürür. Dalga gelince zıpla, inince vur.' };
const MEM_BOSSDEATH = { id: 'bossolum', max: 999, lines: {
  goko: ['{boss} bir kere kazandı diye havaya girmesin. Rövanş bizde.', '{n}. deneme. Kahramanlar hep son denemede kazanır. Belki bu odur.'],
  eftu: ['Yine mi? {boss} karşısında {n}. kez baştan başlıyoruz. Hızlı ama dikkatli! İkisi birden!', 'Bu sefer daha az bekle, daha çok vur.'],
  mete: ['Bir mola verelim mi? Bir lokma. {boss} de bekler, değil mi?', '{n} kere düştük ama ben hâlâ buradayım. Sen de buradasın. Devam.'],
  esref: ['{ipucu}', 'Bu savaşta en çok {silah} kullandık. Olmuyorsa {tus:silah} ile başka silah dene.'] } };

/* ---------- Boss'la yeniden karşılaşma: boss oyuncuyu tanır ---------- */
const BOSS_RETRY = {
  duman: { won: ['duman', 'TEKRAR MI?! Bu sefer... bu bir tatbikat! Ezme molası sonra!'], lost: ['duman', 'Yine mi siz?! Geçen sefer {n} kere fenerden döndünüz! Kayıtlara geçtim!'] },
  ruzgar: { won: ['esinti', 'Rövanş! Rövanş! Bu sefer daha hızlıyım! Yani geçen sefer de hızlıydım ama!'], lost: ['esinti', 'Yine mi geldiniz?! Sizi {n} kere uçurdum! Hoop!'],
    flag: [['esinti_alay', ['esinti', 'Bana güldüğün günü unutmadım {ad}! Bu sefer rüzgâr senden yana değil!']]] },
  pus: { won: ['pus', 'HU-HUU? Yine mi? Ben artık iyi bir baykuşum! ...Ama savaş savaştır!'], lost: ['pus', 'HU-HUU! Geri mi döndünüz? Geçen sefer {n} kez fenere kaçtınız!'],
    flag: [['terlik_pus', ['pus', 'O terlik yine mi geldi?! Peruğum hâlâ titriyor!']]] },
};
const MEM_BOSSRETRY = { id: 'bossdonus', max: 999, lines: {
  goko: ['{boss} bizi tanıdı. Biz de onu tanıyoruz. Bu sefer farklı olacak.'], eftu: ['Bu sefer daha hızlı. Söz.'],
  mete: ['Bu sefer korkmuyorum. Yani biraz. Ama geçen seferden az.'], esref: ['Geçen sefer en çok {silah} kullandık. Planı ona göre kuralım.'] } };

/* ---------- Boss savaşından sonra hikâyede ---------- */
const MEM_BOSSSTORY = {
  duman: { many: ['duman', 'Beni yenmek için {n} kez denediniz! Asker olsanız terfi ederdiniz.'], first: ['duman', 'İlk denemede mi?! Askeri eğitimim... bir dakika, bir eğitimim var mıydı?'] },
  ruzgar: { many: ['esinti', '{n} kere geri geldiniz! Rüzgâr bile bu kadar inatçı değil!'], first: ['esinti', 'İlk seferde mi?! Bu haksızlık! Ben ısınmamıştım bile!'] },
  pus: { many: ['pus', '{n} kez geri geldiniz... Kimse benim için bu kadar uğraşmamıştı. Bu bir iltifat mı?'], first: ['pus', 'Bir seferde mi?! Hu... huu... Bu kadar mı kolaydım?'] },
};
const MEM_BOSSFRIENDS = { id: 'bosshikaye', max: 999, lines: {
  goko: ['İlk denemede! Bunu kitaplara yazsınlar. Tercihen benim adımla.|{n} deneme ama kazandık. Kazananlar pes etmeyenlerdir.'],
  eftu: ['İlk denemede ve hızlı! İşte bu!|{n} deneme. Uzun sürdü ama... tamam, gurur duyuyorum.'],
  mete: ['Bu zaferi bir ziyafetle kutlamalıyız.|{n} kere düştük, {n} kere kalktık. Bu bana sizi ne kadar sevdiğimi hatırlattı.'],
  esref: ['Sıfır hata. Kusursuz uygulama.|{n} denemenin her biri veri. Son deneme, öncekilerin toplamıydı.'] } };

/* ---------- Final: yolculuğun gerçek özeti ---------- */
const MEM_FINAL = [
  { id: 'f_olum', need: M => { const n = Object.values(M.get().lv).reduce((a, v) => a + v.olum, 0); return n >= 5 && { n }; }, lines: {
    eftu: ['Bütün yolculukta {n} kere fenerden başladık. Saydım. Hepsini. Ama her seferinde geri geldik.'],
    mete: ['{n} kere düştük ve {n} kere birbirimizi bekledik. Bence en güzel kısmı buydu.'] } },
  { id: 'f_gizli', need: M => { const n = Object.values(M.get().lv).reduce((a, v) => a + v.gizli, 0); return n >= 1 && { n }; }, lines: {
    esref: ['{n} gizli kutu bulduk. Gözlüklerimi müzeye vermeyi düşünüyorum. Ama sonra göremem.'],
    goko: ['{n} gizli kutu! Vadide saklanacak yer kalmadı.'] } },
  { id: 'f_sandik', need: M => { const n = Object.values(M.get().lv).reduce((a, v) => a + v.sandik, 0); return n >= 1 && { n }; }, lines: {
    eftu: ['Uçurumdan düşen {n} sandığımız var. Bence aşağıda bir sandık köyü kurdular.'],
    mete: ['Düşen sandıklar için bir dakikalık saygı. ...İçlerinde yemek yoktu ama yine de.'] } },
  { id: 'f_dev', need: M => { const n = Object.values(M.get().lv).reduce((a, v) => a + v.dev, 0); return n >= 3 && { n }; }, lines: {
    mete: ['{n} dev avokado topladık. Tolga Hoca\'nın kitabına yetecek kadar yüz ifadesi gördüm.'] } },
];

/* ---------- Kayıt kancaları ---------- */
{
  const P0 = Play.prototype;
  const ev = P0.event;
  P0.event = function (name, chance = 1, limit = 2) {
    const p = this.p, L = MEM.lv(this.levelId);
    if (name === 'death' && this._bossDeath) return;                      // boss önündeki ölüme özel konuşma var
    if (name === 'pit') {
      L.cukur++;
      const b = Math.floor(p.x / TS / 5), n = L.spot[b] = (L.spot[b] || 0) + 1;
      if (Object.keys(L.spot).length > 30) delete L.spot[Object.keys(L.spot)[0]];
      if (n >= 3) { const e = MEM.get().ep.find(x => x.k === 'ayni_cukur' && x.lv === this.levelId); if (e) e.d = Math.max(e.d, n); else MEM.ep('ayni_cukur', this.levelId, n); }
      if (n === 3 || n === 5 || n === 8) {                                  // aynı yerde tekrar: gerçek sayıya bağlı tepki
        this.quips = []; this.quip = null;
        this.queue(MEM.exchange(MEM_PIT, { n }, p.id)); this.quipGap = QUIP_GAP; writeSave(this.g.save); return;
      }
    }
    else if (name === 'big') { L.dev++; MEM.ep('dev', this.levelId); }
    else if (name === 'reflect') MEM.ep('geri_sektirme', this.levelId);
    else if (name === 'pogo') MEM.ep('terlik_sekme', this.levelId);
    else if (name === 'spin') MEM.ep('donme', this.levelId);
    else if (name === 'shield') { L.kalkan++; if (L.kalkan >= 3) { const e = MEM.get().ep.find(x => x.k === 'kalkan_tink' && x.lv === this.levelId); if (e) e.d = L.kalkan; else MEM.ep('kalkan_tink', this.levelId, L.kalkan); } }
    else if (name === 'start') {                                            // kısım başı: önceki kısımlardan gerçek bir anı
      const hit = MEM.pick(MEM_PAST);
      if (hit && Math.random() < 0.8 && !this.quip && !this.quips.length) { this.queue(MEM.exchange(hit[0], hit[1], p.id)); this.quipGap = QUIP_GAP; return; }
    }
    return ev.call(this, name, chance, limit);
  };
  const hb = P0.hitBlock;
  P0.hitBlock = function (tx, ty) {
    const secret = this.lv.tile(tx, ty) === 'I';
    hb.call(this, tx, ty);
    if (secret) { MEM.lv(this.levelId).gizli++; MEM.ep('gizli', this.levelId); writeSave(this.g.save); }
  };
  if (P0.updatePuzzles) {
    const up = P0.updatePuzzles;
    P0.updatePuzzles = function () {
      const L = this.lv;
      for (const c of L.crates || []) {
        if (c.y > L.h * TS + 6 && !c._fell) { c._fell = true; MEM.lv(this.levelId).sandik++; MEM.ep('sandik', this.levelId); }
        else if (c.y < L.h * TS - 16) c._fell = false;
      }
      up.call(this);
    };
  }
  /* boss savaşları: başlama, ölüm, kazanma, kullanılan silahlar */
  P0.bossGroups = function () {
    const g = [];
    if (this.bossRef) g.push(['duman', [this.bossRef]]);
    if (this.windBosses && this.windBosses.length) g.push(['ruzgar', this.windBosses]);
    if (this.pusBoss) g.push(['pus', [this.pusBoss]]);
    return g;
  };
  const upd = P0.update;
  P0.update = function () {
    upd.call(this);
    const p = this.p; if (!p) return;
    this.bossMem = this.bossMem || {};
    for (const [k, bs] of this.bossGroups()) {
      const S = this.bossMem[k] || (this.bossMem[k] = { on: false, won: false, deaths: 0, use: {} }), B = MEM.boss(k);
      if (!S.on && bs.some(b => b.state && b.state !== 'wait')) {
        S.on = true; const before = { gor: B.gor, yen: B.yen, olum: B.olum }; B.gor++;
        if (before.gor > 0) {                                               // yeniden karşılaşma: boss da arkadaşlar da hatırlar
          const R = BOSS_RETRY[k], f = (R.flag || []).find(([fl]) => Game.save.flags && Game.save.flags[fl]);
          const ln = f ? f[1] : before.yen ? R.won : before.olum ? R.lost : null, me = CHARS.find(c => c.id === p.id);
          if (ln) this.queue([[ln[0], ln[1].replace('{n}', before.olum).replace('{ad}', me.name)]].concat(MEM.exchange(MEM_BOSSRETRY, { boss: BOSS_NAME[k], silah: MEM.topWeapon(B.silah) }, p.id, 1)));
        }
        writeSave(this.g.save);
      }
      if (S.on && !S.won && bs.every(b => b.state === 'wait')) S.on = false;   // kahraman düşünce boss savaşı baştan kurar: dönüş yeni karşılaşmadır
      if (S.on && !S.won) {
        if (p.atkPose === 10 || (p.beam && this.t % 20 === 0)) { const W = this.curW(); if (W) { S.use[W.id] = (S.use[W.id] || 0) + 1; B.silah[W.id] = (B.silah[W.id] || 0) + 1; } }
        if (bs.every(b => b.state === 'defeat' || b.state === 'dead' || !b.alive)) {
          S.won = true; B.yen++; if (S.deaths === 0 && B.yen === 1 && B.olum === 0) B.ilkte = 1;
          MEM.ep('boss_' + k, this.levelId, B.olum); writeSave(this.g.save);
        }
      }
    }
  };
  const lose = P0.loseLife;
  P0.loseLife = function () {
    const p = this.p, act = Object.entries(this.bossMem || {}).find(([k, S]) => S.on && !S.won);
    MEM.lv(this.levelId).olum++;
    if (act) { const [k, S] = act, B = MEM.boss(k); S.deaths++; B.olum++; this._bossDeath = true; }
    lose.call(this);
    this._bossDeath = false;
    if (act && !this.over) {
      const [k, S] = act, B = MEM.boss(k);
      this.queue(MEM.exchange(MEM_BOSSDEATH, { boss: BOSS_NAME[k], n: B.olum + 1, silah: MEM.topWeapon(S.use), ipucu: BOSS_TIP[k] || 'Saldırı desenine bak: her saldırıdan önce kısa bir hazırlık yapıyor. O an kaç, sonra vur.' }, p.id));
    }
    writeSave(this.g.save);
  };
  const ld = Game.levelDone;
  Game.levelDone = function (r) {
    if (!this.play || this.play._memDone) return ld.call(this, r);         // bitiş her karede çağrılır; bir kez kaydet
    this.play._memDone = true;
    const L = MEM.lv(r.level), lv = LEVELS[r.level], par = lv ? (new Level(r.level).w * TS) / 0.9 : 3000;
    L.bitti++; L.sure = L.sure ? Math.min(L.sure, r.time) : r.time;
    if (r.time < par && r.deaths === 0) MEM.ep('hizli', r.level);
    writeSave(this.save);
    return ld.call(this, r);
  };
  const buy = Game.buy;
  Game.buy = function (i) { const it = SHOP[i], before = this.save.avo; buy.call(this, i); if (this.save.avo < before) { const m = MEM.get(); m.alis[it.id] = (m.alis[it.id] || 0) + 1; m.sonAlis = it.id; writeSave(this.save); } };
  const pick = DLG.pick;
  DLG.pick = function (st, o) { const m = MEM.get(); m.ch.push({ s: st.id, t: o.t.slice(0, 60) }); if (m.ch.length > 80) m.ch.shift(); return pick.call(this, st, o); };
}

/* ---------- Hikâye sahnelerindeki hafıza düğümleri: { memo: 'gecmis' | 'boss:duman' | 'final' } ---------- */
MEM.storyLines = function (key) {
  const pov = DLG.pov();
  if (key === 'gecmis') { const hit = this.pick(MEM_PAST); return hit ? this.exchange(hit[0], hit[1], pov) : []; }
  if (key.startsWith('boss:')) {
    const k = key.slice(5), B = this.get().boss[k];
    if (!B || !B.yen) return [];                                             // savaş yaşanmadıysa (ör. test atlaması) hiçbir şey söylenmez
    const first = B.ilkte && B.olum === 0, n = B.olum + 1, L = MEM_BOSSSTORY[k], out = [];
    if (first || B.olum >= 2) out.push([L[first ? 'first' : 'many'][0], L[first ? 'first' : 'many'][1].replace('{n}', n)]);
    const who = CHARS.map(c => c.id).filter(c => c !== pov).sort(() => Math.random() - 0.5)[0];
    const pair = MEM_BOSSFRIENDS.lines[who][0].split('|');
    if (first || B.olum >= 2) out.push([who, (first ? pair[0] : pair[1]).replace(/\{n\}/g, n)]);
    return out;
  }
  if (key === 'final') {
    const out = [];
    for (const E of MEM_FINAL) { const ctx = E.need(this); if (ctx && out.length < 4) out.push(...this.exchange(E, ctx, pov, 1)); }
    return out;
  }
  return [];
};
/* hafıza düğümlerini var olan sahnelere yerleştir */
SAHNE.before('ara1', 'Kırıntıları takip edelim', { memo: 'gecmis' });
SAHNE.before('magara', 'karanlığın içine ilk adımlarını', { memo: 'gecmis' });
SAHNE.after('son2', 'Küçük bulut olmak', { memo: 'boss:duman' });
SAHNE.before('bulut', 'Rüzgâr hızını ölçtüm', { memo: 'gecmis' });
SAHNE.before('son3', 'Üçüncü Yıldız Parçası!', { memo: 'boss:ruzgar' });
SAHNE.before('kule', 'yanlarında bir bulut, bir esinti', { memo: 'gecmis' });
SAHNE.before('son4', 'Dört parça Göko', { memo: 'boss:pus' });
SAHNE.before('final', 'Yıldızlara uçmak istiyordum. Ama yıldızlar buraya', { memo: 'final' });

/* ---------- NPC'ler hatırlar: yardım edildi mi, görmezden mi gelindi? ---------- */
function optPatch(id, frag, patch) {            // var olan bir seçeneğe sonradan bayrak eklemek için
  const walk = (arr) => { for (const it of arr || []) if (it && !Array.isArray(it)) {
    if (it.choice) for (const o of it.choice) { if (o.t.includes(frag)) { o.set = Object.assign({}, o.set, patch); return true; } if (walk(o.then)) return true; }
    if (walk(it.then) || walk(it.else)) return true; } return false; };
  if (!walk(STORY[id].lines)) SECIM_HATA.push(`${id} seçenek: "${frag}"`);
}
optPatch('tolga1', 'kaç yıldır postacısın', { pitircik_ilgi: 1 });
optPatch('tolga1', 'yarım sandviç', { pitircik_yardim: 1 });
for (const frag of ['Kont Pus geceleri', 'Merve\'yi gördün mü', 'Bizim hakkımızda', 'hiç meyve verdin', 'Kökleriniz', 'Tepende yuva', 'Kısaca: Kont Pus']) optPatch('ara2', frag, { agac_sordu: 1 });
SAHNE.after('mektup2', 'Yine ben! Yine mektup!',
  ['pitircik', 'Mete, sandviç için tekrar teşekkürler! Dedeme anlattım, o da "iyi insanlar" dedi.', { f: 'pitircik_yardim' }],
  ['pitircik', 'Geçen sefer bana kaç yıldır postacı olduğumu sormuştunuz. Bunu bana kimse sormamıştı. Hâlâ mutluyum.', { f: 'pitircik_ilgi', nf: 'pitircik_yardim' }],
  ['pitircik', '...Neyse. Kimse bir şey sormaz zaten. Mektubu veririm, giderim.', { nf: ['pitircik_ilgi', 'pitircik_yardim'] }]);
SAHNE.after('ara7', 'Kont Pus beni saksıya koyup',
  ['agac', 'Kuzenim Fısıltı Ağacı sizi çok sevmiş. Yıllardır kimse ona soru sormamış. Ben söylemedim ama.', { f: 'agac_sordu' }],
  ['agac', 'Kuzenim, onu dinlemeden gittiğinizi söyledi. Çok alındı. Ben de alındım, akrabalık. Ben söylemedim ama.', { nf: 'agac_sordu' }]);

/* ---------- Tolga Hoca tezgâhta hatırlar ---------- */
{
  const us = Game.u_shop;
  Game.u_shop = function () {
    if (this.shopGreet !== this.save.step) { this.shopGreet = this.save.step; MEM.greet(this); }
    us.call(this);
  };
  MEM.greet = function (G) {
    const m = MEM.get(), it = SHOP.find(s => s.id === m.sonAlis), tot = Object.values(m.alis).reduce((a, b) => a + b, 0);
    const lines = [];
    if (it) lines.push(`Geçen sefer ${it.name} almıştınız. Defterime yazmıştım. İşe yaradı mı? Yaradıysa kitaba ekleyeceğim.`);
    if (!tot && G.save.avo >= 40) lines.push(`${G.save.avo} avokado biriktirmişsiniz ama hiç harcamadınız. Kitabımda buna "sincap hali" diyoruz.`);
    if (tot >= 5) lines.push(`Bugüne kadar ${tot} şey aldınız. Kitabımın teşekkür sayfasına adınızı yazdım.`);
    if (lines.length) G.shopMsg = ['tolga', lines[(Math.random() * lines.length) | 0]];
  };
}
