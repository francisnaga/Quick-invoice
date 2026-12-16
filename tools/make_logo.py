"""Generate the Quick Invoice logo SVGs. Dev tool, not deployed.
Usage: python3 tools/make_logo.py <path-to-Geist-Bold.ttf> logo   (needs: pip install fonttools uharfbuzz brotli)"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

GREEN, FLAP, INK = "#0b6b4a", "#7fd3ad", "#0e1110"

# ---------- the mark (512 x 512) ----------
# Naira: N built from two stems + diagonal, crossed by two bars that run past the stems like ruled lines.
N = "M150 376V136H198L314 312V136H362V376H314L198 200V376Z"
BARS = "M112 217H400V243H112ZM112 269H400V295H112Z"
# tile with the top-right corner cut (invoice dog-ear), 128 units
TILE = "M112 0H384L512 128V400A112 112 0 0 1 400 512H112A112 112 0 0 1 0 400V112A112 112 0 0 1 112 0Z"
FLAP = "M384 0L512 128H416A32 32 0 0 1 384 96Z"   # folded-over corner, rounded inner corner


def mark(tile=GREEN, flap=FLAP and "#7fd3ad", glyph="#fff", title="Quick Invoice"):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="t">'
            f'<title id="t">{title}</title>'
            f'<path d="{TILE}" fill="{tile}"/><path d="{FLAP}" fill="{flap}"/>'
            f'<path d="{N}{BARS}" fill="{glyph}"/></svg>')


def mark_mono():
    # one colour via currentColor; flap at reduced opacity so it still reads at one ink
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="t">'
            '<title id="t">Quick Invoice</title>'
            f'<path d="{TILE}" fill="currentColor"/>'
            f'<path d="{FLAP}" fill="#fff" fill-opacity=".45"/>'
            f'<path d="{N}{BARS}" fill="#fff"/></svg>')


def mark_maskable():
    # full-bleed square, glyph kept well inside the 80% safe circle, no fold (it would be masked away)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<rect width="512" height="512" fill="{GREEN}"/>'
            f'<g transform="translate(256 256) scale(.94) translate(-256 -256)"><path d="{N}{BARS}" fill="#fff"/></g></svg>')


def mark_apple():
    return mark_maskable()  # iOS rounds the corners itself; same full-bleed art


def favicon():
    # simplified for 16-32px: heavier glyph, no fold detail
    n = "M140 392V120H196L316 304V120H372V392H316L196 208V392Z"
    bars = "M96 212H416V246H96ZM96 266H416V300H96Z"
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<path d="{TILE}" fill="{GREEN}"/><path d="{FLAP}" fill="{FLAP and "#7fd3ad"}"/>'
            f'<path d="{n}{bars}" fill="#fff"/></svg>')


# ---------- wordmark outlines ----------
font = TTFont(FONT)
gs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm
hmtx = font["hmtx"]
try:
    import uharfbuzz as hb
    blob = hb.Blob.from_file_path(FONT); face = hb.Face(blob); hbfont = hb.Font(face)
except Exception:
    hb = None


def outline(text, size, x0, baseline, fill, tracking=0.0):
    scale = size / upm
    parts, x = [], x0
    if hb:
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
        hb.shape(hbfont, buf, {"kern": True, "liga": False})
        seq = [(font.getGlyphName(i.codepoint), p.x_advance, p.x_offset) for i, p in zip(buf.glyph_infos, buf.glyph_positions)]
    else:
        seq = [(cmap[ord(c)], hmtx[cmap[ord(c)]][0], 0) for c in text]
    for name, adv, off in seq:
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (scale, 0, 0, -scale, x + off * scale, baseline))
        gs[name].draw(tp)
        d = pen.getCommands()
        if d:
            parts.append(d)
        x += adv * scale + tracking * size
    return f'<path d="{"".join(parts)}" fill="{fill}"/>', x - x0


def lockup(text_fill, tile_fill=GREEN):
    size = 56                      # cap-height driven
    m = 88                         # mark height
    path, w = outline("Quick Invoice", size, 0, 0, text_fill, tracking=-0.012)
    gap = 22
    total_w = m + gap + w
    base = m / 2 + size * 0.36 * 0.5 + 6  # optical vertical centre of x-height/caps
    path, w = outline("Quick Invoice", size, m + gap, base, text_fill, tracking=-0.012)
    inner = (f'<g transform="scale({m/512})"><path d="{TILE}" fill="{tile_fill}"/><path d="{FLAP}" fill="#7fd3ad"/>'
             f'<path d="{N}{BARS}" fill="#fff"/></g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {total_w:.0f} {m}" role="img" aria-labelledby="t">'
            f'<title id="t">Quick Invoice</title>{inner}{path}</svg>')


files = {
    "mark.svg": mark(),
    "mark-mono.svg": mark_mono(),
    "mark-maskable.svg": mark_maskable(),
    "favicon.svg": favicon(),
    "lockup.svg": lockup(INK),
    "lockup-on-dark.svg": lockup("#f1f3f2"),
}
for k, v in files.items():
    open(os.path.join(OUT, k), "w").write(v + "\n")
print("shaper:", "harfbuzz" if hb else "advance-widths only", {k: len(v) for k, v in files.items()})
