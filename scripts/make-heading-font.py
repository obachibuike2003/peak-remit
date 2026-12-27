"""Adds the naira sign and the Yoruba letters with a dot below to Outfit, which has neither.

Run from the project root, after `pip install fonttools`:
    python scripts/make-heading-font.py
Source: @expo-google-fonts/outfit (SIL Open Font License 1.1, no reserved font name).
"""
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

SRC = 'node_modules/@expo-google-fonts/outfit'
DOTTED = {0x1EB9: 'e', 0x1ECD: 'o', 0x1E63: 's', 0x1EB8: 'E', 0x1ECC: 'O', 0x1E62: 'S'}


def box(glyphs, name):
    pen = BoundsPen(glyphs)
    glyphs[name].draw(pen)
    return pen.bounds


def copy(glyphs, name, pen, dx=0, dy=0):
    rec = DecomposingRecordingPen(glyphs)
    glyphs[name].draw(rec)
    for op, args in rec.value:
        getattr(pen, op)(*[None if p is None else (p[0] + dx, p[1] + dy) for p in args])


def bar(pen, x0, x1, y0, y1):
    # Clockwise, like every outer shape in the font.
    pen.moveTo((x0, y0))
    pen.lineTo((x0, y1))
    pen.lineTo((x1, y1))
    pen.lineTo((x1, y0))
    pen.closePath()


def build(folder, thick):
    font = TTFont(f'{SRC}/{folder}/Outfit_{folder}.ttf')
    cmap, glyphs, metrics = font.getBestCmap(), font.getGlyphSet(), font['hmtx'].metrics
    made = {}

    left, _, right, top = box(glyphs, cmap[ord('N')])
    shift, reach = 24, 62
    pen = TTGlyphPen(None)
    copy(glyphs, cmap[ord('N')], pen, shift)
    for mid in (top * 0.5 + thick * 1.08, top * 0.5 - thick * 1.08):
        bar(pen, left + shift - reach, right + shift + reach, round(mid - thick / 2), round(mid + thick / 2))
    made[0x20A6] = ('naira', pen.glyph(), metrics[cmap[ord('N')]][0] + shift * 2)

    dot = cmap[ord('.')]
    dot_box = box(glyphs, dot)
    for code, base in DOTTED.items():
        name = cmap[ord(base)]
        base_box = box(glyphs, name)
        pen = TTGlyphPen(None)
        copy(glyphs, name, pen)
        dx = (base_box[0] + base_box[2] - dot_box[0] - dot_box[2]) / 2
        copy(glyphs, dot, pen, round(dx), round(-70 - dot_box[3]))
        made[code] = (f'uni{code:04X}', pen.glyph(), metrics[name][0])

    order = font.getGlyphOrder()
    for code, (name, glyph, width) in made.items():
        if name not in order:
            order = order + [name]
        font['glyf'][name] = glyph
        glyph.recalcBounds(font['glyf'])
        glyph.flags[0] |= 0x40  # shapes overlap
        metrics[name] = (width, glyph.xMin)
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[code] = name
    font.setGlyphOrder(order)
    font['maxp'].numGlyphs = len(order)
    font.save(f'assets/fonts/Outfit_{folder}.ttf')


build('600SemiBold', 58)
build('700Bold', 62)
