"""Write QR codes for the print pieces as clean SVGs (one <path>, no quiet zone;
the layouts add the 4-module quiet zone as padding).

Uses reportlab's bundled QR encoder (pip install reportlab). Re-run when the
site gets a custom domain:  python3 marketing/scripts/make_qr.py
"""
import json, pathlib
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel

root = pathlib.Path(__file__).resolve().parents[2]
meta = json.loads((root / "src/_data/metadata.json").read_text())
urls = json.loads((root / "src/_data/urls.json").read_text())
base = meta["url"].rstrip("/")
out = root / "marketing/assets"

def qr_svg(data):
    qr = QRCode(None, QRErrorCorrectLevel.M)  # M: survives scuffs on a card or magnet
    qr.addData(data)
    qr.make()
    n = qr.getModuleCount()
    d = "".join(f"M{c},{r}h1v1h-1z" for r in range(n) for c in range(n) if qr.isDark(r, c))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" '
            f'shape-rendering="crispEdges"><path fill="currentColor" d="{d}"/></svg>\n'), n

for lang in ("en", "es"):
    url = base + urls[lang]["contact"]
    svg, n = qr_svg(url)
    (out / f"qr-estimate-{lang}.svg").write_text(svg)
    print(lang, url, f"{n}x{n}")
