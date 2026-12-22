'use strict';
/* Yıldız Taşı: kahraman sprite üreticisi (ROADMAP 3.1, 3.8; ART_DIRECTION > 3 ve 5).
   - Çizim alanı 18x36 (gövde 10x30), tuval 48x44: silah ve kol gövde dışına taşabilir. Ayak tabanı tuvalde y = OY + 35.
   - Her poz bir iskeletle tanımlanır (kalça, diz, ayak, omuz, dirsek, el, baş, etek açılması, atkı akışı, silah açısı).
     Parçalar iskelet üstüne kalın çizgi ve çokgenle çizilir, sonra kenar ışığı (öne/yukarı bakan kenar bir ton açık) ve dış çizgi.
   - Oranlar olgun: baş boyun ~1/4'ü, uzun bacak, dar omuz yok. Renkler yalnız ART paletinden; kahramanlar arka plan sis rampasını kullanmaz.
   - Kare sayıları (ART > 5): durma 4, koşu 8, zıplama 2 + düşüş 2 + iniş 2, süzülme 2, kaçış 4, tutunma 2, tırmanma 3, saldırılar 3-4,
     şarj 2, hasar 2, ölüm 4, atış 3, fırlatma 3. Kareler önbelleğe alınır. */

const Figur = {
  W: 48, H: 44, OX: 15, OY: 4,
  KARE: { dur: 4, kos: 8, zipla: 2, dus: 2, in: 2, suz: 2, kac: 4, tutun: 2, tirman: 3, saldir: 4, saldirY: 4, havaKesik: 4, pike: 2,
    sarj: 2, agir: 4, hasar: 2, olum: 4, atis: 3, firlat: 3, sendele: 2, otur: 2, karsila: 2, durt: 4, durtA: 4 },
  TIP: {
    goko: { ad: 'Göko', silah: 'pala', gen: 0, boy: 0,
      ceket: [PAL.gece[1], PAL.gece[2], PAL.tas[0]], astar: PAL.kabuk[1], etek: 'uzun',
      atki: [PAL.kehribar[0], PAL.kehribar[1], PAL.kehribar[2]], pant: [PAL.kabuk[1], PAL.kabuk[2]], bot: [PAL.kabuk[2], PAL.kabuk[3]],
      sac: [PAL.kabuk[0], PAL.kabuk[1], PAL.kabuk[2]], gozluk: 'pilot', el: PAL.ten[1], kin: true },
    eftu: { ad: 'Eftu', silah: 'hancer', gen: -1, boy: 1,
      ceket: [PAL.kabuk[1], PAL.kabuk[2], PAL.kabuk[3]], astar: PAL.gece[1], etek: 'kisa',
      atki: null, pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.gece[2], PAL.tas[0]], dizBant: true,
      sac: [PAL.kabuk[2], PAL.kabuk[3], PAL.kabuk[4]], at: true, el: PAL.ten[1] },
    mete: { ad: 'Mete', silah: 'balyoz', gen: 2, boy: 0,
      ceket: [PAL.tas[0], PAL.tas[0], PAL.tas[1]], astar: PAL.kabuk[1], etek: 'orta',
      atki: [PAL.yaprak[1], PAL.yaprak[2], PAL.yaprak[3]], pant: [PAL.kabuk[0], PAL.kabuk[1]], bot: [PAL.kabuk[1], PAL.kabuk[2]],
      sac: [PAL.gece[0], PAL.gece[1], PAL.gece[2]], kisaSac: true, el: PAL.ten[1] },
    esref: { ad: 'Eşref', silah: 'arbalet', gen: 0, boy: 0,
      ceket: [PAL.yaprak[2], PAL.yaprak[3], PAL.yaprak[4]], astar: PAL.kabuk[1], etek: 'orta',
      atki: null, pant: [PAL.kabuk[1], PAL.kabuk[2]], bot: [PAL.kabuk[2], PAL.kabuk[3]],
      sac: [PAL.gece[1], PAL.gece[2], PAL.tas[0]], gozluk: 'yuvarlak', canta: true, el: PAL.kabuk[0] },
    /* düşman ve köylü görünüşleri (aynı iskelet; ART > 1.2: arka planın sis rampası kullanılmaz) */
    oduncu: { ad: 'Sisli Oduncu', silah: 'balta', gen: 1, boy: 0, sisli: true,
      ceket: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], astar: PAL.gece[2], etek: 'uzun', atki: null,
      pant: [PAL.gece[2], PAL.tas[0]], bot: [PAL.gece[1], PAL.gece[2]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], baslik: true, yuz: 'bos', el: PAL.kemik[0] },
    koylu: { ad: 'Köylü', silah: null, gen: 1, boy: 0,
      ceket: [PAL.kabuk[1], PAL.kabuk[2], PAL.kabuk[3]], astar: PAL.kabuk[0], etek: 'orta', atki: null,
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.kabuk[2], PAL.kabuk[3], PAL.kabuk[4]], el: PAL.ten[1] },
    muhafiz: { ad: 'Saray Muhafızı', silah: 'mizrak', gen: 1, boy: 0,
      ceket: [PAL.kabuk[0], PAL.kabuk[1], PAL.kabuk[2]], astar: PAL.kehribar[0], etek: 'orta', atki: null, serit: PAL.kehribar[1],
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.gece[0], PAL.gece[1]], sac: [PAL.gece[1], PAL.gece[2], PAL.tas[0]], migfer: true, kalkan: true, el: PAL.kabuk[0] },
    /* NPC görünüşleri (4.4; geçici, kullanıcı yeniden çizebilir) */
    tolga: { ad: 'Tolga Hoca', silah: null, gen: 2, boy: 0,                    // tüccar: uzun kahverengi palto, kehribar şerit, yuvarlak gözlük, çanta
      ceket: [PAL.kabuk[1], PAL.kabuk[2], PAL.kabuk[3]], astar: PAL.kehribar[0], etek: 'uzun', atki: null, serit: PAL.kehribar[1],
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], gozluk: 'yuvarlak', canta: true, el: PAL.ten[1] },
    kova: { ad: 'Kova Nine', silah: null, gen: 0, boy: 1,                       // yaşlı kadın: koyu şal, başörtüsü, sırtında yağ şişeleri
      ceket: [PAL.sis[0], PAL.sis[1], PAL.sis[2]], astar: PAL.kabuk[1], etek: 'uzun', atki: [PAL.tehlike[0], PAL.tehlike[1], PAL.kabuk[3]],
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[0], PAL.kabuk[1]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], baslik: true, canta: true, el: PAL.ten[1] },
    mumbaci: { ad: 'Mum Bacı', silah: null, gen: 0, boy: 0,                    // Tarikat öncüsü: soluk cübbe, kehribar şerit, başlık
      ceket: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], astar: PAL.kehribar[1], etek: 'uzun', atki: null, serit: PAL.kehribar[2],
      pant: [PAL.tas[0], PAL.tas[1]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], baslik: true, el: PAL.ten[2] },
    ninni: { ad: 'Ninni Ana', silah: null, gen: 1, boy: -1, sisli: true,        // sisli anne: uzun yırtık örtü, yüz yok
      ceket: [PAL.sis[1], PAL.sis[2], PAL.sis[3]], astar: PAL.gece[2], etek: 'uzun', atki: null,
      pant: [PAL.gece[2], PAL.tas[0]], bot: [PAL.gece[1], PAL.gece[2]], sac: [PAL.sis[2], PAL.sis[3], PAL.sis[4]], baslik: true, yuz: 'bos', el: PAL.sis[4] },
    /* Phase 5.1: köy ve orman NPC'leri */
    melisa: { ad: 'Melisa', silah: null, gen: 0, boy: 0,                          // köyün muhtarı, Merve'nin annesi: koyu yün ceket, kahverengi atkı, topuz
      ceket: [PAL.gece[2], PAL.tas[0], PAL.tas[1]], astar: PAL.kabuk[1], etek: 'uzun', atki: [PAL.kabuk[2], PAL.kabuk[3], PAL.kabuk[4]],
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[0], PAL.kabuk[1]], sac: [PAL.kabuk[1], PAL.kabuk[2], PAL.kabuk[3]], at: true, el: PAL.ten[1] },
    merve: { ad: 'Merve', silah: null, gen: -1, boy: 0, cocuk: true,               // çocuk: dünyada js/dunya/dilim.js > MERVE çizimi kullanılır (aynı piksel ölçeği)
      ceket: [PAL.kabuk[2], PAL.kabuk[3], PAL.kabuk[4]], astar: PAL.kabuk[1], etek: 'kisa', atki: [PAL.sis[2], PAL.sis[3], PAL.sis[4]],
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.gece[1], PAL.gece[2], PAL.tas[0]], at: true, el: PAL.ten[2] },
    pitircik: { ad: 'Pıtırcık', silah: null, gen: -1, boy: 1,                     // posta çırağı: koyu ceket, kehribar çanta kayışı, kızıl saç
      ceket: [PAL.kabuk[0], PAL.kabuk[1], PAL.kabuk[2]], astar: PAL.gece[1], etek: 'kisa', atki: null, serit: PAL.kehribar[2],
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.kabuk[3], PAL.kabuk[4], PAL.kehribar[2]], kisaSac: true, canta: true, el: PAL.ten[1] },
    kont: { ad: 'Kont Pus', silah: null, gen: 2, boy: 0,                           // Kont: koyu kehribar kaftan, altın şerit, gümüş saç
      ceket: [PAL.kehribar[0], PAL.kehribar[1], PAL.kehribar[2]], astar: PAL.gece[1], etek: 'uzun', atki: null, serit: PAL.kehribar[3],
      pant: [PAL.gece[1], PAL.gece[2]], bot: [PAL.gece[0], PAL.gece[1]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], el: PAL.ten[2] },
    oncu: { ad: 'Öncü Selim', silah: null, gen: 1, boy: 0,                         // Tarikat öncüsü: soluk cübbe, başlık, kehribar şerit
      ceket: [PAL.tas[1], PAL.kemik[0], PAL.kemik[0]], astar: PAL.kehribar[1], etek: 'uzun', atki: null, serit: PAL.kehribar[2],
      pant: [PAL.tas[0], PAL.tas[1]], bot: [PAL.kabuk[1], PAL.kabuk[2]], sac: [PAL.kabuk[1], PAL.kabuk[2], PAL.kabuk[3]], baslik: true, el: PAL.ten[1] },
    ninni_insan: { ad: 'Ninni Ana', silah: null, gen: 1, boy: -1,             // hatırladıktan sonra: koyu örtü, gerçek yüz
      ceket: [PAL.gece[2], PAL.tas[0], PAL.tas[1]], astar: PAL.kabuk[1], etek: 'uzun', atki: null,
      pant: [PAL.gece[2], PAL.tas[0]], bot: [PAL.gece[1], PAL.gece[2]], sac: [PAL.tas[0], PAL.tas[1], PAL.kemik[0]], baslik: true, el: PAL.ten[1] },
  },
  _c: {},
  _acik: null,
  acik(hex) {                       // bir ton açığı (kenar ışığı)
    if (!this._acik) {
      const A = this._acik = {};
      for (const k in PAL) { const R = PAL[k]; for (let i = 0; i < R.length - 1; i++) A[R[i]] = R[i + 1]; }
      A[PAL.gece[2]] = PAL.tas[0]; A[PAL.kabuk[4]] = PAL.kehribar[3];
    }
    return this._acik[hex] || hex;
  },
  /* silah: imza silahının yerine çizilecek silah (kuburluk, balta) ya da 'yok' */
  al(tip, poz, kare, silah) {
    const n = this.KARE[poz] || 1; kare = ((kare | 0) % n + n) % n;
    const key = tip + '|' + poz + '|' + kare + '|' + (silah || '');
    if (this._c[key]) return this._c[key];
    const T0 = this.TIP[tip] || this.TIP.goko, T = silah ? { ...T0, silah } : T0, S = this.iskelet(poz, kare, T);
    if (silah === 'yok') S.silah = null;
    if (silah === 'kalkansiz') { S.kalkanYok = true; S.silah = S.silah || { a: 100, l: 1 }; T.silah = T0.silah; }
    else if (silah && !S.silah && poz !== 'firlat') S.silah = { a: poz === 'atis' ? 0 : ({ mizrak: -75, balta: 115, kazma: 120, cifte: 60, mesale: -60 }[silah] ?? 100), l: 1 };
    if (!silah && !S.silah && (T.silah === 'mizrak' || T.silah === 'balta' || T.silah === 'kurek') && poz !== 'olum') S.silah = { a: T.silah === 'mizrak' || T.silah === 'kurek' ? -75 : 115, l: 1 };
    return (this._c[key] = this.ciz(T, S, tip));
  },
  /* test ve belge için: bütün pozların sayfası (her poz bir satır) */
  sayfa(tip, silah) {
    const pozlar = Object.keys(this.KARE), T = Sanat.tuval(8 * 40 + 70, pozlar.length * 46 + 4), g = T.g;
    g.fillStyle = PAL.sis[1]; g.fillRect(0, 0, T.c.width, T.c.height);
    pozlar.forEach((p, i) => { for (let k = 0; k < this.KARE[p]; k++) g.drawImage(this.al(tip, p, k, p === 'atis' ? 'kuburluk' : silah), 66 + k * 40 - 4, i * 46 + 2); });
    return { c: T.c, pozlar };
  },
  /* beyaz silüet (vuruş parlaması) */
  _b: {},
  beyaz(img, renk = PAL.kemik[0]) {
    const k = img.__id || (img.__id = Math.random().toString(36).slice(2)), key = k + renk;
    if (this._b[key]) return this._b[key];
    const T = Sanat.tuval(img.width, img.height); T.g.drawImage(img, 0, 0); T.g.globalCompositeOperation = 'source-in'; T.g.fillStyle = renk; T.g.fillRect(0, 0, img.width, img.height);
    return (this._b[key] = T.c);
  },

  /* ---------------- iskelet ----------------
     Yerel koordinat: x ileri (yüzün baktığı yön), y aşağı; ayak tabanı y=35, gövde ortası x≈9.
     Dönen: { by (gövde aşağı kayması), lean (omuzun kalçaya göre öne kayması), kalca [x,y], bacak [[diz, ayak] arka, [diz, ayak] ön],
              kol { a: [dirsek, el] arka, o: [dirsek, el] ön }, bas [x,y] (sol üst), etek (açılma), atki (akış), silah { a (derece), l } | null,
              egik (baş eğimi px), yat (yatay gövde: ölüm/pike) } */
  iskelet(poz, k, T) {
    const S = { by: 0, lean: 0, kalca: [9, 22], bacak: [[[7, 29], [6, 35]], [[11, 29], [12, 35]]],
      kol: { a: [[6, 17], [6, 21]], o: [[11, 17], [12, 21]] }, etek: 0, atki: 1, silah: null, egik: 0, yat: 0, basY: 0 };
    const sin = Math.sin, cos = Math.cos, P2 = Math.PI * 2;
    const omuz = () => [9 + S.lean, 12 + S.by];
    const kol = (taraf, dirsek, el) => { S.kol[taraf] = [dirsek, el]; };
    const silah = (a, l = 1) => { S.silah = { a, l }; };
    switch (poz) {
      case 'dur': {
        S.by = k >= 2 ? 1 : 0; S.atki = 1 + (k % 2);
        S.bacak = [[[7, 29], [6, 35]], [[11, 29], [11, 35]]];
        kol('a', [7, 17 + S.by], [7, 22 + S.by]); kol('o', [11, 17 + S.by], [11, 22 + S.by]);
        break;
      }
      case 'kos': {
        const f = k / 8 * P2, s = sin(f), c = cos(f);
        S.by = Math.round(Math.abs(c) * -1 + 1); S.lean = 1; S.etek = 2 + Math.round(Math.abs(s)); S.atki = 3 + (k % 2);
        const ayak = (ph) => { const ss = sin(ph), cc = cos(ph); return [[9 + ss * 2.5 + (cc > 0 ? 1.5 : 0), 29 - Math.max(0, cc) * 2 + S.by * 0], [9 + ss * 5.5, 35 - Math.max(0, cc) * 3.5]]; };
        S.bacak = [ayak(f + Math.PI), ayak(f)];
        kol('a', [8 - s * 2, 17 + S.by], [9 - s * 4.5, 21 + S.by - Math.abs(s)]); kol('o', [11 + s * 2, 17 + S.by], [12 + s * 4, 20 + S.by - Math.abs(s) * 1.5]);
        break;
      }
      case 'zipla': {
        S.lean = 0; S.etek = 1; S.atki = 2;
        if (k === 0) { S.bacak = [[[7, 28], [5, 33]], [[12, 27], [11, 32]]]; kol('a', [6, 15], [4, 13]); kol('o', [12, 16], [14, 14]); }
        else { S.by = -1; S.bacak = [[[8, 27], [6, 31]], [[12, 26], [11, 31]]]; kol('a', [6, 15], [5, 18]); kol('o', [12, 16], [14, 19]); }
        break;
      }
      case 'dus': {
        S.etek = -2; S.atki = 4; S.lean = 0;
        S.bacak = [[[7, 29], [6 - k, 35]], [[11, 29], [12, 34]]];
        kol('a', [6, 14], [4 - k, 11]); kol('o', [12, 14], [15, 12 + k]);
        break;
      }
      case 'in': {
        S.by = k === 0 ? 4 : 2; S.lean = 1; S.atki = 1;
        S.bacak = [[[6, 28 + S.by * 0.5], [5, 35]], [[13, 28 + S.by * 0.5], [12, 35]]];
        kol('a', [7, 18 + S.by], [6, 23 + S.by]); kol('o', [12, 18 + S.by], [14, 22 + S.by]);
        break;
      }
      case 'suz': {                       // ceketi kanat gibi açar
        S.etek = 6 + k; S.atki = 5; S.lean = 1; S.by = 0;
        S.bacak = [[[7, 28], [4, 33]], [[10, 28], [8, 34]]];
        kol('a', [4, 13], [0, 14 + k]); kol('o', [14, 13], [18, 14 + k]);
        break;
      }
      case 'kac': {                       // alçak atılma: gövde öne eğik, ön bacak uzun, arka bacak geride
        const D = [[3, 2], [6, 4], [6, 4], [3, 2]][k];
        S.by = D[0]; S.lean = D[1]; S.etek = 4; S.atki = 6;
        S.bacak = [[[5, 30], [1, 34]], [[13, 29], [16, 35]]];
        kol('a', [5, 18 + S.by], [2, 20 + S.by]); kol('o', [13, 18 + S.by], [15, 22 + S.by]);
        break;
      }
      case 'tutun': {                     // kenara tutunma: eller başın üstünde, bacaklar sarkık
        S.by = 2; S.etek = -1; S.atki = 1 + k;
        S.bacak = [[[8, 30], [7 + k, 36]], [[11, 30], [11, 36]]];
        kol('a', [9, 6], [12, -2]); kol('o', [13, 6], [15, -2]);
        break;
      }
      case 'tirman': {
        const D = [[-2, 0], [-6, 1], [-9, 2]][k];
        S.by = D[0]; S.lean = D[1]; S.etek = 0; S.atki = 2;
        if (k === 0) { S.bacak = [[[8, 28], [7, 34]], [[12, 26], [12, 31]]]; kol('a', [10, 6], [12, 3]); kol('o', [14, 7], [15, 3]); }
        else if (k === 1) { S.bacak = [[[8, 26], [6, 31]], [[13, 22], [12, 27]]]; kol('a', [11, 10], [13, 14]); kol('o', [14, 10], [15, 14]); }
        else { S.bacak = [[[7, 27], [6, 33]], [[12, 25], [12, 33]]]; kol('a', [8, 16], [9, 20]); kol('o', [12, 16], [14, 19]); }
        break;
      }
      case 'saldir': {                    // yerde kesik: hazırlık, vuruş, devam, toparlanma
        const L = [0, 2, 3, 1][k]; S.lean = L; S.atki = [2, 5, 5, 3][k]; S.etek = [1, 3, 3, 2][k];
        S.bacak = [[[6, 29], [4, 35]], [[12 + (k > 0 ? 1 : 0), 29], [13 + (k > 0 ? 2 : 0), 35]]];
        const E = [[[7, 13], [4, 9]], [[13, 14], [17, 15]], [[13, 17], [16, 21]], [[12, 17], [13, 20]]][k];
        kol('o', E[0], E[1]); kol('a', [6, 17], [5 + k, 21]);
        silah([235, 10, 45, 80][k], 1);
        break;
      }
      case 'saldirY': {
        S.lean = [1, 0, -1, 0][k]; S.atki = 3;
        S.bacak = [[[7, 29], [5, 35]], [[11, 29], [12, 35]]];
        const E = [[[12, 17], [14, 20]], [[13, 12], [14, 7]], [[11, 7], [10, 2]], [[12, 14], [13, 18]]][k];
        kol('o', E[0], E[1]); kol('a', [6, 17], [6, 21]);
        silah([45, -40, -90, 20][k], 1);
        break;
      }
      case 'havaKesik': {                 // havada dönen kesik
        S.by = -1; S.etek = 3; S.atki = 5;
        S.bacak = [[[8, 27], [6, 31]], [[12, 26], [12, 31]]];
        const a = k * 90, r = 6, cx = 10, cy = 16;
        const hx = cx + Math.cos(a * Math.PI / 180) * r, hy = cy + Math.sin(a * Math.PI / 180) * r;
        kol('o', [(11 + hx) / 2, (14 + hy) / 2], [hx, hy]); kol('a', [6, 15], [4, 17]);
        silah(a, 1);
        break;
      }
      case 'pike': {                      // aşağı pike: kılıç ayakların altında
        S.by = -2; S.etek = -3; S.atki = 6;
        S.bacak = [[[7, 25], [6, 30]], [[12, 25], [12, 30]]];
        kol('o', [11, 20], [10, 27 + k]); kol('a', [7, 18], [8, 25]);
        silah(90, 1);
        break;
      }
      case 'sarj': {                      // şarj: alçak duruş, kılıç geride
        S.by = 2; S.lean = -1; S.atki = 2 + k;
        S.bacak = [[[5, 29], [3, 35]], [[13, 29], [14, 35]]];
        kol('o', [8, 18], [4, 21]); kol('a', [6, 18], [3, 22]);
        silah(200 + k * 4, 1);
        break;
      }
      case 'agir': {                      // ağır yarma
        const L = [-1, 3, 4, 2][k]; S.lean = L; S.by = [1, 2, 3, 2][k]; S.atki = [2, 6, 6, 4][k]; S.etek = [1, 4, 4, 2][k];
        S.bacak = [[[5, 29], [3, 35]], [[13, 29], [15, 35]]];
        const E = [[[7, 8], [5, 3]], [[14, 12], [18, 13]], [[14, 20], [17, 25]], [[12, 18], [14, 22]]][k];
        kol('o', E[0], E[1]); kol('a', [E[0][0] - 2, E[0][1] + 1], [E[1][0] - 2, E[1][1] + 1]);
        silah([250, 0, 60, 95][k], 1.25);
        break;
      }
      case 'hasar': {
        S.lean = -2 - k; S.by = k; S.atki = 4; S.egik = -1; S.etek = 2;
        S.bacak = [[[6, 29], [4, 35]], [[11, 29], [11, 35]]];
        kol('a', [5, 14], [2, 11]); kol('o', [11, 14], [13, 10]);
        break;
      }
      case 'olum': {
        const D = [[2, -2], [7, 1], [12, 3], [17, 4]][k];
        S.by = D[0]; S.lean = D[1]; S.atki = 1; S.egik = k > 1 ? 2 : 0; S.etek = -1;
        S.bacak = k < 1 ? [[[6, 29], [5, 35]], [[11, 29], [12, 35]]] : k < 3 ? [[[6, 32], [2, 35]], [[12, 32], [10, 35]]] : [[[6, 33], [1, 35]], [[12, 33], [8, 35]]];
        kol('a', [7, 18 + D[0]], [6 + k, 24 + D[0] * 0.7]); kol('o', [11, 18 + D[0]], [12 + k, 24 + D[0] * 0.7]);
        break;
      }
      case 'atis': {                      // kuburluk: kol ileri uzanır
        S.lean = [0, -1, 0][k]; S.atki = 2;
        S.bacak = [[[6, 29], [4, 35]], [[12, 29], [13, 35]]];
        const E = [[[12, 15], [15, 16]], [[12, 13], [16, 12]], [[12, 16], [14, 18]]][k];
        kol('o', E[0], E[1]); kol('a', [6, 17], [6, 21]);
        silah(k === 1 ? -14 : 0, 0.55);
        break;
      }
      case 'firlat': {
        S.lean = [-1, 2, 1][k]; S.atki = 3;
        S.bacak = [[[6, 29], [4, 35]], [[12, 29], [13, 35]]];
        const E = [[[6, 11], [3, 8]], [[13, 11], [16, 9]], [[13, 16], [15, 19]]][k];
        kol('o', E[0], E[1]); kol('a', [7, 17], [8, 21]);
        break;
      }
      case 'durt': case 'durtA': {         // mızrak dürtüşü: geri çek, uzan (iki kare), toparlan; durtA aşağı çapraz (havada)
        const A = poz === 'durtA' ? 32 : 0, uz = [0, 1, 1, 0.4][k];
        S.lean = [-1, 2, 2, 0][k]; S.atki = 2 + k % 2; S.etek = k === 1 ? 2 : 0;
        S.bacak = k === 0 ? [[[6, 29], [4, 35]], [[12, 29], [13, 35]]] : [[[5, 29], [1, 35]], [[14, 28], [17, 35]]];
        kol('o', [11 + uz * 3, 16], [12 + uz * 6, 16 + (A ? 3 * uz : 0)]); kol('a', [7, 17], [9 + uz * 4, 17]);
        silah(A, 1);
        break;
      }
      case 'karsila': {                   // karşılama: alçak duruş, kılıç önde dik; k=1 savuşturma sonrası geri tepme
        S.by = 2; S.lean = k ? -2 : 1; S.atki = 2 + k; S.etek = 1;
        S.bacak = [[[5, 29], [2, 35]], [[13, 29], [15, 35]]];
        kol('o', [13, 15], [16, 14 + k]); kol('a', [7, 16], [12, 16 + k]);
        silah(k ? -55 : -80, 0.95);
        break;
      }
      case 'otur': {                      // yaralı oturma: sırtı arkaya (çite) yaslı, bacaklar önde; k=1 baş düşmüş
        S.by = 9; S.lean = -3; S.egik = k ? 3 : 1; S.etek = -1; S.atki = 1;
        S.bacak = [[[14, 23], [19, 35]], [[13, 21], [17, 35]]];
        kol('a', [4, 26], [2, 31]); kol('o', [10, 25], k ? [13, 31] : [12, 28]);
        break;
      }
      case 'sendele': {
        S.lean = -1 + k; S.by = 1; S.egik = 1;
        kol('a', [6, 17], [5, 22]); kol('o', [11, 17], [12, 22]);
        break;
      }
    }
    S.omuz = omuz();
    return S;
  },

  /* ---------------- çizim ---------------- */
  ciz(T, S, tip) {
    const W = this.W, H = this.H, OX = this.OX, OY = this.OY + (T.boy || 0), gen = T.gen || 0;
    const P = Sanat.tampon(W, H);
    const s = (x, y, c) => P.set(OX + Math.round(x), OY + Math.round(y), c);
    const r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) s(x + i, y + j, c); };
    const cizgi = (x0, y0, x1, y1, c, k = 1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; r(Math.round(x - (k - 1) / 2), Math.round(y - (k - 1) / 2), k, k, c); }
    };
    const cokgen = (pts, c) => {                 // tarama çizgisiyle dolu çokgen
      const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
      for (let y = y0; y <= y1; y++) {
        const xs = [];
        for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + 0.5 && by > y + 0.5) || (by <= y + 0.5 && ay > y + 0.5)) xs.push(ax + (y + 0.5 - ay) / (by - ay) * (bx - ax)); }
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) s(x, y, c);
      }
    };
    const by = S.by, [sx, sy] = S.omuz, [hx, hy] = [S.kalca[0], S.kalca[1] + by];
    const govdeG = 7 + gen;
    // arka kol
    const kolCiz = (k, renk, elRenk) => { const [d, e] = S.kol[k]; cizgi(sx + (k === 'a' ? -2 : 1), sy + 1, d[0], d[1], renk, 2); cizgi(d[0], d[1], e[0], e[1], renk, 2); r(e[0] - 1, e[1] - 1, 2, 2, elRenk); };
    kolCiz('a', T.ceket[0], T.el === PAL.ten[1] ? PAL.ten[0] : T.el);
    // arka bacak
    const bacakCiz = (b, renk, bot) => {
      const [[kx, ky], [fx, fy]] = S.bacak[b], kyy = ky + by * 0.5, hxb = hx + (b === 0 ? -2 : 1);
      cizgi(hxb, hy, kx, kyy, renk, 3); cizgi(kx, kyy, fx, fy - 2, renk, 2);
      if (T.dizBant) r(kx - 1, kyy - 1, 2, 2, PAL.kemik[0]);
      r(fx - 1, fy - 2, 4, 2, bot); s(fx + 2, fy - 1, bot);
    };
    bacakCiz(0, T.pant[0], T.bot[0]);
    // ceket arka eteği: kalçadan geriye ve aşağıya; ön açık (bacak görünür)
    const etekBoy = T.etek === 'uzun' ? 11 : T.etek === 'orta' ? 7 : 2, fl = S.etek;
    if (etekBoy > 2) cokgen([[hx - govdeG / 2 + 1, hy - 2], [hx - govdeG / 2 - 1 - Math.max(0, fl), hy + etekBoy - Math.max(0, fl) * 0.5], [hx - 1, hy + etekBoy - 1], [hx + 1, hy - 2]], T.astar);
    if (etekBoy > 2) cizgi(hx - govdeG / 2 - 1 - Math.max(0, fl), hy + etekBoy - Math.max(0, fl) * 0.5, hx - 1, hy + etekBoy - 1, T.ceket[0]);
    // gövde (ceket): geniş omuz, dar bel
    const oG = govdeG + 2;
    cokgen([[sx - oG / 2, sy - 1], [sx + oG / 2, sy - 1], [sx + oG / 2, sy + 2], [hx + govdeG / 2 - 1, hy], [hx - govdeG / 2 + 1, hy], [sx - oG / 2, sy + 2]], T.ceket[1]);
    cizgi(sx - oG / 2, sy, hx - govdeG / 2 + 1, hy, T.ceket[0]);                              // sırt gölgesi
    cizgi(sx + 2, sy + 1, hx + 2, hy - 1, T.ceket[0]);                                         // ceket açıklığı
    cizgi(sx + 3, sy + 1, sx + 4, sy + 4, T.ceket[2]);                                         // yaka
    r(hx - govdeG / 2 + 1, hy - 2, govdeG - 1, 1, PAL.gece[0]); s(hx + 1, hy - 2, PAL.tas[1]); // kemer, toka
    if (T.canta) { cizgi(sx - 3, sy, hx + 3, hy - 2, PAL.kabuk[3]); r(hx - govdeG / 2 - 1, hy - 3, 3, 4, PAL.kabuk[2]); }
    // kın (kılıç elde değilse): kalçada çapraz, ucu geride
    if (T.kin && !S.silah) { cizgi(hx, hy - 3, hx - 8, hy + 6, PAL.kabuk[3], 2); s(hx - 8, hy + 6, PAL.tas[1]); r(hx, hy - 4, 2, 2, PAL.kehribar[2]); }
    // ön bacak ve ön etek
    bacakCiz(1, T.pant[1], T.bot[1]);
    if (etekBoy > 2) cokgen([[hx - 1, hy - 2], [hx + 2, hy - 2], [hx + 2 + Math.max(0, fl) * 0.3, hy + 3], [hx - 1, hy + 4]], T.ceket[1]);   // kısa ön kanat
    // atkı
    if (T.atki) {
      r(sx - 3, sy - 2, 6 + gen, 2, T.atki[1]); r(sx, sy - 2, 3, 1, T.atki[2]);
      const n = 3 + S.atki;
      for (let i = 0; i < n; i++) s(sx - 3 - i, sy - 1 + Math.round(Math.sin(i * 0.9 + S.atki) * 0.7 + i * (S.atki > 3 ? 0.05 : 0.35)), i % 2 ? T.atki[0] : T.atki[1]);
    }
    // baş: 7x8, boyun; yüz öne bakar (burun, kulak, kaş, göz)
    const bx = sx - 3 + Math.round(S.lean * 0.3), byy = sy - 10 + S.egik;
    r(bx + 2, byy + 8, 3, 2, PAL.ten[0]);                                                     // boyun
    r(bx, byy, 7, 8, PAL.ten[1]); r(bx + 4, byy + 2, 3, 5, PAL.ten[2]); r(bx, byy + 4, 3, 4, PAL.ten[0]);
    s(bx + 7, byy + 4, PAL.ten[1]); s(bx + 7, byy + 5, PAL.ten[0]);                             // burun
    s(bx + 5, byy + 3, PAL.gece[0]); s(bx + 5, byy + 2, T.sac[0]);      // göz, kaş
    r(bx + 4, byy + 7, 3, 1, PAL.ten[0]); s(bx + 6, byy + 6, PAL.ten[1]);                       // çene
    s(bx + 2, byy + 4, PAL.ten[2]); s(bx + 2, byy + 5, PAL.ten[1]);                             // kulak
    // saç
    const sc = T.sac;
    r(bx - 1, byy - 1, 8, 2, sc[0]); r(bx - 1, byy + 1, 3, T.kisaSac ? 2 : 5, sc[0]); r(bx + 1, byy - 1, 5, 1, sc[1]);
    s(bx + 6, byy + 1, sc[0]); s(bx + 5, byy + 1, sc[1]);                                         // perçem
    if (!T.kisaSac) { s(bx + 3, byy, sc[2]); s(bx - 1, byy + 6, sc[1]); s(bx, byy + 6, sc[0]); }
    if (T.at) { r(bx - 3, byy + 1, 2, 2, sc[0]); cizgi(bx - 3, byy + 2, bx - 5 - S.atki * 0.4, byy + 6, sc[1]); }
    if (T.yuz === 'bos') {                          // sisli: yüz yok; yerinde soluk bir boşluk, iki karanlık göz çukuru
      r(bx + 1, byy + 1, 6, 7, PAL.kemik[0]); r(bx + 1, byy + 5, 3, 3, PAL.tas[1]);
      r(bx + 4, byy + 3, 2, 2, PAL.gece[0]); s(bx + 6, byy + 3, PAL.gece[1]); r(bx + 4, byy + 6, 2, 1, PAL.tas[0]);
    }
    if (T.baslik) {                                 // yırtık başlık: başı arkadan ve üstten sarar
      r(bx - 2, byy - 2, 8, 3, T.ceket[0]); r(bx - 2, byy + 1, 3, 8, T.ceket[0]); r(bx + 4, byy - 2, 3, 1, T.ceket[1]);
      s(bx - 2, byy + 9, T.ceket[1]); s(bx - 1, byy + 10, T.ceket[0]);
    }
    if (T.migfer) {                                 // Saray miğferi: tepeli, yanak siperli; burun parçası
      r(bx - 1, byy - 2, 8, 4, PAL.tas[0]); r(bx, byy - 3, 6, 1, PAL.tas[1]); r(bx - 1, byy + 2, 3, 5, PAL.tas[0]); s(bx + 6, byy + 2, PAL.tas[1]); s(bx + 6, byy + 3, PAL.tas[0]);
      r(bx + 1, byy - 4, 3, 1, PAL.kehribar[1]); s(bx + 3, byy - 1, PAL.kehribar[2]);
    }
    if (T.gozluk === 'pilot') {                     // alında pilot gözlüğü, camı çatlak
      r(bx - 1, byy + 1, 8, 1, PAL.tas[0]); r(bx + 3, byy, 3, 2, PAL.tas[1]); s(bx + 4, byy, PAL.kemik[0]); s(bx + 5, byy + 1, PAL.gece[0]);
    }
    if (T.gozluk === 'yuvarlak') { r(bx + 4, byy + 2, 3, 3, PAL.tas[0]); s(bx + 5, byy + 3, PAL.gece[0]); s(bx + 6, byy + 2, PAL.kemik[0]); }
    // silah (ön elde)
    const [, el] = S.kol.o;
    if (S.silah) this.silahCiz(T.silah, el, S.silah, s, cizgi, r);
    // ön kol
    kolCiz('o', T.ceket[2], T.el);
    if (T.serit) { cizgi(sx - 4, sy + 1, hx - 3, hy - 1, T.serit); r(hx - 3, hy - 2, govdeG - 1, 1, T.serit); }       // Saray şeridi
    if (T.kalkan && !S.kalkanYok) {                 // uzun kalkan: önde, Saray mührü (halka)
      const kx2 = sx + 4 + Math.max(0, S.lean), ky2 = sy + 1 + S.by * 0;
      r(kx2, ky2, 4, 16, PAL.tas[0]); r(kx2 + 3, ky2, 1, 16, PAL.tas[1]); r(kx2, ky2, 4, 1, PAL.kehribar[1]); r(kx2, ky2 + 15, 4, 1, PAL.kehribar[1]);
      s(kx2 + 1, ky2 + 6, PAL.kehribar[2]); s(kx2 + 2, ky2 + 7, PAL.kehribar[2]); s(kx2 + 1, ky2 + 8, PAL.kehribar[2]); s(kx2 + 2, ky2 + 6, PAL.kehribar[1]);
    }
    // kenar ışığı: öne ya da yukarı bakan dolu kenar bir ton açılır
    const D = P.D, dolu = (x, y) => x >= 0 && y >= 0 && x < W && y < H && D[(y * W + x) * 4 + 3] > 0;
    const hex = (x, y) => { const i = (y * W + x) * 4; return '#' + [D[i], D[i + 1], D[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); };
    const rim = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dolu(x, y) && (!dolu(x + 1, y) || !dolu(x, y - 1)) && (!dolu(x + 1, y - 1))) rim.push([x, y, this.acik(hex(x, y))]);
    for (const [x, y, c] of rim) P.set(x, y, c);
    // dış çizgi
    const cer = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!dolu(x, y) && (dolu(x - 1, y) || dolu(x + 1, y) || dolu(x, y - 1) || dolu(x, y + 1))) cer.push([x, y]);
    for (const [x, y] of cer) P.set(x, y, PAL.gece[0]);
    return P.bitir();
  },
  /* silahlar: a derece (0 ileri, 90 aşağı, -90 yukarı), l uzunluk çarpanı */
  silahCiz(tur, el, S, s, cizgi, r) {
    const a = S.a * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), [ex, ey] = el;
    if (tur === 'pala') {                          // Pervane Palası: kavisli, pirinç siperlik (planör pervanesinden)
      const L = 13 * S.l, nx = -sa, ny = ca;
      cizgi(ex - ca * 2, ey - sa * 2, ex, ey, PAL.kabuk[3]);                                    // sap
      cizgi(ex + nx * 2, ey + ny * 2, ex - nx * 2, ey - ny * 2, PAL.kehribar[1]);               // siperlik
      for (let i = 1; i <= L; i++) {
        const k = i / L, egri = Math.sin(k * Math.PI) * 1.6 * k, x = ex + ca * i + nx * egri, y = ey + sa * i + ny * egri;
        s(x, y, i > L - 2 ? PAL.kemik[0] : PAL.tas[1]); if (i < L - 3) s(x - nx, y - ny, i % 4 === 0 ? PAL.kemik[0] : PAL.tas[0]);
      }
    } else if (tur === 'hancer') {
      for (let i = 1; i <= 6; i++) s(ex + ca * i, ey + sa * i, i > 4 ? PAL.kemik[0] : PAL.tas[1]);
    } else if (tur === 'balyoz') {
      const L = 10 * S.l;
      cizgi(ex - ca * 3, ey - sa * 3, ex + ca * L, ey + sa * L, PAL.kabuk[3]);
      const hx = ex + ca * L, hy = ey + sa * L, nx = -sa, ny = ca;
      for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) s(hx + nx * i + ca * j, hy + ny * i + sa * j, Math.abs(i) === 3 ? PAL.tas[0] : PAL.tas[1]);
    } else if (tur === 'arbalet') {
      cizgi(ex - ca * 3, ey - sa * 3, ex + ca * 6, ey + sa * 6, PAL.kabuk[3], 2);
      const nx = -sa, ny = ca, ux = ex + ca * 5, uy = ey + sa * 5;
      cizgi(ux + nx * 4 - ca * 2, uy + ny * 4 - sa * 2, ux, uy, PAL.tas[0]); cizgi(ux - nx * 4 - ca * 2, uy - ny * 4 - sa * 2, ux, uy, PAL.tas[0]);
    } else if (tur === 'kuburluk') {
      cizgi(ex, ey, ex + ca * 7, ey + sa * 7, PAL.tas[0], 2); s(ex + ca * 7, ey + sa * 7, PAL.gece[0]); r(ex - 1, ey, 2, 3, PAL.kabuk[2]);
    } else if (tur === 'mizrak') {
      cizgi(ex - ca * 8, ey - sa * 8, ex + ca * 16, ey + sa * 16, PAL.kabuk[3]);
      for (let i = 16; i <= 20; i++) s(ex + ca * i, ey + sa * i, i > 18 ? PAL.kemik[0] : PAL.tas[1]);
    } else if (tur === 'kazma') {                  // madenci kazması: kısa sap, çift uçlu demir baş
      cizgi(ex - ca * 2, ey - sa * 2, ex + ca * 9, ey + sa * 9, PAL.kabuk[3]);
      const hx = ex + ca * 9, hy = ey + sa * 9, nx = -sa, ny = ca;
      for (let i = -4; i <= 4; i++) s(hx + nx * i - ca * Math.abs(i) * 0.3, hy + ny * i - sa * Math.abs(i) * 0.3, Math.abs(i) > 3 ? PAL.kemik[0] : PAL.tas[1]);
    } else if (tur === 'cifte') {                  // kırma çifte: iki namlu, ahşap dipçik
      cizgi(ex - ca * 4, ey - sa * 4, ex, ey, PAL.kabuk[3], 2); const nx = -sa, ny = ca;
      cizgi(ex, ey, ex + ca * 11, ey + sa * 11, PAL.tas[0]); cizgi(ex + nx, ey + ny, ex + ca * 11 + nx, ey + sa * 11 + ny, PAL.tas[1]); s(ex + ca * 11, ey + sa * 11, PAL.gece[0]);
    } else if (tur === 'mesale') {                 // meşale: sap, yağlı bez, titrek alev
      cizgi(ex - ca * 2, ey - sa * 2, ex + ca * 8, ey + sa * 8, PAL.kabuk[2]); r(ex + ca * 8 - 1, ey + sa * 8 - 1, 3, 3, PAL.kabuk[1]);
      s(ex + ca * 10, ey + sa * 10 - 1, PAL.kehribar[4]); s(ex + ca * 10, ey + sa * 10 - 2, PAL.kehribar[3]); s(ex + ca * 9 + 1, ey + sa * 9 - 3, PAL.tehlike[2]);
    } else if (tur === 'zipkin') {                 // Bekçi Zıpkını: uzun sap, kancalı demir uç, sarılı ip
      cizgi(ex - ca * 8, ey - sa * 8, ex + ca * 14, ey + sa * 14, PAL.kabuk[4]); const nx = -sa, ny = ca;
      for (let i = 14; i <= 19; i++) s(ex + ca * i, ey + sa * i, i > 17 ? PAL.kemik[0] : PAL.tas[1]); for (const k of [-1, 1]) { s(ex + ca * 16 + nx * 2 * k, ey + sa * 16 + ny * 2 * k, PAL.tas[1]); s(ex + ca * 15 + nx * 3 * k, ey + sa * 15 + ny * 3 * k, PAL.kemik[0]); }
      for (let i = -3; i <= 2; i++) s(ex + ca * i + nx, ey + sa * i + ny, i % 2 ? PAL.kemik[0] : PAL.kabuk[2]);
    } else if (tur === 'nobet') {                  // Nöbet Zinciri: halkalar, ucunda kurşun fener kabı
      const L = 14 * S.l; for (let i = 1; i <= L; i++) s(ex + ca * i, ey + sa * i + Math.sin(i / L * 3.1) * 2, i % 2 ? PAL.tas[1] : PAL.tas[0]);
      const hx = ex + ca * L, hy = ey + sa * L; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) < 4) s(hx + i, hy + j, Math.abs(i) + Math.abs(j) > 2 ? PAL.tas[0] : PAL.pas[2]); s(hx, hy, PAL.kehribar[3]);
    } else if (tur === 'kurek') {                  // tekne küreği
      cizgi(ex - ca * 7, ey - sa * 7, ex + ca * 11, ey + sa * 11, PAL.kabuk[4]); const nx = -sa, ny = ca; for (let i = 11; i <= 18; i++) for (let j = -1; j <= 1; j++) s(ex + ca * i + nx * j, ey + sa * i + ny * j, j ? PAL.kabuk[3] : PAL.kabuk[4]);
    } else if (tur === 'balta') {
      cizgi(ex - ca * 2, ey - sa * 2, ex + ca * 11, ey + sa * 11, PAL.kabuk[3]);
      const hx = ex + ca * 10, hy = ey + sa * 10, nx = -sa, ny = ca;
      for (let i = 0; i <= 4; i++) for (let j = -1; j <= 1; j++) s(hx + nx * i + ca * j, hy + ny * i + sa * j, i === 4 ? PAL.kemik[0] : PAL.tas[1]);
    }
  },
};
