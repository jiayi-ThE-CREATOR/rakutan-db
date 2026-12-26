"""学生スペシャルセットの実写（お店から 2026-12-20 受領）を、おいしそうに見えるよう整える。

  python3 tools/gourmet_coupons/enhance_photo.py
  → src/special_set_wide.jpg（横長カードの写真枠 1000×800 用）
    src/special_set_tall.jpg（縦長カードの写真枠 1080×720 用）

やること（順に）
  1. テーブル面（灰色がかった薄紫）を基準に白を合わせ、暖かいクリーム色へ寄せる＝全体が暖色になる
  2. 露出を上げ、中間調を持ち上げる（料理写真は明るめ）
  3. 鮮やかさ：色の薄いところほど強く上げる（ナンの焼き色・カレー・サラダ）。ハイライトは飛ばさない
  4. 質感：大きい半径のアンシャープで立体感、小さい半径で焼き目の細部
  5. 料理の外側（テーブル）と奥のチラシを少しぼかして料理に目を集める
  6. 少し回して、版面ごとに料理を大きく切り出す。四隅を暖かい暗さで落とす
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
SRC = HERE / "src"

ROTATE = -5          # 度（正＝反時計回り）。ナンの斜めの線を立てて、料理の並びに動きを出す
TABLE_TARGET = np.array([246, 237, 220], dtype=np.float32)  # テーブル面をこの色に


def to_arr(im):
    return np.asarray(im, dtype=np.float32) / 255.0


def to_img(a):
    return Image.fromarray(np.clip(a * 255.0 + 0.5, 0, 255).astype(np.uint8))


def blur(a, r):
    return to_arr(to_img(a).filter(ImageFilter.GaussianBlur(r)))


def soft_mask(size, shapes, feather):
    """shapes: [(kind, box)]。白＝くっきり残す範囲"""
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    for kind, box in shapes:
        (d.ellipse if kind == "e" else d.rectangle)(box, fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(feather)), dtype=np.float32)[..., None] / 255.0


raw = Image.open(SRC / "special_set_raw.jpg").convert("RGB")
w, h = raw.size
a = to_arr(raw)

# 1. ホワイトバランス：テーブルの何も載っていない所の平均を TABLE_TARGET へ
patches = [a[700:1000, 40:300], a[880:1080, 1330:1460], a[20:200, 600:820]]
table = np.concatenate([p.reshape(-1, 3) for p in patches]).mean(0) * 255
gain = TABLE_TARGET / table
gain /= gain.max() / 1.02          # 明るさはここでは変えすぎない（2. でやる）
a = a * gain

# 2. 露出＋中間調。ハイライトは肩で抑えて飛ばさない、S 字で締めて白っぽさを消す
a = a * 1.14
a = np.clip(a, 0, 1) ** 0.82          # 中間調をしっかり持ち上げる（暗く見えないように）
a = np.where(a > 0.86, 0.86 + (a - 0.86) * 0.6, a)
sc = a * a * (3 - 2 * a)
a = a * 0.82 + sc * 0.18

# 3. 鮮やかさ（vibrance）：彩度の低い画素ほど強く
mx, mn = a.max(-1, keepdims=True), a.min(-1, keepdims=True)
sat = (mx - mn) / (mx + 1e-6)
lum = a.mean(-1, keepdims=True)
amt = 0.45 * (1 - sat) * np.clip((mx - 0.08) / 0.3, 0, 1)   # 暗部は上げない
a = lum + (a - lum) * (1 + amt)
# 緑（サラダ）と赤橙（カレー・タンドリー）はもう一段
r_, g_, b_ = a[..., 0:1], a[..., 1:2], a[..., 2:3]
green = np.clip((g_ - np.maximum(r_, b_)) * 6, 0, 1)
red = np.clip((r_ - g_ - 0.12) * 4, 0, 1)
lum = a.mean(-1, keepdims=True)
a = lum + (a - lum) * (1 + 0.35 * green + 0.18 * red)

# 4. 質感：大半径（立体感）→ 小半径（細部）
a = a + (a - blur(a, 16)) * 0.28
a = a + (a - blur(a, 1.4)) * 0.3
a = np.clip(a, 0, 1)

# 5. 料理の外側と奥のチラシをぼかす
food = soft_mask((w, h), [
    ("e", (60, -60, 1460, 1160)),      # 料理全体（ナンの右上の縁までくっきり）
], feather=60)
a = a * food + blur(a, 7) * (1 - food)
flyer = soft_mask((w, h), [("r", (565, 200, 780, 300))], feather=14)
a = a * (1 - flyer) + blur(a, 5) * flyer

img = to_img(a)

# 6. 回転（はみ出した角は切り出しで捨てる。valid＝回転後も元の画素がある範囲）
img = img.rotate(ROTATE, resample=Image.BICUBIC, expand=False, center=(w * 0.52, h * 0.5))
valid = np.asarray(Image.new("L", (w, h), 255).rotate(
    ROTATE, resample=Image.BICUBIC, expand=False, center=(w * 0.52, h * 0.5))) > 250


def fit_box(ratio, cx, cy):
    """中心 (cx, cy)・縦横比 ratio で、黒い角が入らない最大の枠"""
    lo, hi = 200, w
    while hi - lo > 1:
        bw = (lo + hi) // 2
        bh = round(bw / ratio)
        x0, y0 = cx - bw // 2, cy - bh // 2
        inside = x0 >= 0 and y0 >= 0 and x0 + bw <= w and y0 + bh <= h
        if inside and valid[y0:y0 + bh, x0:x0 + bw].all():
            lo = bw
        else:
            hi = bw
    bh = round(lo / ratio)
    return (cx - lo // 2, cy - bh // 2, cx - lo // 2 + lo, cy - bh // 2 + bh)


def crop_out(img, center, size, name, vig=0.9):
    box = fit_box(size[0] / size[1], *center)
    c = img.crop(box).resize(size, Image.LANCZOS)
    cw, ch = size
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).ellipse((-cw * 0.2, -ch * 0.25, cw * 1.2, ch * 1.25), fill=255)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(min(size) * 0.2)), dtype=np.float32)[..., None] / 255
    arr = to_arr(c)
    dark = arr * np.array([vig, vig * 0.96, vig * 0.9])   # 暖かい暗さ
    to_img(arr * m + dark * (1 - m)).save(SRC / name, quality=93)
    print("saved", name, size, "from", box)


# 版面ごとの切り出し（中心だけ決め、大きさは黒い角が入らない最大）。写真枠の寸法は cards.html と合わせる
crop_out(img, (730, 550), (1000, 800), "special_set_wide.jpg")
crop_out(img, (740, 545), (1080, 720), "special_set_tall.jpg")
