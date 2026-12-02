"""
Downloads curated CC/PD Japanese school & coastal scenes from Wikimedia Commons
and transforms them into Makoto Shinkai / Kyoto Animation style anime visual novel
backgrounds using OpenCV edge-preserving painterly filtering, colored ink contours,
time-of-day atmospheric color grading, and optical halation bloom.
"""

import json
import os
import random
import urllib.request
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

W, H = 1280, 720
RAW_DIR = os.path.join(os.getcwd(), "scripts", "raw_bgs")
OUT_BG = os.path.join(os.getcwd(), "public", "assets", "bg")
OUT_CG = os.path.join(os.getcwd(), "public", "assets", "cg")
OUT_POL = os.path.join(os.getcwd(), "public", "assets", "polaroid")
CHAR_DIR = os.path.join(os.getcwd(), "public", "assets", "characters")
for d in (RAW_DIR, OUT_BG, OUT_CG, OUT_POL):
    os.makedirs(d, exist_ok=True)

# Load URLs from our two search result JSONs
with open("scripts/bg_candidates.json", encoding="utf-8") as f:
    c1 = json.load(f)
with open("scripts/bg_candidates2.json", encoding="utf-8") as f:
    c2 = json.load(f)
with open("scripts/bg_candidates3.json", encoding="utf-8") as f:
    c3 = json.load(f)
ALL_C = {**c1, **c2, **c3}


def find_url(key: str, substr: str) -> str:
    for it in ALL_C.get(key, []):
        if substr.lower() in it["title"].lower():
            return it["url"]
    if ALL_C.get(key):
        return ALL_C[key][0]["url"]
    raise RuntimeError(f"No candidate for {key} / {substr}")


SOURCES = {
    "rooftop": find_url("rooftop", "Toyosato"),
    "sunset_sea": find_url("rooftop_alt", "Sunset in Ocean Beach"),
    "bedroom": find_url("bedroom", "Cozy bedroom with two beds"),
    "classroom_jhs": find_url("jhs_class", "Chokai JHS 2B classroom 1"),
    "activity_jhs": find_url("jhs_class", "Chokai JHS 1C classroom"),
    "corridor": find_url("corridor", "Hitane Elementary School hallway 1"),
    "library": find_url("library", "Kiso Town Library"),
    "seat7": find_url("seat7", "Ama Town Central Library"),
    "konbini": find_url("konbini", "Lawson Glow"),
    "busstop": find_url("busstop_alt", "Key Route Bus Kayaba"),
    "milktea_cafe": find_url("cafe_room", "Empty coffee shop interior"),
    "stationery": find_url("stationery", "Tsutaya Bookstore"),
    "canteen": find_url("canteen", "Shuyukan High School cafeteria (1)"),
    "auditorium": find_url("auditorium", "体育館"),
    "station": find_url("station", "Oyashirazu Station 2026-09-22 4"),
}

proxy = urllib.request.ProxyHandler({"http": "http://127.0.0.1:7877", "https": "http://127.0.0.1:7877"})
opener = urllib.request.build_opener(proxy)
opener.addheaders = [("User-Agent", "WanfengWeiduGameArtBot/1.0 (educational anime VN)")]


def download_all() -> dict[str, str]:
    paths = {}
    for k, url in SOURCES.items():
        dst = os.path.join(RAW_DIR, f"{k}.jpg")
        if not os.path.exists(dst) or os.path.getsize(dst) < 5000:
            for attempt in range(4):
                print(f"Downloading {k} (try {attempt + 1}) ...")
                try:
                    with opener.open(url, timeout=25) as r:
                        data = r.read()
                    if len(data) > 5000:
                        with open(dst, "wb") as f:
                            f.write(data)
                        break
                except Exception as e:
                    print(f"  WARN download {k} attempt {attempt + 1} failed: {e}")
        if os.path.exists(dst) and os.path.getsize(dst) >= 5000:
            paths[k] = dst
    return paths


def load_crop_16x9(path: str) -> np.ndarray:
    data = np.fromfile(path, dtype=np.uint8)
    bgr = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if bgr is None:
        raise RuntimeError(f"Failed to decode {path}")
    ih, iw = bgr.shape[:2]
    target_ar = W / H
    cur_ar = iw / ih
    if cur_ar > target_ar:
        nw = int(ih * target_ar)
        x0 = (iw - nw) // 2
        bgr = bgr[:, x0 : x0 + nw]
    else:
        nh = int(iw / target_ar)
        y0 = (ih - nh) // 2
        bgr = bgr[y0 : y0 + nh, :]
    return cv2.resize(bgr, (W, H), interpolation=cv2.INTER_AREA)


def stylize_anime(bgr: np.ndarray, mood: str) -> Image.Image:
    # 1. Multi-pass edge-preserving painterly smoothing (gouache / KyoAni background brushwork)
    smooth = cv2.edgePreservingFilter(bgr, flags=1, sigma_s=52, sigma_r=0.34)
    for _ in range(2):
        smooth = cv2.bilateralFilter(smooth, d=9, sigmaColor=36, sigmaSpace=36)

    # 2. Delicate colored anime ink contours (soft indigo/umber lines, never harsh black)
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    gray_blur = cv2.GaussianBlur(gray, (3, 3), 0)
    gx = cv2.Sobel(gray_blur, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(gray_blur, cv2.CV_32F, 0, 1, ksize=3)
    mag = np.sqrt(gx * gx + gy * gy)
    edge = np.clip((mag - 28.0) / 115.0, 0.0, 1.0)
    edge = cv2.GaussianBlur(edge, (3, 3), 0)

    rgb = cv2.cvtColor(smooth, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0

    # Soft colored line tint
    ink_col = np.array([0.16, 0.13, 0.25], dtype=np.float32)
    rgb = rgb * (1.0 - edge[:, :, None] * 0.34) + ink_col[None, None, :] * (edge[:, :, None] * 0.34)

    # 3. Clean anime HSV saturation & luminance lift (KyoAni luminous clarity)
    hsv = cv2.cvtColor((np.clip(rgb, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    sat_mult = {
        "dusk": 1.32,
        "noon": 1.30,
        "day": 1.24,
        "morning": 1.22,
        "afternoon": 1.28,
        "cloudy": 0.78,
        "rain": 0.72,
        "night": 1.18,
    }.get(mood, 1.2)
    hsv[:, :, 1] = np.clip(hsv[:, :, 1] * sat_mult, 0, 255)
    rgb = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32) / 255.0

    # 4. Time-of-day split-toning & atmospheric lighting
    lum = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    yy = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]

    if mood == "dusk":
        # Makoto Shinkai dusk: violet shadows (#58427D), sunset orange highlights (#FF9462)
        shd = np.array([0.32, 0.22, 0.48], dtype=np.float32)
        hi = np.array([1.05, 0.68, 0.48], dtype=np.float32)
        rgb = rgb * 0.62 + (shd * (1.0 - lum[:, :, None]) + hi * lum[:, :, None]) * 0.46
        # Warm sunset atmospheric wash from upper horizon
        wash = np.exp(-((yy - 0.38) / 0.38) ** 2)[:, :, None] * np.array([0.28, 0.12, 0.08], dtype=np.float32)
        rgb += wash
    elif mood == "morning":
        # Fresh early summer morning: azure shadows + golden-cream sunlit highlights
        rgb[:, :, 0] = rgb[:, :, 0] * 1.04 + 0.03 * (1.0 - yy)
        rgb[:, :, 1] = rgb[:, :, 1] * 1.03 + 0.02
        rgb[:, :, 2] = rgb[:, :, 2] * 1.02 + 0.05 * (1.0 - lum)
    elif mood == "noon" or mood == "day":
        # Crisp bright summer azure & clean sunlit whites
        rgb[:, :, 0] *= 1.02
        rgb[:, :, 1] *= 1.04
        rgb[:, :, 2] = rgb[:, :, 2] * 1.08 + 0.03 * (1.0 - yy)
    elif mood == "afternoon":
        # Warm honey-gold slanted afternoon sun
        rgb[:, :, 0] = rgb[:, :, 0] * 1.12 + 0.04
        rgb[:, :, 1] = rgb[:, :, 1] * 1.03 + 0.02
        rgb[:, :, 2] = rgb[:, :, 2] * 0.88 + 0.03 * (1.0 - lum)
    elif mood == "cloudy":
        # Cool overcast pre-rain classroom/canteen tone
        rgb = rgb * np.array([0.84, 0.90, 1.02], dtype=np.float32) + np.array([0.02, 0.04, 0.07], dtype=np.float32)
    elif mood == "rain":
        # Garden of Words rainy twilight blue-slate + misty reflections
        rgb = rgb * np.array([0.56, 0.66, 0.84], dtype=np.float32) + np.array([0.02, 0.05, 0.10], dtype=np.float32)
    elif mood == "night":
        # Deep indigo night preserving warm neon/lamp highlights!
        is_bright = np.clip((lum - 0.52) / 0.35, 0.0, 1.0)[:, :, None]
        dark_ver = rgb * np.array([0.28, 0.34, 0.58], dtype=np.float32) + np.array([0.02, 0.03, 0.08], dtype=np.float32)
        warm_ver = rgb * np.array([1.15, 1.02, 0.82], dtype=np.float32)
        rgb = dark_ver * (1.0 - is_bright) + warm_ver * is_bright

    # 5. Makoto Shinkai dual-radius optical halation bloom on bright pixels
    rgb = np.clip(rgb, 0.0, 1.0)
    lum2 = 0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2]
    bright = np.clip((lum2 - 0.62) / 0.38, 0.0, 1.0)[:, :, None] * rgb
    b8 = (bright * 255).astype(np.uint8)
    g1 = cv2.GaussianBlur(b8, (0, 0), 9).astype(np.float32) / 255.0
    g2 = cv2.GaussianBlur(b8, (0, 0), 26).astype(np.float32) / 255.0
    bloom = g1 * 0.55 + g2 * 0.45
    b_str = 0.44 if mood in ("dusk", "night", "afternoon") else 0.32
    rgb = 1.0 - (1.0 - rgb) * (1.0 - np.clip(bloom * b_str, 0.0, 0.85))

    # 6. Soft cinematic vignette & subtle anime film clarity
    xx = np.linspace(-1.0, 1.0, W, dtype=np.float32)[None, :]
    yy2 = np.linspace(-1.0, 1.0, H, dtype=np.float32)[:, None]
    vig = 1.0 - np.clip((xx * xx + yy2 * yy2 - 0.65) * 0.18, 0.0, 0.35)
    rgb = np.clip(rgb * vig[:, :, None], 0.0, 1.0)

    out = Image.fromarray((rgb * 255).astype(np.uint8), "RGB")

    # Add misty rain streaks & warm bokeh halos for rainy bus stop
    if mood == "rain":
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov, "RGBA")
        rng = random.Random(707)
        for _ in range(260):
            rx, ry = rng.randint(0, W), rng.randint(0, H)
            ln = rng.randint(24, 58)
            d.line([(rx, ry), (rx - 8, ry + ln)], fill=(215, 232, 250, rng.randint(40, 115)), width=1)
        out = Image.alpha_composite(out.convert("RGBA"), ov).convert("RGB")

    return ImageEnhance.Contrast(out).enhance(1.05)


def blend_rooftop_dusk(rooftop_bgr: np.ndarray, sunset_bgr: np.ndarray) -> Image.Image:
    """Fuse Toyosato school rooftop with dramatic dusk sky strictly above the roofline (connected from y=0)."""
    hsv = cv2.cvtColor(rooftop_bgr, cv2.COLOR_BGR2HSV)
    yy = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
    # Only pixels above y=36% of image height that are sky-colored/bright
    sky_cand = ((hsv[:, :, 2] > 140) & (yy < 0.36)).astype(np.uint8)
    num_labels, labels = cv2.connectedComponents(sky_cand)
    top_labels = set(labels[0, :].tolist()) - {0}
    sky_mask = np.isin(labels, list(top_labels)).astype(np.float32)
    sky_mask = cv2.GaussianBlur(sky_mask, (21, 21), 0)[:, :, None]
    # Use only the upper glowing sky band of sunset_bgr stretched across upper sky
    sunset_sky = cv2.resize(sunset_bgr[: int(H * 0.58), :, :], (W, H), interpolation=cv2.INTER_CUBIC)
    fused = rooftop_bgr.astype(np.float32) * (1.0 - sky_mask) + sunset_sky.astype(np.float32) * sky_mask
    return stylize_anime(np.clip(fused, 0, 255).astype(np.uint8), "dusk")


def paint_clean_auditorium(aud_bgr: np.ndarray) -> Image.Image:
    # Crop lower/mid clean wooden stage & podium (removing top wall flag) and re-frame nicely
    crop = aud_bgr[int(H * 0.24) :, int(W * 0.14) : int(W * 0.86)]
    resized = cv2.resize(crop, (W, H), interpolation=cv2.INTER_CUBIC)
    im = stylize_anime(resized, "afternoon")
    # Add rich burgundy velvet top theater valance curtain
    d = ImageDraw.Draw(im, "RGBA")
    d.rectangle([0, 0, W, 56], fill=(82, 24, 34, 245))
    d.line([(0, 56), (W, 56)], fill=(196, 162, 92, 220), width=3)
    return im


def main():
    paths = download_all()
    loaded = {k: load_crop_16x9(p) for k, p in paths.items()}

    bgs: dict[str, Image.Image] = {
        "rooftop_dusk": blend_rooftop_dusk(loaded["rooftop"], loaded["sunset_sea"]),
        "rooftop_noon": stylize_anime(loaded["rooftop"], "noon"),
        "bedroom_morning": stylize_anime(loaded["bedroom"], "morning"),
        "bedroom_night": stylize_anime(loaded["bedroom"], "night"),
        "studio_room_morning": stylize_anime(loaded["classroom_jhs"], "morning"),
        "studio_room_cloudy": stylize_anime(loaded["classroom_jhs"], "cloudy"),
        "corridor_day": stylize_anime(loaded["corridor"], "day"),
        "corridor_dusk": stylize_anime(loaded["corridor"], "dusk"),
        "library_afternoon": stylize_anime(loaded["library"], "afternoon"),
        "library_morning": stylize_anime(loaded["library"], "morning"),
        "library_noon": stylize_anime(loaded["library"], "noon"),
        "library_seat7_default": stylize_anime(loaded["seat7"], "afternoon"),
        "activity_room_night": stylize_anime(loaded["activity_jhs"], "night"),
        "konbini_night": stylize_anime(loaded["konbini"], "night"),
        "busstop_rain": stylize_anime(loaded["busstop"], "rain"),
        "milktea_afternoon": stylize_anime(loaded["milktea_cafe"], "afternoon"),
        "stationery_afternoon": stylize_anime(loaded["stationery"], "afternoon"),
        "canteen_shop_cloudy": stylize_anime(loaded["canteen"], "cloudy"),
        "auditorium_day": paint_clean_auditorium(loaded["auditorium"]),
        "station_morning": stylize_anime(loaded["station"], "morning"),
    }

    for k, im in bgs.items():
        p = os.path.join(OUT_BG, f"{k}.webp")
        im.save(p, "WEBP", quality=90)
        print(f"Styled BG -> {k}.webp ({os.path.getsize(p)//1024} KB)")

    # Update CGs & Polaroids using our gorgeous stylized anime backgrounds + real anime sprites!
    jy_a = Image.open(os.path.join(CHAR_DIR, "jiangyu_a.png")).convert("RGBA")
    zhou = Image.open(os.path.join(CHAR_DIR, "zhou.png")).convert("RGBA")
    jy_sc = jy_a.resize((400, int(400 * jy_a.height / jy_a.width)), Image.Resampling.LANCZOS)

    def save_cg(cid: str, im: Image.Image) -> None:
        im.save(os.path.join(OUT_CG, f"{cid}.webp"), "WEBP", quality=90)

    # cg_rooftop_sunset
    cg_r = bgs["rooftop_dusk"].copy().convert("RGBA")
    cg_r.alpha_composite(jy_sc, (440, 75))
    save_cg("cg_rooftop_sunset", cg_r.convert("RGB"))
    # cg_te
    save_cg("cg_te", ImageEnhance.Color(cg_r.convert("RGB")).enhance(1.16))
    # cg_busstop
    cg_b = bgs["busstop_rain"].copy().convert("RGBA")
    cg_b.alpha_composite(jy_sc, (440, 85))
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov, "RGBA")
    od.pieslice([260, -35, 1020, 470], 180, 360, fill=(215, 236, 255, 65), outline=(245, 250, 255, 190), width=4)
    save_cg("cg_busstop", Image.alpha_composite(cg_b, ov).convert("RGB"))
    # cg_ge
    cg_g = bgs["station_morning"].copy().convert("RGBA")
    cg_g.alpha_composite(jy_sc, (440, 85))
    save_cg("cg_ge", cg_g.convert("RGB"))
    # cg_ne / cg_be / cg_he
    save_cg("cg_ne", bgs["corridor_dusk"])
    save_cg("cg_be", Image.new("RGB", (W, H), (8, 8, 14)))
    save_cg("cg_he", bgs["library_seat7_default"])

    # Polaroids (360x360)
    def crop_sq(im: Image.Image, cx: float = 0.5, cy: float = 0.5) -> Image.Image:
        side = min(im.width, im.height)
        x0 = int(max(0, min(im.width - side, im.width * cx - side / 2)))
        y0 = int(max(0, min(im.height - side, im.height * cy - side / 2)))
        return im.crop((x0, y0, x0 + side, y0 + side)).resize((360, 360), Image.Resampling.LANCZOS)

    p04 = crop_sq(bgs["rooftop_noon"], 0.5, 0.35).convert("RGBA")
    jy_p = jy_a.resize((270, int(270 * jy_a.height / jy_a.width)), Image.Resampling.LANCZOS)
    p04.alpha_composite(jy_p, (45, 20))

    p08_base = crop_sq(bgs["rooftop_dusk"], 0.6, 0.4).convert("RGBA")
    zh_p = zhou.resize((260, int(260 * zhou.height / zhou.width)), Image.Resampling.LANCZOS)
    p08_base.alpha_composite(zh_p, (50, 40))
    p08_g = np.asarray(p08_base.convert("L"), dtype=np.float32) / 255.0
    p08 = Image.fromarray(np.clip(np.stack([p08_g * 235, p08_g * 204, p08_g * 158], axis=-1), 0, 255).astype(np.uint8))

    pols = {
        "01": crop_sq(bgs["rooftop_dusk"]),
        "02": crop_sq(bgs["konbini_night"]),
        "03": crop_sq(bgs["rooftop_noon"], 0.45, 0.25),
        "04": p04.convert("RGB"),
        "05": crop_sq(bgs["milktea_afternoon"]),
        "06": crop_sq(bgs["activity_room_night"]),
        "07": ImageEnhance.Color(crop_sq(bgs["konbini_night"], 0.55, 0.45)).enhance(1.2),
        "08": p08,
        "09": crop_sq(bgs["busstop_rain"]),
        "10": crop_sq(cg_r.convert("RGB")),
        "11": crop_sq(bgs["station_morning"]),
        "12": crop_sq(bgs["studio_room_morning"]),
        "13": Image.new("RGB", (360, 360), (8, 8, 14)),
        "14": crop_sq(bgs["library_seat7_default"]),
        "15": crop_sq(bgs["corridor_dusk"]),
    }
    for pid, im in pols.items():
        im.save(os.path.join(OUT_POL, f"photo_{pid}.webp"), "WEBP", quality=88)
    print("All 20 stylized anime BGs + 7 CGs + 15 Polaroids complete!")


if __name__ == "__main__":
    main()
