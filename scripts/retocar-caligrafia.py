"""Rebuild the six lowercase f/t outlines from the archived V2 (requires FontTools)."""

from pathlib import Path

from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont


ROOT = Path(__file__).resolve().parents[1]

# The long hook distinguishes f from r. Both bars extend to the left of
# their stems, with a slight taper like the rest of the handwriting.
OUTLINES = {
    "uni0066": (
        (
            ("moveTo", (133, 29)),
            ("qCurveTo", (120, 33), (124, 64)),
            ("qCurveTo", (133, 153), (141, 277)),
            ("qCurveTo", (146, 415), (184, 501)),
            ("qCurveTo", (222, 590), (283, 595)),
            ("qCurveTo", (326, 600), (352, 557)),
            ("qCurveTo", (361, 539), (350, 533)),
            ("qCurveTo", (339, 528), (328, 548)),
            ("qCurveTo", (309, 574), (279, 569)),
            ("qCurveTo", (237, 562), (209, 491)),
            ("qCurveTo", (172, 404), (168, 272)),
            ("qCurveTo", (158, 128), (150, 55)),
            ("qCurveTo", (147, 25), (133, 29)),
        ),
        (
            ("moveTo", (45, 302)),
            ("qCurveTo", (50, 315), (79, 318)),
            ("qCurveTo", (173, 328), (273, 335)),
            ("qCurveTo", (314, 340), (326, 330)),
            ("qCurveTo", (329, 315), (297, 311)),
            ("qCurveTo", (182, 303), (88, 293)),
            ("qCurveTo", (46, 289), (45, 302)),
        ),
    ),
    "uni0074": (
        (
            ("moveTo", (183, 514)),
            ("qCurveTo", (198, 517), (196, 493)),
            ("qCurveTo", (185, 390), (173, 290)),
            ("qCurveTo", (157, 176), (168, 121)),
            ("qCurveTo", (180, 58), (229, 65)),
            ("qCurveTo", (264, 69), (300, 103)),
            ("qCurveTo", (319, 117), (324, 107)),
            ("qCurveTo", (330, 97), (310, 81)),
            ("qCurveTo", (262, 38), (222, 39)),
            ("qCurveTo", (156, 35), (142, 111)),
            ("qCurveTo", (130, 177), (146, 285)),
            ("qCurveTo", (161, 399), (170, 489)),
            ("qCurveTo", (171, 515), (183, 514)),
        ),
        (
            ("moveTo", (45, 337)),
            ("qCurveTo", (45, 350), (75, 351)),
            ("qCurveTo", (179, 359), (268, 369)),
            ("qCurveTo", (305, 373), (312, 362)),
            ("qCurveTo", (317, 348), (280, 343)),
            ("qCurveTo", (183, 334), (76, 326)),
            ("qCurveTo", (45, 323), (45, 337)),
        ),
    ),
}

# Small changes to lean, proportions and bar angle keep calt's visual variation.
VARIANTS = {
    "": (1.00, 0, 1.00, 0),
    ".organic1": (1.02, 0.025, 0.98, 0.024),
    ".organic2": (0.95, -0.020, 1.015, -0.023),
}


def draw(contours, left_bearing, variant):
    width, lean, height, bar_tilt = variant
    def transform(point, is_bar):
        x, y = point
        tilt = (x - 45) * bar_tilt if is_bar else 0
        return round((x - 45) * width + (y - 300) * lean), round(y * height + tilt)

    transformed = [
        [(command, [transform(point, i == 1) for point in points]) for command, *points in contour]
        for i, contour in enumerate(contours)
    ]
    min_x = min(x for contour in transformed for _, coords in contour for x, _ in coords)
    pen = TTGlyphPen(None)
    for contour in transformed:
        for command, coords in contour:
            getattr(pen, command)(*((x - min_x + left_bearing, y) for x, y in coords))
        pen.closePath()
    return pen.glyph()


def main():
    source = ROOT / "fonts" / "DiarioManuscritoV2.ttf"
    target = ROOT / "fonts" / "DiarioManuscritoV2-ft.ttf"
    with TTFont(source, recalcBBoxes=False, recalcTimestamp=False) as font:
        glyf = font["glyf"]
        glyf.padding = 2
        for base, contours in OUTLINES.items():
            for suffix, variant in VARIANTS.items():
                name = base + suffix
                _, left_bearing = font["hmtx"][name]
                glyph = draw(contours, left_bearing, variant)
                glyph.recalcBounds(glyf)
                glyf[name] = glyph
        font.save(target, reorderTables=False)


if __name__ == "__main__":
    main()
