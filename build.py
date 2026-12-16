from pathlib import Path


root = Path(__file__).resolve().parent
source = root / "src"
html = (source / "shell.html").read_text(encoding="utf-8")
for marker, filename in [
    ("STYLES", "style.css"),
    ("ENGINE", "engine.js"),
    ("SCENE", "scene.js"),
    ("UI", "ui.js"),
]:
    html = html.replace(
        f"/* {marker} */", (source / filename).read_text(encoding="utf-8")
    )

(root / "index.html").write_text(html, encoding="utf-8")
