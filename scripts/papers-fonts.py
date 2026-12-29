"""Trim the paper fonts to Latin letters, in a plain form the PDF library reads without losing any. Run once per new font.
python scripts/papers-fonts.py   (needs: pip install fonttools)"""
import glob, os
from fontTools import subset
from fontTools.ttLib import TTFont
KEEP = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x192, *range(0x218, 0x21C), 0x2C6, 0x2DA, 0x2DC, *range(0x1E80, 0x1E86), *range(0x2010, 0x2016), *range(0x2018, 0x201F), *range(0x2020, 0x2023), 0x2026, 0x2030, 0x2039, 0x203A, 0x20AC, 0x2122, *range(0x2190, 0x2194), 0x2212]
for f in sorted(glob.glob('public/paper-kit/fonts/*.ttf')):
    o = subset.Options(); o.layout_features = []; o.hinting = False; o.notdef_outline = True; o.drop_tables += ['DSIG', 'GDEF', 'GPOS', 'GSUB', 'STAT', 'MVAR', 'HVAR']; o.glyph_names = False
    t = TTFont(f); s = subset.Subsetter(o); s.populate(unicodes=KEEP); s.subset(t)
    for g in t['glyf'].glyphs.values():  # newer "overlap" marks and nested parts are what the library trips on
        g.expand(t['glyf'])
        if g.isComposite(): c, e, fl = g.getCoordinates(t['glyf']); g.__dict__.pop('components', None); g.numberOfContours = len(e); g.coordinates, g.endPtsOfContours, g.flags = c, e, fl; from fontTools.ttLib.tables.ttProgram import Program; g.program = Program(); g.program.fromBytecode(b'')
        if g.numberOfContours > 0: g.flags = bytearray(x & 1 for x in g.flags)
    t.save(f); print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB', len(t.getBestCmap()), 'letters')
