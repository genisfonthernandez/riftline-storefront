"""Generate the six original RIFTLINE products for a Shopify development store.

CSV columns follow Shopify's current product import format. Run from the app root:
    python tools/build-catalog.py
"""

from __future__ import annotations

import csv
from pathlib import Path


PRODUCTS = [
    ("portal-mark", "Portal Mark", "Anime", "Quiet", "T-shirt", 39, ("Stone", "Black"),
     "A small signal from somewhere beyond the ordinary. Original portal emblem, made for an everyday silhouette."),
    ("beyond-the-frame", "Beyond the Frame", "Anime", "Loud", "T-shirt", 45, ("Ink", "Plum"),
     "An expressive threshold graphic across the front. An original design inspired by the energy of animated worlds."),
    ("save-point", "Save Point", "Gaming", "Quiet", "T-shirt", 39, ("Charcoal", "Silver"),
     "A discreet save point for days that feel like a new level. Original minimal emblem."),
    ("new-game", "New Game", "Gaming", "Loud", "Hoodie", 79, ("Ink", "Rust"),
     "A bold original game world graphic on a relaxed hoodie silhouette."),
    ("arcane-seal", "Arcane Seal", "Fantasy", "Quiet", "Hoodie", 79, ("Bone", "Olive"),
     "An invented arcane mark in a quiet everyday proportion."),
    ("last-kingdom", "Last Kingdom", "Fantasy", "Loud", "T-shirt", 45, ("Charcoal", "Blue"),
     "An original crest and the atmosphere of a world at its edge."),
]
SIZES = ("XS", "S", "M", "L", "XL", "XXL")
FIELDS = (
    "Title", "URL handle", "Description", "Vendor", "Type", "Tags",
    "Published on online store", "Status", "SKU", "Option1 name",
    "Option1 value", "Option2 name", "Option2 value", "Price", "Charge tax",
    "Inventory tracker", "Inventory quantity", "Continue selling when out of stock",
    "Weight value (grams)", "Requires shipping", "Fulfillment service", "Collection",
)


def build_rows() -> list[dict[str, str]]:
    rows = []
    for handle, title, world, style, kind, price, colors, description in PRODUCTS:
        for color in colors:
            for size in SIZES:
                first = color == colors[0] and size == SIZES[0]
                rows.append({
                    "Title": title if first else "",
                    "URL handle": handle,
                    "Description": description if first else "",
                    "Vendor": "RIFTLINE" if first else "",
                    "Type": kind if first else "",
                    "Tags": f"{world.lower()}, {style.lower()}, drop-001" if first else "",
                    "Published on online store": "true" if first else "",
                    "Status": "active" if first else "",
                    "SKU": f"RFT-{handle.upper().replace('-', '')}-{color.upper()}-{size}",
                    "Option1 name": "Color",
                    "Option1 value": color,
                    "Option2 name": "Size",
                    "Option2 value": size,
                    "Price": str(price),
                    "Charge tax": "true",
                    "Inventory tracker": "shopify",
                    "Inventory quantity": "20",
                    "Continue selling when out of stock": "deny",
                    "Weight value (grams)": "650" if kind == "Hoodie" else "220",
                    "Requires shipping": "true",
                    "Fulfillment service": "manual",
                    "Collection": "The Threshold" if first else "",
                })
    return rows


def main() -> None:
    folder = Path(__file__).resolve().parents[1] / "storefront" / "catalog"
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / "riftline-products.csv"
    rows = build_rows()
    with path.open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)

    inventory_path = folder / "riftline-inventory.csv"
    inventory_fields = (
        "Handle", "Title", "Option1 Name", "Option1 Value", "Option2 Name",
        "Option2 Value", "Option3 Name", "Option3 Value", "SKU", "Location",
        "On hand (current)", "On hand (new)",
    )
    with inventory_path.open("w", newline="", encoding="utf-8-sig") as stream:
        writer = csv.DictWriter(stream, fieldnames=inventory_fields)
        writer.writeheader()
        for row in rows:
            writer.writerow({
                "Handle": row["URL handle"],
                "Title": row["Title"],
                "Option1 Name": "Color",
                "Option1 Value": row["Option1 value"],
                "Option2 Name": "Size",
                "Option2 Value": row["Option2 value"],
                "Option3 Name": "",
                "Option3 Value": "",
                "SKU": row["SKU"],
                "Location": "Shop location",
                "On hand (current)": "0",
                "On hand (new)": "20",
            })
    print(f"Wrote {len(PRODUCTS)} products, {len(rows)} variants and inventory to {folder}")


if __name__ == "__main__":
    main()
