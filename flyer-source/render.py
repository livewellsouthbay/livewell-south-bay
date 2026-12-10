"""Render the flyers to PDF and PNG.
Needs: pip install playwright && playwright install chromium
Also needs Montserrat and Inter fonts installed on the computer.
Run from this folder:  python3 build.py && python3 render.py
Outputs go to flyer-source/out/"""
import pathlib
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).resolve().parent
out = here / "out"; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h, label in [("full", 8.5, 11, "LiveWell-Flyer-8.5x11"), ("twoup", 11, 8.5, "LiveWell-Flyer-2up-half-page")]:
        pg = b.new_page(viewport={"width": int(w * 96), "height": int(h * 96)}, device_scale_factor=3.125)
        pg.goto((here / f"{name}.html").as_uri()); pg.wait_for_timeout(500)
        pg.screenshot(path=str(out / f"{label}-for-Canva.png"))
        pg.pdf(path=str(out / f"{label}.pdf"), width=f"{w}in", height=f"{h}in", print_background=True)
    b.close()
print("Flyers written to", out)
