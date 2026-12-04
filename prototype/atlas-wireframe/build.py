#!/usr/bin/env python3
"""Inline src/styles.css, src/data.js and src/app.js into a single self-contained index.html.
Standard library only; no dependencies. Run: python3 build.py"""
from pathlib import Path

root = Path(__file__).resolve().parent
src = root / "src"
html = (src / "shell.html").read_text(encoding="utf-8")
css = (src / "styles.css").read_text(encoding="utf-8")
js = (src / "data.js").read_text(encoding="utf-8") + "\n" + (src / "app.js").read_text(encoding="utf-8")
out = html.replace("/*__CSS__*/", css).replace("/*__JS__*/", js.replace("</script", "<\\/script"))
(root / "index.html").write_text(out, encoding="utf-8")
print(f"Built index.html ({len(out.encode('utf-8')) // 1024} KB)")
