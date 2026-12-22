'use strict';
/* Yıldız Taşı: ödüller ve sandıklar (derinlik turu 3b + 5a). Ödül bir nesnedir; Odul.ver hepsini aynı yoldan uygular, ekranda ve Defter'de gösterir.
   Ödül alanları: akce, yagSise, barut, testi, canKabi (can kabı), merhemEk (fazladan merhem), silah (kalıcı ana silah), catalHak (çatallı yükseltme hakkı),
   kanit (kanıt kimliği), arac (araç: zincir, kuburluk...), aracYuk (araç yükseltmesi), kapma (geçici silah), kestirme (kapı kimliği), satici (yeni satıcı/eşya: olay),
   yardim (bir karakterin hikâye anında yardımı: olay), olay (dünya bayrağı), not (anlatı satırı). Rastgele yok: her sandığın içi elle yazıldı (SANDIK).
   Sandıklar oda verisindeki 'sandik' dekorlarıdır; kimlik oda + '_s' + sıra. Açılanlar world.state.sandik'te. */
const SANDIK = {
  kamp_s0: { ad: 'Saray mühürlü şenlik sandığı', akce: 6, kanit: 'sevkiyat_pusulasi',
    not: 'Şenlik mumlarının altında Saray kâtibinin sevkiyat pusulası: "Kampa altı fıçı barut. Tören gecesi. Kimse sormasın."' },
  kamp_s1: { ad: 'Kırık kilitli sandık', testi: 1, merhemEk: 1, not: 'Oduncuların sargı bezleri ve bir kavanoz ardıç merhemi. Kapağın içine biri dört çentik atmış.' },
  zula_s0: { ad: 'Bekçi sandığı', yagSise: 1, akce: 4, not: 'Yağ şişesinin boynuna bağlı bir kâğıt: "Işık herkesindir. Al, ama bir başkasına da bırak." G.' },
  kamp_yamac_s0: { ad: 'Oduncu alet sandığı', akce: 5, kapma: 'mesale', not: 'Yağlı bez sarılmış bir meşale. Sarmaşığı ve ağı yakar; bir süre yolunu da aydınlatır.' },
  kamp_depo_s0: { ad: 'Ustanın sandığı', silah: 'balta', not: 'Sapına bir ad kazınmış: "Hamit Usta". Kütüklerin arasında kırk yıl beklemiş gibi; ağzı hâlâ keskin.' },
  ayi_ini_s0: { ad: 'İnin dibindeki sandık', kosul: 'olay:arena_ayi_ini_bitti', canKabi: 1, catalHak: 'balta', akce: 8,
    not: 'Oduncuların kayıp maaş kesesi ve bir balta ustasının notları: "Sapı fırlatmak mı, kökü sökmek mi; ikisine birden ömür yetmez."' },
  koru_derin_s0: { ad: 'Saray nöbet sandığı', catalHak: 'mizrak', akce: 3, not: 'Muhafızların talim defteri: mızrağı duvara saplamak ya da siper almak. İkisini birden öğreten yok.' },
};
const Odul = {
  /* ödülü uygula; dönen: ekranda gösterilecek kısa satırlar */
  ver(D, O, kaynak) {
    if (!O) return [];
    const d = D.d, h = Anlati.h, L = [];
    if (O.akce) { h.akce += O.akce; L.push(`${O.akce} akçe`); }
    if (O.yagSise) { h.yagSise += O.yagSise; L.push(`${O.yagSise} yağ şişesi`); }
    if (O.barut) { d.barut += O.barut; L.push(`${O.barut} barut`); }
    if (O.testi) { d.testi += O.testi; L.push(`${O.testi} barut testisi`); }
    if (O.canKabi) { d.canKabi += O.canKabi; if (D.p && D.p.kim === 'goko') { D.p.canMax += O.canKabi; D.p.can = D.p.canMax; } L.push('can kabı (+1 can)'); }
    if (O.merhemEk) { d.merhemEk = (d.merhemEk || 0) + O.merhemEk; d.merhem = D.merhemMax(); L.push('merhem kabı (+1 merhem)'); }
    if (O.arac && ARAC[O.arac]) { d.esya[O.arac] = true; D.yuvayaKoy(O.arac); L.push(ARAC[O.arac].ad); }
    if (O.aracYuk) { d.aracYuk = d.aracYuk || {}; d.aracYuk[O.aracYuk] = true; L.push(`${ARAC[O.aracYuk] ? ARAC[O.aracYuk].ad : O.aracYuk} yükseltmesi`); }
    if (O.kapma && KAPMA[O.kapma] && D.p && !D.p.kapma) { D.p.kapma = { tur: O.kapma, kalan: KAPMA[O.kapma].kalan }; L.push(KAPMA[O.kapma].ad + ' (geçici)'); }
    if (O.kanit) { h.kanit[O.kanit] = true; L.push('kanıt: ' + (O.kanitAd || O.kanit.replace(/_/g, ' '))); }
    if (O.kestirme) { d.gates[O.kestirme] = true; for (const R of Object.values(D.odalar)) R.tuval = null; L.push('kestirme açıldı'); }
    if (O.satici) { Anlati.olay('satici_' + O.satici); L.push('yeni satıcı: ' + (O.saticiAd || O.satici)); }
    if (O.yardim) { Anlati.olay('yardim_' + O.yardim); L.push(O.yardimAd || 'bir dostun yardımı'); }
    if (O.olay) for (const x of [].concat(O.olay)) Anlati.olay(x);
    if (O.silah && typeof Silah === 'object' && !d.silahlar.includes(O.silah)) { d.silahlar.push(O.silah); Anlati.olay('silah_' + O.silah, { kaynak: kaynak || '' }); L.push('ana silah: ' + SILAH[O.silah].ad); }
    if (O.catalHak && typeof Silah === 'object' && !d.catal[O.catalHak] && !d.catalHak[O.catalHak]) { d.catalHak[O.catalHak] = kaynak || true; Anlati.olay('catal_hak_' + O.catalHak); L.push(`${SILAH[O.catalHak].ad}: yükseltme hakkı (kayıt feneri)`); }
    d.oduller = d.oduller || []; if (L.length) d.oduller.push({ kaynak: kaynak || '', ad: O.ad || '', L });
    return L;
  },
  /* sandık açma: anlatı satırı + ödül özeti (ekranda; Defter > Görevler'in altında 'Bulunanlar') */
  sandikAc(D, R, sid) {
    const S = SANDIK[sid], st = D.d.state; if (!S || st.sandik[sid] || !Anlati.kosul(S.kosul)) return false;
    st.sandik[sid] = true; R.tuval = null; Sound.sfx('secret'); D.ses('kirildi');
    const L = this.ver(D, S, 'sandik:' + sid);
    D.soyle([['not', `*${S.ad}.* ${S.not || ''}`], ...(L.length ? [['not', 'Aldın: ' + L.join(' · ')]] : [])]);
    Anlati.olay('sandik_' + sid); D.kaydet(); return true;
  },
};
