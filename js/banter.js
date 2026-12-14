'use strict';
/* Yıldız Taşı: telsiz atışmaları. Daha seyrek, daha komik, daha karmaşık.
   - Rastgele olay konuşmaları arasında en az QUIP_GAP kare (~35 sn) beklenir. Kısımların kendi konuşmaları ve önemli olaylar ayrıdır.
   - Her olayın 2-4 satırlık atışmaları var. Kim öndeyse ona göre seçilir; aynı atışma kolay kolay tekrar etmez.
   - Satır: [konuşan, metin]. Konuşan: '@' öndeki kahraman, '*1' ve '*2' iki farklı arkadaş, ya da bir karakter kimliği.
   - Atışmanın ilk öğesi koşul olabilir: { lead: 'mete' } öndeki Mete ise, { not: 'mete' } öndeki Mete değilse,
     { min: { olum: 3 } } sayaç en az 3 ise, { ch: '2' } yalnızca 2. bölümde.
   - Yer tutucular: {ad} öndekinin adı, {lakap} öndekinin lakaplarından biri, {n} olayın sayacı, {a1} *1'in adı. */
const QUIP_GAP = 2100;
const LAKAP = {
  goko: ['Pilot', 'Kartal Göz', 'Bulut Prensi', 'Gözlüklü Kartal'],
  eftu: ['Turbo', 'Kronometre', 'Fırtına Bacak', 'Rüzgârgülü'],
  mete: ['Koca Yürek', 'Buzdolabı', 'Avokado Avcısı', 'Dev Kaşık'],
  esref: ['Profesör', 'Teorisyen', 'Yüzde Seksen Yedi', 'Doktor Teori'],
};
const BANTER = {
  start: [
    [{ ch: '1' }, ['*1', '{lakap} önde. Herkes bir adım geride dursun, çünkü {ad} şimdi gösteriş yapacak.'], ['@', 'Gösteriş değil, liderlik.'], ['*2', 'Liderlik, gösterişin pahalı hali.']],
    [{ lead: 'eftu' }, ['eftu', 'Kronometreyi başlattım. Bu kısmı herkes benim hızımda geçecek.'], ['mete', 'Benim hızım şu an "yemek arası" modunda.'], ['eftu', 'O mod kaldırıldı.']],
    [{ lead: 'mete' }, ['mete', 'Başlamadan bir soru: bu kısımda yemek molası var mı?'], ['esref', 'Hesapladım: yok.'], ['mete', 'Hesabını yeniden yap. Bu sefer acıkmış biri gibi.']],
    [{ lead: 'goko' }, ['goko', 'Ben öndeyken hiçbir şey ters gitmez.'], ['*1', 'Geçen sefer bir kuşa çarptın.'], ['goko', 'O kuş bana çarptı. Arada büyük fark var.']],
    [{ lead: 'esref' }, ['esref', 'Bu kısım için üç plan hazırladım. A planı: koşmak. B planı: zıplamak.'], ['*1', 'C planı?'], ['esref', 'Panik yapmak. Ama bilimsel olarak.']],
    [{ ch: '2' }, ['mete', 'Mağara yine karanlık. Kimse elimi bırakmasın.'], ['*1', 'Mete, şu an tuttuğun el benim değil.'], ['mete', 'O zaman... kimin?'], ['yanki', '...kimin? ...kimin?']],
    [{ ch: '3' }, ['goko', 'Gökyüzündeyiz. Burası benim evim.'], ['eftu', 'Evin biraz rüzgârlı.'], ['goko', 'Havalı evler rüzgârlı olur.']],
    [{ ch: '4' }, ['esref', 'Kulede yüz kırk iki basamak olduğunu hesapladım.'], ['mete', 'Her basamakta bir kurabiye olsa...'], ['eftu', 'Kuleye kurabiyeyle tırmanılmaz Mete.'], ['mete', 'Denenmedi ki.']],
    [{ min: { aclik: 4 } }, ['mete', 'Açlık seviyem: {n}. Bu sabah bir bulutu pamuk şeker sandım.'], ['*1', 'Mete, o bulut Duman\'dı.'], ['duman', '(telsizden) Hâlâ ısırık izim var!']],
    [{ min: { aclik: 7 } }, ['mete', 'Açlık seviyem {n} oldu. Artık avokadolara isim koyuyorum. Bu Ayşe, bu Hüseyin.'], ['esref', 'Onları yemeyecek misin?'], ['mete', 'Artık arkadaşız. Çok karışık bir durum.']],
  ],
  hurt: [
    [['*1', '{lakap}, o sis sana sarıldı mı yoksa saldırdı mı?'], ['@', 'İkisi birden. Çok samimi bir yaratıktı.']],
    [{ lead: 'mete' }, ['*1', 'Mete, düşmana "pardon" demeyi bırakırsan belki sana vurmaz.'], ['mete', 'Kibarlık bedavadır.'], ['*2', 'Kalpler bedava değil ama.']],
    [{ lead: 'goko' }, ['goko', 'Bunu bilerek yaptım. Hasar almak... karakter gelişimi.'], ['*1', 'Bir kalbin gitti Göko.'], ['goko', 'Havalı bir şekilde gitti ama.']],
    [{ lead: 'eftu' }, ['eftu', 'Beni yakalayan ilk yaratık! Tebrikler. Bir daha olmayacak.'], ['esref', 'İstatistik "olacak" diyor.'], ['eftu', 'İstatistik çok yavaş.']],
    [{ lead: 'esref' }, ['esref', 'Bu yaratık hesaplarımda yoktu.'], ['*1', 'Hesaplarında hangi yaratık vardı?'], ['esref', 'Daha kibar olanlar.']],
    [['*1', 'Durum raporu {lakap}?'], ['@', 'Bir kalbim eksik, gururum tam.'], ['*2', 'Gururun da biraz çizildi bence.']],
  ],
  lowhp: [
    [['*1', '{ad}, tek kalbin kaldı. Lütfen onu kimseye verme.'], ['@', 'Çok romantik oldu ama tamam.']],
    [{ not: 'esref' }, ['esref', 'Tek kalple hayatta kalma ihtimalin yüzde 43. Ama ben senin için yüzde 44 diyorum.'], ['@', 'O yüzde 1 nereden çıktı?'], ['esref', 'Arkadaşlık bonusu.']],
    [{ not: 'mete' }, ['mete', '{ad}, son kalbine avokadoya bakar gibi bak. Değerli, yeşil ve kırılgan.'], ['*1', 'Kalpler yeşil değil Mete.'], ['mete', 'Benimki biraz yeşil.']],
  ],
  pit: [
    [['*1', '{ad} yerçekimini test etti. Sonuç: çalışıyor.'], ['*2', 'Bilim adına bir kez daha denemesine gerek yok.']],
    [{ min: { cukur: 2 }, not: 'eftu' }, ['eftu', 'Bu kısımdaki {n}. çukurun. Saydım, çünkü bekliyordum.'], ['@', 'Bekleme!'], ['eftu', 'Beklemek benim için çok zor, biliyorsun.']],
    [{ lead: 'goko' }, ['goko', 'Uçabileceğimi sandım.'], ['*1', 'Her seferinde sanıyorsun.'], ['goko', 'Bir gün haklı çıkacağım ve hepiniz özür dileyeceksiniz.']],
    [{ lead: 'mete' }, ['mete', 'Çukurda yemek yoktu. Bu kadar derin bir çukurda en azından bir sandviç beklerdim.'], ['*1', 'Çukurlar sandviç dağıtmaz Mete.'], ['mete', 'Belki dağıtmalılar.']],
    [{ lead: 'esref' }, ['esref', 'Çukurun derinliğini ölçmek istedim. Bilim için.'], ['*1', 'Ölçtün mü?'], ['esref', 'Çok derin. Kesin sonuç.']],
  ],
  death: [
    [['*1', 'Merak etme {lakap}, fenere dönüyoruz. Telsiz kayıtlarını sileceğim.'], ['*2', 'Ben kopyasını aldım.'], ['@', 'Neden?!'], ['*2', 'Hatıra.']],
    [{ lead: 'eftu' }, ['*1', 'Eftu, en hızlı geri dönen sensin. Ama en hızlı düşen de sensin.'], ['eftu', 'Ben her şeyi hızlı yaparım. Düşmek dahil.']],
    [{ min: { olum: 3 } }, ['esref', 'Bu kısımda {n}. kez fenerden başlıyoruz. Fener bizi tanımaya başladı.'], ['mete', 'Bu kadar çalışınca fener de acıkmıştır.'], ['*1', 'Fenerler acıkmaz Mete.'], ['mete', 'Sen hiç fenere sordun mu?']],
    [{ lead: 'esref' }, ['esref', 'Bu bir yenilgi değil, veri toplama süreci.'], ['*1', 'Ne kadar veri lazım?'], ['esref', 'Sanırım bir tane daha. Ya da on.']],
    [{ lead: 'mete' }, ['*1', 'Mete düştü!'], ['mete', 'Düşmedim, yere sarıldım. Yer de bana sarıldı.']],
    [{ lead: 'goko' }, ['*1', 'Göko, o iniş havalı değildi.'], ['goko', 'Sizin göremediğiniz bir açıdan çok havalıydı.']],
  ],
  kill: [
    [['*1', 'Sis yaratıkları {ad} hakkında kendi aralarında dedikodu yapıyor olmalı.'], ['agac', '(uzaktan) Yapıyorlar. Ben söylemedim ama.']],
    [{ lead: 'mete' }, ['mete', 'Hepsi puf diye dağılıyor. Pamuk şeker gibi. Şimdi canım pamuk şeker çekti.'], ['*1', 'Her şey sana yemek mi hatırlatıyor?'], ['mete', 'Evet. Sen de bana kurabiyeyi hatırlatıyorsun.'], ['*1', '...Teşekkürler?']],
    [{ lead: 'goko' }, ['goko', 'Gördünüz mü? Kusursuz. Kimse kayıt aldı mı?'], ['esref', 'Aldım. Ama mikrofon açıktı, "ay ay ay" diye bağırışların da var.']],
    [{ lead: 'eftu' }, ['eftu', 'Üç sis, dört saniye. Rekor!'], ['*1', 'Kim sayıyor?'], ['eftu', 'Ben. Her zaman ben.']],
    [{ lead: 'esref' }, ['esref', 'Terliğin vuruş açısı tam 45 derece. Melisa bu açıyı bilerek mi tasarladı?'], ['melisa', '(telsizden) Ben sadece fırlatırım tatlım.']],
  ],
  combo: [
    [{ not: 'eftu' }, ['eftu', 'Kombo! Ben olsam daha hızlı yapardım. ...Ama fena değil.']],
    [{ not: 'goko' }, ['goko', 'Havada üçlü! Bunu yıldızlar gördü.'], ['mete', 'Yıldızlar şu an sisin arkasında Göko.'], ['goko', 'Hissettiler.']],
    [{ not: 'esref' }, ['esref', 'Kombo katsayısı: muhteşem bölü harika. Yani çok iyi.'], ['*1', 'Bu bir sayı değil Eşref.'], ['esref', 'Duygusal bir sayı.']],
  ],
  big: [
    [{ not: 'mete' }, ['mete', 'DEV AVOKADO! Benim mi? Ekibin mi? Benim mi?'], ['*1', 'Ekibin.'], ['mete', 'Ekip adına ben saklarım.'], ['*2', 'Geçen sefer de öyle demiştin, avokado kayboldu.']],
    [{ not: 'esref' }, ['esref', 'Bu avokadonun yüzü var ve gülümsüyor. Bilim bunu açıklayamaz. Biraz da korkuyorum.']],
    [{ lead: 'goko' }, ['goko', 'Dev avokado yakalandı! Pozumu gördünüz mü? Tekrar yapayım mı?'], ['eftu', 'Yapma.']],
  ],
  idle: [
    [{ lead: 'eftu' }, ['eftu', 'Durduk. Neden durduk? Kim durdu? Ben mi? Ben hiç durmam!'], ['*1', 'Durdun Eftu.'], ['eftu', 'Bu bir... taktiksel bekleme.']],
    [{ not: 'mete' }, ['mete', 'Mola mı? Harika. Dört sandviç getirdim: ikisi benim, ikisi de benim.'], ['*1', 'Hepsi senin yani.'], ['mete', 'Paylaşmak üzerine çalışıyorum.']],
    [{ not: 'goko' }, ['goko', '{ad} poz veriyor. Biri resmini çizsin.'], ['@', 'Poz vermiyorum, düşünüyorum.'], ['goko', 'Düşünürken poz veriyorsun.']],
    [{ not: 'esref' }, ['esref', 'Beklerken yeni bir icat tasarladım: Otomatik Yürütücü.'], ['*1', 'Ne işe yarıyor?'], ['esref', 'Seni yürütüyor. Ama önce onu senin yürütmen lazım.']],
  ],
  reflect: [[['*1', 'Sis topunu terlikle geri gönderdi! Melisa bunu duysa gözleri dolardı.'], ['melisa', '(telsizden) Doldu bile.']]],
  empty: [[['esref', 'Depo boş! Sabırlı ol, kendiliğinden dolar. Bilim aceleyi sevmez.'], ['eftu', 'Ben severim.'], ['esref', 'Biliyoruz Eftu.']]],
  pogo: [[['eftu', 'Terlikle havada sekmek mi? Hiç mantıklı değil. Çok hoşuma gitti.'], ['esref', 'Teknik adı "terlik sekmesi". Az önce koydum.']]],
  upkill: [[['esref', 'Yukarı nişan! Açı 90 derece, isabet yüzde yüz!'], ['goko', 'Ben zaten hep yukarı bakarım. Gökyüzü insanıyım.'], ['mete', 'Ben de yukarı bakarım. Avokado ağaçları yüksek.']]],
  glide: [[{ lead: 'goko' }, ['goko', 'Süzülüyorum! Gördünüz mü? SÜZÜLÜYORUM!'], ['eftu', 'Biraz da hızlan.'], ['goko', 'Süzülmek hız değil, sanattır.']]],
  flyhint: [[['esref', 'Uçan düşman! {tus:yukari} ile {tus:saldir} tuşuna bas, yukarı vur. Yön tuşuyla birlikte basarsan çapraz gider.'], ['mete', 'Havadayken {tus:asagi} ile {tus:saldir} tuşuna basarsan terlikle aşağı vurup sekersin. Bunu ben keşfettim.'], ['esref', 'Ben keşfettim.']]],
};

Object.assign(Play.prototype, {
  banterOk(ex) {
    const c = typeof ex[0] === 'object' && !Array.isArray(ex[0]) ? ex[0] : null;
    if (!c) return true;
    const lead = this.p.id;
    if (c.lead && c.lead !== lead) return false;
    if (c.not && c.not === lead) return false;
    if (c.ch && this.levelId[0] !== c.ch) return false;
    if (c.min) for (const k in c.min) if ((this.banterCount(k) || 0) < c.min[k]) return false;
    return true;
  },
  banterCount(k) { return k === 'aclik' ? (this.g.save.memo || {}).aclik : (this.cnt || {})[k]; },
  resolveBanter(ex, counter) {
    const lead = this.p.id, me = CHARS.find(c => c.id === lead);
    const fr = CHARS.filter(c => c.id !== lead).sort(() => Math.random() - 0.5);
    const lk = LAKAP[lead][(Math.random() * LAKAP[lead].length) | 0], n = counter ? this.banterCount(counter) : '';
    return ex.filter(Array.isArray).map(([w, s]) => {
      const who = w === '@' ? lead : w === '*1' ? fr[0].id : w === '*2' ? fr[1].id : w;
      return [who, s.replace(/\{ad\}/g, me.name).replace(/\{lakap\}/g, lk).replace(/\{n\}/g, n).replace(/\{a1\}/g, fr[0].name)];
    });
  },
  chatter(lines) { if ((this.bossChat || 0) > 0) return; this.bossChat = 900; this.queue(lines); },
});
{
  const COUNTER = { pit: 'cukur', death: 'olum', start: 'aclik' };
  const initC = Play.prototype.initCombat, updQ = Play.prototype.updateQuips, haz = Play.prototype.hazard, lose = Play.prototype.loseLife, def = Play.prototype.defeat;
  Play.prototype.initCombat = function () {
    initC.call(this);
    this.cnt = { cukur: 0, olum: 0 }; this.quipGap = 0; this.bossChat = 0;
    const S = this.g.save; S.memo = S.memo || {}; S.memo.aclik = (S.memo.aclik || 0) + 1;
    this.g.banterUsed = this.g.banterUsed || new Set();
  };
  Play.prototype.event = function (name, chance = 1, limit = 2) {
    const urgent = name === 'flyhint';
    if (!urgent && (this.quipGap > 0 || this.quip || this.quips.length)) return;
    const used = this.evCount[name] || 0;
    if (used >= limit || Math.random() > chance) return;
    const pool = BANTER[name];
    if (!pool) {                      // eski tek satırlık havuzlar (kapı, anahtar, kalkan, silah bulma)
      const old = QUIPS[name];
      if (!old) return;
      this.evCount[name] = used + 1; this.queue([old[(Math.random() * old.length) | 0]]); this.quipGap = QUIP_GAP; return;
    }
    const ok = pool.filter(ex => this.banterOk(ex));
    if (!ok.length) return;
    const U = this.g.banterUsed, fresh = ok.filter(ex => !U.has(ex)), from = fresh.length ? fresh : ok;
    const special = from.filter(ex => typeof ex[0] === 'object' && !Array.isArray(ex[0]));
    const ex = special.length && Math.random() < 0.6 ? special[(Math.random() * special.length) | 0] : from[(Math.random() * from.length) | 0];
    U.add(ex); if (!fresh.length) for (const e of ok) U.delete(e);
    this.evCount[name] = used + 1;
    this.queue(this.resolveBanter(ex, COUNTER[name]));
    this.quipGap = QUIP_GAP;
  };
  Play.prototype.updateQuips = function () {
    const before = this.lvQuips.filter(q => q.done).length;
    if (this.quipGap > 0) this.quipGap--;
    if (this.bossChat > 0) this.bossChat--;
    updQ.call(this);
    if (this.lvQuips.filter(q => q.done).length > before) this.quipGap = Math.max(this.quipGap, QUIP_GAP);
    const p = this.p, M = this.g.save.memo;
    if (!this.flyHinted && (M.flyhint || 0) < 2 && !p.dead) {
      const near = this.lv.enemies.find(e => e.alive && !e.boss && 'byer'.includes(e.type) && Math.abs(e.x - p.x) < 90 && e.y < p.y - 12);
      if (near) { this.flyHinted = true; M.flyhint = (M.flyhint || 0) + 1; this.event('flyhint', 1, 1); }
    }
    if (p.gliding && !this.evCount.glide) this.event('glide', 1, 1);
  };
  Play.prototype.hazard = function () { if (!this.p.dead) this.cnt.cukur++; haz.call(this); };
  Play.prototype.loseLife = function () { this.cnt.olum++; lose.call(this); };
  Play.prototype.defeat = function (e, dir, stomp) {
    const p = this.p, wasAlive = e.alive;
    def.call(this, e, dir, stomp);
    if (wasAlive && !e.alive && 'byer'.includes(e.type) && (p.aimKind === 'up' || p.aimKind === 'diag') && p.atkPose > 0) this.event('upkill', 1, 1);
  };
}
/* Boss'ların rastgele lafları da seyrelsin (önemli replikler etkilenmez) */
for (const B of [Boss, PusBoss]) {
  const s = B.prototype.say;
  B.prototype.say = function (P, k) { if ((P.bossChat || 0) > 0) return; P.bossChat = 900; s.call(this, P, k); };
}
