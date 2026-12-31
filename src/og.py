"""OG image + touch icon for The Mascot: the title drawn hair by hair, on mown grass."""
import math, os, random, sys
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get("MASCOT_OUT", os.path.dirname(H)); F = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", int(s))
FUR = [((255, 211, 26), (214, 150, 0)), ((255, 106, 61), (190, 48, 16)), ((126, 214, 255), (38, 130, 200)), ((255, 158, 196), (214, 78, 134)), ((246, 240, 220), (196, 178, 140)), ((178, 132, 255), (104, 58, 200))]
INK = "#10240f"; random.seed(53)
def grass(w, h, s):
    im = Image.new("RGB", (w, h), "#0b6b38"); d = ImageDraw.Draw(im)
    for i in range(-2, w // s + 2, 2): d.polygon([(i * s, 0), (i * s + s, 0), (i * s + s - h * .18, h), (i * s - h * .18, h)], fill="#0a5f32")
    return im
def hair(im, l, x, y, font, i, n, ln):
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).text((x, y), l, font=font, fill=255, anchor="ls"); b = m.getbbox(); px = m.load(); d = ImageDraw.Draw(im); A, B = FUR[i]
    for k in range(n):
        hx, hy = random.uniform(b[0], b[2] - 1), random.uniform(b[1], b[3] - 1)
        if px[int(hx), int(hy)] < 128: continue
        t = k / n; L = ln * (1 - t * .4); an = 1.57 + math.sin(hx * .012 + i) * .55 - (hx - (b[0] + b[2]) / 2) / (b[2] - b[0]) * 1.1 + random.uniform(-.35, .35); v = min(1, max(0, (hy - b[1]) / (b[3] - b[1]) * .75 + random.uniform(-.35, .35) + (.5 - t) * .8))
        d.line([(hx, hy), (hx + math.cos(an) * L * .5 + 4, hy + math.sin(an) * L * .5), (hx + math.cos(an + .3) * L, hy + math.sin(an + .3) * L)], fill=tuple(int(a + (c - a) * v) for a, c in zip(A, B)), width=max(3, int(9 - t * 5)))
    return b
def eye(d, x, y, r, w):
    d.ellipse((x - r, y - r, x + r, y + r), fill="#fff", outline=INK, width=w); q = r * .48; ox, oy = r * .2, r * .3; d.ellipse((x + ox - q, y + oy - q, x + ox + q, y + oy + q), fill=INK); s = r * .14; d.ellipse((x + ox - q * .4 - s, y + oy - q * .5 - s, x + ox - q * .4 + s, y + oy - q * .5 + s), fill="#fff")
EYES = [(0, .3, .2, 44), (0, .72, .17, 54), (1, .5, .16, 60), (2, .38, .16, 38), (2, .66, .15, 50), (3, .42, .15, 54), (4, .3, .16, 46), (4, .7, .16, 46), (5, .3, .13, 52), (5, .68, .12, 38)]
im = grass(2400, 1260, 200); d = ImageDraw.Draw(im); B = "bagel-fat-one-latin-400-normal"; S = "shrikhand-latin-400-normal"
d.text((120, 300), "The", font=F(S, 250), fill="#ffd31a", anchor="ls"); f = F(B, 640)
while sum(d.textlength(c, font=f) + 6 for c in "MASCOT") > 2180: f = F(B, f.size - 6)
x, bx = 110, []
for i, c in enumerate("MASCOT"): bx.append(hair(im, c, x, 930 - [0, 16, -6, 12, -4, 20][i], f, i, 15000, 58)); x += d.textlength(c, font=f) + 6
for l, a, b, r in EYES: q = bx[l]; eye(d, q[0] + (q[2] - q[0]) * a, q[1] + (q[3] - q[1]) * b, r, 11)
n = sys.argv[1] if len(sys.argv) > 1 else ""; d.rectangle((0, 1080, 2400, 1092), fill="#fff"); d.text((120, 1180), "Who's in the suit, and how hot it gets", font=F(S, 74), fill="#fff", anchor="lm"); d.text((2280, 1180), "COLD.FYI NO. 53" + (f" - {n} SOURCES" if n else ""), font=F("ibm-plex-mono-latin-600-normal", 40), fill="#ffd31a", anchor="rm")
im.resize((1200, 630), Image.LANCZOS).save(f"{OUT}/og.png", optimize=True)
ic = grass(720, 720, 120); f = F(B, 690); q = hair(ic, "M", (720 - ImageDraw.Draw(ic).textlength("M", font=f)) / 2, 640, f, 0, 9000, 60); d = ImageDraw.Draw(ic); eye(d, 235, 300, 78, 14); eye(d, 485, 285, 96, 14)
ic.resize((180, 180), Image.LANCZOS).save(f"{OUT}/apple-touch-icon.png"); print("og ok")
