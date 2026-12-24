"""Stamp the CSS and JS links in index.html with a hash of their contents.

Run before each commit that changes css/ or js/, so browsers never mix old and new files.
"""
import hashlib, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
page = root / "index.html"


def stamp(m):
    digest = hashlib.sha256((root / m[2]).read_bytes()).hexdigest()[:8]
    return f'{m[1]}="{m[2]}?v={digest}"'


page.write_text(re.sub(r'(src|href)="((?:js|css)/[^"?]+)(?:\?v=\w+)?"', stamp, page.read_text()))
