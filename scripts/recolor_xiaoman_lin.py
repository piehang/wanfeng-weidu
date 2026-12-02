"""
Color-adapts MIT-licensed hand-drawn anime visual novel sprites into
Chen Xiaoman (warm caramel-brown hair, amber eyes, Qingchuan slate-navy trousers)
and Teacher Lin (dark chestnut-black hair, emerald-green cardigan, subtle glasses)
so all 5 cast members share a cohesive studio-grade anime VN art style.
"""

import os
import cv2
import numpy as np
from PIL import Image, ImageDraw

PREV = os.path.join(os.getcwd(), "scripts", "char_preview")
OUT = os.path.join(os.getcwd(), "public", "assets", "characters")
os.makedirs(OUT, exist_ok=True)


def adapt_xiaoman(src_path: str, out_path: str, target_h: int = 1080) -> None:
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img)
    alpha = arr[:, :, 3]
    bgr = cv2.cvtColor(arr[:, :, :3], cv2.COLOR_RGB2BGR)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32)

    h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]
    ih, iw = h.shape
    yy = np.linspace(0, 1, ih)[:, None]

    # 1. Golden-blonde hair (upper 42% of sprite, warm yellow hue) -> warm caramel chestnut (#7A5035)
    hair_mask = (yy < 0.42) & (h >= 14) & (h <= 34) & (s > 48) & (v > 75) & (alpha > 20)
    h[hair_mask] = 12.5 + (h[hair_mask] - 24.0) * 0.25
    s[hair_mask] = np.clip(s[hair_mask] * 0.72, 40, 175)
    v[hair_mask] = np.clip(v[hair_mask] * 0.56, 30, 195)

    # 2. Bright teal/blue eyes (upper 34%, cyan-blue hue) -> warm amber-honey (#C47F2A)
    eye_mask = (yy < 0.34) & (h >= 82) & (h <= 125) & (s > 55) & (alpha > 20)
    h[eye_mask] = 16.0
    s[eye_mask] = np.clip(s[eye_mask] * 0.95, 80, 220)
    v[eye_mask] = np.clip(v[eye_mask] * 1.15, 50, 240)

    # 3. Royal-blue trousers & suspenders (lower 65%, saturated blue) -> Qingchuan dark slate-navy (#354259)
    blue_mask = (yy >= 0.35) & (h >= 96) & (h <= 128) & (s > 85) & (alpha > 20)
    h[blue_mask] = 109.0
    s[blue_mask] = np.clip(s[blue_mask] * 0.42, 35, 115)
    v[blue_mask] = np.clip(v[blue_mask] * 0.42, 24, 118)

    hsv_out = np.stack([np.clip(h, 0, 179), np.clip(s, 0, 255), np.clip(v, 0, 255)], axis=-1).astype(np.uint8)
    rgb_out = cv2.cvtColor(hsv_out, cv2.COLOR_HSV2RGB)
    out = Image.fromarray(np.dstack([rgb_out, alpha]), "RGBA")

    # Tight crop with small top breathing margin & scale to match Jiangyu height
    bbox = out.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        out = out.crop((max(0, x0 - 12), max(0, y0 - 10), min(iw, x1 + 12), y1))
    sc = target_h / out.height
    out = out.resize((int(round(out.width * sc)), target_h), Image.Resampling.LANCZOS)
    out.save(out_path, "PNG", optimize=True)
    print(f"Xiaoman -> {os.path.basename(out_path)} ({out.width}x{out.height})")


def adapt_lin(src_path: str, out_path: str, target_h: int = 1070) -> None:
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img)
    alpha = arr[:, :, 3]
    bgr = cv2.cvtColor(arr[:, :, :3], cv2.COLOR_RGB2BGR)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV).astype(np.float32)

    h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]
    ih, iw = h.shape
    yy = np.linspace(0, 1, ih)[:, None]

    # 1. Coral-red hair (upper 42% red/pink saturated hues, excluding light peach skin!) -> sleek dark chestnut-black (#2B2427)
    hair_mask = (yy < 0.44) & ((h <= 11) | (h >= 165)) & (s > 55) & (alpha > 20)
    # Protect pale skin pixels (which are high V > 225, low-mid S < 90)
    skin_protect = (v > 215) & (s < 92) & (h >= 5) & (h <= 22)
    hair_mask = hair_mask & (~skin_protect)
    h[hair_mask] = 172.0
    s[hair_mask] = np.clip(s[hair_mask] * 0.24, 10, 48)
    v[hair_mask] = np.clip(v[hair_mask] * 0.26, 20, 95)

    # 2. Yellow headband (top 18%, yellow hue) -> deep emerald silk headband (#2F6B5B)
    band_mask = (yy < 0.20) & (h >= 16) & (h <= 38) & (s > 70) & (alpha > 20)
    h[band_mask] = 81.0
    s[band_mask] = np.clip(s[band_mask] * 0.65, 60, 145)
    v[band_mask] = np.clip(v[band_mask] * 0.48, 40, 125)

    # 3. Slate-blue cardigan (lower 65%, distinct medium blue) -> Teacher Lin emerald green (#2F6B5B)
    # Exclude pale lavender inner shirt (v > 180 or s < 52) and keep bottom hem seamless down to skirt
    cardigan_mask = (yy >= 0.36) & (h >= 94) & (h <= 122) & (s > 54) & (v < 185) & (v > 65) & (alpha > 20)
    h[cardigan_mask] = 82.0
    s[cardigan_mask] = np.clip(s[cardigan_mask] * 1.12, 55, 148)
    v[cardigan_mask] = np.clip(v[cardigan_mask] * 0.72, 32, 138)

    # 4. Dark blue eyes -> composed warm dark gray-brown (#3E3B3B)
    eye_mask = (yy >= 0.16) & (yy < 0.34) & (h >= 95) & (h <= 135) & (s > 50) & (alpha > 20)
    h[eye_mask] = 12.0
    s[eye_mask] = np.clip(s[eye_mask] * 0.32, 12, 65)
    v[eye_mask] = np.clip(v[eye_mask] * 0.75, 18, 120)

    hsv_out = np.stack([np.clip(h, 0, 179), np.clip(s, 0, 255), np.clip(v, 0, 255)], axis=-1).astype(np.uint8)
    rgb_out = cv2.cvtColor(hsv_out, cv2.COLOR_HSV2RGB)
    out = Image.fromarray(np.dstack([rgb_out, alpha]), "RGBA")

    bbox = out.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        out = out.crop((max(0, x0 - 12), max(0, y0 - 10), min(iw, x1 + 12), y1))
    sc = target_h / out.height
    out = out.resize((int(round(out.width * sc)), target_h), Image.Resampling.LANCZOS)

    # Draw ultra-sleek slim half-rim oval commuter glasses aligned precisely to eyes
    gw, gh = out.width, out.height
    ov = Image.new("RGBA", (gw * 2, gh * 2), (0, 0, 0, 0))
    gd = ImageDraw.Draw(ov, "RGBA")
    ey = int(gh * 2 * 0.252)
    lx = int(gw * 2 * 0.370)
    rx = int(gw * 2 * 0.652)
    lw, lh = int(gw * 2 * 0.105), int(gh * 2 * 0.022)
    frame_c = (68, 46, 36, 225)
    lens_c = (232, 246, 250, 28)
    # Sleek rounded lens + bold upper rim (semi-rimless style)
    gd.rounded_rectangle([lx - lw, ey - lh, lx + lw, ey + lh], radius=14, fill=lens_c, outline=(95, 70, 58, 155), width=3)
    gd.rounded_rectangle([rx - lw, ey - lh, rx + lw, ey + lh], radius=14, fill=lens_c, outline=(95, 70, 58, 155), width=3)
    gd.line([(lx - lw + 6, ey - lh), (lx + lw - 6, ey - lh)], fill=frame_c, width=6)
    gd.line([(rx - lw + 6, ey - lh), (rx + lw - 6, ey - lh)], fill=frame_c, width=6)
    gd.line([(lx + lw, ey - 6), (rx - lw, ey - 6)], fill=frame_c, width=4)
    gd.line([(lx - lw - 18, ey - 10), (lx - lw, ey - 6)], fill=frame_c, width=4)
    gd.line([(rx + lw, ey - 6), (rx + lw + 18, ey - 10)], fill=frame_c, width=4)
    ov = ov.resize((gw, gh), Image.Resampling.LANCZOS)
    out = Image.alpha_composite(out, ov)

    out.save(out_path, "PNG", optimize=True)
    print(f"Lin -> {os.path.basename(out_path)} ({out.width}x{out.height})")


def main():
    xm_map = {
        "xiaoman.png": "tutor_happy.png",
        "xiaoman_xm_grin.png": "tutor_happy.png",
        "xiaoman_xm_shock.png": "tutor_surprised.png",
        "xiaoman_xm_pout.png": "tutor_angry.png",
        "xiaoman_xm_soft.png": "tutor.png",
        "xiaoman_xm_smug.png": "tutor_thinking.png",
        "xiaoman_xm_cry.png": "tutor_surprised.png",
    }
    for out_name, src_name in xm_map.items():
        adapt_xiaoman(os.path.join(PREV, src_name), os.path.join(OUT, out_name))

    lin_map = {
        "lin.png": "eileen_concerned.png",
        "lin_lin_calm.png": "eileen_concerned.png",
        "lin_lin_smile.png": "eileen_happy.png",
    }
    for out_name, src_name in lin_map.items():
        adapt_lin(os.path.join(PREV, src_name), os.path.join(OUT, out_name))


if __name__ == "__main__":
    main()
