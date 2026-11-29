# tools/make_icons.py：產生 App 圖示（icons/*.png）。只需要跑一次；圖示已經放在 icons/ 裡了。
# 用法：python tools/make_icons.py   （需要 Pillow：pip install pillow）
# 圖案：深青綠底、兩個同心的波前弧（干涉）、中間一段正弦波。改寫自 amp-quest 的同名檔案。
import math
from PIL import Image, ImageDraw

BG = (23, 59, 54)        # 深青綠 #173b36
ACCENT = (47, 158, 141)  # 和遊戲的主色一樣 #2f9e8d
WARM = (240, 180, 41)    # 星星的金色
WHITE = (240, 246, 244)


def draw(size, maskable=False):
    s = 4  # 先畫 4 倍大再縮小，邊緣比較平滑
    W = size * s
    img = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, W, W], fill=BG)  # 可遮罩圖示：底色要填滿，系統會自己裁成圓形或圓角
        inset = 0.2
    else:
        d.rounded_rectangle([0, 0, W - 1, W - 1], radius=int(W * 0.22), fill=BG)
        inset = 0.12
    a, b = W * inset, W * (1 - inset)
    w = b - a
    lw = int(w * 0.05)
    # 左邊一個點波源發出的三道波前（圓弧）
    cx, cy = a + w * 0.12, a + w * 0.5
    for k, r in enumerate((0.28, 0.48, 0.68)):
        R = w * r
        d.arc([cx - R, cy - R, cx + R, cy + R], -48, 48, fill=ACCENT if k % 2 else WHITE, width=lw)
    d.ellipse([cx - lw * 1.2, cy - lw * 1.2, cx + lw * 1.2, cy + lw * 1.2], fill=WARM)
    # 右下一段正弦波（用很多重疊的圓點畫粗線，轉彎處才不會有鋸齒）
    r = lw * 0.55
    x0, x1 = a + w * 0.38, b - w * 0.02
    for i in range(801):
        t = i / 800
        x = x0 + (x1 - x0) * t
        y = a + w * 0.83 - math.sin(t * 2 * math.pi) * w * 0.08
        d.ellipse([x - r, y - r, x + r, y + r], fill=WARM)
    return img.resize((size, size), Image.LANCZOS)


if __name__ == '__main__':
    for n in (192, 512):
        draw(n).save(f'icons/icon-{n}.png')
        draw(n, maskable=True).save(f'icons/icon-maskable-{n}.png')
    print('ok')
