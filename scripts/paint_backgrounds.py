"""
Makoto Shinkai / KyoAni inspired painterly background & CG generator for 《晚风未读》.
Uses vectorized NumPy fBm volumetric cloud lighting, atmospheric scattering,
true perspective architecture, wood/plaster/asphalt micro-textures, volumetric god-rays,
optical halation bloom, and subtle film grain at 1280x720.
"""

import math
import os
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

W, H = 1280, 720
OUT_BG = os.path.join(os.getcwd(), "public", "assets", "bg")
OUT_CG = os.path.join(os.getcwd(), "public", "assets", "cg")
OUT_POL = os.path.join(os.getcwd(), "public", "assets", "polaroid")
os.makedirs(OUT_BG, exist_ok=True)
os.makedirs(OUT_CG, exist_ok=True)
os.makedirs(OUT_POL, exist_ok=True)


# =====================================================================
# Vectorized Noise, Volumetric Clouds, Atmosphere & Post-Processing
# =====================================================================

def smooth_noise_2d(h: int, w: int, grid_y: int, grid_x: int, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    base = rng.random((grid_y + 1, grid_x + 1), dtype=np.float32)
    img = Image.fromarray((base * 255).astype(np.uint8), "L")
    up = img.resize((w, h), Image.Resampling.BICUBIC)
    return np.asarray(up, dtype=np.float32) / 255.0


def fbm_2d(h: int, w: int, octaves: list[tuple[int, int, float]], seed: int = 42) -> np.ndarray:
    acc = np.zeros((h, w), dtype=np.float32)
    norm = 0.0
    for i, (gy, gx, amp) in enumerate(octaves):
        acc += smooth_noise_2d(h, w, gy, gx, seed + i * 97) * amp
        norm += amp
    return acc / max(norm, 1e-6)


def make_sky_gradient(stops: list[tuple[float, tuple[int, int, int]]]) -> np.ndarray:
    y = np.linspace(0.0, 1.0, H, dtype=np.float32)
    rgb = np.zeros((H, W, 3), dtype=np.float32)
    for c in range(3):
        xp = [s[0] for s in stops]
        fp = [s[1][c] for s in stops]
        col = np.interp(y, xp, fp).astype(np.float32)
        rgb[:, :, c] = col[:, None]
    return rgb


def render_shinkai_sky(time: str, seed: int = 11) -> Image.Image:
    palettes = {
        "dusk": (
            [(0.0, (28, 28, 68)), (0.28, (66, 56, 112)), (0.55, (148, 86, 128)), (0.78, (236, 134, 98)), (1.0, (255, 206, 146))],
            (0.56, 0.62), (255, 224, 170), (255, 162, 114), (78, 58, 108), 0.44
        ),
        "noon": (
            [(0.0, (26, 92, 178)), (0.35, (64, 146, 222)), (0.70, (144, 206, 245)), (1.0, (226, 244, 255))],
            (0.74, 0.22), (255, 255, 248), (255, 252, 242), (104, 140, 190), 0.48
        ),
        "day": (
            [(0.0, (36, 104, 184)), (0.38, (86, 162, 226)), (0.74, (166, 214, 246)), (1.0, (238, 246, 252))],
            (0.70, 0.26), (255, 254, 240), (255, 250, 236), (116, 152, 198), 0.46
        ),
        "morning": (
            [(0.0, (62, 116, 182)), (0.36, (118, 176, 222)), (0.70, (198, 222, 238)), (1.0, (255, 232, 200))],
            (0.76, 0.36), (255, 245, 216), (255, 238, 212), (126, 152, 192), 0.43
        ),
        "afternoon": (
            [(0.0, (54, 102, 168)), (0.35, (116, 154, 196)), (0.68, (224, 176, 140)), (1.0, (255, 218, 164))],
            (0.68, 0.48), (255, 236, 184), (255, 212, 164), (112, 116, 154), 0.44
        ),
        "night": (
            [(0.0, (8, 12, 28)), (0.4, (16, 24, 54)), (0.75, (28, 40, 78)), (1.0, (44, 56, 94))],
            (0.78, 0.20), (242, 236, 214), (124, 138, 186), (16, 22, 46), 0.28
        ),
        "cloudy": (
            [(0.0, (82, 96, 118)), (0.45, (124, 138, 156)), (0.8, (172, 182, 194)), (1.0, (206, 212, 218))],
            (0.65, 0.30), (226, 230, 236), (208, 214, 222), (96, 108, 126), 0.56
        ),
        "rain": (
            [(0.0, (34, 42, 56)), (0.45, (56, 68, 86)), (0.82, (88, 100, 116)), (1.0, (116, 126, 140))],
            (0.50, 0.25), (150, 162, 176), (122, 134, 150), (44, 52, 66), 0.62
        ),
    }
    stops, (sx, sy), sun_col, cl_lit, cl_shd, cl_cov = palettes.get(time, palettes["day"])
    sky = make_sky_gradient(stops)

    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ux = xx / W
    uy = yy / H

    # Sun / Moon glow
    dx = (ux - sx) * (W / H)
    dy = uy - sy
    dist = np.sqrt(dx * dx + dy * dy)
    if time == "night":
        # Starfield + subtle Milky Way band
        rng = np.random.default_rng(seed + 777)
        for _ in range(280):
            px = int(rng.integers(0, W))
            py = int(rng.integers(0, int(H * 0.68)))
            br = float(rng.uniform(130, 255))
            sky[py, px] = np.clip(sky[py, px] + np.array([br, br * 0.98, br * 0.92]), 0, 255)
            if rng.random() > 0.78 and px + 1 < W and py + 1 < H:
                sky[py, px + 1] = np.clip(sky[py, px + 1] + br * 0.45, 0, 255)
                sky[py + 1, px] = np.clip(sky[py + 1, px] + br * 0.45, 0, 255)
        moon_halo = np.exp(-dist * 7.0)[:, :, None] * np.array([65, 72, 105], dtype=np.float32)
        sky += moon_halo
    else:
        sun_core = np.exp(-(dist / 0.055) ** 2)[:, :, None] * np.array(sun_col, dtype=np.float32) * 0.95
        sun_halo = np.exp(-dist * 3.4)[:, :, None] * np.array(sun_col, dtype=np.float32) * 0.48
        sky += sun_core + sun_halo

    # Volumetric Shinkai cumulonimbus clouds (fBm + directional sun offset lighting!)
    n_main = fbm_2d(H, W, [(4, 6, 0.52), (8, 14, 0.28), (18, 30, 0.14), (36, 62, 0.06)], seed=seed)
    n_detail = fbm_2d(H, W, [(14, 24, 0.6), (32, 54, 0.4)], seed=seed + 31)

    # Vertical cloud envelope: towering summer cumulus banks sitting above horizon
    horiz_band = np.exp(-((uy - 0.46) / 0.25) ** 2) * 0.75 + np.exp(-((uy - 0.22) / 0.16) ** 2) * 0.35
    # Big dramatic cumulus column on one side for noon/dusk
    tower = np.exp(-(((ux - (0.34 if time == "dusk" else 0.38)) / 0.24) ** 2 + ((uy - 0.38) / 0.26) ** 2)) * 0.35
    density = (n_main * 0.78 + n_detail * 0.22) * (horiz_band + tower)
    thresh = 1.0 - cl_cov
    cloud_alpha = np.clip((density - thresh) / 0.24, 0.0, 1.0) ** 1.15
    # Fade clouds smoothly near very bottom
    cloud_alpha *= np.clip((0.80 - uy) / 0.18, 0.0, 1.0)

    # Directional lighting approximation: shift density slightly toward sun to compute self-shadowing!
    shift_x = int(np.clip((sx - 0.5) * 24, -14, 14))
    shift_y = int(np.clip((sy - 0.45) * 18, -12, 12))
    d_shifted = np.roll(np.roll(density, shift_y, axis=0), shift_x, axis=1)
    lit_factor = np.clip(0.55 + (density - d_shifted) * 5.2 + (0.65 - uy) * 0.35, 0.0, 1.0)
    # Silver-lining rim glow near sun
    rim = np.exp(-dist * 3.8) * (1.0 - cloud_alpha * 0.5) * 0.85

    cl_lit_arr = np.array(cl_lit, dtype=np.float32)
    cl_shd_arr = np.array(cl_shd, dtype=np.float32)
    sun_arr = np.array(sun_col, dtype=np.float32)

    cloud_rgb = cl_shd_arr[None, None, :] * (1.0 - lit_factor[:, :, None]) + cl_lit_arr[None, None, :] * lit_factor[:, :, None]
    cloud_rgb += rim[:, :, None] * sun_arr[None, None, :] * 0.55

    # Crisp anime cloud edge stratification (slight cel quantization blended with soft watercolor)
    a3 = cloud_alpha[:, :, None] * (0.92 if time != "night" else 0.48)
    comp = sky * (1.0 - a3) + cloud_rgb * a3

    return Image.fromarray(np.clip(comp, 0, 255).astype(np.uint8), "RGB")


def add_coastal_horizon(img: Image.Image, time: str, sea_y: int = 445) -> Image.Image:
    arr = np.asarray(img, dtype=np.float32).copy()
    is_dusk = time == "dusk"
    is_night = time == "night"

    # Sparkling sea surface below sea_y
    sea_h = H - sea_y
    yy = np.linspace(0.0, 1.0, sea_h, dtype=np.float32)[:, None]
    sea_top = np.array([98, 66, 108] if is_dusk else [18, 28, 56] if is_night else [58, 114, 174], dtype=np.float32)
    sea_bot = np.array([46, 36, 68] if is_dusk else [10, 16, 34] if is_night else [28, 68, 122], dtype=np.float32)
    sea_rgb = sea_top * (1.0 - yy[:, :, None]) + sea_bot * yy[:, :, None]
    sea_rgb = np.broadcast_to(sea_rgb, (sea_h, W, 3)).copy()

    # Water ripples & sun shimmer column
    rip = fbm_2d(sea_h, W, [(16, 12, 0.5), (42, 36, 0.5)], seed=203)
    ux = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :]
    sx = 0.56 if is_dusk else 0.74
    col_mask = np.exp(-((ux - sx) / (0.09 + yy * 0.14)) ** 2)
    glint = np.clip((rip - 0.52) * 4.5, 0.0, 1.0) * col_mask
    glint_col = np.array([255, 206, 140] if is_dusk else [180, 195, 235] if is_night else [245, 252, 255], dtype=np.float32)
    sea_rgb += glint[:, :, None] * glint_col * (0.95 if not is_night else 0.45)

    # Blend gently at horizon line
    arr[sea_y:, :, :] = sea_rgb
    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")

    # Distant misty coastal headlands with aerial perspective
    draw = ImageDraw.Draw(out, "RGBA")
    layers = [
        (0.45, (112, 84, 126, 175) if is_dusk else (26, 34, 62, 185) if is_night else (106, 148, 186, 165), 34, 0),
        (0.85, (72, 54, 92, 220) if is_dusk else (18, 24, 46, 230) if is_night else (72, 114, 148, 215), 22, 5),
    ]
    for amp, col, base_lift, phase in layers:
        pts = [(0, sea_y + 12)]
        for x in range(0, W + 16, 16):
            nx = x / W
            ridge = (
                math.sin(nx * 5.2 + phase) * 26 * amp
                + math.sin(nx * 11.4 + phase * 2) * 12 * amp
                + math.cos(nx * 2.8) * 18 * amp
            )
            # Leave ocean bay open on right-center
            bay = 1.0 - 0.78 * math.exp(-((nx - 0.58) / 0.22) ** 2)
            y = sea_y + 4 - max(0.0, (base_lift + ridge) * bay)
            pts.append((x, int(y)))
        pts.append((W, sea_y + 12))
        draw.polygon(pts, fill=col)

    # Tiny warm seaside town lights along distant shore at dusk/night
    if is_dusk or is_night:
        rng = random.Random(901)
        for _ in range(75):
            lx = rng.randint(20, W - 20)
            if 560 < lx < 880:
                continue
            ly = sea_y + rng.randint(-6, 4)
            c = rng.choice([(255, 224, 156, 210), (255, 190, 120, 190), (235, 245, 255, 160)])
            draw.rectangle([lx, ly, lx + 2, ly + 2], fill=c)

    return out


def add_god_rays(img: Image.Image, origin: tuple[float, float], target_quad: list[tuple[int, int]], color: tuple[int, int, int], strength: float = 0.24) -> Image.Image:
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov, "RGBA")
    d.polygon(target_quad, fill=(*color, int(255 * strength)))
    # Add sub-streaks
    x0, y0 = target_quad[0]
    x1, y1 = target_quad[1]
    x2, y2 = target_quad[2]
    x3, y3 = target_quad[3]
    for t in (0.15, 0.38, 0.62, 0.82):
        ax = int(x0 + (x1 - x0) * t)
        ay = int(y0 + (y1 - y0) * t)
        bx = int(x0 + (x1 - x0) * (t + 0.08))
        by = int(y0 + (y1 - y0) * (t + 0.08))
        cx = int(x3 + (x2 - x3) * (t + 0.08))
        cy = int(y3 + (y2 - y3) * (t + 0.08))
        dx = int(x3 + (x2 - x3) * t)
        dy = int(y3 + (y2 - y3) * t)
        d.polygon([(ax, ay), (bx, by), (cx, cy), (dx, dy)], fill=(*color, int(255 * strength * 0.65)))
    ov = ov.filter(ImageFilter.GaussianBlur(radius=18))
    return Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")


def post_shinkai_finish(img: Image.Image, bloom_strength: float = 0.34, grain: float = 4.5, vignette: float = 0.22) -> Image.Image:
    arr = np.asarray(img, dtype=np.float32) / 255.0

    # Optical halation bloom on highlights
    lum = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]
    bright = np.clip((lum - 0.66) / 0.34, 0.0, 1.0)[:, :, None] * arr
    bright_img = Image.fromarray(np.clip(bright * 255, 0, 255).astype(np.uint8), "RGB")
    blur1 = np.asarray(bright_img.filter(ImageFilter.GaussianBlur(radius=10)), dtype=np.float32) / 255.0
    blur2 = np.asarray(bright_img.filter(ImageFilter.GaussianBlur(radius=28)), dtype=np.float32) / 255.0
    bloom = blur1 * 0.55 + blur2 * 0.45
    # Screen-like additive halation
    arr = 1.0 - (1.0 - arr) * (1.0 - np.clip(bloom * bloom_strength, 0.0, 0.85))

    # Subtle cinematic vignette
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx = (xx / W - 0.5) * 2.0
    dy = (yy / H - 0.5) * 2.0
    r2 = dx * dx + dy * dy
    vig = 1.0 - np.clip((r2 - 0.55) * vignette, 0.0, 0.45)
    arr *= vig[:, :, None]

    # Delicate watercolor / film grain
    rng = np.random.default_rng(1234)
    noise = rng.normal(0.0, grain / 255.0, (H, W, 1)).astype(np.float32)
    arr = np.clip(arr + noise, 0.0, 1.0)

    out = Image.fromarray((arr * 255).astype(np.uint8), "RGB")
    out = ImageEnhance.Contrast(out).enhance(1.06)
    return out


def paint_wood_rect(img: Image.Image, box: tuple[int, int, int, int], base_rgb: tuple[int, int, int], seed: int = 7) -> None:
    x0, y0, x1, y1 = box
    bw, bh = max(1, x1 - x0), max(1, y1 - y0)
    grain = fbm_2d(bh, bw, [(6, 2, 0.6), (22, 4, 0.4)], seed=seed)
    arr = np.zeros((bh, bw, 3), dtype=np.float32)
    for c in range(3):
        arr[:, :, c] = base_rgb[c] * (0.86 + grain * 0.28)
    patch = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    img.paste(patch, (x0, y0))


def draw_foliage_cluster(draw: ImageDraw.ImageDraw, cx: int, cy: int, rad: int, col_dark: tuple, col_mid: tuple, col_lit: tuple, seed: int) -> None:
    rng = random.Random(seed)
    for i in range(42):
        ang = rng.uniform(0, math.tau)
        dist = rng.uniform(0, rad)
        rx = cx + math.cos(ang) * dist
        ry = cy + math.sin(ang) * dist * 0.72
        r = rng.randint(int(rad * 0.12), int(rad * 0.26))
        c = col_lit if ry < cy - rad * 0.15 else (col_mid if ry < cy + rad * 0.18 else col_dark)
        draw.ellipse([rx - r, ry - r * 0.85, rx + r, ry + r * 0.85], fill=c)


# =====================================================================
# Individual High-Craft Scene Painters
# =====================================================================

def paint_rooftop(time: str) -> Image.Image:
    is_dusk = time == "dusk"
    img = render_shinkai_sky(time, seed=101 if is_dusk else 102)
    img = add_coastal_horizon(img, time, sea_y=438)
    draw = ImageDraw.Draw(img, "RGBA")

    # Distant power lines / silhouette utility masts
    line_col = (52, 38, 68, 130) if is_dusk else (74, 102, 138, 120)
    for y_off in (370, 382):
        pts = [(x, int(y_off + 28 * math.sin((x / W) * math.pi))) for x in range(0, W + 20, 20)]
        draw.line(pts, fill=line_col, width=2)

    # Iconic Old Clock Tower on right (brick/stone architectural detail + frozen 17:47 clock)
    tx, tw = 935, 178
    wall_main = (66, 48, 78, 255) if is_dusk else (138, 146, 158, 255)
    wall_lit = (142, 86, 98, 255) if is_dusk else (196, 204, 214, 255)
    roof_col = (44, 34, 62, 255) if is_dusk else (72, 92, 114, 255)
    # Main tower shaft + sunlit left edge
    draw.rectangle([tx, 168, tx + tw, 560], fill=wall_main)
    draw.rectangle([tx, 168, tx + 24, 560], fill=wall_lit)
    # Cornices & architectural molding bands
    for cy in (168, 184, 345, 355):
        draw.rectangle([tx - 8, cy, tx + tw + 8, cy + 9], fill=roof_col)
    # Steep pyramidal weathered copper roof + finial spire
    draw.polygon([(tx - 14, 168), (tx + tw // 2, 74), (tx + tw + 14, 168)], fill=roof_col)
    draw.polygon([(tx - 14, 168), (tx + tw // 2, 74), (tx + 36, 168)], fill=wall_lit)
    draw.line([(tx + tw // 2, 38), (tx + tw // 2, 76)], fill=roof_col, width=4)
    # Tall arched belfry windows beneath clock
    for wx in (tx + 38, tx + 106):
        draw.rectangle([wx, 385, wx + 34, 468], fill=(28, 22, 42, 255))
        draw.pieslice([wx, 368, wx + 34, 402], 180, 360, fill=(28, 22, 42, 255))
    # Bronze rimmed clock face frozen at 17:47
    ccx, ccy, cr = tx + tw // 2, 266, 46
    draw.ellipse([ccx - cr - 5, ccy - cr - 5, ccx + cr + 5, ccy + cr + 5], fill=(138, 108, 76, 255))
    draw.ellipse([ccx - cr, ccy - cr, ccx + cr, ccy + cr], fill=(248, 236, 212, 255))
    for i in range(12):
        a = i * math.pi / 6
        x1, y1 = ccx + math.cos(a) * (cr - 10), ccy + math.sin(a) * (cr - 10)
        x2, y2 = ccx + math.cos(a) * (cr - 3), ccy + math.sin(a) * (cr - 3)
        draw.line([(x1, y1), (x2, y2)], fill=(52, 42, 58, 255), width=2 if i % 3 == 0 else 1)
    # 17:47 hands
    draw.line([(ccx, ccy), (ccx + 18, ccy + 16)], fill=(38, 30, 48, 255), width=4)
    draw.line([(ccx, ccy), (ccx - 28, ccy - 18)], fill=(38, 30, 48, 255), width=3)
    draw.ellipse([ccx - 4, ccy - 4, ccx + 4, ccy + 4], fill=(138, 86, 62, 255))

    # Concrete rooftop floor with perspective expansion joints & sun shadow
    floor_top = 548
    floor_base = (76, 60, 82) if is_dusk else (154, 164, 174)
    paint_wood_rect(img, (0, floor_top, W, H), floor_base, seed=55)
    draw = ImageDraw.Draw(img, "RGBA")
    # Rooftop parapet concrete curb
    curb_col = (60, 48, 68, 255) if is_dusk else (128, 138, 150, 255)
    curb_top = (146, 98, 106, 255) if is_dusk else (206, 214, 224, 255)
    draw.rectangle([0, 520, W, floor_top], fill=curb_col)
    draw.rectangle([0, 514, W, 522], fill=curb_top)
    # Perspective concrete seams on rooftop floor
    seam_col = (44, 34, 54, 120) if is_dusk else (96, 108, 120, 120)
    for k in range(-3, 7):
        draw.line([(W * 0.52 + k * 140, floor_top), (W * 0.52 + k * 280, H)], fill=seam_col, width=2)
    draw.line([(0, 615), (W, 615)], fill=seam_col, width=2)

    # Chain-link fence & diagonal cast shadow across floor
    fence_top = 342
    wire_col = (54, 42, 68, 125) if is_dusk else (88, 102, 118, 115)
    post_col = (44, 34, 58, 245) if is_dusk else (76, 88, 102, 240)
    post_rim = (242, 156, 112, 170) if is_dusk else (238, 246, 255, 180)
    for x in range(-220, W + 220, 22):
        draw.line([(x, fence_top), (x + 178, 520)], fill=wire_col, width=1)
        draw.line([(x + 178, fence_top), (x, 520)], fill=wire_col, width=1)
    # Fence top & mid steel pipes with rim highlight
    for ry in (fence_top, 434, 514):
        draw.rectangle([0, ry, W, ry + 7], fill=post_col)
        draw.line([(0, ry), (W, ry)], fill=post_rim, width=2)
    for px in (90, 350, 610, 870, 1130):
        draw.rectangle([px, fence_top - 8, px + 11, 522], fill=post_col)
        draw.line([(px, fence_top - 8), (px, 522)], fill=post_rim, width=2)
        # Cast shadow on concrete floor
        draw.polygon([(px, floor_top), (px + 12, floor_top), (px - 70, H), (px - 92, H)], fill=(24, 18, 36, 75))

    if is_dusk:
        img = add_god_rays(img, (715, 440), [(480, 140), (880, 140), (1120, 720), (220, 720)], (255, 174, 112), 0.16)
    return post_shinkai_finish(img, bloom_strength=0.42 if is_dusk else 0.30, grain=4.0)


def paint_bedroom(time: str) -> Image.Image:
    is_night = time == "night"
    sky = render_shinkai_sky("night" if is_night else "morning", seed=201 if is_night else 202)
    img = Image.new("RGB", (W, H), (22, 24, 42) if is_night else (238, 232, 220))
    draw = ImageDraw.Draw(img, "RGBA")

    # Perspective back wall & side walls with plaster texture
    wall_bg = (30, 33, 56) if is_night else (244, 238, 226)
    paint_wood_rect(img, (0, 0, W, 510), wall_bg, seed=210)
    # Warm wooden flooring with horizontal plank perspective
    floor_rgb = (24, 22, 36) if is_night else (168, 134, 100)
    paint_wood_rect(img, (0, 505, W, H), floor_rgb, seed=215)
    draw = ImageDraw.Draw(img, "RGBA")
    for fy in range(525, H, 32):
        draw.line([(0, fy), (W, fy)], fill=(12, 10, 20, 110) if is_night else (118, 88, 62, 95), width=2)
    # Baseboard
    draw.rectangle([0, 492, W, 508], fill=(42, 40, 62, 255) if is_night else (196, 176, 152, 255))

    # Large sunny/starry window on right-center (x=640..1110, y=75..430)
    wx0, wy0, wx1, wy1 = 640, 76, 1110, 428
    sky_crop = sky.crop((540, 50, 540 + (wx1 - wx0), 50 + (wy1 - wy0)))
    img.paste(sky_crop, (wx0, wy0))
    draw = ImageDraw.Draw(img, "RGBA")
    # Outside green summer foliage corner peeking in window
    if not is_night:
        draw_foliage_cluster(draw, wx1 - 35, wy1 - 24, 92, (42, 92, 62, 235), (68, 136, 84, 235), (124, 186, 112, 225), 220)
    # Window sash & wooden mullions
    frame_c = (48, 52, 76, 255) if is_night else (142, 116, 92, 255)
    draw.rectangle([wx0 - 12, wy0 - 12, wx1 + 12, wy1 + 14], outline=frame_c, width=14)
    draw.rectangle([(wx0 + wx1) // 2 - 5, wy0, (wx0 + wx1) // 2 + 5, wy1], fill=frame_c)
    draw.rectangle([wx0, wy0 + 205, wx1, wy0 + 213], fill=frame_c)
    # Translucent billowing white sheer curtains on both window edges
    curt_col = (90, 102, 146, 105) if is_night else (255, 252, 245, 165)
    draw.polygon([(wx0 - 14, wy0 - 18), (wx0 + 78, wy0 - 18), (wx0 + 52, wy1 + 52), (wx0 - 24, wy1 + 52)], fill=curt_col)
    draw.polygon([(wx1 - 74, wy0 - 18), (wx1 + 18, wy0 - 18), (wx1 + 28, wy1 + 52), (wx1 - 46, wy1 + 52)], fill=curt_col)
    # Curtain rod
    draw.rectangle([wx0 - 38, wy0 - 26, wx1 + 38, wy0 - 18], fill=frame_c)

    # Framed coastal poster on left wall + cork memo board
    draw.rectangle([132, 128, 360, 355], fill=(42, 44, 68, 255) if is_night else (250, 246, 238, 255), outline=frame_c, width=6)
    draw.rectangle([148, 144, 344, 310], fill=(38, 54, 88, 255) if is_night else (112, 166, 212, 255))
    draw.rectangle([148, 248, 344, 310], fill=(28, 38, 64, 255) if is_night else (68, 118, 168, 255))
    # Wall calendar
    draw.rectangle([410, 152, 545, 315], fill=(56, 58, 82, 255) if is_night else (255, 252, 245, 255), outline=(140, 130, 120, 180), width=2)
    draw.rectangle([410, 152, 545, 186], fill=(108, 91, 158, 255))

    # Study desk in foreground left-center
    desk_col = (44, 38, 58) if is_night else (154, 116, 82)
    paint_wood_rect(img, (48, 468, 630, 515), desk_col, seed=225)
    paint_wood_rect(img, (68, 515, 610, H), (30, 26, 44) if is_night else (122, 90, 62), seed=226)
    draw = ImageDraw.Draw(img, "RGBA")
    # Stacked books on desk
    book_cols = [(142, 68, 72, 255), (68, 102, 132, 255), (92, 126, 94, 255)]
    for i, bc in enumerate(book_cols):
        by = 450 - i * 16
        draw.rectangle([94 + i * 5, by, 224 - i * 4, by + 15], fill=bc, outline=(30, 24, 36, 150))
    # Open study notebook + pen on desk
    draw.polygon([(264, 466), (420, 466), (434, 494), (252, 494)], fill=(235, 228, 214, 255) if not is_night else (156, 150, 168, 255))
    # Digital alarm clock (06:50 morning / 23:12 night)
    draw.rounded_rectangle([466, 424, 566, 470], radius=8, fill=(32, 34, 44, 255), outline=(88, 92, 110, 255), width=2)
    draw.text((484, 438), "23:12" if is_night else "06:50", fill=(255, 198, 132, 255))

    # Desk lamp + warm volumetric pool at night, or crisp morning sunbeam
    draw.line([(160, 468), (186, 368), (242, 340)], fill=(72, 74, 92, 255), width=6)
    draw.polygon([(218, 340), (272, 340), (288, 366), (206, 366)], fill=(64, 78, 92, 255))
    if is_night:
        # Warm amber lamp glow cone
        lamp_ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lamp_ov, "RGBA")
        ld.polygon([(214, 366), (282, 366), (520, 620), (40, 620)], fill=(255, 196, 118, 88))
        ld.ellipse([160, 290, 340, 450], fill=(255, 222, 156, 110))
        lamp_ov = lamp_ov.filter(ImageFilter.GaussianBlur(radius=34))
        img = Image.alpha_composite(img.convert("RGBA"), lamp_ov).convert("RGB")
        # Subtle blue moonlight from window
        img = add_god_rays(img, (900, 120), [(650, 82), (1100, 82), (980, 690), (420, 690)], (120, 152, 226), 0.12)
    else:
        img = add_god_rays(img, (920, 100), [(648, 86), (1100, 86), (860, 720), (260, 720)], (255, 240, 200), 0.24)

    return post_shinkai_finish(img, bloom_strength=0.38 if is_night else 0.30, grain=4.2)


def paint_classroom(time: str) -> Image.Image:
    is_cloudy = time == "cloudy"
    sky = render_shinkai_sky("cloudy" if is_cloudy else "morning", seed=301 if is_cloudy else 302)
    img = Image.new("RGB", (W, H), (218, 222, 224) if is_cloudy else (240, 236, 226))
    # Back wall & ceiling
    paint_wood_rect(img, (0, 0, W, 488), (194, 200, 206) if is_cloudy else (238, 234, 224), seed=311)
    # Gleaming hardwood classroom floor
    paint_wood_rect(img, (0, 488, W, H), (126, 108, 92) if is_cloudy else (164, 132, 98), seed=312)
    draw = ImageDraw.Draw(img, "RGBA")

    # Left wall receding in 1-point perspective with tall sunlit school windows
    draw.polygon([(0, 0), (460, 118), (460, 492), (0, 650)], fill=(174, 182, 192, 255) if is_cloudy else (222, 218, 208, 255))
    # Paste sunlit sky + swaying summer trees in perspective window bay
    win_quad = [(24, 62), (438, 152), (438, 396), (24, 456)]
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).polygon(win_quad, fill=255)
    img.paste(sky, (0, 0), mask)
    draw = ImageDraw.Draw(img, "RGBA")
    # Lush sunlit campus camphor trees visible through windows
    draw_foliage_cluster(draw, 110, 390, 130, (36, 78, 56, 240), (62, 118, 78, 240), (116, 174, 106, 235), 320)
    draw_foliage_cluster(draw, 320, 360, 105, (38, 82, 58, 235), (66, 124, 82, 235), (122, 178, 110, 230), 321)
    # Re-mask window mullions neatly over sky/trees
    mull_c = (94, 104, 118, 255)
    draw.polygon(win_quad, outline=mull_c, width=8)
    for t in (0.25, 0.50, 0.75):
        tx = int(24 + (438 - 24) * t)
        ty0 = int(62 + (152 - 62) * t)
        ty1 = int(456 + (396 - 456) * t)
        draw.line([(tx, ty0), (tx, ty1)], fill=mull_c, width=6)
    draw.line([(24, 280), (438, 290)], fill=mull_c, width=5)

    # Large dark-green chalkboard on front wall
    bx0, by0, bx1, by1 = 530, 165, 1165, 412
    draw.rectangle([bx0 - 10, by0 - 10, bx1 + 10, by1 + 12], fill=(128, 96, 68, 255))
    draw.rectangle([bx0, by0, bx1, by1], fill=(34, 68, 56, 255))
    # Subtle chalk dust smudge & schedule lines
    draw.rectangle([bx0 + 36, by0 + 36, bx0 + 260, by0 + 44], fill=(240, 245, 242, 175))
    draw.rectangle([bx0 + 36, by0 + 62, bx0 + 340, by0 + 67], fill=(235, 242, 238, 130))
    draw.rectangle([bx0 + 36, by0 + 82, bx0 + 210, by0 + 87], fill=(235, 242, 238, 120))
    draw.rectangle([bx1 - 190, by0 + 34, bx1 - 36, by0 + 40], fill=(242, 201, 76, 160))
    # Chalk ledge + eraser
    draw.rectangle([bx0 - 10, by1 + 4, bx1 + 10, by1 + 16], fill=(104, 78, 56, 255))
    draw.rectangle([bx0 + 180, by1 - 8, bx0 + 236, by1 + 5], fill=(214, 186, 138, 255))
    # Wall clock above chalkboard
    draw.ellipse([828, 96, 874, 142], fill=(248, 245, 238, 255), outline=(72, 78, 92, 255), width=3)
    draw.line([(851, 119), (851, 105)], fill=(45, 48, 58, 255), width=2)
    draw.line([(851, 119), (863, 123)], fill=(45, 48, 58, 255), width=2)

    # Ceiling fluorescent fixtures in perspective
    for cy, cw in ((40, 260), (96, 170)):
        draw.rectangle([720 - cw // 2, cy, 720 + cw // 2, cy + 10], fill=(245, 248, 252, 220))

    # Perspective wooden student desks in foreground
    desk_rows = [(520, 520, 140, 14), (720, 520, 140, 14), (940, 520, 140, 14),
                 (380, 590, 210, 22), (690, 590, 210, 22), (1010, 590, 210, 22)]
    for dx, dy, dw, dh in desk_rows:
        # Steel legs
        draw.line([(dx + 14, dy + dh), (dx + 14, dy + dh + 110)], fill=(76, 84, 96, 235), width=4)
        draw.line([(dx + dw - 14, dy + dh), (dx + dw - 14, dy + dh + 110)], fill=(76, 84, 96, 235), width=4)
        # Tabletop wood
        draw.polygon([(dx + 10, dy), (dx + dw - 10, dy), (dx + dw, dy + dh), (dx, dy + dh)],
                     fill=(182, 146, 108, 255) if not is_cloudy else (144, 126, 108, 255),
                     outline=(96, 74, 54, 200))

    if not is_cloudy:
        img = add_god_rays(img, (180, 100), [(40, 70), (430, 155), (960, 720), (260, 720)], (255, 244, 210), 0.22)
    return post_shinkai_finish(img, bloom_strength=0.22 if is_cloudy else 0.34, grain=4.0)


def paint_corridor(time: str) -> Image.Image:
    is_dusk = time == "dusk"
    sky = render_shinkai_sky("dusk" if is_dusk else "day", seed=401 if is_dusk else 402)
    img = Image.new("RGB", (W, H), (78, 54, 72) if is_dusk else (228, 226, 218))
    draw = ImageDraw.Draw(img, "RGBA")

    vx, vy = 670, 355  # 1-point perspective vanishing point

    # Ceiling, right classroom wall, left window wall, polished terrazzo floor
    ceil_c = (86, 62, 82, 255) if is_dusk else (216, 220, 226, 255)
    wall_r = (118, 82, 92, 255) if is_dusk else (234, 230, 222, 255)
    wall_l = (96, 66, 84, 255) if is_dusk else (208, 212, 218, 255)
    floor_c = (88, 58, 70, 255) if is_dusk else (184, 178, 168, 255)

    draw.polygon([(0, 0), (W, 0), (vx + 90, vy - 75), (vx - 90, vy - 75)], fill=ceil_c)
    draw.polygon([(W, 0), (W, H), (vx + 90, vy + 95), (vx + 90, vy - 75)], fill=wall_r)
    draw.polygon([(0, 0), (vx - 90, vy - 75), (vx - 90, vy + 95), (0, H)], fill=wall_l)
    draw.polygon([(0, H), (vx - 90, vy + 95), (vx + 90, vy + 95), (W, H)], fill=floor_c)
    # Distant end-of-hallway glowing window
    end_crop = sky.crop((540, 220, 540 + 180, 220 + 170))
    img.paste(end_crop, (vx - 90, vy - 75))
    draw = ImageDraw.Draw(img, "RGBA")

    # Rhythmic sunlit window bays along left wall + cast trapezoids of light on floor!
    bays = [(0.04, 0.28), (0.34, 0.54), (0.60, 0.75), (0.80, 0.90)]
    for t0, t1 in bays:
        x0 = int(0 + (vx - 90) * t0)
        x1 = int(0 + (vx - 90) * t1)
        y0_top = int(38 + (vy - 65 - 38) * t0)
        y1_top = int(38 + (vy - 65 - 38) * t1)
        y0_bot = int(465 + (vy + 22 - 465) * t0)
        y1_bot = int(465 + (vy + 22 - 465) * t1)
        wquad = [(x0, y0_top), (x1, y1_top), (x1, y1_bot), (x0, y0_bot)]
        m = Image.new("L", (W, H), 0)
        ImageDraw.Draw(m).polygon(wquad, fill=255)
        img.paste(sky, (0, 0), m)
        draw = ImageDraw.Draw(img, "RGBA")
        draw.polygon(wquad, outline=(68, 52, 68, 255) if is_dusk else (112, 120, 132, 255), width=5)

        # Glowing trapezoid patch of sunlight cast across the corridor floor!
        fy0 = int(H + (vy + 95 - H) * t0)
        fy1 = int(H + (vy + 95 - H) * t1)
        patch_col = (255, 168, 108, 125) if is_dusk else (255, 248, 224, 115)
        draw.polygon([(x0 + 20, fy0), (x1 + 20, fy1), (int(x1 + 260 * (1 - t1 * 0.7)), fy1), (int(x0 + 360 * (1 - t0 * 0.7)), fy0)], fill=patch_col)

    # Right wall classroom sliding doors & transom windows
    for t0, t1 in ((0.08, 0.34), (0.44, 0.64), (0.72, 0.85)):
        rx0 = int(W - (W - (vx + 90)) * t0)
        rx1 = int(W - (W - (vx + 90)) * t1)
        ry0_t = int(125 + (vy - 45 - 125) * t0)
        ry1_t = int(125 + (vy - 45 - 125) * t1)
        ry0_b = int(H - (H - (vy + 95)) * t0)
        ry1_b = int(H - (H - (vy + 95)) * t1)
        draw.polygon([(rx0, ry0_t), (rx1, ry1_t), (rx1, ry1_b), (rx0, ry0_b)],
                     fill=(92, 64, 72, 255) if is_dusk else (178, 152, 124, 255),
                     outline=(64, 46, 54, 255))

    # Terrazzo perspective floor grid lines
    for k in range(1, 6):
        f = k / 6.0
        draw.line([(int(W * f), H), (int(vx - 90 + 180 * f), vy + 95)], fill=(58, 42, 54, 80), width=2)

    img = add_god_rays(img, (100, 120), [(10, 40), (540, 290), (1120, 720), (180, 720)],
                       (255, 164, 108) if is_dusk else (255, 248, 220), 0.22 if is_dusk else 0.16)
    return post_shinkai_finish(img, bloom_strength=0.40 if is_dusk else 0.28, grain=4.0)


def paint_library(time: str, seat7: bool = False) -> Image.Image:
    sky = render_shinkai_sky("morning" if time == "morning" else ("noon" if time == "noon" else "afternoon"), seed=501)
    img = Image.new("RGB", (W, H), (54, 38, 28))
    paint_wood_rect(img, (0, 0, W, H), (62, 44, 32), seed=510)
    draw = ImageDraw.Draw(img, "RGBA")

    # Tall arched sunlit library windows on left
    for wi, wx in enumerate((56, 232)):
        wbox = (wx, 48, wx + 148, 472)
        img.paste(sky.crop((200 + wi * 150, 60, 200 + wi * 150 + 148, 60 + 424)), (wx, 48))
        draw = ImageDraw.Draw(img, "RGBA")
        # Foliage outside library window
        draw_foliage_cluster(draw, wx + 74, 420, 88, (38, 80, 54, 225), (68, 126, 78, 225), (144, 186, 106, 215), 520 + wi)
        draw.rectangle(wbox, outline=(88, 62, 42, 255), width=10)
        for wy in range(110, 460, 72):
            draw.line([(wx, wy), (wx + 148, wy)], fill=(88, 62, 42, 255), width=5)

    # Rich mahogany bookshelves packed with hundreds of nuanced books
    rng = random.Random(530)
    book_palette = [
        (134, 62, 58), (64, 92, 118), (82, 112, 86), (178, 136, 78),
        (104, 82, 122), (186, 166, 134), (118, 78, 56), (56, 78, 92), (156, 102, 74)
    ]
    for s_idx in range(4):
        sx = 432 + s_idx * 208
        draw.rectangle([sx, 48, sx + 190, 560], fill=(78, 52, 34, 255), outline=(44, 28, 18, 255), width=3)
        for row in range(5):
            ry = 66 + row * 96
            draw.rectangle([sx + 10, ry, sx + 180, ry + 82], fill=(32, 20, 14, 255))
            bx = sx + 14
            while bx < sx + 168:
                bw = rng.randint(10, 18)
                bh = rng.randint(56, 76)
                bc = rng.choice(book_palette)
                # Subtle shading across spine
                draw.rectangle([bx, ry + 82 - bh, bx + bw - 1, ry + 82], fill=(*bc, 255))
                draw.rectangle([bx, ry + 82 - bh, bx + 3, ry + 82], fill=(min(255, bc[0] + 28), min(255, bc[1] + 28), min(255, bc[2] + 24), 160))
                draw.line([(bx + 2, ry + 82 - bh + 12), (bx + bw - 3, ry + 82 - bh + 12)], fill=(238, 224, 188, 180), width=2)
                bx += bw + rng.randint(1, 2)
            # Shelf wood lip
            draw.rectangle([sx + 6, ry + 82, sx + 184, ry + 90], fill=(104, 72, 46, 255))

    # Reading desk in foreground
    desk_y = 485 if seat7 else 545
    paint_wood_rect(img, (0, desk_y, W, H), (132, 92, 58), seed=540)
    draw = ImageDraw.Draw(img, "RGBA")
    draw.line([(0, desk_y), (W, desk_y)], fill=(198, 154, 108, 220), width=4)

    # Classic green banker's desk lamp on right
    draw.ellipse([1045, desk_y + 16, 1145, desk_y + 44], fill=(148, 122, 74, 255))
    draw.rectangle([1090, desk_y - 68, 1100, desk_y + 24], fill=(168, 138, 84, 255))
    draw.pieslice([1025, desk_y - 102, 1165, desk_y - 38], 180, 360, fill=(38, 116, 78, 255), outline=(26, 78, 52, 255), width=3)

    if seat7:
        # Intimate Seat 7 desk close-up: Brass No.7 plaque + Cream cloth Exchange Diary + pressed ginkgo leaf!
        draw.rounded_rectangle([180, desk_y + 38, 286, desk_y + 84], radius=6, fill=(196, 162, 86, 255), outline=(124, 96, 44, 255), width=3)
        draw.text((208, desk_y + 52), "No. 7", fill=(46, 32, 18, 255))
        # Cream cloth diary casting soft contact shadow
        draw.polygon([(466, desk_y + 52), (796, desk_y + 36), (820, desk_y + 196), (488, desk_y + 214)], fill=(48, 30, 18, 120))
        draw.polygon([(460, desk_y + 42), (790, desk_y + 26), (812, desk_y + 186), (482, desk_y + 204)], fill=(246, 238, 220, 255), outline=(176, 156, 128, 255), width=3)
        # Bookmark ribbon + tiny pressed ginkgo leaf
        draw.line([(635, desk_y + 34), (654, desk_y + 194)], fill=(186, 168, 140, 200), width=2)
        draw.pieslice([684, desk_y + 86, 748, desk_y + 148], 210, 330, fill=(122, 164, 96, 235))
        # Vintage wooden pencil beside diary
        draw.line([(856, desk_y + 72), (968, desk_y + 178)], fill=(188, 134, 72, 255), width=7)

    # Slanted golden library afternoon sunbeams!
    beam_col = (255, 224, 162) if time != "morning" else (255, 244, 212)
    img = add_god_rays(img, (150, 80), [(58, 52), (380, 52), (960, 720), (160, 720)], beam_col, 0.25)
    return post_shinkai_finish(img, bloom_strength=0.36, grain=4.5)


def paint_konbini() -> Image.Image:
    img = render_shinkai_sky("night", seed=601)
    draw = ImageDraw.Draw(img, "RGBA")

    # Distant quiet summer neighborhood silhouettes
    draw.rectangle([0, 260, 190, 500], fill=(18, 22, 40, 255))
    draw.rectangle([1080, 220, W, 500], fill=(16, 20, 38, 255))
    # Utility pole on left with streetlamp glow
    draw.rectangle([82, 60, 98, 560], fill=(22, 26, 42, 255))
    draw.line([(0, 145), (90, 155), (W, 120)], fill=(28, 34, 54, 180), width=2)

    # Glowing convenience store exterior structure
    sx0, sy0, sx1, sy1 = 195, 168, 1085, 515
    draw.rectangle([sx0, sy0, sx1, sy1], fill=(238, 234, 224, 255))
    # Luminous fascia canopy with iconic green / warm-orange / cobalt stripes
    draw.rectangle([sx0 - 16, sy0 - 4, sx1 + 16, sy0 + 62], fill=(246, 248, 250, 255))
    draw.rectangle([sx0 - 16, sy0 + 8, sx1 + 16, sy0 + 28], fill=(38, 158, 106, 255))
    draw.rectangle([sx0 - 16, sy0 + 30, sx1 + 16, sy0 + 44], fill=(242, 134, 62, 255))
    draw.rectangle([sx0 - 16, sy0 + 46, sx1 + 16, sy0 + 56], fill=(44, 108, 178, 255))

    # Warm fluorescent store interior behind wide glass windows
    gx0, gy0, gx1, gy1 = sx0 + 24, sy0 + 78, sx1 - 24, sy1 - 4
    draw.rectangle([gx0, gy0, gx1, gy1], fill=(255, 245, 218, 255))
    # Ceiling fluorescent strip lights inside store
    for lx in range(gx0 + 45, gx1 - 60, 150):
        draw.rectangle([lx, gy0 + 16, lx + 95, gy0 + 24], fill=(255, 255, 245, 255))
    # Interior aisles & beverage coolers silhouetted warmly
    rng = random.Random(612)
    for ax in range(gx0 + 22, gx1 - 90, 135):
        draw.rectangle([ax, gy0 + 96, ax + 106, gy1], fill=(224, 198, 162, 255), outline=(176, 150, 120, 220), width=2)
        for sy in range(gy0 + 114, gy1 - 20, 34):
            draw.line([(ax + 4, sy), (ax + 102, sy)], fill=(158, 132, 102, 220), width=3)
            for bx in range(ax + 8, ax + 96, 14):
                c = rng.choice([(218, 86, 74, 210), (72, 152, 196, 210), (96, 172, 104, 210), (242, 196, 86, 210)])
                draw.rectangle([bx, sy - 20, bx + 9, sy - 2], fill=c)
    # Automatic sliding glass door framing & glass diagonal reflections
    for dx in (gx0 + 260, gx0 + 540, gx0 + 690):
        draw.line([(dx, gy0), (dx, gy1)], fill=(122, 136, 148, 210), width=4)
    draw.polygon([(gx0 + 60, gy0), (gx0 + 150, gy0), (gx0 + 40, gy1), (gx0, gy1)], fill=(255, 255, 255, 42))

    # Sidewalk & dark night asphalt spilling warm golden light
    draw.rectangle([0, 515, W, 558], fill=(82, 76, 86, 255))
    paint_wood_rect(img, (0, 558, W, H), (28, 32, 46), seed=620)
    # Warm light spill pooling from convenience store onto sidewalk & asphalt
    spill = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(spill, "RGBA")
    sd.polygon([(sx0 + 10, 512), (sx1 - 10, 512), (sx1 + 140, H), (sx0 - 140, H)], fill=(255, 226, 168, 85))
    sd.ellipse([sx0 - 40, sy0 - 40, sx1 + 40, sy1 + 40], fill=(255, 232, 178, 52))
    spill = spill.filter(ImageFilter.GaussianBlur(radius=34))
    img = Image.alpha_composite(img.convert("RGBA"), spill).convert("RGB")
    return post_shinkai_finish(img, bloom_strength=0.48, grain=4.6)


def paint_busstop_rain() -> Image.Image:
    img = render_shinkai_sky("rain", seed=701)
    draw = ImageDraw.Draw(img, "RGBA")

    # Misty silhouetted coastal pines & hills in heavy rain
    for cx, rad in ((120, 150), (310, 130), (1050, 160), (1210, 145)):
        draw_foliage_cluster(draw, cx, 430, rad, (22, 30, 40, 230), (34, 46, 58, 220), (50, 64, 78, 200), 710 + cx)

    # Wet dark asphalt road + sidewalk
    draw.rectangle([0, 512, W, 550], fill=(54, 62, 74, 255))
    paint_wood_rect(img, (0, 550, W, H), (30, 36, 48), seed=720)
    draw = ImageDraw.Draw(img, "RGBA")

    # Tall streetlamp on left casting warm volumetric rain mist halo
    draw.rectangle([238, 128, 250, 545], fill=(34, 40, 52, 255))
    draw.line([(244, 134), (308, 146)], fill=(34, 40, 52, 255), width=6)
    draw.ellipse([288, 140, 326, 158], fill=(255, 236, 184, 255))

    # Glass bus shelter in center-right
    bx0, by0, bx1, by1 = 445, 215, 1085, 535
    draw.rectangle([bx0 - 18, by0, bx1 + 22, by0 + 22], fill=(42, 50, 64, 255))
    # Translucent misty glass panels with rain streaks
    draw.rectangle([bx0 + 14, by0 + 22, bx1 - 14, by1 - 24], fill=(138, 162, 188, 72), outline=(66, 78, 94, 230), width=5)
    # Illuminated bus route timetable box inside shelter
    draw.rectangle([bx0 + 62, by0 + 82, bx0 + 240, by0 + 245], fill=(238, 240, 232, 215), outline=(68, 78, 92, 255), width=4)
    for ly in range(by0 + 105, by0 + 230, 22):
        draw.line([(bx0 + 78, ly), (bx0 + 220, ly)], fill=(78, 90, 106, 180), width=3)
    # Wooden waiting bench inside shelter
    draw.rectangle([bx0 + 300, by1 - 82, bx1 - 65, by1 - 64], fill=(96, 78, 66, 240))
    draw.rectangle([bx0 + 320, by1 - 64, bx0 + 332, by1 - 10], fill=(48, 56, 68, 255))
    draw.rectangle([bx1 - 95, by1 - 64, bx1 - 83, by1 - 10], fill=(48, 56, 68, 255))
    # Bus stop signpost on right
    draw.rectangle([1125, 260, 1134, 546], fill=(46, 54, 68, 255))
    draw.ellipse([1098, 206, 1160, 268], fill=(214, 78, 74, 255), outline=(245, 242, 236, 255), width=4)

    # Volumetric amber lamp glow + vertical glistening reflections in rain puddles!
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    gd.ellipse([110, -20, 510, 350], fill=(255, 222, 152, 125))
    gd.ellipse([215, 78, 400, 240], fill=(255, 242, 202, 165))
    # Wet road puddles reflecting lamp & bus timetable
    gd.ellipse([180, 570, 420, 710], fill=(255, 214, 140, 88))
    gd.ellipse([500, 585, 720, 695], fill=(210, 228, 242, 58))
    gd.ellipse([1060, 580, 1190, 670], fill=(220, 96, 92, 55))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=30))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")

    # Concentric puddle ripples & crisp foreground rain streaks
    draw = ImageDraw.Draw(img, "RGBA")
    rng = random.Random(730)
    for _ in range(18):
        rx, ry = rng.randint(120, W - 120), rng.randint(570, H - 20)
        rw = rng.randint(24, 68)
        draw.ellipse([rx - rw, ry - rw // 4, rx + rw, ry + rw // 4], outline=(220, 234, 248, 85), width=2)
    for _ in range(220):
        rx, ry = rng.randint(0, W), rng.randint(0, H)
        ln = rng.randint(22, 54)
        draw.line([(rx, ry), (rx - 9, ry + ln)], fill=(210, 228, 248, rng.randint(45, 115)), width=1)

    return post_shinkai_finish(img, bloom_strength=0.45, grain=5.0)


def paint_activity_room() -> Image.Image:
    sky = render_shinkai_sky("night", seed=801)
    img = Image.new("RGB", (W, H), (40, 36, 48))
    paint_wood_rect(img, (0, 0, W, 520), (54, 48, 60), seed=810)
    paint_wood_rect(img, (0, 520, W, H), (78, 58, 44), seed=811)
    draw = ImageDraw.Draw(img, "RGBA")

    # Night window on left
    img.paste(sky.crop((220, 60, 220 + 380, 60 + 330)), (56, 76))
    draw = ImageDraw.Draw(img, "RGBA")
    draw.rectangle([56, 76, 436, 406], outline=(72, 66, 78, 255), width=10)
    draw.line([(246, 76), (246, 406)], fill=(72, 66, 78, 255), width=6)

    # Large corkboard with pinned study Polaroids & string lines!
    draw.rectangle([500, 108, 1180, 424], fill=(142, 104, 68, 255), outline=(88, 62, 42, 255), width=10)
    rng = random.Random(820)
    pins = []
    for i in range(11):
        px = 540 + (i % 5) * 118 + rng.randint(-12, 12)
        py = 140 + (i // 5) * 115 + rng.randint(-10, 10)
        pins.append((px + 34, py + 8))
        draw.rectangle([px, py, px + 68, py + 82], fill=(248, 242, 230, 255))
        draw.rectangle([px + 6, py + 7, px + 62, py + 62], fill=rng.choice([(132, 168, 206, 255), (222, 146, 112, 255), (108, 91, 158, 255), (124, 156, 118, 255)]))
        draw.ellipse([px + 30, py + 4, px + 38, py + 12], fill=(214, 78, 74, 255))
    for i in range(len(pins) - 1):
        if i % 2 == 0:
            draw.line([pins[i], pins[i + 1]], fill=(214, 108, 92, 140), width=2)

    # Foreground wooden club table with craft supplies
    paint_wood_rect(img, (110, 505, 1170, H), (138, 102, 72), seed=830)
    draw = ImageDraw.Draw(img, "RGBA")
    # Hanging warm tungsten pendant lamp glow
    draw.line([(640, 0), (640, 82)], fill=(30, 28, 36, 255), width=4)
    draw.pieslice([592, 62, 688, 120], 180, 360, fill=(56, 62, 76, 255))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    gd.ellipse([360, -20, 920, 460], fill=(255, 208, 134, 96))
    gd.ellipse([480, 50, 800, 300], fill=(255, 228, 168, 110))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=36))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    return post_shinkai_finish(img, bloom_strength=0.42, grain=4.5)


def paint_cozy_shop(kind: str) -> Image.Image:
    sky = render_shinkai_sky("cloudy" if kind == "canteen_shop" else "afternoon", seed=901)
    pal = {
        "milktea": ((242, 226, 206), (176, 118, 76), (255, 226, 174)),
        "stationery": ((236, 232, 220), (136, 108, 82), (255, 236, 194)),
        "canteen_shop": ((222, 220, 212), (108, 124, 116), (242, 238, 222)),
    }[kind]
    img = Image.new("RGB", (W, H), pal[0])
    paint_wood_rect(img, (0, 0, W, 480), pal[0], seed=910)
    # Sunlit storefront window on left
    img.paste(sky.crop((140, 120, 140 + 360, 120 + 340)), (56, 86))
    draw = ImageDraw.Draw(img, "RGBA")
    draw.rectangle([56, 86, 416, 426], outline=(112, 88, 66, 255), width=10)
    # Stocked display shelves on right
    for sy in (145, 240, 335):
        draw.rectangle([475, sy, 1210, sy + 14], fill=(116, 86, 58, 255))
        rng = random.Random(920 + sy)
        for bx in range(495, 1180, 44):
            h = rng.randint(42, 68)
            c = rng.choice([(212, 134, 96, 240), (108, 148, 132, 240), (242, 201, 76, 240), (146, 122, 168, 240), (235, 228, 214, 240)])
            draw.rounded_rectangle([bx, sy - h, bx + 30, sy], radius=5, fill=c, outline=(72, 58, 48, 150))
    # Wooden counter in foreground
    paint_wood_rect(img, (0, 472, W, H), pal[1], seed=930)
    # Warm Edison pendant bulbs
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow, "RGBA")
    draw = ImageDraw.Draw(img, "RGBA")
    for lx in (320, 640, 960):
        draw.line([(lx, 0), (lx, 126)], fill=(64, 52, 42, 255), width=3)
        draw.ellipse([lx - 14, 122, lx + 14, 150], fill=(255, 244, 212, 255))
        gd.ellipse([lx - 130, 30, lx + 130, 260], fill=(*pal[2], 95))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=30))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    return post_shinkai_finish(img, bloom_strength=0.32, grain=4.0)


def paint_auditorium() -> Image.Image:
    img = Image.new("RGB", (W, H), (36, 28, 34))
    paint_wood_rect(img, (0, 0, W, 450), (48, 36, 42), seed=1001)
    paint_wood_rect(img, (0, 445, W, 560), (154, 114, 78), seed=1002)
    draw = ImageDraw.Draw(img, "RGBA")

    # Pleated burgundy velvet curtains on sides & top valance
    for sx in range(0, 230, 28):
        shade = 96 + (sx % 56) // 2
        draw.rectangle([sx, 0, sx + 28, 520], fill=(shade + 22, 32, 44, 255))
        draw.rectangle([W - sx - 28, 0, W - sx, 520], fill=(shade + 22, 32, 44, 255))
    draw.rectangle([0, 0, W, 92], fill=(92, 26, 38, 255))
    # Formal graduation / study-week closing ceremony banner
    draw.rectangle([280, 118, 1000, 188], fill=(246, 238, 222, 255), outline=(176, 146, 98, 255), width=4)
    # Podium on center-left of stage
    draw.rectangle([585, 378, 695, 488], fill=(98, 66, 44, 255), outline=(64, 42, 28, 255), width=3)
    # Foreground rows of silhouetted burgundy auditorium seats
    for row, ry in enumerate((565, 622, 678)):
        for sx in range(24, W - 24, 62 - row * 4):
            draw.rounded_rectangle([sx, ry, sx + 48, ry + 52], radius=10, fill=(78 - row * 12, 26, 36, 255))
    # Dramatic overhead stage spotlight cones
    img = add_god_rays(img, (640, 0), [(540, 0), (740, 0), (980, 560), (300, 560)], (255, 240, 206), 0.24)
    return post_shinkai_finish(img, bloom_strength=0.35, grain=4.2)


def paint_station() -> Image.Image:
    img = render_shinkai_sky("morning", seed=1101)
    img = add_coastal_horizon(img, "morning", sea_y=428)
    draw = ImageDraw.Draw(img, "RGBA")

    # Seaside railway tracks & power catenary lines
    draw.rectangle([0, 485, W, 530], fill=(122, 128, 134, 255))
    draw.line([(0, 505), (W, 505)], fill=(78, 84, 92, 255), width=4)
    draw.line([(0, 518), (W, 518)], fill=(78, 84, 92, 255), width=4)
    # Overhead steel canopy truss receding on left
    draw.polygon([(0, 0), (920, 0), (840, 148), (0, 126)], fill=(62, 78, 98, 255))
    draw.line([(0, 126), (840, 148)], fill=(216, 230, 244, 220), width=4)
    for px in (150, 490, 770):
        draw.rectangle([px, 132, px + 18, 560], fill=(74, 88, 106, 255))
    # Concrete platform & bright yellow tactile safety line receding in perspective
    paint_wood_rect(img, (0, 526, W, H), (178, 184, 190), seed=1120)
    draw = ImageDraw.Draw(img, "RGBA")
    draw.polygon([(0, 562), (W, 542), (W, 558), (0, 586)], fill=(238, 196, 62, 255))
    # Iconic emerald-bordered coastal station sign "青 川"
    draw.rounded_rectangle([390, 186, 650, 272], radius=8, fill=(252, 252, 248, 255), outline=(47, 107, 91, 255), width=7)
    draw.rectangle([394, 246, 646, 266], fill=(47, 107, 91, 255))
    draw.line([(455, 140), (455, 186)], fill=(74, 88, 106, 255), width=5)
    draw.line([(585, 140), (585, 186)], fill=(74, 88, 106, 255), width=5)

    img = add_god_rays(img, (980, 160), [(760, 0), (1280, 0), (1280, 720), (420, 720)], (255, 244, 208), 0.18)
    return post_shinkai_finish(img, bloom_strength=0.34, grain=3.8)


# =====================================================================
# Paint CGs and Polaroids using our painterly scenes + anime sprites!
# =====================================================================

def save_bg(name: str, img: Image.Image) -> None:
    p = os.path.join(OUT_BG, f"{name}.webp")
    img.save(p, "WEBP", quality=90)
    print(f"BG  -> {name}.webp ({os.path.getsize(p)//1024} KB)")


def generate_all():
    bgs = {
        "rooftop_dusk": paint_rooftop("dusk"),
        "rooftop_noon": paint_rooftop("noon"),
        "bedroom_morning": paint_bedroom("morning"),
        "bedroom_night": paint_bedroom("night"),
        "studio_room_morning": paint_classroom("morning"),
        "studio_room_cloudy": paint_classroom("cloudy"),
        "corridor_day": paint_corridor("day"),
        "corridor_dusk": paint_corridor("dusk"),
        "library_afternoon": paint_library("afternoon", False),
        "library_morning": paint_library("morning", False),
        "library_noon": paint_library("noon", False),
        "library_seat7_default": paint_library("afternoon", True),
        "activity_room_night": paint_activity_room(),
        "konbini_night": paint_konbini(),
        "busstop_rain": paint_busstop_rain(),
        "milktea_afternoon": paint_cozy_shop("milktea"),
        "stationery_afternoon": paint_cozy_shop("stationery"),
        "canteen_shop_cloudy": paint_cozy_shop("canteen_shop"),
        "auditorium_day": paint_auditorium(),
        "station_morning": paint_station(),
    }
    for k, im in bgs.items():
        save_bg(k, im)

    # Load generated Jiangyu A sprite for Polaroid / CG compositing
    char_dir = os.path.join(os.getcwd(), "public", "assets", "characters")
    jy_a = Image.open(os.path.join(char_dir, "jiangyu_a.png")).convert("RGBA")
    zhou = Image.open(os.path.join(char_dir, "zhou.png")).convert("RGBA")

    def save_cg(cid: str, im: Image.Image) -> None:
        p = os.path.join(OUT_CG, f"{cid}.webp")
        im.save(p, "WEBP", quality=90)
        print(f"CG  -> {cid}.webp")

    # 7 Cinematic CGs
    # cg_rooftop_sunset: dramatic close-up sunset sky + backlit Jiangyu silhouette glow
    cg_roof = bgs["rooftop_dusk"].copy().convert("RGBA")
    jy_scaled = jy_a.resize((420, int(420 * jy_a.height / jy_a.width)), Image.Resampling.LANCZOS)
    cg_roof.alpha_composite(jy_scaled, (430, 80))
    cg_roof = add_god_rays(cg_roof.convert("RGB"), (640, 260), [(320, 0), (960, 0), (1180, 720), (100, 720)], (255, 176, 114), 0.24)
    save_cg("cg_rooftop_sunset", post_shinkai_finish(cg_roof, bloom_strength=0.45))

    # cg_busstop: misty rain bus stop + transparent umbrella dome + Jiangyu
    cg_bus = bgs["busstop_rain"].copy().convert("RGBA")
    cg_bus.alpha_composite(jy_scaled, (430, 90))
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov, "RGBA")
    od.pieslice([280, -30, 1000, 480], 180, 360, fill=(210, 232, 255, 68), outline=(240, 248, 255, 185), width=4)
    cg_bus = Image.alpha_composite(cg_bus, ov).convert("RGB")
    save_cg("cg_busstop", post_shinkai_finish(cg_bus, bloom_strength=0.44))

    # cg_te: golden seventh sunset with warm bokeh
    save_cg("cg_te", post_shinkai_finish(ImageEnhance.Color(cg_roof).enhance(1.18), bloom_strength=0.52))
    # cg_ge: bright sunlit Qingchuan station morning with Jiangyu
    cg_ge = bgs["station_morning"].copy().convert("RGBA")
    cg_ge.alpha_composite(jy_scaled, (440, 85))
    save_cg("cg_ge", post_shinkai_finish(cg_ge.convert("RGB"), bloom_strength=0.38))
    # cg_ne: sunlit classroom & warm memory glow
    save_cg("cg_ne", post_shinkai_finish(ImageEnhance.Brightness(bgs["corridor_dusk"]).enhance(1.06), bloom_strength=0.38))
    # cg_be: pitch-black 06:50 monochrome clock
    cg_be = Image.new("RGB", (W, H), (8, 8, 14))
    bd = ImageDraw.Draw(cg_be)
    bd.rectangle([420, 250, 860, 470], outline=(92, 82, 118), width=2)
    save_cg("cg_be", post_shinkai_finish(cg_be, bloom_strength=0.2))
    # cg_he: sunlit Seat 7 open exchange diary
    save_cg("cg_he", post_shinkai_finish(bgs["library_seat7_default"], bloom_strength=0.42))

    # 15 Square Polaroid Photos (360x360) cropped & artistically composed from our painted scenes!
    def crop_sq(im: Image.Image, cx: float = 0.5, cy: float = 0.5, scale: float = 1.0) -> Image.Image:
        side = int(min(im.width, im.height) / scale)
        x0 = int(max(0, min(im.width - side, im.width * cx - side / 2)))
        y0 = int(max(0, min(im.height - side, im.height * cy - side / 2)))
        return im.crop((x0, y0, x0 + side, y0 + side)).resize((360, 360), Image.Resampling.LANCZOS)

    # Polaroid #04 ("别拍我"): Jiangyu framed against noon clouds!
    p04 = crop_sq(bgs["rooftop_noon"], 0.45, 0.35, 1.0).convert("RGBA")
    jy_p = jy_a.resize((270, int(270 * jy_a.height / jy_a.width)), Image.Resampling.LANCZOS)
    p04.alpha_composite(jy_p, (45, 22))
    # Polaroid #08 ("老周的青春"): Sepia toned Old Zhou + clock tower
    p08_base = crop_sq(bgs["rooftop_dusk"], 0.78, 0.38, 1.1).convert("RGBA")
    zh_p = zhou.resize((260, int(260 * zhou.height / zhou.width)), Image.Resampling.LANCZOS)
    p08_base.alpha_composite(zh_p, (50, 40))
    p08_gray = np.asarray(p08_base.convert("L"), dtype=np.float32) / 255.0
    sepia = np.stack([p08_gray * 235, p08_gray * 204, p08_gray * 158], axis=-1)
    p08 = Image.fromarray(np.clip(sepia, 0, 255).astype(np.uint8), "RGB")

    polaroids = {
        "01": crop_sq(bgs["rooftop_dusk"], 0.72, 0.42, 1.05),
        "02": crop_sq(bgs["konbini_night"], 0.50, 0.48, 1.05),
        "03": crop_sq(bgs["rooftop_noon"], 0.38, 0.28, 1.2),
        "04": p04.convert("RGB"),
        "05": crop_sq(bgs["milktea_afternoon"], 0.52, 0.50, 1.0),
        "06": crop_sq(bgs["activity_room_night"], 0.62, 0.42, 1.05),
        "07": ImageEnhance.Color(crop_sq(bgs["konbini_night"], 0.55, 0.46, 1.15)).enhance(1.25),
        "08": p08,
        "09": crop_sq(bgs["busstop_rain"], 0.36, 0.65, 1.1),
        "10": crop_sq(cg_roof, 0.50, 0.45, 1.0),
        "11": crop_sq(bgs["station_morning"], 0.46, 0.42, 1.05),
        "12": crop_sq(bgs["studio_room_morning"], 0.64, 0.48, 1.05),
        "13": Image.new("RGB", (360, 360), (8, 8, 14)),
        "14": crop_sq(bgs["library_seat7_default"], 0.52, 0.68, 1.15),
        "15": crop_sq(bgs["corridor_dusk"], 0.46, 0.48, 1.0),
    }
    for pid, im in polaroids.items():
        p = os.path.join(OUT_POL, f"photo_{pid}.webp")
        im.save(p, "WEBP", quality=88)
    print(f"Polaroids -> 15 photos saved to {OUT_POL}")


if __name__ == "__main__":
    generate_all()
