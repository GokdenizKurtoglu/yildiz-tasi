'use strict';
/* Yıldız Taşı: karakterler, silahlar, konuşanlar, dükkân ve oyunun akışı.
   Hikâye metinleri story.js'te, bölüm haritaları levels.js'te. */

const CHARS = [
  { id: 'goko', name: 'Göko', color: '#4fb3ff', tag: 'Gökyüzü meraklısı',
    desc: 'Pilot gözlüğünü hiç çıkarmaz. Bir gün yıldızlara kadar uçmanın hayalini kurar.',
    skill: 'Çift Zıplama + Süzülme', skillDesc: 'Havada bir kez daha zıpla, sonra zıplamayı basılı tutup kısa süre süzül.',
    pros: ['Çift zıplamayla en yükseğe çıkar', 'Çift zıplamadan sonra süzülür', 'Havada çok iyi yön değiştirir'],
    cons: ['Yerde yavaş koşar'],
    speed: 1.45, air: 1.95, jump: 5.3, hp: 3, slide: 0.3, power: 1, stats: [2, 5, 2] },
  { id: 'eftu', name: 'Eftu', color: '#ffb627', tag: 'Rüzgârla yarışan',
    desc: 'Vadinin en hızlısı. Hep acelesi var, beklemeyi öğrenmesi gerekiyor.',
    skill: 'Atılma', skillDesc: '{tus:yetenek} ile ileri fırla. Atılırken dokunulmazsın, düşmanlar savrulur.',
    pros: ['En hızlı koşucu', 'Atılırken dokunulmaz', 'Silahları daha hızlı kullanır'],
    cons: ['Sadece 2 canı var', 'Ayağı kayar, durması zor'],
    speed: 2.25, air: 2.2, jump: 5.15, hp: 2, slide: 0.12, power: 1, quick: 1, stats: [5, 3, 2] },
  { id: 'mete', name: 'Mete', color: '#5cc26a', tag: 'Kocaman yürekli',
    desc: 'Çok güçlü ama karanlıktan biraz korkar. Her zaman acıkır, her zaman paylaşır.',
    skill: 'Yere Çakılma', skillDesc: 'Havada {tus:yetenek} ile aşağı çakıl: çatlak taşları kır, düşmanları ez.',
    pros: ['4 can, en dayanıklısı', 'Vuruşları 2 kat güçlü', 'Dikenlilere bile tepeden basar', 'Sandıkları kolayca iter'],
    cons: ['Yavaş ve alçak zıplar', 'Çürük platformlar altında hemen çöker'],
    speed: 1.4, air: 1.45, jump: 4.95, hp: 4, slide: 0.35, power: 2, stats: [2, 1, 5] },
  { id: 'esref', name: 'Eşref', color: '#a678ff', tag: 'Küçük mucit',
    desc: 'Cebinden her şey çıkar. İcatları bazen patlar ama hep bir planı vardır.',
    skill: 'Sapan', skillDesc: '{tus:yetenek} ile taş fırlat. Düşmanları ve sis toplarını uzaktan vurur.',
    pros: ['Sapanla uzaktan vurur', 'Gözlükleri gizli kutuları görür', 'Silahları daha çabuk dolar'],
    cons: ['Taşları sınırlı, torbalardan doldurur'],
    speed: 1.65, air: 1.7, jump: 5.3, hp: 3, slide: 0.3, power: 1, ammo: 6, tinker: 1, stats: [3, 3, 3] },
];
const STAT_NAMES = ['Hız', 'Zıplama', 'Güç'];

/* Silahlar: saldırı tuşuyla kullan, silah tuşuyla değiştir (tuşlar kontrol.js). max/regen: dolum deposu, cost: kullanım başına harcanan */
const WEAPONS = [
  { id: 'terlik', name: 'Terlik', color: '#ff8fae', type: 'melee', dmg: 1, cd: 16, cost: 0, max: 0, regen: 0,
    desc: 'Melisa\'nın efsanevi terliği. Yakından şaplatır, sis toplarını geri sektirir.', words: ['ŞAP!', 'PAT!', 'ŞAPP!', 'TAK!'] },
  { id: 'su', name: 'Su Tabancası', color: '#6fd3ff', type: 'shot', auto: 1, dmg: 0.5, cd: 7, cost: 1, max: 14, regen: 0.07,
    desc: 'Merve\'nin su tabancası. Basılı tut, seri sıksın. Sis suyu hiç sevmez.', words: ['FIŞŞ!', 'ŞLAP!', 'VIJ!'] },
  { id: 'cekirdek', name: 'Çekirdek Atar', color: '#d9a066', type: 'throw', dmg: 2, cd: 20, cost: 1, max: 3, regen: 0.012,
    desc: 'Avokado çekirdeği fırlatır. Ağırdır, seker, iki düşmana birden çarpar.', words: ['TONK!', 'BONK!', 'DONG!'] },
  { id: 'kepce', name: 'Kepçe-rang', color: '#e8b170', type: 'boomerang', dmg: 1, cd: 12, cost: 0, max: 0, regen: 0,
    desc: 'Mert\'in tahta kepçesi. Fırlat, geri gelsin; duvardan geçer, şalterlere uzaktan vurur.', words: ['DONK!', 'TIK!', 'KEPÇE!'] },
  { id: 'fener', name: 'Işık Feneri', color: '#ffe066', type: 'beam', dmg: 0.5, cd: 0, cost: 1.1, max: 100, regen: 0.45,
    desc: 'Eşref\'in yeni icadı. Basılı tut: ışık sisi eritir, karanlığı aydınlatır.', words: ['VIZZ!', 'PIRR!'] },
];

const SPEAKERS = {
  anlatici: { name: 'Anlatıcı', color: '#ffd23f' },
  pus: { name: 'Kont Pus', color: '#c3b6f2' },
  melisa: { name: 'Melisa', color: '#8ee06a' },
  mert: { name: 'Mert', color: '#ff9a3d' },
  merve: { name: 'Merve', color: '#ff8fae' },
  agac: { name: 'Fısıltı Ağacı', color: '#9fd08a' },
  tosun: { name: 'Tosun Dede', color: '#7fd1b9' },
  yanki: { name: 'Yankı', color: '#c9a6ff' },
  duman: { name: 'Çavuş Duman', color: '#b9b3d6' },
};
for (const c of CHARS) SPEAKERS[c.id] = { name: c.name, color: c.color };

/* Tolga Hoca'nın Avokado Tezgâhı */
const SHOP = [
  { id: 'hayat', name: 'Ekstra Hayat', desc: 'Bir hayat, bir şans daha.', price: 15, max: 9 },
  { id: 'kalkan', name: 'Sis Kalkanı', desc: 'Sonraki kısımda bir darbeyi alır.', price: 10, max: 1 },
  { id: 'kalp', name: 'Kalp Kabı', desc: 'Herkese kalıcı +1 can.', price: 45, max: 2 },
  { id: 'cekirdek', name: 'Çekirdek Atar', desc: 'Yeni silah! Seken avokado çekirdekleri.', price: 25, max: 1, weapon: 1 },
  { id: 'torba', name: 'Büyük Taş Torbası', desc: 'Eşref her kısma +4 taşla başlar.', price: 20, max: 1 },
];
const SHOP_TALK = [
  ['tolga', 'Hoş geldiniz. Avokadoyu getiren istediğini alır. Avokadosu olmayan bakar. Bakmak bedava, defterime yazmıyorum.'],
  ['melisa', 'Kalp Kabı biraz pahalı ama inanın, sisin derinlerinde işinize yarar.'],
  ['tolga', 'Çekirdek Atar\'ı bir avokado çekirdeğinin ne kadar seke bileceğini ölçerken buldum. Cevap: çok.'],
  ['merve', 'Bizim evde herkes her şeye avokado diyor. Dün Mert kediye "avokado" diye seslendi. Kedi geldi!'],
  ['mert', 'Kamyonet hazır, motor sıcak! Neden avokado hiç yalnız kalmaz? Çünkü hep bir "eş"i vardır! ...Gülmediniz.'],
  ['tolga', 'Mert, o espri kitabımda "yapılmaması gerekenler" bölümünde. Sayfa 412.'],
  ['melisa', 'Hocam, çocuklara biraz indirim yapsanız?'],
  ['tolga', 'İndirim mi? Kitabımda 1001 avokado hali var, bir tanesi bile "indirimli avokado" değil.'],
  ['tolga', 'Defterime not ettim: siz ne kadar ilerlerseniz sis o kadar geriliyor. Bu iyi bir işaret.'],
];

/* Oyunun akışı: hikâye, dükkân ve bölümler sırayla */
const FLOW = [
  { story: 'prolog' },
  { level: '1-1' },
  { story: 'ara1' },
  { shop: true },
  { level: '1-2' },
  { story: 'ara2' },
  { shop: true },
  { level: '1-3' },
  { story: 'son1', give: 'kepce' },
  { shop: true },
  { story: 'magara' },
  { level: '2-1' },
  { story: 'ara3' },
  { shop: true },
  { level: '2-2' },
  { story: 'ara4' },
  { level: '2-3' },
  { story: 'son2' },
  { shop: true },
  { story: 'bulut' },
  { level: '3-1' },
  { story: 'ara5' },
  { shop: true },
  { level: '3-2' },
  { story: 'ara6' },
  { level: '3-3' },
  { story: 'son3' },
  { end: true },
];
