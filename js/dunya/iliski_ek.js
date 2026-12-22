'use strict';
/* Yıldız Taşı: ilişkiler (derinlik turu 7). Güven, Korku, Borç ve kırılma sürüyor; burada sayıdan çok davranışta görünmeleri:
   1) Kamp konuşmaları: her arkadaşla 1. perdede en az iki; verilen cevap sonrakini değiştirir (gerek: 'secim:...').
   2) Güvenin somut karşılığı: yüksek güven → uyarı, gizli yol, dövüş yardımı, eşya; düşük güven → eksik bilgi, susma, yalan.
   3) Arkadaşlar arası anlar: telsizde iki arkadaş tartışır, Göko taraf tutar ya da tutmaz (bağlar değişir, sonraki kampta hatırlanır).
   4) Köylüler yaptıklarına göre değişir (Melisa, Merve, Kova Nine, Tolga, kuzen Rıfat): tepki havuzunda kanal 'npc'.
   Yaşanmamış olaya gönderme yok: her koşullu satırın gerek/kosul alanı var. Eşikler HIKAYE_AYAR.iliskiEk'te. */
HIKAYE_AYAR.iliskiEk = { yardim: 50, gizliYol: 62, dusuk: 28, taraf: 6, tarafKarsi: -6, ikisine: -2 };
{
  const A = HIKAYE_AYAR.iliskiEk, T = HIKAYE_VERI.tepki, E = HIKAYE_VERI.etki, ust = (k, v) => `iliski:bag:${k}.guven>=${v}`, alt = (k, v) => `iliski:bag:${k}.guven<${v}`;
  /* ---------- 1) kamp konuşmaları ---------- */
  T.push({ id: 'kamp_mete_esik', kanal: 'kamp', kim: 'mete', oda: 'ninni_esik', oncelik: 2, gerek: ['kapi:sisli_gecit_C'], kosul: ['ekip:mete'],
    satirlar: [['mete', 'Duvarı yıktığımda bir şey duydum. Biri sayıyordu. Bir, iki, on iki.'], ['mete', 'Küçükken de duyardım. Karanlıkta. Adlar.'], ['goko', 'Kimin adları?'], ['mete', 'Bilmiyorum. Unutulanların, sanırım.']],
    sor: { soru: ['mete', 'Deli miyim, kanka?'], secenekler: [
      { metin: 'Kimin adını söylüyorlar?', secim: ['mete_fisilti', 'sor', 'Mete\'ye duyduğu adları sordun.'], satirlar: [['mete', 'Bir kadın. Gülsüm diyor. Ve bir çocuk: Ayaz.'], ['mete', 'Sorduğun için... sağ ol. Kimse sormamıştı.']] },
      { metin: 'Kimseye söyleme. Ben de söylemem.', secim: ['mete_fisilti', 'sakla', 'Mete\'nin sırrını saklayacağına söz verdin.'], satirlar: [['mete', 'Tamam. Bu ikimizde.']] },
      { metin: 'Yorgunsun. Sis kafana giriyor.', secim: ['mete_fisilti', 'inkar', 'Mete\'nin duyduklarını yorgunluğa verdin.'], satirlar: [['mete', '...Olabilir. Haklısındır.'], ['not', 'Mete bir daha bundan söz etmedi.']] },
    ] } });
  Object.assign(E, {
    'secim:mete_fisilti=sor': { iliski: { 'bag:goko-mete': { guven: 6 } } },
    'secim:mete_fisilti=sakla': { iliski: { 'bag:goko-mete': { guven: 8 } }, rupt: { mete: -3 } },
    'secim:mete_fisilti=inkar': { iliski: { 'bag:goko-mete': { guven: -10 } }, rupt: { mete: 6 } },
  });
  /* önceki cevaplar sonraki kampı değiştirir: Pıtırcık'tan sonra köy meydanındaki kamplar */
  const varyant = (id, kim, gerek, satirlar, oncelik = 4) => T.push({ id, kanal: 'kamp', kim, oda: 'koy_meydan', oncelik, gerek: ['olay:pitircik_oldu', ...gerek], kosul: ['ekip:' + kim], grup: 'kamp_pitircik_' + kim, satirlar });
  for (const k of ['eftu', 'mete', 'esref']) { const x = T.find(t => t.id === 'kamp_pitircik_' + k); if (x) x.grup = 'kamp_pitircik_' + k; }
  varyant('kamp_pitircik_mete_inkar', 'mete', ['secim:mete_fisilti=inkar'], [['mete', 'Kuzenlerinden biri ekmek getirdi. Yiyemedim.'], ['mete', 'Bir şey duymadım bu gece. Sen öyle dedin ya; yorgunum.']]);
  varyant('kamp_pitircik_mete_sakla', 'mete', ['secim:mete_fisilti=sakla'], [['mete', 'Karanlıkta yeni bir ad söylüyorlar, Göko. Onunki.'], ['mete', 'Bunu yalnız sana söyleyebiliyorum. İyi ki söyleyebiliyorum.']]);
  varyant('kamp_pitircik_mete_sor', 'mete', ['secim:mete_fisilti=sor'], [['mete', 'Gülsüm\'ü duydum yine. Bu gece bir ad daha ekledi listeye.'], ['mete', 'Pıtırcık. Ninni gibi söylüyor. Sanki onu tanıyormuş gibi.']]);
  varyant('kamp_pitircik_eftu_yuzles', 'eftu', ['secim:eftu_sandik=yuzles'], [['eftu', 'Paketi sana söylemiştim. Ondan sonra ilk kez uyudum.'], ['eftu', 'Bu çocuk da bir şey taşıdı. Ona kimse sormadı.'], ['eftu', 'Sabah konuşuruz. Bu sefer gerçekten.']]);
  varyant('kamp_pitircik_eftu_inan', 'eftu', ['secim:eftu_sandik=inan'], [['eftu', 'Bana inanmıştın. Sandıklar için.'], ['eftu', 'Keşke inanmasaydın.'], ['not', 'Eftu başka bir şey söylemedi.']]);
  varyant('kamp_pitircik_esref_sakla', 'esref', ['secim:esref_olcum=sakla'], [['esref', 'Ölçümleri kimseye göstermedim. Sende güvende, bende güvende.'], ['esref', 'Dürbün sehpasını da ölçmüştüm. Kampı izliyorlardı. Bunu da sana söylüyorum.']]);
  varyant('kamp_pitircik_esref_meclis', 'esref', ['secim:esref_olcum=meclis'], [['esref', 'Adım tutanakta. Bu sabah Kule\'den bir ulak sordu beni.'], ['esref', 'İlk kez biri adımı sordu, Göko. Korkmam mı gerek, sevinmem mi?']]);
  varyant('kamp_pitircik_esref_sat', 'esref', ['secim:esref_olcum=sat'], [['esref', 'Tolga\'nın alıcısı Saray kâtibiymiş. Biliyor muydun?'], ['goko', 'Bilmiyordum.'], ['esref', 'Teorik olarak inanabilirim. Pratikte... bakarız.']]);

  /* ---------- 2) güvenin somut karşılığı ---------- */
  T.push(
    // Eftu: yüksek güven → uyarı; düşük → yalan
    { id: 'eftu_uyari_derin', kanal: 'telsiz', tetik: 'oda:koru_derin', grup: 'eftu_derin', oncelik: 6, kosul: ['ekip:eftu', ust('eftu-goko', A.yardim)], olay: 'eftu_uyardi',
      satirlar: [['eftu', 'Derinliğe girme... girdin. Tavana bak. Dört pusucu, bir mantar. Sağdaki fıçıyı vur.']] },
    { id: 'eftu_yalan_derin', kanal: 'telsiz', tetik: 'oda:koru_derin', grup: 'eftu_derin', oncelik: 6, kosul: ['ekip:eftu', alt('eftu-goko', A.dusuk)], olay: 'eftu_yalan',
      satirlar: [['eftu', 'Derinlik temiz. Geç git.']] },
    // Mete: yüksek güven → gizli yol (Bekçi Zulası'nın çürük duvarı)
    { id: 'mete_gizli_yol', kanal: 'telsiz', tetik: 'oda:kenar_tepe', oncelik: 6, kosul: ['ekip:mete', ust('goko-mete', A.gizliYol), '!kapi:kenar_tepe_C'], olay: 'mete_gizli_yol',
      satirlar: [['mete', 'Kanka, Kenar Meşesi\'ndesin değil mi? Batı duvarı çürük; dedem anlatırdı, ardında bir zula var.'], ['mete', 'Duvarın dibine bir şey at ya da omuzla. Ses ver, buradan ben de vururum.']] },
    // Eşref: yüksek güven → eşya; düşük → saklanan
    { id: 'esref_mercek', kanal: 'telsiz', tetik: 'olay:fener', oncelik: 6, kosul: ['ekip:esref', ust('esref-goko', A.yardim)], olay: 'esref_mercek',
      satirlar: [['esref', 'Feneri buldun. Kulübenin rafında bir mercek var, benim; yağı daha az yakar. Teorik olarak.']] },
    { id: 'esref_olcum_saklar', kanal: 'telsiz', tetik: 'olay:olcum_tamam', oncelik: 6, kosul: ['ekip:esref', alt('esref-goko', A.dusuk)], grup: 'olcum_tamam_telsiz',
      satirlar: [['esref', 'Ölçümler bir şey göstermiyor. Gürültü. Boş ver.']] },
  );
  const ot = T.find(t => t.id === 'esref_olcum_tamam'); if (ot) { ot.grup = 'olcum_tamam_telsiz'; ot.kosul = [...(ot.kosul || []), '!' + alt('esref-goko', A.dusuk)]; }
  Object.assign(E, {
    mete_gizli_yol: { fn: S => { if (S.world) S.world.gates.kenar_tepe_C = true; for (const R of Object.values(Dunya.odalar || {})) R.tuval = null; } },
    esref_mercek: { fn: () => { if (typeof Odul === 'object' && Game.save.world) Odul.ver(Dunya, { aracYuk: 'fener', ad: 'Eşref\'in merceği' }, 'iliski:esref'); } },
  });

  /* ---------- 3) arkadaşlar arası anlar (taraf tutma) ---------- */
  const taraf = (id, a, b) => ({
    [`secim:${id}=${a}`]: { iliski: { ['bag:' + [a, 'goko'].sort().join('-')]: { guven: A.taraf }, ['bag:' + [b, 'goko'].sort().join('-')]: { guven: A.tarafKarsi }, ['bag:' + [a, b].sort().join('-')]: { guven: -6 } }, rupt: { [b]: 3 } },
    [`secim:${id}=${b}`]: { iliski: { ['bag:' + [b, 'goko'].sort().join('-')]: { guven: A.taraf }, ['bag:' + [a, 'goko'].sort().join('-')]: { guven: A.tarafKarsi }, ['bag:' + [a, b].sort().join('-')]: { guven: -6 } }, rupt: { [a]: 3 } },
    [`secim:${id}=ikisi`]: { iliski: { ['bag:' + [a, 'goko'].sort().join('-')]: { guven: A.ikisine }, ['bag:' + [b, 'goko'].sort().join('-')]: { guven: A.ikisine }, ['bag:' + [a, b].sort().join('-')]: { guven: 6 } } },
  });
  Object.assign(E, taraf('tartisma_ekmek', 'mete', 'eftu'), taraf('tartisma_olcum', 'esref', 'mete'));
}
/* tartışmalar: kanal telsiz, ama seçimli; odaya girişte (koşullar tutunca) bir kez */
const TARTISMA = [
  { id: 'tartisma_ekmek', oda: 'sisli_gecit', kosul: ['olay:mete_sofra_dinlendi', 'ekip:mete', 'ekip:eftu'],
    satirlar: [['eftu', 'Mete, Tarikat\'ın sofrasına mı oturdun?'], ['mete', 'Bir tas çorba. Sormadan verdiler.'], ['eftu', 'Sormadan veren sonra sorar. Saray da önce ekmek verdi.'],
      ['mete', 'Sen Saray\'a paket taşıdın, Eftu. Ben bir tas çorba içemez miyim?'], ['not', 'Telsizde uzun bir sessizlik.']],
    sor: { soru: ['goko', '...'], secenekler: [
      { metin: 'Aç adamın sofrası sorgulanmaz.', secim: ['tartisma_ekmek', 'mete', 'Ekmek tartışmasında Mete\'nin yanında durdun.'], satirlar: [['mete', 'Sağ ol, kanka.'], ['eftu', 'Peki. Ben de bir şey taşımamışım gibi yaparım o zaman.']] },
      { metin: 'Bedava ekmek yoktur, Mete.', secim: ['tartisma_ekmek', 'eftu', 'Ekmek tartışmasında Eftu\'nun yanında durdun.'], satirlar: [['eftu', 'Bir kez de biri bana hak verdi.'], ['mete', '...Anladım.']] },
      { metin: 'İkiniz de susun. Telsiz açık; biri dinliyor.', secim: ['tartisma_ekmek', 'ikisi', 'Ekmek tartışmasında taraf tutmadın, ikisini de susturdun.'], satirlar: [['eftu', 'Haklı.'], ['mete', 'Haklı. Sonra konuşuruz, Eftu. Yüz yüze.']] },
    ] } },
  { id: 'tartisma_olcum', oda: 'kayin_dal', kosul: ['olay:esref_olcum_istek', 'kapi:sisli_gecit_C', 'ekip:esref', 'ekip:mete'],
    satirlar: [['esref', 'Ölçer bir yönü gösteriyor. Kanıt bu: sayı yalan söylemez.'], ['mete', 'Ölüler de bir yönü gösteriyor. Ama onlara kimse inanmaz.'], ['esref', 'Çünkü ölçülemezler, Mete.'],
      ['mete', 'Belki ölçemeyen sensin.']],
    sor: { soru: ['goko', '...'], secenekler: [
      { metin: 'Eşref haklı. Kanıt gerek.', secim: ['tartisma_olcum', 'esref', 'Ölçüm tartışmasında Eşref\'in yanında durdun.'], satirlar: [['esref', 'Teşekkür ederim. Sayılar için.'], ['mete', 'Sayılar ad söylemez, kanka. Ölüler söyler.']] },
      { metin: 'Mete\'yi dinle. Bazı şeyler ölçülmez.', secim: ['tartisma_olcum', 'mete', 'Ölçüm tartışmasında Mete\'nin yanında durdun.'], satirlar: [['mete', 'Duydun mu, Eşref?'], ['esref', 'Duydum. Kaydettim de.']] },
      { metin: 'İkiniz de bir şey saklıyorsunuz.', secim: ['tartisma_olcum', 'ikisi', 'Ölçüm tartışmasında ikisine de sakladıklarını söyledin.'], satirlar: [['not', 'Telsizde ikisi de sustu. Aynı anda.'], ['esref', '...Mete, sonra konuşalım. İkimiz.']] },
    ] } },
];
const IliskiEk = {
  odaGir(D, oda) {
    if (D.kisa || Sahne.aktif) return;
    for (const X of TARTISMA) { if (X.oda !== oda.id || Anlati.oldu('secim:' + X.id) || !Anlati.kosul(X.kosul)) continue;
      Sahne.baslat([{ telsiz: X.satirlar }, { sor: X.sor }]); Anlati.olay(X.id + '_basladi'); return; }
  },
  /* dövüş yardımı: Eşref'in fişeği Ninni Ana dövüşünde (güven yüksekse; bir kez) */
  bossAdim(D, B) {
    if (!B || !B.savasta || Anlati.oldu('yardim_fisek') || !Dunya.arkadasVar('esref') || !Anlati.kosul(`iliski:bag:esref-goko.guven>=${HIKAYE_AYAR.iliskiEk.yardim}`)) return;
    B.fisekT = (B.fisekT || 0) + 1; if (B.fisekT < 150) return;
    Anlati.olay('yardim_fisek'); B.durumAyarla('sendele'); B.dt = 30; D.sarsinti = Math.max(D.sarsinti, 8); D.ses('patlama');
    const m = B.merkez(); D.gecIsik.push({ gx: m.gx, gy: m.gy - 60, r: 140, t: 120 }); D.patla(m.gx, m.gy - 50, 24, [PAL.kehribar[4], PAL.kemik[0], PAL.tehlike[2]], 2.4);
    Telsiz.soyle([['esref', 'Yuvanın tavanındaki çatlaktan bir fişek atıyorum. Şimdi!']]);
  },
};
/* Mete'nin sofrası dinlendiğinde (telsiz) tartışmanın koşulu */
{ const m = HIKAYE_VERI.tepki.find(t => t.id === 'mete_sofra'); if (m) m.olay = 'mete_sofra_dinlendi'; }

/* ---------- 4) köylüler yaptıklarına göre değişir ---------- */
HIKAYE_VERI.tepki.push(
  { id: 'melisa_intikam', kanal: 'npc', kim: 'melisa', oncelik: 3, gerek: ['secim:pitircik_hesap=intikam', 'olay:saray_cezasi'],
    satirlar: [['melisa', 'Yemin ettin. Yemin edenin köyü öder; Sabri ödedi.'], ['melisa', 'Bulduğunda ne yapacağını düşündün mü? Ben her gece düşünüyorum.']] },
  { id: 'melisa_sessiz', kanal: 'npc', kim: 'melisa', oncelik: 3, gerek: ['secim:pitircik_hesap=sessiz'],
    satirlar: [['melisa', 'Sustun. Ben de sustum. Bazen susmak bir kapıyı açık tutar.'], ['melisa', 'Ama o kapıdan bir gün biri girer.']] },
  { id: 'melisa_ninni_bitir', kanal: 'npc', kim: 'melisa', oncelik: 2, gerek: ['secim:ninni=bitir', 'olay:merve_bulundu'],
    satirlar: [['melisa', 'Merve sana bakmıyor. Bir gün bakar. Belki.']] },
  { id: 'merve_ninni_uyut', kanal: 'npc', kim: 'merve', oncelik: 3, gerek: ['secim:ninni=uyut', 'olay:merve_bulundu'],
    satirlar: [['merve', 'Uyu yavrum, sis kapıda... Sen de biliyorsun bunu.'], ['merve', 'Kadın bana hep bunu söylerdi. Kötü değildi.']] },
  { id: 'merve_ninni_bitir', kanal: 'npc', kim: 'merve', oncelik: 3, gerek: ['secim:ninni=bitir', 'olay:merve_bulundu'],
    satirlar: [['merve', '...'], ['not', 'Merve çizimini sana göstermeden katladı.']] },
  { id: 'merve_dogan', kanal: 'npc', kim: 'merve', oncelik: 2, gerek: ['secim:dogan_notlar=anlat', 'olay:merve_bulundu'],
    satirlar: [['merve', 'Doğan Amca\'nın planörünü yine çizdim. Bu sefer kanadı doğru uzunlukta.']] },
  { id: 'kova_yag_uc', kanal: 'npc', kim: 'kova', oncelik: 2, gerek: ['olay:gorev_kova_bitti'],
    satirlar: [['kova', 'Üç ev ayakta. On ikincisini ben yakıyorum; o hep yanar.']] },
  { id: 'kova_mektup_acik', kanal: 'npc', kim: 'kova', oncelik: 3, gerek: ['olay:mektup_kova_acik'],
    satirlar: [['kova', 'Mühür bozan çocuk. Sana yağ yok bu akşam.'], ['kova', '...Al. Yine de al. Halil\'i görürsen.']] },
  { id: 'tolga_korkar', kanal: 'npc', kim: 'tolga', oncelik: 3, gerek: ['olay:mektup_tolga_yuzles'],
    satirlar: [['tolga', 'Fiyat yok sana. Ne istersen. Yeter ki Meclis\'in kapısına yürüme.']] },
);
KISI_VERI.rifat = {
  ad: 'Rıfat', figur: 'koylu', konusmaci: 'koylu', grup: 'meclis', tur: 'konus',
  gorunus: 'Yirmilerinde; oduncu ceketi, omzunda Pıtırcık\'ın çantası. Sisten yeni dönmüş birinin soluk yüzü.',
  kisilik: 'Pıtırcık\'ın kuzeni. Az konuşur, çok çalışır; çantayı omzundan indirmez.',
  yer: { oda: 'kamp', tx: 18, ty: 10 }, iliski: { guven: 10, korku: 0, borc: 10 },
  gorun: ['olay:pitircik_oldu_kavusur', '!olay:yalniz_intikam'],
  diyalog: { genel: [['koylu', 'Kampı yeniden açıyoruz. Pıtırcık burayı severdi.'], ['koylu', 'Çantayı bırakmıyorum. Bir mektup daha var içinde; dağın öbür yanına.']],
    dost: [['koylu', 'Bir gün o yolu yürüyeceğim. Senin gibi biri yanımda olursa.']] },
};
