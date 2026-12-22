'use strict';
/* Yıldız Taşı: 3. perdede arkadaşlar (Phase 5.3 > 5c-4). Her arkadaşla en az iki yeni kamp konuşması (Tuz Yolu, Bekçi İskelesi, Fener Kulesi Dibi, Batık Meydan'ın
   kayıt fenerleri) ve olaylara bağlı telsiz. Önceki cevaplar konuşmayı değiştirir (gerek); seçimler güveni ve kırılmayı oynatır (etki).
   Kayıkçı'ya satılan anı burada geri döner: arkadaşı hatırlar, Göko hatırlamaz. */
{
  const T = HIKAYE_VERI.tepki, E = HIKAYE_VERI.etki, alt = (k, v) => `iliski:bag:${k}.guven<${v}`;
  const kamp = (id, kim, oda, oncelik, gerek, satirlar, sor, grup) => T.push({ id, kanal: 'kamp', kim, oda, oncelik, gerek: ['olay:perde3_basladi', ...gerek], kosul: ['ekip:' + kim], satirlar, sor, grup });
  const telsiz = (id, tetik, kim, satirlar, ek = {}) => T.push({ id, kanal: 'telsiz', tetik, kosul: [...(kim ? ['ekip:' + kim] : []), ...(ek.kosul || [])], gerek: ek.gerek || [], oncelik: ek.oncelik || 4, grup: ek.grup, olay: ek.olay, satirlar });

  /* ---------------- METE ---------------- */
  // M1 (Tuz Yolu): deniz; mağaradaki kararına göre üç hâl
  const m1 = { soru: ['mete', 'Köye dönsem ayıp olur mu? Bir geceliğine.'], secenekler: [
    { metin: 'Git. Telsiz açık kalsın.', secim: ['p3_mete_yol', 'git', 'Mete\'ye bir gece köye dönmesini söyledin.'], satirlar: [['mete', 'Sabaha buradayım. Söz.'], ['mete', 'Ekmek bulursam sana da getiririm.']] },
    { metin: 'Burada sana ihtiyacım var.', secim: ['p3_mete_yol', 'kal', 'Mete\'den köye dönmemesini istedin.'], satirlar: [['mete', 'Tamam. Kalırım.'], ['mete', 'Onların da var ama. Bunu bil.']] },
    { metin: 'Köyde ne yapacaksın? Saymaktan başka?', secim: ['p3_mete_yol', 'bos', 'Mete\'ye köyde bir işe yaramayacağını söyledin.'], satirlar: [['mete', 'Saymak da bir şeydir, Göko. Biri sayarsa unutulmazlar.']] }] };
  kamp('p3_mete_yol_dinle', 'mete', 'fener_yol', 7, ['secim:mete_esik=dinle'], [['mete', 'Deniz sesleri bastırıyor. Otuzunu da zor duyuyorum burada.'], ['mete', 'Rahatladım sanıyordum. Meğer özlemişim. Garip, değil mi?'], ['mete', 'Köyde iki ev daha kapandı.']], m1, 'p3_mete_1');
  kamp('p3_mete_yol_sustur', 'mete', 'fener_yol', 7, ['secim:mete_esik=sustur'], [['mete', 'Deniz ne kadar sessiz.'], ['goko', 'Mete, dalga kulağımı sağır ediyor.'], ['not', 'Mete cebindeki bir şeyi avucunda çeviriyor. Mum gibi, beyaz, yarısı yanmış.'], ['mete', 'Köyde iki ev daha kapandı.']], m1, 'p3_mete_1');
  kamp('p3_mete_yol', 'mete', 'fener_yol', 5, [], [['mete', 'Dedem bu fenerden söz ederdi. "Bir şişe, bir can" derlermiş.'], ['mete', 'Şimdi karşımda. Köyde iki ev daha kapandı.']], m1, 'p3_mete_1');
  // M2 (Batık Meydan): kaldıysa
  kamp('p3_mete_batik', 'mete', 'batik_meydan', 5, ['olay:mete_kaldi'], [['mete', 'Elim iyi. Bakma öyle. Mum yanığı, geçer.'], ['mete', 'Burada da bir köy varmış. Bir sofra, bir çınar, bir muhtar. Kimse kapıyı çalmadan bir gecede suya yazılmışlar.']],
    { soru: ['mete', 'Bizim köy de böyle olur mu?'], secenekler: [
      { metin: 'Olmaz. Sen saydıkça.', secim: ['p3_mete_batik', 'say', 'Mete\'ye saydığı sürece köyün unutulmayacağını söyledin.'], satirlar: [['mete', 'O zaman hiç uyumayayım.'], ['mete', '...İyi geldi bu. Sağ ol.']] },
      { metin: 'Olabilir. O yüzden buradayız.', secim: ['p3_mete_batik', 'olabilir', 'Mete\'ye köyün de böyle olabileceğini söyledin.'], satirlar: [['mete', 'Yalan söylemedin. Nur Ana söylerdi.']] }] });

  /* ---------------- EFTU ---------------- */
  const e2 = { soru: ['eftu', 'Fener parçası çıkınca... Kontes için bir fiyatı olur. Aklımdan geçti. Söylüyorum işte.'], secenekler: [
    { metin: 'Söylemen yeter. Aklından geçsin.', secim: ['p3_eftu_teklif', 'yeter', 'Eftu\'ya aklından geçenleri söylemesinin yettiğini söyledin.'], satirlar: [['eftu', 'Bir dahakine de söylerim. Söyleyemezsem... susarsam, peşime düş.']] },
    { metin: 'O parçaya elini sürme.', secim: ['p3_eftu_teklif', 'surme', 'Eftu\'yu fener parçasından uzak durması için uyardın.'], satirlar: [['eftu', 'Emir mi bu?'], ['eftu', 'Emirse anlarım. Emir almaya alışkınım.']] },
    { metin: 'Ece için gerekirse konuşuruz. Dördümüz.', secim: ['p3_eftu_teklif', 'konusuruz', 'Eftu\'ya Ece için parçayı birlikte konuşabileceğinizi söyledin.'], satirlar: [['eftu', 'Dördümüz.'], ['eftu', 'Kaç kişi kalırsak.']] }] };
  // E1 (Kule Dibi): yüzleşmeden sonra; Göko'nun cevabına göre
  kamp('p3_eftu_sonra_iyi', 'eftu', 'fener_kule_dip', 6, [a => a.kosul('secim:eftu_yuzles=bagisla') || a.kosul('secim:eftu_yuzles=ustlen')], [['eftu', 'Dün gece uyudum. Altı saat. Altı.'], ['eftu', 'Bağırmanızı bekliyordum. Bağırmayınca nereye koyacağımı bilemedim ellerimi.']], e2, 'p3_eftu_1');
  kamp('p3_eftu_sonra_kotu', 'eftu', 'fener_kule_dip', 6, [a => a.kosul('secim:eftu_yuzles=yargila') || a.kosul('secim:eftu_yuzles=senet')], [['eftu', 'Yanıma oturma zorunda değilsin.'], ['goko', 'Oturuyorum.'], ['eftu', 'Peki. Ama özür bekleme. Ben de beklemiyorum.']], e2, 'p3_eftu_1');
  kamp('p3_eftu_sonra_sus', 'eftu', 'fener_kule_dip', 6, ['secim:eftu_yuzles=sus'], [['eftu', 'Kulübede sustun. Üç gündür içimde seninle kavga ediyorum. Hep ben kazanıyorum.'], ['eftu', 'Keşke bir kez cevap verseydin.']], e2, 'p3_eftu_1');
  // E2 (Batık Meydan): Ece; pazarlık yapıldıysa mektup, çıngırak
  const e3 = { soru: ['eftu', 'Ece beni görse tanır mı sence?'], secenekler: [
    { metin: 'Tanır. Koşuşundan.', secim: ['p3_eftu_ece', 'tanir', 'Eftu\'ya Ece\'nin onu tanıyacağını söyledin.'], satirlar: [['eftu', 'Yürüyerek gideyim o zaman. Bir kez de böyle görsün.']] },
    { metin: 'Bilmiyorum. Ama sen onu tanırsın.', secim: ['p3_eftu_ece', 'bilmem', 'Eftu\'ya Ece\'yi kendisinin tanıyacağını söyledin.'], satirlar: [['eftu', '...Doğru. Yeter bu. Yeter.']] }] };
  kamp('p3_eftu_ece_mektup', 'eftu', 'batik_meydan', 6, ['olay:ece_mektup'], [['eftu', 'Mektubunu yetmiş kez okudum. "Seni saat gibi düşünüyorum" diyor.'], ['eftu', 'Saat gibi ne demek, Göko? Hep dönen mi? Hep geç kalan mı?']], e3, 'p3_eftu_2');
  kamp('p3_eftu_ece', 'eftu', 'batik_meydan', 4, [], [['eftu', 'Su altında ses farklı. Kendi kalbini duyuyorsun. Yavaşlıyor.'], ['eftu', 'İlk kez durdum galiba. Durunca aklıma tek bir şey geldi.']], e3, 'p3_eftu_2');

  /* ---------------- EŞREF ---------------- */
  // Ş1 (İskele): fener ve makine
  const s1 = { soru: ['esref', 'Üç yerde ölçüm gerek. Yapar mısın?'], secenekler: [
    { metin: 'Yaparım. İşaretle yerlerini.', olay: 'fuar_istek', secim: ['p3_esref_olcum', 'yap', 'Eşref\'e üç yerde ölçüm yapacağına söz verdin.'], satirlar: [['esref', 'Fener Odası, burnun ucu, bir de... aşağıdaki meydan. Artı koydum. Fenerini yak, yeter.']] },
    { metin: 'Neyi saklıyorsun, onu söyle.', olay: 'fuar_istek', secim: ['p3_esref_olcum', 'sikistir', 'Eşref\'i sakladığı şey için sıkıştırdın.'], satirlar: [['esref', 'Ölçüm bitince söyleyeceğim. Elimde sayı olmadan konuşamıyorum. Kusurum bu.']] }] };
  kamp('p3_esref_fener_bilir', 'esref', 'fener_iskele', 6, ['secim:p2_esref_olcum=sor'], [['esref', 'Bu fener sisi itmiyor. Dengeliyor. Makinenin tersi gibi.'], ['esref', 'Yani biri benim bozduğum şeyi her gece elle düzeltiyormuş. Bir adam, bir fitil.']], s1, 'p3_esref_1');
  kamp('p3_esref_fener', 'esref', 'fener_iskele', 5, [], [['esref', 'Bu fener sisi itmiyor. Dengeliyor. Sanki bir makinenin tersi.'], ['goko', 'Hangi makinenin?'], ['esref', 'Teorik olarak... herhangi bir makinenin.']], s1, 'p3_esref_1');
  // Ş2 (Kule Dibi): Gece'nin yaptığı; Duman kararına göre
  const s2 = { soru: ['esref', 'Haklı olmak yetiyor mu, Göko? Bir hesabın doğru çıkması?'], secenekler: [
    { metin: 'Hesapta insan varsa yetmez.', secim: ['p3_esref_hesap', 'yetmez', 'Eşref\'e insan varsa hesabın yetmediğini söyledin.'], satirlar: [['esref', 'Bunu bir yere yazacağım. Kendi masamın üstüne.']] },
    { metin: 'Birinin hesaplaması gerekiyordu.', secim: ['p3_esref_hesap', 'gerek', 'Eşref\'e birinin hesaplaması gerektiğini söyledin.'], satirlar: [['esref', 'Evet. Kontes de aynı cümleyi kurmuş ilanda. "Birinin hesaplaması gerek."']] }] };
  kamp('p3_esref_gece_meclis', 'esref', 'fener_kule_dip', 5, ['olay:gece_anlatti', 'secim:duman_karar=meclis'], [['esref', 'Duman\'ı Meclis\'e götürdük. Gece\'yi de götürecek miyiz? Kaç kişi sise karıştı, onun hesabıyla?'], ['esref', 'Aynı terazi olmalı. Yoksa terazi değildir.']], s2, 'p3_esref_2');
  kamp('p3_esref_gece', 'esref', 'fener_kule_dip', 4, ['olay:gece_anlatti'], [['esref', 'Kaç kişinin yutulacağını hesaplamış. Bir yerden sonra saymamış.'], ['esref', 'Ben de saymamıştım. Fuardan sonra. Onu anlamak beni korkutuyor.']], s2, 'p3_esref_2');
  Object.assign(E, {
    'secim:p3_mete_yol=git': { iliski: { 'bag:goko-mete': { guven: 6 } }, rupt: { mete: -4 } }, 'secim:p3_mete_yol=kal': { iliski: { 'bag:goko-mete': { guven: 1 } }, rupt: { mete: 5 } }, 'secim:p3_mete_yol=bos': { iliski: { 'bag:goko-mete': { guven: -8 } }, rupt: { mete: 8 } },
    'secim:p3_mete_batik=say': { iliski: { 'bag:goko-mete': { guven: 6 } }, rupt: { mete: -6 } }, 'secim:p3_mete_batik=olabilir': { iliski: { 'bag:goko-mete': { guven: 4 } } },
    'secim:p3_eftu_teklif=yeter': { iliski: { 'bag:eftu-goko': { guven: 7 } }, rupt: { eftu: -8 } }, 'secim:p3_eftu_teklif=surme': { iliski: { 'bag:eftu-goko': { guven: -6 } }, rupt: { eftu: 8 } }, 'secim:p3_eftu_teklif=konusuruz': { iliski: { 'bag:eftu-goko': { guven: 5 } }, rupt: { eftu: -5 } },
    'secim:p3_eftu_ece=tanir': { iliski: { 'bag:eftu-goko': { guven: 5 } }, rupt: { eftu: -3 } }, 'secim:p3_eftu_ece=bilmem': { iliski: { 'bag:eftu-goko': { guven: 5 } }, rupt: { eftu: -4 } },
    'secim:p3_esref_olcum=yap': { iliski: { 'bag:esref-goko': { guven: 6 } }, rupt: { esref: -3 } }, 'secim:p3_esref_olcum=sikistir': { iliski: { 'bag:esref-goko': { guven: 1 } }, rupt: { esref: 2 } },
    'secim:p3_esref_hesap=yetmez': { iliski: { 'bag:esref-goko': { guven: 5 } }, rupt: { esref: -7 } }, 'secim:p3_esref_hesap=gerek': { iliski: { 'bag:esref-goko': { guven: 3 } }, rupt: { esref: 7 } },
  });

  /* ---------------- satılan anı geri döner ---------------- */
  const KANAL = { eftu: 'bag:eftu-goko', mete: 'bag:goko-mete', esref: 'bag:esref-goko' }, A = HIKAYE_AYAR.fener.ani;
  for (const k of ['eftu', 'mete', 'esref']) for (const oda of ['fener_kule_dip', 'batik_meydan']) for (const [id, V] of Object.entries(ANILAR).filter(([, v]) => v.kim === k))
    T.push({ id: `p3_ani_${id}_${oda}`, kanal: 'kamp', kim: k, oda, oncelik: 9, grup: 'p3_ani_' + k, gerek: ['olay:ani_satildi_' + k, () => Ani.verildi(id)], kosul: ['ekip:' + k],
      satirlar: [[k, V.gun], [k, 'Hatırlıyor musun?'], ['not', 'Aradın. O günün durduğu yerde temiz bir boşluk var; kenarları düzgün, kesilmiş gibi.']],
      sor: { soru: [k, 'Göko?'], secenekler: [
        { metin: 'Hatırlamıyorum. Anlat bana.', secim: ['p3_ani', 'anlat', 'Unuttuğun bir günü arkadaşına anlattırdın.'], satirlar: [[k, { eftu: 'Uzun hikâye değil. Ama anlatırım. Her gece anlatırım istersen.', mete: 'Anlatırım, kanka. Eksik yerini ben doldururum.', esref: 'Tarihiyle anlatabilirim. Saatiyle de. Not almıştım.' }[k]], ['not', 'Dinledin. Güzel bir gündü. Başkasının başından geçmiş gibi.']] },
        { metin: 'Tabii. Nasıl unuturum.', secim: ['p3_ani', 'rol', 'Unuttuğun bir günü hatırlıyormuş gibi yaptın.'], satirlar: [[k, { eftu: '...Hangi eldi peki? Sağ mı, sol mu?', mete: 'Ne giyiyordum o gün?', esref: 'Hava nasıldı? Basit bir soru.' }[k]], ['not', 'Cevap veremedin. İkiniz de bir şey demediniz.']] },
        { metin: 'Kayıkçı\'ya verdim. Geçmemiz gerekiyordu.', secim: ['p3_ani', 'itiraf', 'Bir anınızı geçiş ücreti olarak verdiğini söyledin.'], satirlar: [[k, { eftu: 'Bizi mi sattın? Bir kayığa?', mete: 'Beni verdin yani. ...Neyse. Geçmişsin, iyi.', esref: 'Değerini ölçerek mi seçtin, rastgele mi? Hangisi daha kötü bilmiyorum.' }[k]], [k, 'En azından söyledin.']] }] } });
  Object.assign(E, { 'secim:p3_ani=anlat': { fn: () => Ani.h.son && Iliski.degis(KANAL[ANILAR[Ani.h.son].kim], { guven: A.anlat }) }, 'secim:p3_ani=rol': { fn: () => { if (!Ani.h.son) return; const k = ANILAR[Ani.h.son].kim; Iliski.degis(KANAL[k], { guven: A.rolYap }); Kirilma.degis(k, 5, 'ani_rol'); } }, 'secim:p3_ani=itiraf': { fn: () => Ani.h.son && Iliski.degis(KANAL[ANILAR[Ani.h.son].kim], { guven: A.itiraf }) } });

  /* ---------------- olaylara bağlı telsiz ---------------- */
  telsiz('p3t_yol', 'oda:fener_yol', 'esref', [['esref', 'Rüzgâr altmış, dalga dört metre. Fener dokuz saniyede bir dönüyor.'], ['esref', 'Dokuz saniye karanlık, bir an gün ışığı.']]);
  telsiz('p3t_karga', 'olay:karga_pervane', 'esref', [['esref', 'Kargalar pervaneye gidiyor. Fenerini yak, sürü sana gelsin.'], ['esref', 'Kargalar da sürüye gelir. Seni bırakırlar. Kullanabilirsin.']]);
  telsiz('p3t_pervane', 'olay:pervane_sondurdu', 'esref', [['esref', 'O böcekler ışığa geliyor. Feneri kıs, bekle, geçsinler. Karanlıkta seni görmezler.']]);
  telsiz('p3t_kavra', 'olay:bogulmus_kavradi', 'eftu', [['eftu', 'Tuttuysa çırpın. Kibarlık etme.']]);
  telsiz('p3t_gelgit_eftu', 'oda:fener_gelgit', 'eftu', [['eftu', 'Orada bir Saray çantası var, ikinci katta. Ece\'nin adını gördüm üstünde. Açamadım.'], ['eftu', 'Sen açar mısın?']], { olay: 'cingirak_istek', oncelik: 6 });
  telsiz('p3t_cark', 'olay:gelgit_cark', 'esref', [['esref', 'Suyu sen mi çevirdin? İbre tersine döndü. Bekçiler denizle pazarlık etmeyi biliyormuş.']]);
  telsiz('p3t_dalgic_mete', 'olay:dalgic_feneri', 'mete', [['mete', 'Aşağıda bir ambar varmış. Kova Nine anlatmıştı; mühürlü küpler.'], ['mete', 'Bizim sokakta üç ocak tütmüyor, Göko. Mühür tuttuysa... bakar mısın?']], { olay: 'kup_istek', oncelik: 6 });
  telsiz('p3t_batik', 'olay:batik_goruldu', 'eftu', [['eftu', 'Çamaşırlar hâlâ ipte mi? Mete söyledi. İnanmadım.'], ['goko', 'İpte.']], { kosul: ['ekip:mete'] });
  telsiz('p3t_harun', 'olay:harun_ipi', 'mete', [['mete', 'On dört düğüm. On dört kişi yaşıyor demek, bir yerlerde. Belki bizim köyde.']]);
  telsiz('p3t_fitil_eftu', 'olay:kor_fitil', 'eftu', [['eftu', 'Elinde yeni bir şey var. Kötü bir şey. Bana da bir paket vermişti o, hatırlatırım.']], { oncelik: 5 });
  telsiz('p3t_depo_koy', 'olay:secim_yag_deposu_koy', 'mete', [['mete', 'İlk araba meydana girdi. Kova Nine kapıları çalıyor. Bu sefer saymak için değil.']]);
  telsiz('p3t_depo_fener', 'olay:secim_yag_deposu_bekciler', 'esref', [['esref', 'Işık güçlendi. Sis kıyıdan iki yüz adım çekildi. Köyden çekilmedi. Onu da söylemem gerek.']]);
  telsiz('p3t_zorla', 'olay:kapi_fener_iskele_T_zorla', 'mete', [['mete', 'O kapıyı otuz yıl biri yağlamış, kanka. Kapı değildi ki o. Söz gibi bir şeydi.']]);
  telsiz('p3t_nobet', 'olay:arena_fener_burun_bitti', 'mete', [['mete', 'Burundaki sesler sustu. Kötü bir susma değil. Uyumuşlar gibi.']]);
  telsiz('p3t_yengec', 'olay:yengec_oldu', 'esref', [['esref', 'Su mağaraya geri doluyor. Rafa çıkmak istiyorsan yüz; deniz seni kaldırır.']]);
  telsiz('p3t_mete_soguk', 'oda:fener_depo', 'mete', [['mete', 'Kırk fıçı mı? ...Kırk.'], ['not', 'Mete sayıyı üç kez tekrarladı. Üçüncüsünde sesi değişti.']], { kosul: ['rupt:mete>=50'], oncelik: 5 });
  telsiz('p3t_eftu_yalniz', 'oda:batik_giris', 'eftu', [['eftu', 'Yukarıdayım. Bekliyorum.'], ['not', 'Arkada yabancı bir at kişnedi. Fener Burnu\'nda at yok.']], { kosul: ['rupt:eftu>=55'], oncelik: 6 });
  telsiz('p3t_esref_sus', 'oda:fener_tepe', 'esref', [['esref', 'Mercek dört parmak kalınlığında. Kimse böyle yapmıyor artık. ...Bir dakika.'], ['not', 'Bir dakika uzun sürdü. Eşref geri dönünce başka bir şeyden söz etti.']], { kosul: ['rupt:esref>=40'], oncelik: 5 });
}
