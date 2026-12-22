# Yankı Mağaraları oda içlerini düzenler (sağlamlaştırma 3d): kenar sütunları ve kapı açıklıkları korunur, içte yükseklik farkı,
# çukur, çöken zemin (%), barikat (C) ve nesneler eklenir. Kullanım (proje kökünden): python tools/magara_oda.py
# Bir kez çalıştırılır; js/dunya/magara_veri.js'i yerinde günceller (yedeği yedek/ altında). Düşman ve zemin dekorlarının
# yüksekliği oyunda (magara_kimlik.js > zeminHizala) yeni zemine göre ayarlanır.
import re, json, shutil, os, datetime
P = 'js/dunya/magara_veri.js'
s = open(P, encoding='utf-8').read()
gun = datetime.date.today().isoformat()
os.makedirs(f'yedek/{gun}_magara_oda', exist_ok=True); shutil.copy(P, f'yedek/{gun}_magara_oda/magara_veri.js')
NESNE = set('S1234567890EĞŞLUÖZAHOFBXMKYIJN')

def zemin(H, x):
    y = len(H) - 1
    while y >= 0 and H[y][x] == '#': y -= 1
    return y + 1
def koy(H, x, y, c):
    r = list(H[y]); r[x] = c; H[y] = ''.join(r)
def yukselt(H, x0, x1, h):
    for x in range(x0, x1 + 1):
        f = zemin(H, x)
        for y in range(f - h, f):
            if H[y][x] == '.': koy(H, x, y, '#')
def cukur(H, x0, x1, ust='.', alt='^'):
    for x in range(x0, x1 + 1):
        f = zemin(H, x); assert f < len(H), (x, f)
        koy(H, x, f, ust)
        if f + 1 < len(H): koy(H, x, f + 1, alt)
def raf(H, x0, x1, y, c='='):
    for x in range(x0, x1 + 1):
        if H[y][x] == '.': koy(H, x, y, c)
def sutun(H, x, y0, y1, c):
    for y in range(y0, y1 + 1): koy(H, x, y, c)
def nesne(H, x, c):
    koy(H, x, zemin(H, x) - 1, c)

ISLEM = {
  'magara_kuyu':     lambda H: (yukselt(H, 9, 12, 1), yukselt(H, 16, 18, 2)),
  'magara_asansor':  lambda H: (yukselt(H, 4, 7, 1), nesne(H, 14, 'ü')),                                   # J: asansör kafesi
  'magara_kamp':     lambda H: (yukselt(H, 12, 13, 2), yukselt(H, 25, 29, 1)),
  'magara_ray':      lambda H: (cukur(H, 19, 23), raf(H, 18, 24, 9), sutun(H, 37, 10, 11, 'C'), yukselt(H, 39, 40, 1)),   # dikenli yarık; barikat (vagon kırar)
  'magara_damla':    lambda H: (cukur(H, 14, 18, '%'), yukselt(H, 22, 25, 2), yukselt(H, 11, 12, 1)),        # çöken zemin, altında diken
  'magara_kristal':  lambda H: (yukselt(H, 9, 12, 2), yukselt(H, 16, 19, 1), nesne(H, 5, 'ı'), koy(H, 14, 8, 'ı'), koy(H, 25, 9, 'ı')),   # üç ışık kristali → Q
  'magara_galeri':   lambda H: (yukselt(H, 11, 13, 1), yukselt(H, 19, 21, 2)),
  'magara_tosun':    lambda H: (yukselt(H, 5, 8, 1), yukselt(H, 22, 23, 2)),
  'magara_gol':      lambda H: (yukselt(H, 27, 30, 1), yukselt(H, 6, 7, 1)),
  'magara_ocak':     lambda H: (yukselt(H, 5, 6, 2), yukselt(H, 28, 29, 2), yukselt(H, 15, 18, 1)),          # Kenan'ın arenası: iki yanda alçak sütun, ortada set
  'magara_can':      lambda H: (yukselt(H, 9, 11, 1), yukselt(H, 18, 20, 2)),
  'magara_sumuk':    lambda H: (yukselt(H, 23, 26, 2), yukselt(H, 4, 6, 1)),
  'magara_kopru':    lambda H: raf(H, 12, 15, 11, '%'),
  'magara_garnizon_kapi': lambda H: (yukselt(H, 6, 8, 1), yukselt(H, 21, 23, 2)),
  'magara_garnizon': lambda H: (yukselt(H, 3, 6, 1), yukselt(H, 18, 20, 1)),
  'magara_barut':    lambda H: (sutun(H, 21, 10, 13, 'C'), yukselt(H, 3, 5, 1)),                            # sandığın önünde çatlak duvar (fıçıyla patlat)
  'magara_avlu':     lambda H: (yukselt(H, 11, 12, 1), yukselt(H, 21, 22, 1)),
  'magara_duman':    lambda H: (raf(H, 4, 8, 9), raf(H, 25, 29, 9), yukselt(H, 3, 5, 1), yukselt(H, 28, 30, 1)),
  'magara_sarkit':   lambda H: (yukselt(H, 5, 8, 1), yukselt(H, 13, 14, 2)),
}
def degis(m):
    rid, d = m.group(1), json.loads(m.group(2))
    if rid in ISLEM and not d.get('_s3d'):
        H = list(d['harita']); ISLEM[rid](H); d['harita'] = H; d['_s3d'] = True
    return f'  {rid}: ' + json.dumps(d, ensure_ascii=False) + m.group(3)
s2 = re.sub(r'  (magara_\w+): (\{.*\})(,?\n)', degis, s)
open(P, 'w', encoding='utf-8').write(s2)
print('tamam')
