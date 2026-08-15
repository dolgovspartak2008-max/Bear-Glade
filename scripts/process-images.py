from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "family-1": ROOT / "Изображение Codex 15 авг. 2026 г., 23_36_04.png",
    "brusnika": ROOT / "Изображение Codex 15 авг. 2026 г., 23_36_09.png",
    "house-1": ROOT / "Изображение Codex 15 авг. 2026 г., 23_36_13.png",
    "family-2": ROOT / "Изображение Codex 15 авг. 2026 г., 23_36_19.png",
    "house-2": ROOT / "Изображение Codex 15 авг. 2026 г., 23_36_24.png",
    "activities": ROOT / "Изображение Codex 15 авг. 2026 г., 23_36_30.png",
    "bath": ROOT / "Изображение Codex 15 авг. 2026 г., 23_36_44.png",
}

CROPS = {
    "family-1": [
        (0, 0, 176, 257), (181, 0, 357, 257), (363, 0, 540, 257),
        (0, 263, 176, 540), (181, 263, 357, 540), (363, 263, 540, 540),
    ],
    "brusnika": [
        (0, 9, 169, 270), (175, 9, 351, 270), (357, 9, 529, 270),
        (0, 278, 169, 539), (175, 278, 351, 539), (357, 278, 529, 539),
    ],
    "house-1": [
        (0, 0, 264, 397), (270, 0, 530, 397),
        (0, 401, 145, 640), (152, 401, 378, 640), (385, 401, 530, 640),
    ],
    "family-2": [
        (0, 0, 257, 374), (263, 0, 528, 374),
        (0, 380, 257, 777), (263, 380, 528, 777),
    ],
    "house-2": [
        (0, 0, 264, 308), (270, 0, 530, 308),
        (0, 313, 264, 713), (270, 313, 530, 713),
        (0, 719, 94, 925), (100, 719, 195, 925), (201, 719, 398, 925),
    ],
    "activities": [(0, 0, 265, 296), (271, 0, 536, 296)],
    "bath": [
        (0, 0, 265, 394), (271, 0, 536, 394),
        (0, 399, 172, 642), (178, 399, 351, 642), (357, 399, 536, 642),
    ],
}

def save_webp(image: Image.Image, path: Path, quality: int = 94, upscale: bool = True) -> None:
    prepared = image.convert("RGB")
    if upscale:
        prepared = prepared.resize((prepared.width * 4, prepared.height * 4), Image.Resampling.LANCZOS)
        prepared = prepared.filter(ImageFilter.UnsharpMask(radius=1.2, percent=105, threshold=3))
    prepared.save(path, "WEBP", quality=quality, method=6)

for group, source in SOURCES.items():
    with Image.open(source) as image:
        for index, box in enumerate(CROPS[group], 1):
            save_webp(image.crop(box), OUT / f"{group}-{index}.webp")

with Image.open(ROOT / "photo_2026-08-15_23-37-06.jpg") as hero:
    save_webp(hero, OUT / "hero-1280.webp", 94, False)
    resized = hero.resize((768, round(hero.height * 768 / hero.width)), Image.Resampling.LANCZOS)
    save_webp(resized, OUT / "hero-768.webp", 93, False)

with Image.open(ROOT / "bath-terrace-original.png") as terrace:
    save_webp(terrace, OUT / "bath-terrace.webp", 94, False)

print(f"Prepared {sum(map(len, CROPS.values())) + 3} image assets in {OUT}")
