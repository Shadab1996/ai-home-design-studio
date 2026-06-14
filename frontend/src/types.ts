// Mirrors backend Pydantic schemas (app/schemas.py).

export interface Point {
  x: number;
  y: number;
}

export interface Room {
  id: string;
  name: string;
  type: string;
  polygon: Point[];
  area: number;
}

export interface FloorPlan {
  units: "cm" | "in";
  scale: number; // pixels per unit
  total_area: number;
  rooms: Room[];
}

export interface PlacedItem {
  id: string;
  catalog_id: string;
  room_id: string | null;
  name: string;
  category: string;
  x: number;
  y: number;
  width: number;
  depth: number;
  rotation: number;
  color: string;
  material: string;
}

export interface Design {
  style: string;
  items: PlacedItem[];
}

export interface CatalogItem {
  id: string;
  name: string;
  category: string;
  default_width: number;
  default_depth: number;
  allowed_materials: string[];
  swatches: string[];
}

export type ProjectStatus =
  | "created"
  | "analyzing"
  | "review"
  | "designing"
  | "done";

export interface Project {
  id: string;
  name: string;
  status: ProjectStatus;
  source: "video" | "uploaded";
  floorplan: FloorPlan | null;
  design: Design | null;
  created_at: string;
}

export type Step = "upload" | "review" | "design";
