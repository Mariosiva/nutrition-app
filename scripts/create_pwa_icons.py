import os
import struct
import zlib

def png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    return (
        struct.pack(">I", len(data))
        + chunk_type
        + data
        + struct.pack(">I", zlib.crc32(chunk_type + data) & 0xFFFFFFFF)
    )

def write_png(path: str, size: int, maskable: bool = False) -> None:
    bg_top = (7, 16, 13)
    bg_bottom = (16, 35, 30)
    green = (124, 255, 155)
    green_dark = (47, 230, 109)
    light = (244, 255, 248)

    rows = []

    cx = size / 2
    cy = size / 2
    radius = size * (0.34 if not maskable else 0.26)

    for y in range(size):
        t = y / max(1, size - 1)
        bg = tuple(int(bg_top[i] * (1 - t) + bg_bottom[i] * t) for i in range(3))
        row = bytearray()
        row.append(0)

        for x in range(size):
            dx = x - cx
            dy = y - cy
            d2 = dx * dx + dy * dy

            color = bg

            if d2 <= radius * radius:
                color = green

            inner_radius = radius * 0.72
            if d2 <= inner_radius * inner_radius:
                color = (9, 24, 18)

            # Letra N simple
            nx1 = size * 0.36
            nx2 = size * 0.64
            y1 = size * 0.33
            y2 = size * 0.67

            in_left = abs(x - nx1) < size * 0.035 and y1 <= y <= y2
            in_right = abs(x - nx2) < size * 0.035 and y1 <= y <= y2
            diag_x = nx1 + (nx2 - nx1) * ((y - y1) / max(1, y2 - y1))
            in_diag = abs(x - diag_x) < size * 0.04 and y1 <= y <= y2

            if in_left or in_right or in_diag:
                color = light

            # brillo pequeño
            hx = size * 0.36
            hy = size * 0.30
            if (x - hx) ** 2 + (y - hy) ** 2 < (size * 0.035) ** 2:
                color = green_dark

            row.extend(color)

        rows.append(bytes(row))

    raw = b"".join(rows)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    data = (
        b"\x89PNG\r\n\x1a\n"
        + png_chunk(b"IHDR", ihdr)
        + png_chunk(b"IDAT", zlib.compress(raw, 9))
        + png_chunk(b"IEND", b"")
    )

    os.makedirs(os.path.dirname(path), exist_ok=True)

    with open(path, "wb") as f:
        f.write(data)

write_png("public/icons/icon-192.png", 192, False)
write_png("public/icons/icon-512.png", 512, False)
write_png("public/icons/maskable-512.png", 512, True)

print("Iconos PWA creados en public/icons/")
