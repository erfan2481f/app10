import math, struct, zlib, os

# Akhgar icon: a chunky pixel flame on a 48x48 virtual grid, warm banded glow, night-indigo field.
G = 48
BASE = (13, 11, 26)
EDGE = (31, 26, 69)
RED, ORG, YEL, WHT = (214, 58, 50), (255, 138, 61), (255, 209, 102), (255, 241, 193)
SPARKS = [(10, 16, YEL), (37, 19, ORG), (12, 31, ORG), (35, 33, YEL), (24, 6, WHT), (31, 10, ORG), (16, 9, YEL)]


def hw(ny):
    if ny < 0.62:
        return 0.9 * (ny / 0.62) ** 1.4
    t = (ny - 0.62) / 0.38
    return 0.9 * math.sqrt(max(0.0, 1 - t * t))


def flame_cell(cx, cy):
    fx, fy = cx - 15, cy - 11
    if fx < 0 or fx > 17 or fy < 0 or fy > 25:
        return None
    nx = (fx + 0.5) / 18 * 2 - 1
    ny = (fy + 0.5) / 26
    w = hw(ny)
    if w < 0.02:
        return None
    lean = 0.22 * math.sin(ny * 3.4) * (1 - ny)
    d = abs(nx - lean) / w
    if d > 1:
        return None
    if d < 0.22 and ny > 0.5:
        return WHT
    if d < 0.5 and ny > 0.32:
        return YEL
    if d < 0.78:
        return ORG
    return RED


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def cell_color(cx, cy, mode):
    f = flame_cell(cx, cy)
    if f:
        return f, 1.0
    for sx, sy, c in SPARKS:
        if cx == sx and cy == sy:
            return c, 1.0
    dist = math.hypot(cx - 24, cy - 26)
    g = max(0.0, 1 - dist / 21) ** 2
    lvl = math.floor(g * 5) / 5
    if mode == 'fg':
        return ORG, lvl * 0.42
    c = lerp(lerp(EDGE, BASE, min(1, dist / 34)), (150, 62, 32), lvl * 0.9)
    if cx < 1 or cy < 1 or cx > G - 2 or cy > G - 2:
        c = (74, 58, 134)
    return c, 1.0


def png(path, N, mode, circle=False):
    raw = bytearray()
    for y in range(N):
        raw.append(0)
        for x in range(N):
            cx = min(G - 1, int(x / N * G))
            cy = min(G - 1, int(y / N * G))
            c, a = cell_color(cx, cy, mode)
            if circle:
                dx = (x + .5) / N * 2 - 1
                dy = (y + .5) / N * 2 - 1
                if math.hypot(dx, dy) > 1:
                    a = 0.0
            raw += bytes(c) + bytes([int(a * 255)])

    def ch(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', N, N, 8, 6, 0, 0, 0)) + ch(b'IDAT', zlib.compress(bytes(raw), 9)) + ch(b'IEND', b'')
    open(path, 'wb').write(data)


res = os.environ.get('RES', 'android/app/src/main/res')
for dn, (a, f) in {'mdpi': (48, 108), 'hdpi': (72, 162), 'xhdpi': (96, 216), 'xxhdpi': (144, 324), 'xxxhdpi': (192, 432)}.items():
    d = f'{res}/mipmap-{dn}'
    os.makedirs(d, exist_ok=True)
    png(f'{d}/ic_launcher.png', a, 'full')
    png(f'{d}/ic_launcher_round.png', a, 'full', True)
    png(f'{d}/ic_launcher_foreground.png', f, 'fg')
os.makedirs(f'{res}/values', exist_ok=True)
open(f'{res}/values/ic_launcher_background.xml', 'w').write('<?xml version="1.0" encoding="utf-8"?><resources><color name="ic_launcher_background">#0D0B1A</color></resources>')
os.makedirs(f'{res}/mipmap-anydpi-v26', exist_ok=True)
xml = '<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>'
for n in ('ic_launcher', 'ic_launcher_round'):
    open(f'{res}/mipmap-anydpi-v26/{n}.xml', 'w').write(xml)
print('icons ok')
