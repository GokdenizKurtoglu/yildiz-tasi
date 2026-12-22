'use strict';
/* Yıldız Taşı: Göko'nun ana silahları (derinlik turu 3; GDD > 5.2 kararı değişti: Göko ana silahını değiştirebilir, diğer üç kahraman imza silahında kalır).
   Kalıcı silahlar hikâyeden, görevden ya da sırdan kazanılır (dükkândan değil); kayıt fenerinin menüsünde değiştirilir.
   Her silahın kendi dizisi (X), şarjlı vuruşu (X basılı), hava vuruşu, yukarı ve aşağı vuruşu, sesi, izi ve Bitir hareketi var; sayıları SALDIRI'da (his_ayar.js).
   Hiçbiri her durumda en iyi değil: her biri bir düşman türüne karşı öne çıkar (ustun), bir yerde zayıftır (zayif).
   Çatallı yükseltme: her silahın iki yönü var; yükseltme hakkı (catalHak) kazanılınca fenerde biri seçilir, öbürü o oyunda kapanır ve yeni bir hamle açılır.
   Kayıt: world.silahlar (sahip olunanlar), world.silah (elde), world.catal { silah: yön }, world.catalHak { silah: true }. */
const SILAH = {
  pala: { ad: 'Pervane Palası', tur: 'orta', figur: 'pala', dizi: ['yan', 'yan2', 'yan3'], sarj: 'agir', hava: 'hava', yukari: 'yukari', asagi: 'pike', atilma: 'atilma',
    bitir: 'bitir_pala', iz: 'yay', ustun: 'Yaprak Pusucu ve havadakiler (dönen kesik, pike)', zayif: 'kalkanı önden zor açar',
    nereden: 'Babanın planör pervanesinden dövülmüş; baştan elinde.',
    catal: { kartal: { ad: 'Kartal', metin: 'Pike vurunca ikinci kez dalarsın; yere inişin şok dalgası yapar.' },
             girdap: { ad: 'Girdap', metin: 'Havada X basılı: dönen girdap. Çevredekileri içine çeker, üç kez keser.' } } },
  mizrak: { ad: 'Muhafız Mızrağı', tur: 'uzun', figur: 'mizrak', dizi: ['mizrak1', 'mizrak2', 'mizrak3'], sarj: 'mizrakSarj', hava: 'mizrakHava', yukari: 'mizrakYukari', asagi: 'mizrakHava', atilma: 'mizrakSarj',
    bitir: 'bitir_mizrak', iz: 'cizgi', ustun: 'sürüler ve sıçrayanlar (uzak menzil, yaklaşmadan durdurur)', zayif: 'dibine giren düşman: ucu yakını vurmaz',
    nereden: 'Koru Derinliği\'nde teslim olan muhafızı bırakırsan sana bırakır.',
    kazanim: { dusman: 'koru_derin_3', nasil: 'birak', satir: [['muhafiz', 'Al. Bununla kimseyi korumadım; belki sen korursun.'], ['not', 'Muhafız mızrağını yere saplayıp sisin içine yürüdü.']],
      kapanir: [['not', 'Muhafızın mızrağı ikiye bölündü. Saray demiri bile değil; sıradan bir sap.']] },
    catal: { saplama: { ad: 'Saplama', metin: 'Şarjlı dürtüş düşmanı arkasındaki duvara çiviler (uzun süre sabit).' },
             siper: { ad: 'Siper', metin: '↓ + X basılı: mızrağı öne dikip siper alırsın; önden gelen her vuruş karşılanır.' } } },
  balta: { ad: 'Ustanın Baltası', tur: 'agir', figur: 'balta', dizi: ['balta1', 'balta2'], sarj: 'baltaSarj', hava: 'baltaHava', yukari: 'baltaYukari', asagi: 'baltaHava', atilma: 'balta1',
    bitir: 'bitir_balta', iz: 'genis', sarmasik: true, ustun: 'kalkanlı muhafız (gardı ve kalkanı söker), kalın sarmaşık', zayif: 'yavaş; hızlı ve sıçrayan düşmana geç kalır',
    nereden: 'Kütük Deposu\'nun dibindeki sandıkta; meydan okumayı geçen alır.',
    catal: { firlat: { ad: 'Fırlat', metin: '↑ + X basılı: baltayı fırlatırsın; döner, yolundakileri keser, eline geri gelir.' },
             koksokucu: { ad: 'Kök Sökücü', metin: 'Şarjlı yarma yere iner: geniş şok dalgası; uzaktaki kalın sarmaşığı da keser.' } } },
  kazma: { ad: 'Madenci Kazması', tur: 'hizli', figur: 'kazma', dizi: ['kazma1', 'kazma2', 'kazma3', 'kazma4'], sarj: 'kazmaSarj', hava: 'kazmaHava', yukari: 'kazmaYukari', asagi: 'kazmaHava', atilma: 'kazma1',
    bitir: 'bitir_kazma', iz: 'kivilcim', kristal: true, ustun: 'kristal kabuklu düşmanlar ve kristal duvar (dördüncü vuruş kırar)', zayif: 'kısa ve hafif; kalkanı açmaz',
    nereden: 'Yankı Mağaraları\'nda Madenci Usta\'nın işi.', mekan: 'magara',
    catal: { kivilcim: { ad: 'Kıvılcım', metin: 'Dördüncü vuruş taştan kıvılcım saçar: karanlıkta ışık, sisliyi yakar.' },
             tirmanis: { ad: 'Tırmanış', metin: 'Duvara karşı zıplarken X: kazmayı saplayıp tutunursun; duvardan yeniden zıplarsın.' } } },
  cifte: { ad: 'Kırma Çifte', tur: 'barut', figur: 'cifte', dizi: ['cifte1', 'cifte2'], sarj: 'cifteSarj', hava: 'cifteHava', yukari: 'cifteYukari', asagi: 'cifteHava', atilma: 'dipcik',
    bitir: 'bitir_cifte', iz: 'namlu', fisek: 2, dolum: 54, ustun: 'kalkan ve kalabalık (saçma koni, iki namlu kalkanı parçalar)', zayif: 'iki atımdan sonra dolum; uzağa etkisiz',
    nereden: 'Yankı Mağaraları\'ndaki Saray barut deposunda.', mekan: 'magara',
    catal: { sacma: { ad: 'Saçma', metin: 'Koni genişler; yakındaki her düşman sendeler.' },
             tekkursun: { ad: 'Tek Kurşun', metin: 'Saçma yerine kurşun: uzak menzil, üç düşmanı deler, uzak şalteri vurur.' } } },
};
const Silah = {
  SIRA: ['pala', 'mizrak', 'balta', 'kazma', 'cifte'],
  /* elde tutulan ana silahın tanımı (yalnız Göko; kapma silahı ve diğer kahramanlar null) */
  etkin(p) { if (!p || p.kim !== 'goko' || p.kapma) return null; const d = Dunya.d; return SILAH[d && d.silah] || SILAH.pala; },
  id(p) { return p && p.kim === 'goko' && !p.kapma ? (Dunya.d && SILAH[Dunya.d.silah] ? Dunya.d.silah : 'pala') : null; },
  catal(id) { const d = Dunya.d; return d && d.catal && d.catal[id] || null; },
  var_(id) { const d = Dunya.d; return !!(d && d.silahlar && d.silahlar.includes(id)); },
  /* kalıcı silah kazanımı (hikâye, görev, sır) */
  ver(D, id, kaynak) {
    const d = D.d; if (!SILAH[id] || d.silahlar.includes(id)) return false;
    d.silahlar.push(id); if (typeof Anlati === 'object') Anlati.olay('silah_' + id, { kaynak: kaynak || '' });
    D.soyle([['not', `*${SILAH[id].ad}* senin. ${SILAH[id].ustun ? 'Öne çıktığı yer: ' + SILAH[id].ustun + '.' : ''}`], ['not', 'Kayıt fenerinde silahını değiştirebilirsin.']]);
    D.kaydet(); return true;
  },
  /* fenerde: elde tutulanı değiştir */
  sec(D, id) { const d = D.d; if (!d.silahlar.includes(id)) return false; d.silah = id; Savas.cifteFisek = (SILAH[id].fisek || 0); Savas.cifteDolum = 0; D.ses('dolum'); D.kaydet(); return true; },
  /* çatallı yükseltme hakkı ve seçimi: biri seçilince öbürü o oyunda kapanır */
  hakVer(D, id, kaynak) { const d = D.d; if (d.catal[id] || d.catalHak[id]) return false; d.catalHak[id] = kaynak || true; if (typeof Anlati === 'object') Anlati.olay('catal_hak_' + id); D.kaydet(); return true; },
  catalSec(D, id, yon) {
    const d = D.d, S = SILAH[id]; if (!S || !S.catal[yon] || d.catal[id] || !d.catalHak[id]) return false;
    d.catal[id] = yon; delete d.catalHak[id]; if (typeof Anlati === 'object') Anlati.olay('catal_' + id + '_' + yon);
    D.soyle([['not', `*${S.ad} · ${S.catal[yon].ad}.* ${S.catal[yon].metin}`], ['not', `Öbür yol (${Object.entries(S.catal).find(([k]) => k !== yon)[1].ad}) bu yolculukta kapandı.`]]); D.kaydet(); return true;
  },
  /* düşmanla kazanılan silah (merhametin karşılığı): bırakılırsa verir, teslim olmuşken öldürülürse o oyunda kapanır */
  dusmanOldu(D, e, nasil) {
    for (const [id, S] of Object.entries(SILAH)) { const K = S.kazanim; if (!K || K.dusman !== e.id || D.d.silahlar.includes(id)) continue;
      if (nasil === K.nasil) { D.soyle(K.satir); this.ver(D, id, 'dusman:' + e.id); }
      else if (!Anlati.oldu('silah_kapandi_' + id)) { Anlati.olay('silah_kapandi_' + id); if (K.kapanir) D.soyle(K.kapanir); } }
  },
  onar(d) {
    if (!Array.isArray(d.silahlar)) d.silahlar = ['pala'];
    d.silahlar = [...new Set(d.silahlar.filter(s => SILAH[s]))]; if (!d.silahlar.includes('pala')) d.silahlar.unshift('pala');
    if (!d.silahlar.includes(d.silah)) d.silah = 'pala';
    for (const k of ['catal', 'catalHak']) if (!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) d[k] = {};
    for (const [s, y] of Object.entries(d.catal)) if (!SILAH[s] || !SILAH[s].catal[y]) delete d.catal[s];
    for (const s of Object.keys(d.catalHak)) if (!SILAH[s] || d.catal[s]) delete d.catalHak[s];
  },
};
