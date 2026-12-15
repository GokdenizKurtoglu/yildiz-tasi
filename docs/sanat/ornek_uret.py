"""Yıldız Taşı sanat yönü örneği (Phase 1). Oyun kodunun dışında, yalnızca standart kütüphane.

Üretir: docs/sanat/palet.png, docs/sanat/ornek_sahne.png (320x180, 4 kat büyütülmüş).
Yöntem: her piksel (renk rampası, temel ton) olarak çizilir; son geçişte ışık hesaplanır ve
4x4 Bayer düzenli dithering ile rampadaki tona çevrilir. Böylece palet sınırlı kalır, ışık geçişleri dithering'le olur.
Çalıştırma: python docs/sanat/ornek_uret.py
"""
import math, os, random, struct, zlib

W, H, SCALE = 320, 180, 4
OUT = os.path.dirname(os.path.abspath(__file__))

# ---- Palet: 16 ortak çekirdek + 16 orman rengi = 32 ----
RAMPS = {
    # çekirdek
    'night':  ['#07080c', '#0c1118', '#121b24'],
    'stone':  ['#393b40', '#6c685b'],
    'amber':  ['#4a2414', '#8a4a1c', '#cf7d2e', '#f0b85a', '#faeab8'],
    'skin':   ['#4a2e26', '#9a6a50', '#d8a886'],
    'danger': ['#4a1016', '#8e2420', '#d9513a'],
    # orman bölgesi
    'fog':    ['#1c2a33', '#2b3d45', '#44595c', '#6b8582', '#a9c4bc'],
    'leaf':   ['#0b120f', '#13201a', '#1f3024', '#34432b', '#5e5a32'],
    'bark':   ['#120e10', '#241a1b', '#3b2a25', '#5e4231', '#8c6440'],
    'bone':   ['#c9c2a8'],
}
# bazı malzemeler iki rampayı ardışık kullanır (gece -> sis): koyu soğuk gölgeden açık sise
RAMPS['sky'] = RAMPS['night'] + RAMPS['fog'][:3]
RAMPS['metal'] = RAMPS['night'][1:] + RAMPS['stone'] + RAMPS['bone']

ORDER = ['night', 'stone', 'amber', 'skin', 'danger', 'fog', 'leaf', 'bark', 'bone']
PALETTE = []
for k in ORDER:
    for c in RAMPS[k]:
        if c not in PALETTE:
            PALETTE.append(c)
assert len(PALETTE) == 32, len(PALETTE)
PIDX = {c: i for i, c in enumerate(PALETTE)}

BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

# ---- Tuval: her piksel (ramp, temel ton (kesirli olabilir), ışık duyarlılığı, emisyon) ----
ramp = [[None] * W for _ in range(H)]
base = [[0.0] * W for _ in range(H)]
sens = [[1.0] * W for _ in range(H)]
emis = [[False] * W for _ in range(H)]
rim = [[0] * W for _ in range(H)]


def put(x, y, r, b, s=1.0, e=False):
    if 0 <= x < W and 0 <= y < H:
        ramp[y][x] = r; base[y][x] = b; sens[y][x] = s; emis[y][x] = e; rim[y][x] = 0


def rect(x0, y0, w, h, r, b, s=1.0):
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            put(x, y, r, b, s)


rnd = random.Random(7)


def noise1(x, seed):
    """Yumuşak 1B gürültü (değer gürültüsü)."""
    i = math.floor(x); f = x - i
    def h(n):
        return (math.sin(n * 127.1 + seed * 311.7) * 43758.5453) % 1.0
    t = f * f * (3 - 2 * f)
    return h(i) * (1 - t) + h(i + 1) * t


# ---- 1. Gökyüzü: üstte gece, ufka doğru sis ----
for y in range(H):
    for x in range(W):
        put(x, y, 'sky', 0.6 + 3.2 * (y / H) ** 1.4, 0.15)

# ---- 2. Uzak ağaçlar (soğuk silüet) ----
for i in range(26):
    tx = rnd.randint(-10, W + 10); tw = rnd.randint(5, 11)
    top = rnd.randint(10, 60)
    for y in range(top, 150):
        for x in range(tx, tx + tw):
            put(x, y, 'fog', 0.9 + 0.4 * ((x - tx) / tw), 0.25)
    # dal ve tepe kümeleri
    for _ in range(5):
        cx = tx + tw // 2 + rnd.randint(-14, 14); cy = top + rnd.randint(-6, 30); rr = rnd.randint(7, 15)
        for y in range(cy - rr, cy + rr):
            for x in range(cx - rr, cx + rr):
                d = math.hypot(x - cx, (y - cy) * 1.3)
                if d < rr * (0.75 + 0.25 * noise1(x * 0.4 + y * 0.3, i)):
                    put(x, y, 'fog', 0.7 + 0.5 * (1 - (y - cy + rr) / (2 * rr)), 0.25)

# ---- 3. Sis bandı: uzak katmanı dithering ile sise boğar ----
for y in range(70, 150):
    for x in range(W):
        k = 1 - abs(y - 118) / 48
        k *= 0.65 + 0.35 * noise1(x * 0.05 + y * 0.02, 3)
        k = max(0.0, min(1.0, (k - 0.25) * 3.5))
        if k > (BAYER[y % 4][x % 4] + 0.5) / 16:
            put(x, y, 'fog', 2.0 + 0.6 * k, 0.3)

# ---- 4. Yırtık şenlik flamaları (çevre anlatımı) ----
for x in range(168, 312):
    yy = int(58 + 10 * math.sin((x - 168) / 144 * math.pi))
    put(x, yy, 'bark', 1.6, 0.5)
    if (x - 168) % 13 == 0 and rnd.random() > 0.25:  # bazı flamalar kopmuş
        col = 'danger' if (x // 13) % 2 else 'fog'
        bb = 0.0 if col == 'danger' else 2.4
        for dy in range(1, 8):
            for dx in range(-3 + dy // 2, 4 - dy // 2):
                if rnd.random() > 0.12:
                    put(x + dx, yy + dy, col, bb, 0.35)

# ---- 5. Fısıltı Kayını (işaret yapısı): dev gövde ----
for y in range(0, 150):
    flare = 34 * (max(0, y - 108) / 40) ** 2.6
    x0 = int(22 - flare + 2 * noise1(y * 0.1, 9)); x1 = int(78 + flare + 2 * noise1(y * 0.1, 11))
    for x in range(x0, x1):
        u = (x - x0) / max(1, x1 - x0)
        b = 0.8 + 2.2 * (1 - abs(u - 0.62) * 1.6)  # yuvarlak gövde, ışık soldan-önden
        b += 0.9 * (noise1(x * 0.9, 5) - 0.5)       # dikey kabuk çizgileri
        put(x, y, 'bark', b, 0.8)
    # yosun lekeleri
    if y % 7 == 0:
        mx = x0 + rnd.randint(0, 12)
        for dx in range(rnd.randint(2, 6)):
            put(mx + dx, y, 'leaf', 2.2, 0.8)
# gövdeye oyulmuş dört köşeli yıldız ve dört çentik (tekrar eden simge)
STAR = ["...o...", "...o...", "..ooo..", "ooooooo", "..ooo..", "...o...", "...o..."]
for j, row in enumerate(STAR):
    for i, ch in enumerate(row):
        if ch == 'o':
            put(46 + i, 62 + j, 'bone', 0, 0.9)
for k in range(4):
    for j in range(4):
        put(45 + k * 2, 72 + j, 'bark', 0.3, 0.8)

# ---- 6. Zemin ----
for x in range(W):
    gy = int(146 + 3 * noise1(x * 0.06, 2))
    for y in range(gy, H):
        d = y - gy
        if d < 2:
            put(x, y, 'leaf', 2.6 - d * 0.6, 1.0)        # yosunlu üst kenar
        else:
            b = 1.6 - min(1.4, d * 0.05) + 0.6 * (noise1(x * 0.3 + y * 0.7, 4) - 0.5)
            put(x, y, 'bark', b, 1.0)
    if rnd.random() < 0.06:  # çimen telleri
        for t in range(rnd.randint(2, 5)):
            put(x, gy - 1 - t, 'leaf', 2.0 + t * 0.2, 1.0)
# kökler
for rx, rl in [(14, 60), (70, 40), (190, 30)]:
    for i in range(rl):
        x = rx + i; y = int(150 + i * 0.12 + 2 * math.sin(i * 0.3))
        for t in range(3):
            put(x, y + t, 'bark', 2.6 - t * 0.7, 1.0)
# taşlar
for sx, sw in [(96, 9), (205, 6), (300, 12)]:
    for y in range(146, 152):
        for x in range(sx, sx + sw):
            if (x - sx - sw / 2) ** 2 / (sw / 2) ** 2 + (y - 151) ** 2 / 25 < 1:
                put(x, y, 'stone', 0.9 + (151 - y) * 0.15, 1.0)

# ---- 7. Yıkık tahta geçit (sağda, platform) ----
for x in range(250, W):
    if x in (286, 287, 288):  # kırık boşluk
        continue
    put(x, 116, 'bark', 3.2, 1.0); put(x, 117, 'bark', 2.4, 1.0); put(x, 118, 'bark', 1.2, 1.0)
for px in (254, 280, 312):
    for y in range(119, 148):
        put(px, y, 'bark', 1.8, 1.0); put(px + 1, y, 'bark', 1.0, 1.0)
for x in range(250, W):  # sarkan ip
    yy = int(104 + 5 * math.sin((x - 250) / 70 * math.pi))
    put(x, yy, 'bark', 2.0, 1.0)

# ---- 8. Fener direği (kayıt noktası) ----
LX, LY = 118, 98  # fener alevi merkezi
for y in range(84, 147):
    put(112, y, 'bark', 2.4, 1.0); put(113, y, 'bark', 1.6, 1.0); put(111, y, 'bark', 0.8, 1.0)
for x in range(110, 122):
    put(x, 86, 'bark', 2.6, 1.0); put(x, 87, 'bark', 1.4, 1.0)
put(119, 88, 'metal', 2, 1.0); put(119, 89, 'metal', 2, 1.0)
LANTERN = [".ooooo.", "o.....o", "o.fff.o", "o.fFf.o", "o.fFf.o", "o.fff.o", "o.....o", ".ooooo."]
for j, row in enumerate(LANTERN):
    for i, ch in enumerate(row):
        x, y = 116 + i, 90 + j
        if ch == 'o':
            put(x, y, 'metal', 1.5, 0.6)
        elif ch == 'f':
            put(x, y, 'amber', 3, 0, True)
        elif ch == 'F':
            put(x, y, 'amber', 4, 0, True)
        elif ch == '.' and 0 < i < 6 and 0 < j < 7:
            put(x, y, 'amber', 2, 0, True)

# ---- 9. Sprite'lar ----
MAT = {
    'o': ('bark', 0.0, 1.0), 'h': ('bark', 1.0, 1.0), 'H': ('bark', 2.0, 1.0),
    's': ('skin', 1.0, 1.0), 'S': ('skin', 2.0, 1.0), 'd': ('skin', 0.0, 1.0), 'm': ('skin', 0.0, 1.0),
    'g': ('night', 2.0, 1.0), 'G': ('amber', 2.0, 0.6), 'c': ('fog', 4.0, 0.3),
    'j': ('bark', 2.0, 1.0), 'J': ('bark', 3.0, 1.0), 'k': ('bark', 1.0, 1.0),
    't': ('fog', 1.0, 1.0), 'T': ('fog', 2.0, 1.0),
    'p': ('night', 2.0, 1.0), 'P': ('fog', 0.0, 1.0),
    'b': ('bark', 1.0, 1.0), 'B': ('bark', 2.0, 1.0),
    'w': ('metal', 2.0, 1.0), 'W': ('metal', 4.0, 1.0), 'x': ('bark', 3.0, 1.0),
    'f': ('fog', 1.0, 0.7), 'F': ('fog', 2.0, 0.7), 'e': ('fog', 4.0, 0.0), 'u': ('bone', 0.0, 0.7),
    'a': ('metal', 3.0, 0.8), 'R': ('danger', 2.0, 0.0), 'n': ('night', 1.0, 1.0),
}
EMISSIVE = {'e', 'R'}

GOKO = [
    "......oooo........",
    ".....ohhhho.......",
    "....ohhHHhho......",
    "....oggGGgGGo.....",
    "....ohGcGgGGo.....",
    "....ohsssssdo.....",
    "....ohsSoSsdo.....",
    ".....osssssSo.....",
    ".....odssmsdo.....",
    "......odddo.......",
    "......odsdo.......",
    "....ookJJjkoo.....",
    "...okJJjttjjko....",
    "...okJjjtTjjjko...",
    "..okJJjjtTjjjko...",
    "..okJjjjttjjjko...",
    "..okjjjjttjjkko...",
    "..okjjjjttjjkSo...",
    "..oSdjjjttjjoSSo..",
    "..osdjjjjjjjoxxo..",
    "..oodkkkkkkkowWo..",
    "...obbbbBbbbowWo..",
    "...oppPPpppowWo...",
    "...oppPPppowWo....",
    "...oppPPppoWo.....",
    "...opppPpppoo.....",
    "...opppPpppo......",
    "...oppPPoppo......",
    "...oppPo.oppo.....",
    "...oppPo.oppo.....",
    "...oppPo..oppo....",
    "...oppPo..oppo....",
    "...oppPo..oppo....",
    "..obbbbo..obbbo...",
    "..obBbbo..obBbbo..",
    "..oooooo..oooooo..",
]
ODUNCU = [
    "..WWWW..................",
    ".WWWWWR.................",
    ".WWaaWWR................",
    ".WWaaWWR................",
    "..WWWWR.................",
    "...xx...................",
    "....xx..................",
    ".....xx.................",
    "......xx................",
    ".......xx...............",
    "........xu..............",
    ".......ouuo.............",
    "......ofuuffo...........",
    ".....offfFffoo..........",
    "....offFFFfffo..........",
    "....ofeffeffffo.........",
    "....offfffffffo.........",
    "...ooffffffffffo........",
    "..offffFFfffffffo.......",
    ".offfFFFFffffffffo......",
    ".offFFFFfffffffffo......",
    ".offFFFffffffffffo......",
    ".offFFffffffffffffo.....",
    ".offFfffffffffffffo.....",
    ".offffffffnfffffffo.....",
    "..offffffnfffnffffo.....",
    "..offfffffffffffffo.....",
    "..offffnffffffnfffo.....",
    "...offfffffffffffo......",
    "...offffoooooffffo......",
    "...offfo.....offfo......",
    "...offfo.....offfo......",
    "...offo......offo.......",
    "...offo......offo.......",
    "..offfo......offfo......",
    "..ooooo......ooooo......",
]


def blit(spr, ox, oy, over=None):
    for j, row in enumerate(spr):
        for i, ch in enumerate(row):
            if ch in MAT:
                r, b, s = (over or {}).get(ch, MAT[ch])
                put(ox + i, oy + j, r, b, s, ch in EMISSIVE)


blit(GOKO, 140, 147 - len(GOKO))
blit(ODUNCU, 222, 147 - len(ODUNCU), {'f': ('night', 1.0, 0.5), 'F': ('night', 2.0, 0.5), 'n': ('night', 0.0, 0.5), 'o': ('night', 0.0, 0.5)})

# kenar ışığı (rim): fenere bakan kenardaki sprite pikselleri bir ton açılır
SPR_BOX = [(140, 147 - len(GOKO), 18, len(GOKO)), (222, 147 - len(ODUNCU), 24, len(ODUNCU))]
for bx, by, bw, bh in SPR_BOX:
    for y in range(by, by + bh):
        for x in range(bx, bx + bw):
            if ramp[y][x] is None:
                continue
            spr = GOKO if bx == 140 else ODUNCU
            ch = spr[y - by][x - bx] if x - bx < len(spr[y - by]) else '.'
            left = spr[y - by][x - bx - 1] if x - bx - 1 >= 0 else '.'
            if ch not in ('.', 'o') and left in ('.', 'o') and ch not in EMISSIVE:
                rim[y][x] = 1

# sislinin ayak dibinde sis tutamları, fener çevresinde kıvılcım
for _ in range(90):
    x = 216 + int(rnd.gauss(14, 9)); y = 140 + int(rnd.gauss(4, 3))
    if 0 <= x < W and 0 <= y < H and rnd.random() > 0.3:
        put(x, y, 'fog', 3.0 + rnd.random(), 0.2)
for _ in range(14):
    a = rnd.random() * 6.28; d = rnd.uniform(8, 34)
    put(int(LX + math.cos(a) * d), int(LY - abs(math.sin(a)) * d * 0.9), 'amber', 3, 0, True)

# ön plan: koyu yaprak silüetleri (köşelerde)
for x in range(W):
    for y in range(H):
        cl = math.hypot(x / 60, (H - y) / 26) < 1 + 0.25 * noise1(x * 0.3, 8)
        cr = math.hypot((W - x) / 46, (H - y) / 34) < 1 + 0.3 * noise1(x * 0.25 + 3, 8)
        if cl or cr:
            put(x, y, 'leaf', 0.2, 0.15)


# ---- 10. Işık ----
def light(x, y):
    d = math.hypot(x - LX, (y - LY) * 1.1)
    lamp = max(0.0, 1 - d / 115) ** 1.6 * 1.45
    moon = 0.10 * (x / W) * (1 - y / H)          # sağ üstten soğuk, zayıf ay ışığı
    vign = 0.22 * (math.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)) ** 2)
    return 0.30 + lamp + moon - vign


img = [[0] * W for _ in range(H)]
for y in range(H):
    for x in range(W):
        r = ramp[y][x]
        cols = RAMPS[r]
        n = len(cols)
        if emis[y][x]:
            lvl = base[y][x]
        else:
            L = light(x, y)
            lvl = base[y][x] + (L - 0.45) * 3.2 * sens[y][x] + rim[y][x] * min(1.0, L * 1.6)
        fl = math.floor(lvl); fr = lvl - fl
        fr = max(0.0, min(1.0, (fr - 0.35) / 0.3))
        t = (BAYER[y % 4][x % 4] + 0.5) / 16
        i = int(fl + (1 if fr > t else 0))
        i = max(0, min(n - 1, i))
        img[y][x] = PIDX[cols[i]]


# ---- 11. PNG yazıcı (dizinli renk) ----
def write_png(path, pix, w, h, scale):
    raw = bytearray()
    for y in range(h * scale):
        raw.append(0)
        row = pix[y // scale]
        for x in range(w * scale):
            raw.append(row[x // scale])
    def chunk(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    plte = b''.join(bytes(int(c[k:k + 2], 16) for k in (1, 3, 5)) for c in PALETTE)
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w * scale, h * scale, 8, 3, 0, 0, 0))
    data += chunk(b'PLTE', plte) + chunk(b'IDAT', zlib.compress(bytes(raw), 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(data)


write_png(os.path.join(OUT, 'ornek_sahne.png'), img, W, H, SCALE)

# palet sayfası: her satır bir rampa (çekirdek üstte, orman altta), 16x16 kare, 3 kat
rows = [RAMPS[k] for k in ORDER]
pw, ph = 8 * 18 + 2, len(rows) * 18 + 2
pal = [[0] * pw for _ in range(ph)]
for j, cols in enumerate(rows):
    for i, c in enumerate(cols):
        for y in range(16):
            for x in range(16):
                pal[2 + j * 18 + y][2 + i * 18 + x] = PIDX[c]
write_png(os.path.join(OUT, 'palet.png'), pal, pw, ph, 3)
print('tamam:', len(PALETTE), 'renk')
