# Downsizes render.mjs's output to the files Studio and the home page serve,
# and copies them into both apps' public folders. Needs Pillow.
from pathlib import Path
from shutil import copy
from PIL import Image

here = Path(__file__).parent
out = here / "out"
rounded = Image.open(out / "icon-rounded-1024.png")
mark = Image.open(out / "mark-1024.png")
square = Image.open(out / "icon-square-1024.png")
rounded.resize((512, 512), Image.LANCZOS).save(out / "glaze-icon-512.png")
square.convert("RGB").resize((180, 180), Image.LANCZOS).save(out / "apple-touch-icon.png")
mark.save(out / "favicon.ico", sizes=[(n, n) for n in (16, 32, 48, 64, 128, 256)])
for app in ("studio", "web"):
    for name in ("favicon.ico", "glaze-icon-512.png", "apple-touch-icon.png"):
        copy(out / name, here.parent.parent / "apps" / app / "public" / name)
