"""Convert the brand's original photography into responsive WebP derivatives.

Usage: python3 tools/images.py <raw_editorial_dir> <raw_product_dir>

Editorial images are mapped to stable, readable keys (see EDITORIAL). Product
images keep their WordPress upload filename (lower-cased) so they can be
matched back to data/catalog.json. Output goes to site/assets/img and an
index of generated sizes is written to data/images.json for the build.
"""
import json, os, sys
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "site", "assets", "img")

# key -> original upload path (as published on threebyeva.com/wp-content/uploads)
EDITORIAL = {
    "villa-dining": "2024/09/Locations.jpeg",
    "villa-interior": "2025/11/IMG_1793.jpg",
    "villa-terrace": "2025/11/IMG_1792.jpg",
    "maqloubeh-hands": "2025/07/frame-000014.jpg",
    "sourdough-loaves-table": "2025/07/SOURDOUGH-LOAF_price-in-notes-4.jpg",
    "vine-leaves-flip": "2025/11/IMG_6F314F72C16B-1-2.jpeg",
    "family-bw": "2024/04/Our-Story-gr.jpg",
    "family-studio": "2024/09/Three-by-Eva-about.jpg",
    "family-kitchen": "2025/11/S3A6499-Edit-1.jpg",
    "family-garden": "2025/02/Familiar-Affair-at-Time-Out-Market.jpg",
    "family-market": "2025/02/Three-by-Eva-at-Time-out-Market.jpg",
    "portrait-eva": "2024/04/Eva.jpg",
    "portrait-emilie": "2024/04/Emilie.jpg",
    "portrait-lilian": "2024/04/Lilian-Rihani.jpeg",
    "dish-feta-brulee": "2024/09/FETA-BRULEE.jpeg",
    "dish-mamoul": "2024/09/HOMEMADE-MAMOUL.jpg",
    "dish-orange-cake": "2024/09/Orange-Cake.jpg",
    "dish-kakeh-cart": "2025/02/Jerusalem-Kakeh-Cart.jpg",
    "dish-charcoal-labaneh": "2025/02/Labaneh.jpg",
    "dish-mansaf": "2025/02/Mansaf.jpg",
    "mamoul-gift-box": "2025/11/DSC06393.jpg",
    "sourdough-bakery-class": "2025/02/Sourdough-101-Hero-1.jpg",
    "sourdough-dough": "2025/02/Sourdough-101-Masterclass-6.jpg",
    "sourdough-crumb": "2025/02/Sourdough-101-Three.jpeg",
    "sourdough-emilie": "2025/02/Sourdough-101-at-Three-.jpeg",
    "sourdough-butter": "2025/02/Sourdough-101-at-Three-3.jpeg",
    "maqloubeh-class-1": "2025/07/Maqloubeh-Masterclass-1.jpg",
    "maqloubeh-class-3": "2025/07/Maqloubeh-Masterclass-3.jpg",
    "maqloubeh-class-5": "2025/07/Maqloubeh-Masterclass-5.jpg",
    "maqloubeh-aubergine": "2025/07/Maqloubeh-Dish-3.jpg",
    "maqloubeh-peeling": "2025/07/Maqloubeh-Dish-5.jpg",
    "vine-leaves-eva": "2025/11/IMG_1482-2.jpg",
    "vine-leaves-smile": "2025/11/IMG_86BE46AD1525-1.jpeg",
    "vine-leaves-pot": "2025/11/IMG_DCABC5B537F5-1.jpeg",
    "tom-spread": "2025/02/Time-Out-Market-Lifestyle-2.jpg",
    "tom-falafel-bun": "2025/02/Time-Out-Market-Falafel-Bun.jpg",
    "tom-feta-brulee": "2025/02/Time-Out-Market-Getra-Brulee.jpg",
    "tom-knafeh": "2025/02/Time-Out-Market-Knafeh.jpg",
    "tom-manakeesh": "2025/02/Time-Out-Market-Mixed-Manakeesh-Platter.jpg",
    "press-cnn": "2025/02/CNN-x-Three-by-Eva.jpg",
    "press-best-chef": "2025/02/Three-by-Eva-Chef-Award.jpeg",
    "press-masterclass": "2025/02/Three-by-Eva-Masterclass-Edition-1.jpg",
    "press-spinneys": "2025/02/Spinneys-Podcast-Three-by-Eva.jpg",
    "gift-hamper": "2024/01/Gift-Hampers-4.jpg",
    # --- added from the full media library ---
    "villa-golden": "2024/09/Restaurant-Three-by-Eva.jpg",
    "villa-neon-portrait": "2024/09/setting.jpg",
    "villa-neon-wall": "2024/09/Restaurant-hero.jpg",
    "villa-arches": "2024/09/Setting-three.jpg",
    "villa-long-room": "2024/09/Three-By-Eva-Restaurant-1.webp",
    "villa-exterior": "2024/01/Contact.jpg",
    "pastry-counter": "2024/09/Setting-Home.jpg",
    "show-kitchen": "2024/09/Masterclass.jpeg",
    "mamoul-ingredients": "2025/02/Three-Homemade-Mamoul-1.jpg",
    "mamoul-class-hero": "2025/02/Masterclass-Homemade-Mamoul-Hero.jpg",
    "eva-mamoul": "2025/02/Masterclass-Homemade-Mamoul-2.jpg",
    "macro-cinnamon": "2025/02/Masterclass-Homemade-Mamoul-7.jpg",
    "macro-nuts": "2025/02/Masterclass-Homemade-Mamoul-5.jpg",
    "macro-sesame": "2025/02/Sourdough-101-Masterclass-3.jpg",
    "macro-fruit": "2025/02/Art-of-Mavlova-and-Jam-Masterclass.jpg",
    "macro-kataifi": "2025/02/Art-of-Knafeh-Masterclass-5.jpg",
    "knafeh-hero": "2025/02/Art-of-Knafeh-Masterclass-Hero.jpeg",
    "pavlova-kitchen": "2025/02/Art-of-Mavlova-and-Jam-Masterclass-Hero.jpg",
    "eva-pavlova": "2025/02/Art-of-Mavlova-and-Jam-Masterclass-5.jpg",
    "trio-laughing-kitchen": "2025/02/Three-by-Eva-Masterclass-Edition.jpg",
    "maqloubeh-lift": "2025/07/Maqloubeh-Masterclass-4.jpg",
    "family-colour": "2024/09/Behind-Three.jpg",
    "family-bw-feast": "2024/01/About-us.jpg",
    "family-trio-portrait": "2024/09/Eva-Halasa-CMe.jpg",
    "family-doorstep": "2024/01/Team.jpg",
    "candid-eva": "2024/01/Eva-Halasa.jpg",
    "candid-lilian": "2024/01/Lilian-Rihani.jpg",
    "candid-emilie": "2024/01/Emilie-Rihani.jpg",
    "bread-still-life": "2024/09/Menu-4.jpeg",
    "bread-butter-wide": "2024/09/home-hero.jpg",
    "kaak-tray": "2025/02/Sourdough-101-Masterclass-2.jpg",
    "emilie-focaccia": "2024/01/Full-Experience-Evas-Bakery-3.jpg",
    "focaccia-table": "2024/01/Full-Experience-Evas-Bakery-8.jpg",
    "iftar-majlis": "2025/02/Ramadan-Iftar-Pop-Up-2.jpg",
    "iftar-sweets": "2025/02/Ramadan-Iftar-mobil-2.jpeg",
    "menu-labaneh": "2024/09/Menu-1.jpeg",
    "menu-plate": "2024/09/Menu-3.jpeg",
    "menu-pomegranate": "2024/09/eva1-1024x768-1.jpg",
    "menu-greens": "2024/09/eva2-1024x768-1.jpg",
    "keanus-hero": "2024/08/KEANUS-Hero.jpg",
}
EDITORIAL_WIDTHS = [640, 1280, 1920]
PRODUCT_WIDTHS = [480, 960]


def emit(src, key, widths, quality=74):
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    w, h = im.size
    made = []
    for tw in widths:
        if tw > w and made:
            if w > made[-1] * 1.2:
                tw = w  # keep the original's full width as the largest size
            else:
                break
        tw = min(tw, w)
        th = round(h * tw / w)
        out = os.path.join(OUT, f"{key}-{tw}.webp")
        if not os.path.exists(out):
            im.resize((tw, th), Image.LANCZOS).save(out, "WEBP", quality=quality, method=6)
        made.append(tw)
        if tw == w:
            break
    return {"w": w, "h": h, "sizes": made}


def main(raw, prod):
    os.makedirs(OUT, exist_ok=True)
    index = {"editorial": {}, "product": {}}
    for key, path in EDITORIAL.items():
        src = os.path.join(raw, path.replace("/", "_"))
        index["editorial"][key] = emit(src, key, EDITORIAL_WIDTHS)
    for f in sorted(os.listdir(prod)):
        base = os.path.splitext(f.split("_", 2)[2])[0].lower().strip("-")
        key = "p-" + "".join(c if c.isalnum() else "-" for c in base).strip("-")
        while "--" in key:
            key = key.replace("--", "-")
        index["product"][f.replace("_", "/", 2)] = {"key": key, **emit(os.path.join(prod, f), key, PRODUCT_WIDTHS, 72)}
    # Social-sharing image (JPEG for widest compatibility)
    og = ImageOps.fit(Image.open(os.path.join(raw, EDITORIAL["villa-dining"].replace("/", "_"))).convert("RGB"), (1200, 630))
    og.save(os.path.join(OUT, "og-three-by-eva.jpg"), quality=82)
    with open(os.path.join(ROOT, "data", "images.json"), "w") as fh:
        json.dump(index, fh, indent=1)
    print(len(index["editorial"]), "editorial,", len(index["product"]), "product images")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
