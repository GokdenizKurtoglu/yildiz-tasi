// 4.1 metin taraması: yeni oyunun (Yolculuk → Fısıltı Ormanı) gösterdiği bütün metinlerde eski şakacı metin yok.
window.metinTests = function () {
  const R = {};
  const topla = (o, out = [], gorulen = new Set()) => {
    if (typeof o === 'string') { out.push(o); return out; }
    if (!o || typeof o !== 'object' || gorulen.has(o)) return out;
    gorulen.add(o);
    for (const v of Object.values(o)) topla(v, out, gorulen);
    return out;
  };
  const eskiMenu = Game.eskiMenu; Game.eskiMenu = false;
  const yeni = topla([ORMAN, HIKAYE_VERI, KISI_VERI, OMURGA, Dunya.DURDUR, Dunya.TUSLAR, Game.titleItems().map(i => i.label), Itibar.AD, Itibar.TAVIR_AD,
    Object.values(Ekonomi.ESYA).map(e => e.ad), Object.values(Figur.TIP).map(t => t.ad), Defter.SAYFA, Object.values(DUSMAN).map(d => d.ad), Object.values(ARAC).map(a => [a.ad, a.kisa]),
    Object.values(EFSUN).map(e => [e.ad, e.kisa])]);
  Game.eskiMenu = eskiMenu;
  R.metin_sayisi_anlamli = yeni.length > 400;
  const YASAK = /avokado|\bavo\b|ponçik|tatlış|şapşal|şirinlik|yaşasın|hihi|haha|kıkır|\blol\b|🥑|😀/i, SURAT = /(^|\s)(:\)|:D|;\))(\s|$)/;
  const ihlal = yeni.filter(s => YASAK.test(s) || SURAT.test(s));
  R.yasak_sozcuk_yok = ihlal.length === 0; if (ihlal.length) R.yasak_ornek = ihlal.slice(0, 3).join(' | ');
  // eski oyunun şaka satırları (QUIPS, LAKAP, BANTER, rüzgâr, dükkân) yeni metinlerde geçmez
  const eski = topla([typeof QUIPS !== 'undefined' ? QUIPS : null, typeof LAKAP !== 'undefined' ? LAKAP : null, typeof BANTER !== 'undefined' ? BANTER : null,
    typeof WIND_LINES !== 'undefined' ? WIND_LINES : null, typeof SHOP_TALK !== 'undefined' ? SHOP_TALK : null]).filter(s => s.length >= 14);
  const birlesik = yeni.join('\n');
  const tasinan = eski.filter(s => birlesik.includes(s));
  R.eski_saka_satiri_yok = eski.length > 20 && tasinan.length === 0; if (tasinan.length) R.tasinan_ornek = tasinan.slice(0, 3).join(' | ');
  // ana menü: yeni oyun önde, eski oyun yalnız arşiv altında
  Game.eskiMenu = false; const M = Game.titleItems().map(i => i.label);
  R.ana_menu_yeni_oyun_once = M[0] === 'Yolculuk' && M.includes('Eski oyun (arşiv)') && !M.some(l => /Maceraya|Kısımlar|Devam Et/.test(l));
  Game.eskiMenu = true; const E = Game.titleItems().map(i => i.label); Game.eskiMenu = eskiMenu;
  R.eski_oyun_arsivde_acilir = E.some(l => /Maceraya Başla|Baştan Başla/.test(l)) && E[E.length - 1] === 'Geri';
  // başlık çizimi hatasız (yeni ve eski)
  let ok = true; for (const e of [false, true]) { Game.eskiMenu = e; try { Game.d_title(); } catch (x) { ok = false; R.cizim = x.message; } } Game.eskiMenu = eskiMenu;
  R.baslik_cizilir = ok;
  return R;
};

/* 15 (isteğe bağlı): dokunmatik düğmeler yeni eylemlere bağlı */
window.dokunmatikTests = function () {
  const R = {}, T = document.getElementById('touch');
  const d = [...T.querySelectorAll('.dunya button, button.dunya')].map(b => b.dataset.a);
  R.dokunmatik_yeni_eylemler = ['jump', 'vur', 'kac', 'arac1', 'arac2', 'efsun', 'up', 'down', 'harita', 'pause'].every(a => d.includes(a));
  Dunya.dokunmatikMod('dunya'); R.dokunmatik_dunya_modu = T.dataset.mod === 'dunya';
  Dunya.dokunmatikMod('title'); R.dokunmatik_eski_mod = T.dataset.mod === 'eski';
  // düğmeye basmak eylemi basar (pointer olayı)
  const b = T.querySelector('.dunya button[data-a="vur"]');
  b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
  R.dokunmatik_basinca_eylem = Input.held('vur') && Input.tap('vur');
  b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 })); Input.clear();
  return R;
};
