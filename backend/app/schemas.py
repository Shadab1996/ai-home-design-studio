from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field

# ---------- Floor plan ----------


class Point(BaseModel):
    x: float
    y: float


class Room(BaseModel):
    id: str
    name: str
    type: str = "room"  # bedroom | kitchen | living | bathroom | ...
    polygon: list[Point]
    area: float = 0.0  # in chosen units squared


class FloorPlan(BaseModel):
    units: Literal["cm", "in"] = "cm"
    scale: float = 1.0  # pixels per unit, for canvas rendering
    total_area: float = 0.0
    rooms: list[Room] = Field(default_factory=list)


# ---------- Design / furniture ----------


class PlacedItem(BaseModel):
    id: str
    catalog_id: str
    room_id: Optional[str] = None
    name: str
    category: str
    x: float
    y: float
    width: float
    depth: float
    rotation: float = 0.0
    color: str = "#cccccc"
    material: str = "fabric"


class Design(BaseModel):
    style: str = "modern"
    items: list[PlacedItem] = Field(default_factory=list)


class CatalogItem(BaseModel):
    id: str
    name: str
    category: str
    default_width: float
    default_depth: float
    allowed_materials: list[str]
    swatches: list[str]


# ---------- Projects ----------


class ProjectCreate(BaseModel):
    name: str = "Untitled Home"


class ProjectOut(BaseModel):
    id: str
    name: str
    status: str
    source: str
    floorplan: Optional[FloorPlan] = None
    design: Optional[Design] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PlacedItemCreate(BaseModel):
    catalog_id: str
    room_id: Optional[str] = None
    x: float = 0.0
    y: float = 0.0
    rotation: float = 0.0
    color: Optional[str] = None
    material: Optional[str] = None
    # optional overrides; default to catalog dimensions
    width: Optional[float] = None
    depth: Optional[float] = None


class PlacedItemUpdate(BaseModel):
    room_id: Optional[str] = None
    x: Optional[float] = None
    y: Optional[float] = None
    width: Optional[float] = None
    depth: Optional[float] = None
    rotation: Optional[float] = None
    color: Optional[str] = None
    material: Optional[str] = None


class RenderRequest(BaseModel):
    room_id: Optional[str] = None
    style: Optional[str] = None


class RenderResponse(BaseModel):
    image_url: str
    provider: str
    note: str
