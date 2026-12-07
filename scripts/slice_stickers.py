#!/usr/bin/env python3
"""
Slices 2x2 illustrated character sheets into 4 crisp transparent die-cut
paper-craft sticker PNGs per character (happy, ouch, protest, heal),
preserving interior whites (Finn's hat, Buzz's suit, eyes!) via exterior flood-fill,
and adding a warm cream-white die-cut sticker border (Tinykin / Paper Mario style!).
"""
from pathlib import Path
from collections import deque
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, binary_dilation, binary_closing, label

BRAIN = Path("/Users/tyleralterman/.gemini/antigravity/brain/cb803af0-c03c-4ce6-b639-0603b9d5da5b")
OUT = Path("/Users/tyleralterman/.gemini/antigravity/scratch/artemis-booboo-clinic/public/sprites")
OUT.mkdir(parents=True, exist_ok=True)

POSES = [
    ("happy",   0, 0),  # Top-Left
    ("ouch",    1, 0),  # Top-Right
    ("protest", 0, 1),  # Bottom-Left
    ("heal",    1, 1),  # Bottom-Right
]


def find_sheet(prefixes):
    for p in prefixes:
        matches = sorted(BRAIN.glob(f"{p}*.*"), key=lambda x: x.stat().st_mtime, reverse=True)
        for m in matches:
            if m.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
                return m
    return None


def make_diecut_sticker(quad_img: Image.Image, target_size=512, border_px=10) -> Image.Image:
    rgb = np.array(quad_img.convert("RGB"), dtype=np.uint8)
    h, w, _ = rgb.shape

    # Background test: bright low-saturation near-white pixels
    r, g, b = rgb[:, :, 0].astype(int), rgb[:, :, 1].astype(int), rgb[:, :, 2].astype(int)
    min_c = np.minimum(np.minimum(r, g), b)
    max_c = np.maximum(np.maximum(r, g), b)
    is_whiteish = (min_c > 226) & ((max_c - min_c) < 26)

    # Exterior flood-fill from all 4 borders so interior whites (hats, eyes, suits!) stay 100% intact!
    bg = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_whiteish[0, x]:
            bg[0, x] = True; q.append((0, x))
        if is_whiteish[h - 1, x]:
            bg[h - 1, x] = True; q.append((h - 1, x))
    for y in range(h):
        if is_whiteish[y, 0] and not bg[y, 0]:
            bg[y, 0] = True; q.append((y, 0))
        if is_whiteish[y, w - 1] and not bg[y, w - 1]:
            bg[y, w - 1] = True; q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not bg[ny, nx] and is_whiteish[ny, nx]:
                bg[ny, nx] = True
                q.append((ny, nx))

    fg = ~bg
    # Close tiny 1px pinholes along outline
    fg = binary_closing(fg, iterations=1)

    # Remove tiny stray fragments peeking in from adjacent quadrant edges (e.g., an ear tip!)
    lbl, num = label(fg)
    if num > 1:
        sizes = np.bincount(lbl.ravel())
        sizes[0] = 0
        main_id = int(np.argmax(sizes))
        main_size = sizes[main_id]
        clean_fg = np.zeros_like(fg)
        for cid in range(1, num + 1):
            mask_c = lbl == cid
            c_ys, c_xs = np.where(mask_c)
            touches_edge = (c_ys.min() <= 2) or (c_ys.max() >= h - 3) or (c_xs.min() <= 2) or (c_xs.max() >= w - 3)
            # Keep main character + floating parts (like Woody's popped hat, sparks, or Numberblock "3"),
            # but drop tiny clipped slivers touching the quadrant cut edge!
            if cid == main_id or (not touches_edge and sizes[cid] > 20) or sizes[cid] > main_size * 0.15:
                clean_fg |= mask_c
        fg = clean_fg

    # Tight bounding box around foreground
    ys, xs = np.where(fg)
    if len(ys) == 0:
        return Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    pad = border_px + 6
    y0, y1 = max(0, ys.min() - pad), min(h, ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(w, xs.max() + pad + 1)

    crop_rgb = rgb[y0:y1, x0:x1]
    crop_fg = fg[y0:y1, x0:x1]

    # Euclidean distance outside fg to paint a silky-smooth warm cream-white die-cut paper sticker rim!
    dist = distance_transform_edt(~crop_fg)
    ch, cw = crop_fg.shape
    out = np.zeros((ch, cw, 4), dtype=np.uint8)

    # Warm storybook paper cream border color (#fffcf4) with soft 1.5px anti-aliased edge
    rim_alpha = np.clip((border_px + 1.0 - dist) / 1.6, 0.0, 1.0)
    # Soft subtle outline blend where fg meets paper rim
    fg_blend = np.clip((1.2 - dist) / 1.2, 0.0, 1.0)

    out[:, :, 0] = (crop_rgb[:, :, 0] * fg_blend + 255 * (1 - fg_blend)).astype(np.uint8)
    out[:, :, 1] = (crop_rgb[:, :, 1] * fg_blend + 252 * (1 - fg_blend)).astype(np.uint8)
    out[:, :, 2] = (crop_rgb[:, :, 2] * fg_blend + 244 * (1 - fg_blend)).astype(np.uint8)
    out[:, :, 3] = (rim_alpha * 255).astype(np.uint8)

    sticker = Image.fromarray(out, "RGBA")

    # Fit cleanly into square target_size canvas, bottom-aligned so feet stand flush on floor/bed!
    usable = int(target_size * 0.90)
    scale = min(usable / sticker.width, usable / sticker.height)
    nw, nh = max(1, int(sticker.width * scale)), max(1, int(sticker.height * scale))
    sticker = sticker.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    ox = (target_size - nw) // 2
    oy = target_size - nh - int(target_size * 0.03)
    canvas.paste(sticker, (ox, oy), sticker)
    return canvas


def main():
    sheets = {
        "finn": ["sheet_finn"],
        "jake": ["sheet_jake"],
        "pikachu": ["sheet_pikachu"],
        "elsa": ["sheet_snowqueen", "sheet_elsa"],
        "woody": ["sheet_woody"],
        "buzz": ["sheet_spaceranger", "sheet_buzz"],
        "three": ["sheet_three"],
    }

    for char_id, prefixes in sheets.items():
        path = find_sheet(prefixes)
        if not path:
            print(f"MISSING sheet for {char_id}!")
            continue
        img = Image.open(path).convert("RGB")
        W, H = img.size
        hw, hh = W // 2, H // 2
        for pose, col, row in POSES:
            quad = img.crop((col * hw, row * hh, (col + 1) * hw, (row + 1) * hh))
            sticker = make_diecut_sticker(quad, target_size=512, border_px=11)
            out_path = OUT / f"{char_id}_{pose}.png"
            sticker.save(out_path, optimize=True)
        print(f"OK {char_id}: sliced 4 die-cut stickers from {path.name}")


if __name__ == "__main__":
    main()
