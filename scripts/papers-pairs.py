"""Screen beside PDF for every paper, and how much they differ. python scripts/papers-pairs.py <out dir>"""
import glob, os, sys, pymupdf
from PIL import Image, ImageChops, ImageFilter
O = sys.argv[1]; ims = []
for f in sorted(glob.glob(O + '/*.pdf')):
    d = pymupdf.open(f); s = Image.open(f[:-3] + 'png').convert('RGB'); W = 520; H = round(W * 1123 / 794)
    s = s.resize((W, H * len(d))); p = Image.new('RGB', (W, H * len(d)))
    for i, g in enumerate(d):
        x = g.get_pixmap(dpi=110); p.paste(Image.frombytes('RGB', (x.width, x.height), x.samples).resize((W, H)), (0, i * H))
    b = [i.convert('L').filter(ImageFilter.GaussianBlur(2)) for i in (s, p)]; ink = lambda i: i.point(lambda v: 255 if v < 150 else 0); lost = ImageChops.subtract(ink(b[0]), ink(b[1].filter(ImageFilter.MinFilter(5)))); n = sum(lost.histogram()[128:]); far = (n if n > 40 else 0) / max(1, sum(ink(b[0]).histogram()[128:])) * 100
    print(f'{os.path.basename(f):18} pages {len(d)}  ink lost {far:.2f}%  words {len(d[0].get_text().split())}'); o = Image.new('RGB', (2 * W + 6, H * len(d)), 'red'); o.paste(s, (0, 0)); o.paste(p, (W + 6, 0)); o.save(f[:-4] + '-pair.png'); ims.append((far, f))
bad = [f for a, f in ims if a > 1.5] + [f + ' runs to a second page' for _, f in ims if 'long' not in f and 'templates' not in f and len(pymupdf.open(f)) > 1]; print('FAIL', bad) if bad else print('every PDF matches its paper'); sys.exit(bool(bad))
