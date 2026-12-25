"""How wide each letter of Onest is, in thousandths of its size: a server has nothing to measure text with.

    uv run --with fonttools --with brotli python scripts/widths.py
"""
import json, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

out = {}
for script in ("latin", "cyrillic"):
    f = TTFont(pathlib.Path("assets") / f"onest-{script}.woff2")
    if "fvar" in f:
        instantiateVariableFont(f, {"wght": 600}, inplace=True)
        f.flavor = "woff2"
        f.save(pathlib.Path("assets") / f"onest-{script}.woff2")
    upm, hmtx = f["head"].unitsPerEm, f["hmtx"]
    for code, glyph in f.getBestCmap().items():
        out[chr(code)] = round(hmtx[glyph][0] * 1000 / upm)
pathlib.Path("src/widths.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
print(len(out), "letters")
