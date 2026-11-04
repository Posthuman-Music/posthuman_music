#!/usr/bin/env python3
"""Generate responsive WebP copies; never alter original content images.

Run: python3 scripts/generate-images.py (requires Pillow with WebP support;
AVIF sources additionally need Pillow 11.3 or newer).
Sources are collected from the content data, so newly added PNG/JPEG/AVIF
images are included on the next run. Remote URLs retain their original sources
through the client helper's fallback, as do AVIF files when the installed
Pillow cannot read them.

AVIF is an efficient format, but that does not make a full-resolution AVIF a
reasonable thing to send to a portrait thumbnail: these sources are resized
like any other, so the browser fetches a copy that matches the slot.
"""

import hashlib
import json
from pathlib import Path
import re
import subprocess

from PIL import Image, ImageOps, features


ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT / "static"
OUTPUT = STATIC / "images" / "optimized"
MANIFEST = ROOT / "src" / "lib" / "media" / "image-manifest.json"
WIDTHS = (400, 800, 1200)
SOURCE_SUFFIXES = (".png", ".jpg", ".jpeg", ".avif")


def content_sources():
    script = """
      import { readFileSync } from 'node:fs';
      import { foundations } from './src/lib/data/foundations.js';
      import { people } from './src/lib/data/people.js';
      import { events } from './src/lib/data/events.js';
      const news = JSON.parse(readFileSync('./src/lib/data/news.json', 'utf8'));
      const sources = [
        ...foundations.map(item => item.cover),
        ...people.flatMap(item => [item.photo, item.displayPhoto]),
        ...events.map(item => item.image && (item.image.startsWith('/') || /^https?:/.test(item.image)
          ? item.image : `/images/events/${item.image}`)),
        ...(news.items ?? news).map(item => typeof item.image === 'string'
          ? item.image : item.image?.path ?? item.image?.url)
      ].filter(Boolean);
      console.log(JSON.stringify([...new Set(sources)].sort()));
    """
    result = subprocess.run(
        ["node", "--input-type=module", "-e", script],
        cwd=ROOT, capture_output=True, text=True, check=True,
    )
    return json.loads(result.stdout)


def generate():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    manifest = {}
    original_bytes = 0
    default_bytes = 0
    for source in content_sources():
        if source.startswith(("http:", "https:", "data:")):
            continue
        source = "/" + source.removeprefix("static/").lstrip("/")
        path = STATIC / source.lstrip("/")
        suffix = path.suffix.lower()
        if suffix not in SOURCE_SUFFIXES:
            continue
        if suffix == ".avif" and not features.check("avif"):
            print(f"Skipping {source}: this Pillow cannot read AVIF (needs 11.3+).")
            continue
        if not path.is_file():
            raise FileNotFoundError(f"Referenced content image missing: {path}")

        digest = hashlib.sha256(path.read_bytes()).hexdigest()[:10]
        stem = re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-")
        with Image.open(path) as original:
            image = ImageOps.exif_transpose(original)
            image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
            width, height = image.size
            variants = []
            for target_width in sorted({min(width, candidate) for candidate in WIDTHS}):
                target_height = max(1, round(height * target_width / width))
                resized = image.resize((target_width, target_height), Image.Resampling.LANCZOS)
                filename = f"{stem}-{digest}-{target_width}.webp"
                destination = OUTPUT / filename
                resized.save(destination, "WEBP", quality=86, method=6)
                variants.append({"src": f"/images/optimized/{filename}", "width": target_width})
            manifest[source] = {"width": width, "height": height, "variants": variants}
            default = next((item for item in variants if item["width"] >= 800), variants[-1])
            default_bytes += (STATIC / default["src"].lstrip("/")).stat().st_size
            original_bytes += path.stat().st_size

    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
    print(f"Generated responsive copies for {len(manifest)} images.")
    print(f"Originals: {original_bytes:,} bytes; default copies: {default_bytes:,} bytes.")


if __name__ == "__main__":
    generate()
