"""学生スペシャルセットの実写（お店から 2026-12-20 受領）を見栄えよく整える。

  python3 tools/gourmet_coupons/enhance_photo.py
  → tools/gourmet_coupons/src/special_set.jpg（render.py が読む）

やること：明暗を引き締める（色味は保つ）→ 少し温める → 彩度を少し上げる
→ シャープ → 四隅をわずかに落として料理に目を集める。
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter, ImageOps, ImageDraw

HERE = Path(__file__).resolve().parent
src = Image.open(HERE / "src" / "special_set_raw.jpg").convert("RGB")

# 1. 明暗：端の 0.6% を切ってレベルを伸ばす（色味は保つ＝チャンネル別に伸ばすと青く転ぶ）
img = ImageOps.autocontrast(src, cutoff=0.6, preserve_tone=True)

# 2. 少し温める（R+ / B-）。料理は暖色のほうがおいしく見える
r, g, b = img.split()
r = r.point(lambda v: min(255, int(v * 1.04)))
b = b.point(lambda v: int(v * 0.93))
img = Image.merge("RGB", (r, g, b))

# 3. 彩度・コントラスト
img = ImageEnhance.Color(img).enhance(1.18)
img = ImageEnhance.Contrast(img).enhance(1.06)

# 4. シャープ
img = img.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=3))

# 5. ごく弱い周辺減光（中心 1.0 → 四隅 0.86）
w, h = img.size
mask = Image.new("L", (w, h), 0)
d = ImageDraw.Draw(mask)
d.ellipse((-w * 0.18, -h * 0.22, w * 1.18, h * 1.22), fill=255)
mask = mask.filter(ImageFilter.GaussianBlur(min(w, h) * 0.18))
dark = ImageEnhance.Brightness(img).enhance(0.86)
img = Image.composite(img, dark, mask)

img.save(HERE / "src" / "special_set.jpg", quality=93)
print("saved", img.size)
