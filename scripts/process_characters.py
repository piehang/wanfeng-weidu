import glob
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

BRAIN_DIR = r"C:\Users\a1351\.gemini\antigravity\brain\1324e32f-2cf8-46b7-adbc-3d17ecfb7b3c"
OUT_DIR = os.path.join(os.getcwd(), "public", "assets", "characters")
os.makedirs(OUT_DIR, exist_ok=True)


def chroma_key_green(src_path: str, out_path: str, target_height: int = 1100) -> None:
    img = Image.open(src_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Green dominance metric: how much greener a pixel is than max(R, B)
    rb_max = np.maximum(r, b)
    green_excess = g - rb_max

    # Candidate background mask (bright green backdrop)
    bg_cand = (g > 110) & (green_excess > 35)

    # Flood-fill from all 4 image borders so only exterior green is removed
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if bg_cand[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if bg_cand[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if bg_cand[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if bg_cand[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    # Also seed enclosed green pockets between arms & torso (very bright pure green g>200, green_excess>120)
    pure_green = (g > 200) & (green_excess > 125)
    ys, xs = np.where(pure_green)
    for y, x in zip(ys[::8], xs[::8]):
        if not visited[y, x]:
            visited[y, x] = True
            q.append((int(y), int(x)))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_cand[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # Compute soft alpha near boundary
    alpha = np.where(visited, 0.0, 255.0).astype(np.float32)

    # Dilate visited mask by 3px to find edge fringe pixels for soft matting & green despill
    vis_img = Image.fromarray((visited * 255).astype(np.uint8))
    dilated = np.array(vis_img.filter(ImageFilter.MaxFilter(5))) > 128
    fringe = dilated & (~visited)

    # Soft alpha ramp on fringe pixels that have residual green tint
    fringe_alpha = np.clip(255.0 - np.maximum(0.0, green_excess - 8.0) * 5.2, 0.0, 255.0)
    alpha = np.where(fringe, np.minimum(alpha, fringe_alpha), alpha)

    # Strong green despill on fringe + slightly inner edge (7px band)
    dilated2 = np.array(vis_img.filter(ImageFilter.MaxFilter(9))) > 128
    despill_zone = dilated2 & (~visited)
    neutral_g = 0.5 * (r + b) + 4.0
    g_despilled = np.where(despill_zone & (g > neutral_g), neutral_g, g)
    arr[:, :, 1] = g_despilled
    arr[:, :, 3] = alpha

    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")

    # Tight horizontal crop with slight padding, keep bottom anchored
    bbox = out.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        pad_x = 16
        pad_top = 12
        x0 = max(0, x0 - pad_x)
        y0 = max(0, y0 - pad_top)
        x1 = min(w, x1 + pad_x)
        out = out.crop((x0, y0, x1, y1))

    # Resize smoothly to uniform VN stage height
    scale = target_height / out.height
    new_w = int(round(out.width * scale))
    out = out.resize((new_w, target_height), Image.Resampling.LANCZOS)
    out.save(out_path, "PNG", optimize=True)
    print(f"Saved {out_path} ({out.width}x{out.height})")


def main():
    targets = [
        ("raw_jiangyu_a_*.jpg", "jiangyu_a.png", 1100),
        ("raw_jiangyu_b_*.jpg", "jiangyu_b.png", 1070),
        ("raw_zhou_*.jpg", "zhou.png", 1060),
    ]
    for pattern, out_name, h in targets:
        matches = sorted(glob.glob(os.path.join(BRAIN_DIR, pattern)))
        if not matches:
            print(f"WARNING: No file found for {pattern}")
            continue
        chroma_key_green(matches[-1], os.path.join(OUT_DIR, out_name), h)


if __name__ == "__main__":
    main()
