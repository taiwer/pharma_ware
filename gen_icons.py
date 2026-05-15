#!/usr/bin/env python3
"""Generate tabbar icons using only Python built-in modules (struct + zlib)."""

import struct, zlib, os, math

SIZE = 81  # 81x81 px


def new_buf():
    """RGBA flat buffer, all transparent."""
    return bytearray(SIZE * SIZE * 4)


def px(buf, x, y, r, g, b, a=255):
    if 0 <= x < SIZE and 0 <= y < SIZE:
        i = (y * SIZE + x) * 4
        buf[i], buf[i + 1], buf[i + 2], buf[i + 3] = r, g, b, a


def fill_rect(buf, x1, y1, x2, y2, c, alpha=255):
    r, g, b = c
    for y in range(max(0, y1), min(SIZE, y2 + 1)):
        for x in range(max(0, x1), min(SIZE, x2 + 1)):
            px(buf, x, y, r, g, b, alpha)


def erase_rect(buf, x1, y1, x2, y2):
    for y in range(max(0, y1), min(SIZE, y2 + 1)):
        for x in range(max(0, x1), min(SIZE, x2 + 1)):
            i = (y * SIZE + x) * 4
            buf[i] = buf[i + 1] = buf[i + 2] = buf[i + 3] = 0


def fill_circle(buf, cx, cy, radius, c, alpha=255):
    r, g, b = c
    r2 = radius * radius
    for y in range(max(0, cy - radius), min(SIZE, cy + radius + 1)):
        for x in range(max(0, cx - radius), min(SIZE, cx + radius + 1)):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r2:
                px(buf, x, y, r, g, b, alpha)


def fill_annulus_half(buf, cx, cy, r_outer, r_inner, c, above=True, alpha=255):
    """Draw upper or lower half of a donut (ring) shape."""
    col = c
    ro2, ri2 = r_outer**2, r_inner**2
    for y in range(max(0, cy - r_outer), min(SIZE, cy + r_outer + 1)):
        for x in range(max(0, cx - r_outer), min(SIZE, cx + r_outer + 1)):
            dist2 = (x - cx) ** 2 + (y - cy) ** 2
            if ri2 <= dist2 <= ro2:
                if above and y <= cy:
                    px(buf, x, y, *col, alpha)
                elif not above and y >= cy:
                    px(buf, x, y, *col, alpha)


def fill_rounded_rect(buf, x1, y1, x2, y2, radius, c, alpha=255):
    """Filled rounded rectangle."""
    r, g, b = c
    # Middle horizontal band
    fill_rect(buf, x1, y1 + radius, x2, y2 - radius, c, alpha)
    # Top and bottom strips
    fill_rect(buf, x1 + radius, y1, x2 - radius, y1 + radius, c, alpha)
    fill_rect(buf, x1 + radius, y2 - radius, x2 - radius, y2, c, alpha)
    # Four corner circles
    fill_circle(buf, x1 + radius, y1 + radius, radius, c, alpha)
    fill_circle(buf, x2 - radius, y1 + radius, radius, c, alpha)
    fill_circle(buf, x1 + radius, y2 - radius, radius, c, alpha)
    fill_circle(buf, x2 - radius, y2 - radius, radius, c, alpha)


def fill_polygon(buf, pts, c, alpha=255):
    """Scanline fill a convex polygon."""
    col = c
    ys = [p[1] for p in pts]
    min_y, max_y = int(min(ys)), int(max(ys))
    n = len(pts)

    def edge_x(y, i):
        a, b = pts[i], pts[(i + 1) % n]
        if a[1] == b[1]:
            return None
        if not (min(a[1], b[1]) <= y <= max(a[1], b[1])):
            return None
        t = (y - a[1]) / (b[1] - a[1])
        return a[0] + t * (b[0] - a[0])

    for y in range(min_y, max_y + 1):
        xs = []
        for i in range(n):
            x = edge_x(y, i)
            if x is not None:
                xs.append(x)
        if len(xs) >= 2:
            xs.sort()
            for x in range(int(xs[0]), int(xs[-1]) + 1):
                px(buf, x, y, *col, alpha)


def write_png(path, buf):
    def chunk(t, d):
        c = t + d
        return (
            struct.pack(">I", len(d))
            + c
            + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)
        )

    raw = b""
    for y in range(SIZE):
        raw += b"\x00"
        raw += bytes(buf[y * SIZE * 4 : (y + 1) * SIZE * 4])

    data = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">II", SIZE, SIZE) + bytes([8, 6, 0, 0, 0]))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )
    with open(path, "wb") as f:
        f.write(data)


def hx(h):
    """Hex string to (r,g,b) tuple."""
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


# ─────────────────────────────────────────────
# Icon drawing functions
# ─────────────────────────────────────────────


def icon_home(color):
    """House icon: triangle roof + rectangle body + door cutout."""
    buf = new_buf()
    c = hx(color)
    # Roof (triangle)
    fill_polygon(buf, [(40, 7), (5, 43), (75, 43)], c)
    # Body
    fill_rect(buf, 13, 42, 67, 73, c)
    # Door cutout
    erase_rect(buf, 29, 53, 51, 73)
    return buf


def icon_mall(color):
    """Shopping bag icon."""
    buf = new_buf()
    c = hx(color)
    # Bag body (rounded rect)
    fill_rounded_rect(buf, 8, 30, 72, 73, 6, c)
    # Left handle arch (upper half of ring): center (25, 31), outer r=13, inner r=8
    fill_annulus_half(buf, 25, 31, 13, 8, c, above=True)
    # Right handle arch
    fill_annulus_half(buf, 55, 31, 13, 8, c, above=True)
    return buf


def icon_consult(color):
    """Speech bubble icon."""
    buf = new_buf()
    c = hx(color)
    # Main bubble
    fill_rounded_rect(buf, 4, 5, 76, 58, 10, c)
    # Tail triangle pointing down-left
    fill_polygon(buf, [(10, 57), (30, 57), (8, 74)], c)
    return buf


def icon_profile(color):
    """Person silhouette: circle head + shoulder ellipse."""
    buf = new_buf()
    c = hx(color)
    # Head
    fill_circle(buf, 40, 23, 15, c)
    # Shoulders (bottom half of wide ellipse)
    rx, ry = 33, 28
    cx, cy = 40, 52
    for y in range(cy, min(SIZE, cy + ry + 1)):
        for x in range(max(0, cx - rx), min(SIZE, cx + rx + 1)):
            if (x - cx) ** 2 / rx**2 + (y - cy) ** 2 / ry**2 <= 1:
                px(buf, x, y, *c)
    return buf


# ─────────────────────────────────────────────
# Generate all icons
# ─────────────────────────────────────────────

out_dir = os.path.join(os.path.dirname(__file__), "src", "static")
os.makedirs(out_dir, exist_ok=True)

icons = {
    "tab-home": icon_home,
    "tab-mall": icon_mall,
    "tab-consult": icon_consult,
    "tab-profile": icon_profile,
}

NORMAL_COLOR = "#8C8C9E"  # Soft blue-grey (inactive)
ACTIVE_COLOR = "#007AFF"  # iOS blue (active)

for name, fn in icons.items():
    write_png(os.path.join(out_dir, f"{name}.png"), fn(NORMAL_COLOR))
    write_png(os.path.join(out_dir, f"{name}-active.png"), fn(ACTIVE_COLOR))
    print(f"  ✓ {name}.png  +  {name}-active.png")

print("\nAll icons generated!")
