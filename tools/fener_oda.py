# Yıldız Taşı: Phase 5.3 Fener Burnu + Batık Köy oda üreteci. Çıktı: js/dunya/fener_veri.js (elle düzenleme yerine burada değiştir, yeniden üret).
# Odalar komutlarla oyulur; ortak kapılar iki odada da aynı satır/sütunda açılır (kapı hizası tutarlı). Kullanım: python tools/fener_oda.py
import json, os

ODALAR = {}
SIRA = []

class Oda:
    def __init__(s, id, ad, x, y, w, h, **k):
        s.id, s.ad, s.x, s.y, s.w, s.h = id, ad, x, y, w, h
        s.g = [['#'] * w for _ in range(h)]
        s.k = k; s.dekor = []; s.notlar = {}; s.dusman = []
        ODALAR[id] = s; SIRA.append(id)
    def oy(s, x0, y0, x1, y1, c='.'):
        for y in range(max(0, y0), min(s.h - 1, y1) + 1):
            for x in range(max(0, x0), min(s.w - 1, x1) + 1): s.g[y][x] = c
        return s
    def dol(s, x0, y0, x1, y1): return s.oy(x0, y0, x1, y1, '#')
    def plat(s, x0, x1, y): return s.oy(x0, y, x1, y, '=')
    def koy(s, x, y, c): s.g[y][x] = c; return s
    def not_(s, x, y, n, metin): s.g[y][x] = str(n); s.notlar[str(n)] = metin; return s
    def dek(s, *e): s.dekor.append(list(e)); return s
    def js(s):
        d = {'ad': s.ad, 'bolgeAdi': s.k.pop('bolge', 'Fener Burnu'), 'fener': True, 'x': s.x, 'y': s.y, 'w': s.w, 'h': s.h}
        d.update(s.k); d['harita'] = [''.join(r) for r in s.g]; d['dekor'] = s.dekor; d['notlar'] = s.notlar
        if s.dusman: d['dusman'] = s.dusman
        return d

def kapi_yan(a, b, satir0, satir1):
    """a'nın batı duvarı b'nin doğu duvarına komşu; satırlar dünya koordinatında"""
    A, B = ODALAR[a], ODALAR[b]
    assert A.x == B.x + B.w, (a, b)
    for gy in range(satir0, satir1 + 1):
        A.g[gy - A.y][0] = '.'; B.g[gy - B.y][B.w - 1] = '.'

def kapi_dik(ust, alt, sut0, sut1):
    """ust'un tabanı alt'ın tavanına komşu; sütunlar dünya koordinatında"""
    U, A = ODALAR[ust], ODALAR[alt]
    assert U.y + U.h == A.y, (ust, alt)
    for gx in range(sut0, sut1 + 1):
        for yy in range(U.h - 3, U.h): U.g[yy][gx - U.x] = '.'
        for yy in range(0, 3): A.g[yy][gx - A.x] = '.'

# ---------------- Fener Burnu (12) ----------------
# 1 Tuz Yolu: kamyonetin indirdiği yer; uçurum yolu; fener uzakta
r = Oda('fener_yol', 'Tuz Yolu', -262, -2, 46, 16, karanlik=0.5, malzeme='kiyi', sis=0.35, giris=[38, 12], su=None, firtina=0.6)
r.oy(0, 0, 44, 12).dol(14, 11, 18, 12).dol(27, 12, 31, 12).plat(20, 24, 8).plat(6, 10, 9)
r.koy(36, 12, 'S').koy(41, 12, 'y').not_(12, 12, 1, 'Yol taşı: "FENER BURNU". Altındaki dört köşeli yıldız kazınmış; kazıyan, taşı da çatlatmış.')
r.not_(25, 12, 2, 'Burnun ucunda fener yanıyor. Kimse orada değilmiş gibi; ama her gece aynı saatte yanıyor.')
r.dek('kamyonet', 40, 12).dek('tuzCit', 2, 12, 9).dek('isaretTasi', 11, 12).dek('kemikAg', 30, 11)

# 2 Kargalı Yamaç: dikey tırmanış; üstte Gece'nin kulübesine kapı; dipte Deniz Mağarası'na baca
r = Oda('fener_kayalik', 'Kargalı Yamaç', -302, -18, 40, 32, karanlik=0.52, malzeme='kiyi', sis=0.3, giris=[36, 28], su=None, firtina=0.7)
r.oy(1, 0, 38, 28).dol(26, 24, 37, 24).dol(16, 19, 25, 19).plat(5, 13, 15).dol(24, 13, 38, 14).plat(18, 22, 9).dol(2, 10, 7, 10)
r.oy(8, 29, 10, 31)                                   # baca: Deniz Mağarası'na
for yy in (29,): r.plat(8, 10, yy)
r.not_(30, 23, 1, 'Bir işaret direği; tepesinde parçalanmış bir bez. Bekçiler burada ışıkla haber verirmiş. Karga gagaları direği oymuş.')
r.not_(4, 9, 2, 'Kayaya oyulmuş çentikler: otuz yıl önce sayılmış günler. Son çentikten sonra kimse saymamış.')
r.dek('isaretDirek', 31, 23).dek('kargaTunek', 20, 18).dek('kargaTunek', 9, 14).dek('kemikAg', 12, 28)

# 3 Gece'nin Kulübesi (yamacın üstünde; Eftu'nun kısa bölümü burada)
r = Oda('fener_kulube', 'Gece\'nin Kulübesi', -262, -18, 24, 16, karanlik=0.62, malzeme='odun', sis=0.1, ic=True, giris=[3, 12], su=None, cikmaz=True)
r.oy(1, 2, 22, 12).plat(14, 19, 8).dol(9, 12, 10, 12)
r.not_(6, 12, 1, 'Bir masa, tek sandalye. Lamba fitili her gece aynı uzunlukta kesilmiş.')
r.not_(17, 7, 2, 'Rafta mavi mühürlü boş kutular. Hepsinin üstünde aynı el yazısı: "G."')
r.koy(20, 12, 'k')                                    # paketin ambalajı (Eftu'nun yüzleşmesi; 5c)
r.dek('masa', 5, 12).dek('lamba', 6, 9).dek('raf', 15, 7).dek('pencere', 11, 6)

# 4 Gelgit Kıyısı: gelgit alçakken kumsal yolu açık; yüksekken su seni Gelgit Kulesi'nin çıkıntısına taşır
r = Oda('fener_kiyi', 'Gelgit Kıyısı', -348, -2, 46, 16, karanlik=0.5, malzeme='kiyi', sis=0.3, giris=[42, 12], su=[13.4, 8.2], firtina=0.8)
r.oy(1, 0, 44, 12).oy(14, 13, 30, 13).dol(10, 12, 12, 12).dol(33, 11, 35, 12).dol(9, 5, 18, 5)
r.oy(36, 13, 39, 15)                                  # Batık Köy'e iniş (dibe)
r.not_(22, 13, 1, 'Gelgit havuzunda yüzü kumda bir çocuk ayakkabısı. Bağcığı denizci düğümüyle bağlanmış.')
r.not_(16, 4, 2, 'Çıkıntıda kazınmış: "Su yükselince buraya çık. Kule seni görür."')
r.dek('kayik', 26, 13).dek('kemikAg', 4, 12).dek('dalgaKiran', 40, 12)

# 5 Gelgit Kulesi (Bekçilerin gelgit istasyonu; gelgit tablosu)
r = Oda('fener_gelgit', 'Gelgit Kulesi', -340, -34, 22, 32, karanlik=0.6, malzeme='kiyi', sis=0.1, ic=True, giris=[6, 28], su=None, cikmaz=True)
r.oy(1, 1, 20, 30)
for i, yy in enumerate(range(26, 3, -4)): r.plat(2 + (i % 2) * 9, 10 + (i % 2) * 9, yy)
r.dol(1, 5, 20, 5).oy(3, 5, 6, 5)
r.koy(14, 4, 'g').koy(17, 4, 'c')                     # gelgit tablosu (bilgi aracı), gelgiti çeviren çark
r.not_(8, 4, 1, 'Duvarda tebeşirle gelgit saatleri; her satırın yanında bir ad. Son satır: "Gece. Tek başına."')
r.dek('carh', 17, 4).dek('pencere', 10, 14)

# 6 Bekçi İskelesi: Kayıkçı, deniz kapısı (Bekçi işareti ya da gece yüzerek)
r = Oda('fener_iskele', 'Bekçi İskelesi', -386, -2, 38, 16, karanlik=0.5, malzeme='kiyi', sis=0.35, giris=[34, 12], su=[12.6, 9.0], firtina=0.8)
r.oy(1, 0, 36, 12).oy(13, 13, 34, 14).plat(13, 19, 10).plat(26, 34, 10)
for yy in (3, 6, 9): r.plat(3, 8, yy)
r.oy(0, 9, 0, 12)
for yy in range(9, 13): r.koy(1, yy, 'T')               # Deniz Kapısı (grup kapısı fener_iskele_T)
r.oy(1, 13, 3, 14).oy(0, 13, 0, 14)                   # kapının altından su altı geçidi (gece yüzerek)
r.koy(30, 12, 'S').koy(3, 12, 'U')
r.not_(10, 12, 1, 'Kapıda Bekçi işareti: dört köşeli yıldız. İşareti tanıyan geçer; tanımayan ya yüzer ya bekler.')
r.dek('iskeleDirek', 13, 12).dek('iskeleDirek', 19, 12).dek('iskeleDirek', 26, 12).dek('kayik', 22, 12).dek('fici', 33, 12)

# 7 Yağ Deposu (Bekçilerin en büyük yağ kaynağı)
r = Oda('fener_depo', 'Yağ Deposu', -386, -18, 30, 16, karanlik=0.66, malzeme='kiyi', sis=0.1, ic=True, giris=[6, 12], su=None, cikmaz=True)
r.oy(1, 2, 28, 12).plat(14, 20, 8).dol(22, 10, 27, 12)
r.koy(24, 9, 'f').koy(17, 7, 'E')
r.not_(10, 12, 1, 'Yağ defteri. Otuz yıl önce: "Vadiye kırk fıçı. Köylere eşit." Sonra: "Saray el koydu." Son sayfa boş değil: Gece her ay bir fıçı yazmış, hep aynı yere: köy.')
r.dek('fici', 22, 9).dek('fici', 25, 9).dek('fici', 3, 12).dek('lamba', 12, 6).dek('raf', 15, 7)

# 8 Fener Kulesi Dibi (Gece kovalamacasının başı)
r = Oda('fener_kule_dip', 'Fener Kulesi Dibi', -422, -2, 36, 16, karanlik=0.5, malzeme='kiyi', sis=0.3, giris=[33, 12], su=[12.6, 11.6, 29, 36], firtina=1.0)
r.oy(0, 0, 35, 12).dol(8, 0, 29, 9).oy(16, 0, 19, 9).plat(16, 19, 3).plat(16, 19, 6).plat(16, 19, 9)
r.koy(32, 12, 'S')
r.not_(5, 12, 1, 'Kulenin kapısında yeni bir kilit. Eski kilit yerde; Saray mührü kazınmış.')
r.dek('fenerTaban', 8, 12, 22).dek('tuzCit', 30, 12, 5).dek('p3atki', 9, 12)

# 9 Fener Kulesi (iç merdiven)
r = Oda('fener_kule', 'Fener Kulesi', -414, -42, 22, 40, karanlik=0.62, malzeme='kiyi', sis=0.05, ic=True, giris=[7, 36], su=None)
r.oy(1, 1, 20, 38)
for i, yy in enumerate(range(34, 2, -4)): r.plat(1 + (i % 2) * 10, 10 + (i % 2) * 10, yy)
r.not_(4, 37, 1, 'Merdivenin altında seyir defteri sayfaları; deniz suyuyla kabarmış. Birinde: "Bu gece taşı fenere getirdik. Işık herkesin."')
r.not_(16, 13, 2, 'Duvarda bir çocuğun boy çizgileri. Yanlarında ad yok, yalnız yıllar; sonuncusu otuz yıl önce.')
r.dek('pencere', 5, 22).dek('pencere', 15, 10).dek('pencere', 15, 30)

# 10 Fener Odası (tepe; yağ kararı, Gece, Mete'nin penceresi)
r = Oda('fener_tepe', 'Fener Odası', -418, -56, 30, 14, karanlik=0.42, malzeme='kiyi', sis=0.2, giris=[13, 10], su=None, firtina=1.0, cikmaz=True)
r.oy(1, 0, 28, 10).dol(1, 11, 28, 13).oy(12, 11, 15, 13).plat(1, 4, 7).plat(25, 28, 7)
r.koy(20, 10, 'f')                                    # fenerin yağ haznesi (karar)
r.not_(7, 10, 1, 'Fenerin camında dört kişinin adı, elmasla kazınmış. Üçü otuz yıl önce silinmeye çalışılmış. Dördüncüsü taze: GECE.')
r.dek('fenerLamba', 15, 10).dek('korkuluk', 0, 7, 30)

# 11 Burun Ucu (Bekçi mezarları; manzara; meydan okuma)
r = Oda('fener_burun', 'Burun Ucu', -458, -2, 36, 16, karanlik=0.46, malzeme='kiyi', sis=0.4, giris=[33, 12], su=None, firtina=1.0, cikmaz=True)
r.oy(1, 0, 35, 12).dol(1, 9, 5, 12).plat(9, 13, 8).plat(17, 21, 5).dol(24, 10, 26, 12)
r.koy(22, 12, 'n').oy(34, 9, 34, 12, 'Ü')              # Son Nöbet: nöbet feneri; geçit dövüş sürerken kapanır
r.not_(14, 12, 1, 'Dört köşeli yıldızlı taşlar. Adları kazınmış, ama taşların arkasına biri yeniden yazmış: küçük, düzgün harflerle.')
r.not_(3, 8, 2, 'Burnun ucundan aşağıda, suyun altında çatılar seçiliyor. Bir köy. Haritalarda yok.')
r.dek('mezarYildiz', 10, 12).dek('mezarYildiz', 13, 12).dek('mezarYildiz', 16, 12).dek('mezarYildiz', 19, 12).dek('kargaTunek', 25, 9)

# 12 Deniz Mağarası (Dalgıç Feneri; Yankı Mağaraları'na kapalı geçit)
r = Oda('fener_magara', 'Deniz Mağarası', -302, 14, 40, 16, karanlik=0.85, malzeme='kiyi', sis=0.05, ic=True, giris=[9, 3], su=[12.4, 4.2])
r.oy(1, 1, 38, 12).oy(8, 0, 10, 0).dol(1, 4, 6, 4).plat(12, 17, 8).dol(24, 1, 24, 9).dol(28, 4, 37, 4).oy(29, 1, 37, 3)
for yy in (2,): r.plat(8, 10, yy)
r.oy(1, 9, 1, 12, 'Ü').oy(24, 10, 24, 12, 'Ü')        # yengeç dövüşünde iki yan geçit su perdesiyle kapanır (yukarıdaki baca açık kalır)
r.koy(33, 3, 'd')                                     # Dalgıç Feneri (boğulmuş bir dalgıcın elinde)
r.koy(38, 10, 'Q').koy(38, 11, 'Q')
r.not_(34, 12, 1, 'Duvarın arkasından soğuk bir hava ve uzak bir çan sesi. Yankı Mağaraları buradan geçiyor olmalı; ama kristal duvar kapalı.')
r.dek('dalgic', 33, 3).dek('kemikAg', 12, 12)

# ---------------- Batık Köy (4) ----------------
B = dict(bolge='Batık Köy')
r = Oda('batik_giris', 'Batık Köy Girişi', -348, 14, 46, 16, karanlik=0.72, malzeme='kiyi', sis=0.05, ic=True, giris=[38, 4], su=[6.2, 2.2], **B)
r.oy(1, 1, 44, 12).oy(36, 0, 39, 0).dol(30, 5, 40, 5).oy(36, 5, 39, 5).dol(4, 8, 11, 12).dol(18, 7, 24, 12).plat(26, 29, 9)
r.not_(21, 6, 1, 'Bir evin kapısında boyalı bir levha: "Yalnız Bekçiler ve aileleri." Boya otuz yıldır suyun altında.')
r.dek('batikEv', 4, 12, 8).dek('batikEv', 18, 12, 7).dek('yosunlar', 28, 12)

r = Oda('batik_meydan', 'Batık Meydan', -394, 14, 46, 16, karanlik=0.74, malzeme='kiyi', sis=0.05, ic=True, giris=[22, 1], su=[7.2, 2.6], **B)
r.oy(1, 1, 44, 12).dol(19, 3, 25, 12).dol(5, 7, 12, 12).dol(33, 8, 40, 12).oy(29, 13, 32, 15)
r.koy(22, 2, 'S')
r.not_(9, 6, 1, 'Muhtarlığın tahtası: köylülerin adları, her birinin yanında bir çentik. Saray\'ın askerleri geldiği gün sayılmış.')
r.not_(37, 7, 2, 'Kuyunun bileziğinde bir mendil bağlı. Suyun altında bile düğümü çözülmemiş.')
r.dek('batikEv', 5, 12, 8).dek('batikEv', 33, 12, 8).dek('cinar', 27, 12).dek('kuyuBatik', 36, 7)

r = Oda('batik_ambar', 'Su Altı Ambarı', -394, 30, 46, 14, karanlik=0.9, malzeme='kiyi', sis=0.02, ic=True, giris=[30, 2], su=[0.2, 0.2], cikmaz=True, **B)
r.oy(1, 1, 44, 11).oy(29, 0, 32, 0).dol(1, 4, 26, 5).dol(6, 8, 44, 9).oy(26, 4, 27, 5).oy(1, 8, 5, 9)
r.koy(40, 11, 'E').koy(4, 3, 'E')
r.not_(15, 11, 1, 'Ambarın küpleri mühürlü. Mühür Saray\'ın. Köy açken ambar doluymuş.')
r.dek('kup', 12, 11).dek('kup', 16, 11).dek('kup', 20, 11).dek('kemikAg', 34, 11)

r = Oda('batik_muhtar', 'Muhtarın Evi', -440, 14, 46, 18, karanlik=0.7, malzeme='kiyi', sis=0.05, ic=True, giris=[42, 12], su=[16.6, 16.6], cikmaz=True, **B)
r.oy(1, 1, 44, 12).oy(1, 14, 44, 16).oy(44, 9, 44, 12, 'Ü').plat(3, 7, 9).plat(38, 42, 9).plat(19, 25, 8)      # döşeme (satır 13) dövüşte iki yandan çöker (js/dunya/muhtar.js)
r.not_(28, 12, 1, 'Muhtarın masası. Defter açık; son sayfada köylülerin adları, hepsinin üstü çizilmiş. Altında boş bir satır.')
r.dek('masa', 27, 12)

# ---------------- görev nesneleri (Ö) ve sandıklar (5c-4) ----------------
for k, x, y in [('fener_gelgit', 5, 17), ('fener_kule', 18, 13), ('batik_giris', 9, 7), ('batik_ambar', 24, 11), ('fener_tepe', 26, 10), ('fener_burun', 2, 8), ('batik_meydan', 42, 12)]: ODALAR[k].koy(x, y, 'Ö')
ODALAR['fener_kayalik'].dek('sandik', 5, 9); ODALAR['batik_giris'].dek('sandik', 42, 12)

# ---------------- düşmanlar (tür, karo x, karo y [, yön]) ----------------
DUSMAN = {
    'fener_yol': [('karga', 8, 8), ('kabuklu', 22, 12), ('karga', 24, 7)],
    'fener_kayalik': [('karga', 20, 8), ('karga', 9, 14), ('kabuklu', 14, 28), ('karga', 34, 12)],
    'fener_kiyi': [('bogulmus', 19, 13), ('bogulmus', 28, 13), ('kabuklu', 6, 12)],
    'fener_gelgit': [('pervane', 5, 24), ('pervane', 14, 18), ('pervane', 6, 14), ('pervane', 14, 10)],
    'fener_iskele': [('bogulmus', 18, 14), ('bogulmus', 25, 14), ('pervane', 28, 8), ('pervane', 31, 8), ('karga', 5, 2)],
    'fener_depo': [('pervane', 11, 7), ('pervane', 13, 7), ('pervane', 16, 6), ('kabuklu', 14, 12)],
    'fener_kule_dip': [('bogulmus', 31, 12), ('kabuklu', 20, 12), ('karga', 5, 12)],
    'fener_kule': [('pervane', 5, 26), ('pervane', 15, 20), ('pervane', 6, 14), ('kabuklu', 14, 38)],
    'fener_magara': [('yengec', 18, 12)],
    'batik_giris': [('bogulmus', 14, 12), ('kabuklu', 34, 12), ('bogulmus', 21, 6)],
    'batik_meydan': [('bogulmus', 15, 12), ('bogulmus', 27, 12), ('kabuklu', 42, 12)],
    'batik_ambar': [('bogulmus', 12, 11), ('kabuklu', 24, 11), ('bogulmus', 34, 11)],
}
for k, L in DUSMAN.items(): ODALAR[k].dusman += [list(e) for e in L]

# ---------------- kapılar ----------------
kapi_yan('fener_yol', 'fener_kayalik', 7, 10)
kapi_yan('fener_kulube', 'fener_kayalik', -9, -6)
kapi_yan('fener_kayalik', 'fener_kiyi', 7, 10)
kapi_yan('fener_kiyi', 'fener_iskele', 7, 10)
kapi_yan('fener_iskele', 'fener_kule_dip', 7, 10)
kapi_yan('fener_kule_dip', 'fener_burun', 7, 10)
kapi_dik('fener_gelgit', 'fener_kiyi', -336, -333)
kapi_dik('fener_depo', 'fener_iskele', -382, -379)
kapi_dik('fener_kule', 'fener_kule_dip', -406, -403)
kapi_dik('fener_tepe', 'fener_kule', -406, -403)
kapi_dik('fener_kiyi', 'batik_giris', -312, -309)
kapi_dik('fener_kayalik', 'fener_magara', -294, -292)
kapi_yan('fener_magara', 'batik_giris', 23, 26)
kapi_yan('batik_giris', 'batik_meydan', 23, 26)
kapi_yan('batik_meydan', 'batik_muhtar', 23, 26)
kapi_dik('batik_meydan', 'batik_ambar', -365, -362)
# iskele kapısının dış yüzü: kule dibinin doğu duvarında su altı geçidi
ODALAR['fener_kule_dip'].oy(33, 13, 35, 14).g[13][35] = '.'; ODALAR['fener_kule_dip'].g[14][35] = '.'
# Batık Köy'den kıyıya dönüş basamakları
ODALAR['fener_kiyi'].plat(36, 39, 15); ODALAR['batik_giris'].plat(36, 39, 2)
# dikey geçitlerde basamaklar (zıplama ~3-4 karo)
ODALAR['fener_kiyi'].plat(12, 15, 1); ODALAR['fener_gelgit'].plat(4, 7, 29)
ODALAR['fener_iskele'].plat(4, 7, 0)
ODALAR['fener_kule_dip'].plat(16, 19, 0); ODALAR['fener_kule'].plat(8, 11, 38).plat(8, 11, 0).plat(6, 11, 3)

# çakışma denetimi
L = list(ODALAR.values())
for i, a in enumerate(L):
    for b in L[i + 1:]:
        assert not (a.x < b.x + b.w and b.x < a.x + a.w and a.y < b.y + b.h and b.y < a.y + a.h), ('çakışma', a.id, b.id)

bas = """'use strict';
/* Yıldız Taşı: Phase 5.3 Fener Burnu + Batık Köy, oda verisi. ÜRETİLDİ: tools/fener_oda.py (elle düzenleme; değişikliği üreteçte yap).
   Kat düzeni: kıyı şeridi y=-2 (taban satırı 11), kule ve kulübe yukarıda, Batık Köy kıyının altında (taban 27). Giriş Mert'in kamyonetiyle (Tuz Yolu).
   Yeni nesneler: y kamyonet (yolculuk) · g gelgit tablosu · d Dalgıç Feneri · k paketin ambalajı · c gelgit çarkı · n nöbet feneri (Son Nöbet) · f fenerin yağ haznesi. Su: [alçak, yüksek] gelgitte yüzey satırı.
   Mantık js/dunya/fener.js. */
const FENER_ODALAR = {
"""
out = bas + ''.join(f'  {k}: {json.dumps(ODALAR[k].js(), ensure_ascii=False)},\n' for k in SIRA) + '};\nObject.assign(ORMAN.odalar, FENER_ODALAR);\n'
yol = os.path.join(os.path.dirname(__file__), '..', 'js', 'dunya', 'fener_veri.js')
open(yol, 'w', encoding='utf-8').write(out)
print('yazıldı', len(SIRA), 'oda')
for k in SIRA:
    o = ODALAR[k]; print(k, o.x, o.y, o.w, o.h)
    for row in o.g: print('   ', ''.join(row))
