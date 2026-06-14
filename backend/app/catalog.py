"""Static furniture catalog seed data.

Dimensions are in centimetres (width x depth footprint). Kept in-memory for the
MVP; move to the DB / a CMS when the catalog grows.
"""

from .schemas import CatalogItem

WOOD = ["oak", "walnut", "pine", "teak"]
SOFT = ["fabric", "linen", "velvet", "leather"]
METAL = ["steel", "brass", "aluminium"]

NEUTRALS = ["#2b2b2b", "#6b6b6b", "#b8b0a1", "#e7e0d4", "#ffffff"]
WARMS = ["#7a4b2b", "#a96e3f", "#c98b54", "#d9a679"]
ACCENTS = ["#2f5d50", "#3a4f7a", "#7a2f3a", "#c2772f"]

CATALOG: list[CatalogItem] = [
    CatalogItem(id="sofa-3seat", name="3-Seat Sofa", category="seating",
                default_width=210, default_depth=95,
                allowed_materials=SOFT, swatches=NEUTRALS + ACCENTS),
    CatalogItem(id="armchair", name="Armchair", category="seating",
                default_width=80, default_depth=85,
                allowed_materials=SOFT, swatches=NEUTRALS + ACCENTS),
    CatalogItem(id="coffee-table", name="Coffee Table", category="tables",
                default_width=110, default_depth=60,
                allowed_materials=WOOD + METAL, swatches=WARMS + NEUTRALS),
    CatalogItem(id="dining-table", name="Dining Table", category="tables",
                default_width=180, default_depth=90,
                allowed_materials=WOOD, swatches=WARMS),
    CatalogItem(id="dining-chair", name="Dining Chair", category="seating",
                default_width=45, default_depth=50,
                allowed_materials=WOOD + SOFT, swatches=WARMS + NEUTRALS),
    CatalogItem(id="bed-queen", name="Queen Bed", category="bedroom",
                default_width=160, default_depth=210,
                allowed_materials=WOOD + SOFT, swatches=NEUTRALS + WARMS),
    CatalogItem(id="wardrobe", name="Wardrobe", category="storage",
                default_width=150, default_depth=60,
                allowed_materials=WOOD, swatches=WARMS + NEUTRALS),
    CatalogItem(id="bookshelf", name="Bookshelf", category="storage",
                default_width=90, default_depth=35,
                allowed_materials=WOOD + METAL, swatches=WARMS + NEUTRALS),
    CatalogItem(id="rug", name="Area Rug", category="decor",
                default_width=200, default_depth=140,
                allowed_materials=["wool", "cotton", "jute"],
                swatches=NEUTRALS + ACCENTS),
    CatalogItem(id="floor-lamp", name="Floor Lamp", category="lighting",
                default_width=40, default_depth=40,
                allowed_materials=METAL, swatches=NEUTRALS),
    CatalogItem(id="kitchen-island", name="Kitchen Island", category="kitchen",
                default_width=180, default_depth=90,
                allowed_materials=WOOD + ["quartz", "marble"],
                swatches=NEUTRALS + WARMS),
    CatalogItem(id="tv-unit", name="TV Unit", category="storage",
                default_width=180, default_depth=45,
                allowed_materials=WOOD + METAL, swatches=NEUTRALS + WARMS),
]

CATALOG_BY_ID = {item.id: item for item in CATALOG}
