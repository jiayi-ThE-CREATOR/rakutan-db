"""cards.html を headless Chrome で撮って、店舗ページのクーポン画像を書き出す。

  python3 tools/gourmet_coupons/render.py          # 全部
  python3 tools/gourmet_coupons/render.py 10off    # 1 枚だけ

書き出し先：web/gourmet/images/coupon_<id>.jpg（dip_rasna_shop.html の COUPONS が読む）
写真を差し替えたら先に enhance_photo.py を流す。
"""
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "web" / "gourmet" / "images"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

# id: (幅, 高さ)
CARDS = {
    "limited_wide": (1700, 800),
    "limited_tall": (1080, 1480),
    "100off": (1200, 800),
    "10off": (1200, 800),
    "50off": (1200, 800),
    "oneservice": (1200, 800),
}


def shoot(cid: str) -> Path:
    w, h = CARDS[cid]
    with tempfile.TemporaryDirectory() as tmp:
        png = Path(tmp) / "shot.png"
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
             "--force-device-scale-factor=1", f"--window-size={w},{h}",
             "--virtual-time-budget=6000", f"--screenshot={png}",
             f"file://{HERE / 'cards.html'}#{cid}"],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        im = Image.open(png).convert("RGB")
        if im.size != (w, h):
            im = im.crop((0, 0, w, h))
        dst = OUT / f"coupon_{cid}.jpg"
        im.save(dst, quality=86, optimize=True, progressive=True)
    return dst


if __name__ == "__main__":
    for cid in (sys.argv[1:] or CARDS):
        p = shoot(cid)
        print(f"{p.relative_to(HERE.parents[1])}  {p.stat().st_size // 1024} KB")
