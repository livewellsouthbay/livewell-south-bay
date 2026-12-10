"""Make a single-file preview of the site (all images inlined).
Run from the repo root:  python3 tools/build-preview.py
Writes livewell-site-preview.html, which can be published as a Claude artifact
or opened directly in a browser. The real site does not need this file."""
import re, base64, pathlib, subprocess, urllib.parse
root = pathlib.Path(__file__).resolve().parent.parent
subprocess.run(["node", str(root / "tools" / "build.mjs")], check=True)
html = (root / "dist" / "index.html").read_text()
def inline(m):
    path = root / urllib.parse.unquote(m.group(2))
    mime = {".png": "image/png", ".webp": "image/webp"}.get(path.suffix.lower(), "image/jpeg")
    return f'{m.group(1)}="data:{mime};base64,{base64.b64encode(path.read_bytes()).decode()}"'
out = re.sub(r'(src|href)="(assets/img/[^"]+)"', inline, html)
(root / "livewell-site-preview.html").write_text(out)
print("Wrote livewell-site-preview.html", round(len(out) / 1e6, 1), "MB")
